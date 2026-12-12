// 誰被換掉了（原名骰子少一點，代號 dicechange）：emoji 圖案、方格數與被換掉的格數、換成「長得像的」的機率隨關卡增加、
// 隨機一格接一格出現的順序、版面、時間
const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_dicechange.js'); const T = G.test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; if (bad < 40) console.log('FAIL', m); } };
const SEED = seedOf(20261022); const rnd = rng(SEED);
const EP = Reaction.emojiPng;

// 方格數：第 1 關 2 格，每關 +1，最多 16
ok(T.cellsFor(1) === 2 && T.cellsFor(2) === 3 && T.cellsFor(15) === 16 && T.cellsFor(16) === 16 && T.cellsFor(60) === 16, '方格數 2 → 16');
for (let l = 2; l <= 15; l++) ok(T.cellsFor(l) === T.cellsFor(l - 1) + 1, '每關多一格 ' + l);
// 被換掉的格數：1 → 2 → 3 → 4，而且不超過方格數的一半
ok(T.changedFor(1) === 1 && T.changedFor(5) === 1 && T.changedFor(6) === 2 && T.changedFor(12) === 2 && T.changedFor(13) === 3 && T.changedFor(24) === 3 && T.changedFor(25) === 4, '被換格數');
for (let l = 1; l <= 60; l++) ok(T.changedFor(l) >= 1 && T.changedFor(l) <= Math.floor(T.cellsFor(l) / 2), '不超過一半 ' + l);
// 時間：記憶顯示隨關卡縮短（同格數下）、作答時間依格數，全部合理
ok(T.COVER_MS === 3000, '消失 3 秒');
ok(T.SHRINK_MS > 0 && T.SHRINK_MS < T.COVER_MS / 2 && T.GROW_MS > 0, '縮小、放大的動畫時間');
for (let l = 1; l <= 60; l++) { ok(T.showMs(l) >= 2000 && T.showMs(l) <= 9000, '記憶時間範圍 ' + l + '：' + T.showMs(l)); ok(T.ansMs(l) >= 5000, '作答時間 ' + l + '：' + T.ansMs(l)); }
for (let l = 16; l <= 59; l++) ok(T.showMs(l + 1) <= T.showMs(l), '格數到頂後，記憶時間單調縮短 ' + l);
ok(T.showMs(16) > T.showMs(30) && T.showMs(30) === T.showMs(60), '倍率 30 關到頂');
// 版面：欄數、格子大小、每格都在區域內且互不重疊
ok(T.colsFor(2) === 2 && T.colsFor(3) === 3 && T.colsFor(4) === 2 && T.colsFor(5) === 3 && T.colsFor(9) === 3 && T.colsFor(10) === 4 && T.colsFor(16) === 4, '欄數');
for (let n = 2; n <= 16; n++) {
  const L = T.layout(n, 472, 520);
  ok(L.pos.length === n && L.cell >= 80 && L.cell <= 150, 'cell 大小 n=' + n + '：' + L.cell);
  L.pos.forEach((p, a) => {
    ok(p.x >= 0 && p.x + L.cell <= 472 && p.y >= 0 && p.y + L.cell <= 520, '在區域內 n=' + n);
    for (let b = a + 1; b < n; b++) { const q = L.pos[b]; ok(Math.abs(p.x - q.x) >= L.cell || Math.abs(p.y - q.y) >= L.cell, '不重疊 n=' + n); }
  });
}

// ── emoji 圖案庫 ──
{ const flat = T.FAMILIES.reduce((a, f) => a.concat(f), []);
  ok(T.FAMILIES.length >= 16 && T.FAMILIES.every(f => f.length >= 3), '每一組至少 3 個長得像的圖案：' + T.FAMILIES.map(f => f.length).join(','));
  ok(new Set(flat).size === flat.length && T.POOL.length === flat.length, '不同組、同一組裡都不重複（共 ' + flat.length + ' 個）');
  ok(T.POOL.length >= T.CELLS_MAX + 4 + 20, '圖案夠多：盤面最多 16 格＋換上去最多 4 個還有餘裕');
  flat.forEach(ch => ok(EP.has(ch), 'emoji ' + ch + ' 在圖集裡（貼 PNG；沒有就要重跑 make_emoji_png）'));
  ok(flat.every(ch => T.FAMILIES[T.FAMILY_OF[ch]].indexOf(ch) >= 0), 'FAMILY_OF 對得上'); }

// ── 整關：被換掉的是不同的圖案、其餘不變、位置不變、盤面圖案不重複、換上去的不跟盤面重複 ──
for (let i = 0; i < 6000; i++) {
  const lv = 1 + (i % 60), q = T.makeLevel(lv, rnd);
  ok(q.n === T.cellsFor(lv) && q.before.length === q.n && q.after.length === q.n, '格數');
  ok(q.changed.length === T.changedFor(lv) && new Set(q.changed).size === q.changed.length && q.similar.length === q.changed.length, '被換格數');
  ok(new Set(q.before).size === q.n, '盤面上的圖案都不一樣');
  ok(q.before.every(ch => T.POOL.indexOf(ch) >= 0), '圖案都來自圖案庫');
  q.before.forEach((v, k) => { if (q.changed.includes(k)) ok(q.after[k] !== v && T.POOL.indexOf(q.after[k]) >= 0, '被換的是另一個圖案'); else ok(q.after[k] === v, '沒被換的不變'); });
  ok(q.changed.every((c, k) => k === 0 || c > q.changed[k - 1]), '由小到大');
  ok(q.changed.every(c => q.before.indexOf(q.after[c]) < 0), '換上去的圖案，原本盤面上沒有（不會變成兩個一樣的）');
  ok(new Set(q.changed.map(c => q.after[c])).size === q.changed.length, '兩格不會被換成同一個圖案');
  q.changed.forEach((c, k) => ok(q.similar[k] === (T.FAMILY_OF[q.after[c]] === T.FAMILY_OF[q.before[c]]), 'similar 標記跟實際的組別一致'));
}
// 換成「長得像的」的機率：第 1 關 0、到頂 1、中間線性增加
ok(T.SIMILAR[0] === 0 && T.SIMILAR[1] === 1 && T.similarP(1) === 0 && T.similarP(T.RAMP_LEVELS) === 1 && T.similarP(60) === 1, '長得像的機率：0 → 1');
for (let l = 2; l <= 60; l++) ok(T.similarP(l) >= T.similarP(l - 1), '長得像的機率單調 ' + l);
{ const rate = (lv, N) => { let s = 0, t = 0; for (let i = 0; i < N; i++) { const q = T.makeLevel(lv, rnd); q.similar.forEach(x => { t++; if (x) s++; }); } return s / t; };
  const r1 = rate(1, 600), rMid = rate(15, 3000), rTop = rate(30, 600);
  ok(r1 === 0, '第 1 關一律換成完全不同的東西：' + r1);
  ok(rTop > 0.97, '到頂關卡幾乎都換成長得像的（只有同組都用完時才退而求其次）：' + rTop);
  ok(Math.abs(rMid - T.similarP(15)) < 0.06, '中間關卡的比例跟機率相符：' + rMid.toFixed(3) + ' vs ' + T.similarP(15).toFixed(3)); }
// replacement 直接測：similar 時盡量同組、不同時一定別組；都不能跟 used 重複
for (let i = 0; i < 2000; i++) {
  const b = T.POOL[Math.floor(rnd() * T.POOL.length)], used = T.POOL.filter(() => rnd() < 0.3).concat([b]);
  const s = T.replacement(b, used, true, rnd), d = T.replacement(b, used, false, rnd);
  ok(used.indexOf(s) < 0 && used.indexOf(d) < 0 && s !== b && d !== b, '換上去的不在 used 裡');
  ok(T.FAMILY_OF[d] !== T.FAMILY_OF[b], '「完全不同」一定是別組：' + b + '→' + d);
  const sameLeft = T.FAMILIES[T.FAMILY_OF[b]].some(c => used.indexOf(c) < 0);
  if (sameLeft) ok(T.FAMILY_OF[s] === T.FAMILY_OF[b], '同組還有沒用過的，就從同組挑：' + b + '→' + s);
}

// ── 方格重新出現的順序：隨機的排列，不是從左上角依序 ──
{ const firsts = {}, sorted = { n: 0 }; let total = 0;
  for (let n = 2; n <= 16; n++) for (let i = 0; i < 200; i++) {
    const p = T.appearPlan(n, rnd);
    ok(p.order.length === n && new Set(p.order).size === n && p.order.every(k => k >= 0 && k < n), '順序是 0～n-1 的排列 n=' + n);
    ok(p.gap > 0 && p.gap <= T.APPEAR_GAP_MAX && (n - 1) * p.gap + T.GROW_MS <= T.APPEAR_TOTAL_MS + T.GROW_MS, '出現的節奏 n=' + n + '：gap ' + p.gap);
    if (n >= 5) { total++; if (p.order.every((k, j) => k === j)) sorted.n++; }
    if (n === 8) firsts[p.order[0]] = (firsts[p.order[0]] || 0) + 1;
  }
  ok(sorted.n === 0 || sorted.n / total < 0.005, '幾乎不會剛好是左上角依序：' + sorted.n + '／' + total);
  ok(Object.keys(firsts).length === 8, '第一個出現的位置每一格都有可能（n=8）：' + JSON.stringify(firsts));
  ok(T.appearPlan(16, rnd).gap * 16 <= T.APPEAR_TOTAL_MS + 16, '格數多的時候間隔縮短，總時間不會拖太長'); }

ok(T.rating(2) !== T.rating(5) && T.rating(5) !== T.rating(10) && T.rating(10) !== T.rating(20) && T.rating(20) !== T.rating(30), '評語分級');

// ── 玩法說明與程式接線 ──
{ const fs = require('fs'), path = require('path');
  const src = fs.readFileSync(path.resolve(__dirname, '../../js/reaction_dicechange.js'), 'utf8');
  const css = fs.readFileSync(path.resolve(__dirname, '../../css/games/reaction_dicechange.css'), 'utf8').split(/\s+/).join(' ');
  ok(G.name === '誰被換掉了' && G.name.length <= 5, '遊戲名稱（≤5 字）：' + G.name);
  ok(/縮小消失/.test(G.rule) && /隨機/.test(G.rule) && /圖案/.test(G.rule) && !/骰子|點數/.test(G.rule), '玩法說明改成圖案、沒有骰子');
  ok(src.indexOf('請回憶剛剛方格圖案') > 0, '縮小消失時中央出現「請回憶剛剛方格圖案」');
  ok(src.indexOf('emojiPng.whenReady') > 0 && src.indexOf('appearPlan(q.n, api.rand)') > 0 && src.indexOf('dicechange-cell--gone') > 0, '圖集載好才開始、隨機順序出現、縮小消失');
  ok(css.indexOf('transform-origin: 50% 100%') > 0 && css.indexOf('.dicechange-cell--gone { transform: scale(0)') > 0, '以下緣為原點縮小到 0');
  ok(css.indexOf('.dicechange-cell--wrong { border: 6px dashed var(--c-bad)') > 0, '點錯的方格：紅色虛線外框');
  ok(!/dieSvg|dicechange-pip|dicechange-face/.test(src + css), '骰子的畫法都拿掉了');
  // 結算說明文字不放 emoji 字元（每個平台畫出來不一樣）：lines 裡只有「第 N 格」
  const failLines = src.slice(src.indexOf('api.fail({'), src.indexOf('api.fail({') + 600);
  ok(!/[\u{1F300}-\u{1FAFF}]/u.test(failLines), '結算說明沒有 emoji 字元'); }
console.log(bad ? 'FAILED ' + bad + '（seed ' + SEED + '）' : 'ALL PASS');
