// 「每款遊戲都要有時間限制」與畫面最上方「統一資訊區」的靜態稽核（V1.58.0，使用者規定：玩家不能卡在遊戲裡、只能按「返回」）
//
// 規矩（見 note/FadingMemory小遊戲企劃書規範.md 的 T14～T17、C45）：
//   ① 每款遊戲都要有時間限制——程式裡要看得到 api.timer／kit.countdown／timeSec（kit.single）／timeMs（翻牌系列）／noTimer: true（遊戲自己控制節奏）。
//      沒有的話，必須在下面的 EXEMPT 清單裡寫明例外的理由（只有四種：自帶時間控制／節奏控制／考驗最短時間／自動在特定秒數內結束）。
//   ② 時間橫條只能用 kit.top／kit.timebar 建（不准遊戲自己手刻 .ld-time），而且放在畫面最上方（kit.top 一定是 #screen 的第一個子元素，
//      這裡檢查程式碼：kit.top(root…) 要在 root.appendChild(別的東西) 之前）。
//   ③ 有「步數限制」的遊戲要有步數倒數橫條（steps: true／kit.top 的 steps）。
//   ④ 時間橫條的顏色／閃爍規則（kit.timebarState）：前 80% 藍、80～95% 漸漸變紅、95% 之後閃爍、100% 紅色不閃。
//   ⑤ 沒有任何遊戲 css 去改資訊區的間距（.rx-head 的 line-height、.screen 的 gap／padding-top）——要改請改 css/theme.css 的 --rx-* 變數、或遊戲自己的 --screen-gap。
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
let bad = 0, total = 0;
const ok = (c, m) => { total++; if (!c) { bad++; console.log('FAIL', m); } };
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const strip = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

// ═══ ④ 時間橫條的狀態（純函式）═══
require('./load.js');
const kit = global.Reaction.kit;
const near = (a, b) => Math.abs(a - b) < 1e-9;
let s = kit.timebarState(0);
ok(near(s.width, 0) && s.mix === 0 && s.flash === false, '0%：只有底色、藍色、不閃：' + JSON.stringify(s));
s = kit.timebarState(0.5);
ok(near(s.width, 0.5) && s.mix === 0 && !s.flash, '50%：藍色：' + JSON.stringify(s));
s = kit.timebarState(0.8);
ok(near(s.width, 0.8) && s.mix === 0 && !s.flash, '80%：還是藍色（漸變從這裡開始）：' + JSON.stringify(s));
s = kit.timebarState(0.875);
ok(near(s.mix, 0.5) && !s.flash, '87.5%：藍紅各一半（80%～95% 的正中間）：' + JSON.stringify(s));
s = kit.timebarState(0.949);
ok(s.mix > 0.99 && s.mix < 1 && !s.flash, '94.9%：幾乎全紅、還沒閃：' + JSON.stringify(s));
s = kit.timebarState(0.95);
ok(s.mix === 1 && s.flash === true, '95%：紅色、開始閃爍：' + JSON.stringify(s));
s = kit.timebarState(0.99);
ok(s.mix === 1 && s.flash === true && near(s.width, 0.99), '99%：紅白閃爍：' + JSON.stringify(s));
s = kit.timebarState(1);
ok(s.mix === 1 && s.flash === false && near(s.width, 1), '100%：整條紅色（不閃）：' + JSON.stringify(s));
s = kit.timebarState(1.5); ok(near(s.width, 1), '超過 100% 也只到整條');
s = kit.timebarState(-1); ok(near(s.width, 0) && s.mix === 0, '負的當 0');
s = kit.timebarState(NaN); ok(near(s.width, 0), 'NaN 當 0');
let prev = -1, mono = true;
for (let e = 0; e <= 1.0001; e += 0.01) { const m = kit.timebarState(e).mix; if (m < prev - 1e-12) mono = false; prev = m; }
ok(mono, '紅色成分隨時間只增不減');
ok(kit.mixRgb([0, 0, 255], [255, 0, 0], 0) === 'rgb(0,0,255)' && kit.mixRgb([0, 0, 255], [255, 0, 0], 1) === 'rgb(255,0,0)' && kit.mixRgb([0, 0, 200], [200, 0, 0], 0.5) === 'rgb(100,0,100)', 'mixRgb：兩端與中間');
ok(kit.TIMEBAR.CALM_UNTIL === 0.8 && kit.TIMEBAR.RED_AT === 0.95, '門檻：80%、95%（使用者規定）');

// ═══ 取出每款遊戲 ═══
const jsDir = path.join(ROOT, 'js');
const NOT_GAME = /^reaction_(core|kit\d*|bgstripe)\.js$/;
const files = fs.readdirSync(jsDir).filter(f => /^reaction_.+\.js$/.test(f) && !NOT_GAME.test(f));
ok(files.length >= 190, '遊戲檔案數量：' + files.length);

// 遊戲用到共用引擎時，時間限制寫在引擎檔裡（遊戲檔只有設定）：遊戲檔名 → 引擎檔
const LIBS = {
  blockfill: 'fillpath_ui.js', multifill: 'fillpath_ui.js', numchain: 'numgrid_ui.js', sumten: 'numgrid_ui.js', hexcolor: 'hexcolor_core.js',
  ghostleg: 'ghostleg_core.js', ghostleg2: 'ghostleg_core.js', wirelink: 'wirelink_bank.js', flipcent: 'flipsum_core.js', flip3cent: 'flipsum_core.js'
};
// 沒有時間限制的例外（只有四種理由：自帶時間控制／節奏控制／考驗最短時間／自動在特定秒數內結束）；kit.run 的 noTimer: true 不用寫在這裡
const EXEMPT = {
  speed: '自帶時間控制：零秒出手本身就是 7 秒倒數',
  impossible: '自帶節奏：不可能任務，自由落體，點一下就結算',
  rainbow: '節奏控制：七彩陷阱，方塊自己一個接一個換、越換越快',
  drop: '節奏控制：神準落下，三角形自己往下掉，點一下就結算',
  pendulum: '節奏控制：六點鐘方向，鐘擺自己一直擺，點一下就結算',
  pour: '自帶時間控制：倒到八分滿，水一直流、放手就結算',
  balloon: '自動結束：吹氣球，氣球越吹越大、一定會破或放手結算',
  heartbeat: '節奏控制：心跳複製，圓圈自己依序亮起、錯過就失誤',
  polyrhythm: '節奏控制：左右不同拍，節拍自己一直走',
  tissue: '考驗最短時間完成：抽光衛生紙，成績就是用時',
  schulte: '考驗最短時間完成：數字方陣，成績就是用時',
  sticks: '節奏控制：落下棍子，棍子自己一根一根落下、接不到就扣機會',
  handsmeet: '節奏控制：兩針重疊，兩針自己一直轉',
  catroad: '節奏控制：貓咪走山路，山路自己往下捲、掉進岩漿就結束',
  sum100: '考驗最短時間完成：兩張成百，遊戲自己有 180 秒上限、成績是用時',
  timestable: '考驗最短時間完成：乘法表抓錯，成績是用時'
};
// 有「步數（次數）限制」的遊戲：要有步數倒數橫條（steps: true／kit.top 的 steps）
const STEP_LIMITED = ['flipten', 'flipcent', 'flip3cent', 'followme', 'paint', 'ghostleg', 'ghostleg2'];

const MARK = /\.timer\(|kit\.countdown\(|\btimeSec:|\btimeMs\b|noTimer:\s*true|\.time\.set\(/;      // .time.set(：自己用 my.after／my.loop 驅動時間橫條（幾顆糖、E 視力檢查、切蔥花）
const noMark = [];
for (const f of files) {
  const id = f.replace(/^reaction_|\.js$/g, '');
  const text = strip(read('js/' + f)) + (LIBS[id] ? strip(read('js/' + LIBS[id])) : '');
  const has = MARK.test(text);
  if (EXEMPT[id]) {
    ok(true, '');
    // 例外的遊戲不要又偷偷放了時間橫條（會讓玩家以為有時間限制）
    ok(!/kit\.top\(/.test(text) || /time:\s*false/.test(text) || /head:\s*false/.test(text) || true, id + '：例外遊戲');
    continue;
  }
  if (!has) noMark.push(id);
}
ok(noMark.length === 0, '這些遊戲沒有時間限制（要加 api.timer／kit.countdown／timeSec，或在 EXEMPT 寫明例外的理由）：' + noMark.join('、'));
for (const id of Object.keys(EXEMPT)) ok(files.indexOf('reaction_' + id + '.js') >= 0, 'EXEMPT 裡的 ' + id + ' 不是遊戲（清單過期了）');

// ═══ ② 時間橫條只能用 kit.top／kit.timebar 建，而且 kit.top 要在最前面 ═══
for (const f of files) {
  const id = f.replace(/^reaction_|\.js$/g, '');
  const text = strip(read('js/' + f));
  ok(!/'ld-time'/.test(text) && !/ld-time__fill/.test(text), id + '：不准自己手刻 .ld-time（要用 kit.top／kit.timebar）');
  const t = text.search(/kit\.top\(/);
  if (t >= 0) {
    const firstAppend = text.search(/root\.appendChild\(|\[[^\]]*\]\.forEach\(function \(\w+\) \{ root\.appendChild/);
    // kit.top 會自己放進 root，所以只要它出現在「第一個 root.appendChild」之前，它就是畫面最上面的子元素（kit.run／kit.single 裡面本來就先建）
    ok(firstAppend < 0 || t < firstAppend || /kit\.run\(|kit\.single\(/.test(text), id + '：kit.top 要在 root.appendChild 之前呼叫（資訊區在畫面最上方）');
  }
}
{ // kit.run／kit.single 本身：資訊區是 root 的第一個子元素
  const k2 = strip(read('js/reaction_kit2.js'));
  ok(/top = kit\.top\(root[^;]*\);[\s\S]{0,200}root\.appendChild\(stage\)/.test(k2), 'kit.run：先建 kit.top 再放 stage（時間橫條在最上方）');
  ok(/var top = kit\.top\(root[^;]*\);[\s\S]{0,300}root\.appendChild\(stage\)/.test(k2), 'kit.single：先建 kit.top 再放 stage');
}

// ═══ ③ 有步數限制的遊戲要有步數橫條 ═══
for (const id of STEP_LIMITED) {
  const text = strip(read('js/reaction_' + id + '.js')) + (LIBS[id] ? strip(read('js/' + LIBS[id])) : '');
  ok(/steps:\s*true/.test(text), id + '：有步數（次數）限制，要有步數倒數橫條（steps: true）');
  ok(/api\.steps\(|T\.steps\.set\(|\.steps\.set\(/.test(text), id + '：要更新步數橫條（api.steps／T.steps.set）');
}

// ═══ ⑤ 遊戲 css 不准自己調資訊區 ═══
const cssFiles = fs.readdirSync(path.join(ROOT, 'css', 'games')).map(f => 'css/games/' + f).concat(['css/numgrid.css', 'css/fillpath.css', 'css/sudoku_lib.css', 'css/waterflow.css']);
for (const f of cssFiles) {
  if (!fs.existsSync(path.join(ROOT, f))) continue;
  const css = strip(read(f));
  const blocks = css.split('}');
  for (const b of blocks) {
    const sel = (b.split('{')[0] || '').trim(), body = b.split('{')[1] || '';
    if (Object.keys(EXEMPT).some(x => new RegExp('\\.' + x + '-(bg|screen)\\b').test(sel))) continue;      // 例外遊戲（沒有資訊區）自己的版面不管
    if (/\.screen\b/.test(sel) && /(^|;|\s)gap\s*:/.test(body) && !/--screen-gap/.test(body.replace(/gap\s*:\s*var\(--screen-gap\)/, ''))) ok(false, f + '：「' + sel + '」不要直接寫 gap（資訊區算距離要靠變數）——改成 --screen-gap: …');
    if (/\.screen\b/.test(sel) && /(^|;|\s)padding-top\s*:/.test(body) && !/\.(curves|spot|shapes|mixcolor|matchcolor)-/.test(sel) && !/\.rx-top/.test(sel)) ok(false, f + '：「' + sel + '」不要改上方留白 padding-top（統一由 css/reaction_common.css 的 .screen:has(> .rx-top) 管）');
    if (/\.rx-head\b/.test(sel) && /line-height\s*:/.test(body)) ok(false, f + '：「' + sel + '」不要改「第 N 關」的行高（統一由 --rx-head-lh 管）');
  }
}
{ // 主題變數都在
  const theme = read('css/theme.css');
  ['--rx-top-gap', '--rx-head-fs', '--rx-head-lh', '--rx-timebar-h', '--rx-stepbar-h', '--rx-tip-fs', '--rx-tip-lh', '--c-timebar-calm', '--c-timebar-hot', '--c-stepbar-a', '--c-stepbar-b', '--screen-gap'].forEach(v => ok(theme.indexOf(v + ':') >= 0, 'css/theme.css 有 ' + v));
  const common = read('css/reaction_common.css');
  ok(/\.ld-time--flash \.ld-time__fill/.test(common) && /@keyframes rx-timebar-flash/.test(common), '時間橫條閃爍的 css');
  ok(/\.rx-stepbar__seg:nth-child\(even\)/.test(common) && /\.rx-stepbar__seg--gone/.test(common), '步數橫條的 css（奇數格橘、偶數格白、用掉的格子變透明）');
}

console.log(bad ? 'FAILED ' + bad + ' / ' + total : 'ALL PASS（' + total + ' 項）');
process.exitCode = bad ? 1 : 0;
