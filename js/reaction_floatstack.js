/* ═══════════════════════════════════════════════════════════════════
   reaction_floatstack.js — 秒反應・浮空疊疊樂（玩家意見 2026-12：像重心疊疊樂，但要往上疊、碰到空中的圓形）
   樣式：css/stackfield.css（「疊方塊」系列共用，class 一律以「stackfield-」開頭）
   物理模擬 js/stack_core.js（2D 物理引擎 planck.js）、畫面 js/stack_ui.js，跟重心疊疊樂共用。
   ───────────────────────────────────────────────────────────────────
   【玩法（玩家意見 2026-12 改版：目標從「碰到全部圓形」改成「疊到終點」）】
   天花板虛線的下緣、畫面最左邊或最右邊（每一關隨機）有一個橘色的「終」圓圈：讓停下來的方塊碰到它就過關；次數用完就結束。
   「終」就在天花板底下，所以方塊停穩之後只要已經碰到「終」，就不再判斷「超過天花板」（不然碰到終點的塔一定頂到天花板、一定算失敗）。
   【次數不夠直接疊上去（V1.72）】開局的次數＝「從地板直排疊到終要幾塊」再扣掉 SHORT 塊，所以一定要順路碰圓圈加次數。
   盤面上固定在空中、不會動的圓圈有三種（碰到一次就生效）：
     · 藍色數字：次數加上那個數字；· 綠色 ×2／×3：剩下的次數翻倍（用最後一次碰到＝0×2＝0）；
     · 紅色負數（第 NEG_FROM 關起）：扣次數。同一次放下碰到好幾個時，先加、再乘、最後扣。
   圓圈不一定要碰，也可以當踏腳石往上疊。標題列的「穿過圓圈」（玩家意見 2026-12 測試新玩法，預設不勾）勾起來，圓圈就沒有實體：
   方塊穿得過去、不能踩，停穩後跟圓圈重疊一樣算碰到（下落途中穿過不算，不然從上面丟就能吃到）。
   只有「整塊滑出畫面」或「超過天花板」的方塊才浪費掉、從盤面上拿掉；歪著、倒下、斜靠著都留在盤面上（可以拿來疊）。
   （玩家意見 V1.63：以前用傾斜角度判定滑落，斜靠在方塊和圓形上卻被拿掉，很不合理。）
   【牆面】畫面左右兩側各有一道牆擋著方塊、避免滑出畫面：第 1 關牆一路高到天花板虛線，越後面越矮，第 RAMP_LEVELS（30）關起牆高是 0（沒有牆，增加難度）。
   標題列「第 N 關」後面有「開啟牆面」勾選框，預設開啟；玩家可以在放下方塊之前自己關掉（整個遊戲共用，換關也記得）。
   考的是重心、物理與穩定度，不是考從上面對準：等著放下的方塊左右兩邊各畫一條虛線到畫面下緣。
   每一塊限時 TIME_S 秒，時間到就放在目前的位置。成績＝通過幾關。
   ───────────────────────────────────────────────────────────────────
   【出題（玩家意見 2026-12：不必先模擬到保證解得出來，玩家自己會想辦法）】
   「終」圓圈：左右隨機選一邊，貼著畫面邊緣、頂端貼著天花板虛線下緣。
   其餘的浮空圓圈（踏腳石）直接照規則擺，不做藍圖、不用物理引擎試放：
   1. 高度：從「最低位置」CIRCLE_LOW 到天花板下面一層，平分成幾段（幾個圓圈就幾段），每段放一個。
   2. 左右（玩家意見 V1.72：兩個圓圈太近，可以直接從上面投一塊架在上面，跳過「從地板往上堆」）：
      任兩個圓圈要嘛幾乎上下對齊（上下至少 COLUMN_DY）、要嘛圓心距離至少 reach（最寬方塊＋圓圈直徑＋REACH_PAD），一塊方塊架不住；
      有牆時圓圈跟牆中間要嘛貼著、要嘛寬過一塊方塊的對角線。
      玩家意見 2026-12：以前排在固定的「直欄」、最左最右兩欄貼邊，結果圓圈大多擠在兩側。現在整個寬度隨機抽、中間優先（EDGE_SHARE）。
   3. 最低的那個一定是藍色（加次數）；其餘的種類隨機分配。
   發給玩家的方塊是隨機的長方形、梯形、三角形（前 NO_TRI_FIRST 塊不發三角形，底座才好打）。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    /* 新手導讀：整個檔案包在 (function () { ... })(); 裡（叫「立即執行函式」），裡面的變數都是這個檔案私有的，不會跟別的遊戲檔案的同名變數打架。
       檔案由上往下大致分成：① 參數區（標題寫著可以自己調整的參數：難度、秒數、文字大多在這）；② 純函式（只做計算、不碰畫面：出題、判斷對錯，單元測試直接測它們）；③ 畫面（mount 是進場、setup 是每一關開始時呼叫，負責把畫面建出來並處理點擊）。
       最後的 Reaction.register(G) 把這款遊戲「登記」給選單（沒有這行，選單就看不到它）。'use strict' 是嚴格模式：打錯變數名稱會直接報錯，而不是默默建立新變數。
       這款遊戲的代號是 'floatstack'：選單、成績、存檔都靠它。 */
    'use strict';

    var ID = 'floatstack';                              /* 這款遊戲的代號：選單、成績、存檔都用它 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 90 };  /* 成績規格：better（max＝越大越好）、decimals 小數位數、format 顯示格式、label 名稱、min／max 合理範圍（超出範圍的成績不會送排行榜） */
    var kit = Reaction.kit;                             /* kit：闖關遊戲共用的工具箱 */

    /* ═══ 可以自己調的參數 ═══ */
    var SHORT = [2, 4];                         /* 開局次數比「直排疊到終需要的塊數」少幾塊：第 1 關 → 到頂 */
    var MIN_START = 5;                          /* 開局次數至少幾次 */
    var TIME_S = 45;                            /* 每一塊的時間限制（秒）：時間到就放在目前的位置 */
    var RAMP_LEVELS = 30;                       /* 第幾關起難度到頂 */
    var MAX_LEVEL = 90;                         /* 最後一關：過了第 90 關就算全破（也是成績的上限） */
    var BLOCK_H = 40;                           /* 方塊高度（px） */
    var TRAP_TOP = 0.5;                         /* 梯形的頂寬是底寬的幾倍 */
    var CIRCLES = [3, 12];                       /* 浮空圓圈幾個（含三種）：第 1 關 → 到頂 */
    var CIRCLE_LOW = [2, 3];                    /* 浮空圓圈的最低位置：圓心離地至少幾「層」（1 層＝BLOCK_H，40px；可以用小數）：第 1 關 → 到頂 */
    var REACH_PAD = 20;                         /* 不是上下對齊的兩個圓圈，圓心距離至少＝最寬方塊＋圓圈直徑＋這麼多 px */
    var COLUMN_DY = 60;                         /* 上下對齊的兩個圓圈，上下至少相距幾 px */
    var COLUMN_JITTER = 6;                      /* 左右差幾 px 的兩倍以內算「上下對齊」 */
    var EDGE_SHARE = 0.12;                      /* 每個圓圈有幾成機率先試「貼著畫面左右邊」的位置（其餘優先放中間） */
    var OPEN_INSET = 20;                        /* 沒有牆的關卡，最左、最右兩欄往內縮幾 px（貼邊的話，靠邊的方塊一碰就滑出畫面） */
    var W_MIN = [60, 30], W_MAX = [120, 70];   /* 方塊寬度範圍（px）：[第 1 關, 到頂]，越後面越窄 */
    var TRAP_P = [0.15, 0.3];                   /* 梯形的比例（發給玩家的方塊）：第 1 關 → 到頂 */
    var TRI_P = [0.08, 0.22];                   /* 三角形的比例：第 1 關 → 到頂（三角形上面很難再疊東西） */
    var WALL = [1, 0];                          /* 左右牆面的高度（占疊塔區高度的比例）：第 1 關 → 到頂。1＝一路高到天花板虛線，0＝沒有牆（第 RAMP_LEVELS 關起） */
    var GOAL_R = BLOCK_H / 2 + 3;               /* 「終」圓圈的半徑（px）：比踏腳圓形大一點，一眼就看得到 */
    var GOAL_GAP = 2;                           /* 「終」圓圈離畫面左右邊、離天花板虛線各留幾 px */
    var BONUS_MIN = 3, BONUS_MAX = 6;           /* 藍色圓圈加幾次 */
    var MULTS = [1, 2];                         /* 綠色 ×2／×3 圓圈幾個：第 1 關 → 到頂 */
    var X3_P = 0.3;                             /* 綠色圓圈是 ×3 的機率（其餘是 ×2） */
    var NEG_FROM = 11;                          /* 第幾關起出現紅色負數圓圈 */
    var NEGS = [1, 4];                          /* 紅色圓圈幾個：第 NEG_FROM 關 → 到頂 */
    var PENALTY_MIN = 2, PENALTY_MAX = 4;       /* 紅色圓圈扣幾次 */
    var BAR_MAX = 30;                           /* 步數橫條最多畫幾格（次數翻倍後可能很多，超過就畫滿） */
    var FRICTION = 0.35;                        /* 方塊的摩擦係數：越小越滑（V1.68 玩家要更平滑；重心疊疊樂是 0.6） */
    var GOAL_KEEP = 150;                        /* 「終」附近這個半徑內（px）不放踏腳圓圈，免得一塊方塊直接搭過去 */
    var NO_TRI_FIRST = 2;                       /* 每一關的前幾塊不發三角形 */
    var CIRCLE_R = BLOCK_H / 2 - 1;             /* 圓形半徑（比一層的一半小 1px） */
    var CIRCLE_SIDE = 0;                        /* 圓圈離畫面左右邊至少幾 px（0＝貼著牆） */
    var CIRCLE_SPACE = 6;                       /* 任兩個圓形之間至少空幾 px */
    var PLACE_TRIES = 160;                      /* 擺不下（會重疊）時，同一個圓形最多重抽幾次左右位置 */
    var LAYOUT_TRIES = 30;                      /* 有圓形擠不下時，整關最多重排幾次 */
    var PREVIEW_H = 60;                         /* 上方預覽區的高度（px） */
    var BAR_H = 56;                             /* 橫桿區高度（px） */
    var BELOW_H = 78;                           /* 橫桿以外下方要留的高度（px）：矮版「放下」鈕＋地板＋間距 */
    var END_DELAY_MS = 1100;                    /* 過關或失敗後，看一下盤面再往下走（毫秒） */
    var passOn = false;                         /* 「穿過圓圈」勾選框的狀態（玩家意見 2026-12 測試新玩法）：預設不勾；勾了圓圈沒有實體，停穩後重疊一樣算碰到 */
    var wallOn = true;                          /* 「開啟牆面」勾選框的狀態：整個遊戲共用，預設開啟；玩家改了，換關之後也維持（不存檔，重開遊戲回到預設開啟） */
    var BG = { from: 0, type: 'dots', diff: [3, 6], width: 40, move: 'all', speed: 16 };  /* 干擾用的動態背景（js/reaction_bgstripe.js）；from: 0 ＝ 不用 */

    /* ═══ 純函式（也給 Node 測試用）═══ */
    function ramp(level, pair) { return kit.ramp(level, pair[0], pair[1], RAMP_LEVELS); }  /* kit.ramp：讓數值隨關卡線性變化 */
    /* 這一關的難度參數 */
    function paramsFor(level) {
        return {
            circles: Math.round(ramp(level, CIRCLES)),
            low: ramp(level, CIRCLE_LOW) * BLOCK_H,     /* 最低的圓心高度（px） */
            reach: Math.round(ramp(level, W_MAX)) + 2 * CIRCLE_R + REACH_PAD,   /* 兩欄圓圈至少相距幾 px */
            mults: Math.round(ramp(level, MULTS)),
            negs: level < NEG_FROM ? 0 : Math.round(kit.ramp(level - NEG_FROM + 1, NEGS[0], NEGS[1], RAMP_LEVELS - NEG_FROM + 1)),
            short: Math.round(ramp(level, SHORT)),
            wMin: Math.round(ramp(level, W_MIN)), wMax: Math.round(ramp(level, W_MAX)),
            trapP: ramp(level, TRAP_P), triP: ramp(level, TRI_P),
            wall: ramp(level, WALL)                     /* 牆高占疊塔區高度的比例（0～1） */
        };
    }
    /* 牆高（px）：比例 × 疊塔區高度。第 1 關剛好到天花板虛線，到頂的關卡是 0 */
    function wallPx(p, ZH) { return Math.round(Math.max(0, Math.min(1, p.wall)) * ZH); }
    /* 「終」圓圈：左右隨機選一邊，貼著畫面邊緣、頂端貼著天花板虛線下緣；side＝'left'／'right' */
    function makeGoal(W, ZH, rand) {
        rand = rand || Math.random;
        var left = rand() < 0.5;
        return { x: left ? GOAL_R + GOAL_GAP : W - GOAL_R - GOAL_GAP, y: ZH - GOAL_R - GOAL_GAP, r: GOAL_R, side: left ? 'left' : 'right' };
    }
    function piece(kind, w, rand) { return { kind: kind, w: Math.round(w), h: BLOCK_H, hue: Math.round((rand || Math.random)() * 360) }; }
    /* 發一塊隨機方塊；noTri＝這一塊不可以是三角形 */
    function makePiece(level, rand, noTri) {
        rand = rand || Math.random;
        var p = paramsFor(level), r = rand(), kind = r < p.triP ? 'tri' : (r < p.triP + p.trapP ? 'trap' : 'rect');
        if (noTri && kind === 'tri') kind = 'rect';
        return piece(kind, kit.randInt(p.wMin, p.wMax, rand), rand);  /* kit.randInt(最小, 最大, rand)：隨機整數 */
    }
    /* 這個位置可不可以放一個圓圈：跟每一個已經放好的圓圈，不是「幾乎上下對齊、上下至少 COLUMN_DY」（一塊方塊只搆得到上面那個），
       就是「圓心距離至少 p.reach」（比一塊方塊兩頭搆得到的距離還遠，架不住）。goal＝「終」圓圈，不可以靠近它 */
    function fits(circles, x, y, p, goal) {
        if (goal && Math.hypot(goal.x - x, goal.y - y) < GOAL_KEEP) return false;
        return circles.every(function (c) {
            var dx = Math.abs(c.x - x), dy = Math.abs(c.y - y);
            return (dx <= 2 * COLUMN_JITTER && dy >= COLUMN_DY) || Math.hypot(dx, dy) >= p.reach;
        });
    }
    /* 左右可以放的範圍：edge＝貼邊的兩個位置（沒有牆的關卡往內縮 OPEN_INSET），in＝中間區。
       有牆的時候，圓圈跟牆中間要嘛沒有縫（貼邊）、要嘛寬到一塊方塊卡不住（一塊方塊最長的對角線以上） */
    function xRange(p, W) {
        var edge = CIRCLE_R + CIRCLE_SIDE + (p.wall > 0 ? 0 : OPEN_INSET);
        var inner = p.wall > 0 ? Math.ceil(CIRCLE_R + Math.hypot(p.wMax, BLOCK_H)) : edge;
        return { edge: [edge, W - edge], inner: [inner, W - inner] };
    }
    /* 擺一次圓圈（由低到高）；擠不下的那一個會少放。高度：最低位置到天花板下一層平分成幾段，每段一個。
       左右（玩家意見 2026-12：以前圓圈大多貼在螢幕兩側、中間很少）：整個寬度隨機抽，中間區優先；
       只有 EDGE_SHARE 的機率先試貼邊，或中間真的擠不下才貼邊。 */
    function layout(p, W, ZH, rand, goal, columns) {
        var n = p.circles;
        var top = ZH - BLOCK_H;                         /* 最高的圓心高度：天花板下面一層 */
        var low = Math.min(p.low, top - 2 * CIRCLE_R);  /* 畫面很矮時，最低位置往下調 */
        var band = (top - low) / n, xr = xRange(p, W);
        var circles = [];
        /* columns：整片隨機擠不下時的退路——圓圈只放在幾條間隔 reach 的直欄上，塞得最滿 */
        var cols = null;
        if (columns) {
            var span = xr.edge[1] - xr.edge[0], m = Math.floor(span / p.reach) + 1, slack = span - (m - 1) * p.reach, shift = rand() * slack;
            cols = [];
            for (var c = 0; c < m; c++) cols.push(Math.round(c === 0 ? xr.edge[0] : (c === m - 1 ? xr.edge[1] : xr.edge[0] + c * p.reach + shift)));
        }
        for (var i = 0; i < n; i++) {
            var wantEdge = rand() < EDGE_SHARE;
            for (var t = 0; t < PLACE_TRIES; t++) {
                var y = Math.round(low + band * (i + rand())), x;
                var side = rand() < 0.5 ? 0 : 1;
                if (cols) x = kit.pick(cols, rand);
                else if (wantEdge && t < 4) x = xr.edge[side];
                else if (t < PLACE_TRIES * 0.6) x = Math.round(kit.randFloat(xr.inner[0], xr.inner[1], rand));
                else if (t < PLACE_TRIES * 0.85 && circles.length) x = kit.pick(circles, rand).x;     /* 疊在某個圓圈的正上方 */
                else x = xr.edge[side];
                if (x < xr.edge[0] || x > xr.edge[1] || !fits(circles, x, y, p, goal)) continue;
                circles.push({ x: x, y: y, r: CIRCLE_R });
                break;
            }
        }
        return circles;
    }
    /* 分配三種圓圈：type＝'add'（加 n 次）、'mul'（剩下次數 ×n）、'sub'（扣 n 次）。最低的那個一定是 'add' */
    function assignKinds(circles, p, rand) {
        rand = rand || Math.random;
        var rest = circles.length - 1, kinds = [], i;
        var m = Math.min(p.mults, rest), g = Math.min(p.negs, rest - m);
        for (i = 0; i < rest; i++) kinds.push(i < m ? 'mul' : (i < m + g ? 'sub' : 'add'));
        kit.shuffle(kinds, rand);
        circles.forEach(function (c, k) {
            c.type = k === 0 ? 'add' : kinds[k - 1];
            c.n = c.type === 'mul' ? (rand() < X3_P ? 3 : 2) : (c.type === 'sub' ? kit.randInt(PENALTY_MIN, PENALTY_MAX, rand) : kit.randInt(BONUS_MIN, BONUS_MAX, rand));
        });
        return circles;
    }
    /* 圓圈上寫的字 */
    function labelOf(c) { return c.type === 'mul' ? '×' + c.n : (c.type === 'sub' ? '-' + c.n : String(c.n)); }
    /* 一次放下碰到的圓圈怎麼算次數：先加、再乘、最後扣，最少 0。回傳 { left, add, mul, sub } */
    function applyHits(left, hits) {
        var add = 0, mul = 1, sub = 0;
        hits.forEach(function (c) { if (c.type === 'mul') mul *= c.n; else if (c.type === 'sub') sub += c.n; else add += c.n; });
        return { left: Math.max(0, (left + add) * mul - sub), add: add, mul: mul, sub: sub };
    }
    /* 開局次數：從地板直排疊到碰得到「終」需要幾塊，再扣掉 p.short 塊（畫面高度不同，需要的塊數也不同） */
    function startBlocks(ZH, p) {
        var need = Math.ceil((ZH - GOAL_GAP - 2 * GOAL_R - Reaction.stackPhys.CFG.TOUCH_TOL) / BLOCK_H);
        return Math.max(MIN_START, need - p.short);
    }
    /* 出一關：回傳 { circles:[{x,y,r,type,n}]（踏腳圓圈，由低到高）, goal:{x,y,r,side}（「終」圓圈）, wall（牆高 px）, start（開局次數）, params }。有圓圈擠不下就整關重排，取放得最多的那一次 */
    function makeLevel(level, W, ZH, rand) {
        rand = rand || Math.random;                     /* 沒有傳亂數函式就用 Math.random（測試時可以傳固定的亂數） */
        var p = paramsFor(level), best = null, goal = makeGoal(W, ZH, rand);
        for (var t = 0; t < LAYOUT_TRIES * 2 && (!best || best.length < p.circles); t++) {
            var circles = layout(p, W, ZH, rand, goal, t >= LAYOUT_TRIES);   /* 前半整片隨機抽；還放不滿才改用直欄 */
            if (!best || circles.length > best.length) best = circles;
        }
        return { circles: assignKinds(best, p, rand), goal: goal, wall: wallPx(p, ZH), start: startBlocks(ZH, p), params: p };
    }
    /* 結算畫面的評語：依成績回傳一句話 */
    function rating(n) {
        if (n >= 20) return '空中建築大師！';
        if (n >= 12) return '疊得又高又穩！';
        if (n >= 7) return '不錯喔！';
        if (n >= 3) return '再接再厲！';
        return '先把底座打寬，一層一層往上疊，再試一次！';
    }

    /* mount：選單按下這款遊戲時會呼叫它。把「闖關」的流程（第幾關、過關、失敗、結算、最佳紀錄）交給共用骨架 kit.run，我們只提供 setup（每一關怎麼畫）、rating（評語）等小零件。 */
    function mount(root, ctx) {
        kit.run(root, ctx, {
            id: ID, G: G, maxLevel: MAX_LEVEL, goodAt: 5, steps: true,   /* steps：時間橫條下面再放一條「還能放幾塊」的橫條 */
            numText: function (v) { return v + ' 關'; },
            rating: rating,
            lines: function (S) { return ['通過 ' + S.cleared + ' 關']; },
            stageClass: 'stackfield-stage floatstack-stage',
            setup: setup
        });
    }

    /* setup(api)：每一關開始時呼叫一次，負責出題並把這一關的畫面建出來。api 是共用骨架給的工具：api.stage（這一關的畫面容器）、api.level（第幾關）、
       api.after（延遲執行，換關後自動作廢）、api.timer（倒數計時）、api.pass／api.fail（過關／失敗）。 */
    function setup(api) {
        var stage = api.stage, level = api.level;       /* stage：這一關的畫面容器；level：現在是第幾關 */
        kit.bgStripe(stage, api.my, level, BG);
        var SP = Reaction.stackPhys, SU = Reaction.stackUI;
        var W = stage.clientWidth || 472, H = stage.clientHeight || 640;
        var ZH = Math.max(240, H - PREVIEW_H - BAR_H - BELOW_H);        /* 疊塔區高度：扣掉預覽、橫桿、「放下」鈕、地板與間距 */
        var q = makeLevel(level, W, ZH, api.rand), goal = q.goal;
        function curWall() { return wallOn ? q.wall : 0; }               /* 現在牆的高度：勾選框沒勾就是 0 */
        var sim = SP.create({ W: W, ZH: ZH, trapTop: TRAP_TOP, outLimit: 1, wallH: curWall(), friction: FRICTION, solidCircles: !passOn });   /* outLimit 1＝整塊滑出畫面才算掉了；wallH＝兩側牆高 */
        var f = SU.field(api, { W: W, ZH: ZH, previewH: PREVIEW_H, trapTop: TRAP_TOP, guide: 'edges', noCeil: true, art: ART });
        var fxOn = !!window.Skin; if (fxOn) { Skin.fx().clear(); ART.land = function (spec, cx, y) { var o = Skin.sv(f.svg); Skin.fx().burst('puff', o.x + cx * o.k, o.y + (y + spec.h / 2) * o.k, { n: 8, w: spec.w * o.k, cs: ['#f3e3c2', '#e0c79c'], s: [7, 13], v: [20, 90], g: -20, life: [0.3, 0.6] }); Skin.fx().burst('leaf', o.x + cx * o.k, o.y + y * o.k, { n: 3, cs: ['#79b356', '#a4cf6c'], s: [8, 13], v: [60, 180], g: 240, life: [0.6, 1.1] }); }; }
        /* 松鼠爬樹的路線：從地面出發，一塊一塊踩著木板上去，最後跳到橡果旁邊（座標：svg 裡的 x、y） */
        function climbPath() {
            var SPh = Reaction.stackPhys, bs = sim.blocks.map(function (b) { return { x: b.x, y: SPh.topOf(b, TRAP_TOP) }; }).sort(function (a, b) { return a.y - b.y; }), d = goal.side === 'left' ? 1 : -1, path = [{ x: goal.x + d * 150, y: f.sy(0) }], last = 0;
            bs.forEach(function (b) { if (b.y > last + 26 && b.y < goal.y + goal.r + 10) { last = b.y; path.push({ x: b.x, y: f.sy(b.y) }); } });
            path.push({ x: goal.x + d * (goal.r + 24), y: Math.min(f.sy(goal.y) + 22, path[path.length - 1].y) }); return path;
        }
        /* 過關表演：松鼠一跳一跳爬上去，站在橡果旁邊開心揮手 */
        function climb() {
            if (!fxOn) return; var P = climbPath(), n = P.length - 1, fx = Skin.fx(), done = false, oL = Skin.sv(f.svg); lion(true, goal.side === 'left' ? 410 : 90, oL.y + f.sy(0) * oL.k);
            fx.play(CLIMB_MS + 1500, function (x, p, t) {
                var o = Skin.sv(f.svg), q = Math.min(1, t / CLIMB_MS) * n, i = Math.min(n - 1, Math.floor(q)), e = Math.min(1, q - i), a = P[i], b = P[i + 1], u = Skin.io(e), jump = Math.sin(Math.min(1, e) * Math.PI) * 34, top = q >= n;
                if (top && !done) { done = true; fx.burst('star', o.x + goal.x * o.k, o.y + f.sy(goal.y) * o.k, { n: 22, cs: ['#ffd84d', '#ffffff', '#f2a65a'], s: [8, 15], v: [140, 400], life: [0.8, 1.4] }); fx.burst('leaf', o.x + goal.x * o.k, o.y + f.sy(goal.y) * o.k, { n: 14, cs: ['#79b356', '#c98a3a'], s: [9, 16], v: [120, 340], g: 260, life: [0.9, 1.6] }); }
                Skin.cast.squirrel(x, o.x + Skin.lerp(a.x, b.x, u) * o.k, o.y + (Skin.lerp(a.y, b.y, u) - (top ? Math.abs(Math.sin(t / 150)) * 7 : jump)) * o.k, 0.62, { mood: 'happy', t: t, face: b.x < a.x ? -1 : 1 });
            });
        }
        /* 失敗：松鼠站在地上抬頭看著橡果哭 */
        function sob() { if (!fxOn) return; var o = Skin.sv(f.svg), d = goal.side === 'left' ? 1 : -1; lion(false, d > 0 ? 410 : 90, o.y + f.sy(0) * o.k); Skin.fx().play(2600, function (x, p, t) { x.globalAlpha = Math.min(1, p * 8); Skin.cast.squirrel(x, o.x + (goal.x + d * 120) * o.k, o.y + f.sy(0) * o.k, 0.66, { mood: 'cry', t: t }); }); }
        f.setWalls(curWall());
        var got = q.circles.map(function () { return false; }), idx = [], goalHit = false;
        /* 「終」只是感應區，沒有實體：方塊不能掛在它上面（V1.68） */              /* 「終」圓圈也是固定的實心圓：方塊可以靠在它上面 */
        var goalIdx = f.addCircle(goal, '終', 'stackfield-circle--goal');
        q.circles.forEach(function (c) { sim.addCircle({ x: c.x, y: c.y, r: c.r }); idx.push(f.addCircle(c, labelOf(c), 'stackfield-circle--' + c.type)); });
        var left = q.start, total = q.start, used = 0, current = null;
        api.info = { q: q, W: W, ZH: ZH };
        console.log('[浮空疊疊樂] 第 ' + level + ' 關：終點在' + (goal.side === 'left' ? '左' : '右') + '邊；牆高 ' + q.wall + 'px；開局 ' + q.start + ' 次；圓圈 ' + q.circles.map(function (c) { return '(' + c.x + ',' + c.y + ')' + labelOf(c); }).join(' '));  /* 主控台印出出題內容，方便除錯 */
        function paintInfo() { api.setInfo('剩 ' + left + ' 次'); }
        function paintSteps() { api.steps(Math.min(total, BAR_MAX), Math.min(left, BAR_MAX)); }  /* 步數橫條：還能放幾塊 */
        paintInfo();

        /* 標題列「第 N 關」後面的「開啟牆面」勾選框（預設開啟）。牆高是 0 的關卡（第 RAMP_LEVELS 關起）沒有牆可開，勾選框變淡、不能按；
           方塊落下的過程中也不能改（改了牆，盤面上靠著牆的方塊會跟著動，要等下一塊放下時才一起算） */
        var wallBox = null;
        if (api.top && api.top.lv) {
            var opt = UI.h('label', { 'class': 'stackfield-wallopt' + (q.wall > 0 ? '' : ' stackfield-wallopt--off') });
            wallBox = UI.h('input', { attrs: { type: 'checkbox' } });
            wallBox.checked = wallOn;
            opt.appendChild(wallBox); opt.appendChild(UI.h('span', { text: '開啟牆面' }));
            api.top.lv.appendChild(opt);
            wallBox.addEventListener('change', function () {
                if (f.locked() || api.over || q.wall <= 0) { wallBox.checked = wallOn; return; }
                wallOn = wallBox.checked;
                sim.setWalls(curWall()); f.setWalls(curWall());
            });
        }
        /* 「穿過圓圈」勾選框（在「開啟牆面」右邊，預設不勾）：一樣只能在放下方塊之前改 */
        var passBox = null;
        function paintPass() { stage.classList.toggle('floatstack-pass', passOn); }
        if (api.top && api.top.lv) {
            var popt = UI.h('label', { 'class': 'stackfield-wallopt' });
            passBox = UI.h('input', { attrs: { type: 'checkbox' } });
            passBox.checked = passOn;
            popt.appendChild(passBox); popt.appendChild(UI.h('span', { text: '穿過圓圈' }));
            api.top.lv.appendChild(popt);
            passBox.addEventListener('change', function () {
                if (f.locked() || api.over) { passBox.checked = passOn; return; }
                passOn = passBox.checked;
                sim.setSolidCircles(!passOn); paintPass();
            });
        }
        paintPass();
        function syncWallBox() {
            if (wallBox) wallBox.disabled = q.wall <= 0 || f.locked() || api.over;
            if (passBox) passBox.disabled = f.locked() || api.over;
        }
        paintSteps();

        function nextPiece() {
            current = makePiece(level, api.rand, used < NO_TRI_FIRST);
            used++;
            f.setPiece(current);
            f.lock(false); syncWallBox();
            api.timer(TIME_S * 1000, function () { drop(); });   /* 時間到：放在目前的位置 */
        }
        function drop() {
            if (f.locked() || api.over) return;
            f.lock(); api.stopTimer(); syncWallBox();
            f.message('');
            left--; paintSteps(); paintInfo();
            Sfx.play('click');                          /* Sfx.play(名稱)：播放音效 */
            var res = SP.drop(sim, current, f.x0(), { removeFallen: true, noCeiling: true });   /* goal：停穩之後碰到「終」圓圈的話，不判斷超過天花板 */
            f.play(res).then(function () {
                sim.commit();
                f.sync(sim.blocks);
                if (res.fallen.length) { f.message('整塊滑出畫面' + '，拿掉 ' + res.fallen.length + ' 塊', 'bad'); Sfx.play('bad'); }
                var hits = [];
                q.circles.forEach(function (c, i) {
                    if (got[i] || !sim.touching(c).length) return;
                    got[i] = true; hits.push(c);
                    f.collect(idx[i], c.type === 'add' ? '+' + c.n : labelOf(c), c.type === 'sub' ? 'stackfield-gain--sub' : '');
                });
                if (hits.length) {
                    var sum = applyHits(left, hits), parts = [];
                    if (sum.add) parts.push('+' + sum.add);
                    if (sum.mul > 1) parts.push('×' + sum.mul);
                    if (sum.sub) parts.push('-' + sum.sub);
                    var worse = sum.left < left;
                    left = sum.left; total = Math.max(total, left);
                    paintSteps();
                    f.message('碰到圓圈 ' + parts.join('、') + '：剩 ' + left + ' 次', worse ? 'bad' : 'ok');
                    Sfx.play(worse ? 'bad' : 'pop');
                }
                paintInfo();
                if (sim.touching(goal).length) {        /* 停穩之後碰到「終」圓圈：過關 */
                    goalHit = true;
                    f.collect(goalIdx, '到終點！');
                    f.message('碰到終點了！', 'ok');
                    Sfx.play('pop');
                    climb(); api.pass({ delay: END_DELAY_MS + (fxOn ? CLIMB_MS : 0) });
                    return;
                }
                if (left <= 0) {
                    f.message('次數用完了', 'bad'); sob();
                    api.fail({ delay: END_DELAY_MS, lines: ['次數用完了', '沒有碰到「終」圓圈'] });  /* api.fail：宣告「失敗」 */
                    return;
                }
                nextPiece();
            });
        }
        f.onDrop(drop);
        nextPiece();
        /* 開場示範：松鼠在地上抬頭看，一串腳印往上跳到橡果 ＝ 把木板一路搭到那裡 */
        if (fxOn) Skin.intro(api.my, 'floatstack', 350, function (fx) {
            var d = goal.side === 'left' ? 1 : -1;
            fx.play(2300, function (x, p, t) { if (f.locked()) return false; var o = Skin.sv(f.svg), gx = o.x + goal.x * o.k, gy = o.y + f.sy(goal.y) * o.k, sx = o.x + (goal.x + d * 150) * o.k, sy0 = o.y + f.sy(0) * o.k, i, n = 9, a = p > 0.88 ? (1 - p) / 0.12 : 1; x.globalAlpha = a * Math.min(1, p * 8); Skin.cast.squirrel(x, sx, sy0, 0.62, { mood: p > 0.55 ? 'happy' : 'wow', t: t, face: d > 0 ? -1 : 1 }); for (i = 1; i <= n; i++) { var q = Skin.seg(p, 0.12 + i * 0.045, 0.2 + i * 0.045), u = i / (n + 1); if (q <= 0) continue; x.globalAlpha = a * q; Skin.circ(x, Skin.lerp(sx, gx, u) + Math.sin(u * Math.PI) * d * 34, Skin.lerp(sy0 - 60, gy + 20, u), 5.5); x.fillStyle = '#ffffff'; x.fill(); x.strokeStyle = '#b9702f'; x.lineWidth = 2; x.stroke(); } var r = Skin.seg(p, 0.6, 0.95); if (r > 0) { x.globalAlpha = a * (1 - r); Skin.circ(x, gx, gy, 26 + r * 30); x.strokeStyle = '#f08a2c'; x.lineWidth = 5; x.stroke(); } });
        });
        if (level === 1 && kit.once('floatstack.hint')) f.dragHint('拖曳決定位置，把方塊疊到「終」');  /* 操作提示：只在第一次進遊戲時 */

        /* 驗證用：solve 直接算碰到「終」而過關；wrong 把方塊數用到只剩 1 塊、放到最邊邊，直接結束 */
        api.solve = function () {
            if (api.over || f.locked()) return;
            f.lock(); api.stopTimer(); syncWallBox();
            goalHit = true; f.collect(goalIdx, '到終點！');
            climb(); api.pass({ delay: END_DELAY_MS + (fxOn ? CLIMB_MS : 0) });
        };
        api.wrong = function () { if (api.over || f.locked()) return; left = 1; f.setX0(0); drop(); };
        api.state = function () { return { left: left, total: total, used: used, got: got.slice(), goalHit: goalHit, wall: curWall() }; };
        api.field = f;
        api.sim = sim;
    }

    /* ═══ 主題外觀（V1.73）：小松鼠的樹屋路 ═══
       方塊變成木板，一層一層搭上去；「終」是一顆橡果。過關時小松鼠踩著木板跳上去，站在橡果旁邊。 */
    var SKIN = {
        ink: 'dark', flat: true,
        bg: function (x, W, H) {
            var S = Skin; x.fillStyle = '#edf6dc'; x.fillRect(0, 0, W, H);
            x.fillStyle = '#e3efcc'; [[60, 34], [176, 20], [300, 40], [418, 26]].forEach(function (q) { x.fillRect(q[0], 0, q[1], H); });          // 遠方的樹幹：很淡的直條
            S.side(function () { [[8, 134, 0.5], [40, 120, 0.9], [4, 168, 0.1], [W - 8, 134, 2.6], [W - 40, 120, 2.2], [W - 4, 168, 3]].forEach(function (q) { S.leaf(x, q[0], q[1], 1.15, q[2], '#6fae58'); }); });          // 只在兩個角落留幾片葉子
        }
    };
    /* 木板：把方塊的底色換成木頭色，再疊上年輪木紋 */
    function plankGrain(x, w, h) { x.strokeStyle = '#c98f4e'; x.lineWidth = 2.4; x.lineCap = 'round'; [[8, 13, 58], [84, 13, 128], [40, 27, 112]].forEach(function (q) { x.beginPath(); x.moveTo(q[0], q[1]); x.lineTo(q[2], q[1]); x.stroke(); }); }          // 木板：幾道短短的木紋線
    var ART = {
        block: function (g, spec, pts) {
            g.firstChild.style.fill = 'hsl(' + (33 + spec.hue % 8) + ',' + (72 + spec.hue % 10) + '%,' + (66 + spec.hue % 8) + '%)';
            Reaction.kit.svg('polygon', { 'class': 'floatstack-grain', points: pts, fill: Skin.pat('floatstack-plank', 140, 40, plankGrain, { x: -70, y: -20 }) }, g);
        },
        circle: function (g, cx, cy, r, cls) {
            if (cls.indexOf('goal') >= 0) { var im = Skin.img(g, 'floatstack-acorn', cx - r, cy - r, r * 2, r * 2, function (x, w) { Skin.cast.acorn(x, w / 2, w / 2 - 1.5, w / 80, 0.12); }, 4); g.insertBefore(im, g.firstChild.nextSibling); return; }          /* 橡果縮在圓圈裡：圓圈的邊就是真正「碰到」的範圍，不能畫得比它大 */
            Reaction.kit.svg('ellipse', { 'class': 'floatstack-gloss', cx: cx - r * 0.28, cy: cy - r * 0.42, rx: r * 0.42, ry: r * 0.24, transform: 'rotate(-24 ' + (cx - r * 0.28) + ' ' + (cy - r * 0.42) + ')' }, g);
        },
        knob: function () { return Skin.sprite('floatstack-knob', 48, 48, function (x) { var S = Skin; S.circ(x, 24, 24, 20); S.box(x, '#ffd98f', 5); x.strokeStyle = S.INK; x.lineWidth = 4.5; x.lineCap = x.lineJoin = 'round'; [-1, 1].forEach(function (d) { x.beginPath(); x.moveTo(24 + d * 6, 17); x.lineTo(24 + d * 12, 24); x.lineTo(24 + d * 6, 31); x.stroke(); }); }, 3); }
    };
    var CLIMB_MS = 1900;                    // 過關時松鼠爬上去要幾毫秒
    /* 吉祥物舞獅：松鼠是主角、在「終」那一邊；舞獅站在另一邊的地上加油 */
    function lion(pass, px, foot) {
        if (!window.Skin || !window.Mascot) return;
        Reaction.kit.ownLion(Skin.fx(), { x: px, y: foot, h: 170, moods: ['yeah'] });
    }
    /* ═══ 主題外觀結束 ═══ */

    /* 遊戲登記資料：id 代號、name 選單上的名稱、rule 玩法說明（**包起來的是粗體重點）、mount 進場函式、score 成績規格、test 給單元測試用的內部函式。 */
    var G = {
        skin: SKIN,                       // 主題外觀（背景與文字顏色；js/skin.js）
        id: ID,
        name: '浮空疊疊樂',
        rule: '拖曳下方的橫桿決定方塊的左右位置，按「放下」就照真實物理掉落。把方塊一層層疊高，**讓停下來的方塊碰到「終」圓圈**（在上方的最左邊或最右邊）就過關；「終」只是感應區，撐不住方塊。**開局次數比直排疊到「終」需要的少**，要順路碰圓圈：藍色數字加次數，綠色 ×2／×3 把剩下的次數翻倍（用最後一次碰到還是 0），紅色負數扣次數（第 ' + NEG_FROM + ' 關起）。固定在空中的圓圈可以當踏腳石，但彼此隔得很開，不能從上面直接架上去；勾選標題列的「穿過圓圈」，圓圈就不擋方塊（停穩後跟圓圈重疊一樣算碰到）。歪著、斜靠著都沒關係，**整塊滑出畫面才浪費掉**，次數用完就結束。兩側牆面擋著方塊，越後面越矮，第 ' + RAMP_LEVELS + ' 關起沒有牆，標題列的「開啟牆面」可以自己關掉。方塊兩側的虛線幫你看清楚寬度，每一塊限時 ' + TIME_S + ' 秒，時間到就放在目前的位置。',
        mount: mount,
        score: SCORE,
        /* test：把內部函式與參數交給單元測試（test/reaction/ 底下的 t_*.js）使用，遊戲本身不會用到。 */
        test: {
            paramsFor: paramsFor, makeLevel: makeLevel, makePiece: makePiece, fits: fits, xRange: xRange, assignKinds: assignKinds, labelOf: labelOf, applyHits: applyHits, startBlocks: startBlocks, rating: rating, makeGoal: makeGoal, wallPx: wallPx,
            WALL: WALL, GOAL_R: GOAL_R, GOAL_GAP: GOAL_GAP,
            SHORT: SHORT, MIN_START: MIN_START, TIME_S: TIME_S, RAMP_LEVELS: RAMP_LEVELS, MAX_LEVEL: MAX_LEVEL, BLOCK_H: BLOCK_H, TRAP_TOP: TRAP_TOP,
            CIRCLES: CIRCLES, CIRCLE_LOW: CIRCLE_LOW, COLUMN_DY: COLUMN_DY, COLUMN_JITTER: COLUMN_JITTER, REACH_PAD: REACH_PAD, EDGE_SHARE: EDGE_SHARE, NEG_FROM: NEG_FROM, NEGS: NEGS, MULTS: MULTS, PENALTY_MIN: PENALTY_MIN, PENALTY_MAX: PENALTY_MAX, CIRCLE_R: CIRCLE_R, CIRCLE_SIDE: CIRCLE_SIDE, CIRCLE_SPACE: CIRCLE_SPACE, OPEN_INSET: OPEN_INSET,
            BONUS_MIN: BONUS_MIN, BONUS_MAX: BONUS_MAX, NO_TRI_FIRST: NO_TRI_FIRST, PREVIEW_H: PREVIEW_H, FRICTION: FRICTION, GOAL_KEEP: GOAL_KEEP
        }
    };
    /* 把這款遊戲登記給選單（沒有這行，選單就看不到它） */
    Reaction.register(G);
})();
