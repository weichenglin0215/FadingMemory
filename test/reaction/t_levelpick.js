// 優待關卡＝最佳關卡的前一關 ＋ 主選單長按遊戲格子「選擇關卡」（V1.65.0.0，玩家意見）的檢查：
//   1. kit.resumeFrom：失敗後「從第 N 關繼續」＝ max(失敗關卡, 最佳關卡) − 1（優待從第 9 關開始，在第 9 關失敗不會被罰退到第 8 關）
//   2. kit.entryLevel 吃 Reaction.startAt（網址 ?level=N）：只用一次、只能往前挑（不能比優待關卡還後面）、別款遊戲的不算
//   3. js/menu.js：ENTRY_BACK 與 kit.ENTRY_BACK 一樣；pickableLevels（最佳第 10 關只列 1～9）；pickGame 的網址；openLevelPicker 的彈窗內容
//   4. 長按的接線：兩秒、手指移動就取消、長按成功後吃掉那一下 click、css 與 reaction.js 讀 ?level=
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../../') + '/';
const { game } = require('./load.js');
let bad = 0, total = 0;
const ok = (c, m) => { total++; if (!c) { bad++; console.log('FAIL', m); } };

// 記在記憶體裡的假 localStorage
const mem = {};
UI.store = { get: (k, f) => (k in mem ? mem[k] : f), set: (k, v) => { mem[k] = v; } };
const kit = Reaction.kit;
const reset = () => { Object.keys(mem).forEach(k => delete mem[k]); Reaction.current = null; Reaction.startAt = null; Reaction.entryRun = null; };

// ═══ 1. kit.resumeFrom ═══
reset(); Reaction.current = { id: 'x' };
ok(kit.resumeFrom(30) === 29 && kit.resumeFrom(2) === 1 && kit.resumeFrom(1) === 1, '沒有紀錄：失敗關卡的前一關（最少第 1 關）');
mem[kit.lvKey('x')] = 10;
ok(kit.resumeFrom(9) === 9, '最佳到過第 10 關、優待從第 9 關開始，在第 9 關失敗 → 還是從第 9 關繼續（不被罰退）');
ok(kit.resumeFrom(10) === 9 && kit.resumeFrom(4) === 9, '最佳 10：在第 10 關失敗、或在更前面失敗 → 都從第 9 關繼續');
ok(kit.resumeFrom(15) === 14, '闖到比最佳更高的第 15 關失敗 → 從第 14 關繼續');
reset();
ok(kit.resumeFrom(12) === 11, '沒有 Reaction.current（測試環境）也不會當掉');

// ═══ 2. kit.entryLevel 與 Reaction.startAt ═══
reset(); mem[kit.lvKey('x')] = 10; Reaction.current = { id: 'x' };
ok(kit.entryLevel('x') === 9, '最佳第 10 關 → 預設從第 9 關');
Reaction.startAt = { id: 'x', level: 4 };
ok(kit.entryLevel('x') === 4 && Reaction.startAt === null, '長按挑了第 4 關 → 從第 4 關開始，而且只用一次（startAt 清掉）');
ok(Reaction.entryRun && Reaction.entryRun.from === 4 && Reaction.entryRun.credit === 3, '從第 4 關開始也登記優惠（送的成績 3）');
ok(kit.entryLevel('x') === 9, '下一次進場又回到預設的第 9 關');
Reaction.startAt = { id: 'x', level: 25 };
ok(kit.entryLevel('x') === 9, '挑的關卡比優待關卡還後面（第 25 關）→ 不理它，從第 9 關');
Reaction.startAt = { id: 'x', level: 1 };
ok(kit.entryLevel('x') === 1 && Reaction.entryRun === null, '挑第 1 關 → 從第 1 關、沒有優惠');
Reaction.startAt = { id: 'other', level: 3 };
ok(kit.entryLevel('x') === 9, '別款遊戲的 startAt 不影響這一款');
Reaction.startAt = { id: 'x', level: 'abc' };
ok(kit.entryLevel('x') === 9, '壞掉的 level 不影響');
reset();

// ═══ 3. js/menu.js ═══
// menu.js 是 IIFE：載入時只會呼叫 UI.h（取函式）與 UI.ready；用假的 UI 載入，再從 window.FMMenu 拿資料
let lastDlg = null, toasts = [], hrefs = [];
global.UI = Object.assign(global.UI, {
  h: () => ({}), ready() { }, icon: () => '', art: () => '',
  store: { get: (k, f) => (k in mem ? mem[k] : f), set: (k, v) => { mem[k] = v; } }
});
global.Dlg = { open: (o) => { lastDlg = o; return { isOpen: () => true, close() { } }; }, toast: (t) => { toasts.push(t); }, ruleOpen: () => false };
global.location = { set href(v) { hrefs.push(v); }, get href() { return hrefs[hrefs.length - 1] || ''; } };
require(ROOT + 'js/menu.js');
const M = global.FMMenu;
ok(M.ENTRY_BACK === kit.ENTRY_BACK && M.ENTRY_BACK === 1, '選單的 ENTRY_BACK 跟 kit.ENTRY_BACK 一樣（' + M.ENTRY_BACK + '／' + kit.ENTRY_BACK + '）');
ok(M.LONG_PRESS_MS === 2000, '長按兩秒：' + M.LONG_PRESS_MS);
mem['fm.reaction.lvbest.sumdel'] = 10;
ok(M.pickableLevels('sumdel') === 9, '最佳到過第 10 關 → 最多挑到第 9 關');
mem['fm.reaction.lvbest.sumdel'] = 3;
ok(M.pickableLevels('sumdel') === 2, '最佳第 3 關 → 只能挑第 1、2 關');
mem['fm.reaction.lvbest.sumdel'] = 2;
ok(M.pickableLevels('sumdel') === 1, '最佳第 2 關 → 沒有可挑的（回傳 1）');
delete mem['fm.reaction.lvbest.sumdel'];
ok(M.pickableLevels('sumdel') === 1, '沒玩過 → 1');
mem['fm.reaction.lvbest.sumdel'] = 'abc';
ok(M.pickableLevels('sumdel') === 1, '存壞的值 → 1');
// pickGame 的網址
M.pickGame('sumdel');
ok(/reaction\.html\?game=sumdel$/.test(hrefs[hrefs.length - 1]), '一般點選：網址沒有 level：' + hrefs[hrefs.length - 1]);
M.pickGame('sumdel', 1);
ok(/reaction\.html\?game=sumdel&level=1$/.test(hrefs[hrefs.length - 1]), '挑第 1 關：也要帶 &level=1（沒帶會從優待關卡開始）');
M.pickGame('sumdel', 6);
ok(/reaction\.html\?game=sumdel&level=6$/.test(hrefs[hrefs.length - 1]), '挑第 6 關：網址帶 &level=6：' + hrefs[hrefs.length - 1]);
// openLevelPicker
const cell = M.gameById.sumdel;
// 要看彈窗內容就得有真的 h：用最小的假 DOM 元素
global.UI.h = undefined;
const sw = fs.readFileSync(ROOT + 'js/menu.js', 'utf8');
ok(/function openLevelPicker\(c\)/.test(sw) && /best = levelBestOf\(c\.id\), normal = pickableLevels\(c\.id\);/.test(sw), 'openLevelPicker 用最佳關卡算出可挑的關數');
ok(/for \(var n = 1; n <= max; n\+\+\)/.test(sw), '矩陣列出第 1 關～優待關卡（只有優待關卡以內）');
ok(/if \(!best\) return null;/.test(sw), '沒有關卡紀錄（不是闖關遊戲、沒玩過）→ 長按沒有反應');
ok(/if \(normal < 2\) \{[^}]*Dlg\.toast\(/.test(sw), '最佳第 2 關以下 → 用小提示說明，不開空彈窗');
ok(/pickGame\(c\.id, n, red\)/.test(sw), '點哪一格就從那一關開始');
ok(/title: '選擇關卡'/.test(sw), '彈窗標題「選擇關卡」');
// 沒有關卡紀錄、只有 1 關可挑時（用上面的假 Dlg 實際呼叫，不會畫彈窗）
reset(); toasts.length = 0; lastDlg = null;
ok(M.openLevelPicker(cell) === null && lastDlg === null && toasts.length === 0, '沒玩過 → 什麼都不做');
mem['fm.reaction.lvbest.sumdel'] = 2;
ok(M.openLevelPicker(cell) === null && lastDlg === null && toasts.length === 1 && /第 3 關/.test(toasts[0]), '最佳第 2 關 → 只跳小提示：' + toasts[0]);

// ═══ 4. 長按的接線 ═══
ok(/function attachLongPress\(cell, c\)/.test(sw) && /setTimeout\(function \(\) \{[\s\S]*?openLevelPicker\(c\)[\s\S]*?\}, LONG_PRESS_MS\)/.test(sw), '按住 LONG_PRESS_MS 之後開「選擇關卡」');
ok(/LONG_PRESS_MOVE/.test(sw) && /pointermove/.test(sw) && /pointercancel/.test(sw), '手指移動（捲動）或取消就不算長按');
ok(/if \(lp && lp\.fired\(\)\) return;/.test(sw), '長按成功後放手那一下 click 要吃掉（不然會直接進遊戲）');
ok(/contextmenu/.test(sw), '手機長按的系統選單要擋掉');
const css = fs.readFileSync(ROOT + 'css/menu.css', 'utf8');
ok(/\.lvpick__grid/.test(css) && /\.lvpick__btn/.test(css) && /\.lvpick__viewport/.test(css), 'css/menu.css 有「選擇關卡」的樣式');
ok(/\.game-cell\s*\{[^}]*user-select:\s*none/.test(css.replace(/\/\*[\s\S]*?\*\//g, '')), '遊戲格子長按時不會選到字');
const rx = fs.readFileSync(ROOT + 'js/reaction.js', 'utf8');
ok(/Reaction\.startAt =/.test(rx) && /level=/.test(rx), 'js/reaction.js 讀網址的 ?level=N 放進 Reaction.startAt');

console.log(bad ? 'FAILED ' + bad + ' / ' + total : 'ALL PASS (' + total + ' checks)');
process.exitCode = bad ? 1 : 0;
