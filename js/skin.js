/* ═══════════════════════════════════════════════════════════════════
   skin.js — 秒反應「主題外觀」的共用繪圖工具（V1.73；全域變數 Skin）
   ───────────────────────────────────────────────────────────────────
   【這個檔案做什麼】
     每一款遊戲可以有一個主題（拼布、夜市、雪地…）。主題要用到的東西——木紋、布料、天空、
     磚牆、鈕扣、剪刀、灑下來的彩帶——都放在這裡，用程式畫（不用圖片檔，放大也不會糊）。
     動物和人物（兔子、熊貓、松鼠…）放在隔壁的 js/skin_cast.js。

   【一款遊戲怎麼換上主題】在遊戲檔案的 G 物件加一欄 skin：
       skin: {
         ink: 'dark' 或 'light',          // 背景上的文字用深色字還是白字（背景暗就用 'light'）
         bg: function (ctx, W, H) { … }   // 畫整張背景（W×H＝標題列以下的整塊畫面，邏輯像素）
       }
     kit.top()（每款遊戲開局都會呼叫）會自動把背景掛上去；沒用 kit.top 的遊戲自己呼叫 Skin.attach(root)。
     背景只畫一次就存起來，之後每一關重複使用，不會多花電。

   【特效層】Skin.fx() 回傳目前這一款遊戲的特效層（一張透明畫布，蓋在遊戲上面、不擋手指）：
       Skin.fx().burst('confetti', x, y, { n: 30 })      灑一把東西（種類見 PART 的清單）
       Skin.fx().play(毫秒, function (ctx, p, t) { … })    自己畫一段動畫（p 從 0 到 1；t＝已經過幾毫秒）
     沒有動畫在播的時候，特效層完全不動作（省電）。

   【座標】全部用「標題列以下那塊畫面（#screen）的邏輯像素」：左上角 (0,0)、寬 500。
     遊戲舞台裡的位置要換算時用 Skin.at(元素, 橫向比例, 縱向比例)。

   【不會改變玩法】這裡的東西全部是「外觀」：背景墊在最底下、特效蓋在最上面但不接收點擊，
     不會改變任何按鈕、圖形的位置與尺寸。
   ═══════════════════════════════════════════════════════════════════ */
(function (global) {
    'use strict';

    var S = {};
    var TAU = Math.PI * 2;
    S.TAU = TAU;
    /* 玩家在系統設定「減少動態效果」時，開場示範與裝飾動畫都不播 */
    S.REDUCED = !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);

    /* ───────────── 顏色 ───────────── */
    /* rgb：'#RRGGBB'／'#RGB' → [紅, 綠, 藍]（0～255） */
    S.rgb = function (hex) {
        var s = String(hex).replace('#', '');
        if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
        return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
    };
    function hex2(v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }
    /* mix：兩個顏色混在一起；t＝0 是 a、t＝1 是 b */
    S.mix = function (a, b, t) {
        var p = S.rgb(a), q = S.rgb(b);
        return '#' + hex2(p[0] + (q[0] - p[0]) * t) + hex2(p[1] + (q[1] - p[1]) * t) + hex2(p[2] + (q[2] - p[2]) * t);
    };
    /* sh：變亮（f 大於 0，最多 1＝白）或變暗（f 小於 0，最多 -1＝黑） */
    S.sh = function (c, f) { return f >= 0 ? S.mix(c, '#ffffff', f) : S.mix(c, '#000000', -f); };
    /* al：加上透明度 */
    S.al = function (c, a) { var p = S.rgb(c); return 'rgba(' + p[0] + ',' + p[1] + ',' + p[2] + ',' + a + ')'; };

    /* rnd：可重現的亂數（同一個種子每次畫出一樣的木紋、一樣的星星位置） */
    S.rnd = function (seed) {
        var a = (seed || 1) >>> 0;
        return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    };

    /* ───────────── 畫布 ───────────── */
    /* canvas：開一張 w×h（邏輯像素）的畫布，k 倍清晰度；回傳的 ctx 已經縮放好，直接用邏輯像素畫 */
    S.canvas = function (w, h, k) {
        var c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
        var x = c.getContext('2d');
        x.scale(k, k); x._k = k;                 // _k：陰影的模糊量不會跟著縮放，要自己乘
        return { c: c, x: x, w: w, h: h };
    };
    S.dpr = function (max) { var k = global.Reaction && Reaction.kit; return k ? k.canvasDpr(max || 2) : 2; };

    /* ───────────── 純色模式（主題寫 flat: true 就打開）─────────────
       使用者指定的美術方向：純色塊＋咖啡色邊線，不要漸層、陰影、暈光、細紋理（跟其他遊戲的圖案同一種畫法）。
       打開之後：漸層一律改成一個顏色，陰影、顆粒、布紋、暗角、柔光全部不畫；小道具會自己描上咖啡色邊線。 */
    S.FLAT = false;
    S.INK = '#6b4423';                                        // 邊線的咖啡色
    /* edge：純色模式時，替「目前描好的路徑」描一圈咖啡色邊線（w 粗細）；一般模式什麼都不做 */
    S.edge = function (x, w) { if (!S.FLAT) return; x.save(); S.noDrop(x); x.setLineDash([]); x.strokeStyle = S.INK; x.lineWidth = (w || 3) * (S.SIDE ? SIDE_LINE : 1); x.lineJoin = 'round'; x.lineCap = 'round'; x.stroke(); x.restore(); };
    /* box：填一個純色並描邊（路徑要先描好） */
    S.box = function (x, c, w) { x.fillStyle = S.tone(c); x.fill(); S.edge(x, w); };
    /* ── 主角與配角 ──（使用者指定，全部純色主題共用的規則）
       主要物件（玩家要看、要操作的）：粗線條＋鮮豔的顏色。
       次要物件（旁邊的裝飾）：細線條＋淡彩色（彩度低一點、亮一點），畫的時候包在 S.side(function () { … }) 裡，
       裡面的邊線會自動變細、變淡，顏色也自動變成淡彩，不用一個一個改。 */
    var SIDE_LINE = 0.5, SIDE_INK = '#a98a68', SIDE_SAT = 0.85, SIDE_LIGHT = 0.5;   // 線粗的倍率、邊線顏色、彩度的倍率、往白色靠近幾成
    S.SIDE = false;
    S.side = function (draw) { if (!S.FLAT) { draw(); return; } var a = S.SIDE, b = S.INK; S.SIDE = true; S.INK = SIDE_INK; try { draw(); } finally { S.SIDE = a; S.INK = b; } };
    /* tone：畫配角時，把顏色（#rrggbb）換成淡彩；其他時候原樣傳回 */
    S.tone = function (c) {
        if (!S.SIDE || typeof c !== 'string' || !/^#[0-9a-f]{6}$/i.test(c)) return c;
        var v = [1, 3, 5].map(function (i) { return parseInt(c.substr(i, 2), 16); }), m = (Math.max.apply(null, v) + Math.min.apply(null, v)) / 2;
        return '#' + v.map(function (n) { n = m + (n - m) * SIDE_SAT; n = Math.round(n + (255 - n) * SIDE_LIGHT); return ('0' + Math.max(0, Math.min(255, n)).toString(16)).slice(-2); }).join('');
    };
    /* ring：提醒「看這裡」的圓圈，從小擴大再消失（p 0～1） */
    S.ring = function (x, cx, cy, r, p, c) { x.save(); x.globalAlpha = 1 - p * p; S.circ(x, cx, cy, r * (0.55 + 0.45 * p)); x.strokeStyle = c || '#e8833a'; x.lineWidth = 5; x.stroke(); x.restore(); };
    /* 漸層的顏色清單 → 取中間那個顏色 */
    function midStop(st) { var s = st[Math.floor(st.length / 2)]; return S.tone(Array.isArray(s) ? s[1] : s); }

    /* drop／noDrop：開、關陰影（blur 模糊、dy 往下多少、a 濃度） */
    S.drop = function (x, blur, dy, a, col) { if (S.FLAT) return; var k = x._k || 1; x.shadowColor = S.al(col || '#3a2410', a == null ? 0.3 : a); x.shadowBlur = blur * k; x.shadowOffsetX = 0; x.shadowOffsetY = (dy || 0) * k; };
    S.noDrop = function (x) { x.shadowColor = 'rgba(0,0,0,0)'; x.shadowBlur = 0; x.shadowOffsetY = 0; };
    /* lg：直線漸層（stops＝[顏色, 顏色…] 平均分布，或 [[位置, 顏色], …]） */
    function putStops(g, st) { st.forEach(function (s, i) { if (Array.isArray(s)) g.addColorStop(s[0], s[1]); else g.addColorStop(st.length > 1 ? i / (st.length - 1) : 0, s); }); return g; }
    S.lg = function (x, x0, y0, x1, y1, st) { if (S.FLAT) return midStop(st); return putStops(x.createLinearGradient(x0, y0, x1, y1), st); };
    /* rg：放射漸層（中心 cx,cy、半徑 r；fx,fy＝亮點的偏移） */
    S.rg = function (x, cx, cy, r, st, fx, fy) { if (S.FLAT) return midStop(st); return putStops(x.createRadialGradient(cx + (fx || 0), cy + (fy || 0), 0, cx, cy, r), st); };

    /* ───────────── 路徑（只描形狀，之後自己 fill／stroke）───────────── */
    S.rr = function (x, l, t, w, h, r) {
        r = Math.min(r, w / 2, h / 2);
        x.beginPath(); x.moveTo(l + r, t); x.arcTo(l + w, t, l + w, t + h, r); x.arcTo(l + w, t + h, l, t + h, r); x.arcTo(l, t + h, l, t, r); x.arcTo(l, t, l + w, t, r); x.closePath();
    };
    S.circ = function (x, cx, cy, r) { x.beginPath(); x.arc(cx, cy, Math.max(0, r), 0, TAU); };
    S.ell = function (x, cx, cy, a, b, rot) { x.beginPath(); x.ellipse(cx, cy, Math.max(0, a), Math.max(0, b), rot || 0, 0, TAU); };
    S.poly = function (x, pts) { x.beginPath(); pts.forEach(function (p, i) { if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); x.closePath(); };
    /* smooth：通過一串點的圓滑曲線 */
    S.smooth = function (x, pts, closed) {
        var n = pts.length; x.beginPath();
        if (closed) {
            var m = function (i) { var a = pts[(i + n) % n], b = pts[(i + 1 + n) % n]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }, s = m(-1); x.moveTo(s[0], s[1]);
            for (var i = 0; i < n; i++) { var q = m(i); x.quadraticCurveTo(pts[i][0], pts[i][1], q[0], q[1]); } x.closePath();
        } else {
            x.moveTo(pts[0][0], pts[0][1]);
            for (var j = 1; j < n - 1; j++) x.quadraticCurveTo(pts[j][0], pts[j][1], (pts[j][0] + pts[j + 1][0]) / 2, (pts[j][1] + pts[j + 1][1]) / 2);
            x.lineTo(pts[n - 1][0], pts[n - 1][1]);
        }
    };
    S.star = function (x, cx, cy, r, n, inner, rot) { var p = []; n = n || 5; for (var i = 0; i < n * 2; i++) { var a = (rot || 0) - Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r * (inner || 0.45) : r; p.push([cx + q * Math.cos(a), cy + q * Math.sin(a)]); } S.poly(x, p); };
    S.heart = function (x, cx, cy, s) { x.beginPath(); x.moveTo(cx, cy + s * 0.9); x.bezierCurveTo(cx - s * 1.5, cy - s * 0.1, cx - s * 0.8, cy - s * 1.1, cx, cy - s * 0.35); x.bezierCurveTo(cx + s * 0.8, cy - s * 1.1, cx + s * 1.5, cy - s * 0.1, cx, cy + s * 0.9); x.closePath(); };
    /* line：一條線（圓頭） */
    S.line = function (x, pts, col, w, cap) { x.strokeStyle = col; x.lineWidth = w; x.lineCap = cap || 'round'; x.lineJoin = 'round'; x.beginPath(); pts.forEach(function (p, i) { if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); x.stroke(); };
    /* at0：在 (px,py) 旋轉 rot、放大 s 之後執行 fn，畫完自動還原 */
    S.at0 = function (x, px, py, rot, s, fn) { x.save(); x.translate(px, py); if (rot) x.rotate(rot); if (Array.isArray(s)) x.scale(s[0], s[1]); else if (s != null && s !== 1) x.scale(s, s); fn(x); x.restore(); };

    /* ───────────── 材質 ───────────── */
    /* grain：細細的顆粒雜訊，蓋在平塗的顏色上就不會像塑膠；a＝濃度 */
    var noiseTile = null;
    function noise() {
        if (noiseTile) return noiseTile;
        var c = document.createElement('canvas'); c.width = c.height = 192;
        var x = c.getContext('2d'), d = x.createImageData(192, 192), r = S.rnd(77);
        for (var i = 0; i < d.data.length; i += 4) { var v = r(), w = v > 0.5 ? 255 : 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = w; d.data[i + 3] = Math.abs(v - 0.5) * 2 * 110; }
        x.putImageData(d, 0, 0); noiseTile = c; return c;
    }
    S.grain = function (x, l, t, w, h, a) { if (S.FLAT) return; x.save(); x.globalAlpha = a == null ? 0.12 : a; x.fillStyle = x.createPattern(noise(), 'repeat'); x.fillRect(l, t, w, h); x.restore(); };

    /* vignette：四周微微變暗，視線自然集中到中間 */
    S.vignette = function (x, W, H, a, col) { if (S.FLAT) return; var g = x.createRadialGradient(W / 2, H * 0.48, Math.min(W, H) * 0.35, W / 2, H * 0.5, Math.max(W, H) * 0.72); g.addColorStop(0, S.al(col || '#2a1505', 0)); g.addColorStop(1, S.al(col || '#2a1505', a)); x.fillStyle = g; x.fillRect(0, 0, W, H); };
    /* glow：一團柔柔的光 */
    S.glow = function (x, cx, cy, r, col, a) { if (S.FLAT) return; x.save(); x.fillStyle = S.rg(x, cx, cy, r, [[0, S.al(col, a)], [0.5, S.al(col, a * 0.35)], [1, S.al(col, 0)]]); x.fillRect(cx - r, cy - r, r * 2, r * 2); x.restore(); };

    /* wood：木板。o.c 顏色、o.n 幾片木板、o.v 直的木板、o.seed */
    S.wood = function (x, l, t, w, h, o) {
        o = o || {}; var c = S.tone(o.c || '#d9a86c'), n = o.n || 5, r = S.rnd(o.seed || 5), v = !!o.v;
        if (S.FLAT) {                                     // 純色模式：一個顏色＋木板的接縫（長的接縫，加上每片錯開的短接縫）
            var len = v ? h : w, bb = (v ? w : h) / n, col = o.line || S.sh(c, -0.22);
            var lw = S.SIDE ? 1.6 : 2.5;
            x.fillStyle = c; x.fillRect(l, t, w, h);
            for (var m = 0; m < n; m++) {
                var e = m * bb, q0 = len * ((m * 0.37 + 0.24) % 1);
                if (m) S.line(x, v ? [[l + e, t], [l + e, t + h]] : [[l, t + e], [l + w, t + e]], col, lw, 'butt');
                S.line(x, v ? [[l + e, t + q0], [l + e + bb, t + q0]] : [[l + q0, t + e], [l + q0, t + e + bb]], col, lw, 'butt');
            }
            return;
        }
        x.save(); x.beginPath(); x.rect(l, t, w, h); x.clip();
        var L = v ? h : w, B = (v ? w : h) / n;
        for (var i = 0; i < n; i++) {
            var tone = S.sh(c, (r() - 0.5) * 0.14);
            x.save();
            if (v) { x.translate(l + i * B + B, t); x.rotate(Math.PI / 2); } else x.translate(l, t + i * B);
            x.fillStyle = S.lg(x, 0, 0, 0, B, [[0, S.sh(tone, 0.1)], [0.12, tone], [0.88, tone], [1, S.sh(tone, -0.12)]]); x.fillRect(0, 0, L, B);
            x.beginPath(); x.rect(0, 0, L, B); x.clip();
            /* 木紋：很多條淡淡的波浪線 */
            var lines = Math.max(5, Math.round(B / 7));
            for (var j = 0; j < lines; j++) {
                var y0 = (j + r()) / lines * B, amp = 1.5 + r() * 4, f = 0.006 + r() * 0.01, ph = r() * 9;
                x.beginPath(); for (var q = -10; q <= L + 10; q += 14) { var yy = y0 + Math.sin(q * f + ph) * amp + Math.sin(q * f * 2.7 + ph) * amp * 0.3; if (q < 0) x.moveTo(q, yy); else x.lineTo(q, yy); }
                x.strokeStyle = S.al(S.sh(tone, r() < 0.3 ? 0.35 : -0.42), 0.12 + r() * 0.16); x.lineWidth = 0.7 + r() * 1.5; x.stroke();
            }
            /* 木節 */
            if (r() < 0.6 && o.knot !== false) { var kx = L * (0.12 + r() * 0.76), ky = B * (0.3 + r() * 0.4), kr = Math.min(9, B * 0.14) * (0.7 + r() * 0.6); for (var k = 4; k >= 1; k--) { S.ell(x, kx, ky, kr * k * 0.75, kr * k * 0.34, 0); x.strokeStyle = S.al(S.sh(tone, -0.5), 0.12 + 0.05 * (4 - k)); x.lineWidth = 1.2; x.stroke(); } S.ell(x, kx, ky, kr * 0.6, kr * 0.3); x.fillStyle = S.al(S.sh(tone, -0.55), 0.45); x.fill(); }
            x.fillStyle = S.al(S.sh(c, -0.65), 0.5); x.fillRect(0, B - 1.6, L, 1.6); x.fillStyle = S.al('#ffffff', 0.22); x.fillRect(0, 0, L, 1.2);
            x.restore();
        }
        S.grain(x, l, t, w, h, 0.1); x.restore();
    };

    /* weave：布料的經緯紋（蓋在底色上）；gap 線距 */
    S.weave = function (x, l, t, w, h, a, gap) {
        if (S.FLAT) return;
        gap = gap || 3; x.save(); x.beginPath(); x.rect(l, t, w, h); x.clip(); x.lineWidth = gap * 0.42;
        x.strokeStyle = 'rgba(255,255,255,' + a + ')'; x.beginPath(); for (var i = l; i < l + w; i += gap) { x.moveTo(i, t); x.lineTo(i, t + h); } x.stroke();
        x.strokeStyle = 'rgba(40,20,0,' + a * 0.9 + ')'; x.beginPath(); for (var j = t; j < t + h; j += gap) { x.moveTo(l, j); x.lineTo(l + w, j); } x.stroke(); x.restore();
    };
    /* cloth：一塊印花布。o.c 底色、o.print 花色（dot 圓點／check 格紋／stripe 條紋／flower 小花／star 星星／leaf 葉子／plain 素色）、o.p 花色顏色、o.g 花色間距 */
    S.cloth = function (x, l, t, w, h, o) {
        o = o || {}; var c = S.tone(o.c || '#e8b23a'), p = o.p ? S.tone(o.p) : S.sh(c, 0.5), g = o.g || 26, r = S.rnd(o.seed || 3);
        x.save(); x.beginPath(); x.rect(l, t, w, h); x.clip();
        x.fillStyle = c; x.fillRect(l, t, w, h);
        var i, j, k = 0;
        if (o.print === 'check') { x.fillStyle = S.al(p, 0.42); for (i = l; i < l + w; i += g) x.fillRect(i, t, g / 2, h); for (j = t; j < t + h; j += g) x.fillRect(l, j, w, g / 2); }
        else if (o.print === 'stripe') { x.fillStyle = S.al(p, 0.6); for (i = l - h; i < l + w; i += g) { x.save(); x.translate(i, t); x.transform(1, 0, o.slant || 0, 1, 0, 0); x.fillRect(0, 0, g * 0.36, h); x.restore(); } }
        else if (o.print && o.print !== 'plain') for (j = t + g / 2; j < t + h + g; j += g * 0.86) { k++; for (i = l + (k % 2 ? 0 : g / 2) + g / 4; i < l + w + g; i += g) {
            x.fillStyle = p; if (o.print === 'dot') { S.circ(x, i, j, g * 0.13); x.fill(); }
            else if (o.print === 'star') { S.star(x, i, j, g * 0.2, 5, 0.45, r() * 6); x.fill(); }
            else if (o.print === 'leaf') { var la = r() * 6; x.save(); x.translate(i, j); x.rotate(la); S.ell(x, 0, 0, g * 0.2, g * 0.09); x.fill(); x.restore(); }
            else { for (var q = 0; q < 5; q++) { S.circ(x, i + Math.cos(q * TAU / 5) * g * 0.12, j + Math.sin(q * TAU / 5) * g * 0.12, g * 0.085); x.fill(); } x.fillStyle = o.p2 || S.sh(c, -0.25); S.circ(x, i, j, g * 0.065); x.fill(); }
        } }
        S.weave(x, l, t, w, h, o.weave == null ? 0.13 : o.weave, o.gap || 3); S.grain(x, l, t, w, h, 0.1); x.restore();
    };
    /* gingham：野餐格子布（白底，兩個方向的色條） */
    S.gingham = function (x, l, t, w, h, c, g) { c = S.tone(c); x.save(); x.beginPath(); x.rect(l, t, w, h); x.clip(); x.fillStyle = '#fffaf0'; x.fillRect(l, t, w, h); x.fillStyle = S.al(c, 0.42); var i; for (i = l; i < l + w; i += g * 2) x.fillRect(i, t, g, h); for (i = t; i < t + h; i += g * 2) x.fillRect(l, i, w, g); S.weave(x, l, t, w, h, 0.12, 3); S.grain(x, l, t, w, h, 0.08); x.restore(); };
    /* stitch：沿著目前的路徑縫一圈虛線（先一層陰影、再一層線）；呼叫前要先描好路徑 */
    S.stitch = function (x, col, w, dash) { x.save(); x.lineCap = 'round'; x.setLineDash(dash || [9, 7]); x.lineWidth = w; if (!S.FLAT) { x.save(); x.translate(0, 1.3); x.strokeStyle = 'rgba(40,20,0,0.35)'; x.stroke(); x.restore(); } x.strokeStyle = col; x.stroke(); x.restore(); };
    /* quilt：拼布底（一格一格不同的布，接縫處有縫線）。o.cs 顏色清單、o.prints 花色清單、o.s 一格大小 */
    S.quilt = function (x, W, H, o) {
        var s = o.s || 100, r = S.rnd(o.seed || 9), cs = o.cs, pr = o.prints || ['dot', 'check', 'flower', 'plain', 'stripe', 'star'], j = 0, last = -1;
        for (var b = 0; b < H; b += s, j++) for (var a = -(j % 2 ? s / 2 : 0), i = 0; a < W; a += s, i++) {
            var ci = Math.floor(r() * cs.length); if (ci === last) ci = (ci + 1) % cs.length; last = ci;
            S.cloth(x, a, b, s, s, { c: cs[ci], print: pr[Math.floor(r() * pr.length)], p: S.sh(cs[ci], r() < 0.5 ? 0.45 : -0.18), g: s * (0.2 + r() * 0.12), seed: i * 31 + j * 7 + 1 });
            x.fillStyle = S.lg(x, a, b, a, b + s, [[0, 'rgba(255,255,255,0.18)'], [0.1, 'rgba(255,255,255,0)'], [0.9, 'rgba(50,25,0,0)'], [1, 'rgba(50,25,0,0.2)']]); x.fillRect(a, b, s, s);
            x.fillStyle = S.lg(x, a, b, a + s, b, [[0, 'rgba(255,255,255,0.14)'], [0.08, 'rgba(255,255,255,0)'], [0.92, 'rgba(50,25,0,0)'], [1, 'rgba(50,25,0,0.18)']]); x.fillRect(a, b, s, s);
            if (S.FLAT) { x.strokeStyle = S.INK; x.lineWidth = S.SIDE ? 1 : 2; x.strokeRect(a, b, s, s); }      // 純色模式：布塊之間只有一條接縫
            S.rr(x, a + 6, b + 6, s - 12, s - 12, 5); S.stitch(x, o.thread || 'rgba(255,252,240,0.85)', 1.8, [7, 6]);
        }
    };
    /* paper：紙張（奶油色、細纖維） */
    S.paper = function (x, l, t, w, h, c) { if (S.FLAT) { x.fillStyle = S.tone(c || '#fbf3e0'); x.fillRect(l, t, w, h); return; } x.save(); x.beginPath(); x.rect(l, t, w, h); x.clip(); x.fillStyle = c || '#fbf3e0'; x.fillRect(l, t, w, h); var r = S.rnd(21); x.lineWidth = 0.7; for (var i = 0; i < w * h / 900; i++) { var a = l + r() * w, b = t + r() * h, q = r() * 6.3; x.strokeStyle = r() < 0.5 ? 'rgba(120,80,30,0.10)' : 'rgba(255,255,255,0.35)'; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + Math.cos(q) * 6, b + Math.sin(q) * 6, a + Math.cos(q + 0.7) * 12, b + Math.sin(q + 0.7) * 12); x.stroke(); } S.grain(x, l, t, w, h, 0.09); x.restore(); };
    /* seams：純色模式的磁磚、磚牆：一個顏色＋接縫（bw×bh 一塊多大；half＝每隔一排錯開半塊） */
    function seams(x, l, t, w, h, c, bw, bh, col, lw, half) {
        x.save(); x.beginPath(); x.rect(l, t, w, h); x.clip(); x.fillStyle = S.tone(c); x.fillRect(l, t, w, h); x.beginPath();
        for (var b = t, j = 0; b < t + h; b += bh, j++) { x.moveTo(l, b); x.lineTo(l + w, b); for (var a = l + (half && j % 2 ? bw / 2 : 0); a < l + w; a += bw) { x.moveTo(a, b); x.lineTo(a, b + bh); } }
        x.strokeStyle = S.tone(col); x.lineWidth = lw; x.stroke(); x.restore();
    }
    /* tiles：廚房／浴室的磁磚。c 磚色、s 一塊多大、gr 縫的顏色 */
    S.tiles = function (x, l, t, w, h, c, s, gr) { if (S.FLAT) { seams(x, l, t, w, h, c, s, s, gr || S.sh(c, -0.12), 2); return; } x.save(); x.beginPath(); x.rect(l, t, w, h); x.clip(); x.fillStyle = gr || S.sh(c, -0.16); x.fillRect(l, t, w, h); var r = S.rnd(8); for (var b = t; b < t + h; b += s) for (var a = l; a < l + w; a += s) { var q = S.sh(c, (r() - 0.5) * 0.07); S.rr(x, a + 1.2, b + 1.2, s - 2.4, s - 2.4, 3); x.fillStyle = S.lg(x, a, b, a + s, b + s, [[0, S.sh(q, 0.3)], [0.35, q], [1, S.sh(q, -0.05)]]); x.fill(); x.fillStyle = 'rgba(255,255,255,0.4)'; S.rr(x, a + 4, b + 4, s * 0.35, 2.4, 1.2); x.fill(); } x.restore(); };
    /* bricks：磚牆 */
    S.bricks = function (x, l, t, w, h, c, bw, bh, gap) { if (S.FLAT) { seams(x, l, t, w, h, c, bw, bh, S.sh(c, -0.18), 2.5, true); return; } var r = S.rnd(12), j = 0; gap = gap || 4; x.save(); x.beginPath(); x.rect(l, t, w, h); x.clip(); x.fillStyle = S.sh(c, -0.38); x.fillRect(l, t, w, h); for (var b = t; b < t + h; b += bh, j++) for (var a = l - (j % 2 ? bw / 2 : 0); a < l + w; a += bw) { var q = S.sh(c, (r() - 0.5) * 0.22); S.rr(x, a + gap / 2, b + gap / 2, bw - gap, bh - gap, 3); x.fillStyle = S.lg(x, 0, b, 0, b + bh, [[0, S.sh(q, 0.13)], [0.2, q], [1, S.sh(q, -0.14)]]); x.fill(); } S.grain(x, l, t, w, h, 0.16); x.restore(); };
    /* stones：大石塊牆（古墓、井） */
    S.stones = function (x, l, t, w, h, c, bw, bh, seed) {
        if (S.FLAT) { seams(x, l, t, w, h, c, bw, bh, S.sh(c, -0.25), 3, true); return; }
        var r = S.rnd(seed || 14), j = 0; x.save(); x.beginPath(); x.rect(l, t, w, h); x.clip(); x.fillStyle = S.sh(c, -0.6); x.fillRect(l, t, w, h);
        for (var b = t; b < t + h; b += bh, j++) for (var a = l - (j % 2 ? bw * 0.45 : 0); a < l + w;) {
            var ww = bw * (0.75 + r() * 0.5), q = S.sh(c, (r() - 0.5) * 0.2), p = []; var x0 = a + 2.5, y0 = b + 2.5, x1 = a + ww - 2.5, y1 = b + bh - 2.5;
            [[x0, y0, x1, y0], [x1, y0, x1, y1], [x1, y1, x0, y1], [x0, y1, x0, y0]].forEach(function (e) { for (var k = 0; k < 4; k++) p.push([e[0] + (e[2] - e[0]) * k / 4 + (r() - 0.5) * 3, e[1] + (e[3] - e[1]) * k / 4 + (r() - 0.5) * 3]); });
            S.smooth(x, p, true); x.fillStyle = S.lg(x, a, b, a + ww * 0.3, b + bh, [[0, S.sh(q, 0.22)], [0.25, q], [1, S.sh(q, -0.22)]]); x.fill(); x.strokeStyle = S.al(S.sh(q, 0.4), 0.35); x.lineWidth = 1; x.stroke();
            if (r() < 0.5) { var cx = a + ww * r(), cy = b; x.beginPath(); x.moveTo(cx, cy); for (var m = 0; m < 4; m++) { cx += (r() - 0.5) * 14; cy += bh * 0.2; x.lineTo(cx, cy); } x.strokeStyle = S.al(S.sh(q, -0.6), 0.45); x.lineWidth = 1.1; x.stroke(); }
            a += ww;
        }
        S.grain(x, l, t, w, h, 0.26); x.restore();
    };

    /* sky：天空漸層；cloud：一朵雲；stars：星空 */
    S.sky = function (x, W, H, st) { x.fillStyle = S.lg(x, 0, 0, 0, H, st); x.fillRect(0, 0, W, H); };
    S.cloud = function (x, cx, cy, s, a) {
        x.save(); x.globalAlpha = a == null ? 0.95 : a; x.translate(cx, cy); x.scale(s, s);
        if (S.FLAT) {                                     // 純色模式：先把每個圓描粗邊、再一起填白，看起來就是一整朵有邊線的雲
            var cc = [[-34, 4, 17], [-14, -8, 23], [12, -12, 26], [34, 2, 18], [0, 6, 24]]; x.globalAlpha = 1;
            [1, 0].forEach(function (k) { cc.forEach(function (c) { S.circ(x, c[0], c[1], c[2] + k * (S.SIDE ? 1.6 : 3)); x.fillStyle = k ? S.INK : '#ffffff'; x.fill(); }); });
            x.restore(); return;
        }
        [['rgba(150,180,210,0.55)', 5], ['#ffffff', 0]].forEach(function (q) { x.fillStyle = q[0]; x.beginPath();[[-34, 4, 17], [-14, -8, 23], [12, -12, 26], [34, 2, 18], [0, 6, 24]].forEach(function (c) { x.moveTo(c[0] + c[2], c[1] + q[1]); x.arc(c[0], c[1] + q[1], c[2], 0, TAU); }); x.fill(); }); x.restore();
    };
    S.stars = function (x, W, H, n, seed) { var r = S.rnd(seed || 4); for (var i = 0; i < n; i++) { var a = r() * W, b = r() * H, q = r(); if (q < 0.12) { x.fillStyle = 'rgba(255,240,190,0.95)'; S.star(x, a, b, 5 + r() * 4, 4, 0.22); x.fill(); S.glow(x, a, b, 14, '#ffe9a0', 0.4); } else { x.fillStyle = 'rgba(255,255,255,' + (0.25 + q * 0.7) + ')'; S.circ(x, a, b, 0.5 + r() * 1.3); x.fill(); } } };
    /* hill：一道山丘（y 平均高度、amp 起伏、f 起伏次數） */
    S.hill = function (x, W, H, y, amp, f, ph, st) { x.beginPath(); x.moveTo(0, H); for (var i = 0; i <= W; i += 10) x.lineTo(i, y + Math.sin(i / W * TAU * f + ph) * amp + Math.sin(i / W * TAU * f * 2.3 + ph * 2) * amp * 0.25); x.lineTo(W, H); x.closePath(); x.fillStyle = Array.isArray(st) ? S.lg(x, 0, y - amp, 0, H, st) : st; x.fill(); };
    /* grass：一片小草（l～l+w、底在 y） */
    S.grass = function (x, l, y, w, c, hh, seed) { var r = S.rnd(seed || 6); for (var i = l; i < l + w; i += 4 + r() * 4) { var q = (hh || 12) * (0.6 + r() * 0.8), b = (r() - 0.5) * 9; x.beginPath(); x.moveTo(i - 1.8, y); x.quadraticCurveTo(i + b * 0.3, y - q * 0.6, i + b, y - q); x.quadraticCurveTo(i + b * 0.4 + 1.5, y - q * 0.5, i + 2, y); x.closePath(); x.fillStyle = S.FLAT ? S.tone(c) : S.sh(c, (r() - 0.5) * 0.35); x.fill(); } };
    /* water：水面（漸層＋會讓人覺得是水的彎彎亮紋） */
    S.water = function (x, l, t, w, h, c1, c2, seed, a) {
        x.save(); x.beginPath(); x.rect(l, t, w, h); x.clip(); x.fillStyle = S.lg(x, 0, t, 0, t + h, [c1, c2]); x.fillRect(l, t, w, h);
        var r = S.rnd(seed || 31), n = Math.round(w * h / (S.FLAT ? 7000 : 1500)); x.lineCap = 'round';
        for (var i = 0; i < n; i++) { var a0 = l + r() * w, b = t + r() * h, q = 10 + r() * 30; x.beginPath(); x.moveTo(a0, b); x.quadraticCurveTo(a0 + q * 0.5, b + (r() < 0.5 ? -5 : 5), a0 + q, b); x.strokeStyle = S.FLAT ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,' + (a || 0.3) * (0.35 + r() * 0.65) + ')'; x.lineWidth = S.FLAT ? 2.4 : 1 + r() * 1.6; x.stroke(); }
        x.restore();
    };
    /* bokeh：失焦的光點（夜市、派對） */
    S.bokeh = function (x, W, H, n, cs, seed, r0, r1) { if (S.FLAT) return; var r = S.rnd(seed || 2); for (var i = 0; i < n; i++) { var c = cs[Math.floor(r() * cs.length)], a = r() * W, b = r() * H, q = (r0 || 8) + r() * ((r1 || 26) - (r0 || 8)); x.fillStyle = S.rg(x, a, b, q, [[0, S.al(c, 0.28)], [0.8, S.al(c, 0.22)], [1, S.al(c, 0)]]); S.circ(x, a, b, q); x.fill(); } };
    /* bunting：派對三角旗（從 x0,y0 掛到 x1,y1，垂 sag） */
    S.bunting = function (x, x0, y0, x1, y1, sag, n, cs, s) {
        function P(t) { return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(Math.PI * t) * sag]; }
        for (var i = 0; i < n; i++) { var p = P((i + 0.5) / n), q = P((i + 0.52) / n), c = cs[i % cs.length], a = Math.atan2(q[1] - p[1], q[0] - p[0]); S.at0(x, p[0], p[1], a, 1, function () { S.drop(x, 5, 3, 0.22); x.beginPath(); x.moveTo(-s, 0); x.lineTo(s, 0); x.lineTo(0, s * 2.1); x.closePath(); x.fillStyle = S.lg(x, -s, 0, s, 0, S.FLAT ? [c] : [S.sh(c, 0.12), S.sh(c, -0.1)]); x.fill(); S.edge(x, 2.5); S.noDrop(x); if (S.FLAT) return; x.fillStyle = S.al('#ffffff', 0.35); if (i % 2) { S.circ(x, 0, s * 0.6, s * 0.2); x.fill(); } else x.fillRect(-s * 0.7, s * 0.28, s * 1.4, s * 0.16); }); }
        x.beginPath(); for (var k = 0; k <= 24; k++) { var e = P(k / 24); if (k) x.lineTo(e[0], e[1]); else x.moveTo(e[0], e[1]); } x.strokeStyle = S.SIDE ? S.INK : '#7a5a3a'; x.lineWidth = S.SIDE ? 1.6 : 2.4; x.stroke();
    };
    /* lantern：紅燈籠；lit＝亮度 0～1 */
    S.lantern = function (x, cx, cy, s, c, lit) { c = c || '#d8362c'; if (lit) S.glow(x, cx, cy, s * 3, '#ffb347', 0.45 * lit); x.strokeStyle = '#6a3b1a'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(cx, cy - s * 1.9); x.lineTo(cx, cy - s); x.stroke(); S.ell(x, cx, cy, s * 1.08, s * 0.92); x.fillStyle = S.rg(x, cx, cy, s * 1.1, [[0, lit ? '#ffe08a' : S.sh(c, 0.3)], [0.45, S.sh(c, lit ? 0.25 : 0.08)], [1, S.sh(c, -0.18)]]); x.fill(); S.edge(x, 3); x.save(); S.ell(x, cx, cy, s * 1.08, s * 0.92); x.clip(); for (var i = -2; i <= 2; i++) { S.ell(x, cx, cy, s * Math.abs(i) * 0.42 + 0.1, s * 0.92); x.strokeStyle = S.al(S.sh(c, -0.4), 0.4); x.lineWidth = 1.2; x.stroke(); } x.restore(); x.fillStyle = '#e8b23a';[[-0.92, 0.2], [0.78, 0.2]].forEach(function (q) { S.rr(x, cx - s * 0.45, cy + s * q[0], s * 0.9, s * q[1], 2); x.fill(); }); for (var j = -2; j <= 2; j++) S.line(x, [[cx + j * s * 0.12, cy + s * 0.98], [cx + j * s * 0.16, cy + s * 1.5]], '#e8b23a', 1.4); };

    /* ───────────── 小道具 ───────────── */
    /* button：鈕扣（holes 幾個孔：0、2、4） */
    S.button = function (x, cx, cy, r, c, holes, rot, flat) {
        x.save(); x.translate(cx, cy); x.rotate(rot || 0); if (!flat) S.drop(x, r * 0.35, r * 0.18, 0.35);
        if (S.FLAT) {                                     // 純色模式：純色圓＋邊線＋裡面一圈＋孔
            S.circ(x, 0, 0, r); S.box(x, c, 2.5); S.circ(x, 0, 0, r * 0.64); x.strokeStyle = S.INK; x.lineWidth = S.SIDE ? 1 : 1.4; x.stroke();
            var fd = r * 0.23; x.fillStyle = S.INK; (holes === 0 ? [] : holes === 2 ? [[-fd, 0], [fd, 0]] : [[-fd, -fd], [fd, -fd], [-fd, fd], [fd, fd]]).forEach(function (q) { S.circ(x, q[0], q[1], r * 0.12); x.fill(); });
            x.restore(); return;
        }
        S.circ(x, 0, 0, r); x.fillStyle = S.rg(x, 0, 0, r, [[0, S.sh(c, 0.12)], [0.7, c], [1, S.sh(c, -0.25)]], -r * 0.3, -r * 0.35); x.fill(); S.noDrop(x);
        S.circ(x, 0, 0, r * 0.7); x.strokeStyle = S.al(S.sh(c, -0.4), 0.55); x.lineWidth = r * 0.09; x.stroke(); S.circ(x, 0, r * 0.03, r * 0.69); x.strokeStyle = S.al('#ffffff', 0.3); x.lineWidth = r * 0.05; x.stroke();
        x.fillStyle = S.sh(c, -0.62); var d = r * 0.24, h = r * 0.12; (holes === 0 ? [] : holes === 2 ? [[-d, 0], [d, 0]] : [[-d, -d], [d, -d], [-d, d], [d, d]]).forEach(function (q) { S.circ(x, q[0], q[1], h); x.fill(); });
        x.beginPath(); x.arc(0, 0, r * 0.85, Math.PI * 1.08, Math.PI * 1.55); x.strokeStyle = 'rgba(255,255,255,0.6)'; x.lineWidth = r * 0.1; x.lineCap = 'round'; x.stroke(); x.restore();
    };
    /* scissors：剪刀（open 張開角度，弧度） */
    S.scissors = function (x, cx, cy, s, rot, c, open) { open = open == null ? 0.35 : open; x.save(); x.translate(cx, cy); x.rotate(rot || 0); x.scale(s, s);
        if (S.FLAT) {                                     // 純色模式：刀刃、握把都是純色，外面一圈邊線
            [1, -1].forEach(function (d) { x.save(); x.rotate(d * open / 2); x.beginPath(); x.moveTo(-5 * d, 6); x.quadraticCurveTo(-8 * d, -30, -1 * d, -62); x.quadraticCurveTo(4 * d, -30, 5 * d, 6); x.closePath(); S.box(x, '#dfe6ec', 2.5); S.ell(x, 12 * d, 27, 9.5, 14, -0.35 * d); x.strokeStyle = S.INK; x.lineWidth = S.SIDE ? 8.6 : 11; x.stroke(); x.strokeStyle = S.tone(c || '#d8433b'); x.lineWidth = 6; x.stroke(); x.restore(); });
            S.circ(x, 0, 2, 3.6); S.box(x, '#f6c945', 2); x.restore(); return;
        }
        S.drop(x, 6, 4, 0.3);[1, -1].forEach(function (d) { x.save(); x.rotate(d * open / 2); x.beginPath(); x.moveTo(-4 * d, 4); x.quadraticCurveTo(-7 * d, -30, -1 * d, -62); x.quadraticCurveTo(3 * d, -30, 4 * d, 4); x.closePath(); x.fillStyle = S.lg(x, -6, 0, 6, 0, ['#f7fafc', '#aab6c2', '#e6ecf1']); x.fill(); x.lineWidth = 7; x.strokeStyle = S.lg(x, 0, 10, 0, 44, [S.sh(c || '#d8433b', 0.18), S.sh(c || '#d8433b', -0.18)]); S.ell(x, 12 * d, 27, 9.5, 14, -0.35 * d); x.stroke(); x.restore(); }); S.noDrop(x); S.circ(x, 0, 2, 3.6); x.fillStyle = '#7d8894'; x.fill(); S.circ(x, -1, 1, 1.4); x.fillStyle = '#fff'; x.fill(); x.restore(); };
    /* spool：線軸 */
    S.spool = function (x, cx, cy, s, c) { x.save(); x.translate(cx, cy); x.scale(s, s);
        if (S.FLAT) {                                     // 純色模式：木頭上下兩片＋中間的線（三條斜線）
            x.beginPath(); x.rect(-16, -19, 32, 38); S.box(x, c, 2.8);[-9, 0, 9].forEach(function (i) { S.line(x, [[-16, i], [16, i + 4]], S.INK, S.SIDE ? 1 : 1.6, 'butt'); });
            S.rr(x, -21, -28, 42, 10, 3); S.box(x, '#e6bd85', 2.8); S.rr(x, -21, 18, 42, 10, 3); S.box(x, '#e6bd85', 2.8); x.restore(); return;
        }
        S.drop(x, 6, 4, 0.3); x.fillStyle = S.lg(x, -20, 0, 20, 0, ['#d6a266', '#f0cb94', '#b98246']); S.rr(x, -20, -27, 40, 9, 4); x.fill(); S.rr(x, -20, 18, 40, 9, 4); x.fill(); S.noDrop(x); x.fillStyle = S.lg(x, -16, 0, 16, 0, [S.sh(c, -0.2), S.sh(c, 0.25), S.sh(c, -0.25)]); x.fillRect(-16, -18, 32, 36); x.strokeStyle = S.al(S.sh(c, -0.45), 0.5); x.lineWidth = 1; for (var i = -16; i < 18; i += 3) { x.beginPath(); x.moveTo(-16, i); x.lineTo(16, i + 1.6); x.stroke(); } x.restore(); };
    /* leaf：一片葉子（葉尖朝右） */
    S.leaf = function (x, cx, cy, s, rot, c) { x.save(); x.translate(cx, cy); x.rotate(rot || 0); x.scale(s, s); x.beginPath(); x.moveTo(-20, 0); x.bezierCurveTo(-12, -14, 8, -13, 22, 0); x.bezierCurveTo(8, 13, -12, 14, -20, 0); x.closePath(); if (S.FLAT) { S.box(x, c, 2.4 / Math.max(0.5, s)); S.line(x, [[-14, 0], [13, 0]], S.INK, 1.3 / Math.max(0.5, s)); x.restore(); return; } x.fillStyle = S.lg(x, 0, -12, 0, 12, [S.sh(c, 0.22), S.sh(c, -0.12)]); x.fill(); x.strokeStyle = S.al(S.sh(c, -0.35), 0.6); x.lineWidth = 1; x.beginPath(); x.moveTo(-26, 0); x.lineTo(19, 0);[-10, -2, 6].forEach(function (q) { x.moveTo(q, 0); x.lineTo(q + 6, -6); x.moveTo(q, 0); x.lineTo(q + 6, 6); }); x.stroke(); x.restore(); };
    /* flower：小花 */
    S.flower = function (x, cx, cy, r, c, n, core) { n = n || 5; if (S.FLAT) { for (var m = 0; m < 2; m++) for (var j = 0; j < n; j++) { var b = j * TAU / n; S.ell(x, cx + Math.cos(b) * r * 0.55, cy + Math.sin(b) * r * 0.55, r * 0.5, r * 0.36, b); if (m) { x.fillStyle = S.tone(c); x.fill(); } else if (r > 6) { x.strokeStyle = S.INK; x.lineWidth = S.SIDE ? 2.2 : 4; x.stroke(); } } S.circ(x, cx, cy, r * 0.28); x.fillStyle = S.tone(core || '#f6c945'); x.fill(); return; } for (var i = 0; i < n; i++) { var a = i * TAU / n; S.ell(x, cx + Math.cos(a) * r * 0.55, cy + Math.sin(a) * r * 0.55, r * 0.5, r * 0.36, a); x.fillStyle = S.rg(x, cx, cy, r * 1.1, [S.sh(c, -0.12), S.sh(c, 0.25)]); x.fill(); } S.circ(x, cx, cy, r * 0.28); x.fillStyle = core || '#f6c945'; x.fill(); };
    /* lily：荷葉 */
    S.lily = function (x, cx, cy, r, c, rot) { x.save(); x.translate(cx, cy); x.rotate(rot || 0); S.drop(x, 6, 4, 0.25, '#0a3a35'); x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, r, 0.22, TAU - 0.22); x.closePath(); x.fillStyle = S.FLAT ? S.tone(c) : S.rg(x, 0, 0, r, [S.sh(c, 0.2), S.sh(c, -0.1)]); x.fill(); S.edge(x, 3); S.noDrop(x); x.strokeStyle = S.al(S.sh(c, 0.4), 0.45); x.lineWidth = 1.1; x.beginPath(); for (var i = 1; i < 9; i++) { x.moveTo(0, 0); x.lineTo(Math.cos(i * TAU / 9) * r * 0.85, Math.sin(i * TAU / 9) * r * 0.85); } x.stroke(); x.restore(); };
    /* shine：玻璃、果凍、塑膠上的反光條 */
    S.shine = function (x, cx, cy, w, h, rot, a) { x.save(); x.translate(cx, cy); x.rotate(rot || 0); S.ell(x, 0, 0, w, h); x.fillStyle = S.FLAT ? '#ffffff' : 'rgba(255,255,255,' + (a == null ? 0.6 : a) + ')'; x.fill(); x.restore(); };
    /* peg：曬衣夾 */
    S.peg = function (x, cx, cy, s, c) { x.save(); x.translate(cx, cy); x.scale(s, s); if (S.FLAT) { S.rr(x, -5.5, -12, 11, 26, 3); S.box(x, c || '#e9b872', 2.4 / s); S.line(x, [[0, -11], [0, 13]], S.INK, 1.3 / s); S.line(x, [[-7, 0], [7, 0]], S.INK, 2 / s); x.restore(); return; } S.drop(x, 3, 2, 0.3); x.fillStyle = S.lg(x, -5, 0, 5, 0, [S.sh(c || '#d9a45f', 0.25), c || '#d9a45f', S.sh(c || '#d9a45f', -0.25)]); S.rr(x, -5.5, -12, 5, 26, 2); x.fill(); S.rr(x, 0.5, -12, 5, 26, 2); x.fill(); S.noDrop(x); x.strokeStyle = '#8b949c'; x.lineWidth = 2.2; x.beginPath(); x.moveTo(-6.5, 0); x.lineTo(6.5, 0); x.stroke(); x.restore(); };

    /* ───────────── 給 SVG 遊戲用：把畫好的圖變成可以貼的圖片、填滿花紋、漸層 ───────────── */
    var spriteStore = {};
    /* sprite：用 paint(ctx, w, h) 畫一張圖，回傳圖片網址（同一個 key 只畫一次） */
    S.sprite = function (key, w, h, paint, k) {
        if (spriteStore[key]) return spriteStore[key];
        var c = S.canvas(w, h, k || S.dpr(3)); paint(c.x, w, h);
        return (spriteStore[key] = c.c.toDataURL('image/png'));
    };
    /* img：在 SVG 裡貼一張 sprite（l,t＝左上角） */
    S.img = function (parent, key, l, t, w, h, paint, k) { return svg('image', { href: S.sprite(key, w, h, paint, k), x: l, y: t, width: w, height: h, 'pointer-events': 'none' }, parent); };
    function svg(tag, at, parent) { var e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (var k in at) e.setAttribute(k, at[k]); if (parent) parent.appendChild(e); return e; }
    S.svg = svg;
    /* defs：全頁共用的一個看不見的 SVG，專門放漸層與花紋（SVG 用 url(#名稱) 取用） */
    function defs() {
        var d = document.getElementById('sk-defs');
        if (d) return d.firstChild;
        var s = svg('svg', { id: 'sk-defs', width: 0, height: 0, 'aria-hidden': 'true' }); s.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
        (document.getElementById('stage') || document.body).appendChild(s);
        return svg('defs', {}, s);
    }
    function defOnce(id, make) { if (!document.getElementById('sk-' + id)) make(defs(), 'sk-' + id); return 'url(#sk-' + id + ')'; }
    /* pat：花紋填滿（用在 fill）；w×h 是一塊花紋的大小，會自動重複鋪滿 */
    S.pat = function (id, w, h, paint, at) {
        return defOnce(id, function (d, n) { var a = { id: n, patternUnits: 'userSpaceOnUse', width: w, height: h }; for (var q in (at || {})) a[q] = at[q]; var p = svg('pattern', a, d); svg('image', { href: S.sprite('pat-' + id, w, h, paint, 2), x: 0, y: 0, width: w, height: h }, p); });
    };
    function stopsTo(g, st) { st.forEach(function (s, i) { var a = Array.isArray(s) ? s : [i / Math.max(1, st.length - 1), s]; svg('stop', { offset: a[0], 'stop-color': a[1], 'stop-opacity': a[2] == null ? 1 : a[2] }, g); }); }
    /* lgrad／rgrad：漸層填滿（座標是圖形自己的 0～1 比例）；stops＝[[位置, 顏色, 透明度], …] */
    S.lgrad = function (id, x1, y1, x2, y2, st) { if (S.FLAT) return midStop(st); return defOnce(id, function (d, n) { stopsTo(svg('linearGradient', { id: n, x1: x1, y1: y1, x2: x2, y2: y2 }, d), st); }); };
    S.rgrad = function (id, cx, cy, r, st) { if (S.FLAT) return midStop(st); return defOnce(id, function (d, n) { stopsTo(svg('radialGradient', { id: n, cx: cx, cy: cy, r: r }, d), st); }); };

    /* ───────────── 特效的小碎片 ─────────────
       每一種是 function (ctx, 大小, 顏色, 轉了多少, 生命 0→1)；畫在 (0,0) */
    var PART = {
        confetti: function (x, s, c, q) { x.scale(Math.cos(q * 3), 1); x.fillStyle = c; x.fillRect(-s * 0.5, -s * 0.32, s, s * 0.64); },
        star: function (x, s, c) { x.fillStyle = c; S.star(x, 0, 0, s, 5, 0.46); x.fill(); x.fillStyle = 'rgba(255,255,255,0.55)'; S.circ(x, -s * 0.2, -s * 0.2, s * 0.16); x.fill(); },
        spark: function (x, s, c) { x.fillStyle = c; S.star(x, 0, 0, s, 4, 0.16); x.fill(); },
        heart: function (x, s, c) { x.rotate(0); x.fillStyle = c; S.heart(x, 0, 0, s * 0.7); x.fill(); x.fillStyle = 'rgba(255,255,255,0.5)'; S.ell(x, -s * 0.32, -s * 0.3, s * 0.15, s * 0.1, -0.6); x.fill(); },
        drop: function (x, s, c) { x.fillStyle = c; x.beginPath(); x.moveTo(0, -s); x.bezierCurveTo(s * 0.3, -s * 0.3, s * 0.62, 0, s * 0.62, s * 0.35); x.arc(0, s * 0.35, s * 0.62, 0, Math.PI); x.bezierCurveTo(-s * 0.62, 0, -s * 0.3, -s * 0.3, 0, -s); x.fill(); x.fillStyle = 'rgba(255,255,255,0.75)'; S.ell(x, -s * 0.22, s * 0.25, s * 0.12, s * 0.2, 0.3); x.fill(); },
        dot: function (x, s, c) { x.fillStyle = c; S.circ(x, 0, 0, s * 0.5); x.fill(); },
        bubble: function (x, s, c) { S.circ(x, 0, 0, s); x.fillStyle = S.rg(x, 0, 0, s, [[0, 'rgba(255,255,255,0.05)'], [0.75, S.al(c, 0.18)], [1, S.al(c, 0.65)]]); x.fill(); if (S.FLAT) { x.strokeStyle = c; x.lineWidth = Math.max(1.5, s * 0.14); x.stroke(); } x.fillStyle = 'rgba(255,255,255,0.9)'; S.ell(x, -s * 0.38, -s * 0.42, s * 0.22, s * 0.13, -0.7); x.fill(); },
        leaf: function (x, s, c, q) { x.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(q * 2))); S.leaf(x, 0, 0, s / 20, 0, c); },
        petal: function (x, s, c, q) { x.scale(1, 0.4 + 0.6 * Math.abs(Math.cos(q * 2))); x.fillStyle = c; x.beginPath(); x.moveTo(-s, 0); x.quadraticCurveTo(-s * 0.2, -s * 0.9, s * 0.8, -s * 0.25); x.lineTo(s * 0.55, 0); x.lineTo(s * 0.8, s * 0.25); x.quadraticCurveTo(-s * 0.2, s * 0.9, -s, 0); x.fill(); },
        puff: function (x, s, c, q, p) { x.fillStyle = S.al(c, 0.5 * (1 - p)); S.circ(x, 0, 0, s * (0.6 + p * 1.3)); x.fill(); },
        snow: function (x, s, c) { x.strokeStyle = c; x.lineWidth = Math.max(1, s * 0.16); x.lineCap = 'round'; x.beginPath(); for (var i = 0; i < 3; i++) { var a = i * Math.PI / 3; x.moveTo(-Math.cos(a) * s, -Math.sin(a) * s); x.lineTo(Math.cos(a) * s, Math.sin(a) * s); } x.stroke(); },
        crumb: function (x, s, c) { x.fillStyle = c; S.poly(x, [[-s * 0.6, -s * 0.2], [0, -s * 0.55], [s * 0.6, -s * 0.1], [s * 0.3, s * 0.5], [-s * 0.4, s * 0.45]]); x.fill(); },
        button: function (x, s, c) { S.button(x, 0, 0, s, c, 4, 0, true); },
        note: function (x, s, c) { x.fillStyle = c; S.ell(x, -s * 0.35, s * 0.55, s * 0.42, s * 0.3, -0.4); x.fill(); S.line(x, [[0, s * 0.45], [0, -s * 0.8], [s * 0.6, -s * 0.5]], c, s * 0.18); },
        coin: function (x, s, c, q) { x.scale(Math.max(0.12, Math.abs(Math.cos(q * 2.5))), 1); S.circ(x, 0, 0, s); x.fillStyle = S.rg(x, 0, 0, s, ['#fff0b0', '#f1b929', '#c98a12'], -s * 0.3, -s * 0.3); x.fill(); S.circ(x, 0, 0, s * 0.66); x.strokeStyle = '#b87d10'; x.lineWidth = s * 0.12; x.stroke(); },
        flower: function (x, s, c) { S.flower(x, 0, 0, s, c); }
    };
    S.PART = PART;
    S.PARTY = ['#e8483f', '#f39a2d', '#f7cf3e', '#4fae62', '#3f8fd2', '#9a63c4', '#f07fa8'];

    /* ───────────── 特效層 ───────────── */
    function makeFx(root) {
        var W = root.clientWidth || 500, H = root.clientHeight || 772, k = S.dpr(2);
        var cv = S.canvas(W, H, k); cv.c.className = 'sk-fx'; root.appendChild(cv.c);
        var x = cv.x, acts = [], parts = [], my = Reaction.kit.round(), loop = null, dead = false;
        var F = { W: W, H: H, el: cv.c };
        function step(now, dt) {
            if (cv.c.parentNode !== root) { if (!root.isConnected) return stop(); root.appendChild(cv.c); }
            x.clearRect(0, 0, W, H);
            acts = acts.filter(function (a) {
                if (a.t0 == null) a.t0 = now;
                var t = now - a.t0 - a.delay; if (t < 0) return !a.off;
                if (a.off) return false;
                var p = a.ms === Infinity ? 0 : Math.min(1, t / a.ms);
                x.save(); try { if (a.fn(x, p, t, dt) === false) a.off = true; } finally { x.restore(); }
                if (p >= 1 && !a.off) { a.off = true; if (a.done) my.after(0, a.done); }
                return !a.off;
            });
            var d = dt / 1000;
            parts = parts.filter(function (q) {
                q.t += d; if (q.t < 0) return true; if (q.t >= q.life) return false;
                q.vy += q.g * d; var f = Math.pow(q.drag, d * 60); q.vx *= f; q.vy *= f; q.x += (q.vx + Math.sin(q.t * 5 + q.ph) * q.sway) * d; q.y += q.vy * d; q.a += q.va * d;
                var p = q.t / q.life; x.save(); x.globalAlpha = p > 0.7 ? (1 - p) / 0.3 : 1; x.translate(q.x, q.y); if (q.turn) x.rotate(q.a); PART[q.kind](x, q.s * (p < 0.1 ? p / 0.1 : 1), q.c, q.a, p); x.restore();
                return true;
            });
            if (!acts.length && !parts.length) return stop();
        }
        function stop() { loop = null; x.clearRect(0, 0, W, H); return false; }
        function run() { if (!loop && !dead) loop = my.loop(step); }
        /* play：播一段自己畫的動畫；o.delay 延遲、o.done 播完做什麼；ms 給 Infinity＝一直播到 fn 回傳 false 或呼叫 .stop() */
        F.play = function (ms, fn, o) { o = o || {}; var a = { ms: ms, fn: fn, delay: o.delay || 0, done: o.done, t0: null, off: false, id: o.id }; if (o.id) acts.forEach(function (b) { if (b.id === o.id) b.off = true; }); acts.push(a); run(); return { stop: function () { a.off = true; } }; };
        /* burst：灑一把碎片。o：n 幾片、cs 顏色清單、s 大小 [小,大]、v 速度 [慢,快]、ang 方向（弧度，-Math.PI/2＝往上，預設）、spread 張角（弧度，預設一整圈）、g 重力、life 秒數、sway 左右飄、w／h 起點範圍 */
        F.burst = function (kind, px, py, o) {
            o = o || {}; if (S.REDUCED) return; var n = o.n || 18, cs = o.cs || S.PARTY, s = o.s || [5, 10], v = o.v || [120, 340], R = Math.random, ang = o.ang == null ? -Math.PI / 2 : o.ang, sp = o.spread == null ? Math.PI * 2 : o.spread, life = o.life || [0.8, 1.5];
            for (var i = 0; i < n; i++) { var a = ang + (R() - 0.5) * sp, vv = v[0] + R() * (v[1] - v[0]); parts.push({ kind: kind, x: px + (R() - 0.5) * (o.w || 0), y: py + (R() - 0.5) * (o.h || 0), vx: Math.cos(a) * vv, vy: Math.sin(a) * vv, g: o.g == null ? 520 : o.g, drag: o.drag || 0.985, sway: o.sway || 0, ph: R() * 6, a: R() * 6.3, va: (R() - 0.5) * (o.va == null ? 10 : o.va), turn: o.turn !== false, s: s[0] + R() * (s[1] - s[0]), c: cs[Math.floor(R() * cs.length)], life: life[0] + R() * (life[1] - life[0]), t: -(o.stagger || 0) * R() }); }
            run();
        };
        /* rain：從畫面上方飄下來（彩帶、花瓣、雪…） */
        F.rain = function (kind, o) { o = o || {}; F.burst(kind, W / 2, -14, { n: o.n || 40, cs: o.cs, s: o.s, w: W, v: o.v || [40, 120], ang: Math.PI / 2, spread: 0.35, g: o.g == null ? 90 : o.g, life: o.life || [1.8, 2.8], sway: o.sway == null ? 40 : o.sway, stagger: o.stagger == null ? 1 : o.stagger, drag: 0.995 }); };
        F.busy = function () { return acts.length + parts.length > 0; };
        F.clear = function () { acts = []; parts = []; };
        F.dispose = function () { dead = true; acts = []; parts = []; my.dispose(); if (cv.c.parentNode) cv.c.parentNode.removeChild(cv.c); };
        return F;
    }

    /* ───────────── 掛上主題 ───────────── */
    var bgStore = {}, cur = null;
    /* attach：把目前這款遊戲的主題掛到 root（#screen）上；同一局重複呼叫也沒關係 */
    S.attach = function (root) {
        var g = global.Reaction && Reaction.current, sk = g && g.skin;
        if (!sk || !root || !root.appendChild || !global.document) return null;
        S.FLAT = !!sk.flat;                                // 這款是不是純色模式（畫背景、道具之前就要決定）
        if (S.FLAT && global.Mascot) Mascot.load();        // 純色模式的遊戲由吉祥物「舞獅」慶祝過關（js/mascot.js）：先把圖下載好
        if (cur) cur.fx.dispose();
        root.classList.add('sk-on'); root.classList.toggle('sk-light', sk.ink === 'light'); root.classList.toggle('sk-flat', S.FLAT); root.setAttribute('data-skin', g.id);
        var W = root.clientWidth || 500, H = root.clientHeight || 772, k = S.dpr(2), key = g.id + '|' + W + '|' + H + '|' + k.toFixed(2), bg = bgStore[key];
        if (!bg) { var c = S.canvas(W, H, k); sk.bg(c.x, W, H); c.c.className = 'sk-bg'; bg = bgStore[key] = c.c; }
        root.appendChild(bg);
        cur = { id: g.id, root: root, bg: bg, fx: makeFx(root) };
        return cur;
    };
    /* 沒有特效層時的替身：什麼都不做（例如 Node 測試） */
    var NOFX = { W: 500, H: 772, play: function (m, f, o) { if (o && o.done) o.done(); return { stop: function () { } }; }, burst: function () { }, rain: function () { }, clear: function () { }, busy: function () { return false; } };
    S.fx = function () { return cur ? cur.fx : NOFX; };
    /* layer：root 的特效層。有主題的遊戲直接用原本那一層；沒有主題的遊戲第一次用到時才另外建一層（舞獅用），畫面大小變了就重建 */
    var plain = null;
    S.layer = function (root) {
        if (cur && cur.root === root && cur.fx.el.parentNode === root) return cur.fx;
        if (!root || !root.appendChild || !global.document) return NOFX;
        if (plain && (plain.root !== root || plain.fx.W !== root.clientWidth || plain.fx.H !== root.clientHeight)) { plain.fx.dispose(); plain = null; }
        if (!plain) plain = { root: root, fx: makeFx(root) };
        return plain.fx;
    };
    /* at：某個元素裡的一點 → 特效層座標；at(舞台) 是左上角，at(元素, 0.5, 0.5) 是正中央 */
    S.at = function (el, fx, fy) { return cur ? Reaction.kit.ptIn(cur.root, el, fx || 0, fy || 0) : { x: 0, y: 0 }; };
    /* sv：SVG 裡的座標換算成特效層的座標。傳回 {x,y,k}：特效層座標＝x + SVG座標 × k（SVG 用預設的「置中、等比例」顯示） */
    S.sv = function (el) {
        var vb = el.viewBox.baseVal, a = S.at(el, 0, 0), b = S.at(el, 1, 1), w = b.x - a.x, h = b.y - a.y, k = Math.min(w / vb.width, h / vb.height) || 1;
        return { x: a.x + (w - vb.width * k) / 2 - vb.x * k, y: a.y + (h - vb.height * k) / 2 - vb.y * k, k: k };
    };
    /* onSv：把畫筆換到某個 SVG 的座標系再畫（畫完自動還原） */
    S.onSv = function (x, el, fn) { var q = S.sv(el); x.save(); x.translate(q.x, q.y); x.scale(q.k, q.k); fn(x); x.restore(); };
    /* quiltTile：可以上下左右無縫接起來的拼布磚（給會捲動的背景用）。回傳 canvas；w、h 要是 s 的整數倍，h/s 要是偶數；k 解析度倍數 */
    S.quiltTile = function (w, h, s, cs, prints, seed, k, thread) {
        var q = S.canvas(w, h, k || 2), x = q.x, r = S.rnd(seed || 5), last = -1;
        for (var j = 0; j < h / s; j++) for (var i = 0; i < w / s; i++) {
            var ci = Math.floor(r() * cs.length); if (ci === last) ci = (ci + 1) % cs.length; last = ci;
            var pr = prints[Math.floor(r() * prints.length)], pc = S.sh(cs[ci], r() < 0.5 ? 0.4 : -0.16), g = s * (0.22 + r() * 0.12), a0 = i * s + (j % 2 ? s / 2 : 0), b = j * s;
            [a0, a0 - w].forEach(function (a) {
                if (a > w || a + s < 0) return;
                S.cloth(x, a, b, s, s, { c: cs[ci], print: pr, p: pc, g: g, seed: i * 31 + j * 7 + 1 });
                x.fillStyle = S.lg(x, a, b, a, b + s, [[0, 'rgba(255,255,255,0.2)'], [0.1, 'rgba(255,255,255,0)'], [0.9, 'rgba(50,25,0,0)'], [1, 'rgba(50,25,0,0.22)']]); x.fillRect(a, b, s, s);
                S.rr(x, a + 5, b + 5, s - 10, s - 10, 5); S.stitch(x, thread || 'rgba(255,252,240,0.8)', 1.6, [6, 5]);
            });
        }
        return q.c;
    };
    /* pathD：把畫在 canvas 上的路徑（只含 moveTo／lineTo／bezierCurveTo／quadraticCurveTo）轉成 SVG 的 d 字串 */
    S.pathD = function (fn) {
        var d = []; function add(c) { return function () { d.push(c + [].map.call(arguments, function (v) { return +v.toFixed(2); }).join(' ')); }; }
        fn({ beginPath: function () { }, moveTo: add('M'), lineTo: add('L'), bezierCurveTo: add('C'), quadraticCurveTo: add('Q'), closePath: function () { d.push('Z'); } }); return d.join('');
    };
    /* arrowPair：左右兩支會往外跳的箭頭（提醒玩家「這個東西可以左右拖」）；p 動畫進度 */
    S.arrowPair = function (x, cx, cy, gap, p, col) {
        var q = (p * 3) % 1; x.save(); x.globalAlpha = Math.min(1, Math.sin(p * Math.PI) * 3); x.lineCap = 'round'; x.lineJoin = 'round';
        [-1, 1].forEach(function (d) { for (var i = 0; i < 2; i++) { var a = cx + d * (gap + i * 17 + q * 10); [['rgba(40,20,10,0.45)', 10], [col || '#ffffff', 6]].forEach(function (c) { x.strokeStyle = c[0]; x.lineWidth = c[1]; x.beginPath(); x.moveTo(a, cy - 12); x.lineTo(a + d * 11, cy); x.lineTo(a, cy + 12); x.stroke(); }); } }); x.restore();
    };
    /* intro：開場示範動畫：每次進遊戲只播一次（key 不同就各播一次）；fn(fx) 裡面自己呼叫 fx.play；延遲 wait 毫秒 */
    var seen = {};
    S.intro = function (my, key, wait, fn) {
        if (S.REDUCED || seen[key]) return false;
        seen[key] = true;
        my.after(wait || 0, function () { fn(S.fx()); });
        return true;
    };
    S.resetIntro = function () { seen = {}; };       // 測試用：讓開場示範可以再播一次

    /* ───────────── 動作的節奏 ───────────── */
    S.clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
    /* seg：把整段進度 p 切出「從 a 到 b」這一小段的 0～1 */
    S.seg = function (p, a, b) { return S.clamp((p - a) / (b - a), 0, 1); };
    S.io = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };   // 慢→快→慢
    S.out = function (t) { return 1 - Math.pow(1 - t, 3); };                                       // 快→慢
    S.back = function (t) { var c = 1.7, u = t - 1; return 1 + (c + 1) * u * u * u + c * u * u; };   // 衝過頭再回來（有彈性）
    S.lerp = function (a, b, t) { return a + (b - a) * t; };
    /* flash：一道反光掃過長條（刀片、玻璃）；l,t,w,h 是範圍，p 0→1 */
    S.sweep = function (x, l, t, w, h, p, a) { x.save(); x.beginPath(); x.rect(l, t, w, h); x.clip(); var c = l - 40 + (w + 80) * p; x.fillStyle = S.lg(x, c - 26, 0, c + 26, 0, [[0, 'rgba(255,255,255,0)'], [0.5, 'rgba(255,255,255,' + (a || 0.9) + ')'], [1, 'rgba(255,255,255,0)']]); x.transform(1, 0, -0.4, 1, 0.4 * (t + h / 2), 0); x.fillRect(c - 26, t, 52, h); x.restore(); };

    global.Skin = S;
})(typeof window !== 'undefined' ? window : this);
