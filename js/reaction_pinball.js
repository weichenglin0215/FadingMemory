/* ═══════════════════════════════════════════════════════════════════
   reaction_pinball.js — 秒反應・彈珠檯
   樣式：css/games/reaction_pinball.css（這款專屬的 class 一律以「pinball-」開頭）
   按住檯子左右拖曳瞄準，手指放開才在那個左右位置投下一顆彈珠；彈珠撞著釘子掉進底下的收集格。
   按著的時候，檯面上緣顯示那顆珠子，珠子下緣往最上面那排釘子畫一條白色細線（落點提示，長度見 AIM_LINE）。
   **每一格都至少要有一顆彈珠**才過關：一填滿就過關（不用把珠子用完）；珠子投完還有空格就失敗。
   ───────────────────────────────────────────────────────────────────
   【版面】檯面大小、釘子的高度、收集格高度，都跟「看不到彈珠」（js/reaction_bounce.js）一樣；釘子往兩側拉開的幅度
     跟著各自的珠子大小走（EDGE_GAP_D）。另一個差別是釘子排數：難度低的關卡只有最下面那一排，之後往上加（看不到彈珠固定 8 排）。
   【難度】每三關一輪：收集格 3 → 5 → 7（珠子 4 → 7 → 10 顆）；每走完一輪，釘子多一排。
     第 1～3 關 1 排、第 4～6 關 2 排、第 7～9 關 3 排……到 8 排為止。
   【怎麼做的】放珠子的那一刻就把整段路徑先算好（固定時間步長，不受畫面更新快慢影響），再照著播放；
     已經停在格子裡的珠子是固定的障礙物：新的珠子會撞到它、疊在上面，或被彈到別的格子，不會重疊。
     初速帶一點點左右抖動（VX_JITTER），同一個位置放兩次不會每次都一模一樣。
   【過關】先用慢動作重播最後一顆珠子的最後三秒（做法跟看不到彈珠一樣），再跳「通過第 N 關！」（kit.passCard）。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    'use strict';
    var ID = 'pinball';
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 30 };
    var h = UI.h, kit = Reaction.kit;

    /* ═══ 可以自己調的參數 ═══ */
    var SLOT_CYCLE = [3, 5, 7];                 /* 三關一輪的收集格數 */
    var BALL_CYCLE = [4, 7, 10];                /* 對應的珠子顆數 */
    var LEVELS_PER_ROW = 3;                     /* 幾關多一排釘子 */
    var MAX_LEVEL = 24;
    var TIME_S = 90;                            /* 每一關的時間（秒）；時間到，手上剩下的珠子就不能投了，直接結算 */
    var EDGE_GAP_D = 1 / 3;                     /* 最旁邊的釘子跟檯面邊緣的空隙＝珠子直徑的幾倍（小於 1：珠子不會卡在牆和釘子中間） */

    /* 彈力（碰撞後速度剩幾成）。釘子原本 0.5，V1.70 依玩家意見降成 66% ＝ 0.33 */
    var E_PEG = 0.33;                           /* 釘子 */
    var E_WALL = 0.6;                           /* 左右牆 */
    var E_DIV = 0.5;                            /* 收集格的隔板 */
    var E_BALL = 0.45;                          /* 停在格子裡的珠子 */
    var E_FLOOR = 0.3;                          /* 檯面最下緣 */
    var G_FALL = 1500;                          /* 重力（px/秒²） */
    var VX_JITTER = 14;                         /* 放下時左右抖動的最大速度（px/秒） */

    var BALL_R = 17;                            /* 珠子半徑 */
    var AIM_LINE = 0.75;                        /* 瞄準白線的長度：珠子下緣到最上面那排釘子距離的幾成（上端固定在珠子下緣） */

    /* 過關的慢動作重播 */
    var REPLAY_S = 3;                           /* 重播最後一顆珠子的最後幾秒 */
    var REPLAY_SPEED = 0.35;                    /* 播放速度（0.35＝慢到三分之一，跟看不到彈珠一樣） */
    var REPLAY_MIN_MS = 1800, REPLAY_MAX_MS = 6500;  /* 慢動作最短／最長（毫秒） */
    var REPLAY_LEAD_MS = 600;                   /* 重播開始前先停一下，讓眼睛找到珠子 */

    /* ── 版面：以下跟「看不到彈珠」一樣（改這裡就跟它不一樣了） ── */
    var BW = 448, BH = 560;                     /* 檯面大小 */
    var PEG_W = 64;                             /* 同一排釘子的左右間隔 */
    var ROW_GAP = 52, TOP_Y = 70, ALL_ROWS = 8; /* 排距、最上面那排的高度、全部排數 */
    var PEG_R = 4, DIV_R = 2;                   /* 釘子半徑、隔板粗細的一半 */
    var SLOT_H = 60;                            /* 收集格高度 */
    var DIV_Y = BH - SLOT_H;
    var ROW0_Y = TOP_Y + (ALL_ROWS - 1) * ROW_GAP;  /* 最下面那一排釘子的高度 */
    var DROP_Y = BALL_R + 4;                    /* 珠子出現的高度 */
    var HIT_DOT_R = 9, HIT_FLASH_S = 0.18;      /* 撞到釘子時的綠色光點：大小、珠子離開後再亮幾秒 */
    var DT = 1 / 240, MAX_SIM_S = 12;
    var SOFT_V = 45;                            /* 撞擊速度比這個慢就不反彈（停在珠子上時不會一直抖） */
    var STUCK_S = 1.2;                          /* 沒有東西托住、又超過這麼久（秒）沒有再往下掉，才算卡住 */

    /* ── 純函式 ── */
    function plan(level) {
        var i = (Math.max(1, level) - 1) % 3;
        var rows = Math.min(ALL_ROWS, Math.floor((Math.max(1, level) - 1) / LEVELS_PER_ROW) + 1);
        return { level: level, slots: SLOT_CYCLE[i], balls: BALL_CYCLE[i], rows: rows };
    }
    /* 釘子的左右位置：以檯面中線為準往兩側平均拉開，讓最旁邊那根跟邊緣的空隙剛好是 EDGE_GAP_D 倍的珠子直徑 */
    var PEG_SPREAD = (BW / 2 - (2 * BALL_R * EDGE_GAP_D + PEG_R)) / (BW / 2 - PEG_W / 2);
    function pegX(x) { return BW / 2 + (x - BW / 2) * PEG_SPREAD; }
    /* 釘子：取「看不到彈珠」那 8 排裡最下面的 rows 排。由上往下數第 1、3、5、7 排 7 根（原位置 (k+0.5)×64），其他排 6 根（k×64），再往兩側拉開 */
    function makePegs(rows) {
        var pegs = [];
        for (var r = ALL_ROWS - rows; r < ALL_ROWS; r++) {
            var y = TOP_Y + r * ROW_GAP;
            if (r % 2 === 0) for (var k = 0; k < BW / PEG_W; k++) pegs.push({ x: pegX((k + 0.5) * PEG_W), y: y, row: r });
            else for (var j = 1; j < BW / PEG_W; j++) pegs.push({ x: pegX(j * PEG_W), y: y, row: r });
        }
        return pegs;
    }
    /* 模擬一顆珠子。rest：已經停在檯子上的珠子 [{x, y}]（固定不動的障礙物）。
       回傳 { xs, ys（每 DT 一個取樣點）, x, y（停下的位置）, slot, t（停穩的時間，秒）, tStop（最後一次明顯移動的時間）,
       hits（碰到釘子的時段 [{i, t0, t1}]）, settled（false＝超過 MAX_SIM_S 還沒停） } */
    function simulate(x0, vx0, slots, pegs, rest) {
        rest = rest || [];
        var x = kit.clamp(x0, BALL_R, BW - BALL_R), y = DROP_Y, vx = vx0, vy = 0, t = 0, W = BW / slots;
        var xs = [x], ys = [y], hits = [], lastHit = {}, markX = x, markY = y, held = false, leaning = false, settled = false, lowY = y, lowT = 0;
        /* 撞上一個圓（中心 px,py、半徑 r）：重疊就推出去，正在靠近就反彈。沒碰到回傳 null，碰到回傳「往上托的程度」（法線的 y，負的＝從下面托住） */
        function bump(px, py, r, e) {
            var rr = BALL_R + r;
            if (Math.abs(py - y) > rr) return null;
            var dx = x - px, dy = y - py, d2 = dx * dx + dy * dy;
            if (d2 >= rr * rr) return null;
            var d = Math.sqrt(d2) || 1e-6, nx = dx / d, ny = dy / d, vn = vx * nx + vy * ny;
            x = px + nx * rr; y = py + ny * rr;
            if (vn < 0) { var k = vn < -SOFT_V ? 1 + e : 1; vx -= k * vn * nx; vy -= k * vn * ny; }
            return ny;
        }
        /* 隔板、停住的珠子、牆、底：解一次重疊。回傳有沒有被托住 */
        function solids() {
            var up = false, i, n;
            for (i = 1; i < slots; i++) bump(i * W, kit.clamp(y, DIV_Y, BH), DIV_R, E_DIV);
            for (i = 0; i < rest.length; i++) {
                n = bump(rest[i].x, rest[i].y, BALL_R, E_BALL);
                if (n !== null) leaning = true;                     /* 靠著停住的珠子（不一定托得住） */
                if (n !== null && n < -0.2) up = true;
            }
            if (x < BALL_R) { x = BALL_R; if (vx < 0) vx = -vx * E_WALL; }
            if (x > BW - BALL_R) { x = BW - BALL_R; if (vx > 0) vx = -vx * E_WALL; }
            if (y >= BH - BALL_R) { y = BH - BALL_R; if (vy > 0) vy = vy > SOFT_V ? -vy * E_FLOOR : 0; up = true; }
            return up;
        }
        var max = Math.round(MAX_SIM_S / DT);
        for (var step = 0; step < max; step++) {
            vy += G_FALL * DT; x += vx * DT; y += vy * DT;
            for (var i = 0; i < pegs.length; i++) {
                if (bump(pegs[i].x, pegs[i].y, PEG_R, E_PEG) === null) continue;
                var h1 = lastHit[i] == null ? null : hits[lastHit[i]];
                if (h1 && t + DT - h1.t1 < 0.03) h1.t1 = t + DT;                    /* 一直貼著同一根釘子：延長同一段 */
                else { lastHit[i] = hits.length; hits.push({ i: i, t0: t + DT, t1: t + DT }); }
            }
            var up = solids();
            if (solids()) up = true;            /* 再解一次：同時碰到好幾樣東西時，才不會留下重疊 */
            if (up) { held = true; vx *= 1 - 3 * DT; }      /* 靠在珠子或底上：有一點摩擦力 */
            t += DT; xs.push(x); ys.push(y);
            /* 保險：卡在釘子或隔板尖上（停住或原地晃）才往中央推一下。慢慢滾下釘頂不到 1 秒，不推——
               玩家意見：被看不見的力量推走，感覺遊戲作弊 */
            if (up || y > lowY + 3) { lowY = y; lowT = t; }
            else if (t - lowT > STUCK_S && y < DIV_Y) { vx = (x < BW / 2 ? 1 : -1) * 170; vy = -60; lowT = t; }
            if (step % 48 === 47) {             /* 每 0.2 秒看一次 */
                /* 被托著、或靠著別的珠子（例如夾在隔板尖和珠子中間），而且幾乎沒動：停穩了 */
                if ((held || leaning) && Math.abs(x - markX) < 1.5 && Math.abs(y - markY) < 1.5) { settled = true; break; }
                markX = x; markY = y; held = false; leaning = false;
            }
        }
        var n = xs.length - 1, k = n;
        while (k > 0 && Math.abs(xs[k - 1] - x) < 0.8 && Math.abs(ys[k - 1] - y) < 0.8) k--;
        return { xs: xs, ys: ys, x: x, y: y, t: t, tStop: k * DT, hits: hits, settled: settled, slot: Math.max(0, Math.min(slots - 1, Math.floor(x / W))) };
    }
    /* 時間 t（秒）時珠子的位置（兩個取樣點之間直線內插） */
    function pathAt(sim, t) {
        var last = sim.xs.length - 1, f = Math.max(0, t) / DT, i = Math.min(last, Math.floor(f)), j = Math.min(last, i + 1), u = f - i;
        return { x: sim.xs[i] + (sim.xs[j] - sim.xs[i]) * u, y: sim.ys[i] + (sim.ys[j] - sim.ys[i]) * u };
    }
    /* 時間 t 有哪些釘子要亮著（回傳釘子編號） */
    function activeHits(sim, t) {
        var out = [];
        sim.hits.forEach(function (h2) { if (t >= h2.t0 && t < h2.t1 + HIT_FLASH_S) out.push(h2.i); });
        return out;
    }
    /* 軌跡線的點：從 tFrom 到 tTo */
    function trailPoints(sim, tFrom, tTo) {
        var pts = [], p = pathAt(sim, tFrom), i;
        pts.push(p.x.toFixed(1) + ',' + p.y.toFixed(1));
        for (i = Math.floor(tFrom / DT) + 1; i * DT < tTo && i < sim.xs.length; i += 4) pts.push(sim.xs[i].toFixed(1) + ',' + sim.ys[i].toFixed(1));
        p = pathAt(sim, tTo);
        pts.push(p.x.toFixed(1) + ',' + p.y.toFixed(1));
        return pts.join(' ');
    }
    /* 重播哪一段、放多久：最後 REPLAY_S 秒，用 REPLAY_SPEED 倍速，長度夾在最短與最長之間 */
    function replayPlan(sim) {
        var to = sim.tStop, from = Math.max(0, to - REPLAY_S);
        return { from: from, to: to, ms: Math.round(Math.max(REPLAY_MIN_MS, Math.min(REPLAY_MAX_MS, (to - from) / REPLAY_SPEED * 1000))) };
    }
    /* 點擊位置（螢幕座標）換成檯面座標。box＝檯面底板「現在畫在螢幕上」的矩形（getBoundingClientRect，含整個舞台的縮放）。
       V1.72（玩家回報：只能投在左邊 2/3）：以前用 svg.getScreenCTM()，iPhone／iPad 的 Safari 不會把舞台的 CSS 縮放算進去 */
    function boardPoint(clientX, clientY, box) {
        return { x: (clientX - box.left) / box.width * BW, y: (clientY - box.top) / box.height * BH };
    }
    function emptySlots(counts) { var out = []; counts.forEach(function (n, i) { if (!n) out.push(i); }); return out; }

    function rating(n) {
        if (n >= MAX_LEVEL) return '全部通關！彈珠檯之王！';
        if (n >= 15) return '彈無虛發！';
        if (n >= 9) return '手感很好！';
        if (n >= 3) return '抓到訣竅了！';
        return '再試一次，每一格都要照顧到！';
    }

    /* ── 畫面 ── */
    function mount(root, ctx) {
        kit.run(root, ctx, {
            id: ID, G: G, maxLevel: MAX_LEVEL, goodAt: 6, stageClass: 'pinball-stage', tip: true,
            numText: function (v) { return v + ' 關'; },
            rating: rating,
            setup: setup
        });
    }
    function setup(api) {
        var stage = api.stage, my = api.my, q = plan(api.level), pegs = makePegs(q.rows), W = BW / q.slots;
        var counts = [], rest = [], i, left = q.balls, flying = null, last = null, done = false, timeUp = false;
        for (i = 0; i < q.slots; i++) counts.push(0);
        var field = h('div', { 'class': 'pinball-field' });
        stage.appendChild(field);
        var svg = kit.svg('svg', { 'class': 'pinball-svg', viewBox: '0 0 ' + BW + ' ' + BH, preserveAspectRatio: 'xMidYMid meet' }, field);
        var board = kit.svg('rect', { 'class': 'pinball-board', x: 0, y: 0, width: BW, height: BH, rx: 12 }, svg);
        /* 上方可以放珠子的空白區：到最上面那排釘子為止 */
        var zoneH = TOP_Y + (ALL_ROWS - q.rows) * ROW_GAP - BALL_R - PEG_R - 6;
        kit.svg('rect', { 'class': 'pinball-zone', x: 6, y: 6, width: BW - 12, height: Math.max(56, zoneH - 6), rx: 10 }, svg);
        var zoneT = kit.svg('text', { 'class': 'pinball-zone__t', x: BW / 2, y: zoneH < 90 ? 42 : 64, 'text-anchor': 'middle' }, svg);
        zoneT.textContent = '左右拖曳，放開投珠';
        var slotBg = [], slotTxt = [];
        for (i = 0; i < q.slots; i++) {
            slotBg.push(kit.svg('rect', { 'class': 'pinball-slot', x: i * W + 3, y: DIV_Y + 4, width: W - 6, height: SLOT_H - 8, rx: 8 }, svg));
            var tx = kit.svg('text', { 'class': 'pinball-slot__n', x: (i + 0.5) * W, y: DIV_Y + SLOT_H / 2 + 7, 'text-anchor': 'middle' }, svg);
            tx.textContent = '空';
            slotTxt.push(tx);
        }
        for (i = 1; i < q.slots; i++) kit.svg('line', { 'class': 'pinball-div', x1: i * W, y1: DIV_Y, x2: i * W, y2: BH }, svg);
        /* 瞄準中的珠子與落點細線（手指按著才顯示）：線從珠子下緣往下，長度是到最上面那排釘子的 AIM_LINE 成。畫在釘子之前，不會蓋住釘子 */
        var aimLayer = kit.svg('g', { 'class': 'pinball-aim' }, svg);
        var lineTop = DROP_Y + BALL_R, lineEnd = lineTop + (TOP_Y + (ALL_ROWS - q.rows) * ROW_GAP - lineTop) * AIM_LINE;
        var aimLine = kit.svg('line', { 'class': 'pinball-aim__line', x1: 0, x2: 0, y1: lineTop, y2: lineEnd }, aimLayer);
        var aimBall = kit.svg('circle', { 'class': 'pinball-aim__ball', cx: 0, cy: DROP_Y, r: BALL_R }, aimLayer);
        var aimId = null, aimX = BW / 2;            /* aimId：正在瞄準的那根手指（null＝沒有按著）；aimX：瞄準的左右位置 */
        pegs.forEach(function (p) { kit.svg('circle', { 'class': 'pinball-peg', cx: p.x, cy: p.y, r: PEG_R }, svg); });
        var trailLayer = kit.svg('g', {}, svg), ballLayer = kit.svg('g', {}, svg), hitLayer = kit.svg('g', {}, svg);
        /* 撞到釘子的綠色光點（跟看不到彈珠一樣），畫在最上層 */
        var hitEls = pegs.map(function (p) { return kit.svg('circle', { 'class': 'pinball-hit', cx: p.x, cy: p.y, r: HIT_DOT_R }, hitLayer); });
        var lit = [];
        function showHits(ids) {
            lit.forEach(function (k) { if (ids.indexOf(k) < 0) hitEls[k].classList.remove('pinball-hit--on'); });
            ids.forEach(function (k) { hitEls[k].classList.add('pinball-hit--on'); });
            lit = ids;
        }
        function setBall(el, x, y) { el.setAttribute('cx', x.toFixed(1)); el.setAttribute('cy', y.toFixed(1)); }
        function tip() { api.setTip(left > 0 ? '還有 ' + left + ' 顆珠子，每一格至少要一顆' : '珠子投完了'); }
        function info() { api.setInfo('珠子 ' + left + '／' + q.balls); }
        tip(); info();

        function canDrop() { return !done && !flying && left > 0 && !api.over; }
        /* 重畫瞄準提示：手指按著、而且現在可以投才顯示（上一顆還在掉的時候按住不放，等它停了就會出現） */
        function paintAim() {
            var on = aimId !== null && canDrop();
            aimLayer.classList.toggle('pinball-aim--on', on);
            if (!on) return;
            aimLine.setAttribute('x1', aimX.toFixed(1)); aimLine.setAttribute('x2', aimX.toFixed(1));
            setBall(aimBall, aimX, DROP_Y);
        }

        /* 過關：慢動作重播最後一顆珠子的最後三秒。回傳整段要多久（毫秒） */
        function replay(b) {
            var r = replayPlan(b.sim), trail = kit.svg('polyline', { 'class': 'pinball-trail', points: '' }, trailLayer), p0 = pathAt(b.sim, r.from);
            setBall(b.el, p0.x, p0.y);
            b.el.classList.remove('pinball-ball--rest');
            showHits([]);
            my.after(REPLAY_LEAD_MS, function () {
                my.tween(r.ms, function (u) {
                    var t = r.from + (r.to - r.from) * u, p = pathAt(b.sim, t);
                    trail.setAttribute('points', trailPoints(b.sim, r.from, t));
                    setBall(b.el, p.x, p.y);
                    showHits(activeHits(b.sim, t));
                }, kit.linear).then(function () { showHits([]); });
            });
            return REPLAY_LEAD_MS + r.ms;
        }
        function settle() {
            if (done) return;
            done = true; api.stopTimer(); paintAim();
            var empty = emptySlots(counts);
            zoneT.textContent = '';
            if (!empty.length) {
                kit.flash(stage, true, my);
                api.setTip(last ? '每一格都有珠子了！慢動作重播最後一球' : '每一格都有珠子！');
                /* 先算過關（重播中按返回也不會少算），重播在換關前的停留時間裡播 */
                api.pass({ delay: last ? replay(last) + 900 : 0 });
                return;
            }
            empty.forEach(function (s) { slotBg[s].classList.add('pinball-slot--bad'); });
            kit.flash(stage, false, my);
            api.setTip((timeUp ? '時間到！' : '') + '有 ' + empty.length + ' 格是空的');
            api.fail({ delay: 2600, lines: ['第 ' + q.level + ' 關：' + q.slots + ' 格裡有 ' + empty.length + ' 格沒有珠子'] });
        }
        /* 珠子停穩了：記到它停的那一格。填滿了就過關；珠子用完（或時間到）就結算 */
        function land(b) {
            var s = b.sim.slot;
            counts[s]++;
            rest.push({ x: b.sim.x, y: b.sim.y });
            slotBg[s].classList.add('pinball-slot--full');
            slotTxt[s].textContent = '';
            setBall(b.el, b.sim.x, b.sim.y);
            b.el.classList.add('pinball-ball--rest');
            flying = null; last = b;
            showHits([]);
            if (window.Sfx) Sfx.play('tap');
            if (!emptySlots(counts).length || left === 0) settle();
            paintAim();
        }
        function newBall(sim) { return { sim: sim, el: kit.svg('circle', { 'class': 'pinball-ball', cx: sim.xs[0], cy: sim.ys[0], r: BALL_R }, ballLayer), t0: null }; }
        function drop(x) {
            if (!canDrop()) return false;
            zoneT.textContent = '';                                 /* 投下第一顆就把「左右拖曳，放開投珠」收掉，免得拿文字的位置當準星 */
            left--; tip(); info();
            var sim = simulate(x, kit.randFloat(-VX_JITTER, VX_JITTER, api.rand), q.slots, pegs, rest);
            var b = flying = newBall(sim);
            my.loop(function (now) {
                if (flying !== b) return false;
                if (b.t0 == null) b.t0 = now;
                var t = (now - b.t0) / 1000;
                if (t >= sim.tStop) { land(b); return false; }
                var p = pathAt(sim, t);
                setBall(b.el, p.x, p.y);
                showHits(activeHits(sim, t));
            });
            return sim;
        }
        /* 手指按下、拖曳只是瞄準（整個場地都可以按），放開才投。指標事件（pointer）：手指與滑鼠通用 */
        function aimAt(e) {
            var box = board.getBoundingClientRect();
            if (box.width) aimX = kit.clamp(boardPoint(e.clientX, e.clientY, box).x, BALL_R, BW - BALL_R);
        }
        field.addEventListener('pointerdown', function (e) {
            e.preventDefault();
            aimId = e.pointerId;                                    /* 兩根手指時以最後按下的那根為準 */
            try { field.setPointerCapture(e.pointerId); } catch (err) { }  /* 手指拖到場地外面，仍然收得到移動與放開 */
            aimAt(e); paintAim();
        });
        field.addEventListener('pointermove', function (e) { if (e.pointerId === aimId) { aimAt(e); paintAim(); } });
        field.addEventListener('pointerup', function (e) {
            if (e.pointerId !== aimId) return;
            aimAt(e); aimId = null; paintAim();
            drop(aimX);
        });
        field.addEventListener('pointercancel', function (e) {      /* 系統中斷了這次觸控（例如跳出通知）：不投 */
            if (e.pointerId === aimId) { aimId = null; paintAim(); }
        });
        api.timer(TIME_S * 1000, function () {
            timeUp = true; left = 0; info(); paintAim();
            if (flying) api.setTip('時間到！等最後這顆停下來'); else settle();        /* 正在掉的那顆照算 */
        });
        if (api.level === 1 && kit.once('pinball.hint')) kit.hintOn(stage, field, { fx: 0.5, fy: 0.16, text: '左右拖曳瞄準，放開投珠' });

        /* 驗證用 */
        function instant(x) {                                   /* 不播動畫，直接放到停下的位置 */
            if (done) return;
            flying = null; left = Math.max(0, left - 1); info();
            land(newBall(simulate(x, 0, q.slots, pegs, rest)));
        }
        api.solve = function () {                                /* 一顆一顆找得到空格的位置放下去；最後一顆照常重播 */
            for (var guard = 0; guard < 40 && !done; guard++) {
                var found = null;
                for (var x = BALL_R; x <= BW - BALL_R && found == null; x += 4) if (!counts[simulate(x, 0, q.slots, pegs, rest).slot]) found = x;
                if (found == null) break;
                left = Math.max(left, 1);
                instant(found);
            }
            if (!done) { for (var s = 0; s < q.slots; s++) counts[s] = counts[s] || 1; left = 0; info(); settle(); }
        };
        api.wrong = function () { left = 0; info(); settle(); };
        api.info = { plan: q, counts: counts, drop: drop, pegs: pegs, rest: rest };
    }

    var G = {
        id: ID,
        name: '彈珠檯',
        rule: '**按住檯子左右拖曳瞄準**，手指放開就在那個左右位置投下一顆彈珠。彈珠撞著釘子掉進下面的收集格，**每一格都有珠子就過關**；珠子用完還有空格就失敗。停在格子裡的珠子會擋住後面的珠子，可以把它彈到別格。每三關收集格 3、5、7 格輪一次（珠子 4、7、10 顆），每輪完一次，**釘子往上多一排**。',
        mount: mount,
        score: SCORE,
        test: {
            plan: plan, boardPoint: boardPoint, makePegs: makePegs, simulate: simulate, pathAt: pathAt, activeHits: activeHits, replayPlan: replayPlan, emptySlots: emptySlots,
            SLOT_CYCLE: SLOT_CYCLE, BALL_CYCLE: BALL_CYCLE, MAX_ROWS: ALL_ROWS, MAX_LEVEL: MAX_LEVEL, TIME_S: TIME_S,
            BW: BW, BH: BH, EDGE_GAP_D: EDGE_GAP_D, BALL_R: BALL_R, PEG_R: PEG_R, DIV_Y: DIV_Y, SLOT_H: SLOT_H, ROW0_Y: ROW0_Y, ROW_GAP: ROW_GAP, DROP_Y: DROP_Y, VX_JITTER: VX_JITTER,
            E_PEG: E_PEG, REPLAY_S: REPLAY_S, REPLAY_MIN_MS: REPLAY_MIN_MS, REPLAY_MAX_MS: REPLAY_MAX_MS
        }
    };
    Reaction.register(G);
})();
