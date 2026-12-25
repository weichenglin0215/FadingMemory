/* ═══════════════════════════════════════════════════════════════════
   skin_cast.js — 主題外觀的「演員表」：動物與人物（V1.73；掛在 Skin.cast 底下，要排在 js/skin.js 之後）
   ───────────────────────────────────────────────────────────────────
   每一個演員都是 function (ctx, x, y, s, o)：
     x, y   站的位置（除非註明，都是「腳底正中間」；標「頭」的是頭的正中心）
     s      放大倍數（1 倍大約 100 像素高）
     o.mood 表情：'idle' 平常、'happy' 開心、'cry' 哭、'wow' 驚訝、'sleep' 睡覺
     o.t    時間（毫秒），用來讓耳朵、尾巴、眼淚動起來；不給就是靜止的
   只有畫圖，沒有任何遊戲邏輯。
   ═══════════════════════════════════════════════════════════════════ */
(function (global) {
    'use strict';
    var S = global.Skin;
    if (!S) return;
    var C = {};
    function sin(o, spd, ph) { return Math.sin(((o && o.t) || 0) / 1000 * spd + (ph || 0)); }

    /* begin：搬到位置、放大；所有演員共用 */
    function on(x, px, py, s, fn) { x.save(); x.translate(px, py); x.scale(s, s); x.lineCap = 'round'; x.lineJoin = 'round'; fn(); x.restore(); }
    /* ball：身體的一塊（橢圓）。純色模式會描邊；inset＝畫在身體裡面的（肚子、嘴套），不描邊 */
    function ball(x, cx, cy, a, b, c, rot, inset) { S.ell(x, cx, cy, a, b, rot); if (S.FLAT) { x.fillStyle = S.tone(c); x.fill(); if (!inset) S.edge(x, 2.4); return; } x.fillStyle = S.rg(x, cx, cy, Math.max(a, b) * 1.15, [[0, S.sh(c, 0.16)], [0.6, c], [1, S.sh(c, -0.16)]], -a * 0.25, -b * 0.35); x.fill(); }

    /* face：眼睛＋嘴巴＋腮紅。gap 兩眼距離的一半、r 眼睛大小、my 嘴巴高度 */
    function face(x, cx, cy, gap, r, o, f) {
        f = f || {}; var m = (o && o.mood) || 'idle', ink = f.ink || '#3a2a20', t = (o && o.t) || 0, my = f.my == null ? gap * 0.75 : f.my;
        var blink = m === 'idle' && t && (t % 2600) < 130;
        [-1, 1].forEach(function (d) {
            var ex = cx + d * gap;
            if (m === 'happy' || m === 'sleep' || blink) { x.strokeStyle = ink; x.lineWidth = r * 0.5; x.beginPath(); if (m === 'happy') x.arc(ex, cy + r * 0.35, r * 0.85, Math.PI * 1.12, Math.PI * 1.88); else x.arc(ex, cy - r * 0.3, r * 0.85, Math.PI * 0.12, Math.PI * 0.88); x.stroke(); }
            else {
                S.ell(x, ex, cy, r * (m === 'wow' ? 1.12 : 0.92), r * (m === 'wow' ? 1.25 : 1.08)); x.fillStyle = ink; x.fill();
                x.fillStyle = '#fff'; S.circ(x, ex - r * 0.3, cy - r * 0.38, r * 0.34); x.fill(); S.circ(x, ex + r * 0.3, cy + r * 0.36, r * 0.16); x.fill();
                if (m === 'cry') { S.line(x, [[ex - d * r * 1.1, cy - r * 1.5], [ex + d * r * 0.9, cy - r * 2.1 + r * 0.9]], ink, r * 0.34); }
            }
            if (m === 'cry') { var q = ((t / 700 + (d > 0 ? 0.5 : 0)) % 1); x.fillStyle = 'rgba(96,178,235,' + (1 - q * 0.7) + ')'; x.save(); x.translate(ex + d * r * 0.8, cy + r * 1.1 + q * r * 4.2); S.PART.drop(x, r * 0.75, 'rgba(96,178,235,' + (1 - q * 0.8) + ')'); x.restore(); }
            if (f.blush !== false) { S.ell(x, cx + d * gap * 1.5, cy + r * 1.7, r * 0.95, r * 0.6); x.fillStyle = f.blushC || 'rgba(244,120,120,0.42)'; x.fill(); }
        });
        x.strokeStyle = ink; x.lineWidth = r * 0.4; x.beginPath();
        if (f.mouth === false) return;
        var mw = f.mw || r * 1.1;
        if (m === 'happy') { x.moveTo(cx - mw, cy + my); x.quadraticCurveTo(cx, cy + my + mw * 1.9, cx + mw, cy + my); x.closePath(); x.fillStyle = '#b5383a'; x.fill(); x.stroke(); S.ell(x, cx, cy + my + mw * 0.72, mw * 0.45, mw * 0.24); x.fillStyle = '#f58b8b'; x.fill(); }
        else if (m === 'cry') { x.arc(cx, cy + my + mw * 1.05, mw * 0.8, Math.PI * 1.15, Math.PI * 1.85); x.stroke(); }
        else if (m === 'wow') { S.ell(x, cx, cy + my + mw * 0.4, mw * 0.5, mw * 0.68); x.fillStyle = '#8f2f2f'; x.fill(); }
        else if (f.cat) { x.moveTo(cx - mw, cy + my); x.quadraticCurveTo(cx - mw * 0.5, cy + my + mw * 0.8, cx, cy + my); x.quadraticCurveTo(cx + mw * 0.5, cy + my + mw * 0.8, cx + mw, cy + my); x.stroke(); }
        else { x.arc(cx, cy + my - mw * 0.3, mw * 0.75, Math.PI * 0.15, Math.PI * 0.85); x.stroke(); }
    }
    C.face = face;

    /* 兔子（上半身，從帽子裡探出來；y＝帽口的高度，兔子從那裡往上長）。o.up 0～1 探出多少 */
    C.bunny = function (x, px, py, s, o) {
        o = o || {}; on(x, px, py, s, function () {
            var c = o.c || '#fffaf5', cry = o.mood === 'cry', w = sin(o, 5) * (o.mood === 'happy' ? 0.16 : 0.05);
            [-1, 1].forEach(function (d) { x.save(); x.translate(d * 13, -58); x.rotate(d * (cry ? 0.95 : 0.14) + w * d); ball(x, 0, -24, 8.5, 28, c); S.ell(x, 0, -22, 4.2, 20); x.fillStyle = '#f7b3bb'; x.fill(); x.restore(); });
            ball(x, 0, 2, 24, 26, c); ball(x, 0, -38, 30, 26, c);
            face(x, 0, -40, 12, 4.6, o, { my: 11, mw: 4.6 });
            S.ell(x, 0, -33, 3.6, 2.6); x.fillStyle = '#ee8a96'; x.fill();
            if (o.mood !== 'cry') { x.fillStyle = '#fff'; }
            var wave = o.mood === 'happy' ? sin(o, 14) * 0.5 : 0;
            [-1, 1].forEach(function (d) { x.save(); x.translate(d * 20, -8); x.rotate(d * (o.mood === 'happy' && d > 0 ? -2.2 + wave : cry ? 2.6 : -0.3)); ball(x, 0, 9, 7, 11, c); x.restore(); });
        });
    };

    /* 熊貓的頭（x,y＝頭的中心） */
    C.panda = function (x, px, py, s, o) {
        o = o || {}; on(x, px, py, s, function () {
            var k = '#34302f'; ball(x, -29, -29, 14, 14, k); ball(x, 29, -29, 14, 14, k); S.circ(x, -29, -28, 6); x.fillStyle = '#6b5d5a'; x.fill(); S.circ(x, 29, -28, 6); x.fill();
            ball(x, 0, 0, 42, 37, '#fdfbf6');
            if (o.mood !== 'happy') { ball(x, -16, -2, 11, 13, k, 0.5); ball(x, 16, -2, 11, 13, k, -0.5); }
            else { ball(x, -16, -2, 11, 12, k, 0.5); ball(x, 16, -2, 11, 12, k, -0.5); }
            var m = o.mood || 'idle', blink = m === 'idle' && o.t && (o.t % 2600) < 130;
            [-1, 1].forEach(function (d) { if (m === 'happy' || blink) { x.strokeStyle = '#fff'; x.lineWidth = 2.6; x.beginPath(); x.arc(d * 15, 0, 5, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); } else { S.circ(x, d * 15, -2, 5); x.fillStyle = '#fff'; x.fill(); S.circ(x, d * 14, -1, 3); x.fillStyle = '#17120f'; x.fill(); S.circ(x, d * 14 - 1, -2.4, 1.1); x.fillStyle = '#fff'; x.fill(); } if (m === 'cry') { var q = ((o.t || 0) / 700 + (d > 0 ? 0.5 : 0)) % 1; x.save(); x.translate(d * 21, 10 + q * 22); S.PART.drop(x, 5, 'rgba(96,178,235,' + (1 - q * 0.8) + ')'); x.restore(); } S.ell(x, d * 27, 13, 6, 3.8); x.fillStyle = 'rgba(244,130,130,0.45)'; x.fill(); });
            S.ell(x, 0, 10, 5, 3.6); x.fillStyle = k; x.fill(); x.strokeStyle = k; x.lineWidth = 2; x.beginPath();
            if (m === 'happy') { x.moveTo(-7, 15); x.quadraticCurveTo(0, 28, 7, 15); x.closePath(); x.fillStyle = '#c2494b'; x.fill(); x.stroke(); }
            else if (m === 'cry') { x.arc(0, 23, 5, Math.PI * 1.15, Math.PI * 1.85); x.stroke(); }
            else { x.moveTo(-6, 16); x.quadraticCurveTo(-3, 20, 0, 15); x.quadraticCurveTo(3, 20, 6, 16); x.stroke(); }
        });
    };

    /* 松鼠（全身，側面朝右；o.face -1＝朝左；o.pose 'stand'／'climb'／'cheer'／'run'） */
    C.squirrel = function (x, px, py, s, o) {
        o = o || {}; on(x, px, py, [s * (o.face || 1), s], function () {
            var c = '#c8733a', b = '#f6dcb8', p = o.pose || 'stand', k = p === 'climb' || p === 'run' ? sin(o, 16) : 0, tw = sin(o, 4) * 0.08;
            /* 大尾巴 */
            x.save(); x.translate(-16, -14); x.rotate(tw - (p === 'climb' ? 0.5 : 0)); x.beginPath(); x.moveTo(4, 6); x.bezierCurveTo(-34, 14, -46, -30, -26, -56); x.bezierCurveTo(-14, -76, 12, -64, 4, -48); x.bezierCurveTo(-6, -44, -12, -30, 8, -8); x.closePath(); x.fillStyle = S.lg(x, -40, -60, 10, 0, [S.sh(c, 0.2), S.sh(c, -0.1)]); x.fill(); S.edge(x, 2.4); x.strokeStyle = S.al(S.sh(c, 0.5), 0.7); x.lineWidth = 3.4; x.beginPath(); x.moveTo(-12, -2); x.bezierCurveTo(-32, -8, -32, -34, -17, -52); x.stroke(); x.restore();
            ball(x, -7, -3 + k * 2, 8, 5, S.sh(c, -0.15)); ball(x, 8, -3 - k * 2, 8, 5, S.sh(c, -0.15));
            ball(x, 0, -22, 17, 21, c); ball(x, 4, -20, 10.5, 15, b, 0, 1);
            ball(x, 7, -52, 18, 16, c); x.fillStyle = S.sh(c, -0.1);[-1, 1].forEach(function (d) { x.beginPath(); x.moveTo(7 + d * 9 - 5, -62); x.lineTo(7 + d * 11, -78); x.lineTo(7 + d * 9 + 5, -61); x.closePath(); x.fillStyle = S.FLAT ? c : S.sh(c, d > 0 ? 0 : -0.16); x.fill(); S.edge(x, 2.4); });
            ball(x, 13, -47, 11, 9, b, 0, 1); face(x, 11, -54, 7, 3.4, o, { my: 9, mw: 3.4 }); S.ell(x, 14, -49, 2.6, 2); x.fillStyle = '#40231a'; x.fill();
            var a = p === 'cheer' ? -2.5 + sin(o, 12) * 0.25 : p === 'climb' ? -1.5 + k * 0.6 : 0.5;
            [[-8, 1], [12, -1]].forEach(function (q, i) { x.save(); x.translate(q[0], -32); x.rotate((i ? 1 : -1) * (p === 'cheer' ? a + Math.PI : 0) + (p === 'cheer' ? 0 : -a * (i ? 1 : 0.8))); ball(x, 0, 8, 5, 10.5, S.sh(c, -0.06)); x.restore(); });
            if (o.nut) C.acorn(x, 14, -24, 0.34);
        });
    };
    /* 橡實（x,y＝中心） */
    C.acorn = function (x, px, py, s, rot) { on(x, px, py, s, function () { x.rotate(rot || 0); x.beginPath(); x.moveTo(-20, -8); x.bezierCurveTo(-22, 20, -8, 34, 0, 42); x.bezierCurveTo(8, 34, 22, 20, 20, -8); x.closePath(); x.fillStyle = S.lg(x, -20, 0, 20, 0, ['#f0b050', '#e8973a', '#a85f18']); x.fill(); S.edge(x, 3.4); S.shine(x, -9, 6, 3.4, 9, 0.15, 0.55); x.beginPath(); x.moveTo(-25, -6); x.bezierCurveTo(-24, -30, 24, -30, 25, -6); x.quadraticCurveTo(0, 2, -25, -6); x.closePath(); x.fillStyle = S.lg(x, 0, -28, 0, 0, ['#9a6a3c', '#8a5a30']); x.fill(); S.edge(x, 3.4); x.save(); x.clip(); x.strokeStyle = 'rgba(50,28,10,0.45)'; x.lineWidth = 1.4; for (var i = -40; i < 50; i += S.FLAT ? 14 : 8) { x.beginPath(); x.moveTo(i, -32); x.lineTo(i + 24, 4); x.moveTo(i, 4); x.lineTo(i + 24, -32); x.stroke(); } x.restore(); S.line(x, [[0, -23], [3, -34]], '#6c4522', 5); }); };

    /* 貓（正面坐姿；o.c 毛色）與「從後面／上面看的走路貓」catBack（x,y＝身體中心，頭朝上；o.dir 走路方向角度） */
    C.cat = function (x, px, py, s, o) {
        o = o || {}; on(x, px, py, s, function () {
            var c = o.c || '#f0a04b', b = o.b || '#fff3df';
            x.save(); x.translate(18, -8); x.rotate(sin(o, 3) * 0.18); x.beginPath(); x.moveTo(0, 4); x.bezierCurveTo(30, 6, 34, -20, 24, -34); if (S.FLAT) { x.strokeStyle = S.INK; x.lineWidth = 13; x.stroke(); } x.strokeStyle = S.FLAT ? c : S.sh(c, -0.08); x.lineWidth = 9; x.stroke(); x.restore();
            ball(x, 0, -22, 22, 24, c); ball(x, 0, -18, 12, 17, b, 0, 1); ball(x, -10, -3, 8, 5, b); ball(x, 10, -3, 8, 5, b);
            [-1, 1].forEach(function (d) { x.beginPath(); x.moveTo(d * 8, -76); x.lineTo(d * 27, -88); x.lineTo(d * 27, -62); x.closePath(); x.fillStyle = c; x.fill(); S.edge(x, 2.4); x.beginPath(); x.moveTo(d * 14, -75); x.lineTo(d * 24, -82); x.lineTo(d * 24, -67); x.closePath(); x.fillStyle = '#f7b3a8'; x.fill(); });
            ball(x, 0, -58, 29, 24, c); x.strokeStyle = S.sh(c, -0.28); x.lineWidth = 3;[-7, 0, 7].forEach(function (q) { x.beginPath(); x.moveTo(q, -80 + Math.abs(q) * 0.3); x.lineTo(q * 0.8, -71); x.stroke(); });
            ball(x, 0, -50, 13, 9, b, 0, 1); face(x, 0, -60, 12, 4.4, o, { my: 11, mw: 4.4, cat: true }); S.ell(x, 0, -53, 3, 2.2); x.fillStyle = '#d96b62'; x.fill();
            x.strokeStyle = 'rgba(80,50,30,0.55)'; x.lineWidth = 1.2;[-1, 1].forEach(function (d) { [-3, 2].forEach(function (q) { x.beginPath(); x.moveTo(d * 18, -52 + q); x.lineTo(d * 36, -54 + q * 2); x.stroke(); }); });
        });
    };
    C.catBack = function (x, px, py, s, o) {
        o = o || {}; on(x, px, py, s, function () {
            var c = o.c || '#f0a04b', b = o.b || '#fff3df', k = sin(o, 13); x.rotate(o.dir || 0);
            x.beginPath(); x.moveTo(0, 20); x.quadraticCurveTo(sin(o, 6) * 16, 34, sin(o, 6, 1) * 12, 50); if (S.FLAT) { x.strokeStyle = S.INK; x.lineWidth = 11; x.stroke(); } x.strokeStyle = S.FLAT ? c : S.sh(c, -0.12); x.lineWidth = 7; x.stroke();
            [[-11, -8, k], [11, -8, -k], [-11, 16, -k], [11, 16, k]].forEach(function (q) { ball(x, q[0], q[1] - q[2] * 5, 5, 7, b); });
            ball(x, 0, 5, 14, 21, c); x.strokeStyle = S.sh(c, -0.28); x.lineWidth = 3;[0, 8, 16].forEach(function (q) { x.beginPath(); x.moveTo(-9, q); x.quadraticCurveTo(0, q + 4, 9, q); x.stroke(); });
            [-1, 1].forEach(function (d) { x.beginPath(); x.moveTo(d * 4, -30); x.lineTo(d * 15, -38); x.lineTo(d * 15, -22); x.closePath(); x.fillStyle = S.FLAT ? c : S.sh(c, -0.05); x.fill(); S.edge(x, 2.4); });
            ball(x, 0, -20, 16, 14, c);[-5, 0, 5].forEach(function (q) { x.beginPath(); x.moveTo(q, -32 + Math.abs(q) * 0.3); x.lineTo(q * 0.8, -24); x.stroke(); });
        });
    };
    /* 貓掌（從下面伸上來；x,y＝掌心） */
    C.paw = function (x, px, py, s, o) { o = o || {}; var c = o.c || '#f0a04b'; on(x, px, py, s, function () { x.rotate(o.rot || 0); x.beginPath(); x.moveTo(-15, 4); x.bezierCurveTo(-17, 60, -24, 120, -26, 210); x.lineTo(26, 210); x.bezierCurveTo(24, 120, 17, 60, 15, 4); x.closePath(); x.fillStyle = S.lg(x, -26, 0, 26, 0, [S.sh(c, 0.12), c, S.sh(c, -0.16)]); x.fill(); S.edge(x, 3); x.save(); x.clip(); x.strokeStyle = S.sh(c, -0.25); x.lineWidth = 8;[50, 84, 118, 152].forEach(function (q) { x.beginPath(); x.moveTo(-30, q); x.quadraticCurveTo(0, q + 12, 30, q); x.stroke(); }); x.restore(); ball(x, 0, 0, 21, 19, '#fff3df');[[-13, -14], [-4.5, -19], [4.5, -19], [13, -14]].forEach(function (q) { ball(x, q[0], q[1], 6.4, 7.6, '#fff3df'); S.ell(x, q[0], q[1] - 1, 3.4, 4.3); x.fillStyle = '#f29a9a'; x.fill(); }); S.ell(x, 0, 2, 9.5, 7.6); x.fillStyle = '#f29a9a'; x.fill(); if (!S.FLAT) { S.ell(x, -3, -0.5, 3, 1.8); x.fillStyle = 'rgba(255,255,255,0.55)'; x.fill(); } }); };

    /* 太空人（x,y＝身體中心） */
    C.astro = function (x, px, py, s, o) {
        o = o || {}; on(x, px, py, s, function () {
            x.rotate(o.rot || 0); var w = '#f4f6fa', k = sin(o, 3) * 0.12;
            S.rr(x, -20, -14, 40, 38, 9); x.fillStyle = S.lg(x, -20, 0, 20, 0, ['#b8c0cc', '#9aa4b4']); x.fill(); S.edge(x, 2.4);
            [-1, 1].forEach(function (d) { x.save(); x.translate(d * 9, 24); x.rotate(-d * (0.22 + k)); ball(x, 0, 12, 8, 15, w); ball(x, 0, 25, 9, 6, '#d5dbe5'); x.restore(); x.save(); x.translate(d * 15, -4); x.rotate(-d * (d > 0 && o.wave ? 2.4 + sin(o, 10) * 0.3 : 0.7 + k)); ball(x, 0, 13, 7, 15, w); ball(x, 0, 26, 7, 6.5, '#ef8a3a'); x.restore(); });
            ball(x, 0, 6, 17, 22, w); S.rr(x, -9, 2, 18, 11, 3); x.fillStyle = '#3f6fb5'; x.fill();[['#e8483f', -5], ['#f7cf3e', 0], ['#4fae62', 5]].forEach(function (q) { S.circ(x, q[1], 7.5, 1.8); x.fillStyle = q[0]; x.fill(); });
            ball(x, 0, -26, 25, 24, w); S.ell(x, 1, -25, 18.5, 16); x.fillStyle = S.lg(x, -16, -40, 18, -8, ['#7fb4ec', '#2b4a94']); x.fill(); S.edge(x, 2.4); x.save(); S.ell(x, 1, -25, 18.5, 16); x.clip(); face(x, 1, -23, 7, 2.8, o, { ink: '#ffffff', my: 6, mw: 3, blushC: 'rgba(255,150,170,0.6)' }); x.restore(); S.shine(x, -8, -33, 6, 2.6, -0.5, 0.75); S.ell(x, 1, -25, 18.5, 16); if (!S.FLAT) { x.strokeStyle = '#c3cbd8'; x.lineWidth = 2.4; x.stroke(); }
        });
    };

    /* 企鵝（全身，腳底中間） */
    C.penguin = function (x, px, py, s, o) {
        o = o || {}; on(x, px, py, s, function () {
            var k = '#2f3b52', hop = o.mood === 'happy' ? sin(o, 12) : 0;
            [-1, 1].forEach(function (d) { ball(x, d * 10, -3, 9, 4.5, '#f39a2d'); x.save(); x.translate(d * 22, -44); x.rotate(-d * (o.mood === 'happy' ? 2 + hop * 0.4 : 0.25)); ball(x, 0, 14, 6, 17, k); x.restore(); });
            ball(x, 0, -34, 25, 34, k); ball(x, 0, -28, 17, 26, '#fbfdff', 0, 1); ball(x, -8, -53, 10, 11, '#fbfdff', 0, 1); ball(x, 8, -53, 10, 11, '#fbfdff', 0, 1);
            face(x, 0, -54, 8, 3.6, o, { mouth: false }); x.beginPath(); x.moveTo(-5.5, -48); x.lineTo(5.5, -48); x.lineTo(0, -41 + (o.mood === 'happy' ? 2 : 0)); x.closePath(); x.fillStyle = '#f39a2d'; x.fill();
            if (o.scarf) { S.rr(x, -20, -40, 40, 8, 4); x.fillStyle = '#d8433b'; x.fill(); S.rr(x, 7, -36, 9, 17, 3); x.fill(); }
        });
    };

    /* 小雞（腳底中間；o.swim 坐在水上不畫腳） */
    C.chick = function (x, px, py, s, o) { o = o || {}; on(x, px, py, s, function () { if (!o.swim) [-1, 1].forEach(function (d) { S.line(x, [[d * 8, -10], [d * 8, 0], [d * 13, 0]], '#ef8f2c', 3); }); ball(x, 0, -28, 25, 23, '#ffd84d');[-1, 1].forEach(function (d) { x.save(); x.translate(d * 21, -32); x.rotate(-d * (0.5 + (o.mood === 'happy' ? Math.abs(sin(o, 14)) * 1.4 : 0))); ball(x, 0, 8, 7, 12, '#f5c22e'); x.restore(); }); ball(x, 0, -52, 21, 19, '#ffe06a'); face(x, 0, -54, 9, 3.6, o, { mouth: false }); x.beginPath(); x.moveTo(-5, -50); x.quadraticCurveTo(0, -54, 5, -50); x.quadraticCurveTo(0, -43, -5, -50); x.closePath(); x.fillStyle = '#f08a2a'; x.fill(); S.line(x, [[-2, -71], [-5, -78]], '#f0b92a', 3); S.line(x, [[2, -71], [4, -79]], '#f0b92a', 3); }); };

    /* 阿嬤（上半身；x,y＝胸口的下緣中間）；o.wave 揮手 */
    C.grandma = function (x, px, py, s, o) { o = o || {}; on(x, px, py, s, function () { var h = '#d9dbe2', sk = '#f6cfa8'; x.beginPath(); x.moveTo(-40, 0); x.bezierCurveTo(-40, -30, -22, -36, 0, -36); x.bezierCurveTo(22, -36, 40, -30, 40, 0); x.closePath(); x.fillStyle = S.lg(x, 0, -36, 0, 0, ['#a872b8', '#a872b8']); x.fill(); S.edge(x, 2.4); [[-24, -14], [-8, -8], [10, -12], [25, -10], [-16, -26], [17, -26]].forEach(function (q) { S.flower(x, q[0], q[1], 4.6, '#ffd9ec', 5, '#ffcf4a'); }); ball(x, 0, -92, 15, 13, h); ball(x, 0, -62, 33, 30, h); ball(x, 0, -56, 26, 26, sk); [-1, 0, 1].forEach(function (d) { ball(x, d * 15, -78 + Math.abs(d) * 4, 12, 9, h); }); face(x, 0, -56, 11, 3.6, o, { my: 11, mw: 5 }); x.strokeStyle = '#7a5230'; x.lineWidth = 2.2; [-1, 1].forEach(function (d) { S.circ(x, d * 11, -56, 8.6); x.stroke(); }); x.beginPath(); x.moveTo(-2.6, -57); x.lineTo(2.6, -57); x.stroke(); if (o.wave) { x.save(); x.translate(38, -20); x.rotate(-2.5 + sin(o, 13) * 0.35); ball(x, 0, 12, 7, 15, '#a872b8'); ball(x, 0, 28, 7.5, 7.5, sk); x.restore(); } }); };

    /* 小熊（腳底中間；用在踩石頭過河） */
    C.bear = function (x, px, py, s, o) { o = o || {}; on(x, px, py, s, function () { var c = o.c || '#a86d3f', b = '#f0d3a6', k = o.walk ? sin(o, 14) : 0; ball(x, -10, -4 + k * 3, 9, 6, S.sh(c, -0.12)); ball(x, 10, -4 - k * 3, 9, 6, S.sh(c, -0.12)); ball(x, 0, -24, 21, 21, c); ball(x, 0, -21, 13, 14, b, 0, 1);[-1, 1].forEach(function (d) { x.save(); x.translate(d * 18, -34); x.rotate(-d * (o.mood === 'happy' ? 2.4 + sin(o, 12) * 0.25 : 0.4 + k * d * 0.3)); ball(x, 0, 8, 6, 11, c); x.restore(); ball(x, d * 19, -72, 9, 9, c); S.circ(x, d * 19, -71, 4.6); x.fillStyle = b; x.fill(); }); ball(x, 0, -56, 27, 23, c); ball(x, 0, -48, 12, 9.5, b, 0, 1); face(x, 0, -58, 11, 4, o, { my: 13, mw: 3.8 }); S.ell(x, 0, -51, 4, 3); x.fillStyle = '#3a2418'; x.fill(); }); };

    /* 小雪人（會跳著走；腳底中間） */
    C.snowkid = function (x, px, py, s, o) { o = o || {}; on(x, px, py, s, function () { ball(x, 0, -20, 24, 21, '#f8fbff'); ball(x, 0, -52, 19, 18, '#fbfdff'); S.rr(x, -17, -40, 34, 8, 4); x.fillStyle = '#e0503f'; x.fill(); S.rr(x, 6, -36, 8, 16, 3); x.fill(); face(x, 0, -55, 8, 3, o, { my: 8, mw: 3.4 }); x.beginPath(); x.moveTo(-2, -51); x.lineTo(13, -48); x.lineTo(-2, -46); x.closePath(); x.fillStyle = '#f2872f'; x.fill();[-27, -17].forEach(function (q) { S.circ(x, 0, q, 2.4); x.fillStyle = '#4a4f63'; x.fill(); }); S.rr(x, -15, -72, 30, 5, 2); x.fillStyle = '#39455f'; x.fill(); S.rr(x, -10, -87, 20, 17, 2); x.fill(); x.fillStyle = '#e0503f'; x.fillRect(-10, -76, 20, 4); }); };

    /* 金魚（頭朝右，x,y＝身體中心）；o.c 顏色、o.kind 0 一般／1 黑出目金／2 紅白花／3 白、o.t 擺尾巴 */
    C.goldfish = function (x, px, py, s, o) {
        o = o || {}; on(x, px, py, s, function () {
            x.rotate(o.rot || 0); if (o.flip) x.scale(1, -1); var c = o.c || '#f0552e', w = sin(o, o.spd || 7, o.ph || 0) * 0.22, fin = S.mix(c, '#ffffff', 0.35);
            x.save(); x.translate(-16, 0); x.rotate(w); x.beginPath(); x.moveTo(3, -3); x.bezierCurveTo(-14, -14, -24, -24, -34, -19); x.bezierCurveTo(-27, -10, -26, -5, -22, 0); x.bezierCurveTo(-26, 5, -27, 10, -34, 19); x.bezierCurveTo(-24, 24, -14, 14, 3, 3); x.closePath(); x.fillStyle = S.lg(x, 0, 0, -34, 0, [c, S.FLAT ? fin : S.al(fin, 0.85)]); x.fill(); S.edge(x, 2.4); x.strokeStyle = S.al(S.sh(c, -0.3), 0.4); x.lineWidth = 1; x.beginPath(); x.moveTo(-2, -2); x.lineTo(-27, -16); x.moveTo(-2, 2); x.lineTo(-27, 16); x.moveTo(-3, 0); x.lineTo(-20, 0); x.stroke(); x.restore();
            x.beginPath(); x.moveTo(-8, -10); x.quadraticCurveTo(-2, -24, 11, -20); x.quadraticCurveTo(8, -14, 9, -9); x.closePath(); x.fillStyle = S.al(fin, 0.95); x.fill(); S.edge(x, 2.4);
            ball(x, 1, 0, 21, 13.5, c);
            if (o.kind === 2) { x.save(); S.ell(x, 1, 0, 21, 13.5); x.clip(); x.fillStyle = '#e8432a'; S.ell(x, -8, -7, 9, 7, 0.3); x.fill(); S.ell(x, 9, -9, 7, 6); x.fill(); S.ell(x, 1, 9, 7, 5); x.fill(); x.restore(); }
            x.strokeStyle = S.al(S.sh(c, 0.5), 0.45); x.lineWidth = 1; if (!S.FLAT) for (var i = 0; i < 6; i++) { x.beginPath(); x.arc(-10 + (i % 3) * 6, i < 3 ? -4 : 3, 3.4, -1, 1); x.stroke(); }
            x.save(); x.translate(3, 6); x.rotate(0.6 + w * 1.4); S.ell(x, -5, 3, 7, 3.6, -0.3); x.fillStyle = S.al(fin, 0.95); x.fill(); x.restore();
            var er = o.kind === 1 ? 5.4 : 4; S.circ(x, 13, -3.5, er); x.fillStyle = '#fff'; x.fill(); S.circ(x, 14, -3.5, er * 0.62); x.fillStyle = '#1d1a1a'; x.fill(); S.circ(x, 13.2, -4.8, er * 0.24); x.fillStyle = '#fff'; x.fill();
            x.beginPath(); x.arc(20, 2.5, 2.4, Math.PI * 0.7, Math.PI * 1.35); x.strokeStyle = S.sh(c, -0.45); x.lineWidth = 1.4; x.stroke();
        });
    };

    /* 變色龍（側面，頭朝右；x,y＝身體中心，全長約 200、高約 110）。
       身體用一整片平塗的顏色 o.c（不加漸層、不加花紋）——這是「記色調色」要玩家比較的顏色，加上陰影會影響判斷；
       只有眼睛、腳、背刺的描邊用別的顏色。o.mood 表情；o.noDeco 不畫臉（只要剪影） */
    C.chameleonPath = function (x) {
        x.beginPath(); x.moveTo(96, -8);
        x.bezierCurveTo(98, -30, 78, -50, 52, -50); x.bezierCurveTo(46, -62, 34, -66, 24, -58);           // 額頭→頭冠
        x.bezierCurveTo(0, -66, -34, -62, -56, -38); x.bezierCurveTo(-78, -22, -98, -6, -98, 18);          // 背→尾巴根
        x.bezierCurveTo(-98, 46, -58, 50, -56, 24); x.bezierCurveTo(-55, 8, -76, 6, -76, 20);              // 捲尾巴（外圈→內圈）
        x.bezierCurveTo(-75, 28, -68, 28, -67, 22); x.bezierCurveTo(-64, 34, -86, 36, -86, 18);
        x.bezierCurveTo(-86, 2, -66, -4, -50, 0); x.bezierCurveTo(-40, 26, -6, 34, 26, 26);                // 尾巴內側→肚子
        x.bezierCurveTo(44, 22, 52, 14, 60, 12); x.bezierCurveTo(78, 14, 94, 6, 96, -8); x.closePath();
    };
    C.chameleonLegs = function (x, c) { x.strokeStyle = c; x.lineWidth = 12; x.lineCap = 'round'; x.lineJoin = 'round';[[-26, 18, -34, 34, -26, 48], [30, 20, 38, 34, 30, 48]].forEach(function (q) { x.beginPath(); x.moveTo(q[0], q[1]); x.lineTo(q[2], q[3]); x.lineTo(q[4], q[5]); x.stroke(); }); };
    C.chameleonFace = function (x, o, rim) {
        o = o || {}; var m = o.mood || 'idle', k = '#2b2118', lx = sin(o, 1.7) * 3, ly = sin(o, 1.1, 1) * 2;
        S.circ(x, 58, -26, 15); x.fillStyle = rim; x.fill(); x.strokeStyle = 'rgba(0,0,0,0.28)'; x.lineWidth = 1.6; x.stroke(); S.circ(x, 58, -26, 9.5); x.fillStyle = '#fff'; x.fill();
        if (m === 'happy') { x.strokeStyle = k; x.lineWidth = 3.4; x.beginPath(); x.arc(58, -23, 5.6, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); }
        else { S.circ(x, 58 + lx, -26 + ly, m === 'wow' ? 3.6 : 5.4); x.fillStyle = k; x.fill(); S.circ(x, 56.4 + lx, -28 + ly, 1.8); x.fillStyle = '#fff'; x.fill(); }
        if (m === 'cry') { var q = ((o.t || 0) / 700) % 1; x.save(); x.translate(56, -10 + q * 30); S.PART.drop(x, 6, 'rgba(96,178,235,' + (1 - q * 0.7) + ')'); x.restore(); }
        x.strokeStyle = 'rgba(30,20,10,0.75)'; x.lineWidth = 2.8; x.beginPath();
        if (m === 'happy') { x.moveTo(60, -4); x.quadraticCurveTo(80, 8, 92, -12); } else if (m === 'cry') { x.moveTo(64, 2); x.quadraticCurveTo(78, -9, 92, -2); } else { x.moveTo(62, -3); x.quadraticCurveTo(80, 1, 94, -8); } x.stroke();
        S.circ(x, 91, -16, 1.5); x.fillStyle = 'rgba(30,20,10,0.6)'; x.fill();
        if (m === 'happy') { S.ell(x, 72, -6, 6, 4); x.fillStyle = 'rgba(255,120,130,0.45)'; x.fill(); }
    };

    /* ═══ 晾衣場（「落單的襪子」「雙胞胎襪子」兩款共用的主題）═══ */
    /* laundryBg：背景，全部是配角——淡天空、兩朵雲、草地、小花、右下角的洗衣籃 */
    S.laundryBg = function (x, W, H) {
        /* 背景全部是配角：淡天空、兩朵雲、草地、小花、右下角的洗衣籃 */
        var r = S.rnd(2), i; x.fillStyle = '#dff1fa'; x.fillRect(0, 0, W, H);
        S.side(function () {
            S.cloud(x, 90, 470, 0.7, 1); S.cloud(x, 400, 270, 0.6, 1);
            S.hill(x, W, H, H - 172, 20, 1.3, 1, ['#b5dc8c', '#b5dc8c']); S.hill(x, W, H, H - 118, 12, 1.8, 3, ['#98cf70', '#98cf70']);
            for (i = 0; i < 9; i++) S.flower(x, 14 + i * 34 + r() * 12, H - 84 + r() * 66, 9, ['#ffffff', '#ffd95a', '#ff9fb5'][i % 3], 5, '#f2a93b');
            [['#ff9fb5', 372, 14], ['#8fd0f0', 410, 22], ['#ffe08a', 440, 12]].forEach(function (c) { S.ell(x, c[1], H - 92, 30, c[2]); S.box(x, c[0], 4); });
            S.poly(x, [[336, H - 92], [476, H - 92], [462, H - 28], [350, H - 28]]); S.box(x, '#d9a05a', 5); [-72, -52].forEach(function (y) { S.line(x, [[342, H + y], [470, H + y]], S.INK, 2); }); S.rr(x, 330, H - 100, 152, 14, 7); S.box(x, '#d9a05a', 5);
        });
    };
    /* laundryRope：晾衣繩與木夾子（疊在方巾上面；左右兩根木柱）。
       x0, y0＝左上角第一塊方巾的位置；cw, ch＝方巾寬、高；gap＝間距；cols, rows＝幾欄幾列；k＝夾子與繩子的大小（方巾小的時候要縮小） */
    S.laundryRope = function (x0, y0, cw, ch, gap, cols, rows, k) {
        return function (x, w, h) {
            S.side(function () {
                [7, w - 7].forEach(function (px) { S.rr(x, px - 6, 2, 12, h - 6, 5); S.box(x, '#c98d52', 5); });
                for (var r = 0; r < rows; r++) {
                    var y = y0 + r * (ch + gap) + 4;
                    [[S.INK, 5], ['#fff4d8', 2]].forEach(function (q) { x.beginPath(); x.moveTo(12, y - 8); x.quadraticCurveTo(w / 2, y + 9, w - 12, y - 8); x.strokeStyle = q[0]; x.lineWidth = q[1]; x.stroke(); });
                    for (var c = 0; c < cols; c++) [20 * k, cw - 20 * k].forEach(function (d) { S.peg(x, x0 + c * (cw + gap) + d, y + 2, 0.7 * k, ['#e8a34c', '#5fb0dd', '#ef7d7d'][(r + c) % 3]); });
                }
            });
        };
    };

    global.Skin.cast = C;
})(typeof window !== 'undefined' ? window : this);
