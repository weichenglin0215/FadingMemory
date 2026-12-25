/* ═══════════════════════════════════════════════════════════════════
   stack_ui.js — 「疊方塊」系列（重心疊疊樂 stackup、浮空疊疊樂 floatstack）共用的畫面（Reaction.stackUI）
   樣式：css/stackfield.css（class 一律以「stackfield-」開頭，兩款共用）。物理計算在 js/stack_core.js。
   畫面由上到下：上方預覽區（等著放下的那一塊）→ 疊塔區（天花板虛線、地板、方塊、浮空圓形）→ 左右拖曳的橫桿 → 「放下」鈕。
   按下放下之後，stack_core 先把整段物理算完（每 1/60 秒一格），這裡再照格子播動畫——判定跟看到的一定一致。
   ═══════════════════════════════════════════════════════════════════ */
(function (global) {
    'use strict';
    var SU = {};

    /* ═══ 可以自己調的參數 ═══ */
    var FALL_MS_PER_PX = 1.1, FALL_MS_MAX = 360;   /* 從預覽位置掉到「開始碰撞」的地方：每 px 幾毫秒、最多幾毫秒 */
    var FADE_MS = 420;                              /* 掉下去的方塊淡出多久（浮空疊疊樂） */
    var FLOOR_H = 18;                               /* 地板下面畫多高（px） */
    var WALL_VIS = 10;                              /* 左右牆面畫多厚（px）：畫在畫面左右邊界的外側（舞台兩旁本來就有留白），物理上的牆內側面剛好在 x ＝ 0 與 x ＝ W */

    /* 找出播到第幾格就夠了：最後一個「跟最終姿勢還差超過 1px（或約 1 度）」的格子再多播 keep 格。
       後面幾乎沒在動的格子不用播，免得玩家乾等；跟「最終姿勢」比（不是跟前一格比），慢慢滑的過程才不會被剪掉、畫面也不會跳 */
    function lastMoving(frames, keep) {
        var end = frames[frames.length - 1];
        for (var i = frames.length - 2; i >= 0; i--) {
            var a = frames[i];
            if (a.length !== end.length) return Math.min(frames.length - 1, i + 1 + keep);
            for (var k = 0; k < a.length; k++) if (Math.abs(a[k][1] - end[k][1]) > 1 || Math.abs(a[k][2] - end[k][2]) > 1 || Math.abs(a[k][3] - end[k][3]) > 0.02) return Math.min(frames.length - 1, i + 1 + keep);
        }
        return 0;
    }

    /* field(api, o)：在 api.stage 建出整個畫面。o：{ W, ZH（疊塔區高）, previewH（預覽區高）, trapTop, guide: 'center'（中心線）|'edges'（左右兩邊往下的虛線） } */
    SU.field = function (api, o) {
        var h = UI.h, kit = Reaction.kit, SP = Reaction.stackPhys;
        var stage = api.stage, W = o.W, ZH = o.ZH, PH = o.previewH, svgH = PH + ZH + FLOOR_H;
        var f = { W: W, ZH: ZH }, nodes = {}, piece = null, px0 = 0, locked = false, prevNode = null, onDrop = null, hint = null;
        function sy(y) { return PH + ZH - y; }          /* 世界座標（地板往上）→ SVG 座標（上方往下） */
        var art = window.Skin && o.art;                                    // 主題外觀（V1.73）：art.block(g, spec, 頂點字串) 畫一塊的外觀、art.circle(g, c, 樣式) 裝飾圓圈
        var svg = kit.svg('svg', { 'class': 'stackfield-svg', viewBox: '0 0 ' + W + ' ' + svgH, width: W, height: svgH }, stage);  /* kit.svg(標籤, 屬性, 父元素)：建立 SVG 向量圖形元素 */
        if (!o.noCeil) kit.svg('line', { x1: 0, x2: W, y1: sy(ZH), y2: sy(ZH), 'class': 'stackfield-ceil' }, svg);
        kit.svg('rect', { x: -4, y: sy(0), width: W + 8, height: FLOOR_H + 20, 'class': 'stackfield-floor' }, svg);
        var gWall = kit.svg('g', {}, svg);               /* 左右牆面（浮空疊疊樂）：畫在最底層，方塊與圓形都蓋在它上面 */
        var gGuide = kit.svg('g', {}, svg), gCircle = kit.svg('g', {}, svg), gBlocks = kit.svg('g', {}, svg), gFront = kit.svg('g', {}, svg);
        f.svg = svg; f.sy = sy; f.svgH = svgH;                              // 給主題特效換算位置用
        var guides = [];
        (o.guide === 'edges' ? [0, 1] : [0]).forEach(function () { guides.push(kit.svg('line', { x1: 0, x2: 0, y1: 0, y2: 0, 'class': o.guide === 'edges' ? 'stackfield-guide stackfield-guide--edge' : 'stackfield-guide' }, gGuide)); });

        function points(spec) { return SP.localVerts(spec, o.trapTop).map(function (p) { return p[0].toFixed(2) + ',' + (-p[1]).toFixed(2); }).join(' '); }  /* map：把陣列的每個元素轉換成別的東西，回傳新陣列 */
        function makeNode(spec, parent, cls) {
            var g = kit.svg('g', {}, parent);
            kit.svg('polygon', { points: points(spec), 'class': cls || 'stackfield-block', style: 'fill:hsl(' + spec.hue + ',62%,70%)' }, g);
            if (art && art.block) art.block(g, spec, points(spec));
            return g;
        }
        function pose(g, x, y, a) { g.setAttribute('transform', 'translate(' + x.toFixed(2) + ' ' + sy(y).toFixed(2) + ') rotate(' + (-a * 180 / Math.PI).toFixed(2) + ')'); }
        /* 讓畫面上的方塊跟盤面一致 */
        f.sync = function (blocks) {
            var keep = {};
            blocks.forEach(function (b) {
                keep[b.id] = 1;
                if (!nodes[b.id]) nodes[b.id] = makeNode(b, gBlocks);
                pose(nodes[b.id], b.x, b.y, b.a);
            });
            Object.keys(nodes).forEach(function (id) { if (!keep[id]) { nodes[id].remove(); delete nodes[id]; } });
        };

        /* ── 左右牆面：h ＝牆高（px，從地板往上），0 ＝拿掉。畫在畫面左右邊界的外側，厚 WALL_VIS ── */
        f.setWalls = function (h) {
            gWall.textContent = '';                     /* 先清掉舊的牆 */
            if (!(h > 0)) return;
            [-WALL_VIS, W].forEach(function (x) {
                kit.svg('rect', { x: x, y: sy(h), width: WALL_VIS, height: h + 2, 'class': 'stackfield-wall' }, gWall);
            });
        };

        /* ── 浮空圓形（cls：選填，額外的 class，例如終點圓圈 'stackfield-circle--goal'）。回傳這個圓形的編號（collect 用） ── */
        var circles = [];
        f.addCircle = function (c, label, cls) {
            var g = kit.svg('g', { 'class': 'stackfield-circle' + (cls ? ' ' + cls : '') }, gCircle);
            kit.svg('circle', { cx: c.x, cy: sy(c.y), r: c.r }, g);
            if (art && art.circle) art.circle(g, c.x, sy(c.y), c.r, cls || '');
            var t = kit.svg('text', { x: c.x, y: sy(c.y) + 1 }, g);
            t.textContent = label;                      /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
            circles.push({ c: c, g: g, t: t });
            return circles.length - 1;
        };
        /* 碰到了：圓形變色打勾，上面飄出「+n」（cls：選填，飄字額外的 class） */
        f.collect = function (index, text, cls) {
            var it = circles[index];
            it.g.classList.add('stackfield-circle--got');
            it.t.textContent = '✓';
            var up = kit.svg('text', { x: it.c.x, y: sy(it.c.y) - it.c.r - 6, 'class': 'stackfield-gain' + (cls ? ' ' + cls : '') }, gFront);
            up.textContent = text;
            api.my.tween(900, function (p) { up.setAttribute('transform', 'translate(0 ' + (-34 * p).toFixed(1) + ')'); up.setAttribute('opacity', (p < 0.7 ? 1 : (1 - p) / 0.3).toFixed(2)); }, kit.easeInOutCubic).then(function () { up.remove(); });
        };

        /* ── 橫桿與按鈕 ── */
        var bar = h('div', { 'class': 'stackfield-bar' }), track = h('div', { 'class': 'stackfield-track' }), knob = h('div', { 'class': 'stackfield-knob' });
        bar.appendChild(track); bar.appendChild(knob);  /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
        f.bar = bar; f.knob = knob;
        if (art && art.knob) knob.style.backgroundImage = 'url(' + art.knob() + ')';
        var okBtn = h('button', { 'class': 'btn btn--go stackfield-ok', text: '放下' });
        var msg = h('div', { 'class': 'stackfield-msg' });
        stage.appendChild(bar); stage.appendChild(okBtn); stage.appendChild(msg);
        var KR = 24;                                    /* 旋鈕半徑 */
        function span() { return piece ? Math.max(0, W - piece.w) : 0; }
        function knobX() { return KR + (W - 2 * KR) * (span() > 0 ? px0 / span() : 0.5); }
        function previewBottom() { return ZH + (PH - piece.h) / 2; }
        function previewY() { return previewBottom() + SP.centroidY(piece.kind, piece.w, piece.h, o.trapTop); }
        function paint() {
            knob.style.left = (knobX() - KR) + 'px';
            if (!piece || !prevNode) return;
            pose(prevNode, px0 + piece.w / 2, previewY(), 0);
            var xs = o.guide === 'edges' ? [px0, px0 + piece.w] : [px0 + piece.w / 2];
            guides.forEach(function (g, i) {
                g.setAttribute('x1', xs[i].toFixed(1)); g.setAttribute('x2', xs[i].toFixed(1));  /* setAttribute：設定元素的屬性 */
                /* 左右虛線：從等著放下的方塊底部一路畫到畫面最下緣；中心線：只畫在疊塔區 */
                g.setAttribute('y1', o.guide === 'edges' ? sy(previewBottom()) : sy(ZH));
                g.setAttribute('y2', o.guide === 'edges' ? svgH : sy(0));
            });
        }
        f.x0 = function () { return px0; };
        f.setX0 = function (x) { px0 = Math.round(Math.max(0, Math.min(span(), x))); paint(); };
        /* 換下一塊：位置沿用上一塊的中心（第一塊放中間） */
        f.setPiece = function (spec) {
            var center = piece ? px0 + piece.w / 2 : W / 2;
            piece = spec;
            if (prevNode) prevNode.remove();
            prevNode = makeNode(spec, gFront, 'stackfield-block stackfield-block--prev');
            gGuide.style.display = '';
            f.setX0(center - spec.w / 2);
        };
        function setFromPointer(e) {
            var p = kit.localPt(e, bar), t = kit.clamp((p.x - KR) / (W - 2 * KR), 0, 1);  /* kit.clamp(值, 最小, 最大)：把數值限制在範圍內 */
            f.setX0(t * span());
        }
        function hideHint() { if (hint) { hint.remove(); hint = null; } }
        var dragging = null;
        bar.addEventListener('pointerdown', function (e) {  /* 指標事件（pointer）：手指與滑鼠通用 */
            if (locked || dragging != null) return;
            e.preventDefault();                         /* preventDefault：取消瀏覽器的預設動作（例如拖曳時的捲動、文字選取） */
            try { bar.setPointerCapture(e.pointerId); } catch (err) { }  /* setPointerCapture：手指移出元素範圍後，仍然持續收到移動事件 */
            dragging = e.pointerId; hideHint(); setFromPointer(e);
        });
        bar.addEventListener('pointermove', function (e) { if (dragging === e.pointerId && !locked) setFromPointer(e); });
        function endDrag(e) { if (dragging === e.pointerId) dragging = null; }
        bar.addEventListener('pointerup', endDrag);
        bar.addEventListener('pointercancel', endDrag);
        kit.onTap(okBtn, function () { if (!locked && onDrop) onDrop(); });  /* kit.onTap(元素, 函式)：綁定「點一下」 */
        f.onDrop = function (fn) { onDrop = fn; };
        f.lock = function (v) { locked = v !== false; okBtn.disabled = locked; if (locked) hideHint(); };
        f.locked = function () { return locked; };
        f.dragHint = function (text) { hint = kit.fingerHint(stage, { mode: 'drag', x: knobX(), y: svgH + 8 + 28, dx: 120, dy: 0, delay: 400, text: text }); };
        f.message = function (text, kind) { msg.textContent = text || ''; msg.className = 'stackfield-msg' + (kind ? ' stackfield-msg--' + kind : ''); };
        f.markFallen = function (ids) { ids.forEach(function (id) { if (nodes[id]) nodes[id].classList.add('stackfield-block--fallen'); }); };
        /* 滑出畫面的方塊：在它滑出去的那一邊畫一個紅色箭頭和「滑出去了」（方塊本身只剩一小角看得到） */
        f.markOut = function (blocks, ids) {
            blocks.forEach(function (b) {
                if (ids.indexOf(b.id) < 0) return;
                var left = b.x < W / 2, y = Math.max(40, Math.min(svgH - 40, sy(Math.max(b.y, 0)))), x = left ? 22 : W - 22, d = left ? -1 : 1;
                kit.svg('polygon', { points: (x + d * 18) + ',' + y + ' ' + x + ',' + (y - 20) + ' ' + x + ',' + (y + 20), 'class': 'stackfield-outarrow' }, gFront);
                var t = kit.svg('text', { x: left ? 10 : W - 10, y: y - 30, 'class': 'stackfield-outtext', 'text-anchor': left ? 'start' : 'end' }, gFront);
                t.textContent = '滑出去了';
            });
        };

        /* 播放一次放下：res ＝ stack_core 的 drop() 結果。回傳 Promise（播完才 resolve） */
        f.play = function (res) {
            gGuide.style.display = 'none';
            var spec = piece, from = previewY(), to = res.spawn.y, cx = res.spawn.x;
            var dist = from - to, ms = dist > 0 ? Math.min(FALL_MS_MAX, 60 + dist * FALL_MS_PER_PX) : 0;
            var falling = prevNode;
            return api.my.tween(ms, function (e) { pose(falling, cx, from - dist * e, 0); }, kit.easeInQuad).then(function () {  /* my.tween(毫秒, 函式)：動畫補間 */
                falling.remove(); if (prevNode === falling) prevNode = null;
                nodes[res.id] = makeNode(spec, gBlocks);
                pose(nodes[res.id], cx, to, 0);
                    if (art && art.land) art.land(spec, cx, sy(to));          // 落地的那一瞬間（硬碰硬：只有灰塵，不會彈）
                var n = lastMoving(res.frames, 8) + 1, removed = 0;
                res.removedAt.forEach(function (r) { n = Math.max(n, Math.min(res.frames.length, r.frame + 1)); });
                function show(i) {
                    /* 播到「拿掉掉下去的方塊」那一格：讓它們淡出 */
                    while (removed < res.removedAt.length && i >= res.removedAt[removed].frame) {
                        res.removedAt[removed].ids.forEach(function (id) {
                            var g = nodes[id];
                            if (!g) return;
                            delete nodes[id];
                            g.classList.add('stackfield-block--gone');
                            api.my.after(FADE_MS, function () { g.remove(); });  /* my.after(毫秒, 函式)：過幾毫秒再執行 */
                        });
                        removed++;
                    }
                    res.frames[i].forEach(function (p) { if (nodes[p[0]]) pose(nodes[p[0]], p[1], p[2], p[3]); });
                }
                return api.my.tween(n * 1000 / 60, function (p) { show(Math.min(n - 1, Math.floor(p * n))); }, kit.linear);
            });
        };
        f.lastMoving = lastMoving;
        return f;
    };

    SU.lastMoving = lastMoving;
    /* 找一個放下去結果符合 want(result) 的左邊界：從 prefer 開始往兩邊每隔 step px 試（自動測試用，不改動原本盤面）。
       先用快速的複本試算挑位置，再用 replay（重做每一步，結果跟真的放下一模一樣）確認一次 */
    SU.findSpot = function (sim, spec, want, prefer, step, opts) {
        var SP = Reaction.stackPhys, snapshot = sim.snapshot(), max = sim.W - spec.w, start = Math.max(0, Math.min(max, Math.round(prefer == null ? max / 2 : prefer)));
        step = step || 4;
        function good(x) {
            if (!want(SP.trial(snapshot, spec, x, opts).result)) return false;
            return want(SP.drop(SP.replay(sim), spec, x, opts));
        }
        for (var k = 0; k <= snapshot.W; k += step) {
            var cands = k ? [start - k, start + k] : [start];
            for (var i = 0; i < cands.length; i++) {
                var x = cands[i];
                if (x < 0 || x > max) continue;
                if (good(x)) return x;
            }
        }
        return null;
    };

    global.Reaction.stackUI = SU;
})(window);
