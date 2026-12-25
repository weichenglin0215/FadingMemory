/* ═══════════════════════════════════════════════════════════════════
   reaction_diff.js — 秒反應・哪裡怪怪的
   樣式：css/games/reaction_diff.css（這款專屬的 class 一律以「diff-」開頭；共用元件在 css/reaction_common.css）
   畫面分成上下兩格，各有 10 個一樣的幾何圖形，其中 5 個的「大小」或「顏色」或「位置」不一樣。
   上格、下格的圖形都可以點，找齊 5 個就進下一關（全新的 10 個圖形，差異變小）。
   ───────────────────────────────────────────────────────────────────
   · 每一關：10 個圖形（形狀、顏色、位置都是新的），上下兩格擺一模一樣，再挑 5 個「對應的圖形」
     動手腳：差異種類 大小／顏色／位置 隨機（保證三種都至少出現一次）；動手腳的那一邊（上或下）也隨機，
     所以不能只盯著其中一格。
   · 差異大小全部隨關卡線性縮小（第 1 關 → 第 RAMP_LEVELS 關）：
        大小：半徑差 SIZE_START(45%) → SIZE_END(5%)
        顏色：色相差 HUE_START(75°) → HUE_END(18°)（V1.34 玩家意見「顏色差異太小」：原本 40° → 5°，最後幾關的 5° 色相差肉眼幾乎看不出來；放大成 75° → 18°，大小與位置的差異不變）
        位置：位移   POS_START(38px) → POS_END(3px)
   · 每一關限時 TIME_S 秒（V1.58.0，很寬裕）。點到沒有差異的圖形：每一關第一次點錯不算，第 MISTAKES_MAX 次（第二次）點錯就結束。
     畫面最上方的時間橫條顯示剩餘時間。成績＝通過幾關。結束時會把沒找到的差異圈出來。
   · 失敗之後可以從「失敗關卡 − 5」繼續。
   ═══════════════════════════════════════════════════════════════════ */

/* （檔案結構說明見 js/reaction_sticks.js 開頭的「新手導讀」） */
(function () {
    'use strict';

    var ID = 'diff';

    /* 世界排行榜的成績規格（欄位說明見 js/leaderboard.js 開頭）；資料庫 MF_games 裡 diff 那一列要一致
       （node test/leaderboard/gen_games_sql.cjs 會從這裡產生 insert，test/reaction/t_leaderboard.js 會檢查兩邊是否一致）。 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 200 };
    var h = UI.h;
    var kit = Reaction.kit;

    /* 設定集中在這一區 */
    /* ═══ 可以自己調的參數 ═══ */
    /* 差異量隨關卡線性縮小到第 RAMP_LEVELS 關 */
    var RAMP_LEVELS = 30;
    var TIME_S = 150;                           /* 每一關的時間限制（秒，V1.58.0，給得很寬裕）：時間到還沒找齊 5 個就結束 */
    /* 大小差異比例、色相差異度數、位置位移 px：三種差異各自的起始值與終點值 */
    var SIZE_START = 0.3, SIZE_END = 0.05;
    var HUE_START = 75, HUE_END = 18;           /* 色相差異（度）：第 1 關 → 第 RAMP_LEVELS 關（V1.34：原本 40 → 5，太小，放大成 75 → 18；圖形的飽和度與亮度固定，所以差 18° 以上才一眼看得出來） */
    var POS_START = 30, POS_END = 5;                /* 「位置不同」那種差異的位移量（px）：第 1 關 30 → 到頂 5（位移越小越難看出） */
    /* 同一關點錯幾次就結束（第 2 次點錯結束，第一次不扣） */
    var MISTAKES_MAX = 2;                      /* 同一關點到第幾個沒有差異的圖形就結束 */
    var NEXT_MS = 700;                              /* 答完一題後停多久才出下一題（毫秒，700 毫秒＝0.7 秒） */
    /* 每格版面是 4×3 = 12 個位置，從中挑 10 個放圖形，其中 5 個動手腳 */
    var COLS = 4, ROWS = 3, N_SHAPES = 10, N_DIFF = 5;
    /* 翻轉難度（V1.73，使用者指定新增）：下面那格整塊布翻過來，要在腦中翻回去再比對。
       FLIP_H_FROM 第幾關起「左右翻轉」、FLIP_V_FROM 第幾關起「上下翻轉」、FLIP_MIX_FROM 第幾關起兩種隨機出現；
       FLIP_POS 翻轉的關卡，位置差異放大幾倍（翻過來之後位置最難比，放寬一點才公平） */
    var FLIP_H_FROM = 6, FLIP_V_FROM = 11, FLIP_MIX_FROM = 16;
    var FLIP_POS = 1.6;
    /* 這一關怎麼翻：''＝不翻、'h'＝左右翻轉、'v'＝上下翻轉 */
    function flipFor(level, rand) { return level < FLIP_H_FROM ? '' : level < FLIP_V_FROM ? 'h' : level < FLIP_MIX_FROM ? 'v' : (rand || Math.random)() < 0.5 ? 'h' : 'v'; }
    var BASE_R = 30;                                /* 每個圖形的基本半徑（px） */
    /* 可以出現的圖形種類 */
    var SHAPES = ['circle', 'square', 'triangle', 'star', 'hexagon', 'diamond', 'pentagon'];
    /* 差異的三種種類：大小、顏色（hue 色相）、位置 */
    var KINDS = ['size', 'hue', 'pos'];

    function fmtBest(v) { return v == null ? '' : '最佳 ' + v + ' 關'; }

    /* ═══ 純函式（也給 Node 測試用）═══ */
    /* 這一關三種差異各自的量（線性隨關卡變小） */
    function amounts(level) {
        return {
            size: kit.ramp(level, SIZE_START, SIZE_END, RAMP_LEVELS),  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */
            hue: kit.ramp(level, HUE_START, HUE_END, RAMP_LEVELS),
            pos: kit.ramp(level, POS_START, POS_END, RAMP_LEVELS)
        };
    }

    /* 產生一關：10 個圖形（形狀、顏色、位置都是隨機的），上下兩格擺一樣，再挑 5 個「動手腳」（改大小、顏色或位置） */
    /* 產生一關。W×Hh 是每一格（上或下）的大小。回傳：
       { items:[{shape,hue,r,x,y}] (原本的 10 個), diffs:[{i, kind, panel('top'|'bot'), amount, dh, ds, dx, dy}] } */
    function makeLevel(level, W, Hh, rand) {
        rand = rand || Math.random;
        var amt = amounts(level), flip = flipFor(level, rand);
        if (flip) amt.pos *= FLIP_POS;
        /* 從 12 個格子隨機挑 10 個，每個圖形在格子裡再隨機偏移一點，讓畫面不要太整齊 */
        /* 從 4×3 = 12 個格子隨機挑 10 個，每個格子裡再亂數偏移一點 */
        var cells = [];
        for (var c = 0; c < COLS * ROWS; c++) cells.push(c);
        cells = kit.shuffle(cells, rand).slice(0, N_SHAPES);  /* kit.shuffle(陣列, rand)：把陣列隨機洗牌，回傳新陣列（不會動到原本的） */
        var cw = W / COLS, ch = Hh / ROWS;
        var items = cells.map(function (cell) {         /* map：把陣列的每個元素轉換成別的東西，回傳新陣列 */
            var cx = (cell % COLS + 0.5) * cw, cy = (Math.floor(cell / COLS) + 0.5) * ch;  /* Math.floor：無條件捨去成整數 */
            return {
                shape: kit.pick(SHAPES, rand),          /* kit.pick(陣列, rand)：從陣列隨機挑一個元素 */
                hue: kit.randInt(0, 359, rand),         /* kit.randInt(最小, 最大, rand)：隨機整數（含最小與最大） */
                r: BASE_R,
                x: cx + (rand() - 0.5) * Math.max(0, cw - 2 * BASE_R - 28),
                y: cy + (rand() - 0.5) * Math.max(0, ch - 2 * BASE_R - 28)
            };
        });
        /* 挑 5 個要動手腳的圖形，差異種類三種都至少出現一次，其餘隨機；每個差異改在上格或下格也是隨機的 */
        /* 挑 5 個動手腳；差異種類：三種都至少一次，其餘隨機 */
        var idx = kit.shuffle(items.map(function (_, i) { return i; }), rand).slice(0, N_DIFF);
        /* kinds 先放三種，再補到 5 個，最後洗牌 */
        var kinds = KINDS.slice();                      /* slice()：複製一份陣列（之後改複本，不會動到原本的資料） */
        while (kinds.length < N_DIFF) kinds.push(kit.pick(KINDS, rand));
        kinds = kit.shuffle(kinds, rand);
        var diffs = idx.map(function (i, k) {
            var kind = kinds[k], d = { i: i, kind: kind, panel: rand() < 0.5 ? 'top' : 'bot', amount: amt[kind], dh: 0, ds: 1, dx: 0, dy: 0 };
            if (kind === 'size') d.ds = 1 + (rand() < 0.5 ? -1 : 1) * amt.size;
            if (kind === 'hue') d.dh = (rand() < 0.5 ? -1 : 1) * amt.hue;
            if (kind === 'pos') {
                var a = rand() * Math.PI * 2;
                d.dx = Math.cos(a) * amt.pos; d.dy = Math.sin(a) * amt.pos;
                /* 位移後不能跑出格子：超出就改成反方向 */
                /* 位移後不能跑出格子：超出就反方向 */
                var it = items[i];
                if (it.x + d.dx < BASE_R || it.x + d.dx > W - BASE_R) d.dx = -d.dx;
                if (it.y + d.dy < BASE_R || it.y + d.dy > Hh - BASE_R) d.dy = -d.dy;
            }
            return d;
        });
        return { items: items, diffs: diffs, amt: amt, flip: flip };
    }
    /* 某一格（上或下）裡第 i 個圖形最終長什麼樣子：有動手腳的就套用差異 */
    /* 某一格（'top'／'bot'）裡第 i 個圖形最終的樣子 */
    function itemIn(level, panel, i) {
        var it = level.items[i], out = { shape: it.shape, hue: it.hue, r: it.r, x: it.x, y: it.y };
        level.diffs.forEach(function (d) {              /* forEach：對陣列的每個元素各做一次 */
            if (d.i === i && d.panel === panel) {
                out.r = it.r * d.ds;
                out.hue = (it.hue + d.dh + 360) % 360;
                out.x = it.x + d.dx; out.y = it.y + d.dy;
            }
        });
        return out;
    }
    /* 多邊形的頂點座標：依形狀算出各頂點（正多邊形用三角函式 cos／sin 算，星星則是外圈內圈交替） */
    function polyPoints(shape, r) {
        var pts = [], n, k;
        if (shape === 'triangle') { n = 3; }
        else if (shape === 'hexagon') { n = 6; }
        else if (shape === 'pentagon') { n = 5; }
        else if (shape === 'diamond') { return [[0, -r * 1.15], [r * 0.8, 0], [0, r * 1.15], [-r * 0.8, 0]]; }
        else if (shape === 'square') { return [[-r * 0.9, -r * 0.9], [r * 0.9, -r * 0.9], [r * 0.9, r * 0.9], [-r * 0.9, r * 0.9]]; }
        else if (shape === 'star') {
            for (k = 0; k < 10; k++) {
                var rr = k % 2 ? r * 0.48 : r * 1.1, a = -Math.PI / 2 + k * Math.PI / 5;
                pts.push([rr * Math.cos(a), rr * Math.sin(a)]);
            }
            return pts;
        }
        for (k = 0; k < n; k++) { var a2 = -Math.PI / 2 + k * 2 * Math.PI / n; pts.push([r * Math.cos(a2), r * Math.sin(a2)]); }
        return pts;
    }

    /* mount：遊戲進場點 */
    function mount(root, ctx) {
        var R = null;

        /* round：開一局（失敗後可從失敗關卡前 5 關繼續） */
        /* start：從第幾關開始（失敗後可從前 5 關繼續）*/
        function round(start) {
            if (R) R.dispose();
            R = kit.round();
            var my = R;
            root.innerHTML = '';                        /* innerHTML = ''：把元素裡面的東西全部清掉 */
            /* levelNo 目前關卡；cleared 已過幾關；newRec 有沒有破紀錄 */
            var levelNo = start || 1, cleared = levelNo - 1, newRec = false;

            /* 最上方的資訊區（「第 N 關」＋找到幾個＋時間倒數橫條＋說明文字「還能點錯幾次」，V1.58.0 統一，見 kit.top）：
               一開始就排好整個資訊區（含那一行說明文字的高度）——startLevel 一開頭就量上下格的大小，文字晚填會讓量到的比最後的大 */
            var T = kit.top(root, { tip: '\u00a0' });
            var cd = null;                              /* cd：這一關的倒數（kit.countdown 的回傳物件） */
            /* 建立畫面元素：上格、下格、「點錯了」提示 */
            var top = h('div', { 'class': 'diff-panel' });
            var bot = h('div', { 'class': 'diff-panel' });
            var flash = h('div', { 'class': 'diff-penalty', text: '點錯了' });
            root.appendChild(top);                      /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
            root.appendChild(bot);
            root.appendChild(flash);

            /* L 這一關的資料；found 已找到幾個；svgs 上下格的 SVG；t0 這關開始時間；foundSet 已找到的圖形編號；mistakes 這關已點錯幾次 */
            var L = null, found = 0, svgs = {}, t0 = 0, state = 'idle', foundSet = {}, mistakes = 0;

            /* 更新標題列右側的小字 */
            function meta() { ctx.setMeta(kit.meta(['第 ' + levelNo + ' 關', fmtBest(Reaction.getBest(ID))])); }  /* Reaction.getBest／setBest：讀／寫這款遊戲的個人最佳紀錄（存在手機的 localStorage） */
            /* 更新資訊區的文字（找到幾個、還能點錯幾次） */
            function paintHead() {
                var left = MISTAKES_MAX - 1 - mistakes;
                T.setHead('第 ' + levelNo + ' 關'); T.setInfo('找到 ' + found + ' / ' + N_DIFF);
                var flipTxt = L && L.flip ? (L.flip === 'h' ? '下格左右翻轉，' : '下格上下翻轉，') : '';
                T.setTip(flipTxt + (left > 0 ? '還能點錯 ' + left + ' 次' : '再點錯就結束了'));
                T.tip.classList.toggle('diff-tip--warn', left <= 0);       /* 只剩最後一次機會：說明文字變警示色 */
            }

            /* 畫其中一格（上或下）：每個圖形畫成 SVG 形狀，外加一個看不見但可點的「熱區」圓和標記圈 */
            function drawPanel(el, panel, W, Hh) {
                el.innerHTML = '';
                var svg = kit.svg('svg', { 'class': 'diff-svg', viewBox: '0 0 ' + W + ' ' + Hh }, el);  /* kit.svg(標籤, 屬性, 父元素)：建立 SVG 向量圖形元素（形狀、線條…），畫圖用，放大縮小不會糊 */
                svgs[panel] = svg;
            var fl = panel === 'bot' ? L.flip : '';                       // 只有下格會翻
            if (window.Skin) { el.style.backgroundImage = 'url(' + Skin.sprite('diff-panel', W, Hh, panelArt, 2) + ')'; }
            if (fl) svg.classList.add('diff-svg--flip' + fl);             // 開場先正著放，再翻過去（讓玩家看到「整塊布翻過來了」）
                L.items.forEach(function (_, i) {
                    var s = itemIn(L, panel, i);
                    var gx = fl === 'h' ? W - s.x : s.x, gy = fl === 'v' ? Hh - s.y : s.y;
                var g = kit.svg('g', { transform: 'translate(' + gx.toFixed(2) + ' ' + gy.toFixed(2) + ')' + (fl ? ' scale(' + (fl === 'h' ? '-1 1' : '1 -1') + ')' : '') }, svg);
                    var fillC = 'hsl(' + s.hue.toFixed(1) + ', 72%, 56%)';
                patch('diff-shape', s, s.r, fillC, g);
                if (window.Skin) { patch('diff-print', s, s.r, printUrl(i), g); patch('diff-seam', s, s.r - 5.5, 'none', g); }          // 淡花樣＋一圈縫線
                    kit.svg('circle', { 'class': 'diff-ring', r: BASE_R + 12, id: '' }, g);
                    var hit = kit.svg('circle', { 'class': 'diff-hit', r: BASE_R + 14 }, g);
                    hit.addEventListener('pointerdown', function (e) { e.preventDefault(); tap(i, panel, g); });  /* preventDefault：取消瀏覽器的預設動作（例如拖曳時的捲動、文字選取） */
                    g.setAttribute('data-i', i);        /* setAttribute：設定元素的 HTML 屬性（例如 aria-label、data-xxx） */
                });
            }

            /* 同時在上下兩格的同一個圖形外面加標記圈（答對綠色、揭曉橘色） */
            /* 一塊碎布：依形狀畫圓或多邊形（cls 樣式、r 半徑、fill 填色） */
        function patch(cls, s, r, fill, g) {
            if (s.shape === 'circle') return kit.svg('circle', { 'class': cls, r: r.toFixed(2), fill: fill }, g);
            return kit.svg('polygon', { 'class': cls, fill: fill, points: polyPoints(s.shape, r).map(function (p) { return p[0].toFixed(2) + ',' + p[1].toFixed(2); }).join(' ') }, g);
        }
        /* 某個圖形在特效層的位置（p＝'top' 或 'bot'） */
        function spotAt(i, p) { return Skin.at(svgs[p].querySelector('g[data-i="' + i + '"] .diff-hit'), 0.5, 0.5); }
        /* 穿針引線：針從 a 飛到 b，後面拖著一條虛線 */
        function threadTo(fx, a, b, ms, col) { fx.play(ms, function (x, p) { var q = Skin.io(Math.min(1, p / 0.72)), bend = 46, mx = (a.x + b.x) / 2 + bend, my0 = (a.y + b.y) / 2; function at(t) { return [(1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * mx + t * t * b.x, (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * my0 + t * t * b.y]; } x.globalAlpha = p > 0.8 ? (1 - p) / 0.2 : 1; x.beginPath(); for (var i = 0; i <= 24; i++) { var e = at(q * i / 24); if (i) x.lineTo(e[0], e[1]); else x.moveTo(e[0], e[1]); } x.strokeStyle = 'rgba(255,255,255,0.9)'; x.lineWidth = 7; x.lineCap = 'round'; x.stroke(); x.setLineDash([11, 8]); x.strokeStyle = col; x.lineWidth = 3.5; x.stroke(); x.setLineDash([]); var n = at(q), m = at(Math.max(0, q - 0.03)); needle(x, n[0], n[1], Math.atan2(n[1] - m[1], n[0] - m[0]) || 1.2); }); }

        function ringBoth(i, cls) {
                ['top', 'bot'].forEach(function (p) {
                    var g = svgs[p].querySelector('g[data-i="' + i + '"]');  /* querySelector：用 CSS 選擇器在網頁裡找元素 */
                    if (g) g.querySelector('.diff-ring').classList.add(cls);  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
                });
            }

            /* 開始一關 */
            function startLevel() {
                if (my.dead) return;
                L = makeLevel(levelNo, top.clientWidth, top.clientHeight);
                found = 0; foundSet = {}; mistakes = 0; state = 'play'; t0 = performance.now();
                drawPanel(top, 'top', top.clientWidth, top.clientHeight);
                drawPanel(bot, 'bot', bot.clientWidth, bot.clientHeight);
            if (window.Skin) {
                Skin.fx().clear();
                /* 開場示範：針線從上格的一塊布，縫到下格「同一塊」布 ＝ 上下對照著看（挑的是沒有差異的那種，不會洩漏答案） */
                Skin.intro(my, 'diff', 500, function (fx) {
                    var same = L.items.map(function (_, i) { return i; }).filter(function (i) { return !L.diffs.some(function (d) { return d.i === i; }); }).slice(0, 2);
                    same.forEach(function (i, k) { my.after(k * 1100, function () { if (state === 'play' && !found) threadTo(fx, spotAt(i, 'top'), spotAt(i, 'bot'), 1500, '#c2513f'); }); });
                });
            }
                /* 操作提示（只在第一次進遊戲時）：手指縮放，擺在「第一個不一樣的圖形」上（第一關的正確答案之一） */
                if (Reaction.kit.once('diff.hint')) Reaction.kit.hintOn(root, svgs.top.querySelector('g[data-i="' + L.diffs[0].i + '"] .diff-hit'), { mode: 'tap', text: '請點擊不一樣的圖形' });  /* kit.once(key)：同一個頁面只有第一次回傳 true（用來讓提示只出現一次） */
                paintHead(); meta();
                /* 主控台印出這一關三種差異量與 5 個差異的位置（驗證用） */
                try {
                    console.info('[哪裡怪怪的] 第 ' + levelNo + ' 關 差異量：大小 ±' + (L.amt.size * 100).toFixed(1) + '%、色相 ±' + L.amt.hue.toFixed(1) + '°、位置 ' + L.amt.pos.toFixed(1) + 'px；' +
                        L.diffs.map(function (d) { return '圖' + (d.i + 1) + ':' + ({ size: '大小', hue: '顏色', pos: '位置' })[d.kind] + '(' + (d.panel === 'top' ? '上' : '下') + '格改)'; }).join('、'));
                } catch (e) { }
                /* 時間限制（V1.58.0）：kit.countdown 讓時間橫條由左向右增長；時間到還沒找齊就結束 */
                cd = kit.countdown(my, T.time, TIME_S * 1000, function () { if (state === 'play') gameOver(true); });
            }

            /* 玩家點了某個圖形 */
            function tap(i, panel, g) {
                if (state !== 'play' || foundSet[i]) return;
                /* 這個圖形是不是 5 個差異之一 */
                var isDiff = L.diffs.some(function (d) { return d.i === i; });  /* some：陣列裡「只要有一個」元素符合條件就回傳 true */
                if (isDiff) {
                    foundSet[i] = true; found++;
                    ringBoth(i, 'diff-ring--ok');
                if (window.Skin) { var fa = spotAt(i, 'top'), fb = spotAt(i, 'bot'); threadTo(Skin.fx(), panel === 'top' ? fa : fb, panel === 'top' ? fb : fa, 800, '#2f8f57'); [fa, fb].forEach(function (o) { Skin.fx().burst('spark', o.x, o.y, { n: 9, cs: ['#ffd84d', '#ffffff', '#8fd6a0'], s: [6, 12], v: [70, 200], g: 60, life: [0.4, 0.8] }); }); }
                    Sfx.play('ok');                     /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
                    paintHead();
                    if (found >= N_DIFF) levelClear();
                    /* 不是差異：點錯，顯示橘色圈，累計次數，達上限就結束 */
                } else {
                    g.querySelector('.diff-ring').classList.add('diff-ring--bad');
                    my.after(450, function () { g.querySelector('.diff-ring').classList.remove('diff-ring--bad'); });
                    mistakes++;
                if (window.Skin) { var fo = spotAt(i, panel); Skin.fx().burst('puff', fo.x, fo.y, { n: 8, cs: ['#ffffff', '#efe0cc'], s: [10, 18], v: [40, 120], g: -10, life: [0.4, 0.7] }); g.classList.add('diff-shake'); my.after(450, function () { g.classList.remove('diff-shake'); }); }
                    Sfx.play('bad');
                    flash.classList.remove('diff-penalty--on'); void flash.offsetWidth; flash.classList.add('diff-penalty--on');
                    paintHead();
                    if (mistakes >= MISTAKES_MAX) gameOver();
                }
            }

            /* 過關 */
            function levelClear() {
                state = 'clear';
            if (window.Skin) {                                            // 過關：一根針把上下兩塊布縫在一起，灑鈕扣
                var ed = Skin.at(top, 0, 1), eb = Skin.at(bot, 1, 0), my0 = (ed.y + eb.y) / 2, x0 = ed.x, x1 = eb.x, fx = Skin.fx();
                fx.play(1900, function (x, p) { var q = Skin.out(Math.min(1, p / 0.4)), n = 26, k = q * n; x.beginPath(); for (var i = 0; i <= k; i++) { var e = [x0 + (x1 - x0) * i / n, my0 + (i % 2 ? 13 : -13)]; if (i) x.lineTo(e[0], e[1]); else x.moveTo(e[0], e[1]); } x.lineJoin = x.lineCap = 'round'; x.strokeStyle = Skin.INK; x.lineWidth = 9; x.stroke(); x.strokeStyle = '#f06a52'; x.lineWidth = 4; x.stroke(); if (q < 1) needle(x, x0 + (x1 - x0) * q + 14, my0, 0, 1.2); });
                my.after(420, function () { fx.burst('button', 250, my0, { n: 26, cs: ['#e0503f', '#f2b134', '#4f9d69', '#4a86c5', '#c06bb0'], s: [9, 16], v: [180, 480], life: [0.9, 1.6] }); });
                lion(true);
            }
                cleared = levelNo;
                if (Reaction.setBest(ID, cleared, function (v, b) { return v > b; })) newRec = true;
                if (cd) cd.stop(); T.time.clear();
                Sfx.play('win');
                levelNo++;
                kit.passCard(my, { level: cleared, host: root, hold: NEXT_MS, reveal: window.Skin ? 800 : 0 }, startLevel);
            }

            /* 結束：把沒找到的差異圈出來 */
            function gameOver(timeout) {
                if (state !== 'play') return;
                state = 'over';
            if (window.Skin) {                                            // 失敗：剪刀喀嚓剪過去，線頭掉下來
                var sd = Skin.at(top, 0, 1), se = Skin.at(bot, 1, 0), sy = (sd.y + se.y) / 2, fz = Skin.fx();
                fz.play(1200, function (x, p) { var px = sd.x - 40 + (se.x - sd.x + 130) * p; Skin.scissors(x, px, sy, 1.1, 0, '#d8503f', 0.16 + 0.34 * Math.abs(Math.sin(p * 16))); });
                fz.rain('confetti', { n: 26, cs: ['#d9cbb4', '#c9a58f', '#b9c4b0'], s: [6, 11] });
            }
                if (cd) cd.stop();                      /* 時間橫條停在原地（時間到的話就是整條紅色） */
                L.diffs.forEach(function (d) { if (!foundSet[d.i]) ringBoth(d.i, 'diff-ring--miss'); });
                lion(false);
                T.setTip((timeout === true ? '時間到了！' : '第二次點錯了！') + '黃圈是沒找到的');
                T.tip.classList.remove('diff-tip--warn');
                var failLevel = levelNo, back = kit.resumeFrom(failLevel), secs = Math.round((performance.now() - t0) / 1000);  /* Math.round：四捨五入成整數 */
                kit.timedOut(timeout === true); my.after(kit.endWait(2800, window.Skin ? 1200 : 0), function () {
                    kit.result(root, {                  /* kit.result：顯示結算卡片（成績、評語、再玩一次…），並自動記最佳紀錄、送世界排行榜 */
                        score: cleared,        /* 世界排行榜成績（跟 setBest 存的同一個數字） */
                        num: cleared + ' 關', label: timeout === true ? '時間到了' : '點錯兩次了',
                        lines: ['第 ' + failLevel + ' 關找到 ' + found + ' / ' + N_DIFF + '，花了 ' + secs + ' 秒'],
                        isNew: newRec, sfx: cleared >= 5 ? 'win' : 'fail',
                        onAgain: function () { round(1); },
                        resume: { level: back, run: function () { round(back); } }
                    });
                });
            }

            /* G.debug：測試用後門 */
            G.debug = {
                level: function () { return L; },
                state: function () { return { levelNo: levelNo, found: found, state: state, cleared: cleared }; },
                tapIdx: function (i, panel) { var g = svgs[panel || 'top'].querySelector('g[data-i="' + i + '"]'); tap(i, panel || 'top', g); },
                solve: function () { L.diffs.forEach(function (d) { if (!foundSet[d.i]) G.debug.tapIdx(d.i, d.panel === 'top' ? 'bot' : 'top'); }); },
                jump: function (n) { round(n); },
                timeUp: function () { gameOver(true); },
                mistakes: function () { return mistakes; }
            };
            /* 開場等 400 毫秒再開始第一關 */
            my.after(400, startLevel);
        }

        /* V1.34.0：從「個人最佳關卡 − 5」開始（沒玩過就是第 1 關），見 kit.enter（reaction_kit.js） */

        kit.enter(ID, round);
    }

    /* ═══ 主題外觀（V1.73）：拼布找不同 ═══
       上下兩格是兩塊拼布，每個圖形都是一塊縫上去的碎布。花布的圖案只有很淡的白色，不會影響比較顏色。 */
    var SKIN = {
        ink: 'dark', flat: true,
        bg: function (x, W, H) { Skin.wood(x, 0, 0, W, H, { c: '#f7e9cf', line: '#e3cda8', n: 7, seed: 21 }); }
    };
    /* 一格的底布：米白色亞麻布，四周縫一圈線 */
    function panelArt(x, w, h) { x.fillStyle = '#fffaf0'; x.fillRect(0, 0, w, h); }
    /* 五種白色的淡花樣（蓋在碎布上；上下兩格同一個圖形用同一種） */
    var PRINTS = [
        function (x) { x.fillStyle = '#fff'; [[5, 5], [15, 15]].forEach(function (p) { Skin.circ(x, p[0], p[1], 2.4); x.fill(); }); },
        function (x) { x.fillStyle = '#fff'; x.fillRect(0, 0, 9, 20); x.fillRect(0, 0, 20, 9); },
        function (x) { x.strokeStyle = '#fff'; x.lineWidth = 4; x.beginPath(); x.moveTo(-5, 15); x.lineTo(15, -5); x.moveTo(5, 25); x.lineTo(25, 5); x.stroke(); },
        function (x) { x.fillStyle = '#fff'; Skin.star(x, 10, 10, 5.4, 5, 0.45, 0); x.fill(); },
        function (x) { x.strokeStyle = '#fff'; x.lineWidth = 2; x.strokeRect(4, 4, 12, 12); }
    ];
    function printUrl(i) { var k = i % PRINTS.length; return Skin.pat('diff-print' + k, 20, 20, PRINTS[k]); }
    /* 一根縫衣針（針尖在原點，朝 rot 方向） */
    function needle(x, px, py, rot, s) { Skin.at0(x, px, py, rot, s || 1, function () { x.beginPath(); x.moveTo(0, 0); x.lineTo(-52, -4.5); x.quadraticCurveTo(-62, 0, -52, 4.5); x.closePath(); Skin.box(x, '#e4ebf0', 3); Skin.ell(x, -50, 0, 4, 1.3); x.fillStyle = Skin.INK; x.fill(); }); }
    /* 吉祥物舞獅：站在下緣，左、中、右挑一個最不會蓋到「漏找圈圈」的位置 */
    function lion(pass) {
        if (!window.Skin || !window.Mascot) return;
        var fx = Skin.fx(), y = fx.H - 4, h0 = pass ? 190 : 150;
        Reaction.kit.ownLion(fx, { x: pass ? 250 : Mascot.spot(document.querySelectorAll('.diff-ring--miss'), [250, 72, 428], y, h0), y: y, h: h0, moods: ['yeah'] });
    }
    /* ═══ 主題外觀結束 ═══ */

    /* 遊戲身分證 */
    var G = {
        skin: SKIN,                       // 主題外觀（背景與文字顏色；js/skin.js）
        id: ID,
        name: '哪裡怪怪的',
        rule: '畫面分成上下兩格，各有 10 個一樣的圖形，其中 5 個的大小、顏色或位置不一樣。上格、下格的圖形都可以點，**找齊 5 個就進下一關**，而且差異會越來越小。第 6 關起，下格會**左右翻轉**；第 11 關起會**上下翻轉**，要在腦中翻回來再比。每一關限時 2 分半鐘，慢慢找！但是每一關第一次點到沒有差異的圖形不要緊，**第二次點錯或時間到就結束了**。',
        mount: mount,
        /* 世界排行榜的成績規格 */
        score: SCORE,
        /* test 匯出純函式給 Node 自動測試 */
        test: { amounts: amounts, HUE_START: HUE_START, HUE_END: HUE_END, SIZE_START: SIZE_START, SIZE_END: SIZE_END, POS_START: POS_START, POS_END: POS_END, MISTAKES_MAX: MISTAKES_MAX, makeLevel: makeLevel, itemIn: itemIn, polyPoints: polyPoints, N_DIFF: N_DIFF, N_SHAPES: N_SHAPES, KINDS: KINDS, RAMP_LEVELS: RAMP_LEVELS, flipFor: flipFor, FLIP_H_FROM: FLIP_H_FROM, FLIP_V_FROM: FLIP_V_FROM, FLIP_MIX_FROM: FLIP_MIX_FROM, FLIP_POS: FLIP_POS }
    };
    /* 登記到遊戲清單 */
    Reaction.register(G);
})();
