/* ═══════════════════════════════════════════════════════════════════
   reaction_kit.js — 秒反應新遊戲共用的小工具箱（Reaction.kit）
   ───────────────────────────────────────────────────────────────────
   · 這個檔案只放「好幾款遊戲都會用到、而且跟哪一款遊戲無關」的東西，載入順序在
     reaction_core.js 之後、各遊戲之前。舊的七款遊戲各自有自己的一份（svgEl／
     tweenViewBox 等），不動它們，避免影響已經穩定的遊戲。
   · 內容：
       kit.svg()          建 SVG 元素
       kit.ramp()         線性難度（start → end，不是等比例縮小）
       kit.wave()         鋸齒難度（整體往上，每 5 關有一個喘息關；V1.71）／ kit.band() 低、中、高三段
       kit.rng()          可重現亂數（mulberry32）＋ pick／shuffle／randInt
       kit.sec()          毫秒 → 「X.XXXX」秒字串（畫面一律用秒，不用毫秒；小數 4 位）
       kit.round()        一局的「生命週期物件」：這一局排的計時器、動畫迴圈，
                          重開一局（dispose）時全部自動作廢，不會有上一局的計時器
                          殘留下來動到新的一局
       kit.tween()        動畫補間（rAF 為主，setTimeout 保底：分頁在背景時 rAF 會
                          被瀏覽器整個暫停，沒有保底就會卡死）
       kit.tweenViewBox() SVG 鏡頭推進（改 viewBox，向量永遠銳利）
       kit.result()       結算卡片（疊在遊戲畫面上）；data-sfx 讓 reaction.js 自動
                          播「過關／失敗」短旋律＋結算背景音樂；
                          帶 score（這一局的最終成績，要跟 Reaction.setBest 存的同一個數字）
                          就會在卡片出現之後自動送到這一款遊戲的世界排行榜
       kit.hold()         「按住／放開」輸入（切到背景一律視為放開）
       kit.pt()／kit.evT()  取得事件的邏輯座標／高精度時間
       kit.top()          畫面最上方的資訊區（V1.58.0 統一）：「第 N 關」列＋時間倒數橫條＋（有步數限制才有）步數倒數橫條＋說明文字
       kit.timebar()      時間倒數橫條（紅色底色、藍色填滿部分左邊不動右邊縮短；最後 20% 紅白閃爍、最後 10% 快閃、時間到整條紅）
       kit.stepbar()      步數倒數橫條（每一步一格、橘白相間，從右邊開始減少，最後一格在最左邊）
       kit.countdown()    開始一段倒數（時間條跑起來、時間到呼叫 onTimeout；自己寫 round 的遊戲用）
   ═══════════════════════════════════════════════════════════════════ */

/* 【新手導讀】這個檔案是所有「秒反應」遊戲共用的工具箱，用法都是 Reaction.kit.xxx（遊戲檔案開頭把它存成 var kit = Reaction.kit;）。學習順序建議：先看 kit.round（每一局的計時器管家，每款遊戲都用）、再看 kit.ramp（線性難度）、kit.result（結算畫面）。 */
(function (global) {
    'use strict';

    /* h：建立 HTML 元素的小工具 */
    var h = UI.h;
    /* SVG 元素必須用這個命名空間網址建立 */
    var SVGNS = 'http://www.w3.org/2000/svg';
    /* REDUCED：使用者在系統設定了「減少動態效果」就不播動畫 */
    var REDUCED = !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
    /* kit：要匯出的工具物件，下面把各個函式一個一個掛上去 */
    var kit = {};

    /* ─── SVG ─── */
    /* kit.svg：建立 SVG 元素（標籤、屬性、要放進哪個父元素） */
    kit.svg = function (tag, attrs, parent) {
        var el = document.createElementNS(SVGNS, tag);
        if (attrs) for (var k in attrs) el.setAttribute(k, attrs[k]);  /* setAttribute：設定元素的 HTML 屬性（例如 aria-label、data-xxx） */
        if (parent) parent.appendChild(el);             /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
        return el;
    };

    /* ─── 畫字：墨跡置中（V1.57.2.0）─── */
    /* 為什麼要有：canvas 的 textBaseline = 'middle' 是「字型的 em 方塊中央」，不是「字看得到的筆畫的中央」。
       每種字型（Windows 的明體、iPhone 的宋體／黑體…）em 方塊上下的留白都不一樣，所以同一行程式碼，電腦上看起來剛好在正中央，
       iPhone 上字卻偏低（玩家意見：門縫偷看、對準才看到的字在 iPhone 的 Chrome 上偏低、字的下緣貼著方框下緣）。
       做法：先用 measureText 量出這個字「實際筆畫」的上下左右邊界（actualBoundingBox…），再反推出 fillText 要放的座標，
       讓筆畫的外框正好以 (cx, cy) 為中心——跟字型、瀏覽器無關。 */
    /* kit.glyphAnchor(ctx, ch, cx, cy)：回傳 { x, y }：用 ctx.textAlign = 'left'、ctx.textBaseline = 'alphabetic' 畫在這個座標，字的筆畫外框中心就是 (cx, cy)。
       ctx.font 要先設好。舊瀏覽器量不到筆畫邊界時，退回「em 方塊中央再往下一點」的估計（CJK 字的筆畫中心約在基線上方 0.38 個字級）。 */
    kit.glyphAnchor = function (ctx, ch, cx, cy) {
        ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
        var m = ctx.measureText(ch), a = m.actualBoundingBoxAscent, d = m.actualBoundingBoxDescent, l = m.actualBoundingBoxLeft, r = m.actualBoundingBoxRight;
        if (isFinite(a) && isFinite(d) && isFinite(l) && isFinite(r) && a + d > 0 && l + r > 0) return { x: cx - (r - l) / 2, y: cy + (a - d) / 2 };
        var px = /([\d.]+)px/.exec(ctx.font || ''), size = px ? parseFloat(px[1]) : 16;
        return { x: cx - (m.width || size) / 2, y: cy + size * 0.38 };
    };
    /* kit.drawGlyph(ctx, ch, cx, cy)：把字畫在 (cx, cy)（筆畫外框的中心）；顏色（fillStyle）與字型（font）要先設好 */
    kit.drawGlyph = function (ctx, ch, cx, cy) {
        var p = kit.glyphAnchor(ctx, ch, cx, cy);
        ctx.fillText(ch, p.x, p.y);
        return p;
    };

    /* 緩動函式：把進度 t（0～1）轉成「先快後慢」「先慢後快再慢」等不等速的進度，讓動畫看起來自然 */
    /* ─── 緩動 ─── */
    kit.easeOutCubic = function (t) { return 1 - Math.pow(1 - t, 3); };
    kit.easeInOutCubic = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    kit.easeInQuad = function (t) { return t * t; };
    kit.linear = function (t) { return t; };

    /* ─── 線性難度：第 level 關（從 1 起算）的值，從 start 線性走到 maxLevel 關的 end，
           之後維持 end。不用等比例縮小（乘 0.85 那種），那種前幾關降得快、後面幾乎不再變難。 ─── */
    /* 線性難度：第 level 關的值，從 start 平均走到第 maxLevel 關的 end，之後維持 end（不是乘 0.85 那種越來越難變的指數） */
    kit.ramp = function (level, start, end, maxLevel) {
        if (maxLevel <= 1) return end;
        var p = Math.min(1, Math.max(0, (level - 1) / (maxLevel - 1)));
        return start + (end - start) * p;
    };

    /* ─── 鋸齒難度（V1.71，見 note/難度設計報告.md 第 4 節）：跟 kit.ramp 用法一樣，但每 5 關一個起伏 ───
       前 5 關直線往上（讓新手穩穩學會）；之後每 5 關一組：喘息 → 上坡 → 上坡 → 上坡 → 小高峰。
       第 10、15、20、25、30 關是小高峰，第 11、16、21、26 關是喘息關（比前一關簡單，讓人享受剛學會的本事）。
       到頂之後（第 31 關起）維持最難，每 5 關還是有一個稍微輕鬆的喘息關。
       只用在「陷阱、反直覺、起手點」這類拉桿；盤面大小與時間多半仍用 kit.ramp。 */
    kit.WAVE_EVERY = 5;                               /* 幾關一個起伏 */
    kit.WAVE_FROM = 6;                                /* 第幾關起才有起伏（之前是直線） */
    kit.WAVE_SHAPE = [-0.06, -0.02, 0, 0.02, 0.05];   /* 每一組 5 關，各關比直線多（少）多少（整條曲線＝1）：第一個是喘息關，最後一個是小高峰 */
    kit.WAVE_TOP_REST = -0.08;                        /* 到頂之後，喘息關比最難少多少 */
    kit.waveAt = function (level, maxLevel) {
        if (maxLevel <= 1) return 1;
        var p = Math.min(1, Math.max(0, (level - 1) / (maxLevel - 1)));
        if (level < kit.WAVE_FROM) return p;
        var k = (level - 1) % kit.WAVE_EVERY;
        if (level > maxLevel) return k === 0 ? 1 + kit.WAVE_TOP_REST : 1;
        return Math.min(1, Math.max(0, p + (kit.WAVE_SHAPE[k] || 0)));
    };
    kit.wave = function (level, start, end, maxLevel) { return start + (end - start) * kit.waveAt(level, maxLevel); };
    /* 三段：低（第 1～6 關）＝0、中（第 7～20 關）＝1、高（第 21 關起）＝2 */
    kit.BAND_MID = 7; kit.BAND_HIGH = 21;
    kit.band = function (level) { return level >= kit.BAND_HIGH ? 2 : (level >= kit.BAND_MID ? 1 : 0); };

    /* ─── 亂數 ─── */
    /* 可重現的亂數 mulberry32：給同一個種子就產生同一串「看起來隨機」的數字（測試時很有用） */
    kit.rng = function (seed) {
        var a = seed >>> 0;
        return function () {
            a |= 0; a = a + 0x6D2B79F5 | 0;
            var t = Math.imul(a ^ a >>> 15, 1 | a);
            t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
            return ((t ^ t >>> 14) >>> 0) / 4294967296;
        };
    };
    /* 真正隨機的種子（優先用 crypto） */
    /* 真正隨機的種子：優先用 crypto（密碼學等級亂數） */
    kit.newSeed = function () {
        try {
            var a = new Uint32Array(1);
            global.crypto.getRandomValues(a);
            return a[0];
        } catch (e) { return Math.floor(Math.random() * 4294967296); }  /* Math.floor：無條件捨去成整數 */
    };
    /* 用 rand（0～1 的函式，預設 Math.random）做的小工具：randInt 整數、randFloat 小數、pick 從陣列挑一個、shuffle 洗牌（Fisher–Yates 演算法） */
    /* 用 rand（0~1 的函式，預設 Math.random）做的小工具 */
    kit.randInt = function (a, b, rand) { return a + Math.floor((rand || Math.random)() * (b - a + 1)); };
    kit.randFloat = function (a, b, rand) { return a + (b - a) * (rand || Math.random)(); };
    kit.pick = function (arr, rand) { return arr[Math.floor((rand || Math.random)() * arr.length)]; };
    kit.shuffle = function (arr, rand) {
        var a = arr.slice();                            /* slice()：複製一份陣列（之後改複本，不會動到原本的資料） */
        for (var i = a.length - 1; i > 0; i--) {
            var j = Math.floor((rand || Math.random)() * (i + 1));
            var t = a[i]; a[i] = a[j]; a[j] = t;
        }
        return a;
    };
    /* 人像 emoji（V1.40.0：一半的人、路人走過 把「圓點」「頭」換成它）：男女老少、不同髮色與裝扮共 26 種。
       有些是複合 emoji（例如 👩‍🦰＝👩＋零寬連字 U+200D＋🦰），一個項目是一個字串，不要當成單一字元切開。 */
    kit.PERSON_EMOJI = ['👩', '👨', '🧑', '👧', '👦', '🧒', '👶', '👵', '👴', '🧓', '👩‍🦰', '👨‍🦰', '👩‍🦱', '👨‍🦱', '👩‍🦳', '👨‍🦳', '👱‍♀️', '👱‍♂️', '👸', '🤴', '👳‍♀️', '👳‍♂️', '👲', '🧔', '🤶', '🎅'];

    /* 顯示格式：時間一律用「秒」X.XXXX（小數 4 位，原本是 3 位，見 note/世界排行榜說明.md 第 4 節） */
    /* ─── 顯示格式：時間一律用「秒」，X.XXXX ─── */
    /* 注意：這個函式只負責「照實格式化」。要當成績顯示的數字，要先用 Leaderboard.fake4() 產生一次最終成績（第 3、4 位不為 0），再格式化 */
    kit.sec = function (ms) { return (ms / 1000).toFixed(4); };
    kit.clamp = function (v, lo, hi) { return Math.min(hi, Math.max(lo, v)); };

    /* 事件座標（轉成 500×850 舞台座標）與高精度時間 */
    /* ─── 事件：邏輯座標（500×850 舞台）與高精度時間 ─── */
    kit.pt = function (e) { return Stage.toLogical(e.clientX, e.clientY); };
    /* e.timeStamp 跟 performance.now() 是同一個時間基準；合成事件或舊瀏覽器給怪值時退回 now */
    /* 事件時間：e.timeStamp 與 performance.now() 同一個時間基準；合成事件給怪值時退回現在時間 */
    kit.evT = function (e) {
        var now = performance.now();                    /* performance.now()：高精度的時間（毫秒），計時用 */
        var t = e && e.timeStamp;
        return (t > 0 && t <= now + 50 && t > now - 60000) ? t : now;
    };

    /* 玩法說明彈窗是否開著（Dlg.rule，見 js/dialog.js） */
    kit.ruleOpen = function () {
        return !!(global.Dlg && Dlg.ruleOpen && Dlg.ruleOpen());
    };

    /* ═══ 過關畫面（V1.70.0.0，玩家意見：辛苦過關，卻只是匆匆換到下一關，沒看到自己過關的樣子）═══
       所有闖關遊戲過關時都走這裡：
         ① 先停住，讓玩家看清楚過關當下的畫面（至少 PASS_HOLD_MS；遊戲自己有揭曉、特寫、慢動作重播的，把它的長度放在 o.hold）
         ② 跳出「通過第 N 關！」彈窗，按「繼續下一關」可以馬上換關
         ③ 沒按的話，PASS_CARD_MS 之後彈窗自己消失、換下一關
       my：這一局（kit.round()；局作廢就什麼都不做）；go：換下一關的函式（最多呼叫一次）。
       o.level：剛通過第幾關；o.unit：'關'（預設）或 '題'；o.host：彈窗放哪（遊戲畫面）；o.hold：畫面先停幾毫秒。
       回傳 { close() }：不換關、直接收掉（例如玩到一半按「返回」，改看結算卡片）。 */
    kit.PASS_HOLD_MS = 1200;                            /* 過關畫面至少停這麼久（毫秒） */
    kit.PASS_CARD_MS = 1500;                            /* 「通過」彈窗多久自己消失（毫秒） */
    kit.passCard = function (my, o, go) {
        var ctl = null, done = false, unit = o.unit || '關';
        function close() { done = true; if (ctl) { ctl.close(); ctl = null; } }
        function leaving() { return !!(global.Reaction && Reaction.resultShowing && Reaction.resultShowing()); }    /* 結算卡片出來了（按了返回）：不要在它背後換關 */
        function next() {
            if (done) return;
            if (kit.ruleOpen()) { my.after(300, next); return; }        /* 玩家正在看玩法說明：等他關掉再換關 */
            var stop = my.dead || leaving();
            close();
            if (!stop) { kit.lionClear(o.host); go(); }
        }
        if (my.onDispose) my.onDispose(close);
        var plan = kit.passPlan(o.hold, o.reveal);       /* 揭曉演完舞獅才出場慶祝，牠表演完才跳出彈窗 */
        my.after(plan.lion, function () { if (!done && !leaving()) kit.lion(o.host); });
        my.after(plan.hold, function () {
            if (done) return;
            if (leaving()) { close(); return; }
            if (!global.Dlg || !Dlg.open) { next(); return; }
            ctl = Dlg.open({
                host: o.host, cls: 'rx-passcard', title: '通過第 ' + o.level + ' ' + unit + '！',
                buttons: [{ text: '繼續下一' + unit, kind: 'primary', keep: true, onClick: next }]
            });
            my.after(kit.PASS_CARD_MS, next);
        });
        return { close: close };
    };

    /* 【一局的生命週期】每款遊戲的 round() 開頭都 new 一個 kit.round()，所有計時器、動畫迴圈都從它身上排；重玩時呼叫舊的 dispose()，這一局排過的東西全部作廢（計時器清掉、迴圈停掉）。 */
    /* ═══ 一局的生命週期 ═══
       每一款遊戲的 round() 開頭 new 一個 kit.round()，所有計時器、迴圈都從它身上排；
       重開一局時呼叫舊的 dispose()，這一局排過的東西全部作廢（計時器清掉、迴圈停掉、
       還沒完成的 Promise 永遠不會 resolve，所以接在後面的 .then 也不會再執行）。 */
    /* ═══ 省電：凍結背後的遊戲畫面（V1.64.0.0，玩家意見：玩一小時多耗掉一半電力）═══
       為什麼：一局結束、結算卡片蓋在遊戲畫面上時，背後的遊戲其實已經不用動了，
       但很多遊戲的動畫迴圈（球在跑、風車在轉、提示手指在點）還是每秒畫 60 張；玩家停在結算畫面看成績、看排行榜、
       或把手機放著，手機就一直全速在畫一個看不到、也不需要動的畫面。
       做法：kit.freeze(true) 之後
         · 每一局的 r.loop 迴圈跑到下一個畫面時就「停在原地」（記在 parked 裡，不再要求下一個畫面）；
         · <html> 加上 class「rx-frozen」，css/reaction_common.css 讓遊戲畫面裡所有 CSS 動畫暫停（結算卡片本身的動畫不受影響）。
       kit.freeze(false) 解凍：停住的迴圈從下一個畫面接著跑、CSS 動畫繼續。
       誰呼叫：js/reaction.js 看到結算卡片出現（過一下子）就凍結、卡片被拿掉（再挑戰一次、下一關）就解凍。 */
    var frozen = false, parked = [];
    kit.freeze = function (on) {
        on = !!on;
        if (on === frozen) return;
        frozen = on;
        if (global.document && document.documentElement) document.documentElement.classList.toggle('rx-frozen', on);  /* classList.toggle(名稱, 是否)：true 加上、false 拿掉 */
        if (!on) {
            var p = parked;
            parked = [];
            p.forEach(function (f) { f(); });           /* forEach：對陣列的每個元素各做一次 */
        }
    };
    kit.isFrozen = function () { return frozen; };

    /* 畫布（canvas）的解析度倍率：1 個舞台 px 要用幾個畫布像素（V1.64.0.0 省電）。
       舞台（500×850）整個用 CSS 縮放貼到螢幕上（iPhone 13 是 0.78 倍），所以畫布要的像素＝螢幕像素密度 × 舞台縮放倍率；
       原本只乘螢幕像素密度（iPhone 是 3），畫布比螢幕真正看得到的還細 1.3 倍、像素多 1.6 倍，每畫一次就多做六成白工。
       max：倍率上限（預設 3）；最少是 1（舞台縮得很小的時候，畫布也不要比舞台 px 還粗）。 */
    kit.canvasDpr = function (max) {
        var d = global.devicePixelRatio || 1;
        var s = global.Stage && Stage.rect ? Stage.rect().scale : 1;
        return Math.min(max || 3, Math.max(1, d * (s > 0 ? s : 1)));
    };

    /* r：這一局的管家物件：dead 是否已作廢、timers 排過的計時器、rafs 動畫迴圈、hooks 作廢時要做的事 */
    kit.round = function () {
        var r = { dead: false, timers: [], rafs: {}, hooks: [] };
        var rafSeq = 0;

        /* r.after(毫秒, 函式)：延遲執行，局已作廢就不執行 */
        r.after = function (ms, fn) {
            var id = global.setTimeout(function () { if (!r.dead) fn(); }, ms);
            r.timers.push(id);
            return id;
        };
        /* r.cancel：取消某個計時器 */
        r.cancel = function (id) { global.clearTimeout(id); };
        /* r.wait(毫秒)：回傳 Promise，到時間 resolve（可搭配 .then 串接） */
        r.wait = function (ms) {
            return new Promise(function (res) { r.after(ms, res); });
        };

        /* rAF 迴圈：fn(now, dt) 回傳 false 就停；dispose 也會停。dt 最多 50ms，避免分頁從背景回來時一次吃到很大的 dt 讓東西瞬間飛走 */
        /* rAF 迴圈：fn(now, dt) 回傳 false 就停；dispose 也會停。dt 最多 50ms，
           避免分頁從背景回來時一次吃到很大的 dt 讓東西瞬間飛走。 */
        r.loop = function (fn) {
            var last = null, my = ++rafSeq, handle = { stopped: false };
            /* 省電（V1.64.0.0）：畫面被「凍結」時（結算卡片蓋住遊戲，見下面的 kit.freeze），這個迴圈先停在這裡、不再要下一個畫面；
               解凍時 resume 會被呼叫，從下一個畫面接著跑（last 清掉，dt 從 16 毫秒重新算，東西不會瞬間跳一大段） */
            function resume() { last = null; r.rafs[my] = global.requestAnimationFrame(frame); }
            function frame(now) {
                if (r.dead || handle.stopped) { delete r.rafs[my]; return; }
                if (frozen) { parked.push(resume); return; }
                var dt = last == null ? 16 : Math.min(50, now - last);
                last = now;
                if (fn(now, dt) === false) { handle.stopped = true; delete r.rafs[my]; return; }
                r.rafs[my] = global.requestAnimationFrame(frame);  /* requestAnimationFrame：請瀏覽器在下一次畫面更新前呼叫函式（做動畫用，約每秒 60 次） */
            }
            r.rafs[my] = global.requestAnimationFrame(frame);
            handle.stop = function () {
                handle.stopped = true;
                if (r.rafs[my] != null) { global.cancelAnimationFrame(r.rafs[my]); delete r.rafs[my]; }
            };
            return handle;
        };

        /* 補間（tween）：duration 毫秒內 p 從 0 跑到 1，每影格呼叫 onFrame(eased p)。回傳 Promise；另有保底計時器，rAF 被暫停時時間到了直接跳到終點 */
        /* 補間：duration 毫秒內 p 從 0 跑到 1，每影格呼叫 onFrame(eased p)。
           回傳 Promise，跑完（或保底時間到）resolve。 */
        r.tween = function (duration, onFrame, ease) {
            ease = ease || kit.easeInOutCubic;
            return new Promise(function (resolve) {
                if (REDUCED || duration <= 0) { onFrame(1); resolve(); return; }
                var done = false;
                function finish() {
                    if (done) return;
                    done = true;
                    onFrame(1);
                    resolve();
                }
                var t0 = performance.now();
                var loop = r.loop(function (now) {
                    var p = Math.min(1, (now - t0) / duration);
                    onFrame(ease(p));
                    if (p >= 1) { finish(); return false; }
                });
                /* 保底：rAF 被暫停時，時間到了直接跳到終點 */
                r.after(duration + 400, function () { loop.stop(); finish(); });
            });
        };

        /* r.onDispose：登記「這局作廢時」要做的清理 */
        r.onDispose = function (fn) { r.hooks.push(fn); };
        /* r.dispose：作廢這一局：清掉所有計時器、停掉所有迴圈、執行清理函式 */
        r.dispose = function () {
            if (r.dead) return;
            r.dead = true;
            r.timers.forEach(function (id) { global.clearTimeout(id); });  /* forEach：對陣列的每個元素各做一次 */
            for (var k in r.rafs) global.cancelAnimationFrame(r.rafs[k]);
            r.hooks.forEach(function (fn) { try { fn(); } catch (e) { } });
        };
        return r;
    };

    /* SVG 鏡頭推進：改 viewBox 就是移動／放大「鏡頭」，向量圖永遠銳利 */
    /* ─── SVG 鏡頭推進 ─── */
    kit.setViewBox = function (svg, b) {
        svg.setAttribute('viewBox', b.vx + ' ' + b.vy + ' ' + b.vw + ' ' + b.vh);
    };
    /* 把 viewBox 從 from 補間到 to（r 是 kit.round()）；onFrame(box, p) 讓呼叫端
       跟著放大倍率調整其他東西（例如越放大越顯示更細的刻度） */
    /* 把 viewBox 從 from 補間到 to；onFrame(box, p) 讓呼叫端跟著放大倍率調整其他東西 */
    kit.tweenViewBox = function (r, svg, from, to, ms, ease, onFrame) {
        return r.tween(ms, function (e) {
            var b = {
                vx: from.vx + (to.vx - from.vx) * e,
                vy: from.vy + (to.vy - from.vy) * e,
                vw: from.vw + (to.vw - from.vw) * e,
                vh: from.vh + (to.vh - from.vh) * e
            };
            kit.setViewBox(svg, b);
            if (onFrame) onFrame(b, e);
        }, ease || kit.easeInOutCubic);
    };

    /* ═══ 舞獅看結果出場（V1.74，玩家意見：讓遊戲告一段落，再繼續下一回合）═══
       兩條規則（玩家規定）：
         ① 揭曉還沒演完，舞獅不可以出來。慢動作重播、倒帶重播、鏡頭放大……都要等玩家親眼看到結果，舞獅才出場，不然就是洩漏結局。
            演完之後畫面停的那 1～2 秒，就是舞獅表演的時間。
         ② 一局結束時，舞獅的表情看「評價」，不是看最後一題對不對：闖關遊戲一定是失敗才結束，拿到碩士也可能是答錯才停，不可以哭。
       兩種出場：
         · 過了一關：kit.passCard 自動叫 kit.lion(root)（笑臉輪流換）。揭曉要演很久的遊戲，在 api.pass／kit.passCard 給 reveal（揭曉演多久，毫秒）。
         · 一局結束：kit.result 自動請出來、表演 kit.LION_MS 之後才跳出結算彈窗。遊戲不用自己叫，只要「揭曉演完才呼叫 kit.result」；
           要留時間給玩家看答案的，用 kit.endWait(總共停多久, 揭曉演多久) 算出「多久之後呼叫 kit.result」（api.fail 已經幫忙算好）。
       站在哪裡：自動找最不會蓋到答案的地方（Mascot.autoSpot）；遊戲想自己指定，就用 kit.ownLion（有主題外觀的遊戲都用它）。 */
    kit.LION_MS = 1600;                                 /* 一局結束：舞獅出場之後，過這麼久（毫秒）才跳出結算彈窗 */
    kit.LION_PASS_MS = 1200;                            /* 過關：舞獅出場之後，過這麼久（毫秒）才跳出「通過第 N 關！」 */
    var LION_WAIT = 160;                                /* 先等這麼久（毫秒）再出場：讓遊戲把「答案、對錯」畫好，才知道要避開哪裡 */
    var ANSWER_MS = 500;                                /* 沒有揭曉動畫的遊戲：答案標出來之後，至少讓玩家看這麼久（毫秒），舞獅才出來 */
    var PASS_MOODS = [['yeah'], ['hello'], ['wink']];   /* 過關的表情，輪流換 */
    /* 一局結束的表情，依「學歷階段」（js/grade.js，跟結算彈窗上寫的是同一個）：小學、中學、高中、大學、碩士、博士。
       寫法：'cry'＝一直哭；['wink', 650]＝650 毫秒後換成眨眼。 */
    var GRADE_MOODS = [['shock', ['cry', 650]], ['wink'], ['hello'], ['yeah'], ['yeah'], ['star', ['yeah', 900]]];
    var lionN = 0, spot = null, endTimeout = false;     /* lionN：第幾次過關（輪流換表情）；spot：遊戲自己指定的位置與過關表情（kit.ownLion）；endTimeout：這一局是時間到才結束的 */

    /* 一局結束時的表情。r：kit.result 的設定（用到 score、isNew）；timeout：是不是時間到。
       ① 沒有成績（一關都沒過、時間到沒交卷…）→ 哭；時間到 → 昏倒。
       ② 有成績 → 看學歷階段；
       ③ 打破自己以前的最佳紀錄 → 至少是比 YA；
       ④ 看起來能進世界前 30 名（用手上的榜單判斷，不連網）→ 星星眼再大笑。 */
    kit.lionMood = function (r, timeout) {
        var g = Reaction.current, id = g && g.id, score = r && r.score, L = global.Leaderboard;
        var sad = timeout ? ['shock', ['dizzy', 500]] : GRADE_MOODS[0];
        if (typeof score !== 'number' || !isFinite(score) || (id && Reaction.creditOnly(id, score))) return sad;
        if (L && L.wouldQualify && g && L.wouldQualify(g, score) === true) return GRADE_MOODS[5];
        var st = global.Grade && g ? global.Grade.stage(g.score, score) : -1;
        var pb = Reaction.pendingBest;
        if (r.isNew && pb && pb.id === id && pb.beat) st = Math.max(st, 3);       /* beat：以前就有紀錄、這次打破了（第一次玩一定是新紀錄，不算） */
        return st > 0 ? GRADE_MOODS[st] : sad;
    };

    /* 請舞獅出場。moods 沒給＝過關的笑臉（遊戲用 kit.ownLion 指定了表情就用它的）。
       站的位置：遊戲用 kit.ownLion 指定過就照它的，沒有就自動找。回傳 true＝有請出來 */
    kit.lion = function (root, moods) {
        if (!global.Mascot || !global.Skin || !Skin.layer || !root || !root.querySelectorAll || !root.clientWidth) return false;
        var own = spot, list = moods || (own && own.moods) || PASS_MOODS[lionN++ % PASS_MOODS.length];
        spot = null;
        Mascot.load();
        global.setTimeout(function () {
            if (!root.isConnected || (Reaction.resultShowing && Reaction.resultShowing())) return;
            var p = own || Mascot.autoSpot(root);
            Mascot.show(Skin.layer(root), { x: p.x, y: p.y, h: p.h || 170, moods: list, ms: 12000 });      /* 留到彈窗出現之後（換下一關、再玩一次時 kit.lionClear 會收掉） */
        }, LION_WAIT);
        return true;
    };
    /* 遊戲自己指定舞獅站哪裡（有主題外觀的遊戲都用這個）：kit.ownLion(Skin.fx(), { x, y, h, moods })。
       只是「先記下來」，不會馬上出場：等揭曉演完、輪到舞獅的時候（kit.passPlan／kit.result）才照這個位置出來。
       moods 是過關的表情；一局結束時的表情一律看評價（kit.lionMood）。
       o.now：連續動作的遊戲（中途不跳過關彈窗，例如重心疊疊樂），每做對一步就馬上出來一下。 */
    kit.ownLion = function (fx, o) {
        if (o.now && global.Mascot) { Mascot.show(fx, o); return; }
        spot = o;
    };
    /* 登記「這一局是時間到才結束的」：成績不好時，舞獅用昏倒的臉，不是哭臉 */
    kit.timedOut = function (yes) { endTimeout = yes !== false; };
    /* 一局結束時，從宣告結果到呼叫 kit.result 要等多久（毫秒）。
       hold：玩家總共能看答案多久（後面 LION_MS 毫秒是舞獅的表演時間）；reveal：揭曉動畫演多久，沒演完不可以叫舞獅出來。 */
    kit.endWait = function (hold, reveal) { return Math.max(reveal || 0, Math.min(hold, ANSWER_MS), hold - kit.LION_MS); };
    /* 過關時的時間表：{ lion：多久之後舞獅出場, hold：多久之後跳出「通過」彈窗 } */
    kit.passPlan = function (hold, reveal) {
        hold = Math.max(hold || 0, kit.PASS_HOLD_MS, (reveal || 0) + kit.LION_PASS_MS);
        return { lion: hold - kit.LION_PASS_MS, hold: hold };
    };
    /* 下一關、下一局開始了：舞獅先收掉 */
    kit.lionClear = function (root) { spot = null; endTimeout = false; if (global.Skin && Skin.layer && root && root.querySelector && root.querySelector('.sk-fx') && !root.classList.contains('sk-on')) Skin.layer(root).clear(); };

    /* 結算卡片太高、遊戲畫面放不下時（說明行很多的遊戲＋闖關的兩顆按鈕＋最下面並排的「我有話要說」「五星評價」），
       把彈窗外框與卡片的留白、區塊間距縮小（.dlg--snug，跟貼邊版一樣的間距）；還是放不下，外框可以上下捲動
       （css/dialog.css 的 .dlg--result），卡片從頂端開始排，不會被切掉。放得下的卡片完全不動。 */
    function fitResult(ctl) {
        var ov = ctl.el, card = ctl.card;
        if (!ov || !card || !ov.clientHeight || !global.getComputedStyle) return;
        var cs = global.getComputedStyle(ov);
        if (card.offsetHeight > ov.clientHeight - (parseFloat(cs.paddingTop) || 0) - (parseFloat(cs.paddingBottom) || 0)) ov.classList.add('dlg--snug');  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
    }

    /* ═══ 結算彈窗（所有遊戲共用的公版）═══
       疊在遊戲畫面上，外框與卡片是彈窗公版（js/dialog.js 的 Dlg.open、css/dialog.css），
       所以寬度、暗底、字級、按鈕尺寸與顏色跟玩法說明、世界前 30 名完全一樣。
       內容由上到下：o.num 大數字、o.label 評語、o.lines 說明行、o.isNew 新紀錄、o.note 備註、o.extra 其他元素、
       按鈕（o.onAgain 再玩一次；o.resume 闖關失敗後從前幾關繼續）、「我有話要說」（打開意見彈窗，
       意見會連同這是哪一款遊戲一起存進資料庫）、最底下一顆「五星評價」（js/rating.js；同一款遊戲今天評過就不顯示）。
       o.score：這一局的最終成績——有給才會送世界排行榜（超出該遊戲 score.min～max 的成績，例如 0 關，
       Leaderboard.submit 會自己略過）。
       o.sfx：'win'（過關）／'fail'（失敗）／'perfect'／'neutral'——reaction.js 的 MutationObserver 看到 data-sfx
       就會自動播對應短旋律＋結算背景音樂；o.bgm === false 只播短旋律。
       o.dock：'top'／'bottom'——結算畫面需要讓玩家看到後面的「放大揭曉」（六點鐘方向、倒到八分滿、不可能任務、
       色不異空）時，彈窗改成貼在畫面上緣／下緣、背後不壓暗，按鈕併成一排，揭曉的畫面才不會被蓋住。
       回傳彈窗外框的 DOM 元素。 */
    kit.result = function (root, o) {
        /* V1.74 結算彈窗之前，先讓舞獅出場（表情看這一局的評價，見 kit.lionMood），過 kit.LION_MS（或遊戲給的 o.hold）毫秒才跳出彈窗。
           ★ 呼叫 kit.result 的時候，揭曉必須已經演完；還有動畫沒演完的，給 o.reveal（還要演多久，毫秒），舞獅會等它演完。
           按「返回」的結算（o.now、o.bgm === false）不等，馬上顯示。要等的時候回傳 null（彈窗還沒出現）；
           想在彈窗出現的那一刻做事（例如數字從 0 數上來），給 o.onOpen(彈窗的元素)。 */
        if (!o.now && o.bgm !== false && global.Mascot) {           /* 沒有載入舞獅（例如自動測試）就不用等 */
            var late = endTimeout, reveal = o.reveal || 0;
            endTimeout = false;
            var go = function () { if (root.isConnected && !(Reaction.leaveCard && Reaction.leaveCard.isConnected)) kit.lion(root, kit.lionMood(o, late)); };
            if (reveal) global.setTimeout(go, reveal); else go();
            global.setTimeout(function () { if (!root.isConnected) return; var el = openResult(root, o); if (o.onOpen) o.onOpen(el); }, reveal + (o.hold || kit.LION_MS));
            return null;
        }
        return openResult(root, o);
    };
    function openResult(root, o) {
        /* V1.57.0：因為按「返回」已經先結算過（卡片還在畫面上），遊戲晚一步才跳出的結算就不再疊第二張 */
        if (Reaction.leaveCard && Reaction.leaveCard.isConnected) return Reaction.leaveCard;
        if (o.bgm !== false) { Reaction.pendingBest = null; Reaction.leaveScore = null; }          /* 這一局正式結算了：沒有「待結算」的成績了 */
        /* 進場關卡優惠送的成績不算（V1.57.2.0，見 reaction_core.js 的 Reaction.beginRun）：這一局一關都沒真的通過，
           不說大數字與「新紀錄」、不送世界排行榜，只說明這次從第幾關開始、沒有通過新的關卡。 */
        var cid = Reaction.current && Reaction.current.id, E0 = Reaction.entryRun;
        if (cid && o.score != null && Reaction.creditOnly(cid, o.score)) {
            var o2 = {};
            for (var k2 in o) if (Object.prototype.hasOwnProperty.call(o, k2)) o2[k2] = o[k2];
            o2.score = null; o2.num = null; o2.label = ''; o2.isNew = false;
            o2.lines = [Reaction.voidRun === cid || !E0 ? '你的紀錄剛被管理者重設，這一局不計入最佳紀錄。' : '這次從第 ' + E0.from + ' 關開始，還沒有通過新的關卡，不計入最佳紀錄。'].concat(o.lines || []);
            o = o2;
        }
        /* 開發者測試模式（js/devmode.js）：分數照樣顯示，但不說「新紀錄」，並註明這一局不記錄 */
        if (global.DevMode && global.DevMode.on()) {
            var o4 = {};
            for (var k4 in o) if (Object.prototype.hasOwnProperty.call(o, k4)) o4[k4] = o[k4];
            o4.isNew = false;
            o4.lines = ['測試模式：這一局不記錄任何成績。'].concat(o.lines || []);
            o = o4;
        }
        /* 「再玩一次」「從前面繼續」是新的一局：優惠要重新登記（再玩一次＝從第 1 關，沒有優惠；從前面繼續＝從那一關開始，跳過的關卡仍算已過） */
        if (cid && (o.onAgain || o.resume)) {
            var o3 = {};
            for (var k3 in o) if (Object.prototype.hasOwnProperty.call(o, k3)) o3[k3] = o[k3];
            var againFn = o.onAgain, resumeObj = o.resume;           /* 先存下原本的（下面 o 會換成新的物件，不先存的話包起來的函式會呼叫到自己） */
            if (againFn) o3.onAgain = function () { kit.lionClear(root); Reaction.entryRun = null; return againFn.apply(this, arguments); };
            if (resumeObj && resumeObj.run) {
                var add0 = E0 && E0.id === cid ? E0.add : 1;
                o3.resume = { level: resumeObj.level, run: function () { kit.lionClear(root); Reaction.beginRun(cid, resumeObj.level, add0); return resumeObj.run.apply(this, arguments); } };
            }
            o = o3;
        }
        var kids = [];
        if (o.num != null) kids.push(h('div', { 'class': 'rx-result__num', text: o.num }));
        /* V1.57.4：評價後面統一加上「學歷階段」（小學、中學、高中、大學、碩士、博士，js/grade.js）：這一局的成績在這款遊戲算哪一階段。
           沒有成績（進場優惠送的關卡、o.score 被拿掉）或不認識的成績規格就不顯示。 */
        var gs = o.score != null && global.Grade && Reaction.current ? global.Grade.stage(Reaction.current.score, o.score) : -1;
        if (o.label || gs >= 0) {
            var labKids = o.label ? [o.label] : [];
            if (gs >= 0) labKids.push(h('span', { 'class': 'rx-result__stage', text: global.Grade.nameOf(gs), attrs: { 'data-stage': String(gs) } }));
            kids.push(h('div', { 'class': 'rx-result__label' }, labKids));
        }
        (o.lines || []).forEach(function (t) { kids.push(h('div', { 'class': 'hint rx-result__line', text: t })); });
        if (o.isNew) kids.push(h('div', { 'class': 'hint hint--ok', text: '新紀錄！' }));
        if (o.note) kids.push(h('div', { 'class': 'hint rx-result__note', text: o.note }));
        (o.extra || []).forEach(function (n) { if (n) kids.push(n); });
        var btns = [];
        /* 闖關式遊戲失敗：預設從「失敗關卡的前 5 關」繼續，也可以從第 1 關重來；進度只存在這一頁的記憶體，回主選單再進來就是第 1 關 */
        if (o.resume && o.resume.level > 1 && o.onAgain) {
            /* 闖關式遊戲失敗：預設從「失敗關卡的前 RESUME_BACK 關」繼續，也可以從第 1 關重來。
               進度只存在這一頁的記憶體（closure）裡，回主選單再進來一律是第 1 關。 */
            btns.push({ text: '從第 ' + o.resume.level + ' 關繼續', kind: 'primary', onClick: function () { o.resume.run(); } });
            btns.push({ text: '從第 1 關重來', kind: 'line', onClick: function () { o.onAgain(); } });
        } else if (o.onAgain) {
            btns.push({ text: o.againText || '再挑戰一次', kind: 'primary', onClick: function () { o.onAgain(); } });
        }
        /* 最底下一排：「我有話要說」「五星評價」左右並排（.dlg__minor，每顆各占一半寬）；
           五星評價今天已經評過這款就是 null、不顯示（這時「我有話要說」獨佔整排），評完會自己消失。
           意見彈窗疊在結算彈窗上面（不關結算彈窗）。 */
        var foot = [];
        if (o.feedback !== false) {
            var minorKids = [h('button', {
                'class': 'btn btn--line btn--sm dlg__feedback', type: 'button', html: UI.icon('chat') + '<span>我有話要說</span>',
                on: { click: function () { if (global.Sfx) { Sfx.unlock(); Sfx.play('click'); } if (global.Dlg && Dlg.feedback) Dlg.feedback(Reaction.current); } }  /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
            })];
            if (global.Rating && Reaction.current) { var rb = global.Rating.button(Reaction.current); if (rb) minorKids.push(rb); }
            foot.push(h('div', { 'class': 'dlg__minor' }, minorKids));
        }
        /* data-sfx 屬性讓 js/reaction.js 自動播過關／失敗的短旋律與結算背景音樂 */
        var attrs = { 'data-sfx': o.sfx || 'neutral' };
        if (o.bgm === false) attrs['data-bgm'] = '0';
        var ctl = Dlg.open({
            host: root, attrs: attrs, children: kids, buttons: btns, foot: foot,
            cls: 'dlg--result' + (o.dock ? ' dlg--dock dlg--dock-' + o.dock : '')
        });
        if (!o.dock) fitResult(ctl);
        /* V1.34.0 記住這一局停在第幾關（只增不減），下次進場從「最佳關卡的前一關」開始（見檔尾的 kit.entryLevel）。
           o.level：遊戲明確告知的關卡（kit.run 一律會給，全破給最後一關）；
           沒給的話，用 o.resume 反推——o.resume.level 是「max(失敗關卡, 最佳關卡) − 1」（大於 1 才有意義，所以 ＋1 就是失敗那一關或更高的最佳關卡）。 */
        var lvReached = o.level != null ? o.level : (o.resume && o.resume.level > 1 ? o.resume.level + kit.ENTRY_BACK : 0);
        if (lvReached > 1 && Reaction.current) kit.noteLevel(Reaction.current.id, lvReached);
        /* 世界排行榜：一定要等結算卡片「已經在畫面上」才送——排行榜靠畫面上有沒有結算卡片
           （Reaction.resultShowing）判斷玩家是不是還在看結果，太早送的話，進榜的恭喜就只剩小提示。 */
        if (o.score != null && global.Leaderboard && Reaction.current) global.Leaderboard.submit(Reaction.current, o.score);
        return ctl.el;
    }

    /* ═══ 玩到一半按「返回」：把已經完成的關卡結算（V1.57.0，玩家意見）═══
       為什麼：有些遊戲不限時（或限時很長），玩家臨時有事、按「返回」離開，剛剛的最高紀錄就沒送上世界排行榜，玩家覺得不公平。
       做法：js/reaction.js 的返回鈕會先呼叫 Reaction.onLeave（kit.run 的遊戲）、再呼叫 kit.settleOnLeave（這裡）。
         · 沒有刷新個人最佳 → 沒什麼要記，直接離開；
         · 刷新了、但手上的榜單看起來進不了前 30 名 → 個人最佳照樣記下，直接離開（不打斷玩家）；
         · 刷新了、而且有機會進前 30 名（或手上沒有榜單、不知道）→ 先跳出結算卡片並送排行榜（進榜的恭喜彈窗會照常跳出、新玩家會被請去建立暱稱），
           玩家再按一次「返回」（或卡片上的「離開遊戲」）才真的離開。
       kit.leaveVerdict(id, score, better)：回傳 'none'（沒刷新個人最佳）／'silent'（刷新了但進不了榜）／'card'（有機會進榜或不確定）。 */
    kit.leaveVerdict = function (id, score, better) {
        if (typeof score !== 'number' || !isFinite(score)) return 'none';
        if (global.DevMode && global.DevMode.on()) return 'none';        /* 測試模式：什麼都不記，按「返回」直接離開 */
        if (Reaction.creditOnly(id, score)) return 'none';      /* 這一局一關都沒真的通過，成績只是進場優惠送的關卡：不算刷新 */
        var b = Reaction.getBest(id);
        if (b != null && !(better === 'min' ? score < b : score > b)) return 'none';
        var L = global.Leaderboard, g = Reaction.current;
        var q = L && L.wouldQualify && g ? L.wouldQualify(g, score) : false;
        return q === false ? 'silent' : 'card';
    };
    /* 離開遊戲頁（回到選遊戲列表） */
    function leavePage() { if (global.Sfx && Sfx.stopBgm) Sfx.stopBgm(); global.location.href = 'index.html?games=1'; }
    /* 按「返回」時呼叫。回傳 true＝跳出了結算卡片（返回鈕這次不要離開）；false＝直接離開。
       game：Reaction.current（要有 id 與 score 設定）；root：遊戲畫面（結算卡片疊在上面）。 */
    kit.settleOnLeave = function (root, game) {
        if (!game || !game.id) return false;
        var L = global.Leaderboard, pend = Reaction.pendingBest, mine = pend && pend.id === game.id;
        var minBetter = !!(game.score && game.score.better === 'min');
        var fn = Reaction.leaveScore; Reaction.leaveScore = null;
        if (!mine && typeof fn === 'function') {              /* 結算前不會先 setBest 的遊戲：問它「目前的成績」 */
            var s = fn(), v = kit.leaveVerdict(game.id, s, minBetter ? 'min' : 'max');
            if (v === 'none') return false;
            Reaction.setBest(game.id, s, function (a, b) { return minBetter ? a < b : a > b; });
            if (v === 'silent') { Reaction.pendingBest = null; return false; }
            pend = Reaction.pendingBest; mine = pend && pend.id === game.id;
        }
        if (!mine) return false;
        Reaction.pendingBest = null;
        var q = L && L.wouldQualify ? L.wouldQualify(game, pend.val) : false;
        if (q === false) return false;                          /* 個人最佳已經記下了；進不了榜就不打斷玩家 */
        var num = L && L.fmt && game.score ? L.fmt(game.score, pend.val) : String(pend.val);
        Reaction.leaveCard = kit.result(root, {
            score: pend.val, num: num, label: '你目前的成績已經記下來了',
            lines: ['有進榜的話，名次也一併登記了'], sfx: 'win', bgm: false, feedback: false,
            againText: '離開遊戲', onAgain: leavePage
        });
        return true;
    };

    /* 按住／放開：down 在 pointerdown 呼叫，up 在放開時呼叫一次；分頁切到背景、視窗失焦一律視為放開 */
    /* ═══ 按住／放開 ═══
       down(e) 在 pointerdown 呼叫，up(e, reason) 在放開時呼叫一次（reason：
       'up'／'cancel'／'hidden'／'api'）。分頁切到背景、視窗失焦一律視為放開。 */
    kit.hold = function (el, o) {
        var holding = false;
        function up(e, reason) {
            if (!holding) return;
            holding = false;
            if (o.up) o.up(e, reason);
        }
        /* pointerdown：開始按住；setPointerCapture 讓手指移出元素外仍能收到放開事件 */
        el.addEventListener('pointerdown', function (e) {  /* 指標事件（pointer）：手指與滑鼠通用，分成按下、移動、放開三種 */
            if (holding || (o.enabled && !o.enabled())) return;
            e.preventDefault();                         /* preventDefault：取消瀏覽器的預設動作（例如拖曳時的捲動、文字選取） */
            holding = true;
            try { el.setPointerCapture(e.pointerId); } catch (err) { }  /* setPointerCapture：手指移出元素範圍後，仍然持續收到這個元素的移動事件（拖曳才不會中斷） */
            o.down(e);
        });
        el.addEventListener('pointerup', function (e) { up(e, 'up'); });
        el.addEventListener('pointercancel', function (e) { up(e, 'cancel'); });
        function onHidden() { if (document.hidden) up(null, 'hidden'); }
        function onBlur() { up(null, 'hidden'); }
        document.addEventListener('visibilitychange', onHidden);
        global.addEventListener('blur', onBlur);
        return {
            isHolding: function () { return holding; },
            release: function () { up(null, 'api'); },
            destroy: function () {
                document.removeEventListener('visibilitychange', onHidden);
                global.removeEventListener('blur', onBlur);
            }
        };
    };

    /* kit.meta：把「第 N 關」「最佳 …」這類字串用「・」接起來，空字串會被略過 */
    /* 回傳遊戲 id 專屬的 meta 文字小工具：把「第 N 關・最佳 …」這類字串接起來 */
    kit.meta = function (parts) { return parts.filter(function (p) { return p; }).join('・'); };  /* filter：留下符合條件的元素，回傳新陣列 */

    /* 後來新增的小工具 */
    /* ─── 1.16.0 新增的小工具 ─── */
    /* kit.localPt：事件座標換成「某個元素左上角」為原點的邏輯 px（舞台縮放後也準） */
    /* 事件座標換成「某個元素左上角」為原點的邏輯 px（舞台縮放後也準） */
    kit.localPt = function (e, el) {
        var r = el.getBoundingClientRect();             /* getBoundingClientRect：取得元素在螢幕上的位置與大小（算點擊位置、版面用） */
        var a = Stage.toLogical(e.clientX, e.clientY), o = Stage.toLogical(r.left, r.top);
        return { x: a.x - o.x, y: a.y - o.y };
    };
    /* 線性插值：t 從 0 到 1，結果從 a 走到 b */
    kit.lerp = function (a, b, t) { return a + (b - a) * t; };

    /* ═══════════════════════════════════════════════════════════════════
       畫面最上方的「資訊區」（V1.58.0 統一改版）：kit.top／kit.timebar／kit.stepbar／kit.countdown
       ───────────────────────────────────────────────────────────────────
       為什麼：以前每款遊戲各自排「第 N 關」「時間條」「說明文字」，間距、字級、時間條位置（有的在下面）都不一樣，
       而且時間條是「由滿變空」。現在全部遊戲共用同一套：
         · 由上到下：「第 N 關」那一列 → 時間倒數橫條 →（有步數限制的遊戲才有）步數倒數橫條 → 說明文字；
         · 尺寸、距離、顏色全是 css/theme.css 的變數（--rx-top-gap、--rx-timebar-h、--c-timebar-calm…），樣式在 css/reaction_common.css；
         · 時間倒數橫條：底色是紅色，一開始整條都是藍色（100%），藍色的左邊不動、右邊慢慢縮短、露出紅色底色；
           剩下最後 20% 紅色底色改成紅白閃爍，最後 10% 快速閃爍，時間到（0%）整條紅色底色（不閃、不是白色）；
         · 步數倒數橫條：每一步一格，橘白相間，一開始滿格，從右邊開始減少，最後一格（最左邊）是橘色。
       ═══════════════════════════════════════════════════════════════════ */

    /* 時間倒數橫條的兩個門檻（已經過的時間比例）：過了 FLASH_AT 紅色底色開始紅白閃爍，過了 FAST_AT 閃得更快 */
    kit.TIMEBAR = { FLASH_AT: 0.8, FAST_AT: 0.9 };

    /* kit.timebarState(elapsed)：已經過的時間比例（0～1）→ 時間條該長什麼樣子（純函式，不碰畫面，測試直接測它）。
       回傳 { width: 藍色填滿的比例（＝還剩下的時間比例，1＝剛開始、0＝時間到）, flash: 0＝不閃、1＝慢閃、2＝快閃 }。
       flash 只有「最後 20%～0%（不含 0%）」才不是 0：時間用完（elapsed＝1）整條就是紅色底色，不閃了。 */
    kit.timebarState = function (elapsed) {
        var e = kit.clamp(+elapsed || 0, 0, 1), T = kit.TIMEBAR;  /* kit.clamp(值, 最小, 最大)：把數值限制在範圍內（太小就取最小、太大就取最大） */
        return { width: 1 - e, flash: e >= 1 ? 0 : e >= T.FAST_AT ? 2 : e >= T.FLASH_AT ? 1 : 0 };
    };

    /* kit.timebar(parent)：時間倒數橫條。回傳 { el, set(剩餘比例), clear(), hold() }（樣式 .ld-time，見 css/reaction_common.css）：
         整條的底色是紅色；藍色填滿部分左邊不動、右邊慢慢縮短（露出紅色底色）；
         set(f)：f＝「剩餘時間的比例」（1＝剛開始、0＝時間到），橫條依 kit.timebarState 縮短、閃爍；
         clear()：回到「還沒開始倒數」的樣子（整條藍色）——換關、過關時用；注意 set(0) 是「時間用完」＝整條紅色，不是清空；
         hold()：停止閃爍但保持目前的長度（倒數被中途停掉時用）。
       parent 有給就直接放進去。 */
    kit.timebar = function (parent) {
        var fill = h('div', { 'class': 'ld-time__fill' });
        var bar = h('div', { 'class': 'ld-time rx-timebar' }, [fill]);
        if (parent) parent.appendChild(bar);
        var lastW = '', lastF = -1;
        function paint(elapsed) {
            var s = kit.timebarState(elapsed);
            var w = 'scaleX(' + s.width.toFixed(3) + ')';      /* 用「橫向縮放」表示長度：改寬度（width）會讓瀏覽器每次重新排版整個畫面，縮放只要重新合成，省電很多（V1.63.0.0） */
            if (w !== lastW) { lastW = w; fill.style.transform = w; }
            if (s.flash !== lastF) {                            /* 閃爍狀態有變才動 class（避免每一幀都重設，動畫會被打斷） */
                lastF = s.flash;
                bar.classList.toggle('ld-time--flash', s.flash === 1);   /* classList.toggle(名稱, true／false)：加上或拿掉 CSS class，元素的外觀就跟著變 */
                bar.classList.toggle('ld-time--fast', s.flash === 2);
            }
        }
        return {
            el: bar,
            set: function (f) { if (typeof f === 'number' && isFinite(f)) paint(1 - kit.clamp(f, 0, 1)); },
            clear: function () { paint(0); },
            hold: function () { lastF = -1; bar.classList.remove('ld-time--flash'); bar.classList.remove('ld-time--fast'); }  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
        };
    };

    /* kit.stepbar(parent)：步數倒數橫條（有步數限制的遊戲，放在時間倒數橫條下面）。回傳 { el, set(剩餘步數, 總步數), clear() }：
         set(left, total)：總共 total 格（每一步一格，橘、白相間，第 1 格＝最左邊＝橘色）；剩下 left 步就留左邊 left 格，
                          其餘（右邊）的格子變透明——所以從右邊開始減少、最後一格在最左邊（橘色）。total 沒給就沿用上一次的格數；
         clear()：整條藏起來（還沒設定步數、或換關的時候）。 */
    kit.stepbar = function (parent) {
        var bar = h('div', { 'class': 'rx-stepbar' });
        bar.style.visibility = 'hidden';                /* 還沒 set 之前先藏起來（但仍佔著位置，整個畫面的版面不會在 set 時跳動） */
        if (parent) parent.appendChild(bar);
        var segs = [], total = 0;
        function build(n) {
            bar.innerHTML = ''; segs = []; total = n;   /* innerHTML = ''：把元素裡面的東西全部清掉 */
            for (var i = 0; i < n; i++) { var seg = h('div', { 'class': 'rx-stepbar__seg' }); bar.appendChild(seg); segs.push(seg); }
        }
        return {
            el: bar,
            set: function (left, tot) {
                var n = Math.max(0, Math.round(tot == null ? total : tot));
                if (n !== total) build(n);
                var keep = kit.clamp(Math.round(left), 0, n);
                for (var i = 0; i < n; i++) segs[i].classList.toggle('rx-stepbar__seg--gone', i >= keep);
                bar.style.visibility = n > 0 ? '' : 'hidden';
                bar.setAttribute('aria-label', '剩餘 ' + keep + ' 步');  /* setAttribute：設定元素的 HTML 屬性（例如 aria-label、data-xxx） */
            },
            clear: function () { bar.style.visibility = 'hidden'; }
        };
    };

    /* kit.top(parent, o)：建立畫面最上方的資訊區（.rx-top）放進 parent，由上到下：
         「第 N 關」那一列（左 lv、右 info）→ 時間倒數橫條 →（o.steps 才有）步數倒數橫條 →（o.tip 才有）說明文字。
       o.head：false＝不要「第 N 關」那一列（預設有）；o.time：false＝不要時間橫條（預設有）；
       o.steps：true＝多一條步數橫條；o.tip：true 或一段字＝多一行說明文字（字串就是一開始的字）；
       o.tipLines：說明文字最多會有幾行（預設 1）——說明文字那一列的最小高度就是這麼多行，文字換內容時下面的遊戲區才不會跳動。
       回傳 { el, lv, info, setHead(字)／setInfo(字), time（kit.timebar 物件）, steps（kit.stepbar 物件，沒有就是 null）, tip（說明文字元素，沒有就是 null）, setTip(字) }。
       整個資訊區的間距、字級、顏色都在 css/theme.css 的 --rx-* 變數，所有遊戲一樣。 */
    kit.top = function (parent, o) {
        o = o || {};
        var el = h('div', { 'class': 'rx-top' });
        var T = { el: el, lv: null, info: null, time: null, steps: null, tip: null };
        if (o.head !== false) {
            T.lv = h('div', { 'class': 'rx-head__lv' });
            T.info = h('div', { 'class': 'rx-head__info' });
            el.appendChild(h('div', { 'class': 'rx-head' }, [T.lv, T.info]));
        }
        if (o.time !== false) T.time = kit.timebar(el);
        if (o.steps) T.steps = kit.stepbar(el);
        if (o.tip) {
            T.tip = h('div', { 'class': 'rx-tip', text: typeof o.tip === 'string' ? o.tip : '' });
            T.tip.style.minHeight = 'calc(' + (o.tipLines || 1) + ' * var(--rx-tip-lh) * 1em)';   /* 最小高度＝行數 × 行高（em 是這個元素自己的字級），文字是空的、或只有一行時，這一列的高度也不變 */
            el.appendChild(T.tip);
        }
        T.setHead = function (t) { if (T.lv) T.lv.textContent = t || ''; };  /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
        T.setInfo = function (t) { var s = t || ''; if (T.info && (T.info.textContent !== s || T.info.firstElementChild)) T.info.textContent = s; };  /* 字沒變就不重寫：重寫一樣的字也會讓瀏覽器重新排版（耗電） */
        T.setTip = function (t) { if (T.tip) T.tip.textContent = t || ''; };
        if (parent) parent.appendChild(el);
        /* 這款遊戲有主題外觀（G.skin）的話，在這裡把背景與特效層掛上去（js/skin.js；V1.73） */
        if (parent && global.Skin) global.Skin.attach(parent);
        return T;
    };

    /* kit.barEvery(總毫秒)：時間橫條多久重畫一次（毫秒）。橫條很長、時間以秒計，一秒畫 10～30 次肉眼看不出差別；
       以前跟著螢幕每秒畫 60 次，是整個遊戲最耗電的地方（玩家意見 V1.63.0.0：玩 110 分鐘用掉 50% 電力）。
       時間越短橫條走得越快，所以短的倒數畫得密一點。 */
    kit.barEvery = function (ms) { return ms <= 8000 ? 33 : ms <= 20000 ? 50 : 100; };

    /* kit.every(my, ms, fn)：每 ms 毫秒呼叫一次 fn()（fn 回傳 false 就停；這一局作廢時自己停掉）。回傳 { stop() }。
       只是更新文字（碼表、剩幾秒）時用它——不要用 my.loop（每個畫面一次，耗電）。 */
    kit.every = function (my, ms, fn) {
        var iv = global.setInterval(function () {       /* setInterval：每隔固定時間重複執行 */
            if (my.dead || fn() === false) global.clearInterval(iv);
        }, ms);
        return { stop: function () { global.clearInterval(iv); } };
    };

    /* kit.barRun(my, bar, ms, keep)：只負責「讓時間橫條跟著時間跑」（時間到要做什麼，由呼叫的人另外用 my.after 排）。
       給不用 kit.countdown、自己管超時的遊戲用。一樣每 kit.barEvery(ms) 毫秒重畫一次，不要自己用 my.loop 每個畫面重畫（耗電）。
       keep（選填）：每次重畫前先問一次，回傳 false 就停止。回傳 { stop() }。 */
    kit.barRun = function (my, bar, ms, keep) {
        var t0 = performance.now();                     /* performance.now()：高精度的時間（毫秒），計時用 */
        bar.set(1);
        return kit.every(my, kit.barEvery(ms), function () {
            if (keep && !keep()) return false;          /* 不需要再跑了：停掉 */
            bar.set(1 - (performance.now() - t0) / ms);
        });
    };

    /* kit.countdown(my, bar, ms, onTimeout, onTick, smooth)：開始一段倒數——時間條（bar，kit.timebar 的回傳物件）跑起來，ms 毫秒後呼叫 onTimeout（時間條停在整條紅色）。
       my：kit.round()（這一局作廢時計時器一起清掉）。時間條每 kit.barEvery(ms) 毫秒重畫一次；時間到由另一個 setTimeout 負責（分頁在背景也不會卡死）。
       onTick（選填）：倒數期間每次重畫時間條時呼叫一次 onTick(剩幾毫秒)（一秒約 10～30 次，更新「剩 N 秒」這類文字很夠了）。
       smooth（選填）：true＝改成每個畫面更新都重畫、都呼叫 onTick（只給需要順暢動畫的遊戲，例如轉動遮片；比較耗電，沒必要就不要給）。
       回傳 { total, left()（剩幾毫秒）, cut(d)（扣掉 d 毫秒的剩餘時間，例如選錯罰時）, pause()（暫停倒數，例如玩家打開操作說明時）, resume()（接著倒數，暫停的時間不算）,
       stop()（停掉倒數，不會再呼叫 onTimeout；時間條停在原地不再閃） }。
       kit.run 的 api.timer 就是用它；自己寫 round 的遊戲直接呼叫它。同一個時間條同一時間只開一個倒數。 */
    kit.timeScale = 1;                                  /* 測試用：把所有倒數的時間乘上這個倍率（例如 0.01＝縮短成百分之一，不用真的等好幾分鐘就能驗證「時間到」）；正式遊戲永遠是 1 */
    kit.countdown = function (my, bar, ms, onTimeout, onTick, smooth) {
        ms = ms * (kit.timeScale > 0 ? kit.timeScale : 1);
        var t0 = performance.now(), tm = null, loop = null, over = false;  /* performance.now()：高精度的時間（毫秒），計時用 */
        var pausedAt = null;                            /* 暫停中的話＝按下暫停的時間點；沒暫停是 null */
        function elapsed() { return (pausedAt == null ? performance.now() : pausedAt) - t0; }   /* 已經用掉幾毫秒（暫停中就停在暫停那一刻） */
        bar.set(1);
        function arm(wait) {
            tm = my.after(wait, function () {
                tm = null;
                if (loop) { loop.stop(); loop = null; }
                if (over) return;
                over = true; bar.set(0);                /* 時間用完：整條紅色 */
                onTimeout();
            });
        }
        function tick() {
            bar.set(1 - elapsed() / ms);
            if (onTick) onTick(Math.max(0, ms - elapsed()));
        }
        function run() {
            if (smooth) loop = my.loop(tick);           /* 需要每個畫面都更新的遊戲（my.loop：約每秒 60 次） */
            else loop = kit.every(my, kit.barEvery(ms), tick);     /* 一般情況：用計時器慢慢更新就好（省電） */
        }
        arm(ms);
        run();
        if (onTick) onTick(ms);
        return {
            total: ms,
            left: function () { return Math.max(0, ms - elapsed()); },
            cut: function (d) {
                if (over) return;
                if (pausedAt != null) { ms -= d; bar.set(1 - elapsed() / ms); return; }     /* 暫停中：只改總時間，恢復倒數時照新的時間排 */
                if (tm == null) return;
                my.cancel(tm); ms -= d; arm(Math.max(0, ms - elapsed()));
            },
            pause: function () {
                if (over || pausedAt != null || tm == null) return;
                pausedAt = performance.now();
                my.cancel(tm); tm = null;
                if (loop) { loop.stop(); loop = null; }
                bar.hold();                              /* 時間條停在原地、不閃 */
            },
            resume: function () {
                if (over || pausedAt == null) return;
                t0 += performance.now() - pausedAt;      /* 暫停掉的這一段不算 */
                pausedAt = null;
                arm(Math.max(0, ms - elapsed()));
                run();
            },
            stop: function () {
                over = true;
                if (tm != null) { my.cancel(tm); tm = null; }
                if (loop) { loop.stop(); loop = null; }
                bar.hold();
            }
        };
    };

    /* ═══ 優待關卡：一律從「最佳關卡的前一關」開始（V1.65，玩家意見）═══
       以前進場是「最佳關卡 − 4」、失敗後是「失敗關卡 − 5」，兩個數字不一樣、也會越玩越退。現在統一：
         · 進場（kit.entryLevel）：最佳關卡到過第 10 關 → 從第 9 關開始；到過第 3 關 → 從第 2 關開始（到過第 2 關以下沒有優待，從第 1 關開始）；
         · 失敗之後「從第 N 關繼續」（kit.resumeFrom）：N ＝「失敗關卡」與「最佳關卡」比較大的那個 − 1，所以優待從第 9 關開始，
           在第 9 關失敗也不會被罰退到第 8 關，照樣從第 9 關繼續；闖到更高的新關卡再失敗，就從「新最佳的前一關」繼續。
         · 想從更前面的關卡練習：主選單的遊戲格子長按兩秒，會跳出「選擇關卡」（js/menu.js），可以挑 1 ～ 優待關卡之間的任一關。
       改成別的差距只要改 ENTRY_BACK（js/menu.js 的長按選關卡也有同一個數字，t_entrylevel.js 會檢查兩邊一樣）。 */
    kit.ENTRY_BACK = 1;
    kit.RESUME_BACK = kit.ENTRY_BACK;
    kit.resumeFrom = function (failLevel) {
        var id = Reaction.current && Reaction.current.id;
        var lv = Math.max(failLevel, id ? kit.levelBest(id) : 0);
        return Math.max(1, lv - kit.ENTRY_BACK);
    };

    /* ═══ 「提示」按鈕只出現在前幾關（V1.47.0，使用者要求）═══
       有「提示」功能的遊戲（疊箱子、形色不相鄰、魔方陣、數獨系列…）只在前 HINT_LEVELS 關畫出「提示」按鈕，
       第 HINT_LEVELS + 1 關起連按鈕都不放（玩家要自己推理）。想改成別的關數，只要改這個數字（全部遊戲一起變）。
       用法：遊戲建按鈕的地方寫  if (HINTS > 0 && kit.hintsAllowed(level)) tools.appendChild(btnHint);
       （從「最佳關卡的前一關」進場時也一樣照關卡判斷：進場關卡 > HINT_LEVELS 就沒有提示按鈕。） */
    kit.HINT_LEVELS = 4;
    kit.hintsAllowed = function (level) { return level <= kit.HINT_LEVELS; };

    /* ═══ 記住每一款闖關遊戲「個人最佳到過第幾關」，下次進來直接從「最佳關卡的前一關」開始（V1.34.0；V1.65 起差距改成 1）═══
       為什麼：資深玩家每次都從第 1 關慢慢打上來很浪費時間。
       例：最佳到過第 30 關，下次進這款遊戲就從第 29 關開始（V1.34 時是 −4＝第 26 關，玩家覺得退太多，V1.65 改成前一關）。
       （V1.65：進場與失敗後繼續，現在都是「最佳關卡 − ENTRY_BACK（1）」，見上面「優待關卡」那一段。）
       存在哪：瀏覽器的 localStorage（key：fm.reaction.lvbest.<遊戲 id>），只存「最大值」，只增不減；
       跟 Reaction.setBest 的「最佳成績」是兩份獨立的資料——成績有的遊戲是累計分數、不是關卡數。
       誰負責寫：kit.result（結算彈窗）一律會呼叫 kit.noteLevel，所以每款遊戲不用自己處理；
       誰負責讀：闖關遊戲開場時呼叫 kit.entryLevel(遊戲 id)，拿到「該從第幾關開始」。 */
    kit.lvKey = function (id) { return 'fm.reaction.lvbest.' + id; };
    /* 讀這款遊戲「到過的最高關卡」；沒玩過回傳 0 */
    kit.levelBest = function (id) {
        var v = UI.store.get(kit.lvKey(id), 0);         /* UI.store.get／set：讀寫 localStorage（關掉瀏覽器也會記住的資料） */
        return typeof v === 'number' && isFinite(v) && v > 0 ? Math.floor(v) : 0;
    };
    /* 這一局結束時停在第 level 關：比舊紀錄高才更新（所以從第 26 關開始、只玩到第 28 關，紀錄不會被改小） */
    kit.noteLevel = function (id, level) {
        if (!id || !(level > 1)) return false;
        if (Reaction.voidRun === id) return false;          /* 這一局作廢了（見 reaction_core.js 的 Reaction.voidRun）：到過的關卡不記 */
        if (global.DevMode && global.DevMode.on()) return false;     /* 開發者測試模式：到過的關卡不記 */
        if (level <= kit.levelBest(id)) return false;
        UI.store.set(kit.lvKey(id), Math.floor(level));
        if (global.Identity && global.Identity.noteBest) global.Identity.noteBest(id);       /* V1.35.0：已登入的話，稍後把新的最佳關卡同步到帳號 */
        return true;
    };
    /* kit.entryLevel(id, legacyAdd)：這次進場該從第幾關開始（最少第 1 關）。
       同時用「最佳成績」估一個到過的關卡，兩個取比較高的：舊玩家（這個功能上線前就玩過）沒有 lvbest 紀錄；
       玩到一半按「返回」離開時，只有最佳成績被記下、到過的關卡沒有更新（玩家意見 V1.63.0.0：最佳第 8 關，重玩卻從第 1 關開始）。
       legacyAdd 是「最佳成績 ＋ 幾 ＝ 到過的關卡」（成績是過了幾關，所以預設 ＋1；
       成績本身就是撐到第幾關的遊戲傳 0）。估出來比較高就存起來。
       ⚠ 只有「成績＝過關數」的闖關遊戲才該呼叫它；累計分數、單回合的遊戲不要用。 */
    kit.entryLevel = function (id, legacyAdd) {
        var lv = kit.levelBest(id);
        var b = Reaction.getBest(id);                   /* Reaction.getBest／setBest：讀／寫這款遊戲的個人最佳紀錄（存在手機的 localStorage） */
        if (typeof b === 'number' && isFinite(b) && b > 0) {
            var byBest = Math.floor(b) + (legacyAdd == null ? 1 : legacyAdd);
            if (byBest > lv) { lv = byBest; kit.noteLevel(id, lv); }
        }
        var from = Math.max(1, lv - kit.ENTRY_BACK);
        /* 玩家在主選單長按遊戲格子挑了「從第 N 關開始」（網址 ?level=N，js/reaction.js 記在 Reaction.startAt）：只用一次，而且最多到優待關卡 */
        var pick = Reaction.startAt;
        if (pick && pick.id === id) {
            Reaction.startAt = null;
            var want = Math.floor(pick.level);
            if (want >= 1 && want < from) from = want;
            /* 超過平常能選的關卡：只有開發者帳號（選擇關卡的紅色號碼）與本機測試連結可以，而且這一頁從此不記錄任何成績 */
            else if (want > from && global.DevMode && global.DevMode.anyLevel()) { from = want; global.DevMode.latch(); }
        }
        Reaction.beginRun(id, from, legacyAdd);              /* 登記這一局從第幾關開始：優惠送的關卡不算成績（見 reaction_core.js） */
        return from;
    };
    /* kit.devStart(id)：給「連續答對幾題」、平常一定從第 1 題開始的遊戲（一路減七、找錢、打了幾折、錯覺大師）用。
       回傳「開局時算已經答對幾題」：平常是 0；開發者（或本機測試連結）挑了第 N 關時是 N − 1，而且這一頁從此不記錄任何成績。只用一次。 */
    kit.devStart = function (id) {
        var pick = Reaction.startAt;
        if (!pick || pick.id !== id) return 0;
        Reaction.startAt = null;
        var want = Math.floor(pick.level);
        if (!(want > 1) || !(global.DevMode && global.DevMode.anyLevel())) return 0;
        global.DevMode.latch();
        if (global.Dlg && Dlg.toast) Dlg.toast('測試模式：從第 ' + want + ' 題開始，不記錄成績');
        return want - 1;
    };
    /* kit.enter(id, startFn, legacyAdd)：舊式闖關遊戲（自己有 round(從第幾關開始) 函式的那些）在 mount 最後一行呼叫它，
       取代原本的 round(1)——算出進場關卡、開局、再跳「這次從第幾關開始」的小提示。回傳進場關卡。 */
    kit.enter = function (id, startFn, legacyAdd) {
        var from = kit.entryLevel(id, legacyAdd);
        startFn(from);
        kit.entryNotice(id, from);
        return from;
    };
    /* kit.entryNotice(id, from)：從第 from 關開場（from > 1）時，在畫面下方跳一個小提示告訴玩家「這次是從哪一關開始」。
       Dlg.toast 是彈窗公版的短暫小提示（見 js/dialog.js）；在 Node 測試環境沒有 Dlg 就什麼都不做。 */
    var ENTRY_NOTICE_MS = 1000;                  /* 停多久就淡出（玩家意見：太久會遮住遊戲畫面） */
    kit.entryNotice = function (id, from) {
        if (!(from > 1) || !global.Dlg || !Dlg.toast) return;
        if (global.DevMode && global.DevMode.on()) { Dlg.toast('測試模式：從第 ' + from + ' 關開始，不記錄成績'); return; }
        /* from 是「已經過了的最佳關卡」。玩家自己從主選單挑了更前面的關卡時，就不說「接續最佳成績」 */
        var picked = from < kit.levelBest(id) - kit.ENTRY_BACK;
        Dlg.toast((picked ? '從第 ' : '接續從最佳成績第 ') + from + ' 關開始', ENTRY_NOTICE_MS);
    };

    /* 匯出 REDUCED，並把 kit 掛到 Reaction 底下 */
    kit.REDUCED = REDUCED;
    Reaction.kit = kit;
})(window);
