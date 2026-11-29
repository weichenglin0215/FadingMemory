/* ═══════════════════════════════════════════════════════════════════
   reaction_flipten.js — 秒反應・翻牌湊十（深思篇 509「翻牌湊十」）
   樣式：css/games/reaction_flipten.css（class 一律以「flipten-」開頭）
   ───────────────────────────────────────────────────────────────────
   · 玩法：數字牌蓋著排成方陣（數字 1～9）。每次翻兩張：**加起來是 10 就消掉；不是就蓋回去。**全部消完就過關。
     **翻牌的次數有上限**（畫面上有「剩 N 次」）。每翻錯一次，兩張牌的數字會露出 SHOW_MS（預設 1.5 秒）再蓋回——
     這是給你看的時間，不是作答的時限（但整關有寬鬆的時間限制，見 TIME_S）；要記住它們在哪裡。
   · 頓悟：記位置＋心算互補數（1-9、2-8、3-7、4-6、5-5）。翻到 1 之後，要去找 9 在哪；翻過的牌要記得。
   · V1.47（玩家意見）：發牌後**盡量不要讓「加起來是 10 的兩張牌」左右相鄰或上下相鄰**（相鄰的話，翻到一張順手翻旁邊那張就中了，太容易）。
     但也不要完全避免：每發現一組這樣的相鄰，就擲一次骰子，有 KEEP_ADJ_P（30%）的機會「保留」它們相鄰，其餘 70% 才把其中一張跟別處的牌對調（見 spread）。
   · 時間限制（V1.57.0 玩家意見）：每一關有時間限制，給得很寬鬆——第 1 關 1 分鐘，之後隨關卡增加（TIME_S：60 → 240 秒，到第 RAMP_LEVELS 關為止）；時間到還沒消完就失敗。
   · 關卡：8 張（第 1～5 關）→ 16 張（第 6～15 關）→ 24 張（第 16 關起；每列 COLS 張，目前每列 6 張＝4 列 × 6 欄）。
   · 翻牌上限 ＝ 「完美記憶策略」在這個牌面要翻的次數 ＋ 寬限（第 1 → 30 關：SLACK 目前是 2 → 12，越後面寬限越多；原本是 12 → 4）。
     完美記憶策略（perfectFlips）：永遠記得每張翻過的牌；只要記得的牌裡有一組湊成十，就翻它們；
     否則翻一張沒翻過的牌（由左上往右下），記得它的互補牌就去翻，不然再翻一張沒翻過的牌。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    /* 新手導讀：整個檔案包在 (function () { ... })(); 裡（叫「立即執行函式」），裡面的變數都是這個檔案私有的，不會跟別的遊戲檔案的同名變數打架。
       檔案由上往下大致分成：① 參數區（標題寫著可以自己調整的參數：難度、秒數、文字大多在這）；② 純函式（只做計算、不碰畫面：出題、判斷對錯，單元測試直接測它們）；③ 畫面（mount 是進場、setup 是每一關開始時呼叫，負責把畫面建出來並處理點擊）。
       最後的 Reaction.register(G) 把這款遊戲「登記」給選單（沒有這行，選單就看不到它）。'use strict' 是嚴格模式：打錯變數名稱會直接報錯，而不是默默建立新變數。
       這款遊戲的代號是 'flipten'：選單、成績、存檔都靠它；樣式在 css/games/reaction_flipten.css，裡面的 class 名稱一律以 flipten- 開頭。 */
    'use strict';

    var ID = 'flipten';                                 /* 這款遊戲的代號：選單、成績、存檔、CSS class 前綴都用它 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 90 };  /* 成績規格：better（max＝越大越好、min＝越小越好）、decimals 小數位數、format 顯示格式、label 名稱、min／max 合理範圍（超出範圍的成績不會送排行榜） */
    var h = UI.h, kit = Reaction.kit;                   /* h：建立網頁元素的小工具；kit：闖關遊戲共用的工具箱 */

    /* ═══ 可以自己調的參數 ═══ */
    var STAGES = [{ cards: 6, to: 1 },
    { cards: 8, to: 2 }, { cards: 10, to: 3 },
    { cards: 12, to: 4 }, { cards: 14, to: 5 },
    { cards: 16, to: 6 }, { cards: 18, to: 7 },
    { cards: 20, to: 8 }, { cards: 22, to: 9 },
    { cards: 24, to: 10 }, { cards: 26, to: 11 },
    { cards: 28, to: 12 }, { cards: 30, to: 13 },
    { cards: 32, to: 14 }, { cards: 34, to: 15 },
    { cards: 36, to: 16 }, { cards: 38, to: 17 },
    { cards: 40, to: 18 }, { cards: 42, to: 19 },
    { cards: 44, to: 20 }, { cards: 46, to: 21 },
    { cards: 48, to: 9999 }];     /* 牌的張數與這個階段的最後一關 */
    var COLS = 6;                               /* 每一列幾張 */
    var CARD_H = 0.95;                          /* 牌（答案格子）的高度是牌寬的幾倍（預設 0.95，比寬度略矮）。調大牌會變高、調小牌會變扁；牌多、列數多的關卡如果放不下，會自動縮到「所有列都放得進畫面」為止 */
    var SLACK = [2, 12];                        /* 寬限：比完美記憶策略多出幾次：第 1 關 → 第 RAMP_LEVELS 關 */
    var RAMP_LEVELS = 30;                           /* 難度升到頂的關卡：第 1 關線性變難，到第 30 關最難，之後維持不變 */
    var TIME_S = [60, 240];                     /* 每一關的時間限制（秒）：第 1 關 → 第 RAMP_LEVELS 關（之後維持不變）。第 1 關給 1 分鐘，牌越多給越久，給得很寬鬆；時間到還沒消完就失敗（V1.57.0 玩家意見） */
    var KEEP_ADJ_P = 0.3;                       /* V1.47：每發現一組「加起來是 10、又左右或上下相鄰」的牌，保留它們相鄰的機會（0＝完全避開、1＝不處理，跟以前一樣全憑運氣） */
    var SHOW_MS = 1500;                         /* 翻錯時，兩張牌露出多久才蓋回（毫秒；不是作答時限） */
    var MATCH_MS = 650;                         /* 翻對時，兩張牌停多久才消掉 */
    var PASS_DELAY_MS = 1300;                       /* 答對（過關）後停多久才換下一關（毫秒，1300 毫秒＝1.3 秒） */
    var FAIL_HOLD_MS = 6000;                        /* 答錯（失敗）後停多久才跳出結算畫面（毫秒，6000 毫秒＝6 秒），讓玩家先看清楚答案 */
    var MAX_LEVEL = 200;                            /* 最後一關：過了第 200 關就算全破（也是成績的上限） */

    /* ═══ 純函式（也給 Node 測試用）═══ */
    /* 牌（答案格子）的大小：每列 cols 張，寬 cw 由舞台寬度 W 平分；高 ch ＝ 寬 × cardH（沒給就用 CARD_H），但所有列（共 ceil(n ÷ cols) 列）都要放得進畫面高度 H（上下的說明文字約占 200 px）。回傳 { cw, ch, rows } */
    function cardSize(W, H, n, cols, cardH) {
        var rows = Math.ceil(n / cols), cw = Math.floor(W * 0.96 / cols) - 8;  /* Math.floor：無條件捨去成整數 */
        return { cw: cw, ch: Math.min(Math.floor(cw * (cardH == null ? CARD_H : cardH)), Math.floor((H - 200) / rows) - 8), rows: rows };
    }
    /* 這一關有幾張牌：由上往下找第一個「關卡 ≤ to」的階段（STAGES），最後一個階段一路到底 */
    function cardsFor(level) {
        level = Math.max(1, level);
        for (var i = 0; i < STAGES.length; i++) if (level <= STAGES[i].to || i === STAGES.length - 1) return STAGES[i].cards;
    }
    /* 這一關的「寬限」：比「完美記憶」的翻牌次數多給幾次（從 SLACK 第一個數字線性變到第二個） */
    function slackFor(level) { return Math.round(kit.ramp(level, SLACK[0], SLACK[1], RAMP_LEVELS)); }  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */
    /* 這一關的時間限制（毫秒）：從 TIME_S 第一個數字線性變到第二個 */
    function timeFor(level) { return Math.round(kit.ramp(level, TIME_S[0], TIME_S[1], RAMP_LEVELS)) * 1000; }
    /* 發牌：n 張，一半是「一組一組湊成十」的牌（每組隨機是 1-9、2-8、3-7、4-6、5-5 其中一種），洗牌 */
    /* 發牌：n 張牌，一半的位置是「一組一組湊成十」的兩張（隨機是 1-9、2-8、3-7、4-6、5-5），全部洗牌，
       再用 spread 把「湊成十又相鄰」的牌拆開一些（V1.47）。cols＝每列幾張（沒給就用 COLS），算相鄰要用。 */
    function deal(n, rand, cols) {
        rand = rand || Math.random;                     /* 沒有傳亂數函式就用 Math.random（測試時可以傳固定的亂數，結果才能重現） */
        var deck = [];
        for (var i = 0; i < n / 2; i++) { var a = kit.randInt(1, 5, rand); deck.push(a, 10 - a); }  /* kit.randInt(最小, 最大, rand)：隨機整數（含最小與最大） */
        return spread(kit.shuffle(deck, rand), cols || COLS, rand);   /* kit.shuffle(陣列, rand)：把陣列隨機洗牌，回傳新陣列（不會動到原本的） */
    }
    /* 第 i 張牌的鄰居：同一列左右各一張、同一欄上下各一張（牌是由左到右、由上到下排成每列 cols 張；最後一列可能不滿，超出張數的不算） */
    function neighborsOf(i, n, cols) {
        var out = [], c = i % cols;
        if (c > 0) out.push(i - 1);
        if (c < cols - 1 && i + 1 < n) out.push(i + 1);
        if (i - cols >= 0) out.push(i - cols);
        if (i + cols < n) out.push(i + cols);
        return out;
    }
    /* 所有「加起來是 10、又左右或上下相鄰」的兩張牌：[[位置小的, 位置大的], …]（測試與 spread 都用它） */
    function adjacentPairs(deck, cols) {
        var out = [];
        for (var i = 0; i < deck.length; i++) neighborsOf(i, deck.length, cols).forEach(function (j) { if (j > i && deck[i] + deck[j] === 10) out.push([i, j]); });  /* forEach：對陣列的每個元素各做一次 */
        return out;
    }
    /* 把「湊成十又相鄰」的牌拆開一些（V1.47）：
         ① 找出第一組還沒處理過的相鄰湊十（i, j）；
         ② 擲骰子：有 KEEP_ADJ_P（30%）的機會「保留」——這兩個位置標成「凍結」（之後不會再被對調走），照原樣相鄰；
         ③ 否則（70%）試著拆開：把 i 或 j（沒被凍結的那一張）跟別處某一張牌對調，而且對調之後這兩個位置都不能再有「湊成十的鄰居」；
            每個候選位置都試過還是不行（牌很少、或到處是凍結的牌）就放著不管（所以不保證 100% 沒有相鄰，只是盡量）。
         每成功拆開一組，全盤「湊成十又相鄰」的組數就一定減少（對調後那兩個位置都沒有湊成十的鄰居），所以迴圈一定會結束。
       deck 不會被改（回傳新陣列）；rand 可以傳固定的亂數，測試才能重現。 */
    function spread(deck, cols, rand) {
        rand = rand || Math.random;
        var d = deck.slice(), n = d.length, kept = {}, frozen = {}, guard = 0;   /* slice()：複製一份陣列（之後改複本，不會動到原本的資料）；kept：已經決定保留的組（key＝「小位置,大位置」）；frozen：被保留的組佔住的位置（不能動） */
        function mates(k) {                             /* 第 k 張牌旁邊有幾張「跟它加起來是 10」的牌 */
            var c = 0; neighborsOf(k, n, cols).forEach(function (j) { if (d[k] + d[j] === 10) c++; });
            return c;
        }
        while (guard++ < 500) {
            var todo = adjacentPairs(d, cols).filter(function (p) { return !kept[p[0] + ',' + p[1]]; });  /* filter：留下符合條件的元素；還沒決定過要不要保留的組 */
            if (!todo.length) break;
            var p = todo[0], i = p[0], j = p[1];
            if (rand() < KEEP_ADJ_P) { kept[i + ',' + j] = true; frozen[i] = frozen[j] = true; continue; }   /* 這一組保留相鄰（30%） */
            var done = false;
            [i, j].forEach(function (a) {               /* 先試著搬 i，不行再試著搬 j */
                if (done || frozen[a]) return;
                kit.shuffle(d.map(function (_, q) { return q; }), rand).forEach(function (q) {   /* 隨機順序逐一試每個位置 q（map：把陣列的每個元素轉成別的東西，這裡先轉成位置編號 0～n−1） */
                    if (done || q === i || q === j || frozen[q]) return;
                    var t = d[a]; d[a] = d[q]; d[q] = t;               /* 對調 a 與 q */
                    if (mates(a) === 0 && mates(q) === 0) done = true; else { t = d[a]; d[a] = d[q]; d[q] = t; }   /* 對調後兩處都沒有湊成十的鄰居就收下；不然換回來 */
                });
            });
            if (!done) { kept[i + ',' + j] = true; frozen[i] = frozen[j] = true; }   /* 拆不開：只好留著（當作保留） */
        }
        return d;
    }
    /* 完美記憶策略要翻幾次（一次＝翻兩張）。deck[i]＝第 i 格的數字 */
    /* 算「完美記憶策略」要翻幾次（一次＝翻兩張）：模擬一個「永遠記得每張翻過的牌」的玩家——
       手上（known）已經有一組湊成十就直接翻它們；沒有就翻一張沒翻過的牌，若它的互補牌已經知道在哪就去翻；不然再翻一張沒翻過的牌。
       這是這一關「最少要翻幾次」的標準，上限＝這個次數＋寬限。 */
    function perfectFlips(deck) {
        var n = deck.length, gone = new Array(n).fill(false), known = new Array(n).fill(false), flips = 0, left = n;  /* new Array(n).fill(v)：建立長度 n、每一格都是 v 的陣列 */
        /* 在「已經知道位置、還沒消掉」的牌裡，找一組加起來是 10 的兩張（找不到回傳 null） */
        function knownPair() {
            for (var i = 0; i < n; i++) if (known[i] && !gone[i]) for (var j = i + 1; j < n; j++) if (known[j] && !gone[j] && deck[i] + deck[j] === 10) return [i, j];
            return null;
        }
        /* 找第一張「還沒翻過、還沒消掉」的牌（skip 是要跳過的那一張） */
        function firstUnknown(skip) { for (var i = 0; i < n; i++) if (!known[i] && !gone[i] && i !== skip) return i; return -1; }
        var guard = 0;
        while (left > 0 && guard++ < 1000) {
            var kp = knownPair();
            if (kp) { flips++; gone[kp[0]] = gone[kp[1]] = true; left -= 2; continue; }
            var u = firstUnknown(-1);
            if (u < 0) break;
            known[u] = true;
            /* 它的互補牌已經知道在哪裡？ */
            var mate = -1;
            for (var j = 0; j < n; j++) if (known[j] && !gone[j] && j !== u && deck[j] + deck[u] === 10) { mate = j; break; }
            if (mate >= 0) { flips++; gone[u] = gone[mate] = true; left -= 2; continue; }
            var u2 = firstUnknown(u);
            if (u2 < 0) break;
            known[u2] = true; flips++;
            if (deck[u] + deck[u2] === 10) { gone[u] = gone[u2] = true; left -= 2; }
        }
        return flips;
    }
    /* 這一關的翻牌次數上限＝完美記憶策略的次數 ＋ 寬限 */
    function limitFor(level, deck) { return perfectFlips(deck) + slackFor(level); }
    /* 出題函式：依關卡難度與亂數產生這一題的資料（純函式，不碰畫面，單元測試直接測它） */
    function makePuzzle(level, rand) {
        var n = cardsFor(level), deck = deal(n, rand), perfect = perfectFlips(deck);
        return { n: n, deck: deck, perfect: perfect, limit: perfect + slackFor(level), level: level };
    }
    /* 結算畫面的評語：依成績回傳一句話 */
    function rating(n) {
        if (n >= 25) return '記憶力驚人！';
        if (n >= 12) return '記得很牢！';
        if (n >= 5) return '越來越有感覺了！';
        return '翻到的牌要記住位置，想想它的「互補數」在哪！';
    }

    /* ═══ 畫面 ═══ */
    function mount(root, ctx) {
        kit.run(root, ctx, {
            id: ID, G: G, maxLevel: MAX_LEVEL, goodAt: 5,
            steps: true,                                /* 有「翻牌次數上限」：畫面最上方的時間橫條下面多一條步數倒數橫條（橘白相間，一次一格，從右邊少）；見 kit.stepbar */
            numText: function (v) { return v + ' 關'; },
            rating: rating,
            lines: function (S) { return ['通過 ' + S.cleared + ' 關']; },
            setup: setup
        });
    }

    /* setup(api)：每一關開始時呼叫一次，負責出題並把這一關的畫面建出來。api 是共用骨架給的工具：api.stage（這一關的畫面容器）、api.level（第幾關）、
       api.after（延遲執行，換關後自動作廢）、api.timer（倒數計時）、api.pass／api.fail（過關／失敗）。 */
    function setup(api) {
        var stage = api.stage, level = api.level;       /* stage：這一關的畫面容器（要畫的東西都放進去）；level：現在是第幾關 */
        var pz = makePuzzle(level, api.rand), n = pz.n, deck = pz.deck, timeMs = timeFor(level);     /* timeMs：這一關的時間限制（毫秒） */
        api.info = pz;                                  /* 把這一關的題目資料掛在 api.info，測試與 debug 用（玩家看不到） */
        console.log('[翻牌湊十] 第 ' + level + ' 關：' + n + ' 張；完美記憶策略 ' + pz.perfect + ' 次，上限 ' + pz.limit + ' 次');  /* 在瀏覽器主控台（按 F12）印出這一關的出題內容，方便除錯與驗證 */
        var W = stage.clientWidth || 472, H = stage.clientHeight || 700, sz = cardSize(W, H, n, COLS), cw = sz.cw, ch = sz.ch;  /* 算每張牌的大小：寬 cw 由舞台寬度平分；高 ch ＝ 寬 × CARD_H，也要讓所有列放得進畫面高度（見 cardSize） */
        var up = [], gone = new Array(n).fill(false), pairsLeft = n / 2, used = 0, busy = false, over = false, first = -1;  /* up：目前翻開（還沒決定要不要蓋回）的牌；gone：每張牌是否已消掉；pairsLeft：還剩幾組；used：已經翻了幾次（一次＝兩張）；busy：動畫中不能再翻；over：這一關結束；first：第一張翻開的牌 */

        var wrap = h('div', { 'class': 'flipten-wrap' });  /* wrap：整個遊戲畫面的外框容器；下面建好的各個區塊（盤面、按鈕…）都放進它，最後再整個放進舞台 */
        var info = h('div', { 'class': 'flipten-info' });
        var board = h('div', { 'class': 'flipten-board' });  /* board：盤面（所有格子都放在裡面） */
        board.style.setProperty('--flipten-cols', COLS);  /* style.setProperty('--名稱', 值)：用 JS 設定 CSS 變數，CSS 裡用 var(--名稱) 取用（把算好的尺寸交給樣式） */
        board.style.setProperty('--flipten-w', cw + 'px');
        board.style.setProperty('--flipten-h', ch + 'px');
        var tip = h('div', { 'class': 'flipten-tip', text: '翻兩張：加起來是 10 就消掉' });  /* tip：盤面下方的提示文字（操作說明、出錯的原因會寫在這裡） */
        var cards = [];
        for (var i = 0; i < n; i++) {
            var c = h('div', { 'class': 'flipten-card', text: '' });
            (function (idx) { kit.onTap(c, function () { flip(idx); }); })(i);  /* 用立即執行函式存住這一次迴圈的變數（不這樣寫，每個元素點下去都會拿到迴圈結束時的值） */
            board.appendChild(c); cards.push(c);        /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
        }
        wrap.appendChild(info); wrap.appendChild(board); wrap.appendChild(tip);
        stage.appendChild(wrap);                        /* 把整個遊戲區放進舞台（放進去，畫面上才看得到） */

        /* 重畫畫面：依目前的狀態（選中了什麼、填了什麼、對或錯…）更新每個元素的外觀 */
        /* 重畫：上方顯示「還能翻幾次、已消幾組」，每張牌依狀態（蓋著／翻開／消掉／結束時揭曉）設 class 與數字 */
        function paint() {
            api.steps(pz.limit, Math.max(0, pz.limit - used));     /* 步數倒數橫條：這一關最多能翻 pz.limit 次，翻一次（翻滿兩張）少一格 */
            info.textContent = '還能翻 ' + Math.max(0, pz.limit - used) + ' 次　已消 ' + (n / 2 - pairsLeft) + '/' + n / 2;  /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
            for (var i = 0; i < n; i++) {
                var show = up.indexOf(i) >= 0 || (over && !gone[i]);  /* indexOf：找元素在陣列（或字串）裡的位置，找不到回傳 −1（所以 < 0 代表「不在裡面」） */
                cards[i].className = 'flipten-card' + (gone[i] ? ' flipten-card--gone' : show ? ' flipten-card--up' : '') + (over && !gone[i] ? ' flipten-card--reveal' : '');
                cards[i].textContent = show && !gone[i] ? String(deck[i]) : '';
            }
        }
        /* 翻一張牌：第一張只是翻開；翻第二張時次數 +1，判斷兩張加起來是不是 10——
           是就停 MATCH_MS 毫秒後消掉（全消完就過關，次數用完就失敗）；不是就讓玩家看 SHOW_MS 毫秒再蓋回去。 */
        function flip(i) {
            if (busy || over || gone[i] || up.indexOf(i) >= 0) return;
            up.push(i);
            if (up.length === 1) { first = i; paint(); return; }
            used++; busy = true; paint();
            var a = up[0], b = up[1];
            if (deck[a] + deck[b] === 10) {
                tip.textContent = deck[a] + ' + ' + deck[b] + ' = 10！';
                Sfx.play('ok');                         /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
                api.after(MATCH_MS, function () {       /* api.after(毫秒, 函式)：過幾毫秒再執行；這一關結束後會自動作廢（不會跑到下一關去） */
                    if (over) return;                   /* 時間到、已經結束了 */
                    gone[a] = gone[b] = true; up = []; pairsLeft--; busy = false; first = -1; paint();
                    if (pairsLeft === 0) {
                        over = true; paint(); tip.textContent = '全部消完！用了 ' + used + ' 次（完美記憶策略 ' + pz.perfect + ' 次）';
                        kit.flash(stage, true, api.my); api.pass({ delay: PASS_DELAY_MS });  /* kit.flash(舞台, 對或錯, 計時器)：畫面閃一下綠光（答對）或紅光（答錯） */
                    } else if (used >= pz.limit) failNow();
                    else tip.textContent = '翻兩張：加起來是 10 就消掉';
                });
            } else {
                tip.textContent = deck[a] + ' + ' + deck[b] + ' = ' + (deck[a] + deck[b]) + '，不是 10，記住位置！';
                api.after(SHOW_MS, function () {
                    if (over) return;                   /* 時間到、已經結束了 */
                    up = []; busy = false; first = -1; paint();
                    if (used >= pz.limit) failNow(); else tip.textContent = '翻兩張：加起來是 10 就消掉';
                });
            }
        }
        /* 次數用完：把還沒消掉的牌全部翻開給玩家看，顯示完美記憶需要幾次，然後失敗 */
        function failNow(timeUp) {                      /* timeUp 為真：是時間到（不是次數用完） */
            if (over && !timeUp) return;
            over = true; busy = true; paint();
            var text = timeUp ? '時間到了！完美記憶只要 ' + pz.perfect + ' 次，剩下的牌翻開給你看。' : '次數用完了（上限 ' + pz.limit + '）。完美記憶只要 ' + pz.perfect + ' 次，剩下的牌翻開給你看。';
            tip.textContent = text;
            kit.flash(stage, false, api.my);
            api.fail({ delay: FAIL_HOLD_MS, lines: [text] });  /* api.fail({ delay, lines })：宣告「失敗」，delay 毫秒後進結算畫面，lines 是結算要多寫的說明行 */
        }
        api.solve = function () {                  /* 驗證用：依完美記憶策略一組一組翻（直接找互補的兩格） */
            if (over) return;
            var idx = [];
            for (var i = 0; i < n; i++) if (!gone[i]) idx.push(i);
            for (var x = 0; x < idx.length; x++) for (var y = x + 1; y < idx.length; y++) {
                if (deck[idx[x]] + deck[idx[y]] === 10) { var a = idx[x], b = idx[y]; busy = false; flip(a); flip(b); return; }
            }
        };
        api.wrong = function () {                  /* 驗證用：故意翻兩張不湊十的牌，直到次數用完 */
            if (over) return;
            for (var i = 0; i < n; i++) for (var j = i + 1; j < n; j++) if (!gone[i] && !gone[j] && deck[i] + deck[j] !== 10) { busy = false; flip(i); flip(j); return; }
        };
        api.state = function () { return { used: used, gone: gone.slice(), over: over, busy: busy, timeMs: timeMs }; };  /* slice()：複製一份陣列（之後改複本，不會動到原本的資料） */
        paint();
        api.timer(timeMs, function () { if (!over) failNow(true); });     /* 時間限制（V1.57.0）：時間條跑完還沒消完就失敗（api.timer 會在時間條上顯示剩餘時間） */
    }

    /* 遊戲登記資料：id 代號、name 選單上的名稱、rule 玩法說明（**包起來的是粗體重點）、mount 進場函式、score 成績規格、test 給單元測試用的內部函式。 */
    var G = {
        id: ID,
        name: '翻牌湊十',
        rule: '數字牌蓋著排成方陣（數字是 1～9）。**每次翻兩張：加起來是 10 就消掉；不是就蓋回去**。全部消完就過關。**翻牌的次數有上限**，畫面上會寫「還能翻幾次」。翻錯的時候，兩張牌的數字會停 1.5 秒再蓋回——那是給你看的時間。**每一關有時間限制**（第 1 關 1 分鐘，後面的關卡越給越久），畫面上方的時間條跑完還沒消完就失敗，所以要記住它們在哪裡。提示：10 的搭檔是 1-9、2-8、3-7、4-6、5-5；翻到一張牌，就想想它的搭檔在不在你翻過的牌裡。',
        mount: mount,
        score: SCORE,
        /* test：把內部函式與參數交給單元測試（test/reaction/ 底下的 t_*.js）使用，遊戲本身不會用到。 */
        test: {
            STAGES: STAGES, COLS: COLS, CARD_H: CARD_H, cardSize: cardSize, SLACK: SLACK, RAMP_LEVELS: RAMP_LEVELS, TIME_S: TIME_S, timeFor: timeFor, SHOW_MS: SHOW_MS, cardsFor: cardsFor, slackFor: slackFor, deal: deal, spread: spread, adjacentPairs: adjacentPairs, neighborsOf: neighborsOf, KEEP_ADJ_P: KEEP_ADJ_P,
            perfectFlips: perfectFlips, limitFor: limitFor, makePuzzle: makePuzzle, rating: rating, MAX_LEVEL: MAX_LEVEL
        }
    };
    /* 把這款遊戲登記給選單（沒有這行，選單就看不到它） */
    Reaction.register(G);
})();
