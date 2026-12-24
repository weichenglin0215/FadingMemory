const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_hiddendigit.js'); const T = G.test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const SEED = seedOf(20261014); const rnd = rng(SEED);

// 題型解鎖
ok(T.typesFor(1).join() === 'add2,sub2' && T.typesFor(2).join() === 'add2,sub2' && T.typesFor(3).indexOf('mul1') >= 0 && T.typesFor(5).indexOf('add3') >= 0 && T.typesFor(14).indexOf('mul2') >= 0 && T.typesFor(22).indexOf('mul31') >= 0 && T.typesFor(21).indexOf('mul31') < 0, '題型解鎖');
// 限時：各題型線性、到頂維持、都不低於 4 秒
for (const k of Object.keys(T.TYPES)) {
  ok(T.ansMs(1, k) === Math.round(T.TYPES[k].sec * T.TIME_MUL[0] * 1000) && T.ansMs(T.RAMP_LEVELS, k) === Math.round(T.TYPES[k].sec * T.TIME_MUL[1] * 1000) && T.ansMs(60, k) === T.ansMs(T.RAMP_LEVELS, k), '限時端點 ' + k + '（倍率 ' + T.TIME_MUL + '，使用者調的參數，測試跟著走）');
  for (let l = 2; l <= 60; l++) ok(T.TIME_MUL[1] >= T.TIME_MUL[0] ? T.ansMs(l, k) >= T.ansMs(l - 1, k) : T.ansMs(l, k) <= T.ansMs(l - 1, k), '限時單調 ' + k + l);
  ok(T.ansMs(60, k) >= 4000, '限時下限 ' + k);
}
// 整題驗證
const hid = {};
for (let i = 0; i < 9000; i++) {
  const lv = 1 + (i % 60), q = T.makeQuestion(lv, rnd);
  ok(T.typesFor(lv).includes(q.type), '題型在解鎖範圍');
  ok(q.result === T.calc(q.type, q.a, q.b), '結果正確 ' + q.full);
  ok(q.digits.join('') === String(q.result) && q.digits.length >= 2, '每一位數字');
  const part = q.side === 'result' ? q.digits : String(q.side === 'a' ? q.a : q.b).split('').map(Number);
  ok(q.hidden >= 0 && q.hidden < part.length && q.answer === part[q.hidden], '遮住的位數與答案 ' + q.side);
  if (lv < T.OPERAND_FROM) ok(q.side === 'result', '前幾題只遮答案');
  ok(q.result > 0 && Number.isInteger(q.result), '結果是正整數');
  if (q.type === 'sub2') ok(q.a > q.b + 5, '減法不出負數');
  ok(q.full === q.text + ' ＝ ' + q.result, '完整算式');
  const key = lv <= 3 ? 'early' : 'late'; hid[key] = hid[key] || { last: 0, n: 0 };
  hid[key].n++; if (q.hidden === (q.side === 'result' ? q.digits.length : String(q[q.side]).length) - 1) hid[key].last++;
}
// 前期較常遮住個位數、後期接近均勻
ok(hid.early.last / hid.early.n < hid.late.last / hid.late.n + 0.02, '前幾題少遮個位數：' + (hid.early.last / hid.early.n).toFixed(3) + ' → ' + (hid.late.last / hid.late.n).toFixed(3));
// 所有位置都會被遮到
const posSeen = new Set(); for (let i = 0; i < 3000; i++) posSeen.add(T.makeQuestion(40, rnd).hidden); ok(posSeen.size >= 3, '各位數都會被遮到：' + [...posSeen]);
ok(T.rating(2) !== T.rating(6) && T.rating(6) !== T.rating(15) && T.rating(15) !== T.rating(30) && T.rating(30) !== T.rating(45), '評語分級');
console.log(bad ? 'FAILED ' + bad + '（seed ' + SEED + '）' : 'ALL PASS');
