// 貓咪走山路：難度曲線、山路生成的連續性與邊界、掉下去的判定、機器人能不能一路走到最難
const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_catroad.js'); const T = G.test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; if (bad < 30) console.log('FAIL', m); } };
const W = 472, SEED = seedOf(20261010), rnd = rng(SEED);
// 難度曲線：線性、到頂後維持
const d0 = T.difficulty(0), dm = T.difficulty(T.T_RAMP / 2), d1 = T.difficulty(T.T_RAMP), d2 = T.difficulty(1000);
ok(Math.abs(d0.speed - T.SPEED[0]) < 1e-9 && Math.abs(d1.speed - T.SPEED[1]) < 1e-9 && Math.abs(d0.hw - T.HW[0]) < 1e-9 && Math.abs(d1.hw - T.HW[1]) < 1e-9, '起點與終點 速度 ' + T.SPEED + '、半寬 ' + T.HW + '（使用者調的參數，測試跟著走）');
ok(Math.abs(dm.speed - (T.SPEED[0] + T.SPEED[1]) / 2) < 1e-6 && Math.abs(dm.hw - (T.HW[0] + T.HW[1]) / 2) < 1e-6 && Math.abs(dm.slope - (T.SLOPE[0] + T.SLOPE[1]) / 2) < 1e-6 && Math.abs(dm.seg - (T.SEG[0] + T.SEG[1]) / 2) < 1e-6, '中點是線性中間值');
ok(d2.speed === d1.speed && d2.hw === d1.hw && d2.slope === d1.slope, '到頂後維持');
for (let t = 0; t < 89; t += 3) { const a = T.difficulty(t), b = T.difficulty(t + 3); ok(b.speed > a.speed && b.hw < a.hw && b.slope > a.slope && b.seg < a.seg && b.wvar > a.wvar, '越來越難 t=' + t); }
// 山路生成：一路從 0 秒走到 150 秒，每一點都合理
const stats = { maxStep: 0, minW: 1e9, maxLat: 0 };
for (let run = 0; run < 12; run++) {
  const road = T.newRoad(W, rnd);
  let s = 0, t = 0;
  while (t < 150) { t += 0.016; s += T.difficulty(t).speed * 0.016; T.extendRoad(road, s + 900, t); }
  for (let i = 0; i < road.pts.length; i++) {
    const p = road.pts[i];
    ok(p.hw >= T.ALLEY_MIN_HW - 1e-6 && p.hw <= T.HW[0] * 1.3 + 1e-6 && (p.k < 0.999 || p.hw >= T.HW[1] * 0.7 - 1e-6), '半寬在合理範圍：' + p.hw);
    ok(p.c - p.hw >= T.EDGE_PAD - 1e-6 && p.c + p.hw <= W - T.EDGE_PAD + 1e-6, '山路不超出畫面 i=' + i + ' c=' + p.c.toFixed(1) + ' hw=' + p.hw.toFixed(1));
    if (i) { const dc = Math.abs(p.c - road.pts[i - 1].c); stats.maxStep = Math.max(stats.maxStep, dc / T.STEP); }
    stats.minW = Math.min(stats.minW, 2 * p.hw);
  }
  // 橫向要追的速度：斜率 × 捲動速度
  stats.maxLat = Math.max(stats.maxLat, stats.maxStep * T.SPEED[1]);
}
ok(stats.maxStep <= T.SLOPE[1] + 1e-6, '中心線斜率不超過上限 ' + stats.maxStep.toFixed(3));
ok(stats.minW >= 2 * T.CAT_R && stats.minW < 2 * T.HW[1] * 0.8, '最窄的地方約 ' + stats.minW.toFixed(1) + ' px（不會窄於貓咪寬度 ' + 2 * T.CAT_R + '）');
// 窄巷（V1.63.0）：長度＝貓咪高度的 150%～500%、寬度縮成 50%～80%、突然進出、之間有喘息、裡面彎度放緩
ok(T.ALLEY_LEN.join() === '1.5,5' && T.ALLEY_RATIO.join() === '0.5,0.8' && T.ALLEY_EDGE <= 24 && T.ALLEY_MIN_HW >= T.CAT_R, '玩家意見的數字');
{ const a = { from: 100, to: 200, ratio: 0.6 };
  ok(T.alleyK(a, 99) === 1 && T.alleyK(a, 100) === 1 && Math.abs(T.alleyK(a, 100 + T.ALLEY_EDGE) - 0.6) < 1e-9 && Math.abs(T.alleyK(a, 150) - 0.6) < 1e-9 && T.alleyK(a, 201) === 1 && T.alleyK(null, 150) === 1, 'alleyK：進出口很短、中間固定');
  let lo = 9, hi = 0, loL = 9e9, hiL = 0; for (let i = 0; i < 3000; i++) { const p = rnd(), x = T.newAlley(0, p, rnd); lo = Math.min(lo, x.ratio); hi = Math.max(hi, x.ratio); loL = Math.min(loL, x.to / T.CAT_H); hiL = Math.max(hiL, x.to / T.CAT_H); }
  ok(lo >= 0.5 && lo < 0.53 && hi <= 0.8 && hi > 0.78 && loL >= 1.5 && loL < 1.6 && hiL <= 5 && hiL > 4.7, '抽出來的範圍 ' + lo.toFixed(2) + '～' + hi.toFixed(2) + '、' + loL.toFixed(2) + '～' + hiL.toFixed(2) + ' 倍貓高');
  ok(T.newAlley(0, 0, () => 0).ratio >= 0.7 - 1e-9 && T.newAlley(0, 0, () => 0.999).to / T.CAT_H <= 3.26, '開場的窄巷比較寬、比較短'); }
for (let run = 0; run < 8; run++) {
  const road = T.newRoad(W, rnd); let s = 0, t = 0; while (t < 120) { t += 0.016; s += T.difficulty(t).speed * 0.016; T.extendRoad(road, s + 600, t); }
  const A = road.alleys; ok(A.length >= 12, '兩分鐘裡有很多個窄巷：' + A.length);
  ok(A[0].from === T.ALLEY_FIRST, '開場一段之後才有第一個窄巷');
  for (let i = 1; i < A.length; i++) ok(A[i].from - A[i - 1].to >= T.ALLEY_GAP[1] * 0.75 - 1e-6, '兩個窄巷之間有喘息的路段：' + (A[i].from - A[i - 1].to).toFixed(0) + ' px');
  for (const a of A) {
    if (a.to + 40 > (road.pts.length - 1) * T.STEP) continue;
    const i0 = Math.ceil((a.from + T.ALLEY_EDGE) / T.STEP), i1 = Math.floor((a.to - T.ALLEY_EDGE) / T.STEP);
    for (let i = i0; i <= i1; i++) { ok(Math.abs(road.pts[i].k - a.ratio) < 1e-9 && road.pts[i].hw >= T.CAT_R, '窄巷裡寬度縮成 ' + a.ratio.toFixed(2)); }
    for (let i = Math.ceil(a.from / T.STEP); i <= Math.floor(a.to / T.STEP); i++) ok(Math.abs(road.pts[i].c - road.pts[i - 1].c) / T.STEP <= T.ALLEY_SLOPE + 0.061, '窄巷裡彎度放緩 ' + (Math.abs(road.pts[i].c - road.pts[i - 1].c) / T.STEP).toFixed(2));
    ok(road.pts[Math.floor(a.from / T.STEP) - 2].k === 1 && road.pts[Math.ceil(a.to / T.STEP) + 2].k === 1, '窄巷前後路寬回到原本');
  }
}
// 一開始的一段筆直寬路
{ const road = T.newRoad(W, rnd); T.extendRoad(road, 800, 0); for (let i = 0; i < 60; i++) ok(Math.abs(road.pts[i].c - W / 2) < 1e-9 && Math.abs(road.pts[i].hw - T.HW[0]) < 1e-9, '前 360px 筆直寬路 i=' + i); }
// roadAt 內插與 fallen 判定
{ const road = { pts: [{ c: 100, hw: 50 }, { c: 160, hw: 30 }], rand: Math.random, W };
  const m = T.roadAt(road, T.STEP / 2); ok(Math.abs(m.c - 130) < 1e-9 && Math.abs(m.hw - 40) < 1e-9, 'roadAt 線性內插');
  ok(!T.fallen(road, 0, 100) && !T.fallen(road, 0, 150) && T.fallen(road, 0, 150.01) && T.fallen(road, 0, 49.9), 'fallen：中心離中心線超過半寬才算掉下去');
  ok(T.roadAt(road, 99999).c === 160 && T.roadAt(road, -5).c === 100, '超出範圍取兩端'); }
// 機器人：橫向速度有限（BOT_V px／秒）、往前看 look px（不能看太遠：最陡的路 0.95 × 40px 就偏掉 38px，超過最窄的半寬），跟著中心線走 150 秒。BOT_V 要夠大（最難時需要 ≈ 323 px／秒）才走得過去
function bot(botV, look, seconds, seed) {
  const r = rng(seed), road = T.newRoad(W, r);
  let s = 0, t = 0, x = W / 2;
  while (t < seconds) {
    const dt = 0.016; t += dt; s += T.difficulty(t).speed * dt; T.extendRoad(road, s + 900, t);
    const want = T.roadAt(road, s + look).c, mv = botV * dt, dx = want - x;
    x += Math.abs(dx) <= mv ? dx : Math.sign(dx) * mv;
    if (T.fallen(road, s, x)) return t;
  }
  return Infinity;
}
let died = 0; for (let k = 0; k < 8; k++) if (bot(650, 8, 150, 100 + k) !== Infinity) died++;
ok(died === 0, '橫向速度 650 px／秒的機器人能撐過 150 秒（最難設定）：死了 ' + died + ' 次');
let slowDied = 0, slowT = 0; for (let k = 0; k < 8; k++) { const r = bot(70, 8, 150, 200 + k); if (r !== Infinity) { slowDied++; slowT += r; } }
ok(slowDied >= 6, '橫向速度只有 70 px／秒的機器人撐不到最後（難度是真的會拉開差距）：死了 ' + slowDied + ' 次，平均 ' + (slowT / Math.max(1, slowDied)).toFixed(1) + ' 秒');
console.log('山路統計：最大斜率 ' + stats.maxStep.toFixed(3) + '、最窄 ' + stats.minW.toFixed(1) + ' px；慢機器人平均死在 ' + (slowT / Math.max(1, slowDied)).toFixed(1) + ' 秒');
console.log(bad ? 'FAILED ' + bad + '（seed ' + SEED + '）' : 'ALL PASS');
