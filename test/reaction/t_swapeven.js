// 換一張就平（swapeven，企劃 252；V1.65 玩家意見改成算式版）的純函式檢查：
//   分數算式（先乘除後加減）、出題（至少 1 組答案、原本兩排不一樣、除法除得盡、兩位數只放在 ＋ − 旁邊）、難度（牌數 2→3→4、符號逐步增加）、提示、接線
const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_swapeven.js'); const T = G.test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const SEED = seedOf(20261107), rnd = rng(SEED);
const val = (nums, ops) => T.fmt(T.evalRow(nums, ops));

// ── 難度（玩家意見：第 1 關每排 2 張、第 10 關 3 張、第 20 關 4 張）──
ok(T.cardsFor(1) === 2 && T.cardsFor(9) === 2 && T.cardsFor(10) === 3 && T.cardsFor(19) === 3 && T.cardsFor(20) === 4 && T.cardsFor(29) === 4, '牌數：第 1～9 關 2 張、10～19 關 3 張、20～29 關 4 張');
ok(T.cardsFor(30) === 5 && T.cardsFor(40) === 6 && T.cardsFor(99) === T.CARDS_MAX && T.CARDS_MAX === 6, '之後每 10 關多 1 張，最多 ' + T.CARDS_MAX);
for (let l = 2; l <= 100; l++) ok(T.cardsFor(l) >= T.cardsFor(l - 1) && (T.TIME_S[1] >= T.TIME_S[0] ? T.timeMs(l) >= T.timeMs(l - 1) : T.timeMs(l) <= T.timeMs(l - 1)) && T.opsFor(l).length >= T.opsFor(l - 1).length && T.bigPFor(l) >= T.bigPFor(l - 1) && T.bigMaxFor(l) >= T.bigMaxFor(l - 1), '單調 ' + l);
ok(T.timeMs(1) === T.TIME_S[0] * 1000 && T.timeMs(T.RAMP_LEVELS) === T.TIME_S[1] * 1000, '限時 ' + T.TIME_S);
ok(T.opsFor(1).join('') === '+' && T.opsFor(2).join('') === '+' && T.opsFor(3).join('') === '+−' && T.opsFor(6).join('') === '+−×' && T.opsFor(12).join('') === '+−×÷' && T.opsFor(99).join('') === '+−×÷', '符號：第 1 關只有 ＋，第 3 關加 −，第 6 關加 ×，第 12 關加 ÷');
ok(T.bigPFor(1) === 0 && T.bigPFor(T.BIG_FROM - 1) === 0 && T.bigPFor(T.BIG_FROM) > 0 && T.bigPFor(T.RAMP_LEVELS) === T.BIG_P[1] && T.bigPFor(T.BIG_FROM) <= 0.1, '兩位數：第 ' + T.BIG_FROM + ' 關起才偶爾出現（機率 ' + T.bigPFor(T.BIG_FROM) + ' → ' + T.BIG_P[1] + '）');
ok(T.SMALL_MAX === 9 && T.bigMaxFor(1) === T.BIG_MAX[0] && T.bigMaxFor(T.RAMP_LEVELS) === T.BIG_MAX[1], '個位數 1～9；兩位數上限 ' + T.BIG_MAX);
// 總和（答案）提示：前兩關顯示，第三關起隱藏
ok(T.HIDE_SUM_FROM === 3 && !T.hideSumAt(1) && !T.hideSumAt(2) && T.hideSumAt(3) && T.hideSumAt(30), '答案提示：第 1～2 關顯示，第 3 關起隱藏');

// ── 算式 ──
ok(val([3, 4], ['+']) === '7' && val([9, 4], ['−']) === '5' && val([3, 4], ['×']) === '12' && val([8, 2], ['÷']) === '4', '單一符號');
ok(val([2, 3, 4], ['+', '×']) === '14' && val([2, 3, 4], ['×', '+']) === '10', '2＋3×4 ＝ 14、2×3＋4 ＝ 10');
ok(val([10, 6, 2], ['−', '÷']) === '7' && val([10, 2, 3], ['÷', '×']) === '15', '10−6÷2 ＝ 7、10÷2×3 ＝ 15（由左到右）');
ok(val([9, 2, 3], ['−', '−']) === '4' && val([1, 2, 3, 4], ['−', '+', '−']) === '-2', '減法由左到右：9−2−3 ＝ 4、1−2＋3−4 ＝ −2');
ok(T.fmt(T.evalRow([7, 2], ['÷'])) === '7/2' && T.fmt(T.evalRow([20, 4, 2], ['÷', '÷'])) === '5/2' && T.fmt(T.evalRow([1, 3], ['−'])) === '-2', '不是整數就寫分數 7/2（沒有小數）');
ok(T.evalRow([8, 2, 2], ['÷', '÷']).clean === true && T.evalRow([7, 2], ['÷']).clean === false && T.evalRow([8, 2, 3], ['÷', '÷']).clean === false && T.evalRow([2, 3, 4], ['×', '+']).clean === true, 'clean：每個除法都除得盡');
ok(T.evalRow([9, 6], ['÷']).d === 2 && T.evalRow([9, 6], ['÷']).n === 3 && T.same(T.frac(2, 4), T.frac(1, 2)) && T.frac(-1, -2).n === 1 && T.frac(1, -2).n === -1 && T.frac(1, -2).d === 2, '分數約分、分母一定是正的');
ok(T.same(T.evalRow([1, 2, 3], ['÷', '×']), T.evalRow([3, 2], ['÷'])) && T.fmt(T.evalRow([3, 1, 1], ['÷', '+'])) === '4', '3÷1＋1 ＝ 4');
{ const s = T.swapped([1, 2], [3, 4], 0, 1); ok(s.A.join() === '4,2' && s.B.join() === '3,1', '交換上排第 0 張、下排第 1 張'); const A = [1, 2], B = [3, 4]; T.swapped(A, B, 0, 0); ok(A.join() === '1,2' && B.join() === '3,4', 'swapped 不動到原本的陣列'); }
// answers：6＋4＝10 vs 3＋1＝4：換 6 和 3 → 3＋4＝7、6＋1＝7
{ const a = T.answers([6, 4], ['+'], [3, 1], ['+']); ok(a.length === 2 && a.some(x => x.i === 0 && x.j === 0) && a.some(x => x.i === 1 && x.j === 1), '範例：換 6↔3 或 4↔1 都行（每排 2 張只有加法一定是兩組）：' + JSON.stringify(a)); }
// 有乘法的例子：2×5＝10 vs 3＋4＝7：換 2↔3？ 3×5＝15、2＋4＝6 ✗；換 5↔4：2×4＝8、3＋5＝8 ✓
{ const a = T.answers([2, 5], ['×'], [3, 4], ['+']); ok(a.length === 1 && a[0].i === 1 && a[0].j === 1, '不同符號的兩排：換 5↔4 才一樣：' + JSON.stringify(a)); }

// ── randRow：兩位數只放在「只跟 ＋ − 相鄰」的位置 ──
{ let big = 0, bigNearMul = 0, nums = 0;
  for (let i = 0; i < 4000; i++) { const k = 2 + (i % 5), r = T.randRow(k, ['+', '−', '×', '÷'], 0.5, 40, rnd); ok(r.nums.length === k && r.ops.length === k - 1 && r.ops.every(o => '+−×÷'.includes(o)), 'randRow 長度'); r.nums.forEach((v, p) => { nums++; ok(v >= 1 && v <= 40, '數字範圍'); if (v > 9) { big++; const mul = (p > 0 && '×÷'.includes(r.ops[p - 1])) || (p < k - 1 && '×÷'.includes(r.ops[p])); if (mul) bigNearMul++; } }); }
  ok(big > 400 && bigNearMul === 0, '兩位數：出現 ' + big + ' 次（機率 0.5 的設定），在乘除旁邊 ' + bigNearMul + ' 次'); }
{ let big = 0; for (let i = 0; i < 2000; i++) T.randRow(3, ['+'], 0, 40, rnd).nums.forEach(v => { if (v > 9) big++; }); ok(big === 0, '機率 0：全是個位數'); }

// ── 整關 ──
const ST = { n: 0, ansCount: {}, big: 0, cards: 0, ops: {}, k: {}, minusRows: 0, hasOp: {}, swapPos: {} };
for (let i = 0; i < 2400; i++) {
  const lv = 1 + (i % 60), q = T.makeLevel(lv, rnd); ST.n++;
  const k = T.cardsFor(lv);
  ok(q.k === k && q.A.length === k && q.B.length === k && q.oa.length === k - 1 && q.ob.length === k - 1, '第 ' + lv + ' 關：每排 ' + k + ' 張、符號少一個');
  const allowed = T.opsFor(lv); ok(q.oa.concat(q.ob).every(o => allowed.includes(o)), '第 ' + lv + ' 關：只用允許的符號 ' + allowed.join(''));
  q.oa.concat(q.ob).forEach(o => { ST.ops[o] = (ST.ops[o] || 0) + 1; });
  ok(q.A.concat(q.B).every(v => Number.isInteger(v) && v >= 1 && v <= Math.max(T.SMALL_MAX, T.bigMaxFor(lv))), '數字範圍');
  if (T.bigPFor(lv) === 0) ok(q.A.concat(q.B).every(v => v <= T.SMALL_MAX), '第 ' + lv + ' 關：還沒到出現兩位數的關卡');
  [[q.A, q.oa], [q.B, q.ob]].forEach(([nums, ops]) => nums.forEach((v, p) => { ST.cards++; if (v > 9) { ST.big++; ok(!((p > 0 && '×÷'.includes(ops[p - 1])) || (p < nums.length - 1 && '×÷'.includes(ops[p]))), '兩位數不在乘除旁邊'); } }));
  const vA = T.evalRow(q.A, q.oa), vB = T.evalRow(q.B, q.ob);
  ok(vA.clean && vB.clean && vA.d === 1 && vB.d === 1 && vA.n >= 1 && vB.n >= 1 && T.same(vA, q.vA) && T.same(vB, q.vB), '原本兩排都算出正整數、除法除得盡、跟 q.vA／vB 一樣');
  ok(!T.same(vA, vB), '原本兩排不一樣');
  const ans = T.answers(q.A, q.oa, q.B, q.ob); ok(ans.length >= 1 && ans.length <= T.MAX_ANS && JSON.stringify(ans) === JSON.stringify(q.all) && ans[0].i === q.ans.i && ans[0].j === q.ans.j, '第 ' + lv + ' 關：答案 1～' + T.MAX_ANS + ' 組：' + JSON.stringify(ans));
  const s = T.swapped(q.A, q.B, q.ans.i, q.ans.j); ok(T.same(T.evalRow(s.A, q.oa), T.evalRow(s.B, q.ob)), '實際交換後兩排一樣');
  ST.ansCount[q.all.length] = (ST.ansCount[q.all.length] || 0) + 1; ST.k[k] = (ST.k[k] || 0) + 1;
  const key = q.ans.i + ',' + q.ans.j; ST.swapPos[key] = (ST.swapPos[key] || 0) + 1;
  if (lv <= 2) ok(q.oa.concat(q.ob).every(o => o === '+') && q.k === 2, '第 1～2 關：每排 2 張、只有 ＋');
  if (lv === 10) ok(q.k === 3, '第 10 關：每排 3 張'); if (lv === 20) ok(q.k === 4, '第 20 關：每排 4 張');
}
console.log('共 ' + ST.n + ' 題；答案組數 ' + JSON.stringify(ST.ansCount) + '；符號 ' + JSON.stringify(ST.ops) + '；兩位數牌 ' + (100 * ST.big / ST.cards).toFixed(1) + '%；答案牌位置 ' + Object.keys(ST.swapPos).length + ' 種');
ok(Object.keys(ST.ops).length === 4 && ST.big / ST.cards < 0.15 && ST.big > 0, '四種符號都出現；兩位數是少數（' + (100 * ST.big / ST.cards).toFixed(1) + '%）');
ok(Object.keys(ST.swapPos).length >= 12, '答案牌的位置分散');
{ let one = 0, tot = 0; for (let i = 0; i < 600; i++) { const q = T.makeLevel(12 + (i % 40), rnd); tot++; if (q.all.length === 1) one++; } ok(one / tot > 0.5, '高關卡大多是唯一答案：' + (100 * one / tot).toFixed(0) + '%'); }
// 效能
for (const lv of [1, 6, 12, 24, 40, 90]) { const t0 = Date.now(); let worst = 0; for (let i = 0; i < 100; i++) { const t1 = Date.now(); T.makeLevel(lv, rnd); worst = Math.max(worst, Date.now() - t1); } const per = (Date.now() - t0) / 100; console.log('第' + lv + '關 出題平均 ' + per.toFixed(2) + ' 毫秒、最慢 ' + worst); ok(per < 20 && worst < 200, '第 ' + lv + ' 關出題夠快：' + per.toFixed(2) + '／' + worst); }
// 保底題：TRIES 設成 0 就一定走保底（不會當掉、答案對）
{ const q = T.makeLevel(1, () => 0.5); ok(q.A.length >= 1 && q.all.length >= 1, '亂數怪怪的也一定出得出題'); }
// 程式裡的接線
{ const rd = p => require('fs').readFileSync(require('path').resolve(__dirname, p), 'utf8'), src = rd('../../js/reaction_swapeven.js'), css = rd('../../css/games/reaction_swapeven.css').split(/\s+/).join(' '), boot = rd('../../js/boot.js');
  ok(/api\.fail\(\{ delay: 3600/.test(src) && /swapeven-card--ans/.test(src), '失敗停格 3 秒以上、綠框標出正確的牌');
  ok(/\.swapeven-card--ans \{[^}]*var\(--c-ok\)/.test(css) && /\.swapeven-bub--bad \{[^}]*var\(--c-bad/.test(css) && /\.swapeven-op \{[^}]*var\(--c-blue\)/.test(css), '綠框、紅字、符號用 CSS 變數');
  ok(src.includes('swapeven-op') && /\[q\.oa, q\.ob\]\.forEach/.test(src) && /x0 \+ \(idx \+ 1\) \* cw \+ idx \* opW/.test(src), '牌與牌之間畫出運算符號（空隙 opW）');
  ok(src.includes('swapeven-bub--hide') && css.includes('.swapeven-bub--hide { visibility: hidden;') && src.includes('function showSums') && src.indexOf('showSums();') > 0, '隱藏答案：泡泡加 swapeven-bub--hide、交換後 showSums 再顯示');
  ok(src.includes('function fitFont') && src.includes('measureText') && src.includes('FILL_W') && src.includes('fontPx'), '數字字級：用真實字型量字寬、填滿答案卡');
  ok(!/toFixed\(/.test(src), '畫面上不用 toFixed（分數寫成 n/d）');
  ok(boot.indexOf("'js/reaction_swapeven.js'") > 0 && /先乘除、後加減/.test(G.rule) && /\*\*上排點一張、下排點一張，兩張交換\*\*/.test(G.rule), 'boot.js 有載入、玩法說明提到先乘除後加減'); }
ok(T.rating(2) !== T.rating(5) && T.rating(5) !== T.rating(10) && T.rating(10) !== T.rating(20) && T.rating(20) !== T.rating(30), '評語分級');
console.log(bad ? 'FAILED ' + bad + '（seed ' + SEED + '）' : 'ALL PASS');
