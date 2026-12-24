/* ═══════════════════════════════════════════════════════════════════
   reaction_dough.js — 秒反應・擀水餃皮（企劃 417；V1.68 改用麵團模擬）
   樣式：css/games/reaction_dough.css（這款專屬的 class 一律以「dough-」開頭）
   麵團計算：js/dough_sim.js（格點麵團：厚度、體積不變、太薄推不動）；畫面：WebGL2（js/glx.js），
   木桌、麵團、擀麵棍的畫法由原型 note/介面改版企劃/原型/dough.html 搬來。
   玩法：拖曳＝推擀麵棍，把麵皮推成虛線的形狀、大小也要對；三種粗細的棍子可以切換。按「完成」判定。
   ───────────────────────────────────────────────────────────────────
   · 吻合度：兩個形狀的中心對齊後，重疊面積 ÷ 合起來的面積（擀歪位置沒關係）。大小差：面積差幾 %。兩項都及格才過關。
   · 第 1、2 關目標是圓，第 TARGET_FROM 關起隨機：橢圓、三角、四方、菱形、星形、飛碟、「凸」、香蕉、菱角、元寶、不規則形。
   · 難度（線性，到 RAMP_LEVELS 關到頂）：及格線變嚴、麵團越硬（推得動的量變少）、一次帶動的範圍變窄、一開始的麵團變小。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    'use strict';
    var ID = 'dough';                                   /* 這款遊戲的代號：選單、成績、存檔、CSS class 前綴都用它 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 90 };
    var h = UI.h, kit = Reaction.kit;

    /* ═══ 可以自己調的參數 ═══ */
    var RAMP_LEVELS = 30;                       /* 幾關之後難度到頂 */
    var TIME_S = 90;                            /* 每一關的時間限制（秒）：時間到就用麵皮目前的樣子判定 */
    var FIT_MIN = [80, 87];                     /* 形狀吻合度及格線（%）：第 1 關 → 到頂 */
    var SIZE_MAX = [15, 8];                     /* 大小差上限（%）：第 1 關 → 到頂 */
    var START_SIZE = [0.6, 0.42];               /* 一開始麵團的面積占目標的比例：第 1 關 → 到頂 */
    /* ─── 麵團的物理性質：改完重新整理頁面就生效（計算的程式在 js/dough_sim.js）───
       「厚度」的單位：1＝麵皮剛好擀到題目大小時的平均厚度。 */
    var STIFF = [25, 60];                       /* 麵團的筋道（0 軟 → 100 硬）：第 1 關 → 到頂。越硬，棍子走一樣遠、麵皮跟得越少 */
    var SOFT = [18, 8];                         /* 帶動的範圍（越大，棍子旁邊的麵皮跟著動越多）：第 1 關 → 到頂 */
    var DOUGH = {
        gripSoft: 0.72,                         /* 筋道 0 的時候，棍子走 1 px 麵皮跟著走幾 px */
        gripPerStiff: 0.0058,                   /* 筋道每多 1，上面那個數字少多少（帶動力＝gripSoft − gripPerStiff × 筋道） */
        flat: 0.55,                             /* 厚度流平的速度 0～1：越大，厚的地方越快流向薄的地方 */
        press: 0.22,                            /* 棍子壓過去把麵皮壓平的力道（還要乘上 flat） */
        round: 0.25,                            /* 邊緣自動變圓滑的程度 0～1：越大，尖角越留不住 */
        back: 0,                                /* 回縮 0～1：放手後麵皮往回彈多少（0＝不回縮） */
        thinStop: 0.38,                         /* 棍子底下的厚度薄到這個值，就完全推不動 */
        thinFull: 0.78,                         /* 厚度在這個值以上，推得動的力道是 100%（兩者之間漸漸變小；要大於 thinStop） */
        thickMin: 0.2,                          /* 麵皮最薄可以到多薄 */
        thickMax: 6,                            /* 麵皮最厚可以到多厚 */
        stretchMin: 0.6,                        /* 推一小步，厚度最多變成原來的幾倍（變薄那一邊） */
        stretchMax: 1.5                         /* 推一小步，厚度最多變成原來的幾倍（堆厚那一邊） */
    };
    var CIRCLE_GAP = 4;                         /* 目標不是圓時，及格線至少比「整成圓的吻合度」高幾個百分點 */
    var FIT_CAP = 90;                           /* 吻合度及格線的上限（%） */
    var PINS = [                                /* 三種擀麵棍：r＝粗細（半徑）、len＝半長（px）、w/h＝按鈕上小圖示的大小 */
        { name: '細棍', r: 8, len: 45, w: 56, h: 6 },
        { name: '中棍', r: 15, len: 72, w: 76, h: 12 },
        { name: '粗棍', r: 25, len: 100, w: 100, h: 19 }
    ];
    var ROUND_PX = 10;                          /* 目標形狀的尖角磨圓半徑（px） */
    var N = 64, SAMPLE_R = 168;                 /* 描述目標形狀用：64 個方向的半徑（實際大小由模擬縮放成同樣面積） */
    var VIEW_W = 440, VIEW_H = 420;             /* 麵團那一塊（模擬座標）要放得進畫面的寬與高 */
    var TOP_UI = 112, BOTTOM_UI = 158;          /* 畫面上方提示＋讀數、下方兩排按鈕占掉的高度（px） */
    var MAX_LEVEL = 90;                         /* 最後一關 */
    var LIVE_LEVELS = 3;                        /* 畫面上方即時顯示「吻合」「大小差」的關數：第 1～LIVE_LEVELS 關才有，之後要自己用眼睛判斷 */

    /* ═══ 純函式（也給 Node 測試用）═══ */
    function ramp(level, pair) { return kit.ramp(level, pair[0], pair[1], RAMP_LEVELS); }
    function fitMinFor(level) { return Math.round(ramp(level, FIT_MIN) * 100) / 100; }
    function sizeMaxFor(level) { return Math.round(ramp(level, SIZE_MAX) * 100) / 100; }
    function startSizeFor(level) { return Math.round(ramp(level, START_SIZE) * 1000) / 1000; }
    function stiffFor(level) { return Math.round(ramp(level, STIFF)); }
    function softFor(level) { return Math.round(ramp(level, SOFT)); }
    /* 筋道 → 帶動力（棍子走 1 px，麵團跟著走多少） */
    function gripFor(level) { return Math.round((DOUGH.gripSoft - DOUGH.gripPerStiff * stiffFor(level)) * 1000) / 1000; }
    /* 第 i 個方向的角度（弧度）：0 號在 12 點鐘方向，順時針 */
    function angleOf(i) { return -Math.PI / 2 + i / N * 2 * Math.PI; }
    function points(rs) { return rs.map(function (r, i) { var a = angleOf(i); return [r * Math.cos(a), r * Math.sin(a)]; }); }

    /* ═══ 目標形狀：站在中心往 θ 方向看，邊緣離你多遠 r(θ)；取 64 個方向，尖角用高斯模糊磨圓 ═══ */
    var TARGET_FROM = 3;                        /* 第幾關起目標形狀不再只是圓形 */
    var SHAPE_M = 640;                          /* 描述形狀時往幾個方向量半徑（要是 N 的倍數） */
    /* 一條從原點出發、朝 (dx, dy) 的射線，跟多邊形 pts（[[x,y]…]，封閉）相交，回傳「最遠的那個交點」離原點多遠（沒有交點回傳 0） */
    function rayRadius(pts, dx, dy) {
        var best = 0;
        for (var i = 0; i < pts.length; i++) {
            var a = pts[i], b = pts[(i + 1) % pts.length], ex = b[0] - a[0], ey = b[1] - a[1];
            var den = dx * ey - dy * ex;                /* 射線與這條邊的方向的外積：0＝平行 */
            if (Math.abs(den) < 1e-12) continue;        /* Math.abs：取絕對值（去掉負號） */
            var t = (a[0] * ey - a[1] * ex) / den, u = (a[0] * dy - a[1] * dx) / den;   /* t：沿射線走多遠；u：在這條邊上的位置（0～1 才在邊上） */
            if (t > 1e-9 && u >= -1e-9 && u <= 1 + 1e-9 && t > best) best = t;
        }
        return best;
    }
    /* 橢圓（半長軸 a 在水平、b 在垂直）上，θ 方向的半徑 */
    function ellipseR(a, b, th) { var c = Math.cos(th) / a, s = Math.sin(th) / b; return 1 / Math.sqrt(c * c + s * s); }
    /* 正 n 邊形（朝上，外接圓半徑 R）的頂點 */
    function regPoly(n, R) { var out = []; for (var i = 0; i < n; i++) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; out.push([R * Math.cos(a), R * Math.sin(a)]); } return out; }
    /* 一種形狀：{ name 中文名, blur 磨圓的程度（度）, r(θ) 半徑函式（量到的原始半徑，尖角還沒磨）} */
    var STAR_INNER = 0.58;                      /* 五角星凹進去的地方離中心多遠（外面的尖角是 1）：越小越尖，但麵皮軟（一下帶動很多點）的前幾關就拉不出尖角，0.58 是前幾關也拉得出來的程度 */
    var DOME_R = polyFn(domePts());             /* 飛碟的圓頂 */
    var TU_BASE = polyFn([[-1, -0.2], [1, -0.2], [1, 0.6], [-1, 0.6]]), TU_BUMP = polyFn([[-0.45, -0.78], [0.45, -0.78], [0.45, -0.2], [-0.45, -0.2]]);   /* 「凸」字：底下寬的一塊、上面突出的一塊（兩塊取較遠的） */
    var SHAPES = {
        ellipse:  { name: '橢圓形',   blur: 1, r: function (th) { return ellipseR(1.32, 0.76, th); } },
        triangle: { name: '圓角三角形', blur: 9, r: polyFn(regPoly(3, 1)) },
        square:   { name: '圓角四方形', blur: 8, r: polyFn([[-0.86, -0.86], [0.86, -0.86], [0.86, 0.86], [-0.86, 0.86]]) },
        rhombus:  { name: '菱形',     blur: 3, r: polyFn([[0, -1.1], [0.8, 0], [0, 1.1], [-0.8, 0]]) },
        star:     { name: '圓角五角星', blur: 3.5, r: polyFn(starPts(1, STAR_INNER)) },
        ufo:      { name: '飛碟型',   blur: 2, r: function (th) { return Math.max(ellipseR(1.05, 0.26, th), DOME_R(th)); } },
        tu:       { name: '「凸」字型', blur: 2.5, r: function (th) { return Math.max(TU_BASE(th), TU_BUMP(th)); } },
        banana:   { name: '香蕉',     blur: 2.5, r: polyFn(bananaPts()) },
        caltrop:  { name: '菱角',     blur: 3, r: polyFn([[0, -0.32], [0.62, -0.98], [1.0, -0.22], [0.58, 0.5], [0, 1.0], [-0.58, 0.5], [-1.0, -0.22], [-0.62, -0.98]]) },
        ingot:    { name: '元寶型',   blur: 3, r: polyFn([[-1.05, -0.5], [-0.6, -0.3], [-0.25, -0.38], [0, -0.62], [0.25, -0.38], [0.6, -0.3], [1.05, -0.5], [0.85, 0.22], [0.5, 0.58], [0, 0.68], [-0.5, 0.58], [-0.85, 0.22]]) }
    };
    var SHAPE_KINDS = ['ellipse', 'triangle', 'square', 'rhombus', 'star', 'ufo', 'tu', 'banana', 'caltrop', 'ingot', 'blob'];   /* 第 TARGET_FROM 關起隨機挑；blob＝不規則形（每次隨機長一個） */
    var SHAPE_NAME = { circle: '圓形', blob: '不規則形' };
    function polyFn(pts) { return function (th) { return rayRadius(pts, Math.cos(th), Math.sin(th)); }; }
    function starPts(R, r) { var out = []; for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r : R; out.push([rr * Math.cos(a), rr * Math.sin(a)]); } return out; }
    /* 飛碟上面的圓頂（半橢圓，底邊在圓盤中間偏上） */
    function domePts() { var out = []; for (var i = 0; i <= 24; i++) { var a = Math.PI + i * Math.PI / 24; out.push([0.52 * Math.cos(a), -0.06 + 0.62 * Math.sin(a)]); } return out; }
    /* 香蕉：一條彎彎的帶子（圓心在原點正下方，中央剛好經過原點），兩頭細、中間粗 */
    function bananaPts() {
        var Rc = 2.1, half = 0.5, out = [], i, k = 18;
        function w(f) { return 0.07 + 0.36 * Math.pow(Math.cos(f * Math.PI / 2), 0.7); }   /* f：−1（左端）～ 1（右端）；帶子半寬 */
        for (i = 0; i <= k; i++) { var f = -1 + 2 * i / k, ph = f * half; out.push([(Rc + w(f)) * Math.sin(ph), Rc - (Rc + w(f)) * Math.cos(ph)]); }   /* 外緣（凸的那一側）*/
        for (i = k; i >= 0; i--) { var f2 = -1 + 2 * i / k, ph2 = f2 * half; out.push([(Rc - w(f2)) * Math.sin(ph2), Rc - (Rc - w(f2)) * Math.cos(ph2)]); }   /* 內緣 */
        return out;
    }
    /* 圓周上的高斯模糊（把尖角磨圓）：arr 是繞一圈的數字，sigma 是標準差（幾個取樣點） */
    function circBlur(arr, sigma) {
        if (sigma < 0.3) return arr.slice();            /* slice()：複製一份陣列（之後改複本，不會動到原本的資料） */
        var n = arr.length, rad = Math.ceil(sigma * 3), ker = [], sum = 0, j, i, out = [];
        for (j = -rad; j <= rad; j++) { var wv = Math.exp(-j * j / (2 * sigma * sigma)); ker.push(wv); sum += wv; }
        for (i = 0; i < n; i++) { var s = 0; for (j = -rad; j <= rad; j++) s += ker[j + rad] * arr[((i + j) % n + n) % n]; out.push(s / sum); }
        return out;
    }
    /* 一種形狀 kind 的 64 個方向半徑。不規則形（blob）每次隨機長一個 */
    function targetRadii(kind, rand) {
        rand = rand || Math.random;
        var raw = [], i, tr;
        if (kind === 'circle') return new Array(N).fill(SAMPLE_R);
        if (kind === 'blob') tr = blob(0.3, SAMPLE_R, rand);
        else {
            var S = SHAPES[kind], per = SHAPE_M / N;
            for (i = 0; i < SHAPE_M; i++) raw.push(S.r(angleOf(i / per)));
            var blurred = circBlur(raw, S.blur * SHAPE_M / 360);
            tr = []; for (i = 0; i < N; i++) tr.push(blurred[i * per]);
        }
        return tr.map(function (r) { return Math.round(r * 1000) / 1000; });
    }
    /* 抽一個不規則的麵皮形狀（64 個半徑）：amp＝不規則程度、r0＝平均半徑 */
    function blob(amp, r0, rand) {
        var i;
        var waves = [2, 3, 4, 5].map(function (k) { return { k: k, a: kit.randFloat(0.4, 1, rand) / Math.sqrt(k), p: kit.randFloat(0, 6.28, rand) }; });  /* 幾個大起伏。kit.randFloat(最小, 最大, rand)：隨機小數 */
        var lumps = [0, 1].map(function () { return { at: kit.randFloat(0, 6.28, rand), w: kit.randFloat(0.22, 0.4, rand), s: rand() < 0.5 ? -0.8 : 0.8 }; });  /* 兩個局部的突角或凹陷 */
        var f = [];
        for (i = 0; i < N; i++) {
            var t = i / N * 2 * Math.PI, v = 0;
            waves.forEach(function (w) { v += w.a * Math.cos(w.k * t + w.p); });
            lumps.forEach(function (l) { var d = Math.atan2(Math.sin(t - l.at), Math.cos(t - l.at)); v += l.s * Math.exp(-d * d / (l.w * l.w)); });
            f.push(v);
        }
        /* 把起伏壓到 −1～1 之間，再放大成要的不規則程度；最後調整整體大小，讓平均半徑剛好是 r0 */
        var hi = Math.max.apply(null, f), lo = Math.min.apply(null, f), mid = (hi + lo) / 2, half = (hi - lo) / 2;
        var shape = f.map(function (v) { return 1 + amp * (v - mid) / half; });
        var mean = shape.reduce(function (s, v) { return s + v; }, 0) / N;
        return shape.map(function (v) { return r0 * v / mean; });
    }
    function targetKindFor(level, rand) { return level < TARGET_FROM ? 'circle' : kit.pick(SHAPE_KINDS, rand || Math.random); }
    /* 這一題實際的吻合度及格線：目標跟圓很像的形狀，及格線要比「整成圓」高（circle＝整成圓的吻合度；目標是圓就傳 0） */
    function fitNeed(level, circle) { return Math.round(Math.min(Math.max(fitMinFor(level), circle ? circle + CIRCLE_GAP : 0), FIT_CAP) * 100) / 100; }
    /* 判定：score＝模擬算出來的 { fit, size（面積多／少幾 %） } */
    function judge(score, level, need) {
        need = need == null ? fitMinFor(level) : need;
        var fit = Math.round(score.fit * 100) / 100, size = Math.round(Math.abs(score.size) * 100) / 100;
        var okFit = fit >= need, okSize = size <= sizeMaxFor(level);
        return { fit: fit, size: size, bigger: score.size > 0, need: need, okFit: okFit, okSize: okSize, ok: okFit && okSize };
    }
    function whyText(j, level) {
        var t = '吻合度 ' + j.fit.toFixed(4) + '%（及格線 ' + j.need.toFixed(4) + '%）、大小' + (j.bigger ? '大了 ' : '小了 ') + j.size.toFixed(4) + '%（上限 ' + sizeMaxFor(level).toFixed(4) + '%）';
        if (j.ok) return t + '——過關！';
        return (j.okFit ? '' : '形狀不太像！') + (j.okSize ? '' : '大小不對！') + t;
    }
    /* 出一題：在模擬 sim 上擺好目標與一開始的麵團 */
    function makeDough(sim, level, rand, kind) {
        rand = rand || Math.random;
        kind = kind || targetKindFor(level, rand);
        var poly = points(targetRadii(kind, rand));
        Object.assign(sim.o, DOUGH);                  /* 上面「麵團的物理性質」整組交給模擬 */
        sim.o.grip = gripFor(level); sim.o.soft = softFor(level);
        sim.reset(poly, kind === 'circle' ? 0 : ROUND_PX, startSizeFor(level), kit.randFloat(0, 6.28, rand));
        var circle = 0;
        if (kind !== 'circle') {                      /* 整成一個「面積剛好的圓」能有多吻合 */
            var keep = sim.F.slice(), R = sim.R0, i;
            for (i = 0; i < sim.N * sim.N; i++) sim.F[i] = Math.hypot(sim.OX + (i % sim.N) * sim.C - sim.CX, sim.OY + (i / sim.N | 0) * sim.C - sim.CY) - R;
            circle = sim.score().fit;
            sim.F.set(keep);
        }
        var q = { level: level, kind: kind, circle: circle, need: fitNeed(level, circle), sizeMax: sizeMaxFor(level), name: SHAPES[kind] ? SHAPES[kind].name : SHAPE_NAME[kind] };
        return q;
    }
    /* 自動推第 n 棍（測試與 debug 用）：先用粗棍把大小推出來、再用中棍、最後用細棍修邊（下一棍推哪裡由 dough_sim.js 的 doughPlan 決定） */
    function autoStroke(sim, rand, n) {
        var pin = PINS[n < 10 ? 2 : (n < 22 ? 1 : 0)], p = doughPlan(sim, pin.r, pin.len, n < 20 ? 0.9 : 0.7, rand), x = p.p0[0], y = p.p0[1], i;
        for (i = 1; i <= 12; i++) {
            var nx = p.p0[0] + (p.p1[0] - p.p0[0]) * i / 12, ny = p.p0[1] + (p.p1[1] - p.p0[1]) * i / 12;
            sim.push(x, y, nx, ny, p.n[0], p.n[1], pin.r, pin.len); sim.relax(true); x = nx; y = ny;
        }
        for (i = 0; i < 6; i++) sim.relax(false);
        return p;
    }
    /* 結算畫面的評語：依成績回傳一句話 */
    function rating(n) {
        if (n >= 15) return '包水餃師傅！';
        if (n >= 9) return '手感很好！';
        if (n >= 5) return '不錯喔！';
        if (n >= 2) return '再接再厲！';
        return '缺的往外推、凸的往裡推！';
    }

    function mount(root, ctx) {
        kit.run(root, ctx, {
            id: ID, G: G, maxLevel: MAX_LEVEL, goodAt: 4, stageClass: 'dough-stage',
            numText: function (v) { return v + ' 關'; },
            rating: rating,
            lines: function (S) { return ['通過 ' + S.cleared + ' 關']; },
            setup: setup
        });
    }

    /* ═══ 畫面（WebGL）：整個畫布只建一次，之後每一關重複使用（瀏覽器能開的 WebGL 畫布數量有限） ═══ */
    var FRAG = `
uniform sampler2D T,Q;uniform vec4 uPin,uPn2;uniform float uRes;uniform vec2 uSh,uCss;uniform vec3 uView;out vec4 o;
const float uBmp=1.3,uCon=.8,uHi=.6,uFl=.45,uThin=.6;
const vec3 L=vec3(-.50,-.62,.60);
vec4 w4(float t){return vec4(((-t+3.)*t-3.)*t+1.,((3.*t-6.)*t)*t+4.,((-3.*t+3.)*t+3.)*t+1.,t*t*t)/6.;}
vec2 bs(sampler2D s,vec2 p){p=(p-vec2(10.,200.))/2.;p=clamp(p,vec2(1.),vec2(238.));vec2 i=floor(p),f=p-i;vec4 x=w4(f.x),y=w4(f.y);vec2 gx=vec2(x.x+x.y,x.z+x.w),gy=vec2(y.x+y.y,y.z+y.w);vec4 h=vec4(x.y/gx.x-1.,x.w/gx.y+1.,y.y/gy.x-1.,y.w/gy.y+1.);
  vec2 a=texture(s,(i+vec2(h.x,h.z)+.5)/240.).rg,b=texture(s,(i+vec2(h.y,h.z)+.5)/240.).rg,c=texture(s,(i+vec2(h.x,h.w)+.5)/240.).rg,d=texture(s,(i+vec2(h.y,h.w)+.5)/240.).rg;return (a*gx.x+b*gx.y)*gy.x+(c*gx.x+d*gx.y)*gy.y;}
float hgt(vec2 p){vec2 d=bs(T,p);float w=5.+3.*clamp(d.y,.3,3.),e=clamp(-d.x/w,0.,1.);return sqrt(1.-(1.-e)*(1.-e))*(2.2+3.2*clamp(d.y,.2,5.));}
vec3 wood(vec2 p){float pl=floor(p.y/142.);vec2 q=vec2(p.x+pl*171.,p.y);float n=fbm(vec2(q.x*.006,q.y*.06+pl*9.)),r=fbm(vec2(q.x*.018,q.y*.42));vec3 c=mix(vec3(.42,.25,.13),vec3(.62,.41,.22),n)*(.84+.30*r);float g=abs(fract(p.y/142.)-.0);g=min(g,1.-g)*142.;return c*(1.-.45*smoothstep(1.8,.4,g));}
float pinD(vec2 p){vec2 a=uPn2.xy,d=p-uPin.xy;float u=dot(d,a),v=dot(d,vec2(-a.y,a.x)),L2=uPin.w,r=uPin.z;float b=max(abs(u)-L2,abs(v)-r);float hr=r*.5+2.,c=max(abs(u)-L2-34.,abs(v)-hr);vec2 k=vec2(abs(u)-L2-30.,v);return min(min(b,c),length(k*vec2(.8,1.))-hr*1.25);}
void main(){
  vec2 p=(vec2(uv.x,1.-uv.y)*uCss-uView.xy)/uView.z;vec3 l=normalize(L);vec3 c=wood(p);
  float fl=fbm(p*.02+3.)*.7+fbm(p*.11)*.5,sp=smoothstep(.62,.95,vn(p*1.3)*vn(p*.43+7.)+.35);c=mix(c,vec3(.93,.90,.82),clamp(smoothstep(.45,.95,fl)*.42*smoothstep(330.,120.,length(p-vec2(250.,440.)))+sp*.25*uFl,0.,.8));
  vec2 d=bs(T,p);float rs=0.;
  for(int i=1;i<=5;i++)rs+=smoothstep(5.,-7.,bs(T,p-vec2(2.6,3.6)*float(i)).x)*.2;c*=1.-.46*rs;
  float m=smoothstep(.9,-.9,d.x);
  if(d.x<2.){
    float h=hgt(p);vec2 g=vec2(hgt(p+vec2(1.5,0.))-hgt(p-vec2(1.5,0.)),hgt(p+vec2(0.,1.5))-hgt(p-vec2(0.,1.5)))/3.;
    vec2 mg=vec2(vn(p*.55+9.)-vn(p*.55+vec2(1.1,0.)+9.),vn(p*.55+9.)-vn(p*.55+vec2(0.,1.1)+9.))*.10*uFl;
    vec3 n=normalize(vec3(-(g*1.15*uBmp+mg),1.));
    float t=1.-exp(-1.9*max(d.y,0.)-.5);vec3 al=mix(vec3(.80,.66,.45),vec3(.93,.865,.73),mix(1.,t,uThin));al*=.975+.05*fbm(p*.05+2.);al=mix(al,vec3(.97,.95,.90),uFl*(.35*smoothstep(.50,.85,fbm(p*.06+20.))+.5*sp));
    float li=.50+.62*max(0.,dot(n,l))+.06*n.z;li=.97+(li-.95)*uCon;vec3 wr=mix(vec3(1.,.90,.74),vec3(1.),clamp(li,0.,1.));vec3 s=al*li*wr;
    vec3 hv=normalize(l+vec3(0.,0.,1.));s+=uHi*(.16*pow(max(0.,dot(n,hv)),22.)+.10*pow(max(0.,dot(n,hv)),90.));c=mix(c,s,m);
  }
  if(uRes>0.){vec2 q=p-uSh;float t=bs(Q,q).x;float a=smoothstep(1.,-1.,t),b=m;c=mix(c,vec3(.86,.22,.02),uRes*.72*a*(1.-b));c=mix(c,vec3(.05,.24,.72),uRes*.62*b*(1.-a));}
  if(uPn2.w>0.){
    float z=uPn2.z;vec2 so=vec2(7.,10.)+vec2(10.,16.)*z;c*=1.-.40*uPn2.w*(1.-.4*z)*smoothstep(7.+9.*z,-7.-9.*z,pinD(p-so));
    float e=pinD(p);if(e<1.5){vec2 a=uPn2.xy,f=p-uPin.xy,ny=vec2(-a.y,a.x);float u=dot(f,a),v=dot(f,ny),r=uPin.z,hr=r*.5+2.;bool body=abs(u)<uPin.w;float R=body?r:abs(u)>uPin.w+22.?hr*1.25:hr;float k=clamp(v/R,-1.,1.);vec3 n=normalize(vec3(ny*k+a*(body?smoothstep(uPin.w-5.,uPin.w,abs(u))*.5*sign(u):0.),sqrt(max(0.,1.-k*k))+.12));
      float gr=fbm(vec2(u*.03+3.,asin(k)*R*.22+9.));vec3 al=mix(vec3(.56,.31,.13),vec3(.80,.53,.27),gr);al=mix(al,vec3(.93,.90,.82),.30*smoothstep(.5,.8,fbm(vec2(u*.06,v*.09)+4.))*float(body));if(!body)al*=.82;
      vec3 s=al*(.30+.95*max(0.,dot(n,l)))+.22*pow(max(0.,dot(n,normalize(l+vec3(0.,0.,1.)))),40.);c=mix(c,s,smoothstep(1.,-1.,e)*uPn2.w);}
  }
  vec2 w=uv-.5;c*=1.05-.45*dot(w,w);c=max(c,0.);c=mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));o=vec4(c+(h21(p)-.5)/255.,1.);}`;

    var gfx = null;
    function getGfx() {
        if (gfx) return gfx;
        var cv = document.createElement('canvas'); cv.className = 'dough-cv';
        var G3 = GLX(cv), gl = G3.gl;
        var make = function () {
            var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
            [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); });
            [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); });
            return t;
        };
        var out = { cv: cv, G: G3, gl: gl, prog: G3.prog(null, GLX_NOISE + FRAG), tex: make(), tgt: make() };
        cv.addEventListener('webglcontextlost', function () { gfx = null; });
        gfx = out;
        return out;
    }

    /* setup(api)：每一關開始時呼叫一次 */
    function setup(api) {
        var stage = api.stage, level = api.level;
        var sim = new DoughSim(), q = makeDough(sim, level, api.rand), NN = sim.N * sim.N;
        api.info = q;
        console.log('[擀水餃皮] 第 ' + level + ' 關：目標 ' + q.name + '；及格線 吻合度 ' + q.need + '%、大小差 ≤ ' + q.sizeMax + '%；帶動力 ' + sim.o.grip + '、範圍 ' + sim.o.soft);
        var W = stage.clientWidth || 472, H = stage.clientHeight || 700;
        var sc = Math.min(W / VIEW_W, Math.max(200, H - TOP_UI - BOTTOM_UI) / VIEW_H);
        var offX = W / 2 - sim.CX * sc, offY = TOP_UI + (H - TOP_UI - BOTTOM_UI) / 2 - sim.CY * sc;
        var field = h('div', { 'class': 'dough-field' });
        stage.appendChild(field);

        var g = null;
        try { g = getGfx(); } catch (err) { console.error(err); }
        if (!g) { field.appendChild(h('div', { 'class': 'qz-note dough-tip', text: '這台裝置不支援 WebGL2，無法顯示麵團' })); return; }
        var dpr = Math.min(2, window.devicePixelRatio || 1);
        g.cv.width = Math.round(W * dpr); g.cv.height = Math.round(H * dpr);
        g.cv.style.width = W + 'px'; g.cv.style.height = H + 'px';
        field.appendChild(g.cv);

        var buf = new Float32Array(NN * 2), tb = new Float32Array(NN * 2), i;
        function upload(t, b) { g.gl.bindTexture(g.gl.TEXTURE_2D, t); g.gl.texImage2D(g.gl.TEXTURE_2D, 0, g.gl.RG16F, sim.N, sim.N, 0, g.gl.RG, g.gl.FLOAT, b); }
        for (i = 0; i < NN; i++) tb[i * 2] = sim.T[i];
        upload(g.tgt, tb);

        /* 目標形狀的虛線外框 */
        var svg = kit.svg('svg', { 'class': 'dough-svg', width: W, height: H, viewBox: '0 0 ' + W + ' ' + H }, field);
        var dash = kit.svg('g', {}, svg);
        var line = 'M' + sim.outline(sim.T).map(function (p) { return (offX + p[0] * sc).toFixed(1) + ' ' + (offY + p[1] * sc).toFixed(1); }).join('L') + 'Z';
        kit.svg('path', { 'class': 'dough-sample-under', d: line }, dash);
        kit.svg('path', { 'class': 'dough-sample', d: line }, dash);

        var tip = h('div', { 'class': 'qz-note dough-tip', text: level === 1 ? '拖曳擀麵棍，把麵皮推到虛線' : '擀成虛線的「' + q.name + '」' });
        field.appendChild(tip);
        var cells = null;                              /* 上方兩格即時讀數：只有前 LIVE_LEVELS 關有 */
        if (level <= LIVE_LEVELS) {
            var live = h('div', { 'class': 'dough-live' });
            cells = ['吻合 ≥' + Math.ceil(q.need) + '%', '大小差 ≤' + Math.round(q.sizeMax) + '%'].map(function (name) {
                var b = h('b', { text: '' });
                live.appendChild(h('span', {}, [name, b]));
                return b;
            });
            field.appendChild(live);
        }

        var pin = { x: sim.CX, y: sim.CY, ax: 1, ay: 0, z: 1, a: 0, down: null, k: 1 };
        var phase = 'roll', undo = [], strokes = 0, dirty = true, calm = 10, res = 0, resTo = 0, shift = [0, 0], frameN = 0, moved = 0, snapped = false;

        var pinRow = h('div', { 'class': 'dough-row dough-pins' }), bar = h('div', { 'class': 'dough-row dough-bar' });
        var pinBtns = PINS.map(function (p, k) {
            var icon = h('i', {}); icon.style.width = p.w + 'px'; icon.style.height = p.h + 'px';
            var b = h('button', { type: 'button', 'class': 'dough-b' }, [icon, p.name]);
            b.addEventListener('click', function () { pick(k); });
            pinRow.appendChild(b);
            return b;
        });
        function pick(k) { pin.k = k; pinBtns.forEach(function (b, i) { b.classList.toggle('dough-b--on', i === k); }); dirty = true; }
        function barBtn(text, cls, fn) { var b = h('button', { type: 'button', 'class': 'dough-b' + (cls ? ' ' + cls : ''), text: text }); b.addEventListener('click', fn); bar.appendChild(b); return b; }
        barBtn('復原', '', function () { if (phase === 'roll' && undo.length) { sim.load(undo.pop()); calm = 2; dirty = true; } });
        barBtn('重來', '', function () { if (phase !== 'roll' || api.over) return; undo.push(sim.snap()); makeAgain(); });
        barBtn('完成', 'dough-b--ok', function () { finish(); });
        field.appendChild(pinRow); field.appendChild(bar);
        pick(1);
        var first = sim.snap();                        /* 「重來」回到這一關一開始的麵團 */
        function makeAgain() { sim.load(first); calm = 2; dirty = true; }

        function show() {
            var s = sim.score(), j = judge(s, level, q.need);
            if (!cells) return s;
            cells[0].textContent = j.fit.toFixed(4) + '%'; cells[0].className = j.okFit ? 'dough-ok' : '';
            cells[1].textContent = j.size < 0.5 ? '剛好' : (j.bigger ? '大 ' : '小 ') + j.size.toFixed(0) + '%'; cells[1].className = j.okSize ? 'dough-ok' : '';
            return s;
        }
        show();

        /* 手指按下：放下擀麵棍；拖曳：棍子推著麵團走（棍子永遠跟推的方向垂直） */
        function toSim(e) { var p = kit.localPt(e, field); return [(p.x - offX) / sc, (p.y - offY) / sc]; }
        g.cv.onpointerdown = function (e) {
            if (phase !== 'roll' || api.over || pin.down != null) return;
            e.preventDefault(); try { g.cv.setPointerCapture(e.pointerId); } catch (err) { }
            var p = toSim(e);
            pin.down = e.pointerId; pin.x = p[0]; pin.y = p[1]; moved = 0; snapped = false; dirty = true;
        };
        g.cv.onpointermove = function (e) {
            if (e.pointerId !== pin.down || phase !== 'roll') return;
            var list = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
            (list && list.length ? list : [e]).forEach(function (ev) { var p = toSim(ev); drag(p[0], p[1]); });
        };
        g.cv.onpointerup = g.cv.onpointercancel = function (e) { if (e.pointerId === pin.down) release(); };
        function drag(x, y) {
            var dx = x - pin.x, dy = y - pin.y, d = Math.hypot(dx, dy);
            if (d < 1.2) return;
            var nx = -dy / d, ny = dx / d;
            if (nx * pin.ax + ny * pin.ay < 0) { nx = -nx; ny = -ny; }
            var t = moved < 12 ? 0.75 : Math.min(0.5, d * 0.035);
            pin.ax += (nx - pin.ax) * t; pin.ay += (ny - pin.ay) * t;
            var l = Math.hypot(pin.ax, pin.ay) || 1; pin.ax /= l; pin.ay /= l;
            if (moved > 5) {
                if (!snapped) { undo.push(sim.snap()); if (undo.length > 15) undo.shift(); snapped = true; strokes++; }
                sim.push(pin.x, pin.y, x, y, pin.ax, pin.ay, PINS[pin.k].r, PINS[pin.k].len);
            }
            pin.x = x; pin.y = y; moved += d; calm = 60; dirty = true;
        }
        function release() { pin.down = null; calm = 90; dirty = true; }

        api.my.loop(function () {
            if (!stage.isConnected) return false;
            frameN++;
            var z = pin.down != null ? 0 : 1, a = pin.down != null ? 1 : 0;
            if (Math.abs(z - pin.z) > 0.01) { pin.z += (z - pin.z) * 0.25; dirty = true; }
            if (Math.abs(a - pin.a) > 0.01) { pin.a += (a - pin.a) * (a ? 0.4 : 0.08); dirty = true; }
            else if (pin.a !== a) { pin.a = a; dirty = true; }
            if (Math.abs(resTo - res) > 0.01) { res += (resTo - res) * 0.12; dirty = true; }
            if (calm > 0 && phase === 'roll') { calm--; sim.relax(pin.down != null); dirty = true; if (cells && (frameN % 8 === 0 || !calm)) show(); }
            if (!dirty) return;
            dirty = false;                              /* 沒有變化就不重畫，省電 */
            for (var i = 0; i < NN; i++) { buf[i * 2] = sim.F[i]; buf[i * 2 + 1] = sim.H[i]; }
            upload(g.tex, buf);
            var P = PINS[pin.k];
            g.G.draw(g.prog, null, { T: g.tex, Q: g.tgt, uPin: [pin.x, pin.y - 3 * pin.z, P.r, P.len], uPn2: [pin.ax, pin.ay, pin.z, pin.a], uRes: res, uSh: shift, uCss: [W, H], uView: [offX, offY, sc] });
        });

        if (level === 1 && kit.once('dough.hint')) {
            var plan = doughPlan(sim, PINS[1].r, PINS[1].len);
            kit.hintOn(stage, null, { mode: 'drag', x: offX + plan.p0[0] * sc, y: offY + plan.p0[1] * sc, dx: (plan.p1[0] - plan.p0[0]) * sc, dy: (plan.p1[1] - plan.p0[1]) * sc, delay: 800, text: '拖曳擀麵棍，往虛線推' });
        }

        /* 揭曉：目標外框移到麵皮中心再比；橘色＝還缺的、藍色＝多出來的 */
        function finish() {
            if (phase !== 'roll' || api.over) return;
            phase = 'end'; api.stopTimer(); pin.down = null;
            for (var i = 0; i < 20; i++) sim.relax(false);
            var s = show(), j = judge(s, level, q.need), why = whyText(j, level);
            shift = s.shift; resTo = 1; dirty = true;
            dash.setAttribute('transform', 'translate(' + (shift[0] * sc).toFixed(1) + ' ' + (shift[1] * sc).toFixed(1) + ')');
            pinRow.style.display = 'none'; bar.style.display = 'none';
            var info = h('div', { 'class': 'qz-note dough-info' });
            [[j.okFit, '吻合度 ' + j.fit.toFixed(4) + '%（需 ≥' + j.need.toFixed(4) + '%）'], [j.okSize, '大小差 ' + j.size.toFixed(4) + '%（需 ≤' + q.sizeMax.toFixed(4) + '%）']].forEach(function (row) {
                info.appendChild(h('div', { 'class': row[0] ? 'dough-ok' : 'dough-bad', text: (row[0] ? '✔ ' : '✘ ') + row[1] }));
            });
            info.appendChild(h('div', { 'class': 'dough-legend', text: '橘色＝還缺的、藍色＝多出來的' }));
            field.appendChild(info);
            tip.textContent = j.ok ? '形狀對、大小剛好，可以包了！' : (j.okFit ? '大小不對' : '形狀不太像');
            if (j.ok) { kit.flash(stage, true, api.my); Sfx.play('ok'); api.pass({ delay: 2300 }); return; }
            kit.flash(stage, false, api.my);
            api.fail({ delay: 4200, lines: [why, '推了 ' + strokes + ' 棍', '缺的地方從裡面往外推、多出來的從外面往裡推；麵團太薄就推不動了'] });
        }
        /* 驗證用：solve＝自動擀到及格再按完成；wrong＝直接按完成 */
        api.solve = function () {
            if (phase !== 'roll') return;
            for (var n = 0; n < 120 && !judge(sim.score(), level, q.need).ok; n++) autoStroke(sim, api.rand, n);
            dirty = true; finish();
        };
        api.wrong = function () { if (phase === 'roll') finish(); };
        api.timer(TIME_S * 1000, function () { finish(); });
    }

    var G = {
        id: ID,
        name: '擀水餃皮',
        rule: '木桌上有一團麵皮。**拖曳擀麵棍把它推開**，缺的地方從裡面往外推、多出來的從外面往裡推；麵團的量不會變，**擀得越開就越薄**，太薄就推不動。**三種粗細的棍子**可以切換：粗棍推大塊、細棍修邊。擀成和虛線一樣的形狀、一樣大，按「完成」。前兩關虛線是圓，第 ' + TARGET_FROM + ' 關起會是橢圓、三角、星形、香蕉、元寶、「凸」字……**形狀吻合度和大小都要及格**才過關。越後面麵團越硬、越小，及格線越嚴。每一關限時 ' + TIME_S + ' 秒。',
        mount: mount,
        score: SCORE,
        test: {
            fitMinFor: fitMinFor, sizeMaxFor: sizeMaxFor, startSizeFor: startSizeFor, stiffFor: stiffFor, softFor: softFor, gripFor: gripFor, angleOf: angleOf, points: points,
            SHAPES: SHAPES, SHAPE_KINDS: SHAPE_KINDS, TARGET_FROM: TARGET_FROM, targetRadii: targetRadii, targetKindFor: targetKindFor, circBlur: circBlur, rayRadius: rayRadius, blob: blob,
            fitNeed: fitNeed, judge: judge, whyText: whyText, makeDough: makeDough, autoStroke: autoStroke, rating: rating,
            DOUGH: DOUGH, LIVE_LEVELS: LIVE_LEVELS, RAMP_LEVELS: RAMP_LEVELS, TIME_S: TIME_S, FIT_MIN: FIT_MIN, SIZE_MAX: SIZE_MAX, START_SIZE: START_SIZE, STIFF: STIFF, SOFT: SOFT, CIRCLE_GAP: CIRCLE_GAP, FIT_CAP: FIT_CAP, PINS: PINS, N: N, MAX_LEVEL: MAX_LEVEL
        }
    };
    Reaction.register(G);
})();
