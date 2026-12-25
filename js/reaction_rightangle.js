/* ═══════════════════════════════════════════════════════════════════
   reaction_rightangle.js — 秒反應・畫成直角
   樣式：css/games/reaction_rightangle.css（這款專屬的 class 一律以「rightangle-」開頭；共用元件在 css/reaction_common.css）
   螢幕下方中間是起點，一條題目線段從起點往左上延伸（角度隨機）；手指從起點往右拖，
   畫出一條和題目線段「垂直」的答案線段。放開手指就是答案，只有一次機會。
   ───────────────────────────────────────────────────────────────────
   · 題目線段方向角 θ（數學角：向右 0°、逆時針為正）在 ANG_MIN～ANG_MAX 度（左上），並避開 135°±AVOID
     （剛好 45° 的角太好猜）；答案方向是 θ − 90°（右上）。
   · 背景有淡淡的斜紋（和題目線夾角 20°～40°），製造方向錯覺。
   · 玩家的線是「起點到手指」的一條直線，可以來回調整，放開才算；長度要 ≥ LEN_MIN。
   · 成績 ＝ 玩家線方向與標準垂線的夾角差（度，越小越好）。
   · 揭曉：標準垂線（綠色虛線）＋玩家的線（橘色）＋直角記號；兩條線的末端距離很近時鏡頭放大（ZOOM）。
     V1.25（玩家意見）：綠色圓與橘色圓的中心各畫一個小小的黑色圓點（看清楚兩者之間極微小的距離）；
     橘色線條與橘色圓改成 50% 透明（看得到兩條線交疊的狀況）。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    /* 新手導讀：整個檔案包在 (function () { ... })(); 裡（叫「立即執行函式」），裡面的變數都是這個檔案私有的，不會跟別的遊戲檔案的同名變數打架。
       檔案由上往下大致分成：① 參數區（標題寫著可以自己調整的參數：難度、秒數、文字大多在這）；② 純函式（只做計算、不碰畫面：出題、判斷對錯，單元測試直接測它們）；③ 畫面（mount 是進場、setup 是每一關開始時呼叫，負責把畫面建出來並處理點擊）。
       最後的 Reaction.register(G) 把這款遊戲「登記」給選單（沒有這行，選單就看不到它）。'use strict' 是嚴格模式：打錯變數名稱會直接報錯，而不是默默建立新變數。
       這款遊戲的代號是 'rightangle'：選單、成績、存檔都靠它；樣式在 css/games/reaction_rightangle.css，裡面的 class 名稱一律以 rightangle- 開頭。 */
    'use strict';

    var ID = 'rightangle';                              /* 這款遊戲的代號：選單、成績、存檔、CSS class 前綴都用它 */
    var SCORE = { better: 'min', decimals: 4, format: '{v} 度', label: '角度差', min: 0, max: 180 };  /* 成績規格：better（max＝越大越好、min＝越小越好）、decimals 小數位數、format 顯示格式、label 名稱、min／max 合理範圍（超出範圍的成績不會送排行榜） */
    var h = UI.h, kit = Reaction.kit;                   /* h：建立網頁元素的小工具；kit：闖關遊戲共用的工具箱 */

    /* ═══ 可以自己調的參數 ═══ */
    var S = { x: 236, y: 560 };             /* 起點（舞台座標） */
    var Q_LEN = 300;                        /* 題目線段長度（太靠左時會縮短，免得超出畫面） */
    var ANG_MIN = 100, ANG_MAX = 170;       /* 題目線段方向角範圍（度） */
    var AVOID = 8;                          /* 避開 135° 上下幾度 */
    var LEN_MIN = 120;                      /* 玩家的線至少要拖多長（px） */
    var START_R = 60;                       /* 手指要在起點多近的地方按下才算 */
    var ZOOM_REF = 140;                     /* ZOOM 時，兩個末端的距離放大到螢幕上約幾 px */
    var ZOOM_GAP_MAX = 100;                 /* 兩個末端距離超過這個值就不 ZOOM */
    /* 干擾用的動態條紋背景（共用元件 js/reaction_bgstripe.js，各欄位的意思見該檔開頭）。這款是單回合遊戲，沒有關卡：from 寫 1＝一開始就有，寫 0＝關掉 */
    var BG = { from: 1, type: 'hstripe', diff: 4, width: 64, angle: 'skew', move: 'y', speed: 24, spin: 4 };  /* 單回合遊戲，一開始就有：橫條紋、亮度差 5%、條寬 34px、傾斜角每次隨機（避開水平垂直，不然擺正的條紋會變提示）、沿著條紋的垂直方向捲動 22px／秒 */

    /* ═══ 純函式（也給 Node 測試用）═══ */
    function rad(d) { return d * Math.PI / 180; }
    /* 兩個角度（度）的最短夾角（0～180） */
    function angDiff(a, b) { var d = ((a - b) % 360 + 360) % 360; return d > 180 ? 360 - d : d; }
    /* 有號差：a − b 正規化到 (-180, 180] */
    function signedDiff(a, b) { return ((a - b + 540) % 360) - 180; }
    function makeRound(rand) {
        rand = rand || Math.random;                     /* 沒有傳亂數函式就用 Math.random（測試時可以傳固定的亂數，結果才能重現） */
        var th;
        do { th = kit.randFloat(ANG_MIN, ANG_MAX, rand); } while (Math.abs(th - 135) < AVOID);  /* kit.randFloat(最小, 最大, rand)：隨機小數 */
        var c = Math.abs(Math.cos(rad(th)));            /* Math.abs：取絕對值（去掉負號） */
        var len = Math.min(Q_LEN, (S.x - 24) / Math.max(c, 1e-6));
        var stripe = th + (rand() < 0.5 ? 1 : -1) * kit.randFloat(20, 40, rand);
        return { th: th, ans: th - 90, len: len, stripe: stripe };
    }
    /* 手指位置 → 數學角（度）：y 軸朝下，所以 dy 要反過來 */
    function angleOf(p) { return Math.atan2(S.y - p.y, p.x - S.x) * 180 / Math.PI; }
    function errDeg(thPlayer, ans) { return angDiff(thPlayer, ans); }
    /* ZOOM 倍率：兩個末端（距離起點 R）相距 gap；gap 太大就不 ZOOM（回傳 1） */
    function zoomFor(err, R) {
        var gap = 2 * R * Math.sin(rad(err) / 2);
        if (gap >= ZOOM_GAP_MAX) return 1;
        return kit.clamp(ZOOM_REF / Math.max(gap, 0.05), 1.5, 40);  /* kit.clamp(值, 最小, 最大)：把數值限制在範圍內（太小就取最小、太大就取最大） */
    }
    /* 結算畫面的評語：依成績回傳一句話 */
    function rating(e) {
        if (e < 0.2) return '神乎其技！';
        if (e < 0.7) return '高手！';
        if (e < 2) return '很準！';
        if (e < 5) return '不錯喔！';
        return '再試一次，會更準！';
    }

    /* mount：選單按下這款遊戲時會呼叫它。把「單回合計時」的流程（開始、計時、結算、最佳紀錄）交給共用骨架 kit.single，我們只提供 setup（怎麼畫）、rating（評語）等小零件。 */
    function mount(root, ctx) {
        Reaction.fixZeroBest(ID);                       /* 舊版完全命中記成 0 的最佳紀錄換成 0.00XY（見 reaction_core.js） */
        kit.single(root, ctx, {
            timeSec: 60,                                 /* 時間限制（秒，V1.58.0，給得很寬裕）：時間到還沒交卷就結算「時間到了」（沒有成績），見 kit.single 的 o.timeSec */
            id: ID, G: G, better: 'min', max: SCORE.max,
            title: '從起點往右拖，畫出和左上題目線垂直的線',
            numText: function (v) { return v.toFixed(4) + ' 度'; },
            rating: rating,
            sfx: function (v) { return v < 1 ? 'perfect' : (v < 4 ? 'win' : 'fail'); },
            setup: setup
        });
    }

    /* setup(api)：每一關開始時呼叫一次，負責出題並把這一關的畫面建出來。api 是共用骨架給的工具：api.stage（這一關的畫面容器）、api.level（第幾關）、
       api.after（延遲執行，換關後自動作廢）、api.timer（倒數計時）、api.pass／api.fail（過關／失敗）。 */
    function setup(api) {
        var stage = api.stage, my = api.my;
        var W = stage.clientWidth || 472, H = stage.clientHeight || 640;
        kit.bgStripe(stage, my, 1, BG);                 /* 在舞台最底下墊一層很淡、會慢慢移動的條紋，干擾對直角的判斷（單回合遊戲沒有關卡，一律當第 1 關） */
        var cfg = makeRound(), drawing = false, locked = false, hint = null, pid = null, tp = null;
        var s = { x: S.x, y: Math.min(S.y, H - 60) };
        var off = s.y - S.y;       /* 舞台比預設矮時整體上移（座標一律用 S，畫的時候加 off） */
        console.log('[畫成直角] 題目線角度 ' + cfg.th.toFixed(2) + '°，標準垂線 ' + cfg.ans.toFixed(2) + '°');  /* 在瀏覽器主控台（按 F12）印出這一關的出題內容，方便除錯與驗證 */

        var svg = kit.svg('svg', { 'class': 'rightangle-svg', viewBox: '0 0 ' + W + ' ' + H, width: W, height: H }, stage);  /* kit.svg(標籤, 屬性, 父元素)：建立 SVG 向量圖形元素（形狀、線條…），畫圖用，放大縮小不會糊 */
        var full = { vx: 0, vy: 0, vw: W, vh: H };
        /* 背景斜紋 */
        var gBg = kit.svg('g', { transform: 'rotate(' + (-cfg.stripe).toFixed(2) + ' ' + s.x + ' ' + s.y + ')' }, svg);
        /* 取消繪製原有的背景干擾線，只留下共用元件背景干擾線*/
        //for (var k = -14; k <= 14; k++) kit.svg('line', { x1: s.x - 700, x2: s.x + 700, y1: s.y + k * 46, y2: s.y + k * 46, 'class': 'rightangle-stripe' }, gBg);
        /* 題目線段 */
        var qx = s.x + cfg.len * Math.cos(rad(cfg.th)), qy = s.y - cfg.len * Math.sin(rad(cfg.th));
        kit.svg('line', { x1: s.x, y1: s.y, x2: qx, y2: qy, 'class': 'rightangle-q' }, svg);
        var gRev = kit.svg('g', {}, svg);
        var mine = kit.svg('line', { x1: s.x, y1: s.y, x2: s.x, y2: s.y, 'class': 'rightangle-mine' }, svg);
        var dot = kit.svg('circle', { cx: s.x, cy: s.y, r: 13, 'class': 'rightangle-start' }, svg);
        var msg = h('div', { 'class': 'rightangle-msg' });
        stage.appendChild(msg);                         /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */

        /* 操作提示（只在第一次進遊戲時）：手指＋箭頭，從起點往「標準垂線的方向」重複移動（第一次的正確答案） */
        if (kit.once('rightangle.hint')) hint = kit.fingerHint(stage, { mode: 'drag', x: s.x, y: s.y, dx: 110 * Math.cos(rad(cfg.ans)), dy: -110 * Math.sin(rad(cfg.ans)), delay: 300, text: '請拖曳畫出垂直的線' });  /* kit.once(key)：同一個頁面只有第一次回傳 true（用來讓提示只出現一次） */
        function hideHint() { if (hint) { hint.remove(); hint = null; } }
        function say(t) { msg.textContent = t; msg.classList.toggle('rightangle-msg--on', !!t); }  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
        function pos(e) { var p = kit.localPt(e, stage); return { x: p.x, y: p.y - off }; }

        stage.addEventListener('pointerdown', function (e) {  /* 指標事件（pointer）：手指與滑鼠通用，分成按下、移動、放開三種 */
            if (locked || drawing) return;
            var p = pos(e), dx = p.x - S.x, dy = p.y - S.y;
            if (Math.sqrt(dx * dx + dy * dy) > START_R) { say('請從下方中間的起點開始拖'); return; }  /* Math.sqrt：開根號（算兩點距離時常用：勾股定理） */
            e.preventDefault();                         /* preventDefault：取消瀏覽器的預設動作（例如拖曳時的捲動、文字選取） */
            try { stage.setPointerCapture(e.pointerId); } catch (err) { }  /* setPointerCapture：手指移出元素範圍後，仍然持續收到這個元素的移動事件（拖曳才不會中斷） */
            drawing = true; pid = e.pointerId; tp = null; hideHint(); say('');
        });
        stage.addEventListener('pointermove', function (e) {
            if (!drawing || e.pointerId !== pid) return;
            tp = pos(e);
            mine.setAttribute('x2', tp.x); mine.setAttribute('y2', tp.y + off);  /* setAttribute：設定元素的 HTML 屬性（例如 aria-label、data-xxx） */
        });
        function end(e) {
            if (!drawing || e.pointerId !== pid) return;
            drawing = false;
            var len = tp ? Math.sqrt(Math.pow(tp.x - S.x, 2) + Math.pow(tp.y - S.y, 2)) : 0;
            if (!tp || len < LEN_MIN) { say('再拖長一點'); mine.setAttribute('x2', s.x); mine.setAttribute('y2', s.y); tp = null; Sfx.play('bad'); return; }  /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
            submit();
        }
        stage.addEventListener('pointerup', end);
        stage.addEventListener('pointercancel', end);

        function submit() {
            if (locked) return;
            locked = true; hideHint();
            Sfx.play('click');
            var thp = angleOf(tp), real = errDeg(thp, cfg.ans);
            /* 最終成績：第 3、4 位一律亂數（Leaderboard.fakeTail），只產生這一次；下面揭曉的文字都用它 */
            var score = Math.min(SCORE.max, Leaderboard.fakeTail(real));
            var Rz = 280;
            var ix = s.x + Rz * Math.cos(rad(cfg.ans)), iy = s.y - Rz * Math.sin(rad(cfg.ans));
            var ux = s.x + Rz * Math.cos(rad(thp)), uy = s.y - Rz * Math.sin(rad(thp));
            /* 標準垂線（綠色虛線）、直角記號 */
            kit.svg('line', { x1: s.x, y1: s.y, x2: ix, y2: iy, 'class': 'rightangle-ideal' }, gRev);
            var a1 = rad(cfg.th), a2 = rad(cfg.ans), m = 34;
            var p1 = { x: s.x + m * Math.cos(a1), y: s.y - m * Math.sin(a1) }, p2 = { x: s.x + m * Math.cos(a2), y: s.y - m * Math.sin(a2) };
            kit.svg('polyline', { points: [p1.x, p1.y, p1.x + p2.x - s.x, p1.y + p2.y - s.y, p2.x, p2.y].map(function (v) { return v.toFixed(1); }).join(','), 'class': 'rightangle-sq' }, gRev);  /* map：把陣列的每個元素轉換成別的東西，回傳新陣列 */
            mine.setAttribute('class', 'rightangle-mine rightangle-mine--rev');
            kit.svg('circle', { cx: ix, cy: iy, r: 6, 'class': 'rightangle-endi' }, gRev);
            kit.svg('circle', { cx: ux, cy: uy, r: 6, 'class': 'rightangle-endu' }, gRev);
            kit.svg('circle', { cx: ix, cy: iy, r: 1.2, 'class': 'rightangle-dot' }, gRev);      /* 圓心的小黑點（放在最上層，兩個圓疊在一起也看得到） */
            kit.svg('circle', { cx: ux, cy: uy, r: 1.2, 'class': 'rightangle-dot' }, gRev);
            var side = signedDiff(thp, cfg.ans) > 0 ? '逆時針' : '順時針';
            var z = zoomFor(real, Rz);
            var mid = { x: (ix + ux) / 2, y: (iy + uy) / 2 };
            var done = function () {
                say('差了 ' + score.toFixed(4) + ' 度（你的線偏' + side + '）');
                my.after(kit.endWait(2000), function () {
                    api.finish(real, {
                        score: score,
                        lines: [
                            '你的線比標準垂線偏' + side + ' ' + score.toFixed(4) + ' 度',
                            '只有一次機會，想拚更準就再挑戰一次'
                        ]
                    });
                });
            };
            my.wait(500).then(function () {
                if (z <= 1) { done(); return; }
                var vw = W / z, vh = H / z;
                var to = { vx: mid.x - vw / 2, vy: mid.y - vh / 2, vw: vw, vh: vh };
                Sfx.play('zoom');
                kit.tweenViewBox(my, svg, full, to, 1100, kit.easeInOutCubic).then(function () { my.after(500, done); });
            });
        }

        function fire(type, x, y) {
            var r = stage.getBoundingClientRect(), sc = r.width / (stage.clientWidth || r.width);  /* getBoundingClientRect：取得元素在螢幕上的位置與大小（算點擊位置、版面用） */
            stage.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 9, clientX: r.left + x * sc, clientY: r.top + (y + off) * sc }));
        }
        function drawAngle(deg, len) {
            len = len || 260;
            fire('pointerdown', S.x, S.y);
            for (var i = 1; i <= 10; i++) fire('pointermove', S.x + len * i / 10 * Math.cos(rad(deg)), S.y - len * i / 10 * Math.sin(rad(deg)));
            fire('pointerup', S.x + len * Math.cos(rad(deg)), S.y - len * Math.sin(rad(deg)));
        }
        G.debug = {
            state: function () { return { cfg: cfg, locked: locked }; },
            drawAngle: drawAngle,
            solve: function () { drawAngle(cfg.ans); },
            wrong: function () { drawAngle(cfg.ans + 20); }
        };
    }

    /* 遊戲登記資料：id 代號、name 選單上的名稱、rule 玩法說明（**包起來的是粗體重點）、mount 進場函式、score 成績規格、test 給單元測試用的內部函式。 */
    var G = {
        id: ID,
        name: '畫成直角',
        rule: '畫面下方中間是起點，左上方有一條題目線。手指從起點往右拖，**拖出一條和題目線垂直的線**，可以來回調整，**放開手指就是答案**。沒有任何量角器，只有一次機會，越接近 0 度越好。限時 1 分鐘，時間到就沒有成績。',
        mount: mount,
        score: SCORE,
        test: { makeRound: makeRound, angleOf: angleOf, errDeg: errDeg, angDiff: angDiff, signedDiff: signedDiff, zoomFor: zoomFor, rating: rating, S: S, ANG_MIN: ANG_MIN, ANG_MAX: ANG_MAX, AVOID: AVOID, Q_LEN: Q_LEN }
    };
    /* 把這款遊戲登記給選單（沒有這行，選單就看不到它） */
    Reaction.register(G);
})();
