// 盤點每一款遊戲「畫面上方」的版面與時間條（V1.58 起，用來找出沒有時間限制、時間條不在上方的遊戲）。
//   前置：先把專案用本機伺服器開起來（例如  python -m http.server 8900），並設環境變數 FM_PORT=8900。
//   用法：
//     node test/reaction/audit_top.mjs                 全部遊戲，輸出 JSON 到 --out（預設 scratch/audit_top.json）並印出摘要
//     node test/reaction/audit_top.mjs speed spot      只跑指定幾款
//   每款遊戲：開局之後等 WAIT 毫秒，連續取兩次樣（相隔 SAMPLE 毫秒），記下
//     · 畫面（#screen）第一層子元素的 class、位置、高度（看標題列、時間條、說明文字的順序與間距）
//     · 時間條（.ld-time／.rx-timebar）有沒有、在畫面的哪裡（上／下）、填滿的寬度有沒有變（有沒有在倒數）
//   這只是「盤點」，判斷哪些款該有時間限制還是要看遊戲本身的規則。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { connect, sleep, openGame } from './cdp.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const PORT = Number(process.env.FM_PORT) || 8743;
const args = process.argv.slice(2);
const listIdx = args.indexOf('--list'); if (listIdx >= 0) args.splice(listIdx, 1);
const outIdx = args.indexOf('--out');
const OUT = outIdx >= 0 ? args.splice(outIdx, 2)[1] : null;
const partIdx = args.indexOf('--part');
const PART = partIdx >= 0 ? args.splice(partIdx, 2)[1].split('/').map(Number) : null;   // --part 2/4：只跑全部遊戲裡「第 2 份（共 4 份）」，可以同時開好幾個行程加快
const WAIT = Number(process.env.WAIT) || 1800, SAMPLE = Number(process.env.SAMPLE) || 1200;

const probe = `(function () {
  var scr = document.getElementById('screen'), sr = scr.getBoundingClientRect();
  function rect(el) { var r = el.getBoundingClientRect(); return { top: Math.round(r.top - sr.top), h: Math.round(r.height), left: Math.round(r.left - sr.left), w: Math.round(r.width) }; }
  var kids = [].slice.call(scr.children).map(function (el) { var r = rect(el); return { cls: (el.className && el.className.baseVal != null ? el.className.baseVal : el.className) || el.tagName, top: r.top, h: r.h, txt: (el.textContent || '').trim().slice(0, 24) }; });
  var bars = [].slice.call(scr.querySelectorAll('.ld-time, .rx-timebar')).map(function (el) {
    var f = el.querySelector('[class*="fill"]') || el.firstElementChild; var r = rect(el);
    return { cls: el.className, top: r.top, h: r.h, w: r.w, fillW: f ? Math.round(f.getBoundingClientRect().width) : null };
  });
  return { sh: Math.round(sr.height), kids: kids, bars: bars, over: !!document.querySelector('.dlg--result') };
})()`;

(async () => {
  const cdp = await connect();
  try {
    await cdp.send('Page.enable'); await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 500, height: 850, deviceScaleFactor: 1, mobile: false });
    await cdp.send('Page.navigate', { url: 'http://localhost:' + PORT + '/reaction.html?game=speed&t=' + Date.now() });
    for (let i = 0; i < 100; i++) { if (await cdp.evalJs('document.readyState === "complete" && !!window.Reaction').catch(() => false)) break; await sleep(100); }
    // boot.js 是動態載入各遊戲檔案：要等「遊戲清單長度不再增加（連續 3 秒一樣）」才取得完整的 id 清單
    let ids = args;
    if (!ids.length) {
      let last = -1, same = 0;
      for (let i = 0; i < 300 && same < 15; i++) {
        const n = await cdp.evalJs('window.Reaction && typeof Reaction.list === "function" ? Reaction.list().length : 0').catch(() => 0);
        if (n > 100 && n === last) same++; else same = 0;
        last = n; await sleep(200);
      }
      ids = await cdp.evalJs('Reaction.list().map(function (g) { return g.id; })');
      if (listIdx >= 0) { console.log(ids.join(String.fromCharCode(10))); return; }
    }
    if (PART) ids = ids.filter((_, i) => i % PART[1] === PART[0] - 1);
    const rows = [];
    for (const id of ids) {
      const row = { id };
      try {
        await openGame(cdp, id, { port: PORT, root: ROOT });
        await sleep(WAIT);
        const a = await cdp.evalJs(probe);
        // 環境變數 SHOTS=資料夾：把畫面上方 320 像素存成 <id>.png（改版前後拿來對照）
        if (process.env.SHOTS) {
          fs.mkdirSync(process.env.SHOTS, { recursive: true });
          const shot = await cdp.send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 500, height: 330, scale: 1 } });
          fs.writeFileSync(path.join(process.env.SHOTS, id + '.png'), Buffer.from(shot.data, 'base64'));
        }
        await sleep(SAMPLE);
        const b = await cdp.evalJs(probe);
        row.name = await cdp.evalJs('Reaction.current && Reaction.current.name');
        row.a = a; row.b = b;
        row.moving = a.bars.some((x, i) => b.bars[i] && x.fillW !== b.bars[i].fillW);
      } catch (e) { row.err = String(e.message || e).slice(0, 120); }
      rows.push(row);
      console.log(id.padEnd(14) + (row.err ? 'ERR ' + row.err : (row.name || '').padEnd(8) + ' bars=' + row.a.bars.length + ' moving=' + row.moving + ' kids=' + row.a.kids.map(k => k.cls.toString().split(' ')[0] + '@' + k.top).join(',')));
    }
    if (OUT) fs.writeFileSync(OUT, JSON.stringify(rows, null, 1));
  } finally { cdp.close(); }
})();
