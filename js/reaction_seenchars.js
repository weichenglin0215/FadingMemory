/* ═══════════════════════════════════════════════════════════════════
   reaction_seenchars.js — 秒反應・看過的字（企劃 324）
   樣式：css/games/reaction_seenchars.css（這款專屬的 class 一律以「seenchars-」開頭；共用元件在 css/reaction_common.css）
   畫面閃出 2 → 6 個字（3 → 2 秒），收起來。接著出現一個 3×3 → 5×5 的字格，**點出剛才看過的那幾個字**，點完按「好了」。
   ───────────────────────────────────────────────────────────────────
   · 干擾項是「同音字」，優先用字形也像的（V1.68 玩家意見）：看過「猴」，字格裡就有「侯、喉」。同音字群寫在下面的 HOMO。
     出題（makeLevel）：挑 k 組互不重疊的同音字群，每組挑一個字形像的當「看過的字」，字格裡再放同組的同音字當干擾（不夠再從別的字群補），洗牌排成 3 或 4 欄。
   · 判定：你點的字的集合要「剛好等於」看過的字的集合（少點、多點、點錯都算錯）。
   · 難度（線性）：字數 2 → 6（K）、字格 9 → 20 格（CELLS）、看的時間 3 → 2 秒（VIEW_S）、作答時間 20 → 12 秒（RESP_S）；第 10 關起混入字形差很多的同音字（FAR_FROM）。
   · 答錯時把「看過的字」跟「你點的字」並排：每一個看過的字旁邊放你點的那個形近字，**差異的筆劃用紅色標出**
     （用畫布把兩個字畫出來、比對每個像素：只有其中一個字有筆畫的地方塗紅）。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    /* 新手導讀：整個檔案包在 (function () { ... })(); 裡（叫「立即執行函式」），裡面的變數都是這個檔案私有的，不會跟別的遊戲檔案的同名變數打架。
       檔案由上往下大致分成：① 參數區（標題寫著可以自己調整的參數：難度、秒數、文字大多在這）；② 純函式（只做計算、不碰畫面：出題、判斷對錯，單元測試直接測它們）；③ 畫面（mount 是進場、setup 是每一關開始時呼叫，負責把畫面建出來並處理點擊）。
       最後的 Reaction.register(G) 把這款遊戲「登記」給選單（沒有這行，選單就看不到它）。'use strict' 是嚴格模式：打錯變數名稱會直接報錯，而不是默默建立新變數。
       這款遊戲的代號是 'seenchars'：選單、成績、存檔都靠它；樣式在 css/games/reaction_seenchars.css，裡面的 class 名稱一律以 seenchars- 開頭。 */
    'use strict';

    var ID = 'seenchars';                               /* 這款遊戲的代號：選單、成績、存檔、CSS class 前綴都用它 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 90 };  /* 成績規格：better（max＝越大越好、min＝越小越好）、decimals 小數位數、format 顯示格式、label 名稱、min／max 合理範圍（超出範圍的成績不會送排行榜） */
    var h = UI.h, kit = Reaction.kit;                   /* h：建立網頁元素的小工具；kit：闖關遊戲共用的工具箱 */

    /* ═══ 可以自己調的參數 ═══ */
    var RAMP_LEVELS = 30;                       /* 幾關之後難度到頂 */
    var K = [2, 6];                             /* 要記幾個字：第 1 關 → 到頂 */
    var CELLS = [9, 20];                        /* 答案字格幾格：第 1 關 → 到頂（會靠到 CELL_STEPS 裡的數字） */
    var CELL_STEPS = [9, 12, 16, 20];           /* 字格可以有幾格（9 格排 3 欄，其餘排 4 欄） */
    var CELL_MAX = 120;                         /* 每個字（題目與答案一樣大）最大邊長（px） */
    var VIEW_S = [3, 2];                        /* 看字的時間（秒）：第 1 關 → 到頂 */
    var FAR_FROM = 10;                          /* 第幾關起，干擾字也用「同音但字形差很多」的字（在這之前只用字形像的同音字） */
    var RESP_S = [20, 12];                      /* 作答時間（秒）：第 1 關 → 到頂 */
    var FONT_SEEN = '"Noto Serif TC","Songti TC","PMingLiU",serif';                   /* 題目的字：明體 */
    var FONT_PICK = '"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';   /* 答案的字：黑體（刻意跟題目不同） */

    /* 同音字群（V1.68 玩家意見）：每一組唸起來完全一樣（聲母、韻母、聲調都相同）。
       第 1 個字串＝字形像的（最容易看錯，例如 猴、侯）；第 2 個字串＝同音但字形差比較多的（第 FAR_FROM 關起才混進來，例如 工、公）。 */
    var HOMO = [
        ['猴侯喉', ''], ['功攻', '工公弓恭'], ['清蜻鯖', '青輕'], ['情晴', ''], ['方芳坊', ''], ['紡訪仿', ''], ['分紛芬吩', ''], ['峰蜂鋒烽', '風封'],
        ['包胞苞', ''], ['抱鮑', '報豹'], ['皇煌惶蝗凰', '黃'], ['象像橡', '向項'], ['增憎', ''], ['做作', '坐座'], ['代袋貸黛', '帶待'],
        ['園圓', '原緣元'], ['猿袁轅', '源'], ['境鏡', '敬淨'], ['京鯨驚', '經'], ['晶精睛', '驚'], ['摩魔磨', '模膜'], ['福幅蝠', '服浮扶'],
        ['燥躁噪', '造皂灶'], ['稍梢捎', '燒'], ['辨辯辮', '變便'], ['籃藍', '蘭攔'], ['欄蘭攔', '藍'], ['練煉鍊鏈', '戀'], ['歷曆瀝', '力立利'],
        ['忠衷盅', '中鐘終'], ['暇瑕霞遐', ''], ['密蜜', '祕覓'], ['謎迷', '彌'], ['愉瑜榆逾', '魚餘娛'], ['里理鯉哩', '李禮'], ['梁樑粱', '涼良糧量'],
        ['慕幕墓暮募', '木目牧'], ['抄超鈔', ''], ['城誠成', '承呈程'], ['住註注柱駐蛀', '助'], ['珠株蛛朱誅', '諸豬'], ['波玻菠', '撥'], ['意憶億', '義藝易'],
        ['因姻茵', '音陰'], ['喻愈癒', '玉育預'], ['燈登蹬', ''], ['記紀', '寄技季計'], ['付附', '富副父'], ['復複腹覆', '負'], ['及級', '極急集'], ['楊陽揚', '羊洋'],
        ['洪紅虹鴻', '宏'], ['嘗償', '常腸長'], ['鐘鍾', '終中'], ['俠狹峽', '霞'], ['胃謂', '位味未'], ['慰蔚尉', '衛']
    ];
    var MAX_LEVEL = 90;                             /* 最後一關：過了第 90 關就算全破（也是成績的上限） */

    /* ═══ 純函式（也給 Node 測試用）═══ */
    function ramp(level, pair) { return kit.ramp(level, pair[0], pair[1], RAMP_LEVELS); }  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */
    function kFor(level) { return Math.round(ramp(level, K)); }  /* Math.round：四捨五入成整數 */
    /* 這一關的字格幾格：線性長大後，取 CELL_STEPS 裡最接近的 */
    function cellsFor(level) {
        var v = ramp(level, CELLS), best = CELL_STEPS[0];
        CELL_STEPS.forEach(function (n) { if (Math.abs(n - v) < Math.abs(best - v)) best = n; });  /* forEach：對陣列的每個元素各做一次 */
        return best;
    }
    function colsFor(cells) { return cells <= 9 ? 3 : 4; }
    function viewMs(level) { return Math.round(ramp(level, VIEW_S) * 1000); }
    function respMs(level) { return Math.round(ramp(level, RESP_S) * 1000); }
    /* 某個字群在第 level 關可以用哪些字 */
    function groupChars(g, level) { return (g[0] + (level >= FAR_FROM ? g[1] : '')).split(''); }  /* split('')：拆成一個一個字 */
    /* 出一關：{ k, cells, cols, seen（看過的字）, grid（cells 個字，由左到右由上到下）, seenIdx（看過的字在格子裡的位置）, groups（用到的同音字群，每個是一串字）, viewMs, respMs, level } */
    function makeLevel(level, rand) {
        rand = rand || Math.random;                     /* 沒有傳亂數函式就用 Math.random（測試時可以傳固定的亂數，結果才能重現） */
        var k = kFor(level), cells = cellsFor(level), taken = {}, picks = [];
        var order = kit.shuffle(HOMO.slice(), rand);  /* kit.shuffle(陣列, rand)：把陣列隨機洗牌，回傳新陣列（不會動到原本的） */
        /* 挑 k 個「字完全不重疊」的同音字群 */
        order.forEach(function (g) {
            var chars = groupChars(g, level);
            if (picks.length >= k || chars.some(function (c) { return taken[c]; })) return;  /* some：陣列裡「只要有一個」元素符合條件就回傳 true */
            picks.push(chars); chars.forEach(function (c) { taken[c] = true; });
        });
        /* 看過的字：從字形像的那一串裡挑（這樣字格裡一定有跟它長得像的同音字） */
        var seen = [], used = {};
        picks.forEach(function (chars, i) {
            var near = HOMO.filter(function (g) { return g[0].indexOf(chars[0]) >= 0; })[0][0].split('');  /* filter：留下符合條件的元素，回傳新陣列 */
            var c = kit.pick(near, rand); seen.push(c); used[c] = true;  /* kit.pick(陣列, rand)：從陣列隨機挑一個元素 */
        });
        /* 干擾：各組輪流拿夥伴（字形像的排前面），不夠再從其他同音字群整組補（補的字彼此也同音、也像） */
        var grid = seen.slice(), byGroup = picks.map(function (chars, i) { return chars.filter(function (x) { return x !== seen[i]; }); });  /* slice()：複製一份陣列（之後改複本，不會動到原本的資料） */
        for (var round = 0; grid.length < cells && round < 12; round++) for (var gi = 0; gi < byGroup.length && grid.length < cells; gi++) { var c2 = byGroup[gi][round]; if (c2 && !used[c2]) { used[c2] = true; grid.push(c2); } }
        for (var e = 0; e < order.length && grid.length < cells; e++) groupChars(order[e], level).forEach(function (c) { if (grid.length < cells && !used[c]) { used[c] = true; grid.push(c); } });
        grid = kit.shuffle(grid, rand);
        return { k: k, cells: cells, cols: colsFor(cells), seen: seen, grid: grid, seenIdx: seen.map(function (c) { return grid.indexOf(c); }), groups: picks, viewMs: viewMs(level), respMs: respMs(level), level: level };  /* indexOf：找元素在陣列（或字串）裡的位置，找不到回傳 −1（所以 < 0 代表「不在裡面」） */
    }
    /* 做一張 size×size 的畫布，把字畫在正中央（照「筆畫的外框」置中，見 kit.drawGlyph；不靠字型的行高，才不會偏低） */
    function glyphCanvas(ch, size, family) {
        var cv = h('canvas', { 'class': 'seenchars-glyph', attrs: { 'aria-label': ch } }), dpr = 2;
        cv.width = cv.height = size * dpr; cv.style.width = cv.style.height = size + 'px';
        var ctx = cv.getContext && cv.getContext('2d');
        if (!ctx) return cv;
        var font = '900 ' + Math.round(size * 0.74) + 'px ' + family;
        function paint() {
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, size, size);
            ctx.font = font; ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--c-ink').trim() || '#000';
            kit.drawGlyph(ctx, ch, size / 2, size / 2);
        }
        paint();
        if (document.fonts && document.fonts.load) document.fonts.load(font, ch).then(paint, function () { });   /* 網頁字型晚一點才載好：載好後重畫 */
        return cv;
    }
    /* 判定：選的格子集合是否剛好等於看過的字的格子集合；回傳 { ok, missed（漏掉的格子）, wrong（多點的格子）} */
    function judgePick(q, picked) {
        var want = {}, got = {}; q.seenIdx.forEach(function (i) { want[i] = true; }); picked.forEach(function (i) { got[i] = true; });
        var missed = q.seenIdx.filter(function (i) { return !got[i]; }), wrong = picked.filter(function (i) { return !want[i]; });  /* filter：留下符合條件的元素，回傳新陣列 */
        return { ok: !missed.length && !wrong.length, missed: missed, wrong: wrong };
    }
    /* 兩個字的筆畫差異（以像素比對）：回傳 { onlyA, onlyB, both }（各自的像素數）；需要瀏覽器的畫布，沒有畫布就回傳 null */
    function drawDiff(canvas, a, b, size) {
        var ctx = canvas.getContext('2d'); if (!ctx) return null;
        canvas.width = canvas.height = size;
        function mask(ch) { var c = document.createElement('canvas'); c.width = c.height = size; var x = c.getContext('2d'); x.fillStyle = '#000'; x.font = '900 ' + Math.round(size * 0.82) + 'px "Noto Serif TC","Songti TC","PMingLiU",serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, size / 2, size / 2 + size * 0.04); return x.getImageData(0, 0, size, size).data; }
        var da = mask(a), db = mask(b), out = ctx.createImageData(size, size), onlyA = 0, onlyB = 0, both = 0, o = out.data;
        for (var i = 0; i < size * size; i++) {
            var ia = da[i * 4 + 3] > 100, ib = db[i * 4 + 3] > 100;
            if (ia && ib) { both++; o[i * 4] = 74; o[i * 4 + 1] = 59; o[i * 4 + 2] = 30; o[i * 4 + 3] = 255; }        /* 兩個字都有：深色（墨）*/
            else if (ia || ib) { if (ia) onlyA++; else onlyB++; o[i * 4] = 226; o[i * 4 + 1] = 64; o[i * 4 + 2] = 48; o[i * 4 + 3] = 255; }   /* 只有其中一個有：紅色 */
        }
        ctx.putImageData(out, 0, 0);
        return { onlyA: onlyA, onlyB: onlyB, both: both };
    }
    /* 結算畫面的評語：依成績回傳一句話 */
    function rating(n) {
        if (n >= 15) return '過目不忘！';
        if (n >= 10) return '字都看得很仔細！';
        if (n >= 6) return '不錯喔！';
        if (n >= 3) return '再接再厲！';
        return '長得像的字，要看清楚每一筆！';
    }

    /* mount：選單按下這款遊戲時會呼叫它。把「闖關」的流程（第幾關、過關、失敗、結算、最佳紀錄）交給共用骨架 kit.run，我們只提供 setup（每一關怎麼畫）、rating（評語）等小零件。 */
    function mount(root, ctx) {
        kit.run(root, ctx, {
            id: ID, G: G, maxLevel: MAX_LEVEL, goodAt: 5, stageClass: 'seenchars-stage',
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
        var q = makeLevel(level, api.rand), cols = q.cols;
        api.info = q;                                   /* 把這一關的題目資料掛在 api.info，測試與 debug 用（玩家看不到） */
        console.log('[看過的字] 第 ' + level + ' 關：看過 ' + q.seen.join('') + '（' + q.k + ' 個），字格 ' + q.cells + ' 格：' + q.grid.join('') + '；同音字群 ' + q.groups.map(function (g) { return g.join(''); }).join('／') + '；看 ' + q.viewMs + ' 毫秒');  /* 在瀏覽器主控台（按 F12）印出這一關的出題內容，方便除錯與驗證 */

        var W = stage.clientWidth || 472, H = stage.clientHeight || 640;
        var field = h('div', { 'class': 'seenchars-field' });
        stage.appendChild(field);                       /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
        var tip = h('div', { 'class': 'qz-note seenchars-tip', text: '記住這幾個字' });
        field.appendChild(tip);
        /* 看：把看過的字排出來（最多一排 3 個），每個字的大小跟等一下答案方格一樣大 */
        var cs = Math.min(CELL_MAX, Math.floor((W - 12 - (cols - 1) * 6) / cols));  /* Math.floor：無條件捨去成整數 */
        var show = h('div', { 'class': 'seenchars-show' });
        q.seen.forEach(function (c) { var b = h('div', { 'class': 'seenchars-show__ch' }); b.style.cssText = 'width:' + cs + 'px;height:' + cs + 'px;'; b.appendChild(glyphCanvas(c, cs - 6, FONT_SEEN)); show.appendChild(b); });
        field.appendChild(show);
        var info = h('div', { 'class': 'qz-note seenchars-info', text: '看 ' + Math.round(q.viewMs / 1000) + ' 秒' }); field.appendChild(info);
        var picked = [], phase = 'view', done = false, gridEl = null, btn = null, cellEls = [];
        api.timer(q.viewMs, ask);                       /* 開始倒數（畫面上方的時間條）：時間到就呼叫後面那個函式 */
        function ask() {
            if (api.over) return;
            phase = 'pick'; show.style.display = 'none'; tip.textContent = '點出剛才看過的字，點完按「好了」'; info.textContent = '';  /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
            var rows = Math.ceil(q.cells / cols), ch = Math.min(cs, Math.floor((H - 58 - 100 - (rows - 1) * 6) / rows)), side = Math.min(cs, ch), gw = side * cols + (cols - 1) * 6;
            gridEl = h('div', { 'class': 'seenchars-grid' }); gridEl.style.cssText = 'left:' + Math.round((W - gw) / 2) + 'px;top:54px;width:' + gw + 'px;grid-template-columns:repeat(' + cols + ',' + side + 'px);grid-auto-rows:' + side + 'px;';
            q.grid.forEach(function (c, i) {
                var cell = h('div', { 'class': 'seenchars-cell' }); cell.appendChild(glyphCanvas(c, side - 6, FONT_PICK));
                kit.onTap(cell, function () { toggle(i); }); gridEl.appendChild(cell); cellEls.push(cell);  /* kit.onTap(元素, 函式)：幫元素綁定「點一下」的動作（手機觸控與電腦滑鼠通用，反應比一般 click 快） */
            });
            field.appendChild(gridEl);
            btn = h('div', { 'class': 'btn btn--go seenchars-done', text: '好了' }); field.appendChild(btn);
            kit.onTap(btn, function () { judge(false); });
            api.timer(q.respMs, function () { judge(true); });
            if (level === 1 && kit.once('seenchars.hint')) kit.hintOn(stage, cellEls[q.seenIdx[0]], { mode: 'tap', delay: 1500, text: '點出剛才看過的字' });  /* 操作提示（手指圖示指出該點哪裡）：玩家第一次按下就消失 */
        }
        function toggle(i) {
            if (phase !== 'pick' || done || api.over) return;
            var at = picked.indexOf(i);
            if (at >= 0) { picked.splice(at, 1); cellEls[i].classList.remove('seenchars-cell--on'); } else { picked.push(i); cellEls[i].classList.add('seenchars-cell--on'); Sfx.play('click'); }  /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
        }
        /* 判定玩家的答案：答對就過關（api.pass），答錯或超時就失敗（api.fail） */
        function judge(timeout) {
            if (phase !== 'pick' || done || api.over) return;
            done = true; phase = 'end'; btn.style.display = 'none';
            var r = judgePick(q, picked);
            q.seenIdx.forEach(function (i) { cellEls[i].classList.add(picked.indexOf(i) >= 0 ? 'seenchars-cell--ok' : 'seenchars-cell--miss'); });  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
            r.wrong.forEach(function (i) { cellEls[i].classList.add('seenchars-cell--bad'); });
            if (r.ok) { info.textContent = '全部都對了！'; kit.flash(stage, true, api.my); api.pass({ delay: 1400 }); return; }  /* kit.flash(舞台, 對或錯, 計時器)：畫面閃一下綠光（答對）或紅光（答錯） */
            tip.textContent = (timeout ? '時間到！' : '') + (r.missed.length ? '漏掉 ' + r.missed.length + ' 個' : '') + (r.missed.length && r.wrong.length ? '、' : '') + (r.wrong.length ? '多點（點錯）' + r.wrong.length + ' 個' : '');
            /* 並排比對：每個漏掉的字，配一個你點錯的字（優先同一組的形近字），把差異的筆畫標紅 */
            var cmp = h('div', { 'class': 'seenchars-cmp' }), pairs = [], wrongLeft = r.wrong.slice();
            r.missed.forEach(function (mi) {
                var seenCh = q.grid[mi], pick = null, pj = -1;
                wrongLeft.forEach(function (wi, j) { if (pick == null && q.groups.some(function (g) { return g.indexOf(seenCh) >= 0 && g.indexOf(q.grid[wi]) >= 0; })) { pick = q.grid[wi]; pj = j; } });
                if (pick == null && wrongLeft.length) { pick = q.grid[wrongLeft[0]]; pj = 0; }
                if (pj >= 0) wrongLeft.splice(pj, 1);
                pairs.push({ a: seenCh, b: pick });
            });
            pairs.slice(0, 3).forEach(function (p) {
                var box = h('div', { 'class': 'seenchars-cmp__box' });
                box.appendChild(h('div', { 'class': 'seenchars-cmp__t', text: '看過：' + p.a }));
                if (p.b) { var cv = h('canvas', { 'class': 'seenchars-cmp__cv' }); box.appendChild(cv); try { drawDiff(cv, p.a, p.b, 120); } catch (err) { } box.appendChild(h('div', { 'class': 'seenchars-cmp__t', text: '你點：' + p.b })); } else box.appendChild(h('div', { 'class': 'seenchars-cmp__t seenchars-cmp__t--miss', text: '（沒點）' }));
                cmp.appendChild(box);
            });
            if (pairs.length) { gridEl.classList.add('seenchars-grid--small'); cmp.style.top = Math.round(64 + gridEl.offsetHeight * 0.6) + 'px'; field.appendChild(cmp); }
            kit.flash(stage, false, api.my);
            api.fail({ delay: 4000, lines: [timeout ? '時間到！' : '點的字不對', '看過的字：' + q.seen.join('、') + (r.wrong.length ? '；你多點了：' + r.wrong.map(function (i) { return q.grid[i]; }).join('、') : '')] });  /* api.fail({ delay, lines })：宣告「失敗」，delay 毫秒後進結算畫面，lines 是結算要多寫的說明行 */
        }
        /* 給測試／debug 用：api.solve 自動走出正解、api.wrong 故意走錯一步、api.state 回報目前狀態（瀏覽器自動測試會呼叫它們，玩家用不到）。 */
        api.solve = function () { if (phase !== 'pick' || done) return; picked = q.seenIdx.slice(); judge(false); };
        api.wrong = function () { if (phase !== 'pick' || done) return; var other = q.grid.map(function (c, i) { return i; }).filter(function (i) { return q.seenIdx.indexOf(i) < 0; })[0]; picked = q.seenIdx.slice(1).concat([other]); judge(false); };  /* map：把陣列的每個元素轉換成別的東西，回傳新陣列 */
    }

    /* 遊戲登記資料：id 代號、name 選單上的名稱、rule 玩法說明（**包起來的是粗體重點）、mount 進場函式、score 成績規格、test 給單元測試用的內部函式。 */
    var G = {
        id: ID,
        name: '看過的字',
        rule: '畫面會閃出幾個字，幾秒後收起來。接著出現一個字格，**點出剛才看過的那幾個字**，點完按「好了」。小心：字格裡是唸起來一模一樣、**長得又像的同音字**（看過「猴」，字格裡就有「侯、喉」），第 10 關起連字形不同的同音字也混進來。**少點、多點、點錯都算錯**。答錯時會把看過的字和你點的字並排，**不一樣的筆畫用紅色標出來**。越後面，字越多、看的時間越短！',
        mount: mount,
        score: SCORE,
        /* test：把內部函式與參數交給單元測試（test/reaction/ 底下的 t_*.js）使用，遊戲本身不會用到。 */
        test: {
            kFor: kFor, cellsFor: cellsFor, colsFor: colsFor, groupChars: groupChars, viewMs: viewMs, respMs: respMs, makeLevel: makeLevel, judgePick: judgePick, drawDiff: drawDiff, rating: rating,
            RAMP_LEVELS: RAMP_LEVELS, K: K, CELLS: CELLS, CELL_STEPS: CELL_STEPS, VIEW_S: VIEW_S, FAR_FROM: FAR_FROM, HOMO: HOMO, RESP_S: RESP_S, MAX_LEVEL: MAX_LEVEL
        }
    };
    /* 把這款遊戲登記給選單（沒有這行，選單就看不到它） */
    Reaction.register(G);
})();
