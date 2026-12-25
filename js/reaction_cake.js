/* ═══════════════════════════════════════════════════════════════════
   reaction_cake.js — 秒反應・分蛋糕
   樣式：css/games/reaction_cake.css（這款專屬的 class 一律以「cake-」開頭；共用元件在 css/reaction_common.css）
   圓形蛋糕要平分給幾個人。蛋糕上已經有切線了，用手指「拖曳」每一條切線的位置，讓每一塊都一樣大；
   調好按「切下去」。關卡挑戰：一關比一關分給更多人。
   ───────────────────────────────────────────────────────────────────
   · 第 1 關分 3 個人，人數線性變多，第 RAMP_LEVELS 關起分 12 人（參數 PEOPLE）。蛋糕上有 n 條切線：橘色那一條是固定的（第一刀），
     其他 n−1 條是藍色的，起點是「平均分好的位置」加上一個隨機偏移（偏移最多是一塊角度的 JITTER 倍），
     而且一定不會一開始就已經過關。
   · 拖曳：手指按在蛋糕上，抓住「角度最接近手指」的那條藍線，之後這條線就一直指向手指的方向（繞著圓心轉），
     放手就停在那裡。圓周上 12 個小點是輔助刻度（透明度 100% → 0%，第 1 → AID_FADE_LEVELS 關線性，之後完全沒有）。
   · 角度從 12 點鐘方向起、順時針算（0°～360°）。把 n 條切線依角度排序，相鄰兩條的夾角就是各塊的圓心角
     （面積比例＝角度比例）。
   · 過關標準：**最大塊與最小塊的面積差，要小於平均面積的 PASS_RATIO（15%）**。
     例：切成 5 塊，平均每塊 20%，標準就是 20% 的 15% ＝ 3%（總面積），最大塊 − 最小塊 ≤ 3% 才過關。
   · 一次失敗就結束（玩家意見：取消原本的三次機會）：沒過關直接結算；成績＝通過的關數（越多越好）；
     失敗後可以從「失敗關卡 − 5」繼續。
   · 結算：蛋糕切塊往外散開，每塊標出占整個蛋糕的 %，最大塊、最小塊用顏色標示，並寫出差距與標準。
   ═══════════════════════════════════════════════════════════════════ */

/* （檔案結構說明見 js/reaction_sticks.js 開頭的「新手導讀」） */
(function () {
    'use strict';

    var ID = 'cake';

    /* 世界排行榜的成績規格（欄位說明見 js/leaderboard.js 開頭）；資料庫 MF_games 裡 cake 那一列要一致
       （node test/leaderboard/gen_games_sql.cjs 會從這裡產生 insert，test/reaction/t_leaderboard.js 會檢查兩邊是否一致）。 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 200 };
    var h = UI.h;
    var kit = Reaction.kit;

    /* 設定集中在這一區 */
    /* ═══ 可以自己調的參數 ═══ */
    var RAMP_LEVELS = 30;                       /* 第幾關起難度到頂（之後維持最難）*/
    var PEOPLE = [3, 12];                       /* 分給幾個人（四捨五入成整數）：第 1 關 → 到頂 */
    /* 過關標準：最大塊與最小塊的面積差 ≤ 平均面積 × 15% */
    var PASS_RATIO = 0.15;                      /* 最大塊 − 最小塊 ≤ 平均面積 × 這個比例 才過關 */
    var JITTER = 0.4;                           /* 起始偏移：最多是一塊角度的幾倍 */
    var AID_FADE_LEVELS = 4;                    /* 輔助刻度在第幾關完全消失 */
    var PICK_MAX_DEG = 40;                      /* 抓線時，手指方向離最近的藍線超過這麼多度就不抓（避免誤觸）*/
    var DEAD_PX = 28;                           /* 離圓心太近的點不理 */
    /* 蛋糕半徑、畫布大小（SVG 的 viewBox 是 460×460）與圓心 C */
    var R_CAKE = 190, VB = 460, C = VB / 2;
    var TIME_S = 90;                                /* 每一關的時間限制（秒，V1.58.0，給得很寬裕）：時間到就用藍線目前的位置「切下去」 */
    var NEXT_MS = 3000;                             /* 答完一題後停多久才出下一題（毫秒，3000 毫秒＝3 秒） */

    function fmtBest(v) { return v == null ? '' : '最佳 ' + v + ' 關'; }

    /* ═══ 純函式（也給 Node 測試用）═══ */
    /* 這一關分給幾個人 */
    function nFor(level) { return Math.round(kit.ramp(level, PEOPLE[0], PEOPLE[1], RAMP_LEVELS)); }
    /* 輔助刻度的透明度：第 1 關 100%，到第 AID_FADE_LEVELS 關變成 0（線性） */
    function aidOpacity(level) { return kit.clamp(1 - (level - 1) / (AID_FADE_LEVELS - 1), 0, 1); }  /* kit.clamp(值, 最小, 最大)：把數值限制在範圍內（太小就取最小、太大就取最大） */
    /* 把任何角度整理到 0～360 之間 */
    function norm360(a) { return ((a % 360) + 360) % 360; }
    /* 把螢幕座標 (dx, dy) 轉成「12 點鐘起、順時針」的角度（螢幕 y 軸往下，所以用 −dy） */
    /* 螢幕座標 (dx, dy)（y 往下）→ 12 點鐘起、順時針的角度 */
    function angleOf(dx, dy) { return norm360(Math.atan2(dx, -dy) * 180 / Math.PI); }
    /* 各塊的圓心角：先把所有刀線的角度排序，相鄰兩條的夾角就是每一塊；最後一塊要繞回 360 度 */
    /* 各塊的圓心角（度）：cuts 是所有刀線的角度（含第一刀），回傳排序後相鄰的夾角 */
    function sliceAngles(cuts) {
        var s = cuts.map(norm360).sort(function (a, b) { return a - b; }), out = [];  /* sort：排序；比較函式回傳負數代表 a 排前面、回傳正數代表 b 排前面 */
        for (var i = 0; i < s.length; i++) out.push(i + 1 < s.length ? s[i + 1] - s[i] : s[0] + 360 - s[i]);
        return out;
    }
    /* 最大塊與最小塊的差，占「平均一塊」的比例（0.15＝15%） */
    /* 最大塊與最小塊的差，占「平均一塊」的比例（0.15＝15%）*/
    function spreadRatio(angles) {
        var mx = Math.max.apply(null, angles), mn = Math.min.apply(null, angles), avg = 360 / angles.length;
        return (mx - mn) / avg;
    }
    /* 是否過關；+1e-9 是避免小數誤差的安全墊 */
    function passes(angles) { return spreadRatio(angles) <= PASS_RATIO + 1e-9; }
    /* 過關標準換算成「占整個蛋糕的 %」：例如 5 塊 → 100/5 × 0.15 = 3% */
    /* 過關標準：最大塊 − 最小塊 最多是整個蛋糕的幾 %（例如 5 塊 → 3%）*/
    function tolerancePct(n) { return 100 / n * PASS_RATIO; }
    /* 找出角度最接近 target 的那條線（環狀距離：359 度與 1 度只差 2 度），超過 maxDeg 就不抓，避免誤觸 */
    /* 把角度最接近 target 的那一個編號找出來（環狀距離），只在 idxs 裡找；超過 maxDeg 回傳 −1 */
    function nearestIndex(angles, idxs, target, maxDeg) {
        var best = -1, bd = 1e9;
        idxs.forEach(function (i) { var d = Math.abs(((angles[i] - target + 540) % 360) - 180); if (d < bd) { bd = d; best = i; } });  /* forEach：對陣列的每個元素各做一次 */
        return bd <= maxDeg ? best : -1;
    }
    /* 起始切線：第一刀隨機，其他 n−1 條＝平均位置加隨機偏移；保證一開始不會已經過關 */
    /* 起始切線：第一刀隨機；其他 n−1 條＝平均分好的位置＋隨機偏移；起始一定不會已經過關（至少是標準的 2 倍以上）*/
    function makeStart(level, rand) {
        rand = rand || Math.random;
        var n = nFor(level), step = 360 / n;
        for (var tries = 0; tries < 400; tries++) {
            var first = rand() * 360, lines = [];
            for (var i = 1; i < n; i++) lines.push(norm360(first + i * step + kit.randFloat(-JITTER, JITTER, rand) * step));  /* kit.randFloat(最小, 最大, rand)：隨機小數 */
            if (spreadRatio(sliceAngles([first].concat(lines))) >= PASS_RATIO * 2) return { n: n, first: first, lines: lines };
        }
        return { n: n, first: 0, lines: Array.apply(null, Array(n - 1)).map(function (_, i) { return norm360((i + 1) * step + (i % 2 ? 1 : -1) * 0.35 * step); }) };  /* Array.apply(null, Array(n)).map(...)：建立「0 到 n−1 的編號陣列」的常見寫法 */
    }
    /* 依通過關數給評語 */
    function rating(level) {
        if (level >= 10) return '神級刀工！';
        if (level >= 6) return '刀工很準！';
        if (level >= 3) return '切得不錯！';
        return '再試一次，會更準！';
    }

    /* 畫一塊扇形（圓餅的一片）的 SVG path：從圓心 M，畫直線 L 到起點，再用圓弧 A 畫到終點，最後 Z 封閉 */
    function sectorPath(a0, a1, r) {
        function pt(a) { var t = a * Math.PI / 180; return (C + r * Math.sin(t)).toFixed(2) + ' ' + (C - r * Math.cos(t)).toFixed(2); }
        var large = (a1 - a0) > 180 ? 1 : 0;
        return 'M' + C + ' ' + C + ' L' + pt(a0) + ' A' + r + ' ' + r + ' 0 ' + large + ' 1 ' + pt(a1) + ' Z';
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

            /* level 關卡；cleared 已過幾關；state 目前階段（play 調整中/reveal 已揭曉） */
            var level = startAt || 1, cleared = level - 1, newRec = false, state = 'idle', cd = null;     /* cd：這一關的倒數（kit.countdown 的回傳物件） */
            /* st 這關的起始資料；first 固定的第一刀角度；lines 其他藍線的角度；drag 正被拖曳的是第幾條（−1＝沒有）；lineEls／handleEls 對應的 SVG 元素 */
            var st = null, first = 0, lines = [], drag = -1, lineEls = [], handleEls = [];
            /* 最上方的資訊區（「第 N 關」＋分給幾個人＋時間倒數橫條＋說明文字，V1.58.0 統一，見 kit.top）；一開始就排好（含兩行說明文字的高度），之後量畫面才準 */
            var T = kit.top(root, { tip: ' ', tipLines: 2 });
            T.tip.classList.add('cake-banner');         /* 結算時的算式（4 位小數）很長，分成兩行：.cake-banner 讓字串裡的換行符號真的換行 */
            var field = h('div', { 'class': 'cake-field' });
            var cutBtn = h('button', { 'class': 'btn btn--go btn--sm cake-cut', text: '切下去' });
            var acts = h('div', { 'class': 'cake-acts' }, [cutBtn]);
            [field, acts].forEach(function (x) { root.appendChild(x); });  /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
            function meta() { ctx.setMeta(kit.meta(['已過 ' + cleared + ' 關'])); }
            /* SVG 蛋糕畫布：圖層由下到上依序是蛋糕、輔助點、刀線、切開後的扇形 */
            var svg = kit.svg('svg', { 'class': 'cake-svg', viewBox: '0 0 ' + VB + ' ' + VB }, field);  /* kit.svg(標籤, 屬性, 父元素)：建立 SVG 向量圖形元素（形狀、線條…），畫圖用，放大縮小不會糊 */
            var gCake = kit.svg('g', {}, svg);
            var gAid = kit.svg('g', {}, svg), gCuts = kit.svg('g', {}, svg), gOut = kit.svg('g', {}, svg);
            var melon = kit.svg('circle', { 'class': 'cake-cake', cx: C, cy: C, r: R_CAKE }, gCake), skinFill = null;
            kit.svg('circle', { 'class': 'cake-icing', cx: C, cy: C, r: R_CAKE - 16 }, gCake);
            /* 12 個輔助小點（每 30 度一個），幫助玩家判斷角度，隨關卡淡出 */
            for (var i = 0; i < 12; i++) {
                var a = i * 30 * Math.PI / 180;
                kit.svg('circle', { 'class': 'cake-aid', cx: C + (R_CAKE + 4) * Math.sin(a), cy: C - (R_CAKE + 4) * Math.cos(a), r: 4.5 }, gAid);
            }
            kit.svg('circle', { 'class': 'cake-center', cx: C, cy: C, r: 8 }, svg);

            /* tip(角度, 半徑)：算出圓周上某角度的座標 */
            function tip(a, r) { var t = a * Math.PI / 180; return [C + r * Math.sin(t), C - r * Math.cos(t)]; }
            /* 畫出所有藍線與線頭的圓形把手 */
            function buildLines() {
                gCuts.innerHTML = ''; lineEls = []; handleEls = [];
                var p = tip(first, R_CAKE);
                kit.svg('line', { 'class': 'cake-cutline cake-cutline--first', x1: C, y1: C, x2: p[0], y2: p[1] }, gCuts);
                lines.forEach(function () {
                    lineEls.push(kit.svg('line', { 'class': 'cake-cutline', x1: C, y1: C, x2: C, y2: C }, gCuts));
                    handleEls.push(kit.svg('circle', { 'class': 'cake-handle', r: 13, cx: C, cy: C }, gCuts));
                });
                paintLines();
            }
            /* 依目前的角度重新擺放每條線和把手；被拖曳的那條用不同樣式 */
            function paintLines() {
                lines.forEach(function (a, i) {
                    var p = tip(a, R_CAKE), q = tip(a, R_CAKE + 2);
                    lineEls[i].setAttribute('x2', p[0].toFixed(1)); lineEls[i].setAttribute('y2', p[1].toFixed(1));  /* setAttribute：設定元素的 HTML 屬性（例如 aria-label、data-xxx） */
                    handleEls[i].setAttribute('cx', q[0].toFixed(1)); handleEls[i].setAttribute('cy', q[1].toFixed(1));
                    lineEls[i].setAttribute('class', 'cake-cutline' + (i === drag ? ' cake-cutline--drag' : ''));
                    handleEls[i].setAttribute('class', 'cake-handle' + (i === drag ? ' cake-handle--drag' : ''));
                });
            }

            /* 開始一關 */
            function startLevel() {
                if (my.dead) return;
                /* 產生這關的起始切線 */
                st = makeStart(level);
                first = st.first; lines = st.lines.slice(); drag = -1; state = 'play';  /* slice()：複製一份陣列（之後改複本，不會動到原本的資料） */
                gOut.innerHTML = ''; gCake.style.display = ''; gCuts.style.display = '';
                if (window.Skin) { Skin.fx().clear(); melon.style.fill = skinFill = melonFill(); }
                gAid.setAttribute('opacity', aidOpacity(level).toFixed(2));
                T.setHead('第 ' + level + ' 關'); T.setInfo('分給 ' + st.n + ' 個人');  /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
                /* 主控台印出這關的人數、第一刀角度、過關標準與起始差距，方便驗證 */
                T.setTip('拖曳藍線，差 ≤ ' + tolerancePct(st.n).toFixed(4) + '% 就過關');
                acts.style.visibility = 'visible'; cutBtn.disabled = false;
                buildLines(); meta();
                /* 開場示範：藍線的把手亮起來，旁邊出現左右擺動的弧形箭頭＝「繞著圓心轉動藍線」 */
                if (window.Skin) Skin.intro(my, 'cake', 350, function (fx) {
                    fx.play(2400, function (x, p) {
                        if (state !== 'play' || drag >= 0) return false;
                        Skin.onSv(x, svg, function () {
                            x.globalAlpha = Math.min(1, Math.sin(p * Math.PI) * 3);
                            lines.forEach(function (a) {
                                var t = tip(a, R_CAKE + 2), sw = Math.sin(p * Math.PI * 4) * 11, r0 = R_CAKE + 22; Skin.glow(x, t[0], t[1], 40, '#ffffff', 0.9);
                                x.lineCap = 'round'; x.lineJoin = 'round';
                                [['#ffffff', 11], ['#2f7fc4', 6]].forEach(function (c) { x.strokeStyle = c[0]; x.lineWidth = c[1]; var m = a + sw, f = Math.PI / 180; x.beginPath(); x.arc(C, C, r0, (m - 13 - 90) * f, (m + 13 - 90) * f); x.stroke(); [-1, 1].forEach(function (d) { var e = tip(m + d * 13, r0), u = tip(m + d * 8.5, r0 - 9), v = tip(m + d * 8.5, r0 + 9); x.beginPath(); x.moveTo(u[0], u[1]); x.lineTo(e[0], e[1]); x.lineTo(v[0], v[1]); x.stroke(); }); });
                            });
                        });
                    });
                });
                /* 時間限制（V1.58.0）：kit.countdown 讓時間橫條由左向右增長；時間到就用藍線目前的位置「切下去」 */
                cd = kit.countdown(my, T.time, TIME_S * 1000, function () { submit(); });
                try { console.info('[分蛋糕] 第 ' + level + ' 關：' + st.n + ' 個人、第一刀 ' + first.toFixed(1) + '°；標準 ' + (PASS_RATIO * 100).toFixed(0) + '%＝每塊差距最多 ' + tolerancePct(st.n).toFixed(2) + '% 的蛋糕（' + (360 * PASS_RATIO / st.n).toFixed(2) + '°）；起始差距 ' + (spreadRatio(sliceAngles([first].concat(lines))) * 100).toFixed(0) + '% 平均塊；輔助刻度透明度 ' + aidOpacity(level).toFixed(2)); } catch (e) { }
            }

            /* 拖曳：整個蛋糕區只有一組事件監聽，按下時抓「角度最接近手指」的藍線，之後這條線一直指向手指的方向 */
            /* ─── 拖曳 ─── */
            /* 由手指位置算出相對圓心的角度；太靠近圓心的位置不理（角度會亂跳） */
            function angleFromEvent(e) {
                var rc = svg.getBoundingClientRect(), sc = rc.width / VB;  /* getBoundingClientRect：取得元素在螢幕上的位置與大小（算點擊位置、版面用） */
                var dx = e.clientX - (rc.left + rc.width / 2), dy = e.clientY - (rc.top + rc.height / 2);
                if (Math.sqrt(dx * dx + dy * dy) < DEAD_PX * sc) return null;  /* Math.sqrt：開根號（算兩點距離時常用：勾股定理） */
                return angleOf(dx, dy);
            }
            /* 抓線：從所有藍線裡找出最接近手指角度的那條 */
            function grab(angle) {
                var idxs = lines.map(function (_, i) { return i; });  /* map：把陣列的每個元素轉換成別的東西，回傳新陣列 */
                return nearestIndex(lines, idxs, angle, PICK_MAX_DEG);
            }
            var dragPid = null;
            /* 手指按下 */
            field.addEventListener('pointerdown', function (e) {  /* 指標事件（pointer）：手指與滑鼠通用，分成按下、移動、放開三種 */
                if (state !== 'play' || dragPid != null) return;
                var a = angleFromEvent(e); if (a == null) return;
                var k = grab(a); if (k < 0) return;
                e.preventDefault();                     /* preventDefault：取消瀏覽器的預設動作（例如拖曳時的捲動、文字選取） */
                try { field.setPointerCapture(e.pointerId); } catch (err) { }  /* setPointerCapture：手指移出元素範圍後，仍然持續收到這個元素的移動事件（拖曳才不會中斷） */
                /* setPointerCapture：手指移出蛋糕區也能持續拖曳 */
                dragPid = e.pointerId; drag = k;
                lines[k] = a; paintLines(); Sfx.play('click');  /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
            });
            /* 手指移動：把被抓住的那條線角度設成手指角度 */
            field.addEventListener('pointermove', function (e) {
                if (state !== 'play' || drag < 0 || e.pointerId !== dragPid) return;
                var a = angleFromEvent(e); if (a == null) return;
                lines[drag] = a; paintLines();
            });
            /* 放開手指 */
            function endDrag(e) { if (dragPid != null && e.pointerId === dragPid) { dragPid = null; drag = -1; paintLines(); } }
            field.addEventListener('pointerup', endDrag);
            field.addEventListener('pointercancel', endDrag);
            /* 「切下去」按鈕 */
            cutBtn.addEventListener('pointerdown', function (e) { e.preventDefault(); submit(); });

            /* 送出：算出每塊的圓心角、最大最小差距，判斷過不過關，並把蛋糕切塊散開、標上百分比 */
            function submit() {
                if (state !== 'play') return;
                state = 'reveal'; drag = -1; dragPid = null;
                if (cd) cd.stop();                      /* 切下去了：停掉倒數（時間橫條停在原地；時間到的話就是整條紅色） */
                acts.style.visibility = 'hidden';
                /* all：所有刀線（含第一刀）排序後的角度 */
                var all = [first].concat(lines).map(norm360).sort(function (a, b) { return a - b; });
                var angs = sliceAngles(all), n = angs.length, ok = passes(angs);
                var mx = Math.max.apply(null, angs), mn = Math.min.apply(null, angs);
                var diffPct = (mx - mn) / 360 * 100;
                /* 播放音效，並隱藏原本的蛋糕與刀線，改畫切開後的扇形 */
                Sfx.play('pop');
                gCuts.style.display = 'none'; gCake.style.display = 'none';
                for (var i = 0; i < n; i++) {
                    var a0 = all[i], a1 = a0 + angs[i], mid = (a0 + angs[i] / 2) * Math.PI / 180;
                    var g = kit.svg('g', { 'class': 'cake-slice' }, gOut);
                    /* 最大塊紅色、最小塊藍色，方便玩家看出誰最大誰最小 */
                    var cls = 'cake-slice__p' + (Math.abs(angs[i] - mx) < 1e-9 ? ' cake-slice__p--max' : (Math.abs(angs[i] - mn) < 1e-9 ? ' cake-slice__p--min' : ''));  /* Math.abs：取絕對值（去掉負號） */
                    var piece = kit.svg('path', { 'class': cls, d: sectorPath(a0, a1, R_CAKE - 2) }, g);
                    if (skinFill) piece.style.fill = skinFill;          // 每一塊都是原本那顆西瓜的一部分
                    /* 標籤放在這一塊的中線上、離圓心 0.6 倍半徑處 */
                    var lr = R_CAKE * 0.6;
                    var tx = C + lr * Math.sin(mid), ty = C - lr * Math.cos(mid);
                    var t = kit.svg('text', { 'class': 'cake-slice__t' + (n > 8 ? ' cake-slice__t--sm' : ''), x: tx, y: ty, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, g);
                    t.textContent = (angs[i] / 360 * 100).toFixed(4) + '%';
                    /* 百分比是 4 位小數（例如 8.3333%），比原本長很多：塊數多的時候橫著擺會互相疊在一起。
                       塊數 ≥ 6 就把字沿著「這一塊的中線」轉過去（從圓心往外讀，左半邊轉 180 度讓字保持朝上），
                       字的長度順著半徑方向，有 150px 可以用，不會跟隔壁那塊的字撞在一起 */
                    if (n >= 6) {
                        var rot = mid * 180 / Math.PI - 90;
                        if (Math.sin(mid) < 0) rot += 180;
                        t.setAttribute('transform', 'rotate(' + rot.toFixed(1) + ' ' + tx.toFixed(1) + ' ' + ty.toFixed(1) + ')');
                    }
                    var out = 14;
                    /* 每塊沿著中心方向往外移一點，產生「切開散開」的效果 */
                    g.style.transform = 'translate(' + (out * Math.sin(mid)).toFixed(1) + 'px,' + (-out * Math.cos(mid)).toFixed(1) + 'px)';
                }
                /* 顯示最大、最小與標準 */
                /* 4 位小數的算式很長，分成兩行（.cake-banner 用 white-space: pre-line 讓字串裡的換行符號真的換行） */
                T.setTip('最大 ' + (mx / 3.6).toFixed(4) + '％ − 最小 ' + (mn / 3.6).toFixed(4) + '％\n＝ ' + diffPct.toFixed(4) + '％（標準 ≤ ' + tolerancePct(n).toFixed(4) + '％）');
                if (window.Skin) {
                    var fx = Skin.fx(), o = Skin.sv(svg);
                    lines.concat([first]).forEach(function (a) { var e = tip(a, R_CAKE); fx.play(260, function (x, p) { x.globalAlpha = 1 - p; Skin.line(x, [[o.x + C * o.k, o.y + C * o.k], [o.x + e[0] * o.k, o.y + e[1] * o.k]], '#ffffff', 10 * (1 - p) + 2); }); });
                    fx.burst('drop', o.x + C * o.k, o.y + C * o.k, { n: 24, cs: ['#f75c4f', '#ff9a8a', '#e23a36'], s: [6, 12], v: [140, 420], life: [0.6, 1.1] });
                    lion(ok);
                    if (ok) fx.rain('confetti', { n: 30, s: [8, 13] });
                }
                /* 過關 */
                if (ok) {
                    cleared = level;
                    if (Reaction.setBest(ID, cleared, function (v, b) { return v > b; })) newRec = true;  /* Reaction.getBest／setBest：讀／寫這款遊戲的個人最佳紀錄（存在手機的 localStorage） */
                    T.setInfo('過關！'); T.time.clear();
                    Sfx.play('win'); level++; meta();
                    kit.passCard(my, { level: cleared, host: root, hold: NEXT_MS }, startLevel);
                    return;
                }
                /* 沒過關：沒有第二次機會，停一下讓玩家看清楚切出來的結果，然後結算（kit.resumeFrom：可以從前 5 關繼續） */
                T.setInfo('差太多了');
                Sfx.play('bad');
                var failLevel = level, back = kit.resumeFrom(failLevel);
                my.after(kit.endWait(NEXT_MS), function () {
                    kit.result(root, {                  /* kit.result：顯示結算卡片（成績、評語、再玩一次…），並自動記最佳紀錄、送世界排行榜 */
                        score: cleared,        /* 世界排行榜成績（跟 setBest 存的同一個數字） */
                        num: cleared + ' 關', label: rating(cleared),
                        lines: ['第 ' + failLevel + ' 關（分 ' + n + ' 塊）最大塊比最小塊多 ' + diffPct.toFixed(4) + '%', '標準是 ' + tolerancePct(n).toFixed(4) + '%（平均一塊的 15%）'],
                        isNew: newRec, sfx: cleared >= 3 ? 'win' : 'fail',
                        onAgain: function () { round(1); },
                        resume: { level: back, run: function () { round(back); } }
                    });
                });
            }

            /* G.debug：測試用後門，perfect() 可以把藍線放到平均分好的位置 */
            G.debug = {
                state: function () { return { level: level, state: state, cleared: cleared, n: st && st.n, first: first, lines: lines.slice(), spread: spreadRatio(sliceAngles([first].concat(lines))) }; },
                /* 把藍線放到「平均分好」的位置（可加上 jitter 度的誤差）*/
                perfect: function (jitter) { var n = st.n; for (var i = 1; i < n; i++) lines[i - 1] = norm360(first + i * 360 / n + (jitter || 0) * (i % 2 ? 1 : -1)); paintLines(); return lines.slice(); },
                submit: submit,
                drag: function (k, angle) { lines[k] = norm360(angle); paintLines(); }
            };
            /* 開場等 300 毫秒再開始第一關 */
            my.after(300, startLevel);
        }

        /* V1.34.0：從「個人最佳關卡 − 5」開始（沒玩過就是第 1 關），見 kit.enter（reaction_kit.js） */

        kit.enter(ID, round);
    }

    /* ═══ 主題外觀（V1.73）：西瓜消暑會 ═══
       整顆切開的大西瓜；切好後吉祥物舞獅跳出來看分得平不平均。 */
    var SKIN = {
        ink: 'dark', flat: true,
        bg: function (x, W, H) {
            var S = Skin; S.wood(x, 0, 0, W, H, { c: '#f7e9cf', line: '#e3cda8', n: 7, seed: 6 });
            S.side(function () { S.leaf(x, 40, 176, 1.5, -0.5, '#4f9a45'); S.leaf(x, W - 42, H - 112, 1.5, 2.4, '#4f9a45'); });          // 兩片葉子是配角
        }
    };
    /* 整顆西瓜的切面（VB×VB 的圖，圓心在 C）。種子的位置是亂數，每一關都不一樣：種子不能變成「哪裡該切」的線索 */
    function melonArt(x, seed) {
        var S = Skin, r = S.rnd(seed), i, a, d;
        x.save(); x.translate(C, C);
        S.circ(x, 0, 0, R_CAKE); x.fillStyle = '#3f9a4b'; x.fill(); x.save(); x.clip();
        for (i = 0, a = r() * 6; i < 20; i++) { a += 0.24 + r() * 0.16; x.save(); x.rotate(a); x.fillStyle = '#27713a'; x.beginPath(); x.moveTo(-9 - r() * 4, -R_CAKE - 2); x.lineTo(9 + r() * 4, -R_CAKE - 2); x.lineTo(0, -R_CAKE + 13); x.fill(); x.restore(); } x.restore();
        S.circ(x, 0, 0, R_CAKE - 12); x.fillStyle = '#f4f3cd'; x.fill(); S.circ(x, 0, 0, R_CAKE - 24); x.fillStyle = '#f8594e'; x.fill();
        var pts = [];
        for (i = 0; i < 400 && pts.length < 46; i++) { a = r() * S.TAU; d = 46 + Math.sqrt(r()) * (R_CAKE - 92); var px = Math.cos(a) * d, py = Math.sin(a) * d; if (pts.every(function (q) { return Math.hypot(q[0] - px, q[1] - py) > 19; })) pts.push([px, py, a]); }
        pts.forEach(function (q) { x.save(); x.translate(q[0], q[1]); x.rotate(q[2] + Math.PI / 2 + (r() - 0.5) * 0.7); x.beginPath(); x.moveTo(0, -7); x.bezierCurveTo(5, -1, 4.6, 6, 0, 6.4); x.bezierCurveTo(-4.6, 6, -5, -1, 0, -7); x.fillStyle = '#2a1712'; x.fill(); x.restore(); });
        x.restore();
    }
    var melonNo = 0;
    function melonFill() { var n = ++melonNo; return Skin.pat('cake-m' + (n % 2), VB, VB, function (x) { melonArt(x, 100 + n * 7); }); }
    /* 吉祥物舞獅：站在左下角（圓形西瓜的外面，不會蓋到百分比），平分就跳舞、分歪了就昏倒 */
    function lion(pass) {
        if (!window.Skin || !window.Mascot) return;
        var fx = Skin.fx(); Reaction.kit.ownLion(fx, { x: 66, y: fx.H - 86, h: 150, moods: ['yeah'] });
    }
    /* ═══ 主題外觀結束 ═══ */

    /* 遊戲身分證 */
    var G = {
        skin: SKIN,                       // 主題外觀（背景與文字顏色；js/skin.js）
        id: ID,
        name: '分蛋糕',
        rule: '西瓜要平分給幾個人。西瓜上有切線，橘色那條固定不動，用手指拖曳藍色的線，**讓每一塊都一樣大**，調好按「切下去」。**最大塊和最小塊的差距要小於平均一塊的 15%** 才過關，**沒過關就結束**。越後面分給越多人（第 30 關分 12 人）！每一關限時 1 分半鐘，時間到就用藍線目前的位置切下去。',
        mount: mount,
        /* 世界排行榜的成績規格 */
        score: SCORE,
        /* test 匯出純函式給 Node 自動測試 */
        test: { nFor: nFor, aidOpacity: aidOpacity, norm360: norm360, angleOf: angleOf, sliceAngles: sliceAngles, spreadRatio: spreadRatio, passes: passes, tolerancePct: tolerancePct, nearestIndex: nearestIndex, makeStart: makeStart, rating: rating, PEOPLE: PEOPLE, RAMP_LEVELS: RAMP_LEVELS, PASS_RATIO: PASS_RATIO, JITTER: JITTER, PICK_MAX_DEG: PICK_MAX_DEG }
    };
    /* 登記到遊戲清單 */
    Reaction.register(G);
})();
