/* ═══════════════════════════════════════════════════════════════════
   emoji_png.js — emoji 圖片庫（V1.47 起；「emoji選」「草叢找動物」「這個看過嗎」「菜籃總價」「一半的人」「誰在偷偷動」「幾顆糖」用）
   ───────────────────────────────────────────────────────────────────
   為什麼要有它：emoji 是「字型」畫出來的，每個平台長得不一樣——iPhone 的 emoji 比較寫實、失去卡通圖示的風格，
   而且在 canvas 裡畫出來的大小跟電腦差很多（草叢找動物在 iPhone 上，動物只剩一半大，幾乎看不見）。
   所以事先把圖案存成透明背景的 PNG 圖集（每個 emoji 一格），遊戲直接貼圖，每個平台看到的都一樣，背景透明所以可以襯在不同的底色上。
   圖案（V1.73 起）：微軟開放原始碼的 Fluent UI Emoji「平面版」＋黑色外框（MIT 授權，條款在 img/emoji/LICENSE.txt，要跟著圖一起放在網站上）。
   分兩張：emoji.png＝目前遊戲用到的（EP.LIST）；emoji_more.png＝三大類其餘的（EP.MORE），有遊戲用到才下載，平常不會增加玩家的下載量。
   圖集是用 test/reaction/make_emoji_png.mjs 從 test/reaction/emoji_src/ 的 SVG 產生的，不靠電腦的字型，在哪一台電腦重跑都一樣；
   下面「EMOJI-LIST」「EMOJI-MORE」兩段也是它自動寫的。
   ───────────────────────────────────────────────────────────────────
   用法（都掛在 Reaction.emojiPng 底下）：
     EP.has(ch)                  這個 emoji 有沒有在圖集裡
     EP.load(cb, more)           開始載入圖集（只載一次）；載好（或載失敗）後呼叫 cb(影像｜null)；more 為 true 時連第二張一起載
     EP.ready()                  圖集載好了沒
     EP.el(ch, fontPx, inline)   回傳一個 <span>，用貼圖畫出這個 emoji，大小跟「字級 fontPx 的文字 emoji」差不多（給 DOM 版面用，例如 emoji選的格子）；
                                  inline 為 true 時跟前後的文字排在同一行（題目上的代表圖示），否則是獨佔一整行的方塊；
                                  圖集裡沒有這個 emoji 就改用文字 emoji（跟以前一樣）
     EP.draw(ctx, ch, cx, cy, fontPx)  在 canvas 的 ctx 上，以 (cx, cy) 為中心畫這個 emoji（給 canvas 版面用，例如草叢找動物）；
                                  回傳 true＝畫了貼圖，false＝圖集還沒載好或沒有這個 emoji（呼叫的人可以改用文字）
     EP.svg(parent, ch, cx, cy, fontPx, cls)  在 SVG 裡以 (cx, cy) 為中心放這個 emoji（給 SVG 版面用，例如一半的人）；回傳元素，圖集裡沒有就退回 SVG 文字
     EP.svgMove(el, cx, cy)      把 EP.svg 回傳的元素移到新的中心（例如誰在偷偷動）
     EP.whenReady(root, go, more) 在 root 顯示「載入圖片…」，圖集載好（或載失敗）後清空 root 再呼叫 go（限時遊戲要等圖片好了才開始，才公平）
   ═══════════════════════════════════════════════════════════════════ */
(function (global) {
    'use strict';

    var Reaction = global.Reaction = global.Reaction || {};
    var EP = {};
    EP.FILE = 'img/emoji/emoji.png';                    /* 第一張圖集：目前遊戲用到的（用 FM_VERSION 加上 ?v= 避免瀏覽器用到舊的快取） */
    EP.FILE_MORE = 'img/emoji/emoji_more.png';          /* 第二張圖集：三大類其餘的圖案，用到才下載 */
    var VS16 = String.fromCharCode(0xFE0F);             /* 變體選擇符：有些 emoji 後面會接它（要求用彩色圖案）。比對時一律去掉它，所以 🐿 與 🐿️ 算同一個 */

    /* EMOJI-LIST-BEGIN（自動產生，請勿手改；產生器：node test/reaction/make_emoji_png.mjs --write） */
    EP.CELL = 128;
    EP.COLS = 16;
    EP.FONT = 100;
    EP.LIST = [
        '😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂', '🙂', '🙃', '😉', '😊',
        '😍', '🤩', '😘', '😗', '😚', '😙', '😋', '😛', '😜', '🤪', '😝', '🤑',
        '🤗', '🤭', '🤫', '🤔', '🤐', '🤨', '😐', '😑', '😶', '😏', '😒', '🙄',
        '😬', '🤥', '😌', '😔', '😪', '🤤', '😴', '😷', '🤒', '🤕', '🤢', '🤮',
        '🤧', '🥵', '🥶', '🥴', '😵', '🤯', '🥳', '😎', '🤓', '🐒', '🦧', '🐶',
        '🐕', '🐺', '🦊', '🦝', '🐱', '🐈', '🦁', '🐯', '🐅', '🐆', '🐴', '🐎',
        '🦄', '🦓', '🦌', '🐮', '🐂', '🐃', '🐄', '🐷', '🐖', '🐗', '🐏', '🐑',
        '🐐', '🐪', '🐫', '🦙', '🦒', '🐘', '🐰', '🐇', '🐿', '🦔', '🦇', '🐻',
        '🐨', '🐼', '🦨', '🦘', '🐔', '🐓', '🐣', '🐤', '🥝', '🍅', '🥥', '🥑',
        '🍆', '🥔', '🥕', '🌽', '🌶', '🥒', '🥬', '🥦', '🧄', '🧅', '🍄', '🥜',
        '🌰', '🚗', '🚘', '🚙', '🚚', '🚛', '🚜', '🏎', '🏍', '🛵', '🛺', '🚲',
        '🛴', '⛵', '🛳', '🚢', '✈', '🛩', '🚁', '🚟', '🚠', '🛰', '🚀', '🛸',
        '🙍', '🙎', '🙅', '🙆', '💁', '🙋', '🧏', '🙇', '🤦', '🤷', '👮', '🕵',
        '💂', '👷', '🧕', '🤵', '👰', '🤱', '🦸', '🦹', '🧙', '🧚', '🧛', '🧜',
        '🧝', '🧞', '🧟', '💆', '👩', '😺', '😸', '🐵', '🐸', '🐕‍🦺', '🦏', '🦎',
        '🐍', '🐉', '🦕', '🐠', '🐡', '🦅', '🦢', '🦜', '🦩', '🦉', '🐦', '🐧',
        '🍇', '🍈', '🍉', '🍊', '🍋', '🍌', '🍍', '🥭', '🍎', '🍏', '🍐', '🍑',
        '🍒', '🍓', '🍕', '🍔', '🍟', '🌭', '🍿', '🥐', '🥨', '🧀', '🍖', '🍗',
        '🥩', '🍘', '🍙', '🍜', '🍣', '🍤', '🥣', '🍦', '🍧', '🍩', '🍰', '🍬',
        '🍭', '🍡', '🍮', '🍷', '🍸', '🍹', '🍺', '👨', '🧑', '👧', '👦', '🧒',
        '👶', '👵', '👴', '🧓', '👩‍🦰', '👨‍🦰', '👩‍🦱', '👨‍🦱', '👩‍🦳', '👨‍🦳', '👱‍♀', '👱‍♂',
        '👸', '🤴', '👳‍♀', '👳‍♂', '👲', '🧔', '🤶', '🎅', '✚', '💊', '🎂', '🎁',
        '💳', '✂', '💼', '🍲', '🏀'
    ];
    /* EMOJI-LIST-END */

    /* 第二張圖集（img/emoji/emoji_more.png）：食物飲料、活動、旅遊地點三大類裡，目前的遊戲還沒用到的圖案。
       以後的新遊戲可以直接用：EP.el／EP.draw／EP.svg 會自己判斷在哪一張；用到第二張的遊戲，載入時要寫 EP.load(cb, true)／EP.whenReady(root, go, true) */
    /* EMOJI-MORE-BEGIN（自動產生，請勿手改） */
    EP.MORE = [
        /* 食物、飲料（74 個）*/
        '🏺', '🍼', '🥓', '🥯', '🥖', '🫘', '🫑', '🍱', '🧃', '🫐', '🍾', '🍞',
        '🍄‍🟫', '🧋', '🌯', '🧈', '🥫', '🍫', '🥢', '🍻', '🥂', '🍚', '🍪', '🍳',
        '🦀', '🥤', '🧁', '🍛', '🥟', '🥚', '🧆', '🍥', '🫓', '🫕', '🍴', '🍽',
        '🥠', '🫚', '🥛', '🥗', '🍯', '☕', '🧊', '🍨', '🫙', '🔪', '🍋‍🟩', '🦞',
        '🧉', '🥮', '🍢', '🫒', '🦪', '🥞', '🫛', '🥧', '🫗', '🍠', '🍶', '🧂',
        '🥪', '🥘', '🦐', '🍝', '🥄', '🦑', '🥙', '🌮', '🥡', '🫔', '🍵', '🫖',
        '🥃', '🧇',
        /* 活動、運動、節慶（84 個）*/
        '🥇', '🥈', '🥉', '🎟', '🏈', '🎨', '🏸', '🎈', '⚾', '🎳', '🥊', '🎯',
        '🎏', '♟', '🎄', '♣', '🎊', '🏏', '🔮', '🥌', '♦', '🤿', '🏑', '🧨',
        '🎆', '🎣', '⛳', '🎴', '🥏', '🖼', '🎲', '🥅', '🪬', '♥', '🏒', '⛸',
        '🎃', '🎎', '🃏', '🕹', '🪁', '🪢', '🥍', '🪄', '🀄', '🥋', '🎖', '🪩',
        '🎑', '🧿', '🪆', '🎉', '🎭', '🎍', '🏓', '🪅', '🎱', '🧩', '🧧', '🎗',
        '🎀', '🏉', '🎽', '🪡', '🎿', '🛷', '🎰', '⚽', '🥎', '♠', '🎇', '✨',
        '🏅', '🎋', '🧸', '🎾', '🧵', '🎫', '🏆', '🎮', '🏐', '🎐', '🧶', '🪀',
        /* 交通、地點、天氣、時鐘（195 個）*/
        '🚡', '🛬', '🛫', '⏰', '🚑', '⚓', '🏦', '💈', '🏖', '🛎', '🧱', '🌉',
        '🏗', '🚅', '🚌', '🚏', '🏕', '🛶', '🎠', '🏰', '⛪', '🎪', '🏙', '🌆',
        '🏛', '🌂', '☁', '🌩', '⛈', '🌧', '🌨', '☄', '🧭', '🚧', '🏪', '🌙',
        '🌀', '🏬', '🏚', '🏜', '🏝', '💧', '🕗', '🕣', '🕚', '🕦', '🏭', '🎡',
        '⛴', '🔥', '🚒', '🌓', '🌛', '🕔', '🕠', '🌫', '🌁', '⛲', '🕓', '🕟',
        '⛽', '🌕', '🌝', '🌎', '🌏', '🌍', '🌐', '🌟', '⚡', '🚄', '🛕', '🚥',
        '🏥', '♨', '🏨', '⌛', '⏳', '🏠', '🏡', '🏘', '🛖', '🏯', '🏣', '🕋',
        '🌗', '🌜', '🚈', '🚂', '🏩', '🧳', '🕰', '🦽', '🗾', '🚇', '🌌', '🚐',
        '🚝', '🕌', '🛥', '🦼', '🛣', '🗻', '⛰', '🚞', '🏞', '🌑', '🌚', '🌃',
        '🕘', '🕤', '🏢', '🛢', '🚍', '🚔', '🚖', '🕐', '🕜', '🪂', '🛻', '🛝',
        '🚓', '🚨', '🏤', '🚃', '🛤', '🌈', '🛟', '🪐', '🪨', '🎢', '🛼', '🏫',
        '💺', '🕖', '🕢', '⛩', '🌠', '🕕', '🕡', '🛹', '🏔', '❄', '☃', '⛄',
        '🚤', '🏟', '⭐', '🚉', '🗽', '🛑', '⏱', '☀', '⛅', '🌥', '🌦', '🌤',
        '🌞', '🌅', '🌄', '🌇', '🕍', '🚕', '🕙', '🕥', '⛺', '🌡', '🕒', '🕞',
        '⏲', '🗼', '🌪', '🚆', '🚊', '🚋', '🚎', '🕛', '🕧', '🕑', '🕝', '☂',
        '⛱', '☔', '🚦', '🌋', '🌘', '🌖', '⌚', '🌊', '🌒', '🌔', '💒', '🛞',
        '🌬', '🪵', '🗺'
    ];
    /* EMOJI-MORE-END */

    /* key：去掉變體選擇符的字串；索引表：key → { s: 第幾張圖集（0 或 1）, i: 那一張的第幾格（由左到右、由上到下） } */
    EP.key = function (ch) { return String(ch).split(VS16).join(''); };
    var LISTS = [EP.LIST, EP.MORE], INDEX = {};
    LISTS.forEach(function (l, s) { l.forEach(function (k, i) { INDEX[k] = { s: s, i: i }; }); });
    EP.where = function (ch) { return INDEX[EP.key(ch)] || null; };
    EP.has = function (ch) { return !!EP.where(ch); };
    /* index：在「第一張」圖集的第幾格（不在第一張就是 -1） */
    EP.index = function (ch) { var w = EP.where(ch); return w && w.s === 0 ? w.i : -1; };

    /* 圖集的網址（s＝第幾張）：有版本號就接在後面（版本一換，瀏覽器就重新抓） */
    function url(s) {
        var v = global.FM_VERSION && global.FM_VERSION.version;
        return (s ? EP.FILE_MORE : EP.FILE) + (v ? '?v=' + encodeURIComponent(v) : '');
    }

    /* 載入圖集（每張只載一次；多次呼叫共用同一張）：載好呼叫 cb(影像)，載失敗呼叫 cb(null)（這時 el／draw 會退回文字 emoji） */
    var SHEET = [{ img: null, state: 0, waiting: [] }, { img: null, state: 0, waiting: [] }];   /* state：0 還沒開始、1 載入中、2 載好了、3 失敗了 */
    function loadSheet(s, cb) {
        var q = SHEET[s];
        if (q.state === 2) { if (cb) cb(q.img); return; }
        if (q.state === 3) { if (cb) cb(null); return; }
        if (cb) q.waiting.push(cb);
        if (q.state === 1) return;
        q.state = 1;
        function flush(v) { var w = q.waiting; q.waiting = []; w.forEach(function (f) { f(v); }); }
        if (typeof Image === 'undefined') { q.state = 3; flush(null); return; }   /* Node 測試環境沒有 Image */
        q.img = new Image();
        q.img.onload = function () { q.state = 2; flush(q.img); };
        q.img.onerror = function () { q.state = 3; flush(null); };
        q.img.src = url(s);
    }
    EP.load = function (cb, more) {
        if (!more) { loadSheet(0, cb); return; }
        loadSheet(0, function (a) { loadSheet(1, function () { if (cb) cb(a); }); });   /* 兩張都好了才通知 */
    };
    EP.ready = function (more) { return SHEET[0].state === 2 && (!more || SHEET[1].state === 2); };

    /* DOM 版：一個 <span>，裡面用背景圖貼出這個 emoji。
       fontPx：跟「字級 fontPx 的文字 emoji」差不多大（圖集每格 EP.CELL px 是用字級 EP.FONT 畫的，所以按比例縮放：邊長 ＝ CELL × fontPx ÷ FONT，取整數才不會切到鄰格）。
       背景圖縮放後的整張圖集大小＝邊長 × 欄數；背景位置往左上拉到那一格。 */
    EP.el = function (ch, fontPx, inline) {
        var w = EP.where(ch), s = global.document.createElement('span');
        if (!w) { s.textContent = ch; s.style.fontSize = fontPx + 'px'; return s; }   /* 圖集裡沒有：退回文字 emoji */
        var i = w.i, d = Math.max(1, Math.round(EP.CELL * fontPx / EP.FONT)), rows = Math.ceil(LISTS[w.s].length / EP.COLS);
        s.className = 'emojipng';
        s.setAttribute('role', 'img'); s.setAttribute('aria-label', EP.key(ch));
        var st = s.style;
        st.display = inline ? 'inline-block' : 'block'; st.width = d + 'px'; st.height = d + 'px'; st.flex = '0 0 auto';
        if (inline) st.verticalAlign = '-' + Math.round(d * 0.22) + 'px';       /* 跟文字排同一行時，往下沉一點，圖片的中心才會跟文字的中心對齊 */
        st.backgroundImage = 'url(' + url(w.s) + ')'; st.backgroundRepeat = 'no-repeat';
        st.backgroundSize = (d * EP.COLS) + 'px ' + (d * rows) + 'px';
        st.backgroundPosition = (-(i % EP.COLS) * d) + 'px ' + (-Math.floor(i / EP.COLS) * d) + 'px';
        st.pointerEvents = 'none';                      /* 點擊交給外面的格子處理 */
        loadSheet(w.s);                                 /* 順便開始載入圖集（已經在載就什麼都不做） */
        return s;
    };

    /* canvas 版：以 (cx, cy) 為中心，畫出「字級 fontPx 的文字 emoji」那麼大的貼圖。回傳是否真的畫了（圖集沒載好或沒有這個 emoji 就回傳 false，不畫） */
    EP.draw = function (ctx, ch, cx, cy, fontPx) {
        var w = EP.where(ch);
        if (!w) return false;
        if (SHEET[w.s].state !== 2) { if (w.s) loadSheet(w.s); return false; }   /* 第二張還沒載：現在開始載，載好之後的畫面就會有 */
        var i = w.i, d = EP.CELL * fontPx / EP.FONT;
        ctx.drawImage(SHEET[w.s].img, (i % EP.COLS) * EP.CELL, Math.floor(i / EP.COLS) * EP.CELL, EP.CELL, EP.CELL, cx - d / 2, cy - d / 2, d, d);   /* drawImage(影像, 來源 x, y, 寬, 高, 目的 x, y, 寬, 高)：把圖集裡的一格貼到畫布上，順便縮放 */
        return true;
    };

    /* SVG 版：一個巢狀的 <svg>（只露出圖集的一格），裡面放整張圖集。_off：中心到左上角的距離（EP.svgMove 用） */
    var SVG_NS = 'http://www.w3.org/2000/svg', XLINK_NS = 'http://www.w3.org/1999/xlink';
    EP.svg = function (parent, ch, cx, cy, fontPx, cls) {
        var w = EP.where(ch), doc = global.document, el;
        if (!w) {                                    /* 圖集裡沒有：退回 SVG 文字 */
            el = doc.createElementNS(SVG_NS, 'text'); el.textContent = ch; el._off = 0;
            el.setAttribute('font-size', fontPx); el.setAttribute('text-anchor', 'middle'); el.setAttribute('dominant-baseline', 'central');
        } else {
            var i = w.i, d = EP.CELL * fontPx / EP.FONT, rows = Math.ceil(LISTS[w.s].length / EP.COLS), img2 = doc.createElementNS(SVG_NS, 'image'), u = url(w.s);
            el = doc.createElementNS(SVG_NS, 'svg'); el._off = d / 2;
            el.setAttribute('width', d); el.setAttribute('height', d);
            el.setAttribute('viewBox', ((i % EP.COLS) * EP.CELL) + ' ' + (Math.floor(i / EP.COLS) * EP.CELL) + ' ' + EP.CELL + ' ' + EP.CELL);   /* viewBox：只看圖集裡的這一格（外面的會被切掉） */
            img2.setAttribute('width', EP.COLS * EP.CELL); img2.setAttribute('height', rows * EP.CELL);
            img2.setAttribute('href', u); img2.setAttributeNS(XLINK_NS, 'xlink:href', u);   /* 舊版 Safari 只認 xlink:href */
            el.appendChild(img2);
        }
        if (cls) el.setAttribute('class', cls);
        EP.svgMove(el, cx, cy);
        parent.appendChild(el);
        return el;
    };
    EP.svgMove = function (el, cx, cy) { el.setAttribute('x', cx - el._off); el.setAttribute('y', cy - el._off); };

    /* 限時遊戲的共用開場：圖集載好才開始（不然時間已經在跑、圖卻是空白的）。載入失敗也照樣開始（退回文字 emoji） */
    EP.whenReady = function (root, go, more) {
        var tip = global.document.createElement('div'); tip.className = 'rx-tip'; tip.textContent = '載入圖片…';
        root.appendChild(tip);
        EP.load(function () { if (root.isConnected) { root.innerHTML = ''; go(); } }, more);   /* isConnected：這個畫面還在不在（玩家等不及先離開了，就不用開始） */
    };

    Reaction.emojiPng = EP;
})(window);
