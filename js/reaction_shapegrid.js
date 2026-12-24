/* ═══════════════════════════════════════════════════════════════════
   reaction_shapegrid.js — 秒反應・形色不相鄰（原創篇 542「夜市擺攤」，照使用者的修改改成擺幾何形狀）
   樣式：css/games/reaction_shapegrid.css（class 一律以「shapegrid-」開頭）
   ───────────────────────────────────────────────────────────────────
   · 玩法：九宮格（3×3）、16 宮格（4×4）、25 宮格（5×5）。下面有一盒圖形：n 種形狀 × n 種顏色，每種組合剛好一個
     （3×3 就是 3 種形狀 × 3 種顏色＝9 個）。**把全部的圖形擺進格子，形狀相同或顏色相同的兩個，不可以左右相鄰、也不可以上下相鄰**
     （後面的關卡**連斜角也不能相鄰**）。點下面的圖形、再點格子放進去；點自己放的圖形可以拿回來。有些格子一開始就放好了（不能動）。
   · 頓悟（3×3）：正中間那格有 4 個鄰居，要跟它「形狀和顏色都不一樣」——3 種形狀、3 種顏色時，剛好只剩 4 個圖形符合，
     所以中間放什麼一決定，旁邊四格放哪 4 個就決定了；接著四個角落……
     4×4、5×5 時，可以想成「形狀排成一種不相鄰的花樣、顏色排成另一種，兩種疊起來每個組合都不重複」。
   · 使用者的意見（V1.43.0）：「3×3、三種顏色三種形狀，只要從左上角開始依序擺放不同形狀、不同顏色就過關，太簡單。」深度檢查後的結論：
       ① 3×3 的 72 種合格擺法**全部都是同一種「對角線輪流」的花樣**（形狀、顏色各自排成斜線循環），所以這一關本質上就是「找到花樣」，
          沒有辦法靠出題變難；4×4、5×5 只要規則是上下左右，絕大多數的擺法不是花樣，但實測用最笨的「一格一格往下填、卡住就退」
          也只要多試十幾次（4×4 唯一解的題目中位數 24 步、5×5 約 60 步），限制太鬆，完全不需要推理。
       ② 唯一能讓限制變緊的是「**連斜角也不能相鄰**」：4×4 的合格擺法只剩 1152 種、5×5 更少，隨手填幾乎一定卡死，要推理或發現花樣才解得開。
       ③ 再加上「**答案唯一**」：以前只放 2～9 個、擺法有很多種，隨便擺一個合格的就過關；現在每題固定幾個圖形，直到整盤只剩一種擺法
          （最少個數：3×3 約 3 個、4×4 上下左右約 7～8 個、4×4 含斜角約 4 個、5×5 含斜角約 6～7 個），一格一格靠推理才找得出來。
     所以階段是：3×3（第 1～5 關，上下左右，教規則）→ 4×4 上下左右（第 6～10 關）→ **4×4 連斜角也不能相鄰（第 11～20 關）** →
     **5×5 連斜角也不能相鄰（第 21 關起）**；每個階段一開始多放幾個暖身的圖形（extra），越後面越少（線性），最後只剩「剛好唯一」的最少個數。
     玩家意見「換成 4×4 那一關突然變得很難」：4×4 上下左右那個階段多放 5 個暖身的圖形（剛換的時候只剩 3～4 格要自己推）。
   · 難度（V1.71）：換新規則、換大盤面都在喘息關（第 6、11、21 關）。真正決定難不難的是「有沒有地方下手」：
       一步一步＝只看「這一格只剩一種圖形能放」或「這個圖形只剩一格能放」就填得完。前 8 關保證一步一步填得完，
       之後這種題目越來越少（EASY_P），第 30 關幾乎沒有起手點，要先假設一個、再往下想一兩步。
       （以前第 3 關就有三分之一的題目找不到地方下手，第 11 關又突然變得最簡單。）
   · 限時（V1.43.1，原本是不限時的自由解題）：每一關限時 ＝ TIME_BASE ＋ 空格數 × 每格幾秒（TIME_CELL，第 1 關 → 到頂，線性），上面的時間條倒數；時間到了＝失敗（把正確答案擺上去）。
     玩家意見「時間太短」：基本秒數與每格秒數都加長成兩倍。
     全部擺完、都不相鄰就過關（因為答案唯一，擺得出來的就是答案），成績＝解開幾題。
   · 違規時那兩格變紅，下面寫出是「形狀一樣」還是「顏色一樣」（斜角的會加註「斜角也算」）。
   · 提示（每題 HINTS 次）：從你目前的擺法找一種擺得完的，替你放好一格（黃框）；如果目前的擺法已經擺不完，就標出要拿起來的那一格。
   · 求解器（solve／countSolutions）：每次挑「合法圖形最少的空格」先填（最少候選優先），卡住就退；數解最多數到 2 種、最多搜尋 NODE_LIMIT 步。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    /* 新手導讀：整個檔案包在 (function () { ... })(); 裡（叫「立即執行函式」），裡面的變數都是這個檔案私有的，不會跟別的遊戲檔案的同名變數打架。
       檔案由上往下大致分成：① 參數區（標題寫著可以自己調整的參數：難度、秒數、文字大多在這）；② 純函式（只做計算、不碰畫面：出題、判斷對錯，單元測試直接測它們）；③ 畫面（mount 是進場、setup 是每一關開始時呼叫，負責把畫面建出來並處理點擊）。
       最後的 Reaction.register(G) 把這款遊戲「登記」給選單（沒有這行，選單就看不到它）。'use strict' 是嚴格模式：打錯變數名稱會直接報錯，而不是默默建立新變數。
       這款遊戲的代號是 'shapegrid'：選單、成績、存檔都靠它；樣式在 css/games/reaction_shapegrid.css，裡面的 class 名稱一律以 shapegrid- 開頭。 */
    'use strict';

    var ID = 'shapegrid';                               /* 這款遊戲的代號：選單、成績、存檔、CSS class 前綴都用它 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 90 };  /* 成績規格：better（max＝越大越好、min＝越小越好）、decimals 小數位數、format 顯示格式、label 名稱、min／max 合理範圍（超出範圍的成績不會送排行榜） */
    var h = UI.h, kit = Reaction.kit;                   /* h：建立網頁元素的小工具；kit：闖關遊戲共用的工具箱 */

    /* ═══ 可以自己調的參數 ═══ */
    var RAMP_LEVELS = 30;                       /* 第幾關起難度到頂（暖身圖形到最少、每格限時到最短） */
    var STAGES = [                              /* to＝這個階段的最後一關；n＝邊長；diag＝連斜角也不能相鄰；extra＝比「剛好唯一」的最少個數多放幾個暖身的圖形：階段第一關 → 第 10 關（之後維持）；最後一個階段走到第 RAMP_LEVELS 關 */
        { to: 5, n: 3, diag: false, extra: [2, 0] },
        { to: 10, n: 4, diag: false, extra: [5, 1] },     /* 剛換成 4×4 時多放 5 個暖身的圖形（玩家意見：換 4×4 那一關突然太難） */
        { to: 20, n: 4, diag: true, extra: [3, 0] },
        { to: 9999, n: 5, diag: true, extra: [6, 0] }
    ];
    /* V1.71：「一步一步就填得完」的題目占幾成：第 1 關 → 到頂（超過 1 就是一定；鋸齒狀，喘息關會多一點）。
       一步一步＝只看「這一格只剩一種圖形能放」或「這個圖形只剩一格能放」；其他的題目會卡住，要先假設、再往下想一兩步 */
    var EASY_P = [1.4, 0];
    var MAKE_TRIES = 12;                        /* 想要「會卡住」的題目時，最多重出幾次 */
    var HINTS = 3;                                  /* 每一題可以用幾次提示（目前 3 次）；只有前 kit.HINT_LEVELS（4）關才有「提示」按鈕（V1.47） */
    var BOARD_FRAC = 0.96;                      /* V1.47：盤面（含外框）的寬度＝遊戲畫面寬度的幾成；盤面一律是正方形，所以高度跟寬度一樣 */
    var CHIP_MAX = 60, CHIP_MIN = 24, CHIP_GAP = 6;   /* 下面那一盒圖形：每顆的邊長範圍（px）與間隔。圖形多、畫面高度不夠時，每顆會縮小（最小 CHIP_MIN） */
    var NODE_LIMIT = 300000;                    /* 求解時最多搜尋幾步（超過就當作「不知道」，避免手機卡住） */
    var UNIQ_NODES = 60000;                     /* 出題時檢查「答案唯一」每一次最多搜尋幾步（超過就當作還不唯一，再多放一個） */
    var MAX_LEVEL = 90;                             /* 最後一關：過了第 90 關就算全破（也是成績的上限） */
    var PASS_DELAY_MS = 1400;                       /* 答對（過關）後停多久才換下一關（毫秒，1400 毫秒＝1.4 秒） */
    var FAIL_HOLD_MS = 6000;                        /* 答錯（失敗）後停多久才跳出結算畫面（毫秒，6000 毫秒＝6 秒），讓玩家先看清楚答案 */
    var TIME_BASE = 50, TIME_CELL = [30, 60];  /* 每一關限時（秒）＝基本 ＋ 每一個空格幾秒（第 1 關 → 第 RAMP_LEVELS 關線性變化：後面的盤面大，每格給的秒數多）；時間到了＝失敗，並亮出答案。玩家意見：全部加長成兩倍（原本 25、[15, 30]） */
    var SHAPES = ['圓形', '三角形', '正方形', '星形', '菱形'];  /* 五種形狀的名稱：圓形、三角形、正方形、星形、菱形 */
    var COLORS = ['紅色', '藍色', '綠色', '黃色', '紫色'];    /* 五種顏色的名稱：紅、藍、綠、黃、紫 */

    /* ═══ 純函式（也給 Node 測試用）═══ */
    function timeFor(level, empties) { return TIME_BASE + empties * kit.ramp(level, TIME_CELL[0], TIME_CELL[1], RAMP_LEVELS); }  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */
    /* 這一關屬於哪個難度階段：依關卡編號找出對應的設定（參數區的階段表） */
    function stageOf(level) {
        level = Math.max(1, level);
        var from = 1;
        for (var i = 0; i < STAGES.length; i++) {
            if (level <= STAGES[i].to || i === STAGES.length - 1) return { st: STAGES[i], idx: level - from + 1, len: i === STAGES.length - 1 ? Math.max(2, RAMP_LEVELS - from + 1) : Math.min(STAGES[i].to - from + 1, 10) };
            from = STAGES[i].to + 1;
        }
    }
    /* V1.47 版面：畫面寬 W、高 H、盤面邊長 n 格、清單一開始有 nChips 個圖形 → { board 盤面（含外框）的邊長, size 清單每顆的邊長, perRow 每行幾顆, rows 幾行, trayW／trayH 清單的寬與高 }。
       盤面寬度＝W × BOARD_FRAC（96%），正方形；盤面下面還要放「說明文字 36（最小高 32、行高會撐到約 34）＋ 清單 ＋ 按鈕 60」，加上上方留白 8 與三處間隔 10，剩下的高度就是清單可以用的高度。
       清單試 1～4 行，挑「每顆最大」的那種（受寬度與高度兩邊限制），最小 CHIP_MIN；清單寬度剛好是「每行幾顆」那麼寬，所以換行的位置固定。 */
    function layoutFor(W, H, n, nChips) {
        var board = Math.round(W * BOARD_FRAC), trayMax = Math.round(W * 0.96), availH = H - 8 - board - 36 - 60 - 30, best = null;  /* Math.round：四捨五入成整數 */
        nChips = Math.max(1, nChips);
        for (var rows = 1; rows <= 4; rows++) {
            var perRow = Math.ceil(nChips / rows);        /* Math.ceil：無條件進位成整數 */
            var size = Math.min(CHIP_MAX, Math.floor((trayMax - (perRow - 1) * CHIP_GAP) / perRow), Math.floor((availH - (rows - 1) * CHIP_GAP) / rows));  /* Math.floor：無條件捨去成整數 */
            if (!best || size > best.size) best = { perRow: perRow, size: size };
        }
        var sz = Math.max(CHIP_MIN, best.size), realRows = Math.ceil(nChips / best.perRow);
        return { board: board, size: sz, perRow: best.perRow, rows: realRows, trayW: best.perRow * sz + (best.perRow - 1) * CHIP_GAP, trayH: realRows * sz + (realRows - 1) * CHIP_GAP };
    }
    /* 圖形編號 p＝形狀 × n ＋ 顏色 */
    function shapeOf(p, n) { return Math.floor(p / n); }  /* Math.floor：無條件捨去成整數 */
    function colorOf(p, n) { return p % n; }
    /* 兩個圖形能不能相鄰：形狀不同而且顏色不同 */
    function canTouch(a, b, n) { return shapeOf(a, n) !== shapeOf(b, n) && colorOf(a, n) !== colorOf(b, n); }
    /* 鄰居：上下左右；diag 為真時連四個斜角也算 */
    function neighbors(k, n, diag) {
        var r = Math.floor(k / n), c = k % n, out = [];
        if (r > 0) out.push(k - n); if (r < n - 1) out.push(k + n); if (c > 0) out.push(k - 1); if (c < n - 1) out.push(k + 1);
        if (diag) {
            if (r > 0 && c > 0) out.push(k - n - 1); if (r > 0 && c < n - 1) out.push(k - n + 1);
            if (r < n - 1 && c > 0) out.push(k + n - 1); if (r < n - 1 && c < n - 1) out.push(k + n + 1);
        }
        return out;
    }
    /* 違規的相鄰兩格：[{ a, b, why:'shape'|'color', diag（是斜角相鄰）}]（g[k]＝圖形編號，−1＝空格；diag 為真時斜角也檢查） */
    function violations(g, n, diag) {
        var out = [], N = n * n;
        for (var k = 0; k < N; k++) {
            if (g[k] < 0) continue;
            var c = k % n, pairs = [[k + 1, false], [k + n, false]];
            if (c === n - 1) pairs[0] = null;
            if (diag) { if (c < n - 1) pairs.push([k + n + 1, true]); if (c > 0) pairs.push([k + n - 1, true]); }
            pairs.forEach(function (pq) {               /* forEach：對陣列的每個元素各做一次 */
                if (!pq) return;
                var q = pq[0];
                if (q >= N || g[q] < 0) return;
                if (shapeOf(g[k], n) === shapeOf(g[q], n)) out.push({ a: k, b: q, why: 'shape', diag: pq[1] });
                else if (colorOf(g[k], n) === colorOf(g[q], n)) out.push({ a: k, b: q, why: 'color', diag: pq[1] });
            });
        }
        return out;
    }
    /* 搜尋：從目前的擺法（g，−1＝空格）數有幾種擺得完的（最多數到 limit 種），並記下第一種。
       每一步挑「合法圖形最少」的空格先填（最少候選優先，沒有合法圖形就立刻退回去），比一格一格往下填快得多。
       rand 有給就隨機挑圖形的順序（出題用）；超過 nodeLimit 步就放棄（gaveUp）。回傳 { count, first, gaveUp } */
    function search(g, n, diag, rand, limit, nodeLimit) {
        var N = n * n, used = [], cur = g.slice(), nodes = 0, count = 0, first = null, gaveUp = false, k, p, nbs = [];  /* slice()：複製一份陣列（之後改複本，不會動到原本的資料） */
        for (p = 0; p < N; p++) used.push(false);
        for (k = 0; k < N; k++) nbs.push(neighbors(k, n, diag));
        for (k = 0; k < N; k++) if (cur[k] >= 0) { if (used[cur[k]]) return { count: 0, first: null, gaveUp: false }; used[cur[k]] = true; }
        if (violations(cur, n, diag).length) return { count: 0, first: null, gaveUp: false };
        function legalOf(k) {
            var out = [];
            for (var q = 0; q < N; q++) {
                if (used[q]) continue;
                var ok = true, nb = nbs[k];
                for (var j = 0; j < nb.length; j++) if (cur[nb[j]] >= 0 && !canTouch(q, cur[nb[j]], n)) { ok = false; break; }
                if (ok) out.push(q);
            }
            return out;
        }
        (function rec() {
            if (count >= limit || gaveUp) return;
            var bestK = -1, best = null, kk;
            for (kk = 0; kk < N; kk++) {
                if (cur[kk] >= 0) continue;
                var cand = legalOf(kk);
                if (!cand.length) return;                          /* 有一格已經沒有圖形可放：這條路走不通 */
                if (!best || cand.length < best.length) { best = cand; bestK = kk; if (cand.length === 1) break; }
            }
            if (bestK < 0) { count++; if (!first) first = cur.slice(); return; }
            if (rand) best = kit.shuffle(best, rand);   /* kit.shuffle(陣列, rand)：把陣列隨機洗牌，回傳新陣列（不會動到原本的） */
            for (var i = 0; i < best.length; i++) {
                if (++nodes > nodeLimit) { gaveUp = true; return; }
                used[best[i]] = true; cur[bestK] = best[i];
                rec();
                used[best[i]] = false; cur[bestK] = -1;
                if (count >= limit || gaveUp) return;
            }
        })();
        return { count: count, first: first, gaveUp: gaveUp };
    }
    /* 從目前的擺法找一種擺得完的。回傳 { sol: 擺法｜null, gaveUp: 是否超過 NODE_LIMIT }（diag：連斜角也不能相鄰） */
    function solve(g, n, rand, limit, diag) {
        var r = search(g, n, !!diag, rand, 1, limit || NODE_LIMIT);
        return { sol: r.first, gaveUp: r.gaveUp };
    }
    /* 有幾種擺法（最多數到 limit 種；gaveUp＝超過 nodeLimit 步，數不清楚） */
    function countSolutions(g, n, diag, limit, nodeLimit) { return search(g, n, !!diag, null, limit || 2, nodeLimit || NODE_LIMIT); }
    function isUnique(g, n, diag, nodeLimit) { var r = countSolutions(g, n, diag, 2, nodeLimit || UNIQ_NODES); return r.count === 1 && !r.gaveUp; }
    /* 這一關「一步一步就填得完」的機率（kit.wave：跟著關卡上升、每 5 關喘息一次的鋸齒） */
    function easyPFor(level) { return kit.clamp(kit.wave(level, EASY_P[0], EASY_P[1], RAMP_LEVELS), 0, 1); }
    /* 像人一樣一步一步填：反覆找「只剩一種圖形能放的格子」和「只剩一格能放的圖形」。
       回傳 { first: 一開始就能確定的格子有幾個（起手點）, blank: 填到卡住時還空著的格子 }；blank 是空的＝一步一步就填得完 */
    function stepByStep(given, n, diag) {
        var g = given.slice(), N = n * n, first = -1;
        while (true) {
            var used = {}, sure = {}, spots = {}, k, p;
            for (k = 0; k < N; k++) if (g[k] >= 0) used[g[k]] = true;
            for (k = 0; k < N; k++) {
                if (g[k] >= 0) continue;
                var nb = neighbors(k, n, diag), can = [];
                for (p = 0; p < N; p++) if (!used[p] && nb.every(function (q) { return g[q] < 0 || canTouch(p, g[q], n); })) { can.push(p); (spots[p] = spots[p] || []).push(k); }  /* every：陣列裡「每一個」元素都符合條件才回傳 true */
                if (can.length === 1) sure[k] = can[0];
            }
            Object.keys(spots).forEach(function (x) { if (spots[x].length === 1) sure[spots[x][0]] = +x; });  /* Object.keys：取出物件所有的鍵 */
            var ks = Object.keys(sure);
            if (first < 0) first = ks.length;
            if (!ks.length) return { first: first, blank: g.map(function (v, q) { return v < 0 ? q : -1; }).filter(function (q) { return q >= 0; }) };
            g[ks[0]] = sure[ks[0]];                      /* 一次只填一格，再重新看一遍 */
        }
    }
    /* 出一題：{ n, diag, sol（唯一的擺法）, given[k]（先放好的圖形，−1＝空格）, easy（一步一步就填得完嗎） }
       V1.71：先決定這一題要不要「一步一步就填得完」。要：填到卡住就再送一個圖形，直到填得完；不要：出到「會卡住」的為止。 */
    function makePuzzle(level, rand) {
        rand = rand || Math.random;                     /* 沒有傳亂數函式就用 Math.random（測試時可以傳固定的亂數，結果才能重現） */
        var easy = rand() < easyPFor(level), pz, blank;
        for (var t = 0; t < MAKE_TRIES; t++) {
            pz = makeOne(level, rand); blank = stepByStep(pz.given, pz.n, pz.diag).blank;
            if (easy || blank.length) break;
        }
        while (easy && blank.length) { var q = kit.pick(blank, rand); pz.given[q] = pz.sol[q]; blank = stepByStep(pz.given, pz.n, pz.diag).blank; }  /* kit.pick(陣列, rand)：從陣列隨機挑一個元素 */
        pz.easy = !blank.length;
        return pz;
    }
    /* 出一題的底稿。做法：先隨機找一種合格擺法當答案 → 照亂數順序一個一個固定，直到整盤只剩這一種擺法 → 再把多餘的拿掉（最少個數）→
       最後依關卡多放 extra 個暖身的圖形（階段第一關最多，越後面越少）。 */
    function makeOne(level, rand) {
        var s = stageOf(level), n = s.st.n, diag = !!s.st.diag, N = n * n, sol = null, k, tr;
        var empty = []; for (k = 0; k < N; k++) empty.push(-1);
        for (tr = 0; tr < 20 && !sol; tr++) sol = solve(empty, n, rand, NODE_LIMIT, diag).sol;
        if (!sol) {                                  /* 保底（實測不會用到）：形狀＝(列＋行) mod n、顏色＝(列＋2×行) mod n（只保證上下左右合格） */
            diag = false; sol = []; for (k = 0; k < N; k++) { var r = Math.floor(k / n), c = k % n; sol.push(((r + c) % n) * n + (r + 2 * c) % n); }
        }
        var order = kit.shuffle(Object.keys(sol).map(Number), rand), given = empty.slice();
        for (var a = 0; a < N && !isUnique(given, n, diag); a++) given[order[a]] = sol[order[a]];             /* 一個一個固定，直到唯一 */
        kit.shuffle(order, rand).forEach(function (q) {                                                          /* 再拿掉多餘的 */
            if (given[q] < 0) return;
            var v = given[q]; given[q] = -1;
            if (!isUnique(given, n, diag)) given[q] = v;
        });
        var extra = Math.round(kit.ramp(s.idx, s.st.extra[0], s.st.extra[1], Math.max(2, s.len)));  /* Math.round：四捨五入成整數 */
        var free = order.filter(function (q) { return given[q] < 0; });  /* filter：留下符合條件的元素，回傳新陣列 */
        for (var e = 0; e < extra && e < free.length - 2; e++) given[free[e]] = sol[free[e]];
        return { n: n, diag: diag, sol: sol, given: given };
    }
    /* 違規說明的文字 */
    function whyText(v, g, n) { return (v.why === 'shape' ? '兩個都是' + SHAPES[shapeOf(g[v.a], n)] : '兩個都是' + COLORS[colorOf(g[v.a], n)]) + (v.diag ? '，斜角也不能相鄰' : '，不能相鄰'); }
    /* 結算畫面的評語：依成績回傳一句話 */
    function rating(n) {
        if (n >= 25) return '排列大師！';
        if (n >= 12) return '形狀顏色都顧到了！';
        if (n >= 5) return '越來越有感覺了！';
        return '先決定正中間那格：它的四個鄰居形狀、顏色都要跟它不一樣！';
    }

    /* 圖形的 SVG：形狀 s（0 圓、1 三角、2 正方、3 星、4 菱形）、顏色 c（用 CSS 變數 --shapegrid-c0～4） */
    var SVGNS = 'http://www.w3.org/2000/svg';
    function shapeSvg(s, c) {
        var svg = document.createElementNS(SVGNS, 'svg');
        svg.setAttribute('viewBox', '0 0 100 100');     /* setAttribute：設定元素的 HTML 屬性（例如 aria-label、data-xxx） */
        svg.setAttribute('class', 'shapegrid-svg');
        var el;
        if (s === 0) { el = document.createElementNS(SVGNS, 'circle'); el.setAttribute('cx', 50); el.setAttribute('cy', 50); el.setAttribute('r', 40); }
        else if (s === 2) { el = document.createElementNS(SVGNS, 'rect'); el.setAttribute('x', 13); el.setAttribute('y', 13); el.setAttribute('width', 74); el.setAttribute('height', 74); el.setAttribute('rx', 6); }
        else {
            el = document.createElementNS(SVGNS, 'polygon');
            var pts = s === 1 ? '50,8 93,88 7,88' : s === 4 ? '50,5 92,50 50,95 8,50' : (function () {
                var a = [], i; for (i = 0; i < 10; i++) { var ang = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 19 : 46; a.push((50 + rr * Math.cos(ang)).toFixed(1) + ',' + (53 + rr * Math.sin(ang)).toFixed(1)); } return a.join(' ');
            })();
            el.setAttribute('points', pts);
        }
        el.setAttribute('class', 'shapegrid-fill shapegrid-fill--' + c);
        svg.appendChild(el);                            /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
        return svg;
    }

    /* ═══ 畫面 ═══ */
    function mount(root, ctx) {
        kit.run(root, ctx, {
            id: ID, G: G, maxLevel: MAX_LEVEL, goodAt: 5,
            head: function (level) { return '第 ' + level + ' 關'; },
            info: function (S) { return '已解 ' + S.cleared + ' 關'; },
            numText: function (v) { return v + ' 關'; },
            rating: rating,
            lines: function (S) { return ['解開 ' + S.cleared + ' 關']; },
            setup: setup
        });
    }

    /* setup(api)：每一關開始時呼叫一次，負責出題並把這一關的畫面建出來。api 是共用骨架給的工具：api.stage（這一關的畫面容器）、api.level（第幾關）、
       api.after（延遲執行，換關後自動作廢）、api.timer（倒數計時）、api.pass／api.fail（過關／失敗）。 */
    function setup(api) {
        var stage = api.stage, level = api.level;       /* stage：這一關的畫面容器（要畫的東西都放進去）；level：現在是第幾關 */
        var pz = makePuzzle(level, api.rand), n = pz.n, N = n * n, diag = pz.diag;
        var tipDefault = diag ? '一樣形狀、顏色的，斜角也不能相鄰' : '形狀一樣、顏色一樣的，都不能相鄰';   /* 說明文字只放一行（V1.47：盤面放大後，下面的空間要留給圖形清單） */
        api.info = pz;                                  /* 把這一關的題目資料掛在 api.info，測試與 debug 用（玩家看不到） */
        console.log('[形色不相鄰] 第 ' + level + ' 關：' + n + '×' + n + (diag ? '（含斜角）' : '') + '，先放好 ' + pz.given.filter(function (v) { return v >= 0; }).length + ' 個');  /* 在瀏覽器主控台（按 F12）印出這一關的出題內容，方便除錯與驗證 */
        var W = stage.clientWidth || 472, H = stage.clientHeight || 667;
        var lay = layoutFor(W, H, n, pz.given.filter(function (v) { return v < 0; }).length);   /* 版面（V1.47）：盤面寬度＝畫面的 96%、正方形；清單每顆多大由剩下的高度決定 */
        var g = pz.given.slice(), hinted = {}, pick = -1, hintsLeft = HINTS, solved = false, flagged = -1, dead = false;

        var wrap = h('div', { 'class': 'shapegrid-wrap' });  /* wrap：整個遊戲畫面的外框容器；下面建好的各個區塊（盤面、按鈕…）都放進它，最後再整個放進舞台 */
        var board = h('div', { 'class': 'shapegrid-board' });  /* board：盤面（所有格子都放在裡面） */
        board.style.setProperty('--shapegrid-n', n);    /* style.setProperty('--名稱', 值)：用 JS 設定 CSS 變數，CSS 裡用 var(--名稱) 取用（把算好的尺寸交給樣式） */
        board.style.setProperty('--shapegrid-board', lay.board + 'px');   /* 盤面（含外框）的邊長：寬、高都用它，所以一定是正方形；格子由 css 用 1fr 平分 */
        var cells = [];
        for (var k = 0; k < N; k++) {
            var cl = h('div', { 'class': 'shapegrid-cell' });
            (function (kk) { kit.onTap(cl, function () { tapCell(kk); }); })(k);  /* 用立即執行函式存住這一次迴圈的變數（不這樣寫，每個元素點下去都會拿到迴圈結束時的值） */
            board.appendChild(cl); cells.push(cl);
        }
        var tip = h('div', { 'class': 'shapegrid-tip', text: tipDefault });  /* tip：盤面下方的提示文字（操作說明、出錯的原因會寫在這裡） */
        var tray = h('div', { 'class': 'shapegrid-tray' });
        tray.style.setProperty('--shapegrid-chip', lay.size + 'px');   /* 清單每顆的邊長、整個清單的寬與高：交給 css 用 var() 取用 */
        tray.style.setProperty('--shapegrid-tray-w', lay.trayW + 'px');
        tray.style.setProperty('--shapegrid-tray-h', lay.trayH + 'px');
        var tools = h('div', { 'class': 'shapegrid-tools' });
        var btnHint = h('button', { 'class': 'btn btn--line shapegrid-tool', type: 'button', text: '提示 ' + hintsLeft });  /* 「提示」按鈕（文字會顯示還剩幾次提示） */
        var btnReset = h('button', { 'class': 'btn btn--line shapegrid-tool', type: 'button', text: '重來' });  /* 「重來」按鈕 */
        kit.onTap(btnHint, useHint);                    /* kit.onTap(元素, 函式)：幫元素綁定「點一下」的動作（手機觸控與電腦滑鼠通用，反應比一般 click 快） */
        kit.onTap(btnReset, reset);
        if (HINTS > 0 && kit.hintsAllowed(level)) tools.appendChild(btnHint);   /* 提示次數 HINTS 設成 0，或已經過了前 kit.HINT_LEVELS（4）關，就連提示按鈕都不放（V1.47） */
        tools.appendChild(btnReset);
        wrap.appendChild(board); wrap.appendChild(tip); wrap.appendChild(tray); wrap.appendChild(tools);
        stage.appendChild(wrap);                        /* 把整個遊戲區放進舞台（放進去，畫面上才看得到） */

        /* 重畫畫面：依目前的狀態（選中了什麼、填了什麼、對或錯…）更新每個元素的外觀 */
        function paint() {
            var vs = violations(g, n, diag), bad = {};
            vs.forEach(function (v) { bad[v.a] = true; bad[v.b] = true; });
            for (var k = 0; k < N; k++) {
                var el = cells[k], cls = 'shapegrid-cell';
                if (pz.given[k] >= 0) cls += ' shapegrid-cell--given';
                else if (hinted[k]) cls += ' shapegrid-cell--hinted';
                else if (g[k] < 0) cls += ' shapegrid-cell--empty';
                if (bad[k]) cls += ' shapegrid-cell--bad';
                if (k === flagged) cls += ' shapegrid-cell--flag';
                if (solved) cls += ' shapegrid-cell--ok';
                el.className = cls;
                el.innerHTML = '';                      /* innerHTML = ''：把元素裡面的東西全部清掉 */
                if (g[k] >= 0) el.appendChild(shapeSvg(shapeOf(g[k], n), colorOf(g[k], n)));
            }
            tray.innerHTML = '';
            var used = {}; g.forEach(function (p) { if (p >= 0) used[p] = true; });
            for (var p = 0; p < N; p++) {
                if (used[p]) continue;
                var b = h('div', { 'class': 'shapegrid-chip' + (p === pick ? ' shapegrid-chip--sel' : '') });
                b.appendChild(shapeSvg(shapeOf(p, n), colorOf(p, n)));
                (function (pp) { kit.onTap(b, function () { if (!solved && !dead) { pick = pick === pp ? -1 : pp; paint(); } }); })(p);
                tray.appendChild(b);
            }
            if (!solved) tip.textContent = vs.length ? whyText(vs[0], g, n) : (pick >= 0 ? '再點一個空格放進去' : tipDefault);  /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
            tip.className = 'shapegrid-tip' + (vs.length && !solved ? ' shapegrid-tip--bad' : '');
        }
        function tapCell(k) {
            if (solved || dead || pz.given[k] >= 0 || hinted[k]) return;
            flagged = -1;
            if (pick >= 0) { g[k] = pick; pick = -1; }
            else if (g[k] >= 0) g[k] = -1;
            else { tip.textContent = '先點下面的一個圖形'; return; }
            paint();
            if (g.every(function (p) { return p >= 0; }) && !violations(g, n, diag).length) win();  /* every：陣列裡「每一個」元素都符合條件才回傳 true */
        }
        /* 提示：標出一個線索，並扣掉一次提示次數（次數上限在參數區的 HINTS） */
        function useHint() {
            if (solved || dead || hintsLeft <= 0) return;
            var r = solve(g, n, null, NODE_LIMIT, diag), k;
            if (r.sol) {
                for (k = 0; k < N; k++) if (g[k] < 0) break;
                if (k >= N) return;
                hintsLeft--; btnHint.textContent = '提示 ' + hintsLeft; btnHint.disabled = hintsLeft <= 0;
                g[k] = r.sol[k]; hinted[k] = true; pick = -1;
                paint(); tip.textContent = '黃框的這一格替你放好了';
                if (g.every(function (p) { return p >= 0; }) && !violations(g, n, diag).length) win();
                return;
            }
            /* 目前的擺法擺不完：用「先放好的＋提示放的」找一種擺法，標出跟它不一樣的那一格 */
            var base = g.map(function (p, q) { return pz.given[q] >= 0 || hinted[q] ? p : -1; });  /* map：把陣列的每個元素轉換成別的東西，回傳新陣列 */
            var r2 = solve(base, n, null, NODE_LIMIT, diag), target = r2.sol || pz.sol;
            for (k = 0; k < N; k++) if (g[k] >= 0 && pz.given[k] < 0 && !hinted[k] && g[k] !== target[k]) break;
            if (k >= N) return;
            hintsLeft--; btnHint.textContent = '提示 ' + hintsLeft; btnHint.disabled = hintsLeft <= 0;
            flagged = k; paint();
            tip.textContent = '擺不完了：把閃動的那一格先拿起來';
        }
        /* 重來：把這一題恢復成剛開始的樣子 */
        function reset() {
            if (solved || dead) return;
            g = pz.given.map(function (p, q) { return hinted[q] ? g[q] : p; });
            pick = -1; flagged = -1; paint();
        }
        /* 時間到：把正確答案擺上去（黃框），結算 */
        function timeUp() {
            if (solved || dead) return;
            dead = true; pick = -1; flagged = -1;
            for (var k = 0; k < N; k++) if (pz.given[k] < 0 && g[k] !== pz.sol[k]) { g[k] = pz.sol[k]; hinted[k] = true; }
            paint();
            tip.textContent = '時間到了！黃框的是正確答案';
            tip.className = 'shapegrid-tip';
            kit.flash(stage, false, api.my);            /* kit.flash(舞台, 對或錯, 計時器)：畫面閃一下綠光（答對）或紅光（答錯） */
            api.fail({ delay: FAIL_HOLD_MS, lines: ['時間到了'] });  /* api.fail({ delay, lines })：宣告「失敗」，delay 毫秒後進結算畫面，lines 是結算要多寫的說明行 */
        }
        /* 過關：鎖住畫面、顯示成功效果，並呼叫 api.pass 進下一關（或結算） */
        function win() {
            api.stopTimer();
            solved = true; pick = -1; paint();
            tip.textContent = '全部擺好了，沒有相鄰的！';
            kit.flash(stage, true, api.my);
            api.pass({ delay: PASS_DELAY_MS });         /* api.pass({ delay })：宣告「過關」，delay 毫秒後進下一關（最後一關則進結算） */
        }
        /* 給測試／debug 用：api.solve 自動走出正解、api.wrong 故意走錯一步、api.state 回報目前狀態（瀏覽器自動測試會呼叫它們，玩家用不到）。 */
        api.solve = function () { g = pz.sol.slice(); paint(); win(); };
        api.wrong = function () {           /* 驗證用：放一個跟鄰居衝突的 */
            for (var k = 0; k < N; k++) if (pz.given[k] < 0) {
                var nb = neighbors(k, n, diag).filter(function (q) { return g[q] >= 0; })[0];
                if (nb == null) continue;
                var used = {}; g.forEach(function (p) { if (p >= 0) used[p] = true; });
                for (var p = 0; p < N; p++) if (!used[p] && !canTouch(p, g[nb], n)) { g[k] = p; paint(); return; }
            }
        };
        api.state = function () { return { g: g.slice(), pick: pick, solved: solved, hintsLeft: hintsLeft, dead: dead }; };
        api.timeout = timeUp;
        api.timer(Math.round(timeFor(level, pz.given.filter(function (v) { return v < 0; }).length) * 1000), timeUp);  /* 開始倒數（畫面上方的時間條）：時間到就呼叫後面那個函式 */
        paint();
    }

    /* 遊戲登記資料：id 代號、name 選單上的名稱、rule 玩法說明（**包起來的是粗體重點）、mount 進場函式、score 成績規格、test 給單元測試用的內部函式。 */
    var G = {
        id: ID,
        name: '形色不相鄰',
        rule: '九宮格（之後是 16 格、25 格）。下面有一盒圖形，**每種形狀配每種顏色剛好一個**。把全部的圖形擺進格子：**形狀一樣或顏色一樣的兩個，不可以左右相鄰，也不可以上下相鄰**，後面的關卡**連斜角也不能相鄰**，隨手亂擺會卡死，要推理。**每一題的答案只有一種**，先放好的圖形（淺灰色底、粗黑框）不能動。點下面的圖形，再點格子放進去；點自己放的圖形可以拿回來，違規的兩格會變紅。每一關有時間限制（上面的時間條，空格越多給的時間越長），時間到了也算失敗；只有前 4 關有「提示」按鈕；全部擺完而且沒有違規就過關，成績是解開幾題。',
        mount: mount,
        score: SCORE,
        /* test：把內部函式與參數交給單元測試（test/reaction/ 底下的 t_*.js）使用，遊戲本身不會用到。 */
        test: {
            layoutFor: layoutFor, BOARD_FRAC: BOARD_FRAC, CHIP_MAX: CHIP_MAX, CHIP_MIN: CHIP_MIN, CHIP_GAP: CHIP_GAP,
            stageOf: stageOf, timeFor: timeFor, TIME_BASE: TIME_BASE, TIME_CELL: TIME_CELL, shapeOf: shapeOf, colorOf: colorOf, canTouch: canTouch, neighbors: neighbors, violations: violations, solve: solve, search: search, countSolutions: countSolutions, isUnique: isUnique,
            makePuzzle: makePuzzle, makeOne: makeOne, stepByStep: stepByStep, easyPFor: easyPFor, EASY_P: EASY_P, whyText: whyText, rating: rating, STAGES: STAGES, RAMP_LEVELS: RAMP_LEVELS, HINTS: HINTS, NODE_LIMIT: NODE_LIMIT, MAX_LEVEL: MAX_LEVEL, SHAPES: SHAPES, COLORS: COLORS
        }
    };
    /* 把這款遊戲登記給選單（沒有這行，選單就看不到它） */
    Reaction.register(G);
})();
