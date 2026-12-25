/* ═══════════════════════════════════════════════════════════════════
   reaction_pipes.js — 秒反應・接水管
   樣式：css/games/reaction_pipes.css（這款專屬的 class 一律以「pipes-」開頭；共用元件在 css/reaction_common.css）
   點一格水管，它就順時針轉 90 度。把左上角水龍頭流出來的水，接到每一個水桶，而且不能漏水。每關有時間限制。
   ───────────────────────────────────────────────────────────────────
   · 一格水管用 4 個 bit 表示開口：N=1、E=2、S=4、W=8（rot 一次＝順時針 90 度：N→E→S→W→N）。
   · 水從水龍頭進到「上排某一格」的上方（V1.25：水龍頭的位置每一關隨機，不再固定左上角），那格要有 N 開口才通水。
   · 從答案反推題目（所以一定有解）：
       1. 從左上角那格長出一棵樹：先接一個孩子；之後每一步不是「延長」（選一個尾端往旁邊多接一格），
          就是「分岔」（選一個直通的格子往旁邊長出新的尾端，變成 T 字管）。
          要 B 個水桶就做 B−1 次分岔（尾端數＝水桶數）；總格數 S ＝ round(N×N×FILL)。
       2. 樹上每一格就是一塊水管：1 個開口＝尾端（放水桶）、2 個開口＝直管或彎管、3 個開口＝T 管；樹外的格子是空的。
       3. 把每一格隨機轉 0～3 次打亂；打亂後不能已經是解答，而且至少要轉 MIN_TAPS 次才接得通。
   · 判定（每轉一次就算一次）：從水龍頭開始廣度優先搜尋，開口兩邊互相對上才算接通。
     所有水桶都有水、而且有水的格子沒有任何開口朝向空處或沒對上的格子（漏水），就過關。
   · 難度（第 1 → RAMP_LEVELS 關線性；V1.25 玩家意見：第十關起就感覺不到難度提升，所以延長到 30 關、各項上限加大）：
       棋盤 4×4 → 8×8、水桶 1 → 10（T 管 0 → 9 個）、水管占棋盤的比例 FILL 45% → 70%（路線更長更複雜）、
       打亂後至少要轉幾下 3 → 14、限時 45 → 150 秒（棋盤越大給越多時間）。
   · V1.25：長樹時往整個棋盤延伸（離水龍頭越遠越容易被選）、轉彎比直走容易，所以右下方不再空白、水管路線更曲折。
   · 成績：通過的關數（越大越好）。時間到就結束，並顯示答案。
   ═══════════════════════════════════════════════════════════════════ */

/* （檔案結構說明見 js/reaction_sticks.js 開頭的「新手導讀」） */
(function () {
    'use strict';

    var ID = 'pipes';

    /* 世界排行榜的成績規格（欄位說明見 js/leaderboard.js 開頭）；資料庫 MF_games 裡 pipes 那一列要一致
       （node test/leaderboard/gen_games_sql.cjs 會從這裡產生 insert，test/reaction/t_leaderboard.js 會檢查兩邊是否一致）。 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 200 };
    var h = UI.h;
    var kit = Reaction.kit;

    /* 設定集中在這一區 */
    /* ═══ 可以自己調的參數 ═══ */
    /* 難度從第 1 關線性變到第 RAMP_LEVELS 關 */
    var RAMP_LEVELS = 30;
    var GRID_START = 4, GRID_END = 8;               /* 棋盤邊長：第 1 關 4×4 → 到頂 8×8 */
    var BUCKETS_START = 1, BUCKETS_END = 10;        /* 水桶（出水口）數：第 1 關 1 個 → 到頂 10 個 */
    var TIME_START = 30, TIME_END = 180;            /* 每關限時（秒）：第 1 關 30 秒 → 到頂 180 秒（棋盤變大，時間給越多） */
    /* FILL：水管樹占棋盤格數的比例（其餘是空格），隨關卡增加 */
    var FILL = [0.5, 0.8];          /* 樹佔棋盤格數的比例：第 1 關 → 最後 */
    var MIN_TAPS = [5, 20];          /* 打亂後至少要轉幾次才解得開：第 1 關 → 最後 */
    var SPREAD_POW = 2.0;            /* 長樹時往遠處長的力道（越大越往棋盤另一端延伸） */
    /* V1.68：三個讓「一格一格順著轉」行不通的設計 */
    var DECOY = [0.6, 1.0];          /* 干擾水管：空格裡有多少比例也放水管（不一定要用到）：第 1 關 → 到頂 */
    var LINK_FROM = 4;               /* 第幾關起有「連動閥」（兩格一起轉） */
    var LINKS = [1, 4];              /* 連動閥的對數：第 LINK_FROM 關 → 到頂 */
    var SLACK = [16, 6];             /* 步數上限＝打亂後最少要轉的次數＋這麼多（第 1 關 → 到頂） */
    var TURN_BONUS = 2;              /* 尾端延長時，轉彎的權重是直走的幾倍 */
    var CELL = 90;                   /* SVG 單位：一格的邊長 */
    var FAUCET_H = 56;               /* 水龍頭那一條的高度 */
    var NEXT_MS = 1300, ANSWER_MS = 2600;           /* NEXT_MS：過關後停多久才換下一關（毫秒，1300＝1.3 秒）；ANSWER_MS：時間到、亮出答案後停多久才結算（毫秒，2600＝2.6 秒） */

    /* 【位元（bit）小常識】一格水管的四個開口用 4 個 bit 表示，就像 4 個開關：N 上=1、E 右=2、S 下=4、W 左=8。例如 N+E = 1+2 = 3，代表上和右有開口。用數字就能同時存四個方向 */
    /* ═══ 純函式（也給 Node 測試用）═══ */
    /* 四個方向的 bit 值 */
    var N_ = 1, E_ = 2, S_ = 4, W_ = 8;
    /* 四個方向的陣列 */
    var DIRS = [N_, E_, S_, W_];
    /* 每個方向 x、y 座標的變化（右＝x+1，上＝y−1…） */
    var DX = { 1: 0, 2: 1, 4: 0, 8: -1 }, DY = { 1: -1, 2: 0, 4: 1, 8: 0 };
    /* 每個方向的相反方向（上↔下，左↔右） */
    var OPP = { 1: 4, 2: 8, 4: 1, 8: 2 };

    /* 順時針轉 90 度：開口 bit 左移一位（N→E→S→W），最左邊溢出的 W(8) 再接回 N(1)；& 15 只保留 4 個 bit */
    function rot(m) { return ((m << 1) | (m >> 3)) & 15; }
    /* 轉 k 次 */
    function rotN(m, k) { for (var i = 0; i < k; i++) m = rot(m); return m; }
    /* 計算有幾個開口（把 4 個 bit 加起來） */
    function bits(m) { return (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1) + ((m >> 3) & 1); }
    /* 這一關棋盤邊長 */
    function gridFor(level) { return Math.round(kit.ramp(level, GRID_START, GRID_END, RAMP_LEVELS)); }  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */
    /* 這一關水桶數 */
    function bucketsFor(level) { return Math.round(kit.ramp(level, BUCKETS_START, BUCKETS_END, RAMP_LEVELS)); }  /* Math.round：四捨五入成整數 */
    /* 這一關限時（棋盤越大給越多時間） */
    function timeFor(level) { return kit.ramp(level, TIME_START, TIME_END, RAMP_LEVELS); }
    /* 樹要占幾格 */
    function fillFor(level) { return kit.ramp(level, FILL[0], FILL[1], RAMP_LEVELS); }
    function sizeFor(N, level) { return Math.round(N * N * fillFor(level == null ? 1 : level)); }
    /* 打亂後至少要轉幾次 */
    function minTapsFor(level) { return Math.round(kit.ramp(level, MIN_TAPS[0], MIN_TAPS[1], RAMP_LEVELS)); }

    /* 從答案反推題目：先隨機「長」出一棵水管樹（所以題目一定有解），回傳每格的開口與水桶位置；卡住就回傳 null。
       f ＝ 水龍頭所在的欄（上排第 f 格，預設 0＝左上角）。
       V1.25：長樹時「越遠離水龍頭的位置越容易被選中」（權重 (1＋離水龍頭的曼哈頓距離)^SPREAD_POW），
       所以樹會往整個棋盤延伸，不會只擠在水龍頭附近、讓另一邊空空的；尾端延長時「轉彎」的權重是直走的 TURN_BONUS 倍，路線更曲折。 */
    function makeTree(N, B, S, rand, f) {
        rand = rand || Math.random;
        f = f || 0;
        var fx = f % N, fy = Math.floor(f / N);         /* Math.floor：無條件捨去成整數 */
        /* cells：每格的開口（0＝空格） */
        var cells = []; for (var i = 0; i < N * N; i++) cells.push(0);
        cells[f] = N_;                                          /* 水龍頭那格：水從上面進來 */
        function free(i) {                                       /* 一格旁邊還空著的方向 */
            var x = i % N, y = Math.floor(i / N), out = [];
            DIRS.forEach(function (d) {                 /* forEach：對陣列的每個元素各做一次 */
                var nx = x + DX[d], ny = y + DY[d];
                if (nx >= 0 && ny >= 0 && nx < N && ny < N && cells[ny * N + nx] === 0) out.push({ d: d, j: ny * N + nx });
            });
            return out;
        }
        /* attach：把兩格接起來（兩邊各加上對應的開口 bit，|= 是「或」運算） */
        function attach(i, fr) { cells[i] |= fr.d; cells[fr.j] |= OPP[fr.d]; }
        function dist(j) { return Math.abs((j % N) - fx) + Math.abs(Math.floor(j / N) - fy); }  /* Math.abs：取絕對值（去掉負號） */
        /* 依權重隨機挑一個 */
        function pickW(list) {
            var tot = 0, k;
            for (k = 0; k < list.length; k++) tot += list[k].w;
            var r = rand() * tot;
            for (k = 0; k < list.length; k++) { r -= list[k].w; if (r <= 0) return list[k]; }
            return list[list.length - 1];
        }
        var f0 = kit.pick(free(f), rand); if (!f0) return null;  /* kit.pick(陣列, rand)：從陣列隨機挑一個元素 */
        attach(f, f0);
        /* 樹要長 S−2 次：其中 B−1 次是「分岔」（T 字管），其餘是「延長」 */
        var steps = S - 2, isBranch = [];
        for (var s = 0; s < steps; s++) isBranch.push(false);
        kit.shuffle(isBranch.map(function (_, k) { return k; }), rand).slice(0, B - 1).forEach(function (k) { isBranch[k] = true; });  /* kit.shuffle(陣列, rand)：把陣列隨機洗牌，回傳新陣列（不會動到原本的） */
        if (steps < B - 1) return null;
        for (var s2 = 0; s2 < steps; s2++) {
            var cand = [];
            for (var c = 0; c < N * N; c++) {
                if (cells[c] === 0) continue;
                var deg = bits(cells[c]);
                /* 分岔要挑「剛好有 2 個開口」的格子，延長要挑「只有 1 個開口」的尾端 */
                if (isBranch[s2] ? deg === 2 : (deg === 1 && c !== f)) {
                    free(c).forEach(function (fr) {
                        var w = Math.pow(1 + dist(fr.j), SPREAD_POW);
                        if (!isBranch[s2] && fr.d !== OPP[cells[c]]) w *= TURN_BONUS;        /* 尾端延長：轉彎比直走更容易被選 */
                        cand.push({ c: c, fr: fr, w: w });
                    });
                }
            }
            if (!cand.length) return null;
            var pc = pickW(cand);
            attach(pc.c, pc.fr);
        }
        /* leaves：樹的尾端（只有一個開口的格子）＝水桶位置 */
        var leaves = []; for (var q = 0; q < N * N; q++) if (q !== f && cells[q] && bits(cells[q]) === 1) leaves.push(q);
        return { cells: cells, leaves: leaves };
    }

    /* 通水：從水龍頭出發，用深度優先搜尋（stack 堆疊）沿著「兩邊開口互相對上」的路徑找出有水的格子，並找出漏水的開口 */
    /* 通水：回傳 { wet:[bool], leaks:[{i,d}], buckets 是否都有水由 solved 判斷 } */
    function flow(board, N, f) {
        f = f || 0;                                              /* 水龍頭在上排第 f 格（預設左上角） */
        var wet = board.map(function () { return false; }), leaks = [];  /* map：把陣列的每個元素轉換成別的東西，回傳新陣列 */
        /* 水龍頭那格沒有上方開口就完全不通水 */
        if (!(board[f] & N_)) return { wet: wet, leaks: leaks };
        /* stack 堆疊：後進先出，一直處理到沒有待處理的格子 */
        var stack = [f]; wet[f] = true;
        while (stack.length) {
            var i = stack.pop(), x = i % N, y = Math.floor(i / N);
            DIRS.forEach(function (d) {
                if (!(board[i] & d)) return;
                var nx = x + DX[d], ny = y + DY[d];
                if (nx < 0 || ny < 0 || nx >= N || ny >= N) return;
                var j = ny * N + nx;
                /* 相鄰格子的開口也對得上（OPP＝相反方向）才算通 */
                if ((board[j] & OPP[d]) && !wet[j]) { wet[j] = true; stack.push(j); }
            });
        }
        /* 有水的格子中，如果有開口朝向空格或沒對上的格子，就是漏水 */
        for (var k = 0; k < board.length; k++) {
            if (!wet[k]) continue;
            var kx = k % N, ky = Math.floor(k / N);
            DIRS.forEach(function (d) {
                if (!(board[k] & d)) return;
                if (k === f && d === N_) return;                /* 水龍頭的入口不算漏水 */
                var nx = kx + DX[d], ny = ky + DY[d];
                if (nx < 0 || ny < 0 || nx >= N || ny >= N || !(board[ny * N + nx] & OPP[d])) leaks.push({ i: k, d: d });
            });
        }
        return { wet: wet, leaks: leaks };
    }
    /* 解出來：沒有漏水，而且每個水桶都有水 */
    function solved(board, N, buckets, faucet) {
        var f = flow(board, N, faucet);
        return f.leaks.length === 0 && buckets.every(function (b) { return f.wet[b]; });  /* every：陣列裡「每一個」元素都符合條件才回傳 true */
    }
    /* 把一格轉成目標形狀至少要點幾下 */
    /* 把一格轉成目標形狀至少要點幾下 */
    function tapsFor(cur, goal) { for (var t = 0; t < 4; t++) { if (rotN(cur, t) === goal) return t; } return -1; }
    /* 連動閥兩格一起轉：回傳讓兩格同時正確最少要轉幾次（干擾水管 sol＝0，轉哪個方向都可以）；做不到回 −1 */
    function tapsPair(board, sol, a, b) {
        for (var t = 0; t < 4; t++) if ((!sol[a] || rotN(board[a], t) === sol[a]) && (!sol[b] || rotN(board[b], t) === sol[b])) return t;
        return -1;
    }
    /* 照答案轉完一共要點幾下（連動的一對只算一次；干擾水管不用轉） */
    function tapsToSolve(board, sol, links) {
        var s = 0, done = {};
        (links || []).forEach(function (l) { s += tapsPair(board, sol, l[0], l[1]); done[l[0]] = done[l[1]] = true; });
        for (var i = 0; i < board.length; i++) if (sol[i] && !done[i]) s += tapsFor(board[i], sol[i]);
        return s;
    }
    function decoyFor(level) { return kit.ramp(level, DECOY[0], DECOY[1], RAMP_LEVELS); }
    function linksFor(level) { return level < LINK_FROM ? 0 : Math.round(kit.ramp(level - LINK_FROM + 1, LINKS[0], LINKS[1], RAMP_LEVELS - LINK_FROM + 1)); }
    function slackFor(level) { return Math.round(kit.ramp(level, SLACK[0], SLACK[1], RAMP_LEVELS)); }
    var DECOY_SHAPES = [1 | 4, 1 | 4, 1 | 2, 1 | 2, 1 | 2, 1 | 2 | 4];     /* 直管、彎管、三通的比例 */

    /* 出一關：先長出一棵樹當答案，再把每格隨機旋轉打亂，打亂後不能已經是解答、至少要轉 MIN_TAPS 次 */
    function makeLevel(level, rand) {
        rand = rand || Math.random;
        var N = gridFor(level), B = bucketsFor(level), S = sizeFor(N, level), tree = null;
        /* 水龍頭的位置：上排隨機一格（每一關都不一樣） */
        var faucet = kit.randInt(0, N - 1, rand);       /* kit.randInt(最小, 最大, rand)：隨機整數（含最小與最大） */
        /* 最多嘗試 300 次長出樹 */
        for (var t = 0; t < 300 && !tree; t++) tree = makeTree(N, B, S, rand, faucet);
        if (!tree) throw new Error('pipes: cannot build a tree');
        var sol = tree.cells, need = minTapsFor(level), board, links, i;
        /* 干擾水管：沒被答案用到的格子也放水管，看不出哪些格子是正確路線 */
        var empty = []; for (i = 0; i < N * N; i++) if (!sol[i]) empty.push(i);
        var decoy = sol.map(function () { return 0; });
        kit.shuffle(empty, rand).slice(0, Math.round(empty.length * decoyFor(level))).forEach(function (c) { decoy[c] = kit.pick(DECOY_SHAPES, rand); });
        /* 連動閥：挑幾對「答案裡的格子」綁在一起（打亂時兩格轉一樣多次，所以一定解得開） */
        var tcells = []; for (i = 0; i < N * N; i++) if (sol[i] && bits(sol[i]) > 0) tcells.push(i);
        var picked = kit.shuffle(tcells, rand), nL = Math.min(linksFor(level), Math.floor(picked.length / 2));
        links = []; for (i = 0; i < nL; i++) links.push([picked[i * 2], picked[i * 2 + 1]]);
        /* 最多嘗試 200 次打亂 */
        for (var at = 0; at < 200; at++) {
            board = sol.map(function (m, k) { var piece = m || decoy[k]; return piece ? rotN(piece, Math.floor(rand() * 4)) : 0; });
            links.forEach(function (l) {                /* 連動的兩格：轉一樣多次 */
                var r = Math.floor(rand() * 4);
                board[l[0]] = rotN(sol[l[0]], r); board[l[1]] = rotN(sol[l[1]], r);
            });
            if (!solved(board, N, tree.leaves, faucet) && tapsToSolve(board, sol, links) >= need) break;
        }
        var par = tapsToSolve(board, sol, links);
        return { level: level, N: N, B: B, S: S, faucet: faucet, sol: sol, board: board, links: links, par: par, steps: par + slackFor(level), buckets: tree.leaves, time: timeFor(level) };
    }
    /* 依通過關數給評語 */
    function rating(n) {
        if (n >= 10) return '水管大師！';
        if (n >= 6) return '接得又快又準！';
        if (n >= 3) return '不錯喔！';
        return '再試一次，會更順！';
    }

    /* mount：遊戲進場點 */
    function mount(root, ctx) {
        var R = null;

        /* startAt：從第幾關開始（失敗後可從前 5 關繼續）*/
        /* round：開一局 */
        function round(startAt) {
            if (R) R.dispose();
            R = kit.round();
            var my = R;
            root.innerHTML = '';                        /* innerHTML = ''：把元素裡面的東西全部清掉 */

            /* level 目前關卡（先減 1，startLevel 會先加 1）；passed 已過幾關；L 這關資料；board 目前每格開口；state 目前階段；token 流水號；times 每關花的秒數 */
            var level = (startAt || 1) - 1, passed = level, L = null, board = null, state = 'idle', token = 0, times = [], t0 = 0, newRec = false, cd = null, left = 0;     /* cd：這一關的倒數（kit.countdown 的回傳物件）；left：剩幾步 */
            /* 建立畫面元素 */
            var T = kit.top(root, { steps: true, tip: ' ' });   /* 最上方的資訊區（「第 N 關」＋剩幾秒＋時間倒數橫條＋步數橫條＋說明文字，見 kit.top） */
            var field = h('div', { 'class': 'pipes-field' });
            [field].forEach(function (x) { root.appendChild(x); });  /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
            ctx.setMeta(Reaction.getBest(ID) != null ? '最佳 ' + Reaction.getBest(ID) + ' 關' : '');  /* Reaction.getBest／setBest：讀／寫這款遊戲的個人最佳紀錄（存在手機的 localStorage） */

            /* svg 與每格的元素 */
            var svg, cellEls = [];

            /* 畫整個棋盤（SVG）：水龍頭、每格的底板、4 個方向的管子、中心圓點、水桶、漏水的紅點 */
            function build() {
                field.innerHTML = ''; cellEls = [];
                var W = L.N * CELL, Ht = L.N * CELL + FAUCET_H;
                svg = kit.svg('svg', { 'class': 'pipes-svg', viewBox: '0 0 ' + W + ' ' + Ht, preserveAspectRatio: 'xMidYMid meet' }, field);  /* kit.svg(標籤, 屬性, 父元素)：建立 SVG 向量圖形元素（形狀、線條…），畫圖用，放大縮小不會糊 */
                /* 水龍頭（在左上角那格的上方）*/
                var fx = L.faucet * CELL + CELL / 2;              /* 水龍頭在上排第 faucet 欄（每關隨機） */
                kit.svg('line', { 'class': 'pipes-source', x1: fx, y1: FAUCET_H - 18, x2: fx, y2: FAUCET_H }, svg);
                kit.svg('rect', { 'class': 'pipes-faucet', x: fx - 34, y: 6, width: 68, height: 22, rx: 8 }, svg);
                kit.svg('rect', { 'class': 'pipes-faucet', x: fx - 12, y: 24, width: 24, height: FAUCET_H - 40, rx: 4 }, svg);
                var g = kit.svg('g', { transform: 'translate(0,' + FAUCET_H + ')' }, svg);
                for (var i = 0; i < L.N * L.N; i++) {
                    /* (function (i) {...})(i)：立即執行函式，讓每個格子的點擊事件記住自己的編號 */
                    (function (i) {
                        var x = (i % L.N) * CELL, y = Math.floor(i / L.N) * CELL;
                        var cg = kit.svg('g', { 'class': 'pipes-cell', transform: 'translate(' + x + ',' + y + ')' }, g);
                        kit.svg('rect', { 'class': 'pipes-tile' + (L.board[i] ? '' : ' pipes-tile--empty'), x: 2, y: 2, width: CELL - 4, height: CELL - 4, rx: 10 }, cg);
                        var lines = {}, leaks = {}, c = CELL / 2;
                        var ends = { 1: [c, 0], 2: [CELL, c], 4: [c, CELL], 8: [0, c] };
                        DIRS.forEach(function (d) { lines[d] = kit.svg('line', { 'class': 'pipes-pipe', x1: c, y1: c, x2: ends[d][0], y2: ends[d][1] }, cg); });
                        var hub = kit.svg('circle', { 'class': 'pipes-hub', cx: c, cy: c, r: 15 }, cg);
                        L.links.forEach(function (l, li) {                     /* 連動閥的記號：同一對同一個顏色與編號 */
                            if (l[0] !== i && l[1] !== i) return;
                            kit.svg('rect', { 'class': 'pipes-link pipes-link--' + li, x: 5, y: 5, width: CELL - 10, height: CELL - 10, rx: 9 }, cg);
                            kit.svg('circle', { 'class': 'pipes-linkdot pipes-linkdot--' + li, cx: 17, cy: 17, r: 12 }, cg);
                            kit.svg('text', { 'class': 'pipes-linkno', x: 17, y: 18 }, cg).textContent = String(li + 1);
                        });
                        if (!L.board[i]) hub.setAttribute('display', 'none');
                        var bucket = null;
                        if (L.buckets.indexOf(i) >= 0) bucket = kit.svg('circle', { 'class': 'pipes-bucket', cx: c, cy: c, r: 26 }, cg);  /* indexOf：找元素在陣列（或字串）裡的位置，找不到回傳 −1（所以 < 0 代表「不在裡面」） */
                        DIRS.forEach(function (d) { leaks[d] = kit.svg('circle', { 'class': 'pipes-leak', cx: ends[d][0] + (d === 2 ? -6 : d === 8 ? 6 : 0), cy: ends[d][1] + (d === 4 ? -6 : d === 1 ? 6 : 0), r: 8 }, cg); });
                        /* 點一格就轉一下 */
                        cg.addEventListener('pointerdown', function (e) { e.preventDefault(); turn(i); });  /* preventDefault：取消瀏覽器的預設動作（例如拖曳時的捲動、文字選取） */
                        cellEls[i] = { g: cg, lines: lines, leaks: leaks, bucket: bucket };
                    })(i);
                }
                paint();
            }

            /* 依目前的開口重畫：顯示有開口的管子、漏水的紅點、有水的格子變藍 */
            function paint() {
                var f = flow(board, L.N, L.faucet), leakSet = {};
                f.leaks.forEach(function (l) { leakSet[l.i + ':' + l.d] = true; });
                for (var i = 0; i < board.length; i++) {
                    var e = cellEls[i];
                    DIRS.forEach(function (d) {
                        e.lines[d].setAttribute('display', (board[i] & d) ? 'inline' : 'none');  /* setAttribute：設定元素的 HTML 屬性（例如 aria-label、data-xxx） */
                        e.leaks[d].setAttribute('display', leakSet[i + ':' + d] ? 'inline' : 'none');
                    });
                    e.g.setAttribute('class', 'pipes-cell' + (f.wet[i] ? ' pipes-cell--wet' : '') + (board[i] ? ' pipes-cell--pipe' : ''));
                }
                var full = L.buckets.filter(function (b) { return f.wet[b]; }).length;  /* filter：留下符合條件的元素，回傳新陣列 */
                T.setTip('水桶 ' + full + '／' + L.buckets.length + '　剩 ' + left + ' 步' + (f.leaks.length ? '　漏水 ' + f.leaks.length + ' 處' : ''));
                return f;
            }

            /* 開始一關 */
            function startLevel() {
                if (my.dead) return;
                level++;
                /* 產生這關 */
                L = makeLevel(level);
                board = L.board.slice();
                left = L.steps; T.steps.set(left, L.steps);
                var id = ++token;
                state = 'play';
                T.setHead('第 ' + level + ' 關');
                build();
                ctx.setMeta(kit.meta(['已過 ' + passed + ' 關', Reaction.getBest(ID) != null ? '最佳 ' + Reaction.getBest(ID) : '']));
                t0 = performance.now();                 /* performance.now()：高精度的時間（毫秒），計時用 */
                /* 主控台印出這關的實際資料（棋盤大小、水桶數、T 管數、至少要轉幾下、限時） */
                try { console.info('[接水管] 第 ' + level + ' 關：' + L.N + '×' + L.N + '、水桶 ' + L.B + '、T 管 ' + (L.B - 1) + '、水龍頭第 ' + (L.faucet + 1) + ' 欄、樹 ' + L.S + ' 格、至少要轉 ' + L.par + ' 下、限時 ' + L.time.toFixed(1) + ' 秒'); } catch (e) { }
                /* 倒數：kit.countdown 讓時間橫條由左向右增長，每個畫面更新一次「剩幾秒」（資訊區右上角） */
                cd = kit.countdown(my, T.time, L.time * 1000, function () { if (id === token && state === 'play') timeUp(); },
                    function (left) { T.setInfo('剩 ' + Math.max(0, Math.ceil(left / 1000)) + ' 秒'); });  /* Math.ceil：無條件進位成整數 */
            }

            /* 點一格：轉 90 度、重畫、檢查有沒有接通 */
            function turn(i) {
                if (state !== 'play' || !board[i]) return;
                board[i] = rot(board[i]);
                L.links.forEach(function (l) {                             /* 連動閥：另一格一起轉 */
                    var j = l[0] === i ? l[1] : l[1] === i ? l[0] : -1;
                    if (j >= 0) board[j] = rot(board[j]);
                });
                left--; T.steps.set(left);
                Sfx.play('click');
                var f = paint();
                /* 接通了 → 過關 */
                if (solved(board, L.N, L.buckets, L.faucet)) {
                    state = 'won'; token++;
                    passed = level; times.push((performance.now() - t0) / 1000);
                    if (cd) cd.stop(); T.time.clear();
                    if (Reaction.setBest(ID, passed, function (v, b) { return v > b; })) newRec = true;
                    T.setTip('通水了！'); T.setInfo('過關');
                    Sfx.play('win');
                    ctx.setMeta(kit.meta(['已過 ' + passed + ' 關', '最佳 ' + Reaction.getBest(ID)]));
                    kit.passCard(my, { level: passed, host: root, hold: NEXT_MS }, startLevel);
                } else if (left <= 0) timeUp('步數用完了');
                return f;
            }

            /* 時間到：把答案亮出來，稍後結算 */
            function timeUp(why) {
                state = 'over'; token++;
                if (cd) cd.stop();                      /* 時間橫條停在整條紅色 */
                T.setInfo(why || '時間到');
                /* 顯示答案（樹的原始形狀） */
                board = board.map(function (m, i) { return L.sol[i] || m; });     /* 亮出答案（干擾水管維持原樣） */
                paint();
                T.setTip('答案是這樣接');
                Sfx.play('bad');
                kit.timedOut();          /* 時間到：成績不好時舞獅用昏倒的臉（見 kit.lionMood） */
                my.after(kit.endWait(ANSWER_MS), function () {
                    var avg = times.length ? times.reduce(function (a, b) { return a + b; }, 0) / times.length : null;  /* reduce：把陣列的元素一個一個累積成一個值（例如加總） */
                    /* kit.resumeFrom：失敗後可從前 5 關繼續 */
                    var back = kit.resumeFrom(level);
                    kit.result(root, {                  /* kit.result：顯示結算卡片（成績、評語、再玩一次…），並自動記最佳紀錄、送世界排行榜 */
                        score: passed,        /* 世界排行榜成績（跟 setBest 存的同一個數字） */
                        num: passed + ' 關', label: rating(passed),
                        lines: ['第 ' + level + ' 關（' + L.N + '×' + L.N + '、' + L.B + ' 個水桶）' + (why || '時間到') + '，沒接完'].concat(avg != null ? ['過關平均 ' + Leaderboard.fake4(avg).toFixed(4) + ' 秒'] : []),
                        isNew: newRec && passed > 0, sfx: passed >= 3 ? 'win' : 'fail', onAgain: function () { round(1); },
                        resume: { level: back, run: function () { round(back); } }
                    });
                });
            }

            /* G.debug：測試用後門，solve() 可以照答案一格一格轉到位 */
            /* 照答案解開要依序點哪些格子（給測試用） */
            function plan() {
                var out = [], done = {}, i, t, k;
                L.links.forEach(function (l) { k = tapsPair(board, L.sol, l[0], l[1]); for (t = 0; t < k; t++) out.push(l[0]); done[l[0]] = done[l[1]] = true; });
                for (i = 0; i < board.length; i++) if (L.sol[i] && !done[i]) { k = tapsFor(board[i], L.sol[i]); for (t = 0; t < k; t++) out.push(i); }
                return out;
            }
            G.debug = {
                state: function () { return { level: level, passed: passed, state: state, N: L && L.N, B: L && L.B, faucet: L && L.faucet, board: board && board.slice(), sol: L && L.sol.slice(), links: L && L.links.map(function (l) { return l.slice(); }), left: left, steps: L && L.steps, buckets: L && L.buckets.slice(), time: L && L.time }; },
                turn: turn,
                timeUp: function () { if (state === 'play') timeUp(); },
                /* 照答案把每一格轉到位（用 turn，所以會真的觸發判定）*/
                solve: function () { plan().forEach(function (i) { turn(i); }); },
                solveAllButOne: function () { var q = plan(); var last = q.pop(); q.forEach(function (i) { turn(i); }); return last; }
            };
            /* 開場等 400 毫秒再開始第一關 */
            my.after(400, startLevel);
        }

        /* V1.34.0：從「個人最佳關卡 − 5」開始（沒玩過就是第 1 關），見 kit.enter（reaction_kit.js） */


        kit.enter(ID, round);
    }

    /* 遊戲身分證 */
    var G = {
        id: ID,
        name: '接水管',
        rule: '點一格水管，它就轉一下。把上方水龍頭流出來的水（水龍頭的位置每一關都不一樣），**接到每一個水桶**，而且管子不能漏水（紅點就是漏水的地方）。盤面上有些水管是**用不到的干擾管**，有**同號框的兩格是連動閥**（轉一格，另一格跟著轉），而且**轉的步數有限**，要先想好路線再動手。後面的棋盤更大、水桶更多、路線更複雜。每一關也有時間限制，看你能接幾關！',
        mount: mount,
        /* 世界排行榜的成績規格 */
        score: SCORE,
        /* test 匯出純函式給 Node 自動測試 */
        test: { rot: rot, rotN: rotN, bits: bits, gridFor: gridFor, bucketsFor: bucketsFor, timeFor: timeFor, sizeFor: sizeFor, fillFor: fillFor, minTapsFor: minTapsFor, makeTree: makeTree, flow: flow, solved: solved, tapsFor: tapsFor, tapsPair: tapsPair, tapsToSolve: tapsToSolve, decoyFor: decoyFor, linksFor: linksFor, slackFor: slackFor, LINK_FROM: LINK_FROM, LINKS: LINKS, SLACK: SLACK, DECOY: DECOY, makeLevel: makeLevel, rating: rating, N_: N_, E_: E_, S_: S_, W_: W_, RAMP_LEVELS: RAMP_LEVELS, MIN_TAPS: MIN_TAPS, FILL: FILL, GRID_START: GRID_START, GRID_END: GRID_END, BUCKETS_START: BUCKETS_START, BUCKETS_END: BUCKETS_END, TIME_START: TIME_START, TIME_END: TIME_END }
    };
    /* 登記到遊戲清單 */
    Reaction.register(G);
})();
