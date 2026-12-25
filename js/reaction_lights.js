/* ═══════════════════════════════════════════════════════════════════
   reaction_lights.js — 秒反應・點燈記憶
   樣式：css/games/reaction_lights.css（這款專屬的 class 一律以「lights-」開頭；共用元件在 css/reaction_common.css）
   一塊燈板上有幾盞燈同時短暫亮起，全部熄滅後，把剛才亮過的位置一個一個點回來。
   全對過關、多亮一盞；點錯或超時就結束。成績＝最多一次記住幾盞燈（記憶廣度）。
   ───────────────────────────────────────────────────────────────────
   · 這是神經心理學 Corsi 方塊廣度測驗的遊戲版：只記「位置」，順序不限。
   · 難度全部線性：亮燈盞數 N 從 3 起每關 +1；亮燈時間從 SHOW_START 線性縮短到
     SHOW_END；燈板隨 N 變大（3×3 → 4×4 → 5×5）；回想時限隨 N 線性加長。
   · 亮燈／熄燈／回想時限全部用 setTimeout 排程（kit.round 的 after），不靠 rAF，
     分頁在背景也不會卡住。
   ═══════════════════════════════════════════════════════════════════ */

/* （檔案結構說明見 js/reaction_sticks.js 開頭的「新手導讀」） */
(function () {
    'use strict';

    var ID = 'lights';

    /* 世界排行榜的成績規格（欄位說明見 js/leaderboard.js 開頭）；資料庫 MF_games 裡 lights 那一列要一致
       （node test/leaderboard/gen_games_sql.cjs 會從這裡產生 insert，test/reaction/t_leaderboard.js 會檢查兩邊是否一致）。 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 盞', label: '記住盞數', min: 1, max: 32 };
    var h = UI.h;
    var kit = Reaction.kit;

    /* 設定集中在這一區 */
    /* ═══ 可以自己調的參數 ═══ */
    /* 第一關亮 3 盞，每關多一盞，最多 32 盞 */
    var N_START = 3;            /* 第一關亮幾盞 */
    var N_MAX = 32;             /* 上限（7×7 共 32 格，亮太多就不是記憶而是猜了） */
    var RAMP_LEVELS = N_MAX - N_START + 1;      /* 第幾關起難度到頂：每關多一盞，所以正好是 30 關（改 N_START、N_MAX 會跟著變） */
    /* 亮燈時間：第一關 1 秒，到最大盞數時 10 秒（線性） */
    var SHOW_START = 1.0;       /* 第一關亮燈時間（秒） */
    var SHOW_END = 10.0;        /* N 到最大時的亮燈時間 */
    /* 回想時限＝基本 5 秒 + 每盞 0.8 秒 */
    var RECALL_BASE = 5;        /* 回想時限＝基本 + 每盞加幾秒 */
    var RECALL_PER = 0.8;                           /* 回想時限＝基本秒數 RECALL_BASE ＋ 每盞燈多給的秒數 RECALL_PER（這裡每盞 0.8 秒） */
    var PREP_MS = 0;          /* 每關開始前的準備時間 */
    /* 熄燈後多等一下才讓玩家點，避免視覺殘影干擾 */
    var AFTER_LIT_MS = 450;     /* 熄燈後多久才讓玩家點（避免殘影） */
    var CLEAR_MS = 800;         /* 全對後多久進下一關 */

    /* 最佳紀錄文字 */
    function fmtBest(v) { return v == null ? '' : '最佳 ' + v + ' 盞'; }

    /* 純函式（也給 Node 測試用） */
    /* ═══ 純函式（也給 Node 測試用）═══ */
    /* 亮 n 盞時燈板是幾×幾：盞數越多燈板越大（3×3→7×7） */
    function gridFor(n) { return n <= 4 ? 3 : (n <= 8 ? 4 : (n <= 16 ? 5 : (n <= 24 ? 6 : 7))); }
    /* 亮燈時間：隨盞數線性變長 */
    function showSecFor(n) { return kit.ramp(n - N_START + 1, SHOW_START, SHOW_END, RAMP_LEVELS); }  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */
    /* 回想時限 */
    function recallSecFor(n) { return RECALL_BASE + RECALL_PER * n; }
    /* 從 g×g 個格子隨機挑 n 個要亮的位置（洗牌後取前 n 個） */
    function pickCells(g, n, rand) {
        var all = [];
        for (var i = 0; i < g * g; i++) all.push(i);
        return kit.shuffle(all, rand).slice(0, n);      /* kit.shuffle(陣列, rand)：把陣列隨機洗牌，回傳新陣列（不會動到原本的） */
    }

    /* mount：遊戲進場點 */
    function mount(root, ctx) {
        var R = null;
        /* cleared：這一局最多記住幾盞（跨關累積） */
        var cleared = 0;           /* 這一局最多記住幾盞（跨關卡累積，重開一局歸零） */
        var newRec = false;        /* 這一局有沒有刷新最佳紀錄 */

        /* round(n)：開一關，這關要記 n 盞 */
        function round(n) {
            if (R) R.dispose();
            R = kit.round();
            var my = R;
            n = n || N_START;
            root.innerHTML = '';                        /* innerHTML = ''：把元素裡面的東西全部清掉 */
            /* g 燈板邊長；state 目前階段；targets 要亮的燈編號；tapped 玩家已點過的燈；hits 已點對幾盞 */
            var g = gridFor(n);
            var state = 'prep';
            var targets = pickCells(g, n);
            var tapped = {};
            var hits = 0;

            ctx.setMeta(kit.meta(['亮 ' + n + ' 盞', fmtBest(Reaction.getBest(ID))]));  /* Reaction.getBest／setBest：讀／寫這款遊戲的個人最佳紀錄（存在手機的 localStorage） */
            /* 建立畫面元素：最上方的資訊區（「亮 N 盞」＋時間倒數橫條＋說明文字，V1.58.0 統一，見 kit.top）、燈板 */
            var T = kit.top(root, { tip: '準備…記住亮起來的窗' });
            T.setHead('亮 ' + n + ' 盞');
            var panel = h('div', { 'class': 'lights-panel' });
            var grid = h('div', { 'class': 'lights-grid' });
            /* 用 CSS Grid 排成 g×g：欄與列都設成 repeat(g, 1fr)（g 個等寬） */
            grid.style.gridTemplateColumns = 'repeat(' + g + ', 1fr)';
            grid.style.gridTemplateRows = 'repeat(' + g + ', 1fr)';
            panel.appendChild(grid);                    /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
            root.appendChild(panel);
            var fxOn = !!window.Skin;
            if (fxOn) { Skin.fx().clear(); panel.style.backgroundImage = 'url(' + Skin.sprite('lights-brick', 472, 640, brickArt, 1.5) + ')'; }
            function lampAt(i) { return Skin.at(lamps[i], 0.5, 0.5); }

            /* 燈板是正方形：取可用寬高中較小的那個 */
            /* 燈板是正方形：取可用寬高較小的那個 */
            var side = Math.floor(Math.min(panel.clientWidth, panel.clientHeight));  /* Math.floor：無條件捨去成整數 */
            grid.style.width = side + 'px';
            grid.style.height = side + 'px';

            /* 建立 g×g 顆燈，每顆綁定 pointerdown（一碰就觸發） */
            var lamps = [];
            for (var i = 0; i < g * g; i++) {
                /* (function (i) {...})(i)：立即執行函式，讓每顆燈的事件記住自己的編號 i */
                (function (i) {
                    var el = h('button', { 'class': 'lights-lamp' });
                    el.addEventListener('pointerdown', function (e) { e.preventDefault(); tap(i); });  /* preventDefault：取消瀏覽器的預設動作（例如拖曳時的捲動、文字選取） */
                    grid.appendChild(el);
                    lamps.push(el);
                    if (fxOn) { el.classList.add('lights-lamp--win'); el.style.setProperty('--win-off', 'url(' + Skin.sprite('lights-off', 90, 90, windowArt(false, 0), 1.5) + ')'); el.style.setProperty('--win-on', 'url(' + Skin.sprite('lights-on' + (i * 5 + n) % 6, 90, 90, windowArt(true, (i * 5 + n) % 6), 1.5) + ')'); }
                })(i);
            }

            /* 玩家點了第 i 顆燈：點對就標綠，全部點對過關；點到沒亮過的就失敗 */
            function tap(i) {
                if (state !== 'recall' || tapped[i]) return;
                tapped[i] = true;
                if (targets.indexOf(i) >= 0) {          /* indexOf：找元素在陣列（或字串）裡的位置，找不到回傳 −1（所以 < 0 代表「不在裡面」） */
                    hits++;
                    lamps[i].classList.add('lights-lamp--hit');  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
                    if (fxOn) { var o = lampAt(i); Skin.fx().burst('star', o.x, o.y, { n: 8, cs: ['#ffe27a', '#ffffff'], s: [6, 11], v: [90, 240], life: [0.4, 0.8] }); }
                    Sfx.play('ok');                     /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
                    if (hits >= n) levelClear();
                } else {
                    lamps[i].classList.add('lights-lamp--bad');

                    fail('點到沒亮過的窗了');
                }
            }

            /* 全對過關：下一關多亮一盞 */
            function levelClear() {
                state = 'clear';
                if (cd) cd.stop();
                cleared = Math.max(cleared, n);
                if (Reaction.setBest(ID, cleared, function (v, b) { return v > b; })) newRec = true;
                ctx.setMeta(kit.meta(['亮 ' + n + ' 盞', fmtBest(Reaction.getBest(ID))]));
                T.time.clear();
                Sfx.play('win');
                lion(true);
                if (fxOn) {                                               // 全對：只有答案的那幾扇窗跳一下（其他窗維持關燈，題目是哪幾扇才看得清楚），天上放煙火
                    targets.forEach(function (t, k) { my.after(k * 60, function () { lamps[t].classList.add('lights-lamp--party'); }); });
                    var pw = Skin.at(panel, 0.5, 0.2); [[-120, 0, '#ff9db0'], [110, 30, '#8fd6ff'], [0, -30, '#ffe27a']].forEach(function (f, k) { my.after(k * 170, function () { Skin.fx().burst('spark', pw.x + f[0], pw.y + f[1], { n: 22, cs: [f[2], '#ffffff'], s: [6, 13], v: [120, 330], g: 160, life: [0.5, 1] }); }); });
                }
                if (n >= N_MAX) { my.after(CLEAR_MS, finishAll); return; }
                T.setTip(g !== gridFor(n + 1) ? '全對！公寓要加蓋了…' : '全對！再多一盞…');  /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
                my.after(CLEAR_MS, function () { round(n + 1); });
            }

            /* 通過最大盞數：全破（只會發生在 N_MAX） */
            function finishAll() {
                /* 通過最大盞數：直接結束（只會發生在 N_MAX） */
                state = 'done';
                kit.result(root, {                      /* kit.result：顯示結算卡片（成績、評語、再玩一次…），並自動記最佳紀錄、送世界排行榜 */
                    score: cleared,        /* 世界排行榜成績（跟 setBest 存的同一個數字） */
                    num: '記住 ' + cleared + ' 盞', label: '太強了，全部記住！', sfx: 'perfect',
                    isNew: newRec, onAgain: restart
                });
            }

            /* 失敗：把還沒點到的目標用黃框標出來，讓玩家看到「剛才亮的是這些」 */
            function fail(reason) {
                if (state === 'done') return;
                state = 'fail';
                if (cd) cd.stop();                      /* 時間橫條停在原地（時間到的話就是整條紅色） */
                /* 把還沒點到的目標用黃框標出來，讓玩家看到「剛才亮的是這些」 */
                targets.forEach(function (t) { if (!tapped[t]) lamps[t].classList.add('lights-lamp--reveal'); }); lion(false);  /* forEach：對陣列的每個元素各做一次 */
                kit.timedOut(reason === '時間到了'); my.after(kit.endWait(1100), function () {
                    state = 'done';
                    kit.result(root, {
                        score: cleared,        /* 世界排行榜成績（跟 setBest 存的同一個數字） */
                        num: '記住 ' + cleared + ' 盞', label: reason,
                        lines: ['這一關要記 ' + n + ' 盞，你點對了 ' + hits + ' 盞'],
                        isNew: newRec, sfx: cleared >= 6 ? 'win' : 'fail',
                        onAgain: restart
                    });
                });
            }

            /* timer：回想階段的限時計時器 */
            var cd = null;                              /* cd：回想階段的倒數（kit.countdown 的回傳物件） */
            /* 流程：準備 → 亮燈 → 熄燈 → 回想（限時） */
            /* 流程：準備 → 亮 → 熄 → 回想（限時） */
            my.after(PREP_MS, function () {
                state = 'show';
                T.setTip('看！');
                Sfx.play('go');
                targets.forEach(function (t) { lamps[t].classList.add('lights-lamp--lit'); });
                my.after(showSecFor(n) * 1000, function () {
                    targets.forEach(function (t) { lamps[t].classList.remove('lights-lamp--lit'); });
                    T.setTip('把剛才亮過的窗點出來（共 ' + n + ' 盞）');
                    my.after(AFTER_LIT_MS, function () {
                        state = 'recall';
                        /* 第一次開場：一道月光斜斜掃過每一扇窗，窗戶輪流反光 ＝ 這些窗都可以點 */
                        if (fxOn) Skin.intro(my, 'lights', 0, function (fx) { fx.play(1500, function (x, p) { if (state !== 'recall') return false; lamps.forEach(function (el, i) { var u = Skin.seg(p, 0.1 + (i % g + Math.floor(i / g)) * 0.07, 0.4 + (i % g + Math.floor(i / g)) * 0.07); if (u <= 0 || u >= 1) return; var a = Skin.at(el, 0, 0), b = Skin.at(el, 1, 1), w = b.x - a.x, hh = b.y - a.y; Skin.rr(x, a.x, a.y, w, hh, 6); x.save(); x.clip(); Skin.sweep(x, a.x, a.y, w, hh, u, 0.75); x.restore(); }); }); });
                        /* 操作提示（只在第一次進遊戲時）：手指縮放，擺在「剛才亮過的燈」上（第一關的正確答案之一） */
                        if (Reaction.kit.once('lights.hint')) Reaction.kit.hintOn(root, lamps[targets[0]], { mode: 'tap', text: '請點擊亮過的窗' });  /* kit.once(key)：同一個頁面只有第一次回傳 true（用來讓提示只出現一次） */
                        /* 倒數：kit.countdown 讓時間橫條由左向右增長，時間到就失敗 */
                        cd = kit.countdown(my, T.time, recallSecFor(n) * 1000, function () { if (state === 'recall') fail('時間到了'); });
                    });
                });
            });

            /* G.debug：測試用後門 */
            G.debug = {
                state: function () { return { n: n, g: g, state: state, hits: hits, cleared: cleared, targets: targets.slice() }; },  /* slice()：複製一份陣列（之後改複本，不會動到原本的資料） */
                tap: tap
            };
        }

        /* 重新開始：紀錄歸零，回到第一關 */
        function restart() { cleared = 0; newRec = false; round(N_START); }
        round(N_START);
    }

    /* ═══ 主題外觀（V1.73）：公寓夜歸人 ═══ 燈板換成紅磚公寓，每一盞燈是一扇窗；亮燈的窗裡看得到住戶。 */
    var SKIN = {
        ink: 'light', flat: true,
        bg: function (x, W, H) {
            /* 夜晚的天空：一個顏色＋月亮、幾顆星星、遠處的樓（樓只用比天空淡一點的顏色，是配角） */
            var S = Skin, r = S.rnd(6), i; x.fillStyle = '#3a4270'; x.fillRect(0, 0, W, H);
            for (i = 0; i < 9; i++) { S.star(x, 20 + r() * (W - 40), 90 + r() * 90, 5, 4, 0.36, 0); x.fillStyle = '#f7e6a6'; x.fill(); }
            for (i = 0; i < 9; i++) { x.fillStyle = '#4a5384'; x.fillRect(i * W / 8 - 26, H - 60 - r() * 90, 52, 200); }
            S.circ(x, W - 62, 118, 21); S.box(x, '#ffe9a0', 4);
        }
    };
    /* 夜晚的紅磚牆：暗的磚色，磚縫再暗一點；最上面一條屋簷 */
    function brickArt(x, w, h) { var S = Skin; x.fillStyle = '#5b3d42'; x.fillRect(0, 0, w, h); x.beginPath(); for (var y = 0, j = 0; y < h; y += 26, j++) { x.moveTo(0, y); x.lineTo(w, y); for (var a = j % 2 ? 29 : 0; a < w; a += 58) { x.moveTo(a, y); x.lineTo(a, y + 26); } } x.strokeStyle = '#472e34'; x.lineWidth = 2.5; x.stroke(); x.fillStyle = '#7a5a52'; x.fillRect(0, 0, w, 14); x.fillStyle = '#3a2429'; x.fillRect(0, 14, w, 3); }
    /* 一扇窗：on＝亮不亮；who＝住戶（0 揮手的人、1 貓、2 盆栽、3 一對情侶、4 看書的人、5 檯燈） */
    function windowArt(on, who) { return function (x, w) { var S = Skin; S.rr(x, 0, 0, w, w, 5); x.fillStyle = on ? '#ffd84f' : '#2f3a63'; x.fill(); x.save(); x.clip();
        if (on) { var k = '#6b4423'; x.fillStyle = k; x.save(); x.translate(w / 2, w); x.scale(w / 60, w / 60); if (who === 0) { S.circ(x, 0, -30, 9); x.fill(); S.rr(x, -12, -21, 24, 30, 10); x.fill(); S.line(x, [[10, -15], [18, -30]], k, 5.5); } else if (who === 1) { S.ell(x, 0, -8, 12, 12); x.fill(); S.circ(x, 0, -22, 9); x.fill(); [-1, 1].forEach(function (d) { x.beginPath(); x.moveTo(d * 2, -28); x.lineTo(d * 9, -36); x.lineTo(d * 9, -23); x.closePath(); x.fill(); }); S.line(x, [[10, -4], [20, -8], [20, -18]], k, 4); } else if (who === 2) { x.beginPath(); x.moveTo(-9, -14); x.lineTo(9, -14); x.lineTo(6, 2); x.lineTo(-6, 2); x.closePath(); x.fill(); [-0.9, -0.3, 0.3, 0.9].forEach(function (a) { S.at0(x, 0, -14, a, 1, function () { S.ell(x, 0, -12, 4, 13); x.fill(); }); }); } else if (who === 3) { [-9, 9].forEach(function (d) { S.circ(x, d, -26 - (d > 0 ? 3 : 0), 7.5); x.fill(); S.rr(x, d - 9, -19, 18, 26, 8); x.fill(); }); } else if (who === 4) { S.circ(x, -5, -28, 8.5); x.fill(); S.rr(x, -16, -20, 22, 28, 9); x.fill(); x.beginPath(); x.moveTo(4, -14); x.lineTo(18, -19); x.lineTo(18, -8); x.lineTo(4, -4); x.closePath(); x.fill(); } else { x.beginPath(); x.moveTo(-6, -36); x.lineTo(6, -36); x.lineTo(13, -20); x.lineTo(-13, -20); x.closePath(); x.fill(); S.line(x, [[0, -20], [0, 0]], k, 4); } x.restore(); }
        x.fillStyle = on ? '#fff6d8' : '#4d5a8a'; [-1, 1].forEach(function (d) { x.beginPath(); x.moveTo(w / 2 + d * w / 2, 0); x.lineTo(w / 2 + d * w * 0.2, 0); x.quadraticCurveTo(w / 2 + d * w * 0.27, w * 0.4, w / 2 + d * w / 2, w * 0.62); x.closePath(); x.fill(); });          /* 兩邊的窗簾 */
        x.restore(); x.fillStyle = '#4a2c18'; x.fillRect(w / 2 - 2.5, 0, 5, w); x.fillRect(0, w * 0.46, w, 5);          /* 十字窗格：跟窗框一樣的深色木頭 */ }; }
    /* 過關、失敗：請吉祥物舞獅出場 */
    function lion(pass) {
        if (!window.Skin || !window.Mascot) return;
        var fx = Skin.fx(), y = fx.H - 4;
        /* 不要站在答案的窗戶前面：點對的（綠框）、沒點到的（虛線框）都要看得到 */
        Reaction.kit.ownLion(fx, { x: Mascot.spot(document.querySelectorAll('.lights-lamp--hit, .lights-lamp--reveal'), [fx.W / 2, 70, fx.W - 70], y, 230), y: y, h: 150,          /* 230：比身高 150 大，因為窗戶很大，只蓋到下半截也算 */ moods: ['yeah'] });
    }
    /* ═══ 主題外觀結束 ═══ */

    /* 遊戲身分證 */
    var G = {
        skin: SKIN,                       // 主題外觀（背景與文字顏色；js/skin.js）
        id: ID,
        name: '點燈記憶',
        rule: '公寓裡有幾扇窗會同時短暫亮燈，**記住它們的位置**。熄燈後，**把剛才亮過的窗一扇一扇點出來**。全對就多亮一盞，點錯或超時就結束，看你最多記得住幾盞！',
        mount: mount,
        /* 世界排行榜的成績規格 */
        score: SCORE,
        /* test 匯出純函式給 Node 自動測試 */
        test: { gridFor: gridFor, showSecFor: showSecFor, recallSecFor: recallSecFor, pickCells: pickCells, N_START: N_START, N_MAX: N_MAX, RAMP_LEVELS: RAMP_LEVELS }
    };
    /* 登記到遊戲清單 */
    Reaction.register(G);
})();
