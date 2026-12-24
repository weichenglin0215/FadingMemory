// 看過的字（seenchars，企劃 324）的純函式檢查：看過的字與字格（全是形近字）、判定（集合要剛好相等）、難度線性
const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_seenchars.js'); const T = G.test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const SEED = seedOf(20261123), rnd = rng(SEED);
// ── 難度 ──
ok(T.kFor(1) === T.K[0] && T.kFor(T.RAMP_LEVELS) === T.K[1] && T.kFor(99) === T.K[1], '字數 ' + T.K);
ok(T.cellsFor(1) === T.CELLS[0] && T.cellsFor(T.RAMP_LEVELS) === T.CELLS[1], '字格數 ' + T.CELLS);
ok(T.viewMs(1) === T.VIEW_S[0] * 1000 && T.viewMs(T.RAMP_LEVELS) === T.VIEW_S[1] * 1000, '看的時間 ' + T.VIEW_S);
ok(T.respMs(1) === T.RESP_S[0] * 1000 && T.respMs(T.RAMP_LEVELS) === T.RESP_S[1] * 1000, '作答時間 ' + T.RESP_S);
for (let l = 2; l <= 60; l++) ok(T.kFor(l) >= T.kFor(l - 1) && T.cellsFor(l) >= T.cellsFor(l - 1) && T.viewMs(l) <= T.viewMs(l - 1) && T.respMs(l) <= T.respMs(l - 1), '單調 ' + l);
// 同音字群：同一組內沒有重複字；「字形像」那一串至少 2 個字
T.HOMO.forEach(g => { const a = (g[0] + g[1]).split(''); ok(g[0].length >= 2 && new Set(a).size === a.length, '字群 ' + g.join('|')); });
ok(T.HOMO.length >= 40, '同音字群夠多：' + T.HOMO.length);
ok(T.groupChars(T.HOMO[1], 1).join('') === T.HOMO[1][0] && T.groupChars(T.HOMO[1], T.FAR_FROM).join('') === T.HOMO[1][0] + T.HOMO[1][1], '字形差多的同音字第 ' + T.FAR_FROM + ' 關起才出現');

// ── 判定 ──
{ const q = { seenIdx: [2, 5, 7] };
  let r = T.judgePick(q, [7, 2, 5]); ok(r.ok && !r.missed.length && !r.wrong.length, '剛好相等（順序無關）→ 對');
  r = T.judgePick(q, [2, 5]); ok(!r.ok && r.missed.join() === '7' && !r.wrong.length, '少點一個 → 錯，漏掉 7');
  r = T.judgePick(q, [2, 5, 7, 0]); ok(!r.ok && !r.missed.length && r.wrong.join() === '0', '多點一個 → 錯，多點 0');
  r = T.judgePick(q, [2, 5, 4]); ok(!r.ok && r.missed.join() === '7' && r.wrong.join() === '4', '點錯一個 → 漏 7、錯 4');
  r = T.judgePick(q, []); ok(!r.ok && r.missed.length === 3, '什麼都沒點 → 錯'); }

// ── 整關 ──
for (let i = 0; i < 2000; i++) {
  const lv = 1 + (i % 40), q = T.makeLevel(lv, rnd);
  ok(q.k === T.kFor(lv) && q.cells === T.cellsFor(lv) && q.grid.length === q.cells && q.seen.length === q.k, '第 ' + lv + ' 關：數量 ' + q.grid.length + '／' + q.cells);
  ok(new Set(q.grid).size === q.grid.length, '字格裡的字不重複：' + q.grid.join(''));
  ok(q.seen.every(c => q.grid.indexOf(c) >= 0) && q.seenIdx.every((x, j) => q.grid[x] === q.seen[j]), '看過的字都在字格裡');
  ok(q.seen.every((c, j) => q.groups[j].indexOf(c) >= 0 && q.groups[j].some(x => x !== c && q.grid.indexOf(x) >= 0)), '每個看過的字，字格裡都有它的同音字：' + q.seen.join('') + '／' + q.grid.join(''));
  ok(q.cells % q.cols === 0, '排得滿');
  ok(q.viewMs === T.viewMs(lv) && q.respMs === T.respMs(lv), '時間');
}
{ const pos = {}; for (let i = 0; i < 300; i++) { const q = T.makeLevel(30, rnd); q.seenIdx.forEach(x => { pos[x] = 1; }); } ok(Object.keys(pos).length >= 18, '看過的字的位置分散：' + Object.keys(pos).length); }
console.log(bad ? 'FAILED ' + bad : 'ALL PASS');
