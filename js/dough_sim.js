/* ═══════════════════════════════════════════════════════════════════
   dough_sim.js — 擀水餃皮的麵團計算（不碰畫面，Node 測試直接用）
   由原型 note/介面改版企劃/原型/dough_sim.js 搬來（V1.68：玩家要求改用這個模擬方法），
   改動：題目外型由遊戲傳入一圈頂點；最後附上「自動擀麵」的下一步建議（測試與 debug 用）。
   麵皮用兩張 240×240 的格子記（每格 2 像素）：
     F：離麵皮邊緣多遠（裡面是負的、外面是正的）→ 外輪廓就是 F＝0 那一圈
     H：厚度
   棍子推過去時，把附近的麵皮「平滑地往前挪一點」。挪動是連續的（旁邊的也跟著少挪一點），所以麵皮只會變形、變薄，不會被扯破。
   麵粉的總量不變：外輪廓變大，厚度就自動變薄。 */
(function (g) {
  'use strict';
  var N = 240, C = 2, OX = 10, OY = 200, CX = 250, CY = 440, NN = N * N, R0 = 126, AREA = Math.PI * R0 * R0;
  var bil = function (A, x, y) { x = Math.max(0, Math.min(N - 1.001, x)); y = Math.max(0, Math.min(N - 1.001, y)); var i = x | 0, j = y | 0, u = x - i, v = y - j, k = j * N + i; return (A[k] * (1 - u) + A[k + 1] * u) * (1 - v) + (A[k + N] * (1 - u) + A[k + N + 1] * u) * v; };
  function polySdf(P, x, y) { var d = 1e9, ins = false; for (var i = 0, j = P.length - 1; i < P.length; j = i++) { var a = P[j], b = P[i], ex = b[0] - a[0], ey = b[1] - a[1], wx = x - a[0], wy = y - a[1], t = Math.max(0, Math.min(1, (wx * ex + wy * ey) / (ex * ex + ey * ey + 1e-9))), u = wx - ex * t, v = wy - ey * t; d = Math.min(d, u * u + v * v); if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) ins = !ins; } return (ins ? -1 : 1) * Math.sqrt(d); }
  var countIn = function (A, l) { var n = 0; for (var i = 0; i < NN; i++) n += Math.max(0, Math.min(1, .5 - (A[i] - (l || 0)) / C)); return n * C * C; };
  // 做出題目：縮放到「面積都一樣」，尖角磨圓
  function target(P, rd) {   // P＝一圈頂點 [[x, y]…]（大小不拘，會縮放成標準面積）、rd＝尖角磨圓的半徑（px）
    var s = 0, i, A = new Float32Array(NN), k; for (i = 0; i < P.length; i++) { var q = P[(i + 1) % P.length]; s += P[i][0] * q[1] - q[0] * P[i][1]; } k = Math.sqrt(AREA / Math.abs(s / 2));
    for (var it = 0; it < 4; it++) { // 先往內縮再往外長＝圓角
      var Q = P.map(function (p) { return [p[0] * k, p[1] * k]; }); for (i = 0; i < NN; i++) A[i] = polySdf(Q, OX + (i % N) * C - CX, OY + (i / N | 0) * C - CY);
      if (rd) { var B = A.map(function (v) { return v + rd; }), far = redist(B); for (i = 0; i < NN; i++) A[i] = far[i] - rd; }
      var a = countIn(A); if (Math.abs(a / AREA - 1) < .004) break; k *= Math.sqrt(AREA / a);
    }
    return A;
  }
  // 重新量一次「離邊緣多遠」（兩趟掃描法，只用在做題目和補救）
  function redist(A) {
    var D = new Float32Array(NN).fill(1e6), i, j, k, out = new Float32Array(NN), px = new Float32Array(NN), py = new Float32Array(NN);
    for (j = 0; j < N; j++) for (i = 0; i < N; i++) { k = j * N + i; [[1, 0], [0, 1]].forEach(function (e) { if (i + e[0] >= N || j + e[1] >= N) return; var m = k + e[0] + e[1] * N; if ((A[k] < 0) === (A[m] < 0)) return; var t = A[k] / (A[k] - A[m]), X = i + e[0] * t, Y = j + e[1] * t; [[k, i, j], [m, i + e[0], j + e[1]]].forEach(function (q) { var d = Math.hypot(q[1] - X, q[2] - Y); if (d < D[q[0]]) { D[q[0]] = d; px[q[0]] = X; py[q[0]] = Y; } }); }); }
    var go = function (k, i, j, m) { if (D[m] > 1e5) return; var d = Math.hypot(i - px[m], j - py[m]); if (d < D[k]) { D[k] = d; px[k] = px[m]; py[k] = py[m]; } };
    for (var z = 0; z < 2; z++) { for (j = 1; j < N; j++) { for (i = 0; i < N; i++) { k = j * N + i; go(k, i, j, k - N); if (i) { go(k, i, j, k - 1); go(k, i, j, k - N - 1); } if (i < N - 1) go(k, i, j, k - N + 1); } for (i = N - 2; i >= 0; i--) go(j * N + i, i, j, j * N + i + 1); } for (j = N - 2; j >= 0; j--) { for (i = N - 1; i >= 0; i--) { k = j * N + i; go(k, i, j, k + N); if (i < N - 1) { go(k, i, j, k + 1); go(k, i, j, k + N + 1); } if (i) go(k, i, j, k + N - 1); } for (i = 1; i < N; i++) go(j * N + i, i, j, j * N + i - 1); } }
    for (k = 0; k < NN; k++) out[k] = (A[k] < 0 ? -1 : 1) * Math.min(D[k], 400) * C; return out;
  }

  g.DoughSim = function () {
    var S = this, F = S.F = new Float32Array(NN), H = S.H = new Float32Array(NN), F2 = new Float32Array(NN), H2 = new Float32Array(NN), T, vol = AREA, seen = new Uint8Array(NN), stack = new Int32Array(NN), good, goodH, tick = 0;
    Object.assign(S, { N: N, C: C, OX: OX, OY: OY, CX: CX, CY: CY, AREA: AREA, R0: R0, saved: 0 });
    // 麵團的物理性質。這裡只是預設值：遊戲實際用的值在 js/reaction_dough.js 的 DOUGH、STIFF、SOFT（每一題開始時蓋過來）
    // grip 帶動力：棍子走 1 像素，麵皮跟著走多少；flat 攤平速度；round 邊緣圓滑；back 回縮（筋道）
    S.o = { grip: .5, flat: .5, round: .3, back: 0, soft: 12, press: .22, thinStop: .38, thinFull: .78, thickMin: .2, thickMax: 6, stretchMin: .6, stretchMax: 1.5 };
    S.reset = function (poly, rd, size, wobble) { T = S.T = target(poly, rd); var r = R0 * Math.sqrt(size || .45), ph = wobble || 0; for (var i = 0; i < NN; i++) { var x = OX + (i % N) * C - CX, y = OY + (i / N | 0) * C - CY, a = Math.atan2(y, x); F[i] = Math.hypot(x, y) - r * (1 + .06 * Math.sin(a * 3 + 1 + ph) + .04 * Math.sin(a * 5 + 2 + ph * 2)); H[i] = 1; } S.norm(); good = F.slice(); goodH = H.slice(); };
    S.snap = function () { return [F.slice(), H.slice()]; }; S.load = function (s) { F.set(s[0]); H.set(s[1]); good = F.slice(); goodH = H.slice(); };
    S.area = function () { return countIn(F); };
    // 麵粉總量固定：所有厚度一起乘一個比例。厚度 1＝剛好擀到題目大小時的平均厚度
    S.norm = function () { var s = 0, i; for (i = 0; i < NN; i++) if (F[i] < C) s += H[i] * Math.max(0, Math.min(1, .5 - F[i] / C)); s = vol / (s * C * C); for (i = 0; i < NN; i++) H[i] = Math.max(S.o.thickMin, Math.min(S.o.thickMax, H[i] * s)); };
    S.thick = function (x, y) { return bil(H, (x - OX) / C, (y - OY) / C); }; S.dist = function (x, y) { return bil(F, (x - OX) / C, (y - OY) / C); };
    /* 棍子從 (x0,y0) 移到 (x1,y1)；(ax,ay)＝棍子的方向；r＝粗細（半徑）；L＝半長 */
    S.push = function (x0, y0, x1, y1, ax, ay, r, L) {
      var D = Math.hypot(x1 - x0, y1 - y0), sg = r * .85 + S.o.soft * .5, n = Math.max(1, Math.ceil(D / (sg * .3))), dx = (x1 - x0) / n, dy = (y1 - y0) / n, s, i, j, sL = Math.max(8, Math.min(L * .4, sg + 6)), E = L + sL * 2.2, BX = Math.abs(ax) * E + Math.abs(ay) * sg * 3.2 + 6, BY = Math.abs(ay) * E + Math.abs(ax) * sg * 3.2 + 6, acc = 0, cnt = 0;
      for (s = 0; s < n; s++) {
        var px = x0 + dx * (s + .5), py = y0 + dy * (s + .5), i0 = Math.max(1, (px - BX - OX) / C | 0), i1 = Math.min(N - 2, (px + BX - OX) / C | 0), j0 = Math.max(1, (py - BY - OY) / C | 0), j1 = Math.min(N - 2, (py + BY - OY) / C | 0);
        // 棍子底下的平均厚度：已經很薄就推不太動（再推就會破，所以讓它撐住）
        for (i = -4; i <= 4; i++) { var qx = px + ax * L * i / 4.5, qy = py + ay * L * i / 4.5; if (S.dist(qx, qy) < 0) { acc += S.thick(qx, qy); cnt++; } }
        var th = cnt ? acc / cnt : 1, k = S.o.grip * Math.max(0, Math.min(1, (th - S.o.thinStop) / (S.o.thinFull - S.o.thinStop))), mx = dx * k, my = dy * k;
        for (j = j0; j <= j1; j++) for (i = i0; i <= i1; i++) {
          var X = OX + i * C - px, Y = OY + j * C - py, u = X * ax + Y * ay, v = -X * ay + Y * ax, e = j * N + i, q = v / sg, t = Math.max(0, Math.abs(u) - L + sL) / sL, w = Math.exp(-q * q - t * t);
          if (w < .004) { F2[e] = F[e]; H2[e] = H[e]; continue; }
          // 這一點的麵皮是從「後面一點」挪過來的；前面會堆高、後面會變薄（dv＝散開的程度）
          var wu = t > 0 ? -2 * t / sL * (u > 0 ? 1 : -1) * w : 0, wv = -2 * q / sg * w, dv = mx * (wu * ax - wv * ay) + my * (wu * ay + wv * ax), a = i - mx * w / C, b = j - my * w / C;
          F2[e] = bil(F, a, b); H2[e] = bil(H, a, b) * Math.max(S.o.stretchMin, Math.min(S.o.stretchMax, 1 - dv));
        }
        for (j = j0; j <= j1; j++) for (i = i0; i <= i1; i++) { e = j * N + i; F[e] = F2[e]; H[e] = H2[e]; }
        press(px, py, ax, ay, sg, L, i0, i1, j0, j1);
      }
    };
    // 棍子壓過的地方變平
    function press(px, py, ax, ay, sg, L, i0, i1, j0, j1) { var f = S.o.flat * S.o.press, i, j, e; if (f <= 0) return; for (j = j0; j <= j1; j++) for (i = i0; i <= i1; i++) { e = j * N + i; var X = OX + i * C - px, Y = OY + j * C - py, u = Math.abs(X * ax + Y * ay), v = (-X * ay + Y * ax) / sg; H2[e] = u > L || v * v > 2 ? 0 : f * (lap(e)) * (1 - v * v * .5); } for (j = j0; j <= j1; j++) for (i = i0; i <= i1; i++) { e = j * N + i; H[e] += H2[e]; } }
    // 跟四個鄰居的厚度差；裡面的只跟裡面的交換，麵粉才不會跑到外面
    function lap(e) { var h = H[e], s = 0; if (F[e] < 0) { if (F[e + 1] < 0) s += H[e + 1] - h; if (F[e - 1] < 0) s += H[e - 1] - h; if (F[e + N] < 0) s += H[e + N] - h; if (F[e - N] < 0) s += H[e - N] - h; return s; } return H[e + 1] + H[e - 1] + H[e + N] + H[e - N] - 4 * h; }
    /* 每一格畫面：厚度慢慢流平、邊緣變圓滑、距離場校正、檢查有沒有快斷掉 */
    S.relax = function (active) {
      var i, j, e, f = .02 + .2 * S.o.flat * S.o.flat, cur = S.o.round * .10, a = active ? 1 : .35;
      for (j = 1; j < N - 1; j++) for (i = 1; i < N - 1; i++) {
        e = j * N + i; H2[e] = H[e] + f * lap(e); var p = F[e]; if (p > 60 || p < -60) { F2[e] = p; continue; }
        var gx = (F[e + 1] - F[e - 1]) * .5, gy = (F[e + N] - F[e - N]) * .5, g2 = gx * gx + gy * gy, xx = F[e + 1] + F[e - 1] - 2 * p, yy = F[e + N] + F[e - N] - 2 * p, xy = (F[e + N + 1] - F[e + N - 1] - F[e - N + 1] + F[e - N - 1]) * .25, kv = g2 > .01 ? (xx * gy * gy - 2 * gx * gy * xy + yy * gx * gx) / g2 : 0;
        F2[e] = p + cur * a * Math.max(-1.5, Math.min(1.5, kv));
        if (Math.abs(p) > 3) { var s = p > 0 ? 1 : -1, ax = s * (p - F[e - 1]), bx = s * (F[e + 1] - p), ay = s * (p - F[e - N]), by = s * (F[e + N] - p), l = Math.sqrt(Math.pow(Math.max(ax, -bx, 0), 2) + Math.pow(Math.max(ay, -by, 0), 2)) / C; F2[e] -= s * .9 * (l - 1); }
      }
      for (j = 1; j < N - 1; j++) for (i = 1; i < N - 1; i++) { e = j * N + i; F[e] = F2[e]; H[e] = H2[e]; }
      for (i = 0; i < N; i++) [[i, i + N], [NN - N + i, NN - 2 * N + i], [i * N, i * N + 1], [i * N + N - 1, i * N + N - 2]].forEach(function (q) { F[q[0]] = F[q[1]] + C; H[q[0]] = H[q[1]]; });
      if (S.o.back > 0 && active === false) { var A = S.area(), m = S.o.back * .06 * Math.max(0, A / AREA - .45); for (i = 0; i < NN; i++) F[i] += m; }
      if (++tick % 6 === 0) { if (S.parts() === 1) { good.set(F); goodH.set(H); } else { F.set(good); H.set(goodH); S.saved++; } }   // 快被擠斷或出現破洞：退回上一個完整的樣子
      S.norm();
    };
    // 數一數麵皮分成幾塊、有沒有破洞（1＝完整一片）
    S.parts = function () {
      seen.fill(0); var n = 0, e, top; var flood = function (s, inside) { top = 0; stack[top++] = s; seen[s] = 1; var c = 0; while (top) { var q = stack[--top], x = q % N; c++; [x > 0 ? q - 1 : -1, x < N - 1 ? q + 1 : -1, q - N, q + N].forEach(function (m) { if (m < 0 || m >= NN || seen[m] || (F[m] < 0) !== inside) return; seen[m] = 1; stack[top++] = m; }); } return c; };
      flood(0, false); for (e = 0; e < NN; e++) if (!seen[e]) { flood(e, F[e] < 0); n++; } return n;
    };
    /* 跟題目比：先把兩個形狀的中心對齊，再算 重疊面積 ÷ 合起來的面積 */
    S.center = function (A) { var x = 0, y = 0, n = 0; for (var i = 0; i < NN; i++) if (A[i] < C) { var w = Math.max(0, Math.min(1, .5 - A[i] / C)); x += w * (i % N); y += w * (i / N | 0); n += w; } return [x / n, y / n]; };
    S.score = function () {
      var a = S.center(F), b = S.center(T), dx = a[0] - b[0], dy = a[1] - b[1], I = 0, U = 0; for (var i = 0; i < NN; i++) { var p = Math.max(0, Math.min(1, .5 - T[i] / C)), q = Math.max(0, Math.min(1, .5 - bil(F, i % N + dx, (i / N | 0) + dy) / C)); I += Math.min(p, q); U += Math.max(p, q); }
      var A = S.area(), hs = []; for (i = 0; i < NN; i += 3) if (F[i] < -8) hs.push(H[i]); hs.sort(function (p, q) { return p - q; }); var mn = hs[hs.length * .1 | 0] || 1, mx = hs[hs.length * .9 | 0] || 1;   // 厚薄均勻度：最薄那一成跟最厚那一成的比
      return { fit: I / U * 100, size: (A / countIn(T) - 1) * 100, shift: [dx * C, dy * C], even: mn / mx * 100 };
    };
    // 題目的外框線（給虛線用）：從中心往 240 個方向找邊緣
    S.outline = function (A) { var o = []; for (var i = 0; i < 360; i++) { var a = i / 360 * Math.PI * 2, r = 4; while (r < 250 && bil(A, (CX + r * Math.cos(a) - OX) / C, (CY + r * Math.sin(a) - OY) / C) < 0) r += 1; o.push([CX + r * Math.cos(a), CY + r * Math.sin(a)]); } return o; };
  };
})(typeof window === 'undefined' ? globalThis : window);

/* 自動擀麵：看哪個方向差最多；不夠大就從裡面往外推，太凸就從外面往裡推 */
(typeof window === 'undefined' ? globalThis : window).doughPlan = function (S, r, L, over, rand) {
  var ray = function (A, a) { var q = 4, c = Math.cos(a), s = Math.sin(a); while (q < 236) { var i = Math.round((S.CX + q * c - S.OX) / S.C), j = Math.round((S.CY + q * s - S.OY) / S.C); if (i < 0 || j < 0 || i >= S.N || j >= S.N || A[j * S.N + i] > 0) break; q += 1; } return q; };
  var best = null, K = 48; for (var i = 0; i < K; i++) { var a = (i + (rand || Math.random)() * .8) / K * 6.283, d = 0; for (var z = -1; z <= 1; z++) d += ray(S.T, a + z * .06) - ray(S.F, a + z * .06); d /= 3; if (!best || Math.abs(d) > Math.abs(best.d)) best = { a: a, d: d }; }
  var c = Math.cos(best.a), s = Math.sin(best.a), R = ray(S.F, best.a), sg = r * .85 + S.o.soft * .5, g = S.o.grip, go = Math.min(44, Math.abs(best.d)) / g * (over || .9), from, to;
  if (best.d > 0) { from = Math.max(6, R - sg * 1.6 - 14); to = from + go + sg * .6 + 8; to = Math.min(to, R + best.d + sg); } else { from = Math.min(238, R + sg * 1.5); to = Math.max(10, from - go - sg * 1.1); }
  return { d: best.d, p0: [S.CX + from * c, S.CY + from * s], p1: [S.CX + to * c, S.CY + to * s], n: [-s, c] };
};
