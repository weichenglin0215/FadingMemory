// 刪數湊和（sumdel）：目標與差額、解的個數（唯一）、出題、難度曲線、提示
const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_sumdel.js'); const T = G.test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const SEED = seedOf(20261103); const rnd = rng(SEED);

ok(G.id === 'sumdel' && [...G.name].length <= 5 && /\*\*/.test(G.rule) && G.score.better === 'max' && G.score.min === 1 && G.score.max === 90, '登記資料');
// 難度曲線（跟著 STAGES／NUM_MAX／RAMP_LEVELS 走）
T.STAGES.forEach((st, i) => { const from = i === 0 ? 1 : T.STAGES[i - 1].to + 1; ok(T.sizeFor(from) === st.n && T.sizeFor(Math.min(st.to, from + 3)) === st.n, '方陣大小 ' + st.n); });
// 玩家意見（V1.65）：第 1 關 3×3、第 3 關 4×4、第 7 關 5×5、第 15 關 6×6
ok(T.sizeFor(1) === 3 && T.sizeFor(2) === 3 && T.sizeFor(3) === 4 && T.sizeFor(6) === 4 && T.sizeFor(7) === 5 && T.sizeFor(14) === 5 && T.sizeFor(15) === 6 && T.sizeFor(90) === 6, '方陣大小：第 1 關 3×3、第 3 關 4×4、第 7 關 5×5、第 15 關 6×6');
ok(T.STAGES.every(st => T.TIME_S[st.n] >= 60), '每個方陣大小都有時間限制：' + JSON.stringify(T.TIME_S));
// 目標旁邊「還差多少」只在前兩關
ok(T.DIFF_UNTIL === 2 && T.showDiffAt(1) && T.showDiffAt(2) && !T.showDiffAt(3) && !T.showDiffAt(30), '還差多少：第 1～2 關才有');
// 雙胞胎：同一排／列的相同數字或「和」
ok(T.twinsFor(1, 5) === 0 && T.twinsFor(T.TWIN_FROM - 1, 5) === 0 && T.twinsFor(T.TWIN_FROM, 5) >= 1 && T.twinsFor(T.RAMP_LEVELS, 5) === Math.round(T.TWINS[1] * 5), '雙胞胎組數：第 ' + T.TWIN_FROM + ' 關前 0、之後遞增到 ' + T.TWINS[1] + '×邊長');
for (let l = 2; l <= 60; l++) for (const n of [3, 4, 5, 6]) ok(T.twinsFor(l, n) >= T.twinsFor(l - 1, n), '雙胞胎單調 ' + l);
{ let dup = 0, sum = 0, lines = 0;
  for (let i = 0; i < 3000; i++) {
    const n = 3 + (i % 4), mx = 9 + (i % 22), nums = []; for (let k = 0; k < n * n; k++) nums.push(1 + Math.floor(rnd() * mx));
    const before = nums.slice(), idx = T.plantTwin(nums, n, mx, rnd);
    ok(idx && (idx.length === 2 || idx.length === 3) && new Set(idx).size === idx.length && nums.every(v => v >= 1 && v <= mx), 'plantTwin 回傳 2 或 3 個不同的格子、數字都在 1～' + mx);
    const rows = new Set(idx.map(k => Math.floor(k / n))), cols = new Set(idx.map(k => k % n)); ok(rows.size === 1 || cols.size === 1, '雙胞胎在同一排或同一列'); lines++;
    if (idx.length === 2) { dup++; ok(nums[idx[0]] === nums[idx[1]], '兩格相同的數字'); } else { sum++; ok(nums[idx[0]] === nums[idx[1]] + nums[idx[2]], '一格＝另兩格的和：' + nums[idx[0]] + '＝' + nums[idx[1]] + '＋' + nums[idx[2]]); }
    ok(nums.filter((v, k) => v !== before[k]).length <= 3, '最多改 3 格');
  }
  ok(dup > 1000 && sum > 1000, '兩種雙胞胎各一半：相同 ' + dup + '、和 ' + sum); }
ok(T.maxNumFor(1) === T.NUM_MAX[0] && T.maxNumFor(T.RAMP_LEVELS) === T.NUM_MAX[1] && T.maxNumFor(200) === T.NUM_MAX[1], '數字範圍 ' + T.NUM_MAX);
for (let l = 2; l <= 60; l++) ok(T.maxNumFor(l) >= T.maxNumFor(l - 1) && T.sizeFor(l) >= T.sizeFor(l - 1), '單調 ' + l);

// 目標與差額
{
  const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9], keep = [true, false, true, true, true, false, true, true, false], n = 3;
  const t = T.targetsOf(nums, keep, n);
  ok(t.rowT[0] === 1 + 3 && t.rowT[1] === 4 + 5 && t.rowT[2] === 7 + 8 && t.colT[0] === 1 + 4 + 7 && t.colT[1] === 5 + 8 && t.colT[2] === 3 + 6 * 0 + 0, '各排各列的目標：' + JSON.stringify(t));
  const all = nums.map(() => true);
  const d = T.diffsOf(nums, all, n, t.rowT, t.colT);
  ok(d.rows[0] === 6 - 4 && d.cols[2] === 18 - 3, '全部留著時：總和 − 目標＝還要再刪的量：' + JSON.stringify(d));
  ok(T.isSolved(nums, keep, n, t.rowT, t.colT) && !T.isSolved(nums, all, n, t.rowT, t.colT), '剛好＝解開');
  const over = keep.slice(); over[0] = false;
  ok(T.diffsOf(nums, over, n, t.rowT, t.colT).rows[0] === -1, '刪過頭＝負數');
}
// 解的個數：已知的小例子（2×2：全部數字相同時有多種刪法）
ok(T.countSolutions([1, 1, 1, 1], 2, [1, 1], [1, 1], 5) === 2, '2×2 全是 1、每排每列目標 1：兩種刪法（對角線）');
ok(T.countSolutions([1, 2, 3, 4], 2, [1, 4], [1, 4], 5) === 1, '2×2：目標排 1、4、列 1、4 → 只能留 1 和 4（唯一）');
ok(T.countSolutions([5, 5, 5, 5], 2, [7, 7], [7, 7], 5) === 0, '湊不出來＝0 解');

// 出題：答案存在、唯一、符合規則
for (const lv of [1, 2, 3, 6, 7, 14, 15, 30, 60]) for (let i = 0; i < 20; i++) {
  const p = T.makePuzzle(lv, rnd), n = p.n;
  ok(n === T.sizeFor(lv) && p.nums.length === n * n && p.nums.every(v => v >= 1 && v <= p.max) && p.max === T.maxNumFor(lv), '第 ' + lv + ' 關：數字範圍與大小');
  ok(T.isSolved(p.nums, p.keep, n, p.rowT, p.colT), '第 ' + lv + ' 關：答案成立');
  ok(T.countSolutions(p.nums, n, p.rowT, p.colT, 2) === 1, '第 ' + lv + ' 關：答案唯一');
  const dels = p.keep.filter(k => !k).length;
  ok(dels >= Math.ceil(n * n * T.DEL_MIN), '第 ' + lv + ' 關：至少刪 ' + Math.ceil(n * n * T.DEL_MIN) + ' 格：' + dels);
  for (let r = 0; r < n; r++) { let kr = 0, kc = 0; for (let c = 0; c < n; c++) { if (p.keep[r * n + c]) kr++; if (p.keep[c * n + r]) kc++; } ok(kr > 0 && kr < n && kc > 0 && kc < n, '每排每列至少刪一格、留一格'); }
}
// 高關卡真的有雙胞胎：同一排／列出現相同數字的機率明顯比第 1 關高
{ const dupRate = lv => { let hit = 0, tot = 0; for (let i = 0; i < 60; i++) { const p = T.makePuzzle(lv, rnd), n = p.n; for (let r = 0; r < n; r++) { const row = [], col = []; for (let c = 0; c < n; c++) { row.push(p.nums[r * n + c]); col.push(p.nums[c * n + r]); } tot += 2; if (new Set(row).size < n) hit++; if (new Set(col).size < n) hit++; } } return hit / tot; };
  const lo = dupRate(1), hi = dupRate(30); ok(hi > lo + 0.15, '同一排／列有相同數字的比例：第 1 關 ' + (100 * lo).toFixed(0) + '% → 第 30 關 ' + (100 * hi).toFixed(0) + '%');
  // 和的雙胞胎：同一排／列有「一個數字等於另外兩個的和」
  const sumRate = lv => { let hit = 0, tot = 0; for (let i = 0; i < 60; i++) { const p = T.makePuzzle(lv, rnd), n = p.n; for (let r = 0; r < n; r++) for (const line of [0, 1]) { const arr = []; for (let c = 0; c < n; c++) arr.push(line ? p.nums[c * n + r] : p.nums[r * n + c]); tot++; let f = false; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) for (let d = b + 1; d < n; d++) if (a !== b && a !== d && arr[a] === arr[b] + arr[d]) f = true; if (f) hit++; } } return hit / tot; };
  const s1 = sumRate(1), s30 = sumRate(30); ok(s30 > s1, '同一排／列有「一個數＝另兩個的和」的比例：第 1 關 ' + (100 * s1).toFixed(0) + '% → 第 30 關 ' + (100 * s30).toFixed(0) + '%'); }
// V1.71 起手點：用另一套寫法自己推一遍（不靠被測的 lineLogic），確認「不用猜就解得完」與「一開局能確定的格子」跟目標接近
function deduce(p) {
  const n = p.n, st = new Array(n * n).fill(null); let open = -1;
  for (let round = 0; round < 60; round++) {
    const found = new Map();
    for (let q = 0; q < 2 * n; q++) {
      const idx = Array.from({ length: n }, (_, c) => q < n ? q * n + c : c * n + q - n), target = q < n ? p.rowT[q] : p.colT[q - n], ways = [];
      for (let m = 0; m < 2 ** n; m++) { const keep = idx.map((_, c) => (m >> c) % 2 === 1); if (idx.some((i, c) => st[i] !== null && st[i] !== keep[c])) continue; if (idx.reduce((a, i, c) => a + (keep[c] ? p.nums[i] : 0), 0) === target) ways.push(keep); }
      idx.forEach((i, c) => { if (st[i] === null && ways.length && ways.every(w => w[c] === ways[0][c])) found.set(i, ways[0][c]); });
    }
    found.forEach((v, i) => { st[i] = v; });
    if (open < 0) open = found.size / (n * n);
    if (!found.size) break;
  }
  return { solved: st.every((v, i) => v === p.keep[i]), open };
}
{ const avg = {}; let near = 0, total = 0;
  for (const lv of [1, 2, 3, 6, 7, 10, 14, 15, 20, 21, 25, 30, 60]) { let sum = 0; for (let i = 0; i < 20; i++) { const p = T.makePuzzle(lv, rnd), d = deduce(p); total++;
      ok(d.solved, '第 ' + lv + ' 關：不用猜，一條線一條線推就解得完，而且跟答案一樣'); ok(Math.abs(d.open - p.open) < 1e-9, '第 ' + lv + ' 關：附的 open 跟自己推的一樣：' + p.open + ' vs ' + d.open);
      if (Math.abs(d.open - T.openFor(lv)) <= T.OPEN_TOL * 2 + 1e-9) near++; sum += d.open; } avg[lv] = sum / 20; }
  console.log('一開局能確定的格子比例：' + Object.keys(avg).map(k => '第 ' + k + ' 關 ' + avg[k].toFixed(2)).join('、'));
  ok(near / total > 0.95, '起手點跟目標接近：' + near + '／' + total);
  ok(avg[1] > 0.95 && avg[3] > 0.9 && avg[10] < 0.9 && avg[30] < 0.45 && avg[21] > avg[20], '起手點越來越少（第 1 關幾乎全部 → 第 30 關四成以下），第 21 關是喘息關'); }
ok(T.openFor(1) === T.OPEN[0] && Math.abs(T.openFor(T.RAMP_LEVELS) - T.OPEN[1]) < 1e-9 && T.openFor(7) > T.openFor(8) && T.openFor(15) > T.openFor(16), '起手點目標：頭尾照參數、方陣剛變大的那一關放寬');
for (const lv of [1, 2]) for (let i = 0; i < 40; i++) { const p = T.makePuzzle(lv, rnd); ok(T.mustDelete(p.nums, p.n, p.rowT, p.colT) >= T.EASY_MUST, '第 ' + lv + ' 關至少有 ' + T.EASY_MUST + ' 格比目標還大（一看就知道要刪）'); }
// 有效的雙胞胎：放完之後，那一排（列）至少有兩種湊法
{ let two = 0, tot = 0; for (let i = 0; i < 2000; i++) { const n = 4 + i % 3, mx = 9 + i % 22, nums = Array.from({ length: n * n }, () => 1 + Math.floor(rnd() * mx)), keep = nums.map(() => rnd() < 0.55), before = nums.slice();
    if (!T.plantRival(nums, keep, n, mx, rnd)) continue; tot++; ok(nums.every(v => v >= 1 && v <= mx), 'plantRival 的數字都在 1～' + mx);
    const t = T.targetsOf(nums, keep, n), changed = nums.map((v, k) => v !== before[k] ? k : -1).filter(k => k >= 0); if (!changed.length) { two++; continue; }
    let hit = false; for (let q = 0; q < 2 * n; q++) { const idx = Array.from({ length: n }, (_, c) => q < n ? q * n + c : c * n + q - n); if (!idx.some(k => changed.includes(k))) continue; const g = q < n ? t.rowT[q] : t.colT[q - n]; let w = 0; for (let m = 0; m < 2 ** n; m++) if (idx.reduce((a, k, c) => a + ((m >> c) % 2 ? nums[k] : 0), 0) === g) w++; if (w >= 2) hit = true; }
    if (hit) two++; }
  ok(tot > 1500 && two === tot, '有效的雙胞胎讓那一排至少有兩種湊法：' + two + '／' + tot); }
// 出題速度
for (const lv of [1, 14, 30, 60]) { const t0 = Date.now(); for (let i = 0; i < 30; i++) T.makePuzzle(lv, rnd); const per = (Date.now() - t0) / 30; ok(per < 60, '第 ' + lv + ' 關出題夠快：' + per.toFixed(1) + ' 毫秒'); }
// 版面：格子盡量占滿寬度（不同方陣大小）、字體大小的估計
{ ok(T.CELL_MAX >= 120 && T.HEAD_W > 0, '格子大小上限夠大（讓 3×3 也能占滿寬度）'); for (const n of [3, 4, 5, 6]) { const W = 472, cell = Math.min(T.CELL_MAX, Math.floor((W * 0.96 - T.HEAD_W - n * 4) / n)); const used = T.HEAD_W + n * cell + n * 4; ok(used >= W * 0.9 && used <= W, n + '×' + n + '：盤面寬 ' + used + ' px 占舞台 ' + Math.round(100 * used / W) + '%（≥ 90%）'); } }
// 提示：標的是「跟答案不同」的格子
for (let i = 0; i < 40; i++) {
  const p = T.makePuzzle(1 + i % 30, rnd), cur = p.nums.map(() => true);
  const c = T.hintCell(p, cur);
  ok(c >= 0 && cur[c] !== p.keep[c], '提示標的格子跟答案不同');
  ok(T.hintCell(p, p.keep.slice()) === -1, '全對＝沒有提示');
}
// 唯一解比例（出題器沒有退到保底）
{ let uniq = 0; for (let i = 0; i < 100; i++) { const p = T.makePuzzle(1 + i % 40, rnd); if (T.countSolutions(p.nums, p.n, p.rowT, p.colT, 2) === 1) uniq++; } ok(uniq === 100, '100 題都是唯一解：' + uniq); }
ok(T.rating(30) !== T.rating(1) && T.MAX_LEVEL === 90, '評語與上限');

console.log(bad ? 'FAILED ' + bad + '（seed ' + SEED + '）' : 'ALL PASS');
process.exitCode = bad ? 1 : 0;
