// 色不異空：成績的小數第 3、4 位一律是亂數（V1.59 玩家意見：第一名 0.0000 之後別人沒有追的動力）
const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_matchcolor.js'); const T = G.test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; if (bad < 20) console.log('FAIL', m); } };
const SEED = seedOf(20261129), rnd = rng(SEED);
const digits = v => Math.round(v * 10000);

// 完全命中：不會是 0，落在 0.0011～0.0099，兩個尾數都不是 0
const zeros = new Set();
for (let i = 0; i < 5000; i++) {
  const v = T.fakeScore(0, rnd), n = digits(v);
  ok(n >= 11 && n <= 99 && n % 10 !== 0 && Math.floor(n / 10) !== 0, '完全命中的成績 ' + v.toFixed(4));
  zeros.add(n);
}
ok(zeros.size === 81, '完全命中的尾數 81 種都抽得到（' + zeros.size + '）');

// 一般成績：整數與小數前兩位＝真值（無條件捨去），第 3、4 位是亂數
for (let i = 0; i < 20000; i++) {
  const real = rnd() * 120, v = T.fakeScore(real, rnd), n = digits(v);
  ok(Math.floor(n / 100) === Math.floor(real * 100 + 1e-7), '前兩位小數不變：' + real + ' → ' + v);
  ok(n % 10 !== 0 && Math.floor(n / 10) % 10 !== 0, '第 3、4 位都不是 0：' + v.toFixed(4));
}
// 浮點誤差：剛好兩位小數的真值不能被捨掉一格
for (let k = 0; k <= 3000; k++) ok(Math.floor(digits(T.fakeScore(k / 100, rnd)) / 100) === k, '兩位小數 ' + (k / 100));
// 同一個真值每次的尾數會變（真的是亂數，不是由真值算出來的）
ok(new Set([...Array(200)].map(() => T.fakeScore(1.2345, rnd))).size > 40, '尾數是亂數');
// 準的人還是贏：前兩位小數比較小，成績一定比較小
for (let i = 0; i < 3000; i++) { const a = rnd() * 5, b = a + 0.011 + rnd(); ok(T.fakeScore(a, rnd) < T.fakeScore(b, rnd), '名次順序 ' + a + ' < ' + b); }
// 成績在排行榜允許的範圍內
ok(G.score.min <= 0.0011 && G.score.max >= T.fakeScore(T.diffPercent({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 }), rnd), '成績範圍');
// 畫面結算用的是 fakeScore，不是舊的 fake4
{ const src = require('fs').readFileSync(require('path').resolve(__dirname, '../../js/reaction_matchcolor.js'), 'utf8');
  ok(/var diff = fakeScore\(realDiff\);/.test(src), '結算成績用 fakeScore'); }

console.log(bad ? 'FAILED ' + bad + '（seed ' + SEED + '）' : 'ALL PASS');
process.exitCode = bad ? 1 : 0;
