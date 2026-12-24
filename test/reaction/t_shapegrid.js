// 形色不相鄰（shapegrid）：相鄰規則（含 V1.43.0 的斜角）、3×3 的合格擺法數（72）、4×4 含斜角的合格擺法數（1152）、出題（答案唯一、最少個數＋暖身）、求解器、違規說明
const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_shapegrid.js'); const T = G.test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const SEED = seedOf(20261107); const rnd = rng(SEED);

ok(G.id === 'shapegrid' && [...G.name].length <= 5 && /\*\*/.test(G.rule) && G.score.better === 'max' && G.score.min === 1 && G.score.max === 90, '登記資料');
const valid = (g, n, diag) => g.every(p => p >= 0) && new Set(g).size === n * n && T.violations(g, n, diag).length === 0;
ok(T.canTouch(0, 4, 3) && !T.canTouch(0, 1, 3) && !T.canTouch(0, 3, 3), '相鄰規則：形狀、顏色都不同才可以');
ok(T.neighbors(4, 3).sort().join() === '1,3,5,7' && T.neighbors(0, 3).sort().join() === '1,3', '鄰居');
ok(T.neighbors(4, 3, true).sort().join() === '0,1,2,3,5,6,7,8' && T.neighbors(0, 3, true).sort().join() === '1,3,4' && T.neighbors(2, 3, true).sort().join() === '1,4,5', '鄰居：連斜角');
// 3×3 合格擺法正好 72 種（跟 note/原創篇實驗/exp_impl8.cjs ③ 一致）：數法＝每找到一個就把它擋掉再找
{
  let count = 0; const n = 3, all = [];
  (function rec(k, g, used) {
    if (k === 9) { count++; return; }
    for (let p = 0; p < 9; p++) if (!used[p] && T.neighbors(k, n).every(q => g[q] < 0 || T.canTouch(p, g[q], n))) { used[p] = 1; g[k] = p; rec(k + 1, g, used); g[k] = -1; used[p] = 0; }
  })(0, new Array(9).fill(-1), []);
  ok(count === 72, '3×3 合格擺法 72 種（' + count + '）');
}
// 4×4 連斜角也不能相鄰：合格擺法剛好 1152 種（跟獨立的暴力窮舉一樣）；5×5 一定有解
{
  const n = 4, N = 16, nb = []; for (let k = 0; k < N; k++) nb.push(T.neighbors(k, n, true));
  let cnt = 0; const used = new Array(N).fill(false), g = new Array(N).fill(-1);
  (function rec(k) { if (k === N) { cnt++; return; } for (let p = 0; p < N; p++) { if (used[p] || !nb[k].every(q => g[q] < 0 || T.canTouch(p, g[q], n))) continue; used[p] = true; g[k] = p; rec(k + 1); g[k] = -1; used[p] = false; } })(0);
  ok(cnt === 1152, '4×4 連斜角：暴力數 1152 種（' + cnt + '）');
  const r = T.countSolutions(new Array(N).fill(-1), n, true, 1e9, 1e9);
  ok(r.count === 1152 && !r.gaveUp, '求解器數出來也是 1152（' + r.count + '）');
  ok(T.countSolutions(new Array(9).fill(-1), 3, false, 1e9, 1e9).count === 72, '求解器數 3×3（上下左右）也是 72');
  ok(T.countSolutions(new Array(9).fill(-1), 3, true, 1e9, 1e9).count === 0, '3×3 連斜角：中間格有 8 個鄰居、只有 4 個圖形能跟它相鄰 → 沒有合格擺法');
  ok(T.solve(new Array(25).fill(-1), 5, null, undefined, true).sol !== null, '5×5 連斜角找得到合格擺法');
}
// 違規說明
{
  const g = [0, 1, -1, -1, -1, -1, -1, -1, -1];        /* 圓形紅、圓形藍 相鄰：形狀一樣 */
  const v = T.violations(g, 3); ok(v.length === 1 && v[0].why === 'shape' && T.whyText(v[0], g, 3) === '兩個都是圓形，不能相鄰', '形狀一樣');
  const g2 = [0, 3, -1, -1, -1, -1, -1, -1, -1];       /* 圓形紅、三角形紅：顏色一樣 */
  const v2 = T.violations(g2, 3); ok(v2.length === 1 && v2[0].why === 'color' && T.whyText(v2[0], g2, 3) === '兩個都是紅色，不能相鄰', '顏色一樣');
  ok(T.violations([0, -1, -1, 1, -1, -1, -1, -1, -1], 3).length === 1, '上下相鄰也算');
  ok(T.violations([0, -1, 1, -1, -1, -1, -1, -1, -1], 3).length === 0, '隔一格不算');
  const gd = [0, -1, -1, -1, 3, -1, -1, -1, -1];          /* 圓紅、三角紅：斜角相鄰、顏色一樣 */
  ok(T.violations(gd, 3).length === 0 && T.violations(gd, 3, true).length === 1, '斜角相鄰：只有 diag 規則才算違規');
  const vd = T.violations(gd, 3, true); ok(vd[0].diag === true && vd[0].why === 'color' && T.whyText(vd[0], gd, 3) === '兩個都是紅色，斜角也不能相鄰', '斜角違規的說明');
  const ga = [-1, -1, 0, -1, 1, -1, -1, -1, -1];          /* 右上、正中間：另一個斜角方向，圓紅、圓藍形狀一樣 */
  ok(T.violations(ga, 3).length === 0 && T.violations(ga, 3, true).length === 1 && T.violations(ga, 3, true)[0].diag, '斜角（右上—左下方向）也檢查');
  ok(T.violations([-1, -1, -1, -1, -1, 0, -1, 1, -1], 3, true).length === 1, '斜角（右中—下中）也檢查');
}
// 出題
const hist = {};
for (let lv = 1; lv <= 40; lv++) for (let k = 0; k < (lv > 24 ? 4 : 10); k++) {
  const t0 = Date.now(), p = T.makePuzzle(lv, rnd), s = T.stageOf(lv), n = p.n;
  ok(n === s.st.n && p.diag === !!s.st.diag, '第 ' + lv + ' 關：' + n + '×' + n + (p.diag ? '（含斜角）' : ''));
  ok(valid(p.sol, n, p.diag), '第 ' + lv + ' 關：答案是一種合格擺法');
  ok(p.given.every((x, i) => x < 0 || x === p.sol[i]), '先放好的跟答案一致');
  ok(T.isUnique(p.given, n, p.diag, 300000), '第 ' + lv + ' 關：答案唯一（V1.43.0：不再是「任何一種合格擺法都算」）');
  const r = T.solve(p.given, n, null, undefined, p.diag);
  ok(r.sol && valid(r.sol, n, p.diag) && r.sol.join() === p.sol.join(), '第 ' + lv + ' 關：求解器從先放好的開始找到的就是答案');
  // 暖身的圖形用完（extra＝0）之後，每一個先放好的圖形都是必要的（拿掉任何一個就不唯一）
  const extra = Math.round(Reaction.kit.ramp(s.idx, s.st.extra[0], s.st.extra[1], Math.max(2, s.len)));
  const ng = p.given.filter(x => x >= 0).length, key = n + (p.diag ? 'd' : 'o');
  (hist[key] = hist[key] || { min: 1e9, n: 0, sum: 0 }); if (extra === 0 && !p.easy) { hist[key].min = Math.min(hist[key].min, ng); hist[key].n++; hist[key].sum += ng; }
  if (extra === 0 && !p.easy) p.given.forEach((x, i) => { if (x < 0) return; const g2 = p.given.slice(); g2[i] = -1; ok(!T.isUnique(g2, n, p.diag, 300000), '第 ' + lv + ' 關：先放好的每一個都不能拿掉'); });
  ok(Date.now() - t0 < 3000, '第 ' + lv + ' 關：出題＋求解不到 3 秒（' + (Date.now() - t0) + ' ms）');
}
Object.keys(hist).forEach(k => { const a = hist[k]; if (a.n) console.log('  ' + k + ' 最少個數 平均 ' + (a.sum / a.n).toFixed(1) + '（最少 ' + a.min + '）'); });
ok(T.stageOf(1).st.n === 3 && !T.stageOf(1).st.diag && T.stageOf(5).st.n === 3 && T.stageOf(6).st.n === 4 && !T.stageOf(6).st.diag && T.stageOf(13).st.n === 4 && T.stageOf(13).st.diag && T.stageOf(25).st.n === 5 && T.stageOf(25).st.diag, '階段：3×3 → 4×4 → 4×4 含斜角 → 5×5 含斜角');
// V1.71 難度設計：一步一步（只剩一種圖形能放／只剩一格能放）填不填得完；這裡另外寫一個「像人一樣填」的，跟程式對照
{
  const look = (g, n, d) => { const left = [...Array(n * n).keys()].filter(p => !g.includes(p)), cell = {}, piece = {}; for (let k = 0; k < n * n; k++) if (g[k] < 0) { cell[k] = left.filter(p => T.neighbors(k, n, d).every(q => g[q] < 0 || (Math.floor(p / n) !== Math.floor(g[q] / n) && p % n !== g[q] % n))); cell[k].forEach(p => (piece[p] = piece[p] || []).push(k)); } return { cell, piece }; };
  const human = p => { const g = p.given.slice(); let first = -1; for (;;) { const { cell, piece } = look(g, p.n, p.diag), s = {}; Object.keys(cell).forEach(k => { if (cell[k].length === 1) s[k] = cell[k][0]; }); Object.keys(piece).forEach(x => { if (piece[x].length === 1) s[piece[x][0]] = +x; }); const ks = Object.keys(s); if (first < 0) first = ks.length; if (!ks.length) return { first, g }; ks.forEach(k => g[k] = s[k]); } };
  const L = [1, 3, 5, 6, 8, 10, 11, 15, 20, 21, 25, 30], R = L.map(l => { const N = l > 20 ? 25 : 60; let f = 0, d = 0, e = 0, worst = 0; for (let i = 0; i < N; i++) { const t0 = Date.now(), p = T.makePuzzle(l, rnd); worst = Math.max(worst, Date.now() - t0); const r = human(p), done = r.g.every(x => x >= 0); ok(done === p.easy && T.stepByStep(p.given, p.n, p.diag).first === r.first, '第 ' + l + ' 關：跟獨立寫的一步一步填一樣'); if (done) ok(r.g.join() === p.sol.join(), '一步一步填出來的就是答案'); f += r.first; d += done; e += p.given.filter(x => x < 0).length; } return [d / N, f / N, e / N, worst]; });
  console.log('一步一步填得完／起手點／空格／最慢出題 ms：\n' + L.map((l, i) => '  第 ' + l + ' 關 ' + R[i].map((x, k) => k === 3 ? x : x.toFixed(2)).join('／')).join('\n'));
  ok([0, 1, 2, 3].every(i => R[i][0] === 1) && R[0][1] >= 2 && R[11][0] < 0.1 && R[8][0] < 0.65, '前面一定填得完、起手點多；到頂要往下想'); ok(R.every(r => r[3] < 1200), '出題夠快');
}
// 擺不完的局面：求解器回傳 null（不會當作可以）
{
  const g = new Array(9).fill(-1); g[4] = 0; g[1] = 4; g[3] = 8; g[5] = 5;      /* 中間圓紅；上下左右只能放 4、5、7、8，這裡故意少放 7 換成別的 */
  g[7] = 2;
  const r = T.solve(g, 3, null); ok(!r.sol, '違規的局面找不到擺法');
  ok(T.countSolutions(g, 3, false, 2, 1e6).count === 0, '違規的局面：0 種');
}
// V1.43.1：限時答題（原本不限時）：空格越多時間越長，後面每格的秒數變少
{
  ok(T.TIME_BASE > 0 && T.TIME_CELL.every(x => x > 0), '限時參數');
  for (const l of [1, 15, 30]) ok(T.timeFor(l, 12) > T.timeFor(l, 5), '第 ' + l + ' 關：空格越多時間越長');
  for (const l of [1, 6, 14, 26]) { const p = T.makePuzzle(l), e = p.given.filter(v => v < 0).length, t = T.timeFor(l, e); ok(e >= 1 && t / e >= 6, '第 ' + l + ' 關每個空格至少 6 秒：' + e + ' 格 ' + t.toFixed(0) + ' 秒'); }
}
// V1.47（玩家意見）：盤面寬度＝畫面寬度的 96%、維持正方形；先放好的格子淺灰色底＋粗黑框；提示只在前幾關
{
  ok(T.BOARD_FRAC === 0.96, '盤面寬度比例 96%');
  for (const W of [360, 414, 472, 500]) for (const [n, chips] of [[3, 7], [4, 12], [5, 20], [5, 25]]) {
    const L = T.layoutFor(W, 667, n, chips);
    ok(L.board === Math.round(W * 0.96), 'W=' + W + '：盤面（含外框）寬 ' + L.board + '＝畫面的 96%');
    ok(L.size >= T.CHIP_MIN && L.size <= T.CHIP_MAX, n + '×' + n + '：清單每顆 ' + L.size + 'px');
    ok(L.rows * L.perRow >= chips && L.trayW <= Math.round(W * 0.96), n + '×' + n + '（' + chips + ' 顆）：' + L.rows + ' 行 × ' + L.perRow + ' 顆，清單寬 ' + L.trayW + ' 放得進畫面');
    if (W === 472) { const total = 8 + L.board + 36 + L.trayH + 60 + 30; ok(L.size === T.CHIP_MIN || total <= 667, n + '×' + n + '（' + chips + ' 顆）：整個畫面高度 ' + total + ' ≤ 667（除非清單已經縮到最小）'); }
  }
  ok(T.layoutFor(472, 667, 3, 5).size === T.CHIP_MAX, '圖形少、空間夠：每顆最大');
  ok(T.layoutFor(472, 667, 5, 20).size < T.layoutFor(472, 667, 3, 5).size, '5×5 圖形多：每顆縮小');
  const fs = require('fs'), path = require('path'), src = fs.readFileSync(path.join(__dirname, '../../js/reaction_shapegrid.js'), 'utf8'), css = fs.readFileSync(path.join(__dirname, '../../css/games/reaction_shapegrid.css'), 'utf8');
  ok(/HINTS > 0 && kit\.hintsAllowed\(level\)\) tools\.appendChild\(btnHint\)/.test(src), '提示按鈕只在前 kit.HINT_LEVELS 關放');
  ok(!/resume:\s*false/.test(src), '沒有 resume:false（重玩從最佳關卡 − 4 進場）');
  ok(/\.shapegrid-board \{[^}]*width: var\(--shapegrid-board[^}]*height: var\(--shapegrid-board/.test(css), '盤面的寬、高都用 --shapegrid-board（正方形）');
  ok(/\.shapegrid-cell--given \{[^}]*background: var\(--c-gray-soft\)[^}]*border: 4px solid var\(--c-ink\)/.test(css), '先放好的格子：淺灰色底、保留粗黑框');
  ok(/--c-gray-soft:/.test(fs.readFileSync(path.join(__dirname, '../../css/theme.css'), 'utf8')), 'theme.css 有 --c-gray-soft');
}
console.log(bad ? 'FAILED ' + bad : 'ALL PASS');
process.exitCode = bad ? 1 : 0;
