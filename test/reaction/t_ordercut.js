// 照號切水果（ordercut，企劃 377）的純函式檢查：難度線性、算式（答案不重複、整除、獨立算法驗證）、拋物線與保證切得完、劃過判定與順序、接線
const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_ordercut.js'); const T = G.test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const SEED = seedOf(20261211), rnd = rng(SEED);
const near = (a, b, e) => Math.abs(a - b) <= (e == null ? 1e-9 : e);

// V1.63.0（玩家意見：太難了）：每關 12 顆、一波 2→4 顆、單一數字→混合→算式→兩位數加減乘除、圓圈放大 150%
ok(T.N_FRUIT === 12, '每一關要消除 12 個圓圈');
ok(T.volleyFor(1) === 2 && T.volleyFor(99) === 4, '簡單關卡同時 2 個、最難 4 個');
for (let n = 2; n <= 40; n++) ok(T.volleyFor(n) >= T.volleyFor(n - 1) && T.flightFor(n) >= T.flightFor(n - 1) && T.omegaFor(n) >= T.omegaFor(n - 1), '單調 ' + n);
ok(T.flightFor(1) === T.FLIGHT_S[0] && T.flightFor(T.RAMP_LEVELS) === T.FLIGHT_S[1] && T.omegaFor(1) === T.OMEGA_DEG[0] && T.omegaFor(T.RAMP_LEVELS) === T.OMEGA_DEG[1], '飛行時間／旋轉速度到頂');
ok(T.modeFor(1) === 'plain' && T.modeFor(T.MIX_FROM) === 'mix' && T.modeFor(T.EXPR_ALL_FROM) === 'expr' && T.modeFor(T.BIG_FROM) === 'big' && T.modeFor(90) === 'big', '四個階段');
ok(T.volleyFor(T.BIG_FROM) === 4, '兩位數關卡一次 4 個');
ok(T.R_FRUIT === 84 && T.radiusFor(472) === 84 && T.radiusFor(236) < 84, '圓圈半徑放大成 150%（56 → 84）');

// ── 算式：用獨立算法（從文字解析、重算）驗證 ──
function parse(t) { const m = /^(\d+)([＋－×÷])(\d+)$/.exec(t); return m ? { a: +m[1], op: m[2], b: +m[3] } : null; }
function evalText(t) { const m = parse(t); if (!m) return null; const { a, op, b } = m; return op === '＋' ? a + b : op === '－' ? a - b : op === '×' ? a * b : (a % b === 0 ? a / b : NaN); }
for (const big of [false, true]) for (let v = big ? T.BIG_START[0] : 1; v <= (big ? T.BIG_START[1] + 11 : 99); v++) for (let rep = 0; rep < 60; rep++) {
  const ops = [['+', '-'], ['+', '-', '*', '/']][rep % 2], e = T.makeExprFor(v, ops, rnd, big), m = parse(e.text);
  ok(m && e.value === v && evalText(e.text) === v, '算式 ' + e.text + ' 要等於 ' + v);
  if (!m) continue;
  ok(m.a <= 99 && m.b <= 99 && m.a >= 1 && m.b >= 1, '算式裡的數字都在 1～99：' + e.text);
  if (m.op === '－') ok(m.a > m.b, '減法不會是負的'); if (m.op === '÷') ok(m.b >= 2 && m.a % m.b === 0, '除法整除');
  if (rep % 2 === 0) ok(m.op === '＋' || m.op === '－', '只有加減');
  if (big) ok(m.a >= 10 || m.b >= 10, '兩位數關卡：算式裡一定有兩位數：' + e.text);
  else if (v <= 12) ok(m.b <= 9, '中低難度的第二個數字是一位數：' + e.text);
}
for (const big of [false, true]) { const seen = new Set(); for (let i = 0; i < 4000; i++) seen.add(parse(T.makeExprFor(big ? 24 : 12, ['+', '-', '*', '/'], rnd, big).text).op); ok(seen.size === 4, (big ? '兩位數' : '一般') + '：加減乘除四種都會出現'); }
ok(JSON.stringify(T.mulPairs(12)) === '[[2,6],[3,4],[4,3],[6,2]]' && T.mulPairs(7).length === 0 && JSON.stringify(T.mulPairsBig(24)) === '[[12,2]]' && T.mulPairsBig(13).length === 0, 'mulPairs／mulPairsBig');

// ── 出題：全部關卡掃一遍 ──
const geoms = [{ W: 472, H: 690 }, { W: 440, H: 620 }, { W: 500, H: 700 }];
let worstOverlap = 0; const opSeen = new Set();
for (let lv = 1; lv <= 45; lv++) for (let rep = 0; rep < 80; rep++) {
  const q = T.makeLevel(lv, rnd), size = T.volleyFor(lv), mode = T.modeFor(lv);
  ok(q.N === 12 && q.fruits.length === 12 && q.mode === mode && q.size === size, '水果數與參數');
  ok(q.fruits.every((f, k) => f.rank === k + 1 && f.value === q.start + k), '答案是連續整數、依要切的順序排好');
  ok(mode === 'big' ? q.start >= T.BIG_START[0] && q.start <= T.BIG_START[1] : q.start === 1, '起點 ' + q.start);
  ok(q.volleys.reduce((a, b) => a + b, 0) === 12 && q.volleys.every(n => n === size), '分波 ' + q.volleys.join(','));
  ok(q.fruits.every((f, k) => f.volley === Math.floor(k / size)), '前面的波一定比後面的波小');
  ok(q.fruits.every(f => f.plain ? f.label === String(f.value) : evalText(f.label) === f.value), '標籤算出來就是答案');
  if (mode === 'plain') ok(q.fruits.every(f => f.plain), '簡單關卡：每個圓圈一個數字、沒有符號');
  if (mode === 'expr' || mode === 'big') ok(q.fruits.every(f => !f.plain), '整波都是算式');
  if (lv < T.MULDIV_FROM) ok(q.fruits.every(f => !/[×÷]/.test(f.label)), '第 ' + T.MULDIV_FROM + ' 關前沒有乘除');
  if (mode === 'big') q.fruits.forEach(f => { const m = parse(f.label); opSeen.add(m.op); ok(m.a >= 10 || m.b >= 10, '最難關卡：兩位數 ' + f.label); });
  for (let w = 0; w < q.volleys.length; w++) {
    const grp = q.fruits.filter(f => f.volley === w);
    if (mode === 'mix') { const plain = grp.filter(f => f.plain); ok(plain.length === (grp.some(f => f.value <= 9) ? 1 : 0) && plain.every(f => f.value <= 9), '混合關：一波一顆單一個位數字 ' + grp.map(f => f.label).join(' ')); }
    ok(Math.max(...grp.map(f => f.t)) - Math.min(...grp.map(f => f.t)) <= T.VOLLEY_SPREAD_S + 0.0015, '同一波幾乎同時噴出');
    // 一波飛到中段時：整波都在畫面上、水果完整、彼此幾乎不重疊（每一種手機尺寸）
    geoms.forEach(gm => {
      const geom = { W: gm.W, H: gm.H, R: T.radiusFor(gm.W) };
      for (const u of [T.RISE_FRAC, 0.4, 0.55]) {
        const ps = grp.map(f => T.fruitPos(f, T.VOLLEY_SPREAD_S + u * f.T, geom));
        ok(ps.every(p => p && T.onScreen(p, geom) && p.x >= geom.R - 1e-9 && p.x <= geom.W - geom.R + 1e-9 && p.y >= geom.R * 0.9 && p.y <= geom.H - geom.R * 0.3), '飛行中段整波完整在畫面上（' + gm.W + '×' + gm.H + '，u=' + u + '）' + ps.map(p => p && p.y.toFixed(0)).join(','));
        for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) if (ps[i] && ps[j]) worstOverlap = Math.max(worstOverlap, 2 * geom.R - Math.hypot(ps[i].x - ps[j].x, ps[i].y - ps[j].y));
      }
    });
  }
}
console.log('飛行前半段兩顆水果最多重疊 ' + worstOverlap.toFixed(1) + 'px（直徑 ' + 2 * T.R_FRUIT + '）');
ok(worstOverlap < T.R_FRUIT * 0.6, '水果不會大面積互相蓋住');
ok(opSeen.size === 4, '最難關卡加減乘除都有');

// 算式水果只左右搖擺、不會倒過來
{ const geom = { W: 472, H: 690, R: 84 }; const q = T.makeLevel(T.BIG_FROM, rnd); let mx = 0;
  q.fruits.forEach(f => { for (let t = f.t; t <= f.t + f.T; t += 0.02) { const p = T.fruitPos(f, t, geom); if (p) mx = Math.max(mx, Math.abs(p.ang)); } });
  ok(mx <= T.SWING_DEG + 1e-9 && mx > 5, '算式水果最多歪 ' + mx.toFixed(1) + '°'); }

// ── 煙火式的高度曲線 ──
{ const geom = { W: 472, H: 640, R: 36 }, f = { t: 1, T: 2, x0: 0.5, vx: 0.05, A: 0.5, a0: 30, w: 100 }, yb = 640 + 36, ur = T.RISE_FRAC;
  ok(T.fruitPos(f, 0.99, geom) === null && T.fruitPos(f, 3.01, geom) === null && T.fruitPos(f, 1, geom) && T.fruitPos(f, 3, geom), '飛行之外是 null');
  const s = T.fruitPos(f, 1, geom), m = T.fruitPos(f, 1 + 2 * ur, geom), e = T.fruitPos(f, 3, geom);
  ok(near(s.y, yb) && near(e.y, yb) && near(m.y, yb - 0.5 * 640, 1e-9) && near(m.u, ur, 1e-9), '起點、終點在畫面底下，頂點（u＝RISE_FRAC）高 A×H');
  ok(near(T.lift(0), 0) && near(T.lift(ur), 1, 1e-9) && near(T.lift(1), 0) && T.lift(-1) === 0 && T.lift(2) === 0, 'lift：起點 0、頂點 1、終點 0');
  const mid = T.fruitPos(f, 2, geom); ok(near(mid.x, 472 * 0.5 + 472 * 0.05 * 1, 1e-9) && near(mid.ang, 30 + 100 * 1, 1e-9), 'x 隨時間飄、角度隨時間轉');
  const f2 = Object.assign({}, f, { vx: 0.5 }); ok(T.fruitPos(f2, 3, geom).x === 472 - 36, 'x 夾在 R～W−R 之內');
  let up = true, down = true, prev = 0; for (let u = 0; u <= ur + 1e-9; u += ur / 200) { const h = T.lift(u); if (h < prev - 1e-9) up = false; prev = h; } for (let u = ur; u <= 1; u += (1 - ur) / 200) { const h = T.lift(u); if (h > prev + 1e-9 && u > ur) down = false; prev = h; }
  ok(up && down, '上升時高度一路變大、到頂點後一路變小');
  // 速度（高度對進度的斜率）：上升一開始 ＝ RISE_EASE ÷ RISE_FRAC，到頂點是 0（RISE_EASE > 1）；下降到底 ＝ FALL_EASE ÷ (1 − RISE_FRAC)，剛離開頂點是 0（FALL_EASE > 1）
  const eps = 1e-6, sl = (a, b) => (T.lift(b) - T.lift(a)) / (b - a);
  ok(near(sl(1e-9, eps), T.RISE_EASE / ur, 1e-2 * T.RISE_EASE / ur) && near(-sl(1 - eps, 1 - 1e-9), T.FALL_EASE / (1 - ur), 1e-2 * T.FALL_EASE / (1 - ur)), '上升起始速度 ' + (T.RISE_EASE / ur).toFixed(2) + '、下降到底速度 ' + (T.FALL_EASE / (1 - ur)).toFixed(2) + '（高度／飛行進度）');
  if (T.RISE_EASE > 1) ok(Math.abs(sl(ur - eps, ur)) < 1e-3, '上升到頂點時速度 0（越爬越慢）');
  if (T.FALL_EASE > 1) ok(Math.abs(sl(ur, ur + eps)) < 0.01, '離開頂點時速度 0（慢慢開始掉）');
  // 玩家要的手感：噴上去比落下來快
  console.log('煙火曲線：上升 ' + (100 * ur).toFixed(0) + '% 時間、起始速度 ' + (T.RISE_EASE / ur).toFixed(1) + '；下降 ' + (100 * (1 - ur)).toFixed(0) + '% 時間、最快速度 ' + (T.FALL_EASE / (1 - ur)).toFixed(1));
  ok(T.RISE_EASE / ur > T.FALL_EASE / (1 - ur) && ur < 0.5, '噴上去比落下來快、而且上升的時間比下降短（煙火）；玩家把參數調成別的手感就看這行'); }
ok(T.onScreen({ y: 300 }, { H: 640, R: 36 }) && !T.onScreen({ y: 700 }, { H: 640, R: 36 }) && !T.onScreen(null, { H: 640, R: 36 }), 'onScreen');

// ── 劃過判定 ──
ok(near(T.distToSeg(5, 5, 0, 0, 10, 0).d, 5) && near(T.distToSeg(5, 5, 0, 0, 10, 0).s, 0.5) && near(T.distToSeg(-3, 4, 0, 0, 10, 0).d, 5) && near(T.distToSeg(-3, 4, 0, 0, 10, 0).s, 0) && near(T.distToSeg(14, 3, 0, 0, 10, 0).d, 5) && near(T.distToSeg(14, 3, 0, 0, 10, 0).s, 1) && near(T.distToSeg(3, 4, 5, 5, 5, 5).d, Math.hypot(2, 1)), 'distToSeg');
{ const R = 36, cand = [{ id: 0, x: 100, y: 100 }, { id: 1, x: 200, y: 105 }, { id: 2, x: 300, y: 200 }, { id: 3, x: 150, y: 100 + R + T.HIT_PAD + 1 }];
  ok(T.sliceSegment(cand, 0, 100, 400, 100, R).join() === '0,1', '一刀劃過兩顆：依沿線順序 0 → 1（第 3 顆差 1px 沒碰到）');
  ok(T.sliceSegment(cand, 400, 100, 0, 100, R).join() === '1,0', '反方向劃：順序反過來');
  { const one = [{ id: 0, x: 100, y: 100 }]; ok(T.sliceSegment(one, 0, 100 + R + T.HIT_PAD, 400, 100 + R + T.HIT_PAD, R).join() === '0' && T.sliceSegment(one, 0, 100 + R + T.HIT_PAD + 0.01, 400, 100 + R + T.HIT_PAD + 0.01, R).length === 0, '剛好碰到邊緣（R＋HIT_PAD）算切到、再遠一點點就沒切到'); }
  ok(T.sliceSegment(cand, 0, 0, 50, 0, R).length === 0 && T.sliceSegment(cand, 100, 100, 100, 100, R).join() === '0', '沒碰到／原地點一下'); }
{ const rank = id => [0, 1, 2, 3, 4][id] + 1;                                       /* id 對應 rank = id + 1 */
  ok(JSON.stringify(T.judgeCuts([0, 1, 2], 1, rank)) === '{"ok":true,"cut":3,"wrong":null}', '依序切 1、2、3');
  ok(JSON.stringify(T.judgeCuts([1], 1, rank)) === '{"ok":false,"cut":0,"wrong":1}', '下一號是 1 卻先切到 2 → 錯');
  ok(JSON.stringify(T.judgeCuts([2, 3], 3, rank)) === '{"ok":true,"cut":2,"wrong":null}' && JSON.stringify(T.judgeCuts([2, 4], 3, rank)) === '{"ok":false,"cut":1,"wrong":4}', '一刀穿過兩顆：第二顆也要是下一號');
  ok(JSON.stringify(T.judgeCuts([], 1, rank)) === '{"ok":true,"cut":0,"wrong":null}', '沒切到東西不算錯'); }
// 說明
{ const e = { label: '3', value: 3, plain: true }, g = { label: '5', value: 5, plain: true }; ok(T.whyText('wrong', e, g) === '切錯順序了！先要切「3」，你切了「5」' && T.whyText('lost', e, e) === '「3」掉下去了，還沒被切到', '單一數字的說明');
  const e2 = { label: '2＋3', value: 5 }, g2 = { label: '12÷4', value: 3 }; ok(/答案 5/.test(T.whyText('wrong', e2, g2)) && /答案 3/.test(T.whyText('wrong', e2, g2)), '算式說明含答案'); }
{ const q = T.makeLevel(1, rnd); ok(/先切 1/.test(T.bannerText(q, 1)) && T.bannerText(q, 2) === '下一個：2' && T.bannerText(q, 13) === '全部切完！', '提示條（簡單關）');
  const q2 = T.makeLevel(T.BIG_FROM, rnd); ok(!/下一個：\d/.test(T.bannerText(q2, 3)), '兩位數關卡不直接告訴下一個答案'); }

// ── 程式裡的接線 ──
{ const rd = pth => require('fs').readFileSync(require('path').resolve(__dirname, pth), 'utf8'), src = rd('../../js/reaction_ordercut.js'), css = rd('../../css/games/reaction_ordercut.css').split(/\s+/).join(' '), boot = rd('../../js/boot.js');
  ok(/api\.fail\(\{ delay: 4000/.test(src) && /ordercut-badge/.test(src) && /ordercut-fruit--bad/.test(src) && /ordercut-fruit--ok/.test(src), '失敗：水果停住、標第幾個要切、切錯的標紅、該切的標綠、停格夠久');
  ok(/sliceSegment\(cand, ax, ay, bx, by, R\)/.test(src) && /judgeCuts\(hits, nextRank, rankOf\)/.test(src) && /fruitPos\(f, t - waveAt\[f\.volley\], geom\)/.test(src) && /launch\(w \+ 1\)/.test(src), '切的判定用 sliceSegment／judgeCuts、位置用 fruitPos；一波切完才噴下一波');
  ok(/pointerdown/.test(src) && /pointermove/.test(src) && /api\.solve = /.test(src) && /api\.wrong = /.test(src) && /armed/.test(src), '手指劃過；solve／wrong 只排一次');
  ok(/\.ordercut-f0 \{[^}]*var\(--ocf-f0\)/.test(css) && /\.ordercut-field \{[^}]*var\(--ocf-board\)/.test(css) && /\.ordercut-label \{[^}]*border-bottom: 4px solid var\(--ocf-num\)/.test(css) && /\.ordercut-fruit--ok \{[^}]*var\(--c-ok-light\)/.test(css), '水果、木板、數字（有底線）、標記用 CSS 變數');
  ok(boot.indexOf("'js/reaction_ordercut.js'") > 0 && /6 和 9/.test(G.rule) && /算式/.test(G.rule), 'boot.js 有載入、玩法說明提到 6 和 9、算式'); }
ok(T.rating(1) !== T.rating(3) && T.rating(3) !== T.rating(8) && T.rating(8) !== T.rating(15) && T.rating(15) !== T.rating(25), '評語分級');
console.log(bad ? 'FAILED ' + bad + '（seed ' + SEED + '）' : 'ALL PASS');
