// 「我的訊息」（V1.60.0.0）：玩家填「我有話要說」之後，開發者在 admin/feedback.html 回覆，玩家這一邊怎麼看到。
//   · js/leaderboard.js：myMessages／cachedMyMessages／dismissMessages（假 fetch：查哪些代號、快取、去重、離線、「下次不顯示」補送）
//   · js/messages.js：純函式（shortDate／clip／metaText／replyLabel／pendingItems）、卡片、新回覆彈窗、「我的訊息」彈窗、紅點
//   · 頁面接線：index.html 漢堡選單「我的訊息」在「我的強項」下方、boot.js 載入順序、css、menu_nav.js 的點擊處理
//   · 整合：真的 Leaderboard ＋ 真的 messages.js ＋ 假 fetch，走一遍「開主選單 → 跳彈窗 → 關閉 → 通知資料庫 → 再開不再跳」
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..') + path.sep;
let bad = 0, total = 0;
const say = console.log.bind(console);
const ok = (c, m) => { total++; if (!c) { bad++; say('FAIL', m); } };
const rd = p => fs.readFileSync(ROOT + p, 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));

// ═══ 1. 頁面接線（看原始碼） ═══
const html = rd('index.html'), nav = rd('js/menu_nav.js'), boot = rd('js/boot.js'), css = rd('css/menu_nav.css').split(/\s+/).join(' '), src = rd('js/messages.js');
const iStr = html.indexOf('id="nav-strengths"'), iMsg = html.indexOf('id="nav-messages"'), iInst = html.indexOf('id="nav-install"');
ok(iStr > 0 && iMsg > iStr && (iInst < 0 || iMsg < iInst), 'index.html：漢堡選單的「我的訊息」在「我的強項」下方');
ok(/id="nav-messages"[\s\S]*?<span>我的訊息<\/span>/.test(html) && /id="icon-nav-messages"/.test(html) && /id="nav-messages-badge"[^>]*hidden/.test(html), 'index.html：「我的訊息」有圖示與（預設隱藏的）新回覆數字');
ok(/byId\('nav-messages'\)\.addEventListener\('click'[^\n]*FMMessages\.open\(\)/.test(nav) && /byId\('icon-nav-messages'\)\.textContent = '💬'/.test(nav), 'menu_nav.js：點「我的訊息」→ FMMessages.open()；圖示 💬');
const bj = boot.slice(boot.indexOf("'js/menu_nav.js'"), boot.indexOf("'js/pwa.js'") + 12);
ok(bj.indexOf("'js/menu_nav.js'") === 0 && bj.indexOf("'js/messages.js'") > 0 && bj.indexOf("'js/messages.js'") < bj.indexOf("'js/pwa.js'"), 'boot.js：主選單頁載入 js/messages.js（在 menu_nav.js 之後、pwa.js 之前）');
ok(boot.indexOf("'js/leaderboard.js'") < boot.indexOf("'js/messages.js'") && boot.indexOf("'js/dialog.js'") < boot.indexOf("'js/messages.js'") && boot.indexOf("'js/scroller.js'") < boot.indexOf("'js/messages.js'"), 'boot.js：messages.js 用到的 Leaderboard／Dlg／Scroller 都比它早載入');
ok(/\.msg-card \{/.test(css) && /\.msg-quote \{/.test(css) && /\.msg-body \{/.test(css) && /\.msg-check \{/.test(css) && /\.msg-new \{/.test(css) && /\.nav-btn\.has-msg::after \{/.test(css) && /\.nav-pop__badge \{/.test(css), 'css/menu_nav.css：卡片、引言、回覆、勾選框、「新」標籤、紅點、數字徽章的樣式都有');
ok(/\.dlg--msgs:not\(\.dlg--msgslist\) \.dlg__card>\.msg-viewport \{ flex: 0 1 auto;/.test(css) && /\.msg-viewport \{ max-height: min\(var\(--msg-view-h\), 55vh\);/.test(css) && /\.dlg--msgslist \.msg-viewport \{ max-height: none;/.test(css), 'css：新回覆彈窗的清單高度跟著內容走（公版 .lb-viewport 的 flex: 1 1 0 在高度由內容決定的卡片裡會縮成 0，看不到訊息），最高 55vh；「我的訊息」是全高');
const sw = rd('sw.js');
ok(sw.includes('js/messages.js'), 'sw.js：離線快取清單有 js/messages.js（重新跑 node test/pwa/gen_sw.cjs --write）');
const inner = [...src.matchAll(/innerHTML[^\n]*/g)].map(m => m[0].trim());
ok(inner.length === 1 && /^innerHTML = '';/.test(inner[0]), 'messages.js：全部用 textContent（h 的 text），唯一的 innerHTML 只是清空清單：' + JSON.stringify(inner));

// ═══ 2. 假的瀏覽器環境 ═══
global.window = global;
class El {
  constructor(tag) { this.tag = tag; this.children = []; this.attrs = {}; this.text = ''; this.cls = new Set(); this.parent = null; this.hidden = false; this.checked = false; }
  get classList() { const s = this.cls; return { add: c => s.add(c), remove: c => s.delete(c), contains: c => s.has(c), toggle: (c, on) => { (on === undefined ? !s.has(c) : on) ? s.add(c) : s.delete(c); } }; }
  appendChild(c) { this.children.push(c); c.parent = this; return c; }
  set textContent(v) { this.text = v; } get textContent() { return this.text; }
  set innerHTML(v) { this.children = []; }
  all() { return [this, ...this.children.flatMap(c => c.all())]; }
  find(cls) { return this.all().filter(e => e.cls.has(cls)); }
}
const h = (tag, o, kids) => {
  o = o || {}; const e = new El(tag);
  String(o['class'] || '').split(/\s+/).filter(Boolean).forEach(c => e.cls.add(c));
  if (o.text != null) e.text = o.text;
  if (o.attrs) Object.assign(e.attrs, o.attrs);
  (kids || []).forEach(k => k && e.appendChild(k));
  return e;
};
const mem = new Map();
const has = k => mem.has(k) && JSON.parse(mem.get(k)) !== null;      // Leaderboard 的 del() 是把值設成 null（不是真的移除），所以 null 也算沒有
const readyCbs = [];
let waitImpl = () => Promise.resolve();            // UI.wait 的替身：測試可以換成「等幾次之後把別的彈窗關掉」之類的
global.UI = { h, ready: f => readyCbs.push(f), wait: (ms) => waitImpl(ms), icon: () => '', store: { get: (k, f) => (mem.has(k) ? JSON.parse(mem.get(k)) : f), set: (k, v) => mem.set(k, JSON.stringify(v)) } };
const sfxCalls = [];
global.Sfx = { unlock() { }, play(n) { sfxCalls.push(n); } };
let scrollerDestroyed = 0;
global.Scroller = { make: () => ({ refresh() { }, destroy() { scrollerDestroyed++; } }) };
const dlgs = [];                                  // 每次 Dlg.open 的紀錄
let dlgOpenOnPage = false;                        // 模擬「頁面上已經有別的彈窗」
global.Dlg = {
  toast() { },
  open(o) {
    const me = { o, open: true, root: new El('div') };
    (o.children || []).forEach(c => me.root.appendChild(c));
    dlgs.push(me);
    return { isOpen: () => me.open, close() { if (me.open) { me.open = false; o.onClose && o.onClose(); } } };
  }
};
const navBtn = new El('button'), badge = new El('span'); badge.hidden = true;
global.document = { getElementById: id => (id === 'nav-btn' ? navBtn : id === 'nav-messages-badge' ? badge : null), querySelector: sel => (sel === '.dlg' && dlgOpenOnPage ? new El('div') : null) };

// 真的 Leaderboard（假 fetch 之下測）
require(ROOT + 'js/leaderboard.js');
const LB = global.Leaderboard, T = LB.test;
const PID = '11111111-1111-4111-8111-111111111111', TOK = 'tok-test-0123456789', ANON = '22222222-2222-4222-8222-222222222222';

// 載入一份新的 messages.js（它在載入時就把 Leaderboard 記起來，所以每個情境重新載入並指定要用哪個 Leaderboard）
function loadMessages(lb) {
  global.Leaderboard = lb; readyCbs.length = 0; dlgs.length = 0; sfxCalls.length = 0; scrollerDestroyed = 0; dlgOpenOnPage = false;
  navBtn.cls.clear(); badge.hidden = true; badge.text = '';
  delete require.cache[require.resolve(ROOT + 'js/messages.js')];
  require(ROOT + 'js/messages.js');
  return global.FMMessages;
}

(async () => {
  // ═══ 3. 假資料庫與假 fetch ═══
  const server = { messages: {}, tokenOf: {}, dismissed: [] };
  const calls = []; let mode = 'ok', latency = 0;
  global.fetch = (url, opt) => {
    const name = url.split('/rpc/')[1], body = JSON.parse(opt.body);
    calls.push({ name, body });
    return sleep(latency).then(() => {
      if (mode === 'down') throw new TypeError('Failed to fetch');
      if (mode === '404') return { ok: false, status: 404, json: () => Promise.resolve({ code: 'PGRST202' }) };
      const res = r => ({ ok: true, status: 200, json: () => Promise.resolve(r) });
      if (name === 'MF_get_my_messages') {
        if (server.tokenOf[body.p_player_id] && server.tokenOf[body.p_player_id] !== body.p_token) return res({ ok: false, error: 'bad_token' });
        const items = JSON.parse(JSON.stringify(server.messages[body.p_player_id] || []));
        return res({ ok: true, items, unseen: items.filter(i => i.reply && !i.reply.dismissed).length });
      }
      if (name === 'MF_dismiss_messages') {
        if (mode === 'badargs') return res({ ok: false, error: 'bad_args' });
        server.dismissed.push({ pid: body.p_player_id, ids: body.p_ids });
        (server.messages[body.p_player_id] || []).forEach(i => { if (i.reply && body.p_ids.includes(i.reply.id)) i.reply.dismissed = true; });
        return res({ ok: true, dismissed: body.p_ids.length });
      }
      return { ok: false, status: 404, json: () => Promise.resolve({}) };
    });
  };
  const seed = () => {
    server.messages[PID] = [
      { feedback_id: 1, game_title: '零秒出手', message: '太難了', created_at: '2026-12-01T10:00:00.123456+00:00', reply: { id: 11, body: '謝謝，下一版會調整', at: '2026-12-03T08:00:00.000000+00:00', dismissed: false } },
      { feedback_id: 2, game_title: '', message: '選單好看', created_at: '2026-12-02T10:00:00+00:00', reply: null }
    ];
    server.messages[ANON] = [
      { feedback_id: 3, game_title: '分藥盒', message: '訪客時留的', created_at: '2026-11-30T10:00:00+00:00', reply: { id: 12, body: '歡迎回來', at: '2026-12-02T09:00:00+00:00', dismissed: true } }
    ];
    server.tokenOf = {}; server.dismissed = [];
  };
  const reset = () => { mem.clear(); calls.length = 0; mode = 'ok'; latency = 0; T.state.msgP = null; T.state.netDownUntil = 0; seed(); };
  const logIn = () => LB.setSession({ player_id: PID, token: TOK, nick: '小花' });

  // ═══ 4. Leaderboard：cleanMessages ═══
  const cm = T.cleanMessages;
  ok(JSON.stringify(cm(null)) === '[]' && JSON.stringify(cm('x')) === '[]', 'cleanMessages：不是陣列 → 空陣列');
  const long = cm([{ feedback_id: 5, game_title: 'T'.repeat(80), message: 'm'.repeat(900), created_at: 'c', reply: { id: 7, body: 'b'.repeat(1500), at: 'a', dismissed: 1 } }], 'P')[0];
  ok(long.game_title.length === 40 && long.message.length === 700 && long.reply.body.length === 1100 && long.reply.dismissed === true && long.pid === 'P', 'cleanMessages：標題 40、意見 700、回覆 1100 字截斷，dismissed 轉成布林，pid 用呼叫時給的');
  const dirty = cm([null, 5, 'x', {}, { message: 5 }, { feedback_id: 'a', message: '只有意見' }, { message: '回覆壞掉', reply: { id: '9', body: 'x' } }, { message: '回覆壞掉2', reply: { id: 9 } }, { reply: { id: 3, body: '只有回覆沒有原文' } }], 'P');
  ok(dirty.length === 4 && dirty[0].message === '只有意見' && dirty[0].feedback_id === null && dirty[1].reply === null && dirty[2].reply === null && dirty[3].message === '' && dirty[3].reply.id === 3, 'cleanMessages：格式不對的整列丟掉；回覆的 id 不是數字／沒有內容 → 當作沒有回覆；只有回覆沒有原文也留著：' + JSON.stringify(dirty.map(d => [d.message, d.reply && d.reply.id])));
  ok(cm([{ message: 'x', pid: 'FROMCACHE' }], null)[0].pid === 'FROMCACHE' && cm([{ message: 'x', pid: 5 }], null)[0].pid === '', 'cleanMessages：沒給 pid 時沿用資料裡的（本機快取），格式不對 → 空字串');

  // ═══ 5. Leaderboard：查哪些代號 ═══
  reset();
  ok(JSON.stringify(T.messagePids()) === '[]', '全新的瀏覽器（訪客、沒有匿名代號）：沒有代號可查');
  let r0 = await LB.myMessages();
  ok(r0.items.length === 0 && r0.unseen === 0 && calls.length === 0, '沒有任何代號：直接回空清單、完全不連網');
  ok(LB.cachedMyMessages() === null, '沒有代號：沒有快取');
  mem.set(T.KEY_ANON, JSON.stringify(ANON));
  ok(JSON.stringify(T.messagePids()) === JSON.stringify([{ pid: ANON, token: '' }]), '只有匿名代號（訪客給過意見）：查匿名代號，不帶憑證');
  r0 = await LB.myMessages();
  ok(calls.length === 1 && calls[0].name === 'MF_get_my_messages' && calls[0].body.p_player_id === ANON && calls[0].body.p_token === null, '訪客：呼叫 MF_get_my_messages（匿名代號、p_token＝null）：' + JSON.stringify(calls[0].body));
  ok(r0.items.length === 1 && r0.items[0].pid === ANON && r0.unseen === 0 && r0.items[0].reply.dismissed === true, '訪客拿到自己的意見；回覆已讀，所以新回覆 0 則');
  ok(!('p_secret' in calls[0].body), '玩家端的請求沒有任何「回覆密碼」');

  reset(); mem.set(T.KEY_ANON, JSON.stringify(ANON)); logIn();
  ok(JSON.stringify(T.messagePids()) === JSON.stringify([{ pid: PID, token: TOK }, { pid: ANON, token: '' }]), '登入後：帳號（帶憑證）＋原本的匿名代號都要查（訪客時留的意見才不會不見）');
  let r1 = await LB.myMessages();
  ok(calls.length === 2 && calls.some(c => c.body.p_player_id === PID && c.body.p_token === TOK) && calls.some(c => c.body.p_player_id === ANON && c.body.p_token === null), '兩個代號各查一次，帳號那次帶憑證');
  ok(r1.items.length === 3 && r1.unseen === 1, '三則意見、1 則新回覆（沒勾過）');
  ok(r1.items.map(i => i.feedback_id).join() === '1,2,3', '新的在前（依「回覆時間，沒有回覆就用意見時間」排）：' + r1.items.map(i => i.feedback_id).join());
  ok(r1.items.every(i => typeof i.pid === 'string' && i.pid) && r1.items.find(i => i.feedback_id === 3).pid === ANON, '每一則都記得屬於哪個代號（之後通知資料庫要用）');
  const cached = JSON.parse(mem.get(T.KEY_MSGS));
  ok(cached.key === PID + ',' + ANON && cached.items.length === 3, '結果存進本機快取 fm.lb.messages（記著查了哪些代號）');
  ok(LB.cachedMyMessages().items.length === 3 && LB.cachedMyMessages().unseen === 1, 'cachedMyMessages：從本機讀，不連網');

  // 快取、去重
  calls.length = 0;
  await LB.myMessages();
  ok(calls.length === 0, '5 分鐘內再問：不連網（用快取）');
  await LB.myMessages({ force: true });
  ok(calls.length === 2, 'force（開「我的訊息」彈窗）：一定重抓');
  calls.length = 0; mem.delete(T.KEY_MSGS); latency = 20;
  const par = await Promise.all([LB.myMessages(), LB.myMessages(), LB.myMessages()]);
  ok(calls.length === 2 && par[0] === par[1] && par[1] === par[2], '同時三個地方在問：只真的連一次（兩個代號＝2 個請求）');
  latency = 0;
  const old = JSON.parse(mem.get(T.KEY_MSGS)); old.at = Date.now() - 6 * 60 * 1000; mem.set(T.KEY_MSGS, JSON.stringify(old)); calls.length = 0;
  await LB.myMessages();
  ok(calls.length === 2, '快取超過 5 分鐘：重抓');
  const old2 = JSON.parse(mem.get(T.KEY_MSGS)); old2.key = 'other'; mem.set(T.KEY_MSGS, JSON.stringify(old2));
  ok(LB.cachedMyMessages() === null, '快取是別的代號查的（例如換帳號）：不能用');

  // 登出：清掉
  LB.clearIdentity();
  ok(!has(T.KEY_MSGS) && !has(T.KEY_MSGDEL), '登出（clearIdentity）：訊息快取與待通知名單一起清掉');

  // 錯誤情況
  reset(); mem.set(T.KEY_ANON, JSON.stringify(ANON)); logIn(); server.tokenOf[PID] = 'someone-elses-token';
  const rb = await LB.myMessages();
  ok(rb && rb.items.length === 1 && rb.items[0].pid === ANON, '憑證不對的代號被略過，另一個代號的訊息照常顯示（不整個失敗）');
  reset(); mem.set(T.KEY_ANON, JSON.stringify(ANON)); mode = '404';
  ok((await LB.myMessages()) === null && T.state.netDownUntil === 0, '資料庫還沒有這個函式（404）：回傳 null、不進入離線冷卻');
  reset(); mem.set(T.KEY_ANON, JSON.stringify(ANON)); mode = 'down';
  ok((await LB.myMessages()) === null && T.state.netDownUntil > Date.now(), '連不上網：回傳 null、進入離線冷卻');
  calls.length = 0;
  ok((await LB.myMessages()) === null && calls.length === 0, '冷卻期內不再嘗試連網');
  ok(T.state.msgP === null, '失敗之後不會卡在「查詢中」');

  // ═══ 6. Leaderboard：下次不顯示（dismissMessages） ═══
  reset(); mem.set(T.KEY_ANON, JSON.stringify(ANON)); logIn(); await LB.myMessages(); calls.length = 0;
  await LB.dismissMessages([{ pid: PID, id: 11 }]);
  ok(calls.length === 1 && calls[0].name === 'MF_dismiss_messages' && calls[0].body.p_player_id === PID && calls[0].body.p_token === TOK && JSON.stringify(calls[0].body.p_ids) === '[11]', '勾了：呼叫 MF_dismiss_messages（帳號、憑證、訊息編號）：' + JSON.stringify(calls[0] && calls[0].body));
  ok(!has(T.KEY_MSGDEL), '通知成功：待通知名單清空');
  ok(LB.cachedMyMessages().unseen === 0 && LB.cachedMyMessages().items.find(i => i.reply && i.reply.id === 11).reply.dismissed === true, '通知成功之後，本機快取裡這一則也記成已讀（5 分鐘內重開主選單不會再跳）');
  calls.length = 0; await LB.myMessages();
  ok(calls.length === 0 && (await LB.myMessages()).unseen === 0, '快取沒過期時 myMessages 也看到已讀');
  ok(JSON.stringify(await LB.dismissMessages([])) === undefined && (await LB.dismissMessages([{ pid: 5, id: 'x' }, null, { pid: PID }])) === undefined && calls.length === 0, '沒有有效的項目：什麼都不做、不連網');

  // 連不上：先記在本機，之後補送
  reset(); mem.set(T.KEY_ANON, JSON.stringify(ANON)); logIn(); await LB.myMessages(); mode = 'down'; calls.length = 0;
  await LB.dismissMessages([{ pid: PID, id: 11 }]);
  ok(JSON.stringify(JSON.parse(mem.get(T.KEY_MSGDEL))) === JSON.stringify({ [PID]: [11] }), '連不上：記在本機待通知名單 fm.lb.msgdismiss');
  ok(LB.cachedMyMessages().unseen === 0, '連不上時本機先當成已讀（畫面立刻對）');
  mode = 'ok'; calls.length = 0;
  await T.flushMsgDismiss();
  ok(calls.length === 1 && JSON.stringify(calls[0].body.p_ids) === '[11]' && !has(T.KEY_MSGDEL), '連上網之後補送，成功就從待送名單拿掉');
  ok(LB.cachedMyMessages().unseen === 0, '補送成功之後仍是已讀');
  // 同一則勾兩次：只記一份
  mode = 'down'; await LB.dismissMessages([{ pid: PID, id: 11 }]); await LB.dismissMessages([{ pid: PID, id: 11 }, { pid: ANON, id: 12 }]);
  ok(JSON.stringify(JSON.parse(mem.get(T.KEY_MSGDEL))) === JSON.stringify({ [PID]: [11], [ANON]: [12] }), '重複勾同一則：待通知名單不會有重複的編號');
  // 資料庫明確拒絕（bad_args）：不再重送
  mode = 'badargs'; await T.flushMsgDismiss();
  ok(!has(T.KEY_MSGDEL), '資料庫明確拒絕（bad_args）：不再重送，避免永遠卡在名單裡');
  // 重新抓訊息時順便補送，而且伺服器還沒標已讀時本機照樣當成已讀
  reset(); mem.set(T.KEY_ANON, JSON.stringify(ANON)); logIn(); mem.set(T.KEY_MSGDEL, JSON.stringify({ [PID]: [11] })); calls.length = 0;
  const rf = await LB.myMessages({ force: true });
  ok(rf.unseen === 0 && rf.items.find(i => i.feedback_id === 1).reply.dismissed === true, '抓訊息時，本機待通知名單裡的訊息即使伺服器還沒標，也算已讀');
  await sleep(10);
  ok(calls.some(c => c.name === 'MF_dismiss_messages' && JSON.stringify(c.body.p_ids) === '[11]') && !has(T.KEY_MSGDEL), '抓訊息的同時補送待通知名單');

  // ═══ 7. messages.js：純函式 ═══
  const FM = loadMessages({ myMessages: () => Promise.resolve(null), cachedMyMessages: () => null, dismissMessages: () => Promise.resolve() });
  ok(readyCbs.length === 1, 'messages.js 載入時向 UI.ready 登記一次開頁檢查');
  ok(FM.shortDate('2026-12-03T12:34:56') === '2026-12-03' && FM.shortDate('2026-12-03T12:34:56.123456') === '2026-12-03', 'shortDate：取日期（Postgres 的 6 位小數也看得懂）');
  ok(FM.shortDate('') === '' && FM.shortDate(null) === '' && FM.shortDate('不是日期') === '', 'shortDate：看不懂 → 空字串');
  ok(FM.metaText({ game_title: '零秒出手', created_at: '2026-12-01T12:00:00' }) === '你的意見・零秒出手・2026-12-01', 'metaText：你的意見・遊戲名稱・日期');
  ok(FM.metaText({ game_title: '', created_at: '2026-12-01T12:00:00' }) === '你的意見・整個網站・2026-12-01' && FM.metaText({ game_title: 'X', created_at: '' }) === '你的意見・X', 'metaText：沒有遊戲名稱 → 整個網站；沒有日期就不寫');
  ok(FM.replyLabel({ reply: { at: '2026-12-04T12:00:00' } }) === '開發者回覆・2026-12-04' && FM.replyLabel({ reply: { at: '' } }) === '開發者回覆' && FM.replyLabel({ reply: null }) === '開發者回覆', 'replyLabel');
  ok(FM.clip('abc', 5) === 'abc' && FM.clip('abcdefghij', 5) === 'abcde…' && FM.clip(null, 5) === '' && FM.clip('😀'.repeat(6), 3) === '😀😀😀…', 'clip：超過才加「…」，以字為單位（不切壞表情符號）');
  const mk = (id, dismissed, withReply) => ({ pid: PID, feedback_id: id, game_title: 'G' + id, message: '意見' + id, created_at: '2026-12-01T10:00:00', reply: withReply === false ? null : { id: 100 + id, body: '回覆' + id, at: '2026-12-02T10:00:00', dismissed: !!dismissed } });
  ok(FM.pendingItems([mk(1, false), mk(2, true), mk(3, false, false), null, mk(4, false)]).map(i => i.feedback_id).join() === '1,4' && FM.pendingItems(null).length === 0, 'pendingItems：有回覆而且還沒勾過的才算新回覆');

  // ═══ 8. messages.js：卡片 ═══
  const c1 = FM.cardEl(mk(1, false), { check: true, fresh: true });
  ok(c1.el.cls.has('msg-card') && !c1.el.cls.has('msg-card--wait'), 'cardEl：有回覆的卡片');
  ok(c1.el.find('msg-meta')[0].text === '你的意見・G1・2026-12-01' && c1.el.find('msg-quote')[0].text === '意見1' && c1.el.find('msg-body')[0].text === '回覆1', 'cardEl：玩家自己的意見原文＋開發者的回覆');
  ok(c1.el.find('msg-label')[0].children.map(c => c.text).join('|') === '開發者回覆・2026-12-02|新', 'cardEl：fresh → 回覆旁標「新」');
  ok(c1.input && c1.input.attrs.type === 'checkbox' && c1.input.checked === FM.DISMISS_DEFAULT && c1.el.find('msg-check')[0].children[1].text === '下次不顯示此訊息', 'cardEl：check → 最下面有「下次不顯示此訊息」勾選框，預設值＝DISMISS_DEFAULT（' + FM.DISMISS_DEFAULT + '）');
  const c2 = FM.cardEl(mk(2, true));
  ok(c2.input === null && c2.el.find('msg-new').length === 0 && c2.el.find('msg-check').length === 0, 'cardEl：「我的訊息」清單的卡片沒有勾選框；已讀的不標「新」');
  const c3 = FM.cardEl(mk(3, false, false), { check: true });
  ok(c3.el.cls.has('msg-card--wait') && c3.el.find('msg-wait')[0].text.includes('還沒有回覆') && c3.input === null && c3.el.find('msg-body').length === 0, 'cardEl：還沒回覆的意見：標「還沒有回覆」，就算要求勾選框也不給（沒有東西可以不顯示）');
  const c4 = FM.cardEl({ pid: PID, feedback_id: 9, game_title: '', message: '', created_at: '', reply: { id: 1, body: '只有回覆', at: '', dismissed: false } });
  ok(c4.el.find('msg-meta').length === 0 && c4.el.find('msg-quote').length === 0 && c4.el.find('msg-body')[0].text === '只有回覆', 'cardEl：沒有原文就不畫「你的意見」那兩行');
  const evil = '<img src=x onerror="window.__xss=1"><script>window.__xss=2</script>';
  const c5 = FM.cardEl({ pid: PID, feedback_id: 8, game_title: evil, message: evil, created_at: '', reply: { id: 2, body: evil, at: '', dismissed: false } });
  ok(c5.el.find('msg-body')[0].text === evil && c5.el.find('msg-quote')[0].text === evil && c5.el.find('msg-body')[0].children.length === 0 && global.__xss === undefined, 'cardEl：回覆與意見裡的 HTML 只是文字（用 text，不產生標籤）');
  ok(FM.cardEl({ pid: PID, message: 'あ'.repeat(500), reply: null }).el.find('msg-quote')[0].text.length === 301, 'cardEl：意見太長最多 300 字＋「…」');

  // ═══ 9. messages.js：新回覆彈窗 ═══
  const noteLB = () => { const lb = { dismissCalls: [], myCalls: [], res: null, cached: null, myMessages(o) { this.myCalls.push(o || null); return Promise.resolve(this.res); }, cachedMyMessages() { return this.cached; }, dismissMessages(l) { this.dismissCalls.push(l); return Promise.resolve(); } }; return lb; };
  let lb = noteLB(), M = loadMessages(lb);
  const ctl = M.showNewPopup([mk(1, false), mk(2, false)]);
  ok(dlgs.length === 1 && dlgs[0].o.title === '💬 新訊息' && dlgs[0].o.sub === '開發者回覆了你的意見' && dlgs[0].o.cls.includes('dlg--msgs') && dlgs[0].o.buttons[0].text === '關閉', '彈窗：標題「新訊息」、一顆「關閉」');
  ok(dlgs[0].root.find('msg-card').length === 2 && dlgs[0].root.all().filter(e => e.attrs.type === 'checkbox').length === 2 && sfxCalls.includes('ok'), '彈窗：每則新回覆一張卡片、各有勾選框，播提示音');
  ok(M.showNewPopup([mk(1, false)]) === ctl && dlgs.length === 1, '彈窗已經開著：不會疊第二個');
  const boxes = dlgs[0].root.all().filter(e => e.attrs.type === 'checkbox');
  ok(boxes.every(b => b.checked === true), '預設兩個都打勾（按關閉＝下次不再顯示）');
  boxes[1].checked = false;                                         // 玩家取消第二則的勾
  ctl.close();
  ok(lb.dismissCalls.length === 1 && JSON.stringify(lb.dismissCalls[0]) === JSON.stringify([{ pid: PID, id: 101 }]) && scrollerDestroyed === 1, '關閉：只通知有打勾的那一則（pid＋回覆編號）；沒勾的下次還會跳；捲動元件收掉');
  lb = noteLB(); M = loadMessages(lb);
  const ctl2 = M.showNewPopup([mk(5, false)]); dlgs[0].root.all().filter(e => e.attrs.type === 'checkbox')[0].checked = false; ctl2.close();
  ok(lb.dismissCalls.length === 0, '全部都取消勾選：關閉時不通知資料庫');
  lb = noteLB(); M = loadMessages(lb);
  const ctl3 = M.showNewPopup([mk(6, false)]); ctl3.close(); ctl3.close();
  ok(lb.dismissCalls.length === 1, '關閉兩次只通知一次');

  // ═══ 10. messages.js：「我的訊息」彈窗 ═══
  lb = noteLB(); lb.cached = { items: [mk(1, false), mk(2, true), mk(3, false, false)], unseen: 1 }; lb.res = lb.cached; M = loadMessages(lb);
  const lctl = M.open();
  ok(dlgs.length === 1 && dlgs[0].o.tall === true && dlgs[0].o.cls.includes('dlg--msgslist') && dlgs[0].root.find('lb-title')[0].text === '💬我的訊息', '「我的訊息」：全高彈窗、標題「💬我的訊息」');
  const L = dlgs[0].root;
  ok(L.find('msg-card').length === 3 && L.find('msg-new').length === 1 && L.find('msg-wait').length === 1 && L.all().filter(e => e.attrs.type === 'checkbox').length === 0, '清單：3 張卡片；只有沒看過的標「新」；沒回覆的標「還沒有回覆」；沒有勾選框');
  ok(L.find('lb-sub')[0].text === '共 3 則，1 則新回覆', '標題下方：共 3 則，1 則新回覆：' + L.find('lb-sub')[0].text);
  ok(M.open() === lctl && dlgs.length === 1, '已經開著：不會疊第二個');
  await sleep(5);
  ok(lb.myCalls.length === 1 && lb.myCalls[0].force === true, '開彈窗一定重抓（force）');
  ok(lb.dismissCalls.length === 1 && JSON.stringify(lb.dismissCalls[0]) === JSON.stringify([{ pid: PID, id: 101 }]), '打開「我的訊息」就算看過了：目前的新回覆通知資料庫標成已讀（只通知一次，網路回來重畫不重複）：' + JSON.stringify(lb.dismissCalls));
  ok(L.find('msg-new').length === 1, '畫面上這一次還是標「新」（讓玩家看得出哪則是新的）');
  lctl.close();
  ok(scrollerDestroyed === 1, '關閉：捲動元件收掉');

  // 沒有任何訊息 / 連不上
  lb = noteLB(); lb.res = { items: [], unseen: 0 }; M = loadMessages(lb); M.open(); await sleep(5);
  ok(dlgs[0].root.find('lb-msg')[0].children[0].text === '還沒有訊息' && dlgs[0].root.find('lb-sub')[0].text === '', '沒有訊息：「還沒有訊息」＋怎麼留言的說明');
  lb = noteLB(); lb.res = null; lb.cached = null; M = loadMessages(lb); M.open(); await sleep(5);
  ok(dlgs[0].root.find('lb-msg')[0].children[0].text === '目前連不上網路', '沒有快取又連不上網：目前連不上網路');
  lb = noteLB(); lb.res = null; lb.cached = { items: [mk(1, true)], unseen: 0 }; M = loadMessages(lb); M.open(); await sleep(5);
  ok(dlgs[0].root.find('msg-card').length === 1 && dlgs[0].root.find('lb-note')[0].text === '目前連不上網路，先顯示上次看到的' && lb.dismissCalls.length === 0, '連不上網但有快取：先顯示上次看到的，並提醒');
  lb = noteLB(); lb.res = { items: [mk(1, false)], unseen: 1 }; M = loadMessages(lb); const lc = M.open(); lc.close(); await sleep(5);
  ok(lb.dismissCalls.length === 0 && dlgs[0].root.find('msg-card').length === 0, '網路回來之前就關掉彈窗：不再重畫，也不通知資料庫');

  // ═══ 11. messages.js：紅點與開頁檢查 ═══
  lb = noteLB(); lb.cached = { items: [mk(1, false), mk(2, false), mk(3, true)], unseen: 2 }; M = loadMessages(lb);
  ok(M.refreshBadge() === 2 && navBtn.cls.has('has-msg') && badge.hidden === false && badge.text === '2', '紅點：2 則新回覆 → 漢堡按鈕亮紅點、「我的訊息」旁顯示 2（讀本機快取）');
  const many = []; for (let i = 0; i < 12; i++) many.push(mk(i + 1, false));
  M.refreshBadge({ items: many, unseen: 12 });
  ok(badge.text === '9+', '紅點：超過 9 則顯示 9+');
  M.refreshBadge({ items: [mk(1, true)], unseen: 0 });
  ok(!navBtn.cls.has('has-msg') && badge.hidden === true, '紅點：沒有新回覆 → 紅點熄掉、數字隱藏');
  lb.cached = null; ok(M.refreshBadge() === 0, '紅點：沒有快取 → 0');

  lb = noteLB(); lb.res = { items: [mk(1, false), mk(2, true)], unseen: 1 }; M = loadMessages(lb);
  await M.checkOnLoad();
  ok(dlgs.length === 1 && dlgs[0].root.find('msg-card').length === 1 && navBtn.cls.has('has-msg'), '開主選單：有 1 則新回覆 → 跳彈窗（只放沒勾過的那一則）＋亮紅點');
  lb = noteLB(); lb.res = { items: [mk(1, false)], unseen: 1 }; M = loadMessages(lb); dlgOpenOnPage = true;
  await M.checkOnLoad();
  ok(dlgs.length === 0 && navBtn.cls.has('has-msg'), '頁面上一直有別的彈窗：不打斷，只亮紅點（等待與放棄的細節見第 13 節）');
  lb = noteLB(); lb.res = { items: [mk(1, true)], unseen: 0 }; M = loadMessages(lb);
  await M.checkOnLoad();
  ok(dlgs.length === 0 && !navBtn.cls.has('has-msg'), '都勾過了：不跳彈窗、沒有紅點');
  lb = noteLB(); lb.res = null; M = loadMessages(lb);
  await M.checkOnLoad();
  ok(dlgs.length === 0, '連不上網：靜靜地什麼都不做');
  M = loadMessages(null);
  ok((await M.checkOnLoad()) === undefined && M.refreshBadge() === 0, 'Leaderboard 沒載入：不出錯');

  // ═══ 12. 整合：真的 Leaderboard ＋ 真的 messages.js ＋ 假 fetch ═══
  reset(); mem.set(T.KEY_ANON, JSON.stringify(ANON)); logIn();
  M = loadMessages(LB);
  await M.checkOnLoad();
  ok(dlgs.length === 1 && dlgs[0].root.find('msg-card').length === 1 && dlgs[0].root.find('msg-body')[0].text === '謝謝，下一版會調整' && dlgs[0].root.find('msg-quote')[0].text === '太難了', '整合：開主選單 → 跳出「新訊息」，有玩家自己的意見與開發者的回覆');
  ok(navBtn.cls.has('has-msg') && badge.text === '1', '整合：紅點亮、數字 1');
  calls.length = 0;
  dlgs[0].root.all().filter(e => e.attrs.type === 'checkbox')[0].checked = true;
  // 關閉彈窗（Dlg.open 回傳的控制器沒留，所以直接呼叫 onClose，等於按了「關閉」）
  dlgs[0].o.onClose();
  await sleep(20);
  ok(calls.length === 1 && calls[0].name === 'MF_dismiss_messages' && calls[0].body.p_player_id === PID && JSON.stringify(calls[0].body.p_ids) === '[11]', '整合：按「關閉」→ 通知資料庫（MF_dismiss_messages，編號 11）：' + JSON.stringify(calls));
  ok(server.messages[PID][0].reply.dismissed === true, '整合：假資料庫裡這則回覆被標成已讀');
  ok(!navBtn.cls.has('has-msg') && badge.hidden === true, '整合：關閉後紅點熄掉');
  calls.length = 0; dlgs.length = 0;
  await M.checkOnLoad();
  ok(calls.length === 0 && dlgs.length === 0, '整合：快取沒過期時再開主選單：不連網、不再跳彈窗（已讀有記進快取）');
  // 開發者修改回覆之後：資料庫把已讀清掉，玩家下次（快取過期）又會被提醒
  server.messages[PID][0].reply = { id: 11, body: '改成這樣說', at: '2026-12-05T08:00:00+00:00', dismissed: false };
  const c9 = JSON.parse(mem.get(T.KEY_MSGS)); c9.at = 0; mem.set(T.KEY_MSGS, JSON.stringify(c9));
  M = loadMessages(LB); await M.checkOnLoad();
  ok(dlgs.length === 1 && dlgs[0].root.find('msg-body')[0].text === '改成這樣說', '整合：開發者修改過回覆（資料庫把已讀清掉）→ 下次又會跳出新的內容');

  // ═══ 13. 回歸：剛看過主選單，開發者才回覆，玩家馬上重新打開主選單 → 要看到新訊息（不能被「5 分鐘快取」擋住）═══
  //   （使用者實測：後台回覆之後重新開 index.html 沒有彈窗——因為幾分鐘前開主選單時存的快取還沒過期，用的是「還沒有回覆」的舊結果）
  reset(); mem.set(T.KEY_ANON, JSON.stringify(ANON)); logIn();
  server.messages[PID][0].reply = null;                                         // 一開始還沒有任何回覆
  M = loadMessages(LB); await M.checkOnLoad();
  ok(dlgs.length === 0 && LB.cachedMyMessages().unseen === 0, '回歸：第一次開主選單，還沒有回覆 → 不跳彈窗（快取存好了）');
  server.messages[PID][0].reply = { id: 21, body: '剛剛才回覆的', at: '2026-12-03T05:56:55+00:00', dismissed: false };
  calls.length = 0;
  M = loadMessages(LB); await M.checkOnLoad();
  ok(calls.length === 0 && dlgs.length === 0, '回歸：幾秒鐘內又重新開（來回切換頁面）→ 不重複連網（MSG_LOAD_TTL_MS 之內用快取）');
  const cs = JSON.parse(mem.get(T.KEY_MSGS)); cs.at = Date.now() - 30 * 1000; mem.set(T.KEY_MSGS, JSON.stringify(cs));      // 快取是 30 秒前存的（仍在 5 分鐘內）
  calls.length = 0;
  M = loadMessages(LB); await M.checkOnLoad();
  ok(calls.filter(c => c.name === 'MF_get_my_messages').length === 2, '回歸：打開主選單一定重抓（快取超過 MSG_LOAD_TTL_MS 就不用，即使還沒到 5 分鐘）');
  ok(dlgs.length === 1 && dlgs[0].root.find('msg-body')[0].text === '剛剛才回覆的' && navBtn.cls.has('has-msg'), '回歸：重新開主選單 → 跳出「新訊息」，看到剛才的回覆＋紅點');
  const cs2 = JSON.parse(mem.get(T.KEY_MSGS)); cs2.at = Date.now() - 30 * 1000; mem.set(T.KEY_MSGS, JSON.stringify(cs2));
  calls.length = 0;
  const bt0 = await LB.myMessages();
  ok(calls.length === 0 && bt0.items.length === 3, '回歸：其他地方（沒指定時間）仍用 5 分鐘快取：30 秒前的快取不重抓');

  // 別的彈窗開著：不打斷，等它關掉再跳（以前直接放棄，只剩紅點，玩家根本不知道有訊息）
  reset(); mem.set(T.KEY_ANON, JSON.stringify(ANON)); logIn();
  M = loadMessages(LB); dlgOpenOnPage = true;
  let waits = 0; waitImpl = () => { waits++; if (waits === 6) dlgOpenOnPage = false; return Promise.resolve(); };      // 第 6 次等待時，別的彈窗關掉了
  await M.checkOnLoad();
  ok(dlgs.length === 1 && dlgs[0].root.find('msg-card').length === 1 && waits === 6 + 0, '別的彈窗先開著 → 不打斷；它關掉之後才跳「新訊息」（等了 ' + waits + ' 次）');
  // 等的時候玩家自己打開了「我的訊息」（已經把新回覆標成已讀）→ 彈窗就不用再跳
  reset(); mem.set(T.KEY_ANON, JSON.stringify(ANON)); logIn();
  M = loadMessages(LB); dlgOpenOnPage = true; waits = 0;
  waitImpl = () => { waits++; if (waits === 3) LB.dismissMessages([{ pid: PID, id: 11 }]); if (waits === 6) dlgOpenOnPage = false; return Promise.resolve(); };
  await M.checkOnLoad(); await sleep(20);
  ok(dlgs.length === 0, '等別的彈窗關掉的時候，那則已經被標成已讀了 → 不再跳（用最新的快取重算，不是用等之前的舊清單）');
  // 一直有彈窗開著：最多等一分鐘就放棄，不無限等下去
  reset(); mem.set(T.KEY_ANON, JSON.stringify(ANON)); logIn();
  M = loadMessages(LB); dlgOpenOnPage = true; waits = 0; waitImpl = () => { waits++; return Promise.resolve(); };
  await M.checkOnLoad();
  ok(dlgs.length === 0 && waits > 10 && waits < 200 && navBtn.cls.has('has-msg'), '一直有彈窗開著：等有限次數就放棄（等了 ' + waits + ' 次），只亮紅點');
  waitImpl = () => Promise.resolve();

  say(bad ? '\n' + bad + ' 項失敗（共 ' + total + ' 項）' : 'ALL PASS (' + total + ' checks)');
  process.exit(bad ? 1 : 0);
})();
