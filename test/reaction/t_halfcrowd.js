// 一半的人：人數、重疊限制、越後面越不平均、數數動畫、圈選與點選（V1.59 玩法改版）
const fs = require('fs'), path = require('path');
const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_halfcrowd.js'); const T = G.test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; if (bad < 30) console.log('FAIL', m); } };
const W = 472, H = 450, SEED = seedOf(20261010), rnd = rng(SEED);
ok(Math.abs(T.skewAt(1)) < 1e-9 && Math.abs(T.skewAt(T.RAMP_LEVELS) - T.SKEW_MAX) < 1e-9 && T.skewAt(40) === T.skewAt(T.RAMP_LEVELS), '不平均程度 0 → ' + T.SKEW_MAX);
// V1.27：圓形個數隨關卡線性變多，每關只在基準上下抖動，不會某一關突然冒出一大堆（以前是在 N_RANGE 裡完全隨機）
{ let prevMax = 0;
  for (let lv = 1; lv <= 40; lv++) {
    const base = T.N_RANGE[0] + (T.N_RANGE[1] - T.N_RANGE[0]) * Math.min(1, (lv - 1) / (T.RAMP_LEVELS - 1));
    let lo = 1e9, hi = -1;
    for (let i = 0; i < 400; i++) { const n = T.nAt(lv, rnd); lo = Math.min(lo, n); hi = Math.max(hi, n); ok(n % 2 === 0 && n >= T.N_RANGE[0] && n <= T.N_RANGE[1], '個數在 N_RANGE 內且是偶數 lv' + lv + ' n=' + n); ok(Math.abs(n - base) <= T.N_JITTER + 2 + 1e-9, '個數貼著線性基準 lv' + lv + ' n=' + n + ' base=' + base.toFixed(1)); }
    ok(lo >= prevMax - 2 * T.N_JITTER - 2, '第 ' + lv + ' 關最少 ' + lo + ' 個，不會比前面的關卡少一大截'); prevMax = hi;
  }
  ok(T.nAt(1, rnd) <= T.N_RANGE[0] + T.N_JITTER + 2 && T.nAt(T.RAMP_LEVELS, rnd) >= T.N_RANGE[1] - T.N_JITTER - 2, '第 1 關接近最少、到頂的那一關接近最多');
  // 連續兩關相差有限（不會突然跳）
  let maxJump = 0; for (let i = 0; i < 2000; i++) { const lv = 1 + (i % 39); maxJump = Math.max(maxJump, Math.abs(T.nAt(lv + 1, rnd) - T.nAt(lv, rnd))); }
  ok(maxJump <= 2 * T.N_JITTER + 2 + Math.ceil((T.N_RANGE[1] - T.N_RANGE[0]) / (T.RAMP_LEVELS - 1)) + 2, '相鄰兩關個數最多差 ' + maxJump); }
// 數數量動畫：左右成對數（綠＋藍），多出來的那一邊變紅（例如左 3 右 5：右邊 3 組成對、多 2 個紅）
{ const p = T.countPlan(3, 5); ok(p.pairs === 3 && p.extra === 2 && p.side === 1, '左 3 右 5：3 對＋右邊多 2：' + JSON.stringify(p));
  const q2 = T.countPlan(7, 4); ok(q2.pairs === 4 && q2.extra === 3 && q2.side === -1, '左 7 右 4：左邊多 3');
  const q3 = T.countPlan(6, 6); ok(q3.extra === 0 && q3.side === 0 && q3.pairs === 6, '一樣多：沒有紅色');
  ok(JSON.stringify(T.planAt(p, 0)) === '{"pairs":0,"extra":0}' && JSON.stringify(T.planAt(p, 1)) === '{"pairs":3,"extra":2}', '動畫起點與終點');
  let prevS = { pairs: 0, extra: 0 }; for (let k = 0; k <= 100; k++) { const s2 = T.planAt(p, k / 100); ok(s2.pairs >= prevS.pairs && s2.extra >= prevS.extra && (s2.extra === 0 || s2.pairs === 3), '先數成對、數完才數多出來的，只增不減'); prevS = s2; } }
{ const src = require('fs').readFileSync(require('path').resolve(__dirname, '../../js/reaction_halfcrowd.js'), 'utf8'), css = require('fs').readFileSync(require('path').resolve(__dirname, '../../css/games/reaction_halfcrowd.css'), 'utf8').replace(/[ \t]*\/\*[\s\S]*?\*\//g, '');
  ok(src.indexOf("'halfcrowd-circle--g'") > 0 && src.indexOf("'halfcrowd-circle--b'") > 0 && src.indexOf("'halfcrowd-circle--r'") > 0 && /\.halfcrowd-circle--b \{[^}]*c-blue/.test(css) && /\.halfcrowd-circle--r \{[^}]*c-bad-light/.test(css), '左綠、右藍、多出來的紅'); }
ok(Math.abs(T.minDist(15, 15) - (1 - T.OVERLAP) * 30) < 1e-9, '兩個半徑 15 的圓，圓心距離至少 ' + ((1 - T.OVERLAP) * 30) + '（最多重疊 ' + T.OVERLAP * 100 + '%，玩家自己調過）');
// 出題：每一關都放得下全部的人（偶數）、在範圍內、不超過重疊限制。實際畫面的人群區約 472×547
const AW = 472, AH = 547;
const spread = {};
let nul = 0, slow = 0;
for (const lv of [1, 2, 3, 5, 8, 10, 15, 20, 25, 30, 45, 90]) {
  let off = 0; const NQ = 30;
  for (let k = 0; k < NQ; k++) {
    const t1 = Date.now(), q = T.makeLevel(lv, AW, AH, rnd); if (Date.now() - t1 > 400) slow++;
    if (!q) { nul++; continue; }
    ok(q.N % 2 === 0 && q.N >= T.N_RANGE[0] && q.N <= T.N_RANGE[1] && q.circles.length === q.N, '個數是 N_RANGE 內的偶數 lv' + lv + ' N=' + q.N);
    let worst = 1e9;
    for (let i = 0; i < q.N; i++) {
      const a = q.circles[i];
      ok(a.r >= T.R_RANGE[0] && a.r <= T.R_RANGE[1] && a.x >= T.EDGE + a.r - 1e-6 && a.x <= AW - T.EDGE - a.r + 1e-6 && a.y >= T.EDGE + a.r - 1e-6 && a.y <= AH - T.EDGE - a.r + 1e-6, '人在範圍內');
      for (let j = i + 1; j < q.N; j++) { const b = q.circles[j]; worst = Math.min(worst, Math.hypot(a.x - b.x, a.y - b.y) - T.minDist(a.r, b.r)); }
    }
    ok(worst >= -1e-6, '重疊不超過限制 lv' + lv);
    const xs = q.circles.map(c => c.x).sort((a, b) => a - b); off += Math.abs((xs[q.N / 2 - 1] + xs[q.N / 2]) / 2 - AW / 2);   /* 中位數偏離中央多遠 */
  }
  spread[lv] = off / NQ;
}
console.log('人群中位數離畫面中央（px）：' + [1, 10, 20, 30].map(l => 'lv' + l + ' ' + spread[l].toFixed(1)).join('、'));
ok(nul === 0, '每一關都出得了題（失敗 ' + nul + '）');
ok(slow === 0, '出題夠快');
ok(spread[30] > 25 && spread[30] > spread[10], '越後面人群越擠在某一邊');
// ═══ V1.59 玩法改版：用手指畫圈圈選、點一下加選或取消 ═══
{
  const sq = [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 100 }, { x: 0, y: 100 }];
  ok(T.pointInPolygon(50, 50, sq) && !T.pointInPolygon(150, 50, sq) && !T.pointInPolygon(-1, 50, sq) && !T.pointInPolygon(50, 101, sq), '點在多邊形內外');
  ok(T.polygonArea(sq) === 10000 && T.polygonArea(sq.slice().reverse()) === 10000, '面積（順時針、逆時針一樣）');
  ok(T.polygonArea([{ x: 0, y: 0 }, { x: 80, y: 1 }, { x: 160, y: 0 }]) < T.MIN_AREA, '一條幾乎直的滑動不算圈');
  // 凹形（C 字形）：缺口裡的點不算在內
  const cShape = [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 30 }, { x: 30, y: 30 }, { x: 30, y: 70 }, { x: 100, y: 70 }, { x: 100, y: 100 }, { x: 0, y: 100 }];
  ok(T.pointInPolygon(15, 50, cShape) && !T.pointInPolygon(70, 50, cShape) && T.pointInPolygon(70, 15, cShape), '凹進去的缺口不算圈住');
  const cs = [{ x: 20, y: 20, r: 10 }, { x: 80, y: 20, r: 10 }, { x: 105, y: 50, r: 15 }, { x: 50, y: 50, r: 12 }];
  ok(T.insideLasso(cs, sq).join() === '0,1,3', '圈到的是中心在範圍裡的人（臉有一部分在圈裡、中心在外面的不算）：' + T.insideLasso(cs, sq));
  ok(T.insideLasso(cs, [{ x: 0, y: 0 }, { x: 10, y: 0 }]).length === 0, '不到三個點不算圈');
  ok(T.hitPerson(cs, 22, 22) === 0 && T.hitPerson(cs, 80 + 10 + T.TAP_PAD - 1, 20) === 1 && T.hitPerson(cs, 300, 300) === -1, '點到最近的那個人；離太遠誰都沒點到');
  ok(T.hitPerson([{ x: 100, y: 100, r: 20 }, { x: 130, y: 100, r: 20 }], 118, 100) === 1, '兩個人之間點下去：算中心比較近的那一個');
  // 實際出題：圈住整個畫面＝全部選到；圈左半邊＝中心在左半邊的人
  const q = T.makeLevel(20, AW, AH, rnd);
  ok(T.insideLasso(q.circles, [{ x: -5, y: -5 }, { x: AW + 5, y: -5 }, { x: AW + 5, y: AH + 5 }, { x: -5, y: AH + 5 }]).length === q.N, '整個畫面圈起來＝全部');
  ok(T.insideLasso(q.circles, [{ x: -5, y: -5 }, { x: AW / 2, y: -5 }, { x: AW / 2, y: AH + 5 }, { x: -5, y: AH + 5 }]).length === q.circles.filter(c => c.x < AW / 2).length, '圈左半邊');
  const src = fs.readFileSync(path.resolve(__dirname, '../../js/reaction_halfcrowd.js'), 'utf8'), css = fs.readFileSync(path.resolve(__dirname, '../../css/games/reaction_halfcrowd.css'), 'utf8').replace(/[ \t]*\/\*[\s\S]*?\*\//g, '').split(/\s+/).join(' ');
  ok(/\.halfcrowd-sel \{[^}]*fill: none;[^}]*stroke: var\(--c-orange\);[^}]*stroke-width: [56]/.test(css), '已選取＝橘色粗圓框');
  ok(T.timeFor(1) === T.TIME_FIRST && T.timeFor(2) - T.timeFor(1) === T.TIME_STEP && T.timeFor(30) === T.TIME_FIRST + 29 * T.TIME_STEP, '限時：第 1 關 ' + T.TIME_FIRST + ' 秒，每關加 ' + T.TIME_STEP + ' 秒');
  ok(/api\.timer\(timeFor\(level\) \* 1000,/.test(src), '倒數用 timeFor(level)');
  ok(/selLayer = kit\.svg\('g', \{\}, svg\)/.test(src) && src.indexOf('selLayer = kit.svg') > src.indexOf("faceLayer = kit.svg('g'"), '黑框畫在人像上面');
  ok(/touch-action: none/.test(/\.halfcrowd-pad \{[^}]*\}/.exec(css)[0]), '畫圈區關掉瀏覽器手勢');
  ok(!/halfcrowd-line|halfcrowd-bar|halfcrowd-knob/.test(src + css), '舊的豎線與橫桿拿掉了');
  ok(/畫圈/.test(G.rule) && /點一下/.test(G.rule) && /取消/.test(G.rule) && !/橫桿|豎線/.test(G.rule), '玩法說明改成圈選與點選');
  ok(!/已選 |選了 ' \+ [a-zA-Z.]*length \+ ' ／/.test(src), '畫面上不即時顯示已選幾個');
}
// ═══ V1.40.0 玩家回饋：圓點圖案改成人像 emoji ═══
{ const kit = Reaction.kit;
  const USER_LIST = '👩👨🧑👧👦🧒👶👵👴🧓👩‍🦰👨‍🦰👩‍🦱👨‍🦱👩‍🦳👨‍🦳👱‍♀️👱‍♂️👸🤴👳‍♀️👳‍♂️👲🧔🤶🎅';
  ok(kit.PERSON_EMOJI.join('') === USER_LIST && kit.PERSON_EMOJI.length === 26 && new Set(kit.PERSON_EMOJI).size === 26, '人像 emoji 清單 ＝ 玩家指定的 26 種（kit.PERSON_EMOJI），複合 emoji（👩‍🦰、👱‍♀️、👳‍♂️…）各是一個字串');
  ok(kit.PERSON_EMOJI.filter(e => Array.from(e).length > 1).length === 10, '10 個是複合 emoji（髮色、性別變體；字串不能被拆開）');
  const src = fs.readFileSync(path.resolve(__dirname, '../../js/reaction_halfcrowd.js'), 'utf8'), css = fs.readFileSync(path.resolve(__dirname, '../../css/games/reaction_halfcrowd.css'), 'utf8').replace(/[ \t]*\/\*[\s\S]*?\*\//g, '').split(/\s+/).join(' ');
  ok(/emojiPng\.svg\(faceLayer, kit\.pick\(kit\.PERSON_EMOJI, api\.rand\), c\.x, c\.y, c\.r \* 2 \* FACE_SCALE, 'halfcrowd-face'\)/.test(src), '每個圓的位置貼一個人像 emoji（置中，字級＝直徑 × FACE_SCALE，每個人隨機一種）');
  ok(T.FACE_SCALE > 0.8 && T.FACE_SCALE <= 1.3 && typeof T.SHOW_CENTER === 'boolean', 'FACE_SCALE ' + T.FACE_SCALE + '；SHOW_CENTER ＝ ' + T.SHOW_CENTER + '（要不要畫中心點，玩家自己調過）');
  // 碰撞範圍沒變：仍然是半徑 r 的圓（makeLevel 與重疊限制不動），數量與「剛好一半」的算法不受 emoji 影響
  ok(src.indexOf("if (SHOW_CENTER) q.circles.forEach(function (c) { kit.svg('circle', { cx: c.x.toFixed(2), cy: c.y.toFixed(2), r: 2.4, 'class': 'halfcrowd-dot' }, svg); });") > src.indexOf("var els = q.circles.map"), '中心點全部畫在所有人像的上面（不會被別人的 emoji 蓋住）');
  ok(/\.halfcrowd-circle \{ fill: none; stroke: none; \}/.test(css) && /\.halfcrowd-circle--g \{[^}]*fill: var\(--c-green-light\)/.test(css) && /\.halfcrowd-circle--b \{[^}]*fill: var\(--c-blue-light\)/.test(css) && /\.halfcrowd-circle--r \{[^}]*fill: var\(--c-bad-light\)/.test(css), '底圈平常看不見；數過之後亮起綠／藍／紅色圈，畫在 emoji 底下');
  ok(/\.halfcrowd-dot \{[^}]*stroke: var\(--c-on-accent\)/.test(css) && /\.halfcrowd-face \{[^}]*pointer-events: none/.test(css), '中心點有白邊；emoji 不吃點擊');
  ok(/人/.test(G.rule) && !/圓/.test(G.rule) && /中心/.test(G.rule), '玩法說明改用「人」「中心」，沒有「圓」');
  ok(!/個圓/.test(src.replace(/[ \t]*\/\*[\s\S]*?\*\//g, '')) && !/圓心不是/.test(src), '畫面上的訊息不再說「圓」（結算：這一關有 N 個人）'); }
// 數量動畫的色圈：半徑＝人的半徑 × RING_SCALE，而且所有色圈先畫、所有人像後畫
{ const src2 = fs.readFileSync(path.resolve(__dirname, '../../js/reaction_halfcrowd.js'), 'utf8');
  ok(typeof T.RING_SCALE === 'number' && T.RING_SCALE > 0, 'RING_SCALE ＝ ' + T.RING_SCALE);
  ok(/r: \(c\.r \* RING_SCALE\)\.toFixed\(2\), 'class': 'halfcrowd-circle' \}, ringLayer\)/.test(src2), '色圈半徑 ＝ c.r × RING_SCALE（出題用的 c.r 不變）');
  ok(/emojiPng\.svg\(faceLayer,/.test(src2) && /var ringLayer = kit\.svg\('g', \{\}, svg\), faceLayer = kit\.svg\('g', \{\}, svg\);/.test(src2), '先建色圈層、再建人像層（人像在所有色圈上面）'); }
console.log(bad ? 'FAILED ' + bad + '（seed ' + SEED + '）' : 'ALL PASS');
process.exitCode = bad ? 1 : 0;
