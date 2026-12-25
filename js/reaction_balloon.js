/* ═══════════════════════════════════════════════════════════════════
   reaction_balloon.js — 秒反應・吹氣球
   樣式：css/games/reaction_balloon.css（這款專屬的 class 一律以「balloon-」開頭；共用元件在 css/reaction_common.css）
   按住畫面充氣，放手就結算氣球的「容量」。氣球撐不住會爆，爆了就是 0 分。每局只有一次機會。
   ───────────────────────────────────────────────────────────────────
   · 沒有任何數字：充氣時畫面上不顯示分數、時間、進度，玩家只能看氣球、聽聲音，自己決定什麼時候放手。
   · 容量（分數）用簡單的累積加法：每一幀（固定 60 幀／秒，用時間換算，所以跟裝置幀率無關）
     累加 1、2、3 …，也就是 n 幀後的容量 = 1 + 2 + … + n = n(n+1)/2。
     （不是真的算氣球體積。）
   · 每一局的「灌氣速度」s 不一樣（隨機 SPEED_MIN ~ SPEED_MAX 倍）：按住 t 秒相當於灌了 s×t 秒的氣，
     容量 ＝ capacityAt(s×t)。但氣球的「總容量」每局幾乎相同（TAU_BURST 秒的容量，正負 CAP_TOL＝2%），
     所以爆破的時間 Tb ＝ 總容量對應的虛擬時間 ÷ s：灌得快的氣球早爆、灌得慢的晚爆，
     玩家不能背「幾秒會爆」。放手拿到的分數仍是放手那一刻的容量，大家的分數可以直接比。
   · 線索（刻意有雜訊，不能全信）：氣球大小與吹氣聲音只跟「按住幾秒」有關（看不出速度）；
     氣球顏色會愈來愈淡，淡的程度 ＝ 實際進度（容量比例，也就是 t／Tb）＋ 隨機雜訊。
   · 干擾：充氣時氣球以每影格的高頻率微微晃動（位置、大小隨機抖動），不看大小的精準變化。
   · 結算：爆了 → 「砰」＋0 分；沒爆 → 容量數字從 0 數上來；兩種情況都會告訴你這顆氣球其實撐到幾秒、
     最多能拿多少分，讓你知道自己離極限多近。
   ═══════════════════════════════════════════════════════════════════ */

/* （檔案結構說明見 js/reaction_sticks.js 開頭的「新手導讀」） */
(function () {
    'use strict';

    var ID = 'balloon';

    /* 世界排行榜的成績規格（欄位說明見 js/leaderboard.js 開頭）；資料庫 MF_games 裡 balloon 那一列要一致
       （node test/leaderboard/gen_games_sql.cjs 會從這裡產生 insert，test/reaction/t_leaderboard.js 會檢查兩邊是否一致）。 */
    var SCORE = { st: [85000, 90000, 95000, 100000, 105000, 110000], better: 'max', decimals: 0, group: true, format: '{v}', label: '容量', min: 1, max: 130000 };
    var h = UI.h;
    var kit = Reaction.kit;

    /* 設定集中在這一區 */
    /* ═══ 可以自己調的參數 ═══ */
    /* 每局灌氣速度的隨機範圍（0.8～1.2 倍）：速度不同，爆破的時間也不同，所以不能背「幾秒會爆」 */
    var SPEED_MIN = 0.8, SPEED_MAX = 1.2;        /* 每局灌氣速度的範圍（倍）*/
    /* 標準速度下撐到爆需要的秒數（8 秒） */
    var TAU_BURST = 8.0;                         /* 標準速度（×1）時，氣球撐到爆需要的秒數；總容量 ＝ 這段時間的容量 */
    var CAP_TOL = 0.02;                          /* 每局總容量的誤差 ±2% */
    /* 容量累加用的固定幀率（60 幀／秒），所以容量跟裝置的實際幀率無關 */
    var FPS = 60;                              /* 容量累加用的固定幀率 */
    /* 氣球半徑：0 秒＝R0，T_FULL 秒＝R1，線性長大 */
    var R0 = 46, R1 = 330, T_FULL = 10.5;      /* 氣球半徑：0 秒＝R0，T_FULL 秒＝R1，線性增加（要比最慢的爆破時間長）*/
    var JIT_MIN = 1.5, JIT_MAX = 6;            /* 晃動幅度（px），隨氣球變大而增加 */
    /* 顏色線索的雜訊：顏色變淡的程度＝實際進度＋隨機雜訊，不能全信 */
    var CUE_NOISE = 0.18;                      /* 顏色線索的雜訊大小（占進度的比例） */

    /* 把數字加上千分位逗號（例如 12345 → 12,345）；正規表達式 \B(?=(\d{3})+(?!\d)) 的意思是「每三位數前面加逗號」 */
    function fmtNum(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }  /* Math.round：四捨五入成整數 */
    function fmtBest(v) { return v == null ? '' : '最高 ' + fmtNum(v); }

    /* 純函式（也給 Node 測試用） */
    /* ═══ 純函式（也給 Node 測試用）═══ */
    /* 灌了 tau 秒的容量：每幀累加 1、2、3…，n 幀後容量＝1+2+…+n＝n(n+1)/2（高斯求和公式） */
    /* 灌了 tau 秒（標準速度）的容量 */
    function capacityAt(tau) { var n = Math.floor(Math.max(0, tau) * FPS); return n * (n + 1) / 2; }  /* Math.floor：無條件捨去成整數 */
    function capOfFrames(n) { return n * (n + 1) / 2; }
    /* 氣球半徑：隨按住秒數線性長大 */
    function radiusAt(t) { return R0 + (R1 - R0) * Math.min(1, Math.max(0, t) / T_FULL); }
    /* 晃動幅度：氣球越大晃越兇 */
    function jitterAmp(t) { return JIT_MIN + (JIT_MAX - JIT_MIN) * Math.min(1, Math.max(0, t) / T_FULL); }
    /* 產生一局的氣球：隨機灌氣速度、總容量（±2%），算出爆破需要按住的秒數 */
    /* 一局的氣球：灌氣速度 speed、總容量 capBurst（±CAP_TOL）、爆破要按住的真實秒數 burstT */
    function makeBurst(rand) {
        var speed = kit.randFloat(SPEED_MIN, SPEED_MAX, rand);  /* kit.randFloat(最小, 最大, rand)：隨機小數 */
        var delta = kit.randFloat(-CAP_TOL, CAP_TOL, rand);
        /* 解一元二次方程式 n(n+1)/2 = 總容量，得到爆破的幀數 nB（公式解 n = (−1+√(1+8×容量))/2） */
        var n0 = TAU_BURST * FPS, nB = (-1 + Math.sqrt(1 + 8 * capOfFrames(n0) * (1 + delta))) / 2;     /* 解 n(n+1)/2 = 總容量 */
        var tauB = nB / FPS;
        return { speed: speed, delta: delta, capBurst: capOfFrames(nB), tauB: tauB, burstT: tauB / speed };
    }
    /* 依拿到極限的比例給評語 */
    function rating(frac) {
        if (frac >= 0.95) return '膽量爆表！';
        if (frac >= 0.8) return '很敢吹！';
        if (frac >= 0.55) return '穩穩的';
        return '太保守了';
    }

    /* mount：遊戲進場點 */
    function mount(root, ctx) {
        var R = null;

        /* round：開一局（只有一次機會） */
        function round() {
            if (R) R.dispose();
            R = kit.round();
            var my = R;
            root.innerHTML = '';                        /* innerHTML = ''：把元素裡面的東西全部清掉 */

            /* BB 這局的氣球資料；burstT 爆破要按住的秒數；speed 灌氣速度 */
            var BB = makeBurst(), burstT = BB.burstT, speed = BB.speed;
            /* state：ready 準備/blow 充氣中/result 結算 */
            var state = 'ready';           /* ready／blow／result */
            var tDown = 0, tHeld = 0;
            var cueNoise = 0, lastNoiseAt = 0;
            /* 主控台印出這局的速度、容量與爆破時間（玩家看不到，驗證用） */
            try { console.info('[吹氣球] 這局灌氣速度 ×' + speed.toFixed(3) + '，總容量 ' + fmtNum(BB.capBurst) + '（標準 ' + fmtNum(capacityAt(TAU_BURST)) + '，誤差 ' + (BB.delta * 100).toFixed(2) + '%），會在按住 ' + burstT.toFixed(2) + ' 秒時爆。玩家看不到這些數字。'); } catch (e) { }
            ctx.setMeta(kit.meta([fmtBest(Reaction.getBest(ID))]));  /* Reaction.getBest／setBest：讀／寫這款遊戲的個人最佳紀錄（存在手機的 localStorage） */

            var hint = h('div', { 'class': 'hint', text: '按住畫面充氣，覺得夠了就放手（爆了就 0 分）' });
            var field = h('div', { 'class': 'balloon-field' });
            root.appendChild(hint);                     /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
            root.appendChild(field);
            if (window.Skin) Skin.attach(root);          // 這款沒有用 kit.top，主題背景自己掛
            /* SVG 畫布與氣球的各個部分（本體、高光、結、繩子） */
            var svg = kit.svg('svg', { 'class': 'balloon-svg', viewBox: '0 0 400 600', preserveAspectRatio: 'xMidYMid meet' }, field);  /* kit.svg(標籤, 屬性, 父元素)：建立 SVG 向量圖形元素（形狀、線條…），畫圖用，放大縮小不會糊 */
            var CX = 200, BASE_Y = 330;                        /* 氣球中心 */
            /* 打氣筒：底座、風箱、上踏板（上踏板與風箱會隨著打氣上下動）；放在氣球後面，氣球再大也不會被它蓋住 */
            var pump = null;
            if (window.Skin) {
                var gPump = kit.svg('g', { transform: 'translate(252 500)' }, svg);
                Skin.img(gPump, 'bal-base', 0, 0, 130, 90, pumpBase);
                var bel = Skin.img(gPump, 'bal-bel', 14, 22, 100, 46, pumpBellows); bel.setAttribute('preserveAspectRatio', 'none');
                var topP = Skin.img(gPump, 'bal-top', 0, 0, 130, 30, pumpTop);
                pump = function (d) { var y = d * 30; topP.setAttribute('y', y.toFixed(1)); bel.setAttribute('y', (20 + y).toFixed(1)); bel.setAttribute('height', (47 - y).toFixed(1)); };
                pump(0);
            }
            var gBalloon = kit.svg('g', {}, svg);
            var string = kit.svg('path', { 'class': 'balloon-string' }, svg);
            var tube = pump ? kit.svg('path', { 'class': 'balloon-tube' }, svg) : null;       // 管子裡面的顏色（疊在咖啡色粗線上，看起來就有邊線）
            var body = kit.svg('ellipse', { 'class': 'balloon-body' }, gBalloon);
            var shine = kit.svg('ellipse', { 'class': 'balloon-shine' }, gBalloon);
            var knot = kit.svg('polygon', { 'class': 'balloon-knot' }, gBalloon);
            var pieces = kit.svg('g', {}, svg);

            /* 顏色：亮度越高越淡，cue（0～1）代表進度線索 */
            function color(lightPct) { return 'hsl(4, 92%, ' + lightPct.toFixed(1) + '%)'; }

            /* 畫氣球：r 半徑，jx/jy/js 是晃動，cue 是顏色線索 */
            /* 畫氣球：r 半徑，jx/jy/js 晃動，cue 顏色線索 0~1 */
            function drawBalloon(r, jx, jy, js, cue) {
                var rx = r * js, ry = r * 1.15 * js;
                var cy = BASE_Y - ry * 0.25;
                body.setAttribute('cx', CX + jx); body.setAttribute('cy', cy + jy);  /* setAttribute：設定元素的 HTML 屬性（例如 aria-label、data-xxx） */
                body.setAttribute('rx', rx.toFixed(2)); body.setAttribute('ry', ry.toFixed(2));
                body.setAttribute('fill', color(52 + 22 * cue));
                /* 光滑表面的亮光點：左上方一顆斜斜的白色橢圓（大小跟著氣球一起變） */
                var hx = CX + jx - rx * 0.44, hy = cy + jy - ry * 0.46;
                shine.setAttribute('cx', hx.toFixed(2)); shine.setAttribute('cy', hy.toFixed(2));
                shine.setAttribute('rx', (rx * 0.13).toFixed(2)); shine.setAttribute('ry', (ry * 0.21).toFixed(2));
                shine.setAttribute('transform', 'rotate(40 ' + hx.toFixed(2) + ' ' + hy.toFixed(2) + ')');
                var ky = cy + jy + ry;
                knot.setAttribute('points', (CX + jx - 9) + ',' + (ky + 12) + ' ' + (CX + jx + 9) + ',' + (ky + 12) + ' ' + (CX + jx) + ',' + (ky - 2));
                if (pump) string.setAttribute('d', 'M ' + (CX + jx) + ' ' + (ky + 10) + ' C ' + (CX + jx - 6) + ' ' + (ky + 70) + ' ' + (CX - 30) + ' 590 262 574'), tube.setAttribute('d', string.getAttribute('d'));     // 主題：線換成接到打氣筒的管子
                else string.setAttribute('d', 'M ' + (CX + jx) + ' ' + (ky + 12) + ' q -14 40 8 70 t -4 90');
            }
            drawBalloon(R0, 0, 0, 1, 0);

            /* 每個畫面更新：位置微微晃動、顏色線索隨進度加雜訊 */
            /* ─── 每影格：位置晃動、顏色線索 ─── */
            function frame(now) {
                if (state !== 'blow') return false;
                var t = (now - tDown) / 1000;
                var amp = jitterAmp(t);
                var jx = (Math.random() - 0.5) * 2 * amp, jy = (Math.random() - 0.5) * 2 * amp;
                var js = 1 + (Math.random() - 0.5) * 0.02 * (1 + t / T_FULL * 2);
                if (now - lastNoiseAt > 220) { cueNoise = (Math.random() - 0.5) * 2 * CUE_NOISE; lastNoiseAt = now; }
                var cue = kit.clamp(t / burstT + cueNoise, 0, 1);  /* kit.clamp(值, 最小, 最大)：把數值限制在範圍內（太小就取最小、太大就取最大） */
                drawBalloon(radiusAt(t), jx, jy, js, cue);
                if (pump) pump(0.5 - 0.5 * Math.cos(t * 18));          // 踏板快速上下踩
            }

            /* kit.hold：「按住／放開」的輸入處理，切到背景或失焦一律視為放開 */
            var holder = kit.hold(field, {
                enabled: function () { return state === 'ready'; },
                down: function (e) {
                    state = 'blow';
                    tDown = kit.evT(e) || performance.now();  /* performance.now()：高精度的時間（毫秒），計時用 */
                    hint.textContent = '';              /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
                    Sfx.inflateStart();
                    my.loop(frame);                     /* my.loop(函式)：每個畫面更新（約每秒 60 次）就執行一次函式；函式回傳 false 就停止 */
                    /* 保底：用 setTimeout 準時爆，不靠 rAF（分頁在背景時 rAF 會被暫停） */
                    /* 保底：用 setTimeout 準時爆，不靠 rAF */
                    R.burstTimer = my.after(burstT * 1000, function () { if (state === 'blow') finish(burstT, true); });
                    /* rAF 被暫停時也要有東西在動：每 50ms 補畫一次 */
                    /* rAF 被暫停時也要有東西在動：每 50ms 補畫一次 */
                    (function again() { my.after(50, function () { if (state === 'blow') { frame(performance.now()); again(); } }); })();
                },
                up: function (e, reason) {
                    if (state !== 'blow') return;
                    var now = e ? kit.evT(e) : performance.now();
                    finish((now - tDown) / 1000, false);
                }
            });
            my.onDispose(function () { holder.destroy(); Sfx.inflateStop(); });
            /* 操作提示（只在第一次進遊戲時）：手指按住不放 → 「請持續按住螢幕」，放在場地下方 */
            if (Reaction.kit.once('balloon.hint')) Reaction.kit.hintOn(root, field, { mode: 'hold', fy: 0.82, text: '請持續按住螢幕' });  /* kit.once(key)：同一個頁面只有第一次回傳 true（用來讓提示只出現一次） */
            /* 開場示範：打氣筒自己踩兩下，氣球跟著鼓一點點又縮回去，讓玩家知道「按住＝打氣」 */
            if (pump) Skin.intro(my, 'balloon', 450, function (fx) {
                var o = Skin.at(svg), k = svg.clientWidth && svg.clientHeight ? Math.min(svg.clientWidth / 400, svg.clientHeight / 600) : 1, ox = o.x + (svg.clientWidth - 400 * k) / 2, oy = o.y + (svg.clientHeight - 600 * k) / 2;
                fx.play(1900, function (x, p) {
                    if (state !== 'ready') return false;
                    var c = 0.5 - 0.5 * Math.cos(p * Math.PI * 4); pump(c); drawBalloon(R0 * (1 + 0.2 * Math.sin(p * Math.PI)), 0, 0, 1, 0);
                    x.translate(ox, oy); x.scale(k, k); Skin.ring(x, 316, 542, 84, (p * 2) % 1);        // 打氣筒外面的圓圈：踩一下、擴大一圈
                    if (p > 0.96) { pump(0); drawBalloon(R0, 0, 0, 1, 0); }
                });
            });

            /* 結算：burst 為 true 表示氣球爆了 */
            function finish(t, burst) {
                if (state !== 'blow') return;
                state = 'result';
                my.cancel(R.burstTimer);
                Sfx.inflateStop();
                tHeld = burst ? burstT : Math.max(0, t);
                var burstNow = burst || tHeld >= burstT;
                if (burstNow) {
                    Sfx.play('pop');                    /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
                    explode();
                    lion(true, 0);
                    my.after(kit.endWait(window.Skin ? 1700 : 1100), function () { showResult(0, true); });
                } else {
                    /* 沒爆：容量＝放手那一刻對應的容量 */
                    var cap = capacityAt(tHeld * speed);
                    drawBalloon(radiusAt(tHeld), 0, 0, 1, kit.clamp(tHeld / burstT, 0, 1));
                    hint.textContent = '放手了！看看容量…';
                    lion(false, cap / BB.capBurst);
                    if (window.Skin) { pump(0); Skin.fx().rain('confetti', { n: 46, s: [8, 14] }); }
                    my.after(500, function () { showResult(cap, false); });
                }
                G.debug.last = { held: tHeld, burst: burstNow, burstT: burstT, speed: speed, cap: burstNow ? 0 : capacityAt(tHeld * speed) };
            }

            /* 爆炸動畫：14 片碎片往四周飛散（CSS transition 做出飛出去的效果） */
            function explode() {
                gBalloon.style.display = 'none';
                string.style.display = 'none'; if (tube) tube.style.display = 'none';
                var r = radiusAt(burstT), cy = BASE_Y - r * 1.15 * 0.25;
                if (window.Skin) {                      // 主題：「砰」的白煙＋破掉的橡膠片往外噴
                    var c0 = Skin.at(field, 0.5, 0.47), fx = Skin.fx();
                    fx.play(420, function (x, p) { x.globalAlpha = 1 - p; Skin.star(x, c0.x, c0.y, 90 + 190 * Skin.out(p), 12, 0.7, p); Skin.box(x, '#fff6dc', 4); });
                    fx.burst('petal', c0.x, c0.y, { n: 26, cs: ['#e8705f', '#e23b30'], s: [10, 24], v: [260, 640], life: [0.8, 1.4] });
                }
                for (var i = 0; i < 14; i++) {
                    var a = (i / 14) * Math.PI * 2 + Math.random() * 0.4, d = r * (0.8 + Math.random() * 1.2);
                    var p = kit.svg('polygon', { 'class': 'balloon-piece', points: '0,-14 12,10 -10,12' }, pieces);
                    p.style.transformOrigin = '0 0';
                    p.setAttribute('transform', 'translate(' + CX + ' ' + cy + ')');
                    p.style.transition = 'transform 0.8s cubic-bezier(.1,.7,.3,1), opacity 0.8s ease';
                    (function (p, a, d) { setTimeout(function () { p.setAttribute('transform', 'translate(' + (CX + Math.cos(a) * d) + ' ' + (cy + Math.sin(a) * d) + ') rotate(' + (Math.random() * 360) + ')'); p.style.opacity = '0.1'; }, 20); })(p, a, d);  /* setTimeout(函式, 毫秒)：過一段時間後執行一次函式 */
                }
            }

            /* 顯示結果卡片，並把數字從 0 數上來 */
            function showResult(cap, burst) {
                var maxCap = BB.capBurst;
                var isNew = !burst && Reaction.setBest(ID, cap, function (v, b) { return v > b; });
                ctx.setMeta(kit.meta([fmtBest(Reaction.getBest(ID))]));
                var frac = burst ? 0 : cap / maxCap;
                /* 結算畫面上的成績類數字（撐了幾秒、氣球的爆破時間、拿到極限的幾 %）：4 位小數、第 3／4 位不為 0，各產生一次。
                   爆破時間是遊戲藏起來的亂數、結算才揭曉，玩家無從驗證，所以也照規則偽造尾數；
                   「撐了幾秒」不能超過顯示出來的爆破時間（沒爆就代表沒超過） */
                var burstShown = Leaderboard.fake4(burstT);
                var heldShown = burst ? burstShown : Math.min(Leaderboard.fake4(tHeld), burstShown);
                var fracShown = Leaderboard.fake4(frac * 100);
                console.log('吹氣球：實際撐了 ' + tHeld.toFixed(6) + ' 秒（爆破 ' + burstT.toFixed(6) + ' 秒）、拿到極限的 ' + (frac * 100).toFixed(6) + '% → 顯示 ' + heldShown.toFixed(4) + ' 秒、爆破 ' + burstShown.toFixed(4) + ' 秒、' + fracShown.toFixed(4) + '%');
                var lines = [
                    burst ? '按太久了，氣球在 ' + burstShown.toFixed(4) + ' 秒爆掉' : '你撐了 ' + heldShown.toFixed(4) + ' 秒',
                    '這局灌氣比標準' + (speed >= 1 ? '快 ' : '慢 ') + (Math.abs(speed - 1) * 100).toFixed(0) + '%，最多撐到 ' + burstShown.toFixed(4) + ' 秒，總容量 ' + fmtNum(maxCap)  /* Math.abs：取絕對值（去掉負號） */
                ];
                if (!burst) lines.push('拿到極限的 ' + fracShown.toFixed(4) + '%');
                state = 'result';
                kit.result(root, {            /* kit.result：顯示結算卡片（成績、評語、再玩一次…），並自動記最佳紀錄、送世界排行榜 */
                    score: burst ? null : Math.round(cap),        /* 世界排行榜成績：畫面上看到的整數容量；爆掉不算成績（null 不送） */
                    num: '0', label: burst ? '砰！氣球爆了' : rating(frac),
                    lines: lines, isNew: isNew, sfx: burst ? 'fail' : (frac >= 0.8 ? 'perfect' : 'win'), onAgain: round,
                    onOpen: countUp
                });
                /* 彈窗出現的那一刻（舞獅表演完）：數字從 0 數上來 */
                function countUp(res) {
                var numEl = res.querySelector('.rx-result__num');  /* querySelector：用 CSS 選擇器在網頁裡找元素 */
                if (!burst && numEl) {
                    var t0 = performance.now(), dur = 900;
                    /* my.tween 在 900 毫秒內逐步改變數字，easeOutCubic 讓速度先快後慢 */
                    my.tween(dur, function (e) { numEl.textContent = fmtNum(cap * e); }, kit.easeOutCubic);  /* my.tween(毫秒, 函式)：動畫補間：在這段時間內，函式每一幀會收到 0→1 的進度 */
                }
                }
            }

            /* G.debug：測試用後門 */
            G.debug = {
                burstT: burstT,
                speed: speed,
                capBurst: BB.capBurst,
                last: null,
                state: function () { return { state: state, burstT: burstT, speed: speed, capBurst: BB.capBurst }; },
                /* 模擬按住 sec 秒後放手（用 setTimeout，不真的按） */
                hold: function (sec) {
                    if (state !== 'ready') return state;
                    state = 'blow'; tDown = performance.now(); hint.textContent = '';
                    my.loop(frame);
                    R.burstTimer = my.after(burstT * 1000, function () { if (state === 'blow') finish(burstT, true); });
                    my.after(sec * 1000, function () { if (state === 'blow') finish((performance.now() - tDown) / 1000, false); });
                    return 'blow';
                }
            };
        }

        round();
    }

    /* ═══ 主題外觀（V1.73）：生日派對打氣筒 ═══
       按住畫面＝踩打氣筒，空氣順著管子灌進氣球；放手時吉祥物舞獅跳出來歡呼，爆掉了就被炸暈。
       flat: true＝純色模式：全部用純色塊＋咖啡色邊線，沒有漸層、陰影、暈光。 */
    var SKIN = {
        ink: 'dark', flat: true,
        bg: function (x, W, H) {
            var S = Skin; x.fillStyle = '#fdf6e2'; x.fillRect(0, 0, W, H);
            x.fillStyle = '#fcf1d6'; for (var i = 0; i < W; i += 100) x.fillRect(i, 0, 50, H);       // 牆上的寬條紋壁紙（很淡）
            S.side(function () {                                                                  // 三角旗、桌子、蛋糕、禮物都是配角：細線＋淡彩（主角是氣球）
            S.bunting(x, -10, 62, W + 10, 58, 46, 9, ['#e8705f', '#f8cf57', '#7cc48a', '#6fa8dc'], 19);
            /* 桌子與桌上的杯子蛋糕、禮物 */
            S.wood(x, 0, H - 96, W, 96, { c: '#f3e2c4', line: '#e0c9a3', n: 3 }); S.line(x, [[0, H - 96], [W, H - 96]], S.INK, 1.5, 'butt');
            cupcake(x, 74, H - 66, 1.05); gift(x, 150, H - 58, 0.8, '#6fa8dc', '#fff6dc'); gift(x, 474, H - 66, 0.7, '#7cc48a', '#f8cf57');
            });
        }
    };
    /* 杯子蛋糕：紙杯＋三層奶油＋櫻桃 */
    function cupcake(x, px, py, s) {
        Skin.at0(x, px, py, 0, s, function () {
            var S = Skin; S.poly(x, [[-26, -8], [26, -8], [19, 30], [-19, 30]]); S.box(x, '#e9a866', 3);
            [-13, 0, 13].forEach(function (i) { S.line(x, [[i * 1.05, -4], [i * 0.8, 29]], S.INK, 1, 'butt'); });
            [[0, -14, 30, 13], [0, -27, 23, 12], [0, -39, 14, 10]].forEach(function (q) { S.ell(x, q[0], q[1], q[2], q[3]); S.box(x, '#f9bccb', 3); });
            S.circ(x, 0, -52, 7); S.box(x, '#e8705f', 3);
            [[-16, -15, '#f8cf57'], [9, -28, '#6fa8dc'], [13, -12, '#7cc48a'], [-9, -30, '#fff6dc']].forEach(function (q) { S.circ(x, q[0], q[1], 2.6); x.fillStyle = S.tone(q[2]); x.fill(); });
        });
    }
    /* 禮物盒：盒身＋盒蓋＋緞帶＋蝴蝶結（c 盒子、r 緞帶的顏色） */
    function gift(x, px, py, s, c, r) {
        Skin.at0(x, px, py, 0, s, function () {
            var S = Skin;[-1, 1].forEach(function (d) { S.ell(x, d * 11, -36, 11, 7.5, d * 0.5); S.box(x, r, 3.4); });
            x.beginPath(); x.rect(-28, -16, 56, 44); S.box(x, c, 3.4); x.beginPath(); x.rect(-6, -16, 12, 44); S.box(x, r, 2.6);
            S.rr(x, -33, -28, 66, 14, 2); S.box(x, c, 3.4); x.beginPath(); x.rect(-6, -28, 12, 14); S.box(x, r, 2.6);
        });
    }
    /* 腳踏打氣筒：兩片踏板＋中間的風箱；風箱會被上下壓扁，所以邊線畫在每一摺上（400×600 的 SVG 座標） */
    /* 打氣筒是配角：三個零件都包在 S.side 裡，細線＋淡彩 */
    function pumpBase(x) { var S = Skin; S.side(function () { S.rr(x, 6, 66, 116, 16, 8); S.box(x, '#6fa8dc', 3.4); }); }
    function pumpBellows(x, w, h) { var S = Skin; S.side(function () { for (var i = 0; i < 4; i++) { S.rr(x, i % 2 ? 11 : 15, i * h / 4 + 1, i % 2 ? w - 22 : w - 30, h / 4 - 1, 4); S.box(x, '#f8cf57', 3); } }); }
    function pumpTop(x) { var S = Skin; S.side(function () { S.rr(x, 4, 6, 120, 15, 7); S.box(x, '#e8705f', 3.4);[34, 49, 64, 79, 94].forEach(function (i) { S.line(x, [[i, 10], [i, 17]], S.INK, 1.2); }); }); }
    /* 吉祥物舞獅（js/mascot.js）看結果出場。
       爆掉：氣球不見了、中間空出來，舞獅站在正中央大大一隻，先嚇一跳、再昏倒；
       放手：氣球還在，舞獅站在左下角小一點，先歪頭等容量揭曉，再依「拿到極限的幾成」換表情（跟結算的評語同一套門檻，見 rating） */
    function lion(burst, frac) {
        if (!window.Skin || !window.Mascot) return;
        var fx = Skin.fx();
        if (burst) { Reaction.kit.ownLion(fx, { h: 330 }); return; }
        Reaction.kit.ownLion(fx, { x: 92, h: 224 });
    }
    /* ═══ 主題外觀結束 ═══ */

    /* 遊戲身分證 */
    var G = {
        skin: SKIN,                       // 主題外觀（背景與文字顏色；js/skin.js）
        id: ID,
        name: '吹氣球',
        rule: '**按住畫面開始充氣，放手就結算氣球的「容量」**。畫面上不會顯示任何數字，氣球還會一直晃動干擾你，而且每一局灌氣的快慢都不一樣，只能憑感覺決定什麼時候放手。**吹太久氣球會爆**，爆了就是 0 分。每局只有一次機會！',
        mount: mount,
        /* 世界排行榜的成績規格 */
        score: SCORE,
        /* test 匯出純函式給 Node 自動測試 */
        test: { capacityAt: capacityAt, capOfFrames: capOfFrames, radiusAt: radiusAt, jitterAmp: jitterAmp, makeBurst: makeBurst, rating: rating, SPEED_MIN: SPEED_MIN, SPEED_MAX: SPEED_MAX, TAU_BURST: TAU_BURST, CAP_TOL: CAP_TOL, T_FULL: T_FULL, FPS: FPS }
    };
    /* 登記到遊戲清單 */
    Reaction.register(G);
})();
