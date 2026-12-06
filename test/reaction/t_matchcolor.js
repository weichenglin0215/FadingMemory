// 色不異空（matchcolor）的純函式檢查：右邊色塊的變化速度用人眼色差 ΔE00 控制，三種屬性一樣難（V1.63.0.0 玩家意見）
const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_matchcolor.js'); const T = G.test; const CS = global.ColorSense;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const near = (a, b, e) => Math.abs(a - b) <= (e == null ? 1e-9 : e);
const SEED = seedOf(20261206), rnd = rng(SEED);

ok(T.diffDe({ r: 10, g: 200, b: 90 }, { r: 10, g: 200, b: 90 }) === 0, '一樣的顏色＝0');
ok(near(T.diffDe({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 }), 100, 0.05), '黑白 ΔE00 ≈ 100');
ok(T.OFF[0] < T.OFF[1] && T.OFF[1] <= T.RANGE, '起點在來回範圍裡');

const S = { dims: {}, rate: {}, err: 0, minBest: 0, worstZero: 0, startMin: 1e9, n: 0 };
for (let i = 0; i < 900; i++) {
  const r = T.newRound(rnd); S.n++; S.dims[r.dim] = (S.dims[r.dim] || 0) + 1;
  const s0 = r.offsetAt(0);
  ok(Math.abs(s0) >= T.OFF[0] - 1e-9 && Math.abs(s0) <= T.OFF[1] + 1e-9, '起點離左邊 ' + T.OFF + '：' + s0);
  ok(Math.abs(r.offsetAt(0.2)) < Math.abs(s0), '一開始朝著左邊靠近');
  S.startMin = Math.min(S.startMin, T.diffDe(r.left, r.colorAt(0)));
  // 一定會經過完全相同的顏色
  const tZero = Math.abs(s0) / T.SPEED;
  S.worstZero = Math.max(S.worstZero, T.diffDe(r.left, r.colorAt(tZero)));
  // 畫面色差 ≈ 刻度尺上的距離（任何時刻）
  for (let k = 0; k < 12; k++) { const t = rnd() * T.TIME_S, s = r.offsetAt(t); ok(Math.abs(s) <= T.RANGE + 1e-9, '不超出範圍'); const e = Math.abs(T.diffDe(r.left, r.colorAt(t)) - Math.abs(s)); S.err = Math.max(S.err, e); }
  // 平均變化速度（用靠近 0 的 2 秒量）：三種屬性一樣
  const a = T.diffDe(r.left, r.colorAt(0)), b = T.diffDe(r.left, r.colorAt(2)); (S.rate[r.dim] = S.rate[r.dim] || []).push((a - b) / 2);
  // 只有那一個屬性在變
  const L0 = CS.toLch(CS.rgbToLab(r.left)), L1 = CS.toLch(CS.rgbToLab(r.colorAt(0))), dh = Math.abs(((L1.h - L0.h + 540) % 360) - 180);
  const parts = { light: Math.abs(L1.L - L0.L), chroma: Math.abs(L1.C - L0.C), hue: dh };
  if (r.dim === 'light') ok(parts.light > 3 && parts.chroma < 2 && parts.hue < 3, '只變明度 ' + JSON.stringify(parts));
  if (r.dim === 'chroma') ok(parts.chroma > 5 && parts.light < 1.2 && parts.hue < 3, '只變彩度 ' + JSON.stringify(parts));
  if (r.dim === 'hue') ok(parts.hue > 5 && parts.light < 1.2 && parts.chroma < 2.5, '只變色相 ' + JSON.stringify(parts));
}
ok(['light', 'chroma', 'hue'].every(d => S.dims[d] > 240), '三種屬性平均出現 ' + JSON.stringify(S.dims));
ok(S.worstZero < 0.01, '一定會經過跟左邊一模一樣的顏色：' + S.worstZero.toFixed(4));
ok(S.err < 0.8, '畫面色差跟設定的刻度一致（8 位元誤差）：' + S.err.toFixed(3));
ok(S.startMin > T.OFF[0] - 0.8, '一開始看得出不同：' + S.startMin.toFixed(3));
const m = ['light', 'chroma', 'hue'].map(d => S.rate[d].reduce((x, y) => x + y, 0) / S.rate[d].length);
ok(Math.max(...m) - Math.min(...m) < 0.15 && m.every(v => near(v, T.SPEED, 0.15)), '三種屬性的變化速度一樣（每秒 ' + T.SPEED + ' 個 ΔE00）：' + m.map(v => v.toFixed(3)).join(' / '));
console.log('明度／彩度／色相 平均每秒 ΔE00 ' + m.map(v => v.toFixed(3)).join(' / ') + '；畫面誤差最大 ' + S.err.toFixed(3));
// 成績規格與學歷門檻
ok(G.score.better === 'min' && G.score.decimals === 4 && G.score.st.length === 6 && G.score.st.every((v, i, a) => i === 0 || v < a[i - 1]), '成績越小越好、門檻由寬到嚴 ' + G.score.st);
ok(global.Grade.stage(G.score, 0.4) === 5 && global.Grade.stage(G.score, 1.5) === 3 && global.Grade.stage(G.score, 12) === 0, '學歷階段');
ok(T.fmtDe(1.5) === 'ΔE 1.5000', '顯示格式');
ok(/人眼色差/.test(G.rule), '玩法說明提到人眼色差');
console.log(bad ? 'FAILED ' + bad + '（seed ' + SEED + '）' : 'ALL PASS');
