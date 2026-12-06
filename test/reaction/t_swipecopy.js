// 反著滑（swipecopy，企劃 312 依使用者修改；V1.36.0 改成一次一個箭頭、箭頭一出現就可以滑）的純函式檢查：
// 方向編號與反方向、滑動方向判定（4／8 個扇形）、九宮格（箭頭所指的那一格、隨關卡增加的「任意一格」機率）、題目、難度線性、接線
// V1.57.0：手指路徑的圖形（起點指向終點的箭頭）、整個畫面都能滑、失敗畫面留 3 秒、橫式紅框、標題列空隙縮小（畫面實測在 browser_swipecopy.mjs）
const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_swipecopy.js'); const T = G.test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const SEED = seedOf(20261117), rnd = rng(SEED);
const near = (a, b, e) => Math.abs(a - b) <= (e == null ? 1e-9 : e);

// ── 難度（參數跟著檔案最前面走；使用者手調過）──
ok(T.showMsFor(1) === T.SHOW_MS[0] && T.showMsFor(T.RAMP_LEVELS) === T.SHOW_MS[1] && T.showMsFor(999) === T.SHOW_MS[1], '箭頭亮 ' + T.SHOW_MS + ' 毫秒');
ok(T.respMsFor(1) === T.RESP_MS[0] && T.respMsFor(T.RAMP_LEVELS) === T.RESP_MS[1] && T.respMsFor(999) === T.RESP_MS[1], '可以滑的時間 ' + T.RESP_MS + ' 毫秒（從箭頭出現算起）');
for (let l = 1; l <= 90; l++) ok(T.respMsFor(l) >= T.showMsFor(l), '第 ' + l + ' 關：可以滑的時間（' + T.respMsFor(l) + '）不比箭頭亮的時間（' + T.showMsFor(l) + '）短——箭頭消失之後還可以繼續滑');
ok(T.RESP_MS[0] >= T.SHOW_MS[0] && T.RESP_MS[1] >= T.SHOW_MS[1], '參數：可以滑的時間不比箭頭亮的時間短（使用者手調成一樣長也可以；原本的例子：亮 0.5 秒、可以滑到 1.0 秒）');
ok(T.dirCountFor(T.DIAG_FROM - 1) === 4 && T.dirCountFor(T.DIAG_FROM) === 8 && T.dirCountFor(40) === 8, '第 ' + T.DIAG_FROM + ' 關起 8 個方向');
ok(T.scatterPFor(T.SCATTER_FROM - 1) === 0 && near(T.scatterPFor(T.SCATTER_FROM), T.scatterPFor(T.SCATTER_FROM)) && T.scatterPFor(T.SCATTER_FROM) >= T.SCATTER_P[0] - 1e-9 && near(T.scatterPFor(T.RAMP_LEVELS), T.SCATTER_P[1], 1e-6) && near(T.scatterPFor(999), T.SCATTER_P[1], 1e-6), '出現在任意一格的機率：第 ' + T.SCATTER_FROM + ' 關以前 0，之後 ' + T.SCATTER_P[0] + ' → 到頂 ' + T.SCATTER_P[1]);
for (let l = 2; l <= 90; l++) ok(T.showMsFor(l) <= T.showMsFor(l - 1) && T.respMsFor(l) <= T.respMsFor(l - 1) && T.dirCountFor(l) >= T.dirCountFor(l - 1) && T.scatterPFor(l) >= T.scatterPFor(l - 1), '難度單調 ' + l);
{ const d = []; for (let l = 2; l <= T.RAMP_LEVELS; l++) d.push(T.showMsFor(l - 1) - T.showMsFor(l)); ok(Math.max(...d) - Math.min(...d) <= 1, '亮的時間線性縮短：每關 −' + Math.min(...d) + '～−' + Math.max(...d) + ' 毫秒'); }

// ── 方向 ──
for (let d = 0; d < 8; d++) { ok(T.opposite(T.opposite(d)) === d && T.opposite(d) !== d, '反方向的反方向是自己 ' + d); const v = T.vec(d), o = T.vec(T.opposite(d)); ok(near(v.x, -o.x, 1e-12) && near(v.y, -o.y, 1e-12), '反方向的向量相反 ' + d); }
ok(T.opposite(0) === 4 && T.opposite(2) === 6 && T.opposite(1) === 5 && T.opposite(7) === 3, '上↔下、右↔左、右上↔左下、左上↔右下');
{ const v0 = T.vec(0), v2 = T.vec(2), v4 = T.vec(4), v6 = T.vec(6); ok(near(v0.x, 0, 1e-12) && near(v0.y, -1) && near(v2.x, 1) && near(v2.y, 0, 1e-12) && near(v4.y, 1) && near(v6.x, -1), 'vec：上 (0,−1)、右 (1,0)、下 (0,1)、左 (−1,0)'); }
ok(T.NAMES.length === 8 && T.NAMES[0] === '上' && T.NAMES[4] === '下' && T.NAMES[2] === '右' && T.NAMES[6] === '左', '方向名稱');

// ── 滑動方向判定 ──
ok(T.swipeDir(0, -100, 4) === 0 && T.swipeDir(100, 0, 4) === 2 && T.swipeDir(0, 100, 4) === 4 && T.swipeDir(-100, 0, 4) === 6, '4 個方向：上、右、下、左');
ok(T.swipeDir(100, -100, 8) === 1 && T.swipeDir(100, 100, 8) === 3 && T.swipeDir(-100, 100, 8) === 5 && T.swipeDir(-100, -100, 8) === 7, '8 個方向的斜角');
ok(T.swipeDir(10, 10, 4) === -1 && T.swipeDir(0, -(T.MIN_SWIPE - 1), 4) === -1 && T.swipeDir(0, -T.MIN_SWIPE, 4) === 0, '位移太短不算滑動（' + T.MIN_SWIPE + ' px）；一超過就立刻有方向');
for (let a = 0; a < 360; a += 3) {
  const rad = a * Math.PI / 180, dx = 100 * Math.sin(rad), dy = -100 * Math.cos(rad);
  const d4 = T.swipeDir(dx, dy, 4), d8 = T.swipeDir(dx, dy, 8);
  if ((a + 45) % 90 === 0) continue;                                                    /* 剛好在兩個扇形的交界上（浮點數誤差會讓結果跳來跳去），不測 */
  ok(d4 === (Math.round(a / 90) % 4) * 2 && d8 === Math.round(a / 45) % 8, '角度 ' + a + '° → 4 向 ' + d4 + '、8 向 ' + d8);
  ok(d4 % 2 === 0 && d4 >= 0 && d4 <= 6 && d8 >= 0 && d8 <= 7, '編號在範圍內');
}
for (let d = 0; d < 8; d++) { const v = T.vec(d); ok(T.swipeDir(v.x * 80, v.y * 80, 8) === d, '沿 ' + T.NAMES[d] + ' 的方向滑 → ' + d); if (d % 2 === 0) ok(T.swipeDir(v.x * 80, v.y * 80, 4) === d, '4 向也一樣：' + d); }
for (let d = 0; d < 8; d++) for (const off of [-20, 20]) { const a = (d * 45 + off) * Math.PI / 180; ok(T.swipeDir(80 * Math.sin(a), -80 * Math.cos(a), 8) === d, '8 向歪 ' + off + '°：' + d); }
for (let d = 0; d < 8; d += 2) for (const off4 of [-40, 40]) { const a = (d * 45 + off4) * Math.PI / 180; ok(T.swipeDir(80 * Math.sin(a), -80 * Math.cos(a), 4) === d, '4 向歪 ' + off4 + '°：' + d); }

// ── 九宮格：格子編號 0～8（由左到右、由上到下）；箭頭所指的那一格 ──
ok(T.CELL_OF_DIR.join() === '1,2,5,8,7,6,3,0', '箭頭所指的那一格：上＝上方中間(1)、右上＝右上角(2)、右＝右邊中間(5)、右下＝右下角(8)、下＝下方中間(7)、左下＝左下角(6)、左＝左邊中間(3)、左上＝左上角(0)');
for (let d = 0; d < 8; d++) {
  const c = T.CELL_OF_DIR[d], cx = c % 3 - 1, cy = Math.floor(c / 3) - 1, v = T.vec(d);
  ok(Math.sign(cx) === Math.sign(Math.round(v.x * 10) / 10) && Math.sign(cy) === Math.sign(Math.round(v.y * 10) / 10), '第 ' + c + ' 格在中心的 (' + cx + ',' + cy + ') 方向，跟箭頭 ' + T.NAMES[d] + ' 指的方向一致');
  const o = T.CELL_OF_DIR[T.opposite(d)]; ok(c + o === 8, '箭頭所指的那一格，跟反方向的那一格，對稱於中心（編號相加 8）：' + c + '＋' + o);
}
ok(T.cellFor(0, false, rnd) === 1 && T.cellFor(6, false, rnd) === 3, 'scatter 為假：就是它所指的那一格');
{ const seen = new Set(); for (let i = 0; i < 400; i++) { const c = T.cellFor(0, true, rnd); seen.add(c); ok(Number.isInteger(c) && c >= 0 && c <= 8, '格子編號在 0～8'); } ok(seen.size === 9, 'scatter 為真：9 格都會出現（包含正中間那一格）：' + seen.size); }
{ const c = T.cellCenter(0, 300, 330), e = T.cellCenter(8, 300, 330), m = T.cellCenter(4, 300, 330); ok(near(c.x, 50) && near(c.y, 55) && near(e.x, 250) && near(e.y, 275) && near(m.x, 150) && near(m.y, 165) && near(c.cw, 100) && near(c.ch, 110), 'cellCenter：每格中央（位置固定、不會偏移）'); }

// ── 整關：一個箭頭 ──
let total = 0, dist = [0, 0, 0, 0, 0, 0, 0, 0], diag = 0; const byLv = {}, blues = {}, cnt = {};
for (let i = 0; i < 6000; i++) {
  const lv = 1 + (i % 60), q = T.makeLevel(lv, rnd); total++;
  ok(q.dirs.length === 1 && q.req.length === 1, '第 ' + lv + ' 關：只有一個箭頭');
  ok(q.req[0] === (q.blue ? q.dirs[0] : T.opposite(q.dirs[0])) && q.req[0] === T.reqDir(q.dirs[0], q.blue), '要滑的方向：藍色箭頭＝箭頭的方向、紅色箭頭＝箭頭的反方向');
  ok(typeof q.blue === 'boolean', '有 blue 欄位（藍色／紅色箭頭）'); if (q.blue) blues[lv] = (blues[lv] || 0) + 1; cnt[lv] = (cnt[lv] || 0) + 1;
  ok(q.showMs === T.showMsFor(lv) && q.respMs === T.respMsFor(lv) && q.nDir === T.dirCountFor(lv), '速度、時間、方向數');
  ok(q.prepMs >= Math.min(...T.PREP_MS) && q.prepMs <= Math.max(...T.PREP_MS), '箭頭出現之前的等待 ' + q.prepMs + ' 毫秒在 ' + T.PREP_MS + ' 之內（隨機；PREP_MS 兩頭誰大誰小都行）');
  ok(Number.isInteger(q.cell) && q.cell >= 0 && q.cell <= 8 && q.matched === (q.cell === T.CELL_OF_DIR[q.dirs[0]]), '格子 ' + q.cell + '、matched 標記正確');
  if (q.nDir === 4) ok(q.dirs[0] % 2 === 0, '4 向的關卡只有上下左右'); else if (q.dirs[0] % 2 === 1) diag++;
  if (lv < T.SCATTER_FROM) ok(q.matched, '第 ' + lv + ' 關（簡單）：箭頭一定出現在它所指的那一格（朝上的在上方中間）');
  dist[q.dirs[0]]++;
  (byLv[lv] = byLv[lv] || { n: 0, matched: 0 }).n++; if (q.matched) byLv[lv].matched++;
}
console.log('方向分布 ' + dist.join(',') + '；有斜箭頭的 8 向關卡 ' + diag + '；所指那一格的比例：第 1 關 ' + (byLv[1].matched / byLv[1].n * 100).toFixed(0) + '%、第 ' + T.SCATTER_FROM + ' 關 ' + (byLv[T.SCATTER_FROM].matched / byLv[T.SCATTER_FROM].n * 100).toFixed(0) + '%、第 15 關 ' + (byLv[15].matched / byLv[15].n * 100).toFixed(0) + '%、第 30 關 ' + (byLv[30].matched / byLv[30].n * 100).toFixed(0) + '%');
ok([0, 2, 4, 6].every(d => dist[d] > total * 0.1) && [1, 3, 5, 7].every(d => dist[d] > total * 0.02), '各方向都有出現（共 ' + total + ' 個箭頭）');
ok(diag > 300, '8 向關卡確實出現斜箭頭：' + diag);
// 越後面，箭頭越常出現在「不是它所指的那一格」（9 格任選時，剛好是所指那格的機率只有 1/9）
ok(byLv[T.SCATTER_FROM].matched / byLv[T.SCATTER_FROM].n > byLv[T.RAMP_LEVELS].matched / byLv[T.RAMP_LEVELS].n + 0.3, '「所指的那一格」的比例越後面越低');
ok(byLv[T.RAMP_LEVELS].matched / byLv[T.RAMP_LEVELS].n < 0.2, '到頂的關卡幾乎都是任意一格（所指那一格只有約 1/9）：' + (byLv[T.RAMP_LEVELS].matched / byLv[T.RAMP_LEVELS].n * 100).toFixed(1) + '%');
// ── V1.55.0 玩家意見：藍色底色箭頭順著滑、紅色底色箭頭逆著滑；藍色箭頭的比例是 [第 1 關, 到頂] 的參數；滑完閃白色半透明箭頭 ──
ok(Array.isArray(T.BLUE_P) && T.BLUE_P.length === 2 && T.BLUE_P.every(x => x >= 0 && x <= 1), '藍色箭頭比例參數 BLUE_P 是 [第一關, 到頂]：' + T.BLUE_P);
ok(near(T.blueFor(1), T.BLUE_P[0], 1e-4) && near(T.blueFor(T.RAMP_LEVELS), T.BLUE_P[1], 1e-4) && near(T.blueFor(999), T.BLUE_P[1], 1e-4), '藍色比例端點：第 1 關 ' + T.blueFor(1) + '、到頂 ' + T.blueFor(T.RAMP_LEVELS));
{ const d = T.blueFor(2) - T.blueFor(1); for (let l = 1; l < T.RAMP_LEVELS; l++) ok(near(T.blueFor(l + 1) - T.blueFor(l), d, 2e-4), '藍色比例線性 ' + l); }
ok(T.reqDir(0, true) === 0 && T.reqDir(0, false) === 4 && T.reqDir(2, true) === 2 && T.reqDir(2, false) === 6 && T.reqDir(1, false) === 5 && T.reqDir(7, true) === 7, 'reqDir：藍色順著、紅色逆著');
for (const lv of [1, 10, T.RAMP_LEVELS]) { const n = cnt[lv] || 0, p = n ? (blues[lv] || 0) / n : 0; ok(n > 50 && Math.abs(p - T.blueFor(lv)) < 0.12, '第 ' + lv + ' 關藍色箭頭佔 ' + (100 * p).toFixed(0) + '%（參數 ' + (100 * T.blueFor(lv)).toFixed(0) + '%）'); }
{ const old = T.BLUE_P.slice(); const mk = (a, b) => { T.BLUE_P[0] = a; T.BLUE_P[1] = b; }; mk(0, 0); let anyBlue = false; for (let i = 0; i < 400; i++) if (T.makeLevel(1 + (i % 40), rnd).blue) anyBlue = true; ok(!anyBlue, 'BLUE_P 設 [0, 0]：全部紅色（跟以前的反著滑一樣）');
  mk(1, 1); let allBlue = true; for (let i = 0; i < 400; i++) { const q = T.makeLevel(1 + (i % 40), rnd); if (!q.blue || q.req[0] !== q.dirs[0]) allBlue = false; } ok(allBlue, 'BLUE_P 設 [1, 1]：全部藍色、都順著滑'); T.BLUE_P[0] = old[0]; T.BLUE_P[1] = old[1]; }
// 提示文字（依關卡）
{ const old = T.BLUE_P.slice(); T.BLUE_P[0] = 0.2; T.BLUE_P[1] = 0.5;
  ok(/藍色/.test(T.waitTip(1)) && /順著/.test(T.waitTip(1)) && /紅色/.test(T.waitTip(1)) && /逆著/.test(T.waitTip(1)), '有藍色箭頭的關卡：上方提示寫「藍色順著滑、紅色逆著滑」：' + T.waitTip(1));
  ok(/藍色/.test(T.liveTip(1, true)) && /順著/.test(T.liveTip(1, true)) && /紅色/.test(T.liveTip(1, false)) && /逆著/.test(T.liveTip(1, false)), '箭頭出現後：藍色寫順著、紅色寫逆著：' + T.liveTip(1, true) + '／' + T.liveTip(1, false));
  T.BLUE_P[0] = 0; T.BLUE_P[1] = 0.5; ok(/反方向/.test(T.waitTip(1)) && !/藍色/.test(T.waitTip(1)) && /藍色/.test(T.waitTip(10)), '這一關不會出現藍色（機率 0）：提示還是舊說法；後面的關卡才有顏色規則');
  T.BLUE_P[0] = old[0]; T.BLUE_P[1] = old[1]; }
// 程式裡的接線
{ const rd = p => require('fs').readFileSync(require('path').resolve(__dirname, p), 'utf8'), src = rd('../../js/reaction_swipecopy.js'), css = rd('../../css/games/reaction_swipecopy.css').split(/\s+/).join(' '), boot = rd('../../js/boot.js');
  ok(src.indexOf("phase = 'live'; t0 = performance.now()") > 0 && src.indexOf('if (d >= 0) judge(d, performance.now() - t0)') > 0, '箭頭一出現就開始計時，位移超過 MIN_SWIPE 就立刻判定（不用等手指放開）');
  ok(src.indexOf("api.timer(q.respMs, function () { if (phase === 'live') fail(-1, 0); })") > 0 && src.indexOf('api.after(q.showMs, function () { if (!keepPop && popEl') > 0, '箭頭亮 showMs 之後消失，但可以滑到 respMs 為止，超時就失敗');
  ok(!/noTimer/.test(src), '有倒數時間條（不是 noTimer）');
  ok(src.indexOf("zone.classList.add('swipecopy-zone--ok')") > 0 && src.indexOf("zone.classList.add('swipecopy-zone--bad')") > 0, '滑對九宮格變淺綠、滑錯或超時變粉紅');
  { let out = 0, off = 0; const W = 442, H = 340;
    for (let c = 0; c < 9; c++) { const b = T.signBox(c, W, H), cc = T.cellCenter(c, W, H);
      if (b.x - b.size / 2 < -1e-6 || b.y - b.size / 2 < -1e-6 || b.x + b.size / 2 > W + 1e-6 || b.y + b.size / 2 > H + 1e-6) out++;
      if (Math.abs(b.x - cc.x) > b.size / 2 || Math.abs(b.y - cc.y) > b.size / 2) off++; }
    ok(out === 0 && off === 0 && Math.abs(T.SIGN_FRAC - 0.92 * 1.66) < 1e-9 && T.signBox(4, W, H).size === Math.floor(H / 3 * T.SIGN_FRAC), '箭頭圓牌放大 166%，九格都不超出外框（超出 ' + out + '）'); }
  ok(src.indexOf("if (phase !== 'live' || done || api.over) { if (phase === 'wait')") > 0, '箭頭出現之前的滑動不算');
  ok(src.indexOf("(rt / 1000).toFixed(4) + ' 秒'") > 0, '過關後顯示反應時間（4 位小數的秒）');
  ok(src.indexOf('api.fail({ delay: FAIL_MS') > 0 && /swipecopy-cell--bad/.test(src) && /opposite/.test(src), '失敗：箭頭、該滑的方向、你滑的方向並排、紅色標記、停格 FAIL_MS（3 秒）');
  ok(css.indexOf('.swipecopy-gridline { position: absolute;') >= 0 && /\.swipecopy-sign__disc \{[^}]*var\(--swc-blue\)/.test(css) && /\.swipecopy-cell--bad \{[^}]*var\(--c-bad/.test(css), '九宮格線、藍色圓牌、紅色用 CSS 變數');
  const cssNc = rd('../../css/games/reaction_swipecopy.css').replace(/\/\*[\s\S]*?\*\//g, '').split(/\s+/).join(' '), theme = rd('../../css/theme.css').replace(/\/\*[\s\S]*?\*\//g, '').split(/\s+/).join(' ');
  ok(/\.swipecopy-sign--red \.swipecopy-sign__disc \{[^}]*var\(--swc-red\)/.test(cssNc) && /--swc-red: hsl\(/.test(theme), '紅色底色的箭頭用 CSS 變數 --swc-red');
  ok(!/sign--mine/.test(cssNc) && !/sign--mine/.test(src) && !/--c-orange/.test(cssNc.split('@keyframes')[0].replace(/[^{}]*\.swipecopy-sign--req[^}]*\}/, '')), '取消答對之後的橘色圓牌箭頭');
  ok(/\.swipecopy-bare__arrow \{[^}]*var\(--c-on-accent\)/.test(cssNc) && /bareArrow\(fl, d, FS\)/.test(src) && !/sign\(fl,/.test(src), '滑完閃一下的是白色箭頭（沒有圓底）');
  ok(T.FLASH_OPACITY > 0 && T.FLASH_OPACITY <= 1 && T.FLASH_FRAC > 0 && /opacity:' \+ FLASH_OPACITY/.test(src) && /Math\.floor\(zw \/ 3 \* FLASH_FRAC \* 68 \/ 62\)/.test(src) && /@keyframes swipecopy-fade \{ from \{[^}]*opacity: 0\.5/.test(cssNc), '閃的箭頭半透明（FLASH_OPACITY；原本 50%，使用者手調過）、箭頭長度是九宮格一格寬度的 FLASH_FRAC 倍');
  ok(/藍色底色的箭頭要順著箭頭方向滑/.test(G.rule) && /紅色底色的箭頭要逆著箭頭方向滑/.test(G.rule), '玩法說明提到藍色順著、紅色逆著');
  ok(boot.indexOf("'js/reaction_swipecopy.js'") > 0 && /逆著/.test(G.rule) && /九宮格/.test(G.rule) && /越快/.test(G.rule), 'boot.js 有載入、玩法說明提到九宮格、反方向、越快越好'); }
// ── V1.57.0 玩家意見：手指路徑用白色粗線畫出來、結尾加箭頭（起點指向終點）；失敗時畫面留 3 秒；整個遊戲畫面都能滑 ──
{ const P = (x, y) => ({ x, y }), HL = 36, HW = 21;
  ok(Array.isArray(T.TRAIL_HEAD) && T.TRAIL_HEAD.length === 2 && T.TRAIL_HEAD.every(x => x > 0), '結尾箭頭大小參數 TRAIL_HEAD 是 [長度, 半寬]：' + T.TRAIL_HEAD);
  ok(T.FAIL_MS >= 3000, '失敗之後遊戲畫面保留至少 3 秒（FAIL_MS ' + T.FAIL_MS + '）');
  ok(T.trailGeom([P(10, 10)], HL, HW).head === null && T.trailGeom([P(10, 10)], HL, HW).line.length === 1, '只有一個點（剛按下去）：沒有箭頭');
  ok(T.trailGeom([P(0, 0), P(10, 5)], HL, HW).head === null, '路徑短於 16 px：不畫箭頭');
  const gr = T.trailGeom([P(0, 0), P(50, 0), P(100, 0)], HL, HW);
  ok(gr.head && gr.head.length === 3 && near(gr.head[0].x, 100 + HL) && near(gr.head[0].y, 0), '箭頭的尖端在路徑終點再往前 ' + HL + '（平的那一端才在終點）');
  ok(near(gr.dx, 1) && near(gr.dy, 0), '往右滑：方向是 (1, 0)');
  ok(near(gr.head[1].x, 100) && near(gr.head[2].x, 100) && near(gr.head[1].y, -gr.head[2].y) && near(Math.abs(gr.head[1].y), HW), '箭頭底邊（平的那一端）就在路徑終點，左右對稱、半寬 ' + HW);
  ok(gr.line.length === 3 && near(gr.line[0].x, 0) && near(gr.line[1].x, 50) && near(gr.line[2].x, 100 + HL * 0.3), '路徑的線最後一點縮進箭頭裡（粗線的尾巴不會從箭頭尖端戳出來）');
  const gc = T.trailGeom([P(0, 0), P(100, 0), P(100, 100)], HL, HW);
  ok(near(gc.dx, Math.SQRT1_2) && near(gc.dy, Math.SQRT1_2) && near(gc.head[0].x, 100 + HL * Math.SQRT1_2) && near(gc.head[0].y, 100 + HL * Math.SQRT1_2), '箭頭方向是「起點指向終點」（先往右再往下的路徑，箭頭指向右下 45°），不是最後一小段的方向');
  const gs = T.trailGeom([P(0, 0), P(30, 0)], HL, HW), base = { x: (gs.head[1].x + gs.head[2].x) / 2, y: (gs.head[1].y + gs.head[2].y) / 2 };
  ok(Math.hypot(gs.head[0].x - base.x, gs.head[0].y - base.y) <= 30 * 0.7 + 1e-9 && Math.hypot(gs.head[0].x - base.x, gs.head[0].y - base.y) < HL && near(base.x, 30), '路徑不夠長（30 px）：箭頭按比例縮小（長度不超過路徑的 70%）');
  for (let d = 0; d < 8; d++) { const v = T.vec(d), g = T.trailGeom([P(200, 300), P(200 + v.x * 100, 300 + v.y * 100)], HL, HW);
    ok(near(g.dx, v.x, 1e-9) && near(g.dy, v.y, 1e-9) && T.swipeDir(g.dx * 100, g.dy * 100, 8) === d, '沿 ' + T.NAMES[d] + ' 滑：箭頭也指向 ' + T.NAMES[d]);
    const b = { x: (g.head[1].x + g.head[2].x) / 2, y: (g.head[1].y + g.head[2].y) / 2 }; ok(near((g.head[1].x - b.x) * v.x + (g.head[1].y - b.y) * v.y, 0, 1e-9), '箭頭底邊跟方向垂直：' + T.NAMES[d]); } }
{ const rd = p => require('fs').readFileSync(require('path').resolve(__dirname, p), 'utf8'), src = rd('../../js/reaction_swipecopy.js'), cssNc = rd('../../css/games/reaction_swipecopy.css').replace(/\/\*[\s\S]*?\*\//g, '').split(/\s+/).join(' ');
  ok(/root\.addEventListener\('pointerdown', onDown\)/.test(src) && /root\.addEventListener\('pointermove', onMove\)/.test(src) && /root\.addEventListener\('pointerup', onUp\)/.test(src) && !/zone\.addEventListener\('pointer/.test(src), '手指事件掛在整個遊戲畫面（root）上，不是只有九宮格');
  ok(/root\.removeEventListener\('pointerdown', onDown\)/.test(src) && /root\.__swipecopyOff\(\)/.test(src) && /api\.my\.onDispose\(detach\)/.test(src), '換關時把上一關掛在畫面上的監聽拿掉、離開遊戲時也拿掉');
  ok(/root\.classList\.add\('swipecopy-screen'\)/.test(src) && /root\.classList\.remove\('swipecopy-screen'\)/.test(src) && src.indexOf("root.classList.add('swipecopy-screen')") < src.indexOf('var W = stage.clientWidth'), '標題列空隙縮小的 class 有加（要在量遊戲區大小之前）、離開時有拿掉');
  ok(!/zone\.style\.display\s*=\s*'none'/.test(src), '失敗時不再把九宮格藏起來');
  ok(/api\.fail\(\{ delay: FAIL_MS/.test(src), '失敗之後等 FAIL_MS 才進結算');
  ok(/keepPop = true/.test(src) && /if \(!keepPop && popEl/.test(src) && /popEl\.className = 'swipecopy-pop swipecopy-pop--still'; zone\.appendChild\(popEl\)/.test(src), '失敗時箭頭留在它出現的那一格（已經消失的放回來、之後不再消失）');
  ok(src.indexOf('trail.push(p); drawTrail();') > 0 && src.indexOf('trail.push(p); drawTrail();') < src.indexOf('if (d >= 0) judge('), '先畫路徑、再判定（答錯時畫面上看得到你滑的路徑）');
  ok(/trailGeom\(trail, TRAIL_HEAD\[0\], TRAIL_HEAD\[1\]\)/.test(src) && /swipecopy-trail__line/.test(src) && /swipecopy-trail__head/.test(src), '路徑與結尾箭頭有畫出來');
  ok(/\.screen\.swipecopy-screen \{[^}]*--screen-gap: 2px[^}]*padding-bottom: 6px/.test(cssNc) && !/\.screen\.swipecopy-screen \.rx-head/.test(cssNc), '遊戲區跟其他東西的空隙縮小（--screen-gap 2px、下方 6px）；上方資訊區的間距與行高改成全部遊戲統一（V1.58.0），這裡不再自己調');
  ok(/\.swipecopy-cell \{[^}]*flex-direction: row/.test(cssNc) && /\.swipecopy-cell__item \{[^}]*flex-direction: column/.test(cssNc), '失敗的紅框是橫式（小格由左往右排，每格上字下圖）');
  ok(/\.swipecopy-trail__line \{[^}]*var\(--c-on-accent\)/.test(cssNc) && Number((/\.swipecopy-trail__line \{[^}]*stroke-width: (\d+)/.exec(cssNc) || [0, 0])[1]) >= 8 && /\.swipecopy-trail__head \{[^}]*var\(--c-on-accent\)/.test(cssNc), '路徑是白色粗線（stroke-width ≥ 8），結尾箭頭也是白色');
  { const z = n => Number((new RegExp('\\.' + n + ' \\{[^}]*z-index: (\\d+)').exec(cssNc) || [0, -1])[1]); ok(z('swipecopy-trail') >= 1 && z('swipecopy-strip') > z('swipecopy-trail') && z('swipecopy-info') > z('swipecopy-trail'), '手指路徑疊在九宮格上面、紅框與文字說明下面（說明不會被路徑擋住）'); }
  ok(/\.swipecopy-trail \{[^}]*pointer-events: none/.test(cssNc) && /\.swipecopy-pop--still \{[^}]*animation: none/.test(cssNc), '路徑圖層不擋觸控；放回來的箭頭不再播放出現動畫'); }
ok(T.rating(2) !== T.rating(4) && T.rating(4) !== T.rating(7) && T.rating(7) !== T.rating(12) && T.rating(12) !== T.rating(20), '評語分級');
console.log(bad ? 'FAILED ' + bad + '（seed ' + SEED + '）' : 'ALL PASS');
