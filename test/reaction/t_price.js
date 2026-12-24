const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_price.js'); const T = G.test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; if (bad < 20) console.log('FAIL', m); } };
// 出題用固定種子的亂數（test/reaction/load.js 的 rng）：每次跑的題目都一樣，下面那些統計才不會偶爾因為運氣不好而失敗。
// 想確認「換任何種子都過」：用環境變數 SEED 換種子連跑很多次（PowerShell：$env:SEED = 7; node test/reaction/t_price.js）。
const SEED = seedOf(20261007); const rnd = rng(SEED);
const DIG = { 零: 0, 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 壹: 1, 貳: 2, 參: 3, 肆: 4, 伍: 5, 陸: 6, 柒: 7, 捌: 8, 玖: 9 };
const UNIT = { 十: 10, 百: 100, 千: 1000, 拾: 10, 佰: 100, 仟: 1000 };
function parseChunk(s) { let total = 0, cur = 0; for (const ch of s) { if (ch in DIG) { if (ch !== '零') cur = DIG[ch]; } else if (ch in UNIT) { total += (cur || 1) * UNIT[ch]; cur = 0; } } return total + cur; }
function parse(s) { s = s.replace(/元$/, ''); const i = s.indexOf('萬'); if (i < 0) return parseChunk(s); const hi = parseChunk(s.slice(0, i)), lo = s.slice(i + 1); return hi * 10000 + (lo ? parseChunk(lo) : 0); }
const seen = { true: new Map(), false: new Map() };
for (const formal of [false, true]) for (let n = 1; n <= 99999; n++) {
  const s = T.toChinese(n, formal);
  ok(parse(s) === n, 'roundtrip ' + n + ' ' + s + ' -> ' + parse(s));
  if (seen[formal].has(s)) ok(false, 'dup ' + s); seen[formal].set(s, n);
}
// 抽樣看看
console.log([10, 15, 20, 100, 105, 110, 1000, 1010, 2005, 3800, 9999, 10000, 10005, 10500, 12345, 20300].map(n => n + ':' + T.priceText(n, false) + '/' + T.priceText(n, true)).join('  '));
console.log(T.foldText(8), T.foldText(8.5), T.foldText(6.5), T.foldText(9.5), T.foldText(5));
// 難度：實付差距（分段線性）、優惠種類逐題解鎖
const near = (a, b, e) => Math.abs(a - b) < (e || 1e-9);
T.GAP_ANCHORS.forEach(a => ok(near(T.gapFor(a[0]), a[1]), '第 ' + a[0] + ' 題差距 ' + a[1])); { const g = T.GAP_ANCHORS, last = g[g.length - 1]; ok(near(T.gapFor(last[0] + 15), last[1]) && near(T.gapFor((g[0][0] + g[1][0]) / 2), (g[0][1] + g[1][1]) / 2), '差距分段線性、最後一個錨點之後固定'); }
let monoGap = true; for (let l = 2; l <= 30; l++) if (T.gapFor(l) > T.gapFor(l - 1) + 1e-9) monoGap = false; ok(monoGap, 'gap never grows');
ok(T.kindsFor(1).join() === 'fold' && T.kindsFor(3).indexOf('off') >= 0 && T.kindsFor(5).indexOf('step') >= 0 && T.kindsFor(6).indexOf('thresh') >= 0 && T.kindsFor(7).indexOf('coupon') >= 0 && T.kindsFor(2).length === 1, 'kinds unlock');
// 手算幾個折扣
const C = (orig, steps) => ({ orig, steps, formal: false });
ok(T.payOf(C(3800, [{ k: 'fold', fold: 8 }])).final === 3040, 'fold');
ok(T.payOf(C(3800, [{ k: 'step', every: 1000, minus: 100 }])).final === 3500, 'every 1000 minus 100 (cumulative)');
ok(T.payOf(C(1999, [{ k: 'thresh', min: 2000, amt: 300 }])).final === 1999 && T.payOf(C(2000, [{ k: 'thresh', min: 2000, amt: 300 }])).final === 1700, 'threshold applies once at >= min');
ok(T.payOf(C(5000, [{ k: 'fold', fold: 8 }, { k: 'coupon', amt: 150 }, { k: 'member', fold: 9 }])).final === 3465 && T.payOf(C(5000, [{ k: 'fold', fold: 8 }, { k: 'coupon', amt: 150 }, { k: 'member', fold: 9 }])).trail.join() === '5000,4000,3850,3465', 'multi step trail');
ok(T.payOf(C(1010, [{ k: 'fold', fold: 8.5 }])) === null, 'non-integer step is rejected');
ok(T.discLines(C(3800, [{ k: 'fold', fold: 8 }, { k: 'coupon', amt: 150 }, { k: 'member', fold: 9 }])).join('|') === '打八折|再折價券折一百五十元|會員再享九折優惠', 'discount lines');
ok(T.calcText(C(3800, [{ k: 'fold', fold: 8 }])) === '3800 → 3040 元', 'calc text');
// V1.63.0：逐步說明。沒滿額（門檻看「前面折完」的價錢）要標示出來，而且金額不變
{ const x = T.explain(C(1850, [{ k: 'fold', fold: 6 }, { k: 'step', every: 2000, minus: 400 }, { k: 'coupon', amt: 100 }]));
  ok(x.map(e => e.text).join('|') === '打六折：1850 → 1110|每滿二千元減四百元：1110 沒滿，不折|折價券折一百元：1110 → 1010' && x.map(e => e.unmet).join() === 'false,true,false', '逐步說明：' + x.map(e => e.text).join('|'));
  const y = T.explain(C(5000, [{ k: 'step', every: 2000, minus: 400 }, { k: 'thresh', min: 5000, amt: 800 }, { k: 'member', fold: 9 }]));
  ok(y[0].text === '每滿二千元減四百元：滿 2 次，5000 → 4200' && y[1].unmet && y[1].text === '滿五千元折八百元：4200 沒滿，不折' && y[2].text === '會員再享九折優惠：4200 → 3780', y.map(e => e.text).join('|')); }
for (let i = 0; i < 4000; i++) { const q = T.makeQuestion(1 + i % 30, rnd); q.tags.forEach(tg => T.explain(tg).forEach((e, j) => ok(e.unmet ? tg.trail[j] === tg.trail[j + 1] : tg.trail[j] !== tg.trail[j + 1], '沒滿＝金額不變、有折＝金額變小：' + e.text))); }
// 出題
let cnt = 0, fallback = 0, memberSeen = 0;
const res = {};
for (let lv = 1; lv <= 30; lv++) {
  const P = T.paramsFor(lv); let kinds = {}, gaps = [], steps = [], lowOrigCheaper = 0, N = 300, formalCnt = 0;
  for (let k = 0; k < N; k++) {
    const q = T.makeQuestion(lv, rnd); cnt++;
    if (q.tries < 0) fallback++;
    const [A, B] = q.tags;
    const pa = T.payOf(A), pb = T.payOf(B);
    ok(pa && pb && pa.final === A.final && pb.final === B.final && A.trail.join() === pa.trail.join(), 'payOf matches stored values');
    ok(q.lowIdx === (A.final < B.final ? 0 : 1) && A.final !== B.final, 'lowIdx');
    const gap = Math.abs(A.final - B.final);
    ok(gap === q.gap && gap >= P.gapLow - 1e-9 && gap <= P.gap + 1e-9, 'gap in range lv' + lv + ' gap ' + gap + ' want ' + P.gapLow + '..' + P.gap);
    ok(A.orig !== B.orig, 'original prices differ');
    const keysA = A.steps.filter(s => s.k !== 'member').map(T.stepKey), keysB = B.steps.filter(s => s.k !== 'member').map(T.stepKey);
    ok(!keysA.some(x => keysB.indexOf(x) >= 0), 'no identical discount on both cards');
    const mA = A.steps.filter(s => s.k === 'member'), mB = B.steps.filter(s => s.k === 'member');
    ok(mA.length === mB.length && (mA.length === 0 || T.stepKey(mA[0]) === T.stepKey(mB[0])), 'member decoy is on both cards or neither, and identical');
    if (mA.length) { memberSeen++; ok(lv >= 8, 'member decoy only from level 8'); ok(A.steps[A.steps.length - 1].k === 'member', 'member is last'); }
    // 直覺衝突：原價低的那張折扣比例比較小
    const lowO = A.orig < B.orig ? A : B, highO = lowO === A ? B : A;
    ok(T.rateOf(lowO) < T.rateOf(highO), 'lower original has the smaller discount rate');
    // 便宜的那張是誰是隨機的：統計「原價低的那張比較便宜」的比例
    if (lowO.final < highO.final) lowOrigCheaper++;
    [A, B].forEach(tg => {
      ok(tg.steps.length <= T.maxSteps(lv) + 1, 'step count');
      ok(tg.orig <= 99999 && tg.orig >= 300, 'orig range');
      tg.steps.forEach(s => { kinds[s.k] = 1; ok(s.k === 'member' || T.kindsFor(lv).indexOf(s.k) >= 0, 'kind allowed at level'); });
      const ks = tg.steps.map(s => s.k); ok(new Set(ks).size === ks.length, 'no repeated kind in one card');
      steps.push(tg.steps.filter(s => s.k !== 'member').length); if (tg.formal) formalCnt++;
    });
    gaps.push(gap);
  }
  res[lv] = { kinds: Object.keys(kinds).join(','), avgGap: gaps.reduce((a, b) => a + b, 0) / gaps.length, avgSteps: steps.reduce((a, b) => a + b, 0) / steps.length, lowCheaper: lowOrigCheaper / N, formal: formalCnt / (2 * N) };
}
[1, 3, 5, 8, 10, 15, 20, 25].forEach(l => console.log('lv' + l, 'kinds', res[l].kinds, 'avg gap', res[l].avgGap.toFixed(0), 'avg steps', res[l].avgSteps.toFixed(2), 'lower-original-cheaper', (res[l].lowCheaper * 100).toFixed(0) + '%', 'formal', (res[l].formal * 100).toFixed(0) + '%'));
ok(fallback === 0, 'fallback question never used (' + fallback + ')');
ok(memberSeen > 0, 'member decoy appears');
ok([1, 10, 20, 30].every(l => res[l].avgGap <= T.gapFor(l) + 1e-9 && res[l].avgGap >= T.gapFor(l) * T.GAP_LOW - 1e-9) && res[1].avgGap > res[10].avgGap && res[10].avgGap > res[20].avgGap && res[20].avgGap > res[30].avgGap, 'average gaps follow the schedule');
// V1.71 難度設計：把折扣的百分比直接加起來估價的人（自己寫一份），前面都選對、後面大多被騙（以前第 20 題以後還有六成會選對）
{ const est = c => { let pct = 0, off = 0; c.steps.forEach(s => { if (s.k === 'fold' || s.k === 'member') pct += 1 - s.fold / 10; else if (s.k === 'step') off += Math.floor(c.orig / s.every) * s.minus; else if (s.k === 'thresh') off += c.orig >= s.min ? s.amt : 0; else off += s.amt; }); return c.orig * (1 - pct) - off; };
  const rate = lv => { let k = 0; for (let i = 0; i < 400; i++) { const q = T.makeQuestion(lv, rnd), a = est(q.tags[0]), b = est(q.tags[1]); if ((a < b ? 0 : 1) === q.lowIdx && Math.abs(a - b) > 1e-9) k++; } return k / 400; };
  const r = [1, 3, 8, 12, 20, 25, 30].map(l => [l, rate(l)]); console.log('把折扣加起來的人選對的比例：' + r.map(x => '第 ' + x[0] + ' 題 ' + x[1].toFixed(2)).join('、'));
  ok(r[0][1] > 0.95 && r[2][1] > 0.6 && r[4][1] < 0.65 && r[5][1] < 0.5 && r[6][1] < 0.4, '陷阱越後面越多'); }
// 「便宜的是原價低的那張」的比例：不是剛好 50%——題目是先隨機決定哪張比較便宜、再挑出「原價低的那張折扣比例比較小」的組合，
// 用 6000 題量過：第 1 關約 64%、第 2、3 關約 60%、第 5 關約 56%、第 8 關約 52%、第 10 關起約 50%。
// 只要不是接近 0% 或 100%（那就變成「永遠選原價低的」或「永遠選原價高的」的必勝捷徑）就好，所以界線仍然訂在 0.3～0.7。
// 每關只抽 300 題的話標準差約 0.028，第 1 關的 0.64 離上界 0.7 只有 2 個標準差（大約每 25 次執行會失敗 1 次），
// 所以這個檢查另外每關抽 2000 題（標準差約 0.011，第 1 關離上界 5 個標準差以上）。
const SHORTCUT_N = 2000, lowShare = {};
for (const l of [1, 5, 10, 20]) {
  let lowCheap = 0;
  for (let k = 0; k < SHORTCUT_N; k++) { const [A, B] = T.makeQuestion(l, rnd).tags; const lowO = A.orig < B.orig ? A : B, highO = lowO === A ? B : A; if (lowO.final < highO.final) lowCheap++; }
  lowShare[l] = lowCheap / SHORTCUT_N;
}
ok([1, 5, 10, 20].every(l => lowShare[l] > 0.3 && lowShare[l] < 0.7), 'which card is cheaper is random (neither shortcut works): ' + [1, 5, 10, 20].map(l => 'lv' + l + ' ' + (lowShare[l] * 100).toFixed(1) + '%').join(', ') + ' (seed ' + SEED + ')');
ok(res[1].avgSteps === 1 && res[10].avgSteps > res[3].avgSteps, 'later levels combine more discounts');
// 出題速度
for (const lv of [1, 10, 20, 30]) { const t0 = Date.now(); let worst = 0; for (let i = 0; i < 150; i++) { const t1 = Date.now(); T.makeQuestion(lv, rnd); worst = Math.max(worst, Date.now() - t1); } ok((Date.now() - t0) / 150 < 25 && worst < 400, '第 ' + lv + ' 題出題夠快：平均 ' + ((Date.now() - t0) / 150).toFixed(1) + ' ms、最慢 ' + worst + ' ms'); }
console.log(bad ? 'FAILED ' + bad + '（seed ' + SEED + '）' : 'ALL PASS', cnt);
