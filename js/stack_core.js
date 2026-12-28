/* ═══════════════════════════════════════════════════════════════════
   stack_core.js — 「疊方塊」系列（重心疊疊樂 stackup、浮空疊疊樂 floatstack）共用的物理模擬（Reaction.stackPhys）
   只做計算、不碰畫面（Node 測試也直接用它）；畫面在 js/stack_ui.js。
   ───────────────────────────────────────────────────────────────────
   【物理引擎】vendor/planck.min.js（planck.js 1.5.1，MIT 授權，Box2D 的 JavaScript 版）。
   玩家意見（2026-12）：以前用自己寫的簡單判定（重心有沒有超出支撐範圍），把小方塊放進兩塊之間的夾縫會被判成「落在邊緣而傾倒」，
   動畫還會穿過旁邊的方塊。改用真的物理引擎之後：方塊可以歪著卡住、靠著別的方塊，只要不滑落、不倒塌就算成功。
   【座標】畫面單位是 px：x 由左到右，y 由地板往上（地板＝0）。引擎內部用公尺，PPM px ＝ 1 公尺。
   方塊用「重心」位置 (x, y) 和旋轉角 a（弧度，逆時針為正）描述。
   【一次放下】drop(方塊, 左邊界 x0)：
     1. 找出這塊正下方（x0～x0+w 之間）最高的東西，把方塊放在它上面 SPAWN_GAP px 的地方（剛好等寬的夾縫就直接放進縫裡）；
     2. 讓物理引擎一步一步算（每步 1/60 秒），直到所有方塊連續靜止 SETTLE_STEPS 步（或最多 MAX_STEPS 步），
        每一步的位置都記下來給畫面播放；
     3. 判定誰「掉了」（judge）：**只看有沒有滑出畫面**。方塊在畫面左右邊界以外的面積比例達到 outLimit 才算
        （浮空疊疊樂 1＝整塊滑出去；重心疊疊樂 0.9＝九成滑出去）。歪多少度、往下掉多遠、有沒有撞到別人都不算。
        （玩家意見 V1.63：以前用「轉超過幾度、掉超過幾 px」判定，歪著靠在方塊和圓形上、或整座塔只有一片歪掉，
        都被判成掉了，很不合理。）
        stopOnOut＝true（重心疊疊樂）：一有方塊達到 outLimit 就停止模擬，並讓它至少露出 MIN_PEEK px，玩家看得到是誰出局。
     4. 浮空圓形：分毫不差地停在單一圓形正上方的方塊（perched），現實中一定會滾下來，所以推它一下讓物理繼續算。
   【牆面（浮空疊疊樂，玩家意見 2026-12）】create({ wallH })／sim.setWalls(高度 px)：畫面左右兩邊各有一道牆（內側面剛好在 x ＝ 0 與 x ＝ W），
   從地板往上 wallH px 高，方塊撞到會被擋住、不會滑出畫面；牆頂以上還是空的，方塊照樣可以從牆頂翻出去。wallH ＝ 0 ＝沒有牆（重心疊疊樂沒有牆）。
   【穿過圓圈（浮空疊疊樂，玩家意見 2026-12 測試用）】create({ solidCircles: false })／sim.setSolidCircles(false)：圓圈沒有實體，
   方塊穿得過去、不能當支撐；sim.touching(c) 只看幾何上有沒有重疊，所以「碰到圓圈」照樣偵測得到。
   【終點（浮空疊疊樂）】drop 的 opts.goal ＝ { x, y, r }：方塊停穩之後，只要有方塊碰到這個圓形，就不再判斷「超過天花板」
   （終點就在天花板虛線的正下方，碰到它的塔當然會頂到天花板，不能因此判失敗）。
   模擬沒有亂數、固定步長；每次放下都先把整段算完、記下每一步，畫面再照著播，所以判定跟看到的一定一致。
   ═══════════════════════════════════════════════════════════════════ */
(function (global) {
    'use strict';
    var planck = global.planck;
    var SP = {};

    /* ═══ 可以自己調的參數（物理手感與判定）═══ */
    var PPM = 48;                       /* 幾 px ＝ 1 公尺（重心疊疊樂的方塊高 48px ＝ 1 公尺） */
    var GRAVITY = 20;                   /* 重力（公尺／秒²）。比真實的 9.8 大，方塊落下比較俐落；不影響「站不站得住」 */
    var FRICTION = 0.6;                 /* 方塊之間的摩擦係數（0.6 ≈ 斜面超過 31 度才會滑） */
    var FLOOR_FRICTION = 0.7;           /* 地板的摩擦係數 */
    var DT = 1 / 60;                    /* 每一步模擬多少秒 */
    var VEL_IT = 12, POS_IT = 8;        /* 引擎每一步解算的次數（越多越穩、越慢） */
    var SPAWN_GAP = 4;                  /* 方塊從最高支撐物上方多少 px 開始落（很小＝輕輕放下，不會把塔砸壞） */
    var SPAWN_V = 1.2;                  /* 開始落下時的向下速度（公尺／秒） */
    var STRIP_EPS = 0.75;               /* 找正下方支撐物時，左右各縮進多少 px（剛好貼著邊不算「在正下方」，才能放進等寬的夾縫） */
    var SETTLE_V = 0.03, SETTLE_W = 0.04;   /* 速度（公尺／秒）與轉速（弧度／秒）都低於這個值算「靜止」 */
    var SETTLE_STEPS = 90;              /* 全部靜止連續多少步才算停下來（90 步＝1.5 秒；太短會把「還在慢慢滑」的當成停住了） */
    var MAX_STEPS = 1500;               /* 一次放下最多模擬幾步（25 秒） */
    var MIN_PEEK = 16;                  /* 滑出畫面被判出局的方塊，至少讓它露出多寬（px），玩家才看得到 */
    var NUDGE_W = 1.6, NUDGE_V = 0.4;   /* 推停在單一圓形頂端的方塊一下：給它的轉速（弧度／秒）與橫向速度（公尺／秒）；第 2、3 次橫向推得更用力 */
    var PERCH_TRIES = 3;                /* 最多推幾次 */
    var PERCH_STEPS = 120;              /* 在單一圓形上搖了連續這麼多步（2 秒）還沒停，不用等它停就推（寬三角形會一直前後晃） */
    var TOUCH_TOL = 3;                  /* 方塊離浮空圓形幾 px 以內算「碰到」 */
var WALL_T = 40;                    /* 牆的厚度（px）：很厚，方塊才不會穿過去（畫面上畫多厚是 stack_ui 的事，跟這個無關） */

    function copy(o) { var d = {}; for (var k in o) d[k] = o[k]; return d; }

    /* ═══ 形狀 ═══ */
    /* 方塊的外框頂點（px），以外接矩形左下角為原點、逆時針。kind：'rect' 長方形、'trap' 梯形（頂寬＝底寬×trapTop）、'tri' 三角形 */
    function outline(kind, w, h, trapTop) {
        if (kind === 'tri') return [[0, 0], [w, 0], [w / 2, h]];
        if (kind === 'trap') { var e = w * (1 - (trapTop == null ? 0.5 : trapTop)) / 2; return [[0, 0], [w, 0], [w - e, h], [e, h]]; }
        return [[0, 0], [w, 0], [w, h], [0, h]];
    }
    /* 重心高度（從底邊算）：長方形在中間、三角形在 1/3、梯形介於兩者之間 */
    function centroidY(kind, w, h, trapTop) {
        if (kind === 'tri') return h / 3;
        if (kind === 'trap') { var t = w * (trapTop == null ? 0.5 : trapTop); return h * (w + 2 * t) / (3 * (w + t)); }
        return h / 2;
    }
    /* 以重心為原點的頂點 */
    function localVerts(b, trapTop) {
        var cy = centroidY(b.kind, b.w, b.h, trapTop);
        return outline(b.kind, b.w, b.h, trapTop).map(function (p) { return [p[0] - b.w / 2, p[1] - cy]; });
    }
    /* 某個姿勢（重心 x、y、角度 a）下的頂點（世界座標 px） */
    function worldVerts(b, trapTop) {
        var c = Math.cos(b.a || 0), s = Math.sin(b.a || 0);
        return localVerts(b, trapTop).map(function (p) { return [b.x + p[0] * c - p[1] * s, b.y + p[0] * s + p[1] * c]; });
    }
    /* 凸多邊形往內縮 d px（引擎的多邊形外面有一圈很薄的緩衝，碰撞外形先往內縮同樣多，看起來才不會有縫） */
    function inset(pts, d) {
        var n = pts.length, lines = [], i;
        for (i = 0; i < n; i++) {
            var p = pts[i], q = pts[(i + 1) % n], dx = q[0] - p[0], dy = q[1] - p[1], len = Math.sqrt(dx * dx + dy * dy);
            var nx = -dy / len, ny = dx / len;          /* 逆時針的多邊形，往內的法向量 */
            lines.push({ px: p[0] + nx * d, py: p[1] + ny * d, dx: dx / len, dy: dy / len });
        }
        var out = [];
        for (i = 0; i < n; i++) {
            var a = lines[(i + n - 1) % n], b = lines[i];   /* 相鄰兩條平移後的邊相交，就是新的頂點 */
            var den = a.dx * b.dy - a.dy * b.dx, t = ((b.px - a.px) * b.dy - (b.py - a.py) * b.dx) / den;
            out.push([a.px + a.dx * t, a.py + a.dy * t]);
        }
        return out;
    }
    /* 凸多邊形在 a ≤ x ≤ b 這一段裡最高的 y；完全不在這一段就回傳 -Infinity */
    function topInStrip(verts, a, b) {
        var best = -Infinity, n = verts.length;
        for (var i = 0; i < n; i++) {
            var p = verts[i], q = verts[(i + 1) % n];
            if (p[0] >= a && p[0] <= b && p[1] > best) best = p[1];
            [a, b].forEach(function (x) {               /* 邊跟左右兩條界線的交點 */
                if ((p[0] - x) * (q[0] - x) < 0) { var y = p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0]); if (y > best) best = y; }
            });
        }
        return best;
    }
    function bbox(vs) {
        var b = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
        vs.forEach(function (p) { b.x0 = Math.min(b.x0, p[0]); b.x1 = Math.max(b.x1, p[0]); b.y0 = Math.min(b.y0, p[1]); b.y1 = Math.max(b.y1, p[1]); });
        return b;
    }
    function circleTopInStrip(c, a, b) {
        if (c.x >= a && c.x <= b) return c.y + c.r;
        var dx = c.x < a ? a - c.x : c.x - b;
        return dx < c.r ? c.y + Math.sqrt(c.r * c.r - dx * dx) : -Infinity;
    }
    /* 寬 w、左邊界 x0 的方塊，正下方最高的東西有多高（沒有就是地板 0） */
    function restHeight(blocks, circles, x0, w, trapTop) {
        var a = x0 + STRIP_EPS, b = x0 + w - STRIP_EPS, top = 0;
        blocks.forEach(function (bl) { var t = topInStrip(worldVerts(bl, trapTop), a, b); if (t > top) top = t; });
        circles.forEach(function (c) { var t = circleTopInStrip(c, a, b); if (t > top) top = t; });
        return top;
    }
    function topOf(b, trapTop) { return Math.max.apply(null, worldVerts(b, trapTop).map(function (p) { return p[1]; })); }
    /* 圓心到多邊形的最短距離（圓心在多邊形裡面回傳 0） */
    function polyDist(verts, x, y) {
        var inside = true, best = Infinity, n = verts.length;
        for (var i = 0; i < n; i++) {
            var p = verts[i], q = verts[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1];
            if (ex * (y - p[1]) - ey * (x - p[0]) < 0) inside = false;
            var t = Math.max(0, Math.min(1, ((x - p[0]) * ex + (y - p[1]) * ey) / (ex * ex + ey * ey)));
            var dx = x - p[0] - ex * t, dy = y - p[1] - ey * t;
            best = Math.min(best, Math.sqrt(dx * dx + dy * dy));
        }
        return inside ? 0 : best;
    }

    /* 凸多邊形用一條界線切掉一半：只留下 side(p) ≥ 0 的部分 */
    function clipSide(poly, side) {
        var out = [];
        for (var i = 0; i < poly.length; i++) {
            var p = poly[i], q = poly[(i + 1) % poly.length], a = side(p), b = side(q);
            if (a >= 0) out.push(p);
            if ((a >= 0) !== (b >= 0)) { var t = a / (a - b); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
        }
        return out;
    }
    function polyArea(poly) {
        var s = 0;
        for (var i = 0; i < poly.length; i++) { var p = poly[i], q = poly[(i + 1) % poly.length]; s += p[0] * q[1] - q[0] * p[1]; }
        return Math.abs(s) / 2;
    }
    /* 方塊有幾成面積在畫面左右邊界（0～W）以外：0＝整塊在畫面裡、1＝整塊滑出去了 */
    function outShare(b, W, trapTop) {
        var vs = worldVerts(b, trapTop), inside = clipSide(clipSide(vs, function (p) { return p[0]; }), function (p) { return W - p[0]; });
        return 1 - (inside.length > 2 ? polyArea(inside) / polyArea(vs) : 0);
    }

    /* ═══ 一個「盤面」═══
       sim = create({ W: 畫面寬, ZH: 天花板高度, trapTop, outLimit, stopOnOut })。
       sim.blocks 是盤面上的方塊（含目前姿勢），sim.circles 是浮空圓形。
       outLimit：滑出畫面幾成算掉了（預設 1＝整塊）；stopOnOut：一有方塊掉了就停止模擬。 */
    function create(o) {
        var sim = { W: o.W, ZH: o.ZH, trapTop: o.trapTop == null ? 0.5 : o.trapTop, outLimit: o.outLimit == null ? 1 : o.outLimit, stopOnOut: !!o.stopOnOut, blocks: [], circles: [], nextId: 1, history: [], wallH: 0, wallH0: o.wallH > 0 ? o.wallH : 0, friction: o.friction == null ? FRICTION : o.friction, solid: o.solidCircles !== false, solid0: o.solidCircles !== false };   /* solid：浮空圓形有沒有實體；solid0：一開始的值（replay 用） */   /* friction：這個盤面方塊與圓形的摩擦係數 */  /* history：做過的每一步（replay 用）；wallH：兩側牆「現在」的高度（px），0＝沒有牆；wallH0：一開始的高度（replay 從頭重做用） */
        var world = null, floor = null, bodies = {}, circleBodies = [], solidList = [], wallBodies = [];    /* solidList：目前有實體的圓形（跟 circleBodies 一一對應） */
        var rpx = planck.Settings.polygonRadius * PPM;  /* 多邊形外圈緩衝的厚度（px） */
        /* 整局沿用同一個物理世界（引擎會記住每個接觸點上一步的受力，塔才穩得住；每一步都重建的話，微斜的高塔會慢慢滑） */
        world = new planck.World(planck.Vec2(0, -GRAVITY));
        /* 地板：很厚的靜止長方形，左右各多伸出一個畫面寬（滑出畫面的方塊不會掉到無底洞）；上緣剛好是 y = 0 */
        var hy = 1;
        floor = world.createBody();
        floor.createFixture(new planck.Box(1.5 * sim.W / PPM, hy, planck.Vec2(sim.W / 2 / PPM, -hy - planck.Settings.polygonRadius)), { friction: FLOOR_FRICTION });

        /* 設定左右兩側牆的高度（px；0＝拆掉）。牆是很厚的靜止長方形，內側面剛好貼在畫面左右邊界（x ＝ 0、x ＝ W），
           底下一直伸到地板下面 1 公尺，所以方塊沿著牆滑下去不會卡在牆腳。拆掉或改高度之後，盤面上的方塊都叫醒，讓物理重新算一次 */
        sim.setWalls = function (h, internal) {
            if (!internal) sim.history.push({ op: 'walls', h: h });
            wallBodies.forEach(function (w) { world.destroyBody(w); });
            wallBodies = [];
            sim.wallH = h > 0 ? h : 0;
            if (sim.wallH > 0) {
                var r = planck.Settings.polygonRadius, top = sim.wallH / PPM - r, bottom = -1, hx = WALL_T / 2 / PPM;
                [-1, 1].forEach(function (side) {
                    var body = world.createBody();
                    var cx = side < 0 ? -hx - r : sim.W / PPM + hx + r;        /* 內側面剛好在 x ＝ 0（左）或 x ＝ W（右）；r＝引擎多邊形外圈緩衝，往外讓一點 */
                    body.createFixture(new planck.Box(hx, (top - bottom) / 2, planck.Vec2(cx, (top + bottom) / 2)), { friction: FLOOR_FRICTION });
                    wallBodies.push(body);
                });
            }
            sim.blocks.forEach(function (bl) { if (bodies[bl.id]) bodies[bl.id].setAwake(true); });
        };
        if (o.wallH > 0) sim.setWalls(o.wallH, true);

        function makeBody(b) {
            var body = world.createBody({ type: 'dynamic', position: planck.Vec2(b.x / PPM, b.y / PPM), angle: b.a || 0 });
            var shape = inset(localVerts(b, sim.trapTop), rpx).map(function (p) { return planck.Vec2(p[0] / PPM, p[1] / PPM); });
            body.createFixture(new planck.Polygon(shape), { density: 1, friction: sim.friction, restitution: 0 });
            bodies[b.id] = body;
            return body;
        }
        /* 放一個浮空圓形：固定不動，但是方塊碰得到、靠得住（solid 是 false 的盤面只記下位置，沒有實體） */
        function makeCircleBody(c) {
            var body = world.createBody({ position: planck.Vec2(c.x / PPM, c.y / PPM) });
            body.createFixture(new planck.Circle(c.r / PPM), { friction: sim.friction });
            circleBodies.push(body); solidList.push(c);
        }
        sim.addCircle = function (c) {
            sim.history.push({ op: 'circle', c: copy(c) });
            if (sim.solid) makeCircleBody(c);
            sim.circles.push(c);
            return c;
        };
        /* 切換浮空圓形有沒有實體。變回實心時，正被方塊蓋住的圓形維持沒有實體（不然方塊會被彈飛） */
        sim.setSolidCircles = function (on) {
            on = !!on;
            if (on === sim.solid) return;
            sim.history.push({ op: 'solid', on: on });
            circleBodies.forEach(function (body) { world.destroyBody(body); });
            circleBodies = []; solidList = []; sim.solid = on;
            if (on) sim.circles.forEach(function (c) {
                if (!sim.blocks.some(function (bl) { return polyDist(worldVerts(bl, sim.trapTop), c.x, c.y) < c.r; })) makeCircleBody(c);
            });
            sim.blocks.forEach(function (bl) { if (bodies[bl.id]) bodies[bl.id].setAwake(true); });
        };
        /* 把方塊直接放在指定的姿勢（還原盤面用；ref ＝ 判定「有沒有掉」的基準姿勢） */
        sim.place = function (b, internal) {
            if (!internal) sim.history.push({ op: 'place', b: copy(b) });
            var bl = { id: b.id != null ? b.id : sim.nextId++, kind: b.kind, w: b.w, h: b.h, hue: b.hue, x: b.x, y: b.y, a: b.a || 0 };
            bl.ref = { x: bl.x, y: bl.y, a: bl.a };
            sim.nextId = Math.max(sim.nextId, bl.id + 1);
            sim.blocks.push(bl); makeBody(bl);
            return bl;
        };
        function readPoses() {
            sim.blocks.forEach(function (bl) {
                var body = bodies[bl.id], p = body.getPosition();
                bl.x = p.x * PPM; bl.y = p.y * PPM; bl.a = body.getAngle();
            });
        }
        function frame() { return sim.blocks.map(function (bl) { return [bl.id, bl.x, bl.y, bl.a]; }); }
        function quiet() {
            for (var k = 0; k < sim.blocks.length; k++) {
                var body = bodies[sim.blocks[k].id], v = body.getLinearVelocity();
                if (v.x * v.x + v.y * v.y > SETTLE_V * SETTLE_V || Math.abs(body.getAngularVelocity()) > SETTLE_W) return false;
            }
            return true;
        }
        /* 這塊滑出畫面的比例有沒有到「掉了」的標準 */
        function isOut(bl) { return outShare(bl, sim.W, sim.trapTop) >= sim.outLimit - 1e-6; }
        /* 出局的方塊往畫面裡挪回來一點點，至少露出 MIN_PEEK px（只改畫面看到的位置：這一局已經結束了） */
        function peek(bl) {
            var box = bbox(worldVerts(bl, sim.trapTop)), need = Math.min(MIN_PEEK, (box.x1 - box.x0) / 2);
            if (box.x1 < need) bl.x += need - box.x1;
            else if (box.x0 > sim.W - need) bl.x -= box.x0 - (sim.W - need);
        }
        /* 一直模擬到全部靜止（stopOnOut 時，一有方塊滑出畫面也停）；每一步的位置加進 frames。回傳 { steps, settled }。
           watchPerch＝true：有方塊停在單一圓形上連續 PERCH_STEPS 步就先停下來（讓呼叫的人推它） */
        sim.run = function (frames, watchPerch) {
            var calm = 0, onOne = 0;
            for (var s = 1; s <= MAX_STEPS; s++) {
                world.step(DT, VEL_IT, POS_IT);
                readPoses();
                if (sim.stopOnOut && sim.blocks.some(isOut)) {
                    sim.out = sim.blocks.filter(isOut).map(function (bl) { return bl.id; });  /* 記下是誰出局（挪回來露出一點之後，比例會小於標準） */
                    sim.blocks.forEach(function (bl) { if (sim.out.indexOf(bl.id) >= 0) peek(bl); });
                    if (frames) frames.push(frame());
                    return { steps: s, settled: false };
                }
                if (frames) frames.push(frame());
                calm = quiet() ? calm + 1 : 0;
                if (calm >= SETTLE_STEPS) return { steps: s, settled: true };
                if (watchPerch && circleBodies.length) {
                    onOne = sim.blocks.some(sim.perched) ? onOne + 1 : 0;
                    if (onOne >= PERCH_STEPS) return { steps: s, settled: false };
                }
            }
            return { steps: MAX_STEPS, settled: false };
        };
        /* 開始放下一塊：spec＝{ kind, w, h, hue }，x0＝左邊界。回傳新方塊（含 spawn：開始落下時的重心位置） */
        sim.spawn = function (spec, x0) {
            var rest = restHeight(sim.blocks, solidList, x0, spec.w, sim.trapTop);     /* 沒有實體的圓形不能當支撐 */
            var cy = centroidY(spec.kind, spec.w, spec.h, sim.trapTop);
            var bl = sim.place({ kind: spec.kind, w: spec.w, h: spec.h, hue: spec.hue, x: x0 + spec.w / 2, y: rest + SPAWN_GAP + cy, a: 0 }, true);
            bl.spawn = { x: bl.x, y: bl.y, rest: rest, bottom: rest + SPAWN_GAP };
            var body = bodies[bl.id];
            body.setLinearVelocity(planck.Vec2(0, -SPAWN_V));
            body.setBullet(true);                       /* 快速移動的方塊用「連續碰撞偵測」，不會穿過別人 */
            return bl;
        };
        /* 方塊 bl 是不是「只頂在一個浮空圓形上」：碰到的東西只有那一個圓形（沒有地板、沒有別的方塊）。回傳那個圓形的引擎物件。
           引擎裡分毫不差地放在圓形正上方會一直平衡著，現實中做不到，不能讓這一招白拿圓形 */
        sim.perched = function (bl) {
            var only = null;
            for (var ce = bodies[bl.id].getContactList(); ce; ce = ce.next) {
                if (!ce.contact.isTouching()) continue;
                if (circleBodies.indexOf(ce.other) < 0 || (only && only !== ce.other)) return null;
                only = ce.other;
            }
            return only;
        };
        /* 把停在單一圓形頂端的方塊推一下（往它重心偏的那一邊），讓物理繼續算；回傳推了幾塊。power＝橫向力道的倍數。
           寬的三角形重心比圓的半徑還低，照物理是「推一下會自己晃回來」的穩定平衡，要推得夠用力才滾得下去 */
        sim.nudge = function (power) {
            var n = 0;
            sim.blocks.forEach(function (bl) {
                var c = sim.perched(bl);
                if (!c) return;
                var dir = bl.x >= c.getPosition().x * PPM ? 1 : -1, body = bodies[bl.id];
                body.setAwake(true);
                body.setAngularVelocity(-dir * NUDGE_W);    /* 引擎裡逆時針是正：往右倒＝順時針 */
                body.setLinearVelocity(planck.Vec2(dir * NUDGE_V * (power || 1), 0));
                n++;
            });
            return n;
        };
        /* 判定：回傳掉了（滑出畫面）的方塊 [{ id, reason: 'out' }] */
        sim.judge = function () {
            return sim.blocks.filter(function (bl) { return isOut(bl) || (sim.out && sim.out.indexOf(bl.id) >= 0); }).map(function (bl) { return { id: bl.id, reason: 'out' }; });
        };
        /* 確認這一步成功：把目前姿勢記成新的基準 */
        sim.commit = function () {
            sim.history.push({ op: 'commit' });
            sim.blocks.forEach(function (bl) { bl.ref = { x: bl.x, y: bl.y, a: bl.a }; delete bl.spawn; if (bodies[bl.id]) bodies[bl.id].setBullet(false); });
        };
        /* 拿掉幾塊（浮空疊疊樂：掉下去的方塊就浪費掉） */
        sim.remove = function (ids) {
            ids.forEach(function (id) { if (bodies[id]) { world.destroyBody(bodies[id]); delete bodies[id]; } });
            sim.blocks = sim.blocks.filter(function (bl) { return ids.indexOf(bl.id) < 0; });
            sim.blocks.forEach(function (bl) { bodies[bl.id].setAwake(true); });
        };
        /* 超過天花板的方塊編號 */
        sim.overCeiling = function () { return sim.blocks.filter(function (bl) { return topOf(bl, sim.trapTop) > sim.ZH + 0.5; }).map(function (bl) { return bl.id; }); };
        /* 目前碰到圓形 c 的方塊編號 */
        sim.touching = function (c) {
            return sim.blocks.filter(function (bl) { return polyDist(worldVerts(bl, sim.trapTop), c.x, c.y) <= c.r + TOUCH_TOL; }).map(function (bl) { return bl.id; });
        };
        /* 目前的盤面（純資料，可以拿去複製一個新盤面做「如果放這裡會怎樣」的試算） */
        sim.snapshot = function () {
            return {
                W: sim.W, ZH: sim.ZH, trapTop: sim.trapTop, outLimit: sim.outLimit, stopOnOut: sim.stopOnOut, nextId: sim.nextId, wallH: sim.wallH, friction: sim.friction, solidCircles: sim.solid,
                circles: sim.circles.map(function (c) { var d = {}; for (var k in c) d[k] = c[k]; return d; }),
                blocks: sim.blocks.map(function (bl) { return { id: bl.id, kind: bl.kind, w: bl.w, h: bl.h, hue: bl.hue, x: bl.x, y: bl.y, a: bl.a }; })
            };
        };
        return sim;
    }
    function fromSnapshot(s) {
        var sim = create(s);
        s.circles.forEach(function (c) { var d = {}; for (var k in c) d[k] = c[k]; sim.addCircle(d); });
        s.blocks.forEach(function (b) { sim.place(b); });
        sim.nextId = s.nextId;
        return sim;
    }

    /* ═══ 放下一塊，算到結束 ═══
       opts.removeFallen＝true：掉下去的方塊拿掉、再繼續算（可能連帶別人也掉）——浮空疊疊樂用；
       false：只判定，不拿掉——重心疊疊樂用（一掉就結束，畫面照樣看得到怎麼倒的）。
       opts.goal＝{ x, y, r }（浮空疊疊樂的「終」圓圈）：停穩之後只要有方塊碰到它，就不判斷「超過天花板」。
       回傳 { id, spawn, frames, fallen:[{id,reason}], removedAt:[{ frame, ids }], ceiling:[id], ok } */
    function drop(sim, spec, x0, opts) {
        opts = opts || {};
        sim.history.push({ op: 'drop', spec: copy(spec), x0: x0, opts: copy(opts) });
        var bl = sim.spawn(spec, x0), id = bl.id, spawn = { x: bl.spawn.x, y: bl.spawn.y, bottom: bl.spawn.bottom };
        var frames = [], removedAt = [], fallen = [], ceiling = [];
        /* 算到靜止；停在單一圓形頂端的推一下再算 */
        function settle() {
            var res = sim.run(frames, true);
            for (var k = 0; k < PERCH_TRIES && sim.nudge(1 + 4 * k); k++) res = sim.run(frames, k + 1 < PERCH_TRIES);
            return res;
        }
        var r = settle();
        /* 超過天花板的方塊編號：停穩之後已經碰到終點的話，不判（玩家意見：終點就在天花板下緣，碰到終點的塔一定頂到天花板） */
        function overCeil() { return opts.noCeiling || (opts.goal && sim.touching(opts.goal).length) ? [] : sim.overCeiling(); }   /* noCeiling：沒有天花板（浮空疊疊樂） */
        if (!opts.removeFallen) {
            fallen = sim.judge();
            ceiling = overCeil().filter(function (k) { return !fallen.some(function (f) { return f.id === k; }); });
        } else {
            for (var pass = 0; pass < 6; pass++) {
                var gone = sim.judge(), high = overCeil();
                high.forEach(function (k) { if (!gone.some(function (f) { return f.id === k; })) { gone.push({ id: k, reason: 'ceiling' }); ceiling.push(k); } });
                if (!gone.length) break;
                var ids = gone.map(function (f) { return f.id; });
                fallen = fallen.concat(gone);
                removedAt.push({ frame: frames.length, ids: ids });
                sim.remove(ids);
                r = settle();
            }
        }
        var ok = !fallen.length && !ceiling.length;
        return { id: id, spawn: spawn, frames: frames, fallen: fallen, removedAt: removedAt, ceiling: ceiling, settled: r.settled, ok: ok };
    }
    /* 把 sim 做過的每一步在全新的盤面上重做一次：得到跟 sim 完全一樣的盤面（引擎沒有亂數，同樣步驟一定同樣結果）。
       比 fromSnapshot 慢（盤面越高越慢），但結果保證跟原本的 sim 一模一樣 */
    function replay(sim) {
        var init = copy(sim); init.wallH = sim.wallH0; init.solidCircles = sim.solid0;     /* 從頭重做：牆也要回到一開始的高度，中途改過牆的步驟（history 的 walls）會照順序重做 */
        var out = create(init);
        sim.history.forEach(function (e) {
            if (e.op === 'circle') out.addCircle(copy(e.c));
            else if (e.op === 'walls') out.setWalls(e.h);
            else if (e.op === 'solid') out.setSolidCircles(e.on);
            else if (e.op === 'place') out.place(copy(e.b));
            else if (e.op === 'commit') out.commit();
            else drop(out, e.spec, e.x0, e.opts);
        });
        return out;
    }
    /* 試算（不改動原本的盤面）：在 snapshot 的複本上放一塊，回傳 { result, sim } */
    function trial(snapshot, spec, x0, opts) {
        var sim = fromSnapshot(snapshot);
        return { result: drop(sim, spec, x0, opts), sim: sim };
    }

    SP.available = function () { return !!planck; };
    SP.CFG = {
        PPM: PPM, GRAVITY: GRAVITY, FRICTION: FRICTION, SPAWN_GAP: SPAWN_GAP, MAX_STEPS: MAX_STEPS, SETTLE_STEPS: SETTLE_STEPS,
        MIN_PEEK: MIN_PEEK, TOUCH_TOL: TOUCH_TOL
    };
    SP.outline = outline; SP.centroidY = centroidY; SP.localVerts = localVerts; SP.worldVerts = worldVerts; SP.inset = inset;
    SP.topInStrip = topInStrip; SP.restHeight = restHeight; SP.topOf = topOf; SP.polyDist = polyDist; SP.outShare = outShare;
    SP.create = create; SP.fromSnapshot = fromSnapshot; SP.replay = replay; SP.drop = drop; SP.trial = trial;

    global.Reaction.stackPhys = SP;
})(window);
