// 大家來找碴（spot）的純函式檢查：難度是人眼色差 ΔE00、三種屬性（明度／彩度／色相）同一關一樣難（V1.63.0.0 玩家意見）
const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_spot.js'); const T = G.test; const CS = global.ColorSense;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const near = (a, b, e) => Math.abs(a - b) <= (e == null ? 1e-9 : e);
const SEED = seedOf(20261206), rnd = rng(SEED);

ok(T.RAMP_LEVELS === 30 && near(T.deFor(1), T.DE00[0]) && near(T.deFor(T.RAMP_LEVELS), T.DE00[1]) && near(T.deFor(99), T.DE00[1]), '色差 ΔE00 ' + T.DE00);
for (let n = 2; n <= 60; n++) ok(T.deFor(n) <= T.deFor(n - 1) + 1e-12, '單調 ' + n);
ok(T.DE00[1] >= 1 && T.DE00[0] <= 25, '最難仍然看得出、最簡單不離譜');

const S = {};
for (const lv of [1, 5, 10, 20, 30, 45]) for (let i = 0; i < 400; i++) {
  const q = T.makeRound(lv, rnd);
  ok(q && q.level === lv && near(q.target, T.deFor(lv)), '關卡資料 ' + lv);
  const real = CS.rgbDeltaE00(q.base, q.odd);
  ok(near(real, q.real), '畫面色差一致');
  ok(Math.abs(real - q.target) <= Math.max(0.12, q.target * 0.06) + 0.25, '第 ' + lv + ' 關 ' + q.dim + '：畫面色差 ' + real.toFixed(3) + ' 接近設計 ' + q.target.toFixed(3));
  ok([q.base, q.odd].every(c => ['r', 'g', 'b'].every(k => Number.isInteger(c[k]) && c[k] >= 0 && c[k] <= 255)), 'RGB 整數');
  // 改的就是抽到的那一項：那一項的變化是三項裡色差最大的
  const a = CS.rgbToLab(q.base), b = CS.rgbToLab(q.odd), A = CS.toLch(a), B = CS.toLch(b);
  const parts = { light: CS.deltaE00(a, CS.lch(B.L, A.C, A.h)), chroma: CS.deltaE00(a, CS.lch(A.L, B.C, A.h)), hue: CS.deltaE00(a, CS.lch(A.L, A.C, B.h)) };
  ok(parts[q.dim] >= Math.max(parts.light, parts.chroma, parts.hue) - 0.35, q.dim + ' 是主要的差異 ' + JSON.stringify(parts));
  const k = lv + ':' + q.dim; (S[k] = S[k] || []).push(real);
}
// 同一關三種屬性的平均色差要幾乎一樣（這就是「難度一樣」）
for (const lv of [1, 5, 10, 20, 30]) {
  const m = ['light', 'chroma', 'hue'].map(d => { const v = S[lv + ':' + d] || []; ok(v.length > 80, '第 ' + lv + ' 關 ' + d + ' 出現次數 ' + v.length); return v.reduce((x, y) => x + y, 0) / v.length; });
  ok(Math.max(...m) - Math.min(...m) <= Math.max(0.12, T.deFor(lv) * 0.03), '第 ' + lv + ' 關三種屬性平均色差一樣：' + m.map(v => v.toFixed(3)).join(' / '));
  console.log('第 ' + lv + ' 關（設計 ΔE00 ' + T.deFor(lv).toFixed(2) + '）明度／彩度／色相 平均 ' + m.map(v => v.toFixed(3)).join(' / '));
}
{ const t0 = Date.now(); for (let i = 0; i < 400; i++) T.makeRound(T.RAMP_LEVELS, rnd); const per = (Date.now() - t0) / 400; ok(per < 20, '出題夠快 ' + per.toFixed(2) + ' 毫秒'); console.log('最難關出題平均 ' + per.toFixed(2) + ' 毫秒'); }
// 接線
{ const rd = p => require('fs').readFileSync(require('path').resolve(__dirname, p), 'utf8'), src = rd('../../js/reaction_spot.js');
  ok(/makeRound\(level\)/.test(src) && /css\(i === oddIdx \? q\.odd : q\.base\)/.test(src), '畫面用 makeRound 的兩個顏色');
  ok(/人眼色差/.test(G.rule), '玩法說明提到人眼色差'); }
console.log(bad ? 'FAILED ' + bad + '（seed ' + SEED + '）' : 'ALL PASS');
