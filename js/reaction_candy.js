/* ═══════════════════════════════════════════════════════════════════
   reaction_candy.js — 秒反應・幾顆糖
   樣式：css/games/reaction_candy.css（這款專屬的 class 一律以「candy-」開頭；共用元件在 css/reaction_common.css）
   一堆各種點心、水果（EMOJI 圖案）閃一下就蓋起來，數出「指定圖案」有幾個（瞬間數量感）。
   ───────────────────────────────────────────────────────────────────
   · 每一題先告訴你要數哪一種圖案（出題時一定挑整堆裡數量最多的那一種），再閃現 showMs 毫秒，蓋住後六選一。
   · V1.59 玩家意見（每一關的糖果都一樣，失去遊戲性）：改成 EMOJI 圖案。每一題從 ITEMS（22 種點心與水果）抽 K 種混在一起；
     長得像的分在同一組（g 一樣，例如蘋果、青蘋果、橘子、桃子），同一題最多出一種，不會分不出來。題目列也直接放上要數的圖案。
     圖案貼的是共用圖集（js/emoji_png.js），每種手機看到的都一樣；圖集載好才開始（不然閃現時是空白的）。
   · 難度（第 1 題起）：
        糖果總數 N         第 1 題 N_START（6）顆，之後每題多 N_STEP（2）顆，最多 N_END（放得下的上限，見下面的擺放）
        圖案種類 K         K_START → K_END（第 1 → RAMP_LEVELS 題線性）
        閃現時間           SHOW_START → SHOW_END 毫秒（線性）
        第一名領先第二名   LEAD_START → LEAD_END 個（線性；第一名一定比任何其他圖案至少多這麼多個，沒有並列）
        選項間隔 gap       4 → 1，每 GAP_EVERY（3）題少 1：第 1～3 題差 4、第 4～6 題差 3、第 7～9 題差 2，
                           第 10 題起差 1。
   · 六個答案按鈕是「連續的一排數字」（間隔 gap）：正確答案放在其中隨機一格，例如第 10 題起可能是
     13 14 15 16 17 18；第 1 題間隔 4 時像 1 5 9 13 17 21。按鈕由小到大排成 3 欄×2 列。
   · 圖案字級 EMOJI_PX（畫出來約 60px 大），擺放時把每個圖案當成半徑 R 的圓。圖案可以重疊，但每一個露出來的面積都要 ≥ MIN_VIS：
     scatter 一個一個往上疊，疊上去之後，前面每一個被蓋住的比例用取樣點（圓內的格點）逐一檢查，
     不夠露出就換位置重擺；放不下整個重排（最多 SCATTER_RESTARTS 次）。
   · 題目頁與答案頁用「同一份擺放」（Q.layout：位置、角度、疊放順序、圖案都一樣），答案頁其他圖案變淡，
     要數的圖案由上到下、由左到右**一個一個圈起來並標上第幾個**（V1.63.0 玩家意見：有臨場感地確認數量），
     全部圈完才公布對錯；答錯（或超時）時圈圈變紅色，停 2 秒讓玩家看清楚哪裡數錯，再進結算。
   · 答錯或超時就結束（沒有「機會」次數）。成績＝答對幾題；失敗後可從「失敗題數 − 5」繼續。
   ═══════════════════════════════════════════════════════════════════ */

/* （檔案結構說明見 js/reaction_sticks.js 開頭的「新手導讀」） */
(function () {
    'use strict';

    var ID = 'candy';

    /* 世界排行榜的成績規格（欄位說明見 js/leaderboard.js 開頭）；資料庫 MF_games 裡 candy 那一列要一致
       （node test/leaderboard/gen_games_sql.cjs 會從這裡產生 insert，test/reaction/t_leaderboard.js 會檢查兩邊是否一致）。 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 題', label: '答對題數', min: 1, max: 500 };
    var h = UI.h;
    var kit = Reaction.kit;

    /* 設定集中在這一區 */
    /* ═══ 可以自己調的參數 ═══ */
    /* 圖案種類、領先個數、閃現時間從第 1 題線性變到第 RAMP_LEVELS 題 */
    var RAMP_LEVELS = 30;
    /* 糖果總數：第 1 題 6 顆，之後每題多 2 顆（難度曲線比原本平緩），最多 N_END 顆 */
    var N_START = 10, N_STEP = 2, N_END = 70;       /* N_END＝放得下的上限：t_candy.js 會驗證在托盤 W×H 內擺得下 */
    var OPTION_COUNT = 6;                          /* 答案按鈕有幾顆（連續的一排數字） */
    var K_START = 2, K_END = 5;                     /* 圖案種類數 K：第 1 題 2 種 → 到頂 5 種（隨關卡線性增加） */
    var LEAD_START = 3, LEAD_END = 1;              /* 第一名領先第二名的個數 */
    /* 圖案可以重疊，但每一個至少要露出一半（EMOJI 要看得出是哪一種，所以比舊版圖形糖果的 30% 嚴格） */
    var MIN_VIS = 0.6;                             /* 每個圖案至少要露出幾成的面積 */
    var SCATTER_RESTARTS = 24;                      /* 把糖果丟在桌上時，擺不下就整個重排，最多重排幾次 */
    var SHOW_START = 2000, SHOW_END = 10000;         /* 閃現時間（毫秒） */
    /* 答案按鈕之間的數字間隔：第 1～3 題差 4，之後每 GAP_EVERY 題少 1，第 10 題起差 1（GAP_MIN） */
    var GAP_START = 2, GAP_EVERY = 5, GAP_MIN = 1;
    var ANSWER_S = 8;                              /* 蓋住後的作答時限（秒） */
    var PREP_MS = 1300;                            /* 告知要數哪一種圖案之後多久閃現 */
    var COUNT_DELAY_MS = 400;                      /* 答完之後多久開始一個一個圈 */
    var COUNT_TOTAL_MS = 2800;                     /* 圈完全部大約花多久（個數越多，圈得越快） */
    var COUNT_STEP_MIN = 80, COUNT_STEP_MAX = 300; /* 兩個圈圈之間最短、最長間隔（毫秒） */
    var VERDICT_MS = 350;                          /* 圈完最後一個之後多久公布對錯 */
    var OK_HOLD_MS = 1200;                         /* 答對：公布後停多久出下一題 */
    var FAIL_HOLD_MS = 2000;                       /* 答錯：紅色圈圈停多久才進結算 */
    var RING_BAND = 90;                            /* 數的順序：高度差在這麼多 px 之內算同一排，同一排由左到右 */
    var EMOJI_PX = 56;                             /* 圖案的字級（px）：畫出來約 60px 大 */
    var R = EMOJI_PX / 2;                          /* 擺放與遮擋判斷時，把每個圖案當成半徑 R 的圓（實測圖案的面積約等於半徑 0.51 × 字級的圓） */
    var TILT = 25;                                 /* 圖案最多往左右歪幾度（歪太多會認不出來） */
    /* 圖案清單：ch 圖案、name 名稱、g 相似組（同一組的長得像，同一題最多出一種）。想加圖案：圖案要在 js/emoji_png.js 的圖集裡 */
    var ITEMS = [
        /* id 圖片代號、name 名稱、g 同一組（長得像，同一題不會一起出現）、look 顏色與花紋（畫法在 js/skin_cast.js 的 goldfish） */
        { id: 'red', name: '紅金魚', g: '紅', look: { c: '#ee4028' } }, { id: 'orange', name: '橘金魚', g: '紅', look: { c: '#f78a24' } },
        { id: 'yellow', name: '黃金魚', g: '黃', look: { c: '#f9d02f' } }, { id: 'black', name: '黑金魚', g: '黑', look: { c: '#35333d', kind: 1 } },
        { id: 'white', name: '白金魚', g: '白', look: { c: '#fdf4ea' } }, { id: 'pied', name: '紅白金魚', g: '花', look: { c: '#fff7ee', kind: 2 } },
        { id: 'tri', name: '三色金魚', g: '花', look: { c: '#fff7ee', spots: [[-9, -7, 9, 7, '#ee4028'], [6, 8, 9, 6, '#35333d'], [9, -11, 7, 6, '#ee4028'], [-8, 8, 5, 4, '#35333d']] } },
        { id: 'panda', name: '熊貓金魚', g: '黑', look: { c: '#fbf8f2', spots: [[-14, 0, 9, 16, '#2f2d36'], [18, 0, 9, 16, '#2f2d36']] } },
        { id: 'blue', name: '藍金魚', g: '藍', look: { c: '#4b86c9' } }, { id: 'purple', name: '紫金魚', g: '藍', look: { c: '#8d63b8' } }
    ];

    /* 最佳紀錄文字 */
    function fmtBest(v) { return v == null ? '' : '最佳 ' + v + ' 題'; }

    /* ── 金魚游動（V1.73，使用者要求的新難度）──
       整個水池有一股緩緩繞圈的水流：每條魚順著水流游，靠近池邊的游得快、中間的游得慢，永遠不會游出水池；
       因為大家順著同一股水流，彼此的距離變化很小，不會突然疊成一團。
       SWIM_SPEED：池邊的魚每秒游幾 px（第 1 題 → 到頂）。改大＝游得更快、更難數；改成 [0, 0]＝不游動。
       SWIM_MIN_VIS：游動途中，每條魚至少要露出多少（低於這個比例就自動放慢那一題的速度） */
    var SWIM_SPEED = [26, 40];
    var SWIM_MIN_VIS = 0.4;
    var SWIM_STEP = 0.1;                            /* 每隔幾秒算一次位置（中間用直線補，畫面一樣順） */
    function swimSpeed(level) { return kit.ramp(level, SWIM_SPEED[0], SWIM_SPEED[1], RAMP_LEVELS); }
    /* 水流的速度與方向：在離池邊 R*0.9 的範圍內繞圈（dir 1 順時針、-1 逆時針），最快的地方是 1 */
    function flowAt(x, y, W, Hh, dir) {
        var m = R * 0.9, w = W - 2 * m, hh = Hh - 2 * m, u = Math.min(1, Math.max(0, (x - m) / w)) * Math.PI, v = Math.min(1, Math.max(0, (y - m) / hh)) * Math.PI;
        var k = Math.min(w, hh);
        return { x: -dir * Math.sin(u) * Math.cos(v) * k / hh, y: dir * Math.cos(u) * Math.sin(v) * k / w };
    }
    /* 算好整段路線：回傳每隔 SWIM_STEP 秒的位置（frames[第幾格][第幾條] = {x,y}）。擠得太密就換方向、再不行就放慢一點重算（每次放慢成 3/4，最慢約原本的一成三）；都不行就不游 */
    function swimPlan(layout, W, Hh, speed, seconds, dir) {
        var n = Math.max(1, Math.ceil(seconds / SWIM_STEP));
        for (var tryNo = 0; tryNo < 16; tryNo++) {
            if (tryNo) dir = -dir;
            var sp = speed * Math.pow(0.75, tryNo >> 1), frames = [layout.map(function (c) { return { x: c.x, y: c.y }; })], ok = true;
            for (var f = 1; f <= n && ok; f++) {
                frames.push(frames[f - 1].map(function (p) { var a = flowAt(p.x, p.y, W, Hh, dir), h1 = SWIM_STEP * sp, b = flowAt(p.x + a.x * h1 / 2, p.y + a.y * h1 / 2, W, Hh, dir); return { x: p.x + b.x * h1, y: p.y + b.y * h1 }; }));
                if (f % 5 === 0 || f === n) ok = Math.min.apply(null, visibleFractions(frames[f])) >= SWIM_MIN_VIS - (tryNo >= 10 ? 0.12 : 0);     // 已經放得很慢了還是擠：稍微放寬，至少讓牠動
            }
            if (ok) return { frames: frames, speed: sp, step: SWIM_STEP };
        }
        return { frames: [frames[0]], speed: 0, step: SWIM_STEP };
    }

    /* 純函式（也給 Node 測試用） */
    /* ═══ 純函式（也給 Node 測試用）═══ */
    /* 糖果總數：第 1 題 6 顆，每題多 2 顆，最多 N_END。Math.min 取較小的，Math.max(level, 1) 避免題號小於 1 */
    function countFor(level) { return Math.min(N_END, N_START + N_STEP * (Math.max(level, 1) - 1)); }
    /* 答案按鈕的數字間隔：第 1～3 題 4、第 4～6 題 3、第 7～9 題 2、第 10 題起 1。
       Math.floor 是無條件捨去，所以每 GAP_EVERY 題才少 1；Math.max 保證最小是 GAP_MIN */
    function gapFor(level) { return Math.max(GAP_MIN, GAP_START - Math.floor((Math.max(level, 1) - 1) / GAP_EVERY)); }  /* Math.floor：無條件捨去成整數 */
    /* 這一題的難度參數（個數、間隔是逐題的階梯；圖案種類、領先、閃現時間是線性） */
    function paramsFor(level) {
        return {
            n: countFor(level),
            k: Math.round(kit.ramp(level, K_START, K_END, RAMP_LEVELS)),  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */
            showMs: Math.round(kit.ramp(level, SHOW_START, SHOW_END, RAMP_LEVELS)),  /* Math.round：四捨五入成整數 */
            gap: gapFor(level),
            lead: Math.round(kit.ramp(level, LEAD_START, LEAD_END, RAMP_LEVELS))
        };
    }
    /* 六個答案按鈕：連續的一排數字 s, s+gap, s+2gap, …（共 OPTION_COUNT 個），正確答案 c 放在其中隨機一格。
       起點 s = c − pos×gap，pos 是答案排第幾格（0 起算），要保證每個數字都 ≥ 1，所以 pos ≤ floor((c−1)/gap)。
       回傳 { options（由小到大）, pos（答案在 options 的索引） } */
    function makeOptions(c, gap, rand) {
        rand = rand || Math.random;
        var posMax = Math.min(OPTION_COUNT - 1, Math.floor((c - 1) / gap));
        var pos = kit.randInt(0, posMax, rand), s = c - pos * gap, opts = [];  /* kit.randInt(最小, 最大, rand)：隨機整數（含最小與最大） */
        for (var i = 0; i < OPTION_COUNT; i++) opts.push(s + i * gap);
        return { options: opts, pos: pos };
    }
    /* 抽 k 種圖案（回傳 ITEMS 的編號）：長得像的（同一組 g）最多抽一種 */
    function pickKinds(k, rand) {
        var used = {}, out = [];
        kit.shuffle(ITEMS.map(function (_, i) { return i; }), rand).forEach(function (i) {  /* kit.shuffle(陣列, rand)：把陣列隨機洗牌，回傳新陣列（不會動到原本的） */
            if (out.length < k && !used[ITEMS[i].g]) { used[ITEMS[i].g] = true; out.push(i); }
        });
        return out;
    }
    /* 出題：先決定哪一種要數（一定是數量最多的），再把總數分配給各種圖案，最後算出六個選項。
       回傳 { n, k, kinds:[圖案編號], counts:{圖案編號:個數}, target(數量最多的那一種), answer, options:[6 個，由小到大], showMs, gap, lead }
       target 的個數一定比任何其他圖案至少多 lead 個（所以最多的那一種是唯一的）。 */
    function makeQuestion(level, rand) {
        rand = rand || Math.random;
        var p = paramsFor(level);
        /* 挑 k 種圖案，其中一種是要數的 target */
        var kinds = pickKinds(p.k, rand);
        var target = kit.pick(kinds, rand);             /* kit.pick(陣列, rand)：從陣列隨機挑一個元素 */
        var others = kinds.filter(function (x) { return x !== target; });  /* filter：留下符合條件的元素，回傳新陣列 */
        var lead = p.lead;
        /* c 是 target 的個數：下限要夠大（其他每種至少 1 個且比 c 少至少 lead 個），上限不超過剩下的空間 */
        /* c 的範圍：其他每種至少 1 個且不超過 c − lead，所以 (k−1)(c−lead) ≥ n − c */
        var cmin = Math.max(1 + lead, Math.ceil((p.n + (p.k - 1) * lead) / p.k)), cmax = Math.min(p.n - (p.k - 1), Math.round(p.n / p.k * 2));  /* Math.ceil：無條件進位成整數 */
        if (cmax < cmin) cmax = cmin;
        var c = kit.randInt(cmin, cmax, rand);
        var counts = {};
        /* 其他圖案先各放 1 個，剩下的隨機分配，但每種不超過 c − lead */
        others.forEach(function (x) { counts[x] = 1; });  /* forEach：對陣列的每個元素各做一次 */
        var rest = p.n - c - others.length, guard = 0;
        while (rest > 0 && guard++ < 10000) {
            var x = kit.pick(others, rand);
            if (counts[x] < c - lead) { counts[x]++; rest--; }
        }
        counts[target] = c;
        /* 六個選項：連續的一排數字，間隔 gap（gap 越小，選項越接近、越難分辨），正確答案隨機放在其中一格 */
        var opt = makeOptions(c, p.gap, rand);
        return { n: p.n, k: p.k, kinds: kinds, counts: counts, target: target, answer: c, options: opt.options, showMs: p.showMs, gap: p.gap, lead: lead };
    }

    /* ─── 圖案的形狀：遮擋判斷時當成以中心為原點、半徑 R 的圓（所以跟歪幾度無關） ─── */
    function inItem(px, py, cx, cy) { var dx = px - cx, dy = py - cy; return dx * dx + dy * dy <= R * R; }
    /* SAMPLES：在圓內取很多「取樣點」，用來算圖案被蓋住多少比例 */
    var SAMPLES = (function () {
        var out = [], step = R / 6;
        for (var x = -R; x <= R; x += step) for (var y = -R; y <= R; y += step) if (inItem(x, y, 0, 0)) out.push({ x: x, y: y });
        return out;
    })();
    /* 某一個圖案的取樣點（世界座標） */
    function samplePoints(c) {
        return SAMPLES.map(function (q) { return { x: c.x + q.x, y: c.y + q.y }; });  /* map：把陣列的每個元素轉換成別的東西，回傳新陣列 */
    }
    /* 每個圖案露出來的比例（陣列最後一個在最上面）：數有多少取樣點沒被後面的圖案蓋住。給測試與 scatter 用 */
    function visibleFractions(layout) {
        var pts = layout.map(samplePoints);
        return layout.map(function (c, i) {
            var vis = 0;
            pts[i].forEach(function (q) {
                for (var j = i + 1; j < layout.length; j++) {
                    var d = layout[j];
                    if ((d.x - c.x) * (d.x - c.x) + (d.y - c.y) * (d.y - c.y) > 4.4 * R * R) continue;
                    if (inItem(q.x, q.y, d.x, d.y)) return;
                }
                vis++;
            });
            return vis / pts[i].length;
        });
    }
    /* 把糖果丟在托盤上：一顆一顆疊上去，檢查前面每一顆還露出至少 MIN_VIS；放不下就整個重排，真的不行回傳 null */
    /* 糖果在托盤上的位置（疊放順序＝陣列順序，後面的疊在前面上面）。每顆都露出至少 MIN_VIS；放不下就整個重排，
       真的不行回傳 null。 */
    function scatter(n, W, Hh, rand) {
        rand = rand || Math.random;
        /* mx、my：留邊界，避免糖果超出托盤 */
        var mx = R * 1.15 + 3, my = R * 1.15 + 3;
        for (var attempt = 0; attempt < SCATTER_RESTARTS; attempt++) {
            var out = [], samples = [], covered = [], failed = false;
            /* for 迴圈：一顆一顆放 */
            for (var i = 0; i < n && !failed; i++) {
                var placed = false;
                /* 每顆最多試 120 個隨機位置 */
                for (var t = 0; t < 120 && !placed; t++) {
                    var cand = { x: mx + rand() * (W - 2 * mx), y: my + rand() * (Hh - 2 * my), rot: (rand() * 2 - 1) * TILT };
                    /* 這顆疊上去之後，附近每顆前面的糖果被蓋住的取樣點數 */
                    /* 這顆疊上去之後，檢查附近每顆前面的糖果被蓋住的取樣點 */
                    var changes = [], ok = true;
                    for (var j = 0; j < out.length && ok; j++) {
                        var d = out[j];
                        if ((d.x - cand.x) * (d.x - cand.x) + (d.y - cand.y) * (d.y - cand.y) > 4.4 * R * R) continue;
                        var add = [];
                        for (var q = 0; q < samples[j].length; q++) {
                            if (covered[j][q]) continue;
                            if (inItem(samples[j][q].x, samples[j][q].y, cand.x, cand.y)) add.push(q);
                        }
                        if (add.length) {
                            var nowCovered = covered[j].filter(Boolean).length + add.length;
                            if ((samples[j].length - nowCovered) / samples[j].length < MIN_VIS) ok = false;
                            changes.push([j, add]);
                        }
                    }
                    if (!ok) continue;
                    changes.forEach(function (ch) { ch[1].forEach(function (q) { covered[ch[0]][q] = true; }); });
                    out.push(cand); samples.push(samplePoints(cand)); covered.push(samples[samples.length - 1].map(function () { return false; }));
                    placed = true;
                }
                if (!placed) failed = true;
            }
            if (!failed) return out;
        }
        return null;
    }

    /* ─── 揭曉時一個一個數 ─── */
    /* 兩個圈圈之間的間隔：總時間固定，個數越多越快 */
    function countStep(n) { return Math.round(Math.max(COUNT_STEP_MIN, Math.min(COUNT_STEP_MAX, COUNT_TOTAL_MS / Math.max(1, n)))); }
    /* 要數的圖案在 layout 裡的編號，照「由上到下、同一排由左到右」排好 */
    function countOrder(layout, target) {
        var list = [];
        layout.forEach(function (c, i) { if (c.kind === target) list.push(i); });
        list.sort(function (a, b) { return layout[a].y - layout[b].y; });  /* sort：排序 */
        var rows = [], rowTop = -1e9;
        list.forEach(function (i) { if (layout[i].y - rowTop > RING_BAND) { rows.push([]); rowTop = layout[i].y; } rows[rows.length - 1].push(i); });
        return [].concat.apply([], rows.map(function (r) { return r.sort(function (a, b) { return layout[a].x - layout[b].x; }); }));
    }
    /* 第 i 個圖案的編號要寫在哪裡：它「露出來的部分」的中心（寫在被別的圖案蓋住的地方會看起來像在指別人） */
    function labelSpot(layout, i) {
        var c = layout[i], vis = samplePoints(c).filter(function (q) {
            for (var j = i + 1; j < layout.length; j++) if (inItem(q.x, q.y, layout[j].x, layout[j].y)) return false;
            return true;
        });
        if (!vis.length) return { x: c.x, y: c.y };
        var mx = 0, my = 0;
        vis.forEach(function (q) { mx += q.x; my += q.y; });
        mx /= vis.length; my /= vis.length;
        var best = vis[0], bd = 1e18;                   /* 中心剛好落在被蓋住的地方時，改用最靠近中心的露出點 */
        vis.forEach(function (q) { var d = (q.x - mx) * (q.x - mx) + (q.y - my) * (q.y - my); if (d < bd) { bd = d; best = q; } });
        return bd < 36 ? { x: mx, y: my } : best;
    }

    /* 畫一個圖案（SVG）：一個群組負責搬到定位與歪角度，裡面貼圖集的 EMOJI（圖集裡沒有就退回文字） */
    function drawItem(parent, x, y, rot, item, cls) {
        var g = kit.svg('g', { 'class': 'candy-item' + (cls ? ' ' + cls : ''), transform: 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + rot.toFixed(0) + ')' }, parent);  /* kit.svg(標籤, 屬性, 父元素)：建立 SVG 向量圖形元素（形狀、線條…），畫圖用，放大縮小不會糊 */
        if (window.Skin) kit.svg('image', { href: fishUrl(item), x: -FISH_W / 2, y: -FISH_H / 2, width: FISH_W, height: FISH_H }, g);
        return g;
    }
    /* 題目列、揭曉列上跟文字排在同一行的小圖案 */
    function inlineIcon(item) { var im = h('img', { 'class': 'candy-icon' }); im.alt = item.name; im.draggable = false; if (window.Skin) im.src = fishUrl(item); return im; }

    /* mount：遊戲進場點 */
    function mount(root, ctx) {
        /* R_ 是這一局的計時器管家（名稱加底線是因為 R 已經是糖果半徑） */
        var R_ = null;

        /* start：從第幾題開始（失敗後可從前 5 題繼續）*/
        /* round：開一局（失敗後可從失敗題數前 5 題繼續） */
        function round(start) {
            if (R_) R_.dispose();
            R_ = kit.round();
            var my = R_;
            root.innerHTML = '';                        /* innerHTML = ''：把元素裡面的東西全部清掉 */
            /* level 目前題號；right 答對數；state 目前階段；Q 這一題 */
            var level = start || 1, right = level - 1, newRec = false, state = 'idle';
            var Q = null;

            /* 建立畫面元素：最上方的資訊區（「第 N 題」＋時間倒數橫條，V1.58.0 統一，見 kit.top）、問題、托盤、蓋子、選項 */
            var top = kit.top(root);
            var ask = h('div', { 'class': 'candy-ask' });
            var tray = h('div', { 'class': 'candy-tray' });
            var cover = h('div', { 'class': 'candy-cover', text: '?' });
            var opts = h('div', { 'class': 'candy-opts' });
            tray.appendChild(cover);                    /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
            root.appendChild(ask);
            root.appendChild(tray);
            root.appendChild(opts);

            function meta() { ctx.setMeta(kit.meta(['答對 ' + right, fmtBest(Reaction.getBest(ID))])); }  /* Reaction.getBest／setBest：讀／寫這款遊戲的個人最佳紀錄（存在手機的 localStorage） */
            function setHead() { top.setHead('第 ' + level + ' 題'); }  /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
            /* 在問題列放一排東西：字串變成文字、其他（圖案元素）直接放進去 */
            function setAsk(parts) {
                ask.innerHTML = '';
                parts.forEach(function (p) { ask.appendChild(typeof p === 'string' ? h('span', { text: p }) : p); });
            }

            /* 出下一題 */
            function nextQ() {
                if (my.dead) return;
                /* 產生這題 */
                Q = makeQuestion(level);
                state = 'prep';
                if (window.Skin) { Skin.fx().clear(); tray.style.backgroundImage = 'url(' + Skin.sprite('candy-pond', 468, 442, pondArt, 1.5) + ')'; }
                setHead(); meta();
                var item = ITEMS[Q.target];
                setAsk(['請數：', inlineIcon(item), item.name + '有幾條？']);
                opts.innerHTML = '';
                tray.querySelectorAll('svg').forEach(function (s) { s.remove(); });  /* querySelector：用 CSS 選擇器在網頁裡找元素 */
                cover.classList.remove('candy-cover--off');  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
                cover.innerHTML = '';
                cover.appendChild(inlineIcon(item)); cover.appendChild(h('span', { text: '準備…' }));   /* 蓋子上也放要數的圖案，一眼就知道這題找什麼 */
                top.time.clear();                       /* 準備階段：時間橫條只有底色（還沒開始倒數） */
                /* 主控台印出這題各種圖案的個數與答案，方便驗證 */
                try {
                    var cs = Q.kinds.map(function (c) { return ITEMS[c].name + ' ' + Q.counts[c]; }).join('、');
                    console.info('[撈金魚] 第 ' + level + ' 題 共 ' + Q.n + ' 個（' + cs + '），要數「' + item.name + '」＝' + Q.answer + '，閃現 ' + Q.showMs + ' 毫秒，選項 ' + Q.options.join('/') + '（間隔 ' + Q.gap + '）');
                } catch (e) { }
                /* 等 PREP_MS 後糖果閃現 */
                my.after(PREP_MS, flash);
            }

            /* 畫出所有圖案（只擺放一次，題目頁和答案頁位置完全相同）。reveal＝答案頁：不是要數的圖案變淡。回傳 { svg, items:[每個圖案的群組] } */
            function buildSvg(reveal) {
                var W = tray.clientWidth, Hh = tray.clientHeight;
                var svg = kit.svg('svg', { 'class': 'candy-svg', viewBox: '0 0 ' + W + ' ' + Hh }, tray);
                /* 擺放只做一次（Q.layout）：題目頁與答案頁的位置、角度、疊放順序、圖案完全相同 */
                if (!Q.layout) {
                    var list = [];
                    Q.kinds.forEach(function (c) { for (var i = 0; i < Q.counts[c]; i++) list.push(c); });
                    list = kit.shuffle(list);
                    var pos = scatter(list.length, W, Hh);
                    if (!pos) throw new Error('candy: cannot place ' + list.length + ' items in ' + W + 'x' + Hh);
                    Q.layout = list.map(function (c, i) { return { x: pos[i].x, y: pos[i].y, rot: pos[i].rot, kind: c }; });
                }
                var items = Q.layout.map(function (c) { var g = drawItem(svg, c.x, c.y, c.flip ? -c.rot : c.rot, ITEMS[c.kind], reveal && c.kind !== Q.target ? 'candy-item--dim' : ''); if (c.flip) g.firstChild.setAttribute('transform', 'scale(-1 1)'); return g; });
                return { svg: svg, items: items };
            }

            /* 答案頁的表演：要數的圖案一個一個圈起來、標上第幾個，圈完呼叫 done(所有圈圈) */
            function countUp(shown, done) {
                var order = countOrder(Q.layout, Q.target), step = countStep(order.length), rings = [], i = 0;
                var nums = kit.svg('g', {}, shown.svg);     /* 編號另外放一層，永遠在圖案上面 */
                function next() {
                    if (i >= order.length) { my.after(VERDICT_MS, function () { done(rings); }); return; }
                    var k = order[i], spot = labelSpot(Q.layout, k);
                    rings.push(kit.svg('circle', { r: R * 1.12, 'class': 'candy-ring' }, shown.items[k]));
                    var t = kit.svg('text', { x: spot.x.toFixed(1), y: spot.y.toFixed(1), 'class': 'candy-num', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, nums);
                    t.textContent = String(++i);
                    setAsk(['數一數：', inlineIcon(ITEMS[Q.target]), i + ' 條…']);
                    Sfx.play('tick');
                    my.after(step, next);
                }
                my.after(COUNT_DELAY_MS, next);
            }

            /* 閃現：顯示圖案 showMs 毫秒（倒數時間條），時間到蓋起來，進入選答案 */
            /* swim：閃現的這段時間讓金魚順著水流慢慢游。金魚畫在一張蓋在上面的畫布上（每種花色先畫好 8 格擺尾的圖，每一格只要貼圖，手機也跑得動）；
               時間到時的位置存回 Q.layout，之後揭曉、一條一條數的時候，金魚就停在玩家最後看到的位置 */
            function swim(shown, dur) {
                if (!window.Skin || kit.REDUCED) return;
                var W = tray.clientWidth, Hh = tray.clientHeight, plan = swimPlan(Q.layout, W, Hh, swimSpeed(level), dur / 1000, Math.random() < 0.5 ? 1 : -1);
                var k = kit.canvasDpr(), cv = h('canvas', { 'class': 'candy-pool' }), t0 = performance.now(), q = Q;
                cv.width = Math.round(W * k); cv.height = Math.round(Hh * k); tray.insertBefore(cv, cover);
                shown.svg.style.visibility = 'hidden';
                var ctx = cv.getContext('2d'), fish = Q.layout.map(function (c) { return { d: 0, turn: 1, ph: Math.random() * 8, tilt: c.rot * 0.35 }; });
                try { console.info('[撈金魚] 游動速度 ' + plan.speed.toFixed(1) + ' px/秒'); } catch (e) { }
                function paint(sec) {
                    var fr = plan.frames, u = Math.min(fr.length - 1.0001, Math.max(0, sec / plan.step)), a = Math.max(0, Math.floor(u)), f = u - a, b = Math.min(fr.length - 1, a + 1);
                    ctx.setTransform(k, 0, 0, k, 0, 0); ctx.clearRect(0, 0, W, Hh);
                    q.layout.forEach(function (c, i) {
                        var p = fr[a][i], p2 = fr[b][i], x = p.x + (p2.x - p.x) * f, y = p.y + (p2.y - p.y) * f, v = flowAt(x, y, W, Hh, 1), o = fish[i];
                        var dx = p2.x - p.x, dy = p2.y - p.y, want = Math.abs(dx) < 0.12 * plan.step * plan.speed ? (o.d || (i % 2 ? 1 : -1)) : (dx > 0 ? 1 : -1);
                        if (!o.d) { o.d = want; o.turn = want; } o.d = want; o.turn += (o.d - o.turn) * 0.14;                                  // 轉身：左右翻面時慢慢壓扁再張開
                        var rot = Math.max(-0.6, Math.min(0.6, Math.atan2(dy, Math.max(Math.abs(dx), 0.02)))) * 0.8 + o.tilt * Math.PI / 180;
                        ctx.save(); ctx.translate(x, y + Math.sin(sec * 2.2 + o.ph) * 1.6); ctx.scale(Math.abs(o.turn) < 0.12 ? 0.12 * o.d : o.turn, 1); ctx.rotate(rot);
                        ctx.drawImage(fishFrame(ITEMS[c.kind], Math.floor(sec * 9 + o.ph)), -FISH_W / 2, -FISH_H / 2, FISH_W, FISH_H); ctx.restore();
                        o.x = x; o.y = y; o.rot = rot;
                    });
                }
                paint(0);
                my.loop(function (now) { if (Q !== q || state !== 'show') return false; paint((now - t0) / 1000); });
                q.settle = function () { cv.remove(); q.layout.forEach(function (c, i) { var o = fish[i]; if (o.x != null) { c.x = o.x; c.y = o.y; c.rot = o.rot * 180 / Math.PI; c.flip = o.d < 0; } }); };
            }

            function flash() {
                if (state !== 'prep') return;
                state = 'show';
                tray.querySelectorAll('svg').forEach(function (s) { s.remove(); });
                var shown0 = buildSvg(false);
                cover.classList.add('candy-cover--off');
                Sfx.play('go');                         /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
                var dur = Q.showMs;
                swim(shown0, dur);
                var lp = kit.barRun(my, top.time, dur, function () { return state === 'show'; });  /* 時間橫條：由左向右增長 */
                my.after(dur, function () {
                    lp.stop();
                    state = 'ans';
                    if (Q.settle) Q.settle();
                    tray.querySelectorAll('svg').forEach(function (s) { s.remove(); });
                    cover.classList.remove('candy-cover--off');
                    cover.innerHTML = '';
                    cover.appendChild(inlineIcon(ITEMS[Q.target])); cover.appendChild(h('span', { text: '幾條？' }));
                    showOptions();
                });
            }

            /* 顯示四個選項，並開始倒數作答時限 */
            function showOptions() {
                opts.innerHTML = '';
                Q.options.forEach(function (v) {
                    var b = h('button', { 'class': 'candy-opt', text: String(v) });
                    b.addEventListener('pointerdown', function (e) { e.preventDefault(); answer(v, b); });  /* preventDefault：取消瀏覽器的預設動作（例如拖曳時的捲動、文字選取） */
                    opts.appendChild(b);
                });
                var dur = ANSWER_S * 1000;
                var lp = kit.barRun(my, top.time, dur, function () { return state === 'ans'; });  /* 時間橫條：由左向右增長 */
                Q.timer = my.after(dur, function () { if (state === 'ans') answer(null, null); });
                Q.lp = lp;
            }

            /* 作答：判定對錯，揭曉答案；答對繼續下一題，答錯或超時就結算 */
            /* 結尾表演：答對＝金魚跳出水面、水花四濺；答錯＝撈魚的紙網破了一個洞 */
            function finale(ok, item) {
                var fx = Skin.fx(), a = Skin.at(tray, 0, 0), b = Skin.at(tray, 1, 1), im = new Image(); im.src = fishUrl(item); lion(ok, b.y - 6);
                if (ok) [0.22, 0.5, 0.78].forEach(function (f, i) {
                    var x0 = a.x + (b.x - a.x) * f, y0 = b.y - 30;
                    fx.play(1100, function (x, p) { var y = y0 - Math.sin(p * Math.PI) * 230, r = Skin.lerp(-1.1, 1.1, p); if (p > 0) Skin.at0(x, x0 + (p - 0.5) * 90, y, r, 1.35, function () { x.drawImage(im, -FISH_W / 2, -FISH_H / 2, FISH_W, FISH_H); }); }, { delay: i * 220 });
                    my.after(i * 220, function () { fx.burst('drop', x0 - 45, y0, { n: 14, cs: ['#ffffff', '#bfeefa', '#7fd0e8'], s: [5, 11], v: [160, 380], ang: -Math.PI / 2, spread: 1.5, life: [0.6, 1] }); });
                });
                else fx.play(1900, function (x, p, t) { var cx = (a.x + b.x) / 2, cy = Skin.lerp(b.y + 120, (a.y + b.y) / 2 + 20, Skin.out(Skin.seg(p, 0, 0.25))); x.globalAlpha = p > 0.85 ? (1 - p) / 0.15 : 1; poi(x, cx, cy, Skin.out(Skin.seg(p, 0.3, 0.5)), t); });
            }

            function answer(v, btn) {
                if (state !== 'ans') return;
                state = 'rev';
                my.cancel(Q.timer); Q.lp.stop();
                top.time.clear();
                var ok = v === Q.answer, failLevel = level, picked = ITEMS[Q.target];
                if (btn) btn.classList.add('candy-opt--pick');  /* 先只標出你選的，對錯等數完才公布 */
                /* 成績先記下來（表演到一半按返回也不會不見） */
                if (ok) { right++; if (Reaction.setBest(ID, right, function (a, b) { return a > b; })) newRec = true; }
                level++;
                /* 揭曉：圖案再亮出來，要數的一個一個圈起來 */
                tray.querySelectorAll('svg').forEach(function (s) { s.remove(); });
                var shown = buildSvg(true);
                cover.classList.add('candy-cover--off');
                setAsk(['數一數：', inlineIcon(picked), '…']);
                countUp(shown, function (rings) {
                    [].forEach.call(opts.children, function (b) {
                        if (+b.textContent === Q.answer) b.classList.add('candy-opt--ok');
                        else if (b === btn) b.classList.add('candy-opt--bad');
                    });
                    if (window.Skin) finale(ok, picked);
                setAsk([(v == null ? '時間到！' : (ok ? '答對了！' : '答錯了…')), inlineIcon(picked), '是 ' + Q.answer + ' 條' + (ok || v == null ? '' : '（你選 ' + v + '）')]);
                    meta();
                    if (ok) { Sfx.play('ok'); kit.passCard(my, { level: failLevel, unit: '題', host: root, hold: OK_HOLD_MS }, nextQ); return; }
                    /* 答錯或超時：圈圈變紅、停一下讓玩家看清楚，再顯示結算（一次就結束，可從失敗題數前 5 題繼續） */
                    Sfx.play('bad');
                    rings.forEach(function (r) { r.classList.add('candy-ring--bad'); });
                    var back = kit.resumeFrom(failLevel);
                    kit.timedOut(v == null); my.after(kit.endWait(FAIL_HOLD_MS), function () {
                        kit.result(root, {              /* kit.result：顯示結算卡片（成績、評語、再玩一次…），並自動記最佳紀錄、送世界排行榜 */
                            score: right,        /* 世界排行榜成績（跟 setBest 存的同一個數字） */
                            num: right + ' 題', label: v == null ? '來不及了' : '數錯了', lines: ['第 ' + failLevel + ' 題沒數對：' + picked.name + '（池子裡最多的那一種）有 ' + Q.answer + ' 條'],
                            isNew: newRec, sfx: right >= 8 ? 'win' : 'fail',
                            onAgain: function () { round(1); },
                            resume: { level: back, run: function () { round(back); } }
                        });
                    });
                });
            }

            /* G.debug：測試用後門 */
            G.debug = {
                state: function () { return { level: level, right: right, state: state, Q: Q }; },
                answerRight: function () { answer(Q.answer, null); },
                answerWrong: function () { answer(-999, null); }
            };
            /* 開場等 300 毫秒再出第一題 */
            my.after(300, nextQ);
        }

        /* V1.34.0：從「個人最佳關卡 − 5」開始（沒玩過就是第 1 關），見 kit.enter（reaction_kit.js） */

        /* 圖集（emoji 圖片）載好才開始：不然閃現的時候畫面是空白的。載入失敗也照樣開始（退回文字 emoji） */
        Reaction.emojiPng.whenReady(root, function () { kit.enter(ID, round); });
    }

    /* ═══ 主題外觀（V1.73）：夜市撈金魚 ═══
       糖果換成各種花色的金魚，而且會慢慢游動（使用者要求的新難度）。 */
    var SKIN = {
        ink: 'dark', flat: true,
        bg: function (x, W, H) {
            var S = Skin, i; x.fillStyle = '#fdf6e2'; x.fillRect(0, 0, W, H); x.fillStyle = '#fcf0d3'; for (i = 0; i < W; i += 100) x.fillRect(i, 0, 50, H);
            S.side(function () {          // 攤子的木桌與紅白帆布邊：配角
                S.wood(x, 0, H - 160, W, 160, { c: '#f7e3bd', line: '#e3cda8', n: 3, seed: 5 });
                for (i = 0; i < 14; i++) { S.rr(x, i * W / 14, H - 178, W / 14, 26, 6); S.box(x, i % 2 ? '#fff6e6' : '#e4564a', 3); }
            });
        }
    };
    /* 水池（貼在盤子底下）：藍綠色的水＋池底的小石子＋水紋 */
    function pondArt(x, w, h) {
        var S = Skin, r = S.rnd(8); x.fillStyle = '#aee3ec'; x.fillRect(0, 0, w, h);
        x.strokeStyle = '#cbeff4'; x.lineWidth = 4; x.lineCap = 'round'; for (var i = 0; i < 14; i++) { var a = r() * w, b = r() * h, q = 18 + r() * 20; x.beginPath(); x.moveTo(a - q, b); x.quadraticCurveTo(a - q / 2, b - 7, a, b); x.quadraticCurveTo(a + q / 2, b + 7, a + q, b); x.stroke(); }          // 幾道淺淺的水波
    }
    /* 一條金魚：身體長約 74px、置中；f＝尾巴擺到第幾格（0～7） */
    var FISH_W = 84, FISH_H = 62, FRAMES = 8;
    function paintFish(x, item, f) {
        var S = Skin, L = item.look; x.save(); x.translate(FISH_W / 2 + 13, FISH_H / 2); x.beginPath();
        S.cast.goldfish(x, 0, 0, 1.06, { c: L.c, kind: L.kind || 0, t: f / FRAMES * S.TAU / 7 * 1000 });
        if (L.spots) { x.save(); S.ell(x, 1, 0, 21, 13.5); x.clip(); L.spots.forEach(function (q) { S.ell(x, q[0], q[1], q[2], q[3], 0.3); x.fillStyle = q[4]; x.fill(); }); x.restore(); S.circ(x, 13.8, -3.7, 4.2); x.fillStyle = '#fff'; x.fill(); S.circ(x, 14.8, -3.7, 2.7); x.fillStyle = '#1d1a1a'; x.fill(); }
        x.restore();
    }
    function fishUrl(item) { return Skin.sprite('candy-' + item.id, FISH_W, FISH_H, function (x) { paintFish(x, item, 1); }, 2); }
    /* 撈魚的紙網：hole 0～1＝紙破掉的程度（破了就露出後面、邊緣翹起來） */
    function poi(x, cx, cy, hole, t) { var S = Skin; S.at0(x, cx, cy, -0.3 + Math.sin(t / 220) * 0.04, 1, function () { S.rr(x, -9, 72, 18, 120, 8); S.box(x, '#f06a52', 5); S.circ(x, 0, 0, 74); x.lineWidth = 18; x.strokeStyle = S.INK; x.stroke(); x.lineWidth = 9; x.strokeStyle = '#f06a52'; x.stroke(); x.beginPath(); x.arc(0, 0, 66, 0, S.TAU); if (hole > 0) { for (var i = 0; i <= 14; i++) { var a = -i / 14 * S.TAU, r = hole * (i % 2 ? 46 : 30); if (i) x.lineTo(Math.cos(a) * r, Math.sin(a) * r); else x.moveTo(r, 0); } x.closePath(); } x.fillStyle = '#fffdf6'; x.fill('evenodd'); S.edge(x, 3); }); }
    var fishFrames = {};
    function fishFrame(item, f) { var k = item.id; if (!fishFrames[k]) { fishFrames[k] = []; for (var i = 0; i < FRAMES; i++) { var q = Skin.canvas(FISH_W, FISH_H, 2); paintFish(q.x, item, i); fishFrames[k].push(q.c); } } return fishFrames[k][(f % FRAMES + FRAMES) % FRAMES];          /* 先加 FRAMES 再取餘數：第一個畫面的時間偶爾會是負的一點點，直接取餘數會變成 −1、拿不到圖 */ }
    /* 吉祥物舞獅：站在水池下緣，左、中、右挑一個最不會蓋到圈圈的位置。foot＝腳底的 y */
    function lion(pass, foot) {
        if (!window.Skin || !window.Mascot) return;
        var h0 = 160; Reaction.kit.ownLion(Skin.fx(), { x: Mascot.spot(document.querySelectorAll('.candy-ring'), [420, 80, 250], foot, h0), y: foot, h: h0, moods: ['yeah'] });
    }
    /* ═══ 主題外觀結束 ═══ */

    /* 遊戲身分證 */
    var G = {
        skin: SKIN,                       // 主題外觀（背景與文字顏色；js/skin.js）
        id: ID,
        name: '幾顆糖',
        rule: '先告訴你要數哪一種金魚（那是池子裡數量最多的一種），接著水池打開一下子就蓋起來，**憑感覺從六個答案裡選出那種金魚有幾條**。金魚會**慢慢游動**、互相疊在一起，但每一條都看得到。越後面金魚越多、花色越雜、游得越快，六個答案的數字也越來越接近，第 ' + (1 + (GAP_START - GAP_MIN) * GAP_EVERY) + ' 題起只差 ' + GAP_MIN + '。答完會**一個一個圈起來數給你看**，**答錯就結束**！',
        mount: mount,
        /* 世界排行榜的成績規格 */
        score: SCORE,
        /* test 匯出純函式給 Node 自動測試 */
        test: { swimPlan: swimPlan, swimSpeed: swimSpeed, flowAt: flowAt, SWIM_SPEED: SWIM_SPEED, SWIM_MIN_VIS: SWIM_MIN_VIS, countStep: countStep, countOrder: countOrder, labelSpot: labelSpot, visibleSample: samplePoints, COUNT_STEP_MIN: COUNT_STEP_MIN, COUNT_STEP_MAX: COUNT_STEP_MAX, FAIL_HOLD_MS: FAIL_HOLD_MS, RING_BAND: RING_BAND, paramsFor: paramsFor, countFor: countFor, gapFor: gapFor, makeOptions: makeOptions, makeQuestion: makeQuestion, pickKinds: pickKinds, scatter: scatter, visibleFractions: visibleFractions, inItem: inItem, ITEMS: ITEMS, R: R, EMOJI_PX: EMOJI_PX, TILT: TILT, K_START: K_START, K_END: K_END, LEAD_START: LEAD_START, LEAD_END: LEAD_END, SHOW_START: SHOW_START, SHOW_END: SHOW_END, RAMP_LEVELS: RAMP_LEVELS, MIN_VIS: MIN_VIS, N_START: N_START, N_STEP: N_STEP, N_END: N_END, OPTION_COUNT: OPTION_COUNT, GAP_START: GAP_START, GAP_EVERY: GAP_EVERY, GAP_MIN: GAP_MIN }
    };
    /* 登記到遊戲清單 */
    Reaction.register(G);
})();
