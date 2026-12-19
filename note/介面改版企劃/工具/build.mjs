// 產生 參考圖／提示詞／總覽頁。用法（在專案根目錄）：
//   node note/介面改版企劃/工具/build.mjs            全部重做
//   node note/介面改版企劃/工具/build.mjs mixcolor   只重畫指定的幾款（提示詞與總覽仍會全部更新）
//   node note/介面改版企劃/工具/build.mjs --check    只檢查資料齊不齊，不畫圖
//   node note/介面改版企劃/工具/build.mjs --text     只更新提示詞與總覽頁，不畫圖
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { connect } from '../../../test/reaction/cdp.mjs';
import { STYLE, FX, prompts, gameMd, html } from './text.mjs';
const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url)), BASE = path.join(HERE, '..');
const L = require('./lib.cjs');
fs.readdirSync(HERE).filter(f => /^t_.*\.cjs$/.test(f)).sort().forEach(f => require('./' + f));
const args = process.argv.slice(2), only = args.filter(a => !a.startsWith('--'));

// 範圍：menu.js 裡 記憶／視覺／手感／目測 四類，扣掉文字與數字遊戲
const SKIP = { inkword: '文字', alignchar: '文字', blinkchar: '文字', clearer: '文字', danmaku: '文字', doorslit: '文字', glyphspin: '文字', halfchar: '文字', seenchars: '文字', stars: '文字', backnum: '數字', flipten: '數字', flipcent: '數字', flip3cent: '數字', rotary: '數字', schulte: '數字', whosaid: '數字' };
const CAT = { visual: '視覺', hand: '手感', guess: '目測', memory: '記憶' };
const menu = [...fs.readFileSync(path.join(BASE, '../../js/menu.js'), 'utf8').matchAll(/\{ id: '([a-z0-9]+)', name: '([^']+)', cat: '(visual|hand|guess|memory)'/g)].map(m => ({ id: m[1], name: m[2], cat: CAT[m[3]] }));
const want = menu.filter(m => !SKIP[m.id]);
const order = want.map(m => m.id);
L.games.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));

// ── 檢查 ──
const bad = [];
const have = new Set();
for (const a of L.games) {
  const m = want.find(x => x.id === a.id);
  if (!m) { bad.push(a.id + ' 不在範圍內'); continue; }
  if (have.has(a.id)) bad.push(a.id + ' 重複登記');
  have.add(a.id);
  if (m.name !== a.n) bad.push(`${a.id} 名稱不符：${a.n}／${m.name}`);
  if (m.cat !== a.c) bad.push(`${a.id} 分類不符：${a.c}／${m.cat}`);
  for (const k of ['el', 'bad', 'act', 'keep']) if (!a[k]) bad.push(a.id + ' 缺 ' + k);
  if (a.t.length !== 5) bad.push(`${a.id} 主題數 ${a.t.length}`);
  a.t.forEach((t, i) => {
    const w = `${a.id}#${i + 1}`;
    if (t.length !== 9) bad.push(w + ' 欄位數 ' + t.length);
    if (!STYLE[t[5]]) bad.push(w + ' 畫風不存在 ' + t[5]);
    String(t[6]).split(' ').forEach(f => FX[f] || bad.push(w + ' 技術不存在 ' + f));
    String(t[4]).split(';').forEach(s => s.split('|').length === 2 || bad.push(w + ' 元件格式 ' + s));
    if (/[\u4e00-\u9fff]/.test(t[3])) bad.push(w + ' 英文描述裡有中文');
  });
}
const names = L.games.flatMap(a => a.t.map(t => t[0]));
names.filter((n, i) => names.indexOf(n) !== i).forEach(n => bad.push('主題名稱重複：' + n));
const miss = want.filter(m => !have.has(m.id));
console.log(`範圍 ${want.length} 款，已寫 ${have.size} 款、主題 ${names.length} 個；還缺 ${miss.length} 款：${miss.map(m => m.id).join(' ')}`);
if (bad.length) console.log('資料問題：\n  ' + bad.join('\n  '));

// ── 文字 ──
const safe = s => s.replace(/[\\/:*?"<>|]/g, '');
L.games.forEach((a, gi) => a.t.forEach((t, i) => {
  L.reset(order.indexOf(a.id) * 10 + i + 1);
  t.body = L.j(t[7]()); t.tip = L.svg(t[8](), 1);
  t.png = `參考圖/${a.id}/${a.id}_${i + 1}_${safe(t[0])}.png`;
  if (/undefined|NaN/.test(t.body + t.tip)) console.log('畫圖參數有誤 ' + a.id + '#' + (i + 1) + '：' + (t.body + t.tip).match(/.{40}(undefined|NaN).{20}/)?.[0]);
  t.pr = prompts(a, t);
}));
if (args.includes('--check')) process.exit(bad.length || miss.length ? 1 : 0);
fs.mkdirSync(path.join(BASE, '提示詞'), { recursive: true });
for (const a of L.games) fs.writeFileSync(path.join(BASE, '提示詞', `${a.id}_${safe(a.n)}.md`), gameMd(a));
fs.writeFileSync(path.join(BASE, '總覽.html'), html(L.games, menu.filter(m => SKIP[m.id]).map(m => ({ ...m, why: SKIP[m.id] }))));
if (args.includes('--text')) process.exit(0);

// ── 畫圖：同一個瀏覽器裡一張一張換 SVG 再截圖（750×1275）──
const jobs = L.games.filter(a => !only.length || only.includes(a.id)).flatMap(a => a.t.map(t => ({ a, t })));
const cdp = await connect();
try {
  await cdp.send('Page.enable'); await cdp.send('Runtime.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 500, height: 850, deviceScaleFactor: 1.5, mobile: false });
  await cdp.evalJs('document.body.style.margin=0;document.body.style.overflow="hidden";1');
  for (const { a, t } of jobs) {
    const f = path.join(BASE, t.png);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    await cdp.evalJs('document.body.innerHTML=' + JSON.stringify(L.svg(t.body)) + ';new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1))))');
    const s = await cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(f, Buffer.from(s.data, 'base64'));
  }
  console.log('畫好 ' + jobs.length + ' 張');
} finally { cdp.close(); }
