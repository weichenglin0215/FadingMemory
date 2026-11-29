/* ═══════════════════════════════════════════════════════════════════
   reaction_spot.js — 秒反應・大家來找碴
   樣式：css/games/reaction_spot.css（這款專屬的 class 一律以「spot-」開頭；共用元件在 css/reaction_common.css）
   4×4 共 16 格，15 格同色、1 格的色相／彩度／明度有些微差異，找出那一格。
   答對就進下一關（差異會越來越小）；答錯就結束，分數＝過了幾關。
   ───────────────────────────────────────────────────────────────────
   · 顏色用 HSV（不是 HSL）：HSL 在 L=100 時無論 S 多少都會變成白色，等於
     明度的變化會把彩度的差異整個蓋掉；HSV 的 V（明度）不會被 S 這樣牽連。
   · 人眼對這三個頻道的敏感度不一樣：明度(V)最敏感、色相(H)其次、彩度(S)
     最不敏感。下面用同一把「知覺差異」尺，換算成三個頻道各自要改多少「原始
     單位」，而不是三個頻道各自用差不多的原始數字——不然同樣是「差 20」，
     V 差 20 玩家會覺得差很多、S 差 20 卻幾乎看不出來，難度曲線感覺忽難忽易，
     不是平順地變難。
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

    /* 難度曲線都寫成變數，想調難度改這裡就好 */
    /* ═══ 難度曲線：全部寫成變數，覺得曲線不對就直接改這裡 ═══
       PERCEPT：單一一條「知覺差異」線性遞減曲線（跟頻道無關）：第 1 關 → 第 RAMP_LEVELS 關。
       WEIGHT：知覺差異換算成各頻道「原始單位」要乘的倍率——換算基準是
       「V 差 10 ≈ H 差 20 ≈ S 差 20，人眼感受到的差異程度接近」，所以 V 的
       倍率是 1.0，H／S 的倍率是 2.0。同一個「知覺差異」數字，套到不同頻道，
       算出來的原始改變量不一樣，但人眼感受到的難度應該接近，不會忽難忽易。
       BASE：底色的 S／V 範圍，刻意收在中段，避免太淡、太暗讓差異看不出來。 */
    var RAMP_LEVELS = 30;                       /* 第幾關起難度到頂（之後維持最難）*/
    /* PERCEPT：「知覺差異」[第 1 關, 到頂]；到頂的值是人眼分辨的極限附近 */
    var PERCEPT = [24, 2.2];
    /* WEIGHT：把知覺差異換成各頻道原始單位要乘的倍率（人眼對明度最敏感，所以 V 的倍率最小） */
    var WEIGHT = { h: 1.5, s: 2.0, v: 1.0 };
    /* BASE：底色的飽和度 s、明度 v 範圍 */
    var BASE = {
        s: { lo: 80, hi: 80 },
        v: { lo: 80, hi: 80 }
    };

    /* 第 level 關的知覺差異（線性遞減，第 RAMP_LEVELS 關之後維持不變） */
    function perceptFor(level) {
        return Reaction.kit.ramp(level, PERCEPT[0], PERCEPT[1], RAMP_LEVELS);
    }
    /* 把知覺差異換算成指定頻道（h 色相、s 彩度、v 明度）要改多少 */
    function diffFor(level, ch) {
        return perceptFor(level) * WEIGHT[ch];
    }

    /* 產生「不一樣的那一格」的顏色：把指定頻道加或減 delta（超出範圍就反方向） */
    function oddColor(base, ch, delta) {
        var sign = Math.random() < 0.5 ? 1 : -1;
        if (ch === 'h') return { h: (base.h + sign * delta + 360) % 360, s: base.s, v: base.v };
        var val = base[ch] + sign * delta;
        if (val < 8 || val > 92) val = base[ch] - sign * delta;
        val = Math.max(6, Math.min(94, val));
        var out = { h: base.h, s: base.s, v: base.v };
        out[ch] = val;
        return out;
    }

    /* HSV 轉 RGB：CSS 沒有原生 hsv() 函式，要先換算成 rgb() 才能畫在畫面上 */
    /* HSV → RGB：CSS 沒有原生 hsv()，顏色要先換算成 rgb() 才能畫上畫面。 */
    function hsvToRgb(hh, ss, vv) {
        var s = ss / 100, v = vv / 100;
        var c = v * s;
        var hp = hh / 60;
        var x = c * (1 - Math.abs(hp % 2 - 1));         /* Math.abs：取絕對值（去掉負號） */
        var r1 = 0, g1 = 0, b1 = 0;
        if (hp < 1) { r1 = c; g1 = x; b1 = 0; }
        else if (hp < 2) { r1 = x; g1 = c; b1 = 0; }
        else if (hp < 3) { r1 = 0; g1 = c; b1 = x; }
        else if (hp < 4) { r1 = 0; g1 = x; b1 = c; }
        else if (hp < 5) { r1 = x; g1 = 0; b1 = c; }
        else { r1 = c; g1 = 0; b1 = x; }
        var m = v - c;
        return { r: Math.round((r1 + m) * 255), g: Math.round((g1 + m) * 255), b: Math.round((b1 + m) * 255) };  /* Math.round：四捨五入成整數 */
    }
    /* 把 HSV 顏色轉成 CSS 的 rgb() 字串 */
    function css(c) {
        var rgb = hsvToRgb(c.h, c.s, c.v);
        return 'rgb(' + rgb.r + ',' + rgb.g + ',' + rgb.b + ')';
    }

    /* 色相是圓的（0 度＝360 度），所以兩個色相的差要取繞圈最短的那一段 */
    /* 色相是圓的（0 度＝360 度），345 度跟 23 度中間只差 38 度（繞近路），不是 322 度（繞遠路）；
       直接 |a-b| 在跨過 0／360 的地方會算出這種明顯不合理的超大差異，一定要取繞圈最短的那一段。 */
    function hueDiff(a, b) {
        var d = Math.abs(a - b) % 360;
        return d > 180 ? 360 - d : d;
    }

    /* 組出一列資料給 console.table 用，方便核對難度曲線（驗證用） */
    function diffRow(level, ch, base, odd) {
        var CH_NAME = { h: '色相 H', s: '彩度 S', v: '明度 V' };
        return {
            關卡: level,
            這關抽到的頻道: CH_NAME[ch],
            知覺差異: perceptFor(level).toFixed(1),
            '正常格 H°': Math.round(base.h), '正常格 S%': Math.round(base.s), '正常格 V%': Math.round(base.v),
            '差異格 H°': Math.round(odd.h), '差異格 S%': Math.round(odd.s), '差異格 V%': Math.round(odd.v),
            'ΔH(度)': Math.round(hueDiff(base.h, odd.h)),
            'ΔS(%)': Math.round(Math.abs(odd.s - base.s)),
            'ΔV(%)': Math.round(Math.abs(odd.v - base.v))
        };
    }

    /* 隨機產生這一關的底色 */
    function randBase() {
        return {
            h: Math.random() * 360,
            s: BASE.s.lo + Math.random() * (BASE.s.hi - BASE.s.lo),
            v: BASE.v.lo + Math.random() * (BASE.v.hi - BASE.v.lo)
        };
    }

    /* 驗證用（一）：把 1～21 關的難度曲線印在主控台，看知覺差異是不是平順遞減 */
    /* 驗證用（一）：把第 1～21 關「正常格」與「差異格」各自抽一組樣本列在主控台，
       方便直接核對「知覺差異」是不是平順遞減、不管抽到哪個頻道都一樣平順——
       注意這是獨立抽樣，跟畫面上實際玩到哪一關用的是不同一次的隨機結果，
       兩邊的顏色不會對得起來，純粹是「曲線長什麼樣子」的參考。
       真的要核對「畫面上這關」的數值，看下面的「驗證用（二）」。 */
    function logLevelTable() {
        if (!window.console || !console.table) return;
        var rows = [];
        for (var level = 1; level <= 21; level++) {
            var base = randBase();
            var ch = ['h', 's', 'v'][Math.floor(Math.random() * 3)];  /* Math.floor：無條件捨去成整數 */
            var odd = oddColor(base, ch, diffFor(level, ch));
            rows.push(diffRow(level, ch, base, odd));
        }
        console.log('大家來找碴：第 1～21 關的難度曲線參考樣本（HSV、知覺差異已加權；跟實際畫面是各自獨立抽的，顏色不會相同，只看「知覺差異」那欄是否平順遞減）');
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

            /* 決定這一關的底色、哪個頻道不同、不同的那一格的位置和顏色 */
            var base = randBase();
            var ch = ['h', 's', 'v'][Math.floor(Math.random() * 3)];
            var delta = diffFor(level, ch);
            var oddIdx = Math.floor(Math.random() * N);
            var odd = oddColor(base, ch, delta);

            /* 驗證用（二）：印出畫面上實際使用的顏色，可以和畫面核對 */
            /* 驗證用（二）：這一關畫面上實際用的顏色，跟 logLevelTable() 的參考樣本不同，
               這裡印的才是「現在螢幕上看到的」這一組，可以直接拿數值跟畫面截圖核對。 */
            if (window.console && console.table) console.table([diffRow(level, ch, base, odd)]);

            /* 最上方的資訊區（「第 N 關」＋時間倒數橫條＋說明文字，V1.58.0 統一，見 kit.top） */
            T = Reaction.kit.top(root, { tip: '找出顏色不一樣的那一格' });
            T.setHead('第 ' + level + ' 關');  /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
            /* 16 格的容器，CSS Grid 排成 4×4 */
            var grid = h('div', { 'class': 'spot-grid' });
            /* (function (i) {...})(i)：立即執行函式，讓每格的點擊事件記住自己的編號 */
            for (var i = 0; i < N; i++) {
                (function (i) {
                    var tile = h('button', { 'class': 'spot-tile' });
                    tile.style.background = css(i === oddIdx ? odd : base);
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
                level++;
                UI.wait(450).then(round);
                return;
            }
            if (window.Sfx) Sfx.play('bad');
            if (tile) tile.classList.add('spot-tile--bad');
            grid.children[oddIdx].classList.add('spot-tile--ok');
            var isNew = Reaction.setBest(ID, level, function (v, b) { return v > b; });
            ctx.setMeta(fmtBest(Reaction.getBest(ID)));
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
        rule: '4×4 共 16 個方格，其中 15 格顏色完全一樣，**只有 1 格的顏色略有不同**（色相、彩度或明度）。點下你覺得不一樣的那一格；答對就進下一關，差異會越來越小，越後面要越仔細看。**答錯或時間到就結束**，每一關限時 1 分鐘，比比看能撐到第幾關。',
        mount: mount,
        /* 世界排行榜的成績規格 */
        score: SCORE
    });
})();
