// 浮空疊疊樂：出題（圓形最低位置、相鄰左右最小距離）、方塊發法、掉落只損失方塊、單一圓形取巧無效
const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_floatstack.js'); const T = G.test;
const SP = Reaction.stackPhys;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; if (bad < 30) console.log('FAIL', m); } };
const SEED = seedOf(20261203), rnd = rng(SEED);
const W = 472;

// 方塊數、秒數、圓形數等是可以自己調的參數：測試只讀目前的值，不寫死
ok(T.CIRCLE_R * 2 < T.BLOCK_H, '圓形直徑比一層矮一點');
{ const p1 = T.paramsFor(1), pt = T.paramsFor(T.RAMP_LEVELS);
  ok(p1.circles === T.CIRCLES[0] && pt.circles === T.CIRCLES[1], '圓形數隨關卡變化');
  ok(p1.low === T.CIRCLE_LOW[0] * T.BLOCK_H && pt.low === T.CIRCLE_LOW[1] * T.BLOCK_H, '圓形最低位置：第 1 關 → 到頂');
  ok(p1.dx === T.CIRCLE_DX[0] && pt.dx === T.CIRCLE_DX[1], '相鄰圓形左右最小距離：第 1 關 → 到頂'); }

// 各關出題：高度照最低位置、由低到高、相鄰兩個左右距離夠、不重疊、在畫面裡
const LEVELS = [1, 2, 3, 5, 8, 12, 18, 25, 30, 31, 60, 90];
let n = 0, short = 0, forced = 0, pairs = 0, maxMs = 0; const sig = new Set();
for (const lv of LEVELS) for (let k = 0; k < 60; k++) {
  const ZH = [400, 470, 520][k % 3];
  const t0 = Date.now(), q = T.makeLevel(lv, W, ZH, rnd); maxMs = Math.max(maxMs, Date.now() - t0);
  const p = q.params, cs = q.circles, top = ZH - T.BLOCK_H, low = Math.min(p.low, top - 2 * T.CIRCLE_R); n++;
  if (cs.length < p.circles) short++;
  sig.add(cs.map(c => c.x + ',' + c.y).join(' '));
  ok(cs.length >= Math.min(p.circles, p.circles - 1) && cs.length >= 2, '圓形數量 lv' + lv + '：' + cs.length + '／' + p.circles);
  ok(cs.every(c => c.y >= low - 1 && c.y <= top + 1), '圓形高度在「最低位置」到天花板下一層之間 lv' + lv + '／' + ZH);
  ok(cs.every((c, i) => i === 0 || c.y >= cs[i - 1].y - 1), '圓形由低到高排列 lv' + lv);
  ok(cs.every(c => c.x >= T.CIRCLE_R + T.CIRCLE_SIDE - 1 && c.x <= W - T.CIRCLE_R - T.CIRCLE_SIDE + 1), '圓形在畫面裡 lv' + lv);
  ok(cs.every((c, i) => cs.every((d, j) => i === j || Math.hypot(c.x - d.x, c.y - d.y) >= 2 * T.CIRCLE_R + T.CIRCLE_SPACE - 1)), '圓形彼此不重疊 lv' + lv);
  ok(cs.every(c => c.bonus >= T.BONUS_MIN && c.bonus <= T.BONUS_MAX), '圓形上的數字 lv' + lv);
  if (cs.length === p.circles) {
    ok(cs[0].y <= low + (top - low) / p.circles + 1 && cs[cs.length - 1].y >= top - (top - low) / p.circles - 1, '低處、高處都有圓形 lv' + lv);
    for (let i = 1; i < cs.length; i++) {
      const lo = T.CIRCLE_R + T.CIRCLE_SIDE, hi = W - lo, prev = cs[i - 1].x, gap = Math.abs(cs[i].x - prev);
      pairs++;
      if (gap >= p.dx - 1.5) continue;
      forced++;                                     // 只有「兩邊都排不下」時才可以比較近，而且要放在最遠的那一邊
      ok(prev - p.dx < lo && prev + p.dx > hi && gap >= Math.max(prev - lo, hi - prev) - 1.5, '相鄰圓形左右距離 lv' + lv + '：' + gap + ' < ' + p.dx);
    }
  }
}
console.log('出題 ' + n + ' 次，少放圓形 ' + short + ' 次，排不下改放最遠邊 ' + forced + '／' + pairs + '，最慢 ' + maxMs + 'ms');
ok(sig.size === n, '每次出題的位置都不一樣：' + sig.size + '／' + n);
ok(short <= n * 0.05, '幾乎不會少放圓形');
ok(maxMs < 100, '出題很快（不做物理模擬）');
// 左右最小距離
for (let i = 0; i < 500; i++) { const prev = 25 + rnd() * 422, x = T.pickX(prev, 150, 25, 447, rnd); ok(x >= 25 && x <= 447 && Math.abs(x - prev) >= 149.9, 'pickX 距離夠'); }
ok(T.pickX(200, 400, 25, 447, rnd) === 447 && T.pickX(300, 400, 25, 447, rnd) === 25, '排不下就放到最遠的那一邊');
// 發給玩家的方塊：形狀、寬度；前幾塊不是三角形
{ const c = { rect: 0, trap: 0, tri: 0 }; for (let i = 0; i < 3000; i++) { const b = T.makePiece(25, rnd), p = T.paramsFor(25); c[b.kind]++; ok(b.w >= p.wMin && b.w <= p.wMax && b.h === T.BLOCK_H, '方塊寬度'); }
  ok(c.tri > 300 && c.trap > 500 && c.rect > 900, '三種形狀都有：' + JSON.stringify(c));
  for (let i = 0; i < 500; i++) ok(T.makePiece(30, rnd, true).kind !== 'tri', '底座那幾塊不發三角形'); }
// 只頂在一個浮空圓形上（分毫不差放在正上方）→ 不能算站穩
for (const w of [30, 60, 90, 120]) {
  const sim = SP.create({ W, ZH: 500, trapTop: T.TRAP_TOP }); const c = { x: 236, y: 200, r: T.CIRCLE_R }; sim.addCircle(c);
  const r = SP.drop(sim, { kind: 'rect', w, h: 40 }, 236 - w / 2, { removeFallen: true });
  ok(r.fallen.length === 1 && sim.blocks.length === 0, '正正放在單一圓形上 → 掉下去 w=' + w + ' ' + JSON.stringify(r.fallen));
}
{ const sim = SP.create({ W, ZH: 500 }); sim.addCircle({ x: 190, y: 100, r: 19 }); sim.addCircle({ x: 290, y: 100, r: 19 });
  const r = SP.drop(sim, { kind: 'rect', w: 160, h: 40 }, 160, { removeFallen: true });
  ok(r.fallen.length === 0, '架在兩個圓形上 → 站得住：' + JSON.stringify(r.fallen)); }
// 掉下去只損失那一塊：從畫面邊邊亂放一塊（疊在別塊邊緣翻下去）→ 拿掉，其他留著
{ const sim = SP.create({ W, ZH: 430, trapTop: T.TRAP_TOP });
  const put = (spec, x) => { const r = SP.drop(sim, spec, x, { removeFallen: true }); sim.commit(); return r; };
  put({ kind: 'rect', w: 120, h: T.BLOCK_H }, 150);
  const r = put({ kind: 'rect', w: 100, h: T.BLOCK_H }, 240);
  ok(r.fallen.length === 1 && r.removedAt.length === 1 && sim.blocks.length === 1, '翻下去的方塊拿掉、底下的留著：' + JSON.stringify(r.fallen) + ' 剩 ' + sim.blocks.length);
  const c = { x: 300, y: 60, r: T.CIRCLE_R }; sim.addCircle(c);
  ok(sim.touching(c).length === 0, '還沒碰到'); put({ kind: 'rect', w: 54, h: T.BLOCK_H }, 227);
  ok(sim.touching(c).length >= 1, '往旁邊伸出去的方塊碰到圓形'); }
// 浮空圓形撐得住方塊
{ const sim = SP.create({ W, ZH: 430 }); sim.addCircle({ x: 300, y: 61, r: 19 }); SP.drop(sim, { kind: 'rect', w: 90, h: 40 }, 190, { removeFallen: true }); sim.commit();
  const r = SP.drop(sim, { kind: 'rect', w: 100, h: 40 }, 222, { removeFallen: true });
  ok(r.fallen.length === 0, '一頭壓在方塊上、一頭架在浮空圓形上 → 站得住：' + JSON.stringify(r.fallen)); }
ok(T.rating(1) !== T.rating(4) && T.rating(4) !== T.rating(8) && T.rating(8) !== T.rating(13) && T.rating(13) !== T.rating(21), '評語分級');
{ const src = require('fs').readFileSync(require('path').resolve(__dirname, '../../js/reaction_floatstack.js'), 'utf8');
  ok(G.rule.indexOf(T.START_BLOCKS + ' 塊') > 0 && G.rule.indexOf(T.TIME_S + ' 秒') > 0 && G.rule.indexOf('圓形') > 0 && G.rule.indexOf('虛線') > 0, '玩法說明');
  ok(src.indexOf("guide: 'edges'") > 0 && src.indexOf('steps: true') > 0 && src.indexOf('api.timer(TIME_S * 1000') > 0, '兩側虛線、步數橫條、每塊限時'); }
console.log(bad ? 'FAILED ' + bad + '（seed ' + SEED + '）' : 'ALL PASS');
