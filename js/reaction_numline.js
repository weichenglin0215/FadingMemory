/* ═══════════════════════════════════════════════════════════════════
   reaction_numline.js — 秒反應・數線落點（原企劃「031 數線落點」的復活版）
   樣式：css/games/reaction_numline.css（這款專屬的 class 一律以「numline-」開頭；共用元件在 css/reaction_common.css）
   出現一個數（可能寫成小數 0.37、分數 3/8、百分比 37%，或 13、140 這種數），數線上只標了兩端的數字，
   用手指把圓點拖到你覺得它該在的位置，按「確定」。誤差在容許範圍內才過關。
   關卡制：答錯就結束，成績＝過了幾關。
   ───────────────────────────────────────────────────────────────────
   · 難度（V1.71 重做）：以前只有 0～1 一種數線，難度＝容許誤差在第 15 關就縮到 ±1%（約 4 px），一般人落點本來就會差 4% 左右，
     所以第 15 關以後只剩「手準不準」。現在難在「換尺度」：人是靠兩端和中間（0、一半、1）當參考點的，兩端一換就會亂。
       第 1～5 關   0～1，都是 1/4、0.75、80% 這種整齊的數（第 1 關一定是四分之一或四分之三）；
       第 6 關起    數線換成 0～10、0～5、0～20、0～100；
       第 11 關起   再加上 0～60、0～24、0～200、0～1000；
       第 16 關起   數字變碎（0.37、5/13、62）；
       第 21 關起   兩端都不是 0（30～80、−4～6、1950～2050…），而且答案避開一半、四分之一這些好認的位置；
       第 26 關起   有些數線左右顛倒（左邊大、右邊小）——習慣「右邊比較大」的人會放錯邊。
     新的數線都在喘息關（第 6、11、16、21、26 關）登場。種類在 LINES，數字的細碎程度見 stepOf。
   · 容許誤差 TOL：第 1 關 ±10% → 第 RAMP_LEVELS 關 ±2.5%（數線全長的百分比），鋸齒曲線 kit.wave；再小就變成考手指。
   · 一關只用一種寫法：小數／分數／百分比／一般的數。答案離兩端至少 5%，也離「畫面中央的起點」至少 12%，
     所以圓點一開始不會剛好就在答案附近。
   · 圓點跟著手指的橫向位置走（手指在數線下方的拖曳區，不會擋住圓點）；可以反覆拖、按「確定」才算。
   · 揭曉：正確位置畫一根綠色刻度並標出數字，你的圓點與它的距離用 4 位小數寫出來。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    /* 新手導讀：整個檔案包在 (function () { ... })(); 裡（叫「立即執行函式」），裡面的變數都是這個檔案私有的，不會跟別的遊戲檔案的同名變數打架。
       檔案由上往下大致分成：① 參數區（標題寫著可以自己調整的參數：難度、秒數、文字大多在這）；② 純函式（只做計算、不碰畫面：出題、判斷對錯，單元測試直接測它們）；③ 畫面（mount 是進場、setup 是每一關開始時呼叫，負責把畫面建出來並處理點擊）。
       最後的 Reaction.register(G) 把這款遊戲「登記」給選單（沒有這行，選單就看不到它）。'use strict' 是嚴格模式：打錯變數名稱會直接報錯，而不是默默建立新變數。
       這款遊戲的代號是 'numline'：選單、成績、存檔都靠它；樣式在 css/games/reaction_numline.css，裡面的 class 名稱一律以 numline- 開頭。 */
    'use strict';

    var ID = 'numline';                                 /* 這款遊戲的代號：選單、成績、存檔、CSS class 前綴都用它 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 90 };  /* 成績規格：better（max＝越大越好、min＝越小越好）、decimals 小數位數、format 顯示格式、label 名稱、min／max 合理範圍（超出範圍的成績不會送排行榜） */
    var h = UI.h, kit = Reaction.kit;                   /* h：建立網頁元素的小工具；kit：闖關遊戲共用的工具箱 */

    /* ═══ 可以自己調的參數 ═══ */
    var TOL = [0.10, 0.025];                    /* 容許誤差（數線全長 ＝ 1）：第 1 關 → 到頂（V1.71 由 0.01 改成 0.025：難在換尺度，不在手抖） */
    var RAMP_LEVELS = 30;                       /* 第幾關起難度到頂（容許誤差縮到最小） */
    /* 數線的種類：from 第幾關起會出現、ends 兩端的數字 [左, 右]。會從「已經開放的」裡面挑，最新開放的那一組機率是舊的 NEW_W 倍 */
    var LINES = [
        { from: 6, ends: [[0, 10], [0, 5], [0, 20], [0, 100]] },
        { from: 11, ends: [[0, 60], [0, 24], [0, 200], [0, 1000]] },
        { from: 16, ends: [[0, 30], [0, 40], [0, 80], [0, 300]] },
        { from: 21, ends: [[20, 50], [30, 80], [-4, 6], [3, 11], [100, 180], [1950, 2050], [-10, 30], [45, 120]] }
    ];
    var NEW_W = 3;                              /* 剛開放的那一組數線，被挑中的機率是舊的幾倍 */
    var LINE_P = [0.5, 0.8];                    /* 第 6 關起，這一關用「不是 0～1 的數線」的機率：第 6 關 → 到頂（其餘還是 0～1 的小數、分數、百分比） */
    var FINE_FROM = 16;                         /* 第幾關起數字變碎（0.37、5/13、62；之前都是 0.35、1/4、60 這種整齊的數） */
    var OFF_MARK_FROM = 21;                     /* 第幾關起，答案避開四分之一、一半、四分之三這些好認的位置 */
    var OFF_MARK = 0.045;                       /* 至少避開多遠（數線全長 ＝ 1） */
    var FLIP_FROM = 26, FLIP_P = 0.35;          /* 第幾關起會出現左右顛倒的數線、出現的機率 */
    var MAX_LEVEL = 90;                             /* 最後一關：過了第 90 關就算全破（也是成績的上限） */
    var V_MIN = 0.05, V_MAX = 0.95;             /* 數字離 0 與 1 至少多遠 */
    var TIME_S = 60;                            /* 每一關的時間限制（秒，V1.58.0，給得很寬裕）：時間到就用圓點目前的位置判定 */
    var START = 0.5;                            /* 圓點一開始的位置 */
    var START_GAP = 0.12;                       /* 答案離起點至少多遠 */
    var LABEL_CH = 22;                          /* 兩端數字的一個字大約幾 px 寬（字級 34px），用來算會不會超出畫面 */
    var LINE_PAD = 36;                          /* 數線左右兩端離畫面邊緣 */
    var FORMS = ['decimal', 'fraction', 'percent'];  /* 數字的三種寫法：decimal 小數、fraction 分數、percent 百分比 */
    /* 干擾用的動態條紋背景（共用元件 js/reaction_bgstripe.js，各欄位的意思見該檔開頭）：from 是從第幾關開始出現（想關掉改成 0，想晚一點出現就調大）；數字寫成 [起, 終] 會從第 from 關起漸漸變強 */
    var BG = { from: 6, type: 'vstripe', diff: [1, 6], width: [96, 24], move: 'x', speed: [8, 24] };  /* 第 6 關起出現：直條紋、亮度差 3% → 6%（20 關內漸強）、條寬 24px、左右捲動 18px／秒（直條紋會讓數線上的位置感變得模糊） */

    /* ═══ 純函式（也給 Node 測試用）═══ */
    function tolAt(level) { return kit.wave(level, TOL[0], TOL[1], RAMP_LEVELS); }  /* kit.wave(關卡, 起始值, 到頂值, 到頂關卡)：鋸齒難度，整體越來越難、每 5 關有一個喘息關 */
    /* 數字顯示：負號用「−」；最多一位小數 */
    function numText(x) { x = Math.round(x * 10) / 10; return (x < 0 ? '−' : '') + Math.abs(x); }
    /* 這條數線上的數字一格跳多少：整齊的數大約分 20 格（0～20 → 1、0～100 → 5、0～5 → 0.1），零碎的數大約分 100 格（但 20 以上的數線不出小數） */
    function stepOf(span, fine) {
        var want = span / (fine ? 100 : 20), s = 0.1;
        [0.5, 1, 5, 10, 50].forEach(function (x) { if (x <= want + 1e-9) s = x; });
        return span >= 20 ? Math.max(1, s) : s;
    }
    /* 這一關用哪條數線：回傳 [左, 右]；0～1 的小數、分數、百分比就回傳 null */
    function pickLine(level, rand) {
        var open = LINES.filter(function (g) { return level >= g.from; });   /* filter：留下符合條件的元素，回傳新陣列 */
        if (!open.length || rand() >= kit.ramp(level - LINES[0].from + 1, LINE_P[0], LINE_P[1], RAMP_LEVELS - LINES[0].from + 1)) return null;
        var pool = [];
        open.forEach(function (g, i) { for (var k = 0; k < (i === open.length - 1 ? NEW_W : 1); k++) pool = pool.concat(g.ends); });
        return kit.pick(pool, rand).slice();
    }
    function gcd(a, b) { return b ? gcd(b, a % b) : a; }
    /* 這一關的題目：{ form 寫法, v（圓點該在的位置：0＝最左、1＝最右）, text（畫面上的寫法）, value 這個數的大小, left／right 兩端的數字, span 兩端差多少, flip 左右有沒有顛倒, tol 容許誤差 } */
    function makeQuestion(level, rand) {
        rand = rand || Math.random;                     /* 沒有傳亂數函式就用 Math.random（測試時可以傳固定的亂數，結果才能重現） */
        var line = pickLine(level, rand), form = line ? 'number' : kit.pick(level >= OFF_MARK_FROM ? FORMS.concat(['fraction', 'fraction']) : FORMS, rand), tol = tolAt(level), fine = level >= FINE_FROM;   /* 高段的 0～1 數線多出分數（5/13 要先換算，小數、百分比直接就知道在哪） */   /* kit.pick(陣列, rand)：從陣列隨機挑一個元素 */
        var ends = line || [0, 1], flip = level >= FLIP_FROM && rand() < FLIP_P;
        function pack(v, text, value) { return { form: form, v: flip ? 1 - v : v, text: text, value: value, left: flip ? ends[1] : ends[0], right: flip ? ends[0] : ends[1], span: ends[1] - ends[0], flip: flip, tol: tol }; }
        if (level === 1) { var q1 = kit.pick([['1/4', 0.25], ['3/4', 0.75], ['0.25', 0.25], ['0.75', 0.75], ['25%', 0.25], ['75%', 0.75]], rand); form = q1[0].indexOf('/') > 0 ? 'fraction' : q1[0].indexOf('%') > 0 ? 'percent' : 'decimal'; return pack(q1[1], q1[0], q1[1]); }
        for (var tr = 0; tr < 300; tr++) {
            var v, text, value;
            if (form === 'number') {
                var st = stepOf(ends[1] - ends[0], fine), cnt = Math.round((ends[1] - ends[0]) / st);
                value = Math.round((ends[0] + kit.randInt(1, cnt - 1, rand) * st) * 10) / 10;   /* kit.randInt(最小, 最大, rand)：隨機整數（含最小與最大） */
                v = (value - ends[0]) / (ends[1] - ends[0]); text = numText(value);
            } else if (form === 'decimal') {
                var k = fine ? kit.randInt(5, 95, rand) : kit.randInt(1, 19, rand) * 5;
                v = value = k / 100; text = v.toFixed(2);
            } else if (form === 'percent') {
                var p = fine ? kit.randInt(5, 95, rand) : kit.randInt(1, 19, rand) * 5;
                v = value = p / 100; text = p + '%';
            } else {
                var dens = !fine ? [2, 3, 4, 5, 6, 8, 10] : level < OFF_MARK_FROM ? [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 16] : [7, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19, 23];
                var d = kit.pick(dens, rand), n = kit.randInt(1, d - 1, rand);
                if (gcd(n, d) !== 1) continue;
                v = value = n / d; text = n + '/' + d;
            }
            if (v < V_MIN || v > V_MAX || Math.abs(v - START) < START_GAP) continue;  /* Math.abs：取絕對值（去掉負號） */
            if (level >= OFF_MARK_FROM && (Math.abs(v - 0.25) < OFF_MARK || Math.abs(v - 0.75) < OFF_MARK)) continue;   /* 高段避開好認的四分之一、四分之三（一半已經被上面那行避開） */
            return pack(v, text, value);
        }
        form = 'decimal'; ends = [0, 1];
        return pack(0.7, '0.70', 0.7);
    }
    /* 判定：誤差在容許範圍內（含邊界）就過 */
    function judge(pos, v, tol) { var err = Math.abs(pos - v); return { ok: err <= tol + 1e-12, err: err }; }
    /* 結算畫面的評語：依成績回傳一句話 */
    function rating(n) {
        if (n >= 25) return '數感大師！';
        if (n >= 15) return '數感很好！';
        if (n >= 8) return '不錯喔！';
        if (n >= 3) return '再接再厲！';
        return '多想想它大概是幾分之幾，再試一次！';
    }

    /* mount：選單按下這款遊戲時會呼叫它。把「闖關」的流程（第幾關、過關、失敗、結算、最佳紀錄）交給共用骨架 kit.run，我們只提供 setup（每一關怎麼畫）、rating（評語）等小零件。 */
    function mount(root, ctx) {
        kit.run(root, ctx, {
            id: ID, G: G, maxLevel: MAX_LEVEL, goodAt: 6,
            numText: function (v) { return v + ' 關'; },
            rating: rating,
            lines: function (S) { return ['通過 ' + S.cleared + ' 關']; },
            stageClass: 'numline-stage',
            setup: setup
        });
    }

    /* setup(api)：每一關開始時呼叫一次，負責出題並把這一關的畫面建出來。api 是共用骨架給的工具：api.stage（這一關的畫面容器）、api.level（第幾關）、
       api.after（延遲執行，換關後自動作廢）、api.timer（倒數計時）、api.pass／api.fail（過關／失敗）。 */
    function setup(api) {
        var stage = api.stage, level = api.level;       /* stage：這一關的畫面容器（要畫的東西都放進去）；level：現在是第幾關 */
        kit.bgStripe(stage, api.my, level, BG);        /* 在舞台最底下墊一層淡淡的動態直條紋（BG.from 關之後才出現），干擾對數線位置的判斷 */
        var q = makeQuestion(level, api.rand);
        api.info = q;                                   /* 把這一關的題目資料掛在 api.info，測試與 debug 用（玩家看不到） */
        var W = stage.clientWidth || 472, H = stage.clientHeight || 640;
        var X0 = LINE_PAD, X1 = W - LINE_PAD, LY = Math.round(H * 0.36), LEN = X1 - X0;  /* Math.round：四捨五入成整數 */
        console.log('[數線落點] 第 ' + level + ' 關：' + q.text + '（＝' + q.v.toFixed(4) + '）；數線 ' + q.left + '～' + q.right + '；容許 ±' + q.tol.toFixed(4) + '（±' + (q.tol * LEN).toFixed(1) + 'px）');  /* 在瀏覽器主控台（按 F12）印出這一關的出題內容，方便除錯與驗證 */

        var big = h('div', { 'class': 'numline-big', text: q.text });
        var plain = q.left === 0 && q.right === 1;      /* 一般的 0～1 數線：不用特別提醒兩端是多少 */
        var tip = h('div', { 'class': 'numline-tip', text: plain ? '拖到這個數該在的位置，再按「確定」' : (q.flip ? '注意：左邊是 ' + numText(q.left) + '、右邊是 ' + numText(q.right) : '這條數線是 ' + numText(q.left) + ' 到 ' + numText(q.right)) });  /* tip：盤面下方的提示文字（操作說明、出錯的原因會寫在這裡） */
        stage.appendChild(big); stage.appendChild(tip); /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
        var svg = kit.svg('svg', { 'class': 'numline-svg', viewBox: '0 0 ' + W + ' ' + H, width: W, height: H }, stage);  /* kit.svg(標籤, 屬性, 父元素)：建立 SVG 向量圖形元素（形狀、線條…），畫圖用，放大縮小不會糊 */
        kit.svg('line', { x1: X0, x2: X1, y1: LY, y2: LY, 'class': 'numline-line' }, svg);
        [[X0, numText(q.left)], [X1, numText(q.right)]].forEach(function (t) {   /* forEach：對陣列的每個元素各做一次 */
            kit.svg('line', { x1: t[0], x2: t[0], y1: LY - 16, y2: LY + 16, 'class': 'numline-tick' }, svg);
            var half = t[1].length * LABEL_CH / 2;       /* 這個數字大約有多寬（一半）：四位數（1950、1000）往裡面挪一點，才不會被畫面邊緣切掉 */
            var tx = kit.svg('text', { x: kit.clamp(t[0], half, W - half), y: LY + 46, 'text-anchor': 'middle', 'class': 'numline-label' }, svg); tx.textContent = t[1];  /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
        });
        var gAns = kit.svg('g', {}, svg);
        var pos = START;
        /* 圓點下面原本是一條短直線，現在改成「倒三角形」（玩家意見）：尖端剛好碰到數線（y ＝ LY），玩家一眼就看出圓點指的是數線上的哪一個位置；
           三角形的底邊在圓點裡面一點（先畫三角形、後畫圓點，底邊的兩個角被圓點蓋住，看起來是圓點長出一個箭頭） */
        var TRI_HALF = 14, TRI_BASE = LY - 56;                                                  /* 三角形底邊的半寬（px）、底邊的高度（圓點的底在 LY − 50，底邊再往上 6px，兩個角剛好還在圓裡） */
        var stem = kit.svg('polygon', { points: '0,' + TRI_BASE + ' 0,' + TRI_BASE + ' 0,' + LY, 'class': 'numline-tri' }, svg);
        var dot = kit.svg('circle', { cx: 0, cy: LY - 70, r: 20, 'class': 'numline-dot' }, svg);
        function xOf(v) { return X0 + v * LEN; }
        /* 重畫畫面：依目前的狀態（選中了什麼、填了什麼、對或錯…）更新每個元素的外觀 */
        function paint() {
            var x = xOf(pos);
            stem.setAttribute('points', (x - TRI_HALF) + ',' + TRI_BASE + ' ' + (x + TRI_HALF) + ',' + TRI_BASE + ' ' + x + ',' + LY); dot.setAttribute('cx', x);  /* setAttribute：設定元素的 HTML 屬性（例如 aria-label、data-xxx）；三角形：左上角、右上角、下面的尖端（正好在數線上） */
        }
        paint();
        /* 拖曳區：數線下方一大塊，手指在這裡橫向移動，圓點跟著走（手指不會擋住圓點） */
        var pad = h('div', { 'class': 'numline-pad' });
        pad.style.top = (LY + 100) + 'px'; pad.style.height = (H - LY - 70 - 84 - 12 - 30) + 'px';
        var okBtn = h('button', { 'class': 'btn btn--go numline-ok', text: '確定' });
        stage.appendChild(pad); stage.appendChild(okBtn);
        var locked = false, hint = null, dragging = null;
        function fromPointer(e) { var p = kit.localPt(e, pad); pos = kit.clamp((p.x - X0) / LEN, 0, 1); paint(); }  /* kit.clamp(值, 最小, 最大)：把數值限制在範圍內（太小就取最小、太大就取最大） */
        pad.addEventListener('pointerdown', function (e) {  /* 指標事件（pointer）：手指與滑鼠通用，分成按下、移動、放開三種 */
            if (locked || dragging != null) return;
            e.preventDefault();                         /* preventDefault：取消瀏覽器的預設動作（例如拖曳時的捲動、文字選取） */
            try { pad.setPointerCapture(e.pointerId); } catch (err) { }  /* setPointerCapture：手指移出元素範圍後，仍然持續收到這個元素的移動事件（拖曳才不會中斷） */
            dragging = e.pointerId; if (hint) { hint.remove(); hint = null; }
            fromPointer(e);
        });
        pad.addEventListener('pointermove', function (e) { if (dragging === e.pointerId && !locked) fromPointer(e); });
        function endDrag(e) { if (dragging === e.pointerId) dragging = null; }
        pad.addEventListener('pointerup', endDrag); pad.addEventListener('pointercancel', endDrag);
        pad.appendChild(h('div', { 'class': 'numline-pad__text', text: '在這裡左右拖曳' }));
        /* 操作提示（只在第一次進遊戲時）：手指＋箭頭，從圓點現在的位置往「正確的位置」重複移動（第一關的正確答案）；手指擺在數線下方的拖曳區 */
        if (level === 1 && kit.once('numline.hint')) {  /* kit.once(key)：同一個頁面只有第一次回傳 true（用來讓提示只出現一次） */
            var y = LY + 70 + 60;
            hint = kit.fingerHint(stage, { mode: 'drag', x: xOf(pos), y: y, dx: xOf(q.v) - xOf(pos), dy: 0, delay: 400, text: '請往左右拖曳圓點' });
        }
        var msg = h('div', { 'class': 'numline-msg' });
        stage.appendChild(msg);

        function submit() {
            if (locked || api.over) return;
            locked = true; if (hint) { hint.remove(); hint = null; }
            Sfx.play('click');                          /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
            var r = judge(pos, q.v, q.tol);
            /* 揭曉：綠色刻度標出正確位置，還有容許範圍（淡綠色底） */
            var ax = xOf(q.v);
            kit.svg('rect', { x: Math.max(X0, xOf(q.v - q.tol)), y: LY - 16, width: Math.min(X1, xOf(q.v + q.tol)) - Math.max(X0, xOf(q.v - q.tol)), height: 32, 'class': 'numline-tol' }, gAns);
            kit.svg('line', { x1: ax, x2: ax, y1: LY - 34, y2: LY + 34, 'class': 'numline-ans' }, gAns);
            var tx = kit.svg('text', { x: ax, y: LY + 78, 'text-anchor': 'middle', 'class': 'numline-anslabel' }, gAns); tx.textContent = q.form === 'number' ? q.text : q.text + '＝' + q.value.toFixed(4);
            var errV = (r.err * q.span).toFixed(4), tolV = (q.tol * q.span).toFixed(4);   /* 把「差了數線的幾分之幾」換算成這條數線上的數字 */
            msg.textContent = (r.ok ? '落在容許範圍內！' : '超出容許範圍了') + '　差 ' + errV + '（容許 ' + tolV + '）';
            msg.classList.add(r.ok ? 'numline-msg--ok' : 'numline-msg--bad');  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
            if (r.ok) { Sfx.play('ok'); api.pass({ gain: 1, delay: 1500 }); }  /* api.pass({ delay })：宣告「過關」，delay 毫秒後進下一關（最後一關則進結算） */
            else api.fail({ delay: 2200, lines: ['第 ' + level + ' 關：在 ' + numText(q.left) + '～' + numText(q.right) + ' 的數線上找 ' + q.text + (q.form === 'number' ? '' : '＝' + q.value.toFixed(4)), '你的圓點在 ' + ((q.flip ? 1 - pos : pos) * q.span + Math.min(q.left, q.right)).toFixed(4) + '，差 ' + errV + '（容許 ±' + tolV + '）'] });  /* api.fail({ delay, lines })：宣告「失敗」，delay 毫秒後進結算畫面，lines 是結算要多寫的說明行 */
        }
        kit.onTap(okBtn, submit);                       /* kit.onTap(元素, 函式)：幫元素綁定「點一下」的動作（手機觸控與電腦滑鼠通用，反應比一般 click 快） */

        /* 給測試／debug 用：api.solve 自動走出正解、api.wrong 故意走錯一步、api.state 回報目前狀態（瀏覽器自動測試會呼叫它們，玩家用不到）。 */
        api.solve = function () { pos = q.v; paint(); submit(); };
        api.wrong = function () { pos = kit.clamp(q.v + (q.v > 0.5 ? -1 : 1) * Math.max(0.2, q.tol * 3), 0, 1); paint(); submit(); };
        /* 時間限制（V1.58.0）：時間橫條跑完就用圓點目前的位置判定（api.timer 會在畫面最上方的時間橫條上顯示剩餘時間；按「確定」時 api.pass／api.fail 會自己停掉倒數） */
        api.timer(TIME_S * 1000, function () { submit(); });
    }

    /* 遊戲登記資料：id 代號、name 選單上的名稱、rule 玩法說明（**包起來的是粗體重點）、mount 進場函式、score 成績規格、test 給單元測試用的內部函式。 */
    var G = {
        id: ID,
        name: '數線落點',
        rule: '畫面上有一條數線，只標了兩端的數字。上方出現一個數，在數線下方的拖曳區左右拖曳，**把圓點移到你覺得它該在的位置**，按「確定」，**誤差在容許範圍內才過關**，答錯就結束。一開始是 0 到 1 的小數、分數、百分比；之後**數線的兩端會換成別的數字**（例如 0 到 20、30 到 80），最後連左右都可能顛倒，要先看清楚兩端再放！每一關限時 1 分鐘，時間到就用圓點目前的位置判定。',
        mount: mount,
        score: SCORE,
        test: { tolAt: tolAt, makeQuestion: makeQuestion, judge: judge, gcd: gcd, numText: numText, stepOf: stepOf, pickLine: pickLine, LINES: LINES, FINE_FROM: FINE_FROM, OFF_MARK_FROM: OFF_MARK_FROM, OFF_MARK: OFF_MARK, FLIP_FROM: FLIP_FROM, TOL: TOL, RAMP_LEVELS: RAMP_LEVELS, V_MIN: V_MIN, V_MAX: V_MAX, START: START, START_GAP: START_GAP }
    };
    /* 把這款遊戲登記給選單（沒有這行，選單就看不到它） */
    Reaction.register(G);
})();
