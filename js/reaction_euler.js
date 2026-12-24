/* ═══════════════════════════════════════════════════════════════════
   reaction_euler.js — 秒反應・一筆畫（原名「能一筆畫嗎」）
   樣式：css/games/reaction_euler.css（這款專屬的 class 一律以「euler-」開頭；共用元件在 css/reaction_common.css）
   V1.65（玩家意見：「判斷能不能」不好玩）改成真的畫：畫面出現一個「一定能一筆畫完」的圖形（由點和線構成），
   玩家用手指從某個點出發，拖曳經過每一條線，不重複走同一條線、手指不離開畫面，把全部的線畫完才過關。
   關卡制，手指提早離開、時間到就結束，成績＝連續畫完幾題。
   ───────────────────────────────────────────────────────────────────
   · 規律（歐拉）：圖形連通，而且「奇數度的點」有 0 個或 2 個 → 能一筆畫。有 2 個奇數點時，一定要從其中一個出發、在另一個結束；
     0 個時從哪裡出發都行（會回到起點）。玩家不用懂這個名詞，卡住了自然會發現要換起點（遊戲規則文字有提示）。
   · 難度（V1.71 重做）：這款的重點是「從哪裡出發」，所以照這個順序教：
       第 1～LOOP_TO 題    一個圈圈：從哪裡開始、往哪邊走都畫得完（先感受一筆畫完的爽快）；
       第 3～TAIL_TO 題    有「尾巴」（只連著 1 條線的點）：一定要從尾巴開始，看一眼就知道；
       第 7 題起           沒有尾巴了，起點藏在連著 3 條（或 5 條）線的點裡；
                           人習慣從左上角開始，所以左上角剛好是對的起點的題目越來越少（CORNER_P）。
     就算起點對了，隨便走也會走進死路：walkRate 讓電腦「從對的起點隨便走」WALKS 次，算出走得完的比例，
     只收比 WALK_MAX（鋸齒曲線 kit.wave，九成 → 三成）更低的圖，越後面越要先看清楚再走。
   · 圖形長在 4×4 格點上：線連接水平／垂直／斜向相鄰的點，每個格子最多一條斜線（不交叉），
     所以所有線的交會處都有點。
   · 邊數 EDGES 6→20（線性）；限時 ＝ TIME_BASE_S ＋ TIME_PER_EDGE_S × 邊數（線越多給越久）。
   · 操作：手指按在某個點上開始；拖曳到「有線相連、還沒畫過的」相鄰點，就畫出那一條線（沿路經過的點會一個一個接上）；
     拖回上一個點＝收回最後一條線（卡住時用）；全部的線都畫完＝立刻過關；手指提早離開＝失敗。
   · 失敗時（提早放開、時間到）：玩家畫的線清掉，從起點開始把一種正確的畫法一條一條畫出來（penRoute：粗綠線＋黑色箭頭），
     動畫畫完停 HOLD_MS（2 秒）才出現結算；過關時停一下（HOLD_PASS_MS）再進下一題。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    /* 新手導讀：整個檔案包在 (function () { ... })(); 裡（叫「立即執行函式」），裡面的變數都是這個檔案私有的，不會跟別的遊戲檔案的同名變數打架。
       檔案由上往下大致分成：① 參數區（標題寫著可以自己調整的參數：難度、秒數、文字大多在這）；② 純函式（只做計算、不碰畫面：出題、判斷對錯，單元測試直接測它們）；③ 畫面（mount 是進場、setup 是每一關開始時呼叫，負責把畫面建出來並處理點擊）。
       最後的 Reaction.register(G) 把這款遊戲「登記」給選單（沒有這行，選單就看不到它）。'use strict' 是嚴格模式：打錯變數名稱會直接報錯，而不是默默建立新變數。
       這款遊戲的代號是 'euler'：選單、成績、存檔都靠它；樣式在 css/games/reaction_euler.css，裡面的 class 名稱一律以 euler- 開頭。 */
    'use strict';

    var ID = 'euler';                                   /* 這款遊戲的代號：選單、成績、存檔、CSS class 前綴都用它 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 題', label: '連續答對', min: 1, max: 90 };  /* 成績規格：better（max＝越大越好、min＝越小越好）、decimals 小數位數、format 顯示格式、label 名稱、min／max 合理範圍（超出範圍的成績不會送排行榜） */
    var h = UI.h, kit = Reaction.kit;                   /* h：建立網頁元素的小工具；kit：闖關遊戲共用的工具箱 */

    /* ═══ 可以自己調的參數 ═══ */
    var RAMP_LEVELS = 30;                       /* 幾題之後難度到頂 */
    var MAX_LEVEL = 90;                             /* 最後一關：過了第 90 關就算全破（也是成績的上限） */
    var EDGES = [6, 20];                        /* 邊數：第 1 題 → 到頂 */
    var TIME_BASE_S = 10, TIME_PER_EDGE_S = 1.2;    /* 每題限時（秒）＝ 基本秒數 ＋ 每條邊再加幾秒（V1.65 改成真的用手畫，線越多要給越久） */
    var LOOP_TO = 2, LOOP_EDGES = [4, 6];       /* 第 1～LOOP_TO 題出「一個圈圈」；圈圈有幾條線（從這個範圍隨機挑） */
    var TAIL_TO = 6, TAIL_WALK_MIN = 0.6;       /* 第 LOOP_TO＋1～TAIL_TO 題一定有「尾巴」，而且從對的起點隨便走，至少六成走得完 */
    var WALK_MAX = [0.9, 0.3];                  /* 第 TAIL_TO＋1 題起：從對的起點隨便走，走得完的比例不能超過這個數：第 1 題 → 到頂（鋸齒曲線） */
    var CORNER_P = [0.6, 0.05];                 /* 第 TAIL_TO＋1 題起：允許「左上角剛好是對的起點」的機率：第 1 題 → 到頂（鋸齒曲線） */
    var WALKS = 40;                             /* 量「隨便走走得完嗎」時，每張圖走幾次 */
    var COUNTER = [0.2, 0.6];                   /* 「看起來簡單卻不能一筆畫」的比例（只有出「不能」的圖時才用；V1.65 起遊戲裡只出「能」的圖） */
    var SIMPLE_MAX = 8;                         /* 「看起來簡單」的邊數界線 */
    var SNAP_R = 34;                            /* 手指離一個點多近（px）就算碰到它（點本身半徑 11，抓寬一點好碰到） */
    var NODE_R = 11;                            /* 點的半徑（px） */
    var STEP_MS = [120, 450], ANIM_MAX_MS = 3200;     /* 評審動畫：每畫一條線花幾毫秒（範圍）、整段動畫最久幾毫秒 */
    var HOLD_MS = 2000;                         /* 動畫畫完之後停多久才出現結算彈窗 */
    var HOLD_PASS_MS = 1000;                    /* 答對時動畫畫完停多久才進下一題 */
    var N = 4;                                  /* 格點 N×N */
    var TRIES = 4000;                               /* 出題時最多重抽幾次，抽到符合條件的圖就停 */
    var GX = 36, GY = 50, GAPX = 133, GAPY = 130;    /* 格點位置（舞台座標） */

    /* ═══ 純函式（也給 Node 測試用）═══ */
    /* 這一題的圖有幾條邊（線段）：從 EDGES 的第一個數字線性變到第二個（越多越複雜） */
    function edgesAt(level) { return Math.round(kit.ramp(level, EDGES[0], EDGES[1], RAMP_LEVELS)); }  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */
    /* 一個有 edges 條邊的圖，作答限時是多少毫秒（線越多給越久） */
    function timeFor(edges) { return Math.round((TIME_BASE_S + TIME_PER_EDGE_S * edges) * 1000); }  /* Math.round：四捨五入成整數 */
    /* 「反直覺題」（看起來複雜卻能一筆畫、看起來簡單卻不能）的比例，越後面越高 */
    function counterFrac(level) { return kit.ramp(level, COUNTER[0], COUNTER[1], RAMP_LEVELS); }
    /* 線段 a→b 的黑色箭頭（三角形，放在線段 55% 的位置，尖端指向前進方向 b）：回傳 SVG polygon 的 points */
    /* 算線段 a→b 的黑色小箭頭（三角形，放在線段 55% 的位置、尖端指向 b）：用單位向量（ux, uy）表示前進方向、垂直向量（px, py）表示左右，再算三角形的三個頂點，回傳 SVG polygon 的 points 文字 */
    function arrowPoints(a, b) {
        var dx = b.x - a.x, dy = b.y - a.y, len = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / len, uy = dy / len, px = -uy, py = ux;  /* Math.sqrt：開根號（算兩點距離時常用：勾股定理） */
        var cx = a.x + dx * 0.55, cy = a.y + dy * 0.55, L = 15, Wd = 11;
        return [(cx + ux * L).toFixed(1) + ',' + (cy + uy * L).toFixed(1), (cx - ux * L * 0.6 + px * Wd).toFixed(1) + ',' + (cy - uy * L * 0.6 + py * Wd).toFixed(1), (cx - ux * L * 0.6 - px * Wd).toFixed(1) + ',' + (cy - uy * L * 0.6 - py * Wd).toFixed(1)].join(' ');
    }
    /* 第 r 列第 c 欄的格點編號（編號 ＝ 列 × N ＋ 欄） */
    function nid(r, c) { return r * N + c; }
    /* 格點編號 → 畫面座標（x 起點 GX、間距 GAPX；y 起點 GY、間距 GAPY） */
    /* 整張圖要平移多少，才會在 N×N 格子範圍的正中央（前幾題的圖很小，不置中會擠在角落）。
       做法：找出用到的點最左、最右、最上、最下是第幾格，算出它們的中點，跟格子範圍的中點差多少就移多少 */
    function centerOff(edges) {
        var c0 = N, c1 = 0, r0 = N, r1 = 0;
        edges.forEach(function (e) {
            e.forEach(function (id) {                   /* id % N：第幾欄；Math.floor(id / N)：第幾列 */
                var c = id % N, r = Math.floor(id / N);
                c0 = Math.min(c0, c); c1 = Math.max(c1, c); r0 = Math.min(r0, r); r1 = Math.max(r1, r);
            });
        });
        return { x: (N - 1 - c0 - c1) / 2 * GAPX, y: (N - 1 - r0 - r1) / 2 * GAPY };
    }
    function posOf(id) { return { x: GX + (id % N) * GAPX, y: GY + Math.floor(id / N) * GAPY }; }  /* Math.floor：無條件捨去成整數 */
    /* 候選邊：格點相鄰（橫、直）與每個格子的兩種斜線（同一格最多選一種） */
    /* 所有「可以畫的線」（候選邊）：相鄰格點的橫線與直線，加上每個小方格裡的兩種斜線（cell 記錄它屬於哪個小方格，同一個小方格最多只能選一種斜線，免得斜線交叉） */
    function candidates() {
        var out = [], r, c;
        for (r = 0; r < N; r++) for (c = 0; c < N; c++) {
            if (c + 1 < N) out.push({ a: nid(r, c), b: nid(r, c + 1), cell: -1 });
            if (r + 1 < N) out.push({ a: nid(r, c), b: nid(r + 1, c), cell: -1 });
            if (r + 1 < N && c + 1 < N) {
                out.push({ a: nid(r, c), b: nid(r + 1, c + 1), cell: r * N + c });
                out.push({ a: nid(r, c + 1), b: nid(r + 1, c), cell: r * N + c });
            }
        }
        return out;
    }
    var CANDS = candidates();                           /* 候選邊的清單：載入時算一次，之後出題一直重複使用 */
    /* 算每個點「連著幾條線」（度數）：每條邊的兩個端點各加一 */
    function degrees(edges) { var d = {}; edges.forEach(function (e) { d[e[0]] = (d[e[0]] || 0) + 1; d[e[1]] = (d[e[1]] || 0) + 1; }); return d; }  /* forEach：對陣列的每個元素各做一次 */
    /* 找出「連著奇數條線」的點（奇數點），由小到大排好 */
    function oddNodes(edges) { var d = degrees(edges); return Object.keys(d).map(Number).filter(function (k) { return d[k] % 2 === 1; }).sort(function (x, y) { return x - y; }); }  /* filter：留下符合條件的元素，回傳新陣列 */
    /* 這些線連成一整塊嗎（連通）？用「深度優先搜尋」：先建每個點的鄰居表，從第一個點出發，用 stack（堆疊）一路走訪所有走得到的點，
       最後看是不是每個有線的點都被走到。 */
    function connected(edges) {
        if (!edges.length) return true;
        var adj = {}; edges.forEach(function (e) { (adj[e[0]] = adj[e[0]] || []).push(e[1]); (adj[e[1]] = adj[e[1]] || []).push(e[0]); });
        var start = edges[0][0], seen = {}, stack = [start]; seen[start] = true;
        while (stack.length) { var u = stack.pop(); adj[u].forEach(function (v) { if (!seen[v]) { seen[v] = true; stack.push(v); } }); }
        return Object.keys(adj).every(function (k) { return seen[k]; });  /* every：陣列裡「每一個」元素都符合條件才回傳 true */
    }
    /* 能不能「一筆畫」？尤拉（Euler）的定理：圖要連通，而且奇數點只能有 0 個（可以回到起點）或 2 個（從一個奇數點出發、到另一個奇數點結束）。
       這個遊戲的核心觀念就是這條。 */
    function isEulerian(edges) { var o = oddNodes(edges).length; return connected(edges) && (o === 0 || o === 2); }
    /* 每個格點有哪些候選邊（候選邊的索引） */
    var ADJ = (function () { var m = {}; CANDS.forEach(function (c, i) { (m[c.a] = m[c.a] || []).push(i); (m[c.b] = m[c.b] || []).push(i); }); return m; })();  /* ADJ：每個格點「有哪些候選邊」（存候選邊的索引），隨機走路時用它找下一步 */
    var EKEY = function (c) { return c.a + '-' + c.b; };  /* EKEY：把一條邊變成字串 key（"起點-終點"），用來記錄「這條邊走過了沒」 */
    /* 隨機「走一條路」：從一個點出發，每次走一條還沒走過的邊（同一格最多一條斜線），最多走 E 條。
       走過的邊所組成的圖必定可以一筆畫（它本來就是一筆走出來的），而且一定連通。 */
    /* 隨機「走一條路」：從一個點出發，每次走一條還沒走過的邊（同一個小方格最多一條斜線），最多走 E 條。走出來的圖一定連通、而且一定能一筆畫（本來就是一筆走出來的） */
    function randomTrail(E, rand) {
        rand = rand || Math.random;                     /* 沒有傳亂數函式就用 Math.random（測試時可以傳固定的亂數，結果才能重現） */
        var cur = kit.randInt(0, N * N - 1, rand), used = {}, cells = {}, edges = [];  /* kit.randInt(最小, 最大, rand)：隨機整數（含最小與最大） */
        while (edges.length < E) {
            var opts = ADJ[cur].filter(function (i) {
                var c = CANDS[i];
                if (used[EKEY(c)]) return false;
                if (c.cell >= 0 && cells[c.cell] && cells[c.cell] !== EKEY(c)) return false;
                return true;
            });
            if (!opts.length) break;
            var c = CANDS[kit.pick(opts, rand)];        /* kit.pick(陣列, rand)：從陣列隨機挑一個元素 */
            used[EKEY(c)] = true; if (c.cell >= 0) cells[c.cell] = EKEY(c);
            edges.push([c.a, c.b]); cur = c.a === cur ? c.b : c.a;
        }
        return edges;
    }
    /* 在現有的點上再加一條邊（不重複、不違反斜線規則）；加不了回傳 null */
    /* 在現有圖形的點上再加一條邊（不重複、不違反斜線規則），加不了回傳 null——用來把「能一筆畫的圖」改成「不能」 */
    function addEdge(edges, rand) {
        var nodes = {}, have = {}, cells = {};
        edges.forEach(function (e) { nodes[e[0]] = nodes[e[1]] = true; have[Math.min(e[0], e[1]) + '-' + Math.max(e[0], e[1])] = true; });
        edges.forEach(function (e) {
            CANDS.forEach(function (c) { if (c.cell >= 0 && ((c.a === e[0] && c.b === e[1]) || (c.a === e[1] && c.b === e[0]))) cells[c.cell] = true; });
        });
        var opts = CANDS.filter(function (c) {
            if (have[Math.min(c.a, c.b) + '-' + Math.max(c.a, c.b)]) return false;
            if (c.cell >= 0 && cells[c.cell]) return false;
            return nodes[c.a] || nodes[c.b];
        });
        if (!opts.length) return null;
        var c = kit.pick(opts, rand);
        return [c.a, c.b];
    }
    /* 從 start 出發「隨便走」（每到一個點就隨機挑一條還沒走過的線），走到沒路為止；回傳是不是全部走完了 */
    function randomWalk(adj, total, start, rand) {
        var used = {}, cur = start, n = 0;
        for (;;) {
            var opts = adj[cur].filter(function (x) { return !used[x.id]; });
            if (!opts.length) return n === total;
            var nx = kit.pick(opts, rand); used[nx.id] = true; n++; cur = nx.to;
        }
    }
    /* 從「對的起點」（奇數點；沒有奇數點就是每個點都可以）隨便走 WALKS 次，走得完的比例：越低代表死路越多、越要先想清楚 */
    function walkRate(edges, rand) {
        var adj = {}; edges.forEach(function (e, i) { (adj[e[0]] = adj[e[0]] || []).push({ to: e[1], id: i }); (adj[e[1]] = adj[e[1]] || []).push({ to: e[0], id: i }); });
        var from = oddNodes(edges), k = 0; if (!from.length) from = Object.keys(adj).map(Number);
        for (var i = 0; i < WALKS; i++) if (randomWalk(adj, edges.length, from[i % from.length], rand)) k++;
        return k / WALKS;
    }
    /* 最靠左上角的點：很多人習慣從這裡開始 */
    function cornerNode(edges) {
        return Object.keys(degrees(edges)).map(Number).sort(function (a, b) { return (Math.floor(a / N) + a % N) - (Math.floor(b / N) + b % N) || a - b; })[0];
    }
    /* 這張「能一筆畫」的圖適不適合這一題（規則見檔案開頭的「難度」） */
    function fits(level, edges, rand, cornerOk) {
        var d = degrees(edges), odd = oddNodes(edges);
        if (level <= LOOP_TO) return !odd.length && Object.keys(d).every(function (k) { return d[k] === 2; });        /* 每個點都剛好 2 條線＝一個圈圈 */
        var tail = odd.some(function (k) { return d[k] === 1; });
        if (level <= TAIL_TO) return tail && walkRate(edges, rand) >= TAIL_WALK_MIN;
        if (tail || (!cornerOk && odd.indexOf(cornerNode(edges)) >= 0)) return false;
        return walkRate(edges, rand) <= kit.wave(level, WALK_MAX[0], WALK_MAX[1], RAMP_LEVELS);      /* kit.wave(關卡, 起始值, 到頂值, 到頂關卡)：鋸齒難度，整體越來越難、每 5 題有一題喘息 */
    }
    /* 出題：回傳 { edges, odd, yes, counter }。
       「能」＝隨機走一條路（邊數接近目標）；「不能」＝走一條路再加幾條邊，直到奇數點 ≥ 4 個。 */
    /* 出題：回傳 { edges, odd 奇數點, yes 能不能一筆畫, counter 是不是反直覺題 }。
       「能」＝隨機走一條路（邊數接近目標）；「不能」＝走一條路再加幾條邊，直到奇數點 ≥ 4 個。「能」的圖還要符合這一題的難度（fits）；反直覺題：簡單卻不能（邊數 ≤ SIMPLE_MAX）。
       試 TRIES 次都不行就用保底圖（房子＝能、十字星＝不能）。 */
    function makeGraph(level, rand, wantYes) {
        rand = rand || Math.random;
        if (wantYes == null) wantYes = rand() < 0.5;
        var E = edgesAt(level), counter = rand() < counterFrac(level), mode = null;
        if (counter && !wantYes) mode = 'simpleNo';
        var e = E, spare = null, cornerOk = rand() < kit.wave(level, CORNER_P[0], CORNER_P[1], RAMP_LEVELS);   /* spare：邊數對、但還沒符合難度的圖，真的找不到時就用它 */
        if (mode === 'simpleNo') e = Math.max(5, Math.min(E, SIMPLE_MAX));
        for (var t = 0; t < TRIES; t++) {
            if (wantYes && level <= LOOP_TO) e = kit.randInt(LOOP_EDGES[0], LOOP_EDGES[1], rand);
            var edges = randomTrail(wantYes ? e : e - 1, rand), k;
            if (wantYes) {
                if (edges.length < e - 1) continue;
                if (!fits(level, edges, rand, cornerOk)) { spare = edges; continue; }
            } else {
                if (edges.length < e - 3) continue;
                for (k = 0; k < 4 && oddNodes(edges).length < 4; k++) { var add = addEdge(edges, rand); if (!add) break; edges.push(add); }
                if (oddNodes(edges).length < 4) continue;
                if (mode === 'simpleNo' && edges.length > SIMPLE_MAX) continue;
            }
            return { edges: edges, odd: oddNodes(edges), yes: isEulerian(edges), counter: mode != null };
        }
        if (wantYes && spare) return { edges: spare, odd: oddNodes(spare), yes: true, counter: false, spare: true };
        /* 保底：房子（能，奇數點 2 個）／十字星（不能，奇數點 4 個） */
        var house = [[5, 6], [6, 10], [10, 9], [9, 5], [1, 5], [1, 6]];
        var star = [[5, 1], [5, 4], [5, 6], [5, 9]];
        var fb = wantYes ? house : star;
        return { edges: fb, odd: oddNodes(fb), yes: isEulerian(fb), counter: false };
    }
    /* 一筆畫路線（Hierholzer）：回傳點的順序（長度 邊數＋1）；不是歐拉圖回傳 null */
    /* Hierholzer 演算法：算出一筆畫的實際路線（點的順序），不是尤拉圖就回傳 null。做法：從奇數點（沒有就任一點）出發，用 stack 一直往沒走過的邊走，
       走到死路就把這個點放進結果、退回上一個點，最後把結果反過來就是一條走過所有邊各一次的路。 */
    function eulerPath(edges) {
        if (!isEulerian(edges)) return null;
        var adj = {};
        edges.forEach(function (e, i) { (adj[e[0]] = adj[e[0]] || []).push({ to: e[1], id: i }); (adj[e[1]] = adj[e[1]] || []).push({ to: e[0], id: i }); });
        var odd = oddNodes(edges), start = odd.length ? odd[0] : edges[0][0], used = {}, stack = [start], path = [];
        while (stack.length) {
            var u = stack[stack.length - 1], list = adj[u];
            while (list.length && used[list[list.length - 1].id]) list.pop();
            if (!list.length) { path.push(stack.pop()); }
            else { var nx = list.pop(); used[nx.id] = true; stack.push(nx.to); }
        }
        return path.reverse();
    }
    /* 評審動畫的畫線路線：從起點開始一條一條畫。能一筆畫（歐拉圖）→ 用 eulerPath，全部都是新的線（kind 'new'）；
       不能 → 從奇數點出發，優先走沒畫過的線；走到死路（這個點沒有沒畫過的線了）就沿最短路徑「重複走已經畫過的線」
       （kind 'repeat'）走到還有沒畫過的線的點，再繼續。回傳 { steps: [{ a, b, kind }], repeats: 重複走的線數 }。
       每一步的起點都是上一步的終點（筆不離開）。 */
    /* 評審動畫的畫線順序：能一筆畫就直接用 eulerPath（全部是新的線）；不能的話，從奇數點出發、優先走沒畫過的線，走到死路時用 BFS（廣度優先搜尋）
       找最近的「還有沒畫過的線」的點，沿路「重複走已經畫過的線」過去（標成 repeat，動畫裡會用不同顏色），再繼續。回傳 { steps 每一步 {a, b, kind}, repeats 重複走了幾條 }。 */
    function penRoute(edges) {
        var steps = [], path = eulerPath(edges), i, k;
        if (path) {
            for (i = 1; i < path.length; i++) steps.push({ a: path[i - 1], b: path[i], kind: 'new' });
            return { steps: steps, repeats: 0 };
        }
        var adj = {}, used = {}, left = edges.length;
        edges.forEach(function (e, id) { (adj[e[0]] = adj[e[0]] || []).push({ to: e[1], id: id }); (adj[e[1]] = adj[e[1]] || []).push({ to: e[0], id: id }); });
        /* 這個點還有沒畫過的線嗎 */
        function hasFree(u) { return adj[u].some(function (x) { return !used[x.id]; }); }  /* some：陣列裡「只要有一個」元素符合條件就回傳 true */
        var odd = oddNodes(edges), cur = odd.length ? odd[0] : edges[0][0], repeats = 0, guard = 0;
        while (left > 0 && guard++ < 500) {
            var free = adj[cur].filter(function (x) { return !used[x.id]; });
            if (free.length) { var nx = free[0]; used[nx.id] = true; left--; steps.push({ a: cur, b: nx.to, kind: 'new' }); cur = nx.to; continue; }
            /* 死路：BFS 找最近的、還有沒畫過的線的點，沿路重複走 */
            var prev = {}, queue = [cur], seen = {}, goal = null; seen[cur] = true;
            while (queue.length && goal == null) {
                var u = queue.shift();
                for (k = 0; k < adj[u].length; k++) {
                    var v = adj[u][k].to; if (seen[v]) continue;
                    seen[v] = true; prev[v] = u; queue.push(v);
                    if (hasFree(v)) { goal = v; break; }
                }
            }
            if (goal == null) break;                                           /* 圖不連通（不會發生在本遊戲的題目裡） */
            var way = []; for (var x = goal; x !== cur; x = prev[x]) way.push(x); way.reverse();
            way.forEach(function (to) { steps.push({ a: cur, b: to, kind: 'repeat' }); repeats++; cur = to; });
        }
        return { steps: steps, repeats: repeats };
    }
    /* 結算畫面的評語：依成績回傳一句話 */
    function rating(n) {
        if (n >= 40) return '一筆畫大師！';
        if (n >= 25) return '高手！';
        if (n >= 12) return '不錯喔！';
        if (n >= 5) return '再接再厲！';
        return '提示：從「連著奇數條線」的點出發，再來一次！';
    }

    /* 玩家畫的路線的判斷（純函式，也給 Node 測試用）：
       這一題的所有邊 edges；玩家目前的路線 trail（點的編號，依序）。
       edgeKey(a, b)：一條邊的名字（小的編號在前）。
       tryStep(edges, trail, n)：手指碰到點 n 時，路線會怎麼變——
         · 'undo'：n 是上一個點（拖回去）→ 收回最後一條線；
         · 'add'：n 跟目前所在的點有線相連、而且那條線還沒畫過 → 多畫一條；
         · 'none'：其他情形（沒有線相連、那條線畫過了、n 就是目前的點…）→ 什麼都不做。 */
    function edgeKey(a, b) { return Math.min(a, b) + '-' + Math.max(a, b); }
    function tryStep(edges, trail, n) {
        if (!trail.length) return 'none';
        var cur = trail[trail.length - 1];
        if (n === cur) return 'none';
        if (trail.length >= 2 && trail[trail.length - 2] === n) return 'undo';
        var key = edgeKey(cur, n), has = false, k;
        for (k = 0; k < edges.length; k++) if (edgeKey(edges[k][0], edges[k][1]) === key) { has = true; break; }
        if (!has) return 'none';
        for (k = 1; k < trail.length; k++) if (edgeKey(trail[k - 1], trail[k]) === key) return 'none';      /* 這條線已經畫過了 */
        return 'add';
    }
    /* 路線 trail 有沒有把 edges 的每一條線都畫完（每條剛好一次） */
    function allDrawn(edges, trail) { return trail.length === edges.length + 1; }

    /* mount：選單按下這款遊戲時會呼叫它。把「闖關」的流程（第幾關、過關、失敗、結算、最佳紀錄）交給共用骨架 kit.run，我們只提供 setup（每一關怎麼畫）、rating（評語）等小零件。 */
    function mount(root, ctx) {
        kit.run(root, ctx, {
            id: ID, G: G, maxLevel: MAX_LEVEL, goodAt: 8,
            head: function (lv) { return '第 ' + lv + ' 題'; },
            numText: function (v) { return v + ' 題'; },
            rating: rating,
            lines: function (S) { return ['連續畫完 ' + S.cleared + ' 題']; },
            setup: setup
        });
    }

    /* setup(api)：每一關開始時呼叫一次，負責出題並把這一關的畫面建出來。api 是共用骨架給的工具：api.stage（這一關的畫面容器）、api.level（第幾關）、
       api.after（延遲執行，換關後自動作廢）、api.timer（倒數計時）、api.pass／api.fail（過關／失敗）。 */
    function setup(api) {
        var stage = api.stage, level = api.level;       /* stage：這一關的畫面容器（要畫的東西都放進去）；level：現在是第幾關 */
        var q = makeGraph(level, api.rand, true);       /* 一定是「能一筆畫」的圖 */
        api.info = q;                                   /* 把這一關的題目資料掛在 api.info，測試與 debug 用（玩家看不到） */
        var limit = timeFor(q.edges.length);
        var off = centerOff(q.edges);                   /* 整張圖平移到畫面中間 */
        function at(id) { var p = posOf(id); return { x: p.x + off.x, y: p.y + off.y }; }   /* 第 id 個點畫在畫面的哪裡（這一關都用它，不要直接用 posOf） */
        console.log('[一筆畫] 第 ' + level + ' 題：' + q.edges.length + ' 條邊，奇數點 ' + q.odd.length + ' 個，限時 ' + limit + ' ms');  /* 在瀏覽器主控台（按 F12）印出這一關的出題內容，方便除錯與驗證 */

        var W = stage.clientWidth || 472, H = stage.clientHeight || 640;
        var svg = kit.svg('svg', { 'class': 'euler-svg', viewBox: '0 0 ' + W + ' ' + H, width: W, height: H }, stage);  /* kit.svg(標籤, 屬性, 父元素)：建立 SVG 向量圖形元素（形狀、線條…），畫圖用，放大縮小不會糊 */
        var gl = kit.svg('g', {}, svg);                 /* gl：放所有（灰黑色）線段；mineLayer：玩家畫的線；routeLayer：失敗時的正確畫法動畫 */
        var mineLayer = kit.svg('g', {}, svg);
        var routeLayer = kit.svg('g', {}, svg);
        q.edges.forEach(function (e) { var a = at(e[0]), b = at(e[1]); kit.svg('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, 'class': 'euler-edge' }, gl); });  /* forEach：對陣列的每個元素各做一次 */
        var deg = degrees(q.edges), dots = {};
        Object.keys(deg).forEach(function (k) { var p = at(Number(k)); dots[k] = kit.svg('circle', { cx: p.x, cy: p.y, r: NODE_R, 'class': 'euler-node' }, svg); });
        var live = kit.svg('line', { 'class': 'euler-live', x1: 0, y1: 0, x2: 0, y2: 0, visibility: 'hidden' }, svg);   /* 手指正在拖的那一小段（從目前的點到手指） */
        var msg = h('div', { 'class': 'euler-msg', text: '用手指從一個點出發，拖過每一條線；不重複走、手指不離開' });
        stage.appendChild(msg);                         /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
        api.timer(limit, function () { finish(false, '時間到！'); });  /* 開始倒數（畫面上方的時間條）：時間到就失敗 */

        /* 玩家的路線：trail＝經過的點（依序）；segs＝畫出來的線（每一條對應 trail 的一段，收回時用） */
        var trail = [], segs = [], done = false, activeId = null, finger = null, hint = null;
        function hideHint() { if (hint) { hint.remove(); hint = null; } }
        function mark() {                               /* 走過的點填色、目前所在的點用粗框標起來 */
            Object.keys(dots).forEach(function (k) { dots[k].classList.remove('euler-node--cur'); dots[k].classList.toggle('euler-node--on', trail.indexOf(Number(k)) >= 0); });  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
            if (trail.length) dots[trail[trail.length - 1]].classList.add('euler-node--cur');
        }
        /* 手指碰到點 n：照 tryStep 的判斷，多畫一條線或收回最後一條 */
        function touchNode(n) {
            if (done) return;
            var act = tryStep(q.edges, trail, n);
            if (act === 'add') {
                var a = at(trail[trail.length - 1]), b = at(n);
                segs.push(kit.svg('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, 'class': 'euler-mine' }, mineLayer));
                trail.push(n);
                Sfx.play('tick');                       /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
                mark();
                if (allDrawn(q.edges, trail)) finish(true);
            } else if (act === 'undo') {
                var last = segs.pop(); if (last && last.parentNode) last.parentNode.removeChild(last);
                trail.pop();
                Sfx.play('tick');
                mark();
            }
        }
        /* 把螢幕座標轉成畫布座標 */
        function localPt(e) {
            var r = svg.getBoundingClientRect();        /* getBoundingClientRect：取得元素在螢幕上的位置與大小（算點擊位置、版面用） */
            return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
        }
        /* 離 (x, y) 最近、而且在 SNAP_R 以內的點（沒有回傳 −1） */
        function nodeNear(x, y) {
            var best = -1, bd = SNAP_R * SNAP_R;
            Object.keys(dots).forEach(function (k) {
                var p = at(Number(k)), dx = p.x - x, dy = p.y - y, d = dx * dx + dy * dy;
                if (d <= bd) { bd = d; best = Number(k); }
            });
            return best;
        }
        function onDown(e) {
            if (done || activeId != null) return;
            var p = localPt(e), n = nodeNear(p.x, p.y);
            if (n < 0) return;                          /* 要按在某個點上才能開始 */
            e.preventDefault();                         /* preventDefault：取消瀏覽器的預設動作（例如拖曳時的捲動、文字選取） */
            activeId = e.pointerId; finger = p; hideHint();
            try { svg.setPointerCapture(e.pointerId); } catch (err) { }  /* setPointerCapture：手指移出元素範圍後，仍然持續收到這個元素的移動事件（拖曳才不會中斷） */
            trail = [n]; mark();
            Sfx.play('tick');
        }
        function onMove(e) {
            if (done || e.pointerId !== activeId) return;
            var p = localPt(e), from = finger || p;
            var dist = Math.hypot(p.x - from.x, p.y - from.y), steps = Math.max(1, Math.ceil(dist / 8));  /* 沿著手指移動的線段每 8px 檢查一次，快速拖過也不會漏掉中間的點 */
            for (var k = 1; k <= steps && !done; k++) {
                var n = nodeNear(from.x + (p.x - from.x) * k / steps, from.y + (p.y - from.y) * k / steps);
                if (n >= 0) touchNode(n);
            }
            finger = p;
            if (!done && trail.length) {
                var c = at(trail[trail.length - 1]);
                live.setAttribute('x1', c.x); live.setAttribute('y1', c.y); live.setAttribute('x2', p.x); live.setAttribute('y2', p.y);
                live.setAttribute('visibility', 'visible');
            }
        }
        /* 手指離開：還沒畫完就失敗（「筆不離開」） */
        function onUp(e) {
            if (e.pointerId !== activeId) return;
            activeId = null; finger = null;
            live.setAttribute('visibility', 'hidden');
            if (!done) finish(false, '手指離開了，');
        }
        svg.addEventListener('pointerdown', onDown);    /* 指標事件（pointer）：手指與滑鼠通用，分成按下、移動、放開三種 */
        svg.addEventListener('pointermove', onMove);
        svg.addEventListener('pointerup', onUp);
        svg.addEventListener('pointercancel', onUp);

        /* 失敗時的動畫：玩家畫的線清掉，從起點開始把一種正確的畫法一條一條畫出來——粗綠線＋黑色箭頭。回傳整段動畫要花的毫秒數 */
        function drawRoute() {
            mineLayer.innerHTML = '';                   /* innerHTML = ''：把元素裡面的東西全部清掉 */
            Object.keys(dots).forEach(function (k) { dots[k].classList.remove('euler-node--cur'); dots[k].classList.remove('euler-node--on'); });
            var route = penRoute(q.edges), n = route.steps.length, each = Math.max(STEP_MS[0], Math.min(STEP_MS[1], ANIM_MAX_MS / Math.max(1, n)));
            route.steps.forEach(function (s, i) {
                api.after(each * i, function () {       /* api.after(毫秒, 函式)：過幾毫秒再執行；這一關結束後會自動作廢（不會跑到下一關去） */
                    var a = at(s.a), b = at(s.b);
                    kit.svg('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, 'class': 'euler-route' + (s.kind === 'repeat' ? ' euler-route--rep' : '') }, routeLayer);
                    kit.svg('polygon', { points: arrowPoints(a, b), 'class': 'euler-arrow' }, routeLayer);
                    Sfx.play('tick');
                });
            });
            return each * n;
        }
        /* 結束這一題：good＝畫完了；否則 why 是失敗原因（「時間到！」「手指離開了，」） */
        function finish(good, why) {
            if (api.over || done) return;
            done = true; api.stopTimer(); hideHint();
            live.setAttribute('visibility', 'hidden');
            msg.textContent = '';                       /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
            if (good) {
                Array.prototype.forEach.call(mineLayer.children, function (l) { l.setAttribute('class', 'euler-mine euler-mine--ok'); });
                Sfx.play('ok');
                kit.flash(stage, true, api.my);         /* kit.flash(舞台, 對或錯, 計時器)：畫面閃一下綠光或紅光 */
                api.pass({ delay: HOLD_PASS_MS });      /* api.pass({ delay })：宣告「過關」，delay 毫秒後進下一關（最後一關則進結算） */
                return;
            }
            var left = q.edges.length - (trail.length ? trail.length - 1 : 0);
            kit.flash(stage, false, api.my);
            var ms = drawRoute();
            api.after(ms + HOLD_MS, function () {
                var bad = q.odd.length && trail.length && q.odd.indexOf(trail[0]) < 0;      /* 起點就選錯了（有奇數點時，一定要從奇數點出發） */
                api.fail({ delay: 0, lines: [why + '還有 ' + left + ' 條線沒畫完（正確的畫法就是剛才的綠線）',
                    bad ? '你從連著 ' + deg[trail[0]] + ' 條線的點出發：這張圖要從連著單數條線的點（1、3、5 條）開始才畫得完' : ''].filter(function (x) { return x; }) });  /* api.fail({ delay, lines })：宣告「失敗」，delay 毫秒後進結算畫面，lines 是結算要多寫的說明行 */
            });
        }

        /* 操作提示（只在第一次玩第 1 題時）：手指＋箭頭，從正確畫法的起點出發、往第二個點拖 */
        if (level === 1 && kit.once('euler.hint')) {
            var path = eulerPath(q.edges), p0 = at(path[0]), p1 = at(path[1]);
            hint = kit.fingerHint(stage, { mode: 'drag', x: p0.x, y: p0.y, dx: p1.x - p0.x, dy: p1.y - p0.y, delay: 400, text: '從這個點出發，拖曳畫出每一條線' });  /* kit.once(key)：同一個頁面只有第一次回傳 true（用來讓提示只出現一次） */
        }

        /* 給測試／debug 用：api.solve 自動畫出正解、api.wrong 讓手指提早離開、api.state 回報目前狀態、api.touchNode 模擬手指依序碰到點（瀏覽器自動測試會呼叫它們，玩家用不到）。 */
        api.solve = function () {
            var path = eulerPath(q.edges);
            trail = [path[0]]; mark();
            for (var i = 1; i < path.length && !done; i++) touchNode(path[i]);
        };
        api.wrong = function () { if (!trail.length) { trail = [eulerPath(q.edges)[0]]; mark(); } finish(false, '手指離開了，'); };
        api.state = function () { return { trail: trail.slice(), done: done }; };
        api.touchNode = function (n) { if (!trail.length) { trail = [n]; mark(); } else touchNode(n); };
    }

    /* 遊戲登記資料：id 代號、name 選單上的名稱、rule 玩法說明（**包起來的是粗體重點）、mount 進場函式、score 成績規格、test 給單元測試用的內部函式。 */
    var G = {
        id: ID,
        name: '一筆畫',
        rule: '畫面上是一個**可以一筆畫完**的圖形。用手指按住一個點，**拖曳經過每一條線**，不能重複走同一條線，**手指也不能離開畫面**，要在時間內把全部的線畫完。卡住了，把手指拖回上一個點就能收回那條線。最重要的是從哪裡出發：先數一數每個點連著幾條線，試試從**連著單數條線（1、3、5 條）的點**開始。',
        mount: mount,
        score: SCORE,
        test: { centerOff: centerOff, posOf: posOf, penRoute: penRoute, arrowPoints: arrowPoints, HOLD_MS: HOLD_MS, HOLD_PASS_MS: HOLD_PASS_MS, STEP_MS: STEP_MS, ANIM_MAX_MS: ANIM_MAX_MS, edgesAt: edgesAt, timeFor: timeFor, TIME_BASE_S: TIME_BASE_S, TIME_PER_EDGE_S: TIME_PER_EDGE_S, SNAP_R: SNAP_R, edgeKey: edgeKey, tryStep: tryStep, allDrawn: allDrawn, counterFrac: counterFrac, posOf: posOf, candidates: candidates, degrees: degrees, oddNodes: oddNodes, connected: connected, isEulerian: isEulerian, randomTrail: randomTrail, addEdge: addEdge, makeGraph: makeGraph, eulerPath: eulerPath, rating: rating, RAMP_LEVELS: RAMP_LEVELS, MAX_LEVEL: MAX_LEVEL, EDGES: EDGES, SIMPLE_MAX: SIMPLE_MAX, N: N,
            LOOP_TO: LOOP_TO, LOOP_EDGES: LOOP_EDGES, TAIL_TO: TAIL_TO, TAIL_WALK_MIN: TAIL_WALK_MIN, WALK_MAX: WALK_MAX, CORNER_P: CORNER_P, walkRate: walkRate, cornerNode: cornerNode, fits: fits }
    };
    /* 把這款遊戲登記給選單（沒有這行，選單就看不到它） */
    Reaction.register(G);
})();
