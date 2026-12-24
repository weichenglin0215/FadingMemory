/* ═══════════════════════════════════════════════════════════════════
   reaction_floatstack.js — 秒反應・浮空疊疊樂（玩家意見 2026-12：像重心疊疊樂，但要往上疊、碰到空中的圓形）
   樣式：css/stackfield.css（「疊方塊」系列共用，class 一律以「stackfield-」開頭）
   物理模擬 js/stack_core.js（2D 物理引擎 planck.js）、畫面 js/stack_ui.js，跟重心疊疊樂共用。
   ───────────────────────────────────────────────────────────────────
   【玩法（玩家意見 2026-12 改版：目標從「碰到全部圓形」改成「疊到終點」）】開局有 START_BLOCKS（10）塊可以放。
   天花板虛線的下緣、畫面最左邊或最右邊（每一關隨機）有一個橘色的「終」圓圈：讓停下來的方塊碰到它就過關；方塊用完就結束。
   「終」就在天花板底下，所以方塊停穩之後只要已經碰到「終」，就不再判斷「超過天花板」（不然碰到終點的塔一定頂到天花板、一定算失敗）。
   盤面上還有幾個固定在空中、不會動的圓形（上面寫著數字）：不一定要碰，但可以當踏腳石往上疊，碰到還會多拿到圓形上那麼多塊。
   只有「整塊滑出畫面」或「超過天花板」的方塊才浪費掉、從盤面上拿掉；歪著、倒下、斜靠著都留在盤面上（可以拿來疊）。
   （玩家意見 V1.63：以前用傾斜角度判定滑落，斜靠在方塊和圓形上卻被拿掉，很不合理。）
   【牆面】畫面左右兩側各有一道牆擋著方塊、避免滑出畫面：第 1 關牆一路高到天花板虛線，越後面越矮，第 RAMP_LEVELS（30）關起牆高是 0（沒有牆，增加難度）。
   標題列「第 N 關」後面有「開啟牆面」勾選框，預設開啟；玩家可以在放下方塊之前自己關掉（整個遊戲共用，換關也記得）。
   考的是重心、物理與穩定度，不是考從上面對準：等著放下的方塊左右兩邊各畫一條虛線到畫面下緣。
   每一塊限時 TIME_S 秒，時間到就放在目前的位置。成績＝通過幾關。
   ───────────────────────────────────────────────────────────────────
   【出題（玩家意見 2026-12：不必先模擬到保證解得出來，玩家自己會想辦法）】
   「終」圓圈：左右隨機選一邊，貼著畫面邊緣、頂端貼著天花板虛線下緣。
   其餘的浮空圓形（踏腳石）直接照規則擺，不做藍圖、不用物理引擎試放：
   1. 高度：從「最低位置」CIRCLE_LOW 到天花板下面一層，平分成幾段（幾個圓形就幾段），每段放一個，
      所以一定有圓形在低處、也一定有圓形在高處。
   2. 左右：由低到高依序擺，每一個跟前一個的左右距離至少 CIRCLE_DX；圓形彼此不重疊。
   3. 圓形上的數字（獎勵塊數）在 BONUS_MIN～BONUS_MAX 之間隨機。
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
    var START_BLOCKS = 10;                      /* 每一關開局可以放幾塊 */
    var TIME_S = 45;                            /* 每一塊的時間限制（秒）：時間到就放在目前的位置 */
    var RAMP_LEVELS = 30;                       /* 第幾關起難度到頂 */
    var MAX_LEVEL = 90;                         /* 最後一關：過了第 90 關就算全破（也是成績的上限） */
    var BLOCK_H = 40;                           /* 方塊高度（px） */
    var TRAP_TOP = 0.5;                         /* 梯形的頂寬是底寬的幾倍 */
    var CIRCLES = [3, 12];                       /* 浮空圓形幾個：第 1 關 → 到頂 */
    var CIRCLE_LOW = [2, 5];                    /* 浮空圓形的最低位置：圓心離地至少幾「層」（1 層＝BLOCK_H，40px；可以用小數）：第 1 關 → 到頂 */
    var CIRCLE_DX = [90, 180];                  /* 依序（由低到高）相鄰兩個圓形的左右最小距離（px，量圓心）：第 1 關 → 到頂。
                                                   畫面寬約 472px，超過約 210 時有些位置排不下，那一個會改放到離前一個最遠的那一邊 */
    var W_MIN = [60, 30], W_MAX = [120, 70];   /* 方塊寬度範圍（px）：[第 1 關, 到頂]，越後面越窄 */
    var TRAP_P = [0.15, 0.3];                   /* 梯形的比例（發給玩家的方塊）：第 1 關 → 到頂 */
    var TRI_P = [0.08, 0.22];                   /* 三角形的比例：第 1 關 → 到頂（三角形上面很難再疊東西） */
    var WALL = [1, 0];                          /* 左右牆面的高度（占疊塔區高度的比例）：第 1 關 → 到頂。1＝一路高到天花板虛線，0＝沒有牆（第 RAMP_LEVELS 關起） */
    var GOAL_R = BLOCK_H / 2 + 3;               /* 「終」圓圈的半徑（px）：比踏腳圓形大一點，一眼就看得到 */
    var GOAL_GAP = 2;                           /* 「終」圓圈離畫面左右邊、離天花板虛線各留幾 px */
    var BONUS_MIN = 3, BONUS_MAX = 6;
    var FRICTION = 0.35;                        /* 方塊的摩擦係數：越小越滑（V1.68 玩家要更平滑；重心疊疊樂是 0.6） */
    var GOAL_KEEP = 150;                        /* 「終」附近這個半徑內（px）不放踏腳圓形，免得一塊方塊直接搭過去 */           /* 圓形上的數字（碰到多給幾塊） */
    var NO_TRI_FIRST = 2;                       /* 每一關的前幾塊不發三角形 */
    var CIRCLE_R = BLOCK_H / 2 - 1;             /* 圓形半徑（比一層的一半小 1px） */
    var CIRCLE_SIDE = 6;                        /* 圓形離畫面左右邊至少幾 px */
    var CIRCLE_SPACE = 6;                       /* 任兩個圓形之間至少空幾 px */
    var PLACE_TRIES = 60;                       /* 擺不下（會重疊）時，同一個圓形最多重抽幾次左右位置 */
    var LAYOUT_TRIES = 30;                      /* 有圓形擠不下時，整關最多重排幾次 */
    var PREVIEW_H = 60;                         /* 上方預覽區的高度（px） */
    var BAR_H = 56;                             /* 橫桿區高度（px） */
    var BELOW_H = 78;                           /* 橫桿以外下方要留的高度（px）：矮版「放下」鈕＋地板＋間距 */
    var END_DELAY_MS = 1100;                    /* 過關或失敗後，看一下盤面再往下走（毫秒） */
    var wallOn = true;                          /* 「開啟牆面」勾選框的狀態：整個遊戲共用，預設開啟；玩家改了，換關之後也維持（不存檔，重開遊戲回到預設開啟） */
    var BG = { from: 0, type: 'dots', diff: [3, 6], width: 40, move: 'all', speed: 16 };  /* 干擾用的動態背景（js/reaction_bgstripe.js）；from: 0 ＝ 不用 */

    /* ═══ 純函式（也給 Node 測試用）═══ */
    function ramp(level, pair) { return kit.ramp(level, pair[0], pair[1], RAMP_LEVELS); }  /* kit.ramp：讓數值隨關卡線性變化 */
    /* 這一關的難度參數 */
    function paramsFor(level) {
        return {
            circles: Math.round(ramp(level, CIRCLES)),
            low: ramp(level, CIRCLE_LOW) * BLOCK_H,     /* 最低的圓心高度（px） */
            dx: ramp(level, CIRCLE_DX),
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
    /* 跟前一個圓形（左右位置 prev）至少相距 dx 的隨機位置；兩邊都排不下就放到離它最遠的那一邊 */
    function pickX(prev, dx, lo, hi, rand) {
        if (prev == null) return lo + rand() * (hi - lo);
        var left = Math.max(0, prev - dx - lo), right = Math.max(0, hi - (prev + dx));   /* 左邊、右邊還有多寬可以放 */
        if (left + right <= 0) return prev - lo > hi - prev ? lo : hi;
        var t = rand() * (left + right);
        return t < left ? lo + t : prev + dx + (t - left);
    }
    /* 擺一次圓形（由低到高）；擠不下的那一個會少放。goal＝「終」圓圈（踏腳圓形不可以壓到它） */
    function layout(p, W, ZH, rand, goal) {
        var n = p.circles;
        var top = ZH - BLOCK_H;                         /* 最高的圓心高度：天花板下面一層 */
        var low = Math.min(p.low, top - 2 * CIRCLE_R);  /* 畫面很矮時，最低位置往下調 */
        var band = (top - low) / n;
        var lo = CIRCLE_R + CIRCLE_SIDE, hi = W - CIRCLE_R - CIRCLE_SIDE;
        var circles = [];
        for (var i = 0; i < n; i++) {
            var prev = circles.length ? circles[circles.length - 1].x : null, c = null;   /* prev：前一個圓形的左右位置 */
            for (var t = 0; t < PLACE_TRIES; t++) {
                var cand = { x: Math.round(pickX(prev, p.dx, lo, hi, rand)), y: Math.round(low + band * (i + rand())), r: CIRCLE_R };
                var hit = circles.some(function (o) { return Math.hypot(o.x - cand.x, o.y - cand.y) < 2 * CIRCLE_R + CIRCLE_SPACE; });  /* some：跟任何一個太近就算撞到 */
                if (goal && Math.hypot(goal.x - cand.x, goal.y - cand.y) < Math.max(GOAL_KEEP, goal.r + CIRCLE_R + CIRCLE_SPACE)) hit = true;   /* 也不可以壓到「終」圓圈 */
                if (!hit) { c = cand; break; }
            }
            if (!c) continue;                           /* 實在擠不下：少放這一個 */
            c.bonus = kit.randInt(BONUS_MIN, BONUS_MAX, rand);
            circles.push(c);
        }
        return circles;
    }
    /* 出一關：回傳 { circles:[{x,y,r,bonus}]（踏腳圓形，由低到高）, goal:{x,y,r,side}（「終」圓圈）, wall（牆高 px）, params }。有圓形擠不下就整關重排，取放得最多的那一次 */
    function makeLevel(level, W, ZH, rand) {
        rand = rand || Math.random;                     /* 沒有傳亂數函式就用 Math.random（測試時可以傳固定的亂數） */
        var p = paramsFor(level), best = null, goal = makeGoal(W, ZH, rand);
        for (var t = 0; t < LAYOUT_TRIES && (!best || best.length < p.circles); t++) {
            var circles = layout(p, W, ZH, rand, goal);
            if (!best || circles.length > best.length) best = circles;
        }
        return { circles: best, goal: goal, wall: wallPx(p, ZH), params: p };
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
            stageClass: 'stackfield-stage',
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
        var sim = SP.create({ W: W, ZH: ZH, trapTop: TRAP_TOP, outLimit: 1, wallH: curWall(), friction: FRICTION });   /* outLimit 1＝整塊滑出畫面才算掉了；wallH＝兩側牆高 */
        var f = SU.field(api, { W: W, ZH: ZH, previewH: PREVIEW_H, trapTop: TRAP_TOP, guide: 'edges', noCeil: true });
        f.setWalls(curWall());
        var got = q.circles.map(function () { return false; }), idx = [], goalHit = false;
        /* 「終」只是感應區，沒有實體：方塊不能掛在它上面（V1.68） */              /* 「終」圓圈也是固定的實心圓：方塊可以靠在它上面 */
        var goalIdx = f.addCircle(goal, '終', 'stackfield-circle--goal');
        q.circles.forEach(function (c) { sim.addCircle({ x: c.x, y: c.y, r: c.r }); idx.push(f.addCircle(c, String(c.bonus))); });
        var left = START_BLOCKS, total = START_BLOCKS, used = 0, current = null;
        api.info = { q: q, W: W, ZH: ZH };
        console.log('[浮空疊疊樂] 第 ' + level + ' 關：終點在' + (goal.side === 'left' ? '左' : '右') + '邊；牆高 ' + q.wall + 'px；踏腳圓形 ' + q.circles.length + ' 個（高度 ' + q.circles.map(function (c) { return c.y; }).join('、') + 'px；獎勵 ' + q.circles.map(function (c) { return c.bonus; }).join('、') + '）');  /* 主控台印出出題內容，方便除錯 */
        function gotCount() { return got.filter(Boolean).length; }
        function paintInfo() { api.setInfo('圓形 ' + gotCount() + '／' + q.circles.length); }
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
        function syncWallBox() { if (wallBox) wallBox.disabled = q.wall <= 0 || f.locked() || api.over; }
        api.steps(total, left);                         /* 步數橫條：還能放幾塊 */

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
            left--; api.stepsLeft(left);
            Sfx.play('click');                          /* Sfx.play(名稱)：播放音效 */
            var res = SP.drop(sim, current, f.x0(), { removeFallen: true, noCeiling: true });   /* goal：停穩之後碰到「終」圓圈的話，不判斷超過天花板 */
            f.play(res).then(function () {
                sim.commit();
                f.sync(sim.blocks);
                if (res.fallen.length) { f.message('整塊滑出畫面' + '，拿掉 ' + res.fallen.length + ' 塊', 'bad'); Sfx.play('bad'); }
                var gained = 0;
                q.circles.forEach(function (c, i) {
                    if (got[i] || !sim.touching(c).length) return;
                    got[i] = true; gained += c.bonus;
                    f.collect(idx[i], '+' + c.bonus);
                });
                if (gained) {
                    left += gained; total += gained;
                    api.steps(total, left);
                    f.message('碰到圓形！多 ' + gained + ' 塊', 'ok');
                    Sfx.play('pop');
                }
                paintInfo();
                if (sim.touching(goal).length) {        /* 停穩之後碰到「終」圓圈：過關 */
                    goalHit = true;
                    f.collect(goalIdx, '到終點！');
                    f.message('碰到終點了！', 'ok');
                    Sfx.play('pop');
                    api.pass({ delay: END_DELAY_MS });  /* api.pass：宣告「過關」 */
                    return;
                }
                if (left <= 0) {
                    f.message('方塊用完了', 'bad');
                    api.fail({ delay: END_DELAY_MS, lines: ['方塊用完了', '沒有碰到「終」圓圈'] });  /* api.fail：宣告「失敗」 */
                    return;
                }
                nextPiece();
            });
        }
        f.onDrop(drop);
        nextPiece();
        if (level === 1 && kit.once('floatstack.hint')) f.dragHint('拖曳決定位置，把方塊疊到「終」');  /* 操作提示：只在第一次進遊戲時 */

        /* 驗證用：solve 直接算碰到「終」而過關；wrong 把方塊數用到只剩 1 塊、放到最邊邊，直接結束 */
        api.solve = function () {
            if (api.over || f.locked()) return;
            f.lock(); api.stopTimer(); syncWallBox();
            goalHit = true; f.collect(goalIdx, '到終點！');
            api.pass({ delay: END_DELAY_MS });
        };
        api.wrong = function () { if (api.over || f.locked()) return; left = 1; f.setX0(0); drop(); };
        api.state = function () { return { left: left, total: total, used: used, got: got.slice(), goalHit: goalHit, wall: curWall() }; };
        api.field = f;
        api.sim = sim;
    }

    /* 遊戲登記資料：id 代號、name 選單上的名稱、rule 玩法說明（**包起來的是粗體重點）、mount 進場函式、score 成績規格、test 給單元測試用的內部函式。 */
    var G = {
        id: ID,
        name: '浮空疊疊樂',
        rule: '拖曳下方的橫桿決定方塊的左右位置，按「放下」就照真實物理掉落。把方塊一層層疊高，**讓停下來的方塊碰到「終」圓圈**（在上方的最左邊或最右邊）就過關；「終」只是感應區，**撐不住方塊**，要靠自己疊上去。盤面上固定在空中的圓形可以當踏腳石，碰到還會多拿到圓形上那麼多塊。每一關開局有 ' + START_BLOCKS + ' 塊，歪著、斜靠著都沒關係，**整塊滑出畫面才浪費掉**，方塊用完就結束。畫面**兩側牆面**擋著方塊，越後面越矮，第 ' + RAMP_LEVELS + ' 關起沒有牆；標題列的「開啟牆面」可以自己關掉。方塊兩側的虛線幫你看清楚寬度，考的是重心和穩定。每一塊限時 ' + TIME_S + ' 秒，時間到就放在目前的位置。',
        mount: mount,
        score: SCORE,
        /* test：把內部函式與參數交給單元測試（test/reaction/ 底下的 t_*.js）使用，遊戲本身不會用到。 */
        test: {
            paramsFor: paramsFor, makeLevel: makeLevel, makePiece: makePiece, pickX: pickX, rating: rating, makeGoal: makeGoal, wallPx: wallPx,
            WALL: WALL, GOAL_R: GOAL_R, GOAL_GAP: GOAL_GAP,
            START_BLOCKS: START_BLOCKS, TIME_S: TIME_S, RAMP_LEVELS: RAMP_LEVELS, MAX_LEVEL: MAX_LEVEL, BLOCK_H: BLOCK_H, TRAP_TOP: TRAP_TOP,
            CIRCLES: CIRCLES, CIRCLE_LOW: CIRCLE_LOW, CIRCLE_DX: CIRCLE_DX, CIRCLE_R: CIRCLE_R, CIRCLE_SIDE: CIRCLE_SIDE, CIRCLE_SPACE: CIRCLE_SPACE,
            BONUS_MIN: BONUS_MIN, BONUS_MAX: BONUS_MAX, NO_TRI_FIRST: NO_TRI_FIRST, PREVIEW_H: PREVIEW_H, FRICTION: FRICTION, GOAL_KEEP: GOAL_KEEP
        }
    };
    /* 把這款遊戲登記給選單（沒有這行，選單就看不到它） */
    Reaction.register(G);
})();
