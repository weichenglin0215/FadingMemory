/* ═══════════════════════════════════════════════════════════════════
   color_sense.js — 「人眼看起來差多少」的共用工具（全域 ColorSense）
   只做計算、不碰畫面（Node 測試也直接用它）。所有「要靠眼睛判斷顏色差異」的遊戲都用這一把尺出題，
   這樣不管差的是明度、彩度還是色相，同一關玩家感受到的難度都一樣（玩家意見 V1.63）。
   ───────────────────────────────────────────────────────────────────
   【為什麼不能直接用「差 5%」】
   螢幕的 HSL／HSV 百分比是給程式用的座標，不是人眼的尺：同樣「差 5%」，色相差（5%＝18°）、明度差、彩度差
   看起來的大小差很多，而且跟底色有關。色彩科學的做法是把顏色換到 CIELAB 空間，再用 CIEDE2000 公式
   （ISO/CIE 11664-6，印刷、紡織、螢幕產業的現行標準）算色差 ΔE00。它依照大量「人眼比色實驗」修正過三件事：
     · 明度差：底色很暗或很亮時，同樣的明度差比較不容易看出來（公式裡的 SL，中間灰最敏感）；
     · 彩度差：底色越鮮豔，同樣的彩度差越不容易看出來（SC = 1 + 0.045×彩度）；
     · 色相差：跟色相落在哪裡有關（SH，例如藍色區域另外還有修正項）。
   ΔE00 大約 1 ＝ 並排仔細看剛好分得出來；2～3 ＝ 一般人看得出；10 以上 ＝ 一眼就知道不同。
   【在遊戲裡怎麼用】
     ColorSense.shift(底色, '要改哪一項', ΔE00, 方向) 會「只沿著那一項」找出剛好差這麼多 ΔE00 的顏色，
     所以出題時只要決定「這一關差幾個 ΔE00」，三種題目就一樣難。
   ═══════════════════════════════════════════════════════════════════ */
(function (global) {
    'use strict';
    var CS = {};
    var RAD = Math.PI / 180;

    /* ═══ sRGB ↔ CIELAB（D65 白點）═══ */
    function toLinear(u) { var c = u / 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
    function fromLinear(c) { return 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055); }
    function f(t) { return t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116; }
    function fi(t) { var t3 = t * t * t; return t3 > 216 / 24389 ? t3 : (116 * t - 16) * 27 / 24389; }
    /* {r,g,b}（0～255）→ {L,a,b} */
    function rgbToLab(c) {
        var r = toLinear(c.r), g = toLinear(c.g), b = toLinear(c.b);
        var x = (0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047;
        var y = 0.2126729 * r + 0.7151522 * g + 0.0721750 * b;
        var z = (0.0193339 * r + 0.1191920 * g + 0.9503041 * b) / 1.08883;
        var fx = f(x), fy = f(y), fz = f(z);
        return { L: 116 * fy - 16, a: 500 * (fx - fy), b: 200 * (fy - fz) };
    }
    /* {L,a,b} → {r,g,b}（0～255 的小數，不夾住；超出 0～255 代表螢幕顯示不出這個顏色） */
    function labToRgb(l) {
        var fy = (l.L + 16) / 116, fx = fy + l.a / 500, fz = fy - l.b / 200;
        var x = fi(fx) * 0.95047, y = fi(fy), z = fi(fz) * 1.08883;
        return {
            r: fromLinear(3.2404542 * x - 1.5371385 * y - 0.4985314 * z),
            g: fromLinear(-0.9692660 * x + 1.8760108 * y + 0.0415560 * z),
            b: fromLinear(0.0556434 * x - 0.2040259 * y + 1.0572252 * z)
        };
    }
    function inGamut(l) { var c = labToRgb(l); return [c.r, c.g, c.b].every(function (v) { return v >= -0.5 && v <= 255.5; }); }  /* 螢幕顯示得出來嗎 */
    function clampByte(v) { return Math.max(0, Math.min(255, Math.round(v))); }
    /* 畫到畫面上的顏色（整數 RGB） */
    function toRgb8(l) { var c = labToRgb(l); return { r: clampByte(c.r), g: clampByte(c.g), b: clampByte(c.b) }; }
    function css(l) { var c = toRgb8(l); return 'rgb(' + c.r + ',' + c.g + ',' + c.b + ')'; }

    /* ═══ LCh（明度 L 0～100、彩度 C、色相角 h 度）═══ */
    function lch(L, C, h) { return { L: L, a: C * Math.cos(h * RAD), b: C * Math.sin(h * RAD) }; }
    function toLch(l) { var C = Math.hypot(l.a, l.b), h = Math.atan2(l.b, l.a) / RAD; return { L: l.L, C: C, h: (h + 360) % 360 }; }

    /* ═══ CIEDE2000 色差（kL＝kC＝kH＝1）═══ */
    function deltaE00(p, q) {
        var C1 = Math.hypot(p.a, p.b), C2 = Math.hypot(q.a, q.b), Cm = (C1 + C2) / 2;
        var G = 0.5 * (1 - Math.sqrt(Math.pow(Cm, 7) / (Math.pow(Cm, 7) + Math.pow(25, 7))));
        var a1 = (1 + G) * p.a, a2 = (1 + G) * q.a;
        var c1 = Math.hypot(a1, p.b), c2 = Math.hypot(a2, q.b);
        var h1 = c1 === 0 ? 0 : (Math.atan2(p.b, a1) / RAD + 360) % 360;
        var h2 = c2 === 0 ? 0 : (Math.atan2(q.b, a2) / RAD + 360) % 360;
        var dL = q.L - p.L, dC = c2 - c1, dh = 0;
        if (c1 * c2 !== 0) { dh = h2 - h1; if (dh > 180) dh -= 360; else if (dh < -180) dh += 360; }
        var dH = 2 * Math.sqrt(c1 * c2) * Math.sin(dh / 2 * RAD);
        var Lm = (p.L + q.L) / 2, cm = (c1 + c2) / 2, hm = h1 + h2;
        if (c1 * c2 !== 0) { if (Math.abs(h1 - h2) > 180) hm += hm < 360 ? 360 : -360; hm /= 2; }
        var T = 1 - 0.17 * Math.cos((hm - 30) * RAD) + 0.24 * Math.cos(2 * hm * RAD) + 0.32 * Math.cos((3 * hm + 6) * RAD) - 0.20 * Math.cos((4 * hm - 63) * RAD);
        var dTheta = 30 * Math.exp(-Math.pow((hm - 275) / 25, 2));
        var RC = 2 * Math.sqrt(Math.pow(cm, 7) / (Math.pow(cm, 7) + Math.pow(25, 7)));
        var SL = 1 + 0.015 * Math.pow(Lm - 50, 2) / Math.sqrt(20 + Math.pow(Lm - 50, 2));
        var SC = 1 + 0.045 * cm, SH = 1 + 0.015 * cm * T;
        var RT = -Math.sin(2 * dTheta * RAD) * RC;
        var vL = dL / SL, vC = dC / SC, vH = dH / SH;
        return Math.sqrt(vL * vL + vC * vC + vH * vH + RT * vC * vH);
    }
    function rgbDeltaE00(c1, c2) { return deltaE00(rgbToLab(c1), rgbToLab(c2)); }

    /* ═══ 沿著一個方向改顏色 ═══
       dim：'light'（只改明度）、'chroma'（只改彩度）、'hue'（只改色相） */
    function move(base, dim, amount) {
        var c = toLch(base);
        if (dim === 'light') return lch(c.L + amount, c.C, c.h);
        if (dim === 'chroma') return lch(c.L, Math.max(0, c.C + amount), c.h);
        return lch(c.L, c.C, c.h + amount);
    }
    var REACH = { light: 60, chroma: 90, hue: 150 };    /* 每個方向最多找多遠（明度單位／彩度單位／度） */
    /* 往 sign（+1／−1）方向沿著 dim 找「ΔE00 剛好＝de、而且螢幕顯示得出來」的顏色。
       回傳 { lab, amount, de }；那個方向到不了 de 就回傳 null */
    function reach(base, dim, de, sign) {
        var hi = 0, step = REACH[dim] / 120, prev = 0;
        while (hi < REACH[dim]) {
            hi += step;
            var m = move(base, dim, sign * hi);
            if (!inGamut(m) || (dim === 'chroma' && sign < 0 && toLch(base).C - hi < 0)) return null;
            if (deltaE00(base, m) >= de) break;
            prev = hi;
        }
        if (deltaE00(base, move(base, dim, sign * hi)) < de) return null;
        var lo = prev;
        for (var i = 0; i < 30; i++) { var mid = (lo + hi) / 2; if (deltaE00(base, move(base, dim, sign * mid)) < de) lo = mid; else hi = mid; }
        var out = move(base, dim, sign * hi);
        return { lab: out, amount: sign * hi, de: deltaE00(base, out) };
    }
    /* 先試想要的方向，到不了就換另一邊；兩邊都到不了回傳 null */
    function shift(base, dim, de, sign) { sign = sign < 0 ? -1 : 1; return reach(base, dim, de, sign) || reach(base, dim, de, -sign); }

    /* 抽一個「三個方向都改得出 maxDe」的底色（中間明度、中等彩度：人眼最容易比較，螢幕也還有調整空間）。
       o：{ L:[下限,上限], C:[下限,上限] } */
    function pickBase(rand, maxDe, o) {
        rand = rand || Math.random;
        o = o || {};
        var L = o.L || [48, 68], C = o.C || [30, 46];
        for (var t = 0; t < 200; t++) {
            var base = lch(L[0] + rand() * (L[1] - L[0]), C[0] + rand() * (C[1] - C[0]), rand() * 360);
            if (inGamut(base) && ['light', 'chroma', 'hue'].every(function (d) { return shift(base, d, maxDe, rand() < 0.5 ? 1 : -1); })) return base;
        }
        return lch(60, 30, 90);                         /* 幾乎用不到的保底（中等亮度的黃） */
    }

    /* ═══ 色差刻度尺 ═══
       以 base 為 0，沿著 dim 往兩邊做出「帶正負號的 ΔE00」刻度：ruler(...).at(s) 回傳離 base s 個 ΔE00 的顏色（s 正負＝往哪一邊）。
       給「拖橫條調顏色」「顏色自己一直變」的遊戲用：刻度走得一樣快，三種屬性看起來就變得一樣快。
       negMax／posMax：兩邊各要做多長（ΔE00）；任一邊螢幕顯示不出來就回傳 null（換一個 base 再試）。 */
    var STEPS = 24;                                     /* 每一邊記幾個 [ΔE00, 屬性改了多少] 的對照點，中間用直線內插 */
    function sideTable(base, dim, sign, maxDe) {
        var end = reach(base, dim, maxDe, sign);
        if (!end) return null;
        var pts = [[0, 0]];
        for (var i = 1; i <= STEPS; i++) { var amt = end.amount * i / STEPS; pts.push([deltaE00(base, move(base, dim, amt)), amt]); }
        return pts;
    }
    function amountFor(pts, de) {                       /* 查表：想要 de 個 ΔE00 時，屬性要改多少 */
        for (var i = 1; i < pts.length; i++) {
            if (de <= pts[i][0]) { var a = pts[i - 1], b = pts[i], f = b[0] > a[0] ? (de - a[0]) / (b[0] - a[0]) : 0; return a[1] + (b[1] - a[1]) * f; }
        }
        return pts[pts.length - 1][1];                  /* 超出刻度尺：停在端點 */
    }
    function ruler(base, dim, negMax, posMax) {
        var neg = sideTable(base, dim, -1, negMax), pos = neg && sideTable(base, dim, 1, posMax);
        if (!neg || !pos) return null;
        return { base: base, dim: dim, at: function (s) { return Math.abs(s) < 1e-9 ? base : move(base, dim, amountFor(s < 0 ? neg : pos, Math.abs(s))); } };
    }

    CS.rgbToLab = rgbToLab; CS.labToRgb = labToRgb; CS.toRgb8 = toRgb8; CS.css = css; CS.inGamut = inGamut;
    CS.lch = lch; CS.toLch = toLch; CS.deltaE00 = deltaE00; CS.rgbDeltaE00 = rgbDeltaE00;
    CS.move = move; CS.reach = reach; CS.shift = shift; CS.pickBase = pickBase; CS.ruler = ruler;
    CS.DIMS = ['light', 'chroma', 'hue'];
    CS.DIM_NAME = { light: '明度', chroma: '彩度', hue: '色相' };

    global.ColorSense = CS;
})(typeof window !== 'undefined' ? window : this);
