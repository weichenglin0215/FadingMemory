/* ═══════════════════════════════════════════════════════════════════
   reaction_chef.js — 秒反應・糊塗廚娘
   樣式：css/games/reaction_chef.css（這款專屬的 class 一律以「chef-」開頭）
   ───────────────────────────────────────────────────────────────────
   照著客人的訂單做菜：切食材 → 下鍋煮 → 把鍋子拖到訂單上出菜。限時內分數達到目標就過關。

   畫面由上到下四排：
     ① 訂單（3 張）：需要哪些食材（圖示），右上角是做好能拿幾分。把鍋子拖上來：
        內容正確、而且煮好了＝出菜加分；送錯菜或還沒熟＝差評扣分（鍋子裡的東西沒了，訂單還在）。
     ② 鍋子（2～4 口）：食材放進去就自己煮；煮好之後放太久會燒焦。
        需要切塊的食材沒切就丟進來＝整鍋報廢。燒焦、報廢的鍋子打紅色 X 閃 2 秒，然後自動清空。
     ③ 砧板（1～3 塊）：把要切的食材拖上去會自動切；不需要切的拖上去＝浪費食材扣分。
     ④ 食材：上排是「要先切」的、下排是「直接下鍋」的。
   沒有洗碗。多出來、用不到的東西（切好的食材、整個鍋子）可以拖回最下面的食材區丟掉（扣浪費分）。
   難度隨關卡增加：鍋子、砧板變多，食材種類變多，訂單變複雜，目標分數變高，煮好後能放的時間變短。
   成績＝通過幾關。

   檔案分段：① 參數（可以自己調）② 純函式（規則本身，不碰畫面，test/reaction/t_chef.js 直接測）
            ③ 畫面與拖曳 ④ 背景主題 ⑤ 登記遊戲
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    /* 新手導讀：整個檔案包在 (function () { ... })(); 裡，裡面的變數都是這個檔案私有的。
       流程（第幾關、過關、失敗、結算、最佳紀錄、排行榜）交給共用骨架 kit.run，這個檔案只寫「一關怎麼玩」。 */
    'use strict';

    var ID = 'chef';                                    /* 遊戲代號：選單、成績、存檔、CSS 前綴都用它 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 90 };
    var h = UI.h, kit = Reaction.kit;

    /* ═══ ① 可以自己調的參數 ═══ */
    var RAMP_LEVELS = 30;                       /* 幾關之後難度到頂 */
    var MAX_LEVEL = 90;                         /* 最後一關 */

    /* 食材清單。cut：true＝要先切塊才能下鍋；from：第幾關開始出現。順序就是食材區由左到右的位置 */
    var FOODS = [
        { id: 'tomato', ch: '🍅', name: '番茄', cut: true, from: 1 },
        { id: 'carrot', ch: '🥕', name: '紅蘿蔔', cut: true, from: 3 },
        { id: 'onion', ch: '🧅', name: '洋蔥', cut: true, from: 6 },
        { id: 'meat', ch: '🥩', name: '牛肉', cut: true, from: 11 },
        { id: 'egg', ch: '🥚', name: '雞蛋', cut: false, from: 1 },
        { id: 'rice', ch: '🍚', name: '白飯', cut: false, from: 2 },
        { id: 'shrimp', ch: '🦐', name: '蝦子', cut: false, from: 4 },
        { id: 'noodle', ch: '🍝', name: '麵條', cut: false, from: 16 }
    ];

    /* 「第幾關起是多少」的表：[關卡, 值]，取最後一個「關卡 ≤ 現在」的值 */
    var POTS_AT = [[1, 2], [3, 3], [11, 4]];            /* 鍋子幾口 */
    var BOARDS_AT = [[1, 1], [3, 2], [16, 3]];          /* 砧板幾塊 */
    var SIZE_AT = [[1, [1, 2]], [3, [2, 2]], [6, [2, 3]], [16, [2, 4]], [21, [3, 4]]];   /* 一張訂單幾樣食材 [最少, 最多] */
    var DUP_FROM = 11;                          /* 第幾關起，同一張訂單可能要兩份一樣的食材 */

    var TIME_S = [60, 90];                      /* 每一關限時（秒）：第 1 關 → 到頂 */
    var TARGET = [60, 300];                     /* 過關目標分數：第 1 關 → 到頂（中間有喘息關） */
    var COOK_S = 4;                             /* 下鍋後幾秒煮好（每放一樣新食材，重新煮一次） */
    var BURN_S = [12, 7];                       /* 煮好後幾秒會燒焦：第 1 關 → 到頂 */
    var CUT_S = 1.5;                            /* 砧板切一樣食材幾秒 */
    var X_MS = 2000;                            /* 燒焦／報廢的鍋子，紅色 X 閃多久（毫秒）後清空 */

    var PRICE_CUT = 15;                         /* 訂單分數：每一樣「要切」的食材 */
    var PRICE_RAW = 10;                         /* 訂單分數：每一樣「直接下鍋」的食材 */
    var PRICE_EXTRA = 5;                        /* 食材每多一樣，再加多少分 */
    var BAD_REVIEW = 20;                        /* 差評（送錯菜、還沒熟）扣幾分 */
    var WASTE = 5;                              /* 浪費食材（切不用切的、丟掉）扣幾分 */
    var BURN_COST = 0;                          /* 燒焦、報廢整鍋扣幾分（目前不扣，只賠時間） */

    var ORDERS = 3;                             /* 同時幾張訂單 */
    var POT_CAP = 4;                            /* 一口鍋最多放幾樣 */
    var LIFT = 40;                              /* 拖曳中的東西比手指高多少 px（才不會被手指擋住） */
    var NEW_ORDER_MS = 700;                     /* 出菜後，多久換下一張訂單 */
    var PASS_MS = 1200;                         /* 達標後停多久（毫秒）：讓玩家看到最後一道菜 */
    var END_MS = 2400;                          /* 時間到之後停多久才結算 */
    var TICK_MS = 100;                          /* 鍋子、砧板多久更新一次（毫秒） */

    /* ═══ ② 純函式（規則本身，不碰畫面）═══ */
    var FOOD = {};                                      /* 用代號查食材：FOOD.tomato */
    FOODS.forEach(function (f) { FOOD[f.id] = f; });

    function stepValue(table, level) {
        var v = table[0][1];
        table.forEach(function (row) { if (level >= row[0]) v = row[1]; });
        return v;
    }
    function targetFor(level) { return Math.round(kit.wave(level, TARGET[0], TARGET[1], RAMP_LEVELS) / 5) * 5; }  /* kit.wave：整體往上、每 5 關一個喘息關；取 5 的倍數 */
    /* 這一關的全部設定 */
    function cfgFor(level) {
        return {
            level: level,
            pots: stepValue(POTS_AT, level),
            boards: stepValue(BOARDS_AT, level),
            size: stepValue(SIZE_AT, level),
            dup: level >= DUP_FROM,
            foods: FOODS.filter(function (f) { return level >= f.from; }).map(function (f) { return f.id; }),
            timeMs: Math.round(kit.ramp(level, TIME_S[0], TIME_S[1], RAMP_LEVELS)) * 1000,
            cookMs: COOK_S * 1000,
            burnMs: Math.round(kit.ramp(level, BURN_S[0], BURN_S[1], RAMP_LEVELS) * 10) * 100,
            cutMs: CUT_S * 1000,
            target: targetFor(level)
        };
    }

    /* 一堆食材的「身分證」：排序後接起來，順序不同但內容一樣的兩堆，身分證相同 */
    function keyOf(items) { return items.slice().sort().join('+'); }
    /* 一張訂單值幾分 */
    function rewardOf(items) {
        return items.reduce(function (sum, id) { return sum + (FOOD[id].cut ? PRICE_CUT : PRICE_RAW); }, 0) + Math.max(0, items.length - 1) * PRICE_EXTRA;
    }
    /* 出一張新訂單。avoid：目前已經在畫面上的訂單身分證（盡量不要出一樣的） */
    function makeOrder(cfg, rand, avoid) {
        rand = rand || Math.random;
        var items = null;
        for (var tries = 0; tries < 30; tries++) {
            var n = kit.randInt(cfg.size[0], cfg.size[1], rand);
            var pool = [];
            cfg.foods.forEach(function (id) { pool.push(id); if (cfg.dup) pool.push(id); });  /* 允許重複時，每樣食材放兩張籤 → 同一樣最多抽到兩次 */
            pool = kit.shuffle(pool, rand);
            items = pool.slice(0, Math.min(n, pool.length));
            if (!avoid || avoid.indexOf(keyOf(items)) < 0) break;
        }
        items.sort(function (a, b) { return FOODS.indexOf(FOOD[a]) - FOODS.indexOf(FOOD[b]); });   /* 圖示固定照食材清單的順序排，好比對 */
        return { items: items, reward: rewardOf(items) };
    }

    /* ── 鍋子：state＝empty 空｜cooking 煮｜done 好了（開始倒數燒焦）｜burnt 燒焦｜ruined 報廢。t＝在目前狀態待了幾毫秒 ── */
    function newPot() { return { items: [], state: 'empty', t: 0, held: false }; }
    /* 把食材放進鍋子。cut：這樣食材是不是「已經切好的」。回傳 'add'｜'ruin'（沒切就下鍋）｜'full'｜'no'（這鍋壞了） */
    function potAdd(pot, id, cut) {
        if (pot.state === 'burnt' || pot.state === 'ruined') return 'no';
        if (pot.items.length >= POT_CAP) return 'full';
        pot.items.push(id);
        pot.t = 0;
        if (FOOD[id].cut && !cut) { pot.state = 'ruined'; return 'ruin'; }
        pot.state = 'cooking';
        return 'add';
    }
    function potClear(pot) { pot.items = []; pot.state = 'empty'; pot.t = 0; pot.held = false; }
    /* 時間過了 dt 毫秒。回傳這一下發生的事：'done' 煮好｜'burnt' 燒焦｜'cleared' 清空｜null。拿在手上（held）時不動 */
    function potTick(pot, dt, cfg) {
        if (pot.state === 'empty' || pot.held) return null;
        pot.t += dt;
        if (pot.state === 'cooking' && pot.t >= cfg.cookMs) { pot.state = 'done'; pot.t = 0; return 'done'; }
        if (pot.state === 'done' && pot.t >= cfg.burnMs) { pot.state = 'burnt'; pot.t = 0; return 'burnt'; }
        if ((pot.state === 'burnt' || pot.state === 'ruined') && pot.t >= X_MS) { potClear(pot); return 'cleared'; }
        return null;
    }
    /* 把鍋子送到訂單上：'ok' 正確｜'raw' 內容對但還沒熟｜'wrong' 內容不對｜'no'（空鍋、壞鍋，不能送） */
    function judge(pot, order) {
        if (pot.state !== 'cooking' && pot.state !== 'done') return 'no';
        if (keyOf(pot.items) !== keyOf(order.items)) return 'wrong';
        return pot.state === 'done' ? 'ok' : 'raw';
    }

    /* ── 砧板：state＝empty｜chop 切菜中｜ready 切好了 ── */
    function newBoard() { return { food: null, state: 'empty', t: 0 }; }
    /* 把食材放上砧板：'chop'｜'waste'（不用切的，浪費掉）｜'busy'（砧板上有東西） */
    function boardPut(board, id) {
        if (!FOOD[id].cut) return 'waste';
        if (board.state !== 'empty') return 'busy';
        board.food = id; board.state = 'chop'; board.t = 0;
        return 'chop';
    }
    function boardClear(board) { board.food = null; board.state = 'empty'; board.t = 0; }
    function boardTick(board, dt, cfg) {
        if (board.state !== 'chop') return null;
        board.t += dt;
        if (board.t >= cfg.cutMs) { board.state = 'ready'; board.t = 0; return 'ready'; }
        return null;
    }

    /* ── 版面：每個東西的位置（遊戲區裡的座標，px）。畫面與「放開時落在哪裡」都用同一份，才不會對不起來 ── */
    function layoutFor(cfg, W, H) {
        var L = { W: W, H: H, orders: [], pots: [], boards: [], foods: {}, orderY: 0, potY: 142, boardY: 294, msgY: 408, trayY: H - 246 };   /* trayY：食材區固定要 246px（兩排，每排標題＋盤子＋名稱） */
        var ow = Math.floor((W - (ORDERS - 1) * 8) / ORDERS), i;
        for (i = 0; i < ORDERS; i++) L.orders.push({ x: i * (ow + 8), y: L.orderY, w: ow, h: 136 });
        var pw = Math.floor(W / 4), px0 = Math.floor((W - pw * cfg.pots) / 2);
        for (i = 0; i < cfg.pots; i++) L.pots.push({ x: px0 + i * pw, y: L.potY, w: pw, h: 150 });
        var bw = Math.floor(W / 3), bx0 = Math.floor((W - bw * cfg.boards) / 2);
        for (i = 0; i < cfg.boards; i++) L.boards.push({ x: bx0 + i * bw, y: L.boardY, w: bw, h: 112 });
        var fw = Math.floor(W / 4), rowH = Math.floor((H - L.trayY) / 2), col = [0, 0];
        FOODS.forEach(function (f) {
            var row = f.cut ? 0 : 1, c = col[row]++;                 /* 每樣食材的格子固定不動（還沒解鎖的格子空著），玩家才記得住位置 */
            L.foods[f.id] = { x: c * fw, y: L.trayY + row * rowH + 24, w: fw, h: rowH - 24 };
        });
        L.rowH = rowH;
        return L;
    }
    /* 這一點落在什麼東西上：{ type: 'order'|'pot'|'board'|'tray', i } 或 null。cfg.foods 之外的格子不算東西 */
    function hitTest(L, x, y) {
        function inside(r, pad) { return x >= r.x && x < r.x + r.w && y >= r.y - pad && y < r.y + r.h + pad; }
        var i;
        if (y >= L.trayY - 8) return { type: 'tray', i: 0 };
        for (i = 0; i < L.orders.length; i++) if (inside(L.orders[i], 4)) return { type: 'order', i: i };
        for (i = 0; i < L.pots.length; i++) if (inside(L.pots[i], 4)) return { type: 'pot', i: i };
        for (i = 0; i < L.boards.length; i++) if (inside(L.boards[i], 4)) return { type: 'board', i: i };
        return null;
    }

    /* 結算畫面的評語 */
    function rating(n) {
        if (n >= 30) return '米其林大廚！';
        if (n >= 20) return '掌廚高手！';
        if (n >= 10) return '手腳很俐落！';
        if (n >= 5) return '漸入佳境！';
        return '廚房一團亂！';
    }

    /* ═══ ③ 畫面與拖曳 ═══ */
    var POT_COLORS = ['#ef7a5f', '#6fb1d8', '#f2b53c', '#85bd6a'];     /* 四口鍋的顏色 */
    var FACES = ['👵', '👨', '👩', '👴', '👧', '👦', '🧑'];              /* 客人 */

    function EP() { return Reaction.emojiPng; }
    function icon(ch, px) { return EP().el(ch, px * EP().FONT / EP().CELL); }       /* 邊長 px 的 emoji 圖 */
    /* 切好的樣子：把圖直切成三塊、稍微分開（三個窗口各露出同一張圖的三分之一） */
    function cutIcon(ch, px) {
        var box = h('div', { 'class': 'chef-cut' }), w = px / 3;
        box.style.width = px + 'px'; box.style.height = px + 'px';
        for (var k = 0; k < 3; k++) {
            var slice = h('span', { 'class': 'chef-cut__s chef-cut__s--' + k });
            slice.style.left = (k * w) + 'px'; slice.style.width = w + 'px'; slice.style.height = px + 'px';
            var img = icon(ch, px);
            img.style.position = 'absolute'; img.style.left = (-k * w) + 'px'; img.style.top = '0';
            slice.appendChild(img);
            box.appendChild(slice);
        }
        return box;
    }
    function place(el, r) { el.style.left = r.x + 'px'; el.style.top = r.y + 'px'; el.style.width = r.w + 'px'; el.style.height = r.h + 'px'; return el; }
    /* 進度條：set(比例)。用縮放改長度，不會讓整個畫面重新排版（省電） */
    function makeBar(parent) {
        var bar = h('div', { 'class': 'chef-bar' }), fill = h('div', { 'class': 'chef-bar__fill' });
        bar.appendChild(fill); parent.appendChild(bar);
        return { el: bar, set: function (p) { fill.style.transform = 'scaleX(' + Math.max(0, Math.min(1, p)).toFixed(3) + ')'; } };
    }
    /* 一口鍋子的向量圖（在爐子上） */
    function potSvg(parent, color) {
        var svg = kit.svg('svg', { 'class': 'chef-pot__art', viewBox: '0 0 108 100', width: 108, height: 100 }, parent);
        kit.svg('rect', { 'class': 'chef-pot__stove', x: 20, y: 88, width: 68, height: 10, rx: 5 }, svg);
        kit.svg('rect', { 'class': 'chef-pot__handle', x: 2, y: 36, width: 20, height: 13, rx: 6 }, svg);
        kit.svg('rect', { 'class': 'chef-pot__handle', x: 86, y: 36, width: 20, height: 13, rx: 6 }, svg);
        var body = kit.svg('path', { 'class': 'chef-pot__body', d: 'M13,28 H95 V66 Q95,88 73,88 H35 Q13,88 13,66 Z' }, svg);
        body.style.fill = color;
        kit.svg('rect', { 'class': 'chef-pot__rim', x: 8, y: 22, width: 92, height: 13, rx: 6 }, svg);
        kit.svg('ellipse', { 'class': 'chef-pot__shine', cx: 24, cy: 50, rx: 3.5, ry: 9 }, svg);
        return body;
    }

    /* 舞獅站在下面的食材區（出場時已經不需要食材了），不擋訂單和分數。這裡只記位置，什麼時候出場由 kit 決定 */
    function lion() {
        if (window.Skin && window.Mascot) kit.ownLion(Skin.fx(), { x: 250, y: Skin.fx().H - 8, h: 210, moods: ['yeah'] });
    }

    /* setup(api)：每一關開始時呼叫，建出這一關的廚房 */
    function setup(api) {
        var stage = api.stage, level = api.level, cfg = cfgFor(level), rand = api.rand;
        var W = stage.clientWidth || 472, H = stage.clientHeight || 680;
        var L = layoutFor(cfg, W, H);
        var orders = [], pots = [], boards = [], views = { orders: [], pots: [], boards: [], foods: {} };
        var score = 0, served = 0, badCount = 0, wasteCount = 0, burnCount = 0;
        var phase = 'play', drag = null, lastTick = performance.now(), msgSeq = 0;
        var guide = (level === 1 && kit.once('chef.guide')) ? { key: '', hint: null } : null;   /* 第 1 關的手指教學（每次開網頁只教一次，出第一道菜就結束） */

        api.info = {
            get cfg() { return cfg; }, get layout() { return L; }, get orders() { return orders; }, get pots() { return pots; }, get boards() { return boards; },
            get score() { return score; }, get phase() { return phase; }, get served() { return served; }, get bad() { return badCount; }, get waste() { return wasteCount; }, get burnt() { return burnCount; }
        };

        var field = h('div', { 'class': 'chef-field' });
        stage.appendChild(field);
        var counter = h('div', { 'class': 'chef-counter' });                /* 砧板下面的流理台 */
        counter.style.top = (L.boardY + 24) + 'px';
        field.appendChild(counter);

        /* 標題列右邊：分數／目標 */
        var scoreNum = h('b', { 'class': 'chef-score__num', text: '0' });
        var scoreBox = h('span', { 'class': 'chef-score' }, ['分數 ', scoreNum, ' ／ ' + cfg.target]);
        api.setInfo(scoreBox);

        L.orders.forEach(function (r, i) { var el = place(h('div', { 'class': 'chef-order' }), r); field.appendChild(el); views.orders[i] = el; });

        L.pots.forEach(function (r, i) {
            pots[i] = newPot();
            var el = place(h('div', { 'class': 'chef-pot' }), r);
            var body = potSvg(el, POT_COLORS[i]);
            var fire = h('div', { 'class': 'chef-pot__fire' }); fire.appendChild(icon('🔥', 30)); el.appendChild(fire);
            var steam = h('div', { 'class': 'chef-steam' }, [h('i'), h('i'), h('i')]); el.appendChild(steam);
            var food = h('div', { 'class': 'chef-pot__food' }); el.appendChild(food);
            var bar = makeBar(el);
            var label = h('div', { 'class': 'chef-pot__label' }); el.appendChild(label);
            el.appendChild(h('div', { 'class': 'chef-x' }, [h('i'), h('i')]));      /* 燒焦／報廢時的紅色 X */
            el.dataset.drag = 'pot'; el.dataset.i = String(i);
            field.appendChild(el);
            views.pots[i] = { el: el, body: body, food: food, bar: bar, label: label, color: POT_COLORS[i] };
        });

        L.boards.forEach(function (r, i) {
            boards[i] = newBoard();
            var el = place(h('div', { 'class': 'chef-board' }), r);
            var wood = h('div', { 'class': 'chef-board__wood' }); el.appendChild(wood);
            var food = h('div', { 'class': 'chef-board__food' }); wood.appendChild(food);
            var knife = h('div', { 'class': 'chef-board__knife' }); knife.appendChild(icon('🔪', 52)); wood.appendChild(knife);
            var bar = makeBar(el);
            var label = h('div', { 'class': 'chef-board__label' }); el.appendChild(label);
            el.appendChild(h('div', { 'class': 'chef-x' }, [h('i'), h('i')]));
            el.dataset.drag = 'board'; el.dataset.i = String(i);
            field.appendChild(el);
            views.boards[i] = { el: el, food: food, bar: bar, label: label };
        });

        /* 提示訊息列：左邊是糊塗廚娘（戴廚師帽），出錯時會搖頭；沒有訊息時整列收起來 */
        var msg = h('div', { 'class': 'chef-msg' }); msg.style.top = L.msgY + 'px'; field.appendChild(msg);
        var cook = h('div', { 'class': 'chef-cook' }, [icon('👩', 44), h('div', { 'class': 'chef-cook__hat' })]);
        var msgText = h('span', { 'class': 'chef-msg__text' });
        msg.appendChild(cook); msg.appendChild(msgText);
        function showMsg(text, good) {
            msgText.textContent = text;
            msg.className = 'chef-msg chef-msg--on' + (good ? ' chef-msg--good' : ' chef-msg--bad');
        }
        function hideMsg() { msg.className = 'chef-msg'; }

        ['要先切塊（拖到砧板）', '直接下鍋'].forEach(function (text, row) {
            var t = h('div', { 'class': 'chef-rowtitle' + (row ? '' : ' chef-rowtitle--cut'), text: text });
            t.style.top = (L.trayY + row * L.rowH) + 'px';
            field.appendChild(t);
        });
        cfg.foods.forEach(function (id) {
            var f = FOOD[id], el = place(h('div', { 'class': 'chef-food' }), L.foods[id]);
            var plate = h('div', { 'class': 'chef-food__plate' }); plate.appendChild(icon(f.ch, 54)); el.appendChild(plate);
            if (f.cut) { var k = h('div', { 'class': 'chef-food__knife' }); k.appendChild(icon('🔪', 28)); el.appendChild(k); }
            el.appendChild(h('div', { 'class': 'chef-food__name', text: f.name }));
            el.dataset.drag = 'food'; el.dataset.food = id;
            field.appendChild(el);
            views.foods[id] = el;
        });

        /* ── 畫面更新 ── */
        function paintOrder(i, mood, delta) {
            var el = views.orders[i], o = orders[i];
            el.innerHTML = '';
            el.className = 'chef-order' + (mood ? ' chef-order--' + mood : '');
            if (!o) return;
            var head = h('div', { 'class': 'chef-order__head' });
            var face = h('div', { 'class': 'chef-order__face' }); face.appendChild(icon(mood === 'good' ? '😋' : mood === 'bad' ? '🤢' : o.face, 40)); head.appendChild(face);
            head.appendChild(h('div', { 'class': 'chef-order__reward', text: delta != null ? (delta > 0 ? '+' + delta : '−' + (-delta)) : '+' + o.reward }));
            el.appendChild(head);
            var list = h('div', { 'class': 'chef-order__list' + (o.items.length > 2 ? ' chef-order__list--many' : '') });
            o.items.forEach(function (id) {
                var cell = h('div', { 'class': 'chef-order__item' });
                cell.appendChild(icon(FOOD[id].ch, o.items.length > 2 ? 44 : 54));
                if (FOOD[id].cut) { var k = h('div', { 'class': 'chef-order__knife' }); k.appendChild(icon('🔪', 22)); cell.appendChild(k); }
                list.appendChild(cell);
            });
            el.appendChild(list);
        }
        function paintPot(i) {
            var p = pots[i], v = views.pots[i];
            v.el.className = 'chef-pot chef-pot--' + p.state + (p.held ? ' chef-pot--held' : '');
            v.body.style.fill = p.state === 'burnt' ? '#5a4a42' : v.color;
            v.food.innerHTML = '';
            var size = p.items.length > 2 ? 30 : 40;
            p.items.forEach(function (id, k) {
                var f = FOOD[id], raw = p.state === 'ruined' && f.cut && k === p.items.length - 1;   /* 害整鍋報廢的那一樣：顯示沒切的原樣 */
                v.food.appendChild(f.cut && !raw ? cutIcon(f.ch, size) : icon(f.ch, size));
            });
            v.label.textContent = { empty: '空鍋', cooking: '煮…', done: '好了！', burnt: '燒焦了', ruined: '沒切就下鍋' }[p.state];
            paintPotBar(i);
        }
        function paintPotBar(i) {
            var p = pots[i], v = views.pots[i];
            if (p.state === 'cooking') v.bar.set(p.t / cfg.cookMs);
            else if (p.state === 'done') {
                var left = 1 - p.t / cfg.burnMs;
                v.bar.set(left);
                var hurry = left < 0.4;                        /* 剩不到四成：快焦了，閃起來 */
                if (hurry !== v.el.classList.contains('chef-pot--hurry')) {
                    v.el.classList.toggle('chef-pot--hurry', hurry);
                    v.label.textContent = hurry ? '快焦了！' : '好了！';
                    if (hurry) Sfx.play('tick');
                }
            } else v.bar.set(0);
        }
        function paintBoard(i) {
            var b = boards[i], v = views.boards[i];
            v.el.className = 'chef-board chef-board--' + b.state;
            v.food.innerHTML = '';
            if (b.state === 'chop') v.food.appendChild(icon(FOOD[b.food].ch, 58));
            if (b.state === 'ready') v.food.appendChild(cutIcon(FOOD[b.food].ch, 62));
            v.label.textContent = { empty: '砧板', chop: '切菜中…', ready: '拖下鍋！' }[b.state];
            v.bar.set(b.state === 'chop' ? b.t / cfg.cutMs : 0);
        }
        function say(text, good) {
            var seq = ++msgSeq;
            showMsg(text, good);
            api.after(1600, function () { if (seq === msgSeq && phase === 'play') hideMsg(); });
        }
        function addScore(delta) {
            score = Math.max(0, score + delta);
            scoreNum.textContent = String(score);
            scoreNum.classList.remove('chef-score__num--up', 'chef-score__num--down');
            void scoreNum.offsetWidth;                       /* 讀一下寬度：讓瀏覽器重新開始跳動動畫 */
            scoreNum.classList.add(delta >= 0 ? 'chef-score__num--up' : 'chef-score__num--down');
        }
        function flashX(el) {                                /* 在某個東西上短短打一個紅 X（放錯時） */
            el.classList.add('chef-flashx');
            api.after(700, function () { el.classList.remove('chef-flashx'); });
        }
        function fillOrder(i) {
            var avoid = orders.map(function (o) { return o ? keyOf(o.items) : ''; });
            orders[i] = (level === 1 && served === 0 && i === 0 && !orders[0]) ? { items: ['tomato', 'egg'], reward: rewardOf(['tomato', 'egg']) } : makeOrder(cfg, rand, avoid);   /* 第 1 關第一張固定番茄＋蛋：切跟不切各教一次 */
            orders[i].face = kit.pick(FACES, rand);
            paintOrder(i);
        }

        /* ── 放下去之後發生什麼事 ── */
        function intoPot(i, id, cut) {
            var p = pots[i], r = potAdd(p, id, cut);
            if (r === 'add') Sfx.play('pop');
            else if (r === 'ruin') { burnCount++; if (BURN_COST) addScore(-BURN_COST); say(FOOD[id].name + '要先切塊！整鍋報廢', false); Sfx.play('bad'); }
            else if (r === 'full') say('鍋子滿了', false);
            else say('這口鍋子先別動', false);
            paintPot(i);
            return r === 'add' || r === 'ruin';
        }
        function dump(name) {                                 /* 丟掉不要的東西 */
            wasteCount++; addScore(-WASTE); Sfx.play('bad'); say(name + '丟掉了 −' + WASTE, false);
        }
        function serve(pi, oi) {
            var p = pots[pi], o = orders[oi];
            if (!o || o.done) return;
            var r = judge(p, o);
            if (r === 'no') return;
            potClear(p); paintPot(pi);
            if (r === 'ok') {
                served++; o.done = true;
                addScore(o.reward);
                paintOrder(oi, 'good', o.reward);
                say('出菜成功！+' + o.reward, true);
                Sfx.play('ok');
                if (window.Skin) { var c = Skin.at(views.orders[oi], 0.5, 0.5); Skin.fx().burst('star', c.x, c.y, { n: 12, cs: ['#ffd84d', '#f2a65a'], s: [7, 12], v: [140, 320] }); }
                if (guide) { dropGuide(); guide = null; }
                if (score >= cfg.target) { win(); return; }
                api.after(NEW_ORDER_MS, function () { if (phase !== 'play') return; orders[oi] = null; fillOrder(oi); });
            } else {
                badCount++;
                addScore(-BAD_REVIEW);
                paintOrder(oi, 'bad', -BAD_REVIEW);
                say((r === 'raw' ? '還沒煮熟！' : '菜送錯了！') + '差評 −' + BAD_REVIEW, false);
                Sfx.play('bad');
                api.after(900, function () { if (phase === 'play' && orders[oi] === o) paintOrder(oi); });
            }
        }
        /* d：正在拖的東西；t：放開時落在哪裡（hitTest 的結果） */
        function drop(d, t) {
            if (!t) return;
            if (d.type === 'food') {
                var f = FOOD[d.food];
                if (t.type === 'pot') intoPot(t.i, d.food, false);
                else if (t.type === 'board') {
                    var r = boardPut(boards[t.i], d.food);
                    if (r === 'chop') { Sfx.play('click'); paintBoard(t.i); }
                    else if (r === 'waste') { wasteCount++; addScore(-WASTE); Sfx.play('bad'); say(f.name + '不用切，浪費了 −' + WASTE, false); flashX(views.boards[t.i].el); }
                    else say('這塊砧板還在忙', false);
                }
            } else if (d.type === 'board') {
                var b = boards[d.i];
                if (b.state !== 'ready') return;
                if (t.type === 'pot') { if (intoPot(t.i, b.food, true)) { boardClear(b); paintBoard(d.i); } }
                else if (t.type === 'tray') { var n = FOOD[b.food].name; boardClear(b); paintBoard(d.i); dump(n); }
            } else if (d.type === 'pot') {
                if (t.type === 'order') serve(d.i, t.i);
                else if (t.type === 'tray') { potClear(pots[d.i]); paintPot(d.i); dump('整鍋'); }
            }
        }

        /* ── 拖曳 ── */
        function ghostFor(d) {
            var g = h('div', { 'class': 'chef-ghost' });
            if (d.type === 'food') g.appendChild(icon(FOOD[d.food].ch, 72));
            else if (d.type === 'board') g.appendChild(cutIcon(FOOD[boards[d.i].food].ch, 72));
            else {
                g.classList.add('chef-ghost--pot');
                potSvg(g, views.pots[d.i].color);
                var list = h('div', { 'class': 'chef-pot__food' });
                pots[d.i].items.forEach(function (id) { list.appendChild(FOOD[id].cut ? cutIcon(FOOD[id].ch, 32) : icon(FOOD[id].ch, 32)); });
                g.appendChild(list);
            }
            field.appendChild(g);
            return g;
        }
        function markTarget(t) {                              /* 拖到哪裡，那裡就亮起來（只表示「放開會放到這裡」，不提示對錯） */
            var el = !t ? null : t.type === 'order' ? views.orders[t.i] : t.type === 'pot' ? views.pots[t.i].el : t.type === 'board' ? views.boards[t.i].el : null;
            if (drag.target === el) return;
            if (drag.target) drag.target.classList.remove('chef-target');
            if (el) el.classList.add('chef-target');
            drag.target = el;
        }
        function moveGhost(e) {
            var pt = kit.localPt(e, field);
            drag.x = pt.x; drag.y = pt.y - LIFT;
            drag.ghost.style.left = drag.x + 'px'; drag.ghost.style.top = drag.y + 'px';
            var t = hitTest(L, drag.x, drag.y);
            if (t && t.type === 'tray' && drag.type === 'food') t = null;        /* 食材本來就在食材區 */
            if (t && ((drag.type === 'pot' && t.type !== 'order') || (drag.type !== 'pot' && t.type === 'order'))) t = null;
            markTarget(t);
        }
        function endDrag() {
            if (!drag) return null;
            var d = drag;
            if (d.target) d.target.classList.remove('chef-target');
            if (d.ghost.parentNode) d.ghost.parentNode.removeChild(d.ghost);
            d.source.classList.remove('chef-lifted');
            if (d.type === 'pot') { pots[d.i].held = false; views.pots[d.i].el.classList.remove('chef-pot--held'); }
            drag = null;
            return d;
        }
        field.addEventListener('pointerdown', function (e) {
            if (phase !== 'play' || api.over || drag) return;
            var el = e.target.closest ? e.target.closest('[data-drag]') : null;
            if (!el) return;
            var type = el.dataset.drag, i = +el.dataset.i;
            if (type === 'board' && boards[i].state !== 'ready') return;
            if (type === 'pot' && pots[i].state !== 'cooking' && pots[i].state !== 'done') return;
            e.preventDefault();
            try { field.setPointerCapture(e.pointerId); } catch (err) { }
            drag = { type: type, i: i, food: el.dataset.food, pid: e.pointerId, source: el, target: null, x: 0, y: 0 };
            if (type === 'pot') { pots[i].held = true; views.pots[i].el.classList.add('chef-pot--held'); }   /* 拿起來就離開爐火：暫停煮／燒焦 */
            el.classList.add('chef-lifted');
            drag.ghost = ghostFor(drag);
            moveGhost(e);
            if (guide) { dropGuide(); guide.key = 'drag'; }
            Sfx.play('click');
        });
        field.addEventListener('pointermove', function (e) { if (drag && e.pointerId === drag.pid) moveGhost(e); });
        field.addEventListener('pointerup', function (e) {
            if (!drag || e.pointerId !== drag.pid) return;
            moveGhost(e);
            var d = endDrag();
            if (phase === 'play' && !api.over) drop(d, hitTest(L, d.x, d.y));
            if (guide) guide.key = '';
        });
        /* 手指訊號被系統拿走（來電、切視窗）：放回原位。正常放開時 drag 早就清掉了，不會重複處理 */
        ['pointercancel', 'lostpointercapture'].forEach(function (type) {
            field.addEventListener(type, function (e) { if (drag && e.pointerId === drag.pid) { endDrag(); if (guide) guide.key = ''; } });
        });

        /* ── 第 1 關手指教學：依現在的狀況，指出下一步 ── */
        function center(r, dy) { return { x: r.x + r.w / 2, y: r.y + r.h / 2 + (dy || 0) }; }
        function nextStep() {
            var oi = -1, k;
            for (k = 0; k < orders.length; k++) if (orders[k] && !orders[k].done && orders[k].items.length > 1) { oi = k; break; }
            if (oi < 0) return null;
            var p = pots[0], b = boards[0], need = orders[oi].items.slice();
            if (p.state === 'burnt' || p.state === 'ruined') return null;
            for (k = 0; k < p.items.length; k++) { var at = need.indexOf(p.items[k]); if (at < 0) return null; need.splice(at, 1); }
            var potC = center(L.pots[0], -20), boardC = center(L.boards[0], -10);
            if (!need.length) return p.state === 'done' ? { from: potC, to: center(L.orders[oi]), text: '把鍋子拖到訂單上' } : null;
            if (b.state === 'ready' && need.indexOf(b.food) >= 0) return { from: boardC, to: potC, text: '切好了，拖進鍋子' };
            var cutNeed = need.filter(function (id) { return FOOD[id].cut; })[0];
            if (cutNeed) return b.state === 'empty' ? { from: center(L.foods[cutNeed], -10), to: boardC, text: '要切的先放砧板' } : null;
            return { from: center(L.foods[need[0]], -10), to: potC, text: '不用切，直接下鍋' };
        }
        function dropGuide() { if (guide && guide.hint) { guide.hint.remove(); guide.hint = null; } }
        function runGuide() {
            if (!guide || drag) return;
            var s = nextStep(), key = s ? s.text : '';
            if (key === guide.key) return;
            dropGuide();
            guide.key = key;
            if (!s) return;
            guide.hint = kit.fingerHint(field, { mode: 'drag', x: s.from.x, y: s.from.y, dx: s.to.x - s.from.x, dy: s.to.y - s.from.y, text: s.text });
            var lb = guide.hint.label;                        /* 第 1 關食材區只用到最左邊一欄：說明固定放在右邊的空位，不蓋住鍋子、砧板和訊息 */
            if (lb) { lb.style.left = Math.round(L.W * 0.62 - lb.offsetWidth / 2) + 'px'; lb.style.top = (L.trayY + 44) + 'px'; }
        }

        /* ── 時間流動：鍋子、砧板 ── */
        function tick() {
            if (phase !== 'play' || api.over || !field.isConnected) return false;
            var now = performance.now(), dt = Math.min(500, now - lastTick);
            lastTick = now;
            pots.forEach(function (p, i) {
                var ev = potTick(p, dt, cfg);
                if (ev === 'done') { Sfx.play('done'); paintPot(i); }
                else if (ev === 'burnt') {
                    burnCount++; if (BURN_COST) addScore(-BURN_COST);
                    Sfx.play('bad'); say('燒焦了！', false); paintPot(i);
                } else if (ev === 'cleared') paintPot(i);
                else paintPotBar(i);
            });
            boards.forEach(function (b, i) {
                if (boardTick(b, dt, cfg) === 'ready') { Sfx.play('flip'); paintBoard(i); }
                else if (b.state === 'chop') views.boards[i].bar.set(b.t / cfg.cutMs);
            });
            runGuide();
        }

        /* ── 過關、時間到 ── */
        function win() {
            phase = 'won'; endDrag(); dropGuide();
            showMsg('達標！' + score + ' 分', true);
            if (window.Skin) Skin.fx().rain('confetti', { n: 50 });
            lion();
            api.pass({ delay: PASS_MS, reveal: 900 });
        }
        function timeUp() {
            if (phase !== 'play' || api.over) return;
            phase = 'end'; endDrag(); dropGuide();
            showMsg('打烊了！還差 ' + (cfg.target - score) + ' 分', false);
            scoreNum.classList.add('chef-score__num--down');
            kit.flash(stage, false, api.my);
            lion();
            api.fail({ delay: END_MS, lines: ['第 ' + level + ' 關：分數 ' + score + '，目標 ' + cfg.target, '出菜 ' + served + ' 道・差評 ' + badCount + ' 次・浪費 ' + wasteCount + ' 次・報廢 ' + burnCount + ' 鍋'] });
        }

        /* 開局 */
        for (var oi = 0; oi < ORDERS; oi++) { orders[oi] = null; }
        for (var oj = 0; oj < ORDERS; oj++) fillOrder(oj);
        pots.forEach(function (p, i) { paintPot(i); });
        boards.forEach(function (b, i) { paintBoard(i); });
        say('這一關要賺 ' + cfg.target + ' 分，開火！', true);
        kit.every(api.my, TICK_MS, tick);
        runGuide();
        api.timer(cfg.timeMs, timeUp);
        console.log('[糊塗廚娘] 第 ' + level + ' 關：目標 ' + cfg.target + ' 分、限時 ' + (cfg.timeMs / 1000) + ' 秒、鍋 ' + cfg.pots + '、砧板 ' + cfg.boards + '、訂單 ' + cfg.size.join('～') + ' 樣');

        /* 驗證用：solve＝直接完成第一張訂單（分數照算）；wrong＝時間到 */
        api.solve = function () {
            if (phase !== 'play') return;
            var oi2 = -1;
            orders.forEach(function (o, i) { if (oi2 < 0 && o && !o.done) oi2 = i; });
            if (oi2 < 0) return;
            potClear(pots[0]);
            orders[oi2].items.forEach(function (id) { potAdd(pots[0], id, true); });
            pots[0].state = 'done'; pots[0].t = 0;
            serve(0, oi2);
        };
        api.wrong = function () { api.stopTimer(); timeUp(); };
        api.repaint = function () { pots.forEach(function (p, i) { paintPot(i); }); boards.forEach(function (b, i) { paintBoard(i); }); };   /* 驗證用：直接改了鍋子、砧板的狀態之後重畫 */
    }

    /* ═══ ④ 背景主題：米色磁磚廚房（純色＋咖啡色線，不用漸層陰影）═══ */
    var SKIN = {
        ink: 'dark', flat: true,
        bg: function (x, W, H) {
            var S = Skin;
            S.tiles(x, 0, 0, W, H, '#fdf4e1', 56, '#f3e6c8');
            x.fillStyle = '#f7e8cb'; x.fillRect(0, H - 262, W, 262);                  /* 食材區的桌面 */
            x.fillStyle = '#d9b98a'; x.fillRect(0, H - 266, W, 5);
        }
    };

    function mount(root, ctx) {
        Reaction.emojiPng.whenReady(root, function () {          /* 圖案載好才開始（限時遊戲，空白的圖不公平）；食材圖在第二張圖集，所以第三個參數 true */
            kit.run(root, ctx, {
                id: ID, G: G, maxLevel: MAX_LEVEL, goodAt: 6, stageClass: 'chef-stage',
                numText: function (v) { return v + ' 關'; },
                rating: rating,
                lines: function (S) { return ['通過 ' + S.cleared + ' 關']; },
                setup: setup
            });
        }, true);
    }

    /* ═══ ⑤ 登記遊戲 ═══ */
    var G = {
        skin: SKIN,
        id: ID,
        name: '糊塗廚娘',
        rule: '照著最上面的訂單做菜賺分數。有菜刀記號的食材要**先拖到砧板切塊**，其他的**直接拖進鍋子**。下鍋就自己煮，煮好後**把鍋子拖到訂單上**出菜，放太久會燒焦。沒切就下鍋，整鍋報廢；送錯菜或還沒熟，客人給差評扣分；不用切的拿去切、把東西拖回食材區丟掉，也要扣分。**限時內達到目標分數**就過關，看你能撐到第幾關。',
        mount: mount,
        score: SCORE,
        test: {
            FOODS: FOODS, FOOD: FOOD, cfgFor: cfgFor, targetFor: targetFor, keyOf: keyOf, rewardOf: rewardOf, makeOrder: makeOrder,
            newPot: newPot, potAdd: potAdd, potClear: potClear, potTick: potTick, judge: judge,
            newBoard: newBoard, boardPut: boardPut, boardClear: boardClear, boardTick: boardTick,
            layoutFor: layoutFor, hitTest: hitTest, rating: rating,
            ORDERS: ORDERS, POT_CAP: POT_CAP, X_MS: X_MS, BAD_REVIEW: BAD_REVIEW, WASTE: WASTE, RAMP_LEVELS: RAMP_LEVELS, MAX_LEVEL: MAX_LEVEL, TARGET: TARGET
        }
    };
    Reaction.register(G);
})();
