/* ═══════════════════════════════════════════════════════════════════
   reaction_ordercut.js — 秒反應・照號切水果（企劃 377）
   樣式：css/games/reaction_ordercut.css（這款專屬的 class 一律以「ordercut-」開頭；共用元件在 css/reaction_common.css）
   一次噴上來幾顆水果，每顆上面寫一個數字或算式。**照答案由小到大一顆一顆切**（用手指在畫面上劃過去）。
   每一關要切掉 12 顆（N_FRUIT）；**切錯順序就結束**，水果掉到畫面下面還沒被切到也結束。
   V1.63.0（玩家意見：太難了）：圓圈放大成 150%；簡單關卡一次只有兩顆、每顆一個數字沒有符號；
   中低難度一波裡有一顆是單一個位數字、其他是算式；最難的關卡一次四顆、全部是兩位數的加減乘除。
   ───────────────────────────────────────────────────────────────────
   · 水果在空中的軌跡（fruitPos）：像煙火——每顆水果從畫面下方「噴」上去（很快，越爬越慢），到頂點之後慢慢往下飄（很慢，慢慢加速），飛行時間 T（秒）；
     上升占 RISE_FRAC、起始衝勁 RISE_EASE、下降的加速 FALL_EASE（曲線見 lift）；水平方向慢慢飄。寫單一數字的水果一直旋轉（所以 6 和 9 轉一轉會分不清——
     數字下面有一條底線，底線在下面的才是正的）；寫算式的水果只左右搖擺（SWING_DEG）。位置只由「時間」決定（不是一格一格累加），畫面和判定用同一個函式。
   · 一波一波發射：這一關的 12 顆分成好幾波，每一波 2～4 顆（VOLLEY_AT），幾乎同時噴出。
     **這一波全部切完，才會噴下一波**（隔 NEXT_WAVE_S 秒），所以畫面上最多就是那幾顆，不會一波疊一波。
     水果大，一波的位置固定分成幾欄（SLOTS），高低交錯排開，才不會互相蓋住。
   · 號碼連續：這一關 12 顆的答案是連續的整數（簡單關卡 1～12；兩位數關卡從 BIG_START 之間的某個數開始），
     而且前面的波一定比後面的波小，所以只要比較「畫面上」的這幾顆誰最小。
   · 關卡階段：
        第 1 關起        兩顆一波、單一數字（沒有加減乘除符號）
        第 MIX_FROM 關起   每一波有一顆是單一個位數字，其他是算式（加、減）
        第 EXPR_ALL_FROM 關起 整波都是算式；第 MULDIV_FROM 關起加入乘法和除法（除法一定整除）
        第 BIG_FROM 關起   全部是兩位數的加減乘除（算式裡一定有兩位數）
        一波的顆數：VOLLEY_AT（第 1 關 2 顆、第 12 關 3 顆、第 23 關 4 顆）
   · 切的判定（sliceSegment）：手指從上一點到這一點畫出一小段線；這一段線穿過（離線段 ≤ 水果半徑＋HIT_PAD）的水果，依「沿著線的順序」一顆一顆切。
     第一顆被切到的必須剛好是「下一號」，不是就失敗；一刀穿過兩顆（下一號、再下一號）是可以的。
   · 難度（線性，到 RAMP_LEVELS 關到頂）：飛行時間 FLIGHT_S（後面要算的東西多，飛得反而久一點）、旋轉速度 OMEGA_DEG。
   · 揭曉：所有水果停在空中，每顆標上「第幾個要切」，切錯的那顆標紅、本來該切的那顆標綠（算式的也標出答案）。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    /* 新手導讀：整個檔案包在 (function () { ... })(); 裡（叫「立即執行函式」），裡面的變數都是這個檔案私有的，不會跟別的遊戲檔案的同名變數打架。
       檔案由上往下大致分成：① 參數區（標題寫著可以自己調整的參數：難度、秒數、文字大多在這）；② 純函式（只做計算、不碰畫面：出題、判斷對錯，單元測試直接測它們）；③ 畫面（mount 是進場、setup 是每一關開始時呼叫，負責把畫面建出來並處理點擊）。
       最後的 Reaction.register(G) 把這款遊戲「登記」給選單（沒有這行，選單就看不到它）。'use strict' 是嚴格模式：打錯變數名稱會直接報錯，而不是默默建立新變數。
       這款遊戲的代號是 'ordercut'：選單、成績、存檔都靠它；樣式在 css/games/reaction_ordercut.css，裡面的 class 名稱一律以 ordercut- 開頭。 */
    'use strict';

    var ID = 'ordercut';                                /* 這款遊戲的代號：選單、成績、存檔、CSS class 前綴都用它 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 90 };  /* 成績規格：better（max＝越大越好、min＝越小越好）、decimals 小數位數、format 顯示格式、label 名稱、min／max 合理範圍（超出範圍的成績不會送排行榜） */
    var h = UI.h, kit = Reaction.kit;                   /* h：建立網頁元素的小工具；kit：闖關遊戲共用的工具箱 */

    /* ═══ 可以自己調的參數 ═══ */
    var RAMP_LEVELS = 30;                       /* 幾關之後難度到頂 */
    var N_FRUIT = 12;                           /* 每一關要切掉幾顆 */
    var VOLLEY_AT = [[1, 2], [12, 3], [23, 4]]; /* [第幾關起, 一波同時噴幾顆] */
    var MIX_FROM = 5;                           /* 第幾關起出現算式（一波裡留一顆單一個位數字） */
    var EXPR_ALL_FROM = 18;                     /* 第幾關起整波都是算式 */
    var MULDIV_FROM = 20;                       /* 第幾關起算式加入 × 和 ÷ */
    var BIG_FROM = 26;                          /* 第幾關起全部是兩位數的加減乘除 */
    var BIG_START = [11, 24];                   /* 兩位數關卡：這一關最小的答案在這個範圍（12 顆是從它開始的連續整數） */
    var FLIGHT_S = [3.2, 4.2];                  /* 一顆水果從拋出到掉出畫面的時間（秒）：第 1 關 → 到頂（後面要算的東西多，所以久一點） */
    var OMEGA_DEG = [40, 150];                  /* 旋轉速度（度／秒）：第 1 關 → 到頂 */
    var NEXT_WAVE_S = 0.35;                     /* 這一波切完之後多久噴下一波（秒） */
    var SWING_DEG = 28;                         /* 算式水果不整圈轉（倒過來的算式太難讀），只左右搖擺，最多歪這麼多度；單一數字照樣整圈轉 */
    var SLOT_X = { 2: [0.27, 0.73], 3: [0.2, 0.5, 0.8], 4: [0.18, 0.395, 0.605, 0.82] };   /* 一波 n 顆時，每一欄的水平位置（占畫面寬） */
    var APEX = [0.62, 0.84];                    /* 兩顆一波：飛到最高點的高度（占畫面高度的比例，從畫面底算起） */
    var APEX_HI = 0.84, APEX_LO = 0.5;          /* 三、四顆一波：高低交錯的兩種高度 */
    var VOLLEY_SPREAD_S = 0.15;                 /* 同一波的水果，發射時間最多相差幾秒（0＝完全同時發射） */
    var RISE_FRAC = 0.22;                       /* 煙火式飛行：上升（噴上去）占整段飛行時間的比例。越小＝噴得越快、在空中慢慢落下的時間越長（0.22＝22% 的時間往上衝、78% 的時間慢慢掉） */
    var RISE_EASE = 2.2;                        /* 上升的減速率：1＝等速衝到頂點；2＝像丟石頭一樣越爬越慢（到頂點時速度剛好是 0）；越大＝一開始噴得越猛、接近頂點時越慢 */
    var FALL_EASE = 1.5;                        /* 下降的加速率：1＝等速慢慢掉；2＝像自由落體越掉越快；小於 1＝像降落傘越掉越慢；越小越方便觀察、計算數字 */
    var VX = 16;                                /* 水平飄移速度的最大值（px／秒）：水果大，飄太多會互相蓋住 */
    var R_FRUIT = 84;                           /* 水果半徑（px）：原本算式關是 56，放大成 150% */
    var HIT_PAD = 4;                            /* 手指劃過去離水果邊緣這麼近也算切到（px） */
    var LEAD_S = 0.8;                           /* 開場等多久才噴第一波（秒） */
    var MAX_LEVEL = 90;                             /* 最後一關：過了第 90 關就算全破（也是成績的上限） */
    var FRUITS = 6;                             /* 水果的顏色種數（CSS 的 ordercut-f0～5） */
    /* 干擾用的動態條紋背景（共用元件 js/reaction_bgstripe.js，各欄位的意思見該檔開頭）：from 是從第幾關開始出現（想關掉改成 0，想晚一點出現就調大）；數字寫成 [起, 終] 會從第 from 關起漸漸變強 */
    var BG = { from: 8, type: 'spiral', diff: [4, 8], width: 36, move: 'none', spin: 6, hue: 24, sat: 26, light: 22 };  /* 第 8 關起出現：螺紋、亮度差 4% → 8%、帶寬 36px、不平移、每秒轉 6 度；色調同深色木板（--ocf-board） */

    /* ═══ 純函式（也給 Node 測試用）═══ */
    function ramp(level, pair) { return kit.ramp(level, pair[0], pair[1], RAMP_LEVELS); }  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */
    function flightFor(level) { return Math.round(ramp(level, FLIGHT_S) * 1000) / 1000; }  /* Math.round：四捨五入成整數 */
    function omegaFor(level) { return Math.round(ramp(level, OMEGA_DEG)); }
    function volleyFor(level) { var n = VOLLEY_AT[0][1]; VOLLEY_AT.forEach(function (v) { if (level >= v[0]) n = v[1]; }); return n; }  /* forEach：對陣列的每個元素各做一次 */
    /* 這一關的內容：'plain'＝單一數字；'mix'＝一波裡一顆單一數字＋算式；'expr'＝全部算式；'big'＝全部兩位數算式 */
    function modeFor(level) { return level >= BIG_FROM ? 'big' : (level >= EXPR_ALL_FROM ? 'expr' : (level >= MIX_FROM ? 'mix' : 'plain')); }
    function opsFor(level) { return level >= MULDIV_FROM ? ['+', '-', '*', '/'] : ['+', '-']; }
    function radiusFor(W) { return Math.round(R_FRUIT * Math.min(1, (W || 472) / 472)); }
    /* 乘法能不能湊出 v：回傳所有「a × b ＝ v，而且 a、b 都在 2～12」的 [a, b]（質數、太大的數湊不出來就是空陣列） */
    function mulPairs(v) {
        var out = [];
        for (var a = 2; a <= 12; a++) if (v % a === 0 && v / a >= 2 && v / a <= 12) out.push([a, v / a]);  /* % 是除法的餘數：整除才會是 0 */
        return out;
    }
    /* 兩位數的乘法：a 是兩位數（10～49）、b 是 2～9 */
    function mulPairsBig(v) {
        var out = [];
        for (var b = 2; b <= 9; b++) if (v % b === 0 && v / b >= 10 && v / b <= 49) out.push([v / b, b]);
        return out;
    }
    /* 運算 op 湊不湊得出 v（big＝要兩位數的算式） */
    function canMake(v, op, big) {
        if (op === '+') return v >= (big ? 11 : 2);
        if (op === '-') return v <= (big ? 89 : 98);
        if (op === '*') return (big ? mulPairsBig(v) : mulPairs(v)).length > 0;
        return v <= 49 && v >= (big ? 5 : 1);
    }
    /* 一個「答案剛好是 v」的算式：{ text, value }。ops＝可用的運算（'+'、'-'、'*'、'/'）；除法保證整除、減法不會是負數、算式裡的數字都在 99 以內。
       big＝算式裡一定有兩位數。先挑出「湊得出 v」的運算（例如 v＝1 湊不出加法、質數湊不出乘法），再從裡面隨機挑一種；減法一定湊得出來，所以不會挑不到 */
    function makeExprFor(v, ops, rand, big) {
        var cand = ops.filter(function (op) { return canMake(v, op, big); });  /* filter：留下符合條件的元素，回傳新陣列 */
        if (!cand.length) cand = ['-'];
        var op = kit.pick(cand, rand), a, b;            /* kit.pick(陣列, rand)：從陣列隨機挑一個元素 */
        if (op === '+') { a = big ? kit.randInt(10, v - 1, rand) : (v <= 18 ? kit.randInt(Math.max(1, v - 9), Math.min(9, v - 1), rand) : kit.randInt(1, v - 1, rand)); return { text: a + '＋' + (v - a), value: v }; }  /* kit.randInt(最小, 最大, rand)：隨機整數（含最小與最大）；一般關卡兩個數字都是一位數 */
        if (op === '-') { b = big ? kit.randInt(10, 99 - v, rand) : kit.randInt(1, Math.min(9, 99 - v), rand); return { text: (v + b) + '－' + b, value: v }; }
        if (op === '*') { var pr = kit.pick(big ? mulPairsBig(v) : mulPairs(v), rand); return { text: pr[0] + '×' + pr[1], value: v }; }
        b = kit.randInt(2, Math.min(9, Math.floor(99 / v)), rand); return { text: (v * b) + '÷' + b, value: v };  /* Math.floor：無條件捨去成整數 */
    }
    function shuffle(list, rand) { for (var i = list.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)), t = list[i]; list[i] = list[j]; list[j] = t; } return list; }  /* 洗牌（Fisher–Yates） */
    /* 出一關：{
         level, mode（見 modeFor）, N（12）, size（一波幾顆）, flight（飛行時間）, start（最小的答案）, volleys（每一波的顆數）,
         fruits（依「要切的順序」排好；每顆 { rank（1～N）, label（寫在水果上的字）, value（數字或算式的答案）, plain（是不是單一數字）, color, x0（0～1，占畫面寬）, vx（占畫面寬／秒）,
                 A（飛多高，占畫面高）, t（這一波開始後多久噴出）, T（飛行時間）, a0（起始角度）, w（旋轉速度，度／秒）, volley（第幾波，0 起） }）} */
    function makeLevel(level, rand) {
        rand = rand || Math.random;                     /* 沒有傳亂數函式就用 Math.random（測試時可以傳固定的亂數，結果才能重現） */
        var mode = modeFor(level), size = volleyFor(level), T = flightFor(level), om = omegaFor(level), ops = opsFor(level);
        var start = mode === 'big' ? kit.randInt(BIG_START[0], BIG_START[1], rand) : 1;
        var fruits = [], volleys = [], k, w = 0;
        for (k = 0; k < N_FRUIT; k += size, w++) {
            var n = Math.min(size, N_FRUIT - k), i;
            volleys.push(n);
            /* 這一波哪一顆是「單一數字」：plain 模式全部都是；mix 模式從個位數的答案裡挑一顆；其他模式沒有 */
            var singles = [];
            for (i = 0; i < n; i++) if (start + k + i <= 9) singles.push(i);
            var plainAt = mode === 'mix' && singles.length ? kit.pick(singles, rand) : -1;
            /* 欄位：值和欄位的對應打亂，不然永遠是左邊最小 */
            var cols = []; for (i = 0; i < n; i++) cols.push(i);
            shuffle(cols, rand);
            var hiFirst = rand() < 0.5;
            for (i = 0; i < n; i++) {
                var v = start + k + i, col = cols[i], plain = mode === 'plain' || i === plainAt;
                var label = plain ? String(v) : makeExprFor(v, ops, rand, mode === 'big').text;
                var xs = SLOT_X[n] || SLOT_X[4];
                var apex = n <= 2 ? kit.randFloat(APEX[0], APEX[1], rand) : (((col % 2 === 0) === hiFirst ? APEX_HI : APEX_LO) + kit.randFloat(-0.015, 0.015, rand));  /* 三、四顆：相鄰兩欄一高一低 */
                fruits.push({
                    rank: k + i + 1, label: label, value: v, plain: plain, color: kit.randInt(0, FRUITS - 1, rand),
                    x0: Math.round((xs[col] + kit.randFloat(-0.012, 0.012, rand)) * 1000) / 1000,  /* kit.randFloat(最小, 最大, rand)：隨機小數 */
                    vx: Math.round((rand() < 0.5 ? -1 : 1) * kit.randFloat(0.004, VX / 472, rand) * 1000) / 1000,
                    A: Math.round(apex * 1000) / 1000, t: Math.round(rand() * VOLLEY_SPREAD_S * 1000) / 1000, T: T,
                    a0: Math.round(kit.randFloat(-60, 60, rand)), w: Math.round((rand() < 0.5 ? -1 : 1) * kit.randFloat(om * 0.6, om, rand)), volley: w
                });
            }
        }
        return { level: level, mode: mode, N: N_FRUIT, size: size, flight: T, start: start, volleys: volleys, fruits: fruits };
    }
    /* 煙火式的高度曲線：飛行進度 u（0～1）→ 高度比例 h（0＝在畫面下方、1＝頂點）。
       前 RISE_FRAC 的時間往上衝：h ＝ 1 − (1 − p)^RISE_EASE（p 是這一段的進度；一開始最快、越爬越慢）；
       之後慢慢落下：h ＝ 1 − p^FALL_EASE（p 是下降這一段的進度；從頂點開始越掉越快，FALL_EASE 越小掉得越平緩） */
    function lift(u) {
        if (u <= 0 || u >= 1) return 0;
        if (u < RISE_FRAC) return 1 - Math.pow(1 - u / RISE_FRAC, RISE_EASE);  /* Math.pow(x, y)：x 的 y 次方 */
        return 1 - Math.pow((u - RISE_FRAC) / (1 - RISE_FRAC), FALL_EASE);
    }
    /* 水果 f 在「這一波開始後 t 秒」的位置：geom ＝ { W, H, R }；飛行之外（還沒拋、已經掉出去）回傳 null。
       飛行進度 u ＝ (t − f.t) ÷ 飛行時間（0～1）。
       x：W·x0 ＋ W·vx·(t − f.t)，限制在 R～W−R 之內（不會飄出左右邊界）；
       y（水果中心）：從畫面底下 yb ＝ H ＋ R 噴出、再掉回 yb；高度照煙火式曲線 lift(u)：y ＝ yb − (A·H)·lift(u)，頂點（u＝RISE_FRAC）在 yb − A·H。 */
    function fruitPos(f, t, geom) {
        var tau = t - f.t; if (tau < 0 || tau > f.T) return null;
        var u = tau / f.T, yb = geom.H + geom.R, y = yb - (f.A * geom.H) * lift(u);
        var x = geom.W * f.x0 + geom.W * f.vx * tau; x = Math.max(geom.R, Math.min(geom.W - geom.R, x));
        var turn = f.a0 + f.w * tau;
        return { x: x, y: y, ang: f.plain === false ? SWING_DEG * Math.sin(turn * Math.PI / 180) : turn, u: u };  /* 算式水果：搖擺；單一數字：整圈轉 */
    }
    /* 這個位置的水果有沒有在畫面上（至少有一半露出來） */
    function onScreen(p, geom) { return p && p.y <= geom.H + geom.R * 0.2 && p.y >= -geom.R; }
    /* 點到線段的距離 */
    function distToSeg(px, py, ax, ay, bx, by) {
        var dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy, s = L2 > 0 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L2)) : 0;
        return { d: Math.hypot(px - (ax + s * dx), py - (ay + s * dy)), s: s };
    }
    /* 手指這一段線（a→b）切到的水果：依沿著線的順序（s 由小到大）；cand＝[{ id, x, y }]，R＝水果半徑 */
    function sliceSegment(cand, ax, ay, bx, by, R) {
        var hits = [];
        cand.forEach(function (c) { var r = distToSeg(c.x, c.y, ax, ay, bx, by); if (r.d <= R + HIT_PAD) hits.push({ id: c.id, s: r.s, d: r.d }); });
        hits.sort(function (p, q) { return p.s - q.s || p.d - q.d; });  /* sort：排序；比較函式回傳負數代表 a 排前面、回傳正數代表 b 排前面 */
        return hits.map(function (x) { return x.id; });  /* map：把陣列的每個元素轉換成別的東西，回傳新陣列 */
    }
    /* 切到 hitIds（依順序）而「下一號」是 next：回傳 { ok（有沒有照順序）, cut（切成功的顆數）, wrong（切錯的那一顆，沒有就 null）} */
    function judgeCuts(hitIds, next, rankOf) {
        var cut = 0, n = next;
        for (var i = 0; i < hitIds.length; i++) { if (rankOf(hitIds[i]) !== n) return { ok: false, cut: cut, wrong: hitIds[i] }; cut++; n++; }
        return { ok: true, cut: cut, wrong: null };
    }
    /* 寫成「「2＋3」（答案 5）」；單一數字不用寫答案 */
    function nameOfFruit(f) { return '「' + f.label + '」' + (f.plain ? '' : '（答案 ' + f.value + '）'); }
    function whyText(kind, expected, got) {
        if (kind === 'wrong') return '切錯順序了！先要切' + nameOfFruit(expected) + '，你切了' + nameOfFruit(got);
        return nameOfFruit(expected) + '掉下去了，還沒被切到';
    }
    /* 畫面上方的提示：剛開始這一關時的說明（cuts＝0）、之後寫下一個要切誰 */
    function bannerText(q, next) {
        if (next > q.N) return '全部切完！';
        if (next === 1) return q.mode === 'plain' ? '由小到大劃過去：先切 1' : (q.mode === 'mix' ? '有算式了！照答案由小到大切' : (q.mode === 'expr' ? '照答案由小到大切' : '兩位數！答案由小到大切'));
        if (q.mode === 'plain') return '下一個：' + q.fruits[next - 1].label;
        if (q.mode === 'big') return '接著切下一個最小的答案';
        return '下一個：第 ' + next + ' 小的';
    }
    /* 結算畫面的評語：依成績回傳一句話 */
    function rating(n) {
        if (n >= 20) return '切水果大師！';
        if (n >= 12) return '眼明手快！';
        if (n >= 6) return '不錯喔！';
        if (n >= 2) return '再接再厲！';
        return '先看清楚哪一顆最小，再一顆一顆切！';
    }

    /* mount：選單按下這款遊戲時會呼叫它。把「闖關」的流程（第幾關、過關、失敗、結算、最佳紀錄）交給共用骨架 kit.run，我們只提供 setup（每一關怎麼畫）、rating（評語）等小零件。 */
    function mount(root, ctx) {
        kit.run(root, ctx, {
            noTimer: true,                              /* 自己控制節奏（水果自己噴出來、掉下去，漏掉或切錯順序就結束），沒有時間限制，所以不放時間橫條（V1.58.0；見 kit.run 的 o.noTimer） */
            id: ID, G: G, maxLevel: MAX_LEVEL, goodAt: 5, stageClass: 'ordercut-stage',
            numText: function (v) { return v + ' 關'; },
            rating: rating,
            lines: function (S) { return ['通過 ' + S.cleared + ' 關']; },
            setup: setup
        });
    }

    /* setup(api)：每一關開始時呼叫一次，負責出題並把這一關的畫面建出來。api 是共用骨架給的工具：api.stage（這一關的畫面容器）、api.level（第幾關）、
       api.after（延遲執行，換關後自動作廢）、api.timer（倒數計時）、api.pass／api.fail（過關／失敗）。 */
    function setup(api) {
        var stage = api.stage, level = api.level;       /* stage：這一關的畫面容器（要畫的東西都放進去）；level：現在是第幾關 */
        var q = makeLevel(level, api.rand);
        api.info = q;                                   /* 把這一關的題目資料掛在 api.info，測試與 debug 用（玩家看不到） */
        console.log('[照號切水果] 第 ' + level + ' 關：' + q.mode + '、' + q.N + ' 顆、一波 ' + q.size + ' 顆；飛行 ' + q.flight + ' 秒；' + q.fruits.map(function (f) { return f.label; }).join('、'));  /* 在瀏覽器主控台（按 F12）印出這一關的出題內容，方便除錯與驗證 */

        var W = stage.clientWidth || 472, H = stage.clientHeight || 640, R = radiusFor(W), geom = { W: W, H: H, R: R };
        var field = h('div', { 'class': 'ordercut-field' });
        stage.appendChild(field);                       /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
        kit.bgStripe(field, api.my, level, BG);        /* 在木板上墊一層淡淡的旋轉螺紋（BG.from 關之後才出現），水果畫在它上面 */
        var next = h('div', { 'class': 'ordercut-next', text: bannerText(q, 1) }); field.appendChild(next);
        var svg = kit.svg('svg', { 'class': 'ordercut-trail', width: W, height: H, viewBox: '0 0 ' + W + ' ' + H }, field), trail = kit.svg('polyline', { 'class': 'ordercut-trail__l', points: '' }, svg);  /* kit.svg(標籤, 屬性, 父元素)：建立 SVG 向量圖形元素（形狀、線條…），畫圖用，放大縮小不會糊 */
        var els = q.fruits.map(function (f) {
            var el = h('div', { 'class': 'ordercut-fruit ordercut-f' + f.color + (f.plain ? '' : ' ordercut-fruit--expr') });
            el.style.cssText = 'width:' + 2 * R + 'px;height:' + 2 * R + 'px;display:none;';
            el.appendChild(h('div', { 'class': 'ordercut-leaf' }));
            el.appendChild(h('div', { 'class': 'ordercut-label', text: f.label }));
            field.appendChild(el); return el;
        });
        var state = q.fruits.map(function () { return 'wait'; });       /* 'wait'（還沒拋）｜'fly'（在空中）｜'cut'（已切）｜'gone'（掉出去了） */
        var waveAt = [], nextRank = 1, phase = 'play', t0 = performance.now(), pts = [], down = null, posOf = [];  /* waveAt[w]：第 w 波是什麼時候噴出的（秒）；performance.now()：高精度的時間（毫秒），計時用 */
        function nowT() { return (performance.now() - t0) / 1000; }
        function rankOf(id) { return q.fruits[id].rank; }
        function expectedFruit() { return q.fruits[nextRank - 1]; }
        /* 噴出第 w 波 */
        function launch(w) { if (phase !== 'play' || api.over || waveAt[w] != null || w >= q.volleys.length) return; waveAt[w] = nowT(); Sfx.play('pop'); }  /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
        api.after(Math.round(LEAD_S * 1000), function () { launch(0); });  /* api.after(毫秒, 函式)：過幾毫秒再執行；這一關結束後會自動作廢（不會跑到下一關去） */
        /* 水果 i 在時間 t 的位置（它那一波還沒噴就是 null） */
        function posAt(i, t) { var f = q.fruits[i]; return waveAt[f.volley] == null ? null : fruitPos(f, t - waveAt[f.volley], geom); }
        /* 重畫畫面：依目前的狀態（選中了什麼、填了什麼、對或錯…）更新每個元素的外觀 */
        function paint(t) {
            q.fruits.forEach(function (f, i) {
                if (state[i] === 'cut' || state[i] === 'gone') return;
                var p = posAt(i, t); posOf[i] = p;
                if (!p) { els[i].style.display = 'none'; return; }
                els[i].style.display = 'block'; els[i].style.transform = 'translate3d(' + (p.x - R).toFixed(1) + 'px,' + (p.y - R).toFixed(1) + 'px,0) rotate(' + p.ang.toFixed(1) + 'deg)';
                state[i] = 'fly';
            });
        }
        /* 有沒有水果掉出去（飛完了還沒被切） */
        function fallen(t, slack) {
            for (var i = 0; i < q.fruits.length; i++) {
                var f = q.fruits[i];
                if (state[i] !== 'cut' && state[i] !== 'gone' && waveAt[f.volley] != null && t - waveAt[f.volley] > f.t + f.T + slack) return i;
            }
            return -1;
        }
        /* api.over：這一關已經結束（例如測試用 debug.goto 跳關）就不要再動作——kit 的 api.fail／api.pass 是對「目前這一關」生效，舊關卡的迴圈如果還在跑會誤殺新的一關 */
        api.my.loop(function () {                       /* my.loop(函式)：每個畫面更新（約每秒 60 次）就執行一次函式；函式回傳 false 就停止 */
            if (phase !== 'play' || api.over || !stage.isConnected) return false;
            var t = nowT(); paint(t);
            var i = fallen(t, -0.02); if (i >= 0) { lost(i); return false; }
        });
        /* 保底：rAF 被暫停時，用計時器檢查有沒有水果掉出去 */
        (function guard() { api.after(300, function () { if (phase !== 'play' || api.over) return; var i = fallen(nowT(), 0.05); if (i >= 0) { lost(i); return; } guard(); }); })();
        if (level === 1 && kit.once('ordercut.hint')) api.after(Math.round((LEAD_S + 0.7) * 1000), function () {  /* kit.once(key)：同一個頁面只有第一次回傳 true（用來讓提示只出現一次） */
            if (phase !== 'play') return; var p = posAt(0, nowT() + 0.4) || { x: W / 2, y: H / 2 };
            kit.hintOn(stage, null, { mode: 'drag', x: Math.max(40, p.x - 90), y: p.y, dx: 180, dy: 0, delay: 100, text: '劃過 1 號水果' });  /* 操作提示（手指圖示指出該點哪裡）：玩家第一次按下就消失 */
        });

        /* 手指劃過畫面：每一小段線檢查切到哪些水果 */
        field.addEventListener('pointerdown', function (e) {  /* 指標事件（pointer）：手指與滑鼠通用，分成按下、移動、放開三種 */
            if (phase !== 'play' || api.over || down) return;
            e.preventDefault(); try { field.setPointerCapture(e.pointerId); } catch (err) { }  /* preventDefault：取消瀏覽器的預設動作（例如拖曳時的捲動、文字選取） */
            var p = kit.localPt(e, field); down = { id: e.pointerId, x: p.x, y: p.y }; pts = [[p.x, p.y]]; drawTrail();
        });
        field.addEventListener('pointermove', function (e) {
            if (!down || e.pointerId !== down.id || phase !== 'play') return;
            var p = kit.localPt(e, field); slice(down.x, down.y, p.x, p.y); down.x = p.x; down.y = p.y; pts.push([p.x, p.y]); if (pts.length > 10) pts.shift(); drawTrail();
        });
        function up(e) { if (down && e.pointerId === down.id) { down = null; api.after(160, function () { pts = []; drawTrail(); }); } }
        field.addEventListener('pointerup', up); field.addEventListener('pointercancel', up);
        function drawTrail() { trail.setAttribute('points', pts.map(function (p) { return p[0].toFixed(0) + ',' + p[1].toFixed(0); }).join(' ')); }  /* setAttribute：設定元素的 HTML 屬性（例如 aria-label、data-xxx） */
        function slice(ax, ay, bx, by) {
            var t = nowT(), cand = [];
            q.fruits.forEach(function (f, i) { if (state[i] !== 'fly') return; var p = posAt(i, t); if (onScreen(p, geom)) cand.push({ id: i, x: p.x, y: p.y }); });
            var hits = sliceSegment(cand, ax, ay, bx, by, R); if (!hits.length) return;
            var r = judgeCuts(hits, nextRank, rankOf);
            for (var k = 0; k < r.cut; k++) cutFruit(hits[k]);
            if (!r.ok) wrongCut(r.wrong);
            else if (nextRank > q.N) win();
        }
        function cutFruit(i) {
            state[i] = 'cut'; nextRank++; Sfx.play('click');
            var p = posOf[i] || posAt(i, nowT()); els[i].style.display = 'none';
            if (p) [-1, 1].forEach(function (s) { var half = h('div', { 'class': 'ordercut-half ordercut-f' + q.fruits[i].color + (s < 0 ? ' ordercut-half--l' : ' ordercut-half--r') }); half.style.cssText = 'width:' + R + 'px;height:' + 2 * R + 'px;left:' + (p.x - (s < 0 ? R : 0)).toFixed(1) + 'px;top:' + (p.y - R).toFixed(1) + 'px;'; field.appendChild(half); api.after(30, function () { half.style.transform = 'translate(' + (s * 40) + 'px,60px) rotate(' + (s * 40) + 'deg)'; half.style.opacity = '0'; }); api.after(700, function () { if (half.parentNode) half.parentNode.removeChild(half); }); });
            next.textContent = bannerText(q, nextRank);  /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
            /* 這一波切完了：隔一下噴下一波 */
            var w = q.fruits[i].volley;
            if (q.fruits.every(function (f, k) { return f.volley !== w || state[k] === 'cut'; })) api.after(Math.round(NEXT_WAVE_S * 1000), function () { launch(w + 1); });  /* every：每一個元素都符合才是 true */
        }
        /* 過關：鎖住畫面、顯示成功效果，並呼叫 api.pass 進下一關（或結算） */
        function win() {
            if (phase !== 'play' || api.over) return; phase = 'end'; info('全部照順序切完了！', true);
            kit.flash(stage, true, api.my); Sfx.play('ok'); api.pass({ delay: 1500 });  /* kit.flash(舞台, 對或錯, 計時器)：畫面閃一下綠光（答對）或紅光（答錯） */
        }
        function wrongCut(id) { fail('wrong', q.fruits[id], id); }
        function lost(i) { fail('lost', q.fruits[i], i); }
        function info(text, ok) { var el = h('div', { 'class': 'qz-note ordercut-info ' + (ok ? 'ordercut-info--ok' : 'ordercut-info--bad'), text: text }); field.appendChild(el); }
        /* 結束：所有水果停在空中，每顆標上「第幾個要切」，切錯的標紅、本來該切的標綠 */
        function fail(kind, got, gotId) {
            if (phase !== 'play' || api.over) return; phase = 'end'; var tFreeze = nowT();
            var exp = expectedFruit(), why = whyText(kind, kind === 'lost' ? got : exp, got);
            q.fruits.forEach(function (f, i) {
                if (state[i] === 'cut' || state[i] === 'gone') return;                    /* 已經切掉的、掉出去的不畫 */
                var p = posAt(i, tFreeze); if (!p || !onScreen(p, geom)) return;
                els[i].style.display = 'block'; els[i].style.transform = 'translate3d(' + (p.x - R).toFixed(1) + 'px,' + (p.y - R).toFixed(1) + 'px,0) rotate(0deg)';
                var b = h('div', { 'class': 'ordercut-badge' + (i === gotId && kind === 'wrong' ? ' ordercut-badge--bad' : (f.rank === nextRank ? ' ordercut-badge--ok' : '')), text: '第 ' + f.rank + (f.plain ? '' : '＝' + f.value) }); b.style.cssText = 'left:' + (p.x - 36).toFixed(1) + 'px;top:' + (p.y + R * 0.4).toFixed(1) + 'px;'; field.appendChild(b);
                if (i === gotId && kind === 'wrong') els[i].classList.add('ordercut-fruit--bad'); else if (f.rank === nextRank) els[i].classList.add('ordercut-fruit--ok');  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
            });
            if (kind === 'lost') { els[gotId].style.display = 'none'; }
            info(why, false); kit.flash(stage, false, api.my);
            api.fail({ delay: 4000, lines: [why, '已經照順序切了 ' + (nextRank - 1) + ' 顆（一共 ' + q.N + ' 顆）', '答案由小到大：' + q.fruits.map(function (f) { return f.value; }).join('、')] });  /* api.fail({ delay, lines })：宣告「失敗」，delay 毫秒後進結算畫面，lines 是結算要多寫的說明行 */
        }
        /* 驗證用：依序切（solve，直接呼叫切水果）；故意先切第 2 號（wrong）；只排一次 */
        var armed = false;
        /* 給測試／debug 用：api.solve 自動走出正解、api.wrong 故意走錯一步（瀏覽器自動測試會呼叫它們，玩家用不到）。 */
        api.solve = function () {
            if (armed || phase !== 'play') return; armed = true;
            (function step() {
                if (phase !== 'play' || api.over) return;
                var i = nextRank - 1; paint(nowT());
                if (i < q.N && state[i] === 'fly' && posOf[i] && posOf[i].u > 0.2) { cutFruit(i); if (nextRank > q.N) { win(); return; } }
                api.after(120, step);
            })();
        };
        api.wrong = function () {
            if (armed || phase !== 'play') return; armed = true;
            (function step() {
                if (phase !== 'play' || api.over) return;
                paint(nowT());
                if (state[nextRank] === 'fly') { wrongCut(nextRank); return; }       /* nextRank（從 0 數）＝下下一顆 */
                api.after(120, step);
            })();
        };
    }

    /* 遊戲登記資料：id 代號、name 選單上的名稱、rule 玩法說明（**包起來的是粗體重點）、mount 進場函式、score 成績規格、test 給單元測試用的內部函式。 */
    var G = {
        id: ID,
        name: '照號切水果',
        rule: '水果像煙火一樣噴上來，每顆上面寫一個數字或算式，**每一關要切掉 12 顆**。用手指在畫面上劃過去切，**一定要照由小到大的順序**。**切錯順序就結束**，水果掉到畫面下面還沒切到也結束。一開始一次兩顆、只有數字；後面出現「2＋3」「12÷4」這樣的算式、一次三顆四顆，**最難是兩位數的加減乘除**。數字水果會旋轉，6 和 9 看底線（底線在下面才是正的）。',
        mount: mount,
        score: SCORE,
        /* test：把內部函式與參數交給單元測試（test/reaction/ 底下的 t_*.js）使用，遊戲本身不會用到。 */
        test: {
            flightFor: flightFor, omegaFor: omegaFor, volleyFor: volleyFor, modeFor: modeFor, opsFor: opsFor, radiusFor: radiusFor, mulPairs: mulPairs, mulPairsBig: mulPairsBig, canMake: canMake, makeExprFor: makeExprFor, lift: lift, makeLevel: makeLevel, fruitPos: fruitPos, onScreen: onScreen, distToSeg: distToSeg, sliceSegment: sliceSegment, judgeCuts: judgeCuts, whyText: whyText, bannerText: bannerText, rating: rating,
            RAMP_LEVELS: RAMP_LEVELS, N_FRUIT: N_FRUIT, VOLLEY_AT: VOLLEY_AT, MIX_FROM: MIX_FROM, EXPR_ALL_FROM: EXPR_ALL_FROM, MULDIV_FROM: MULDIV_FROM, BIG_FROM: BIG_FROM, BIG_START: BIG_START, FLIGHT_S: FLIGHT_S, OMEGA_DEG: OMEGA_DEG, NEXT_WAVE_S: NEXT_WAVE_S, SLOT_X: SLOT_X, APEX: APEX, APEX_HI: APEX_HI, APEX_LO: APEX_LO, VOLLEY_SPREAD_S: VOLLEY_SPREAD_S, RISE_FRAC: RISE_FRAC, RISE_EASE: RISE_EASE, FALL_EASE: FALL_EASE, VX: VX, R_FRUIT: R_FRUIT, SWING_DEG: SWING_DEG, HIT_PAD: HIT_PAD, LEAD_S: LEAD_S, MAX_LEVEL: MAX_LEVEL, FRUITS: FRUITS
        }
    };
    /* 把這款遊戲登記給選單（沒有這行，選單就看不到它） */
    Reaction.register(G);
})();
