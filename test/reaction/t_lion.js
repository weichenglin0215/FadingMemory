// 舞獅看結果出場（V1.74）：揭曉演完舞獅才出來、演完才跳彈窗；一局結束時的表情看「評價」，不是看最後一題對不對
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../../') + '/';
const read = f => fs.readFileSync(ROOT + f, 'utf8');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };

/* 假的畫面與時鐘 */
let now = 0; const timers = [], shown = [], opened = [];
const root = { isConnected: true, clientWidth: 500, clientHeight: 772, classList: { contains: () => false }, querySelectorAll: () => [], querySelector: () => null, appendChild() { }, removeChild() { } };
const game = { id: 'x', score: { better: 'max', decimals: 0, format: '{v} 關', min: 1, max: 90 } };
let board = false;                                      /* 假裝的排行榜：true＝進得了前 30 名、false＝進不了、null＝不知道 */
const win = {
    setTimeout: (f, ms) => { timers.push({ at: now + ms, f }); return timers.length; }, clearTimeout() { },
    Mascot: { load() { }, autoSpot: () => ({ x: 1, y: 2, h: 3 }), show: (fx, o) => shown.push({ t: now, x: o.x, m: o.moods.map(q => Array.isArray(q) ? q[0] : q).join() }) },
    Skin: { layer: () => ({ clear() { } }), fx: () => ({ clear() { } }) },
    Dlg: { open: o => { opened.push({ t: now, cls: o.cls }); return { el: { isConnected: true }, card: null, close() { } }; } },
    UI: { h: () => ({ appendChild() { } }), icon: () => '' }, Sfx: { play() { } },
    Leaderboard: { wouldQualify: () => board, submit() { }, supports: () => false },
    Reaction: { getBest: () => null, creditOnly: () => false, resultShowing: () => false, current: game }
};
const run = to => { for (; ;) { timers.sort((a, b) => a.at - b.at); if (!timers.length || timers[0].at > to) break; const t = timers.shift(); now = t.at; t.f(); } now = to; };
const reset = t => { run(t); shown.length = opened.length = 0; };
const doc = { createElement: () => ({ style: {}, setAttribute() { }, appendChild() { } }), createElementNS: () => ({ setAttribute() { }, appendChild() { } }), addEventListener() { }, documentElement: { classList: { toggle() { } } } };
win.window = win; win.document = doc;
new Function('window', read('js/grade.js'))(win);
new Function('window', 'document', 'performance', 'Reaction', 'UI', 'Dlg', 'Sfx', 'Skin', 'Mascot', 'setTimeout', read('js/reaction_kit.js'))(win, doc, { now: () => now }, win.Reaction, win.UI, win.Dlg, win.Sfx, win.Skin, win.Mascot, win.setTimeout);
const kit = win.Reaction.kit, card = { feedback: false, sfx: 'fail' };

/* ① 結算：舞獅先出來表演，過 LION_MS 才跳彈窗 */
reset(1000); kit.result(root, Object.assign({ score: 6 }, card)); run(1000 + kit.LION_MS - 50);
ok(kit.LION_MS >= 1200 && shown.length === 1 && !opened.length, '先看到舞獅，彈窗還沒出來'); run(1000 + kit.LION_MS + 50); ok(opened.length === 1, '演完才跳出彈窗');
/* ② 還有動畫沒演完（reveal）：演完之前舞獅不可以出來，彈窗跟著往後延；彈窗出現時呼叫 onOpen */
let opens = 0; reset(10000); kit.result(root, Object.assign({ score: 6, reveal: 3000, onOpen: () => opens++ }, card)); run(12990);
ok(!shown.length, '揭曉還在演：舞獅不可以出來洩漏結局'); run(13400); ok(shown.length === 1 && !opened.length && !opens, '演完才出來'); run(13000 + kit.LION_MS + 50); ok(opened.length === 1 && opens === 1, '彈窗也往後延，出現時呼叫 onOpen');
reset(20000); kit.result(root, Object.assign({ score: 6, hold: 2000 }, card)); run(21900); ok(!opened.length, 'o.hold：停 2 秒'); run(22100); ok(opened.length === 1, '2 秒後跳出');
reset(30000); kit.result(root, Object.assign({ score: 6, now: true }, card)); ok(opened.length === 1 && !shown.length, '按返回的結算（now）：馬上顯示'); run(39000);
/* ③ 時間表 */
ok(kit.endWait(2600, 0) === 2600 - kit.LION_MS && kit.endWait(900) === 500 && kit.endWait(300) === 300, 'endWait：總共停多久扣掉舞獅的時間，至少給玩家看答案半秒');
ok(kit.endWait(2000, 4000) === 4000, 'endWait：揭曉要演 4 秒，就等 4 秒');
const p1 = kit.passPlan(600), p2 = kit.passPlan(1500, 4000);
ok(p1.lion === 0 && p1.hold >= 1200, '過關沒有揭曉動畫：舞獅馬上慶祝'); ok(p2.lion >= 4000 && p2.hold - p2.lion === kit.LION_PASS_MS, '過關有慢動作：演完才慶祝，慶祝完才跳彈窗');
/* ④ 遊戲指定的位置（ownLion）只是先記下來，輪到舞獅時才用；換關就作廢 */
reset(40000); kit.ownLion({}, { x: 77, moods: ['star'] }); run(41000); ok(!shown.length, 'ownLion 不會自己出場');
kit.lion(root); run(42000); ok(shown.length === 1 && shown[0].x === 77 && shown[0].m === 'star', '過關用遊戲指定的位置與表情');
reset(43000); kit.ownLion({}, { x: 88, moods: ['star'] }); kit.result(root, Object.assign({}, card)); run(44000); ok(shown.length === 1 && shown[0].x === 88 && shown[0].m === 'shock,cry', '結束時：位置照遊戲的，表情看成績'); run(49000);
reset(50000); kit.ownLion({}, { x: 99, moods: ['star'] }); kit.lionClear(root); kit.lion(root); run(51000); ok(shown.length === 1 && shown[0].x === 1, '換關之後不沿用上一關的位置');
/* ⑤ 一局結束的表情看評價 */
const mood = (o, late) => kit.lionMood(o, late).map(q => Array.isArray(q) ? q[0] : q).join();
ok(mood({}) === 'shock,cry' && mood({}, true) === 'shock,dizzy', '沒有成績：哭；時間到：昏倒');
[[1, 'shock,cry'], [5, 'wink'], [10, 'hello'], [15, 'yeah'], [20, 'yeah'], [30, 'star,yeah']].forEach(([v, m]) => ok(mood({ score: v }) === m, '通過 ' + v + ' 關（' + ['小學', '中學', '高中', '大學', '碩士', '博士'][win.Grade.stage(game.score, v)] + '）＝' + mood({ score: v })));
ok(mood({ score: 20 }, true) === 'yeah', '碩士，最後是時間到才結束：一樣高興，不可以昏倒');
win.Reaction.pendingBest = { id: 'x', val: 3, beat: true }; ok(mood({ score: 3, isNew: true }) === 'yeah', '打破自己的最佳紀錄：高興');
win.Reaction.pendingBest = { id: 'x', val: 3, beat: false }; ok(mood({ score: 3, isNew: true }) === 'shock,cry', '第一次玩一定是新紀錄，不算打破'); win.Reaction.pendingBest = null;
board = true; ok(mood({ score: 3 }) === 'star,yeah', '進得了世界前 30 名：星星眼'); board = null; ok(mood({ score: 3 }) === 'shock,cry', '不知道名次：看學歷'); board = false;

/* ⑥ 掃描每一款遊戲：不可以自己叫舞獅出場（會趕在揭曉之前）；自己寫結算的，等待時間要用 kit.endWait 算 */
const files = fs.readdirSync(ROOT + 'js').filter(f => /^reaction_.*\.js$/.test(f) && !/reaction_(core|kit\d?)\.js/.test(f));
files.forEach(f => {
    const s = read('js/' + f);
    ok(!/kit\.lion\(|api\.lion|Mascot\.show\(/.test(s), f + ' 不可以自己叫舞獅出場（位置用 kit.ownLion，時間交給 kit）');
    ok(!/lion: '/.test(s), f + ' 不可以自己指定結束的表情（一律看評價）');
});
/* ⑦ 有慢動作、倒帶、鏡頭放大、卡片翻面的遊戲：一定要說揭曉演多久 */
['racefirst', 'kinetic', 'matchcolor', 'nthshape', 'doorslit', 'wirelink', 'tapback', 'diff'].forEach(id => ok(/reveal: |endWait\([^)]*, /.test(read('js/reaction_' + id + '.js')), id + ' 要寫 reveal（揭曉演多久）'));
/* ⑧ 零秒出手：先在畫面上顯示秒數與舞獅 2 秒 */
const sp = read('js/reaction_speed.js');
ok(/SHOW_MS = 2000/.test(sp) && /hold: SHOW_MS/.test(sp), '零秒出手停 2 秒再結算');
/* ⑨ 生氣的臉不可以拿來對玩家；舞獅的圖一進遊戲就下載 */
ok(!/angry/.test(read('js/reaction_kit.js')), '沒有生氣的臉');
ok(/Mascot\.load\(\)/.test(read('js/reaction.js')), '一進遊戲就先下載舞獅的圖');

console.log(bad ? 'FAILED ' + bad : 'ALL PASS');
process.exitCode = bad ? 1 : 0;
