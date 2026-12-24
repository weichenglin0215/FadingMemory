const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_primetrap.js'); const T = G.test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const near = (a, b, e) => Math.abs(a - b) < (e || 1e-9);
const SEED = seedOf(20261009); const rnd = rng(SEED);

// isPrime 對照篩法（0～400）
{ const sieve = new Array(401).fill(true); sieve[0] = sieve[1] = false; for (let i = 2; i * i <= 400; i++) if (sieve[i]) for (let j = i * i; j <= 400; j += i) sieve[j] = false;
  for (let n = 0; n <= 400; n++) ok(T.isPrime(n) === sieve[n], 'isPrime ' + n); }
ok(T.spf(91) === 7 && T.spf(77) === 7 && T.spf(143) === 11 && T.spf(49) === 7 && T.spf(87) === 3 && T.spf(97) === 97, 'spf');
ok(T.factorText(91) === '91 ＝ 7 × 13' && T.factorText(60) === '60 ＝ 2 × 2 × 3 × 5' && T.factorText(119) === '119 ＝ 7 × 17', 'factorText');
// 難度曲線
ok(T.timeMs(1) === T.TIME_S[0] * 1000 && T.timeMs(T.RAMP_LEVELS) === T.TIME_S[1] * 1000 && T.timeMs(60) === T.timeMs(T.RAMP_LEVELS) && T.timeMs(60) >= 3000, '限時端點（V1.71：最短也有 3 秒以上，會算的人來得及）');
ok(T.trapFrac(1) === 0 && T.trapFrac(T.TRAP_FROM - 1) === 0 && T.trapFrac(T.TRAP_FROM) > 0 && near(T.trapFrac(T.RAMP_LEVELS), T.TRAP_END), '陷阱比例端點');
{ for (let l = 6; l <= T.RAMP_LEVELS; l++) ok(l % 5 === 1 ? T.trapFrac(l) < T.trapFrac(l - 1) : T.trapFrac(l) >= T.trapFrac(l - 1), '陷阱比例是鋸齒：第 6、11、16… 題喘息，其餘往上 ' + l); }
ok(T.rangeFor(1)[0] === 11 && T.rangeFor(1)[1] === 60 && T.rangeFor(21)[0] === 101 && T.rangeFor(21)[1] === 300, '範圍端點');
for (let l = 2; l <= 60; l++) { const a = T.rangeFor(l - 1), b = T.rangeFor(l); ok(b[1] >= a[1], '範圍隨題號擴大'); if (a.join() !== b.join()) ok(l % 5 === 1, '換範圍都在喘息題 ' + l); }
// 數字池
[1, 9, 21].forEach(l => { const p = T.poolsFor(l), r = T.rangeFor(l);
  ok(p.primes.every(n => T.isPrime(n) && n >= r[0] && n <= r[1]), '質數池');
  ok(p.traps.every(n => !T.isPrime(n) && n % 2 && n % 5), '陷阱池：合數、不是偶數、不是 5 的倍數');
  ok(p.plain.every(n => !T.isPrime(n) && (n % 2 === 0 || n % 5 === 0)), '一般合數池');
  ok(p.primes.length + p.traps.length + p.plain.length === r[1] - r[0] + 1, '三個池涵蓋全部數字');
  ok(!p.primes.concat(p.traps, p.plain).some(n => n < 2), '沒有 0、1'); });
ok(T.poolsFor(1).traps.join() === '21,27,33,39,49,51,57', '11～60 的陷阱合數：' + T.poolsFor(1).traps);
ok(T.poolsFor(21).traps.filter(n => T.spf(n) >= 7).length >= 12, '101～300 的「7 以上才除得盡」的陷阱夠多');
// 權重：真人最常看錯的 51 最高；3 的倍數越後面越少
ok(T.lureWeight(51, 1) > T.lureWeight(91, 1) && T.lureWeight(91, 1) > T.lureWeight(33, 1) && T.lureWeight(221, 20) > T.lureWeight(121, 20) && T.lureWeight(33, 30) < T.lureWeight(33, 1), '會騙人的權重');
{ const cnt = {}; for (let i = 0; i < 8000; i++) { const q = T.makeQuestion(5, rnd, false, null); if (q.trap) cnt[q.n] = (cnt[q.n] || 0) + 1; } ok(cnt[51] > cnt[33] * 2 && cnt[57] > cnt[27] * 2, '51、57 比 33、27 常出：' + JSON.stringify(cnt)); }
ok(T.whyText(51) === '各位數字加起來 5 ＋ 1 ＝ 6，是 3 的倍數，所以能被 3 整除' && T.whyText(119) === '它不能被 2、3、5 整除，看起來像質數，其實是 7 × 17', '說明文字：' + T.whyText(51) + '｜' + T.whyText(119));
// 出題統計（第 21～60 題：陷阱比例約 trapFrac）
{ let comp = 0, trap = 0, prime = 0, total = 0, repeat = 0, prev = null;
  for (let i = 0; i < 20000; i++) { const l = 21 + (i % 40), q = T.makeQuestion(l, rnd, null, prev);
    ok(q.prime === T.isPrime(q.n), '標記正確'); ok(q.n >= 101 && q.n <= 300, '範圍');
    if (q.n === prev) repeat++; prev = q.n; total++; if (q.prime) prime++; else { comp++; if (q.trap) { trap++; ok(q.n % 2 && q.n % 5, '陷阱定義'); } } }
  ok(repeat === 0, '不連續出現同一個數：' + repeat);
  ok(prime / total > 0.45 && prime / total < 0.55, '質數約一半：' + prime / total);
  const tf = trap / comp; ok(tf > 0.85, '後段（第 21～60 題）陷阱合數佔合數的比例 ' + tf.toFixed(3)); console.log('第 21～60 題陷阱合數佔合數 ' + (tf * 100).toFixed(1) + '%'); }
// 前段陷阱比例較低
{ let comp = 0, trap = 0; for (let i = 0; i < 10000; i++) { const q = T.makeQuestion(10, rnd, false, null); comp++; if (q.trap) trap++; } const tf = trap / comp; ok(Math.abs(tf - T.trapFrac(10)) < 0.05, '第 10 題陷阱比例 ' + tf + '（目標 ' + T.trapFrac(10) + '）'); }
// V1.71 難度設計：三種偷懶的人，量每一題的答對率
{ const lazy = [n => n % 2 !== 0 && n % 5 !== 0, n => n % 2 !== 0 && n % 5 !== 0 && n % 3 !== 0], L = [1, 5, 10, 15, 20, 25, 30];
  const R = L.map(l => lazy.map(f => { let k = 0; for (let i = 0; i < 3000; i++) { const q = T.makeQuestion(l, rnd, i % 2 === 0, null); if (f(q.n) === q.prime) k++; } return k / 3000; }));
  console.log('只檢查 2、5／檢查 2、3、5：' + L.map((l, i) => '第 ' + l + ' 題 ' + R[i].map(x => x.toFixed(2)).join('／')).join('、'));
  ok(R[0][0] === 1 && R[1][0] > 0.8 && R[6][0] < 0.53 && R[6][1] < 0.6, '偷懶的答對率由高到低'); }
// 連續控制
{ const hist = []; let run = 1, maxRun = 1;
  for (let i = 0; i < 20000; i++) { const w = T.nextPrime(hist, rnd); if (hist.length && hist[hist.length - 1] === w) run++; else run = 1; maxRun = Math.max(maxRun, run); hist.push(w); }
  ok(maxRun <= T.SAME_MAX, '同類最多連續 ' + maxRun); }
ok(T.rating(2) !== T.rating(6) && T.rating(6) !== T.rating(15) && T.rating(15) !== T.rating(30) && T.rating(30) !== T.rating(45), '評語分級');
ok(T.FAIL_MS >= 4000, '失敗後錯誤資訊停留至少 4 秒：' + T.FAIL_MS);
console.log(bad ? 'FAILED ' + bad + '（seed ' + SEED + '）' : 'ALL PASS');
