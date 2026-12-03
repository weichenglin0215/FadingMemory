const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_tapback.js'); const T = G.test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const SEED = seedOf(20261024); const rnd = rng(SEED);

// 圓圈數（玩家意見 2026-12）：第 1 關 3 個，每過一關多 1 個，到上限為止
ok(T.LEN[0] === 3 && T.LEN_EVERY === 1 && T.lenFor(1) === 3 && T.lenFor(2) === 4 && T.lenFor(3) === 5, '起始 3 個、每關 +1');
ok(T.lenFor(T.LEN[1] - 2) === T.LEN[1] && T.lenFor(T.LEN[1] - 3) === T.LEN[1] - 1 && T.lenFor(60) === T.LEN[1], '到 ' + T.LEN[1] + ' 個為止');
// 學歷階段門檻（過幾關）要遞增、而且對得上圓圈數
ok(T.SCORE.st.length === 6 && T.SCORE.st.every((v, i) => i === 0 || v > T.SCORE.st[i - 1]) && T.SCORE.st[5] <= T.SCORE.max, '學歷階段門檻');
for (let l = 2; l <= 60; l++) ok(T.lenFor(l) >= T.lenFor(l - 1) && T.lenFor(l) - T.lenFor(l - 1) <= 1, '長度每次最多多 1：' + l);
// 速度：到頂前線性
ok(T.flashMs(1) === 800 && T.flashMs(T.RAMP_LEVELS) === 350 && T.flashMs(60) === 350, '亮起時間 800 → 350');
ok(T.gapMs(1) === 260 && T.gapMs(T.RAMP_LEVELS) === 120, '空檔 260 → 120');
for (let l = 2; l <= 60; l++) ok(T.flashMs(l) <= T.flashMs(l - 1) && T.ansMs(l) >= 5000 - 1 || T.ansMs(l) >= 4000, '單調／限時 ' + l);
for (let l = 1; l <= 60; l++) ok(T.ansMs(l) >= 6000, '限時下限 ' + l + '：' + T.ansMs(l));
// 整關驗證
const W = 472, H = 580;
for (let i = 0; i < 3000; i++) {
  const lv = 1 + (i % 60), q = T.makeLevel(lv, W, H, rnd), n = T.lenFor(lv);
  ok(q.pts.length === n && q.order.length === n && q.back.length === n, '個數 ' + lv);
  ok(new Set(q.order).size === n && q.order.every(v => v >= 0 && v < n), '亮起順序是排列');
  ok(q.back.join() === q.order.slice().reverse().join(), '要點的順序＝亮起順序倒過來');
  q.pts.forEach((p, a) => {
    ok(p.x >= T.MARGIN - 1e-9 && p.x <= W - T.MARGIN + 1e-9 && p.y >= T.MARGIN - 1e-9 && p.y <= H - T.MARGIN + 1e-9, '在界內');
    for (let b = a + 1; b < n; b++) ok(Math.hypot(p.x - q.pts[b].x, p.y - q.pts[b].y) >= T.MIN_GAP - 1e-9, '間距 ' + a + ',' + b);
  });
}
// 版面矮一點（舞台高度扣掉提示文字後 540）也排得下最多的圓圈
{ let overflow = 0; for (let i = 0; i < 300; i++) { const q = T.makeLevel(60, 472, 540, rnd); if (q.pts.some(p => p.y > 540 - T.MARGIN + 1e-9)) overflow++; } ok(overflow === 0, '最多圓圈時不超出畫面：' + overflow); }
// 前 ARROW_LEVELS 關的箭頭：指向第一個要點的圓圈，挑蓋住最少的一邊
ok(T.ARROW_LEVELS === 3, '前 3 關有箭頭');
{ const far = [{ x: 236, y: 300 }]; ok(T.arrowSide(far, 0, 472, 580).side === 'top', '空曠處放在上面');
  const topEdge = [{ x: 236, y: T.MARGIN }]; ok(T.arrowSide(topEdge, 0, 472, 580).side !== 'top', '太靠上（會蓋到說明文字）就換一邊');
  const crowd = [{ x: 236, y: 300 }, { x: 236, y: 190 }]; ok(T.arrowSide(crowd, 0, 472, 580).side !== 'top', '上面有別的圓圈就換一邊'); }
{ let worst = 0, count = 0, outside = 0;
  for (let i = 0; i < 1500; i++) { const lv = 1 + (i % 3), q = T.makeLevel(lv, W, H, rnd), t = q.back[0], a = T.arrowSide(q.pts, t, W, H);
    const mx = a.x + T.ARROW_W / 2, my = a.y + T.ARROW_H / 2, rot = a.deg === 90 || a.deg === -90, bw = rot ? T.ARROW_H : T.ARROW_W, bh = rot ? T.ARROW_W : T.ARROW_H;
    if (mx - bw / 2 < -1 || mx + bw / 2 > W + 1 || my - bh / 2 < 0) outside++;
    /* 箭頭不蓋到「別的」圓圈中心附近（最多擦到邊緣） */
    q.pts.forEach((p, j) => { if (j === t) return; const nx = Math.max(mx - bw / 2, Math.min(p.x, mx + bw / 2)), ny = Math.max(my - bh / 2, Math.min(p.y + T.TIP_H, my + bh / 2)); worst = Math.max(worst, T.DOT_R - Math.hypot(nx - p.x, ny - p.y - T.TIP_H)); });
    count++; }
  ok(outside === 0, '前 3 關的箭頭都在畫面裡：' + outside + '／' + count);
  ok(worst <= 12, '箭頭最多只擦到別的圓圈邊緣：' + worst.toFixed(1) + 'px'); }
// 亮起順序夠隨機（不是永遠 0,1,2…）
let straight = 0; for (let i = 0; i < 500; i++) { const q = T.makeLevel(5, W, H, rnd); if (q.order.every((v, k) => v === k)) straight++; } ok(straight < 20, '順序隨機：' + straight);
ok(T.rating(1) !== T.rating(3) && T.rating(3) !== T.rating(5) && T.rating(5) !== T.rating(7) && T.rating(7) !== T.rating(10), '評語分級');
ok(G.rule.indexOf('3 個圓圈') > 0 && G.rule.indexOf('每過一關多 1 個') > 0 && G.rule.indexOf('箭頭') > 0, '規則說明寫了每關加一個、前 3 關有箭頭');
console.log(bad ? 'FAILED ' + bad + '（seed ' + SEED + '）' : 'ALL PASS');
