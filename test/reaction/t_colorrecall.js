const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_colorrecall.js'); const T = G.test; const CS = global.ColorSense;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const near = (a, b, e) => Math.abs(a - b) < (e || 1e-9);
const SEED = seedOf(20261009); const rnd = rng(SEED);

// ── 出題：第 10 關以前只考一項，第 11 關起加上兩項一起考；目標色、起始色──
const dimSeen = {}; const ST = { tgtZero: 0, startMin: 1e9, startMax: 0, n: 0 };
const same = (a, b) => Math.abs(a - b) < 1e-9;
const changed = (a, b) => ['L', 'C', 'h'].filter(k => !same(a[k], b[k]));
ok(T.dimsFor(1).join() === 'light,chroma,hue' && T.dimsFor(T.COMBO_FROM - 1).join() === 'light,chroma,hue' && T.dimsFor(T.COMBO_FROM).join() === 'light,chroma,hue,lc,lh', '第 ' + T.COMBO_FROM + ' 關起才考兩項');
const rounds = [];
for (let i = 0; i < 900; i++) {
  const level = 1 + (i % 30);
  const q = T.makeRound(rnd, null, level); dimSeen[q.dim] = (dimSeen[q.dim] || 0) + 1; ST.n++; rounds.push(q);
  ok(T.dimsFor(level).includes(q.dim), '這一關抽得到的題目 ' + level + ' ' + q.dim);
  const l = CS.toLch(q.target);
  ok(l.L >= T.TARGET_L[0] - 1 && l.L <= T.TARGET_L[1] + 1 && l.C >= T.TARGET_C[0] - 1.5 && l.C <= T.TARGET_C[1] + 1.5, '目標色在中間明度：L ' + l.L.toFixed(2) + ' C ' + l.C.toFixed(2));
  if (T.diffOf(q, q.ans) === 0) ST.tgtZero++;
  const sd = T.diffOf(q, q.start); ST.startMin = Math.min(ST.startMin, sd); ST.startMax = Math.max(ST.startMax, sd);
  ok(changed(q.ans, q.start).every(k => T.DIM_ATTRS[q.dim].includes(k)), '起始色只有被考的項目不一樣 ' + q.dim + ' ' + changed(q.ans, q.start));
  ok(q.start.L >= T.L_LIMIT[0] - 1e-6 && q.start.L <= T.L_LIMIT[1] + 1e-6 && q.start.C >= T.C_MIN - 1e-6, '起始色在調得到的範圍');
}
ok(Object.keys(dimSeen).length === 5 && T.DIMS.every(d => dimSeen[d] > 150), '五種題目都出現 ' + JSON.stringify(dimSeen));
ok(ST.tgtZero === ST.n, '調到目標時色差＝0：' + ST.tgtZero + '/' + ST.n);
ok(ST.startMin > T.TOL[0] + 0.5, '一開始一定超過第 1 關的容許值：起始色差最小 ' + ST.startMin.toFixed(3));
console.log('起始色差 ' + ST.startMin.toFixed(2) + '～' + ST.startMax.toFixed(2) + '；題目分布 ' + JSON.stringify(dimSeen));
ok(T.makeRound(rnd, 'chroma').dim === 'chroma', '指定題目');
// 時間
{ const t0 = Date.now(); for (let i = 0; i < 300; i++) T.makeRound(rnd, null, 20); const per = (Date.now() - t0) / 300; ok(per < 25, '出題夠快：' + per.toFixed(2) + ' 毫秒'); console.log('出題平均 ' + per.toFixed(2) + ' 毫秒'); }

// ── 顏料（玩家意見 2026-12：橫條改成油畫顏料；每一種顏料只改它負責的項目，不會混成灰色，一定調得回目標）──
ok(T.PALETTE.light.join() === 'black,white' && T.PALETTE.chroma.join() === 'gray,vivid' && T.PALETTE.hue.length === 7 && T.PALETTE.lc.join() === 'black,white,vivid' && T.PALETTE.lh.length === 9, '各題目的顏料');
ok(T.BLOB_SCALE[0] > 0 && T.BLOB_SCALE[0] < 1 && T.BLOB_SCALE[1] > 1, '顏料大小有下限與上限 ' + T.BLOB_SCALE);
{ let wrong = 0, gray = 0, range = 0, over = 0, n = 0;
  for (const q of rounds) {
    let st = q.start; const keys = T.PALETTE[q.dim];
    for (let k = 0; k < 40; k++) {
      const key = keys[Math.floor(rnd() * keys.length)], scale = T.BLOB_SCALE[0] + rnd() * (T.BLOB_SCALE[1] - T.BLOB_SCALE[0]);
      const next = T.addBlob(q, st, key, scale); n++;
      if (!changed(st, next).every(a => T.DIM_ATTRS[q.dim].includes(a))) wrong++;
      if (T.colorOf(next).a ** 2 + T.colorOf(next).b ** 2 < (T.C_MIN - 0.6) ** 2) gray++;
      if (next.L < T.L_LIMIT[0] - 0.01 || next.L > T.L_LIMIT[1] + 0.01) range++;
      if (CS.deltaE00(T.colorOf(st), T.colorOf(next)) > T.BLOB_DE * scale * scale * 1.5 + 0.3) over++;
      st = next;
    }
  }
  ok(wrong === 0, '顏料只改它負責的項目（明度題不動彩度…）：違規 ' + wrong + '/' + n);
  ok(gray === 0, '怎麼加都不會變成灰色（彩度 ≥ ' + T.C_MIN + '）：違規 ' + gray);
  ok(range === 0, '明度不會超出 ' + T.L_LIMIT + '：違規 ' + range);
  ok(over === 0, '一坨顏料改變的量不超過設定：違規 ' + over); }
// 大坨改得多、小坨改得少
{ const q = T.makeRound(rnd, 'light'); const key = q.start.L > q.ans.L ? 'black' : 'white';
  const d = s => CS.deltaE00(T.colorOf(q.start), T.colorOf(T.addBlob(q, q.start, key, s)));
  ok(d(T.BLOB_SCALE[1]) > d(1) && d(1) > d(T.BLOB_SCALE[0]) && Math.abs(d(1) - T.BLOB_DE) < 0.35, '顏料大小 ↔ 改變量：' + [d(T.BLOB_SCALE[0]), d(1), d(T.BLOB_SCALE[1])].map(v => v.toFixed(2))); }
// 一定調得回目標：每次抽一個大小，挑最能靠近目標的顏料（都沒有幫助就不點），要能調到最嚴的容許色差以內
{ const fails = {}; let worst = 0, taps = 0;
  for (const q of rounds) {
    let st = q.start, best = T.diffOf(q, st), k = 0;
    for (; k < 60 && best > T.TOL[1]; k++) {
      const scale = T.BLOB_SCALE[0] + rnd() * (T.BLOB_SCALE[1] - T.BLOB_SCALE[0]);
      for (const key of T.PALETTE[q.dim]) { const next = T.addBlob(q, st, key, scale), d = T.diffOf(q, next); if (d < best) { best = d; st = next; } }
    }
    taps += k; worst = Math.max(worst, best);
    if (best > T.TOL[1]) fails[q.dim] = (fails[q.dim] || 0) + 1;
  }
  const nf = Object.values(fails).reduce((a, b) => a + b, 0);
  ok(nf === 0, '每一題都調得回目標（≤ ' + T.TOL[1] + '）：失敗 ' + JSON.stringify(fails) + '，最差 ' + worst.toFixed(3));
  console.log('自動調色平均 ' + (taps / rounds.length).toFixed(1) + ' 次，最差色差 ' + worst.toFixed(3)); }
// 慢慢混勻（做法跟奶茶調色一樣：一階延遲）
{ const a = { L: 50, C: 30, h: 350 }, b = { L: 60, C: 30, h: 10 };
  const m = T.lagState(a, b, T.MIX_TAU, T.MIX_TAU);
  ok(Math.abs(m.L - (50 + 10 * (1 - Math.exp(-1)))) < 1e-9 && m.C === 30 && (m.h > 350 || m.h < 10), '一階延遲，色相走短邊');
  ok(T.lagState(a, b, 3 * T.MIX_TAU, T.MIX_TAU).L > 59.4, '約 3 倍時間常數混到 95%');
  ok(T.RUB_TAU < T.MIX_TAU && T.lagState(a, b, 0.2, T.RUB_TAU).L > T.lagState(a, b, 0.2, T.MIX_TAU).L, '塗抹混得比較快'); }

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
  ok(/tol = tolFor\(level\)/.test(code) && /makeRound\(api\.rand, null, level\)/.test(code) && /容許色差 ≤ ' \+ tol\.toFixed\(4\)/.test(code), '每一關用自己的容許色差、題目用 api.rand、畫面上寫出容許色差');
  ok(/Reaction\.bestKey\(ID\) \+ '\.levels'/.test(code) && /UI\.store\.set\(Reaction\.bestKey\(ID\), null\)/.test(code) && /\.sync', false\)/.test(code), '成績單位改了：舊的最佳紀錄（ΔE）第一次進來清掉（含 .sync 記號），只清一次');
  ok(/api\.solve = function/.test(code) && /api\.wrong = function/.test(code) && !/G\.debug/.test(code), 'solve／wrong 掛在 api 上（kit.run 的 debug 會呼叫它們）');
  ok(/msg\.classList\.add\('colorrecall-msg--on'\)/.test(code) && /過關！/.test(code), '數字停住後，畫面寫出過關／超過容許範圍');
  ok(/過關|容許範圍/.test(G.rule) && /一關比一關小/.test(G.rule) && /人眼色差/.test(G.rule), '玩法說明提到容許範圍一關比一關小、用人眼色差');
  ok(/js\/color_sense\.js/.test(rd('../../js/boot.js')) && /js\/glx\.js/.test(rd('../../js/boot.js')) && /js\/milk_fluid\.js/.test(rd('../../js/boot.js')), 'boot.js 有載入共用色差工具與顏料流體'); }
// V1.73：變色龍躲貓貓（使用者指定的版面）：兩隻變色龍上下移到同一個位置合成一隻；上面只留左半、下面只留右半；左右微調鈕取消
{ const a = T.joinPos(0), b = T.joinPos(1);
  ok(a.t === T.JOIN_FROM.t && a.b === T.JOIN_FROM.b && a.b - a.t >= 200 && b.t === b.b, '合併：從一上一下移到同一個位置');
  for (let k = 0; k <= 20; k++) { const p = T.joinPos(k / 20); ok(p.t >= a.t && p.t <= b.t && p.b <= a.b && p.b >= b.b, '位置在範圍內'); }
  ok(T.fmtDe(0) === 'ΔE 0.0000' && T.fmtDe(12.34567) === 'ΔE 12.3457' && T.fmtDe(3.1) === 'ΔE 3.1000', '數字格式 ΔE X.XXXX');
  ok(T.HOLD_MS === 1500 && T.COUNT_MS >= 1500 && T.JOIN_MS >= 500, '動畫時間');
  const src = require('fs').readFileSync(require('path').resolve(__dirname, '../../js/reaction_colorrecall.js'), 'utf8');
  ok(/quiz\.cut\(-1, e\); mineC\.cut\(1,/.test(src), '上面留左半、下面留右半');
  ok(!/colorrecall-nudge/.test(src), '左右微調鈕已取消');
  ok(src.indexOf('big.textContent = fmtDe(real * e)') > 0 && src.indexOf('my.after(HOLD_MS') > src.indexOf('big.textContent = fmtDe(real * e)'), '大字從 0 升到色差，停住後才結算'); }
// 玩家意見 2026-12：沒有橫條了，改成點顏料、塗抹
{ const rd = p => require('fs').readFileSync(require('path').resolve(__dirname, p), 'utf8'), code = rd('../../js/reaction_colorrecall.js').replace(/\/\*[\s\S]*?\*\//g, '');
  ok(!/colorrecall-track|colorrecall-knob|tAtFinger/.test(code), '橫條已取消');
  ok(/colorrecall-blob/.test(code) && /pointermove/.test(code) && /pointerup/.test(code) && /pointercancel/.test(code), '顏料按鈕＋在變色龍身上塗抹');
  ok(/pending\.forEach\(land\)/.test(code), '交卷時，還在空中的顏料也算');
  ok(/顏料/.test(G.rule) && /塗抹/.test(G.rule), '玩法說明提到顏料與塗抹'); }
console.log(bad ? 'FAILED ' + bad + '（seed ' + SEED + '）' : 'ALL PASS');
