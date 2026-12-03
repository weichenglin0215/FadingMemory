/* ═══════════════════════════════════════════════════════════════════
   reaction_twobags.js — 秒反應・兩袋一樣重
   樣式：css/games/reaction_twobags.css（這款專屬的 class 一律以「twobags-」開頭；共用元件在 css/reaction_common.css）
   上方有一排顏色不同、大小不同的鑽石，下方是一座傳統的水平天秤（左右兩個秤盤），最下方是「確認」鈕。
   把鑽石拖到左邊或右邊的秤盤上（放上去之後還可以拖到另一邊、或拖回上方），全部放好後按「確認」，
   兩邊的「總面積」差要在容許範圍內才過關。關卡制：第 1 關 N0[0] 顆鑽石，到極限關卡（RAMP_LEVELS）是 N0[1] 顆（線性增加），不通過就結束。
   ───────────────────────────────────────────────────────────────────
   · 玩家意見（2026-12）：直接比較總面積，不換算成重量（以前顯示「克拉」，還要解釋「直徑大 1.41 倍重量多一倍」，反而讓人看不懂）。
     畫面上的鑽石是自己畫的 SVG（GEM_SHAPE），程式算的面積就是這個形狀的面積，看到多大就算多大。
     顯示的單位：1 ＝ 10×10 px 的面積（AREA_UNIT）。
   · 玩家意見（2026-12）：每顆鑽石一個顏色（theme.css 的 --c-gem-1～9）；失敗時把放錯邊的鑽石一顆一顆「飛」到正確的位置給玩家看，
     搬過的鑽石會用虛線圈起來。要搬哪幾顆：在所有「過得了關的分法」裡挑「要搬的顆數最少」的那一種（closestFix），
     這樣圈起來的就是玩家真正放錯的那幾顆。
   · V1.32：電子秤改成傳統的水平天秤，面積數字寫在秤盤下方。按「確認」之前天秤是水平的、數字是「--」（不洩漏面積）；
     按下確認後天秤依兩邊的總面積傾斜（小的一邊翹起來）：在容許範圍內只微微傾斜（最多 TILT_PASS 度），
     超出範圍明顯傾斜（TILT_FAIL[0]～TILT_FAIL[1] 度，超出越多越斜），而且天秤與數字變成紅色。
   · 通過條件：|左 − 右| ≤ 總面積 × TOL，TOL 由 TOL[0] 線性降到 TOL[1]（到頂關卡之後維持）。
   · 出題（程式窮舉 2ⁿ 種分法驗證）：
       1. 保證至少一種分法在容許範圍內（構造時就讓其中一顆補上差額）；
       2. 鑽石數達到 HEUR_FROM 顆起，「由大到小交錯放」與「由大到小、每顆放進面積較小的那一邊（貪婪法）」都不能通過（封住偷吃步）；
       3. 最大與最小的直徑比 ≥ RATIO_MIN；所有鑽石放得進一個秤盤（Σ(d＋邊距)² ≤ FIT_AREA）。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    /* 新手導讀：整個檔案包在 (function () { ... })(); 裡（叫「立即執行函式」），裡面的變數都是這個檔案私有的，不會跟別的遊戲檔案的同名變數打架。
       檔案由上往下大致分成：① 參數區（標題寫著可以自己調整的參數：難度、秒數、文字大多在這）；② 純函式（只做計算、不碰畫面：出題、判斷對錯，單元測試直接測它們）；③ 畫面（mount 是進場、setup 是每一關開始時呼叫，負責把畫面建出來並處理點擊）。
       最後的 Reaction.register(G) 把這款遊戲「登記」給選單（沒有這行，選單就看不到它）。'use strict' 是嚴格模式：打錯變數名稱會直接報錯，而不是默默建立新變數。
       這款遊戲的代號是 'twobags'：選單、成績、存檔都靠它；樣式在 css/games/reaction_twobags.css，裡面的 class 名稱一律以 twobags- 開頭。 */
    'use strict';

    var ID = 'twobags';                                 /* 這款遊戲的代號：選單、成績、存檔、CSS class 前綴都用它 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 30 };  /* 成績規格：better（max＝越大越好、min＝越小越好）、decimals 小數位數、format 顯示格式、label 名稱、min／max 合理範圍（超出範圍的成績不會送排行榜） */
    var h = UI.h, kit = Reaction.kit;                   /* h：建立網頁元素的小工具；kit：闖關遊戲共用的工具箱 */

    /* ═══ 可以自己調的參數 ═══ */
    var RAMP_LEVELS = 30;                       /* 幾關之後難度到頂（也是最後一關） */
    var TIME_S = 150;                           /* 每一關的時間限制（秒，V1.58.0，給得很寬裕）：時間到就用目前的擺法判定（還有鑽石沒放上秤盤就失敗） */
    /* 鑽石的外形（畫在 100×100 的框裡，框的邊長＝直徑）：桌面、腰線、尖底。面積就是用這幾個頂點算的 */
    var GEM_SHAPE = [[2, 40], [22, 12], [78, 12], [98, 40], [50, 92]];
    var GEM_COLORS = 9;                         /* 有幾種顏色（theme.css 的 --c-gem-1～9）；鑽石數 N0 不能超過它 */
    var AREA_UNIT = 100;                        /* 顯示的面積單位：幾 px² 算 1 */
    var N0 = [4, 9];                            /* 鑽石數：第 1 關 → 極限關卡（RAMP_LEVELS），中間線性增加。重點是用眼睛比面積，不是數數量，所以不用太多顆 */
    var TOL = [0.1, 0.01];                     /* 容許誤差（占總重的比例）：第 1 關 → 到頂 */
    var D_MIN = 40, D_MAX = 100;                 /* 鑽石直徑範圍（px） */
    var RATIO_MIN = 4.0;                        /* 最大／最小直徑至少幾倍 */
    var TILT_PASS = 3;                          /* 按「確認」後，在容許範圍內：天秤最多傾斜幾度（剛好平衡 ＝ 0 度，差到容許邊緣 ＝ 這個值） */
    var TILT_FAIL = [7, 16];                    /* 超出容許範圍：傾斜幾度（剛超出 ＝ 前者，超出越多越斜，最多後者） */
    var TILT_FAIL_SPAN = 3;                     /* 差距超過容許的幾倍時，傾斜達到 TILT_FAIL[1] */
    var TILT_MS = 1100;                         /* 傾斜動畫的時間（毫秒） */
    /* 失敗時「把放錯的鑽石搬到正確位置」的動畫（毫秒）：先讓那一顆發亮 → 飛過去 → 停一下換下一顆；全部搬完再停 FIX_HOLD_MS 才跳結算 */
    var FIX_START_MS = 600, FIX_PICK_MS = 500, FIX_FLY_MS = 900, FIX_GAP_MS = 200, FIX_HOLD_MS = 2200;
    var FIX_ARC = 70;                           /* 鑽石飛行時往上拱多高（px） */
    var FIT_AREA = 40000;                       /* 所有鑽石（含邊距）的面積和上限 */
    var PAD = 6, TRIES = 6000;
    var RELAX = [[1, 1], [0.8, 1.2], [0.6, 1.5], [0, 3]];   /* 逐階段放寬：[直徑比要求 ×, 面積上限 ×] */
    var HEUR_FROM = 5;                          /* 鑽石數達到這個值才檢查偷吃步 */

    /* ═══ 純函式（也給 Node 測試用）═══ */
    /* 多邊形面積（鞋帶公式），頂點照順序 */
    function polyArea(pts) {
        var s = 0;
        for (var i = 0; i < pts.length; i++) { var p = pts[i], q = pts[(i + 1) % pts.length]; s += p[0] * q[1] - q[0] * p[1]; }
        return Math.abs(s) / 2;                         /* Math.abs：取絕對值（去掉負號） */
    }
    var GEM_RATIO = polyArea(GEM_SHAPE) / (100 * 100);  /* 鑽石面積 ＝ GEM_RATIO × 直徑² */
    function areaOf(d) { return GEM_RATIO * d * d / AREA_UNIT; }
    function diameterOf(a) { return Math.sqrt(a * AREA_UNIT / GEM_RATIO); }  /* Math.sqrt：開根號（算兩點距離時常用：勾股定理） */
    function tolAt(level) { return kit.ramp(level, TOL[0], TOL[1], RAMP_LEVELS); }  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */
    function countAt(level) { return Math.round(kit.ramp(level, N0[0], N0[1], RAMP_LEVELS)); }
    /* 分法：mask 的第 i 位是 1 ＝ 第 i 顆放左邊。回傳左右面積差的絕對值 */
    function diffOf(w, mask) {
        var l = 0, r = 0;
        for (var i = 0; i < w.length; i++) if (mask & (1 << i)) l += w[i]; else r += w[i];
        return Math.abs(l - r);                         /* Math.abs：取絕對值（去掉負號） */
    }
    /* 最佳分法：差最小的 mask 與差 */
    function bestPartition(w) {
        var best = { mask: 0, diff: Infinity };
        for (var m = 0; m < (1 << w.length); m++) { var d = diffOf(w, m); if (d < best.diff) best = { mask: m, diff: d }; }
        return best;
    }
    /* 「貪婪法」的分法：由大到小，每一顆都放進目前較輕的那一邊（人腦最自然的做法） */
    function greedyPartition(w) {
        var idx = w.map(function (x, i) { return i; }).sort(function (a, b) { return w[b] - w[a]; }), l = 0, r = 0, m = 0;  /* map：把陣列的每個元素轉換成別的東西，回傳新陣列 */
        idx.forEach(function (i) { if (l <= r) { l += w[i]; m |= 1 << i; } else r += w[i]; });  /* forEach：對陣列的每個元素各做一次 */
        return m;
    }
    /* 失敗時要示範的分法：在所有「過得了關」（差 ≤ lim）的分法裡，挑「要搬的鑽石最少」的（一樣少就挑差最小的）。
       sides[i] ＝ 玩家把第 i 顆放在哪裡（'L'、'R'、'T'＝還沒放）。回傳 { mask, moves（要搬的編號，面積大的先搬）, diff } */
    function closestFix(a, sides, lim) {
        var best = null;
        for (var m = 0; m < (1 << a.length); m++) {
            var d = diffOf(a, m);
            if (d > lim + 1e-9) continue;
            var moves = [];
            for (var i = 0; i < a.length; i++) if (sides[i] !== ((m & (1 << i)) ? 'L' : 'R')) moves.push(i);
            if (!best || moves.length < best.moves.length || (moves.length === best.moves.length && d < best.diff)) best = { mask: m, moves: moves, diff: d };
        }
        if (!best) {                                    /* 理論上不會發生（出題保證有解）；保險起見用最佳分法 */
            var bp = bestPartition(a);
            best = { mask: bp.mask, diff: bp.diff, moves: a.map(function (_, i) { return i; }).filter(function (i) { return sides[i] !== ((bp.mask & (1 << i)) ? 'L' : 'R'); }) };
        }
        best.moves.sort(function (x, y) { return a[y] - a[x]; });
        return best;
    }
    /* 「由大到小交錯放」的分法 */
    function altPartition(d) {
        var idx = d.map(function (x, i) { return i; }).sort(function (a, b) { return d[b] - d[a]; }), m = 0;  /* sort：排序；比較函式回傳負數代表 a 排前面、回傳正數代表 b 排前面 */
        idx.forEach(function (i, k) { if (k % 2 === 0) m |= 1 << i; });
        return m;
    }
    function fitArea(d) { return d.reduce(function (s, x) { return s + (x + PAD) * (x + PAD); }, 0); }  /* reduce：把陣列的元素一個一個累積成一個值（例如加總） */
    /* 出題：回傳 { d, a（各顆面積）, total, tol, best: {mask, diff}, n }；level 決定鑽石數與容許誤差 */
    function makeLevel(level, rand) {
        rand = rand || Math.random;                     /* 沒有傳亂數函式就用 Math.random（測試時可以傳固定的亂數，結果才能重現） */
        var n = countAt(level), tol = tolAt(level), aMin = areaOf(D_MIN), aMax = areaOf(D_MAX), last = null;
        /* 最大／最小直徑比：RATIO_MIN 不能設成等於（或超過）D_MAX／D_MIN——那樣只有「剛好一顆最大、一顆最小」才合格，幾乎永遠出不了題（V1.28 修正：最多要求到 90%） */
        var ratioMax = Math.min(RATIO_MIN, D_MAX / D_MIN * 0.9);
        /* 條件太嚴、出不了題時（直徑範圍小、鑽石多、面積上限緊），分幾個階段逐步放寬「直徑比」與「面積上限」，最後一階段兩個都不要求，保證一定出得了題 */
        for (var t = 0; t < TRIES * RELAX.length; t++) {
            var stage = Math.floor(t / TRIES), ratioReq = ratioMax * RELAX[stage][0], fitMax = FIT_AREA * RELAX[stage][1];  /* Math.floor：無條件捨去成整數 */
            /* 構造：先隨機 n−1 顆（面積對數均勻），隨機分左右，最後一顆補上差額（再加一點雜訊，讓答案有一個小範圍） */
            var a = [], i;
            for (i = 0; i < n - 1; i++) a.push(Math.exp(kit.randFloat(Math.log(aMin), Math.log(aMax), rand)));  /* kit.randFloat(最小, 最大, rand)：隨機小數 */
            var maskL = 0, sl = 0, sr = 0;
            for (i = 0; i < n - 1; i++) { if (rand() < 0.5) { maskL |= 1 << i; sl += a[i]; } else sr += a[i]; }
            var gap = Math.abs(sl - sr), tot0 = sl + sr + gap;
            var noise = (rand() - 0.5) * tol * tot0 * 0.6, al = gap + noise;
            if (al < aMin || al > aMax) continue;
            a.push(al);
            var d = a.map(diameterOf);
            if (Math.max.apply(null, d) / Math.min.apply(null, d) < ratioReq) continue;
            if (fitArea(d) > fitMax) continue;
            var total = a.reduce(function (s, x) { return s + x; }, 0), best = bestPartition(a);
            last = { d: d, a: a, total: total, tol: tol, best: best, n: n };
            if (best.diff > tol * total) continue;                                  /* 1. 一定要有解 */
            if (n >= HEUR_FROM) {
                if (diffOf(a, greedyPartition(a)) <= tol * total) continue;         /* 2. 貪婪法（由大到小放進面積較小的一邊）不能過 */
                if (diffOf(a, altPartition(d)) <= tol * total) continue;            /*    由大到小交錯放也不能過 */
            }
            return last;
        }
        return last;
    }
    /* 按「確認」後天秤傾斜的角度（度；正＝右邊重、順時針轉，負＝左邊重）：
       在容許範圍內只微微傾斜（0～TILT_PASS 度，差越多越斜）；超出範圍明顯傾斜（TILT_FAIL[0]～[1] 度，超出越多越斜） */
    function tiltOf(l, r, tol) {
        var total = l + r, diff = Math.abs(l - r), lim = tol * total, sign = r > l ? 1 : (r < l ? -1 : 0);
        if (diff <= lim) return sign * TILT_PASS * (lim > 0 ? diff / lim : 0);
        var over = lim > 0 ? (diff / lim - 1) / TILT_FAIL_SPAN : 1;
        return sign * (TILT_FAIL[0] + (TILT_FAIL[1] - TILT_FAIL[0]) * Math.min(1, over));
    }
    /* 傾斜動畫的緩動：p 從 0 到 1，天秤擺過頭一點再回來停好（約 13% 的過衝），是時間的純函式（規範 T3） */
    function settle(p) { return p <= 0 ? 0 : p >= 1 ? 1 : 1 - Math.exp(-6 * p) * Math.cos(3 * Math.PI * p); }
    /* 橫樑順時針轉 deg 度時，左右兩個吊點相對於水平時的位移（HL ＝ 吊點離支點的水平距離）；左邊翹起來（y 變小）、兩邊都稍微往中間靠 */
    function hangShift(deg, HL) {
        var a = deg * Math.PI / 180, dx = HL * (1 - Math.cos(a)), dy = HL * Math.sin(a);
        return { l: { dx: dx, dy: -dy }, r: { dx: -dx, dy: dy } };
    }
    /* 結算畫面的評語：依成績回傳一句話 */
    function rating(n) {
        if (n >= 10) return '分鑽石大師！全部通關！';
        if (n >= 7) return '高手！';
        if (n >= 4) return '不錯喔！';
        if (n >= 2) return '再接再厲！';
        return '仔細比較兩邊的總面積，再試一次！';
    }

    /* mount：選單按下這款遊戲時會呼叫它。把「闖關」的流程（第幾關、過關、失敗、結算、最佳紀錄）交給共用骨架 kit.run，我們只提供 setup（每一關怎麼畫）、rating（評語）等小零件。 */
    function mount(root, ctx) {
        kit.run(root, ctx, {
            id: ID, G: G, maxLevel: RAMP_LEVELS, goodAt: 4,
            numText: function (v) { return v + ' 關'; },
            rating: rating,
            lines: function (S) { return ['通過 ' + S.cleared + ' 關']; },
            setup: setup
        });
    }

    /* 版面（邏輯 px）：遊戲區寬約 472、高約 666 */
    var TRAY_TOP = 30, TRAY_H = 170;            /* 上方的鑽石托盤 */
    var BEAM_Y = 250;                           /* 橫樑（支點）的高度 */
    var STRING_H = 36, PAN_H = 190, NUM_H = 38; /* 吊繩、秤盤、面積數字的高度（由上往下接在橫樑的兩端） */
    var BASE_Y = 548;                           /* 底座的高度 */
    var BAL_GAP = 14;                           /* 兩個秤盤之間的空隙（中間立一根柱子） */

    function setup(api) {
        var stage = api.stage, level = api.level, W = stage.clientWidth || 472;
        var q = makeLevel(level, api.rand), n = q.n, side = [], els = [], drag = null, hint = null, curTilt = 0;
        api.info = q;                                   /* 把這一關的題目資料掛在 api.info，測試與 debug 用（玩家看不到） */
        console.log('[兩袋一樣重] 第 ' + level + ' 關：' + n + ' 顆；直徑 ' + q.d.map(function (x) { return x.toFixed(1); }).join(',') + '；面積 ' + q.a.map(function (x) { return x.toFixed(2); }).join(',') + '；總面積 ' + q.total.toFixed(2) + '；容許 ' + (q.tol * 100).toFixed(2) + '%（' + (q.tol * q.total).toFixed(3) + '）；最佳差 ' + q.best.diff.toFixed(3) + '；貪婪法差 ' + diffOf(q.a, greedyPartition(q.a)).toFixed(3) + '，交錯分法差 ' + diffOf(q.a, altPartition(q.d)).toFixed(3));  /* 在瀏覽器主控台（按 F12）印出這一關的出題內容，方便除錯與驗證 */

        var tip = h('div', { 'class': 'twobags-tip', text: '把鑽石拖到左右秤盤，讓兩邊總面積一樣大' });  /* tip：盤面下方的提示文字（操作說明、出錯的原因會寫在這裡） */
        var tray = h('div', { 'class': 'twobags-zone twobags-tray' });
        var info = h('div', { 'class': 'twobags-info' });
        var okBtn = h('button', { 'class': 'btn btn--go twobags-ok', text: '確認' });
        okBtn.disabled = true;
        var zw = Math.floor((W - 12 - BAL_GAP) / 2), cx = 6 + zw + BAL_GAP / 2, HL = zw / 2 + BAL_GAP / 2, panTop = BEAM_Y + STRING_H;
        tray.style.left = '6px'; tray.style.top = TRAY_TOP + 'px'; tray.style.width = (W - 12) + 'px'; tray.style.height = TRAY_H + 'px';
        info.style.top = (BASE_Y + 26) + 'px';

        /* 天秤：柱子、底座、橫樑（繞支點轉）、左右各一組「吊繩＋秤盤＋面積數字」（跟著橫樑兩端上下移動） */
        var bal = h('div', { 'class': 'twobags-bal' });
        var post = h('div', { 'class': 'twobags-post' }), base = h('div', { 'class': 'twobags-base' }), beam = h('div', { 'class': 'twobags-beam' }), pivot = h('div', { 'class': 'twobags-pivot' });
        post.style.left = (cx - 4) + 'px'; post.style.top = BEAM_Y + 'px'; post.style.height = (BASE_Y - BEAM_Y) + 'px';
        base.style.left = (cx - 62) + 'px'; base.style.top = BASE_Y + 'px';
        beam.style.left = (cx - HL - 20) + 'px'; beam.style.width = (2 * HL + 40) + 'px'; beam.style.top = (BEAM_Y - 5) + 'px';
        pivot.style.left = (cx - 9) + 'px'; pivot.style.top = (BEAM_Y - 9) + 'px';
        [post, base, beam, pivot].forEach(function (e) { bal.appendChild(e); });  /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
        function hanger(centerX) {
            var el = h('div', { 'class': 'twobags-hang' });
            el.style.left = (centerX - zw / 2) + 'px'; el.style.top = BEAM_Y + 'px'; el.style.width = zw + 'px';
            var svg = kit.svg('svg', { 'class': 'twobags-str', width: zw, height: STRING_H, viewBox: '0 0 ' + zw + ' ' + STRING_H }, el);  /* kit.svg(標籤, 屬性, 父元素)：建立 SVG 向量圖形元素（形狀、線條…），畫圖用，放大縮小不會糊 */
            kit.svg('line', { x1: zw / 2, y1: 0, x2: 5, y2: STRING_H }, svg);
            kit.svg('line', { x1: zw / 2, y1: 0, x2: zw - 5, y2: STRING_H }, svg);
            var pan = h('div', { 'class': 'twobags-pan' }), num = h('div', { 'class': 'twobags-num', text: '--' });
            pan.style.height = PAN_H + 'px'; num.style.height = NUM_H + 'px'; num.style.lineHeight = NUM_H + 'px';
            el.appendChild(pan); el.appendChild(num); bal.appendChild(el);
            return { el: el, pan: pan, num: num };
        }
        var hl = hanger(cx - HL), hr = hanger(cx + HL);
        [tip, tray, bal, info, okBtn].forEach(function (e) { stage.appendChild(e); });
        /* 時間限制（V1.58.0）：時間橫條跑完就用目前的擺法判定；鑽石還沒全部放上秤盤的話直接失敗（api.timer 會在畫面最上方的時間橫條上顯示剩餘時間；按「確認」時 confirm 會先停掉倒數） */
        api.timer(TIME_S * 1000, function () {
            if (locked || api.over) return;
            if (side.some(function (s) { return s === 'T'; })) {
                locked = true; hideHint(); okBtn.style.display = 'none'; dropGhost();
                tip.textContent = '時間到了';
                kit.flash(stage, false, api.my);
                var fixT = closestFix(q.a, side, q.tol * q.total);
                var waitT = FIX_START_MS;
                api.after(waitT, function () { showFix(fixT); });
                api.fail({ delay: waitT + fixDuration(fixT), lines: ['這一關時間到了，鑽石還沒全部放上秤盤', '虛線圈起來的是示範時搬過的鑽石（共 ' + fixT.moves.length + ' 顆）'] });
                return;
            }
            confirm();
        });
        var pans = { L: hl.pan, R: hr.pan, T: tray }, nums = { L: hl.num, R: hr.num };
        var rects = {                                                      /* 放開手指時，用這些範圍判斷放進哪一邊（天秤確認前是水平的；吊繩和面積數字也算秤盤的範圍） */
            L: { x: cx - HL - zw / 2, y: BEAM_Y, w: zw, h: STRING_H + PAN_H + NUM_H },
            R: { x: cx + HL - zw / 2, y: BEAM_Y, w: zw, h: STRING_H + PAN_H + NUM_H },
            T: { x: 6, y: TRAY_TOP, w: W - 12, h: TRAY_H }
        };
        function setTilt(deg) {
            curTilt = deg;
            beam.style.transform = 'rotate(' + deg.toFixed(3) + 'deg)';
            var sh = hangShift(deg, HL);
            hl.el.style.transform = 'translate(' + sh.l.dx.toFixed(2) + 'px,' + sh.l.dy.toFixed(2) + 'px)';
            hr.el.style.transform = 'translate(' + sh.r.dx.toFixed(2) + 'px,' + sh.r.dy.toFixed(2) + 'px)';
        }
        function tiltTo(deg) { var from = curTilt; return api.my.tween(TILT_MS, function (e) { setTilt(from + (deg - from) * e); }, settle); }  /* my.tween(毫秒, 函式)：動畫補間：在這段時間內，函式每一幀會收到 0→1 的進度 */
        setTilt(0);

        /* 一顆鑽石：框的邊長＝直徑，裡面畫 SVG；顏色依編號（--c-gem-1～9） */
        function stoneEl(i, extra) {
            var el = h('div', { 'class': 'twobags-stone twobags-stone--c' + (i % GEM_COLORS) + (extra ? ' ' + extra : '') });
            el.style.width = q.d[i].toFixed(1) + 'px'; el.style.height = q.d[i].toFixed(1) + 'px';
            var svg = kit.svg('svg', { 'class': 'twobags-gem', viewBox: '0 0 100 100', width: '100%', height: '100%' }, el);
            function poly(cls, pts) { kit.svg('polygon', { 'class': cls, points: pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' ') }, svg); }
            var S = GEM_SHAPE;                          /* S[0] 左腰、S[1][2] 桌面、S[3] 右腰、S[4] 尖底 */
            poly('twobags-gem__body', S);
            poly('twobags-gem__light', [S[0], S[1], [34, 40]]);
            poly('twobags-gem__lighter', [S[1], S[2], [66, 40], [34, 40]]);
            poly('twobags-gem__dark', [[66, 40], S[2], S[3]]);
            poly('twobags-gem__light', [[34, 40], [66, 40], S[4]]);
            poly('twobags-gem__dark', [[66, 40], S[3], S[4]]);
            poly('twobags-gem__edge', S);               /* 最上面再描一次外框 */
            return el;
        }
        for (var i = 0; i < n; i++) (function (i) {
            side.push('T');
            var el = stoneEl(i);
            el.setAttribute('data-i', i);               /* setAttribute：設定元素的 HTML 屬性（例如 aria-label、data-xxx） */
            tray.appendChild(el); els.push(el);
        })(i);
        function place(i, where) {
            side[i] = where;
            ['T', 'L', 'R'].forEach(function (k) { els.forEach(function (el, j) { if (side[j] === k) pans[k].appendChild(el); }); });   /* 每個容器裡永遠照編號排，位置穩定 */
            okBtn.disabled = side.some(function (s) { return s === 'T'; });  /* some：陣列裡「只要有一個」元素符合條件就回傳 true */
        }
        /* 操作提示（只在第一次進遊戲時）：手指＋箭頭，從第一顆鑽石往「它在最佳分法裡的那一邊秤盤」重複移動（第一關的正確答案） */
        if (level === 1 && kit.once('twobags.hint')) {  /* kit.once(key)：同一個頁面只有第一次回傳 true（用來讓提示只出現一次） */
            var hz = (q.best.mask & 1) ? rects.L : rects.R, hx = 6 + 14 + q.d[0] / 2, hy = TRAY_TOP + 10 + q.d[0] / 2;
            hint = kit.fingerHint(stage, { mode: 'drag', x: hx, y: hy, dx: hz.x + hz.w / 2 - hx, dy: panTop + PAN_H / 2 - hy, delay: 400, text: '請把鑽石拖進' + ((q.best.mask & 1) ? '左' : '右') + '邊的秤盤' });
        }
        function hideHint() { if (hint) { hint.remove(); hint = null; } }

        /* 拖曳：按到鑽石 → 做一顆跟著手指的「分身」，原本那顆先變透明；放開時看手指在哪個區域 */
        function zoneAt(p) {
            var list = ['L', 'R', 'T'];
            for (var k = 0; k < list.length; k++) { var z = rects[list[k]]; if (p.x >= z.x && p.x <= z.x + z.w && p.y >= z.y && p.y <= z.y + z.h) return list[k]; }
            return null;
        }
        var locked = false;
        stage.addEventListener('pointerdown', function (e) {  /* 指標事件（pointer）：手指與滑鼠通用，分成按下、移動、放開三種 */
            if (locked || api.over || drag) return;
            var t = e.target.closest ? e.target.closest('.twobags-stone') : null;
            if (!t) return;
            e.preventDefault();                         /* preventDefault：取消瀏覽器的預設動作（例如拖曳時的捲動、文字選取） */
            try { stage.setPointerCapture(e.pointerId); } catch (err) { }  /* setPointerCapture：手指移出元素範圍後，仍然持續收到這個元素的移動事件（拖曳才不會中斷） */
            var i = Number(t.getAttribute('data-i')), p = kit.localPt(e, stage);
            var ghost = stoneEl(i, 'twobags-ghost');
            stage.appendChild(ghost);
            els[i].classList.add('twobags-stone--lift');  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
            drag = { id: e.pointerId, i: i, ghost: ghost };
            move(p); hideHint(); Sfx.play('click');     /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
        });
        function move(p) { drag.ghost.style.left = (p.x - q.d[drag.i] / 2) + 'px'; drag.ghost.style.top = (p.y - q.d[drag.i] / 2) + 'px'; }
        stage.addEventListener('pointermove', function (e) { if (drag && e.pointerId === drag.id) move(kit.localPt(e, stage)); });
        function drop(e) {
            if (!drag || e.pointerId !== drag.id) return;
            var p = kit.localPt(e, stage), z = zoneAt(p), i = drag.i;
            stage.removeChild(drag.ghost); els[i].classList.remove('twobags-stone--lift');
            if (z) place(i, z);
            drag = null;
        }
        stage.addEventListener('pointerup', drop);
        stage.addEventListener('pointercancel', drop);
        /* 時間到時手指可能還拖著一顆：把分身收掉 */
        function dropGhost() {
            if (!drag) return;
            stage.removeChild(drag.ghost); els[drag.i].classList.remove('twobags-stone--lift'); drag = null;
        }

        function sums(sd) {
            var l = 0, r = 0; sd.forEach(function (s, i) { if (s === 'L') l += q.a[i]; else if (s === 'R') r += q.a[i]; });
            return { l: l, r: r };
        }
        function paintNums() {
            var s = sums(side);
            nums.L.textContent = s.l.toFixed(4); nums.R.textContent = s.r.toFixed(4);  /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
            return s;
        }

        /* ═══ 失敗示範：把放錯的鑽石一顆一顆搬到正確的位置 ═══ */
        function fixDuration(fix) { return fix.moves.length * (FIX_PICK_MS + FIX_FLY_MS + FIX_GAP_MS) + FIX_HOLD_MS; }
        /* 元素左上角在舞台上的位置（邏輯 px；整個舞台會被縮放，所以要換算） */
        function stagePos(el) {
            var r = el.getBoundingClientRect(), s = stage.getBoundingClientRect();
            var a = Stage.toLogical(r.left, r.top), o = Stage.toLogical(s.left, s.top);
            return { x: a.x - o.x, y: a.y - o.y };
        }
        /* 第 i 顆飛到 to（'L'／'R'）：原本那顆先藏起來，由一顆「分身」沿弧線飛過去；其他因為排版而移位的鑽石平順滑過去 */
        function flyGem(i, to) {
            var before = els.map(stagePos);
            place(i, to);
            var after = els.map(stagePos);
            var fly = stoneEl(i, 'twobags-flyer');
            stage.appendChild(fly);
            els[i].style.visibility = 'hidden';
            Sfx.play('whoosh');                         /* Sfx.play(名稱)：播放音效 */
            return api.my.tween(FIX_FLY_MS, function (p) {
                var now = stagePos(els[i]), arc = Math.sin(Math.PI * p) * FIX_ARC;   /* 目的地每一格重新量（秤盤還在傾斜移動也飛得準） */
                fly.style.left = (before[i].x + (now.x - before[i].x) * p) + 'px';
                fly.style.top = (before[i].y + (now.y - before[i].y) * p - arc) + 'px';
                fly.style.transform = 'scale(' + (1 + 0.25 * Math.sin(Math.PI * p)).toFixed(3) + ')';
                els.forEach(function (el, j) {
                    if (j === i) return;
                    var dx = (before[j].x - after[j].x) * (1 - p), dy = (before[j].y - after[j].y) * (1 - p);
                    el.style.transform = dx || dy ? 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)' : '';
                });
            }, kit.easeInOutCubic).then(function () {
                stage.removeChild(fly);
                els[i].style.visibility = '';
                els.forEach(function (el) { el.style.transform = ''; });
                els[i].classList.add('twobags-stone--moved');
                Sfx.play('pop');
            });
        }
        function showFix(fix) {
            var k = 0;
            bal.classList.remove('twobags-bal--bad');
            info.classList.remove('twobags-info--bad');
            function next() {
                if (k >= fix.moves.length) {
                    tip.textContent = '虛線圈起來的就是搬過的鑽石';
                    info.textContent = '正確分法：兩邊面積只差 ' + diffOf(q.a, fix.mask).toFixed(4);
                    info.classList.add('twobags-info--ok');
                    bal.classList.add('twobags-bal--ok');
                    var s = paintNums(); tiltTo(tiltOf(s.l, s.r, q.tol));
                    return;
                }
                var i = fix.moves[k], to = (fix.mask & (1 << i)) ? 'L' : 'R';
                els[i].classList.add('twobags-stone--pick');
                tip.textContent = '放錯了：這顆應該放' + (to === 'L' ? '左' : '右') + '邊（' + (k + 1) + '／' + fix.moves.length + '）';
                info.textContent = '';
                api.my.wait(FIX_PICK_MS).then(function () {  /* my.wait(毫秒)：等一下（這一局作廢就不會再往下執行） */
                    els[i].classList.remove('twobags-stone--pick');
                    return flyGem(i, to);
                }).then(function () {
                    var s2 = paintNums(); tiltTo(tiltOf(s2.l, s2.r, q.tol));
                    k++;
                    return api.my.wait(FIX_GAP_MS);
                }).then(next);
            }
            next();
        }

        function confirm() {
            if (api.over || locked || side.some(function (s) { return s === 'T'; })) return;
            locked = true; api.stopTimer(); hideHint(); okBtn.style.display = 'none';
            Sfx.play('click');
            var s = paintNums(), diff = Math.abs(s.l - s.r), lim = q.tol * q.total, good = diff <= lim;
            info.textContent = '面積差 ' + diff.toFixed(4) + '（容許 ' + lim.toFixed(4) + '）';
            bal.classList.add(good ? 'twobags-bal--ok' : 'twobags-bal--bad');          /* 超出範圍：天秤與數字變紅色 */
            info.classList.add(good ? 'twobags-info--ok' : 'twobags-info--bad');
            tiltTo(tiltOf(s.l, s.r, q.tol));                                   /* 天秤依兩邊的總面積傾斜：範圍內微傾、範圍外明顯傾斜 */
            if (good) { api.pass({ delay: 2000 }); return; }  /* api.pass({ delay })：宣告「過關」，delay 毫秒後進下一關（最後一關則進結算） */
            /* 答錯：先讓玩家看清楚天秤歪掉，再把放錯的鑽石一顆一顆搬到正確位置 */
            var fix = closestFix(q.a, side, lim), wait = TILT_MS + FIX_START_MS;
            api.after(wait, function () { showFix(fix); });  /* api.after(毫秒, 函式)：過幾毫秒再執行；這一關結束後會自動作廢（不會跑到下一關去） */
            api.fail({                                  /* api.fail({ delay, lines })：宣告「失敗」，delay 毫秒後進結算畫面，lines 是結算要多寫的說明行 */
                delay: wait + fixDuration(fix), lines: [
                    '兩邊總面積差了 ' + diff.toFixed(4) + '，超過容許的 ' + lim.toFixed(4),
                    '左邊總面積 ' + s.l.toFixed(4) + '　右邊總面積 ' + s.r.toFixed(4),
                    '虛線圈起來的是示範時搬過的鑽石（共 ' + fix.moves.length + ' 顆）'
                ]
            });
        }
        kit.onTap(okBtn, confirm);                      /* kit.onTap(元素, 函式)：幫元素綁定「點一下」的動作（手機觸控與電腦滑鼠通用，反應比一般 click 快） */
        /* 給測試／debug 用：api.solve 自動走出正解、api.wrong 故意走錯一步、api.state 回報目前狀態（瀏覽器自動測試會呼叫它們，玩家用不到）。 */
        api.solve = function () { for (var i = 0; i < n; i++) place(i, q.best.mask & (1 << i) ? 'L' : 'R'); confirm(); };
        api.sides = function () { return side.slice(); };
        api.wrong = function () { for (var i = 0; i < n; i++) place(i, 'L'); confirm(); };
        api.place = place;
        api.tilt = function () { return curTilt; };
    }

    /* 遊戲登記資料：id 代號、name 選單上的名稱、rule 玩法說明（**包起來的是粗體重點）、mount 進場函式、score 成績規格、test 給單元測試用的內部函式。 */
    var G = {
        id: ID,
        name: '兩袋一樣重',
        rule: '上方有幾顆顏色、大小都不同的鑽石。把鑽石拖到下方天秤的左右兩個秤盤上，也可以在兩個秤盤之間搬來搬去，**讓兩邊鑽石的總面積一樣大**。全部放好後按「確認」，**兩邊面積差要在容許範圍內才過關**。按確認之前天秤不會傾斜、也不顯示數字，要靠眼睛比較面積。沒過關時，會把放錯的鑽石搬到正確位置給你看。每一關限時 2 分半鐘，時間到就用目前的擺法判定。',
        mount: mount,
        score: SCORE,
        test: { RELAX: RELAX, GEM_SHAPE: GEM_SHAPE, GEM_COLORS: GEM_COLORS, AREA_UNIT: AREA_UNIT, polyArea: polyArea, areaOf: areaOf, closestFix: closestFix, diameterOf: diameterOf, tolAt: tolAt, countAt: countAt, diffOf: diffOf, bestPartition: bestPartition, greedyPartition: greedyPartition, altPartition: altPartition, tiltOf: tiltOf, settle: settle, hangShift: hangShift, TILT_PASS: TILT_PASS, TILT_FAIL: TILT_FAIL, TILT_FAIL_SPAN: TILT_FAIL_SPAN, TILT_MS: TILT_MS, fitArea: fitArea, makeLevel: makeLevel, rating: rating, RAMP_LEVELS: RAMP_LEVELS, N0: N0, TOL: TOL, D_MIN: D_MIN, D_MAX: D_MAX, RATIO_MIN: RATIO_MIN, FIT_AREA: FIT_AREA, HEUR_FROM: HEUR_FROM }
    };
    /* 把這款遊戲登記給選單（沒有這行，選單就看不到它） */
    Reaction.register(G);
})();
