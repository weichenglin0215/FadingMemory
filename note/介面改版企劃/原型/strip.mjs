// 快速檢查流體場景（不錄影）：node strip.mjs 輸出資料夾 場景,場景… 秒,秒,秒…  → 每個場景一張連環圖＋數據
import { connect, sleep } from '../../../test/reaction/cdp.mjs';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
const [dir, list, secs, page = 'liquid.html', obj = 'LIQ'] = process.argv.slice(2), T = secs.split(',').map(Number);
await Promise.all(list.split(',').map(async s => {
  const c = await connect();
  try {
    await c.send('Page.enable'); await c.send('Emulation.setDeviceMetricsOverride', { width: 500, height: 850, deviceScaleFactor: 1, mobile: false });
    await c.send('Page.addScriptToEvaluateOnNewDocument', { source: 'window.__err=[];addEventListener("error",e=>__err.push(e.message))' });
    await c.send('Page.navigate', { url: new URL(`${page}?rec&s=${s}`, import.meta.url).href }); await sleep(1500);
    const err = await c.evalJs('__err'); if (err.length) throw new Error(err.join('\n').slice(0, 900));
    let now = 0; const log = [];
    for (let i = 0; i < T.length; i++) {
      const ms = await c.evalJs(`(()=>{const a=performance.now();let n=0;while(${obj}.t()<${T[i]}){${obj}.frame(1/60);n++}return +((performance.now()-a)/Math.max(1,n)).toFixed(1)})()`);
      log.push(ms + 'ms ' + await c.evalJs(`JSON.stringify(${obj}.S().stats?${obj}.S().stats():{})`));
      fs.writeFileSync(`${dir}/st_${s}_${i}.jpg`, Buffer.from((await c.send('Page.captureScreenshot', { format: 'jpeg', quality: 90 })).data, 'base64'));
    }
    spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', `${dir}/st_${s}_%d.jpg`, '-vf', `scale=330:-1,tile=${T.length}x1`, '-frames:v', '1', `${dir}/st_${s}.png`], { stdio: 'inherit' });
    console.log(s, log.join(' | '));
  } catch (e) { console.log(s, '錯誤', e.message); } finally { c.close(); }
}));
