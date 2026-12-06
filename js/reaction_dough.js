/* ═══════════════════════════════════════════════════════════════════
   reaction_dough.js — 秒反應・擀水餃皮（企劃 417，V1.63.0 重新設計）
   樣式：css/games/reaction_dough.css（這款專屬的 class 一律以「dough-」開頭；共用元件在 css/reaction_common.css）
   一張形狀不規則的水餃皮放在撒了麵粉的木桌上。**按住邊緣往外拉、往裡推**，把它整成和虛線圓一樣大的圓。
   做好按「好了」：圓度 91.2318%、大小差 3.1%，**圓度和大小差都要達到及格線才過關**。
   ───────────────────────────────────────────────────────────────────
   · 麵皮的邊緣是一條封閉曲線，由 N＝64 個看不見的控制點決定。每個控制點固定在一個角度（12 點鐘方向起每 5.625° 一個），
     只改「離中心多遠」（半徑 rs[i]），所以麵皮怎麼拉都不會打結。畫的時候用平滑曲線（Catmull-Rom）把 64 個點串起來。
   · 拉一下（pull）：按下去時抓住「手指所在角度」的那個控制點，手指往外移多少，那一點就往外多少；
     附近的點跟著動，離得越遠動得越少。衰減用餘弦曲線（weight），中間和邊界都是平滑的，拉起來像橡皮筋、不會變成直線或折角。
     另外相鄰兩點的半徑差最多 NEIGHBOR_MAX（拉很遠時會連旁邊一起帶出來，不會拉出尖刺）。
   · 放手時麵皮會縮回一點（SPRING，像真的麵皮有筋性），剛拉過那一段的小皺摺會自己撫平一些（RELAX，表面張力；
     沒有這個的話，很筋道的麵皮反覆拉會變成鋸齒狀、永遠修不圓）。
   · 難度（線性，到 RAMP_LEVELS 關到頂）：拉一點時左右各帶動 SPREAD_PTS 個點（12 → 3，越少越難拉圓）、
     圓度及格線 80% → 95%、大小差上限 15% → 3%、一開始越不規則（IRREG）、越小（START_FRAC）。每關限時 TIME_S 秒。
   · 圓度（roundness）＝ 100 × 2·r最小 ÷ (r最小 ＋ r最大)，r 是邊緣到麵皮重心的距離（用畫出來的平滑曲線量）。
     大小差（sizeDiff）＝ |麵皮面積 − 樣品圓面積| ÷ 樣品圓面積 × 100%。
   · 畫面：麵皮有影子、中間厚邊緣薄的漸層、會跟著麵皮一起被拉開的麵粉顆粒、拉扯處的皺摺、手指按下的凹痕。
   · 揭曉：麵皮、樣品圓（虛線）和「平均大小的圓」疊在一起，寫出圓度和大小差各自有沒有達到。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    /* 新手導讀：整個檔案包在 (function () { ... })(); 裡（叫「立即執行函式」），裡面的變數都是這個檔案私有的，不會跟別的遊戲檔案的同名變數打架。
       檔案由上往下大致分成：① 參數區（標題寫著可以自己調整的參數：難度、秒數、文字大多在這）；② 純函式（只做計算、不碰畫面：出題、判斷對錯，單元測試直接測它們）；③ 畫面（mount 是進場、setup 是每一關開始時呼叫，負責把畫面建出來並處理點擊）。
       最後的 Reaction.register(G) 把這款遊戲「登記」給選單（沒有這行，選單就看不到它）。'use strict' 是嚴格模式：打錯變數名稱會直接報錯，而不是默默建立新變數。
       這款遊戲的代號是 'dough'：選單、成績、存檔都靠它；樣式在 css/games/reaction_dough.css，裡面的 class 名稱一律以 dough- 開頭。 */
    'use strict';

    var ID = 'dough';                                   /* 這款遊戲的代號：選單、成績、存檔、CSS class 前綴都用它 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 90 };  /* 成績規格：better（max＝越大越好、min＝越小越好）、decimals 小數位數、format 顯示格式、label 名稱、min／max 合理範圍（超出範圍的成績不會送排行榜） */
    var h = UI.h, kit = Reaction.kit;                   /* h：建立網頁元素的小工具；kit：闖關遊戲共用的工具箱 */

    /* ═══ 可以自己調的參數 ═══ */
    var RAMP_LEVELS = 30;                       /* 幾關之後難度到頂 */
    var TIME_S = 60;                            /* 每一關的時間限制（秒）：時間到就用麵皮目前的樣子判定 */
    var ROUND_MIN = [80, 95];                   /* 圓度及格線（%）：第 1 關 → 到頂（使用者企劃 80% → 95%） */
    var SIZE_MAX = [15, 3];                     /* 大小差上限（%）：第 1 關 → 到頂（使用者企劃 15% → 3%） */
    var SPREAD_PTS = [12, 3];                   /* 拉一個控制點時，左右各帶動幾個點：第 1 關 → 到頂（越少越難拉圓） */
    var IRREG = [0.24, 0.34];                   /* 一開始的不規則程度（最長和最短半徑相差的程度：0.24 ≈ 圓度 76%）：第 1 關 → 到頂 */
    var START_FRAC = [0.74, 0.62];              /* 一開始的平均半徑占樣品半徑的比例：第 1 關 → 到頂 */
    var SAMPLE_R = 168;                         /* 樣品圓的半徑（px） */
    var N = 64;                                 /* 麵皮邊緣的控制點數（畫面上看不到） */
    var R_LO = 40, R_HI = 226;                  /* 控制點半徑的下限、上限（px）：不會縮成一點、也不會拉出畫面 */
    var NEIGHBOR_MAX = 20;                      /* 拉扯時相鄰兩點的半徑最多差幾 px（超過就帶著旁邊一起動） */
    var SPRING = 0.08;                          /* 放手時縮回拉動量的幾成（麵皮的筋性） */
    var RELAX = 0.5;                            /* 放手後把剛拉過那一段的小皺摺撫平的程度 0～1（麵皮的表面張力；0＝不撫平） */
    var GRAB_MIN = 30;                          /* 按在離中心這麼近的地方不算抓到（角度不準） */
    var SPECKS = 70;                            /* 麵皮上的麵粉顆粒數量（畫面效果） */
    var MAX_LEVEL = 90;                             /* 最後一關：過了第 90 關就算全破（也是成績的上限） */

    /* ═══ 純函式（也給 Node 測試用）═══ */
    function ramp(level, pair) { return kit.ramp(level, pair[0], pair[1], RAMP_LEVELS); }  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */
    function roundMinFor(level) { return Math.round(ramp(level, ROUND_MIN) * 10000) / 10000; }  /* Math.round：四捨五入成整數 */
    function sizeMaxFor(level) { return Math.round(ramp(level, SIZE_MAX) * 10000) / 10000; }
    function spreadFor(level) { return Math.round(ramp(level, SPREAD_PTS)); }
    function irregFor(level) { return Math.round(ramp(level, IRREG) * 1000) / 1000; }
    function startFracFor(level) { return Math.round(ramp(level, START_FRAC) * 1000) / 1000; }
    /* 多邊形面積（鞋帶公式）；pts＝[{x, y}] */
    function area(pts) { var s = 0; for (var i = 0; i < pts.length; i++) { var a = pts[i], b = pts[(i + 1) % pts.length]; s += a.x * b.y - b.x * a.y; } return Math.abs(s) / 2; }  /* Math.abs：取絕對值（去掉負號） */
    /* 多邊形的重心（面積重心） */
    function centroid(pts) {
        var A = 0, cx = 0, cy = 0;
        for (var i = 0; i < pts.length; i++) { var a = pts[i], b = pts[(i + 1) % pts.length], cr = a.x * b.y - b.x * a.y; A += cr; cx += (a.x + b.x) * cr; cy += (a.y + b.y) * cr; }
        return A === 0 ? { x: 0, y: 0 } : { x: cx / (3 * A), y: cy / (3 * A) };
    }
    /* 把多邊形的重心移到原點 */
    function recenter(pts) { var c = centroid(pts); return pts.map(function (p) { return { x: p.x - c.x, y: p.y - c.y }; }); }  /* map：把陣列的每個元素轉換成別的東西，回傳新陣列 */
    /* 頂點到原點的距離（半徑）的最小、最大、平均 */
    function radii(pts) { var mn = 1e18, mx = 0, sum = 0; pts.forEach(function (p) { var r = Math.hypot(p.x, p.y); if (r < mn) mn = r; if (r > mx) mx = r; sum += r; }); return { min: mn, max: mx, mean: sum / pts.length }; }  /* forEach：對陣列的每個元素各做一次 */
    /* 圓度（%）：2·r最小 ÷ (r最小 ＋ r最大) × 100 */
    function roundness(pts) { var r = radii(recenter(pts)); return Math.round(200 * r.min / (r.min + r.max) * 10000) / 10000; }
    /* 大小差（%）：跟樣品圓面積差多少 */
    function sizeDiff(pts, sampleR) { var A0 = Math.PI * sampleR * sampleR; return Math.round(Math.abs(area(pts) - A0) / A0 * 100 * 10000) / 10000; }
    /* 第 i 個控制點的角度（弧度）：0 號在 12 點鐘方向，順時針 */
    function angleOf(i) { return -Math.PI / 2 + i / N * 2 * Math.PI; }
    /* 64 個半徑 → 64 個點（以麵皮中心為原點） */
    function points(rs) { return rs.map(function (r, i) { var a = angleOf(i); return { x: r * Math.cos(a), y: r * Math.sin(a) }; }); }
    /* 平滑封閉曲線（Catmull-Rom）：每兩個控制點之間取 per 個點。量圓度和面積用的就是畫出來的這條線 */
    function smooth(pts, per) {
        var out = [], n = pts.length;
        for (var i = 0; i < n; i++) {
            var p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
            for (var k = 0; k < per; k++) {
                var t = k / per, t2 = t * t, t3 = t2 * t;
                out.push({
                    x: 0.5 * (2 * p1.x + (p2.x - p0.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (3 * p1.x - p0.x - 3 * p2.x + p3.x) * t3),
                    y: 0.5 * (2 * p1.y + (p2.y - p0.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (3 * p1.y - p0.y - 3 * p2.y + p3.y) * t3)
                });
            }
        }
        return out;
    }
    /* 同一條平滑曲線寫成 SVG 的路徑文字（貝茲曲線），(cx, cy) 是麵皮中心在畫面上的位置 */
    function pathD(pts, cx, cy) {
        var n = pts.length, f = function (x, y) { return (cx + x).toFixed(1) + ',' + (cy + y).toFixed(1); };
        var d = 'M' + f(pts[0].x, pts[0].y);
        for (var i = 0; i < n; i++) {
            var p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
            d += ' C' + f(p1.x + (p2.x - p0.x) / 6, p1.y + (p2.y - p0.y) / 6) + ' ' + f(p2.x - (p3.x - p1.x) / 6, p2.y - (p3.y - p1.y) / 6) + ' ' + f(p2.x, p2.y);
        }
        return d + ' Z';
    }
    /* 控制點 i、k 沿著圓周差幾格（繞一圈取短的那邊） */
    function circDist(i, k) { var d = Math.abs(i - k) % N; return Math.min(d, N - d); }
    /* 抓住的點往外移 1 時，離它 d 格的點移多少：餘弦曲線，從 1 平滑降到 0（第 R＋1 格起不動） */
    function weight(d, R) { return d > R ? 0 : 0.5 * (1 + Math.cos(Math.PI * d / (R + 1))); }
    /* 抓住第 k 個點往外移 delta px（負的＝往裡推），R＝左右各帶動幾格。回傳新的半徑陣列 */
    function pull(rs, k, delta, R) {
        var out = rs.map(function (r, i) { return kit.clamp(r + delta * weight(circDist(i, k), R), R_LO, R_HI); });  /* kit.clamp(值, 下限, 上限)：把值限制在範圍內 */
        /* 橡皮筋：從抓住的點往兩邊走，相鄰兩點差太多就把外側那點帶過來（原本就比較陡的地方保持原樣） */
        for (var d = 1; d <= N / 2; d++) {
            [-1, 1].forEach(function (side) {
                var i = ((k + side * d) % N + N) % N, j = ((k + side * (d - 1)) % N + N) % N;
                var lim = Math.max(NEIGHBOR_MAX, Math.abs(rs[i] - rs[j]));
                out[i] = kit.clamp(out[i], out[j] - lim, out[j] + lim);
            });
        }
        return out;
    }
    /* 放手：往拉之前的樣子縮回 SPRING 成 */
    function springBack(before, after) { return after.map(function (r, i) { return r - SPRING * (r - before[i]); }); }
    /* 撫平：剛拉過的那一段（第 k 點左右 R＋2 格），每個點往左右鄰居的平均靠一點，做兩次。amount＝這一下拉了多少 px，
       拉得越多撫得越明顯（幾乎沒拉就幾乎不撫平，所以光是點一點不能把麵皮「揉圓」） */
    function relax(rs, k, R, amount) {
        var s = RELAX * Math.min(1, Math.abs(amount) / 20), out = rs.slice();
        for (var pass = 0; pass < 2; pass++) {
            var from = out.slice();                     /* 這一次撫平前的樣子 */
            for (var d = -(R + 2); d <= R + 2; d++) {
                var i = ((k + d) % N + N) % N, avg = (from[(i + N - 1) % N] + from[(i + 1) % N]) / 2;
                out[i] = from[i] + s * weight(Math.abs(d), R + 3) * (avg - from[i]);
            }
        }
        return out;
    }
    /* 拉完放手後麵皮的樣子：before＝拉之前、after＝手指拉到的樣子、k＝抓住的點、R＝帶動幾格 */
    function release(before, after, k, R) { return relax(springBack(before, after), k, R, after[k] - before[k]); }
    /* 手指在中心的 (dx, dy) 方向 → 抓到哪一個控制點 */
    function nearestIndex(dx, dy) { var i = Math.round((Math.atan2(dy, dx) + Math.PI / 2) / (2 * Math.PI) * N); return ((i % N) + N) % N; }
    /* 角度 a（弧度）那個方向的邊緣半徑（兩個控制點之間內插） */
    function radiusAt(rs, a) {
        var f = (a + Math.PI / 2) / (2 * Math.PI) * N; f = ((f % N) + N) % N;
        var i = Math.floor(f), u = f - i;
        return rs[i % N] * (1 - u) + rs[(i + 1) % N] * u;
    }
    /* 一張麵皮：{ level, rs（64 個半徑）, sampleR, spread, roundMin, sizeMax, irreg, specks（麵粉顆粒） } */
    function makeDough(level, rand) {
        rand = rand || Math.random;                     /* 沒有傳亂數函式就用 Math.random（測試時可以傳固定的亂數，結果才能重現） */
        var amp = irregFor(level), r0 = SAMPLE_R * startFracFor(level), i, rs, tries = 0;
        /* 抽到「一開始就快要夠圓」的形狀就重抽（最多抽 30 次），保證每一關都真的要動手整形 */
        do { rs = blob(amp, r0, rand); tries++; } while (tries < 30 && roundness(smooth(points(rs), 4)) > roundMinFor(level) - 1.5);
        var specks = [];
        for (i = 0; i < SPECKS; i++) specks.push({ a: kit.randFloat(0, 6.28, rand), f: Math.sqrt(rand()) * 0.9, s: kit.randFloat(1, 3.4, rand), dark: rand() < 0.25 });
        return { level: level, rs: rs, sampleR: SAMPLE_R, spread: spreadFor(level), roundMin: roundMinFor(level), sizeMax: sizeMaxFor(level), irreg: amp, specks: specks };
    }
    /* 抽一個不規則的麵皮形狀（64 個半徑）：amp＝不規則程度、r0＝平均半徑 */
    function blob(amp, r0, rand) {
        var i;
        var waves = [2, 3, 4, 5].map(function (k) { return { k: k, a: kit.randFloat(0.4, 1, rand) / Math.sqrt(k), p: kit.randFloat(0, 6.28, rand) }; });  /* 幾個大起伏。kit.randFloat(最小, 最大, rand)：隨機小數 */
        var lumps = [0, 1].map(function () { return { at: kit.randFloat(0, 6.28, rand), w: kit.randFloat(0.22, 0.4, rand), s: rand() < 0.5 ? -0.8 : 0.8 }; });  /* 兩個局部的突角或凹陷 */
        var f = [];
        for (i = 0; i < N; i++) {
            var t = i / N * 2 * Math.PI, v = 0;
            waves.forEach(function (w) { v += w.a * Math.cos(w.k * t + w.p); });
            lumps.forEach(function (l) { var d = Math.atan2(Math.sin(t - l.at), Math.cos(t - l.at)); v += l.s * Math.exp(-d * d / (l.w * l.w)); });
            f.push(v);
        }
        /* 把起伏壓到 −1～1 之間，再放大成要的不規則程度；最後調整整體大小，讓平均半徑剛好是 r0 */
        var hi = Math.max.apply(null, f), lo = Math.min.apply(null, f), mid = (hi + lo) / 2, half = (hi - lo) / 2;
        var shape = f.map(function (v) { return 1 + amp * (v - mid) / half; });
        var mean = shape.reduce(function (s, v) { return s + v; }, 0) / N;
        return shape.map(function (v) { return kit.clamp(r0 * v / mean, R_LO, R_HI); });
    }
    /* 判定：{ round, size, okRound, okSize, ok } */
    function judge(rs, level, sampleR) {
        sampleR = sampleR || SAMPLE_R;
        var line = smooth(points(rs), 4), rd = roundness(line), sz = sizeDiff(line, sampleR);
        return { round: rd, size: sz, okRound: rd >= roundMinFor(level), okSize: sz <= sizeMaxFor(level), ok: rd >= roundMinFor(level) && sz <= sizeMaxFor(level) };
    }
    function whyText(j, level) {
        var t = '圓度 ' + j.round.toFixed(4) + '%（及格線 ' + roundMinFor(level).toFixed(4) + '%）、大小差 ' + j.size.toFixed(4) + '%（上限 ' + sizeMaxFor(level).toFixed(4) + '%）';
        if (j.ok) return t + '——過關！';
        return (j.okRound ? '' : '不夠圓！') + (j.okSize ? '' : '大小不對！') + t;
    }
    /* 這一關麵皮的軟硬（給提示列用） */
    function softText(spread) { return spread >= 9 ? '麵皮很軟：拉一下，附近一大片跟著動' : (spread >= 6 ? '麵皮有點筋：只帶動附近一段' : '麵皮很筋道：只有手指附近會動'); }
    /* 結算畫面的評語：依成績回傳一句話 */
    function rating(n) {
        if (n >= 15) return '包水餃師傅！';
        if (n >= 9) return '手感很好！';
        if (n >= 5) return '不錯喔！';
        if (n >= 2) return '再接再厲！';
        return '凹的往外拉、凸的往裡推！';
    }

    /* mount：選單按下這款遊戲時會呼叫它。把「闖關」的流程（第幾關、過關、失敗、結算、最佳紀錄）交給共用骨架 kit.run，我們只提供 setup（每一關怎麼畫）、rating（評語）等小零件。 */
    function mount(root, ctx) {
        kit.run(root, ctx, {
            id: ID, G: G, maxLevel: MAX_LEVEL, goodAt: 5, stageClass: 'dough-stage',
            numText: function (v) { return v + ' 關'; },
            rating: rating,
            lines: function (S) { return ['通過 ' + S.cleared + ' 關']; },
            setup: setup
        });
    }

    var gradSeq = 0;                                    /* 漸層的編號（每一關各用自己的，避免和上一關的撞名） */

    /* setup(api)：每一關開始時呼叫一次，負責出題並把這一關的畫面建出來。api 是共用骨架給的工具：api.stage（這一關的畫面容器）、api.level（第幾關）、
       api.after（延遲執行，換關後自動作廢）、api.timer（倒數計時）、api.pass／api.fail（過關／失敗）。 */
    function setup(api) {
        var stage = api.stage, level = api.level;       /* stage：這一關的畫面容器（要畫的東西都放進去）；level：現在是第幾關 */
        var q = makeDough(level, api.rand), rs = q.rs.slice();  /* slice()：複製一份陣列（之後改複本，不會動到原本的資料） */
        api.info = q;                                   /* 把這一關的題目資料掛在 api.info，測試與 debug 用（玩家看不到） */
        var j0 = judge(rs, level, q.sampleR);
        console.log('[擀水餃皮] 第 ' + level + ' 關：拉一下帶動左右各 ' + q.spread + ' 點、不規則 ' + q.irreg + '；及格線 圓度 ' + q.roundMin + '%、大小差 ≤ ' + q.sizeMax + '%；一開始圓度 ' + j0.round.toFixed(2) + '%、大小差 ' + j0.size.toFixed(2) + '%');  /* 在瀏覽器主控台（按 F12）印出這一關的出題內容，方便除錯與驗證 */

        var W = stage.clientWidth || 472, H = stage.clientHeight || 640, cx = Math.round(W / 2), cy = Math.round(H * 0.47);
        var field = h('div', { 'class': 'dough-field' });
        stage.appendChild(field);                       /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
        var tip = h('div', { 'class': 'qz-note dough-tip', text: level === 1 ? '按住麵皮邊緣往外拉、往裡推，整成虛線圓' : softText(q.spread) });
        field.appendChild(tip);
        var svg = kit.svg('svg', { 'class': 'dough-svg', width: W, height: H, viewBox: '0 0 ' + W + ' ' + H }, field);  /* kit.svg(標籤, 屬性, 父元素)：建立 SVG 向量圖形元素（形狀、線條…），畫圖用，放大縮小不會糊 */
        /* 麵皮的漸層：中間厚（亮白）、邊緣薄（偏黃、透一點） */
        var gid = 'dough-grad-' + (++gradSeq), defs = kit.svg('defs', {}, svg), grad = kit.svg('radialGradient', { id: gid, cx: '46%', cy: '42%', r: '62%' }, defs);
        kit.svg('stop', { offset: '0%', 'class': 'dough-stop-core' }, grad);
        kit.svg('stop', { offset: '66%', 'class': 'dough-stop-mid' }, grad);
        kit.svg('stop', { offset: '100%', 'class': 'dough-stop-rim' }, grad);
        /* 砧板上撒的麵粉：幾抹淡淡的粉痕＋一百多顆大小不一的粉粒（位置亂數，中間比較密；畫一次就不再動） */
        var gFlour = kit.svg('g', {}, svg), i;
        for (i = 0; i < 5; i++) { var sx = Math.random() * W, sy = H * 0.15 + Math.random() * H * 0.75; kit.svg('ellipse', { 'class': 'dough-smear', cx: sx.toFixed(1), cy: sy.toFixed(1), rx: (30 + Math.random() * 55).toFixed(1), ry: (8 + Math.random() * 16).toFixed(1), transform: 'rotate(' + (Math.random() * 180).toFixed(0) + ' ' + sx.toFixed(1) + ' ' + sy.toFixed(1) + ')' }, gFlour); }
        for (i = 0; i < 130; i++) { var fa = Math.random() * 6.283, fr = i < 90 ? 60 + Math.pow(Math.random(), 1.3) * 230 : 0, fx = i < 90 ? cx + fr * Math.cos(fa) : Math.random() * W, fy = i < 90 ? cy + fr * Math.sin(fa) * 1.15 : Math.random() * H; kit.svg('circle', { 'class': 'dough-flourdot', cx: fx.toFixed(1), cy: fy.toFixed(1), r: (0.7 + Math.pow(Math.random(), 3) * 3.2).toFixed(1), opacity: (0.35 + Math.random() * 0.65).toFixed(2) }, gFlour); }
        /* 由下往上一層一層：影子 → 麵皮 → 邊緣內圈的亮線 → 中間隆起 → 麵粉顆粒 → 皺摺 → 樣品圓（蓋在麵皮上才看得到目標）→ 平均圓 → 指痕 */
        var shade1 = kit.svg('path', { 'class': 'dough-shadow dough-shadow--wide' }, svg);
        var shade2 = kit.svg('path', { 'class': 'dough-shadow' }, svg);
        var skin = kit.svg('path', { 'class': 'dough-dough', fill: 'url(#' + gid + ')' }, svg);
        var rim = kit.svg('path', { 'class': 'dough-rim' }, svg);
        var belly = kit.svg('path', { 'class': 'dough-belly' }, svg);
        var gSpeck = kit.svg('g', {}, svg);
        var specks = q.specks.map(function (s) { return kit.svg('circle', { 'class': 'dough-speck' + (s.dark ? ' dough-speck--dark' : ''), r: (s.dark ? s.s * 0.55 : s.s).toFixed(1) }, gSpeck); });
        var creases = [];
        for (var c = -3; c <= 3; c++) creases.push(kit.svg('path', { 'class': 'dough-crease', opacity: 0 }, svg));
        kit.svg('circle', { 'class': 'dough-sample', cx: cx, cy: cy, r: q.sampleR }, svg);
        var cut = kit.svg('circle', { 'class': 'dough-best', cx: cx, cy: cy, r: 0 }, svg);
        var press = kit.svg('ellipse', { 'class': 'dough-press', rx: 30, ry: 24, opacity: 0 }, svg);
        var info = h('div', { 'class': 'qz-note dough-info' }); info.style.display = 'none'; field.appendChild(info);  /* 結果卡：圓度、大小差各一行（揭曉時才出現，蓋在按鈕的位置） */
        var btn = kit.btnGrid(field, [{ text: '好了！', kind: 'primary', cls: 'dough-btn', onTap: function () { done(); } }], { cols: 1, h: 84, bottom: 10 });  /* kit.btnGrid：共用的按鈕列（一排大按鈕） */

        var phase = 'roll', down = null, pulls = 0;

        /* 重畫麵皮。drag：正在拉的狀態（畫皺摺用），沒有在拉就不給 */
        function paint(drag) {
            var p = points(rs), d = pathD(p, cx, cy);
            skin.setAttribute('d', d);                  /* setAttribute：設定元素的 HTML 屬性（例如 aria-label、data-xxx） */
            shade1.setAttribute('d', pathD(p, cx + 2, cy + 9)); shade2.setAttribute('d', pathD(p, cx + 1, cy + 5));
            rim.setAttribute('d', pathD(points(rs.map(function (r) { return r * 0.88; })), cx, cy));
            belly.setAttribute('d', pathD(points(rs.map(function (r) { return r * 0.5; })), cx - 3, cy - 4));
            /* 麵粉顆粒黏在麵皮上：位置＝那個方向的半徑 × 固定比例，所以麵皮拉開、顆粒也跟著拉開 */
            q.specks.forEach(function (s, i) { var r = radiusAt(rs, s.a) * s.f; specks[i].setAttribute('cx', (cx + r * Math.cos(s.a)).toFixed(1)); specks[i].setAttribute('cy', (cy + r * Math.sin(s.a)).toFixed(1)); });
            /* 皺摺：拉扯處附近畫幾條順著拉扯方向的細紋，拉得越多越明顯 */
            creases.forEach(function (el, n) {
                if (!drag) { el.setAttribute('opacity', 0); return; }
                var i = ((drag.k + (n - 3) * 2) % N + N) % N, moved = Math.abs(rs[i] - drag.base[i]), a = angleOf(i), bend = (n - 3) * 0.025;
                var r1 = rs[i] * (0.7 + 0.03 * (n % 3)), r2 = rs[i] * 0.95;
                el.setAttribute('d', 'M' + (cx + r1 * Math.cos(a - bend)).toFixed(1) + ',' + (cy + r1 * Math.sin(a - bend)).toFixed(1) + ' Q' + (cx + (r1 + r2) / 2 * Math.cos(a + bend)).toFixed(1) + ',' + (cy + (r1 + r2) / 2 * Math.sin(a + bend)).toFixed(1) + ' ' + (cx + r2 * Math.cos(a)).toFixed(1) + ',' + (cy + r2 * Math.sin(a)).toFixed(1));
                el.setAttribute('opacity', Math.min(0.75, moved / 40).toFixed(2));
            });
        }
        paint();

        /* 手指按下：抓住那個方向的邊緣；之後只看手指沿著那個方向移動了多少 */
        field.addEventListener('pointerdown', function (e) {  /* 指標事件（pointer）：手指與滑鼠通用，分成按下、移動、放開三種 */
            if (phase !== 'roll' || api.over || down) return;
            var p = kit.localPt(e, field), dx = p.x - cx, dy = p.y - cy;
            if (Math.hypot(dx, dy) < GRAB_MIN) return;
            e.preventDefault(); try { field.setPointerCapture(e.pointerId); } catch (err) { }  /* preventDefault：取消瀏覽器的預設動作（例如拖曳時的捲動、文字選取） */
            var k = nearestIndex(dx, dy), a = angleOf(k);
            down = { id: e.pointerId, k: k, ux: Math.cos(a), uy: Math.sin(a), s0: dx * Math.cos(a) + dy * Math.sin(a), base: rs.slice() };
            showPress();
        });
        field.addEventListener('pointermove', function (e) {
            if (!down || e.pointerId !== down.id || phase !== 'roll') return;
            var p = kit.localPt(e, field), s = (p.x - cx) * down.ux + (p.y - cy) * down.uy;  /* s：手指在抓住方向上的位置 */
            rs = pull(down.base, down.k, s - down.s0, q.spread);
            showPress(); paint(down);
        });
        /* 放手：麵皮彈回一點（用一小段動畫表現筋性） */
        function up(e) {
            if (!down || e.pointerId !== down.id) return;
            var from = rs, to = release(down.base, rs, down.k, q.spread);
            if (to.some(function (r, i) { return Math.abs(r - down.base[i]) > 0.5; })) pulls++;
            down = null; press.setAttribute('opacity', 0);
            rs = to;
            api.my.tween(180, function (u) { if (down || rs !== to) return; var back = rs; rs = from.map(function (r, i) { return r + (to[i] - r) * u; }); paint(); rs = back; });
            paint();
        }
        field.addEventListener('pointerup', up); field.addEventListener('pointercancel', up);
        /* 指痕：畫在抓住的那一點、邊緣稍微往內的地方（跟著麵皮一起移動） */
        function showPress() { var r = Math.max(10, rs[down.k] - 24); press.setAttribute('cx', (cx + r * down.ux).toFixed(1)); press.setAttribute('cy', (cy + r * down.uy).toFixed(1)); press.setAttribute('opacity', 1); }
        function done() { if (phase !== 'roll' || api.over) return; finish(); }

        /* 操作提示（只在第一次進遊戲時）：從麵皮比較凹的地方往虛線圓拉 */
        if (level === 1 && kit.once('dough.hint')) {
            var low = 0; rs.forEach(function (r, i) { if (r < rs[low]) low = i; });
            var a0 = angleOf(low), x0 = cx + rs[low] * Math.cos(a0), y0 = cy + rs[low] * Math.sin(a0);
            kit.hintOn(stage, null, { mode: 'drag', x: x0, y: y0, dx: (q.sampleR - rs[low]) * Math.cos(a0), dy: (q.sampleR - rs[low]) * Math.sin(a0), delay: 800, text: '按住邊緣往外拉' });  /* 操作提示（手指圖示指出該點哪裡）：玩家第一次按下就消失 */
        }

        /* 結果：寫出圓度和大小差各自有沒有達到；疊上「平均大小的圓」 */
        function finish() {
            if (phase !== 'roll' || api.over) return;
            phase = 'end'; api.stopTimer(); down = null; press.setAttribute('opacity', 0); paint(); btn.el.style.display = 'none';  /* 揭曉時把按鈕收起來，讓出位置給結果卡 */
            var j = judge(rs, level, q.sampleR), line = smooth(points(rs), 4), ce = centroid(line), rr = radii(recenter(line));
            cut.setAttribute('cx', (cx + ce.x).toFixed(1)); cut.setAttribute('cy', (cy + ce.y).toFixed(1)); cut.setAttribute('r', rr.mean.toFixed(1));
            var why = whyText(j, level);
            [[j.okRound, '圓度 ' + j.round.toFixed(4) + '%（需 ≥' + q.roundMin.toFixed(4) + '%）'], [j.okSize, '大小差 ' + j.size.toFixed(4) + '%（需 ≤' + q.sizeMax.toFixed(4) + '%）']].forEach(function (row) {
                info.appendChild(h('div', { 'class': 'dough-row ' + (row[0] ? 'dough-row--ok' : 'dough-row--bad'), text: (row[0] ? '✔ ' : '✘ ') + row[1] }));
            });
            info.style.display = '';
            tip.textContent = j.ok ? '又圓又剛好，可以包了！' : (j.okRound ? '大小不對' : '麵皮不夠圓（紅色虛線是平均大小的圓）');
            if (j.ok) { kit.flash(stage, true, api.my); Sfx.play('ok'); api.pass({ delay: 2300 }); return; }  /* kit.flash(舞台, 對或錯, 計時器)：畫面閃一下綠光（答對）或紅光（答錯） */
            kit.flash(stage, false, api.my);
            api.fail({ delay: 4200, lines: [why, '拉了 ' + pulls + ' 下', '凹進去的往外拉、凸出來的往裡推；越後面麵皮越筋道，要一小段一小段修'] });  /* api.fail({ delay, lines })：宣告「失敗」，delay 毫秒後進結算畫面，lines 是結算要多寫的說明行 */
        }
        /* 驗證用：solve＝一次一次把差最多的那一點拉到虛線圓上（跟玩家用同一個 pull），及格就按好了；wrong＝直接按好了（形狀不對） */
        api.solve = function () {
            if (phase !== 'roll') return;
            for (var n = 0; n < 600 && !judge(rs, level, q.sampleR).ok; n++) {
                var worst = 0; rs.forEach(function (r, i) { if (Math.abs(r - q.sampleR) > Math.abs(rs[worst] - q.sampleR)) worst = i; });
                rs = release(rs, pull(rs, worst, (q.sampleR - rs[worst]) / (1 - SPRING), q.spread), worst, q.spread); pulls++;
            }
            finish();
        };
        api.wrong = function () { if (phase === 'roll') done(); };
        /* 時間限制：時間橫條跑完就用麵皮目前的樣子判定（api.timer 會在畫面最上方的時間橫條上顯示剩餘時間；判定時 finish 會先停掉倒數） */
        api.timer(TIME_S * 1000, function () { done(); });
    }

    /* 遊戲登記資料：id 代號、name 選單上的名稱、rule 玩法說明（**包起來的是粗體重點）、mount 進場函式、score 成績規格、test 給單元測試用的內部函式。 */
    var G = {
        id: ID,
        name: '擀水餃皮',
        rule: '桌上有一張形狀不規則的水餃皮。**按住邊緣往外拉、往裡推**，附近的麵皮會像橡皮筋一樣跟著動，放手時還會縮回一點。整成和虛線圓一樣大的圓（位置偏一點沒關係），按「好了」。**圓度和大小都要及格**才過關（圓度 ' + ROUND_MIN[0] + '% → ' + ROUND_MIN[1] + '%、大小差 ' + SIZE_MAX[0] + '% → ' + SIZE_MAX[1] + '%）。越後面麵皮越筋道，**拉一下只帶動附近一點點**。每一關限時 ' + TIME_S + ' 秒。',
        mount: mount,
        score: SCORE,
        /* test：把內部函式與參數交給單元測試（test/reaction/ 底下的 t_*.js）使用，遊戲本身不會用到。 */
        test: {
            roundMinFor: roundMinFor, sizeMaxFor: sizeMaxFor, spreadFor: spreadFor, irregFor: irregFor, startFracFor: startFracFor, area: area, centroid: centroid, recenter: recenter, radii: radii, roundness: roundness, sizeDiff: sizeDiff,
            angleOf: angleOf, points: points, smooth: smooth, pathD: pathD, circDist: circDist, weight: weight, pull: pull, springBack: springBack, relax: relax, release: release, nearestIndex: nearestIndex, radiusAt: radiusAt, makeDough: makeDough, judge: judge, whyText: whyText, softText: softText, rating: rating,
            RAMP_LEVELS: RAMP_LEVELS, TIME_S: TIME_S, ROUND_MIN: ROUND_MIN, SIZE_MAX: SIZE_MAX, SPREAD_PTS: SPREAD_PTS, IRREG: IRREG, START_FRAC: START_FRAC, SAMPLE_R: SAMPLE_R, N: N, R_LO: R_LO, R_HI: R_HI, NEIGHBOR_MAX: NEIGHBOR_MAX, SPRING: SPRING, RELAX: RELAX, MAX_LEVEL: MAX_LEVEL
        }
    };
    /* 把這款遊戲登記給選單（沒有這行，選單就看不到它） */
    Reaction.register(G);
})();
