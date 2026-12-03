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
// 沒對準：歪著卡在縫裡也算成功
for (const off of [8, 15, 22]) {
  const sim = newSim(); must(sim, blk('rect', 120), 80); must(sim, blk('rect', 120), 246);
  const r = put(sim, blk('rect', 40), 202 + off), b = body(sim, r.id);
  ok(r.ok && Math.abs(deg(b.a)) > 20 && Math.abs(deg(b.a)) <= SP.CFG.ROT_NEW, '偏 ' + off + 'px：歪著卡住（' + deg(b.a).toFixed(0) + '°）算成功：' + JSON.stringify(r.fallen));
}
// 歪著架在高低兩塊上
for (const dx of [0, 20]) {
  const sim = newSim(); must(sim, blk('rect', 90), 80); must(sim, blk('rect', 90), 80); must(sim, blk('rect', 90), 240);
  const r = put(sim, blk('rect', 150), 130 + dx), b = body(sim, r.id);
  ok(r.ok && Math.abs(deg(b.a)) > 15, '架在高低兩塊上（' + deg(b.a).toFixed(0) + '°）算成功：' + JSON.stringify(r.fallen));
}
// ── 超出支撐 ──
for (const [over, pass] of [[0, true], [30, true], [55, true], [66, false], [80, false], [100, false]]) {
  const sim = newSim(); must(sim, blk('rect', 120), 150);
  const r = put(sim, blk('rect', 120), 150 + over);
  ok(r.ok === pass, '往右偏 ' + over + 'px（一半＝60）→ ' + (pass ? '站得住' : '掉下去') + '：' + JSON.stringify(r.fallen));
  const sim2 = newSim(); must(sim2, blk('rect', 120), 220);
  ok(put(sim2, blk('rect', 120), 220 - over).ok === pass, '往左偏 ' + over + 'px 一樣');
}
// 三角形尖端：滑落；地板上：成功
{ const sim = newSim(); must(sim, blk('tri', 140), 150); const r = put(sim, blk('rect', 60), 200);
  ok(!r.ok && r.fallen.length === 1 && ['tip', 'slide'].includes(r.fallen[0].reason), '放在三角形尖端上 → 滑落或翻倒：' + JSON.stringify(r.fallen)); }
{ const sim = newSim(); must(sim, blk('rect', 100), 100); ok(put(sim, blk('rect', 100), 320).ok, '放在旁邊的地板上沒問題'); }
for (const kind of ['rect', 'trap', 'tri']) { const sim = newSim(); ok(put(sim, blk(kind, 120), 100).ok, kind + ' 平放在地板上站得住'); }
// 擦到邊緣翻到地板（另一邊是空的）
{ const sim = newSim(); must(sim, blk('rect', 120), 80); ok(!put(sim, blk('rect', 60), 197).ok, '擦到邊緣翻下去 → 算掉了'); }
// 把舊的塔撞倒 → collapse
{ const sim = newSim(); must(sim, blk('rect', 60), 200); must(sim, blk('rect', 150), 180);                  // 上面這塊往右懸出，剛好靠中柱撐著
  const r = put(sim, blk('rect', 70), 262);
  ok(!r.ok && T.failReason(r) === 'collapse', '壓在懸出的那一端 → 上面那塊翻倒，判「塔倒了」：' + JSON.stringify(r.fallen)); }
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

ok(T.failReason({ fallen: [{ reason: 'slide' }, { reason: 'collapse' }], ceiling: [] }) === 'collapse' && T.failReason({ fallen: [], ceiling: [3] }) === 'ceiling', '失敗原因');
ok(T.rating(1) !== T.rating(6) && T.rating(6) !== T.rating(12) && T.rating(12) !== T.rating(20) && T.rating(20) !== T.rating(31), '評語分級');
{ const src = require('fs').readFileSync(require('path').resolve(__dirname, '../../js/reaction_stackup.js'), 'utf8');
  ok(G.rule.indexOf('歪著') > 0 && G.rule.indexOf('物理') > 0 && G.rule.indexOf(T.TIME_S + ' 秒') > 0, '玩法說明：物理掉落、可以歪著、限時');
  ok(src.indexOf('checkTower') < 0 && src.indexOf('SP.drop(mySim, block, f.x0(), {})') > 0, '實作：用物理引擎判定'); }
console.log(bad ? 'FAILED ' + bad + '（seed ' + SEED + '）' : 'ALL PASS');
