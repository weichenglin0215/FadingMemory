// 浮空疊疊樂：出題（圓圈最低位置、直欄排法讓兩個圓圈架不住方塊、三種圓圈、開局次數不夠直排到頂、「終」圓圈左右隨機）、牆面（第 1 關到天花板、到頂 0）、碰到終點不判天花板、方塊發法、整塊滑出畫面才拿掉、單一圓形取巧無效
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
  ok(p1.reach === p1.wMax + 2 * T.CIRCLE_R + T.REACH_PAD && pt.reach === pt.wMax + 2 * T.CIRCLE_R + T.REACH_PAD, '兩欄的距離跟著最寬的方塊走');
  // 牆面（玩家意見 2026-12）：第 1 關一路到天花板虛線，極限關卡（第 RAMP_LEVELS 關）是 0，中間線性變矮
  ok(p1.wall === 1 && pt.wall === 0 && T.WALL[0] === 1 && T.WALL[1] === 0, '牆高比例：第 1 關 1、到頂 0');
  ok(T.RAMP_LEVELS === 30, '玩家指定第三十關牆高是 0');
  let prevWall = 2; for (let lv = 1; lv <= 90; lv++) { const w = T.paramsFor(lv).wall; ok(w <= prevWall + 1e-9 && w >= 0 && w <= 1, '牆高隨關卡遞減 lv' + lv); prevWall = w; }
  ok(T.wallPx(p1, 450) === 450 && T.wallPx(pt, 450) === 0 && T.wallPx(T.paramsFor(15), 450) > 0 && T.wallPx(T.paramsFor(15), 450) < 450, '牆高（px）：第 1 關＝疊塔區高，到頂＝0，中間在兩者之間');
  ok(T.wallPx(T.paramsFor(90), 450) === 0, '過了到頂的關卡牆高都是 0'); }

// 各關出題：高度照最低位置、由低到高、相鄰兩個左右距離夠、不重疊、在畫面裡
const LEVELS = [1, 2, 3, 5, 8, 12, 18, 25, 30, 31, 60, 90];
let n = 0, short = 0, pairs = 0, maxMs = 0; const sig = new Set(); const sides = { left: 0, right: 0 };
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
  // 三種圓圈：最低的一定是加次數；×2／×3；負數第 NEG_FROM 關起才有
  ok(cs[0].type === 'add', '最低的圓圈是加次數 lv' + lv);
  ok(cs.every(c => c.type === 'add' ? c.n >= T.BONUS_MIN && c.n <= T.BONUS_MAX : c.type === 'mul' ? c.n === 2 || c.n === 3 : c.type === 'sub' && c.n >= T.PENALTY_MIN && c.n <= T.PENALTY_MAX), '圓圈上的數字 lv' + lv);
  const muls = cs.filter(c => c.type === 'mul').length, subs = cs.filter(c => c.type === 'sub').length;
  ok(muls >= 1 && muls <= p.mults, '有 ×2／×3 圓圈 lv' + lv + '：' + muls);
  ok(lv < T.NEG_FROM ? subs === 0 : subs >= 1 && subs <= p.negs, '負數圓圈第 ' + T.NEG_FROM + ' 關起 lv' + lv + '：' + subs);
  // 取巧防堵：任兩個圓圈不是「幾乎上下對齊又上下拉開」，就是「離得比一塊方塊搆得到的距離還遠」
  ok(cs.every((c, i) => cs.every((d, j) => { if (i === j) return true; const dx = Math.abs(c.x - d.x), dy = Math.abs(c.y - d.y);
    return (dx <= 2 * T.COLUMN_JITTER + 1 && dy >= T.COLUMN_DY) || Math.hypot(dx, dy) >= p.reach - 2 * T.COLUMN_JITTER - 1; })), '兩個圓圈架不住一塊方塊 lv' + lv);
  // 開局次數不夠直排疊到「終」：需要的塊數 ＞ 開局次數
  const need = Math.ceil((q.goal.y - q.goal.r - 3) / T.BLOCK_H);
  ok(q.start === Math.max(T.MIN_START, need - p.short) && q.start < need, '開局次數比直排需要的少 lv' + lv + '：' + q.start + '／' + need);
  // 「終」圓圈：在天花板虛線下緣的最左邊或最右邊；踏腳圓形不壓到它；牆高跟關卡一致
  const g = q.goal; sides[g.side]++;
  ok(g.side === 'left' || g.side === 'right', '終點在左或右 lv' + lv);
  ok(g.x === (g.side === 'left' ? T.GOAL_R + T.GOAL_GAP : W - T.GOAL_R - T.GOAL_GAP), '終點貼著畫面邊緣 lv' + lv + '：' + g.x);
  ok(g.y + g.r === ZH - T.GOAL_GAP && g.r === T.GOAL_R, '終點的頂端貼著天花板虛線下緣 lv' + lv + '：' + (g.y + g.r) + '／' + ZH);
  ok(cs.every(c => Math.hypot(c.x - g.x, c.y - g.y) >= g.r + c.r + T.CIRCLE_SPACE - 1), '踏腳圓形不壓到終點 lv' + lv);
  ok(q.wall === T.wallPx(p, ZH), '牆高 lv' + lv);
  if (cs.length === p.circles) {
    pairs++;
    ok(cs[0].y <= low + (top - low) / p.circles + 1 && cs[cs.length - 1].y >= top - (top - low) / p.circles - 1, '低處、高處都有圓圈 lv' + lv);
  }
}
console.log('出題 ' + n + ' 次，少放圓圈 ' + short + ' 次，最慢 ' + maxMs + 'ms');
// 左右分布（玩家意見 2026-12：以前圓圈大多貼在兩側）：貼邊的少、中間三分之一不比兩側少
{ const dr = rng(99); let edge = 0, mid = 0, total = 0;
  for (const lv of LEVELS) for (let k = 0; k < 60; k++) for (const c of T.makeLevel(lv, W, 480, dr).circles) { total++; if (c.x <= 45 || c.x >= W - 45) edge++; if (c.x > W / 3 && c.x < W * 2 / 3) mid++; }
  console.log('貼邊 ' + (edge * 100 / total).toFixed(1) + '%，中間三分之一 ' + (mid * 100 / total).toFixed(1) + '%');
  ok(edge < total * 0.3, '貼邊的圓圈少於三成'); ok(mid > total * 0.3, '中間三分之一有三成以上的圓圈'); }
// 穿過圓圈：圓圈沒有實體、不能當支撐，但重疊一樣偵測得到；中途切換、重做結果一樣
{ const c = { x: 206, y: 70, r: T.CIRCLE_R }, c2 = { x: 266, y: 70, r: T.CIRCLE_R };
  const solid = SP.create({ W, ZH: 430 }); solid.addCircle(c); solid.addCircle(c2); SP.drop(solid, { kind: 'rect', w: 100, h: 40 }, 186, { removeFallen: true, noCeiling: true });
  ok(solid.blocks[0] && solid.blocks[0].y > 90, '實心：方塊停在圓圈上面');
  const thru = SP.create({ W, ZH: 430, solidCircles: false }); thru.addCircle(c); thru.addCircle(c2); SP.drop(thru, { kind: 'rect', w: 100, h: 40 }, 186, { removeFallen: true, noCeiling: true }); thru.commit();
  ok(Math.abs(thru.blocks[0].y - 20) < 2, '穿過：方塊落到地板 y=' + thru.blocks[0].y.toFixed(1));
  ok(thru.touching(c).length === 0, '圓心高 70、方塊頂 40：還沒碰到');
  SP.drop(thru, { kind: 'rect', w: 60, h: 40 }, 206, { removeFallen: true, noCeiling: true }); thru.commit();
  ok(thru.touching(c).length >= 1, '穿過模式：停穩後跟圓圈重疊 → 算碰到');
  thru.setSolidCircles(true); SP.drop(thru, { kind: 'rect', w: 60, h: 40 }, 20, { removeFallen: true, noCeiling: true });
  ok(thru.blocks.every(b => b.y < 70), '變回實心時，被方塊蓋住的圓圈不會把方塊彈飛');
  const rp = SP.replay(thru); ok(rp.solid === true && rp.blocks.length === thru.blocks.length && rp.blocks.every((b, i) => Math.abs(b.x - thru.blocks[i].x) < 1e-6 && Math.abs(b.y - thru.blocks[i].y) < 1e-6), 'replay 重做（含中途切換）結果一樣');
  ok(SP.fromSnapshot(SP.create({ W, ZH: 430, solidCircles: false }).snapshot()).solid === false, 'snapshot 帶著穿過圓圈的設定'); }
ok(sig.size === n, '每次出題的位置都不一樣：' + sig.size + '／' + n);
ok(sides.left > n * 0.35 && sides.right > n * 0.35, '終點左右隨機出現：' + JSON.stringify(sides));
ok(short <= n * 0.05, '幾乎不會少放圓形');
ok(maxMs < 100, '出題很快（不做物理模擬）');
// 碰到圓圈怎麼算次數：先加、再乘、最後扣，最少 0
{ const A = n => ({ type: 'add', n }), M = n => ({ type: 'mul', n }), S = n => ({ type: 'sub', n });
  ok(T.applyHits(3, [A(4)]).left === 7, '加次數');
  ok(T.applyHits(3, [M(2)]).left === 6 && T.applyHits(3, [M(3)]).left === 9, '×2、×3');
  ok(T.applyHits(0, [M(3)]).left === 0, '用最後一次碰到 ×3 還是 0');
  ok(T.applyHits(5, [S(3)]).left === 2 && T.applyHits(2, [S(4)]).left === 0, '扣次數，最少 0');
  ok(T.applyHits(2, [S(3), M(2), A(4)]).left === 9, '一次碰到好幾個：(2+4)×2−3');
  ok(T.labelOf(A(5)) === '5' && T.labelOf(M(2)) === '×2' && T.labelOf(S(3)) === '-3', '圓圈上的字'); }
// 取巧實測：只丟一塊（不從地板堆起）停不停得在半空（架在圓圈／牆上）
{ const hr = rng(777); let held = 0, drops = 0;
  for (const lv of [1, 5, 11, 20, 30]) for (let k = 0; k < 2; k++) {
    const q = T.makeLevel(lv, W, 446, hr), p = q.params;
    for (const [kind, w] of [['rect', p.wMin], ['rect', p.wMax], ['trap', p.wMax], ['tri', p.wMax]]) for (let x0 = 0; x0 <= W - w; x0 += 12) {
      const sim = SP.create({ W, ZH: 446, trapTop: T.TRAP_TOP, wallH: q.wall, friction: T.FRICTION });
      q.circles.forEach(c => sim.addCircle({ x: c.x, y: c.y, r: c.r }));
      SP.drop(sim, { kind, w, h: T.BLOCK_H }, x0, { removeFallen: true, noCeiling: true }); drops++;
      const b = sim.blocks[0]; if (b && Math.min(...SP.worldVerts(b, T.TRAP_TOP).map(v => v[1])) > 3) held++;
    }
  }
  console.log('直接丟停在半空 ' + held + '／' + drops);
  ok(held <= drops * 0.005, '幾乎沒辦法跳過「從地板往上堆」：' + held + '／' + drops); }
// 發給玩家的方塊：形狀、寬度；前幾塊不是三角形
{ const c = { rect: 0, trap: 0, tri: 0 }; for (let i = 0; i < 3000; i++) { const b = T.makePiece(25, rnd), p = T.paramsFor(25); c[b.kind]++; ok(b.w >= p.wMin && b.w <= p.wMax && b.h === T.BLOCK_H, '方塊寬度'); }
  ok(c.tri > 300 && c.trap > 500 && c.rect > 900, '三種形狀都有：' + JSON.stringify(c));
  for (let i = 0; i < 500; i++) ok(T.makePiece(30, rnd, true).kind !== 'tri', '底座那幾塊不發三角形'); }
// 只頂在一個浮空圓形上（分毫不差放在正上方）→ 推一下，讓它照物理滾下來（落到地板就留著，但碰不到圓形）
for (const w of [30, 60, 90, 120]) for (const dx of [0, 0.5, -0.5]) {
  const sim = SP.create({ W, ZH: 500, trapTop: T.TRAP_TOP }); const c = { x: 236, y: 200, r: T.CIRCLE_R }; sim.addCircle(c);
  const r = SP.drop(sim, { kind: 'rect', w, h: 40 }, 236 - w / 2 + dx, { removeFallen: true });
  ok(sim.touching(c).length === 0 && r.fallen.length === 0 && sim.blocks.length === 1, '正正放在單一圓形上 → 滾下來 w=' + w + ' dx=' + dx + ' ' + JSON.stringify(r.fallen) + ' y=' + (sim.blocks[0] && sim.blocks[0].y.toFixed(0)));
}
{ const sim = SP.create({ W, ZH: 500 }); sim.addCircle({ x: 190, y: 100, r: 19 }); sim.addCircle({ x: 290, y: 100, r: 19 });
  const r = SP.drop(sim, { kind: 'rect', w: 160, h: 40 }, 160, { removeFallen: true });
  ok(r.fallen.length === 0 && sim.touching({ x: 190, y: 100, r: 19 }).length === 1 && sim.touching({ x: 290, y: 100, r: 19 }).length === 1, '架在兩個圓形上 → 站得住：' + JSON.stringify(r.fallen)); }
// 寬三角形重心很低，放在單一圓形正上方照物理推得晃回來 → 要推到它滾下去
for (const w of [60, 87, 113, 120]) for (const dx of [0, 1, -1, 3]) {
  const sim = SP.create({ W, ZH: 500, trapTop: T.TRAP_TOP, friction: T.FRICTION }); const c = { x: 236, y: 200, r: T.CIRCLE_R }; sim.addCircle(c);
  SP.drop(sim, { kind: 'tri', w, h: 40 }, 236 - w / 2 + dx, { removeFallen: true, noCeiling: true });
  ok(sim.touching(c).length === 0, '三角形正放在單一圓形上 → 滾下來 w=' + w + ' dx=' + dx + ' y=' + (sim.blocks[0] && sim.blocks[0].y.toFixed(0)));
}
// 翻下去但還在畫面裡：留在盤面上（V1.63 玩家意見：不能只看傾斜角度）
{ const sim = SP.create({ W, ZH: 430, trapTop: T.TRAP_TOP });
  const put = (spec, x) => { const r = SP.drop(sim, spec, x, { removeFallen: true }); sim.commit(); return r; };
  put({ kind: 'rect', w: 120, h: T.BLOCK_H }, 150);
  const r = put({ kind: 'rect', w: 100, h: T.BLOCK_H }, 240);
  ok(r.fallen.length === 0 && sim.blocks.length === 2, '翻到地板的方塊還在畫面裡 → 留著：' + JSON.stringify(r.fallen));
  }
{ const sim = SP.create({ W, ZH: 430, trapTop: T.TRAP_TOP });
  const put = (spec, x) => { const r = SP.drop(sim, spec, x, { removeFallen: true }); sim.commit(); return r; };
  put({ kind: 'rect', w: 120, h: T.BLOCK_H }, 150);
  const c = { x: 102, y: 60, r: T.CIRCLE_R }; sim.addCircle(c);
  ok(sim.touching(c).length === 0, '還沒碰到'); put({ kind: 'rect', w: 130, h: T.BLOCK_H }, 121);
  ok(sim.touching(c).length >= 1, '往旁邊伸出去的方塊碰到圓形'); }
// 整塊滑出畫面才拿掉；只露出一點也留著
{ const sim = SP.create({ W, ZH: 430 }); sim.place({ kind: 'rect', w: 80, h: 40, x: -38, y: 20, a: 0 }); sim.place({ kind: 'rect', w: 80, h: 40, x: -41, y: 20, a: 0 }); sim.place({ kind: 'rect', w: 80, h: 40, x: 200, y: 20, a: 0 });
  const out = sim.judge(); ok(out.length === 1 && out[0].id === 2 && out[0].reason === 'out', '只有整塊在畫面外的才算掉：' + JSON.stringify(out)); }
// 斜靠在方塊和圓形上（角度很大）也留著，而且算碰到
{ let leaned = 0, kept = 0;
  for (let dx = 0; dx < 60; dx += 3) { const sim = SP.create({ W, ZH: 430 }); sim.addCircle({ x: 262 + dx * 0.3, y: 30, r: 19 }); SP.drop(sim, { kind: 'rect', w: 50, h: 40 }, 150, { removeFallen: true }); sim.commit();
    const r = SP.drop(sim, { kind: 'rect', w: 120, h: 40 }, 178 + dx, { removeFallen: true }); const b = sim.blocks.find(o => o.id === r.id);
    ok(r.fallen.length === 0 && !!b, '斜靠的方塊不會被拿掉 dx=' + dx); if (b && Math.abs(b.a) > 0.5) { leaned++; kept++; } }
  console.log('斜靠超過 28 度、留在盤面上的情況：' + kept + ' 次'); }
// 浮空圓形撐得住方塊
{ const sim = SP.create({ W, ZH: 430 }); sim.addCircle({ x: 300, y: 61, r: 19 }); SP.drop(sim, { kind: 'rect', w: 90, h: 40 }, 190, { removeFallen: true }); sim.commit();
  const r = SP.drop(sim, { kind: 'rect', w: 100, h: 40 }, 222, { removeFallen: true });
  ok(r.fallen.length === 0, '一頭壓在方塊上、一頭架在浮空圓形上 → 站得住：' + JSON.stringify(r.fallen)); }
// ── 牆面：擋住方塊、不會被推出畫面；牆頂以上還是空的；關掉之後沒有擋 ──
{ const mk = (wallH) => SP.create({ W, ZH: 430, trapTop: T.TRAP_TOP, wallH });
  const probe = (wallH, y) => { const sim = mk(wallH); const b = sim.place({ kind: 'rect', w: 80, h: 40, x: 35, y, a: 0 }); sim.run(); return b; };   // 左緣在 x ＝ -5：往牆裡面探進去 5px
  const withWall = probe(120, 20), noWall = probe(0, 20);
  ok(withWall.x - 40 >= -0.5, '有牆：方塊被擋在牆內側（左緣 ' + (withWall.x - 40).toFixed(1) + '）');
  ok(Math.abs(noWall.x - 35) < 1, '沒有牆：方塊留在原位（x ' + noWall.x.toFixed(1) + '）');
  const onTop = (() => { const sim = mk(100); const b = sim.place({ kind: 'rect', w: 80, h: 40, x: -20, y: 300, a: 0 }); sim.run(); return b; })();   // 牆高 100：方塊（左緣 -60）從牆頂以上落下，停在牆頂上（重心 100 + 20）
  ok(Math.abs(onTop.y - 120) < 2, '牆頂以上沒有牆：方塊落在牆頂 y=' + onTop.y.toFixed(1));
  // 牆從有到沒有、再回來：setWalls 之後盤面上的方塊重新算；replay 重做出來跟原本一樣
  const sim = mk(120); sim.place({ kind: 'rect', w: 80, h: 40, x: 60, y: 20, a: 0 });
  SP.drop(sim, { kind: 'rect', w: 60, h: 40 }, 0, { removeFallen: true }); sim.commit();
  sim.setWalls(0); ok(sim.wallH === 0, '拆牆'); SP.drop(sim, { kind: 'rect', w: 60, h: 40 }, 80, { removeFallen: true }); sim.commit();
  sim.setWalls(90); ok(sim.wallH === 90 && sim.snapshot().wallH === 90, '重新蓋牆，snapshot 帶著牆高');
  const rp = SP.replay(sim); ok(rp.wallH === 90 && rp.blocks.length === sim.blocks.length && rp.blocks.every((b, i) => Math.abs(b.x - sim.blocks[i].x) < 1e-6 && Math.abs(b.y - sim.blocks[i].y) < 1e-6), 'replay 重做（含中途拆牆、蓋牆）結果一樣');
  ok(SP.fromSnapshot(sim.snapshot()).wallH === 90, 'fromSnapshot 帶著牆高'); }
// ── 終點：停穩之後碰到終點，就不判斷超過天花板；沒碰到還是要判 ──
{ const ZH = 110;
  // 三層塔（x 60～160，頂端 120 已經超過天花板 110）；終點圓圈貼在塔的左側（圓心離塔 20px、半徑 18：碰得到、不重疊），另一個放在畫面另一頭
  const tower = () => { const sim = SP.create({ W, ZH, trapTop: T.TRAP_TOP, wallH: ZH }); [20, 60, 100].forEach(y => sim.place({ kind: 'rect', w: 100, h: 40, x: 110, y, a: 0 })); return sim; };
  const near = { x: 40, y: 100, r: 18 }, farGoal = { x: 430, y: 100, r: 18 };
  const lastSpec = { kind: 'rect', w: 30, h: 40 };                            // 另外放一小塊在左邊的地板上，不影響塔
  const withGoal = tower(); withGoal.addCircle(near);
  const r1 = SP.drop(withGoal, lastSpec, 0, { removeFallen: true, goal: near });
  ok(withGoal.touching(near).length >= 1, '塔碰得到終點（前提）');
  ok(r1.ceiling.length === 0 && r1.fallen.length === 0 && r1.ok && withGoal.blocks.length === 4, '碰到終點的塔超過天花板也不浪費：ceiling=' + JSON.stringify(r1.ceiling) + ' fallen=' + JSON.stringify(r1.fallen));
  const noGoal = tower(), r2 = SP.drop(noGoal, lastSpec, 0, { removeFallen: true });
  ok(r2.ceiling.length > 0 && noGoal.blocks.length < 4, '沒有給終點：超過天花板的方塊還是要拿掉：' + JSON.stringify(r2.ceiling));
  const far = tower(); far.addCircle(farGoal);
  const r3 = SP.drop(far, lastSpec, 0, { removeFallen: true, goal: farGoal });
  ok(far.touching(farGoal).length === 0 && r3.ceiling.length > 0, '終點在另一頭、沒碰到：照樣判天花板：' + JSON.stringify(r3.ceiling)); }
ok(T.rating(1) !== T.rating(4) && T.rating(4) !== T.rating(8) && T.rating(8) !== T.rating(13) && T.rating(13) !== T.rating(21), '評語分級');
{ const src = require('fs').readFileSync(require('path').resolve(__dirname, '../../js/reaction_floatstack.js'), 'utf8');
  ok(G.rule.indexOf('比直排疊到「終」需要的少') > 0 && G.rule.indexOf('×2') > 0 && G.rule.indexOf('紅色') > 0 && G.rule.indexOf(T.TIME_S + ' 秒') > 0 && G.rule.indexOf('圓圈') > 0 && G.rule.indexOf('虛線') > 0, '玩法說明');
  ok(G.rule.indexOf('「終」') > 0 && G.rule.indexOf('牆面') > 0 && G.rule.indexOf('開啟牆面') > 0 && G.rule.indexOf('天花板') < 0 && G.rule.indexOf('撐不住') > 0, '玩法說明有講終點、牆面、開啟牆面勾選框（沒有天花板）');
  ok(src.indexOf("guide: 'edges'") > 0 && src.indexOf('steps: true') > 0 && src.indexOf('api.timer(TIME_S * 1000') > 0, '兩側虛線、步數橫條、每塊限時');
  ok(src.indexOf('stackfield-wallopt') > 0 && src.indexOf("'開啟牆面'") > 0 && src.indexOf('var wallOn = true') > 0, '標題列有「開啟牆面」勾選框，預設開啟');
  ok(src.indexOf("'穿過圓圈'") > src.indexOf("'開啟牆面'") && src.indexOf('var passOn = false') > 0 && G.rule.indexOf('穿過圓圈') > 0, '「開啟牆面」右邊有「穿過圓圈」勾選框，預設不勾');
  ok(src.indexOf('noCeiling: true') > 0 && src.indexOf('sim.addCircle({ x: goal.x') < 0 && src.indexOf("'stackfield-circle--goal'") > 0, '終點只是感應區、沒有天花板'); }
// V1.68：沒有天花板就不拿掉高處的方塊；摩擦係數可調、重做結果一樣；「終」附近沒有踏腳圓形
{ const sim = SP.create({ W, ZH: 110, friction: T.FRICTION }); [20, 60, 100].forEach(y => sim.place({ kind: 'rect', w: 100, h: 40, x: 110, y, a: 0 }));
  const r = SP.drop(sim, { kind: 'rect', w: 30, h: 40 }, 0, { removeFallen: true, noCeiling: true }); ok(r.ceiling.length === 0 && sim.blocks.length === 4, '沒有天花板');
  ok(sim.friction === T.FRICTION && sim.snapshot().friction === T.FRICTION && SP.replay(sim).friction === T.FRICTION && T.FRICTION < 0.6, '摩擦係數'); }
for (let k = 0; k < 300; k++) { const q = T.makeLevel(1 + (k % 40), W, 470, rnd); ok(q.circles.every(c => Math.hypot(c.x - q.goal.x, c.y - q.goal.y) >= T.GOAL_KEEP - 1), '終點附近不放圓形'); }
console.log(bad ? 'FAILED ' + bad + '（seed ' + SEED + '）' : 'ALL PASS');
