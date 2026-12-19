// 看一張圖：node shot.mjs "paint.html?rec" 輸出.png "頁面裡先執行的 JS（可省略）"
import { connect, sleep } from '../../../test/reaction/cdp.mjs';
import fs from 'node:fs';
const [page, out, js] = process.argv.slice(2), c = await connect();
try {
  await c.send('Page.enable');
  await c.send('Emulation.setDeviceMetricsOverride', { width: 500, height: 850, deviceScaleFactor: 1.5, mobile: false });
  await c.send('Page.addScriptToEvaluateOnNewDocument', { source: 'window.__err=[];addEventListener("error",e=>__err.push(e.message))' });
  await c.send('Page.navigate', { url: new URL(page, import.meta.url).href }); await sleep(1500);
  const err = await c.evalJs('__err'); if (err.length) console.log('頁面錯誤', err.join('\n'));
  if (js) console.log(JSON.stringify(await c.evalJs(fs.existsSync(js) ? fs.readFileSync(js, 'utf8') : js)));
  fs.writeFileSync(out, Buffer.from((await c.send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
} catch (e) { console.log('錯誤', e.message); } finally { c.close(); }
