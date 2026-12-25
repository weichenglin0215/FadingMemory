/* ═══════════════════════════════════════════════════════════════════
   reaction_samelen.js — 秒反應・畫一樣長
   樣式：css/games/reaction_samelen.css（這款專屬的 class 一律以「samelen-」開頭；共用元件在 css/reaction_common.css）
   上方是一條斜的題目線，下方左邊是起點：手指從起點開始往右拖，畫出一條橫線，
   長度要和上面的斜線一樣長。放開手指就是答案，只有一次機會。
   ───────────────────────────────────────────────────────────────────
   · V1.39.0（玩家回饋）：題目線以前是垂直的、長度 120～380px 差很多（太短的題目一點點誤差就變成很大的百分比）。
     現在題目線的長度是遊戲區寬度的 70%～90%（LEN_MIN_PCT～LEN_MAX_PCT），而且是斜的：
     角度（跟橫線的夾角）ANGLE_MIN～ANGLE_MAX 度，往右上或右下隨機，位置也隨機（避免用螢幕邊界當尺）。
     斜線沒辦法直接跟橫線「對齊著比」，更難目測。
   · 題目線永遠「左端在左、右端在右」（方向角 a 的 cos 恆正）：揭曉時以左端為軸轉成橫放，左端對齊你的橫線起點。
   · 起點旁有手指圖示從左往右來回移動，提醒玩家怎麼操作（第一次碰到起點後消失）。
   · 成績 ＝ |畫出的長度 − L| ÷ L × 100（%，越小越好）。
   · 揭曉：斜線轉成橫放、與你的橫線對齊左端，兩個右端標出差距。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    /* 新手導讀：整個檔案包在 (function () { ... })(); 裡（叫「立即執行函式」），裡面的變數都是這個檔案私有的，不會跟別的遊戲檔案的同名變數打架。
       檔案由上往下大致分成：① 參數區（標題寫著可以自己調整的參數：難度、秒數、文字大多在這）；② 純函式（只做計算、不碰畫面：出題、判斷對錯，單元測試直接測它們）；③ 畫面（mount 是進場、setup 是每一關開始時呼叫，負責把畫面建出來並處理點擊）。
       最後的 Reaction.register(G) 把這款遊戲「登記」給選單（沒有這行，選單就看不到它）。'use strict' 是嚴格模式：打錯變數名稱會直接報錯，而不是默默建立新變數。
       這款遊戲的代號是 'samelen'：選單、成績、存檔都靠它；樣式在 css/games/reaction_samelen.css，裡面的 class 名稱一律以 samelen- 開頭。 */
    'use strict';

    var ID = 'samelen';                                 /* 這款遊戲的代號：選單、成績、存檔、CSS class 前綴都用它 */
    var SCORE = { better: 'min', decimals: 4, format: '{v}%', label: '長度差', min: 0, max: 300 };  /* 成績規格：better（max＝越大越好、min＝越小越好）、decimals 小數位數、format 顯示格式、label 名稱、min／max 合理範圍（超出範圍的成績不會送排行榜） */
    var h = UI.h, kit = Reaction.kit;                   /* h：建立網頁元素的小工具；kit：闖關遊戲共用的工具箱 */

    /* ═══ 可以自己調的參數 ═══ */
    var STAGE_W = 472;                          /* 遊戲區寬度（px）；實際以舞台的 clientWidth 為準，這裡是預設值（Node 測試用） */
    var LEN_MIN_PCT = 0.70, LEN_MAX_PCT = 0.90; /* 題目線的長度＝遊戲區寬度的 70%～90% */
    var ANGLE_MIN = 15, ANGLE_MAX = 65;         /* 題目線跟橫線的夾角範圍（度）；太小幾乎是橫的、太大幾乎是垂直的（高度不夠放） */
    var Y_TOP = 40, Y_BOT = 400;                /* 題目線（整條線）可以出現的上下範圍（y）；下面要留給橫線與揭曉時的對照 */
    var X_PAD = 16;                             /* 題目線離左右邊界至少多遠 */
    var START = { x: 40, y: 540 };              /* 起點（橫線從這裡往右畫） */
    var MAX_DRAW = 432;                         /* 橫線最長（px）：起點 x 40 ＋ 432 ＝ 舞台右緣 472；比題目線最長的 90% 寬（約 425）多一點 */
    var START_R = 56;                           /* 手指要在起點多近的地方按下才算 */
    var MIN_VALID = 20;                         /* 放開時橫線短於這個長度就當作沒畫（重來，不算一次機會） */
    var CAP = 28, CAP_L = 100;                  /* 線兩端黑色記號的半長（線加粗成 24px，記號要比線寬）；CAP_L 只給測試用的預設線長 */
    /* 干擾用的動態條紋背景（共用元件 js/reaction_bgstripe.js，各欄位的意思見該檔開頭）：from 是從第幾關開始出現（想關掉改成 0，想晚一點出現就調大）；數字寫成 [起, 終] 會從第 from 關起漸漸變強 */
    var BG = { from: 1, type: 'hex', hue: 36, sat: 52, light: 92, diff: 2, width: 24, move: 'all', speed: 16, spin: 1 };  /* 單回合遊戲，一開始就有：六角形拼盤、亮度差 4%、六角形半徑 30px、全方向捲動 16px／秒 */

    /* ═══ 純函式（也給 Node 測試用）═══ */
    /* 出一題：W＝遊戲區寬度。回傳 { L 線長, a 方向角（弧度，從 x 軸往下量：正＝往右下、負＝往右上）, x, y 左端的位置 }；
       右端＝(x + L·cos a, y + L·sin a)。整條線一定落在 X_PAD～W−X_PAD、Y_TOP～Y_BOT 之內。 */
    function makeRound(rand, W) {
        rand = rand || Math.random;                     /* 沒有傳亂數函式就用 Math.random（測試時可以傳固定的亂數，結果才能重現） */
        W = W || STAGE_W;
        var L = kit.randFloat(W * LEN_MIN_PCT, W * LEN_MAX_PCT, rand);  /* kit.randFloat(最小, 最大, rand)：隨機小數 */
        /* 垂直方向放不下的陡角度要排除：L·sin(角) ≤ Y_BOT − Y_TOP */
        var amax = Math.min(ANGLE_MAX, Math.asin(Math.min(1, (Y_BOT - Y_TOP) / L)) * 180 / Math.PI);
        var deg = kit.randFloat(ANGLE_MIN, Math.max(ANGLE_MIN, amax), rand);
        var a = (rand() < 0.5 ? -1 : 1) * deg * Math.PI / 180;
        var span = L * Math.cos(a), rise = Math.abs(L * Math.sin(a));  /* Math.abs：取絕對值（去掉負號） */
        var x = kit.randFloat(X_PAD, Math.max(X_PAD, W - X_PAD - span), rand);
        var top = kit.randFloat(Y_TOP, Math.max(Y_TOP, Y_BOT - rise), rand);
        return { L: L, a: a, x: x, y: a >= 0 ? top : top + rise };
    }
    /* 線的方向角 a（弧度，從 x 軸往下量；垂直向下是 π/2、橫放向右是 0）時，上端記號與下端記號的兩個端點 [x1,y1,x2,y2]。
       記號永遠垂直於線：線的方向 (cos a, sin a)，垂直方向 (−sin a, cos a)。上端在原點、下端在 L 處。 */
    function capEnds(a, L) {
        L = L == null ? CAP_L : L;
        var dx = Math.cos(a), dy = Math.sin(a), px = -Math.sin(a), py = Math.cos(a);
        return {
            t: [-CAP * px, -CAP * py, CAP * px, CAP * py],
            b: [L * dx - CAP * px, L * dy - CAP * py, L * dx + CAP * px, L * dy + CAP * py]
        };
    }
    /* 手指位置 → 橫線長度（夾在 0～MAX_DRAW） */
    function lenFor(px) { return kit.clamp(px - START.x, 0, MAX_DRAW); }  /* kit.clamp(值, 最小, 最大)：把數值限制在範圍內（太小就取最小、太大就取最大） */
    function errPct(len, L) { return Math.abs(len - L) / L * 100; }
    /* 結算畫面的評語：依成績回傳一句話 */
    function rating(e) {
        if (e < 0.5) return '神準！';
        if (e < 2) return '很準！';
        if (e < 5) return '不錯喔！';
        if (e < 10) return '斜線不好量吧，再試一次';
        return '再試一次，會更準！';
    }

    /* mount：選單按下這款遊戲時會呼叫它。把「單回合計時」的流程（開始、計時、結算、最佳紀錄）交給共用骨架 kit.single，我們只提供 setup（怎麼畫）、rating（評語）等小零件。 */
    function mount(root, ctx) {
        Reaction.fixZeroBest(ID);                       /* 舊版完全命中記成 0 的最佳紀錄換成 0.00XY（見 reaction_core.js） */
        kit.single(root, ctx, {
            timeSec: 60,                                 /* 時間限制（秒，V1.58.0，給得很寬裕）：時間到還沒交卷就結算「時間到了」（沒有成績），見 kit.single 的 o.timeSec */
            id: ID, G: G, better: 'min', max: SCORE.max,
            title: '從線軸往右拉，拉出和紅緞帶一樣長的藍緞帶',
            numText: function (v) { return v.toFixed(4) + '%'; },
            rating: rating,
            sfx: function (v) { return v < 2 ? 'perfect' : (v < 6 ? 'win' : 'fail'); },
            setup: setup
        });
    }

    /* setup(api)：每一關開始時呼叫一次，負責出題並把這一關的畫面建出來。api 是共用骨架給的工具：api.stage（這一關的畫面容器）、api.level（第幾關）、
       api.after（延遲執行，換關後自動作廢）、api.timer（倒數計時）、api.pass／api.fail（過關／失敗）。 */
    function setup(api) {
        var stage = api.stage, my = api.my;
        kit.bgStripe(stage, my, 1, BG);                 /* 在舞台最底下墊一層淡淡的動態花紋，干擾對長度的判斷（單回合遊戲沒有關卡，一律當第 1 關） */
        var W = stage.clientWidth || 472, H = stage.clientHeight || 640;
        var cfg = makeRound(null, W), len = 0, drawing = false, locked = false, hint = null, pid = null;
        var sy = Math.min(START.y, H - 60);
        console.log('[畫一樣長] 斜線長度 ' + cfg.L.toFixed(2) + '（寬度的 ' + (cfg.L / W * 100).toFixed(1) + '%），角度 ' + (cfg.a * 180 / Math.PI).toFixed(1) + '°，左端 (' + cfg.x.toFixed(1) + ', ' + cfg.y.toFixed(1) + ')');  /* 在瀏覽器主控台（按 F12）印出這一關的出題內容，方便除錯與驗證 */

        var svg = kit.svg('svg', { 'class': 'samelen-svg', viewBox: '0 0 ' + W + ' ' + H, width: W, height: H }, stage);  /* kit.svg(標籤, 屬性, 父元素)：建立 SVG 向量圖形元素（形狀、線條…），畫圖用，放大縮小不會糊 */
        var gGuide = kit.svg('g', {}, svg);
        var ref = kit.svg('g', {}, svg);
        var refLine = kit.svg('line', { x1: 0, y1: 0, x2: (cfg.L * Math.cos(cfg.a)).toFixed(2), y2: (cfg.L * Math.sin(cfg.a)).toFixed(2), 'class': 'samelen-ref' }, ref);
        /* 兩端的黑色記號（垂直於線）：線轉成橫放時，兩個記號都要跟著轉（V1.25：以前左邊那個一直是水平的，是錯的） */
        var ends0 = capEnds(cfg.a, cfg.L);
        var capT = kit.svg('line', { x1: ends0.t[0], y1: ends0.t[1], x2: ends0.t[2], y2: ends0.t[3], 'class': 'samelen-cap' }, ref);
        var capB = kit.svg('line', { x1: ends0.b[0], y1: ends0.b[1], x2: ends0.b[2], y2: ends0.b[3], 'class': 'samelen-cap' }, ref);
        ref.setAttribute('transform', 'translate(' + cfg.x.toFixed(2) + ' ' + cfg.y.toFixed(2) + ')');  /* setAttribute：設定元素的 HTML 屬性（例如 aria-label、data-xxx） */
        var mine = kit.svg('line', { x1: START.x, y1: sy, x2: START.x, y2: sy, 'class': 'samelen-mine' }, svg);
        kit.svg('line', { x1: START.x, y1: sy - CAP, x2: START.x, y2: sy + CAP, 'class': 'samelen-cap' }, svg);
        var endCap = kit.svg('line', { x1: START.x, y1: sy - CAP, x2: START.x, y2: sy + CAP, 'class': 'samelen-cap', opacity: 0 }, svg);
        var dot = kit.svg('circle', { cx: START.x, cy: sy, r: 12, 'class': 'samelen-start' }, svg);
        var fxOn = !!window.Skin, satR = function () { }, satM = function () { };
        if (fxOn) { Skin.fx().clear(); satR = ribbon(refLine, 'red'); satR(); satM = ribbon(mine, 'blue'); satM(); Skin.img(svg, 'samelen-spool', START.x - 24, sy - 24, 48, 48, spoolArt, 3); }
        var msg = h('div', { 'class': 'samelen-msg' });
        stage.appendChild(msg);                         /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */

        /* 操作提示（只在第一次進遊戲時）：手指＋箭頭，從起點往右移動「參考線一樣長」的距離（第一次的正確答案） */
        if (kit.once('samelen.hint')) hint = kit.fingerHint(stage, { mode: 'drag', x: START.x, y: sy, dx: cfg.L, dy: 0, delay: 300 });  /* kit.once(key)：同一個頁面只有第一次回傳 true（用來讓提示只出現一次） */
        function hideHint() { if (hint) { hint.remove(); hint = null; } }
        function say(t) { msg.textContent = t; msg.classList.toggle('samelen-msg--on', !!t); }  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
        /* 重畫畫面：依目前的狀態（選中了什麼、填了什麼、對或錯…）更新每個元素的外觀 */
        function paint() {
            mine.setAttribute('x2', START.x + len); satM();
            endCap.setAttribute('x1', START.x + len); endCap.setAttribute('x2', START.x + len); endCap.setAttribute('opacity', len > 0 ? 1 : 0);
        }
        /* 開場示範：藍緞帶的影子從線軸往右拉出來、縮回去、再拉出來（長短隨便晃，不透露答案），線軸旁邊的箭頭指向右邊 */
        if (fxOn) Skin.intro(my, 'samelen', 250, function (fx) {
            fx.play(3000, function (x, p, t) { if (drawing || locked) return false; var o = Skin.sv(svg), X = o.x + START.x * o.k, Y = o.y + sy * o.k, L = (70 + 150 * (0.5 - 0.5 * Math.cos(p * Math.PI * 4))) * Math.min(1, p * 6), a = Math.min(1, p * 8, (1 - p) * 6); x.globalAlpha = a * 0.6; x.lineCap = 'round'; [[Skin.INK, 24], ['#4b9be0', 14]].forEach(function (c) { x.strokeStyle = c[0]; x.lineWidth = c[1]; x.beginPath(); x.moveTo(X + 16, Y); x.lineTo(X + 16 + L, Y); x.stroke(); }); x.globalAlpha = a; for (var i = 0; i < 3; i++) { var q = (t / 700 + i / 3) % 1; x.globalAlpha = a * Math.sin(q * Math.PI); Skin.line(x, [[X + 40 + L + q * 34, Y - 11], [X + 51 + L + q * 34, Y], [X + 40 + L + q * 34, Y + 11]], '#f08a2c', 6); } });
        });

        stage.addEventListener('pointerdown', function (e) {  /* 指標事件（pointer）：手指與滑鼠通用，分成按下、移動、放開三種 */
            if (locked || drawing) return;
            var p = kit.localPt(e, stage), dx = p.x - START.x, dy = p.y - sy;
            if (Math.sqrt(dx * dx + dy * dy) > START_R) { say('請從左下的線軸開始拉'); return; }  /* Math.sqrt：開根號（算兩點距離時常用：勾股定理） */
            e.preventDefault();                         /* preventDefault：取消瀏覽器的預設動作（例如拖曳時的捲動、文字選取） */
            try { stage.setPointerCapture(e.pointerId); } catch (err) { }  /* setPointerCapture：手指移出元素範圍後，仍然持續收到這個元素的移動事件（拖曳才不會中斷） */
            drawing = true; pid = e.pointerId; hideHint(); say('');
            len = 0; paint();
        });
        stage.addEventListener('pointermove', function (e) {
            if (!drawing || e.pointerId !== pid) return;
            len = lenFor(kit.localPt(e, stage).x); paint();
        });
        function end(e) {
            if (!drawing || e.pointerId !== pid) return;
            drawing = false;
            if (len < MIN_VALID) { say('再往右拉長一點'); len = 0; paint(); Sfx.play('bad'); return; }  /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
            submit();
        }
        stage.addEventListener('pointerup', end);
        stage.addEventListener('pointercancel', end);

        function submit() {
            if (locked) return;
            locked = true; hideHint(); dot.setAttribute('opacity', 0);
            Sfx.play('click');
            if (fxOn) { var so = Skin.sv(svg), ex = so.x + (START.x + len) * so.k, ey = so.y + sy * so.k; Skin.fx().play(620, function (x, p) { x.globalAlpha = p > 0.75 ? (1 - p) / 0.25 : 1; Skin.scissors(x, ex, ey + 46 - 34 * Skin.io(Math.min(1, p * 2.2)), 1.15, -Math.PI / 2, '#e2584a', p < 0.45 ? 0.5 : 0.04); }); my.after(290, function () { Skin.fx().burst('confetti', ex, ey, { n: 10, cs: ['#3f86d1', '#8cc8f5', '#ffffff'], s: [4, 8], v: [60, 200], life: [0.4, 0.8] }); }); }          // 剪刀從下面伸進來，喀嚓剪斷
            var real = errPct(len, cfg.L), tgt = sy - 70;
            /* 最終成績：第 3、4 位一律亂數（Leaderboard.fakeTail），只產生這一次；下面揭曉的文字都用它 */
            var score = Math.min(SCORE.max, Leaderboard.fakeTail(real));
            var shortBy = len < cfg.L;                        /* true＝畫短了 */
            var diffPx = score / 100 * cfg.L;                 /* 差幾像素：由成績推回去，跟百分比對得起來 */
            /* 揭曉：斜線以左端為軸轉成橫放，移到你的橫線上方 */
            var tx0 = cfg.x, ty0 = cfg.y;
            my.tween(1000, function (e) {               /* my.tween(毫秒, 函式)：動畫補間：在這段時間內，函式每一幀會收到 0→1 的進度 */
                var x = tx0 + (START.x - tx0) * e, y = ty0 + (tgt - ty0) * e, a = cfg.a * (1 - e);
                refLine.setAttribute('x1', 0); refLine.setAttribute('y1', 0);
                refLine.setAttribute('x2', cfg.L * Math.cos(a)); refLine.setAttribute('y2', cfg.L * Math.sin(a)); satR();
                var ends = capEnds(a, cfg.L);
                capT.setAttribute('x1', ends.t[0]); capT.setAttribute('y1', ends.t[1]); capT.setAttribute('x2', ends.t[2]); capT.setAttribute('y2', ends.t[3]);
                capB.setAttribute('x1', ends.b[0]); capB.setAttribute('y1', ends.b[1]); capB.setAttribute('x2', ends.b[2]); capB.setAttribute('y2', ends.b[3]);
                ref.setAttribute('transform', 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')');
            }, kit.easeInOutCubic).then(function () {
                /* 兩個右端的對照線 */
                kit.svg('line', { x1: START.x + cfg.L, x2: START.x + cfg.L, y1: tgt - 20, y2: sy + 20, 'class': 'samelen-guide samelen-guide--ref' }, gGuide);
                kit.svg('line', { x1: START.x + len, x2: START.x + len, y1: tgt - 20, y2: sy + 20, 'class': 'samelen-guide samelen-guide--mine' }, gGuide);
                say((shortBy ? '你剪短了 ' : '你剪長了 ') + score.toFixed(4) + '%');
                if (fxOn) {                                               // 差 6% 以內＝舞獅比 YA；差比較多＝先歪頭想、再哭
                    var good = real < 6, fx = Skin.fx(), o = Skin.at(stage, 0, 0), X = o.x + W / 2, Y = o.y + 330;
                    lion(good, X, Y + 6);
                    if (good) { fx.burst('confetti', X, Y - 90, { n: 30, cs: ['#e2483d', '#3f86d1', '#ffd84d', '#ffffff'], s: [6, 12], v: [160, 460], life: [0.9, 1.6] }); fx.rain('petal', { n: 26, cs: ['#ffb3c8', '#a9d4f5', '#ffffff'] }); }
                }
                my.after(kit.endWait(1800), function () {
                    api.finish(real, {
                        score: score,
                        lines: [
                            (shortBy ? '藍緞帶比紅緞帶短 ' : '藍緞帶比紅緞帶長 ') + diffPx.toFixed(4) + ' 像素',
                            '斜放的緞帶沒辦法直接對齊著比，只能靠目測',
                            '只有一次機會，想拚更準就再挑戰一次'
                        ]
                    });
                });
            });
        }

        function fire(type, x, y) {
            var r = stage.getBoundingClientRect(), sc = r.width / (stage.clientWidth || r.width);  /* getBoundingClientRect：取得元素在螢幕上的位置與大小（算點擊位置、版面用） */
            stage.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 9, clientX: r.left + x * sc, clientY: r.top + y * sc }));
        }
        function drawLen(L) {
            fire('pointerdown', START.x, sy);
            for (var i = 1; i <= 10; i++) fire('pointermove', START.x + L * i / 10, sy);
            fire('pointerup', START.x + L, sy);
        }
        G.debug = {
            state: function () { return { cfg: cfg, len: len, locked: locked }; },
            drawLen: drawLen,
            solve: function () { drawLen(cfg.L); },
            wrong: function () { drawLen(cfg.L * 0.8); }
        };
    }

    /* ═══ 主題外觀（V1.73）：裁縫剪緞帶 ═══ 紅緞帶是題目，從線軸拉出一條一樣長的藍緞帶；放手就剪斷，再轉平了比一比。 */
    var SKIN = {
        ink: 'dark', flat: true,
        bg: function (x, W, H) { var S = Skin; x.fillStyle = '#fbf1df'; x.fillRect(0, 0, W, H); S.side(function () { S.gingham(x, 0, H - 44, W, 44, '#7fb2d9', 22); S.line(x, [[0, H - 45], [W, H - 45]], S.INK, 2.5); }); }          // 淡色工作桌、桌邊一條格子布（配角）
    };
    /* 緞帶：底下那條是粗的咖啡色邊線，上面疊一條純色，靠近左端一小段白色亮光；端點永遠跟原本的線一樣 */
    function ribbon(base, name) { var p = base.parentNode, layers = ['mid', 'hi'].map(function (k) { return kit.svg('line', { 'class': 'samelen-sat samelen-sat--' + k + ' samelen-sat--' + name }, null); }), at = base.nextSibling; layers.forEach(function (l) { p.insertBefore(l, at); }); return function () { layers.forEach(function (l) { ['x1', 'y1', 'x2', 'y2'].forEach(function (a) { l.setAttribute(a, base.getAttribute(a)); }); }); }; }
    function spoolArt(x) { var S = Skin; S.circ(x, 24, 24, 20); S.box(x, '#e2b275', 5); S.circ(x, 24, 24, 12); S.box(x, '#4b9be0', 4); S.circ(x, 24, 24, 4); x.fillStyle = S.INK; x.fill(); }
    /* 過關、失敗：請吉祥物舞獅出場 */
    function lion(pass, px, py) {
        if (!window.Skin || !window.Mascot) return;
        Reaction.kit.ownLion(Skin.fx(), { x: px, y: py, h: 240 });
    }
    /* ═══ 主題外觀結束 ═══ */

    /* 遊戲登記資料：id 代號、name 選單上的名稱、rule 玩法說明（**包起來的是粗體重點）、mount 進場函式、score 成績規格、test 給單元測試用的內部函式。 */
    var G = {
        skin: SKIN,                       // 主題外觀（背景與文字顏色；js/skin.js）
        id: ID,
        name: '畫一樣長',
        rule: '上方有一條**斜放的紅緞帶**（每次角度、位置都不同）。手指從左下角的線軸出發，往右拉出一條藍緞帶，**長度要和紅緞帶一樣長**。放開手指就剪斷，只有一次機會。限時 1 分鐘，時間到就沒有成績。',
        mount: mount,
        score: SCORE,
        /* test：把內部函式與參數交給單元測試（test/reaction/ 底下的 t_*.js）使用，遊戲本身不會用到。 */
        test: {
            capEnds: capEnds, CAP: CAP, makeRound: makeRound, lenFor: lenFor, errPct: errPct, rating: rating, START: START, MAX_DRAW: MAX_DRAW,
            STAGE_W: STAGE_W, LEN_MIN_PCT: LEN_MIN_PCT, LEN_MAX_PCT: LEN_MAX_PCT, ANGLE_MIN: ANGLE_MIN, ANGLE_MAX: ANGLE_MAX, Y_TOP: Y_TOP, Y_BOT: Y_BOT, X_PAD: X_PAD
        }
    };
    /* 把這款遊戲登記給選單（沒有這行，選單就看不到它） */
    Reaction.register(G);
})();
