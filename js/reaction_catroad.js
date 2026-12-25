/* ═══════════════════════════════════════════════════════════════════
   reaction_catroad.js — 秒反應・貓咪走山路（原企劃「016 電流急急棒」的復活版）
   樣式：css/games/reaction_catroad.css（這款專屬的 class 一律以「catroad-」開頭；共用元件在 css/reaction_common.css）
   一隻貓咪走在寬窄不一、彎彎曲曲的山路上，兩側是斷崖與岩漿，掉下去就結束。
   貓咪的上下位置固定在畫面下方三分之一，下方的橫桿可以左右拖曳決定貓咪的位置；
   山路會一直往下捲動（看起來就像貓咪一直往前走）。成績＝撐了幾秒（越久越好）。
   ───────────────────────────────────────────────────────────────────
   【難度（隨「撐過的秒數」線性變難，到 T_RAMP 秒到頂；數值以下面的參數區為準）】
   · 捲動速度 SPEED（V1.63.0 玩家意見：後面不要只是拼速度，放慢）；
   · 山路半寬 HW（路越來越窄），寬度會忽寬忽窄（變化幅度 WVAR）；
   · 彎曲程度 SLOPE：路的中心線橫向斜率上限，每一段直線的長度 SEG（轉彎越來越密）。
   · 前 GRACE_S 秒是一段筆直的寬路，讓玩家先抓到手感。
   · 落石區（V1.68 玩家意見：不要故意把路縮窄，改成放障礙物）：每隔一段路（ALLEY_GAP），路的一邊放大石頭，
     可走的寬度剩下路寬的 ALLEY_RATIO（不會窄於貓咪）。路寬本身只做長波長的平滑起伏，邊緣是圓滑的弧線。
   【怎麼做的】山路是一串「每 STEP px 一個取樣點」（中心 c、半寬 hw）；捲動到哪、取樣點就往前補到哪，
   補的時候用「當時的難度」決定下一點的斜率與寬度，所以一個計時器就能決定整條路的難度。
   貓咪的橫向位置＝橫桿旋鈕的位置（1：1），不做任何延遲；判定＝貓咪中心離山路中心線超過半寬。
   測試（t_catroad.js）有一個「完美機器人」：用有限的橫向速度跟著中心線走，證明最難的設定下仍然走得過去。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    /* 新手導讀：整個檔案包在 (function () { ... })(); 裡（叫「立即執行函式」），裡面的變數都是這個檔案私有的，不會跟別的遊戲檔案的同名變數打架。
       檔案由上往下大致分成：① 參數區（標題寫著可以自己調整的參數：難度、秒數、文字大多在這）；② 純函式（只做計算、不碰畫面：出題、判斷對錯，單元測試直接測它們）；③ 畫面（mount 是進場、setup 是每一關開始時呼叫，負責把畫面建出來並處理點擊）。
       最後的 Reaction.register(G) 把這款遊戲「登記」給選單（沒有這行，選單就看不到它）。'use strict' 是嚴格模式：打錯變數名稱會直接報錯，而不是默默建立新變數。
       這款遊戲的代號是 'catroad'：選單、成績、存檔都靠它；樣式在 css/games/reaction_catroad.css，裡面的 class 名稱一律以 catroad- 開頭。 */
    'use strict';

    var ID = 'catroad';                                 /* 這款遊戲的代號：選單、成績、存檔、CSS class 前綴都用它 */
    var SCORE = { better: 'max', decimals: 4, format: '{v} 秒', label: '撐過時間', min: 1, max: 600 };  /* 成績規格：better（max＝越大越好、min＝越小越好）、decimals 小數位數、format 顯示格式、label 名稱、min／max 合理範圍（超出範圍的成績不會送排行榜） */
    var h = UI.h, kit = Reaction.kit;                   /* h：建立網頁元素的小工具；kit：闖關遊戲共用的工具箱 */

    /* ═══ 可以自己調的參數 ═══ */
    var T_RAMP = 90;                    /* 難度升到頂要幾秒 */
    var SPEED = [110, 200];             /* 山路往下捲動的速度（px／秒） */
    var HW = [90, 32];                  /* 山路的半寬（px） */
    var SLOPE = [0.35, 0.90];           /* 中心線橫向斜率上限（橫向 px ／ 前進 px） */
    var SEG = [220, 120];              /* 一段直線大約多長（前進 px） */
    var WVAR = [0.12, 0.20];            /* 寬度忽寬忽窄的幅度（±比例） */
    var ALLEY_FIRST = 900;                      /* 第一個落石區出現在走了多少 px 之後 */
    var ALLEY_GAP = [720, 420];                 /* 兩個落石區之間的路段長度（px）：一開始 → 到頂 */
    var ALLEY_LEN = [1.5, 5];                   /* 落石區長度＝貓咪高度的幾倍 */
    var ALLEY_RATIO = [0.5, 0.8];               /* 落石區裡剩下可走的寬度是路寬的幾成（石頭占掉其餘的） */
    var ROCK_RY = [15, 34];                     /* 石頭上下方向的半徑範圍（px） */
    var SLOPE_RATE = 0.035;                     /* 每一步斜率最多改變多少（越小轉彎越圓滑） */
    var WAVE_LEN = [260, 460];                  /* 路寬忽寬忽窄一次的長度範圍（px）：長一點，邊緣才是平滑的弧線 */
    var ALLEY_LEAD = 130;               /* 進窄巷前幾 px 開始把彎度放緩 */
    var ALLEY_SLOPE = 0.3;              /* 窄巷裡中心線斜率上限 */
    var GRACE_S = 2.0;                  /* 一開始筆直寬路的秒數 */
    var STEP = 6;                       /* 山路取樣點的間距（前進 px） */
    var CAT_R = 15;                     /* 貓咪半徑（畫面） */
    var CAT_H = 2 * CAT_R + 10;         /* 貓咪高度（耳朵尖到下巴，px） */
    var ALLEY_MIN_HW = CAT_R + 6;               /* 石頭旁邊至少留這麼寬（的一半） */
    var EDGE_PAD = 20;                  /* 山路離畫面左右邊緣至少多遠 */
    var CAT_Y = 0.7;                    /* 貓咪在山路畫面的垂直位置（從上算的比例；0.7＝下方三分之一的上緣附近） */
    var BAR_H = 78;                     /* 橫桿區高度 */

    /* ═══ 純函式（也給 Node 測試用）═══ */
    function prog(t) { return Math.min(1, Math.max(0, t / T_RAMP)); }
    function lerp(a, b, p) { return a + (b - a) * p; }
    /* 第 t 秒的難度 */
    function difficulty(t) {
        var p = prog(t);
        return { speed: lerp(SPEED[0], SPEED[1], p), hw: lerp(HW[0], HW[1], p), slope: lerp(SLOPE[0], SLOPE[1], p), seg: lerp(SEG[0], SEG[1], p), wvar: lerp(WVAR[0], WVAR[1], p), p: p };
    }
    /* 新的一條山路：W＝畫面寬；rand＝亂數函式 */
    function newRoad(W, rand) {
        var d = difficulty(0);
        return { W: W, rand: rand || Math.random, pts: [{ c: W / 2, hw: d.hw, k: 1 }], c: W / 2, slope: 0, tslope: 0, segLeft: 0, n: 0, hwBase: d.hw, wave: { from: 0, to: 360, a: 0, b: 0 }, alley: null, nextAlley: ALLEY_FIRST, alleys: [], rocks: [] };
    }
    /* 開一個新的窄巷：{ from 起點距離, to 終點距離, ratio 寬度倍率 }。越後面可以抽到越窄、越長的 */
    function newAlley(from, p, rand) {
        var ratio = kit.randFloat(lerp(ALLEY_RATIO[1] - 0.1, ALLEY_RATIO[0], p), ALLEY_RATIO[1], rand);
        var len = CAT_H * kit.randFloat(ALLEY_LEN[0], lerp((ALLEY_LEN[0] + ALLEY_LEN[1]) / 2, ALLEY_LEN[1], p), rand);
        return { from: from, to: from + len, ratio: ratio, side: rand() < 0.5 ? -1 : 1, rx: 0, next: from + ROCK_RY[1] };
    }
    /* 路寬的忽寬忽窄：每 WAVE_LEN px 換一個目標值，中間用餘弦曲線平滑接過去（回傳 −1～1） */
    function waveAt(road, s) {
        var w = road.wave;
        while (s > w.to) { var len = kit.randFloat(WAVE_LEN[0], WAVE_LEN[1], road.rand); w.a = w.b; w.from = w.to; w.to += len; w.b = kit.randFloat(-1, 1, road.rand); }
        var u = Math.max(0, Math.min(1, (s - w.from) / (w.to - w.from)));
        return w.a + (w.b - w.a) * (1 - Math.cos(Math.PI * u)) / 2;
    }
    function extendRoad(road, sTarget, t) {
        var rand = road.rand, W = road.W;
        while ((road.pts.length - 1) * STEP < sTarget) {
            var s = road.pts.length * STEP, tt = t;
            var d = difficulty(tt);
            if (tt < GRACE_S * 1 && s < 360) {          /* 一開始那一段筆直寬路 */
                road.pts.push({ c: W / 2, hw: HW[0] });
                continue;
            }
            if (road.segLeft <= 0) {
                road.tslope = kit.randFloat(-d.slope, d.slope, rand);
                road.segLeft = d.seg * kit.randFloat(0.7, 1.3, rand);
            }
            road.segLeft -= STEP;
            if (!road.alley && s >= road.nextAlley - ALLEY_LEAD) { road.alley = newAlley(road.nextAlley, d.p, rand); road.alleys.push(road.alley); }
            if (road.alley && s > road.alley.to) { road.nextAlley = road.alley.to + lerp(ALLEY_GAP[0], ALLEY_GAP[1], d.p) * kit.randFloat(0.75, 1.25, rand); road.alley = null; }
            var hw = Math.max(HW[1] * 0.7, d.hw * (1 + d.wvar * waveAt(road, s)));
            var lo = hw + EDGE_PAD, hi = W - hw - EDGE_PAD;
            /* 快撞到畫面邊緣時提早轉彎（照現在的斜率煞車需要的距離），彎道才是圓的 */
            var brake = road.slope * road.slope / (2 * SLOPE_RATE) * STEP + STEP * 2;
            if (road.slope > 0 && road.c + brake > hi) { road.tslope = -Math.abs(road.tslope || d.slope); road.segLeft = d.seg; }
            if (road.slope < 0 && road.c - brake < lo) { road.tslope = Math.abs(road.tslope || d.slope); road.segLeft = d.seg; }
            var cap = road.alley ? Math.min(d.slope, ALLEY_SLOPE) : d.slope;
            var diff = Math.max(-cap, Math.min(cap, road.tslope)) - road.slope;
            road.slope += Math.max(-SLOPE_RATE, Math.min(SLOPE_RATE, diff));
            road.slope = Math.max(-d.slope, Math.min(d.slope, road.slope));
            road.c = Math.max(lo, Math.min(hi, road.c + road.slope * STEP));
            road.pts.push({ c: road.c, hw: hw });
            /* 落石：落石區裡每隔一段在同一側的路邊放一顆大石頭 */
            var a = road.alley;
            if (a && s >= a.next && s <= a.to) {
                var rx = Math.max(10, Math.min(2 * hw * (1 - a.ratio), 2 * hw - 2 * ALLEY_MIN_HW));
                var ry = Math.max(ROCK_RY[0], Math.min(ROCK_RY[1], rx * 0.7));
                road.rocks.push({ s: s, x: road.c + a.side * hw, rx: rx, ry: ry, side: a.side });
                a.rx = Math.max(a.rx, rx);
                a.next = s + ry * 2.4;
            }
        }
        return road;
    }
    function roadAt(road, s) {
        var f = Math.max(0, s) / STEP, i = Math.floor(f), u = f - i;
        var a = road.pts[Math.min(i, road.pts.length - 1)], b = road.pts[Math.min(i + 1, road.pts.length - 1)];
        return { c: a.c + (b.c - a.c) * u, hw: a.hw + (b.hw - a.hw) * u };
    }
    function fallen(road, s, x) { var r = roadAt(road, s); return Math.abs(x - r.c) > r.hw; }
    /* 貓咪中心有沒有撞進石頭（石頭是橢圓形） */
    function rockHit(road, s, x) {
        var list = road.rocks || [];
        for (var i = list.length - 1; i >= 0; i--) {
            var r = list[i], dy = (s - r.s) / r.ry, dx = (x - r.x) / r.rx;
            if (dx * dx + dy * dy < 1) return true;
        }
        return false;
    }
    /* 最安全的走法：平常走中間，落石區走到石頭另一邊的空位中間（測試的機器人與 debug 用） */
    function safeX(road, s) {
        var x = roadAt(road, s).c, list = road.alleys || [];
        for (var i = 0; i < list.length; i++) { var a = list[i]; if (s >= a.from - ALLEY_LEAD && s <= a.to + ROCK_RY[1]) return x - a.side * a.rx / 2; }
        return x;
    }
    function rating(sec) {
        if (sec >= 90) return '山路之王！';
        if (sec >= 60) return '貓咪大師！';
        if (sec >= 30) return '走得真穩！';
        if (sec >= 15) return '不錯喔！';
        return '再試一次，路會越來越窄！';
    }

    /* mount：選單按下這款遊戲時會呼叫它。把「單回合計時」的流程（開始、計時、結算、最佳紀錄）交給共用骨架 kit.single，我們只提供 setup（怎麼畫）、rating（評語）等小零件。 */
    function mount(root, ctx) {
        kit.single(root, ctx, {
            id: ID, G: G, better: 'max', max: SCORE.max,
            title: '拖曳下方毛線球，讓貓咪一直走在山路上，不要掉進岩漿',
            numText: function (v) { return v.toFixed(4) + ' 秒'; },
            rating: rating,
            sfx: function (v) { return v >= 30 ? 'perfect' : (v >= 15 ? 'win' : 'fail'); },
            stageClass: 'catroad-stage',
            setup: setup
        });
    }

    function cssVar(name, fallback) {
        var v = window.getComputedStyle(document.documentElement).getPropertyValue(name);
        return (v && v.trim()) || fallback;
    }

    /* setup(api)：每一關開始時呼叫一次，負責出題並把這一關的畫面建出來。api 是共用骨架給的工具：api.stage（這一關的畫面容器）、api.level（第幾關）、
       api.after（延遲執行，換關後自動作廢）、api.timer（倒數計時）、api.pass／api.fail（過關／失敗）。 */
    function setup(api) {
        var stage = api.stage, my = api.my;
        var W = stage.clientWidth || 472, H = stage.clientHeight || 640;
        var CH = H - BAR_H - 8;                                        /* 山路畫面高度 */
        var road = newRoad(W, api.rand), YC = Math.round(CH * CAT_Y);   /* 貓咪的畫面 y */
        var dpr = Math.min(2, window.devicePixelRatio || 1);
        var cv = h('canvas', { 'class': 'catroad-canvas' });
        cv.width = Math.round(W * dpr); cv.height = Math.round(CH * dpr);  /* Math.round：四捨五入成整數 */
        cv.style.width = W + 'px'; cv.style.height = CH + 'px';
        stage.appendChild(cv);                          /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
        var g = cv.getContext('2d');
        g.scale(dpr, dpr);
        var timeEl = h('div', { 'class': 'catroad-time', text: '0.0000 秒' });
        stage.appendChild(timeEl);

        /* 橫桿 */
        var bar = h('div', { 'class': 'catroad-bar' }), knob = h('div', { 'class': 'catroad-knob' });
        bar.appendChild(h('div', { 'class': 'catroad-track' })); bar.appendChild(knob);
        bar.style.top = (CH + 8) + 'px'; bar.style.height = BAR_H + 'px';
        stage.appendChild(bar);
        var KR = 30, catX = W / 2, dragging = null, hint = null;
        function paintKnob() { knob.style.left = (catX - KR) + 'px'; }
        paintKnob();
        knob.style.backgroundImage = 'url(' + Skin.sprite('cat-yarn', 60, 60, yarn, 2) + ')';
        function setFromPointer(e) { var p = kit.localPt(e, bar); catX = kit.clamp(p.x, KR, W - KR); paintKnob(); }  /* kit.clamp(值, 最小, 最大)：把數值限制在範圍內（太小就取最小、太大就取最大） */

        /* 顏色（從 css/theme.css 的變數讀，canvas 沒辦法直接用 var()） */
        var C = {
            lava1: cssVar('--cr-lava-1', '#D9421F'), lava2: cssVar('--cr-lava-2', '#F4A53A'), cliff: cssVar('--cr-cliff', '#5B4630'),
            road: cssVar('--cr-road', '#C9B58A'), edge: cssVar('--cr-road-edge', '#8A6F43'), rock: cssVar('--cr-rock', '#6E6A66'), rockHi: cssVar('--cr-rock-hi', '#A8A29A'), cat: cssVar('--cr-cat', '#F3B24F'), ink: cssVar('--cr-cat-ink', '#4A3B1E')
        };
        /* 狀態 */
        var FALL_S = 1.6;                               /* 掉下去之後，過幾秒才跳出結算（留時間讓舞獅出場） */
        var state = 'ready', t = 0, s = 0, last = null, tFall = 0, fallX = 0, crash = false;
        extendRoad(road, CH + 200, 0);
        /* 拼布磚做成可以重複貼的花紋（跟著山路一起往下捲） */
        var TL = makeTiles(dpr), patLava = g.createPattern(TL.lava, 'repeat'), patRoad = g.createPattern(TL.road, 'repeat'), catDir = 0, lastX = catX, mile = 0;
        function fillPat(pat, off) { g.save(); g.clip(); g.translate(0, off); g.scale(1 / dpr, 1 / dpr); g.fillStyle = pat; g.fillRect(0, (-off - 4) * dpr, W * dpr, (CH + 8) * dpr); g.restore(); }

        /* 畫一格：岩漿背景、山路、貓咪 */
        function draw(now) {
            /* 岩漿：直條漸層＋慢慢流動的亮帶 */
            /* 熔岩：紅橘色拼布，捲得比山路慢一點（看起來在比較深的地方），上面有一閃一閃的火光 */
            g.beginPath(); g.rect(0, 0, W, CH); fillPat(patLava, (s * 0.6) % LAVA_T);
            /* 山路：左邊緣往下、右邊緣往回，連成一個多邊形；畫面 y(s') ＝ YC − (s' − s) */
            var s0 = s - (CH - YC) - STEP, s1 = s + YC + STEP;
            extendRoad(road, s1 + STEP, t);
            var i0 = Math.max(0, Math.floor(s0 / STEP)), i1 = Math.min(road.pts.length - 1, Math.ceil(s1 / STEP));  /* Math.ceil：無條件進位成整數 */
            var i;
            g.beginPath();
            for (i = i0; i <= i1; i++) { var p = road.pts[i]; g.lineTo(p.c - p.hw, YC - (i * STEP - s)); }
            for (i = i1; i >= i0; i--) { var q = road.pts[i]; g.lineTo(q.c + q.hw, YC - (i * STEP - s)); }
            g.closePath();
            fillPat(patRoad, s % ROAD_T);
            g.lineWidth = 7; g.strokeStyle = Skin.INK; g.lineJoin = 'round';
            g.beginPath(); for (i = i0; i <= i1; i++) { var pa = road.pts[i]; g.lineTo(pa.c - pa.hw, YC - (i * STEP - s)); } g.stroke();
            g.beginPath(); for (i = i0; i <= i1; i++) { var pb = road.pts[i]; g.lineTo(pb.c + pb.hw, YC - (i * STEP - s)); } g.stroke();
            /* 窄巷的兩側塗成黃色，遠遠就看得到要變窄了 */
            /* 山路兩側往內 9px 各縫一道白線 */
            g.lineCap = 'round'; g.setLineDash([10, 9]); g.lineDashOffset = -(s % 19); g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 2.6;
            g.beginPath(); for (i = i0; i <= i1; i++) { var pe = road.pts[i]; g.lineTo(pe.c - pe.hw + 9, YC - (i * STEP - s)); } g.stroke();
            g.beginPath(); for (i = i0; i <= i1; i++) { var pf = road.pts[i]; g.lineTo(pf.c + pf.hw - 9, YC - (i * STEP - s)); } g.stroke();
            g.lineCap = 'butt';
            g.lineWidth = 3; g.strokeStyle = C.edge; g.setLineDash([14, 18]); g.lineDashOffset = -(s % 32);
            g.beginPath(); for (i = i0; i <= i1; i++) { var pc = road.pts[i]; g.lineTo(pc.c, YC - (i * STEP - s)); } g.stroke();
            g.setLineDash([]);
            (road.rocks || []).forEach(function (r) {
                var y = YC - (r.s - s);
                if (y < -60 || y > CH + 60) return;
                g.fillStyle = '#b9b2ac'; g.strokeStyle = Skin.INK; g.lineWidth = 5;
                g.beginPath(); g.ellipse(r.x, y, r.rx, r.ry, 0, 0, Math.PI * 2); g.fill(); g.stroke();
                /* 石頭：純色＋左上角一塊亮面 */
                g.fillStyle = '#d6d0ca';
                g.beginPath(); g.ellipse(r.x - r.rx * 0.25, y - r.ry * 0.3, r.rx * 0.45, r.ry * 0.35, -0.3, 0, Math.PI * 2); g.fill();
            });
            /* 貓咪 */
            drawCat(state === 'fall' ? fallX : catX, state === 'fall' ? YC + tFall * 60 : YC, state === 'fall' ? Math.max(0, 1 - tFall * 1.2) : 1);
        }
        function drawCat(x, y, k) {
            /* 從上面看的貓：往哪邊移動，身體就往哪邊轉一點；掉下去時打轉、縮小 */
            catDir += (Math.max(-0.5, Math.min(0.5, (x - lastX) * 0.09)) - catDir) * 0.25; lastX = x;
            g.save();
            Skin.cast.catBack(g, x, y, 0.9 * k, { t: state === 'ready' ? 0 : performance.now(), dir: state === 'fall' ? tFall * 9 : catDir });
            g.restore();
        }

        /* 一步：用時間差推進；rAF 與備援計時器都會呼叫它（用時間差算，重複呼叫不會多走） */
        function step(now) {
            if (state !== 'run' && state !== 'fall') return;
            var dt = last == null ? 0 : Math.min(60, now - last);
            last = now;
            if (state === 'fall') {
                tFall += dt / 1000;
                draw(now);
                if (tFall >= FALL_S) { state = 'done'; finish(); }
                return;
            }
            var d = difficulty(t);
            t += dt / 1000; s += d.speed * dt / 1000;
            timeEl.textContent = t.toFixed(4) + ' 秒';   /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
            // 每走 10 秒鼓勵一下 = t.toFixed(4) + ' 秒';
            if (Math.floor(t / 10) > mile) { mile = Math.floor(t / 10); var o0 = Skin.at(cv); Skin.fx().burst('heart', o0.x + catX, o0.y + YC - 30, { n: 10, cs: ['#ff6f7a', '#ffd84d', '#ffffff'], s: [8, 14], v: [90, 260], ang: -Math.PI / 2, spread: 1.6, life: [0.7, 1.2] }); }
            var hitRock = rockHit(road, s, catX);
            if (hitRock || fallen(road, s, catX)) {
                state = 'fall'; tFall = 0; fallX = catX; crash = hitRock; Sfx.play('bad');  /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
                var o1 = Skin.at(cv), fx1 = Skin.fx(); lion();          // 掉進熔岩：火花噴上來；撞到石頭：眼冒金星
                if (crash) fx1.burst('star', o1.x + catX, o1.y + YC - 20, { n: 16, cs: ['#ffd84d', '#fff3b0'], s: [9, 16], v: [120, 330], g: 260, life: [0.8, 1.4] });
                else fx1.burst('drop', o1.x + catX, o1.y + YC, { n: 28, cs: ['#ff7a2a', '#ffd45a', '#e2401c'], s: [8, 16], v: [200, 520], ang: -Math.PI / 2, spread: 1.2, g: 900, life: [0.8, 1.4] });
                timeEl.classList.add('catroad-time--dead');  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
            }
            draw(now);
        }
        /* 這一局結束：算出成績並進入結算畫面 */
        function finish() {
            var passed = road.alleys.filter(function (a) { return a.to < s; }).length;  /* filter：只留下已經走完的窄巷 */
            api.finish(t, { lines: ['閃過 ' + passed + ' 個落石區', (crash ? '撞到石頭前' : '掉進岩漿前') + '一共走了 ' + Math.round(s) + ' px'] });
        }
        draw(0);

        /* 橫桿輸入 */
        bar.addEventListener('pointerdown', function (e) {  /* 指標事件（pointer）：手指與滑鼠通用，分成按下、移動、放開三種 */
            if (dragging != null || state === 'fall' || state === 'done') return;
            e.preventDefault();                         /* preventDefault：取消瀏覽器的預設動作（例如拖曳時的捲動、文字選取） */
            try { bar.setPointerCapture(e.pointerId); } catch (err) { }  /* setPointerCapture：手指移出元素範圍後，仍然持續收到這個元素的移動事件（拖曳才不會中斷） */
            dragging = e.pointerId; if (hint) { hint.remove(); hint = null; }
            setFromPointer(e);
        });
        bar.addEventListener('pointermove', function (e) { if (dragging === e.pointerId && state !== 'done') setFromPointer(e); });
        function endDrag(e) { if (dragging === e.pointerId) dragging = null; }
        bar.addEventListener('pointerup', endDrag); bar.addEventListener('pointercancel', endDrag);

        /* 開始：蓋一層「出發」遮罩（kit.startCover），按下才開始跑 */
        var cover = kit.startCover(stage, {             /* 「準備好了按開始」的遮罩：玩家按下才開始（計時從這時才算） */
            text: '拖曳下方毛線球，讓貓咪一直走在山路上。\n山路會慢慢變窄變彎，路邊還有擋路的大石頭，\n掉進岩漿或撞到石頭就結束！', btn: '出發',
            onStart: function () {
                state = 'run'; last = null; t = 0; s = 0; mile = 0;
                /* 開場示範：毛線球旁邊的左右箭頭跳動，貓咪左右也有一樣的箭頭＝「球往哪邊，貓就往哪邊」 */
                Skin.intro(my, 'catroad', 80, function (fx) { var o = Skin.at(stage); fx.play(1900, function (x, p) { if (dragging != null || state !== 'run') return false; Skin.arrowPair(x, o.x + catX, o.y + CH + 8 + BAR_H / 2, 44, p); Skin.arrowPair(x, o.x + catX, o.y + YC, 34, p, '#ffe27a'); }); });
                my.loop(function (now) { if (state === 'done') return false; step(now); });  /* my.loop(函式)：每個畫面更新（約每秒 60 次）就執行一次函式；函式回傳 false 就停止 */
                /* rAF 被暫停（分頁在背景）時每 40 毫秒補算一次 */
                (function again() { my.after(40, function () { if (state === 'run' || state === 'fall') { step(performance.now()); again(); } }); })();  /* performance.now()：高精度的時間（毫秒），計時用 */
                /* 操作提示（只在第一次進遊戲時）：手指＋箭頭，沿著橫桿左右移動 */
                if (kit.once('catroad.hint')) hint = kit.fingerHint(stage, { mode: 'drag', x: catX, y: CH + 8 + BAR_H / 2, dx: 110, dy: 0, text: '請往左右拖曳' });  /* kit.once(key)：同一個頁面只有第一次回傳 true（用來讓提示只出現一次） */
            }
        });

        /* 驗證用：solve＝讓貓咪跟著中心線「走」到指定秒數（機器人，橫向速度不限）再結束；wrong＝直接把貓咪移出山路 */
        function startNow() { if (state === 'ready') { cover.remove(); state = 'run'; last = null; t = 0; s = 0; } }
        G.debug = {
            state: function () { return { state: state, t: t, s: s, catX: catX }; },
            solve: function () {
                startNow();
                var target = 12, k = 0, now = performance.now();
                while (k++ < 2000 && state === 'run' && t < target) { now += 16; catX = kit.clamp(safeX(road, s), KR, W - KR); step(now); }
                if (state === 'run') { state = 'fall'; tFall = FALL_S; fallX = catX; step(now + 16); }
            },
            wrong: function () {
                startNow();
                catX = roadAt(road, s).c > W / 2 ? KR : W - KR;
                var k = 0, now = performance.now();
                while (k++ < 400 && state === 'run') { now += 16; step(now); }
                if (state === 'fall') { tFall = FALL_S; step(now + 16); }
            }
        };
    }

    /* ═══ 主題外觀（V1.73）：拼布山路與熔岩 ═══
       整個畫面像一床拼布被：山路是米色、淺綠的碎花布，兩側是紅橘色的熔岩布，中間用白線縫起來；貓咪從上面看，邊走邊搖尾巴。 */
    var SKIN = {
        ink: 'dark', flat: true,
        bg: function (x, W, H) { Skin.wood(x, 0, 0, W, H, { c: '#f7e9cf', line: '#e3cda8', n: 7, seed: 21 }); }
    };
    var LAVA_T = 192, ROAD_T = 144;                 /* 兩種拼布磚的邊長（px）：畫面捲動時重複貼 */
    var tiles = null;
    function makeTiles(k) {
        if (tiles) return tiles;
        var S = Skin;
        tiles = { lava: S.quiltTile(LAVA_T, LAVA_T, 96, ['#f08a5a', '#f39a62', '#ee8052', '#f6a868'], ['plain', 'dot'], 14, k, '#fbd9a0'), road: S.quiltTile(ROAD_T, ROAD_T, 72, ['#fdf1cf', '#f8ebc2', '#f3f0cc'], ['plain', 'plain', 'flower'], 6, k, '#e3cda8') };
        return tiles;
    }
    /* 毛線球：下方橫桿上的把手 */
    function yarn(x, w) { var S = Skin, c = w / 2, r = c - 4; S.circ(x, c, c, r); x.fillStyle = '#f0694a'; x.fill(); x.save(); x.clip(); x.lineWidth = 2.4; x.strokeStyle = '#ffc2ab'; for (var i = 0; i < 2; i++) for (var j = -4; j <= 4; j += 2) { x.beginPath(); x.save(); x.translate(c, c); x.rotate(i * 1.5 + 0.3); x.ellipse(0, j * 7, r * 1.1, r * 0.35, 0, Math.PI * 1.05, Math.PI * 1.95); x.restore(); x.stroke(); } x.restore(); S.circ(x, c, c, r); S.edge(x, 5); x.lineCap = x.lineJoin = 'round'; [[S.INK, 9], ['#ffffff', 4]].forEach(function (q) { x.strokeStyle = q[0]; x.lineWidth = q[1]; [-1, 1].forEach(function (d) { x.beginPath(); x.moveTo(c + d * 9, c - 7); x.lineTo(c + d * 16, c); x.lineTo(c + d * 9, c + 7); x.stroke(); }); }); }
    /* 吉祥物舞獅：掉下去或撞到石頭，跳出來嚇一跳、接著昏倒 */
    function lion() {
        if (!window.Skin || !window.Mascot) return;
        var fx = Skin.fx(); Reaction.kit.ownLion(fx, { x: 250, y: fx.H - 110, h: 230 });
    }
    /* ═══ 主題外觀結束 ═══ */

    /* 遊戲登記資料：id 代號、name 選單上的名稱、rule 玩法說明（**包起來的是粗體重點）、mount 進場函式、score 成績規格、test 給單元測試用的內部函式。 */
    var G = {
        skin: SKIN,                       // 主題外觀（背景與文字顏色；js/skin.js）
        id: ID,
        name: '貓咪走山路',
        rule: '貓咪走在彎曲的山路上，兩側是斷崖和岩漿。**拖曳下方的毛線球讓貓咪左右移動**，一直留在路上，**掉進岩漿或撞到石頭就結束**。山路會慢慢變窄變彎，還會**出現落石區**：大石頭占掉一邊的路，要趕快移到另一邊。成績是你撐了幾秒（秒數越多越好）。',
        mount: mount,
        score: SCORE,
        /* test：把內部函式與參數交給單元測試（test/reaction/ 底下的 t_*.js）使用，遊戲本身不會用到。 */
        test: {
            prog: prog, difficulty: difficulty, newRoad: newRoad, extendRoad: extendRoad, roadAt: roadAt, fallen: fallen,
            newAlley: newAlley, waveAt: waveAt, rockHit: rockHit, safeX: safeX, ROCK_RY: ROCK_RY, WAVE_LEN: WAVE_LEN, SLOPE_RATE: SLOPE_RATE, T_RAMP: T_RAMP, SPEED: SPEED, HW: HW, SLOPE: SLOPE, SEG: SEG, WVAR: WVAR, STEP: STEP, EDGE_PAD: EDGE_PAD, GRACE_S: GRACE_S,
            CAT_R: CAT_R, CAT_H: CAT_H, ALLEY_FIRST: ALLEY_FIRST, ALLEY_GAP: ALLEY_GAP, ALLEY_LEN: ALLEY_LEN, ALLEY_RATIO: ALLEY_RATIO, ALLEY_SLOPE: ALLEY_SLOPE, ALLEY_MIN_HW: ALLEY_MIN_HW
        }
    };
    /* 把這款遊戲登記給選單（沒有這行，選單就看不到它） */
    Reaction.register(G);
})();
