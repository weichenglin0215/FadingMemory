/* ═══════════════════════════════════════════════════════════════════
   reaction_pinwheel.js — 秒反應・轉風車（企劃 378「打蛋白」的換主題版）
   樣式：css/games/reaction_pinwheel.css（這款專屬的 class 一律以「pinwheel-」開頭；共用元件在 css/reaction_common.css）
   使用者很喜歡「在螢幕上持續快速畫圈圈」的玩法，但打蛋白很難明確分出過關，所以換成「轉風車」——**過關條件一眼就看得出來**：
   **手指繞著風車快快畫圈，風車就會跟著轉；要讓風車的轉速停在「綠色範圍」裡，連續撐滿指定的秒數**。
   速度表上有一條綠色的範圍、右邊有紅色的危險區：轉太慢進度會倒退，轉太快（衝進紅色區太久）風車就壞掉了。
   ───────────────────────────────────────────────────────────────────
   · 手指的轉速（angularRate）：用手指在風車周圍的「角度變化」算——每兩個相鄰的觸控點，相對風車中心的角度差（取 −180°～180°，避免跨過 ±180° 的跳躍），
     加總最近 RATE_WINDOW 秒的角度差 ÷ 窗口時間 ＝ 每秒轉幾圈（不分順時針、逆時針）。手指離風車中心太近（< R_MIN）的點不算。手指放開或停住，轉速就是 0。
   · 綠色範圍（V1.63.0 玩家意見：難度提高、範圍縮窄）：範圍下緣＝最低轉速 LOW（第 1 關 1.5 → 到頂 5.0 圈／秒），寬度＝BAND（1.0 → 0.2 圈／秒）。
     第 DRIFT_FROM 關起，遊戲進行中綠色範圍會自己上下移動（driftPath／bandAt）：最低轉速的浮動值在第 DRIFT_FROM 關是 −1.0～+0.3，
     到頂是 −4.0～+1.0（DRIFT_DOWN、DRIFT_UP）。移動是平滑的、有速度上限（DRIFT_RATE），每次到定點會停一下（DRIFT_REST_S）。
     V1.65（玩家意見：第 10 關綠色範圍移動太快）：DRIFT_UP、DRIFT_RATE、DRIFT_REST_S 都改成 [第 DRIFT_FROM 關 → 到頂] 兩個數字，
     剛開始移動的關卡慢（速度小、停得久、往上浮得少），越後面越快。
   · 風車的轉速（stepWheel）：有慣性——風車轉速 ω 往「手指轉速 ω_in」靠近（時間常數 TAU 秒），再加上一陣一陣的陣風 g(t)（讓轉速自己飄，要一直微調）：
         dω/dt ＝ (ω_in − ω) ÷ TAU ＋ g(t)；g(t) 是兩個不同頻率正弦波的組合（gustAt），振幅隨關卡增加。
   · 過關的進度（progressStep）：轉速在綠色範圍 [lo, hi] 裡，進度每秒增加 1／HOLD_S；不在範圍裡，每秒倒退 DECAY／HOLD_S；進度滿了就過關。
     轉速超過紅線（綠色範圍上緣的 BREAK_RATIO 倍，而且至少高出 BREAK_PAD）累積超過 BREAK_S 秒 → 風車壞了（失敗）；時間到進度還沒滿 → 失敗。
   · 難度（線性，到 RAMP_LEVELS 關到頂）：最低轉速、範圍寬度（見上）、要撐的秒數 HOLD_S、陣風的強度 GUST、限時 LIMIT_S。
   · 揭曉：失敗時畫出「風車轉速隨時間變化」的折線圖，疊上綠色範圍和紅線，標出什麼時候超出去、什麼時候進度沒了。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    /* 新手導讀：整個檔案包在 (function () { ... })(); 裡（叫「立即執行函式」），裡面的變數都是這個檔案私有的，不會跟別的遊戲檔案的同名變數打架。
       檔案由上往下大致分成：① 參數區（標題寫著可以自己調整的參數：難度、秒數、文字大多在這）；② 純函式（只做計算、不碰畫面：出題、判斷對錯，單元測試直接測它們）；③ 畫面（mount 是進場、setup 是每一關開始時呼叫，負責把畫面建出來並處理點擊）。
       最後的 Reaction.register(G) 把這款遊戲「登記」給選單（沒有這行，選單就看不到它）。'use strict' 是嚴格模式：打錯變數名稱會直接報錯，而不是默默建立新變數。
       這款遊戲的代號是 'pinwheel'：選單、成績、存檔都靠它；樣式在 css/games/reaction_pinwheel.css，裡面的 class 名稱一律以 pinwheel- 開頭。 */
    'use strict';

    var ID = 'pinwheel';                                /* 這款遊戲的代號：選單、成績、存檔、CSS class 前綴都用它 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 90 };  /* 成績規格：better（max＝越大越好、min＝越小越好）、decimals 小數位數、format 顯示格式、label 名稱、min／max 合理範圍（超出範圍的成績不會送排行榜） */
    var h = UI.h, kit = Reaction.kit;                   /* h：建立網頁元素的小工具；kit：闖關遊戲共用的工具箱 */

    /* ═══ 可以自己調的參數 ═══ */
    var RAMP_LEVELS = 30;                       /* 幾關之後難度到頂 */
    var LOW = [1.5, 5.0];                       /* 綠色範圍的最低轉速（圈／秒）：第 1 關 → 到頂 */
    var BAND = [0.9, 0.3];                      /* 綠色範圍的寬度（圈／秒）：第 1 關 → 到頂（越窄越難） */
    var DRIFT_FROM = 5;                        /* 第幾關起綠色範圍會在遊戲中移動 */
    var DRIFT_DOWN = [1.0, 4.0];                /* 最低轉速最多往下浮動多少（圈／秒）：第 DRIFT_FROM 關 → 到頂 */
    var DRIFT_UP = [0.3, 1.2];                  /* 最低轉速最多往上浮動多少（圈／秒）：第 DRIFT_FROM 關 → 到頂 */
    var DRIFT_RATE = [0.05, 0.33];                /* 範圍移動的平均速度上限（圈／秒，每秒；太快手指跟不上）：第 DRIFT_FROM 關 → 到頂（V1.65：第 10 關太快，起點改成 0.2） */
    var DRIFT_START_S = 3;                      /* 開場幾秒之內不移動（讓玩家先轉起來） */
    var DRIFT_REST_S = [3, 1.2];                /* 每次移到定點之後停幾秒：第 DRIFT_FROM 關 → 到頂（越後面停得越短） */
    var HOLD_S = [5, 30];                        /* 要在綠色範圍裡撐幾秒（進度滿）：第 1 關 → 到頂 */
    var GUST = [0, 0.5];                        /* 陣風的強度（圈／秒²）：第 1 關 → 到頂（V1.63.0：範圍變窄很多，陣風跟著調小，不然到頂時風比範圍還大） */
    var LIMIT_S = [20, 90];                     /* 限時（秒）：第 1 關 → 到頂 */
    var TAU = 0.35;                             /* 風車的慣性：轉速追上手指轉速的時間常數（秒） */
    var DECAY = 1.0;                            /* 不在綠色範圍時，進度倒退的速度（相對於增加的速度的倍數） */
    var BREAK_RATIO = 1.0;                      /* 轉速超過「綠色範圍上緣 × 這個數」就進入危險區（紅色） */
    var BREAK_PAD = 0.6;                        /* 紅線至少比綠色範圍上緣高這麼多（圈／秒）：範圍很低的時候才不會一超過就壞 */
    var BREAK_S = 1.0;                          /* 在危險區累積超過幾秒，風車就壞了 */
    var RATE_WINDOW = 0.3;                      /* 算手指轉速時看最近幾秒 */
    var R_MIN = 36;                             /* 手指離風車中心至少多遠（px）才算畫圈 */
    var GAUGE_PAD = 1.15;                       /* 速度表的最大刻度＝這一關紅線最高可能的位置 × 這個數 */
    var BLADE_GAP = 12;                         /* 扇葉尖端離虛線圓圈多遠（px）；圓圈的半徑見 RING */
    var SAMPLE_S = 0.05;                        /* 紀錄轉速折線圖的取樣間隔（秒） */
    var MAX_LEVEL = 90;                             /* 最後一關：過了第 90 關就算全破（也是成績的上限） */

    /* ═══ 純函式（也給 Node 測試用）═══ */
    function ramp(level, pair) { return kit.ramp(level, pair[0], pair[1], RAMP_LEVELS); }  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */
    function lowFor(level) { return Math.round(ramp(level, LOW) * 1000) / 1000; }  /* Math.round：四捨五入成整數 */
    function bandFor(level) { return Math.round(ramp(level, BAND) * 1000) / 1000; }
    /* 這一關範圍的移動設定：{ down 最多往下浮多少, up 最多往上浮多少, rate 移動速度上限, rest 到定點後停幾秒 }；不浮動的關卡回傳 null。
       四個數字都是「第 DRIFT_FROM 關 → 到頂」線性變化（t：0 → 1） */
    function driftFor(level) {
        if (level < DRIFT_FROM) return null;
        var t = kit.clamp((level - DRIFT_FROM) / (RAMP_LEVELS - DRIFT_FROM), 0, 1);   /* t：從第 DRIFT_FROM 關（0）到難度到頂（1） */
        function mix(pair) { return Math.round((pair[0] + (pair[1] - pair[0]) * t) * 1000) / 1000; }
        return { down: mix(DRIFT_DOWN), up: mix(DRIFT_UP), rate: mix(DRIFT_RATE), rest: mix(DRIFT_REST_S) };
    }
    /* 紅線的位置（看綠色範圍上緣） */
    function breakLineFor(hi) { return Math.max(hi * BREAK_RATIO, hi + BREAK_PAD); }
    function holdFor(level) { return Math.round(ramp(level, HOLD_S) * 1000) / 1000; }
    function gustFor(level) { return Math.round(ramp(level, GUST) * 1000) / 1000; }
    function limitFor(level) { return Math.round(ramp(level, LIMIT_S) * 1000) / 1000; }
    /* 範圍移動的路線：一串「路標」[時間, 浮動值]。先在原位停 DRIFT_START_S 秒，之後一段一段移到新的浮動值（每次至少移動全部範圍的三分之一，看得出來在動），
       移到定點後停 d.rest 秒（速度上限 d.rate，兩個都隨關卡變，見 driftFor）。回傳的陣列時間由小到大，涵蓋整個限時。 */
    function driftPath(d, limit, rand) {
        if (!d) return null;
        var path = [[0, 0], [DRIFT_START_S, 0]], t = DRIFT_START_S, v = 0, span = d.down + d.up;
        while (t < limit) {
            var nv = v;
            for (var i = 0; i < 20 && Math.abs(nv - v) < span / 3; i++) nv = Math.round(kit.randFloat(-d.down, d.up, rand) * 1000) / 1000;  /* kit.randFloat(最小, 最大, rand)：隨機小數 */
            t += Math.max(1.5, Math.abs(nv - v) / d.rate); path.push([Math.round(t * 1000) / 1000, nv]);
            t += d.rest; path.push([Math.round(t * 1000) / 1000, nv]);
            v = nv;
        }
        return path;
    }
    /* t 秒時的浮動值：在兩個路標之間用 smoothstep（慢→快→慢）平滑過去 */
    function offsetAt(path, t) {
        if (!path) return 0;
        for (var i = 1; i < path.length; i++) {
            if (t <= path[i][0]) {
                var a = path[i - 1], b = path[i], u = b[0] > a[0] ? Math.max(0, (t - a[0]) / (b[0] - a[0])) : 1;
                return a[1] + (b[1] - a[1]) * u * u * (3 - 2 * u);
            }
        }
        return path[path.length - 1][1];
    }
    /* t 秒時的綠色範圍與紅線：{ lo, hi, brk } */
    function bandAt(q, t) {
        var lo = q.lo + offsetAt(q.path, t || 0), hi = lo + q.width;
        return { lo: lo, hi: hi, brk: breakLineFor(hi) };
    }
    /* 一關：{ level, lo, hi（開場的綠色範圍）, width, breakLine（開場的紅線）, drift（浮動幅度或 null）, path（移動路線或 null）, hold, limit, gust（{ A, f1, f2, p1, p2 }）, maxSpeed（速度表最大刻度） } */
    function makeLevel(level, rand) {
        rand = rand || Math.random;                     /* 沒有傳亂數函式就用 Math.random（測試時可以傳固定的亂數，結果才能重現） */
        var lo = lowFor(level), width = bandFor(level), hi = Math.round((lo + width) * 1000) / 1000, d = driftFor(level), limit = limitFor(level);
        var gust = { A: gustFor(level), f1: Math.round(kit.randFloat(0.35, 0.6, rand) * 1000) / 1000, f2: Math.round(kit.randFloat(0.9, 1.5, rand) * 1000) / 1000, p1: Math.round(kit.randFloat(0, 6.28, rand) * 1000) / 1000, p2: Math.round(kit.randFloat(0, 6.28, rand) * 1000) / 1000 };
        return {
            level: level, lo: lo, hi: hi, width: width, breakLine: Math.round(breakLineFor(hi) * 1000) / 1000, drift: d, path: driftPath(d, limit, rand), hold: holdFor(level), limit: limit,
            gust: gust, maxSpeed: Math.round(breakLineFor(hi + (d ? d.up : 0)) * GAUGE_PAD * 100) / 100
        };
    }
    /* 陣風：t 秒時對風車轉速的加速度（圈／秒²） */
    function gustAt(g, t) { return g.A * (0.6 * Math.sin(6.2832 * g.f1 * t + g.p1) + 0.4 * Math.sin(6.2832 * g.f2 * t + g.p2)); }
    /* 手指的轉速（圈／秒）：samples ＝ [{ t（秒）, x, y }]（相對風車中心的座標），now ＝ 現在的時間；只看最近 window 秒；離中心太近的點不算 */
    function angularRate(samples, now, win, rmin) {
        win = win == null ? RATE_WINDOW : win; rmin = rmin == null ? R_MIN : rmin;
        var prev = null, tot = 0;
        for (var i = 0; i < samples.length; i++) {
            var s = samples[i]; if (s.t < now - win) continue;
            if (Math.hypot(s.x, s.y) < rmin) { prev = null; continue; }
            var a = Math.atan2(s.y, s.x);
            if (prev != null) { var d = a - prev; if (d > Math.PI) d -= 2 * Math.PI; else if (d < -Math.PI) d += 2 * Math.PI; tot += d; }
            prev = a;
        }
        return Math.abs(tot) / (2 * Math.PI) / win;     /* Math.abs：取絕對值（去掉負號） */
    }
    /* 風車轉速往前走 dt 秒：ω' ＝ (ωin − ω)/TAU ＋ 陣風加速度；轉速不會是負的 */
    function stepWheel(w, wIn, dt, gAcc, tau) { tau = tau == null ? TAU : tau; return Math.max(0, w + ((wIn - w) / tau + gAcc) * dt); }
    /* 進度往前走 dt 秒：在綠色範圍裡增加、不在就倒退，夾在 0～1 */
    function progressStep(p, inBand, dt, hold) { return Math.max(0, Math.min(1, p + (inBand ? dt / hold : -DECAY * dt / hold))); }
    /* 在危險區的累積時間往前走 dt：在危險區就增加；回到安全區慢慢減少（減得比增加慢，一碰就記） */
    function breakStep(b, inDanger, dt) { return inDanger ? b + dt : Math.max(0, b - dt * 0.5); }
    function inBand(q, w, t) { var b = bandAt(q, t); return w >= b.lo && w <= b.hi; }
    /* 純模擬：給一個「手指轉速控制器」controller(t, w, q) → ωin（圈／秒），以 dt 往前走，回傳 { result: 'pass'｜'time'｜'break', t, progress, trace } */
    function simulate(q, controller, dt, tAdd) {
        dt = dt || 0.01; var w = 0, p = 0, b = 0, t = 0, trace = [];
        while (t < q.limit) {
            var win = controller(t, w, q); w = stepWheel(w, win, dt, gustAt(q.gust, t)); t += dt;
            p = progressStep(p, inBand(q, w, t), dt, q.hold); b = breakStep(b, w > bandAt(q, t).brk, dt);
            trace.push(w);
            if (b >= BREAK_S) return { result: 'break', t: t, progress: p, trace: trace };
            if (p >= 1) return { result: 'pass', t: t, progress: p, trace: trace };
        }
        return { result: 'time', t: t, progress: p, trace: trace };
    }
    /* 這一關的綠色範圍寫成文字 */
    function rangeText(q) {
        return q.drift ? '寬 ' + q.width.toFixed(4) + ' 圈／秒、會移動的綠色範圍' : q.lo.toFixed(4) + '～' + q.hi.toFixed(4) + ' 圈／秒';
    }
    function whyText(kind, q) {
        if (kind === 'break') return '風車轉太快壞掉了！超過紅線太久';
        if (kind === 'time') return '時間到了！風車沒有在' + rangeText(q) + '裡撐滿 ' + q.hold.toFixed(4) + ' 秒';
        return '風車穩穩地轉了 ' + q.hold.toFixed(4) + ' 秒！';
    }
    /* 結算畫面的評語：依成績回傳一句話 */
    function rating(n) {
        if (n >= 15) return '風車大師！';
        if (n >= 9) return '手速穩定！';
        if (n >= 5) return '不錯喔！';
        if (n >= 2) return '再接再厲！';
        return '繞著風車快快畫圈！';
    }

    /* mount：選單按下這款遊戲時會呼叫它。把「闖關」的流程（第幾關、過關、失敗、結算、最佳紀錄）交給共用骨架 kit.run，我們只提供 setup（每一關怎麼畫）、rating（評語）等小零件。 */
    function mount(root, ctx) {
        kit.run(root, ctx, {
            id: ID, G: G, maxLevel: MAX_LEVEL, goodAt: 5, stageClass: 'pinwheel-stage',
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
        console.log('[轉風車] 第 ' + level + ' 關：綠色範圍 ' + q.lo + '～' + q.hi + ' 圈/秒（寬 ' + q.width + '）' + (q.drift ? '，會移動 −' + q.drift.down + '～+' + q.drift.up : '') + '；撐 ' + q.hold + ' 秒；陣風 ' + q.gust.A + '；限時 ' + q.limit + ' 秒');  /* 在瀏覽器主控台（按 F12）印出這一關的出題內容，方便除錯與驗證 */

        var W = stage.clientWidth || 472, H = stage.clientHeight || 640;
        var cx = Math.round(W / 2), cy = Math.round(H * 0.50), RING = Math.min(200, Math.round(W * 0.4));
        var field = h('div', { 'class': 'pinwheel-field' });
        stage.appendChild(field);                       /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
        var tip = h('div', { 'class': 'qz-note pinwheel-tip', text: level === 1 ? '繞著風車畫圈，停在綠色範圍！' : (q.drift ? '小心！綠色範圍會移動' : '轉速停在綠色範圍，撐滿進度') });
        field.appendChild(tip);
        /* 速度表（橫條）：0～maxSpeed；綠色範圍、紅色危險區、目前轉速的指針 */
        var BW = W - 40, bar = h('div', { 'class': 'pinwheel-gauge' }); bar.style.cssText = 'left:20px;top:64px;width:' + BW + 'px;'; field.appendChild(bar);
        function X(v) { return Math.round(BW * Math.min(1, v / q.maxSpeed)); }
        var band = h('div', { 'class': 'pinwheel-band' }); bar.appendChild(band);
        var danger = h('div', { 'class': 'pinwheel-danger' }); danger.style.right = '0'; bar.appendChild(danger);
        var needle = h('div', { 'class': 'pinwheel-needle' }); bar.appendChild(needle);
        var lab = h('div', { 'class': 'pinwheel-gauge__lab', text: '' }); lab.style.cssText = 'left:20px;top:100px;right:20px;'; field.appendChild(lab);
        /* 把綠色範圍、紅色區和下面那行字畫到 t 秒時的位置（位置沒變就不重寫，省電） */
        var shownLo = null;
        function showBand(t) {
            var b = bandAt(q, t), key = b.lo.toFixed(2);
            if (key === shownLo) return;
            shownLo = key;
            band.style.left = X(b.lo) + 'px'; band.style.width = Math.max(4, X(b.hi) - X(b.lo)) + 'px'; danger.style.left = X(b.brk) + 'px';
            lab.textContent = '綠色＝' + b.lo.toFixed(4) + '～' + b.hi.toFixed(4) + ' 圈／秒';
        }
        showBand(0);
        /* 軌道圈（提示怎麼畫）、風車 */
        var svg = kit.svg('svg', { 'class': 'pinwheel-svg', width: W, height: H, viewBox: '0 0 ' + W + ' ' + H }, field);  /* kit.svg(標籤, 屬性, 父元素)：建立 SVG 向量圖形元素（形狀、線條…），畫圖用，放大縮小不會糊 */
        kit.svg('circle', { 'class': 'pinwheel-track', cx: cx, cy: cy, r: RING }, svg);
        var fxOn = !!window.Skin; if (fxOn) Skin.img(svg, 'pinwheel-mill', cx - 60, cy - 42, 120, 220, millArt, 2);
        /* 扇葉：長度 BL 接近虛線圓圈（離圓圈 BLADE_GAP），形狀照比例放大 */
        var BL = RING - BLADE_GAP, bladeD = 'M0,0 L' + (-0.46 * BL).toFixed(1) + ',' + (-0.12 * BL).toFixed(1) + ' Q' + (-0.42 * BL).toFixed(1) + ',' + (-0.94 * BL).toFixed(1) + ' 0,' + (-BL) + ' Z';
        var wheel = kit.svg('g', { 'class': 'pinwheel-wheel', transform: 'translate(' + cx + ',' + cy + ')' }, svg), blades = kit.svg('g', {}, wheel);
        for (var b = 0; b < 4; b++) { kit.svg('path', { 'class': 'pinwheel-blade pinwheel-blade' + b, d: bladeD, transform: 'rotate(' + (b * 90) + ')' }, blades); }
        if (fxOn) for (b = 0; b < 4; b++) { kit.svg('path', { 'class': 'pinwheel-spar', d: 'M0,0 L0,-' + BL, transform: 'rotate(' + (b * 90) + ')' }, blades); }          // 扇葉上的主桿
        kit.svg('circle', { 'class': 'pinwheel-hub', cx: 0, cy: 0, r: 15 }, wheel);
        kit.svg('rect', { 'class': 'pinwheel-pole', x: cx - 5, y: cy + 8, width: 10, height: 120, rx: 4 }, svg);
        /* 進度條 */
        var prog = h('div', { 'class': 'pinwheel-prog' }), fill = h('div', { 'class': 'pinwheel-prog__fill' }); prog.appendChild(fill); prog.style.cssText = 'left:20px;right:20px;top:' + (cy + RING + 18) + 'px;'; field.appendChild(prog);
        var plab = h('div', { 'class': 'pinwheel-prog__lab', text: '在綠色範圍撐滿 ' + q.hold.toFixed(4) + ' 秒' }); plab.style.cssText = 'left:20px;right:20px;top:' + (cy + RING + 18 + 38) + 'px;'; field.appendChild(plab);
        var info = h('div', { 'class': 'qz-note pinwheel-info', text: '' }); info.style.cssText = 'top:' + (cy + RING + 18 + 76) + 'px;'; field.appendChild(info);
        if (level === 1 && kit.once('pinwheel.hint')) kit.hintOn(stage, null, { mode: 'hold', x: cx + RING * 0.7, y: cy - RING * 0.7, delay: 700, text: '繞著風車快快畫圈' });  /* 操作提示（手指圖示指出該點哪裡）：玩家第一次按下就消失 */

        var phase = 'play', t0 = performance.now(), w = 0, p = 0, br = 0, ang = 0, samples = [], down = null, lastT = 0, wIn = 0, trace = [], nextSample = 0, override = null;  /* performance.now()：高精度的時間（毫秒），計時用 */
        var fxAt = 0;
        /* 轉動中的提醒：在綠色範圍＝花瓣繞著風車飛；進入紅色危險區＝冒煙、塔身發抖 */
        function windFx(t, good, bad) {
            if (!fxOn || t < fxAt) return; var o = Skin.at(field, 0, 0), a = Math.random() * 6.28, fx = Skin.fx();
            if (bad) { fxAt = t + 0.13; fx.burst('puff', o.x + cx, o.y + cy, { n: 2, cs: ['#8a8078', '#c9c0b6'], s: [12, 22], v: [30, 90], g: -80, life: [0.5, 0.9] }); wheel.classList.add('pinwheel-wheel--bad'); return; }
            wheel.classList.remove('pinwheel-wheel--bad');
            if (good) { fxAt = t + 0.16; fx.burst('petal', o.x + cx + Math.cos(a) * BL, o.y + cy + Math.sin(a) * BL, { n: 1, cs: ['#ff9fb5', '#ffd34d', '#ffffff', '#b48be0'], s: [8, 12], v: [130, 210], ang: a + Math.PI / 2, spread: 0.5, g: 30, life: [0.6, 1.1] }); }
        }
        if (fxOn) Skin.intro(api.my, 'pinwheel', 250, function (fx) {          // 開場示範：一陣風繞著虛線圓圈跑兩圈，後面拖著花瓣 ＝ 手指要這樣畫圈
            fx.play(2600, function (x, pp) { if (down || phase !== 'play') return false; var o = Skin.at(field, 0, 0), X = o.x + cx, Y = o.y + cy, a = -Math.PI / 2 + pp * pp * Math.PI * 5, al = Math.min(1, pp * 10, (1 - pp) * 7); x.lineCap = 'round'; for (var i = 0; i < 26; i++) { var q = a - i * 0.055; x.globalAlpha = al * (1 - i / 26) * 0.9; x.strokeStyle = '#ffffff'; x.lineWidth = 15 * (1 - i / 26) + 2; x.beginPath(); x.arc(X, Y, RING, q - 0.06, q); x.stroke(); } x.globalAlpha = al; for (i = 0; i < 6; i++) { var b2 = a - 0.25 - i * 0.24, rr = RING + Math.sin(i * 2.4 + pp * 20) * 13; Skin.at0(x, X + Math.cos(b2) * rr, Y + Math.sin(b2) * rr, b2 + i, 1, function () { Skin.PART.petal(x, 10, ['#ff9fb5', '#ffd34d', '#ffffff'][i % 3]); }); } Skin.circ(x, X + Math.cos(a) * RING, Y + Math.sin(a) * RING, 13); x.fillStyle = '#f08a2c'; x.fill(); x.strokeStyle = '#ffffff'; x.lineWidth = 4; x.stroke(); });
        });
        function nowS() { return (performance.now() - t0) / 1000; }
        function frame(now) {
            var t = (now - t0) / 1000, dt = Math.min(0.05, t - lastT); lastT = t; if (dt <= 0) return;
            /* 手指轉速：放開、或最近沒有新的觸控點，就是 0 */
            wIn = override ? override(t, w) : (down ? angularRate(samples, t) : 0);
            w = stepWheel(w, wIn, dt, gustAt(q.gust, t));
            var now2 = bandAt(q, t), good = inBand(q, w, t);
            showBand(t);
            p = progressStep(p, good, dt, q.hold); br = breakStep(br, w > now2.brk, dt);
            ang += w * 360 * dt; wheel.setAttribute('transform', 'translate(' + cx + ',' + cy + ') rotate(' + (ang % 360).toFixed(1) + ')');  /* setAttribute：設定元素的 HTML 屬性（例如 aria-label、data-xxx） */
            needle.style.left = X(w) + 'px'; needle.classList.toggle('pinwheel-needle--ok', good); needle.classList.toggle('pinwheel-needle--bad', w > now2.brk);  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
            fill.style.width = (100 * p).toFixed(1) + '%'; fill.classList.toggle('pinwheel-prog__fill--on', good); band.classList.toggle('pinwheel-band--on', good);
            windFx(t, good, w > now2.brk);
            if (t >= nextSample) { trace.push([t, w]); nextSample += SAMPLE_S; }
            if (p >= 1) finish('pass'); else if (br >= BREAK_S) finish('break'); else if (t >= q.limit) finish('time');
        }
        api.my.loop(function (now) { if (phase !== 'play' || api.over || !stage.isConnected) return false; frame(now); });  /* my.loop(函式)：每個畫面更新（約每秒 60 次）就執行一次函式；函式回傳 false 就停止 */
        /* 保底：rAF 被暫停時，限時一到還是要結束 */
        api.after(Math.round(q.limit * 1000) + 400, function () { if (phase === 'play') finish('time'); });  /* api.after(毫秒, 函式)：過幾毫秒再執行；這一關結束後會自動作廢（不會跑到下一關去） */
        api.timer(Math.round(q.limit * 1000), function () { if (phase === 'play') finish('time'); });  /* 開始倒數（畫面上方的時間條）：時間到就呼叫後面那個函式 */

        /* 手指：按住畫圈（pointerdown／move／up／cancel）；座標換成「相對風車中心」 */
        field.addEventListener('pointerdown', function (e) {  /* 指標事件（pointer）：手指與滑鼠通用，分成按下、移動、放開三種 */
            if (phase !== 'play' || api.over || down) return;
            e.preventDefault(); try { field.setPointerCapture(e.pointerId); } catch (err) { }  /* preventDefault：取消瀏覽器的預設動作（例如拖曳時的捲動、文字選取） */
            down = { id: e.pointerId }; samples = []; push(e);
        });
        function push(e) { var pt = kit.localPt(e, field); samples.push({ t: nowS(), x: pt.x - cx, y: pt.y - cy }); if (samples.length > 80) samples.shift(); }
        field.addEventListener('pointermove', function (e) { if (down && e.pointerId === down.id && phase === 'play') push(e); });
        function up(e) { if (down && e.pointerId === down.id) { down = null; samples = []; } }
        field.addEventListener('pointerup', up); field.addEventListener('pointercancel', up);

        /* 這一局結束：算出成績並進入結算畫面 */
        function finish(kind) {
            if (phase !== 'play' || api.over) return;
            phase = 'end'; api.stopTimer();
            var why = whyText(kind, q);
            info.textContent = why;                     /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
            if (fxOn) {                                                   // 結尾：撐滿了＝舞獅比 YA、滿天花瓣；轉壞了＝扇葉飛出去、冒煙、舞獅嚇一跳；時間到＝舞獅哭
                var o = Skin.at(field, 0, 0), fx = Skin.fx(), X = o.x + cx, Y = o.y + cy, win = kind === 'pass'; wheel.classList.remove('pinwheel-wheel--bad');
                if (win) { fx.rain('petal', { n: 60, cs: ['#ff9fb5', '#ffd34d', '#ffffff', '#b48be0'], s: [8, 15] }); fx.burst('star', X, Y, { n: 20, cs: ['#ffd84d', '#ffffff'], s: [8, 16], v: [160, 420], life: [0.8, 1.4] }); }
                if (kind === 'break') { wheel.style.opacity = 0; fx.play(1500, function (x, pp) { ['#e2584a', '#f7cf3e', '#5b9bd8', '#5bae62'].forEach(function (c, i) { var a = i * Math.PI / 2 + 0.6, d = pp * 330; x.globalAlpha = 1 - pp * 0.8; Skin.at0(x, X + Math.cos(a) * d, Y + Math.sin(a) * d * 0.8 + pp * pp * 260, a + pp * 14, 1, function () { x.beginPath(); x.moveTo(0, 0); x.lineTo(-0.46 * BL, -0.12 * BL); x.quadraticCurveTo(-0.42 * BL, -0.94 * BL, 0, -BL); x.closePath(); x.fillStyle = c; x.fill(); x.strokeStyle = Skin.INK; x.lineWidth = 5; x.lineJoin = 'round'; x.stroke(); }); }); }); fx.burst('puff', X, Y, { n: 16, cs: ['#8a8078', '#c9c0b6', '#ece6de'], s: [16, 34], v: [60, 200], g: -40, life: [0.8, 1.6] }); }
                lion(win, X + 118, Y + 206);
            }
            if (kind === 'pass') { info.classList.add('pinwheel-info--ok'); kit.flash(stage, true, api.my); Sfx.play('ok'); api.pass({ delay: 1800 }); return; }  /* kit.flash(舞台, 對或錯, 計時器)：畫面閃一下綠光（答對）或紅光（答錯） */
            info.classList.add('pinwheel-info--bad'); kit.flash(stage, false, api.my);
            showChart(kind);
            api.fail({ delay: 4200, lines: [why, '綠色範圍 ' + rangeText(q) + '，要撐 ' + q.hold.toFixed(4) + ' 秒', '進度停在 ' + (100 * p).toFixed(4) + '%'] });  /* api.fail({ delay, lines })：宣告「失敗」，delay 毫秒後進結算畫面，lines 是結算要多寫的說明行 */
        }
        /* 揭曉：轉速隨時間變化的折線圖，疊上綠色範圍和紅線 */
        function showChart(kind) {
            var CW = W - 24, CH = 110, box = h('div', { 'class': 'pinwheel-chart' }); box.style.cssText = 'left:12px;top:' + (cy + RING + 18 + 76 + 70) + 'px;width:' + CW + 'px;height:' + (CH + 8) + 'px;';
            var s = kit.svg('svg', { viewBox: '0 0 ' + CW + ' ' + (CH + 8), width: CW, height: CH + 8 }, box), total = Math.max(trace.length ? trace[trace.length - 1][0] : 1, 1), Y = function (v) { return 4 + CH - CH * Math.min(1, v / q.maxSpeed); }, XX = function (t) { return 4 + (CW - 8) * t / total; };
            kit.svg('rect', { 'class': 'pinwheel-chart__bg', x: 0, y: 0, width: CW, height: CH + 8, rx: 10 }, s);
            /* 綠色範圍和紅線照時間畫（會移動的關卡是彎的） */
            var ups = [], downs = [], reds = [];
            for (var k = 0; k <= 60; k++) { var tk = total * k / 60, bk = bandAt(q, tk), xk = XX(tk).toFixed(1); ups.push(xk + ',' + Y(bk.hi).toFixed(1)); downs.unshift(xk + ',' + Y(bk.lo).toFixed(1)); reds.push(xk + ',' + Y(bk.brk).toFixed(1)); }  /* unshift：加到陣列最前面 */
            kit.svg('polygon', { 'class': 'pinwheel-chart__band', points: ups.concat(downs).join(' ') }, s);
            kit.svg('polyline', { 'class': 'pinwheel-chart__red', points: reds.join(' ') }, s);
            kit.svg('polyline', { 'class': 'pinwheel-chart__curve', points: trace.map(function (r) { return XX(r[0]).toFixed(1) + ',' + Y(r[1]).toFixed(1); }).join(' ') }, s);  /* map：把陣列的每個元素轉換成別的東西，回傳新陣列 */
            field.appendChild(box);
        }
        /* 驗證用：不真的畫圈，直接覆蓋「手指轉速」——solve＝一個簡單的比例控制器，把轉速穩穩拉到範圍中心；wrong＝一直轉太快（衝進紅色區）；可以重複呼叫 */
        api.solve = function () {
            if (phase !== 'play') return;
            override = function (t, ww) { var b = bandAt(q, t), mid = (b.lo + b.hi) / 2, rate = (bandAt(q, t + 0.05).lo - b.lo) / 0.05; return Math.max(0, mid + TAU * rate + 3 * (mid - ww)); };  /* rate：範圍移動的速度，先預留慣性的提前量 */
        };
        api.wrong = function () { if (phase === 'play') override = function (t) { return bandAt(q, t).brk * 1.6; }; };
    }

    /* ═══ 主題外觀（V1.73）：花田大風車 ═══ 荷蘭風車站在鬱金香花田裡；手指繞圈就是起風，轉得剛好花瓣會飛起來。 */
    var SKIN = {
        ink: 'dark', flat: true,
        bg: function (x, W, H) {
            /* 背景全部是配角：淡天空、兩朵雲、草地、三排淡色的鬱金香（越近越大） */
            var S = Skin, k; x.fillStyle = '#d8eef9'; x.fillRect(0, 0, W, H);
            S.side(function () {
                S.cloud(x, 70, 250, 0.7, 1); S.cloud(x, 424, 262, 0.75, 1);
                S.hill(x, W, H, 480, 14, 1.4, 0.6, ['#b5dc8c', '#b5dc8c']);
                ['#ef5a5a', '#ffd34d', '#b48be0'].forEach(function (c, row) { var y = 530 + row * 84, s = 0.8 + row * 0.3, gap = 30 + row * 12; for (k = 0; k < W / gap + 1; k++) { var px = k * gap + (row % 2) * gap / 2, py = y; S.line(x, [[px, py + 24 * s], [px, py + 5 * s]], S.tone('#4f9440'), 3 * s); x.beginPath(); x.moveTo(px - 8 * s, py - 10 * s); x.lineTo(px - 3 * s, py - 5 * s); x.lineTo(px, py - 13 * s); x.lineTo(px + 3 * s, py - 5 * s); x.lineTo(px + 8 * s, py - 10 * s); x.quadraticCurveTo(px + 10 * s, py + 7 * s, px, py + 7 * s); x.quadraticCurveTo(px - 10 * s, py + 7 * s, px - 8 * s, py - 10 * s); S.box(x, c, 3.6); } });
            });
        }
    };
    /* 風車的塔身（120×220；轉軸在 60,42） */
    function millArt(x) { var S = Skin; S.poly(x, [[36, 44], [84, 44], [107, 214], [13, 214]]); S.box(x, '#fff6e2', 5); S.poly(x, [[17, 186], [103, 186], [107, 214], [13, 214]]); S.box(x, '#e8745c', 5); x.beginPath(); x.moveTo(30, 46); x.quadraticCurveTo(32, 12, 60, 8); x.quadraticCurveTo(88, 12, 90, 46); x.closePath(); S.box(x, '#c9775a', 5); S.rr(x, 45, 88, 30, 32, 15); S.box(x, '#8fd0f0', 4); S.line(x, [[60, 90], [60, 118]], S.INK, 3); S.rr(x, 46, 162, 28, 52, 13); S.box(x, '#b9804a', 4); S.circ(x, 67, 190, 2.8); x.fillStyle = '#ffd34d'; x.fill(); S.rr(x, 20, 136, 80, 9, 4); S.box(x, '#e2b275', 4); }
    /* 過關、失敗：請吉祥物舞獅出場 */
    function lion(pass, px, py) {
        if (!window.Skin || !window.Mascot) return;
        Reaction.kit.ownLion(Skin.fx(), { x: px, y: py, h: 150, moods: ['yeah'] });
    }
    /* ═══ 主題外觀結束 ═══ */

    /* 遊戲登記資料：id 代號、name 選單上的名稱、rule 玩法說明（**包起來的是粗體重點）、mount 進場函式、score 成績規格、test 給單元測試用的內部函式。 */
    var G = {
        skin: SKIN,                       // 主題外觀（背景與文字顏色；js/skin.js）
        id: ID,
        name: '轉風車',
        rule: '**手指繞著風車快快畫圈**，風車就會跟著轉（順時針、逆時針都可以）。畫面上有一條速度表，綠色範圍是目標轉速：**要讓風車的速度停在綠色範圍裡，一直撐到進度條滿**。**轉太慢進度會倒退，轉太快衝進紅色危險區太久風車就壞了**；風車有慣性，還會被陣風吹得忽快忽慢，要一直微調手指的速度。越後面要轉得越快、綠色範圍越窄、要撐得越久，**第 10 關起綠色範圍還會自己移動**！',
        mount: mount,
        score: SCORE,
        /* test：把內部函式與參數交給單元測試（test/reaction/ 底下的 t_*.js）使用，遊戲本身不會用到。 */
        test: {
            lowFor: lowFor, bandFor: bandFor, driftFor: driftFor, breakLineFor: breakLineFor, driftPath: driftPath, offsetAt: offsetAt, bandAt: bandAt, rangeText: rangeText, holdFor: holdFor, gustFor: gustFor, limitFor: limitFor, makeLevel: makeLevel, gustAt: gustAt, angularRate: angularRate, stepWheel: stepWheel, progressStep: progressStep, breakStep: breakStep, inBand: inBand, simulate: simulate, whyText: whyText, rating: rating,
            RAMP_LEVELS: RAMP_LEVELS, LOW: LOW, BAND: BAND, DRIFT_FROM: DRIFT_FROM, DRIFT_DOWN: DRIFT_DOWN, DRIFT_UP: DRIFT_UP, DRIFT_RATE: DRIFT_RATE, DRIFT_START_S: DRIFT_START_S, DRIFT_REST_S: DRIFT_REST_S, BREAK_PAD: BREAK_PAD, GAUGE_PAD: GAUGE_PAD, HOLD_S: HOLD_S, GUST: GUST, LIMIT_S: LIMIT_S, TAU: TAU, DECAY: DECAY, BREAK_RATIO: BREAK_RATIO, BREAK_S: BREAK_S, RATE_WINDOW: RATE_WINDOW, R_MIN: R_MIN, MAX_LEVEL: MAX_LEVEL
        }
    };
    /* 把這款遊戲登記給選單（沒有這行，選單就看不到它） */
    Reaction.register(G);
})();
