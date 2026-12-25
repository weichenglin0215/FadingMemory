/* ═══════════════════════════════════════════════════════════════════
   reaction_dishes.js — 秒反應・洗盤子（企劃 386，依使用者的修改：完全洗淨會自動換下一個盤子；V1.65 玩家意見：盤子形狀多變、擺放位置隨意、污漬七彩、每塊污漬要刷的遍數不同）
   樣式：css/games/reaction_dishes.css（這款專屬的 class 一律以「dishes-」開頭；共用元件在 css/reaction_common.css）
   辦桌之後的洗碗。盤子一個一個送過來，上面有**七種顏色**（紅橙黃綠藍靛紫）的污漬。**手指在污漬上來回（畫圈）刷，污漬就慢慢淡掉**；
   **整個盤子的污漬都洗掉了，會自動換下一個盤子**（不用按按鈕）。限時 30 秒，成績＝洗了幾個盤子（越多越好）。
   ───────────────────────────────────────────────────────────────────
   · 盤子的樣子（V1.65）：每個盤子隨機是**圓盤、橢圓盤、方盤、長方盤**（SHAPES），隨機轉一個角度，在舞台上的位置也每次不一樣（placePlate）。
     盤緣的輪廓用「超橢圓」|x/a|ⁿ + |y/b|ⁿ = 1 畫（n＝2 是橢圓、n＝6 是圓角的方形），污漬與花紋都照這個輪廓排。
   · 污漬 vs 花紋：盤子上除了污漬，還有**洗不掉的花紋**。越後面花紋越多、顏色越像污漬（從淡灰藍的青花紋，變成跟污漬一樣的七彩顏色），刷花紋只是浪費時間。
     分辨方法：**污漬是軟軟的、形狀不規則的一塊一塊；花紋是清楚的規則圖案（花瓣、點、短弧），沿著盤緣排整齊**。
   · 污漬的顏色（V1.65）：每塊污漬各有一個顏色（hue，0～6＝紅橙黃綠藍靛紫），同一個盤子盡量不重複。
   · 刷的方式（scrub）：手指在畫面上移動，每移動一小段（長度 len），在手指半徑 BRUSH_R 之內的每一塊污漬，剩餘的「髒度」v（1 → 0）就減少 len ÷ need
     （need＝刷掉這塊污漬需要的移動距離，px）。所以來回刷、畫圈刷都可以，刷得越快越有效率。所有污漬的 v ≤ CLEAN_EPS 就算洗乾淨。
   · 每塊污漬要刷的遍數不同（V1.65）：每塊污漬隨機要刷 TIMES＝1～3 遍，need ＝ 該關的基本距離 × 遍數 ÷ 平均遍數（所以整個盤子平均需要的距離不變）；
     遍數越多、污漬的顏色越深（spotAlpha），看得出哪塊最頑固。
   · 難度（線性，依「已經洗了幾個盤子」，到 RAMP_LEVELS 個到頂）：污漬數 2 → 6 塊、每塊的大小 52 → 26 px、每塊要刷的距離 300 → 900 px、
     污漬的濃度（看得清楚的程度）1 → 0.5、花紋數 3 → 10 個、花紋和污漬的顏色相似度 0 → 3（淡灰藍 → 淡七彩 → 中七彩 → 跟污漬一樣的七彩）。
   · 揭曉（時間到）：目前的盤子放大，沒洗掉的污漬用紅圈圈起來，寫出「洗了 N 個盤子」。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    /* 新手導讀：整個檔案包在 (function () { ... })(); 裡（叫「立即執行函式」），裡面的變數都是這個檔案私有的，不會跟別的遊戲檔案的同名變數打架。
       檔案由上往下大致分成：① 參數區（標題寫著可以自己調整的參數：難度、秒數、文字大多在這）；② 純函式（只做計算、不碰畫面：出題、判斷對錯，單元測試直接測它們）；③ 畫面（mount 是進場、setup 是每一關開始時呼叫，負責把畫面建出來並處理點擊）。
       最後的 Reaction.register(G) 把這款遊戲「登記」給選單（沒有這行，選單就看不到它）。'use strict' 是嚴格模式：打錯變數名稱會直接報錯，而不是默默建立新變數。
       這款遊戲的代號是 'dishes'：選單、成績、存檔都靠它；樣式在 css/games/reaction_dishes.css，裡面的 class 名稱一律以 dishes- 開頭。 */
    'use strict';

    var ID = 'dishes';                                  /* 這款遊戲的代號：選單、成績、存檔、CSS class 前綴都用它 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 個', label: '洗了', min: 1, max: 300 };  /* 成績規格：better（max＝越大越好、min＝越小越好）、decimals 小數位數、format 顯示格式、label 名稱、min／max 合理範圍（超出範圍的成績不會送排行榜） */
    var h = UI.h, kit = Reaction.kit;                   /* h：建立網頁元素的小工具；kit：闖關遊戲共用的工具箱 */

    /* ═══ 可以自己調的參數 ═══ */
    var RAMP_LEVELS = 24;                       /* 洗了幾個盤子之後難度到頂 */
    var SPOTS = [2, 6];                         /* 污漬塊數：第 0 個盤子 → 到頂（四捨五入） */
    var SPOT_R = [52, 26];                      /* 每塊污漬的半徑（px，盤子畫在 300×300 的座標裡）：第 0 個 → 到頂 */
    var NEED = [300, 900];                      /* 刷掉一塊污漬要在上面移動多遠（px，盤子座標的單位）：第 0 個 → 到頂 */
    var VIS = [1, 0.5];                         /* 污漬的濃度（不透明度的上限）：第 0 個 → 到頂（越淡越難看見） */
    var PATS = [3, 10];                         /* 花紋的數量（沿著盤緣排的花瓣／點）：第 0 個 → 到頂（四捨五入） */
    var SIM_MAX = 3;                            /* 花紋顏色相似度的最大級數：0＝淡灰藍的青花紋、1＝很淡的七彩、2＝中等的七彩、3＝跟污漬一樣的七彩 */
    var TIMES = [1, 3];                         /* 每塊污漬要刷幾遍（整數，隨機）：最少、最多。need ＝ 基本距離 × 遍數 ÷ 平均遍數 */
    var HUES = 7;                               /* 污漬的顏色數（紅橙黃綠藍靛紫）；顏色在 css/theme.css 的 --dsh-rb0～6 */
    var SHAPES = {                              /* 盤子的形狀：a、b＝半長軸／半短軸（盤子座標 px），n＝「方」的程度（2＝橢圓、6＝圓角的方形） */
        circle:  { name: '圓盤',   a: 140, b: 140, n: 2 },
        ellipse: { name: '橢圓盤', a: 140, b: 96,  n: 2 },
        square:  { name: '方盤',   a: 118, b: 118, n: 6 },
        rect:    { name: '長方盤', a: 140, b: 92,  n: 6 }
    };
    var SHAPE_KINDS = ['circle', 'ellipse', 'square', 'rect'];   /* 每個盤子隨機挑一種 */
    var OUT_PTS = 120;                          /* 盤緣輪廓用幾個點畫（折線，夠密就看起來是曲線） */
    var RIM_INSET = 20;                         /* 花紋排在離盤緣往內這麼遠的地方（盤子座標 px） */
    var PX = 330 / 300;                         /* 盤子座標 → 螢幕 px 的倍率（盤子的 SVG 330px 對應 300 個單位） */
    var TOP_PAD = 34, BOTTOM_PAD = 56;          /* 舞台上方留給提示文字、下方留給說明文字的高度（盤子擺放時避開） */
    var TIME_S = 30;                            /* 全部的限時（秒） */
    var BRUSH_R = 26;                           /* 刷子的半徑（盤子座標，px） */
    var CLEAN_EPS = 0.03;                       /* 污漬剩下的髒度低於這個就算洗掉 */
    var PLATE_R = 140;                          /* 圓盤的半徑（盤子座標） */
    var EDGE_PAD = 14;                          /* 污漬離盤子邊緣至少這麼遠（盤子座標） */
    var MIN_GAP = 4;                            /* 兩塊污漬之間至少隔這麼遠（邊與邊，盤子座標） */
    var NEXT_MS = 260;                          /* 洗乾淨之後多久換下一個盤子 */
    var SOLVE_CAP = 6;                          /* 驗證用：api.solve 最多幫忙洗幾個盤子 */
    var MAX_LEVEL = 90;                             /* 最後一關：過了第 90 關就算全破（也是成績的上限） */

    /* ═══ 純函式（也給 Node 測試用）═══ */
    function prog(n) { return Math.min(1, Math.max(0, n / RAMP_LEVELS)); }
    function lerp(pair, n) { return pair[0] + (pair[1] - pair[0]) * prog(n); }
    function spotsFor(n) { return Math.round(lerp(SPOTS, n)); }  /* Math.round：四捨五入成整數 */
    function spotRFor(n) { return Math.round(lerp(SPOT_R, n) * 10) / 10; }
    function needFor(n) { return Math.round(lerp(NEED, n)); }
    function visFor(n) { return Math.round(lerp(VIS, n) * 1000) / 1000; }
    function patsFor(n) { return Math.round(lerp(PATS, n)); }
    function simFor(n) { return Math.min(SIM_MAX, Math.floor(prog(n) * (SIM_MAX + 1) * 0.999)); }  /* Math.floor：無條件捨去成整數 */
    /* ── 盤子的輪廓（超橢圓）──
       |x/a|ⁿ + |y/b|ⁿ = 1，再轉 rot 度。sh＝{ a, b, n, rot }；M＝取幾個點；inset＝往內縮多少（a、b 各減去它）。回傳 [{ x, y }]（盤子座標，盤心是原點） */
    function outlinePts(sh, M, inset) {
        var a = sh.a - (inset || 0), b = sh.b - (inset || 0), rot = (sh.rot || 0) * Math.PI / 180, cr = Math.cos(rot), sr = Math.sin(rot), out = [];
        for (var i = 0; i < M; i++) {
            var t = i / M * 2 * Math.PI, c = Math.cos(t), s = Math.sin(t);
            var x = a * (c < 0 ? -1 : 1) * Math.pow(Math.abs(c), 2 / sh.n), y = b * (s < 0 ? -1 : 1) * Math.pow(Math.abs(s), 2 / sh.n);  /* Math.pow：次方；Math.abs：取絕對值 */
            out.push({ x: Math.round((x * cr - y * sr) * 10) / 10, y: Math.round((x * sr + y * cr) * 10) / 10 });
        }
        return out;
    }
    /* 點 (x, y) 到折線 pts（封閉）的最短距離 */
    function distToPoly(pts, x, y) {
        var best = 1e9;
        for (var i = 0; i < pts.length; i++) {
            var A = pts[i], B = pts[(i + 1) % pts.length], dx = B.x - A.x, dy = B.y - A.y, L = dx * dx + dy * dy;
            var t = L > 0 ? Math.max(0, Math.min(1, ((x - A.x) * dx + (y - A.y) * dy) / L)) : 0;
            best = Math.min(best, Math.hypot(x - (A.x + t * dx), y - (A.y + t * dy)));
        }
        return best;
    }
    /* 點 (x, y) 在盤子裡面離盤緣多遠（在盤子外面是負的） */
    function insideDist(plate, x, y) {
        var sh = plate.shape, rot = (sh.rot || 0) * Math.PI / 180, u = x * Math.cos(rot) + y * Math.sin(rot), v = -x * Math.sin(rot) + y * Math.cos(rot);
        var d = distToPoly(plate.outline, x, y);
        return Math.pow(Math.abs(u) / sh.a, sh.n) + Math.pow(Math.abs(v) / sh.b, sh.n) <= 1 ? d : -d;
    }
    /* 這塊污漬現在畫多濃：盤子的濃度 × 頑固程度（要刷的遍數越多越深：最少遍 60%、最多遍 100%）× 剩下的髒度 v */
    function spotAlpha(plate, s) {
        var tough = 0.6 + 0.4 * (s.times - TIMES[0]) / Math.max(1, TIMES[1] - TIMES[0]);
        return Math.round(plate.vis * tough * s.v * 1000) / 1000;
    }
    /* 做一個盤子：{ n, vis, sim, shape, outline, rb, spots（[{ x, y, r, need, times, hue, v, blob }]，座標以盤心為原點）, pats（[{ kind, x, y, rot, size, hue }]）}
       kind＝盤子的形狀（沒給就隨機）。污漬在盤子裡面（離盤緣至少 EDGE_PAD）、彼此不重疊（至少隔 MIN_GAP）；花紋沿著盤緣往內 RIM_INSET 排成一圈 */
    function makePlate(n, rand, kind) {
        rand = rand || Math.random;                     /* 沒有傳亂數函式就用 Math.random（測試時可以傳固定的亂數，結果才能重現） */
        kind = kind || kit.pick(SHAPE_KINDS, rand);
        var sh0 = SHAPES[kind], shape = { kind: kind, a: sh0.a, b: sh0.b, n: sh0.n, rot: kind === 'circle' ? 0 : Math.floor(rand() * 180) };   /* 圓盤不用轉，其他隨機轉 0～179 度 */
        var outline = outlinePts(shape, OUT_PTS, 0), rb = Math.round(Math.max.apply(null, outline.map(function (p) { return Math.hypot(p.x, p.y); })) * 10) / 10;  /* rb＝盤子最遠的地方離盤心多遠 */
        var plate = { n: n, vis: visFor(n), sim: simFor(n), shape: shape, outline: outline, rb: rb, spots: [], pats: [] };
        var k = spotsFor(n), r = spotRFor(n), spots = [];
        /* 污漬的顏色：把 7 種顏色洗牌，一塊一塊發下去（同一個盤子不會重複，超過 7 塊才重複） */
        var hues = []; for (var hi = 0; hi < HUES; hi++) hues.push(hi);
        for (var sh = hues.length - 1; sh > 0; sh--) { var sj = Math.floor(rand() * (sh + 1)), tmp = hues[sh]; hues[sh] = hues[sj]; hues[sj] = tmp; }
        /* 放污漬：「最佳候選」法——每塊污漬抽 40 個候選位置（在盤子裡面），挑「離已經放好的污漬最遠」的那個（污漬就會分散開）；
           放不下（盤子太擠）就把所有污漬縮小 6%（最多縮到 55%）重放，保證塊數一定夠 */
        for (var shrink = 1; shrink >= 0.5 && spots.length < k; shrink -= 0.06) {
            spots = [];
            for (var i = 0; i < k; i++) {
                var best = null, bestGap = -1e9, valid = 0;
                for (var c = 0; c < 400 && valid < 40; c++) {
                    var rr = r * shrink * kit.randFloat(0.85, 1.05, rand), x = (rand() * 2 - 1) * rb, y = (rand() * 2 - 1) * rb, gap = 1e9;  /* kit.randFloat(最小, 最大, rand)：隨機小數 */
                    if (insideDist(plate, x, y) < rr + EDGE_PAD) continue;      /* 不在盤子裡面（或太靠近盤緣）：這個候選作廢 */
                    valid++;
                    for (var j = 0; j < spots.length; j++) gap = Math.min(gap, Math.hypot(x - spots[j].x, y - spots[j].y) - rr - spots[j].r);
                    if (gap >= MIN_GAP + 0.3 && gap > bestGap) { bestGap = gap; best = { x: x, y: y, rr: rr }; }
                }
                if (!best) break;
                var blob = []; for (var bb = 0; bb < 3; bb++) { var ba = rand() * 6.283, bd = best.rr * 0.4 * rand(); blob.push([Math.round(bd * Math.cos(ba) * 10) / 10, Math.round(bd * Math.sin(ba) * 10) / 10, Math.round(best.rr * kit.randFloat(0.55, 0.85, rand) * 10) / 10]); }
                var times = TIMES[0] + Math.floor(rand() * (TIMES[1] - TIMES[0] + 1));   /* 這塊污漬要刷幾遍 */
                spots.push({ x: Math.round(best.x * 10) / 10, y: Math.round(best.y * 10) / 10, r: Math.round(best.rr * 10) / 10, need: Math.round(needFor(n) * times / ((TIMES[0] + TIMES[1]) / 2)), times: times, hue: hues[i % HUES], v: 1, blob: blob });
            }
        }
        plate.spots = spots;
        /* 花紋：沿著往內縮 RIM_INSET 的輪廓，依「走過的路程」平均分布（方盤的直邊與角落才不會擠在一起） */
        var np = patsFor(n), ring = outlinePts(shape, 240, RIM_INSET), cum = [0], pats = [], kinds = ['petal', 'dot', 'arc'], q;
        for (q = 0; q < ring.length; q++) { var A = ring[q], B = ring[(q + 1) % ring.length]; cum.push(cum[q] + Math.hypot(B.x - A.x, B.y - A.y)); }
        var total = cum[cum.length - 1];
        for (var pj = 0; pj < np; pj++) {
            var want = (pj + rand() * 0.2) / np * total, idx = 0;
            while (idx < ring.length - 1 && cum[idx + 1] < want) idx++;
            var P = ring[idx], Q = ring[(idx + 1) % ring.length], seg = cum[idx + 1] - cum[idx], f = seg > 0 ? (want - cum[idx]) / seg : 0;
            var px = P.x + (Q.x - P.x) * f, py = P.y + (Q.y - P.y) * f;
            pats.push({ kind: kinds[pj % 3], x: Math.round(px * 10) / 10, y: Math.round(py * 10) / 10, rot: Math.round(Math.atan2(py, px) * 180 / Math.PI + 90), size: 9 + (pj % 3) * 2, hue: Math.floor(rand() * HUES) });
        }
        /* V1.68 玩家意見：盤心那朵大花（像海星）拿掉了——常被當成怎麼刷都刷不掉的污垢 */
        plate.pats = pats;
        return plate;
    }
    /* 盤子在舞台上擺哪裡：回傳盤心的螢幕位置 { cx, cy }（舞台 W×H 的座標）。上面留 TOP_PAD、下面留 BOTTOM_PAD，盤子（連同結算時放大 10%）不會超出舞台 */
    function placePlate(plate, W, H, rand) {
        rand = rand || Math.random;
        var R = plate.rb * PX, m = R * 0.1 + 8, x0 = R + m, x1 = W - R - m, y0 = TOP_PAD + R + m, y1 = H - BOTTOM_PAD - R - m;
        return { cx: Math.round(x1 > x0 ? x0 + rand() * (x1 - x0) : W / 2), cy: Math.round(y1 > y0 ? y0 + rand() * (y1 - y0) : (TOP_PAD + H - BOTTOM_PAD) / 2) };
    }
    /* 刷：手指在盤子座標 (x, y)、剛移動了 len（px）：半徑 BRUSH_R 之內的每塊污漬，v 減少 len ÷ need；回傳這一刷之後「這個盤子洗乾淨了沒」 */
    function scrub(plate, x, y, len) {
        var clean = true;
        plate.spots.forEach(function (s) {              /* forEach：對陣列的每個元素各做一次 */
            if (s.v > CLEAN_EPS && Math.hypot(x - s.x, y - s.y) <= s.r + BRUSH_R) s.v = Math.max(0, s.v - len / s.need);
            if (s.v > CLEAN_EPS) clean = false;
        });
        return clean;
    }
    function isClean(plate) { return plate.spots.every(function (s) { return s.v <= CLEAN_EPS; }); }  /* every：陣列裡「每一個」元素都符合條件才回傳 true */
    function remaining(plate) { return plate.spots.filter(function (s) { return s.v > CLEAN_EPS; }); }  /* filter：留下符合條件的元素，回傳新陣列 */
    /* 刷乾淨一個盤子至少要移動多遠（px）：每塊污漬的 need 總和（刷子可以同時刷到相鄰的污漬，所以實際可能更少） */
    function totalNeed(plate) { return plate.spots.reduce(function (s, p) { return s + p.need; }, 0); }  /* reduce：把陣列的元素一個一個累積成一個值（例如加總） */
    /* 結算畫面的評語：依成績回傳一句話 */
    function rating(n) {
        if (n >= 20) return '洗碗達人！';
        if (n >= 12) return '手腳俐落！';
        if (n >= 6) return '不錯喔！';
        if (n >= 2) return '再接再厲！';
        return '只刷污漬，不刷花紋！';
    }

    /* mount：選單按下這款遊戲時會呼叫它。把「闖關」的流程（第幾關、過關、失敗、結算、最佳紀錄）交給共用骨架 kit.run，我們只提供 setup（每一關怎麼畫）、rating（評語）等小零件。 */
    function mount(root, ctx) {
        kit.run(root, ctx, {
            id: ID, G: G, maxLevel: MAX_LEVEL, goodAt: 8, stageClass: 'dishes-stage', resume: false,
            head: function () { return '洗盤子'; },
            info: function (S) { return '洗了 ' + S.score + ' 個'; },
            scoreOf: function (S) { return S.score; },
            numText: function (v) { return v + ' 個'; },
            rating: rating,
            lines: function (S) { return ['一共洗了 ' + S.score + ' 個盤子']; },
            setup: setup
        });
    }

    /* 輪廓點 → SVG 路徑字串 */
    function pathOf(pts) { return 'M' + pts.map(function (p) { return p.x + ',' + p.y; }).join(' L') + ' Z'; }  /* map：把陣列的每個元素轉換成別的東西；join：用指定的字串把陣列接成一串 */
    /* 畫一個盤子（SVG，viewBox 300×300，盤心在 150,150）：盤子本體（照 plate.shape 的輪廓）、花紋、污漬；回傳每塊污漬的 SVG 群組 */
    function drawPlate(parent, plate) {
        var svg = kit.svg('svg', { 'class': 'dishes-svg', viewBox: '0 0 300 300', width: 330, height: 330 }, parent);  /* kit.svg(標籤, 屬性, 父元素)：建立 SVG 向量圖形元素（形狀、線條…），畫圖用，放大縮小不會糊 */
        var g = kit.svg('g', { transform: 'translate(150,150)' }, svg);
        kit.svg('path', { 'class': 'dishes-plate', d: pathOf(plate.outline) }, g);
        kit.svg('path', { 'class': 'dishes-rim', d: pathOf(outlinePts(plate.shape, OUT_PTS, 18)) }, g);
        plate.pats.forEach(function (p) {
            var pg = kit.svg('g', { 'class': 'dishes-pat dishes-pat' + plate.sim + (plate.sim > 0 ? ' dishes-hue' + p.hue : ''), transform: 'translate(' + p.x + ',' + p.y + ') rotate(' + p.rot + ')' }, g);
            if (p.kind === 'petal') kit.svg('ellipse', { cx: 0, cy: 0, rx: p.size * 0.55, ry: p.size }, pg);
            else if (p.kind === 'dot') kit.svg('circle', { cx: 0, cy: 0, r: p.size * 0.6 }, pg);
            else if (p.kind === 'arc') kit.svg('path', { 'class': 'dishes-pat__stroke', d: 'M-' + p.size + ',2 Q0,-' + p.size + ' ' + p.size + ',2' }, pg);
            else { for (var k = 0; k < 5; k++) kit.svg('ellipse', { cx: 0, cy: -p.size * 0.62, rx: p.size * 0.38, ry: p.size * 0.62, transform: 'rotate(' + (k * 72) + ')' }, pg); kit.svg('circle', { cx: 0, cy: 0, r: p.size * 0.22 }, pg); }
        });
        var spotG = plate.spots.map(function (s) {      /* map：把陣列的每個元素轉換成別的東西，回傳新陣列 */
            var sg = kit.svg('g', { 'class': 'dishes-spot dishes-hue' + s.hue, transform: 'translate(' + s.x + ',' + s.y + ')', opacity: spotAlpha(plate, s) }, g);
            s.blob.forEach(function (b) { kit.svg('circle', { cx: b[0], cy: b[1], r: b[2] }, sg); });
            kit.svg('circle', { cx: 0, cy: 0, r: s.r * 0.7 }, sg);
            return sg;
        });
        return { svg: svg, g: g, spots: spotG };
    }

    /* setup(api)：每一關開始時呼叫一次，負責出題並把這一關的畫面建出來。api 是共用骨架給的工具：api.stage（這一關的畫面容器）、api.level（第幾關）、
       api.after（延遲執行，換關後自動作廢）、api.timer（倒數計時）、api.pass／api.fail（過關／失敗）。 */
    function setup(api) {
        var stage = api.stage, S = api.S;
        var W = stage.clientWidth || 472, H = stage.clientHeight || 640;
        var count = 0, plate = null, view = null, phase = 'play', last = null, bubbles = 0;
        api.info = { get count() { return count; }, get plate() { return plate; }, get phase() { return phase; } };
        var sponge = null, foamT = 0;                                      // 海綿（跟著手指走）、上次冒泡泡的時間
        if (window.Skin) { sponge = h('img', { 'class': 'dishes-sponge', alt: '' }); sponge.src = Skin.sprite('dishes-sponge', 78, 54, spongeArt, 3); }
        function moveSponge(e) { if (!sponge) return; var r = field.getBoundingClientRect(), k = field.clientWidth / r.width; sponge.style.transform = 'translate(' + ((e.clientX - r.left) * k - 39).toFixed(1) + 'px,' + ((e.clientY - r.top) * k - 27).toFixed(1) + 'px)'; sponge.classList.add('dishes-sponge--on'); }
        S.score = 0; api.setInfo('洗了 0 個');
        console.log('[洗盤子] 開始：限時 ' + TIME_S + ' 秒；第 0 個盤子 ' + spotsFor(0) + ' 塊污漬 → 到頂 ' + spotsFor(RAMP_LEVELS) + ' 塊');  /* 在瀏覽器主控台（按 F12）印出這一關的出題內容，方便除錯與驗證 */

        var field = h('div', { 'class': 'dishes-field' });
        stage.appendChild(field);                       /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
        if (sponge) field.appendChild(sponge);
        var tip = h('div', { 'class': 'qz-note dishes-tip', text: '用手指在污漬上來回刷，花紋刷不掉' });
        field.appendChild(tip);
        var holder = h('div', { 'class': 'dishes-holder' }); field.appendChild(holder);   /* 盤子的位置每個盤子不一樣，在 newPlate 裡設 */
        var info = h('div', { 'class': 'qz-note dishes-info', text: '' }); info.style.top = (H - BOTTOM_PAD + 10) + 'px'; field.appendChild(info);
        /* 盤子座標 ↔ 螢幕座標：盤子的 SVG 330px 對應 300 個單位 */
        var SC = PX;
        function toPlate(e) { var r = holder.getBoundingClientRect(), sx = r.width / 300; return { x: (e.clientX - r.left) / sx - 150, y: (e.clientY - r.top) / sx - 150 }; }  /* getBoundingClientRect：取得元素在螢幕上的位置與大小（算點擊位置、版面用） */
        function newPlate(first) {
            plate = makePlate(count, api.rand); holder.innerHTML = '';  /* innerHTML = ''：把元素裡面的東西全部清掉 */
            var pos = placePlate(plate, W, H, api.rand); holder.style.cssText = 'left:' + (pos.cx - 165) + 'px;top:' + (pos.cy - 165) + 'px;';   /* 盤子每次擺在不同的位置（盤心 pos.cx, pos.cy；holder 是 330×330） */
            view = drawPlate(holder, plate);
            view.svg.classList.add('dishes-svg--in'); api.after(20, function () { view.svg.classList.remove('dishes-svg--in'); });  /* api.after(毫秒, 函式)：過幾毫秒再執行；這一關結束後會自動作廢（不會跑到下一關去） */
            console.log('[洗盤子] 第 ' + (count + 1) + ' 個：' + SHAPES[plate.shape.kind].name + '（轉 ' + plate.shape.rot + '°）、污漬 ' + plate.spots.length + ' 塊（半徑約 ' + spotRFor(count) + '、基本要刷 ' + needFor(count) + ' px，各塊 ' + plate.spots.map(function (sp) { return sp.times + ' 遍'; }).join('／') + '）、花紋 ' + plate.pats.length + '、花紋顏色級數 ' + plate.sim + '、濃度 ' + plate.vis);
            if (first && kit.once('dishes.hint')) { var sp = plate.spots[0]; kit.hintOn(stage, null, { mode: 'drag', x: holder.offsetLeft + (150 + sp.x - 40) * SC, y: holder.offsetTop + (150 + sp.y) * SC, dx: 80 * SC, dy: 0, delay: 700, text: '在污漬上來回刷' }); }  /* 操作提示（手指圖示指出該點哪裡）：玩家第一次按下就消失 */
        }
        newPlate(true);
        /* 開場示範：海綿滑進來，在第一塊污漬上來回刷幾下、冒出泡泡 */
        if (window.Skin) Skin.intro(api.my, 'dishes', 350, function (fx) {
            var s0 = plate.spots[0], o = Skin.sv(view.svg), cx = o.x + (150 + s0.x) * o.k, cy = o.y + (150 + s0.y) * o.k, im = new Image(), t0 = 0; im.src = Skin.sprite('dishes-sponge', 78, 54, spongeArt, 3);
            fx.play(2100, function (x, p, t) { if (down || count) return false; var inn = Skin.out(Skin.seg(p, 0, 0.25)), out = Skin.seg(p, 0.85, 1), sx = Skin.lerp(540, cx, inn) + Math.sin(Skin.seg(p, 0.25, 0.85) * Math.PI * 6) * 44, sy = Skin.lerp(cy + 160, cy, inn); x.globalAlpha = 1 - out; x.drawImage(im, sx - 39, sy - 27, 78, 54); if (p > 0.25 && p < 0.85 && t - t0 > 90) { t0 = t; fx.burst('bubble', sx, sy, { n: 2, cs: ['#ffffff'], s: [8, 18], v: [20, 90], g: -60, life: [0.5, 1] }); } });
        });
        function paintSpots() { plate.spots.forEach(function (s, i) { view.spots[i].setAttribute('opacity', spotAlpha(plate, s).toFixed(3)); }); }  /* setAttribute：設定元素的 HTML 屬性（例如 aria-label、data-xxx） */
        /* 手指：按住移動就是在刷；每個移動事件算移動的距離（盤子座標），套用 scrub */
        var down = null;
        field.addEventListener('pointerdown', function (e) {  /* 指標事件（pointer）：手指與滑鼠通用，分成按下、移動、放開三種 */
            if (phase !== 'play' || api.over || down) return;
            e.preventDefault(); try { field.setPointerCapture(e.pointerId); } catch (err) { }  /* preventDefault：取消瀏覽器的預設動作（例如拖曳時的捲動、文字選取） */
            down = { id: e.pointerId }; last = toPlate(e); moveSponge(e);
        });
        field.addEventListener('pointermove', function (e) {
            if (down && e.pointerId === down.id) moveSponge(e);
            if (!down || e.pointerId !== down.id || phase !== 'play') return;
            var p = toPlate(e), len = Math.hypot(p.x - last.x, p.y - last.y); last = p;
            if (len <= 0 || Math.hypot(p.x, p.y) > plate.rb + 20) return;
            var onDirt = plate.spots.some(function (s) { return s.v > CLEAN_EPS && Math.hypot(p.x - s.x, p.y - s.y) <= s.r + BRUSH_R; });  /* some：陣列裡「只要有一個」元素符合條件就回傳 true */
            if (len > 3 && bubbles < 14) bubble(e, onDirt);
            if (window.Skin && onDirt && e.timeStamp - foamT > 110) { foamT = e.timeStamp; var fr = Skin.at(field), fk = field.getBoundingClientRect(), fs = field.clientWidth / fk.width; Skin.fx().burst('bubble', fr.x + (e.clientX - fk.left) * fs, fr.y + (e.clientY - fk.top) * fs, { n: 2, cs: ['#ffffff'], s: [9, 20], v: [30, 120], ang: -Math.PI / 2, spread: 2, g: -40, life: [0.5, 1] }); }          // 刷到污漬才冒大泡泡
            var clean = scrub(plate, p.x, p.y, len); paintSpots();
            if (clean) washed();
        });
        function up(e) { if (down && e.pointerId === down.id) { down = null; last = null; if (sponge) sponge.classList.remove('dishes-sponge--on'); } }
        field.addEventListener('pointerup', up); field.addEventListener('pointercancel', up);
        /* 泡泡（裝飾）：刷的地方冒幾個泡泡 */
        function bubble(e, onDirt) {
            var r = field.getBoundingClientRect(), b = h('div', { 'class': 'dishes-bubble' + (onDirt ? ' dishes-bubble--dirt' : '') }); bubbles++;
            b.style.cssText = 'left:' + (e.clientX - r.left - 8 + (Math.random() - 0.5) * 24).toFixed(0) + 'px;top:' + (e.clientY - r.top - 8 + (Math.random() - 0.5) * 24).toFixed(0) + 'px;';
            field.appendChild(b); api.after(520, function () { bubbles--; if (b.parentNode) b.parentNode.removeChild(b); });
        }
        /* 洗乾淨了：自動換下一個盤子 */
        function washed() {
            if (phase !== 'play') return; phase = 'next';
            if (window.Skin) {                                            // 洗乾淨：盤子中央閃一下十字星光，四周灑亮片
                var o = Skin.sv(view.svg), cx = o.x + 150 * o.k, cy = o.y + 150 * o.k, fx = Skin.fx();
                fx.burst('spark', cx, cy, { n: 16, cs: ['#ffffff', '#d7f4ff', '#ffe680'], s: [10, 20], v: [120, 380], g: 40, life: [0.4, 0.9] });
                fx.play(520, function (x, p) { var a = Math.sin(p * Math.PI); x.globalAlpha = a; x.fillStyle = '#ffffff'; Skin.star(x, cx - 46, cy - 52, 54 * a, 4, 0.12, p * 0.8); x.fill(); Skin.star(x, cx + 58, cy + 38, 34 * a, 4, 0.12, -p); x.fill(); });
            }
            count++; S.score = count; api.setInfo('洗了 ' + count + ' 個'); Sfx.play('ok'); info.textContent = '乾淨了！下一個～'; view.svg.classList.add('dishes-svg--out');  /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
            api.after(NEXT_MS, function () { if (api.over) return; info.textContent = ''; newPlate(false); phase = 'play'; });  /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
        }
        /* 全部的限時：時間到就結束，把目前盤子沒洗掉的污漬圈起來 */
        api.timer(TIME_S * 1000, function () { timeUp(); });  /* 開始倒數（畫面上方的時間條）：時間到就呼叫後面那個函式 */
        /* 時間到：算失敗（api.fail），通常會把正確答案亮出來 */
        function timeUp() {
            if (phase === 'end' || api.over) return;
            var rem = phase === 'play' ? remaining(plate) : [];
            phase = 'end';
            if (sponge) sponge.classList.remove('dishes-sponge--on');
            if (window.Skin) {                                            // 結尾：洗好的盤子一個個疊起來，吉祥物舞獅在旁邊慶祝（一個都沒洗就哭）
                var fx = Skin.fx(), base = fx.H - 74, n = Math.min(9, count), left = holder.offsetLeft + 165 > W / 2, sxp = left ? 72 : fx.W - 72, px = left ? 168 : fx.W - 168;
                fx.play(3700, function (x, p) { var i; x.globalAlpha = p > 0.94 ? (1 - p) / 0.06 : 1; for (i = 0; i < n; i++) { var q = Skin.seg(p, 0.04 + i * 0.05, 0.11 + i * 0.05); if (q > 0) sidePlate(x, sxp + (i % 2 ? 2 : -2), base - i * 11 - (1 - Skin.out(q)) * 160, ['#3f76b8', '#e0735a', '#4f9d69'][i % 3]); } });
                lion(n, px);
                if (n) fx.rain('bubble', { n: 26, cs: ['#ffffff'], s: [12, 28] });
            }
            if (rem.length) rem.forEach(function (s) { var c = kit.svg('circle', { 'class': 'dishes-ring', cx: s.x, cy: s.y, r: s.r + 8 }, view.g); void c; });
            var why = '時間到！一共洗了 ' + count + ' 個盤子' + (rem.length ? '；這個盤子還有 ' + rem.length + ' 塊污漬沒洗掉（紅圈）' : '');
            info.textContent = why; info.classList.add('dishes-info--end'); down = null; holder.classList.add('dishes-holder--big');  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
            kit.flash(stage, count >= 1, api.my);       /* kit.flash(舞台, 對或錯, 計時器)：畫面閃一下綠光（答對）或紅光（答錯） */
            api.fail({ delay: 3800, lines: [why] });    /* api.fail({ delay, lines })：宣告「失敗」，delay 毫秒後進結算畫面，lines 是結算要多寫的說明行 */
        }
        /* 驗證用：直接把目前盤子的污漬全刷掉（solve；最多 SOLVE_CAP 個盤子）；wrong＝馬上時間到；可以重複呼叫 */
        api.solve = function () { if (phase !== 'play' || count >= SOLVE_CAP) return; plate.spots.forEach(function (s) { scrub(plate, s.x, s.y, s.need * 2); }); paintSpots(); if (isClean(plate)) washed(); };
        api.wrong = function () { timeUp(); };
    }

    /* ═══ 主題外觀（V1.73）：泡泡水槽 ═══ 不鏽鋼水槽、青花瓷盤、海綿跟著手指走、洗乾淨會閃亮亮。 */
    var SKIN = {
        ink: 'dark', flat: true,
        bg: function (x, W, H) {
            var S = Skin, r = S.rnd(5), i; S.tiles(x, 0, 0, W, H, '#eaf6f7', 62, '#dcecee');
            S.side(function () {          // 水槽、排水孔、角落的泡沫都是配角（水槽上緣在說明文字下面，線才不會壓到字）
                S.rr(x, 6, 120, W - 12, H - 126, 34); S.box(x, '#c3d6df', 6);
                S.circ(x, W / 2, H * 0.55, 42); S.box(x, '#dbe5ea', 5); x.fillStyle = S.INK; for (i = 0; i < 10; i++) { S.circ(x, W / 2 + Math.cos(i * 0.628) * 24, H * 0.55 + Math.sin(i * 0.628) * 24, 4); x.fill(); }
                [[34, 154, 26], [70, 138, 18], [22, 198, 17], [W - 34, 154, 26], [W - 72, 140, 17], [W - 20, 198, 18], [W - 30, H - 34, 24], [W - 70, H - 24, 17], [30, H - 34, 24], [68, H - 24, 17]].forEach(function (q) { S.circ(x, q[0], q[1], q[2]); S.box(x, '#ffffff', 5); });
            });
        }
    };
    /* 海綿：上面綠色菜瓜布、下面黃色海綿 */
    function spongeArt(x, w, h) { var S = Skin; S.rr(x, 5, 6, w - 10, h - 12, 12); x.fillStyle = '#ffd23a'; x.fill(); x.save(); x.clip(); x.fillStyle = '#4fae62'; x.fillRect(0, 0, w, h * 0.42); S.line(x, [[0, h * 0.42], [w, h * 0.42]], S.INK, 3.5, 'butt'); x.restore(); S.rr(x, 5, 6, w - 10, h - 12, 12); S.edge(x, 5); x.fillStyle = '#d99a14'; [[20, 32], [36, 38], [52, 31], [62, 38]].forEach(function (q) { S.circ(x, q[0], q[1], 2.6); x.fill(); }); }
    /* 側面看的小盤子（結尾疊起來用） */
    function sidePlate(x, cx, y, c) { var S = Skin; S.ell(x, cx, y, 46, 10); S.box(x, '#ffffff', 5); S.ell(x, cx, y, 32, 5); x.strokeStyle = c; x.lineWidth = 3; x.stroke(); }
    /* 吉祥物舞獅：站在洗好的那一疊盤子旁邊；一個都沒洗好就哭 */
    function lion(n, px) {
        if (!window.Skin || !window.Mascot) return;
        var fx = Skin.fx(); Reaction.kit.ownLion(fx, { x: px, y: fx.H - 62, h: 150 });
    }
    /* ═══ 主題外觀結束 ═══ */

    /* 遊戲登記資料：id 代號、name 選單上的名稱、rule 玩法說明（**包起來的是粗體重點）、mount 進場函式、score 成績規格、test 給單元測試用的內部函式。 */
    var G = {
        skin: SKIN,                       // 主題外觀（背景與文字顏色；js/skin.js）
        id: ID,
        name: '洗盤子',
        rule: '盤子一個一個送過來，有圓的、橢圓的、方的、長方的，擺的位置也不一樣，上面有七種顏色的污漬。**手指在污漬上來回刷（畫圈）**，污漬就慢慢淡掉；顏色越深的污漬越頑固，要刷的遍數越多。**整個盤子的污漬都洗掉，會自動換下一個盤子**。盤子上還有洗不掉的花紋——污漬是軟軟的、形狀不規則的一塊一塊，花紋是清楚的規則圖案、沿著盤緣排整齊，**刷花紋只是浪費時間**。限時 30 秒，看你能洗幾個盤子。',
        mount: mount,
        score: SCORE,
        /* test：把內部函式與參數交給單元測試（test/reaction/ 底下的 t_*.js）使用，遊戲本身不會用到。 */
        test: {
            spotsFor: spotsFor, spotRFor: spotRFor, needFor: needFor, visFor: visFor, patsFor: patsFor, simFor: simFor, makePlate: makePlate, placePlate: placePlate, outlinePts: outlinePts, insideDist: insideDist, spotAlpha: spotAlpha, scrub: scrub, isClean: isClean, remaining: remaining, totalNeed: totalNeed, rating: rating,
            RAMP_LEVELS: RAMP_LEVELS, SPOTS: SPOTS, SPOT_R: SPOT_R, NEED: NEED, VIS: VIS, PATS: PATS, SIM_MAX: SIM_MAX, TIME_S: TIME_S, BRUSH_R: BRUSH_R, CLEAN_EPS: CLEAN_EPS, PLATE_R: PLATE_R, EDGE_PAD: EDGE_PAD, TIMES: TIMES, HUES: HUES, SHAPES: SHAPES, SHAPE_KINDS: SHAPE_KINDS, RIM_INSET: RIM_INSET, PX: PX, TOP_PAD: TOP_PAD, BOTTOM_PAD: BOTTOM_PAD, MIN_GAP: MIN_GAP, SOLVE_CAP: SOLVE_CAP, MAX_LEVEL: MAX_LEVEL
        }
    };
    /* 把這款遊戲登記給選單（沒有這行，選單就看不到它） */
    Reaction.register(G);
})();
