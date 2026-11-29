// 黑白不連三（takuzu）：規則判定、違規說明、出題器（唯一、不用猜）、難度曲線、提示
const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_takuzu.js'); const T = G.test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const SEED = seedOf(20261102); const rnd = rng(SEED);
const B = T.BLACK, W = T.WHITE;

ok(G.id === 'takuzu' && [...G.name].length <= 5 && /\*\*/.test(G.rule) && G.score.better === 'max' && G.score.min === 1 && G.score.max === 90, '登記資料');
// 難度曲線：盤面大小的階段；入門題的提示數；困難題的整排推理次數（測試跟著參數走）
ok(T.stageOf(1).n === T.STAGES[0].n && T.stageOf(T.STAGES[0].to + 1).n === T.STAGES[1].n && T.stageOf(T.STAGES[1].to + 1).n === T.STAGES[2].n && T.stageOf(500).n === T.STAGES[2].n, '盤面大小的階段');
ok(T.RAMP_LEVELS === 30 && T.EASY_UNTIL === 5 && !T.isHard(5) && T.isHard(6), '第 1～5 關入門、第 6 關起困難');
ok(T.givensFor(1) === T.GIVENS[4][0] && T.givensFor(T.STAGES[0].to) === T.GIVENS[4][1] && T.givensFor(T.EASY_UNTIL) === T.GIVENS[6][0], '入門題提示數');
ok(T.hardFor(5) === 0 && T.hardFor(6) === T.HARD[6][0] && T.hardFor(T.STAGES[1].to) === T.HARD[6][1] && T.hardFor(T.STAGES[1].to + 1) === T.HARD[8][0] && T.hardFor(T.RAMP_LEVELS) === T.HARD[8][1] && T.hardFor(90) === T.HARD[8][1], '整排推理次數：6×6 ' + T.HARD[6] + '、8×8 ' + T.HARD[8]);
for (let l = 7; l <= 90; l++) if (T.stageOf(l).n === T.stageOf(l - 1).n) ok(T.hardFor(l) >= T.hardFor(l - 1), '整排推理次數不減少 ' + l);
ok(T.lineSolutions(4).length === 6 && T.lineSolutions(6).length === 14 && T.lineSolutions(8).length === 34, '一排的合法排法數 ' + [4, 6, 8].map(n => T.lineSolutions(n).length));
// 只有前 3 關有提示按鈕
{ const src = require('fs').readFileSync(require('path').resolve(__dirname, '../../js/reaction_takuzu.js'), 'utf8');
  ok(T.HINT_LEVELS === 3 && T.HINTS === 3 && /level <= HINT_LEVELS && kit\.hintsAllowed\(level\)\) acts\.appendChild\(btnHint\)/.test(src), '提示按鈕只在前 3 關、每關 3 次'); }

// 規則：連三、數量
{
  const n = 6, g = new Array(36).fill(0);
  g[0] = B; g[1] = B;
  let v = T.violationAt(g, n, 2, B);
  ok(v && v.type === 'triple' && v.dir === 'row' && v.cells.join() === '0,1,2', '橫的連三：' + JSON.stringify(v));
  ok(T.violationAt(g, n, 2, W) === null, '放白不違規');
  const h = new Array(36).fill(0); h[6] = W; h[12] = W;
  v = T.violationAt(h, n, 0, W);
  ok(v && v.type === 'triple' && v.dir === 'col' && v.cells.join() === '0,6,12', '直的連三：' + JSON.stringify(v));
  const mid = new Array(36).fill(0); mid[1] = B; mid[3] = B;
  ok(T.violationAt(mid, n, 2, B) && T.violationAt(mid, n, 2, B).type === 'triple', '放在 ●_● 中間補成連三');
  const cnt = new Array(36).fill(0); cnt[0] = B; cnt[2] = B; cnt[4] = B;            // ●_●_●_ ：已經 3 個黑（一半），不能再放第 4 個
  v = T.violationAt(cnt, n, 5, B);
  ok(v && v.type === 'count' && v.dir === 'row' && v.cells.length === 4, '黑超過一半：' + JSON.stringify(v));
  ok(T.violationAt(cnt, n, 5, W) === null, '放白可以');
  // 放下去之前的盤面不會被改動
  ok(cnt[5] === 0, 'violationAt 不改動盤面');
}
// 整盤判定
{
  const sol = T.randomSolution(6, rnd);
  ok(T.findViolations(sol, 6).length === 0 && T.isComplete(sol, 6), '造出來的完整盤合法');
  const broken = sol.slice(); broken[0] = 3 - broken[0];
  ok(T.findViolations(broken, 6).length > 0 || !T.isComplete(broken, 6), '改一格就不合法');
}
// 完整盤：多組種子，所有大小
[4, 6, 8].forEach(n => { for (let i = 0; i < 60; i++) { const s = T.randomSolution(n, rnd); ok(s.length === n * n && T.findViolations(s, n).length === 0 && s.every(v => v === B || v === W), n + '×' + n + ' 完整盤合法'); } });

// 入門題：只靠基本三招解得完（唯一、不用猜），提示數貼近目標
for (const lv of [1, 2, 3, 4, 5]) for (let i = 0; i < 12; i++) {
  const p = T.makePuzzle(lv, rnd), n = p.n;
  ok(p.givens.length === n * n && p.givens.every((v, k) => v === 0 || v === p.solution[k]), '第 ' + lv + ' 關：提示都跟答案一樣');
  const r = T.propagate(p.givens, n);
  ok(r.solved && r.grid.join() === p.solution.join(), '第 ' + lv + ' 關：只靠三個推理就解得完，而且解出來就是答案（唯一、不用猜）');
  const cnt = p.givens.filter(v => v).length;
  ok(cnt === p.count && cnt <= p.want + T.SLACK, '第 ' + lv + ' 關：提示 ' + cnt + ' 個，目標 ' + p.want);
  ok(n === T.stageOf(lv).n, '第 ' + lv + ' 關盤面大小');
}
// 困難題（第 6 關起）：開局沒有「兩個相連／夾一格」、基本三招一步都動不了、要靠整排推理、仍然唯一解不用猜
const brute = (givens, n) => {                                   // 暴力找解（最多找 2 個）：跟推理器完全無關的第二種驗法
  const g = givens.slice(); let found = 0;
  (function rec(i) { if (found > 1) return; while (i < n * n && givens[i]) i++; if (i === n * n) { if (T.isComplete(g, n)) found++; return; }
    for (const col of [B, W]) { if (!T.violationAt(g, n, i, col)) { g[i] = col; rec(i + 1); g[i] = 0; } } })(0);
  return found;
};
const stats = [];
for (const lv of [6, 7, 10, 14, 15, 18, 22, 26, 30, 60]) {
  let inWindow = 0, sumHard = 0, sumGiven = 0, ms = 0, maxMs = 0; const N = 20;
  for (let i = 0; i < N; i++) {
    const t0 = Date.now(); const p = T.makePuzzle(lv, rnd); const dt = Date.now() - t0; ms += dt; maxMs = Math.max(maxMs, dt);
    const n = p.n, want = T.hardFor(lv);
    ok(n === T.stageOf(lv).n && p.givens.every((v, k) => v === 0 || v === p.solution[k]) && T.isComplete(p.solution, n), '第 ' + lv + ' 關：盤面與提示正確');
    ok(!T.hasPattern(p.givens, n), '第 ' + lv + ' 關：題目裡沒有兩個同色相連、沒有同色夾一格');
    ok(!T.easyOpening(p.givens, n) && T.propagate(p.givens, n).order.length === 0, '第 ' + lv + ' 關：開局基本三招一步都動不了');
    const r = T.solveFull(p.givens, n);
    ok(r.solved && r.grid.join() === p.solution.join() && r.hard === p.hard && r.hard >= 1, '第 ' + lv + ' 關：基本三招＋整排推理解得完、解出來就是答案、至少靠 1 次整排推理');
    if (i < 6) ok(brute(p.givens, n) === 1, '第 ' + lv + ' 關：暴力搜尋確認只有一個解');
    if (p.hard >= want && p.hard <= want + T.HARD_OVER) inWindow++;
    sumHard += p.hard; sumGiven += p.count;
  }
  ok(inWindow >= N * 0.8, '第 ' + lv + ' 關：整排推理次數落在目標範圍 ' + inWindow + '/' + N);
  stats.push('第' + lv + '關 ' + T.stageOf(lv).n + '×' + T.stageOf(lv).n + ' 目標' + T.hardFor(lv) + '次 實際平均' + (sumHard / N).toFixed(1) + '次、提示' + (sumGiven / N).toFixed(1) + '個、出題' + (ms / N).toFixed(0) + 'ms(最久' + maxMs + ')');
}
console.log(stats.join('\n'));
// 出題用的快速版「解得開嗎」跟完整推理器的結論一樣
{ let diff = 0, yes = 0; for (let i = 0; i < 3000; i++) { const n = [4, 6, 8][i % 3], sol = T.randomSolution(n, rnd), g = sol.map(v => rnd() < 0.45 ? v : 0); const a1 = T.fastSolvable(g, n), a2 = T.solveFull(g, n).solved; if (a1 !== a2) diff++; if (a2) yes++; }
  ok(diff === 0 && yes > 100, '快速版與完整推理器一致（不一致 ' + diff + '，可解 ' + yes + '/3000）'); }
// 推理器本身
{
  const g = new Array(16).fill(0); g[0] = B; g[1] = B;
  const r = T.propagate(g, 4);
  ok(r.grid[2] === W, '連兩個黑，右邊一定是白');
  const g2 = new Array(16).fill(0); g2[0] = B; g2[2] = B;
  ok(T.propagate(g2, 4).grid[1] === W, '夾住（黑_黑），中間一定是白');
  const g3 = new Array(16).fill(0); g3[0] = B; g3[3] = B;
  const r3 = T.propagate(g3, 4);
  ok(r3.grid[1] === W && r3.grid[2] === W, '一排 4 格已有 2 黑，剩下的全是白');
  const dead = new Array(16).fill(0); dead[0] = B; dead[1] = B; dead[2] = B;
  ok(T.propagate(dead, 4).dead, '連三的盤面＝矛盾');
}
// 提示：挑的是「沒填對」的格子；放上正確顏色後清掉衝突的錯格，盤面不會留下違規
for (let i = 0; i < 40; i++) {
  const lv = 1 + (i % 25), p = T.makePuzzle(lv, rnd), player = p.givens.slice(), n = p.n;
  const c = T.hintCell(p, player);
  ok(c >= 0 && p.givens[c] === 0, '提示挑空格');
  const mine = p.givens.slice(); const e = p.givens.indexOf(0); mine[e] = 3 - p.solution[e];
  const c2 = T.hintCell(p, mine);
  ok(c2 >= 0 && mine[c2] !== p.solution[c2], '填錯的格子不算填對');
  ok(T.hintCell(p, p.solution.slice()) === -1, '全部填對＝沒有提示');
  // 把所有空格亂填（一定一堆錯、一堆違規），放一格提示並清掉衝突
  const messy = p.solution.map((v, k) => p.givens[k] ? v : (rnd() < 0.5 ? B : W));
  const h = T.hintCell(p, messy); if (h < 0) continue;
  messy[h] = p.solution[h]; const removed = T.clearWrong(p, messy);
  ok(T.findViolations(messy, n).length === 0 && messy[h] === p.solution[h] && p.givens.every((v, k) => !v || messy[k] === v) && removed >= 0, '放提示後清掉衝突：沒有違規、提示格與題目格都保留');
}
// 一直按提示可以把整盤解完（每一步都是正確的顏色）
for (const lv of [1, 6, 15]) { const p = T.makePuzzle(lv, rnd), g = p.givens.slice(); let steps = 0; while (steps < 100) { const c = T.hintCell(p, g); if (c < 0) break; g[c] = p.solution[c]; T.clearWrong(p, g); steps++; } ok(g.join() === p.solution.join() && T.isComplete(g, p.n), '第 ' + lv + ' 關：連按提示解得完'); }
ok(T.rating(30) !== T.rating(1) && T.MAX_LEVEL === 90, '評語與上限');

console.log(bad ? 'FAILED ' + bad + '（seed ' + SEED + '）' : 'ALL PASS');
process.exitCode = bad ? 1 : 0;
