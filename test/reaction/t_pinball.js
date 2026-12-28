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
  ok(Math.min(...pegs.map(p => p.y)) - T.PEG_R > T.DROP_Y + T.BALL_R, '放下的珠子不會一出現就卡在最上面那排');
}
// 版面跟「看不到彈珠」一樣（檯面、釘子高度與排法、收集格高度）；釘子往兩側拉開的幅度跟著各自的珠子大小走
const B = game('reaction_bounce.js').test;
const key = a => a.map(p => p.y + ',' + p.row).sort().join(' ');
ok(key(T.makePegs(T.MAX_ROWS)) === key(B.PEGS) && T.BH === B.BH && T.BW === B.BW && T.PEG_R === B.PEG_R && T.SLOT_H === B.SLOT_H && T.DIV_Y === B.DIV_Y && T.EDGE_GAP_D === B.EDGE_GAP_D, '版面跟看不到彈珠一樣');
{ const xs = T.makePegs(T.MAX_ROWS).map(p => p.x), edge = 2 * T.BALL_R / 3 + T.PEG_R;
  ok(Math.abs(Math.min(...xs) - edge) < 1e-9 && Math.abs(Math.max(...xs) - (T.BW - edge)) < 1e-9, '最旁邊的釘子跟邊緣空隙＝珠子直徑的 1/3：' + Math.min(...xs).toFixed(2)); }
ok(Math.abs(T.E_PEG - 0.5 * 0.66) < 0.001, '釘子彈力是原本 0.5 的 66%');
// 一顆接一顆放（停住的珠子是障礙物）：都停得下來、不重疊、不出界
function overlap(rest) { for (let a = 0; a < rest.length; a++) for (let b = a + 1; b < rest.length; b++) { const d = Math.hypot(rest[a].x - rest[b].x, rest[a].y - rest[b].y); if (d < 2 * T.BALL_R - 1.5) return d; } return 0; }
let balls = 0, worst = 0, unsettled = 0, moved = 0;
for (let g = 0; g < 500; g++) {
  const p = T.plan(1 + (g % T.MAX_LEVEL)), pegs = T.makePegs(p.rows), rest = [];
  const x0 = rnd() * T.BW, narrow = g % 3 === 0;          // 三分之一的局故意都丟同一個地方，讓珠子疊高
  for (let k = 0; k < p.balls; k++) {
    const sim = T.simulate(narrow ? x0 + rnd() * 6 : rnd() * T.BW, (rnd() * 2 - 1) * T.VX_JITTER, p.slots, pegs, rest);
    balls++; worst = Math.max(worst, sim.tStop);
    if (!sim.settled) unsettled++;
    ok(sim.x >= T.BALL_R - 1e-6 && sim.x <= T.BW - T.BALL_R + 1e-6 && sim.y <= T.BH - T.BALL_R + 1e-6 && sim.slot >= 0 && sim.slot < p.slots, '停在檯面裡 g=' + g);
    ok(sim.y >= T.DIV_Y - 1 || rest.length > 0, '第一顆一定掉進格子');
    if (sim.slot !== Math.floor((narrow ? x0 : sim.x) / (T.BW / p.slots))) moved++;
    rest.push({ x: sim.x, y: sim.y });
  }
  const o = overlap(rest); ok(!o, '珠子重疊 g=' + g + ' 距離 ' + (o && o.toFixed(1)));
}
console.log('模擬', balls, '顆；最久', worst.toFixed(2), '秒才停；沒停穩', unsettled);
ok(unsettled === 0 && worst < 9, '都在時間內停穩');
// 同一個地方一直丟：疊滿之後會滾到別格
{ const rest = [], pegs = T.makePegs(1), got = new Set();
  for (let k = 0; k < 10; k++) { const s = T.simulate(T.BW / 2 + (rnd() * 4 - 2), 0, 7, pegs, rest); got.add(s.slot); rest.push({ x: s.x, y: s.y }); }
  ok(got.size >= 2, '格子堆高之後，新珠子會被彈到別格：' + [...got]); }
{ const sim = T.simulate(100, 0, 3, T.makePegs(8), []), r = T.replayPlan(sim);
  ok(r.to - r.from <= T.REPLAY_S + 1e-9 && r.ms >= T.REPLAY_MIN_MS && r.ms <= T.REPLAY_MAX_MS, '重播最後三秒的慢動作');
  ok(sim.hits.length > 0 && T.activeHits(sim, sim.hits[0].t0 + 0.01).indexOf(sim.hits[0].i) >= 0, '撞到釘子時亮起來'); }
// 點擊位置換算：舞台縮放、位移之後，畫面上檯面的左右兩端要對到檯面座標的 0 與 BW（手機上舞台縮小時右邊也要投得到）
for (const s of [0.6, 0.78, 1, 1.5]) {
  const box = { left: 30, top: 120, width: T.BW * s, height: T.BH * s };
  const a = T.boardPoint(30, 120, box), b = T.boardPoint(30 + T.BW * s, 120 + T.BH * s, box), m = T.boardPoint(30 + T.BW * s * 0.9, 120, box);
  ok(Math.abs(a.x) < 1e-9 && Math.abs(a.y) < 1e-9 && Math.abs(b.x - T.BW) < 1e-9 && Math.abs(b.y - T.BH) < 1e-9 && Math.abs(m.x - T.BW * 0.9) < 1e-9, '點擊位置換算 ×' + s);
}
// 珠子正正地掉在任何一根釘子正上方（沒有左右速度）也停得到格子裡
for (const p of T.makePegs(T.MAX_ROWS)) { const s = T.simulate(p.x, 0, 7, T.makePegs(T.MAX_ROWS), []); ok(s.settled && s.y >= T.DIV_Y - 1, '掉在釘子正上方也掉得下去 x=' + p.x.toFixed(1) + ' y=' + p.y); }
ok(T.emptySlots([1, 0, 2, 0]).join() === '1,3' && T.emptySlots([1, 1]).length === 0, 'emptySlots');
// 每一格都有辦法投進去；手有誤差（±10px）的機器人有機會過關（珠子停住會擋路，也算進去）
const rates = [];
for (const lv of [1, 2, 3, 6, 9, 12, 18, 24]) {
  const p = T.plan(lv), pegs = T.makePegs(p.rows);
  let win = 0; const N = 40;
  for (let g = 0; g < N; g++) {
    const got = new Array(p.slots).fill(0), rest = [];
    for (let b = 0; b < p.balls && !got.every(v => v); b++) {
      let best = null, run = 0, longest = 0;                  // 瞄「可以進空格」的範圍裡最寬那一段的中央
      for (let x = T.BALL_R; x <= T.BW - T.BALL_R; x += 6) {
        if (!got[T.simulate(x, 0, p.slots, pegs, rest).slot]) { run++; if (run > longest) { longest = run; best = x - (run - 1) * 3; } } else run = 0;
      }
      const s = T.simulate((best == null ? rnd() * T.BW : best) + (rnd() * 2 - 1) * 10, (rnd() * 2 - 1) * T.VX_JITTER, p.slots, pegs, rest);
      got[s.slot]++; rest.push({ x: s.x, y: s.y });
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
