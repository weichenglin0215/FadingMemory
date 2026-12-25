/* ═══════════════════════════════════════════════════════════════════
   reaction_lightsout.js — 秒反應・關燈
   樣式：css/games/reaction_lightsout.css（這款專屬的 class 一律以「lightsout-」開頭；共用元件在 css/reaction_common.css）
   點一盞燈，它和上下左右的燈都會「亮變暗、暗變亮」。在時間內把所有燈關掉！步數越少越完美。
   ───────────────────────────────────────────────────────────────────
   · 盤面用整數的 bit 表示（第 i 格 ＝ 第 i 個 bit，亮 ＝ 1），按第 j 格會把 toggle[j] 的那幾格反轉。
   · 從答案反推題目（所以一定有解）：從全暗開始，隨機按 k 個「不同」的格子，得到的盤面就是題目。
   · 最少步數：把「按哪些格」當成 GF(2) 上的線性方程式 A·x = 盤面，用高斯消去法（化成列簡階梯形）求出一組解，
     再列舉零空間（自由變數的所有組合）取按的格數最少的那一組。
       3×3：零空間 0 維（解唯一）；4×4：4 維（16 組解）；5×5：2 維（4 組解）。
   · 難度（V1.71 重做）：人玩這款的習慣是「看到亮的就按，哪一盞能關掉最多就先按哪一盞」。難不難，看的是這個習慣管不管用：
       habitWins(盤面)＝照這個習慣一直按，最後關不關得掉。以前沒有控制它，電腦實測照習慣玩的過關率是
       第 1～5 關 4～10%、第 6～10 關（4×4 有 16 種解法）突然變 50%、第 11 關以後又掉到 5%——第一關就難，中間反而簡單。
       現在每一關先決定「這一題讓不讓習慣過關」（habitPFor：第 1 關 100% → 到頂 5%，鋸齒曲線 kit.wave），再去找符合的題目。
       低（3×3，第 1～5 關）  第 1 關按一下就全暗，看清楚「一盞帶動五盞」；要按的都是亮著的燈。
       中（4×4，第 6～15 關；5×5，第 16～20 關）  開始有題目得先按「暗的燈」。
       高（5×5，第 21 關起）  照習慣按幾乎一定卡住；解法裡至少三到五成要按暗的燈（DARK_SHARE），得先讓它變亂才會變好。
     每一關最少要按幾下見 STEPS；盤面變大的那幾關（第 6、16 關）步數先放少。限時 60 → 120 秒（越後面要想越久，不靠縮時間變難）。
   · V1.25（玩家意見）：取消「機會」，時間到就失敗、直接結束，並把最少步數的解法疊在盤面上給你看。
   · 成績：通過的關數（越大越好）；副榜：剛好用最少步數的「完美」關數。
   ═══════════════════════════════════════════════════════════════════ */

/* （檔案結構說明見 js/reaction_sticks.js 開頭的「新手導讀」） */
(function () {
    'use strict';

    var ID = 'lightsout';

    /* 世界排行榜的成績規格（欄位說明見 js/leaderboard.js 開頭）；資料庫 MF_games 裡 lightsout 那一列要一致
       （node test/leaderboard/gen_games_sql.cjs 會從這裡產生 insert，test/reaction/t_leaderboard.js 會檢查兩邊是否一致）。 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 200 };
    var h = UI.h;
    var kit = Reaction.kit;

    /* 設定集中在這一區 */
    /* ═══ 可以自己調的參數 ═══ */
    var RAMP_LEVELS = 30;                            /* 難度升到頂的關卡：第 1 關線性變難，到第 30 關最難，之後維持不變 */
    /* 第 1 關起 3×3、第 6 關起 4×4、第 16 關起 5×5 */
    var SIZE_AT = [1, 6, 16];                 /* 第幾關開始變成 3×3、4×4、5×5 */
    /* 每一關最少要按幾下（第 1～30 關一格一個數字；第 31 關起用最後一個，喘息關少 STEPS_REST 下） */
    var STEPS = [1, 2, 2, 3, 3,  3, 3, 4, 4, 5,  4, 5, 5, 6, 6,  5, 5, 6, 7, 8,  7, 8, 9, 9, 10,  9, 10, 10, 11, 12];
    var STEPS_REST = 2;
    var HABIT_P = [1, 0.05];                  /* 「看到亮的就按」也過得了的題目占多少：第 1 關 → 到頂（鋸齒曲線） */
    var DARK_SHARE = [0, 0.5];                /* 習慣過不了的題目裡，最少步數的解法至少有多少比例要按「暗的燈」：第 1 關 → 到頂 */
    var DARK_FROM = 6;                        /* 這一關以前，要按的燈全部都是亮著的（新手看到亮的就按，一定對） */
    var TIME_START = 60, TIME_END = 120;            /* 每關限時（秒）：第 1 關 60 秒 → 到頂 120 秒（V1.71 由 60→35 改：越後面要想越久） */
    var TRIES = 1200;                         /* 出題時最多抽幾次，找到「步數、習慣過不過得了」都符合的盤面；找不到就用最接近的一題 */
    var CELL = 100;                           /* SVG 單位：一格邊長 */
    var NEXT_MS = 1500, ANSWER_MS = 2800;
    var DEMO_FIRST_MS = 1200, DEMO_STEP_MS = 1100;  /* 失敗後示範解法：第一步前停多久、之後每一步隔多久（毫秒） */           /* NEXT_MS：過關後停多久才換下一關（毫秒，1500＝1.5 秒）；ANSWER_MS：時間到、亮出答案後停多久才結算（毫秒，2800＝2.8 秒） */

    /* 純函式（也給 Node 測試用） */
    /* ═══ 純函式（也給 Node 測試用）═══ */
    /* 這一關棋盤邊長 */
    function sizeFor(level) { return level >= SIZE_AT[2] ? 5 : (level >= SIZE_AT[1] ? 4 : 3); }
    /* 這一關最少要按幾下（出題時就是打亂幾下） */
    function kFor(level) { return level <= STEPS.length ? STEPS[level - 1] : STEPS[STEPS.length - 1] - ((level - 1) % kit.WAVE_EVERY === 0 ? STEPS_REST : 0); }
    /* 這一關「照習慣按也過得了」的題目占多少 */
    function habitPFor(level) { return kit.wave(level, HABIT_P[0], HABIT_P[1], RAMP_LEVELS); }  /* kit.wave(關卡, 起始值, 到頂值, 到頂關卡)：鋸齒難度，整體越來越難、每 5 關有一個喘息關 */
    /* 這一關限時 */
    function timeFor(level) { return kit.ramp(level, TIME_START, TIME_END, RAMP_LEVELS); }  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */
    /* 【位元遮罩（bit mask）小常識】整個棋盤用一個整數表示：第 i 格的燈亮不亮就是這個整數的第 i 個 bit（1＝亮）。1 << j 是「把 1 左移 j 位」＝只有第 j 個 bit 是 1 的數字。| 是「或」，把多個格子合起來。 */
    /* 按第 j 格會反轉哪幾格（bit mask）*/
    /* 按第 j 格會反轉哪幾格：它自己、左、右、上、下（不能超出棋盤） */
    function toggleMask(N, j) {
        var x = j % N, y = Math.floor(j / N), m = 1 << j;  /* Math.floor：無條件捨去成整數 */
        if (x > 0) m |= 1 << (j - 1);
        if (x < N - 1) m |= 1 << (j + 1);
        if (y > 0) m |= 1 << (j - N);
        if (y < N - 1) m |= 1 << (j + N);
        return m;
    }
    /* 數一個整數有幾個 bit 是 1（＝幾盞燈亮著） */
    function popcount(v) { var c = 0; while (v) { c += v & 1; v >>>= 1; } return c; }
    /* 按下一組格子之後的盤面：^= 是「互斥或 XOR」，同一格被反轉兩次就變回原樣，這正是「亮變暗、暗變亮」 */
    /* 按下一組格子（presses 是 bit mask）之後的盤面 */
    function applyPresses(N, board, presses) {
        for (var j = 0; j < N * N; j++) if ((presses >> j) & 1) board ^= toggleMask(N, j);
        return board;
    }
    /* 求最少步數：把問題當成「GF(2) 上的線性方程式」（只有 0 和 1，加法就是 XOR），用高斯消去法解，再列舉所有解（自由變數的組合）取按最少格的那一組 */
    /* 最少步數的解：回傳 { mask, count, nullity }；無解回傳 null */
    function solveMin(N, board) {
        var n = N * N, rows = [];
        /* 建立矩陣：每一列代表一格燈，列出哪些按鍵會影響它，最右邊是這格燈目前的狀態 */
        for (var i = 0; i < n; i++) {            /* 第 i 列：哪些按鍵會影響第 i 格（矩陣對稱）｜等號右邊 */
            rows.push(toggleMask(N, i) | (((board >> i) & 1) << n));
        }
        /* 高斯消去：逐欄找主元（pivot），用 XOR 消去其他列 */
        var pivotRowOfCol = [], rank = 0;
        for (var c = 0; c < n; c++) {
            var p = -1; for (var r = rank; r < n; r++) if ((rows[r] >> c) & 1) { p = r; break; }
            if (p < 0) { pivotRowOfCol[c] = -1; continue; }
            var t = rows[p]; rows[p] = rows[rank]; rows[rank] = t;
            for (var r2 = 0; r2 < n; r2++) if (r2 !== rank && ((rows[r2] >> c) & 1)) rows[r2] ^= rows[rank];
            pivotRowOfCol[c] = rank; rank++;
        }
        /* 消完後如果出現「0 = 1」的列就無解 */
        for (var r3 = rank; r3 < n; r3++) if ((rows[r3] >> n) & 1) return null;       /* 0 = 1：無解 */
        /* 自由變數：沒有主元的欄，每一組取值都是一組解 */
        var free = []; for (var c2 = 0; c2 < n; c2++) if (pivotRowOfCol[c2] < 0) free.push(c2);
        var best = null;
        /* 列舉所有自由變數的組合，各算出一組解，保留按最少格的那一組 */
        for (var a = 0; a < (1 << free.length); a++) {
            var x = 0;
            free.forEach(function (f, k) { if ((a >> k) & 1) x |= 1 << f; });  /* forEach：對陣列的每個元素各做一次 */
            for (var c3 = 0; c3 < n; c3++) {
                var pr = pivotRowOfCol[c3]; if (pr < 0) continue;
                var v = (rows[pr] >> n) & 1;                         /* x_p = 右邊 ⊕ (這列的自由變數項) */
                free.forEach(function (f) { if (((rows[pr] >> f) & 1) && ((x >> f) & 1)) v ^= 1; });
                if (v) x |= 1 << c3;
            }
            var w = popcount(x);
            if (!best || w < best.count) best = { mask: x, count: w, nullity: free.length };
        }
        return best;
    }
    /* 照人的習慣玩：每次都按「能讓亮燈減少最多」的那一盞（一樣多就按最前面的），走過的盤面不再走；
       如果不管按哪一盞都會變得更亮，人就會停下來想——算卡住了，回傳 false；全部關掉回傳 true */
    function habitWins(N, board) {
        var seen = {}, n = N * N; seen[board] = true;
        for (var s = 0; s < n * 2 && board; s++) {
            var best = -1, next = -1, lit = popcount(board);           /* best 從 −1 開始：只按「不會變得更亮」的 */
            for (var j = 0; j < n; j++) { var b = board ^ toggleMask(N, j), gain = lit - popcount(b); if (!seen[b] && gain > best) { best = gain; next = b; } }
            if (next < 0) return false;
            board = next; seen[board] = true;
        }
        return board === 0;
    }
    /* 最少步數的解法裡，有多少比例要按「暗的燈」（跟直覺相反） */
    function darkShare(board, mask) { var c = popcount(mask); return c ? popcount(mask & ~board) / c : 0; }  /* mask & ~board：要按、而且現在是暗的那幾格 */
    /* 出題：從全暗開始，隨機按 k 個不同的格子，得到的盤面就是題目（所以一定有解）。
       先決定這一題讓不讓「照習慣按」過關，再重抽到符合為止；抽太久還找不到就用最接近的一題 */
    function makePuzzle(level, rand) {
        rand = rand || Math.random;
        var N = sizeFor(level), k = Math.min(kFor(level), N * N), n = N * N, habit = rand() < habitPFor(level), needDark = level < DARK_FROM ? 0 : kit.wave(level, DARK_SHARE[0], DARK_SHARE[1], RAMP_LEVELS);
        var best = null, bestMiss = 1e9, order = [];
        for (var i = 0; i < n; i++) order.push(i);
        for (var tries = 0; tries < TRIES && bestMiss > 0; tries++) {
            var presses = 0;
            kit.shuffle(order, rand).slice(0, k).forEach(function (j) { presses |= 1 << j; });  /* kit.shuffle(陣列, rand)：把陣列隨機洗牌，回傳新陣列（不會動到原本的） */
            var board = applyPresses(N, 0, presses);
            if (board === 0) continue;
            var win = habitWins(N, board);
            if (win !== habit && bestMiss < 10) continue;                     /* 已經有步數對的備案，就不用再花時間解「習慣不合」的盤面 */
            var sol = solveMin(N, board), dark = sol ? darkShare(board, sol.mask) : 0;
            if (!sol) continue;
            /* miss：跟想要的差多少（0＝完全符合）。步數一定要對；新手關要按的燈都得是亮的；習慣過不過得了要跟抽到的一樣 */
            var miss = (k - sol.count) * 10 + (win === habit ? 0 : 5) + (level < DARK_FROM ? dark * 8 : (habit ? 0 : Math.max(0, needDark - dark) * 4));
            if (miss < bestMiss) { bestMiss = miss; best = { level: level, N: N, k: k, board: board, made: presses, min: sol.count, minMask: sol.mask, nullity: sol.nullity, habit: win, dark: dark, time: timeFor(level) }; }
        }
        return best;
    }
    /* 依通過關數給評語 */
    function rating(n) {
        if (n >= 15) return '關燈大師！';
        if (n >= 10) return '腦筋很靈活！';
        if (n >= 5) return '不錯喔！';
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

            /* level 目前關卡；passed 已過幾關；perfect 剛好用最少步數的關數；P 這關的題目；board 目前的盤面（整數）；presses 已按幾下；token 流水號；logs 紀錄 */
            var level = (startAt || 1) - 1, passed = level, perfect = 0, P = null, board = 0, presses = 0, state = 'idle', token = 0, t0 = 0, newRec = false, logs = [], cd = null;     /* cd：這一關的倒數（kit.countdown 的回傳物件） */
            /* 建立畫面元素 */
            var T = kit.top(root, { tip: ' ' });         /* 最上方的資訊區（「第 N 關」＋剩幾秒＋時間倒數橫條＋說明文字「步數／最少」，V1.58.0 統一，見 kit.top） */
            var field = h('div', { 'class': 'lightsout-field' });
            root.appendChild(field);  /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */

            /* SVG 與每格的元素 */
            var svg, cellEls = [], hintEls = [];
            /* 更新標題列右側的小字 */
            function meta() { ctx.setMeta(kit.meta(['已過 ' + passed + ' 關'])); }

            /* 畫整個棋盤（SVG）：每格有底板、燈泡，以及時間到時用來標出答案的虛線框 */
            function build() {
                field.innerHTML = ''; cellEls = []; hintEls = [];
                var W = P.N * CELL;
                svg = kit.svg('svg', { 'class': 'lightsout-svg', viewBox: '0 0 ' + W + ' ' + W, preserveAspectRatio: 'xMidYMid meet' }, field);  /* kit.svg(標籤, 屬性, 父元素)：建立 SVG 向量圖形元素（形狀、線條…），畫圖用，放大縮小不會糊 */
                for (var i = 0; i < P.N * P.N; i++) {
                    /* (function (i) {...})(i)：立即執行函式，讓每格的點擊事件記住自己的編號 */
                    (function (i) {
                        var x = (i % P.N) * CELL, y = Math.floor(i / P.N) * CELL;
                        var g = kit.svg('g', { 'class': 'lightsout-cell', transform: 'translate(' + x + ',' + y + ')' }, svg);
                        kit.svg('rect', { 'class': 'lightsout-tile', x: 5, y: 5, width: CELL - 10, height: CELL - 10, rx: 16 }, g);
                        kit.svg('circle', { 'class': 'lightsout-bulb', cx: CELL / 2, cy: CELL / 2, r: CELL * 0.28 }, g);
                        hintEls[i] = kit.svg('rect', { 'class': 'lightsout-hint', x: 8, y: 8, width: CELL - 16, height: CELL - 16, rx: 14, display: 'none' }, g);
                        g.addEventListener('pointerdown', function (e) { e.preventDefault(); press(i); });  /* preventDefault：取消瀏覽器的預設動作（例如拖曳時的捲動、文字選取） */
                        cellEls[i] = g;
                    })(i);
                }
                paint();
            }
            /* 依目前的盤面更新每格亮不亮；(board >> i) & 1 取出第 i 個 bit */
            function paint() {
                for (var i = 0; i < P.N * P.N; i++) cellEls[i].setAttribute('class', 'lightsout-cell' + (((board >> i) & 1) ? ' lightsout-cell--on' : ''));  /* setAttribute：設定元素的 HTML 屬性（例如 aria-label、data-xxx） */
                T.setTip('步數 ' + presses + '　最少 ' + P.min);  /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
            }

            /* 開始一關或重來同一關（時間到後換新題） */
            function startPuzzle(sameLevel) {
                if (my.dead) return;
                if (!sameLevel) level++;
                /* 產生這關的題目 */
                P = makePuzzle(level);
                board = P.board; presses = 0; state = 'play';
                var id = ++token;
                T.setHead('第 ' + level + ' 關');
                build(); meta();
                t0 = performance.now();                 /* performance.now()：高精度的時間（毫秒），計時用 */
                /* 主控台印出這關的實際資料（棋盤、打亂次數、最少步數、限時） */
                try { console.info('[關燈] 第 ' + level + ' 關：' + P.N + '×' + P.N + '、最少 ' + P.min + ' 步、看到亮的就按' + (P.habit ? '過得了' : '過不了') + '、要按暗燈 ' + Math.round(P.dark * 100) + '%、限時 ' + P.time.toFixed(1) + ' 秒'); } catch (e) { }
                /* 倒數：kit.countdown 讓時間橫條由左向右增長，每個畫面更新一次「剩幾秒」（資訊區右上角） */
                cd = kit.countdown(my, T.time, P.time * 1000, function () { if (id === token && state === 'play') timeUp(); },
                    function (left) { T.setInfo('剩 ' + Math.max(0, Math.ceil(left / 1000)) + ' 秒'); });  /* Math.ceil：無條件進位成整數 */
            }

            /* 按一格：用 XOR 反轉自己和上下左右 */
            function press(i) {
                if (state !== 'play') return;
                board ^= toggleMask(P.N, i); presses++;
                Sfx.play('click');                      /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
                paint();
                /* 所有燈都熄了（board 為 0）→ 過關；剛好用最少步數就是「完美」 */
                if (board === 0) {
                    state = 'won'; token++;
                    passed = level;
                    var isPerfect = presses === P.min;
                    if (isPerfect) perfect++;
                    logs.push('第 ' + level + ' 關：最少 ' + P.min + ' 步，你用了 ' + presses + ' 步' + (isPerfect ? '（完美）' : ''));
                    if (Reaction.setBest(ID, passed, function (v, b) { return v > b; })) newRec = true;  /* Reaction.getBest／setBest：讀／寫這款遊戲的個人最佳紀錄（存在手機的 localStorage） */
                    if (cd) cd.stop(); T.time.clear();
                    T.setTip(isPerfect ? '完美！剛好最少 ' + P.min + ' 步' : '過關！最少 ' + P.min + ' 步，你用了 ' + presses + ' 步');
                    T.setInfo('過關');
                    Sfx.play(isPerfect ? 'win' : 'pop');
                    meta();
                    kit.passCard(my, { level: passed, host: root, hold: NEXT_MS }, function () { startPuzzle(false); });
                }
            }

            /* 時間到：失敗結束，把最少步數的解答用虛線框疊在盤面上 */
            function timeUp() {
                state = 'over'; token++;
                if (cd) cd.stop(); meta();
                T.setInfo('時間到');
                logs.push('第 ' + level + ' 關時間到（最少 ' + P.min + ' 步）');
                Sfx.play('bad');
                demo(function () {
                    T.setTip('全部關掉了！下次照這樣按');
                    kit.timedOut();          /* 時間到：成績不好時舞獅用昏倒的臉（見 kit.lionMood） */
                    my.after(kit.endWait(ANSWER_MS), showResult);
                });
            }
            /* 從「失敗當下的盤面」一步一步示範怎麼全部關掉：先框出要按的那一格，按下去，再框下一格 */
            function demo(done) {
                var sol = solveMin(P.N, board), steps = [], k = 0;
                for (var i = 0; i < P.N * P.N; i++) if ((sol.mask >> i) & 1) steps.push(i);
                function frame(i) { for (var j = 0; j < P.N * P.N; j++) hintEls[j].setAttribute('display', j === i ? 'inline' : 'none'); }
                T.setTip('看看怎麼解：一共 ' + steps.length + ' 步');
                (function next() {
                    if (k >= steps.length) { frame(-1); done(); return; }
                    frame(steps[k]);
                    T.setTip('示範第 ' + (k + 1) + '／' + steps.length + ' 步：按框起來的那一格');
                    my.after(k ? DEMO_STEP_MS : DEMO_FIRST_MS, function () {
                        board ^= toggleMask(P.N, steps[k]);
                        for (var j = 0; j < P.N * P.N; j++) cellEls[j].setAttribute('class', 'lightsout-cell' + (((board >> j) & 1) ? ' lightsout-cell--on' : ''));
                        Sfx.play('click');
                        k++;
                        my.after(350, next);
                    });
                })();
            }
            function showResult() {
                    var back = kit.resumeFrom(level);
                    kit.result(root, {                  /* kit.result：顯示結算卡片（成績、評語、再玩一次…），並自動記最佳紀錄、送世界排行榜 */
                        score: passed,        /* 世界排行榜成績（跟 setBest 存的同一個數字） */
                        num: passed + ' 關', label: rating(passed),
                        lines: ['完美 ' + perfect + ' 關'].concat(logs.slice(-3)),
                        isNew: newRec && passed > 0, sfx: passed >= 5 ? 'win' : 'fail', onAgain: function () { round(1); },
                        resume: { level: back, run: function () { round(back); } }
                    });
            }

            /* G.debug：測試用後門 */
            G.debug = {
                state: function () { return { level: level, passed: passed, perfect: perfect, state: state, N: P && P.N, board: board, presses: presses, min: P && P.min, minMask: P && P.minMask, time: P && P.time }; },
                press: press,
                solve: function () { for (var i = 0; i < P.N * P.N; i++) if ((P.minMask >> i) & 1) press(i); },
                timeUp: function () { if (state === 'play') timeUp(); }
            };
            /* 開場等 400 毫秒再開始第一關 */
            my.after(400, function () { startPuzzle(false); });
        }

        /* V1.34.0：從「個人最佳關卡 − 5」開始（沒玩過就是第 1 關），見 kit.enter（reaction_kit.js） */


        kit.enter(ID, round);
    }

    /* 遊戲身分證 */
    var G = {
        id: ID,
        name: '關燈',
        rule: '點一盞燈，它和上下左右的燈都會「亮變暗、暗變亮」。想辦法在時間內**把所有的燈都關掉**！越後面，光按亮著的燈會關不完，**有時候要先按暗的燈**。剛好用**最少的步數**過關，會得到「完美」。**時間到就失敗**，一次失敗就結束（失敗後會一步一步示範當時的盤面要怎麼解）。',
        mount: mount,
        /* 世界排行榜的成績規格 */
        score: SCORE,
        /* test 匯出純函式給 Node 自動測試 */
        test: { sizeFor: sizeFor, kFor: kFor, timeFor: timeFor, toggleMask: toggleMask, popcount: popcount, applyPresses: applyPresses, solveMin: solveMin, habitPFor: habitPFor, habitWins: habitWins, darkShare: darkShare, makePuzzle: makePuzzle, rating: rating, RAMP_LEVELS: RAMP_LEVELS, SIZE_AT: SIZE_AT, STEPS: STEPS, DARK_FROM: DARK_FROM, HABIT_P: HABIT_P, TIME: [TIME_START, TIME_END] }
    };
    /* 登記到遊戲清單 */
    Reaction.register(G);
})();
