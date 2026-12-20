// 檢查左上角漢堡選單（真滑鼠）：node panel_check.mjs 截圖資料夾  → 點開、拉滑桿、勾選、再點收起、重新整理後還記得、恢復預設
import { connect, sleep } from '../../../test/reaction/cdp.mjs';
import fs from 'node:fs';
const dir = process.argv[2];
await Promise.all([['paint.html', 'PAINT', 500], ['liquid.html?s=push', 'LIQ', 1280], ['ink.html?s=milk', 'INK', 1280], ['dough.html', 'DOUGH', 500]].map(async ([page, ob, w], n) => {
  const c = await connect();
  try {
    await c.send('Page.enable'); await c.send('Emulation.setDeviceMetricsOverride', { width: w, height: 850, deviceScaleFactor: 1, mobile: false });
    await c.send('Page.addScriptToEvaluateOnNewDocument', { source: 'window.__err=[];addEventListener("error",e=>__err.push(e.message))' });
    const load = async () => { await c.send('Page.navigate', { url: new URL(page, import.meta.url).href }); await sleep(2200); };
    const m = (type, p) => c.send('Input.dispatchMouseEvent', { type, x: p[0], y: p[1], button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 }), click = async p => { await m('mousePressed', p); await m('mouseReleased', p); await sleep(250); };
    const at = q => c.evalJs(`(()=>{const e=document.querySelector(${JSON.stringify(q)});e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()`), mid = r => [r[0] + r[2] / 2, r[1] + r[3] / 2], open = () => c.evalJs(`document.querySelector('.pn').offsetHeight`), val = k => c.evalJs(`${ob}.PN.v.${k}`);
    await load(); const o = { 一開始: await open() }; await click(mid(await at('.pn-b'))); o.點開 = await open();
    fs.writeFileSync(`${dir}/pnl_${n}.png`, Buffer.from((await c.send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
    const a = await val('visc'), r = await at('.pn input[data-k=visc]'); const y = r[1] + r[3] / 2; await m('mousePressed', [r[0] + 20, y]); for (let i = 1; i <= 8; i++) { await m('mouseMoved', [r[0] + 20 + (r[2] * .85 - 20) * i / 8, y]); await sleep(30); } await m('mouseReleased', [r[0] + r[2] * .85, y]); o.黏稠度 = [a, await val('visc')];
    const ck = ob === 'DOUGH' ? 'live' : 'auto'; const b = await val(ck); await click(mid(await at(`.pn input[data-k=${ck}]`))); o.勾選 = [b, await val(ck)]; await sleep(600);
    await click(mid(await at('.pn-b'))); o.收起 = await open(); await load(); o.重開後 = [await val('visc'), await val(ck)];
    await click(mid(await at('.pn-b'))); await click(mid(await at('.pn .ft button'))); o.恢復預設 = [await val('visc'), await val(ck)]; o.err = await c.evalJs('__err'); console.log(page, JSON.stringify(o));
  } catch (e) { console.log(page, '錯誤', e.message); } finally { c.close(); }
}));
