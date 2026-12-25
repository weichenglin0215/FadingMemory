// 把 emoji 圖案做成兩張 PNG 圖集：img/emoji/emoji.png（遊戲用到的）與 img/emoji/emoji_more.png（三大類其餘的），清單寫進 js/emoji_png.js。
//
// 為什麼要有這個：emoji 是「字型」畫出來的，每個平台、每一版 Windows 長得都不一樣。所以事先做成圖片，遊戲直接貼圖，到哪裡看到的都一樣。
//
// 圖案來源（V1.73 起）：test/reaction/emoji_src/<碼位>.svg ＝ 微軟 Fluent UI Emoji 的「平面版」（MIT 授權，條款在同一個資料夾的 LICENSE.txt）。
//   這支程式幫每個圖案加上黑色外框、縮成同樣大小。完全不用電腦的字型，所以在 Windows 10、11 或任何電腦重跑，結果都一樣。
//   （V1.69 以前是用字型畫的：在 Windows 11 重跑一次，整張圖就被換成另一套，才改成現在的做法。）
//
// 要新增圖案：
//   ① 到 https://github.com/microsoft/fluentui-emoji 的 assets/<英文名稱>/Flat/（人物是 assets/<英文名稱>/Default/Flat/）下載 SVG；
//   ② 改名成碼位（小寫十六進位，多個用 - 連起來，不含 fe0f；例如 1f48a.svg、1f468-200d-1f9b0.svg）放進 test/reaction/emoji_src/；
//   ③ 重跑這支程式加 --write，再跑 node test/pwa/gen_sw.cjs --write。
//   遊戲清單用到的放第一張，其他的放第二張。清單只增不減、順序不變。遊戲用到但找不到 SVG 時，會停下來列出缺哪些，不寫檔。
//
// 用法（在專案根目錄；不需要本機伺服器）：
//   node test/reaction/make_emoji_png.mjs              只檢查，不寫檔
//   node test/reaction/make_emoji_png.mjs --write      檢查通過就寫入兩張 PNG 與 js/emoji_png.js
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { connect } from './cdp.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const require = createRequire(import.meta.url);
const { game } = require('./load.js');
const WRITE = process.argv.includes('--write');

// ─── 圖集規格（要跟 js/emoji_png.js 的常數一致；這裡寫進去的就是那邊的值）───
const CELL = 128;       // 圖集每一格的邊長（px）
const COLS = 16;        // 圖集一排幾格
const FONT = 100;       // 這一格相當於「字級幾 px 的文字 emoji」（遊戲用它換算大小）
const ART = 114;        // 圖案連同外框的最長邊（px）；其餘是留白
const LINE = 6;         // 黑色外框的粗細（px）
// 人物的頭髮顏色（使用者指定：原圖是金色，改成深咖啡色；想換顏色改這裡再重跑就好）。
// SVG 裡是頭髮、眉毛的那幾塊標了 class="hair"，鬍子標了 class="beard"。紅髮（👨‍🦰👩‍🦰）、淺金髮（👱）、白髮的人物沒有標，維持原色。
const HAIR = '#6B4226', BEARD = '#4A2A17';

const VS16 = String.fromCharCode(0xFE0F);                   // 變體選擇符（寫成程式算出來的，免得檔案裡出現看不見的字元）
const strip = ch => ch.split(VS16).join('');                // key：去掉變體選擇符
const SRC_DIR = path.join(ROOT, 'test/reaction/emoji_src'), JS = path.join(ROOT, 'js/emoji_png.js');
const code = ch => Array.from(ch).map(c => c.codePointAt(0).toString(16)).join('-');
const svgFile = ch => path.join(SRC_DIR, code(ch) + '.svg');

// ─── 清單：先照 js/emoji_png.js 原本的順序，再補上新的 ───
const EP0 = globalThis.Reaction && globalThis.Reaction.emojiPng ? globalThis.Reaction.emojiPng : (game('reaction_emojisort.js'), globalThis.Reaction.emojiPng);
const list = EP0.LIST.slice(), more = EP0.MORE.slice(), before = [list.length, more.length];
const add = ch => { const k = strip(ch); if (!list.includes(k) && !more.includes(k)) list.push(k); };
const es = game('reaction_emojisort.js').test, fp = game('reaction_forestpeek.js').test;
es.CATS.forEach(c => c.list.forEach(add));
es.CATS.forEach(c => add(c.rep));
fp.ANIMALS.forEach(add);
const cp = c => String.fromCodePoint(c[0]);
game('reaction_seenit.js').test.ITEMS.forEach(c => add(cp(c)));
game('reaction_basket.js').test.ITEMS.forEach(c => add(cp(c)));
game('reaction_candy.js').test.ITEMS.forEach(c => { if (c.ch) add(c.ch); });
globalThis.Reaction.kit.PERSON_EMOJI.forEach(add);
Object.values(game('reaction_same.js').test.GROUPS).forEach(l => l.forEach(add));   // 相同嗎？的五類圖案
game('reaction_calendar.js').test.ICONS.forEach(c => add(c.ch));         // 記行事曆的貼紙（'✚' 是自己畫的紅十字，見下面）
// 資料夾裡有 SVG、兩張都還沒收的：放進第二張
fs.readdirSync(SRC_DIR).filter(f => f.endsWith('.svg')).sort().forEach(f => {
  const k = f.slice(0, -4).split('-').map(h => String.fromCodePoint(parseInt(h, 16))).join('');
  if (!list.includes(k) && !more.includes(k)) more.push(k);
});
console.log('第一張 ' + list.length + ' 個（新增 ' + (list.length - before[0]) + '）、第二張 ' + more.length + ' 個（新增 ' + (more.length - before[1]) + '）');

const missing = list.concat(more).filter(k => k !== '✚' && !fs.existsSync(svgFile(k)));   // ✚ 是下面自己畫的
if (missing.length) {
  console.log('✗ 缺這些 SVG（請照檔案開頭的說明下載，放進 test/reaction/emoji_src/）：');
  missing.forEach(k => console.log('    ' + code(k) + '.svg　' + k));
  process.exit(1);
}
// 紅十字（記行事曆的貼紙）：表情符號裡沒有彩色的，自己畫
const CROSS = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M11 3H21V11H29V21H21V29H11V21H3V11H11Z" fill="#F8312F"/></svg>';
const dye = s => s.replace(/<[^>]* class="(hair|beard)"[^>]*>/g, (t, c) => t.replace(/ (fill|stroke)="#[0-9A-Fa-f]+"/g, ' $1="' + (c === 'hair' ? HAIR : BEARD) + '"'));   // 把標記的那幾塊換成指定的顏色
const svgOf = k => dye(k === '✚' ? CROSS : fs.readFileSync(svgFile(k), 'utf8')).replace(/<svg([^>]*)>/, (m, a) => '<svg' + a.replace(/ (width|height)="[^"]*"/g, '') + ' width="352" height="352">');

// ─── 在瀏覽器裡畫圖（這段字串會被送進頁面執行）：放大 3 倍畫好、描邊，再縮小，邊緣才平滑 ───
const PAGE_JS = `(async function (CELL, COLS, ART, LINE) {
  var IN = window.IN, cv = document.createElement('canvas'); cv.width = COLS * CELL; cv.height = Math.ceil(IN.length / COLS) * CELL;
  var ctx = cv.getContext('2d', { willReadFrequently: true }), Z = 3, B = 352, P = B + 80, rep = [];
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  function load(u) { return new Promise(function (ok, no) { var m = new Image(); m.onload = function () { ok(m); }; m.onerror = no; m.src = u; }); }
  function canvas(n) { var c = document.createElement('canvas'); c.width = c.height = n; return c; }
  function box(x, n) { var d = x.getImageData(0, 0, n, n).data, l = n, r = -1, t = n, b = -1, c = 0; for (var y = 0; y < n; y++) for (var i = 0; i < n; i++) if (d[(y * n + i) * 4 + 3] > 16) { c++; if (i < l) l = i; if (i > r) r = i; if (y < t) t = y; if (y > b) b = y; } return { l: l, t: t, w: r - l + 1, h: b - t + 1, n: c }; }
  for (var i = 0; i < IN.length; i++) {
    var im = await load('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(IN[i]));
    var a = canvas(B), ax = a.getContext('2d', { willReadFrequently: true }); ax.drawImage(im, 0, 0, B, B);
    var q = box(ax, B); if (!q.n) { rep.push(0); continue; }
    var s = (ART - LINE * 2) * Z / Math.max(q.w, q.h), w = q.w * s, h = q.h * s, N = CELL * Z, x0 = (N - w) / 2, y0 = (N - h) / 2;
    var art = canvas(N), rx = art.getContext('2d'); rx.imageSmoothingQuality = 'high'; rx.drawImage(im, q.l * im.width / B, q.t * im.height / B, q.w * im.width / B, q.h * im.height / B, x0, y0, w, h);
    var blk = canvas(N), bx = blk.getContext('2d'); bx.drawImage(art, 0, 0); bx.globalCompositeOperation = 'source-in'; bx.fillStyle = '#000'; bx.fillRect(0, 0, N, N);
    var out = canvas(N), ox = out.getContext('2d');
    for (var g = 0; g < 40; g++) ox.drawImage(blk, Math.cos(g * Math.PI / 20) * LINE * Z, Math.sin(g * Math.PI / 20) * LINE * Z);   // 黑影往四面八方各挪一點疊起來＝外框
    ox.drawImage(art, 0, 0);
    ctx.drawImage(out, (i % COLS) * CELL, Math.floor(i / COLS) * CELL, CELL, CELL);
    rep.push(q.n);
  }
  return { png: cv.toDataURL('image/png'), rep: rep };
})(${CELL}, ${COLS}, ${ART}, ${LINE})`;

async function sheet(keys) {
  const cdp = await connect();
  try {
    await cdp.send('Page.enable'); await cdp.send('Runtime.enable');
    await cdp.send('Page.navigate', { url: 'about:blank' });
    await cdp.evalJs('window.IN = []; 1');
    for (let i = 0; i < keys.length; i += 60) await cdp.evalJs('window.IN.push(...' + JSON.stringify(keys.slice(i, i + 60).map(svgOf)) + '); 1');   // 分批送，一次太大會被拒絕
    return await cdp.evalJs(PAGE_JS);
  } finally { cdp.close(); }
}
const res = await Promise.all([sheet(list), sheet(more)]);

let problems = 0;
[list, more].forEach((l, s) => l.forEach((k, i) => { if (res[s].rep[i] < 200) { problems++; console.log('  ✗ ' + k + '（' + code(k) + '）幾乎是空白'); } }));
console.log(problems ? '有 ' + problems + ' 個問題' : '檢查通過');

if (WRITE) {
  if (problems) { console.log('有問題，不寫檔'); process.exit(1); }
  ['emoji.png', 'emoji_more.png'].forEach((f, s) => {
    const png = Buffer.from(res[s].png.replace(/^data:image\/png;base64,/, ''), 'base64');
    fs.writeFileSync(path.join(ROOT, 'img/emoji', f), png);
    console.log('寫入 img/emoji/' + f + '（' + (png.length / 1024).toFixed(0) + ' KB）');
  });
  let src = fs.readFileSync(JS, 'utf8');
  const crlf = src.includes('\r\n'); src = src.replace(/\r\n/g, '\n');
  const rows = l => { const o = []; for (let i = 0; i < l.length; i += 12) o.push('        ' + l.slice(i, i + 12).map(s => "'" + s + "'").join(', ')); return o.join(',\n'); };
  // 把清單寫進「BEGIN／END」兩行標記之間；沒有新增就不動（保留第二張清單裡的分類註解）
  const put = (name, text) => { const a = src.indexOf('/* EMOJI-' + name + '-BEGIN'), b = src.indexOf('/* EMOJI-' + name + '-END */'); if (a < 0 || b < 0) throw new Error('js/emoji_png.js 找不到 EMOJI-' + name + ' 標記'); src = src.slice(0, src.indexOf('\n', a) + 1) + text + '    ' + src.slice(b); };
  put('LIST', '    EP.CELL = ' + CELL + ';\n    EP.COLS = ' + COLS + ';\n    EP.FONT = ' + FONT + ';\n    EP.LIST = [\n' + rows(list) + '\n    ];\n');
  if (more.length > before[1]) { const add2 = more.slice(before[1]), end = src.indexOf('\n    ];\n    /* EMOJI-MORE-END */'); src = src.slice(0, end) + ',\n        /* 後來加的 */\n' + rows(add2) + src.slice(end); }
  fs.writeFileSync(JS, crlf ? src.replace(/\n/g, '\r\n') : src, 'utf8');
  console.log('寫入 js/emoji_png.js 的清單');
}
