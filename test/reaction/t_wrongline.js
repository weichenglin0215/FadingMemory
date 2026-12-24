// 哪一行算錯：每一行是獨立的算式；題目依階段「加入」新的算法（前三題個位數加減 → … → 混合加減乘除的兩位數）；只有一行算錯、答案唯一
const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_wrongline.js'); const T = G.test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; if (bad < 40) console.log('FAIL', m); } };
const SEED = seedOf(20261016); const rnd = rng(SEED);

ok(T.linesFor(1) === 3 && T.linesFor(T.RAMP_LEVELS) === 6 && T.linesFor(60) === 6, '行數 3 → 6');
for (let l = 2; l <= 60; l++) ok(T.linesFor(l) >= T.linesFor(l - 1), '行數單調 ' + l);

// ── 階段（玩家意見 2026-12：太難了 → 一個階段一個階段加入新算法）──
ok(T.STAGES.length === 8 && T.STAGES[0] === 1 && T.STAGES[1] === 4, '8 個階段，前三題（第 1～3 題）是第一階段：' + T.STAGES);
ok(T.STAGES.every((s, i) => i === 0 || s > T.STAGES[i - 1]), '階段的起點遞增');
for (let l = 1; l <= 3; l++) ok(T.stageFor(l) === 1 && T.kindsFor(l).join() === 'ad1', '前三題只有個位數加減 ' + l + '：' + T.kindsFor(l));
ok(T.stageFor(4) === 2 && T.stageFor(60) === 8, '階段 2 從第 4 題、最後 8');
for (let l = 2; l <= 60; l++) ok(T.stageFor(l) >= T.stageFor(l - 1) && T.stageFor(l) - T.stageFor(l - 1) <= 1, '階段只增不減 ' + l);
// 每個階段「加入」的算法（照玩家的順序），而且不會把前面的拿掉
const WANT = [['ad1'], ['ad2', 'mu1'], ['dv2', 'mu21'], ['ad3'], ['mu2'], ['dv3'], ['mx1'], ['mx2']];
WANT.forEach((add, i) => {
  const lv = T.STAGES[i];
  ok(T.newKindsFor(lv).slice().sort().join() === add.slice().sort().join(), '階段 ' + (i + 1) + ' 加入：' + T.newKindsFor(lv) + ' vs ' + add);
  const all = [].concat(...WANT.slice(0, i + 1));
  ok(T.kindsFor(lv).slice().sort().join() === all.slice().sort().join(), '階段 ' + (i + 1) + ' 已加入的全部算法：' + T.kindsFor(lv));
});
ok(T.KINDS.length === 10 && T.KINDS.every(k => k[2] > 0 && k[3].length > 0), '十種算法都有名稱與檢查秒數');

// ── 時間 ──
for (let l = 1; l <= 60; l++) ok(T.ansMs(l) >= 5500, '平均限時下限 ' + l + '：' + T.ansMs(l));
{ const q = T.makeQuestion(1, rnd); ok(q.ms >= 5500 && q.ms === T.timeMs(1, q.kinds), '第 1 題限時（個位數加減）：' + q.ms);
  // 同一題型下，越難的算法（檢查秒數越長）限時越長；倍率隨關卡縮短
  ok(T.timeMs(5, ['mu2', 'mu2', 'mu2']) > T.timeMs(5, ['ad1', 'ad1', 'ad1']), '算法越難限時越長');
  ok(T.timeMs(1, ['ad2', 'ad2', 'ad2']) <= T.timeMs(T.RAMP_LEVELS, ['ad2', 'ad2', 'ad2']), 'V1.71：同樣的題目，後面的關卡限時不縮短（要算到十位、百位才看得出來）'); }

// ── wrongOf：正整數、位數不變、不等於正解 ──
for (let i = 0; i < 20000; i++) {
  const t = 10 + Math.floor(rnd() * 990), w = T.wrongOf(t, rnd(), rnd);
  ok(Number.isInteger(w) && w > 0 && w !== t && String(w).length === String(t).length, 'wrongOf ' + t + '→' + w);
}
for (let t = 1; t <= 9; t++) for (let k = 0; k < 20; k++) { const w = T.wrongOf(t, rnd(), rnd); ok(Number.isInteger(w) && w > 0 && w !== t, '個位數的結果也寫得出錯的：' + t + '→' + w); }
function tenRate(hard) { let n = 0; for (let i = 0; i < 6000; i++) { const t = 100 + Math.floor(rnd() * 800), w = T.wrongOf(t, hard, rnd); if (Math.abs(w - t) % 10 === 0) n++; } return n / 6000; }
ok(tenRate(1) > 0.9 && tenRate(0) < 0.5, 'V1.71：前期多半錯在個位（看個位就抓到），後期幾乎都是個位對、十位或百位錯：' + tenRate(0).toFixed(2) + ' → ' + tenRate(1).toFixed(2));
// 只看個位數的人：前三題大多抓得到，越後面越抓不到（以前是反過來的：41% → 81%）
{ const unitCheck = lv => { let k = 0; for (let i = 0; i < 1500; i++) { const q = T.makeQuestion(lv, rnd), l = q.lines[q.wrong]; if (l.shown % 10 !== l.truth % 10) k++; } return k / 1500; };
  const a = [2, 8, 15, 23, 30].map(unitCheck); console.log('只看個位數就抓得到的比例，第 2／8／15／23／30 題：' + a.map(x => x.toFixed(2)).join('、'));
  ok(a[0] > 0.7 && a[2] < a[0] - 0.2 && a[3] < 0.2 && a[4] < 0.12, '只看個位數的捷徑越後面越沒用：' + a.map(x => x.toFixed(2))); }
// 難題把錯藏在檢查比較久的行：錯的那一行平均檢查秒數比整題平均高
{ let w = 0, all = 0, n = 0; for (let i = 0; i < 1500; i++) { const q = T.makeQuestion(30, rnd); w += T.LINE_S[q.kinds[q.wrong]]; all += q.kinds.reduce((s, k) => s + T.LINE_S[k], 0) / q.kinds.length; n++; }
  ok(w / n > all / n + 0.3, '難題把錯藏在比較花時間的那一行：' + (w / n).toFixed(2) + ' 秒 vs 平均 ' + (all / n).toFixed(2) + ' 秒'); }

// ── 每一種算法的造法：算式文字與結果對得上、範圍正確、整除、不是負的 ──
// 用算式文字自己再算一次（先乘除、後加減），跟 truth 比對
function evalExpr(expr) {
  const tk = expr.split(' '), nums = [], ops = [];
  tk.forEach((t, i) => { if (i % 2 === 0) nums.push(Number(t)); else ops.push(t); });
  // 先乘除
  const n2 = [nums[0]], o2 = [];
  ops.forEach((op, i) => { if (op === '×') n2[n2.length - 1] *= nums[i + 1]; else if (op === '÷') { ok(n2[n2.length - 1] % nums[i + 1] === 0, '除得盡：' + expr); n2[n2.length - 1] /= nums[i + 1]; } else { o2.push(op); n2.push(nums[i + 1]); } });
  let v = n2[0]; o2.forEach((op, i) => { v = op === '＋' ? v + n2[i + 1] : v - n2[i + 1]; });
  return v;
}
const digits = n => String(n).length;
const RANGE = {
  ad1: e => e.nums.every(n => n >= 1 && n <= 9) && e.ops.length === 1 && '＋−'.includes(e.ops[0]),
  ad2: e => e.nums.every(n => n >= 10 && n <= 99) && e.ops.length === 1 && '＋−'.includes(e.ops[0]),
  mu1: e => e.nums.every(n => n >= 2 && n <= 9) && e.ops[0] === '×',
  dv2: e => e.nums[0] >= 10 && e.nums[0] <= 99 && e.nums[1] >= 2 && e.nums[1] <= 9 && e.ops[0] === '÷',
  mu21: e => e.nums[0] >= 11 && e.nums[0] <= 99 && e.nums[1] >= 2 && e.nums[1] <= 9 && e.ops[0] === '×',
  ad3: e => e.nums.every(n => n >= 100 && n <= 999) && e.ops.length === 1 && '＋−'.includes(e.ops[0]),
  mu2: e => e.nums.every(n => n >= 11 && n <= 99) && e.ops[0] === '×',
  dv3: e => e.nums[0] >= 100 && e.nums[0] <= 999 && e.nums[1] >= 2 && e.nums[1] <= 99 && e.ops[0] === '÷',
  mx1: e => e.nums.length === 3 && e.nums.every(n => n >= 2 && n <= 9) && e.ops.some(o => '×÷'.includes(o)) && e.ops.some(o => '＋−'.includes(o)),
  mx2: e => e.nums.length === 3 && e.ops.some(o => '×÷'.includes(o)) && e.ops.some(o => '＋−'.includes(o)) && e.nums.every(n => n >= 2) && e.nums.filter(n => n >= 10).length >= 2
};
const seenOps = {};
T.KINDS.forEach(k => {
  const kind = k[0];
  for (let i = 0; i < 1500; i++) {
    const l = T.makeLine(kind, rnd), tk = l.expr.split(' '), nums = tk.filter((t, j) => j % 2 === 0).map(Number), ops = tk.filter((t, j) => j % 2 === 1);
    ok(Number.isInteger(l.truth) && l.truth >= 1 && l.truth <= 9999, kind + ' 結果是正整數：' + l.expr + ' ＝ ' + l.truth);
    ok(evalExpr(l.expr) === l.truth, kind + ' 算式與結果對得上：' + l.expr + ' ＝ ' + l.truth + '（重算 ' + evalExpr(l.expr) + '）');
    ok(RANGE[kind]({ nums, ops }), kind + ' 的數字範圍：' + l.expr);
    ops.forEach(o => { seenOps[kind + o] = 1; });
  }
});
// 該有的運算符號都有出現
['ad1＋', 'ad1−', 'ad2＋', 'ad2−', 'mu1×', 'dv2÷', 'mu21×', 'ad3＋', 'ad3−', 'mu2×', 'dv3÷', 'mx1＋', 'mx1−', 'mx1×', 'mx1÷', 'mx2＋', 'mx2−', 'mx2×', 'mx2÷'].forEach(k => ok(seenOps[k], '會出現的符號：' + k));
// 混合算式：先乘除、後加減（例如 3 ＋ 4 × 2 要算成 11，不是 14）
{ let pre = 0; for (let i = 0; i < 3000; i++) { const l = T.makeLine('mx1', rnd), tk = l.expr.split(' '); if (tk[1] === '＋' && tk[3] === '×') { pre++; ok(l.truth === Number(tk[0]) + Number(tk[2]) * Number(tk[4]), '先乘後加：' + l.expr); } if (tk[1] === '×' && tk[3] === '−') ok(l.truth === Number(tk[0]) * Number(tk[2]) - Number(tk[4]), '先乘再減：' + l.expr); }
  ok(pre > 50, '有「加在前、乘在後」的題目：' + pre); }
// 三位數除法：有除以個位數、也有除以兩位數
{ let one = 0, two = 0; for (let i = 0; i < 1500; i++) { const l = T.makeLine('dv3', rnd), d = Number(l.expr.split(' ')[2]); if (d < 10) one++; else two++; } ok(one > 400 && two > 400, '三位數除以個位數 ' + one + '、除以兩位數 ' + two); }
// 兩位數混合：兩位數乘法的兩個因數不會都是兩位數（太難）、有乘有除
{ for (let i = 0; i < 1500; i++) { const l = T.makeLine('mx2', rnd), tk = l.expr.split(' '); const ix = tk.findIndex(t => t === '×'); if (ix > 0) ok(!(Number(tk[ix - 1]) >= 10 && Number(tk[ix + 1]) >= 10), '混合兩位數的乘法只有一邊是兩位數：' + l.expr); } }

// ── 整題：每一行都獨立、只有一行寫錯、其他行對；題目包含剛加入的算法 ──
const kindCount = {};
for (let i = 0; i < 6000; i++) {
  const lv = 1 + (i % 60), q = T.makeQuestion(lv, rnd), allowed = T.kindsFor(lv), fresh = T.newKindsFor(lv);
  ok(q.lines.length === T.linesFor(lv) && q.kinds.length === q.lines.length, '行數 ' + lv + '：' + q.lines.length);
  ok(q.stage === T.stageFor(lv), '階段');
  ok(q.kinds.every(k => allowed.indexOf(k) >= 0), '只用已經加入的算法 lv' + lv + '：' + q.kinds);
  ok(q.kinds.some(k => fresh.indexOf(k) >= 0), '每一題至少有一行用剛加入的算法 lv' + lv + '：' + q.kinds + ' vs ' + fresh);
  let wrongCount = 0;
  q.lines.forEach((l, k) => {
    ok(evalExpr(l.expr) === l.truth, '行的正解正確：' + l.expr);
    if (l.shown !== l.truth) { wrongCount++; ok(k === q.wrong, '寫錯的就是 wrong 那一行'); }
    ok(l.ok === (l.shown === l.truth), 'ok 旗標');
    ok(l.shown > 0 && l.shown <= 99999 && Number.isInteger(l.shown), '數字範圍');
    ok(l.text === l.expr + ' ＝ ' + l.shown && l.right === l.expr + ' ＝ ' + l.truth, '文字');
    kindCount[l.kind] = (kindCount[l.kind] || 0) + 1;
  });
  ok(wrongCount === 1 && !q.lines[q.wrong].ok, '只有一行算錯：' + wrongCount);
  ok(new Set(q.lines.map(l => l.expr)).size >= q.lines.length - 1, '同一題裡算式幾乎不重複');
  ok(q.ms === T.timeMs(lv, q.kinds) && q.ms >= 5500, '限時 lv' + lv + '：' + q.ms);
}
ok(Object.keys(kindCount).length === 10, '十種算法都會出現：' + JSON.stringify(kindCount));
// 剛加入的算法比舊的更常出現（權重 NEW_W）：階段 4 起，三位數加減（剛加入）的比例比單一個舊算法高
{ let cnt = {}, tot = 0; for (let i = 0; i < 3000; i++) { const q = T.makeQuestion(T.STAGES[3], rnd); q.kinds.forEach(k => { cnt[k] = (cnt[k] || 0) + 1; tot++; }); }
  ok(cnt.ad3 / tot > 2 * (cnt.ad1 / tot), '剛加入的算法機率比較高：' + JSON.stringify(cnt)); }
// 前三題一定是個位數加減
for (let i = 0; i < 600; i++) { const q = T.makeQuestion(1 + (i % 3), rnd); ok(q.kinds.every(k => k === 'ad1') && q.lines.every(l => l.truth <= 18), '前三題都是個位數加減：' + q.lines.map(l => l.expr)); }
// 每一行的位置都會被選為「算錯」
const pos = new Set(); for (let i = 0; i < 2000; i++) pos.add(T.makeQuestion(40, rnd).wrong); ok(pos.size === 6, '各行都可能算錯：' + [...pos]);
ok(T.rating(2) !== T.rating(6) && T.rating(6) !== T.rating(15) && T.rating(15) !== T.rating(30) && T.rating(30) !== T.rating(45), '評語分級');
// 玩法說明與接線
{ const src = require('fs').readFileSync(require('path').resolve(__dirname, '../../js/reaction_wrongline.js'), 'utf8');
  ok(/個位數加減/.test(G.rule) && /先乘除、後加減/.test(G.rule) && !/買東西|付錢|找零/.test(G.rule), '玩法說明');
  ok(src.indexOf('api.timer(q.ms') > 0 && src.indexOf('UI.fit(') > 0, '限時用每題算出來的秒數、算式太長會縮字'); }
console.log(bad ? 'FAILED ' + bad + '（seed ' + SEED + '）' : 'ALL PASS');
