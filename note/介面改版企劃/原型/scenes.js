/* scenes.js — 粒子水的七個示範場景
   每個場景：{ n 名稱, d 一句說明, v 畫面設定, make(S) → update(t, dt, 手指) }。手指＝{x,y,on}，沒有手指時場景會自己演示。 */
window.SCENES = (function () {
  'use strict';
  var lin = function (hex) { return [16, 8, 0].map(function (s) { return Math.pow((parseInt(hex, 16) >> s & 255) / 255, 2.2); }); };
  var WATER = lin('3f9fd0'), TEA = lin('c8752a'), HONEY = lin('eb9a14'), PINK = lin('ee5f86'), YEL = lin('ffd83a'), BLUE = lin('2f9fe0'), GREEN = lin('57b46a'), CREAM = lin('fff4dc'), RED = lin('d8402f'), ORG = lin('ee8a2c'), TEAL = lin('2f9f96'), WOOD = lin('c9935a');
  // 距離小工具（負的＝在形狀裡面）
  var box = function (x, y, cx, cy, hx, hy, r) { r = r || 0; var u = Math.abs(x - cx) - hx + r, v = Math.abs(y - cy) - hy + r; return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - r; };
  var cir = function (x, y, cx, cy, r) { return Math.hypot(x - cx, y - cy) - r; };
  var seg = function (x, y, a, b, c, d) { var dx = c - a, dy = d - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy + 1e-6))); return Math.hypot(x - a - dx * t, y - b - dy * t); };
  var poly = function (x, y, P) { var m = 1e9; for (var i = 0; i + 1 < P.length; i++) m = Math.min(m, seg(x, y, P[i][0], P[i][1], P[i + 1][0], P[i + 1][1])); return m; };
  var arc = function (cx, cy, r, a, b, n) { var o = []; for (var i = 0; i <= n; i++) { var t = a + (b - a) * i / n; o.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); } return o; };
  var tri = function (x, y, cx, cy, R) { var m = -1e9; for (var k = 0; k < 3; k++) { var e = k * 2.0944 - .5236; m = Math.max(m, (x - cx) * Math.cos(e) + (y - cy) * Math.sin(e)); } return m - R * .5; };
  var room = function (x, y, x0, y0, x1, y1, r) { return -box(x, y, (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2, r); };  // 房間：外面都是牆
  // 水龍頭：每秒流多少顆；gap 控制水柱寬
  function tap(S, x, y, w, vx, vy, col) { var acc = 0; return function (dt, ox) { ox = ox || 0; var sp = Math.hypot(vx, vy); acc += sp * dt / S.d0; while (acc >= 1) { acc--; for (var u = -w / 2 + S.d0 / 2; u < w / 2; u += S.d0) S.add(x + ox - vy / sp * u + vx * dt * acc, y + vx / sp * u + vy * dt * acc, col, vx + Math.random() * 8 - 4, vy + Math.random() * 8 - 4); } }; }
  // 手指推水：一顆看得見的大球
  function ballFollow(b, tx, ty, dt, max) { var dx = (tx - b.x) / dt, dy = (ty - b.y) / dt, L = Math.hypot(dx, dy), k = Math.min(1, (max || 900) / (L || 1)) * .35; b.vx = dx * k; b.vy = dy * k; }

  return {
    slosh: {
      n: '重力與外力：晃動水缸', d: '水缸傾斜、倒轉、左右甩', two: { c: PINK, at: function (x) { return x > 250; } }, v: { op: .42, bg: [.82, .78, .70] },
      make: function (S) {
        S.walls(function (x, y) { return Math.min(room(x, y, 44, 130, 456, 770, 60), Math.min(box(x, y, 250, 300, 60, 11, 10), box(x, y, 250, 600, 60, 11, 10))); });
        S.foam = .8; S.fill(50, 470, 450, 766, WATER); var ball = S.body(0, 150, 420, [30], { dens: .35, col: ORG, pat: 1 });
        return function (t, dt, f) { // 重力方向：左傾 → 右傾 → 上下顛倒 → 左右甩
          var a = 0, ext = 0, T = t % 20; if (f.on) { var dx = f.x - 250, dy = f.y - 450, L = Math.hypot(dx, dy) || 1; S.g = [1500 * dx / L, 1500 * dy / L]; return { g: S.g }; }
          if (T < 2) a = 0; else if (T < 5) a = .9 * Math.sin((T - 2) / 3 * Math.PI); else if (T < 8) a = -1.2 * Math.sin((T - 5) / 3 * Math.PI); else if (T < 15) a = Math.PI * 2 * Math.pow(Math.sin((T - 8) / 14 * Math.PI), 2); else if (T < 18.5) ext = 1500 * Math.sin((T - 15) * 7.5);
          S.g = [1500 * Math.sin(a) + ext, 1500 * Math.cos(a)]; return { g: S.g };
        };
      }
    },
    slide: {
      n: '重力滑動：水和蜂蜜', end: 30, d: '同樣的坡道：左邊清水，右邊蜂蜜', v: { op: .62, bg: [.80, .80, .72], wall: [.44, .42, .36] },
      make: function (S) {
        S.walls(function (x, y) {
          var u = x < 250 ? x : x - 250, m = 1e9; [[20, 210, 168, 250], [230, 320, 82, 362], [20, 432, 168, 474], [230, 544, 82, 588]].forEach(function (q) { m = Math.min(m, seg(u, y, q[0], q[1], q[2], q[3]) - 8); });
          return Math.min(m, Math.abs(x - 250) - 8, x - 12, 488 - x, 800 - y, y < 640 ? 1e9 : 1e9);
        });
        S.foam = .9; S.visc = .03; S.body(1, 70, 112, [24, 12], { col: WATER, ghost: 1 }); S.body(1, 320, 112, [24, 12], { col: HONEY, ghost: 1 }); var w = tap(S, 70, 114, 26, 30, 330, WATER), hn = tap(S, 320, 114, 30, 12, 130, HONEY);
        S.split = 250; S.sticky2 = .87;   // 只有右半邊（蜂蜜）很黏
        return function (t, dt) { if (S.n < 4300 * S.q) { if (t < 13) w(dt); if (t < 24) hn(dt); } return {}; };
      }
    },
    push: {
      n: '幾何圖形推動流體', d: '球、推板、轉輪把水擠開、捲起', two: { c: YEL, at: function (x) { return x > 250; } }, v: { op: .5, bg: [.78, .80, .78] },
      make: function (S) {
        S.walls(function (x, y) { return room(x, y, 24, 110, 476, 780, 46); }); S.foam = 1;
        var ball = S.body(0, 120, 250, [40], { col: RED, pat: 1 }), wheel = S.body(2, 335, 590, [74, 4, 9], { col: YEL }), slab = S.body(1, 60, 600, [13, 78], { col: TEAL });
        S.fill(30, 480, 470, 776, function (x) { return x < 250 ? lin('3f9fd0') : lin('45b6c4'); });
        return function (t, dt, f) {
          var T = t % 22, x = 130, y = 300; wheel.w = T < 6 ? 0 : T < 13 ? 5.5 : T < 20 ? -5.5 : 0;
          slab.vx = ((T > 13 && T < 20 ? 110 + 62 * Math.sin((T - 13) * 2.7 - 1.57) : 48) - slab.x) * 6;
          if (f.on) { x = f.x; y = f.y; } else if (T < 5.6) { x = 150 + 50 * Math.sin(T * 1.2); y = 250 + 390 * Math.pow(Math.sin(T * 1.12), 4); } else if (T < 13) { x = 130; y = 190; } else { x = 250 + 60 * Math.sin(T); y = 190; }
          ballFollow(ball, Math.max(66, Math.min(434, x)), Math.max(152, Math.min(738, y)), dt); return {};
        };
      }
    },
    flow: {
      n: '流過固定的幾何圖形', end: 19, d: '水流碰到形狀就分開、繞過、再匯合', v: { op: .72, bg: [.80, .77, .74], wall: [.42, .40, .46] },
      make: function (S) {
        S.walls(function (x, y) {
          var m = Math.min(x - 10, 490 - x); [[150, 250, 44], [350, 250, 44], [60, 560, 38], [440, 560, 38]].forEach(function (q) { m = Math.min(m, cir(x, y, q[0], q[1], q[2])); });
          m = Math.min(m, box(x, y, 250, 372, 46, 34, 8), box(x, y, 92, 408, 34, 34, 8), box(x, y, 408, 408, 34, 34, 8), tri(x, y, 170, 560, 54), tri(x, y, 330, 560, 54), tri(x, y, 250, 268, 30), cir(x, y, 250, 690, 46), box(x, y, 120, 712, 42, 24, 8), box(x, y, 380, 712, 42, 24, 8)); return m;
        });
        S.foam = .5; S.mixc = .05; S.visc = .05; var a = tap(S, 150, 96, 92, 0, 430, BLUE), b = tap(S, 350, 96, 92, 0, 430, YEL), na = S.body(1, 150, 92, [56, 13], { col: BLUE, ghost: 1 }), nb = S.body(1, 350, 92, [56, 13], { col: YEL, ghost: 1 });
        return function (t, dt) { if (t < 16) { var s = 52 * Math.sin(t * 1.3); a(dt, s); b(dt, -s); na.vx = (150 + s - na.x) / dt; nb.vx = (350 - s - nb.x) / dt; } else na.vx = nb.vx = 0; return {}; };
      }
    },
    carry: {
      n: '流體推動幾何圖形', d: '水流轉動水車，沖走球和木箱', two: { c: PINK, at: function (x, y) { return y > 600 && x > 200; } }, v: { op: .46, bg: [.80, .79, .70], wall: [.47, .36, .27] },
      make: function (S) {
        S.walls(function (x, y) { return Math.min(x - 10, 490 - x, 812 - y, seg(x, y, 0, 236, 178, 262) - 9, seg(x, y, 500, 408, 190, 470) - 10, seg(x, y, 500, 330, 500, 408) - 8); });
        S.foam = .9; S.fill(14, 690, 486, 808, WATER); S.visc = .04;
        var wheel = S.body(2, 262, 318, [72, 6, 7], { dens: .5, pin: 1, col: WOOD, pat: 2, drag: .997 }), src = tap(S, 26, 204, 34, 400, 30, WATER), next = 3, k = 0;
        var items = [[0, [20], .45, RED, 1], [1, [22, 22], .5, WOOD, 2], [0, [15], .4, YEL, 1], [3, [28], .45, TEAL, 0], [1, [30, 17], .5, WOOD, 2], [0, [24], .4, BLUE, 1], [3, [24], .4, PINK, 0]];
        return function (t, dt) { if (t < 22) src(dt); for (var i = S.n - 1; i >= 0 && S.n > 2500 * S.q; i--) if (S.y[i] > 796 && Math.random() < .04) S.del(i);   /* 池底排水，水位才不會一直漲 */ if (t > next && k < items.length) { var q = items[k++]; S.body(q[0], 430 - k % 2 * 40, 350, q[1], { dens: q[2], col: q[3], pat: q[4], a: k }); next += 2.1; } return { w: wheel.w }; };
      }
    },
    pipe: {
      n: '流體在管子中流動', end: 20, d: '藍＋黃＝綠，穿過彎管', v: { op: .80, bg: [.83, .80, .74], wall: [.62, .70, .72] },
      make: function (S) {
        // 管子的中心線：左右兩條進水管 → 匯流 → 蛇形彎管 → 瓶子
        var L = [[96, 60], [96, 150]].concat(arc(176, 150, 80, Math.PI, Math.PI / 2, 10), [[176, 230], [250, 262]]), R = [[404, 60], [404, 150]].concat(arc(324, 150, 80, 0, Math.PI / 2, 10), [[324, 230], [250, 262]]);
        var M = [[250, 262], [250, 300]].concat(arc(290, 300, 40, Math.PI, Math.PI / 2, 8), [[384, 356]], arc(390, 398, 42, -Math.PI / 2, Math.PI / 2, 12), [[120, 474]], arc(114, 516, 42, -Math.PI / 2, -Math.PI * 1.5, 12), [[220, 586]], arc(226, 620, 34, -Math.PI / 2, 0, 8), [[260, 660]]);
        var rad = 19, wallT = 8;
        S.walls(function (x, y) { var d = Math.min(poly(x, y, L), poly(x, y, R), poly(x, y, M)), pipe = Math.abs(d - rad - wallT / 2) - wallT / 2; if (d < rad) pipe = rad - d; if (y > 656 && y < 700 && d > rad) pipe = Math.max(pipe, y - 656);
          var jar = Math.min(seg(x, y, 104, 696, 104, 812), seg(x, y, 416, 696, 416, 812), seg(x, y, 104, 812, 416, 812)) - 7; return Math.min(pipe, jar); });
        S.mixc = .06; S.visc = .05; S.foam = .25; S.fric = .004; var a = tap(S, 96, 70, 32, 0, 250, BLUE), b = tap(S, 404, 70, 32, 0, 250, YEL); S.body(1, 96, 60, [30, 14], { col: BLUE, ghost: 1 }); S.body(1, 404, 60, [30, 14], { col: YEL, ghost: 1 });
        return function (t, dt) { if (t < 16) { a(dt); b(dt); } var n = 0, i; for (i = 0; i < S.n; i++) if (S.y[i] > 700) n++; for (i = S.n - 1; i >= 0 && n > 610 * S.q; i--) if (S.y[i] > 798 && Math.random() < .15) { S.del(i); n--; }   /* 瓶底排水，免得滿出來 */ return {}; };
      }
    },
    pump: {
      n: '管子裡的循環幫浦', end: 14, d: '轉輪把水打上去，小球跟著漂流', v: { op: .62, bg: [.78, .78, .80], wall: [.40, .48, .52] },
      make: function (S) {
        var P = [[130, 200]].concat([[370, 200]], arc(370, 250, 50, -Math.PI / 2, Math.PI / 2, 12), [[300, 300]], arc(300, 350, 50, -Math.PI / 2, -Math.PI * 1.5, 12), [[370, 400]], arc(370, 450, 50, -Math.PI / 2, 0, 8), [[420, 660]], arc(370, 660, 50, 0, Math.PI / 2, 8), [[130, 710]], arc(130, 660, 50, Math.PI / 2, Math.PI, 8), [[80, 250]], arc(130, 250, 50, Math.PI, Math.PI * 1.5, 8));
        var rad = 33, ins = function (x, y) { return Math.max(rad - poly(x, y, P), 62 - Math.hypot(x - 102, y - 470)); };
        S.walls(function (x, y) { var i = ins(x, y); return i > 0 ? i : i > -10 ? Math.max(-(10 + i), i) : Math.max(0, -i - 10); });
        S.mixc = .0002; S.visc = .05; S.fric = .004; S.fill(20, 150, 480, 760, function (x, y) { if (ins(x, y) < 4) return null; return y < 320 ? PINK : y < 560 ? (x < 250 ? CREAM : YEL) : BLUE; });
        var wheel = S.body(2, 102, 470, [46, 5, 6], { col: ORG }); [[250, 200, RED], [300, 400, TEAL], [420, 560, RED], [250, 710, TEAL]].forEach(function (q) { S.body(0, q[0], q[1], [17], { dens: .9, col: q[2], pat: 1 }); });
        // 轉輪把它四周的水往上帶（順時針循環）
        S.force = function (i, dt) { if (S.x[i] < 122 && S.y[i] > 290 && S.y[i] < 640) S.vy[i] -= 4300 * dt * S.pw; }; S.pw = 0;
        return function (t, dt) { S.pw = Math.min(1, Math.max(0, (t - 1.5) / 2)); if (t > 11 && t < 14) S.pw = Math.max(0, 1 - (t - 11) / 1.5); for (var i = S.n - 1; i >= 0; i--) if (ins(S.x[i], S.y[i]) < -4) S.del(i);   /* 漏到管外的水珠收掉 */ wheel.w = 7 * S.pw; S.bodies.forEach(function (b) { if (b !== wheel && b.x < 122 && b.y > 290 && b.y < 640) b.vy -= 4300 * dt * S.pw; }); return {}; };
      }
    },
    cup: {
      n: '傾倒：把茶倒進杯子', hold: true, d: '水柱落進杯子，液面晃動後平靜', two: { c: CREAM, at: function (x) { return x > 250; } }, v: { op: .55, bg: [.82, .76, .66], wall: [.46, .32, .22] },
      make: function (S) {
        S.walls(function (x, y) { return Math.min(790 - y, x + 30, 530 - x); }); S.foam = .5; S.visc = .05; S.fric = .03; S.sub = 3;
        var G1 = S.body(4, 138, 700, [66, 84, 7], { col: CREAM, pat: 3 }), G2 = S.body(4, 362, 700, [66, 84, 7], { col: CREAM, pat: 3 }), jug = S.body(4, 250, 300, [70, 96, 6], { col: CREAM, pat: 3 });
        S.fill(186, 212, 314, 388, TEA); var drop = null;
        return function (t, dt, f) { // 壺先到左杯上方倒，再到右杯
          var T = t, tx = 250, a = 0, e = function (u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
          if (f.on) { tx = f.x; a = (f.y - 300) / 130; }
          else { tx = 250 + 74 * e((T - 1) / 1.5) - 112 * e((T - 9.3) / 1.8); a = -1.3 * e((T - 2.3) / 5.2) + 1.3 * e((T - 7.7) / .9) + 2.0 * e((T - 11) / 6) - 2.0 * e((T - 19.8) / 1.5); }
          jug.vx = (tx - jug.x) * 8; jug.vy = 0; jug.w = (Math.max(-2.6, Math.min(2.6, a)) - jug.a) * 9; return {};
        };
      }
    }
  };
})();
