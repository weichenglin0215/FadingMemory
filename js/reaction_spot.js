/* ═══════════════════════════════════════════════════════════════════
   reaction_spot.js — 秒反應・大家來找碴
   樣式：css/games/reaction_spot.css（這款專屬的 class 一律以「spot-」開頭；共用元件在 css/reaction_common.css）
   4×4 共 16 格，15 格同色、1 格的色相／彩度／明度有些微差異，找出那一格。
   答對就進下一關（差異會越來越小）；答錯就結束，分數＝過了幾關。
   ───────────────────────────────────────────────────────────────────
   · **顏色差多少用「人眼色差 ΔE00」來定（V1.63.0.0 玩家意見：同一關不管差的是色相、彩度還是明度，難度要一樣）**。
     以前用 HSV 百分比加倍率估算，實測同一關三種題目的難度差很多（彩度題只有色相題的一半明顯）。
     現在用 CIEDE2000（ISO/CIE 11664-6，見 js/color_sense.js）：決定「這一關差幾個 ΔE00」之後，
     沿著抽到的那一項（色相／彩度／明度）找出剛好差這麼多的顏色，三種題目看起來一樣難。
   · 螢幕只能顯示整數的 RGB，四捨五入後的實際色差會偏一點：偏太多就換一個底色重抽。
   · 這一局遊戲的底色刻意用純黑（跟整站的宣紙暖色調不同），理由是色彩判斷
     類的遊戲，背景顏色會透過同時對比（simultaneous contrast）影響色塊看起來
     的樣子；黑色是色彩判斷最中性的背景，不會偏向任何一個色相或亮度。
   ═══════════════════════════════════════════════════════════════════ */

/* （這款是較早寫的遊戲，結構比較簡單：直接在 mount 裡用變數 level 記關卡，不用 kit.round；共通結構的說明見 js/reaction_sticks.js 開頭的「新手導讀」） */
(function () {
    'use strict';

    /* 遊戲代號 */
    var ID = 'spot';
    /* UI.h：建立 HTML 元素的小工具 */
    var h = UI.h;
    /* N：格子總數 16（4×4） */
    var N = 16;
    var TIME_S = 60;                            /* 每一關的時間限制（秒，V1.58.0，給得很寬裕）：時間到還沒選就算答錯、挑戰結束 */

    /* 世界排行榜的成績規格（欄位說明見 js/leaderboard.js 開頭；資料庫 MF_games 裡 spot 那一列要一致）。
       成績是「撐到第幾關」＝整數、越大越好，所以不需要 4 位小數那一套（decimals: 0）。 */
    var SCORE = { better: 'max', decimals: 0, format: '第 {v} 關', label: '關卡', min: 1, max: 200 };

    /* 最佳紀錄文字 */
    function fmtBest(v) { return v == null ? '' : '最佳 第 ' + v + ' 關'; }

    /* ═══ 難度曲線：全部寫成變數，覺得曲線不對就直接改這裡 ═══
       DE00：「不一樣的那一格」跟其他格差幾個 ΔE00（人眼色差）：[第 1 關, 到頂]，線性遞減；色相、彩度、明度三種題目用同一個數字。
             ΔE00 約 18＝一眼就看得出；約 5＝要看一下；約 1.5＝人眼分辨的極限附近（要非常仔細比）。
       BASE_L／BASE_C：底色的明度 L、彩度 C 範圍（CIELAB LCh）：中間明度、中高彩度，人眼最容易比較，三種屬性也都改得出第 1 關的差距。
       DE_TOL：8 位元四捨五入後的實際色差和設計值最多差幾成（至少容許 0.12），超過就換一個底色重抽。 */
    var RAMP_LEVELS = 30;                       /* 第幾關起難度到頂（之後維持最難）*/
    var DE00 = [18, 1.5];
    var BASE_L = [48, 62];
    var BASE_C = [36, 52];
    var DE_TOL = 0.06;

    /* 第 level 關的色差 ΔE00（線性遞減，第 RAMP_LEVELS 關之後維持不變） */
    function deFor(level) {
        return Reaction.kit.ramp(level, DE00[0], DE00[1], RAMP_LEVELS);  /* kit.ramp：讓數值隨關卡線性變化（難度曲線的基本工具） */
    }

    /* 出一關的顏色：隨機抽「改哪一項」，回傳 { level, dim, target（設計的 ΔE00）, real（畫面上實際的 ΔE00）, base（正常格 RGB）, odd（差異格 RGB） } */
    function makeRound(level, rand) {
        rand = rand || Math.random;                     /* 沒有傳亂數函式就用 Math.random（測試時可以傳固定的亂數，結果才能重現） */
        var de = deFor(level), dim = ColorSense.DIMS[Math.floor(rand() * ColorSense.DIMS.length)], best = null;  /* Math.floor：無條件捨去成整數 */
        for (var t = 0; t < 60; t++) {
            var lab = ColorSense.pickBase(rand, de, { L: BASE_L, C: BASE_C });   /* 抽一個三種屬性都改得出 de 的底色 */
            var moved = ColorSense.shift(lab, dim, de, rand() < 0.5 ? 1 : -1);    /* 只沿著 dim 改到色差剛好＝de */
            if (!moved) continue;
            var base = ColorSense.toRgb8(lab), odd = ColorSense.toRgb8(moved.lab);
            var real = ColorSense.rgbDeltaE00(base, odd), err = Math.abs(real - de);
            if (!best || err < best.err) best = { level: level, dim: dim, target: de, real: real, base: base, odd: odd, err: err };
            if (err <= Math.max(0.12, de * DE_TOL)) break;                       /* 夠接近設計值了 */
        }
        return best;
    }

    /* 把 RGB 物件轉成 CSS 的 rgb() 字串 */
    function css(c) {
        return 'rgb(' + c.r + ',' + c.g + ',' + c.b + ')';
    }

    /* 組出一列資料給 console.table 用，方便核對難度曲線（驗證用） */
    function diffRow(q) {
        return {
            關卡: q.level,
            改的屬性: ColorSense.DIM_NAME[q.dim],
            '設計 ΔE00': q.target.toFixed(4),
            '畫面 ΔE00': q.real.toFixed(4),
            正常格: css(q.base),
            差異格: css(q.odd)
        };
    }

    /* 驗證用（一）：把第 1～30 關各抽一組樣本列在主控台，看色差是不是平順遞減、不管抽到哪一項都一樣
       （這是獨立抽樣，顏色跟畫面上實際玩到的不會一樣；要核對畫面上這一關看「驗證用（二）」） */
    function logLevelTable() {
        if (!window.console || !console.table) return;
        var rows = [];
        for (var level = 1; level <= RAMP_LEVELS; level++) rows.push(diffRow(makeRound(level)));
        console.log('大家來找碴：第 1～' + RAMP_LEVELS + ' 關的難度曲線參考樣本（人眼色差 CIEDE2000）');
        console.table(rows);
    }

    /* mount：遊戲進場點 */
    function mount(root, ctx) {
        /* 替整個畫面加上黑底 class（樣式在 css/games/reaction_spot.css 的 .spot-dark-bg） */
        root.classList.add('spot-dark-bg');             /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
        logLevelTable();
        /* level：目前關卡 */
        /* V1.34.0：從「個人最佳關卡 − 4」開始，沒玩過就是第 1 關（kit.entryLevel，見 reaction_kit.js） */
        var level = Reaction.kit.entryLevel(ID, 0);          /* 這兩款的成績本身就是「撐到第幾關」，所以舊紀錄不用再 ＋1 */
        var R = null, cd = null, T = null;                   /* R：這一關的計時器管家（kit.round）；cd：這一關的倒數（kit.countdown 的回傳物件）；T：最上方的資訊區（kit.top） */

        /* round：畫一關 */
        function round() {
            if (R) R.dispose();                         /* 換關：上一關的計時器全部作廢 */
            R = Reaction.kit.round();
            root.innerHTML = '';                        /* innerHTML = ''：把元素裡面的東西全部清掉 */
            var best = fmtBest(Reaction.getBest(ID));   /* Reaction.getBest／setBest：讀／寫這款遊戲的個人最佳紀錄（存在手機的 localStorage） */
            ctx.setMeta('第 ' + level + ' 關' + (best ? '・' + best : ''));
            Reaction.leaveScore = function () { return level > 1 ? level - 1 : null; };      /* 玩到一半按「返回」時，已經完成到第幾關（V1.57.0；見 kit.settleOnLeave） */

            /* 決定這一關改哪一項、兩種顏色、不同的那一格的位置 */
            var q = makeRound(level);
            var oddIdx = Math.floor(Math.random() * N);

            /* 驗證用（二）：這一關畫面上實際用的顏色（跟 logLevelTable() 的參考樣本不同） */
            if (window.console && console.table) console.table([diffRow(q)]);

            /* 最上方的資訊區（「第 N 關」＋時間倒數橫條＋說明文字，V1.58.0 統一，見 kit.top） */
            T = Reaction.kit.top(root, { tip: '找出顏色不一樣的那一格' });
            T.setHead('第 ' + level + ' 關');  /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
            /* 16 格的容器，CSS Grid 排成 4×4 */
            var grid = h('div', { 'class': 'spot-grid' });
            /* (function (i) {...})(i)：立即執行函式，讓每格的點擊事件記住自己的編號 */
            for (var i = 0; i < N; i++) {
                (function (i) {
                    var tile = h('button', { 'class': 'spot-tile' });
                    tile.style.background = css(i === oddIdx ? q.odd : q.base);
                    tile.addEventListener('click', function () { answer(i === oddIdx, tile, grid, oddIdx); });
                    grid.appendChild(tile);
                })(i);
            }
            root.appendChild(grid);
            /* 時間限制（V1.58.0）：kit.countdown 讓時間橫條由左向右增長；時間到還沒選就算答錯 */
            cd = Reaction.kit.countdown(R, T.time, TIME_S * 1000, function () { answer(false, null, grid, oddIdx, true); });
            /* 操作提示（只在第一次進遊戲時）：手指縮放，擺在這一關「顏色不一樣的那一格」上（提醒玩家怎麼玩，也等於第一關的答案） */
            if (Reaction.kit.once('spot.hint')) Reaction.kit.hintOn(root, grid.children[oddIdx], { mode: 'tap', text: '請點擊不一樣的色塊' });  /* kit.once(key)：同一個頁面只有第一次回傳 true（用來讓提示只出現一次） */
        }

        /* 答題：答對進下一關；答錯顯示正確位置並結算 */
        function answer(ok, tile, grid, oddIdx, timeout) {
            if (cd) { cd.stop(); cd = null; }          /* 答了：停掉這一關的倒數（時間到的話時間橫條停在整條紅色） */
            if (!timeout) T.time.clear();
            Array.prototype.forEach.call(grid.children, function (t) { t.disabled = true; });
            if (ok) {
                if (window.Sfx) Sfx.play('ok');         /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
                tile.classList.add('spot-tile--ok');
                var done = level++;
                Reaction.kit.passCard(R, { level: done, host: root, hold: 450 }, round);
                return;
            }
            if (window.Sfx) Sfx.play('bad');
            if (tile) tile.classList.add('spot-tile--bad');
            grid.children[oddIdx].classList.add('spot-tile--ok');
            var isNew = Reaction.setBest(ID, level, function (v, b) { return v > b; });
            ctx.setMeta(fmtBest(Reaction.getBest(ID)));
            Reaction.kit.timedOut(timeout);          /* 時間到：成績不好時舞獅用昏倒的臉（見 kit.lionMood） */
            UI.wait(700).then(function () {
                /* 結算卡片疊在棋盤上（跟其他遊戲同一套 CSS：drop-result-overlay） */
                /* 不清空畫面：保留剛剛那一格的提示（哪格答錯了、哪格才是真正不一樣的顏色）
                   留在背景，結算卡片疊一層半透明底蓋在上面——跟「神準落下」結算畫面
                   同一套處理方式、同一組 CSS class（drop-result-overlay/-card 定義在
                   css/games/reaction_spot.css，是跨遊戲共用的樣式，不是神準落下專屬）。卡片本身
                   是亮色（--c-card），所以卡片裡的文字要用一般（亮底深字）樣式，
                   不能用給純黑底用的 --on-dark 版本，不然字會變成白色、看不清楚。 */
                /* 結算彈窗（公版 kit.result）：帶 score 會在彈窗「已經在畫面上」之後才自動送世界排行榜
                   （排行榜靠「畫面上有沒有結算卡片」判斷玩家是不是還在看結果，太早送的話恭喜就只剩小提示） */
                Reaction.kit.result(root, {             /* kit.result：顯示結算卡片（成績、評語、再玩一次…），並自動記最佳紀錄、送世界排行榜 */
                    num: '第 ' + level + ' 關', label: timeout ? '時間到了，挑戰結束' : '答錯了，挑戰結束', isNew: isNew, score: level, level: level,
                    sfx: level >= 8 ? 'win' : 'fail', onAgain: function () { level = 1; round(); }
                });
            });
        }

        round();
        Reaction.kit.entryNotice(ID, level);
    }

    /* Reaction.register：把這款遊戲登記到遊戲清單 */
    Reaction.register({
        id: ID,
        name: '大家來找碴',
        rule: '4×4 共 16 個方格，其中 15 格顏色完全一樣，**只有 1 格的顏色略有不同**（色相、彩度或明度，三種用人眼色差換算過，難度一樣）。點下你覺得不一樣的那一格；答對就進下一關，差異會越來越小，越後面要越仔細看。**答錯或時間到就結束**，每一關限時 1 分鐘，比比看能撐到第幾關。',
        mount: mount,
        /* 世界排行榜的成績規格 */
        score: SCORE,
        /* test：給單元測試（test/reaction/t_spot.js）用的內部函式與參數，遊戲本身不會用到 */
        test: { deFor: deFor, makeRound: makeRound, RAMP_LEVELS: RAMP_LEVELS, DE00: DE00, BASE_L: BASE_L, BASE_C: BASE_C, N: N }
    });
})();
