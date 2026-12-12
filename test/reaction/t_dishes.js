// 洗盤子（dishes，企劃 386 依使用者修改：洗乾淨自動換盤；V1.65 盤子形狀多變、位置隨意、污漬七彩、每塊要刷的遍數不同）的純函式檢查：
//   難度線性、盤子的產生（形狀、污漬不重疊、在盤子裡、七彩、遍數）、擺放位置、刷的算法、洗乾淨的判定、接線
const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_dishes.js'); const T = G.test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const SEED = seedOf(20261213), rnd = rng(SEED);
const near = (a, b, e) => Math.abs(a - b) <= (e == null ? 1e-9 : e);

// ── 難度（線性，依洗了幾個盤子）──
ok(T.spotsFor(0) === T.SPOTS[0] && T.spotsFor(T.RAMP_LEVELS) === T.SPOTS[1] && T.spotsFor(999) === T.SPOTS[1], '污漬數 ' + T.SPOTS);
ok(near(T.spotRFor(0), T.SPOT_R[0]) && near(T.spotRFor(T.RAMP_LEVELS), T.SPOT_R[1]), '污漬半徑 ' + T.SPOT_R);
ok(T.needFor(0) === T.NEED[0] && T.needFor(T.RAMP_LEVELS) === T.NEED[1], '要刷的距離 ' + T.NEED);
ok(near(T.visFor(0), T.VIS[0]) && near(T.visFor(T.RAMP_LEVELS), T.VIS[1]), '污漬濃度 ' + T.VIS);
ok(T.patsFor(0) === T.PATS[0] && T.patsFor(T.RAMP_LEVELS) === T.PATS[1], '花紋數 ' + T.PATS);
ok(T.simFor(0) === 0 && T.simFor(T.RAMP_LEVELS) === T.SIM_MAX && T.simFor(999) === T.SIM_MAX, '花紋顏色級數 0 → ' + T.SIM_MAX);
for (let n = 1; n <= T.RAMP_LEVELS + 2; n++) ok(T.spotsFor(n) >= T.spotsFor(n - 1) && T.spotRFor(n) <= T.spotRFor(n - 1) && T.needFor(n) >= T.needFor(n - 1) && T.visFor(n) <= T.visFor(n - 1) && T.patsFor(n) >= T.patsFor(n - 1) && T.simFor(n) >= T.simFor(n - 1), '單調 ' + n);
{ const d = []; for (let n = 1; n <= T.RAMP_LEVELS; n++) d.push(T.needFor(n) - T.needFor(n - 1)); ok(Math.max(...d) - Math.min(...d) <= 1, '要刷的距離線性增加：每個盤子 +' + Math.min(...d) + '～+' + Math.max(...d)); }
{ const lv = []; for (let n = 0; n <= T.RAMP_LEVELS; n++) lv.push(T.simFor(n)); ok(new Set(lv).size === T.SIM_MAX + 1, '四個級數都出現過：' + lv.join('')); }

// ── 盤子的形狀（超橢圓輪廓）──
{ ok(T.SHAPE_KINDS.length === 4 && ['circle', 'ellipse', 'square', 'rect'].every(k => T.SHAPES[k]), '四種形狀：圓、橢圓、正方、長方');
  ok(T.SHAPES.square.a === T.SHAPES.square.b && T.SHAPES.rect.a > T.SHAPES.rect.b * 1.3 && T.SHAPES.ellipse.a > T.SHAPES.ellipse.b * 1.3 && T.SHAPES.circle.a === T.SHAPES.circle.b, '正方形、圓是等邊；長方形、橢圓明顯是長的');
  ok(T.SHAPES.circle.n === 2 && T.SHAPES.ellipse.n === 2 && T.SHAPES.square.n > 2 && T.SHAPES.rect.n > 2, '圓與橢圓 n＝2，方形 n > 2');
  const pts = T.outlinePts({ a: 100, b: 100, n: 2, rot: 0 }, 120, 0); ok(pts.length === 120 && pts.every(q => Math.abs(Math.hypot(q.x, q.y) - 100) < 0.1), 'n＝2 且 a＝b 是正圓');
  const sq = T.outlinePts({ a: 100, b: 100, n: 6, rot: 0 }, 120, 0); ok(sq.every(q => Math.hypot(q.x, q.y) >= 99.9 && Math.hypot(q.x, q.y) <= 100 * Math.pow(2, 1 / 2 - 1 / 6) + 0.2), 'n＝6 是圓角的正方形（對角最遠約 ' + (100 * Math.pow(2, 1 / 2 - 1 / 6)).toFixed(0) + '）');
  const rot = T.outlinePts({ a: 100, b: 50, n: 2, rot: 90 }, 120, 0); ok(Math.max(...rot.map(q => Math.abs(q.x))) < 51 && Math.max(...rot.map(q => Math.abs(q.y))) > 99, '轉 90 度：長邊變成垂直');
  const ins = T.outlinePts({ a: 100, b: 60, n: 2, rot: 0 }, 120, 20); ok(Math.max(...ins.map(q => Math.abs(q.x))) < 80.1 && Math.max(...ins.map(q => Math.abs(q.y))) < 40.1, '往內縮：a、b 各減 inset'); }

// ── 產生盤子：全部難度掃一遍 ──
const ST = { n: 0, minGap: 1e9, edge: 1e9, maxNeed: 0 }; let shr = 9; const seenKind = {}, seenTimes = {};
for (let n = 0; n <= 40; n++) for (let rep = 0; rep < 100; rep++) {
  const p = T.makePlate(n, rnd); ST.n++; seenKind[p.shape.kind] = (seenKind[p.shape.kind] || 0) + 1;
  ok(p.spots.length === T.spotsFor(n), '污漬塊數 ' + p.spots.length + ' = ' + T.spotsFor(n) + '（第 ' + n + ' 個）');
  ok(near(p.vis, T.visFor(n)) && p.sim === T.simFor(n) && p.n === n, '濃度與花紋級數');
  ok(p.shape.rot >= 0 && p.shape.rot < 180 && (p.shape.kind !== 'circle' || p.shape.rot === 0) && p.outline.length === 120 && p.rb >= 90 && p.rb <= 170, '盤子的角度與最遠的半徑 ' + p.rb);
  const hs = new Set(p.spots.map(s => s.hue)); ok(hs.size === Math.min(p.spots.length, T.HUES), '同一個盤子的污漬顏色不重複（超過 ' + T.HUES + ' 塊才重複）：' + hs.size + '／' + p.spots.length);
  p.spots.forEach((s, i) => {
    const d = T.insideDist(p, s.x, s.y); ok(d - s.r >= T.EDGE_PAD - 0.35, '污漬完全在盤子裡、離盤緣至少 ' + T.EDGE_PAD + '（形狀 ' + p.shape.kind + '，中心離盤緣 ' + d.toFixed(1) + '、半徑 ' + s.r + '）'); ST.edge = Math.min(ST.edge, d - s.r);
    ok(s.r >= T.spotRFor(n) * 0.5 * 0.85 - 0.1 && s.r <= T.spotRFor(n) * 1.05 + 0.1, '污漬半徑在範圍內（擠不下時最多縮到 55%）'); shr = Math.min(shr, s.r / T.spotRFor(n));
    const avgT = (T.TIMES[0] + T.TIMES[1]) / 2; ok(Number.isInteger(s.times) && s.times >= T.TIMES[0] && s.times <= T.TIMES[1] && Math.abs(s.need - T.needFor(n) * s.times / avgT) <= 0.5 + 1e-9, '每塊要刷的距離 ＝ 基本距離 × 遍數 ÷ 平均遍數（遍數 ' + s.times + '）'); ST.maxNeed = Math.max(ST.maxNeed, s.need); seenTimes[s.times] = (seenTimes[s.times] || 0) + 1;
    ok(Number.isInteger(s.hue) && s.hue >= 0 && s.hue < T.HUES, '污漬顏色編號 0～' + (T.HUES - 1));
    ok(s.v === 1 && s.blob.length === 3, '一開始是髒的、有 3 團形狀');
    for (let j = i + 1; j < p.spots.length; j++) { const t = p.spots[j], gap = Math.hypot(s.x - t.x, s.y - t.y) - s.r - t.r; ST.minGap = Math.min(ST.minGap, gap); ok(gap >= T.MIN_GAP - 0.35, '兩塊污漬不重疊（座標四捨五入到 0.1）（邊距 ' + gap.toFixed(1) + '）'); }
  });
  ok(p.pats.length === T.patsFor(n) + 1 && p.pats[p.pats.length - 1].kind === 'flower', '花紋數 ＋ 盤心的一朵花');
  ok(p.pats.slice(0, -1).every(q => { const d = T.insideDist(p, q.x, q.y); return d > T.RIM_INSET - 9 && d < T.RIM_INSET + 9; }) && p.pats.every(q => ['petal', 'dot', 'arc', 'flower'].includes(q.kind) && q.hue >= 0 && q.hue < T.HUES), '花紋沿著盤緣排一圈（離盤緣約 ' + T.RIM_INSET + '）');
}
console.log('污漬半徑最小是「該有的半徑」的 ' + (100 * shr).toFixed(0) + '%（擠不下才會縮）'); ok(shr >= 0.5 * 0.85 - 1e-9, '縮小的幅度有限');
console.log('共 ' + ST.n + ' 個盤子；污漬最貼近的邊距 ' + ST.minGap.toFixed(1) + '、離盤緣最近 ' + ST.edge.toFixed(1) + '；形狀 ' + JSON.stringify(seenKind) + '；遍數 ' + JSON.stringify(seenTimes));
ok(T.SHAPE_KINDS.every(k => seenKind[k] > ST.n * 0.18), '四種盤子都常出現');
ok([1, 2, 3].every(t => seenTimes[t] > 0), '1、2、3 遍的污漬都有');
// 每一種形狀、每個難度，都放得下規定的污漬塊數（不用縮到太小）
for (const k of T.SHAPE_KINDS) for (const n of [0, 12, T.RAMP_LEVELS]) { let minShr = 9; for (let i = 0; i < 60; i++) { const p = T.makePlate(n, rnd, k); ok(p.shape.kind === k && p.spots.length === T.spotsFor(n), k + ' 第 ' + n + ' 個放得下 ' + T.spotsFor(n) + ' 塊'); p.spots.forEach(s => { minShr = Math.min(minShr, s.r / T.spotRFor(n)); }); } ok(minShr >= 0.5 * 0.85 - 1e-9, k + ' 第 ' + n + ' 個污漬最小縮到 ' + (100 * minShr).toFixed(0) + '%'); }
// 污漬的濃度：遍數越多越深；洗掉的越來越淡
{ const p = T.makePlate(0, rnd), a = { times: 1, v: 1 }, b = { times: 2, v: 1 }, c = { times: 3, v: 1 }; ok(T.spotAlpha(p, a) < T.spotAlpha(p, b) && T.spotAlpha(p, b) < T.spotAlpha(p, c) && near(T.spotAlpha(p, c), p.vis, 1e-9), '遍數越多越深：' + [a, b, c].map(x => T.spotAlpha(p, x)).join('／')); ok(T.spotAlpha(p, { times: 3, v: 0.5 }) < T.spotAlpha(p, c) && T.spotAlpha(p, { times: 3, v: 0 }) === 0, '洗掉一半就淡一半、洗完就看不見'); }
// 每一塊污漬的位置在盤子裡分布平均（不是都擠在中間）
{ let inner = 0, outer = 0; for (let i = 0; i < 400; i++) T.makePlate(10, rnd, 'circle').spots.forEach(s => { if (Math.hypot(s.x, s.y) < 50) inner++; else outer++; }); ok(outer > inner * 0.8, '污漬不會都擠在中間：內圈 ' + inner + '、外圈 ' + outer); }
// 長盤子的兩端也有污漬（不是都擠在中間一段）
{ let ends = 0, tot = 0; for (let i = 0; i < 300; i++) { const q = T.makePlate(8, rnd, 'rect'); q.spots.forEach(s => { tot++; const u = s.x * Math.cos(q.shape.rot * Math.PI / 180) + s.y * Math.sin(q.shape.rot * Math.PI / 180); if (Math.abs(u) > 70) ends++; }); } ok(ends / tot > 0.3, '長方盤：沿著長邊兩端也有污漬（' + (100 * ends / tot).toFixed(0) + '%）'); }

// ── 盤子擺在舞台哪裡 ──
{ const W = 472, H = 640; const seen = { x: [1e9, -1e9], y: [1e9, -1e9] };
  for (const k of T.SHAPE_KINDS) for (let i = 0; i < 300; i++) {
    const p = T.makePlate(i % 25, rnd, k), pos = T.placePlate(p, W, H, rnd), R = p.rb * T.PX;
    const box = [pos.cx - R * 1.1, pos.cx + R * 1.1, pos.cy - R * 1.1, pos.cy + R * 1.1];
    ok(box[0] >= -0.5 && box[1] <= W + 0.5 && box[2] >= T.TOP_PAD - 0.5 && box[3] <= H - T.BOTTOM_PAD + 0.5, k + '：盤子（放大 10% 後）在舞台裡、不蓋到上面的提示和下面的說明（' + box.map(Math.round).join(',') + '）');
    ok(p.outline.every(q => { const sx = pos.cx + q.x * T.PX, sy = pos.cy + q.y * T.PX; return sx >= 0 && sx <= W && sy >= T.TOP_PAD && sy <= H - T.BOTTOM_PAD; }), k + '：每一個輪廓點都在舞台裡');
    seen.x = [Math.min(seen.x[0], pos.cx), Math.max(seen.x[1], pos.cx)]; seen.y = [Math.min(seen.y[0], pos.cy), Math.max(seen.y[1], pos.cy)];
  }
  ok(seen.x[1] - seen.x[0] > 60 && seen.y[1] - seen.y[0] > 100, '位置每次不一樣：x ' + seen.x.map(Math.round) + '、y ' + seen.y.map(Math.round));
  const tiny = { rb: 400 }; const pt = T.placePlate(tiny, 300, 300, rnd); ok(pt.cx === 150 && Number.isFinite(pt.cy), '舞台太小放不下：放中間（不會算出 NaN）'); }

// ── 刷 ──
{ const p = { spots: [{ x: 0, y: 0, r: 40, need: 400, v: 1 }, { x: 150, y: 0, r: 40, need: 400, v: 1 }] };
  ok(T.scrub(p, 0, 0, 100) === false && near(p.spots[0].v, 0.75) && p.spots[1].v === 1, '刷一下：在污漬上減少 len/need，別的污漬不受影響');
  T.scrub(p, 0 + 40 + T.BRUSH_R, 0, 100); ok(near(p.spots[0].v, 0.5), '刷子半徑內（污漬邊緣 ＋ BRUSH_R）也算刷到');
  T.scrub(p, 0 + 40 + T.BRUSH_R + 0.5, 0, 100); ok(near(p.spots[0].v, 0.5), '再遠一點就刷不到');
  T.scrub(p, 0, 80, 100); ok(near(p.spots[0].v, 0.5) && p.spots[1].v === 1, '離污漬很遠的刷（刷花紋、刷空白）完全沒有效果');
  ok(T.scrub(p, 0, 0, 10000) === false && p.spots[0].v === 0 && T.isClean(p) === false && T.remaining(p).length === 1, '一塊洗掉之後還沒全乾淨');
  ok(T.scrub(p, 150, 0, 380) === false && near(p.spots[1].v, 0.05, 1e-9), '還剩 5%（> CLEAN_EPS ' + T.CLEAN_EPS + '）不算乾淨');
  ok(T.scrub(p, 150, 0, 10) === true && T.isClean(p) && T.remaining(p).length === 0, '再刷一下剩下的就低於 ' + T.CLEAN_EPS + '：全部洗乾淨');
  const q = { spots: [{ x: 0, y: 0, r: 40, need: 400, v: 0.02 }] }; ok(T.isClean(q) && T.scrub(q, 0, 0, 1) === true, '低於 CLEAN_EPS 就算乾淨'); }
// 相鄰的兩塊污漬：刷子同時刷到兩塊（半徑重疊）
{ const p = { spots: [{ x: 0, y: 0, r: 30, need: 300, v: 1 }, { x: 70, y: 0, r: 30, need: 300, v: 1 }] }; T.scrub(p, 35, 0, 150); ok(near(p.spots[0].v, 0.5) && near(p.spots[1].v, 0.5), '兩塊相鄰的污漬同時被刷到'); }

// ── 純模擬：一個「刷子」沿著每塊污漬畫圈刷；算每個盤子需要多少時間（手指速度 700 px/s）──
function timeFor(n) { const p = T.makePlate(n, rnd); let dist = 0, x = 0, y = 0; const speed = 700;
  p.spots.slice().sort((a, b) => Math.atan2(a.y, a.x) - Math.atan2(b.y, b.x)).forEach(s => { dist += Math.hypot(s.x - x, s.y - y); x = s.x; y = s.y; let a = 0, guard = 0; while (s.v > T.CLEAN_EPS && guard++ < 100000) { const step = 8, nx = s.x + 12 * Math.cos(a), ny = s.y + 12 * Math.sin(a); const len = Math.hypot(nx - x, ny - y); T.scrub(p, nx, ny, len); dist += len; x = nx; y = ny; a += step / 12; } });
  return { t: dist / speed, clean: T.isClean(p), dist }; }
{ const rows = []; for (const n of [0, 6, 12, 18, 24, 40]) { let tot = 0, ok2 = 0, K = 40; for (let i = 0; i < K; i++) { const r = timeFor(n); tot += r.t; if (r.clean) ok2++; } rows.push(n + ':' + (tot / K).toFixed(2) + '秒'); ok(ok2 === K, '第 ' + n + ' 個盤子刷得乾淨'); }
  console.log('以 700 px/s 的手指速度，一個盤子大約要：' + rows.join('、')); }
{ // 時間預算：30 秒內，剛開始的盤子很快，後面的越來越久；到頂的盤子一個大約 4～12 秒
  let a = 0, b = 0, K = 60; for (let i = 0; i < K; i++) { a += timeFor(0).t; b += timeFor(T.RAMP_LEVELS).t; } a /= K; b /= K; ok(a < 3 && b > 3.5 && b < 14 && b > a * 2, '開頭的盤子 ' + a.toFixed(2) + ' 秒、到頂的盤子 ' + b.toFixed(2) + ' 秒（越後面越久）');
  // 估成績：用同樣的速度一直洗到 30 秒
  let t = 0, n = 0; while (t < T.TIME_S) { t += timeFor(n).t + 0.35; if (t <= T.TIME_S) n++; } console.log('理想玩家（700 px/s、不浪費時間）30 秒大約洗 ' + n + ' 個盤子'); ok(n >= 6 && n <= 40, '成績範圍合理：' + n); }
// 刷花紋沒有用：整個盤子刷花紋的位置（盤緣一圈）一萬 px，污漬完全不變
{ const p = T.makePlate(15, rnd, 'circle'), before = p.spots.map(s => s.v); let clean = false; for (let i = 0; i < 400; i++) { const a = i / 400 * 6.283 * 3, x = (p.rb - 14) * Math.cos(a), y = (p.rb - 14) * Math.sin(a); if (p.spots.every(s => Math.hypot(x - s.x, y - s.y) > s.r + T.BRUSH_R)) clean = T.scrub(p, x, y, 25) || clean; } ok(p.spots.every((s, i) => s.v === before[i]) && !clean, '在盤緣一直刷（只碰到花紋）污漬不會變'); }

// ── 程式裡的接線 ──
{ const rd = pth => require('fs').readFileSync(require('path').resolve(__dirname, pth), 'utf8'), src = rd('../../js/reaction_dishes.js'), css = rd('../../css/games/reaction_dishes.css').split(/\s+/).join(' '), boot = rd('../../js/boot.js');
  ok(/function washed\(\)/.test(src) && /newPlate\(false\)/.test(src) && /NEXT_MS/.test(src) && !/按鈕/.test(src.split('var G = {')[1].split("rule:")[0]), '洗乾淨會自動換下一個盤子（washed → newPlate），不需要按鈕');
  ok(/api\.timer\(TIME_S \* 1000/.test(src) && /api\.fail\(\{ delay: 3800/.test(src) && /dishes-ring/.test(src) && /remaining\(plate\)/.test(src), '全部限時 30 秒；時間到：沒洗掉的污漬畫紅圈、停格夠久');
  ok(/placePlate\(plate, W, H, api\.rand\)/.test(src) && /holder\.style\.cssText = 'left:' \+ \(pos\.cx - 165\)/.test(src) && /plate\.rb \+ 20/.test(src) && /pathOf\(plate\.outline\)/.test(src) && /dishes-hue' \+ s\.hue/.test(src) && /spotAlpha\(plate, s\)/.test(src), '每個盤子擺在不同位置、輪廓照形狀畫、污漬七彩、濃度跟遍數');
  ok(/scrub\(plate, p\.x, p\.y, len\)/.test(src) && /pointerdown/.test(src) && /pointermove/.test(src) && /scoreOf/.test(src) && /resume: false/.test(src) && /api\.solve = /.test(src) && /api\.wrong = /.test(src), '刷用 scrub；成績用 scoreOf；solve／wrong');
  ok(/\.dishes-spot \{[^}]*currentColor/.test(css) && /\.dishes-pat0 \{[^}]*var\(--dsh-pat0\)/.test(css) && /\.dishes-plate \{[^}]*var\(--dsh-plate\)/.test(css) && [0, 1, 2, 3, 4, 5, 6].every(i => new RegExp('\\.dishes-hue' + i + ' \\{[^}]*var\\(--dsh-rb' + i + '\\)').test(css)), '污漬、花紋、盤子用 CSS 變數（七彩 dishes-hue0～6）');
  // 七彩的顏色：七個色相都不同、彼此至少差 18 度；花紋第 0 級是淡灰藍（飽和度低）、第 1～3 級越來越濃
  const theme = rd('../../css/theme.css'), hue = n => +new RegExp('--dsh-' + n + ': hsl\\((\\d+)').exec(theme)[1], sat = n => +new RegExp('--dsh-' + n + ': hsl\\(\\d+, (\\d+)').exec(theme)[1];
  const hs = [0, 1, 2, 3, 4, 5, 6].map(i => hue('rb' + i)), sorted = hs.slice().sort((a, b) => a - b); let minDiff = 360 - (sorted[6] - sorted[0]); for (let i = 1; i < 7; i++) minDiff = Math.min(minDiff, sorted[i] - sorted[i - 1]);
  ok(T.HUES === 7 && new Set(hs).size === 7 && minDiff >= 18, '七種污漬顏色的色相：' + hs.join('/') + '（最近的兩個差 ' + minDiff + '°）');
  ok(sat('pat0') <= 40 && [0, 1, 2, 3, 4, 5, 6].every(i => sat('rb' + i) >= 50), '第 0 級花紋是淡灰藍（飽和度 ' + sat('pat0') + '%），污漬的顏色都是鮮豔的');
  const op = n => +new RegExp('\\.dishes-pat' + n + ' \\{ opacity: ([0-9.]+)').exec(css)[1]; ok(op(1) < op(2) && op(2) < op(3) && op(3) <= 1, '花紋第 1～3 級越來越濃：' + [op(1), op(2), op(3)].join('→'));
  ok(boot.indexOf("'js/reaction_dishes.js'") > 0 && /自動換下一個盤子/.test(G.rule) && /七種顏色/.test(G.rule) && /橢圓/.test(G.rule) && /遍數/.test(G.rule), 'boot.js 有載入、玩法說明提到自動換盤、七種顏色、各種盤子、遍數'); }
ok(T.rating(1) !== T.rating(4) && T.rating(4) !== T.rating(8) && T.rating(8) !== T.rating(15) && T.rating(15) !== T.rating(25), '評語分級');
console.log(bad ? 'FAILED ' + bad + '（seed ' + SEED + '）' : 'ALL PASS');
