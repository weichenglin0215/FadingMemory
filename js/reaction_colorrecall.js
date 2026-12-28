/* ═══════════════════════════════════════════════════════════════════
   reaction_colorrecall.js — 秒反應・記色調色
   樣式：css/games/reaction_colorrecall.css（這款專屬的 class 一律以「colorrecall-」開頭；共用元件在 css/reaction_common.css）
   先看上面那隻變色龍 3 秒，牠躲起來之後，下面出現另一隻顏色不一樣的變色龍；**點調色盤上的顏料**把牠調回剛剛的顏色。
   按「確定」，只有一次機會。
   ───────────────────────────────────────────────────────────────────
   【操作（玩家意見 2026-12：橫條改成一坨一坨的油畫顏料）】
   · 點一坨顏料：從點的地方彈出一坨「大小隨機」的顏料（倍率 BLOB_SCALE）飛到下面那隻身上，慢慢混勻；
     大小不同、改變的量不同：改變的色差 ＝ BLOB_DE × 倍率²（面積越大改越多）。
   · 混色的方式跟「奶茶調色」一樣：身上的顏色是目標顏色的「一階延遲」（時間常數 MIX_TAU），顏料用同一套流體
     （js/milk_fluid.js）翻滾暈開、FLUID_TAIL_S 秒後淡掉。手指在變色龍身上塗抹可以攪得更快（RUB_TAU）。
   【考哪一項】這不是真的色彩學混色，是簡化過的操作：**每一種顏料只改它負責的那幾項**，所以不管怎麼加都不會混成一坨灰，
     一定調得回目標色。
   · 明度（light）：黑、白。只改明度，彩度與顏色不變。
   · 彩度（chroma）：灰、鮮豔色。只改彩度，明度不變；彩度最低到 C_MIN，不會變成全灰。
   · 顏色（hue，就是色相）：彩虹七色。只改顏色，明度、彩度不變。
   · 明度＋彩度（lc，第 COMBO_FROM 關起）：黑（變暗、變淡）、白（變亮、變淡）、鮮豔色（變鮮豔）。
   · 明度＋顏色（lh，第 COMBO_FROM 關起）：黑、白管明度，彩虹七色管顏色；彩度「記在心裡」不會掉：
     調到很亮或很暗、螢幕顯示不出原本的彩度時只是暫時淡一點，調回中間就恢復。
   ───────────────────────────────────────────────────────────────────
   · 色差：比的是「螢幕上實際畫出來的」兩個顏色（8 位元 RGB）→ CIE Lab → CIEDE2000（js/color_sense.js）。
     判定用的是「已經丟下去的顏料全部混勻之後」的顏色。
   · **關卡制**：一關一回合，**色差（ΔE00）≤ 這一關的容許色差就過關、進下一關；超過就結束**，
     成績＝通過幾關（越大越好）。容許色差 TOL 隨關卡變小：第 1 關 → 到頂（RAMP_LEVELS 關）。每一關的目標色、考哪一項都重新隨機。
   · 背景固定中灰，避免對比錯覺干擾兩塊顏色。
   · 揭曉動畫（V1.28 玩家意見）：按「確定」後，左圖去掉右邊的白框線、右圖去掉左邊的白框線，兩張圖往中間靠攏、緊密併齊
     （兩塊顏色貼在一起才看得出差異）；同時畫面下方用大字體顯示「ΔE XX.XXXX」，從 0.0000 一路上升到最後的色差
     （緊張地揭曉；數字停住之後，畫面寫出「在容許範圍內，過關」或「超過容許範圍」），停住 HOLD_MS 之後才進下一關或結算。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    /* 新手導讀：整個檔案包在 (function () { ... })(); 裡（叫「立即執行函式」），裡面的變數都是這個檔案私有的，不會跟別的遊戲檔案的同名變數打架。
       檔案由上往下大致分成：① 參數區（標題寫著可以自己調整的參數：難度、秒數、文字大多在這）；② 純函式（只做計算、不碰畫面：出題、判斷對錯，單元測試直接測它們）；③ 畫面（mount 是進場、setup 是每一關開始時呼叫，負責把畫面建出來並處理點擊）。
       最後的 Reaction.register(G) 把這款遊戲「登記」給選單（沒有這行，選單就看不到它）。'use strict' 是嚴格模式：打錯變數名稱會直接報錯，而不是默默建立新變數。
       這款遊戲的代號是 'colorrecall'：選單、成績、存檔都靠它；樣式在 css/games/reaction_colorrecall.css，裡面的 class 名稱一律以 colorrecall- 開頭。 */
    'use strict';

    var ID = 'colorrecall';                             /* 這款遊戲的代號：選單、成績、存檔、CSS class 前綴都用它 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 90 };  /* 成績規格：better（max＝越大越好、min＝越小越好）、decimals 小數位數、format 顯示格式、label 名稱、min／max 合理範圍（超出範圍的成績不會送排行榜） */
    var h = UI.h, kit = Reaction.kit;                   /* h：建立網頁元素的小工具；kit：闖關遊戲共用的工具箱 */

    /* ═══ 可以自己調的參數 ═══ */
    var RAMP_LEVELS = 30;                       /* 幾關之後難度到頂（容許色差縮到最小） */
    var TOL = [6, 1.2];                         /* 每一關容許的色差 ΔE00（≤ 這個數字就過關，單位同畫面上的「ΔE XX.XXXX」）：第 1 關 → 到頂；越小越難。ΔE00 5 看得出但很像、1.5 幾乎一樣 */
    var MEMO_S = 3;                             /* 記憶秒數 */
    var ADJUST_S = 60;                          /* 調色的時間限制（秒，V1.58.0，給得很寬裕）：記憶結束後開始倒數，時間到就用目前的顏色交卷 */
    var START_GAP = [16, 20];                     /* 起始顏色離目標的距離範圍（ΔE00）：一定大於容許色差，不會一開始就過關 */
    var TARGET_L = [25, 75], TARGET_C = [25, 75];   /* 目標色的明度 L、彩度 C 範圍（CIELAB LCh）。考「顏色」的題目彩度另外壓在「整圈顏色螢幕都顯示得出來」以內 */
    var COMBO_FROM = 16;                        /* 第幾關起會抽到「兩項一起考」（明度＋彩度、明度＋顏色） */
    /* ── 顏料 ── */
    var BLOB_SCALE = [0.4, 1.6];                /* 一坨顏料的大小倍率：下限、上限（半徑的倍率；每點一次隨機抽一個） */
    var BLOB_R = 12;                            /* 倍率 1 的那一坨，半徑幾 px */
    var BLOB_DE = 1.2;                          /* 倍率 1 的那一坨讓顏色改變幾個 ΔE00；實際 ＝ BLOB_DE × 倍率²（下限 0.6 ≈ 0.8、上限 1.4 ≈ 4.3） */
    var BOTH_SHARE = [0.8, 0.6];                /* 明度＋彩度的題目，黑／白一坨分給明度、彩度的比例 */
    var L_LIMIT = [30, 82];                     /* 明度最暗、最亮只能調到這裡（再過去顏色就看不出來了） */
    var C_MIN = 12;                             /* 彩度最低只能調到這裡（不會變成全灰） */
    /* ── 混色（做法跟「奶茶調色」一樣：一階延遲＋流體）── */
    var MIX_TAU = 1.5;                          /* 顏料自己慢慢混勻的時間常數（秒）：約 3 倍時間（3.6 秒）混到 95% */
    var RUB_TAU = 0.5;                          /* 手指塗抹時的時間常數（秒） */
    var RUB_HOLD_S = 0.25;                      /* 手指停下來之後幾秒內還算在塗抹 */
    var FLY_MS = 380;                           /* 顏料從點的地方飛到身上要多久 */
    var POUR_S = 1.5;                           /* 顏料落下後幾秒內用「正在倒」的流速，之後用收尾的流速 */
    var SWIRL_S = 1.0, SWIRL_V = 48, SWIRL_W = 4;   /* 落點的小漩渦（代替奶茶調色「倒下去的水流」把顏料帶開）：持續幾秒、推力的速度、每秒轉幾弧度 */
    var FLUID_TAIL_S = 3, TAIL_SPEED = 2, TAIL_MIX = 1, TAIL_FADE_S = 1.2;      /* 同奶茶調色：最後一坨落下後翻動幾秒、收尾的時間快慢與混色速度、最後幾秒淡出 */
    /* 流體參數照抄奶茶調色的 FLUID，只把「往下沉」關掉（buoy 0；顏料是抹在身上，不是沉進杯底） */
    var FLUID = { visc: 0, size: 1, speed: 1, mix: 0.56, eddyS: 80, eddy: 0, conf: 0.72, auto: 1, autoF: 0.16, autoS: 3, fade: 2.2, buoy: 0, vort: 9, damp: 0.18, density: 6, alpha: 0.94 };
    var RUB_FLUID = { speed: 2, mix: 1, fade: 1.1 };    /* 塗抹時暫時改掉的流體參數：翻得快、混得快、淡得快 */

    var CUT_MS = 450;                       /* 切掉半邊花多久（毫秒） */
    var JOIN_MS = 1000;                         /* 兩個色塊靠攏的時間 */
    var COUNT_MS = 2200;                        /* 差異數字從 0 升到最後數值的時間 */
    var HOLD_MS = 1500;                         /* 數字停住之後，再維持多久才跳出結算 */

    var DIMS = ['light', 'chroma', 'hue'];          /* 只考一項：light 明度、chroma 彩度、hue 顏色（色相） */
    var COMBOS = ['lc', 'lh'];                      /* 兩項一起考（第 COMBO_FROM 關起） */
    var DIM_NAME = { light: '明度', chroma: '彩度', hue: '顏色', lc: '明度＋彩度', lh: '明度＋顏色' };
    var DIM_ATTRS = { light: ['L'], chroma: ['C'], hue: ['h'], lc: ['L', 'C'], lh: ['L', 'h'] };     /* 這一種題目會變的是 LCh 的哪幾欄 */
    var ATTR_NAME = { L: '明度', C: '彩度', h: '顏色' };
    var ATTR_UNIT = { L: '', C: '', h: '°' };       /* 顏色（色相）是角度 */
    var MAX_LEVEL = 90;                             /* 最後一關：過了第 90 關就算全破（也是成績的上限） */

    /* ── 顏料 ──（rgb 是顏料自己的樣子；h 是彩虹色把顏色往哪個色相角推） */
    var RAINBOW = ['red', 'orange', 'yellow', 'green', 'blue', 'indigo', 'violet'];
    var PAINTS = {
        black: { name: '黑色', rgb: [22, 20, 22], full: '已經是最暗了' },
        white: { name: '白色', rgb: [250, 249, 244], full: '已經是最亮了' },
        gray: { name: '灰色', rgb: [128, 128, 128], full: '已經是最灰了' },
        vivid: { name: '鮮豔色', full: '已經是最鮮豔了' },     /* rgb 依這一題的顏色算（paintRgb） */
        red: { name: '紅色', rgb: [228, 38, 54], h: 30 },
        orange: { name: '橙色', rgb: [246, 128, 32], h: 60 },
        yellow: { name: '黃色', rgb: [250, 212, 30], h: 92 },
        green: { name: '綠色', rgb: [46, 170, 76], h: 144 },
        blue: { name: '藍色', rgb: [30, 132, 222], h: 270 },
        indigo: { name: '靛色', rgb: [70, 68, 180], h: 298 },
        violet: { name: '紫色', rgb: [158, 62, 176], h: 325 }
    };
    var PALETTE = { light: ['black', 'white'], chroma: ['gray', 'vivid'], hue: RAINBOW, lc: ['black', 'white', 'vivid'], lh: ['black'].concat(RAINBOW, ['white']) };

    /* ═══ 純函式（也給 Node 測試用）═══
       顏色狀態 st ＝ { L 明度, C 彩度, h 色相角 }。顏料改的是狀態，畫面上畫的是 colorOf(st)。 */
    function norm360(a) { return (a % 360 + 360) % 360; }
    function hueDelta(from, to) { return ((to - from + 540) % 360) - 180; }   /* 走短邊：從 from 到 to 要轉幾度（−180～180） */
    /* 明度 L、色相 h 時，螢幕顯示得出來的最高彩度 */
    function maxChroma(L, h) {
        var lo = 0, hi = 160;
        for (var i = 0; i < 18; i++) { var mid = (lo + hi) / 2; if (ColorSense.inGamut(ColorSense.lch(L, mid, h))) lo = mid; else hi = mid; }
        return lo;
    }
    /* 明度 L 時「整圈顏色都顯示得出來」的最高彩度 */
    function safeChroma(L) { var best = 999; for (var a = 0; a < 360; a += 4) best = Math.min(best, maxChroma(L, a)); return best; }
    /* 這個狀態畫出來的顏色（Lab）：螢幕顯示不出那麼鮮豔時只把「畫出來的」彩度壓低，狀態裡的彩度不動 */
    function colorOf(st) { return ColorSense.lch(st.L, Math.min(st.C, maxChroma(st.L, st.h)), st.h); }
    /* 目前的顏色跟目標差幾個 ΔE00（這就是過不過關看的數字） */
    function diffOf(cfg, st) { return ColorSense.rgbDeltaE00(ColorSense.toRgb8(cfg.target), ColorSense.toRgb8(colorOf(st))); }
    /* 把 st 的某一欄（'L'／'C'／'h'）往 delta 的方向推，讓畫出來的顏色改變 de 個 ΔE00；最多推到 delta 為止 */
    function toward(st, attr, delta, de) {
        var far = Math.abs(delta), sign = delta < 0 ? -1 : 1;
        function at(a) { var n = { L: st.L, C: st.C, h: st.h }; n[attr] += sign * a; if (attr === 'h') n.h = norm360(n.h); return n; }
        if (far < 0.05) return at(0);
        var from = colorOf(st), lo = 0, hi = far;
        if (ColorSense.deltaE00(from, colorOf(at(far))) <= de) return at(far);
        for (var i = 0; i < 22; i++) { var mid = (lo + hi) / 2; if (ColorSense.deltaE00(from, colorOf(at(mid))) < de) lo = mid; else hi = mid; }
        return at(hi);
    }
    /* 往 sign（+1／−1）方向，這一欄最多還能改多少（帶正負號；到底了是 0） */
    function roomFor(cfg, st, attr, sign) {
        var d;
        if (attr === 'L') d = cfg.lRange[sign > 0 ? 1 : 0] - st.L;
        else if (attr === 'C') d = (sign > 0 ? maxChroma(st.L, st.h) : C_MIN) - st.C;
        else d = sign * 150;
        return d * sign > 0 ? d : 0;
    }
    /* 在 st 上加一坨大小倍率 scale 的顏料 key，回傳新的狀態 */
    function addBlob(cfg, st, key, scale) {
        var de = BLOB_DE * scale * scale, p = PAINTS[key];
        if (p.h != null) return toward(st, 'h', hueDelta(st.h, p.h), de);                    /* 彩虹色：顏色往它那邊轉（不會轉過頭） */
        if (key === 'gray') return toward(st, 'C', roomFor(cfg, st, 'C', -1), de);
        if (key === 'vivid') return toward(st, 'C', roomFor(cfg, st, 'C', 1), de);
        var sign = key === 'white' ? 1 : -1;
        if (cfg.dim !== 'lc') return toward(st, 'L', roomFor(cfg, st, 'L', sign), de);       /* 黑／白：只改明度 */
        /* 明度＋彩度：黑＝變暗又變淡、白＝變亮又變淡 */
        var n = toward(st, 'L', roomFor(cfg, st, 'L', sign), de * BOTH_SHARE[0]);
        n.C = Math.min(n.C, maxChroma(n.L, n.h));
        return toward(n, 'C', roomFor(cfg, n, 'C', -1), de * BOTH_SHARE[1]);
    }
    /* 彩度與色相不變時，明度可以調的範圍（螢幕顯示得出來，而且在 L_LIMIT 以內） */
    function lightRange(t) {
        var lo = t.L, hi = t.L;
        while (lo - 0.5 >= L_LIMIT[0] && ColorSense.inGamut(ColorSense.lch(lo - 0.5, t.C, t.h))) lo -= 0.5;
        while (hi + 0.5 <= L_LIMIT[1] && ColorSense.inGamut(ColorSense.lch(hi + 0.5, t.C, t.h))) hi += 0.5;
        return [lo, hi];
    }
    /* 起始狀態：把目標往外推 START_GAP 個 ΔE00（兩項的題目兩項都推）；推不出那麼遠就回傳 null（換一個目標色） */
    function makeStart(cfg, rand) {
        var attrs = DIM_ATTRS[cfg.dim], gap = kit.randFloat(START_GAP[0], START_GAP[1], rand), each = attrs.length > 1 ? gap * 0.72 : gap, st = cfg.ans;
        for (var i = 0; i < attrs.length; i++) {
            var sign = rand() < 0.5 ? 1 : -1, next = toward(st, attrs[i], roomFor(cfg, st, attrs[i], sign), each);
            if (ColorSense.deltaE00(colorOf(st), colorOf(next)) < each - 0.3) next = toward(st, attrs[i], roomFor(cfg, st, attrs[i], -sign), each);
            st = next;
        }
        var d = diffOf(cfg, st);
        return d >= START_GAP[0] - 0.5 && d <= START_GAP[1] + 1 ? st : null;
    }
    /* 這一關會抽到哪些題目 */
    function dimsFor(level) { return level >= COMBO_FROM ? DIMS.concat(COMBOS) : DIMS; }
    /* 出一回合：回傳 { dim, target（目標色 Lab）, ans（目標的狀態）, lRange（明度可調範圍）, start（起始狀態）} */
    function makeRound(rand, forceDim, level) {
        rand = rand || Math.random;                     /* 沒有傳亂數函式就用 Math.random（測試時可以傳固定的亂數，結果才能重現） */
        var dim = forceDim || kit.pick(dimsFor(level || 1), rand);     /* kit.pick(陣列, rand)：從陣列隨機挑一個元素 */
        var usesHue = dim === 'hue' || dim === 'lh';
        for (var i = 0; i < 400; i++) {
            var L = kit.randFloat(TARGET_L[0], TARGET_L[1], rand);  /* kit.randFloat(最小, 最大, rand)：隨機小數 */
            var cHi = usesHue ? Math.min(TARGET_C[1], safeChroma(L) - 0.5) : TARGET_C[1];
            var raw = ColorSense.lch(L, kit.randFloat(Math.min(TARGET_C[0], cHi), cHi, rand), kit.randFloat(0, 360, rand));
            if (!ColorSense.inGamut(raw)) continue;
            var lab = ColorSense.rgbToLab(ColorSense.toRgb8(raw));  /* 目標色用「螢幕上實際畫出來的」那個顏色，調回原位時色差剛好是 0 */
            var ans = ColorSense.toLch(lab), cfg = { dim: dim, target: lab, ans: ans, lRange: dim === 'light' ? lightRange(ans) : L_LIMIT };
            cfg.start = makeStart(cfg, rand);
            if (cfg.start) return cfg;
        }
        return makeRound(rand, 'hue', level);           /* 幾乎用不到的保底：「顏色」的題目一定做得出來 */
    }
    /* 一階延遲：畫面上的顏色往目標狀態靠近（跟奶茶調色的 lagStep 同一個算法，這裡對明度／彩度／色相分別做，混的過程中不會多變別的項目） */
    function lagState(cur, goal, dt, tau) {
        var k = 1 - Math.exp(-dt / Math.max(tau, 1e-6));
        return { L: cur.L + (goal.L - cur.L) * k, C: cur.C + (goal.C - cur.C) * k, h: norm360(cur.h + hueDelta(cur.h, goal.h) * k) };
    }
    /* 這一關容許的色差 ΔE00（≤ 就過關）：從 TOL[0] 線性縮小到 TOL[1]，四捨五入到小數 2 位 */
    function tolFor(level) { return Math.round(kit.ramp(level, TOL[0], TOL[1], RAMP_LEVELS) * 100) / 100; }
    /* 結算畫面的評語：依成績（通過幾關）回傳一句話 */
    function rating(n) {
        if (n >= 20) return '神乎其技！';
        if (n >= 12) return '高手！';
        if (n >= 7) return '很準！';
        if (n >= 3) return '不錯喔！';
        return '再試一次，會更準！';
    }
    /* 揭曉：兩個色塊的左邊界在進度 e（0～1）時的位置：左塊 10 → 20、右塊 246 → 235（右塊多蓋 1px，避免兩塊中間露出一條細縫） */
    /* 版面（V1.73，使用者指定）：兩隻變色龍一上一下（取消左右微調鈕，把空間留給變色龍）。
       BLOCK_H 一隻的高度；TOP_Y／BOT_Y 上面、下面那隻的位置；合併時兩隻都移到正中間 JOIN_Y */
    var BLOCK_W = 336, BLOCK_H = 218, TOP_Y = 42, BOT_Y = 262, JOIN_Y = 118;
    var JOIN_FROM = { t: TOP_Y, b: BOT_Y }, JOIN_TO = { t: JOIN_Y, b: JOIN_Y };
    /* 揭曉動畫進度 e（0～1）時，兩個色塊的位置（線性內插） */
    function joinPos(e) { return { t: JOIN_FROM.t + (JOIN_TO.t - JOIN_FROM.t) * e, b: JOIN_FROM.b + (JOIN_TO.b - JOIN_FROM.b) * e }; }
    /* 色差數字的格式：小數 4 位，例如 ΔE 3.1416 */
    function fmtDe(v) { return 'ΔE ' + v.toFixed(4); }

    /* mount：選單按下這款遊戲時會呼叫它。把「闖關」的流程（第幾關、過關、失敗、結算、最佳紀錄）交給共用骨架 kit.run，我們只提供 setup（每一關怎麼畫）、rating（評語）等小零件。 */
    function mount(root, ctx) {
        /* V1.57.2.0：成績從「色差 ΔE（越小越好）」變成「通過幾關（越大越好）」，單位不同、舊的最佳紀錄不能比，第一次進來清掉（只清一次）。
           不用 Reaction.migrateBest：它看到 .sync 記號（現行版本寫的最佳紀錄都有）就當成新單位、不會清（做法跟挑豆子一樣）。 */
        var flag = Reaction.bestKey(ID) + '.levels';
        if (!UI.store.get(flag, false)) {               /* UI.store.get／set：讀寫 localStorage（關掉瀏覽器也會記住的資料） */
            UI.store.set(Reaction.bestKey(ID), null);
            UI.store.set(Reaction.bestKey(ID) + '.sync', false);
            UI.store.set(flag, true);
        }
        kit.run(root, ctx, {
            id: ID, G: G, maxLevel: MAX_LEVEL, goodAt: 5, stageClass: 'colorrecall-stage',
            numText: function (v) { return v + ' 關'; },
            rating: rating,
            lines: function (S) { return ['通過 ' + S.cleared + ' 關']; },
            setup: setup
        });
    }

    /* setup(api)：每一關開始時呼叫一次，負責出題並把這一關的畫面建出來。api 是共用骨架給的工具：api.stage（這一關的畫面容器）、api.level（第幾關）、
       api.after（延遲執行，換關後自動作廢）、api.timer（倒數計時）、api.pass／api.fail（過關／失敗）。 */
    function setup(api) {
        var stage = api.stage, my = api.my, level = api.level, tol = tolFor(level);       /* tol：這一關容許的色差（差異 ≤ tol 才過關） */
        var W = stage.clientWidth || 472;
        var cfg = makeRound(api.rand, null, level), phase = 'memo', locked = false, hint = null;  /* cfg：這回合的設定；phase：階段（memo 記憶→adjust 調整→揭曉）；locked：已交卷；hint：操作提示 */
        var goal = cfg.start, shown = cfg.start;        /* goal：丟下去的顏料全部混勻後的狀態（判定看這個）；shown：畫面上正在混的狀態 */
        var tl = cfg.ans;                               /* 目標色的明度 L、彩度 C、色相角 h */
        console.log('[記色調色] 第 ' + level + ' 關（容許 ΔE00 ≤ ' + tol.toFixed(4) + '）：這回合考' + DIM_NAME[cfg.dim] + '；目標 L' + tl.L.toFixed(4) + ' C' + tl.C.toFixed(4) + ' h' + tl.h.toFixed(4) + '；起始 L' + cfg.start.L.toFixed(4) + ' C' + cfg.start.C.toFixed(4) + ' h' + cfg.start.h.toFixed(4));  /* 在瀏覽器主控台（按 F12）印出這一關的出題內容，方便除錯與驗證 */

        /* quiz＝上面那隻（題目）、mineC＝下面那隻（玩家調的答案，身上可以抹顏料） */
        var quiz = buildCham('colorrecall-block--top'), mineC = buildCham('colorrecall-block--bot', true), left = quiz.el, right = mineC.el;
        var blockX = (W - BLOCK_W) / 2, K = BLOCK_W / VBX.w;      /* K：變色龍畫布的 1 單位是幾 px */
        [left, right].forEach(function (e) { e.style.width = BLOCK_W + 'px'; e.style.height = BLOCK_H + 'px'; e.style.left = blockX + 'px'; });
        left.style.top = TOP_Y + 'px'; right.style.top = BOT_Y + 'px';
        var label = h('div', { 'class': 'colorrecall-label' });          // 躲起來的那隻身上寫的字
        if (Skin.fx) Skin.fx().clear();
        var count = h('div', { 'class': 'colorrecall-count', text: String(MEMO_S) });
        var memo = h('div', { 'class': 'colorrecall-memo', text: '記住上面變色龍的顏色' });
        var dimTag = h('div', { 'class': 'colorrecall-dim', text: '這次考' + DIM_NAME[cfg.dim] + '　容許色差 ≤ ' + tol.toFixed(4) });                                   /* 一行放得下（太長會折成兩行，蓋到色塊） */
        quiz.color(ColorSense.css(cfg.target));
        mineC.ghost();
        label.appendChild(count); label.appendChild(memo); right.appendChild(label);
        /* 開場示範：題目變色龍的輪廓一圈一圈亮起來＝「看這裡、記住牠」（光圈在身體外面，不會蓋到顏色） */
        Skin.intro(my, 'colorrecall', 150, function (fx) { var o = Skin.at(left, 0.5, 0.5); fx.play(2300, function (x, p) { if (phase !== 'memo') return false; for (var i = 0; i < 3; i++) { var q = (p * 2.4 + i / 3) % 1; x.globalAlpha = (1 - q) * Math.min(1, (1 - p) * 5); Skin.ell(x, o.x, o.y - 4, 168 + q * 34, 88 + q * 26); x.strokeStyle = '#ffffff'; x.lineWidth = 5 * (1 - q) + 1; x.stroke(); } }); });
        [left, right, dimTag].forEach(function (e) { stage.appendChild(e); });  /* forEach：對陣列的每個元素各做一次 */

        /* ── 調色盤（記憶結束後才出現）：放在下面那隻與「確定」鈕的正中間 ── */
        var keys = PALETTE[cfg.dim], zig = keys.length > 7;       /* 九坨（明度＋顏色）排成上下交錯，才點得準 */
        var size = zig ? 58 : Math.min(76, Math.floor((W - 24) / keys.length) - 2);
        var palY = Math.round((BOT_Y + BLOCK_H + (stage.clientHeight || 640) - 72) / 2) - 4;
        var gap = keys.length > 1 ? Math.min(size * 1.7, (W - 24 - size) / (keys.length - 1)) : 0, firstX = W / 2 - gap * (keys.length - 1) / 2;
        var spots = keys.map(function (k, i) { return { x: firstX + i * gap, y: palY + (zig ? (i % 2 ? 13 : -13) : 0) }; });
        var board = h('div', { 'class': 'colorrecall-pal' });
        board.style.left = (firstX - size / 2 - 10) + 'px'; board.style.width = (gap * (keys.length - 1) + size + 20) + 'px';
        board.style.top = (palY - size / 2 - (zig ? 16 : 6)) + 'px'; board.style.height = (size + (zig ? 32 : 12)) + 'px';
        /* 顏料的顏色：鮮豔色用固定明度畫（跟目標明度無關，才不會洩漏答案） */
        function paintRgb(key) {
            if (key !== 'vivid') return PAINTS[key].rgb;
            var c = ColorSense.toRgb8(ColorSense.lch(58, maxChroma(58, cfg.ans.h), cfg.ans.h));
            return [c.r, c.g, c.b];
        }
        function paintUrl(key) { var rgb = paintRgb(key); return 'url(' + Skin.sprite('cr-paint-' + rgb.join('-'), 96, 96, paintArt(rgb), 2) + ')'; }
        var blobBtns = keys.map(function (k, i) {
            var b = h('button', { 'class': 'colorrecall-blob', type: 'button', attrs: { 'aria-label': PAINTS[k].name + '顏料' } });
            b.style.left = (spots[i].x - size / 2) + 'px'; b.style.top = (spots[i].y - size / 2) + 'px'; b.style.width = b.style.height = size + 'px';
            b.style.backgroundImage = paintUrl(k);
            kit.onTap(b, function (e) { squeeze(k, kit.localPt(e, stage)); });   /* 從手指點的地方彈出去 */
            return b;
        });
        var okBtn = h('button', { 'class': 'btn btn--go colorrecall-ok', text: '確定' });
        var msg = h('div', { 'class': 'colorrecall-msg' });
        var big = h('div', { 'class': 'colorrecall-big', text: fmtDe(0) });             /* 揭曉時的大字：ΔE XX.XXXX */
        var ctrl = [board].concat(blobBtns, [okBtn]);
        ctrl.forEach(function (e) { e.style.display = 'none'; stage.appendChild(e); });
        stage.appendChild(msg); stage.appendChild(big);

        /* ── 混色的狀態 ── */
        var clock = 0, lastSplat = -99, swirl = null, rubAt = -99, rubJet = null, rub = null, pending = [];
        var fl = null, FH = 300 * VBX.h / VBX.w, FY0 = 430 - FH / 2;       /* 流體：畫布對到模擬的 x 100～400、y FY0～FY0+FH（中心 430） */
        var note = h('div', { 'class': 'colorrecall-note', text: '' }), noteDefault = '點顏料・塗抹牠混得更快', noteNo = 0;
        function say(text) { var no = ++noteNo; note.textContent = text; my.after(1200, function () { if (no === noteNo) note.textContent = noteDefault; }); }
        function paintMine() { mineC.paint(ColorSense.css(colorOf(shown))); }

        /* 倒數 */
        for (var k = 1; k <= MEMO_S; k++) (function (k) { my.after(k * 1000, function () { if (k < MEMO_S) { count.textContent = String(MEMO_S - k); Sfx.play('tick'); } else toAdjust(); }); })(k);  /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */  /* 倒數：每一秒把數字減一（最後一秒結束就進入調整階段）；用立即執行函式存住 k */
        /* 記憶時間到：上面那隻躲起來（改成說明文字）、下面那隻變成玩家要調的顏色，調色盤與按鈕出現 */
        function toAdjust() {
            if (phase !== 'memo') return;
            phase = 'adjust';
            note.textContent = noteDefault;
            quiz.ghost(); label.innerHTML = ''; label.classList.add('colorrecall-label--ask'); label.appendChild(h('div', { 'class': 'colorrecall-memo', text: '我剛剛是什麼顏色？' })); label.appendChild(note); left.appendChild(label);
            var o1 = Skin.at(left, 0.5, 0.5); Skin.fx().burst('puff', o1.x, o1.y, { n: 16, cs: ['#ffffff', '#d9dcd9'], s: [14, 26], v: [60, 190], g: -20, life: [0.4, 0.8] });          // 「噗」一聲躲起來
            ctrl.forEach(function (e) { e.style.display = ''; });
            mineC.color(ColorSense.css(colorOf(shown)));
            fl = getFluid();
            if (fl) { fl.reset(); fl.o.mode = 1; mineC.layer(fluidCv); fluidCv.style.opacity = 0; }
            /* 操作提示（只在第一次進遊戲時）：手指點第一坨顏料 */
            if (kit.once('colorrecall.hint')) hint = kit.fingerHint(stage, { mode: 'tap', x: spots[0].x, y: spots[0].y, text: '點顏料，擠到牠身上', delay: 300, labelAbove: true });  /* kit.once(key)：同一個頁面只有第一次回傳 true（用來讓提示只出現一次） */
            Sfx.play('go');
            Skin.intro(my, 'colorrecall2', 100, function (fx) { var o = Skin.at(stage); fx.play(1600, function (x, p) { if (pending.length || lastSplat >= 0 || phase !== 'adjust' || locked) return false; spots.forEach(function (s, i) { Skin.ring(x, o.x + s.x, o.y + s.y, size * 0.6, (p * 2 + i * 0.13) % 1); }); }); });
            /* 時間限制（V1.58.0）：調色階段開始倒數（畫面最上方的時間橫條），時間到就用目前的顏色交卷；按「確定」交卷時 submit 會先停掉倒數 */
            api.timer(ADJUST_S * 1000, function () { submit(); });
            my.loop(function (now, dt) {                /* 每個畫面更新：顏色往目標混、顏料翻滾 */
                if (locked) return false;
                var d = Math.min(dt, 50) / 1000, rubbing;
                clock += d; rubbing = clock - rubAt < RUB_HOLD_S;
                shown = lagState(shown, goal, d, rubbing ? RUB_TAU : MIX_TAU);
                paintMine();
                stepFluid(d, rubbing);
            });
        }
        function stepFluid(d, rubbing) {
            if (!fl || lastSplat < 0) return;
            if (rubbing) lastSplat -= d;                /* 塗抹時顏料「老得」比較快＝混得比較快 */
            var age = clock - lastSplat;
            if (age > FLUID_TAIL_S) { fluidCv.style.opacity = 0; fl.reset(); fl.o.mode = 1; lastSplat = -99; return; }
            var stir = rubbing ? rubJet : null;
            if (!stir && swirl && clock - swirl.t0 < SWIRL_S) {      /* 落點的小漩渦：推力的位置繞著落點轉一圈多 */
                var a = swirl.a + (clock - swirl.t0) * SWIRL_W * swirl.dir;
                stir = { x: swirl.x + Math.cos(a) * swirl.r, y: swirl.y + Math.sin(a) * swirl.r, r: swirl.r * 1.3, vx: -Math.sin(a) * SWIRL_V * swirl.dir, vy: Math.cos(a) * SWIRL_V * swirl.dir };
            }
            fl.frame(d, false, rubbing ? RUB_FLUID : (age < POUR_S ? null : { speed: TAIL_SPEED, mix: TAIL_MIX }), stir);
            fl.drawColor(FY0, FH);
            fluidCv.style.opacity = Math.max(0, Math.min(1, (FLUID_TAIL_S - age) / TAIL_FADE_S));
        }
        /* 點了一坨顏料：抽一個大小，從點的地方飛到下面那隻身上 */
        function squeeze(key, from) {
            if (phase !== 'adjust' || locked) return;
            hideHint();
            var scale = kit.randFloat(BLOB_SCALE[0], BLOB_SCALE[1], Math.random), sz = BLOB_R * scale * 2.5;
            var bx = kit.randFloat(-46, 46, Math.random), by = kit.randFloat(-34, 8, Math.random);          /* 落在身上的位置（變色龍畫布單位） */
            var tx = blockX + (bx - VBX.l) * K, ty = BOT_Y + (by - VBX.t) * K;
            var el = h('div', { 'class': 'colorrecall-fly' });
            el.style.width = el.style.height = sz.toFixed(1) + 'px'; el.style.backgroundImage = paintUrl(key);
            el.style.left = (from.x - sz / 2).toFixed(1) + 'px'; el.style.top = (from.y - sz / 2).toFixed(1) + 'px';
            stage.appendChild(el);
            var p = { key: key, scale: scale, bx: bx, by: by, el: el, done: false };
            pending.push(p);
            Sfx.play('click');
            my.tween(FLY_MS, function (e) {
                if (p.done) return;
                el.style.left = (from.x + (tx - from.x) * e - sz / 2).toFixed(1) + 'px';
                el.style.top = (from.y + (ty - from.y) * e - Math.sin(e * Math.PI) * 50 - sz / 2).toFixed(1) + 'px';
            }, kit.linear).then(function () { land(p); });
        }
        /* 顏料落到身上：改目標顏色、在落點噴開 */
        function land(p) {
            if (p.done) return;
            p.done = true;
            if (p.el.parentNode) p.el.parentNode.removeChild(p.el);
            var before = goal, info = PAINTS[p.key];
            goal = addBlob(cfg, goal, p.key, p.scale);
            if (Math.abs(before.L - goal.L) + Math.abs(before.C - goal.C) + Math.abs(hueDelta(before.h, goal.h)) < 0.05) say(info.full || ('顏色已經是' + info.name + '了'));
            if (fl) {
                var rgb = paintRgb(p.key), x = 100 + (p.bx - VBX.l) / VBX.w * 300, y = FY0 + (p.by - VBX.t) / VBX.h * FH, r = BLOB_R * p.scale * 300 / BLOCK_W;
                fl.src.push({ x: x, y: y, r: r, c: [rgb[0] / 255, rgb[1] / 255, rgb[2] / 255] });
                fl.left = FLUID.autoS;                  /* 落下後自己攪一陣子 */
                swirl = { x: x, y: y, r: r, a: Math.random() * Math.PI * 2, dir: Math.random() < 0.5 ? 1 : -1, t0: clock };
                lastSplat = clock;
            }
            Sfx.play('pop');
        }
        /* 拿掉操作提示 */
        function hideHint() { if (hint) { hint.remove(); hint = null; } }

        /* 塗抹：手指在下面那隻身上移動，把顏料攪開 */
        right.addEventListener('pointerdown', function (e) {  /* 指標事件（pointer）：手指與滑鼠通用，分成按下、移動、放開三種 */
            if (rub || phase !== 'adjust' || locked) return;
            e.preventDefault();                          /* preventDefault：取消瀏覽器的預設動作（例如拖曳時的捲動、文字選取） */
            try { right.setPointerCapture(e.pointerId); } catch (err) { }  /* setPointerCapture：手指移出元素範圍後，仍然持續收到這個元素的移動事件（拖曳才不會中斷） */
            var pt = kit.localPt(e, stage); rub = { id: e.pointerId, x: pt.x, y: pt.y, t: performance.now() };
        });
        right.addEventListener('pointermove', function (e) {
            if (!rub || e.pointerId !== rub.id || phase !== 'adjust' || locked) return;
            var pt = kit.localPt(e, stage), now = performance.now(), dt = Math.max(8, now - rub.t) / 1000, dx = pt.x - rub.x, dy = pt.y - rub.y, u = 300 / BLOCK_W;
            if (Math.hypot(dx, dy) < 1) return;
            hideHint();
            rubJet = { x: 100 + (pt.x - blockX) * u, y: FY0 + (pt.y - BOT_Y) * u, r: 40, vx: kit.clamp(dx / dt * u, -500, 500), vy: kit.clamp(dy / dt * u, -500, 500) };
            rubAt = clock; rub.x = pt.x; rub.y = pt.y; rub.t = now;
        });
        function endRub(e) { if (rub && e.pointerId === rub.id) rub = null; }
        right.addEventListener('pointerup', endRub); right.addEventListener('pointercancel', endRub);
        kit.onTap(okBtn, function () { submit(); });    /* kit.onTap(元素, 函式)：幫元素綁定「點一下」的動作（手機觸控與電腦滑鼠通用，反應比一般 click 快） */

        /* 按「確定」交卷：算玩家的顏色跟目標的 ΔE，揭曉（兩個色塊靠攏、差異數字跳動） */
        function submit() {
            if (locked || phase !== 'adjust') return;
            api.stopTimer();                            /* 交卷了：停掉調色的倒數（時間橫條停在原地） */
            pending.forEach(land);                      /* 還在空中的顏料也算 */
            locked = true; hideHint(); ctrl.forEach(function (e) { e.style.display = 'none'; });
            Sfx.play('click');
            var m = colorOf(goal), real = diffOf(cfg, goal), from = shown;
            label.remove(); quiz.color(ColorSense.css(cfg.target)); quiz.mood('wow'); mineC.mood('wow'); right.style.zIndex = 2;
            var mv = ColorSense.toLch(m), attrs = DIM_ATTRS[cfg.dim];  /* 目標值、你調到的值（這一題考的那幾欄） */
            var detail = attrs.map(function (a) { return (attrs.length > 1 ? ATTR_NAME[a] + ' ' : '') + '目標 ' + tl[a].toFixed(4) + ATTR_UNIT[a] + '，你調到 ' + mv[a].toFixed(4) + ATTR_UNIT[a]; }).join('；');
            /* 揭曉：左圖去掉右邊的白框線、右圖去掉左邊的白框線 → 兩張圖往中間靠攏併齊，同時下方的差異數字從 0 往上跳 */
            /* 切開：上面那隻的右半邊、下面那隻的左半邊先收掉，再一起移到中間合成一隻（右半多蓋 0.6 單位，中間不露縫）。
               同時把還沒混完的顏色補到位、顏料雲淡掉 */
            my.tween(CUT_MS, function (e) {
                quiz.cut(-1, e); mineC.cut(1, e * 0.994);
                shown = lagState(from, goal, e >= 1 ? 1e9 : -Math.log(1 - e), 1); paintMine();
                if (fluidCv) fluidCv.style.opacity = Math.min(+fluidCv.style.opacity || 0, 1 - e);
            }, kit.easeInOutCubic);
            my.after(CUT_MS + JOIN_MS * 0.55, function () { big.classList.add('colorrecall-big--on'); });          /* 下面那隻往上讓開之後，大字才出現 */
            my.tween(COUNT_MS, function (e) { big.textContent = fmtDe(real * e); }, kit.easeOutCubic).then(function () {  /* my.tween(毫秒, 函式)：動畫補間：在這段時間內，函式每一幀會收到 0→1 的進度 */
                big.textContent = fmtDe(real);
                var pass = real <= tol + 1e-12;                                        /* 色差不超過這一關的容許值就過關 */
                msg.textContent = pass ? '在容許範圍（≤ ' + tol.toFixed(4) + '）內，過關！' : '超過容許範圍（≤ ' + tol.toFixed(4) + '）了';
                msg.classList.add('colorrecall-msg--on'); kit.flash(stage, pass, my);   /* kit.flash(舞台, 對或錯, 計時器)：畫面閃一下綠光（過關）或紅光（失敗） */
                mineC.mood(pass ? 'happy' : 'cry');
                finale(pass);
                my.after(HOLD_MS, function () {
                    if (pass) { api.pass({ delay: 200 }); return; }                      /* api.pass({ delay })：宣告「過關」，delay 毫秒後進下一關（最後一關則進結算） */
                    api.fail({
                        delay: 500, lines: [                                       /* api.fail({ delay, lines })：宣告「失敗」，delay 毫秒後進結算畫面，lines 是結算要多寫的說明行 */
                            '第 ' + level + ' 關考' + DIM_NAME[cfg.dim] + '：' + detail,
                            '人眼色差 ' + fmtDe(real) + '，這一關容許 ≤ ' + tol.toFixed(4)
                        ]
                    });
                });
            });
            my.after(CUT_MS * 0.6, function () {
                my.tween(JOIN_MS, function (e) {
                    var p = joinPos(e); left.style.top = p.t.toFixed(2) + 'px'; right.style.top = p.b.toFixed(2) + 'px';
                }, kit.easeInOutCubic);
            });
        }

        /* 結尾表演：過關＝變色龍吐出長舌頭捲走一隻小蟲、灑星星；沒過＝掉眼淚、下起小雨 */
        function finale(pass) {
            var fx = Skin.fx(), o = Skin.at(right, 0, 0), k = BLOCK_W / VBX.w, mx = o.x + (94 - VBX.l) * k, my0 = o.y + (-6 - VBX.t) * k;
            lion(pass);
            if (!pass) { fx.rain('drop', { n: 34, cs: ['#a9d4ea', '#7fb8d8'], s: [6, 11] }); return; }
            fx.play(1300, function (x, p) {
                var bugX = mx + 52, bugY = my0 - 58 + Math.sin(p * 30) * 4, out = Skin.seg(p, 0.3, 0.42), back = Skin.seg(p, 0.46, 0.62), q = out - back, tx = Skin.lerp(mx, bugX, q), ty = Skin.lerp(my0, bugY, q);
                if (q > 0) { x.strokeStyle = '#e8708a'; x.lineWidth = 8; x.lineCap = 'round'; x.beginPath(); x.moveTo(mx, my0); x.quadraticCurveTo((mx + tx) / 2 + 12, my0 - 6 * q, tx, ty); x.stroke(); Skin.circ(x, tx, ty, 8); x.fillStyle = '#e8708a'; x.fill(); }
                if (p < 0.62) { var bx = p < 0.44 ? bugX : tx, by = p < 0.44 ? bugY : ty;[-1, 1].forEach(function (d) { Skin.ell(x, bx + d * 6, by - 6, 7, 4, d * (0.5 + Math.sin(p * 90) * 0.4)); x.fillStyle = 'rgba(255,255,255,0.8)'; x.fill(); }); Skin.ell(x, bx, by, 6, 5); x.fillStyle = '#3a3230'; x.fill(); }
            });
            my.after(850, function () { fx.burst('star', mx, my0, { n: 20, cs: ['#ffd84d', '#ffffff', '#ffb3c0'], s: [8, 15], v: [140, 420], life: [0.8, 1.5] }); });
        }

        api.info = { level: level, tol: tol, cfg: cfg, state: function () { return { goal: goal, shown: shown, diff: diffOf(cfg, goal), phase: phase }; } };   /* 這一關的題目資料（測試與 debug 用，玩家看不到） */
        /* 給測試／debug 用：api.solve 直接調到目標色交卷、api.wrong 停在起始顏色交卷（一定超過容許色差）、api.squeeze 模擬點一坨顏料 */
        api.solve = function () { toAdjust(); if (locked) return; pending.forEach(land); goal = shown = cfg.ans; paintMine(); submit(); };
        api.wrong = function () { toAdjust(); if (locked) return; pending.forEach(land); goal = shown = cfg.start; paintMine(); submit(); };
        api.squeeze = function (key) { toAdjust(); var i = keys.indexOf(key); if (i >= 0) squeeze(key, { x: spots[i].x, y: spots[i].y }); };
    }

    /* ═══ 主題外觀（V1.73）：變色龍躲貓貓 ═══
       上下兩隻變色龍：上面是題目、下面是答案。確定之後，上面那隻只留左半邊往下移、下面那隻只留右半邊往上移，
       合成一隻，左右兩半的顏色差別一眼就看出來。身體是「一整片同一個顏色」，沒有陰影和花紋，才不會影響判斷；
       背景中央刻意用中性的灰，只有四周才畫綠葉，避免旁邊的顏色干擾眼睛。 */
    var SKIN = {
        ink: 'light', flat: true,
        bg: function (x, W, H) {
            var S = Skin, r = S.rnd(4), i, cs = ['#87998a', '#7d9081', '#92a294']; x.fillStyle = '#7f817f'; x.fillRect(0, 0, W, H);
            S.INK = '#6a6d69';          // 葉子的邊線也用灰色：這一款考的是顏色，旁邊不能有搶眼的顏色
            for (i = 0; i < 22; i++) { var side = i % 2, py = 120 + (i >> 1) * 66 + r() * 30; S.leaf(x, side ? W - r() * 16 : r() * 16, py, 1 + r() * 0.7, (side ? Math.PI : 0) + (r() - 0.5) * 1.6, cs[i % 3]); }
            S.INK = '#6b4423';
        }
    };
    /* 樹枝（變色龍腳下踩的；中間到兩端都一樣粗，切成兩半再合起來才接得上） */
    function twig(x, w, h) { var S = Skin; S.rr(x, 3, h * 0.28, w - 6, h * 0.44, 4); x.fillStyle = '#a08f7e'; x.fill(); x.strokeStyle = '#3f3a36'; x.lineWidth = 2.6; x.stroke(); }
    /* 調色盤上擠出來的一坨油畫顏料：底下有影子、表面有擠出來的旋紋與尖角（純色塊，不用漸層） */
    function shade(rgb, k) { return 'rgb(' + rgb.map(function (v) { return Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k); }).join(',') + ')'; }
    function paintArt(rgb) {
        return function (x, w) {
            var base = shade(rgb, 0), dark = shade(rgb, -0.32), light = shade(rgb, 0.45), c = w / 2, R = w * 0.41, r = Skin.rnd(rgb[0] + rgb[1] * 3 + rgb[2] * 7 + 5), n = 9, pts = [], i;
            for (i = 0; i < n; i++) { var a = i / n * Math.PI * 2, kk = R * (0.86 + r() * 0.22); pts.push([c + Math.cos(a) * kk, c + 2 + Math.sin(a) * kk * 0.86]); }
            function mid(p, q) { return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; }
            function outline() { var m = mid(pts[n - 1], pts[0]); x.beginPath(); x.moveTo(m[0], m[1]); for (var j = 0; j < n; j++) { var e = mid(pts[j], pts[(j + 1) % n]); x.quadraticCurveTo(pts[j][0], pts[j][1], e[0], e[1]); } x.closePath(); }
            x.lineCap = x.lineJoin = 'round';
            x.save(); x.translate(0, 4); outline(); x.fillStyle = 'rgba(0,0,0,0.28)'; x.fill(); x.restore();
            outline(); x.fillStyle = base; x.fill(); x.strokeStyle = dark; x.lineWidth = 3; x.stroke();
            x.strokeStyle = dark; x.lineWidth = R * 0.13; x.beginPath(); x.arc(c, c + 3, R * 0.46, 0.12 * Math.PI, 1.05 * Math.PI); x.stroke();
            x.strokeStyle = light; x.lineWidth = R * 0.15; x.beginPath(); x.arc(c - R * 0.08, c, R * 0.6, 1.08 * Math.PI, 1.52 * Math.PI); x.stroke();
            x.beginPath(); x.moveTo(c - R * 0.22, c - R * 0.02); x.quadraticCurveTo(c + R * 0.02, c - R * 0.66, c + R * 0.36, c - R * 0.5); x.quadraticCurveTo(c + R * 0.08, c - R * 0.34, c + R * 0.22, c + R * 0.08); x.closePath(); x.fillStyle = base; x.fill(); x.strokeStyle = dark; x.lineWidth = 2.4; x.stroke();
        };
    }
    /* 顏料流體：整個遊戲共用一張畫布（瀏覽器能開的 WebGL 數量有限），換關時重設、換到新的變色龍身上。不支援就回傳 null（只有顏色慢慢變） */
    var fluid = null, fluidCv = null;
    function getFluid() {
        if (fluid || !window.MilkFluid) return fluid;
        try {
            var cv = h('canvas', { 'class': 'colorrecall-fluid' }), k = BLOCK_W / VBX.w;
            cv.width = BLOCK_W * 2; cv.height = BLOCK_H * 2;
            /* 只讓顏料出現在變色龍的身體裡面：把身體的外框路徑換算成 px 當裁切範圍 */
            var d = Skin.pathD(Skin.cast.chameleonPath).replace(/(-?[\d.]+) (-?[\d.]+)/g, function (m, x, y) { return ((x - VBX.l) * k).toFixed(1) + ' ' + ((y - VBX.t) * k).toFixed(1); });
            cv.style.clipPath = 'path("' + d + '")'; cv.style.webkitClipPath = 'path("' + d + '")';
            fluid = MilkFluid(cv, FLUID); fluidCv = cv;
            cv.addEventListener('webglcontextlost', function () { fluid = null; fluidCv = null; });
        } catch (err) { console.error(err); }
        return fluid;
    }
    var VBX = { l: -105, t: -74, w: 210, h: 136 };                 /* 一隻變色龍的畫布範圍（SVG 單位；身體中心是 0,0） */
    var chamNo = 0;
    /* 建一隻變色龍。color(css) 換身體顏色（順便換回平常的表情）；paint(css) 只換顏色；ghost() 變成虛線剪影（躲起來）；mood(m) 換表情；
       cut(side, p) 只留左(-1)／右(1)半邊，p 0～1 是切掉的進度。paintable：true＝臉另外放一層，layer(元素) 可以把顏料畫布夾在身體與臉中間 */
    function buildCham(cls, paintable) {
        var el = h('div', { 'class': 'colorrecall-block ' + cls }), sv = kit.svg('svg', { 'class': 'colorrecall-cham', viewBox: [VBX.l, VBX.t, VBX.w, VBX.h].join(' ') }, el);
        var id = 'crclip' + (++chamNo), cp = kit.svg('clipPath', { id: id }, kit.svg('defs', {}, sv)), rc = kit.svg('rect', { x: VBX.l, y: VBX.t, width: VBX.w, height: VBX.h }, cp), g = kit.svg('g', { 'clip-path': 'url(#' + id + ')' }, sv);
        Skin.img(g, 'cr-twig', VBX.l, 40, VBX.w, 20, twig, 3);
        var D = Skin.pathD(Skin.cast.chameleonPath), LEG = 'M-26 18L-34 34L-26 48M30 20L38 34L30 48';
        kit.svg('path', { 'class': 'colorrecall-rimleg', d: LEG }, g); kit.svg('path', { 'class': 'colorrecall-rim', d: D }, g);
        var leg = kit.svg('path', { 'class': 'colorrecall-leg', d: LEG }, g), body = kit.svg('path', { 'class': 'colorrecall-body', d: D }, g), faces = {};
        var faceSv = paintable ? kit.svg('svg', { 'class': 'colorrecall-cham colorrecall-cham--face', viewBox: [VBX.l, VBX.t, VBX.w, VBX.h].join(' ') }, el) : null;
        var faceG = faceSv ? kit.svg('g', { 'clip-path': 'url(#' + id + ')' }, faceSv) : g;
        ['idle', 'happy', 'cry', 'wow'].forEach(function (m) { faces[m] = Skin.img(faceG, 'cr-face-' + m, VBX.l, VBX.t, VBX.w, VBX.h, function (x) { x.translate(-VBX.l, -VBX.t); Skin.cast.chameleonFace(x, { mood: m, t: 260 }, '#d9d3c4'); }, 3); });
        var C = {
            el: el,
            color: function (c) { el.classList.remove('colorrecall-block--info'); C.paint(c); C.mood('idle'); },
            paint: function (c) { body.style.fill = c; leg.style.stroke = c; },
            layer: function (node) { el.insertBefore(node, faceSv); },
            ghost: function () { el.classList.add('colorrecall-block--info'); body.style.fill = ''; leg.style.stroke = ''; C.mood(null); },
            mood: function (m) { for (var k in faces) faces[k].style.display = k === m ? '' : 'none'; },
            cut: function (side, p) { var w = VBX.w / 2 * (2 - p); rc.setAttribute('width', w); rc.setAttribute('x', side < 0 ? VBX.l : VBX.l + VBX.w - w); }
        };
        return C;
    }
    /* 吉祥物舞獅：站在左下角（變色龍、色差數字的外面） */
    function lion(pass) {
        if (!window.Skin || !window.Mascot) return;
        Reaction.kit.ownLion(Skin.fx(), { x: 58, y: 606, h: 138, moods: ['star'] });
    }
    /* ═══ 主題外觀結束 ═══ */

    /* 遊戲登記資料：id 代號、name 選單上的名稱、rule 玩法說明（**包起來的是粗體重點）、mount 進場函式、score 成績規格、test 給單元測試用的內部函式。 */
    var G = {
        skin: SKIN,                       // 主題外觀（背景與文字顏色；js/skin.js）
        id: ID,
        name: '記色調色',
        rule: '先看上面那隻變色龍 3 秒，**記住牠的顏色**。3 秒後牠會躲起來，下面出現另一隻變色龍。**點調色盤上的顏料**，就會擠一坨（大小隨機）到牠身上慢慢混勻，用手指在牠身上**塗抹可以混得更快**。調成剛剛看到的顏色就按「確定」。每次考明度（黑、白）、彩度（灰、鮮豔色）或顏色（彩虹七色）其中一項；第 ' + COMBO_FROM + ' 關起還會兩項一起考。按「確定」之後，兩隻各留一半合成一隻讓你比較。用人眼色差 ΔE 評分，**在容許範圍內就過關**，容許範圍一關比一關小。',
        mount: mount,
        score: SCORE,
        test: { tolFor: tolFor, RAMP_LEVELS: RAMP_LEVELS, TOL: TOL, MAX_LEVEL: MAX_LEVEL, MEMO_S: MEMO_S, joinPos: joinPos, fmtDe: fmtDe, JOIN_FROM: JOIN_FROM, JOIN_TO: JOIN_TO, JOIN_MS: JOIN_MS, COUNT_MS: COUNT_MS, HOLD_MS: HOLD_MS, makeRound: makeRound, rating: rating, DIMS: DIMS, COMBOS: COMBOS, COMBO_FROM: COMBO_FROM, dimsFor: dimsFor, DIM_ATTRS: DIM_ATTRS, PAINTS: PAINTS, PALETTE: PALETTE, addBlob: addBlob, colorOf: colorOf, diffOf: diffOf, lagState: lagState, maxChroma: maxChroma, START_GAP: START_GAP, TARGET_L: TARGET_L, TARGET_C: TARGET_C, L_LIMIT: L_LIMIT, C_MIN: C_MIN, BLOB_SCALE: BLOB_SCALE, BLOB_DE: BLOB_DE, MIX_TAU: MIX_TAU, RUB_TAU: RUB_TAU, FLUID: FLUID }
    };
    /* 把這款遊戲登記給選單（沒有這行，選單就看不到它） */
    Reaction.register(G);
})();
