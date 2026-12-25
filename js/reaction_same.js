/* ═══════════════════════════════════════════════════════════════════
   reaction_same.js — 秒反應・相同嗎？（原「跟前面一樣嗎」）
   樣式：css/games/reaction_same.css（這款專屬的 class 一律以「same-」開頭；共用元件在 css/reaction_common.css）
   畫面分成上下兩格。先在上格亮出一組圖案，然後上格變成空白，再在下格亮出第二組、同時出現最下面兩顆按鈕「不相同」「相同」，
   判斷兩組是不是**一模一樣**（圖案一樣、位置也一樣）。答案按鈕永遠只有這兩顆。圖案全部貼自 img/emoji/emoji.png（js/emoji_png.js）。
   ───────────────────────────────────────────────────────────────────
   V1.68 玩家意見重做：拿掉所有數學題與幾何圖形題，只考「圖案辨識」。難度靠三件事往上加：
     ① 圖案數量：第 1 題 1 個，第 2 題起 2 個，之後 3、4、5、6 個（COUNT_FROM）。
     ② 位置組合：「不相同」的題目常常只是兩個圖案**交換位置**（內容一樣、擺法不同）。
     ③ 相似度：前面是水果，接著每個圖案來自不同種類（好分辨），越後面越常整組同一類（全部交通工具、全部圓臉…最難）。
   · 「一樣」與「不一樣」每 10 題裡各 5 題（洗牌決定哪幾題是一樣），不是每題擲骰子。
   · 答錯或超時就結束（沒有「機會」次數）。成績＝答對題數（越多越好）。
   ═══════════════════════════════════════════════════════════════════ */

/* （檔案結構說明見 js/reaction_sticks.js 開頭的「新手導讀」） */
(function () {
    'use strict';

    var ID = 'same';

    /* 世界排行榜的成績規格（欄位說明見 js/leaderboard.js 開頭）；資料庫 MF_games 裡 same 那一列要一致
       （node test/leaderboard/gen_games_sql.cjs 會從這裡產生 insert，test/reaction/t_leaderboard.js 會檢查兩邊是否一致）。 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 題', label: '答對題數', min: 1, max: 500 };
    var h = UI.h;
    var kit = Reaction.kit;

    /* 難度的設定都集中在這裡，想調難度只改這一區 */
    /* ═══ 可以自己調的參數 ═══ */
    /* 難度從第 1 題線性變到第 RAMP_LEVELS 題，之後維持最難 */
    var RAMP_LEVELS = 30;
    var SHOW_START = 1.1, SHOW_END = 0.8;       /* 上格顯示秒數（只有 1 個圖案時） */
    var SHOW_PER_ITEM = 0.3;                    /* 每多一個圖案，上格多亮幾秒 */
    var BLANK_START = 0.5, BLANK_END = 1.0;     /* 上格空白秒數 */
    var ASK_START = 4.0, ASK_END = 2.2;         /* 看到下格後的作答時限（秒，只有 1 個圖案時） */
    var ASK_PER_ITEM = 0.25;                    /* 每多一個圖案，作答多給幾秒 */
    var COUNT_FROM = [1, 2, 5, 12, 20, 28];     /* 第幾題起放 1、2、3、4、5、6 個圖案 */
    var MIX_FROM = 8;                           /* 第幾題起除了水果，也出其他種類的圖案（在這之前全部是水果） */
    var ONE_KIND_P = [0.2, 0.9];                /* 整組圖案都是同一類（最難分）的機率：第 MIX_FROM 題 → 到頂 */
    var FACE_FROM = 14;                         /* 第幾題起出「圓臉」這一類（彼此最像） */
    var SWAP_ONLY_UNTIL = 7;                    /* 第 2～幾題的「不相同」一律是兩個圖案交換位置 */
    var SWAP_P = 0.5;                           /* 之後「不相同」是「交換位置」的機率（其餘是換掉其中一個） */
    /* 揭曉答案後停多久（毫秒）才出下一題 */
    var REVEAL_MS = 1100;

    /* 圖案清單（全部要在 emoji 圖集裡；新增之後重跑 node test/reaction/make_emoji_png.mjs --write） */
    var GROUPS = {
        fruit: ['🍇', '🍈', '🍉', '🍊', '🍋', '🍌', '🍍', '🥭', '🍎', '🍏', '🍐', '🍑', '🍒', '🍓', '🥝', '🍅'],
        vehicle: ['🚗', '🚘', '🚙', '🚚', '🚛', '🚜', '🏎', '🏍', '🛵', '🛺', '🚲', '🛴', '✈', '🛩', '🚁', '🚢', '🛳', '⛵', '🚀', '🛸'],
        animal: ['🐶', '🐺', '🦊', '🦝', '🐱', '🦁', '🐯', '🐮', '🐷', '🐗', '🐰', '🐻', '🐨', '🐼', '🐴', '🦄', '🦓', '🐵'],
        person: ['👨', '🧑', '👧', '👦', '🧒', '👵', '👴', '🧓', '👩‍🦰', '👨‍🦰', '👩‍🦱', '👨‍🦱', '👩‍🦳', '👨‍🦳', '👱‍♀', '👱‍♂', '🧔', '👲'],
        face: ['😀', '😃', '😄', '😁', '😆', '😅', '🙂', '😉', '😊', '😗', '😙', '😚', '😋', '😛', '😜', '😝', '😐', '😑', '😶', '😏', '😒', '🙄', '😌', '😔']
    };
    var GROUP_NAME = { fruit: '水果', vehicle: '交通工具', animal: '動物', person: '人臉', face: '圓臉' };
    var MIX = 'mix';                            /* 這一題每個圖案來自不同種類 */

    /* 最佳紀錄顯示文字 */
    function fmtBest(v) { return v == null ? '' : '最佳 ' + v + ' 題'; }

    /* ═══ 純函式（也給 Node 測試用）═══ */
    /* 難度進度 0～1：clamp 把值限制在 0 到 1 之間 */
    function prog(q, from) { return kit.clamp((q - (from || 1)) / (RAMP_LEVELS - (from || 1)), 0, 1); }  /* kit.clamp(值, 最小, 最大)：把數值限制在範圍內（太小就取最小、太大就取最大） */
    /* 第 q 題放幾個圖案 */
    function countFor(q) { var n = 1; for (var i = 0; i < COUNT_FROM.length; i++) if (q >= COUNT_FROM[i]) n = i + 1; return n; }
    /* 上格顯示秒數（題號越大越短；圖案越多越長） */
    function showSec(q) { return kit.ramp(q, SHOW_START, SHOW_END, RAMP_LEVELS) + SHOW_PER_ITEM * (countFor(q) - 1); }  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */
    /* 空白秒數（隨題號線性變長，考記憶） */
    function blankSec(q) { return kit.ramp(q, BLANK_START, BLANK_END, RAMP_LEVELS); }
    /* 作答時限 */
    function askSec(q) { return kit.ramp(q, ASK_START, ASK_END, RAMP_LEVELS) + ASK_PER_ITEM * (countFor(q) - 1); }
    /* 整組同一類的機率 */
    function oneKindP(q) { return q < MIX_FROM ? 0 : kit.lerp(ONE_KIND_P[0], ONE_KIND_P[1], prog(q, MIX_FROM)); }
    /* 目前可以出的種類 */
    function kindsFor(q) {
        if (q < MIX_FROM) return ['fruit'];
        var k = ['fruit', 'vehicle', 'animal', 'person'];
        if (q >= FACE_FROM) k.push('face');
        return k;
    }
    /* 這一題的種類：水果期固定水果；之後依機率「整組同一類」或「每個來自不同類」（mix） */
    function pickKind(q, rand) {
        rand = rand || Math.random;
        if (q < MIX_FROM) return 'fruit';
        if (rand() >= oneKindP(q)) return MIX;
        var k = kindsFor(q);
        /* 剛解鎖的圓臉多出一點 */
        if (q >= FACE_FROM && rand() < 0.35) return 'face';
        return kit.pick(k, rand);  /* kit.pick(陣列, rand)：從陣列隨機挑一個元素 */
    }
    /* 每 10 題裡 5 題一樣、5 題不一樣（洗牌）。 */
    function sameFlags(rand) {
        var a = [true, true, true, true, true, false, false, false, false, false];
        return kit.shuffle(a, rand);                    /* kit.shuffle(陣列, rand)：把陣列隨機洗牌，回傳新陣列（不會動到原本的） */
    }
    /* 某個圖案屬於哪一類 */
    function groupOf(ch) { for (var k in GROUPS) if (GROUPS[k].indexOf(ch) >= 0) return k; return null; }  /* indexOf：找元素在陣列（或字串）裡的位置，找不到回傳 −1（所以 < 0 代表「不在裡面」） */
    /* 抽 n 個不重複的圖案 */
    function pickItems(kind, n, q, rand) {
        var out = [];
        if (kind === MIX) {
            var kinds = kit.shuffle(kindsFor(q), rand);
            for (var i = 0; i < n; i++) {
                var pool = GROUPS[kinds[i % kinds.length]].filter(function (c) { return out.indexOf(c) < 0; });  /* filter：留下符合條件的元素，回傳新陣列 */
                out.push(kit.pick(pool, rand));
            }
            return out;
        }
        return kit.shuffle(GROUPS[kind], rand).slice(0, n);  /* slice(0, n)：取前 n 個 */
    }
    /* 出一題：回傳 { kind, A: [圖案…], B: [圖案…], same, diff: null｜'swap'｜'replace', prompt } */
    function makeQuestion(q, same, rand) {
        rand = rand || Math.random;
        var n = countFor(q), kind = pickKind(q, rand), A = pickItems(kind, n, q, rand), B = A.slice(), diff = null;
        if (!same) {
            var swap = n > 1 && (q <= SWAP_ONLY_UNTIL || rand() < SWAP_P);
            if (swap) {
                var idx = kit.shuffle(A.map(function (c, i) { return i; }), rand), i1 = idx[0], i2 = idx[1];  /* map：把陣列的每個元素轉換成別的東西，回傳新陣列 */
                B[i1] = A[i2]; B[i2] = A[i1]; diff = 'swap';
            } else {
                /* 換掉一個：換上來的跟被換掉的同一類（才夠像），而且畫面上原本沒有 */
                var j = kit.randInt(0, n - 1, rand), pool = GROUPS[groupOf(A[j])].filter(function (c) { return A.indexOf(c) < 0; });  /* kit.randInt(最小, 最大, rand)：隨機整數（含最小與最大） */
                B[j] = kit.pick(pool, rand); diff = 'replace';
            }
        }
        return { kind: kind, A: A, B: B, same: same, diff: diff, prompt: n > 1 ? '圖案和位置都一樣嗎？' : '是同一個圖案嗎？' };
    }

    /* 幾個圖案怎麼排（每一排幾個）與每個多大（px） */
    function layout(n) {
        if (n <= 1) return { rows: [1], size: 200 };
        if (n === 2) return { rows: [2], size: 170 };
        if (n === 3) return { rows: [3], size: 136 };
        if (n === 4) return { rows: [2, 2], size: 128 };
        if (n === 5) return { rows: [3, 2], size: 120 };
        return { rows: [3, 3], size: 120 };
    }
    /* 把一組圖案畫進格子 box */
    function renderItems(box, items) {
        box.innerHTML = '';                             /* innerHTML = ''：把元素裡面的東西全部清掉 */
        if (!items) return;
        var L = layout(items.length), k = 0, wrap = h('div', { 'class': 'same-set' });
        L.rows.forEach(function (cnt) {  /* forEach：對陣列的每個元素各做一次 */
            var row = h('div', { 'class': 'same-row' });
            for (var i = 0; i < cnt; i++) {
                var cell = h('div', { 'class': 'same-item' });
                cell.appendChild(Reaction.emojiPng.el(items[k++], L.size * 0.86));  /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
                row.appendChild(cell);
            }
            wrap.appendChild(row);
        });
        box.appendChild(wrap);
    }

    /* mount：遊戲進場點 */
    function mount(root, ctx) {
        var R = null;

        /* startAt：從第幾關開始（失敗後可從前 5 關繼續）*/
        /* round：開一局 */
        function round(startAt) {
            /* 有舊的一局就先清掉（計時器、動畫迴圈都會停） */
            if (R) R.dispose();
            R = kit.round();
            var my = R;
            root.innerHTML = '';

            /* q 目前題號（從 0 起算，next() 會先 +1）；right 答對數；state 目前階段（showA/blank/ask/reveal）；cur 目前這題 */
            var q = (startAt || 1) - 1, right = q, newRec = false, state = 'idle', cur = null, cd = null;     /* cd：這一題作答階段的倒數（kit.countdown 的回傳物件） */
            /* flags：這一輪 10 題的「相同／不相同」配額；genId：每出一題 +1，用來讓舊計時器知道自己過期了 */
            var flags = sameFlags(), genId = 0;   /* 從中間某題開始（失敗後繼續）時，這一輪 10 題的「相同／不相同」配額也要有 */

            /* 建立各個畫面元素：最上方的資訊區（「第 N 題」＋時間倒數橫條＋說明文字「這次要比什麼」，V1.58.0 統一，見 kit.top）、上格、下格、兩顆按鈕 */
            var T = kit.top(root, { tip: true });
            var boxA = h('div', { 'class': 'same-box' });
            var boxB = h('div', { 'class': 'same-box' });
            var bNo = h('button', { 'class': 'btn btn--primary same-btn', text: '不相同' });
            var bYes = h('button', { 'class': 'btn btn--go same-btn', text: '相同' });
            var btns = h('div', { 'class': 'same-btns' }, [bNo, bYes]);
            /* 按鈕一開始先隱藏（style.visibility='hidden' 隱藏但仍佔位置，版面不會跳動） */
            btns.style.visibility = 'hidden';
            /* 把所有元素依序放進畫面 */
            [boxA, boxB, btns].forEach(function (n) { root.appendChild(n); });

            function meta() { ctx.setMeta(kit.meta(['答對 ' + right, fmtBest(Reaction.getBest(ID))])); }  /* Reaction.getBest／setBest：讀／寫這款遊戲的個人最佳紀錄（存在手機的 localStorage） */
            function paintHead() { T.setHead('第 ' + q + ' 題'); }  /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */

            /* next：出下一題 */
            function next() {
                if (my.dead) return;
                q++;
                /* my_id：這題的編號；之後每個計時器回呼都檢查 my_id === genId，確認自己沒過期 */
                var my_id = ++genId;
                /* 每 10 題重新洗一次「相同／不相同」配額 */
                if ((q - 1) % 10 === 0) flags = sameFlags();
                cur = makeQuestion(q, flags[(q - 1) % 10]);
                /* 主控台印出這題的實際內容與時間設定（除錯用） */
                try {
                    console.info('[相同嗎？] 第 ' + q + ' 題（' + (cur.kind === MIX ? '混合' : GROUP_NAME[cur.kind]) + (cur.diff ? '，' + (cur.diff === 'swap' ? '交換位置' : '換掉一個') : '') + '）' + cur.prompt + ' 上：' + describe(cur.A) + '／下：' + describe(cur.B) + ' ⇒ ' + (cur.same ? '相同' : '不相同') +
                        '；上格 ' + showSec(q).toFixed(2) + ' 秒、空白 ' + blankSec(q).toFixed(2) + ' 秒、作答 ' + askSec(q).toFixed(2) + ' 秒');
                } catch (e) { }
                paintHead(); meta();
                T.setTip(cur.prompt);
                boxA.className = 'same-box'; boxB.className = 'same-box';
                boxB.innerHTML = ''; boxA.innerHTML = '';
                btns.style.visibility = 'hidden';
                T.time.clear();                         /* 時間橫條回到只有底色（還沒開始倒數：先看上格、再空白，下格出現才開始算作答時間） */
                state = 'showA';
                renderItems(boxA, cur.A);
                Sfx.play('go');                         /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
                /* 上格顯示 showSec 秒後清空，進入空白階段；再等 blankSec 秒後顯示下格 */
                my.after(showSec(q) * 1000, function () {
                    if (my_id !== genId) return;
                    boxA.innerHTML = '';
                    state = 'blank';
                    my.after(blankSec(q) * 1000, function () {
                        if (my_id !== genId) return;
                        renderItems(boxB, cur.B);
                        btns.style.visibility = 'visible';
                        state = 'ask';
                        /* 作答階段開始：記錄開始時間 t0 與作答時限 lim（毫秒） */
                        /* kit.countdown：時間橫條由左向右增長；時間到還沒作答，視同答錯（answer(null)） */
                        cd = kit.countdown(my, T.time, askSec(q) * 1000, function () { if (my_id === genId && state === 'ask') answer(null); });
                    });
                });
            }
            /* 把一格的內容轉成文字（主控台輸出用） */
            function describe(items) { return items.join(' '); }

            /* answer：處理作答（isSame 是 true/false，null 代表超時） */
            function answer(isSame) {
                if (state !== 'ask') return;
                state = 'reveal';
                if (cd) cd.stop();
                if (isSame != null) T.time.clear();     /* 選了：橫條清空；時間到：停在整條紅色 */
                /* isSame === cur.same 就是答對 */
                var ok = isSame === cur.same;
                /* 揭曉：把上格內容重新顯示，兩格都標上對錯顏色 */
                renderItems(boxA, cur.A);       /* 揭曉：上格再亮出來，兩格一起看 */
                boxA.classList.add(ok ? 'same-box--ok' : 'same-box--bad');  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
                boxB.classList.add(ok ? 'same-box--ok' : 'same-box--bad');
                if (ok) { right++; Sfx.play('ok'); if (Reaction.setBest(ID, right, function (v, b) { return v > b; })) newRec = true; }
                else Sfx.play('bad');
                T.setTip((isSame == null ? '時間到！' : (ok ? '答對了！' : '答錯了…')) + '　正確是「' + (cur.same ? '相同' : '不相同') + '」');
                meta();
                /* 答錯或超時 → 一次就結束，結算；答對則稍後出下一題 */
                if (!ok) {
                    kit.timedOut(isSame == null);          /* 時間到：成績不好時舞獅用昏倒的臉（見 kit.lionMood） */
                    my.after(kit.endWait(REVEAL_MS + 400), function () {
                        /* kit.resumeFrom：失敗後「從失敗題號往前 5 題」可繼續玩 */
                        var back = kit.resumeFrom(q);
                        kit.result(root, {              /* kit.result：顯示結算卡片（成績、評語、再玩一次…），並自動記最佳紀錄、送世界排行榜 */
                            score: right,        /* 世界排行榜成績（跟 setBest 存的同一個數字） */
                            num: right + ' 題', label: right >= 20 ? '記性真好！' : (right >= 10 ? '很不錯！' : '再試一次，會更準！'),
                            lines: ['一共出了 ' + q + ' 題', '最後一題：' + describe(cur.A) + ' ／ ' + describe(cur.B)],
                            isNew: newRec, sfx: right >= 10 ? 'win' : 'fail', onAgain: function () { round(1); },
                            resume: { level: back, run: function () { round(back); } }
                        });
                    });
                } else kit.passCard(my, { level: q, unit: '題', host: root, hold: REVEAL_MS }, next);
            }
            /* 兩顆按鈕：pointerdown 一碰到就作答 */
            bNo.addEventListener('pointerdown', function (e) { e.preventDefault(); answer(false); });  /* preventDefault：取消瀏覽器的預設動作（例如拖曳時的捲動、文字選取） */
            bYes.addEventListener('pointerdown', function (e) { e.preventDefault(); answer(true); });  /* 指標事件（pointer）：手指與滑鼠通用，分成按下、移動、放開三種 */

            /* G.debug：測試用後門 */
            G.debug = {
                state: function () { return { q: q, state: state, right: right, cur: cur }; },
                answerRight: function () { if (state === 'ask') answer(cur.same); return state; },
                answerWrong: function () { if (state === 'ask') answer(!cur.same); return state; },
                jump: function (n) { q = n - 1; }
            };
            /* 開場等 400 毫秒再出第一題 */
            my.after(400, next);
        }

        /* V1.34.0：從「個人最佳關卡 − 5」開始（沒玩過就是第 1 關），見 kit.enter（reaction_kit.js） */

        Reaction.emojiPng.whenReady(root, function () { kit.enter(ID, round); });   /* 圖集載好才開始 */
    }

    /* 遊戲的身分證：id、name、rule、mount、test */
    var G = {
        id: ID,
        name: '相同嗎？',
        rule: '**先看上面一格的圖案**，它消失之後，下面一格會出現第二組。**圖案和位置都一樣**才點「相同」，否則點「不相同」（有時只是兩個交換了位置）。越後面圖案越多、長得越像、越快，**答錯一次就結束**！',
        mount: mount,
        /* 世界排行榜的成績規格 */
        score: SCORE,
        test: { makeQuestion: makeQuestion, sameFlags: sameFlags, pickKind: pickKind, kindsFor: kindsFor, countFor: countFor, oneKindP: oneKindP, groupOf: groupOf, layout: layout, showSec: showSec, blankSec: blankSec, askSec: askSec, GROUPS: GROUPS, MIX: MIX, COUNT_FROM: COUNT_FROM, MIX_FROM: MIX_FROM, FACE_FROM: FACE_FROM, SWAP_ONLY_UNTIL: SWAP_ONLY_UNTIL, RAMP_LEVELS: RAMP_LEVELS }
    };
    Reaction.register(G);
/* 登記到遊戲清單 */
})();
