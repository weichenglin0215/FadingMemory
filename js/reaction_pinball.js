/* ═══════════════════════════════════════════════════════════════════
   reaction_pinball.js — 秒反應・彈珠檯
   樣式：css/games/reaction_pinball.css（這款專屬的 class 一律以「pinball-」開頭）
   點檯子上方的空白區，就在那個左右位置放下一顆彈珠；彈珠撞著釘子掉進底下的收集格。
   **每一格都至少要有一顆彈珠**才過關：珠子全部投完之後才結算，只要有一格是空的就失敗。
   ───────────────────────────────────────────────────────────────────
   【難度】每三關一輪：收集格 3 → 5 → 7（珠子 4 → 7 → 10 顆）；每走完一輪，釘子多一排（往上加）。
     第 1～3 關 1 排、第 4～6 關 2 排、第 7～9 關 3 排……到 MAX_ROWS 排為止。
   【怎麼做的】放珠子的那一刻就把整段路徑先算好（固定時間步長，不受畫面更新快慢影響），再照著播放；
     初速帶一點點左右抖動（VX_JITTER），同一個位置放兩次不會每次都一模一樣。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    'use strict';
    var ID = 'pinball';
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 30 };
    var h = UI.h, kit = Reaction.kit;

    /* ── 可以自己調整的參數 ── */
    var SLOT_CYCLE = [3, 5, 7];                 /* 三關一輪的收集格數 */
    var BALL_CYCLE = [4, 7, 10];                /* 對應的珠子顆數 */
    var LEVELS_PER_ROW = 3;                     /* 幾關多一排釘子 */
    var MAX_ROWS = 8;                           /* 釘子最多幾排 */
    var MAX_LEVEL = 24;
    var TIME_S = 60;                            /* 每一關的時間（秒）；時間到，手上剩下的珠子就不能投了，直接結算 */
    var BW = 448, BH = 600;                     /* 檯面大小 */
    var BALL_R = 17, PEG_R = 5, DIV_R = 3;
    var PEG_GAP = 64, ROW_GAP = 48;
    var SLOT_H = 84;                            /* 收集格高度 */
    var DIV_Y = BH - SLOT_H;
    var ROW0_Y = DIV_Y - 46;                    /* 最下面那一排釘子的高度 */
    var DROP_Y = BALL_R + 8;                    /* 珠子出現的高度 */
    var G_FALL = 1500, E_PEG = 0.5, E_WALL = 0.6, VX_JITTER = 14;
    var DT = 1 / 240, MAX_SIM_S = 12;

    /* ── 純函式 ── */
    function plan(level) {
        var i = (Math.max(1, level) - 1) % 3;
        var rows = Math.min(MAX_ROWS, Math.floor((Math.max(1, level) - 1) / LEVELS_PER_ROW) + 1);
        return { level: level, slots: SLOT_CYCLE[i], balls: BALL_CYCLE[i], rows: rows };
    }
    /* 釘子：由下往上一排一排加，相鄰兩排錯開半格。離牆太近的釘子會把珠子卡在牆邊，所以不放；
       錯開的那一排在左右牆上各放一個凸點（x＝0 和 BW），珠子不能貼著牆一路直直掉到底 */
    function makePegs(rows) {
        var pegs = [];
        for (var r = 0; r < rows; r++) {
            var y = ROW0_Y - r * ROW_GAP, odd = r % 2;
            if (odd) for (var k = 0; k <= BW / PEG_GAP; k++) pegs.push({ x: k * PEG_GAP, y: y, row: r });
            else for (var j = 1; j < BW / PEG_GAP - 1; j++) pegs.push({ x: (j + 0.5) * PEG_GAP, y: y, row: r });
        }
        return pegs;
    }
    /* 模擬一顆珠子：回傳 { xs, ys（每 DT 一個取樣點）, slot, t（落到分隔線頂端的時間，秒）, hits（碰到哪根釘子、什麼時候） } */
    function simulate(x0, vx0, slots, pegs) {
        var x = kit.clamp(x0, BALL_R, BW - BALL_R), y = DROP_Y, vx = vx0, vy = 0, t = 0, xs = [x], ys = [y], hits = [], last = {}, mark = y;
        var tops = [];
        for (var k = 1; k < slots; k++) tops.push({ x: k * BW / slots, y: DIV_Y });
        function bump(p, r) {
            if (Math.abs(p.y - y) > BALL_R + r) return false;
            var dx = x - p.x, dy = y - p.y, d2 = dx * dx + dy * dy, rr = BALL_R + r;
            if (d2 >= rr * rr) return false;
            var d = Math.sqrt(d2) || 1e-6, nx = dx / d, ny = dy / d, vn = vx * nx + vy * ny;
            x = p.x + nx * rr; y = p.y + ny * rr;
            if (vn < 0) { vx -= (1 + E_PEG) * vn * nx; vy -= (1 + E_PEG) * vn * ny; }
            return true;
        }
        var max = Math.round(MAX_SIM_S / DT);
        for (var step = 0; step < max; step++) {
            vy += G_FALL * DT; x += vx * DT; y += vy * DT;
            for (var i = 0; i < pegs.length; i++) {
                if (bump(pegs[i], PEG_R) && (last[i] == null || t - last[i] > 0.08)) { hits.push({ i: i, t: t }); last[i] = t; }
            }
            for (var j = 0; j < tops.length; j++) bump(tops[j], DIV_R);
            if (x < BALL_R) { x = BALL_R; if (vx < 0) vx = -vx * E_WALL; }
            if (x > BW - BALL_R) { x = BW - BALL_R; if (vx > 0) vx = -vx * E_WALL; }
            t += DT; xs.push(x); ys.push(y);
            if (y >= DIV_Y) break;
            /* 防卡住：每 0.4 秒沒往下掉 4px 就往檯面中央推一下 */
            if (step % 96 === 95) { if (y - mark < 4) vx += (x < BW / 2 ? 1 : -1) * 130; mark = y; }
        }
        return { xs: xs, ys: ys, t: t, hits: hits, slot: Math.max(0, Math.min(slots - 1, Math.floor(x / (BW / slots)))) };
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
        var counts = [], i, left = q.balls, flying = null, done = false;
        for (i = 0; i < q.slots; i++) counts.push(0);
        var field = h('div', { 'class': 'pinball-field' });
        stage.appendChild(field);
        var svg = kit.svg('svg', { 'class': 'pinball-svg', viewBox: '0 0 ' + BW + ' ' + BH, preserveAspectRatio: 'xMidYMid meet' }, field);
        kit.svg('rect', { 'class': 'pinball-board', x: 0, y: 0, width: BW, height: BH, rx: 12 }, svg);
        var zoneH = ROW0_Y - (q.rows - 1) * ROW_GAP - BALL_R - PEG_R - 6;
        kit.svg('rect', { 'class': 'pinball-zone', x: 6, y: 6, width: BW - 12, height: Math.max(60, zoneH - 6), rx: 10 }, svg);
        var zoneT = kit.svg('text', { 'class': 'pinball-zone__t', x: BW / 2, y: 64, 'text-anchor': 'middle' }, svg);
        zoneT.textContent = '點這裡放珠子';
        var slotBg = [], slotNum = [];
        for (i = 0; i < q.slots; i++) {
            slotBg.push(kit.svg('rect', { 'class': 'pinball-slot', x: i * W + 3, y: DIV_Y + 6, width: W - 6, height: SLOT_H - 10, rx: 8 }, svg));
            var tx = kit.svg('text', { 'class': 'pinball-slot__n', x: (i + 0.5) * W, y: BH - 14, 'text-anchor': 'middle' }, svg);
            tx.textContent = '空';
            slotNum.push(tx);
        }
        for (i = 1; i < q.slots; i++) kit.svg('line', { 'class': 'pinball-div', x1: i * W, y1: DIV_Y, x2: i * W, y2: BH }, svg);
        var pegEls = pegs.map(function (p) { return kit.svg('circle', { 'class': 'pinball-peg', cx: p.x, cy: p.y, r: PEG_R }, svg); });
        var ballLayer = kit.svg('g', {}, svg);
        function tip() { api.setTip(left > 0 ? '還有 ' + left + ' 顆珠子，每一格至少要一顆' : '珠子投完了'); }
        function info() { api.setInfo('珠子 ' + left + '／' + q.balls); }
        tip(); info();

        function settle(timeUp) {
            if (done) return;
            done = true; api.stopTimer();
            var empty = emptySlots(counts);
            zoneT.textContent = '';
            if (!empty.length) { kit.flash(stage, true, my); api.setTip('每一格都有珠子！'); api.pass({ delay: 1400 }); return; }
            empty.forEach(function (s) { slotBg[s].classList.add('pinball-slot--bad'); });
            kit.flash(stage, false, my);
            api.setTip((timeUp ? '時間到！' : '') + '有 ' + empty.length + ' 格是空的');
            api.fail({ delay: 2600, lines: ['第 ' + q.level + ' 關：' + q.slots + ' 格裡有 ' + empty.length + ' 格沒有珠子'] });
        }
        function land(b) {
            var s = b.sim.slot, n = counts[s]++;
            slotBg[s].classList.add('pinball-slot--full');
            slotNum[s].textContent = '×' + counts[s];
            /* 珠子停在格子裡：由下往上疊，疊滿了就蓋在最上面那顆 */
            b.el.setAttribute('cx', (s + 0.5) * W);
            b.el.setAttribute('cy', BH - 32 - BALL_R - Math.min(n, 2) * 12);
            b.el.classList.add('pinball-ball--rest');
            flying = null;
            if (window.Sfx) Sfx.play('tap');
            if (left === 0) settle(false);
        }
        function drop(x) {
            if (done || flying || left <= 0 || api.over) return false;
            left--; tip(); info();
            var sim = simulate(x, kit.randFloat(-VX_JITTER, VX_JITTER, api.rand), q.slots, pegs);
            var el = kit.svg('circle', { 'class': 'pinball-ball', cx: sim.xs[0], cy: sim.ys[0], r: BALL_R }, ballLayer);
            var b = flying = { sim: sim, el: el, t0: null, hit: 0 };
            my.loop(function (now) {
                if (flying !== b) return false;
                if (b.t0 == null) b.t0 = now;
                var t = (now - b.t0) / 1000;
                while (b.hit < sim.hits.length && sim.hits[b.hit].t <= t) {
                    (function (pe) { pe.classList.add('pinball-peg--hit'); my.after(180, function () { pe.classList.remove('pinball-peg--hit'); }); })(pegEls[sim.hits[b.hit].i]);
                    b.hit++;
                }
                if (t >= sim.t) { land(b); return false; }
                var f = t / DT, k = Math.min(sim.xs.length - 2, Math.floor(f)), u = Math.min(1, f - k);
                el.setAttribute('cx', (sim.xs[k] + (sim.xs[k + 1] - sim.xs[k]) * u).toFixed(1));
                el.setAttribute('cy', (sim.ys[k] + (sim.ys[k + 1] - sim.ys[k]) * u).toFixed(1));
            });
            return sim;
        }
        svg.addEventListener('pointerdown', function (e) {
            e.preventDefault();
            var pt = svg.createSVGPoint(), m = svg.getScreenCTM();
            if (!m) return;
            pt.x = e.clientX; pt.y = e.clientY;
            var p = pt.matrixTransform(m.inverse());
            if (p.y > Math.max(66, zoneH)) return;                  /* 只有上方空白區能放珠子 */
            drop(p.x);
        });
        api.timer(TIME_S * 1000, function () { left = 0; info(); settle(true); });
        if (api.level === 1 && kit.once('pinball.hint')) kit.hintOn(stage, field, { fx: 0.5, fy: 0.16, text: '點上方空白處放珠子' });

        /* 驗證用：依序瞄準還空著的格子放珠子（瞬間落定，不播動畫） */
        function instant(x) {
            if (done || left <= 0) return;
            flying = null; left--;
            var sim = simulate(x, 0, q.slots, pegs);
            land({ sim: sim, el: kit.svg('circle', { 'class': 'pinball-ball', r: BALL_R }, ballLayer) });
            info();
        }
        api.solve = function () {
            for (var s = 0; s < q.slots; s++) counts[s] = counts[s] || 1;
            left = 0; info(); settle(false);
        };
        api.wrong = function () { while (!done && left > 0) instant(BALL_R); };
        api.info = { plan: q, counts: counts, drop: drop, pegs: pegs };
    }

    var G = {
        id: ID,
        name: '彈珠檯',
        rule: '**點檯子上方的空白處**，就在那個左右位置放下一顆彈珠。彈珠撞著釘子掉進下面的收集格，**每一格至少要有一顆**才過關；珠子全部投完才結算，有任何一格是空的就失敗。每三關收集格 3、5、7 格輪一次（珠子 4、7、10 顆），每輪完一次，**釘子往上多一排**。',
        mount: mount,
        score: SCORE,
        test: {
            plan: plan, makePegs: makePegs, simulate: simulate, emptySlots: emptySlots,
            SLOT_CYCLE: SLOT_CYCLE, BALL_CYCLE: BALL_CYCLE, MAX_ROWS: MAX_ROWS, MAX_LEVEL: MAX_LEVEL, TIME_S: TIME_S,
            BW: BW, BALL_R: BALL_R, PEG_R: PEG_R, DIV_Y: DIV_Y, ROW0_Y: ROW0_Y, ROW_GAP: ROW_GAP, DROP_Y: DROP_Y, VX_JITTER: VX_JITTER
        }
    };
    Reaction.register(G);
})();
