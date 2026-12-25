/* ═══════════════════════════════════════════════════════════════════
   reaction_witness.js — 秒反應・目擊證人
   樣式：css/games/reaction_witness.css（這款專屬的 class 一律以「witness-」開頭；共用元件在 css/reaction_common.css）
   怪獸幼兒園點名：先看一隻小怪獸幾秒鐘，牠躲起來之後，從一群小怪獸裡指出剛才那一隻。越後面大家越像，
   只差一個特徵。
   ───────────────────────────────────────────────────────────────────
   · 小怪獸由 7 個特徵拼成（全部自繪 SVG）：身材 3、頭頂 5、眼睛 3、眉毛 3、鼻子 3、嘴巴 3、配件 4（無／眼鏡／領結／圍兜）。
     一張臉＝ 7 個數字的向量 [身材, 頭頂, 眼睛, 眉毛, 鼻子, 嘴巴, 配件]。
   · 出題（makeSuspects）：目標臉＝隨機向量；每張干擾臉與目標「恰好有 d 個特徵不同」（d 從 4 線性降到 1），
     干擾臉彼此不同、也不等於目標，所以正解唯一（距離 0 的只有目標）。
   · 難度（第 1 → RAMP_LEVELS 關線性）：d 4 → 1、選項數 4 → 8、看臉時間 4.0 → 1.5 秒、作答時限 15 → 8 秒。
   · 選錯或超時就結束（沒有「機會」次數），成績＝通過關數（越多越好）。
   ═══════════════════════════════════════════════════════════════════ */

/* （檔案結構說明見 js/reaction_sticks.js 開頭的「新手導讀」） */
(function () {
    'use strict';

    var ID = 'witness';

    /* 世界排行榜的成績規格（欄位說明見 js/leaderboard.js 開頭）；資料庫 MF_games 裡 witness 那一列要一致
       （node test/leaderboard/gen_games_sql.cjs 會從這裡產生 insert，test/reaction/t_leaderboard.js 會檢查兩邊是否一致）。 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 200 };
    var h = UI.h;
    var kit = Reaction.kit;

    /* 設定集中在這一區（上方檔頭寫的是原始設計值，實際數字以這裡為準，這裡的數字可以自由調整） */
    /* ═══ 可以自己調的參數 ═══ */
    var RAMP_LEVELS = 30;                            /* 難度升到頂的關卡：第 1 關線性變難，到第 30 關最難，之後維持不變 */
    /* D：干擾臉與目標臉「有幾個特徵不同」，越少越難分辨 */
    var D_START = 3, D_END = 1;               /* 干擾臉與目標差幾個特徵 */
    var OPTS_START = 4, OPTS_END = 8;         /* 選項（含目標）數量 */
    var LOOK_START = 4.0, LOOK_END = 6.0;     /* 看臉秒數 */
    var PICK_START = 10, PICK_END = 15;        /* 作答時限（秒） */
    var NEXT_MS = 1500;                             /* 答完一題後停多久才出下一題（毫秒，1500 毫秒＝1.5 秒） */
    /* 每個特徵有幾種變化：臉型 3、髮型 5、眼睛 3、眉毛 3、鼻子 3、嘴巴 3、配件 4 */
    /* 每個特徵有幾種 */
    var SIZES = [3, 5, 3, 3, 3, 3, 4];
    /* 特徵名稱 */
    var FEATURE_NAME = ['身材', '頭頂', '眼睛', '眉毛', '鼻子', '嘴巴', '配件'];
    /* 每個特徵每種變化的名稱（答錯時用來說明哪裡不一樣） */
    var VALUE_NAME = [
        ['圓滾滾', '瘦瘦高高', '方方正正'], ['兩隻角', '一隻角', '觸角', '捲毛', '刺刺頭'], ['一隻眼睛', '兩隻眼睛', '三隻眼睛'],
        ['平眉', '凶眉', '彎眉'], ['圓鼻子', '三角鼻', '長鼻子'], ['微笑', '平嘴', '張大嘴'], ['沒有配件', '眼鏡', '紅領結', '星星圍兜']
    ];

    function fmtBest(v) { return v == null ? '' : '最佳 ' + v + ' 關'; }

    /* ═══ 純函式（也給 Node 測試用）═══ */
    /* 這一關干擾臉與目標差幾個特徵 */
    function dFor(level) { return Math.round(kit.ramp(level, D_START, D_END, RAMP_LEVELS)); }  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */
    /* 這一關有幾張臉可選 */
    function optsFor(level) { return Math.round(kit.ramp(level, OPTS_START, OPTS_END, RAMP_LEVELS)); }  /* Math.round：四捨五入成整數 */
    /* 看臉的秒數 */
    function lookSec(level) { return kit.ramp(level, LOOK_START, LOOK_END, RAMP_LEVELS); }
    /* 選臉的作答時限 */
    function pickSec(level) { return kit.ramp(level, PICK_START, PICK_END, RAMP_LEVELS); }
    /* 隨機產生一張臉：一張臉就是 7 個數字（每個特徵選哪一種） */
    function randFace(rand) { return SIZES.map(function (n) { return kit.randInt(0, n - 1, rand); }); }  /* kit.randInt(最小, 最大, rand)：隨機整數（含最小與最大） */
    /* 漢明距離（Hamming distance）：兩張臉有幾個特徵不同 */
    function hamming(a, b) { var d = 0; for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) d++; return d; }
    /* 把臉轉成字串（例如 "1,0,2,..."），用來判斷是不是同一張臉 */
    function key(f) { return f.join(','); }
    /* 做出與 base 恰好有 d 個特徵不同的臉：先隨機挑 d 個特徵位置，再把這些位置換成不同的值 */
    /* 與 base 恰好有 d 個特徵不同的一張臉 */
    function variant(base, d, rand) {
        /* shuffle 洗牌後取前 d 個位置 */
        var idx = kit.shuffle(base.map(function (_, i) { return i; }), rand).slice(0, d), f = base.slice();  /* kit.shuffle(陣列, rand)：把陣列隨機洗牌，回傳新陣列（不會動到原本的） */
        idx.forEach(function (i) {                      /* forEach：對陣列的每個元素各做一次 */
            /* do...while：一直重抽，直到抽到和原本不同的值 */
            var v; do { v = kit.randInt(0, SIZES[i] - 1, rand); } while (v === base[i]);
            f[i] = v;
        });
        return f;
    }
    /* 出一關：目標臉 + 若干干擾臉，洗牌後回傳，並記下目標在第幾個位置（answer） */
    /* 出一關：回傳 { target, faces:[…（含目標，已洗牌）], answer（目標在 faces 的索引）, d } */
    function makeSuspects(level, rand) {
        rand = rand || Math.random;
        /* seen 記錄已經出現過的臉，避免兩張一模一樣；faces 先放進目標臉 */
        var d = dFor(level), n = optsFor(level), target = randFace(rand), seen = {}, faces = [target];
        seen[key(target)] = 1;
        /* 最多試 5000 次補滿選項 */
        for (var tries = 0; faces.length < n && tries < 5000; tries++) {
            var v = variant(target, d, rand);
            /* 已經出現過就跳過（continue） */
            if (seen[key(v)]) continue;
            seen[key(v)] = 1; faces.push(v);
        }
        /* order 是洗牌後的順序；order.indexOf(0) 找出原本第 0 張（目標）現在排在第幾個 */
        var order = kit.shuffle(faces.map(function (_, i) { return i; }), rand);  /* map：把陣列的每個元素轉換成別的東西，回傳新陣列 */
        var shuffled = order.map(function (i) { return faces[i]; });
        return { target: target, faces: shuffled, answer: order.indexOf(0), d: d };  /* indexOf：找元素在陣列（或字串）裡的位置，找不到回傳 −1（所以 < 0 代表「不在裡面」） */
    }
    /* 選臉畫面的網格：4 張以內 2 欄，5 張以上 3 欄（5～9 張排成 3×2、3×3，每張臉比 2 欄多列時大，也不會超出畫面）；回傳 { cols, rows } */
    function gridFor(n) {
        var cols = n <= 4 ? 2 : 3;
        return { cols: cols, rows: Math.ceil(n / cols) };  /* Math.ceil：無條件進位成整數 */
    }
    /* 兩張臉的差異說明（結算時顯示） */
    /* 兩張臉的差異說明（給結算用）*/
    function diffText(a, b) {
        var t = [];
        for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) t.push(FEATURE_NAME[i] + '：' + VALUE_NAME[i][a[i]] + ' → ' + VALUE_NAME[i][b[i]]);
        return t;
    }

    /* 畫臉：全部用 SVG 向量圖自己畫，不用圖片檔 */
    /* ═══ 畫小怪獸 ═══ 主題外觀（V1.73）：怪獸幼兒園點名。每一關全部的小怪獸都是同一種毛色，所以顏色不是線索。 */
    var INK = '#4a2c14', HORN = '#ffe9b8';
    var FURS = [['#8ed36a', '#4f9f45', '#e4f8c8'], ['#b79be8', '#7a5cc0', '#efe4ff'], ['#ffb05c', '#e07a26', '#ffedd0'], ['#74c6ec', '#3a8fc4', '#dff4ff'], ['#ff9db8', '#dc5f88', '#ffe6ee']];   /* 五種毛色 [亮、暗、肚皮]，每過一關換一種 */
    /* f 是 7 個特徵的向量 [身材, 頭頂, 眼睛, 眉毛, 鼻子, 嘴巴, 配件]；fur 是毛色 */
    function drawFace(f, parent, fur) {
        fur = fur || FURS[0];
        var svg = kit.svg('svg', { 'class': 'witness-face', viewBox: '0 -30 200 270' }, parent);  /* kit.svg(標籤, 屬性, 父元素)：建立 SVG 向量圖形元素（形狀、線條…），畫圖用，放大縮小不會糊 */
        /* S(標籤, 屬性)：建立一個 SVG 圖形；L(...) 則是再套用「只有線條」的樣式 */
        var S = function (tag, a) { return kit.svg(tag, a, svg); };
        var line = { fill: 'none', stroke: INK, 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
        function L(tag, a) { var o = {}, k; for (k in line) o[k] = line[k]; for (k in a) o[k] = a[k]; return S(tag, o); }
        var edge = '#6b4423', body = fur[0];          // 純色：毛色一個顏色，邊線全部用咖啡色
        /* 頭頂（畫在身體後面，根部被身體蓋住） */
        var top = f[1], hw = [44, 34, 48][f[0]];
        if (top === 0) [-1, 1].forEach(function (d) { var X = 100 + d * hw; S('path', { d: 'M' + (X - d * 17) + ' 74 Q' + (X - d * 8) + ' 34 ' + (X + d * 24) + ' 8 Q' + (X + d * 30) + ' 48 ' + (X + d * 16) + ' 82 Z', fill: HORN, stroke: edge, 'stroke-width': 6, 'stroke-linejoin': 'round' }); L('path', { d: 'M' + (X - d * 2) + ' 46 L' + (X + d * 22) + ' 52 M' + (X + d * 8) + ' 28 L' + (X + d * 25) + ' 32', stroke: '#c79a5a', 'stroke-width': 3.5 }); });
        else if (top === 1) { S('path', { d: 'M78 62 Q88 16 104 -20 Q116 20 122 62 Z', fill: HORN, stroke: edge, 'stroke-width': 6, 'stroke-linejoin': 'round' }); L('path', { d: 'M86 34 L116 28 M92 12 L111 8', stroke: '#c79a5a', 'stroke-width': 3.5 }); }
        else if (top === 2) [-1, 1].forEach(function (d) { L('path', { d: 'M' + (100 + d * 20) + ' 62 Q' + (100 + d * 22) + ' 22 ' + (100 + d * 44) + ' 4', stroke: edge, 'stroke-width': 8 }); S('circle', { cx: 100 + d * 47, cy: 0, r: 13, fill: '#ffd34d', stroke: edge, 'stroke-width': 6 }); S('circle', { cx: 100 + d * 47 - 4, cy: -4, r: 3.6, fill: '#fffbe6' }); });
        else if (top === 3) [[56, 58], [78, 38], [104, 30], [130, 40], [148, 60], [100, 52]].forEach(function (p) { S('circle', { cx: p[0], cy: p[1], r: 19, fill: fur[1], stroke: edge, 'stroke-width': 6 }); L('path', { d: 'M' + (p[0] - 7) + ' ' + p[1] + ' q0 -9 8 -8 q8 2 4 9', stroke: edge, 'stroke-width': 3 }); });
        else S('path', { d: 'M40 88 L34 40 L62 60 L72 14 L96 48 L104 4 L122 46 L142 14 L146 60 L170 42 L160 90 Z', fill: fur[1], stroke: edge, 'stroke-width': 6, 'stroke-linejoin': 'round' });
        /* 手、腳 */
        var ax = [70, 57, 70][f[0]];
        [-1, 1].forEach(function (d) { S('ellipse', { cx: 100 + d * 32, cy: 208, rx: 23, ry: 13, fill: fur[1], stroke: edge, 'stroke-width': 6 }); S('ellipse', { cx: 100 + d * (ax + 7), cy: 160, rx: 12, ry: 21, transform: 'rotate(' + (-d * 26) + ' ' + (100 + d * (ax + 7)) + ' 160)', fill: fur[1], stroke: edge, 'stroke-width': 6 }); });
        /* 身體 */
        var shape = f[0], bo = { fill: body, stroke: edge, 'stroke-width': 6 };
        if (shape === 0) { bo.cx = 100; bo.cy = 125; bo.rx = 72; bo.ry = 78; S('ellipse', bo); }
        else if (shape === 1) { bo.cx = 100; bo.cy = 126; bo.rx = 58; bo.ry = 92; S('ellipse', bo); }
        else { bo.x = 30; bo.y = 48; bo.width = 140; bo.height = 158; bo.rx = 34; S('rect', bo); }
        S('ellipse', { cx: 100, cy: 182, rx: 36, ry: 20, fill: fur[2] });
        [[-46, 2], [46, 2]].forEach(function (p) { S('ellipse', { cx: 100 + p[0], cy: 156, rx: 9, ry: 6, fill: '#ff9d8c' }); });
        S('ellipse', { cx: 76, cy: 66, rx: 9, ry: 5, transform: 'rotate(-28 76 66)', fill: '#ffffff' });          /* 一顆白色亮光點 */
        /* 眼睛 */
        var eyes = [[[100, 118, 24]], [[70, 118, 15], [130, 118, 15]], [[60, 122, 12], [100, 114, 13], [140, 122, 12]]][f[2]];
        eyes.forEach(function (e) { S('circle', { cx: e[0], cy: e[1], r: e[2], fill: '#ffffff', stroke: INK, 'stroke-width': 3.5 }); S('circle', { cx: e[0], cy: e[1] + 1, r: e[2] * 0.56, fill: INK }); S('circle', { cx: e[0] - e[2] * 0.2, cy: e[1] - e[2] * 0.2, r: e[2] * 0.2, fill: '#ffffff' }); });
        /* 眉毛 */
        var br = f[3], bw = { 'stroke-width': 6.5 };
        function brow(d) { bw.d = d; L('path', bw); }
        if (br === 0) { brow('M52 88 H82'); brow('M118 88 H148'); }
        else if (br === 1) { brow('M52 78 L82 94'); brow('M148 78 L118 94'); }
        else { brow('M52 92 Q67 72 82 88'); brow('M118 88 Q133 72 148 92'); }
        /* 鼻子 */
        var no = f[4], nc = { fill: '#ff9a4d', stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' };
        if (no === 0) { nc.cx = 100; nc.cy = 154; nc.r = 7.5; S('circle', nc); }
        else if (no === 1) { nc.d = 'M100 142 L88 163 H112 Z'; S('path', nc); }
        else { nc.x = 94; nc.y = 142; nc.width = 12; nc.height = 27; nc.rx = 6; S('rect', nc); }
        /* 嘴巴（都有小尖牙） */
        var mo = f[5], tooth = { fill: '#ffffff', stroke: INK, 'stroke-width': 2.5, 'stroke-linejoin': 'round' };
        function fang(d) { tooth.d = d; S('path', tooth); }
        if (mo === 0) { fang('M78 178 l4 13 l7 -7 Z'); fang('M122 178 l-4 13 l-7 -7 Z'); L('path', { d: 'M70 172 Q100 200 130 172' }); }
        else if (mo === 1) { fang('M82 180 l4.5 12 l4.5 -12 Z'); fang('M109 180 l4.5 12 l4.5 -12 Z'); L('path', { d: 'M74 180 H126' }); }
        else { S('ellipse', { cx: 100, cy: 184, rx: 22, ry: 14, fill: '#7a2230', stroke: INK, 'stroke-width': 4 }); S('ellipse', { cx: 100, cy: 192, rx: 11, ry: 5, fill: '#ff8a8a' }); fang('M86 174 l4 9 l5 -11 Z'); fang('M114 174 l-4 9 l-5 -11 Z'); }
        /* 配件 */
        var ac = f[6];
        if (ac === 1) { eyes.forEach(function (e) { L('circle', { cx: e[0], cy: e[1], r: e[2] + 6, stroke: '#d9402f', 'stroke-width': 5.5 }); }); var l = eyes[0], r = eyes[eyes.length - 1]; L('path', { d: 'M' + (l[0] - l[2] - 6) + ' ' + l[1] + ' L' + (100 - ax + 6) + ' ' + (l[1] - 6) + ' M' + (r[0] + r[2] + 6) + ' ' + r[1] + ' L' + (100 + ax - 6) + ' ' + (r[1] - 6) + (eyes.length === 2 ? ' M91 118 H109' : ''), stroke: '#d9402f', 'stroke-width': 5 }); }
        else if (ac === 2) { S('path', { d: 'M100 212 L66 196 Q60 212 66 230 Z M100 212 L134 196 Q140 212 134 230 Z', fill: '#e8483f', stroke: INK, 'stroke-width': 3.5, 'stroke-linejoin': 'round' }); S('circle', { cx: 100, cy: 212, r: 8.5, fill: '#ff8a7a', stroke: INK, 'stroke-width': 3.5 }); }
        else if (ac === 3) { S('path', { d: 'M64 200 Q100 214 136 200 L132 222 Q126 236 100 237 Q74 236 68 222 Z', fill: '#ffffff', stroke: '#3f86d1', 'stroke-width': 4.5, 'stroke-linejoin': 'round' }); S('path', { d: 'M100 208 l3.5 7.5 l8 1 l-6 5.5 l1.5 8 l-7 -4 l-7 4 l1.5 -8 l-6 -5.5 l8 -1 Z', fill: '#ffd34d', stroke: '#c98a1c', 'stroke-width': 1.6 }); }
        return svg;
    }
    /* 教室背景：淡淡的黃色牆壁 */
    var SKIN = {
        ink: 'dark', flat: true,
        bg: function (x, W, H) { var S = Skin, i; x.fillStyle = '#fff4d2'; x.fillRect(0, 0, W, H); x.fillStyle = '#ffedbd'; for (i = 0; i < W; i += 96) x.fillRect(i, 0, 48, H); }          // 淡黃色牆面＋寬條壁紙（配角）
    };

    /* 過關、失敗：請吉祥物舞獅出場 */
    function lion(pass, els) {
        if (!window.Skin || !window.Mascot) return;
        var fx = Skin.fx(), y = fx.H - 4;          /* 不要站在答案那幾隻前面 */
        Reaction.kit.ownLion(fx, { x: Mascot.spot(els, [fx.W / 2, 90, fx.W - 90], y, 180), y: y, h: 180, moods: ['yeah'] });
    }

    /* mount：遊戲進場點 */
    function mount(root, ctx) {
        var R = null;

        /* startAt：從第幾關開始（失敗後可從前 5 關繼續）*/
        /* round：開一局 */
        function round(startAt) {
            if (R) R.dispose();
            R = kit.round();
            var my = R;
            root.innerHTML = '';                        /* innerHTML = ''：把元素裡面的東西全部清掉 */

            /* level 關卡；cleared 已過幾關；state 目前階段（look 看臉/pick 選臉/reveal 揭曉）；S 這關的嫌疑人資料 */
            var level = startAt || 1, cleared = level - 1, newRec = false, state = 'idle', lvId = 0, S = null;
            var cd = null;                              /* cd：目前這一段的倒數（kit.countdown 的回傳物件） */
            /* 最上方的資訊區（「第 N 關」＋時間倒數橫條＋說明文字，V1.58.0 統一，見 kit.top）；抓錯時的說明文字會變兩行，但那時遊戲已經結束，版面跳一下沒關係 */
            var T = kit.top(root, { tip: true });
            var stage = h('div', { 'class': 'witness-stage' });
            /* 把畫面元素放進去 */
            [stage].forEach(function (n) { root.appendChild(n); });  /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */

            /* 更新標題列右側的小字 */
            function meta() { ctx.setMeta(kit.meta(['第 ' + level + ' 關', fmtBest(Reaction.getBest(ID))])); }  /* Reaction.getBest／setBest：讀／寫這款遊戲的個人最佳紀錄（存在手機的 localStorage） */

            /* 開始一關：先顯示目標臉，倒數後換成選臉 */
            function startLevel() {
                if (my.dead) return;
                var id = ++lvId;
                /* 產生這關 */
                S = makeSuspects(level);
                state = 'look';
                T.setHead('第 ' + level + ' 關');
                T.setTip('記住這隻小怪獸的樣子！');
                stage.className = 'witness-stage witness-stage--look';
                stage.innerHTML = '';
                stage.style.gridTemplateColumns = ''; stage.style.gridTemplateRows = '';
                var big = h('div', { 'class': 'witness-big' }); stage.appendChild(big);
                var fur = FURS[(level - 1) % FURS.length]; drawFace(S.target, big, fur);
                /* 開場示範：放大鏡依序掃過頭頂、眼睛、嘴巴、腳邊 ＝ 每個地方都要記 */
                if (window.Skin) Skin.fx().clear();
                if (window.Skin) Skin.intro(my, 'witness', 200, function (fx) { fx.play(3300, function (x, p) { if (state !== 'look') return false; var st = [0.1, 0.52, 0.76, 0.92], w = Math.min(2.999, p * 3.2), k = Math.floor(w), e = Skin.io(Skin.seg(w - k, 0.45, 1)), a = Skin.at(big, 0.5 + (k % 2 ? 0.05 : -0.05), st[k]), b = Skin.at(big, 0.5 + (k % 2 ? -0.05 : 0.05), st[k + 1]), X = Skin.lerp(a.x, b.x, e), Y = Skin.lerp(a.y, b.y, e); x.globalAlpha = Math.min(1, p * 9, (1 - p) * 8); x.lineCap = 'round'; Skin.line(x, [[X + 46, Y + 46], [X + 84, Y + 84]], '#8a5a30', 17); Skin.circ(x, X, Y, 62); x.strokeStyle = Skin.INK; x.lineWidth = 17; x.stroke(); x.strokeStyle = '#ffc53a'; x.lineWidth = 8; x.stroke(); }); });
                meta();
                /* 主控台印出這關的目標特徵、干擾臉差異、正解位置（驗證用） */
                try { console.info('[目擊證人] 第 ' + level + ' 關：目標 ' + S.target.map(function (v, i) { return VALUE_NAME[i][v]; }).join('／') + '；干擾臉各差 ' + S.d + ' 個特徵，共 ' + S.faces.length + ' 張，正解是第 ' + (S.answer + 1) + ' 張；看 ' + lookSec(level).toFixed(1) + ' 秒、選 ' + pickSec(level).toFixed(0) + ' 秒'); } catch (e) { }
                /* 看臉的倒數（kit.countdown：時間橫條由左向右增長）；時間到：進入選臉階段 */
                cd = kit.countdown(my, T.time, lookSec(level) * 1000, function () { if (id === lvId && state === 'look') startPick(id); });
            }

            /* 選臉階段：把所有臉並排成格子，每張可點 */
            function startPick(id) {
                state = 'pick';
                T.setTip('剛才那隻小怪獸是誰？');
                stage.className = 'witness-stage witness-stage--pick';
                stage.innerHTML = '';
                /* 依臉的張數設定網格的欄數與列數（minmax(0, 1fr)：均分、可縮到 0） */
                var g = gridFor(S.faces.length);
                stage.style.gridTemplateColumns = 'repeat(' + g.cols + ', minmax(0, 1fr))';
                stage.style.gridTemplateRows = 'repeat(' + g.rows + ', minmax(0, 1fr))';
                Sfx.play('go');                         /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
                S.faces.forEach(function (f, i) {
                    var cell = h('button', { 'class': 'witness-cell' });
                    drawFace(f, cell, FURS[(level - 1) % FURS.length]);
                    /* pointerdown：手指一碰就選擇 */
                    cell.addEventListener('pointerdown', function (e) { e.preventDefault(); pick(i); });  /* preventDefault：取消瀏覽器的預設動作（例如拖曳時的捲動、文字選取） */
                    stage.appendChild(cell);
                });
                /* 作答的倒數；超過作答時限：pick(-1) 代表沒有選 */
                cd = kit.countdown(my, T.time, pickSec(level) * 1000, function () { if (id === lvId && state === 'pick') pick(-1); });
            }

            /* 選了第 i 張（−1＝超時） */
            function pick(i) {
                if (state !== 'pick') return;
                state = 'reveal';
                if (cd) cd.stop();
                if (i >= 0) T.time.clear();             /* 選了：橫條清空；時間到：停在整條紅色 */
                var cells = stage.children;
                /* 不管對錯，先把正解標成綠色 */
                cells[S.answer].classList.add('witness-cell--ok');  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
                var ok = i === S.answer;
                if (window.Skin) {                                          /* 揭曉：被點到名的小怪獸跳起來喊「有！」；點錯的那隻掉眼淚 */
                    var fx = Skin.fx(), ansEl = cells[S.answer], C = Skin.at(cells[S.answer], 0.5, 0.45);
                    if (ok) { fx.burst('confetti', C.x, C.y, { n: 34, cs: Skin.PARTY, s: [6, 12], v: [170, 480], life: [0.9, 1.6] }); fx.burst('star', C.x, C.y, { n: 12, cs: ['#ffd84d', '#ffffff'], s: [9, 16], v: [140, 360], life: [0.7, 1.2] }); }
                    fx.play(ok ? 1500 : 2200, function (x, p) { var u = Skin.back(Skin.seg(p, 0.02, 0.2)); if (u <= 0 || !ansEl.isConnected) return; var A = Skin.at(ansEl, 0.5, 0); x.globalAlpha = Math.min(1, (1 - p) * 8); Skin.at0(x, Math.min(fx.W - 60, A.x + 44), A.y + 40, 0.1, u, function () { [1, 0].forEach(function (k) { Skin.ell(x, 0, 0, 46, 28); if (k) Skin.edge(x, 9); x.fillStyle = '#ffffff'; x.fill(); Skin.poly(x, [[-28, 17], [-44, 42], [-8, 25]]); if (k) Skin.edge(x, 9); x.fill(); }); x.fillStyle = '#d9402f'; x.font = '900 32px "Noto Sans TC", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('有！', 5, 2); }); });
                    if (!ok && i >= 0) { var B = Skin.at(cells[i], 0.5, 0.52), cw = cells[i].clientWidth; [0, 260, 520, 780, 1040].forEach(function (d) { my.after(d, function () { [-1, 1].forEach(function (g) { fx.burst('drop', B.x + g * cw * 0.16, B.y, { n: 3, cs: ['#5cb8e8', '#bfe9fb'], s: [7, 12], v: [60, 150], ang: -Math.PI / 2 + g * 0.7, spread: 0.5, life: [0.6, 1] }); }); }); }); }
                }
                if (!ok && i >= 0) cells[i].classList.add('witness-cell--bad');
                lion(ok, [cells[S.answer]].concat(i >= 0 ? [cells[i]] : []));
                /* 答對：過關 */
                if (ok) {
                    cleared = level;
                    if (Reaction.setBest(ID, cleared, function (v, b) { return v > b; })) newRec = true;
                    Sfx.play('win');
                    T.setTip('點對了！就是牠！');
                    level++; meta();
                    kit.passCard(my, { level: cleared, host: root, hold: NEXT_MS - 400 }, startLevel);
                    return;
                }
                /* 答錯或超時：一次就結束，顯示你選的那張哪裡和目標不同 */
                Sfx.play('bad');
                var diffs = i >= 0 ? diffText(S.faces[i], S.target) : [];
                T.setTip(i < 0 ? '時間到！綠框才是剛才那隻' : '點錯了！綠框才是剛才那隻' + (diffs.length ? '（你選的' + diffs[0].replace(' → ', '，要找的是') + '）' : ''));
                meta();
                /* 結算 */
                kit.timedOut(i < 0); my.after(kit.endWait(2200), function () {
                    /* kit.resumeFrom：失敗後可從前 5 關繼續 */
                    var back = kit.resumeFrom(level);
                    kit.result(root, {                  /* kit.result：顯示結算卡片（成績、評語、再玩一次…），並自動記最佳紀錄、送世界排行榜 */
                        score: cleared,        /* 世界排行榜成績（跟 setBest 存的同一個數字） */
                        num: cleared + ' 關', label: cleared >= 8 ? '火眼金睛！' : (cleared >= 4 ? '記性不錯！' : '再試一次，會更準！'),
                        lines: diffs.slice(0, 3), isNew: newRec, sfx: cleared >= 5 ? 'win' : 'fail', onAgain: function () { round(1); },
                        resume: { level: back, run: function () { round(back); } }
                    });
                });
            }

            /* G.debug：測試用後門 */
            G.debug = {
                state: function () { return { level: level, state: state, cleared: cleared, S: S }; },
                pickRight: function () { if (state === 'pick') pick(S.answer); return state; },
                pickWrong: function () { if (state === 'pick') pick((S.answer + 1) % S.faces.length); return state; },
                skipLook: function () { if (state === 'look') startPick(lvId); }
            };
            /* 開場等 300 毫秒再開始第一關 */
            my.after(300, startLevel);
        }

        /* V1.34.0：從「個人最佳關卡 − 5」開始（沒玩過就是第 1 關），見 kit.enter（reaction_kit.js） */

        kit.enter(ID, round);
    }

    /* 遊戲身分證 */
    var G = {
        id: ID,
        name: '目擊證人',
        rule: '怪獸幼兒園點名！先看一隻小怪獸，**記住牠的樣子**（身材、頭頂、眼睛、眉毛、鼻子、嘴巴、配件）。等牠躲起來之後，從一群小怪獸裡**點出剛才那一隻**。越後面，大家越像，**選錯一次就結束**！',
        skin: SKIN,
        mount: mount,
        /* 世界排行榜的成績規格 */
        score: SCORE,
        /* test 匯出純函式給 Node 自動測試 */
        test: { dFor: dFor, optsFor: optsFor, lookSec: lookSec, pickSec: pickSec, randFace: randFace, hamming: hamming, variant: variant, makeSuspects: makeSuspects, diffText: diffText, gridFor: gridFor, SIZES: SIZES, RAMP_LEVELS: RAMP_LEVELS }
    };
    /* 登記到遊戲清單 */
    Reaction.register(G);
})();
