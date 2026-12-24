/* ═══════════════════════════════════════════════════════════════════
   reaction_pearls.js — 秒反應・吸珍珠（企劃 370）
   樣式：css/games/reaction_pearls.css（這款專屬的 class 一律以「pearls-」開頭；共用元件在 css/reaction_common.css）
   一杯珍珠奶茶。上方寫「吸 N 顆珍珠」。**按住吸管開始吸，珍珠一顆一顆（常常兩三顆擠成一串，有時卡在半路抖一抖，有的快、有的很慢）沿著吸管往上衝，放手就停**。
   **剛好吸到 N 顆（珍珠衝到最上面、進到嘴裡的才算）就過關**；放手時多了或少了都失敗。每關只有「一次按住」，放手就是最後的答案。
   ───────────────────────────────────────────────────────────────────
   · 珍珠的時間表（makeLevel）：用「按住的時間 T（秒）」當時鐘——放手時 T 就停住。第 i 顆珍珠在 T ＝ arrive[i] 的時候衝到吸管最上面。
     珍珠分成「一串一串」：每串 1～CLUSTER_MAX 顆，串內相隔 GAP_IN 秒（又快又擠）、串與串之間相隔 GAP_SINGLE 秒（可以看出節奏）。
     **保證有解**：目標 N 剛好落在「一串的結尾」，而且第 N 顆和第 N+1 顆之間至少隔 MIN_WIN 秒——放手的窗口 [arrive[N−1], arrive[N]) 一定 ≥ MIN_WIN。
     N 顆之後再多排幾顆（EXTRA 顆），多了就失敗。
   · 判定（judgeRelease）：放手時的 T → 吸到的顆數 count ＝ arrive[i] ≤ T 的珍珠數；count＝N 過關，count < N「吸少了」，count > N「吸多了」。
     一直按到珍珠全部衝完（還是不放手）→ 自動判定（一定多了）。限時內沒按 → 失敗。
   · 難度（線性，到 RAMP_LEVELS 關到頂）：目標顆數 5 → 25、成串的機率 0.2 → 0.8、最大一串的顆數 2 → 4、
     單顆之間的間隔 0.42 → 0.20 秒、放手窗口 0.45 → 0.14 秒。
   · 揭曉：吸管裡還沒到嘴裡的珍珠停在原地；嘴裡的珍珠排成一排、依序編號，寫出「吸了 11 顆」，第 N 顆標綠色、多出來的標紅色。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    /* 新手導讀：整個檔案包在 (function () { ... })(); 裡（叫「立即執行函式」），裡面的變數都是這個檔案私有的，不會跟別的遊戲檔案的同名變數打架。
       檔案由上往下大致分成：① 參數區（標題寫著可以自己調整的參數：難度、秒數、文字大多在這）；② 純函式（只做計算、不碰畫面：出題、判斷對錯，單元測試直接測它們）；③ 畫面（mount 是進場、setup 是每一關開始時呼叫，負責把畫面建出來並處理點擊）。
       最後的 Reaction.register(G) 把這款遊戲「登記」給選單（沒有這行，選單就看不到它）。'use strict' 是嚴格模式：打錯變數名稱會直接報錯，而不是默默建立新變數。
       這款遊戲的代號是 'pearls'：選單、成績、存檔都靠它；樣式在 css/games/reaction_pearls.css，裡面的 class 名稱一律以 pearls- 開頭。 */
    'use strict';

    var ID = 'pearls';                                  /* 這款遊戲的代號：選單、成績、存檔、CSS class 前綴都用它 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 90 };  /* 成績規格：better（max＝越大越好、min＝越小越好）、decimals 小數位數、format 顯示格式、label 名稱、min／max 合理範圍（超出範圍的成績不會送排行榜） */
    var h = UI.h, kit = Reaction.kit;                   /* h：建立網頁元素的小工具；kit：闖關遊戲共用的工具箱 */

    /* ═══ 可以自己調的參數 ═══ */
    var RAMP_LEVELS = 30;                       /* 幾關之後難度到頂 */
    var TARGET = [5, 25];                       /* 要吸幾顆：第 1 關 → 到頂（四捨五入） */
    var P_CLUSTER = [0.45, 0.85];               /* 一串是「兩顆以上」的機率：第 1 關 → 到頂（V1.68 提高同時兩三顆的比例） */
    var CLUSTER_MAX = [3, 4];                   /* 一串最多幾顆 */
    var GAP_SINGLE = [0.42, 0.20];              /* 串與串（單顆）之間的間隔（秒）：第 1 關 → 到頂 */
    var GAP_IN = [0.10, 0.06];                  /* 同一串裡面兩顆之間的間隔（秒）：第 1 關 → 到頂 */
    var MIN_WIN = [0.45, 0.14];                 /* 第 N 顆和第 N+1 顆之間至少隔多久（放手的窗口，秒）：第 1 關 → 到頂 */
    var EXTRA = [4, 8];                         /* 第 N 顆之後再排幾顆（隨機） */
    var FIRST_AT = [0.5, 0.8];                  /* 第一顆衝到最上面的時間（按住後幾秒） */
    var GAP_JITTER = [0.6, 2.0];                /* 串與串之間的間隔抖動（倍率）：距離忽遠忽近 */
    var GAP_IN_JITTER = [0.85, 1.2];            /* 串內間隔抖動（倍率） */
    var P_SLOW = 0.25, SLOW_MULT = [2.2, 3.2];  /* 一串「故意很慢」的機率、花的時間是一般的幾倍 */
    var P_FAST = 0.2, FAST_MULT = 0.7;          /* 一串特別快的機率、花的時間是一般的幾倍 */
    var P_STUCK = [0.25, 0.45];                 /* 兩顆以上的串「上升到一半擠住」的機率：第 1 關 → 到頂 */
    var STUCK_S = [0.45, 0.9];                  /* 卡住幾秒 */
    var STUCK_AT = 0.5;                         /* 卡在吸管的哪個高度（0＝底、1＝嘴） */
    var TRAVEL_S = 0.28;                        /* 一顆珍珠從吸管底衝到最上面要多久（秒，看得到的移動） */
    var PRESS_LIMIT_S = 14;                     /* 限時：多久沒按住就失敗 */
    var END_GRACE = 0.25;                       /* 珍珠全部衝完之後再等多久（還沒放手就自動判定） */
    var MAX_LEVEL = 90;                             /* 最後一關：過了第 90 關就算全破（也是成績的上限） */

    /* ═══ 純函式（也給 Node 測試用）═══ */
    function ramp(level, pair) { return kit.ramp(level, pair[0], pair[1], RAMP_LEVELS); }  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */
    function targetFor(level) { return Math.round(ramp(level, TARGET)); }  /* Math.round：四捨五入成整數 */
    function pClusterFor(level) { return Math.round(ramp(level, P_CLUSTER) * 1000) / 1000; }
    function clusterMaxFor(level) { return Math.round(ramp(level, CLUSTER_MAX)); }
    function gapSingleFor(level) { return Math.round(ramp(level, GAP_SINGLE) * 1000) / 1000; }
    function gapInFor(level) { return Math.round(ramp(level, GAP_IN) * 1000) / 1000; }
    function minWinFor(level) { return Math.round(ramp(level, MIN_WIN) * 1000) / 1000; }
    /* 把 total 顆分成一串一串：每串 1 顆（機率 1 − pCluster）或 2～maxSize 顆；最後一串剛好補滿 total */
    function splitClusters(total, pCluster, maxSize, rand) {
        var out = [], left = total;
        while (left > 0) {
            var sz = (maxSize >= 2 && rand() < pCluster) ? kit.randInt(2, maxSize, rand) : 1;  /* kit.randInt(最小, 最大, rand)：隨機整數（含最小與最大） */
            sz = Math.min(sz, left); out.push(sz); left -= sz;
        }
        return out;
    }
    /* 出一關：{
         level, n（目標顆數）, total（珍珠總數）, clusters（每串幾顆，前 n 顆剛好湊滿）, arrive（每顆衝到最上面的時間，秒，遞增）,
         winStart／winEnd（放手剛好吸到 n 顆的窗口 [arrive[n−1], arrive[n]) ）, minWin } */
    function makeLevel(level, rand) {
        rand = rand || Math.random;                     /* 沒有傳亂數函式就用 Math.random（測試時可以傳固定的亂數，結果才能重現） */
        var n = targetFor(level), pc = pClusterFor(level), cm = clusterMaxFor(level), gs = gapSingleFor(level), gi = gapInFor(level), mw = minWinFor(level);
        var extra = kit.randInt(EXTRA[0], EXTRA[1], rand);
        var c1 = splitClusters(n, pc, cm, rand), c2 = splitClusters(extra, pc, cm, rand), clusters = c1.concat(c2), arrive = [], t = kit.randFloat(FIRST_AT[0], FIRST_AT[1], rand), idx = 0, total = n + extra;  /* kit.randFloat(最小, 最大, rand)：隨機小數 */
        var dur = [], stuck = [], prevStart = 0, travel = TRAVEL_S, pStuck = ramp(level, P_STUCK);
        for (var ci = 0; ci < clusters.length; ci++) {
            /* 這一串的速度與會不會卡住；第一串、第 N 顆之後那一串維持前面的速度，放手的空檔才不會忽然變很長 */
            var keep = idx === 0 || idx === n, stop = 0;
            if (!keep) {
                var u = rand();
                travel = u < P_SLOW ? TRAVEL_S * kit.randFloat(SLOW_MULT[0], SLOW_MULT[1], rand) : (u < P_SLOW + P_FAST ? TRAVEL_S * FAST_MULT : TRAVEL_S);
                if (clusters[ci] >= 2 && rand() < pStuck) stop = kit.randFloat(STUCK_S[0], STUCK_S[1], rand);
            }
            for (var k = 0; k < clusters[ci]; k++) {
                if (idx > 0) {
                    var within = k > 0;
                    if (within) t += gi * kit.randFloat(GAP_IN_JITTER[0], GAP_IN_JITTER[1], rand);
                    else if (idx === n) t += mw * kit.randFloat(1, 1.5, rand);
                    else {
                        t += gs * kit.randFloat(GAP_JITTER[0], GAP_JITTER[1], rand);
                        t = Math.max(t, prevStart + gi + travel + stop);     /* 慢的、卡住的：要比前一顆晚出發，才不會互相穿過 */
                    }
                }
                arrive.push(Math.round(t * 10000) / 10000); dur.push(travel + stop); stuck.push(stop);
                prevStart = t - travel - stop; idx++;
            }
        }
        return { level: level, n: n, total: total, clusters: clusters, arrive: arrive, dur: dur, stuck: stuck, winStart: arrive[n - 1], winEnd: arrive[n], minWin: mw };
    }
    /* 按住 T 秒時，已經衝到最上面（進到嘴裡）的珍珠數 */
    function countAt(q, T) { var c = 0; for (var i = 0; i < q.arrive.length; i++) if (q.arrive[i] <= T + 1e-9) c++; return c; }
    /* 第 i 顆珍珠在按住 T 秒時的位置：0＝還在杯子裡（沒進吸管）、0～1＝在吸管裡往上衝、1＝已經到最上面 */
    /* 第 i 顆在時間 T 的高度（0＝杯底、1＝嘴）；卡住的珍珠走到一半會停住一段時間 */
    function pearlPos(q, i, T) {
        var dur = q.dur ? q.dur[i] : TRAVEL_S, st = q.stuck ? q.stuck[i] : 0, travel = dur - st;
        var u = T - (q.arrive[i] - dur), half = travel * STUCK_AT;
        if (st && u > half) u = u < half + st ? half : u - st;
        return Math.max(0, Math.min(1, u / travel));
    }
    /* 這一刻第 i 顆是不是正卡著 */
    function isStuck(q, i, T) {
        if (!q.stuck || !q.stuck[i]) return false;
        var u = T - (q.arrive[i] - q.dur[i]), half = (q.dur[i] - q.stuck[i]) * STUCK_AT;
        return u > half && u < half + q.stuck[i];
    }
    /* 放手判定：回傳 { count, result: 'ok'｜'few'｜'many', diff（count − n） } */
    function judgeRelease(q, T) {
        var c = countAt(q, T);
        return { count: c, result: c === q.n ? 'ok' : (c < q.n ? 'few' : 'many'), diff: c - q.n };
    }
    function whyText(r, q) {
        if (r.result === 'ok') return '剛剛好 ' + q.n + ' 顆！';
        if (r.result === 'few') return '吸了 ' + r.count + ' 顆，要 ' + q.n + ' 顆——少了 ' + (-r.diff) + ' 顆';
        return '吸了 ' + r.count + ' 顆，要 ' + q.n + ' 顆——多了 ' + r.diff + ' 顆';
    }
    /* 結算畫面的評語：依成績回傳一句話 */
    function rating(n) {
        if (n >= 15) return '珍珠達人！';
        if (n >= 9) return '數得很準！';
        if (n >= 5) return '不錯喔！';
        if (n >= 2) return '再接再厲！';
        return '邊吸邊數！';
    }

    /* mount：選單按下這款遊戲時會呼叫它。把「闖關」的流程（第幾關、過關、失敗、結算、最佳紀錄）交給共用骨架 kit.run，我們只提供 setup（每一關怎麼畫）、rating（評語）等小零件。 */
    function mount(root, ctx) {
        kit.run(root, ctx, {
            id: ID, G: G, maxLevel: MAX_LEVEL, goodAt: 5, stageClass: 'pearls-stage',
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
        var q = makeLevel(level, api.rand);
        api.info = q;                                   /* 把這一關的題目資料掛在 api.info，測試與 debug 用（玩家看不到） */
        console.log('[吸珍珠] 第 ' + level + ' 關：吸 ' + q.n + ' 顆（共 ' + q.total + ' 顆，分成 ' + q.clusters.join('、') + '）；放手窗口 ' + q.winStart.toFixed(3) + '～' + q.winEnd.toFixed(3) + ' 秒（' + (q.winEnd - q.winStart).toFixed(3) + ' 秒）');  /* 在瀏覽器主控台（按 F12）印出這一關的出題內容，方便除錯與驗證 */

        var W = stage.clientWidth || 472, H = stage.clientHeight || 640;
        var field = h('div', { 'class': 'pearls-field' });
        stage.appendChild(field);                       /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
        var goal = h('div', { 'class': 'pearls-goal' });
        goal.appendChild(h('span', { 'class': 'pearls-goal__t', text: '吸 ' })); goal.appendChild(h('span', { 'class': 'pearls-goal__n', text: String(q.n) })); goal.appendChild(h('span', { 'class': 'pearls-goal__t', text: ' 顆珍珠' }));
        field.appendChild(goal);
        var cx = Math.round(W / 2), strawTop = 118, cupTop = Math.round(H * 0.5), strawBot = cupTop + 36, L = strawBot - strawTop, SW = 46, PD = 30;
        /* 嘴（吸管上端）：珍珠衝到這裡就進嘴裡 */
        var mouth = h('div', { 'class': 'pearls-mouth' }); mouth.style.cssText = 'left:' + (cx - 54) + 'px;top:' + (strawTop - 56) + 'px;'; field.appendChild(mouth);
        /* 杯子：透明的杯身、奶茶、杯底一堆珍珠（裝飾） */
        var cup = h('div', { 'class': 'pearls-cup' }); cup.style.cssText = 'left:' + (cx - 118) + 'px;top:' + cupTop + 'px;width:236px;height:' + Math.round(H * 0.24) + 'px;'; field.appendChild(cup);
        var tea = h('div', { 'class': 'pearls-tea' }); cup.appendChild(tea);
        for (var d = 0; d < 26; d++) { var dp = h('div', { 'class': 'pearls-deco' }); dp.style.cssText = 'left:' + Math.round(10 + api.rand() * 196) + 'px;bottom:' + Math.round(4 + api.rand() * 38) + 'px;'; cup.appendChild(dp); }
        /* 吸管：從杯子裡一直伸到嘴 */
        var straw = h('div', { 'class': 'pearls-straw' }); straw.style.cssText = 'left:' + (cx - SW / 2) + 'px;top:' + strawTop + 'px;width:' + SW + 'px;height:' + L + 'px;'; field.appendChild(straw);
        var pearls = q.arrive.map(function (a, i) { var p = h('div', { 'class': 'pearls-pearl' }); p.style.cssText = 'left:' + (cx - PD / 2) + 'px;width:' + PD + 'px;height:' + PD + 'px;display:none;'; field.appendChild(p); return p; });  /* map：把陣列的每個元素轉換成別的東西，回傳新陣列 */
        var infoTop = cupTop + Math.round(H * 0.24) + 8, info = h('div', { 'class': 'qz-note pearls-info', text: level === 1 ? '按住吸，數珍珠，剛好就放手！' : '按住吸、邊吸邊數、剛好就放手' }); info.style.top = infoTop + 'px'; field.appendChild(info);
        var row = h('div', { 'class': 'pearls-row' }); row.style.cssText = 'display:none;top:' + (cupTop + 46) + 'px;'; field.appendChild(row);
        var holdEl = h('div', { 'class': 'pearls-hold', text: '按住 吸' }); field.appendChild(holdEl);
        if (level === 1 && kit.once('pearls.hint')) kit.hintOn(stage, holdEl, { mode: 'hold', delay: 700, text: '按住吸，剛好就放手' });  /* 操作提示（手指圖示指出該點哪裡）：玩家第一次按下就消失 */

        var phase = 'wait', tDown = 0, T = 0, ticked = 0, ctl = null, held = false;
        /* 畫：每顆珍珠的位置（吸管裡的才顯示；已經到嘴裡的和還在杯子裡的不顯示） */
        function paint(t) {
            var prev = 1, gapF = PD * 0.95 / (L - PD);
            for (var i = 0; i < pearls.length; i++) {
                var f = pearlPos(q, i, t), el = pearls[i];
                if (prev < 1) f = Math.max(0, Math.min(f, prev - gapF));      /* 前面的卡住了，後面的要排在它下面 */
                prev = f;
                var dx = 0, dy = 0;
                if (isStuck(q, i, t)) { dx = (i % 2 ? 1 : -1) * 8; dy = Math.round(Math.sin(t * 85 + i * 2) * 6); }   /* 擠在一起：左右錯開、上下抖動 */
                if (f > 0 && f < 1) { el.style.display = 'block'; el.style.left = (cx - PD / 2 + dx) + 'px'; el.style.top = Math.round(strawBot - PD - (L - PD) * f + dy) + 'px'; } else el.style.display = 'none';
            }
        }
        paint(0);
        /* 開始吸：從按下去的那一刻起算「按住時間」T；每一格影格重畫珍珠、數到新的一顆就「咕嚕」一聲 */
        function begin() {
            phase = 'suck'; tDown = performance.now(); holdEl.classList.add('pearls-hold--down'); mouth.classList.add('pearls-mouth--suck'); straw.classList.add('pearls-straw--suck'); api.stopTimer();  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
            api.my.loop(function (now) {                /* my.loop(函式)：每個畫面更新（約每秒 60 次）就執行一次函式；函式回傳 false 就停止 */
                if (phase !== 'suck' || !stage.isConnected) return false;
                T = (now - tDown) / 1000; paint(T);
                var c = countAt(q, T); while (ticked < c) { ticked++; Sfx.play('tick'); }  /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
                if (T > q.arrive[q.total - 1] + END_GRACE) release('auto');
            });
            /* 保底：rAF 被暫停時，珍珠全部衝完的時間一到也要自動判定 */
            api.after(Math.round((q.arrive[q.total - 1] + END_GRACE) * 1000) + 300, function () { if (phase === 'suck') release('auto'); });  /* api.after(毫秒, 函式)：過幾毫秒再執行；這一關結束後會自動作廢（不會跑到下一關去） */
        }
        ctl = kit.hold(holdEl, {
            enabled: function () { return phase === 'wait'; },
            down: begin,
            up: function () { if (phase === 'suck') release('up'); }
        });
        api.my.onDispose(function () { ctl.destroy(); });
        api.timer(PRESS_LIMIT_S * 1000, function () { if (phase === 'wait') { phase = 'end'; info.textContent = '一直沒有吸！時間到了'; info.classList.add('pearls-info--bad'); kit.flash(stage, false, api.my); api.fail({ delay: 2800, lines: ['一直沒有按住吸管', '目標是吸 ' + q.n + ' 顆珍珠'] }); } });  /* 開始倒數（畫面上方的時間條）：時間到就呼叫後面那個函式 */

        /* 放手（或珍珠全部衝完）：用「放手那一刻的按住時間」判定 */
        function release(reason) {
            if (phase !== 'suck') return;
            T = (performance.now() - tDown) / 1000; if (reason === 'auto') T = q.arrive[q.total - 1] + END_GRACE;  /* performance.now()：高精度的時間（毫秒），計時用 */
            phase = 'end'; paint(T);
            holdEl.classList.remove('pearls-hold--down'); mouth.classList.remove('pearls-mouth--suck'); straw.classList.remove('pearls-straw--suck');
            var r = judgeRelease(q, T), why = whyText(r, q);
            info.textContent = why;                     /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
            showRow(r);
            if (r.result === 'ok') { info.classList.add('pearls-info--ok'); kit.flash(stage, true, api.my); api.pass({ delay: 2000 }); return; }  /* kit.flash(舞台, 對或錯, 計時器)：畫面閃一下綠光（答對）或紅光（答錯） */
            info.classList.add('pearls-info--bad'); kit.flash(stage, false, api.my);
            api.fail({ delay: 4000, lines: [why, '放手的窗口是按住 ' + q.winStart.toFixed(4) + '～' + q.winEnd.toFixed(4) + ' 秒之間（共 ' + (q.winEnd - q.winStart).toFixed(4) + ' 秒）', '你按住了 ' + T.toFixed(4) + ' 秒'] });  /* api.fail({ delay, lines })：宣告「失敗」，delay 毫秒後進結算畫面，lines 是結算要多寫的說明行 */
        }
        /* 揭曉：嘴裡的珍珠排成一排、依序編號；第 N 顆標綠色、多出來的標紅色 */
        function showRow(r) {
            row.innerHTML = ''; row.style.display = 'flex';  /* innerHTML = ''：把元素裡面的東西全部清掉 */
            var cols = Math.min(r.count, 13), size = Math.max(22, Math.min(40, Math.floor((W - 24) / Math.max(cols, 1)) - 4));  /* Math.floor：無條件捨去成整數 */
            for (var i = 0; i < r.count; i++) { var b = h('div', { 'class': 'pearls-rowp' + (i < q.n ? (i === q.n - 1 ? ' pearls-rowp--n' : '') : ' pearls-rowp--extra'), text: String(i + 1) }); b.style.cssText = 'width:' + size + 'px;height:' + size + 'px;line-height:' + size + 'px;font-size:' + Math.round(size * 0.55) + 'px;'; row.appendChild(b); }
            if (!r.count) row.appendChild(h('div', { 'class': 'pearls-rowp--none', text: '嘴裡一顆都沒有' }));
        }
        /* 驗證用：按住、在窗口中間放手（solve）／在窗口之後放手（wrong）；只排一次 */
        var armed = false;
        /* 給測試／debug 用：api.solve 自動走出正解、api.wrong 故意走錯一步、api.state 回報目前狀態（瀏覽器自動測試會呼叫它們，玩家用不到）。 */
        api.solve = function () { if (armed || phase !== 'wait') return; armed = true; ctl && holdSim((q.winStart + q.winEnd) / 2); };
        api.wrong = function () { if (armed || phase !== 'wait') return; armed = true; ctl && holdSim(q.winEnd + 0.03); };
        function holdSim(Tstar) { begin(); api.after(Math.round(Tstar * 1000), function () { release('up'); }); }
    }

    /* 遊戲登記資料：id 代號、name 選單上的名稱、rule 玩法說明（**包起來的是粗體重點）、mount 進場函式、score 成績規格、test 給單元測試用的內部函式。 */
    var G = {
        id: ID,
        name: '吸珍珠',
        rule: '一杯珍珠奶茶，上面寫著要吸 N 顆珍珠。**按住吸管開始吸**，珍珠一顆一顆（常常兩三顆擠成一串，有時卡在半路抖一抖，有的快、有的很慢）沿著吸管往上衝，**放手就停**。**剛好吸到 N 顆（衝到最上面、進到嘴裡的才算）就過關**，多了少了都失敗；每關只有一次按住，放手就是答案。越後面，要吸的顆數越多（5 → 25）、珍珠成串的越多、衝得越快、放手的空檔越短！',
        mount: mount,
        score: SCORE,
        /* test：把內部函式與參數交給單元測試（test/reaction/ 底下的 t_*.js）使用，遊戲本身不會用到。 */
        test: {
            targetFor: targetFor, pClusterFor: pClusterFor, clusterMaxFor: clusterMaxFor, gapSingleFor: gapSingleFor, gapInFor: gapInFor, minWinFor: minWinFor, splitClusters: splitClusters, makeLevel: makeLevel, isStuck: isStuck, GAP_IN_JITTER: GAP_IN_JITTER, P_STUCK: P_STUCK, STUCK_S: STUCK_S, countAt: countAt, pearlPos: pearlPos, judgeRelease: judgeRelease, whyText: whyText, rating: rating,
            RAMP_LEVELS: RAMP_LEVELS, TARGET: TARGET, P_CLUSTER: P_CLUSTER, CLUSTER_MAX: CLUSTER_MAX, GAP_SINGLE: GAP_SINGLE, GAP_IN: GAP_IN, MIN_WIN: MIN_WIN, EXTRA: EXTRA, FIRST_AT: FIRST_AT, GAP_JITTER: GAP_JITTER, TRAVEL_S: TRAVEL_S, PRESS_LIMIT_S: PRESS_LIMIT_S, END_GRACE: END_GRACE, MAX_LEVEL: MAX_LEVEL
        }
    };
    /* 把這款遊戲登記給選單（沒有這行，選單就看不到它） */
    Reaction.register(G);
})();
