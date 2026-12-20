/* paint.js — 畫室油畫調色盤（原型）
   ① 一張 500×850 的「顏料場」：每一點記錄 9 種顏料各有多少；加起來就是厚度。
   ② 畫刀移動時做兩件事：推（不可壓縮的位移場，外輪廓會被擠出去）＋刮（把高的地方鏟到前方和兩側，留下刮痕）。
   ③ 顏色用 Kubelka–Munk 算（顏料是吃掉光，不是發光）；計分用顏料份量算，不從畫面取色。 */
(function () {
  'use strict';
  var qs = new URLSearchParams(location.search), REC = qs.has('rec');
  var W = 500, H = 850, $ = function (s) { return document.querySelector(s); };

  /* ═══ 可以自己調的參數 ═══ */
  var BLADE = 38;          // 刀刃半長（推得多寬）
  var SIG = 18;            // 推擠影響範圍
  var SCRAPE = .30;        // 刮的力道
  var MIXD = .11;          // 攪拌時顏料互相滲進去的速度（越大越快攪勻）
  var SCOOP_R = 33;        // 一坨顏料的半徑
  var ASSIST = [1200, 5200, .0016];  // 攪拌輔助：攪了多少像素開始、多少像素全力、每像素靠攏多少
  var READY_DE = 3.2;      // 顏色離散度低於這個值才算攪勻（ΔE）
  var MIX = [250, 535, 158, 158];  // 可以攪拌的橢圓範圍：中心 x、y、半寬、半高

  /* ═══ 左上角漢堡選單裡的滑桿（v＝預設值） ═══ */
  var PN = PANEL($('#st')), V;
  var ITEMS = [
    { g: '顏料的手感' },
    { k: 'visc', n: '黏稠度（稀 → 濃稠）', min: 0, max: 100, v: 55 },
    { k: 'press', n: '畫刀攤平的力道', min: 0, max: 100, v: 45 },
    { k: 'streak', n: '刀痕深淺', min: 0, max: 100, v: 55 },
    { k: 'push', n: '畫刀推動的範圍', min: 10, max: 30, v: 18 },
    { k: 'blade', n: '畫刀寬度', min: 16, max: 60, v: 38 },
    { k: 'amount', n: '每一坨的份量', min: 30, max: 160, step: 5, v: 90 },
    { g: '混色與攪動' },
    { k: 'mix', n: '顏色混合速度（慢 → 快）', min: 0, max: 100, v: 40 },
    { k: 'fine', n: '攪動的條紋粗細（細 → 粗）', min: 0, max: 100, v: 30 },
    { k: 'auto', n: '自動攪動（挖完顏料，畫刀自己攪）', check: true, v: false },
    { k: 'autoS', n: '自動攪動幾秒', min: 1, max: 12, v: 5 },
    { g: '顏料的材質' },
    { k: 'hi', n: '高光亮度', min: 0, max: 200, v: 80 },
    { k: 'con', n: '亮面與暗面的差異', min: 0, max: 150, v: 55 },
    { k: 'bump', n: '凹凸高度（厚度感）', min: 0, max: 200, v: 90 },
    { k: 'smooth', n: '表面平滑', min: 0, max: 8, step: .5, v: 2 }
  ];
  function tune() { // 滑桿的數字 → 程式真正用的參數
    V = PN.v; BLADE = V.blade; SIG = V.push; var m = Math.pow(2, (V.mix - 40) / 14); MIXD = V.mix ? Math.min(.2, .11 * m) : 0; ASSIST = [1200 / m, 5200 / m, V.mix ? Math.min(.02, .0016 * m) : 0]; redraw = true; settle = Math.max(settle || 0, 40);
  }

  /* ═══ 九種顏料：反射曲線（假設值，不是實測顏料）、散射力 s（越大越蓋得住別人） ═══ */
  var sg = function (x, c, w) { return 1 / (1 + Math.exp(-(x - c) / w)); }, be = function (x, c, w) { return Math.exp(-.5 * Math.pow((x - c) / w, 2)); };
  var PIG = [
    { n: '朱砂', s: .50, f: function (l) { return .03 + .80 * sg(l, 598, 9); } },
    { n: '雄黃', s: .55, f: function (l) { return .04 + .84 * sg(l, 560, 11); } },
    { n: '藤黃', s: .62, f: function (l) { return .05 + .86 * sg(l, 508, 11); } },
    { n: '石綠', s: .46, f: function (l) { return .04 + .46 * be(l, 522, 34); } },
    { n: '石青', s: .46, f: function (l) { return .05 + .56 * be(l, 478, 42); } },
    { n: '花青', s: .34, f: function (l) { return .03 + .36 * be(l, 446, 34) + .03 * sg(l, 680, 10); } },
    { n: '紫草', s: .36, f: function (l) { return .04 + .34 * be(l, 432, 30) + .30 * sg(l, 640, 14); } },
    { n: '蛤粉', s: 1.0, f: function () { return .955; } },
    { n: '松煙', s: .10, f: function () { return .032; } }
  ];
  var NP = 9, NB = 12, BAND = [], CM = [[], [], []];
  (function () { // 12 個波段 → 螢幕三原色（線性）的換算表；人眼曲線用 Wyman 2013 近似式
    var g = function (x, m, a, b) { return Math.exp(-.5 * Math.pow((x - m) / (x < m ? a : b), 2)); };
    var XYZ = [function (l) { return 1.056 * g(l, 599.8, 37.9, 31) + .362 * g(l, 442, 16, 26.7) - .065 * g(l, 501.1, 20.4, 26.2); }, function (l) { return .821 * g(l, 568.8, 46.9, 40.5) + .286 * g(l, 530.9, 16.3, 31.1); }, function (l) { return 1.217 * g(l, 437, 11.8, 36) + .681 * g(l, 459, 26, 13.8); }];
    var w = [0, 0, 0], T = [], i, c;
    for (i = 0; i < NB; i++) { BAND[i] = 405 + i * 26; T[i] = [0, 0, 0]; for (var d = -13; d < 13; d += 2) XYZ.forEach(function (f, k) { var v = f(BAND[i] + d + 1); T[i][k] += v; w[k] += v; }); }
    var D = [.9505, 1, 1.089], M = [[3.2406, -1.5372, -.4986], [-.9689, 1.8758, .0415], [.0557, -.204, 1.057]];
    for (i = 0; i < NB; i++) for (c = 0; c < 3; c++) CM[c][i] = M[c][0] * T[i][0] / w[0] * D[0] + M[c][1] * T[i][1] / w[1] * D[1] + M[c][2] * T[i][2] / w[2] * D[2];
  })();
  var KK = new Float32Array(NP * NB), SS = new Float32Array(NP * NB), CMF = new Float32Array(36);
  PIG.forEach(function (p, i) { BAND.forEach(function (l, b) { var r = p.f(l); SS[i * NB + b] = p.s; KK[i * NB + b] = p.s * (1 - r) * (1 - r) / (2 * r); }); });
  for (var c0 = 0; c0 < 3; c0++) for (var b0 = 0; b0 < 12; b0++) CMF[c0 * 12 + b0] = CM[c0][b0];
  function mixRgb(amt) {  // 顏料份量 → 螢幕顏色（跟著色器同一套公式）
    var lin = [0, 0, 0];
    for (var b = 0; b < NB; b++) { var k = 0, s = 1e-9; for (var i = 0; i < NP; i++) { k += amt[i] * KK[i * NB + b]; s += amt[i] * SS[i * NB + b]; } var a = k / s, r = 1 + a - Math.sqrt(a * a + 2 * a); for (var c = 0; c < 3; c++) lin[c] += CM[c][b] * r; }
    var o = lin.map(function (v) { v = Math.min(1, Math.max(0, v)); return Math.round(255 * (v <= .0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - .055)); });
    return { r: o[0], g: o[1], b: o[2] };
  }
  var css = function (c) { return 'rgb(' + c.r + ',' + c.g + ',' + c.b + ')'; }, dE = function (a, b) { return ColorSense.rgbDeltaE00(a, b); };
  var zero = function () { return [0, 0, 0, 0, 0, 0, 0, 0, 0]; }, one = function (i) { var a = zero(); a[i] = 1; return a; };

  /* ═══ 傳統色名（社群整理的色值，見 技術研究.md） ═══ */
  var NAMES = { 藤黃: 'FFD111', 鵝黃: 'F2C867', 杏黃: 'F28E16', 琥珀: 'FEBA07', 秋香: 'C3B787', 月白: 'EEF7F2', 竹綠: '1BA784', 蔥綠: '40A070', 蒼綠: '223E36', 橄欖綠: '5E5314', 艾綠: 'CAD3C3', 湖藍: '66B7D0', 天藍: '1677B3', 寶藍: '1A3E72', 黛藍: '2A3C5C', 霽青: '63BBD0', 丁香紫: 'C8A2C8', 藕荷: 'B5A0C2', 胭脂: 'F03F24', 海棠紅: 'F03752', 桃紅: 'F0ADA0', 柿紅: 'F2481B', 赭石: '862617', 駝色: '66462A', 栗棕: '5C1E19', 米色: 'F9E9CD', 翠綠: '20A162' };
  function nameOf(c) { var best = '', bd = 99; for (var k in NAMES) { var v = parseInt(NAMES[k], 16), d = dE(c, { r: v >> 16, g: v >> 8 & 255, b: v & 255 }); if (d < bd) { bd = d; best = k; } } return { n: best, d: bd }; }
  function newTarget() { // 先決定配方再算顏色，保證一定調得出來
    for (var t = 0, last; t < 3000; t++) {
      var a = zero(), n = 2 + (Math.random() < .5); for (var i = 0; i < n; i++) a[Math.random() * NP | 0] += 1 + (Math.random() * 4 | 0);
      if (a.filter(Boolean).length < 2) continue;
      var c = mixRgb(a), m = nameOf(c); last = { amt: a, rgb: c, n: m.n };
      if (m.d < 7 && PIG.every(function (p, i) { return dE(mixRgb(one(i)), c) > 14; })) return last;
    }
    return last;
  }

  /* ═══ 顯示卡資源 ═══ */
  var cv = $('#cv'); if (qs.has('lo')) { cv.width = 500; cv.height = 850; }
  var G = GLX(cv), gl = G.gl, SH = PAINT_GL, F = G.pair(W, H, '32F', 3, 'near'), comp = G.tex(W, H, '16F', 1), bg = G.tex(1000, 1700, '8', 1), probe = G.tex(40, 40, '32F', 3, 'near');
  var pr = {}; Object.keys(SH).forEach(function (k) { pr[k] = G.prog(null, SH[k]); });
  G.draw(pr.bg, bg);
  var UKM = { uK: KK, uS: SS, uC: CMF }, FULL = [0, 0, W, H], dirty = FULL, redraw = true;
  function region(x, y, r) { var a = Math.max(0, Math.floor(x - r)), b = Math.max(0, Math.floor(y - r)); return [a, b, Math.min(W, Math.ceil(x + r)) - a, Math.min(H, Math.ceil(y + r)) - b]; }
  function join(a, b) { if (!a) return b; var x = Math.min(a[0], b[0]), y = Math.min(a[1], b[1]); return [x, y, Math.max(a[0] + a[2], b[0] + b[2]) - x, Math.max(a[1] + a[3], b[1] + b[3]) - y]; }
  function pass(P, U, box) { U.P = F.a; G.draw(P, F.b, U, box); G.copy(F.b, F.a, box); dirty = join(dirty, box); }
  function calm(tal, box) { pass(pr.flux, { uP: [0, 0], uD: [0, 0], uX: [1, 0], uL: BLADE, uSg: SIG, uScr: 0, uMix: 0, uTal: tal, uSeed: 0, uSr: 1 }, box); }  // 太陡的地方自己塌下來一點
  var LV = { uE: new Float32Array(18) };
  function level(st, th, rate, box, bl) { pass(pr.level, { uSt: st, uTh: th, uRt: rate, uBl: bl ? 1 : 0, uP: bl ? bl[0] : [0, 0], uX: bl ? bl[1] : [1, 0], uL: BLADE, uHw: 20, uE: LV.uE }, box); }
  function flow() { // 自己流平：越稀，允許的坡度越小、流得越快。大步 → 小步各走一次，才攤得遠又不會一格一格
    if (V.visc > 98) return calm(.12, MBOX); var u = V.visc / 100, th = .0005 + .12 * u * u * u + .006 * u, r = .22 * Math.pow(1 - u, 1.4) + .012;
    level(5, th, r, MBOX); level(3, th, r, MBOX); level(1, th, r, MBOX);
  }
  var MBOX = [36, 326, 428, 418];
  function addBlob(x, y, R, i, h, seed) { var a = new Float32Array(12); a[i] = 1; pass(pr.add, { uB: [x, y, R], uA0: a.subarray(0, 4), uA1: a.subarray(4, 8), uA2: a.subarray(8, 12), uH: h, uSeed: seed }, region(x, y, R * 1.3)); }

  /* ═══ 九坨顏料沿著盤緣排 ═══ */
  var ORDER = [7, 2, 1, 0, 6, 5, 4, 3, 8], DOL = [];
  ORDER.forEach(function (p, k) { var a = Math.PI * (1.02 + .96 * k / 8); DOL[p] = [250 + 196 * Math.cos(a), 472 + 218 * Math.sin(a)]; LV.uE.set(DOL[p], p * 2); });
  var EDGE = DOL[7].concat(DOL[8]);   // 最靠近攪拌區的兩坨（白、黑）：刮掉、攪勻時不可以動到
  var counts, tgt, hist = [], knife, anim, settle, info, over, stirred, nScoop, seedN = 1, stirSum = 0;

  var inMix = []; for (var pj = 0; pj < 1600; pj++) { var px0 = MIX[0] + ((pj % 40 + .5) / 20 - 1) * (MIX[2] + 46), py0 = MIX[1] + (((pj / 40 | 0) + .5) / 20 - 1) * (MIX[3] + 46); inMix[pj] = DOL.every(function (d) { return Math.hypot(px0 - d[0], py0 - d[1]) > 38; }); }  // 盤緣的顏料不算進成品
  function measure() { // 取樣 40×40 點：平均配方、顏色離散度
    G.draw(pr.probe, probe, { P: F.a, uM: MIX });
    var A = G.read(probe, 0), B = G.read(probe, 1), C = G.read(probe, 2), tot = zero(), m = 0, pts = [];
    for (var j = 0; j < 1600; j++) { if (!inMix[j]) continue; var a = []; for (var i = 0; i < 4; i++) { a[i] = A[j * 4 + i]; a[i + 4] = B[j * 4 + i]; } a[8] = C[j * 4]; var h = a.reduce(function (s, v) { return s + v; }, 0); if (h < .06) continue; m += h; for (i = 0; i < 9; i++) tot[i] += a[i]; pts.push([a, h]); }
    if (!m) return { mass: 0 };
    var avg = mixRgb(tot), L = ColorSense.rgbToLab(avg), s = 0;
    pts.forEach(function (p) { var q = ColorSense.rgbToLab(mixRgb(p[0])); s += p[1] * Math.hypot(q.L - L.L, q.a - L.a, q.b - L.b); });
    return { mass: m, amt: tot.map(function (v) { return v / m; }), rgb: avg, dev: s / m };
  }
  function free(t) { t.t.forEach(function (q) { gl.deleteTexture(q); }); gl.deleteFramebuffer(t.fb); }
  function snap() { var t = G.tex(W, H, '32F', 3, 'near'); G.copy(F.a, t); hist.push({ t: t, c: counts.slice() }); if (hist.length > 4) free(hist.shift().t); }

  function reset(t) {
    [F.a, F.b].forEach(function (f) { gl.bindFramebuffer(gl.FRAMEBUFFER, f.fb); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); });
    hist.forEach(function (h) { free(h.t); });
    stirSum = 0; counts = zero(); hist = []; anim = []; settle = 0; over = false; stirred = 0; nScoop = 0; info = { mass: 0 };
    DOL.forEach(function (d, i) { addBlob(d[0], d[1], 27, i, 1.9, i * 7.3 + 1); addBlob(d[0] - 5, d[1] - 4, 15, i, .7, i * 3.1); });
    for (var k = 0; k < 14; k++) calm(.2, FULL);
    knife = { x: 372, y: 640, z: 5, a: .95, down: false, c: { r: 200, g: 200, b: 200 }, paint: 0 };
    tgt = t || newTarget(); $('#card i').style.background = css(tgt.rgb); $('#card b').textContent = tgt.n; $('#res').classList.remove('on');
    say('點顏料，挖一坨到中間\n再拖著畫刀攪勻'); dirty = FULL; ui();
  }
  function say(t) { $('#msg').innerText = t; }
  function ui() {
    var h = ''; counts.forEach(function (n, i) { for (var k = 0; k < n; k++) { var a = Math.atan2(DOL[i][1] - 472, DOL[i][0] - 250) + (k - (n - 1) / 2) * .36; h += '<i class="pip" style="left:' + (DOL[i][0] - 41 * Math.cos(a)) + 'px;top:' + (DOL[i][1] - 41 * Math.sin(a)) + 'px"></i>'; } }); $('#pips').innerHTML = h;
    $('#ok').disabled = !(info.mass > 0 && info.dev < READY_DE && !over && !anim.length); $('#un').disabled = !hist.length || over; $('#hf').disabled = $('#cl').disabled = !nScoop || over;
  }

  /* ═══ 畫刀 ═══ */
  function clampMix(x, y) {
    var dx = (x - MIX[0]) / MIX[2], dy = (y - MIX[1]) / MIX[3], r = Math.hypot(dx, dy); if (r > 1) { x = MIX[0] + dx / r * MIX[2]; y = MIX[1] + dy / r * MIX[3]; }
    DOL.forEach(function (d) { var ex = x - d[0], ey = y - d[1], q = Math.hypot(ex, ey); if (q < 78) { x = d[0] + ex / q * 78; y = d[1] + ey / q * 78; } }); return [x, y];
  }
  var CONTACT = 38, BASE = .95; // CONTACT：刀身上真正壓著顏料的位置；BASE：刀柄朝右下方，像右手拿刀
  function moveKnife(x, y) {
    var t = clampMix(x, y); x = t[0]; y = t[1]; var dx = x - knife.x, dy = y - knife.y, L = Math.hypot(dx, dy); if (L < .4) return;
    var n = Math.min(24, Math.ceil(L / 2.6)), want = Math.atan2(dy, dx) + Math.PI / 2;
    // 刀身盡量跟移動方向垂直（這樣才刮得動），但最多偏 35 度
    while (want - BASE > Math.PI / 2) want -= Math.PI; while (want - BASE < -Math.PI / 2) want += Math.PI;
    want = BASE + Math.max(-.62, Math.min(.62, want - BASE)); knife.a += (want - knife.a) * (1 - Math.exp(-L / 38));
    for (var i = 1; i <= n; i++) {
      var px = knife.x + dx * (i - .5) / n, py = knife.y + dy * (i - .5) / n, box = region(px, py, BLADE + SIG * 3 + 6);
      var U = { uP: [px, py], uD: [dx / n, dy / n], uX: [Math.cos(knife.a), Math.sin(knife.a)], uL: BLADE, uSg: 9 + (SIG - 9) * (.35 + .022 * V.fine) };
      pass(pr.adv, U, box); U.uScr = SCRAPE * (.6 + .9 * V.press / 100); U.uMix = MIXD; U.uTal = .10; U.uSeed = seedN; U.uSr = V.streak / 100; pass(pr.flux, U, box);
      if (V.press) { var bl = [[px, py], U.uX], pf = V.press / 100 * .45; level(4, .002, pf, box, bl); level(2, .002, pf, box, bl); }
    }
    stirSum += L; var as = Math.min(1, Math.max(0, (stirSum - ASSIST[0]) / (ASSIST[1] - ASSIST[0])));
    if (as > 0 && info.amt) pass(pr.blend, { uA0: info.amt.slice(0, 4), uA1: info.amt.slice(4, 8), uA2: [info.amt[8], 0, 0, 0], uM: MIX, uQ: EDGE, uE: 1 - Math.exp(-L * as * ASSIST[2]) }, [56, 330, 388, 410]);
    knife.x = x; knife.y = y; stirred += L; settle = 14 + Math.round(170 * (1 - V.visc / 100)); redraw = true;
    if (info.rgb) { knife.c = info.rgb; knife.paint = Math.min(1, knife.paint + L / 160); }
  }

  /* ═══ 動作：挖顏料、刮掉 ═══ */
  function scoop(i) {
    if (over || anim.length > 3 || nScoop >= 24) return;
    var k = nScoop++, a = k * 2.39996 + .6, r = k ? Math.min(92, 26 + 13 * Math.sqrt(k)) : 0;
    anim.push({ k: 'scoop', i: i, t: 0, to: clampMix(MIX[0] + r * Math.cos(a), MIX[1] + r * Math.sin(a)), seed: Math.random() * 99 }); say(PIG[i].n);
  }
  function wipe(f) { if (over || anim.length) return; snap(); anim.push({ k: 'wipe', f: f, t: 0, x: 48 }); }
  var ease = function (t) { return t * t * (3 - 2 * t); }, lerp = function (a, b, t) { return a + (b - a) * t; };
  function stepAnim(dt) {
    var a = anim[0], q; if (!a) return; redraw = true; a.t += dt;
    if (a.k === 'scoop') {
      var d = DOL[a.i], t = a.t; if (!a.s) { a.s = { x: knife.x, y: knife.y, a: knife.a }; snap(); }
      if (t < .26) { q = ease(t / .26); knife.x = lerp(a.s.x, d[0], q); knife.y = lerp(a.s.y, d[1], q); knife.z = 4 + 10 * Math.sin(Math.PI * q); knife.a = lerp(a.s.a, BASE, q); }
      else if (t < .40) { knife.z = 1; knife.x = d[0] + (t - .26) * 60; knife.paint = 1; knife.c = mixRgb(one(a.i)); }
      else if (t < .66) { q = ease((t - .40) / .26); knife.x = lerp(d[0] + 8, a.to[0], q); knife.y = lerp(d[1], a.to[1], q); knife.z = 1 + 13 * Math.sin(Math.PI * q); }
      else if (t < .82 || !a.h || a.h < 1) { knife.z = 1; var g = Math.min(1, (t - .66) / .13); addBlob(a.to[0], a.to[1], SCOOP_R, a.i, 1.15 * V.amount / 100 * (g - (a.h || 0)), a.seed); a.h = g; settle = 16 + Math.round(170 * (1 - V.visc / 100)); knife.x = a.to[0] + 6 * g; knife.y = a.to[1]; }
      else { knife.z = 5; stirSum = Math.min(stirSum, ASSIST[0]); counts[a.i]++; anim.shift(); info = measure(); ui(); if (V.auto) autoT = V.autoS; }
    } else {
      var end = MIX[0] + MIX[2] + 50, x1 = Math.min(end, a.x + dt * 620);
      while (a.x < x1) { pass(pr.wipe, { uX0: a.x + 4, uK: a.f, uM: MIX, uQ: EDGE }, [a.x, 330, 8, 420]); a.x += 8; }
      knife.x = a.x - 8; knife.y = MIX[1] + 40; knife.a = 1.35; knife.z = 2;
      if (a.x >= end) { anim.shift(); knife.x = 372; knife.y = 640; settle = 10; if (!a.f) { counts = zero(); nScoop = 0; knife.paint = 0; } info = measure(); ui(); }
    }
  }
  function undo() { if (over || anim.length) return; var h = hist.pop(); if (!h) return; G.copy(h.t, F.a); free(h.t); counts = h.c; nScoop = counts.reduce(function (a, b) { return a + b; }, 0); dirty = FULL; info = measure(); ui(); }
  function finish() {
    if ($('#ok').disabled) return; info = measure(); over = true; var two = document.querySelectorAll('#res .two i'); two[0].style.background = css(tgt.rgb); two[1].style.background = css(info.rgb);
    $('#res big').textContent = Math.max(0, 100 - dE(info.rgb, tgt.rgb)).toFixed(1) + '%'; $('#res p').textContent = '跟「' + tgt.n + '」的吻合度'; $('#res').classList.add('on'); ui();
  }

  /* ═══ 每一格畫面 ═══ */
  var fc = 0, autoT = 0, autoP = 0;
  function autoStir(dt) { // 自動攪動：畫刀自己繞著顏料畫花瓣形的圈
    if (!V.auto || over || knife.down || anim.length || autoT <= 0 || !info.mass) return; autoT -= dt; autoP += dt;
    var r = 30 + 58 * Math.abs(Math.sin(autoP * 1.7)), a = autoP * 6.1, x = MIX[0] + r * Math.cos(a), y = MIX[1] + r * .9 * Math.sin(a), d = Math.hypot(x - knife.x, y - knife.y), k = Math.min(1, 620 * dt / (d || 1));
    if (knife.z > 1.2) { knife.z += (.4 - knife.z) * .3; if (!knife.au) { knife.x = x; knife.y = y; } knife.au = 1; redraw = true; return; }
    moveKnife(knife.x + (x - knife.x) * k, knife.y + (y - knife.y) * k); if (autoT <= 0) { knife.au = 0; info = measure(); ui(); }
  }
  function frame(dt) {
    fc++; stepAnim(dt); autoStir(dt);
    if (!anim.length) { var tz = knife.down || V.auto && autoT > 0 ? .4 : 5; if (Math.abs(tz - knife.z) > .05) { knife.z += (tz - knife.z) * Math.min(1, dt * 14); redraw = true; } }
    if (settle > 0) { settle--; flow(); }
    if (stirred > 60 && fc % 12 === 0) { stirred = 0; info = measure(); ui(); if (info.mass && info.dev < READY_DE && !over) say('攪勻了！\n按住色卡比比看'); }
    if (!dirty && !redraw) return false;              // 什麼都沒動就不重畫（省電）
    if (dirty) { G.draw(pr.comp, comp, Object.assign({ P: F.a }, UKM), dirty); dirty = null; }
    var li = [knife.c.r, knife.c.g, knife.c.b].map(function (v) { return Math.pow(v / 255, 2.2); });
    G.draw(pr.show, null, { T: comp, B: bg, uKn: [knife.x - Math.cos(knife.a) * CONTACT, knife.y - Math.sin(knife.a) * CONTACT - knife.z * .6, knife.z, knife.a], uKc: li, uKp: knife.paint, uHi: V.hi / 100, uCon: V.con / 100, uBmp: V.bump / 100, uSmo: V.smooth }); redraw = false; return true;
  }

  /* ═══ 手指 ═══ */
  var st = $('#st'), pid = null, card = $('#card');
  function press(x, y) {
    if (over || y > 775) return; var hit = -1; DOL.forEach(function (d, i) { if (Math.hypot(x - d[0], y - d[1]) < 41) hit = i; }); if (hit >= 0) return scoop(hit);
    if (anim.length || Math.hypot((x - MIX[0]) / (MIX[2] + 40), (y - MIX[1]) / (MIX[3] + 40)) > 1) return;
    autoT = 0; knife.au = 0; snap(); seedN = Math.random() * 50; var t = clampMix(x, y); knife.x = t[0]; knife.y = t[1]; knife.down = true; redraw = true;
  }
  function drag(x, y) { if (knife.down) moveKnife(x, y); }
  function release() { if (knife.down) { knife.down = false; info = measure(); ui(); } }
  st.addEventListener('pointerdown', function (e) { if (e.target.closest('button,#card,#res')) return; pid = e.pointerId; st.setPointerCapture(pid); press.apply(0, stagePos(st, e)); });
  st.addEventListener('pointermove', function (e) { if (e.pointerId !== pid) return; (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).forEach(function (v) { drag.apply(0, stagePos(st, v)); }); });
  ['pointerup', 'pointercancel'].forEach(function (n) { st.addEventListener(n, function (e) { if (e.pointerId === pid) { pid = null; release(); } }); card.addEventListener(n, function () { cmp(false); }); });
  function cmp(on) { card.classList.toggle('cmp', on); card.style.left = on ? '171px' : ''; card.style.top = on ? '300px' : ''; }  // 按住色卡：飛到顏料旁邊比對
  card.addEventListener('pointerdown', function (e) { card.setPointerCapture(e.pointerId); cmp(true); });
  $('#un').onclick = undo; $('#hf').onclick = function () { wipe(.5); }; $('#cl').onclick = function () { wipe(0); }; $('#ok').onclick = finish; $('#ag').onclick = function () { reset(); };
  PN.show('調色盤', ITEMS, function (k) { tune(); if (k === 'auto' && V.auto && info.mass) autoT = V.autoS; });
  fitStage(st); tune(); reset(); dispatchEvent(new Event('resize'));
  if (!REC) (function loop(prev) { requestAnimationFrame(function (now) { frame(Math.min(.04, (now - prev) / 1000)); loop(now); }); })(performance.now());
  window.PAINT = {
    PN: PN,    frame: frame, reset: reset, press: press, drag: drag, release: release, scoop: scoop, wipe: wipe, undo: undo, finish: finish, cmp: cmp, measure: measure, mixRgb: mixRgb, nameOf: nameOf, newTarget: newTarget, one: one, dE: dE, tune: function (b, s, sc, m) { BLADE = b; SIG = s; SCRAPE = sc; MIXD = m; }, PIG: PIG, DOL: DOL, MIX: MIX, G: G, F: F,
    state: function () { return { info: info, counts: counts, tgt: tgt, knife: knife, anim: anim.length }; },
    total: function () { var s = zero(), A = [0, 1, 2].map(function (i) { return G.read(F.a, i); }); for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) { var k = (y * W + x) * 4; for (var i = 0; i < 9; i++) s[i] += A[i >> 2][k + (i & 3)]; } return s; }
  };
})();
