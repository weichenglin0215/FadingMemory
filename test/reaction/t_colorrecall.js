const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_colorrecall.js'); const T = G.test; const CS = global.ColorSense;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const near = (a, b, e) => Math.abs(a - b) < (e || 1e-9);
const SEED = seedOf(20261009); const rnd = rng(SEED);

// ── 出題：三種屬性都出現、目標位置與起始位置、兩邊都調得出來（V1.63.0.0：橫條刻度改成人眼色差 ΔE00）──
const dimSeen = {}; const ST = { tgtZero: 0, startMin: 1e9, startMax: 0, linErr: 0, linWorst: null, endErr: 0, n: 0, t0Lo: 0, t0Hi: 0, other: 0 };
for (let i = 0; i < 900; i++) {
  const q = T.makeRound(rnd); dimSeen[q.dim] = (dimSeen[q.dim] || 0) + 1; ST.n++;
  ok(q.t0 >= T.T0_RANGE[0] && q.t0 <= T.T0_RANGE[1], '目標位置 t0 在範圍內 ' + q.t0);
  if (q.t0 < 0.5) ST.t0Lo++; else ST.t0Hi++;
  const l = CS.toLch(q.target);
  ok(l.L >= T.TARGET_L[0] - 1 && l.L <= T.TARGET_L[1] + 1 && l.C >= T.TARGET_C[0] - 1.5 && l.C <= T.TARGET_C[1] + 1.5, '目標色在中間明度、中等彩度：L ' + l.L.toFixed(2) + ' C ' + l.C.toFixed(2));
  if (T.diffAt(q, q.t0) === 0) ST.tgtZero++;
  ok(q.start >= 0 && q.start <= 1, '起始位置在橫條上 ' + q.start);
  const gap = Math.abs(q.start - q.t0) * T.SPAN; ok(gap >= T.START_GAP[0] - 1e-6 && gap <= T.START_GAP[1] + 1e-6, '起始離目標 ' + T.START_GAP + ' 個 ΔE00：' + gap.toFixed(3));
  const sd = T.diffAt(q, q.start); ST.startMin = Math.min(ST.startMin, sd); ST.startMax = Math.max(ST.startMax, sd);
  // 橫條是「色差」的尺：任何位置，畫面上的色差 ≈ 離目標的橫條距離 × SPAN（8 位元四捨五入的誤差 < 0.8）
  for (const t of [0, 0.1, 0.3, 0.5, 0.7, 0.9, 1]) {
    const want = Math.abs(t - q.t0) * T.SPAN, got = T.diffAt(q, t), e = Math.abs(got - want);
    if (e > ST.linErr) { ST.linErr = e; ST.linWorst = [q.dim, t, want.toFixed(3), got.toFixed(3)]; }
  }
  // 只改被考的那一個屬性
  const c = T.colorAt(q, q.start), lc = CS.toLch(c);
  const moved = [Math.abs(lc.L - l.L) > 1e-6, Math.abs(lc.C - l.C) > 1e-6, Math.abs(((lc.h - l.h + 540) % 360) - 180) > 1e-6];
  ok(moved[['light', 'chroma', 'hue'].indexOf(q.dim)] && moved.filter(Boolean).length === 1, '只改被考的屬性 ' + q.dim + ' ' + moved);
  // 兩端都顯示得出來（不會卡在色域外變成一片同色）
  ok(CS.inGamut(T.colorAt(q, 0)) && CS.inGamut(T.colorAt(q, 1)), '橫條兩端的顏色螢幕顯示得出來');
}
ok(T.DIMS.join() === 'light,chroma,hue' && T.DIMS.every(d => dimSeen[d] > 240), '三個屬性平均出現 ' + JSON.stringify(dimSeen));
ok(ST.tgtZero === ST.n, '橫條停在目標位置時色差＝0：' + ST.tgtZero + '/' + ST.n);
ok(ST.startMin > T.TOL[0] + 0.5, '一開始一定超過第 1 關的容許值：起始色差最小 ' + ST.startMin.toFixed(3));
ok(ST.linErr < 0.8, '畫面上的色差跟橫條距離一致（最大誤差 ' + ST.linErr.toFixed(3) + '，' + JSON.stringify(ST.linWorst) + '）');
ok(ST.t0Lo > ST.n * 0.4 && ST.t0Hi > ST.n * 0.4, '目標位置左右都有：' + ST.t0Lo + '／' + ST.t0Hi);
console.log('起始色差 ' + ST.startMin.toFixed(2) + '～' + ST.startMax.toFixed(2) + '；橫條線性度最大誤差 ' + ST.linErr.toFixed(3) + ' ΔE00；三屬性 ' + JSON.stringify(dimSeen));
ok(T.makeRound(rnd, 'chroma').dim === 'chroma', '指定屬性');
// 三種屬性「同樣的橫條距離＝同樣的色差」：這就是玩家要的「難度一樣」
{ const mean = {}; for (const dim of T.DIMS) { let s = 0; for (let i = 0; i < 150; i++) { const q = T.makeRound(rnd, dim); const t = q.t0 + (q.t0 < 0.5 ? 0.2 : -0.2); s += T.diffAt(q, t); } mean[dim] = s / 150; }
  const v = Object.values(mean); ok(Math.max(...v) - Math.min(...v) < 0.15 && v.every(x => near(x, 0.2 * T.SPAN, 0.2)), '拖同樣距離，三種屬性的平均色差一樣（≈ ' + (0.2 * T.SPAN) + '）：' + JSON.stringify(mean)); }
// 時間
{ const t0 = Date.now(); for (let i = 0; i < 300; i++) T.makeRound(rnd); const per = (Date.now() - t0) / 300; ok(per < 25, '出題夠快：' + per.toFixed(2) + ' 毫秒'); console.log('出題平均 ' + per.toFixed(2) + ' 毫秒'); }

// ── 關卡制（V1.57.2.0 玩家意見：改成關卡制；以前是單回合、成績＝ΔE 越小越好）──
ok(G.score.better === 'max' && G.score.decimals === 0 && G.score.format === '{v} 關' && G.score.label === '關卡' && G.score.min === 1 && G.score.max === T.MAX_LEVEL, '成績改成「通過幾關」（越大越好）：' + JSON.stringify(G.score));
ok(T.RAMP_LEVELS === 30 && T.tolFor(1) === T.TOL[0] && T.tolFor(T.RAMP_LEVELS) === T.TOL[1] && T.tolFor(T.RAMP_LEVELS + 50) === T.TOL[1], '容許色差 ' + T.TOL + '：第 1 關 ' + T.TOL[0] + ' → 第 ' + T.RAMP_LEVELS + ' 關 ' + T.TOL[1] + '（之後維持）');
{ const d = []; for (let n = 2; n <= T.RAMP_LEVELS; n++) { ok(T.tolFor(n) <= T.tolFor(n - 1), '容許色差單調變小 ' + n); d.push(T.tolFor(n - 1) - T.tolFor(n)); } ok(Math.max(...d) - Math.min(...d) <= 0.011, '容許色差線性縮小：每關 −' + Math.min(...d).toFixed(3) + '～−' + Math.max(...d).toFixed(3)); }
ok(T.TOL[1] >= 1 && T.TOL[0] > T.TOL[1], '容許色差越後面越小、最嚴也不小於 1（人眼剛好分得出的程度）');
// 評語依通過關數分級
ok(T.rating(1) !== T.rating(3) && T.rating(3) !== T.rating(7) && T.rating(7) !== T.rating(12) && T.rating(12) !== T.rating(20), '評語分級（依通過幾關）');
// 接線：過關／失敗用 api.pass／api.fail（不再有 api.finish）、單回合骨架換成 kit.run、舊的最佳紀錄（ΔE）第一次進來清掉
{ const rd = p => require('fs').readFileSync(require('path').resolve(__dirname, p), 'utf8'), src = rd('../../js/reaction_colorrecall.js'), code = src.replace(/\/\*[\s\S]*?\*\//g, '');
  ok(/kit\.run\(root, ctx, \{/.test(code) && !/kit\.single\(/.test(code) && !/api\.finish\(/.test(code) && /maxLevel: MAX_LEVEL/.test(code), '用闖關骨架 kit.run（不再是 kit.single／api.finish）');
  ok(/var pass = real <= tol \+ 1e-12;/.test(code) && /api\.pass\(\{ delay: 200 \}\)/.test(code) && /api\.fail\(\{ delay: 500, lines:/.test(code), '色差 ≤ 這一關的容許值 → api.pass；超過 → api.fail');
  ok(/tol = tolFor\(level\)/.test(code) && /makeRound\(api\.rand\)/.test(code) && /容許色差 ≤ ' \+ tol\.toFixed\(4\)/.test(code), '每一關用自己的容許色差、題目用 api.rand、畫面上寫出容許色差');
  ok(/Reaction\.bestKey\(ID\) \+ '\.levels'/.test(code) && /UI\.store\.set\(Reaction\.bestKey\(ID\), null\)/.test(code) && /\.sync', false\)/.test(code), '成績單位改了：舊的最佳紀錄（ΔE）第一次進來清掉（含 .sync 記號），只清一次');
  ok(/api\.solve = function/.test(code) && /api\.wrong = function/.test(code) && !/G\.debug/.test(code), 'solve／wrong 掛在 api 上（kit.run 的 debug 會呼叫它們）');
  ok(/msg\.classList\.add\('colorrecall-msg--on'\)/.test(code) && /過關！/.test(code), '數字停住後，畫面寫出過關／超過容許範圍');
  ok(/過關|容許範圍/.test(G.rule) && /一關比一關小/.test(G.rule) && /人眼色差/.test(G.rule), '玩法說明提到容許範圍一關比一關小、用人眼色差');
  ok(/js\/color_sense\.js/.test(rd('../../js/boot.js')), 'boot.js 有載入共用色差工具'); }
// V1.27：揭曉動畫：兩塊靠攏併齊（右塊多蓋 1px）、去掉相鄰的白框線、下方大字從 0.0000 升到最後的色差，停 1.5 秒才結算
{ const a = T.joinPos(0), b = T.joinPos(1), W2 = 216;
  ok(a.l === 10 && a.r === 246 && b.l === 20 && b.r === 235, '靠攏的起點與終點');
  ok(b.l + W2 - b.r === 1, '併齊：右塊多蓋左塊 1px（不露細縫）');
  for (let k = 0; k <= 20; k++) { const p = T.joinPos(k / 20); ok(p.l >= 10 && p.l <= 20 && p.r <= 246 && p.r >= 235, '位置在範圍內'); }
  ok(T.fmtDe(0) === 'ΔE 0.0000' && T.fmtDe(12.34567) === 'ΔE 12.3457' && T.fmtDe(3.1) === 'ΔE 3.1000', '數字格式 ΔE X.XXXX');
  ok(T.HOLD_MS === 1500 && T.COUNT_MS >= 1500 && T.JOIN_MS >= 500, '動畫時間');
  const src = require('fs').readFileSync(require('path').resolve(__dirname, '../../js/reaction_colorrecall.js'), 'utf8'), css = require('fs').readFileSync(require('path').resolve(__dirname, '../../css/games/reaction_colorrecall.css'), 'utf8');
  ok(src.indexOf("left.classList.add('colorrecall-block--join-l'); right.classList.add('colorrecall-block--join-r');") > 0 && /\.colorrecall-block--join-l \{\s*border-right-width: 0;/.test(css) && /\.colorrecall-block--join-r \{\s*border-left-width: 0;/.test(css), '左圖去掉右邊白框、右圖去掉左邊白框');
  ok(src.indexOf('big.textContent = fmtDe(real * e)') > 0 && src.indexOf('my.after(HOLD_MS') > src.indexOf('big.textContent = fmtDe(real * e)'), '大字從 0 升到色差，停住後才結算'); }
// 玩家意見（V1.57.2.0）：橘色圓鈕要跟手指一對一（以前用 kit.dragDamp 打折，圓鈕比手指少動、像延遲）
{ const x0 = 46, W = 380;
  // 按在圓鈕正中央（off＝0）：圓鈕中心就在手指底下
  ok(near(T.tAtFinger(x0 + 0.3 * W, 0, x0, W), 0.3) && near(T.tAtFinger(x0, 0, x0, W), 0) && near(T.tAtFinger(x0 + W, 0, x0, W), 1), '手指在 x → 圓鈕中心就在 x（橫條兩端、中間都對）');
  // 按在圓鈕邊緣（off＝12px）：保持相對位置，按下去那一刻圓鈕不會跳
  ok(near(T.tAtFinger(x0 + 0.5 * W + 12, 12, x0, W), 0.5), '按在圓鈕邊緣：按下去那一刻圓鈕不動，之後保持相對位置');
  // 手指移動 d px，圓鈕就移動 d px（不管快慢）
  let allEq = true; for (let k = 0; k < 200; k++) { const off = (rnd() - 0.5) * 60, a = 100 + rnd() * 200, d = (rnd() - 0.5) * 80, t1 = T.tAtFinger(a, off, x0, W), t2 = T.tAtFinger(a + d, off, x0, W); if (t1 > 0 && t1 < 1 && t2 > 0 && t2 < 1 && !near((t2 - t1) * W, d, 1e-6)) allEq = false; }
  ok(allEq, '手指移動 d px，圓鈕就移動 d px（一對一，沒有打折）');
  ok(T.tAtFinger(x0 - 50, 0, x0, W) === 0 && T.tAtFinger(x0 + W + 50, 0, x0, W) === 1, '手指拖出橫條兩端：圓鈕停在端點');
  const rd = p => require('fs').readFileSync(require('path').resolve(__dirname, p), 'utf8'), code = rd('../../js/reaction_colorrecall.js').replace(/\/\*[\s\S]*?\*\//g, '');
  ok(!/kit\.dragDamp\(/.test(code) && /tAtFinger\(pt\.x, grab\.off, x0, TRACK_W\)/.test(code) && /tAtFinger\(kit\.localPt\(e, stage\)\.x, grab\.off, x0, TRACK_W\)/.test(code), '拖曳不再用 kit.dragDamp（打折），按下與移動都用 tAtFinger（圓鈕黏在手指底下）');
  ok(/closest\('button'\)/.test(code) && /pointerup/.test(code) && /pointercancel/.test(code), '按鈕（◀ ▶ 確定）自己處理、不當拖曳；放開或被系統取消都結束拖曳'); }
console.log(bad ? 'FAILED ' + bad + '（seed ' + SEED + '）' : 'ALL PASS');
