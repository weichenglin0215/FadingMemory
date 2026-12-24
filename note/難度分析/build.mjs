// 重建難度分析報告 index.html（在專案根目錄執行）：
//   bun note/難度分析/build.mjs
// 三個來源：js/menu.js＋js/score_specs.js（有哪些闖關遊戲）、ratings.txt（AI 的評分與短評）、template.html（網頁外觀）。
// 這支程式只「組網頁」，不會判定難度。改了遊戲之後：
//   1. 重拍截圖（先另開終端機跑 python -m http.server 8743）：
//      bun test/reaction/shot_levels.mjs --out "note/難度分析/img" <遊戲代號…>
//   2. 需要改評分就改 ratings.txt（自己改，或請 AI 重看截圖後改）。
//   3. 有新增／刪除遊戲、或改過 ratings.txt，才需要執行本程式（只換截圖的話，index.html 重新整理就看得到）。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(DIR, '..', '..');
const read = p => fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const CATS = { memory: '記憶', visual: '視覺', reaction: '反應', number: '數字', logic: '邏輯', hand: '手感', guess: '目測' };
const FLAGS = { S: '爬太陡／後段可能過不了', H: '一開始就偏難', E: '整體偏簡單', F: '幾乎沒變化', T: '提早封頂', G: '後段靠運氣', X: '固定難度（設計如此）', B: '畫面有問題' };
const CONF = { H: '高', M: '中', L: '低' };

// ─── 闖關遊戲清單：選單裡「成績＝過幾關／幾題」的那些，順序照選單 ───
function levelGames() {
  const specs = read(path.join(ROOT, 'js/score_specs.js'));
  const menu = read(path.join(ROOT, 'js/menu.js'));
  return [...menu.matchAll(/\{ id: '(\w+)', name: '([^']+)', cat: '(\w+)'/g)]
    .map(m => ({ id: m[1], name: m[2], cat: m[3] }))
    .filter(g => {
      const m = specs.match(new RegExp('"' + g.id + '": (\\{.*\\})'));
      const sp = m && JSON.parse(m[1]);
      return sp && sp.better === 'max' && /[關題]/.test(sp.format);
    });
}

// ─── 評分表：每行「代號|四段評分|把握|標記|短評」 ───
function ratings() {
  const out = new Map();
  read(path.join(DIR, 'ratings.txt')).split('\n').forEach((line, i) => {
    if (!line.trim() || line.startsWith('#')) return;
    const [id, r, c, f, ...rest] = line.split('|');
    const bad = why => { throw new Error('ratings.txt 第 ' + (i + 1) + ' 行' + why + '：' + line); };
    if (!/^[1-5]{4}$/.test(r || '')) bad('的四段評分要是 4 個 1～5 的數字');
    if (!CONF[c]) bad('的把握要是 H、M 或 L');
    if (![...(f || '')].every(x => FLAGS[x])) bad('有不認得的標記');
    if (out.has(id)) bad('的遊戲代號重複');
    out.set(id, { ai: [...r].map(Number), conf: CONF[c], flags: [...f], note: rest.join('|') });
  });
  return out;
}

const games = levelGames(), rated = ratings();
if (!games.length) throw new Error('讀不到任何闖關遊戲，js/menu.js 或 js/score_specs.js 的格式可能改了');
const data = games.map((g, i) => Object.assign({ n: i + 1, id: g.id, name: g.name, cat: CATS[g.cat] || g.cat },
  rated.get(g.id) || { ai: null, conf: '', flags: [], note: '還沒評分。' }));

const version = JSON.parse(read(path.join(ROOT, 'version.json'))).version;
const html = read(path.join(DIR, 'template.html'))
  .replace('/*VERSION*/', () => version).replace('/*COUNT*/', () => String(data.length))
  .replace('/*DATA*/', () => JSON.stringify(data).replace(/</g, '\\u003c')).replace('/*FLAGS*/', () => JSON.stringify(FLAGS));
fs.writeFileSync(path.join(DIR, 'index.html'), html);

console.log('已寫入 index.html：' + data.length + ' 款（V' + version + '）');
const unrated = data.filter(d => !d.ai).map(d => d.id);
const gone = [...rated.keys()].filter(id => !games.some(g => g.id === id));
const noImg = data.filter(d => !fs.existsSync(path.join(DIR, 'img', d.id + '.jpg'))).map(d => d.id);
if (unrated.length) console.log('還沒評分（ratings.txt 沒有）：' + unrated.join(' '));
if (gone.length) console.log('ratings.txt 裡有、但已經不是闖關遊戲（可以刪掉那幾行）：' + gone.join(' '));
if (noImg.length) console.log('缺截圖，請重拍：' + noImg.join(' '));
