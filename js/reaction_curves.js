/* ═══════════════════════════════════════════════════════════════════
   reaction_curves.js — 秒反應・誰先到？
   樣式：css/games/reaction_curves.css（這款專屬的 class 一律以「curves-」開頭；共用元件在 css/reaction_common.css）
   黑色畫面，左右各一條從上到下的「尋寶路線」繩子，判斷哪一條比較短。按下按鈕後，兩顆球用
   一樣的速度沿著繩子滑下來，看誰先到。
   ───────────────────────────────────────────────────────────────────
   · 繩子像手畫的蜿蜒尋寶路線：起點在自己那一半畫面的上方中間、終點在下方中間（兩條一樣），佔滿那半邊的寬度，
     會繞大環、往回爬、一層套一層，但整條路不交叉。每條繩子只在自己那一半，不會跨到另一半。
   · 怎麼畫（makeShape）：
       ① 把自己那半邊切成 COLS 欄 × ROWS 列的格點，從上面走到下面、每個格點最多走一次、斜線不交叉（walkGrid）——
          可以往旁邊走、往回往上走，所以會自然繞出大大小小的環；
       ② 把格點隨機推歪（JITTER），整條路磨圓（ROUND），再加一點手繪的起伏（WAVE）；
       ③ 左右各自拉滿到半邊的邊緣，每隔 CTRL_GAP 像素取一個控制點，用 Catmull-Rom 曲線連起來（每 3px 取一點，記錄累積弧長）。
   · 長度怎麼控制（makeRope）：依目標長度決定格點要走幾格，畫完再把左右寬度乘上倍率 α（限制在 WIDTH 範圍）微調到剛好。
     左右兩條用同一套做法、同一個 α 範圍，不能靠「哪條比較窄」猜長短。做出來的曲線不合格（太貼、超出範圍、轉彎次數或
     往回繞的程度不對）就換一條重抽。
   · 路徑不能重疊（validRope）：整條都在自己的半邊裡，而且「弧長相隔超過 SEP_PX 的兩點」距離都要 ≥ CLEAR_PX（用格子雜湊檢查，O(n)）。
   · 難度全部是「第 1 關 → 第 RAMP_LEVELS（30）關」線性變化，之後維持：長度差、繩子長度、轉彎次數、往回繞的程度、視覺陷阱。
   · 長度差（長的比短的多幾 %，DIFF）：先做出短的那條，再做長的那條，只把它的左右寬度倍率 α 用二分搜尋調到
     L_長 = L_短 × (1 + 差)——所以每一關的差距是精確的，不是大概。
   · V1.59 玩家意見：**越難的關卡繩子越長**，才不容易一眼判斷（LEN、lenFor）。
   · 轉彎次數 K：一條路大約有幾個「大彎」（同一邊連續轉超過 TURN_DEG 度算一個，turnStats 量的是畫出來的曲線）。
     還會刻意讓「比較短的那條轉彎比較多」（視覺陷阱 TRAP，機率隨關卡線性上升）。
   · 曲線改版（本版）：使用者給了一張手繪參考圖——曲線要佔滿半邊寬度、能大幅度環繞、上下捲曲。舊畫法（kit.meander，
     「烏龜走路」接圓弧）只用到半邊寬度的四五成：650～1000px 的長度分給六個彎，每個彎自然只有一點點寬。
     所以換成上面的「格點遊走」畫法，LEN 也跟著加長（要畫出佔滿寬度＋往回繞，至少要約 950px）。
   · 第 DASH_FROM 關起畫成虛線：白色底線上疊紅色虛線，左右兩條的「紅段／白段」長度明顯不同，
     沒辦法靠數虛線段數來比長度。
   · V1.44.0 玩家意見（曲線太死板）：以前的繩子大多只是把控制點往左右移動，上下都固定在一個梯子上，所以看起來很生硬。當時改成蜿蜒畫法（kit.meander，
     「照抄曲線」現在仍在用）；整條曲線絕對不交疊（重疊會讓玩家誤判）這條規則沿用到現在。
   · V1.43.0 玩家意見：
       ① **曲線儘量靠近左右兩側的邊緣、而且可以往上繞**（以前只是在中間左右扭動，很單調）：（當時的做法是把轉折點拉向兩側、加大上下打亂幅度；
         之後整個換過兩次畫法，現在見上面「怎麼畫」。）
       ② **左右兩條虛線的紅白間距要接近**（以前一條 6／6、另一條 34／20，差太多，沒有誤導的作用）：兩條的虛線週期（紅段＋白段）
         只差在「週期 × 長度」讓兩條的虛線**段數幾乎一樣**——長的那條週期乘上 長度比 × (1＋隨機 −4%～＋6%)，所以靠數紅白段數猜不出誰比較短
         （段數差距比長度差距小，有時段數還是短的那條比較多），見 dashFor。
   · 球的位置＝沿繩子走過的弧長（兩顆球速度相同），所以短的先到。速度預設 BALL_SPEED px/s，繩子太長時
     加快到「短的那條在 TRAVEL_MAX_S 秒內到」。判定在按按鈕的瞬間就決定了（比較兩條繩子的長度）。
   · 揭曉：短的那顆球一抵達終點，**長的那條繩子上的球立刻停在原地**（弧長相同，所以停的位置就是「還差多少」），
     並把長繩子「還沒走完的那一段」用橘色標出來、那條的終點圈閃動。如果這一段很短（長度差小），鏡頭（SVG 的 viewBox）會
     慢慢放大到只框住「停住的球＋剩下的路＋終點」（zoomCamera），讓玩家看清楚球離終點還有多遠；差距夠大就不放大。
   · 答錯就結束，成績＝過幾關；失敗後可以從「失敗關卡 − 5」繼續。
   ═══════════════════════════════════════════════════════════════════ */

/* （檔案結構說明見 js/reaction_sticks.js 開頭的「新手導讀」） */
(function () {
    'use strict';

    var ID = 'curves';

    /* 世界排行榜的成績規格（欄位說明見 js/leaderboard.js 開頭）；資料庫 MF_games 裡 curves 那一列要一致
       （node test/leaderboard/gen_games_sql.cjs 會從這裡產生 insert，test/reaction/t_leaderboard.js 會檢查兩邊是否一致）。 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 200 };
    var h = UI.h;
    var kit = Reaction.kit;

    /* 設定集中在這一區 */
    /* ═══ 可以自己調的參數 ═══ */
    var RAMP_LEVELS = 30;                                 /* 第幾關起難度到頂（之後維持最難） */
    /* 以下寫成 [第 1 關, 到頂] 的參數，都從第 1 關線性走到第 RAMP_LEVELS 關 */
    var DIFF = [8, 0.5];                                   /* 兩條繩子的長度差（%）：長的比短的多幾 % */
    var LEN = [800, 1800];                               /* 比較短的那條路有多長（px，以曲線區高 LEN_REF_H 為準，畫面矮就等比例縮短）：越長越難判斷。低於約 950 就畫不出「佔滿寬度＋往回繞」 */
    var K = [4, 8];                                       /* 轉彎次數：一條路大約幾個「大彎」（見 TURN_DEG） */
    var K_TOL = 1;                                        /* 轉彎次數可以差幾個 */
    var CLIMB = [0.16, 0.32];                             /* 上下回繞程度：整條路「往上走」的部分至少占幾成（調到 0.5 以上會很難出題） */
    var TRAP = [0, 0.66];                                  /* 「短的那條轉彎比較多」的機率（視覺陷阱） */
    /* ── 曲線形狀 ── */
    var WIDTH = [0.9, 1.0];                               /* 橫向佔寬：每條路的左右寬度占「自己那半邊可用寬度」的幾成（兩條各自在這範圍裡） */
    var COLS = [3, 4];                                    /* 格點欄數：越少＝彎越大越圓；越多＝彎越小越密 */
    var ROWS = [5, 10];                                   /* 格點列數的範圍（程式依長度自己挑） */
    var DENSITY = [0.55, 0.86];                           /* 格點大約走掉幾成：越高＝路越擠、繞得越滿 */
    var JITTER = 0.26;                                    /* 格點隨機推歪多少（占一格的比例）：越大越不規則 */
    var ROUND = 26;                                       /* 彎角磨圓的程度（px）：越大弧越圓 */
    var WAVE = 4;                                         /* 手繪起伏的幅度（px），0＝很平滑 */
    var WAVE_LEN = [200, 340];                            /* 手繪起伏一個波長多長（px） */
    var WALK = { straight: 0.55, side: 1.25, down: 0.8 }; /* 在格點上走的偏好：straight 繼續同方向（越小越常轉彎）、side 橫著走、down 直上直下 */
    var SEED = 0;                                         /* 隨機種子：0＝每次都不一樣；填其他整數＝每一關固定出同一組曲線（調參數時方便比較） */
    var LEN_JITTER = 0.03;                                /* 短繩實際長度在目標的 ±3% 之間 */
    var LEN_REF_H = 528;                                  /* LEN、ROUND、WAVE 這些 px 是以這個曲線區高度為準 */
    var RELAX_TRIES = 150, PLAIN_TRIES = 300;             /* 出題保底：試超過 RELAX_TRIES 次，寬度、長度、轉彎次數放寬；超過 PLAIN_TRIES 次連轉彎與回繞都不要求（一定出得了題） */
    var LONG_TRIES = 60;                                  /* 短的那條做好之後，長的那條最多重抽幾次，還不行就整組重來 */
    var CTRL_GAP = 20;                                    /* 曲線上每隔幾像素取一個控制點（再用 Catmull-Rom 連成平滑曲線） */
    var TURN_DEG = 100, TURN_NOISE = 25;                  /* 方向往同一邊連續轉超過 TURN_DEG 度算一個大彎；中途反向不到 TURN_NOISE 度不算中斷 */
    var ROW_PAD = 0.55, POLY_FIT = 1.13;                  /* ROW_PAD：最上、最下一列離端點多遠（占一列）；POLY_FIT：格點折線要比想要的長度長幾倍（磨圓後會變短） */
    /* 第 4 關起畫成虛線（無法靠數段數比長度） */
    var TIME_S = 60;                                      /* 每一關選邊的時間限制（秒，V1.58.0，給得很寬裕）：時間到就結束 */
    var DASH_FROM = 4;                                    /* 第幾關起是虛線 */
    /* 球的速度下限；繩子太長時會加快，讓短的那條在 5 秒內到 */
    var BALL_SPEED = 230;                                 /* 球的速度（px/秒）下限 */
    var TRAVEL_MAX_S = 5;                                 /* 短的那條最多滑幾秒（繩子太長就加快）*/
    var VW = 468;                                         /* SVG 寬 */
    var PAD_TOP = 36, PAD_BOT = 36;                 /* PAD_TOP：曲線區上緣的留白（px）；PAD_BOT：下緣的留白（px） */
    var SIDE_PAD = 22;                                    /* 繩子離自己那半邊的左右邊緣至少這麼遠 */
    var STEP_PX = 3;                                      /* 取樣間隔 */
    /* 路徑不重疊：弧長相隔超過 SEP_PX 的兩點，距離要 ≥ CLEAR_PX */
    var CLEAR_PX = 24, SEP_PX = 70;                       /* 路徑不重疊：弧長相隔 > SEP_PX 的兩點距離 ≥ CLEAR_PX */
    var DASH_PERIODS = [14, 18, 24];                      /* 虛線的基本週期（紅段＋白段，px）：短的那條用它 */
    var DASH_JITTER = [-0.04, 0.06];                      /* 長的那條週期 ＝ 基本週期 × 長度比 × (1 ＋ 這個範圍的亂數)：段數只差幾 % */
    var DASH_RED = 0.55;                                  /* 紅段佔一個週期的比例 */
    /* 揭曉時的鏡頭放大：長繩子「球停住之後還沒走完的那一段」的長度（弧長）不超過 ZOOM_REST_MAX px（差距很小）才放大；
       放大的框是那一段路的外框（加 ZOOM_PAD 的邊），倍率至少 ZOOM_MIN（不到就不動）、最多 ZOOM_MAX 倍，花 ZOOM_MS 毫秒 */
    var ZOOM_REST_MAX = 140, ZOOM_MIN = 1.35, ZOOM_MAX = 4.5, ZOOM_PAD = 44, ZOOM_MS = 900;
    var CTRL_FRAC = 0.99;                                 /* 控制點最多伸到半幅寬的這個比例（留一點空間給曲線過彎） */

    /* 這一關的長度差（%） */
    function diffFor(level) { return kit.ramp(level, DIFF[0], DIFF[1], RAMP_LEVELS); }  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */
    /* 這一關短繩的目標長度（px，曲線區高 LEN_REF_H 時） */
    function lenFor(level) { return kit.ramp(level, LEN[0], LEN[1], RAMP_LEVELS); }
    /* 這一關的轉彎次數 */
    function kBase(level) { return Math.round(kit.ramp(level, K[0], K[1], RAMP_LEVELS)); }
    /* 這一關路線「往上走」的最低比例 */
    function climbFor(level) { return kit.ramp(level, CLIMB[0], CLIMB[1], RAMP_LEVELS); }
    function fmtBest(v) { return v == null ? '' : '最佳 ' + v + ' 關'; }

    /* 純函式（也給 Node 測試用） */
    /* ═══ 純函式（也給 Node 測試用）═══ */
    /* 點到線段的距離（先把點投影到線段上，再算兩點距離） */
    /* 點 p 到線段 q-r 的距離 */
    function ptSeg(p, q, r) {
        var dx = r.x - q.x, dy = r.y - q.y, l2 = dx * dx + dy * dy, t = l2 ? Math.max(0, Math.min(1, ((p.x - q.x) * dx + (p.y - q.y) * dy) / l2)) : 0;
        var ex = q.x + t * dx - p.x, ey = q.y + t * dy - p.y; return Math.sqrt(ex * ex + ey * ey);  /* Math.sqrt：開根號（算兩點距離時常用：勾股定理） */
    }
    /* 兩條線段之間的最短距離；若相交就是 0（ccw 判斷三點的轉向，轉向相異即表示相交） */
    /* 兩條線段（a-b、c-d）之間的最短距離 */
    function segDist(a, b, c, d) {
        var pd = ptSeg;
        function ccw(p, q, r) { return (r.y - p.y) * (q.x - p.x) > (q.y - p.y) * (r.x - p.x); }
        if (ccw(a, c, d) !== ccw(b, c, d) && ccw(a, b, c) !== ccw(a, b, d)) return 0;      /* 相交 */
        return Math.min(pd(a, c, d), pd(b, c, d), pd(c, a, b), pd(d, a, b));
    }
    /* 第一步：在 C 欄 × R 列的格點上走一條路，從最上列走到最下列，每個格點最多走一次，可以往八個方向走（所以能橫走、往回往上走），
       但一步不能折返超過 90 度、兩條斜線不能交叉。整條折線（含起點、終點那兩段）的長度要在 g.min～g.max 之間，而且最左欄、最右欄都要走到（佔滿寬度）。
       g＝{ C, R, cw（欄距 px）, ch（列距 px）, pad（最上列離起點 px）, min, max }。
       用「深度優先搜尋」：隨機挑下一步，走進死路就退回來換一步；試太多次（BUDGET）就放棄。回傳 [[欄, 列], …] 或 null。 */
    function walkGrid(g, rand) {
        var C = g.C, R = g.R;
        rand = rand || Math.random;
        var BUDGET = 900, path = [], mid = (C - 1) / 2;
        /* 格點 (c, r) 在陣列裡的位置是 r×C＋c；seen：走過了沒；diag：每個小方格的斜線用掉了沒（用數字當索引比用字串快很多） */
        var seen = new Uint8Array(C * R), diag = new Uint8Array(C * R), got = new Int32Array(C * R), stack = new Int32Array(C * R), stamp = 0;
        var dense = Math.max(0, g.min / ((g.cw + g.ch) * 0.54) / (C * R) - 0.55) * 0.6;   /* 要走得很滿時，優先走「出路少」的格子，才不會把自己關住 */
        function stepLen(dx, dy) { return Math.sqrt(dx * g.cw * dx * g.cw + dy * g.ch * dy * g.ch); }
        function endLen(c) { return Math.sqrt((c - mid) * g.cw * (c - mid) * g.cw + g.pad * g.pad); }  /* 最上列到起點、最下列到終點的長度 */
        function free(c, r) { return c >= 0 && c < C && r >= 0 && r < R && !seen[r * C + c]; }
        function exits(c, r) { var n = 0; for (var dx = -1; dx <= 1; dx++) for (var dy = -1; dy <= 1; dy++) if ((dx || dy) && free(c + dx, r + dy)) n++; return n; }
        /* 從 (c, r) 出發，走沒用過的格子還到得了最下列嗎？（到不了就不用往下試）。got[格] === stamp 表示這一次搜尋已經排過隊 */
        function canFinish(c, r) {
            if (r === R - 1) return true;
            var top = 0;
            stamp++; stack[top++] = r * C + c;
            while (top) {
                var p = stack[--top], pc = p % C, pr = (p - pc) / C;
                for (var dx = -1; dx <= 1; dx++) for (var dy = -1; dy <= 1; dy++) {
                    var x = pc + dx, y = pr + dy;
                    if (!free(x, y) || got[y * C + x] === stamp) continue;
                    if (y === R - 1) return true;
                    got[y * C + x] = stamp; stack[top++] = y * C + x;
                }
            }
            return false;
        }
        function dfs(c, r, pdx, pdy, len) {
            if (--BUDGET < 0) return false;
            var n = path.length;
            if (r === R - 1 && len + endLen(c) >= g.min && len + endLen(c) <= g.max && path.some(function (p) { return p[0] === 0; }) && path.some(function (p) { return p[0] === C - 1; })) {
                var ex = mid - c, ey = 0.6, cos = (ex * pdx + ey * pdy) / Math.sqrt((ex * ex + ey * ey) * (pdx * pdx + pdy * pdy));  /* 最後一段（往終點）不要折返太急 */
                if (cos > -0.2 && (len + endLen(c) >= (g.min + g.max) / 2 || rand() < 0.55)) return true;
            }
            var cand = [];
            for (var dx = -1; dx <= 1; dx++) for (var dy = -1; dy <= 1; dy++) {
                var x = c + dx, y = r + dy;
                if ((!dx && !dy) || !free(x, y)) continue;
                if (dx * pdx + dy * pdy < -0.01) continue;                          /* 不折返超過 90 度 */
                if (dx && dy && diag[Math.min(r, y) * C + Math.min(c, x)]) continue;   /* 斜線不交叉 */
                if (len + stepLen(dx, dy) + (R - 1 - y) * g.ch + g.pad > g.max) continue;   /* 剩下的長度走不到終點 */
                var straight = dx === pdx && dy === pdy;
                if (straight && n >= 3 && path[n - 1][0] - path[n - 2][0] === dx && path[n - 1][1] - path[n - 2][1] === dy && path[n - 2][0] - path[n - 3][0] === dx && path[n - 2][1] - path[n - 3][1] === dy) continue;  /* 不連續直走太多格 */
                var w = (straight ? WALK.straight : 1) * (dy === 0 ? WALK.side : (dx === 0 ? WALK.down : 1));
                cand.push({ x: x, y: y, dx: dx, dy: dy, key: Math.pow(rand(), 1 / w) - dense * exits(x, y) });
            }
            cand.sort(function (a, b) { return b.key - a.key; });
            for (var i = 0; i < cand.length; i++) {
                var q = cand[i], dk = q.dx && q.dy ? Math.min(r, q.y) * C + Math.min(c, q.x) : -1;
                seen[q.y * C + q.x] = 1; if (dk >= 0) diag[dk] = 1; path.push([q.x, q.y]);
                if (canFinish(q.x, q.y) && dfs(q.x, q.y, q.dx, q.dy, len + stepLen(q.dx, q.dy))) return true;
                path.pop(); seen[q.y * C + q.x] = 0; if (dk >= 0) diag[dk] = 0;
                if (BUDGET < 0) return false;
            }
            return false;
        }
        var c0 = kit.randInt(0, C - 1, rand);
        seen[c0] = 1; path.push([c0, 0]);
        var side = c0 === mid ? 0 : (c0 > mid ? 1 : -1);
        return dfs(c0, 0, side, side === 0 ? 1 : 0.5, endLen(c0)) ? path : null;
    }
    /* 一條路的形狀（見檔頭「怎麼畫」）。dims＝{ halfW（半邊可用寬度的一半）, h（曲線區高）}；want＝想要的長度（px）。
       回傳控制點 [{ u（左右位置，−1～1，相對半幅寬）, v（上下位置，0～1）}]（不含起點、終點：buildPath 會自己放在正上、正下）；
       這次沒走出來就回傳 null（呼叫端重抽）。這裡只管形狀，合不合格（長度、重疊、轉彎次數）由 makeRope 檢查。
       格點折線畫成曲線後長度會變（磨圓變短、起伏變長），所以先用 POLY_FIT 猜折線要多長；畫完長度偏太多就照實際比例修正再畫一次，
       這樣改 ROUND、WAVE 也不會讓出題變慢。 */
    function makeShape(rand, dims, want) {
        rand = rand || Math.random;
        dims = dims || { halfW: 95, h: LEN_REF_H };
        want = want || LEN[0] * dims.h / LEN_REF_H;
        var fit = POLY_FIT, shape = null;
        for (var pass = 0; pass < 3; pass++) {
            var made = drawShape(rand, dims, want * fit);
            if (!made) return shape;
            shape = made.shape;
            var ratio = made.len / want;                   /* 目標是 α＝1 時比想要的長 0～9%，之後才壓得出剛好的長度 */
            if (ratio >= 1 && ratio <= 1.09) return shape;
            fit *= 1.045 / ratio;
        }
        return shape;
    }
    /* 畫一次：poly＝格點折線要多長（px）。回傳 { shape, len（α＝1 時大約的長度）} 或 null */
    function drawShape(rand, dims, poly) {
        var halfW = dims.halfW, h = dims.h, unit = h / LEN_REF_H, i, k;
        /* 1. 挑欄數，再依想要的長度估要幾列（讓格點大約走掉 DENSITY 成） */
        var C = kit.randInt(COLS[0], COLS[1], rand), phi = kit.randFloat(DENSITY[0], DENSITY[1], rand), R = 7, cw = 2 * halfW / (C - 1), ch = 0;
        for (k = 0; k < 4; k++) {
            ch = h * (1 - 2 * ROW_PAD / R) / (R - 1);
            R = kit.clamp(Math.round(poly / ((cw + ch) * 0.54) / (C * phi)), ROWS[0], ROWS[1]);
        }
        ch = h * (1 - 2 * ROW_PAD / R) / (R - 1);
        var pad = ROW_PAD / R;
        var path = walkGrid({ C: C, R: R, cw: cw, ch: ch, pad: pad * h, min: poly * 0.97, max: poly * 1.03 }, rand);
        if (!path) return null;
        /* 2. 格點換成像素座標（x 以中線為 0），隨機推歪；最外側兩欄只往內推 */
        var dx = 2 / (C - 1), dy = (1 - 2 * pad) / (R - 1);
        var nodes = [[0, 0]].concat(path.map(function (p) {
            var u = -1 + p[0] * dx + kit.randFloat(-JITTER, JITTER, rand) * dx;
            if (p[0] === 0) u = -1 + kit.randFloat(0, JITTER, rand) * dx;
            if (p[0] === C - 1) u = 1 - kit.randFloat(0, JITTER, rand) * dx;
            var v = kit.clamp(pad + p[1] * dy + kit.randFloat(-JITTER, JITTER, rand) * dy, 0.035, 0.965);
            return [u * halfW, v * h];
        }), [[0, h]]);
        /* 3. 折線切成密密的點（約每 5px），再反覆「跟左右鄰居取平均」磨圓（兩端固定）。xs、ys 是 x、y 座標的數字陣列（Float64Array 算得快） */
        var cuts = [], count = 1;
        for (i = 1; i < nodes.length; i++) {
            var seg5 = Math.max(1, Math.round(Math.sqrt(Math.pow(nodes[i][0] - nodes[i - 1][0], 2) + Math.pow(nodes[i][1] - nodes[i - 1][1], 2)) / 5));
            cuts.push(seg5); count += seg5;
        }
        var xs = new Float64Array(count), ys = new Float64Array(count), q = 1;
        for (i = 1; i < nodes.length; i++) {
            var a = nodes[i - 1], b = nodes[i], m = cuts[i - 1];
            for (var j = 1; j <= m; j++, q++) { xs[q] = a[0] + (b[0] - a[0]) * j / m; ys[q] = a[1] + (b[1] - a[1]) * j / m; }
        }
        var passes = Math.round(2 * Math.pow(ROUND * unit / 5, 2)), nx = Float64Array.from(xs), ny = Float64Array.from(ys), swap;
        for (k = 0; k < passes; k++) {
            for (i = 1; i < count - 1; i++) { nx[i] = (xs[i - 1] + 2 * xs[i] + xs[i + 1]) / 4; ny[i] = (ys[i - 1] + 2 * ys[i] + ys[i + 1]) / 4; }
            swap = xs; xs = nx; nx = swap; swap = ys; ys = ny; ny = swap;
        }
        /* 4. 手繪起伏：沿著垂直於路的方向加兩組波（離兩端 60px 內漸漸消失） */
        var acc = new Float64Array(count);
        for (i = 1; i < count; i++) acc[i] = acc[i - 1] + Math.sqrt((xs[i] - xs[i - 1]) * (xs[i] - xs[i - 1]) + (ys[i] - ys[i - 1]) * (ys[i] - ys[i - 1]));
        var total = acc[count - 1], w1 = kit.randFloat(WAVE_LEN[0], WAVE_LEN[1], rand) * unit, w2 = kit.randFloat(WAVE_LEN[0], WAVE_LEN[1], rand) * 0.6 * unit;
        var p1 = kit.randFloat(0, 2 * Math.PI, rand), p2 = kit.randFloat(0, 2 * Math.PI, rand), ex = Float64Array.from(xs), ey = Float64Array.from(ys), lo = 0, hi = 0;
        for (i = 1; i < count - 1; i++) {
            var tx = xs[i + 1] - xs[i - 1], ty = ys[i + 1] - ys[i - 1], l = Math.sqrt(tx * tx + ty * ty) || 1;
            var off = WAVE * unit * Math.min(1, acc[i] / 60, (total - acc[i]) / 60) * (0.65 * Math.sin(acc[i] / w1 * 2 * Math.PI + p1) + 0.35 * Math.sin(acc[i] / w2 * 2 * Math.PI + p2));
            ex[i] -= ty / l * off; ey[i] += tx / l * off;
        }
        /* 5. 左右各自拉滿到半邊的邊緣（中線與起終點不動），再每隔 CTRL_GAP 像素取一個控制點 */
        for (i = 0; i < count; i++) { lo = Math.min(lo, ex[i]); hi = Math.max(hi, ex[i]); }
        if (lo >= 0 || hi <= 0) return null;
        for (i = 0; i < count; i++) { ex[i] = ex[i] > 0 ? ex[i] / hi : ex[i] / -lo; ey[i] = kit.clamp(ey[i] / h, 0, 1); }  /* ex 變成 u（−1～1）、ey 變成 v（0～1） */
        function segLen(n) { var ux = (ex[n] - ex[n - 1]) * halfW, vy = (ey[n] - ey[n - 1]) * h; return Math.sqrt(ux * ux + vy * vy); }
        var shape = [], s = 0, last = 0, len = 0;
        for (i = 1; i < count; i++) len += segLen(i);
        for (i = 1; i < count - 1; i++) {
            s += segLen(i);
            if (s - last >= CTRL_GAP && len - s >= CTRL_GAP * 0.6) { shape.push({ u: ex[i], v: ey[i] }); last = s; }
        }
        return { shape: shape, len: len };
    }
    /* 量畫出來的曲線：turns＝大彎次數（方向往同一邊連續轉超過 TURN_DEG 度算一個）；climb＝「往上走」的部分占全長幾成。每 6px 看一次方向。 */
    function turnStats(pts) {
        var total = pathLen(pts), a = pts[0], prev = null, acc = 0, opp = 0, turns = 0, up = 0, n = 0;
        for (var s = 6; s <= total; s += 6) {
            var b = pointAt(pts, s), th = Math.atan2(b.y - a.y, b.x - a.x);
            n++; if (Math.sin(th) < -0.25) up++;               /* 比水平往上斜超過約 15 度 */
            if (prev !== null) {
                var turn = Math.atan2(Math.sin(th - prev), Math.cos(th - prev)) * 180 / Math.PI;
                if (acc === 0 || turn * acc >= 0) { acc += opp + turn; opp = 0; }
                else {
                    opp += turn;
                    if (Math.abs(opp) > TURN_NOISE) { if (Math.abs(acc) >= TURN_DEG) turns++; acc = opp; opp = 0; }
                }
            }
            prev = th; a = b;
        }
        if (Math.abs(acc) >= TURN_DEG) turns++;
        return { turns: turns, climb: n ? up / n : 0 };
    }
    /* 做一條合格的路。o＝{ cx（這半邊的中線）, halfW, y0, y1, want（長度，null＝不指定）, aim（沒指定長度時拿來估格數）,
       width:[最小, 最大]（左右倍率 α 的範圍）, k＋kTol（轉彎次數，k＝null＝不要求）, climb（往上走的最低比例） }
       回傳 { pts, len, alpha, k（實際大彎次數）, climb, cx }；這次抽到的不合格就回傳 null。 */
    function makeRope(o, rand) {
        var shape = makeShape(rand, { halfW: o.halfW, h: o.y1 - o.y0 }, o.want || o.aim);
        if (!shape) return null;
        var alpha = o.want ? solveAlpha(shape, o.cx, o.halfW, o.y0, o.y1, o.want, o.width[0], o.width[1]) : kit.randFloat(o.width[0], o.width[1], rand);
        if (alpha == null) return null;
        var pts = buildPath(shape, alpha, o.cx, o.halfW, o.y0, o.y1);
        if (!validRope(pts, { x0: o.cx - o.halfW - 1e-6, x1: o.cx + o.halfW + 1e-6, y0: o.y0, y1: o.y1 })) return null;
        var st = turnStats(pts);
        if (o.k != null && (Math.abs(st.turns - o.k) > o.kTol || st.climb < o.climb)) return null;
        return { pts: pts, len: pathLen(pts), alpha: alpha, k: st.turns, climb: st.climb, cx: o.cx };
    }
    /* 把轉折點用 Catmull-Rom 曲線連成平滑曲線，每 3px 取一點，並記錄累積弧長 s */
    /* 取樣：shape（上面的轉折點）＋ α（左右伸展倍率）→ 折線點 [{x,y,s}]，s＝累積弧長 */
    function buildPath(shape, alpha, cx, halfW, y0, y1) {
        var ctrl = [{ x: cx, y: y0 }];
        shape.forEach(function (p) { ctrl.push({ x: cx + p.u * alpha * halfW * CTRL_FRAC, y: y0 + p.v * (y1 - y0) }); });
        ctrl.push({ x: cx, y: y1 });
        var pts = [], s = 0, n = ctrl.length;
        function at(i) { return ctrl[Math.max(0, Math.min(n - 1, i))]; }
        for (var i = 0; i < n - 1; i++) {
            var p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
            /* 曲線取樣點數只看「伸展倍率 1」時的弦長，不隨 α 改變——這樣曲線總長度對 α 是連續的，二分搜尋才能精確命中 */
            /* 每一段取幾個點只看「伸展倍率 1」時的弦長，不隨 α 改變，這樣曲線長度對 α 是連續的，二分搜尋才能精確命中 */
            var q1 = shape[i - 1] || { u: 0, v: i === 0 ? 0 : 1 }, q2 = shape[i] || { u: 0, v: 1 };
            var dx1 = (q2.u - q1.u) * halfW * CTRL_FRAC, dy1 = (q2.v - q1.v) * (y1 - y0);
            var m = Math.max(2, Math.ceil(Math.sqrt(dx1 * dx1 + dy1 * dy1) / STEP_PX));  /* Math.ceil：無條件進位成整數 */
            for (var j = (i === 0 ? 0 : 1); j <= m; j++) {
                var t = j / m, t2 = t * t, t3 = t2 * t;
                /* Catmull-Rom 曲線公式：用四個相鄰控制點算出段內位置 */
                var x = 0.5 * ((2 * p1.x) + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
                var y = 0.5 * ((2 * p1.y) + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);
                if (pts.length) { var q = pts[pts.length - 1]; s += Math.sqrt((x - q.x) * (x - q.x) + (y - q.y) * (y - q.y)); }
                pts.push({ x: x, y: y, s: s });
            }
        }
        return pts;
    }
    function pathLen(pts) { return pts[pts.length - 1].s; }
    /* 二分搜尋左右伸展倍率 α，讓路線長度剛好等於目標長度；超出範圍回傳 null */
    /* 二分搜尋 α，讓長度等於 target；超出範圍回傳 null */
    function solveAlpha(shape, cx, halfW, y0, y1, target, aMin, aMax) {
        var lo = aMin == null ? WIDTH[0] : aMin, hi = aMax == null ? WIDTH[1] : aMax;
        if (pathLen(buildPath(shape, hi, cx, halfW, y0, y1)) < target || pathLen(buildPath(shape, lo, cx, halfW, y0, y1)) > target) return null;
        for (var i = 0; i < 32; i++) {                  /* α 的範圍很窄，對半切 32 次就精確到十億分之一 */
            var mid = (lo + hi) / 2;
            if (pathLen(buildPath(shape, mid, cx, halfW, y0, y1)) < target) lo = mid; else hi = mid;
        }
        return (lo + hi) / 2;
    }
    /* 檢查路徑有沒有重疊、有沒有跑出自己那半邊：用「格子雜湊」把點分到格子裡，只比較相鄰格子的點，比逐一比較快很多 */
    /* 路徑不重疊、不出自己的半邊：回傳 true／false（用格子雜湊，O(n)）*/
    function validRope(pts, box) {
        var cell = CLEAR_PX, grid = {}, i;
        for (i = 0; i < pts.length; i++) {
            var p = pts[i];
            if (p.x < box.x0 || p.x > box.x1 || p.y < box.y0 - 1e-6 || p.y > box.y1 + 1e-6) return false;
            var gx = Math.floor(p.x / cell), gy = Math.floor(p.y / cell), key = gx * 4096 + gy;  /* Math.floor：無條件捨去成整數；兩個格子座標併成一個數字當索引 */
            (grid[key] = grid[key] || []).push(i);
        }
        for (i = 0; i < pts.length; i++) {
            var q = pts[i], cx = Math.floor(q.x / cell), cy = Math.floor(q.y / cell);
            for (var dx = -1; dx <= 1; dx++) for (var dy = -1; dy <= 1; dy++) {
                var arr = grid[(cx + dx) * 4096 + (cy + dy)];
                if (!arr) continue;
                for (var a = 0; a < arr.length; a++) {
                    var j = arr[a]; if (j <= i) continue;
                    if (pts[j].s - q.s <= SEP_PX) continue;
                    var ddx = pts[j].x - q.x, ddy = pts[j].y - q.y;
                    if (ddx * ddx + ddy * ddy < CLEAR_PX * CLEAR_PX) return false;
                }
            }
        }
        return true;
    }
    /* 產生一關：先做短的那條（長度在目標附近），再做長的那條，用 α 調整成剛好長 (1+差) 倍，所以每關的長度差是精確的 */
    /* 產生一關：回傳 { shortSide, d, y0, y1, want, L:{pts,len,k,climb,alpha,cx}, R:{…}, ratio, speed, tries }；H 是畫面高度、W 是畫面寬度 */
    function makeLevel(level, H, rand, W) {
        rand = rand || Math.random;
        var VWd = W || VW, halfW = VWd / 4 - SIDE_PAD;
        var d = diffFor(level) / 100, y0 = PAD_TOP, y1 = H - PAD_BOT;
        var scale = (y1 - y0) / LEN_REF_H;                 /* scale：畫面比基準矮（高）時，繩子長度等比例縮短（加長） */
        var aim = lenFor(level) * scale, kb = kBase(level), climb = climbFor(level), trap = kit.ramp(level, TRAP[0], TRAP[1], RAMP_LEVELS);
        var shortSide = rand() < 0.5 ? 'L' : 'R';
        var wantTrap = rand() < trap;                      /* 視覺陷阱：故意讓「較短的那條」轉彎比較多（每一關只抽一次） */
        var cxS = shortSide === 'L' ? VWd * 0.25 : VWd * 0.75, cxL = shortSide === 'L' ? VWd * 0.75 : VWd * 0.25;
        /* 最多嘗試 1500 次 */
        for (var tries = 0; tries < 1500; tries++) {
            var relax = tries >= RELAX_TRIES, plain = tries >= PLAIN_TRIES;
            var isTrap = wantTrap && !relax;                /* 試太多次還出不來就放棄陷阱 */
            var jit = relax ? LEN_JITTER * 3 : LEN_JITTER;
            var width = relax ? [WIDTH[0] - 0.12, WIDTH[1]] : WIDTH;
            var base = { halfW: halfW, y0: y0, y1: y1, width: width, climb: relax ? climb / 2 : climb, kTol: relax ? K_TOL + 1 : K_TOL };
            var S = makeRope(Object.assign({}, base, { cx: cxS, want: plain ? null : aim * kit.randFloat(1 - jit, 1 + jit, rand), aim: aim, k: plain ? null : kb + (isTrap ? 1 : 0) }), rand);
            if (!S) continue;
            var Lg = null;
            for (var m = 0; m < LONG_TRIES && !Lg; m++) {
                var cand = makeRope(Object.assign({}, base, { cx: cxL, want: S.len * (1 + d), k: plain ? null : kb - (isTrap ? 1 : 0), width: plain ? [0.5, 1] : width }), rand);
                if (cand && (!isTrap || S.k > cand.k)) Lg = cand;
            }
            if (!Lg) continue;
            return { shortSide: shortSide, d: d, y0: y0, y1: y1, want: aim, L: shortSide === 'L' ? S : Lg, R: shortSide === 'L' ? Lg : S, ratio: Lg.len / S.len, speed: speedFor(S.len), tries: tries };
        }
        return null;
    }
    /* 球的速度（px／秒） */
    function speedFor(shortLen) { return Math.max(BALL_SPEED, shortLen / TRAVEL_MAX_S); }
    /* 虛線的紅段／白段長度（V1.43.0 玩家意見）：左右兩條的週期（紅＋白）要接近，讓玩家沒辦法靠紅白間距或段數猜哪條短。
       做法：短的那條用基本週期 P（從 DASH_PERIODS 挑）；長的那條週期＝P × 長度比 × (1 ＋ δ)，δ 在 DASH_JITTER 範圍亂數，
       所以兩條的「段數」（長度 ÷ 週期）幾乎一樣，只差 δ（有時長的那條段數反而比較少）。紅段佔週期的 DASH_RED 比例。
       lenL、lenR＝左右兩條的長度；沒給長度就當作一樣長（只有紅白間距稍微不同）。回傳 { L:[紅,白], R:[紅,白] } */
    function dashFor(rand, lenL, lenR) {
        rand = rand || Math.random;
        var P = kit.pick(DASH_PERIODS, rand), lL = lenL || 1, lR = lenR || 1;  /* kit.pick(陣列, rand)：從陣列隨機挑一個元素 */
        var shortIsL = lL <= lR, ratio = Math.max(lL, lR) / Math.min(lL, lR);
        var pS = P, pLong = P * ratio * (1 + kit.randFloat(DASH_JITTER[0], DASH_JITTER[1], rand));
        function seg(p) { var red = Math.max(2, Math.round(p * DASH_RED * 10) / 10); return [red, Math.max(2, Math.round((p - red) * 10) / 10)]; }  /* Math.round：四捨五入成整數 */
        return shortIsL ? { L: seg(pS), R: seg(pLong) } : { L: seg(pLong), R: seg(pS) };
    }
    /* 要不要放大鏡頭：剩下那一段路的長度（弧長）夠短（差距很小）才放大；差距大就一眼看得出來，不用放大 */
    function needZoom(restLen) { return restLen <= ZOOM_REST_MAX; }
    /* 鏡頭放大：pts 是「長繩子還沒走完的那一段」的點（含停住的球與終點），W×H 是場地大小。
       回傳 { zoom, box:{vx,vy,vw,vh} }（box 跟場地同寬高比、框住這段路外加 ZOOM_PAD 的邊、不超出場地）；放大倍率不到 ZOOM_MIN 就回傳 null（不用放大）。
       做法：算出這段路的外框 → 加邊 → 倍率＝min(W÷外框寬, H÷外框高)（最多 ZOOM_MAX）→ 以外框中心為中心取 W÷倍率 × H÷倍率 的框，再夾進 [0,W]×[0,H]。 */
    function zoomCamera(pts, W, H) {
        var x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
        pts.forEach(function (p) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); });
        var bw = x1 - x0 + 2 * ZOOM_PAD, bh = y1 - y0 + 2 * ZOOM_PAD;
        var z = Math.min(ZOOM_MAX, W / bw, H / bh);
        if (z < ZOOM_MIN) return null;
        var vw = W / z, vh = H / z, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
        var vx = kit.clamp(cx - vw / 2, 0, W - vw), vy = kit.clamp(cy - vh / 2, 0, H - vh);
        return { zoom: z, box: { vx: vx, vy: vy, vw: vw, vh: vh } };
    }
    /* 長繩子「還沒走完的那一段」：從弧長 s0（球停住的位置）到終點的所有點（第一個點是球停的位置） */
    function restPoints(pts, s0) {
        var out = [pointAt(pts, s0)];
        for (var i = 0; i < pts.length; i++) if (pts[i].s > s0) out.push(pts[i]);
        return out;
    }
    /* 弧長 s 對應的位置（二分搜尋，再線性內插） */
    /* 弧長 s 對應的位置（二分搜尋） */
    function pointAt(pts, s) {
        if (s <= 0) return pts[0];
        var last = pts[pts.length - 1];
        if (s >= last.s) return last;
        var lo = 0, hi = pts.length - 1;
        while (hi - lo > 1) { var m = (lo + hi) >> 1; if (pts[m].s <= s) lo = m; else hi = m; }
        var a = pts[lo], b = pts[hi], t = (s - a.s) / Math.max(1e-9, b.s - a.s);
        return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, s: s };
    }

    /* mount：遊戲進場點 */
    function mount(root, ctx) {
        /* Rd 是這一局的計時器管家 */
        var Rd = null;

        /* start：從第幾關開始（失敗後可從前 5 關繼續）*/
        /* round：開一局（失敗後可從前 5 關繼續） */
        function round(start) {
            if (Rd) Rd.dispose();
            Rd = kit.round();
            var my = Rd;
            root.innerHTML = '';                        /* innerHTML = ''：把元素裡面的東西全部清掉 */
            /* 替整個畫面加上黑底 class（樣式在 css/games/reaction_curves.css 的 .curves-bg） */
            root.classList.add('curves-bg');            /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
            my.onDispose(function () { root.classList.remove('curves-bg'); });
            var level = start || 1, cleared = level - 1, newRec = false, state = 'idle', cd = null;     /* cd：這一關選邊的倒數（kit.countdown 的回傳物件） */

            /* 建立畫面元素：最上方的資訊區（「第 N 關」＋時間倒數橫條＋說明文字，V1.58.0 統一，見 kit.top；說明文字最多兩行：公布長度差的時候），場地、橫幅、左右兩顆選擇按鈕 */
            var T = kit.top(root, { tip: true, tipLines: 2 });
            var field = h('div', { 'class': 'curves-field' });
            var banner = h('div', { 'class': 'curves-banner' });
            var btns = h('div', { 'class': 'curves-btns' });
            var bL = h('button', { 'class': 'curves-btn', text: '左邊比較短' });
            var bR = h('button', { 'class': 'curves-btn', text: '右邊比較短' });
            btns.appendChild(bL); btns.appendChild(bR); /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
            field.appendChild(banner);
            root.appendChild(field);
            root.appendChild(btns);

            var Lv = null, svg = null, balls = null, ptsL = null, ptsR = null, fw = 0, fh = 0, ends = null, seed = 0, forceSeed = null;

            function meta() { ctx.setMeta(kit.meta(['第 ' + level + ' 關', fmtBest(Reaction.getBest(ID))])); }  /* Reaction.getBest／setBest：讀／寫這款遊戲的個人最佳紀錄（存在手機的 localStorage） */
            var chicks = null, chickR = 13;                      // 小雞的圖（跟著球走）與目前的半徑（鏡頭拉近時會縮小）
            function setChick(i, mood) { var old = chicks && chicks[i], im = Skin.img(svg, 'cv-chick-' + mood + i, 0, 0, 26, 26, function (x, w) { chickArt(x, w, mood, i ? '#f6b21f' : '#2f8fe0'); }, 5); if (old) old.remove(); if (chicks) chicks[i] = im; return im; }
            function moveChicks() { if (!chicks) return; chicks.forEach(function (im, i) { var r = chickR * 1.12; im.setAttribute('width', 2 * r); im.setAttribute('height', 2 * r); im.setAttribute('x', balls[i].getAttribute('cx') - r); im.setAttribute('y', balls[i].getAttribute('cy') - r); }); }

            /* 出下一關：產生左右兩條繩子並畫出來（有虛線就畫白底線疊紅色虛線） */
            function nextLevel() {
                if (my.dead) return;
                var H = field.clientHeight, W = field.clientWidth;
                fw = W; fh = H;
                Lv = null; chickR = 13;
                /* 出題用「可重現的亂數」：同一個種子一定畫出同一組曲線（主控台會印出種子；SEED 不是 0 時每一關固定） */
                seed = forceSeed != null ? forceSeed : (SEED ? (SEED + level * 7919) >>> 0 : kit.newSeed());
                forceSeed = null;
                var rand = kit.rng(seed);
                for (var att = 0; att < 40 && !Lv; att++) Lv = makeLevel(level, H, rand, W);
                if (!Lv) throw new Error('curves: cannot build a level');
                state = 'pick';
                banner.textContent = ''; banner.className = 'curves-banner';  /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
                field.classList.remove('curves-field--zoom');
                T.setHead('第 ' + level + ' 關'); T.setTip('哪一條滑道比較短？');
                meta();
                field.querySelectorAll('svg').forEach(function (s) { s.remove(); });  /* querySelector：用 CSS 選擇器在網頁裡找元素 */
                svg = kit.svg('svg', { 'class': 'curves-svg', viewBox: '0 0 ' + W + ' ' + H }, field);  /* kit.svg(標籤, 屬性, 父元素)：建立 SVG 向量圖形元素（形狀、線條…），畫圖用，放大縮小不會糊 */
                ptsL = Lv.L.pts; ptsR = Lv.R.pts;
                var dash = level >= DASH_FROM ? dashFor(null, Lv.L.len, Lv.R.len) : null;
                [[ptsL, 'L'], [ptsR, 'R']].forEach(function (pr) {
                    var d = pr[0].map(function (p, i) { return (i ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1); }).join(' ');  /* map：把陣列的每個元素轉換成別的東西，回傳新陣列 */
                    if (window.Skin) kit.svg('path', { 'class': 'curves-tube curves-tube--rim', d: d }, svg);                       // 主題：滑道的咖啡色邊線，墊在最下面
                    if (window.Skin) kit.svg('path', { 'class': 'curves-tube curves-tube--' + pr[1], d: d }, svg);          // 主題：滑道的外殼（左藍右黃），墊在原本的線下面
                    if (dash) {
                        kit.svg('path', { 'class': 'curves-line curves-line--white', d: d }, svg);
                        kit.svg('path', { 'class': 'curves-line curves-line--red', d: d, 'stroke-dasharray': dash[pr[1]][0] + ' ' + dash[pr[1]][1] }, svg);
                    } else {
                        kit.svg('path', { 'class': 'curves-line curves-line--solid', d: d }, svg);
                    }
                });
                ends = [];
                [ptsL, ptsR].forEach(function (pts) {
                    kit.svg('circle', { 'class': 'curves-start', cx: pts[0].x, cy: pts[0].y, r: 7 }, svg);
                    ends.push(kit.svg('circle', { 'class': 'curves-end', cx: pts[pts.length - 1].x, cy: pts[pts.length - 1].y, r: 7 }, svg));
                });
                balls = [kit.svg('circle', { 'class': 'curves-ball', r: 13, cx: ptsL[0].x, cy: ptsL[0].y }, svg), kit.svg('circle', { 'class': 'curves-ball', r: 13, cx: ptsR[0].x, cy: ptsR[0].y }, svg)];
                /* 主題：球上面貼坐泳圈的小雞、終點貼小水池；小雞的位置跟著球走（球本身照舊移動，看不見） */
                chicks = null;
                if (window.Skin) {
                    Skin.fx().clear();
                    [ptsL, ptsR].forEach(function (pts, i) { var e = pts[pts.length - 1], im = Skin.img(svg, 'cv-pool', e.x - 20, e.y - 20, 40, 40, poolArt, 3); svg.insertBefore(im, svg.firstChild); });
                    chicks = [setChick(0, 'idle'), setChick(1, 'idle')]; moveChicks();
                    /* 開場示範：兩道水光從上面流到下面（兩邊「同時」到底，不會洩漏哪條比較短） */
                    Skin.intro(my, 'curves', 250, function (fx) {
                        fx.play(1700, function (x, p) { if (state !== 'pick') return false; Skin.onSv(x, svg, function () { [ptsL, ptsR].forEach(function (pts) { var L = pathLen(pts), h0 = Skin.io(p) * 1.12 * L; for (var i = 0; i < 26; i++) { var s = h0 - i * L * 0.0045; if (s < 0 || s > L) continue; var q = pointAt(pts, s); Skin.circ(x, q.x, q.y, 7 * (1 - i / 26) + 1); x.fillStyle = 'rgba(160,235,255,' + (0.8 * (1 - i / 26)).toFixed(2) + ')'; x.fill(); } }); }); });
                    });
                }
                bL.disabled = bR.disabled = false;
                bL.className = bR.className = 'curves-btn';
                /* 主控台印出這關的實際長度、轉折點數、答案，方便驗證 */
                try {
                    var info = function (r) { return r.len.toFixed(1) + ' px（大彎 ' + r.k + '、往上 ' + (r.climb * 100).toFixed(0) + '%、寬 ' + r.alpha.toFixed(2) + '）'; };
                    console.info('[誰先到？] 第 ' + level + ' 關（種子 ' + seed + '）長度差 ' + (Lv.d * 100).toFixed(0) + '%：左 ' + info(Lv.L) + '／右 ' + info(Lv.R) + '→ ' +
                        (Lv.shortSide === 'L' ? '左' : '右') + '邊比較短，長/短 = ' + Lv.ratio.toFixed(4) + (dash ? '；虛線 左 ' + dash.L.join('/') + '、右 ' + dash.R.join('/') : '；實線'));
                } catch (e) { }
                /* 時間限制（V1.58.0）：kit.countdown 讓時間橫條由左向右增長；時間到還沒選就結束 */
                cd = kit.countdown(my, T.time, TIME_S * 1000, timeUp);
            }

            /* 時間到還沒選：算答錯，公布哪一邊比較短，再結算 */
            function timeUp() {
                if (state !== 'pick') return;
                state = 'over'; bL.disabled = bR.disabled = true;
                banner.textContent = '時間到了'; banner.className = 'curves-banner curves-banner--bad';
                T.setTip((Lv.shortSide === 'L' ? '左' : '右') + '邊才是比較短的');
                Sfx.play('bad');
                var failLevel = level, back = kit.resumeFrom(failLevel);
                kit.timedOut(); my.after(kit.endWait(2300), function () {
                    kit.result(root, {                  /* kit.result：顯示結算卡片（成績、評語、再玩一次…），並自動記最佳紀錄、送世界排行榜 */
                        score: cleared,
                        num: cleared + ' 關', label: '時間到了',
                        lines: ['第 ' + level + ' 關長度差 ' + ((Lv.ratio - 1) * 100).toFixed(4) + '%', (Lv.shortSide === 'L' ? '左' : '右') + '邊才是比較短的'],
                        isNew: newRec, sfx: cleared >= 6 ? 'win' : 'fail',
                        onAgain: function () { round(1); },
                        resume: { level: back, run: function () { round(back); } }
                    });
                });
            }

            /* 玩家選了哪一邊比較短：兩顆球用同樣的速度沿著繩子滑下去，先到的那顆一到就公布結果 */
            function choose(side) {
                if (state !== 'pick') return;
                state = 'run'; if (cd) cd.stop(); T.time.clear();     /* 選了：停掉選邊的倒數，時間橫條清空 */
                bL.disabled = bR.disabled = true;
                var ok = side === Lv.shortSide;
                (side === 'L' ? bL : bR).classList.add(ok ? 'curves-btn--ok' : 'curves-btn--bad');
                Sfx.play('whoosh');                     /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
                T.setTip('兩隻小雞一樣快，看誰先到…');
            var t0 = performance.now(), arrived = false, spray = 0;
                var lenS = Math.min(Lv.L.len, Lv.R.len);        /* 短的那條的長度：短的那顆球一到終點，長的那顆就停在這個弧長 */
                /* 依經過時間算出兩顆球的弧長位置（最多走到 lenS：短的到了終點，長的就停在原地）；還沒到就回傳 true */
                function place(now) {
                    var s = Math.min((now - t0) / 1000 * Lv.speed, lenS);
                    var pl = pointAt(ptsL, s), pr = pointAt(ptsR, s);
                    balls[0].setAttribute('cx', pl.x.toFixed(1)); balls[0].setAttribute('cy', pl.y.toFixed(1));  /* setAttribute：設定元素的 HTML 屬性（例如 aria-label、data-xxx） */
                    balls[1].setAttribute('cx', pr.x.toFixed(1)); balls[1].setAttribute('cy', pr.y.toFixed(1));
                    moveChicks();
                    if (window.Skin && now - spray > 90) { spray = now; var o = Skin.sv(svg); [pl, pr].forEach(function (q) { Skin.fx().burst('drop', o.x + q.x * o.k, o.y + q.y * o.k, { n: 2, cs: ['#ffffff', '#a9e6fa'], s: [4, 7], v: [30, 110], g: 260, life: [0.25, 0.5] }); }); }       // 滑行時濺起小水花
                    if (s >= lenS) {
                        if (!arrived) {
                            arrived = true;     /* 短的那顆球到的瞬間就公布結果；長的那顆停在原地，不再往前 */
                            Sfx.play('tick');
                            verdict(ok, Lv.shortSide);
                        }
                        return false;
                    }
                    return true;
                }
                var lp = my.loop(function (now) { return place(now); });  /* my.loop(函式)：每個畫面更新（約每秒 60 次）就執行一次函式；函式回傳 false 就停止 */
                /* 保底：rAF 被暫停時，時間到了直接定位並公布 */
                my.after(lenS / Lv.speed * 1000 + 300, function () { if (!arrived) { lp.stop(); place(t0 + lenS / Lv.speed * 1000 + 1000); } });
            }

            /* 揭曉的鏡頭：長繩子還沒走完的那一段用橘色標出來、終點圈閃動；那一段很短（長度差小）就把鏡頭放大到只框住它（zoomCamera），
               回傳是不是有放大（呼叫端據此決定停留多久）。放大的時候球、起終點圈的半徑反過來縮小（除以倍率），畫面上看起來大小不變，
               球與終點之間的距離才看得清楚、不會被放大的球蓋住。 */
            function showGap() {
                var longSide = Lv.shortSide === 'L' ? 'R' : 'L', pts = longSide === 'L' ? ptsL : ptsR;
                var lenS = Lv.shortSide === 'L' ? Lv.L.len : Lv.R.len;
                var rest = restPoints(pts, lenS);
                var d = rest.map(function (p, i) { return (i ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1); }).join(' ');
                var path = kit.svg('path', { 'class': 'curves-line curves-rest', d: d }, svg);
                svg.insertBefore(path, balls[0]);                         /* 畫在球的下面 */
                ends[longSide === 'L' ? 0 : 1].classList.add('curves-end--gap');
                /* 剩下的路還很長（差距大）就不放大；很短才放大 */
                var cam = needZoom(rest[rest.length - 1].s - rest[0].s) ? zoomCamera(rest, fw, fh) : null;
                if (!cam) return false;
                var from = { vx: 0, vy: 0, vw: fw, vh: fh };
                var markers = svg.querySelectorAll('.curves-start, .curves-end');
                kit.tweenViewBox(my, svg, from, cam.box, ZOOM_MS, kit.easeInOutCubic, function (b) {
                    var z = fw / b.vw;
                    balls[0].setAttribute('r', (13 / z).toFixed(2)); balls[1].setAttribute('r', (13 / z).toFixed(2));
                    chickR = 13 / z; moveChicks();
                    for (var i = 0; i < markers.length; i++) markers[i].setAttribute('r', (7 / z).toFixed(2));
                });
                field.classList.add('curves-field--zoom');
                return true;
            }

            /* 公布結果：答對進下一關，答錯結算 */
            function verdict(ok, first) {
                var msg = '長度：左 ' + Lv.L.len.toFixed(0) + '、右 ' + Lv.R.len.toFixed(0) + '（差 ' + ((Lv.ratio - 1) * 100).toFixed(4) + '%）';
                if (window.Skin) {           // 先到的那隻撲通一聲濺起大水花；答對開心、答錯兩隻都哭
                    var wi = first === 'L' ? 0 : 1, o = Skin.sv(svg), fx = Skin.fx(), wx = o.x + balls[wi].getAttribute('cx') * o.k, wy = o.y + balls[wi].getAttribute('cy') * o.k;
                    lion(ok);
                    setChick(wi, ok ? 'happy' : 'idle'); setChick(1 - wi, ok ? 'idle' : 'cry'); moveChicks();
                    fx.burst('drop', wx, wy, { n: 34, cs: ['#ffffff', '#a9e6fa', '#5cc6ee'], s: [7, 15], v: [200, 520], ang: -Math.PI / 2, spread: 1.7, g: 900, life: [0.7, 1.3] });
                    [0, 1, 2].forEach(function (i) { fx.play(900, function (x, p) { x.globalAlpha = 1 - p; Skin.ell(x, wx, wy + 4, 12 + 60 * p, 5 + 22 * p); x.strokeStyle = '#ffffff'; x.lineWidth = 4 * (1 - p) + 0.5; x.stroke(); }, { delay: i * 170 }); });
                    if (ok) fx.rain('bubble', { n: 22, cs: ['#ffffff'], s: [12, 26] });
                }
                var zoomed = showGap();                      /* 標出長繩子剩下的路；差距小就把鏡頭放大 */
                var extra = zoomed ? ZOOM_MS : 0;           /* 有放大的話，停留時間加上放大的時間 */
                if (ok) {
                    cleared = level;
                    if (Reaction.setBest(ID, cleared, function (v, b) { return v > b; })) newRec = true;
                    banner.textContent = (first === 'L' ? '左' : '右') + '邊先到！答對了';
                    banner.className = 'curves-banner curves-banner--ok';
                    T.setTip(msg);
                    meta();
                    Sfx.play('win');
                    level++;
                    kit.passCard(my, { level: cleared, host: root, hold: 1900 + extra }, nextLevel);
                } else {
                    banner.textContent = (first === 'L' ? '左' : '右') + '邊先到…答錯了';
                    banner.className = 'curves-banner curves-banner--bad';
                    T.setTip(msg);
                    Sfx.play('bad');
                    state = 'over';
                    var failLevel = level, back = kit.resumeFrom(failLevel);
                    my.after(kit.endWait(2300 + extra), function () {
                        kit.result(root, {              /* kit.result：顯示結算卡片（成績、評語、再玩一次…），並自動記最佳紀錄、送世界排行榜 */
                            score: cleared,        /* 世界排行榜成績（跟 setBest 存的同一個數字） */
                            num: cleared + ' 關', label: '看走眼了',
                            lines: ['第 ' + level + ' 關長度差 ' + ((Lv.ratio - 1) * 100).toFixed(4) + '%', (Lv.shortSide === 'L' ? '左' : '右') + '邊才是比較短的'],
                            isNew: newRec, sfx: cleared >= 6 ? 'win' : 'fail',
                            onAgain: function () { round(1); },
                            resume: { level: back, run: function () { round(back); } }
                        });
                    });
                }
            }

            /* 兩顆按鈕：pointerdown 一碰就觸發 */
            bL.addEventListener('pointerdown', function (e) { e.preventDefault(); choose('L'); });  /* preventDefault：取消瀏覽器的預設動作（例如拖曳時的捲動、文字選取） */
            bR.addEventListener('pointerdown', function (e) { e.preventDefault(); choose('R'); });  /* 指標事件（pointer）：手指與滑鼠通用，分成按下、移動、放開三種 */

            /* G.debug：測試用後門 */
            G.debug = {
                state: function () { return { level: level, state: state, cleared: cleared, seed: seed }; },
                level: function () { return Lv; },
                choose: choose,
                jump: function (n, s) { level = n; state = 'idle'; forceSeed = s == null ? null : s; nextLevel(); },
                chooseRight: function () { choose(Lv.shortSide); },
                chooseWrong: function () { choose(Lv.shortSide === 'L' ? 'R' : 'L'); }
            };
            /* 開場等 400 毫秒再開始第一關 */
            my.after(400, nextLevel);
        }

        /* V1.34.0：從「個人最佳關卡 − 5」開始（沒玩過就是第 1 關），見 kit.enter（reaction_kit.js） */

        kit.enter(ID, round);
    }

    /* ═══ 主題外觀（V1.73）：水上樂園雙滑道 ═══
       兩條路線變成兩條滑水道，兩顆球變成坐泳圈的小雞；誰先滑到底，水花就先濺起來。 */
    var SKIN = {
        ink: 'dark', flat: true,
        bg: function (x, W, H) {
            var S = Skin; S.tiles(x, 0, 0, W, H, '#dcf2f6', 62, '#cfe9ef');          // 池底磁磚：很淡，滑道才看得清楚
            S.side(function () {          // 上緣兩角的椰子葉、下緣的木棧板：配角
                [[-6, 176, 0.5], [W + 6, 176, Math.PI - 0.5]].forEach(function (q) { for (var k = -2; k <= 2; k++) S.leaf(x, q[0], q[1], 2.1, q[2] + k * 0.42, '#2f8a4e'); });
                S.wood(x, 0, H - 84, W, 84, { c: '#f7e3bd', line: '#e3cda8', n: 2, seed: 3 }); S.line(x, [[0, H - 84], [W, H - 84]], S.INK, 3, 'butt');
            });
        }
    };
    /* 坐泳圈的小雞（從上往下看的感覺，直徑 26 的圓：跟原本的球一樣大）；mood 表情 */
    function chickArt(x, w, mood, ring) { var S = Skin, c = w / 2, k = w / 60; x.save(); x.translate(c, c); x.scale(k, k); S.circ(x, 0, 6, 21); x.lineWidth = 17; x.strokeStyle = S.INK; x.stroke(); x.lineWidth = 10; x.strokeStyle = '#ffffff'; x.stroke(); x.strokeStyle = ring; x.lineCap = 'butt'; for (var i = 0; i < 6; i++) { x.beginPath(); x.arc(0, 6, 21, i * Math.PI / 3, i * Math.PI / 3 + Math.PI / 6); x.stroke(); } S.cast.chick(x, 0, 24, 0.62, { mood: mood, t: 240, swim: true }); x.restore(); }
    function poolArt(x, w) { var S = Skin; S.ell(x, w / 2, w / 2, w * 0.44, w * 0.27); S.box(x, '#7fd3ea', 3); }
    /* 吉祥物舞獅：站在兩個終點中間（不會蓋到標示差距的那一段路） */
    function lion(pass) {
        if (!window.Skin || !window.Mascot) return;
        var fx = Skin.fx(); Reaction.kit.ownLion(fx, { x: 250, y: fx.H - 90, h: 156, moods: ['yeah'] });
    }
    /* ═══ 主題外觀結束 ═══ */

    /* 遊戲身分證 */
    var G = {
        skin: SKIN,                       // 主題外觀（背景與文字顏色；js/skin.js）
        id: ID,
        name: '誰先到？',
        rule: '水上樂園有左右兩條彎彎曲曲的滑水道，**判斷哪一條比較短，按下方的按鈕**。按下去之後，兩隻小雞會用一樣的速度沿著滑道滑下來，**短的那顆一到終點，長的那顆就停住**，看它離終點還差多遠（差距很小的時候，鏡頭還會放大給你看）。第 1 關長度差 ' + DIFF[0] + '%，之後越縮越小（第 ' + RAMP_LEVELS + ' 關只差 ' + DIFF[1] + '%），後面還會變成虛線，**繩子越來越長**、轉彎越來越多！',
        mount: mount,
        /* 世界排行榜的成績規格 */
        score: SCORE,
        /* test 匯出純函式給 Node 自動測試 */
        test: { segDist: segDist, diffFor: diffFor, lenFor: lenFor, kBase: kBase, climbFor: climbFor, RAMP_LEVELS: RAMP_LEVELS, DIFF: DIFF, LEN: LEN, K: K, K_TOL: K_TOL, CLIMB: CLIMB, TRAP: TRAP, WIDTH: WIDTH, COLS: COLS, ROWS: ROWS, SEED: SEED, LEN_JITTER: LEN_JITTER, LEN_REF_H: LEN_REF_H, RELAX_TRIES: RELAX_TRIES, PLAIN_TRIES: PLAIN_TRIES, CTRL_GAP: CTRL_GAP, CTRL_FRAC: CTRL_FRAC, walkGrid: walkGrid, drawShape: drawShape, makeShape: makeShape, turnStats: turnStats, makeRope: makeRope, buildPath: buildPath, solveAlpha: solveAlpha, validRope: validRope, makeLevel: makeLevel, speedFor: speedFor, dashFor: dashFor, pointAt: pointAt, pathLen: pathLen, zoomCamera: zoomCamera, restPoints: restPoints, needZoom: needZoom, ZOOM_REST_MAX: ZOOM_REST_MAX, ZOOM_MIN: ZOOM_MIN, ZOOM_MAX: ZOOM_MAX, ZOOM_PAD: ZOOM_PAD, CLEAR_PX: CLEAR_PX, SEP_PX: SEP_PX, SIDE_PAD: SIDE_PAD, PAD_TOP: PAD_TOP, PAD_BOT: PAD_BOT, VW: VW }
    };
    /* 登記到遊戲清單 */
    Reaction.register(G);
})();
