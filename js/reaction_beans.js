/* ═══════════════════════════════════════════════════════════════════
   reaction_beans.js — 秒反應・挑豆子（企劃 387；V1.38.0 改成關卡制、往盤子外面拖）
   樣式：css/games/reaction_beans.css（這款專屬的 class 一律以「beans-」開頭；共用元件在 css/reaction_common.css）
   阿嬤挑豆子。一盤紅豆裡混著別的東西。**用手指把紅豆以外的雜物（小石頭、綠豆、黑豆……）往盤子外面拖出去**，不用拖到哪裡、拖出盤緣就算。
   **把紅豆整顆拖出盤子就失敗**（只碰到或跨在盤緣上不算，放開就彈回原位）；每一關有時間限制，**時間內把盤子裡的雜物全部挑光就過關**，時間到才結束。成績＝通過幾關。
   ───────────────────────────────────────────────────────────────────
   · 這款遊戲考驗的是「快速辨識」與「手指拖曳」：玩家意見指出原本要把豆子拖進碗裡太麻煩，改成只要往外拖。
   · 玩家意見（2026-12）：紅鈕扣減少、鈕扣放大（太小很難挑）；紅鈕扣「整顆」拖出圓框才算失敗（取代扣秒）；
     鈕扣可以直接穿過盒緣拖出去（盤子縮到 400px，四周留空間給手指，以前盤子跟螢幕一樣寬，左右拖不出去）；
     拖曳中的陰影濾鏡在手機上會留下黑色殘影，拿掉。
   · 一盤豆子（makePlate）：總共 total 顆（16 → 40），其中雜物 junk 顆（5 → 12）。雜物分兩種：
       容易分的：小石頭（灰色、有稜角）、綠豆（綠色）、黑豆（黑色）；
       很像紅豆的（look-alike，比例 0 → 0.8）：紅色小石頭（顏色一樣、但形狀有稜角、沒有光澤）、暗紅色的花豆（顏色偏暗、有淺色斑點）、
       枸杞（顏色偏橘紅、兩頭尖尖、表面有皺紋，一端有淺色的蒂頭）。原本放的是「赤小豆」，玩家指出小紅豆也是紅豆，不能算雜物，換成枸杞。
     **豆子之間不會互相重疊**（placeBeans：用圓形的「占地」隨機擺放，每顆至少隔 GAP px；擺不下就改用六角形格子），盤子是 PLATE_D＝400px 的圓盤。
   · 難度（線性，第 1 關 → 第 RAMP_LEVELS 關）：豆子數 16 → 40、雜物 5 → 12 顆、像紅豆的雜物比例 0 → 0.8、每顆豆子的大小 40 → 32 px、
     每關的限時 20 → 30 秒（雜物越多、越像紅豆，給的時間越多）。
   · 拖曳：按住一顆豆子（豆子比手指高一點，才不會被手指擋住）往外拖，不用放開就判定：
     雜物的中心超出盤緣＝挑出一顆（消失）；紅豆整顆超出盤緣＝失敗（isFullyOut）。在盤子裡放開＝彈回原位，什麼都不發生。
   · 揭曉（時間到，或紅豆被拖出去）：盤子上剩下的雜物用紅圈標出；下面把「紅豆」和那幾種很像的雜物並排放大，寫出差在哪裡（顏色、形狀還是大小）。
     結算彈窗一定疊在揭曉畫面的上面（揭曉畫面的疊放層級被收在遊戲區裡，見 css/games/reaction_beans.css 的 .beans-field），按鈕點得到。
   · 成績意義改過（挑出幾顆 → 通過幾關）：玩家瀏覽器裡舊的最佳紀錄第一次進來會清掉；伺服器上的舊成績要清掉（見 README V1.38.0）。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    /* 新手導讀：整個檔案包在 (function () { ... })(); 裡（叫「立即執行函式」），裡面的變數都是這個檔案私有的，不會跟別的遊戲檔案的同名變數打架。
       檔案由上往下大致分成：① 參數區（標題寫著可以自己調整的參數：難度、秒數、文字大多在這）；② 純函式（只做計算、不碰畫面：出題、判斷對錯，單元測試直接測它們）；③ 畫面（mount 是進場、setup 是每一關開始時呼叫，負責把畫面建出來並處理點擊）。
       最後的 Reaction.register(G) 把這款遊戲「登記」給選單（沒有這行，選單就看不到它）。'use strict' 是嚴格模式：打錯變數名稱會直接報錯，而不是默默建立新變數。
       這款遊戲的代號是 'beans'：選單、成績、存檔都靠它；樣式在 css/games/reaction_beans.css，裡面的 class 名稱一律以 beans- 開頭。 */
    'use strict';

    var ID = 'beans';                                   /* 這款遊戲的代號：選單、成績、存檔、CSS class 前綴都用它 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 90 };  /* 成績規格：better（max＝越大越好、min＝越小越好）、decimals 小數位數、format 顯示格式、label 名稱、min／max 合理範圍（超出範圍的成績不會送排行榜） */
    var h = UI.h, kit = Reaction.kit;                   /* h：建立網頁元素的小工具；kit：闖關遊戲共用的工具箱 */

    /* ═══ 可以自己調的參數 ═══ */
    var RAMP_LEVELS = 30;                       /* 幾關之後難度到頂 */
    var TOTAL = [16, 40];                       /* 一盤總共幾顆豆子：第 1 關 → 到頂（四捨五入） */
    var JUNK = [5, 12];                         /* 雜物幾顆：第 1 關 → 到頂 */
    var LOOK = [0, 0.8];                        /* 雜物裡「很像紅豆」的比例：第 1 關 → 到頂 */
    var SIZE = [40, 32];                        /* 一顆豆子的大小（px）：第 1 關 → 到頂 */
    var TIME_S = [20, 30];                      /* 每一關的限時（秒）：第 1 關 → 到頂 */
    var PLATE_D = 400;                          /* 盤子的直徑（px）：比遊戲區（472）窄，四周要留空間把東西拖出去 */
    var PLATE_R = PLATE_D / 2;                  /* 盤子的半徑 */
    var RIM = 8;                                /* 盤緣的寬度（px，跟 css 的 .beans-plate border 一樣） */
    var GAP = 3;                                /* 兩顆豆子之間至少留幾 px 的縫 */
    var LIFT = 26;                              /* 拖曳時豆子比手指高一點（才不會被手指擋住）（px） */
    var DRAG_SCALE = 1.2;                       /* 拖曳中的豆子放大幾倍（跟 css 的 .beans-item--drag 一樣） */
    var ART_R = 9.2;                            /* 鈕扣圖在 24×24 格子裡的半徑 */
    var NEXT_MS = 600;                          /* 挑光一盤之後多久換下一關 */
    var END_MS = 3600;                          /* 時間到之後，揭曉畫面停多久才跳出結算 */
    var SOLVE_CAP = 12;                         /* 驗證用：api.solve 最多幫忙挑幾顆 */
    var MAX_LEVEL = 90;                             /* 最後一關：過了第 90 關就算全破（也是成績的上限） */
    /* 豆子的種類：good＝紅豆；easy＝容易分的雜物；look＝很像紅豆的雜物；diff＝跟紅豆差在哪 */
    var EASY = ['stone', 'mung', 'black'], LOOKS = ['redstone', 'pinto', 'goji'];
    var DIFF = {                                    /* 每種雜物跟紅豆差在哪（答錯時顯示的說明文字） */
        stone: '銀色的鐵絲', mung: '綠色的', black: '黑色的',
        redstone: '顏色一樣紅，但只有兩個孔（要留下的是四個孔）',
        pinto: '顏色偏暗紅，邊緣像花瓣一樣一圈波浪',
        goji: '顏色偏橘紅，形狀是長圓形'
    };
    var NAME = { red: '紅鈕扣', stone: '迴紋針', mung: '綠鈕扣', black: '黑鈕扣', redstone: '兩孔鈕扣', pinto: '花邊鈕扣', goji: '長圓鈕扣' };  /* 每種豆子（雜物）的中文名稱 */

    /* ═══ 純函式（也給 Node 測試用）═══ */
    function ramp(pair, level) { return kit.ramp(level, pair[0], pair[1], RAMP_LEVELS); }  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */
    function totalFor(level) { return Math.round(ramp(TOTAL, level)); }  /* Math.round：四捨五入成整數 */
    function junkFor(level) { return Math.max(1, Math.round(ramp(JUNK, level))); }
    function lookFor(level) { return Math.round(ramp(LOOK, level) * 1000) / 1000; }
    function sizeFor(level) { return Math.round(ramp(SIZE, level) * 10) / 10; }
    function timeMs(level) { return Math.round(ramp(TIME_S, level) * 1000); }
    /* 一顆豆子占的圓形半徑（畫出來的形狀最遠約 0.625 倍的豆子大小，再多一點點） */
    function beanRadius(size) { return Math.round(size * 0.64 * 10) / 10; }
    /* 盤子裡可以放豆子「中心」的範圍半徑（豆子整顆都要在盤緣裡面） */
    function centerRadius(size) { return PLATE_R - RIM - beanRadius(size); }
    /* 六角形格子：相鄰距離 sp，覆蓋半徑 R 的圓，回傳全部的格子（座標以盤心為原點） */
    function hexSlots(R, sp) {
        var rowH = sp * Math.sqrt(3) / 2, out = [], rows = Math.floor(R / rowH);  /* Math.floor：無條件捨去成整數 */
        for (var r = -rows; r <= rows; r++) {
            var y = r * rowH, off = (Math.abs(r) % 2) ? sp / 2 : 0;  /* Math.abs：取絕對值（去掉負號） */
            for (var x = -Math.floor(R / sp) * sp - off; x <= R; x += sp) if (Math.hypot(x, y) <= R) out.push([x, y]);
        }
        return out;
    }
    /* 豆子的位置：n 顆、互不重疊（中心距離 ≥ 2 × 半徑 ＋ GAP；擺不下就只要不重疊 ≥ 2 × 半徑；再不行改用六角形格子）。回傳 [[x, y], …]（盤心為原點） */
    function placeBeans(n, size, rand) {
        rand = rand || Math.random;                     /* 沒有傳亂數函式就用 Math.random（測試時可以傳固定的亂數，結果才能重現） */
        var r = beanRadius(size), R = centerRadius(size), pts = [];
        var gaps = [2 * r + GAP, 2 * r];
        for (var i = 0; i < n; i++) {
            var p = null;
            for (var g = 0; g < gaps.length && !p; g++) {
                var d2 = gaps[g] * gaps[g];
                for (var tr = 0; tr < 400; tr++) {
                    var a = rand() * 2 * Math.PI, dd = Math.sqrt(rand()) * R, x = dd * Math.cos(a), y = dd * Math.sin(a), ok = true;  /* Math.sqrt：開根號（算兩點距離時常用：勾股定理） */
                    for (var q = 0; q < pts.length; q++) { var dx = pts[q][0] - x, dy = pts[q][1] - y; if (dx * dx + dy * dy < d2) { ok = false; break; } }
                    if (ok) { p = [x, y]; break; }
                }
            }
            if (!p) return kit.shuffle(hexSlots(R, 2 * r + GAP), rand).slice(0, n);        /* 保底：格子一定放得下（格子數 > 150） */
            pts.push(p);
        }
        return pts;
    }
    /* 做一盤：{ level, size, items（[{ id, type, good, x, y, rot }]，座標以盤心為原點）, junk（雜物顆數）, total } */
    function makePlate(level, rand) {
        rand = rand || Math.random;
        var total = totalFor(level), k = junkFor(level), size = sizeFor(level), nLook = Math.round(k * lookFor(level)), types = [], i;
        for (i = 0; i < total - k; i++) types.push('red');
        for (i = 0; i < nLook; i++) types.push(kit.pick(LOOKS, rand));  /* kit.pick(陣列, rand)：從陣列隨機挑一個元素 */
        for (i = 0; i < k - nLook; i++) types.push(kit.pick(EASY, rand));
        types = kit.shuffle(types, rand);               /* kit.shuffle(陣列, rand)：把陣列隨機洗牌，回傳新陣列（不會動到原本的） */
        var pts = placeBeans(total, size, rand);
        var items = types.map(function (t, id) {        /* map：把陣列的每個元素轉換成別的東西，回傳新陣列 */
            return { id: id, type: t, good: t === 'red', x: Math.round(pts[id][0] * 10) / 10, y: Math.round(pts[id][1] * 10) / 10, rot: Math.round(rand() * 180) };
        });
        return { level: level, size: size, items: items, junk: k, total: total };
    }
    /* 這個位置（盤心為原點）算不算已經拖出盤子：中心超出盤子的外緣 */
    function isOut(x, y) { return Math.hypot(x, y) > PLATE_R; }
    /* 畫面上一顆豆子占幾 px（畫圖用的方框邊長） */
    function drawSize(size) { return Math.round(size * 1.5); }
    /* 整顆（拖曳中看到的大小）都離開盤子了沒：紅豆要整顆拖出去才算 */
    function isFullyOut(x, y, size) { return Math.hypot(x, y) >= PLATE_R + drawSize(size) * ART_R / 24 * DRAG_SCALE; }
    /* 一盤裡剩下的雜物 */
    function junkLeft(plate, removed) { return plate.items.filter(function (it) { return !it.good && !removed[it.id]; }); }  /* filter：留下符合條件的元素，回傳新陣列 */
    /* 兩兩之間最近的「中心距離減去兩顆的半徑」（≥ 0 就是沒有重疊；測試用） */
    function minClearance(plate) {
        var r = beanRadius(plate.size), m = Infinity;
        for (var i = 0; i < plate.items.length; i++) for (var j = i + 1; j < plate.items.length; j++) {
            m = Math.min(m, Math.hypot(plate.items[i].x - plate.items[j].x, plate.items[i].y - plate.items[j].y) - 2 * r);
        }
        return m;
    }
    /* 結算畫面的評語：依成績回傳一句話 */
    function rating(n) {
        if (n >= 40) return '挑豆子達人！';
        if (n >= 25) return '眼力超強！';
        if (n >= 12) return '不錯喔！';
        if (n >= 5) return '再接再厲！';
        return '只挑出不要的！';
    }

    /* mount：選單按下這款遊戲時會呼叫它。把「闖關」的流程（第幾關、過關、失敗、結算、最佳紀錄）交給共用骨架 kit.run，我們只提供 setup（每一關怎麼畫）、rating（評語）等小零件。 */
    function mount(root, ctx) {
        /* V1.38.0：成績從「挑出幾顆」變成「通過幾關」，舊的最佳紀錄不能比，第一次進來清掉。
           不用 Reaction.migrateBest：它看到 .sync 記號（現行版本寫的最佳紀錄都有）就當成新單位、不會清。 */
        var flag = Reaction.bestKey(ID) + '.v138';
        if (!UI.store.get(flag, false)) {               /* UI.store.get／set：讀寫 localStorage（關掉瀏覽器也會記住的資料） */
            UI.store.set(Reaction.bestKey(ID), null);
            UI.store.set(Reaction.bestKey(ID) + '.sync', false);
            UI.store.set(flag, true);
        }
        kit.run(root, ctx, {
            id: ID, G: G, maxLevel: MAX_LEVEL, goodAt: 8, stageClass: 'beans-stage',
            numText: function (v) { return v + ' 關'; },
            rating: rating,
            lines: function (S) { return ['通過 ' + S.cleared + ' 關']; },
            setup: setup
        });
    }

    /* 一顆豆子的 SVG（viewBox −12～12）：依種類畫形狀；rot＝旋轉角度 */
    function beanSvg(type, size, rot, parent, seed) {
        var s = drawSize(size), svg = kit.svg('svg', { 'class': 'beans-bean beans-t-' + type, viewBox: '-12 -12 24 24', width: s, height: s }, parent);  /* kit.svg(標籤, 屬性, 父元素)：建立 SVG 向量圖形元素（形狀、線條…），畫圖用，放大縮小不會糊 */
        var g = kit.svg('g', { transform: 'rotate(' + rot + ')' }, svg);
        function ell(rx, ry, cls) { return kit.svg('ellipse', { 'class': cls, cx: 0, cy: 0, rx: rx, ry: ry }, g); }
        function poly(r0, r1, cls) { var pts = [], nv = 7, sd = seed || 1; for (var i = 0; i < nv; i++) { var a = i / nv * 6.283, rr = r0 + (r1 - r0) * (((Math.sin(sd * 12.9898 + i * 78.233) * 43758.5453) % 1 + 1) % 1); pts.push((rr * Math.cos(a)).toFixed(2) + ',' + (rr * Math.sin(a)).toFixed(2)); } return kit.svg('polygon', { 'class': cls, points: pts.join(' ') }, g); }
        if (type === 'red') { ell(10, 7, 'beans-red'); ell(3.4, 1.7, 'beans-shine').setAttribute('transform', 'translate(-3,-2.5)'); }  /* setAttribute：設定元素的 HTML 屬性（例如 aria-label、data-xxx） */
        else if (type === 'goji') {                  /* 枸杞：兩頭尖的紡錘形＋兩條皺紋＋一端淺色的蒂頭 */
            kit.svg('path', { 'class': 'beans-goji', d: 'M-10,0 C-7,-4.6 -1,-5.6 4,-4.4 C7.6,-3.3 9.4,-1.5 10,0 C9.4,1.5 7.6,3.3 4,4.4 C-1,5.6 -7,4.6 -10,0 Z' }, g);
            kit.svg('path', { 'class': 'beans-wrinkle', d: 'M-6.5,-1.6 Q-2,0.6 1,-1.4 T7,-0.8 M-5,2 Q-1,0.8 2,2.4 T6,1.8' }, g);
            kit.svg('circle', { 'class': 'beans-spot', cx: -8.8, cy: 0, r: 1.4 }, g);
        }
        else if (type === 'pinto') { ell(10, 7, 'beans-pinto'); [[-4, -1.5], [2, 2], [5, -2.5]].forEach(function (d) { kit.svg('circle', { 'class': 'beans-spot', cx: d[0], cy: d[1], r: 1.3 }, g); }); }  /* forEach：對陣列的每個元素各做一次 */
        else if (type === 'mung') { ell(7.4, 6.4, 'beans-mung'); ell(2.6, 1.4, 'beans-shine').setAttribute('transform', 'translate(-2.5,-2.2)'); }
        else if (type === 'black') { ell(8.4, 6.4, 'beans-black'); ell(2.6, 1.3, 'beans-shine').setAttribute('transform', 'translate(-2.5,-2.2)'); }
        else if (type === 'redstone') poly(6, 10, 'beans-redstone');
        else poly(5.5, 10, 'beans-stone');
        /* 主題：原本的形狀留著當「可以點到的範圍」（看不見），上面貼鈕扣的圖 */
        if (window.Skin) { svg.classList.add('beans-bean--art'); kit.svg('image', { href: artUrl(type), x: -12, y: -12, width: 24, height: 24 }, g); }
        return svg;
    }

    /* setup(api)：每一關開始時呼叫一次，負責出題並把這一關的畫面建出來。api 是共用骨架給的工具：api.stage（這一關的畫面容器）、api.level（第幾關）、
       api.after（延遲執行，換關後自動作廢）、api.timer（倒數計時）、api.pass／api.fail（過關／失敗）。 */
    function setup(api) {
        var stage = api.stage, level = api.level;       /* stage：這一關的畫面容器（要畫的東西都放進去）；level：現在是第幾關 */
        var W = stage.clientWidth || 472;
        var plate = makePlate(level, api.rand), removed = {}, els = {}, phase = 'play', drag = null, left = plate.junk, lostRed = false;
        api.info = { get plate() { return plate; }, get removed() { return removed; }, get phase() { return phase; }, get left() { return left; }, get lostRed() { return lostRed; } };
        api.setInfo('還剩 ' + left + ' 顆');
        console.log('[挑豆子] 第 ' + level + ' 關：' + plate.total + ' 顆，雜物 ' + plate.junk + '（像紅豆的 ' + plate.items.filter(function (it) { return LOOKS.indexOf(it.type) >= 0; }).length + '），限時 ' + (timeMs(level) / 1000) + ' 秒');  /* 在瀏覽器主控台（按 F12）印出這一關的出題內容，方便除錯與驗證 */

        var field = h('div', { 'class': 'beans-field' });
        stage.appendChild(field);                       /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
        var tip = h('div', { 'class': 'qz-note beans-tip', text: '留下四孔圓紅鈕扣，其他拖出去' });
        field.appendChild(tip);
        var pcx = Math.round(W / 2), pcy = 50 + PLATE_R;
        var plateEl = h('div', { 'class': 'beans-plate' }); plateEl.style.cssText = 'left:' + (pcx - PLATE_R) + 'px;top:' + (pcy - PLATE_R) + 'px;width:' + PLATE_D + 'px;height:' + PLATE_D + 'px;'; field.appendChild(plateEl);
        var layer = h('div', { 'class': 'beans-layer' }); layer.style.cssText = 'left:' + pcx + 'px;top:' + pcy + 'px;'; field.appendChild(layer);
        var info = h('div', { 'class': 'qz-note beans-info', text: '' }); field.appendChild(info);
        var sz = drawSize(plate.size);

        plate.items.forEach(function (it, i) {
            var el = h('div', { 'class': 'beans-item' });
            el.style.cssText = 'left:' + (it.x - sz / 2) + 'px;top:' + (it.y - sz / 2) + 'px;width:' + sz + 'px;height:' + sz + 'px;z-index:' + (i + 1) + ';';
            el.dataset.id = String(it.id); beanSvg(it.type, plate.size, it.rot, el, it.id + 1); layer.appendChild(el); els[it.id] = el;
        });
        /* 開場示範：鈕扣倒進盒子裡（CSS 動畫），盒子外圍亮起一圈往外的箭頭＝雜物要往外拖 */
        if (window.Skin) {
            layer.classList.add('beans-layer--pour');
            Skin.intro(api.my, 'beans', 700, function (fx) {
                var c = Skin.at(plateEl, 0.5, 0.5);
                fx.play(1700, function (x, p) {
                    if (phase !== 'play' || drag) return false;
                    var q = (p * 2) % 1, a = Math.sin(p * Math.PI); x.globalAlpha = a; x.strokeStyle = '#ffffff'; x.lineWidth = 7; x.lineCap = 'round'; x.lineJoin = 'round';
                    for (var i = 0; i < 12; i++) Skin.at0(x, c.x, c.y, i * Math.PI / 6, 1, function () { var r = PLATE_R - 34 + q * 26; x.beginPath(); x.moveTo(r - 9, -11); x.lineTo(r + 2, 0); x.lineTo(r - 9, 11); x.strokeStyle = Skin.INK; x.lineWidth = 10; x.stroke(); x.strokeStyle = '#ffffff'; x.lineWidth = 5; x.stroke(); });
                });
            });
        }
        if (level === 1 && kit.once('beans.hint3')) {   /* kit.once(key)：同一個頁面只有第一次回傳 true（用來讓提示只出現一次） */
            var j = plate.items.filter(function (it) { return !it.good; })[0];
            if (j) {
                var d = Math.hypot(j.x, j.y) || 1, ux = j.x / d, uy = j.y / d || -1;
                kit.hintOn(stage, null, { mode: 'drag', x: pcx + j.x, y: pcy + j.y, dx: ux * (PLATE_R + 30) - j.x, dy: uy * (PLATE_R + 30) - j.y, delay: 600, text: '把雜物往盒子外面拖' });  /* 操作提示（手指圖示指出該點哪裡）：玩家第一次按下就消失 */
            }
        }

        /* 拖曳：按住一顆豆子 → 跟著手指（比手指高一點）→ 雜物中心超出盤緣＝挑出；紅豆整顆超出盤緣＝失敗；沒出去就放開＝彈回原位 */
        field.addEventListener('pointerdown', function (e) {  /* 指標事件（pointer）：手指與滑鼠通用，分成按下、移動、放開三種 */
            if (phase !== 'play' || api.over || drag) return;
            var t = e.target.closest ? e.target.closest('.beans-item') : null; if (!t) return;
            e.preventDefault(); try { field.setPointerCapture(e.pointerId); } catch (err) { }  /* preventDefault：取消瀏覽器的預設動作（例如拖曳時的捲動、文字選取） */
            var id = +t.dataset.id, it = plate.items.filter(function (q) { return q.id === id; })[0], el = els[id];
            drag = { pid: e.pointerId, id: id, it: it, el: el }; el.classList.add('beans-item--drag'); el.style.zIndex = '9999'; moveTo(e);  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
        });
        function moveTo(e) {
            var p = kit.localPt(e, field), x = p.x - pcx, y = p.y - LIFT - pcy;                  /* 豆子中心（盤心為原點，已換算舞台縮放）：比手指高 LIFT */
            drag.el.style.left = (x - sz / 2) + 'px'; drag.el.style.top = (y - sz / 2) + 'px';
            if (drag.it.good ? isFullyOut(x, y, plate.size) : isOut(x, y)) throwOut(drag, x, y);
        }
        field.addEventListener('pointermove', function (e) { if (drag && e.pointerId === drag.pid) moveTo(e); });
        function release(e, cancel) {
            if (!drag || e.pointerId !== drag.pid) return;
            var d = drag; drag = null; d.el.classList.remove('beans-item--drag'); back(d.it);
        }
        field.addEventListener('pointerup', function (e) { release(e, false); });
        field.addEventListener('pointercancel', function (e) { release(e, true); });
        function back(it) { var el = els[it.id]; el.style.left = (it.x - sz / 2) + 'px'; el.style.top = (it.y - sz / 2) + 'px'; el.style.zIndex = String(plate.items.indexOf(it) + 1); }  /* indexOf：找元素在陣列（或字串）裡的位置，找不到回傳 −1（所以 < 0 代表「不在裡面」） */

        /* 豆子被拖出盤子：雜物＝挑出（消失）；紅豆（整顆出去）＝失敗。這一次拖曳到此結束（drag 清掉，手指還按著也不會再動它） */
        function throwOut(d, x, y) {
            if (drag !== d) return;
            drag = null; d.el.classList.remove('beans-item--drag');
            if (d.it.good) { loseRed(x, y); return; }
            pickOut(d.it);
        }
        function pickOut(it) {
            if (phase !== 'play' || removed[it.id]) return;
            if (window.Skin) flyOff(it.type, Skin.at(els[it.id], 0.5, 0.5), sz);
            removed[it.id] = true; els[it.id].classList.add('beans-item--gone'); left--; api.setInfo('還剩 ' + left + ' 顆'); Sfx.play('click');  /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
            if (left === 0) {
                phase = 'next'; info.textContent = '整理好了！'; info.classList.remove('beans-info--bad');
                if (window.Skin) {          // 過關：剩下的紅鈕扣從左到右跳一次波浪舞，盒子上方灑鈕扣
                    plate.items.forEach(function (q) { if (q.good) { els[q.id].style.animationDelay = Math.round((q.x + PLATE_R) * 1.1) + 'ms'; els[q.id].classList.add('beans-item--joy'); } });
                    var c1 = Skin.at(plateEl, 0.5, 0.5); Skin.fx().burst('button', c1.x, c1.y, { n: 22, s: [8, 15], v: [260, 560] }); Skin.fx().burst('star', c1.x, c1.y, { n: 14, cs: ['#ffd84d', '#fff3b0'], s: [8, 14], v: [160, 420] });
                    lion(true);
                }
                api.pass({ delay: NEXT_MS, reveal: window.Skin ? 1000 : 0 });           /* api.pass({ delay })：宣告「過關」，delay 毫秒後進下一關（最後一關則進結算） */
            }
        }
        /* 紅豆被整顆拖出去（停在 x, y）：圈出那一顆，直接揭曉 */
        function loseRed(x, y) {
            if (phase !== 'play' || api.over) return;
            lostRed = true; api.stopTimer(); Sfx.play('bad');
            plateEl.classList.add('beans-plate--hit');
            ring(x, y, 'beans-ring beans-ring--red');
            reveal('第 ' + level + ' 關：要留下的紅鈕扣被拖出盒子了');
        }
        function ring(x, y, cls) {
            var c = h('div', { 'class': cls }), rs = Math.round(plate.size * 2.4);
            c.style.cssText = 'left:' + (x - rs / 2) + 'px;top:' + (y - rs / 2) + 'px;width:' + rs + 'px;height:' + rs + 'px;';
            layer.appendChild(c);
        }
        /* 時間到 */
        function timeUp() {
            if (phase !== 'play' || api.over) return;
            reveal('時間到！第 ' + level + ' 關還剩 ' + junkLeft(plate, removed).length + ' 顆雜物（紅圈）');
        }
        /* 失敗揭曉：標出剩下的雜物，並排放大「紅豆」和很像的雜物，停一下再跳出結算 */
        function reveal(why) {
            var rest = junkLeft(plate, removed);
            phase = 'end'; drag = null;
            rest.forEach(function (j) { ring(j.x, j.y, 'beans-ring'); });
            var types = {}; rest.forEach(function (j) { types[j.type] = 1; });
            var showTypes = LOOKS.filter(function (t) { return types[t]; }).concat(EASY.filter(function (t) { return types[t]; })).slice(0, 3);
            if (!showTypes.length) showTypes = LOOKS.slice(0, 3);
            showCompare(showTypes);
            tip.textContent = why; tip.classList.add('beans-tip--bad'); info.textContent = ''; kit.flash(stage, false, api.my);          /* 結果寫在最上面的提示列（下面要留給「紅豆 VS 雜物」的並排比較） */
            api.fail({ delay: END_MS, lines: [why, '要留下的是紅色、圓形、四個孔的鈕扣', showTypes.map(function (t) { return NAME[t] + '：' + DIFF[t]; }).join('；')] });  /* api.fail({ delay, lines })：宣告「失敗」，delay 毫秒後進結算畫面，lines 是結算要多寫的說明行 */
        }
        function showCompare(showTypes) {
            var box = h('div', { 'class': 'beans-cmp' }), row = function (t, label) { var c = h('div', { 'class': 'beans-cmp__c' }); var sv = h('div', { 'class': 'beans-cmp__s' }); beanSvg(t, 32, 20, sv, 3); c.appendChild(sv); c.appendChild(h('div', { 'class': 'beans-cmp__n', text: label })); return c; };
            box.style.top = (pcy + PLATE_R + 6) + 'px';
            box.appendChild(row('red', '紅鈕扣'));
            box.appendChild(h('div', { 'class': 'beans-cmp__vs', text: 'VS' }));
            showTypes.forEach(function (t) { var c = row(t, NAME[t]); c.appendChild(h('div', { 'class': 'beans-cmp__d', text: t === 'redstone' ? '有稜角、沒光澤' : t === 'pinto' ? '偏暗、有斑點' : t === 'goji' ? '兩頭尖、皺皺的' : DIFF[t] })); box.appendChild(c); });
            field.appendChild(box);
        }
        /* 這一關的限時 */
        api.timer(timeMs(level), timeUp);
        /* 驗證用：api.solve＝直接把一顆雜物拖出盤子（每次呼叫挑一顆，最多 SOLVE_CAP 顆）；api.wrong＝把一顆紅豆拖出盤子（失敗） */
        api.solve = function () { if (phase !== 'play' || SOLVE_CAP <= plate.junk - left) return; var j = junkLeft(plate, removed)[0]; if (j) pickOut(j); };
        api.wrong = function () { if (phase !== 'play') return; var r = plate.items.filter(function (it) { return it.good; })[0]; if (!r) return; var x = PLATE_R + 30; els[r.id].style.left = (x - sz / 2) + 'px'; els[r.id].style.top = (-sz / 2) + 'px'; loseRed(x, 0); };
    }

    /* ═══ 主題外觀（V1.73）：鈕扣盒大整理 ═══
       豆子換成鈕扣：好的是「紅色、圓形、四個孔」的鈕扣，其他都是雜物。大小與可以點到的範圍跟原本的豆子一樣。 */
    var SKIN = {
        ink: 'dark', flat: true,
        bg: function (x, W, H) {
            var S = Skin; S.wood(x, 0, 0, W, H, { c: '#f7e9cf', line: '#e3cda8', n: 6, seed: 4 });
            /* 右下角的線軸、左下角的針插、散落的線：都是配角，細線＋淡彩 */
            S.side(function () {
                x.beginPath(); x.moveTo(404, 690); x.bezierCurveTo(330, 640, 300, 760, 210, 716); x.bezierCurveTo(150, 690, 180, 650, 120, 664); x.strokeStyle = S.tone('#d8433b'); x.lineWidth = 2.6; x.lineCap = 'round'; x.stroke();
                S.spool(x, 424, 694, 1.35, '#d8433b'); S.spool(x, 470, 652, 0.9, '#5a8fc4');
                S.ell(x, 66, 708, 52, 40); S.box(x, '#e8839a', 4);
                for (var i = 0; i < 6; i++) { x.beginPath(); x.moveTo(66, 700); x.quadraticCurveTo(66 + Math.cos(i * 1.05) * 30, 700 + Math.sin(i * 1.05) * 30, 66 + Math.cos(i * 1.05) * 50, 708 + Math.sin(i * 1.05) * 38); S.edge(x, 2.4); }
                [[50, 690, '#f7cf3e'], [82, 684, '#5a8fc4'], [70, 712, '#4fae62'], [40, 716, '#ffffff']].forEach(function (q) { S.line(x, [[q[0], q[1]], [q[0] + (q[0] - 66) * 0.5, q[1] - 30]], S.INK, 1.8); S.circ(x, q[0] + (q[0] - 66) * 0.5, q[1] - 31, 5); S.box(x, q[2], 3); });
            });
        }
    };
    var RED = '#d5342c';
    /* 每一種東西畫在 24×24 的格子裡（跟原本的豆子同一個座標；半徑都在 10 以內） */
    var ART = {
        red: function (x) { Skin.button(x, 0, 0, 9.2, RED, 4); },
        redstone: function (x) { Skin.button(x, 0, 0, 9.2, RED, 2); },                                             // 同樣的紅，只有兩個孔
        pinto: function (x) { var S = Skin; x.beginPath(); for (var i = 0; i <= 80; i++) { var a = i / 80 * S.TAU, r = 8.4 + Math.cos(a * 6) * 1.3; if (i) x.lineTo(Math.cos(a) * r, Math.sin(a) * r); else x.moveTo(9.7, 0); } x.closePath(); S.box(x, '#b8283a', 2.2); x.fillStyle = S.INK; [[-2.3, -2.3], [2.3, -2.3], [-2.3, 2.3], [2.3, 2.3]].forEach(function (q) { S.circ(x, q[0], q[1], 1.2); x.fill(); }); },   // 花瓣邊
        goji: function (x) { var S = Skin; S.rr(x, -9.2, -6.6, 18.4, 13.2, 6); S.box(x, '#ee5a2c', 2.2); x.fillStyle = S.INK; [[-2.8, -1.9], [2.8, -1.9], [-2.8, 1.9], [2.8, 1.9]].forEach(function (q) { S.circ(x, q[0], q[1], 1.15); x.fill(); }); },   // 長圓形、偏橘
        mung: function (x) { Skin.button(x, 0, 0, 8.6, '#4fae62', 4); },
        black: function (x) { Skin.button(x, 0, 0, 8.8, '#3c3a44', 4); },
        stone: function (x) { var S = Skin; x.lineCap = x.lineJoin = 'round'; [[S.INK, 3.6], ['#dfe6ec', 1.5]].forEach(function (q) { x.strokeStyle = q[0]; x.lineWidth = q[1]; x.beginPath(); x.moveTo(4.5, -2.4); x.lineTo(-4.4, -2.4); x.arc(-4.4, 0.4, 2.8, Math.PI * 1.5, Math.PI * 0.5, true); x.lineTo(5.4, 3.2); x.arc(5.4, -0.8, 4, Math.PI * 0.5, Math.PI * 1.5, true); x.lineTo(-6, -4.8); x.stroke(); }); }   // 迴紋針
    };
    function artUrl(type) { return Skin.sprite('beans-' + type, 24, 24, function (x) { x.translate(12, 12); ART[type](x); }, 5); }
    /* 拿走的雜物：沿著拋物線飛出去、越來越小 */
    function flyOff(type, p0, sz) {
        var im = new Image(); im.src = artUrl(type);
        var d = p0.x < 250 ? -1 : 1, vx = d * (120 + Math.random() * 120), rot = d * (6 + Math.random() * 6);
        Skin.fx().play(800, function (x, p, t) { var s = t / 1000; x.globalAlpha = 1 - p * p; Skin.at0(x, p0.x + vx * s, p0.y - 260 * s + 620 * s * s, rot * s, 1.4, function () { x.drawImage(im, -sz / 2, -sz / 2, sz, sz); }); });
        Skin.fx().burst('spark', p0.x, p0.y, { n: 7, cs: ['#ffffff', '#ffe9a0'], s: [5, 10], v: [60, 170], g: 0, life: [0.3, 0.6] });
    }
    /* 吉祥物舞獅：過關站在盒子下面跳舞；時間到了就哭（那時中間有大圖對照，站在左下角、小一點） */
    function lion(pass) {
        if (!window.Skin || !window.Mascot) return;
        if (pass) Reaction.kit.ownLion(Skin.fx(), { x: 412, h: 170, moods: ['yeah'] });          // 站右邊，不要擋到正中間的「整理好了！」
        else Reaction.kit.ownLion(Skin.fx(), { x: 76, h: 150 });
    }
    /* ═══ 主題外觀結束 ═══ */

    /* 遊戲登記資料：id 代號、name 選單上的名稱、rule 玩法說明（**包起來的是粗體重點）、mount 進場函式、score 成績規格、test 給單元測試用的內部函式。 */
    var G = {
        skin: SKIN,                       // 主題外觀（背景與文字顏色；js/skin.js）
        id: ID,
        name: '挑豆子',
        rule: '縫紉盒裡的鈕扣混在一起了。要留下的是**紅色、圓形、四個孔**的鈕扣。**用手指把其他東西（迴紋針、綠鈕扣、黑鈕扣……）往盒子外面拖出去**，不用拖到哪裡，拖出盒緣就行。**把紅鈕扣整顆拖出盒子就失敗**（只碰到盒緣不算，放開會彈回原位）。越後面，混進來的東西越來越像：只有兩個孔的紅鈕扣、花瓣邊的暗紅鈕扣、長圓形的橘紅鈕扣。每一關都有時間限制，**時間內把雜物挑光才能過關**，看你能過幾關。',
        mount: mount,
        score: SCORE,
        /* test：把內部函式與參數交給單元測試（test/reaction/ 底下的 t_*.js）使用，遊戲本身不會用到。 */
        test: {
            totalFor: totalFor, junkFor: junkFor, lookFor: lookFor, sizeFor: sizeFor, timeMs: timeMs, beanRadius: beanRadius, centerRadius: centerRadius, hexSlots: hexSlots,
            placeBeans: placeBeans, makePlate: makePlate, isOut: isOut, isFullyOut: isFullyOut, drawSize: drawSize, DRAG_SCALE: DRAG_SCALE, ART_R: ART_R, junkLeft: junkLeft, minClearance: minClearance, rating: rating,
            RAMP_LEVELS: RAMP_LEVELS, TOTAL: TOTAL, JUNK: JUNK, LOOK: LOOK, SIZE: SIZE, TIME_S: TIME_S, PLATE_D: PLATE_D, PLATE_R: PLATE_R, RIM: RIM, GAP: GAP,
            SOLVE_CAP: SOLVE_CAP, EASY: EASY, LOOKS: LOOKS, DIFF: DIFF, NAME: NAME, MAX_LEVEL: MAX_LEVEL
        }
    };
    /* 把這款遊戲登記給選單（沒有這行，選單就看不到它） */
    Reaction.register(G);
})();
