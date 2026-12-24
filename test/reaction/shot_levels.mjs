// 把「闖關遊戲」的前 N 關題目畫面一關一關拍下來，給人（和 AI）評估難度分佈用。
//   node test/reaction/shot_levels.mjs --out <資料夾> [--from 1] [--to 30] <id…>
// 需要先開本機伺服器（python -m http.server 8743）。只支援有 G.debug.goto 的遊戲（kit.run 的遊戲）與有 round(startAt)＋?level 的遊戲。
// 每一款產生 <id>.jpg（一張 30 格的總表，格子左上角寫關卡），單格原圖不保留。
import fs from 'node:fs';
import path from 'node:path';
import { connect, sleep } from './cdp.mjs';

const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(name); if (i < 0) return def; const v = args[i + 1]; args.splice(i, 2); return v; };
const OUT = opt('--out', 'level_shots'), FROM = +opt('--from', 1), TO = +opt('--to', 30), DELAY = +opt('--delay', 900), PORT = +opt('--port', process.env.FM_PORT || 8743);
const ids = args;
const ROOT = process.cwd();
const fake = fs.readFileSync(path.join(ROOT, 'test/leaderboard/fake_backend.js'), 'utf8');
fs.mkdirSync(OUT, { recursive: true });

const cdp = await connect();
const result = [];
try {
  await cdp.send('Page.enable'); await cdp.send('Runtime.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 500, height: 850, deviceScaleFactor: 1, mobile: false });
  const ev = x => cdp.evalJs(x);
  async function load(id) {
    await cdp.send('Page.navigate', { url: 'http://localhost:' + PORT + '/reaction.html?game=' + id + '&t=' + Date.now() });
    for (let i = 0; i < 200; i++) {
      if (await ev('!!(window.Reaction && Reaction.current && document.readyState === "complete" && document.querySelector(".dlg"))').catch(() => false)) break;
      await sleep(100);
    }
    await ev('(function(){ try { (0, eval)(' + JSON.stringify(fake) + '); window.__fake.latency = 5; window.__fake.loginAs("測試"); } catch (e) { } localStorage.clear(); })()');
    for (let i = 0; i < 20; i++) {
      const st = await ev(`(function(){ var b=[].slice.call(document.querySelectorAll('button')); var f=function(t){return b.filter(function(x){return x.textContent.trim()===t;})[0];};
        var x=f('下一步')||f('開始挑戰'); if(x){x.click(); return 1;} return 0; })()`);
      if (!st) break; await sleep(350);
    }
    await sleep(700);
    return await ev('!!(Reaction.current && Reaction.current.mount)');
  }
  for (const id of ids) {
    try {
      await load(id);
      const hasGoto = await ev(`(function(){ var g = Reaction.list().filter(function(x){return x.id===${JSON.stringify(id)};})[0]; return !!(g && g.debug && g.debug.goto); })()`);
      const cells = [];
      for (let lv = FROM; lv <= TO; lv++) {
        if (hasGoto) {
          await ev(`(function(){ var g = Reaction.list().filter(function(x){return x.id===${JSON.stringify(id)};})[0];
            [].slice.call(document.querySelectorAll('.dlg-mask,.dlg')).forEach(function(n){ if(n.parentNode) n.parentNode.removeChild(n); });
            g.debug.goto(${lv}); })()`);
        } else {
          // 沒有 goto：把「到過的最高關卡」設好，用 ?level=N 進場
          await ev(`localStorage.setItem('fm.reaction.lvbest.${id}', '99')`);
          await cdp.send('Page.navigate', { url: 'http://localhost:' + PORT + '/reaction.html?game=' + id + '&level=' + lv + '&t=' + Date.now() });
          for (let i = 0; i < 100; i++) { if (await ev('!!(window.Reaction && Reaction.current && document.querySelector(".dlg"))').catch(() => false)) break; await sleep(80); }
          await ev('(function(){ try { (0, eval)(' + JSON.stringify(fake) + '); window.__fake.latency = 5; window.__fake.loginAs("測試"); } catch (e) { } })()');
          for (let i = 0; i < 10; i++) {
            const st = await ev(`(function(){ var b=[].slice.call(document.querySelectorAll('button')); var x=b.filter(function(x){var t=x.textContent.trim(); return t==='下一步'||t==='開始挑戰';})[0]; if(x){x.click(); return 1;} return 0; })()`);
            if (!st) break; await sleep(250);
          }
        }
        await sleep(DELAY);
        const shot = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 70 });
        cells.push({ lv, data: shot.data });
      }
      // 用 canvas 拼成總表：每排 10 格
      const sheet = await ev(`(async function(cells){
        var W=200,H=340,COLS=10,rows=Math.ceil(cells.length/COLS);
        var cv=document.createElement('canvas'); cv.width=W*COLS; cv.height=H*rows; var c=cv.getContext('2d');
        for (var i=0;i<cells.length;i++){ var im=new Image(); im.src='data:image/jpeg;base64,'+cells[i].data; await im.decode();
          var x=(i%COLS)*W,y=Math.floor(i/COLS)*H; c.drawImage(im,x,y,W,H); c.strokeStyle='#000'; c.lineWidth=3; c.strokeRect(x,y,W,H);
          c.fillStyle='#000'; c.fillRect(x,y,52,26); c.fillStyle='#ff0'; c.font='bold 20px sans-serif'; c.fillText(String(cells[i].lv),x+8,y+20); }
        return cv.toDataURL('image/jpeg',0.72);
      })(${JSON.stringify(cells)})`);
      fs.writeFileSync(path.join(OUT, id + '.jpg'), Buffer.from(sheet.split(',')[1], 'base64'));
      result.push(id + (hasGoto ? '' : '（逐關重載）'));
      console.log('OK', id);
    } catch (e) { console.log('FAIL', id, String(e.message || e).slice(0, 200)); }
  }
} finally { cdp.close(); }
console.log('done', result.length + '/' + ids.length);
