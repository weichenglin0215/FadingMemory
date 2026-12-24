const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_fillop.js'); const T = G.test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const SEED = seedOf(20261018); const rnd = rng(SEED);
const jsVal = (nums, ops) => Function('return ' + nums.map((x, i) => (i ? ops[i - 1] : '') + x).join(''))();

ok(T.numsFor(1) === 2 && T.numsFor(4) === 3 && T.numsFor(T.RAMP_LEVELS) === 5 && T.numsFor(60) === 5, '數字個數 2 → 5');
ok(T.STAGES.slice(2).every((s, i) => T.STAGES[i + 1].to % 5 === 0), '第 6 關起，變大都在喘息關');
ok(T.blanksFor(1) === 1 && T.blanksFor(T.RAMP_LEVELS) === 4 && T.blanksFor(60) === 4, '空格數 1 → 4');
for (let l = 1; l <= 60; l++) { ok(T.blanksFor(l) <= T.numsFor(l) - 1, '空格數不超過符號數 ' + l); if (l > 1) ok(T.numsFor(l) >= T.numsFor(l - 1) && T.blanksFor(l) >= T.blanksFor(l - 1), '單調 ' + l); ok(T.ansMs(l) >= 6000, '限時下限 ' + l + '：' + T.ansMs(l)); }
// 運算：跟 JavaScript 的運算順序一致
for (let i = 0; i < 20000; i++) {
  const n = 2 + (i % 4), nums = [], ops = [];
  for (let k = 0; k < n; k++) nums.push(1 + Math.floor(rnd() * 12));
  for (let k = 0; k < n - 1; k++) ops.push(T.OPS[Math.floor(rnd() * 4)]);
  const r = T.evalOps(nums, ops), j = jsVal(nums, ops);
  if (r == null) ok(!isFinite(j), '除以 0 時 JS 也是無限大');
  else ok(Math.abs(r.n / r.d - j) < 1e-9, 'evalOps 與 JS 一致 ' + nums + ops + ' → ' + r.n + '/' + r.d + ' vs ' + j);
  const lr = T.leftToRight(nums, ops), jl = nums.slice(1).reduce((a, x, k) => ({ '+': a + x, '-': a - x, '*': a * x, '/': a / x })[ops[k]], nums[0]);
  ok(lr && Math.abs(lr.n / lr.d - jl) < 1e-9, '由左到右算 ' + nums + ops);
}
ok(T.evalOps([8, 2, 2, 3], ['/', '+', '*']).n === 10 && T.evalOps([8, 2, 2, 3], ['/', '+', '*']).d === 1, '8÷2+2×3');
ok(T.evalOps([7, 2], ['/'], true) === null && T.evalOps([7, 2], ['/']).d === 2, 'exact 模式除不盡回 null');
ok(T.valueText(T.rat(7, 2)) === '≈ 3.5000' && T.valueText(T.rat(6, 1)) === '6' && T.valueText(null) === '不能算', 'valueText');
// 範例：8 ? 2 + 2 × 3 = 10 的唯一解是 ÷
ok(T.countSolutions([8, 2, 2, 3], ['/', '+', '*'], [0], 10) === 1, '範例唯一解');
// 整題驗證：唯一解、算術一致（每個關卡都測）
const stat = { blanks: {}, tgt: 0 };
for (let i = 0; i < 3000; i++) {
  const lv = 1 + (i % 60), q = T.makeQuestion(lv, rnd);
  const v = T.evalOps(q.nums, q.ops);
  ok(v && v.d === 1 && v.n === q.target && q.target >= 1 && q.target <= T.TARGET_MAX, '目標值正確 ' + q.text);
  ok(Math.abs(jsVal(q.nums, q.ops) - q.target) < 1e-9, '目標與 JS 一致 ' + q.text);
  ok(q.nums.length === T.numsFor(lv) && q.blanks.length === T.blanksFor(lv), '數字／空格個數 ' + lv + '：' + q.text + ' ' + q.blanks);
  ok(q.blanks.every((b, k) => b >= 0 && b < q.ops.length && (k === 0 || b > q.blanks[k - 1])), '空格位置遞增且合法');
  ok(T.countSolutions(q.nums, q.ops, q.blanks, q.target) === 1, '剛好一種填法：' + q.text + ' 空格 ' + q.blanks);
  ok(T.evalOps(q.nums, q.ops, true) !== null, '真正的算式每一步都是整數');
  ok(q.text === T.toText(q.nums, q.ops, q.target), '文字');
  ok(q.nums.every(x => x >= 1 && x <= 12) && (lv > 10 || true), '數字範圍');
  if (q.blanks.length >= 3) ok(q.nums.every(x => x <= 9), '空格多時數字只用個位數（版面放得下）');
  stat.blanks[q.blanks.length] = (stat.blanks[q.blanks.length] || 0) + 1;
}
// V1.71 難度設計（用獨立寫的算法量）：① 由左到右算的人 ② 差一點的填法 ③ 答案裡有沒有 ÷
{ const val = (nums, ops) => { const v = [nums[0]]; ops.forEach((o, i) => { const x = nums[i + 1]; if (o === '*') v[v.length - 1] *= x; else if (o === '/') v[v.length - 1] /= x; else v.push(o === '-' ? -x : x); }); return v.reduce((a, b) => a + b, 0); };
  const ltr = (nums, ops) => nums.slice(1).reduce((a, x, k) => ({ '+': a + x, '-': a - x, '*': a * x, '/': a / x })[ops[k]], nums[0]), I = '+-*/';
  const L = [1, 3, 5, 6, 10, 11, 15, 16, 20, 21, 25, 26, 30, 45], R = L.map(l => { const N = 150; let h = 0, near = 0, dv = 0, worst = 0, t0 = Date.now(); for (let i = 0; i < N; i++) { const t1 = Date.now(), q = T.makeQuestion(l, rnd); worst = Math.max(worst, Date.now() - t1); let c = 0, hit = 0, nr = 0; const os = q.ops.slice();
      for (let m = 0; m < 4 ** q.blanks.length; m++) { let k = m; q.blanks.forEach(b => { os[b] = I[k & 3]; k >>= 2; }); if (Math.abs(ltr(q.nums, os) - q.target) < 1e-9) { c++; if (os.join() === q.ops.join()) hit = 1; } const d = Math.abs(val(q.nums, os) - q.target); if (Math.abs(d - 1) < 1e-9 || Math.abs(d - 2) < 1e-9) nr++; }
      h += hit / Math.max(1, c); near += nr; ok(nr >= T.stageOf(l).near, '第 ' + l + ' 關：差一點的填法 ' + nr + ' 種（至少 ' + T.stageOf(l).near + '）' + q.text); if (q.blanks.some(b => q.ops[b] === '/')) dv++; } return [h / N, near / N, dv / N, (Date.now() - t0) / N, worst]; });
  console.log('由左到右算對／差 1～2 的填法／藏了 ÷／平均出題毫秒／最慢：\n' + L.map((l, i) => '  第 ' + l + ' 關 ' + R[i].map((x, k) => k === 4 ? x : x.toFixed(2)).join('／')).join('\n'));
  ok(R[0][0] === 1 && R[2][0] > 0.95 && R[12][0] < 0.25, '由左到右算：前面會對，最後常常錯'); L.forEach((l, i) => ok(Math.abs(R[i][2] - (1 - 0.75 ** T.blanksFor(l))) < 0.14, '第 ' + l + ' 關：÷ 出現的機會跟別的符號一樣 ' + R[i][2])); ok(R.every(r => r[3] < 60), '出題夠快'); }
ok(Object.keys(stat.blanks).length === 4, '空格 1～4 個都出現：' + JSON.stringify(stat.blanks));
ok(T.rating(2) !== T.rating(6) && T.rating(6) !== T.rating(15) && T.rating(15) !== T.rating(30) && T.rating(30) !== T.rating(45), '評語分級');
console.log(bad ? 'FAILED ' + bad + '（seed ' + SEED + '）' : 'ALL PASS');
