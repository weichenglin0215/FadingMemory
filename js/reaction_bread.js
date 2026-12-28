/* ═══════════════════════════════════════════════════════════════════
   reaction_bread.js — 秒反應・秤麵包重量
   樣式：css/games/reaction_bread.css（這款專屬的 class 一律以「bread-」開頭；共用元件在 css/reaction_common.css）
   把一塊麵包垂直切成左右兩半，掉到天平秤左右兩邊的秤盤上，兩邊的重量差距要在標準以內才能過關。
   麵包有各種形狀，而且一定左右不對稱：切在正中央不是剛好一半，越後面的關卡左右差得越多。
   ───────────────────────────────────────────────────────────────────
   · 過關標準：兩邊重量差距 = |左 − 右| ÷ 較重的那一邊。第 1 關 10.00%，之後線性收緊，
     第 RAMP_LEVELS 關起固定 1.00%（thrFor）。
   · 麵包的形狀（均勻密度，重量＝面積；V1.63.0 玩家意見：形狀要多樣、左右不對稱、越難差越多）：
        第 1～11 關依序出現一種新形狀（SHAPES：方塊、梯形、三角形、菱形、香蕉、葫蘆、啞鈴、雲朵、波浪、橫向 S、自由曲線），
        之後隨機出（不會連續兩關同一種）。
        「左右不對稱的程度」用「切在正中央時兩邊重量差距 %」來定：第 1 關約 7%，第 RAMP_LEVELS 關起約 40%（CENTER）。
        每一種形狀都有一個「偏重參數」k（−1～1），程式用二分搜尋找出剛好達到這一關差距的 k，哪一邊比較重是隨機的。
     每一關的總重量也不一樣（250~480 公克），所以不能背數字。
   · 操作：在麵包上拖曳決定刀的位置——刀一直停在手指所在的左右位置（1:1，玩家意見 2026-12：以前移動量依手指速度打折，
     手指滑得比刀遠，兩者越差越多）；要微調就按 ◀ ▶ 兩顆按鈕，每按一次移動 0.5 px（按住會連續）。
     位置決定好按「切下去」才切。過程中不顯示任何比例或重量，只能憑眼睛判斷。
   · 天平秤（玩家意見 2026-12，取代原本的兩台電子秤）：兩個秤盤永遠水平、重量寫在秤盤下方；揭曉時橫桿晃幾下後停住，
     重的那邊往下沉，差距越大傾斜越多（tiltFor）。
   · 判定：用多邊形裁切（Sutherland–Hodgman）算出左右兩塊的面積，換成公克（四捨五入到 0.1 g），
     用「顯示在秤上的數字」算差距，所以玩家看到的數字跟判定一致。
   · 麵包掉到秤上、秤盤下的克數跳出來的同時，天平的正下方也會同時出現「差距 X.XXXX%」（數字跟著克數一起往上跳）
     與大大的「過關！／沒過關」，不用再另外找結果在哪裡看。
   · 成績＝通過幾關，只要有一關超過標準就結束。
   · 畫面上的百分比一律 4 位小數：兩邊重量差距是「用秤上顯示的兩個重量算出來的真實數字」，
     玩家自己拿計算機也算得出來，所以照實顯示、不偽造尾數（過關標準、切點位置也是真實的值）。
     秤上的克數是遊戲定義的 0.1 公克刻度，維持一位小數。
   ═══════════════════════════════════════════════════════════════════ */

/* （檔案結構說明見 js/reaction_sticks.js 開頭的「新手導讀」） */
(function () {
    'use strict';

    var ID = 'bread';

    /* 世界排行榜的成績規格（欄位說明見 js/leaderboard.js 開頭）；資料庫 MF_games 裡 bread 那一列要一致
       （node test/leaderboard/gen_games_sql.cjs 會從這裡產生 insert，test/reaction/t_leaderboard.js 會檢查兩邊是否一致）。 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 200 };
    var h = UI.h;
    var kit = Reaction.kit;

    /* 設定集中在這一區 */
    /* ═══ 可以自己調的參數 ═══ */
    var RAMP_LEVELS = 30;                       /* 第幾關起難度到頂（之後維持最難）*/
    var THR = [10, 1];                          /* 過關標準（兩邊重量差距 %）：第 1 關 → 到頂 */
    var CENTER = [7, 40];                       /* 切在「正中央」時兩邊重量差距 %（麵包左右不對稱的程度）：第 1 關 → 到頂。第 1 關要小於 THR[0] 才切得過 */
    var CENTER_JIT = 0.1;                       /* 上面那個值每一關隨機多少（0.1＝±10%） */
    /* 麵包的寬 360、最高的高度 160（SVG 單位） */
    var W = 360, HB = 160;                              /* 麵包的寬、最高的高度（SVG 單位） */
    var DENSE = 72;                             /* 曲線形狀沿著寬度取幾個點（越多越圓滑） */
    var SKEW = 0.88;                            /* 曲線形狀：偏重參數 k＝±1 時，一端加厚、另一端削薄的幅度 */
    /* 麵包的種類 [代號, 中文名]：第 1 關起依序出現，全部出現過之後隨機 */
    var SHAPES = [['block', '方塊'], ['trap', '梯形'], ['tri', '三角形'], ['rhombus', '菱形'], ['banana', '香蕉型'], ['gourd', '葫蘆型'],
        ['dumbbell', '啞鈴型'], ['cloud', '雲朵型'], ['wave', '波浪型'], ['snake', '橫向 S 型'], ['free', '自由曲線型']];
    var G_MIN = 250, G_MAX = 480;                       /* 總重量範圍（公克） */
    var BREAD_Y = 40;                                   /* 麵包上緣 y（麵包區的 SVG 座標） */
    /* ◀ ▶ 每按一次，刀移動 0.5px */
    var NUDGE = 0.5;                                    /* ◀ ▶ 每次移動多少 px */
    var TIME_S = 60;                                /* 每一關的時間限制（秒，V1.58.0，給得很寬裕）：時間到就在刀子目前的位置切下去 */
    var FALL_MS = 650;                              /* 麵包掉下去的動畫時間（毫秒） */
    var SWING_MS = 1200;                            /* 麵包落到秤盤後，天平晃動到停住、克數跳完的時間（毫秒） */
    var TILT_DEG = [1.5, 15], TILT_FULL = 30;       /* 天平傾斜角度（度）：只要兩邊不一樣重至少 TILT_DEG[0]；差距到 TILT_FULL % 以上時 TILT_DEG[1] */
    var NEXT_MS = 2000;                             /* 答完一題後停多久才出下一題（毫秒，2000 毫秒＝2 秒） */

    /* 這一關的過關標準 */
    function thrFor(level) { return kit.ramp(level, THR[0], THR[1], RAMP_LEVELS); }
    /* 這一關麵包「切在正中央」時兩邊的重量差距（%），也就是左右不對稱的程度 */
    function centerFor(level) { return kit.ramp(level, CENTER[0], CENTER[1], RAMP_LEVELS); }
    /* 最佳紀錄文字 */
    function fmtBest(v) { return v == null ? '' : '最佳 ' + v + ' 關'; }

    /* 天平傾斜角度（度）：正＝右邊往下沉、負＝左邊往下沉、一樣重＝0。用開根號放大小差距，1% 的差也看得出哪邊重 */
    function tiltFor(wL, wR) {
        if (wL === wR) return 0;
        var d = Math.abs(wL - wR) / Math.max(wL, wR) * 100;
        var a = TILT_DEG[0] + (TILT_DEG[1] - TILT_DEG[0]) * Math.sqrt(Math.min(1, d / TILT_FULL));
        return wR > wL ? a : -a;
    }
    /* 純函式（也給 Node 測試用） */
    /* ═══ 純函式（也給 Node 測試用）═══ */
    /* ─── 麵包的形狀 ───
       先用「單位座標」描述：x 從 0（最左）到 1（最右），y 向下。每種麵包是一條上緣＋一條下緣（左到右），
       任何一條垂直線都只會切到一段，所以用垂直刀切一定剛好分成左右兩塊。
       shapeMaker(代號, rand)：先抽好這塊麵包的長相（亂數只在這裡用），回傳一個函式 f(k)＝偏重參數 k（−1～1）時的上下緣；
       k 越大右邊越重、越小左邊越重，所以可以用二分搜尋找出想要的左右差距。 */
    function shapeMaker(type, rand) {
        function R(a, b) { return kit.randFloat(a, b, rand); }              /* kit.randFloat(最小, 最大, rand)：隨機小數 */
        function lean(k) { return { l: 1 - Math.max(0, k) * 0.9, r: 1 - Math.max(0, -k) * 0.9 }; }   /* 左右兩端的高度：偏重的那一邊保持 1，另一邊變矮 */
        /* ── 直線形狀：直接給頂點 ── */
        if (type === 'block') { var p = R(0.36, 0.64); return function (k) { var e = lean(k); return { top: [[0, 1 - e.l], [p, 1 - e.l], [p, 1 - e.r], [1, 1 - e.r]], bot: [[0, 1], [1, 1]] }; }; }   /* 方塊：一高一低的階梯 */
        if (type === 'trap') return function (k) { var e = lean(k); return { top: [[0, 1 - e.l], [1, 1 - e.r]], bot: [[0, 1], [1, 1]] }; };       /* 梯形：上緣是斜線 */
        if (type === 'tri') return function (k) { var a = 0.5 + 0.43 * k; return { top: [[0, 1], [a, 0], [1, 1]], bot: [[0, 1], [1, 1]] }; };      /* 三角形：頂點往重的那邊靠 */
        if (type === 'rhombus') {                                       /* 菱形：左右兩個尖端＋上下兩個頂點，上下頂點往重的那邊靠 */
            var j = R(-0.08, 0.08), ml = R(0.36, 0.64), mr = R(0.36, 0.64);
            return function (k) { var a = kit.clamp(0.5 + 0.4 * k + j, 0.06, 0.94), b = kit.clamp(0.5 + 0.4 * k - j, 0.06, 0.94); return { top: [[0, ml], [a, 0], [1, mr]], bot: [[0, ml], [b, 1], [1, mr]] }; };
        }
        /* ── 曲線形狀：給「厚度 t(x)」和「中線（或底線）c(x)」，k 把一端加厚、另一端削薄 ── */
        var t, c, onBottom = false;
        function round(x, edge, pw) { return Math.pow(Math.sin(Math.PI * (edge + (1 - 2 * edge) * x)), pw); }   /* 兩端收圓：中間是 1，靠近兩端變小 */
        function bulb(x, cx, rx, hh) { var u = (x - cx) / rx; return Math.abs(u) < 1 ? hh * Math.sqrt(1 - u * u) : 0; }   /* 一顆橢圓形的鼓起 */
        if (type === 'banana') {                                        /* 香蕉：兩端翹起、往中間彎下去，兩頭尖 */
            var bend = R(0.4, 0.52), fat = R(0.38, 0.44);
            t = function (x) { return 0.08 + fat * round(x, 0, 0.6); };
            c = function (x) { return bend * (1 - (2 * x - 1) * (2 * x - 1)); };
        } else if (type === 'gourd' || type === 'dumbbell') {           /* 葫蘆／啞鈴：一大一小兩團，中間是細腰（啞鈴的腰又細又長） */
            var gd = type === 'gourd', rx1 = gd ? R(0.28, 0.31) : R(0.19, 0.22), rx2 = gd ? R(0.22, 0.25) : R(0.15, 0.18);
            var h2 = gd ? R(0.68, 0.8) : R(0.7, 0.85), neck = gd ? R(0.34, 0.42) : R(0.18, 0.23), swap = rand() < 0.5;
            t = function (x) { var u = swap ? 1 - x : x; return Math.max(bulb(u, rx1, rx1, 1), bulb(u, 1 - rx2, rx2, h2), u > rx1 && u < 1 - rx2 ? neck : 0); };
            c = function () { return 0.5; };
        } else if (type === 'cloud') {                                  /* 雲朵：底部平平的，上面好幾個圓鼓鼓的包 */
            var bumps = [], n = 4;
            for (var i = 0; i < n; i++) {
                var rx = R(0.15, 0.19), cx = i === 0 ? rx : (i === n - 1 ? 1 - rx : (i + 0.5) / n + R(-0.03, 0.03));
                bumps.push([cx, rx, R(0.55, 1)]);
            }
            t = function (x) { return Math.max.apply(null, bumps.map(function (b) { return bulb(x, b[0], b[1], b[2]); }).concat([0.3 * round(x, 0.01, 0.3)])); };  /* map：把陣列的每個元素轉換成別的東西，回傳新陣列 */
            c = function (x) { return 1 - 0.07 * Math.pow(2 * x - 1, 4); };
            onBottom = true;
        } else if (type === 'wave') {                                   /* 波浪：整條麵包上下起伏 */
            var f = R(1.4, 2.1), ph = R(0, 6.28), amp = R(0.15, 0.19), th = R(0.46, 0.54);
            t = function (x) { return th * round(x, 0.04, 0.35); };
            c = function (x) { return 0.5 + amp * Math.sin(2 * Math.PI * f * x + ph); };
        } else if (type === 'snake') {                                  /* 橫向 S 型 */
            var dir = rand() < 0.5 ? -1 : 1, am = R(0.28, 0.33), th2 = R(0.34, 0.4);
            t = function (x) { return th2 * round(x, 0.05, 0.3); };
            c = function (x) { return 0.5 + dir * am * Math.sin(2 * Math.PI * (x - 0.5)); };
        } else {                                                        /* 自由曲線：幾道不同頻率的起伏疊在一起，每一塊都不一樣 */
            var a1 = R(0.04, 0.12), f1 = R(0.6, 1.4), p1 = R(0, 6.28), b1 = R(0.1, 0.18), g1 = R(1, 2), q1 = R(0, 6.28), b2 = R(0.05, 0.1), g2 = R(2.2, 3.4), q2 = R(0, 6.28);
            t = function (x) { return (0.56 + b1 * Math.sin(2 * Math.PI * g1 * x + q1) + b2 * Math.sin(2 * Math.PI * g2 * x + q2)) * round(x, 0.04, 0.4); };
            c = function (x) { return 0.5 + a1 * Math.sin(2 * Math.PI * f1 * x + p1); };
        }
        return function (k) {
            var top = [], bot = [];
            for (var s = 0; s <= DENSE; s++) {
                var x = s / DENSE, tk = t(x) * (1 + k * SKEW * (2 * x - 1)), y = c(x);
                if (onBottom) { top.push([x, y - tk]); bot.push([x, y]); } else { top.push([x, y - tk / 2]); bot.push([x, y + tk / 2]); }
            }
            return { top: top, bot: bot };
        };
    }
    /* 單位座標的上下緣 → 麵包多邊形（SVG 單位：寬 W、底邊貼在 y＝HB、最高不超過 HB）。垂直方向整體縮放不會改變左右重量比例。 */
    function toPoints(sh) {
        var all = sh.top.concat(sh.bot), ys = all.map(function (p) { return p[1]; });
        var lo = Math.min.apply(null, ys), hi = Math.max.apply(null, ys), ky = Math.min(1.15, 1 / (hi - lo));  /* apply：把整個陣列當成一個個參數傳進去 */
        return sh.top.concat(sh.bot.slice().reverse()).map(function (p) { return [p[0] * W, HB - (hi - p[1]) * ky * HB]; });   /* 上緣由左到右＋下緣由右到左，繞成一圈 */
    }
    /* 左右不對稱的程度（帶正負號）：(右半面積 − 左半面積) ÷ 總面積，用正中央那條垂直線分左右 */
    function lopsided(pts) { var total = polyArea(pts); return (total - 2 * areaLeft(pts, W / 2)) / total; }
    /* 某塊麵包「切在正中央」時兩邊的重量差距（%），跟過關標準用同一種算法 */
    function centerDiff(pts) { var a = Math.abs(lopsided(pts)); return 2 * a / (1 + a) * 100; }
    /* 二分搜尋偏重參數 k，讓麵包的不對稱程度剛好是 want；這塊麵包的長相做不到就回傳 null */
    function solveK(f, want) {
        var lo = -1, hi = 1;
        if (lopsided(toPoints(f(lo))) > want || lopsided(toPoints(f(hi))) < want) return null;
        for (var i = 0; i < 34; i++) {
            var mid = (lo + hi) / 2;
            if (lopsided(toPoints(f(mid))) < want) lo = mid; else hi = mid;
        }
        return (lo + hi) / 2;
    }
    /* 這一關用哪一種麵包：前面幾關依序出現，之後隨機（不跟上一關同一種） */
    function typeFor(level, rand, prev) {
        if (level <= SHAPES.length) return SHAPES[Math.max(1, level) - 1][0];
        var pool = SHAPES.map(function (s) { return s[0]; }).filter(function (t) { return t !== prev; });   /* filter：留下符合條件的元素 */
        return pool[Math.floor(rand() * pool.length)];                      /* Math.floor：無條件捨去成整數 */
    }
    function nameOf(type) { for (var i = 0; i < SHAPES.length; i++) if (SHAPES[i][0] === type) return SHAPES[i][1]; return ''; }
    /* 出一塊麵包：{ type, name, pts（多邊形頂點，原點在麵包左上角、y 向下、底邊在 y＝HB）, center（切正中央的差距 %）, side（+1 右邊重、−1 左邊重） } */
    function makeBread(level, rand, prev) {
        rand = rand || Math.random;
        var type = typeFor(level, rand, prev);
        var d = centerFor(level) * (1 + CENTER_JIT * (rand() * 2 - 1)) / 100;
        var side = rand() < 0.5 ? -1 : 1, want = side * d / (2 - d);          /* 由「兩邊差距 d」換回「面積不對稱程度」 */
        var f = null, k = null;
        for (var n = 0; n < 40 && k === null; n++) { f = shapeMaker(type, rand); k = solveK(f, want); }
        if (k === null) { type = 'trap'; f = shapeMaker(type, rand); k = solveK(f, want); }   /* 保險：真的做不到就出梯形（一定做得到） */
        var pts = toPoints(f(k));
        return { type: type, name: nameOf(type), pts: pts, center: centerDiff(pts), side: side };
    }
    /* 多邊形面積（鞋帶公式 shoelace）：把相鄰頂點的座標交叉相乘後加總再除以 2 */
    function polyArea(pts) {
        var s = 0;
        for (var i = 0; i < pts.length; i++) {
            var p = pts[i], q = pts[(i + 1) % pts.length];
            s += p[0] * q[1] - q[0] * p[1];
        }
        return Math.abs(s) / 2;                         /* Math.abs：取絕對值（去掉負號） */
    }
    /* 用垂直線 x=c 裁切多邊形（Sutherland–Hodgman 演算法）：逐一檢查每條邊，穿過切線時補一個交點 */
    /* 用垂直線 x=c 裁切多邊形（上下緣由左到右的形狀都適用，凹的也可以），keepLeft＝保留左邊（x ≤ c）或右邊 */
    function clipV(pts, c, keepLeft) {
        var out = [];
        function inside(p) { return keepLeft ? p[0] <= c : p[0] >= c; }
        for (var i = 0; i < pts.length; i++) {
            var cur = pts[i], prev = pts[(i + pts.length - 1) % pts.length];
            var ci = inside(cur), pi = inside(prev);
            if (ci !== pi) {
                var t = (c - prev[0]) / (cur[0] - prev[0]);
                out.push([c, prev[1] + (cur[1] - prev[1]) * t]);
            }
            if (ci) out.push(cur);
        }
        return out;
    }
    /* 切在 x=c 時，左邊那塊的面積 */
    function areaLeft(pts, c) { var p = clipV(pts, c, true); return p.length < 3 ? 0 : polyArea(p); }
    /* 找出剛好對半切的 x：二分搜尋法——每次取中間，面積太小往右、太大往左，重複 60 次 */
    /* 剛好把面積切成兩半的 x（二分搜尋） */
    function balanceX(pts) {
        var total = polyArea(pts), lo = 0, hi = W;
        for (var i = 0; i < 60; i++) {
            var mid = (lo + hi) / 2;
            if (areaLeft(pts, mid) < total / 2) lo = mid; else hi = mid;
        }
        return (lo + hi) / 2;
    }
    /* 切在 c，總重 grams：回傳左右兩邊顯示在秤上的重量（四捨五入到 0.1 g）與差距%。判定用「秤上顯示的數字」，所以玩家看到的跟判定一致 */
    /* 切在 c，總重量 grams：回傳左右兩邊顯示在秤上的重量（四捨五入到 0.1 g）和差距% */
    function weighCut(pts, c, grams) {
        var total = polyArea(pts), aL = areaLeft(pts, c);
        var wL = Math.round(grams * aL / total * 10) / 10;  /* Math.round：四捨五入成整數 */
        var wR = Math.round(grams * (total - aL) / total * 10) / 10;
        var diff = Math.abs(wL - wR) / Math.max(wL, wR, 1e-9) * 100;
        return { wL: wL, wR: wR, diff: diff };
    }

    /* mount：遊戲進場點 */
    function mount(root, ctx) {
        var R = null;

        /* start：從第幾關開始（失敗後可從前 5 關繼續）*/
        /* round：開一局 */
        function round(start) {
            if (R) R.dispose();
            R = kit.round();
            var my = R;
            root.innerHTML = '';                        /* innerHTML = ''：把元素裡面的東西全部清掉 */
            /* level 目前關卡；cleared 已過幾關 */
            var level = start || 1, cleared = level - 1, newRec = false, cd = null;     /* cd：這一關的倒數（kit.countdown 的回傳物件） */

            /* 建立畫面元素：最上方的資訊區（「第 N 關」＋時間倒數橫條＋說明文字，V1.58.0 統一，見 kit.top）、麵包區、控制列（◀ 切下去 ▶） */
            var T = kit.top(root, { tip: true });
            var zone = h('div', { 'class': 'bread-zone' });
            var ctrl = h('div', { 'class': 'bread-ctrl' });
            var btnL = h('button', { 'class': 'btn btn--line bread-nudge', text: '◀' });
            var btnCut = h('button', { 'class': 'btn btn--primary bread-cut', text: '切下去' });
            var btnR = h('button', { 'class': 'btn btn--line bread-nudge', text: '▶' });
            ctrl.appendChild(btnL); ctrl.appendChild(btnCut); ctrl.appendChild(btnR);  /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
            root.appendChild(zone);
            root.appendChild(ctrl);

            /* 整個場景畫在一個 SVG：上面麵包、下面天平秤 */
            var SW = 468, SH = 560;
            var svg = kit.svg('svg', { 'class': 'bread-svg', viewBox: '0 0 ' + SW + ' ' + SH, preserveAspectRatio: 'xMidYMid meet' }, zone);  /* kit.svg(標籤, 屬性, 父元素)：建立 SVG 向量圖形元素（形狀、線條…），畫圖用，放大縮小不會糊 */
            /* 麵包左上角在 SVG 裡的位置（水平置中） */
            var OX = (SW - W) / 2;                       /* 麵包左上角在 SVG 的位置 */
            if (window.Skin) Skin.img(svg, 'bread-counter', 0, 0, SW, SH, counterArt);
            var gBread = kit.svg('g', { transform: 'translate(' + OX + ' ' + BREAD_Y + ')' }, svg);
            /* 天平秤：秤盤高度在 y=350（下面留出空間顯示「差距 X.XXXX%」與「過關！／沒過關」）。中間一根支柱撐著橫桿，
               橫桿兩端各頂著一個秤盤（秤盤永遠水平），秤盤下方掛著重量牌；傾斜時只有橫桿旋轉，秤盤整組上下移動。 */
            var PLAT_W = 200, PLAT_Y = 350, SCALE_CX = [SW * 0.25, SW * 0.75];
            var FX = SW / 2, FY = PLAT_Y + 68, ARM = SCALE_CX[1] - FX;       /* 支點位置、支點到秤盤中心的水平距離 */
            kit.svg('rect', { 'class': 'bread-sbase', x: FX - 10, y: FY, width: 20, height: 40 }, svg);                  /* 支柱 */
            kit.svg('rect', { 'class': 'bread-sbase', x: FX - 74, y: PLAT_Y + 98, width: 148, height: 18, rx: 9 }, svg);    /* 底座 */
            var beam = kit.svg('rect', { 'class': 'bread-beam', x: FX - ARM - 10, y: FY - 7, width: 2 * ARM + 20, height: 14, rx: 7 }, svg);
            var scaleEls = SCALE_CX.map(function (cx) { /* map：把陣列的每個元素轉換成別的東西，回傳新陣列 */
                var g = kit.svg('g', {}, svg);
                kit.svg('rect', { 'class': 'bread-sbase', x: cx - 7, y: PLAT_Y + 12, width: 14, height: FY - PLAT_Y - 12 }, g);    /* 秤盤的立柱，下端接著橫桿 */
                kit.svg('rect', { 'class': 'bread-slcd', x: cx - 72, y: PLAT_Y + 19, width: 144, height: 40, rx: 8 }, g);
                var txt = kit.svg('text', { 'class': 'bread-sgram', x: cx, y: PLAT_Y + 49, 'text-anchor': 'middle' }, g);
                txt.textContent = '0.0 g';              /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
                kit.svg('rect', { 'class': 'bread-splat', x: cx - PLAT_W / 2, y: PLAT_Y, width: PLAT_W, height: 14, rx: 6 }, g);
                return { cx: cx, g: g, txt: txt };
            });
            kit.svg('circle', { 'class': 'bread-beam', cx: FX, cy: FY, r: 12 }, svg);      /* 支點 */
            var panY = [0, 0];                          /* 左、右秤盤目前比水平時低多少（負的＝抬高） */
            function tilt(deg) {
                var dy = ARM * Math.sin(deg * Math.PI / 180);
                panY = [-dy, dy];
                beam.setAttribute('transform', 'rotate(' + deg.toFixed(2) + ' ' + FX + ' ' + FY + ')');
                scaleEls.forEach(function (s, i) { s.g.setAttribute('transform', 'translate(0 ' + panY[i].toFixed(2) + ')'); });
            }
            /* 判定結果（秤的正下方）：第一行差距百分比、第二行「過關！／沒過關」；平常是空的（透明），秤重時才出現 */
            var diffTxt = kit.svg('text', { 'class': 'bread-vd', x: SW / 2, y: PLAT_Y + 148, 'text-anchor': 'middle' }, svg);
            var wordTxt = kit.svg('text', { 'class': 'bread-vw', x: SW / 2, y: PLAT_Y + 192, 'text-anchor': 'middle' }, svg);
            /* 清掉上一塊麵包的判定結果 */
            function clearVerdict() {
                diffTxt.textContent = ''; diffTxt.setAttribute('class', 'bread-vd');  /* setAttribute：設定元素的 HTML 屬性（例如 aria-label、data-xxx） */
                wordTxt.textContent = ''; wordTxt.setAttribute('class', 'bread-vw');
            }

            /* B 這關的麵包；grams 總重；knife 刀的 x 位置；state 目前階段（aim 瞄準/cut 切下去/verdict 揭曉） */
            var B = null, grams = 0, knife = 0, state = 'idle';
            var gKnife = null, pieces = [];

            function setInfo() {
                T.setHead('第 ' + level + ' 關'); T.setTip('兩邊重量差距要在 ' + thrFor(level).toFixed(4) + '% 以內');
                ctx.setMeta(kit.meta(['第 ' + level + ' 關', fmtBest(Reaction.getBest(ID))]));  /* Reaction.getBest／setBest：讀／寫這款遊戲的個人最佳紀錄（存在手機的 localStorage） */
            }

            /* 畫新的一塊麵包與刀（刀一開始放在隨機位置） */
            function drawBread() {
                gBread.innerHTML = '';
                pieces = [];
                clearVerdict();
                B = makeBread(level, Math.random, B && B.type);
                grams = Math.round(kit.randFloat(G_MIN, G_MAX) * 10) / 10;  /* kit.randFloat(最小, 最大, rand)：隨機小數 */
                tilt(0);
                scaleEls.forEach(function (s) { s.txt.textContent = '0.0 g'; s.txt.classList.remove('bread-sgram--on'); });  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
                var poly = kit.svg('polygon', { 'class': 'bread-bread', points: B.pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' ') }, gBread);
                if (window.Skin) { Skin.fx().clear(); poly.style.fill = Skin.pat('bread-crumb', 120, 120, crumbPat); poly.setAttribute('filter', 'none'); }
                /* 麵包上的紋路，單純裝飾 */
                gKnife = kit.svg('g', { 'class': 'bread-knife' }, gBread);
                kit.svg('line', { 'class': 'bread-knife__line', x1: 0, y1: -30, x2: 0, y2: HB + 30 }, gKnife);
                kit.svg('polygon', { 'class': 'bread-knife__grip', points: '-14,-30 14,-30 0,-8' }, gKnife);
                var bx = B.pts.map(function (p) { return p[0]; });
                knife = kit.randFloat(W * 0.2, W * 0.8);
                moveKnife(knife);
                state = 'aim';
                btnCut.disabled = false;
                /* 開場示範：刀子滑進來 → 閃光 → 左右各晃一下 → 轉成垂直的窄線（手指一碰就立刻結束示範） */
                if (window.Skin) {
                    var gk = gKnife, done = function () { gk.style.opacity = ''; };
                    if (Skin.intro(my, 'bread', 60, function (fx) {
                        fx.play(2300, function (x, p) {
                            if (state !== 'aim' || drag || gKnife !== gk) { done(); return false; }
                            var S = Skin, q = S.sv(svg), kx = q.x + (OX + knife) * q.k, ky = q.y + (BREAD_Y - 8) * q.k, a = S.out(S.seg(p, 0, 0.26)), g = S.seg(p, 0.28, 0.48), sw = Math.sin(S.seg(p, 0.48, 0.7) * Math.PI * 2) * 46, tn = S.io(S.seg(p, 0.7, 0.9)), end = S.seg(p, 0.9, 1);
                            var x0 = S.lerp(-330, fx.W * 0.36, a) + sw, y0 = q.y + 118 * q.k;
                            x.globalAlpha = 1 - end; Skin.at0(x, S.lerp(x0, kx, tn), S.lerp(y0, ky, tn), tn * Math.PI / 2, [1, S.lerp(1, 0.1, tn)], function () { breadKnife(x, g); });
                            gk.style.opacity = end;
                            if (p >= 0.995) done();
                        }, { done: done });
                    })) gk.style.opacity = 0;
                }
                setInfo();
                /* 時間限制（V1.58.0）：kit.countdown 讓時間橫條由左向右增長；時間到就在刀子目前的位置切下去 */
                cd = kit.countdown(my, T.time, TIME_S * 1000, function () { cut(); });
                /* 操作提示（只在第一次進遊戲時）：手指＋箭頭，從刀子現在的位置往「剛好對半的位置」重複移動（第一關的正確答案） */
                if (Reaction.kit.once('bread.hint')) {  /* kit.once(key)：同一個頁面只有第一次回傳 true（用來讓提示只出現一次） */
                    var sr = svg.getBoundingClientRect(), pxPerUnit = Math.min(sr.width / SW, sr.height / SH) / ((root.getBoundingClientRect().width / root.clientWidth) || 1);  /* getBoundingClientRect：取得元素在螢幕上的位置與大小（算點擊位置、版面用） */
                    Reaction.kit.hintOn(root, gKnife.querySelector('.bread-knife__line'), { mode: 'drag', dx: (balanceX(B.pts) - knife) * pxPerUnit, dy: 0, text: '請往左右拖曳刀子' });  /* querySelector：用 CSS 選擇器在網頁裡找元素 */
                }
                /* 主控台印出這關的形狀、總重、標準、剛好對半的位置，方便驗證 */
                try {
                    var bal = balanceX(B.pts);
                    console.info('[秤麵包重量] 第 ' + level + ' 關 形狀 ' + B.name + '（切正中央差 ' + B.center.toFixed(4) + '%），總重 ' + grams + ' g，標準 ' + thrFor(level).toFixed(4) + '%，' +
                        '剛好對半的切點在寬度 ' + (bal / W * 100).toFixed(4) + '% 處，目前刀在 ' + (knife / W * 100).toFixed(4) + '%');
                } catch (e) { }
            }
            /* 移動刀：clamp 限制在麵包範圍內（0～W） */
            function moveKnife(x) {
                knife = kit.clamp(x, 0, W);             /* kit.clamp(值, 最小, 最大)：把數值限制在範圍內（太小就取最小、太大就取最大） */
                gKnife.setAttribute('transform', 'translate(' + knife.toFixed(2) + ' 0)');
            }

            /* ─── 操作：拖曳（刀跟著手指，1:1）＋ ◀ ▶ 微調 ─── */
            var drag = null;
            /* 把手指螢幕座標轉成 SVG 座標 */
            function svgX(e) {
                var r = svg.getBoundingClientRect();
                var s = Math.min(r.width / SW, r.height / SH);
                var left = r.left + (r.width - SW * s) / 2;
                return (e.clientX - left) / s - OX;
            }
            /* 手指按下：刀跳到手指位置 */
            zone.addEventListener('pointerdown', function (e) {  /* 指標事件（pointer）：手指與滑鼠通用，分成按下、移動、放開三種 */
                if (state !== 'aim' || drag) return;
                e.preventDefault();                     /* preventDefault：取消瀏覽器的預設動作（例如拖曳時的捲動、文字選取） */
                try { zone.setPointerCapture(e.pointerId); } catch (err) { }  /* setPointerCapture：手指移出元素範圍後，仍然持續收到這個元素的移動事件（拖曳才不會中斷） */
                drag = { id: e.pointerId };
                moveKnife(svgX(e));
            });
            /* 手指移動：刀一直在手指所在的左右位置 */
            zone.addEventListener('pointermove', function (e) {
                if (state !== 'aim' || !drag || e.pointerId !== drag.id) return;
                moveKnife(svgX(e));
            });
            function endDrag(e) { if (drag && e.pointerId === drag.id) drag = null; }
            zone.addEventListener('pointerup', endDrag);
            zone.addEventListener('pointercancel', endDrag);

            /* ◀ ▶ 按鈕：按一下移動一次，按住會連續（先等 350ms 三次、之後每 60ms 一次） */
            function nudgeBtn(btn, dir) {
                var rep = null;
                function step() { if (state === 'aim') moveKnife(knife + dir * NUDGE); }
                btn.addEventListener('pointerdown', function (e) {
                    e.preventDefault();
                    step();
                    var n = 0;
                    function again() { rep = my.after(n++ < 3 ? 350 : 60, function () { step(); again(); }); }
                    again();
                });
                function stop() { if (rep != null) { my.cancel(rep); rep = null; } }
                btn.addEventListener('pointerup', stop);
                btn.addEventListener('pointerleave', stop);
                btn.addEventListener('pointercancel', stop);
            }
            nudgeBtn(btnL, -1); nudgeBtn(btnR, 1);
            btnCut.addEventListener('pointerdown', function (e) { e.preventDefault(); cut(); });

            /* 切、掉落、秤重 */
            /* ─── 切、掉落、秤重 ─── */
            /* 切下去：算出左右兩塊，播放掉到秤上的動畫，再顯示重量 */
            function cut() {
                if (state !== 'aim') return;
                state = 'cut'; if (cd) cd.stop();       /* 切下去了：停掉倒數（時間橫條停在原地；時間到的話就是整條紅色） */
                /* 「切下去」按鈕立刻變成不能按（灰的），一直到算完重量、進入下一關（drawBread）才恢復；
                   避免過關後手指又不小心按到下一塊麵包的「切下去」（V1.25 玩家意見） */
                btnCut.disabled = true;
                Sfx.play('pop');                        /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
                var c = knife;
                /* 裁切出左半與右半 */
                var left = clipV(B.pts, c, true), right = clipV(B.pts, c, false);
                var wc = weighCut(B.pts, c, grams);
                var bal = balanceX(B.pts);
                gBread.innerHTML = '';
                var parts = [{ pts: left, side: 0 }, { pts: right, side: 1 }];
                parts.forEach(function (pt) {           /* forEach：對陣列的每個元素各做一次 */
                    var g = kit.svg('g', {}, gBread);
                    var half = kit.svg('polygon', { 'class': 'bread-bread', points: pt.pts.map(function (p) { return p[0].toFixed(2) + ',' + p[1].toFixed(2); }).join(' ') }, g);
                    if (window.Skin) half.style.fill = Skin.pat('bread-crumb', 120, 120, crumbPat);
                    var xs = pt.pts.map(function (p) { return p[0]; }), ys = pt.pts.map(function (p) { return p[1]; });
                    var minX = Math.min.apply(null, xs), maxX = Math.max.apply(null, xs), maxY = Math.max.apply(null, ys);
                    /* 目標：piece 的底邊貼在秤盤上方，水平置中在秤盤上（座標換到 gBread 的座標系） */
                    var tx = SCALE_CX[pt.side] - OX - (minX + maxX) / 2;
                    var ty = PLAT_Y - BREAD_Y - maxY;
                    pt.g = g; pt.tx = tx; pt.ty = ty; pt.dir = pt.side ? 1 : -1;
                });
                /* 掉落動畫：先往兩側分開（水平緩動），同時重力下墜（垂直 e² 加速） */
                if (window.Skin) {           // 刀子切下去的瞬間：一道白光、麵包屑往兩邊噴
                    var kq = Skin.sv(svg), kx0 = kq.x + (OX + c) * kq.k, ky0 = kq.y + (BREAD_Y + HB / 2) * kq.k;
                    Skin.fx().play(260, function (x, p) { x.globalAlpha = 1 - p; Skin.line(x, [[kx0, kq.y + (BREAD_Y - 30) * kq.k], [kx0, kq.y + (BREAD_Y + HB + 30) * kq.k]], '#ffffff', 12 * (1 - p) + 2); });
                    Skin.fx().burst('crumb', kx0, ky0, { n: 26, cs: ['#d99a4a', '#f3d79a', '#b87430'], s: [4, 9], v: [80, 300], h: 120, life: [0.6, 1.1] });
                }
                my.tween(FALL_MS, function (e) {        /* my.tween(毫秒, 函式)：動畫補間：在這段時間內，函式每一幀會收到 0→1 的進度 */
                    /* 先往兩側分開一點，同時重力下墜（ease-in） */
                    parts.forEach(function (pt) {
                        var ex = kit.easeInOutCubic(Math.min(1, e * 1.4));
                        pt.g.setAttribute('transform', 'translate(' + (pt.tx * ex).toFixed(2) + ' ' + (pt.ty * e * e).toFixed(2) + ')');
                    });
                }, kit.linear).then(function () {
                    if (my.dead) return;
                    Sfx.play('flip');
                    /* 天平晃幾下後停在傾斜角度；秤盤上的麵包跟著上下。克數與差距百分比從 0 往上跳，比晃動早一點跳完 */
                    var targets = [wc.wL, wc.wR], deg = tiltFor(wc.wL, wc.wR);
                    return my.tween(SWING_MS, function (e) {
                        var n = kit.easeOutCubic(Math.min(1, e * 1.6));
                        scaleEls.forEach(function (s, i) {
                            s.txt.textContent = (targets[i] * n).toFixed(1) + ' g';
                            s.txt.classList.add('bread-sgram--on');
                        });
                        diffTxt.textContent = '差距 ' + (wc.diff * n).toFixed(4) + '%';
                        diffTxt.setAttribute('class', 'bread-vd bread-vd--on');
                        tilt(deg * (1 - Math.pow(1 - e, 3) * Math.cos(4 * Math.PI * e)));
                        parts.forEach(function (pt) { pt.g.setAttribute('transform', 'translate(' + pt.tx.toFixed(2) + ' ' + (pt.ty + panY[pt.side]).toFixed(2) + ')'); });
                    }, kit.linear);
                }).then(function () {
                    if (my.dead) return;
                    verdict(c, bal, wc);
                });
            }

            /* 判定：差距在標準內就過關，否則結算並顯示你切在哪裡、剛好對半在哪裡 */
            function verdict(c, bal, wc) {
                state = 'verdict';
                var thr = thrFor(level), pass = wc.diff <= thr;
                var heavier = wc.wL > wc.wR ? '左邊' : (wc.wL < wc.wR ? '右邊' : '');
                var balPct = bal / W * 100, myPct = c / W * 100;
                /* 秤的正下方：差距百分比（真實值）＋「過關！／沒過關」，跟剛跳完的克數同時看得到 */
                diffTxt.textContent = '差距 ' + wc.diff.toFixed(4) + '%';
                diffTxt.setAttribute('class', 'bread-vd bread-vd--on');
                wordTxt.textContent = pass ? '過關！' : '沒過關';
                wordTxt.setAttribute('class', 'bread-vw ' + (pass ? 'bread-vw--ok' : 'bread-vw--bad'));
                if (window.Skin) {           // 兩塊麵包長出表情：過關一起笑著跳、灑愛心；沒過關，比較輕的那塊哭、比較重的那塊嚇一跳
                    var fx = Skin.fx(), lv0 = level, vL = Skin.sv(svg); lion(pass, vL.y + 232 * vL.k);
                    fx.play(pass ? 2600 : 1700, function (x, p, t) {
                        if (state !== 'verdict' || level !== lv0) return false;
                        Skin.onSv(x, svg, function () { SCALE_CX.forEach(function (cx, i) { var hop = pass ? Math.abs(Math.sin(t / 160 + i)) * 7 : 0, m = pass ? 'happy' : ((wc.wL < wc.wR) === !i ? 'cry' : 'wow'); x.globalAlpha = Math.min(1, t / 250); Skin.cast.face(x, cx, PLAT_Y - 34 - hop + panY[i], 15, 6, { mood: m, t: t }, { my: 14, mw: 7, ink: '#5a2f14' }); }); });
                    });
                    if (pass) { var vq = Skin.sv(svg); SCALE_CX.forEach(function (cx, i) { fx.burst('heart', vq.x + cx * vq.k, vq.y + (PLAT_Y - 60 + panY[i]) * vq.k, { n: 12, cs: ['#e8564a', '#ff9f9a', '#ffd24d'], s: [8, 15], v: [150, 360], ang: -Math.PI / 2, spread: 1.6, life: [0.9, 1.5] }); }); }
                }
                if (pass) {
                    cleared = level;
                    if (Reaction.setBest(ID, cleared, function (v, b) { return v > b; })) newRec = true;
                    ctx.setMeta(kit.meta(['第 ' + level + ' 關', fmtBest(Reaction.getBest(ID))]));
                    T.setTip('差距 ' + wc.diff.toFixed(4) + '%（標準 ' + thr.toFixed(4) + '%）過關！');
                    T.tip.classList.add('bread-info--ok'); T.time.clear();
                    Sfx.play('win');
                    kit.passCard(my, { level: cleared, host: root, hold: G.dev.next || NEXT_MS }, function () { T.tip.classList.remove('bread-info--ok'); level++; drawBread(); });
                } else {
                    T.setTip('差距 ' + wc.diff.toFixed(4) + '%，超過標準 ' + thr.toFixed(4) + '%');
                    T.tip.classList.add('bread-info--bad');
                    var back = kit.resumeFrom(level);
                    my.after(kit.endWait(1600), function () {
                        T.tip.classList.remove('bread-info--bad');
                        kit.result(root, {              /* kit.result：顯示結算卡片（成績、評語、再玩一次…），並自動記最佳紀錄、送世界排行榜 */
                            score: cleared,        /* 世界排行榜成績（跟 setBest 存的同一個數字） */
                            num: cleared + ' 關', label: '差太多了',
                            lines: [
                                '第 ' + level + ' 關：左 ' + wc.wL.toFixed(1) + ' g、右 ' + wc.wR.toFixed(1) + ' g' + (heavier ? '（' + heavier + '比較重）' : ''),
                                '差距 ' + wc.diff.toFixed(4) + '%，標準是 ' + thr.toFixed(4) + '%',
                                '你切在寬度 ' + myPct.toFixed(4) + '% 處，剛好對半是 ' + balPct.toFixed(4) + '% 處'
                            ],
                            isNew: newRec, sfx: cleared >= 5 ? 'win' : 'fail',
                            onAgain: function () { round(1); },
                            resume: { level: back, run: function () { round(back); } }
                        });
                    });
                }
            }

            /* G.debug：測試用後門 */
            G.debug = {
                state: function () { return { level: level, state: state, knife: knife, cleared: cleared, type: B && B.type, grams: grams }; },
                bread: function () { return B; },
                balance: function () { return balanceX(B.pts); },
                setKnife: moveKnife,
                cut: cut,
                jump: function (n) { if (state === 'aim' || state === 'verdict') { level = n; drawBread(); } },
                weigh: function (x) { return weighCut(B.pts, x == null ? knife : x, grams); }
            };
            /* 開場就畫第一塊麵包 */
            drawBread();
        }

        /* V1.34.0：從「個人最佳關卡 − 5」開始（沒玩過就是第 1 關），見 kit.enter（reaction_kit.js） */


        kit.enter(ID, round);
    }

    /* ═══ 主題外觀（V1.73）：早餐店切吐司 ═══
       開場：麵包刀從左邊滑進來，刀面閃一道光，再轉成垂直朝下，只剩一條很窄的白線（才不會擋住判斷）。 */
    var SKIN = {
        ink: 'dark', flat: true,
        bg: function (x, W, H) {
            Skin.wood(x, 0, 0, W, H, { c: '#f7e9cf', line: '#e3cda8', n: 7, seed: 21 });          // 整張木頭桌面
        }
    };
    /* 切麵包的砧板（貼在 SVG 最底層）：一塊純色的板子＋掛孔，是配角 */
    function counterArt(x, w, h) {
        var S = Skin; S.side(function () { S.rr(x, 16, 14, w - 32, 224, 20); S.box(x, '#dba566', 5); S.circ(x, w - 40, 126, 7); S.box(x, '#fdf6e2', 4); });
    }
    function crumbPat(x, w, h) { x.fillStyle = '#ffdf94'; x.fillRect(0, 0, w, h); }          // 麵包體：一個顏色，不畫顆粒
    /* 麵包刀（刀尖朝右，原點在刀柄與刀身的交界）；g 0～1＝反光走到哪裡 */
    function breadKnife(x, g) {
        var S = Skin; x.beginPath(); x.moveTo(0, -17); x.lineTo(236, -15); x.quadraticCurveTo(262, -12, 266, 4); for (var i = 0; i <= 24; i++) { var q = 262 - i * 10.9; x.lineTo(q, 17 + (i % 2 ? 4 : 0)); } x.lineTo(0, 19); x.closePath(); x.fillStyle = '#e4ebf0'; x.fill();
        x.save(); x.clip(); if (g > 0 && g < 1) { x.translate(-60 + 380 * g, 0); x.transform(1, 0, -0.5, 1, 0, 0); x.fillStyle = '#ffffff'; x.fillRect(-12, -30, 24, 60); } x.restore(); S.edge(x, 5);
        S.rr(x, -118, -16, 122, 32, 13); S.box(x, '#c9763c', 5); [-96, -58, -20].forEach(function (q) { S.circ(x, q, 0, 4.4); x.fillStyle = '#ffe08a'; x.fill(); });
    }
    /* 吉祥物舞獅：麵包搬到秤上之後，砧板空出來，舞獅就站在砧板中間。foot＝腳底的 y */
    function lion(pass, foot) {
        if (!window.Skin || !window.Mascot) return;
        Reaction.kit.ownLion(Skin.fx(), { x: 250, y: foot, h: 172, moods: ['yeah'] });
    }
    /* ═══ 主題外觀結束 ═══ */

    /* 遊戲身分證 */
    var G = {
        skin: SKIN,                       // 主題外觀（背景與文字顏色；js/skin.js）
        id: ID,
        name: '秤麵包重量',
        rule: '把麵包切成左右兩半，兩半會掉到天平秤左右兩邊的秤盤上秤重，重的那一邊往下沉。拖曳手指決定刀的位置（刀跟著手指走，要微調按 ◀ ▶），按「切下去」就切。**兩邊重量差距要在標準以內才能過關**：第 1 關 10%，之後慢慢收緊（第 30 關起 1%）。麵包有方塊、三角形、菱形、香蕉、葫蘆、啞鈴、雲朵、波浪等各種形狀，而且左右不對稱，**越後面兩邊差得越多**，不能直接切正中間！每一關限時 1 分鐘，時間到就在刀子目前的位置切下去。',
        mount: mount,
        /* 世界排行榜的成績規格 */
        score: SCORE,
        /* dev 是開發用設定 */
        dev: { next: null },          /* 開發驗證用：延長過關畫面停留時間，正式遊戲不會設定 */
        /* test 匯出純函式給 Node 自動測試 */
        test: { thrFor: thrFor, THR: THR, RAMP_LEVELS: RAMP_LEVELS, centerFor: centerFor, CENTER: CENTER, CENTER_JIT: CENTER_JIT, SHAPES: SHAPES, typeFor: typeFor, shapeMaker: shapeMaker, toPoints: toPoints, lopsided: lopsided, centerDiff: centerDiff, solveK: solveK, makeBread: makeBread, polyArea: polyArea, clipV: clipV, areaLeft: areaLeft, balanceX: balanceX, weighCut: weighCut, tiltFor: tiltFor, TILT_DEG: TILT_DEG, TILT_FULL: TILT_FULL, W: W, HB: HB }
    };
    /* 登記到遊戲清單 */
    Reaction.register(G);
})();
