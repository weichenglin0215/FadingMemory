/* ═══════════════════════════════════════════════════════════════════
   reaction_wrongline.js — 秒反應・哪一行算錯（企劃 130）
   樣式：css/games/reaction_wrongline.css（這款專屬的 class 一律以「wrongline-」開頭；共用元件在 css/reaction_common.css）
   畫面上有好幾行算式（例如  7 ＋ 5 ＝ 12／9 − 4 ＝ 5／6 × 3 ＝ 17），其中「有一行算錯」，點出算錯的那一行。
   關卡制：點錯行或來不及就結束，成績＝連續答對幾題。
   ───────────────────────────────────────────────────────────────────
   · 玩家意見（2026-12）：「太難了」。以前每一行都用上一行的結果接著算（連續計算）、還有買東西找零的題型，三位數乘法一開始就會出現。
     改成「每一行都是獨立的一道算式」，而且題目的內容像爬樓梯一樣，一個階段一個階段「加入」新的算法（STAGES，每個階段 3 題）：
       階段 1（前三題）個位數加減
       階段 2 加入 兩位數加減、個位數乘法
       階段 3 加入 兩位數除以個位數、兩位數乘以個位數
       階段 4 加入 三位數加減
       階段 5 加入 兩位數乘法
       階段 6 加入 三位數除以兩位數或個位數
       階段 7 加入 混合加減乘除的個位數（例如 3 ＋ 4 × 2 ＝ 11，先乘除、後加減）
       階段 8 加入 混合加減乘除的兩位數
     （後面的階段不會把前面的拿掉：題目是「目前已經加入的全部算法」隨機挑，剛加入的算法機率比較高，而且每一題至少有一行用到剛加入的算法。）
   · 出題（規範 Q1：先決定結果、再反推畫面）：每一行先造出一道「一定算得出整數」的算式與正確結果（除法一定整除、減法一定不是負的），
     再挑一行把結果寫錯（wrongOf：寫成差 10、差 100、差 1 或十位個位對調這類「看起來合理」的錯誤），其他行都是對的，所以答案唯一（測試會逐題檢查）。
   · 難度線性（RAMP_LEVELS 題走到頂）：行數 3 → 6 行；寫錯的幅度從「差 10、差 100」（很明顯）變成「差 1、十位個位對調」（很細）。
   · 限時 ＝ (TIME_BASE ＋ 每一行的檢查秒數加總) × 倍率；每種算法的檢查秒數不一樣（LINE_S：個位數加減短、三位數除法與兩位數混合長）。
   · 答錯／逾時：算錯的那一行用紅字寫出正確結果。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    /* 新手導讀：整個檔案包在 (function () { ... })(); 裡（叫「立即執行函式」），裡面的變數都是這個檔案私有的，不會跟別的遊戲檔案的同名變數打架。
       檔案由上往下大致分成：① 參數區（標題寫著可以自己調整的參數：難度、秒數、文字大多在這）；② 純函式（只做計算、不碰畫面：出題、判斷對錯，單元測試直接測它們）；③ 畫面（mount 是進場、setup 是每一關開始時呼叫，負責把畫面建出來並處理點擊）。
       最後的 Reaction.register(G) 把這款遊戲「登記」給選單（沒有這行，選單就看不到它）。'use strict' 是嚴格模式：打錯變數名稱會直接報錯，而不是默默建立新變數。
       這款遊戲的代號是 'wrongline'：選單、成績、存檔都靠它；樣式在 css/games/reaction_wrongline.css，裡面的 class 名稱一律以 wrongline- 開頭。 */
    'use strict';

    var ID = 'wrongline';                               /* 這款遊戲的代號：選單、成績、存檔、CSS class 前綴都用它 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 題', label: '連續答對', min: 1, max: 90 };  /* 成績規格：better（max＝越大越好、min＝越小越好）、decimals 小數位數、format 顯示格式、label 名稱、min／max 合理範圍（超出範圍的成績不會送排行榜） */
    var h = UI.h, kit = Reaction.kit;                   /* h：建立網頁元素的小工具；kit：闖關遊戲共用的工具箱 */

    /* ═══ 可以自己調的參數 ═══ */
    var RAMP_LEVELS = 30;                       /* 幾題之後難度到頂（行數、寫錯的幅度、時間倍率走到最後一個值） */
    var LINES = [3, 6];                         /* 算式有幾行：第 1 題 → 到頂 */
    var STAGES = [1, 4, 7, 10, 13, 16, 19, 22]; /* 第 N 個階段從第幾題開始（共 8 個階段；玩家意見：前三題只有個位數加減，之後每三題加入新的算法） */
    var NEW_W = 3;                              /* 剛加入的算法被挑中的機率是舊算法的幾倍 */
    var TIME_BASE = 3.0;                        /* 限時（秒）＝ (TIME_BASE ＋ 每一行的檢查秒數加總) × 倍率 */
    var TIME_MUL = [1.3, 0.85];                 /* 倍率：第 1 題 → 到頂 */
    var MAX_LEVEL = 90;                             /* 最後一關：過了第 90 關就算全破（也是成績的上限） */
    var MUL = '×', ADD = '＋', SUB = '−', DIV = '÷';   /* 畫面上顯示用的乘號、加號、減號、除號 */
    /* 每一種算法：[代號, 第幾個階段加入, 檢查這一行大約要幾秒, 名稱]。階段 1 是個位數加減，後面的都是「加入」 */
    var KINDS = [
        ['ad1', 1, 1.4, '個位數加減'],
        ['ad2', 2, 2.0, '兩位數加減'], ['mu1', 2, 1.6, '個位數乘法'],
        ['dv2', 3, 2.6, '兩位數除以個位數'], ['mu21', 3, 2.8, '兩位數乘以個位數'],
        ['ad3', 4, 2.8, '三位數加減'],
        ['mu2', 5, 4.0, '兩位數乘法'],
        ['dv3', 6, 4.4, '三位數除以兩位數或個位數'],
        ['mx1', 7, 3.2, '混合加減乘除的個位數'],
        ['mx2', 8, 4.6, '混合加減乘除的兩位數']
    ];
    var KIND = {}, LINE_S = {}, KIND_STAGE = {};        /* 代號 → 名稱／秒數／加入的階段 */
    KINDS.forEach(function (k) { KIND[k[0]] = k[3]; LINE_S[k[0]] = k[2]; KIND_STAGE[k[0]] = k[1]; });  /* forEach：對陣列的每個元素各做一次 */

    /* ═══ 純函式（也給 Node 測試用）═══ */
    function linesFor(level) { return kit.clamp(Math.round(kit.ramp(level, LINES[0], LINES[1], RAMP_LEVELS)), LINES[0], LINES[1]); }  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */
    /* 第幾題在第幾個階段（1～8）：STAGES 裡有幾個「起點 ≤ 這一題」 */
    function stageFor(level) { var s = 0; STAGES.forEach(function (from) { if (level >= from) s++; }); return Math.max(1, s); }
    /* 這個階段已經加入的全部算法（代號） */
    function kindsFor(level) { var st = stageFor(level); return KINDS.filter(function (k) { return k[1] <= st; }).map(function (k) { return k[0]; }); }   /* filter：留下符合條件的；map：把每個元素轉換成別的東西，回傳新陣列 */
    /* 這個階段「剛加入」的算法（代號） */
    function newKindsFor(level) { var st = stageFor(level); return KINDS.filter(function (k) { return k[1] === st; }).map(function (k) { return k[0]; }); }
    /* 這一題的限時（毫秒）：每一行依算法加上檢查秒數，再乘上倍率 */
    function timeMs(level, kinds) {
        var sec = TIME_BASE; kinds.forEach(function (k) { sec += LINE_S[k]; });
        return Math.round(sec * kit.ramp(level, TIME_MUL[0], TIME_MUL[1], RAMP_LEVELS) * 1000);  /* Math.round：四捨五入成整數 */
    }
    /* 這一關「平均」的限時（毫秒）：行數 × 目前階段各算法的平均秒數（給測試與說明用；實際每題的限時看 makeQuestion 回傳的 ms） */
    function ansMs(level) {
        var ks = kindsFor(level), avg = ks.reduce(function (a, k) { return a + LINE_S[k]; }, 0) / ks.length;  /* reduce：把陣列的元素一個一個累積成一個值（例如加總） */
        return Math.round((TIME_BASE + avg * linesFor(level)) * kit.ramp(level, TIME_MUL[0], TIME_MUL[1], RAMP_LEVELS) * 1000);
    }
    function apply(op, x, y) { return op === ADD ? x + y : (op === SUB ? x - y : (op === DIV ? x / y : x * y)); }
    /* 把結果寫錯：回傳一個「看起來合理的錯誤結果」（正整數、位數不變、不等於正確結果）。hard＝0（很明顯）～1（很細） */
    function wrongOf(truth, hard, rand) {
        rand = rand || Math.random;                     /* 沒有傳亂數函式就用 Math.random（測試時可以傳固定的亂數，結果才能重現） */
        var c = [];
        function add(v, w) { if (v > 0 && v !== truth && String(v).length === String(truth).length) c.push({ v: v, w: w }); }
        add(truth + 10, (1 - hard) * 3 + 1); add(truth - 10, (1 - hard) * 3 + 1);
        if (truth >= 200) { add(truth + 100, (1 - hard) * 2 + 0.3); add(truth - 100, (1 - hard) * 2 + 0.3); }
        add(truth + 1, 0.5 + 2 * hard); add(truth - 1, 0.5 + 2 * hard);
        if (truth >= 10) {                                         /* 十位個位對調（只換最後兩位） */
            var t = truth % 100, ti = Math.floor(t / 10), u = t % 10;  /* Math.floor：無條件捨去成整數 */
            if (ti !== u) add(truth - t + u * 10 + ti, 1 + 2 * hard);
        }
        var total = c.reduce(function (a, x) { return a + x.w; }, 0), x = rand() * total;
        for (var i = 0; i < c.length; i++) { x -= c[i].w; if (x <= 0) return c[i].v; }
        return c.length ? c[c.length - 1].v : truth + 10;
    }

    /* ── 各種算式的造法：每個回傳 { expr 算式文字（不含「＝結果」）, truth 正確結果（正整數）} ── */
    function ri(a, b, rand) { return kit.randInt(a, b, rand); }   /* kit.randInt(最小, 最大, rand)：隨機整數（含最小與最大） */
    /* 加減：lo～hi 位數範圍的兩個數；減法大減小（結果一定是正的） */
    function addSub(lo, hi, rand) {
        var x, y;
        if (rand() < 0.5) { x = ri(lo, hi, rand); y = ri(lo, hi, rand); return { expr: x + ' ' + ADD + ' ' + y, truth: x + y }; }
        do { x = ri(lo, hi, rand); y = ri(lo, hi, rand); } while (x === y);
        if (x < y) { var t = x; x = y; y = t; }
        return { expr: x + ' ' + SUB + ' ' + y, truth: x - y };
    }
    /* 乘法：兩個因數各在自己的範圍裡 */
    function mulOf(aLo, aHi, bLo, bHi, rand) { var x = ri(aLo, aHi, rand), y = ri(bLo, bHi, rand); return { expr: x + ' ' + MUL + ' ' + y, truth: x * y }; }
    /* 整除：被除數 lo～hi、除數 dLo～dHi，一定除得盡且商至少 2（先挑除數與商，再乘出被除數） */
    function divOf(lo, hi, dLo, dHi, rand) {
        for (var t = 0; t < 400; t++) {
            var d = ri(dLo, dHi, rand), qMin = Math.max(2, Math.ceil(lo / d)), qMax = Math.floor(hi / d);  /* Math.ceil：無條件進位成整數 */
            if (qMin > qMax) continue;
            var q = ri(qMin, qMax, rand);
            return { expr: (d * q) + ' ' + DIV + ' ' + d, truth: q };
        }
        return { expr: '84 ' + DIV + ' 4', truth: 21 };
    }
    /* 混合加減乘除（先乘除、後加減）：三個數、兩個運算符號，一個是加減、一個是乘除；
       single＝true 全部是個位數（2～9）；false 加減的那個數是兩位數，乘除那一對有一個是兩位數（乘法：兩位數×個位數；除法：兩位數÷（個位數或兩位數），整除）。
       整個式子的結果一定是正整數（減法不會變負的、除法一定除得盡） */
    function mixed(single, rand) {
        for (var t = 0; t < 600; t++) {
            var low = kit.pick([ADD, SUB], rand), high = kit.pick([MUL, DIV], rand), lowFirst = rand() < 0.5;   /* kit.pick(陣列, rand)：從陣列隨機挑一個元素 */
            var p, r, s;                                /* p、r：乘除那一對（p 在左、r 在右）；s：加減的另一個數 */
            if (single) {
                p = ri(2, 9, rand); r = ri(2, 9, rand); s = ri(2, 9, rand);
                if (high === DIV && (p % r !== 0 || p === r)) continue;
            } else if (high === MUL) {
                p = ri(10, 99, rand); r = ri(2, 9, rand); s = ri(10, 99, rand);
                if (rand() < 0.5) { var sw = p; p = r; r = sw; }   /* 兩位數在左或在右都可以 */
            } else {
                r = rand() < 0.65 ? ri(2, 9, rand) : ri(11, 33, rand);
                var q = ri(2, 9, rand); p = r * q; s = ri(10, 99, rand);
                if (p < 10 || p > 99) continue;
            }
            var pair = p + ' ' + high + ' ' + r, pv = apply(high, p, r), v;
            if (lowFirst) v = apply(low, s, pv); else v = apply(low, pv, s);
            if (!(v >= 1) || v !== Math.floor(v) || v > 9999) continue;
            return { expr: lowFirst ? (s + ' ' + low + ' ' + pair) : (pair + ' ' + low + ' ' + s), truth: v };
        }
        return single ? { expr: '3 ' + ADD + ' 4 ' + MUL + ' 2', truth: 11 } : { expr: '25 ' + ADD + ' 36 ' + DIV + ' 12', truth: 28 };
    }
    /* 造一行（代號 kind）*/
    function makeLine(kind, rand) {
        switch (kind) {
            case 'ad1': return addSub(1, 9, rand);
            case 'ad2': return addSub(10, 99, rand);
            case 'mu1': return mulOf(2, 9, 2, 9, rand);
            case 'dv2': return divOf(10, 99, 2, 9, rand);
            case 'mu21': return mulOf(11, 99, 2, 9, rand);
            case 'ad3': return addSub(100, 999, rand);
            case 'mu2': return mulOf(11, 99, 11, 99, rand);
            case 'dv3': return rand() < 0.5 ? divOf(100, 999, 2, 9, rand) : divOf(100, 999, 11, 99, rand);   /* 三位數除以個位數，或除以兩位數 */
            case 'mx1': return mixed(true, rand);
            default: return mixed(false, rand);
        }
    }
    /* 這一題 n 行各用哪種算法：第一行一定用「剛加入」的算法（階段 1 就是個位數加減），其餘從「已加入的全部」依權重挑（剛加入的是舊的 NEW_W 倍）；最後洗牌 */
    function pickKinds(level, n, rand) {
        var all = kindsFor(level), fresh = newKindsFor(level), out = [kit.pick(fresh, rand)];
        var pool = []; all.forEach(function (k) { var w = fresh.indexOf(k) >= 0 ? NEW_W : 1; for (var i = 0; i < w; i++) pool.push(k); });   /* indexOf：找元素在陣列裡的位置，找不到回傳 −1 */
        while (out.length < n) out.push(kit.pick(pool, rand));
        return kit.shuffle(out, rand);                  /* kit.shuffle(陣列, rand)：把陣列隨機洗牌，回傳新陣列（不會動到原本的） */
    }
    /* 出一題：{ stage 階段, kinds 每行的算法代號, lines 每一行 { expr, truth, shown, ok, text, right }, wrong 算錯的是第幾行（從 0 起算）, ms 限時（毫秒） } */
    function makeQuestion(level, rand) {
        rand = rand || Math.random;
        var n = linesFor(level), hard = kit.ramp(level, 0, 1, RAMP_LEVELS);
        var kinds = pickKinds(level, n, rand), base = [], seen = {};
        kinds.forEach(function (k) {
            var l = null;
            for (var t = 0; t < 40; t++) { l = makeLine(k, rand); if (!seen[l.expr]) break; }   /* 同一題裡不出現一模一樣的算式（試 40 次，實在不行就算了） */
            seen[l.expr] = true; base.push(l);
        });
        var wrong = ri(0, n - 1, rand), wv = wrongOf(base[wrong].truth, hard, rand);
        var lines = base.map(function (l, i) {
            var shown = i === wrong ? wv : l.truth;
            return { expr: l.expr, kind: kinds[i], truth: l.truth, shown: shown, ok: shown === l.truth, text: l.expr + ' ＝ ' + shown, right: l.expr + ' ＝ ' + l.truth };
        });
        return { stage: stageFor(level), kinds: kinds, lines: lines, wrong: wrong, ms: timeMs(level, kinds) };
    }
    /* 結算畫面的評語：依成績回傳一句話 */
    function rating(n) {
        if (n >= 40) return '火眼金睛！';
        if (n >= 25) return '檢查很仔細！';
        if (n >= 12) return '不錯喔！';
        if (n >= 5) return '再接再厲！';
        return '一行一行檢查，再來一次！';
    }

    /* mount：選單按下這款遊戲時會呼叫它。把「闖關」的流程（第幾關、過關、失敗、結算、最佳紀錄）交給共用骨架 kit.run，我們只提供 setup（每一關怎麼畫）、rating（評語）等小零件。 */
    function mount(root, ctx) {
        kit.run(root, ctx, {
            id: ID, G: G, maxLevel: MAX_LEVEL, goodAt: 8,
            head: function (lv) { return '第 ' + lv + ' 題'; },
            numText: function (v) { return v + ' 題'; },
            rating: rating,
            lines: function (S) { return ['連續答對 ' + S.cleared + ' 題']; },
            setup: setup
        });
    }

    var CIRCLED = ['①', '②', '③', '④', '⑤', '⑥'];
    /* setup(api)：每一關開始時呼叫一次，負責出題並把這一關的畫面建出來。api 是共用骨架給的工具：api.stage（這一關的畫面容器）、api.level（第幾關）、
       api.after（延遲執行，換關後自動作廢）、api.timer（倒數計時）、api.pass／api.fail（過關／失敗）。 */
    function setup(api) {
        var stage = api.stage, level = api.level;       /* stage：這一關的畫面容器（要畫的東西都放進去）；level：現在是第幾關 */
        var q = makeQuestion(level, api.rand);
        api.info = q;                                   /* 把這一關的題目資料掛在 api.info，測試與 debug 用（玩家看不到） */
        console.log('[哪一行算錯] 第 ' + level + ' 題（階段 ' + q.stage + '）：' + q.lines.map(function (l, i) { return CIRCLED[i] + ' ' + l.text + (l.ok ? '' : '（錯，應為 ' + l.truth + '）'); }).join('；') + '，限時 ' + q.ms + ' ms');  /* 在瀏覽器主控台（按 F12）印出這一關的出題內容，方便除錯與驗證 */

        /* 上面一欄由上往下排：「哪一行算錯了？」→ 每一行的按鈕；排在同一個直欄裡，不會互相蓋住 */
        var col = h('div', { 'class': 'wrongline-col' });
        col.appendChild(h('div', { 'class': 'qz-note wrongline-ask', text: '哪一行算錯了？' }));   /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
        var list = h('div', { 'class': 'wrongline-list' });
        var rowH = q.lines.length >= 5 ? 74 : 84;
        var rows = q.lines.map(function (l, i) {        /* map：把陣列的每個元素轉換成別的東西，回傳新陣列 */
            var r = h('button', { 'class': 'wrongline-row', html: '<span class="wrongline-no">' + CIRCLED[i] + '</span><span class="wrongline-txt">' + l.text + '</span>' });
            r.style.height = rowH + 'px';
            kit.onTap(r, function () { judge(i); });    /* kit.onTap(元素, 函式)：幫元素綁定「點一下」的動作（手機觸控與電腦滑鼠通用，反應比一般 click 快） */
            list.appendChild(r);
            return r;
        });
        col.appendChild(list);
        stage.appendChild(col);
        /* 算式長短不一（三位數的混合算式最長）：每一行都縮到放得下的字級，再取最小的那個，全部行的字一樣大（好比較） */
        var fits = rows.map(function (r) { return UI.fit(r.querySelector('.wrongline-txt'), 40, 22); });   /* UI.fit(元素, 最大字級, 最小字級)：放不下就一路縮小，回傳最後的字級 */
        var fontPx = Math.min.apply(null, fits);
        rows.forEach(function (r) { r.querySelector('.wrongline-txt').style.fontSize = fontPx + 'px'; r.querySelector('.wrongline-no').style.fontSize = fontPx + 'px'; });
        api.timer(q.ms, function () { judge(null); });  /* 開始倒數（畫面上方的時間條）：時間到就呼叫後面那個函式 */
        if (level === 1 && kit.once('wrongline.hint')) kit.hintOn(stage, rows[q.wrong], { mode: 'tap', delay: 500, text: '請點擊算錯的那一行' });  /* 操作提示（手指圖示指出該點哪裡）：玩家第一次按下就消失 */

        /* 判定玩家的答案：答對就過關（api.pass），答錯或超時就失敗（api.fail） */
        function judge(i) {
            if (api.over) return;
            var ok = i === q.wrong;
            var wl = rows[q.wrong];
            wl.classList.add('wrongline-row--wrong');   /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
            wl.querySelector('.wrongline-txt').innerHTML = q.lines[q.wrong].text + '<br><span class="wrongline-fix">應該是 ' + q.lines[q.wrong].right + '</span>';  /* querySelector：用 CSS 選擇器在網頁裡找元素 */
            if (ok) { kit.flash(stage, true, api.my); api.pass({ delay: 1200 }); return; }  /* kit.flash(舞台, 對或錯, 計時器)：畫面閃一下綠光（答對）或紅光（答錯） */
            if (i != null) rows[i].classList.add('wrongline-row--miss');
            kit.flash(stage, false, api.my);
            api.fail({ delay: 2500, lines: [            /* api.fail({ delay, lines })：宣告「失敗」，delay 毫秒後進結算畫面，lines 是結算要多寫的說明行 */
                (i == null ? '時間到！' : '那一行是對的') + '，算錯的是第 ' + (q.wrong + 1) + ' 行',
                q.lines[q.wrong].text + ' → 應該是 ' + q.lines[q.wrong].right
            ] });
        }
        /* 給測試／debug 用：api.solve 自動走出正解、api.wrong 故意走錯一步、api.state 回報目前狀態（瀏覽器自動測試會呼叫它們，玩家用不到）。 */
        api.solve = function () { judge(q.wrong); };
        api.wrong = function () { judge((q.wrong + 1) % q.lines.length); };
    }

    /* 遊戲登記資料：id 代號、name 選單上的名稱、rule 玩法說明（**包起來的是粗體重點）、mount 進場函式、score 成績規格、test 給單元測試用的內部函式。 */
    var G = {
        id: ID,
        name: '哪一行算錯',
        rule: '畫面上有好幾行算式，其中「有一行算錯」，**點出算錯的那一行**。一開始只有個位數加減，之後每隔幾題就加入新的算法：兩位數、乘法、除法、三位數，最後還有加減乘除混在一起的算式（**先乘除、後加減**）。點錯或來不及就結束，看你能連續答對幾題。越後面，行數越多、錯得越細！',
        mount: mount,
        score: SCORE,
        /* test：把內部函式與參數交給單元測試（test/reaction/ 底下的 t_*.js）使用，遊戲本身不會用到。 */
        test: {
            linesFor: linesFor, stageFor: stageFor, kindsFor: kindsFor, newKindsFor: newKindsFor, timeMs: timeMs, ansMs: ansMs, apply: apply, wrongOf: wrongOf, makeLine: makeLine, pickKinds: pickKinds, makeQuestion: makeQuestion, rating: rating,
            RAMP_LEVELS: RAMP_LEVELS, LINES: LINES, STAGES: STAGES, KINDS: KINDS, KIND: KIND, KIND_STAGE: KIND_STAGE, LINE_S: LINE_S, NEW_W: NEW_W, TIME_BASE: TIME_BASE, MAX_LEVEL: MAX_LEVEL
        }
    };
    /* 把這款遊戲登記給選單（沒有這行，選單就看不到它） */
    Reaction.register(G);
})();
