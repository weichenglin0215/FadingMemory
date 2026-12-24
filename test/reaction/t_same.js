// 相同嗎？（same）的純函式檢查：圖案數量、種類解鎖、交換位置／換掉一個、每 10 題 5 題相同、時間
const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_same.js'); const T = G.test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const rnd = rng(seedOf(20261223));

// 圖案數量
ok(T.countFor(1) === 1 && T.countFor(2) === 2 && T.countFor(99) === T.COUNT_FROM.length, '第 1 題 1 個、第 2 題起 2 個、最多 ' + T.COUNT_FROM.length);
for (let q = 2; q <= 60; q++) ok(T.countFor(q) >= T.countFor(q - 1), '數量只增不減 ' + q);
// 時間：同樣數量時越後面越短
ok(T.showSec(2) > T.showSec(1) && T.askSec(30) < T.askSec(28) + 1e-9 && T.blankSec(30) > T.blankSec(1), '時間');
// 種類
ok(T.kindsFor(1).join() === 'fruit' && !T.kindsFor(T.FACE_FROM - 1).includes('face') && T.kindsFor(T.FACE_FROM).includes('face'), '種類解鎖');
ok(T.oneKindP(1) === 0 && T.oneKindP(30) > T.oneKindP(T.MIX_FROM), '整組同類的機率越後面越高');
// 圖案清單不重複，且都在 emoji 圖集裡
{ const all = [].concat(...Object.values(T.GROUPS)); ok(new Set(all).size === all.length, '圖案不重複');
  const src = require('fs').readFileSync(require('path').resolve(__dirname, '../../js/emoji_png.js'), 'utf8');
  all.forEach(c => ok(src.includes("'" + c + "'"), '圖集裡有 ' + c)); }
// 每 10 題 5 題相同
for (let k = 0; k < 200; k++) { const f = T.sameFlags(rnd); ok(f.length === 10 && f.filter(Boolean).length === 5, 'sameFlags 5/5'); }
const seen = {};
for (let q = 1; q <= 60; q++) for (let k = 0; k < 100; k++) for (const same of [true, false]) {
  const Q = T.makeQuestion(q, same, rnd), n = T.countFor(q);
  seen[Q.kind] = 1;
  ok(Q.same === same && Q.A.length === n && Q.B.length === n, '數量 q' + q);
  ok(new Set(Q.A).size === n && new Set(Q.B).size === n, '同一組裡圖案不重複 q' + q);
  ok((Q.A.join() === Q.B.join()) === same, '相同／不相同要跟內容一致 q' + q);
  if (q < T.MIX_FROM) ok(Q.A.concat(Q.B).every(c => T.groupOf(c) === 'fruit'), '前期只有水果');
  if (Q.kind !== T.MIX) ok(Q.A.concat(Q.B).every(c => T.groupOf(c) === Q.kind), '整組同一類 ' + Q.kind);
  if (!same) {
    const d = Q.A.filter((c, i) => Q.B[i] !== c).length;
    if (Q.diff === 'swap') ok(d === 2 && Q.A.slice().sort().join() === Q.B.slice().sort().join(), '交換位置：內容一樣、兩格不同');
    else { ok(d === 1, '換掉一個'); const i = Q.A.findIndex((c, j) => Q.B[j] !== c); ok(T.groupOf(Q.A[i]) === T.groupOf(Q.B[i]), '換上同一類的'); }
    if (q >= 2 && q <= T.SWAP_ONLY_UNTIL) ok(Q.diff === 'swap', '前期的不相同一律是交換位置 q' + q);
  }
}
ok(seen[T.MIX] && seen.vehicle && seen.face && seen.person && seen.animal, '各種類都有出現 ' + Object.keys(seen));
for (let n = 1; n <= 6; n++) ok(T.layout(n).rows.reduce((a, b) => a + b, 0) === n, '排法放得下 ' + n);
console.log(bad ? 'FAILED ' + bad : 'ALL PASS');
