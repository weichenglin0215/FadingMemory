/* ═══════════════════════════════════════════════════════════════════
   reaction_whosaid.js — 秒反應・誰說的（企劃 164）
   樣式：css/games/reaction_whosaid.css（這款專屬的 class 一律以「whosaid-」開頭；共用元件在 css/reaction_common.css）
   幾個不同顏色的小人輪流說話，每說一句，頭上會出現漫畫的對話泡泡，泡泡裡寫著一個數字。
   說完之後問：「紅色的小人說過哪些數字？」下面有 0～9 十顆數字按鈕，依序按出那個顏色的小人說過的數字。
   記的是「來源」（誰說的），不只是數字本身。關卡制：按錯或來不及就結束，成績＝通過幾關。
   ───────────────────────────────────────────────────────────────────
   · 難度線性（RAMP_LEVELS 關走到頂）：小人第 1～2 關各 2 個，第 3 關起 3 個 → 5 個（玩家意見 2026-12：太容易、有點單調，第三題就改成三個人）；
     每個小人說的數字 1 → 3 個（所以總共說 2 → 15 句）；每一句泡泡出現的時間 0.9 秒 → 0.6 秒；作答限時 ＝ (ANS_BASE ＋ ANS_PER × 要按幾個數字) × 倍率。
   · 版面（玩家意見 2026-12）：下方數字按鈕的高度縮短成原本的 60%，省下的高度全部給上方的小人；小人與泡泡裡的數字都放大。
     一排最多 4 個人，超過 4 個（5 個）就分成上下兩排（3＋2）；layoutPeople 依舞台尺寸算出每個小人的位置與大小（純函式，單元測試直接測）。
   · V1.29（玩家意見）：不同的小人不會說出同一個數字（assignDigits：把 0～9 這 10 個數字先分給每個小人各一個「專屬的數字池」，
     每個小人只能從自己的池子裡說；池子夠大時同一個小人說的數字也不重複，池子不夠大（例如 5 個小人各只分到 2 個數字、卻要說 3 句）
     才讓同一個小人重複說自己的數字）。
   · 說話的順序：每個小人說的次數相同，整個順序隨機打亂（同一個小人可以連著說兩次）。
   · 按數字時每按一個就判定：按錯馬上結束，按對了會填進上方的格子；全部按對就過關。
   · 揭曉：每個小人說過的數字全部列出來。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    /* 新手導讀：整個檔案包在 (function () { ... })(); 裡（叫「立即執行函式」），裡面的變數都是這個檔案私有的，不會跟別的遊戲檔案的同名變數打架。
       檔案由上往下大致分成：① 參數區（標題寫著可以自己調整的參數：難度、秒數、文字大多在這）；② 純函式（只做計算、不碰畫面：出題、判斷對錯，單元測試直接測它們）；③ 畫面（mount 是進場、setup 是每一關開始時呼叫，負責把畫面建出來並處理點擊）。
       最後的 Reaction.register(G) 把這款遊戲「登記」給選單（沒有這行，選單就看不到它）。'use strict' 是嚴格模式：打錯變數名稱會直接報錯，而不是默默建立新變數。
       這款遊戲的代號是 'whosaid'：選單、成績、存檔都靠它；樣式在 css/games/reaction_whosaid.css，裡面的 class 名稱一律以 whosaid- 開頭。 */
    'use strict';

    var ID = 'whosaid';                                 /* 這款遊戲的代號：選單、成績、存檔、CSS class 前綴都用它 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 90 };  /* 成績規格：better（max＝越大越好、min＝越小越好）、decimals 小數位數、format 顯示格式、label 名稱、min／max 合理範圍（超出範圍的成績不會送排行榜） */
    var h = UI.h, kit = Reaction.kit;                   /* h：建立網頁元素的小工具；kit：闖關遊戲共用的工具箱 */

    /* ═══ 可以自己調的參數 ═══ */
    var RAMP_LEVELS = 30;                       /* 幾關之後難度到頂 */
    var PEOPLE_FIRST = 2, PEOPLE_FROM = 3;      /* 第 1 ～ (PEOPLE_FROM - 1) 關只有 PEOPLE_FIRST 個小人；第 PEOPLE_FROM 關起提早增加難度 */
    var PEOPLE = [3, 5];                        /* 小人幾個：第 PEOPLE_FROM 關 → 到頂（第 RAMP_LEVELS 關） */
    var SAYS = [1, 3];                          /* 每個小人說幾個數字：第 1 關 → 到頂 */
    var SAY_MS = [900, 600];                    /* 每一句的泡泡出現多久（毫秒）：第 1 關 → 到頂 */
    var GAP_MS = 220;                           /* 兩句之間的空檔（毫秒） */
    var ANS_BASE = 4000, ANS_PER = 1800;        /* 作答限時（毫秒）＝ (ANS_BASE ＋ ANS_PER × 要按幾個數字) × 倍率 */
    var ANS_MUL = [1.2, 0.8];                   /* 倍率：第 1 關 → 到頂 */
    var MAX_LEVEL = 90;                             /* 最後一關：過了第 90 關就算全破（也是成績的上限） */
    /* ── 版面（px；玩家意見 2026-12）── */
    var BTN_H = 50, GRID_GAP = 10;              /* 下方 0～9 數字按鈕：高度（原本 84，縮短成 60%）、兩排之間的空隙 */
    var SLOT_H = 78, SLOT_GAP = 12;             /* 答案格的高度（要跟 css 的 .whosaid-slot 一樣）、答案格跟按鈕之間的空隙 */
    var TOP_PAD = 52;                           /* 人物區的上緣（上面是「請看小人說了什麼數字」那行字） */
    var ROW_MAX = 4;                            /* 一排最多幾個人，超過就分成上下兩排 */
    var CELL_MAX = 150, SVG_MAX = 130;          /* 一個人佔的格子最寬多少、小人圖最寬多少 */
    var BUBBLE_ZONE = [100, 80];                /* 小人頭上留給對話泡泡的高度：一排時（泡泡大）、兩排時（泡泡小）。顏色名稱（「紅」「藍」…）直接寫在小人的身體上，下面不另外留一行 */
    var SVG_RATIO = 110 / 80;                   /* 小人圖的高寬比（viewBox 80×110） */
    /* 小人的顏色（名字、色相、飽和度、亮度）：紅、藍、綠、黃、紫，彼此夠不一樣 */
    var COLORS = [
        { n: '紅', h: 4, s: 76, l: 52 }, { n: '藍', h: 212, s: 72, l: 52 }, { n: '綠', h: 135, s: 55, l: 42 },
        { n: '黃', h: 46, s: 90, l: 50 }, { n: '紫', h: 282, s: 52, l: 52 }
    ];

    /* ═══ 純函式（也給 Node 測試用）═══ */
    /* 小人幾個：第 1～2 關各 2 個；第 3 關起 3 個，到第 RAMP_LEVELS 關線性增加到 5 個 */
    function peopleFor(level) {
        if (level < PEOPLE_FROM) return PEOPLE_FIRST;
        return kit.clamp(Math.round(kit.ramp(level - PEOPLE_FROM + 1, PEOPLE[0], PEOPLE[1], RAMP_LEVELS - PEOPLE_FROM + 1)), PEOPLE[0], PEOPLE[1]);  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */
    }
    /* 小人的版面：n 個小人、舞台寬 W、高 H → { rows 幾排, slotsTop 答案格上緣, gridH 按鈕總高, svgW／svgH 小人圖大小, big 泡泡是不是大的, items:[{ i 第幾個, left, width 格子左緣與寬, top 小人圖上緣 }] }。
       一排最多 ROW_MAX 個人，超過就平均分成上下兩排（5 個人＝上 3 下 2）。
       高度的分配（由上到下）：人物區 ＝ TOP_PAD ～ 答案格上緣；答案格在按鈕上方；按鈕貼著舞台下緣。每一排的高度 ＝ 人物區 ÷ 排數，
       再扣掉頭上的泡泡區（BUBBLE_ZONE），剩下的就是小人圖的高度；寬度也不能超過格子寬。這一排整組在自己的範圍裡上下置中。 */
    function layoutPeople(n, W, H) {
        var rows = Math.ceil(n / ROW_MAX), counts = [], left = n, r, i;
        for (r = 0; r < rows; r++) { var c = Math.ceil(left / (rows - r)); counts.push(c); left -= c; }   /* 5 個人 → [3, 2] */
        var gridH = 2 * BTN_H + GRID_GAP, slotsTop = H - gridH - SLOT_GAP - SLOT_H;
        var regionH = slotsTop - 8 - TOP_PAD, rowH = regionH / rows, bz = BUBBLE_ZONE[rows > 1 ? 1 : 0];
        var cw = Math.min(CELL_MAX, Math.floor((W - 20) / counts[0]));     /* 格子寬：以人最多的那一排為準，每排的格子一樣寬 */
        var svgH = Math.max(60, rowH - bz), svgW = Math.min(cw - 8, SVG_MAX, Math.floor(svgH / SVG_RATIO));
        svgH = Math.round(svgW * SVG_RATIO);
        var items = [], k = 0;
        for (r = 0; r < rows; r++) {
            var total = bz + svgH, top = TOP_PAD + r * rowH + Math.max(0, (rowH - total) / 2) + bz;   /* 小人圖上緣 */
            for (i = 0; i < counts[r]; i++) items.push({ i: k++, left: Math.round((W - counts[r] * cw) / 2 + i * cw), width: cw, top: Math.round(top) });
        }
        return { rows: rows, counts: counts, slotsTop: slotsTop, gridH: gridH, svgW: svgW, svgH: svgH, cell: cw, big: rows === 1, items: items };
    }
    function saysFor(level) { return kit.clamp(Math.round(kit.ramp(level, SAYS[0], SAYS[1], RAMP_LEVELS)), SAYS[0], SAYS[1]); }  /* kit.clamp(值, 最小, 最大)：把數值限制在範圍內（太小就取最小、太大就取最大） */
    function sayMs(level) { return Math.round(kit.ramp(level, SAY_MS[0], SAY_MS[1], RAMP_LEVELS)); }  /* Math.round：四捨五入成整數 */
    function ansMs(level) { return Math.round((ANS_BASE + ANS_PER * saysFor(level)) * kit.ramp(level, ANS_MUL[0], ANS_MUL[1], RAMP_LEVELS)); }
    /* 把 0～9 分給 n 個小人，每人說 m 個數字：回傳 digits[i]（第 i 個小人要說的 m 個數字，不同小人之間絕不重複）。
       作法：打亂 0～9，依序切成 n 個專屬池子（池子大小盡量平均）；每個小人從自己的池子抽 m 個，池子比 m 小就全部用上、不夠的再從自己的池子重複抽。 */
    function assignDigits(n, m, rand) {
        rand = rand || Math.random;                     /* 沒有傳亂數函式就用 Math.random（測試時可以傳固定的亂數，結果才能重現） */
        var all = kit.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], rand), base = Math.floor(all.length / n), extra = all.length % n, pos = 0, out = [];  /* kit.shuffle(陣列, rand)：把陣列隨機洗牌，回傳新陣列（不會動到原本的） */
        for (var i = 0; i < n; i++) {
            var size = base + (i < extra ? 1 : 0), pool = all.slice(pos, pos + size), say;
            pos += size;
            if (pool.length >= m) say = kit.shuffle(pool, rand).slice(0, m);
            else { say = pool.slice(); while (say.length < m) say.push(kit.pick(pool, rand)); say = kit.shuffle(say, rand); }  /* kit.pick(陣列, rand)：從陣列隨機挑一個元素 */
            out.push(say);
        }
        return kit.shuffle(out, rand);
    }
    /* 出一關：{ people（顏色清單）, events:[{ who 第幾個小人, digit }]（說話順序）, says（每人幾句）, ask（問的是第幾個小人）, expect（該小人說過的數字，依說話順序） } */
    function makeLevel(level, rand) {
        rand = rand || Math.random;
        var n = peopleFor(level), m = saysFor(level), i, j;
        var people = kit.sample(COLORS, n, rand);       /* kit.sample(陣列, n, rand)：從陣列隨機取 n 個不重複的元素 */
        var events = [], digits = assignDigits(n, m, rand);
        for (i = 0; i < n; i++) for (j = 0; j < m; j++) events.push({ who: i, digit: digits[i][j] });
        events = kit.shuffle(events, rand);
        var ask = kit.randInt(0, n - 1, rand);          /* kit.randInt(最小, 最大, rand)：隨機整數（含最小與最大） */
        var expect = events.filter(function (e) { return e.who === ask; }).map(function (e) { return e.digit; });  /* filter：留下符合條件的元素，回傳新陣列 */
        return { people: people, events: events, says: m, ask: ask, expect: expect };
    }
    /* 每個小人說過的數字（依說話順序），揭曉用 */
    function spoken(q) {
        return q.people.map(function (p, i) { return q.events.filter(function (e) { return e.who === i; }).map(function (e) { return e.digit; }); });  /* map：把陣列的每個元素轉換成別的東西，回傳新陣列 */
    }
    /* 結算畫面的評語：依成績回傳一句話 */
    function rating(n) {
        if (n >= 25) return '耳聰目明！';
        if (n >= 15) return '記憶力很強！';
        if (n >= 8) return '不錯喔！';
        if (n >= 3) return '再接再厲！';
        return '看清楚誰說了什麼，再來一次！';
    }

    /* mount：選單按下這款遊戲時會呼叫它。把「闖關」的流程（第幾關、過關、失敗、結算、最佳紀錄）交給共用骨架 kit.run，我們只提供 setup（每一關怎麼畫）、rating（評語）等小零件。 */
    function mount(root, ctx) {
        kit.run(root, ctx, {
            id: ID, G: G, maxLevel: MAX_LEVEL, goodAt: 6,
            numText: function (v) { return v + ' 關'; },
            rating: rating,
            lines: function (S) { return ['通過 ' + S.cleared + ' 關']; },
            setup: setup
        });
    }

    /* 小人的圖：頭（圓）＋身體（圓角梯形，上面寫著顏色名稱）；顏色就是身分 */
    function personSvg(p) {
        var fill = kit.hsl(p.h, p.s, p.l), edge = kit.hsl(p.h, p.s, Math.max(12, p.l - 24));
        return '<svg viewBox="0 0 80 110" aria-hidden="true"><circle cx="40" cy="26" r="20" fill="#FFE3B8" stroke="' + edge + '" stroke-width="3"/>' +
            '<circle cx="33" cy="25" r="2.6" fill="#4A3B1E"/><circle cx="47" cy="25" r="2.6" fill="#4A3B1E"/>' +
            '<path d="M32 34 Q40 40 48 34" fill="none" stroke="#4A3B1E" stroke-width="2.4" stroke-linecap="round"/>' +
            '<path d="M14 106 L18 58 Q40 46 62 58 L66 106 Z" fill="' + fill + '" stroke="' + edge + '" stroke-width="3" stroke-linejoin="round"/>' +
            '<text x="40" y="97" text-anchor="middle" class="whosaid-bodytext" stroke="' + edge + '">' + p.n + '</text></svg>';   /* 顏色名稱直接寫在身體上（白字、深色描邊，每種顏色都看得清楚） */
    }

    /* setup(api)：每一關開始時呼叫一次，負責出題並把這一關的畫面建出來。api 是共用骨架給的工具：api.stage（這一關的畫面容器）、api.level（第幾關）、
       api.after（延遲執行，換關後自動作廢）、api.timer（倒數計時）、api.pass／api.fail（過關／失敗）。 */
    function setup(api) {
        var stage = api.stage, level = api.level;       /* stage：這一關的畫面容器（要畫的東西都放進去）；level：現在是第幾關 */
        var q = makeLevel(level, api.rand);
        api.info = q;                                   /* 把這一關的題目資料掛在 api.info，測試與 debug 用（玩家看不到） */
        var sp = spoken(q);
        console.log('[誰說的] 第 ' + level + ' 關：' + q.people.length + ' 個小人、每人 ' + q.says + ' 句；順序 ' + q.events.map(function (e) { return q.people[e.who].n + e.digit; }).join(' ') + '；問 ' + q.people[q.ask].n + '，答案 ' + q.expect.join('') + '；每句 ' + sayMs(level) + ' ms，限時 ' + ansMs(level) + ' ms');  /* 在瀏覽器主控台（按 F12）印出這一關的出題內容，方便除錯與驗證 */

        var W = stage.clientWidth || 472, H = stage.clientHeight || 640;
        var n = q.people.length, L = layoutPeople(n, W, H);   /* L：每個小人放哪裡、多大（一排最多 4 人，超過分上下兩排） */
        var tip = h('div', { 'class': 'qz-note whosaid-tip', text: '請看小人說了什麼數字' });
        stage.appendChild(tip);                         /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
        var persons = q.people.map(function (p, i) {
            var it = L.items[i], el = h('div', { 'class': 'whosaid-person ' + (L.big ? 'whosaid-person--big' : 'whosaid-person--small') });
            el.style.width = it.width + 'px';
            el.style.left = it.left + 'px'; el.style.top = it.top + 'px';
            el.innerHTML = '<div class="whosaid-bubble"></div>' + personSvg(p);
            el.querySelector('svg').style.width = L.svgW + 'px';   /* 小人圖的寬度（高度跟著比例走） */
            stage.appendChild(el);
            return el;
        });
        var slots = h('div', { 'class': 'whosaid-slots' });
        slots.style.top = L.slotsTop + 'px';            /* 答案格貼在按鈕上方（按鈕變矮了，答案格跟著往下移，把空間讓給小人） */
        var slotEls = q.expect.map(function () { var s = h('div', { 'class': 'whosaid-slot', text: '' }); slots.appendChild(s); return s; });
        slots.style.visibility = 'hidden';
        stage.appendChild(slots);
        var phase = 'say', got = 0, padBtns = null;
        /* 依序讓每個小人說話 */
        var t = 500;
        q.events.forEach(function (e) {                 /* forEach：對陣列的每個元素各做一次 */
            api.after(t, function () {                  /* api.after(毫秒, 函式)：過幾毫秒再執行；這一關結束後會自動作廢（不會跑到下一關去） */
                persons.forEach(function (p) { p.classList.remove('whosaid-person--say'); });  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
                var el = persons[e.who];
                el.classList.add('whosaid-person--say');
                el.querySelector('.whosaid-bubble').textContent = String(e.digit);  /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
                Sfx.play('tick');                       /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
            });
            api.after(t + sayMs(level), function () {
                persons[e.who].classList.remove('whosaid-person--say');
                persons[e.who].querySelector('.whosaid-bubble').textContent = '';  /* querySelector：用 CSS 選擇器在網頁裡找元素 */
            });
            t += sayMs(level) + GAP_MS;
        });
        api.after(t + 150, function () {
            phase = 'ask';
            var c = q.people[q.ask];
            tip.innerHTML = '請依序按出 <span class="whosaid-who" style="background:' + kit.hsl(c.h, c.s, c.l) + '">' + c.n + '色小人</span> 說過的數字';
            slots.style.visibility = '';
            persons[q.ask].classList.add('whosaid-person--ask');
            var items = [];
            for (var d = 0; d <= 9; d++) (function (d) { items.push({ text: String(d), kind: 'sky', cls: 'whosaid-btn', onTap: function () { press(d); } }); })(d);
            padBtns = kit.btnGrid(stage, items, { cols: 5, h: BTN_H, gap: GRID_GAP }).btns;  /* kit.btnGrid：共用的按鈕列（一排大按鈕） */
            api.timer(ansMs(level), function () { reveal(null); });  /* 開始倒數（畫面上方的時間條）：時間到就呼叫後面那個函式 */
            if (level === 1 && kit.once('whosaid.hint')) kit.hintOn(stage, padBtns[q.expect[0]], { mode: 'tap', delay: 600, text: '請點擊數字' });  /* 操作提示（手指圖示指出該點哪裡）：玩家第一次按下就消失 */
        });

        function press(d) {
            if (api.over || phase !== 'ask') return;
            if (d !== q.expect[got]) { reveal(d); return; }
            slotEls[got].textContent = String(d); slotEls[got].classList.add('whosaid-slot--ok');
            got++;
            if (got >= q.expect.length) { phase = 'done'; reveal('ok'); }
        }
        function reveal(d) {
            if (api.over) return;
            phase = 'done';
            persons.forEach(function (p, i) { p.querySelector('.whosaid-bubble').textContent = sp[i].join(' '); p.classList.add('whosaid-person--list'); });
            q.expect.forEach(function (v, k) { if (!slotEls[k].textContent) { slotEls[k].textContent = String(v); slotEls[k].classList.add('whosaid-slot--miss'); } });
            if (d === 'ok') { kit.flash(stage, true, api.my); api.pass({ delay: 1400 }); return; }  /* kit.flash(舞台, 對或錯, 計時器)：畫面閃一下綠光（答對）或紅光（答錯） */
            kit.flash(stage, false, api.my);
            api.fail({ delay: 2600, lines: [            /* api.fail({ delay, lines })：宣告「失敗」，delay 毫秒後進結算畫面，lines 是結算要多寫的說明行 */
                (d == null ? '時間到！' : '按錯了（你按了 ' + d + '）') + '，' + q.people[q.ask].n + '色小人說過的是 ' + q.expect.join(' '),
                q.people.map(function (p, i) { return p.n + '：' + sp[i].join(' '); }).join('　')
            ] });
        }
        /* 給測試／debug 用：api.solve 自動走出正解、api.wrong 故意走錯一步、api.state 回報目前狀態（瀏覽器自動測試會呼叫它們，玩家用不到）。 */
        api.solve = function () { if (phase !== 'ask') return; q.expect.forEach(function (v, k) { slotEls[k].textContent = String(v); slotEls[k].classList.add('whosaid-slot--ok'); }); got = q.expect.length; reveal('ok'); };
        api.wrong = function () { if (phase !== 'ask') return; reveal((q.expect[0] + 1) % 10); };
    }

    /* 遊戲登記資料：id 代號、name 選單上的名稱、rule 玩法說明（**包起來的是粗體重點）、mount 進場函式、score 成績規格、test 給單元測試用的內部函式。 */
    var G = {
        id: ID,
        name: '誰說的',
        rule: '幾個不同顏色的小人輪流說話，頭上的泡泡會出現一個數字。說完後會問**某個顏色的小人說過哪些數字**，請用下面的數字按鈕**依序按出來**。按錯或來不及就結束，看你能過幾關。越後面，小人越多（一排最多四個人，五個人分成上下兩排）、說的數字也越多！',
        mount: mount,
        score: SCORE,
        /* test：把內部函式與參數交給單元測試（test/reaction/ 底下的 t_*.js）使用，遊戲本身不會用到。 */
        test: {
            assignDigits: assignDigits, peopleFor: peopleFor, saysFor: saysFor, sayMs: sayMs, ansMs: ansMs, makeLevel: makeLevel, spoken: spoken, rating: rating, layoutPeople: layoutPeople,
            RAMP_LEVELS: RAMP_LEVELS, PEOPLE: PEOPLE, PEOPLE_FIRST: PEOPLE_FIRST, PEOPLE_FROM: PEOPLE_FROM, SAYS: SAYS, SAY_MS: SAY_MS, GAP_MS: GAP_MS, MAX_LEVEL: MAX_LEVEL, COLORS: COLORS,
            BTN_H: BTN_H, GRID_GAP: GRID_GAP, SLOT_H: SLOT_H, TOP_PAD: TOP_PAD, ROW_MAX: ROW_MAX, BUBBLE_ZONE: BUBBLE_ZONE, CELL_MAX: CELL_MAX, SVG_RATIO: SVG_RATIO
        }
    };
    /* 把這款遊戲登記給選單（沒有這行，選單就看不到它） */
    Reaction.register(G);
})();
