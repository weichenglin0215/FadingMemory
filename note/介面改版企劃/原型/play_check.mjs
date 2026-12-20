// 真滑鼠操作檢查＋量每格花多久：node play_check.mjs 截圖資料夾
import { connect, sleep } from '../../../test/reaction/cdp.mjs';
import fs from 'node:fs';
const dir = process.argv[2], out = {};
const one = async (page, name, path, expr, bench) => {
  const c = await connect();
  try {
    await c.send('Page.enable'); await c.send('Emulation.setDeviceMetricsOverride', { width: 500, height: 850, deviceScaleFactor: 1, mobile: false });
    await c.send('Page.addScriptToEvaluateOnNewDocument', { source: 'window.__err=[];addEventListener("error",e=>__err.push(e.message))' });
    await c.send('Page.navigate', { url: new URL(page, import.meta.url).href }); await sleep(2500);
    const before = await c.evalJs(expr), m = (type, p) => c.send('Input.dispatchMouseEvent', { type, x: p[0], y: p[1], button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
    await m('mousePressed', path[0]); for (const p of path) { await m('mouseMoved', p); await sleep(60); }
    const after = await c.evalJs(expr);
    fs.writeFileSync(`${dir}/pl_${name}.jpg`, Buffer.from((await c.send('Page.captureScreenshot', { format: 'jpeg', quality: 88 })).data, 'base64'));
    await m('mouseReleased', path.at(-1));
    out[name] = { before, after, ms: await c.evalJs(bench), err: await c.evalJs('__err') };
  } catch (e) { out[name] = { 錯誤: e.message }; } finally { c.close(); }
};
const ring = (x, y, r, n = 40) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(i / 6), y + r * Math.sin(i / 6)]);
const sync = `const gl=document.querySelector('canvas').getContext('webgl2'),b=new Uint8Array(4),F=()=>{gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,b)};`;
const B = o => `(()=>{${sync}F();const a=performance.now();for(let i=0;i<60;i++)${o}.frame(1/60);F();return +((performance.now()-a)/60).toFixed(2)})()`;
const b0 = `JSON.stringify(LIQ.S().bodies.map(b=>[Math.round(b.x),Math.round(b.y),+b.a.toFixed(2)]))`;
// 一個一個跑，量時間才準
await one('liquid.html?s=slosh', 'slosh', ring(120, 450, 5, 25), `JSON.stringify(LIQ.S().g.map(Math.round))`, B('LIQ'));
await one('liquid.html?s=push', 'push', ring(250, 560, 120), b0, B('LIQ'));
await one('liquid.html?s=cup', 'cup', ring(300, 360, 10, 25), b0, B('LIQ'));
await one('liquid.html?s=pump', 'pump', [[250, 400]], b0, B('LIQ'));
await one('ink.html?s=stir', 'stir', ring(250, 430, 120), `INK.S().maxDiv()|0`, B('INK'));
await one('ink.html?s=milk', 'milk', ring(250, 560, 80), `INK.S().maxDiv()|0`, B('INK'));
await one('ink.html?s=vortex', 'vortex', ring(250, 600, 100), `INK.S().bodies[3].x|0`, B('INK'));
await one('paint.html', 'paint', ring(250, 560, 60), `PAINT.state?1:0`, `(()=>{${sync}F();const a=performance.now();PAINT.scoop(2);PAINT.press(200,560);for(let i=0;i<60;i++){PAINT.drag(200+i*2,560+30*Math.sin(i/5));PAINT.frame(1/60)}PAINT.release();F();return +((performance.now()-a)/60).toFixed(2)})()`);
await one('dough.html', 'dough', Array.from({ length: 25 }, (_, i) => [250 + i * 6, 430]), `DOUGH.S.area()|0`, `(()=>{${sync}F();const a=performance.now();DOUGH.press(200,440);for(let i=0;i<60;i++){DOUGH.drag(200+i*2,440+30*Math.sin(i/5));DOUGH.frame(1/60)}DOUGH.release();F();return +((performance.now()-a)/60).toFixed(2)})()`);
for (const k in out) console.log(k, JSON.stringify(out[k]));
