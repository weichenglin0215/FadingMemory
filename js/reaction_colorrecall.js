/* ═══════════════════════════════════════════════════════════════════
   reaction_colorrecall.js — 秒反應・記色調色
   樣式：css/games/reaction_colorrecall.css（這款專屬的 class 一律以「colorrecall-」開頭；共用元件在 css/reaction_common.css）
   先看左邊的色塊 3 秒（右上倒數、右下「請記住左邊顏色」），3 秒後左邊色塊消失，
   右邊出現一塊隨機起始色的色塊；拖曳下方橫條，讓右邊色塊變回剛剛看到的顏色。按「確定」，只有一次機會。
   每一回合只考「色相」「彩度」「明度」其中一項（隨機抽），另外兩項跟目標色一樣。
   ───────────────────────────────────────────────────────────────────
   · **色彩用「人眼色差」控制（V1.63.0.0 玩家意見：同一關不管考明度、彩度還是色相，難度要一樣）**：
     橫條的刻度不再是 HSL 的百分比（HSL 差 5% 的色相比差 5% 的彩度明顯很多），而是「跟目標色差幾個 ΔE00」——
     CIEDE2000 公式（ISO/CIE 11664-6，見 js/color_sense.js）。整條橫條固定涵蓋 SPAN 個 ΔE00，所以三種屬性
     拖同樣的距離、看起來變化一樣大。目標色在橫條上的位置 t0 每關隨機（T0_RANGE），不能靠背位置。
   · 橫條的軌道沒有漸層（避免玩家用軌道顏色對照）；起始值離目標 START_GAP 個 ΔE00。
   · 拖曳：橘色圓鈕**黏在手指底下**，手指移多少、圓鈕就移多少（V1.57.2.0 玩家意見；以前拖慢會打折，圓鈕比手指少動，感覺像延遲）；要微調用橫條兩端的 ◀ ▶，每按一下調 NUDGE 個 ΔE00（按住會連續）。
   · 色差：比的是「螢幕上實際畫出來的」兩個顏色（8 位元 RGB）→ CIE Lab → CIEDE2000。
   · **關卡制**（V1.57.2.0 玩家意見；以前是單回合、成績＝ΔE 越小越好）：一關一回合，**色差（ΔE00）≤ 這一關的容許色差就過關、進下一關；超過就結束**，
     成績＝通過幾關（越大越好）。容許色差 TOL 隨關卡變小：第 1 關 → 到頂（RAMP_LEVELS 關）。每一關的目標色、考哪一項（明度／彩度／色相）都重新隨機。
   · 背景固定中灰（HSL 0,0%,50%），避免對比錯覺干擾兩塊顏色。
   · 揭曉動畫（V1.28 玩家意見）：按「確定」後，左圖去掉右邊的白框線、右圖去掉左邊的白框線，兩張圖往中間靠攏、緊密併齊
     （兩塊顏色貼在一起才看得出差異）；同時畫面下方用大字體顯示「ΔE XX.XXXX」，從 0.0000 一路上升到最後的色差
     （緊張地揭曉；數字停住之後，畫面寫出「在容許範圍內，過關」或「超過容許範圍」），停住 HOLD_MS 之後才進下一關或結算。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    /* 新手導讀：整個檔案包在 (function () { ... })(); 裡（叫「立即執行函式」），裡面的變數都是這個檔案私有的，不會跟別的遊戲檔案的同名變數打架。
       檔案由上往下大致分成：① 參數區（標題寫著可以自己調整的參數：難度、秒數、文字大多在這）；② 純函式（只做計算、不碰畫面：出題、判斷對錯，單元測試直接測它們）；③ 畫面（mount 是進場、setup 是每一關開始時呼叫，負責把畫面建出來並處理點擊）。
       最後的 Reaction.register(G) 把這款遊戲「登記」給選單（沒有這行，選單就看不到它）。'use strict' 是嚴格模式：打錯變數名稱會直接報錯，而不是默默建立新變數。
       這款遊戲的代號是 'colorrecall'：選單、成績、存檔都靠它；樣式在 css/games/reaction_colorrecall.css，裡面的 class 名稱一律以 colorrecall- 開頭。 */
    'use strict';

    var ID = 'colorrecall';                             /* 這款遊戲的代號：選單、成績、存檔、CSS class 前綴都用它 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 90 };  /* 成績規格：better（max＝越大越好、min＝越小越好）、decimals 小數位數、format 顯示格式、label 名稱、min／max 合理範圍（超出範圍的成績不會送排行榜） */
    var h = UI.h, kit = Reaction.kit;                   /* h：建立網頁元素的小工具；kit：闖關遊戲共用的工具箱 */

    /* ═══ 可以自己調的參數 ═══ */
    var RAMP_LEVELS = 30;                       /* 幾關之後難度到頂（容許色差縮到最小） */
    var TOL = [5, 1.5];                         /* 每一關容許的色差 ΔE00（≤ 這個數字就過關，單位同畫面上的「ΔE XX.XXXX」）：第 1 關 → 到頂；越小越難。ΔE00 5 看得出但很像、1.5 幾乎一樣 */
    var MEMO_S = 3;                             /* 記憶秒數 */
    var ADJUST_S = 45;                          /* 調色的時間限制（秒，V1.58.0，給得很寬裕）：記憶結束後開始倒數，時間到就用橫條目前的位置交卷 */
    var SPAN = 18;                              /* 整條橫條涵蓋幾個 ΔE00（三種屬性都一樣）：1 ΔE00 大約是 21px，拖同樣距離看起來變化一樣大 */
    var T0_RANGE = [0.25, 0.75];                /* 目標色在橫條上的位置（0＝最左、1＝最右）每關隨機落在這個範圍 */
    var START_GAP = [7, 9];                     /* 起始值離目標的距離範圍（ΔE00）：一定大於容許色差，不會一開始就過關 */
    var TARGET_L = [48, 62], TARGET_C = [28, 40];   /* 目標色的明度 L、彩度 C 範圍（CIELAB LCh）：中間明度、中等彩度，三種屬性都有調整空間 */
    var CUT_MS = 450;                       /* 切掉半邊花多久（毫秒） */
    var JOIN_MS = 1000;                         /* 兩個色塊靠攏的時間 */
    var COUNT_MS = 2200;                        /* 差異數字從 0 升到最後數值的時間 */
    var HOLD_MS = 1500;                         /* 數字停住之後，再維持多久才跳出結算 */

    var TRACK_W = 380, KNOB = 64;                   /* TRACK_W：滑桿軌道的寬度（px）；KNOB：滑桿圓鈕的直徑（px） */
    var DIMS = ['light', 'chroma', 'hue'];          /* 會被考的三種顏色屬性：light 明度、chroma 彩度、hue 色相（名稱跟 ColorSense 一樣） */
    var DIM_NAME = { light: '明度', chroma: '彩度', hue: '色相' };  /* 屬性的中文名稱 */
    var DIM_FIELD = { light: 'L', chroma: 'C', hue: 'h' };  /* 屬性在 LCh 裡是哪個欄位（結算時顯示目標值與你調到的值） */
    var DIM_UNIT = { light: '', chroma: '', hue: '°' };  /* 屬性顯示時的單位（色相是角度） */
    var MAX_LEVEL = 90;                             /* 最後一關：過了第 90 關就算全破（也是成績的上限） */

    /* ═══ 純函式（也給 Node 測試用）═══ */
    /* 手指在 px（舞台座標）時，圓鈕的橫條位置 t（0～1）：圓鈕中心 = 手指 − off（off 是按下去那一刻，手指離圓鈕中心多遠；按在圓鈕正中央就是 0），
       所以手指移多少、圓鈕就移多少，一對一，不會有延遲或打折；手指拖出橫條兩端，圓鈕停在端點（手指回來才又跟上） */
    function tAtFinger(px, off, x0, trackW) { return kit.clamp((px - off - x0) / trackW, 0, 1); }
    /* 橫條在位置 t（0～1）時的顏色（Lab）：t＝cfg.t0 就是目標色；往左右離開目標，色差線性變大
       （cfg.ruler 是「色差刻度尺」ColorSense.ruler：.at(s) 給離目標 s 個 ΔE00 的顏色，s 負＝左邊、正＝右邊） */
    function colorAt(cfg, t) { return cfg.ruler.at((t - cfg.t0) * SPAN); }
    /* 橫條在 t 時，「螢幕上畫出來的顏色」跟目標差幾個 ΔE00（這就是過不過關看的數字） */
    function diffAt(cfg, t) { return ColorSense.rgbDeltaE00(ColorSense.toRgb8(cfg.target), ColorSense.toRgb8(colorAt(cfg, t))); }
    /* 出一回合：隨機選這回合考哪個屬性、目標色在橫條上的位置 t0，再抽一個「兩邊都調得出來」的目標色，最後決定起始位置。
       回傳 { dim, t0, target（Lab）, ruler（色差刻度尺）, start（起始的 t） } */
    function makeRound(rand, forceDim) {
        rand = rand || Math.random;                     /* 沒有傳亂數函式就用 Math.random（測試時可以傳固定的亂數，結果才能重現） */
        var dim = forceDim || kit.pick(DIMS, rand);     /* kit.pick(陣列, rand)：從陣列隨機挑一個元素 */
        var t0 = kit.randFloat(T0_RANGE[0], T0_RANGE[1], rand);  /* kit.randFloat(最小, 最大, rand)：隨機小數 */
        var cfg = null;
        for (var i = 0; i < 400 && !cfg; i++) {
            var raw = ColorSense.lch(kit.randFloat(TARGET_L[0], TARGET_L[1], rand), kit.randFloat(TARGET_C[0], TARGET_C[1], rand), kit.randFloat(0, 360, rand));
            if (!ColorSense.inGamut(raw)) continue;
            var lab = ColorSense.rgbToLab(ColorSense.toRgb8(raw));  /* 目標色用「螢幕上實際畫出來的」那個顏色，調回原位時色差剛好是 0 */
            var ruler = ColorSense.ruler(lab, dim, t0 * SPAN, (1 - t0) * SPAN);  /* 兩邊都調得出來才用這個目標色 */
            if (ruler) cfg = { dim: dim, t0: t0, target: lab, ruler: ruler };
        }
        var gap = kit.randFloat(START_GAP[0], START_GAP[1], rand) / SPAN, sign = rand() < 0.5 ? 1 : -1, start = t0 + sign * gap;
        if (start < 0 || start > 1) start = t0 - sign * gap;
        cfg.start = kit.clamp(start, 0, 1);             /* kit.clamp(值, 最小, 最大)：把數值限制在範圍內（太小就取最小、太大就取最大） */
        return cfg;
    }
    /* 這一關容許的色差 ΔE00（≤ 就過關）：從 TOL[0] 線性縮小到 TOL[1]，四捨五入到小數 2 位 */
    function tolFor(level) { return Math.round(kit.ramp(level, TOL[0], TOL[1], RAMP_LEVELS) * 100) / 100; }
    /* 結算畫面的評語：依成績（通過幾關）回傳一句話 */
    function rating(n) {
        if (n >= 20) return '神乎其技！';
        if (n >= 12) return '高手！';
        if (n >= 7) return '很準！';
        if (n >= 3) return '不錯喔！';
        return '再試一次，會更準！';
    }
    /* 揭曉：兩個色塊的左邊界在進度 e（0～1）時的位置：左塊 10 → 20、右塊 246 → 235（右塊多蓋 1px，避免兩塊中間露出一條細縫） */
    /* 版面（V1.73，使用者指定）：兩隻變色龍一上一下（取消左右微調鈕，把空間留給變色龍）。
       BLOCK_H 一隻的高度；TOP_Y／BOT_Y 上面、下面那隻的位置；合併時兩隻都移到正中間 JOIN_Y */
    var BLOCK_W = 336, BLOCK_H = 218, TOP_Y = 42, BOT_Y = 262, JOIN_Y = 118;
    var JOIN_FROM = { t: TOP_Y, b: BOT_Y }, JOIN_TO = { t: JOIN_Y, b: JOIN_Y };
    /* 揭曉動畫進度 e（0～1）時，兩個色塊的位置（線性內插） */
    function joinPos(e) { return { t: JOIN_FROM.t + (JOIN_TO.t - JOIN_FROM.t) * e, b: JOIN_FROM.b + (JOIN_TO.b - JOIN_FROM.b) * e }; }
    /* 色差數字的格式：小數 4 位，例如 ΔE 3.1416 */
    function fmtDe(v) { return 'ΔE ' + v.toFixed(4); }

    /* mount：選單按下這款遊戲時會呼叫它。把「闖關」的流程（第幾關、過關、失敗、結算、最佳紀錄）交給共用骨架 kit.run，我們只提供 setup（每一關怎麼畫）、rating（評語）等小零件。 */
    function mount(root, ctx) {
        /* V1.57.2.0：成績從「色差 ΔE（越小越好）」變成「通過幾關（越大越好）」，單位不同、舊的最佳紀錄不能比，第一次進來清掉（只清一次）。
           不用 Reaction.migrateBest：它看到 .sync 記號（現行版本寫的最佳紀錄都有）就當成新單位、不會清（做法跟挑豆子一樣）。 */
        var flag = Reaction.bestKey(ID) + '.levels';
        if (!UI.store.get(flag, false)) {               /* UI.store.get／set：讀寫 localStorage（關掉瀏覽器也會記住的資料） */
            UI.store.set(Reaction.bestKey(ID), null);
            UI.store.set(Reaction.bestKey(ID) + '.sync', false);
            UI.store.set(flag, true);
        }
        kit.run(root, ctx, {
            id: ID, G: G, maxLevel: MAX_LEVEL, goodAt: 5, stageClass: 'colorrecall-stage',
            numText: function (v) { return v + ' 關'; },
            rating: rating,
            lines: function (S) { return ['通過 ' + S.cleared + ' 關']; },
            setup: setup
        });
    }

    /* setup(api)：每一關開始時呼叫一次，負責出題並把這一關的畫面建出來。api 是共用骨架給的工具：api.stage（這一關的畫面容器）、api.level（第幾關）、
       api.after（延遲執行，換關後自動作廢）、api.timer（倒數計時）、api.pass／api.fail（過關／失敗）。 */
    function setup(api) {
        var stage = api.stage, my = api.my, level = api.level, tol = tolFor(level);       /* tol：這一關容許的色差（差異 ≤ tol 才過關） */
        var W = stage.clientWidth || 472;
        var cfg = makeRound(api.rand), t = cfg.start, phase = 'memo', locked = false, hint = null;  /* cfg：這回合的設定；t：玩家目前調到的位置（0～1）；phase：階段（memo 記憶→adjust 調整→揭曉）；locked：已交卷；hint：操作提示 */
        var tl = ColorSense.toLch(cfg.target);          /* 目標色的明度 L、彩度 C、色相角 h */
        console.log('[記色調色] 第 ' + level + ' 關（容許 ΔE00 ≤ ' + tol.toFixed(4) + '）：這回合考' + DIM_NAME[cfg.dim] + '；目標 L' + tl.L.toFixed(4) + ' C' + tl.C.toFixed(4) + ' h' + tl.h.toFixed(4) + '；目標位置 ' + cfg.t0.toFixed(4) + '、起始位置 ' + cfg.start.toFixed(4));  /* 在瀏覽器主控台（按 F12）印出這一關的出題內容，方便除錯與驗證 */

        /* quiz＝上面那隻（題目）、mineC＝下面那隻（玩家調的答案） */
        var quiz = buildCham('colorrecall-block--top'), mineC = buildCham('colorrecall-block--bot'), left = quiz.el, right = mineC.el;
        [left, right].forEach(function (e) { e.style.width = BLOCK_W + 'px'; e.style.height = BLOCK_H + 'px'; e.style.left = (W - BLOCK_W) / 2 + 'px'; });
        left.style.top = TOP_Y + 'px'; right.style.top = BOT_Y + 'px';
        var label = h('div', { 'class': 'colorrecall-label' });          // 躲起來的那隻身上寫的字
        if (Skin.fx) Skin.fx().clear();
        var count = h('div', { 'class': 'colorrecall-count', text: String(MEMO_S) });
        var memo = h('div', { 'class': 'colorrecall-memo', text: '記住上面變色龍的顏色' });
        var dimTag = h('div', { 'class': 'colorrecall-dim', text: '這次考' + DIM_NAME[cfg.dim] + '　容許色差 ≤ ' + tol.toFixed(4) });                                   /* 一行放得下（太長會折成兩行，蓋到色塊） */
        quiz.color(ColorSense.css(cfg.target));
        mineC.ghost();
        label.appendChild(count); label.appendChild(memo); right.appendChild(label);
        /* 開場示範：題目變色龍的輪廓一圈一圈亮起來＝「看這裡、記住牠」（光圈在身體外面，不會蓋到顏色） */
        Skin.intro(my, 'colorrecall', 150, function (fx) { var o = Skin.at(left, 0.5, 0.5); fx.play(2300, function (x, p) { if (phase !== 'memo') return false; for (var i = 0; i < 3; i++) { var q = (p * 2.4 + i / 3) % 1; x.globalAlpha = (1 - q) * Math.min(1, (1 - p) * 5); Skin.ell(x, o.x, o.y - 4, 168 + q * 34, 88 + q * 26); x.strokeStyle = '#ffffff'; x.lineWidth = 5 * (1 - q) + 1; x.stroke(); } }); });
        [left, right, dimTag].forEach(function (e) { stage.appendChild(e); });  /* forEach：對陣列的每個元素各做一次 */

        /* 調整區（記憶結束後才出現） */
        var trackY = Math.round((BOT_Y + BLOCK_H + (stage.clientHeight || 640) - 72) / 2) - 4, x0 = (W - TRACK_W) / 2;      // 橫條在下面那隻與「確定」鈕的正中間
        var track = h('div', { 'class': 'colorrecall-track' });
        track.style.left = x0 + 'px'; track.style.top = trackY + 'px'; track.style.width = TRACK_W + 'px';
        var knob = h('div', { 'class': 'colorrecall-knob' }); knob.style.top = (trackY + 4 - KNOB / 2) + 'px';
        knob.style.backgroundImage = 'url(' + Skin.sprite('cr-knob', KNOB, KNOB, knobArt, 2) + ')';
        var okBtn = h('button', { 'class': 'btn btn--go colorrecall-ok', text: '確定' });
        var msg = h('div', { 'class': 'colorrecall-msg' });
        var big = h('div', { 'class': 'colorrecall-big', text: fmtDe(0) });             /* 揭曉時的大字：ΔE XX.XXXX */
        var ctrl = [track, knob, okBtn];
        ctrl.forEach(function (e) { e.style.display = 'none'; stage.appendChild(e); });
        stage.appendChild(msg); stage.appendChild(big);
        /* 玩家現在調出來的顏色：目標顏色沿著被考的那個屬性改到橫條所在的位置 */
        function mine() { return colorAt(cfg, t); }
        /* 重畫畫面：依目前的狀態（選中了什麼、填了什麼、對或錯…）更新每個元素的外觀 */
        /* 重畫：圓鈕移到橫條上的位置；調整階段時，右邊色塊換成玩家現在調出的顏色 */
        function paint() {
            knob.style.left = (x0 + t * TRACK_W - (knob.offsetWidth || KNOB) / 2) + 'px';   /* 用圓鈕實際的寬度算中心（CSS 的寬度可能跟 KNOB 差幾 px），圓鈕中心才會剛好在 t 的位置 */
            if (phase === 'adjust') mineC.color(ColorSense.css(mine()));
        }

        /* 倒數 */
        for (var k = 1; k <= MEMO_S; k++) (function (k) { my.after(k * 1000, function () { if (k < MEMO_S) { count.textContent = String(MEMO_S - k); Sfx.play('tick'); } else toAdjust(); }); })(k);  /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */  /* 倒數：每一秒把數字減一（最後一秒結束就進入調整階段）；用立即執行函式存住 k */
        /* 記憶時間到：左邊色塊蓋掉（改成說明文字）、右邊變成玩家調整的色塊，顯示橫條與按鈕 */
        function toAdjust() {
            phase = 'adjust';
            quiz.ghost(); label.innerHTML = ''; label.classList.add('colorrecall-label--ask'); label.appendChild(h('div', { 'class': 'colorrecall-memo', text: '我剛剛是什麼顏色？' })); left.appendChild(label);
            var o1 = Skin.at(left, 0.5, 0.5); Skin.fx().burst('puff', o1.x, o1.y, { n: 16, cs: ['#ffffff', '#d9dcd9'], s: [14, 26], v: [60, 190], g: -20, life: [0.4, 0.8] });          // 「噗」一聲躲起來
            ctrl.forEach(function (e) { e.style.display = ''; });
            paint();
            /* 操作提示（只在第一次進遊戲時）：手指＋箭頭，從圓點現在的位置往「剛剛那個顏色的位置」重複移動（第一次的正確答案） */
            if (kit.once('colorrecall.hint')) hint = kit.fingerHint(stage, { mode: 'drag', x: x0 + t * TRACK_W, y: trackY + 4, dx: (cfg.t0 - t) * TRACK_W, dy: 0, delay: 300, labelAbove: true });  /* kit.once(key)：同一個頁面只有第一次回傳 true（用來讓提示只出現一次） */
            Sfx.play('go');
            /* 時間限制（V1.58.0）：調色階段開始倒數（畫面最上方的時間橫條），時間到就用橫條目前的位置交卷；按「確定」交卷時 submit 會先停掉倒數 */
            Skin.intro(my, 'colorrecall2', 100, function (fx) { var o = Skin.at(stage); fx.play(1900, function (x, p) { if (grab || phase !== 'adjust' || locked) return false; Skin.arrowPair(x, o.x + x0 + t * TRACK_W, o.y + trackY + 4, 44, p); }); });
            api.timer(ADJUST_S * 1000, function () { submit(); });
        }
        /* 拿掉操作提示 */
        function hideHint() { if (hint) { hint.remove(); hint = null; } }

        /* 拖曳：圓鈕跟著手指走，一對一（V1.57.2.0 玩家意見：橘色圓鈕移動的距離跟手指不符、感覺延遲——以前用 kit.dragDamp「慢慢拖就打折」，現在拿掉）。
           手指按在圓鈕上：圓鈕黏在手指底下，保持按下去那一刻的相對位置；按在橫條上圓鈕以外的地方：圓鈕直接跳到手指底下，再跟著走；
           按在畫面其它地方（色塊上…）也能拖，圓鈕跟著手指「相對」移動。ΔE 容許值小的關卡要更精準，請用 ◀ ▶ 微調。 */
        var grab = null;                                /* grab：正在拖曳時 { id: 哪根手指, off: 手指離圓鈕中心的水平距離 }，沒在拖就是 null */
        stage.addEventListener('pointerdown', function (e) {  /* 指標事件（pointer）：手指與滑鼠通用，分成按下、移動、放開三種 */
            if (grab || phase !== 'adjust' || locked) return;
            if (e.target.closest && e.target.closest('button')) return;                  /* 按鈕（◀ ▶ 確定）自己處理，不當成拖曳 */
            var pt = kit.localPt(e, stage), kx = x0 + t * TRACK_W, half = (knob.offsetWidth || KNOB) / 2, ky = trackY + 4;
            var inBand = Math.abs(pt.y - ky) <= half + 8, onKnob = inBand && Math.abs(pt.x - kx) <= half;   /* inBand：按在橫條那一排；onKnob：按在圓鈕上 */
            grab = { id: e.pointerId, off: (inBand && !onKnob) ? 0 : pt.x - kx };
            e.preventDefault(); hideHint();                  /* preventDefault：取消瀏覽器的預設動作（例如拖曳時的捲動、文字選取） */
            try { stage.setPointerCapture(e.pointerId); } catch (err) { }  /* setPointerCapture：手指移出元素範圍後，仍然持續收到這個元素的移動事件（拖曳才不會中斷） */
            t = tAtFinger(pt.x, grab.off, x0, TRACK_W); paint();
        });
        stage.addEventListener('pointermove', function (e) {
            if (!grab || e.pointerId !== grab.id || phase !== 'adjust' || locked) return;
            t = tAtFinger(kit.localPt(e, stage).x, grab.off, x0, TRACK_W); paint();
        });
        function endGrab(e) { if (grab && e.pointerId === grab.id) grab = null; }
        stage.addEventListener('pointerup', endGrab); stage.addEventListener('pointercancel', endGrab);
        kit.onTap(okBtn, function () { submit(); });    /* kit.onTap(元素, 函式)：幫元素綁定「點一下」的動作（手機觸控與電腦滑鼠通用，反應比一般 click 快） */

        /* 按「確定」交卷：算玩家的顏色跟目標的 ΔE，揭曉（兩個色塊靠攏、差異數字跳動），最後呼叫 api.finish 結算（成績＝ΔE，越小越好） */
        function submit() {
            if (locked || phase !== 'adjust') return;
            api.stopTimer();                            /* 交卷了：停掉調色的倒數（時間橫條停在原地） */
            locked = true; hideHint(); ctrl.forEach(function (e) { e.style.display = 'none'; });
            Sfx.play('click');
            var m = mine(), real = diffAt(cfg, t);
            label.remove(); quiz.color(ColorSense.css(cfg.target)); quiz.mood('wow'); mineC.mood('wow'); right.style.zIndex = 2;
            var tv = tl[DIM_FIELD[cfg.dim]], mv = ColorSense.toLch(m)[DIM_FIELD[cfg.dim]];  /* 目標值、你調到的值（LCh 的那個欄位） */
            /* 揭曉：左圖去掉右邊的白框線、右圖去掉左邊的白框線 → 兩張圖往中間靠攏併齊，同時下方的差異數字從 0 往上跳 */
            /* 切開：上面那隻的右半邊、下面那隻的左半邊先收掉，再一起移到中間合成一隻（右半多蓋 0.6 單位，中間不露縫） */
            my.tween(CUT_MS, function (e) { quiz.cut(-1, e); mineC.cut(1, e * 0.994); }, kit.easeInOutCubic);
            my.after(CUT_MS + JOIN_MS * 0.55, function () { big.classList.add('colorrecall-big--on'); });          /* 下面那隻往上讓開之後，大字才出現 */
            my.tween(COUNT_MS, function (e) { big.textContent = fmtDe(real * e); }, kit.easeOutCubic).then(function () {  /* my.tween(毫秒, 函式)：動畫補間：在這段時間內，函式每一幀會收到 0→1 的進度 */
                big.textContent = fmtDe(real);
                var pass = real <= tol + 1e-12;                                        /* 色差不超過這一關的容許值就過關 */
                msg.textContent = pass ? '在容許範圍（≤ ' + tol.toFixed(4) + '）內，過關！' : '超過容許範圍（≤ ' + tol.toFixed(4) + '）了';
                msg.classList.add('colorrecall-msg--on'); kit.flash(stage, pass, my);   /* kit.flash(舞台, 對或錯, 計時器)：畫面閃一下綠光（過關）或紅光（失敗） */
                mineC.mood(pass ? 'happy' : 'cry');
                finale(pass);
                my.after(HOLD_MS, function () {
                    if (pass) { api.pass({ delay: 200 }); return; }                      /* api.pass({ delay })：宣告「過關」，delay 毫秒後進下一關（最後一關則進結算） */
                    api.fail({ delay: 500, lines: [                                       /* api.fail({ delay, lines })：宣告「失敗」，delay 毫秒後進結算畫面，lines 是結算要多寫的說明行 */
                        '第 ' + level + ' 關考' + DIM_NAME[cfg.dim] + '：目標 ' + tv.toFixed(4) + DIM_UNIT[cfg.dim] + '，你調到 ' + mv.toFixed(4) + DIM_UNIT[cfg.dim],
                        '人眼色差 ' + fmtDe(real) + '，這一關容許 ≤ ' + tol.toFixed(4)
                    ] });
                });
            });
            my.after(CUT_MS * 0.6, function () {
                my.tween(JOIN_MS, function (e) {
                    var p = joinPos(e); left.style.top = p.t.toFixed(2) + 'px'; right.style.top = p.b.toFixed(2) + 'px';
                }, kit.easeInOutCubic);
            });
        }

        /* 結尾表演：過關＝變色龍吐出長舌頭捲走一隻小蟲、灑星星；沒過＝掉眼淚、下起小雨 */
        function finale(pass) {
            var fx = Skin.fx(), o = Skin.at(right, 0, 0), k = BLOCK_W / VBX.w, mx = o.x + (94 - VBX.l) * k, my0 = o.y + (-6 - VBX.t) * k;
            lion(pass);
            if (!pass) { fx.rain('drop', { n: 34, cs: ['#a9d4ea', '#7fb8d8'], s: [6, 11] }); return; }
            fx.play(1300, function (x, p) {
                var bugX = mx + 52, bugY = my0 - 58 + Math.sin(p * 30) * 4, out = Skin.seg(p, 0.3, 0.42), back = Skin.seg(p, 0.46, 0.62), q = out - back, tx = Skin.lerp(mx, bugX, q), ty = Skin.lerp(my0, bugY, q);
                if (q > 0) { x.strokeStyle = '#e8708a'; x.lineWidth = 8; x.lineCap = 'round'; x.beginPath(); x.moveTo(mx, my0); x.quadraticCurveTo((mx + tx) / 2 + 12, my0 - 6 * q, tx, ty); x.stroke(); Skin.circ(x, tx, ty, 8); x.fillStyle = '#e8708a'; x.fill(); }
                if (p < 0.62) { var bx = p < 0.44 ? bugX : tx, by = p < 0.44 ? bugY : ty; [-1, 1].forEach(function (d) { Skin.ell(x, bx + d * 6, by - 6, 7, 4, d * (0.5 + Math.sin(p * 90) * 0.4)); x.fillStyle = 'rgba(255,255,255,0.8)'; x.fill(); }); Skin.ell(x, bx, by, 6, 5); x.fillStyle = '#3a3230'; x.fill(); }
            });
            my.after(850, function () { fx.burst('star', mx, my0, { n: 20, cs: ['#ffd84d', '#ffffff', '#ffb3c0'], s: [8, 15], v: [140, 420], life: [0.8, 1.5] }); });
        }

        api.info = { level: level, tol: tol, cfg: cfg };                                  /* 這一關的題目資料（測試與 debug 用，玩家看不到） */
        /* 給測試／debug 用：api.solve 自動走出正解（橫條調到目標值）、api.wrong 故意走錯（橫條停在起始位置，離目標至少一段距離，一定超過容許色差） */
        api.solve = function () { if (phase === 'memo') toAdjust(); t = cfg.t0; paint(); submit(); };
        api.wrong = function () { if (phase === 'memo') toAdjust(); t = cfg.start; paint(); submit(); };
    }

    /* ═══ 主題外觀（V1.73）：變色龍躲貓貓 ═══
       上下兩隻變色龍：上面是題目、下面是答案。確定之後，上面那隻只留左半邊往下移、下面那隻只留右半邊往上移，
       合成一隻，左右兩半的顏色差別一眼就看出來。身體是「一整片同一個顏色」，沒有陰影和花紋，才不會影響判斷；
       背景中央刻意用中性的灰，只有四周才畫綠葉，避免旁邊的顏色干擾眼睛。 */
    var SKIN = {
        ink: 'light', flat: true,
        bg: function (x, W, H) {
            var S = Skin, r = S.rnd(4), i, cs = ['#87998a', '#7d9081', '#92a294']; x.fillStyle = '#7f817f'; x.fillRect(0, 0, W, H);
            S.INK = '#6a6d69';          // 葉子的邊線也用灰色：這一款考的是顏色，旁邊不能有搶眼的顏色
            for (i = 0; i < 22; i++) { var side = i % 2, py = 120 + (i >> 1) * 66 + r() * 30; S.leaf(x, side ? W - r() * 16 : r() * 16, py, 1 + r() * 0.7, (side ? Math.PI : 0) + (r() - 0.5) * 1.6, cs[i % 3]); }
            S.INK = '#6b4423';
        }
    };
    /* 樹枝（變色龍腳下踩的；中間到兩端都一樣粗，切成兩半再合起來才接得上） */
    function twig(x, w, h) { var S = Skin; S.rr(x, 3, h * 0.28, w - 6, h * 0.44, 4); x.fillStyle = '#a08f7e'; x.fill(); x.strokeStyle = '#3f3a36'; x.lineWidth = 2.6; x.stroke(); }
    /* 橫條上的把手：木頭圓片＋左右箭頭 */
    function knobArt(x, w) { var S = Skin, c = w / 2; S.circ(x, c, c, c - 4); S.box(x, '#f3dcae', 5); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = S.INK; x.lineWidth = 5.5; [-1, 1].forEach(function (d) { x.beginPath(); x.moveTo(c + d * 9, c - 8); x.lineTo(c + d * 17, c); x.lineTo(c + d * 9, c + 8); x.stroke(); }); }
    var VBX = { l: -105, t: -74, w: 210, h: 136 };                 /* 一隻變色龍的畫布範圍（SVG 單位；身體中心是 0,0） */
    var chamNo = 0;
    /* 建一隻變色龍。color(css) 換身體顏色；ghost() 變成虛線剪影（躲起來）；mood(m) 換表情；cut(side, p) 只留左(-1)／右(1)半邊，p 0～1 是切掉的進度 */
    function buildCham(cls) {
        var el = h('div', { 'class': 'colorrecall-block ' + cls }), sv = kit.svg('svg', { 'class': 'colorrecall-cham', viewBox: [VBX.l, VBX.t, VBX.w, VBX.h].join(' ') }, el);
        var id = 'crclip' + (++chamNo), cp = kit.svg('clipPath', { id: id }, kit.svg('defs', {}, sv)), rc = kit.svg('rect', { x: VBX.l, y: VBX.t, width: VBX.w, height: VBX.h }, cp), g = kit.svg('g', { 'clip-path': 'url(#' + id + ')' }, sv);
        Skin.img(g, 'cr-twig', VBX.l, 40, VBX.w, 20, twig, 3);
        var D = Skin.pathD(Skin.cast.chameleonPath), LEG = 'M-26 18L-34 34L-26 48M30 20L38 34L30 48';
        kit.svg('path', { 'class': 'colorrecall-rimleg', d: LEG }, g); kit.svg('path', { 'class': 'colorrecall-rim', d: D }, g);
        var leg = kit.svg('path', { 'class': 'colorrecall-leg', d: LEG }, g), body = kit.svg('path', { 'class': 'colorrecall-body', d: D }, g), faces = {};
        ['idle', 'happy', 'cry', 'wow'].forEach(function (m) { faces[m] = Skin.img(g, 'cr-face-' + m, VBX.l, VBX.t, VBX.w, VBX.h, function (x) { x.translate(-VBX.l, -VBX.t); Skin.cast.chameleonFace(x, { mood: m, t: 260 }, '#d9d3c4'); }, 3); });
        var C = {
            el: el,
            color: function (c) { el.classList.remove('colorrecall-block--info'); body.style.fill = c; leg.style.stroke = c; C.mood('idle'); },
            ghost: function () { el.classList.add('colorrecall-block--info'); body.style.fill = ''; leg.style.stroke = ''; C.mood(null); },
            mood: function (m) { for (var k in faces) faces[k].style.display = k === m ? '' : 'none'; },
            cut: function (side, p) { var w = VBX.w / 2 * (2 - p); rc.setAttribute('width', w); rc.setAttribute('x', side < 0 ? VBX.l : VBX.l + VBX.w - w); }
        };
        return C;
    }
    /* 吉祥物舞獅：站在左下角（變色龍、色差數字的外面） */
    function lion(pass) {
        if (!window.Skin || !window.Mascot) return;
        Reaction.kit.ownLion(Skin.fx(), { x: 58, y: 606, h: 138, moods: ['star'] });
    }
    /* ═══ 主題外觀結束 ═══ */

    /* 遊戲登記資料：id 代號、name 選單上的名稱、rule 玩法說明（**包起來的是粗體重點）、mount 進場函式、score 成績規格、test 給單元測試用的內部函式。 */
    var G = {
        skin: SKIN,                       // 主題外觀（背景與文字顏色；js/skin.js）
        id: ID,
        name: '記色調色',
        rule: '先看上面那隻變色龍 3 秒，**記住牠的顏色**。3 秒後牠會躲起來，下面出現另一隻變色龍，拖曳下方橫條，**把牠調成剛剛看到的顏色**。每次只考明度、彩度、色相其中一種。按「確定」之後，兩隻各留一半**合成一隻**讓你比較。用人眼色差 ΔE 評分，**在容許範圍內就過關**，容許範圍一關比一關小。',
        mount: mount,
        score: SCORE,
        test: { tAtFinger: tAtFinger, tolFor: tolFor, RAMP_LEVELS: RAMP_LEVELS, TOL: TOL, MAX_LEVEL: MAX_LEVEL, MEMO_S: MEMO_S, joinPos: joinPos, fmtDe: fmtDe, JOIN_FROM: JOIN_FROM, JOIN_TO: JOIN_TO, JOIN_MS: JOIN_MS, COUNT_MS: COUNT_MS, HOLD_MS: HOLD_MS, colorAt: colorAt, diffAt: diffAt, makeRound: makeRound, rating: rating, DIMS: DIMS, SPAN: SPAN, T0_RANGE: T0_RANGE, START_GAP: START_GAP, TARGET_L: TARGET_L, TARGET_C: TARGET_C }
    };
    /* 把這款遊戲登記給選單（沒有這行，選單就看不到它） */
    Reaction.register(G);
})();
