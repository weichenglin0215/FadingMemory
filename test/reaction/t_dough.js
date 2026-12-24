// 擀水餃皮（dough；V1.68 改用格點麵團模擬＋擀麵棍）的檢查：參數曲線、目標形狀、判定、
//   「自動擀麵一定擀得出及格」（每一種形狀）、三種棍子與接線。
const path = require('path'), fs = require('fs');
require('../../js/dough_sim.js');
const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_dough.js'); const T = G.test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const SEED = seedOf(20261223), rnd = rng(SEED);
const near = (a, b, e) => Math.abs(a - b) <= (e == null ? 1e-9 : e);
const R0 = T.RAMP_LEVELS;

// ── 難度（線性，到 RAMP_LEVELS 到頂）──
for (const [fn, pair] of [[T.fitMinFor, T.FIT_MIN], [T.sizeMaxFor, T.SIZE_MAX], [T.startSizeFor, T.START_SIZE], [T.stiffFor, T.STIFF], [T.softFor, T.SOFT]])
  ok(near(fn(1), pair[0], 0.01) && near(fn(R0), pair[1], 0.01) && near(fn(99), pair[1], 0.01), '隨關卡改變 ' + pair);
ok(T.gripFor(1) > T.gripFor(R0) && T.gripFor(R0) > 0.2, '越後面麵團越硬');
ok(T.PINS.length === 3 && T.PINS[0].r < T.PINS[1].r && T.PINS[1].r < T.PINS[2].r, '三種粗細的棍子');

// ── 目標形狀 ──
ok(T.TARGET_FROM === 3 && T.targetKindFor(1, rnd) === 'circle' && T.targetKindFor(2, rnd) === 'circle', '前兩關是圓');
{ const seen = {}; for (let i = 0; i < 2000; i++) seen[T.targetKindFor(10, rnd)] = 1; ok(T.SHAPE_KINDS.length === 11 && T.SHAPE_KINDS.every(k => seen[k]) && !seen.circle, '十一種形狀'); }
for (const k of T.SHAPE_KINDS.concat('circle')) { const tr = T.targetRadii(k, rnd); ok(tr.length === T.N && tr.every(r => r > 0.2 && isFinite(r)), k + ' 的半徑'); }

// ── 判定 ──
{ const j = T.judge({ fit: 93, size: -3 }, 1); ok(j.ok && !j.bigger && j.size === 3, '及格');
  ok(!T.judge({ fit: 50, size: 0 }, 1).ok && !T.judge({ fit: 99, size: 40 }, 1).ok, '形狀不對／大小不對');
  ok(T.fitNeed(1, 0) === T.fitMinFor(1) && T.fitNeed(1, 84) === 84 + T.CIRCLE_GAP && T.fitNeed(R0, 99) === T.FIT_CAP, '跟圓很像的形狀，及格線拉高（有上限）');
  ok(/過關/.test(T.whyText(j, 1)) && /形狀不太像/.test(T.whyText(T.judge({ fit: 10, size: 0 }, 1), 1)) && /大小不對/.test(T.whyText(T.judge({ fit: 99, size: 40 }, 1), 1)), '說明文字'); }

// ── 模擬：麵粉總量不變、麵皮不會破，每一種形狀都擀得出及格 ──
const stats = [];
const kinds = ['circle'].concat(T.SHAPE_KINDS);
const want = process.env.DOUGH_ALL ? [1, 10, 20, R0] : [1, R0];
for (const lv of want) for (const k of (lv === 1 ? ['circle'] : kinds)) {
  const sim = new global.DoughSim(), q = T.makeDough(sim, lv, rnd, k);
  const start = T.judge(sim.score(), lv, q.need);
  ok(!start.ok, k + ' 第 ' + lv + ' 關一開始不會直接及格');
  let n = 0, best = 0; for (; n < 120; n++) { const j = T.judge(sim.score(), lv, q.need); best = Math.max(best, j.fit); if (j.ok) break; T.autoStroke(sim, rnd, n); }
  const j = T.judge(sim.score(), lv, q.need);
  stats.push(lv + ' ' + k + '：需 ' + q.need + '／得 ' + j.fit + '（大小差 ' + j.size + '）' + n + ' 棍');
  ok(j.ok, '第 ' + lv + ' 關 ' + k + ' 擀得出及格：' + stats[stats.length - 1]);
  for (let i = 0; i < 12; i++) sim.relax(false);
  ok(sim.parts() === 1, k + ' 麵皮沒有破成兩塊');
  let vol = 0; for (let i = 0; i < sim.N * sim.N; i++) if (sim.F[i] < sim.C) vol += sim.H[i] * Math.max(0, Math.min(1, 0.5 - sim.F[i] / sim.C));
  ok(Math.abs(vol * sim.C * sim.C / sim.AREA - 1) < 0.15, k + ' 麵粉總量大致不變 ' + (vol * sim.C * sim.C / sim.AREA).toFixed(3));
}
console.log(stats.join('\n'));
ok(T.rating(1) !== T.rating(3) && T.rating(3) !== T.rating(6) && T.rating(6) !== T.rating(10) && T.rating(10) !== T.rating(16), '評語分級');

// ── 接線 ──
{ const rd = p => fs.readFileSync(path.resolve(__dirname, p), 'utf8'), src = rd('../../js/reaction_dough.js'), css = rd('../../css/games/reaction_dough.css'), boot = rd('../../js/boot.js'), sw = rd('../../sw.js');
  ok(/new DoughSim\(\)/.test(src) && /sim\.push\(/.test(src) && /GLX\(cv\)/.test(src) && /api\.solve = /.test(src) && /api\.wrong = /.test(src) && /api\.timer\(TIME_S \* 1000/.test(src), '用模擬推麵團、WebGL 畫面、時間限制');
  ok(boot.indexOf("'js/glx.js', 'js/dough_sim.js', 'js/reaction_dough.js'") > 0 && sw.indexOf("'js/dough_sim.js'") > 0 && sw.indexOf("'js/glx.js'") > 0, 'boot.js、sw.js 有載入');
  ok(!/#[0-9a-fA-F]{3,6}\b/.test(css.replace(/\/\*[\s\S]*?\*\//g, '')), '顏色都用 CSS 變數');
  ok(/擀麵棍/.test(G.rule) && /三種粗細/.test(G.rule), '玩法說明'); }
console.log(bad ? 'FAILED ' + bad + '（seed ' + SEED + '）' : 'ALL PASS');
