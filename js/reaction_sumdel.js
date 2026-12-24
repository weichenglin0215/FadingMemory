/* ═══════════════════════════════════════════════════════════════════
   reaction_sumdel.js — 秒反應・刪數湊和（深思篇 428「刪數湊和」，類似 2023 年流行的 Sumplete）
   樣式：css/games/reaction_sumdel.css（class 一律以「sumdel-」開頭）
   ───────────────────────────────────────────────────────────────────
   · 玩法：方陣裡每格一個數字，每一排、每一列旁邊有一個「目標」。**點掉一些數字（刪除），讓每一排、每一列剩下的數字加起來剛好等於目標。**
     再點一下可以恢復。**只有第 1～DIFF_UNTIL（2）關**，每刪一個，所屬那一排和那一列旁邊的差額就立刻變：「−N」＝還要再少 N、「＋N」＝刪過頭了、「✓」＝剛好；
     第 3 關起只剩目標數字，要自己心算還差多少（V1.65 玩家意見）。
   · 每題限時（3×3 90 秒、4×4 150 秒、5×5 300 秒、6×6 500 秒，很寬裕）：全部的排和列都剛好等於目標（答案唯一）就過關，換下一題；時間到還沒解開就結束，也可以按左上角「返回」提早結束，成績＝解開幾題。
   · 難度（V1.65 玩家意見）：方陣 3×3（第 1～2 關）→ 4×4（第 3 關起）→ 5×5（第 7 關起）→ 6×6（第 15 關起）；數字範圍 1～9 一路走到 1～30（第 1 → 30 關，越大越難估）。
     格子的大小跟著方陣大小縮放，盡量占滿舞台的寬度；格子裡的數字寬度約占格子寬度的 NUM_FILL（90%）。
   · 難雙胞胎（V1.65 玩家意見）：第 TWIN_FROM 關起，出題時會故意讓同一排或同一列出現「相同的數字」（3 和 3、6 和 6）或「一個數字等於另外兩個的和」（8 和 2、6，8 和 4、4），
     玩家就不容易一眼看出該刪哪一格（答案仍然唯一，由 countSolutions 保證）。數量由 twinsFor 決定，隨關卡增加。
   · 出題：隨機數字＋隨機決定「刪哪幾格」→ 算出每排每列的目標 → 用「一條線一條線推理」（lineLogic）解一遍，**不用猜就能解完才收**（所以每題只有一種刪法，而且一定推得出來）。
     每題至少要刪掉 DEL_MIN 成的格子，不會出現「什麼都不用刪」。
   · 起手點（V1.71，這款真正的難度）：以前數字一變大，每一排「湊得出目標的刪法」幾乎都只剩一種，
     電腦實測每一關一開局就有 92～98% 的格子能馬上確定——看起來數字很大，推理卻反而最簡單，難的只剩心算。
     現在出題時會控制「一開局就能確定的格子占多少」（openFor）：第 1 關幾乎全部，到頂只剩三分之一多一點；
     其他的線都至少有兩種湊法（例如這排有 7 和 7，一個要刪、一個要留），要看交叉的那一列才知道——每一排不能各自解決，得排、列來回推。
     做法是「有效的雙胞胎」（plantRival）：挑一格要留的、一格要刪的，讓它們一樣大（或一格等於另外兩格的和），這一排就有兩種湊法了。
     走鋸齒曲線（kit.wave：每 5 關一個喘息關）；方陣剛變大的那一關再放寬一點（SIZE_REST）。
   · 提示（每題 HINTS 次）：標出一個「現在跟答案不一樣」的格子（要刪卻沒刪、或不該刪卻刪了），不說該刪還是該留。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    /* 新手導讀：整個檔案包在 (function () { ... })(); 裡，裡面的變數都是這個檔案私有的。
       分三段：① 參數區（難度、秒數都在這）；② 純函式（出題、算目標、判斷解開了沒，單元測試直接測）；③ 畫面（mount／setup）。 */
    'use strict';

    var ID = 'sumdel';                                  /* 這款遊戲的代號：選單、成績、存檔、CSS class 前綴（sumdel-）都用它 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 90 };
    var h = UI.h, kit = Reaction.kit;                   /* h：建立網頁元素的小工具；kit：闖關遊戲共用工具箱 */

    /* ═══ 可以自己調的參數 ═══ */
    var STAGES = [{ n: 3, to: 2 }, { n: 4, to: 6 }, { n: 5, to: 14 }, { n: 6, to: 9999 }];     /* 方陣大小的階段：n＝邊長、to＝這個階段的最後一關（第 1 關 3×3、第 3 關 4×4、第 7 關 5×5、第 15 關 6×6：玩家意見） */
    var RAMP_LEVELS = 30;                       /* 數字範圍走幾關到頂 */
    var NUM_MAX = [9, 30];                      /* 數字的最大值：第 1 關 → 到頂 */
    var KEEP_P = 0.55;                          /* 每一格「留下」的機率（其餘的要刪掉） */
    var DEL_MIN = 0.3;                          /* 至少要刪掉多少比例的格子 */
    var HINTS = 3;                              /* 每一題可以用幾次提示（0＝關掉提示鈕） */
    var TIME_S = { 3: 90, 4: 150, 5: 300, 6: 600 };    /* 每一題的時間限制（秒，V1.58.0；依方陣邊長，給得很寬裕）：時間到還沒解開就失敗（V1.71：6×6 由 500 → 600，因為現在要排、列來回推） */
    var OPEN = [1.0, 0.36];                     /* 一開局就能確定的格子占多少（0～1）：第 1 關 → 到頂。越少越難下手（見檔頭「起手點」） */
    var OPEN_TOL = 0.06;                        /* 出題時，跟上面的目標差多少以內就收 */
    var SIZE_REST = 0.15;                       /* 方陣剛變大的那一關，起手點多給這麼多（第一次見到大方陣要溫柔） */
    var EASY_MUST = 3;                          /* 第 1～DIFF_UNTIL 關，至少有幾格「比自己那排（列）的目標還大」（一看就知道一定要刪，當作起手教學） */
    var DIFF_UNTIL = 2;                         /* 第幾關（含）以前，目標旁邊會顯示「還差多少」（−N／＋N／✓）；之後只剩目標數字（玩家意見） */
    var NUM_FILL = 0.9;                         /* 格子裡最寬的數字占格子寬度的比例（0～1，越大數字越大；數字大小會自動算，剛好填到這個寬度） */
    var TWIN_FROM = 3;                          /* 第幾關起，出題時會故意放「相同數字」或「和」的雙胞胎（同一排／列） */
    var TWINS = [0.6, 2.0];                     /* 雙胞胎的數量（平均每「一排或一列」放幾組，乘上邊長）：TWIN_FROM 關 → 到頂（RAMP_LEVELS 關） */
    var MAX_LEVEL = 90;                             /* 最後一關：過了第 90 關就算全破（也是成績的上限） */
    var PASS_DELAY_MS = 1300;                       /* 答對（過關）後停多久才換下一關（毫秒，1300 毫秒＝1.3 秒） */
    var TRIES = 400;                            /* 找不到合適的題目時，最多重試幾次 */
    var CLIMB = 260;                            /* 每一次重試裡，最多調整幾次數字來減少起手點 */
    var CELL_MAX = 150;                         /* 每格邊長最大值（px）：格子會依方陣大小縮放到占滿舞台寬度，這個上限只是怕格數很少時格子大得離譜 */
    var HEAD_W = 66;                            /* 目標欄（每排左邊、每列上面）的寬（高）度（px） */

    /* ═══ 純函式（也給 Node 測試用）═══ */
    /* 這一關屬於哪個階段（方陣邊長 n）：由上往下找第一個「關卡 ≤ to」的階段；最後一個階段一路到底 */
    function stageOf(level) {
        level = Math.max(1, level);
        for (var i = 0; i < STAGES.length; i++) if (level <= STAGES[i].to || i === STAGES.length - 1) return STAGES[i];
    }
    /* 這一關方陣的邊長（4×4、5×5、7×7） */
    function sizeFor(level) { return stageOf(level).n; }
    /* 這一關格子裡數字的最大值：從 NUM_MAX 的第一個數字線性變到第二個數字（kit.ramp 做線性插值） */
    function maxNumFor(level) { return Math.round(kit.ramp(level, NUM_MAX[0], NUM_MAX[1], RAMP_LEVELS)); }  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */

    /* 這一關有沒有顯示「還差多少」（第 1～DIFF_UNTIL 關才有） */
    function showDiffAt(level) { return level <= DIFF_UNTIL; }
    /* 這一關要放幾組「雙胞胎」：第 TWIN_FROM 關之前 0 組，之後從 TWINS[0] × 邊長 線性增加到 TWINS[1] × 邊長（四捨五入） */
    function twinsFor(level, n) { return level < TWIN_FROM ? 0 : Math.round(kit.ramp(level, TWINS[0], TWINS[1], RAMP_LEVELS) * n); }
    /* 在同一排或同一列放一組雙胞胎（直接改 nums）：50%＝兩格一樣的數字（3 和 3）、50%＝一格等於另外兩格的和（8＝2＋6、8＝4＋4）。mx＝數字上限。
       回傳放了哪幾格（[i, j] 或 [i, j, k]）；找不到合適的位置回傳 null */
    function plantTwin(nums, n, mx, rand) {
        var byRow = rand() < 0.5, line = kit.randInt(0, n - 1, rand), idx = [], c;
        for (c = 0; c < n; c++) idx.push(byRow ? line * n + c : c * n + line);      /* 這一排（或這一列）的 n 個格子編號 */
        idx = kit.shuffle(idx, rand);                   /* kit.shuffle(陣列, rand)：隨機洗牌 */
        if (rand() < 0.5 || mx < 3) { nums[idx[1]] = nums[idx[0]]; return [idx[0], idx[1]]; }   /* 相同的數字 */
        var b = kit.randInt(1, Math.max(1, Math.floor((mx - 1) / 2)), rand), d = kit.randInt(1, Math.max(1, mx - b), rand);  /* 一格等於另兩格的和：b、d 是兩個加數（b 小一點，d 可以跟 b 一樣：4 和 4） */
        if (b + d > mx) d = mx - b;
        nums[idx[1]] = b; nums[idx[2]] = d; nums[idx[0]] = b + d;
        return [idx[0], idx[1], idx[2]];
    }

    /* 「有效的雙胞胎」：在同一排（或同一列）挑一格要留的、一格要刪的，讓它們看起來可以互換——
       一半的機會兩格一樣大（7 和 7），一半的機會一格等於另外兩格的和（要留 8、要刪 3 和 5，或反過來）。
       這樣這一條線至少有兩種湊法，光看它自己決定不了。直接改 nums；找不到合適的位置回傳 false */
    function plantRival(nums, keep, n, mx, rand) {
        var byRow = rand() < 0.5, line = kit.randInt(0, n - 1, rand), on = [], off = [], c, i;
        for (c = 0; c < n; c++) { i = byRow ? line * n + c : c * n + line; (keep[i] ? on : off).push(i); }
        on = kit.shuffle(on, rand); off = kit.shuffle(off, rand);
        var one = rand() < 0.5 ? on : off, two = one === on ? off : on;      /* one：出一格、two：出一格或兩格 */
        if (!one.length || !two.length) return false;
        if (two.length < 2 || mx < 3 || rand() < 0.5) { nums[one[0]] = nums[two[0]]; return true; }
        var sum = nums[two[0]] + nums[two[1]];
        if (sum > mx) { nums[two[0]] = kit.randInt(1, mx - 1, rand); nums[two[1]] = kit.randInt(1, mx - nums[two[0]], rand); sum = nums[two[0]] + nums[two[1]]; }
        nums[one[0]] = sum;
        return true;
    }
    /* 像人一樣「一條線一條線」推：對每一排、每一列，列出所有湊得出目標的留法，全部留法都留的格子＝一定留、都不留的＝一定刪；
       來回推到推不動為止。回傳 { solved 不用猜就解完了嗎, open 一開局（什麼都還不知道時）就能確定的格子比例, rounds 排列來回推了幾輪 } */
    function lineLogic(nums, n, rowT, colT) {
        var full = (1 << n) - 1, lines = [], q, c, m, s;
        for (q = 0; q < 2 * n; q++) {
            var idx = [], T0 = q < n ? rowT[q] : colT[q - n], subs = [];
            for (c = 0; c < n; c++) idx.push(q < n ? q * n + c : c * n + q - n);
            for (m = 0; m <= full; m++) { s = 0; for (c = 0; c < n; c++) if (m & (1 << c)) s += nums[idx[c]]; if (s === T0) subs.push(m); }   /* m 是位元遮罩：第 c 位是 1 代表第 c 格留下 */
            lines.push({ idx: idx, subs: subs });
        }
        var st = new Int8Array(n * n), known = 0, open = 0, rounds = 0;      /* st：0 還不知道、1 一定留、−1 一定刪 */
        while (known < n * n && rounds < 40) {
            var found = [];
            for (q = 0; q < lines.length; q++) {
                var L = lines[q], on = 0, off = 0, and = full, or = 0;
                for (c = 0; c < n; c++) { if (st[L.idx[c]] === 1) on |= 1 << c; else if (st[L.idx[c]] === -1) off |= 1 << c; }
                L.subs = L.subs.filter(function (x) { return (x & on) === on && !(x & off); });   /* 跟已知的格子矛盾的留法刪掉 */
                if (!L.subs.length) return { solved: false, open: open, rounds: rounds };
                L.subs.forEach(function (x) { and &= x; or |= x; });
                for (c = 0; c < n; c++) if (!st[L.idx[c]]) { if (and & (1 << c)) found.push([L.idx[c], 1]); else if (!(or & (1 << c))) found.push([L.idx[c], -1]); }
            }
            rounds++;
            var before = known;
            found.forEach(function (f) { if (!st[f[0]]) { st[f[0]] = f[1]; known++; } });
            if (rounds === 1) open = known / (n * n);
            if (known === before) break;
        }
        return { solved: known === n * n, open: open, rounds: rounds };
    }
    /* 這一關「一開局就能確定的格子」要占多少：鋸齒曲線（kit.wave），方陣剛變大的那一關再放寬 SIZE_REST */
    function openFor(level) {
        var o = kit.wave(level, OPEN[0], OPEN[1], RAMP_LEVELS), first = STAGES.some(function (st) { return level === st.to + 1; });   /* some：陣列裡有任何一個符合條件就回傳 true */
        return Math.min(OPEN[0], o + (first ? SIZE_REST : 0));
    }
    /* 有幾格「比自己那排或那列的目標還大」（一看就知道一定要刪） */
    function mustDelete(nums, n, rowT, colT) {
        var k = 0;
        for (var i = 0; i < n * n; i++) if (nums[i] > rowT[Math.floor(i / n)] || nums[i] > colT[i % n]) k++;
        return k;
    }

    /* 每排每列留下的數字加總 → { rowT, colT }；keep[i]＝true 表示留下 */
    /* 算每一排、每一列「留下的數字」加總：nums 是所有格子的數字、keep[i] 為 true 代表這格留下。回傳 { rowT 每排的和, colT 每列的和 }。出題時用答案算出目標 */
    function targetsOf(nums, keep, n) {
        var rowT = new Array(n).fill(0), colT = new Array(n).fill(0);  /* new Array(n).fill(v)：建立長度 n、每一格都是 v 的陣列 */
        for (var i = 0; i < n * n; i++) if (keep[i]) { rowT[Math.floor(i / n)] += nums[i]; colT[i % n] += nums[i]; }  /* Math.floor：無條件捨去成整數 */
        return { rowT: rowT, colT: colT };
    }
    /* 目前的狀況：每排每列「現在留下的加總 − 目標」（0＝剛好；正＝還要再刪；負＝刪多了） */
    /* 算目前每排每列跟目標差多少（畫面上目標旁邊的 −N／＋N／✓ 就是它）：0＝剛好、正數＝還要再刪、負數＝刪過頭 */
    function diffsOf(nums, keep, n, rowT, colT) {
        var t = targetsOf(nums, keep, n), rd = [], cd = [], k;
        for (k = 0; k < n; k++) { rd.push(t.rowT[k] - rowT[k]); cd.push(t.colT[k] - colT[k]); }
        return { rows: rd, cols: cd };
    }
    /* 解開了嗎：每一排、每一列的差都是 0 */
    function isSolved(nums, keep, n, rowT, colT) {
        var d = diffsOf(nums, keep, n, rowT, colT);
        return d.rows.every(function (v) { return v === 0; }) && d.cols.every(function (v) { return v === 0; });  /* every：陣列裡「每一個」元素都符合條件才回傳 true */
    }
    /* 數解的個數（最多數到 limit）：一排一排選「留哪幾格」，列的加總超過目標或湊不到就剪掉 */
    /* 數有幾種刪法能湊出目標（最多數到 limit 種），出題用它確認「答案只有一種」。
       做法：①先對每一排，列出所有「加起來剛好等於這排目標」的留法（用位元遮罩代表留哪幾格）；
       ②再一排一排選一種留法（dfs 深度優先搜尋），如果某一列已經超過目標、或剩下的排再怎麼加也湊不到目標，就立刻放棄這條路（剪枝）。 */
    function countSolutions(nums, n, rowT, colT, limit) {
        var rowSubs = [], r, m;                         /* rowSubs[r]：第 r 排所有「加起來剛好等於這排目標」的留法（m 是位元遮罩：第 c 位是 1 代表第 c 格留下） */
        for (r = 0; r < n; r++) {
            var subs = [];
            for (m = 0; m < (1 << n); m++) {
                var s = 0;
                for (var c = 0; c < n; c++) if (m & (1 << c)) s += nums[r * n + c];
                if (s === rowT[r]) subs.push(m);
            }
            if (!subs.length) return 0;
            rowSubs.push(subs);
        }
        /* rest[r][c]：從第 r 排到最後一排，第 c 列還能再加多少 */
        var rest = [];                                  /* rest[r][c]：從第 r 排到最後一排，第 c 列「最多還能再加多少」（全部留下的話）。用來判斷「就算後面全留，這列也湊不到目標」→ 剪枝 */
        for (r = n; r >= 0; r--) { rest[r] = new Array(n).fill(0); if (r < n) for (var cc = 0; cc < n; cc++) rest[r][cc] = rest[r + 1][cc] + nums[r * n + cc]; }
        for (var q = 0; q <= n; q++) if (!rest[q]) rest[q] = new Array(n).fill(0);
        var count = 0, part = new Array(n).fill(0);
        /* dfs：一排一排往下試；row 是正在決定第幾排。part[c] 是目前已累計的各列和。試完一種留法要把它加進去的數字再減回來（回溯） */
        (function dfs(row) {
            if (count >= limit) return;
            if (row === n) { for (var c2 = 0; c2 < n; c2++) if (part[c2] !== colT[c2]) return; count++; return; }
            for (var si = 0; si < rowSubs[row].length; si++) {
                var mask = rowSubs[row][si], ok = true, c3;
                for (c3 = 0; c3 < n; c3++) {
                    if (mask & (1 << c3)) part[c3] += nums[row * n + c3];
                    if (part[c3] > colT[c3]) ok = false;
                }
                if (ok) for (c3 = 0; c3 < n; c3++) if (part[c3] + rest[row + 1][c3] < colT[c3]) { ok = false; break; }
                if (ok) dfs(row + 1);
                for (c3 = 0; c3 < n; c3++) if (mask & (1 << c3)) part[c3] -= nums[row * n + c3];
                if (count >= limit) return;
            }
        })(0);
        return count;
    }
    /* 出一題：{ n, nums, rowT, colT, keep（答案：true＝留下）, max, open（一開局能確定的格子比例）, rounds（排列要來回推幾輪） }。
       隨機給每格一個數字、隨機決定哪些留下（KEEP_P 的機率），用答案算出目標，用 lineLogic 確認不用猜就解得完（也就保證答案只有一種）；
       起手點太多，就用 plantRival 一點一點改數字（還是解得完、起手點變少才留下），直到接近這一關的目標 openFor。
       試 TRIES 次都沒有剛好的，用最接近的那一題。 */
    function makePuzzle(level, rand) {
        rand = rand || Math.random;
        var n = sizeFor(level), mx = maxNumFor(level), best = null, want = openFor(level), backup = null;
        for (var tr = 0; tr < TRIES; tr++) {
            var nums = [], keep = [], i, dels = 0;
            for (i = 0; i < n * n; i++) { nums.push(kit.randInt(1, mx, rand)); var kp = rand() < KEEP_P; keep.push(kp); if (!kp) dels++; }  /* kit.randInt(最小, 最大, rand)：隨機整數（含最小與最大） */
            for (var tw = twinsFor(level, n); tw > 0; tw--) plantTwin(nums, n, mx, rand);   /* 放雙胞胎（同一排／列的相同數字或和），讓玩家不容易看出該刪哪一格 */
            if (dels < Math.ceil(n * n * DEL_MIN)) continue;  /* 刪掉的格子太少（低於 DEL_MIN 比例）就重抽——題目太簡單 */
            var t = targetsOf(nums, keep, n), okLines = true, r, c;
            /* 每一排、每一列都至少要刪一格、至少要留一格，否則那一行不用算 */
            for (r = 0; r < n && okLines; r++) {          /* 每一排、每一列至少要刪一格、至少要留一格 */
                var kr = 0, kc = 0;
                for (c = 0; c < n; c++) { if (keep[r * n + c]) kr++; if (keep[c * n + r]) kc++; }
                if (kr === 0 || kr === n || kc === 0 || kc === n) okLines = false;
            }
            if (!okLines) continue;
            var lg = lineLogic(nums, n, t.rowT, t.colT);
            if (!lg.solved) { if (!backup && countSolutions(nums, n, t.rowT, t.colT, 2) === 1) backup = { n: n, nums: nums, rowT: t.rowT, colT: t.colT, keep: keep, max: mx, open: lg.open, rounds: lg.rounds }; continue; }
            /* 起手點太多就慢慢減少：每次放一組「有效的雙胞胎」，還解得完、起手點沒有變多才留下 */
            for (var it = 0; it < CLIMB && lg.open > want + OPEN_TOL / 2; it++) {
                var trial = nums.slice();
                if (!plantRival(trial, keep, n, mx, rand)) continue;
                var t2 = targetsOf(trial, keep, n), lg2 = lineLogic(trial, n, t2.rowT, t2.colT);
                if (!lg2.solved || lg2.open > lg.open || lg2.open < want - OPEN_TOL) continue;
                nums = trial; t = t2; lg = lg2;
            }
            if (level <= DIFF_UNTIL && mustDelete(nums, n, t.rowT, t.colT) < EASY_MUST) continue;
            var pz = { n: n, nums: nums, rowT: t.rowT, colT: t.colT, keep: keep, max: mx, open: lg.open, rounds: lg.rounds }, off = Math.abs(lg.open - want);
            if (off <= OPEN_TOL) return pz;
            if (!best || off < Math.abs(best.open - want)) best = pz;
            if (tr > 40 && Math.abs(best.open - want) < OPEN_TOL * 2) return best;      /* 試了一陣子，差一點點也可以 */
        }
        return best || backup;       /* 保底：最接近目標的那一題（一定唯一） */
    }
    /* 提示：挑一格「現在跟答案不一樣」的；優先挑所在的排或列還沒湊對的 */
    /* 提示：挑一格「現在跟答案不一樣」的；優先挑它所在的排或列還沒湊對的 */
    function hintCell(pz, keep) {
        var n = pz.n, d = diffsOf(pz.nums, keep, n, pz.rowT, pz.colT), pick = -1, i;
        for (i = 0; i < n * n; i++) if (keep[i] !== pz.keep[i] && (d.rows[Math.floor(i / n)] !== 0 || d.cols[i % n] !== 0)) { pick = i; break; }
        if (pick < 0) for (i = 0; i < n * n; i++) if (keep[i] !== pz.keep[i]) { pick = i; break; }
        return pick;
    }
    /* 結算畫面的評語（依解開題數） */
    function rating(n) {
        if (n >= 25) return '算帳高手！';
        if (n >= 12) return '加減很穩！';
        if (n >= 5) return '越來越有感覺了！';
        return '先把比目標還大的數字刪掉，再看哪一排只有一種湊法！';
    }

    /* ═══ 畫面 ═══ */
    /* 遊戲進場：交給共用骨架 kit.run 處理闖關流程。leaveSettle: true 代表「沒有失敗」的自由解題——按返回會先結算再離開 */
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

    /* 算數字大小：回傳 { cell: 格子裡的數字字級, head: 目標欄的數字字級 }（px）。
       cell：最寬的數字（位數最多的那個）占格子寬度的 NUM_FILL，且高度不超過格子的 85%；
       head：最大的目標（最多位數）占目標欄寬度的 90%；顯示「還差多少」的關卡，目標欄還要留位置給差額，字級最多 36px。
       量字寬用瀏覽器真正的字型（畫在 canvas 上量），量不到就用估計值 */
    function fitFonts(pz, cell, headW, showDiff) {
        var maxT = 0, k;
        for (k = 0; k < pz.n; k++) maxT = Math.max(maxT, pz.rowT[k], pz.colT[k]);
        var dCell = String(pz.max).length, dHead = String(maxT).length;
        var fs = { cell: Math.round(cell * (dCell >= 2 ? 0.46 : 0.6)), head: Math.round(headW * 0.5) }, probe = null;
        try {
            probe = document.createElement('div'); probe.className = 'sumdel-cell'; probe.style.visibility = 'hidden'; probe.style.position = 'absolute'; document.body.appendChild(probe);
            var cs = window.getComputedStyle(probe), ctx = document.createElement('canvas').getContext('2d'), widest = 0, d;   /* getComputedStyle：讀出元素「實際算出來」的樣式 */
            ctx.font = cs.fontWeight + ' 100px ' + cs.fontFamily;
            for (d = 0; d <= 9; d++) widest = Math.max(widest, ctx.measureText(String(d)).width);
            if (widest > 0) {
                fs.cell = Math.floor(Math.min(cell * NUM_FILL / (widest * dCell) * 100, cell * 0.85));
                fs.head = Math.floor(Math.min((headW - 6) * 0.9 / (widest * dHead) * 100, showDiff ? 36 : headW * 0.7));
            }
        } catch (e) { /* 量不到字寬就用估計的大小 */ }
        if (probe && probe.parentNode) probe.parentNode.removeChild(probe);
        return fs;
    }

    /* 每一關開始時呼叫：出題、建立方陣與按鈕。api 是共用骨架給的工具（api.stage 畫面容器、api.pass 過關、api.my 計時器管理…） */
    function setup(api) {
        var stage = api.stage, level = api.level;
        var pz = makePuzzle(level, api.rand), n = pz.n;
        api.info = pz;
        console.log('[刪數湊和] 第 ' + level + ' 關：' + n + '×' + n + '，數字 1～' + pz.max + '，一開局能確定 ' + Math.round(pz.open * 100) + '% 的格子（目標 ' + Math.round(openFor(level) * 100) + '%），排列來回推 ' + pz.rounds + ' 輪');
        var W = stage.clientWidth || 472, H = stage.clientHeight || 640, showDiff = showDiffAt(level);
        /* 算每格大小：依舞台「寬度」（×0.96 扣掉左邊目標欄 headW 與格子間距，再除以邊長，盡量占滿寬度）與「高度」（扣掉目標欄、說明文字、按鈕列）取較小的，最大不超過 CELL_MAX */
        var headW = HEAD_W, cell = Math.min(CELL_MAX, Math.floor((W * 0.96 - headW - n * 4) / n), Math.floor((H - headW - 190) / n));
        var keep = pz.nums.map(function () { return true; }), hintsLeft = HINTS, hint = -1, solved = false;  /* keep：目前每格是否「留著」（一開始全部留著，玩家點一下就刪掉）；hint：提示標出的格子；solved：已解開 */

        var wrap = h('div', { 'class': 'sumdel-wrap' });  /* wrap：整個遊戲畫面的外框容器；下面建好的各個區塊（盤面、按鈕…）都放進它，最後再整個放進舞台 */
        var board = h('div', { 'class': 'sumdel-board' });  /* board：盤面（所有格子都放在裡面） */
        board.style.setProperty('--sumdel-n', n);       /* 用 JS 把算好的尺寸交給 CSS 變數（CSS 裡用 var(--sumdel-cell) 取得） */
        board.style.setProperty('--sumdel-cell', cell + 'px');  /* style.setProperty('--名稱', 值)：用 JS 設定 CSS 變數，CSS 裡用 var(--名稱) 取用（把算好的尺寸交給樣式） */
        board.style.setProperty('--sumdel-head', headW + 'px');
        /* 數字大小：讓「最寬的數字」（位數最多的那個 × 最寬的一個字）剛好占格子寬度的 NUM_FILL、高度也不超過格子（量字寬用瀏覽器真正的字型）；目標欄的字同理，但寬度是目標欄的寬度 */
        var fonts = fitFonts(pz, cell, headW, showDiff);
        board.style.setProperty('--sumdel-font', fonts.cell + 'px');  /* 格子裡的數字大小 */
        board.style.setProperty('--sumdel-hfont', fonts.head + 'px');  /* 目標欄的數字大小 */
        board.appendChild(h('div', { 'class': 'sumdel-corner' }));  /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
        var colHead = [], rowHead = [], cells = [], i, r, c;
        for (c = 0; c < n; c++) { var ch = h('div', { 'class': 'sumdel-head sumdel-head--col' }); board.appendChild(ch); colHead.push(ch); }
        for (r = 0; r < n; r++) {
            var rh = h('div', { 'class': 'sumdel-head sumdel-head--row' }); board.appendChild(rh); rowHead.push(rh);
            for (c = 0; c < n; c++) {
                var cl = h('div', { 'class': 'sumdel-cell', text: String(pz.nums[r * n + c]) });
                (function (idx) { kit.onTap(cl, function () { toggle(idx); }); })(r * n + c);  /* 用立即執行函式存住這一格的編號 idx（不這樣寫，每格點下去都會拿到迴圈結束時的值） */
                board.appendChild(cl); cells.push(cl);
            }
        }
        var tipText = showDiff ? '點數字刪掉它；旁邊的 −N＝還要少 N，＋N＝刪過頭了' : '點數字刪掉它，讓每排每列剩下的加起來剛好等於目標';
        var tip = h('div', { 'class': 'sumdel-tip', text: tipText });  /* tip：盤面下方的提示文字（操作說明、出錯的原因會寫在這裡） */
        var acts = h('div', { 'class': 'sumdel-tools' });
        var btnHint = h('button', { 'class': 'btn btn--line sumdel-tool', type: 'button', text: '提示 ' + hintsLeft });  /* 「提示」按鈕（文字會顯示還剩幾次提示） */
        var btnReset = h('button', { 'class': 'btn btn--line sumdel-tool', type: 'button', text: '重來' });  /* 「重來」按鈕 */
        kit.onTap(btnHint, useHint);                    /* kit.onTap(元素, 函式)：幫元素綁定「點一下」的動作（手機觸控與電腦滑鼠通用，反應比一般 click 快） */
        kit.onTap(btnReset, reset);
        if (HINTS > 0 && kit.hintsAllowed(level)) acts.appendChild(btnHint);  /* 提示次數 HINTS 設成 0，或已經過了前 kit.HINT_LEVELS（4）關，就連提示按鈕都不放（V1.47.0；見 reaction_kit.js 的 kit.hintsAllowed） */
        acts.appendChild(btnReset);
        wrap.appendChild(board); wrap.appendChild(tip); wrap.appendChild(acts);
        stage.appendChild(wrap);                        /* 把整個遊戲區放進舞台（放進去，畫面上才看得到） */

        /* 更新一個目標欄位：上面寫目標數字，下面寫還差多少（✓／−N／＋N） */
        function headText(el, target, diff) {
            el.innerHTML = '';                          /* innerHTML = ''：把元素裡面的東西全部清掉 */
            el.appendChild(h('div', { 'class': 'sumdel-target', text: String(target) }));
            if (!showDiff) return;                      /* 第 DIFF_UNTIL + 1 關起不顯示「還差多少」，只剩目標數字 */
            el.appendChild(h('div', { 'class': 'sumdel-diff' + (diff === 0 ? ' sumdel-diff--ok' : diff < 0 ? ' sumdel-diff--over' : ''), text: diff === 0 ? '✓' : diff > 0 ? '−' + diff : '＋' + (-diff) }));
        }
        /* 重畫：先更新所有目標欄位的差值，再依狀態（被刪掉／提示／解開）設每一格的 class */
        function paint() {
            var d = diffsOf(pz.nums, keep, n, pz.rowT, pz.colT);
            for (var k = 0; k < n; k++) { headText(rowHead[k], pz.rowT[k], d.rows[k]); headText(colHead[k], pz.colT[k], d.cols[k]); }
            for (var i = 0; i < n * n; i++) cells[i].className = 'sumdel-cell' + (keep[i] ? '' : ' sumdel-cell--del') + (i === hint ? ' sumdel-cell--hint' : '') + (solved ? ' sumdel-cell--ok' : '');
        }
        /* 點一格：切換「留／刪」，重畫後檢查是不是全部剛好了 */
        function toggle(i) {
            if (solved) return;
            keep[i] = !keep[i]; hint = -1; paint();
            if (isSolved(pz.nums, keep, n, pz.rowT, pz.colT)) win();
        }
        /* 解開：全部變綠、閃綠光並過關 */
        function win() {
            solved = true; paint(); tip.textContent = '每排每列都剛好！';  /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
            kit.flash(stage, true, api.my);             /* kit.flash(舞台, 對或錯, 計時器)：畫面閃一下綠光（答對）或紅光（答錯） */
            api.pass({ delay: PASS_DELAY_MS });         /* api.pass({ delay })：宣告「過關」，delay 毫秒後進下一關（最後一關則進結算） */
        }
        /* 提示：標出一格跟答案不一樣的（每題 HINTS 次） */
        function useHint() {
            if (solved || hintsLeft <= 0) return;
            var c = hintCell(pz, keep);
            if (c < 0) return;
            hintsLeft--; btnHint.textContent = '提示 ' + hintsLeft; btnHint.disabled = hintsLeft <= 0;
            hint = c; tip.textContent = '黃色閃動的那一格，跟答案不一樣'; paint();
        }
        /* 重來：全部格子恢復成「留著」 */
        function reset() { if (solved) return; keep = pz.nums.map(function () { return true; }); hint = -1; paint(); }  /* map：把陣列的每個元素轉換成別的東西，回傳新陣列 */
        /* 給測試／debug 用：api.solve 一鍵變成答案、api.wrong 故意弄錯一格、api.state 回報目前狀態 */
        api.solve = function () { keep = pz.keep.slice(); paint(); if (isSolved(pz.nums, keep, n, pz.rowT, pz.colT)) win(); };  /* slice()：複製一份陣列（之後改複本，不會動到原本的資料） */
        api.wrong = function () { keep = pz.keep.slice(); keep[0] = !keep[0]; paint(); };
        api.state = function () { return { keep: keep.slice(), solved: solved, hintsLeft: hintsLeft }; };
        /* 時間限制（V1.58.0）：時間橫條跑完還沒解開就失敗（api.timer 會在畫面最上方的時間橫條上顯示剩餘時間；解開時 api.pass 會自己停掉倒數） */
        api.timer(TIME_S[n] * 1000, function () {
            if (solved) return;
            tip.textContent = '時間到了';
            kit.flash(stage, false, api.my);
            api.fail({ lines: ['這一題時間到了，還沒解開'] });
        });
        paint();
    }

    /* 遊戲登記資料：id、名稱、規則文字（**包起來的是粗體重點）、mount 進場函式、score 成績規格、test 給單元測試用的內部函式 */
    var G = {
        id: ID,
        name: '刪數湊和',
        rule: '方陣裡每一格有一個數字，**每一排、每一列旁邊各有一個「目標」**。**點掉一些數字（刪除），讓每一排、每一列剩下沒刪的數字加起來，剛好等於旁邊的目標**；再點一下可以恢復。前兩關目標下面的小字會告訴你還差多少：「−N」是剩下的總和還要再少 N（還要再刪），「＋N」是刪過頭了（要少刪 N），變成 ✓ 就是剛好；第 3 關起就只剩目標，要自己心算。方陣會越來越大（3×3 → 6×6）；越後面，同一排常常有**兩種以上的刪法都湊得出目標**，要對照交叉的那一列才知道哪一種才對。每一題有時間限制（很寬裕），**時間到還沒解開就結束**；每一題的刪法只有一種，全部剛好就過關，想提早結束就按左上角「返回」，成績是解開幾題。',
        mount: mount,
        score: SCORE,
        test: {
            stageOf: stageOf, sizeFor: sizeFor, showDiffAt: showDiffAt, twinsFor: twinsFor, plantTwin: plantTwin, plantRival: plantRival, lineLogic: lineLogic, openFor: openFor, mustDelete: mustDelete, fitFonts: fitFonts, maxNumFor: maxNumFor, targetsOf: targetsOf, diffsOf: diffsOf, isSolved: isSolved,
            countSolutions: countSolutions, makePuzzle: makePuzzle, hintCell: hintCell, rating: rating,
            OPEN: OPEN, OPEN_TOL: OPEN_TOL, SIZE_REST: SIZE_REST, EASY_MUST: EASY_MUST, STAGES: STAGES, TIME_S: TIME_S, DIFF_UNTIL: DIFF_UNTIL, NUM_FILL: NUM_FILL, TWIN_FROM: TWIN_FROM, TWINS: TWINS, CELL_MAX: CELL_MAX, HEAD_W: HEAD_W, RAMP_LEVELS: RAMP_LEVELS, NUM_MAX: NUM_MAX, KEEP_P: KEEP_P, DEL_MIN: DEL_MIN, HINTS: HINTS, MAX_LEVEL: MAX_LEVEL
        }
    };
    /* 把這款遊戲登記給選單（沒有這行，選單就看不到它） */
    Reaction.register(G);
})();
