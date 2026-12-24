// 疊箱子（boxstack）：合法擺法、數解（對照暴力）、出題唯一＋一定有固定的箱子＋照大小排排不對（使用者的意見）、違規偵測、階段
const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_boxstack.js'); const T = G.test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const SEED = seedOf(20261106); const rnd = rng(SEED);

ok(G.id === 'boxstack' && [...G.name].length <= 5 && /\*\*/.test(G.rule) && G.score.better === 'max' && G.score.min === 1 && G.score.max === 90, '登記資料');
const legal = (r, c, g, weak) => T.violations(r, c, g).length === 0 && g.every(Boolean) && (weak || new Set(g).size === r * c);
// 完全沒有固定的箱子時，擺法數＝標準楊表的個數（3×3 是 42、2×3 是 5、3×4 是 462）
ok(T.countFill(2, 3, new Array(6).fill(0), 1e9) === 5 && T.countFill(3, 3, new Array(9).fill(0), 1e9) === 42 && T.countFill(3, 4, new Array(12).fill(0), 1e9) === 462, '空架子的擺法數＝楊表個數');
// 偷懶的填法
ok(T.naiveFill(2, 2, [0, 0, 0, 0], 'row').join() === '1,2,3,4' && T.naiveFill(2, 2, [0, 0, 0, 0], 'col').join() === '1,3,2,4', '照大小一排一排／一直行一直行');
// 違規：上面比下面重、左邊比右邊重
ok(T.violations(2, 2, [1, 3, 2, 4]).length === 0 && T.violations(2, 2, [2, 1, 3, 4]).length === 1 && T.violations(2, 2, [1, 2, 0, 0]).length === 0, '違規偵測（空格不算）');
for (let k = 0; k < 30; k++) { const g = T.randomStack(3, 4, rnd); ok(legal(3, 4, g), '隨機擺法合法'); }
// 動態規劃數解（V1.43.0，重量可以重複）要跟暴力窮舉一樣
{
  const brute = (R, C, given, vals) => { const N = R * C, cnt = {}; vals.forEach(v => { cnt[v] = (cnt[v] || 0) + 1; }); let n = 0; const g = new Array(N).fill(0);
    (function rec(k) { if (k === N) { n++; return; } const i = Math.floor(k / C), j = k % C; for (const v in cnt) { if (!cnt[v]) continue; const x = +v; if (given[k] && given[k] !== x) continue; if (i && g[k - C] > x) continue; if (j && g[k - 1] > x) continue; cnt[v]--; g[k] = x; rec(k + 1); g[k] = 0; cnt[v]++; } })(0); return n; };
  let same = 0;
  for (let t = 0; t < 240; t++) {
    const R = 2 + Math.floor(rnd() * 2), C = 2 + Math.floor(rnd() * 2), N = R * C, mode = ['seq', 'gap', 'dup', 'mix'][t % 4];
    const vals = T.makeValues(mode, N, rnd), sol = T.randomStack(R, C, rnd).map(x => vals[x - 1]), given = sol.map(v => rnd() < 0.35 ? v : 0);
    if (T.countFillV(R, C, given, vals, 1e9) === brute(R, C, given, vals)) same++; else ok(false, 'DP 與暴力不同 ' + mode + ' ' + R + 'x' + C);
  }
  ok(same === 240, 'countFillV 跟暴力窮舉一樣（' + same + '/240）');
  ok(T.countFillV(2, 2, [0, 0, 0, 0], [1, 1, 2, 2], 1e9) === 2 && T.countFillV(2, 2, [0, 0, 0, 0], [5, 5, 5, 5], 1e9) === 1, '空架子：1,1,2,2 有 2 種、四個一樣重只有 1 種');
  ok(T.countFillV(2, 2, [9, 0, 0, 0], [1, 1, 2, 2], 1e9) === 0, '固定的重量不在清單裡 → 0 種');
}
// 重量的種類
for (const mode of ['seq', 'gap', 'dup', 'mix']) for (let k = 0; k < 40; k++) {
  const N = 12 + (k % 9), vals = T.makeValues(mode, N, rnd), gs = T.groupsOf(vals);
  ok(vals.length === N && vals.every((v, i) => i === 0 || v >= vals[i - 1]) && vals[0] >= 1, mode + '：N 個重量由輕到重');
  if (mode === 'seq') ok(vals.every((v, i) => v === i + 1), 'seq＝1～N');
  if (mode === 'gap') ok(gs.length === N && vals[N - 1] - vals[0] >= N * 2, 'gap：都不一樣、中間有很多空隙（' + vals.join(',') + '）');
  if (T.isWeak(mode)) ok(gs.length < N && gs.length >= 2 && gs.every(g => g.m <= 4) && gs.some(g => g.m >= 2), mode + '：有重複的重量、有的重量沒出現（' + vals.join(',') + '）');
}
// 出題
const hist = {}; let nDiff = 0, nDiffOk = 0, diffSum = 0;
for (let lv = 1; lv <= 40; lv++) for (let k = 0; k < (lv >= 25 ? 6 : 12); k++) {
  const p = T.makePuzzle(lv, rnd), st = T.stageOf(lv).st, N = p.r * p.c;
  ok(p.r === st.r && p.c === st.c, '第 ' + lv + ' 關：' + st.r + '×' + st.c);
  ok(p.mode === st.mode && p.vals.length === N && legal(p.r, p.c, p.sol, T.isWeak(p.mode)), '答案合法（' + p.mode + '）');
  ok(p.sol.slice().sort((a, b) => a - b).join() === p.vals.join(), '答案用的正好是這一關的重量');
  ok(p.given.every((v, i) => !v || v === p.sol[i]), '固定的箱子跟答案一致');
  const ng = p.given.filter(Boolean).length; hist[st.r + 'x' + st.c] = (hist[st.r + 'x' + st.c] || []).concat(ng);
  ok(ng >= 1 && ng < N - 2, '第 ' + lv + ' 關：一定有固定的箱子，也留了空格（' + ng + '）');
  ok(T.countFillV(p.r, p.c, p.given, p.vals, 2) === 1, '第 ' + lv + ' 關：答案唯一');
  ok(!T.naiveWorks(p.r, p.c, p.given, p.sol, p.vals), '第 ' + lv + ' 關：照大小一排一排、一直行一直行、照斜線填都不對');
  ok(p.given[0] === p.vals[0] && p.given[N - 1] === p.vals[N - 1], '第 ' + lv + ' 關：最左上（最輕）、最右下（最重）預先放好（V1.43.1）');
  const want = Reaction.kit.ramp(lv, T.DIFF_FRAC[0], T.DIFF_FRAC[1], 30); nDiff++; diffSum += p.diff; if (p.diff >= want - 1e-9) nDiffOk++;
  if (T.isWeak(p.mode)) { ok(p.vals.some((v, i) => i && v === p.vals[i - 1]), '第 ' + lv + ' 關：有一樣重的箱子'); }
}
Object.keys(hist).forEach(k => { const a = hist[k]; console.log('  ' + k + ' 固定箱數 平均 ' + (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) + '（' + Math.min(...a) + '～' + Math.max(...a) + '）'); });
// 玩家自己調過 DIFF_FRAC（目前 0.6 → 0.9，太高會找不到題目，找不到就用最接近的那一題）：測試跟著參數走——
// 只要求「平均」的比例夠高（至少 DIFF_FRAC[0] 的 2/3），不要求每一題都達到該關的要求
console.log('  達到該關比例要求的題目 ' + nDiffOk + '/' + nDiff + '，平均比例 ' + (diffSum / nDiff).toFixed(2));
ok(diffSum / nDiff >= T.DIFF_FRAC[0] * 2 / 3, '空格裡跟三種直覺填法都不一樣的比例，平均夠高（' + (diffSum / nDiff).toFixed(2) + '）');
// 階段（玩家自己調過 STAGES）：用 T.STAGES 驗證——每個階段的最後一關、架子大小、重量種類順序 seq → gap → dup → mix
{
  let from = 1; const seen = [];
  T.STAGES.forEach((s, i) => {
    const last = i === T.STAGES.length - 1, lv = last ? from + 3 : s.to;
    ok(T.stageOf(from).st === s && T.stageOf(lv).st === s, '階段 ' + (i + 1) + '：第 ' + from + '～' + (last ? '…' : s.to) + ' 關 ' + s.r + '×' + s.c + '（' + s.mode + '）');
    if (seen[seen.length - 1] !== s.mode) seen.push(s.mode);
    from = s.to + 1;
  });
  const order = ['seq', 'gap', 'dup', 'mix'];
  ok(seen.join() === order.filter(m => seen.indexOf(m) >= 0).join() && seen.length === 4, '階段的重量種類由簡單到難：' + seen.join(' → '));
  ok(T.STAGES.every((s, i) => i === 0 || (s.r * s.c >= T.STAGES[i - 1].r * T.STAGES[i - 1].c)), '架子只會越來越大');
}
// V1.71 難度設計：換規則的那一關架子不變大；起手點（一開始就能確定的空格）越後面越少。這裡用窮舉驗證「能確定」是真的
ok(T.STAGES.every((s, i) => !i || s.mode === T.STAGES[i - 1].mode || (s.r === T.STAGES[i - 1].r && s.c === T.STAGES[i - 1].c)), '換規則的那一關，架子先不變大');
{ const first = p => { const { r, c, vals, given } = p, rest = vals.slice(); given.forEach(v => { if (v) rest.splice(rest.indexOf(v), 1); }); const kinds = [...new Set(rest)], sure = new Set(), sp = new Map(kinds.map(v => [v, []])); given.forEach((g0, k) => { if (g0) return; const i = Math.floor(k / c), j = k % c, UL = [], DR = []; given.forEach((v, q) => { if (q === k) return; const a = Math.floor(q / c), b = q % c; if (a <= i && b <= j) UL.push(v); if (a >= i && b >= j) DR.push(v); }); const can = kinds.filter(v => UL.every(x => !x || x <= v) && DR.every(x => !x || x >= v) && rest.filter(x => x <= v).length > UL.filter(x => !x).length && rest.filter(x => x >= v).length > DR.filter(x => !x).length); can.forEach(v => sp.get(v).push(k)); ok(can.includes(p.sol[k]), '正解一定在夾出來的範圍裡'); if (can.length === 1) sure.add(k); }); sp.forEach((s, v) => { if (s.length === rest.filter(x => x === v).length) s.forEach(k => { sure.add(k); ok(p.sol[k] === v, '只剩這幾格能放的重量，就是正解'); }); }); return sure.size; };
  const L = [1, 5, 7, 10, 15, 16, 20, 25, 26, 30], R = L.map(l => { const N = l > 12 ? 5 : 12; let f = 0, e = 0, d = 0, worst = 0; for (let i = 0; i < N; i++) { const t0 = Date.now(), p = T.makePuzzle(l, rnd); worst = Math.max(worst, Date.now() - t0); const n = first(p); ok(n === T.entryPoints(p.r, p.c, p.given, p.vals), '起手點跟獨立寫的一樣'); ok(n >= 1, '一定有地方下手'); f += n; e += p.empties; d += p.diff; } return [f / N, e / N, d / N, worst]; });
  console.log('起手點／空格／跟直覺不同／最慢 ms：\n' + L.map((l, i) => '  第 ' + l + ' 關 ' + R[i].map((x, k) => k === 3 ? x : x.toFixed(2)).join('／')).join('\n'));
  ok(R[9][0] / R[9][1] < R[0][0] / R[0][1] * 0.45, '起手點占空格的比例，到頂不到第 1 關的一半'); ok(R.every(r => r[3] < 1200), '出題夠快'); }
// V1.43.1：空格數（EMPTY：第 1 關 → 第 30 關）
{
  ok(T.EMPTY.length === 2 && T.emptyFor(1) === T.EMPTY[0] && T.emptyFor(30) === T.EMPTY[1] && T.emptyFor(90) === T.EMPTY[1], '空格數 第 1 關 ' + T.EMPTY[0] + '、第 30 關 ' + T.EMPTY[1] + '、之後維持');
  let prev = 0; for (let l = 1; l <= 40; l++) { const e = T.emptyFor(l); ok(e >= prev && e >= 1, '第 ' + l + ' 關空格數只會增加：' + e); prev = e; }
  for (const l of [1, 3, 6, 9, 12, 16, 17, 20, 24, 25, 30]) for (let i = 0; i < 10; i++) {
    const p = T.makePuzzle(l), e = p.given.filter(v => !v).length, want = T.emptyFor(l);
    ok(e === p.empties && e <= want, '第 ' + l + ' 關：空格數 ' + e + ' 不會超過要的 ' + want);
    ok(e >= Math.min(want, 3), '第 ' + l + ' 關：空格至少 ' + Math.min(want, 3) + ' 個（實際 ' + e + '，要的是 ' + want + '；架子撐不住那麼多空格時取撐得住的最大值）');
  }
}
// V1.43.1：限時答題（原本不限時）：空格越多時間越長，後面每格的秒數變少
{
  // 玩家自己調過 TIME_CELL（目前 4 → 6，後面每格的秒數反而變多）：測試跟著參數走，不假設是變多還是變少
  ok(T.TIME_BASE > 0 && T.TIME_CELL[0] > 0 && T.TIME_CELL[1] > 0, '限時參數');
  for (const l of [1, 15, 30]) ok(T.timeFor(l, 12) > T.timeFor(l, 5), '第 ' + l + ' 關：空格越多時間越長');
  ok((T.timeFor(30, 10) - T.timeFor(1, 10)) * (T.TIME_CELL[1] - T.TIME_CELL[0]) >= 0, '每格秒數隨關卡的走向，跟 TIME_CELL 一致');
  const minCell = Math.min(T.TIME_CELL[0], T.TIME_CELL[1]);
  for (const l of [1, 5, 10, 20, 30]) { const p = T.makePuzzle(l), e = p.given.filter(v => !v).length, t = T.timeFor(l, e); ok(e >= 1 && t / e >= minCell, '第 ' + l + ' 關每個空格至少 ' + minCell + ' 秒：' + e + ' 格 ' + t.toFixed(0) + ' 秒'); }
}
// V1.47（玩家意見）：下面的重量清單最多兩橫行、依箱數縮放；數字依字數縮小字級；架子大小也看高度；前幾關才有「提示」；可以從最佳關卡進場
{
  const W = 472, trayW = Math.floor(W * 0.96);
  for (let n = 1; n <= 40; n++) {
    const c = T.chipLayout(n, trayW);
    ok(c.rows >= 1 && c.rows <= T.TRAY_ROWS, n + ' 顆重量：最多 ' + T.TRAY_ROWS + ' 行（' + c.rows + '）');
    ok(c.size >= T.CHIP_MIN && c.size <= T.CHIP_MAX && c.width <= trayW, n + ' 顆：每顆 ' + c.size + 'px、清單寬 ' + c.width + ' 放得進 ' + trayW);
    ok(c.perRow * c.rows >= n && c.perRow * (c.rows - 1) < n, n + ' 顆：每行 ' + c.perRow + '、' + c.rows + ' 行剛好放得下');
    if (n >= 2) { const s = T.chipLayout(n - 1, trayW).size; ok(s >= c.size, '箱子越多每顆越小或一樣大（' + (n - 1) + ' → ' + n + '：' + s + ' → ' + c.size + '）'); }
  }
  ok(T.chipLayout(4, trayW).size === T.CHIP_MAX && T.chipLayout(4, trayW).rows === 1, '箱子少：一行、最大邊長');
  // 實際用「出題器」出的題目：每一關的重量清單都是兩行以內
  for (const l of [1, 6, 12, 20, 30, 60]) { const p = T.makePuzzle(l, rnd), e = p.given.filter(v => !v).length, c = T.chipLayout(e, trayW); ok(c.rows <= 2, '第 ' + l + ' 關（' + e + ' 個空格）清單 ' + c.rows + ' 行、每顆 ' + c.size + 'px'); }
  // 數字不超出方格：字數越多字級越小；「長度 × 0.62 倍字級」一定不超過方格內寬
  for (const box of [26, 40, 52, 66, 80]) for (let len = 1; len <= 5; len++) {
    const f = T.fitFs(len, box, 40); ok(f <= 40 && f >= 10, '字級範圍');
    if (f > 10) ok(len * 0.62 * f <= box - 6, len + ' 個字、方格 ' + box + 'px：字級 ' + f + ' 放得下（寬約 ' + (len * 0.62 * f).toFixed(0) + '）');
    if (len > 1) ok(f <= T.fitFs(len - 1, box, 40), '字數越多字級越小或一樣');
  }
  ok(T.fitFs(1, 80, T.CELL_FS) === T.CELL_FS, '一位數、方格夠大：用最大字級');
  // 架上每格：寬度、高度都放得下（5×6 在 H＝667 時不會把清單與按鈕擠出畫面）
  for (const [r, c, e] of [[3, 3, 4], [3, 4, 7], [4, 4, 10], [4, 5, 14], [5, 5, 18], [5, 6, 20]]) {
    const ch = T.chipLayout(e, trayW), trayH = ch.rows * ch.size + (ch.rows - 1) * 6, cell = T.cellFor(W, 667, r, c, trayH);
    const total = 6 + 26 + 4 + 20 + 6 * (r - 1) + r * cell + 36 + 30 + trayH + 60;
    ok(cell >= 30 && cell <= T.CELL_MAX && total <= 667 + 1, r + '×' + c + '、' + e + ' 個空格：每格 ' + cell + 'px、全部高度 ' + total + ' ≤ 667');
    ok(c * cell + (c - 1) * 6 <= W * 0.86, r + '×' + c + '：架子寬度放得進畫面');
  }
}
{
  const fs = require('fs'), path = require('path'), src = fs.readFileSync(path.join(__dirname, '../../js/reaction_boxstack.js'), 'utf8');
  ok(/HINTS > 0 && kit\.hintsAllowed\(level\)\) tools\.appendChild\(btnHint\)/.test(src), '提示按鈕只在前 kit.HINT_LEVELS 關放（kit.hintsAllowed）');
  ok(!/resume:\s*false/.test(src), '沒有 resume:false——重玩時會從「最佳關卡 − 4」進場（kit.run 統一處理）');
}
console.log(bad ? 'FAILED ' + bad : 'ALL PASS');
process.exitCode = bad ? 1 : 0;
