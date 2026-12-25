/* ═══════════════════════════════════════════════════════════════════
   reaction_flashlight.js — 秒反應・手電筒猜圖（企劃 204）
   樣式：css/games/reaction_flashlight.css（這款專屬的 class 一律以「flashlight-」開頭；共用元件在 css/reaction_common.css）
   畫面全黑，手指拖到哪裡，手指「上方」就亮起一個圓形的光圈，黑幕底下藏著一個圖案（數字、很像的繁體字、零件數不同的圖形）。
   用光圈到處掃，猜出藏的是什麼圖案；下面四個選項隨時可以點，選對才過關。
   關卡制：選錯或來不及就結束，成績＝通過幾關。
   ───────────────────────────────────────────────────────────────────
   · 光圈的中心在手指「上方」OFFSET 像素（光圈不會被手指擋住）；手指放開，光圈就熄掉。
   · 難度線性（RAMP_LEVELS 關走到頂）：光圈半徑 RADIUS（越小，一次看到的越少）；限時 TIME_S。
   · V1.32（玩家意見：太容易，每個圖案差異太大，看到一個角落就能分辨；請改成相似度很高的圖案、加入很像的繁體中文字，越難的關卡圖案越複雜、筆劃越多）：
     舊的愛心、星星、月亮…這些剪影全部拿掉。圖案改成「一組一組長得很像的」（FAMILIES），四個選項一定來自同一組，只差一點細節：
       - 數字：長得像的數字（3 配 8、6 配 9…，SIMILAR 表）；
       - 形近的繁體字：土士工王、日曰目且、大太犬天、末未木本、己已巳巴、情清請晴、待侍持特、辨辦辮辯、鑑鑒鑄鑽、驚警驕驟、龍襲寵聾…；
       - 程式畫的圖形，差別只在「零件的數量」：正 5～8 邊形、5～8 角星（tier 1），8～11 齒的齒輪、6～9 瓣的花（tier 2），14～17 齒的齒輪、12～15 瓣的花、12～15 角星（tier 3）。
     每一組有複雜度 tier（0～3）：tier 0 是數字與 2～5 劃的字，tier 1 是 3～6 劃的字與 5～8 個零件的圖形，tier 2 是 7～15 劃的字與 6～11 個零件的圖形，
     tier 3 是 12～27 劃的字與 12～17 個零件的圖形。第 1 關到 RAMP_LEVELS 關，複雜度由 TIERS[0] 線性走到 TIERS[1]（每關再隨機上下浮動 TIER_JITTER），
     所以越難的關卡，圖案越複雜、筆劃越多。
   · 揭曉：黑幕變透明，整個圖案露出來，並用淡黃色把你掃過的範圍標出來，寫出「掃過了 X.XXXX％」。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    /* 新手導讀：整個檔案包在 (function () { ... })(); 裡（叫「立即執行函式」），裡面的變數都是這個檔案私有的，不會跟別的遊戲檔案的同名變數打架。
       檔案由上往下大致分成：① 參數區（標題寫著可以自己調整的參數：難度、秒數、文字大多在這）；② 純函式（只做計算、不碰畫面：出題、判斷對錯，單元測試直接測它們）；③ 畫面（mount 是進場、setup 是每一關開始時呼叫，負責把畫面建出來並處理點擊）。
       最後的 Reaction.register(G) 把這款遊戲「登記」給選單（沒有這行，選單就看不到它）。'use strict' 是嚴格模式：打錯變數名稱會直接報錯，而不是默默建立新變數。
       這款遊戲的代號是 'flashlight'：選單、成績、存檔都靠它；樣式在 css/games/reaction_flashlight.css，裡面的 class 名稱一律以 flashlight- 開頭。 */
    'use strict';

    var ID = 'flashlight';                              /* 這款遊戲的代號：選單、成績、存檔、CSS class 前綴都用它 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 90 };  /* 成績規格：better（max＝越大越好、min＝越小越好）、decimals 小數位數、format 顯示格式、label 名稱、min／max 合理範圍（超出範圍的成績不會送排行榜） */
    var h = UI.h, kit = Reaction.kit;                   /* h：建立網頁元素的小工具；kit：闖關遊戲共用的工具箱 */

    /* ═══ 可以自己調的參數 ═══ */
    var RAMP_LEVELS = 30;                       /* 幾關之後難度到頂 */
    var RADIUS = [36, 6];                      /* 光圈半徑（像素）：第 1 關 → 到頂 */
    var TIME_S = [10, 20];                      /* 作答限時（秒）：第 1 關 → 到頂 */
    var OFFSET_GAP = 26;                        /* 光圈下緣離手指多遠（光圈中心在手指上方 半徑＋這個數字 處） */
    var TIERS = [0, 3];                         /* 圖案複雜度（0～3 共四級）：第 1 關 → 到頂。0＝數字與筆劃很少的字，3＝筆劃很多的字、零件很多的圖形 */
    var TIER_JITTER = 0.7;                      /* 每一關的複雜度會隨機上下浮動（±這個數字），不會剛好一關一級；0＝不浮動 */
    var PIC = { size: 480, top: 44 };           /* 圖案的邊長與離遊戲區上緣的距離 */
    var MAX_LEVEL = 90;                             /* 最後一關：過了第 90 關就算全破（也是成績的上限） */
    var DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];  /* 手電筒可能照出的數字 0～9 */
    /* 長得像的數字（選項會優先挑這些） */
    var SIMILAR = { '0': ['6', '8', '9'], '1': ['7', '4', '2'], '2': ['7', '3', '5'], '3': ['8', '5', '2'], '4': ['1', '9', '7'], '5': ['6', '3', '8'], '6': ['5', '8', '0', '9'], '7': ['1', '2', '9'], '8': ['3', '6', '0', '9'], '9': ['4', '8', '0', '6'] };
    /* 「長得很像」的一組圖案：四個選項一定來自同一組（只差一點細節）。tier＝複雜度（0 最簡單、3 最複雜）。
       ids 是字的話直接寫字；圖形的 id 是「種類＋零件數」：p＝正 n 邊形、s＝n 角星、g＝n 齒的齒輪、f＝n 瓣的花（picSvg 畫出來）。kind 'digit'＝數字（用 SIMILAR 表挑長得像的） */
    /* V1.33：形近的繁體字改用共用資料庫 js/similar_chars.js（SimilarChars）：至少 4 個字的字群都拿來用，
       複雜度依「平均筆劃」分級（CHAR_TIER：平均 ≤ 4.5 劃＝0、≤ 7 劃＝1、≤ 15 劃＝2、其餘＝3）；數字與程式畫的圖形照舊寫在這裡。 */
    var CHAR_TIER = [4.5, 7, 15];
    function charTier(s) { return s <= CHAR_TIER[0] ? 0 : s <= CHAR_TIER[1] ? 1 : s <= CHAR_TIER[2] ? 2 : 3; }
    var FAMILIES = [
        { tier: 0, kind: 'digit' },
        { tier: 1, ids: ['p5', 'p6', 'p7', 'p8'] }, { tier: 1, ids: ['s5', 's6', 's7', 's8'] },
        { tier: 2, ids: ['g8', 'g9', 'g10', 'g11'] }, { tier: 2, ids: ['f6', 'f7', 'f8', 'f9'] },
        { tier: 3, ids: ['g14', 'g15', 'g16', 'g17'] }, { tier: 3, ids: ['f12', 'f13', 'f14', 'f15'] }, { tier: 3, ids: ['s12', 's13', 's14', 's15'] }
    ].concat(charFamilies());
    /* 從共用資料庫做出「字的組」：同一個字在資料庫裡可能屬於好幾組，這裡只留第一次出現的那組（每個字只在一組裡），
       剩下不到 4 個字的組就不用（四個選項一定要來自同一組） */
    function charFamilies() {
        var used = {}, out = [];
        SimilarChars.groups({ minSize: 4 }).forEach(function (g) {  /* forEach：對陣列的每個元素各做一次 */
            var ids = g.chars.filter(function (c) { return !used[c]; });  /* filter：留下符合條件的元素，回傳新陣列 */
            if (ids.length < 4) return;
            ids.forEach(function (c) { used[c] = 1; });
            out.push({ tier: charTier(g.s), ids: ids });
        });
        return out;
    }
    var SHAPE_P = 0.25;                         /* 這一級同時有「字」和「圖形」時，抽到圖形的機率（字的組比較多，不調的話圖形很少出現） */

    /* ═══ 純函式（也給 Node 測試用）═══ */
    function radiusFor(level) { return kit.ramp(level, RADIUS[0], RADIUS[1], RAMP_LEVELS); }  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */
    function timeMs(level) { return Math.round(kit.ramp(level, TIME_S[0], TIME_S[1], RAMP_LEVELS) * 1000); }  /* Math.round：四捨五入成整數 */
    function isDigit(id) { return DIGITS.indexOf(id) >= 0; }  /* indexOf：找元素在陣列（或字串）裡的位置，找不到回傳 −1（所以 < 0 代表「不在裡面」） */
    /* 圖形的 id（p5、s6、g10、f8…）拆成 { kind, n }，不是圖形回傳 null */
    function shapeOf(id) { var m = /^([psgf])(\d+)$/.exec(id); return m ? { kind: m[1], n: Number(m[2]) } : null; }
    function isChar(id) { return typeof id === 'string' && id.length === 1 && id.charCodeAt(0) >= 0x4E00 && id.charCodeAt(0) <= 0x9FFF; }
    /* 這個圖案屬於複雜度第幾級（數字算 0） */
    function tierOf(id) {
        if (isDigit(id)) return 0;
        for (var i = 0; i < FAMILIES.length; i++) if (FAMILIES[i].ids && FAMILIES[i].ids.indexOf(id) >= 0) return FAMILIES[i].tier;
        return 0;
    }
    /* 第 level 關的複雜度（整數）：從 TIERS[0] 線性走到 TIERS[1]，每關隨機浮動 ±TIER_JITTER，夾在 0～3 */
    function tierFor(level, rand) {
        var c = kit.ramp(level, TIERS[0], TIERS[1], RAMP_LEVELS);
        return kit.clamp(Math.round(c + ((rand || Math.random)() * 2 - 1) * TIER_JITTER), 0, 3);  /* kit.clamp(值, 最小, 最大)：把數值限制在範圍內（太小就取最小、太大就取最大） */
    }
    /* 出一關：{ target 藏的圖案, options 四個選項（已洗牌，都來自同一組很像的圖案）, answer 答案是第幾個選項, tier 這一關的複雜度 } */
    function makeLevel(level, rand) {
        rand = rand || Math.random;                     /* 沒有傳亂數函式就用 Math.random（測試時可以傳固定的亂數，結果才能重現） */
        var tier = tierFor(level, rand), cands = FAMILIES.filter(function (x) { return x.tier === tier; });
        if (!cands.length) cands = FAMILIES;
        /* 先決定是「圖形」還是「字／數字」，再從那一類挑一組 */
        var shapeFams = cands.filter(function (x) { return x.ids && shapeOf(x.ids[0]); }), otherFams = cands.filter(function (x) { return !(x.ids && shapeOf(x.ids[0])); });
        if (shapeFams.length && otherFams.length) cands = rand() < SHAPE_P ? shapeFams : otherFams;
        var fam = kit.pick(cands, rand), target, others;  /* kit.pick(陣列, rand)：從陣列隨機挑一個元素 */
        if (fam.kind === 'digit') {
            target = kit.pick(DIGITS, rand);
            others = kit.shuffle(SIMILAR[target], rand).slice(0, 3);  /* kit.shuffle(陣列, rand)：把陣列隨機洗牌，回傳新陣列（不會動到原本的） */
            var rest = kit.shuffle(DIGITS.filter(function (d) { return d !== target && others.indexOf(d) < 0; }), rand);
            while (others.length < 3) others.push(rest.shift());
        } else {
            target = kit.pick(fam.ids, rand);
            others = kit.sample(fam.ids.filter(function (x) { return x !== target; }), 3, rand);  /* kit.sample(陣列, n, rand)：從陣列隨機取 n 個不重複的元素 */
        }
        var options = kit.shuffle([target].concat(others), rand);
        return { target: target, options: options, answer: options.indexOf(target), tier: tier };
    }
    /* 掃過的範圍：points（光圈中心）、半徑 r，在圖案的方框 box（{x,y,w,h}）裡取 40×40 個取樣點，有幾成被光圈照到？（0～1） */
    function coverage(points, r, box) {
        var N = 40, hit = 0;
        for (var i = 0; i < N; i++) for (var j = 0; j < N; j++) {
            var x = box.x + (i + 0.5) / N * box.w, y = box.y + (j + 0.5) / N * box.h;
            for (var k = 0; k < points.length; k++) { var dx = x - points[k].x, dy = y - points[k].y; if (dx * dx + dy * dy <= r * r) { hit++; break; } }
        }
        return hit / (N * N);
    }
    /* 圖案的 SVG（畫在 100×100，用 currentColor 上色）：數字與繁體字用文字（筆劃多的字用細一點的字重，細節才看得清楚）、圖形用多邊形／路徑。
       serif：true＝改用明體（宋體）字型（--font-note：Noto Serif TC → 宋體 → 新細明體 → serif）。
       V1.34（玩家意見）：上方被光照出來的題目圖案用黑體（--font-ui），下方的答案選項用明體，故意跟題目字型不一樣，
       玩家不能只靠「筆劃的粗細、字型的樣子」去比對，要靠字的結構。圖形（多邊形、星、齒輪、花）沒有字型，不受影響。 */
    function picSvg(id, serif) {
        var body, sh = shapeOf(id), i, k, ff = serif ? 'var(--font-note)' : 'var(--font-ui)';
        if (isDigit(id)) body = '<text x="50" y="80" text-anchor="middle" font-size="96" font-weight="900" style="font-family:' + ff + '">' + id + '</text>';
        else if (isChar(id)) body = '<text x="50" y="83" text-anchor="middle" font-size="94" font-weight="' + (tierOf(id) >= 2 ? 500 : 700) + '" style="font-family:' + ff + '">' + id + '</text>';
        else if (sh && sh.kind === 'p') {                                           /* 正 n 邊形（一個頂點朝上） */
            var pp = [];
            for (i = 0; i < sh.n; i++) { var a1 = -Math.PI / 2 + i * 2 * Math.PI / sh.n; pp.push((50 + 46 * Math.cos(a1)).toFixed(1) + ',' + (52 + 46 * Math.sin(a1)).toFixed(1)); }
            body = '<polygon points="' + pp.join(' ') + '"/>';
        } else if (sh && sh.kind === 's') {                                         /* n 角星：外圈 47、內圈依角數調整，角越多內圈越大（尖角才不會擠成一團） */
            var sp = [], ri = 47 * Math.min(0.8, 0.5 + 0.025 * (sh.n - 5));
            for (i = 0; i < 2 * sh.n; i++) { var r1 = i % 2 === 0 ? 47 : ri, a2 = -Math.PI / 2 + i * Math.PI / sh.n; sp.push((50 + r1 * Math.cos(a2)).toFixed(1) + ',' + (52 + r1 * Math.sin(a2)).toFixed(1)); }
            body = '<polygon points="' + sp.join(' ') + '"/>';
        } else if (sh && sh.kind === 'g') {                                         /* n 齒的齒輪：圓盤（中間挖洞）＋ n 個齒 */
            var tw = Math.max(5, Math.min(9, 113 / sh.n)).toFixed(1);
            body = '<path fill-rule="evenodd" d="M20 50 a30 30 0 1 0 60 0 a30 30 0 1 0 -60 0 Z M39 50 a11 11 0 1 1 22 0 a11 11 0 1 1 -22 0 Z"/>';
            for (k = 0; k < sh.n; k++) body += '<rect x="' + (50 - tw / 2).toFixed(2) + '" y="8" width="' + tw + '" height="18" rx="1.5" transform="rotate(' + (k * 360 / sh.n).toFixed(2) + ' 50 50)"/>';
        } else if (sh && sh.kind === 'f') {                                         /* n 瓣的花：n 片橢圓花瓣繞著圓心 */
            var rx = Math.max(4.5, Math.min(13, 2 * Math.PI * 27 / sh.n * 0.46)).toFixed(2);
            body = '<circle cx="50" cy="50" r="11"/>';
            for (k = 0; k < sh.n; k++) body += '<ellipse cx="50" cy="26" rx="' + rx + '" ry="19" transform="rotate(' + (k * 360 / sh.n).toFixed(2) + ' 50 50)"/>';
        } else body = '<text x="50" y="80" text-anchor="middle" font-size="96" font-weight="900" style="font-family:' + ff + '">?</text>';
        return '<svg viewBox="0 0 100 100" aria-hidden="true" fill="currentColor">' + body + '</svg>';
    }
    var CN = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
    function cnNum(n) { return n <= 10 ? CN[n] : (n < 20 ? '十' + CN[n - 10] : String(n)); }
    function nameOf(id) {
        if (isDigit(id)) return '數字 ' + id;
        var sh = shapeOf(id);
        if (!sh) return id;
        return sh.kind === 'p' ? '正' + cnNum(sh.n) + '邊形' : sh.kind === 's' ? cnNum(sh.n) + '角星' : sh.kind === 'g' ? cnNum(sh.n) + '個齒的齒輪' : cnNum(sh.n) + '片花瓣的花';
    }
    /* 結算畫面的評語：依成績回傳一句話 */
    function rating(n) {
        if (n >= 25) return '火眼金睛！';
        if (n >= 15) return '推理高手！';
        if (n >= 8) return '不錯喔！';
        if (n >= 3) return '再接再厲！';
        return '光圈掃快一點，抓住特徵，再來一次！';
    }

    var maskSeq = 0;
    /* mount：選單按下這款遊戲時會呼叫它。把「闖關」的流程（第幾關、過關、失敗、結算、最佳紀錄）交給共用骨架 kit.run，我們只提供 setup（每一關怎麼畫）、rating（評語）等小零件。 */
    function mount(root, ctx) {
        kit.run(root, ctx, {
            id: ID, G: G, maxLevel: MAX_LEVEL, goodAt: 6, stageClass: 'flashlight-stage',
            numText: function (v) { return v + ' 關'; },
            rating: rating,
            lines: function (S) { return ['通過 ' + S.cleared + ' 關']; },
            setup: setup
        });
    }

    /* setup(api)：每一關開始時呼叫一次，負責出題並把這一關的畫面建出來。api 是共用骨架給的工具：api.stage（這一關的畫面容器）、api.level（第幾關）、
       api.after（延遲執行，換關後自動作廢）、api.timer（倒數計時）、api.pass／api.fail（過關／失敗）。 */
    function setup(api) {
        var stage = api.stage, level = api.level;       /* stage：這一關的畫面容器（要畫的東西都放進去）；level：現在是第幾關 */
        var q = makeLevel(level, api.rand);
        api.info = q;                                   /* 把這一關的題目資料掛在 api.info，測試與 debug 用（玩家看不到） */
        var R = radiusFor(level);
        console.log('[手電筒猜圖] 第 ' + level + ' 關：藏的是 ' + nameOf(q.target) + '，選項 ' + q.options.map(nameOf).join('／') + '；光圈半徑 ' + R.toFixed(2) + '，限時 ' + timeMs(level) + ' ms');  /* 在瀏覽器主控台（按 F12）印出這一關的出題內容，方便除錯與驗證 */

        var W = stage.clientWidth || 472, H = stage.clientHeight || 640;
        var box = { x: Math.round((W - PIC.size) / 2), y: PIC.top, w: PIC.size, h: PIC.size };
        var mid = 'flashlight-m' + (++maskSeq);
        var svg = kit.svg('svg', { 'class': 'flashlight-svg', viewBox: '0 0 ' + W + ' ' + H, width: W, height: H }, stage);  /* kit.svg(標籤, 屬性, 父元素)：建立 SVG 向量圖形元素（形狀、線條…），畫圖用，放大縮小不會糊 */
        /* 畫面的疊法（由下往上）：整個畫面的暗色磚牆（主題背景 SKIN.bg）→ 被照亮的那一圈 → 光柱、光圈的邊。
           「被照亮的那一圈」＝同一面牆的明亮版＋牆上的圖案，用一個圓形的 clipPath 裁切，只露出光圈裡面的部分；
           明亮版跟背景用同一個函式畫、位置也對齊，所以磚縫會剛好接起來，看起來就是原本的牆被手電筒照亮。 */
        var defs = kit.svg('defs', {}, svg), clip = kit.svg('clipPath', { id: mid }, defs), hole = kit.svg('circle', { cx: -999, cy: -999, r: R }, clip);
        var lit = kit.svg('g', { 'class': 'flashlight-lit', 'clip-path': 'url(#' + mid + ')' }, svg), o0 = window.Skin ? Skin.at(stage) : { x: 0, y: 0 }, fx0 = window.Skin ? Skin.fx() : null;
        kit.svg('rect', { x: -o0.x, y: -o0.y, width: fx0 ? fx0.W : W, height: fx0 ? fx0.H : H, 'class': 'flashlight-bg' }, lit);
        if (fx0) { Skin.img(lit, 'flashlight-lit' + fx0.W + 'x' + fx0.H, -o0.x, -o0.y, fx0.W, fx0.H, function (x, w, hh) { wall(x, w, hh, LIT); }, 2); setLight(stage, false); }
        var pic = kit.svg('g', { transform: 'translate(' + box.x + ',' + box.y + ') scale(' + (PIC.size / 100) + ')', 'class': 'flashlight-pic' }, lit);
        pic.innerHTML = picSvg(q.target).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
        var beam = kit.svg('path', { 'class': 'flashlight-beam', d: '' }, svg);          // 從手指照到光圈的光柱
        var ring = kit.svg('circle', { cx: -999, cy: -999, r: R, 'class': 'flashlight-ring' }, svg);
        var gScan = kit.svg('g', { 'class': 'flashlight-scan' }, svg);
        var tip = h('div', { 'class': 'flashlight-tip', text: '手指在磚牆上拖曳，照出牆上的圖案' });  /* tip：盤面下方的提示文字（操作說明、出錯的原因會寫在這裡） */
        stage.appendChild(tip);                         /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
        var items = q.options.map(function (id, i) { return { html: picSvg(id, true), kind: 'line', cls: 'flashlight-opt', onTap: function () { judge(i); } }; });  /* map：把陣列的每個元素轉換成別的東西，回傳新陣列 */
        var grid = kit.btnGrid(stage, items, { h: 96, gap: 8 });  /* kit.btnGrid：共用的按鈕列（一排大按鈕） */
        var centers = [], dragging = null, lastC = null;
        function light(pt) {
            var c = { x: pt.x, y: pt.y - (R + OFFSET_GAP) };
            hole.setAttribute('cx', c.x); hole.setAttribute('cy', c.y); ring.setAttribute('cx', c.x); ring.setAttribute('cy', c.y);  /* setAttribute：設定元素的 HTML 屬性（例如 aria-label、data-xxx） */
            ring.setAttribute('visibility', 'visible');
            beam.setAttribute('d', 'M' + (pt.x - 5) + ',' + pt.y + ' L' + (c.x - R).toFixed(1) + ',' + c.y + ' A' + R + ',' + R + ' 0 0 0 ' + (c.x + R).toFixed(1) + ',' + c.y + ' L' + (pt.x + 5) + ',' + pt.y + ' Z');
            /* 記下掃過的位置（每移動超過半徑的 1/3 才記一個，省記憶體） */
            if (!lastC || kit.dist(c.x, c.y, lastC.x, lastC.y) >= R / 3) { centers.push(c); lastC = c; }
        }
        function dark() { hole.setAttribute('cx', -999); ring.setAttribute('visibility', 'hidden'); beam.setAttribute('d', ''); }
        dark();
        stage.addEventListener('pointerdown', function (e) {  /* 指標事件（pointer）：手指與滑鼠通用，分成按下、移動、放開三種 */
            if (api.over || dragging != null) return;
            if (e.target.closest && e.target.closest('.rx-grid')) return;            /* 按在選項上，不是掃描 */
            e.preventDefault();                         /* preventDefault：取消瀏覽器的預設動作（例如拖曳時的捲動、文字選取） */
            try { stage.setPointerCapture(e.pointerId); } catch (err) { }  /* setPointerCapture：手指移出元素範圍後，仍然持續收到這個元素的移動事件（拖曳才不會中斷） */
            dragging = e.pointerId; light(kit.localPt(e, stage));
        });
        stage.addEventListener('pointermove', function (e) { if (dragging === e.pointerId && !api.over) light(kit.localPt(e, stage)); });
        function end(e) { if (dragging === e.pointerId) { dragging = null; dark(); } }
        stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
        api.timer(timeMs(level), function () { judge(null); });  /* 開始倒數（畫面上方的時間條）：時間到就呼叫後面那個函式 */
        if (window.Skin) {
            Skin.fx().clear();
            stage.classList.add('flashlight-stage--tomb'); grid.btns.forEach(function (b) { b.style.backgroundImage = 'url(' + Skin.sprite('flashlight-slab', 112, 96, slabArt, 2) + ')'; });
            /* 開場示範：一支手電筒從下面伸出來，光柱左右掃過磚牆（只是一道光，不會把圖案照出來） */
            Skin.intro(api.my, 'flashlight', 150, function (fx) {
                var o = Skin.at(stage), oy = o.y + 520;
                fx.play(1900, function (x, p) { if (dragging != null || api.over) return false; var up = Skin.out(Skin.seg(p, 0, 0.18)) * (1 - Skin.seg(p, 0.88, 1)), rot = Math.sin(Skin.seg(p, 0.12, 0.88) * Math.PI * 2) * 0.55, px = 250, py = oy + 130 - up * 90; x.save(); x.translate(px, py); x.rotate(rot); x.fillStyle = Skin.lg(x, 0, 0, 0, -430, [[0, 'rgba(255,240,170,0.75)'], [0.7, 'rgba(255,232,150,0.22)'], [1, 'rgba(255,232,150,0)']]); x.globalAlpha = up; x.beginPath(); x.moveTo(-18, 0); x.lineTo(-92, -430); x.quadraticCurveTo(0, -470, 92, -430); x.lineTo(18, 0); x.closePath(); x.fill(); x.restore(); x.globalAlpha = 1; torch(x, px, py, rot, 0.95); });
            });
        }
        if (level === 1 && kit.once('flashlight.hint')) kit.hintOn(stage, null, { mode: 'drag', x: box.x + 40, y: box.y + PIC.size * 0.7, dx: PIC.size - 80, dy: 0, delay: 600, text: '請拖曳手指照亮圖案' });  /* 操作提示（手指圖示指出該點哪裡）：玩家第一次按下就消失 */

        /* 判定玩家的答案：答對就過關（api.pass），答錯或超時就失敗（api.fail） */
        function judge(i) {
            if (api.over) return;
            dragging = null; dark();
            var ok = i === q.answer;
            if (window.Skin) {                                            // 選對：圖案鑲上會掃光的金邊、金幣噴出來；選錯：一群蝙蝠嚇飛
                var fx = Skin.fx(), so = Skin.at(stage), cy = so.y + box.y + PIC.size / 2; if (ok) goldEdge(pic, defs, mid);
                if (ok) { fx.burst('coin', 250, cy, { n: 26, cs: ['#ffd24a', '#ffe88a', '#f0ae2c'], s: [11, 19], v: [220, 560], g: 760, life: [0.9, 1.6] }); fx.burst('spark', 250, cy, { n: 18, cs: ['#fff6c8', '#ffffff'], s: [8, 18], v: [80, 420], g: 20, life: [0.6, 1.3] }); }
                else { for (var b = 0; b < 7; b++) (function (b) { fx.play(1500, function (x, p, t) { bat(x, 250 + (b - 3) * 26 + (b - 3) * 120 * p, cy + 90 - p * (330 + b % 3 * 90), 0.8 + (b % 3) * 0.3 + p * 0.5, Math.sin(t / 55 + b) * 0.9 + 0.25); }, { delay: b * 60 }); })(b); fx.burst('puff', 250, cy + 120, { n: 14, cs: ['#a58d6a', '#c9b58f'], s: [16, 34], v: [50, 170], g: -14, life: [0.6, 1.1] }); }
            }
            lit.removeAttribute('clip-path'); if (window.Skin) setLight(stage, true);          // 燈全亮：不再裁成一圈，整面牆都照亮
            centers.forEach(function (c) { kit.svg('circle', { cx: c.x, cy: c.y, r: R }, gScan); });
            var cov = coverage(centers, R, box);
            grid.btns[q.answer].classList.add('flashlight-opt--right');  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
            if (i != null && !ok) grid.btns[i].classList.add('flashlight-opt--wrong');
            lion(ok, stage);          // 舞獅出場
            tip.textContent = '藏的是「' + nameOf(q.target) + '」，你掃過了 ' + (cov * 100).toFixed(4) + '％ 的範圍';  /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
            if (ok) { kit.flash(stage, true, api.my); api.pass({ delay: 1700 }); return; }  /* kit.flash(舞台, 對或錯, 計時器)：畫面閃一下綠光（答對）或紅光（答錯） */
            kit.flash(stage, false, api.my);
            api.fail({                                  /* api.fail({ delay, lines })：宣告「失敗」，delay 毫秒後進結算畫面，lines 是結算要多寫的說明行 */
                delay: 2700, lines: [
                    (i == null ? '時間到！' : '選錯了') + '，藏的是「' + nameOf(q.target) + '」',
                    '你掃過了圖案範圍的 ' + (cov * 100).toFixed(4) + '％'
                ]
            });
        }
        /* 給測試／debug 用：api.solve 自動走出正解、api.wrong 故意走錯一步、api.state 回報目前狀態（瀏覽器自動測試會呼叫它們，玩家用不到）。 */
        api.solve = function () { judge(q.answer); };
        api.wrong = function () { judge((q.answer + 1) % 4); };
    }

    /* ═══ 主題外觀（V1.73）：古墓探險 ═══ 整個畫面是一面暗色磚牆，手電筒照到哪裡，哪裡的磚牆就變亮，露出牆上的圖案；選項是四塊石板。 */
    var SKIN = {
        ink: 'light', flat: true,
        bg: function (x, W, H) { wall(x, W, H, DARK); }
    };
    /* 牆：暗色磚牆（整個畫面的背景）與被手電筒照亮的同一面牆。兩張圖用同一個函式畫，磚塊大小、磚縫位置完全一樣，只有顏色不同 */
    var DARK = ['#3a2f2a', '#241c18'], LIT = ['#f6dfa8', '#d6b87a'];      /* [磚塊顏色, 磚縫顏色]；磚縫比牆上的圖案淡很多，光圈再小也不會跟筆劃搞混 */
    var BRICK_W = 100, BRICK_H = 50;                                       /* 一塊磚的寬、高（px） */
    function wall(x, w, h, cs) {
        x.fillStyle = cs[0]; x.fillRect(0, 0, w, h); x.beginPath();
        for (var y = 0, row = 0; y < h; y += BRICK_H, row++) {             /* 一排一排畫：先畫橫的磚縫，再畫直的；每隔一排錯開半塊 */
            x.moveTo(0, y); x.lineTo(w, y);
            for (var a = row % 2 ? BRICK_W / 2 : 0; a < w; a += BRICK_W) { x.moveTo(a, y); x.lineTo(a, y + BRICK_H); }
        }
        x.strokeStyle = cs[1]; x.lineWidth = 3; x.stroke();
    }
    /* setLight：整面牆亮（true）或暗（false）。牆亮的時候，最上方資訊區的字要換成深色才看得清楚 */
    function setLight(stage, on) { stage.classList.toggle('flashlight-stage--open', on); var r = stage.closest('.sk-on'); if (r) r.classList.toggle('sk-light', !on); }
    /* goldEdge：答對時，圖案維持原來的深色，外面鑲一圈金色粗邊，還有一道亮光從左上掃到右下（金屬的光澤）。
       做法：同一個圖案疊三層——最底下是咖啡色粗線、中間是金色漸層的粗線、最上面是原本的圖案；掃光＝讓金色漸層一直往右移動。 */
    function goldEdge(pic, defs, id) {
        var g = kit.svg('linearGradient', { id: id + 'g', gradientUnits: 'userSpaceOnUse', x1: 0, y1: 0, x2: 70, y2: 40, spreadMethod: 'repeat' }, defs);
        [[0, '#d9951a'], [0.3, '#f6c02e'], [0.44, '#ffe88a'], [0.5, '#ffffff'], [0.56, '#ffe88a'], [0.7, '#f6c02e'], [1, '#d9951a']].forEach(function (s) { kit.svg('stop', { offset: s[0], 'stop-color': s[1] }, g); });
        if (!Skin.REDUCED) { kit.svg('animateTransform', { attributeName: 'gradientTransform', type: 'translate', from: '0 0', to: '70 40', dur: '0.9s', begin: 'indefinite', repeatCount: 'indefinite' }, g).beginElement(); }
        var body = pic.innerHTML; pic.innerHTML = '<g class="flashlight-ink">' + body + '</g><g class="flashlight-gold" style="stroke:url(#' + id + 'g)">' + body + '</g><g>' + body + '</g>';
    }
    function slabArt(x, w, h) { x.fillStyle = '#f6dfa8'; x.fillRect(0, 0, w, h); }
    /* 手電筒（燈頭在原點，朝上） */
    function torch(x, px, py, rot, s) { var S = Skin; S.at0(x, px, py, rot, s, function () { S.rr(x, -15, 28, 30, 76, 6); S.box(x, '#f6a23a', 5); S.poly(x, [[-24, 0], [24, 0], [15, 30], [-15, 30]]); S.box(x, '#dfe6ec', 5); S.rr(x, -5, 48, 10, 16, 4); S.box(x, '#ee4f45', 3); S.ell(x, 0, 0, 24, 6); S.box(x, '#fff3b0', 4); }); }
    /* 蝙蝠（失敗時飛過去） */
    function bat(x, px, py, s, f) { Skin.at0(x, px, py, 0, s, function () { x.fillStyle = '#1b1420'; Skin.ell(x, 0, 0, 7, 10); x.fill(); [-1, 1].forEach(function (d) { x.beginPath(); x.moveTo(d * 4, -4); x.quadraticCurveTo(d * 22, -20 * f, d * 38, -4 * f); x.quadraticCurveTo(d * 28, -2 * f + 4, d * 25, 8 * f); x.quadraticCurveTo(d * 17, 0, d * 12, 9 * f); x.quadraticCurveTo(d * 8, 3, d * 4, 6); x.closePath(); x.fill(); x.beginPath(); x.moveTo(d * 2, -8); x.lineTo(d * 6, -16); x.lineTo(d * 7, -6); x.fill(); Skin.circ(x, d * 2.8, -3, 1.6); x.fillStyle = '#ffcf4d'; x.fill(); x.fillStyle = '#1b1420'; }); }); }
    /* 吉祥物舞獅：站在選項上緣，四個位置挑一個不會蓋到「正確／選錯」標示的 */
    function lion(pass, stage) {
        if (!window.Skin || !window.Mascot) return;
        var fx = Skin.fx(), y = fx.H - 4;
        Reaction.kit.ownLion(fx, { x: Mascot.spot(stage.querySelectorAll('.flashlight-opt--right, .flashlight-opt--wrong'), [250 + 184, 66, 190, 310], y, 120), y: y, h: 120, moods: ['star'] });
    }
    /* ═══ 主題外觀結束 ═══ */

    /* 遊戲登記資料：id 代號、name 選單上的名稱、rule 玩法說明（**包起來的是粗體重點）、mount 進場函式、score 成績規格、test 給單元測試用的內部函式。 */
    var G = {
        skin: SKIN,                       // 主題外觀（背景與文字顏色；js/skin.js）
        id: ID,
        name: '手電筒猜圖',
        rule: '古墓裡一片漆黑，**手指拖到哪裡，手指上方就會亮起一圈光**，磚牆上畫著一個圖案。用光圈到處掃，**猜出藏的是什麼**，點下面四個選項之一。四個選項**長得非常像**（相似的數字、形近的繁體字、只差零件數的圖形），只看一個角落分不出來。選錯或來不及就結束，看你能過幾關。越後面，光圈越小、圖案越複雜、筆劃越多！',
        mount: mount,
        score: SCORE,
        /* test：把內部函式與參數交給單元測試（test/reaction/ 底下的 t_*.js）使用，遊戲本身不會用到。 */
        test: {
            radiusFor: radiusFor, timeMs: timeMs, isDigit: isDigit, isChar: isChar, shapeOf: shapeOf, tierOf: tierOf, tierFor: tierFor, makeLevel: makeLevel, coverage: coverage, picSvg: picSvg, nameOf: nameOf, rating: rating,
            RAMP_LEVELS: RAMP_LEVELS, RADIUS: RADIUS, TIME_S: TIME_S, DIGITS: DIGITS, FAMILIES: FAMILIES, SIMILAR: SIMILAR, TIERS: TIERS, TIER_JITTER: TIER_JITTER, MAX_LEVEL: MAX_LEVEL
        }
    };
    /* 把這款遊戲登記給選單（沒有這行，選單就看不到它） */
    Reaction.register(G);
})();
