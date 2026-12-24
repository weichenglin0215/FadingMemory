const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_fracduel.js'); const T = G.test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const near = (a, b, e) => Math.abs(a - b) < (e || 1e-9);
const SEED = seedOf(20261009); const rnd = rng(SEED);
const gcd = (a, b) => b ? gcd(b, a % b) : a;

// 難度曲線：差距 25% → 3%（線性，V1.71 由 1% 放寬），限時越後面越長，兩位數時的分母上限 8 → 20
ok(near(T.gapAt(1), T.GAP_START) && near(T.gapAt(T.RAMP_LEVELS), T.GAP_END) && near(T.gapAt(60), T.GAP_END) && T.GAP_END >= 0.02, '差距端點');
{ const d = T.gapAt(2) - T.gapAt(1); for (let l = 1; l < T.RAMP_LEVELS; l++) ok(near(T.gapAt(l + 1) - T.gapAt(l), d, 1e-12), '差距線性 ' + l); }
ok(T.timeMs(1) === T.TIME_S[0] * 1000 && T.timeMs(T.RAMP_LEVELS) === T.TIME_S[1] * 1000 && T.denMax(1) === T.DEN[0] && T.denMax(T.BIG_FROM - 1) === T.DEN[1], '限時與分母端點');
for (let l = 2; l <= 60; l++) ok(T.gapAt(l) <= T.gapAt(l - 1) + 1e-12 && T.timeMs(l) >= T.timeMs(l - 1), '單調（V1.71：時間越後面越長）' + l);
// 題型解鎖
ok(T.kindsAt(1).join() === 'rand' && T.kindsAt(3).join() === 'rand,samenum' && T.kindsAt(5).join() === 'rand,samenum,plus1' && T.kindsAt(9).length === 4, '題型依題號解鎖');
// 數字寫法
ok(T.fmtNum(7) === '7' && T.fmtNum(3.5) === '3.5' && T.fmtFrac({ n: 3.5, d: 7 }) === '3.5/7', '數字寫法：整數／一位小數');
ok(T.sizeClass({ n: 7, d: 12 }) === 'fracduel-frac--s2' && T.sizeClass({ n: 637, d: 89 }) === 'fracduel-frac--s3' && T.sizeClass({ n: 318.5, d: 446 }) === 'fracduel-frac--s5', '字級等級');
// 出題：每一種題型逐題檢查
let inBand = 0, total = 0, decimals = 0, bigs = 0;
for (let l = 1; l <= 60; l++) for (const kind of T.kindsAt(l)) for (let k = 0; k < 25; k++) {
  const q = T.makeQuestion(l, rnd, null, kind); total++;
  const a = T.val(q.left), b = T.val(q.right), g = T.gapAt(l);
  ok(!near(a, b, 1e-12), '兩個分數不相等');
  ok(q.bigLeft === (a > b), 'bigLeft 與實際大小一致');
  const gap = Math.abs(a - b) / Math.max(a, b); ok(near(gap, q.gap, 1e-9), 'gap 欄位正確');
  if (!q.decimal) { ok(gcd(q.left.n, q.left.d) === 1 && gcd(q.right.n, q.right.d) === 1 || q.kind === 'rand' && q.left.n === 5, '最簡分數 ' + T.fmtFrac(q.left) + ' ' + T.fmtFrac(q.right)); }
  else { decimals++; ok([q.left, q.right].some(f => !Number.isInteger(f.n) || !Number.isInteger(f.d)), '帶小數的題目至少有一個小數'); ok([q.left, q.right].every(f => Math.round(f.n * 10) === f.n * 10 && Math.round(f.d * 10) === f.d * 10), '小數只有一位'); ok(l >= T.DEC_FROM, '第 ' + T.DEC_FROM + ' 題起才有小數'); }
  if (l >= 4) ok(!near(q.left.d, q.right.d, 1e-9) || q.left.n === 5, '第 4 題起分母不同');
  if (l < T.BIG_FROM) ok(Math.max(q.left.d, q.right.d, q.left.n, q.right.n) <= Math.max(T.denMax(l) * 3, 60), '第 1～10 題是兩位數以內');
  if (Math.max(q.left.n, q.left.d, q.right.n, q.right.d) >= 100) { bigs++; ok(l >= T.BIG_FROM, '第 ' + T.BIG_FROM + ' 題起才有三位數'); }
  ok(Math.max(q.left.d, q.right.d) <= T.CAP3 * 2, '分母上限');
  if (gap >= g * 0.75 * 0.36 - 1e-12 && gap <= g * 1.3 / 0.36 + 1e-12) inBand++;
  // 題型特徵
  if (q.kind === 'samenum' && !q.decimal) ok(q.left.n === q.right.n, 'samenum：分子相同');
  if (q.kind === 'plus1' && !q.decimal) ok(Math.abs(q.left.n - q.right.n) === 1 && Math.abs(q.left.d - q.right.d) === 1, 'plus1：分子分母各差 1');
}
ok(inBand / total > 0.95, '差距落在（放寬後）目標範圍的比例 ' + (inBand / total).toFixed(4));
ok(decimals > 0 && bigs > 0, '有三位數題目與帶小數的題目');
// V1.71 直覺陷阱：自己寫一份兩種偷懶的比法，量它們選對的比例
{ const num = q => (q.left.n + q.left.d) - (q.right.n + q.right.d), gp = q => { const a = q.left, b = q.right, pa = a.n < a.d, pb = b.n < b.d; return pa !== pb ? (pa ? -1 : 1) : pa ? (b.d - b.n) - (a.d - a.n) : (a.n - a.d) - (b.n - b.d); };
  const rate = (lv, N) => { let n1 = 0, n2 = 0, bothBad = 0; for (let i = 0; i < N; i++) { const q = T.makeQuestion(lv, rnd), s = q.bigLeft ? 1 : -1, a = Math.sign(num(q)) === s, b = Math.sign(gp(q)) === s; if (a) n1++; if (b) n2++; if (!a && !b) bothBad++; ok(q.trap === (a ? (b ? 'none' : 'gap') : (b ? 'num' : 'both')), '陷阱標記正確 ' + T.fmtFrac(q.left) + ' ' + T.fmtFrac(q.right) + ' ' + q.trap); } return [n1 / N, n2 / N, bothBad / N]; };
  const L = [1, 3, 5, 10, 15, 20, 25, 30], R = L.map(l => rate(l, 400));
  console.log('數字大的就大／差幾份到 1／兩種都錯：' + L.map((l, i) => '第 ' + l + ' 題 ' + R[i].map(x => x.toFixed(2)).join('／')).join('、'));
  ok(R[0][0] === 1 && R[0][1] === 1 && R[1][0] === 1, '前面幾題，兩種直覺都對');
  ok(R[7][0] < 0.45 && R[7][1] < 0.45 && R[7][2] > 0.25, '到頂時兩種直覺都過不了一半');
  ok(R[7][0] > 0.2 && R[7][1] > 0.2, '也不能變成「反著選就好」');
  const seen = new Set(); for (let i = 0; i < 300; i++) { const q = T.makeQuestion(1, rnd); seen.add([T.fmtFrac(q.left), T.fmtFrac(q.right)].sort().join()); } console.log('第 1 題有 ' + seen.size + ' 種'); ok(seen.size >= 12, '第 1 題的變化夠多'); }
// 出題速度
for (const l of [1, 10, 20, 30]) { const t0 = Date.now(); let worst = 0; for (let i = 0; i < 200; i++) { const t1 = Date.now(); T.makeQuestion(l, rnd); worst = Math.max(worst, Date.now() - t1); } ok((Date.now() - t0) / 200 < 15 && worst < 300, '第 ' + l + ' 題出題夠快：平均 ' + ((Date.now() - t0) / 200).toFixed(1) + ' ms、最慢 ' + worst + ' ms'); }
// 指定大的在哪一邊
for (let i = 0; i < 300; i++) { const q = T.makeQuestion(10 + (i % 30), rnd, i % 2 === 0); ok(q.bigLeft === (i % 2 === 0) && (T.val(q.left) > T.val(q.right)) === q.bigLeft, '指定邊'); }
// 同一邊不連續超過 SAME_SIDE 次
{ const hist = []; let run = 1, maxRun = 1;
  for (let i = 0; i < 20000; i++) { const w = T.nextBigLeft(hist, rnd); if (hist.length && hist[hist.length - 1] === w) run++; else run = 1; maxRun = Math.max(maxRun, run); hist.push(w); }
  ok(maxRun <= T.SAME_SIDE, '同一邊最多連續 ' + maxRun); }
ok(T.rating(2) !== T.rating(6) && T.rating(6) !== T.rating(15) && T.rating(15) !== T.rating(30) && T.rating(30) !== T.rating(45), '評語分級');
console.log(bad ? 'FAILED ' + bad + '（seed ' + SEED + '）' : 'ALL PASS');
