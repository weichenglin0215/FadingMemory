/* ═══════════════════════════════════════════════════════════════════
   reaction_isequal.js — 秒反應・等不等於（企劃 121）
   樣式：css/games/reaction_isequal.css（這款專屬的 class 一律以「isequal-」開頭；共用元件在 css/reaction_common.css）
   畫面出現一道「兩邊寫法不同」的等式，例如  3/8 ＝ 0.375  或  7/20 ＝ 34%，
   判斷兩邊「相等」還是「不相等」。不相等的那一題永遠差一點點（0.375 寫成 0.357、37.5% 寫成 35.7%…）。
   關卡制：答錯或來不及就結束，成績＝連續答對幾題。
   ───────────────────────────────────────────────────────────────────
   · 數值一律用「整數／整數」的分數（rational）精確比較，不用小數（避免 0.1＋0.2 這類誤差），
     所以「相等不相等」的標準答案絕對不會錯（測試會拿 8000 題逐題驗證）。
   · 難度（RAMP_LEVELS 題走到頂）：不相等的「差一點點」從很明顯（小數點移位）一路變成很細（相鄰兩位數字對調、末位差 1）。
   · 四捨五入陷阱（V1.71）：人看到 3/8 和 0.38 會覺得「不就是 0.38 嗎」——其實 3/8 ＝ 0.375，0.38 是四捨五入後的樣子，兩邊不相等。
     第 ROUND_FROM 題起，不相等的題目裡有 ROUND_P（鋸齒曲線 kit.wave）這麼多比例是這種（roundTrap）。
     高手的招：先想「分母 8 一定要三位小數、分母 16 一定要四位」，位數不夠就不可能相等。
   · 作答限時 ANS_S 7 秒 → 10 秒（V1.71 由越來越短改成越來越長：分母 16、80 的換算本來就要多想一下）。
   · 分母隨題號解鎖：{2,4,5,10} → 加 {8,20} → 加 {16,25,40,50} → 加 {80,125}，全部都能寫成有限小數。新的分母、新的寫法一次只多一樣，而且都在喘息題登場。
     太好算的也會退場（V1.71）：第 21 題起不再出 2、4、5、10（1/2 ＝ 50% 人人都背得出來）。
   · 寫法隨題號解鎖：分數↔小數 → 加 分數↔百分比 → 再加 小數↔百分比，左右兩邊的位置也會互換。
     小數↔百分比只要移小數點，過了第 DIRECT_TO 題就不再出：高段每一題都有分數，一定要真的換算。
   · 答錯／逾時：兩邊換成同一種寫法（小數＋百分比）並排給你看。
   · V1.28（玩家意見）裁判時：左右兩邊的算式與數值保持不變，只有中間的符號換成「真正的關係」（相等＝「＝」、不相等＝「≠」），
     玩家答對符號就是綠色、答錯（或逾時）就是紅色；整道等式不再整個變色。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    /* 新手導讀：整個檔案包在 (function () { ... })(); 裡（叫「立即執行函式」），裡面的變數都是這個檔案私有的，不會跟別的遊戲檔案的同名變數打架。
       檔案由上往下大致分成：① 參數區（標題寫著可以自己調整的參數：難度、秒數、文字大多在這）；② 純函式（只做計算、不碰畫面：出題、判斷對錯，單元測試直接測它們）；③ 畫面（mount 是進場、setup 是每一關開始時呼叫，負責把畫面建出來並處理點擊）。
       最後的 Reaction.register(G) 把這款遊戲「登記」給選單（沒有這行，選單就看不到它）。'use strict' 是嚴格模式：打錯變數名稱會直接報錯，而不是默默建立新變數。
       這款遊戲的代號是 'isequal'：選單、成績、存檔都靠它；樣式在 css/games/reaction_isequal.css，裡面的 class 名稱一律以 isequal- 開頭。 */
    'use strict';

    var ID = 'isequal';                                 /* 這款遊戲的代號：選單、成績、存檔、CSS class 前綴都用它 */
    /* 世界排行榜成績規格：連續答對幾題（越多越好）；min 1＝至少答對 1 題才算成績 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 題', label: '連續答對', min: 1, max: 90 };  /* 成績規格：better（max＝越大越好、min＝越小越好）、decimals 小數位數、format 顯示格式、label 名稱、min／max 合理範圍（超出範圍的成績不會送排行榜） */
    var h = UI.h, kit = Reaction.kit;                   /* h：建立網頁元素的小工具；kit：闖關遊戲共用的工具箱 */

    /* ═══ 可以自己調的參數 ═══ */
    var RAMP_LEVELS = 30;                       /* 幾題之後難度到頂 */
    var ANS_S = [7.0, 10.0];                    /* 作答限時（秒）：第 1 題 → 到頂 */
    var ROUND_FROM = 7;                         /* 第幾題起會出「四捨五入看起來一樣」的陷阱（3/8 寫成 0.38） */
    var ROUND_P = [0, 0.5];                     /* 不相等的題目裡，這種陷阱占多少：第 1 題 → 到頂（鋸齒曲線） */
    var MAX_LEVEL = 90;                         /* 最多幾題（答滿就全破） */
    var SAME_MAX = 4;                           /* 「相等」（或「不相等」）最多連續幾次 */
    /* 分母清單：從第 from 題起加入 dens 這些分母（全部都能除得盡，寫成有限小數），過了第 until 題就不再出（沒寫 until＝一直都有） */
    var DEN_STEPS = [
        { from: 1, until: 20, dens: [2, 4, 5, 10] },
        { from: 6, dens: [8, 20] },
        { from: 16, dens: [16, 25, 40, 50] },
        { from: 26, dens: [80, 125] }
    ];
    /* 寫法組合：從第 from 題起加入這些「左邊寫法—右邊寫法」（frac 分數、dec 小數、pct 百分比） */
    var FORM_STEPS = [
        { from: 1, pairs: [['frac', 'dec']] },
        { from: 4, pairs: [['frac', 'pct'], ['dec', 'frac']] },
        { from: 11, pairs: [['dec', 'pct'], ['pct', 'frac'], ['pct', 'dec']] }
    ];
    var DIRECT_TO = 20;                         /* 「小數—百分比」（只要移小數點，不用換算）出到第幾題為止；之後每一題都有分數 */
    var FS_MIN = 40;                            /* 等式太長時，字級最小縮到幾 px（一定排成一行） */
    /* 長得像的數字：不相等的題目有時會把一位數字換成它的「長相近」的數字 */
    var SIMILAR = { '0': '8', '1': '7', '2': '7', '3': '8', '4': '9', '5': '6', '6': '5', '7': '1', '8': '3', '9': '4' };

    /* ═══ 純函式（也給 Node 測試用）═══ */
    /* 裁判時中間的符號：相等＝「＝」、不相等＝「≠」 */
    function signOf(isEqual) { return isEqual ? '＝' : '≠'; }
    function ansMs(level) { return Math.round(kit.ramp(level, ANS_S[0], ANS_S[1], RAMP_LEVELS) * 1000); }  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */
    function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }  /* Math.abs：取絕對值（去掉負號） */
    /* 兩個分數 {n,d} 是否相等（交叉相乘，整數運算，沒有誤差） */
    function ratEq(a, b) { return a.n * b.d === b.n * a.d; }
    /* 這一題有哪些分母可用／有哪些寫法組合可用 */
    function densFor(level) {
        var out = [];
        DEN_STEPS.forEach(function (s) { if (level >= s.from && (!s.until || level <= s.until)) out = out.concat(s.dens); });  /* forEach：對陣列的每個元素各做一次 */
        return out;
    }
    function pairsFor(level) {
        var out = [];
        FORM_STEPS.forEach(function (s) { if (level >= s.from) out = out.concat(s.pairs); });
        if (level > DIRECT_TO) out = out.filter(function (p) { return p.indexOf('frac') >= 0; });  /* filter：只留下有分數的組合；indexOf：找不到會是 −1 */
        return out;
    }
    /* 小數字串 '0.375' → 分數 {n:375, d:1000}（沒有小數點就是整數） */
    function parseDec(s) {
        var parts = String(s).split('.');
        var frac = parts[1] || '';
        return { n: parseInt(parts[0] + frac, 10), d: Math.pow(10, frac.length) };
    }
    /* 整理小數字串：整數部分去掉多餘的 0（至少留一位）、小數部分去掉尾端的 0（全是 0 就不寫小數點） */
    function normDec(s) {
        var parts = String(s).split('.');
        var ip = parts[0].replace(/^0+(?=\d)/, '') || '0';
        var fp = (parts[1] || '').replace(/0+$/, '');
        return fp ? ip + '.' + fp : ip;
    }
    /* 把分數 {n,d}（d 一定能寫成有限小數）寫成小數字串，例如 {3,8} → '0.375'；小數位數超過 6 位就四捨五入到 4 位 */
    function ratToDec(r) {
        for (var k = 0; k <= 6; k++) {
            var scaled = r.n * Math.pow(10, k);
            if (scaled % r.d === 0) return normDec(placePoint(scaled / r.d, k));
        }
        return (r.n / r.d).toFixed(4);
    }
    /* 整數 m 在右邊數第 k 位前面放小數點：placePoint(375, 3) → '0.375' */
    function placePoint(m, k) {
        var s = String(m);
        if (k === 0) return s;
        while (s.length <= k) s = '0' + s;
        return s.slice(0, s.length - k) + '.' + s.slice(s.length - k);
    }
    /* 分數 → 百分比字串（例如 {3,8} → '37.5%'） */
    function ratToPct(r) { return ratToDec({ n: r.n * 100, d: r.d }) + '%'; }
    /* 分數 → 約分後的分數字串（例如 {6,16} → '3/8'） */
    function ratToFrac(r) { var g = gcd(r.n, r.d); return (r.n / g) + '/' + (r.d / g); }
    /* 一個「寫法」的字串 → 分數（frac '3/8'、dec '0.375'、pct '37.5%'） */
    function parseForm(form, text) {
        if (form === 'frac') { var p = String(text).split('/'); return { n: parseInt(p[0], 10), d: parseInt(p[1], 10) }; }
        if (form === 'pct') { var r = parseDec(String(text).replace('%', '')); return { n: r.n, d: r.d * 100 }; }
        return parseDec(text);
    }
    /* 把一個分數寫成某種寫法 */
    function writeForm(form, r) {
        if (form === 'frac') return ratToFrac(r);
        if (form === 'pct') return ratToPct(r);
        return ratToDec(r);
    }

    /* ── 製造「差一點點」的錯誤寫法 ──
       數字字串（小數／百分比的數字部分，例如 '0.375'、'37.5'）上的五種小修改。hard＝0（很明顯）～1（很細） */
    /* 四捨五入陷阱：把最後一位小數四捨五入掉，'0.375' → '0.38'、'31.25' → '31.3'。
       minDec 是「至少要有幾位小數才做」（小數要 3 位、百分比要 1 位；位數太少的話，四捨五入後差太多，一眼就看得出來）；做不出來回傳 null */
    function roundTrap(s, minDec) {
        var fp = s.split('.')[1] || '';
        if (fp.length < minDec) return null;
        var m = parseInt(s.replace('.', ''), 10), r = Math.floor((m + 5) / 10);     /* 整個數字當整數看，最後一位四捨五入（避免小數的誤差） */
        return r > 0 ? normDec(placePoint(r, fp.length - 1)) : null;
    }
    function roundFor(level) { return level < ROUND_FROM ? 0 : kit.wave(level, ROUND_P[0], ROUND_P[1], RAMP_LEVELS); }  /* kit.wave(關卡, 起始值, 到頂值, 到頂關卡)：鋸齒難度，整體越來越難、每 5 題有一題喘息 */
    function digitPositions(s) { var out = []; for (var i = 0; i < s.length; i++) if (s[i] !== '.') out.push(i); return out; }
    function tweakDigits(s, hard, rand) {
        var cands = [];                       /* { str, w } 每一種改法＋權重（難度越高，越細的改法權重越大） */
        var dig = digitPositions(s);
        var dot = s.indexOf('.');                       /* indexOf：找元素在陣列（或字串）裡的位置，找不到回傳 −1（所以 < 0 代表「不在裡面」） */
        /* a. 小數點移位：0.375 → 0.0375 或 3.75（很明顯，只在前期出現） */
        var plain = s.replace('.', '');
        [-1, 1].forEach(function (mv) {
            var ip = (dot < 0 ? plain.length : dot) + mv;           /* 移位後，整數部分有幾位 */
            if (ip < 0 || ip > plain.length) return;
            var t = ip === 0 ? '0.' + plain : plain.slice(0, ip) + (ip < plain.length ? '.' + plain.slice(ip) : '');
            cands.push({ str: t, w: (1 - hard) * 3 });
        });
        /* b. 最後一位 ±1 */
        [-1, 1].forEach(function (dl) {
            var v = parseInt(plain, 10) + dl;
            if (v < 0 || String(v).length > plain.length) return;
            var ps = String(v); while (ps.length < plain.length) ps = '0' + ps;
            cands.push({ str: dot < 0 ? ps : ps.slice(0, dot) + '.' + ps.slice(dot), w: 0.2 + 1.8 * hard });
        });
        /* c. 第一個小數位（或最前面一位）±1 */
        if (dig.length >= 2) {
            var fi = dig[0] === 0 && dot === 1 ? dig[1] : dig[0];       /* 0.375 的 3；37.5 的 3 */
            [-1, 1].forEach(function (dl) {
                var d = parseInt(s[fi], 10) + dl;
                if (d < 0 || d > 9) return;
                cands.push({ str: s.slice(0, fi) + d + s.slice(fi + 1), w: (1 - hard) * 2 + 0.6 });
            });
        }
        /* d. 相鄰兩位數字對調（同一邊的兩位，不跨小數點）：0.375 → 0.357 */
        for (var i = 0; i + 1 < s.length; i++) {
            if (s[i] === '.' || s[i + 1] === '.' || s[i] === s[i + 1]) continue;
            cands.push({ str: s.slice(0, i) + s[i + 1] + s[i] + s.slice(i + 2), w: 0.3 + 2.7 * hard });
        }
        /* e. 把某一位換成「長得像」的數字：0.375 → 0.875 */
        dig.forEach(function (p) {
            if (p === 0 && dot === 1 && s[0] === '0') return;       /* 0.375 最前面的 0 不換（會變成 8.375，太離譜） */
            var r = SIMILAR[s[p]];
            if (r != null) cands.push({ str: s.slice(0, p) + r + s.slice(p + 1), w: 0.5 + hard });
        });
        var total = cands.reduce(function (a, c) { return a + c.w; }, 0);  /* reduce：把陣列的元素一個一個累積成一個值（例如加總） */
        if (!cands.length || total <= 0) return null;
        var x = rand() * total;
        for (var j = 0; j < cands.length; j++) { x -= cands[j].w; if (x <= 0) return cands[j].str; }
        return cands[cands.length - 1].str;
    }
    /* 分數的錯誤寫法：分子或分母差 1、分子分母對調位置的數字… */
    function tweakFrac(r, hard, rand) {
        var cands = [];
        var g = gcd(r.n, r.d), n = r.n / g, d = r.d / g;
        [-1, 1].forEach(function (dl) {
            if (n + dl >= 1) cands.push({ n: n + dl, d: d, w: 2 });
            if (d + dl >= 2) cands.push({ n: n, d: d + dl, w: 1 + hard });
        });
        cands.push({ n: n * 2 + 1, d: d * 2, w: 0.6 + hard });               /* 分子分母各乘 2 再把分子加 1：看起來像約分過 */
        cands = cands.filter(function (c) { return c.n * d !== n * c.d; });  /* filter：留下符合條件的元素，回傳新陣列 */
        if (!cands.length) return null;
        var total = cands.reduce(function (a, c) { return a + c.w; }, 0), x = rand() * total;
        for (var j = 0; j < cands.length; j++) { x -= cands[j].w; if (x <= 0) return cands[j]; }
        return cands[cands.length - 1];
    }
    /* 這一題要不要「相等」：一半一半，連續太多次就換邊 */
    function nextEqual(hist, rand) {
        rand = rand || Math.random;                     /* 沒有傳亂數函式就用 Math.random（測試時可以傳固定的亂數，結果才能重現） */
        var n = hist.length;
        if (n >= SAME_MAX) {
            var last = hist[n - 1], same = true;
            for (var i = 1; i <= SAME_MAX; i++) if (hist[n - i] !== last) { same = false; break; }
            if (same) return !last;
        }
        return rand() < 0.5;
    }
    /* 出一題：回傳 { left:{form,text}, right:{form,text}, isEqual, value（真值分數）, wrongValue（不相等時另一邊其實是多少）} */
    function makeQuestion(level, rand, wantEqual) {
        rand = rand || Math.random;
        if (wantEqual == null) wantEqual = rand() < 0.5;
        var hard = kit.ramp(level, 0, 1, RAMP_LEVELS), round = !wantEqual && rand() < roundFor(level);
        for (var tr = 0; tr < 600; tr++) {
            if (tr === 400) round = false;                      /* 抽太多次都做不出四捨五入陷阱，就改出一般的 */
            var d = kit.pick(densFor(level), rand), n = kit.randInt(1, d - 1, rand);  /* kit.pick(陣列, rand)：從陣列隨機挑一個元素 */
            if (gcd(n, d) !== 1) continue;                      /* 一律用約分過的分數，例如不出 6/8（出 3/4） */
            var val = { n: n, d: d };
            var pair = kit.pick(pairsFor(level), rand);
            var lf = pair[0], rf = pair[1];
            var leftText = writeForm(lf, val), rightText = writeForm(rf, val);
            var wrongVal = null;
            if (!wantEqual) {
                /* 把右邊（或左邊）改成差一點點的寫法；哪一邊改，隨機（四捨五入陷阱只能改在小數或百分比那一邊） */
                var side = rand() < 0.5 ? 'right' : 'left';
                if (round && (side === 'right' ? rf : lf) === 'frac') side = side === 'right' ? 'left' : 'right';
                var form = side === 'right' ? rf : lf;
                var base = side === 'right' ? rightText : leftText;
                var bad = null;
                if (form === 'frac') {
                    var t = tweakFrac(val, hard, rand);
                    if (t) bad = { text: t.n + '/' + t.d, rat: { n: t.n, d: t.d } };
                } else {
                    var numStr = form === 'pct' ? base.replace('%', '') : base;
                    var ns = round ? roundTrap(numStr, form === 'pct' ? 1 : 3) : tweakDigits(numStr, hard, rand);
                    if (ns != null) {
                        ns = normDec(ns);
                        bad = { text: ns + (form === 'pct' ? '%' : ''), rat: parseForm(form, ns + (form === 'pct' ? '%' : '')) };
                    }
                }
                if (!bad || ratEq(bad.rat, val)) continue;
                if (bad.text === base) continue;
                if (side === 'right') rightText = bad.text; else leftText = bad.text;
                wrongVal = bad.rat;
            }
            /* 再用最後的文字重算一次真假，標準答案以「畫面上的字」為準（永遠不會跟畫面不一致） */
            var A = parseForm(lf, leftText), B = parseForm(rf, rightText);
            var isEq = ratEq(A, B);
            if (isEq !== wantEqual) continue;
            if (A.d > 100000 || B.d > 100000) continue;
            return { left: { form: lf, text: leftText }, right: { form: rf, text: rightText }, isEqual: isEq, value: val, wrongValue: wrongVal, A: A, B: B, round: !isEq && round };
        }
        /* 保底：固定的合法題目 */
        return wantEqual
            ? { left: { form: 'frac', text: '3/8' }, right: { form: 'dec', text: '0.375' }, isEqual: true, value: { n: 3, d: 8 }, wrongValue: null, A: { n: 3, d: 8 }, B: { n: 375, d: 1000 } }
            : { left: { form: 'frac', text: '3/8' }, right: { form: 'dec', text: '0.357' }, isEqual: false, value: { n: 3, d: 8 }, wrongValue: { n: 357, d: 1000 }, A: { n: 3, d: 8 }, B: { n: 357, d: 1000 } };
    }
    /* 把任何分數寫成「小數＋百分比」兩種寫法，揭曉用（不能除盡的就四捨五入到 4 位，前面加 ≈） */
    function bothForms(r) {
        var g = gcd(r.n, r.d), n = r.n / g, d = r.d / g, dd = d;
        while (dd % 2 === 0) dd /= 2;
        while (dd % 5 === 0) dd /= 5;
        if (dd === 1) return writeForm('dec', { n: n, d: d }) + ' ＝ ' + writeForm('pct', { n: n, d: d });
        return '≈ ' + (n / d).toFixed(4) + ' ＝ ≈ ' + (100 * n / d).toFixed(4) + '%';
    }
    /* 結算畫面的評語：依成績回傳一句話 */
    function rating(n) {
        if (n >= 40) return '等號判官！';
        if (n >= 25) return '眼力數感都很棒！';
        if (n >= 12) return '不錯喔！';
        if (n >= 5) return '再接再厲！';
        return '先熟悉一下，再來一次！';
    }

    /* mount：選單按下這款遊戲時會呼叫它。把「闖關」的流程（第幾關、過關、失敗、結算、最佳紀錄）交給共用骨架 kit.run，我們只提供 setup（每一關怎麼畫）、rating（評語）等小零件。 */
    function mount(root, ctx) {
        var hist = [];
        kit.run(root, ctx, {
            id: ID, G: G, maxLevel: MAX_LEVEL, goodAt: 8,
            head: function (lv) { return '第 ' + lv + ' 題'; },
            numText: function (v) { return v + ' 題'; },
            rating: rating,
            lines: function (S) { return ['連續答對 ' + S.cleared + ' 題']; },
            setup: function (api) { if (api.level === 1) hist.length = 0; setup(api, hist); }
        });
    }

    /* setup(api)：每一關開始時呼叫一次，負責出題並把這一關的畫面建出來。api 是共用骨架給的工具：api.stage（這一關的畫面容器）、api.level（第幾關）、
       api.after（延遲執行，換關後自動作廢）、api.timer（倒數計時）、api.pass／api.fail（過關／失敗）。 */
    function setup(api, hist) {
        var stage = api.stage, level = api.level;       /* stage：這一關的畫面容器（要畫的東西都放進去）；level：現在是第幾關 */
        var want = nextEqual(hist, api.rand);
        var q = makeQuestion(level, api.rand, want);
        hist.push(want);
        api.info = q;                                   /* 把這一關的題目資料掛在 api.info，測試與 debug 用（玩家看不到） */
        console.log('[等不等於] 第 ' + level + ' 題：' + q.left.text + ' ＝ ' + q.right.text + '（' + (q.isEqual ? '相等' : '不相等') + '），限時 ' + ansMs(level) + ' ms');  /* 在瀏覽器主控台（按 F12）印出這一關的出題內容，方便除錯與驗證 */

        var eq = h('div', { 'class': 'qz-big isequal-eq' });
        eq.appendChild(h('span', { text: q.left.text }));  /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
        var sign = h('span', { 'class': 'isequal-sign', text: '＝' });
        eq.appendChild(sign);
        eq.appendChild(h('span', { text: q.right.text }));
        var ask = h('div', { 'class': 'qz-note isequal-ask', text: '左右兩邊相等嗎？' });
        var reveal = h('div', { 'class': 'qz-note isequal-reveal' });
        stage.appendChild(eq); stage.appendChild(ask); stage.appendChild(reveal);
        var fs = parseFloat(getComputedStyle(eq).fontSize) || 64;    /* getComputedStyle：讀出現在實際的樣式；parseFloat：把 '64px' 變成數字 64 */
        while (eq.scrollWidth > eq.clientWidth && fs > FS_MIN) eq.style.fontSize = (fs -= 2) + 'px';  /* 等式太長（0.7125 ＝ 57/80）就一級一級縮小，保證一行放得下。scrollWidth：內容實際寬度；clientWidth：看得到的寬度 */
        var grid = kit.btnGrid(stage, [                 /* kit.btnGrid：共用的按鈕列（一排大按鈕） */
            { text: '不相等', kind: 'primary', onTap: function () { judge(false); } },
            { text: '相等', kind: 'go', onTap: function () { judge(true); } }
        ], { h: 84 });
        var bNo = grid.btns[0], bYes = grid.btns[1];
        api.timer(ansMs(level), function () { judge(null); });  /* 開始倒數（畫面上方的時間條）：時間到就呼叫後面那個函式 */
        if (level === 1 && kit.once('isequal.hint')) kit.hintOn(stage, q.isEqual ? bYes : bNo, { mode: 'tap', delay: 500, text: '請點擊按鈕' });  /* 操作提示（手指圖示指出該點哪裡）：玩家第一次按下就消失 */

        /* 判定玩家的答案：答對就過關（api.pass），答錯或超時就失敗（api.fail） */
        function judge(sayEqual) {
            if (api.over) return;
            var ok = sayEqual === q.isEqual;
            sign.textContent = signOf(q.isEqual);                 /* 裁判：中間符號換成真正的關係（＝ 或 ≠），答對綠色、答錯紅色 */
            sign.classList.add(ok ? 'qz-ok' : 'qz-bad');  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
            var lv = bothForms(q.A), rv = bothForms(q.B);
            reveal.innerHTML = '左邊 ' + q.left.text + ' ＝ ' + lv + '<br>右邊 ' + q.right.text + ' ＝ ' + rv;
            if (ok) { kit.flash(stage, true, api.my); api.pass({ delay: 900 }); return; }  /* kit.flash(舞台, 對或錯, 計時器)：畫面閃一下綠光（答對）或紅光（答錯） */
            kit.flash(stage, false, api.my);
            api.fail({ delay: 2200, lines: [            /* api.fail({ delay, lines })：宣告「失敗」，delay 毫秒後進結算畫面，lines 是結算要多寫的說明行 */
                (sayEqual == null ? '時間到！' : (q.isEqual ? '其實兩邊是相等的' : '其實兩邊不相等')) + '：' + q.left.text + ' ＝ ' + q.right.text,
                '左邊 ' + q.left.text + ' ＝ ' + lv, '右邊 ' + q.right.text + ' ＝ ' + rv,
                q.round ? '四捨五入之後看起來一樣，不代表相等：小數的位數不夠，就要小心' : ''
            ].filter(function (x) { return x; }) });
        }
        /* 給測試／debug 用：api.solve 自動走出正解、api.wrong 故意走錯一步、api.state 回報目前狀態（瀏覽器自動測試會呼叫它們，玩家用不到）。 */
        api.solve = function () { judge(q.isEqual); };
        api.wrong = function () { judge(!q.isEqual); };
    }

    /* 遊戲登記資料：id 代號、name 選單上的名稱、rule 玩法說明（**包起來的是粗體重點）、mount 進場函式、score 成績規格、test 給單元測試用的內部函式。 */
    var G = {
        id: ID,
        name: '等不等於',
        rule: '畫面上有一道等式，左右兩邊的寫法不一樣（分數、小數、百分比）。**判斷兩邊是「相等」還是「不相等」**；**不相等的題目都只差一點點**。小心**「四捨五入之後才一樣」的不算相等**（3/8 是 0.375，不等於 0.38）！答錯或來不及就結束，看你能連續答對幾題。',
        mount: mount,
        score: SCORE,
        /* test：把內部函式與參數交給單元測試（test/reaction/ 底下的 t_*.js）使用，遊戲本身不會用到。 */
        test: {
            roundTrap: roundTrap, roundFor: roundFor, ROUND_FROM: ROUND_FROM, ROUND_P: ROUND_P, ANS_S: ANS_S, DEN_STEPS: DEN_STEPS, FORM_STEPS: FORM_STEPS, DIRECT_TO: DIRECT_TO,
            signOf: signOf, ansMs: ansMs, gcd: gcd, ratEq: ratEq, densFor: densFor, pairsFor: pairsFor, parseDec: parseDec, normDec: normDec, ratToDec: ratToDec, ratToPct: ratToPct, ratToFrac: ratToFrac,
            parseForm: parseForm, writeForm: writeForm, tweakDigits: tweakDigits, tweakFrac: tweakFrac, nextEqual: nextEqual, makeQuestion: makeQuestion, bothForms: bothForms, rating: rating,
            RAMP_LEVELS: RAMP_LEVELS, ANS_S: ANS_S, MAX_LEVEL: MAX_LEVEL, SAME_MAX: SAME_MAX
        }
    };
    /* 把這款遊戲登記給選單（沒有這行，選單就看不到它） */
    Reaction.register(G);
})();
