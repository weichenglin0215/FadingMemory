const { game } = require('./load.js');
const G = game('reaction_bread.js'); const T = G.test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
// 門檻
ok(T.thrFor(1) === T.THR[0] && Math.abs(T.thrFor(2) - (T.THR[0] + (T.THR[1] - T.THR[0]) / (T.RAMP_LEVELS - 1))) < 1e-9 && T.thrFor(T.RAMP_LEVELS) === T.THR[1] && T.thrFor(T.RAMP_LEVELS + 20) === T.THR[1], 'thr');
// 面積
ok(Math.abs(T.polyArea([[0, 0], [360, 0], [360, 140], [0, 140]]) - 50400) < 1e-9, 'rect area');
// V1.63.0（玩家意見）：很多種麵包形狀、一定左右不對稱、越後面左右差越多
ok(T.SHAPES.length >= 11 && ['方塊', '三角形', '梯形', '菱形', '葫蘆型', '啞鈴型', '自由曲線型', '雲朵型', '波浪型', '橫向 S 型', '香蕉型'].every(n => T.SHAPES.some(s => s[1] === n)), '玩家點名的 11 種形狀都有');
ok(T.CENTER[0] < T.THR[0] * 0.9 && T.CENTER[1] > T.CENTER[0] * 3, '第 1 關切正中央還過得去，到頂時左右差很多');
for (let lv = 2; lv <= 40; lv++) ok(T.centerFor(lv) >= T.centerFor(lv - 1), '越後面左右差越多');
const typeSeen = {}, sideSeen = {};
// 每一種形狀、低中高三種難度：偏重參數一定找得到（不會退回保險的梯形），左右差距就是指定的值
for (const [type, name] of T.SHAPES) for (const d of [T.CENTER[0] * 0.9, 20, T.CENTER[1] * 1.1]) {
  let fail = 0;
  for (let i = 0; i < 120; i++) {
    const side = i % 2 ? 1 : -1, want = side * (d / 100) / (2 - d / 100);
    const f = T.shapeMaker(type, Math.random), k = T.solveK(f, want);
    if (k === null) { fail++; continue; }
    const pts = T.toPoints(f(k));
    ok(Math.abs(T.centerDiff(pts) - d) < 0.02 && Math.sign(T.lopsided(pts)) === side, name + ' 左右差 ' + d + ' → ' + T.centerDiff(pts).toFixed(3));
    ok(pts.every(p => p[0] >= -1e-9 && p[0] <= T.W + 1e-9 && p[1] >= -1e-9 && p[1] <= T.HB + 1e-9), name + ' 在範圍內');
    ok(Math.min(...pts.map(p => p[0])) === 0 && Math.max(...pts.map(p => p[0])) === T.W, name + ' 佔滿整個寬度（正中央＝寬度一半）');
    const ys = pts.map(p => p[1]); ok(Math.max(...ys) - Math.min(...ys) >= T.HB * 0.4, name + ' 不會扁到看不清楚：高 ' + (Math.max(...ys) - Math.min(...ys)).toFixed(1));
  }
  ok(fail < 60, name + ' 左右差 ' + d + ' 做不出來的比例太高：' + fail + '/120');
}
let prevType = null;
for (let lv = 1; lv <= 45; lv++) for (let k = 0; k < 60; k++) {
  const B = T.makeBread(lv, Math.random, prevType); const total = T.polyArea(B.pts);
  typeSeen[B.type] = 1; sideSeen[B.side] = 1;
  if (lv <= T.SHAPES.length) ok(B.type === T.SHAPES[lv - 1][0] && B.name === T.SHAPES[lv - 1][1], '第 ' + lv + ' 關依序出新形狀：' + B.type);
  else ok(B.type !== prevType || B.type === 'trap', '不會連續同一種');
  prevType = B.type;
  const d = T.centerDiff(B.pts); ok(d >= T.centerFor(lv) * (1 - T.CENTER_JIT) - 0.02 && d <= T.centerFor(lv) * (1 + T.CENTER_JIT) + 0.02, '第 ' + lv + ' 關切正中央差 ' + d.toFixed(3) + '（目標 ' + T.centerFor(lv).toFixed(3) + '）');
  ok(Math.abs(T.weighCut(B.pts, T.W / 2, 400).diff - d) < 0.1, '秤出來的差距一致');
  if (lv >= 4) ok(d > T.thrFor(lv), '第 ' + lv + ' 關起切正中央一定不過關');
  ok(B.pts.every(p => p[0] >= -1e-9 && p[0] <= T.W + 1e-9 && p[1] >= -1e-9 && p[1] <= T.HB + 1e-9), 'inside bbox');
  // 對半切點：左右面積相等
  const bx = T.balanceX(B.pts); const aL = T.areaLeft(B.pts, bx);
  ok(Math.abs(aL - total / 2) < 1e-6 * total, 'balance');
  // 左右面積相加＝總面積（任意切點）
  const c = Math.random() * T.W; const L = T.clipV(B.pts, c, true), Rr = T.clipV(B.pts, c, false);
  const a = (L.length >= 3 ? T.polyArea(L) : 0) + (Rr.length >= 3 ? T.polyArea(Rr) : 0);
  ok(Math.abs(a - total) < 1e-6 * total, 'areas sum');
  ok(Math.abs(T.balanceX(B.pts) - T.W / 2) > T.W * 0.008, '剛好對半的位置不在正中央');
}
ok(Object.keys(typeSeen).length === T.SHAPES.length && sideSeen[1] && sideSeen[-1], '每種形狀都出現、左重右重都有');
// 不同形狀「正中央切」的差距
{
  for (const lv of [1, 5, 9, 30]) {
    const B = T.makeBread(lv); const bx = T.balanceX(B.pts);
    const w = T.weighCut(B.pts, T.W / 2, 400), w2 = T.weighCut(B.pts, bx, 400);
    console.log('lv' + lv, B.type, 'centre cut diff', w.diff.toFixed(2) + '%', ' balance x %', (bx / T.W * 100).toFixed(2), ' balance cut diff', w2.diff.toFixed(2) + '%', w2.wL, w2.wR);
  }
}
// 1% 標準對應的切點誤差（長方形、各形狀）
{
  const R = { pts: [[0, 0], [360, 0], [360, 140], [0, 140]] };
  let lo = 180, hi = 360; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (T.weighCut(R.pts, m, 400).diff < 1) lo = m; else hi = m; }
  console.log('rect: 1% diff at knife offset', (lo - 180).toFixed(3), 'px of 360 =', ((lo - 180) / 360 * 100).toFixed(3) + '% width');
}
// weighCut 的差距用顯示值（0.1 g）
{ const w = T.weighCut([[0, 0], [360, 0], [360, 140], [0, 140]], 180, 333.3); ok(w.wL === 166.7 || w.wL === 166.6, 'round to 0.1: ' + w.wL + ',' + w.wR); }
// 天平傾斜：一樣重不傾斜、重的那邊往下（右邊重為正）、差距越大越斜、不超過上限
{ ok(T.tiltFor(200, 200) === 0, '一樣重：水平');
  ok(T.tiltFor(190, 210) > 0 && T.tiltFor(210, 190) === -T.tiltFor(190, 210), '右邊重往右沉、左右對稱');
  ok(T.tiltFor(199.9, 200) >= T.TILT_DEG[0], '差一點點也看得出哪邊重');
  ok(T.tiltFor(198, 200) < T.tiltFor(180, 200) && T.tiltFor(180, 200) < T.tiltFor(150, 200), '差距越大越斜');
  ok(Math.abs(T.tiltFor(10, 400) - T.TILT_DEG[1]) < 1e-9, '差很多：最大角度'); }
// V1.25：「切下去」按下去之後按鈕立刻變成不能按，一直到下一塊麵包（drawBread）才恢復（用原始碼檢查接線）
{ const src = require('fs').readFileSync(require('path').resolve(__dirname, '../../js/reaction_bread.js'), 'utf8');
  const cutBody = src.slice(src.indexOf('function cut()'), src.indexOf('function verdict('));
  const verdictBody = src.slice(src.indexOf('function verdict('), src.indexOf('G.debug'));
  const drawBody = src.slice(src.indexOf('function drawBread()'), src.indexOf('function moveKnife('));
  ok(cutBody.indexOf('btnCut.disabled = true') > 0 && cutBody.indexOf('btnCut.disabled = true') < cutBody.indexOf('my.tween'), '切下去：一開始（動畫之前）就停用「切下去」按鈕');
  ok(cutBody.indexOf('btnCut.disabled = false') < 0 && verdictBody.indexOf('btnCut.disabled = false') < 0, '算重量、判定的過程中不會恢復按鈕');
  ok(drawBody.indexOf('btnCut.disabled = false') > 0, '進入下一塊麵包（drawBread）才恢復按鈕'); }
console.log(bad ? 'FAILED ' + bad : 'ALL PASS');
