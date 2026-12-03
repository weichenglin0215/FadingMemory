const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_curves.js'); const T = G.test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; if (bad < 25) console.log('FAIL', m); } };
// 出題用固定種子的亂數（test/reaction/load.js 的 rng）：每次跑的繩子都一樣，下面那些比例統計才不會偶爾因為運氣不好而失敗。
// 想確認「換任何種子都過」：用環境變數 SEED 換種子連跑很多次（PowerShell：$env:SEED = 7; node test/reaction/t_curves.js；這支測試要跑約 1 分鐘）。
// 難度常數（DIFF、LEN、K、CLIMB、TRAP、WIDTH…）是可以手調的，所以這裡盡量讀 T 裡的值，不寫死數字。
const SEED = seedOf(20261203); const rnd = rng(SEED);
const TOP = T.RAMP_LEVELS;
ok(TOP === 30 && T.diffFor(1) === T.DIFF[0] && Math.abs(T.diffFor(TOP) - T.DIFF[1]) < 1e-9 && T.diffFor(50) === T.diffFor(TOP), 'diff schedule');
for (let l = 2; l <= 60; l++) ok(T.diffFor(l) <= T.diffFor(l - 1) && T.lenFor(l) >= T.lenFor(l - 1), '長度差越來越小、繩子越來越長 ' + l);
ok(T.lenFor(1) === T.LEN[0] && Math.abs(T.lenFor(TOP) - T.LEN[1]) < 1e-9 && T.lenFor(90) === T.lenFor(TOP) && T.LEN[1] >= T.LEN[0] * 1.2, '短繩長度 ' + T.LEN + '：越難越長');
ok(T.kBase(1) === T.K[0] && T.kBase(TOP) === T.K[1] && T.kBase(60) === T.K[1] && T.climbFor(1) === T.CLIMB[0] && Math.abs(T.climbFor(TOP) - T.CLIMB[1]) < 1e-9, '轉彎次數與往回繞程度的難度曲線');
// 遊戲裡實際的場地是 500×553
const H = 553, W = 500, HALF = W / 4 - T.SIDE_PAD; let N = 0, nullCount = 0;
const spanOf = (r, half) => { const xs = r.pts.map(p => p.x); return (Math.max.apply(null, xs) - Math.min.apply(null, xs)) / (2 * half); };
const stats = {};
for (let lv = 1; lv <= 30; lv++) {
  let worst = 0, trap = 0, cnt = 0, relaxed = 0, width = [], climb = [], turns = [], lenErr = 0, avgShort = 0, ms = 0;
  for (let k = 0; k < 30; k++) {
    const t0 = Date.now(); const L = T.makeLevel(lv, H, rnd, W); ms += Date.now() - t0; N++;
    if (!L) { nullCount++; continue; }
    cnt++; if (L.tries >= T.RELAX_TRIES) relaxed++;
    const lenL = L.L.pts[L.L.pts.length - 1].s, lenR = L.R.pts[L.R.pts.length - 1].s;
    ok(Math.abs(lenL - L.L.len) < 1e-9 && Math.abs(lenR - L.R.len) < 1e-9, 'stored length equals arc length');
    const shortLen = Math.min(lenL, lenR), longLen = Math.max(lenL, lenR);
    ok((L.shortSide === 'L') === (lenL < lenR), 'short side correct');
    const ratio = longLen / shortLen - 1, want = T.diffFor(lv) / 100;
    worst = Math.max(worst, Math.abs(ratio - want));
    ok(Math.abs(ratio - want) < 1e-6, 'diff exact lv' + lv + ' got ' + ratio + ' want ' + want);
    lenErr = Math.max(lenErr, Math.abs(shortLen / L.want - 1)); avgShort += shortLen;
    // 各在自己的半邊，起點終點固定在上下中間，曲線佔滿半邊的寬度、不交疊
    ok(L.L.pts.every(p => p.x > T.SIDE_PAD - 1e-6 && p.x < W / 2 - T.SIDE_PAD + 1e-6) && L.R.pts.every(p => p.x > W / 2 + T.SIDE_PAD - 1e-6 && p.x < W - T.SIDE_PAD + 1e-6), 'each rope stays in its own half');
    [L.L, L.R].forEach(r => {
      const a = r.pts[0], b = r.pts[r.pts.length - 1];
      ok(Math.abs(a.x - r.cx) < 1e-9 && Math.abs(a.y - L.y0) < 1e-9 && Math.abs(b.x - r.cx) < 1e-9 && Math.abs(b.y - L.y1) < 1e-9, 'start top-middle, end bottom-middle');
      ok(r.pts.every((p, i) => i === 0 || p.s > r.pts[i - 1].s), 'arc length strictly increases');
      ok(T.validRope(r.pts, { x0: r.cx - HALF - 1e-6, x1: r.cx + HALF + 1e-6, y0: L.y0, y1: L.y1 }), 'no overlap / self-crossing');
      const st = T.turnStats(r.pts);
      ok(st.turns === r.k && Math.abs(st.climb - r.climb) < 1e-9, '記下的轉彎次數、往上比例跟畫出來的一樣');
      const w = spanOf(r, HALF); width.push(w); climb.push(r.climb); turns.push(r.k);
      ok(w > 0.72, '曲線要佔滿半邊寬度：lv' + lv + ' ' + w.toFixed(2));
      ok(r.climb > 0.05, '每條路都有往回往上繞的部分：lv' + lv + ' ' + r.climb.toFixed(2));
      ok(Math.abs(r.k - T.kBase(lv)) <= T.K_TOL + 2, '轉彎次數在這一關的範圍附近：lv' + lv + ' ' + r.k + ' / ' + T.kBase(lv));
    });
    ok(L.speed >= 230 && shortLen / L.speed <= 5 + 1e-9, 'speed keeps travel time bounded');
    const S = L.shortSide === 'L' ? L.L : L.R, Lg = L.shortSide === 'L' ? L.R : L.L; if (S.k > Lg.k) trap++;
  }
  const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
  stats[lv] = { worst, trap: trap / cnt, relaxed, width: avg(width), climb: avg(climb), turns: avg(turns), lenErr, short: avgShort / cnt, ms: ms / cnt };
}
[1, 2, 5, 8, 12, 20, 30].forEach(l => console.log('lv' + l, 'diff', T.diffFor(l).toFixed(1) + '%', 'turns', stats[l].turns.toFixed(1) + '/' + T.kBase(l), 'short len', stats[l].short.toFixed(0), 'max len err', (stats[l].lenErr * 100).toFixed(1) + '%', 'width', (stats[l].width * 100).toFixed(0) + '%', 'upward', (stats[l].climb * 100).toFixed(0) + '%', 'short-has-more-turns', (stats[l].trap * 100).toFixed(0) + '%', 'relaxed', stats[l].relaxed, 'avg', stats[l].ms.toFixed(0) + 'ms'));
const all = Object.values(stats), mean = f => all.reduce((x, y) => x + f(y), 0) / all.length;
ok(nullCount === 0, 'makeLevel never fails (' + nullCount + ')');
ok(mean(v => v.width) > 0.88 && all.every(v => v.width > 0.85), '平均佔寬超過半邊可用寬度的 88%：' + (mean(v => v.width) * 100).toFixed(1) + '% (seed ' + SEED + ')');
ok(mean(v => v.climb) > 0.15, '往上繞的部分平均超過 15%：' + (mean(v => v.climb) * 100).toFixed(1) + '%');
ok(mean(v => v.relaxed) < 1, '很少需要放寬條件：每關平均 ' + mean(v => v.relaxed).toFixed(2) + ' 次');
ok(all.every(v => v.lenErr < 0.12), '短繩實際長度跟目標的誤差 < 12%');
ok(stats[30].short > stats[1].short * 1.2 && stats[30].turns > stats[1].turns + 1, '越難的關卡繩子越長、彎越多：' + stats[1].short.toFixed(0) + ' → ' + stats[30].short.toFixed(0));
// 視覺陷阱（短的那條轉彎比較多）：越後面越常見。單一關卡 30 局的統計太晃，取前後各五關平均
{ const avgTrap = ls => ls.reduce((x, l) => x + stats[l].trap, 0) / ls.length, early = avgTrap([1, 2, 3, 4, 5]), late = avgTrap([26, 27, 28, 29, 30]);
  ok(late > early + 0.15, 'short-rope-has-more-turns trap grows (' + early.toFixed(2) + ' → ' + late.toFixed(2) + ', seed ' + SEED + ')'); }
// 換一種場地尺寸（較窄較高）也出得了題、一樣佔滿
{ let w = 0, n = 0; for (const lv of [1, 10, 20, 30]) for (let k = 0; k < 10; k++) { const L = T.makeLevel(lv, 600, rnd, 468); ok(!!L, '468×600 出得了題 lv' + lv); if (!L) continue; [L.L, L.R].forEach(r => { w += spanOf(r, 468 / 4 - T.SIDE_PAD); n++; }); }
  ok(w / n > 0.86, '468×600 平均佔寬 ' + (100 * w / n).toFixed(0) + '%'); }
// 同一個種子一定出同一題；不同種子出不同題
{ const sig = s => { const L = T.makeLevel(7, H, rng(s), W); return [L.shortSide, L.L.len, L.R.len, L.L.pts.length, L.L.pts[40].x].join(); };
  ok(sig(11) === sig(11) && sig(11) !== sig(12), '隨機種子可重現'); }
// walkGrid（第一步：在格點上走路）：相鄰、不重複、斜線不交叉、不折返超過 90 度、左右兩欄都走到、走到最下列、長度在範圍內
{ let made = 0, up = 0; const runs = 300;
  for (let i = 0; i < runs; i++) {
    const C = 3 + (i % 2), R = 6 + (i % 4), cw = 190 / (C - 1), ch = 440 / (R - 1), g = { C, R, cw, ch, pad: 30, min: 900 + (i % 5) * 120, max: 0 }; g.max = g.min * 1.08;
    const p = T.walkGrid(g, rnd); if (!p) continue; made++;
    const mid = (C - 1) / 2, seen = new Set(), diag = new Set(); let len = Math.hypot((p[0][0] - mid) * cw, g.pad), good = p[0][1] === 0 && p[p.length - 1][1] === R - 1;
    p.forEach((q, j) => {
      good = good && q[0] >= 0 && q[0] < C && q[1] >= 0 && q[1] < R && !seen.has(q.join()); seen.add(q.join());
      if (!j) return;
      const dx = q[0] - p[j - 1][0], dy = q[1] - p[j - 1][1]; len += Math.hypot(dx * cw, dy * ch);
      good = good && Math.abs(dx) <= 1 && Math.abs(dy) <= 1;
      if (dx && dy) { const key = Math.min(q[0], p[j - 1][0]) + ',' + Math.min(q[1], p[j - 1][1]); good = good && !diag.has(key); diag.add(key); }
      if (j > 1) good = good && dx * (p[j - 1][0] - p[j - 2][0]) + dy * (p[j - 1][1] - p[j - 2][1]) >= 0;
    });
    len += Math.hypot((p[p.length - 1][0] - mid) * cw, g.pad);
    ok(good && len >= g.min - 1e-6 && len <= g.max + 1e-6 && p.some(q => q[0] === 0) && p.some(q => q[0] === C - 1), '格點路合格 ' + JSON.stringify(p));
    if (p.some((q, j) => j && q[1] < p[j - 1][1])) up++;
  }
  ok(made / runs > 0.5 && up / made > 0.6, '走得出路的比例 ' + (made / runs).toFixed(2) + '、其中會往回走的比例 ' + (up / made).toFixed(2)); }
// makeShape（控制點）：在範圍內、左右兩側都拉滿、做得出來的比例夠高；buildPath＋solveAlpha 能把長度調到剛好
{ const dims = { halfW: HALF, h: 481 }; let made = 0, solved = 0; const runs = 200;
  for (let i = 0; i < runs; i++) {
    const want = 1000 + (i % 8) * 90, sh = T.makeShape(rnd, dims, want); if (!sh) continue; made++;
    ok(sh.length >= 30 && sh.every(p => p.v >= 0 && p.v <= 1 && Math.abs(p.u) <= 1 + 1e-9), '控制點在範圍內、夠密：' + sh.length);
    ok(sh.some(p => p.u > 0.93) && sh.some(p => p.u < -0.93), '左右兩側都拉到邊緣');
    const al = T.solveAlpha(sh, 0, dims.halfW, 0, dims.h, want);
    if (al != null) { solved++; ok(al >= T.WIDTH[0] - 1e-9 && al <= T.WIDTH[1] + 1e-9 && Math.abs(T.pathLen(T.buildPath(sh, al, 0, dims.halfW, 0, dims.h)) - want) < 1e-5, 'solveAlpha 命中目標長度'); }
  }
  ok(made / runs > 0.7 && solved / made > 0.35, '做得出形狀 ' + (made / runs).toFixed(2) + '、長度調得到 ' + (solved / made).toFixed(2)); }
// turnStats（量大彎次數、往上比例）：手算的例子
{ const mk = (pts) => { let s = 0; return pts.map((p, i) => { if (i) s += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); return { x: p[0], y: p[1], s }; }); };
  const arc = (cx, cy, r, a0, a1) => Array.from({ length: 61 }, (_, i) => { const t = (a0 + (a1 - a0) * i / 60) * Math.PI / 180; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; });
  const down = T.turnStats(mk(Array.from({ length: 101 }, (_, i) => [100, 10 + 3 * i])));
  ok(down.turns === 0 && down.climb === 0, '直直往下：沒有彎、沒有往上');
  const upl = T.turnStats(mk(Array.from({ length: 101 }, (_, i) => [100, 310 - 3 * i])));
  ok(upl.turns === 0 && upl.climb === 1, '直直往上：全部都算往上');
  const u = T.turnStats(mk(arc(100, 100, 50, 180, 0)));
  ok(u.turns === 1 && u.climb > 0.3 && u.climb < 0.6, 'U 形：一個大彎，大約一半在往上 ' + JSON.stringify(u));
  const sh = T.turnStats(mk(arc(100, 100, 50, 180, 360).concat(arc(200, 100, 50, 180, 0).slice(1))));
  ok(sh.turns === 2, 'S 形：兩個大彎 ' + JSON.stringify(sh)); }
// validRope：會交叉／貼太近的路徑要被擋下來
{ const mk = (pts) => { let s = 0; return pts.map((p, i) => { if (i) s += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); return { x: p[0], y: p[1], s }; }); };
  const line = (a, b, n) => { const out = []; for (let i = 0; i <= n; i++) out.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]); return out; };
  const cross = mk(line([50, 50], [150, 50], 34).concat(line([150, 50], [150, 250], 66).slice(1)).concat(line([150, 250], [100, 250], 17).slice(1)).concat(line([100, 250], [100, 20], 77).slice(1)));
  ok(!T.validRope(cross, { x0: 0, x1: 300, y0: 0, y1: 400 }), 'a self-crossing path is rejected');
  const near = mk(line([50, 50], [50, 250], 67).concat(line([50, 250], [60, 250], 3).slice(1)).concat(line([60, 250], [60, 50], 67).slice(1)));
  ok(!T.validRope(near, { x0: 0, x1: 300, y0: 0, y1: 400 }), 'two strands closer than CLEAR_PX are rejected');
  const fine = mk(line([50, 50], [50, 250], 67).concat(line([50, 250], [120, 250], 24).slice(1)).concat(line([120, 250], [120, 50], 67).slice(1)));
  ok(T.validRope(fine, { x0: 0, x1: 300, y0: 0, y1: 400 }), 'well separated strands are fine');
  ok(!T.validRope(fine, { x0: 60, x1: 300, y0: 0, y1: 400 }), 'leaving the box is rejected'); }
// 球的位置
{ const L = T.makeLevel(5, H, rnd, W); const pts = L.L.pts; const mid = pts[pts.length >> 1]; const q = T.pointAt(pts, mid.s); ok(Math.abs(q.x - mid.x) < 1e-6 && Math.abs(q.y - mid.y) < 1e-6, 'pointAt'); ok(T.pointAt(pts, -1) === pts[0] && T.pointAt(pts, 1e9) === pts[pts.length - 1], 'pointAt ends'); }
// 虛線的紅/白段長度，左右明顯不同
// V1.43.0：左右兩條虛線的紅白間距要接近、段數（長度 ÷ 週期）幾乎一樣，沒辦法靠數段數猜哪條短
for (let k = 0; k < 400; k++) {
  const lenS = 600 + rnd() * 900, ratio = 1 + (0.03 + rnd() * 0.27), shortIsL = rnd() < 0.5, lenL = shortIsL ? lenS : lenS * ratio, lenR = shortIsL ? lenS * ratio : lenS;
  const d = T.dashFor(rnd, lenL, lenR), pL = d.L[0] + d.L[1], pR = d.R[0] + d.R[1], nL = lenL / pL, nR = lenR / pR;
  ok(Math.abs(nL / nR - 1) <= 0.075, '兩條的虛線段數只差幾 %：' + (nL / nR).toFixed(3));
  ok(Math.abs(pL / pR - 1) <= 0.4, '兩條的紅白週期接近：' + (pL / pR).toFixed(3));
  ok(d.L[0] >= 2 && d.L[1] >= 2 && d.R[0] >= 2 && d.R[1] >= 2, '紅段、白段都看得見');
}
{ let longMore = 0, shortMore = 0; for (let k = 0; k < 400; k++) { const d = T.dashFor(rnd, 1000, 1100), nS = 1000 / (d.L[0] + d.L[1]), nLg = 1100 / (d.R[0] + d.R[1]); if (nLg > nS) longMore++; else shortMore++; } ok(longMore > 40 && shortMore > 40, '段數有時長的多、有時短的多（誤導）：' + longMore + '/' + shortMore); }
// 揭曉的鏡頭：剩下那一段路很短才放大；框跟場地同寬高比、不超出場地、一定框得住那一段路
{
  const FW = 472, FH = 560;
  const straight = (x0, y0, x1, y1, n) => Array.from({ length: n + 1 }, (_, i) => ({ x: x0 + (x1 - x0) * i / n, y: y0 + (y1 - y0) * i / n, s: 100 * i / n }));
  ok(T.zoomCamera(straight(100, 100, 360, 520, 20), FW, FH) === null, 'a long remaining stretch → no zoom');
  let zoomed = 0, still = 0;
  for (let k = 0; k < 600; k++) {
    const cx = 60 + rnd() * 350, cy = 60 + rnd() * 440, len = 2 + rnd() * 400, ang = rnd() * Math.PI * 2;
    const pts = straight(cx, cy, cx + len * Math.cos(ang), cy + len * Math.sin(ang), 8);
    if (pts.some(p => p.x < 0 || p.x > FW || p.y < 0 || p.y > FH)) continue;        // 真正的路線一定在場地裡面
    const c = T.zoomCamera(pts, FW, FH);
    if (!c) { still++; continue; }
    zoomed++;
    const b = c.box;
    ok(c.zoom >= T.ZOOM_MIN - 1e-9 && c.zoom <= T.ZOOM_MAX + 1e-9, 'zoom in range ' + c.zoom);
    ok(Math.abs(b.vw / b.vh - FW / FH) < 1e-9 && Math.abs(b.vw - FW / c.zoom) < 1e-9, 'camera box keeps the field aspect ratio');
    ok(b.vx >= -1e-9 && b.vy >= -1e-9 && b.vx + b.vw <= FW + 1e-9 && b.vy + b.vh <= FH + 1e-9, 'camera box stays inside the field');
    // 框得住整段路（放大到最大倍率 ZOOM_MAX 時，外框可能比框大的情況才不要求——但 ZOOM_MAX 的前提是外框加邊後還放得進去）
    pts.forEach(p => ok(p.x >= b.vx - 1e-6 && p.x <= b.vx + b.vw + 1e-6 && p.y >= b.vy - 1e-6 && p.y <= b.vy + b.vh + 1e-6, 'camera frames every point of the remaining stretch'));
  }
  ok(zoomed > 50 && still > 20, 'both cases happen: zoomed ' + zoomed + ', not zoomed ' + still);
  // 要不要放大：剩下的路很短才放大。差距大的前幾關（長度差 30%、27%、24%）大多不放大；差 3% 的關卡一定放大
  ok(T.needZoom(20) && T.needZoom(T.ZOOM_REST_MAX) && !T.needZoom(T.ZOOM_REST_MAX + 1) && !T.needZoom(250), 'zoom only when the remaining stretch is short');
  for (const lv of [1, 2, 3, 4, 5, 8, 14, 25, 30, 40]) {
    let zoomN = 0, runs = 40;
    for (let k = 0; k < runs; k++) {
      const L = T.makeLevel(lv, 560, rnd, 472), shortLen = Math.min(L.L.len, L.R.len), rest = Math.max(L.L.len, L.R.len) - shortLen;
      if (T.needZoom(rest)) zoomN++;
    }
    // 標準是「剩下的路很短（≤ ZOOM_REST_MAX px）」才放大：差距大的前幾關幾乎不放大（路線偏短、剩下的路剛好很短的時候才會）
    if (lv <= 2) ok(zoomN <= runs * 0.35, 'level ' + lv + ' (big length difference): the camera rarely zooms (' + zoomN + '/' + runs + ')');
    if (lv >= T.RAMP_LEVELS) ok(zoomN === runs, 'level ' + lv + ' (' + T.DIFF[1] + '% difference): the camera always zooms (' + zoomN + '/' + runs + ')');
  }
  // restPoints：第一個點是球停住的位置（弧長 s0），後面是 s > s0 的所有點，最後一個是終點
  const pp = straight(0, 0, 100, 0, 10), rp = T.restPoints(pp, 35);
  ok(Math.abs(rp[0].x - 35) < 1e-9 && rp[0].s === 35 && rp.length === 1 + pp.filter(p => p.s > 35).length && rp[rp.length - 1] === pp[pp.length - 1], 'restPoints starts at the frozen ball and ends at the end point');
}
console.log('levels generated', N, bad ? 'FAILED ' + bad + '（seed ' + SEED + '）' : 'ALL PASS');
