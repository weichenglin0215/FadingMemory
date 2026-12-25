/* ═══════════════════════════════════════════════════════════════════
   reaction_tapback.js — 秒反應・倒著點（企劃 168）
   樣式：css/games/reaction_tapback.css（這款專屬的 class 一律以「tapback-」開頭；共用元件在 css/reaction_common.css）
   畫面上有幾個圓點的位置（淡淡的圓圈），圓點會一個一個依序亮起來（位置隨機），
   亮完之後，要「倒著」把它們依序點回去（最後亮的最先點）。是「倒背數字」的位置版。
   關卡制：點錯或來不及就結束，成績＝通過幾關。
   ───────────────────────────────────────────────────────────────────
   · 難度（玩家意見 2026-12）：第 1 關 3 個圓圈，每過一關多 1 個，最多 LEN[1] 個（畫面放得下的上限，第 13 關到頂）；
     到頂之後靠「亮得更快」繼續變難：每個圓點亮起的時間 FLASH_MS 800 → 350 毫秒（RAMP_LEVELS 關走到頂）。
   · 前 ARROW_LEVELS 關（3 關）：題目播完後，用一個跳動的箭頭指出「第一個要點」的圓圈（最後亮的那一個），讓玩家學會「倒著點」。
     箭頭放在圓圈的上、下、左、右哪一邊，由 arrowSide 挑「最不會蓋到別的圓圈和上方文字」的那一邊。
   · 出題（規範 Q1、Q15）：先決定「位置」——每個位置離邊緣至少 MARGIN、任兩個位置圓心至少相距 MIN_GAP（手指點得到、不會點到隔壁），
     再決定順序（隨機排列）；所以玩家一定辦得到。
   · 房子（起點）：第一個圓圈上蓋著一間房子，從頭到尾都看得到；雪人站在屋頂上，出題時從屋頂跳到第 2、第 3…個圓圈，作答時一步一步跳回屋頂。
     雪人很高，所以 pickHome 會挑「上面夠空」的圓圈當房子。
   · 位置的小圓圈一開始就全部畫出來（淡淡的），玩家要記的是「順序」，不是要憑空記座標。
   · 按對時那個圓圈會變綠；按錯馬上結束，並把正確的倒著順序標上數字（1 最先點）。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    /* 新手導讀：整個檔案包在 (function () { ... })(); 裡（叫「立即執行函式」），裡面的變數都是這個檔案私有的，不會跟別的遊戲檔案的同名變數打架。
       檔案由上往下大致分成：① 參數區（標題寫著可以自己調整的參數：難度、秒數、文字大多在這）；② 純函式（只做計算、不碰畫面：出題、判斷對錯，單元測試直接測它們）；③ 畫面（mount 是進場、setup 是每一關開始時呼叫，負責把畫面建出來並處理點擊）。
       最後的 Reaction.register(G) 把這款遊戲「登記」給選單（沒有這行，選單就看不到它）。'use strict' 是嚴格模式：打錯變數名稱會直接報錯，而不是默默建立新變數。
       這款遊戲的代號是 'tapback'：選單、成績、存檔都靠它；樣式在 css/games/reaction_tapback.css，裡面的 class 名稱一律以 tapback- 開頭。 */
    'use strict';

    var ID = 'tapback';                                 /* 這款遊戲的代號：選單、成績、存檔、CSS class 前綴都用它 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 90, st: [1, 5, 10, 15, 20, 25] };  /* st：學歷階段（小學～博士）要過幾關（圓圈數 ＝ 關卡 ＋ 2） */  /* 成績規格：better（max＝越大越好、min＝越小越好）、decimals 小數位數、format 顯示格式、label 名稱、min／max 合理範圍（超出範圍的成績不會送排行榜） */
    var h = UI.h, kit = Reaction.kit;                   /* h：建立網頁元素的小工具；kit：闖關遊戲共用的工具箱 */

    /* ═══ 可以自己調的參數 ═══ */
    var LEN = [3, 15];                          /* 要記幾個圓點：第 1 關 → 最多（15 個以內都排得下） */
    var LEN_EVERY = 1;                          /* 每幾關多記 1 個 */
    var ARROW_LEVELS = 3;                       /* 前幾關用箭頭指出第一個要點的圓圈 */
    var ARROW_W = 44, ARROW_H = 50, ARROW_IN = 6;  /* 箭頭的寬、長、尖端伸進圓圈多少（px） */
    var TIP_H = 54;                             /* 上方提示文字佔的高度（圓圈座標整個往下移這麼多） */
    var RAMP_LEVELS = 30;                       /* 第幾關起難度到頂（亮燈速度、空檔、作答時間倍率） */
    var FLASH_MS = [800, 350];                  /* 每個圓點亮起的時間（毫秒）：第 1 關 → 到頂 */
    var GAP_MS = [260, 120];                    /* 兩個圓點之間的空檔（毫秒）：第 1 關 → 到頂 */
    var ANS_BASE = 3000, ANS_PER = 1200;        /* 作答限時（毫秒）＝ (ANS_BASE ＋ ANS_PER × 圓點數) × 倍率 */
    var ANS_MUL = [1.2, 0.85];                  /* 倍率：第 1 關 → 到頂 */
    var MARGIN = 54;                            /* 圓點離遊戲區邊緣至少多遠 */
    var MIN_GAP = 104;                          /* 任兩個圓點圓心至少相距多少 */
    var DOT_R = 38;                             /* 圓圈的半徑（命中範圍也是這個大小） */
    var HOME_TOP = 192;                         /* 房子所在的圓圈，離圓圈區上緣至少多遠（屋頂上的雪人才不會蓋到最上面的說明文字；真的沒有才例外） */
    var KID_S = 1.56;                           /* 雪人的大小（0.78 的 200%） */
    var FOOT_Y = 20;                            /* 雪人站在圓圈上時，腳底在圓心下面多少 px */
    var JUMP_FLASH = 0.3;                       /* 出題時，雪人提早多久起跳：空檔 GAP_MS ＋ 亮燈時間的這個比例（下一個圓圈亮的那一刻剛好落地，亮燈的節奏不變） */
    var TAP_JUMP_MS = 300;                      /* 作答時，雪人跳一次花多久 */
    var MAX_LEVEL = 90;                             /* 最後一關：過了第 90 關就算全破（也是成績的上限） */

    /* ═══ 純函式（也給 Node 測試用）═══ */
    function lenFor(level) { return Math.min(LEN[1], LEN[0] + Math.floor((level - 1) / LEN_EVERY)); }  /* Math.floor：無條件捨去成整數 */
    function flashMs(level) { return Math.round(kit.ramp(level, FLASH_MS[0], FLASH_MS[1], RAMP_LEVELS)); }  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */
    function gapMs(level) { return Math.round(kit.ramp(level, GAP_MS[0], GAP_MS[1], RAMP_LEVELS)); }  /* Math.round：四捨五入成整數 */
    function ansMs(level) { return Math.round((ANS_BASE + ANS_PER * lenFor(level)) * kit.ramp(level, ANS_MUL[0], ANS_MUL[1], RAMP_LEVELS)); }
    /* 出一關：{ pts:[{x,y}]（每個位置）, order（亮起的順序，pts 的索引）, back（要點的順序＝order 倒過來） } */
    function makeLevel(level, W, H, rand) {
        rand = rand || Math.random;                     /* 沒有傳亂數函式就用 Math.random（測試時可以傳固定的亂數，結果才能重現） */
        var n = lenFor(level);
        for (var tr = 0; tr < 300; tr++) {
            var pts = [], guard = 0;
            while (pts.length < n && guard++ < 2000) {
                var x = kit.randFloat(MARGIN, W - MARGIN, rand), y = kit.randFloat(MARGIN, H - MARGIN, rand);  /* kit.randFloat(最小, 最大, rand)：隨機小數 */
                if (pts.every(function (p) { return kit.dist(x, y, p.x, p.y) >= MIN_GAP; })) pts.push({ x: x, y: y });  /* every：陣列裡「每一個」元素都符合條件才回傳 true */
            }
            if (pts.length < n) continue;
            var idx = []; for (var i = 0; i < n; i++) idx.push(i);
            var order = kit.shuffle(idx, rand);         /* kit.shuffle(陣列, rand)：把陣列隨機洗牌，回傳新陣列（不會動到原本的） */
            var s0 = order.indexOf(pickHome(pts, order)), tmp = order[0]; order[0] = order[s0]; order[s0] = tmp;      /* 起點（房子）換到第一個 */
            return { pts: pts, order: order, back: order.slice().reverse() };  /* slice()：複製一份陣列（之後改複本，不會動到原本的資料） */
        }
        var fb = []; for (var k = 0; k < n; k++) fb.push({ x: MARGIN + 30 + (k % 3) * 130, y: MARGIN + 30 + Math.floor(k / 3) * 130 });
        var o = fb.map(function (p, j) { return j; });  /* map：把陣列的每個元素轉換成別的東西，回傳新陣列 */
        return { pts: fb, order: o, back: o.slice().reverse() };
    }
    /* 房子（起點）要蓋在哪一個圓圈上：雪人很高、又站在屋頂上，所以挑「上面夠空」的圓圈——離上緣至少 HOME_TOP，而且雪人蓋到的別的圓圈最少。
       房子從一開始就看得到，所以挑哪一個都不會洩漏答案。order＝洗過牌的順序（一樣好的話，選排在前面的，才有變化）。回傳圓圈編號 */
    function pickHome(pts, order) {
        var best = order[0], bc = 1e9;
        order.forEach(function (i) {
            var p = pts[i], c = p.y < HOME_TOP ? 50 + (HOME_TOP - p.y) : 0;
            pts.forEach(function (o, j) { if (j !== i && Math.abs(o.x - p.x) < 72 && o.y < p.y && o.y > p.y - 230) c += 1; });
            if (c < bc) { bc = c; best = i; }
        });
        return best;
    }
    /* 箭頭放在第 i 個圓圈的哪一邊：回傳 { side: 'top'|'bottom'|'left'|'right', x, y（箭頭框左上角，舞台座標）, deg（旋轉角度，0＝尖端朝下） }
       挑「超出舞台、蓋到上方文字、蓋到別的圓圈」最少的那一邊（一樣少就照 上、下、左、右 的順序） */
    function arrowSide(pts, i, W, H) {
        var c = pts[i], cy = c.y + TIP_H, gap = DOT_R - ARROW_IN;
        var opts = [
            { side: 'top', deg: 0, x: c.x - ARROW_W / 2, y: cy - gap - ARROW_H, w: ARROW_W, h: ARROW_H },
            { side: 'bottom', deg: 180, x: c.x - ARROW_W / 2, y: cy + gap, w: ARROW_W, h: ARROW_H },
            { side: 'left', deg: -90, x: c.x - gap - ARROW_H, y: cy - ARROW_W / 2, w: ARROW_H, h: ARROW_W },
            { side: 'right', deg: 90, x: c.x + gap, y: cy - ARROW_W / 2, w: ARROW_H, h: ARROW_W }
        ];
        function cost(o) {
            var s = 0;
            if (o.x < 0) s += -o.x * 10;                /* 超出左右邊界、底部：扣很多 */
            if (o.x + o.w > W) s += (o.x + o.w - W) * 10;
            if (o.y + o.h > H + TIP_H) s += (o.y + o.h - H - TIP_H) * 10;
            if (o.y < TIP_H) s += (TIP_H - o.y) * 6;    /* 蓋到上方的說明文字 */
            pts.forEach(function (p, j) {               /* 蓋到別的圓圈：重疊越多扣越多 */
                if (j === i) return;
                var nx = Math.max(o.x, Math.min(p.x, o.x + o.w)), ny = Math.max(o.y, Math.min(p.y + TIP_H, o.y + o.h));
                var over = DOT_R - Math.hypot(nx - p.x, ny - p.y - TIP_H);
                if (over > 0) s += over;
            });
            return s;
        }
        var best = opts[0], bc = cost(opts[0]);
        for (var k = 1; k < opts.length; k++) { var c2 = cost(opts[k]); if (c2 < bc - 1e-9) { best = opts[k]; bc = c2; } }
        /* 回傳「箭頭本體（寬 ARROW_W、長 ARROW_H、尖端朝下）旋轉前」的左上角：中心跟上面算的框一樣 */
        var mx = best.x + best.w / 2, my = best.y + best.h / 2;
        return { side: best.side, deg: best.deg, x: mx - ARROW_W / 2, y: my - ARROW_H / 2, cost: bc };
    }
    /* 結算畫面的評語：依成績回傳一句話 */
    function rating(n) {
        if (n >= 9) return '倒背如流！';
        if (n >= 6) return '空間記憶力很強！';
        if (n >= 4) return '不錯喔！';
        if (n >= 2) return '再接再厲！';
        return '先記順序，再倒著想一遍，再來一次！';
    }

    /* mount：選單按下這款遊戲時會呼叫它。把「闖關」的流程（第幾關、過關、失敗、結算、最佳紀錄）交給共用骨架 kit.run，我們只提供 setup（每一關怎麼畫）、rating（評語）等小零件。 */
    function mount(root, ctx) {
        kit.run(root, ctx, {
            id: ID, G: G, maxLevel: MAX_LEVEL, goodAt: 4, stageClass: 'tapback-stage',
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
        var W = stage.clientWidth || 472, H = (stage.clientHeight || 640) - TIP_H - 6;
        var q = makeLevel(level, W, H, api.rand);
        api.info = q;                                   /* 把這一關的題目資料掛在 api.info，測試與 debug 用（玩家看不到） */
        console.log('[倒著點] 第 ' + level + ' 關：' + q.pts.length + ' 個圓點；亮起順序 ' + q.order.map(function (i) { return i + 1; }).join('→') + '；要點的順序 ' + q.back.map(function (i) { return i + 1; }).join('→') + '；每個亮 ' + flashMs(level) + ' ms，限時 ' + ansMs(level) + ' ms');  /* 在瀏覽器主控台（按 F12）印出這一關的出題內容，方便除錯與驗證 */

        var tip = h('div', { 'class': 'qz-note tapback-tip', text: '請看雪人依序跳過哪些圓圈' });
        stage.appendChild(tip);                         /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
        var rings = q.pts.map(function (p) {
            var r = h('div', { 'class': 'tapback-ring' });
            r.style.left = (p.x - DOT_R) + 'px'; r.style.top = (p.y + TIP_H - DOT_R) + 'px';
            r.style.width = r.style.height = (2 * DOT_R) + 'px';
            stage.appendChild(r);
            return r;
        });
        var phase = 'show', next = 0, picks = [], fxOn = !!window.Skin;
        if (fxOn) { ['off', 'on', 'ok', 'bad', 'num', 'oknum'].forEach(function (k) { stage.style.setProperty('--tapback-' + k, 'url(' + Skin.sprite('tapback-' + k, 76, 76, stepArt(k), 3) + ')'); }); rings.forEach(function (r) { r.classList.add('tapback-ring--stone'); }); }
        /* ─── 房子與雪人 ───
           房子蓋在第一個圓圈（起點）上，從頭到尾都在；雪人站在屋頂上。
           出題：雪人從屋頂跳到第 2 個圓圈，再跳到第 3 個…，每次落地，那個圓圈就發黃光。
           作答：雪人先消失；點對第一個（最後亮的）時，牠在那裡出現、原地跳一下；之後每點對一個，就從上一個圓圈跳過來；最後跳回屋頂。
           house、kid 都是貼圖的 div，用 CSS transform 移動；trail 是跳躍時拖在身後的半透明弧線（SVG）。 */
        var home = q.order[0], house = null, kid = null, body = null, trailSvg = null, at = null, fly = null;
        function center(i) { return { x: q.pts[i].x, y: q.pts[i].y + TIP_H }; }
        function spot(i) { var c = center(i); return i === home ? { x: c.x, y: c.y + ROOF_Y } : { x: c.x, y: c.y + FOOT_Y }; }      /* 雪人腳底要站的位置：房子＝屋頂上；其他＝圓圈裡 */
        function put(p, rot) { at = p; kid.style.transform = 'translate(' + (p.x - KID_W / 2).toFixed(1) + 'px,' + (p.y - KID_FOOT).toFixed(1) + 'px) rotate(' + (rot || 0).toFixed(1) + 'deg)'; }
        function show(on, alpha) { if (kid) kid.style.opacity = on ? (alpha || 1) : 0; }
        function mood(m) { if (body) body.style.backgroundImage = 'url(' + Skin.sprite('tapback-kid-' + m, KID_W, KID_H, function (x) { Skin.cast.snowkid(x, KID_W / 2, KID_FOOT, KID_S, { mood: m, t: 330 }); }, 2.5) + ')'; }
        if (fxOn) {
            var hc = center(home);
            house = h('div', { 'class': 'tapback-house' }); house.style.left = (hc.x - 60) + 'px'; house.style.top = (hc.y - 86) + 'px';
            house.style.backgroundImage = 'url(' + Skin.sprite('tapback-house', 120, 112, houseArt, 3) + ')'; stage.appendChild(house);
            trailSvg = kit.svg('svg', { 'class': 'tapback-trail', width: W, height: H + TIP_H + 6 }, stage);
            kid = h('div', { 'class': 'tapback-kid' }); kid.style.width = KID_W + 'px'; kid.style.height = KID_H + 'px';
            body = h('div', { 'class': 'tapback-kid__body' }); kid.appendChild(body); stage.appendChild(kid);
            mood('happy'); put(spot(home)); show(true);
        }
        /* 落地：壓扁一下再彈回來、噴一點雪 */
        function land(p) {
            body.classList.remove('tapback-kid__body--land'); void body.offsetWidth; body.classList.add('tapback-kid__body--land');      /* 讀一次 offsetWidth：讓瀏覽器把「拿掉 class」算完，動畫才會重新播放 */
            var o = Skin.at(stage); Skin.fx().burst('dot', o.x + p.x, o.y + p.y - 2, { n: 8, cs: ['#ffffff', '#bfdff2'], s: [4, 8], v: [60, 170], ang: -Math.PI / 2, spread: 2.4, life: [0.3, 0.6] });
        }
        /* jump：雪人從現在的位置跳到 to（跳到一半又要跳的話，直接從上一個目標起跳）；done＝落地時要做什麼 */
        function jump(to, ms, done) {
            if (!kid) { if (done) done(); return; }
            if (fly) { fly.off = true; fly.drop(); at = fly.to; }
            var a = at, dist = Math.hypot(to.x - a.x, to.y - a.y), up = Math.min(120, 34 + dist * 0.24), my = { off: false, to: to }, line = dist > 1 ? kit.svg('polyline', { 'class': 'tapback-trail__line' }, trailSvg) : null, pts = [];
            my.drop = function () { if (!line) return; var l = line; line = null; l.classList.add('tapback-trail__line--gone'); api.my.after(260, function () { l.remove(); }); };      /* 著地：弧線淡出消失 */
            fly = my;
            api.my.tween(ms, function (e) {             /* tween：在 ms 毫秒內，每個畫面呼叫一次，e 從 0 走到 1 */
                if (my.off) return;
                var x = a.x + (to.x - a.x) * e, y = a.y + (to.y - a.y) * e - 4 * up * e * (1 - e);      /* 直線移動＋往上拱的拋物線 */
                put({ x: x, y: y }, dist > 1 ? Math.sin(e * Math.PI) * (to.x >= a.x ? 9 : -9) : 0);
                if (line) { pts.push(x.toFixed(1) + ',' + (y - 46).toFixed(1)); line.setAttribute('points', pts.join(' ')); }
            }, function (p) { return p; }).then(function () { if (my.off) return; fly = null; put(to); my.drop(); land(to); if (done) done(); });
        }
        var t = 700, fl = flashMs(level), gp = gapMs(level), jm = Math.round(gp + fl * JUMP_FLASH);
        q.order.forEach(function (pi, k) {              /* forEach：對陣列的每個元素各做一次 */
            if (k === 0) api.after(t, function () { Sfx.play('tick'); jump(spot(pi), 260); });          /* 起點＝房子：雪人在屋頂上跳一下，準備出發 */
            else {
                api.after(t - jm, function () { jump(spot(pi), jm); });                                    /* 提早起跳，下面那一行（圓圈亮起）的時間剛好落地 */
                api.after(t, function () { rings[pi].classList.add('tapback-ring--on'); Sfx.play('tick'); });
                api.after(t + fl, function () { rings[pi].classList.remove('tapback-ring--on'); });  /* api.after(毫秒, 函式)：過幾毫秒再執行；這一關結束後會自動作廢（不會跑到下一關去） */
            }
            t += fl + gp;
        });
        var arrow = null;
        function hideArrow() { if (arrow) { arrow.remove(); arrow = null; } }
        /* 箭頭（自己畫的 SVG）：指向第一個要點的圓圈，沿著指的方向來回跳動 */
        function showArrow() {
            var a = arrowSide(q.pts, q.back[0], W, H);
            arrow = h('div', { 'class': 'tapback-arrow', 'data-side': a.side });
            arrow.style.left = a.x + 'px'; arrow.style.top = a.y + 'px';
            arrow.style.width = ARROW_W + 'px'; arrow.style.height = ARROW_H + 'px';
            arrow.style.transform = 'rotate(' + a.deg + 'deg)';
            var svg = kit.svg('svg', { 'class': 'tapback-arrow__svg', viewBox: '0 0 44 50', width: '100%', height: '100%' }, arrow);
            kit.svg('polygon', { points: '14,2 30,2 30,24 42,24 22,48 2,24 14,24' }, svg);
            stage.appendChild(arrow);
        }
        api.after(t + 100, function () {
            phase = 'tap'; show(false);                 /* 換玩家了：雪人先消失（房子還在） */
            var guided = level <= ARROW_LEVELS;
            tip.textContent = guided ? '倒著點回去：箭頭指的圓圈最先點' : '現在請「倒著」點回去：最後亮的最先點';     /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
            if (guided) showArrow();
            /* 第一次輪到玩家：石頭一顆顆閃過亮光（都可以踩），畫面中央出現「倒帶」符號 ＝ 要倒著走 */
            if (fxOn) Skin.intro(api.my, 'tapback', 0, function (fx) { var o = Skin.at(stage, 0.5, 0.5); fx.play(1500, function (x, p) { if (picks.length || phase !== 'tap') return false; x.globalAlpha = Math.min(1, p * 7, (1 - p) * 5) * 0.85; Skin.circ(x, o.x, o.y, 56); Skin.box(x, '#5b9bd8', 6); x.fillStyle = '#ffffff'; for (var i = 0; i < 2; i++) { var a = o.x + 14 - i * 32 - Math.sin(p * Math.PI * 5) * 5; x.beginPath(); x.moveTo(a - 22, o.y); x.lineTo(a + 9, o.y - 23); x.lineTo(a + 9, o.y + 23); x.closePath(); x.fill(); } }); rings.forEach(function (r, i) { api.after(i * 60, function () { if (!api.over) r.classList.add('tapback-ring--glint'); }); }); });
            api.timer(ansMs(level), function () { reveal(null); });  /* 開始倒數（畫面上方的時間條）：時間到就呼叫後面那個函式 */
        });
        rings.forEach(function (r, i) {
            kit.onTap(r, function () {                  /* kit.onTap(元素, 函式)：幫元素綁定「點一下」的動作（手機觸控與電腦滑鼠通用，反應比一般 click 快） */
                if (api.over || phase !== 'tap') return;
                if (picks.indexOf(i) >= 0) return;      /* indexOf：找元素在陣列（或字串）裡的位置，找不到回傳 −1（所以 < 0 代表「不在裡面」） */
                if (i !== q.back[next]) { reveal(i); return; }
                picks.push(i); next++;
                hideArrow();                            /* 第一個點對了，箭頭就收起來 */
                r.classList.add('tapback-ring--ok'); Sfx.play('ok'); follow(i);
                if (next >= q.back.length) { phase = 'done'; reveal('ok'); }
            });
        });
        /* 點對第 i 個圓圈：第一個＝雪人在那裡出現、原地跳一下；之後＝從上一個圓圈跳過來 */
        function follow(i) {
            if (!kid) return;
            var to = spot(i);
            if (picks.length === 1) put(to);
            /* 雪人很高，會蓋到上面的圓圈：如果蓋到「還沒點」的，就變成半透明，看得到後面的圓圈 */
            var c = center(i), hide = i !== home && q.pts.some(function (p, j) { return j !== i && picks.indexOf(j) < 0 && Math.abs(p.x - c.x) < 74 && p.y < q.pts[i].y && p.y > q.pts[i].y - 160; });
            show(true, hide ? 0.5 : 1); jump(to, TAP_JUMP_MS);
        }
        /* 全部點對：雪人回到屋頂上，灑雪花與愛心 */
        function goHome() {
            if (!kid) return;
            if (!fly) put(spot(home));                  /* 正常玩：正在跳回屋頂的路上，等牠落地；測試直接過關：直接站上屋頂 */
            show(true); Skin.fx().rain('snow', { n: 46, cs: ['#8fc4e8', '#cfe8f8'], s: [9, 18] });
            api.after(TAP_JUMP_MS + 60, function () { var o = Skin.at(house, 0.5, 0); jump(spot(home), 420); Skin.fx().burst('heart', o.x, o.y - 20, { n: 14, cs: ['#ff8fa3', '#ffd84d'], s: [10, 17], v: [120, 320], life: [0.7, 1.2] }); });
        }
        /* 揭曉：每個圓圈寫上「要點的第幾個」（1 最先點）；房子那一個的數字寫在房子上 */
        function reveal(i) {
            if (api.over) return;
            phase = 'done';
            hideArrow();
            q.back.forEach(function (pi, k) { if (pi === home && house) house.appendChild(h('div', { 'class': 'tapback-house__num', text: String(k + 1) })); else rings[pi].textContent = String(k + 1); rings[pi].classList.add('tapback-ring--num'); });
            lion(i === 'ok', rings);
            if (i === 'ok') { goHome(); tip.textContent = '全部點對了！'; kit.flash(stage, true, api.my); api.pass({ delay: 1500, reveal: kid ? 1000 : 0 }); return; }  /* kit.flash(舞台, 對或錯, 計時器)：畫面閃一下綠光（答對）或紅光（答錯） */
            if (typeof i === 'number') rings[i].classList.add('tapback-ring--wrong');
            if (kid) {                                  /* 沒答對：雪人在屋頂上哭；有數字的圓圈疊到雪人前面，順序才看得清楚 */
                if (fly) { fly.off = true; fly.drop(); fly = null; }
                rings.forEach(function (r, k) { if (k !== home) r.classList.add('tapback-ring--front'); });
                mood('cry'); put(spot(home)); show(true); var b = Skin.at(house, 0.5, 0); Skin.fx().burst('drop', b.x, b.y - 60, { n: 14, cs: ['#8fd0f2', '#cfeafa'], s: [6, 10], v: [80, 220], ang: -Math.PI / 2, spread: 2.2, life: [0.7, 1.2] });
            }
            tip.textContent = '正確的倒著順序已標上數字（1 最先點）';
            kit.flash(stage, false, api.my);
            api.fail({
                delay: 2500, lines: [            /* api.fail({ delay, lines })：宣告「失敗」，delay 毫秒後進結算畫面，lines 是結算要多寫的說明行 */
                    (i == null ? '時間到！' : '點錯了') + '，要「倒著」點回去：最後亮的最先點',
                    '圓圈上的數字就是正確的點擊順序（1 最先點）'
                ]
            });
        }
        /* 給測試／debug 用：api.solve 自動走出正解、api.wrong 故意走錯一步、api.state 回報目前狀態（瀏覽器自動測試會呼叫它們，玩家用不到）。 */
        api.solve = function () { if (phase !== 'tap') return; q.back.forEach(function (pi) { rings[pi].classList.add('tapback-ring--ok'); }); phase = 'done'; reveal('ok'); };
        api.wrong = function () { if (phase !== 'tap') return; reveal(q.back[1]); };      /* 第一個該點的是 back[0]，點 back[1] 就是錯的 */
    }

    /* ═══ 主題外觀（V1.73）：踩著腳印回家 ═══ 小雪人從自己家的屋頂跳出去，踩著雪地上的石頭走遠了，請倒著踩回去，牠就回到家。 */
    var KID_W = 110, KID_H = 164, KID_FOOT = 150;      /* 雪人貼圖的寬、高、腳底在貼圖裡的 y */
    var ROOF_Y = -60;                                  /* 站在屋頂上時，腳底在圓心上面多少 px */
    /* 房子（120×112；底邊在 y＝108，屋頂的尖端在 y＝16） */
    function houseArt(x) { var S = Skin; S.at0(x, 60, 108, 0, 1.1, function () { S.rr(x, -34, -46, 68, 46, 3); S.box(x, '#f0a868', 5); S.rr(x, -10, -30, 20, 30, 9); S.box(x, '#ffd97a', 3); S.poly(x, [[-46, -42], [0, -84], [46, -42]]); S.box(x, '#ef5745', 5); }); }
    var SKIN = {
        ink: 'dark', flat: true,
        bg: function (x, W, H) {
            /* 背景全部是配角：淡天空、雪地、遠處幾棵樹（只放在最上面兩側） */
            var S = Skin; x.fillStyle = '#d9ecf8'; x.fillRect(0, 0, W, H);
            function tree(px, py, s) { [2, 1, 0].forEach(function (k) { S.poly(x, [[px, py - (78 - k * 18) * s], [px - (16 + k * 8) * s, py - (44 - k * 20) * s], [px + (16 + k * 8) * s, py - (44 - k * 20) * s]]); S.box(x, '#7fc0a0', 4); }); }
            S.side(function () { S.hill(x, W, H, 172, 16, 1.5, 0.8, ['#ffffff', '#ffffff']); [[22, 200, 0.8], [60, 194, 0.6], [W - 22, 202, 0.85], [W - 64, 194, 0.6]].forEach(function (t) { tree(t[0], t[1], t[2]); }); });
            x.fillStyle = '#f3f9fd'; x.fillRect(0, 200, W, H - 200);
        }
    };
    /* 雪地裡的石頭：on＝踩上去（暖黃色、有腳印）、ok＝點對了、bad＝點錯了 */
    function stepArt(kind) { return function (x, w) { var S = Skin, c = w / 2, col = { off: '#a9cbe4', on: '#ffd34d', ok: '#8fdc86', bad: '#f7917d', num: '#d8ecfb', oknum: '#8fdc86' }[kind]; S.circ(x, c, c, c - 3); S.box(x, col, 5); S.shine(x, c * 0.62, c * 0.5, c * 0.17, c * 0.1, -0.6); if (kind === 'on' || kind === 'ok') { x.fillStyle = S.INK; [[-9, 5], [9, -4]].forEach(function (p) { S.ell(x, c + p[0], c + p[1] + 4, 5.6, 7.6); x.fill(); [-5, 0, 5].forEach(function (d) { S.circ(x, c + p[0] + d, c + p[1] - 7 - (d ? 0 : 1.8), 2.4); x.fill(); }); }); } }; }
    /* 過關、失敗：請吉祥物舞獅出場 */
    function lion(pass, rings) {
        if (!window.Skin || !window.Mascot) return;
        var fx = Skin.fx(), y = fx.H - 4;          /* 小雪人是主角（在屋頂上）；舞獅站在下面石頭最少的那一邊 */
        Reaction.kit.ownLion(fx, { x: Mascot.spot(rings, [70, fx.W - 70, fx.W / 2], y, 150), y: y, h: 150, moods: ['yeah'] });
    }
    /* ═══ 主題外觀結束 ═══ */

    /* 遊戲登記資料：id 代號、name 選單上的名稱、rule 玩法說明（**包起來的是粗體重點）、mount 進場函式、score 成績規格、test 給單元測試用的內部函式。 */
    var G = {
        skin: SKIN,                       // 主題外觀（背景與文字顏色；js/skin.js）
        id: ID,
        name: '倒著點',
        rule: '雪人從自己家的屋頂出發，**在圓圈上一個一個跳過去**，跳到的圓圈會亮起來。跳完之後，**請「倒著」把它們依序點回去**：**最後亮的最先點**，最後點房子，雪人就回到家了。第 1 關有 3 個圓圈（包含房子），**每過一關多 1 個**（最多 15 個），越後面亮得越快。前 3 關會用箭頭指出第一個要點的圓圈。點錯或來不及就結束，看你能過幾關。',
        mount: mount,
        score: SCORE,
        /* test：把內部函式與參數交給單元測試（test/reaction/ 底下的 t_*.js）使用，遊戲本身不會用到。 */
        test: {
            pickHome: pickHome, HOME_TOP: HOME_TOP, lenFor: lenFor, flashMs: flashMs, gapMs: gapMs, ansMs: ansMs, makeLevel: makeLevel, rating: rating,
            LEN: LEN, LEN_EVERY: LEN_EVERY, RAMP_LEVELS: RAMP_LEVELS, MARGIN: MARGIN, MIN_GAP: MIN_GAP, MAX_LEVEL: MAX_LEVEL,
            arrowSide: arrowSide, ARROW_LEVELS: ARROW_LEVELS, ARROW_W: ARROW_W, ARROW_H: ARROW_H, DOT_R: DOT_R, TIP_H: TIP_H, SCORE: SCORE
        }
    };
    /* 把這款遊戲登記給選單（沒有這行，選單就看不到它） */
    Reaction.register(G);
})();
