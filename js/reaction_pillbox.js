/* ═══════════════════════════════════════════════════════════════════
   reaction_pillbox.js — 秒反應・分藥盒
   樣式：css/games/reaction_pillbox.css（這款專屬的 class 一律以「pillbox-」開頭；共用元件在 css/reaction_common.css）
   先看一張「吃藥單」，記住每個時段要放幾顆什麼樣子的藥丸；單子收起來後，上方的格子會出現一堆藥丸
   （裡面混了干擾的藥丸），用手指把正確的藥丸**拖曳**到下方藥盒對應的格子。
   藥丸是虛構的彩色圖案，這是記憶遊戲，不是用藥建議。
   ───────────────────────────────────────────────────────────────────
   · 吃藥單：sheet[時段][藥種] ＝ 顆數。時段（早／午／晚／睡前）2 → 4 個（第 1／6／11 關起），每個時段至少 1 顆；
     並且**至少有一對時段只差 1 顆**（近似干擾：早「白2黃1」、晚「白2黃2」，記憶時最容易混）。整張單子不會所有時段都一樣。
   · 單子的「描述量」（全部藥丸的總顆數）**一關一關慢慢增加**：第 1 關 3 顆，之後每關 +1（pillTarget）。
     兩個時段時，「剛好差 1 顆」的那一對加起來一定是奇數顆，所以偶數顆的關卡改成多 1 顆（第 2 關 5 顆、第 3 關 5 顆、第 4、5 關 7 顆…）；
     三個時段以上就每關都不一樣。藥種數 K、每格每種上限 M 會依總顆數自動撐大（shapeFor：容量 ≥ 1.5 倍總顆數，
     先加藥種、再加每格上限），所以前幾關不會再長得一模一樣；而且連續兩關的單子一定不同（makeSheet 的 prev）。
   · 出單子（makeSheet）：先做出「近似的那一對」——A 一列、B＝A 再多 1 顆——再把剩下的顆數隨機分給其他時段，最後隨機排進各時段，
     所以每張單子的總顆數剛好等於 pillTarget。
   · 上方的藥丸盤（makeTray）：
        ① 單子上用到的每一種藥丸：需要的總顆數（各時段加起來）＋ 隨機多放 0～EXTRA_MAX 顆（故意放多）；
        ② 干擾藥丸：單子上沒有的藥丸，跟單子上的某一種只差「形狀」或只差「顏色」（白橢圓、黃圓、藍三角、粉方），
           種類數 1 → 4（隨關卡），每種 1～3 顆。
        放進格子的藥丸只要種類或顆數跟單子不一樣就算錯，所以要同時記得「哪個時段、什麼藥丸、幾顆」。
   · 操作：按住藥丸拖曳到下方的格子放開；也可以直接點藥盤裡的藥丸（放進目前選取的格子，點格子可換選取）；
     點格子裡的藥丸，藥丸就回到藥盤；「清空這格」把這格的藥丸全部放回去；「好了」送出。
   · 流程：看單子 showSec 秒（倒數條）→ 單子蓋起來、藥盤出現 → 限時（FILL_BASE ＋ FILL_PER_PILL × 需要的顆數）填藥盒
     → 完全相同才算過關。時間到了不會直接算輸：先判斷藥盒，已經放對就過關。
   · 看單子的時間＝基本 SHOW_BASE（0.8）秒＋每顆藥丸 perPill 秒：第 1 關每顆 1.4 秒（3 顆共 5 秒，是原本 10 秒的一半），
     之後每顆的時間線性縮到 0.6 秒（藥丸越多看得越久，但每顆越來越趕）。
   · 難度（第 1 → RAMP_LEVELS 關線性或依關卡解鎖）：時段 2/3/4（第 1/6/11 關）、單子藥丸總顆數每關 +1、每顆的觀看時間 1.4 → 0.6 秒、
     干擾藥丸種類 1 → 4。
   · 下方的藥盒：每個時段一格，所有格子排成一列、平分整個寬度（時段幾個就切幾等分），邊框是粗線（--pb-bd-w）。
   · 填錯一次就結束（沒有「機會」次數），成績＝通過關數（越多越好）；失敗後可從「失敗關卡 − 5」繼續。
   · V1.43.0 玩家意見：
       ① **看單子時取消底下的藍色倒數條**，改成標題旁邊的「黑色數字（3、2、1…）加藍色圓環」倒數（圓環一圈圈縮短、數字是剩下的秒數）；
         **填藥盒時照舊用底下的藍色倒數條**。
       ② **藥丸放大成 160%**（PILL_SCALE）：單子、藥盤、藥盒格子、拖曳的分身都是；藥丸太多、放不下時，自動縮小到剛好放得下
         （fitPill：由大到小試，直到每一列、每一行都擺得進去），所以前面的關卡看到的是 160%，後面藥丸很多的關卡會比 160% 小一些。
   ═══════════════════════════════════════════════════════════════════ */

/* （檔案結構說明見 js/reaction_sticks.js 開頭的「新手導讀」） */
(function () {
    'use strict';

    var ID = 'pillbox';

    /* 世界排行榜的成績規格（欄位說明見 js/leaderboard.js 開頭）；資料庫 MF_games 裡 pillbox 那一列要一致
       （node test/leaderboard/gen_games_sql.cjs 會從這裡產生 insert，test/reaction/t_leaderboard.js 會檢查兩邊是否一致）。 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 200 };
    var h = UI.h;
    var kit = Reaction.kit;

    /* 難度與數量的設定都集中在這一區 */
    /* ═══ 可以自己調的參數 ═══ */
    var RAMP_LEVELS = 30;                            /* 難度升到頂的關卡：第 1 關線性變難，到第 30 關最難，之後維持不變 */
    /* 陣列 [1, 6, 11]：第 1 關起 2 個時段、第 6 關起 3 個、第 11 關起 4 個（slotCount 會用到） */
    var SLOT_AT = [1, 6, 11];               /* 第幾關起時段數變成 2、3、4 */
    var KINDS_START = 2, KINDS_END = 4;             /* 藥丸種類數：第 1 關 2 種 → 到頂 4 種 */
    var MAXCNT_START = 1, MAXCNT_END = 3;           /* 每個時段、每種藥丸最多幾顆：第 1 關 1 顆 → 到頂 3 顆 */
    /* 看單子的時間＝SHOW_BASE ＋ 每顆藥丸的秒數 × 單子上的藥丸總顆數；每顆的秒數從第 1 關的 1.4 線性縮到 RAMP_LEVELS 關的 0.6
       （第 1 關 3 顆藥丸＝5 秒，是原本 10 秒的一半） */
    var SHOW_BASE = 0.8, PER_PILL_START = 1.4, PER_PILL_END = 0.6;
    /* 藥丸的大小：基本大小（px）× PILL_SCALE；放不下就縮小（fitPill）。V1.43.0：放大成 160% */
    var PILL_SCALE = 1.6, PILL_MIN = 22;
    var SHEET_PILL = 36, TRAY_PILL = 38, TRAY_PILL_MANY = 30, GHOST_PILL = 56;      /* 放大前的基本大小 */
    var SHEET_ROWS_H = 270, TRAY_ROWS_H = 236;                                        /* 單子／藥盤裡的藥丸最多佔多高（px） */
    var RING_R = 24;                                                                    /* 看單子的倒數圓環半徑（SVG 單位，viewBox 60×60） */
    /* 單子的總顆數：第 1 關 3 顆，之後每關多 1 顆（PILLS_STEP），最多 PILLS_MAX 顆 */
    var PILLS_START = 3, PILLS_STEP = 1, PILLS_MAX = 30;
    var HEADROOM = 1.5;                     /* 單子的容量（時段 × 藥種 × 每格上限）至少是總顆數的幾倍，不夠就加藥種、加每格上限 */
    var FILL_BASE = 12, FILL_PER_PILL = 1.8; /* 填藥盒的限時：基本秒數 + 每顆需要的藥丸再加幾秒（要拖曳，比點的慢）*/
    var EXTRA_START = 1, EXTRA_END = 3;     /* 單子上的藥丸，故意多放幾顆（上限）*/
    var DECOY_START = 1, DECOY_END = 4;     /* 干擾藥丸的種類數 */
    var MAX_TRAY = 50;                      /* 藥丸盤最多放幾顆 */
    var DRAG_MOVE_PX = 8;                   /* 手指移動超過這麼多 px 才算拖曳（不然算點一下）*/
    /* 四個時段的名稱 */
    var SLOT_NAME = ['早', '午', '晚', '睡前'];
    /* 8 種藥丸的名稱：編號 0～3 是單子上會出現的，4～7 是干擾藥丸（和 0～3 只差形狀或只差顏色） */
    var KIND_NAME = ['白圓', '黃橢圓', '藍方', '粉三角', '白橢圓', '黃圓', '藍三角', '粉方'];       /* 0～3 是單子上會出現的，4～7 是干擾藥丸 */
    /* 8 種藥丸的顏色（hsl＝色相、飽和度、亮度） */
    var KIND_COLOR = ['hsl(0,0%,96%)', 'hsl(46,92%,58%)', 'hsl(210,70%,58%)', 'hsl(335,75%,72%)', 'hsl(0,0%,96%)', 'hsl(46,92%,58%)', 'hsl(210,70%,58%)', 'hsl(335,75%,72%)'];
    /* 8 種藥丸的形狀代號（pillSvg 依它決定畫圓、橢圓、方形或三角形） */
    var KIND_SHAPE = ['circle', 'ellipse', 'square', 'tri', 'ellipse', 'circle', 'tri', 'square'];
    var N_KINDS = 8;                                /* 藥丸的種類總數（顏色與形狀的組合，共 8 種） */

    function fmtBest(v) { return v == null ? '' : '最佳 ' + v + ' 關'; }

    /* ═══ 純函式（也給 Node 測試用）═══ */
    /* 第 level 關有幾個時段：從 1 開始，每達到一個門檻就 +1 */
    function slotCount(level) { var n = 1; SLOT_AT.forEach(function (a, i) { if (level >= a) n = i + 2; }); return n; }  /* forEach：對陣列的每個元素各做一次 */
    /* 藥種數：kit.ramp 線性從 2 增加到 4，Math.round 四捨五入成整數 */
    function kindCount(level) { return Math.round(kit.ramp(level, KINDS_START, KINDS_END, RAMP_LEVELS)); }  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */
    /* 每格每種最多幾顆 */
    function maxCnt(level) { return Math.round(kit.ramp(level, MAXCNT_START, MAXCNT_END, RAMP_LEVELS)); }  /* Math.round：四捨五入成整數 */
    /* 每顆藥丸給的觀看秒數：第 1 關 1.4 秒，線性縮到第 RAMP_LEVELS 關的 0.6 秒 */
    function perPill(level) { return kit.ramp(level, PER_PILL_START, PER_PILL_END, RAMP_LEVELS); }
    /* 看單子的秒數＝基本秒數 ＋ 每顆秒數 × 單子上的藥丸總顆數（單子越複雜看越久；第 1 關 3 顆＝5 秒） */
    function showSec(level, sheet) { return SHOW_BASE + perPill(level) * needTotal(sheet); }
    /* 故意多放的顆數上限 */
    function extraMax(level) { return Math.round(kit.ramp(level, EXTRA_START, EXTRA_END, RAMP_LEVELS)); }
    /* 干擾藥丸的種類數 */
    function decoyKinds(level) { return Math.round(kit.ramp(level, DECOY_START, DECOY_END, RAMP_LEVELS)); }
    /* 單子上總共要放幾顆：reduce 是「累加」——把每一列再累加成一個數字 */
    function needTotal(sheet) { return sheet.reduce(function (sum, row) { return sum + row.reduce(function (a, b) { return a + b; }, 0); }, 0); }  /* reduce：把陣列的元素一個一個累積成一個值（例如加總） */
    /* 填藥盒的限時＝基本秒數 + 每顆需要的藥丸再加一點時間 */
    function fillSec(sheet) { return FILL_BASE + FILL_PER_PILL * needTotal(sheet); }
    /* 一列的總顆數 */
    function total(row) { return row.reduce(function (s, x) { return s + x; }, 0); }
    /* 兩列的差距：各藥種顆數差的絕對值加總 */
    function rowDiff(a, b) { var s = 0; for (var i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return s; }  /* Math.abs：取絕對值（去掉負號） */
    /* 兩列是否完全相同 */
    function sameRow(a, b) { return rowDiff(a, b) === 0; }

    /* 這一關單子上藥丸的總顆數（描述量）：第 1 關 3 顆，之後每關多 PILLS_STEP 顆，最多 PILLS_MAX 顆。
       兩個時段時，「剛好差 1 顆」的那一對加起來一定是奇數，所以偶數顆就多 1 顆（三個時段以上不受這個限制） */
    function pillTarget(level) {
        var t = Math.min(PILLS_MAX, PILLS_START + PILLS_STEP * (Math.max(level, 1) - 1));
        if (slotCount(level) === 2 && t % 2 === 0) t++;
        return t;
    }
    /* 這一關單子的「形狀」：{ S 時段數, K 藥種數, M 每格每種上限, T 總顆數 }。
       K、M 先取原本的線性曲線（kindCount／maxCnt）當下限；容量 S×K×M 還不到總顆數的 HEADROOM（1.5）倍，就交替往上加：
       藥種還沒到上限且「藥種進度」不比「每格上限進度」快，就加一種藥，否則加每格上限（先加藥種，兩邊盡量一起長大） */
    function shapeFor(level) {
        var S = slotCount(level), T = pillTarget(level), K = kindCount(level), M = maxCnt(level);
        while (S * K * M < T * HEADROOM && (K < KINDS_END || M < MAXCNT_END)) {
            var kProg = (K - KINDS_START) / (KINDS_END - KINDS_START), mProg = (M - MAXCNT_START) / (MAXCNT_END - MAXCNT_START);
            if (K < KINDS_END && (kProg <= mProg || M >= MAXCNT_END)) K++; else M++;
        }
        return { S: S, K: K, M: M, T: T };
    }
    /* 隨機做出一列：共 t 顆，分在 K 種藥裡，每種最多 M 顆（一顆一顆放，每次從還沒滿的藥種裡隨機挑一種） */
    function fillRow(t, K, M, rand) {
        var row = []; for (var k = 0; k < K; k++) row.push(0);
        for (var i = 0; i < t; i++) {
            var open = []; for (var j = 0; j < K; j++) if (row[j] < M) open.push(j);
            row[kit.pick(open, rand)]++;                /* kit.pick(陣列, rand)：從陣列隨機挑一個元素 */
        }
        return row;
    }
    /* 把單子轉成字串（拿來判斷「跟上一關的單子是不是一模一樣」） */
    function sheetKey(sheet) { return sheet.map(function (r) { return r.join(','); }).join('|'); }  /* map：把陣列的每個元素轉換成別的東西，回傳新陣列 */

    /* 出一張單子：回傳 { slots 時段數, kinds 藥種數, maxCnt 每格上限, sheet[時段][藥種]＝顆數, nearPair 刻意只差 1 顆的兩個時段 }。
       總顆數剛好是 pillTarget(level)；prev 是上一關的單子，有給的話這一張一定跟它不一樣。
       做法：① 先做「近似的那一對」：A 一列（tA 顆），B＝A 再多 1 顆（某個還沒滿的藥種 +1）；
             ② 剩下的 T − (2·tA + 1) 顆隨機分給其他 S−2 個時段（每個時段至少 1 顆、至多 K×M 顆）；
             ③ A、B 與其他各列隨機排進 S 個時段。
       rand = rand || Math.random：測試時會傳固定種子的亂數，讓結果可重現 */
    function makeSheet(level, rand, prev) {
        rand = rand || Math.random;
        var sh = shapeFor(level), S = sh.S, K = sh.K, M = sh.M, T = sh.T, KM = K * M, n = S - 2;
        var prevKey = prev ? sheetKey(prev.sheet || prev) : null;
        /* tA 的範圍：2·tA + 1 ＋ 其他列的總顆數（n 列，每列 1～KM 顆）＝ T */
        var lo = Math.max(1, Math.ceil((T - 1 - n * KM) / 2)), hi = Math.min(KM - 1, Math.floor((T - 1 - n) / 2));  /* Math.floor：無條件捨去成整數 */
        for (var tries = 0; tries < 200 && lo <= hi; tries++) {
            var tA = kit.randInt(lo, hi, rand);         /* kit.randInt(最小, 最大, rand)：隨機整數（含最小與最大） */
            var A = fillRow(tA, K, M, rand), open = [];
            for (var k = 0; k < K; k++) if (A[k] < M) open.push(k);
            var B = A.slice(); B[kit.pick(open, rand)]++;  /* slice()：複製一份陣列（之後改複本，不會動到原本的資料） */
            /* 其餘 n 個時段：每列的顆數在「還能保證剩下的列放得下」的範圍內隨機挑 */
            var rows = [A, B], rest = T - (2 * tA + 1);
            for (var i = 0; i < n; i++) {
                var left = n - i - 1, tmin = Math.max(1, rest - left * KM), tmax = Math.min(KM, rest - left);
                var ti = kit.randInt(tmin, tmax, rand);
                rows.push(fillRow(ti, K, M, rand)); rest -= ti;
            }
            /* 隨機排進各時段，並記下近似那一對的位置 */
            var order = kit.shuffle(rows.map(function (_, idx) { return idx; }), rand);  /* kit.shuffle(陣列, rand)：把陣列隨機洗牌，回傳新陣列（不會動到原本的） */
            var sheet = order.map(function (idx) { return rows[idx]; });
            var a = order.indexOf(0), b = order.indexOf(1);  /* indexOf：找元素在陣列（或字串）裡的位置，找不到回傳 −1（所以 < 0 代表「不在裡面」） */
            if (prevKey != null && sheetKey(sheet) === prevKey) continue;
            return { slots: S, kinds: K, maxCnt: M, sheet: sheet, nearPair: [a, b] };
        }
        /* 保底：理論上不會用到，萬一都失敗，就給一張固定的簡單單子 */
        var fb = []; for (var i2 = 0; i2 < S; i2++) fb.push([1].concat(Array(K - 1).fill(0)));
        fb[S - 1] = [1, 1].concat(Array(Math.max(0, K - 2)).fill(0));
        return { slots: S, kinds: K, maxCnt: M, sheet: fb, nearPair: [0, S - 1] };
    }
    /* 單子只有 K 種藥丸，補 0 補到 8 種才能和藥盒（8 種）比對 */
    /* 單子的一列補 0 補到 8 種藥丸，才能跟藥盒（8 種）比 */
    function pad(row) { var out = row.slice(); while (out.length < N_KINDS) out.push(0); return out; }
    /* 判定：藥盒的每一格都要和單子的對應列完全相同 */
    function judge(sheet, box) {
        if (sheet.length !== box.length) return false;
        for (var s = 0; s < sheet.length; s++) if (!sameRow(pad(sheet[s]), pad(box[s]))) return false;
        return true;
    }
    /* 把一列轉成文字（例如「白圓 2、黃橢圓 1」），顯示答錯原因用 */
    function rowText(row) {
        var t = [];
        row.forEach(function (c, k) { if (c > 0) t.push(KIND_NAME[k] + ' ' + c); });
        return t.length ? t.join('、') : '（空）';
    }
    /* 上方的藥丸盤：回傳每顆藥丸的種類編號 */
    /* 上方的藥丸盤：單子上每種藥丸「需要的總顆數 + 故意多放」＋ 干擾藥丸。回傳藥丸種類編號陣列（已洗牌）*/
    function makeTray(sheet, level, rand) {
        rand = rand || Math.random;
        /* list 是結果；K 是單子的藥種數 */
        var K = sheet[0].length, list = [], used = {};
        /* 對每一種藥丸：需要的總顆數 + 隨機多放幾顆 */
        for (var k = 0; k < K; k++) {
            var need = 0; sheet.forEach(function (row) { need += row[k]; });
            if (need > 0) used[k] = true;
            var cnt = need + (need > 0 ? kit.randInt(0, extraMax(level), rand) : kit.randInt(0, 1, rand));
            for (var i = 0; i < cnt; i++) list.push(k);
        }
        /* 干擾藥丸：編號 4～7，優先挑對應的單子藥丸存在的（更容易混淆） */
        /* 干擾藥丸：優先挑跟單子上的藥丸只差形狀或顏色的（4 白橢圓、5 黃圓、6 藍三角、7 粉方）*/
        var decoys = [4, 5, 6, 7].slice(0, 4), want = Math.min(4, decoyKinds(level));
        var order = decoys.slice().sort(function (a, b) { return (a - 4 < K ? 0 : 1) - (b - 4 < K ? 0 : 1); });      /* 對應的單子藥丸存在的排前面 */
        order.slice(0, want).forEach(function (d) { var c = kit.randInt(1, 3, rand); for (var i = 0; i < c; i++) list.push(d); });
        /* 總數超過 MAX_TRAY（大約每 30 個高關卡的藥丸盤會有 1 個）就拿掉多餘的藥丸，絕不拿掉必要的。
           拿的順序有三層，每一層都是在同一層的候選裡隨機挑一顆，這一層拿光了才換下一層：
             ① 先拿「故意多放」的（單子上有的藥種，超過需要顆數的那些）；
             ② 再拿干擾藥丸的「第 2 顆以後」——每一種干擾藥丸都至少留 1 顆，干擾藥丸的種類數才會照關卡（1 → 4 種）；
             ③ 還是放不下，才拿干擾藥丸的最後一顆（實際上不會發生：單子最多只需要 44 顆左右，再加 4 種干擾藥丸各 1 顆也不到 50）。
           （以前是把 ①② 混在一起隨機拿，偶爾會把某一種干擾藥丸整種拿光，甚至一次少兩三種，跟上面寫的順序不一樣。） */
        var need2 = Array(N_KINDS).fill(0);
        for (var kk = 0; kk < K; kk++) sheet.forEach(function (row) { need2[kk] += row[kk]; });
        var have = Array(N_KINDS).fill(0); list.forEach(function (c) { have[c]++; });
        while (list.length > MAX_TRAY) {
            var extraIdx = [], decoyMoreIdx = [], decoyLastIdx = [];
            list.forEach(function (c, i) {
                if (have[c] <= need2[c]) return;                  /* 必要的藥丸絕不拿 */
                if (c < 4) extraIdx.push(i);                      /* 編號 0～3：單子上會出現的藥種，多出來的就是「故意多放」 */
                else if (have[c] >= 2) decoyMoreIdx.push(i);      /* 編號 4～7 是干擾藥丸：這一種還有 2 顆以上，可以拿 */
                else decoyLastIdx.push(i);                        /* 這一種只剩最後 1 顆 */
            });
            var cand = extraIdx.length ? extraIdx : (decoyMoreIdx.length ? decoyMoreIdx : decoyLastIdx);
            if (!cand.length) break;
            var drop = cand[Math.floor(rand() * cand.length)]; have[list[drop]]--; list.splice(drop, 1);
        }
        /* 最後洗牌，藥丸在藥盤裡的順序是隨機的 */
        return kit.shuffle(list, rand);
    }

    /* 藥丸放大後放得下嗎：n 顆藥丸、寬 W 高 H 的區域，每顆佔 (大小 + step) 的格子（step＝內距＋間距），
       從 base × PILL_SCALE 開始一次縮小 2px，找到第一個「每一列放得下、全部排得進高度」的大小；縮到 PILL_MIN 還放不下就用 PILL_MIN */
    function fitPill(n, base, W, H, step) {
        var sz = Math.round(base * PILL_SCALE);
        for (; sz > PILL_MIN; sz -= 2) {
            var per = Math.max(1, Math.floor((W + step) / (sz + step)));
            if (Math.ceil(Math.max(1, n) / per) * (sz + step) - step <= H) return sz;  /* Math.ceil：無條件進位成整數 */
        }
        return PILL_MIN;
    }
    /* 畫藥丸圖示：用 SVG 向量圖，k 是種類編號，size 是畫出來的邊長（px） */
    /* 藥丸圖示 */
    function pillSvg(k, size) {
        var s = kit.svg('svg', { 'class': 'pillbox-pill', viewBox: '0 0 40 40', width: size, height: size });  /* kit.svg(標籤, 屬性, 父元素)：建立 SVG 向量圖形元素（形狀、線條…），畫圖用，放大縮小不會糊 */
        var f = { fill: KIND_COLOR[k], stroke: '#6b4423', 'stroke-width': 3, 'stroke-linejoin': 'round' };
        /* 小工具 m(標籤, 屬性)：建立形狀並合併共用的填色、外框屬性 */
        function m(tag, a) { var o = {}, x; for (x in a) o[x] = a[x]; for (x in f) o[x] = f[x]; kit.svg(tag, o, s); }
        var shape = KIND_SHAPE[k];
        if (shape === 'circle') m('circle', { cx: 20, cy: 20, r: 15 });
        else if (shape === 'ellipse') m('ellipse', { cx: 20, cy: 20, rx: 17, ry: 10 });
        else if (shape === 'square') m('rect', { x: 6, y: 6, width: 28, height: 28, rx: 5 });
        else m('polygon', { points: '20,5 35,33 5,33' });
        /* 主題外觀：糖衣很光滑，左上角一顆白色亮光點（形狀、顏色、大小都不變） */
        var gl = { circle: [14, 13, 3.6, 2.4], ellipse: [11.5, 16.6, 3.6, 2], square: [12.6, 12.4, 3.4, 2.4], tri: [17.6, 17.4, 2.2, 3.2] }[shape];
        kit.svg('ellipse', { cx: gl[0], cy: gl[1], rx: gl[2], ry: gl[3], fill: '#ffffff', transform: 'rotate(-35 ' + gl[0] + ' ' + gl[1] + ')' }, s);
        return s;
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

            /* level 關卡；cleared 已過幾關；state 目前階段（show 看單子/fill 填藥盒/judged 已判定）；lvId 關卡流水號 */
            var level = startAt || 1, cleared = level - 1, newRec = false, state = 'idle', lvId = 0, cd = null;     /* cd：填藥盒階段的倒數（kit.countdown 的回傳物件） */
            /* Sh 這關的單子；prevSh 上一關的單子（這一關的單子一定要跟它不一樣）；pills 所有藥丸 [{id, kind 種類, where 位置}]，where=-1 在藥盤、0..3 在對應時段的格子；sel 目前選取的格子 */
            var Sh = null, prevSh = null, pills = [], sel = 0, nextId = 1;

            /* 建立畫面元素：最上方的資訊區（「第 N 關」＋時間倒數橫條＋說明文字，V1.58.0 統一，見 kit.top）、上方面板（先放單子後放藥盤）、藥盒、按鈕列、拖曳圖層 */
            var T = kit.top(root, { tip: true, tipLines: 2 });
            var headText = h('span', { 'class': 'pillbox-head__t' });
            /* 看單子的倒數圓環（V1.43.0）：藍色圓環一圈圈縮短，中間是黑色的剩餘秒數（3、2、1…）；填藥盒時隱藏 */
            var ringNum = kit.svg('text', { x: 30, y: 31, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'class': 'pillbox-ring__n' });
            var ringArc = kit.svg('circle', { cx: 30, cy: 30, r: RING_R, 'class': 'pillbox-ring__arc', transform: 'rotate(-90 30 30)' });
            var ring = kit.svg('svg', { 'class': 'pillbox-ring', viewBox: '0 0 60 60', width: 56, height: 56 });
            ring.appendChild(kit.svg('circle', { cx: 30, cy: 30, r: RING_R, 'class': 'pillbox-ring__track' }));  /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
            ring.appendChild(ringArc); ring.appendChild(ringNum);
            ring.style.display = 'none';
            /* 說明文字那一列（T.tip）裡放「圓環＋文字」：圓環只有看單子的時候才顯示，那一列的高度本來就留了兩行，圓環出現／消失版面不跳動 */
            T.tip.classList.add('pillbox-head'); T.tip.appendChild(ring); T.tip.appendChild(headText);
            /* 說明文字（那一列裡還有圓環，所以只改文字那一段） */
            function setHead(t) { headText.textContent = t; }  /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
            function setRing(frac, secLeft) {
                var C = 2 * Math.PI * RING_R;
                ringArc.setAttribute('stroke-dasharray', C.toFixed(2));  /* setAttribute：設定元素的 HTML 屬性（例如 aria-label、data-xxx） */
                ringArc.setAttribute('stroke-dashoffset', (C * (1 - Math.max(0, Math.min(1, frac)))).toFixed(2));
                var n = String(Math.max(0, Math.ceil(secLeft)));
                if (ringNum.textContent !== n) ringNum.textContent = n;      /* 秒數沒變就不重寫（省電） */
            }
            var sheetEl = h('div', { 'class': 'pillbox-sheet' });
            var boxEl = h('div', { 'class': 'pillbox-box' });
            var fxOn = !!window.Skin; if (fxOn) Skin.fx().clear();
        /* 藥丸放進第 s 格：格子彈一下、冒出小星星 */
        function plop(s) { var c = boxEl.children[s]; if (!fxOn || !c) return; c.classList.add('pillbox-cell--plop'); var o = Skin.at(c, 0.5, 0.45); Skin.fx().burst('spark', o.x, o.y, { n: 7, cs: ['#ffffff', '#ffe27a', '#8fd0f0'], s: [7, 13], v: [70, 210], g: 60, life: [0.3, 0.65] }); }
        /* 結尾：分對了，舞獅從畫面下方跳出來道謝、灑愛心；分錯了就哭 */
        function thanks(ok, ms) { lion(ok, ms); if (!fxOn || !ok) return; var fx = Skin.fx(); fx.burst('heart', fx.W / 2, fx.H - 170, { n: 18, cs: ['#ff7f9a', '#ffd84d', '#ffffff'], s: [11, 19], v: [150, 420], ang: -Math.PI / 2, spread: 2.4, g: 260, life: [0.9, 1.6] }); fx.rain('petal', { n: 28, cs: ['#ffd0dc', '#ffffff', '#ffe08a'] }); }
        var clear = h('button', { 'class': 'btn btn--line btn--sm pillbox-clear', text: '清空這格' });
            var done = h('button', { 'class': 'btn btn--go btn--sm pillbox-done', text: '好了' });
            var acts = h('div', { 'class': 'pillbox-acts' }, [clear, done]);
            var layer = h('div', { 'class': 'pillbox-layer' });
            [sheetEl, boxEl, acts, layer].forEach(function (n) { root.appendChild(n); });

            /* 更新標題列右側的小字 */
            function meta() { ctx.setMeta(kit.meta(['第 ' + level + ' 關', fmtBest(Reaction.getBest(ID))])); }  /* Reaction.getBest／setBest：讀／寫這款遊戲的個人最佳紀錄（存在手機的 localStorage） */

            /* 統計藥盒每格目前放了什麼：box[時段][藥種]＝顆數 */
            /* 每個格子現在放了哪些藥丸：box[s][k] ＝ 顆數 */
            function boxCounts() {
                var box = Sh.sheet.map(function () { return Array(N_KINDS).fill(0); });
                pills.forEach(function (p) { if (p.where >= 0) box[p.where][p.kind]++; });
                return box;
            }

            /* 藥單裡的藥丸多大：每個時段一行，一行放不下就換行；所有行加起來不超過 SHEET_ROWS_H 高（名字佔 4 個字寬） */
            function sheetPillSize(sheet) {
                var W = (sheetEl.clientWidth || 440) - 28 - 4 - 148, step = 4;
                var sz = Math.round(SHEET_PILL * PILL_SCALE);
                for (; sz > PILL_MIN; sz -= 2) {
                    var per = Math.max(1, Math.floor((W + step) / (sz + step))), hh = 6 * (sheet.length - 1);
                    sheet.forEach(function (row) { var n = row.reduce(function (a, b) { return a + b; }, 0); hh += Math.max(1, Math.ceil(n / per)) * (sz + step) - step; });
                    if (hh <= SHEET_ROWS_H) return sz;
                }
                return PILL_MIN;
            }
            /* 畫「藥單」：每個時段一行（時段名 + 該放的藥丸圖案） */
            function drawSheet() {
                sheetEl.innerHTML = '';
                sheetEl.className = 'pillbox-sheet';
                var ssz = sheetPillSize(Sh.sheet);
                Sh.sheet.forEach(function (row, s) {
                    var line = h('div', { 'class': 'pillbox-line' }, [h('span', { 'class': 'pillbox-line__name', text: SLOT_NAME[s] })]);
                    var pl = h('span', { 'class': 'pillbox-line__pills' });
                    row.forEach(function (c, k) { for (var i = 0; i < c; i++) pl.appendChild(pillSvg(k, ssz)); });
                    line.appendChild(pl);
                    sheetEl.appendChild(line);
                });
            }

            /* 畫藥丸盤與藥盒：拖曳結束或點一下之後才重畫，拖曳當中不重畫（否則手指按著的那個元素會被刪掉） */
            /* 畫藥丸盤與藥盒（拖曳結束、或點一下之後才重畫；拖曳當中不重畫）*/
            /* 建立一顆可操作的藥丸：按下去就開始拖曳 */
            function pillItem(p, size) {
                var el = h('div', { 'class': 'pillbox-item', attrs: { 'data-id': String(p.id) } }, [pillSvg(p.kind, size)]);
                el.addEventListener('pointerdown', function (e) { startDrag(e, p, el, size); });  /* 指標事件（pointer）：手指與滑鼠通用，分成按下、移動、放開三種 */
                return el;
            }
            /* 藥丸太多時縮小圖示，才擠得進藥盤與格子（舞台寬固定 500px） */
            /* 藥丸太多的時候縮小一點，才擠得進藥盤與格子（舞台寬固定 500，兩列是塞得下的上限）*/
            /* V1.43.0：放大成 160%，放不下就縮小（藥盤：寬度扣掉內距，高度 TRAY_ROWS_H；藥盒格子：格子的寬高扣掉內距與時段名） */
            function trayPillSize(n) { return fitPill(n, n <= 40 ? TRAY_PILL : TRAY_PILL_MANY, (sheetEl.clientWidth || 440) - 28 - 4, TRAY_ROWS_H, 10); }
            function cellPillSize(n) {
                var slots = Math.max(1, Sh ? Sh.slots : 2), bw = boxEl.clientWidth || 440, bh = boxEl.clientHeight || 200;
                var cw = (bw - 10 * (slots - 1)) / slots - 12 - 8, ch = bh - 16 - 8 - 44;
                return fitPill(n, n <= 8 ? 36 : (n <= 10 ? 30 : 26), Math.max(40, cw), Math.max(40, ch), 6);
            }
            /* 畫藥丸盤 */
            function drawTray() {
                sheetEl.innerHTML = '';
                sheetEl.className = 'pillbox-sheet pillbox-tray';
                sheetEl.appendChild(h('div', { 'class': 'pillbox-tray__cap', text: '藥丸（拖曳到下面的格子）' }));
                var grid = h('div', { 'class': 'pillbox-tray__grid' });
                var inTray = pills.filter(function (p) { return p.where < 0; }), sz = trayPillSize(inTray.length);  /* filter：留下符合條件的元素，回傳新陣列 */
                inTray.forEach(function (p) { grid.appendChild(pillItem(p, sz)); });
                sheetEl.appendChild(grid);
            }
            /* 畫藥盒：每個時段一格，點格子可以選取；格子裡的藥丸也可以再拖出來 */
            function drawBox() {
                boxEl.innerHTML = '';
                Sh.sheet.forEach(function (_, s) {
                    var cell = h('div', { 'class': 'pillbox-cell' + (s === sel ? ' pillbox-cell--sel' : ''), attrs: { 'data-s': String(s) } }, [h('span', { 'class': 'pillbox-cell__name', text: SLOT_NAME[s] })]);
                    var wrap = h('span', { 'class': 'pillbox-cell__pills' });
                    var inCell = pills.filter(function (p) { return p.where === s; }), sz = cellPillSize(Math.max(inCell.length, Math.ceil(needTotal(Sh.sheet) / Sh.slots) + 1));
                    inCell.forEach(function (p) { wrap.appendChild(pillItem(p, sz)); });
                    cell.appendChild(wrap);
                if (fxOn) cell.style.backgroundImage = 'url(' + Skin.sprite('pillbox-slot' + s, 36, 36, slotIcon(s), 3) + ')';
                    cell.addEventListener('pointerdown', function (e) { if (state === 'fill' && !(e.target.closest && e.target.closest('.pillbox-item'))) { sel = s; Sfx.play('click'); drawBox(); } });  /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
                    boxEl.appendChild(cell);
                });
            }
            /* 只有填藥盒階段才重畫 */
            function redraw() { if (state === 'fill') { drawTray(); drawBox(); } }

            /* 拖曳功能：手指移動不到 DRAG_MOVE_PX（8px）就算「點一下」，超過才算拖曳 */
            /* ─── 拖曳（手指移動不到 DRAG_MOVE_PX 就算「點一下」）─── */
            var dragging = null, GHOST = Math.round(GHOST_PILL * PILL_SCALE);
            /* startDrag：手指按在某顆藥丸上時呼叫 */
            function startDrag(e, p, el, size) {
                if (state !== 'fill' || dragging) return;
                e.preventDefault();                     /* preventDefault：取消瀏覽器的預設動作（例如拖曳時的捲動、文字選取） */
                /* setPointerCapture：讓手指移出這個元素外仍持續收到 pointermove／pointerup */
                try { el.setPointerCapture(e.pointerId); } catch (err) { }  /* setPointerCapture：手指移出元素範圍後，仍然持續收到這個元素的移動事件（拖曳才不會中斷） */
                /* ghost 是跟著手指跑的「分身」，畫在最上層的 .pillbox-layer 上；kit.localPt 把螢幕座標換算成舞台座標 */
                var pt = kit.localPt(e, layer), ghost = h('div', { 'class': 'pillbox-ghost' }, [pillSvg(p.kind, GHOST)]);
                dragging = { id: e.pointerId, p: p, el: el, x0: e.clientX, y0: e.clientY, ghost: ghost, moved: false };
                layer.appendChild(ghost);
                ghost.style.width = ghost.style.height = GHOST + 'px';
                ghost.style.left = (pt.x - GHOST / 2) + 'px'; ghost.style.top = (pt.y - GHOST / 2) + 'px';
                ghost.style.display = 'none';
                /* 手指移動 */
                function move(ev) {
                    if (!dragging || ev.pointerId !== dragging.id) return;
                    var dx = ev.clientX - dragging.x0, dy = ev.clientY - dragging.y0;
                    /* 還沒移動超過 8px 就不當作拖曳 */
                    if (!dragging.moved && dx * dx + dy * dy < DRAG_MOVE_PX * DRAG_MOVE_PX) return;
                    /* 第一次超過門檻：顯示分身、讓原本那顆變淡 */
                    if (!dragging.moved) { dragging.moved = true; ghost.style.display = ''; el.classList.add('pillbox-item--lifted'); }  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
                    var q = kit.localPt(ev, layer);
                    ghost.style.left = (q.x - GHOST / 2) + 'px'; ghost.style.top = (q.y - GHOST / 2) + 'px';
                    /* 標出手指正在哪一格上方（該格亮綠色） */
                    markTarget(ev.clientX, ev.clientY);
                }
                /* 手指放開 */
                function up(ev) {
                    if (!dragging || ev.pointerId !== dragging.id) return;
                    /* 拖曳結束就拿掉三個事件監聽，避免累積 */
                    el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
                    var d = dragging; dragging = null;
                    if (d.ghost.parentNode) d.ghost.parentNode.removeChild(d.ghost);
                    clearMarks();
                    if (state !== 'fill') return;
                    /* 沒有移動 → 當成「點一下」；有移動 → 看放在哪裡 */
                    if (!d.moved) tapPill(d.p);
                    else dropPill(d.p, targetAt(ev.clientX, ev.clientY));
                }
                el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
            }
            /* 放開的位置在哪：document.elementsFromPoint 取得該座標上所有重疊的元素，由上往下找出藥盒的格子或藥盤 */
            /* 放開的位置在哪：回傳 { s:格子編號 } 或 { tray:true } 或 null */
            function targetAt(x, y) {
                var els = document.elementsFromPoint(x, y);
                for (var i = 0; i < els.length; i++) {
                    var c = els[i].closest && els[i].closest('.pillbox-cell');
                    if (c && boxEl.contains(c)) return { s: Number(c.getAttribute('data-s')) };
                    if (els[i].closest && els[i].closest('.pillbox-tray')) return { tray: true };
                }
                return null;
            }
            /* 拖曳中標出目前所在的格子 */
            function markTarget(x, y) {
                clearMarks();
                var t = targetAt(x, y);
                if (t && t.s != null) { var c = boxEl.children[t.s]; if (c) c.classList.add('pillbox-cell--over'); }
            }
            function clearMarks() { [].forEach.call(boxEl.children, function (c) { c.classList.remove('pillbox-cell--over'); }); }
            /* 放下：放進格子（位置=格子編號）或放回藥盤（位置=-1） */
            function dropPill(p, t) {
                var put = t && t.s != null ? t.s : -1; if (put >= 0) setTimeout(function () { if (!my.dead) plop(put); }, 0);
            if (t && t.s != null) { p.where = t.s; sel = t.s; Sfx.play('pop'); }
                else if (t && t.tray) { p.where = -1; Sfx.play('click'); }
                redraw();
            }
            /* 點一下：藥盤裡的藥丸放進目前選取的格子；格子裡的藥丸回到藥盤 */
            /* 點一下：藥盤裡的藥丸放進目前選取的格子；格子裡的藥丸回到藥盤 */
            function tapPill(p) {
                if (p.where < 0) { p.where = sel; Sfx.play('pop'); setTimeout(function () { if (!my.dead) plop(sel); }, 0); } else { p.where = -1; Sfx.play('click'); }
                redraw();
            }

            /* 開始一關 */
            function startLevel() {
                if (my.dead) return;
                var id = ++lvId;
                /* 產生這關的單子（跟上一關不同）與藥丸盤 */
                Sh = makeSheet(level, null, prevSh); prevSh = Sh;
                pills = makeTray(Sh.sheet, level).map(function (k) { return { id: nextId++, kind: k, where: -1 }; });
                /* 藥盒的欄數＝時段數：所有格子排成一列、平分整個寬度 */
                boxEl.style.gridTemplateColumns = 'repeat(' + Sh.slots + ', minmax(0, 1fr))';
                sel = 0; state = 'show';
                T.setHead('第 ' + level + ' 關');
                setHead('記住每個時段的藥丸');
                meta();
                /* 顯示單子，藥盒先變淡、按鈕先隱藏 */
                drawSheet(); drawBox();
                acts.style.visibility = 'hidden'; boxEl.classList.add('pillbox-box--dim');
                T.time.clear(); T.time.el.style.visibility = 'hidden'; ring.style.display = '';                 /* 看單子：不用底下的藍色倒數條，改用標題旁的圓環 */
                /* 主控台印出這關單子與藥盤的實際內容（除錯用） */
                try { console.info('[分藥盒] 第 ' + level + ' 關 單子：' + Sh.sheet.map(function (r, s) { return SLOT_NAME[s] + '＝' + rowText(r); }).join('；') + '；藥盤共 ' + pills.length + ' 顆（需要 ' + needTotal(Sh.sheet) + ' 顆，其中干擾 ' + pills.filter(function (p) { return p.kind >= 4; }).length + ' 顆）；看 ' + showSec(level, Sh.sheet).toFixed(1) + ' 秒、填 ' + fillSec(Sh.sheet).toFixed(0) + ' 秒'); } catch (e) { }
                var t0 = performance.now(), lim = showSec(level, Sh.sheet) * 1000;  /* performance.now()：高精度的時間（毫秒），計時用 */
                /* 看單子的倒數時間條 */
                setRing(1, lim / 1000);
                Reaction.kit.every(my, 50, function () { if (id !== lvId || state !== 'show') return false; var left = lim - (performance.now() - t0); setRing(left / lim, left / 1000); });  /* kit.every：每 50 毫秒更新一次圓環就夠順了（省電） */
                /* 時間到：蓋掉單子，換成藥丸盤，進入「填藥盒」階段，開始填藥盒的倒數 */
                my.after(lim, function () {
                    if (id !== lvId || state !== 'show') return;
                    state = 'fill';
                    ring.style.display = 'none'; T.time.el.style.visibility = '';                    /* 填藥盒：隱藏圓環，照舊用底下的藍色倒數條 */
                    drawTray(); drawBox();
                    /* 操作提示（只在第一次進遊戲時）：手指＋箭頭，從藥盤裡「第一顆該放的藥丸」往「它要放進的藥盒格子」重複移動（第一關的正確放法） */
                    if (Reaction.kit.once('pillbox.hint')) (function () {  /* kit.once(key)：同一個頁面只有第一次回傳 true（用來讓提示只出現一次） */
                        for (var s = 0; s < Sh.slots; s++) {
                            for (var k = 0; k < Sh.kinds; k++) {
                                if (!(Sh.sheet[s][k] > 0)) continue;
                                var pill = pills.filter(function (p) { return p.kind === k && p.where < 0; })[0];
                                var itemEl = pill && root.querySelector('.pillbox-item[data-id="' + pill.id + '"]');  /* querySelector：用 CSS 選擇器在網頁裡找元素 */
                                if (itemEl && boxEl.children[s]) { Reaction.kit.hintOn(root, itemEl, { mode: 'drag', to: boxEl.children[s], text: '請把藥丸拖進藥盒格子' }); return; }
                            }
                        }
                    })();
                    setHead('把正確的藥丸拖曳到格子裡');
                    acts.style.visibility = 'visible'; boxEl.classList.remove('pillbox-box--dim');
                /* 第一次開場示範：藥丸的影子從盤子一顆一顆飛進每個格子（輪流飛，不透露答案），格子跟著亮一下 */
                if (fxOn) Skin.intro(my, 'pillbox', 200, function (fx) { var n = Sh.slots; fx.play(800 * n, function (x, p) { if (state !== 'fill' || dragging || pills.some(function (q) { return q.where >= 0; })) return false; var u = p * n, i = Math.min(n - 1, Math.floor(u)), e = u - i, a = Skin.at(sheetEl, 0.5, 0.62), c = boxEl.children[i]; if (!c) return false; var b = Skin.at(c, 0.5, 0.55), q = Skin.io(Skin.seg(e, 0.05, 0.7)), px = Skin.lerp(a.x, b.x, q), py = Skin.lerp(a.y, b.y, q) - Math.sin(q * Math.PI) * 40; x.globalAlpha = Math.min(1, e * 8, (1 - e) * 6) * 0.9; Skin.drop(x, 8, 5, 0.35); Skin.circ(x, px, py, 21); x.fillStyle = Skin.rg(x, px, py, 22, ['#ffffff', '#f3efe6', '#cfc6b4'], -6, -7); x.fill(); Skin.noDrop(x); if (e > 0.66) { var k = (e - 0.66) / 0.34, w = c.clientWidth / 2, hh = c.clientHeight / 2; x.globalAlpha = 1 - k; Skin.rr(x, b.x - w - 6 * k, b.y - hh * 1.1 - 6 * k, w * 2 + 12 * k, hh * 2 + 12 * k, 16); x.strokeStyle = '#f39a1d'; x.lineWidth = 6 * (1 - k) + 1; x.stroke(); } }); });
                    Sfx.play('go');
                    /* 填藥盒的倒數（kit.countdown：時間橫條由左向右增長）；時間到了：submit(true) 會先判斷藥盒，放對就過關 */
                    cd = kit.countdown(my, T.time, fillSec(Sh.sheet) * 1000, function () { if (id === lvId && state === 'fill') submit(true); });
                });
            }

            /* 送出判定：timeout 表示是時間到而不是玩家按「好了」 */
            function submit(timeout) {
                if (state !== 'fill') return;
                state = 'judged';
                if (cd) cd.stop();
                if (!timeout) T.time.clear();           /* 按「好了」＝橫條清空；時間到＝停在整條紅色 */
                /* boxCounts() 統計目前藥盒的內容 */
                var box = boxCounts();
                var ok = judge(Sh.sheet, box);     /* 時間到了也先判斷：已經放對就算過關（跟撥時間、撕日曆一致）*/
                /* 揭曉：把單子重新顯示出來，讓玩家比對 */
                drawSheet();                       /* 揭曉：把單子再亮出來 */
                if (ok) {
                    cleared = level;
                    if (Reaction.setBest(ID, cleared, function (v, b) { return v > b; })) newRec = true;
                    Sfx.play('win');
                    setHead(timeout ? '時間到，剛好放對了！' : '全部正確！'); thanks(true, 1900);
                    level++;
                    meta();
                    kit.passCard(my, { level: cleared, host: root, hold: 1400 }, startLevel);
                    return;
                }
                /* 答錯：一次就結束，並列出哪些時段不一樣 */
                Sfx.play('bad');
                var wrong = [];
                Sh.sheet.forEach(function (r, s) { if (!sameRow(pad(r), box[s])) wrong.push(SLOT_NAME[s] + '：應放 ' + rowText(pad(r)) + '，你放了 ' + rowText(box[s])); });
                setHead(timeout ? '時間到了！' : '有 ' + wrong.length + ' 格不一樣');
            thanks(false, 2200);
                /* 錯的格子標橘 */
                /* 錯的格子標橘色 */
                [].forEach.call(boxEl.children, function (c, s) { if (!sameRow(pad(Sh.sheet[s]), box[s])) c.classList.add('pillbox-cell--bad'); });
                meta();
                /* 顯示結算 */
                kit.timedOut(timeout === true); my.after(kit.endWait(2200), function () {
                    /* kit.resumeFrom：失敗後可從前 5 關繼續 */
                    var back = kit.resumeFrom(level);
                    kit.result(root, {                  /* kit.result：顯示結算卡片（成績、評語、再玩一次…），並自動記最佳紀錄、送世界排行榜 */
                        score: cleared,        /* 世界排行榜成績（跟 setBest 存的同一個數字） */
                        num: cleared + ' 關', label: cleared >= 8 ? '細心的好幫手！' : (cleared >= 4 ? '記得很清楚！' : '再試一次，會更準！'),
                        lines: wrong.slice(0, 3), note: '藥丸是虛構的圖案，不是用藥建議；遊戲成績，不是醫療檢查',
                        isNew: newRec, sfx: cleared >= 5 ? 'win' : 'fail', onAgain: function () { round(1); },
                        resume: { level: back, run: function () { round(back); } }
                    });
                });
            }
            /* 「清空這格」：把目前選取格子的藥丸全部放回藥盤 */
            clear.addEventListener('pointerdown', function (e) { e.preventDefault(); if (state === 'fill') { pills.forEach(function (p) { if (p.where === sel) p.where = -1; }); Sfx.play('click'); redraw(); } });
            /* 「好了」：送出 */
            done.addEventListener('pointerdown', function (e) { e.preventDefault(); submit(false); });

            /* G.debug：測試用後門，fill() 可以一鍵把藥丸依單子放好 */
            G.debug = {
                state: function () { return { level: level, state: state, cleared: cleared, sheet: Sh && Sh.sheet, box: Sh && boxCounts(), sel: sel, tray: pills.filter(function (p) { return p.where < 0; }).length, pills: pills.length }; },
                /* 依單子把藥丸放進藥盒（wrong＝true 時故意放一顆干擾藥丸進第一格）*/
                fill: function (wrong) {
                    if (state !== 'fill') return state;
                    pills.forEach(function (p) { p.where = -1; });
                    Sh.sheet.forEach(function (row, s) {
                        row.forEach(function (c, k) {
                            for (var i = 0; i < c; i++) { var p = pills.filter(function (q) { return q.where < 0 && q.kind === k; })[0]; if (p) p.where = s; }
                        });
                    });
                    if (wrong) { var d = pills.filter(function (q) { return q.where < 0 && q.kind >= 4; })[0]; if (d) d.where = 0; }
                    redraw(); return state;
                },
                submit: function () { submit(false); return state; },
                drop: function (id, s) { var p = pills.filter(function (q) { return q.id === id; })[0]; if (p) { p.where = s; redraw(); } }
            };
            /* 開場等 300 毫秒再開始第一關 */
            my.after(300, startLevel);
        }

        /* V1.34.0：從「個人最佳關卡 − 5」開始（沒玩過就是第 1 關），見 kit.enter（reaction_kit.js） */

        kit.enter(ID, round);
    }

    /* ═══ 主題外觀（V1.73）：幫阿嬤分藥 ═══ 夾板上的吃藥單、白瓷盤上的藥丸、藍色藥盒（太陽、月亮圖示）；分對了，阿嬤出來道謝。 */
    var SKIN = {
        ink: 'dark', flat: true,
        bg: function (x, W, H) { Skin.wood(x, 0, 0, W, H, { c: '#f7e9cf', line: '#e3cda8', n: 7, seed: 21 }); }          // 淡色木桌（配角）
    };
    /* 時段圖示：早（日出）、午（大太陽）、晚（月亮）、睡前（月亮加 Z） */
    function slotIcon(s) { return function (x) { var S = Skin, i; if (s < 2) { for (i = 0; i < 8; i++) { var a = i * Math.PI / 4; if (!s && Math.sin(a) > 0.1) continue; S.line(x, [[18 + Math.cos(a) * 12.5, 18 + (s ? 0 : 6) + Math.sin(a) * 12.5], [18 + Math.cos(a) * 16, 18 + (s ? 0 : 6) + Math.sin(a) * 16]], '#f39a1d', 3.4); } x.save(); if (!s) { x.beginPath(); x.rect(0, 0, 36, 26); x.clip(); } S.circ(x, 18, s ? 18 : 24, 8.4); S.box(x, '#ffc53a', 2.4); x.restore(); if (!s) S.line(x, [[3, 27], [33, 27]], S.INK, 3); } else { x.beginPath(); x.arc(17, 18, 13, 0.5, 5.1); x.arc(23, 14, 10.4, 4.5, 1.1, true); x.closePath(); S.box(x, '#ffd45c', 2.4); if (s === 3) { x.fillStyle = '#3c5fa8'; x.font = '900 15px sans-serif'; x.fillText('Z', 23, 17); x.font = '900 11px sans-serif'; x.fillText('z', 29, 27); } else { x.fillStyle = '#f0b63a'; S.star(x, 28, 24, 5, 5, 0.45, 0); x.fill(); } } }; }
    /* 過關、失敗：請吉祥物舞獅出場 */
    function lion(pass, ms) {
        if (!window.Skin || !window.Mascot) return;
        var fx = Skin.fx(); Reaction.kit.ownLion(fx, { x: fx.W / 2, y: fx.H - 4, h: 190, moods: ['yeah'] });
    }
    /* ═══ 主題外觀結束 ═══ */

    /* 遊戲身分證 */
    var G = {
        skin: SKIN,                       // 主題外觀（背景與文字顏色；js/skin.js）
        id: ID,
        name: '分藥盒',
        rule: '先看吃藥單，**記住每個時段有哪些顏色、什麼形狀、幾顆藥丸**。單子收起來後，上面會出現一堆藥丸（還混了顏色或形狀不一樣的干擾藥丸，數量也故意多放），用手指把正確的藥丸拖曳到下面藥盒的格子，按「好了」。藥丸是虛構的圖案，**這是記憶遊戲，不是用藥建議**。越後面單子上的藥丸越多，**填錯一次就結束**。',
        mount: mount,
        /* 世界排行榜的成績規格 */
        score: SCORE,
        /* test 匯出純函式，給 Node 自動測試（test/reaction/t_pillbox.js）用 */
        test: { fitPill: fitPill, PILL_SCALE: PILL_SCALE, PILL_MIN: PILL_MIN, MAX_TRAY: MAX_TRAY, makeTray: makeTray, extraMax: extraMax, decoyKinds: decoyKinds, needTotal: needTotal, pad: pad, N_KINDS: N_KINDS, KIND_NAME: KIND_NAME, EXTRA_END: EXTRA_END, slotCount: slotCount, kindCount: kindCount, maxCnt: maxCnt, perPill: perPill, showSec: showSec, fillSec: fillSec, pillTarget: pillTarget, shapeFor: shapeFor, sheetKey: sheetKey, makeSheet: makeSheet, judge: judge, rowDiff: rowDiff, sameRow: sameRow, total: total, RAMP_LEVELS: RAMP_LEVELS, SHOW_BASE: SHOW_BASE, PILLS_START: PILLS_START, PILLS_STEP: PILLS_STEP, PILLS_MAX: PILLS_MAX, HEADROOM: HEADROOM }
    };
    /* 登記到遊戲清單 */
    Reaction.register(G);
})();
