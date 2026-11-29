// 七彩陷阱：點擊的時間限制（換方塊的間隔）。V1.34 玩家意見：請延長點擊的時間限制
const { game } = require('./load.js');
const G = game('reaction_rainbow.js'); const T = G.test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
// 延長：起始 ≥ 1200 毫秒、最短 ≥ 400 毫秒（舊版 800／200）
ok(T.START_INTERVAL_MS >= 1200 && T.MIN_INTERVAL_MS >= 400, '點擊時間：起始 ' + T.START_INTERVAL_MS + ' ms（舊 800）、最短 ' + T.MIN_INTERVAL_MS + ' ms（舊 200）');
ok(T.intervalAt(0) === T.START_INTERVAL_MS && T.intervalAt(100000) === T.MIN_INTERVAL_MS, '間隔：從起始值開始、縮到最短就維持');
for (let s = 1; s < 400; s++) ok(T.intervalAt(s) <= T.intervalAt(s - 1) && T.intervalAt(s) >= T.MIN_INTERVAL_MS, '間隔只會慢慢縮短、不會低於最短：第 ' + s + ' 個方塊 ' + T.intervalAt(s));
// 同一個進度，比舊版（800 起、200 最短、每個縮 5ms）多給的時間
const old = s => Math.max(200, 800 - s * 5);
for (const s of [0, 20, 60, 120, 200]) ok(T.intervalAt(s) > old(s), '第 ' + s + ' 個方塊：新 ' + T.intervalAt(s) + ' ms > 舊 ' + old(s) + ' ms');
// 縮短得很平順：相鄰兩個方塊的間隔只差 INTERVAL_STEP_MS
for (let s = 1; s < 300; s++) ok(T.intervalAt(s - 1) - T.intervalAt(s) <= T.INTERVAL_STEP_MS + 1e-9, '縮短幅度');
console.log('點擊的時間限制：第 0 個 ' + T.intervalAt(0) + ' ms → 第 100 個 ' + T.intervalAt(100) + ' ms → 第 160 個 ' + T.intervalAt(160) + ' ms → 最短 ' + T.MIN_INTERVAL_MS + ' ms');
// V1.59 玩家意見：藍色改水藍色（跟紫色分得開）、新增「正確底色寫上錯誤的干擾字」、字縮成原來的 80%
{
  const rnd = require('./load.js').rng(20261129);
  const hue = c => +/hsla\((\d+)/.exec(c.css)[1];
  const by = id => T.COLORS.filter(c => c.id === id)[0];
  ok(hue(by('blue')) >= 185 && hue(by('blue')) <= 205 && Math.abs(hue(by('blue')) - hue(by('purple'))) >= 70, '藍色是水藍色，跟紫色的色相差 ' + Math.abs(hue(by('blue')) - hue(by('purple'))));
  ok(Math.abs(hue(by('blue')) - hue(by('green'))) >= 50, '水藍色跟綠色也分得開');
  ok(Math.abs(T.LETTER_FRAC - 0.8 * 0.8) < 1e-9, '干擾字縮成原來的 80%：' + T.LETTER_FRAC);
  for (const n of [1, 2, 3, 5]) {
    const targets = T.COLORS.slice(0, n);
    let tg = 0, tgText = 0, non = 0, nonText = 0, wrong = 0;
    for (let i = 0; i < 40000; i++) {
      const t = T.decideTile(targets, rnd);
      if (t.isTarget !== (targets.indexOf(t.color) >= 0)) wrong++;
      if (t.isTarget) { tg++; if (t.letter) { tgText++; if (t.letter.text === t.color.name) wrong++; } }
      else { non++; if (t.letter) { nonText++; if (!targets.some(c => c.name === t.letter.text)) wrong++; } }
      if (t.letter && t.letter.ink === t.color.css) wrong++;
    }
    ok(wrong === 0, n + ' 種目標：目標方塊的字一定不是自己的底色名、干擾方塊的字一定是目標色名、字不會跟底色同色（錯 ' + wrong + '）');
    ok(Math.abs(tgText / tg - T.TARGET_TEXT_PROB) < 0.02 && Math.abs(nonText / non - T.DECOY_PROB) < 0.02 && Math.abs(tg / 40000 - T.TARGET_PROB) < 0.02, n + ' 種目標：目標帶字比例 ' + (tgText / tg).toFixed(3) + '、干擾帶字 ' + (nonText / non).toFixed(3) + '、目標比例 ' + (tg / 40000).toFixed(3));
  }
  // 使用者舉的例子：第一階段（只要點紅色）可能出現「紅底寫綠」；也可能出現「藍底紅字『紅』」
  const red = by('red'); let redGreen = 0, blueRed = 0;
  for (let i = 0; i < 40000; i++) { const t = T.decideTile([red], rnd); if (t.letter && t.color === red && t.letter.text === '綠') redGreen++; if (t.letter && t.color === by('blue') && t.letter.text === '紅') blueRed++; }
  ok(redGreen > 0 && blueRed > 0, '紅底寫「綠」（要點）與藍底寫「紅」（不能點）都會出現：' + redGreen + '／' + blueRed);
  ok(/底色/.test(G.rule) && /干擾/.test(G.rule), '玩法說明寫了只看底色');
}
console.log(bad ? 'FAILED ' + bad : 'ALL PASS');
