// 彈珠檯（pinball）：關卡規則（格數／珠數／釘子排數）、物理模擬、一般人的手有誤差時過得了關嗎
const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_pinball.js'); const T = G.test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; if (bad < 30) console.log('FAIL', m); } };
const SEED = seedOf(20261223), rnd = rng(SEED);
ok(G.id === 'pinball' && [...G.name].length <= 5 && /\*\*/.test(G.rule) && G.score.better === 'max' && G.score.min === 1 && G.score.max >= T.MAX_LEVEL, '基本資料');
// 玩家指定的關卡規則
const want = [[3, 4, 1], [5, 7, 1], [7, 10, 1], [3, 4, 2], [5, 7, 2], [7, 10, 2], [3, 4, 3], [5, 7, 3], [7, 10, 3]];
want.forEach((w, i) => { const p = T.plan(i + 1); ok(p.slots === w[0] && p.balls === w[1] && p.rows === w[2], '第 ' + (i + 1) + ' 關 ' + JSON.stringify(p)); });
ok(T.plan(99).rows === T.MAX_ROWS, '排數有上限');
for (let r = 1; r <= T.MAX_ROWS; r++) {
  const pegs = T.makePegs(r);
  ok(new Set(pegs.map(p => p.y)).size === r && Math.max(...pegs.map(p => p.y)) === T.ROW0_Y, r + ' 排釘子，從最下面往上加');
  ok(Math.min(...pegs.map(p => p.y)) - T.DROP_Y > 2 * T.BALL_R + 40, '最上面那排和放珠子的位置之間有空白');
}
// 模擬：一定會掉到底、落在合法的格子、不穿出檯面
for (let k = 0; k < 600; k++) {
  const lv = 1 + (k % T.MAX_LEVEL), p = T.plan(lv), sim = T.simulate(rnd() * T.BW, (rnd() * 2 - 1) * T.VX_JITTER, p.slots, T.makePegs(p.rows));
  ok(sim.ys[sim.ys.length - 1] >= T.DIV_Y && sim.t < 8 && sim.slot >= 0 && sim.slot < p.slots, '掉到底 lv=' + lv + ' t=' + sim.t.toFixed(2));
  ok(sim.xs.every(x => x >= T.BALL_R - 1e-6 && x <= T.BW - T.BALL_R + 1e-6), '沒有穿出左右牆');
}
ok(T.emptySlots([1, 0, 2, 0]).join() === '1,3' && T.emptySlots([1, 1]).length === 0, 'emptySlots');
// 每一格都有辦法投進去；手有誤差（±10px）的機器人有機會過關
function aimTable(p) {
  const pegs = T.makePegs(p.rows), table = [];
  for (let x = T.BALL_R; x <= T.BW - T.BALL_R; x += 6) {
    const c = new Array(p.slots).fill(0);
    for (let n = 0; n < 12; n++) c[T.simulate(x + (rnd() * 2 - 1) * 10, (rnd() * 2 - 1) * T.VX_JITTER, p.slots, pegs).slot]++;
    table.push({ x, pr: c.map(v => v / 12) });
  }
  return { pegs, table };
}
const rates = [];
for (const lv of [1, 2, 3, 6, 9, 12, 18, 24]) {
  const p = T.plan(lv), { pegs, table } = aimTable(p);
  for (let s = 0; s < p.slots; s++) ok(Math.max(...table.map(r => r.pr[s])) >= 0.15, '第 ' + lv + ' 關第 ' + (s + 1) + ' 格瞄得到');
  let win = 0; const N = 60;
  for (let g = 0; g < N; g++) {
    const got = new Array(p.slots).fill(0);
    for (let b = 0; b < p.balls; b++) {
      let best = null;
      for (const r of table) { const score = r.pr.reduce((a, v, s) => a + (got[s] ? 0 : v), 0); if (!best || score > best.score) best = { r, score }; }
      got[T.simulate(best.r.x + (rnd() * 2 - 1) * 10, (rnd() * 2 - 1) * T.VX_JITTER, p.slots, pegs).slot]++;
    }
    if (got.every(v => v)) win++;
  }
  rates.push([lv, Math.round(win / N * 100)]);
}
console.log('機器人過關率（關, %）', JSON.stringify(rates));
ok(rates[0][1] >= 90, '第 1 關很容易：' + rates[0][1] + '%');
ok(rates.every(r => r[1] > 0), '每一個取樣關卡都過得了');
{ const boot = require('fs').readFileSync(require('path').resolve(__dirname, '../../js/boot.js'), 'utf8'); ok(boot.includes("'js/reaction_pinball.js'") && boot.includes("'css/games/reaction_pinball.css'"), 'boot.js 有載入'); }
console.log(bad ? 'FAILED ' + bad + '（seed ' + SEED + '）' : 'ALL PASS');
