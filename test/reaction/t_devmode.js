// 開發者測試模式（js/devmode.js）的檢查：開著的時候，任何成績都不能寫進這支手機、也不能送到資料庫；
// 紅色號碼（超過平常能選的關）只有開發者帳號進得去。
const { game } = require('./load.js');
const fs = require('fs'), path = require('path');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };

const mem = {};
UI.store = { get: (k, f) => (k in mem ? JSON.parse(JSON.stringify(mem[k])) : f), set: (k, v) => { if (v === null) delete mem[k]; else mem[k] = v; } };
const sent = [];                                              /* 實際送出去的資料庫呼叫 */
global.fetch = (url, o) => { sent.push({ name: url.split('/').pop(), body: JSON.parse(o.body) }); return Promise.resolve({ ok: true, json: () => Promise.resolve({ ok: true, items: [] }) }); };
require('../../js/devmode.js');
require('../../js/leaderboard.js');
require('../../js/plays.js');
const D = DevMode, LB = Leaderboard, kit = Reaction.kit;
const gt = (a, b) => a > b;
const login = (nick, id) => { mem['fm.lb.nick'] = nick; mem['fm.lb.pid'] = id; mem['fm.lb.token'] = 't'.repeat(40); };
const bestKeys = () => Object.keys(mem).filter(k => /^fm\.reaction\.(best|lvbest)\.|^fm\.lb\.pend|^fm\.plays/.test(k));

(async () => {
  // ── 帳號：暱稱與 UUID 兩個都要符合 ──
  ok(D.ACCOUNTS.length === 3 && D.DEV_LEVELS === 30, '三個開發者帳號、列 30 關');
  ok(!D.isDeveloper(), '訪客不是開發者');
  login(D.ACCOUNTS[0].nick, D.ACCOUNTS[0].id);
  ok(D.isDeveloper(), '暱稱＋UUID 符合');
  login('別人', D.ACCOUNTS[0].id); ok(!D.isDeveloper(), '暱稱不符');
  login(D.ACCOUNTS[0].nick, '00000000-0000-4000-8000-000000000000'); ok(!D.isDeveloper(), 'UUID 不符');

  // ── 本機判斷 ──
  ok(D.isLocal({ protocol: 'file:', hostname: '' }) && D.isLocal({ protocol: 'http:', hostname: 'localhost' }) && D.isLocal({ protocol: 'http:', hostname: '127.0.0.1' }), '本機');
  ok(!D.isLocal({ protocol: 'https:', hostname: 'weichenglin0215.github.io' }) && !D.isLocal({ protocol: 'https:', hostname: 'localhost.example.com' }), '雲端版本不算本機');

  // ── 正常模式：照常記錄 ──
  ok(!D.on(), '預設是正常模式');
  ok(Reaction.setBest('x', 3, gt) === true && kit.noteLevel('x', 4) === true, '正常模式記得下來');

  // ── 測試模式：什麼都不記 ──
  Object.keys(mem).forEach(k => { if (/^fm\.(reaction|plays)/.test(k)) delete mem[k]; });
  D.setSwitch(true);
  ok(D.on() && D.switchedOn(), '打開了');
  ok(Reaction.setBest('x', 99, gt) === false, '不記個人最佳');
  ok(kit.noteLevel('x', 99) === false, '不記到過的關卡');
  ok(kit.leaveVerdict('x', 99, 'max') === 'none', '按「返回」不結算');
  FMPlays.noteStart('x'); FMPlays.noteDone('x');
  const r = await LB.submit({ id: 'drop', name: '神準落下', score: { better: 'max', min: 1, max: 200, format: '{v} 關', decimals: 0 } }, 150);
  ok(r.status === 'skip', '不送排行榜');
  ok(bestKeys().length === 0, '這支手機上沒有多出任何成績、待送、遊玩次數：' + bestKeys().join());
  sent.length = 0;
  for (const n of ['MF_submit_score', 'MF_register', 'MF_log_plays', 'MF_submit_rating']) ok((await LB.rpc(n, {}, 1000)).error === 'devmode', n + ' 擋下');
  ok(sent.length === 0, '一個寫入請求都沒送出');
  await LB.rpc('MF_sync_bests', { p_player_id: 'p', p_token: 't', p_items: [{ g: 'x', s: 99, lv: 99 }] }, 1000);
  ok(sent.length === 1 && sent[0].body.p_items.length === 0, '個人最佳同步只下載、不上傳');
  await LB.rpc('MF_get_top', { p_game_id: 'x' }, 1000);
  ok(sent.length === 2, '讀取照常');

  // ── 回到正常 ──
  D.setSwitch(false);
  ok(!D.on(), '關掉了');
  ok(Reaction.setBest('x', 5, gt) === true, '正常模式又記得下來');

  // ── 紅色號碼：只有開發者帳號進得去，而且整頁不記錄 ──
  const reset = () => { Object.keys(mem).forEach(k => delete mem[k]); Reaction.current = null; };
  reset(); kit.noteLevel('y', 10);
  Reaction.startAt = { id: 'y', level: 25 };
  ok(kit.entryLevel('y') === 9 && !D.on(), '一般玩家挑不到超過範圍的關');
  login(D.ACCOUNTS[1].nick, D.ACCOUNTS[1].id);
  Reaction.startAt = { id: 'y', level: 5 };
  ok(kit.entryLevel('y') === 5 && !D.on(), '開發者挑藍色（範圍內）：照常記錄');
  Reaction.startAt = { id: 'y', level: 25 };
  ok(kit.entryLevel('y') === 25 && D.on(), '開發者挑紅色：從第 25 關開始、轉成不記錄');
  ok(kit.noteLevel('y', 26) === false && Reaction.setBest('y', 25, gt) === false && kit.levelBest('y') === 10, '紅色關卡過關也不記');

  // ── 接線 ──
  const rd = p => fs.readFileSync(path.resolve(__dirname, '../../' + p), 'utf8');
  const boot = rd('js/boot.js');
  ok((boot.match(/'js\/devmode\.js', 'js\/leaderboard\.js'/g) || []).length === 2 && rd('sw.js').indexOf("'js/devmode.js'") > 0, '選單頁與遊戲頁都載入 devmode.js、離線清單有它');
  ok(/pickGame\(c\.id, n, red\)/.test(rd('js/menu.js')) && /'&nr=1'/.test(rd('js/menu.js')), '紅色號碼帶 &nr=1');
  ok(/測試不記錄/.test(rd('js/menu_nav.js')) && /set-dev__opt--ok/.test(rd('css/menu_nav.css')), '設定裡的兩個勾選框');

  console.log(bad ? 'FAILED ' + bad : 'ALL PASS');
})();
