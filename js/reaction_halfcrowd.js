/* ═══════════════════════════════════════════════════════════════════
   reaction_halfcrowd.js — 秒反應・一半的人（原企劃「009 一半的人」的復活版）
   樣式：css/games/reaction_halfcrowd.css（這款專屬的 class 一律以「halfcrowd-」開頭；共用元件在 css/reaction_common.css）
   畫面上有一堆「人」（各種人像 emoji，見 kit.PERSON_EMOJI；個數隨關卡慢慢變多，見 N_RANGE），人與人之間最多只能重疊 OVERLAP
   （碰撞範圍是一個半徑 R_RANGE 的圓）。**任務：挑出「剛好一半」的人**。
   · V1.59 玩法改版（玩家意見：用一條直線切兩半太容易了）：
       ① **用手指畫圈**：手指按著拖出一個範圍，放開時自動把頭尾連起來；**中心點在範圍裡的人**全部變成「已選取」，套上橘色粗圓框（玩家意見：原本的黑框改成橘色粗框）。可以分很多次圈。
       ② **點一下某個人**：加選，或取消選取。「全部取消」一次清掉重來。
       ③ 覺得剛好選了一半就按「計算數量」：已選的人一個一個亮綠圈、沒選的亮藍圈（左右同時數），上方同步顯示數量；
          兩邊一樣多就過關。不一樣多的話，多出來的那一邊超過另一邊的人改亮紅圈，再失敗。
     畫面上**不顯示目前選了幾個**，也不告訴你總共有幾人（不然照著數字圈就好）。
   · 時間限制：第 1 關 TIME_FIRST 秒，每過一關多 TIME_STEP 秒（玩家意見：原本固定 90 秒太長；人越多時間也跟著越長），時間到就用目前選到的判定。
   · V1.40.0（玩家回饋）：圓點圖案換成人像 emoji（每個人隨機一種）。emoji 大小＝圓的直徑 × FACE_SCALE；數過之後的綠／藍／紅色圈畫在 emoji 底下
     （色圈半徑＝人的半徑 × RING_SCALE，所有色圈先畫、所有人像後畫）；橘色的「已選取」框畫在人像上面。
   關卡制：成績＝過了幾關。
   ───────────────────────────────────────────────────────────────────
   · V1.28（玩家意見：某一關會突然冒出大量圓形）：個數隨關卡線性變多：第 1 關 N_RANGE[0]、第 RAMP_LEVELS 關 N_RANGE[1]，
     每一關只在這個基準上下 ±N_JITTER 個（偶數）內抖動，不會超出 N_RANGE（nAt）。個數一定是偶數，所以一定分得成兩半。
   · 「重疊」：兩個圓心距離 d 要 ≥ (1 − OVERLAP) ×（r1＋r2）。
   · 不平均程度 skew：從 0（平均分布）線性升到 SKEW_MAX；圓心 x 一部分來自平均分布、一部分擠在某個偏離中央的小區域——擠在一起的地方很難分一半。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    /* 新手導讀：整個檔案包在 (function () { ... })(); 裡（叫「立即執行函式」），裡面的變數都是這個檔案私有的，不會跟別的遊戲檔案的同名變數打架。
       檔案由上往下大致分成：① 參數區（標題寫著可以自己調整的參數：難度、秒數、文字大多在這）；② 純函式（只做計算、不碰畫面：出題、判斷對錯，單元測試直接測它們）；③ 畫面（mount 是進場、setup 是每一關開始時呼叫，負責把畫面建出來並處理點擊）。
       最後的 Reaction.register(G) 把這款遊戲「登記」給選單（沒有這行，選單就看不到它）。'use strict' 是嚴格模式：打錯變數名稱會直接報錯，而不是默默建立新變數。
       這款遊戲的代號是 'halfcrowd'：選單、成績、存檔都靠它；樣式在 css/games/reaction_halfcrowd.css，裡面的 class 名稱一律以 halfcrowd- 開頭。 */
    'use strict';

    var ID = 'halfcrowd';                               /* 這款遊戲的代號：選單、成績、存檔、CSS class 前綴都用它 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 90 };  /* 成績規格：better（max＝越大越好、min＝越小越好）、decimals 小數位數、format 顯示格式、label 名稱、min／max 合理範圍（超出範圍的成績不會送排行榜） */
    var h = UI.h, kit = Reaction.kit;                   /* h：建立網頁元素的小工具；kit：闖關遊戲共用的工具箱 */

    /* ═══ 可以自己調的參數 ═══ */
    var RAMP_LEVELS = 30;                       /* 幾關之後難度到頂 */
    var MAX_LEVEL = 90;                             /* 最後一關：過了第 90 關就算全破（也是成績的上限） */
    var TIME_FIRST = 10;                        /* 第 1 關的時間限制（秒）：時間到就用目前選到的人「計算數量」 */
    var TIME_STEP = 1;                          /* 每過一關多給幾秒（第 2 關 11 秒、第 30 關 39 秒…） */
    var N_RANGE = [10, 100];                    /* 圓形個數範圍（偶數） */
    var R_RANGE = [10, 20];                     /* 圓形半徑範圍（px） */
    var OVERLAP = 0.0;                          /* 兩個圓最多重疊多少（0.6＝60%） */
    var SKEW_MAX = 0.85;                        /* 最後一關的不平均程度（0＝平均分布，1＝幾乎全擠在一處） */
    var EDGE = 18;                              /* 圓心離畫面邊緣至少多遠（px） */
    var COUNT_STEP_MS = 1500;                   /* 「計算數量」整個動畫的時間 */
    var N_JITTER = 4;                           /* 每一關的圓形個數，在線性基準上下最多抖動幾個（偶數） */
    var TRIES = 60;                                 /* 出題時最多重抽幾次 */
    var FACE_SCALE = 1.0;                       /* 人像 emoji 的字級＝圓直徑（2r）× 這個倍率 */
    var SHOW_CENTER = false;                     /* 要不要在每個人的中心畫小黑點（判斷左右的依據；設成 false 就只剩 emoji） */
    var RING_SCALE = 1.4;                       /* 「計算數量」時，人像底下那圈綠／藍／紅色圓的半徑＝人的半徑 r × 這個倍率（1＝跟人一樣大，會被人像整個蓋住；調大才看得到色圈從人像四周露出來；只影響色圈，不影響人與人之間的距離） */
    var SEL_SCALE = 1.2;                        /* 「已選取」橘色粗框的半徑＝人的半徑 r × 這個倍率（框的顏色與粗細在 css） */
    var TAP_SLOP = 10;                          /* 手指移動超過幾 px 才算「畫圈」；沒超過就算「點一下」 */
    var TAP_PAD = 10;                           /* 點一下的時候，離人像邊緣多遠以內都算點到他（px；挑最近的那一個） */
    var MIN_AREA = 300;                         /* 畫出來的範圍小於這麼多（px²）不算圈（手指只是滑了一下），當成在起點點一下 */
    /* 干擾用的動態條紋背景（共用元件 js/reaction_bgstripe.js，各欄位的意思見該檔開頭）：from 是從第幾關開始出現（想關掉改成 0，想晚一點出現就調大）；數字寫成 [起, 終] 會從第 from 關起漸漸變強 */
    var BG = { from: 0, type: 'checker', diff: [3, 6], width: 44, move: 'all', speed: 14 };  /* from 0＝目前關閉；若改成 8 就是第 8 關起出現：棋盤格、亮度差 3% → 6%（20 關內漸強）、格寬 44px、全方向捲動 14px／秒 */

    /* ═══ 純函式（也給 Node 測試用）═══ */
    function skewAt(level) { return kit.ramp(level, 0, SKEW_MAX, RAMP_LEVELS); }  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */
    /* 第 level 關給幾秒：第 1 關 TIME_FIRST 秒，之後每關加 TIME_STEP 秒（不封頂：人數到頂之後時間仍然一關一關加） */
    function timeFor(level) { return TIME_FIRST + (level - 1) * TIME_STEP; }
    /* 第 level 關的圓形個數（偶數）：N_RANGE[0] → N_RANGE[1] 線性變多，再在基準上下 ±N_JITTER 抖動，夾在 N_RANGE 內 */
    function nAt(level, rand) {
        rand = rand || Math.random;                     /* 沒有傳亂數函式就用 Math.random（測試時可以傳固定的亂數，結果才能重現） */
        var base = kit.ramp(level, N_RANGE[0], N_RANGE[1], RAMP_LEVELS);
        var n = 2 * Math.round((base + kit.randFloat(-N_JITTER, N_JITTER, rand)) / 2);  /* kit.randFloat(最小, 最大, rand)：隨機小數 */
        var lo = 2 * Math.ceil(N_RANGE[0] / 2), hi = 2 * Math.floor(N_RANGE[1] / 2);  /* Math.floor：無條件捨去成整數 */
        return kit.clamp(n, lo, hi);                    /* kit.clamp(值, 最小, 最大)：把數值限制在範圍內（太小就取最小、太大就取最大） */
    }
    /* 數數量的動畫計畫：左右各 nl、nr 個——先左右成對數 min(nl,nr) 組（綠＋藍），再數多出來的（那一邊 side：−1 左、＋1 右、0 一樣多）變紅色 */
    function countPlan(nl, nr) { return { pairs: Math.min(nl, nr), extra: Math.abs(nl - nr), side: nl > nr ? -1 : (nr > nl ? 1 : 0) }; }  /* Math.abs：取絕對值（去掉負號） */
    /* 動畫進度 e（0～1）時已經數了幾組、幾個多出來的：每個步驟一樣久，先數成對的、再數多出來的 */
    function planAt(plan, e) {
        var total = plan.pairs + plan.extra, n = Math.round(total * e);  /* Math.round：四捨五入成整數 */
        return { pairs: Math.min(n, plan.pairs), extra: Math.max(0, n - plan.pairs) };
    }
    /* 兩個圓能不能放在一起：圓心距離 ≥ (1 − OVERLAP) ×（r1＋r2）／… 這裡用「距離 ≥ 0.4×(r1+r2)」（重疊最多 60%） */
    function minDist(r1, r2) { return (1 - OVERLAP) * (r1 + r2); }
    /* ═══ 圈選與點選 ═══ */
    /* 點 (x, y) 在不在多邊形 poly（[{ x, y }]，頭尾自動相連）裡面：從這一點往右射一條線，跟邊交叉奇數次就是在裡面 */
    function pointInPolygon(x, y, poly) {
        var inside = false;
        for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
            var a = poly[i], b = poly[j];
            if ((a.y > y) !== (b.y > y) && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) inside = !inside;
        }
        return inside;
    }
    /* 多邊形的面積（鞋帶公式） */
    function polygonArea(poly) {
        var s = 0;
        for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) s += (poly[j].x + poly[i].x) * (poly[j].y - poly[i].y);
        return Math.abs(s) / 2;                         /* Math.abs：取絕對值（去掉負號） */
    }
    /* 圈到了誰：中心點在範圍裡的人（回傳 circles 的索引） */
    function insideLasso(circles, poly) {
        var out = [];
        if (poly.length >= 3) circles.forEach(function (c, i) { if (pointInPolygon(c.x, c.y, poly)) out.push(i); });  /* forEach：對陣列的每個元素各做一次 */
        return out;
    }
    /* 點到了誰：中心離手指最近、而且在「半徑＋TAP_PAD」以內的那一個；沒點到任何人回傳 −1 */
    function hitPerson(circles, x, y) {
        var best = -1, bd = 1e9;
        circles.forEach(function (c, i) { var d = kit.dist(x, y, c.x, c.y); if (d <= c.r + TAP_PAD && d < bd) { bd = d; best = i; } });
        return best;
    }
    /* 出一關：回傳 { circles:[{x,y,r}], N（偶數）, skew, W, H }；亂數放人（越後面越擠在某一側） */
    function makeLevel(level, W, H, rand) {
        rand = rand || Math.random;
        var skew = skewAt(level);
        for (var tr = 0; tr < TRIES; tr++) {            /* 用亂數一直重抽，最多 TRIES 次，放得下全部的人就收下 */
            var N = nAt(level, rand);
            /* 擠在哪裡：偏離中央至少 skew×0.28 倍畫面寬，左右隨機；擠成的區域寬度＝畫面寬的 0.3～0.18（越不平均越窄） */
            var side = rand() < 0.5 ? -1 : 1, cc = W / 2 + side * kit.randFloat(0.35, 1, rand) * skew * W * 0.34, sigma = W * kit.lerp(0.14, 0.07, skew / SKEW_MAX);
            var cs = [], ok = true, i, k;
            for (i = 0; i < N && ok; i++) {
                var placed = false;
                for (k = 0; k < 400 && !placed; k++) {
                    var r = kit.randInt(R_RANGE[0], R_RANGE[1], rand), x, y = kit.randFloat(EDGE + r, H - EDGE - r, rand);  /* kit.randInt(最小, 最大, rand)：隨機整數（含最小與最大） */
                    if (rand() < skew && k < 200) {                       /* 擠在 cc 附近（高斯分布，用兩個均勻亂數相加近似）；試太多次還放不下就改放別的地方 */
                        x = cc + (rand() + rand() + rand() - 1.5) * 2 * sigma;
                    } else x = kit.randFloat(EDGE + r, W - EDGE - r, rand);
                    if (x < EDGE + r || x > W - EDGE - r) continue;
                    var clash = false;
                    for (var j = 0; j < cs.length; j++) {
                        var dx = cs[j].x - x, dy = cs[j].y - y, md = minDist(cs[j].r, r);
                        if (dx * dx + dy * dy < md * md) { clash = true; break; }
                    }
                    if (!clash) { cs.push({ x: x, y: y, r: r }); placed = true; }
                }
                if (!placed) ok = false;
            }
            if (ok) return { circles: cs, N: N, skew: skew, W: W, H: H };
        }
        return null;
    }
    /* 結算畫面的評語：依成績回傳一句話 */
    function rating(n) {
        if (n >= 20) return '一眼看穿！';
        if (n >= 12) return '數得真準！';
        if (n >= 7) return '不錯喔！';
        if (n >= 3) return '再接再厲！';
        return '先分區數一數，再圈一半，再試一次！';
    }

    /* mount：選單按下這款遊戲時會呼叫它。把「闖關」的流程（第幾關、過關、失敗、結算、最佳紀錄）交給共用骨架 kit.run，我們只提供 setup（每一關怎麼畫）、rating（評語）等小零件。 */
    function mount(root, ctx) {
        Reaction.emojiPng.whenReady(root, function () { kit.run(root, ctx, {   /* 人像改貼 PNG（每種裝置看到的都一樣）：圖集載好才開始 */
            id: ID, G: G, maxLevel: MAX_LEVEL, goodAt: 5,
            numText: function (v) { return v + ' 關'; },
            rating: rating,
            lines: function (S) { return ['通過 ' + S.cleared + ' 關']; },
            stageClass: 'halfcrowd-stage',
            setup: setup
        }); });
    }

    /* setup(api)：每一關開始時呼叫一次，負責出題並把這一關的畫面建出來。api 是共用骨架給的工具：api.stage（這一關的畫面容器）、api.level（第幾關）、
       api.after（延遲執行，換關後自動作廢）、api.timer（倒數計時）、api.pass／api.fail（過關／失敗）。 */
    function setup(api) {
        var stage = api.stage, level = api.level, my = api.my;
        kit.bgStripe(stage, my, level, BG);            /* 在舞台最底下墊一層淡淡的動態棋盤格（BG.from 關之後才出現），干擾對人數多寡的判斷 */
        var W = stage.clientWidth || 472, H = stage.clientHeight || 640;
        var TOP = 48, BOT = 84 + 12;                              /* 上方數量列高度、下方按鈕區高度 */
        var AH = H - TOP - BOT;                                   /* 人群區高度 */
        var q = makeLevel(level, W, AH, api.rand);
        api.info = q;                                   /* 把這一關的題目資料掛在 api.info，測試與 debug 用（玩家看不到） */
        console.log('[一半的人] 第 ' + level + ' 關：' + q.N + ' 個人（要選 ' + (q.N / 2) + ' 個）、不平均程度 ' + q.skew.toFixed(2));  /* 在瀏覽器主控台（按 F12）印出這一關的出題內容，方便除錯與驗證 */

        var ask = h('span', { 'class': 'halfcrowd-count__ask', text: '圈出剛好一半的人' });
        var info = h('div', { 'class': 'halfcrowd-count' }, [ask]);
        stage.appendChild(info);                        /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
        var svg = kit.svg('svg', { 'class': 'halfcrowd-svg', viewBox: '0 0 ' + W + ' ' + AH, width: W, height: AH }, stage);  /* kit.svg(標籤, 屬性, 父元素)：建立 SVG 向量圖形元素（形狀、線條…），畫圖用，放大縮小不會糊 */
        svg.style.top = TOP + 'px';
        /* 圖層由下到上：數數的色圈 → 人像 → 已選取的黑框 → 正在畫的圈。
           色圈先畫、人像後畫：色圈比人像大，這樣才不會有人的色圈蓋住鄰居的臉 */
        var ringLayer = kit.svg('g', {}, svg), faceLayer = kit.svg('g', {}, svg);
        var selLayer = kit.svg('g', {}, svg), lasso = kit.svg('path', { 'class': 'halfcrowd-lasso', d: '' }, svg);
        var els = q.circles.map(function (c) {          /* map：把陣列的每個元素轉換成別的東西，回傳新陣列 */
            var cir = kit.svg('circle', { cx: c.x.toFixed(2), cy: c.y.toFixed(2), r: (c.r * RING_SCALE).toFixed(2), 'class': 'halfcrowd-circle' }, ringLayer);
            Reaction.emojiPng.svg(faceLayer, kit.pick(kit.PERSON_EMOJI, api.rand), c.x, c.y, c.r * 2 * FACE_SCALE, 'halfcrowd-face');  /* 貼圖集裡的人像（每個人隨機一種；kit.pick(陣列, rand)：從陣列隨機挑一個元素） */
            return cir;
        });
        var sels = q.circles.map(function (c) { return kit.svg('circle', { cx: c.x.toFixed(2), cy: c.y.toFixed(2), r: (c.r * SEL_SCALE).toFixed(2), 'class': 'halfcrowd-sel halfcrowd-sel--off' }, selLayer); });
        if (SHOW_CENTER) q.circles.forEach(function (c) { kit.svg('circle', { cx: c.x.toFixed(2), cy: c.y.toFixed(2), r: 2.4, 'class': 'halfcrowd-dot' }, svg); });

        /* 接手指的透明層：蓋在人群區上面（SVG 本身不吃點擊） */
        var pad = h('div', { 'class': 'halfcrowd-pad' });
        pad.style.top = TOP + 'px'; pad.style.height = AH + 'px';
        stage.appendChild(pad);
        var clearBtn = h('button', { 'class': 'btn btn--line halfcrowd-clear', text: '全部取消' });
        var okBtn = h('button', { 'class': 'btn btn--go halfcrowd-ok', text: '計算數量' });
        stage.appendChild(clearBtn); stage.appendChild(okBtn);
        var msg = h('div', { 'class': 'halfcrowd-msg' });
        stage.appendChild(msg);

        var selected = q.circles.map(function () { return false; }), locked = false, hint = null;
        function paintSel() { selected.forEach(function (on, i) { sels[i].classList.toggle('halfcrowd-sel--off', !on); }); }  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
        function dropHint() { if (hint) { hint.remove(); hint = null; } }
        function pathOf(pts) { return pts.map(function (p, i) { return (i ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1); }).join(' ') + ' Z'; }
        /* 圈完了：中心在範圍裡的人全部選起來 */
        function applyLasso(poly) {
            var ids = insideLasso(q.circles, poly), added = 0;
            ids.forEach(function (i) { if (!selected[i]) { selected[i] = true; added++; } });
            if (added) Sfx.play('tick');                /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
            paintSel();
            return ids;
        }
        /* 點一下：點到的人加選／取消 */
        function tapAt(x, y) {
            var i = hitPerson(q.circles, x, y);
            if (i >= 0) { selected[i] = !selected[i]; Sfx.play('click'); paintSel(); }
            return i;
        }
        /* 手指（或滑鼠）按下、移動、放開：移動超過 TAP_SLOP 就是在畫圈，否則是點一下 */
        var drawing = null;                             /* { id 哪一根手指, pts 路徑, moved 是不是在畫圈 } */
        pad.addEventListener('pointerdown', function (e) {  /* 指標事件（pointer）：手指與滑鼠通用，分成按下、移動、放開三種 */
            if (locked || api.over || drawing) return;
            e.preventDefault();                         /* preventDefault：取消瀏覽器的預設動作（例如拖曳時的捲動、文字選取） */
            try { pad.setPointerCapture(e.pointerId); } catch (err) { }  /* setPointerCapture：手指移出元素範圍後，仍然持續收到這個元素的移動事件（拖曳才不會中斷） */
            dropHint();
            drawing = { id: e.pointerId, pts: [kit.localPt(e, pad)], moved: false };
        });
        pad.addEventListener('pointermove', function (e) {
            if (!drawing || drawing.id !== e.pointerId || locked) return;
            var p = kit.localPt(e, pad), first = drawing.pts[0], last = drawing.pts[drawing.pts.length - 1];
            if (kit.dist(p.x, p.y, last.x, last.y) < 4) return;   /* 太近的點不記，路徑不會太密 */
            drawing.pts.push(p);
            if (!drawing.moved && kit.dist(p.x, p.y, first.x, first.y) > TAP_SLOP) drawing.moved = true;
            if (drawing.moved) lasso.setAttribute('d', pathOf(drawing.pts));  /* setAttribute：設定元素的 HTML 屬性（例如 aria-label、data-xxx） */
        });
        function endDraw(e, cancelled) {
            if (!drawing || drawing.id !== e.pointerId) return;
            var d = drawing; drawing = null;
            lasso.setAttribute('d', '');
            if (cancelled || locked) return;
            if (d.moved && polygonArea(d.pts) >= MIN_AREA) applyLasso(d.pts);
            else tapAt(d.pts[0].x, d.pts[0].y);
        }
        pad.addEventListener('pointerup', function (e) { endDraw(e, false); });
        pad.addEventListener('pointercancel', function (e) { endDraw(e, true); });
        kit.onTap(clearBtn, function () {               /* kit.onTap(元素, 函式)：幫元素綁定「點一下」的動作（手機觸控與電腦滑鼠通用，反應比一般 click 快） */
            if (locked || api.over) return;
            dropHint();
            selected = selected.map(function () { return false; }); paintSel(); Sfx.play('click');
        });
        /* 操作提示（只在第一次進遊戲時）：手指＋箭頭，示範拖曳 */
        if (level === 1 && kit.once('halfcrowd.hint')) {  /* kit.once(key)：同一個頁面只有第一次回傳 true（用來讓提示只出現一次） */
            hint = kit.fingerHint(stage, { mode: 'drag', x: W * 0.25, y: TOP + AH * 0.35, dx: W * 0.45, dy: AH * 0.2, delay: 400, text: '用手指畫圈，圈起一半的人' });
        }

        /* 計算數量：已選的依序變綠、沒選的依序變藍，上方同步顯示數量 */
        function count() {
            if (locked || api.over) return;
            locked = true; drawing = null; lasso.setAttribute('d', ''); api.stopTimer();   /* 按了「計算數量」：停掉這一關的倒數（時間橫條停在原地） */
            dropHint(); clearBtn.disabled = true; okBtn.disabled = true;
            Sfx.play('click');
            var yes = [], no = [];
            q.circles.forEach(function (c, i) { (selected[i] ? yes : no).push({ i: i, x: c.x, y: c.y }); });
            /* 兩組都從上往下數（同一排由左往右） */
            var byPos = function (a, b) { return a.y - b.y || a.x - b.x; };
            yes.sort(byPos); no.sort(byPos);               /* sort：排序；比較函式回傳負數代表 a 排前面、回傳正數代表 b 排前面 */
            selLayer.classList.add('halfcrowd-sel--hide');   /* 數的時候把橘框收起來，綠、藍、紅圈才看得清楚 */
            var gEl = h('span', { 'class': 'halfcrowd-count__g', text: '選到 0' }), bEl = h('span', { 'class': 'halfcrowd-count__b', text: '0 沒選' }), exEl = h('span', { 'class': 'halfcrowd-count__r', text: '' });
            info.innerHTML = '';
            [gEl, h('span', { 'class': 'halfcrowd-count__vs', text: '：' }), bEl].forEach(function (n) { info.appendChild(n); });
            var plan = countPlan(yes.length, no.length), shownP = 0, shownX = 0;
            if (plan.extra) { if (plan.side < 0) info.insertBefore(exEl, gEl); else info.appendChild(exEl); }
            function show(e) {
                var st = planAt(plan, e);
                for (; shownP < st.pairs; shownP++) { els[yes[shownP].i].classList.add('halfcrowd-circle--g'); els[no[shownP].i].classList.add('halfcrowd-circle--b'); }
                var big = plan.side < 0 ? yes : no;
                for (; shownX < st.extra; shownX++) els[big[plan.pairs + shownX].i].classList.add('halfcrowd-circle--r');
                gEl.textContent = '選到 ' + st.pairs; bEl.textContent = st.pairs + ' 沒選';  /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
                exEl.textContent = st.extra ? (plan.side < 0 ? st.extra + ' 紅色 ＋' : '＋ ' + st.extra + ' 紅色') : '';
            }
            my.tween(COUNT_STEP_MS, show, kit.linear).then(function () {  /* my.tween(毫秒, 函式)：動畫補間：在這段時間內，函式每一幀會收到 0→1 的進度 */
                show(1);
                var ok = yes.length === no.length;
                if (ok) {
                    Sfx.play('ok'); info.classList.add('halfcrowd-count--ok');
                    msg.textContent = '剛好一半！各 ' + yes.length + ' 個'; msg.classList.add('halfcrowd-msg--ok');
                    api.pass({ gain: 1, delay: 1100 }); /* api.pass({ delay })：宣告「過關」，delay 毫秒後進下一關（最後一關則進結算） */
                } else {
                    Sfx.play('bad'); info.classList.add('halfcrowd-count--bad');
                    msg.textContent = '多出來的 ' + plan.extra + ' 個是紅色'; msg.classList.add('halfcrowd-msg--bad');
                    api.fail({ delay: 2200, lines: ['這一關有 ' + q.N + ' 個人，一半是 ' + (q.N / 2) + ' 個', '你選了 ' + yes.length + ' 個、沒選 ' + no.length + ' 個'] });  /* api.fail({ delay, lines })：宣告「失敗」，delay 毫秒後進結算畫面，lines 是結算要多寫的說明行 */
                }
            });
        }
        /* 時間限制（V1.58.0）：時間橫條跑完就用目前選到的人「計算數量」（api.timer 會在畫面最上方的時間橫條上顯示剩餘時間；按「計算數量」時 count 會先停掉倒數） */
        api.timer(timeFor(level) * 1000, function () { count(); });
        kit.onTap(okBtn, count);

        /* 驗證用：solve 選好剛好一半再計算；wrong 一個都不選就計算；lasso／tapAt／selected 讓測試模擬圈選與點選 */
        api.solve = function () { selected = selected.map(function (v, i) { return i < q.N / 2; }); paintSel(); count(); };
        api.wrong = function () { selected = selected.map(function () { return false; }); paintSel(); count(); };
        api.lasso = applyLasso;
        api.tapAt = tapAt;
        api.selected = function () { return selected.slice(); };
    }

    /* 遊戲登記資料：id 代號、name 選單上的名稱、rule 玩法說明（**包起來的是粗體重點）、mount 進場函式、score 成績規格、test 給單元測試用的內部函式。 */
    var G = {
        id: ID,
        name: '一半的人',
        rule: '畫面上有一堆人，越後面越多。**用手指畫圈，挑出剛好一半的人**：人像的正中心在圈裡就會被選取（套上橘色粗框），可以分很多次圈。**點一下某個人可以加選或取消**，「全部取消」可以重來。覺得選好了就按「計算數量」：選到的人亮綠圈、沒選的亮藍圈，**多出來的亮紅圈**，兩邊一樣多才過關。人群會越來越擠在某一邊。第 1 關限時 10 秒，之後每一關多 1 秒，時間到就用目前選到的判定。',
        mount: mount,
        score: SCORE,
        test: { TIME_FIRST: TIME_FIRST, TIME_STEP: TIME_STEP, timeFor: timeFor, FACE_SCALE: FACE_SCALE, SHOW_CENTER: SHOW_CENTER, RING_SCALE: RING_SCALE, SEL_SCALE: SEL_SCALE, TAP_PAD: TAP_PAD, TAP_SLOP: TAP_SLOP, MIN_AREA: MIN_AREA, pointInPolygon: pointInPolygon, polygonArea: polygonArea, insideLasso: insideLasso, hitPerson: hitPerson, nAt: nAt, countPlan: countPlan, planAt: planAt, N_JITTER: N_JITTER, RAMP_LEVELS: RAMP_LEVELS, skewAt: skewAt, minDist: minDist, makeLevel: makeLevel, N_RANGE: N_RANGE, R_RANGE: R_RANGE, EDGE: EDGE, OVERLAP: OVERLAP, SKEW_MAX: SKEW_MAX }
    };
    /* 把這款遊戲登記給選單（沒有這行，選單就看不到它） */
    Reaction.register(G);
})();
