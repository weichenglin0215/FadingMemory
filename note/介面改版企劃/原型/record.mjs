// 錄影：node record.mjs "paint.html?rec" demo_paint.js 輸出檔名 [場景] [只錄前幾秒]
//   示範腳本要定義 window.DEMO(場景) → 回傳 function* 產生器；每 yield 一次＝前進 1/60 秒。一格一格畫，所以影片永遠順，跟電腦快慢無關。
//   影片是 30 fps；--strip 檔名.png 會另外存一張「每隔幾秒一格」的連環圖，方便檢查。
import { connect, sleep } from '../../../test/reaction/cdp.mjs';
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const argv = process.argv.slice(2), si = argv.indexOf('--strip'), strip = si >= 0 ? argv.splice(si, 2)[1] : '';
const [page, demo, name, scene = '', limit = '999'] = argv, here = p => fileURLToPath(new URL(p, import.meta.url));
const out = here('影片/' + name + '.mp4'), c = await connect(), t0 = Date.now(); let n = 0, ff;
try {
  await c.send('Page.enable');
  await c.send('Emulation.setDeviceMetricsOverride', { width: 500, height: 850, deviceScaleFactor: 1.44, mobile: false });
  await c.send('Page.addScriptToEvaluateOnNewDocument', { source: 'window.__err=[];addEventListener("error",e=>__err.push(e.message))' });
  await c.send('Page.navigate', { url: new URL(page, import.meta.url).href }); await sleep(1500);
  const err = await c.evalJs('__err'); if (err.length) throw new Error(err.join('\n'));
  await c.evalJs(fs.readFileSync(here(demo), 'utf8') + `;window.__g=DEMO(${JSON.stringify(scene)});1`);
  // 手指圖示：示範時顯示「手指在哪裡」
  await c.evalJs(`(()=>{const f=document.createElement('div');f.style.cssText='position:absolute;width:56px;height:56px;margin:-28px;border-radius:50%;border:4px solid #fff;background:#fff4;box-shadow:0 2px 8px #0009;z-index:99;display:none;pointer-events:none';document.querySelector('#st').append(f);window.finger=(x,y,down)=>{if(x==null){f.style.display='none';return}f.style.display='';f.style.left=x+'px';f.style.top=y+'px';f.style.transform=down?'scale(.8)':'';f.style.background=down?'#fff8':'#fff3'}})()`);
  ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=720:1224', '-c:v', 'libx264', '-crf', '20', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise(r => ff.on('close', r));
  for (; n < limit * 30; n++) {
    if (await c.evalJs('(()=>{for(let i=0;i<2;i++)if(__g.next().done)return true;return false})()')) break;
    const s = await c.send('Page.captureScreenshot', { format: 'jpeg', quality: 93, optimizeForSpeed: true });
    if (!ff.stdin.write(Buffer.from(s.data, 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); await done;
  console.log(name, (n / 30).toFixed(1) + ' 秒', (fs.statSync(out).size / 1e6).toFixed(1) + ' MB', '花', ((Date.now() - t0) / 1000).toFixed(0) + ' 秒', JSON.stringify(await c.evalJs('window.DEMO_LOG||null')));
} catch (e) { console.log(name, '錯誤', e.message); if (ff) ff.stdin.end(); } finally { c.close(); }
if (strip && n) { const k = 12; spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', out, '-vf', `fps=${k}/${(n / 30).toFixed(2)},scale=330:-1,tile=6x2`, '-frames:v', '1', strip], { stdio: 'inherit' }); }
