// 數線落點：容許誤差線性縮小、題目數字與寫法一致、離 0／1／起點夠遠
const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_numline.js'); const T = G.test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; if (bad < 30) console.log('FAIL', m); } };
const SEED = seedOf(20261010), rnd = rng(SEED);
ok(Math.abs(T.tolAt(1) - T.TOL[0]) < 1e-12 && Math.abs(T.tolAt(T.RAMP_LEVELS) - T.TOL[1]) < 1e-12 && T.TOL[1] >= 0.02, '容許誤差 ' + T.TOL + '（V1.71：最小不低於 2%，不考手抖）');
for (let l = 6; l < 90; l++) ok(T.tolAt(l) <= T.tolAt(l - 5) + 1e-12 && T.tolAt(l) >= T.TOL[1] - 1e-12, '每 5 關比，容許誤差只會變小 ' + l);
ok(T.tolAt(11) > T.tolAt(10) && T.tolAt(16) > T.tolAt(15) && T.tolAt(21) > T.tolAt(20), '喘息關（第 11、16、21 關）的容許誤差比前一關寬');
// 數線的刻度：整齊的數大約 20 格、零碎的數大約 100 格
ok(T.stepOf(20, false) === 1 && T.stepOf(100, false) === 5 && T.stepOf(5, false) === 0.1 && T.stepOf(10, false) === 0.5 && T.stepOf(1000, false) === 50 && T.stepOf(100, true) === 1 && T.stepOf(1000, true) === 10 && T.stepOf(60, true) === 1 && T.stepOf(10, true) === 0.1, 'stepOf');
ok(T.numText(-4) === '−4' && T.numText(3.70000001) === '3.7' && T.numText(140) === '140', '數字顯示');
ok(T.gcd(12, 8) === 4 && T.gcd(7, 13) === 1, 'gcd');
// 判定邊界
ok(T.judge(0.5, 0.45, 0.05).ok && !T.judge(0.5, 0.449, 0.05).ok && T.judge(0.4, 0.45, 0.05).ok && !T.judge(0.3999, 0.45, 0.05).ok, '剛好在容許邊界算過，超過一點就不過');
ok(Math.abs(T.judge(0.3, 0.45, 0.05).err - 0.15) < 1e-12, '誤差值');
// 出題
const forms = { decimal: 0, fraction: 0, percent: 0, number: 0 }, lineSeen = {}; let flips = 0; const tails = { early: new Set(), late: new Set() };
for (let lv = 1; lv <= 30; lv++) for (let k = 0; k < 300; k++) {
  const q = T.makeQuestion(lv, rnd); forms[q.form]++;
  ok(q.v >= T.V_MIN - 1e-12 && q.v <= T.V_MAX + 1e-12, '數字離 0 與 1 夠遠 ' + q.text + ' lv' + lv);
  ok(Math.abs(q.v - T.START) >= T.START_GAP - 1e-12, '離起點夠遠 ' + q.text);
  ok(Math.abs(q.tol - T.tolAt(lv)) < 1e-12, 'tol 與關卡一致');
  if (q.form === 'decimal') ok(/^0\.\d\d$/.test(q.text) && Math.abs(parseFloat(q.text) - q.value) < 1e-9, '小數寫法 ' + q.text + ' value=' + q.value);
  if (q.form === 'percent') ok(/^\d+%$/.test(q.text) && Math.abs(parseInt(q.text, 10) / 100 - q.value) < 1e-9, '百分比寫法 ' + q.text);
  if (q.form === 'fraction') { const m = /^(\d+)\/(\d+)$/.exec(q.text); ok(m && T.gcd(+m[1], +m[2]) === 1 && +m[1] < +m[2] && Math.abs(+m[1] / +m[2] - q.value) < 1e-12, '分數寫法已約分 ' + q.text); }
  // 位置、兩端、數值三者對得上（左右顛倒也一樣）
  ok(Math.abs(q.left + q.v * (q.right - q.left) - q.value) < 1e-9 && Math.abs(q.span - Math.abs(q.right - q.left)) < 1e-9, '位置跟數值對得上：' + q.text + ' 在 ' + q.left + '～' + q.right + ' 的 ' + q.v);
  ok(q.flip === (q.left > q.right) && (!q.flip || lv >= T.FLIP_FROM), '第 ' + T.FLIP_FROM + ' 關起才有左右顛倒');
  if (q.flip) flips++;
  if (q.form === 'number') { const lo = Math.min(q.left, q.right), hi = Math.max(q.left, q.right), g = T.LINES.find(x => x.ends.some(e => e[0] === lo && e[1] === hi)); lineSeen[lo + '~' + hi] = 1; ok(g && lv >= g.from && q.text === T.numText(q.value), '第 ' + lv + ' 關的數線 ' + lo + '～' + hi + ' 已經開放'); }
  else ok(Math.min(q.left, q.right) === 0 && Math.max(q.left, q.right) === 1, '小數、分數、百分比用 0～1 的數線');
  if (lv === 1) ok(Math.abs(q.v - 0.25) < 1e-9 || Math.abs(q.v - 0.75) < 1e-9, '第 1 關一定是四分之一或四分之三：' + q.text);
  if (lv < T.LINES[0].from) ok(q.form !== 'number', '前 5 關都是 0～1');
  if (lv >= T.OFF_MARK_FROM) ok(Math.abs(q.v - 0.25) >= T.OFF_MARK - 1e-9 && Math.abs(q.v - 0.75) >= T.OFF_MARK - 1e-9, '高段避開四分之一、四分之三：' + q.text);
  if (lv <= 3) { if (q.form !== 'fraction') ok(Math.round(q.v * 100) % 5 === 0, '前幾關的小數／百分比是 5 的倍數 ' + q.text); else tails.early.add(q.text.split('/')[1]); }
  if (lv >= 12 && q.form === 'fraction') tails.late.add(q.text.split('/')[1]);
}
ok(forms.decimal > 800 && forms.fraction > 800 && forms.percent > 800 && forms.number > 3000, '四種寫法都常出現：' + JSON.stringify(forms));
ok(Object.keys(lineSeen).length === T.LINES.reduce((a, g) => a + g.ends.length, 0) && flips > 200, '每一種數線都會出現：' + Object.keys(lineSeen).length + ' 種；左右顛倒 ' + flips + ' 題');
ok(Array.from(tails.early).every(d => [2, 3, 4, 5, 6, 8, 10].includes(+d)) && tails.late.size >= 10, '前幾關的分母比較整齊，後面分母變多：early ' + Array.from(tails.early).join(',') + ' late ' + Array.from(tails.late).length + ' 種');
// 玩家意見（V1.57.2.0）：圓點下方的短直線改成倒三角形，尖端碰到數線
{ const rd = p => require('fs').readFileSync(require('path').resolve(__dirname, p), 'utf8'), src = rd('../../js/reaction_numline.js').replace(/\/\*[\s\S]*?\*\//g, ''), css = rd('../../css/games/reaction_numline.css').replace(/\/\*[\s\S]*?\*\//g, '').split(/\s+/).join(' ');
  ok(/kit\.svg\('polygon', \{ points: [^}]*'class': 'numline-tri' \}, svg\)/.test(src) && !/numline-stem/.test(src) && !/numline-stem/.test(css), '圓點下方改成倒三角形（polygon），舊的短直線（numline-stem）拿掉了');
  ok(/stem\.setAttribute\('points', \(x - TRI_HALF\) \+ ',' \+ TRI_BASE \+ ' ' \+ \(x \+ TRI_HALF\) \+ ',' \+ TRI_BASE \+ ' ' \+ x \+ ',' \+ LY\)/.test(src), '三角形三個點：左上、右上、尖端（x, LY）——尖端正好在數線的高度，水平位置跟圓點一樣');
  ok(/var TRI_HALF = 14, TRI_BASE = LY - 56;/.test(src) && 14 <= Math.sqrt(20 * 20 - 14 * 14) + 1, '底邊的兩個角（半寬 14、在圓點底部上方 6px）還在圓點（半徑 20）裡面，被圓點蓋住');
  ok(src.indexOf("kit.svg('polygon'") < src.indexOf("kit.svg('circle', { cx: 0, cy: LY - 70"), '先畫三角形、後畫圓點（圓點蓋在三角形上面）');
  ok(/\.numline-tri \{[^}]*fill: var\(--c-orange\)[^}]*stroke: var\(--c-ink\)[^}]*stroke-linejoin: round/.test(css), '三角形：橘色填滿、細外框、圓角接頭（顏色用 CSS 變數）');
  // 用幾何算一次：尖端（x, LY）、底邊在 LY − 56：高度 56，圓點底部 LY − 50，所以三角形露出圓點的部分是 50px
  const LY = 300, x = 123.4, pts = [[x - 14, LY - 56], [x + 14, LY - 56], [x, LY]]; ok(pts[2][1] === LY && pts[2][0] === x && Math.abs(pts[0][1] - pts[1][1]) < 1e-9, '三角形尖端在數線上、底邊水平'); }
console.log(bad ? 'FAILED ' + bad + '（seed ' + SEED + '）' : 'ALL PASS');
