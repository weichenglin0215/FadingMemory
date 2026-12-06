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
ok(at(T.roundMinFor, T.ROUND_MIN) && at(T.sizeMaxFor, T.SIZE_MAX), '及格線隨關卡變嚴');
ok(at(T.spreadFor, T.SPREAD_PTS) && at(T.irregFor, T.IRREG) && at(T.startFracFor, T.START_FRAC), '帶動點數、不規則程度、一開始大小隨關卡改變');
ok(T.SPREAD_PTS[0] > T.SPREAD_PTS[1], '越難帶動的相鄰點越少（使用者企劃）');
for (let n = 2; n <= R0 + 2; n++) ok(T.roundMinFor(n) >= T.roundMinFor(n - 1) && T.sizeMaxFor(n) <= T.sizeMaxFor(n - 1) && T.spreadFor(n) <= T.spreadFor(n - 1) && T.irregFor(n) >= T.irregFor(n - 1) && T.startFracFor(n) <= T.startFracFor(n - 1), '單調 ' + n);
ok(N === 64, '64 個控制點（使用者企劃）');

// ── 多邊形工具 ──
function ellipse(a, b, alpha, k, cx, cy) { const out = []; for (let i = 0; i < k; i++) { const t = i / k * 2 * Math.PI, ex = a * Math.cos(t), ey = b * Math.sin(t); out.push({ x: (cx || 0) + ex * Math.cos(alpha || 0) - ey * Math.sin(alpha || 0), y: (cy || 0) + ex * Math.sin(alpha || 0) + ey * Math.cos(alpha || 0) }); } return out; }
{ const K = 96, r = 50, c = ellipse(r, r, 0, K, 0, 0); ok(near(T.area(c), 0.5 * K * r * r * Math.sin(2 * Math.PI / K), 1e-6), '圓的多邊形面積');
  ok(near(T.area([{ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 4, y: 3 }, { x: 0, y: 3 }]), 12), '長方形 4×3 面積 12');
  const sh = ellipse(60, 30, 0.6, K, 17, -9), ce = T.centroid(sh); ok(near(ce.x, 17, 1e-6) && near(ce.y, -9, 1e-6), '橢圓的重心在中心'); const rc = T.recenter(sh), c2 = T.centroid(rc); ok(near(c2.x, 0, 1e-9) && near(c2.y, 0, 1e-9) && near(T.area(rc), T.area(sh), 1e-6), 'recenter：重心移到原點、面積不變'); }
ok(near(T.roundness(ellipse(50, 50, 0, 96, 0, 0)), 100, 1e-6), '圓：圓度 100%');
ok(Math.abs(T.roundness(ellipse(55, 50, 0, 96, 0, 0)) - 95.238) < 0.05, '長短軸比 1.1 ≈ 95.24%');
{ const R = T.SAMPLE_R, A0 = Math.PI * R * R, same = ellipse(R, R, 0, 256, 0, 0), big = ellipse(R * Math.sqrt(1.1), R * Math.sqrt(1.1), 0, 256, 0, 0); ok(T.sizeDiff(same, R) < 0.05, '和樣品一樣大：大小差 ≈ 0'); ok(Math.abs(T.sizeDiff(big, R) - 10) < 0.1, '面積多 10%'); ok(near(T.sizeDiff(same, R), 100 * Math.abs(T.area(same) - A0) / A0, 1e-3), 'sizeDiff 的算法'); }

// ── 控制點與平滑曲線 ──
ok(near(T.angleOf(0), -Math.PI / 2) && near(T.angleOf(16), 0) && near(T.angleOf(32), Math.PI / 2) && near(T.angleOf(48), Math.PI), '0 號在上、16 右、32 下、48 左');
ok(T.nearestIndex(0, -100) === 0 && T.nearestIndex(100, 0) === 16 && T.nearestIndex(0, 100) === 32 && T.nearestIndex(-100, 0) === 48 && T.nearestIndex(-1, -100) === 0, '手指方向 → 控制點編號');
ok(T.circDist(0, 63) === 1 && T.circDist(63, 0) === 1 && T.circDist(10, 42) === 32 && T.circDist(5, 5) === 0, '圓周上差幾格（繞短的那邊）');
{ const rs = Array.from({ length: N }, (_, i) => 100 + i);
  for (let i = 0; i < N; i++) ok(near(T.radiusAt(rs, T.angleOf(i)), rs[i], 1e-6), 'radiusAt 在控制點上 ' + i);
  ok(near(T.radiusAt(rs, (T.angleOf(3) + T.angleOf(4)) / 2), 103.5, 1e-6), 'radiusAt 兩點之間內插'); }
{ const rs = new Array(N).fill(120), line = T.smooth(T.points(rs), 4); ok(line.length === N * 4 && T.roundness(line) > 99.95, '64 個一樣的半徑 → 平滑曲線幾乎是正圓：' + T.roundness(line).toFixed(3));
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

// ── 麵皮 ──
const ST = { n: 0, round: [200, 0], frac: [9, 0] };
for (let lv = 1; lv <= 40; lv++) for (let rep = 0; rep < 60; rep++) {
  const q = T.makeDough(lv, rnd); ST.n++;
  ok(q.rs.length === N && q.sampleR === T.SAMPLE_R && q.spread === T.spreadFor(lv) && near(q.roundMin, T.roundMinFor(lv)) && near(q.sizeMax, T.sizeMaxFor(lv)), '麵皮參數');
  ok(q.rs.every(r => r >= T.R_LO && r <= T.R_HI), '半徑在上下限內');
  const mean = q.rs.reduce((s, r) => s + r, 0) / N, hi = Math.max(...q.rs), lo = Math.min(...q.rs), mx = (hi - lo) / (hi + lo);
  ok(Math.abs(mean / (T.SAMPLE_R * T.startFracFor(lv)) - 1) < 0.01, '平均半徑＝樣品 × ' + T.startFracFor(lv));
  ok(Math.abs(mx - q.irreg) < 0.012, '最長和最短半徑的起伏 ' + (100 * mx).toFixed(1) + '%（設定 ' + (100 * q.irreg).toFixed(1) + '%）');
  const j = T.judge(q.rs, lv); ok(!j.okRound && !j.ok, '一開始一定不夠圓（' + j.round.toFixed(1) + '%）');
  ok(q.specks.length > 20 && q.specks.every(s => s.f >= 0 && s.f <= 0.9), '麵粉顆粒都在麵皮裡面');
  const f = T.area(T.points(q.rs)) / (Math.PI * q.sampleR * q.sampleR); ST.round = [Math.min(ST.round[0], j.round), Math.max(ST.round[1], j.round)]; ST.frac = [Math.min(ST.frac[0], f), Math.max(ST.frac[1], f)];
}
console.log('共 ' + ST.n + ' 張麵皮；一開始圓度 ' + ST.round[0].toFixed(1) + '～' + ST.round[1].toFixed(1) + '%、面積占樣品 ' + (100 * ST.frac[0]).toFixed(1) + '～' + (100 * ST.frac[1]).toFixed(1) + '%');
{ const a = T.makeDough(5, rnd).rs, b = T.makeDough(5, rnd).rs; ok(a.some((r, i) => Math.abs(r - b[i]) > 5), '每一張形狀不一樣'); }
// 不是橢圓：用最佳的「中心偏移＋橢圓（0、2 階）」去擬合，大部分麵皮還剩下明顯的起伏
{ let odd = 0; const M = 400; for (let i = 0; i < M; i++) { const rs = T.makeDough(10, rnd).rs; const fit = new Array(N).fill(0); for (const k of [0, 1, 2]) { let c = 0, s = 0; rs.forEach((r, n) => { c += r * Math.cos(2 * Math.PI * k * n / N); s += r * Math.sin(2 * Math.PI * k * n / N); }); rs.forEach((r, n) => { fit[n] += (k ? 2 : 1) / N * (c * Math.cos(2 * Math.PI * k * n / N) + s * Math.sin(2 * Math.PI * k * n / N)); }); } if (Math.max(...rs.map((r, n) => Math.abs(r - fit[n]))) > 5) odd++; } ok(odd / M > 0.85, '形狀不規則、不是橢圓：' + odd + '／' + M); }

// ── 判定 ──
{ const lv = R0, R = T.SAMPLE_R, flat = r => new Array(N).fill(r);
  ok(T.judge(flat(R), lv).ok, '剛好的圓：過關');
  const small = T.judge(flat(R * 0.8), lv); ok(small.okRound && !small.okSize && !small.ok, '太小：大小不對');
  const big = T.judge(flat(R * 1.25), lv); ok(big.okRound && !big.okSize, '太大：大小不對');
  const bumpy = flat(R).map((r, i) => i === 20 ? r + 40 : r); const jb = T.judge(bumpy, lv); ok(!jb.okRound, '有一個突角：圓度不夠 ' + jb.round.toFixed(2)); }

// ── 解得開嗎：每次抓「差最多的那一點」往虛線圓拉（跟 api.solve 一樣）；noise＝手抖（目標差幾 px） ──
function solve(lv, noise, max) {
  const q = T.makeDough(lv, rnd); let rs = q.rs, n = 0;
  for (; n < max; n++) {
    if (T.judge(rs, lv, q.sampleR).ok) return { ok: true, n };
    let worst = 0; rs.forEach((r, i) => { if (Math.abs(r - q.sampleR) > Math.abs(rs[worst] - q.sampleR)) worst = i; });
    const target = q.sampleR + (rnd() * 2 - 1) * noise;
    rs = T.release(rs, T.pull(rs, worst, (target - rs[worst]) / (1 - T.SPRING), q.spread), worst, q.spread);
  }
  return { ok: T.judge(rs, lv, q.sampleR).ok, n };
}
const stat = (lv, noise, max, reps) => { let pass = 0, sum = 0, mx = 0; for (let i = 0; i < reps; i++) { const r = solve(lv, noise, max); if (r.ok) { pass++; sum += r.n; mx = Math.max(mx, r.n); } } return { rate: pass / reps, mean: pass ? sum / pass : 0, max: mx }; };
const rows = {};
for (const lv of [1, 5, 10, 15, 20, 25, 30, 40]) {
  const exact = stat(lv, 0, 600, 80), shaky = stat(lv, 4, 120, 80); rows[lv] = { exact, shaky };
  console.log('第 ' + lv + ' 關：準確拉 ' + (100 * exact.rate).toFixed(0) + '% 解開、平均 ' + exact.mean.toFixed(1) + ' 下（最多 ' + exact.max + '）；手抖 ±4px ' + (100 * shaky.rate).toFixed(0) + '%、平均 ' + shaky.mean.toFixed(1) + ' 下');
  ok(exact.rate === 1, '第 ' + lv + ' 關一定解得開');
  ok(shaky.rate > 0.95, '第 ' + lv + ' 關手抖也解得開');
  ok(shaky.mean < (lv <= 10 ? 20 : 45), '第 ' + lv + ' 關限時內拉得完（平均 ' + shaky.mean.toFixed(1) + ' 下）');
}
ok(rows[30].shaky.mean > rows[1].shaky.mean * 2, '高關卡要拉的次數明顯比第 1 關多');
{ let one = 0; for (let i = 0; i < 400; i++) if (solve(1 + (i % 30), 0, 1).ok) one++; ok(one === 0, '拉一下不可能就過關：' + one); }

// ── 文字 ──
{ const j = { round: 91.2318, size: 3.1, ok: false, okRound: true, okSize: true }; ok(/圓度 91\.2318%/.test(T.whyText(j, 1)) && /大小差 3\.1000%/.test(T.whyText(j, 1)), 'whyText 有 4 位小數');
  ok(/不夠圓/.test(T.whyText({ round: 70, size: 1, ok: false, okRound: false, okSize: true }, 5)) && /大小不對/.test(T.whyText({ round: 99, size: 30, ok: false, okRound: true, okSize: false }, 5)) && /過關/.test(T.whyText({ round: 99, size: 1, ok: true, okRound: true, okSize: true }, 5)), '各種說明');
  ok(T.softText(T.SPREAD_PTS[0]) !== T.softText(7) && T.softText(7) !== T.softText(T.SPREAD_PTS[1]), '提示列說明麵皮軟硬'); }
ok(T.rating(1) !== T.rating(3) && T.rating(3) !== T.rating(6) && T.rating(6) !== T.rating(10) && T.rating(10) !== T.rating(16), '評語分級');

// ── 程式裡的接線 ──
{ const rd = pth => require('fs').readFileSync(require('path').resolve(__dirname, pth), 'utf8'), src = rd('../../js/reaction_dough.js'), css = rd('../../css/games/reaction_dough.css').split(/\s+/).join(' '), boot = rd('../../js/boot.js');
  ok(/api\.fail\(\{ delay: 4200/.test(src) && /dough-best/.test(src) && /whyText\(j, level\)/.test(src), '失敗：寫出圓度與大小差、停格夠久');
  ok(/pointerdown/.test(src) && /pointermove/.test(src) && /pull\(down\.base, down\.k, s - down\.s0, q\.spread\)/.test(src) && /release\(down\.base, rs, down\.k, q\.spread\)/.test(src) && /api\.solve = /.test(src) && /api\.wrong = /.test(src) && /api\.timer\(TIME_S \* 1000/.test(src), '拖曳邊緣＝pull、放手回彈、有時間限制、solve／wrong');
  ok(/radialGradient/.test(src) && /dough-speck/.test(src) && /dough-crease/.test(src) && /dough-shadow/.test(src) && !/filter|blur\(/.test(css), '麵皮的畫法：漸層、麵粉、皺摺、影子；不用模糊濾鏡（省電）');
  ok(!/dough-pin|擀麵棍/.test(css) && !/dough-pin/.test(src) && !/<circle[^>]*control/.test(src), '不再有擀麵棍，也不畫控制點');
  ok(/\.dough-dough \{[^}]*var\(--dgh-dough-edge\)/.test(css) && /\.dough-sample \{[^}]*var\(--dgh-sample\)/.test(css) && !/#[0-9a-fA-F]{3,6}\b/.test(css.replace(/\/\*[^*]*\*+(?:[^/*][^*]*\*+)*\//g, '')), '顏色都用 CSS 變數');
  ok(boot.indexOf("'js/reaction_dough.js'") > 0 && /不規則/.test(G.rule) && /橡皮筋/.test(G.rule), 'boot.js 有載入、玩法說明'); }
console.log(bad ? 'FAILED ' + bad + '（seed ' + SEED + '）' : 'ALL PASS');
