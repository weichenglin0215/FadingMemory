/* ═══════════════════════════════════════════════════════════════════
   reaction_takuzu.js — 秒反應・黑白不連三（深思篇 427「黑白不連三」，Takuzu／Binairo）
   樣式：css/games/reaction_takuzu.css（class 一律以「takuzu-」開頭）
   ───────────────────────────────────────────────────────────────────
   · 玩法：每一格塗黑或白。**同色不能連續三格（橫的、直的都一樣）；每一排、每一列黑白一樣多。**題目給的格子不能改。
     下面選「黑／白／清除」，再點格子。每題限時（4×4 90 秒、6×6 240 秒、8×8 600 秒，很寬裕），時間到還沒解開就失敗結算。
   · 規則比較難懂，所以：**放下去違反規則的那一刻，會彈出這一步的規則說明（附圖：把這一排／列畫出來，違規的格子圈紅）**，
     這一步不算數、可以馬上重放。放錯但沒有「當場違規」的（例如放了錯的顏色，之後才發現卡死），不會被打斷，可以用「清除」改。
   · 沒有失敗：全部填滿而且符合規則（答案唯一）就過關，換下一題；按左上角「返回」結束，成績＝解開幾題。
   · 難度：4×4（第 1～4 關）→ 6×6（第 5～14 關）→ 8×8（第 15 關起），第 RAMP_LEVELS（30）關起難度到頂。
   · 「基本三招」＝連兩個同色 → 兩側必反色；同色夾一個空格 → 中間必反色；某色用到一半 → 這一排剩下全是另一色。
     「整排推理」＝把這一排（列）所有合法的排法（不連三、黑白各半）列出來，跟盤面對得上的每一種排法都同色的格子就能確定。
   · 第 1～EASY_UNTIL（5）關是入門題：只靠基本三招就解得完（提示數 4×4：8→6、第 5 關 6×6：18 個）。
   · V1.59 玩家意見（太簡單：看到兩個相連、夾一格就知道答案）：第 6 關起改出困難題——
       ① 開局「基本三招一步都動不了」：題目裡沒有兩個同色相連、沒有同色夾一個空格、也沒有哪一排某色已經用完；
       ② 解題途中至少要靠整排推理好幾次（HARD：6×6 從 1 次到 3 次、8×8 從 3 次到 6 次；hardFor）；
       ③ 整盤仍然只靠「基本三招＋整排推理」就解得完（不用猜、答案唯一）。
     做法（makeHard）：先造一個合法滿盤，從空盤一格一格「加」提示（加了會讓基本三招有得下的就不加），加到解得開，再把多餘的提示拿掉。
     這樣試一次的成功率只有百分之幾，但一次不到 1 毫秒，多試幾百次就有，再挑「整排推理次數」最接近目標的那一題。
   · 提示（只有前 HINT_LEVELS＝3 關有，每關 HINTS 次）：**直接把一格正確的黑或白放到棋盤上**（挑現在推得出來的那一格）；
     如果你之前放錯的格子跟它衝突（會變成違規的盤面），那些錯的格子會一併清掉。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    /* 新手導讀：整個檔案包在 (function () { ... })(); 裡（叫「立即執行函式」），裡面的變數都是這個檔案私有的，不會跟別的遊戲檔案的同名變數打架。
       檔案由上往下大致分成：① 參數區（標題寫著可以自己調整的參數：難度、秒數、文字大多在這）；② 純函式（只做計算、不碰畫面：出題、判斷對錯，單元測試直接測它們）；③ 畫面（mount 是進場、setup 是每一關開始時呼叫，負責把畫面建出來並處理點擊）。
       最後的 Reaction.register(G) 把這款遊戲「登記」給選單（沒有這行，選單就看不到它）。'use strict' 是嚴格模式：打錯變數名稱會直接報錯，而不是默默建立新變數。
       這款遊戲的代號是 'takuzu'：選單、成績、存檔都靠它；樣式在 css/games/reaction_takuzu.css，裡面的 class 名稱一律以 takuzu- 開頭。 */
    'use strict';

    var ID = 'takuzu';                                  /* 這款遊戲的代號：選單、成績、存檔、CSS class 前綴都用它 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 90 };  /* 成績規格：better（max＝越大越好、min＝越小越好）、decimals 小數位數、format 顯示格式、label 名稱、min／max 合理範圍（超出範圍的成績不會送排行榜） */
    var h = UI.h, kit = Reaction.kit;                   /* h：建立網頁元素的小工具；kit：闖關遊戲共用工具箱 */

    /* ═══ 可以自己調的參數 ═══ */
    var RAMP_LEVELS = 30;                       /* 第幾關起難度到頂（之後維持最難） */
    var STAGES = [                              /* 盤面大小的階段：n＝邊長、to＝這個階段的最後一關（最後一個階段一路到底） */
        //{ n: 4, to: 4 }, { n: 6, to: 15 }, { n: 8, to: 999 }, { n: 10, to: 999 }
        { n: 4, to: 4 }, { n: 6, to: 15 }, { n: 8, to: 999 } //10*10容易出不了有難度的題目
    ];
    var EASY_UNTIL = 3;                         /* 第幾關（含）以前是入門題（只靠基本三招就解得完）；之後出困難題 */
    var GIVENS = { 4: [6, 3], 6: [18, 6], 8: [48, 9] };    /* 入門題的提示數（已經填好的格子）：這個盤面大小在入門關卡裡的第 1 關 → 最後一關 */
    var SLACK = 3;                              /* 入門題：提示數離目標不超過這麼多就收題，否則多試幾次、用最接近的 */
    var HARD = { 4: [1, 1], 6: [1, 3], 8: [1, 4] };  /* 困難題「至少要靠幾次整排推理」：6×6 從第 6 關 → 第 14 關；8×8 從第 15 關 → 第 RAMP_LEVELS 關 */
    var HARD_OVER = 2;                          /* 整排推理次數落在「目標～目標＋HARD_OVER」就收題（太多次會難過頭） */
    var HARD_ENOUGH = 700, HARD_TRIES = 6000;   /* 試超過 HARD_ENOUGH 次而且手上已經有題目，就用最接近的那一題；最多試 HARD_TRIES 次 */
    var HINTS = 3;                              /* 每一題可以用幾次提示（0＝關掉提示鈕） */
    var HINT_LEVELS = 5;                        /* 只有前幾關有提示按鈕（V1.59 玩家指定：前三關） */
    var TIME_S = { 4: 180, 6: 450, 8: 900, 10: 1800 };     /* 每一題的時間限制（秒，依盤面邊長，給得很寬裕）：時間到還沒解開就失敗 */
    var MAX_LEVEL = 90;                             /* 最後一關：過了第 90 關就算全破（也是成績的上限） */
    var PASS_DELAY_MS = 1300;                   /* 解開之後停多久才換下一題 */
    var CELL_MAX = 92;                          /* 每格邊長最大值（px，4×4 不要大到不像棋盤） */
    var BLACK = 1, WHITE = 2;                       /* BLACK：黑色格子代號 1；WHITE：白色格子代號 2（0 表示還沒填） */

    /* ═══ 純函式（也給 Node 測試用）═══ */
    /* 這一關屬於哪個階段：回傳 { n 盤面邊長, from 階段第一關, to 階段最後一關, idx 在這個階段裡是第幾關 } */
    function stageOf(level) {
        level = Math.max(1, level);
        var from = 1;
        for (var i = 0; i < STAGES.length; i++) {
            if (level <= STAGES[i].to || i === STAGES.length - 1) return { n: STAGES[i].n, from: from, to: STAGES[i].to, idx: level - from + 1 };
            from = STAGES[i].to + 1;
        }
    }
    function isHard(level) { return level > EASY_UNTIL; }
    /* 入門題要留幾個提示數：這個盤面大小在入門關卡裡的第 1 關 → 最後一關線性變少 */
    function givensFor(level) {
        var s = stageOf(level), r = GIVENS[s.n], len = Math.min(s.to, EASY_UNTIL) - s.from + 1;
        return Math.round(kit.ramp(s.idx, r[0], r[1], len));  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */
    }
    /* 困難題至少要靠幾次整排推理：每個盤面大小從它的第一個困難關線性增加到階段最後一關（最後一個階段是第 RAMP_LEVELS 關）。入門題回傳 0 */
    function hardFor(level) {
        if (!isHard(level)) return 0;
        var s = stageOf(level), r = HARD[s.n], first = Math.max(s.from, EASY_UNTIL + 1), last = Math.min(s.to, RAMP_LEVELS);
        return Math.round(kit.ramp(level - first + 1, r[0], r[1], last - first + 1));
    }
    /* 顏色代號換成文字：1＝黑、其他＝白（說明文字用） */
    function nameOf(c) { return c === BLACK ? '黑' : '白'; }

    /* 在 (r, c) 放 color 會不會違規？回傳 null（沒違規）或 { type: 'triple'|'count', dir: 'row'|'col', index, cells（違規的格子）, color }
       三連優先於「數量超過」。grid 不會被改動。 */
    /* 檢查「在第 i 格放 color」會不會違規，不會真的放下去（grid 不會被改）。
       這個函式特別有意思：它不是檢查整盤，而是只看「這一格會造成的問題」，所以玩家按下去時能立刻說明是哪一排哪幾格出問題。 */
    function violationAt(grid, n, i, color) {
        var r = Math.floor(i / n), c = i % n, half = n / 2, k, s;  /* Math.floor：無條件捨去成整數 */
        /* 小工具：取 (rr, cc) 這格的顏色，但「正在檢查的那一格」要當成已經放了 color */
        function at(rr, cc) { return rr * n + cc === i ? color : grid[rr * n + cc]; }
        /* 橫向檢查三連：包含這一格的三格窗口最多三個（起點 s 從 c−2 到 c），三格都是同色就違規 */
        for (s = c - 2; s <= c; s++) {
            if (s < 0 || s + 2 >= n) continue;
            if (at(r, s) === color && at(r, s + 1) === color && at(r, s + 2) === color) return { type: 'triple', dir: 'row', index: r, color: color, cells: [r * n + s, r * n + s + 1, r * n + s + 2] };
        }
        /* 直向檢查三連：做法同上，只是方向換成由上往下 */
        for (s = r - 2; s <= r; s++) {
            if (s < 0 || s + 2 >= n) continue;
            if (at(s, c) === color && at(s + 1, c) === color && at(s + 2, c) === color) return { type: 'triple', dir: 'col', index: c, color: color, cells: [s * n + c, (s + 1) * n + c, (s + 2) * n + c] };
        }
        var rowCells = [], colCells = [];               /* 再檢查「數量」：這一排／這一列這個顏色的格子不能超過一半（n/2） */
        for (k = 0; k < n; k++) { if (at(r, k) === color) rowCells.push(r * n + k); if (at(k, c) === color) colCells.push(k * n + c); }
        if (rowCells.length > half) return { type: 'count', dir: 'row', index: r, color: color, cells: rowCells };
        if (colCells.length > half) return { type: 'count', dir: 'col', index: c, color: color, cells: colCells };
        return null;
    }
    /* 整盤合不合規則（沒有三連、每排每列黑白一樣多；空格不算）。回傳違規清單 */
    /* 整盤檢查：回傳所有違規（有三連、或某排某列某色超過一半）。填滿後用它確認有沒有錯 */
    function findViolations(grid, n) {
        var out = [], r, c, k;
        for (r = 0; r < n; r++) for (c = 0; c < n; c++) {
            var v = grid[r * n + c];
            if (!v) continue;
            if (c + 2 < n && grid[r * n + c + 1] === v && grid[r * n + c + 2] === v) out.push({ type: 'triple', dir: 'row', index: r });
            if (r + 2 < n && grid[(r + 1) * n + c] === v && grid[(r + 2) * n + c] === v) out.push({ type: 'triple', dir: 'col', index: c });
        }
        for (r = 0; r < n; r++) {
            var cr = [0, 0, 0], cc = [0, 0, 0];
            for (k = 0; k < n; k++) { cr[grid[r * n + k]]++; cc[grid[k * n + r]]++; }
            if (cr[BLACK] > n / 2 || cr[WHITE] > n / 2) out.push({ type: 'count', dir: 'row', index: r });
            if (cc[BLACK] > n / 2 || cc[WHITE] > n / 2) out.push({ type: 'count', dir: 'col', index: r });
        }
        return out;
    }
    /* 完成了嗎：每格都有顏色、而且沒有任何違規 */
    function isComplete(grid, n) { for (var i = 0; i < grid.length; i++) if (!grid[i]) return false; return findViolations(grid, n).length === 0; }

    /* 推理器：只用三招——
         ① 連兩個同色 → 兩側必是另一色；② 夾住（同色—空—同色）→ 中間必是另一色；③ 某色已經用到一半 → 這一排／列剩下的空格全是另一色。
       反覆做到推不動。回傳 { grid, order（依序推出的格子）, solved, dead（推出矛盾） } */
    /* 推理器（不猜、只用規則一步一步推）：一直套用三招，直到推不動為止。出題用它確認「題目不用猜就解得出來」 */
    function propagate(start, n) {
        var g = start.slice(), order = [], dead = false, half = n / 2, changed = true;  /* slice()：複製一份陣列（之後改複本，不會動到原本的資料） */
        /* 把第 i 格設成 v（只能設空格；已經是別的顏色就代表矛盾 dead）；有設成功就記入 order、並標記「有進展」 */
        function setc(i, v) { if (g[i] === 0) { g[i] = v; order.push(i); changed = true; } else if (g[i] !== v) dead = true; }
        /* 對一條線（一排或一列，idxs 是這條線的格子編號）套用三招：連兩個同色→兩邊填另一色；同色夾一格→中間填另一色；某色已用到一半→其餘空格全填另一色 */
        function line(idxs) {
            var k, a = idxs.map(function (i) { return g[i]; });  /* map：把陣列的每個元素轉換成別的東西，回傳新陣列 */
            for (k = 0; k + 1 < n; k++) if (a[k] && a[k] === a[k + 1]) {
                var o = 3 - a[k];
                if (k - 1 >= 0 && !g[idxs[k - 1]]) setc(idxs[k - 1], o);
                if (k + 2 < n && !g[idxs[k + 2]]) setc(idxs[k + 2], o);
            }
            for (k = 0; k + 2 < n; k++) if (a[k] && a[k] === a[k + 2] && !g[idxs[k + 1]]) setc(idxs[k + 1], 3 - a[k]);
            var cnt = [0, 0, 0];
            idxs.forEach(function (i) { cnt[g[i]]++; });  /* forEach：對陣列的每個元素各做一次 */
            [BLACK, WHITE].forEach(function (col) {
                if (cnt[col] > half) dead = true;
                if (cnt[col] === half) idxs.forEach(function (i) { if (!g[i]) setc(i, 3 - col); });
            });
        }
        var lines = [], r, c;                           /* 把所有的排與列都列成「格子編號清單」，之後逐條套用 line */
        for (r = 0; r < n; r++) { var rr = [], cc = []; for (c = 0; c < n; c++) { rr.push(r * n + c); cc.push(c * n + r); } lines.push(rr, cc); }
        var guard = 0;
        while (changed && !dead && guard++ < 200) { changed = false; lines.forEach(line); }  /* 一直重複套用，直到整盤都沒有新進展（changed 為 false）；guard 防止意外無限迴圈 */
        if (!dead && findViolations(g, n).length) dead = true;
        return { grid: g, order: order, solved: !dead && g.every(function (v) { return v > 0; }), dead: dead };  /* every：陣列裡「每一個」元素都符合條件才回傳 true */
    }
    /* 造一個合法的滿盤：一格一格亂數放顏色，違規就換色，兩色都不行就退回上一格 */
    /* 造一個合法的完整盤面：一格一格隨機放顏色，違規就換另一色，兩色都不行就退回上一格重來（這種「試、錯、退」叫回溯） */
    function randomSolution(n, rand) {
        var g = new Array(n * n).fill(0), i = 0, tried = new Array(n * n).fill(0), guard = 0;  /* new Array(n).fill(v)：建立長度 n、每一格都是 v 的陣列 */
        var first = new Array(n * n).fill(0);
        while (i < n * n && guard++ < 100000) {
            if (i < 0) return randomSolution(n, rand);
            if (!first[i]) first[i] = rand() < 0.5 ? BLACK : WHITE;
            var placed = false;
            while (tried[i] < 2) {
                var col = tried[i] === 0 ? first[i] : 3 - first[i];
                tried[i]++;
                g[i] = 0;
                if (!violationAt(g, n, i, col)) { g[i] = col; placed = true; break; }
            }
            if (placed) i++; else { g[i] = 0; tried[i] = 0; first[i] = 0; i--; }
        }
        return g;
    }
    /* ═══ 整排推理（困難題用）═══ */
    var lineCache = {};
    /* 邊長 n 的一排所有合法排法（不連三、黑白各半）。n 最大 8，只有幾十種，算一次就記起來 */
    function lineSolutions(n) {
        if (lineCache[n]) return lineCache[n];
        var out = [];
        for (var m = 0; m < (1 << n); m++) {            /* 用 n 個 bit 列舉所有黑白組合：第 k 個 bit 是 1 就是黑 */
            var a = [], blacks = 0, ok = true;
            for (var k = 0; k < n; k++) { var v = (m >> k) & 1 ? BLACK : WHITE; a.push(v); if (v === BLACK) blacks++; if (k >= 2 && a[k - 1] === v && a[k - 2] === v) ok = false; }
            if (ok && blacks === n / 2) out.push(a);
        }
        return (lineCache[n] = out);
    }
    /* 所有的排與列（格子編號清單），依邊長快取 */
    var unitCache = {};
    function unitsOf(n) {
        if (unitCache[n]) return unitCache[n];
        var out = [];
        for (var r = 0; r < n; r++) { var rr = [], cc = []; for (var c = 0; c < n; c++) { rr.push(r * n + c); cc.push(c * n + r); } out.push(rr, cc); }
        return (unitCache[n] = out);
    }
    /* 對一排做整排推理：跟盤面對得上的所有排法裡，每一種都同色的空格。回傳 [[格子, 顏色], …] */
    function lineForced(grid, n, ids) {
        var cand = lineSolutions(n).filter(function (a) { for (var k = 0; k < n; k++) if (grid[ids[k]] && grid[ids[k]] !== a[k]) return false; return true; });
        var out = [];
        if (!cand.length) return out;
        for (var k = 0; k < n; k++) {
            if (grid[ids[k]]) continue;
            var same = true;
            for (var j = 1; j < cand.length && same; j++) if (cand[j][k] !== cand[0][k]) same = false;
            if (same) out.push([ids[k], cand[0][k]]);
        }
        return out;
    }
    /* 完整推理器：先用基本三招推到底；推不動才做一次整排推理（挑能確定最多格的那一排），再回到基本三招。
       回傳 { grid, order（依序推出的格子）, solved, dead, hard（用了幾次整排推理） } */
    function solveFull(start, n) {
        var g = start.slice(), order = [], hard = 0;
        for (var guard = 0; guard < 200; guard++) {
            var r = propagate(g, n);
            g = r.grid; order = order.concat(r.order);
            if (r.dead) return { grid: g, order: order, solved: false, dead: true, hard: hard };
            if (r.solved) return { grid: g, order: order, solved: true, dead: false, hard: hard };
            var best = null, units = unitsOf(n);
            for (var u = 0; u < units.length; u++) { var f = lineForced(g, n, units[u]); if (f.length && (!best || f.length > best.length)) best = f; }
            if (!best) break;
            best.forEach(function (p) { g[p[0]] = p[1]; order.push(p[0]); });
            hard++;
        }
        return { grid: g, order: order, solved: false, dead: false, hard: hard };
    }
    /* ── 出題時用的快速版「解得開嗎」──
       把一排的盤面記成兩個整數：哪幾格是黑（bm）、哪幾格是白（wm），第 k 個 bit 代表第 k 格。同一種 (bm, wm) 能多推出哪些格子只算一次、記起來查表。
       「整排推理」本來就包含基本三招，所以只用它一直推到推不動，能不能解完的結果跟 solveFull 一樣，只是快很多倍（出一題要檢查幾千幾萬次）。 */
    var maskCache = {}, tableCache = {};
    function lineAdd(n, bm, wm) {                       /* 回傳 [多推出的黑 bit, 多推出的白 bit] */
        var table = tableCache[n] || (tableCache[n] = {}), key = bm | (wm << 8);
        if (table[key]) return table[key];
        var masks = maskCache[n] || (maskCache[n] = lineSolutions(n).map(function (a) { return a.reduce(function (m, v, k) { return v === BLACK ? m | (1 << k) : m; }, 0); }));
        var full = (1 << n) - 1, all = full, any = 0, hit = false;
        for (var i = 0; i < masks.length; i++) { var m = masks[i]; if ((m & bm) === bm && (m & wm) === 0) { all &= m; any |= m; hit = true; } }
        return (table[key] = hit ? [all & ~bm, full & ~any & ~wm] : [0, 0]);
    }
    function fastSolvable(grid, n) {
        var B1 = [], W1 = [], r, c, k;                  /* 索引 0～n−1 是橫排、n～2n−1 是直列 */
        for (k = 0; k < 2 * n; k++) { B1[k] = 0; W1[k] = 0; }
        function put(rr, cc, black) { var A = black ? B1 : W1; A[rr] |= 1 << cc; A[n + cc] |= 1 << rr; }
        for (r = 0; r < n; r++) for (c = 0; c < n; c++) if (grid[r * n + c]) put(r, c, grid[r * n + c] === BLACK);
        for (var changed = true; changed;) {
            changed = false;
            for (k = 0; k < 2 * n; k++) {
                var add = lineAdd(n, B1[k], W1[k]);
                if (!add[0] && !add[1]) continue;
                for (var j = 0; j < n; j++) {
                    var bit = 1 << j;
                    if ((add[0] | add[1]) & bit) put(k < n ? k : j, k < n ? j : k - n, (add[0] & bit) !== 0);
                }
                changed = true;
            }
        }
        for (r = 0; r < n; r++) if ((B1[r] | W1[r]) !== (1 << n) - 1) return false;
        return true;
    }
    /* 一眼就看得出答案的圖形：兩個同色相連（兩側必反色）、同色夾一個空格（中間必反色） */
    function hasPattern(grid, n) {
        return unitsOf(n).some(function (ids) {
            for (var k = 0; k + 1 < n; k++) if (grid[ids[k]] && grid[ids[k]] === grid[ids[k + 1]]) return true;
            for (var j = 0; j + 2 < n; j++) if (grid[ids[j]] && grid[ids[j]] === grid[ids[j + 2]] && !grid[ids[j + 1]]) return true;
            return false;
        });
    }
    /* 開局是不是「基本三招直接有得下」（困難題不允許）：有上面那兩種圖形，或有某一排某色已經用完 */
    function easyOpening(grid, n) {
        if (hasPattern(grid, n)) return true;
        return unitsOf(n).some(function (ids) {
            var cnt = [0, 0, 0];
            ids.forEach(function (i) { cnt[grid[i]]++; });
            return cnt[0] > 0 && (cnt[BLACK] >= n / 2 || cnt[WHITE] >= n / 2);
        });
    }
    /* 試出一次困難題（成功率只有百分之幾，失敗回傳 null）：從空盤一格一格加提示，加到解得開，再拿掉多餘的 */
    function makeHard(n, rand) {
        var sol = randomSolution(n, rand), g = new Array(n * n).fill(0), done = false;
        var idx = Array.apply(null, Array(n * n)).map(function (_, i) { return i; });
        for (var pass = 0; pass < 3 && !done; pass++) {
            var order = kit.shuffle(idx, rand);
            for (var k = 0; k < order.length && !done; k++) {
                var i = order[k];
                if (g[i]) continue;
                g[i] = sol[i];
                if (easyOpening(g, n)) { g[i] = 0; continue; }   /* 加了會讓開局有一眼看得出來的地方：不加 */
                if (fastSolvable(g, n)) done = true;
            }
        }
        if (!done) return null;
        kit.shuffle(idx, rand).forEach(function (i) {       /* 把拿掉也沒差的提示拿掉（拿掉中間那一格可能讓兩邊變成「同色夾空格」，也要擋） */
            if (!g[i]) return;
            var save = g[i]; g[i] = 0;
            if (easyOpening(g, n) || !fastSolvable(g, n)) g[i] = save;
        });
        return { n: n, solution: sol, givens: g, count: g.filter(function (v) { return v; }).length, hard: solveFull(g, n).hard };
    }

    /* 出一題：入門題回傳 { n, solution, givens, count, want, hard: 0 }；困難題 want／hard 是「整排推理次數」的目標與實際值 */
    function makePuzzle(level, rand) {
        rand = rand || Math.random;                     /* 沒有傳亂數函式就用 Math.random（測試時可以傳固定的亂數，結果才能重現） */
        var n = stageOf(level).n;
        if (!isHard(level)) return makeEasy(level, rand);
        var need = hardFor(level), best = null, bestScore = 1e9;
        for (var t = 0; t < HARD_TRIES; t++) {
            var p = makeHard(n, rand);
            if (p) {
                p.want = need;
                if (p.hard >= need && p.hard <= need + HARD_OVER) return p;
                var score = p.hard > need ? p.hard - need : (need - p.hard) * 3;   /* 太簡單比太難扣分重 */
                if (score < bestScore) { best = p; bestScore = score; }
            }
            if (best && t >= HARD_ENOUGH) break;
        }
        return best || makeEasy(level, rand);           /* 保底（實測不會發生）：出一題入門題 */
    }
    /* 入門題：先造完整盤面，再一格一格挖洞，每挖一格就用 propagate 確認「還解得完」（答案唯一、免猜），挖到提示數接近目標為止 */
    function makeEasy(level, rand) {
        var st = stageOf(level), n = st.n, want = GIVENS[n] ? givensFor(level) : Math.round(n * n / 2), best = null;
        for (var tr = 0; tr < 25; tr++) {
            var sol = randomSolution(n, rand), givens = sol.slice(), count = n * n;
            var order = kit.shuffle(Array.apply(null, Array(n * n)).map(function (_, i) { return i; }), rand);  /* kit.shuffle(陣列, rand)：把陣列隨機洗牌，回傳新陣列（不會動到原本的） */
            for (var k = 0; k < order.length && count > want; k++) {
                var c = order[k], save = givens[c];
                givens[c] = 0;
                if (propagate(givens, n).solved) count--; else givens[c] = save;
            }
            var pz = { n: n, solution: sol, givens: givens, count: count, want: want, hard: 0 };
            if (count <= want + SLACK) return pz;       /* 提示數離目標不超過 SLACK 就收題；否則多試幾次，最後用最接近的 */
            if (!best || count < best.count) best = pz;
        }
        return best;
    }
    /* 提示要放哪一格：把玩家填對的格子當已知，再往下推理，回傳「現在能確定、玩家還沒填對」的第一格；推不出來就給第一個沒填對的 */
    function hintCell(pz, player) {
        var base = pz.givens.slice(), i, n = pz.n;
        for (i = 0; i < base.length; i++) if (!base[i] && player[i] === pz.solution[i]) base[i] = player[i];
        var r = solveFull(base, n);
        for (i = 0; i < r.order.length; i++) if (player[r.order[i]] !== pz.solution[r.order[i]]) return r.order[i];
        for (i = 0; i < base.length; i++) if (player[i] !== pz.solution[i]) return i;
        return -1;
    }
    /* 提示放上正確顏色之後，如果盤面出現違規（一定是玩家之前放錯的格子造成的），把違規那幾排裡放錯的格子清掉。
       直接改 grid，回傳清掉幾格 */
    function clearWrong(pz, grid) {
        var n = pz.n, removed = 0;
        for (var guard = 0; guard < n * n; guard++) {
            var vs = findViolations(grid, n);
            if (!vs.length) break;
            var ids = unitsOf(n)[vs[0].index * 2 + (vs[0].dir === 'row' ? 0 : 1)];
            var before = removed;
            ids.forEach(function (i) { if (grid[i] && !pz.givens[i] && grid[i] !== pz.solution[i]) { grid[i] = 0; removed++; } });
            if (removed === before) break;
        }
        return removed;
    }
    /* 結算畫面的評語（依解開題數） */
    function rating(n) {
        if (n >= 25) return '黑白大師！';
        if (n >= 12) return '推理很穩！';
        if (n >= 5) return '越來越有感覺了！';
        return '先記住：連兩個同色，兩邊就是另一色！';
    }

    /* ═══ 畫面 ═══ */
    /* 遊戲進場：交給共用骨架 kit.run 處理闖關流程。leaveSettle: true 代表「沒有失敗」的自由解題——按返回會先結算（顯示成績）再離開 */
    function mount(root, ctx) {
        kit.run(root, ctx, {
            id: ID, G: G, maxLevel: MAX_LEVEL, goodAt: 5, leaveSettle: true,
            head: function (level) { return '第 ' + level + ' 關'; },
            info: function (S) { return '已解 ' + S.cleared + ' 關'; },
            numText: function (v) { return v + ' 關'; },
            rating: rating,
            lines: function (S) { return ['解開 ' + S.cleared + ' 關']; },
            setup: setup
        });
    }

    /* 每一關開始時呼叫：出題、建立盤面與按鈕。api 是共用骨架給的工具（api.stage 畫面容器、api.pass 過關、api.my 計時器管理…） */
    function setup(api) {
        var stage = api.stage, level = api.level;       /* stage：這一關的畫面容器（要畫的東西都放進去）；level：現在是第幾關 */
        var pz = makePuzzle(level, api.rand), n = pz.n;
        api.info = pz;                                  /* 把這一關的題目資料掛在 api.info，測試與 debug 用（玩家看不到） */
        console.log('[黑白不連三] 第 ' + level + ' 關：' + n + '×' + n + '，提示 ' + pz.count + ' 個，' + (isHard(level) ? '要靠整排推理 ' + pz.hard + ' 次（目標 ' + pz.want + '）' : '入門題'));  /* 在瀏覽器主控台（按 F12）印出這一關的出題內容，方便除錯與驗證 */
        var TIP = isHard(level) ? '看整排，找一定同色的格' : '選顏色，再點格子';   /* 盤面下方平常顯示的說明（最多 12 個字，再長會換行、被按鈕蓋住） */
        var W = stage.clientWidth || 472;
        var cell = Math.min(CELL_MAX, Math.floor(W * 0.96 / n));
        var grid = pz.givens.slice(), tool = BLACK, hintsLeft = HINTS, hint = -1, solved = false, popup = null;  /* grid：目前盤面（先抄一份題目）；tool：目前選的畫筆（黑／白／清除）；hintsLeft：剩幾次提示；hint：提示標出的格子；solved：已解開；popup：違規說明彈窗 */

        var wrap = h('div', { 'class': 'takuzu-wrap' });  /* wrap：整個遊戲畫面的外框容器；下面建好的各個區塊（盤面、按鈕…）都放進它，最後再整個放進舞台 */
        var board = h('div', { 'class': 'takuzu-board' });  /* board：盤面（所有格子都放在裡面） */
        board.style.setProperty('--takuzu-n', n);       /* style.setProperty('--名稱', 值)：用 JS 設定 CSS 變數，CSS 裡用 var(--名稱) 取用（把算好的尺寸交給樣式） */
        board.style.setProperty('--takuzu-cell', cell + 'px');
        var cells = [], discs = [];
        for (var i = 0; i < n * n; i++) {
            var d = h('span', { 'class': 'takuzu-disc' });
            var c = h('div', { 'class': 'takuzu-cell' }, [d]);
            (function (idx) { kit.onTap(c, function () { tap(idx); }); })(i);  /* 用立即執行函式把當下的 i 存成 idx，每一格點下去才知道自己是哪一格 */
            board.appendChild(c); cells.push(c); discs.push(d);  /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
        }
        var tip = h('div', { 'class': 'takuzu-tip', text: TIP });  /* tip：盤面下方的提示文字（操作說明、出錯的原因會寫在這裡） */
        var palette = h('div', { 'class': 'takuzu-tools' });
        var btnB = h('button', { 'class': 'btn btn--line takuzu-tool takuzu-tool--black', type: 'button', html: '<i class="takuzu-swatch takuzu-swatch--black"></i>黑' });
        var btnW = h('button', { 'class': 'btn btn--line takuzu-tool takuzu-tool--white', type: 'button', html: '<i class="takuzu-swatch takuzu-swatch--white"></i>白' });
        var btnE = h('button', { 'class': 'btn btn--line takuzu-tool', type: 'button', text: '清除' });
        kit.onTap(btnB, function () { setTool(BLACK); });  /* kit.onTap(元素, 函式)：幫元素綁定「點一下」的動作（手機觸控與電腦滑鼠通用，反應比一般 click 快） */
        kit.onTap(btnW, function () { setTool(WHITE); });
        kit.onTap(btnE, function () { setTool(0); });
        [btnB, btnW, btnE].forEach(function (b) { palette.appendChild(b); });
        var acts = h('div', { 'class': 'takuzu-tools' });
        var btnHint = h('button', { 'class': 'btn btn--line takuzu-tool', type: 'button', text: '提示 ' + hintsLeft });  /* 「提示」按鈕（文字會顯示還剩幾次提示） */
        var btnReset = h('button', { 'class': 'btn btn--line takuzu-tool', type: 'button', text: '重來' });  /* 「重來」按鈕 */
        kit.onTap(btnHint, useHint);
        kit.onTap(btnReset, reset);
        if (HINTS > 0 && level <= HINT_LEVELS && kit.hintsAllowed(level)) acts.appendChild(btnHint);  /* 這款只有前 HINT_LEVELS（3）關放提示按鈕（V1.59 玩家指定；全站上限是 kit.hintsAllowed 的前 4 關） */
        acts.appendChild(btnReset);
        wrap.appendChild(board); wrap.appendChild(tip); wrap.appendChild(palette); wrap.appendChild(acts);
        stage.appendChild(wrap);                        /* 把整個遊戲區放進舞台（放進去，畫面上才看得到） */
        setTool(BLACK);

        /* 切換畫筆：記住選了哪一種，並讓對應的按鈕亮起來 */
        function setTool(t) {
            tool = t;
            btnB.classList.toggle('takuzu-tool--on', t === BLACK);  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
            btnW.classList.toggle('takuzu-tool--on', t === WHITE);
            btnE.classList.toggle('takuzu-tool--on', t === 0);
        }
        /* 重畫：每一格依狀態（題目／提示／解開）設 class，並依盤面顏色畫黑白圓點 */
        function paint() {
            for (var i = 0; i < n * n; i++) {
                var cl = 'takuzu-cell' + (pz.givens[i] ? ' takuzu-cell--given' : '') + (i === hint ? ' takuzu-cell--hint' : '') + (solved ? ' takuzu-cell--ok' : '');
                cells[i].className = cl;
                discs[i].className = 'takuzu-disc' + (grid[i] === BLACK ? ' takuzu-disc--black' : grid[i] === WHITE ? ' takuzu-disc--white' : '');
            }
        }
        /* 點格子：題目給的格子不能改；清除或點同色＝擦掉；否則先用 violationAt 檢查，
           會違規就彈出說明（這一步不會放下去），沒違規才放下去；放完若全盤完成就過關。 */
        function tap(i) {
            if (solved || popup) return;
            if (pz.givens[i]) { tip.textContent = '這一格是題目給的，不能改'; return; }  /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
            hint = -1;
            if (tool === 0 || grid[i] === tool) { grid[i] = 0; paint(); return; }
            var v = violationAt(grid, n, i, tool);
            if (v) { explain(i, v); return; }
            grid[i] = tool;
            tip.textContent = TIP;
            paint();
            if (isComplete(grid, n)) win();
        }
        /* 解開：鎖住盤面、全部格子變綠、閃綠光並過關 */
        function win() {
            solved = true; paint();
            tip.textContent = '解開了！';
            kit.flash(stage, true, api.my);             /* kit.flash(舞台, 對或錯, 計時器)：畫面閃一下綠光（答對）或紅光（答錯） */
            api.pass({ delay: PASS_DELAY_MS });         /* api.pass({ delay })：宣告「過關」，delay 毫秒後進下一關（最後一關則進結算） */
        }
        /* 提示：hintCell 找出「現在推得出來」的一格，直接把正確的顏色放上去（黃色閃動標示是哪一格）；
           之前放錯、跟它衝突的格子一併清掉（每題 HINTS 次） */
        function useHint() {
            if (solved || popup || hintsLeft <= 0) return;
            var c = hintCell(pz, grid);
            if (c < 0) return;
            hintsLeft--; btnHint.textContent = '提示 ' + hintsLeft; btnHint.disabled = hintsLeft <= 0;
            grid[c] = pz.solution[c];
            var removed = clearWrong(pz, grid);
            hint = c; Sfx.play('tick');
            tip.textContent = removed ? '放上「' + nameOf(pz.solution[c]) + '」，清掉' + removed + '格錯的' : '幫你放了一格「' + nameOf(pz.solution[c]) + '」';
            paint();
            if (isComplete(grid, n)) win();
        }
        /* 重來：回到題目的樣子 */
        function reset() {
            if (solved || popup) return;
            grid = pz.givens.slice(); hint = -1; tip.textContent = TIP; paint();
        }

        /* 違規說明彈窗：把違規的那一排／列畫出來（紅圈＝違規的格子），再附一張規則示意圖 */
        /* 違規說明彈窗：把違規的那一排／列畫出來（紅圈＝違規的格子），再附一張規則示意圖。
           Dlg.open 是共用的彈窗：host 指定蓋在哪裡、children 是內容、buttons 是按鈕。 */
        function explain(i, v) {
            Sfx.play('bad');                            /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
            var line = [], k;
            for (k = 0; k < n; k++) line.push(v.dir === 'row' ? v.index * n + k : k * n + v.index);
            var after = grid.slice(); after[i] = v.color;
            var unit = v.dir === 'row' ? '排' : '列';
            var title = v.type === 'triple' ? '同色不能連續三格' : '每一' + unit + '黑白要一樣多';
            var body = v.type === 'triple'
                ? '你放的「' + nameOf(v.color) + '」會讓這一' + unit + '出現連續三個' + nameOf(v.color) + '（紅圈）。'
                : '這一' + unit + '只有 ' + n + ' 格，黑、白各最多 ' + (n / 2) + ' 個；這一' + unit + '已經有 ' + (n / 2) + ' 個「' + nameOf(v.color) + '」了，不能再放第 ' + (n / 2 + 1) + ' 個（紅圈）。';
            var tipText = v.type === 'triple'
                ? '小技巧：兩個同色靠在一起，兩邊一定是另一色；同色中間只隔一格，那格也是另一色。'
                : '小技巧：某一色用到一半，這一' + unit + '剩下的空格就全是另一色。';
            var svg = ruleSvg(after, line, v, i, n);
            popup = Dlg.open({
                host: stage, title: title,
                children: [svg, h('div', { 'class': 'takuzu-explain', text: body }), h('div', { 'class': 'takuzu-explain takuzu-explain--tip', text: tipText })],
                buttons: [{ text: '知道了', kind: 'primary', onClick: function () { popup = null; tip.textContent = '沒有放下去，換一格試試'; } }],
                onClose: function () { popup = null; }
            });
        }

        /* 給測試／debug 用：api.solve 一鍵填成答案、api.wrong 故意放一步違規的、api.explainOpen 問說明彈窗是否開著 */
        api.solve = function () { grid = pz.solution.slice(); paint(); if (isComplete(grid, n)) win(); };
        api.wrong = function () {
            /* 找一個空格 + 一個會違規的顏色，走一次「違規彈窗」流程；找不到就什麼都不做 */
            for (var i = 0; i < n * n; i++) {
                if (grid[i] || pz.givens[i]) continue;
                for (var col = 1; col <= 2; col++) { var v = violationAt(grid, n, i, col); if (v) { explain(i, v); return v; } }
            }
            return null;
        };
        api.explainOpen = function () { return !!popup; };
        api.useHint = useHint;                          /* 測試用：按一次提示 */
        api.grid = function () { return grid.slice(); };  /* 測試用：目前盤面 */
        /* 時間限制（V1.58.0）：時間橫條跑完還沒解開就失敗（api.timer 會在畫面最上方的時間橫條上顯示剩餘時間；解開時 api.pass 會自己停掉倒數） */
        api.timer(TIME_S[n] * 1000, function () {
            if (solved) return;
            tip.textContent = '時間到了';
            kit.flash(stage, false, api.my);
            api.fail({ lines: ['這一題時間到了，還沒解開'] });
        });
        paint();
    }

    /* 規則示意圖：上半是玩家這一排／列的實際樣子（違規格子圈紅、黃框＝剛放的那格），下半是這條規則的「錯／對」範例。
       圖的寬 400、高 190（viewBox），彈窗裡等比例縮放 */
    /* 畫說明彈窗裡的規則示意圖（SVG 向量圖）：上面是玩家這一排的樣子，下面是「錯／對」範例。svg 的 viewBox 是內部座標，縮放時會等比例變大變小 */
    function ruleSvg(after, lineIdx, v, placedIdx, n) {
        var cs = Math.min(46, Math.floor(400 / n)), W = 400, x0 = (W - cs * n) / 2;
        var svg = kit.svg('svg', { viewBox: '0 0 ' + W + ' 196', 'class': 'takuzu-svg', width: '100%' });  /* kit.svg(標籤, 屬性, 父元素)：建立 SVG 向量圖形元素（形狀、線條…），畫圖用，放大縮小不會糊 */
        /* 畫一顆圓點：有顏色就畫黑／白圓，沒顏色畫小灰點；red 為 true 時外面再畫一圈紅圈（標出違規） */
        function disc(x, y, s, val, red) {
            if (val) kit.svg('circle', { cx: x + s / 2, cy: y + s / 2, r: s * 0.36, 'class': 'takuzu-svg-disc takuzu-svg-disc--' + (val === BLACK ? 'black' : 'white') }, svg);
            else kit.svg('circle', { cx: x + s / 2, cy: y + s / 2, r: s * 0.12, 'class': 'takuzu-svg-dot' }, svg);
            if (red) kit.svg('circle', { cx: x + s / 2, cy: y + s / 2, r: s * 0.46, 'class': 'takuzu-svg-bad' }, svg);
        }
        function text(x, y, str, cls, anchor) { var t = kit.svg('text', { x: x, y: y, 'text-anchor': anchor || 'start', 'class': cls }, svg); t.textContent = str; }
        lineIdx.forEach(function (ci, k) {
            kit.svg('rect', { x: x0 + k * cs, y: 6, width: cs, height: cs, 'class': 'takuzu-svg-cell' + (ci === placedIdx ? ' takuzu-svg-cell--new' : '') }, svg);
            disc(x0 + k * cs, 6, cs, after[ci], v.cells.indexOf(ci) >= 0);  /* indexOf：找元素在陣列（或字串）裡的位置，找不到回傳 −1（所以 < 0 代表「不在裡面」） */
        });
        text(W / 2, cs + 30, '你的這一' + (v.dir === 'row' ? '排' : '列') + '（黃框＝剛放的那格）', 'takuzu-svg-cap', 'middle');
        /* 規則範例：錯的一列、對的一列 */
        var rows = [], s2 = 30;
        if (v.type === 'triple') rows = [{ cells: [BLACK, BLACK, BLACK, WHITE], ok: false, label: '✗ 連續三個' }, { cells: [BLACK, BLACK, WHITE, BLACK], ok: true, label: '✓ 可以' }];
        else {
            var half = n / 2, mk = function (nb) { var a = []; for (var k = 0; k < n; k++) a.push(k < nb ? BLACK : WHITE); return a; };
            rows = [{ cells: mk(half + 1), ok: false, label: '✗ 黑 ' + (half + 1) + ' 個' }, { cells: mk(half), ok: true, label: '✓ 各 ' + half + ' 個' }];
        }
        var s3 = Math.min(s2, Math.floor(190 / rows[0].cells.length));
        rows.forEach(function (row, r) {
            var xs = 60, y = cs + 48 + r * (s3 + 12);
            row.cells.forEach(function (val, k) { disc(xs + k * s3, y, s3, val, false); });
            text(xs + row.cells.length * s3 + 14, y + s3 * 0.72, row.label, 'takuzu-svg-mark takuzu-svg-mark--' + (row.ok ? 'ok' : 'no'));
        });
        return svg;
    }

    /* 遊戲登記資料：id、名稱、規則文字（**包起來的是粗體重點）、mount 進場函式、score 成績規格、test 給單元測試用的內部函式 */
    var G = {
        id: ID,
        name: '黑白不連三',
        rule: '每一格塗黑或白，要符合兩條規則：**①同色不能連續三格（橫的、直的都一樣）；②每一排、每一列，黑和白一樣多。**題目已經給的格子不能改。下面先選「黑」「白」或「清除」，再點格子。每一題限時（很寬裕），**時間到還沒解開就結束**；如果你放的那一步違反規則，會彈出圖解告訴你是哪一條、哪幾格，那一步不會放下去，可以馬上重放。第 6 關起，開局**看不到「兩個同色相連」或「同色夾一格」**，要看整排還剩幾黑幾白、有哪些排法，找出怎麼排都同色的格子。前 3 關有提示（每關 3 次），會直接幫你放上一格正確的顏色。全部填對就換下一題，想提早結束就按左上角「返回」，成績是解開幾題。',
        mount: mount,
        score: SCORE,
        /* test：把內部函式與參數交給單元測試（test/reaction/ 底下的 t_*.js）使用，遊戲本身不會用到。 */
        test: {
            stageOf: stageOf, givensFor: givensFor, violationAt: violationAt, findViolations: findViolations, isComplete: isComplete,
            propagate: propagate, randomSolution: randomSolution, makePuzzle: makePuzzle, hintCell: hintCell, rating: rating,
            STAGES: STAGES, RAMP_LEVELS: RAMP_LEVELS, EASY_UNTIL: EASY_UNTIL, GIVENS: GIVENS, SLACK: SLACK, HARD: HARD, HARD_OVER: HARD_OVER, HINTS: HINTS, HINT_LEVELS: HINT_LEVELS, TIME_S: TIME_S, MAX_LEVEL: MAX_LEVEL, BLACK: BLACK, WHITE: WHITE,
            isHard: isHard, hardFor: hardFor, lineSolutions: lineSolutions, lineForced: lineForced, solveFull: solveFull, hasPattern: hasPattern, easyOpening: easyOpening, makeHard: makeHard, makeEasy: makeEasy, clearWrong: clearWrong, fastSolvable: fastSolvable
        }
    };
    /* 把這款遊戲登記給選單（沒有這行，選單就看不到它） */
    Reaction.register(G);
})();
