/* ═══════════════════════════════════════════════════════════════════
   reaction_seenit.js — 秒反應・這個看過嗎
   樣式：css/games/reaction_seenit.css（這款專屬的 class 一律以「seenit-」開頭；共用元件在 css/reaction_common.css）
   一關一個圖案（水果、蔬菜、點心的 emoji＋中文名稱），判斷它是「新的」還是「在前面的關卡出現過了」。
   每一關陸續出現新圖案，中間夾雜著已經看過的圖案。關卡制：答錯或逾時就結束（沒有「命」），成績＝通過幾關。
   ───────────────────────────────────────────────────────────────────
   · V1.28（玩家意見）改版：
       - 不再先出現幾個圖案讓你記住：第 1 關的圖案出現時，「看過」按鈕先無法使用（只能按「新的」），從第 2 關起才考你有沒有看過；
       - 圖案改成 59 種食物 emoji（ITEMS）加上中文名稱；
       - 一次答錯就失敗，刪除三條「命」；
       - 每一關的限時多 1 秒：第 N 關 ＝ TIME0_S ＋ (N − 1) × TIME_STEP_S 秒（要記的圖案越來越多）。
   · V1.31（玩家意見：前面幾關的圖案很容易一再重複，玩家會厭煩）：前 DISTINCT_LEVELS（預設 3）關強制都是「不同的新圖案」，完全不重複
     （這幾關答案都是「新的」；之後才開始混入「看過」）。想關掉就設成 1（只有第 1 關一定是新的）。
   · V1.31（玩家意見：連續兩關出現同一個圖案，玩家會以為還在同一關，也太容易）：「看過」的圖案不會是上一關剛出現的那一個
     （連續兩關絕不會是同一個圖案；「新的」本來就不會跟上一關一樣）。
   · 每一關：有 P_OLD 的機率是「看過」（從前面關卡出現過的圖案裡隨機挑，同一圖案最多出現 MAX_REPEAT 次），
     其餘是「新的」（還沒出現過的圖案）；新圖案用完了就一定是「看過」。同一種答案最多連續 SAME_MAX 關。
   · 答錯時並排顯示「現在這個」與它出現過的那一關。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    /* 新手導讀：整個檔案包在 (function () { ... })(); 裡（叫「立即執行函式」），裡面的變數都是這個檔案私有的，不會跟別的遊戲檔案的同名變數打架。
       檔案由上往下大致分成：① 參數區（標題寫著可以自己調整的參數：難度、秒數、文字大多在這）；② 純函式（只做計算、不碰畫面：出題、判斷對錯，單元測試直接測它們）；③ 畫面（mount 是進場、setup 是每一關開始時呼叫，負責把畫面建出來並處理點擊）。
       最後的 Reaction.register(G) 把這款遊戲「登記」給選單（沒有這行，選單就看不到它）。'use strict' 是嚴格模式：打錯變數名稱會直接報錯，而不是默默建立新變數。
       這款遊戲的代號是 'seenit'：選單、成績、存檔都靠它；樣式在 css/games/reaction_seenit.css，裡面的 class 名稱一律以 seenit- 開頭。 */
    'use strict';

    var ID = 'seenit';                                  /* 這款遊戲的代號：選單、成績、存檔、CSS class 前綴都用它 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '通過關數', min: 1, max: 90 };  /* 成績規格：better（max＝越大越好、min＝越小越好）、decimals 小數位數、format 顯示格式、label 名稱、min／max 合理範圍（超出範圍的成績不會送排行榜） */
    var h = UI.h, kit = Reaction.kit;                   /* h：建立網頁元素的小工具；kit：闖關遊戲共用的工具箱 */

    /* ═══ 可以自己調的參數 ═══ */
    var MAX_LEVEL = 90;                         /* 最後一關（全破） */
    var DISTINCT_LEVELS = 3;                    /* 前幾關強制出現「不同的圖案」（都是新的、完全不重複）：前面圖案太少，「看過」只會一直抽到同樣那幾個，玩家會厭煩 */
    var TIME0_S = 5;                            /* 第 1 關的限時（秒） */
    var TIME_STEP_S = 1;                        /* 每多一關，限時多幾秒 */
    var P_OLD = 0.66;                            /* 一關是「看過」的機率 */
    var MAX_REPEAT = 5;                         /* 同一個圖案最多出現幾次 */
    var SAME_MAX = 3;                           /* 答案（看過／新的）最多連續幾關一樣 */
    /* 圖案：[emoji 的 Unicode 碼位, 中文名稱]（用碼位寫，避免檔案編碼讓 emoji 變形） */
    var ITEMS = [
        [0x1F95D, '奇異果'], [0x1F965, '椰子'], [0x1F347, '葡萄'], [0x1F348, '哈密瓜'], [0x1F349, '西瓜'], [0x1F34A, '橘子'], [0x1F34B, '檸檬'],
        [0x1F34C, '香蕉'], [0x1F34D, '鳳梨'], [0x1F96D, '芒果'], [0x1F34E, '蘋果'], [0x1F34F, '青蘋果'], [0x1F350, '梨子'], [0x1F351, '桃子'],
        [0x1F352, '櫻桃'], [0x1F353, '草莓'], [0x1F345, '番茄'], [0x1F346, '茄子'], [0x1F33D, '玉米'], [0x1F336, '辣椒'], [0x1F344, '香菇'],
        [0x1F951, '酪梨'], [0x1F952, '小黃瓜'], [0x1F96C, '青菜'], [0x1F966, '花椰菜'], [0x1F954, '馬鈴薯'], [0x1F9C4, '大蒜'], [0x1F9C5, '洋蔥'],
        [0x1F955, '紅蘿蔔'], [0x1F330, '栗子'], [0x1F355, '披薩'], [0x1F354, '漢堡'], [0x1F35F, '薯條'], [0x1F32D, '熱狗'], [0x1F37F, '爆米花'],
        [0x1F950, '可頌'], [0x1F968, '蝴蝶脆餅'], [0x1F9C0, '起司'], [0x1F356, '肉塊'], [0x1F357, '雞腿'], [0x1F969, '牛排'], [0x1F358, '米果'],
        [0x1F359, '飯糰'], [0x1F35C, '拉麵'], [0x1F363, '壽司'], [0x1F364, '炸蝦'], [0x1F963, '麥片'], [0x1F366, '霜淇淋'], [0x1F367, '剉冰'],
        [0x1F369, '甜甜圈'], [0x1F370, '蛋糕'], [0x1F36C, '糖果'], [0x1F36D, '棒棒糖'], [0x1F361, '丸子'], [0x1F36E, '布丁'], [0x1F377, '紅酒'],
        [0x1F378, '雞尾酒'], [0x1F379, '熱帶飲料'], [0x1F37A, '啤酒']
    ];

    /* ═══ 純函式（也給 Node 測試用）═══ */
    function itemCount() { return ITEMS.length; }
    var PIC_FONT = 150;                                 /* 圖案的大小（跟字級 150px 的文字 emoji 一樣大） */
    function emojiOf(id) { return String.fromCodePoint(ITEMS[id][0]); }
    function nameOf(id) { return ITEMS[id][1]; }
    /* 第 level 關的限時（毫秒）：每多一關多 TIME_STEP_S 秒 */
    function timeMs(level) { return Math.round((TIME0_S + (level - 1) * TIME_STEP_S) * 1000); }  /* Math.round：四捨五入成整數 */
    /* 下一關：hist 是目前為止每一關出現的圖案（依序）。回傳 { item, kind: 'new'|'old', seenAt（看過：上次出現的關，從 1 起算；新的：0）, level } */
    function nextTrial(hist, rand, kinds) {
        rand = rand || Math.random;                     /* 沒有傳亂數函式就用 Math.random（測試時可以傳固定的亂數，結果才能重現） */
        var idx = hist.length, seen = {}, i;
        hist.forEach(function (it, k) { seen[it] = { last: k, n: (seen[it] ? seen[it].n : 0) + 1 }; });  /* forEach：對陣列的每個元素各做一次 */
        var fresh = [], olds = [], prev = idx > 0 ? hist[idx - 1] : -1;                /* prev：上一關的圖案，這一關絕不能再出現（連續兩關同一個圖案會讓玩家以為還在同一關） */
        for (i = 0; i < ITEMS.length; i++) {
            if (!seen[i]) fresh.push(i);
            else if (seen[i].n < MAX_REPEAT && i !== prev) olds.push(i);
        }
        if (!olds.length && !fresh.length) for (i = 0; i < ITEMS.length; i++) if (i !== prev) olds.push(i);          /* 極端情況：全部都滿 MAX_REPEAT 次了，放寬（還是不能跟上一關一樣） */
        var kind;
        if (idx === 0 || !olds.length || (idx < DISTINCT_LEVELS && fresh.length)) kind = 'new';      /* 第 1 關一定是新的；前 DISTINCT_LEVELS 關強制都是新的（圖案不重複） */
        else if (!fresh.length) kind = 'old';                                  /* 新圖案用完了 */
        else {
            kind = rand() < P_OLD ? 'old' : 'new';
            var tail = (kinds || []).slice(DISTINCT_LEVELS), k = tail.length;      /* 強制都是新的那幾關不算進「連續幾關一樣」（不然第 DISTINCT_LEVELS + 1 關一定是「看過」，太好猜） */
            if (k >= SAME_MAX) {                                               /* 同一種答案不能連續太多關 */
                var last = tail[k - 1], same = true;
                for (var j = 1; j <= SAME_MAX; j++) if (tail[k - j] !== last) { same = false; break; }
                if (same) kind = last === 'old' ? 'new' : 'old';
            }
        }
        if (kind === 'old' && !olds.length) kind = 'new';                      /* 「看過」的候選只剩上一關那一個：改成新的 */
        if (kind === 'old') { var o = kit.pick(olds, rand); return { item: o, kind: 'old', seenAt: seen[o].last + 1, level: idx + 1 }; }  /* kit.pick(陣列, rand)：從陣列隨機挑一個元素 */
        return { item: kit.pick(fresh, rand), kind: 'new', seenAt: 0, level: idx + 1 };
    }
    /* 結算畫面的評語：依成績回傳一句話 */
    function rating(n) {
        if (n >= 40) return '過目不忘！';
        if (n >= 25) return '高手！';
        if (n >= 14) return '不錯喔！';
        if (n >= 6) return '再接再厲！';
        return '多留意前面出現過什麼，再來一次！';
    }

    /* mount：選單按下這款遊戲時會呼叫它。把「闖關」的流程（第幾關、過關、失敗、結算、最佳紀錄）交給共用骨架 kit.run，我們只提供 setup（每一關怎麼畫）、rating（評語）等小零件。 */
    function mount(root, ctx) {
        /* V1.28 起這個看過嗎改版（不再有暖身、沒有命、emoji 圖案、每關限時 +1 秒），舊版的最佳紀錄不能比：第一次進來清掉（只清一次） */
        Reaction.migrateBest(ID, function () { return null; }, '.v128');
        var hist = [], kinds = [], run = null, base = 1;  /* base：這一局從第幾關開始（進場優惠或選關時不是 1） */
        Reaction.emojiPng.whenReady(root, function () { kit.run(root, ctx, {   /* 圖案改貼 PNG（每種裝置看到的都一樣）：圖集載好才開始 */
            id: ID, G: G, maxLevel: MAX_LEVEL, goodAt: 8,
            numText: function (v) { return v + ' 關'; },
            rating: rating,
            lines: function (S) { return ['通過 ' + S.cleared + ' 關']; },
            /* api.S 換了＝開了新的一局：重新記「這一局出現過哪些圖案」 */
            setup: function (api) { if (api.S !== run) { run = api.S; hist.length = 0; kinds.length = 0; base = api.level; } setup(api, hist, kinds, base); }
        }); });
    }

    /* setup(api)：每一關開始時呼叫一次，負責出題並把這一關的畫面建出來。api 是共用骨架給的工具：api.stage（這一關的畫面容器）、api.level（第幾關）、
       api.after（延遲執行，換關後自動作廢）、api.timer（倒數計時）、api.pass／api.fail（過關／失敗）。 */
    function setup(api, hist, kinds, base) {
        var stage = api.stage, level = api.level;       /* stage：這一關的畫面容器（要畫的東西都放進去）；level：現在是第幾關 */
        var tr = nextTrial(hist, api.rand, kinds);
        hist.push(tr.item); kinds.push(tr.kind);
        var first = hist.length === 1;              /* 這一局的第一題（不一定是第 1 關） */
        if (tr.seenAt) tr.seenAt += base - 1;       /* 換算成畫面上的關卡編號 */
        tr.level = level;
        api.info = tr;                                  /* 把這一關的題目資料掛在 api.info，測試與 debug 用（玩家看不到） */
        console.log('[這個看過嗎] 第 ' + level + ' 關：' + nameOf(tr.item) + '（' + (tr.kind === 'old' ? '看過，上次在第 ' + tr.seenAt + ' 關' : '新的') + '）；限時 ' + timeMs(level) + ' ms');  /* 在瀏覽器主控台（按 F12）印出這一關的出題內容，方便除錯與驗證 */

        var pic = h('div', { 'class': 'seenit-pic' }, [Reaction.emojiPng.el(emojiOf(tr.item), PIC_FONT)]);
        var name = h('div', { 'class': 'seenit-name', text: nameOf(tr.item) });
        var info = h('div', { 'class': 'seenit-info', text: first ? '第一個圖案，一定是新的' : '這個圖案在前面的關卡出現過嗎？' });
        stage.appendChild(pic); stage.appendChild(name); stage.appendChild(info);  /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
        var bOld = h('button', { 'class': 'btn btn--go', text: '看過' });
        var bNew = h('button', { 'class': 'btn btn--primary', text: '新的' });
        if (first) bOld.disabled = true;                                 /* 第 1 關還沒有看過的圖案，只能按「新的」 */
        stage.appendChild(h('div', { 'class': 'rx-btnrow' }, [bNew, bOld]));
        api.timer(timeMs(level), function () { judge(null); });  /* 開始倒數（畫面上方的時間條）：時間到就呼叫後面那個函式 */
        if (first && kit.once('seenit.hint')) kit.hintOn(stage, bNew, { mode: 'tap', delay: 500, text: '第一個圖案一定是新的' });  /* 操作提示（手指圖示指出該點哪裡）：玩家第一次按下就消失 */

        /* 判定玩家的答案：答對就過關（api.pass），答錯或超時就失敗（api.fail） */
        function judge(sayOld) {
            if (api.over) return;
            if (sayOld === true && first) return;                          /* 第 1 關的「看過」按鈕無法使用 */
            bOld.disabled = bNew.disabled = true;
            var isOld = tr.kind === 'old';
            if (sayOld === isOld) { pic.classList.add('seenit-pic--ok'); api.pass({ delay: 300 }); return; }  /* api.pass({ delay })：宣告「過關」，delay 毫秒後進下一關（最後一關則進結算） */
            pic.classList.add('seenit-pic--bad');       /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
            var why = sayOld == null ? '時間到！' : (isOld ? '這個圖案之前出現過' : '這是新的圖案');
            info.textContent = why + (isOld ? '（第 ' + tr.seenAt + ' 關）' : '');  /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
            api.fail({ delay: 1800, lines: [why + '：' + nameOf(tr.item), isOld ? '它上次出現在第 ' + tr.seenAt + ' 關' : '前面的關卡沒有出現過它'] });  /* api.fail({ delay, lines })：宣告「失敗」，delay 毫秒後進結算畫面，lines 是結算要多寫的說明行 */
        }
        kit.onTap(bOld, function () { judge(true); });  /* kit.onTap(元素, 函式)：幫元素綁定「點一下」的動作（手機觸控與電腦滑鼠通用，反應比一般 click 快） */
        kit.onTap(bNew, function () { judge(false); });
        /* 給測試／debug 用：api.solve 自動走出正解、api.wrong 故意走錯一步、api.state 回報目前狀態（瀏覽器自動測試會呼叫它們，玩家用不到）。 */
        api.solve = function () { judge(tr.kind === 'old'); };
        api.wrong = function () { judge(first ? null : tr.kind !== 'old'); };
    }

    /* 遊戲登記資料：id 代號、name 選單上的名稱、rule 玩法說明（**包起來的是粗體重點）、mount 進場函式、score 成績規格、test 給單元測試用的內部函式。 */
    var G = {
        id: ID,
        name: '這個看過嗎',
        rule: '每一關出現一個食物圖案和名稱。**判斷它是「新的」，還是前面的關卡「看過」了**。新圖案和看過的圖案會混在一起出現。**前幾關的圖案一定都是新的**（開始的第一題只能按「新的」），之後才考你看過沒有。下次再玩會從你最佳關卡的前一關開始。**答錯或來不及就結束**，每一關的限時比上一關多 1 秒，看你能撐到第幾關。',
        mount: mount,
        score: SCORE,
        test: { DISTINCT_LEVELS: DISTINCT_LEVELS, itemCount: itemCount, emojiOf: emojiOf, nameOf: nameOf, timeMs: timeMs, nextTrial: nextTrial, rating: rating, ITEMS: ITEMS, MAX_REPEAT: MAX_REPEAT, SAME_MAX: SAME_MAX, MAX_LEVEL: MAX_LEVEL, P_OLD: P_OLD, TIME0_S: TIME0_S, TIME_STEP_S: TIME_STEP_S }
    };
    /* 把這款遊戲登記給選單（沒有這行，選單就看不到它） */
    Reaction.register(G);
})();
