// 「誤差型」成績的給分規則（V1.59.1，企劃書規範 B4）：越小越好、完全命中是 0 的遊戲，
// 成績一律用 Leaderboard.fakeTail 產生——小數第 3、4 位是亂數（各 1～9），榜上不會出現 0.0000。
//
// ★ 新增或修改遊戲時：只要成績是「越小越好、4 位小數」，這支測試就會要求二選一——
//     (a) 用 Leaderboard.fakeTail（並在進場時呼叫 Reaction.fixZeroBest(ID)）；
//     (b) 它是「用時」型（成績就是花了幾秒，不可能是 0），把代號加進下面的 TIME_GAMES 並寫理由。
const fs = require('fs');
const path = require('path');
const { game, rng, seedOf } = require('./load.js');
const root = path.resolve(__dirname, '../..');
const LB = global.Leaderboard;

let bad = 0, total = 0;
const ok = (c, m) => { total++; if (!c) { bad++; if (bad < 30) console.log('FAIL', m); } };
const SEED = seedOf(20261129), rnd = rng(SEED);
const digits = v => Math.round(v * 10000);

/* ═══ 1. fakeTail 本身 ═══ */
// 完全命中：不會是 0，落在 0.0011～0.0099，兩個尾數都不是 0
const zeros = new Set();
for (let i = 0; i < 5000; i++) {
  const v = LB.fakeTail(0, rnd), n = digits(v);
  ok(n >= 11 && n <= 99 && n % 10 !== 0 && Math.floor(n / 10) !== 0, '完全命中的成績 ' + v.toFixed(4));
  zeros.add(n);
}
ok(zeros.size === 81, '完全命中的尾數 81 種都抽得到（' + zeros.size + '）');
// 一般成績：整數與小數前兩位＝真值（無條件捨去），第 3、4 位是亂數
for (let i = 0; i < 20000; i++) {
  const real = rnd() * 120, v = LB.fakeTail(real, rnd), n = digits(v);
  ok(Math.floor(n / 100) === Math.floor(real * 100 + 1e-7), '前兩位小數不變：' + real + ' → ' + v);
  ok(n % 10 !== 0 && Math.floor(n / 10) % 10 !== 0, '第 3、4 位都不是 0：' + v.toFixed(4));
  ok(Number(v.toFixed(4)) === v, '沒有浮點誤差：' + v);
}
// 浮點誤差：剛好兩位小數的真值不能被捨掉一格
for (let k = 0; k <= 3000; k++) ok(Math.floor(digits(LB.fakeTail(k / 100, rnd)) / 100) === k, '兩位小數 ' + (k / 100));
// 真值本來就有第 3、4 位（例如 0.0123）也一樣換成亂數
ok(new Set([...Array(300)].map(() => LB.fakeTail(1.2345, rnd))).size > 40, '尾數一律是亂數，不照抄真值');
ok(LB.fakeTail(1.2, () => 0) === 1.2011 && LB.fakeTail(1.2, () => 0.999999) === 1.2099, '亂數兩端：1.2011、1.2099');
ok(LB.fakeTail(-0.5, () => 0) === -0.5011, '負數保留正負號');
ok(Number.isNaN(LB.fakeTail(NaN)), 'NaN 原樣回傳');
// 準的人還是贏：前兩位小數比較小，成績一定比較小
for (let i = 0; i < 3000; i++) { const a = rnd() * 5, b = a + 0.011 + rnd(); ok(LB.fakeTail(a, rnd) < LB.fakeTail(b, rnd), '名次順序 ' + a + ' < ' + b); }

/* ═══ 2. 稽核每一款「越小越好、4 位小數」的遊戲 ═══ */
// 用時型：成績是「花了幾秒」，完成一局一定要花時間，不會是 0.0000
const TIME_GAMES = {
  tissue: '抽光衛生紙的用時（排行榜下限 1.5 秒）',
  schulte: '數字方陣的完成時間（排行榜下限 3 秒）',
  sum100: '兩張成百的用時',
  timestable: '乘法表抓錯的用時'
};
const tailIds = [];
fs.readdirSync(path.join(root, 'js')).filter(f => /^reaction_.*\.js$/.test(f)).sort().forEach(f => {
  const src = fs.readFileSync(path.join(root, 'js', f), 'utf8').replace(/\r\n/g, '\n');
  const m = src.match(/var SCORE = \{[^}]*\}/);
  if (!m || !/better: 'min'/.test(m[0]) || !/decimals: 4/.test(m[0])) return;
  const id = f.replace(/^reaction_|\.js$/g, '');
  if (TIME_GAMES[id]) return;
  tailIds.push(id);
  ok(/Leaderboard\.fakeTail\(/.test(src), id + '：誤差型成績要用 Leaderboard.fakeTail（用時型請加進 TIME_GAMES 並寫理由）');
  ok(/Reaction\.fixZeroBest\(ID\)/.test(src), id + '：進場時要呼叫 Reaction.fixZeroBest(ID)');
  // fake4 在這些遊戲裡只能用在舊紀錄換算（migrateBest），不能拿來產生成績
  src.split('\n').forEach((line, i) => {
    if (/Leaderboard\.fake4\(/.test(line) && !/migrateBest/.test(line)) ok(false, id + ' 第 ' + (i + 1) + ' 行還在用 fake4：' + line.trim().slice(0, 90));
  });
  // 用 kit.single 的：交卷時要把產生好的成績傳進去，不然 kit.single 會改用 fake4（0 還是 0）
  if (/kit\.single\(/.test(src)) {
    const calls = src.split('api.finish(').length - 1, passed = (src.match(/api\.finish\([^;]*?\{\s*score: score/g) || []).length;
    ok(calls > 0 && calls === passed, id + '：每個 api.finish 都要帶 { score: score }（' + passed + '/' + calls + '）');
  }
  // 玩法說明不能再把「0.0000」寫成目標（已經不可能達成）
  const rule = src.match(/\n\s*rule: .*\n/);
  ok(!rule || rule[0].indexOf('0.0000') < 0, id + '：玩法說明還寫著 0.0000');
});
console.log('誤差型遊戲 ' + tailIds.length + ' 款：' + tailIds.join('、'));
ok(tailIds.length >= 12, '稽核到的誤差型遊戲至少 12 款（' + tailIds.length + '）');   // V1.63.0：「面積一樣大」改成關卡制，少一款
Object.keys(TIME_GAMES).forEach(id => ok(fs.existsSync(path.join(root, 'js/reaction_' + id + '.js')), 'TIME_GAMES 裡的 ' + id + ' 不存在'));

/* ═══ 3. 手機裡舊的 0.0000（Reaction.fixZeroBest） ═══ */
const mem = {};
global.UI.store = { get: (k, d) => (k in mem ? mem[k] : d), set: (k, v) => { mem[k] = v; } };
const R = global.Reaction, K = R.bestKey('pour');
R.fixZeroBest('pour'); ok(!(K in mem), '沒玩過：不寫任何東西');
mem[K] = 0; mem[K + '.sync'] = true;                     // V1.35 以後寫的紀錄都帶 .sync 記號，也要換得到
R.fixZeroBest('pour'); const once = mem[K];
ok(once >= 0.0011 && once <= 0.0099, '剛好 0 換成 0.00XY（帶 .sync 記號也要換）：' + once);
R.fixZeroBest('pour'); ok(mem[K] === once, '再呼叫一次不會再改');
mem[K] = 1.2345; R.fixZeroBest('pour'); ok(mem[K] === 1.2345, '一般紀錄不動');

/* ═══ 4. 色不異空：成績不超過排行榜範圍 ═══ */
const G = game('reaction_matchcolor.js');
ok(G.score.min <= 0.0011 && G.score.max >= LB.fakeTail(G.test.diffDe({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 }), rnd), '色不異空成績範圍');

/* ═══ 5. 清榜 SQL 的遊戲清單要涵蓋全部誤差型遊戲 ═══ */
// 這支 SQL 只需要清「V1.59.1 以前就上線」的 13 款；以後新做的遊戲從第一天就用 fakeTail，不用加進去
// （area 在 V1.63.0 改成關卡制、成績最少 1 關，留在清單裡不會改到任何東西）
const sql = fs.readFileSync(path.join(root, 'supabase/fix_zero_scores.sql'), 'utf8');
['speed', 'impossible', 'matchcolor', 'pendulum', 'pour', 'hangpic', 'mixcolor', 'area', 'halfvol', 'samelen', 'rightangle', 'stamp', 'handsmeet']
  .forEach(id => ok(sql.indexOf("('" + id + "')") >= 0, '清榜 SQL 少了 ' + id));

console.log(bad ? 'FAILED ' + bad + ' / ' + total + '（seed ' + SEED + '）' : 'ALL PASS ' + total);
process.exitCode = bad ? 1 : 0;
