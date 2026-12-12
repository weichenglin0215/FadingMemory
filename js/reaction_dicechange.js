/* ═══════════════════════════════════════════════════════════════════
   reaction_dicechange.js — 秒反應・誰被換掉了（原名「骰子少一點」，企劃 162；代號 dicechange 不變）
   樣式：css/games/reaction_dicechange.css（這款專屬的 class 一律以「dicechange-」開頭；共用元件在 css/reaction_common.css）
   一盤 emoji 圖案先亮出來讓你記住，接著全部縮小消失、再一格一格放大出現時，「有幾格的圖案被換成別的了」，把被換過的方格點出來。
   關卡制：點錯或來不及就結束，成績＝通過幾關。
   ───────────────────────────────────────────────────────────────────
   · 玩家意見（2026-12）：
       (1) 主題從骰子改成 emoji 圖案——骰子只要記數字，變成口頭記憶；emoji 才是真的要靠「看」記住圖案。
       (2) 看完題目後，所有方格「一起以自己的下緣為原點縮小到消失」（transform-origin 在下緣），畫面中央出現「請回憶剛剛方格圖案」；
       (3) 方格再次出現時，改成「隨機挑一格接著一格放大出現」（appearPlan：故意不從左上角依序出現，用隨機的順序干擾記憶）。
   · 階段（畫面下方每個階段都有文字提醒）：① 「請記住盤面」（顯示時間依方格數）→ ② 全部縮小消失，中央寫著「請回憶剛剛方格圖案」
       （從開始縮小算起共 COVER_MS＝3 秒）→ ③ 方格隨機一格接一格放大出現（全部出現完才開始作答、才開始倒數）→ ④ 「請點擊被換掉的方格」。
   · 方格數：第 1 關 2 格，之後每關多 1 格，最多 16 格（4×4）；被換掉的方格數：1 格 → 2 格（第 6 關起）→ 3 格（第 13 關起）→ 4 格（第 25 關起）。
       位置完全沒變，只有被換掉的那幾格圖案不一樣。
   · 換成什麼圖案（FAMILIES）：把長得像的 emoji 分成一組一組（笑臉、貓科、車子…）。盤面上的圖案都不重複；被換掉的那一格，
       「換成同一組裡長得很像的圖案」的機率隨關卡從 0 線性增加到 1（RAMP_LEVELS 關到頂）：前面的關卡換成完全不同的東西（容易發現），
       後面的關卡換成差一點點的（🐶→🐕）。換上去的圖案一定不是盤面上本來就有的，所以不會讓人誤會有兩個一樣的。
   · 記憶顯示時間 ＝ (SHOW_BASE ＋ SHOW_PER × 方格數) × 倍率（1.0 → 0.6，RAMP_LEVELS 關走到頂）；
     作答限時 ＝ (ANS_BASE ＋ ANS_PER × 方格數) × 倍率（1.2 → 0.8）。每格被換過的都要點到，點到沒換過的就失敗。
   · 揭曉：被換過的方格用橘框標出，下方寫出「原本圖案 → 換成的圖案」。
   · emoji 一律貼 PNG 圖集（js/emoji_png.js，每種裝置看到的都一樣），所以 FAMILIES 裡只能放圖集裡有的 emoji（t_dicechange 會檢查）；
     結算畫面的說明文字不放 emoji 字元（字型畫出來每個平台不一樣）。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    /* 新手導讀：整個檔案包在 (function () { ... })(); 裡（叫「立即執行函式」），裡面的變數都是這個檔案私有的，不會跟別的遊戲檔案的同名變數打架。
       檔案由上往下大致分成：① 參數區（標題寫著可以自己調整的參數：難度、秒數、文字大多在這）；② 純函式（只做計算、不碰畫面：出題、判斷對錯，單元測試直接測它們）；③ 畫面（mount 是進場、setup 是每一關開始時呼叫，負責把畫面建出來並處理點擊）。
       最後的 Reaction.register(G) 把這款遊戲「登記」給選單（沒有這行，選單就看不到它）。'use strict' 是嚴格模式：打錯變數名稱會直接報錯，而不是默默建立新變數。
       這款遊戲的代號是 'dicechange'：選單、成績、存檔都靠它；樣式在 css/games/reaction_dicechange.css，裡面的 class 名稱一律以 dicechange- 開頭。 */
    'use strict';

    var ID = 'dicechange';                              /* 這款遊戲的代號：選單、成績、存檔、CSS class 前綴都用它（改了主題，代號不變，玩家的最佳成績才接得上） */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 90 };  /* 成績規格：better（max＝越大越好、min＝越小越好）、decimals 小數位數、format 顯示格式、label 名稱、min／max 合理範圍（超出範圍的成績不會送排行榜） */
    var h = UI.h, kit = Reaction.kit;                   /* h：建立網頁元素的小工具；kit：闖關遊戲共用的工具箱 */

    /* ═══ 可以自己調的參數 ═══ */
    var CELLS_FIRST = 2, CELLS_MAX = 16;        /* 第 1 關有幾格；最多幾格（之後每關多 1 格） */
    var CHANGED_STEPS = [[1, 1], [6, 2], [13, 3], [25, 4]];   /* [從第幾關起, 被換掉幾格] */
    var COVER_MS = 3000;                        /* 從「開始縮小」算起，方格消失的時間（毫秒，企劃指定 3 秒） */
    var SHRINK_MS = 450;                        /* 全部一起縮小消失要多久（毫秒） */
    var GROW_MS = 260;                          /* 每一格放大出現要多久（毫秒） */
    var APPEAR_TOTAL_MS = 1600, APPEAR_GAP_MAX = 140;   /* 一格接一格出現：全部出完大約多久、兩格之間最多隔多久（毫秒；格數越多隔得越短） */
    var SHOW_BASE = 2000, SHOW_PER = 500;       /* 記憶顯示時間（毫秒）＝ (SHOW_BASE ＋ SHOW_PER × 方格數) × 倍率 */
    var SHOW_MUL = [1.0, 0.6];                  /* 倍率：第 1 關 → RAMP_LEVELS 關 */
    var ANS_BASE = 4000, ANS_PER = 1000;         /* 作答限時（毫秒）＝ (ANS_BASE ＋ ANS_PER × 方格數) × 倍率 */
    var ANS_MUL = [1.2, 0.8];                       /* 答題時間的倍率：第 1 關 1.2 倍 → 到頂 0.8 倍（越後面時間越短） */
    var SIMILAR = [0, 1];                       /* 被換掉的那一格「換成同一組裡長得像的圖案」的機率：第 1 關 → 到頂（0＝一律換成完全不同的東西） */
    var RAMP_LEVELS = 30;                       /* 第幾關起難度到頂（記憶時間、作答時間的倍率、換成長得像的機率走到最後一個值） */
    var MAX_LEVEL = 90;                             /* 最後一關：過了第 90 關就算全破（也是成績的上限） */
    var EMOJI_RATIO = 0.62;                     /* 方格裡的圖案占方格邊長的幾成 */
    /* 長得像的 emoji 一組一組（都要在圖集 js/emoji_png.js 裡；每組至少 3 個，不同組不重複）。
       盤面上的圖案從全部的圖案裡隨機挑（不重複）；被換掉的那一格，後面的關卡會從「同一組」挑一個長得像的 */
    var FAMILIES = [
        ['😀', '😃', '😄', '😁', '😆', '😅'],           /* 大笑臉 */
        ['🙂', '🙃', '😉', '😊', '😌'],                 /* 微笑臉 */
        ['😍', '🤩', '😘', '😗', '😚', '😙'],           /* 愛心眼、親親 */
        ['😋', '😛', '😜', '🤪', '😝'],                 /* 吐舌頭 */
        ['😐', '😑', '😶', '😒', '🙄'],                 /* 面無表情 */
        ['😴', '😪', '😔', '🤒', '🤕', '😷'],           /* 睏、生病 */
        ['🐱', '🐈', '🦁', '🐯', '🐅', '🐆'],           /* 貓科 */
        ['🐶', '🐕', '🐺', '🦊', '🦝'],                 /* 犬科 */
        ['🐴', '🐎', '🦄', '🦓', '🦌'],                 /* 馬 */
        ['🐮', '🐂', '🐃', '🐄'],                       /* 牛 */
        ['🐷', '🐖', '🐗', '🐏', '🐑', '🐐'],           /* 豬、羊 */
        ['🐰', '🐇', '🐿', '🦔'],                       /* 兔、鼠 */
        ['🐻', '🐨', '🐼', '🐵'],                       /* 熊、猴 */
        ['🐔', '🐓', '🐣', '🐤'],                       /* 雞 */
        ['🍎', '🍏', '🍅', '🍑', '🍒', '🍓'],           /* 紅綠水果 */
        ['🍊', '🍋', '🍌', '🍍', '🥭'],                 /* 黃橘水果 */
        ['🍇', '🍈', '🍉', '🥝'],                       /* 葡萄、瓜 */
        ['🥕', '🌽', '🥒', '🥦', '🥬', '🌶'],           /* 蔬菜 */
        ['🚗', '🚘', '🚙', '🚚', '🚛', '🚜'],           /* 車 */
        ['🏍', '🛵', '🚲', '🛴'],                       /* 兩輪車 */
        ['⛵', '🛳', '🚢', '✈', '🛩', '🚁'],            /* 船、飛機 */
        ['🍩', '🍰', '🍬', '🍭', '🍡', '🍮']            /* 甜點 */
    ];
    var POOL = [];                                      /* 全部的圖案（攤平） */
    FAMILIES.forEach(function (f) { f.forEach(function (c) { POOL.push(c); }); });
    var FAMILY_OF = {};                                 /* 圖案 → 它是第幾組 */
    FAMILIES.forEach(function (f, i) { f.forEach(function (c) { FAMILY_OF[c] = i; }); });

    /* ═══ 純函式（也給 Node 測試用）═══ */
    function cellsFor(level) { return Math.min(CELLS_MAX, CELLS_FIRST + level - 1); }
    function changedFor(level) {
        var c = 1;
        CHANGED_STEPS.forEach(function (s) { if (level >= s[0]) c = s[1]; });  /* forEach：對陣列的每個元素各做一次 */
        return Math.min(c, Math.floor(cellsFor(level) / 2));  /* Math.floor：無條件捨去成整數 */
    }
    function showMs(level) { return Math.round((SHOW_BASE + SHOW_PER * cellsFor(level)) * kit.ramp(level, SHOW_MUL[0], SHOW_MUL[1], RAMP_LEVELS)); }  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */
    function ansMs(level) { return Math.round((ANS_BASE + ANS_PER * cellsFor(level)) * kit.ramp(level, ANS_MUL[0], ANS_MUL[1], RAMP_LEVELS)); }  /* Math.round：四捨五入成整數 */
    function similarP(level) { return kit.ramp(level, SIMILAR[0], SIMILAR[1], RAMP_LEVELS); }   /* 換成長得像的圖案的機率 */
    /* 方格排成幾欄：2～3 格排一列、4 格 2×2、5～9 格 3 欄、10 格以上 4 欄 */
    function colsFor(n) { return n <= 3 ? n : (n === 4 ? 2 : (n <= 9 ? 3 : 4)); }
    /* 在 W×H 的區域排方格：回傳每格的位置 { x, y }（左上角）與邊長 cell；最後一列不滿時置中 */
    function layout(n, W, H) {
        var cols = colsFor(n), rows = Math.ceil(n / cols), gap = 14;  /* Math.ceil：無條件進位成整數 */
        var cell = Math.floor(Math.min((W - (cols - 1) * gap) / cols, (H - (rows - 1) * gap) / rows, 150));
        var pos = [];
        for (var i = 0; i < n; i++) {
            var r = Math.floor(i / cols), c = i % cols, inRow = (r === rows - 1) ? n - r * cols : cols;
            var rowW = inRow * cell + (inRow - 1) * gap;
            pos.push({ x: Math.round((W - rowW) / 2 + c * (cell + gap)), y: Math.round((H - (rows * cell + (rows - 1) * gap)) / 2 + r * (cell + gap)) });
        }
        return { cols: cols, rows: rows, cell: cell, gap: gap, pos: pos };
    }
    /* 這一格要換成什麼：before＝原本的圖案，used＝盤面上已經有的圖案（換上去的不能跟它們重複）；similar＝true 時優先從同一組挑長得像的 */
    function replacement(before, used, similar, rand) {
        var fam = FAMILIES[FAMILY_OF[before]], cands;
        if (similar) {
            cands = fam.filter(function (c) { return used.indexOf(c) < 0; });
            if (cands.length) return kit.pick(cands, rand);        /* kit.pick(陣列, rand)：從陣列隨機挑一個元素 */
        }
        cands = POOL.filter(function (c) { return used.indexOf(c) < 0 && FAMILY_OF[c] !== FAMILY_OF[before]; });   /* 完全不同的東西：別組的，而且盤面上沒有 */
        if (!cands.length) cands = POOL.filter(function (c) { return used.indexOf(c) < 0; });
        return kit.pick(cands, rand);
    }
    /* 出一關：{ n, before（原本的圖案）, after（最後亮出來的圖案）, changed（被換掉的是第幾格，由小到大）, similar（被換掉的格子是不是「換成長得像的」，跟 changed 一一對應） } */
    function makeLevel(level, rand) {
        rand = rand || Math.random;                     /* 沒有傳亂數函式就用 Math.random（測試時可以傳固定的亂數，結果才能重現） */
        var n = cellsFor(level), k = changedFor(level), i;
        var before = kit.sample(POOL, n, rand);         /* kit.sample(陣列, n, rand)：從陣列隨機取 n 個不重複的元素（盤面上的圖案都不一樣） */
        var idx = []; for (i = 0; i < n; i++) idx.push(i);
        var changed = kit.sample(idx, k, rand).sort(function (a, b) { return a - b; });
        var after = before.slice(), used = before.slice(), similar = [], p = similarP(level);   /* slice()：複製一份陣列（之後改複本，不會動到原本的資料） */
        changed.forEach(function (c) {
            var sim = rand() < p;
            var to = replacement(before[c], used, sim, rand);
            after[c] = to; used.push(to);               /* 換上去的也算「已經用了」：兩格不會被換成同一個圖案 */
            similar.push(FAMILY_OF[to] === FAMILY_OF[before[c]]);
        });
        return { n: n, before: before, after: after, changed: changed, similar: similar };
    }
    /* 方格重新出現的順序：隨機的排列（故意不從左上角依序出現）；gap＝兩格之間隔幾毫秒（格數越多隔得越短，全部出完大約 APPEAR_TOTAL_MS） */
    function appearPlan(n, rand) {
        var idx = []; for (var i = 0; i < n; i++) idx.push(i);
        return { order: kit.shuffle(idx, rand), gap: Math.min(APPEAR_GAP_MAX, Math.floor(APPEAR_TOTAL_MS / n)) };   /* kit.shuffle(陣列, rand)：把陣列隨機洗牌，回傳新陣列（不會動到原本的） */
    }
    /* 結算畫面的評語：依成績回傳一句話 */
    function rating(n) {
        if (n >= 25) return '記憶力驚人！';
        if (n >= 15) return '過目不忘！';
        if (n >= 8) return '不錯喔！';
        if (n >= 3) return '再接再厲！';
        return '記住每一格的圖案，再來一次！';
    }

    /* mount：選單按下這款遊戲時會呼叫它。把「闖關」的流程（第幾關、過關、失敗、結算、最佳紀錄）交給共用骨架 kit.run，我們只提供 setup（每一關怎麼畫）、rating（評語）等小零件。
       圖案是貼圖：圖集載好才開始（不然時間已經在跑、圖卻是空白的）。 */
    function mount(root, ctx) {
        Reaction.emojiPng.whenReady(root, function () { kit.run(root, ctx, {
            id: ID, G: G, maxLevel: MAX_LEVEL, goodAt: 6,
            numText: function (v) { return v + ' 關'; },
            rating: rating,
            lines: function (S) { return ['通過 ' + S.cleared + ' 關']; },
            setup: setup
        }); });
    }

    /* setup(api)：每一關開始時呼叫一次，負責出題並把這一關的畫面建出來。api 是共用骨架給的工具：api.stage（這一關的畫面容器）、api.level（第幾關）、
       api.after（延遲執行，換關後自動作廢）、api.timer（倒數計時）、api.pass／api.fail（過關／失敗）。 */
    function setup(api) {
        var stage = api.stage, level = api.level;       /* stage：這一關的畫面容器（要畫的東西都放進去）；level：現在是第幾關 */
        var q = makeLevel(level, api.rand), EP = Reaction.emojiPng;
        api.info = q;                                   /* 把這一關的題目資料掛在 api.info，測試與 debug 用（玩家看不到） */
        console.log('[誰被換掉了] 第 ' + level + ' 關：' + q.n + ' 格 ' + q.before.join('') + ' → ' + q.after.join('') + '，被換掉的是第 ' + q.changed.map(function (c) { return c + 1; }).join('、') + ' 格（長得像：' + q.similar.join('、') + '）；記憶 ' + showMs(level) + ' ms，消失 ' + COVER_MS + ' ms，作答 ' + ansMs(level) + ' ms');  /* 在瀏覽器主控台（按 F12）印出這一關的出題內容，方便除錯與驗證 */

        var W = stage.clientWidth || 472, H = stage.clientHeight || 640, areaH = H - 120;
        var lay = layout(q.n, W, areaH);
        var msg = h('div', { 'class': 'qz-note dicechange-msg' });
        stage.appendChild(msg);                         /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
        var emojiFont = Math.round(lay.cell * EMOJI_RATIO * EP.FONT / EP.CELL);   /* EP.el 要的是「字級」：貼圖邊長 ＝ 字級 × CELL ÷ FONT */
        function put(d, ch) { d.textContent = ''; d.appendChild(EP.el(ch, emojiFont)); }   /* 把圖案放進方格（textContent = ''：先清空） */
        var cells = q.before.map(function (v, i) {      /* map：把陣列的每個元素轉換成別的東西，回傳新陣列 */
            var d = h('div', { 'class': 'dicechange-cell' });
            put(d, v);
            d.style.left = lay.pos[i].x + 'px'; d.style.top = lay.pos[i].y + 'px';
            d.style.width = d.style.height = lay.cell + 'px';
            stage.appendChild(d);
            return d;
        });
        var phase = 'show', found = 0, picked = {};
        function ask() { return '請點出被換掉的方格（還有 ' + (q.changed.length - found) + ' 格）'; }
        msg.textContent = '請記住盤面（約 ' + Math.round(showMs(level) / 1000) + ' 秒）';  /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
        api.after(showMs(level), function () {          /* api.after(毫秒, 函式)：過幾毫秒再執行；這一關結束後會自動作廢（不會跑到下一關去） */
            phase = 'cover';
            cells.forEach(function (d) { d.style.transitionDuration = SHRINK_MS + 'ms'; d.classList.add('dicechange-cell--gone'); });   /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡）；一起以下緣為原點縮小到消失 */
            var mid = h('div', { 'class': 'qz-note dicechange-center', text: '請回憶剛剛方格圖案' });
            stage.appendChild(mid);
            msg.textContent = '圖案收起來了（' + (COVER_MS / 1000) + ' 秒）';
            api.after(COVER_MS, function () {
                mid.remove();
                phase = 'appear';
                msg.textContent = '圖案回來了，請看清楚…';
                var plan = appearPlan(q.n, api.rand);
                plan.order.forEach(function (ci, k) {   /* 隨機挑一格接著一格放大出現（不是從左上角依序） */
                    api.after(k * plan.gap, function () {
                        put(cells[ci], q.after[ci]);    /* 還縮在看不見的時候，先換成「後來」的圖案 */
                        cells[ci].style.transitionDuration = GROW_MS + 'ms';
                        cells[ci].classList.remove('dicechange-cell--gone');
                        Sfx.play('tick');               /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
                    });
                });
                api.after((q.n - 1) * plan.gap + GROW_MS + 60, function () {   /* 全部都出現了才開始作答、開始倒數（每個人看到的時間一樣公平） */
                    phase = 'answer';
                    msg.textContent = ask();
                    api.timer(ansMs(level), function () { reveal(null); });  /* 開始倒數（畫面上方的時間條）：時間到就呼叫後面那個函式 */
                    if (level === 1 && kit.once('dicechange.hint')) kit.hintOn(stage, cells[q.changed[0]], { mode: 'tap', delay: 700, text: '請點擊圖案不一樣的方格' });  /* 操作提示（手指圖示指出該點哪裡）：玩家第一次按下就消失 */
                });
            });
        });
        cells.forEach(function (d, i) {
            kit.onTap(d, function () {                  /* kit.onTap(元素, 函式)：幫元素綁定「點一下」的動作（手機觸控與電腦滑鼠通用，反應比一般 click 快） */
                if (api.over || phase !== 'answer' || picked[i]) return;
                if (q.changed.indexOf(i) < 0) { reveal(i); return; }  /* indexOf：找元素在陣列（或字串）裡的位置，找不到回傳 −1（所以 < 0 代表「不在裡面」） */
                picked[i] = true; found++;
                d.classList.add('dicechange-cell--found');
                Sfx.play('ok');
                msg.textContent = found >= q.changed.length ? '全部找到了！' : ask();
                if (found >= q.changed.length) { phase = 'done'; reveal('ok'); }
            });
        });

        /* 揭曉：被換過的方格用橘框＋「原本 → 後來」（兩個小圖案）標出來 */
        function reveal(i) {
            if (api.over) return;
            phase = 'done';
            q.changed.forEach(function (c) {
                cells[c].classList.add(picked[c] ? 'dicechange-cell--found' : 'dicechange-cell--miss');
                var lab = h('div', { 'class': 'dicechange-chg' });
                lab.appendChild(EP.el(q.before[c], 30, true)); lab.appendChild(h('span', { text: ' → ' })); lab.appendChild(EP.el(q.after[c], 30, true));
                lab.style.left = lay.pos[c].x + 'px'; lab.style.top = (lay.pos[c].y + lay.cell - 6) + 'px'; lab.style.width = lay.cell + 'px';
                stage.appendChild(lab);
            });
            if (i === 'ok') { kit.flash(stage, true, api.my); api.pass({ delay: 1500 }); return; }  /* kit.flash(舞台, 對或錯, 計時器)：畫面閃一下綠光（答對）或紅光（答錯） */
            if (typeof i === 'number') cells[i].classList.add('dicechange-cell--wrong');
            kit.flash(stage, false, api.my);
            api.fail({                                  /* api.fail({ delay, lines })：宣告「失敗」，delay 毫秒後進結算畫面，lines 是結算要多寫的說明行（不放 emoji 字元） */
                delay: 2600, lines: [
                    (i == null ? '時間到！' : '那一格的圖案沒有變') + '（被換掉的有 ' + q.changed.length + ' 格）',
                    '被換掉的是第 ' + q.changed.map(function (c) { return c + 1; }).join('、') + ' 格（畫面上有標出來）'
                ]
            });
        }
        /* 給測試／debug 用：api.solve 自動走出正解、api.wrong 故意走錯一步、api.state 回報目前狀態（瀏覽器自動測試會呼叫它們，玩家用不到）。 */
        api.solve = function () {
            /* 驗證用：把被換掉的全部點出來（必須等到進入作答階段） */
            if (phase !== 'answer') return;
            q.changed.forEach(function (c) { if (!picked[c]) { picked[c] = true; found++; } });
            reveal('ok');
        };
        api.wrong = function () {
            if (phase !== 'answer') return;
            var other = 0; while (q.changed.indexOf(other) >= 0) other++;
            reveal(other);
        };
    }

    /* 遊戲登記資料：id 代號、name 選單上的名稱、rule 玩法說明（**包起來的是粗體重點）、mount 進場函式、score 成績規格、test 給單元測試用的內部函式。 */
    var G = {
        id: ID,
        name: '誰被換掉了',
        rule: '**先記住盤面上的圖案**，接著全部縮小消失 3 秒，再一格一格隨機放大出現時，**有幾格的圖案被換成別的了，把它們點出來**。一開始 2 格，之後每關多一格，被換掉的也會越來越多，換上的圖案也越來越像原本的。點錯或來不及就結束，看你能過幾關。',
        mount: mount,
        score: SCORE,
        /* test：把內部函式與參數交給單元測試（test/reaction/ 底下的 t_*.js）使用，遊戲本身不會用到。 */
        test: {
            cellsFor: cellsFor, changedFor: changedFor, showMs: showMs, ansMs: ansMs, similarP: similarP, colsFor: colsFor, layout: layout, makeLevel: makeLevel, replacement: replacement, appearPlan: appearPlan, rating: rating,
            FAMILIES: FAMILIES, POOL: POOL, FAMILY_OF: FAMILY_OF, CELLS_FIRST: CELLS_FIRST, CELLS_MAX: CELLS_MAX, COVER_MS: COVER_MS, SHRINK_MS: SHRINK_MS, GROW_MS: GROW_MS, APPEAR_TOTAL_MS: APPEAR_TOTAL_MS, APPEAR_GAP_MAX: APPEAR_GAP_MAX,
            RAMP_LEVELS: RAMP_LEVELS, MAX_LEVEL: MAX_LEVEL, CHANGED_STEPS: CHANGED_STEPS, SIMILAR: SIMILAR
        }
    };
    /* 把這款遊戲登記給選單（沒有這行，選單就看不到它） */
    Reaction.register(G);
})();
