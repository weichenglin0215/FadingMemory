// 「測試音效」頁（主選單漢堡選單）：js/sfx.js 的 CATALOG、js/menu_nav.js 的 openSfxTest、index.html、css/menu_nav.css
//   · CATALOG 與音效表 SFX 一一對上（新增音效忘了寫目錄會在這裡報錯）；每一筆都有呼叫寫法與說明
//   · 呼叫寫法／說明的文字格式；背景音樂與長音的函式真的存在於 Sfx
//   · 頁面接線：index.html 最後一項「測試音效」、openSfxTest 的清單由 Sfx.catalog() 來、全畫面 css
//   · 用假的 DOM 實際點按鈕：一般音效呼叫 Sfx.play（含 bombhit 連播的參數與延遲）、背景音樂與長音第二次點是停止、關閉頁面時全部停掉、靜音時不播
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..') + path.sep;
let bad = 0, total = 0;
const ok = (c, m) => { total++; if (!c) { bad++; console.log('FAIL', m); } };
const rd = p => fs.readFileSync(ROOT + p, 'utf8');

// ═══ 1. 目錄與音效表 ═══
global.window = global;
require(ROOT + 'js/sfx.js');                 // 真的 sfx.js（沒有 Web Audio，所有函式都安靜地什麼都不做）
const S = global.Sfx;
const cat = S.catalog(), names = S.names();
ok(cat.length > 20 && names.length > 20, '目錄與音效表都有 20 多筆：' + cat.length + '／' + names.length);
const plays = cat.filter(c => c.kind === 'play').map(c => c.name);
ok(names.every(n => plays.includes(n)), '音效表 SFX 的每個音效都有目錄：缺 ' + names.filter(n => !plays.includes(n)).join());
ok(plays.every(n => names.includes(n)), '目錄的每個一般音效都在音效表裡：多 ' + plays.filter(n => !names.includes(n)).join());
ok(new Set(plays).size === plays.length, '目錄裡的音效名字不重複');
cat.forEach(c => {
  ok(['play', 'bgm', 'hold'].includes(c.kind), c.call + '：kind 要是 play／bgm／hold');
  ok(typeof c.call === 'string' && c.call.startsWith('Sfx.') && typeof c.desc === 'string' && c.desc.length >= 4, (c.name || c.start) + '：有呼叫寫法（Sfx. 開頭）與說明');
  if (c.kind === 'play') ok(c.call.startsWith("Sfx.play('" + c.name + "'"), c.name + '：呼叫寫法寫的是自己的名字：' + c.call);
  if (c.kind === 'hold') ok(typeof S[c.start] === 'function' && typeof S[c.stop] === 'function', c.call + '：start／stop 函式存在');
  if (c.kind === 'bgm') ok(typeof S.bgm === 'function' && typeof S.stopBgm === 'function', c.call + '：bgm／stopBgm 存在');
});
const bh = cat.find(c => c.name === 'bombhit');
ok(bh && bh.plays.length === 8 && bh.plays.every((p, i) => p[0] === i && p[1] >= 0) && bh.plays.every((p, i, a) => !i || p[1] > a[i - 1][1]), 'bombhit：連播 8 格，參數 0～7、延遲遞增');
ok(cat.find(c => c.name === 'ok').call === "Sfx.play('ok')" && cat.find(c => c.name === 'ok').desc === '答對、點到正確目標（清脆的兩音「叮」）', 'ok 的文字跟 sfx.js 檔頭說明一致');
cat[0].desc = 'x'; ok(S.catalog()[0].desc !== 'x', 'catalog() 回傳的是複本（改動不影響目錄）');
// sfx.js 檔頭說明裡寫的每個 Sfx.play('名字') 都要有目錄
const head = rd('js/sfx.js').split('(function (global)')[0];
const doc = new Set([...head.matchAll(/Sfx\.play\('([A-Za-z]+)'/g)].map(m => m[1]));
ok([...doc].every(n => plays.includes(n)), '檔頭說明提到的音效都有目錄：缺 ' + [...doc].filter(n => !plays.includes(n)).join());

// ═══ 2. 頁面接線 ═══
const html = rd('index.html'), nav = rd('js/menu_nav.js'), css = rd('css/menu_nav.css').split(/\s+/).join(' ');
ok(/id="nav-sfxtest"[\s\S]*?<span>測試音效<\/span>/.test(html) && html.indexOf('id="nav-sfxtest"') > html.indexOf('id="nav-feedback"') && html.indexOf('id="nav-sfxtest"') < html.indexOf('class="menu__head"'), 'index.html：漢堡選單最後一項「測試音效」');
ok(/id="icon-nav-sfxtest"/.test(html) && /byId\('nav-sfxtest'\)\.addEventListener\('click'[^\n]*openSfxTest\(\)/.test(nav) && /byId\('icon-nav-sfxtest'\)\.textContent = '🔊'/.test(nav), 'menu_nav.js：點「測試音效」→ openSfxTest；圖示 🔊');
ok(/S\.catalog\(\)/.test(nav) && /Scroller\.make\(viewport, list, thumb/.test(nav) && /cls: 'dlg--sfxtest dlg--top'/.test(nav) && /tall: true/.test(nav), 'openSfxTest：清單來自 Sfx.catalog()、用 Scroller、全畫面（dlg--sfxtest）');
ok(/\.dlg--sfxtest \{ padding: 0;/.test(css) && /\.dlg--sfxtest \.dlg__card \{[^}]*max-width: none;[^}]*height: 100%;[^}]*border-radius: 0;/.test(css), 'CSS：卡片拉滿整個畫面');
ok(/\.sfxt-btn \{[^}]*display: flex;[^}]*flex-direction: column;[^}]*width: 100%;/.test(css) && /\.sfxt-btn\.is-hit, \.sfxt-btn\.is-on \{ background:/.test(css), 'CSS：橫向大按鈕（一列一顆、兩行字）、播放中亮底色');

// ═══ 3. 假 DOM 實際點按鈕 ═══
class El {
  constructor(tag) { this.tag = tag; this.children = []; this.attrs = {}; this.handlers = {}; this.text = ''; this.cls = new Set(); this.parent = null; }
  get classList() { const s = this.cls; return { add: c => s.add(c), remove: c => s.delete(c), contains: c => s.has(c), toggle: (c, on) => { (on ? s.add(c) : s.delete(c)); } }; }
  appendChild(c) { this.children.push(c); c.parent = this; return c; }
  setAttribute(k, v) { this.attrs[k] = v; }
  set textContent(v) { this.text = v; } get textContent() { return this.text; }
  set innerHTML(v) { this.children = []; }
  all() { return [this, ...this.children.flatMap(c => c.all())]; }
}
const h = (tag, o, kids) => {
  o = o || {}; const e = new El(tag);
  String(o['class'] || '').split(/\s+/).filter(Boolean).forEach(c => e.cls.add(c));
  if (o.text != null) e.text = o.text;
  if (o.attrs) Object.assign(e.attrs, o.attrs);
  if (o.on) Object.assign(e.handlers, o.on);
  (kids || []).forEach(k => k && e.appendChild(k));
  return e;
};
const calls = [];
const fake = {                               // 假 Sfx：記下被呼叫的函式與參數
  catalog: () => S.catalog(), isMuted: () => fake.muted, muted: false, unlock() { },
  play(n, a, d) { calls.push(['play', n, a, d]); }, bgm(n) { calls.push(['bgm', n]); fake.bgmOn = true; }, stopBgm() { calls.push(['stopBgm']); fake.bgmOn = false; },
  inflateStart() { calls.push(['inflateStart']); }, inflateStop() { calls.push(['inflateStop']); }, pourStart() { calls.push(['pourStart']); }, pourStop() { calls.push(['pourStop']); }
};
let opened = null, scrollerDestroyed = false, toasts = [];
const timers = [];
global.UI = { h, ready() { }, icon: () => '' };
global.Sfx = fake;
global.Scroller = { make: () => ({ refresh() { }, destroy() { scrollerDestroyed = true; } }) };
global.Dlg = { toast: t => toasts.push(t), open(o) { const me = { o, root: h('div', {}, o.children), open: true }; opened = me; return { isOpen: () => me.open, close() { if (me.open) { me.open = false; o.onClose && o.onClose(); } } }; } };
global.FMMenu = { gameById: {}, GAME_CELLS: [] };
global.Leaderboard = { CFG: {} }; global.Identity = {};
global.setTimeout = (f, ms) => { timers.push([f, ms]); return timers.length; };
global.document = { getElementById: () => null, addEventListener() { } };
require(ROOT + 'js/menu_nav.js');
const ctl = global.FMNav.openSfxTest();
ok(ctl && opened && opened.o.cls.includes('dlg--sfxtest') && opened.o.tall === true, '開得起來：全畫面（tall）、dlg--sfxtest');
const btns = opened.root.all().filter(e => e.cls.has('sfxt-btn'));
ok(btns.length === cat.length, '一個音效一顆按鈕：' + btns.length + '／' + S.catalog().length);
const catalog = S.catalog();
btns.forEach((b, i) => {
  const [call, desc] = b.children.map(c => c.text);
  ok(call === catalog[i].call && desc === catalog[i].desc && b.children.length === 2, '按鈕兩行字：' + call);
});
const btnOf = call => btns[catalog.findIndex(c => c.call === call)];
const click = b => b.handlers.click();
// 一般音效
click(btnOf("Sfx.play('ok')"));
ok(calls.length === 1 && calls[0][0] === 'play' && calls[0][1] === 'ok' && calls[0][2] === undefined && calls[0][3] === 0, '點「ok」→ Sfx.play(ok)：' + JSON.stringify(calls));
ok(btnOf("Sfx.play('ok')").cls.has('is-hit'), '剛按下去亮底色');
timers.forEach(t => t[0]()); ok(!btnOf("Sfx.play('ok')").cls.has('is-hit'), '過一下底色消失');
// bombhit 連播
calls.length = 0; click(btnOf("Sfx.play('bombhit', i)"));
ok(calls.length === 8 && calls.every((c, i) => c[1] === 'bombhit' && c[2] === i) && calls[7][3] > calls[1][3], 'bombhit：連播 8 次，參數 0～7、延遲遞增');
// 背景音樂：點一下開始、再點一下停止
calls.length = 0; const bg = btnOf("Sfx.bgm('result') ／ Sfx.stopBgm()");
click(bg); ok(calls[0][0] === 'bgm' && bg.cls.has('is-on') && bg.attrs['aria-pressed'] === 'true', '背景音樂：第一次點＝開始、亮底色');
click(bg); ok(calls[1][0] === 'stopBgm' && !bg.cls.has('is-on'), '背景音樂：第二次點＝停止');
// 長音
calls.length = 0; const inf = btnOf('Sfx.inflateStart() ／ Sfx.inflateStop()'), pour = btnOf('Sfx.pourStart() ／ Sfx.pourStop()');
click(inf); click(pour); click(inf);
ok(calls.map(c => c[0]).join() === 'inflateStart,pourStart,inflateStop' && !inf.cls.has('is-on') && pour.cls.has('is-on'), '長音：各自開始／停止，互不影響');
// 關閉頁面：還在播的全部停掉
calls.length = 0; click(bg); calls.length = 0;
ctl.close();
ok(calls.map(c => c[0]).sort().join() === 'pourStop,stopBgm' && scrollerDestroyed, '關閉頁面：還在播的背景音樂與長音都停掉、捲動元件收掉：' + JSON.stringify(calls));
// 再開、靜音時不播
opened = null; calls.length = 0; fake.muted = true;
const ctl2 = global.FMNav.openSfxTest();
ok(ctl2 && ctl2 !== ctl, '關掉之後可以再開');
const btns2 = opened.root.all().filter(e => e.cls.has('sfxt-btn'));
click(btns2[0]); click(btns2[btns2.length - 1]);
ok(calls.length === 0 && toasts.length === 2 && /靜音/.test(toasts[0]), '靜音時：不播、跳小提示');
const note = opened.root.all().find(e => e.cls.has('lb-note'));
ok(/靜音/.test(note.text), '靜音時：頁面下方的提示文字提醒打開音樂音效');
// 連點兩次不會疊兩層
fake.muted = false; const same = global.FMNav.openSfxTest(); ok(same === ctl2, '開著的時候再點，不會疊第二層');

console.log('共 ' + total + ' 項檢查');
console.log(bad ? 'FAILED ' + bad : 'ALL PASS');
process.exitCode = bad ? 1 : 0;
