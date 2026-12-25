/* ═══════════════════════════════════════════════════════════════════
   reaction_mirror.js — 秒反應・左右顛倒
   樣式：css/games/reaction_mirror.css（這款專屬的 class 一律以「mirror-」開頭；共用元件在 css/reaction_common.css）
   手指往右，小球卻往左！在顛倒的世界裡，把小球沿著彎彎曲曲的通道送到終點，不能碰到牆。
   ───────────────────────────────────────────────────────────────────
   · 控制：按下去之後，小球的移動量 ＝ 手指移動量經過「映射」：第 1～FLIP_BOTH_FROM-1 關左右反（x 取負），
     第 FLIP_BOTH_FROM 關起上下左右都反；再乘上增益 gain（1.0 → 1.6，手指一動球動更多）。
     放開手指後小球停在原地，再按下去從目前位置繼續（相對控制，不會因為手指落點不同而跳掉）。
   · 通道（V1.63.0 玩家意見：太容易、不能都是直線條）：波浪、S 型、亂彎、螺旋、蛇行、迴紋針 6 種曲線（SHAPES），
     第 1～6 關照順序各出一次，之後隨機。通道半寬 hw HW_START → HW_END（50 → 25px，到頂很窄）；
     通道用「折線粗描邊」畫成，判定用「球心到折線的距離 ≤ hw − 球半徑」，所以畫的跟判的是同一個形狀。
     最窄時手指的容許誤差約 (hw − 球半徑) ÷ gain ≈ 8px，這是刻意的極限難度。
   · 碰到牆（球出了通道）就結束（沒有「碰牆次數」的機會）。到終點圈圈就過關。
   · 成績＝通過關數（越多越好）。每一關限時 TIME_S 秒（V1.58.0，很寬裕），時間到就結束。
   ═══════════════════════════════════════════════════════════════════ */

/* （檔案結構說明見 js/reaction_sticks.js 開頭的「新手導讀」） */
(function () {
    'use strict';

    var ID = 'mirror';

    /* 世界排行榜的成績規格（欄位說明見 js/leaderboard.js 開頭）；資料庫 MF_games 裡 mirror 那一列要一致
       （node test/leaderboard/gen_games_sql.cjs 會從這裡產生 insert，test/reaction/t_leaderboard.js 會檢查兩邊是否一致）。 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 200 };
    var h = UI.h;
    var kit = Reaction.kit;

    /* 設定集中在這一區 */
    /* ═══ 可以自己調的參數 ═══ */
    var RAMP_LEVELS = 30;                            /* 難度升到頂的關卡：第 1 關線性變難，到第 30 關最難，之後維持不變 */
    /* 通道半寬（隨關卡變窄）、彎的數量、手指動 1px 球動幾 px（增益） */
    var HW_START = 50, HW_END = 25;            /* 通道半寬（px）：第 1 關 → 到頂（越窄越難） */
    var SHAPES = [['wave', '波浪'], ['s', 'S 型'], ['bends', '亂彎'], ['spiral', '螺旋'], ['serpent', '蛇行'], ['clip', '迴紋針']];  /* 通道的形狀（前幾關照這個順序出） */
    var BENDS_START = 1, BENDS_END = 5;        /* 「亂彎」形狀的彎的數量（最少 2 個） */
    var BEND_R = 36, BEND_BOW = 14;            /* 「亂彎」轉角的圓弧半徑、彎與彎之間鼓出多少（px） */
    var LANE_GAP = 10;                         /* 並排的兩段通道之間至少隔多少（px），不能黏在一起 */
    var SPIRAL_TURNS_MAX = 2.4;                /* 螺旋最多大約幾圈 */
    var SERPENT_5_FROM = 15;                   /* 第幾關起「蛇行」從 4 排變 5 排 */
    var SERPENT_BUMP = 18;                     /* 「蛇行」每一排中間往下彎多少（px） */
    var SAMPLE_PX = 6;                         /* 通道折線每隔幾 px 取一點（越小曲線越圓滑） */
    var GAIN_START = 1.0, GAIN_END = 1.6;      /* 手指動 1px，球動幾 px */
    /* 第幾關起「上下」也顛倒 */
    var FLIP_BOTH_FROM = 8;                    /* 第幾關起上下也反 */
    var BALL_R = 12;                                /* 小球的半徑（px） */
    var MARGIN_Y = 46, MARGIN_X = 6;                /* MARGIN_Y：通道離上下邊緣的留白（px）；MARGIN_X：離左右邊緣的留白（px） */
    var GOAL_R = 26;                                /* 終點圓圈的半徑（px），球進到圓圈裡就過關 */
    var TIME_S = 60;                                /* 每一關的時間限制（秒，V1.58.0，給得很寬裕）：時間到還沒走到終點就結束 */
    var NEXT_MS = 1000;
    /* ═══ 路上的干擾（V1.68）：種類 [第幾關起, 起始個數, 到頂個數] ═══ */
    var PEBBLE = [6, 1, 4];                     /* 小石頭：固定貼在通道一邊，要從另一邊繞過去 */
    var RUNNER = [11, 1, 2];                    /* 滾球：沿著通道邊緣來回移動 */
    var MILL = [15, 1, 3];                      /* 十字風車：立在通道外面，木條轉進通道裡 */
    var CROSSER = [19, 1, 2];                   /* 橫越球：每隔一陣子從通道外面穿過通道 */
    var PASS_W = 12;                            /* 石頭旁邊至少留這麼多 px 讓球的中心通過 */
    var ARM_HALF = 4;                           /* 風車木條的半寬（px） */

    function fmtBest(v) { return v == null ? '' : '最佳 ' + v + ' 關'; }

    /* ═══ 純函式（也給 Node 測試用）═══ */
    /* 通道半寬：線性變窄 */
    function hwFor(level) { return kit.ramp(level, HW_START, HW_END, RAMP_LEVELS); }  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */
    /* 彎的數量：線性增加，Math.round 四捨五入 */
    function bendsFor(level) { return Math.round(kit.ramp(level, BENDS_START, BENDS_END, RAMP_LEVELS)); }  /* Math.round：四捨五入成整數 */
    /* 增益：線性增加 */
    function gainFor(level) { return kit.ramp(level, GAIN_START, GAIN_END, RAMP_LEVELS); }
    /* 這一關上下是否也顛倒 */
    function flipBoth(level) { return level >= FLIP_BOTH_FROM; }
    /* 把手指移動量換成球的移動量：x 取負（左右顛倒），y 看關卡（高關卡也取負） */
    /* 手指移動 (dx, dy) → 球的移動量 */
    function mapDelta(level, dx, dy) {
        var g = gainFor(level);
        return { x: -dx * g, y: (flipBoth(level) ? -dy : dy) * g };
    }
    /* 點到線段的距離：把點投影到線段上（t 限制在 0～1 之間表示線段的兩個端點），再算兩點距離 */
    /* 點到線段的距離 */
    function distSeg(px, py, ax, ay, bx, by) {
        var vx = bx - ax, vy = by - ay, wx = px - ax, wy = py - ay;
        var c = vx * vx + vy * vy, t = c ? Math.max(0, Math.min(1, (wx * vx + wy * vy) / c)) : 0;
        var qx = ax + vx * t, qy = ay + vy * t;
        return Math.sqrt((px - qx) * (px - qx) + (py - qy) * (py - qy));  /* Math.sqrt：開根號（算兩點距離時常用：勾股定理） */
    }
    /* 點到折線（多段線）的距離＝到每段線段距離的最小值 */
    function distToPolyline(p, pts) {
        var best = Infinity;
        for (var i = 0; i < pts.length - 1; i++) best = Math.min(best, distSeg(p.x, p.y, pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y));
        return best;
    }
    /* 三個點 a→b→c 之間轉了幾度：用叉積與內積算出夾角（Math.atan2） */
    function turnDeg(a, b, c) {
        var v1x = b.x - a.x, v1y = b.y - a.y, v2x = c.x - b.x, v2y = c.y - b.y;
        var d = Math.atan2(v1x * v2y - v1y * v2x, v1x * v2x + v1y * v2y);
        return Math.abs(d) * 180 / Math.PI;             /* Math.abs：取絕對值（去掉負號） */
    }
    /* ─── 通道的形狀（V1.63.0 玩家意見：不能都是直線條）───
       每一種形狀都先算出很密的點，再用 resample 改成「每隔 SAMPLE_PX 一點」的折線：畫面和判定用的是同一串點。 */
    /* 這一關用哪一種形狀：前幾關照 SHAPES 的順序各出一次，之後隨機（不和上一關同一種） */
    function typeFor(level, rand, prev) {
        if (level <= SHAPES.length) return SHAPES[level - 1][0];
        var pool = SHAPES.map(function (s) { return s[0]; }).filter(function (t) { return t !== prev; });  /* filter：只留下符合條件的元素 */
        return kit.pick(pool, rand);                    /* kit.pick(陣列, rand)：隨機挑一個 */
    }
    function nameOf(type) { for (var i = 0; i < SHAPES.length; i++) if (SHAPES[i][0] === type) return SHAPES[i][1]; return type; }
    /* 蛇行有幾條橫向通道 */
    function serpentRows(level) { return level < SERPENT_5_FROM ? 4 : 5; }
    /* 有些形狀的通道彼此靠得近，太寬會黏在一起，所以半寬另外設上限 */
    function shapeHw(type, level, FW, FH) {
        var hw = hwFor(level);
        if (type === 'clip') hw = Math.min(hw, Math.floor((FW - 2 * MARGIN_X - 8 - 3 * LANE_GAP) / 8));  /* 迴紋針要並排 4 條通道 */
        if (type === 'serpent') hw = Math.min(hw, Math.floor(((FH - 2 * MARGIN_Y - SERPENT_BUMP) / (serpentRows(level) - 1) - LANE_GAP) / 2));
        return hw;
    }
    /* 把很密的點改成「沿著線每隔 step 像素一點」（頭尾保留） */
    function resample(pts, step) {
        var out = [pts[0]], carry = 0;
        for (var i = 1; i < pts.length; i++) {
            var a = pts[i - 1], b = pts[i], len = Math.sqrt((b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y));  /* Math.sqrt：開根號（勾股定理） */
            while (len > 0 && carry + len >= step) {
                var u = (step - carry) / len;
                a = { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u };
                out.push(a); len -= step - carry; carry = 0;
            }
            carry += len;
        }
        var last = pts[pts.length - 1], tail = out[out.length - 1];
        if (Math.abs(last.x - tail.x) + Math.abs(last.y - tail.y) > 0.5) out.push(last); else out[out.length - 1] = last;
        return out;
    }
    /* 參數曲線：t 從 0 走到 1，每次取 fn(t) 一點 */
    function curve(fn, n) { var out = []; for (var i = 0; i <= n; i++) out.push(fn(i / n)); return out; }
    /* 圓弧：圓心 (cx, cy)、半徑 r，角度從 a0 轉到 a1（度；0＝右、90＝上，跟數學課一樣） */
    function arc(cx, cy, r, a0, a1) { return curve(function (t) { var a = (a0 + (a1 - a0) * t) * Math.PI / 180; return { x: cx + r * Math.cos(a), y: cy - r * Math.sin(a) }; }, 60); }
    /* 把一串控制點串成圓滑的彎道：每個轉角換成半徑約 R 的圓弧，兩個圓弧之間的那一段再往旁邊微微鼓出去（最多 BEND_BOW px），整條沒有直線也沒有尖角 */
    function roundPath(w, R, rand) {
        var i, corners = [{ a: w[0], b: w[0], pts: [] }];  /* 每個轉角：a＝圓弧起點、b＝圓弧終點、pts＝圓弧上的點 */
        function unit(p, q) { var dx = q.x - p.x, dy = q.y - p.y, d = Math.sqrt(dx * dx + dy * dy) || 1; return { x: dx / d, y: dy / d, len: d }; }
        for (i = 1; i < w.length - 1; i++) {
            var u = unit(w[i], w[i - 1]), v = unit(w[i], w[i + 1]);
            var al = Math.acos(kit.clamp(u.x * v.x + u.y * v.y, -1, 1)), half = (Math.PI - al) / 2;  /* al：兩段之間的夾角；half：要轉的角度的一半 */
            if (half < 0.02) { corners.push({ a: w[i], b: w[i], pts: [] }); continue; }
            var d = Math.min(R * Math.tan(half), u.len * 0.5, v.len * 0.5), r = d / Math.tan(half);
            var a = { x: w[i].x + u.x * d, y: w[i].y + u.y * d }, b = { x: w[i].x + v.x * d, y: w[i].y + v.y * d };
            var bx = u.x + v.x, by = u.y + v.y, bl = Math.sqrt(bx * bx + by * by) || 1, cd = r / Math.sin(al / 2);
            var cx = w[i].x + bx / bl * cd, cy = w[i].y + by / bl * cd;
            var a0 = Math.atan2(a.y - cy, a.x - cx), da = Math.atan2(b.y - cy, b.x - cx) - a0;
            while (da > Math.PI) da -= 2 * Math.PI;
            while (da < -Math.PI) da += 2 * Math.PI;
            corners.push({ a: a, b: b, pts: curve(function (t) { return { x: cx + r * Math.cos(a0 + da * t), y: cy + r * Math.sin(a0 + da * t) }; }, 40) });
        }
        corners.push({ a: w[w.length - 1], b: w[w.length - 1], pts: [] });
        var out = [w[0]];
        for (i = 1; i < corners.length; i++) {
            var from = corners[i - 1].b, to = corners[i].a, n = unit(from, to), bow = Math.min(BEND_BOW, n.len * 0.12) * (rand() < 0.5 ? -1 : 1);
            if (n.len > 1) out = out.concat(curve(function (t) {  /* 鼓出去的量用 (1−cos)/2：兩端的方向不變，跟圓弧接得很順 */
                var k = bow * (1 - Math.cos(2 * Math.PI * t)) / 2;
                return { x: from.x + (to.x - from.x) * t - n.y * k, y: from.y + (to.y - from.y) * t + n.x * k };
            }, 40).slice(1));
            out = out.concat(corners[i].pts.slice(1));
        }
        return out;
    }
    /* 各種形狀：B＝{ level, FW, FH, hw, cx, xMin, xMax, y0, y1, rand } */
    var BUILD = {
        /* 波浪：一條左右擺動的曲線 */
        wave: function (B) {
            var m = B.level === 1 ? 2 : kit.randInt(3, 4, B.rand), A = (B.xMax - B.cx) * 0.55;  /* m：幾個半波；A：左右擺幅 */
            return curve(function (t) { return { x: B.cx + A * Math.sin(m * Math.PI * t), y: B.y0 + (B.y1 - B.y0) * t }; }, 240);
        },
        /* S 型：像英文字母 S 的大彎（上下兩個接起來的橢圓弧） */
        s: function (B) {
            var rx = (B.xMax - B.cx) * 0.9, ry = (B.y1 - B.y0) / 4;
            function part(cy, a0, a1) { return curve(function (t) { var a = (a0 + (a1 - a0) * t) * Math.PI / 180; return { x: B.cx + rx * Math.cos(a), y: cy - ry * Math.sin(a) }; }, 120); }
            return part(B.y0 + ry, 20, 270).concat(part(B.y0 + 3 * ry, 90, -160).slice(1));  /* concat：把兩段接起來；slice(1)：去掉重複的接點 */
        },
        /* 亂彎：左右交替的幾個彎，轉角是圓弧、彎與彎之間微微鼓起 */
        bends: function (B) {
            var n = Math.max(2, bendsFor(B.level)), first = B.rand() < 0.5 ? 1 : -1, w = [{ x: B.cx, y: B.y0 }];
            for (var i = 1; i <= n; i++) w.push({ x: B.cx + first * (i % 2 ? 1 : -1) * kit.randFloat(0.45, 0.95, B.rand) * (B.xMax - B.cx), y: B.y0 + (B.y1 - B.y0) * i / (n + 1) });  /* kit.randFloat(最小, 最大, rand)：隨機小數 */
            w.push({ x: B.cx + kit.randFloat(-0.3, 0.3, B.rand) * (B.xMax - B.cx), y: B.y1 });
            return roundPath(w, BEND_R, B.rand).map(function (p) { return { x: kit.clamp(p.x, B.xMin, B.xMax), y: p.y }; });  /* kit.clamp(值, 下限, 上限)：把值限制在範圍內 */
        },
        /* 螺旋：從外圈一圈一圈繞進中心（上下拉長成橢圓，填滿直的畫面） */
        spiral: function (B) {
            var cy = B.FH / 2, R0 = Math.min(B.xMax - B.cx, cy - B.y0), ky = Math.min(1.35, (cy - B.y0) / R0);
            var gap = Math.max(2 * B.hw + LANE_GAP, R0 / SPIRAL_TURNS_MAX), rEnd = Math.max(gap * 0.25, B.hw), turns = (R0 - rEnd) / gap;  /* rEnd：最裡面停在離中心多遠（不能小於通道半寬，不然內牆會打結） */
            return curve(function (t) { var a = -Math.PI / 2 + 2 * Math.PI * turns * t, r = R0 - (R0 - rEnd) * t; return { x: B.cx + r * Math.cos(a), y: cy + ky * r * Math.sin(a) }; }, 600);
        },
        /* 蛇行：一排一排來回走，排和排之間用半圓接起來，每排中間微微下彎 */
        serpent: function (B) {
            var n = serpentRows(B.level), d = (B.y1 - SERPENT_BUMP - B.y0) / (n - 1), r = d / 2, L = B.xMin + r, Rr = B.xMax - r, out = [];
            function sag(x) { return x > L && x < Rr ? SERPENT_BUMP * (1 - Math.cos(2 * Math.PI * (x - L) / (Rr - L))) / 2 : 0; }  /* 每一排用同一個下彎量，排距才會固定 */
            for (var i = 0; i < n; i++) {
                var y = B.y0 + d * i, right = i % 2 === 0;
                var from = i === 0 ? B.xMin : (right ? L : Rr), to = i === n - 1 ? (right ? B.xMax : B.xMin) : (right ? Rr : L);
                out = out.concat(curve(function (t) { var x = from + (to - from) * t; return { x: x, y: y + sag(x) }; }, 80));
                if (i < n - 1) out = out.concat(right ? arc(Rr, y + r, r, 90, -90) : arc(L, y + r, r, 90, 270));
            }
            return out;
        },
        /* 迴紋針：4 條直通道用 3 個 U 型彎接起來，一圈包著一圈（跟真的迴紋針一樣） */
        clip: function (B) {
            var s = (B.xMax - B.xMin) / 3, x1 = B.xMin, x2 = x1 + s, x3 = x1 + 2 * s, x4 = B.xMax, yt = B.y0 + s, yb = B.y1 - 1.5 * s;
            function line(ax, ay, bx, by) { return curve(function (t) { return { x: ax + (bx - ax) * t, y: ay + (by - ay) * t }; }, 60); }
            return [].concat(
                line(x3, yt + s * 0.1, x3, yb),
                arc((x2 + x3) / 2, yb, s / 2, 0, -180),
                line(x2, yb, x2, yt),
                arc(x3, yt, s, 180, 0),
                line(x4, yt, x4, yb),
                arc((x1 + x4) / 2, yb, s * 1.5, 0, -180),
                line(x1, yb, x1, B.y0));
        }
    };
    /* 產生一關的通道：回傳 { type 形狀代號, name 中文名稱, pts 折線點（第一點＝起點、最後一點＝終點）, hw 通道半寬 }
       force：指定形狀（給測試用）；prev：上一關的形狀 */
    function makePath(level, FW, FH, rand, prev, force) {
        rand = rand || Math.random;
        var type = force || typeFor(level, rand, prev), hw = shapeHw(type, level, FW, FH);
        var B = { level: level, FW: FW, FH: FH, hw: hw, cx: FW / 2, xMin: MARGIN_X + hw + 4, xMax: FW - MARGIN_X - hw - 4, y0: MARGIN_Y, y1: FH - MARGIN_Y, rand: rand };
        var pts = BUILD[type](B);
        if (rand() < 0.5) pts = pts.map(function (p) { return { x: FW - p.x, y: p.y }; });  /* 一半的機率左右鏡射 */
        if ((type === 'spiral' || type === 'clip' || type === 'serpent') && level > SHAPES.length && rand() < 0.5) pts = pts.slice().reverse();  /* 認識過形狀之後，有時反過來走（起點和終點對調） */
        return { type: type, name: nameOf(type), pts: resample(pts, SAMPLE_PX), hw: hw };
    }
    /* 球是否還在通道內：球心到中心線的距離 ≤ 半寬 − 球半徑 */
    function inCorridor(p, pts, hw) { return distToPolyline(p, pts) <= hw - BALL_R + 1e-9; }

    /* mount：遊戲進場點 */
    /* ─── 干擾物 ─── */
    function countFor(cfg, level) { return level < cfg[0] ? 0 : Math.round(kit.ramp(level - cfg[0] + 1, cfg[1], cfg[2], Math.max(2, RAMP_LEVELS - cfg[0] + 1))); }
    /* 通道上第 i 個點的法線（垂直於前進方向的單位向量） */
    function normalAt(pts, i) {
        var a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
        return { x: -dy / d, y: dx / d };
    }
    /* 出這一關的干擾物：沿著通道挑位置（避開起點、終點附近，彼此隔開），回傳清單 */
    function makeHazards(level, P, rand) {
        rand = rand || Math.random;
        var pts = P.pts, hw = P.hw, n = pts.length, out = [], used = [];
        var rock = Math.min(10, (2 * hw - 2 * BALL_R - PASS_W) / 1.9);
        var start = pts[0], goal = pts[n - 1];
        function far(i) { return used.every(function (u) { return Math.abs(u - i) * SAMPLE_PX >= 70; }); }
        function pickIndex(ok) {
            for (var t = 0; t < 60; t++) {
                var i = kit.randInt(Math.floor(n * 0.14), Math.floor(n * 0.86), rand);
                if (Math.hypot(pts[i].x - start.x, pts[i].y - start.y) < 70 || Math.hypot(pts[i].x - goal.x, pts[i].y - goal.y) < 60) continue;
                if (far(i) && (!ok || ok(i))) { used.push(i); return i; }
            }
            return -1;
        }
        function add(type, cfg, make) {
            for (var k = 0; k < countFor(cfg, level); k++) { var h1 = make(); if (h1) { h1.type = type; out.push(h1); } }
        }
        add('mill', MILL, function () {
            var side = rand() < 0.5 ? 1 : -1, off = 14, len = off + 2 * hw * 0.62, cx = 0, cy = 0;
            var i = pickIndex(function (j) {                        /* 風車掃到的範圍不能碰到起點和終點 */
                var nm = normalAt(pts, j); cx = pts[j].x + nm.x * side * (hw + off); cy = pts[j].y + nm.y * side * (hw + off);
                return Math.hypot(cx - start.x, cy - start.y) > len + BALL_R + 14 && Math.hypot(cx - goal.x, cy - goal.y) > len + BALL_R + 14;
            });
            return i < 0 ? null : { x: cx, y: cy, len: len, ang: rand() * Math.PI, w: (rand() < 0.5 ? -1 : 1) * kit.randFloat(0.8, 1.2, rand) };
        });
        add('runner', RUNNER, function () {
            if (rock < 4) return null;
            var i = pickIndex(); return i < 0 ? null : { i: i, side: rand() < 0.5 ? 1 : -1, r: rock, hw: hw, amp: kit.randFloat(6, 11, rand), period: kit.randFloat(2.6, 4.2, rand), ph: rand() * Math.PI * 2, pts: pts };
        });
        add('crosser', CROSSER, function () {
            var i = pickIndex(function (j) {                        /* 橫越的路線不能掃到起點和終點 */
                var m = normalAt(pts, j), R = hw + 56, c = pts[j], ax = c.x - m.x * R, ay = c.y - m.y * R, bx = c.x + m.x * R, by = c.y + m.y * R;
                return distSeg(start.x, start.y, ax, ay, bx, by) > BALL_R + 14 && distSeg(goal.x, goal.y, ax, ay, bx, by) > BALL_R + 14;
            });
            if (i < 0) return null;
            var nm = normalAt(pts, i);
            return { x: pts[i].x, y: pts[i].y, nx: nm.x, ny: nm.y, reach: hw + 56, r: 9, period: kit.randFloat(2.8, 3.8, rand), move: 1.1, ph: rand() * 3 };
        });
        add('rock', PEBBLE, function () {
            if (rock < 4) return null;
            var i = pickIndex(); if (i < 0) return null;
            var nm = normalAt(pts, i), side = rand() < 0.5 ? 1 : -1, d = hw - rock * 0.9;
            return { x: pts[i].x + nm.x * side * d, y: pts[i].y + nm.y * side * d, r: rock };
        });
        return out;
    }
    /* 干擾物在時間 t（秒）的形狀：圓 { x, y, r } 或線段 { ax, ay, bx, by, w }；現在不在場上回傳空陣列 */
    function shapesAt(hz, t) {
        if (hz.type === 'rock') return [{ x: hz.x, y: hz.y, r: hz.r }];
        if (hz.type === 'runner') {
            var s = hz.i + hz.amp * Math.sin(t * Math.PI * 2 / hz.period + hz.ph);
            var i = Math.max(0, Math.min(hz.pts.length - 2, Math.floor(s))), f = kit.clamp(s - i, 0, 1), a = hz.pts[i], b = hz.pts[i + 1], nm = normalAt(hz.pts, i), d = hz.side * (hz.hw - hz.r * 0.9);
            return [{ x: a.x + (b.x - a.x) * f + nm.x * d, y: a.y + (b.y - a.y) * f + nm.y * d, r: hz.r }];
        }
        if (hz.type === 'crosser') {
            var u = (t + hz.ph) % hz.period;
            if (u > hz.move) return [];
            var k = -hz.reach + 2 * hz.reach * u / hz.move;
            return [{ x: hz.x + hz.nx * k, y: hz.y + hz.ny * k, r: hz.r }];
        }
        var arms = [];
        for (var q = 0; q < 4; q++) {
            var g = hz.ang + hz.w * t + q * Math.PI / 2;
            arms.push({ ax: hz.x, ay: hz.y, bx: hz.x + Math.cos(g) * hz.len, by: hz.y + Math.sin(g) * hz.len, w: ARM_HALF });
        }
        return arms;
    }
    function hitHazard(p, list, t) {
        return list.some(function (hz) {
            return shapesAt(hz, t).some(function (s) {
                if (s.r != null) return Math.hypot(p.x - s.x, p.y - s.y) <= s.r + BALL_R - 1;
                return distSeg(p.x, p.y, s.ax, s.ay, s.bx, s.by) <= s.w + BALL_R - 1;
            });
        });
    }

    function mount(root, ctx) {
        var R = null;

        /* startAt：從第幾關開始（失敗後可從前 5 關繼續）*/
        /* round：開一局 */
        function round(startAt) {
            if (R) R.dispose();
            R = kit.round();
            var my = R;
            root.innerHTML = '';                        /* innerHTML = ''：把元素裡面的東西全部清掉 */

            /* level 關卡；cleared 已過幾關；state 目前狀態；lvId 關卡流水號 */
            var level = startAt || 1, cleared = level - 1, newRec = false, state = 'idle', lvId = 0, cd = null;     /* cd：這一關的倒數（kit.countdown 的回傳物件） */
            /* pts 通道中心線的點；ball 球的位置；hw 通道半寬；shape 這一關的形狀代號；FW／FH 場地大小 */
            var pts = null, ball = { x: 0, y: 0 }, hw = 60, shape = null, FW = 0, FH = 0, hazards = [], hzEls = [], hzT0 = 0;
            /* 建立畫面元素 */
            var T = kit.top(root, { tip: true });       /* 最上方的資訊區（「第 N 關」＋時間倒數橫條＋說明文字，V1.58.0 統一，見 kit.top） */
            var field = h('div', { 'class': 'mirror-field' });
            [field].forEach(function (n) { root.appendChild(n); });  /* forEach：對陣列的每個元素各做一次 */
            var svg = null, ballEl = null, goalEl = null, ghost = null;

            /* 更新標題列右側的小字 */
            function meta() { ctx.setMeta(kit.meta(['第 ' + level + ' 關', fmtBest(Reaction.getBest(ID))])); }  /* Reaction.getBest／setBest：讀／寫這款遊戲的個人最佳紀錄（存在手機的 localStorage） */

            /* 畫出通道、起點、終點、球 */
            function build() {
                if (svg && svg.parentNode) svg.parentNode.removeChild(svg);
                FW = field.clientWidth; FH = field.clientHeight;
                svg = kit.svg('svg', { 'class': 'mirror-svg', viewBox: '0 0 ' + FW + ' ' + FH }, field);  /* kit.svg(標籤, 屬性, 父元素)：建立 SVG 向量圖形元素（形狀、線條…），畫圖用，放大縮小不會糊 */
                /* 把折線點轉成 SVG path 字串：M 是移動到、L 是畫線到（M x y L x y L x y…） */
                var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1); }).join(' ');  /* map：把陣列的每個元素轉換成別的東西，回傳新陣列 */
                /* 先畫較寬的牆壁線，再在上面畫較窄的通道線，兩條線寬的差就是牆的厚度 */
                kit.svg('path', { 'class': 'mirror-wall', d: d, 'stroke-width': hw * 2 + 8 }, svg);
                kit.svg('path', { 'class': 'mirror-lane', d: d, 'stroke-width': hw * 2 - 4 }, svg);
                var s = pts[0], g = pts[pts.length - 1];
            if (fxOn) kit.svg('path', { 'class': 'mirror-shore', d: d, 'stroke-width': hw * 2 - 12 }, svg);          // 水道靠岸的淺水紋（在通道裡面，寬度不變）
                drawHazards();
                kit.svg('circle', { 'class': 'mirror-start', cx: s.x, cy: s.y, r: BALL_R + 8 }, svg);
                goalEl = kit.svg('circle', { 'class': 'mirror-goal', cx: g.x, cy: g.y, r: GOAL_R }, svg);
                var flag = kit.svg('text', { 'class': 'mirror-goal-t', x: g.x, y: g.y, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, svg);
                flag.textContent = '終點';                /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
                /* ghost：跟著手指跑的小圓圈（顯示手指在哪，因為球的方向和手指相反） */
                ghost = kit.svg('circle', { 'class': 'mirror-ghost', cx: -100, cy: -100, r: 18 }, svg);
                ballEl = kit.svg('circle', { 'class': 'mirror-ball', r: BALL_R }, svg);
            if (fxOn) { Skin.fx().clear(); var dk = Skin.img(svg, 'mirror-dock', g.x - GOAL_R, g.y - GOAL_R, GOAL_R * 2, GOAL_R * 2, dockArt, 3); svg.insertBefore(dk, goalEl); boat = kit.svg('g', { 'class': 'mirror-boat' }, svg); boatIn = kit.svg('g', {}, boat); Skin.img(boatIn, 'mirror-boat', -17.5, -17.5, 35, 35, function (x, w) { x.scale(w / 40, w / 40); boatArt(x); }, 3); var q = pts[Math.min(4, pts.length - 1)]; turnBoat(q.x - s.x, q.y - s.y, true); }
                setBall(s.x, s.y);
            }
            /* 設定球的位置 */
            /* 干擾物的圖形：每個干擾物一組，位置每個畫面更新 */
            function drawHazards() {
                hzEls = hazards.map(function (hz) {
                    var grp = kit.svg('g', { 'class': 'mirror-hz mirror-hz--' + hz.type }, svg);
                    if (hz.type === 'crosser') kit.svg('line', { 'class': 'mirror-hz-warn', x1: hz.x - hz.nx * hz.reach, y1: hz.y - hz.ny * hz.reach, x2: hz.x + hz.nx * hz.reach, y2: hz.y + hz.ny * hz.reach }, grp);
                    var parts = [], k;
                    if (hz.type === 'mill') {
                        for (k = 0; k < 4; k++) parts.push(kit.svg('line', { 'class': 'mirror-hz-arm', 'stroke-width': ARM_HALF * 2 }, grp));
                        kit.svg('circle', { 'class': 'mirror-hz-hub', cx: hz.x, cy: hz.y, r: 7 }, grp);
                    } else { var hb = kit.svg('circle', { 'class': 'mirror-hz-ball', r: hz.r }, grp); if (fxOn && HZ_ART[hz.type]) { var hr = Math.round(hz.r * 10) / 10; hb._im = Skin.img(grp, 'mirror-' + hz.type + hr, -hr, -hr, hr * 2, hr * 2, HZ_ART[hz.type], 3); } parts.push(hb); }
                    return parts;
                });
                moveHazards(0);
            }
            function moveHazards(t) {
                hazards.forEach(function (hz, n) {
                    var sh = shapesAt(hz, t);
                    hzEls[n].forEach(function (el, k) {
                        var s = sh[k];
                    if (el._im) { el._im.setAttribute('display', s ? 'inline' : 'none'); if (s) { el._im.setAttribute('x', (s.x - s.r).toFixed(1)); el._im.setAttribute('y', (s.y - s.r).toFixed(1)); } }
                        if (!s) { el.setAttribute('display', 'none'); return; }
                        el.setAttribute('display', 'inline');
                        if (s.r != null) { el.setAttribute('cx', s.x.toFixed(1)); el.setAttribute('cy', s.y.toFixed(1)); }
                        else { el.setAttribute('x1', s.ax.toFixed(1)); el.setAttribute('y1', s.ay.toFixed(1)); el.setAttribute('x2', s.bx.toFixed(1)); el.setAttribute('y2', s.by.toFixed(1)); }
                    });
                });
            }
            function hzNow() { return (performance.now() - hzT0) / 1000; }
        function setBall(x, y) { var mx = x - ball.x, my2 = y - ball.y; ball.x = x; ball.y = y; ballEl.setAttribute('cx', x.toFixed(1)); ballEl.setAttribute('cy', y.toFixed(1)); if (boat) { boat.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')'); if (state === 'play') { turnBoat(mx, my2); wake(x, y); } } }
        /* 船頭慢慢轉到前進的方向；wake：船尾留下水紋 */
        var boat = null, boatIn = null, boatA = 0, wakeAt = null, fxOn = !!window.Skin;
        function turnBoat(dx, dy, now) { var d = Math.sqrt(dx * dx + dy * dy); if (!boatIn || d < 0.4) return; var a = Math.atan2(dx, -dy) * 180 / Math.PI, k = now ? 1 : Math.min(1, d / 14), q = ((a - boatA + 540) % 360) - 180; boatA += q * k; boatIn.setAttribute('transform', 'rotate(' + boatA.toFixed(1) + ')'); }
        function wake(x, y) { if (wakeAt && Math.abs(wakeAt.x - x) + Math.abs(wakeAt.y - y) < 16) return; var o = Skin.sv(svg), px = o.x + x * o.k, py = o.y + y * o.k; wakeAt = { x: x, y: y }; Skin.fx().play(620, function (c, p) { c.globalAlpha = (1 - p) * 0.55; Skin.circ(c, px, py, 7 + 13 * p); c.strokeStyle = '#ffffff'; c.lineWidth = 2.4 * (1 - p) + 0.4; c.stroke(); }); }

            /* 開始一關 */
            function startLevel() {
                if (my.dead) return;
                lvId++;
                FW = field.clientWidth; FH = field.clientHeight;
                /* 產生這關的通道（形狀、中心線、半寬） */
                var P = makePath(level, FW, FH, Math.random, shape);
                shape = P.type; pts = P.pts; hw = P.hw;
                hazards = makeHazards(level, P, Math.random); hzT0 = performance.now();
                build();
            state = 'play'; wakeAt = null;
                T.setHead('第 ' + level + ' 關');
            /* 第一次開場示範：橘色的手往右划，影子小船卻往左漂（第 8 關起再示範上下也相反） */
            if (fxOn) Skin.intro(my, 'mirror' + (flipBoth(level) ? 'V' : ''), 350, function (fx) {
                var v = flipBoth(level); fx.play(3000, function (c, p) {
                    if (state !== 'play' || drag) return false; var W2 = FW / 2, o = Skin.sv(svg), X = o.x + W2 * o.k, Y = o.y + FH * 0.5 * o.k, q = Skin.io(Math.min(1, ((p * 2) % 1) * 1.35)), a = Math.min(1, p * 9, (1 - p) * 7), m = 62 * (q - 0.5) * 2;
                    c.globalAlpha = a * 0.93; Skin.rr(c, X - 168, Y - 92, 336, 184, 20); c.fillStyle = '#fffdf4'; c.fill(); c.strokeStyle = '#e58a2b'; c.lineWidth = 4; c.stroke(); c.globalAlpha = a;
                    c.font = '900 24px "Noto Sans TC", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#4a3218'; c.fillText('你的手', X - 84, Y - 66); c.fillText('小船', X + 84, Y - 66);
                    c.strokeStyle = 'rgba(120,90,50,0.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(X, Y - 74); c.lineTo(X, Y + 74); c.stroke();
                    [[X - 84, 1, '#f08a2c'], [X + 84, -1, '#3f8fce']].forEach(function (z, i) { var hx = z[0] + (v ? 0 : z[1] * m), hy = Y + 14 + (v ? z[1] * m * 0.6 : 0); Skin.at0(c, z[0] + (v ? 52 : 0), Y + (v ? 14 : 62), v ? (z[1] > 0 ? Math.PI / 2 : -Math.PI / 2) : (z[1] > 0 ? 0 : Math.PI), 1, function () { Skin.line(c, [[-22, 0], [22, 0]], z[2], 6); Skin.line(c, [[12, -9], [23, 0], [12, 9]], z[2], 6); });
                        if (i) Skin.at0(c, hx, hy, v ? (z[1] * 0 + Math.PI * 0) : -Math.PI / 2, 1.05, function () { c.translate(-20, -20); boatArt(c); }); else { Skin.circ(c, hx, hy, 17); c.fillStyle = '#ffd9b0'; c.fill(); c.strokeStyle = '#e58a2b'; c.lineWidth = 4; c.stroke(); Skin.circ(c, hx, hy, 6); c.fillStyle = '#e58a2b'; c.fill(); } });
                });
            });
                T.setTip(P.name + '：' + (flipBoth(level) ? '連上下也是反的！' : '手指往右，船往左'));
                meta();
                /* 時間限制（V1.58.0）：kit.countdown 讓時間橫條由左向右增長；時間到還沒走到終點就結束 */
                var id = lvId;
                if (hazards.length) my.loop(function () {                  /* 干擾物會動；停著不動的球也會被撞到 */
                    if (id !== lvId || state !== 'play') return false;
                    var t = hzNow(); moveHazards(t);
                    if (hitHazard(ball, hazards, t)) { bump(false, true); return false; }
                });
                cd = kit.countdown(my, T.time, TIME_S * 1000, function () { if (id === lvId && state === 'play') bump(true); });
                /* 主控台印出這關的實際數值（半寬、彎數、增益、手指容許誤差），方便驗證難度 */
                try { console.info('[左右顛倒] 第 ' + level + ' 關：' + P.name + '、通道半寬 ' + hw.toFixed(1) + 'px、增益 ' + gainFor(level).toFixed(2) + '、上下' + (flipBoth(level) ? '也反' : '正常') + '、手指容許誤差約 ±' + ((hw - BALL_R) / gainFor(level)).toFixed(1) + 'px'); } catch (e) { }
            }

            /* 碰牆：一次就結束（球出了通道的那一下通道會閃紅，稍後顯示結算） */
            function bump(timeout, hazard) {
                state = 'bump'; if (cd) cd.stop();       /* 時間橫條停在原地（時間到的話就是整條紅色） */
                if (timeout === true) T.setTip('時間到了');
                Sfx.play('bad');                        /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
                svg.classList.add('mirror-svg--bump');  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
            if (fxOn) { var o = Skin.sv(svg), px = o.x + ball.x * o.k, py = o.y + ball.y * o.k; if (timeout !== true) { Skin.fx().burst('drop', px, py, { n: 34, cs: ['#ffffff', '#a9e6f5', '#5cc3d6'], s: [6, 14], v: [150, 430], ang: -Math.PI / 2, spread: 2.4, g: 800, life: [0.6, 1.2] }); boat.classList.add('mirror-boat--sink'); } lion(false, px); }          // 撞到岸：翻船、濺起水花、舞獅哭
                meta();
                kit.timedOut(timeout === true); my.after(kit.endWait(700), function () {
                    var back = kit.resumeFrom(level);
                    kit.result(root, {                  /* kit.result：顯示結算卡片（成績、評語、再玩一次…），並自動記最佳紀錄、送世界排行榜 */
                        score: cleared,        /* 世界排行榜成績（跟 setBest 存的同一個數字） */
                        num: cleared + ' 關', label: cleared >= 8 ? '腦袋轉得真快！' : (cleared >= 4 ? '適應得不錯！' : '再試一次，會更順！'),
                        lines: ['第 ' + level + (timeout === true ? ' 關時間到了，還沒走到終點' : (hazard === true ? ' 關撞到障礙物了' : ' 關碰到牆了'))], isNew: newRec, sfx: cleared >= 5 ? 'win' : 'fail', onAgain: function () { round(1); },
                        resume: { level: back, run: function () { round(back); } }
                    });
                });
            }
            /* 到達終點：過關 */
            function win() {
                state = 'clear'; if (cd) cd.stop(); T.time.clear();
                cleared = level;
                if (Reaction.setBest(ID, cleared, function (v, b) { return v > b; })) newRec = true;
                goalEl.classList.add('mirror-goal--ok');
            if (fxOn) { var o = Skin.sv(svg), e = pts[pts.length - 1], px = o.x + e.x * o.k, py = o.y + e.y * o.k; boat.style.opacity = 0; lion(true, px); Skin.fx().burst('heart', px, py - 30, { n: 14, cs: ['#ff8fa3', '#ffd84d', '#ffffff'], s: [10, 17], v: [120, 340], life: [0.8, 1.4] }); Skin.fx().rain('petal', { n: 30, cs: ['#ffc4d8', '#ffffff'] }); }          // 靠岸：舞獅比 YA、蓮花瓣飄下來
                Sfx.play('win');
                level++;
                meta();
                kit.passCard(my, { level: cleared, host: root, hold: NEXT_MS }, startLevel);
            }
            /* 移動球：分成很多小步檢查，避免手指移動很快時「穿牆」而沒偵測到 */
            /* 球移到新位置：沿途取樣檢查，避免快速滑動「穿牆」 */
            function moveBall(nx, ny) {
                /* steps：依移動距離切成每 4px 一步（Math.ceil 無條件進位） */
                var steps = Math.max(1, Math.ceil(Math.sqrt((nx - ball.x) * (nx - ball.x) + (ny - ball.y) * (ny - ball.y)) / 4));  /* Math.ceil：無條件進位成整數 */
                var sx = ball.x, sy = ball.y;
                for (var i = 1; i <= steps; i++) {
                    var x = sx + (nx - sx) * i / steps, y = sy + (ny - sy) * i / steps;
                    var p = { x: x, y: y };
                    /* 任何一步離開通道就是碰牆 */
                    if (!inCorridor(p, pts, hw)) { setBall(x, y); bump(); return; }
                    if (hazards.length && hitHazard(p, hazards, hzNow())) { setBall(x, y); bump(false, true); return; }
                    var g = pts[pts.length - 1];
                    /* 任何一步進入終點圈就是過關 */
                    if (Math.sqrt((x - g.x) * (x - g.x) + (y - g.y) * (y - g.y)) <= GOAL_R) { setBall(x, y); win(); return; }
                }
                setBall(nx, ny);
            }

            /* 手指控制：這是「相對控制」——球的移動量＝手指移動量（經過映射），手指落在哪裡不重要 */
            var drag = null;
            field.addEventListener('pointerdown', function (e) {  /* 指標事件（pointer）：手指與滑鼠通用，分成按下、移動、放開三種 */
                if (state !== 'play' || drag) return;
                e.preventDefault();                     /* preventDefault：取消瀏覽器的預設動作（例如拖曳時的捲動、文字選取） */
                try { field.setPointerCapture(e.pointerId); } catch (err) { }  /* setPointerCapture：手指移出元素範圍後，仍然持續收到這個元素的移動事件（拖曳才不會中斷） */
                var p = kit.localPt(e, field);
                /* 記下手指按下的位置 fx,fy 與球當時的位置 bx,by */
                drag = { id: e.pointerId, fx: p.x, fy: p.y, bx: ball.x, by: ball.y };
                ghost.setAttribute('cx', p.x); ghost.setAttribute('cy', p.y);
            });
        if (fxOn) field.style.backgroundImage = 'url(' + Skin.sprite('mirror-pond', 472, 600, pondArt, 1.5) + ')';
            /* 手指移動 */
            field.addEventListener('pointermove', function (e) {
                if (!drag || e.pointerId !== drag.id) return;
                /* getCoalescedEvents：取回被瀏覽器合併掉的中間點，快速移動時也不會漏掉 */
                var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
                var list = evs && evs.length ? evs : [e];
                for (var k = 0; k < list.length && state === 'play'; k++) {
                    /* mapDelta：把手指位移換成球的位移（左右顛倒） */
                    var p = kit.localPt(list[k], field), m = mapDelta(level, p.x - drag.fx, p.y - drag.fy);
                    ghost.setAttribute('cx', p.x); ghost.setAttribute('cy', p.y);
                    moveBall(drag.bx + m.x, drag.by + m.y);
                }
            });
            /* 放開手指：球停在原地，再按下去從目前位置繼續 */
            function endDrag(e) { if (drag && e.pointerId === drag.id) { drag = null; if (ghost) { ghost.setAttribute('cx', -100); } } }
            field.addEventListener('pointerup', endDrag);
            field.addEventListener('pointercancel', endDrag);

            /* G.debug：測試用後門，solve 可以用真的 PointerEvent 反推手指軌跡讓球走到終點 */
            G.debug = {
                state: function () { return { level: level, state: state, cleared: cleared, ball: { x: ball.x, y: ball.y }, pts: pts, hw: hw, shape: shape, hazards: hazards.length }; },
                /* 用真的 PointerEvent 讓球沿著中心線走到終點（反推手指要怎麼動）*/
                solve: function () {
                    var rect = field.getBoundingClientRect(), sc = rect.width / FW;  /* getBoundingClientRect：取得元素在螢幕上的位置與大小（算點擊位置、版面用） */
                    var fx = rect.left + 60 * sc, fy = rect.top + 60 * sc, pid = 31;
                    hazards = [];                                              /* 測試用：一鍵解開時不算干擾物 */
                    field.dispatchEvent(new PointerEvent('pointerdown', { clientX: fx, clientY: fy, bubbles: true, cancelable: true, pointerId: pid }));
                    var cx = 0, cy = 0, flip = flipBoth(level), g = gainFor(level);
                    var path = pts;                     /* 過關後 pts 會換成下一關的，所以先記住這一關的 */
                    for (var i = 1; i < path.length && pts === path && state === 'play'; i++) {
                        var segLen = Math.sqrt(Math.pow(path[i].x - path[i - 1].x, 2) + Math.pow(path[i].y - path[i - 1].y, 2)), n = Math.max(1, Math.ceil(segLen / 6));
                        for (var k = 1; k <= n && state === 'play'; k++) {
                            var tx = path[i - 1].x + (path[i].x - path[i - 1].x) * k / n - path[0].x, ty = path[i - 1].y + (path[i].y - path[i - 1].y) * k / n - path[0].y;
                            /* 球位移 = (−dx·g, ±dy·g) → 手指位移 = (−tx/g, ±ty/g) */
                            cx = -tx / g; cy = (flip ? -ty : ty) / g;
                            field.dispatchEvent(new PointerEvent('pointermove', { clientX: fx + cx * sc, clientY: fy + cy * sc, bubbles: true, cancelable: true, pointerId: pid }));
                        }
                    }
                    field.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: pid }));
                    return state;
                },
                wall: function () {     /* 讓球直接穿出通道（往左大幅度拖）*/
                    var rect = field.getBoundingClientRect(), sc = rect.width / FW, pid = 32;
                    field.dispatchEvent(new PointerEvent('pointerdown', { clientX: rect.left + 100, clientY: rect.top + 100, bubbles: true, cancelable: true, pointerId: pid }));
                    field.dispatchEvent(new PointerEvent('pointermove', { clientX: rect.left + 100 + 300 * sc, clientY: rect.top + 100, bubbles: true, cancelable: true, pointerId: pid }));
                    field.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: pid }));
                    return state;
                }
            };
            /* 開場等 400 毫秒再開始第一關 */
            my.after(400, startLevel);
        }

        /* V1.34.0：從「個人最佳關卡 − 5」開始（沒玩過就是第 1 關），見 kit.enter（reaction_kit.js） */

        kit.enter(ID, round);
    }

    /* ═══ 主題外觀（V1.73）：划著小船倒著走 ═══ 通道是池塘裡的水道，小雞划著小船；船臉朝後划，所以方向是反的。 */
    var SKIN = {
        ink: 'dark', flat: true,
        bg: function (x, W, H) { var S = Skin, i; x.fillStyle = '#e4f3cf'; x.fillRect(0, 0, W, H); S.side(function () { [[16, 60], [W - 18, 92], [14, H - 12], [W - 20, H - 14]].forEach(function (q, i) { S.flower(x, q[0], q[1], 9, ['#ffffff', '#ffd95a', '#ff9fb5'][i % 3], 5, '#f2a93b'); }); }); void i; }
    };
    /* 池塘：睡蓮葉和蓮花（鋪在水道底下，水道會蓋過去） */
    function pondArt(x, w, h) {
        /* 池塘是配角：淡淡的水色＋淡彩的睡蓮葉（排得鬆一點，不要跟水道搶） */
        var S = Skin, r = S.rnd(17), i; x.fillStyle = '#d5ece2'; x.fillRect(0, 0, w, h);
        S.side(function () { for (i = 0; i < 30; i++) { var px = (i % 5 + 0.2 + r() * 0.6) * w / 5, py = (Math.floor(i / 5) + 0.2 + r() * 0.6) * h / 6, q = 17 + r() * 13, a = r() * 6.28; x.beginPath(); x.moveTo(px, py); x.arc(px, py, q, a + 0.3, a + 5.98); x.closePath(); S.box(x, '#7cc46a', 4); if (i % 5 === 2) S.flower(x, px, py, 9, '#ff9fc0', 6, '#ffd95a'); } });
    }
    /* 小船（船頭朝上，直徑約 32，中心在 20,20）＋小雞 */
    function boatArt(x) { var S = Skin; x.beginPath(); x.moveTo(20, 2); x.bezierCurveTo(33, 8, 34, 26, 28, 37); x.lineTo(12, 37); x.bezierCurveTo(6, 26, 7, 8, 20, 2); x.closePath(); S.box(x, '#ef7d3c', 3.2); S.circ(x, 20, 21, 9.6); S.box(x, '#ffd84d', 2.4); [-1, 1].forEach(function (d) { S.circ(x, 20 + d * 3.8, 19.5, 1.7); x.fillStyle = '#33241a'; x.fill(); }); S.poly(x, [[17, 22.5], [23, 22.5], [20, 26.5]]); x.fillStyle = '#f0872a'; x.fill(); }
    function dockArt(x, w) { var S = Skin, c = w / 2; x.save(); S.circ(x, c, c, c - 3); x.clip(); S.wood(x, 0, 0, w, w, { c: '#e2b275', n: 4, seed: 3 }); x.restore(); S.circ(x, c, c, c - 3); S.edge(x, 5); }
    function rockArt(x, w) { var S = Skin, c = w / 2; S.circ(x, c, c, c - 1.6); S.box(x, '#b3b1a8', 3.2); S.shine(x, c * 0.68, c * 0.6, c * 0.22, c * 0.13, -0.5); }
    function crabbyArt(x, w) { var S = Skin, c = w / 2; S.circ(x, c, c, c - 1.6); S.box(x, '#f0574a', 3.2); [-1, 1].forEach(function (d) { S.circ(x, c + d * c * 0.36, c * 0.8, c * 0.26); x.fillStyle = '#fff'; x.fill(); S.circ(x, c + d * c * 0.33, c * 0.84, c * 0.14); x.fillStyle = '#241410'; x.fill(); }); x.beginPath(); x.arc(c, c * 1.6, c * 0.32, Math.PI * 1.15, Math.PI * 1.85); x.strokeStyle = S.INK; x.lineWidth = 2; x.stroke(); }
    function turtleArt(x, w) { var S = Skin, c = w / 2; S.circ(x, c, c, c - 1.6); S.box(x, '#4b9fdc', 3.2); S.star(x, c, c, c * 0.52, 6, 0.86, 0); S.box(x, '#8fcbf2', 2); }
    var HZ_ART = { rock: rockArt, runner: crabbyArt, crosser: turtleArt };
    /* 過關、失敗：請吉祥物舞獅出場 */
    function lion(pass, px) {
        if (!window.Skin || !window.Mascot) return;
        var fx = Skin.fx(); Reaction.kit.ownLion(fx, { x: px < fx.W / 2 ? fx.W - 84 : 84, y: fx.H - 8, h: 176, moods: ['yeah'] });
    }
    /* ═══ 主題外觀結束 ═══ */

    /* 遊戲身分證 */
    var G = {
        skin: SKIN,                       // 主題外觀（背景與文字顏色；js/skin.js）
        id: ID,
        name: '左右顛倒',
        rule: '**手指往右，小船卻往左**（左右是反的）。拖動手指，帶小船沿著彎彎曲曲的水道划到終點碼頭。**碰到岸就結束**！水道有 S 型、螺旋、迴紋針…越後面越窄，**第 8 關起上下也反**。路上還會出現**小石頭、沿著岸邊跑的紅球怪、十字木槳、橫越水道的藍烏龜**，撞到一樣結束。每一關限時 1 分鐘。',
        mount: mount,
        /* 世界排行榜的成績規格 */
        score: SCORE,
        /* test 匯出純函式給 Node 自動測試 */
        test: { hwFor: hwFor, bendsFor: bendsFor, gainFor: gainFor, flipBoth: flipBoth, mapDelta: mapDelta, distSeg: distSeg, distToPolyline: distToPolyline, turnDeg: turnDeg, typeFor: typeFor, shapeHw: shapeHw, serpentRows: serpentRows, resample: resample, makePath: makePath, inCorridor: inCorridor, makeHazards: makeHazards, shapesAt: shapesAt, hitHazard: hitHazard, countFor: countFor, PEBBLE: PEBBLE, RUNNER: RUNNER, MILL: MILL, CROSSER: CROSSER, PASS_W: PASS_W, SHAPES: SHAPES, HW_START: HW_START, HW_END: HW_END, GAIN_START: GAIN_START, GAIN_END: GAIN_END, LANE_GAP: LANE_GAP, SAMPLE_PX: SAMPLE_PX, MARGIN_Y: MARGIN_Y, GOAL_R: GOAL_R, FLIP_BOTH_FROM: FLIP_BOTH_FROM, BALL_R: BALL_R, RAMP_LEVELS: RAMP_LEVELS }
    };
    /* 登記到遊戲清單 */
    Reaction.register(G);
})();
