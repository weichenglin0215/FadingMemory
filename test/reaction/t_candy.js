const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_candy.js'); const T = G.test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; if (bad < 20) console.log('FAIL', m); } };
const SEED = seedOf(20261011), rnd = rng(SEED);
const p1 = T.paramsFor(1), p20 = T.paramsFor(20), p10 = T.paramsFor(10.5);
console.log(JSON.stringify(p1), JSON.stringify(p10), JSON.stringify(p20));
// V1.73：糖果改成金魚（使用者指定的主題）。花色代號與名稱不重複；同一題不會出現同一組（長得像）的兩種
{
  ok(T.ITEMS.length >= 10 && new Set(T.ITEMS.map(x => x.id)).size === T.ITEMS.length && new Set(T.ITEMS.map(x => x.name)).size === T.ITEMS.length, '圖案清單 ' + T.ITEMS.length + ' 種，不重複');
  ok(T.ITEMS.every(x => /^#[0-9a-f]{6}$/.test(x.look.c)), '每種金魚都有顏色');
  ok(new Set(T.ITEMS.map(x => x.g)).size >= T.K_END, '不同的組至少有 K_END 組');
  const seen = new Set(); let sameGroup = 0;
  for (let i = 0; i < 3000; i++) { const ks = T.pickKinds(T.K_END, rnd); ok(ks.length === T.K_END, '抽到 K 種'); if (new Set(ks.map(k => T.ITEMS[k].g)).size !== ks.length) sameGroup++; ks.forEach(k => seen.add(k)); }
  ok(sameGroup === 0, '同一題沒有兩種長得像的'); ok(seen.size === T.ITEMS.length, '每一種都抽得到（每題看起來不一樣）：' + seen.size);
}
// 圖案總數：第 1 題 N_START 個，之後每題多 N_STEP 個（比原本平緩），最多 N_END（使用者會調這幾個數字，測試跟著參數走）
ok(p1.n === T.N_START, 'level 1 has exactly N_START = ' + T.N_START + ' items');
for (let lv = 1; lv <= 40; lv++) {
  const want = Math.min(T.N_END, T.N_START + T.N_STEP * (lv - 1));
  ok(T.paramsFor(lv).n === want && T.countFor(lv) === want, 'n at level ' + lv + ' = ' + T.paramsFor(lv).n + '（應為 ' + want + '）');
  if (lv > 1) ok(T.paramsFor(lv).n >= T.paramsFor(lv - 1).n, 'candy count never decreases');
}
ok(T.N_STEP >= 1 && T.N_STEP < 3.16, 'the curve is gentler than the old 10 → 70 over 20 levels (+3.16 per level)');
// 選項間隔：第 1 題差 GAP_START，之後每 GAP_EVERY 題少 1，最小 GAP_MIN（使用者會調這幾個數字，測試跟著參數走）
for (const l of [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 30, 99]) { const want = Math.max(T.GAP_MIN, T.GAP_START - Math.floor((l - 1) / T.GAP_EVERY)); ok(T.gapFor(l) === want && T.paramsFor(l).gap === want, 'gap at level ' + l + ' = ' + T.gapFor(l)); }
for (let lv = 2; lv <= 40; lv++) ok(T.gapFor(lv) <= T.gapFor(lv - 1), 'gap only gets smaller');
{ const at = 1 + (T.GAP_START - T.GAP_MIN) * T.GAP_EVERY; ok(T.gapFor(at) === T.GAP_MIN && (at === 1 || T.gapFor(at - 1) > T.GAP_MIN), 'the gap reaches GAP_MIN exactly at level ' + at); }
// 其他參數仍然是線性、到頂後維持
const pTop = T.paramsFor(T.RAMP_LEVELS);
ok(T.paramsFor(100).k === pTop.k && T.paramsFor(100).showMs === pTop.showMs && T.paramsFor(100).lead === pTop.lead, 'clamps after RAMP_LEVELS');
ok(p1.k === T.K_START && pTop.k === T.K_END && p1.showMs === T.SHOW_START && pTop.showMs === T.SHOW_END, '種類與閃現時間：第 1 題 → 第 RAMP_LEVELS 題');
ok(Math.abs(T.paramsFor(1 + (T.RAMP_LEVELS - 1) / 2).showMs - (T.SHOW_START + T.SHOW_END) / 2) <= 1, 'show time midpoint is the mean (linear)');
ok(p1.lead === T.LEAD_START && pTop.lead === T.LEAD_END, 'lead ' + T.LEAD_START + ' → ' + T.LEAD_END);
ok(T.OPTION_COUNT === 6, 'six answer buttons');
for (let lv = 1; lv <= 40; lv++) for (let k = 0; k < 300; k++) {
  const q = T.makeQuestion(lv, rnd); const p = T.paramsFor(lv);
  const total = q.kinds.reduce((s, c) => s + q.counts[c], 0);
  ok(total === p.n, 'total ' + total + ' vs ' + p.n);
  ok(q.kinds.length === p.k && new Set(q.kinds).size === p.k, 'kinds');
  ok(q.counts[q.target] === q.answer && q.kinds.indexOf(q.target) >= 0, 'answer');
  ok(q.kinds.every(c => q.counts[c] >= 1), 'each>=1');
  // 要數的圖案是數量最多的，而且領先第二名至少 lead 個（沒有並列）
  const second = Math.max.apply(null, q.kinds.filter(c => c !== q.target).map(c => q.counts[c]));
  ok(q.answer - second >= p.lead, 'target leads by at least ' + p.lead + ' (answer ' + q.answer + ' second ' + second + ' lv' + lv + ')');
  // 六個選項：由小到大、彼此不同、連續的一排數字（相鄰差 gap）、全部 ≥ 1、包含正確答案
  ok(q.options.length === 6 && new Set(q.options).size === 6 && q.options.indexOf(q.answer) >= 0, 'options ' + q.options + ' ans ' + q.answer);
  ok(q.options.every(o => o >= 1), 'positive');
  for (let i = 1; i < q.options.length; i++) ok(q.options[i] - q.options[i - 1] === p.gap, 'consecutive options differ by exactly ' + p.gap + ': ' + q.options);
  ok(q.gap === p.gap, 'question carries the gap');
}
// 正確答案在六格裡的位置要「各格都有機會」（不能永遠是第一格或最後一格）；答案很小時下界會限制，所以用較大的答案測
{
  const seen = {};
  for (let k = 0; k < 4000; k++) { const o = T.makeOptions(40, 2, rnd); seen[o.pos] = (seen[o.pos] || 0) + 1; ok(o.options[o.pos] === 40, 'pos points at the answer'); }
  ok(Object.keys(seen).length === 6 && Object.values(seen).every(c => c > 400), 'the answer lands in every one of the 6 slots about equally: ' + JSON.stringify(seen));
  // 答案很小：數字不能小於 1（例如答案 3、間隔 4 → 只能排在 3,7,11… 或 …）
  for (let c = 1; c <= 12; c++) for (const g of [1, 2, 3, 4]) for (let k = 0; k < 50; k++) {
    const o = T.makeOptions(c, g, rnd);
    ok(o.options.length === 6 && o.options[0] >= 1 && o.options[o.pos] === c, 'small answer ' + c + ' gap ' + g + ' → ' + o.options);
  }
  // 例子：第 10 題起間隔 1，答案 15 → 例如 13 14 15 16 17 18
  const ex = T.makeOptions(15, 1, rnd); ok(ex.options.join(' ') === [10, 11, 12, 13, 14, 15].map(v => v + ex.options[0] - 10).join(' '), 'a consecutive run: ' + ex.options);
}
// 擺放：最大顆數在（保守的）托盤內放得下；每顆都露出 ≥ MIN_VIS；位置在托盤內
const W = 468, Hh = 442; let fails = 0, minVis = 1, meanVis = 0, runs = 0, oob = 0;   /* 實際遊戲的糖果盤是 468×442 */
for (let t = 0; t < 60; t++) {
  const n = T.N_END; const lay = T.scatter(n, W, Hh);
  if (!lay) { fails++; continue; }
  runs++; const f = T.visibleFractions(lay); minVis = Math.min(minVis, Math.min.apply(null, f)); meanVis += f.reduce((a, b) => a + b, 0) / f.length;
  lay.forEach(c => { if (c.x < T.R || c.x > W - T.R || c.y < T.R || c.y > Hh - T.R) oob++; });
  ok(lay.length === n, 'candy count');
}
console.log('N=' + T.N_END + ' in 468x442: placed ' + runs + '/60, min visible ' + minVis.toFixed(2) + ', mean visible ' + (meanVis / runs).toFixed(2));
ok(fails === 0, 'every layout of the maximum count fits (' + fails + ' failed)');
ok(minVis >= T.MIN_VIS - 1e-9, 'every candy shows at least ' + T.MIN_VIS * 100 + '% (min ' + minVis + ')');
ok(oob === 0, 'candies stay inside the tray');
// visibleFractions 的正確性：蓋住一半的糖果 → 約 50%；完全蓋住 → 0；沒蓋住 → 1
const A = { x: 100, y: 100, rot: 0 };
ok(T.visibleFractions([A])[0] === 1, 'a lone candy is fully visible');
ok(T.visibleFractions([A, { x: 100, y: 100, rot: 0 }])[0] === 0, 'an identical candy on top hides it completely');
const half = T.visibleFractions([A, { x: 100 + T.R, y: 100, rot: 0 }])[0]; ok(half > 0.4 && half < 0.8, 'a partly covered item: ' + half.toFixed(2));
ok(T.visibleFractions([A, { x: 100 + 6 * T.R, y: 100, rot: 0 }])[0] === 1, 'far away candy does not cover');
ok(T.inItem(100, 100, 100, 100) && !T.inItem(100 + 1.1 * T.R, 100, 100, 100) && T.inItem(100 + 0.9 * T.R, 100 + 0.2 * T.R, 100, 100), 'inItem shape');
// V1.63.0：揭曉時一個一個圈起來數
ok(T.countStep(1) === T.COUNT_STEP_MAX && T.countStep(500) === T.COUNT_STEP_MIN && T.countStep(14) === 200, '個數越多圈得越快');
ok(T.FAIL_HOLD_MS === 2000, '答錯時紅圈停 2 秒');
for (let t = 0; t < 40; t++) {
  const q = T.makeQuestion(1 + t % 30, rnd), pos = T.scatter(q.n, W, Hh, rnd); if (!pos) continue;
  const list = []; q.kinds.forEach(c => { for (let i = 0; i < q.counts[c]; i++) list.push(c); });
  const lay = list.sort(() => rnd() - 0.5).map((c, i) => ({ x: pos[i].x, y: pos[i].y, rot: 0, kind: c }));
  const order = T.countOrder(lay, q.target);
  ok(order.length === q.answer && new Set(order).size === q.answer && order.every(i => lay[i].kind === q.target), '剛好把要數的圖案各數一次');
  for (let i = 1; i < order.length; i++) { const a = lay[order[i - 1]], b = lay[order[i]]; ok(b.y - a.y > -T.RING_BAND - 1e-9 && (b.x >= a.x || b.y > a.y - T.RING_BAND), '由上到下、同一排由左到右'); }
  for (const i of order) { const s = T.labelSpot(lay, i); ok(T.inItem(s.x, s.y, lay[i].x, lay[i].y) && lay.slice(i + 1).every(d => !T.inItem(s.x, s.y, d.x, d.y)), '編號寫在圖案露出來的地方'); }
}
{ const rd = f => require('fs').readFileSync(require('path').resolve(__dirname, f), 'utf8'), css = rd('../../css/games/reaction_candy.css').split(/\s+/).join(' ');
  ok(/\.candy-ring \{[^}]*stroke: var\(--c-green\)[^}]*stroke-width: 8/.test(css) && /\.candy-ring--bad \{[^}]*stroke: var\(--c-red\)/.test(css), '圈圈綠色、加粗 2 倍，失敗變紅');
  ok(/圈起來數/.test(G.rule) && new RegExp('第 ' + (1 + (T.GAP_START - T.GAP_MIN) * T.GAP_EVERY) + ' 題起只差').test(G.rule), '玩法說明'); }
// V1.73：金魚慢慢游動。整段游動過程中：不會游出水池、每一條都露出 SWIM_MIN_VIS 以上、真的有在動、速度隨關卡線性增加
{ let slow = 0, still = 0, runs2 = 0, far = 0;
  ok(T.swimSpeed(1) === T.SWIM_SPEED[0] && T.swimSpeed(T.RAMP_LEVELS) === T.SWIM_SPEED[1] && T.swimSpeed(99) === T.SWIM_SPEED[1], '游動速度線性、到頂後維持');
  for (let t = 0; t < 45; t++) {
    const lv = 1 + (t * 2) % 40, p = T.paramsFor(lv), pos = T.scatter(p.n, W, Hh, rnd); if (!pos) continue;
    const plan = T.swimPlan(pos, W, Hh, T.swimSpeed(lv), p.showMs / 1000, t % 2 ? 1 : -1); runs2++;
    if (plan.speed === 0) still++; else if (plan.speed < T.swimSpeed(lv) - 1e-9) slow++;
    plan.frames.forEach((fr, i) => { ok(fr.length === p.n && fr.every(q => q.x > T.R * 0.85 && q.x < W - T.R * 0.85 && q.y > T.R * 0.85 && q.y < Hh - T.R * 0.85), '不會游出水池'); if (i % 10 === 0) ok(Math.min.apply(null, T.visibleFractions(fr)) >= T.SWIM_MIN_VIS - 0.12, '游動途中每一條都看得到'); });
    const a = plan.frames[0], b = plan.frames[plan.frames.length - 1]; far += Math.max.apply(null, a.map((q, i) => Math.hypot(b[i].x - q.x, b[i].y - q.y)));
  }
  console.log('游動：' + runs2 + ' 題，放慢 ' + slow + ' 題、完全不游 ' + still + ' 題；游最遠的那條平均 ' + (far / runs2).toFixed(0) + ' px');
  ok(still === 0, '沒有任何一題完全不動'); }
console.log(bad ? 'FAILED ' + bad + '（seed ' + SEED + '）' : 'ALL PASS');
