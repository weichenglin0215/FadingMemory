// 重心疊疊樂：用 2D 物理引擎（planck.js）模擬碰撞與支撐——判定情境、形狀幾何、出題、難度曲線
const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_stackup.js'); const T = G.test;
const SP = Reaction.stackPhys, SU = Reaction.stackUI;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; if (bad < 30) console.log('FAIL', m); } };
const near = (a, b, e) => Math.abs(a - b) <= (e == null ? 1e-9 : e);
const W = 472, ZH = 400, H = T.BLOCK_H;
const blk = (kind, w) => ({ kind, w, h: H, hue: 200 });
const newSim = (zh) => SP.create({ W, ZH: zh || ZH, trapTop: T.TRAP_TOP });
const put = (sim, spec, x0) => { const r = SP.drop(sim, spec, x0, {}); if (r.ok) sim.commit(); return r; };
const must = (sim, spec, x0) => { const r = put(sim, spec, x0); if (!r.ok) throw new Error('放不上去 ' + JSON.stringify(r.fallen)); return r; };
const body = (sim, id) => sim.blocks.find(b => b.id === id);
const deg = a => a * 180 / Math.PI;

// ── 形狀與幾何 ──
ok(SP.centroidY('rect', 100, H) === H / 2 && near(SP.centroidY('tri', 100, H), H / 3) && near(SP.centroidY('trap', 100, H, 0.5), H * 4 / 9), '重心高度：長方形 1/2、三角形 1/3、梯形（頂寬一半）4/9');
{ const v = SP.localVerts({ kind: 'rect', w: 100, h: H }), inner = SP.inset(v, 0.5);
  ok(near(Math.min(...inner.map(p => p[0])), -49.5) && near(Math.max(...inner.map(p => p[1])), H / 2 - 0.5), '碰撞外形往內縮一圈（抵掉引擎的緩衝）'); }
{ const sim = newSim(); sim.place({ kind: 'rect', w: 100, h: H, hue: 0, x: 150, y: H / 2, a: 0 }); sim.place({ kind: 'rect', w: 100, h: H, hue: 0, x: 300, y: H / 2, a: 0 });
  ok(SP.restHeight(sim.blocks, [], 200, 50) === 0, '剛好等寬的夾縫（200～250）：正下方是地板');
  ok(near(SP.restHeight(sim.blocks, [], 199, 51), H) && near(SP.restHeight(sim.blocks, [], 201, 50), H), '多出 1px 就算壓到旁邊');
  ok(near(SP.restHeight([], [{ x: 100, y: 200, r: 20 }], 90, 40), 220) && SP.restHeight([], [{ x: 100, y: 200, r: 20 }], 130, 40) === 0, '浮空圓形也算支撐'); }
ok(SP.polyDist([[0, 0], [10, 0], [10, 10], [0, 10]], 5, 5) === 0 && near(SP.polyDist([[0, 0], [10, 0], [10, 10], [0, 10]], 15, 5), 5), '點到多邊形的距離');

// ── 玩家回報的情境：小方塊精準放進兩塊之間的夾縫 ──
for (const slack of [6, 2, 0.5, 0]) {
  const sim = newSim(); must(sim, blk('rect', 120), 80); must(sim, blk('rect', 120), 240 + slack);   // 中間的縫 ＝ 40 ＋ slack
  const r = put(sim, blk('rect', 40), 200), b = body(sim, r.id);
  ok(r.ok && near(b.y, H / 2, 1) && Math.abs(deg(b.a)) < 1, '縫寬 ' + (40 + slack) + 'px 放 40px 方塊：直直掉進縫底：' + JSON.stringify(r.fallen) + ' y=' + b.y.toFixed(1));
  ok(sim.blocks.every(o => o.id === r.id || near(o.y, H / 2, 1)), '兩邊的方塊沒有被擠開');
}
// 沒對準：歪著卡在縫裡也算成功（歪幾度都可以）
for (const off of [8, 15, 22]) {
  const sim = newSim(); must(sim, blk('rect', 120), 80); must(sim, blk('rect', 120), 246);
  const r = put(sim, blk('rect', 40), 202 + off), b = body(sim, r.id);
  ok(r.ok && Math.abs(deg(b.a)) > 20, '偏 ' + off + 'px：歪著卡住（' + deg(b.a).toFixed(0) + '°）算成功：' + JSON.stringify(r.fallen));
}
// 歪著架在高低兩塊上
for (const dx of [0, 20]) {
  const sim = newSim(); must(sim, blk('rect', 90), 80); must(sim, blk('rect', 90), 80); must(sim, blk('rect', 90), 240);
  const r = put(sim, blk('rect', 150), 130 + dx), b = body(sim, r.id);
  ok(r.ok && Math.abs(deg(b.a)) > 15, '架在高低兩塊上（' + deg(b.a).toFixed(0) + '°）算成功：' + JSON.stringify(r.fallen));
}
// ── 超出支撐：物理上會翻下去，但是只要還在畫面裡就不算失敗（V1.63 玩家意見） ──
for (const [over, stays] of [[0, true], [30, true], [55, true], [66, false], [80, false], [100, false]]) {
  const sim = newSim(); must(sim, blk('rect', 120), 150);
  const r = put(sim, blk('rect', 120), 150 + over), b = body(sim, r.id);
  ok(r.ok && (stays ? near(b.y, H * 1.5, 2) : b.y < H * 1.4), '往右偏 ' + over + 'px（一半＝60）→ ' + (stays ? '站在上面' : '翻到地板，還在畫面裡') + '：y=' + b.y.toFixed(1) + ' ' + JSON.stringify(r.fallen));
}
{ const sim = newSim(); must(sim, blk('tri', 140), 150); ok(put(sim, blk('rect', 60), 200).ok, '放在三角形尖端上滑下來，還在畫面裡就過關'); }
for (const kind of ['rect', 'trap', 'tri']) { const sim = newSim(); ok(put(sim, blk(kind, 120), 100).ok, kind + ' 平放在地板上站得住'); }
// 舊的塔被壓翻：還在畫面裡就不算失敗
{ const sim = newSim(); must(sim, blk('rect', 60), 200); must(sim, blk('rect', 150), 180);                  // 上面這塊往右懸出，剛好靠中柱撐著
  const r = put(sim, blk('rect', 70), 262), tilted = sim.blocks.some(b => Math.abs(deg(b.a)) > 15);
  ok(r.ok && tilted, '壓在懸出的那一端：有方塊翻倒，但沒滑出畫面 → 不算失敗：' + JSON.stringify(r.fallen)); }
// ── 滑出畫面九成才算 ──
ok(T.OUT_LIMIT === 0.9, '重心疊疊樂：九成滑出畫面');
{ const at = x => ({ kind: 'rect', w: 100, h: H, x, y: H / 2, a: 0 });
  ok(near(SP.outShare(at(236), W, 0.5), 0) && near(SP.outShare(at(0), W, 0.5), 0.5, 1e-9) && near(SP.outShare(at(-40), W, 0.5), 0.9, 1e-9) && near(SP.outShare(at(-60), W, 0.5), 1) && near(SP.outShare(at(W + 30), W, 0.5), 0.8, 1e-9), '滑出畫面的面積比例');
  const sim = SP.create({ W, ZH, trapTop: 0.5, outLimit: 0.9, stopOnOut: true }); sim.place(at(-39)); sim.place(at(300)); ok(sim.judge().length === 0, '89% 在外面：還不算');
  const sim2 = SP.create({ W, ZH, trapTop: 0.5, outLimit: 0.9, stopOnOut: true }); const o = sim2.place(at(-45)); ok(sim2.judge().length === 1 && sim2.judge()[0].reason === 'out', '95% 在外面：出局');
  const frames = [], res = sim2.run(frames), peek = 100 / 2 + sim2.blocks[0].x;
  ok(res.steps === 1 && sim2.judge().length === 1 && peek >= SP.CFG.MIN_PEEK - 0.5 && frames.length === 1 && near(frames[0][0][1], sim2.blocks[0].x), '一出局就停止模擬，並且至少露出 ' + SP.CFG.MIN_PEEK + 'px（露出 ' + peek.toFixed(1) + '）'); }
// 真的疊出去：靠著左邊疊高，往左大幅懸出的方塊會滑出畫面
{ let found = 0, tries = 0;
  for (let k = 0; k < 40 && !found; k++) { const sim = SP.create({ W, ZH: 2000, trapTop: 0.5, outLimit: 0.9, stopOnOut: true }); for (let i = 0; i < 6; i++) put(sim, blk('rect', 40), 0);
    for (let i = 0; i < 12 && !found; i++) { const r = SP.drop(sim, blk(i % 2 ? 'tri' : 'rect', 30 + (k * 7 + i * 11) % 60), (k + i * 3) % 12, {}); tries++; if (!r.ok && T.failReason(r) === 'out') { found = 1; const b = body(sim, r.fallen[0].id), v = SP.worldVerts(b, 0.5).map(p => p[0]); ok(Math.max(...v) >= 1 || Math.min(...v) <= W - 1, '出局的方塊還看得到'); } else sim.commit(); } }
  ok(found === 1, '往邊邊亂疊，方塊會滑出畫面（試了 ' + tries + ' 塊）'); }
// 超過天花板
{ const sim = newSim(H * 2 + 10); must(sim, blk('rect', 100), 100); must(sim, blk('rect', 100), 100); const r = put(sim, blk('rect', 100), 100);
  ok(!r.ok && T.failReason(r) === 'ceiling', '超過天花板'); }

// ── 穩定性：高塔不會自己慢慢漂移 ──
{ const sim = newSim(2000); const ids = [];
  for (let i = 0; i < 8; i++) ids.push(must(sim, blk('rect', 120 - i * 6), 120 + i * 6).id);
  const before = ids.map(id => Object.assign({}, body(sim, id)));
  for (let i = 0; i < 10; i++) put(sim, blk('rect', 30), 400 + (i % 2) * 20);
  const moved = Math.max(...before.map(p => Math.hypot(body(sim, p.id).x - p.x, body(sim, p.id).y - p.y)));
  ok(moved < 1, '在旁邊放 10 塊之後，原本的 8 層幾乎沒動（' + moved.toFixed(3) + 'px）');
  ok(before.every((p, i) => near(p.y, H / 2 + i * H, 2.5)), '每一層疊在上一層上面、沒有陷進去'); }
{ const sim = newSim(2000); let fails = 0; for (let i = 0; i < 12; i++) if (!put(sim, blk('rect', 100), 186 + (i % 2) * 4).ok) fails++;
  ok(fails === 0, '一塊一塊疊 12 層都站得住'); }

// ── 重播每一步得到一模一樣的盤面 ──
{ const sim = newSim(); put(sim, blk('rect', 120), 150); put(sim, blk('tri', 90), 175); put(sim, blk('trap', 70), 230); put(sim, blk('rect', 40), 100);
  const again = SP.replay(sim);
  ok(JSON.stringify(again.snapshot()) === JSON.stringify(sim.snapshot()), '重播每一步的盤面跟原本完全相同'); }
// ── 同樣的輸入一定得到同樣的結果；試算不改到原本的盤面 ──
{ const sim = newSim(); must(sim, blk('rect', 120), 150); must(sim, blk('trap', 90), 165);
  const snap = sim.snapshot(), s0 = JSON.stringify(snap);
  const a = SP.trial(snap, blk('rect', 80), 170), b = SP.trial(snap, blk('rect', 80), 170);
  ok(JSON.stringify(sim.snapshot()) === s0, '試算不改動原本的盤面');
  ok(JSON.stringify(a.sim.snapshot()) === JSON.stringify(b.sim.snapshot()), '兩次試算結果一樣');
  const r = put(sim, blk('rect', 80), 170);
  ok(r.ok === a.result.ok && sim.blocks.every((o, i) => near(o.x, a.sim.blocks[i].x, 0.5) && near(o.y, a.sim.blocks[i].y, 0.5)), '穩定的位置：真的放下去跟試算差不到 0.5px'); }
// 播放時裁掉「已經不動」的尾巴
{ const f = []; for (let i = 0; i < 60; i++) f.push([[1, 10, Math.max(0, 100 - i * 5), 0]]); const n = SU.lastMoving(f, 8);
  ok(n >= 20 && n <= 29, '播放只播到停下來後一小段：' + n); }

// ── 出題 ──
const SEED = seedOf(20261010), rnd = rng(SEED);
const count = lv => { const c = { rect: 0, trap: 0, tri: 0 }; for (let i = 0; i < 3000; i++) c[T.makeBlock(lv, W, rnd).kind]++; return c; };
ok(count(1).rect === 3000 && count(2).rect === 3000, '前 2 關只有長方形');
ok(count(5).trap > 0 && count(5).tri === 0 && count(40).tri > 400 && count(40).trap > 600, '第 3 關起梯形、第 6 關起三角形，越後面越多');
for (let i = 0; i < 2000; i++) { const b = T.makeBlock(1 + (i % 90), W, rnd); ok(b.w >= Math.round(W * T.W_MIN_RATIO) && b.w <= Math.round(W * T.W_MAX_RATIO) && b.h === H, '寬度範圍 ' + b.w); }

// ── 自動玩家：用試算找得到的位置一直放，大部分能疊好幾塊（證明不是放哪裡都失敗） ──
{ const counts = [];
  for (let g = 0; g < 6; g++) {
    const sim = newSim(); let n = 0;
    for (let lv = 1; lv <= 30; lv++) {
      const b = T.makeBlock(lv, W, rnd);
      const top = sim.blocks.length ? sim.blocks.reduce((a, o) => (SP.topOf(o, T.TRAP_TOP) > SP.topOf(a, T.TRAP_TOP) ? o : a)).x : W / 2;
      const x = SU.findSpot(sim, b, r => r.ok, top - b.w / 2, 8);
      if (x == null) break;
      const r = put(sim, b, x); if (!r.ok) { ok(false, '試算說可以、真的放卻失敗'); break; }
      n++;
    }
    counts.push(n);
  }
  console.log('自動玩家疊了：' + counts.join('、') + ' 塊');
  ok(counts.every(n => n >= 6) && Math.max(...counts) >= 10, '自動玩家每局至少疊 6 塊：' + counts.join(',')); }

ok(T.failReason({ fallen: [{ reason: 'out' }], ceiling: [3] }) === 'out' && T.failReason({ fallen: [], ceiling: [3] }) === 'ceiling' && T.FAIL_TEXT.out && T.FAIL_TEXT.ceiling, '失敗原因');
ok(T.rating(1) !== T.rating(6) && T.rating(6) !== T.rating(12) && T.rating(12) !== T.rating(20) && T.rating(20) !== T.rating(31), '評語分級');
{ const src = require('fs').readFileSync(require('path').resolve(__dirname, '../../js/reaction_stackup.js'), 'utf8');
  ok(G.rule.indexOf('歪著') > 0 && G.rule.indexOf('物理') > 0 && G.rule.indexOf(T.TIME_S + ' 秒') > 0, '玩法說明：物理掉落、可以歪著、限時');
  ok(src.indexOf('checkTower') < 0 && src.indexOf('SP.drop(mySim, block, f.x0(), {})') > 0 && src.indexOf('outLimit: OUT_LIMIT, stopOnOut: true') > 0 && src.indexOf('f.markOut(') > 0 && G.rule.indexOf('滑出畫面九成') > 0, '實作：用物理引擎判定、滑出畫面九成才算'); }
console.log(bad ? 'FAILED ' + bad + '（seed ' + SEED + '）' : 'ALL PASS');
