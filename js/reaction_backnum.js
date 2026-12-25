/* ═══════════════════════════════════════════════════════════════════
   reaction_backnum.js — 秒反應・倒背數字（原「倒背電話」）
   樣式：css/games/reaction_backnum.css（這款專屬的 class 一律以「backnum-」開頭；共用元件在 css/reaction_common.css）
   3×3 九宮格（數字 1～9）。先看格子依序發亮，再「倒著」把順序按回去：
   例如亮 1、2、3，就要按 3、2、1。看你能過第幾關。
   ───────────────────────────────────────────────────────────────────
   · 第 1、2 關亮 3 個，之後每過 SEQ_EVERY（2）關才多 1 個（第 3、4 關 4 個、第 5、6 關 5 個…）：
     數字增加得慢，玩家比較容易一關一關闖下去（同樣個數的兩關，靠亮燈速度變快來增加難度）。
   · 關卡制，按錯一次就結束（沒有「機會」次數）：結算看你闖到第幾關。
   · 一開始先用很大的字提醒「倒著順序按數字」。
   · 亮燈順序隨機，相鄰兩個不會是同一格（超過 9 個時格子會重複出現，但不會連續相同）。
   · 亮燈速度隨關卡線性加快（每格亮 LIT_START → LIT_END 秒）。
   · 成績＝通過關數（越多越好）。流程用 setTimeout 排程，不靠 rAF。
   ═══════════════════════════════════════════════════════════════════ */

/* （檔案結構說明見 js/reaction_sticks.js 開頭的「新手導讀」） */
(function () {
    'use strict';

    var ID = 'backnum';

    /* 世界排行榜的成績規格（欄位說明見 js/leaderboard.js 開頭）；資料庫 MF_games 裡 backnum 那一列要一致
       （node test/leaderboard/gen_games_sql.cjs 會從這裡產生 insert，test/reaction/t_leaderboard.js 會檢查兩邊是否一致）。 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 200 };
    var h = UI.h;
    var kit = Reaction.kit;

    /* 難度設定：想調難度只要改這一區的數字 */
    /* ═══ 可以自己調的參數 ═══ */
    /* 第 1 關要記幾個數字 */
    var SEQ_START = 3;            /* 第 1 關要記幾個 */
    var SEQ_EVERY = 2;            /* 每過幾關，要記的數字才多 1 個（2＝每兩關多一個） */
    var RAMP_LEVELS = 15;                       /* 第幾關起難度到頂（亮燈速度走完；要記的數字之後還會繼續變多，見 SEQ_EVERY） */
    var LIT_START = 0.7, LIT_END = 0.45;    /* 每格亮多久（秒） */
    var TIME_BASE_S = 15, TIME_PER_S = 3;     /* 輸入階段的時間限制（秒，V1.58.0，給得很寬裕）＝ TIME_BASE_S ＋ TIME_PER_S × 要按幾個數字：時間到就結束 */
    var GAP_S = 0.25;             /* 兩格之間的空檔（秒） */
    var SPLASH_MS = 2400;         /* 開場大字提醒停多久 */
    var CLEAR_MS = 900;                             /* 這一關結束後，畫面清空多久才開始下一關（毫秒） */

    function fmtBest(v) { return v == null ? '' : '最佳 ' + v + ' 關'; }

    /* ═══ 純函式（也給 Node 測試用）═══ */
    /* 第 level 關要記幾個：3 + 每過 2 關才多 1 個。Math.floor 是「無條件捨去」，
       所以第 1、2 關都是 3 個（floor(0/2)＝0、floor(1/2)＝0），第 3、4 關是 4 個（floor(2/2)＝1、floor(3/2)＝1）… */
    function seqLen(level) { return SEQ_START + Math.floor((level - 1) / SEQ_EVERY); }  /* Math.floor：無條件捨去成整數 */
    /* 每一格亮多久：kit.ramp 是線性難度，隨關卡從 0.7 秒平均縮短到 0.45 秒 */
    function litSec(level) { return kit.ramp(level, LIT_START, LIT_END, RAMP_LEVELS); }  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */
    /* 產生亮燈順序（1～9 的數字）。長度 ≤ 9 時用洗牌取前 L 個（不重複）；超過 9 就逐個隨機挑，但相鄰不能相同 */
    /* 亮燈順序：每格 1～9，相鄰不同；長度 ≤ 9 時盡量不重複（用洗牌取前 L 個） */
    function makeSeq(L, rand) {
        /* rand = rand || Math.random：沒有指定亂數函式就用內建的 */
        rand = rand || Math.random;
        var nums = [1, 2, 3, 4, 5, 6, 7, 8, 9], out = [];
        /* kit.shuffle 洗牌，.slice(0, L) 取前 L 個 */
        if (L <= 9) return kit.shuffle(nums, rand).slice(0, L);  /* kit.shuffle(陣列, rand)：把陣列隨機洗牌，回傳新陣列（不會動到原本的） */
        /* while：還沒湊滿 L 個就繼續挑 */
        while (out.length < L) {
            var n = kit.pick(nums, rand);               /* kit.pick(陣列, rand)：從陣列隨機挑一個元素 */
            /* 如果挑到的數字和上一個一樣就 continue（跳過這次，重挑） */
            if (out.length && out[out.length - 1] === n) continue;
            out.push(n);
        }
        return out;
    }
    /* slice() 先複製陣列再 reverse() 倒過來（reverse 會直接改原陣列，所以先複製避免弄壞原本的順序） */
    function reversed(seq) { return seq.slice().reverse(); }  /* slice()：複製一份陣列（之後改複本，不會動到原本的資料） */

    /* mount：遊戲進場點 */
    function mount(root, ctx) {
        var R = null;

        /* startAt：從第幾關開始（失敗後可從前 5 關繼續）*/
        /* round：開一局（失敗後可從前 5 關繼續，所以有 startAt 參數） */
        function round(startAt) {
            if (R) R.dispose();
            R = kit.round();
            var my = R;
            root.innerHTML = '';                        /* innerHTML = ''：把元素裡面的東西全部清掉 */

            /* level 關卡；cleared 已過幾關；seq 亮燈順序；want 要按的順序（倒過來）；idx 目前按到第幾個；runId 每次播放 +1，讓舊的排程知道自己過期 */
            var level = startAt || 1, cleared = level - 1, newRec = false, state = 'idle', seq = [], want = [], idx = 0, runId = 0;
            /* 建立畫面元素：標題、橫幅提示、九宮格、開場大字 */
            /* 最上方的資訊區（「第 N 關」＋要記幾個數字＋時間倒數橫條＋說明文字，V1.58.0 統一，見 kit.top） */
            var T = kit.top(root, { tip: true });
            var cd = null;                              /* cd：輸入階段的倒數（kit.countdown 的回傳物件） */
            var grid = h('div', { 'class': 'backnum-grid' });
            var splash = h('div', { 'class': 'backnum-splash' }, [h('div', { 'class': 'backnum-splash__big', text: '倒著順序' }), h('div', { 'class': 'backnum-splash__big', text: '按數字！' }), h('div', { 'class': 'backnum-splash__small', text: '例如亮 1、2、3，就要按 3、2、1' })]);
            /* cells：以數字當索引存放九顆按鈕（cells[1]…cells[9]） */
            var cells = [];
            for (var n = 1; n <= 9; n++) {
                /* 這個 (function (n) {...})(n) 是「立即執行函式」：為每個迴圈各自留住一份 n（舊式 JS 的 var 沒有區塊範圍，沒包起來的話所有按鈕都會共用同一個 n） */
                (function (n) {
                    var el = h('button', { 'class': 'backnum-cell', text: String(n) });
                    /* pointerdown：手指一碰到就算按下，比 click 更即時 */
                    el.addEventListener('pointerdown', function (e) { e.preventDefault(); tap(n); });  /* preventDefault：取消瀏覽器的預設動作（例如拖曳時的捲動、文字選取） */
                    cells[n] = el;
                    grid.appendChild(el);               /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
                })(n);
            }
            /* 把元素依序放進畫面 */
            [grid].forEach(function (x) { root.appendChild(x); });  /* forEach：對陣列的每個元素各做一次 */
            root.appendChild(splash);

            /* 更新標題列右側的小字 */
            function meta() { ctx.setMeta(kit.meta(['第 ' + level + ' 關', fmtBest(Reaction.getBest(ID))])); }  /* Reaction.getBest／setBest：讀／寫這款遊戲的個人最佳紀錄（存在手機的 localStorage） */
            /* 更新標題文字：顯示第幾關、要記幾個（按錯一次就結束，所以不用顯示「還能錯幾次」） */
            function paintHead() {
                T.setHead('第 ' + level + ' 關'); T.setInfo(seqLen(level) + ' 個數字');  /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
            }
            /* 設定橫幅的文字與樣式（cls 是顏色變化版） */
            function setBanner(text, cls) { T.setTip(text); T.tip.className = 'rx-tip' + (cls ? ' backnum-banner--' + cls : ''); }

            /* 讓某格閃一下 class（發亮、答對或答錯的顏色），ms 毫秒後移除 */
            function flash(n, cls, ms) {
                var el = cells[n];
                el.classList.add(cls);                  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
                my.after(ms, function () { el.classList.remove(cls); });
            }

            /* 播放亮燈順序：每格依序亮起，最後進入「輸入階段」 */
            function play() {
                /* runId 加 1：這次播放的編號 */
                var id = ++runId;
                state = 'show';
                idx = 0;
                paintHead();
                setBanner('看清楚順序…');
                /* lit 每格亮的毫秒數、gap 格子間的空檔、t 目前的時間軸（從 400ms 開始） */
                var lit = litSec(level) * 1000, gap = GAP_S * 1000, t = 400;
                /* 用 forEach 為每個數字排一個「幾毫秒後亮起」的計時器：my.after(延遲, 函式) */
                seq.forEach(function (n) {
                    my.after(t, function () { if (id === runId) { flash(n, 'backnum-cell--lit', lit); Sfx.play('tick'); } });  /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
                    t += lit + gap;
                });
                /* 全部亮完後切換到輸入階段 */
                my.after(t, function () {
                    if (id !== runId) return;
                    state = 'input';
                    /* 操作提示（只在第一次進遊戲時）：手指縮放，擺在「要先按的那一格」上＝剛才亮的順序裡最後亮的那一格（要倒著按） */
                    if (Reaction.kit.once('backnum.hint')) Reaction.kit.hintOn(root, cells[seq[seq.length - 1]], { mode: 'tap', text: '請倒著點擊，先點這一格' });  /* kit.once(key)：同一個頁面只有第一次回傳 true（用來讓提示只出現一次） */
                    setBanner('換你了：倒著按！', 'go');
                    Sfx.play('go');
                    /* 時間限制（V1.58.0）：輸入階段開始倒數（kit.countdown：時間橫條由左向右增長）；時間到就結束 */
                    cd = kit.countdown(my, T.time, (TIME_BASE_S + TIME_PER_S * want.length) * 1000, function () { if (id === runId && state === 'input') timeUp(); });
                });
            }

            /* 開始一關 */
            function startLevel() {
                if (my.dead) return;
                /* 產生這關的亮燈順序 */
                seq = makeSeq(seqLen(level));
                /* 要按的順序＝亮燈順序倒過來 */
                want = reversed(seq);
                try { console.info('[倒背數字] 第 ' + level + ' 關：亮燈順序 ' + seq.join('、') + '；要按 ' + want.join('、') + '；每格亮 ' + litSec(level).toFixed(2) + ' 秒'); } catch (e) { }
                meta();
                play();
            }

            /* tap：處理按下數字 n */
            function tap(n) {
                if (state !== 'input') return;
                /* 按對了：要按的順序 want 的第 idx 個 */
                if (n === want[idx]) {
                    flash(n, 'backnum-cell--ok', 350);
                    Sfx.play('ok');
                    idx++;
                    /* 全部按完＝過關 */
                    if (idx >= want.length) {
                        state = 'clear'; if (cd) cd.stop(); T.time.clear();
                        cleared = level;
                        if (Reaction.setBest(ID, cleared, function (v, b) { return v > b; })) newRec = true;
                        meta();
                        setBanner('過關！', 'ok');
                        Sfx.play('win');
                        level++;
                        kit.passCard(my, { level: cleared, host: root, hold: CLEAR_MS }, startLevel);
                    }
                    return;
                }
                /* 按錯：一次就結束（沒有機會次數），先讓錯的那格紅一下，再顯示結算 */
                state = 'wrong'; if (cd) cd.stop();     /* 時間橫條停在原地 */
                flash(n, 'backnum-cell--bad', 700);
                Sfx.play('bad');
                setBanner('按錯了！', 'bad');
                my.after(kit.endWait(900), function () {
                    /* kit.resumeFrom：失敗後可從前 5 關繼續 */
                    var back = kit.resumeFrom(level);
                    kit.result(root, {                  /* kit.result：顯示結算卡片（成績、評語、再玩一次…），並自動記最佳紀錄、送世界排行榜 */
                        score: cleared,        /* 世界排行榜成績（跟 setBest 存的同一個數字） */
                        num: cleared + ' 關', label: cleared >= 8 ? '記憶力驚人！' : (cleared >= 4 ? '很不錯！' : '再試一次，會更準！'),
                        lines: ['第 ' + level + ' 關要按：' + want.join('、'), '你按到 ' + n + '，應該是 ' + want[idx]],
                        isNew: newRec, sfx: cleared >= 5 ? 'win' : 'fail', onAgain: function () { round(1); },
                        resume: { level: back, run: function () { round(back); } }
                    });
                });
            }

            /* 時間到還沒按完：一次就結束（跟按錯一樣），再顯示結算 */
            function timeUp() {
                state = 'wrong';
                Sfx.play('bad');
                setBanner('時間到了！', 'bad'); kit.timedOut();          /* 時間到：成績不好時舞獅用昏倒的臉（見 kit.lionMood） */
                my.after(kit.endWait(900), function () {
                    var back = kit.resumeFrom(level);
                    kit.result(root, {                  /* kit.result：顯示結算卡片（成績、評語、再玩一次…），並自動記最佳紀錄、送世界排行榜 */
                        score: cleared,
                        num: cleared + ' 關', label: cleared >= 8 ? '記憶力驚人！' : (cleared >= 4 ? '很不錯！' : '再試一次，會更準！'),
                        lines: ['第 ' + level + ' 關要按：' + want.join('、'), '時間到了，只按對了 ' + idx + ' 個'],
                        isNew: newRec, sfx: cleared >= 5 ? 'win' : 'fail', onAgain: function () { round(1); },
                        resume: { level: back, run: function () { round(back); } }
                    });
                });
            }

            /* G.debug：測試用後門 */
            G.debug = {
                state: function () { return { level: level, state: state, seq: seq.slice(), want: want.slice(), idx: idx, cleared: cleared }; },
                tapNext: function () { if (state === 'input') tap(want[idx]); return state; },
                tapWrong: function () { if (state === 'input') tap(want[idx] === 9 ? 1 : want[idx] + 1); return state; }
            };

            /* 開場流程：大字提醒 → 開始第 1 關 */
            /* 開場：大字提醒 → 開始第 1 關 */
            setBanner('');
            T.setHead('準備…');
            Sfx.play('go');
            /* SPLASH_MS 後隱藏開場大字並開始第一關 */
            my.after(SPLASH_MS, function () { splash.hidden = true; startLevel(); });
        }

        /* V1.34.0：從「個人最佳關卡 − 5」開始（沒玩過就是第 1 關），見 kit.enter（reaction_kit.js） */

        kit.enter(ID, round);
    }

    /* 遊戲身分證 */
    var G = {
        id: ID,
        name: '倒背數字',
        rule: '九宮格會依序亮起幾個數字，請**「倒著順序」把它們按回去**，例如亮 1、2、3 就按 3、2、1。每過兩關多一個數字、亮得越來越快，**按錯一次或時間到就結束**，看你能闖到第幾關！',
        mount: mount,
        /* 世界排行榜的成績規格 */
        score: SCORE,
        test: { seqLen: seqLen, litSec: litSec, makeSeq: makeSeq, reversed: reversed, SEQ_START: SEQ_START, SEQ_EVERY: SEQ_EVERY }
    };
    /* 登記到遊戲清單 */
    Reaction.register(G);
})();
