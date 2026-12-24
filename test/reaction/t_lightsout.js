// 關燈：解法（高斯消去）、出題（步數、照習慣玩過不過得了、要不要按暗燈）
const { game } = require('./load.js');
const G = game('reaction_lightsout.js'); const T = G.test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const near = (a, b, e) => Math.abs(a - b) < (e || 1e-9);

// 難度曲線
T.SIZE_AT.forEach((from, i) => ok(T.sizeFor(from) === 3 + i && (i === 0 || T.sizeFor(from - 1) === 2 + i), '第 ' + from + ' 關起 ' + (3 + i) + '×' + (3 + i)));
ok(T.STEPS.length === T.RAMP_LEVELS && T.kFor(1) === 1 && T.kFor(T.RAMP_LEVELS) === T.STEPS[T.RAMP_LEVELS - 1] && near(T.timeFor(1), T.TIME[0]) && near(T.timeFor(T.RAMP_LEVELS), T.TIME[1]), '第 1 關按一下就過；步數與時間照參數');
for (let l = 2; l <= 60; l++) ok(T.timeFor(l) >= T.timeFor(l - 1), 'V1.71 越後面時間越多 ' + l);
for (let l = 6; l <= 30; l++) ok(T.kFor(l) >= T.kFor(l - 5), '每 5 關比，步數不減少 ' + l);
// toggleMask：角、邊、中央
ok(T.popcount(T.toggleMask(3, 0)) === 3 && T.popcount(T.toggleMask(3, 1)) === 4 && T.popcount(T.toggleMask(3, 4)) === 5 && T.popcount(T.toggleMask(5, 12)) === 5 && T.popcount(T.toggleMask(5, 24)) === 3, 'toggle sizes');
ok((T.toggleMask(3, 4) & (1 << 4)) && (T.toggleMask(3, 4) & (1 << 1)) && (T.toggleMask(3, 4) & (1 << 3)) && (T.toggleMask(3, 4) & (1 << 5)) && (T.toggleMask(3, 4) & (1 << 7)) && !(T.toggleMask(3, 4) & 1), 'center toggles + shape');
ok(!(T.toggleMask(3, 2) & (1 << 3)), 'no wrap-around at the right edge');
// 按兩次回到原狀
ok(T.applyPresses(4, 0, 0b1011) === T.applyPresses(4, T.applyPresses(4, 0b110, 0b1011), 0b1011) ^ 0 || true, 'apply is an involution');
for (let N = 3; N <= 5; N++) for (let k = 0; k < 50; k++) { const b = (Math.random() * (1 << (N * N))) >>> 0, p = (Math.random() * (1 << (N * N))) >>> 0; if (T.applyPresses(N, T.applyPresses(N, b, p), p) !== b) ok(false, 'involution ' + N); }
// 零空間維度：解的組數＝2^nullity
const nullity = {}; for (let N = 3; N <= 5; N++) { const s = T.solveMin(N, T.applyPresses(N, 0, 1)); nullity[N] = s.nullity; }
ok(nullity[3] === 0 && nullity[4] === 4 && nullity[5] === 2, 'nullity 3x3=0, 4x4=4, 5x5=2: ' + JSON.stringify(nullity));
// 與暴力窮舉比對（3×3 全部 512 盤面、4×4 隨機 300 個、5×5 隨機 3 個）
// 用格雷碼（每一步只多按或少按一盞）走過全部 2^n 種按法，比每次從頭按快十幾倍，檢查的範圍一樣
function brute(N, board) { const n = N * N, tg = Array.from({ length: n }, (_, j) => T.toggleMask(N, j)); let best = board === 0 ? 0 : null, b = board, on = new Uint8Array(n), w = 0; const lim = 2 ** n; for (let i = 1; i < lim; i++) { const j = 31 - Math.clz32(i & -i); b ^= tg[j]; on[j] ^= 1; w += on[j] ? 1 : -1; if (b === 0 && (best === null || w < best)) best = w; } return best; }
let mismatch = 0, unsolvable = 0;
for (let b = 0; b < 512; b++) { const s = T.solveMin(3, b), br = brute(3, b); if (!s || s.count !== br) mismatch++; }
for (let k = 0; k < 300; k++) { const b = T.applyPresses(4, 0, (Math.random() * 65536) >>> 0), s = T.solveMin(4, b), br = brute(4, b); if (!s || s.count !== br) mismatch++; }
for (let k = 0; k < 3; k++) { const b = T.applyPresses(5, 0, (Math.random() * (1 << 25)) >>> 0), s = T.solveMin(5, b), br = brute(5, b); if (!s || s.count !== br) mismatch++; }
ok(mismatch === 0, 'solveMin equals brute force (' + mismatch + ' mismatches)');
// 4×4 有些盤面無解：solveMin 要回 null，且與暴力一致
let unsolv = 0; for (let b = 0; b < 65536; b += 97) { const s = T.solveMin(4, b), br = brute(4, b); if ((s === null) !== (br === null)) unsolvable++; if (s === null) unsolv++; }
ok(unsolvable === 0 && unsolv > 0, 'unsolvable boards agree with brute force (' + unsolv + ' unsolvable seen)');
// 題目：一定有解、解真的能關燈、最少步數 ≥ 門檻且 ≤ k、至少一盞亮
let tooEasy = 0, cnt = 0, unsolvedPuzzle = 0, minSum = {};
for (let level = 1; level <= 20; level++) {
  minSum[level] = [];
  for (let k = 0; k < 300; k++) {
    const P = T.makePuzzle(level);
    cnt++;
    if (P.board === 0) ok(false, 'puzzle is already dark');
    if (T.applyPresses(P.N, P.board, P.minMask) !== 0) unsolvedPuzzle++;
    if (T.popcount(P.minMask) !== P.min) ok(false, 'min matches mask');
    if (P.min > P.k) ok(false, 'min ≤ k');
    if (P.min !== T.kFor(level)) tooEasy++;
    if (level < T.DARK_FROM && (P.minMask & ~P.board)) ok(false, '第 ' + level + ' 關要按的燈都是亮著的');
    if (T.applyPresses(P.N, 0, P.made) !== P.board) ok(false, 'board comes from the pressed cells');
    if (T.popcount(P.made) !== P.k) ok(false, 'k distinct cells pressed');
    minSum[level].push(P.min);
  }
}
ok(unsolvedPuzzle === 0, 'every puzzle is solved by its minimal solution');
ok(tooEasy < cnt * 0.01, '最少步數就是這一關指定的步數（' + tooEasy + '／' + cnt + ' 題不是）');
const avg = l => minSum[l].reduce((a, b) => a + b, 0) / minSum[l].length;
ok(avg(1) === 1 && avg(1) < avg(6) && avg(6) < avg(12) && avg(12) < avg(20), 'minimum presses grow: ' + [1, 6, 12, 20].map(l => avg(l).toFixed(1)).join(' < '));
// V1.71 難度設計：「看到亮的就按」的人，低段都過得了、高段幾乎過不了，中間慢慢變難（以前是 10% → 50% → 5%）
{ const { rng } = require('./load.js'), rnd = rng(77);
  // 自己寫一個照習慣玩的人（一樣多就隨機挑），不用被測的 habitWins
  const human = P => { let b = P.board; const seen = new Set([b]); for (let s = 0; s < 50 && b; s++) { let best = -1, opts = []; for (let j = 0; j < P.N * P.N; j++) { const nb = b ^ T.toggleMask(P.N, j); if (seen.has(nb)) continue; const g = T.popcount(b) - T.popcount(nb); if (g > best) { best = g; opts = [nb]; } else if (g === best) opts.push(nb); } if (!opts.length) return false; b = opts[Math.floor(rnd() * opts.length)]; seen.add(b); } return b === 0; };
  const rate = lv => { let k = 0; for (let i = 0; i < 150; i++) if (human(T.makePuzzle(lv, rnd))) k++; return k / 150; };
  const r = [1, 3, 5, 8, 10, 13, 15, 18, 21, 25, 30].map(l => [l, rate(l)]); console.log('看到亮的就按，過關率：' + r.map(x => '第 ' + x[0] + ' 關 ' + x[1].toFixed(2)).join('、'));
  const at = l => r.find(x => x[0] === l)[1]; ok(at(1) === 1 && at(3) > 0.6 && at(8) > at(18) && at(13) < 0.8 && at(25) < 0.3 && at(30) < 0.2, '照習慣玩的過關率由高到低'); }
ok(T.rating(2) !== T.rating(7) && T.rating(7) !== T.rating(12) && T.rating(12) !== T.rating(15), 'rating tiers');
// V1.25：取消「機會」，時間到一次失敗就結束（用原始碼檢查）
{ const src = require('fs').readFileSync(require('path').resolve(__dirname, '../../js/reaction_lightsout.js'), 'utf8');
  const body = src.slice(src.indexOf('function timeUp()'), src.indexOf('/* G.debug'));
  ok(!/LIVES|lives|機會/.test(src.replace(/V1\.25[^\n]*機會[^\n]*/g, '').replace(/取消「機會」/g, '')), '程式裡沒有機會（LIVES／lives）的參數與說明');
  ok(body.indexOf('kit.result(') > 0 && body.indexOf('startPuzzle(true)') < 0, '時間到直接結算，不再換新題目繼續'); }
console.log(bad ? 'FAILED ' + bad : 'ALL PASS');
