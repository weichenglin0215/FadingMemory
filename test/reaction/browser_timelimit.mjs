// 「時間限制」驗證（V1.58.0）：每一款遊戲都要有時間限制，時間到一定要能結束，玩家不會卡住。
//   做法：用 Reaction.kit.timeScale（測試用旋鈕，kit.countdown 的所有倒數乘上它）把倒數縮短成 1%，
//         開一款遊戲、什麼都不做，等「時間到」——必須在 MAX_WAIT 毫秒內跳出結算卡片，而且全程沒有 JS 錯誤。
//   前置：先把專案用本機伺服器開起來（例如 python -m http.server 8900），並設環境變數 FM_PORT=8900。
//   用法：
//     node test/reaction/browser_timelimit.mjs                 驗證「這次補上時間限制」的全部遊戲
//     node test/reaction/browser_timelimit.mjs bread cups      只驗證指定幾款
//     SCALE=0.02 node test/reaction/browser_timelimit.mjs      改縮短倍率（預設 0.01）
//   每款遊戲印一行：OK／FAIL、花了幾秒、結算卡片的文字（前 40 字）。
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { connect, sleep } from './cdp.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const PORT = Number(process.env.FM_PORT) || 8743;
const SCALE = Number(process.env.SCALE) || 0.01;
const MAX_WAIT = Number(process.env.MAX_WAIT) || 60000;

// 這次補上時間限制的遊戲（不含「自己控制節奏」的遊戲）；新遊戲要有時間限制，也請加進這個清單
export const LIST = [
  'sudoku4', 'sudoku6e', 'sudoku6m', 'sudoku9e', 'sudoku9m', 'sudoku9h', 'sandwich', 'takuzu', 'nim', 'timetable', 'magicsq', 'sumdel',
  'tianji', 'fifteen', 'piggybank', 'numline', 'colorrecall', 'stackup', 'bridge', 'twobags', 'halfcrowd', 'dough', 'eyebrow',
  'diff', 'curves', 'mirror', 'bounce', 'spot', 'shapes', 'bread', 'cake', 'mixcolor', 'matchcolor', 'cups', 'paint', 'backnum',
  'hangpic', 'chicks', 'followme', 'area', 'samelen', 'halfvol', 'rightangle', 'blindcircle', 'stamp'
];

const ids = process.argv.slice(2).length ? process.argv.slice(2) : LIST;

// 開一款遊戲：載入頁面 → 換上假的排行榜資料庫 → 縮短倒數 → 按「下一步」「開始挑戰」進遊戲
async function openShort(cdp, id) {
  await cdp.send('Page.navigate', { url: 'http://localhost:' + PORT + '/reaction.html?game=' + id + '&t=' + Date.now() });
  for (let i = 0; i < 200; i++) {
    const ok = await cdp.evalJs('!!(window.Reaction && Reaction.current && document.readyState === "complete" && window.Leaderboard && Reaction.kit && document.querySelector(".dlg"))').catch(() => false);
    if (ok) break;
    await sleep(100);
  }
  const fake = fs.readFileSync(path.join(ROOT, 'test/leaderboard/fake_backend.js'), 'utf8');
  await cdp.evalJs('(function(){ try { (0, eval)(' + JSON.stringify(fake) + '); window.__fake.latency = 5; window.__fake.seed(' + JSON.stringify(id) + ', 0); window.__fake.loginAs("測試"); } catch (e) { } })()');
  await cdp.evalJs('Reaction.kit.timeScale = ' + SCALE + '; window.__errs = []; window.addEventListener("error", function (e) { window.__errs.push(String(e.message)); }); window.addEventListener("unhandledrejection", function (e) { window.__errs.push("promise: " + (e.reason && e.reason.message || e.reason)); }); 1');
  await cdp.evalJs(`(async function(){
    var btn = function (t) { return [].slice.call(document.querySelectorAll('button')).filter(function (b) { return b.textContent.trim() === t; })[0]; };
    if (btn('下一步')) { btn('下一步').click(); await new Promise(function (r) { setTimeout(r, 300); }); }
    if (btn('開始挑戰')) btn('開始挑戰').click();
  })()`);
}

const rows = [];
const cdp = await connect();
try {
  await cdp.send('Page.enable'); await cdp.send('Runtime.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 500, height: 850, deviceScaleFactor: 1, mobile: false });
  for (const id of ids) {
    const row = { id, ok: false };
    try {
      await openShort(cdp, id);
      const t0 = Date.now();
      let txt = null;
      while (Date.now() - t0 < MAX_WAIT) {
        txt = await cdp.evalJs('(function(){ var c = document.querySelector(".dlg--result[data-sfx] .dlg__card"); return c ? c.innerText : null; })()').catch(() => null);
        if (txt) break;
        await sleep(300);
      }
      row.sec = ((Date.now() - t0) / 1000).toFixed(1);
      row.txt = txt ? txt.replace(/\s+/g, ' ').slice(0, 44) : '';
      row.errs = await cdp.evalJs('window.__errs || []');
      // 時間橫條：結算時應該停在整條紅色（遊戲有時間橫條才檢查）；沒有時間橫條的遊戲（noTimer）不會出現在這個清單
      row.bar = await cdp.evalJs('(function(){ var f = document.querySelector(".ld-time__fill"); return f ? f.style.transform : null; })()');
      row.ok = !!txt && row.errs.length === 0;
    } catch (e) { row.err = String(e.message || e).slice(0, 100); }
    rows.push(row);
    console.log((row.ok ? 'OK   ' : 'FAIL ') + id.padEnd(12) + ' ' + (row.sec || '-').padStart(5) + 's  bar=' + String(row.bar).padEnd(7) + ' ' + (row.txt || '(沒有結算卡片)') + (row.errs && row.errs.length ? '  JS錯誤：' + row.errs.join(';').slice(0, 120) : '') + (row.err ? '  ' + row.err : ''));
  }
} finally { cdp.close(); }
const bad = rows.filter(r => !r.ok);
console.log('\n' + (bad.length ? bad.length + ' 款沒有在時間到時結束：' + bad.map(r => r.id).join('、') : '全部 ' + rows.length + ' 款：時間到就結束、沒有 JS 錯誤'));
process.exitCode = bad.length ? 1 : 0;
