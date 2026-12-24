const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_remainder.js'); const T = G.test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const SEED = seedOf(20261013); const rnd = rng(SEED);

// 限時、被除數大小：線性、到頂維持
ok(T.ansMs(1) === T.ANS_S[0] * 1000 && T.ansMs(T.RAMP_LEVELS) === T.ANS_S[1] * 1000 && T.ansMs(60) === T.ANS_S[1] * 1000, '限時 ' + T.ANS_S[0] + ' → ' + T.ANS_S[1] + ' 秒（使用者調的參數，測試跟著走）');
ok(T.nMaxFor(1) === T.N_MAX[0] && T.nMaxFor(T.RAMP_LEVELS) === T.N_MAX[1] && T.nMaxFor(60) === T.N_MAX[1], '被除數上限 ' + T.N_MAX[0] + ' → ' + T.N_MAX[1]);
for (let l = 2; l <= 60; l++) ok((T.ANS_S[1] >= T.ANS_S[0] ? T.ansMs(l) >= T.ansMs(l - 1) : T.ansMs(l) <= T.ansMs(l - 1)) && T.nMaxFor(l) >= T.nMaxFor(l - 1), '單調 ' + l);
// 除數解鎖
ok(T.divsFor(1).join() === '5,10' && T.divsFor(3).join() === '5,10,2,4' && T.divsFor(5).join() === '5,10,2,4,3,6,9' && T.divsFor(8).indexOf(11) >= 0 && T.divsFor(11).indexOf(13) >= 0 && T.divsFor(21).indexOf(19) >= 0 && T.divsFor(20).indexOf(19) < 0, '除數解鎖（使用者加了 2、4、3）');
ok([2, 5, 10].every(d => T.divsFor(11).indexOf(d) < 0) && [2, 3, 4, 5, 6, 8, 9, 10].every(d => T.divsFor(21).indexOf(d) < 0) && T.divsFor(60).indexOf(7) >= 0, 'V1.71：太好算的除數後面會退場');
// V1.71：刪不掉的選項、各位數字相加的陷阱
for (const d of [12, 14, 16, 18]) for (let i = 0; i < 200; i++) { const r = Math.floor(rnd() * d), o = T.makeOptions(d, r, rnd, true, null); ok(o.every(v => v % 2 === r % 2), '除數是偶數時，五個選項同樣奇偶：÷' + d + ' ' + o); }
for (let i = 0; i < 200; i++) { const r = Math.floor(rnd() * 13), lu = Math.floor(rnd() * 13), o = T.makeOptions(13, r, rnd, false, lu); ok(lu === r || o.includes(lu), '指定的錯誤答案有放進去'); }
{ const L = [1, 5, 10, 15, 20, 25, 30], R = L.map(l => { let p = 0, s = 0; for (let i = 0; i < 1500; i++) { const q = T.makeQuestion(l, rnd), g = T.gcd(q.d, 10); p += 1 / q.options.filter(v => v % g === (q.n % 10) % g).length; if (q.d > 5 && q.d !== 9 && T.digitSum(q.n) % q.d !== q.r && q.options.includes(T.digitSum(q.n) % q.d)) s++; } return [p / 1500, s / 1500]; });
  console.log('只看個位數刪掉選項再猜／選項裡有「各位數字相加」的錯誤答案：' + L.map((l, i) => '第 ' + l + ' 題 ' + R[i].map(x => x.toFixed(2)).join('／')).join('、'));
  ok(R[0][0] === 1 && R[2][0] < 0.6 && R[6][0] < 0.24, '捷徑的成功率由 1 降到跟亂猜（0.2）差不多'); }
// 除數比選項數少（2、3、4）：選項就是 0～d−1 全部
for (const d of [2, 3, 4]) for (let r = 0; r < d; r++) ok(T.makeOptions(d, r, rnd).join() === [...Array(d).keys()].join(), 'd=' + d + ' 選項是 0～' + (d - 1) + ' 全部');
// 選項：除數 5 → 0..4；其他除數 → 5 個不重複、含正解、全部在 0..d-1、由小到大
for (let r = 0; r < 5; r++) ok(T.makeOptions(5, r, rnd).join() === '0,1,2,3,4', 'd=5 選項');
for (const d of [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19]) for (let r = 0; r < d; r++) for (let k = 0; k < 20; k++) {
  const o = T.makeOptions(d, r, rnd);
  ok(o.length === 5 && new Set(o).size === 5 && o.includes(r) && o.every(v => Number.isInteger(v) && v >= 0 && v < d) && o.every((v, i) => i === 0 || o[i - 1] < v), '選項合法 d=' + d + ' r=' + r + ' → ' + o);
}
// 錯誤選項大多緊貼正解：d=19 時，差 ≤3 的錯誤選項比例要高於隨機（隨機約 7/18≈39%）
{ let near = 0, tot = 0; for (let i = 0; i < 3000; i++) { const r = 4 + (i % 10), o = T.makeOptions(19, r, rnd); o.forEach(v => { if (v !== r) { tot++; if (Math.abs(v - r) <= 3) near++; } }); }
  ok(near / tot > 0.6, '錯誤選項貼近正解：' + (near / tot).toFixed(3)); }
// 整題：被除數＝商×除數＋餘數、餘數正確、範圍
const seen = {};
for (let i = 0; i < 9000; i++) {
  const lv = 1 + (i % 60), q = T.makeQuestion(lv, rnd);
  ok(q.n % q.d === q.r && Math.floor(q.n / q.d) === q.q, '餘數與商正確 ' + q.n + '÷' + q.d);
  ok(q.n >= T.N_MIN && q.n <= T.nMaxFor(lv), '被除數範圍 ' + q.n + ' 第 ' + lv + ' 題');
  ok(T.divsFor(lv).includes(q.d), '除數在解鎖範圍');
  ok(q.options.length === Math.min(T.OPTIONS, q.d) && q.options.includes(q.r), '選項含正解（除數小於 ' + T.OPTIONS + ' 時選項就是全部餘數）');
  ok(q.explain === q.n + ' ＝ ' + q.d + ' × ' + q.q + ' ＋ ' + q.r, '揭曉文字');
  seen[q.d] = (seen[q.d] || 0) + 1;
}
ok(Object.keys(seen).length === 18, '所有除數都出現過：' + Object.keys(seen).join());
ok(T.rating(2) !== T.rating(6) && T.rating(6) !== T.rating(15) && T.rating(15) !== T.rating(30) && T.rating(30) !== T.rating(45), '評語分級');
console.log(bad ? 'FAILED ' + bad + '（seed ' + SEED + '）' : 'ALL PASS');
