// 魔方陣（magicsq）：3×3 共 8 種、4×4 回溯造盤、提示唯一、各線的差額、難度曲線
const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_magicsq.js'); const T = G.test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const SEED = seedOf(20261104); const rnd = rng(SEED);

ok(G.id === 'magicsq' && [...G.name].length <= 5 && /\*\*/.test(G.rule) && G.score.better === 'max' && G.score.min === 1 && G.score.max === 90, '登記資料');
ok(T.magicSum(3) === 15 && T.magicSum(4) === 34, '魔術總和');
ok(T.linesOf(3).length === 8 && T.linesOf(4).length === 10 && T.linesOf(4).every(l => l.length === 4), '線的數量：排＋列＋2 條對角線');
// 3×3：剛好 8 種，每種都合法
const all3 = T.enumerate3();
ok(all3.length === 8, '3×3 魔方陣剛好 8 種：' + all3.length);
all3.forEach(s => ok(new Set(s).size === 9 && T.linesOf(3).every(l => l.reduce((a, i) => a + s[i], 0) === 15) && s[4] === 5, '3×3 都合法、中央一定是 5'));
// 4×4：隨機造的都合法
for (let i = 0; i < 40; i++) { const s = T.search(4, new Array(16).fill(0), 1, rnd).first; ok(s && new Set(s).size === 16 && T.linesOf(4).every(l => l.reduce((a, k) => a + s[k], 0) === 34), '4×4 隨機造盤合法'); }
// 4×4 全部 7040 種（確認搜尋的完整性；用較大的 limit 數一次，約數秒）
{ const r = T.search(4, new Array(16).fill(0), 100000, null); ok(r.count === 7040, '4×4 魔方陣共 7040 種：' + r.count); }
// 難度曲線
const L3 = T.STAGES.filter(s => s.n === 3).pop().to, f4 = L3 + 1;
ok(T.sizeFor(1) === 3 && T.sizeFor(L3) === 3 && T.sizeFor(f4) === 4 && T.sizeFor(60) === 4, '3×3 → 4×4');
{ let from = 1; T.STAGES.forEach(s => { const end = Math.min(s.to, T.RAMP_LEVELS); ok(from % 5 === 1, '第 ' + from + ' 關（喘息關）換新招'); ok(T.givensFor(from) === s.givens[0] && T.givensFor(end) === s.givens[1], '第 ' + from + '～' + end + ' 關：給 ' + s.givens); from = s.to + 1; }); ok(T.givensFor(200) === T.STAGES[T.STAGES.length - 1].givens[1], '到頂之後不變'); }
for (let l = 2; l < 80; l++) if (T.sizeFor(l) === T.sizeFor(l - 1)) ok(T.givensFor(l) <= T.givensFor(l - 1), '同樣大小，給的數字不增加 ' + l);
// V1.71：要會哪一招（這裡另外寫一個補格子的人，跟程式裡的對照）
const human = (n, g0, M, secret) => { const g = g0.slice(); if (secret && n === 3) g[4] = M / 3; for (let again = true; again;) { again = false; const L = []; for (let r = 0; r < n; r++) { L.push([...Array(n).keys()].map(c => r * n + c)); L.push([...Array(n).keys()].map(c => c * n + r)); } L.push([...Array(n).keys()].map(k => k * n + k), [...Array(n).keys()].map(k => k * n + n - 1 - k)); if (secret && n === 4) L.push([0, 3, 12, 15], [5, 6, 9, 10]); for (const ln of L) { const e = ln.filter(i => !g[i]); if (e.length === 1) { g[e[0]] = M - ln.reduce((a, i) => a + g[i], 0); again = true; } } } return g; };
for (let i = 0; i < 300; i++) { const s = T.make4(rnd); ok(s[0] + s[3] + s[12] + s[15] === 34 && s[5] + s[6] + s[9] + s[10] === 34, '4×4 的祕密：四個角、中間四格都是 34'); const s3 = T.make3(1 + i % 10, rnd), M3 = s3.reduce((a, b) => a + b, 0) / 3; ok(s3[4] * 3 === M3, '3×3 的祕密：中間＝總和÷3'); }
{ let line = []; for (const lv of [1, 3, 5, 6, 8, 10, 11, 15, 20, 21, 25, 26, 30, 50]) { let extra = 0, worst = 0; for (let i = 0; i < 25; i++) { const t0 = Date.now(), p = T.makePuzzle(lv, rnd, []); worst = Math.max(worst, Date.now() - t0); const kind = T.stageOf(lv).st.kind, a = human(p.n, p.givens, p.M, false), b = human(p.n, p.givens, p.M, true), k = a.every(x => x) ? 'chain' : b.every(x => x) ? 'secret' : 'hard'; ok(k === kind && T.kindOf(p.n, p.givens, p.M) === kind, '第 ' + lv + ' 關要會的招式：' + k + '（應該是 ' + kind + '）'); if (k !== 'hard') ok((k === 'chain' ? a : b).join() === p.solution.join(), '照這一招補出來的就是答案'); extra += p.count - T.givensFor(lv); } line.push('第 ' + lv + ' 關 ' + T.stageOf(lv).st.kind + ' 給 ' + T.givensFor(lv) + '（多給 ' + (extra / 25).toFixed(2) + '、最慢 ' + worst + ' ms）'); ok(extra / 25 < 0.5 && worst < 1500, '第 ' + lv + ' 關：很少需要多給數字、出題夠快'); } console.log(line.join('\n')); }
// 出題：提示唯一；前 8 關 3×3 不重複
{
  const used = [], seen = new Set();
  for (let lv = 1; lv <= L3; lv++) { const p = T.makePuzzle(lv, rnd, used); used.push(p.solution.join(',')); seen.add(p.solution.join(',')); ok(T.countMatching(3, p.givens, 5, p.nums) === 1, '第 ' + lv + ' 關：3×3 唯一'); ok(p.count >= T.givensFor(lv) && p.count <= T.givensFor(lv) + 1, '第 ' + lv + ' 關：提示 ' + p.count);
    ok(p.solution[4] !== T.CENTER_BAN && p.givens[4] === 0 && new Set(p.solution).size === 9 && p.solution.every(v => v > 0), '中間不是 5、也不給中間 ' + p.solution);
    ok(T.linesOf(3).every(l => l.reduce((a, i) => a + p.solution[i], 0) === p.M), '3×3 每條線都是 ' + p.M); }
  ok(seen.size === L3, '3×3 這幾關每關一種，不重複：' + seen.size);
}
for (const lv of [11, 14, 20, 23, 31, 60]) for (let i = 0; i < 10; i++) {
  const p = T.makePuzzle(lv, rnd, []);
  ok(p.n === 4 && p.givens.every((v, k) => v === 0 || v === p.solution[k]), '第 ' + lv + ' 關：提示對');
  ok(T.countMatching(4, p.givens, 2) === 1, '第 ' + lv + ' 關：4×4 答案唯一');
  ok(p.count >= T.givensFor(lv) && p.count <= T.givensFor(lv) + 3, '第 ' + lv + ' 關：提示數 ' + p.count + ' 接近目標 ' + T.givensFor(lv));
}
// 3×3 各關的數字組合；4×4 由底盤變出來的都合法
for (let i = 0; i < 2000; i++) { const s = T.make3(1 + (i % 8), rnd); ok(new Set(s).size === 9 && Math.min(...s) >= 1 && s[4] !== 5 && T.linesOf(3).every(l => l.reduce((a, k) => a + s[k], 0) === 3 * s[4]), '3×3 合法 ' + s); }
{ const kinds = new Set(); for (let i = 0; i < 2000; i++) { const s = T.make4(rnd); kinds.add(s.join()); ok(new Set(s).size === 16 && T.linesOf(4).every(l => l.reduce((a, k) => a + s[k], 0) === 34), '4×4 合法 ' + s); } ok(kinds.size > 500, '4×4 變化夠多 ' + kinds.size); }
// 各線狀況
{
  const grid = new Array(9).fill(0); grid[0] = 8; grid[1] = 1;
  const st = T.lineStatus(3, grid);
  ok(st[0].diff === 15 - 9 && st[0].empty === 1 && !st[0].full, '第 1 排：差 6');
  const sol = all3[0], full = T.lineStatus(3, sol);
  ok(full.every(s => s.ok) && T.isSolved(3, sol), '完整的魔方陣每條線都 OK');
  const wrong = sol.slice(); const t = wrong[0]; wrong[0] = wrong[1]; wrong[1] = t;
  ok(!T.isSolved(3, wrong), '交換兩格就不成立');
}
// 提示：標沒填對的格子，優先選所在線剩最少空格的
for (let i = 0; i < 20; i++) {
  const p = T.makePuzzle(1 + (i % 20), rnd, []), c = T.hintCell(p, p.givens.slice());
  ok(c >= 0 && p.givens[c] === 0, '提示標空格');
  ok(T.hintCell(p, p.solution.slice()) === -1, '全部填對＝沒有提示');
}
ok(T.rating(30) !== T.rating(1) && T.MAX_LEVEL === 90, '評語與上限');

console.log(bad ? 'FAILED ' + bad + '（seed ' + SEED + '）' : 'ALL PASS');
process.exitCode = bad ? 1 : 0;
