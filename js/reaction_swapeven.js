/* ═══════════════════════════════════════════════════════════════════
   reaction_swapeven.js — 秒反應・換一張就平（企劃 252；V1.65 玩家意見：改成「算式」版）
   樣式：css/games/reaction_swapeven.css（這款專屬的 class 一律以「swapeven-」開頭；共用元件在 css/reaction_common.css）
   兩個小朋友各拿一排數字牌，數字和數字之間有運算符號（＋ − × ÷），每一排就是一道算式（先乘除、後加減）。
   **上排點一張、下排點一張，兩張交換**，交換後兩排算出來的答案要一樣。
   ───────────────────────────────────────────────────────────────────
   · 算式（evalRow）：用分數（分子／分母，約分過）算，不會有小數誤差；× ÷ 先算、＋ − 後算。
     出題時要求「原本的兩排」都算得出**正整數**，而且每個除法都剛好除得盡（不用處理分數）；換錯了的算式可能算出分數，畫面上寫成「7/2」。
   · 出題（makeLevel）：先隨機決定兩排各自的運算符號（符號的種類隨關卡增加：OPS_FROM），再抽數字，
     窮舉所有「上 i、下 j」的交換，**至少有 1 組、最多 MAX_ANS 組**能讓兩排一樣，而且原本兩排不一樣，才收下。
   · 難度（V1.65 玩家意見）：每排牌數第 1 關 2 張、第 10 關 3 張、第 20 關 4 張（之後每 10 關多 1 張，最多 CARDS_MAX）；
     符號：第 1 關只有 ＋，第 3 關加 −，第 6 關加 ×，第 12 關加 ÷（OPS_FROM）；
     數字**盡量是個位數**（個位數對人類已經很難了），第 BIG_FROM 關起才偶爾出現兩位數（機率 BIG_P、上限 BIG_MAX），
     而且兩位數只放在只跟 ＋ − 相鄰的位置（乘除的兩邊一定是個位數）。限時 TIME_S 秒。
   · 提示：泡泡裡的「算出 XX」（這一排現在算出幾）只在第 1～2 關顯示，第 HIDE_SUM_FROM（3）關起隱藏，交換之後或時間到才顯示。
   · 揭曉：交換動畫照做，泡泡裡的答案換成交換後的數字；答錯時再用綠框標出正確的牌。
   · 排版：數字牌之間留出空隙，空隙裡寫符號（符號跟著「排」不動，換的只有數字）。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    /* 新手導讀：整個檔案包在 (function () { ... })(); 裡（叫「立即執行函式」），裡面的變數都是這個檔案私有的，不會跟別的遊戲檔案的同名變數打架。
       檔案由上往下大致分成：① 參數區（標題寫著可以自己調整的參數：難度、秒數、文字大多在這）；② 純函式（只做計算、不碰畫面：出題、判斷對錯，單元測試直接測它們）；③ 畫面（mount 是進場、setup 是每一關開始時呼叫，負責把畫面建出來並處理點擊）。
       最後的 Reaction.register(G) 把這款遊戲「登記」給選單（沒有這行，選單就看不到它）。'use strict' 是嚴格模式：打錯變數名稱會直接報錯，而不是默默建立新變數。
       這款遊戲的代號是 'swapeven'：選單、成績、存檔都靠它；樣式在 css/games/reaction_swapeven.css，裡面的 class 名稱一律以 swapeven- 開頭。 */
    'use strict';

    var ID = 'swapeven';                                /* 這款遊戲的代號：選單、成績、存檔、CSS class 前綴都用它 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 90 };  /* 成績規格：better（max＝越大越好、min＝越小越好）、decimals 小數位數、format 顯示格式、label 名稱、min／max 合理範圍（超出範圍的成績不會送排行榜） */
    var h = UI.h, kit = Reaction.kit;                   /* h：建立網頁元素的小工具；kit：闖關遊戲共用的工具箱 */

    /* ═══ 可以自己調的參數 ═══ */
    var RAMP_LEVELS = 30;                       /* 幾關之後難度到頂（限時、兩位數機率等「線性」的數值用） */
    var CARDS_FIRST = 2;                        /* 第 1 關每排幾張牌 */
    var CARDS_EVERY = 10;                       /* 每過幾關多 1 張牌：第 10 關 3 張、第 20 關 4 張（玩家意見） */
    var CARDS_MAX = 6;                          /* 每排最多幾張牌 */
    var TIME_S = [60, 180];                     /* 每題限時（秒）：第 1 關 → 到頂 */
    var OPS_FROM = { '+': 1, '−': 3, '×': 6, '÷': 12 };   /* 各個符號從第幾關開始出現 */
    var SMALL_MAX = 9;                          /* 「個位數」的上限（數字盡量都是 1～這個數） */
    var BIG_FROM = 4;                           /* 第幾關起偶爾會出現兩位數 */
    var BIG_P = [0.05, 0.2];                    /* 兩位數的機率（每一張牌）：BIG_FROM 關 → 到頂（只有「只跟 ＋ − 相鄰」的牌才可能是兩位數） */
    var BIG_MAX = [20, 60];                     /* 兩位數的上限（10～這個數）：第 1 關 → 到頂 */
    var MAX_ANS = 2;                            /* 一題最多有幾組答案（至少 1 組；每排 2 張而且只有 ＋ 時，數學上一定有 2 組） */
    var FILL_W = 0.92;                          /* 數字佔答案卡寬度的比例（0～1，越大數字越大；數字會自動算大小，剛好填到這個寬度） */
    var HIDE_SUM_FROM = 3;                      /* 第幾關起隱藏泡泡裡的「算出 XX」提示（要自己把每排算出來）：3＝第 1～2 關有提示；1＝一開始就隱藏；填很大的數字（例如 999）＝永遠顯示。交換之後或時間到，一定會顯示 */
    var CW_MAX = 78;                            /* 一張牌最寬幾 px */
    var MAX_LEVEL = 90;                             /* 最後一關：過了第 90 關就算全破（也是成績的上限） */
    var TRIES = 30000;                          /* 出題最多試幾次（抽不到就用保底題） */
    var OP_W = [40, 30];                        /* 符號欄的寬度（px）：每排 4 張以內／5 張以上 */
    var OP_FONT = 1.3;                          /* 符號字級 ＝ 符號欄寬 × 這個數（V1.68 玩家意見：放大並改藍色） */
    var OP_ORDER = ['+', '−', '×', '÷'];        /* 符號的排列順序（畫面上的字就是這四個） */

    /* ═══ 純函式（也給 Node 測試用）═══ */
    function lin(level, pair) { return kit.ramp(level, pair[0], pair[1], RAMP_LEVELS); }  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */
    function cardsFor(level) { return Math.min(CARDS_MAX, CARDS_FIRST + Math.floor(level / CARDS_EVERY)); }  /* Math.floor：無條件捨去成整數；第 1～9 關 2 張、10～19 關 3 張… */
    function timeMs(level) { return Math.round(lin(level, TIME_S) * 1000); }  /* Math.round：四捨五入成整數 */
    function opsFor(level) { return OP_ORDER.filter(function (o) { return level >= OPS_FROM[o]; }); }  /* 這一關可以用哪些符號 */
    function bigPFor(level) { return level < BIG_FROM ? 0 : Math.round(kit.ramp(level, BIG_P[0], BIG_P[1], RAMP_LEVELS) * 1000) / 1000; }
    function bigMaxFor(level) { return Math.round(lin(level, BIG_MAX)); }
    function hideSumAt(level) { return level >= HIDE_SUM_FROM; }                    /* 這一關要不要隱藏泡泡裡的答案 */
    function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
    /* 分數 n／d（約分、分母一定是正的） */
    function frac(n, d) { if (d < 0) { n = -n; d = -d; } var g = gcd(n, d); return { n: n / g, d: d / g }; }
    /* 算一排：nums＝數字、ops＝數字之間的符號（比數字少一個）。先乘除（由左到右）、再加減（由左到右）。
       回傳 { n, d（約分過的分數）, clean（每個除法都剛好除得盡）} */
    function evalRow(nums, ops) {
        var terms = [], adds = [], cur = frac(nums[0], 1), clean = true, i;
        for (i = 1; i < nums.length; i++) {
            var op = ops[i - 1];
            if (op === '×') cur = frac(cur.n * nums[i], cur.d);
            else if (op === '÷') { if (cur.d !== 1 || cur.n % nums[i] !== 0) clean = false; cur = frac(cur.n, cur.d * nums[i]); }
            else { terms.push(cur); adds.push(op); cur = frac(nums[i], 1); }
        }
        terms.push(cur);
        var v = terms[0];
        for (i = 0; i < adds.length; i++) {
            var t = terms[i + 1];
            v = adds[i] === '+' ? frac(v.n * t.d + t.n * v.d, v.d * t.d) : frac(v.n * t.d - t.n * v.d, v.d * t.d);
        }
        return { n: v.n, d: v.d, clean: clean };
    }
    function same(a, b) { return a.n === b.n && a.d === b.d; }          /* 兩個（約分過的）分數一樣嗎 */
    function fmt(v) { return v.d === 1 ? String(v.n) : v.n + '/' + v.d; }  /* 畫面上寫的數字：整數就寫整數，不是整數寫成分數（7/2） */
    /* 交換上排第 i 張、下排第 j 張之後的兩排：回傳 { A, B } */
    function swapped(A, B, i, j) { var A2 = A.slice(), B2 = B.slice(), t = A2[i]; A2[i] = B2[j]; B2[j] = t; return { A: A2, B: B2 }; }  /* slice()：複製一份陣列 */
    /* 所有能讓兩排一樣的 (i, j) */
    function answers(A, oa, B, ob) {
        var out = [];
        for (var i = 0; i < A.length; i++) for (var j = 0; j < B.length; j++) {
            var s = swapped(A, B, i, j);
            if (same(evalRow(s.A, oa), evalRow(s.B, ob))) out.push({ i: i, j: j });
        }
        return out;
    }
    /* 抽一排的符號與數字：只跟 ＋ − 相鄰的牌才可能是兩位數 */
    function randRow(k, ops, bigP, bigMax, rand) {
        var os = [], nums = [], i;
        for (i = 0; i < k - 1; i++) os.push(kit.pick(ops, rand));        /* kit.pick(陣列, rand)：隨機挑一個 */
        for (i = 0; i < k; i++) {
            var mulDiv = (i > 0 && (os[i - 1] === '×' || os[i - 1] === '÷')) || (i < k - 1 && (os[i] === '×' || os[i] === '÷'));
            nums.push(!mulDiv && rand() < bigP ? kit.randInt(10, bigMax, rand) : kit.randInt(1, SMALL_MAX, rand));  /* kit.randInt(最小, 最大, rand)：隨機整數（含最小與最大） */
        }
        return { nums: nums, ops: os };
    }
    /* 出一關：{ A, B（兩排的數字）, oa, ob（兩排的符號）, vA, vB（原本算出來的答案）, ans: { i, j }（第一組答案）, all（全部答案）, k, level } */
    function makeLevel(level, rand) {
        rand = rand || Math.random;                     /* 沒有傳亂數函式就用 Math.random（測試時可以傳固定的亂數，結果才能重現） */
        var k = cardsFor(level), ops = opsFor(level), bigP = bigPFor(level), bigMax = bigMaxFor(level);
        for (var tr = 0; tr < TRIES; tr++) {            /* 用亂數一直重抽，最多 TRIES 次，抽到符合條件的題目就收下 */
            var ra = randRow(k, ops, bigP, bigMax, rand), rb = randRow(k, ops, bigP, bigMax, rand);
            var vA = evalRow(ra.nums, ra.ops), vB = evalRow(rb.nums, rb.ops);
            if (!vA.clean || !vB.clean || vA.d !== 1 || vB.d !== 1 || vA.n < 1 || vB.n < 1 || same(vA, vB)) continue;   /* 原本的兩排要算得出正整數、除法都除得盡、而且兩排不一樣 */
            var ans = answers(ra.nums, ra.ops, rb.nums, rb.ops);
            if (ans.length < 1 || ans.length > MAX_ANS) continue;
            return { A: ra.nums, B: rb.nums, oa: ra.ops, ob: rb.ops, vA: vA, vB: vB, ans: ans[0], all: ans, k: k, level: level };
        }
        /* 保底（極少用到）：固定的一題（6＋4 ＝ 10、3＋1 ＝ 4；換 6 和 3：3＋4 ＝ 7、6＋1 ＝ 7） */
        var fa = [6, 4], fb = [3, 1], fo = ['+'], fans = answers(fa, fo, fb, fo);
        return { A: fa, B: fb, oa: fo, ob: fo.slice(), vA: evalRow(fa, fo), vB: evalRow(fb, fo), ans: fans[0], all: fans, k: 2, level: level };
    }
    /* 結算畫面的評語：依成績回傳一句話 */
    function rating(n) {
        if (n >= 25) return '心算高手！';
        if (n >= 15) return '算得很準！';
        if (n >= 8) return '不錯喔！';
        if (n >= 3) return '再接再厲！';
        return '先乘除、後加減，別忘了！';
    }

    /* mount：選單按下這款遊戲時會呼叫它。把「闖關」的流程（第幾關、過關、失敗、結算、最佳紀錄）交給共用骨架 kit.run，我們只提供 setup（每一關怎麼畫）、rating（評語）等小零件。 */
    function mount(root, ctx) {
        kit.run(root, ctx, {
            id: ID, G: G, maxLevel: MAX_LEVEL, goodAt: 5, stageClass: 'swapeven-stage',
            numText: function (v) { return v + ' 關'; },
            rating: rating,
            lines: function (S) { return ['通過 ' + S.cleared + ' 關']; },
            setup: setup
        });
    }

    /* 小朋友的臉：圓臉、兩個眼睛、微笑（SVG） */
    function face(parent) {
        var s = kit.svg('svg', { 'class': 'swapeven-face', viewBox: '0 0 40 40', width: 44, height: 44 }, parent);  /* kit.svg(標籤, 屬性, 父元素)：建立 SVG 向量圖形元素（形狀、線條…），畫圖用，放大縮小不會糊 */
        kit.svg('circle', { 'class': 'swapeven-face__head', cx: 20, cy: 20, r: 17 }, s);
        kit.svg('circle', { 'class': 'swapeven-face__eye', cx: 14, cy: 17, r: 2.4 }, s);
        kit.svg('circle', { 'class': 'swapeven-face__eye', cx: 26, cy: 17, r: 2.4 }, s);
        kit.svg('path', { 'class': 'swapeven-face__mouth', d: 'M12 25 Q20 32 28 25' }, s);
        return s;
    }

    /* setup(api)：每一關開始時呼叫一次，負責出題並把這一關的畫面建出來。api 是共用骨架給的工具：api.stage（這一關的畫面容器）、api.level（第幾關）、
       api.after（延遲執行，換關後自動作廢）、api.timer（倒數計時）、api.pass／api.fail（過關／失敗）。 */
    function setup(api) {
        var stage = api.stage, level = api.level;       /* stage：這一關的畫面容器（要畫的東西都放進去）；level：現在是第幾關 */
        var q = makeLevel(level, api.rand), k = q.k, A = q.A, B = q.B;
        api.info = q;                                   /* 把這一關的題目資料掛在 api.info，測試與 debug 用（玩家看不到） */
        function rowText(nums, ops) { return nums.map(function (n, i) { return i < nums.length - 1 ? n + ops[i] : String(n); }).join(''); }  /* map：把陣列的每個元素轉換成別的東西；join：用指定的字串把陣列接成一串 */
        console.log('[換一張就平] 第 ' + level + ' 關：每排 ' + k + ' 張；上 ' + rowText(A, q.oa) + '＝' + fmt(q.vA) + '、下 ' + rowText(B, q.ob) + '＝' + fmt(q.vB) + '；答案 ' + q.all.map(function (a) { return '上' + A[a.i] + '↔下' + B[a.j]; }).join('、') + '；限時 ' + timeMs(level) + ' ms');  /* 在瀏覽器主控台（按 F12）印出這一關的出題內容，方便除錯與驗證 */

        var W = stage.clientWidth || 472, opW = k >= 5 ? OP_W[1] : OP_W[0], cw = Math.min(CW_MAX, Math.floor((W - 16 - (k - 1) * opW) / k)), ch = Math.round(cw * 1.35);  /* Math.floor：無條件捨去成整數；opW＝牌與牌之間的空隙（寫符號） */
        var x0 = Math.round((W - (k * cw + (k - 1) * opW)) / 2);
        var yA = 144, yB = yA + ch + 112;
        /* 數字字級：讓「這一關最寬的數字」（盤面上最大那個數字的位數 × 最寬的一個數字）剛好填滿答案卡的寬度（扣掉邊框、留一點空隙），高度也不能超過卡片；量字寬用瀏覽器真正的字型 */
        function fitFont() {
            var probe = h('div', { 'class': 'swapeven-card', text: '0' });
            probe.style.visibility = 'hidden'; stage.appendChild(probe);
            var digits = String(Math.max.apply(null, A.concat(B))).length, cs = window.getComputedStyle(probe), widest = 0, fs = Math.round(cw * (digits >= 2 ? 0.46 : 0.58));   /* getComputedStyle：讀出元素「實際算出來」的樣式 */
            try {
                var ctx = document.createElement('canvas').getContext('2d');
                ctx.font = cs.fontWeight + ' 100px ' + cs.fontFamily;
                for (var d = 0; d <= 9; d++) widest = Math.max(widest, ctx.measureText(String(d)).width);
                if (widest > 0) fs = Math.floor(Math.min(((cw - 6) * FILL_W) / (widest * digits) * 100, (ch - 6) * 0.85));
            } catch (e) { /* 量不到字寬就用估計的大小 */ }
            stage.removeChild(probe);
            return fs;
        }
        var fontPx = fitFont();
        var tip = h('div', { 'class': 'qz-note swapeven-tip', text: '上下各點一張交換，讓兩排算出來一樣' });
        stage.appendChild(tip);                         /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
        stage.appendChild(h('div', { 'class': 'swapeven-table' }));
        stage.lastChild.style.cssText = 'left:6px;right:6px;top:' + (yA - 16) + 'px;height:' + (yB + ch + 16 - (yA - 16)) + 'px;';

        /* 對話泡泡（算出的答案）：小朋友的臉＋泡泡 */
        function bubble(top, who, v0) {
            var wrap = h('div', { 'class': 'swapeven-who' });
            wrap.style.top = top + 'px';
            face(wrap);
            var b = h('div', { 'class': 'swapeven-bub' + (hideSum ? ' swapeven-bub--hide' : ''), text: who + ' 算出 ' + fmt(v0) });
            wrap.appendChild(b);
            stage.appendChild(wrap);                    /* 把整個遊戲區放進舞台（放進去，畫面上才看得到） */
            return b;
        }
        var hideSum = hideSumAt(level);                 /* 這一關要不要隱藏答案（揭曉時 showSums 會把它顯示出來） */
        function showSums() { bubA.classList.remove('swapeven-bub--hide'); bubB.classList.remove('swapeven-bub--hide'); }  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變 */
        var bubA = bubble(56, '上排', q.vA), bubB = bubble(yB + ch + 30, '下排', q.vB);

        function pos(row, idx) { return { left: x0 + idx * (cw + opW), top: row === 0 ? yA : yB }; }
        /* 牌與牌之間的符號（跟著「排」不動，換的只有數字） */
        [q.oa, q.ob].forEach(function (os, row) {       /* forEach：對陣列的每個元素各做一次 */
            os.forEach(function (o, idx) {
                var el = h('div', { 'class': 'swapeven-op', text: o });
                el.style.cssText = 'left:' + (x0 + (idx + 1) * cw + idx * opW) + 'px;top:' + (row === 0 ? yA : yB) + 'px;width:' + opW + 'px;height:' + ch + 'px;font-size:' + Math.round(opW * OP_FONT) + 'px;';
                stage.appendChild(el);
            });
        });
        var cards = [[], []], sel = [-1, -1], locked = false;
        [A, B].forEach(function (arr, row) {
            arr.forEach(function (v, idx) {
                var el = h('div', { 'class': 'swapeven-card', text: String(v) });
                var p = pos(row, idx);
                el.style.cssText = 'left:' + p.left + 'px;top:' + p.top + 'px;width:' + cw + 'px;height:' + ch + 'px;font-size:' + fontPx + 'px;';
                stage.appendChild(el);
                cards[row].push(el);
                kit.onTap(el, function () { choose(row, idx); });  /* kit.onTap(元素, 函式)：幫元素綁定「點一下」的動作（手機觸控與電腦滑鼠通用，反應比一般 click 快） */
            });
        });
        var info = h('div', { 'class': 'qz-note swapeven-info', text: '' });
        info.style.top = (yB + ch + 100) + 'px';
        stage.appendChild(info);
        api.timer(timeMs(level), function () { timeout(); });  /* 開始倒數（畫面上方的時間條）：時間到就呼叫後面那個函式 */
        if (level === 1 && kit.once('swapeven.hint')) kit.hintOn(stage, cards[0][q.ans.i], { mode: 'tap', delay: 700, text: '換一張，讓兩排算出來一樣' });  /* 操作提示（手指圖示指出該點哪裡）：玩家第一次按下就消失 */

        function choose(row, idx) {
            if (locked || api.over) return;
            if (sel[row] === idx) { sel[row] = -1; cards[row][idx].classList.remove('swapeven-card--sel'); return; }  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
            if (sel[row] >= 0) cards[row][sel[row]].classList.remove('swapeven-card--sel');
            sel[row] = idx; cards[row][idx].classList.add('swapeven-card--sel');
            Sfx.play('click');                          /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
            if (sel[0] >= 0 && sel[1] >= 0) doSwap(sel[0], sel[1]);
        }
        /* 換牌動畫＋判定 */
        function doSwap(i, j) {
            locked = true; api.stopTimer();
            var a = A[i], b = B[j], elA = cards[0][i], elB = cards[1][j], pa = pos(0, i), pb = pos(1, j);
            elA.style.left = pb.left + 'px'; elA.style.top = pb.top + 'px';
            elB.style.left = pa.left + 'px'; elB.style.top = pa.top + 'px';
            var s = swapped(A, B, i, j), vA2 = evalRow(s.A, q.oa), vB2 = evalRow(s.B, q.ob), ok = same(vA2, vB2);
            api.after(560, function () {                /* api.after(毫秒, 函式)：過幾毫秒再執行；這一關結束後會自動作廢（不會跑到下一關去） */
                showSums();
                bubA.textContent = '上排 算出 ' + fmt(vA2); bubB.textContent = '下排 算出 ' + fmt(vB2);  /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
                bubA.classList.add(ok ? 'swapeven-bub--ok' : 'swapeven-bub--bad'); bubB.classList.add(ok ? 'swapeven-bub--ok' : 'swapeven-bub--bad');
                if (ok) {
                    info.textContent = '兩排都算出 ' + fmt(vA2) + '，一樣了！（換的是 ' + a + ' 和 ' + b + '）';
                    kit.flash(stage, true, api.my);     /* kit.flash(舞台, 對或錯, 計時器)：畫面閃一下綠光（答對）或紅光（答錯） */
                    api.pass({ delay: 1500 });          /* api.pass({ delay })：宣告「過關」，delay 毫秒後進下一關（最後一關則進結算） */
                    return;
                }
                reveal();
                info.textContent = '上排 ' + fmt(q.vA) + '→' + fmt(vA2) + '、下排 ' + fmt(q.vB) + '→' + fmt(vB2) + '，不一樣！';
                api.after(1300, function () { info.textContent = explain(); });
                kit.flash(stage, false, api.my);
                api.fail({ delay: 3600, lines: ['你換了 ' + a + ' 和 ' + b + '：上排 ' + fmt(q.vA) + '→' + fmt(vA2) + '、下排 ' + fmt(q.vB) + '→' + fmt(vB2) + '，不一樣', explain()] });  /* api.fail({ delay, lines })：宣告「失敗」，delay 毫秒後進結算畫面，lines 是結算要多寫的說明行 */
            });
        }
        /* 說明：正確的換法換完之後，兩排各算出幾 */
        function explain() {
            var a = q.all[0], s = swapped(A, B, a.i, a.j);
            return '換 ' + A[a.i] + ' 和 ' + B[a.j] + '：兩排都算出 ' + fmt(evalRow(s.A, q.oa));
        }
        /* 標出正確的牌（綠框；牌會跟著動畫換位，所以標在牌上） */
        function reveal() {
            q.all.forEach(function (a) { cards[0][a.i].classList.add('swapeven-card--ans'); cards[1][a.j].classList.add('swapeven-card--ans'); });
        }
        /* 時間到：算失敗（api.fail），通常會把正確答案亮出來 */
        function timeout() {
            if (locked || api.over) return;
            locked = true; reveal(); showSums();
            info.textContent = '時間到！' + explain();
            kit.flash(stage, false, api.my);
            api.fail({ delay: 2800, lines: ['時間到！', explain()] });
        }
        /* 給測試／debug 用：api.solve 自動走出正解、api.wrong 故意走錯一步、api.state 回報目前狀態（瀏覽器自動測試會呼叫它們，玩家用不到）。 */
        api.solve = function () { choose(0, q.ans.i); choose(1, q.ans.j); };
        api.wrong = function () {
            for (var i = 0; i < k; i++) for (var j = 0; j < k; j++) { var s = swapped(A, B, i, j); if (!same(evalRow(s.A, q.oa), evalRow(s.B, q.ob))) { choose(0, i); choose(1, j); return; } }
        };
    }

    /* 遊戲登記資料：id 代號、name 選單上的名稱、rule 玩法說明（**包起來的是粗體重點）、mount 進場函式、score 成績規格、test 給單元測試用的內部函式。 */
    var G = {
        id: ID,
        name: '換一張就平',
        rule: '上下兩排數字牌，數字之間有 ＋ − × ÷，每一排就是一道算式（**先乘除、後加減**）。**上排點一張、下排點一張，兩張交換**，要讓**交換後兩排算出來的答案一樣**。選錯或來不及就結束，看你能過幾關。一開始每排 2 張、只有加法，還有泡泡告訴你各排算出幾；越後面，牌越多、符號越多樣、時間越短，泡泡也不再告訴你，要自己算！',
        mount: mount,
        score: SCORE,
        /* test：把內部函式與參數交給單元測試（test/reaction/ 底下的 t_*.js）使用，遊戲本身不會用到。 */
        test: {
            cardsFor: cardsFor, timeMs: timeMs, opsFor: opsFor, bigPFor: bigPFor, bigMaxFor: bigMaxFor, hideSumAt: hideSumAt, evalRow: evalRow, frac: frac, same: same, fmt: fmt, swapped: swapped, answers: answers, randRow: randRow, makeLevel: makeLevel, rating: rating,
            RAMP_LEVELS: RAMP_LEVELS, CARDS_FIRST: CARDS_FIRST, CARDS_EVERY: CARDS_EVERY, CARDS_MAX: CARDS_MAX, TIME_S: TIME_S, OPS_FROM: OPS_FROM, SMALL_MAX: SMALL_MAX, BIG_FROM: BIG_FROM, BIG_P: BIG_P, BIG_MAX: BIG_MAX, MAX_ANS: MAX_ANS, MAX_LEVEL: MAX_LEVEL, HIDE_SUM_FROM: HIDE_SUM_FROM, FILL_W: FILL_W, OP_ORDER: OP_ORDER
        }
    };
    /* 把這款遊戲登記給選單（沒有這行，選單就看不到它） */
    Reaction.register(G);
})();
