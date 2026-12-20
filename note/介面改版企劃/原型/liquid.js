/* liquid.js — 粒子水＋剛體（自己寫的，不用套件）
   · 水：幾千顆粒子，用「位置式流體」讓每顆四周的擁擠程度保持固定（＝水不會被壓扁）。
   · 固定的形狀（牆、管子、坡道）：先算成一張「離牆多遠」的距離圖，粒子碰到就推出來。
   · 會動的形狀（球、箱子、水車、杯子）：跟粒子互推；粒子推它多少，它就反推多少，所以會浮、會轉、會被沖走。
   · 畫面：粒子糊成一片 → 取門檻變成連續的液面 → 算表面朝向 → 折射、高光、陰影。 */
(function () {
  'use strict';
  var W = 500, H = 850;
  window.Liquid = function (o) {
    o = o || {}; var S = this, MAX = 16000, h = o.h || 14, d0 = h * .56, GW = Math.ceil(W / h) + 5, GH = Math.ceil(H / h) + 5;
    S.n = 0; S.h = h; S.rp = h * .2; S.g = [0, 1500]; S.sub = 2; S.iter = 3; S.visc = .04; S.fric = .02; S.coh = .06; S.mixc = 0; S.bodies = []; S.force = null; S.bfric = .12; S.sticky = 0; S.split = 0; S.sticky2 = 0; S.eddy = [60, 0]; S.auto = 0; S.spray = null;   // sticky 黏稠度 0～1（split 右邊用 sticky2）；eddy 漩渦[大小, 強度]；auto 自動攪動
    var F = function () { return new Float32Array(MAX); }, x = S.x = F(), y = S.y = F(), px = F(), py = F(), vx = S.vx = F(), vy = S.vy = F(), lam = F(), qx = F(), qy = F(), rho = F(), gx = F(), gy = F(), g2 = F(), ax = F(), ay = F();
    S.c = [F(), F(), F()]; S.k = new Uint8Array(MAX);
    var cell = new Int32Array(MAX), start = new Int32Array(GW * GH + 1), order = new Int32Array(MAX), PI = new Int32Array(MAX * 16), PJ = new Int32Array(MAX * 16), np = 0;
    // 標準擁擠度：用六角排列、間距 d0 算出來
    var r0 = 0; for (var a = -4; a <= 4; a++) for (var b = -4; b <= 4; b++) { var X = (a + b * .5) * d0, Y = b * d0 * .866, r = Math.hypot(X, Y); if (r > 0 && r < h) { var q = 1 - r / h; r0 += q * q; } }
    S.d0 = d0; S.mp = 1; S.q = 196 / (h * h);   // q：水滴變小時，同樣的水量需要幾倍的顆數
    S.add = function (X, Y, c, VX, VY) { if (S.n >= MAX) return -1; if (S.two && S.two.at(X, Y)) c = S.two.c; var i = S.n++; x[i] = px[i] = X; y[i] = py[i] = Y; vx[i] = VX || 0; vy[i] = VY || 0; for (var q = 0; q < 3; q++) S.c[q][i] = -Math.log(Math.max(.015, c[q])); return i;   /* 存「吸收多少光」，混色才像顏料：藍＋黃＝綠 */ };
    S.del = function (i) { var l = --S.n; [x, y, px, py, vx, vy, S.c[0], S.c[1], S.c[2]].forEach(function (A) { A[i] = A[l]; }); };
    S.fill = function (x0, y0, x1, y1, c) { for (var j = 0, Y = y0; Y < y1; j++, Y += d0 * .866) for (var X = x0 + (j & 1) * d0 / 2; X < x1; X += d0) if (sd(X, Y) > S.rp && S.bodies.every(function (b) { return bsd(b, X, Y) > S.rp; })) { var q = typeof c === 'function' ? c(X, Y) : c; if (q) S.add(X + Math.random() * .5, Y, q); } };

    /* ── 漩渦推力：幾層正弦波疊起來的「旋轉場」（天生不會把水擠扁）；lam＝漩渦大小（像素） ── */
    function swirl(i, dts) {
      var k = 6.283 / S.eddy[0] / 2, X = x[i], Y = y[i], t = S.T, e = S.eddy[1], sp = Math.hypot(vx[i], vy[i]), a = e * 1500 * Math.min(1, sp / 220) + S.auto * 900; if (a < 1) return; a *= dts;
      vx[i] += a * (Math.sin(k * Y + 1.3 * t + 1.7 * Math.sin(k * X * .7 + t)) + .6 * Math.sin(k * 1.9 * Y - 1.1 * t + 2)); vy[i] += a * (Math.sin(k * X - 1.1 * t + 1.7 * Math.sin(k * Y * .7 - t * .8)) + .6 * Math.sin(k * 1.9 * X + 1.4 * t + 4));
    }
    var stickAt = function (i) { return S.split && x[i] > S.split ? S.sticky2 : S.sticky; };

    /* ── 固定形狀：距離圖（每 2 像素一格） ── */
    var DW = 251, DH = 426, D = new Float32Array(DW * DH).fill(999); S.D = D; S.DW = DW; S.DH = DH;
    S.walls = function (fn) { for (var j = 0; j < DH; j++) for (var i = 0; i < DW; i++) D[j * DW + i] = fn(i * 2, j * 2); S.dirtyWall = true; };
    function sd(X, Y) { X = Math.max(0, Math.min(W - .01, X)) / 2; Y = Math.max(0, Math.min(H - .01, Y)) / 2; var i = X | 0, j = Y | 0, u = X - i, v = Y - j, k = j * DW + i; return (D[k] * (1 - u) + D[k + 1] * u) * (1 - v) + (D[k + DW] * (1 - u) + D[k + DW + 1] * u) * v; }
    S.sd = sd;

    /* ── 會動的形狀 ── 種類：0 圓、1 圓角方塊、2 葉片輪、3 三角形、4 杯子（上面開口） */
    function local(b, X, Y) { var t = b.t, u, v, k, e; u = Math.abs(X); v = Math.abs(Y);
      if (t === 0) return Math.hypot(X, Y) - b.p[0];
      if (t === 1) { u -= b.p[0] - 5; v -= b.p[1] - 5; return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - 5; }
      if (t === 2) { k = 6.28318 / b.p[1]; e = Math.atan2(Y, X); e = e - k * Math.round(e / k); var R = Math.hypot(X, Y), bx = R * Math.cos(e), by = R * Math.sin(e); bx = Math.max(Math.abs(bx - b.p[0] * .5) - b.p[0] * .5, 0); return Math.min(Math.hypot(bx, by) - b.p[2], R - b.p[2] * 2.6); }
      if (t === 3) { var m = -1e9; for (k = 0; k < 3; k++) { e = k * 2.0944 - 1.5708 + 1.0472; m = Math.max(m, X * Math.cos(e) + Y * Math.sin(e)); } return m - b.p[0] * .5; }
      var w = b.p[0], hh = b.p[1], th = b.p[2];                                              // 杯子：左壁、右壁、底
      return Math.min(seg(X, Y, -w, -hh, -w, hh), seg(X, Y, w, -hh, w, hh), seg(X, Y, -w, hh, w, hh)) - th;
    }
    function seg(X, Y, ax, ay, bx, by) { var dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((X - ax) * dx + (Y - ay) * dy) / (dx * dx + dy * dy))); return Math.hypot(X - ax - dx * t, Y - ay - dy * t); }
    S.seg = seg;
    function bsd(b, X, Y) { var c = Math.cos(b.a), s = Math.sin(b.a), u = X - b.x, v = Y - b.y; return local(b, u * c + v * s, -u * s + v * c); }
    // 加一個形狀。dens＝密度（水是 1，小於 1 會浮）；dens 0＝由場景控制、不會被推動；pin＝釘住中心只能轉
    S.body = function (t, X, Y, p, o) {
      o = o || {}; var b = Object.assign({ t: t, x: X, y: Y, a: 0, vx: 0, vy: 0, w: 0, p: p, dens: 0, wet: 0, col: [.9, .5, .2], pat: 0 }, o);
      var area = t === 0 ? Math.PI * p[0] * p[0] : t === 1 ? 4 * p[0] * p[1] : t === 2 ? p[0] * p[1] * p[2] * 2 : t === 3 ? 1.3 * p[0] * p[0] : 4 * (p[0] + p[1]) * p[2];
      b.R = t === 1 || t === 4 ? Math.hypot(p[0], p[1]) + (p[2] || 0) : t === 2 ? p[0] + p[2] : p[0]; var m = area / (d0 * d0 * .866) * b.dens * S.mp; b.im = b.dens && !o.pin ? 1 / m : 0; b.ii = b.dens ? 1 / (m * b.R * b.R * (t === 0 ? .5 : .38)) : 0;
      b.per = t === 0 ? 6.283 * p[0] : t === 1 ? 4 * (p[0] + p[1]) : t === 3 ? 5.2 * p[0] : 4 * b.R;
      b.pts = []; if (t === 1) [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [0, 1], [-1, 0], [1, 0]].forEach(function (q) { var c = q[0] && q[1] ? 1.5 : 0; b.pts.push([q[0] * (p[0] - c), q[1] * (p[1] - c)]); }); if (t === 3) for (var k = 0; k < 3; k++) { var e = k * 2.0944 - 1.5708; b.pts.push([p[0] * Math.cos(e), p[0] * Math.sin(e)]); b.pts.push([p[0] * .5 * Math.cos(e + 1.0472), p[0] * .5 * Math.sin(e + 1.0472)]); }
      S.bodies.push(b); return b;
    };
    // 剛體碰牆、碰別的剛體
    function push(b, X, Y, nx, ny, dep, o2) { var rx = X - b.x, ry = Y - b.y, rn = rx * ny - ry * nx, w = b.im + rn * rn * b.ii, w2 = 0, sn = 0; if (o2) { sn = (X - o2.x) * ny - (Y - o2.y) * nx; w2 = o2.im + sn * sn * o2.ii; } if (w + w2 <= 0) return; var l = dep / (w + w2) * .7; b.x += nx * l * b.im; b.y += ny * l * b.im; b.a += rn * l * b.ii; if (o2) { o2.x -= nx * l * o2.im; o2.y -= ny * l * o2.im; o2.a -= sn * l * o2.ii; } b.hit = 1; if (o2) o2.hit = 1; }
    function bodySolve() {
      S.bodies.forEach(function (b, bi) {
        if (!b.im && !b.ii) return; var e = 2, i, X, Y, nx, ny, d, L;
        if (b.im) if (b.t === 0) { d = sd(b.x, b.y) - b.p[0]; if (d < 0) { nx = sd(b.x + e, b.y) - sd(b.x - e, b.y); ny = sd(b.x, b.y + e) - sd(b.x, b.y - e); L = Math.hypot(nx, ny) || 1; push(b, b.x - nx / L * b.p[0], b.y - ny / L * b.p[0], nx / L, ny / L, -d); } }
        else { var c = Math.cos(b.a), s = Math.sin(b.a); for (i = 0; i < b.pts.length; i++) { X = b.x + b.pts[i][0] * c - b.pts[i][1] * s; Y = b.y + b.pts[i][0] * s + b.pts[i][1] * c; d = sd(X, Y) - 1; if (d < 0) { nx = sd(X + e, Y) - sd(X - e, Y); ny = sd(X, Y + e) - sd(X, Y - e); L = Math.hypot(nx, ny) || 1; push(b, X, Y, nx / L, ny / L, -d); } } }
        S.bodies.forEach(function (q, qi) {
          if (qi === bi || q.ghost || Math.hypot(b.x - q.x, b.y - q.y) > b.R + q.R) return; var P = b.t === 0 ? [[0, 0]] : b.pts, rr = b.t === 0 ? b.p[0] : 0, c = Math.cos(b.a), s = Math.sin(b.a);
          for (var i = 0; i < P.length; i++) { var X = b.x + P[i][0] * c - P[i][1] * s, Y = b.y + P[i][0] * s + P[i][1] * c, d = bsd(q, X, Y) - rr; if (d < 0) { var nx = bsd(q, X + 1, Y) - bsd(q, X - 1, Y), ny = bsd(q, X, Y + 1) - bsd(q, X, Y - 1), L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L; push(b, X - nx * rr, Y - ny * rr, nx, ny, -d, q); } }
        });
      });
    }

    function build() {
      var n = S.n, i, j, c, k; start.fill(0);
      for (i = 0; i < n; i++) { c = Math.max(1, Math.min(GW - 2, (x[i] / h | 0) + 2)) + GW * Math.max(1, Math.min(GH - 2, (y[i] / h | 0) + 2)); cell[i] = c; start[c + 1]++; }
      for (c = 0; c < GW * GH; c++) start[c + 1] += start[c];
      var at = start.slice(); for (i = 0; i < n; i++) order[at[cell[i]]++] = i;
      np = 0; var h2 = h * h * 1.1, lim = PI.length, off = [0, 1, GW - 1, GW, GW + 1];
      for (i = 0; i < n; i++) for (k = 0; k < 5; k++) { c = cell[i] + off[k]; for (j = start[c]; j < start[c + 1]; j++) { var m = order[j]; if (k === 0 && m <= i) continue; var dx = x[i] - x[m], dy = y[i] - y[m]; if (dx * dx + dy * dy < h2 && np < lim) { PI[np] = i; PJ[np++] = m; } } }
    }
    function density() {
      var n = S.n, i, j, k, dx, dy, r, q, f, ih = 1 / h, ir = 1 / r0;
      for (i = 0; i < n; i++) rho[i] = gx[i] = gy[i] = g2[i] = ax[i] = ay[i] = 0;
      for (k = 0; k < np; k++) { i = PI[k]; j = PJ[k]; dx = x[i] - x[j]; dy = y[i] - y[j]; r = Math.sqrt(dx * dx + dy * dy); if (r >= h) continue; if (r < 1e-4) { dx = .01; r = .01; } q = 1 - r * ih; rho[i] += q * q; rho[j] += q * q; f = 2 * q * ih * ir / r; gx[i] += dx * f; gy[i] += dy * f; gx[j] -= dx * f; gy[j] -= dy * f; f *= r; f *= f; g2[i] += f; g2[j] += f; }
      for (i = 0; i < n; i++) { var C = rho[i] * ir - 1; if (C < 0) C *= S.coh; lam[i] = -C / (g2[i] + gx[i] * gx[i] + gy[i] * gy[i] + .0022); }
      for (k = 0; k < np; k++) { i = PI[k]; j = PJ[k]; dx = x[i] - x[j]; dy = y[i] - y[j]; r = Math.sqrt(dx * dx + dy * dy); if (r >= h || r < 1e-4) continue; q = 1 - r * ih; f = q * 2.2; f *= f; f *= f; f = -(lam[i] + lam[j] - .9 * f) * 2 * q * ih * ir / r; dx *= f; dy *= f; ax[i] += dx; ay[i] += dy; ax[j] -= dx; ay[j] -= dy; }
      for (i = 0; i < n; i++) { dx = ax[i]; dy = ay[i]; r = dx * dx + dy * dy; if (r > 9) { r = 3 / Math.sqrt(r); dx *= r; dy *= r; } x[i] += dx; y[i] += dy; }
    }
    var CB = [], CI = [];  // 這一小步裡「哪顆水碰到哪個形狀」，後面算摩擦用
    function contact(last) {
      var n = S.n, rp = S.rp, i, d, nx, ny, L, e = 2; CB.length = CI.length = 0;
      for (i = 0; i < n; i++) { d = sd(x[i], y[i]); if (d < rp) { nx = sd(x[i] + e, y[i]) - sd(x[i] - e, y[i]); ny = sd(x[i], y[i] + e) - sd(x[i], y[i] - e); L = Math.hypot(nx, ny); if (L > 1e-5) { L = (rp - d) / L; x[i] += nx * L; y[i] += ny * L; } if (last) { CI.push(i); CB.push(-1); } } }
      S.bodies.forEach(function (b, bi) {
        if (b.ghost) return; var R = b.R + rp, x0 = Math.max(0, ((b.x - R) / h | 0) + 2), x1 = Math.min(GW - 1, ((b.x + R) / h | 0) + 2), y0 = Math.max(0, ((b.y - R) / h | 0) + 2), y1 = Math.min(GH - 1, ((b.y + R) / h | 0) + 2);
        for (var cy = y0; cy <= y1; cy++) for (var k = start[cy * GW + x0]; k < start[cy * GW + x1 + 1]; k++) {
          var i = order[k], d = bsd(b, x[i], y[i]); if (d >= rp) continue; var nx, ny, L;
          if (b.t === 0) { nx = x[i] - b.x; ny = y[i] - b.y; } else { nx = bsd(b, x[i] + .7, y[i]) - bsd(b, x[i] - .7, y[i]); ny = bsd(b, x[i], y[i] + .7) - bsd(b, x[i], y[i] - .7); }
          L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L; var rx = x[i] - b.x, ry = y[i] - b.y, rn = rx * ny - ry * nx, w = 1 / S.mp, l = (rp - d) / (w + b.im + rn * rn * b.ii);
          x[i] += nx * l * w; y[i] += ny * l * w; b.x -= nx * l * b.im; b.y -= ny * l * b.im; b.a -= rn * l * b.ii; if (last) { CI.push(i); CB.push(bi); }
        }
      });
    }
    S.T = 0;
    S.step = function (dt) { S.T += dt;
      var n, i, k, s, dts = dt / S.sub, idt = 1 / dts;
      for (s = 0; s < S.sub; s++) {
        n = S.n;
        S.bodies.forEach(function (b) { if (b.im) { var u = 1 - .95 * b.wet / b.dens; b.vx += S.g[0] * dts * u; b.vy += S.g[1] * dts * u; } b.ox = b.x; b.oy = b.y; b.oa = b.a; b.hit = 0; b.x += b.vx * dts; b.y += b.vy * dts; b.a += b.w * dts; });
        for (i = 0; i < n; i++) { vx[i] += S.g[0] * dts; vy[i] += S.g[1] * dts; if (S.force) S.force(i, dts); if (S.eddy[1] || S.auto) swirl(i, dts); if (S.sticky || S.sticky2) { var dk = stickAt(i); dk = Math.exp(-dts * 4.2 * dk * dk); vx[i] *= dk; vy[i] *= dk; } qx[i] = vx[i]; qy[i] = vy[i]; var sp = vx[i] * vx[i] + vy[i] * vy[i]; if (sp > 1.7e6) { sp = 1300 / Math.sqrt(sp); vx[i] *= sp; vy[i] *= sp; } px[i] = x[i]; py[i] = y[i]; x[i] += vx[i] * dts; y[i] += vy[i] * dts; }
        build();
        for (k = 0; k < S.iter; k++) { density(); contact(k === S.iter - 1); bodySolve(); }
        for (i = 0; i < n; i++) { vx[i] = (x[i] - px[i]) * idt; vy[i] = (y[i] - py[i]) * idt; }
        if (S.spray) S.spray.scan(S, qx, qy, rho, r0, gx, gy, start, order, GW, bsd, dts);
        S.bodies.forEach(function (b) { if (!b.im && !b.ii) return; if (b.im) { b.vx = (b.x - b.ox) * idt; b.vy = (b.y - b.oy) * idt; } b.w = (b.a - b.oa) * idt; var f = b.hit ? .985 : .999; b.vx *= f; b.vy *= f; b.w *= f * (b.drag || 1); });
        var hit = S.bodies.map(function () { return 0; }); for (k = 0; k < CB.length; k++) if (CB[k] >= 0) hit[CB[k]]++;
        S.bodies.forEach(function (b, q) { if (b.im) b.wet += (Math.min(1, hit[q] / (b.per / d0 * .8)) - b.wet) * .2; });   // 泡在水裡的比例（浮力用）
        // 黏性：跟鄰居的速度互相拉近；同時讓顏色慢慢混在一起
        var v = S.visc, mc = S.mixc, c0 = S.c[0], c1 = S.c[1], c2 = S.c[2], vA = v + .62 * S.sticky, vB = v + .62 * S.sticky2, rep = Math.max(vA, S.split ? vB : 0) > .3 ? 3 : 1;
        for (var z = 0; z < rep; z++) for (k = 0; k < np; k++) { i = PI[k]; var j = PJ[k], dx = x[i] - x[j], dy = y[i] - y[j], q = 1 - Math.sqrt(dx * dx + dy * dy) / h; if (q <= 0) continue; var f = (S.split && x[i] > S.split ? vB : vA) * q; f = Math.min(f, .42); dx = (vx[j] - vx[i]) * f; dy = (vy[j] - vy[i]) * f; vx[i] += dx; vy[i] += dy; vx[j] -= dx; vy[j] -= dy; if (mc && !z) { f = mc * q; dx = (c0[j] - c0[i]) * f; c0[i] += dx; c0[j] -= dx; dx = (c1[j] - c1[i]) * f; c1[i] += dx; c1[j] -= dx; dx = (c2[j] - c2[i]) * f; c2[i] += dx; c2[j] -= dx; } }
        // 摩擦：碰到牆會被拖慢，碰到形狀會被帶著走（也會反過來帶動形狀）
        for (k = 0; k < CI.length; k++) { i = CI[k]; if (CB[k] < 0) { var fk = 1 - Math.min(.6, S.fric + .4 * stickAt(i)); vx[i] *= fk; vy[i] *= fk; continue; } var b = S.bodies[CB[k]], rx = x[i] - b.x, ry = y[i] - b.y, dvx = vx[i] - (b.vx - b.w * ry), dvy = vy[i] - (b.vy + b.w * rx), fr = S.bfric; vx[i] -= dvx * fr; vy[i] -= dvy * fr; fr *= S.mp; b.vx += dvx * fr * b.im; b.vy += dvy * fr * b.im; b.w += (rx * dvy - ry * dvx) * fr * b.ii; }
      }
      if (S.spray) S.spray.move(S, dt, start, order, GW, bsd);
      for (i = S.n - 1; i >= 0; i--) if (y[i] > H + 20 || y[i] < -260 || x[i] < -30 || x[i] > W + 30 || x[i] !== x[i]) S.del(i);
    };
    S.stats = function () { var m = 0, c = 0; for (var i = 0; i < S.n; i++) { if (rho[i] / r0 > .8) { m += rho[i] / r0; c++; } } return { n: S.n, pairs: np, '平均擁擠度': c ? +(m / c).toFixed(3) : 0 }; };
  };

  /* ═══ 畫面 ═══ */
  window.LiquidView = function (cv) {
    var G = GLX(cv), gl = G.gl, V = this, fld = G.tex(500, 850, '16F', 1), wall = null;
    var buf = gl.createBuffer(), vao = gl.createVertexArray(), data = new Float32Array(16000 * 5);
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 20, 8); gl.bindVertexArray(null);
    var pS = G.prog('#version 300 es\nlayout(location=0) in vec2 a;layout(location=1) in vec3 c;uniform float uR;out vec3 vc;out vec2 uv;void main(){vc=c;uv=a;gl_Position=vec4(a.x/250.-1.,a.y/425.-1.,0.,1.);gl_PointSize=uR*2.;}', 'in vec3 vc;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float w=1.-dot(p,p);if(w<=0.)discard;w=w*w*w;o=vec4(vc*w,w);}');
    var pV = G.prog(null, GLX_NOISE + `
uniform sampler2D T,D;uniform vec4 uA[16],uB[16];uniform vec3 uC[16];uniform int uN;uniform float uOp,uGl,uTh;uniform vec3 uBg,uW;uniform vec2 uGv;uniform float uT,uEd;out vec4 o;
const vec2 S=vec2(500.,850.);const vec3 L=vec3(-.50,-.66,.56);
float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
float loc(int t,vec2 q,vec3 p){
  if(t==0)return length(q)-p.x;
  if(t==1){vec2 d=abs(q)-p.xy+5.;return length(max(d,0.))+min(max(d.x,d.y),0.)-5.;}
  if(t==2){float k=6.28318/p.y,e=atan(q.y,q.x);e-=k*floor(e/k+.5);float R=length(q);vec2 b=R*vec2(cos(e),sin(e));b.x=max(abs(b.x-p.x*.5)-p.x*.5,0.);return min(length(b)-p.z,R-p.z*2.6);}
  if(t==3){float m=-1e9;for(int k=0;k<3;k++){float e=float(k)*2.0944-.5236;m=max(m,dot(q,vec2(cos(e),sin(e))));}return m-p.x*.5;}
  return min(min(seg(q,vec2(-p.x,-p.y),vec2(-p.x,p.y)),seg(q,vec2(p.x,-p.y),vec2(p.x,p.y))),seg(q,vec2(-p.x,p.y),vec2(p.x,p.y)))-p.z;
}
vec2 rot(vec2 q,float a){float c=cos(a),s=sin(a);return vec2(q.x*c+q.y*s,-q.x*s+q.y*c);}
float bd(int i,vec2 p){return loc(int(uA[i].w),rot(p-uA[i].xy,uA[i].z),uB[i].xyz);}
float wd(vec2 p){return texture(D,(p/2.+.5)/vec2(251.,426.)).r;}
vec3 wallc(vec2 p){float n=fbm(p*.018);vec3 c=uBg*(.90+.16*n+.05*vn(p*.9));float s=0.;for(int i=1;i<=6;i++){s+=smoothstep(7.,-7.,wd(p-vec2(3.,4.)*float(i)))/6.;}c*=1.-.42*s;
  for(int i=0;i<uN;i++){if(distance(p,uA[i].xy)<uB[i].w+40.)c*=1.-.34*smoothstep(12.,-10.,bd(i,p-vec2(11.,15.)));}
  float a=texture(T,(p-vec2(8.,11.))/S).a;c*=1.-.26*smoothstep(.2,1.1,a);return c;}
float bev(float d,float w){return clamp(-d/w,0.,1.);}
vec3 shade(vec3 a,vec2 g,float d,float w,float gloss){float b=bev(d,w);vec3 n=normalize(vec3(g*(1.-b)*1.25,.35+b));vec3 l=normalize(L);vec3 c=a*(.42+.80*max(0.,dot(n,l)));vec3 h=normalize(l+vec3(0.,0.,1.));c+=gloss*pow(max(0.,dot(n,h)),46.)*.8;c*=.80+.20*smoothstep(0.,-2.5,d);return c;}
void main(){
  vec2 p=vec2(uv.x,1.-uv.y)*S;float e=1.2;vec4 t=texture(T,p/S);
  float a=t.a,ax=texture(T,(p+vec2(e,0.))/S).a-texture(T,(p-vec2(e,0.))/S).a,ay=texture(T,(p+vec2(0.,e))/S).a-texture(T,(p-vec2(0.,e))/S).a;
  // 牆裡面不應該看到水：用距離圖把水的邊修乾淨
  float dw=wd(p);
  float k=clamp((a-uTh)/1.05,0.,1.);float dome=(1.-k);vec3 n=normalize(vec3(-vec2(ax,ay)*dome*3.6*uEd,1.));
  vec3 c=wallc(p);float m=smoothstep(uTh-.07,uTh+.07,a)*smoothstep(-1.5,.5,dw);
  // 形狀（球、箱子…）先畫，水再蓋上去
  vec3 ob=vec3(0.);float om=0.;
  for(int i=0;i<uN;i++){
    if(distance(p,uA[i].xy)>uB[i].w+3.)continue;float d=bd(i,p);if(d>1.)continue;int ty=int(uA[i].w);
    vec2 g=vec2(bd(i,p+vec2(1.,0.))-bd(i,p-vec2(1.,0.)),bd(i,p+vec2(0.,1.))-bd(i,p-vec2(0.,1.)))*.5;vec2 q=rot(p-uA[i].xy,uA[i].z);vec3 al=uC[i];float pt=fract(uA[i].w)*10.;
    if(pt>.5&&pt<1.5){float an=atan(q.y,q.x);al=mix(al,vec3(.96,.94,.88),smoothstep(-.06,.06,sin(an*3.)));al=mix(al,vec3(.96,.94,.88),smoothstep(6.5,5.5,length(q)));}
    if(pt>1.5&&pt<2.5){float f=fbm(q*vec2(.03,.35)+uA[i].w*7.);al*=.72+.5*f;vec2 u=abs(q);float fr=max(u.x-uB[i].x,u.y-uB[i].y);al*=1.-.30*smoothstep(-8.,-7.,fr)*smoothstep(-5.5,-6.5,fr);al*=1.-.28*smoothstep(1.2,.3,abs(mod(q.y+uB[i].y,13.)-6.5))*step(fr,-8.);}
    float w=ty==0?uB[i].x*.95:ty==4?uB[i].z:9.;float gl=pt>1.5&&pt<2.5?.15:.75;vec3 s=shade(al,g,d,w,gl);float mm=smoothstep(.6,-.6,d);
    if(pt>2.5){s=mix(c,s*.4+vec3(.75,.87,.92)*.55,.42)+.30*smoothstep(3.,0.,abs(d+1.6));mm*=.9;}
    ob=mix(ob,s,mm);om=max(om,mm);
  }
  c=mix(c,ob,om);
  // 水
  vec3 lc=exp(-t.rgb/max(a,1e-3));vec2 rp=p+n.xy*13.;vec3 back=mix(wallc(rp),c,om);
  float depth=smoothstep(uTh,uTh+1.6,a);vec3 w=mix(back*mix(vec3(1.),lc*1.25,.35+.5*depth),lc*(.62+.30*depth+.22*dot(n,normalize(L))),uOp);
  float dp=0.;for(int i=1;i<=5;i++){float q=float(i*i)*9.;dp+=smoothstep(.3,.9,texture(T,(p-uGv*q)/S).a)*.2;}
  vec2 cp=p*.022+vec2(0.,uT*.35);float ca=abs(vn(cp+vn(cp*1.7-uT*.3))-.5)+abs(vn(cp*2.1+5.-uT*.25)-.5);float cst=pow(clamp(1.-ca*1.9,0.,1.),3.);
  w*=mix(1.16,.74,dp);w+=lc*cst*.30*(1.-.55*dp)*uGl*(1.-.6*uOp);
  w=mix(w,ob*mix(vec3(1.),lc*1.3,.35),om*.72);
  vec3 nl=normalize(L);float sp=pow(max(0.,dot(n,normalize(nl+vec3(0.,0.,1.)))),60.);float rim=smoothstep(.55,0.,k);
  w+=uGl*(sp*.0+rim*(.34*max(0.,dot(normalize(n.xy+1e-5),nl.xy))*length(n.xy)*1.6));w*=1.-.30*min(uEd,1.5)*rim*max(0.,-dot(normalize(n.xy+1e-5),nl.xy));
  w+=uGl*.5*min(uEd*1.4,1.4)*smoothstep(.80,.97,dot(n,normalize(vec3(-.62,-.70,.52))))*step(.12,dome);
  c=mix(c,w,m);
  // 固定的牆：陶土質感，邊緣有圓角受光
  if(dw<1.5){vec2 g=vec2(wd(p+vec2(2.,0.))-wd(p-vec2(2.,0.)),wd(p+vec2(0.,2.))-wd(p-vec2(0.,2.)))*.25;float L2=length(g);if(L2>.2)g/=L2;vec3 s=shade(uW*(.90+.16*fbm(p*.05)),g,dw,7.,.22);c=mix(c,s,smoothstep(.7,-.7,dw));}
  vec2 v=(p-S*.5)/S;c*=1.05-.42*dot(v,v);c=max(c,0.);c=mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));o=vec4(c+(h21(p)-.5)/255.,1.);
}`);
    V.G = G;
    V.draw = function (S, o) {
      var i, n = S.n, f = S.foam || 0;
      for (i = 0; i < n; i++) { var k = i * 5, w = f ? Math.min(.75, Math.max(0, (Math.hypot(S.vx[i], S.vy[i]) - 260) / 900) * f) : 0; data[k] = S.x[i]; data[k + 1] = S.y[i]; data[k + 2] = S.c[0][i] * (1 - w); data[k + 3] = S.c[1][i] * (1 - w); data[k + 4] = S.c[2][i] * (1 - w); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, fld.fb); gl.viewport(0, 0, 500, 850); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(pS.p); G.set(pS, { uR: S.h * (o.splat || 1.25) }); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, n * 5); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.drawArrays(gl.POINTS, 0, n); gl.disable(gl.BLEND); gl.bindVertexArray(null);
      if (!wall) { wall = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, wall); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q, gl.LINEAR); }); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q, gl.CLAMP_TO_EDGE); }); S.dirtyWall = true; }
      if (S.dirtyWall) { gl.bindTexture(gl.TEXTURE_2D, wall); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, S.DW, S.DH, 0, gl.RED, gl.FLOAT, S.D); S.dirtyWall = false; }
      var A = new Float32Array(64), B = new Float32Array(64), C = new Float32Array(48), m = 0;
      S.bodies.forEach(function (b) { if (b.hide || m > 15) return; A.set([b.x, b.y, b.a, b.t + b.pat / 10 + .001], m * 4); B.set([b.p[0], b.p[1] || 0, b.p[2] || 0, b.R], m * 4); C.set(b.col, m * 3); m++; });
      G.draw(pV, null, { T: fld, D: wall, uA: A, uB: B, uC: C, uN: m, uOp: o.op, uGl: o.gloss == null ? 1 : o.gloss, uTh: o.th || .55, uEd: o.edge == null ? 1 : o.edge, uGv: (function () { var L = Math.hypot(S.g[0], S.g[1]) || 1; return [S.g[0] / L, S.g[1] / L]; })(), uT: S.T || 0, uBg: o.bg || [.80, .74, .64], uW: o.wall || [.50, .36, .26] });
      if (S.spray) S.spray.draw(G, S, cv.width / 500);
    };
  };
})();
