// 糊塗廚娘（js/reaction_chef.js）：規則、版面、以及「每一關的目標分數真的做得到」
//   · 鍋子：下鍋自己煮、煮好放太久燒焦、沒切就下鍋整鍋報廢、紅 X 2 秒後清空
//   · 砧板：只有要切的食材能放；不用切的＝浪費
//   · 出菜：內容對而且熟了才算；送錯、沒熟＝差評
//   · 可行性：用「模擬廚師」（每幾秒做一個拖曳動作）玩每一關，確認限時內拿得到目標分數
const { game, rng } = require('./load.js');
const fs = require('fs'), path = require('path');
let bad = 0, total = 0; const ok = (c, m) => { total++; if (!c) { bad++; console.log('FAIL', m); } };
const G = game('reaction_chef.js'), T = G.test;
const rd = f => fs.readFileSync(path.join(__dirname, '../../', f), 'utf8');

// ── 設定隨關卡 ──
let prev = null;
for (let l = 1; l <= T.MAX_LEVEL; l++) {
  const c = T.cfgFor(l);
  ok(c.pots >= 2 && c.pots <= 4 && c.boards >= 1 && c.boards <= 3, '第 ' + l + ' 關：鍋 ' + c.pots + '、砧板 ' + c.boards + '（最多四口、三塊）');
  ok(c.target % 5 === 0 && c.target > 0 && c.timeMs >= 60000 && c.timeMs <= 90000, '第 ' + l + ' 關：目標 ' + c.target + '、限時 ' + c.timeMs);
  if (prev) ok(c.pots >= prev.pots && c.boards >= prev.boards && c.foods.length >= prev.foods.length && c.burnMs <= prev.burnMs, '第 ' + l + ' 關：鍋、砧板、食材只增不減，燒焦前的時間只短不長');
  prev = c;
}
ok(T.cfgFor(1).foods.join() === 'tomato,egg', '第 1 關只有番茄和蛋（一樣要切、一樣不用）');
ok(T.cfgFor(90).foods.length === T.FOODS.length, '後面的關卡食材全開');

// ── 鍋子 ──
const c = T.cfgFor(1);
let p = T.newPot();
ok(T.potAdd(p, 'egg', false) === 'add' && p.state === 'cooking', '蛋直接下鍋就開始煮');
ok(T.potTick(p, c.cookMs - 100, c) === null && T.potTick(p, 100, c) === 'done' && p.state === 'done', '時間到煮好');
ok(T.potAdd(p, 'tomato', true) === 'add' && p.state === 'cooking' && p.t === 0, '煮好後再加料：重新煮');
T.potTick(p, c.cookMs, c);
ok(T.potTick(p, c.burnMs - 100, c) === null && T.potTick(p, 100, c) === 'burnt', '煮好放太久：燒焦');
ok(T.potAdd(p, 'egg', false) === 'no', '燒焦的鍋子放不進東西');
ok(T.X_MS === 2000 && T.potTick(p, 1900, c) === null && T.potTick(p, 100, c) === 'cleared' && p.state === 'empty' && !p.items.length, '紅 X 兩秒後自動清空');
p = T.newPot(); T.potAdd(p, 'egg', false);
ok(T.potAdd(p, 'tomato', false) === 'ruin' && p.state === 'ruined', '番茄沒切就下鍋：整鍋報廢');
ok(T.potTick(p, 2000, c) === 'cleared', '報廢的鍋子也是兩秒後清空');
p = T.newPot(); T.potAdd(p, 'egg', false); p.held = true;
ok(T.potTick(p, 999999, c) === null && p.state === 'cooking', '拿在手上時不會煮也不會燒焦');
p = T.newPot(); for (let i = 0; i < T.POT_CAP; i++) T.potAdd(p, 'egg', false);
ok(T.potAdd(p, 'egg', false) === 'full' && p.items.length === T.POT_CAP, '一口鍋最多 ' + T.POT_CAP + ' 樣');

// ── 出菜 ──
const order = { items: ['tomato', 'egg'] };
p = T.newPot(); ok(T.judge(p, order) === 'no', '空鍋不能送');
T.potAdd(p, 'egg', false); ok(T.judge(p, order) === 'wrong', '少一樣：送錯');
T.potAdd(p, 'tomato', true); ok(T.judge(p, order) === 'raw', '對但還沒熟');
T.potTick(p, c.cookMs, c); ok(T.judge(p, order) === 'ok', '熟了、內容對（放的順序不影響）');
T.potAdd(p, 'egg', false); T.potTick(p, c.cookMs, c); ok(T.judge(p, order) === 'wrong', '多一樣：送錯');

// ── 砧板 ──
let b = T.newBoard();
ok(T.boardPut(b, 'egg') === 'waste' && b.state === 'empty', '不用切的放砧板：浪費');
ok(T.boardPut(b, 'tomato') === 'chop' && T.boardPut(b, 'tomato') === 'busy', '切的時候不能再放');
ok(T.boardTick(b, c.cutMs, c) === 'ready' && b.state === 'ready' && T.boardPut(b, 'carrot') === 'busy', '切好留在砧板上');

// ── 訂單 ──
ok(T.rewardOf(['tomato']) === 15 && T.rewardOf(['egg']) === 10 && T.rewardOf(['tomato', 'egg']) === 30 && T.rewardOf(['tomato', 'tomato', 'egg']) === 50, '分數：要切的 15、直接下鍋 10、每多一樣 +5');
const R = rng(5);
[1, 3, 6, 11, 16, 21, 40].forEach(l => {
  const cf = T.cfgFor(l);
  for (let i = 0; i < 300; i++) {
    const o = T.makeOrder(cf, R);
    const count = {}; o.items.forEach(x => count[x] = (count[x] || 0) + 1);
    const good = o.items.length >= cf.size[0] && o.items.length <= cf.size[1] && o.items.every(x => cf.foods.includes(x)) && Math.max(...Object.values(count)) <= (cf.dup ? 2 : 1) && o.reward === T.rewardOf(o.items);
    if (!good) { ok(false, '第 ' + l + ' 關出錯的訂單：' + JSON.stringify(o)); return; }
  }
  ok(true, '第 ' + l + ' 關訂單');
});

// ── 版面 ──
[1, 3, 11, 16].forEach(l => {
  const cf = T.cfgFor(l), L = T.layoutFor(cf, 472, 687);
  const all = [].concat(L.orders.map((r, i) => ['order', i, r]), L.pots.map((r, i) => ['pot', i, r]), L.boards.map((r, i) => ['board', i, r]));
  all.forEach(([type, i, r]) => { const h = T.hitTest(L, r.x + r.w / 2, r.y + r.h / 2); ok(h && h.type === type && h.i === i, l + ' 關：' + type + i + ' 的中心打得中自己'); ok(r.x >= 0 && r.x + r.w <= 472, type + i + ' 沒超出左右'); });
  cf.foods.forEach(id => { const r = L.foods[id]; ok(r.y + r.h <= 687 && r.x + r.w <= 472 && T.hitTest(L, r.x + r.w / 2, r.y + r.h / 2).type === 'tray', l + ' 關：食材 ' + id + ' 在食材區裡、沒超出畫面'); });
});

// ── 可行性：模擬廚師 ──
/* 模擬廚師：每 act 秒做一個拖曳動作（含看、想、拖） */
function play(level, act, seed) {
  const c = T.cfgFor(level), R = rng(seed);
  const orders = []; for (let i = 0; i < 3; i++) orders.push(T.makeOrder(c, R, orders.map(o => T.keyOf(o.items))));
  const pots = Array.from({ length: c.pots }, T.newPot), boards = Array.from({ length: c.boards }, T.newBoard);
  const plan = pots.map(() => null), boardPot = boards.map(() => -1), refill = [];
  let score = 0, next = 1500, burnt = 0;
  const need = p => { if (plan[p] == null) return []; const n = orders[plan[p]].items.slice(); pots[p].items.forEach(x => n.splice(n.indexOf(x), 1)); boards.forEach((b, i) => { if (boardPot[i] === p && b.food) n.splice(n.indexOf(b.food), 1); }); return n; };
  for (let t = 0; t <= c.timeMs; t += 100) {
    pots.forEach((p, i) => { if (T.potTick(p, 100, c) === 'burnt') { burnt++; plan[i] = null; boards.forEach((b, k) => { if (boardPot[k] === i) { T.boardClear(b); boardPot[k] = -1; } }); } });
    boards.forEach(b => T.boardTick(b, 100, c));
    for (let k = refill.length - 1; k >= 0; k--) if (refill[k].at <= t) { const i = refill[k].i; orders[i] = T.makeOrder(c, R, orders.filter(Boolean).map(o => T.keyOf(o.items))); refill.splice(k, 1); }
    pots.forEach((p, i) => { if (plan[i] == null && p.state === 'empty') { let best = -1; orders.forEach((o, k) => { if (o && !plan.includes(k) && (best < 0 || o.reward / o.items.length > orders[best].reward / orders[best].items.length)) best = k; }); if (best >= 0) plan[i] = best; } });
    if (t < next) continue;
    let did = false;
    for (let i = 0; i < pots.length && !did; i++) if (plan[i] != null && T.judge(pots[i], orders[plan[i]]) === 'ok') { score += orders[plan[i]].reward; T.potClear(pots[i]); orders[plan[i]] = null; refill.push({ i: plan[i], at: t + 700 }); plan[i] = null; did = true; }
    if (score >= c.target) return { ok: true, t, burnt };
    for (let k = 0; k < boards.length && !did; k++) if (boards[k].state === 'ready') { T.potAdd(pots[boardPot[k]], boards[k].food, true); T.boardClear(boards[k]); boardPot[k] = -1; did = true; }
    for (let i = 0; i < pots.length && !did; i++) { const cut = need(i).filter(x => T.FOOD[x].cut)[0], free = boards.findIndex(b => b.state === 'empty'); if (cut && free >= 0) { T.boardPut(boards[free], cut); boardPot[free] = i; did = true; } }
    for (let i = 0; i < pots.length && !did; i++) { const d = need(i).filter(x => !T.FOOD[x].cut)[0]; if (d) { T.potAdd(pots[i], d, false); did = true; } }
    if (did) next = t + act * 1000;
  }
  return { ok: false, score, burnt };
}
function rate(level, act) { let n = 0; for (let s = 1; s <= 40; s++) if (play(level, act, s * 7 + level).ok) n++; return n / 40; }
for (let l = 1; l <= T.MAX_LEVEL; l++) ok(rate(l, 1.2) >= 0.8, '第 ' + l + ' 關：每 1.2 秒一個動作，八成以上過得了（實際 ' + rate(l, 1.2) + '）');
for (let l = 1; l <= 5; l++) ok(rate(l, 2.5) >= 0.9, '前 5 關很寬鬆：每 2.5 秒一個動作也過得了（第 ' + l + ' 關 ' + rate(l, 2.5) + '）');
ok(rate(30, 2.5) < 0.2, '第 30 關要手快：2.5 秒一個動作過不了');

// ── 登記與接線 ──
ok(G.id === 'chef' && G.name === '糊塗廚娘' && G.score.better === 'max' && G.score.max === 90, '登記資料');
ok(/\{ id: 'chef', name: '糊塗廚娘', cat: 'reaction'/.test(rd('js/menu.js')), '選單裡有這一格');
const boot = rd('js/boot.js');
ok(boot.includes("'js/reaction_chef.js'") && boot.includes("'css/games/reaction_chef.css'") && boot.indexOf("'js/emoji_png.js'") < boot.indexOf("'js/reaction_chef.js'"), 'boot.js 有載入（圖案庫在前面）');
ok(T.FOODS.every(f => Reaction.emojiPng.has(f.ch)) && ['🔪', '🔥'].every(e => Reaction.emojiPng.has(e)), '用到的圖案都在圖集裡');
ok(/emojiPng\.whenReady\(root,[\s\S]*?\}, true\);/.test(rd('js/reaction_chef.js')), '圖案（含第二張圖集）載好才開始');

console.log(bad ? bad + ' FAIL / ' + total + ' checks' : 'ALL PASS (' + total + ' checks)'); process.exit(bad ? 1 : 0);
