// 驗證「顏料混色」跟「螢幕混色」差多少：node km_check.mjs
// 做法：自己假設幾條顏料反射曲線 → Kubelka–Munk 混合 → 換算成螢幕顏色，再跟直接平均 RGB 比。
// 反射曲線是我假設的（不是實測顏料），用途是確認方向對不對，不是校色。
const L = Array.from({ length: 36 }, (_, i) => 380 + i * 10);                    // 波長 380～730 奈米
const S = (x, c, w) => 1 / (1 + Math.exp(-(x - c) / w));                         // 平滑階梯
const PIG = {
  黃: l => .04 + .86 * S(l, 505, 12),                                            // 只吃掉藍紫光
  藍: l => .04 + .55 * (1 - S(l, 535, 18)) + .03 * S(l, 690, 10),                // 吃掉黃紅光，綠光留一些
  紅: l => .04 + .80 * S(l, 600, 10),
  白: () => .95,
  黑: () => .03,
};
const ks = R => (1 - R) ** 2 / (2 * R), inv = k => 1 + k - Math.sqrt(k * k + 2 * k);  // 反射率 ↔ 吸收／散射比
const km = parts => L.map(l => { let s = 0, w = 0; for (const [n, a] of parts) { s += a * ks(PIG[n](l)); w += a; } return inv(s / w); });
// 人眼感色曲線：Wyman 等人 2013 的近似式
const g = (x, m, a, b) => Math.exp(-.5 * ((x - m) / (x < m ? a : b)) ** 2);
const X = l => 1.056 * g(l, 599.8, 37.9, 31) + .362 * g(l, 442, 16, 26.7) - .065 * g(l, 501.1, 20.4, 26.2);
const Y = l => .821 * g(l, 568.8, 46.9, 40.5) + .286 * g(l, 530.9, 16.3, 31.1);
const Z = l => 1.217 * g(l, 437, 11.8, 36) + .681 * g(l, 459, 26, 13.8);
const white = [X, Y, Z].map(f => L.reduce((s, l) => s + f(l), 0)), D65 = [.9505, 1, 1.089];
const rgb = R => {
  const [x, y, z] = [X, Y, Z].map((f, i) => L.reduce((s, l, k) => s + f(l) * R[k], 0) / white[i] * D65[i]);
  return [3.2406 * x - 1.5372 * y - .4986 * z, -.9689 * x + 1.8758 * y + .0415 * z, .0557 * x - .204 * y + 1.057 * z]
    .map(v => { v = Math.min(1, Math.max(0, v)); return Math.round(255 * (v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055)); });
};
const hex = c => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
const pure = n => rgb(L.map(PIG[n]));
for (const n in PIG) console.log(n, hex(pure(n)));
for (const [a, b, p] of [['藍', '黃', .5], ['藍', '黃', .25], ['紅', '黃', .5], ['紅', '藍', .5], ['藍', '白', .2], ['紅', '白', .2], ['黃', '黑', .9]]) {
  const avg = pure(a).map((v, i) => Math.round(v * p + pure(b)[i] * (1 - p)));
  console.log(`${a}${p * 100}%＋${b}${Math.round((1 - p) * 100)}%`, '顏料混色', hex(rgb(km([[a, p], [b, 1 - p]]))), '直接平均 RGB', hex(avg));
}
