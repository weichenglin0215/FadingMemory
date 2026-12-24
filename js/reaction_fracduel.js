/* ═══════════════════════════════════════════════════════════════════
   reaction_fracduel.js — 秒反應・分數大對決
   樣式：css/games/reaction_fracduel.css（這款專屬的 class 一律以「fracduel-」開頭；共用元件在 css/reaction_common.css）
   兩個分數卡左右並排，點比較大的那一張。關卡制，答錯或逾時就結束，成績＝連續答對幾題。
   作答時不顯示小數、不顯示長條圖；答完才揭曉小數（4 位）與並排長條圖。
   ───────────────────────────────────────────────────────────────────
   · 直覺陷阱（V1.71）：人比分數有兩種偷懶的比法——
       ① 「數字大的就大」：分子分母加起來比較大的那張（gutNum）；
       ② 「還差幾份到 1」：分母減分子差比較少的那張比較大；大於 1 的分數則反過來，多出來比較多的那張比較大（gutGap）。
     每一題先決定要用哪一種陷阱（trapFor）：none 兩種都會選對、num 只有①會錯、gap 只有②會錯、both 兩種都錯，再去找符合的題目。
     陷阱比例 TRAP_P（鋸齒曲線 kit.wave）。前 TRAP_FROM−1 題沒有陷阱；第 7 題起①②各半；第 21 題起將近一半的陷阱是 both。
     （數學上：兩個都小於 1 的分數，①②不可能同時錯；both 一定是大於 1 的分數，例如 13/7 對 25/14。）
     第 TRAP_FROM 題起也不出「一眼就知道」的：分子比較大、分母又比較小的；一張大於 1、一張小於 1 的。
   · 兩個值的相對差距 gap ＝ |a − b| ÷ 較大者：第 1 題 GAP_START（25%）線性降到 GAP_END（3%；V1.71 由 1% 放寬：
     1% 要精算三位數乘法，幾秒鐘內沒有人做得到，等於用猜的）。
     出題用「差距落在目標的 0.75～1.3 倍才收」的重抽法（最多 TRIES 次，不夠就放寬、再不行改用 rand 題型、最後用保底）。
   · V1.25 起有四種「題型」（kind），由候選產生器決定兩個分數怎麼配對，差距再用上面的條件篩選：
       rand     隨機兩個分數（第 1 題起）；
       samenum  分子相同、分母不同（13/7 對 13/8：分母越大分數越小），第 3 題起；
       plus1    分子分母各差 1（13/25 對 14/26、25/13 對 26/14：往 1 靠近的方向要想一想），第 5 題起；
       mult     分母是倍數關係、分子也差不多是倍數但被故意增減一點（41/63 對 2/3、7/23 對 36/115），第 9 題起。
     之後每題在「已解鎖的題型」裡平均抽。
   · 數字大小：第 1～10 題分母 DEN（8→20）以內；第 BIG_FROM（11）題起每題有 BIG_P（40%）機率是三位數的分數（到 999）、
     其餘兩位數（到 99）；第 DEC_FROM（21）題起每題有 DEC_P（40%）機率其中一個分數改成帶小數點的寫法
     （分子分母同乘 0.5，值不變，例如 7/14 寫成 3.5/7；小數只有一位）。
   · 分母 2 起；第 4 題起兩張卡的分母一定不同（只比分子太容易）；兩個分數都是最簡分數（帶小數的除外）。
   · 大的那張左右隨機，同一邊不連續超過 3 次。
   · 限時 TIME_S 7.5→9 秒（V1.71 改成越後面越長：難在會不會被騙，不在手快）。所有數字加大，三位數、帶小數的依字數自動縮小字級才放得進卡片。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    /* 新手導讀：整個檔案包在 (function () { ... })(); 裡（叫「立即執行函式」），裡面的變數都是這個檔案私有的，不會跟別的遊戲檔案的同名變數打架。
       檔案由上往下大致分成：① 參數區（標題寫著可以自己調整的參數：難度、秒數、文字大多在這）；② 純函式（只做計算、不碰畫面：出題、判斷對錯，單元測試直接測它們）；③ 畫面（mount 是進場、setup 是每一關開始時呼叫，負責把畫面建出來並處理點擊）。
       最後的 Reaction.register(G) 把這款遊戲「登記」給選單（沒有這行，選單就看不到它）。'use strict' 是嚴格模式：打錯變數名稱會直接報錯，而不是默默建立新變數。
       這款遊戲的代號是 'fracduel'：選單、成績、存檔都靠它；樣式在 css/games/reaction_fracduel.css，裡面的 class 名稱一律以 fracduel- 開頭。 */
    'use strict';

    var ID = 'fracduel';                                /* 這款遊戲的代號：選單、成績、存檔、CSS class 前綴都用它 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 題', label: '連續答對', min: 1, max: 90 };  /* 成績規格：better（max＝越大越好、min＝越小越好）、decimals 小數位數、format 顯示格式、label 名稱、min／max 合理範圍（超出範圍的成績不會送排行榜） */
    var h = UI.h, kit = Reaction.kit;                   /* h：建立網頁元素的小工具；kit：闖關遊戲共用的工具箱 */

    /* ═══ 可以自己調的參數 ═══ */
    var RAMP_LEVELS = 30;                       /* 幾題之後難度到頂 */
    var GAP_START = 0.25, GAP_END = 0.03;       /* 兩個分數的相對差距：第 1 題 → 到頂 */
    var TIME_S = [7.5, 9];                      /* 每題限時（秒）：第 1 題 → 到頂 */
    var DEN = [8, 20];                          /* 分母上限：第 1 題 → 第 10 題（第 BIG_FROM 題起改用 CAP2／CAP3） */
    var TRAP_FROM = 4;                          /* 第幾題起開始有直覺陷阱 */
    var TRAP_P = [0, 0.9];                      /* 有陷阱的題目占多少：第 1 題 → 到頂（鋸齒曲線） */
    var TRAP_MIX = [[1, 0, 0], [0.5, 0.5, 0], [0.28, 0.28, 0.44]];   /* 陷阱題裡 num／gap／both 各占多少：低（第 1～6 題）、中（第 7～20 題）、高（第 21 題起） */
    var VAL_MIN = 0.1, VAL_MAX = 1.5;           /* rand 題型的分數值範圍 */
    var VAL_CAP = 3;                            /* 其他題型的分數值上限（13/7 這種大於 1 的分數也會出現） */
    var KIND_FROM = { rand: 1, samenum: 3, plus1: 5, mult: 9 };   /* 各題型從第幾題起出現 */
    var BIG_FROM = 11, BIG_P = 0.4, CAP2 = 99, CAP3 = 999;        /* 三位數：第幾題起、機率；兩位數與三位數的上限 */
    var DEC_FROM = 21, DEC_P = 0.4;             /* 帶小數點：第幾題起、機率 */
    var MAX_LEVEL = 90, TRIES = 30000, SAME_SIDE = 3;  /* MAX_LEVEL：最後一關，過了第 90 關就算全破（也是成績的上限）；TRIES：出題時最多重抽幾次；SAME_SIDE：較大的分數出現在同一邊最多連續幾次 */
    var KINDS = ['rand', 'samenum', 'plus1', 'mult'];  /* 比分數的四種題型：rand 隨機、samenum 分子相同、plus1 分子分母各加一、mult 分母是倍數 */
    var KIND_HINT = {                               /* 每種題型答錯時給的小提醒 */
        rand: '',
        samenum: '分子一樣的時候，分母越大，分數越小',
        plus1: '分子分母各差 1：分子比分母小的，加 1 之後會變大；分子比分母大的，加 1 之後會變小（都往 1 靠近）',
        mult: '分母是倍數：把分母通分，再比分子'
    };
    var TRAP_HINT = {                               /* 沒有題型提醒時，改說是哪一種直覺騙了你 */
        none: '',
        num: '數字比較大，分數不一定比較大：要看比例',
        gap: '「差幾份到 1」不能直接比：每一份的大小不一樣',
        both: '數字大、多出來的份數多，都不代表分數大：要看比例'
    };
    /* 每種題型做得出哪幾種陷阱（分子相同的一定是 num；分子分母各差 1 的「差」一樣大，所以②分不出來，算 gap 或 both） */
    var KIND_TRAPS = { rand: ['none', 'num', 'gap', 'both'], samenum: ['num'], plus1: ['gap', 'both'], mult: ['none', 'num', 'gap', 'both'] };

    /* ═══ 純函式（也給 Node 測試用）═══ */
    function gapAt(level) { return kit.ramp(level, GAP_START, GAP_END, RAMP_LEVELS); }  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */
    function timeMs(level) { return Math.round(kit.ramp(level, TIME_S[0], TIME_S[1], RAMP_LEVELS) * 1000); }  /* Math.round：四捨五入成整數 */
    function denMax(level) { return Math.round(kit.ramp(level, DEN[0], DEN[1], BIG_FROM - 1)); }
    /* 直覺①「數字大的就大」：分子分母加起來比較大的那張。回傳 1＝選 a、−1＝選 b、0＝分不出來 */
    function gutNum(a, b) { return Math.sign((a.n + a.d) - (b.n + b.d)); }  /* Math.sign：正數回傳 1、負數回傳 −1、0 回傳 0 */
    /* 直覺②「還差幾份到 1」：都小於 1 時，分母減分子差比較少的比較大；都大於 1 時，多出來比較多的比較大；一大一小就直接選大於 1 的 */
    function gutGap(a, b) {
        var pa = a.n < a.d, pb = b.n < b.d;
        if (pa !== pb) return pa ? -1 : 1;
        return pa ? Math.sign((b.d - b.n) - (a.d - a.n)) : Math.sign((a.n - a.d) - (b.n - b.d));
    }
    /* 這一對分數是哪一種陷阱：none 兩種直覺都對、num 只有①錯、gap 只有②錯、both 都錯（分不出來也算錯） */
    function trapOf(a, b) {
        var truth = val(a) > val(b) ? 1 : -1, okNum = gutNum(a, b) === truth, okGap = gutGap(a, b) === truth;
        return okNum ? (okGap ? 'none' : 'gap') : (okGap ? 'num' : 'both');
    }
    /* 這一題要用哪一種陷阱 */
    function trapFor(level, rand) {
        if (level < TRAP_FROM || rand() >= kit.wave(level, TRAP_P[0], TRAP_P[1], RAMP_LEVELS)) return 'none';  /* kit.wave(關卡, 起始值, 到頂值, 到頂關卡)：鋸齒難度，整體越來越難、每 5 題有一題喘息 */
        var mix = TRAP_MIX[kit.band(level)], r = rand();    /* kit.band(關卡)：0 低、1 中、2 高 */
        return r < mix[0] ? 'num' : (r < mix[0] + mix[1] ? 'gap' : 'both');
    }
    /* 一眼就知道的配對：分子比較大（或一樣）、分母又比較小（或一樣）；或是一張大於 1、一張小於 1 */
    function obvious(a, b) { return (a.n >= b.n && a.d <= b.d) || (b.n >= a.n && b.d <= a.d) || (a.n < a.d) !== (b.n < b.d); }
    function val(f) { return f.n / f.d; }
    function gcd(a, b) { return b ? gcd(b, a % b) : a; }
    function reduced(f) { return gcd(f.n, f.d) === 1; }
    /* 這一題已解鎖的題型 */
    function kindsAt(level) { return KINDS.filter(function (k) { return level >= KIND_FROM[k]; }); }  /* filter：留下符合條件的元素，回傳新陣列 */
    /* 這一題的數字上限：第 1～10 題 ＝ denMax；第 BIG_FROM 題起 ＝ 兩位數（CAP2）或（機率 BIG_P）三位數（CAP3） */
    function capFor(level, rand) {
        if (level < BIG_FROM) return denMax(level);
        return rand() < BIG_P ? CAP3 : CAP2;
    }
    function pickFrac(dmax, rand) {
        var d = kit.randInt(2, dmax, rand), n = kit.randInt(Math.max(1, Math.ceil(VAL_MIN * d)), Math.floor(VAL_MAX * d), rand);  /* kit.randInt(最小, 最大, rand)：隨機整數（含最小與最大） */
        return { n: n, d: d };
    }
    /* 各題型的「候選配對」產生器：回傳 [a, b]（還沒篩選差距、最簡、分母不同） */
    var CAND = {
        rand: function (cap, rand) { return [pickFrac(cap, rand), pickFrac(cap, rand)]; },
        samenum: function (cap, rand) {
            var d1 = kit.randInt(2, cap, rand), d2 = kit.randInt(2, cap, rand);
            var n = kit.randInt(2, Math.max(2, Math.floor(VAL_CAP * Math.min(d1, d2))), rand);  /* Math.floor：無條件捨去成整數 */
            return [{ n: n, d: d1 }, { n: n, d: d2 }];
        },
        plus1: function (cap, rand) {
            var d = kit.randInt(3, Math.max(3, cap - 1), rand), n = kit.randInt(2, Math.max(2, Math.min(Math.floor(VAL_CAP * d), cap - 1)), rand);
            var s = rand() < 0.5 ? 1 : -1;
            return [{ n: n, d: d }, { n: n + s, d: d + s }];
        },
        mult: function (cap, rand) {
            var k = kit.randInt(2, 9, rand), q = kit.randInt(2, Math.max(2, Math.floor(cap / k)), rand);
            var y = kit.randInt(1, Math.max(1, Math.floor(VAL_CAP * q)), rand), e = kit.pick([-2, -1, 1, 2], rand);  /* kit.pick(陣列, rand)：從陣列隨機挑一個元素 */
            return [{ n: y, d: q }, { n: y * k + e, d: q * k }];
        }
    };
    /* 在 kind 題型裡找一組「差距落在目標範圍、陷阱是 want」的配對；找不到回傳 null */
    function search(kind, g, cap, level, rand, bigLeft, want) {
        var f = 1;
        for (var round = 0; round < 3; round++) {
            for (var t = 0; t < TRIES / 3; t++) {
                var p = CAND[kind](cap, rand), a = p[0], b = p[1];
                if (a.n < 1 || b.n < 1 || a.d < 2 || b.d < 2) continue;
                if (a.n * b.d === b.n * a.d) continue;                       /* 值相等 */
                if (!reduced(a) || !reduced(b)) continue;                    /* 都用最簡分數 */
                if (level >= 4 && a.d === b.d) continue;
                var va = val(a), vb = val(b), top = kind === 'rand' ? VAL_MAX : VAL_CAP;
                if (Math.max(va, vb) > top || Math.min(va, vb) < VAL_MIN) continue;
                var gap = Math.abs(va - vb) / Math.max(va, vb);  /* Math.abs：取絕對值（去掉負號） */
                if (gap >= g * 0.75 * f && gap <= g * 1.3 / f) {
                    if (trapOf(a, b) !== want) continue;
                    if (level >= TRAP_FROM && kind !== 'samenum' && obvious(a, b)) continue;
                    var big = va > vb ? a : b, small = va > vb ? b : a;
                    if (bigLeft == null) bigLeft = rand() < 0.5;
                    return { left: bigLeft ? big : small, right: bigLeft ? small : big, bigLeft: bigLeft, gap: gap, kind: kind, trap: want };
                }
            }
            f *= 0.6;                                                         /* 放寬接受範圍再試 */
        }
        return null;
    }
    /* 帶小數點：把其中一個分數的分子分母同乘 0.5（分子分母都至少 3、至少有一個是奇數才會出現小數），值不變 */
    function decimalize(q, rand) {
        var order = rand() < 0.5 ? ['left', 'right'] : ['right', 'left'];
        for (var i = 0; i < 2; i++) {
            var f = q[order[i]], other = q[order[1 - i]];
            /* 改寫之後兩張卡的分母不能變成一樣（第 4 題起的規則） */
            if (f.n >= 3 && f.d >= 3 && (f.n % 2 !== 0 || f.d % 2 !== 0) && f.d / 2 !== other.d && trapOf(order[i] === 'left' ? { n: f.n / 2, d: f.d / 2 } : other, order[i] === 'left' ? other : { n: f.n / 2, d: f.d / 2 }) === q.trap) { q[order[i]] = { n: f.n / 2, d: f.d / 2 }; q.decimal = true; return q; }   /* 改寫之後陷阱的種類也不能變 */
        }
        return q;
    }
    /* 出題：回傳 { left, right, bigLeft, gap, kind, decimal }；bigLeft 指定大的在左邊（不給就隨機）；kind 指定題型（不給就依題號抽） */
    function makeQuestion(level, rand, bigLeft, kind) {
        rand = rand || Math.random;                     /* 沒有傳亂數函式就用 Math.random（測試時可以傳固定的亂數，結果才能重現） */
        var g = gapAt(level), cap = capFor(level, rand), want = trapFor(level, rand);
        if (!kind) kind = kit.pick(kindsAt(level).filter(function (k) { return KIND_TRAPS[k].indexOf(want) >= 0; }), rand);   /* 只從「做得出這種陷阱」的題型裡挑 */
        else if (KIND_TRAPS[kind].indexOf(want) < 0) want = kit.pick(KIND_TRAPS[kind], rand);
        var q = search(kind, g, cap, level, rand, bigLeft, want) || (kind !== 'rand' && search('rand', g, cap, level, rand, bigLeft, want));
        if (!q) {
            var fb = bigLeft === false ? { left: { n: 3, d: 7 }, right: { n: 5, d: 11 } } : { left: { n: 5, d: 11 }, right: { n: 3, d: 7 } };
            q = { left: fb.left, right: fb.right, bigLeft: bigLeft !== false, gap: Math.abs(val(fb.left) - val(fb.right)) / Math.max(val(fb.left), val(fb.right)), kind: 'rand', trap: trapOf(fb.left, fb.right) };
        }
        q.decimal = false;
        if (level >= DEC_FROM && rand() < DEC_P) decimalize(q, rand);
        return q;
    }
    /* 大的在哪一邊：同一邊不連續太多次 */
    function nextBigLeft(hist, rand) {
        rand = rand || Math.random;
        var n = hist.length;
        if (n >= SAME_SIDE) {
            var last = hist[n - 1], same = true;
            for (var i = 1; i <= SAME_SIDE; i++) if (hist[n - i] !== last) { same = false; break; }
            if (same) return !last;
        }
        return rand() < 0.5;
    }
    /* 答完要給的提醒：有題型的提醒就用題型的，沒有就說是哪一種直覺騙了你 */
    function hintOf(q) { return KIND_HINT[q.kind] || TRAP_HINT[q.trap] || ''; }
    /* 數字的寫法：整數直接寫，帶小數的寫一位 */
    function fmtNum(x) { return Math.round(x) === x ? String(x) : x.toFixed(1); }
    function fmtFrac(f) { return fmtNum(f.n) + '/' + fmtNum(f.d); }
    /* 卡片上數字的字級等級（依最長的那個數字的字數）：字越多越小，才放得進卡片 */
    function sizeClass(f) {
        var len = Math.max(fmtNum(f.n).length, fmtNum(f.d).length);
        return len <= 2 ? 'fracduel-frac--s2' : (len === 3 ? 'fracduel-frac--s3' : (len === 4 ? 'fracduel-frac--s4' : (len === 5 ? 'fracduel-frac--s5' : 'fracduel-frac--s6')));
    }
    /* 結算畫面的評語：依成績回傳一句話 */
    function rating(n) {
        if (n >= 40) return '分數大師！';
        if (n >= 25) return '高手！';
        if (n >= 12) return '不錯喔！';
        if (n >= 5) return '再接再厲！';
        return '多看幾次，數感會變好！';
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

    function card(f) {
        return h('div', { 'class': 'fracduel-frac ' + sizeClass(f) }, [
            h('div', { 'class': 'fracduel-n', text: fmtNum(f.n) }),
            h('div', { 'class': 'fracduel-bar' }),
            h('div', { 'class': 'fracduel-d', text: fmtNum(f.d) })
        ]);
    }

    /* setup(api)：每一關開始時呼叫一次，負責出題並把這一關的畫面建出來。api 是共用骨架給的工具：api.stage（這一關的畫面容器）、api.level（第幾關）、
       api.after（延遲執行，換關後自動作廢）、api.timer（倒數計時）、api.pass／api.fail（過關／失敗）。 */
    function setup(api, hist) {
        var stage = api.stage, level = api.level;       /* stage：這一關的畫面容器（要畫的東西都放進去）；level：現在是第幾關 */
        var bl = nextBigLeft(hist, api.rand);
        var q = makeQuestion(level, api.rand, bl);
        hist.push(q.bigLeft);
        api.info = q;                                   /* 把這一關的題目資料掛在 api.info，測試與 debug 用（玩家看不到） */
        console.log('[分數大對決] 第 ' + level + ' 題（' + q.kind + '，陷阱 ' + q.trap + (q.decimal ? '，帶小數' : '') + '）：' + fmtFrac(q.left) + ' 對 ' + fmtFrac(q.right) + '，較大在' + (q.bigLeft ? '左' : '右') + '，差距 ' + (q.gap * 100).toFixed(2) + '%（目標 ' + (gapAt(level) * 100).toFixed(2) + '%），限時 ' + timeMs(level) + ' ms');  /* 在瀏覽器主控台（按 F12）印出這一關的出題內容，方便除錯與驗證 */
        var cl = h('div', { 'class': 'fracduel-card' }, [card(q.left)]);
        var cr = h('div', { 'class': 'fracduel-card' }, [card(q.right)]);
        var row = h('div', { 'class': 'fracduel-row' }, [cl, cr]);
        var info = h('div', { 'class': 'fracduel-info' });
        stage.appendChild(row); stage.appendChild(info);  /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
        api.timer(timeMs(level), function () { judge(null); });  /* 開始倒數（畫面上方的時間條）：時間到就呼叫後面那個函式 */

        function reveal() {
            [[cl, q.left], [cr, q.right]].forEach(function (p) {  /* forEach：對陣列的每個元素各做一次 */
                var v = val(p[1]);
                p[0].appendChild(h('div', { 'class': 'fracduel-val', text: v.toFixed(4) }));
                p[0].appendChild(h('div', { 'class': 'fracduel-bargraph' }, [h('div', { 'class': 'fracduel-bargraph__fill', style: { width: Math.round(v / VAL_MAX * 1000) / 10 + '%' } })]));
            });
            info.textContent = fmtFrac(q.left) + ' ＝ ' + val(q.left).toFixed(4) + '　' + fmtFrac(q.right) + ' ＝ ' + val(q.right).toFixed(4) + (hintOf(q) ? '\n' + hintOf(q) : '');  /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
        }
        /* 判定玩家的答案：答對就過關（api.pass），答錯或超時就失敗（api.fail） */
        function judge(pickLeft) {
            if (api.over) return;
            var bigEl = q.bigLeft ? cl : cr;
            reveal();
            bigEl.classList.add('fracduel-card--big');  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
            if (pickLeft === q.bigLeft) {
                (pickLeft ? cl : cr).classList.add('fracduel-card--ok');
                api.pass({ delay: 900 });               /* api.pass({ delay })：宣告「過關」，delay 毫秒後進下一關（最後一關則進結算） */
            } else {
                if (pickLeft != null) (pickLeft ? cl : cr).classList.add('fracduel-card--bad');
                api.fail({ delay: 2600, lines: [        /* api.fail({ delay, lines })：宣告「失敗」，delay 毫秒後進結算畫面，lines 是結算要多寫的說明行 */
                    (pickLeft == null ? '時間到！' : '選錯了：') + fmtFrac(q.left) + ' 對 ' + fmtFrac(q.right),
                    fmtFrac(q.left) + ' ＝ ' + val(q.left).toFixed(4) + '，' + fmtFrac(q.right) + ' ＝ ' + val(q.right).toFixed(4),
                    '兩個分數只差 ' + (q.gap * 100).toFixed(4) + '%',
                    hintOf(q)
                ].filter(function (x) { return x; }) });
            }
        }
        kit.onTap(cl, function () { judge(true); });    /* kit.onTap(元素, 函式)：幫元素綁定「點一下」的動作（手機觸控與電腦滑鼠通用，反應比一般 click 快） */
        kit.onTap(cr, function () { judge(false); });
        /* 給測試／debug 用：api.solve 自動走出正解、api.wrong 故意走錯一步、api.state 回報目前狀態（瀏覽器自動測試會呼叫它們，玩家用不到）。 */
        api.solve = function () { judge(q.bigLeft); };
        api.wrong = function () { judge(!q.bigLeft); };
    }

    /* 遊戲登記資料：id 代號、name 選單上的名稱、rule 玩法說明（**包起來的是粗體重點）、mount 進場函式、score 成績規格、test 給單元測試用的內部函式。 */
    var G = {
        id: ID,
        name: '分數大對決',
        rule: '兩個分數卡，**點比較大的那一張**。作答時不會顯示小數，**要靠數感判斷**。小心：**分子一樣、分子分母各差 1、分母是倍數但分子故意差一點**這些陷阱題。後面還會有三位數、帶小數點的分數。答錯或來不及就結束，看你能連續答對幾題。越後面，兩個分數差得越少，**「看起來比較大」的那張也越常是錯的**！',
        mount: mount,
        score: SCORE,
        test: { gutNum: gutNum, gutGap: gutGap, trapOf: trapOf, trapFor: trapFor, obvious: obvious, hintOf: hintOf, TRAP_FROM: TRAP_FROM, TRAP_P: TRAP_P, KIND_TRAPS: KIND_TRAPS, TIME_S: TIME_S, kindsAt: kindsAt, fmtNum: fmtNum, fmtFrac: fmtFrac, sizeClass: sizeClass, KIND_FROM: KIND_FROM, KINDS: KINDS, BIG_FROM: BIG_FROM, BIG_P: BIG_P, CAP2: CAP2, CAP3: CAP3, DEC_FROM: DEC_FROM, DEC_P: DEC_P, VAL_CAP: VAL_CAP, DEN: DEN, gapAt: gapAt, timeMs: timeMs, denMax: denMax, val: val, makeQuestion: makeQuestion, nextBigLeft: nextBigLeft, rating: rating, RAMP_LEVELS: RAMP_LEVELS, GAP_START: GAP_START, GAP_END: GAP_END, VAL_MIN: VAL_MIN, VAL_MAX: VAL_MAX, MAX_LEVEL: MAX_LEVEL, SAME_SIDE: SAME_SIDE }
    };
    /* 把這款遊戲登記給選單（沒有這行，選單就看不到它） */
    Reaction.register(G);
})();
