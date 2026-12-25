/* ═══════════════════════════════════════════════════════════════════
   mascot.js — 吉祥物「舞獅」（掛在 window.Mascot；要排在 js/skin.js 之後）
   ───────────────────────────────────────────────────────────────────
   過關、失敗的時候，由舞獅跳出來陪玩家高興或難過；所有遊戲共用這一隻，不再各自請兔子、小熊。
   圖：img/mascot/lion.png（九種表情 3×3，由 test/reaction/make_mascot.py 從「記憶模糊表情九宮格.png」產生）

   最常用的一行（fx 是主題的特效層 Skin.fx()）：
     Mascot.show(fx, { x: 90, h: 180, moods: ['yeah'] })                     跳出來比 YA
     Mascot.show(fx, { x: 250, h: 320, moods: ['shock', ['dizzy', 600]] })   先嚇一跳，0.6 秒後換成昏倒
     x 站在哪裡（身體中間）、y 腳底的高度（不給＝畫面底部往上 6px）、h 身高（px）、ms 出場多久（不給＝2600 毫秒）
   只有畫面，沒有任何遊戲邏輯；圖還沒下載好就不畫，不會讓遊戲停住。
   ═══════════════════════════════════════════════════════════════════ */
(function (global) {
    'use strict';

    var SRC = 'img/mascot/lion.png';
    var CW = 272, CH = 352;                             /* 圖集裡每一格的寬、高（跟 make_mascot.py 一致） */

    /* 九種表情在圖集裡的第幾格（由左到右、由上到下），以及什麼時候用 */
    var MOODS = {
        hello: 0,       /* 張開雙手大笑：歡迎、一般過關 */
        star: 1,        /* 星星眼：表現超好、破紀錄 */
        yeah: 2,        /* 瞇眼比 YA：漂亮過關 */
        think: 3,       /* 歪頭問號：等結果揭曉、太保守 */
        cry: 4,         /* 大哭：沒過關 */
        angry: 5,       /* 冒火：給「壞蛋」或氣勢用；不要用在玩家失敗，玩家會覺得被罵 */
        shock: 6,       /* 驚嘆號：突然爆掉、只差一點點 */
        dizzy: 7,       /* 昏倒吐舌：時間到、被炸暈 */
        wink: 8         /* 眨眼吐舌：普通過關、安慰 */
    };
    var IN_MS = 320;                                    /* 從畫面下緣跳上來花的時間 */
    var OUT_MS = 220;                                   /* 最後縮回去花的時間 */

    var img = null, ready = false;
    var M = { MOODS: MOODS, CW: CW, CH: CH, SRC: SRC };

    /* load：先把圖下載好（重複呼叫沒關係）；主題掛上去的時候就會先叫一次，等到過關才不會來不及 */
    M.load = function () {
        if (img || !global.Image) return;
        img = new global.Image();
        img.onload = function () { ready = true; };
        img.onerror = function () { img = null; };      /* 下載失敗：清掉，下次再試 */
        img.src = SRC + (global.FM_VERSION ? '?v=' + encodeURIComponent(global.FM_VERSION.version) : '')     /* 帶上版本號：圖換了，玩家才不會看到舊的 */;
    };
    M.ready = function () { return ready; };

    /* draw：畫一隻舞獅。px, py＝腳底正中間、h＝身高；o.rot 歪幾度（弧度，以腳底為軸）、o.sx／o.sy 左右／上下拉伸、o.flip 左右翻面 */
    M.draw = function (x, mood, px, py, h, o) {
        if (!ready) return;
        o = o || {};
        var i = MOODS[mood] || 0, k = h / (CH - 8);     /* 圖裡的獅子大約比格子矮 8px */
        x.save();
        x.translate(px, py); x.rotate(o.rot || 0); x.scale(k * (o.sx || 1) * (o.flip ? -1 : 1), k * (o.sy || 1));
        x.drawImage(img, (i % 3) * CW, Math.floor(i / 3) * CH, CW, CH, -CW / 2, -CH + 4, CW, CH);
        x.restore();
    };

    /* 每種表情的動作：t＝換成這個表情之後過了幾毫秒、h＝身高；回傳要怎麼移動、歪斜、拉伸 */
    var MOVES = {
        /* 舞獅的招牌動作：左右跳步，落地時壓扁一下 */
        dance: function (t, h) {
            var step = t / 380, n = Math.floor(step), q = step - n, up = Math.sin(q * Math.PI), land = q < 0.16 ? 1 - q / 0.16 : 0;
            return { dy: -up * h * 0.13, dx: (n % 2 ? 1 : -1) * (q - 0.5) * h * 0.1, rot: (n % 2 ? 1 : -1) * up * 0.12, sx: 1 + land * 0.09, sy: 1 - land * 0.1 };
        },
        star: function (t, h) { var a = Math.sin(t / 110); return { dy: -Math.abs(a) * h * 0.08, sx: 1 + a * 0.03, sy: 1 - a * 0.03 }; },
        think: function (t) { return { rot: Math.sin(t / 420) * 0.07 }; },
        /* 哭：一抽一抽的 */
        cry: function (t) { var a = Math.pow(Math.abs(Math.sin(t / 170)), 3); return { sy: 1 - a * 0.045, sx: 1 + a * 0.03, rot: Math.sin(t / 500) * 0.03 }; },
        angry: function (t) { return { dx: Math.sin(t / 22) * 2.4 }; },
        /* 嚇一跳：先彈起來，再發抖 */
        shock: function (t, h) { var u = Math.min(1, t / 300); return { dy: -Math.sin(u * Math.PI) * h * 0.16, dx: u < 1 ? 0 : Math.sin(t / 20) * 2, sy: 1 + Math.sin(u * Math.PI) * 0.08 }; },
        /* 昏倒：慢慢地畫圈搖晃 */
        dizzy: function (t, h) { return { rot: Math.sin(t / 300) * 0.09, dx: Math.sin(t / 300) * h * 0.02 }; },
        wink: function (t, h) { return { rot: 0.05 + Math.sin(t / 260) * 0.05, dy: -Math.abs(Math.sin(t / 260)) * h * 0.04 }; }
    };
    MOVES.hello = MOVES.yeah = MOVES.dance;

    /* 頭上轉圈的小星星（昏倒用） */
    function dizzyStars(x, px, top, h, t) {
        var S = global.Skin;
        for (var i = 0; i < 4; i++) {
            var a = t / 330 + i * Math.PI / 2;
            S.star(x, px + Math.cos(a) * h * 0.27, top + Math.sin(a) * h * 0.06, h * 0.045, 5, 0.46);
            S.box(x, '#ffd23a', Math.max(2, h * 0.011));
        }
    }

    /* spot：從幾個候選的左右位置（xs，腳底中間的 x）挑一個最不會蓋到東西的。els＝不想被蓋到的元素、y＝腳底、h＝身高；一樣好的話選寫在前面的 */
    M.spot = function (els, xs, y, h) {
        var S = global.Skin, best = xs[0], min = 1e9, w = h * 0.4;                /* w：舞獅寬度的一半（圖大約是 3：4） */
        var ps = [].map.call(els || [], function (e) { return S.at(e, 0.5, 0.5); });
        xs.forEach(function (px) {
            var n = ps.filter(function (q) { return Math.abs(q.x - px) < w && q.y < y && q.y > y - h; }).length;
            if (n < min) { min = n; best = px; }
        });
        return best;
    };

    /* autoSpot：自動幫舞獅找一個「最不會蓋到重要東西」的位置（沒有自己指定位置的遊戲用，見 kit.lion）。
       做法：把畫面上看得到的東西一個一個量出來，給重要程度（答案、對錯標示 10 分；文字 3 分；其他 1 分；大塊的底不算），
       再試幾個站的地方（下面的左、中、右；不行就往上），蓋到的面積 × 重要程度加起來最少的就是最好的位置。回傳 { x, y, h } */
    var KEY = /(--|__|-|\s|^)(ok|right|good|hit|bad|wrong|answer|ans|miss|missed|reveal|correct|target|win|lose|pick|ghost|low|ideal|odd|found|sol)(\b|$)/i;
    M.autoSpot = function (root) {
        var R = root.getBoundingClientRect(), W = root.clientWidth, H = root.clientHeight, k = R.width / W || 1, boxes = [], n = 0;
        [].forEach.call(root.querySelectorAll('*'), function (e) {
            if (n > 900 || (e.classList && (e.classList.contains('sk-fx') || e.classList.contains('sk-bg')))) return;
            var cls = (e.getAttribute && e.getAttribute('class')) || '', key = KEY.test(cls);
            var own = [].some.call(e.childNodes, function (c) { return c.nodeType === 3 && c.textContent.trim(); });      /* own：自己裡面直接寫了字 */
            if (!key && !own && e.childElementCount) return;                                                            /* 只是用來排版的外框：不算 */
            var b = e.getBoundingClientRect(), w = b.width / k, h = b.height / k;
            var draw = /^(canvas|img|image)$/i.test(e.tagName);                                                          /* 整張畫出來的圖：裡面有什麼量不到，大概算一點就好 */
            if (w < 2 || h < 2 || w * h > W * H * (key || own ? 0.45 : (draw ? 0.8 : 0.25))) return;                     /* 看不見的、或是整片的底：不算 */
            n++;
            var st = global.getComputedStyle(e);
            if (st.visibility === 'hidden' || +st.opacity < 0.1) return;
            boxes.push([(b.left - R.left) / k, (b.top - R.top) / k, w, h, key ? 10 : (own ? 3 : (draw ? 0.5 : 1))]);
        });
        var best = null, min = Infinity;
        [230, 170, 140].forEach(function (h) {
            var w = h * 0.7;
            [H - 6, H * 0.8, H * 0.64, H * 0.48].forEach(function (y, row) {
                [W - w / 2 - 8, w / 2 + 8, W / 2].forEach(function (x) {
                    var cost = row * 2500 + (230 - h) * 25;                                                        /* 站在最下面、大隻一點優先 */
                    boxes.forEach(function (q) {
                        var ox = Math.min(x + w / 2, q[0] + q[2]) - Math.max(x - w / 2, q[0]), oy = Math.min(y, q[1] + q[3]) - Math.max(y - h, q[1]);
                        if (ox > 0 && oy > 0) cost += ox * oy * q[4];
                    });
                    if (cost < min) { min = cost; best = { x: x, y: y, h: h }; }
                });
            });
        });
        return best;
    };

    /* show：從畫面下緣跳出來，依序換表情。moods 每一項是 '表情' 或 ['表情', 出場後第幾毫秒換上] */
    M.show = function (fx, o) {
        var S = global.Skin;
        if (!S || !fx) return { stop: function () { } };
        M.load();
        var list = o.moods.map(function (m) { return Array.isArray(m) ? { m: m[0], at: m[1] } : { m: m, at: 0 }; });
        var h = o.h || 200, px = o.x == null ? fx.W / 2 : o.x, py = o.y == null ? fx.H - 6 : o.y, ms = o.ms || 2600;
        return fx.play(ms, function (x, p, t) {
            var cur = list[0];
            list.forEach(function (q) { if (t >= q.at) cur = q; });
            var tm = t - cur.at, v = S.REDUCED ? {} : MOVES[cur.m](tm, h);          /* 手機設定「減少動態效果」：只站著，不跳不晃 */
            var hide = 1 - S.back(S.clamp(t / IN_MS, 0, 1)) + S.clamp((t - ms + OUT_MS) / OUT_MS, 0, 1);      /* 1＝整隻躲在畫面下面、0＝完全出來 */
            var pop = cur.at && tm < 180 ? 1 + Math.sin(tm / 180 * Math.PI) * 0.1 : 1;                     /* 換表情的瞬間鼓一下 */
            var X = px + (v.dx || 0), Y = py + (v.dy || 0) + hide * (h + 30);
            M.draw(x, cur.m, X, Y, h, { rot: v.rot, sx: (v.sx || 1) * pop, sy: (v.sy || 1) * pop, flip: o.flip });
            if (cur.m === 'dizzy' && ready) dizzyStars(x, X + h * 0.02, Y - h * 0.97, h, S.REDUCED ? 0 : t);
        }, { delay: o.delay || 0, id: 'mascot' });
    };

    global.Mascot = M;
})(typeof window !== 'undefined' ? window : this);
