/* ═══════════════════════════════════════════════════════════════════
   reaction_layerdrink.js — 秒反應・照樣調一杯（企劃 319）
   樣式：css/games/reaction_layerdrink.css（這款專屬的 class 一律以「layerdrink-」開頭；共用元件在 css/reaction_common.css）
   吧台先展示一杯分層的漸層飲料（底下紅、中間黃、上面藍，各層高度不同），3 秒後收走。**照記憶一層一層調出一樣的**：
   按住紅色瓶子倒紅色、放手；再按住黃色……每層的高度要跟剛才一樣。倒完後兩杯並排：「最大差 6.1238%」。
   ───────────────────────────────────────────────────────────────────
   · 示範杯是直筒的，**你的杯子上寬下窄**（杯口寬 / 杯底寬 = 1 ÷ RATIO，RATIO 隨關卡 0.9 → 0.5：越後面越像漏斗）。倒的流量是固定的（每秒倒進多少「體積」），
     但杯子下面窄、上面寬，所以**液面上升的速度越倒越慢**（高度每秒上升 = 流量 ÷ 這個高度的截面積；截面積 ∝ 寬的平方，見 volumeAt／heightAt）。
     要靠眼睛看液面高度，一邊估一邊放手。
   · 層與顏色：n 層（2 → 5，LAYERS）顏色互不相同，每層厚度（佔杯高的比例）至少 MIN_FRAC，加起來剛好 1（倒滿）。一次只能倒「下一層該用的顏色」——
     按錯瓶子馬上結束（顏色順序是記憶的一部分）。
   · 判定：每層的厚度 = 這一層放手時的液面高度 − 上一層放手時的高度（佔杯高的比例）；跟示範杯同一層的厚度差，取最大的那個（maxDiff），就是「最大差 X.XXXX%」。
     容許 15% → 3%（TOL）。倒到杯口會自動停；最後一層放手就開始比（沒倒滿的部分算在最後一層上）。
   · 難度（線性）：層數 2 → 5、看的時間 3 → 2 秒（VIEW_S）、容許誤差 15% → 3%、杯子的下窄上寬 0.9 → 0.5、倒滿一杯要的時間 8 → 6 秒（FILL_S）。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    /* 新手導讀：整個檔案包在 (function () { ... })(); 裡（叫「立即執行函式」），裡面的變數都是這個檔案私有的，不會跟別的遊戲檔案的同名變數打架。
       檔案由上往下大致分成：① 參數區（標題寫著可以自己調整的參數：難度、秒數、文字大多在這）；② 純函式（只做計算、不碰畫面：出題、判斷對錯，單元測試直接測它們）；③ 畫面（mount 是進場、setup 是每一關開始時呼叫，負責把畫面建出來並處理點擊）。
       最後的 Reaction.register(G) 把這款遊戲「登記」給選單（沒有這行，選單就看不到它）。'use strict' 是嚴格模式：打錯變數名稱會直接報錯，而不是默默建立新變數。
       這款遊戲的代號是 'layerdrink'：選單、成績、存檔都靠它；樣式在 css/games/reaction_layerdrink.css，裡面的 class 名稱一律以 layerdrink- 開頭。 */
    'use strict';

    var ID = 'layerdrink';                              /* 這款遊戲的代號：選單、成績、存檔、CSS class 前綴都用它 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 90 };  /* 成績規格：better（max＝越大越好、min＝越小越好）、decimals 小數位數、format 顯示格式、label 名稱、min／max 合理範圍（超出範圍的成績不會送排行榜） */
    var h = UI.h, kit = Reaction.kit;                   /* h：建立網頁元素的小工具；kit：闖關遊戲共用的工具箱 */

    /* ═══ 可以自己調的參數 ═══ */
    var RAMP_LEVELS = 30;                       /* 幾關之後難度到頂 */
    var LAYERS = [2, 5];                        /* 層數：第 1 關 → 到頂 */
    var VIEW_S = [3, 2];                        /* 看示範杯的時間（秒）：第 1 關 → 到頂 */
    var TOL = [15, 3];                          /* 容許的最大差（佔杯高的 %）：第 1 關 → 到頂 */
    var RATIO = [0.9, 0.5];                     /* 你的杯子杯底寬 ÷ 杯口寬：第 1 關 → 到頂（越小越像漏斗、液面上升速度變化越大） */
    var FILL_S = [8, 6];                        /* 一路倒下去，多少秒會倒滿你的杯子：第 1 關 → 到頂 */
    var MIN_FRAC = 0.1;                         /* 每一層至少佔杯高多少 */
    var GLASS_H = 200;                          /* 杯子的高度（px，畫面上） */
    var DEMO_W = 112, TOP_W = 132;              /* 示範杯的寬度、你的杯子的杯口寬度（px） */
    var BLEND = 0.045;                          /* 層與層之間的漸層帶有多厚（佔杯高的比例） */
    var MAX_LEVEL = 90;                             /* 最後一關：過了第 90 關就算全破（也是成績的上限） */
    var COLORS = [{ id: 'red', name: '紅' }, { id: 'yellow', name: '黃' }, { id: 'green', name: '綠' }, { id: 'blue', name: '藍' }, { id: 'purple', name: '紫' }];  /* 飲料可以疊的五種顏色（id 給程式用、name 給畫面用） */

    /* ═══ 純函式（也給 Node 測試用）═══ */
    function ramp(level, pair) { return kit.ramp(level, pair[0], pair[1], RAMP_LEVELS); }  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */
    function layersFor(level) { return Math.round(ramp(level, LAYERS)); }  /* Math.round：四捨五入成整數 */
    function viewMs(level) { return Math.round(ramp(level, VIEW_S) * 1000); }
    function tolFor(level) { return Math.round(ramp(level, TOL) * 10) / 10; }
    function ratioFor(level) { return Math.round(ramp(level, RATIO) * 1000) / 1000; }
    function fillS(level) { return Math.round(ramp(level, FILL_S) * 10) / 10; }
    /* 倒進杯子的體積到液面高度 y（0～1，佔杯高）時的累計體積：杯寬 w(y) = ratio + (1 − ratio)×y（以杯口寬為 1），截面積 ∝ w²，所以體積是 w² 的積分 */
    function volumeAt(y, ratio) { var d = 1 - ratio; return ratio * ratio * y + ratio * d * y * y + d * d * y * y * y / 3; }
    /* 反過來：累計體積 v 對應的液面高度（二分搜尋；v 超過整杯就回傳 1） */
    function heightAt(v, ratio) {
        if (v >= volumeAt(1, ratio)) return 1;
        var lo = 0, hi = 1;
        for (var i = 0; i < 50; i++) { var mid = (lo + hi) / 2; if (volumeAt(mid, ratio) < v) lo = mid; else hi = mid; }
        return (lo + hi) / 2;
    }
    /* 每秒倒進的體積（讓一路倒下去 fillTime 秒剛好倒滿你的杯子） */
    function flowRate(ratio, fillTime) { return volumeAt(1, ratio) / fillTime; }
    /* 兩杯的最大差：demo[i]、player[i] 都是第 i 層的厚度（佔杯高的比例）；回傳百分比（0～100） */
    function maxDiff(demo, player) {
        var m = 0; for (var i = 0; i < demo.length; i++) m = Math.max(m, Math.abs(demo[i] - (player[i] || 0)));  /* Math.abs：取絕對值（去掉負號） */
        return m * 100;
    }
    /* 由每層放手時的液面高度（累積）算每層厚度 */
    function thicknesses(bounds) { return bounds.map(function (b, i) { return b - (i ? bounds[i - 1] : 0); }); }  /* map：把陣列的每個元素轉換成別的東西，回傳新陣列 */
    /* 隨機分成 n 層，每層至少 MIN_FRAC、總和 1（用「先給每層最小值，剩下的隨機分配」）*/
    function splitLayers(n, rand) {
        rand = rand || Math.random;                     /* 沒有傳亂數函式就用 Math.random（測試時可以傳固定的亂數，結果才能重現） */
        for (var tr = 0; tr < 200; tr++) {
            var rest = 1 - n * MIN_FRAC, w = [], s = 0, i;
            for (i = 0; i < n; i++) { var x = -Math.log(1 - rand() * 0.999) + 0.25; w.push(x); s += x; }
            var f = w.map(function (x) { return MIN_FRAC + rest * x / s; });
            if (n < 2 || Math.max.apply(null, f) - Math.min.apply(null, f) > 0.08) return f;                 /* 不要每層一樣厚（那就不用記了） */
        }
        return Array.apply(null, { length: n }).map(function (x, i) { return 1 / n; });  /* Array.apply(null, Array(n)).map(...)：建立「0 到 n−1 的編號陣列」的常見寫法 */
    }
    /* 出一關：{ n, colors（色碼編號，下到上）, fracs（每層厚度）, ratio, rate（每秒倒進的體積）, fillS, tol, viewMs, level } */
    function makeLevel(level, rand) {
        rand = rand || Math.random;
        var n = layersFor(level), colors = kit.shuffle([0, 1, 2, 3, 4], rand).slice(0, n), ratio = ratioFor(level), fs = fillS(level);  /* kit.shuffle(陣列, rand)：把陣列隨機洗牌，回傳新陣列（不會動到原本的） */
        return { n: n, colors: colors, fracs: splitLayers(n, rand), ratio: ratio, rate: flowRate(ratio, fs), fillS: fs, tol: tolFor(level), viewMs: viewMs(level), level: level };
    }
    /* 完美的倒法：每層要按住多久（秒）——從 demo 的累計高度反推需要的累計體積，一層一層相減，再除以流量 */
    function perfectHolds(q) {
        var y = 0, prev = 0, out = [];
        q.fracs.forEach(function (f) { y += f; var v = volumeAt(Math.min(1, y), q.ratio); out.push((v - prev) / q.rate); prev = v; });  /* forEach：對陣列的每個元素各做一次 */
        return out;
    }
    /* 結算畫面的評語：依成績回傳一句話 */
    function rating(n) {
        if (n >= 15) return '調酒大師！';
        if (n >= 10) return '手感和記憶都很棒！';
        if (n >= 6) return '不錯喔！';
        if (n >= 3) return '再接再厲！';
        return '記住每層的高度比例，看液面放手！';
    }

    /* mount：選單按下這款遊戲時會呼叫它。把「闖關」的流程（第幾關、過關、失敗、結算、最佳紀錄）交給共用骨架 kit.run，我們只提供 setup（每一關怎麼畫）、rating（評語）等小零件。 */
    function mount(root, ctx) {
        kit.run(root, ctx, {
            id: ID, G: G, maxLevel: MAX_LEVEL, goodAt: 5, stageClass: 'layerdrink-stage',
            numText: function (v) { return v + ' 關'; },
            rating: rating,
            lines: function (S) { return ['通過 ' + S.cleared + ' 關']; },
            setup: setup
        });
    }

    /* 杯子（SVG）：glassTop／glassBottom 是杯口、杯底的寬（px）；回傳 { svg, setLayers(bounds, colors, cur) }
       bounds：每一層「上緣」的高度（0～1，由下往上累計）；cur：{ top, color }＝正在倒的那一層（上緣隨時間變高） */
    var gid = 0;
    function glass(parent, wTop, wBottom) {
        var W = 170, cx = W / 2, y0 = 12, y1 = y0 + GLASS_H, id = 'layerdrink-clip-' + (++gid);
        var svg = kit.svg('svg', { 'class': 'layerdrink-glass', viewBox: '0 0 ' + W + ' ' + (GLASS_H + 28), width: W, height: GLASS_H + 28 }, parent);  /* kit.svg(標籤, 屬性, 父元素)：建立 SVG 向量圖形元素（形狀、線條…），畫圖用，放大縮小不會糊 */
        var defs = kit.svg('defs', {}, svg), cp = kit.svg('clipPath', { id: id }, defs);
        var pts = (cx - wTop / 2) + ',' + y0 + ' ' + (cx + wTop / 2) + ',' + y0 + ' ' + (cx + wBottom / 2) + ',' + y1 + ' ' + (cx - wBottom / 2) + ',' + y1;
        kit.svg('polygon', { points: pts }, cp);
        kit.svg('polygon', { 'class': 'layerdrink-glass__bg', points: pts }, svg);                          /* 杯子裡淡淡的玻璃色（畫在液體後面，才不會把液體的顏色蓋淡） */
        var liquid = kit.svg('g', { 'clip-path': 'url(#' + id + ')' }, svg);
        kit.svg('polygon', { 'class': 'layerdrink-glass__edge', points: pts }, svg);
        kit.svg('rect', { 'class': 'layerdrink-glass__foot', x: cx - 30, y: y1 + 3, width: 60, height: 8, rx: 4 }, svg);
        function Y(f) { return y1 - GLASS_H * f; }
        return {
            svg: svg,
            setLayers: function (bounds, colors, cur) {
                liquid.innerHTML = '';                  /* innerHTML = ''：把元素裡面的東西全部清掉 */
                var prev = 0, list = bounds.map(function (b, i) { return { top: b, color: colors[i] }; });
                if (cur) list.push(cur);
                list.forEach(function (L, i) {
                    var yT = Y(L.top), yB = Y(prev);
                    var r = kit.svg('rect', { 'class': 'layerdrink-layer layerdrink-c--' + COLORS[L.color].id, x: 0, y: yT, width: W, height: Math.max(0, yB - yT) }, liquid);
                    prev = L.top;
                });
                /* 層與層之間一小段漸層（下面那層的顏色慢慢變成上面那層的顏色） */
                for (var i = 0; i < (window.Skin && Skin.FLAT ? 0 : list.length - 1); i++) {      /* 純色主題：層與層直接相接，不畫漸層 */
                    var b = list[i].top, gy = Y(b + BLEND), gh = GLASS_H * 2 * BLEND, gidn = 'layerdrink-gr-' + (++gid), g = kit.svg('linearGradient', { id: gidn, x1: 0, y1: 0, x2: 0, y2: 1 }, liquid);
                    kit.svg('stop', { offset: '0%', 'class': 'layerdrink-stop layerdrink-stop--' + COLORS[list[i + 1].color].id }, g); kit.svg('stop', { offset: '100%', 'class': 'layerdrink-stop layerdrink-stop--' + COLORS[list[i].color].id }, g);
                    kit.svg('rect', { x: 0, y: gy, width: W, height: gh, fill: 'url(#' + gidn + ')' }, liquid);
                }
            }
        };
    }

    /* setup(api)：每一關開始時呼叫一次，負責出題並把這一關的畫面建出來。api 是共用骨架給的工具：api.stage（這一關的畫面容器）、api.level（第幾關）、
       api.after（延遲執行，換關後自動作廢）、api.timer（倒數計時）、api.pass／api.fail（過關／失敗）。 */
    function setup(api) {
        var stage = api.stage, level = api.level;       /* stage：這一關的畫面容器（要畫的東西都放進去）；level：現在是第幾關 */
        var q = makeLevel(level, api.rand), n = q.n;
        api.info = q;                                   /* 把這一關的題目資料掛在 api.info，測試與 debug 用（玩家看不到） */
        var holds = perfectHolds(q);
        console.log('[照樣調一杯] 第 ' + level + ' 關：' + n + ' 層 ' + q.colors.map(function (c, i) { return COLORS[c].name + (q.fracs[i] * 100).toFixed(1) + '%'; }).join('、') + '（下到上）；杯底/杯口 ' + q.ratio + '；倒滿要 ' + q.fillS + ' 秒；容許最大差 ' + q.tol + '%；完美倒法每層按 ' + holds.map(function (t) { return t.toFixed(2); }).join('／') + ' 秒');  /* 在瀏覽器主控台（按 F12）印出這一關的出題內容，方便除錯與驗證 */

        var W = stage.clientWidth || 472, H = stage.clientHeight || 640;
        var field = h('div', { 'class': 'layerdrink-field' });
        stage.appendChild(field);                       /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
        var tip = h('div', { 'class': 'qz-note layerdrink-tip', text: '記住每一層的顏色和高度' });
        field.appendChild(tip);
        /* 左：示範杯（直筒）；右：你的杯子（上寬下窄） */
        var demoBox = h('div', { 'class': 'layerdrink-box' }), myBox = h('div', { 'class': 'layerdrink-box' });
        demoBox.style.cssText = 'left:' + (W / 2 - 190) + 'px;top:62px;'; myBox.style.cssText = 'left:' + (W / 2 + 20) + 'px;top:62px;';
        field.appendChild(demoBox); field.appendChild(myBox);
        demoBox.appendChild(h('div', { 'class': 'layerdrink-cap', text: '示範蠟燭' })); myBox.appendChild(h('div', { 'class': 'layerdrink-cap', text: '你的蠟燭' }));
        var demo = glass(demoBox, DEMO_W, DEMO_W), mine = glass(myBox, TOP_W, TOP_W * q.ratio);
        var cum = 0, demoBounds = q.fracs.map(function (f) { cum += f; return Math.min(1, cum); });
        demo.setLayers(demoBounds, q.colors);
        var stream = h('div', { 'class': 'layerdrink-stream' }); myBox.appendChild(stream);
        var info = h('div', { 'class': 'qz-note layerdrink-info', text: '' });
        info.style.top = (62 + GLASS_H + 70) + 'px';
        field.appendChild(info);
        /* 瓶子：五種顏色 */
        var bottles = h('div', { 'class': 'layerdrink-bottles' }), bEls = [];
        COLORS.forEach(function (c, i) { var b = h('div', { 'class': 'layerdrink-bottle layerdrink-c--' + c.id }, [h('div', { 'class': 'layerdrink-bottle__neck' }), h('div', { 'class': 'layerdrink-bottle__body', text: c.name })]); bottles.appendChild(b); bEls.push(b); });
        field.appendChild(bottles);

        var phase = 'view', step = 0, bounds = [], v = 0, y = 0, pouring = -1, done = false, ctl = [], loop = null;
        info.textContent = '看 ' + Math.round(q.viewMs / 1000) + ' 秒';  /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
        /* 杯子（which＝demo 或 mine）裡某個高度在特效層的位置 */
        function waxAt(which, f) { var o = Skin.sv(which.svg); return { x: o.x + 85 * o.k, y: o.y + (12 + GLASS_H * (1 - f)) * o.k, k: o.k }; }
        var fxOn = !!window.Skin, dripT = 0;
        if (fxOn) {
            Skin.fx().clear();
            /* 展示的時候示範蠟燭點著火 ＝ 看這一個；第一次玩再加上由下往上的號碼（倒的順序） */
            Skin.fx().play(q.viewMs, function (x, p, t) { if (phase !== 'view') return false; var o = waxAt(demo, demoBounds[n - 1]); flame(x, o.x, o.y, t, Math.min(1, p * 8, (1 - p) * 6)); });
            Skin.intro(api.my, 'layerdrink', 250, function (fx) { fx.play(q.viewMs - 350, function (x, p) { if (phase !== 'view') return false; var lo = 0; demoBounds.forEach(function (b, i) { var c = waxAt(demo, (lo + b) / 2), k = Skin.back(Skin.seg(p, 0.08 + i * 0.13, 0.2 + i * 0.13)); lo = b; if (k <= 0) return; x.globalAlpha = p > 0.9 ? (1 - p) / 0.1 : 1; Skin.circ(x, c.x - 82, c.y, 15 * k); x.fillStyle = '#7a4a2a'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 2.5; x.stroke(); x.fillStyle = '#fff'; x.font = '900 ' + Math.max(1, 19 * k).toFixed(0) + 'px "Noto Sans TC", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(i + 1), c.x - 82, c.y + 1); }); }); });
        }
        /* 結尾表演：一樣了＝兩個蠟燭一起點亮、灑花瓣；不一樣＝冒煙、滴蠟淚 */
        function candleEnd(ok) {
            lion(ok); if (!fxOn) return; var fx = Skin.fx(), topA = waxAt(demo, demoBounds[n - 1]), topB = waxAt(mine, bounds.length ? Math.max(0.02, bounds[bounds.length - 1]) : 0.02);
            if (ok) { fx.play(2600, function (x, p, t) { var a = Math.min(1, p * 9); flame(x, topA.x, topA.y, t, a); flame(x, topB.x, topB.y, t + 90, a); }); fx.burst('spark', topB.x, topB.y - 14, { n: 18, cs: ['#fff3c0', '#ffd84d'], s: [8, 16], v: [90, 300], g: 20, life: [0.5, 1.2] }); fx.rain('petal', { n: 34, cs: ['#c9a6e6', '#ffb3c8', '#ffe08a'] }); }
            else { for (var i = 0; i < 9; i++) api.my.after(i * 170, function () { fx.burst('puff', topB.x, topB.y - 8, { n: 2, cs: ['#b8b0a8', '#d8d2ca'], s: [10, 20], v: [20, 60], ang: -Math.PI / 2, spread: 0.6, g: -60, life: [0.8, 1.5] }); }); }
        }
        api.timer(q.viewMs, begin);                     /* 開始倒數（畫面上方的時間條）：時間到就呼叫後面那個函式 */
        function begin() {
            if (api.over) return;
            phase = 'pour'; demoBox.classList.add('layerdrink-box--hide'); tip.textContent = '照順序倒：按住蠟壺倒、放手停'; info.textContent = '第 1 層：' + COLORS[q.colors[0]].name + '色';  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
            mine.setLayers([], [], null);
            api.timer(20000 + n * 6000, function () { finish(true); });
            if (level === 1 && kit.once('layerdrink.hint')) kit.hintOn(stage, bEls[q.colors[0]], { mode: 'hold', delay: 500, text: '按住倒，到記得的高度放手' });  /* 操作提示（手指圖示指出該點哪裡）：玩家第一次按下就消失 */
        }
        /* 每個瓶子：按住開始倒（要是這一層該用的顏色，不然馬上結束）、放手結束這一層 */
        bEls.forEach(function (el, ci) {
            ctl[ci] = kit.hold(el, {
                down: function () {
                    if (phase !== 'pour' || done || api.over || pouring >= 0) return;
                    if (ci !== q.colors[step]) { wrongColor(ci); return; }
                    pouring = ci; el.classList.add('layerdrink-bottle--pour'); stream.className = 'layerdrink-stream layerdrink-stream--on layerdrink-c--' + COLORS[ci].id; Sfx.play('click');  /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
                    loop = api.my.loop(frame);          /* my.loop(函式)：每個畫面更新（約每秒 60 次）就執行一次函式；函式回傳 false 就停止 */
                },
                up: function () { if (pouring === ci) endLayer(); }
            });
        });
        function frame(now, dt) {
            if (pouring < 0 || done) return false;
            v += q.rate * Math.min(dt, 50) / 1000; y = heightAt(v, q.ratio);
            mine.setLayers(bounds, q.colors, { top: y, color: q.colors[step] });
            if (fxOn && now - dripT > 80) { dripT = now; var o = waxAt(mine, y); Skin.fx().burst('dot', o.x, o.y, { n: 2, cs: [getComputedStyle(stream).backgroundColor, '#ffffff'], s: [2.5, 5], v: [30, 110], ang: -Math.PI / 2, spread: 2, g: 460, life: [0.2, 0.45] }); }          // 蠟液落下時濺起小點
            if (y >= 1) { y = 1; endLayer(); return false; }
        }
        function endLayer() {
            if (pouring < 0) return;
            bEls[pouring].classList.remove('layerdrink-bottle--pour'); stream.className = 'layerdrink-stream'; pouring = -1; if (loop) loop.stop();
            bounds.push(y); mine.setLayers(bounds, q.colors, null); step++;
            if (step >= n || y >= 1) { finish(false); return; }
            info.textContent = '第 ' + (step + 1) + ' 層：' + COLORS[q.colors[step]].name + '色';
        }
        function wrongColor(ci) {
            done = true; phase = 'end'; api.stopTimer();
            ctl.forEach(function (c) { c.destroy(); });
            info.textContent = '第 ' + (step + 1) + ' 層要倒「' + COLORS[q.colors[step]].name + '」，你按了「' + COLORS[ci].name + '」';
            demoBox.classList.remove('layerdrink-box--hide'); bEls[q.colors[step]].classList.add('layerdrink-bottle--ok'); bEls[ci].classList.add('layerdrink-bottle--bad'); candleEnd(false);
            kit.flash(stage, false, api.my);            /* kit.flash(舞台, 對或錯, 計時器)：畫面閃一下綠光（答對）或紅光（答錯） */
            api.fail({ delay: 3200, lines: ['第 ' + (step + 1) + ' 層顏色錯了：要倒「' + COLORS[q.colors[step]].name + '」，你按了「' + COLORS[ci].name + '」', '顏色順序（下到上）：' + q.colors.map(function (c) { return COLORS[c].name; }).join('、')] });  /* api.fail({ delay, lines })：宣告「失敗」，delay 毫秒後進結算畫面，lines 是結算要多寫的說明行 */
        }
        /* 這一局結束：算出成績並進入結算畫面 */
        function finish(timeout) {
            if (done || api.over) return;
            done = true; phase = 'end'; api.stopTimer();
            if (pouring >= 0) { bEls[pouring].classList.remove('layerdrink-bottle--pour'); stream.className = 'layerdrink-stream'; pouring = -1; if (loop) loop.stop(); bounds.push(y); }
            ctl.forEach(function (c) { c.destroy(); });
            /* 沒倒完的層厚度算 0；最後一層以外都有放手的高度 */
            var thick = thicknesses(bounds), md = maxDiff(q.fracs, thick), ok = !timeout && md <= q.tol;
            mine.setLayers(bounds, q.colors, null); demoBox.classList.remove('layerdrink-box--hide');
            tip.textContent = '兩個蠟燭並排比一比'; candleEnd(ok);
            info.textContent = '最大差 ' + md.toFixed(4) + '%' + (ok ? '，一樣了！' : '（要在 ' + q.tol + '% 內）');
            kit.flash(stage, ok, api.my);
            if (ok) { api.pass({ delay: 2000 }); return; }  /* api.pass({ delay })：宣告「過關」，delay 毫秒後進下一關（最後一關則進結算） */
            var worst = 0; q.fracs.forEach(function (f, i) { if (Math.abs(f - (thick[i] || 0)) > Math.abs(q.fracs[worst] - (thick[worst] || 0))) worst = i; });
            api.fail({ delay: 3200, lines: ['最大差 ' + md.toFixed(4) + '%（要在 ' + q.tol + '% 內）', '差最多的是第 ' + (worst + 1) + ' 層（' + COLORS[q.colors[worst]].name + '）：示範 ' + (q.fracs[worst] * 100).toFixed(4) + '%、你倒了 ' + ((thick[worst] || 0) * 100).toFixed(4) + '%'] });
        }
        /* 驗證用：solve＝依完美倒法算出每層的累計高度，直接放進去結算；wrong＝第一層倒到一半就結束 */
        api.solve = function () {
            if (phase !== 'pour' || done) return;
            bounds = demoBounds.slice(); step = n; y = bounds[n - 1]; finish(false);  /* slice()：複製一份陣列（之後改複本，不會動到原本的資料） */
        };
        api.wrong = function () {
            if (phase !== 'pour' || done) return;
            bounds = [Math.min(1, q.fracs[0] * 0.5)]; y = bounds[0]; step = 1; finish(false);
        };
    }

    /* ═══ 主題外觀（V1.73）：手作香氛蠟燭 ═══ 分層飲料換成分層的蠟燭，瓶子換成倒蠟壺；做對了就點上火。 */
    var SKIN = {
        ink: 'dark', flat: true,
        bg: function (x, W, H) {
            /* 背景全部是配角：米色牆、一條層架、倒掛的乾燥花、淡色桌面 */
            var S = Skin, i; x.fillStyle = '#f8efe2'; x.fillRect(0, 0, W, H);
            S.wood(x, 0, H - 206, W, 206, { c: '#f1dcba', line: '#dcc094', n: 3, seed: 11 });
            S.side(function () {
                S.line(x, [[0, H - 206], [W, H - 206]], S.INK, 2.5);
                x.beginPath(); x.rect(-4, 392, W + 8, 18); S.box(x, '#d9ad78', 4);
                for (i = 0; i < 9; i++) {
                    if (i === 4) continue;                 // 中間留給「第幾關」與說明文字
                    var px = 26 + i * (W - 52) / 8, c = ['#b49ad0', '#e79aac', '#f0c66a'][i % 3];
                    S.line(x, [[px, 0], [px, 62]], '#b7bd96', 3);
                    [[0, 88], [-9, 78], [9, 78], [-5, 66], [5, 66]].forEach(function (q) { S.circ(x, px + q[0], q[1], 7); S.box(x, c, 3); });
                }
            });
        }
    };
    /* 燭火：芯底在 (px,py)；a 亮度 0～1 */
    function flame(x, px, py, t, a) { if (a <= 0) return; var S = Skin, f = Math.sin(t / 70) * 1.6 + Math.sin(t / 31), hgt = 28 * a + f; S.line(x, [[px, py + 9], [px, py - 5]], S.INK, 4); [[11, 1, '#ff9a2e'], [6, 0.6, '#ffe05a']].forEach(function (q, n) { var w = q[0] * a, k = hgt * q[1]; x.beginPath(); x.moveTo(px, py - 2); x.bezierCurveTo(px - w * 1.5, py - 6, px - w * 0.7, py - k * 0.7, px + f * 0.5, py - k - 2); x.bezierCurveTo(px + w * 0.9, py - k * 0.7, px + w * 1.4, py - 6, px, py - 2); x.closePath(); x.fillStyle = q[2]; x.fill(); if (!n) S.edge(x, 4 * a); }); }
    /* 過關、失敗：請吉祥物舞獅出場 */
    function lion(pass) {
        if (!window.Skin || !window.Mascot) return;
        var fx = Skin.fx(); Reaction.kit.ownLion(fx, { x: fx.W / 2, y: fx.H - 4, h: 176, moods: ['yeah'] });
    }
    /* ═══ 主題外觀結束 ═══ */

    /* 遊戲登記資料：id 代號、name 選單上的名稱、rule 玩法說明（**包起來的是粗體重點）、mount 進場函式、score 成績規格、test 給單元測試用的內部函式。 */
    var G = {
        skin: SKIN,                       // 主題外觀（背景與文字顏色；js/skin.js）
        id: ID,
        name: '照樣調一杯',
        rule: '工作台先展示一個分層的香氛蠟燭（各層顏色不同、高度也不同），幾秒後收走。**照記憶一層一層調出一樣的**：**按住那個顏色的蠟壺倒、放手停**，再換下一個顏色，由下往上、顏色順序要對（按錯蠟壺就結束）。倒完兩個並排，告訴你每一層最大差幾 %，在容許範圍內才過關。小心：**你的燭杯上寬下窄**，所以**越倒到上面，蠟面升得越慢**，要看著蠟面一邊估一邊放手！越後面，層數越多、杯子越像漏斗、容許的誤差越小！',
        mount: mount,
        score: SCORE,
        /* test：把內部函式與參數交給單元測試（test/reaction/ 底下的 t_*.js）使用，遊戲本身不會用到。 */
        test: {
            layersFor: layersFor, viewMs: viewMs, tolFor: tolFor, ratioFor: ratioFor, fillS: fillS, volumeAt: volumeAt, heightAt: heightAt, flowRate: flowRate, maxDiff: maxDiff, thicknesses: thicknesses, splitLayers: splitLayers, makeLevel: makeLevel, perfectHolds: perfectHolds, rating: rating,
            RAMP_LEVELS: RAMP_LEVELS, LAYERS: LAYERS, VIEW_S: VIEW_S, TOL: TOL, RATIO: RATIO, FILL_S: FILL_S, MIN_FRAC: MIN_FRAC, GLASS_H: GLASS_H, BLEND: BLEND, COLORS: COLORS, MAX_LEVEL: MAX_LEVEL
        }
    };
    /* 把這款遊戲登記給選單（沒有這行，選單就看不到它） */
    Reaction.register(G);
})();
