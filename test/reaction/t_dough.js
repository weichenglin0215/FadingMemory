// 擀水餃皮（dough，企劃 417，V1.63.0 重新設計）的純函式檢查：
//   64 個控制點的封閉曲線、拉一下的橡皮筋衰減（越高關帶動越少）、放手回彈、不規則麵皮的產生、判定、
//   「一次拉差最多的那一點」一定解得開（含手抖版）、高關卡要拉比較多下、接線。
const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_dough.js'); const T = G.test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const SEED = seedOf(20261221), rnd = rng(SEED);
const near = (a, b, e) => Math.abs(a - b) <= (e == null ? 1e-9 : e);
const R0 = T.RAMP_LEVELS, N = T.N;

// ── 難度（線性，到 RAMP_LEVELS 到頂）──
const at = (fn, pair) => near(fn(1), pair[0], 1e-3) && near(fn(R0), pair[1], 1e-3) && near(fn(99), pair[1], 1e-3);
ok(at(T.fitMinFor, T.FIT_MIN) && at(T.sizeMaxFor, T.SIZE_MAX), '及格線隨關卡變嚴');
ok(at(T.spreadFor, T.SPREAD_PTS) && at(T.irregFor, T.IRREG) && at(T.startFracFor, T.START_FRAC), '帶動點數、不規則程度、一開始大小隨關卡改變');
ok(T.SPREAD_PTS[0] > T.SPREAD_PTS[1], '越難帶動的相鄰點越少（使用者企劃）');
for (let n = 2; n <= R0 + 2; n++) ok(T.fitMinFor(n) >= T.fitMinFor(n - 1) && T.sizeMaxFor(n) <= T.sizeMaxFor(n - 1) && T.spreadFor(n) <= T.spreadFor(n - 1) && T.irregFor(n) >= T.irregFor(n - 1) && T.startFracFor(n) <= T.startFracFor(n - 1), '單調 ' + n);
ok(N === 64, '64 個控制點（使用者企劃）');

// ── 多邊形工具 ──
function ellipse(a, b, alpha, k, cx, cy) { const out = []; for (let i = 0; i < k; i++) { const t = i / k * 2 * Math.PI, ex = a * Math.cos(t), ey = b * Math.sin(t); out.push({ x: (cx || 0) + ex * Math.cos(alpha || 0) - ey * Math.sin(alpha || 0), y: (cy || 0) + ex * Math.sin(alpha || 0) + ey * Math.cos(alpha || 0) }); } return out; }
{ const K = 96, r = 50, c = ellipse(r, r, 0, K, 0, 0); ok(near(T.area(c), 0.5 * K * r * r * Math.sin(2 * Math.PI / K), 1e-6), '圓的多邊形面積');
  ok(near(T.area([{ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 4, y: 3 }, { x: 0, y: 3 }]), 12), '長方形 4×3 面積 12');
  const sh = ellipse(60, 30, 0.6, K, 17, -9), ce = T.centroid(sh); ok(near(ce.x, 17, 1e-6) && near(ce.y, -9, 1e-6), '橢圓的重心在中心'); const rc = T.recenter(sh), c2 = T.centroid(rc); ok(near(c2.x, 0, 1e-9) && near(c2.y, 0, 1e-9) && near(T.area(rc), T.area(sh), 1e-6), 'recenter：重心移到原點、面積不變'); }
// 吻合度（IoU）與大小差（目標形狀可以是任何形狀）
{ const R = T.SAMPLE_R, circ = new Array(N).fill(R), big = new Array(N).fill(R * Math.sqrt(1.1));
  ok(near(T.fitPct(circ, circ), 100, 1e-6), '一模一樣：吻合度 100%');
  ok(near(T.fitPct(big, circ), 100 / 1.1, 0.01), '面積多 10%、形狀一樣：吻合度 ≈ 90.9%（重疊 ÷ 合起來）：' + T.fitPct(big, circ));
  ok(near(T.fitPct(circ, big), T.fitPct(big, circ), 1e-9), '吻合度跟順序無關');
  ok(T.sizeDiffTo(circ, circ) < 0.001 && Math.abs(T.sizeDiffTo(big, circ) - 10) < 0.1, '大小差：一樣大 ≈ 0、面積多 10% ≈ 10');
  const half = circ.map((r, i) => i < N / 2 ? r : r * 0.5); ok(T.fitPct(half, circ) < 70, '一半縮成 0.5 倍：吻合度明顯下降 ' + T.fitPct(half, circ)); }

// ── 控制點與平滑曲線 ──
ok(near(T.angleOf(0), -Math.PI / 2) && near(T.angleOf(16), 0) && near(T.angleOf(32), Math.PI / 2) && near(T.angleOf(48), Math.PI), '0 號在上、16 右、32 下、48 左');
ok(T.nearestIndex(0, -100) === 0 && T.nearestIndex(100, 0) === 16 && T.nearestIndex(0, 100) === 32 && T.nearestIndex(-100, 0) === 48 && T.nearestIndex(-1, -100) === 0, '手指方向 → 控制點編號');
ok(T.circDist(0, 63) === 1 && T.circDist(63, 0) === 1 && T.circDist(10, 42) === 32 && T.circDist(5, 5) === 0, '圓周上差幾格（繞短的那邊）');
{ const rs = Array.from({ length: N }, (_, i) => 100 + i);
  for (let i = 0; i < N; i++) ok(near(T.radiusAt(rs, T.angleOf(i)), rs[i], 1e-6), 'radiusAt 在控制點上 ' + i);
  ok(near(T.radiusAt(rs, (T.angleOf(3) + T.angleOf(4)) / 2), 103.5, 1e-6), 'radiusAt 兩點之間內插'); }
{ const rs = new Array(N).fill(120), line = T.smooth(T.points(rs), 4); ok(line.length === N * 4 && line.every(q => Math.abs(Math.hypot(q.x, q.y) - 120) < 0.05), '64 個一樣的半徑 → 平滑曲線幾乎是正圓');
  const p = T.points(Array.from({ length: N }, () => 80 + rnd() * 80)), s = T.smooth(p, 5); for (let i = 0; i < N; i++) ok(near(s[i * 5].x, p[i].x, 1e-9) && near(s[i * 5].y, p[i].y, 1e-9), '平滑曲線通過每個控制點 ' + i);
  const d = T.pathD(p, 200, 300); ok(d[0] === 'M' && d.endsWith('Z') && d.split('C').length === N + 1 && !/NaN/.test(d), '路徑文字：64 段貝茲曲線、封閉'); }

// ── 拉一下：橡皮筋衰減 ──
for (const R of [T.SPREAD_PTS[0], 7, T.SPREAD_PTS[1]]) {
  ok(near(T.weight(0, R), 1) && T.weight(R + 1, R) === 0 && T.weight(R, R) > 0, '衰減：抓住的點 100%、第 ' + (R + 1) + ' 格起不動');
  for (let d = 1; d <= R; d++) ok(T.weight(d, R) < T.weight(d - 1, R) && T.weight(d, R) > 0, '越遠動越少 ' + d);
  const base = new Array(N).fill(120), k = 5, out = T.pull(base, k, 30, R);
  ok(near(out[k], 150, 1e-9), '抓住的點跟著手指走');
  for (let i = 0; i < N; i++) { const d = T.circDist(i, k); ok(d > R ? near(out[i], 120) : out[i] > 120, '帶動範圍剛好是左右 ' + R + ' 點（' + i + '）'); ok(near(out[i], out[(2 * k - i + N * 2) % N], 1e-9), '左右對稱'); }
  const steps = out.map((r, i) => Math.abs(r - out[(i + 1) % N])); ok(Math.max(...steps) <= T.NEIGHBOR_MAX + 1e-9, '相鄰兩點差不超過上限');
  const push = T.pull(base, k, -30, R); ok(near(push[k], 90) && push[(k + 1) % N] < 120, '往裡推也一樣');
}
ok(T.weight(3, T.SPREAD_PTS[0]) > T.weight(3, T.SPREAD_PTS[1]), '低關卡：同樣距離的鄰居動得比較多');
// 曲線像橡皮筋、不是直線：衰減的斜率在兩端趨近 0、中間最陡（不是等差）
{ const R = 12, d = []; for (let i = 1; i <= R + 1; i++) d.push(T.weight(i - 1, R) - T.weight(i, R)); ok(d[0] < d[6] * 0.4 && d[R] < d[6] * 0.4, '衰減是平滑曲線（兩端緩、中間陡），不是線性'); }
// 拉很遠：不會拉出尖刺，半徑也不會超出上下限
for (let rep = 0; rep < 3000; rep++) {
  const q = T.makeDough(1 + (rep % 35), rnd), k = Math.floor(rnd() * N), delta = (rnd() - 0.5) * 500, out = T.pull(q.rs, k, delta, q.spread);
  ok(out.length === N && out.every(r => r >= T.R_LO - 1e-9 && r <= T.R_HI + 1e-9), '半徑在上下限內');
  ok(out.every((r, i) => { const j = (i + 1) % N; return Math.abs(r - out[j]) <= Math.max(T.NEIGHBOR_MAX, Math.abs(q.rs[i] - q.rs[j])) + 1e-6; }), '相鄰差距不會比上限（或原本）更大');
  ok(delta >= 0 ? out[k] >= q.rs[k] - 1e-9 : out[k] <= q.rs[k] + 1e-9, '抓住的點往手指方向走');
}
// 放手回彈
{ const a = new Array(N).fill(100), b = T.pull(a, 10, 40, 6), c = T.springBack(a, b); ok(near(c[10], 140 - 40 * T.SPRING, 1e-9) && near(c[40], 100), '放手縮回拉動量的 ' + T.SPRING * 100 + '%，沒動的點不變'); }

// 撫平：只動剛拉過的那一段、鋸齒會變小、沒拉就不撫平
{ const zig = Array.from({ length: N }, (_, i) => 120 + (i % 2 ? 8 : -8)), s = T.relax(zig, 30, 3, 40), amp = (a, i) => Math.abs(a[i] - a[(i + 1) % N]);
  ok(amp(s, 30) < amp(zig, 30) * 0.5, '拉過的地方鋸齒被撫平：' + amp(s, 30).toFixed(1)); ok(s.every((r, i) => T.circDist(i, 30) <= 5 || r === zig[i]), '其他地方不動');
  ok(T.relax(zig, 30, 3, 0).every((r, i) => r === zig[i]), '沒拉就不撫平'); const round = new Array(N).fill(120); ok(T.relax(round, 5, 12, 40).every(r => near(r, 120)), '本來就圓的不受影響'); }

// ── 目標形狀（V1.65 玩家意見：第 3 關起目標形狀不只是圓）──
ok(T.TARGET_FROM === 3, '第 3 關起目標才不是圓形');
for (const lv of [1, 2]) for (let i = 0; i < 50; i++) ok(T.makeDough(lv, rnd).kind === 'circle', '第 ' + lv + ' 關目標是圓形');
{ const seenK = {}; for (let i = 0; i < 4000; i++) { const k = T.makeDough(3 + (i % 40), rnd).kind; seenK[k] = (seenK[k] || 0) + 1; }
  ok(!('circle' in seenK), '第 3 關起不再是圓形');
  ok(T.SHAPE_KINDS.length === 11 && T.SHAPE_KINDS.every(k => seenK[k] > 150), '十一種目標形狀都常出現（橢圓、圓角三角形、圓角四方形、菱形、圓角五角星、飛碟、凸字、香蕉、菱角、元寶、不規則形）：' + JSON.stringify(seenK));
  const names = Object.keys(T.SHAPES).map(k => T.SHAPES[k].name).join('、'); ok(/橢圓形/.test(names) && /圓角三角形/.test(names) && /圓角四方形/.test(names) && /菱形/.test(names) && /圓角五角星/.test(names) && /飛碟型/.test(names) && /「凸」字型/.test(names) && /香蕉/.test(names) && /菱角/.test(names) && /元寶型/.test(names), '玩家要求的形狀名稱都在：' + names); }
// 每一種形狀：都是「從中心看得到全部邊緣」（半徑函式的面積＝多邊形面積）、半徑在麵皮拉得到的範圍內、面積不太小、左右看起來是同一種形狀（不是亂數產物）
{ const shoelace = p => { let a = 0; for (let i = 0; i < p.length; i++) { const u = p[i], v = p[(i + 1) % p.length]; a += u[0] * v[1] - v[0] * u[1]; } return Math.abs(a) / 2; };
  const polys = { triangle: [0, 1, 2].map(i => { const a = -Math.PI / 2 + i * 2 * Math.PI / 3; return [Math.cos(a), Math.sin(a)]; }), square: [[-0.86, -0.86], [0.86, -0.86], [0.86, 0.86], [-0.86, 0.86]], rhombus: [[0, -1.1], [0.8, 0], [0, 1.1], [-0.8, 0]],
    caltrop: [[0, -0.32], [0.62, -0.98], [1.0, -0.22], [0.58, 0.5], [0, 1.0], [-0.58, 0.5], [-1.0, -0.22], [-0.62, -0.98]], ingot: [[-1.05, -0.5], [-0.6, -0.3], [-0.25, -0.38], [0, -0.62], [0.25, -0.38], [0.6, -0.3], [1.05, -0.5], [0.85, 0.22], [0.5, 0.58], [0, 0.68], [-0.5, 0.58], [-0.85, 0.22]] };
  const radArea = f => { let s = 0; const M = 3000; for (let i = 0; i < M; i++) { const r = f(i / M * 2 * Math.PI); s += 0.5 * r * r * 2 * Math.PI / M; } return s; };
  for (const k of Object.keys(polys)) ok(near(radArea(th => T.rayRadius(polys[k], Math.cos(th), Math.sin(th))), shoelace(polys[k]), 0.002), k + '：從中心看得到全部邊緣（半徑函式的面積＝多邊形面積）');
  ok(near(radArea(T.SHAPES.star.r), 5 * 1 * T.STAR_INNER * Math.sin(Math.PI / 5), 0.002), '星形的面積');
  ok(near(radArea(T.SHAPES.tu.r), 2 * 0.8 + 0.9 * 0.58, 0.002), '「凸」字形的面積 ＝ 底下寬的一塊＋上面突出的一塊');
  ok(near(radArea(T.SHAPES.ellipse.r), Math.PI * 1.32 * 0.76, 0.002), '橢圓的面積 πab');
  for (const k of T.SHAPE_KINDS) for (let rep = 0; rep < 30; rep++) {
    const tr = T.targetRadii(k, rnd), mn = Math.min(...tr), mx = Math.max(...tr), A = T.area(T.smooth(T.points(tr), 4)), A0 = Math.PI * T.SAMPLE_R * T.SAMPLE_R;
    ok(tr.length === N && mn >= T.R_LO + 10 - 1e-6 && mx <= T.R_HI - 6 + 1e-6, k + ' 半徑在麵皮拉得到的範圍內：' + mn.toFixed(1) + '～' + mx.toFixed(1));
    ok(A >= 0.5 * A0 && A <= A0 * 1.01, k + ' 面積約是樣品圓的 50%～100%：' + (100 * A / A0).toFixed(0) + '%');
    ok(tr.every((r, i) => Math.abs(r - tr[(i + 1) % N]) <= T.SLOPE_MAX + 0.01) && T.SLOPE_MAX < T.NEIGHBOR_MAX, k + ' 相鄰的控制點最多差 ' + T.SLOPE_MAX + ' px（比橡皮筋的 ' + T.NEIGHBOR_MAX + ' 小，玩家才拉得出來）');
  }
  // 不是圓：每一種形狀（除了圓）跟同面積的圓比，吻合度都明顯不到 97%
  for (const k of T.SHAPE_KINDS) { const tr = T.targetRadii(k, rnd), mean = Math.sqrt(T.area(T.smooth(T.points(tr), 4)) / Math.PI), f = T.fitPct(new Array(N).fill(mean), tr); ok(f < 97, k + ' 跟同面積的圓不一樣：吻合度 ' + f.toFixed(1) + '%'); } }

// ── 麵皮 ──
const ST = { n: 0, fit: [200, 0], frac: [9, 0] };
for (let lv = 1; lv <= 40; lv++) for (let rep = 0; rep < 60; rep++) {
  const q = T.makeDough(lv, rnd); ST.n++;
  ok(q.rs.length === N && q.tr.length === N && q.sampleR === T.SAMPLE_R && q.spread === T.spreadFor(lv) && near(q.fitMin, T.fitNeed(lv, q.tr)) && q.fitMin >= T.fitMinFor(lv) && near(q.sizeMax, T.sizeMaxFor(lv)), '麵皮參數');
  ok(q.rs.every(r => r >= T.R_LO && r <= T.R_HI), '半徑在上下限內');
  const mean = q.rs.reduce((s, r) => s + r, 0) / N, trMean = q.tr.reduce((s, r) => s + r, 0) / N, hi = Math.max(...q.rs), lo = Math.min(...q.rs), mx = (hi - lo) / (hi + lo);
  ok(Math.abs(mean / (trMean * T.startFracFor(lv)) - 1) < 0.01, '平均半徑＝目標形狀的平均半徑 × ' + T.startFracFor(lv));
  ok(Math.abs(mx - q.irreg) < 0.012, '最長和最短半徑的起伏 ' + (100 * mx).toFixed(1) + '%（設定 ' + (100 * q.irreg).toFixed(1) + '%）');
  const j = T.judge(q.rs, lv, q.tr); ok(!j.okFit && !j.ok, '一開始一定不吻合（' + j.fit.toFixed(1) + '%）');
  ok(q.specks.length > 20 && q.specks.every(s => s.f >= 0 && s.f <= 0.9), '麵粉顆粒都在麵皮裡面');
  const f = T.area(T.points(q.rs)) / (Math.PI * q.sampleR * q.sampleR); ST.fit = [Math.min(ST.fit[0], j.fit), Math.max(ST.fit[1], j.fit)]; ST.frac = [Math.min(ST.frac[0], f), Math.max(ST.frac[1], f)];
}
console.log('共 ' + ST.n + ' 張麵皮；一開始吻合度 ' + ST.fit[0].toFixed(1) + '～' + ST.fit[1].toFixed(1) + '%、面積占樣品 ' + (100 * ST.frac[0]).toFixed(1) + '～' + (100 * ST.frac[1]).toFixed(1) + '%');
{ const a = T.makeDough(5, rnd).rs, b = T.makeDough(5, rnd).rs; ok(a.some((r, i) => Math.abs(r - b[i]) > 5), '每一張形狀不一樣'); }
// 不是橢圓：用最佳的「中心偏移＋橢圓（0、2 階）」去擬合，大部分麵皮還剩下明顯的起伏
{ let odd = 0; const M = 400; for (let i = 0; i < M; i++) { const rs = T.makeDough(10, rnd).rs; const fit = new Array(N).fill(0); for (const k of [0, 1, 2]) { let c = 0, s = 0; rs.forEach((r, n) => { c += r * Math.cos(2 * Math.PI * k * n / N); s += r * Math.sin(2 * Math.PI * k * n / N); }); rs.forEach((r, n) => { fit[n] += (k ? 2 : 1) / N * (c * Math.cos(2 * Math.PI * k * n / N) + s * Math.sin(2 * Math.PI * k * n / N)); }); } if (Math.max(...rs.map((r, n) => Math.abs(r - fit[n]))) > 5) odd++; } ok(odd / M > 0.85, '形狀不規則、不是橢圓：' + odd + '／' + M); }

// ── 判定 ──
{ const lv = R0, R = T.SAMPLE_R, flat = r => new Array(N).fill(r);
  ok(T.judge(flat(R), lv).ok, '剛好的圓：過關（沒給目標形狀就是樣品圓）');
  const small = T.judge(flat(R * 0.8), lv); ok(!small.okSize && !small.ok && near(small.fit, 64, 0.01), '太小（半徑 0.8 倍）：大小不對、吻合度 ' + small.fit.toFixed(2) + '%');
  const big = T.judge(flat(R * 1.25), lv); ok(!big.okSize, '太大：大小不對');
  const bumpy = flat(R).map((r, i) => i >= 20 && i < 30 ? r + 50 : r); const jb = T.judge(bumpy, lv); ok(!jb.okFit && jb.need === T.fitMinFor(lv), '有一段突出 50 px：吻合度不夠 ' + jb.fit.toFixed(2) + '（及格線 ' + jb.need + '）');
  ok(T.judge(flat(R), lv).need === T.fitMinFor(lv) && T.fitNeed(lv) === T.fitMinFor(lv), '目標是圓：及格線就是關卡的 ' + T.fitMinFor(lv));
  // 目標是別的形狀：整成圓一定不及格，整成目標一定及格
  for (const k of T.SHAPE_KINDS) { const tr = T.targetRadii(k, rnd); ok(T.judge(tr, lv, tr).ok, k + '：整成目標形狀就過關'); ok(!T.judge(flat(Math.sqrt(T.area(T.smooth(T.points(tr), 4)) / Math.PI)), R0, tr).ok, k + '：整成同面積的圓不過關（最高難度）'); } }

// ── 不能整成一個圓蒙混過關：目標形狀的及格線 ≥「整成圓的最高吻合度」＋ CIRCLE_GAP ──
for (const k of T.SHAPE_KINDS) for (let rep = 0; rep < 8; rep++) {
  const tr = T.targetRadii(k, rnd), cf = T.circleFit(tr);
  for (const lv of [1, 3, 10, 20, R0]) {
    const need = T.fitNeed(lv, tr); ok(need >= T.fitMinFor(lv) && need <= T.FIT_CAP && (need >= Math.min(T.FIT_CAP, cf + T.CIRCLE_GAP) - 1e-6), k + ' 第 ' + lv + ' 關及格線 ' + need + '（圓最高 ' + cf.toFixed(2) + '）');
    let bestPass = false; for (let r = 100; r <= 210; r += 3) if (T.judge(new Array(N).fill(r), lv, tr).okFit) bestPass = true;
    ok(!bestPass || cf + T.CIRCLE_GAP > T.FIT_CAP, k + ' 第 ' + lv + ' 關：整成圓不算吻合');
  }
}
ok(T.circleFit(new Array(N).fill(T.SAMPLE_R)) > 99.9, '目標本身是圓：整成圓 100%');

// ── 解得開嗎：每次抓「差最多的那一點」往目標形狀拉（跟 api.solve 一樣）；noise＝手抖（目標差幾 px） ──
function solve(lv, noise, max) {
  const q = T.makeDough(lv, rnd); let rs = q.rs, n = 0;
  for (; n < max; n++) {
    if (T.judge(rs, lv, q.tr).ok) return { ok: true, n };
    let worst = 0; rs.forEach((r, i) => { if (Math.abs(r - q.tr[i]) > Math.abs(rs[worst] - q.tr[worst])) worst = i; });
    const target = q.tr[worst] + (rnd() * 2 - 1) * noise;
    rs = T.release(rs, T.pull(rs, worst, (target - rs[worst]) / (1 - T.SPRING), q.spread), worst, q.spread);
  }
  return { ok: T.judge(rs, lv, q.tr).ok, n };
}
const stat = (lv, noise, max, reps) => { let pass = 0, sum = 0, mx = 0; for (let i = 0; i < reps; i++) { const r = solve(lv, noise, max); if (r.ok) { pass++; sum += r.n; mx = Math.max(mx, r.n); } } return { rate: pass / reps, mean: pass ? sum / pass : 0, max: mx }; };
const rows = {};
for (const lv of [1, 5, 10, 15, 20, 25, 30, 40]) {
  const exact = stat(lv, 0, 600, 80), shaky = stat(lv, 4, 160, 80); rows[lv] = { exact, shaky };
  console.log('第 ' + lv + ' 關：準確拉 ' + (100 * exact.rate).toFixed(0) + '% 解開、平均 ' + exact.mean.toFixed(1) + ' 下（最多 ' + exact.max + '）；手抖 ±4px ' + (100 * shaky.rate).toFixed(0) + '%、平均 ' + shaky.mean.toFixed(1) + ' 下');
  ok(exact.rate === 1, '第 ' + lv + ' 關一定解得開');
  ok(shaky.rate > 0.9, '第 ' + lv + ' 關手抖也解得開');
  ok(shaky.mean < (lv <= 10 ? 30 : 60), '第 ' + lv + ' 關限時內拉得完（平均 ' + shaky.mean.toFixed(1) + ' 下）');
}
ok(rows[30].shaky.mean > rows[1].shaky.mean * 2, '高關卡要拉的次數明顯比第 1 關多');
{ let one = 0; for (let i = 0; i < 400; i++) if (solve(1 + (i % 30), 0, 1).ok) one++; ok(one === 0, '拉一下不可能就過關：' + one); }

// ── 文字 ──
{ const j = { fit: 91.2318, size: 3.1, need: 90.5, ok: false, okFit: true, okSize: true }; ok(/吻合度 91\.2318%（及格線 90\.5000%）/.test(T.whyText(j, 1)) && /大小差 3\.1000%/.test(T.whyText(j, 1)), 'whyText 有 4 位小數，及格線用這一題實際的');
  ok(/形狀不太像/.test(T.whyText({ fit: 70, size: 1, ok: false, okFit: false, okSize: true }, 5)) && /大小不對/.test(T.whyText({ fit: 99, size: 30, ok: false, okFit: true, okSize: false }, 5)) && /過關/.test(T.whyText({ fit: 99, size: 1, ok: true, okFit: true, okSize: true }, 5)), '各種說明');
  ok(T.softText(T.SPREAD_PTS[0]) !== T.softText(7) && T.softText(7) !== T.softText(T.SPREAD_PTS[1]), '提示列說明麵皮軟硬'); }
ok(T.rating(1) !== T.rating(3) && T.rating(3) !== T.rating(6) && T.rating(6) !== T.rating(10) && T.rating(10) !== T.rating(16), '評語分級');

// ── 程式裡的接線 ──
{ const rd = pth => require('fs').readFileSync(require('path').resolve(__dirname, pth), 'utf8'), src = rd('../../js/reaction_dough.js'), css = rd('../../css/games/reaction_dough.css').split(/\s+/).join(' '), boot = rd('../../js/boot.js');
  ok(/api\.fail\(\{ delay: 4200/.test(src) && /dough-miss/.test(src) && /dough-extra/.test(src) && /whyText\(j, level\)/.test(src), '失敗：寫出吻合度與大小差、畫出缺的和多的、停格夠久');
  ok(/pointerdown/.test(src) && /pointermove/.test(src) && /pull\(down\.base, down\.k, s - down\.s0, q\.spread\)/.test(src) && /release\(down\.base, rs, down\.k, q\.spread\)/.test(src) && /api\.solve = /.test(src) && /api\.wrong = /.test(src) && /api\.timer\(TIME_S \* 1000/.test(src), '拖曳邊緣＝pull、放手回彈、有時間限制、solve／wrong');
  ok(/radialGradient/.test(src) && /dough-speck/.test(src) && /dough-crease/.test(src) && /dough-shadow/.test(src) && !/filter|blur\(/.test(css), '麵皮的畫法：漸層、麵粉、皺摺、影子；不用模糊濾鏡（省電）');
  ok(!/dough-pin|擀麵棍/.test(css) && !/dough-pin/.test(src) && !/<circle[^>]*control/.test(src), '不再有擀麵棍，也不畫控制點');
  ok(/\.dough-dough \{[^}]*var\(--dgh-dough-edge\)/.test(css) && /\.dough-sample \{[^}]*var\(--dgh-sample\)/.test(css) && /\.dough-miss \{[^}]*var\(--dgh-miss\)/.test(css) && !/#[0-9a-fA-F]{3,6}\b/.test(css.replace(/\/\*[^*]*\*+(?:[^/*][^*]*\*+)*\//g, '')), '顏色都用 CSS 變數');
  ok(/pathD\(points\(q\.tr\)/.test(src), '目標形狀（虛線）用跟麵皮同一種平滑曲線畫');
  ok(boot.indexOf("'js/reaction_dough.js'") > 0 && /不規則/.test(G.rule) && /橡皮筋/.test(G.rule) && /香蕉/.test(G.rule), 'boot.js 有載入、玩法說明'); }
console.log(bad ? 'FAILED ' + bad + '（seed ' + SEED + '）' : 'ALL PASS');
