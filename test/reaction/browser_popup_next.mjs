// 瀏覽器實測：主選單打開「選一個想玩的遊戲」時的推薦彈窗，五種輪流＋「下一則」按鈕（V1.63.1.0）。用無頭 Chrome 開真的 index.html：
//   一、第一個跳出來的是「來都來了」（新玩家從它開始）；彈窗下方有「下一則」「關閉」兩顆左右並排的按鈕
//   二、連按「下一則」：來都來了 → 阿嬤都比你厲害 → 從從容容 → 最新遊戲 → 玩家最愛 → 繞回來都來了；每一種的標題、格子數、右上角表情與標籤都對
//   三、「最新遊戲」：新上架的排前面（✨新上架）、改版的在後面（🔧改版了）；「玩家最愛」：依貝氏平均排名（🏆第 1 名、❤️其他、標籤是平均星數）
//   四、按「下一則」會把這一種記成「上一次跳出的」（localStorage fm.menu.popup），下次打開接在它後面
//   五、其他種類都沒資料：按「下一則」提示「目前沒有其他推薦了」、按鈕停用；按「關閉」彈窗消失
// 資料都是測試裡自己塞的（排行榜、五星評價平均、最新遊戲清單），不連網路。
// 用法：node test/reaction/browser_popup_next.mjs [埠號] [截圖資料夾]   （先在專案根目錄開本機伺服器：python -m http.server 埠號；埠號預設 8743，也可以用環境變數 FM_PORT）
import { connect, sleep } from './cdp.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const PORT = process.argv[2] || process.env.FM_PORT || '8743';
const OUT = process.argv[3] || path.join(os.tmpdir(), 'fm-popup-next');
fs.mkdirSync(OUT, { recursive: true });
let bad = 0, total = 0;
const ok = (c, m) => { total++; if (!c) { bad++; console.log('FAIL', m); } };
const cdp = await connect();
const js = (e) => cdp.evalJs(e);
const jsj = async (e) => JSON.parse(await js('JSON.stringify(' + e + ')'));
const waitFor = async (expr, ms) => { for (let t = 0; t < (ms || 10000); t += 100) { if (await js(expr)) return true; await sleep(100); } return false; };
const mouse = (type, x, y) => cdp.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
const rectOf = (sel, i) => jsj(`(function () { var e = document.querySelectorAll(${JSON.stringify(sel)})[${i || 0}]; if (!e) return null; var r = e.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2 }; })()`);
async function click(sel, i) { const r = await rectOf(sel, i); if (!r) throw new Error('找不到 ' + sel); await mouse('mousePressed', r.x, r.y); await mouse('mouseReleased', r.x, r.y); }
async function shot(name) { const r = await cdp.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(OUT, name + '.png'), Buffer.from(r.data, 'base64')); }
const popupInfo = () => jsj(`(function () {
  var d = document.querySelector('.dlg--grandma'); if (!d) return null;
  var cells = [].map.call(d.querySelectorAll('.game-cell'), function (c) {
    var h = c.querySelector('.game-cell__heart'), t = c.querySelector('.game-cell__rank');
    return { id: c.getAttribute('data-id'), heart: h ? h.textContent : '', tag: t ? t.textContent.replace(/\\s+/g, '') : '', aria: c.getAttribute('aria-label') };
  });
  var btns = [].map.call(d.querySelectorAll('.dlg__btns .btn'), function (b) { var r = b.getBoundingClientRect(); return { text: b.textContent, disabled: b.disabled, top: Math.round(r.top), left: Math.round(r.left), w: Math.round(r.width) }; });
  return { title: d.querySelector('.dlg__title').textContent, cls: d.className, cells: cells, btns: btns, stored: UI.store.get('fm.menu.popup', null) };
})()`);
const BTN_NEXT = '.dlg--grandma .dlg__btns .btn:nth-child(1)', BTN_CLOSE = '.dlg--grandma .dlg__btns .btn:nth-child(2)';

try {
  await cdp.send('Page.enable'); await cdp.send('Runtime.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 500, height: 850, deviceScaleFactor: 1, mobile: false });
  await cdp.send('Page.navigate', { url: 'about:blank' }); await sleep(300);
  await cdp.send('Page.navigate', { url: 'http://localhost:' + PORT + '/index.html?t=' + Date.now() });
  await waitFor('!!window.FMMenu && !!window.Rating && !!window.FMPlays && !!window.Leaderboard && !!document.getElementById("mode-reaction")');
  // ── 準備測試資料（要在頁面載入 0.6 秒後的背景抓取之前做完）──
  const ids = await jsj('FMMenu.GAME_CELLS.map(function (c) { return c.id; })');
  const FAV = { [ids[10]]: [4.8, 40], [ids[11]]: [4.8, 120], [ids[12]]: [4.2, 80], [ids[13]]: [5, 2], [ids[14]]: [4.6, 25], [ids[15]]: [3.8, 60], [ids[16]]: [4.4, 15], [ids[17]]: [4.1, 9] };
  await js(`(function () {
    localStorage.clear();
    /* 五星評價的平均（快取剛存好，三小時內不連網） */
    localStorage.setItem('fm.rate.stats', JSON.stringify({ at: Date.now(), data: ${JSON.stringify(FAV)} }));
    /* 排行榜：不連網。阿嬤：被超越 3 款；從從容容：世界名次 3 款 */
    Leaderboard.rpc = function () { return Promise.resolve({ ok: false, error: 'offline' }); };
    Leaderboard.overtaken = function () { return Promise.resolve([{ game_id: 'spot', rank: 4 }, { game_id: 'drop', rank: 9 }, { game_id: 'speed', rank: 12 }]); };
    Leaderboard.cachedMyRanks = function () { return [{ game_id: 'spot', rank: 1 }, { game_id: 'speed', rank: 2 }, { game_id: 'drop', rank: 5 }]; };
    Leaderboard.myRanks = function () { return Promise.resolve(Leaderboard.cachedMyRanks()); };
    /* 最新遊戲清單換成固定的（日期用今天往前推，不管電腦的日期是哪天）：4 款新上架、4 款改版 */
    var t = Date.now(), day = function (n) { return FMPlays.localDay(t - n * 86400000); };
    FMMenu.NEWEST.splice(0, FMMenu.NEWEST.length,
      { id: '${ids[20]}', kind: 'new', date: day(1), ver: 'V9' }, { id: '${ids[21]}', kind: 'new', date: day(2), ver: 'V9' },
      { id: '${ids[22]}', kind: 'new', date: day(3), ver: 'V9' }, { id: '${ids[23]}', kind: 'new', date: day(4), ver: 'V9' },
      { id: '${ids[30]}', kind: 'upd', date: day(1), ver: 'V9' }, { id: '${ids[31]}', kind: 'upd', date: day(1), ver: 'V9' },
      { id: '${ids[32]}', kind: 'upd', date: day(2), ver: 'V9' }, { id: '${ids[33]}', kind: 'upd', date: day(2), ver: 'V9' });
  })()`);

  // ═══ 一、第一個跳出來的 ═══
  await click('#mode-reaction');
  ok(await waitFor('!!document.querySelector(".dlg--grandma")', 8000), '打開選單後跳出推薦彈窗');
  await sleep(500);
  let p = await popupInfo();
  ok(p && p.title === '來都來了，快開一局' && /dlg--comeon/.test(p.cls), '新玩家第一個是「來都來了」：' + (p && p.title));
  ok(p.cells.length === 6 && p.cells.every(c => c.heart === '🆕'), '格子 6 款、都是「沒玩過」🆕');
  ok(p.btns.length === 2 && p.btns[0].text === '下一則' && p.btns[1].text === '關閉', '下方兩顆按鈕：「下一則」「關閉」：' + p.btns.map(b => b.text));
  ok(p.btns[0].top === p.btns[1].top && p.btns[0].left < p.btns[1].left && p.btns[0].w > 80 && p.btns[1].w > 80, '兩顆按鈕左右並排、寬度夠按（' + p.btns.map(b => b.w + 'px') + '）');
  ok(p.stored === 'comeon', '記下「上一次跳出的」＝comeon');
  await shot('1_comeon');

  // ═══ 二、連按「下一則」，五種繞一圈 ═══
  const expected = [
    ['阿嬤都比你厲害', 'grandma', 3], ['從從容容、游刃有餘', 'master', 3], ['最新遊戲', 'newest', 6], ['玩家最愛', 'fav', 6], ['來都來了，快開一局', 'comeon', 6]
  ];
  const seen = {};
  for (const [title, kind, n] of expected) {
    await click(BTN_NEXT); await sleep(600);
    p = await popupInfo();
    seen[kind] = p;
    ok(p && p.title === title, '按「下一則」→ ' + title + '（實際 ' + (p && p.title) + '）');
    ok(p && p.cells.length === n, title + '：格子 ' + n + ' 款（實際 ' + (p && p.cells.length) + '）');
    ok(p && p.stored === kind, title + '：記成「上一次跳出的」＝' + kind);
    ok(p && p.btns.length === 2 && p.btns[0].text === '下一則' && !p.btns[0].disabled, title + '：「下一則」按鈕還在、可以按');
    ok(await js('document.querySelectorAll(".dlg--grandma").length') === 1, title + '：畫面上只有一個推薦彈窗（舊的有關掉）');
    if (kind !== 'comeon') await shot('2_' + kind);
  }
  ok(seen.grandma.cells.map(c => c.id).join() === 'spot,drop,speed' && seen.grandma.cells.every(c => c.heart === '💔'), '阿嬤：被超越的三款、💔：' + seen.grandma.cells.map(c => c.id));
  ok(seen.master.cells.map(c => c.id).join() === 'spot,speed,drop' && seen.master.cells[0].heart === '👑' && seen.master.cells[1].heart === '😎', '從從容容：依名次、第 1 名 👑：' + seen.master.cells.map(c => c.id + c.heart));

  // ═══ 三、最新遊戲、玩家最愛的內容 ═══
  const nw = seen.newest;
  ok(nw.cells.slice(0, 3).every(c => c.heart === '✨' && /新上架/.test(c.tag)) && nw.cells.slice(3).every(c => c.heart === '🔧' && /改版了/.test(c.tag)), '最新遊戲：前 3 款 ✨新上架、後 3 款 🔧改版了：' + nw.cells.map(c => c.heart + c.tag));
  ok(nw.cells.slice(0, 3).map(c => c.id).join() === [ids[20], ids[21], ids[22]].join(), '新上架挑最新的三款（1、2、3 天前）：' + nw.cells.slice(0, 3).map(c => c.id));
  ok(nw.cells.slice(3).every(c => [ids[30], ids[31], ids[32], ids[33]].includes(c.id)), '改版的是清單裡那幾款');
  ok(nw.cells.slice(0, 3).every(c => /天前新上架|今天新上架/.test(c.aria)), '螢幕閱讀的文字：幾天前上架：' + nw.cells[0].aria);
  const fv = seen.fav, expFav = await jsj('FMMenu.favItems().map(function (x) { return x.cell.id; })');
  ok(fv.cells.map(c => c.id).join() === expFav.join(), '玩家最愛：順序跟 FMMenu.favItems 一致：' + fv.cells.map(c => c.id.slice(0, 5)).join());
  ok(fv.cells[0].heart === '🏆' && fv.cells.slice(1).every(c => c.heart === '❤️'), '玩家最愛：第 1 名 🏆、其他 ❤️');
  ok(fv.cells.every(c => /^★\d\.\d$/.test(c.tag)), '玩家最愛：標籤是平均星數：' + fv.cells.map(c => c.tag));
  ok(fv.cells[0].id === ids[11] && fv.cells[1].id === ids[10], '兩款都是 4.8 顆，評價 120 次的排在 40 次的前面（次數多又平均高排前面）：' + fv.cells.slice(0, 2).map(c => c.id));
  ok(!fv.cells.some(c => c.id === ids[13]), '只有 2 次評價的（5 顆星）不列入');
  ok(fv.cells.every(c => /玩家最愛第 \d 名，平均 \d\.\d 顆星，\d+ 次評價/.test(c.aria)), '螢幕閱讀的文字：第幾名、平均、次數：' + fv.cells[0].aria);

  // ═══ 四、點格子直接進那款遊戲 ═══
  ok(await js('(function () { var c = document.querySelector(".dlg--grandma .game-cell"); return !!c && c.getAttribute("data-id") === "' + p.cells[0].id + '"; })()'), '格子有 data-id，點下去進那款遊戲');

  // ═══ 五、其他種類都沒資料 ═══
  await click(BTN_CLOSE); await sleep(300);
  ok(await js('!document.querySelector(".dlg--grandma")'), '按「關閉」：彈窗消失');
  await js(`(function () {
    Leaderboard.overtaken = function () { return Promise.resolve([]); };
    Leaderboard.cachedMyRanks = function () { return []; }; Leaderboard.myRanks = function () { return Promise.resolve([]); };
    FMMenu.NEWEST.splice(0, FMMenu.NEWEST.length);
    localStorage.setItem('fm.rate.stats', JSON.stringify({ at: Date.now(), data: {} }));
    UI.store.set('fm.menu.popup', 'fav');                  /* 上一次是 fav → 這次從 comeon 開始 */
  })()`);
  await click('#game-dlg .bar__back'); await sleep(400);     // 用「返回」關掉列表，再按「秒反應」重新打開（會重新找要跳哪一種）
  await click('#mode-reaction');
  ok(await waitFor('!!document.querySelector(".dlg--grandma")', 8000), '重新打開列表又跳出推薦彈窗（只剩「來都來了」有資料）');
  await sleep(500);
  p = await popupInfo();
  ok(p && p.title === '來都來了，快開一局', '上一次是玩家最愛 → 這次從來都來了開始：' + (p && p.title));
  await click(BTN_NEXT); await sleep(1500);
  p = await popupInfo();
  ok(p && p.title === '來都來了，快開一局', '其他四種都沒資料：留在原本的彈窗');
  ok(p && p.btns[0].disabled && /沒有其他推薦/.test(p.btns[0].text), '「下一則」變成停用的「沒有其他推薦了」：' + (p && p.btns[0].text));
  ok(await js('!!document.querySelector(".dlg-toast")'), '畫面下方有提示「目前沒有其他推薦了」');
  await shot('5_nomore');
  await click(BTN_CLOSE); await sleep(300);
  ok(await js('!document.querySelector(".dlg--grandma")'), '按「關閉」：彈窗消失');
} catch (e) {
  bad++; console.log('ERROR', e && e.stack || e);
} finally { cdp.close(); }
console.log(bad ? 'FAILED ' + bad + ' / ' + total : 'ALL PASS ' + total + ' checks（截圖在 ' + OUT + '）');
process.exit(bad ? 1 : 0);
