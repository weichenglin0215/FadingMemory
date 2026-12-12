const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_area.js'); const T = G.test;
let bad = 0, total = 0; const ok = (c, m) => { total++; if (!c) { bad++; if (bad < 30) console.log('FAIL', m); } };
const SEED = seedOf(20261009); const rnd = rng(SEED);
const W = 472, H = 690;                                  // 遊戲區（資訊區下面）的大約尺寸；高度比實際略小，檢查得比較嚴
const ANSWERS = T.ANS_FROM.map(a => a[0]);
const ALL = Array.from(new Set(T.KINDS.concat(ANSWERS)));

// ① 每一種形狀：給定目標面積，算出的形狀面積要等於它（多邊形用鞋帶公式、圓用 πr²）；中心＝外框正中央
for (const kind of ALL) {
  for (const A of [1, 6400, 12100, 25600]) {
    const sh = T.shapeOf(kind, A);
    ok(Math.abs(T.areaOf(sh) - A) < 1e-6 * A, kind + ' 面積 ' + A + ' → ' + T.areaOf(sh));
    const pts = sh.kind === 'circle' ? [[-sh.r, -sh.r], [sh.r, sh.r]] : sh.pts;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), e = 1e-6 * Math.sqrt(A);
    ok(Math.abs(Math.min(...xs) + Math.max(...xs)) < e && Math.abs(Math.min(...ys) + Math.max(...ys)) < e, kind + ' 外框中心在 (0,0)');
    ok(Math.abs(Math.max(...xs) - sh.hw) < e && Math.abs(Math.max(...ys) - sh.hh) < e, kind + ' 外框半寬半高');
  }
  // 大小是等比例的：面積 4 倍（邊長 2 倍）→ 外框 2 倍（手柄位置才能用 per × s 算）
  const a = T.shapeOf(kind, 1), b = T.shapeOf(kind, 4);
  ok(Math.abs(b.hw - 2 * a.hw) < 1e-9 && Math.abs(b.hh - 2 * a.hh) < 1e-9, kind + ' 等比例縮放');
}
ok(T.shapeOf('pentagon', 100).pts.length === 5 && T.shapeOf('square', 100).pts.length === 4 && T.shapeOf('square', 100).hw === 5, '五角形 5 個頂點、正方形邊長＝√面積');

// ② 難度曲線：第 1 關 → 到頂，之後不再變
ok(T.tolFor(1) === T.TOL[0] && T.tolFor(T.RAMP_LEVELS) === T.TOL[1] && T.tolFor(T.MAX_LEVEL) === T.TOL[1], '容許面積差 ' + T.TOL);
ok(T.sepFor(1) === 0 && T.sepFor(T.RAMP_LEVELS) === T.SEP[1], '第 1 關兩個圖形中心重疊、到頂時分開 ' + T.SEP[1] + 'px');
ok(T.timeFor(1) === T.TIME_S[0] && T.timeFor(T.RAMP_LEVELS) === T.TIME_S[1], '時間限制 ' + T.TIME_S);
for (let lv = 2; lv <= T.MAX_LEVEL; lv++) ok(T.tolFor(lv) <= T.tolFor(lv - 1) && T.sepFor(lv) >= T.sepFor(lv - 1) && T.timeFor(lv) <= T.timeFor(lv - 1), '第 ' + lv + ' 關不會變簡單');
// 「差 20% 竟然是大學」：現在成績是關卡，每一關都要在容許範圍內
ok(T.tolFor(1) <= 15 && T.tolFor(15) < 10, '第 15 關（大學門檻）要差不到 10% 才過得去：' + T.tolFor(15));
ok(G.score.better === 'max' && G.score.min === 1 && G.score.max === T.MAX_LEVEL && !G.score.st, '成績規格是關卡');

// ③ 「你的圖形」：低關卡只有正方形，之後慢慢增加；解鎖那一關一定出新的
ok(T.answerKinds(1).join() === 'square' && T.answerKinds(7).join() === 'square', '低關卡只有正方形');
ok(ANSWERS.join() === 'square,circle,triangle,pentagon', '之後依序加圓形、三角形、五角形');
for (const [kind, from] of T.ANS_FROM) {
  if (from > 1) for (let i = 0; i < 50; i++) ok(T.makeRound(from, rnd).ans === kind, '第 ' + from + ' 關一定出 ' + kind);
  for (let i = 0; i < 100; i++) ok(T.makeRound(Math.max(1, from - 1), rnd).ans !== kind || from === 1, kind + ' 解鎖前不會出現');
}

// ④ 出題：5000 題
const seen = {}, seenAns = {}; let minDev = 9, ups = 0, downs = 0, minWide = 9, maxWide = 0;
for (let i = 0; i < 5000; i++) {
  const lv = 1 + Math.floor(rnd() * 45), c = T.makeRound(lv, rnd, W); seen[c.kind] = (seen[c.kind] || 0) + 1; seenAns[c.ans] = (seenAns[c.ans] || 0) + 1;
  ok(c.kind !== c.ans, '題目和你的圖形不同種 ' + c.kind);
  ok(Math.abs(c.sAns * c.sAns - c.A) < 1e-6, 'sAns²=A');
  // V1.65 玩家意見：圖形盡量放大——兩個圖形（面積相同時）比較寬的那一個，寬度是舞台寬的 85～90%
  const wT = 2 * T.shapeOf(c.kind, c.A).hw, wM = 2 * T.shapeOf(c.ans, c.A).hw, wide = Math.max(wT, wM) / W;
  minWide = Math.min(minWide, wide); maxWide = Math.max(maxWide, wide);
  ok(wide >= T.STAGE_FRAC[0] - 1e-9 && wide <= T.STAGE_FRAC[1] + 1e-9, '比較寬的圖形佔舞台寬 ' + (wide * 100).toFixed(1) + '%（要 ' + T.STAGE_FRAC.map(x => x * 100) + '%）');
  ok(c.s0 >= T.SQ_MIN && c.s0 <= c.sMax + 1e-9 && c.sAns <= c.sMax + 1e-9, '起始與答案都在可拖範圍內 ' + c.s0);
  ok(2 * T.shapeOf(c.ans, c.s0 * c.s0).hw <= W - 2 * T.EDGE + 1e-6, '你的圖形最大也不會超出舞台左右邊');
  if (c.s0 > c.sAns) ups++; else downs++;
  ok(!T.judge(c.s0, c), '起始大小一定不過關（第 ' + lv + ' 關：差 ' + T.errPct(c.s0, c.A).toFixed(4) + '%）');
  ok(T.judge(c.sAns, c) && T.judge(c.sAns * Math.sqrt(1 + c.tol / 100 - 1e-6), c) && !T.judge(c.sAns * Math.sqrt(1 + c.tol / 100 + 1e-3), c) && !T.judge(c.sAns * Math.sqrt(1 - c.tol / 100 - 1e-3), c), '容許範圍的邊界');
  minDev = Math.min(minDev, Math.abs(c.s0 / c.sAns - 1));
}
ok(minDev >= 0.09, '起始大小離答案至少 9%（再近就可能直接在容許範圍內）：' + minDev);
ok(downs > 2000 && ups > 100, '起始有明顯太小的、也有（放得下時）太大的：太小 ' + downs + '／太大 ' + ups);
ok(minWide >= 0.85 - 1e-9 && maxWide <= 0.9 + 1e-9, '最寬的圖形寬度 85～90% 舞台寬：' + minWide.toFixed(3) + '～' + maxWide.toFixed(3));
ok(T.KINDS.every(k => seen[k] > 450), '題目圖形都常出現 ' + JSON.stringify(seen));
ok(ANSWERS.every(k => seenAns[k] > 300), '四種「你的圖形」都常出現 ' + JSON.stringify(seenAns));

// ⑤ 版面（V1.65）：題目圖形貼著上緣、你的圖形在下面；兩個圖形在答案大小時整個在畫面內、不蓋到「確定」按鈕；手柄抓得到
for (const lv of [1, 8, 15, 30]) for (let i = 0; i < 300; i++) {
  const c = T.makeRound(lv, rnd, W), tg = T.shapeOf(c.kind, c.A), per = T.shapeOf(c.ans, 1), hhM = per.hh * c.sAns;
  const L = T.layout(W, H, c.sep, tg.hh, hhM);
  ok(L.cx === W / 2 && Math.abs(L.targetY - tg.hh - T.TOP_PAD) < 1e-9, '第 ' + lv + ' 關題目圖形的上緣貼著畫面上方（' + T.TOP_PAD + 'px）');
  ok(L.mineY >= L.targetY - 1e-9 && L.mineY - L.targetY <= c.sep + 1e-9, '你的圖形在題目下面、相距不超過 ' + c.sep);
  ok(L.cx - tg.hw >= 0 && L.cx + tg.hw <= W && L.targetY - tg.hh >= 0 && L.targetY + tg.hh <= H, c.kind + ' 題目圖形在畫面內（第 ' + lv + ' 關）');
  ok(L.mineY + hhM <= H - T.BOT_KEEP + 1e-9 || L.mineY === L.targetY, c.ans + ' 答案大小時不蓋到「確定」按鈕（第 ' + lv + ' 關）');
  if (lv === 1) ok(L.mineY === L.targetY, '第 1 關兩個中心重疊');
  // 手柄：拉到最大時整個手柄也在畫面內
  for (const sz of [T.SQ_MIN, c.sAns, c.sMax]) {
    const hs = T.handleShow(T.handlePos(L.cx, L.mineY, per, sz), W, H);
    ok(hs.x - T.HANDLE / 2 >= 0 && hs.x + T.HANDLE / 2 <= W && hs.y + T.HANDLE / 2 <= H && hs.y - T.HANDLE / 2 >= 0, c.ans + ' 手柄整個在畫面內 s=' + sz.toFixed(0) + ' → ' + hs.x.toFixed(0) + ',' + hs.y.toFixed(0));
  }
}
{ const L = T.layout(W, H, 0, 150, 120); ok(L.targetY === L.mineY, '沒有相距時兩個中心重疊'); }
{ const L = T.layout(W, H, 300, 100, 100); ok(L.mineY <= H - T.BOT_KEEP - 100 + 1e-9, '想要的相距太大（300）時，被畫面高度限制：mineY ' + L.mineY); }
ok(T.maxSide('square', W) === W - 2 * T.EDGE && Math.abs(2 * T.shapeOf('circle', T.maxSide('circle', W) ** 2).hw - (W - 2 * T.EDGE)) < 1e-6, 'maxSide：寬度剛好到「舞台寬 − 左右各 EDGE」');

// ⑥ 手柄在左下角、中心固定：手指沿著手柄的路徑移動，手柄就跟著手指走
for (const kind of ANSWERS) {
  const per = T.shapeOf(kind, 1), p0 = T.handlePos(200, 300, per, 100), p1 = T.handlePos(200, 300, per, 130);
  ok(p0.x < 200 && p0.y > 300, kind + ' 手柄在中心的左下方');
  ok(Math.abs(T.deltaSide(per, p1.x - p0.x, p1.y - p0.y) - 30) < 1e-9, kind + ' 手指走到哪、大小就到哪');
  ok(T.deltaSide(per, -10, 10) > 0 && T.deltaSide(per, 10, -10) < 0, kind + ' 往左下變大、往右上變小');
}
ok(Math.abs(T.deltaSide(T.shapeOf('square', 1), -7, 7) - 14) < 1e-9, '正方形：往左下拉 7px，邊長 +14（兩邊一起長）');
{ const p = T.arrowPoints(T.HANDLE); ok(p.length === 24 && Math.max(...p.map(q => q[0])) === T.HANDLE / 2 && Math.min(...p.map(q => q[1])) === -T.HANDLE / 2, '十字箭頭：24 個頂點、總寬 ' + T.HANDLE); }

// ⑦ 面積差
ok(T.errPct(100, 10000) === 0, '剛好');
ok(Math.abs(T.errPct(Math.sqrt(11000), 10000) - 10) < 1e-9 && Math.abs(T.errPct(Math.sqrt(9000), 10000) - 10) < 1e-9, '多／少 10%');
ok(T.fmtDiff(0) === '0.0000%' && T.fmtDiff(12.34567) === '12.3457%' && T.fmtDiff(-3.5) === '-3.5000%', '數字格式');
ok(Math.abs(T.signedPct(Math.sqrt(9000), 10000) + 10) < 1e-9, '有號面積差：少 10% ＝ −10');
ok(T.rating(0) !== T.rating(5) && T.rating(5) !== T.rating(10) && T.rating(10) !== T.rating(30), '評語分級');
// ⑧ 流程：先滑到一起 → 數字動畫 → 結果 → 過關／失敗；失敗畫面停至少 2 秒
ok(T.HOLD_MS >= 2000 && T.COUNT_MS >= 800, '失敗時數字停住後至少 2 秒才結算');
{ const src = require('fs').readFileSync(require('path').resolve(__dirname, '../../js/reaction_area.js'), 'utf8');
  ok(src.indexOf('my.tween(COUNT_MS') > src.indexOf('my.tween(ty ?') && src.indexOf('api.pass({ delay: PASS_MS })') > src.indexOf('my.tween(COUNT_MS'), '先移動疊合 → 數字動畫 → 結果');
  ok(/kit\.run\(/.test(src) && /api\.timer\(/.test(src), '闖關制、有時間限制');
  ok(/\.v163/.test(src), '改成關卡制後清掉手機裡的舊紀錄（只清一次）'); }
console.log(bad ? 'FAILED ' + bad + ' / ' + total + '（seed ' + SEED + '）' : 'ALL PASS ' + total);
process.exitCode = bad ? 1 : 0;
