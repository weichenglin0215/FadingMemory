/* ═══════════════════════════════════════════════════════════════════
   reaction_bounce.js — 秒反應・看不到彈珠（彈珠檯）
   樣式：css/games/reaction_bounce.css（這款專屬的 class 一律以「bounce-」開頭；共用元件在 css/reaction_common.css）
   彈珠從檯子上方掉下來，在交錯排列的釘子間彈來彈去；最下面的收集口（共 7 個）和它上面一段被簾子蓋住。
   猜猜珠子最後會掉進哪一個收集口，點下去：猜中就進下一關，簾子越來越高；猜錯就結束，看你能過第幾關。
   ───────────────────────────────────────────────────────────────────
   · 幾何（單位：檯面座標 px，w＝收集口寬度＝64）：
        - 檯面寬 7w＝448；收集口 7 個；珠子直徑＝0.8w（半徑 25.6）；
        - 釘子很小（半徑 4），同一列的釘子相隔 w；奇偶列錯開半格（單數列在收集口中央，雙數列在收集口分隔線上），
          所以珠子上下兩列永遠「正對著」一根釘子，一定會被彈開；兩根釘子的間隙 w − 8 = 56 > 珠子直徑 51.2，
          珠子對準縫隙時過得去，只是不容易剛好。
        - 從上面數下來的第 1、3、5、7 排（在收集口中央的那幾排）最左與最右也各放一根釘子（一樣相隔 w），
          不然珠子貼著左右牆時會一路直直掉到最底下，變得太好猜。
        - 簾子蓋住的高度＝收集口高度 SLOT_H ＋ LEAD_BALLS × 基數 × 珠子半徑（基數隨關卡變高，見下面）。
   · 關卡（單位：關）：簾子高度的「基數」第 1 關是 CURTAIN_BASE[0]（1），線性升高，第 RAMP_LEVELS 關起是 CURTAIN_BASE[1]（11）；
     最後一關是第 LAST_LEVEL（32）關，沒人過得了。
     只看「有沒有猜中那一格」，猜錯就結束，不管差幾格；珠子掉完之後有 TIME_S 秒可以想（V1.58.0），時間到就算猜錯。
   · 物理：固定步長 1/240 秒、重力 G、珠子與釘子（圓對圓）及左右牆的彈性碰撞（恢復係數 E_PEG／E_WALL）。
     整條路線在出題時就**預先模擬完**，存成取樣點；畫面只是依時間查表播放，所以答案在珠子落下前就確定，
     不受影格率影響。落點＝珠子中心越過分隔線頂端 (BH − SLOT_H) 時的 x 屬於哪個收集口。
   · 分隔板有兩個撞擊判定：原本的「中心越過分隔線頂端就算掉進那一格」之外，分隔線頂端本身也是一個圓形撞擊點（DIV_R）——
     玩家意見：只有前者的話，珠子看起來已經撞上直立隔板卻沒有彈開，撞擊點比看到的低。
   · 釘子提示（降低低關卡的難度）：珠子碰到釘子的那一刻，釘子上閃一下綠色圓點，畫在簾子上面（被蓋住的釘子也看得到）。
     第 1～5 關每一排都會閃；之後每 HIT_ROW_EVERY 關，最下面多一排不閃（第 6 關起最下面 1 排、第 11 關起 2 排、第 16 關起 3 排……）。
   · 為了不會卡住：珠子若幾乎沒有往下掉，就給一個朝檯面中央的推力。最左最右的釘子離牆只有 32px，珠子可能
     「靠著牆停在釘子頂端」（夾在牆和釘子之間），要約 100 px/秒以上的水平速度才爬得過釘子頂，所以這種情況
     每 0.25 秒檢查、直接推 130 px/秒（一般卡住還是每 0.5 秒推 70 px/秒；只推 70 的話夾住的珠子永遠推不動）。
   · V1.39.0（玩家回饋）：
        - 開局的畫面不再「閃一下」：標題、提示文字、簾子與收集口按鈕在 mount 當下就擺好（以前要等 400 毫秒的 startLevel 才擺，
          那之前收集口按鈕是壓扁的、疊在檯子最上緣，標題與提示是空的所以檯子整個往上偏）。
        - 收集口按鈕在珠子「掉完」之前是半透明、點了沒反應（避免誤按）：珠子（被簾子蓋住的那段不看得見，但算得出來）的中心落到
          REST_Y（底緣碰到收集口下緣）的那一刻 tLand 才恢復正常、可以點。
        - 點下去之後的揭曉：先只畫玩家原本就看得到的部分，簾子變半透明，再用動畫把「看不到的那一段」播給玩家看，
          動畫播完才標出實際落點、判定猜中或猜錯。
   · V1.40.0（玩家回饋：揭曉太短、看不出球最後被看到的位置）：揭曉分成兩段，分界點是「珠子最後一次完整露在簾子上緣之上」
        的那一刻 tSee（珠子底緣碰到簾子上緣；之前是整顆珠子都進了簾子才算看不到的 tHide，所以畫出來的『看得到』已經包含半顆被蓋住）。
        ① 第一段：只畫到 tSee 為止的軌跡（藍色實線）、珠子停在那裡，並用閃爍的虛線圈與「最後看到」標出玩家看見的最後位置，停 REVEAL_SEEN_MS；
        ② 第二段：從那個位置開始用 REVEAL_SPEED 倍的慢動作播到落進收集口（橘色虛線軌跡），總長 REVEAL_MIN_MS～REVEAL_MAX_MS（比以前長很多）；
        虛線圈一直留到下一關，所以看得出「最後看到的位置」與「最後落點」差多遠。
   · 成績＝通過的關數（越大越好）。失敗後可以「從失敗關卡 − 5 繼續」（玩家意見：原本只能從第 1 關重來，沒有關卡優待）。
   ═══════════════════════════════════════════════════════════════════ */

/* （檔案結構說明見 js/reaction_sticks.js 開頭的「新手導讀」） */
(function () {
    'use strict';

    var ID = 'bounce';

    /* 世界排行榜的成績規格（欄位說明見 js/leaderboard.js 開頭）；資料庫 MF_games 裡 bounce 那一列要一致
       （node test/leaderboard/gen_games_sql.cjs 會從這裡產生 insert，test/reaction/t_leaderboard.js 會檢查兩邊是否一致）。
       max 比 LAST_LEVEL（32）大一點，只是留餘裕；改了簾子的參數之後，LAST_LEVEL 如果超過它，要一起調大。 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 40 };
    var h = UI.h;
    var kit = Reaction.kit;

    /* 設定集中在這一區（改數字就能調整檯子與難度） */
    /* ═══ 可以自己調的參數 ═══ */
    /* 7 個收集口、每個寬 64px */
    var SLOTS = 7, W = 64;                      /* 收集口數量與寬度 */
    var BW = SLOTS * W;                         /* 檯面寬 448 */
    /* 珠子半徑：直徑是收集口寬度的 80% */
    var BALL_R = 0.35 * W;                       /* 珠子半徑（占收集口寬度的比例：0.35 → 直徑＝收集口寬度的 70%）*/
    var PEG_R = 4;                                  /* 釘子的半徑（px） */
    var DIV_R = 2;                                  /* 直立隔板頂端那個撞擊點的半徑（px，＝隔板線條粗細的一半） */
    /* 釘子列距 52px、第一列的 y、共 8 列 */
    var ROW_GAP = 52, ROW0_Y = 70, ROWS = 8;
    var SLOT_H = 60, LEAD_BALLS = 1.5;              /* SLOT_H：下方收集口的高度（px）；LEAD_BALLS：簾子除了蓋住收集口，再多蓋「幾顆珠子的高度」的倍數（簾子高度＝SLOT_H ＋ LEAD_BALLS × 基數 × 珠子半徑） */
    var BH = 560;                                   /* 檯面（珠子彈來彈去的地方）的高度（px） */
    /* 簾子高度的「基數」：第 1 關 → 第 RAMP_LEVELS 關線性升高，之後維持最高。
       簾子高度＝收集口高度 + LEAD_BALLS × 基數 × 珠子半徑；CURTAIN_Y（簾子上緣的 y 座標）＝檯面高 − 簾子高度 */
    var RAMP_LEVELS = 30;                       /* 第幾關起難度到頂（之後維持最難）*/
    var CURTAIN_BASE = [1, 11];                 /* 簾子高度的基數：第 1 關 → 到頂 */
    var LAST_LEVEL = 32;                        /* 最後一關：過了就全破（第 RAMP_LEVELS 關起簾子不再變高） */
    /* DIV_Y：分隔線上緣；珠子中心越過這條線就算「掉進收集口」 */
    var DIV_Y = BH - SLOT_H;                    /* 分隔線頂端：越過它就算進了收集口 */
    /* 重力、初速左右最大值（所有關卡一樣；舊版 8 回合是 1500 → 2400、0 → 180，現在取中間值，難度改由簾子高度決定） */
    var G_FALL = 1950;
    var VX_MAX = 90;                                /* 珠子一開始往左或往右的速度上限（左右各隨機抽 0～VX_MAX） */
    /* E_PEG／E_WALL：碰撞後速度剩幾成（恢復係數，0.5＝彈起來的速度是撞擊速度的一半） */
    var E_PEG = 0.7, E_WALL = 0.7;
    var DROP_MIN = W * 1.0;                     /* 珠子從上方掉下來的位置：離左右牆至少一個收集口寬（太靠牆的落點會讓結果偏向兩邊）*/
    /* DT：物理模擬的時間步長（1/240 秒）；MAX_SIM_S 最多模擬 12 秒（保險） */
    var DT = 1 / 240, MAX_SIM_S = 12;
    /* 防卡住的推力：NUDGE_V＝一般卡住時的推力（px/秒）；夾在牆和邊上那根釘子之間時，每 WALL_STEPS 步（60 步＝0.25 秒）檢查一次，推 NUDGE_WALL px/秒 */
    var TIME_S = 45;                            /* 珠子掉完之後，猜哪一個收集口的時間限制（秒，V1.58.0，給得很寬裕）：時間到就算猜錯 */
    var NUDGE_V = 70, NUDGE_WALL = 130, WALL_STEPS = 60;
    /* 釘子提示：碰到時閃綠點 */
    var HIT_ROW_EVERY = 5;                      /* 每過幾關，最下面多一排釘子不再閃（前 HIT_ROW_EVERY 關每一排都閃） */
    var HIT_FLASH_S = 0.18;                     /* 珠子離開之後綠點再亮多久（秒）：碰撞只有一瞬間，不多亮一下眼睛看不到 */
    var HIT_DOT_R = 9;                          /* 綠點的半徑（px） */
    var NEXT_OK_MS = 1800;                      /* 猜中之後多久進下一關 */
    var NEXT_FAIL_MS = 2600;                    /* 猜錯之後多久出結算（讓玩家看清楚珠子怎麼走的）；從揭曉動畫播完開始算 */
    var REST_Y = BH - 26;                       /* 珠子最後停在收集口裡的 y 座標（珠子底緣離檯面下緣 3.6px，等於「碰到下緣」） */
    /* 揭曉分兩段：① 先停 REVEAL_SEEN_MS 毫秒，標出玩家看到的最後位置；② 從那裡用 REVEAL_SPEED 倍速（0.35＝慢到三分之一）播到落進收集口，
       總長夾在 REVEAL_MIN_MS～REVEAL_MAX_MS 之間（原時間太短就放慢到最短長度，太長就加快到最長長度） */
    var REVEAL_SEEN_MS = 1300;
    var REVEAL_SPEED = 0.35, REVEAL_MIN_MS = 1800, REVEAL_MAX_MS = 6500;  /* REVEAL_SPEED：揭曉時慢動作的播放速度（0.35＝慢到三分之一）；REVEAL_MIN_MS／REVEAL_MAX_MS：慢動作那一段最短 1800 毫秒、最長 6500 毫秒 */

    function fmtBest(v) { return v == null ? '' : '最佳 ' + v + ' 關'; }

    /* 純函式（只靠輸入算結果，也給 Node 測試用） */
    /* ═══ 純函式（也給 Node 測試用）═══ */
    /* 這一關簾子的基數（1 → 11 線性） */
    function baseAt(level) { return kit.ramp(level, CURTAIN_BASE[0], CURTAIN_BASE[1], RAMP_LEVELS); }
    /* 這一關簾子的高度（收集口高度 + 若干顆珠子的高度） */
    function hiddenH(level) { return SLOT_H + LEAD_BALLS * baseAt(level) * BALL_R; }
    /* 這一關簾子上緣的 y 座標 */
    function curtainY(level) { return BH - hiddenH(level); }
    /* 全部釘子的位置：單數列（第 1、3、5、7 排）在收集口中央、雙數列在分隔線上，這樣上下兩列互相錯開半格，珠子一定會碰到釘子 */
    /* 全部釘子：程式裡 r＝0,2,4,6 那幾排（畫面上第 1、3、5、7 排）在收集口中央 (k+0.5)w，k=0..6（含最左最右）；其他排在分隔線 k·w，k=1..6 */
    function makePegs() {
        var pegs = [];
        for (var r = 0; r < ROWS; r++) {
            var y = ROW0_Y + r * ROW_GAP;
            /* 收集口中央那幾排：最左（x=32）與最右（x=416）也放一根，跟其他釘子一樣相隔 w；
               不放的話珠子貼著牆就會直接掉到底（離牆 32px 的釘子會讓珠子停在釘子頂端靠著牆，靠 simulate 的推力解決） */
            if (r % 2 === 0) for (var k = 0; k < SLOTS; k++) pegs.push({ x: (k + 0.5) * W, y: y, row: r });
            else for (var k2 = 1; k2 < SLOTS; k2++) pegs.push({ x: k2 * W, y: y, row: r });
        }
        return pegs;
    }
    /* PEGS 是釘子的資料，程式一載入就先算好 */
    var PEGS = makePegs();
    /* 直立隔板頂端的撞擊點：每一條分隔線一個（x = k × W、y = DIV_Y），只用來撞，不畫圓點、也不會閃綠光 */
    var DIV_TOPS = (function () { var a = []; for (var k = 1; k < SLOTS; k++) a.push({ x: k * W, y: DIV_Y }); return a; })();
    /* 第 level 關，從上面數下來有幾排釘子會閃綠點（0 代表全部不閃） */
    function flashRows(level) { return Math.max(0, ROWS - Math.floor((Math.max(1, level) - 1) / HIT_ROW_EVERY)); }
    /* 在時間 t（秒）有哪些釘子要亮著：回傳釘子編號陣列。hits 是模擬時記下的碰撞時段 [{ i 釘子編號, t0 開始碰到, t1 最後碰到 }] */
    function activeHits(sim, t, level) {
        var rows = flashRows(level), out = [];
        sim.hits.forEach(function (h2) { if (t >= h2.t0 && t < h2.t1 + HIT_FLASH_S && PEGS[h2.i].row < rows) out.push(h2.i); });
        return out;
    }
    /* 物理模擬：從 (x0, 最上方) 開始，用固定時間步長一步一步算珠子的位置，記錄每一步，直到越過分隔線。
       level：第幾關（決定簾子上緣在哪，用來算「整顆珠子被簾子蓋住」的時間；不傳就當第 1 關） */
    /* 模擬一顆珠子：回傳 { xs, ys（每 DT 一個取樣點）, slot, tCross（越過分隔線的時間，秒）, tHide（整顆珠子被簾子蓋住的時間）,
       tSee（珠子最後一次「整顆都在簾子上緣之上」的時間＝玩家看到的最後位置，揭曉的分界點）, steps, hits（碰到釘子的時段） } */
    function simulate(x0, vx0, g, level) {
        var cy = curtainY(level || 1);
        var x = x0, y = BALL_R + 4, vx = vx0, vy = 0, xs = [x], ys = [y], t = 0, yMark = y, yMarkW = y, tHide = null, tSee = 0, tCross = null, nudged = 0;
        var hits = [], lastHit = {};                    /* hits：碰到釘子的時段；lastHit[釘子編號]＝這根釘子最近一筆在 hits 裡的位置（連續碰著就延長同一筆） */
        /* 珠子撞上一個圓形撞擊點（中心 p、半徑 r）：重疊就把珠子推出去，正在靠近的話讓速度沿碰撞方向反彈。回傳有沒有碰到 */
        function bump(p, r) {
            if (Math.abs(p.y - y) > BALL_R + r + 2) return false;  /* Math.abs：取絕對值（去掉負號） */
            var dx = x - p.x, dy = y - p.y, d2 = dx * dx + dy * dy, rr = BALL_R + r;
            if (d2 >= rr * rr) return false;
            var d = Math.sqrt(d2) || 1e-6, nx = dx / d, ny = dy / d;  /* Math.sqrt：開根號（算兩點距離時常用：勾股定理） */
            x = p.x + nx * rr; y = p.y + ny * rr;
            /* vn 是速度在碰撞方向上的分量；vn < 0 表示正在靠近，才需要反彈 */
            var vn = vx * nx + vy * ny;
            if (vn < 0) { vx -= (1 + E_PEG) * vn * nx; vy -= (1 + E_PEG) * vn * ny; }
            return true;
        }
        /* vy（垂直速度）每步加 g×DT（重力加速度）；位置每步加 速度×DT */
        var maxSteps = Math.round(MAX_SIM_S / DT);      /* Math.round：四捨五入成整數 */
        for (var step = 0; step < maxSteps; step++) {
            vy += g * DT;
            x += vx * DT; y += vy * DT;
            /* 碰到左右牆：把珠子推回牆內，並讓水平速度反向（乘 E_WALL 損耗） */
            /* 左右牆 */
            if (x < BALL_R) { x = BALL_R; if (vx < 0) vx = -vx * E_WALL; }
            if (x > BW - BALL_R) { x = BW - BALL_R; if (vx > 0) vx = -vx * E_WALL; }
            /* 釘子碰撞：只檢查附近的釘子；兩圓相交（距離 < 兩半徑和）就把珠子推出去，並讓速度沿著碰撞方向反彈 */
            /* 釘子（只檢查附近的列）*/
            for (var i = 0; i < PEGS.length; i++) {
                if (!bump(PEGS[i], PEG_R)) continue;
                var h1 = lastHit[i] == null ? null : hits[lastHit[i]];
                if (h1 && t + DT - h1.t1 < 0.03) h1.t1 = t + DT;                    /* 一直貼著同一根釘子：延長同一段 */
                else { lastHit[i] = hits.length; hits.push({ i: i, t0: t + DT, t1: t + DT }); }
            }
            /* 直立隔板的頂端（第二個撞擊點；第一個是下面「中心越過 DIV_Y 就算掉進去」） */
            for (var j = 0; j < DIV_TOPS.length; j++) bump(DIV_TOPS[j], DIV_R);
            /* 釘子把珠子往外推的時候，貼牆的珠子可能被推進牆裡（最左最右的釘子離牆只有 32px），所以再擋一次牆：珠子絕不出界 */
            if (x < BALL_R) x = BALL_R;
            if (x > BW - BALL_R) x = BW - BALL_R;
            t += DT;
            xs.push(x); ys.push(y);
            if (tHide == null && y - BALL_R >= cy) tHide = t;
            if (y + BALL_R <= cy) tSee = t;                 /* 珠子底緣還沒碰到簾子上緣：整顆都看得到（反彈回來又露出來的話，以最後一次為準） */
            if (y >= DIV_Y) { tCross = t; break; }
            /* 防卡住（兩種，都只看位置，所以結果永遠一樣）：
               ① 夾在牆和最左／最右那根釘子之間：珠子貼著牆（x 被牆擋住）、而且每 0.25 秒往下掉不到 3px，
                  就馬上朝檯面中央推 NUDGE_WALL px/秒。要有約 100 px/秒以上才爬得過釘子頂，太小的推力推一百次也沒用；
               ② 其他地方卡住：每 0.5 秒看一次，沒往下掉 4px 就朝檯面中央推 NUDGE_V px/秒（跟舊版一樣）。 */
            if (step % WALL_STEPS === WALL_STEPS - 1) {
                var onWall = x <= BALL_R + 0.01 || x >= BW - BALL_R - 0.01;
                if (onWall && y - yMarkW < 3) { vx += (x < BW / 2 ? 1 : -1) * NUDGE_WALL; nudged++; }
                yMarkW = y;
            }
            if (step % 120 === 119) {
                if (y - yMark < 4) { vx += (x < BW / 2 ? 1 : -1) * NUDGE_V; nudged++; }
                yMark = y;
            }
        }
        if (tCross == null) tCross = t;
        if (tHide == null) tHide = tCross;
        if (tSee > tCross) tSee = tCross;
        /* 落點收集口＝珠子 x 座標除以收集口寬度取整，並限制在 0～6 之間 */
        var slot = Math.max(0, Math.min(SLOTS - 1, Math.floor(x / W)));
        /* 越過分隔線之後的最後一段：珠子在收集口裡繼續往下掉到 REST_Y（底緣碰到收集口下緣）。
           速度取最後一步的垂直速度，用等加速度公式解「落到 REST_Y 要多久」：yCross + vy·τ + g·τ²/2 = REST_Y */
        var n = xs.length - 1, vyEnd = n > 0 ? (ys[n] - ys[n - 1]) / DT : 0, yCross = ys[n], dY = Math.max(0, REST_Y - yCross);
        var tLand = tCross + (dY > 0 ? (-vyEnd + Math.sqrt(vyEnd * vyEnd + 2 * g * dY)) / g : 0);
        return {
            xs: xs, ys: ys, slot: slot, tCross: tCross, tHide: tHide, tSee: tSee, steps: n, xEnd: x, nudged: nudged,
            tLand: tLand, landX: slot * W + W / 2, yCross: yCross, vyEnd: vyEnd, g: g, hits: hits
        };
    }
    /* 查表：回傳模擬在時間 t 的位置（在兩個取樣點之間做線性插值），畫面播放用 */
    function pathAt(sim, t) {
        var f = Math.max(0, t) / DT, i = Math.min(sim.steps, Math.floor(f)), j = Math.min(sim.steps, i + 1), u = f - i;
        return { x: sim.xs[i] + (sim.xs[j] - sim.xs[i]) * u, y: sim.ys[i] + (sim.ys[j] - sim.ys[i]) * u };
    }
    /* 珠子在時間 t 的位置，包含越過分隔線之後「掉進收集口」的那一小段：
       t ≤ tCross 查模擬的取樣點；之後 y 用等加速度公式往下掉、x 從越線點平順移到收集口中央，到 tLand 剛好停在 (landX, REST_Y) */
    function motionAt(sim, t) {
        if (t <= sim.tCross) return pathAt(sim, t);
        var tau = Math.min(t, sim.tLand) - sim.tCross, span = sim.tLand - sim.tCross, u = span > 0 ? Math.min(1, tau / span) : 1;
        var y = u >= 1 ? REST_Y : Math.min(REST_Y, sim.yCross + sim.vyEnd * tau + 0.5 * sim.g * tau * tau);
        return { x: sim.xEnd + (sim.landX - sim.xEnd) * u, y: y };
    }
    /* 軌跡線的點（"x,y x,y …" 字串）：從 tStart（不傳＝出發）畫到時間 tEnd；取樣點太密，每隔幾個取一個（最多約 160 個點），
       第一點是 tStart 當下的位置、最後一點一定是 tEnd 當下的位置 */
    function trailPoints(sim, tEnd, tStart) {
        var t0 = Math.max(0, tStart || 0), tc = Math.min(tEnd, sim.tCross), iEnd = Math.min(sim.steps, Math.floor(tc / DT)), stride = Math.max(1, Math.ceil(sim.steps / 160)), pts = [];  /* Math.ceil：無條件進位成整數 */
        var iFrom = 0;
        if (t0 > 0) { var s0 = pathAt(sim, Math.min(t0, sim.tCross)); pts.push(s0.x.toFixed(1) + ',' + s0.y.toFixed(1)); iFrom = Math.floor(t0 / DT) + 1; }
        for (var i = iFrom; i <= iEnd; i += stride) pts.push(sim.xs[i].toFixed(1) + ',' + sim.ys[i].toFixed(1));
        if (tEnd > sim.tCross) { var c = pathAt(sim, sim.tCross); pts.push(c.x.toFixed(1) + ',' + c.y.toFixed(1)); }
        var e = motionAt(sim, tEnd);
        pts.push(e.x.toFixed(1) + ',' + e.y.toFixed(1));
        return pts.join(' ');
    }
    /* 第二段（慢動作）的長度（毫秒）：從玩家看到的最後位置（tSee）播到落進收集口（tLand），用 REVEAL_SPEED 倍速，夾在 REVEAL_MIN_MS～REVEAL_MAX_MS */
    function revealMs(sim) {
        return Math.round(Math.max(REVEAL_MIN_MS, Math.min(REVEAL_MAX_MS, (sim.tLand - sim.tSee) / REVEAL_SPEED * 1000)));
    }
    /* 出一關：隨機決定起點與初速，預先把整條軌跡模擬完（所以答案在珠子落下前就確定，不受畫面卡頓影響） */
    function makeRound(level, rand) {
        rand = rand || Math.random;
        var x0 = kit.randFloat(DROP_MIN, BW - DROP_MIN, rand), vx0 = kit.randFloat(-VX_MAX, VX_MAX, rand);  /* kit.randFloat(最小, 最大, rand)：隨機小數 */
        var sim = simulate(x0, vx0, G_FALL, level);
        return { level: level, x0: x0, vx0: vx0, g: G_FALL, sim: sim, base: baseAt(level), hiddenH: hiddenH(level), curtainY: curtainY(level) };
    }
    /* 依通過的關數給評語 */
    function rating(cleared) {
        if (cleared >= LAST_LEVEL) return '全部通關！彈珠之神！';
        if (cleared >= 15) return '彈珠大師！';
        if (cleared >= 7) return '抓得到節奏！';
        return '再試一次，會更準！';
    }

    /* mount：遊戲進場點 */
    function mount(root, ctx) {
        /* 舊版是「8 回合平均誤差（格）」，跟現在的「通過幾關」完全不同：第一次進來把舊的最佳紀錄清掉（只清一次） */
        Reaction.migrateBest(ID, function () { return null; }, '.levels');
        var R = null;

        /* round：開一局（從第 1 關開始，猜錯就結束） */
        function round(startAt) {
            if (R) R.dispose();
            R = kit.round();
            var my = R;
            root.innerHTML = '';                        /* innerHTML = ''：把元素裡面的東西全部清掉 */

            /* level 目前第幾關；cleared 已經猜中幾關；newRec 有沒有刷新最佳；cur 這一關的資料；picked 玩家猜的收集口 */
            var level = (startAt || 1) - 1, cleared = level, newRec = false, state = 'idle', rid = 0, cur = null, picked = null, cd = null;     /* cd：猜收集口的倒數（kit.countdown 的回傳物件） */
            /* 最上方的資訊區（「第 N 關」＋已過幾關＋時間倒數橫條＋說明文字，V1.58.0 統一，見 kit.top）；說明文字一行放得下（13 個字以內），換行的話檯子會被推下去 */
            var T = kit.top(root, { tip: true });
            var field = h('div', { 'class': 'bounce-field' });
            [field].forEach(function (n) { root.appendChild(n); });  /* forEach：對陣列的每個元素各做一次 */
            ctx.setMeta(fmtBest(Reaction.getBest(ID))); /* Reaction.getBest／setBest：讀／寫這款遊戲的個人最佳紀錄（存在手機的 localStorage） */

            /* 畫檯面（SVG）：底板、釘子、分隔線、軌跡、珠子、簾子、7 個可點的收集口 */
            /* 檯面（SVG）*/
            var svg = kit.svg('svg', { 'class': 'bounce-svg', viewBox: '0 0 ' + BW + ' ' + BH, preserveAspectRatio: 'xMidYMid meet' }, field);  /* kit.svg(標籤, 屬性, 父元素)：建立 SVG 向量圖形元素（形狀、線條…），畫圖用，放大縮小不會糊 */
            var boardEl = kit.svg('rect', { 'class': 'bounce-board', x: 0, y: 0, width: BW, height: BH }, svg);
            if (window.Skin) { boardEl.style.fill = Skin.pat('bounce-board', BW, BH, boardArt); }
            PEGS.forEach(function (p) { kit.svg('circle', { 'class': 'bounce-peg', cx: p.x, cy: p.y, r: PEG_R }, svg); });
            /* 分隔線 */
            for (var k = 1; k < SLOTS; k++) kit.svg('line', { 'class': 'bounce-div', x1: k * W, y1: DIV_Y, x2: k * W, y2: BH }, svg);
            /* 軌跡線（polyline，揭曉時才畫）：trail＝玩家看得到的那段（藍色實線）；trailHid＝被簾子蓋住的那段（橘色虛線，慢動作播放時一點一點畫出來） */
            var trail = kit.svg('polyline', { 'class': 'bounce-trail', points: '' }, svg);
            var trailHid = kit.svg('polyline', { 'class': 'bounce-trail bounce-trail--hid', points: '' }, svg);
            /* 玩家看到的最後位置：虛線圈（第一段閃爍，之後一直留著）與「最後看到」標籤 */
            var seen = kit.svg('circle', { 'class': 'bounce-seen', cx: -100, cy: -100, r: BALL_R + 6 }, svg);
            var ball = kit.svg('circle', { 'class': 'bounce-ball', cx: -100, cy: -100, r: BALL_R }, svg);
            /* 主題：玻璃珠的圖蓋在原本的圓上，跟著一起移動，還會依照走過的距離滾動 */
            var marbleEl = window.Skin ? Skin.img(svg, 'bounce-marble', -BALL_R, -BALL_R, BALL_R * 2, BALL_R * 2, function (x, w) { x.translate(w / 2, w / 2); marble(x, w / 2 - 0.5); }) : null;
            function placeMarble(x, y) { if (marbleEl) marbleEl.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + (x / BALL_R * 57.3).toFixed(1) + ')'); }
            placeMarble(-100, -100);
            var seenTxt = kit.svg('text', { 'class': 'bounce-seen__t', x: -100, y: -100, 'text-anchor': 'middle' }, svg);
            seenTxt.textContent = '最後看到';               /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
            /* 簾子（遮住最下面的收集口）：高度每一關不一樣，位置在 layoutCurtain 裡設定 */
            var curtain = kit.svg('rect', { 'class': 'bounce-curtain', x: 0, y: curtainY(level + 1), width: BW, height: hiddenH(level + 1) }, svg);
            if (window.Skin) curtain.style.fill = Skin.pat('bounce-curtain', W * 2, 40, curtainArt);
            var slotEls = [], slotBgs = [], slotTxts = [];
            /* 7 個收集口：用立即執行函式 (function (s) {...})(s) 讓每個按鈕記住自己的編號 s（var 沒有區塊範圍，不這樣寫所有按鈕都會共用最後一個 s） */
            for (var s = 0; s < SLOTS; s++) {
                (function (s) {
                    var g = kit.svg('g', { 'class': 'bounce-slot' }, svg);
                    slotBgs.push(kit.svg('rect', { 'class': 'bounce-slot__bg', x: s * W + 3, y: 0, width: W - 6, height: 10, rx: 10 }, g));
                    var t = kit.svg('text', { 'class': 'bounce-slot__t', x: s * W + W / 2, y: 0, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, g);
                    t.textContent = String(s + 1);
                    slotTxts.push(t);
                    if (s % 2 === 0) g.classList.add('bounce-slot--red');                /* 第 1、3、5、7 個收集口在紅色布條上：號碼改成白字 */
                    g.addEventListener('pointerdown', function (e) { e.preventDefault(); choose(s); });  /* preventDefault：取消瀏覽器的預設動作（例如拖曳時的捲動、文字選取） */
                    slotEls.push(g);
                })(s);
            }
            /* 釘子的綠色提示點：放在最上層（簾子與收集口按鈕之上，不接收點擊），碰到時才顯示 */
            var hitLayer = kit.svg('g', { 'class': 'bounce-hits' }, svg);
            var hitEls = PEGS.map(function (p) { return kit.svg('circle', { 'class': 'bounce-hit', cx: p.x, cy: p.y, r: HIT_DOT_R }, hitLayer); });
            var lit = [];                                /* 現在亮著的釘子編號 */
            function showHits(ids) {
                lit.forEach(function (i) { if (ids.indexOf(i) < 0) hitEls[i].classList.remove('bounce-hit--on'); });  /* indexOf：找元素在陣列裡的位置，找不到回傳 −1 */
                ids.forEach(function (i) { hitEls[i].classList.add('bounce-hit--on'); });
                lit = ids;
            }
            /* armed：珠子掉完了、可以選了（沒掉完以前收集口按鈕是半透明、點了沒反應，見 CSS .bounce-slot--wait） */
            var armed = false;
            function setArmed(on) {
                armed = on;
                slotEls.forEach(function (g) { g.classList.toggle('bounce-slot--wait', !on); });  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
                T.setTip(on ? '猜珠子會掉進幾號' : '珠子還在掉，等它掉完再猜…');
                /* 可以猜的那一刻，號碼牌由左到右亮一次；第一次還會有箭頭跳動，讓玩家知道「點號碼」 */
                if (on && window.Skin && !Skin.REDUCED) {
                    var hh = hiddenH(level), cy = BH - hh, first = Skin.intro(my, 'bounce', 0, function (fx) {
                        fx.play(2600, function (x, p, t) { if (state !== 'fall') return false; Skin.onSv(x, svg, function () { x.globalAlpha = Math.min(1, Math.sin(p * Math.PI) * 4); for (var i = 0; i < SLOTS; i++) { var y = cy + 4 + Math.sin(t / 130 + i * 0.7) * 6; x.beginPath(); x.moveTo(i * W + W / 2, y); x.lineTo(i * W + W / 2 - 13, y - 17); x.lineTo(i * W + W / 2 + 13, y - 17); x.closePath(); x.lineJoin = 'round'; x.strokeStyle = '#7a2a18'; x.lineWidth = 6; x.stroke(); x.fillStyle = '#ffd84d'; x.fill(); } }); });
                    });
                    Skin.fx().play(700, function (x, p) { if (state !== 'fall') return false; Skin.onSv(x, svg, function () { var i = p * (SLOTS + 1) - 1; Skin.rr(x, i * W + 6, cy + 14, W - 12, hh - 20, 10); x.fillStyle = 'rgba(255,240,170,0.6)'; x.fill(); }); }, { id: 'sweep' });
                }
            }
            function setBall(x, y) { ball.setAttribute('cx', x.toFixed(1)); ball.setAttribute('cy', y.toFixed(1)); placeMarble(x, y); }
            /* 依這一關的簾子高度，擺好簾子與 7 個收集口按鈕（按鈕蓋滿簾子的範圍，數字在簾子正中間） */
            function layoutCurtain(hh) {
                var cy = BH - hh;
                curtain.setAttribute('y', cy); curtain.setAttribute('height', hh);
                for (var i = 0; i < SLOTS; i++) {
                    slotBgs[i].setAttribute('y', cy + 14); slotBgs[i].setAttribute('height', hh - 20);
                    slotTxts[i].setAttribute('y', cy + hh / 2 + 6);
                }
            }
            /* 開局的畫面一開始就擺好（不等 startLevel 的 400 毫秒）：標題、提示文字、簾子與收集口按鈕的位置都跟第一關一樣，
               不會先出現「按鈕被壓扁在最上面、標題空白所以檯子整個偏上」再閃一下變正常 */
            T.setHead('第 ' + (level + 1) + ' 關'); T.setInfo('已過 ' + cleared + ' 關');
            layoutCurtain(hiddenH(level + 1));
            setArmed(false);

            /* 開始一關 */
            function startLevel() {
                if (my.dead) return;
                level++;
                var id = ++rid;
                cur = makeRound(level); picked = null;
                layoutCurtain(cur.hiddenH);
                T.setHead('第 ' + level + ' 關'); T.setInfo('已過 ' + cleared + ' 關');
                T.time.clear();
                setArmed(false);
                curtain.setAttribute('opacity', 1);
                slotEls.forEach(function (g) { g.classList.remove('bounce-slot--pick', 'bounce-slot--ok', 'bounce-slot--bad'); g.style.display = ''; });
                trail.setAttribute('points', ''); trailHid.setAttribute('points', '');
                seen.setAttribute('class', 'bounce-seen'); seen.setAttribute('cx', -100); seenTxt.setAttribute('x', -100);
                ball.setAttribute('cx', -100); placeMarble(-100, -100); if (marbleEl) marbleEl.style.display = '';
                if (window.Skin) Skin.fx().clear();
                showHits([]);
                state = 'fall';
                /* 主控台印出這一關的實際資料（簾子、起點、初速、全程秒數、落在哪個收集口），方便驗證 */
                try { console.info('[看不到彈珠] 第 ' + level + ' 關：簾子基數 ' + cur.base.toFixed(3) + '（高 ' + cur.hiddenH.toFixed(1) + 'px，上緣 y=' + cur.curtainY.toFixed(1) + '）；起點 x=' + cur.x0.toFixed(1) + '、初速 ' + cur.vx0.toFixed(0) + ' px/秒；全程 ' + cur.sim.tCross.toFixed(2) + ' 秒、最後看到在 ' + cur.sim.tSee.toFixed(2) + ' 秒、整顆被簾子蓋住時 ' + cur.sim.tHide.toFixed(2) + ' 秒；會掉進第 ' + (cur.sim.slot + 1) + ' 個收集口'); } catch (e) { }
                var t0 = performance.now();             /* performance.now()：高精度的時間（毫秒），計時用 */
                /* my.loop：每個畫面更新一次，用「現在時間」查表算出珠子位置；珠子掉完（或玩家已經選了）就停 */
                my.loop(function (now) {                /* my.loop(函式)：每個畫面更新（約每秒 60 次）就執行一次函式；函式回傳 false 就停止 */
                    if (id !== rid || state !== 'fall') return false;
                    var t = (now - t0) / 1000;
                    var p = pathAt(cur.sim, Math.min(t, cur.sim.tCross));
                    setBall(p.x, p.y);
                    showHits(activeHits(cur.sim, t, level));
                    /* 珠子（在簾子後面）掉到底、碰到收集口下緣的那一刻，收集口按鈕才恢復正常、可以點 */
                    if (t >= cur.sim.tLand) {
                        setArmed(true);
                        my.after(HIT_FLASH_S * 1000, function () { if (id === rid && state === 'fall') showHits([]); });   /* 迴圈停了，最後亮著的綠點稍後熄掉 */
                        /* 時間限制（V1.58.0）：珠子掉完、可以猜了才開始倒數（kit.countdown：時間橫條由左向右增長）；時間到就算猜錯 */
                        cd = kit.countdown(my, T.time, TIME_S * 1000, function () { if (id === rid && state === 'fall') reveal(-1); });
                        return false;
                    }
                });
            }

            /* 玩家點了第 s 號收集口（要等珠子掉完才點得下去，掉完之前按鈕是半透明的；掉完之後有時間限制 TIME_S 秒） */
            function choose(s) {
                if (state !== 'fall' || !armed) return;
                picked = s;
                slotEls[s].classList.add('bounce-slot--pick');
                Sfx.play('click');                      /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
                reveal(s);
            }

            /* 揭曉：簾子變半透明，分兩段（猜中進下一關，猜錯結束）：
               ① 先只畫玩家原本就看得到的部分（出發到珠子底緣碰到簾子上緣為止），珠子停在那裡，用閃爍的虛線圈與「最後看到」標出來，停一下；
               ② 再從那個位置用慢動作播「看不到的那一段」，播完才標出實際落點 */
            function reveal(s) {
                if (state !== 'fall') return;
                state = 'reveal';
                if (cd) cd.stop();                      /* 猜了：停掉倒數；時間到（s＝−1）就讓時間橫條停在整條紅色 */
                if (s >= 0) T.time.clear();
                var sim = cur.sim, id = rid, tS = sim.tSee, p0 = pathAt(sim, tS);
                curtain.setAttribute('opacity', 0.12);
                slotEls.forEach(function (g) { g.style.display = 'none'; });
                T.setTip('你最後看到珠子在這裡');       /* 一行放得下（13 個字以內），換行的話檯子會被推下去 */
                trail.setAttribute('points', trailPoints(sim, tS));
                trailHid.setAttribute('points', '');
                setBall(p0.x, p0.y);
                showHits([]);
                seen.setAttribute('cx', p0.x.toFixed(1)); seen.setAttribute('cy', p0.y.toFixed(1)); seen.setAttribute('class', 'bounce-seen bounce-seen--on');
                seenTxt.setAttribute('x', Math.max(40, Math.min(BW - 40, p0.x)).toFixed(1)); seenTxt.setAttribute('y', (p0.y - BALL_R - 12).toFixed(1));
                my.after(REVEAL_SEEN_MS, function () {
                    if (id !== rid) return;
                    T.setTip('慢動作：簾子後面…');
                    seen.setAttribute('class', 'bounce-seen bounce-seen--keep');
                    my.tween(revealMs(sim), function (p) {  /* my.tween(毫秒, 函式)：動畫補間：在這段時間內，函式每一幀會收到 0→1 的進度 */
                        var ts = tS + (sim.tLand - tS) * p, q = motionAt(sim, ts);
                        trailHid.setAttribute('points', trailPoints(sim, ts, tS));
                        setBall(q.x, q.y);
                        showHits(activeHits(sim, ts, level));                                   /* 慢動作重播時一樣閃（同一關的規則） */
                    }, function (p) { return p; }).then(function () { if (id === rid) conclude(s); });
                });
            }

            /* 揭曉動畫播完：珠子停在實際的收集口，標出落點、判定猜中或猜錯 */
            function conclude(s) {
                var actual = cur.sim.slot, right = s === actual;
                showHits([]);                           /* 播完了：綠點全部熄掉 */
                setBall(actual * W + W / 2, REST_Y);
                var tag = kit.svg('g', { 'class': 'bounce-result' }, svg);
                kit.svg('rect', { 'class': 'bounce-result__bg ' + (right ? 'bounce-result__bg--ok' : 'bounce-result__bg--bad'), x: actual * W + 2, y: DIV_Y, width: W - 4, height: SLOT_H - 4, rx: 8 }, tag);
                if (!right && s >= 0) kit.svg('rect', { 'class': 'bounce-result__bg bounce-result__bg--you', x: s * W + 2, y: DIV_Y, width: W - 4, height: SLOT_H - 4, rx: 8 }, tag);
                Sfx.play(right ? 'win' : 'bad');
                if (window.Skin) {                 // 主題：珠子長出表情；猜中金幣噴出來、檯邊燈泡輪流亮，猜錯珠子掉眼淚
                    if (marbleEl) marbleEl.style.display = 'none';
                    var fx = Skin.fx(), bx = actual * W + W / 2, live = rid;
                    fx.play(right ? 2600 : 2400, function (x, p, t) {
                        if (live !== rid) return false;
                        Skin.onSv(x, svg, function () {
                            var y = REST_Y - (right ? Math.abs(Math.sin(t / 170)) * 10 : 0); Skin.at0(x, bx, y, right ? Math.sin(t / 170) * 0.14 : 0, 1, function () { marble(x, BALL_R, right ? 'happy' : 'cry', t); });
                            if (right) for (var i = 0; i < 40; i++) { var q = i / 40 * 4, s = Math.floor(q), u = q - s, px = s === 0 ? u * BW : s === 1 ? BW : s === 2 ? BW - u * BW : 0, py = s === 0 ? 0 : s === 1 ? u * BH : s === 2 ? BH : BH - u * BH, on = (i + Math.floor(t / 120)) % 3 === 0; if (on) Skin.glow(x, px, py, 20, '#ffd84d', 0.9); Skin.circ(x, px, py, 5); x.fillStyle = on ? '#fff6c8' : '#c98a2c'; x.fill(); }
                        });
                    });
                    var qL = Skin.sv(svg); lion(right, bx < BW / 2, qL.y + (DIV_Y - 4) * qL.k);
                    if (right) { var q0 = Skin.sv(svg); fx.burst('coin', q0.x + bx * q0.k, q0.y + DIV_Y * q0.k, { n: 22, s: [10, 17], v: [320, 640], ang: -Math.PI / 2, spread: 1.3, g: 900, life: [1, 1.7] }); }
                }
                T.setTip((right ? '猜中了！' : (s < 0 ? '時間到了！' : '猜錯了！')) + '　珠子掉進第 ' + (actual + 1) + ' 號');
                if (right) {
                    cleared = level;
                    if (Reaction.setBest(ID, cleared, function (v, b) { return v > b; })) newRec = true;
                    ctx.setMeta(fmtBest(Reaction.getBest(ID)));
                    T.setHead('第 ' + level + ' 關'); T.setInfo('過關！已過 ' + cleared + ' 關');
                    var go = function () {
                        if (tag.parentNode) tag.parentNode.removeChild(tag);
                        if (level >= LAST_LEVEL) finish(true); else startLevel();
                    };
                    if (level >= LAST_LEVEL) my.after(NEXT_OK_MS, go);
                    else kit.passCard(my, { level: level, host: root, hold: NEXT_OK_MS }, go);
                } else {
                    kit.timedOut(s < 0); my.after(kit.endWait(NEXT_FAIL_MS), function () { finish(false); });
                }
            }

            /* 結算：通過幾關，越多越好 */
            function finish(all) {
                state = 'done';
                console.log('看不到彈珠：通過 ' + cleared + ' 關' + (all ? '（全部通關）' : '，第 ' + level + ' 關猜錯（簾子基數 ' + cur.base.toFixed(3) + '）'));
                var back = kit.resumeFrom(level);       /* 失敗後可以從「失敗關卡 − 5」繼續 */
                kit.result(root, {                      /* kit.result：顯示結算卡片（成績、評語、再玩一次…），並自動記最佳紀錄、送世界排行榜 */
                    score: cleared, level: level,        /* 世界排行榜成績（跟 setBest 存的同一個數字；0 關不在有效範圍，不會送）；level：記下到過第幾關 */
                    num: cleared + ' 關', label: rating(cleared),
                    lines: all ? [LAST_LEVEL + ' 關全部猜中！簾子已經高到幾乎看不到任何東西了'] : ['第 ' + level + ' 關猜錯了', '只有猜中那一格才算過關'],
                    isNew: newRec && cleared > 0, sfx: cleared >= 7 ? 'win' : 'fail', onAgain: round,
                    resume: all ? null : { level: back, run: function () { round(back); } }
                });
            }

            /* G.debug：測試用後門 */
            G.debug = {
                state: function () { return { level: level, state: state, cleared: cleared, slot: cur && cur.sim.slot, cur: cur, armed: armed }; },
                /* 測試用：choose 系列直接略過「珠子掉完才能選」的限制（不用乾等） */
                choose: function (s) { armed = true; choose(s); },
                chooseRight: function () { armed = true; choose(cur.sim.slot); },
                chooseWrong: function () { armed = true; choose((cur.sim.slot + 3) % SLOTS); },
                armed: function () { return armed; },
                /* 直接跳到第 n 關（驗證高關卡的畫面用；前面的關卡視為已通過） */
                goto: function (n) { level = n - 1; cleared = n - 1; startLevel(); },
                /* 現在亮著綠點的釘子編號 */
                lit: function () { return lit.slice(); }
            };
            /* 開場等 400 毫秒再開始第 1 關（或進場關卡） */
            my.after(400, startLevel);
        }

        /* V1.34.0：從「個人最佳關卡 − 4」開始，沒玩過就是第 1 關（kit.entryLevel，見 reaction_kit.js） */
        kit.enter(ID, round);
    }

    /* ═══ 主題外觀（V1.73）：夜市彈珠檯 ═══
       木頭檯面＋黃銅釘子＋紅白布簾，彈珠是一顆玻璃珠；猜中了燈泡會亮、金幣會噴出來。 */
    var SKIN = {
        ink: 'dark', flat: true,
        bg: function (x, W, H) {
            var S = Skin; x.fillStyle = '#fdf6e2'; x.fillRect(0, 0, W, H); x.fillStyle = '#fcf0d3'; for (var i = 0; i < W; i += 100) x.fillRect(i, 0, 50, H);
            S.side(function () { S.lantern(x, 34, 130, 17, null, 0); S.lantern(x, W - 34, 130, 17, '#f2a02c', 0); });
        }
    };
    function boardArt(x, w, h) {
        var S = Skin; S.wood(x, 0, 0, w, h, { v: 1, c: '#f8e4bd', line: '#e6cd9d', n: 5, seed: 12 });
    }
    /* 紅白布簾：一塊花紋＝左紅右白兩條，每條剛好跟一個收集口一樣寬，所以 7 個收集口由左到右是 紅白紅白紅白紅；條與條之間一條邊線 */
    function curtainArt(x, w, h) { for (var i = 0; i < 2; i++) { x.fillStyle = i ? '#fff6e6' : '#e4564a'; x.fillRect(i * w / 2, 0, w / 2, h); } x.fillStyle = Skin.INK; x.fillRect(0, 0, 1.5, h); x.fillRect(w / 2 - 1.5, 0, 3, h); x.fillRect(w - 1.5, 0, 1.5, h); }
    function marble(x, r, mood, t) {     // 玻璃彈珠：純色＋一條白色彩帶＋一顆亮光點；mood 有給就畫表情
        var S = Skin; S.circ(x, 0, 0, r - 2); x.fillStyle = '#ff9a2e'; x.fill(); x.save(); x.clip(); x.lineWidth = r * 0.36; x.strokeStyle = '#fff0c4'; x.beginPath(); x.moveTo(-r, r * 0.55); x.bezierCurveTo(-r * 0.3, -r * 0.4, r * 0.2, r * 1, r, -r * 0.25); x.stroke(); x.restore(); S.circ(x, 0, 0, r - 2); S.edge(x, 4);
        if (mood) S.cast.face(x, 0, -r * 0.05, r * 0.34, r * 0.17, { mood: mood, t: t }, { my: r * 0.3, mw: r * 0.2 });
        S.shine(x, -r * 0.36, -r * 0.5, r * 0.24, r * 0.14, -0.6);
    }
    /* 吉祥物舞獅：站在收集口上緣，挑離珠子比較遠的那一邊（才不會蓋到珠子掉落的軌跡）。left＝珠子在左半邊、foot＝腳底的 y */
    function lion(pass, left, foot) {
        if (!window.Skin || !window.Mascot) return;
        Reaction.kit.ownLion(Skin.fx(), { x: left ? 405 : 95, y: foot, h: 170, moods: ['yeah'] });
    }
    /* ═══ 主題外觀結束 ═══ */

    /* 遊戲身分證 */
    var G = {
        skin: SKIN,                       // 主題外觀（背景與文字顏色；js/skin.js）
        id: ID,
        name: '看不到彈珠',
        rule: '彈珠從上面掉下來，在釘子之間彈來彈去，最下面一段被簾子蓋住。**猜猜它最後會掉進哪一個收集口**（共 7 個），等珠子掉完，點下面的號碼。猜中就過關，珠子掉完後有 45 秒可以想。前 5 關**珠子碰到的釘子會閃綠點**（簾子蓋住的也看得到），之後每 5 關，最下面多一排不再閃。簾子也會一關比一關高，**猜錯或時間到就結束**，看你能過第幾關！',
        mount: mount,
        /* 世界排行榜的成績規格 */
        score: SCORE,
        /* test 匯出純函式給 Node 自動測試 */
        test: {
            flashRows: flashRows, activeHits: activeHits, DIV_TOPS: DIV_TOPS, DIV_R: DIV_R, HIT_ROW_EVERY: HIT_ROW_EVERY, HIT_FLASH_S: HIT_FLASH_S,
            baseAt: baseAt, hiddenH: hiddenH, curtainY: curtainY, PEGS: PEGS, makePegs: makePegs, simulate: simulate, pathAt: pathAt, makeRound: makeRound, rating: rating,
            motionAt: motionAt, trailPoints: trailPoints, revealMs: revealMs, REST_Y: REST_Y, REVEAL_SPEED: REVEAL_SPEED, REVEAL_MIN_MS: REVEAL_MIN_MS, REVEAL_MAX_MS: REVEAL_MAX_MS, REVEAL_SEEN_MS: REVEAL_SEEN_MS,
            SLOTS: SLOTS, W: W, BW: BW, BH: BH, BALL_R: BALL_R, PEG_R: PEG_R, DIV_Y: DIV_Y, SLOT_H: SLOT_H, LEAD_BALLS: LEAD_BALLS, ROW_GAP: ROW_GAP, ROW0_Y: ROW0_Y, ROWS: ROWS, DT: DT,
            LAST_LEVEL: LAST_LEVEL, CURTAIN_BASE: CURTAIN_BASE, RAMP_LEVELS: RAMP_LEVELS, G_FALL: G_FALL, VX_MAX: VX_MAX, SCORE_MAX: SCORE.max
        }
    };
    /* 登記到遊戲清單 */
    Reaction.register(G);
})();
