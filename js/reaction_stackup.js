/* ═══════════════════════════════════════════════════════════════════
   reaction_stackup.js — 秒反應・重心疊疊樂（原企劃「002 重心落點」的復活版）
   樣式：css/stackfield.css（「疊方塊」系列共用，class 一律以「stackfield-」開頭；共用元件在 css/reaction_common.css）
   上方出現一個方塊（長方形、梯形或三角形），下方的橫桿可以左右拖曳決定它落下的位置，
   按「放下」就會掉下去；方塊照真實的物理掉落、碰撞。**歪著、倒下、卡在夾縫裡、靠著別的方塊都沒關係**，
   只有「某一塊滑出畫面九成」（OUT_LIMIT）或「疊到碰天花板」才算失敗；滑出去的那一塊會露出一小角、框成紅色。
   （玩家意見 V1.63：以前用傾斜角度判定「倒塌」，整座塔沒倒、只有一片比較歪也被判失敗，很不合理。）
   關卡制：一關放一個方塊，成績＝成功疊了幾塊（越多越好）。
   ───────────────────────────────────────────────────────────────────
   【物理】玩家意見（2026-12）：以前用自己寫的簡單判定，精準放進兩塊中間的夾縫也會被判傾倒、動畫還會穿過旁邊的方塊。
   改用 2D 物理引擎 planck.js（vendor/planck.min.js），模擬與判定在 js/stack_core.js（「掉了」的標準寫在那個檔案開頭），
   畫面與播放在 js/stack_ui.js。整座塔（含每一塊歪的角度）跨關保留。
   【難度（隨關卡線性）】前 2 關只有長方形；第 3 關起出現梯形（機率 0 → 30%）；
   第 6 關起出現三角形（5% → 25%）；兩種機率都到第 RAMP_LEVELS（30）關升到最高。方塊寬度＝畫面寬的 W_MIN_RATIO～W_MAX_RATIO，高度固定 BLOCK_H。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    /* 新手導讀：整個檔案包在 (function () { ... })(); 裡（叫「立即執行函式」），裡面的變數都是這個檔案私有的，不會跟別的遊戲檔案的同名變數打架。
       檔案由上往下大致分成：① 參數區（標題寫著可以自己調整的參數：難度、秒數、文字大多在這）；② 純函式（只做計算、不碰畫面：出題、判斷對錯，單元測試直接測它們）；③ 畫面（mount 是進場、setup 是每一關開始時呼叫，負責把畫面建出來並處理點擊）。
       最後的 Reaction.register(G) 把這款遊戲「登記」給選單（沒有這行，選單就看不到它）。'use strict' 是嚴格模式：打錯變數名稱會直接報錯，而不是默默建立新變數。
       這款遊戲的代號是 'stackup'：選單、成績、存檔都靠它。 */
    'use strict';

    var ID = 'stackup';                                 /* 這款遊戲的代號：選單、成績、存檔都用它 */
    var SCORE = { st: [1, 10, 20, 25, 30, 36], better: 'max', decimals: 0, format: '{v} 塊', label: '疊了幾塊', min: 1, max: 90 };  /* 成績規格：st 結算評價(小學~博士)、better（max＝越大越好、min＝越小越好）、decimals 小數位數、format 顯示格式、label 名稱、min／max 合理範圍（超出範圍的成績不會送排行榜） */
    var kit = Reaction.kit;                             /* kit：闖關遊戲共用的工具箱 */

    /* ═══ 可以自己調的參數 ═══ */
    var MAX_LEVEL = 90;                 /* 疊滿幾塊算全破 */
    var TIME_S = 15;                    /* 每一塊的時間限制（秒，V1.58.0，給得很寬裕）：時間到就把方塊放在目前的位置（站不穩就失敗） */
    var BLOCK_H = 48;                   /* 方塊高度（固定，px） */
    var W_MIN_RATIO = 1 / 32, W_MAX_RATIO = 1 / 3;      /* 方塊寬度佔畫面寬的比例範圍 */
    var TRAP_TOP = 0.5;                 /* 梯形的頂寬是底寬的幾倍 */
    var OUT_LIMIT = 0.9;                /* 某一塊滑出畫面左右邊界幾成就算失敗（0.9＝九成，還露出一小角讓玩家看到） */
    var RAMP_LEVELS = 30;               /* 第幾關（第幾塊）起難度到頂：梯形、三角形出現的機率升到最高 */
    var TRAP_FROM = 3, TRAP_P = [0.15, 0.5];      /* 梯形：第幾關起、機率範圍（第 TRAP_FROM 關 → 第 RAMP_LEVELS 關） */
    var TRI_FROM = 6, TRI_P = [0.15, 0.5];    /* 三角形：第幾關起、機率範圍（第 TRI_FROM 關 → 第 RAMP_LEVELS 關） */
    var PREVIEW_H = 80;                 /* 上方預覽區的高度（px） */
    var BAR_H = 48;                     /* 橫桿區高度（px） */
    var FAIL_DELAY_MS = 900;            /* 失敗時，看完倒塌的畫面後再停多久才跳結算 */
    /* 干擾用的動態條紋背景（共用元件 js/reaction_bgstripe.js，各欄位的意思見該檔開頭）：from 是從第幾關開始出現（想關掉改成 0，想晚一點出現就調大）；數字寫成 [起, 終] 會從第 from 關起漸漸變強 */
    var BG = { from: 0, type: 'dots', diff: [3, 6], width: 40, move: 'all', speed: 16 };  /* 第 12 關起出現：圓點、亮度差 3% → 6%（20 關內漸強）、點徑 26px、全方向捲動 14px／秒 */

    /* ═══ 純函式（也給 Node 測試用）═══ */
    /* 出一塊：形狀（依關卡機率）、寬度（畫面寬的 W_MIN_RATIO～W_MAX_RATIO）、顏色 */
    function makeBlock(level, W, rand) {
        rand = rand || Math.random;                     /* 沒有傳亂數函式就用 Math.random（測試時可以傳固定的亂數，結果才能重現） */
        var pT = level >= TRAP_FROM ? kit.ramp(level - TRAP_FROM + 1, TRAP_P[0], TRAP_P[1], RAMP_LEVELS - TRAP_FROM + 1) : 0;  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */
        var pR = level >= TRI_FROM ? kit.ramp(level - TRI_FROM + 1, TRI_P[0], TRI_P[1], RAMP_LEVELS - TRI_FROM + 1) : 0;
        var r = rand(), kind = r < pR ? 'tri' : (r < pR + pT ? 'trap' : 'rect');
        return { kind: kind, w: kit.randInt(Math.round(W * W_MIN_RATIO), Math.round(W * W_MAX_RATIO), rand), h: BLOCK_H, hue: Math.round(rand() * 360) };  /* kit.randInt(最小, 最大, rand)：隨機整數（含最小與最大） */
    }
    /* 失敗原因：有方塊滑出畫面優先，其次是碰到天花板 */
    function failReason(res) {
        if (res.fallen.length) return 'out';
        return res.ceiling.length ? 'ceiling' : '';
    }
    /* 結算畫面的評語：依成績回傳一句話 */
    function rating(n) {
        if (n >= 30) return '重心大師！';
        if (n >= 18) return '疊得真穩！';
        if (n >= 10) return '不錯喔！';
        if (n >= 5) return '再接再厲！';
        return '注意重心落在哪裡，再試一次！';
    }
    var FAIL_TEXT = {
        out: '有方塊滑出畫面了！',
        ceiling: '塔頂碰到天花板了！'
    };

    /* mount：選單按下這款遊戲時會呼叫它。把「闖關」的流程（第幾關、過關、失敗、結算、最佳紀錄）交給共用骨架 kit.run，我們只提供 setup（每一關怎麼畫）、rating（評語）等小零件。 */
    function mount(root, ctx) {
        kit.run(root, ctx, {
            id: ID, G: G, maxLevel: MAX_LEVEL, goodAt: 8, resume: false,
            numText: function (v) { return v + ' 塊'; },
            rating: rating,
            head: function (level) { return '第 ' + level + ' 塊'; },
            lines: function (S) { return ['成功疊了 ' + S.cleared + ' 塊']; },
            stageClass: 'stackfield-stage',
            setup: setup
        });
    }

    /* 目前的盤面（整座塔跨關保留；第 1 關開始時換一個新的） */
    var sim = null;

    /* setup(api)：每一關開始時呼叫一次，負責出題並把這一關的畫面建出來。api 是共用骨架給的工具：api.stage（這一關的畫面容器）、api.level（第幾關）、
       api.after（延遲執行，換關後自動作廢）、api.timer（倒數計時）、api.pass／api.fail（過關／失敗）。 */
    function setup(api) {
        var stage = api.stage, level = api.level;       /* stage：這一關的畫面容器（要畫的東西都放進去）；level：現在是第幾關 */
        kit.bgStripe(stage, api.my, level, BG);        /* 在舞台最底下墊一層淡淡的動態圓點（BG.from 關之後才出現），干擾對重心位置的判斷 */
        var SP = Reaction.stackPhys, SU = Reaction.stackUI;
        var W = stage.clientWidth || 472, H = stage.clientHeight || 640;
        var ZH = Math.max(200, H - PREVIEW_H - BAR_H - 42 - 36);        /* 疊塔區高度：扣掉預覽、橫桿、按鈕與間距 */
        if (level === 1 || !sim) sim = SP.create({ W: W, ZH: ZH, trapTop: TRAP_TOP, outLimit: OUT_LIMIT, stopOnOut: true });
        var mySim = sim, block = makeBlock(level, W, api.rand);
        api.info = { block: block, towerSize: mySim.blocks.length, W: W, ZH: ZH };
        console.log('[重心疊疊樂] 第 ' + level + ' 塊：' + ({ rect: '長方形', trap: '梯形', tri: '三角形' })[block.kind] + '，寬 ' + block.w + 'px；塔上已有 ' + mySim.blocks.length + ' 塊');  /* 在瀏覽器主控台（按 F12）印出這一關的出題內容，方便除錯與驗證 */

        var f = SU.field(api, { W: W, ZH: ZH, previewH: PREVIEW_H, trapTop: TRAP_TOP, guide: 'center' });
        f.sync(mySim.blocks);
        f.setPiece(block);
        /* 操作提示（只在第一次進遊戲時）：手指＋箭頭，沿著橫桿左右移動 */
        if (level === 1 && kit.once('stackup.hint')) f.dragHint('請往左右拖曳');  /* kit.once(key)：同一個頁面只有第一次回傳 true（用來讓提示只出現一次） */

        /* 放下：先把整段物理算完，再播出來 */
        function drop() {
            if (f.locked() || api.over) return;
            f.lock(); api.stopTimer();                 /* 放下了：停掉這一塊的倒數（時間橫條停在原地） */
            Sfx.play('click');                          /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
            var res = SP.drop(mySim, block, f.x0(), {});
            f.play(res).then(function () {
                if (res.ok) {
                    mySim.commit();
                    f.sync(mySim.blocks);
                    f.message('留在畫面上，過關！', 'ok');
                    api.pass({ gain: 1, delay: 600 });  /* api.pass({ delay })：宣告「過關」，delay 毫秒後進下一關（最後一關則進結算） */
                    return;
                }
                var why = failReason(res);
                var outIds = res.fallen.map(function (x) { return x.id; });
                f.markFallen(outIds.concat(res.ceiling));   /* 出局的方塊框成紅色 */
                f.markOut(mySim.blocks, outIds);            /* 滑出去的那一邊畫紅色箭頭 */
                f.message(FAIL_TEXT[why] || '失敗了', 'bad');
                api.fail({ delay: FAIL_DELAY_MS, lines: [FAIL_TEXT[why] || '失敗了', '塔上原本站穩了 ' + api.S.cleared + ' 塊'] });  /* api.fail({ delay, lines })：宣告「失敗」，delay 毫秒後進結算畫面，lines 是結算要多寫的說明行 */
            });
        }
        f.onDrop(drop);
        /* 時間限制（V1.58.0）：時間橫條跑完就把方塊放在目前的位置（api.timer 會在畫面最上方的時間橫條上顯示剩餘時間；按「放下」時 drop 會先停掉倒數） */
        api.timer(TIME_S * 1000, function () { drop(); });

        /* 驗證用：solve 放在一個站得住的位置；wrong 放在一個會失敗的位置（找不到就直接判失敗） */
        function towerCenter() {
            if (!mySim.blocks.length) return (W - block.w) / 2;
            var top = mySim.blocks.reduce(function (a, b) { return SP.topOf(b, TRAP_TOP) > SP.topOf(a, TRAP_TOP) ? b : a; });
            return top.x - block.w / 2;
        }
        api.solve = function () {
            var x = SU.findSpot(mySim, block, function (r) { return r.ok; }, towerCenter(), 4);
            if (x == null) { api.fail({ lines: ['沒有地方可以放了'] }); return; }
            f.setX0(x); drop();
        };
        api.wrong = function () {
            var x = SU.findSpot(mySim, block, function (r) { return !r.ok; }, towerCenter() + block.w * 0.8, 6);
            if (x == null) { api.fail({ lines: ['（驗證）這一塊放哪裡都站得住，直接判失敗'] }); return; }
            f.setX0(x); drop();
        };
        api.field = f;
        api.sim = mySim;
    }

    /* 遊戲登記資料：id 代號、name 選單上的名稱、rule 玩法說明（**包起來的是粗體重點）、mount 進場函式、score 成績規格、test 給單元測試用的內部函式。 */
    var G = {
        id: ID,
        name: '重心疊疊樂',
        rule: '上方有一個方塊，拖曳下方的橫桿決定它落下的左右位置，按「放下」就會掉下去。方塊照真實的物理掉落和碰撞，**歪著、倒下、卡在縫裡都沒關係**。只有**某一塊滑出畫面九成**，或疊到碰天花板才結束。越後面越常出現梯形和三角形。每一塊限時 15 秒，時間到就放在目前的位置。看你能疊幾塊！',
        mount: mount,
        score: SCORE,
        /* test：把內部函式與參數交給單元測試（test/reaction/ 底下的 t_*.js）使用，遊戲本身不會用到。 */
        test: {
            makeBlock: makeBlock, failReason: failReason, rating: rating, FAIL_TEXT: FAIL_TEXT, OUT_LIMIT: OUT_LIMIT,
            BLOCK_H: BLOCK_H, TRAP_TOP: TRAP_TOP, W_MIN_RATIO: W_MIN_RATIO, W_MAX_RATIO: W_MAX_RATIO, TRAP_FROM: TRAP_FROM, TRI_FROM: TRI_FROM,
            MAX_LEVEL: MAX_LEVEL, TIME_S: TIME_S, PREVIEW_H: PREVIEW_H,
            getSim: function () { return sim; }
        }
    };
    /* 把這款遊戲登記給選單（沒有這行，選單就看不到它） */
    Reaction.register(G);
})();
