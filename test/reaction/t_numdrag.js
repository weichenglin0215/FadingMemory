// 「數字方格」兩款（連號長龍、拖曳湊十）的兩種拖曳方式與「操作說明」示範（V1.62.0）
//   測：多次拖曳按在起點／終點／別處的判定、虛線框閃爍、示範資料真的照各遊戲的規則成立、示範劇本照使用者指定的順序、倒數暫停與恢復。
//   跑法：node test/reaction/t_numdrag.js
const { game } = require('./load.js');
let bad = 0, total = 0; const ok = (c, m) => { total++; if (!c) { bad++; console.log('FAIL', m); } };
const same = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m + '：得到 ' + JSON.stringify(a) + '，應該是 ' + JSON.stringify(b));

const chain = game('reaction_numchain.js'), ten = game('reaction_sumten.js');
const NG = Reaction.numGrid;

// ── 起點、終點、虛線框 ──
same(NG.endCells([]), [], '沒有挑選：沒有虛線框');
same(NG.endCells([4]), [4], '只挑 1 格：框那一格');
same(NG.endCells([4, 5, 6]), [4, 6], '挑 3 格：框起點和終點');
ok(NG.END_BLINK_MS > 0 && Math.abs(NG.END_ON - 2 / 3) < 1e-9, '虛線框 2/3 出現、1/3 消失');
{
  let on = 0; const N = 900;
  for (let i = 0; i < N; i++) if (NG.blinkOn(i * NG.END_BLINK_MS / N, NG.END_BLINK_MS, NG.END_ON)) on++;
  ok(Math.abs(on / N - 2 / 3) < 0.01, '一個週期裡出現的比例是 2/3（實際 ' + (on / N).toFixed(3) + '）');
  ok(NG.blinkOn(0, 900, 2 / 3) && !NG.blinkOn(700, 900, 2 / 3) && NG.blinkOn(900, 900, 2 / 3), '一出現就是亮的、週期末段暗、下一輪再亮');
}

// ── 多次拖曳：手指按下去 ──
const press = (sel, k) => { const st = { sel: sel.slice() }; const r = NG.multiPress(st, k); return [r, st.sel]; };
same(press([1, 2, 3], 3), ['extend', [1, 2, 3]], '按終點：接著拖');
same(press([1, 2, 3], 1), ['extend', [3, 2, 1]], '按起點：整串反過來，起點變成最後一格');
same(press([1, 2, 3], 2), ['inside', [1, 2, 3]], '按中間：不理會');
same(press([1, 2, 3], 9), ['pending', [1, 2, 3]], '按別處（已挑 2 格以上）：先留著舊的');
same(press([5], 9), ['new', [9]], '只挑 1 格時按別處：直接重新開始');
same(press([], 4), ['new', [4]], '沒有挑選：從這一格開始');
same(press([5], 5), ['extend', [5]], '只挑 1 格時按同一格：接著拖');
{
  const gr = NG.gridOf(5, 5), vals = chain.test.DEMO.vals;
  const canStep = chain.test.canStep || ((st, a, b) => Math.abs(st.vals[a] - st.vals[b]) === 1);
  const st = { gr, vals, sel: [7, 12] };
  ok(!NG.restartDrag(st, 3, 4, canStep) && st.sel.join() === '7,12', '按別處但下一步不合規則：舊的挑選不動');
  ok(NG.restartDrag(st, 0, 1, canStep) && st.sel.join() === '0,1', '按別處拖到合規則的下一格：換成新的一串');
}

// ── 示範資料照各遊戲的規則成立 ──
for (const G of [chain, ten]) {
  const D = G.test.DEMO, gr = NG.gridOf(5, 5);
  ok(D.vals.length === 25 && D.vals.every(v => v >= 1 && v <= 9), G.name + '：示範盤面 25 格、1～9');
  ok(D.path.length === 9 && new Set(D.path).size === 9, G.name + '：路線 9 格不重複');
  ok(D.path.every((k, i) => i === 0 || G.test.adjacent(gr, D.path[i - 1], k)), G.name + '：路線前後相鄰');
  ok(D.fill.length >= 9, G.name + '：補進來的新數字夠用');
  ok(typeof D.how === 'string' && D.how.length > 0 && D.how.length <= 9, G.name + '：一句挑法要短（放得進一行）');
}
{
  const D = chain.test.DEMO, v = D.path.map(k => D.vals[k]);
  same(v.join(''), '345432123', '連號長龍：示範路線是使用者指定的 345432123');
  ok(v.every((x, i) => i === 0 || Math.abs(x - v[i - 1]) === 1), '連號長龍：每一步差 1');
  same(D.gain, chain.test.chainScore(9), '連號長龍：示範得分跟遊戲算法一樣');
}
{
  const D = ten.test.DEMO, j = ten.test.judge(NG.gridOf(5, 5), D.vals, D.path);
  ok(j.ok && j.segs === 3 && j.sum === 30, '拖曳湊十：示範路線湊成三段 10（' + JSON.stringify(j) + '）');
  ok(ten.test.judge(NG.gridOf(5, 5), D.vals, D.path.slice().reverse()).ok, '拖曳湊十：反過來拖也成立（多次拖曳從起點接的情況）');
  same(D.gain, ten.test.chainScore(9), '拖曳湊十：示範得分跟遊戲算法一樣');
}

// ── 示範劇本 ──
const path = chain.test.DEMO.path, vals = chain.test.DEMO.vals;
const text = sel => sel.map(k => vals[k]).join('');
function trace(multi) {                       // 每 10ms 取樣一次，記下挑選每次變化時的數字串
  const plan = NG.demoPlan(multi, path), list = [];
  for (let t = 0; t < plan.total; t += 10) {
    const s = NG.demoState(plan, t);
    if (!list.length || list[list.length - 1].sel !== text(s.sel)) list.push({ t, sel: text(s.sel), s });
  }
  return { plan, list };
}
{
  const { plan, list } = trace(false);
  same(list.map(x => x.sel), ['', '3', '34', '345', '3454', '34543', '345432', '3454321', '34543212', '345432123', ''], '單次拖曳：依序拖出 345432123，放開後收走');
  const at = s => list.find(x => x.sel === s).t;
  ok(at('3454') - at('345') >= NG.HELP.HOLD_MS && at('3454321') - at('345432') >= NG.HELP.HOLD_MS, '單次拖曳：345、432 之後各停半秒');
  ok(NG.HELP.HOLD_MS === 500, '停頓是半秒');
  let frames = false, gone = false, held = true;
  for (let t = 0; t < plan.total; t += 10) {
    const s = NG.demoState(plan, t);
    if (s.frames) frames = true;
    if (s.result == null && s.sel.length && !(s.finger && s.finger.down)) held = false;
    if (s.result != null && !s.finger) gone = true;
  }
  ok(!frames, '單次拖曳：沒有虛線框');
  ok(held, '單次拖曳：收走之前手指一直按著');
  ok(gone, '單次拖曳：放開後手指消失');
}
{
  const { plan, list } = trace(true);
  same(list.map(x => x.sel), ['', '4', '43', '432', '4321', '43212', '432123', '5432123', '45432123', '345432123', ''], '多次拖曳：中間 432 → 從 2 往後 → 從 4 往前 → 收走');
  // 沒有手指的空檔（停下來看虛線框）
  const gaps = []; let start = null;
  for (let t = 0; t < plan.total; t += 10) {
    const s = NG.demoState(plan, t), idle = !s.finger && s.result == null && s.sel.length > 0;
    if (idle && start == null) start = t;
    if (!idle && start != null) { gaps.push({ ms: t - start, sel: text(NG.demoState(plan, start).sel), frames: NG.demoState(plan, start).frames }); start = null; }
  }
  same(gaps.map(g => g.sel), ['432', '432123'], '多次拖曳：兩次停下來看（432、432123）');
  ok(gaps.every(g => g.ms >= 1990 && g.frames) && NG.HELP.WAIT_MS === 2000, '多次拖曳：每次停 2 秒、虛線框亮著');
  let okAt = null, resultAt = null;
  for (let t = 0; t < plan.total; t += 10) {
    const s = NG.demoState(plan, t);
    if (s.ok && okAt == null) okAt = t;
    if (s.result != null && resultAt == null) resultAt = t;
  }
  ok(okAt != null && resultAt != null && okAt < resultAt, '多次拖曳：按「確定」之後才收走');
  same(text(NG.demoState(plan, okAt).sel), '345432123', '多次拖曳：按確定時整串都選好了');
}
for (const multi of [false, true]) {
  const plan = NG.demoPlan(multi, path), key = multi ? 'multi' : 'single';
  let max = 0, prev = 0, up = true;
  for (let t = 0; t < plan.total; t += 10) { const l = NG.demoState(plan, t).line; if (l < prev) up = false; prev = l; max = Math.max(max, l); }
  ok(up && max === NG.HELP.LINES[key].length - 1, key + '：說明文字依序亮到最後一行');
  same(NG.demoState(plan, plan.total + 700).sel, NG.demoState(plan, 700).sel, key + '：播完從頭再播');
}
same([NG.HELP.TITLES.single, NG.HELP.TITLES.multi], ['單次拖曳方式', '多次拖曳方式'], '彈窗標題');

// ── 倒數暫停／恢復（看操作說明不扣時間）──
{
  let now = 0, timers = [], seq = 0;
  Object.defineProperty(globalThis, 'performance', { value: { now: () => now }, configurable: true, writable: true });
  const my = {
    after(ms, f) { const t = { id: ++seq, at: now + ms, f }; timers.push(t); return t.id; },
    cancel(id) { timers = timers.filter(t => t.id !== id); },
    loop() { return { stop() { } }; }
  };
  const pass = ms => { now += ms; timers.filter(t => t.at <= now).forEach(t => { timers = timers.filter(x => x !== t); t.f(); }); };
  const bar = { set() { }, hold() { } };
  let fired = 0;
  const cd = Reaction.kit.countdown(my, bar, 10000, () => fired++);
  const scale = Reaction.kit.timeScale > 0 ? Reaction.kit.timeScale : 1, T = 10000 * scale;
  pass(T * 0.3); cd.pause();
  const left = cd.left();
  pass(T * 5);
  ok(fired === 0 && Math.abs(cd.left() - left) < 1e-6, '暫停中：不會到時間、剩餘時間不動');
  cd.pause(); cd.cut(1000);
  ok(Math.abs(cd.left() - (left - 1000)) < 1e-6, '暫停中扣時間（重新安排盤面的補償）：有效');
  cd.resume(); cd.resume();
  pass(left - 1000 - 5);
  ok(fired === 0, '恢復後：還沒到時間');
  pass(10);
  ok(fired === 1, '恢復後：剩下的時間走完就到時間');
  cd.pause(); cd.resume(); pass(T);
  ok(fired === 1, '結束之後再暫停／恢復：不會重複觸發');
}

console.log(bad ? 'FAILED ' + bad + ' / ' + total : 'ALL PASS（' + total + ' 項檢查）');
process.exit(bad ? 1 : 0);
