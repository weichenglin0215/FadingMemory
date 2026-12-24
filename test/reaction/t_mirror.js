const { game } = require('./load.js');
const G = game('reaction_mirror.js'); const T = G.test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const near = (a, b, e) => Math.abs(a - b) < (e || 1e-9);

// 難度曲線（線性）
const mid = (1 + T.RAMP_LEVELS) / 2;
ok(near(T.hwFor(1), T.HW_START) && near(T.hwFor(T.RAMP_LEVELS), T.HW_END) && near(T.hwFor(mid), (T.HW_START + T.HW_END) / 2) && T.hwFor(99) === T.HW_END, '通道半寬線性變窄 ' + T.HW_START + ' → ' + T.HW_END);
ok(T.bendsFor(1) === 1 && T.bendsFor(T.RAMP_LEVELS) === 5 && T.bendsFor(99) === 5, 'bends 1 -> 5');
ok(near(T.gainFor(1), T.GAIN_START) && near(T.gainFor(T.RAMP_LEVELS), T.GAIN_END) && near(T.gainFor(mid), (T.GAIN_START + T.GAIN_END) / 2, 1e-9), '增益線性 ' + T.GAIN_START + ' → ' + T.GAIN_END);
// 映射：第 1～7 關只有左右反；第 8 關起上下也反
const m1 = T.mapDelta(1, 10, 20); ok(near(m1.x, -10) && near(m1.y, 20), 'level1: x reversed, y normal');
const m7 = T.mapDelta(7, 10, 20); ok(m7.x < 0 && m7.y > 0, 'level7 still y normal');
const m8 = T.mapDelta(8, 10, 20); ok(m8.x < 0 && m8.y < 0, 'level8: both reversed');
const g8 = T.gainFor(8); ok(near(m8.x, -10 * g8, 1e-9) && near(m8.y, -20 * g8, 1e-9), 'gain applied');
ok(!T.flipBoth(7) && T.flipBoth(8), 'flipBoth threshold');
// 距離與轉角
ok(near(T.distSeg(0, 5, 0, 0, 10, 0), 5) && near(T.distSeg(-3, 0, 0, 0, 10, 0), 3) && near(T.distSeg(14, 3, 0, 0, 10, 0), 5), 'distSeg incl. end caps');
const pl = [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 100 }];
ok(near(T.distToPolyline({ x: 50, y: 10 }, pl), 10) && near(T.distToPolyline({ x: 110, y: 50 }, pl), 10) && near(T.distToPolyline({ x: 100, y: 0 }, pl), 0), 'distToPolyline');
ok(near(T.turnDeg({ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 20, y: 0 }), 0) && near(T.turnDeg({ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }), 90), 'turnDeg');
// 通道的形狀（V1.63.0）：6 種曲線
const { rng, seedOf } = require('./load.js'); const SEED = seedOf(20261206), rnd = rng(SEED);
const FW = 468, TYPES = T.SHAPES.map(s => s[0]);
ok(TYPES.join() === 'wave,s,bends,spiral,serpent,clip', '玩家要的 S 型、迴紋針、螺旋都在：' + TYPES);
for (let lv = 1; lv <= TYPES.length; lv++) ok(T.typeFor(lv, rnd) === TYPES[lv - 1], '前幾關照順序出：第 ' + lv + ' 關');
{ let prev = 'wave'; const seen = {}; for (let i = 0; i < 600; i++) { const t = T.typeFor(20, rnd, prev); ok(t !== prev, '不和上一關同形狀'); seen[t] = 1; prev = t; } ok(Object.keys(seen).length === TYPES.length, '之後每一種都會出'); }
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
let minTurnOk = true, maxPts = 0;
for (const FH of [600, 640, 690]) for (const type of TYPES) for (let lv = 1; lv <= 40; lv++) for (let k = 0; k < (FH === 640 ? 6 : 2); k++) {
  const P = T.makePath(lv, FW, FH, rnd, null, type), pts = P.pts, hw = P.hw, id = type + ' 第 ' + lv + ' 關（高 ' + FH + '）';
  maxPts = Math.max(maxPts, pts.length);
  ok(hw <= T.hwFor(lv) + 1e-9 && hw >= T.HW_END, id + ' 半寬 ' + hw);
  ok(pts.every(p => p.x - hw >= 0 && p.x + hw <= FW), id + ' 通道左右在場地內');
  ok(pts.every(p => p.y >= T.MARGIN_Y - 0.5 && p.y <= FH - T.MARGIN_Y + 0.5), id + ' 上下在場地內');
  const acc = [0]; for (let i = 1; i < pts.length; i++) { const d = dist(pts[i - 1], pts[i]); ok(d <= T.SAMPLE_PX + 0.51, id + ' 取樣間距 ' + d.toFixed(2)); acc.push(acc[i - 1] + d); }
  const L = acc[acc.length - 1]; ok(L > (FH - 2 * T.MARGIN_Y) && L * (1 / T.gainFor(lv)) < 3000, id + ' 長度 ' + L.toFixed(0));
  for (let i = 1; i < pts.length - 2; i++) ok(T.turnDeg(pts[i - 1], pts[i], pts[i + 1]) <= 45, id + ' 沒有尖角（相鄰折線段轉 ' + T.turnDeg(pts[i - 1], pts[i], pts[i + 1]).toFixed(0) + '°）');
  const s = pts[0], g = pts[pts.length - 1];
  ok(T.inCorridor(s, pts, hw) && T.inCorridor(g, pts, hw) && dist(s, g) > T.GOAL_R + 40, id + ' 起點終點在通道內、分得開');
  /* 不能抄捷徑：離終點還很遠（沿線距離）的地方，球碰不到終點圈 */
  for (let i = 0; i < pts.length; i += 3) if (L - acc[i] > 4 * hw + 40) ok(dist(pts[i], g) > T.GOAL_R + hw - T.BALL_R, id + ' 不能從別段通道直接碰到終點');
  /* 並排的通道不黏在一起（亂彎和波浪是上下單調的，不用查） */
  if (type === 'spiral' || type === 'clip' || type === 'serpent' || type === 's') {
    let near2 = 1e9;
    for (let i = 0; i < pts.length; i += 2) for (let j = i + 2; j < pts.length; j += 2) if (acc[j] - acc[i] > 4 * hw + 40 && !(type === 'spiral' && (L - acc[j] < 2 * hw || acc[i] < 0))) near2 = Math.min(near2, dist(pts[i], pts[j]));
    ok(near2 >= 2 * hw + 6, id + ' 並排通道中心至少隔 ' + (2 * hw + 6) + '：' + near2.toFixed(1));
  }
}
console.log('折線最多 ' + maxPts + ' 點');
ok(T.shapeHw('clip', 1, FW, 640) <= T.hwFor(1) && T.shapeHw('wave', 1, FW, 640) === T.hwFor(1), '迴紋針另有半寬上限');
// 最窄時手指容許誤差
ok((T.hwFor(99) - T.BALL_R) / T.gainFor(99) > 7.5, '最窄時手指容許誤差還有 ' + ((T.hwFor(99) - T.BALL_R) / T.gainFor(99)).toFixed(1) + 'px');
ok(/S 型/.test(G.rule) && /螺旋/.test(G.rule) && /迴紋針/.test(G.rule) && T.FLIP_BOTH_FROM === 8, '玩法說明');
// V1.68 干擾物：各關種類、位置避開起點終點、石頭旁邊一定過得去
{ ok([1, 5].every(l => T.countFor(T.PEBBLE, l) === 0) && T.countFor(T.PEBBLE, 6) === 1 && T.countFor(T.PEBBLE, 30) === 4 && T.countFor(T.MILL, 14) === 0 && T.countFor(T.MILL, 30) === 3, '干擾物出現的關卡與個數');
  const count = { rock: 0, runner: 0, mill: 0, crosser: 0 };
  for (let k = 0; k < 600; k++) {
    const lv = 1 + (k % 36), P = T.makePath(lv, 472, 640, Math.random), list = T.makeHazards(lv, P, Math.random), s = P.pts[0], g = P.pts[P.pts.length - 1];
    if (lv < T.PEBBLE[0]) ok(list.length === 0, '前幾關沒有干擾物');
    for (const hz of list) { count[hz.type]++; for (let t = 0; t < 8; t += 0.05) ok(!T.hitHazard(s, [hz], t), '不會碰到起點 ' + hz.type + ' lv' + lv); }
    for (const hz of list.filter(h => h.type === 'rock')) {
      let best = -1; for (let j = 0; j < P.pts.length; j++) if (Math.hypot(P.pts[j].x - hz.x, P.pts[j].y - hz.y) < P.hw) { best = j; break; }
      const i = P.pts.reduce((m, p, j) => Math.hypot(p.x - hz.x, p.y - hz.y) < Math.hypot(P.pts[m].x - hz.x, P.pts[m].y - hz.y) ? j : m, 0);
      const c = P.pts[i], d = Math.hypot(hz.x - c.x, hz.y - c.y) || 1, away = { x: c.x - (hz.x - c.x) / d * (P.hw - T.BALL_R), y: c.y - (hz.y - c.y) / d * (P.hw - T.BALL_R) };
      ok(!T.hitHazard(away, [hz], 0), '石頭另一邊過得去 lv' + lv);
    }
  }
  ok(count.rock > 100 && count.runner > 50 && count.mill > 50 && count.crosser > 50, '各種干擾物都有出現 ' + JSON.stringify(count));
}
console.log(bad ? 'FAILED ' + bad : 'ALL PASS');
