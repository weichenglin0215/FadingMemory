// 瀏覽器實測：數字方格系列共用的介面（連號長龍 numchain、拖曳湊十 sumten）。用無頭 Chrome 開真的遊戲，用「真的滑鼠事件」操作：
//   一、版面：第 1 關 5×7、第 20 關 8×11、每格高度是寬度的 95%、數字高度約格子高度的 85%（量畫出來的像素）、數字字色（連號長龍雙數紅；拖曳湊十 1～4 綠、5 藍、6～9 黑）；
//        得分「得分 X／XX」在標題列右邊（X 放大、橘色）；盤面下面的控制列：左 ❓、中「可多次拖曳」、右「確定」（沒勾時不能按）
//   二、單次拖曳（預設）：手指一離開就計算（收走、得分、上面的方格往下掉補滿）；掉的時候拖不起來；拖回上一格收回；只點一下什麼都不發生；收不走的串清掉挑選
//   三、得分條（時間條正下方、橘色、隨得分變長）、橘色配色（挑選的格子橘底）、爆炸方格的紅色花紋（垂直直條、水平橫條、十字同心圓）
//   四、拖曳湊十：拖的時候對的串和錯的串底色一樣（不提示）；放開才知道，失敗閃紅、不計分
//   五、各個關卡（第 1、8、20、30 關）：每次拖盤面上最長的一串，一直到達標 → 過關
//   六、時間到（debug.wrong）：結算有說明
//   二之二、多次拖曳＋操作說明彈窗（V1.62）：勾選→彈窗（會動的示範、下一則、知道了、倒數暫停）；放開不計算、起點終點虛線框閃爍；從終點／起點接著拖；「確定」才計算
//   七、爆炸方格的演出與重新安排盤面（V1.60.1）：拖超過 6 格 → 獲得（bombmake 音效有排程、動畫在跑）；引爆 → bombblast＋每格一聲 bombhit、盤面震動；
//        盤面卡住（沒有能收走的）→ 小彈窗「沒有可消除的方塊，／重新安排盤面」→ 清空 → 落下 → 彈窗收掉；方格全部保留（數字、爆炸方格只換位置）、新盤面有得拿
// 用法：node test/reaction/browser_numgrid.mjs [埠號] [numchain|sumten]   （先在專案根目錄開本機伺服器：python -m http.server 埠號；不指定遊戲就是 numchain）
import { connect, openGame, sleep } from './cdp.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..').replace(/\\/g, '/');
const PORT = process.argv[2] || '8743';
const GAME = process.argv[3] || 'numchain';                        // numchain＝連號長龍、sumten＝拖曳湊十
const SUM = GAME === 'sumten';
process.env.FM_PORT = PORT;
let bad = 0, total = 0;
const ok = (c, m) => { total++; if (!c) { bad++; console.log('FAIL', m); } };
const cdp = await connect();
const js = (e) => cdp.evalJs(e);
const waitFor = async (expr, ms) => { for (let t = 0; t < (ms || 15000); t += 100) { if (await js(expr)) return true; await sleep(100); } return false; };
const mouse = (type, x, y) => cdp.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
// 這一關的畫面資料：盤面在視窗裡的位置、目前的數字、挑選的格子（等兩次量到的位置一樣才算穩定）
const geom1 = () => js(`JSON.stringify((function () { var a = Reaction.current.debug.api(), b = document.querySelector('.numgrid-board'); if (!a || !a.info || !a.game || !b) return null; var r = b.getBoundingClientRect(), s = document.querySelector('.rx-stage').getBoundingClientRect();
  return { left: r.left + b.clientLeft, top: r.top + b.clientTop, w: b.clientWidth, h: b.clientHeight, cell: a.cellSize(), multi: a.multi(), stageLeft: s.left, stageRight: s.right, stageTop: s.top, stageBottom: s.bottom, cols: a.info.w, rows: a.info.h, vals: a.game.vals, sel: a.game.sel, score: a.game.score, target: a.info.target, level: a.info.level }; })())`).then(JSON.parse);
async function geom() { let prev = null; for (let i = 0; i < 40; i++) { const g = await geom1(); if (g && prev && g.left === prev.left && g.top === prev.top && g.w === prev.w) return g; prev = g; await sleep(150); } return prev; }
const centerOf = (g, k) => ({ x: g.left + ((k % g.cols) + 0.5) * (g.w / g.cols), y: g.top + (Math.floor(k / g.cols) + 0.5) * (g.h / g.rows) });
async function move(g, from, to) { const p0 = centerOf(g, from), p1 = centerOf(g, to); await mouse('mouseMoved', (p0.x + p1.x) / 2, (p0.y + p1.y) / 2); await mouse('mouseMoved', p1.x, p1.y); }
async function hold(g, p) { const a = centerOf(g, p[0]); await mouse('mousePressed', a.x, a.y); for (let i = 1; i < p.length; i++) await move(g, p[i - 1], p[i]); }
async function release(g, k) { const e = centerOf(g, k); await mouse('mouseReleased', e.x, e.y); }
async function drag(g, p) { await hold(g, p); await release(g, p[p.length - 1]); }
async function tap(g, k) { const c = centerOf(g, k); await mouse('mousePressed', c.x, c.y); await mouse('mouseReleased', c.x, c.y); }
// 盤面上最好的一串（連號長龍：最長的連號；拖曳湊十：得分最高的湊十）
const best = (vals) => js(`JSON.stringify(Reaction.current.test.${SUM ? 'bestMove' : 'bestChain'}(Reaction.current.debug.api().info.gr, ${JSON.stringify(vals)}, 0, 20000))`).then(JSON.parse);
// 這一串能得幾分：兩款一樣看格數＝1＋2＋…＋n
const gainOf = (vals, p) => p.length * (p.length + 1) / 2;
// 一對相鄰、拖得起來、但收不走的兩格（連號長龍：差 1 但不到 3 格；拖曳湊十：總和不是 10 的倍數）
const badPair = (g) => { for (let k = 0; k < g.vals.length; k++) for (const m of [k + 1, k + g.cols]) { if (m >= g.vals.length || (m === k + 1 && (k + 1) % g.cols === 0)) continue; if (SUM ? (g.vals[k] + g.vals[m]) % 10 !== 0 : Math.abs(g.vals[k] - g.vals[m]) === 1) return [k, m]; } return null; };
const head = () => js(`JSON.stringify((function () { var lv = document.querySelector('.rx-head__lv'), inf = document.querySelector('.rx-head__info'), hd = document.querySelector('.rx-head'); var a = lv.getBoundingClientRect(), b = inf.getBoundingClientRect(), c = hd.getBoundingClientRect(); return { lv: lv.textContent, info: inf.textContent, lvRight: a.right, infoLeft: b.left, infoRight: b.right, headRight: c.right, headBottom: c.bottom }; })())`).then(JSON.parse);
const rect = (sel, i) => js(`JSON.stringify((function () { var e = document.querySelectorAll(${JSON.stringify(sel)})[${i || 0}]; if (!e) return null; var r = e.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, w: r.width, h: r.height, x: r.left + r.width / 2, y: r.top + r.height / 2, disp: getComputedStyle(e).display, dis: !!e.disabled, text: e.textContent, checked: !!e.checked }; })())`).then(JSON.parse);
async function clickAt(x, y) { await mouse('mousePressed', x, y); await mouse('mouseReleased', x, y); }
async function gotoLevel(n) { await js('Reaction.current.debug.goto(' + n + '); 1'); await waitFor('(function () { var a = Reaction.current.debug.api(); return !!a && a.level === ' + n + ' && !!a.info && !!a.game && !!document.querySelector(".numgrid-board"); })()'); await sleep(300); }
const calm = () => sleep(800);                          // 收走之後等方格掉完（消失 0.15 秒＋掉落 0.38 秒＋緩衝）

try {
  await cdp.send('Page.enable'); await cdp.send('Runtime.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 500, height: 850, deviceScaleFactor: 1, mobile: false });
  for (let tr = 0; tr < 3; tr++) { await openGame(cdp, GAME, { root: ROOT }); if (await js('!!(window.Reaction && Reaction.current && Reaction.current.debug && Reaction.current.test && document.querySelector(".numgrid-board"))')) break; }
  await openGame(cdp, GAME, { root: ROOT });                    // 重開：看預設值
  await waitFor('!!document.querySelector(".numgrid-board")'); await sleep(600);
  // ═══ 一、版面 ═══
  let g = await geom();
  ok(g.cols === 5 && g.rows === 7, '第 1 關盤面 5×7（玩家指定）：' + g.cols + '×' + g.rows);
  let cell = g.w / g.cols;
  ok(g.cell.h === Math.floor(g.cell.w * 0.95) && Math.abs(g.w / g.cols - g.cell.w) < 0.6 && Math.abs(g.h / g.rows - g.cell.h) < 0.6, '每格高度是寬度的 95%（' + g.cell.w + '×' + g.cell.h + '）');
  const hd = await head();
  { const sb0 = await rect('.numgrid-scorebar'); ok(g.top - sb0.bottom < 40, '上方很緊：盤面離得分條底部 ' + (g.top - sb0.bottom).toFixed(0) + 'px（沒有說明列）'); }
  ok(!(await js('!!document.querySelector(".numgrid-tip")')), '沒有盤面上方的說明列');
  ok(/^得分 0／\d+$/.test(hd.info) && hd.info.indexOf('剩') < 0 && hd.info.indexOf('次') < 0, '標題列右邊：「' + hd.info + '」（沒有剩 X／X 次）');
  ok(hd.infoLeft > hd.lvRight && hd.headRight - hd.infoRight < 6, '得分在「' + hd.lv + '」的右方、靠在介面右邊（右緣離標題列右緣 ' + (hd.headRight - hd.infoRight).toFixed(1) + 'px）');
  // 盤面下面的控制列：左 ❓、中「可多次拖曳」、右「確定」
  const barCheck = async (tag) => {
    const q = await geom(), bar = await rect('.numgrid-bar'), hb = await rect('.numgrid-helpbtn'), ck = await rect('.numgrid-check'), box = await rect('.numgrid-check__box'), okb = await rect('.numgrid-ok');
    ok(bar && hb.text === '❓' && ck.text === '可多次拖曳' && okb.text === '確定', tag + '控制列：❓、可多次拖曳、確定');
    ok(hb.right <= ck.left && ck.right <= okb.left && hb.left - bar.left < 6 && bar.right - okb.right < 6 && Math.abs(ck.x - (q.stageLeft + q.stageRight) / 2) < 6, tag + '❓ 在左下、勾選框在中間、確定在右下（中心偏差 ' + (ck.x - (q.stageLeft + q.stageRight) / 2).toFixed(1) + 'px）');
    ok(q.top + q.h <= bar.top + 0.5 && bar.bottom <= q.stageBottom + 0.5 && q.top >= q.stageTop - 0.5 && Math.abs(hb.h - box.h) < 1 && Math.abs(okb.h - box.h) < 1, tag + '盤面不壓到控制列、都在舞台裡（盤面下緣 ' + (q.top + q.h).toFixed(0) + '、控制列 ' + bar.top.toFixed(0) + '～' + bar.bottom.toFixed(0) + '、舞台下緣 ' + q.stageBottom.toFixed(0) + '）；按鈕高 ' + okb.h.toFixed(0) + 'px');
    ok(parseFloat(await js('getComputedStyle(document.querySelector(".numgrid-check")).fontSize')) >= 22 && box.w >= 28, tag + '文字夠大、勾選框 ' + box.w.toFixed(0) + 'px');
    return { okb, box, hb };
  };
  { const b = await barCheck('第 1 關：'); ok(b.okb.dis === true && b.box.checked === false && g.multi === false, '預設是單次拖曳：沒有勾、「確定」不能按'); }
  if (process.env.SHOT) (await import('node:fs')).writeFileSync(process.env.SHOT + '_lv1.png', Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
  // 數字高度：量格子內深色像素的上下範圍
  const ink = await js(`JSON.stringify((function () { var cv = document.querySelector('.numgrid-board'), g = cv.getContext('2d'), c = cv.width / ${g.cols}, ch = cv.height / ${g.rows}, out = [];
    for (var k = 0; k < 10; k++) { var x = (k % ${g.cols}) * c, y = Math.floor(k / ${g.cols}) * ch, d = g.getImageData(x + 3, y + 3, c - 6, ch - 6), top = -1, bot = -1;
      for (var j = 0; j < d.height; j++) for (var i = 0; i < d.width; i++) { var p = (j * d.width + i) * 4; if (d.data[p] + d.data[p + 1] + d.data[p + 2] < 400 && d.data[p + 3] > 200) { if (top < 0) top = j; bot = j; } }
      if (top >= 0) out.push((bot - top + 1) / ch); } return out; })())`).then(JSON.parse);
  const avg = ink.reduce((a, b) => a + b, 0) / ink.length;
  ok(ink.length >= 8 && avg > 0.78 && avg < 0.92, '數字的高度約為格子高度的 ' + (avg * 100).toFixed(0) + '%（要求 85%）');
  // 數字字色：統計第 1 關與第 20 關盤面上每種數字的字色（每一格出現最多的非背景色）
  const inkColors = (cols) => js(`JSON.stringify((function () { var cv = document.querySelector('.numgrid-board'), g = cv.getContext('2d'), a = Reaction.current.debug.api(), c = cv.width / ${cols}, ch = cv.height / a.info.h, vals = a.game.vals, out = {};
    for (var k = 0; k < vals.length; k++) { var x = (k % ${cols}) * c, y = Math.floor(k / ${cols}) * ch, d = g.getImageData(x + 3, y + 3, c - 6, ch - 6), cnt = {}, best = null;
      for (var j = 0; j < d.data.length; j += 4) { if (d.data[j + 3] < 250) continue; var key = d.data[j] + ',' + d.data[j + 1] + ',' + d.data[j + 2]; if (d.data[j] + d.data[j + 1] + d.data[j + 2] > 600) continue; cnt[key] = (cnt[key] || 0) + 1; }
      Object.keys(cnt).forEach(function (q) { if (!best || cnt[q] > cnt[best]) best = q; });
      (out[vals[k]] = out[vals[k]] || []).push(best); } return out; })())`).then(JSON.parse);
  const checkColors = (colors, tag) => {
    const seen = Object.keys(colors).map(Number).sort();
    if (SUM) {
      const want = n => n < 5 ? '0,128,0' : (n === 5 ? '0,90,200' : '0,0,0');
      ok(seen.every(n => colors[n].every(c => c === want(n))), tag + '字色：1～4 綠 (0,128,0)、5 藍 (0,90,200)、6～9 黑 (0,0,0)（出現的數字 ' + seen.join('') + '；' + seen.map(n => n + ':' + colors[n][0]).join(' ') + '）');
    } else {
      ok(seen.every(n => colors[n].every(c => (c === '180,0,0') === (n % 2 === 0))), tag + '雙數數字（2、4、6、8）是紅色 RGB(180,0,0)、單數不是（出現的數字：' + seen.join('') + '）');
    }
    return seen;
  };
  checkColors(await inkColors(g.cols), '第 1 關');
  // 第 20 關：8×11
  await gotoLevel(20);
  g = await geom(); cell = g.w / g.cols;
  ok(g.cols === 8 && g.rows === 11 && g.cell.h === Math.floor(g.cell.w * 0.95) && g.cell.h >= 44, '第 20 關盤面 8×11（玩家指定）、每格 ' + g.cell.w + '×' + g.cell.h + 'px');
  await barCheck('第 20 關：');
  ok(g.top >= g.stageTop - 0.5 && g.top + g.h <= g.stageBottom + 0.5, '8×11 的盤面完整放進舞台（盤面 ' + g.top.toFixed(0) + '～' + (g.top + g.h).toFixed(0) + '，舞台 ' + g.stageTop.toFixed(0) + '～' + g.stageBottom.toFixed(0) + '）');
  ok(checkColors(await inkColors(g.cols), '第 20 關').length === 9, '第 20 關盤面上 1～9 都出現過（字色全部檢查到了）');
  // ═══ 二、拖曳：手指一離開就計算 ═══
  const p0 = await best(g.vals);
  ok(p0.length >= 3, '盤面上最好的一串有 ' + p0.length + ' 格（' + (SUM ? '得 ' + gainOf(g.vals, p0) + ' 分' : '最長連號') + '）');
  // 只點一下：什麼都不發生
  await tap(g, p0[0]); await sleep(150);
  let g2 = await geom1(), info = (await head()).info;
  ok(g2.sel.length === 0 && g2.score === 0 && g2.vals.join() === g.vals.join() && info === '得分 0／' + g2.target, '只點一下：不挑選、不計分、不跳提醒（' + info + '）');
  // 按住拖三格再拖回起點
  await hold(g, p0.slice(0, 3)); await sleep(100);
  ok((await geom1()).sel.join() === p0.slice(0, 3).join(), '按著拖 3 格：3 格都挑到');
  await move(g, p0[2], p0[1]); await sleep(60);
  ok((await geom1()).sel.join() === p0.slice(0, 2).join(), '拖回上一格＝收回一格');
  await move(g, p0[1], p0[0]); await sleep(60); await release(g, p0[0]); await sleep(150);
  g2 = await geom1(); ok(g2.sel.length === 0 && g2.score === 0, '拖回起點才放開：什麼都沒收');
  // 收不走的兩格
  const bp0 = badPair(g);
  await drag(g, bp0); await sleep(120);
  g2 = await geom1(); info = (await head()).info;
  ok(g2.sel.length === 0 && g2.score === 0 && g2.vals.join() === g.vals.join(), '只拖 2 格（' + (SUM ? '總和不是 10' : '連號不到 3 格') + '）：放開就清掉挑選、不計分、盤面不動');
  ok(SUM ? /失敗/.test(info) : /至少連 3 格/.test(info), '標題列右邊提醒：' + info);
  await sleep(900);
  // 對的串：放開就收走
  const sc = gainOf(g.vals, p0);
  await hold(g, p0); await sleep(100);
  g2 = await geom1();
  ok(g2.sel.length === p0.length && g2.score === 0 && g2.vals.join() === g.vals.join(), '手指還沒離開：不計算（挑到 ' + g2.sel.length + ' 格、得分 0）');
  await release(g, p0[p0.length - 1]); await sleep(60);
  g2 = await geom1();
  ok(g2.score === sc && g2.sel.length === 0, '手指一離開就收走 ' + p0.length + ' 格、得 ' + g2.score + ' 分（不用按任何按鈕）');
  ok((await head()).info === '得分 ' + g2.score + '／' + g2.target, '標題列右邊跟著更新：' + (await head()).info);
  // 掉落中拖不起來
  const k1 = 3 * g.cols + 3, c1 = centerOf(g, k1);
  await mouse('mousePressed', c1.x, c1.y);
  ok((await geom1()).sel.length === 0, '方格還在往下掉時，手指按下去挑選不起來');
  await mouse('mouseReleased', c1.x, c1.y);
  await calm();
  g2 = await geom1();
  ok(g2.vals.every(v => v >= 1 && v <= 9) && g2.vals.length === 88, '掉完之後盤面每一格都有數字（上面補了新的方格）');
  // ═══ 三、得分條、橘色配色、爆炸方格 ═══
  g = await geom(); cell = g.w / g.cols;
  { const sb = await rect('.numgrid-scorebar'), tb = await rect('.ld-time');
    ok(sb && tb && sb.top >= tb.bottom - 1 && sb.top - tb.bottom < 12 && Math.abs(sb.left - tb.left) < 1 && Math.abs(sb.right - tb.right) < 1 && sb.h > 6, '得分條在時間條正下方、跟時間條一樣寬（距離 ' + (sb.top - tb.bottom).toFixed(0) + 'px、高 ' + sb.h.toFixed(0) + 'px）');
    const st3 = await js(`JSON.stringify((function () { var f = document.querySelector(".numgrid-scorebar__fill"), x = document.querySelector(".numgrid-score"), i = document.querySelector(".rx-head__info"), a = Reaction.current.debug.api();
      return { w: parseFloat(f.style.width), bg: getComputedStyle(f).backgroundColor, xc: getComputedStyle(x).color, xs: parseFloat(getComputedStyle(x).fontSize), is: parseFloat(getComputedStyle(i).fontSize), xt: x.textContent, score: a.game.score, target: a.info.target }; })())`).then(JSON.parse);
    ok(Math.abs(st3.w - 100 * Math.min(1, st3.score / st3.target)) < 0.6 && st3.score > 0, '得分條長度＝得分 ÷ 目標（' + st3.w + '%＝' + st3.score + '／' + st3.target + '）');
    ok(st3.bg === st3.xc && /^rgb\(2[0-4]\d, 1[0-5]\d, [0-9]\d?\)$/.test(st3.bg), '得分條與得分數字都是橘色：' + st3.bg + ' / ' + st3.xc);
    ok(st3.xs >= st3.is * 1.5 && st3.xt === String(st3.score), '得分數字 X 放大（' + st3.xs.toFixed(0) + 'px，旁邊文字 ' + st3.is.toFixed(0) + 'px）：' + st3.xt); }
  { // 挑選的格子是橘底（V1.60 起不再是藍底）
    const pq = await best(g.vals), px = (k) => js(`JSON.stringify((function () { var cv = document.querySelector('.numgrid-board'), x = cv.getContext('2d'), c = cv.width / ${g.cols}, ch = cv.height / ${g.rows}, d = x.getImageData(Math.round((${k} % ${g.cols}) * c + c * 0.12), Math.round(Math.floor(${k} / ${g.cols}) * ch + ch * 0.12), 1, 1).data; return [d[0], d[1], d[2]]; })())`).then(JSON.parse);
    await hold(g, pq.slice(0, 2)); await sleep(120);
    const col = await px(pq[0]);
    ok(col[0] > 200 && col[1] > 100 && col[1] < 170 && col[2] < 100, '拖曳挑選的格子是橘底：rgb(' + col.join(',') + ')');
    await move(g, pq[1], pq[0]); await release(g, pq[0]); await sleep(100); }
  { // 爆炸方格的花紋：直接指定三格，量畫布上紅色（255,64,64）的像素
    const ks = [1 * g.cols + 1, 3 * g.cols + 2, 5 * g.cols + 3];
    await js(`(function () { var a = Reaction.current.debug.api(); a.game.bombs.fill(null); a.game.bombs[${ks[0]}] = 'v'; a.game.bombs[${ks[1]}] = 'h'; a.game.bombs[${ks[2]}] = 'x'; a.select([]); })(); 1`); await sleep(150);
    const redOf = (k) => js(`JSON.stringify((function () { var cv = document.querySelector('.numgrid-board'), x = cv.getContext('2d'), c = cv.width / ${g.cols}, ch = cv.height / ${g.rows}, d = x.getImageData(Math.round((${k} % ${g.cols}) * c), Math.round(Math.floor(${k} / ${g.cols}) * ch), Math.round(c), Math.floor(ch)), n = 0, colsHit = {}, rowsHit = {};
      for (var j = 0; j < d.height; j++) for (var i = 0; i < d.width; i++) { var p = (j * d.width + i) * 4; if (d.data[p] > 240 && d.data[p + 1] > 50 && d.data[p + 1] < 80 && d.data[p + 2] > 50 && d.data[p + 2] < 80) { n++; colsHit[i] = 1; rowsHit[j] = 1; } }
      return { n: n, cols: Object.keys(colsHit).length, rows: Object.keys(rowsHit).length, area: d.width * d.height }; })())`).then(JSON.parse);
    const rv = await redOf(ks[0]), rh = await redOf(ks[1]), rx = await redOf(ks[2]), rn = await redOf(7 * g.cols + 4);
    ok(rv.n > rv.area * 0.05 && rh.n > rh.area * 0.05 && rx.n > rx.area * 0.05, '三種爆炸方格底色都有紅色 (255,64,64)：垂直 ' + rv.n + '、水平 ' + rh.n + '、十字 ' + rx.n + ' 像素');
    ok(rn.n < 30, '一般方格沒有紅色花紋（' + rn.n + ' 像素）');
    await js('(function () { var a = Reaction.current.debug.api(); a.game.bombs.fill(null); a.select([]); })(); 1'); }
  // ═══ 四、拖曳湊十專屬：照順序剛好湊成段才算；多拖一格就整串失敗；畫面不提示對不對 ═══
  if (SUM) {
    await gotoLevel(12); g = await geom();
    const pb = await best(g.vals), last = pb[pb.length - 1];
    const extra = await js(`JSON.stringify(Reaction.current.test.neighbors(Reaction.current.debug.api().info.gr, ${last}).filter(function (k) { return ${JSON.stringify(pb)}.indexOf(k) < 0; })[0])`).then(JSON.parse);
    // 量挑選格子的底色：對的串（還按著）跟錯的串（再多拖一格）顏色一樣、沒有第二種顏色
    const bgOf = (cells) => js(`JSON.stringify((function () { var cv = document.querySelector('.numgrid-board'), x = cv.getContext('2d'), c = cv.width / ${g.cols}, ch = cv.height / ${g.rows}; return ${JSON.stringify(cells)}.map(function (k) { var d = x.getImageData(Math.round((k % ${g.cols}) * c + c * 0.12), Math.round(Math.floor(k / ${g.cols}) * ch + ch * 0.12), 1, 1).data; return d[0] + ',' + d[1] + ',' + d[2]; }); })())`).then(JSON.parse);
    const before0 = (await geom1()).score, vals0 = (await geom1()).vals;
    await hold(g, pb); await sleep(150);
    const goodBg = await bgOf(pb), goodInfo = (await head()).info;
    await move(g, last, extra); await sleep(150);
    const badBg = await bgOf(pb.concat([extra])), badInfo = (await head()).info;
    ok(new Set(goodBg.concat(badBg)).size === 1, '拖的時候，對的串和錯的串挑選格子的底色完全一樣（不提示）：' + [...new Set(goodBg.concat(badBg))].join(' / '));
    ok(goodInfo === badInfo && /^得分/.test(goodInfo), '標題列在兩種情況也一樣：' + goodInfo);
    await release(g, extra); await sleep(120);
    g2 = await geom1();
    const red = await bgOf(pb.concat([extra]));
    ok(g2.score === before0 && g2.sel.length === 0 && g2.vals.join() === vals0.join(), '多拖一格（最後一段湊不滿 10）→ 放開後整串失敗：完全不計分、盤面不動、挑選清掉');
    ok(red.every(c => { const [r, gg, b] = c.split(',').map(Number); return r > 150 && gg < 110 && b < 110; }), '失敗的那幾格閃紅：' + red[0]);
    ok(/失敗/.test((await head()).info), '標題列右邊寫失敗：' + (await head()).info);
    const shotD = await cdp.send('Page.captureScreenshot', { format: 'png' });
    if (process.env.SHOT) (await import('node:fs')).writeFileSync(process.env.SHOT + '_fail.png', Buffer.from(shotD.data, 'base64'));
    await sleep(900);
    const after = await bgOf(pb);
    ok(after.every(c => { const [r, gg] = c.split(',').map(Number); return r > 230 && gg > 230; }), '閃紅約 0.65 秒後恢復原本的格子：' + after[0]);
    await drag(g, pb); await calm();
    ok((await geom1()).score === before0 + gainOf(vals0, pb), '同一串正確地拖（不多拖）→ 放開就得 ' + gainOf(vals0, pb) + ' 分');
  }
  // ═══ 二之二、多次拖曳＋「操作說明」彈窗 ═══
  {
    await openGame(cdp, GAME, { root: ROOT });
    await waitFor('!!document.querySelector(".numgrid-board")'); await gotoLevel(20);
    const left = () => js('Reaction.current.debug.api().timeLeft()');
    const shot = async (name) => { if (process.env.SHOT) (await import('node:fs')).writeFileSync(process.env.SHOT + '_' + name + '.png', Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'png' })).data, 'base64')); };
    const dlg = () => js(`JSON.stringify((function () { var d = document.querySelector('.numgrid-help'); if (!d) return null; var card = d.querySelector('.dlg__card'), cv = d.querySelector('.numgrid-demo__board'), host = document.querySelector('#screen').getBoundingClientRect(), c = card.getBoundingClientRect(), b = cv.getBoundingClientRect(), f = d.querySelector('.numgrid-demo__finger');
      var kids = [].map.call(card.querySelectorAll('.dlg__title, .dlg__sub, .numgrid-demo, .numgrid-howto, .dlg__btns'), function (e) { var r = e.getBoundingClientRect(); return [e.className.split(' ')[0], Math.round(r.top - c.top), Math.round(r.bottom - c.top)]; });
      return { title: d.querySelector('.dlg__title').textContent, btns: [].map.call(d.querySelectorAll('.dlg__btns .btn'), function (e) { return e.textContent; }), lines: [].map.call(d.querySelectorAll('.numgrid-howto__line'), function (e) { return e.textContent; }),
        on: [].map.call(d.querySelectorAll('.numgrid-howto__line'), function (e) { return e.classList.contains('numgrid-howto__line--on'); }).indexOf(true), kids: kids, over: card.scrollHeight - card.clientHeight, overX: card.scrollWidth - card.clientWidth,
        inHost: c.top >= host.top - 0.5 && c.bottom <= host.bottom + 0.5, boardW: b.width, boardH: b.height, share: (b.bottom - c.top) / c.height, checked: d.querySelector('.numgrid-demo .numgrid-check__box').checked,
        okOff: d.querySelector('.numgrid-demo .numgrid-ok').classList.contains('numgrid-ok--off'), finger: parseFloat(f.style.opacity || '0'), score: d.querySelector('.numgrid-demo__score').textContent,
        lastBtn: d.querySelector('.dlg__btns').getBoundingClientRect().bottom - c.top, cardH: c.height, bg: getComputedStyle(d).backgroundColor }; })())`).then(JSON.parse);
    const dlgBtn = async (text) => { const r = await js(`JSON.stringify((function () { var b = [].filter.call(document.querySelectorAll('.numgrid-help .dlg__btns .btn'), function (e) { return e.textContent === '${text}'; })[0]; var r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })())`).then(JSON.parse); await clickAt(r.x, r.y); await sleep(200); };
    let box = await rect('.numgrid-check__box');
    await clickAt(box.x, box.y); await sleep(250);
    let d = await dlg();
    ok(d && d.title === '多次拖曳方式' && (await js('Reaction.current.debug.api().multi()')) === true, '勾「可多次拖曳」→ 彈出「多次拖曳方式」操作說明');
    ok(d.btns.join() === '下一則,知道了' && d.lines.length === 4 && d.checked === true && d.okOff === false, '彈窗：下一則、知道了；4 行說明；示範的勾選框打勾、確定可以按');
    ok(d.over <= 0 && d.overX <= 0 && d.inHost && d.lastBtn <= d.cardH + 0.5, '彈窗內容全部放得下、不用捲動（超出 ' + d.over + 'px）：' + JSON.stringify(d.kids));
    ok(d.boardW >= 300 && d.share > 0.5 && d.share < 0.75, '示範盤面在上面約 2/3（盤面 ' + d.boardW.toFixed(0) + '×' + d.boardH.toFixed(0) + '，下緣在卡片的 ' + (d.share * 100).toFixed(0) + '%）');
    const t0 = await left(); await sleep(1500);
    ok(Math.abs((await left()) - t0) < 1, '彈窗開著的時候倒數暫停（' + t0.toFixed(0) + ' → ' + (await left()).toFixed(0) + ' ms）');
    await shot('help_multi_a');
    const seen = new Set(); let fingerGone = false, gained = false;
    for (let i = 0; i < 90 && !(seen.size === 4 && gained); i++) {
      const q = await dlg(); seen.add(q.on); if (q.finger === 0) fingerGone = true; if (!/得分 0$/.test(q.score)) gained = true;
      if (q.on === 1 && !seen.has('s1')) { seen.add('s1'); seen.delete('s1'); await shot('help_multi_b'); }
      await sleep(200);
    }
    ok(seen.size === 4 && fingerGone && gained, '多次拖曳的示範：說明四行依序亮、手指會消失、最後得分（亮過 ' + [...seen].join() + '）');
    await dlgBtn('下一則'); d = await dlg();
    ok(d.title === '單次拖曳方式' && d.lines.length === 3 && d.checked === false && d.okOff === true && d.over <= 0, '下一則 → 「單次拖曳方式」（3 行；示範沒勾、確定變淡）');
    await sleep(2100); await shot('help_single');
    await dlgBtn('下一則'); ok((await dlg()).title === '多次拖曳方式', '再下一則 → 回到「多次拖曳方式」');
    const t1 = await left(); await dlgBtn('知道了'); await sleep(900);
    ok((await dlg()) === null && t1 - (await left()) > 600, '知道了 → 彈窗關掉、倒數接著走');
    ok((await rect('.numgrid-ok')).dis === false, '勾起來之後「確定」可以按');
    // 沒挑就按確定
    let okb = await rect('.numgrid-ok');
    await clickAt(okb.x, okb.y); await sleep(100);
    ok(/先拖曳/.test((await head()).info), '沒挑任何格子就按確定：' + (await head()).info);
    await sleep(1600);
    // 分三段拖：中間 → 從終點往後 → 從起點往前 → 確定
    g = await geom();
    const p = await best(g.vals), n = p.length;
    ok(n >= 5, '盤面上最好的一串有 ' + n + ' 格（分三段拖）');
    const a = Math.floor(n / 3), b = Math.min(n - 1, a + 2), mid = p.slice(a, b + 1);
    await drag(g, mid); await sleep(150);
    let q = await geom1();
    ok(q.sel.join() === mid.join() && q.score === 0 && q.vals.join() === g.vals.join(), '放開不計算：挑選留著（' + q.sel.length + ' 格）');
    // 虛線框：量起點、終點、中間格左側邊緣的純白像素，看 1.8 秒內的變化
    const ring = (k) => js(`(function () { var cv = document.querySelector('.numgrid-board'), x = cv.getContext('2d'), c = cv.width / ${g.cols}, ch = cv.height / ${g.rows}, d = x.getImageData(Math.round((${k} % ${g.cols}) * c), Math.round(Math.floor(${k} / ${g.cols}) * ch + ch * 0.2), Math.round(c * 0.16), Math.round(ch * 0.6)).data, n = 0; for (var i = 0; i < d.length; i += 4) if (d[i] > 250 && d[i + 1] > 250 && d[i + 2] > 250) n++; return n; })()`);
    const samples = [[], [], []];
    for (let i = 0; i < 24; i++) { samples[0].push(await ring(mid[0])); samples[1].push(await ring(mid[mid.length - 1])); samples[2].push(await ring(mid[1])); await sleep(80); }
    const blink = (arr) => Math.max(...arr) > 25 && Math.min(...arr) < 5;
    ok(blink(samples[0]) && blink(samples[1]), '起點、終點有黑白虛線框、會閃（起點白點 ' + Math.min(...samples[0]) + '～' + Math.max(...samples[0]) + '、終點 ' + Math.min(...samples[1]) + '～' + Math.max(...samples[1]) + '）');
    ok(Math.max(...samples[2]) < 25, '中間的格子沒有框（白點最多 ' + Math.max(...samples[2]) + '）');
    for (let i = 0; i < 20 && (await ring(mid[0])) < 25; i++) await sleep(50);
    await shot('multi_frames');
    // 按中間：不理會
    await tap(g, mid[1]); await sleep(100);
    ok((await geom1()).sel.join() === mid.join(), '點中間的格子：挑選不動');
    // 從終點往後接
    const tail = p.slice(b);
    if (tail.length > 1) await drag(g, tail);
    await sleep(150);
    ok((await geom1()).sel.join() === p.slice(a).join(), '從終點接著往後拖：' + (await geom1()).sel.length + ' 格');
    // 從起點往前接
    const front = p.slice(0, a + 1).reverse();
    if (front.length > 1) await drag(g, front);
    await sleep(150);
    q = await geom1();
    ok(q.sel.join() === p.slice().reverse().join() && q.score === 0, '從起點往前接：整串 ' + q.sel.length + ' 格、起點變成最後一格、還沒計分');
    // 點別的地方（沒有拖）：挑選留著
    const other = [...Array(g.vals.length).keys()].find(k => p.indexOf(k) < 0);
    await tap(g, other); await sleep(150);
    ok((await geom1()).sel.length === n, '點別的格子沒有拖：舊的挑選留著');
    const want = n * (n + 1) / 2;
    okb = await rect('.numgrid-ok'); await clickAt(okb.x, okb.y); await sleep(80);
    q = await geom1();
    ok(q.score >= want && q.sel.length === 0, '按「確定」才收走計分：得 ' + q.score + ' 分（這一串 ' + want + '）');
    await calm();
    // 收不走的兩格：按確定
    g = await geom(); const bp = badPair(g);
    await drag(g, bp); await sleep(100);
    const sc0 = (await geom1()).score;
    okb = await rect('.numgrid-ok'); await clickAt(okb.x, okb.y); await sleep(150);
    q = await geom1();
    if (SUM) ok(q.sel.length === 0 && q.score === sc0 && /失敗/.test((await head()).info), '湊錯按確定：整串失敗、清掉（' + (await head()).info + '）');
    else ok(q.sel.length === 2 && q.score === sc0 && /至少連 3 格/.test((await head()).info), '太短按確定：提醒、挑選留著繼續拖（' + (await head()).info + '）');
    // 從別處拖出去＝重選
    await sleep(900); g = await geom();
    await drag(g, bp); await sleep(100);
    const far = (() => { for (let k = g.vals.length - 1; k >= 0; k--) { for (const m of [k - 1, k - g.cols]) { if (m < 0 || (m === k - 1 && k % g.cols === 0) || bp.indexOf(k) >= 0 || bp.indexOf(m) >= 0) continue; if (SUM || Math.abs(g.vals[k] - g.vals[m]) === 1) return [k, m]; } } return null; })();
    await drag(g, far); await sleep(100);
    ok((await geom1()).sel.join() === far.join(), '從別的格子拖出去：換成新的一串');
    // 記住選擇
    await openGame(cdp, GAME, { root: ROOT });
    await waitFor('!!document.querySelector(".numgrid-board")'); await sleep(500);
    box = await rect('.numgrid-check__box');
    ok(box.checked === true && (await rect('.numgrid-ok')).dis === false && (await dlg()) === null, '重開遊戲：記得上次勾了「可多次拖曳」，不會自己跳說明');
    // ❓：打開目前方式的說明
    let hb = await rect('.numgrid-helpbtn'); await clickAt(hb.x, hb.y); await sleep(250);
    ok((await dlg()).title === '多次拖曳方式', '❓ → 目前方式（多次）的操作說明');
    await dlgBtn('知道了');
    // 取消勾選：單次說明、挑選清掉
    g = await geom(); await drag(g, badPair(g)); await sleep(100);
    box = await rect('.numgrid-check__box'); await clickAt(box.x, box.y); await sleep(250);
    d = await dlg();
    ok(d.title === '單次拖曳方式' && (await geom1()).sel.length === 0 && (await rect('.numgrid-ok')).dis === true, '取消勾選 → 「單次拖曳方式」說明、挑選清掉、「確定」不能按');
    await dlgBtn('知道了');
    hb = await rect('.numgrid-helpbtn'); await clickAt(hb.x, hb.y); await sleep(250);
    ok((await dlg()).title === '單次拖曳方式', '❓ → 目前方式（單次）的操作說明');
    await js('Reaction.current.debug.goto(3); 1'); await sleep(500);
    ok((await dlg()) === null, '換關卡時說明彈窗跟著收掉');
    await openGame(cdp, GAME, { root: ROOT }); await waitFor('!!document.querySelector(".numgrid-board")'); await gotoLevel(20);
  }
  // ═══ 五、各個關卡：每次拖最長的一串，一直到達標 ═══
  for (const lv of [1, 8, 20, 30]) {
    await gotoLevel(lv);
    g = await geom();
    ok(g && g.level === lv && g.cell.h >= 44, '第 ' + lv + ' 關：棋盤 ' + g.cols + '×' + g.rows + '、目標 ' + g.target + ' 分；每格 ' + g.cell.w + '×' + g.cell.h + 'px');
    let used = 0, done = false;
    for (let i = 0; i < 220 && !done; i++) {     // 目標分數是玩家自己調的（高關卡要收幾十串），上限放寬
      if (await js('Reaction.current.debug.api().over')) break;
      g = await geom1();
      const p = await best(g.vals);
      if (p.length < 3) break;
      await drag(g, p); used++; await calm();
      done = (await head()).info.replace(/^得分 /, '').split('／').map(Number).reduce((a, b) => a >= b) || await js('Reaction.current.debug.api().over');
    }
    const h2 = await head();
    const [sc2, tg] = h2.info.replace('得分 ', '').split('／').map(Number);
    ok(sc2 >= tg, '第 ' + lv + ' 關：用滑鼠每次拖最長的一串（放開就算），拖 ' + used + ' 次 → 達標（' + h2.info + '）');
    ok(await waitFor('Reaction.current.debug.state().level === ' + (lv + 1), 6000), '第 ' + lv + ' 關：過關後進下一關');
  }
  // 版面截圖
  await gotoLevel(20); await sleep(300);
  g = await geom();
  const pz = await best(g.vals); await drag(g, pz.slice(0, 5));
  const c5 = centerOf(g, pz[4]); await mouse('mousePressed', c5.x, c5.y); await mouse('mouseMoved', c5.x + 1, c5.y); await sleep(150);
  const shotC = await cdp.send('Page.captureScreenshot', { format: 'png' });
  await mouse('mouseReleased', c5.x, c5.y);
  const fs = await import('node:fs');
  if (process.env.SHOT) fs.writeFileSync(process.env.SHOT + '_sel.png', Buffer.from(shotC.data, 'base64'));
  // ═══ 七、爆炸方格的演出與重新安排盤面 ═══
  await openGame(cdp, GAME, { root: ROOT });
  await waitFor('!!document.querySelector(".numgrid-board")'); await sleep(600);
  await js('Reaction.current.test.setBlast(6, 12, 1); 1');     // 爆炸方格的參數固定成 6／12 來測（正式遊戲的值玩家自己調，這裡不跟著它）
  await js(`window.__sfx = []; (function () { var o = Sfx.play; Sfx.play = function (n, a, d) { window.__sfx.push([n, a == null ? null : a, d == null ? null : Math.round(d * 1000)]); return o.apply(this, arguments); }; })(); 1`);
  const fxi = () => js('JSON.stringify(Reaction.current.debug.api().fxInfo())').then(JSON.parse);
  const sfxNames = () => js('JSON.stringify(window.__sfx)').then(JSON.parse);
  const setBoard = (vals, bombs) => js(`(function () { var a = Reaction.current.debug.api(), st = a.game; ${JSON.stringify(vals)}.forEach(function (v, i) { st.vals[i] = v; }); st.bombs.fill(null); ${JSON.stringify(bombs)}.forEach(function (b) { st.bombs[b[0]] = b[1]; }); a.select([]); return 1; })()`);
  g = await geom();
  const nine = () => new Array(g.vals.length).fill(9);
  // (1) 拖 7～8 格（超過 6）→ 獲得爆炸方格
  const cells7 = SUM ? [0, 1, 2, 3, 4, 9, 8, 7] : [0, 1, 2, 3, 4, 9, 8];
  { const v = nine(); cells7.forEach((k, i) => { v[k] = SUM ? (i % 2 ? 6 : 4) : 1 + (i % 2); });
    await setBoard(v, []); g = await geom();
    await hold(g, cells7); const before = (await sfxNames()).length; await release(g, cells7[cells7.length - 1]);
    let sawFx = false; for (let i = 0; i < 12; i++) { if ((await fxi()).fx > 0) sawFx = true; await sleep(30); }
    const nm = (await sfxNames()).slice(before);
    ok(sawFx, '拖 ' + cells7.length + ' 格放開：有動畫在播');
    ok(nm.some(x => x[0] === 'bombmake' && x[2] > 100), '獲得爆炸方格：bombmake 音效排在變身的那一刻（延遲 ' + JSON.stringify(nm.find(x => x[0] === 'bombmake')) + '）');
    ok(await waitFor('(function () { var i = Reaction.current.debug.api().fxInfo(); return i.bombs === 1 && !i.busy; })()', 6000), '動畫播完：盤面上有 1 個爆炸方格、可以再拖');
    ok((await fxi()).bombs === 1 && (await js('Reaction.current.debug.api().game.bombs.filter(Boolean).length')) === 1, '剛好 1 個爆炸方格'); }
  // (2) 引爆：垂直爆炸方格在第 2 列第 2 欄，這一串橫著經過它 → 同欄其餘格子被衝破
  { const rows = g.rows, cols = g.cols, at = 2 * cols + 2, cs = SUM ? [at, at + 1] : [at, at + 1, at + 2], v = nine();
    cs.forEach((k, i) => { v[k] = SUM ? (i ? 6 : 4) : 1 + (i % 2); });
    await setBoard(v, [[at, 'v']]); g = await geom();
    const b0 = (await sfxNames()).length; await hold(g, cs); await release(g, cs[cs.length - 1]);
    let maxShake = 0, sawFx = false; for (let i = 0; i < 20; i++) { const f = await fxi(); if (f.shake > maxShake) maxShake = f.shake; if (f.fx > 3) sawFx = true; await sleep(30); }
    const nm = (await sfxNames()).slice(b0), hits = nm.filter(x => x[0] === 'bombhit');
    ok(nm.some(x => x[0] === 'bombblast' && x[2] > 50), '引爆：bombblast 音效排在蓄力之後（延遲 ' + JSON.stringify(nm.find(x => x[0] === 'bombblast')) + '）');
    ok(hits.length === rows - 1, '光束衝破同欄其餘 ' + (rows - 1) + ' 格：每格一聲 bombhit（實際 ' + hits.length + '）');
    ok(hits.every((x, i) => i === 0 || x[2] >= hits[i - 1][2] - 5) && hits[0][2] < hits[hits.length - 1][2], '衝破的聲音依時間先後排好（延遲 ' + hits.map(x => x[2]).join(',') + '）');
    ok(maxShake >= 1 && sawFx, '引爆：盤面震動、同時有很多動畫（碎片、光束、衝擊波）');
    ok(await waitFor('(function () { var i = Reaction.current.debug.api().fxInfo(); return i.fx === 0 && i.shake === 0 && !i.busy; })()', 6000), '演完之後動畫清乾淨、震動停止（盤面不會一直歪著）');
    ok(await js('document.querySelector(".numgrid-board").style.transform') === '', '盤面的位移（震動）回到原位'); }
  // (3) 盤面卡住 → 重新安排
  { const gr = { cols: g.cols, n: g.vals.length };
    const v = SUM ? nine().map((x, i) => i === 0 ? 1 : (i === 1 || i === gr.cols) ? 3 : 9) : g.vals.map((x, i) => Math.floor(i / gr.cols) < 3 ? 2 : 3);
    const bombs = [[3, 'h'], [gr.n - 2, 'x']];
    await setBoard(v, bombs); g = await geom();
    ok(!(await js(`Reaction.current.test.hasMove(Reaction.current.debug.api().info.gr, Reaction.current.debug.api().game.vals)`)), '測試盤面：沒有能收走的一串');
    const bag = v.slice().sort().join();
    const b0 = (await sfxNames()).length, stuck = await js('Reaction.current.debug.api().checkStuck()');
    ok(stuck === true, '檢查到盤面卡住，開始重新安排');
    const seq = []; let popupText = '', busyDuring = true;
    for (let i = 0; i < 160; i++) {
      const f = await fxi(); if (f.shuf && seq[seq.length - 1] !== f.shuf) seq.push(f.shuf);
      if (!popupText) popupText = await js('(function () { var e = document.querySelector(".numgrid-popup"); return e ? [].map.call(e.children, function (c) { return c.textContent; }).join("／") : ""; })()');
      if (f.shuf && !f.busy) busyDuring = false;
      if (!f.shuf && seq.length) break; await sleep(40);
    }
    ok(popupText === '沒有可消除的方塊，／重新安排盤面', '小彈窗的字：' + popupText);
    ok(seq.join('>') === 'popup>clear>gap>refill', '依序：彈窗 → 清空盤面 → 空盤 → 重新落下（' + seq.join('>') + '）');
    ok(busyDuring, '重新安排的過程中手指不能拖');
    ok(await waitFor('!document.querySelector(".numgrid-popup")', 3000), '新盤面落定之後，彈窗收掉');
    const after = JSON.parse(await js('JSON.stringify((function () { var a = Reaction.current.debug.api(); return { vals: a.game.vals, bombs: a.game.bombs.filter(Boolean).sort(), has: Reaction.current.test.hasMove(a.info.gr, a.game.vals), busy: a.fxInfo().busy }; })())'));
    ok(after.vals.slice().sort().join() === bag, '方格全部保留：每個數字的個數都沒變');
    ok(after.bombs.join() === 'h,x', '爆炸方格（h、x）都還在，只是換了位置');
    ok(after.has && !after.busy, '新盤面有能收走的一串、可以拖了');
    ok((await sfxNames()).slice(b0).some(x => x[0] === 'shuffle'), '播了重新安排的音效'); }

  // ═══ 六、時間到 ═══
  await openGame(cdp, GAME, { root: ROOT });
  await waitFor('!!document.querySelector(".numgrid-board")'); await sleep(500);
  await js('Reaction.current.debug.wrong(); 1'); await sleep(700);
  ok(await waitFor('!!document.querySelector(".dlg--result")', 12000), '時間到之後跳出結算');
  const card = await js('JSON.stringify([].map.call(document.querySelectorAll(".dlg--result .rx-result__line"), function (e) { return e.textContent; }))').then(JSON.parse);
  ok(card.join('｜').indexOf('時間到') >= 0 && card.join('｜').indexOf('目標') >= 0, '結算說明：' + card.join('｜'));
  const stg = await js('JSON.stringify((function () { var e = document.querySelector(".dlg--result .rx-result__label .rx-result__stage"), l = document.querySelector(".dlg--result .rx-result__label"); return e ? { stage: e.textContent, label: l.textContent, border: getComputedStyle(e).borderTopWidth, color: getComputedStyle(e).color, radius: getComputedStyle(e).borderTopLeftRadius } : null; })())').then(JSON.parse);
  ok(stg && ['小學', '中學', '高中', '大學', '碩士', '博士'].includes(stg.stage) && stg.label.length > stg.stage.length, '結算：評價「' + (stg && stg.label.replace(stg.stage, '')) + '」後面加上學歷階段「' + (stg && stg.stage) + '」');
  ok(stg && stg.border === '1px' && stg.color === 'rgb(0, 0, 0)' && parseFloat(stg.radius) > 100, '階段是藥丸形狀：細黑框、黑字（' + JSON.stringify(stg) + '）');
} finally { cdp.close(); }
console.log(bad ? 'FAILED ' + bad + ' / ' + total : 'ALL PASS（' + total + ' 項檢查）');
process.exit(bad ? 1 : 0);
