/* dough_auto.js — 會自己擀麵皮的「機器人」：測試與錄影用（證明每一種題目都擀得出來）
   做法：看哪個方向差最多；不夠大就從裡面往外推，太凸就從外面往裡推。 */
(typeof window === 'undefined' ? globalThis : window).doughPlan = function (S, r, L, over) {
  var ray = function (A, a) { var q = 4, c = Math.cos(a), s = Math.sin(a); while (q < 236) { var i = Math.round((S.CX + q * c - S.OX) / S.C), j = Math.round((S.CY + q * s - S.OY) / S.C); if (i < 0 || j < 0 || i >= S.N || j >= S.N || A[j * S.N + i] > 0) break; q += 1; } return q; };
  var best = null, K = 48; for (var i = 0; i < K; i++) { var a = (i + Math.random() * .8) / K * 6.283, d = 0; for (var z = -1; z <= 1; z++) d += ray(S.T, a + z * .06) - ray(S.F, a + z * .06); d /= 3; if (!best || Math.abs(d) > Math.abs(best.d)) best = { a: a, d: d }; }
  var c = Math.cos(best.a), s = Math.sin(best.a), R = ray(S.F, best.a), sg = r * .85 + S.o.soft * .5, g = S.o.grip, go = Math.min(44, Math.abs(best.d)) / g * (over || .9), from, to;
  if (best.d > 0) { from = Math.max(6, R - sg * 1.6 - 14); to = from + go + sg * .6 + 8; to = Math.min(to, R + best.d + sg); } else { from = Math.min(238, R + sg * 1.5); to = Math.max(10, from - go - sg * 1.1); }
  return { d: best.d, p0: [S.CX + from * c, S.CY + from * s], p1: [S.CX + to * c, S.CY + to * s], n: [-s, c] };
};
