/* ═══════════════════════════════════════════════════════════════════
   numgrid_help.js — 「數字方格」系列（連號長龍、拖曳湊十）的「操作說明」彈窗（V1.62.0）
   樣式：css/numgrid.css（class 一律以「numgrid-」開頭）。掛在 Reaction.numGrid（要在 numgrid_ui.js 之後載入）。
   ───────────────────────────────────────────────────────────────────
   盤面下面控制列的 ❓、或勾／取消「可多次拖曳」時打開（js/numgrid_ui.js 的 openHelp）。由上到下：
     · 標題「單次拖曳方式」或「多次拖曳方式」＋一句這種方式的特色；
     · 示範盤面（5×5，佔大約 2/3）：手指圖示照著劇本自己拖，播完停一下再從頭播；下面也畫一排跟遊戲一樣的控制列（示範用，按不到）；
     · 說明文字：一步一行，現在演到哪一步，那一行就亮起來；
     · 最下面「下一則」（切換兩種操作方式的說明）和「知道了」（關掉）。
   示範的劇本（路線 path 是 9 格，數字由各遊戲的 spec.demo 提供，例如連號長龍是 345432123）：
     單次拖曳：手指從第 1 格（左上）拖第 1～3 格 → 停半秒 → 拖第 4～6 格 → 停半秒 → 拖第 7～9 格 → 放開（手指消失）→ 收走計分。
     多次拖曳：手指從中間拖第 4～6 格 → 放開，手指消失，起點與終點出現黑白虛線框，停 2 秒
               → 從終點接著往後拖第 7～9 格 → 放開，停 2 秒 → 從起點往前拖第 3～1 格 → 放開，手指移到「確定」按下 → 收走計分。
   demoPlan／demoState 是純函式（不碰畫面），test/reaction/t_numdrag.js 直接測。
   ═══════════════════════════════════════════════════════════════════ */
(function (global) {
    'use strict';
    var h = global.UI.h, kit = global.Reaction.kit, NG = global.Reaction.numGrid;

    /* ═══ 可以自己調的參數 ═══ */
    var DEMO_N = 5;                             /* 示範盤面幾欄幾列（5×5） */
    var DEMO_CELL = 60;                         /* 示範盤面每格的寬（px）；高是寬的 NG.CELL_ASPECT 倍（跟遊戲一樣）。放大要注意彈窗放不放得下 */
    var APPEAR_MS = 500;                        /* 手指出現、移到要按的格子（毫秒） */
    var PRESS_MS = 250;                         /* 手指按下去之後停一下才開始拖（毫秒） */
    var STEP_MS = 340;                          /* 手指拖過一格要多久（毫秒） */
    var HOLD_MS = 500;                          /* 單次拖曳：拖完三格停下來想一下、手指不放開（毫秒；玩家指定半秒） */
    var END_HOLD_MS = 250;                      /* 一段拖完、放開手指之前停一下（毫秒） */
    var LIFT_MS = 300;                          /* 放開手指（手指淡出）（毫秒） */
    var WAIT_MS = 2000;                         /* 多次拖曳：放開之後停下來看虛線框（毫秒；玩家指定 2 秒） */
    var TO_OK_MS = 700;                         /* 手指移到「確定」按鈕（毫秒） */
    var OK_MS = 400;                            /* 按下「確定」（毫秒） */
    var POP_MS = 450;                           /* 收走：挑到的方格縮小消失（毫秒） */
    var FALL_MS = 520;                          /* 上面的方格往下掉、補新的（毫秒） */
    var REST_MS = 2200;                         /* 停在結果畫面多久，然後從頭再播（毫秒） */
    var GAIN_MS = 1300;                         /* 「＋分數」往上飄多久（毫秒） */
    var SWITCH_AT = 0.55;                       /* 手指往下一格移動到這個比例時，那一格算「挑到了」 */

    var TITLES = { single: '單次拖曳方式', multi: '多次拖曳方式' };
    var SUBS = { single: '簡單直覺，拖曳鬆開就計分', multi: '選定之後，再按確定，可詳細看盤面' };
    /* 說明文字：{how} 換成各遊戲的一句話（spec.demo.how） */
    var LINES = {
        single: ['① 按住一格開始拖，{how}', '② 思考時可以停住，手指不要放開', '③ 手指一放開，立即計分'],
        multi: ['① 勾「可多次拖曳」，先選擇少量格子', '② 看看起點和終點可以往哪些方向延展？', '③ 從虛線框的格子接著拖，兩頭都行', '④ 選好了，按右下角「確定」才計分']
    };
    var TIPS = { single: '拖回上一格＝收回一格', multi: '拖回上一格＝收回；從別處開始拖＝重選' };

    /* ═══ 劇本（純函式）═══
       demoPlan(multi, path)：把示範排成一段一段。回傳 { multi, segs, total（整套播一次幾毫秒） }。
       每一段：{ at（開始時間）, ms（多長）, from, to（手指從哪裡到哪裡：格子編號／'near'＝要按的那格右下方／'ok'＝確定按鈕；hidden 的段落沒有手指）,
       down（手指按著）, fade（'in'／'out'）, sel（這一段開始時挑到的格子）, selTo（這一段裡挑到之後的樣子）, line（說明文字亮第幾行）,
       freeAt（手指最近一次放開的時間，虛線框從這裡開始閃）, ok（正在按確定）, result（收走的動畫）, done（停在結果） } */
    function demoPlan(multi, path) {
        var segs = [], total = 0, sel = [], line = 0, freeAt = 0, last = null;
        function add(ms, o) {
            o.at = total; o.ms = ms; o.sel = sel.slice(); o.line = line;
            if (o.selTo) sel = o.selTo.slice();
            o.freeAt = freeAt;
            segs.push(o); total += ms;
        }
        function appear(k) { add(APPEAR_MS, { from: 'near', near: k, to: k, fade: 'in' }); last = k; }
        function press(k) { add(PRESS_MS, { from: k, to: k, down: true, selTo: sel.length ? sel : [k] }); last = k; }
        function drag(cells, front) {                        /* front＝true：從起點往前接（接在這一串的最前面） */
            cells.forEach(function (k) { add(STEP_MS, { from: last, to: k, down: true, selTo: front ? [k].concat(sel) : sel.concat([k]) }); last = k; });
        }
        function hold(ms) { add(ms, { from: last, to: last, down: true }); }
        function lift(keep, result) { freeAt = total; add(LIFT_MS, { from: last, to: last, fade: keep ? null : 'out', result: !!result }); }   /* result＝true：放開的同時就開始收走 */
        function wait(ms) { add(ms, { hidden: true }); }
        function finishUp() {
            add(POP_MS + FALL_MS, { hidden: true, result: true });
            add(REST_MS, { hidden: true, done: true });
        }
        var p = path;
        if (!multi) {
            appear(p[0]); press(p[0]); drag([p[1], p[2]]);
            line = 1; hold(HOLD_MS); drag([p[3], p[4], p[5]]); hold(HOLD_MS); drag([p[6], p[7], p[8]]); hold(END_HOLD_MS);
            line = 2; lift(false, true); finishUp();
        } else {
            appear(p[3]); press(p[3]); drag([p[4], p[5]]); hold(END_HOLD_MS); lift();
            line = 1; wait(WAIT_MS);
            line = 2; appear(p[5]); press(p[5]); drag([p[6], p[7], p[8]]); hold(END_HOLD_MS); lift(); wait(WAIT_MS);
            appear(p[3]); press(p[3]); drag([p[2], p[1], p[0]], true); hold(END_HOLD_MS); lift(true);
            line = 3; add(TO_OK_MS, { from: last, to: 'ok' }); add(OK_MS, { from: 'ok', to: 'ok', down: true, ok: true }); add(LIFT_MS, { from: 'ok', to: 'ok', fade: 'out', result: true });
            finishUp();
        }
        return { multi: !!multi, segs: segs, total: total };
    }
    function ease(p) { return p * p * (3 - 2 * p); }
    /* demoState(plan, t)：播到第 t 毫秒（超過一輪就從頭）畫面該長什麼樣子。回傳
       { sel（挑到的格子，依路線順序）, finger（null＝看不到；{ from, to, near, p（0～1 走到哪）, alpha, down }）,
         frames（要不要畫起點、終點虛線框：多次拖曳、手指沒按著、還沒收走）, frameT（框開始閃之後幾毫秒）, ok（確定正被按著）,
         result（null＝還沒收走；0～POP_MS＋FALL_MS＝收走動畫播了幾毫秒）, gainT（「＋分數」出現之後幾毫秒，null＝沒有）, line, index } */
    function demoState(plan, t) {
        t = ((t % plan.total) + plan.total) % plan.total;
        var i = 0;
        while (i < plan.segs.length - 1 && t >= plan.segs[i + 1].at) i++;
        var s = plan.segs[i], p = Math.min(1, (t - s.at) / s.ms);
        var sel = s.selTo && p >= SWITCH_AT ? s.selTo : s.sel;
        var finger = null;
        if (!s.hidden) finger = { from: s.from, to: s.to, near: s.near, p: ease(p), alpha: s.fade === 'in' ? Math.min(1, p * 2.5) : (s.fade === 'out' ? 1 - p : 1), down: !!s.down };
        var result = null, gainT = null, first = null, j;
        for (j = 0; j <= i; j++) if (plan.segs[j].result) first = plan.segs[j].at;
        if (first != null) { result = Math.min(POP_MS + FALL_MS, t - first); gainT = t - first; }
        return {
            sel: result == null ? sel.slice() : [], finger: finger,
            frames: plan.multi && !s.down && result == null && sel.length > 0, frameT: t - s.freeAt,
            ok: !!s.ok, result: result, gainT: gainT, line: s.line, index: i
        };
    }

    /* ═══ 畫面 ═══ */
    /* 元素在 root 裡面的位置（舞台 px；root 要有 position:relative） */
    function offsetIn(el, root) {
        var x = 0, y = 0;
        while (el && el !== root) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; }
        return { x: x, y: y };
    }
    /* 建示範區：得分那一行、5×5 盤面（canvas）、跟遊戲一樣的控制列、手指。回傳 { el, setMode(multi), draw(state), mount() } */
    function buildDemo(spec) {
        var D = spec.demo, gr = NG.gridOf(DEMO_N, DEMO_N), CW = DEMO_CELL, CH = Math.floor(DEMO_CELL * NG.CELL_ASPECT), BW = CW * DEMO_N, BH = CH * DEMO_N;
        var cz = NG.collapse(gr, D.vals, D.path), after = cz.vals.slice();
        cz.fresh.forEach(function (k, j) { after[k] = D.fill[j % D.fill.length]; });      /* 收走之後補進來的新數字（固定的，每次示範都一樣） */
        var scoreNum = h('span', { 'class': 'numgrid-score', text: '0' });
        var cv = h('canvas', { 'class': 'numgrid-demo__board' });
        cv.style.width = BW + 'px'; cv.style.height = BH + 'px';
        var DPR = Reaction.kit.canvasDpr(3);              /* 畫布解析度倍率＝螢幕像素密度 × 舞台縮放倍率（剛好跟螢幕一樣細，不多畫；V1.64.0.0 省電） */
        cv.width = Math.round(BW * DPR); cv.height = Math.round(BH * DPR);
        var chk = h('input', { 'class': 'numgrid-check__box', attrs: { type: 'checkbox', tabindex: '-1', 'aria-hidden': 'true' } });
        var okBtn = h('div', { 'class': 'btn btn--primary numgrid-ok', text: '確定' });
        var bar = h('div', { 'class': 'numgrid-bar numgrid-bar--demo' }, [h('div', { 'class': 'numgrid-helpbtn', text: '❓' }), h('div', { 'class': 'numgrid-check' }, [chk, h('span', { text: '可多次拖曳' })]), okBtn]);
        var finger = h('div', { 'class': 'numgrid-demo__finger', html: kit.FINGER_SVG || '' });
        var root = h('div', { 'class': 'numgrid-demo' }, [h('div', { 'class': 'numgrid-demo__score' }, ['得分 ', scoreNum]), cv, bar, finger]);
        var g = cv.getContext('2d'), COL = null, FF = 'sans-serif', fontPx = CH * 0.8, multi = false;
        var tipX = kit.FINGER_TIP.x * 56 / 48, tipY = kit.FINGER_TIP.y * 70 / 60;

        /* 放進畫面之後才讀得到主題顏色與字型 */
        function mount() {
            var cs = global.getComputedStyle(document.documentElement);
            function v(name, fallback) { var s = cs.getPropertyValue(name); return s && s.trim() ? s.trim() : fallback; }
            COL = { ink: v('--c-ink', '#4A3B1E'), card: v('--c-card', '#FFFDF3'), line: v('--bd-c', '#E3D19A'), back: v('--c-card-alt', '#FFF6D8'), sel: v('--c-orange', '#E8843A'), on: v('--c-on-accent', '#FFFFFF') };
            FF = global.getComputedStyle(cv).fontFamily || 'sans-serif';
            g.font = '900 100px ' + FF;
            var m = g.measureText('8'), hh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
            fontPx = CH * NG.DIGIT_H / (isFinite(hh) && hh > 0 ? hh / 100 : 0.72);
        }
        var inkOf = spec.digitColor || function (v) { return v % 2 === 0 ? NG.EVEN_COLOR : COL.ink; };
        /* 畫一格：欄 c、列 row（可以是小數）、數字 v、selected＝橘底、scale＝大小倍數、digit＝數字另外的大小倍數（起點、終點讓出位置給虛線框） */
        function cell(c, row, v, selected, scale, digit) {
            var s = scale == null ? 1 : scale, pad = Math.max(1, CW * 0.03), w = (CW - 2 * pad) * s, hh = (CH - 2 * pad) * s;
            var mx = (c + 0.5) * CW, my = (row + 0.5) * CH;
            g.fillStyle = selected ? COL.sel : COL.card;
            NG.roundRect(g, mx - w / 2, my - hh / 2, w, hh, w * 0.1); g.fill();
            if (!selected) { g.strokeStyle = COL.line; g.lineWidth = 1; g.stroke(); }
            g.fillStyle = selected ? COL.on : inkOf(v);
            g.font = '900 ' + Math.max(1, Math.round(fontPx * s * (digit || 1))) + 'px ' + FF;
            kit.drawGlyph(g, String(v), mx, my);
        }
        function colOf(k) { return k % DEMO_N; }
        function rowOf(k) { return Math.floor(k / DEMO_N); }
        function paintBoard(st) {
            var i, removed = {};
            D.path.forEach(function (k) { removed[k] = 1; });
            g.setTransform(DPR, 0, 0, DPR, 0, 0);
            g.clearRect(0, 0, BW, BH);
            g.fillStyle = COL.back; g.fillRect(0, 0, BW, BH);
            if (st.result != null && st.result >= POP_MS) {                 /* 收走之後：剩下的往下掉、上面掉新的進來 */
                var q = NG.bounce(Math.min(1, (st.result - POP_MS) / FALL_MS)), need = {};
                cz.fresh.forEach(function (k) { need[colOf(k)] = (need[colOf(k)] || 0) + 1; });
                cz.moves.forEach(function (m) { cell(colOf(m.to), rowOf(m.from) + (rowOf(m.to) - rowOf(m.from)) * q, after[m.to], false); });
                cz.fresh.forEach(function (k) { cell(colOf(k), rowOf(k) - need[colOf(k)] * (1 - q), after[k], false); });
            } else {
                var on = {}, ends = {};
                st.sel.forEach(function (k) { on[k] = 1; });
                if (st.frames) NG.endCells(st.sel).forEach(function (k) { ends[k] = NG.END_DIGIT; });
                for (i = 0; i < gr.n; i++) {
                    if (st.result != null && removed[i]) {                  /* 收走：一格接一格縮小消失 */
                        var j = D.path.indexOf(i), u = Math.max(0, Math.min(1, (st.result - j * 20) / (POP_MS - 9 * 20)));
                        if (u < 1) cell(colOf(i), rowOf(i), D.vals[i], true, 1 - u);
                        continue;
                    }
                    cell(colOf(i), rowOf(i), D.vals[i], !!on[i], 1, ends[i]);
                }
            }
            var links = st.sel.length > 1 ? spec.links({ gr: gr, vals: D.vals, sel: st.sel }) : [];
            if (links.length) {
                g.strokeStyle = COL.on; g.globalAlpha = 0.5; g.lineWidth = CW * 0.16; g.lineCap = 'round';
                g.beginPath();
                links.forEach(function (l) { g.moveTo((colOf(l[0]) + 0.5) * CW, (rowOf(l[0]) + 0.5) * CH); g.lineTo((colOf(l[1]) + 0.5) * CW, (rowOf(l[1]) + 0.5) * CH); });
                g.stroke(); g.globalAlpha = 1;
            }
            if (st.frames && NG.blinkOn(st.frameT, NG.END_BLINK_MS, NG.END_ON)) NG.endCells(st.sel).forEach(function (k) { NG.endFrame(g, colOf(k) * CW, rowOf(k) * CH, CW, CH); });
            if (st.gainT != null && st.gainT < GAIN_MS) {                  /* 「＋分數」：橘字白框往上飄 */
                var pr = st.gainT / GAIN_MS, text = '＋' + D.gain;
                g.globalAlpha = 1 - pr * pr; g.font = '900 ' + Math.round(CW * 0.95) + 'px ' + FF;
                var gp = kit.glyphAnchor(g, text, BW / 2, BH * 0.62 - pr * CH * 1.8);
                g.strokeStyle = COL.on; g.lineWidth = CW * 0.16; g.lineJoin = 'round'; g.strokeText(text, gp.x, gp.y);
                g.fillStyle = COL.sel; g.fillText(text, gp.x, gp.y);
                g.globalAlpha = 1;
            }
        }
        /* 手指要指的位置（示範區裡的 px） */
        function pointOf(what, near) {
            var o;
            if (what === 'ok') { o = offsetIn(okBtn, root); return { x: o.x + okBtn.offsetWidth * 0.5, y: o.y + okBtn.offsetHeight * 0.55 }; }
            o = offsetIn(cv, root);
            if (what === 'near') { var a = pointOf(near); return { x: a.x + CW * 0.9, y: a.y + CH * 1.1 }; }
            return { x: o.x + (colOf(what) + 0.56) * CW, y: o.y + (rowOf(what) + 0.72) * CH };       /* 指尖落在格子中間偏下，數字看得到 */
        }
        function paintFinger(f) {
            if (!f) { finger.style.opacity = '0'; return; }
            var a = pointOf(f.from, f.near), b = pointOf(f.to, f.near), x = a.x + (b.x - a.x) * f.p, y = a.y + (b.y - a.y) * f.p;
            finger.style.opacity = String(f.alpha);
            finger.style.transform = 'translate(' + (x - tipX).toFixed(1) + 'px,' + (y - tipY).toFixed(1) + 'px) scale(' + (f.down ? 0.86 : 1) + ')';
        }
        return {
            el: root, mount: mount,
            setMode: function (v) {
                multi = !!v; chk.checked = multi;
                okBtn.classList.toggle('numgrid-ok--off', !multi);        /* classList.toggle(名稱, true／false)：加上或拿掉 CSS class */
            },
            draw: function (st) {
                paintBoard(st);
                var sc = st.result != null && st.result >= POP_MS * 0.5 ? String(D.gain) : '0';
                if (scoreNum.textContent !== sc) scoreNum.textContent = sc;
                okBtn.classList.toggle('numgrid-ok--down', st.ok);
                paintFinger(st.finger);
            }
        };
    }

    /* NG.openHelp(o)：打開「操作說明」彈窗。o.host 放在哪裡（遊戲畫面）、o.spec（要有 demo、links）、o.multi 先顯示哪一種、
       o.my（這一局的 kit.round，動畫掛在它上面）、o.onClose 彈窗關掉之後要做的事。回傳彈窗的遙控器（另外多 mode()、state() 給測試用） */
    NG.openHelp = function (o) {
        var spec = o.spec, multi = !!o.multi, demo = buildDemo(spec), howto = h('div', { 'class': 'numgrid-howto' });
        var plan = null, t0 = 0, rows = [], loop = null, now = null;
        var ctl = global.Dlg.open({
            host: o.host, cls: 'numgrid-help', cardCls: 'numgrid-help__card', title: TITLES.single, sub: SUBS.single,
            children: [demo.el, howto], btnRow: true,
            buttons: [
                { text: '下一則', kind: 'line', keep: true, onClick: function () { multi = !multi; show(); } },
                { text: '知道了', kind: 'primary' }
            ],
            onClose: function () { if (loop) loop.stop(); if (o.onClose) o.onClose(); }
        });
        function frame(time) {
            now = demoState(plan, Math.max(0, time - t0));
            demo.draw(now);
            rows.forEach(function (r, i) { r.classList.toggle('numgrid-howto__line--on', i === now.line); });
        }
        function show() {                                   /* 換成目前這一種方式：標題、說明文字、示範從頭播 */
            var key = multi ? 'multi' : 'single';
            ctl.card.querySelector('.dlg__title').textContent = TITLES[key];
            ctl.card.querySelector('.dlg__sub').textContent = SUBS[key];
            howto.textContent = '';
            rows = LINES[key].map(function (s) { var el = h('div', { 'class': 'numgrid-howto__line', text: s.replace('{how}', spec.demo.how) }); howto.appendChild(el); return el; });
            howto.appendChild(h('div', { 'class': 'numgrid-howto__tip', text: TIPS[key] }));
            demo.setMode(multi);
            plan = demoPlan(multi, spec.demo.path); t0 = performance.now(); frame(t0);
        }
        demo.mount();
        show();
        loop = o.my.loop(function (time) {                  /* my.loop(函式)：每個畫面更新執行一次；函式回傳 false 就停止 */
            if (!ctl.isOpen() || !ctl.el.isConnected) return false;
            frame(time);
        });
        ctl.mode = function () { return multi ? 'multi' : 'single'; };
        ctl.state = function () { return now; };
        NG.help = ctl;                                      /* 測試用：最近開的那一個 */
        return ctl;
    };

    NG.demoPlan = demoPlan; NG.demoState = demoState;
    NG.HELP = { TITLES: TITLES, LINES: LINES, TIPS: TIPS, HOLD_MS: HOLD_MS, WAIT_MS: WAIT_MS, POP_MS: POP_MS, FALL_MS: FALL_MS, REST_MS: REST_MS, DEMO_N: DEMO_N, DEMO_CELL: DEMO_CELL };
})(window);
