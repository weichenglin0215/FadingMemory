// 數字方格系列（連號長龍、拖曳湊十）的「爆炸方格」檢查（V1.60，玩家回饋：下面的方格湊不出來、一直卡在下面）：
//   · 參數：BOMB_LEN（超過幾格產生爆炸方格）、BOMB_BOTH_LEN（超過幾格產生十字）、BLAST_GAIN（波及的格子怎麼算分）——兩款遊戲各有自己的一份（V1.60.1 玩家要求：難度不同，不共用）
//   · bombKindFor：不夠長不產生、超過 BOMB_LEN 隨機垂直／水平、超過 BOMB_BOTH_LEN 十字
//   · blastScore：BLAST_GAIN＝1 時，波及的格子跟一般方格一樣、接在這一串後面繼續算（玩家的例子：5 格 15 分＋波及 4 格 30 分＝45 分）
//   · blastTimes（引爆的時間表：光束一格一格往外衝、連鎖的爆炸方格蓄力後才炸）、keyframe（變身動畫的關鍵影格）
//   · reshuffle（盤面沒有能收走的一串時重新安排：方格全部保留、只換位置、新盤面一定有得拿；實在排不出來才改數字）
//   · blastCells：垂直＝整欄、水平＝整列、十字＝整欄加整列
//   · planRemoval：這串裡的爆炸方格會引爆、連鎖引爆；最後拖的那一格變成新的爆炸方格（不會被這次的爆炸清掉）
//   · 兩款遊戲的 commit：爆炸方格跟著方格往下掉、引爆之後同欄／同列清空補滿、得分只照規則算（＋BLAST_GAIN）、一直玩下去盤面永遠是滿的
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../../') + '/';
const { game, rng, seedOf } = require('./load.js');
const NC = game('reaction_numchain.js'), SU = game('reaction_sumten.js');
const T = NC.test, S = SU.test;
let bad = 0, total = 0; const ok = (c, m) => { total++; if (!c) { bad++; console.log('FAIL', m); } };
const rnd = rng(seedOf(20261202));
const G8 = T.gridOf(8, 11), G5 = T.gridOf(5, 7);

// ── 參數：兩款遊戲各有自己的一份 ──
ok(T.BOMB_LEN > 0 && T.BOMB_BOTH_LEN > T.BOMB_LEN, '連號長龍的 BOMB_LEN／BOMB_BOTH_LEN 是合理的值（你自己調的，目前 ' + T.BOMB_LEN + '／' + T.BOMB_BOTH_LEN + '）');
// 下面的測試都以「超過 6 格產生爆炸方格、超過 12 格產生十字、波及不計分」為準：先把兩款的參數固定成這組（不受你調過的值影響；測試是獨立的程序，不會改到遊戲檔裡你調的值）
T.setBlast(6, 12, 0); S.setBlast(6, 12, 0);
const OPT = { len: T.BOMB_LEN, both: T.BOMB_BOTH_LEN };
ok(T.BOMB_BOTH_LEN > T.BOMB_LEN && T.BLAST_GAIN >= 0 && T.BLAST_COLOR === 'rgb(255, 64, 64)', '十字的門檻比一般高、紅色是 RGB 255,64,64（玩家指定）');
ok(S.BOMB_LEN > 0 && S.BOMB_BOTH_LEN > S.BOMB_LEN && S.BLAST_GAIN >= 0, '拖曳湊十也有自己的 BOMB_LEN／BOMB_BOTH_LEN／BLAST_GAIN');
{ const t0 = [T.BOMB_LEN, T.BOMB_BOTH_LEN, T.BLAST_GAIN], s0 = [S.BOMB_LEN, S.BOMB_BOTH_LEN, S.BLAST_GAIN];
  T.setBlast(3, 9, 1); ok(S.BOMB_LEN === s0[0] && S.BOMB_BOTH_LEN === s0[1] && S.BLAST_GAIN === s0[2] && T.BOMB_LEN === 3 && T.BOMB_BOTH_LEN === 9 && T.BLAST_GAIN === 1, '改連號長龍的參數，拖曳湊十不受影響');
  S.setBlast(8, 20, 0.5); ok(T.BOMB_LEN === 3 && T.BOMB_BOTH_LEN === 9 && T.BLAST_GAIN === 1 && S.BOMB_LEN === 8 && S.BOMB_BOTH_LEN === 20 && S.BLAST_GAIN === 0.5, '反過來也一樣');
  T.setBlast.apply(null, t0); S.setBlast.apply(null, s0);
  ok(T.BOMB_LEN === t0[0] && S.BOMB_LEN === s0[0], '測試完參數還原'); }
{ const uiSrc = fs.readFileSync(ROOT + 'js/numgrid_ui.js', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  ok(!/var BOMB_LEN\b|var BOMB_BOTH_LEN\b|var BLAST_GAIN\b/.test(uiSrc) && !/NG\.BOMB_LEN|NG\.BLAST_GAIN/.test(uiSrc), '共用的 js/numgrid_ui.js 不再放這三個參數');
  ['reaction_numchain.js', 'reaction_sumten.js'].forEach(f => { const src = fs.readFileSync(ROOT + 'js/' + f, 'utf8'); ok(/var BOMB_LEN = \d+;/.test(src) && /var BOMB_BOTH_LEN = \d+;/.test(src) && /var BLAST_GAIN = [\d.]+;/.test(src), f + '：三個參數寫在自己檔案的參數區（可以自己調）'); }); }

// ── bombKindFor ──
{ const cnt = { v: 0, h: 0 };
  for (let n = 0; n <= T.BOMB_LEN; n++) ok(T.bombKindFor(n, rnd, OPT) === null, n + ' 格：不產生爆炸方格');
  for (let n = T.BOMB_LEN + 1; n <= T.BOMB_BOTH_LEN; n++) for (let i = 0; i < 100; i++) { const k = T.bombKindFor(n, rnd, OPT); ok(k === 'v' || k === 'h', n + ' 格：垂直或水平'); cnt[k]++; }
  ok(cnt.v > 100 && cnt.h > 100, '垂直、水平都會出現（' + cnt.v + '／' + cnt.h + '）');
  for (const n of [T.BOMB_BOTH_LEN + 1, 20, 40]) ok(T.bombKindFor(n, rnd, OPT) === 'x', n + ' 格：十字');
  ok(T.bombKindFor(50, rnd) === null && T.bombKindFor(50, rnd, {}) === null, '沒給門檻（opts）就永遠不產生'); }

// ── blastCells ──
{ const k = 3 * G8.w + 2;                              // 第 3 列第 2 欄
  const v = T.blastCells(G8, k, 'v'), h = T.blastCells(G8, k, 'h'), x = T.blastCells(G8, k, 'x');
  ok(v.length === G8.h && v.every(i => i % G8.w === 2) && v.indexOf(k) >= 0, '垂直：整欄 ' + G8.h + ' 格（含自己）');
  ok(h.length === G8.w && h.every(i => Math.floor(i / G8.w) === 3) && h.indexOf(k) >= 0, '水平：整列 ' + G8.w + ' 格（含自己）');
  ok(x.length === G8.h + G8.w - 1 && new Set(x).size === x.length && x.every(i => i % G8.w === 2 || Math.floor(i / G8.w) === 3), '十字：整欄加整列（交叉那格只算一次）');
  ok(x.slice().sort((a, b) => a - b).join() === x.join(), '格子編號由小到大'); }

// ── planRemoval ──
{ const nb = () => T.emptyBombs(G8.n);
  const chain = [0, 1, 2, 3, 4, 5, 6, 7];             // 一串 8 格（超過 6）：最後拖的第 7 格變成爆炸方格
  let p = T.planRemoval(G8, nb(), chain, 7, rnd, OPT);
  ok(p.bomb && p.bomb.from === 7 && (p.bomb.kind === 'v' || p.bomb.kind === 'h') && p.removed.join() === '0,1,2,3,4,5,6' && p.extra.length === 0 && p.fired.length === 0, '8 格：最後一格不拿掉、變成爆炸方格，其餘 7 格拿掉');
  p = T.planRemoval(G8, nb(), [0, 1, 2], 2, rnd, OPT);
  ok(p.bomb === null && p.removed.join() === '0,1,2', '3 格：沒有新的爆炸方格');
  const longx = []; for (let i = 0; i < T.BOMB_BOTH_LEN + 1; i++) longx.push(i);
  p = T.planRemoval(G8, nb(), longx, longx[longx.length - 1], rnd, OPT);
  ok(p.bomb && p.bomb.kind === 'x' && p.removed.length === longx.length - 1, T.BOMB_BOTH_LEN + 1 + ' 格：十字爆炸方格');
  // 引爆：這串經過一個垂直爆炸方格 → 整欄消失
  let b = nb(); b[1] = 'v';
  p = T.planRemoval(G8, b, [0, 1, 2], 2, rnd, OPT);
  ok(p.fired.length === 1 && p.fired[0].k === 1 && p.fired[0].kind === 'v', '串裡有爆炸方格：引爆');
  ok(p.extra.join() === T.blastCells(G8, 1, 'v').filter(k => k !== 1).join() && p.removed.length === 3 + G8.h - 1, '垂直爆炸：同欄的其餘格子被波及（共拿掉 ' + p.removed.length + ' 格）');
  // 水平、十字
  b = nb(); b[10] = 'h'; p = T.planRemoval(G8, b, [10, 11, 12], 12, rnd, OPT);
  ok(p.removed.length === G8.w && p.removed.every(k => Math.floor(k / G8.w) === 1), '水平爆炸：整列被清掉（' + p.removed.length + ' 格）');
  b = nb(); b[10] = 'x'; p = T.planRemoval(G8, b, [10, 11, 12], 12, rnd, OPT);
  ok(p.removed.length === G8.w + G8.h - 1, '十字爆炸：整欄加整列被清掉（' + p.removed.length + ' 格）');
  // 連鎖：波及的格子裡還有爆炸方格，也跟著炸
  b = nb(); b[0] = 'v'; b[2 * G8.w] = 'h';             // 第 0 欄的垂直爆炸 → 波及第 2 列第 0 欄的水平爆炸 → 整列也清
  p = T.planRemoval(G8, b, [0, 1, 2], 2, rnd, OPT);
  ok(p.fired.length === 2 && p.removed.indexOf(2 * G8.w + 7) >= 0 && p.removed.indexOf(5 * G8.w) >= 0, '連鎖引爆：垂直炸到水平，水平再把整列清掉（引爆 ' + p.fired.length + ' 個）');
  // 新的爆炸方格不會被這次的爆炸清掉
  b = nb(); b[0] = 'v'; const chain2 = [0, G8.w, 2 * G8.w, 3 * G8.w, 4 * G8.w, 5 * G8.w, 6 * G8.w, 7 * G8.w];   // 同一欄往下拖 8 格，最後一格在同一欄
  p = T.planRemoval(G8, b, chain2, 7 * G8.w, rnd, OPT);
  ok(p.bomb && p.bomb.from === 7 * G8.w && p.removed.indexOf(7 * G8.w) < 0 && p.extra.indexOf(7 * G8.w) < 0, '最後一格在爆炸範圍裡：新的爆炸方格是爆炸「之後」才產生，不會被清掉'); }

// ── moveBombs：爆炸方格跟著方格一起掉 ──
{ const vals = Array.from({ length: G5.n }, () => 1 + Math.floor(rnd() * 9)), bombs = T.emptyBombs(G5.n);
  const bk = 1 * G5.w + 2; bombs[bk] = 'h';             // 第 1 列第 2 欄有水平爆炸方格
  const removed = [5 * G5.w + 2, 6 * G5.w + 2];        // 同一欄下面拿掉 2 格 → 它往下掉 2 列
  const cz = T.collapse(G5, vals, removed), plan = { removed, extra: [], fired: [], bomb: null }, mb = T.moveBombs(G5, bombs, cz, plan);
  ok(mb.bombs[3 * G5.w + 2] === 'h' && mb.bombs.filter(Boolean).length === 1 && mb.at === -1, '爆炸方格跟著往下掉 2 列：' + mb.bombs.indexOf('h'));
  const plan2 = { removed: [0], extra: [], fired: [], bomb: { from: 3, kind: 'v' } }, cz2 = T.collapse(G5, vals, [0]), mb2 = T.moveBombs(G5, T.emptyBombs(G5.n), cz2, plan2);
  ok(mb2.at === 3 && mb2.bombs[3] === 'v', '新的爆炸方格：停在它（沒動的那一格）原來的位置'); }

// ── 兩款遊戲的 commit ──
function walkChain(gr, vals, len) {                    // 在盤面上蛇行改出一串連號（連號長龍：1、2、3…）
  const cells = []; for (let i = 0; i < len; i++) { const r = Math.floor(i / gr.w), c = r % 2 ? gr.w - 1 - (i % gr.w) : i % gr.w; cells.push(r * gr.w + c); }
  cells.forEach((k, i) => { vals[k] = 1 + (i % 2); }); return cells; }                                   // 1、2、1、2…（差 1）
const NCB = (len, rr) => { const gr = G8, vals = Array.from({ length: gr.n }, () => 9), cells = walkChain(gr, vals, len), st = T.newState({ gr, vals, level: 1 }); st.sel = cells.slice(); return { st, cells, r: T.commit(st, rr || rnd) }; };
{ let a = NCB(7);
  ok(a.r.ok && a.r.n === 7 && a.r.bomb && a.r.bomb.from === a.cells[6] && a.st.bombs.filter(Boolean).length === 1 && a.st.bombs[a.r.bomb.at] === a.r.bomb.kind, '連號長龍：拖 7 格（超過 6）→ 最後那一格變成爆炸方格（盤面上正好 1 個）');
  ok(a.r.gain === T.chainScore(7) && a.st.score === T.chainScore(7), '得分只照規則算（7 格 ' + T.chainScore(7) + ' 分），產生爆炸方格不另外加分');
  ok(a.r.fresh.length === 6 && a.r.moves.length === G8.n - 6 && a.st.vals.every(v => v >= 1 && v <= 9), '拿掉 6 格、補 6 個新方格，盤面仍是滿的');
  ok(a.st.vals[a.r.bomb.at] === 1 + (6 % 2), '爆炸方格保留原本的數字（第 7 格的 ' + (1 + (6 % 2)) + '）：' + a.st.vals[a.r.bomb.at]);
  a = NCB(6); ok(a.r.ok && a.r.bomb === null && a.st.bombs.every(b => b === null), '拖 6 格（沒超過）：不產生');
  a = NCB(T.BOMB_BOTH_LEN + 1); ok(a.r.ok && a.r.bomb && a.r.bomb.kind === 'x', '拖 ' + (T.BOMB_BOTH_LEN + 1) + ' 格：十字爆炸方格');
  // 再拖一串包含爆炸方格的 → 引爆，整欄／整列消失、盤面補滿
  a = NCB(7, () => 0.1); const bk = a.r.bomb.kind, at = a.r.bomb.at;
  const st = a.st, c = at % G8.w, r0 = Math.floor(at / G8.w);
  // 在爆炸方格旁邊擺出一串 3 格連號（爆炸方格是第 1 格）：同一列往右 3 格（不夠就往左）
  const dir = c + 2 < G8.w ? 1 : -1, trio = [at, at + dir, at + 2 * dir], vv = st.vals[at];
  st.vals[trio[1]] = vv === 1 ? 2 : vv - 1; st.vals[trio[2]] = vv;                                  // 差 1、差 1
  const before = st.vals.slice(), score0 = st.score; st.sel = trio.slice();
  const r2 = T.commit(st, rnd);
  ok(r2.ok && r2.fired.length >= 1 && r2.fired[0].k === at && r2.fired[0].kind === bk, '再拖一串包含爆炸方格 → 引爆（' + bk + '）');
  const wantExtra = T.blastCells(G8, at, bk).filter(k => trio.indexOf(k) < 0).length;
  ok(r2.extra.length >= wantExtra && r2.extra.length === r2.extraVals.length && r2.extra.every((k, i) => r2.extraVals[i] === before[k]), '被波及的格子與它們原本的數字（' + r2.extra.length + ' 格）');
  ok(r2.blastGain === T.blastScore(3, r2.extra.length, T.BLAST_GAIN) && r2.gain === T.chainScore(3) + r2.blastGain && st.score === score0 + r2.gain, '得分＝這一串 ' + T.chainScore(3) + ' 分' + (T.BLAST_GAIN ? '＋波及的 ' + r2.blastGain + ' 分' : '（BLAST_GAIN＝0，波及的格子不算分）'));
  ok(st.vals.every(v => v >= 1 && v <= 9) && st.bombs.every(b => b === null || b === 'v' || b === 'h' || b === 'x'), '引爆之後盤面補滿、爆炸方格標記正常');
  ok(st.bombs[at] === null || r2.bomb, '引爆掉的爆炸方格不會留在盤面上'); }
// 拖曳湊十：長串＝一串很多段湊十
{ const gr = G8, vals = Array.from({ length: gr.n }, () => 9), cells = [];
  for (let i = 0; i < 8; i++) { cells.push(i); vals[i] = i % 2 ? 6 : 4; }                          // 4、6、4、6…：每兩格一段，共 4 段（8 格）
  const st = S.newState({ gr, vals, level: 1 }); st.sel = cells.slice();
  const r = S.commit(st, rnd);
  ok(r.ok && r.segs === 4 && r.gain === 40 && st.score === 40 && r.bomb && r.bomb.from === 7 && st.bombs.filter(Boolean).length === 1, '拖曳湊十：8 格 4 段 → 得 40 分、最後一格變成爆炸方格');
  const r5 = (() => { const v2 = Array.from({ length: gr.n }, () => 9), c2 = []; for (let i = 0; i < 6; i++) { c2.push(i); v2[i] = i % 2 ? 6 : 4; } const s2 = S.newState({ gr, vals: v2, level: 1 }); s2.sel = c2.slice(); return S.commit(s2, rnd); })();
  ok(r5.ok && r5.bomb === null, '拖曳湊十：6 格（沒超過）不產生'); }

// ── blastScore：BLAST_GAIN 決定波及的格子怎麼算分 ──
ok(T.blastScore(5, 4, 1) === 30 && T.chainScore(5) + T.blastScore(5, 4, 1) === 45 && T.chainScore(5) === 15, '玩家的例子（連號長龍）：5 格 1＋2＋3＋4＋5＝15，波及 4 格接著算 6＋7＋8＋9＝30，共 45');
ok(T.blastScore(5, 4, 1) === T.chainScore(9) - T.chainScore(5), '＝連 9 格的分數減掉連 5 格的分數');
ok(T.blastScore(5, 0, 1) === 0 && T.blastScore(5, 4, 0) === 0 && T.blastScore(5, 4, 0.5) === 15 && T.blastScore(3, 10, 1) === T.chainScore(13) - T.chainScore(3), 'BLAST_GAIN＝0 不計分、0.5 一半、沒有波及的格子不加分');
ok(S.blastScore([3, 8, 5, 9], 1) === 25 && S.blastScore([3, 8, 5, 9], 0) === 0 && S.blastScore([], 1) === 0 && S.blastScore([3, 8, 5, 9], 0.5) === 13, '拖曳湊十：波及的方格照一般方格算（數字加起來）：3＋8＋5＋9＝25；0.5 → 13');
// 兩款遊戲的 commit 實際算分（BLAST_GAIN 改成 0／0.5／1 各跑一次）：垂直爆炸方格在第 3 欄，這一串橫著經過它，波及同欄其餘 10 格
{ const mk = (M, vs, cells, bk) => { const gr = G8, vals = Array.from({ length: gr.n }, () => 9); cells.forEach((k, i) => { vals[k] = vs[i]; }); const st = M.newState({ gr, vals, level: 1 }); st.bombs[bk] = 'v'; st.sel = cells.slice(); return st; };
  const t0 = [T.BOMB_LEN, T.BOMB_BOTH_LEN, T.BLAST_GAIN], s0 = [S.BOMB_LEN, S.BOMB_BOTH_LEN, S.BLAST_GAIN];
  const base = [[0, 6], [1, 91], [0.5, 49]];                                         // [BLAST_GAIN, 連號長龍的總分]：6 ＋ round(rate × (chainScore(13) − chainScore(3)))
  base.forEach(([gain, want]) => {
    T.setBlast(6, 12, gain); const st = mk(T, [1, 2, 1], [10, 11, 12], 11), r = T.commit(st, rnd);
    ok(r.ok && r.extra.length === 10 && r.gain === want && r.blastGain === want - 6 && st.score === want, '連號長龍 BLAST_GAIN＝' + gain + '：3 格 6 分、波及 10 格 → 共 ' + want + '（實際 ' + r.gain + '）'); });
  [[0, 10], [1, 100], [0.5, 55]].forEach(([gain, want]) => {
    S.setBlast(6, 12, gain); const st = mk(S, [4, 6], [10, 11], 11), r = S.commit(st, rnd);
    ok(r.ok && r.extra.length === 10 && r.gain === want && r.blastGain === want - 10 && st.score === want, '拖曳湊十 BLAST_GAIN＝' + gain + '：4＋6＝10 分、波及 10 格（每格 9）→ 共 ' + want + '（實際 ' + r.gain + '）'); });
  T.setBlast.apply(null, t0); S.setBlast.apply(null, s0); }

// ── blastTimes：引爆的時間表（光束一格一格往外衝）──
{ const STEP = 30, DELAY = 70, at = (r, c) => r * G8.w + c;
  let k = at(3, 2), tl = T.blastTimes(G8, [{ k, kind: 'v' }], { [k]: 1 }, STEP, DELAY);
  ok(tl.fireAt[k] === 0 && tl.hitAt[k] === 0, '串裡的爆炸方格：時間 0 引爆');
  let good = true; for (let r = 0; r < G8.h; r++) { const c = at(r, 2); if (tl.hitAt[c] !== Math.abs(r - 3) * STEP || tl.by[c] !== k) good = false; }
  ok(good && Object.keys(tl.hitAt).length === G8.h, '垂直：同欄每一格被衝破的時間＝離爆炸方格幾格 × ' + STEP + ' 毫秒（一格一格依序）');
  ok(tl.end === 7 * STEP, '最後一格（離最遠的上下兩端：往下 7 格）在 ' + tl.end + ' 毫秒');
  tl = T.blastTimes(G8, [{ k, kind: 'h' }], { [k]: 1 }, STEP, DELAY);
  good = true; for (let c = 0; c < G8.w; c++) if (tl.hitAt[at(3, c)] !== Math.abs(c - 2) * STEP) good = false;
  ok(good && tl.end === 5 * STEP, '水平：同列依序（最遠 5 格）');
  tl = T.blastTimes(G8, [{ k, kind: 'x' }], { [k]: 1 }, STEP, DELAY);
  ok(Object.keys(tl.hitAt).length === G8.h + G8.w - 1 && tl.hitAt[at(0, 2)] === 3 * STEP && tl.hitAt[at(3, 7)] === 5 * STEP && tl.hitAt[at(3, 2)] === 0, '十字：欄與列同時往外衝');
  // 連鎖：垂直爆炸方格（第 3 列第 2 欄，在串裡）炸到同欄第 6 列的水平爆炸方格 → 蓄力 DELAY 毫秒後才引爆
  const b1 = at(3, 2), b2 = at(6, 2);
  tl = T.blastTimes(G8, [{ k: b1, kind: 'v' }, { k: b2, kind: 'h' }], { [b1]: 1 }, STEP, DELAY);
  ok(tl.fireAt[b1] === 0 && tl.fireAt[b2] === 3 * STEP + DELAY, '連鎖：第二個爆炸方格在光束到達（' + 3 * STEP + '）後蓄力 ' + DELAY + ' 毫秒才引爆：' + tl.fireAt[b2]);
  ok(tl.hitAt[b2] === tl.fireAt[b2] && tl.hitAt[at(6, 5)] === tl.fireAt[b2] + 3 * STEP && tl.by[at(6, 5)] === b2, '連鎖的光束接著往左右衝：第 6 列第 5 欄＝引爆時間 ＋ 3 格');
  ok(tl.hitAt[at(0, 2)] === 3 * STEP && tl.by[at(0, 2)] === b1, '同欄的其他格還是第一顆炸的');
  ok(tl.end === Math.max(...Object.values(tl.hitAt)), 'end＝最後一個時間');
  // 同一格被兩顆炸到：取比較早的
  const c1 = at(1, 1), c2 = at(1, 6);
  tl = T.blastTimes(G8, [{ k: c1, kind: 'x' }, { k: c2, kind: 'x' }], { [c1]: 1, [c2]: 1 }, STEP, DELAY);
  ok(tl.hitAt[at(1, 4)] === 2 * STEP && tl.by[at(1, 4)] === c2 && tl.hitAt[at(1, 3)] === 2 * STEP && tl.by[at(1, 3)] === c1, '兩顆同時炸到同一列：每一格取離得近的那顆（較早）'); }

// ── keyframe（新爆炸方格「變身」的大小變化）──
{ const B = [[0, 1], [0.16, 1.5], [0.42, 0.86], [0.68, 1.1], [1, 1]], K = T.keyframe;
  ok(K(0, B) === 1 && K(0.16, B) === 1.5 && K(0.42, B) === 0.86 && K(0.68, B) === 1.1 && K(1, B) === 1, '關鍵影格：每個影格的值正好是設定的值');
  ok(K(-1, B) === 1 && K(5, B) === 1, '超出 0～1 就停在頭尾的值');
  ok(Math.abs(K(0.08, B) - 1.25) < 1e-9, '兩個影格中間（平滑曲線的一半）＝兩邊的平均：' + K(0.08, B));
  let prev = 1, up = true; for (let u = 0; u <= 0.16; u += 0.01) { const v = K(u, B); if (v < prev - 1e-9) up = false; prev = v; }
  ok(up, '前 16%：一路放大（沒有抖動）');
  ok(typeof T.keyframe === 'function' && S.keyframe === T.keyframe, '兩款共用同一個函式'); }

// ── reshuffle：盤面沒有能收走的一串時，重新安排（方格全部保留、只換位置）──
const sameBag = (a, b) => a.slice().sort().join() === b.slice().sort().join();
{ // 連號長龍：上面 3 列全是 2、下面 4 列全是 3（接縫是一條直線 → 每一格最多只有一個差 1 的鄰居 → 沒有 3 格連號）
  const vals = Array.from({ length: G5.n }, (_, i) => Math.floor(i / G5.w) < 3 ? 2 : 3), bombs = T.emptyBombs(G5.n); bombs[0] = 'h'; bombs[G5.n - 1] = 'x'; bombs[17] = 'v';
  ok(!T.hasMove(G5, vals), '測試盤面：沒有能收走的一串（2 在上、3 在下）');
  const tiers = [v => T.goodBoard(G5, v, 1), v => T.hasMove(G5, v)];
  const a = T.reshuffle(G5, vals, bombs, tiers, rng(seedOf(7)), 30), b = T.reshuffle(G5, vals, bombs, tiers, rng(seedOf(7)), 30);
  ok(a.tier >= 0 && T.hasMove(G5, a.vals), '重新安排之後有得拿（標準 ' + a.tier + '）');
  ok(sameBag(a.vals, vals) && a.vals.length === vals.length, '方格全部保留：每個數字的個數都沒變');
  ok(a.order.length === vals.length && new Set(a.order).size === vals.length && a.order.every((o, p) => a.vals[p] === vals[o] && a.bombs[p] === bombs[o]), 'order 是一個排列：新盤面第 p 格＝原來的第 order[p] 格，爆炸方格跟著方格走');
  ok(a.bombs.filter(Boolean).sort().join() === 'h,v,x', '3 個爆炸方格（h、v、x）都還在');
  ok(JSON.stringify(a.order) === JSON.stringify(b.order), '同一個亂數種子排出來的一樣（可以重現）');
  ok(!a.order.every((o, p) => o === p), '真的換了位置'); }
{ // 拖曳湊十：除了 1、3、3 之外全是 9，1 和 3 擠在左上角被 9 隔開 → 沒有任何一串剛好湊 10；而且「一段湊十」的數量不可能達到 14（夠好的標準排不出來 → 退到比較鬆的標準）
  const vals = Array.from({ length: G5.n }, () => 9); vals[0] = 1; vals[1] = 3; vals[G5.w] = 3;
  ok(!S.hasMove(G5, vals), '測試盤面：沒有能收走的一串');
  const tiers = [v => S.goodBoard(G5, v, 1), v => S.hasMove(G5, v)];
  const a = S.reshuffle(G5, vals, S.emptyBombs(G5.n), tiers, rng(seedOf(9)), 30);
  ok(a.tier === 1 && S.hasMove(G5, a.vals) && sameBag(a.vals, vals), '夠好的標準（至少 14 個「一段湊十」）排不出來，退到「有得拿就好」，方格全部保留（標準 ' + a.tier + '）'); }
{ // 排不出來：全是 5 的連號長龍盤面（差 1 的數字根本不存在）、全是 3 和 9 的拖曳湊十（3a＋9b 湊不出 10）→ tier −1，用 rescue 改幾個數字
  const v5 = Array.from({ length: G5.n }, () => 5), r1 = T.reshuffle(G5, v5, T.emptyBombs(G5.n), [v => T.hasMove(G5, v)], rnd, 10);
  ok(r1.tier === -1 && !T.hasMove(G5, r1.vals), '連號長龍：全是 5 → 怎麼排都不行（tier −1）');
  T.rescue(G5, r1.vals, 1, rnd); ok(T.hasMove(G5, r1.vals), 'rescue 改幾個數字之後有得拿');
  const v39 = Array.from({ length: G5.n }, (_, i) => i % 3 ? 3 : 9), r2 = S.reshuffle(G5, v39, S.emptyBombs(G5.n), [v => S.hasMove(G5, v)], rnd, 10);
  ok(r2.tier === -1 && !S.hasMove(G5, r2.vals), '拖曳湊十：只有 3 和 9 → 怎麼排都湊不出 10（tier −1）');
  S.rescue(G5, r2.vals, 1, rnd); ok(S.hasMove(G5, r2.vals), 'rescue 之後有得拿');
  const r3 = T.reshuffle(G5, v5, null, [], rnd, 10); ok(r3.tier === -1 && r3.vals.length === G5.n && r3.bombs.every(b => b === null), '沒有標準、沒有爆炸方格的陣列：也不會當掉'); }
{ // hasMove 跟 bestChain／bestMove 一致：連續玩的盤面永遠有得拿（兩款各 3 個關卡）
  let good = true;
  for (const [M, lvs] of [[T, [1, 12, 30]], [S, [1, 12, 30]]]) for (const lv of lvs) { const p = M.makePuzzle(lv, rnd); if (!M.hasMove(p.gr, p.vals) || !M.goodBoard(p.gr, p.vals, lv) && M === T && false) good = false; }
  ok(good, '出的題目一開始就有得拿'); }

// ── 一直玩下去：隨機的爆炸方格＋引爆，盤面永遠是滿的、爆炸方格數量合理 ──
for (const [name, M, best, lvs] of [['連號長龍', T, (st) => T.bestChain(st.gr, st.vals, 0, 20000), [1, 12, 30]], ['拖曳湊十', S, (st) => S.bestMove(st.gr, st.vals, 0, 20000), [1, 12, 30]]]) {
  let bombsMade = 0, fired = 0, extra = 0, good = true;
  for (const lv of lvs) {
    const st = M.newState(M.makePuzzle(lv, rnd));
    for (let m = 0; m < 60; m++) {
      const p = best(st); if (p.length < 2) break;
      // 偶爾故意把一個爆炸方格塞進串裡（找一個爆炸方格＋旁邊的格子）：這裡只驗證盤面不壞，所以直接用最佳串，並把盤面上已有的爆炸方格當作串的一部分是否出現看運氣
      st.sel = p.slice(); const r = M.commit(st, rnd);
      if (!r || !r.ok) { good = false; break; }
      if (r.bomb) bombsMade++; fired += r.fired.length; extra += r.extra.length;
      if (st.vals.length !== st.gr.n || st.vals.some(v => !(v >= 1 && v <= 9)) || st.bombs.length !== st.gr.n) good = false;
      if (r.bomb && st.bombs[r.bomb.at] !== r.bomb.kind) good = false;
    }
  }
  ok(good, name + '：連續收走很多串，盤面永遠是滿的（1～9）、爆炸方格的標記跟著方格');
  console.log(name + '：自動玩家拿最佳串 ' + (3 * 60) + ' 次，產生爆炸方格 ' + bombsMade + ' 個、引爆 ' + fired + ' 個、波及 ' + extra + ' 格');
}
// 刻意引爆：每次都把盤面上的爆炸方格當成串的一部分（找一個連得起來的）——只看連號長龍，用「同數字連 3 格」改出來
{ const st = T.newState(T.makePuzzle(1, rnd)); let fires = 0, filled = true;
  for (let m = 0; m < 40; m++) {
    // 先造出一個爆炸方格：蛇行一串 7 格連號放到盤面（直接改 vals）
    const cells = walkChain(st.gr, st.vals, 7); st.sel = cells.slice(); let r = T.commit(st, rnd); if (!r.ok) { filled = false; break; }
    const at = r.bomb.at; if (st.bombs[at] !== r.bomb.kind) filled = false;
    // 在爆炸方格旁邊改出 3 格連號（含爆炸方格）後收走
    const nbs = st.gr.nb[at]; if (nbs.length < 2) continue;
    const a = nbs[0], b = nbs[1]; if (!T.adjacent(st.gr, a, at) || !T.adjacent(st.gr, at, b)) continue;
    const v0 = st.vals[at]; st.vals[a] = v0 === 1 ? 2 : v0 - 1; st.vals[b] = v0 === 1 ? 2 : v0 - 1;     // a、b 都跟爆炸方格差 1（a－炸－b 排成一串）
    st.sel = [a, at, b]; r = T.commit(st, rnd);
    if (!r.ok) { filled = false; break; }
    fires += r.fired.length; if (st.vals.some(v => !(v >= 1 && v <= 9))) filled = false;
  }
  ok(filled && fires >= 30, '連號長龍：刻意造爆炸方格再引爆 40 輪，盤面永遠補滿（引爆 ' + fires + ' 次）'); }

// ── 檔案接線：介面有畫爆炸方格、參數寫在介面檔 ──
{ const ui = fs.readFileSync(ROOT + 'js/numgrid_ui.js', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  ok(/drawBombPattern/.test(ui) && /st\.bombs\[i\]/.test(ui) && /kind: 'beam'/.test(ui) && /r\.bomb/.test(ui), '介面：畫爆炸方格花紋、光束動畫、新爆炸方格不播消失動畫');
  ok(/sfxAt\('bombmake'/.test(ui) && /sfxAt\('bombblast'/.test(ui) && /sfxAt\('bombhit'/.test(ui) && /Sfx\.play\('shuffle'\)/.test(ui), '介面：獲得、引爆、衝破每一格、重新安排各有音效');
  ok(/kind: 'shatter'/.test(ui) && /kind: 'gather'/.test(ui) && /kind: 'born'/.test(ui) && /kind: 'ring'/.test(ui) && /shake\.push/.test(ui) && /blastTimes\(GR/.test(ui), '介面：碎裂、飛向新爆炸方格、變身、衝擊波、畫面震動、依時間表一格一格衝破');
  ok(/numgrid-popup/.test(ui) && /spec\.hasMove/.test(ui) && /reshuffle\(GR/.test(ui) && /沒有可消除的方塊，/.test(ui) && /重新安排盤面/.test(ui) && /cd\.cut\(-/.test(ui), '介面：盤面沒有能收走的 → 小彈窗「沒有可消除的方塊，／重新安排盤面」→ 重新安排 → 補回倒數的時間');
  const sfx = fs.readFileSync(ROOT + 'js/sfx.js', 'utf8'), css = fs.readFileSync(ROOT + 'css/numgrid.css', 'utf8');
  ok(['bombmake', 'bombblast', 'bombhit', 'shuffle'].every(n => new RegExp('\\b' + n + ': function \\(t').test(sfx)) && /play: function \(name, arg, delay\)/.test(sfx), 'sfx.js：4 個新音效，play 可以帶參數與延遲');
  ok(/\.numgrid-popup\s*\{/.test(css) && /\.numgrid-popup--out/.test(css) && /@keyframes numgrid-popup-in/.test(css) && /@keyframes numgrid-popup-out/.test(css), 'numgrid.css：小彈窗與出現／消失的動畫');
  ['reaction_numchain.js', 'reaction_sumten.js'].forEach(f => { const src = fs.readFileSync(ROOT + 'js/' + f, 'utf8'); ok(/hasMove: hasMove/.test(src) && /goodBoard: goodBoard/.test(src) && /rescue: rescue/.test(src) && /blastGain: bg/.test(src), f + '：把 hasMove／goodBoard／rescue 交給介面、commit 回傳 blastGain'); }); }
console.log(bad ? 'FAILED ' + bad + ' / ' + total : 'ALL PASS ' + total);
process.exit(bad ? 1 : 0);
