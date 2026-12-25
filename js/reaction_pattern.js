/* ═══════════════════════════════════════════════════════════════════
   reaction_pattern.js — 秒反應・解鎖圖案
   樣式：css/games/reaction_pattern.css（這款專屬的 class 一律以「pattern-」開頭；共用元件在 css/reaction_common.css）
   像手機的圖案解鎖：先看一次示範的連線，再用手指在點陣上畫出同樣的圖案。
   圖案一關比一關長，看你最長能記住幾個點。
   ───────────────────────────────────────────────────────────────────
   · 規則跟手機一樣：同一個點不能重複經過；從 a 連到 b，如果線段中間剛好還有
     沒走過的點（例如左上角連到右上角，中間的點在線上），中間那個點會被自動吃進去；
     已經走過的中間點可以直接「跳過」。產生圖案時用同一套規則，所以每個圖案
     都只有「唯一一種」畫法，不會有玩家畫得跟答案不同、其實也合法的模糊情形。
   · 放開手指才判斷對錯（V1.65 玩家意見：4×4 拖曳時很容易不小心碰到旁邊的點，以前碰到就立刻失敗）：
     手指拖過的點依序記下來（不會中途判錯），放開時跟答案完全一樣才算對。
     拖錯了不用重來：手指拖回「上一個點」就會把最後那一個點取消（像橡皮擦）。
   · 每一關有 3 次機會（CHANCES；全站只有這一款可以錯 3 次）：放開手指時畫得不對，扣一次機會，
     橘色的線閃一下就清掉，直接再畫一次——不會重新表演正確的畫法；第 3 次錯就是「手機鎖住了」，遊戲結束。
     只輕點一下（連一條線都沒畫成）不算。
   · 關卡：第 1～6 關在 3×3 點陣，圖案 4～9 個點；第 7 關起換 4×4 點陣，圖案
     8 個點起，每關 +1，最長 16 個點（4×4 全部的點，學歷「博士」）。示範每段的時間、回想的時限都線性調整。
   ═══════════════════════════════════════════════════════════════════ */

/* （檔案結構說明見 js/reaction_sticks.js 開頭的「新手導讀」） */
(function () {
    'use strict';

    var ID = 'pattern';

    /* 世界排行榜的成績規格（欄位說明見 js/leaderboard.js 開頭）；資料庫 MF_games 裡 pattern 那一列要一致
       （node test/leaderboard/gen_games_sql.cjs 會從這裡產生 insert，test/reaction/t_leaderboard.js 會檢查兩邊是否一致）。 */
    var SCORE = { st: [3, 5, 7, 10, 13, 16], better: 'max', decimals: 0, format: '{v} 點', label: '最長圖案', min: 3, max: 16 };   /* st：學歷階段門檻（V1.65：16 點＝4×4 全部的點才是博士，原本 10 點就博士太容易） */
    var h = UI.h;
    var kit = Reaction.kit;

    /* 設定集中在這一區 */
    /* ═══ 可以自己調的參數 ═══ */
    /* 最後一關（過了就全破） */
    var LEVEL_MAX = 15;         /* 最後一關（過了就是全破）：第 15 關 4×4 全部 16 個點 */
    var RAMP_LEVELS = LEVEL_MAX;                /* 第幾關起難度到頂：這款只有 LEVEL_MAX 關，示範速度到最後一關才最快 */
    var BIG_FROM_LEVEL = 7;     /* 這一關起換 4×4 點陣 */
    var LEN_MAX = 16;           /* 圖案最長幾個點（4×4 點陣全部的點） */
    var CHANCES = 3;            /* 每一關可以錯幾次（放開手指時畫得不對算一次；第 CHANCES 次錯就鎖手機）；全站只有這一款可以錯超過 1 次 */
    var MIN_JUDGE_NODES = 2;    /* 放開手指時至少畫了幾個點才判斷對錯（只點一下、只碰到一個點不算） */
    var WRONG_FLASH_MS = 750;   /* 畫錯時，橘色的線停留多久才清掉讓玩家重畫（毫秒；這段時間時間橫條暫停） */
    /* 示範每段線的時間，隨關卡線性縮短 */
    var DEMO_STEP_START = 420, DEMO_STEP_END = 230;   /* 示範每一段線的時間（毫秒），線性縮短 */
    /* 回想時限＝基本秒數 + 每個點加的秒數 × 圖案長度 */
    var RECALL_BASE = 6, RECALL_PER = 0.9;            /* 回想時限（秒）＝基本 + 每個點加幾秒 */
    /* 手指進入點的多大範圍內就算碰到（比畫出來的點大，好碰到） */
    var SNAP_R = 42;            /* 指尖進入多大半徑才吸附到點 */
    var NODE_R = 30;            /* 點的繪製半徑 */
    var PREP_MS = 700;                              /* 示範開始前的準備時間（毫秒） */
    var RESULT_DELAY_MS = 1300;                     /* 玩家畫完之後，停多久才顯示結果（毫秒） */

    /* 最佳紀錄文字 */
    function fmtBest(v) { return v == null ? '' : '最長 ' + v + ' 點'; }

    /* 純函式（也給 Node 測試用） */
    /* ═══ 純函式（也給 Node 測試用）═══ */
    /* 這一關點陣邊長（3×3 或 4×4） */
    function gridFor(level) { return level >= BIG_FROM_LEVEL ? 4 : 3; }
    /* 這一關圖案有幾個點 */
    function lenFor(level) { return level >= BIG_FROM_LEVEL ? Math.min(LEN_MAX, level + 1) : 3 + level; }
    /* 最大公因數（輾轉相除法）：用來算兩點之間有幾個格點 */
    function gcd(a, b) { return b ? gcd(b, a % b) : a; }
    /* 線段 a→b 之間（不含兩端）正好落在其他格點上的點，依序列出：例如左上角連到右上角，中間那個點就在線上 */
    /* 線段 a→b 之間（不含兩端）剛好落在其他格點上的點，依序 */
    function between(g, a, b) {
        var ra = Math.floor(a / g), ca = a % g, rb = Math.floor(b / g), cb = b % g;  /* Math.floor：無條件捨去成整數 */
        var dr = rb - ra, dc = cb - ca, k = gcd(Math.abs(dr), Math.abs(dc));  /* Math.abs：取絕對值（去掉負號） */
        var out = [];
        for (var i = 1; i < k; i++) out.push((ra + dr / k * i) * g + (ca + dc / k * i));
        return out;
    }
    /* 玩家畫的路徑跟答案是不是完全一樣（長度、每一個點的順序都要一樣） */
    function samePath(a, b) {
        if (!a || !b || a.length !== b.length) return false;
        for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
        return true;
    }
    /* 手指拖回「上一個點」＝取消最後一個點：回傳新的路徑（沒有取消就回傳原本的）。n 是手指現在碰到的點 */
    function stepBack(path, n) {
        if (path.length >= 2 && path[path.length - 2] === n) return path.slice(0, path.length - 1);
        return path;
    }
    /* 圖案是否合法：不重複，而且每一段線中間的點都已經走過（跟手機的規則一樣） */
    /* 這個節點序列是否是合法圖案：不重複，且每一段線中間的點都已經走過 */
    function validPath(g, path) {
        var seen = {};
        for (var i = 0; i < path.length; i++) {
            if (seen[path[i]]) return false;
            if (i > 0) {
                var bt = between(g, path[i - 1], path[i]);
                for (var j = 0; j < bt.length; j++) if (!seen[bt[j]]) return false;
            }
            seen[path[i]] = true;
        }
        return true;
    }
    /* 隨機產生一個長度 len 的合法圖案：深度優先搜尋（dfs）——一個點一個點往下接，走不下去就退回上一步換別的 */
    /* 隨機產生一個長度 len 的合法圖案（深度優先＋隨機順序，走不下去就退回去換） */
    function genPath(g, len, rand) {
        rand = rand || Math.random;
        var all = [];
        for (var i = 0; i < g * g; i++) all.push(i);
        /* 遞迴函式 dfs：函式自己呼叫自己，每次多接一個點，接到長度夠就回傳 */
        function dfs(path, seen) {
            if (path.length === len) return path.slice();  /* slice()：複製一份陣列（之後改複本，不會動到原本的資料） */
            var last = path[path.length - 1];
            /* 把所有點洗牌，依序嘗試 */
            var cand = kit.shuffle(all, rand);          /* kit.shuffle(陣列, rand)：把陣列隨機洗牌，回傳新陣列（不會動到原本的） */
            for (var k = 0; k < cand.length; k++) {
                var b = cand[k];
                if (seen[b]) continue;
                var bt = between(g, last, b), okAll = true;
                for (var j = 0; j < bt.length; j++) if (!seen[bt[j]]) { okAll = false; break; }
                if (!okAll) continue;
                /* 接上這個點 */
                seen[b] = true; path.push(b);
                var r = dfs(path, seen);
                if (r) return r;
                /* 這條路走不通：把剛剛接上的點拿掉（回溯），試下一個 */
                path.pop(); delete seen[b];
            }
            return null;
        }
        /* 最多換 50 個起點重試 */
        for (var tries = 0; tries < 50; tries++) {
            var s = Math.floor(rand() * g * g), seen0 = {};
            seen0[s] = true;
            var r = dfs([s], seen0);
            if (r) return r;
        }
        return null;
    }

    /* mount：遊戲進場點 */
    function mount(root, ctx) {
        var R = null;
        /* bestLen：這一局最長成功的圖案長度 */
        var bestLen = 0;           /* 這一局最長成功的圖案長度 */
        var newRec = false;
        var errors = 0;            /* 這一關已經錯了幾次（換關歸零） */

        /* round：開一關 */
        function round(level) {
            if (R) R.dispose();
            R = kit.round();
            var my = R;
            level = level || 1;
            errors = 0;
            root.innerHTML = '';                        /* innerHTML = ''：把元素裡面的東西全部清掉 */
            ctx.setMeta(kit.meta(['第 ' + level + ' 關', fmtBest(Reaction.getBest(ID))]));  /* Reaction.getBest／setBest：讀／寫這款遊戲的個人最佳紀錄（存在手機的 localStorage） */

            /* g 點陣邊長；len 圖案長度；target 答案（點的編號依序） */
            var g = gridFor(level), len = lenFor(level);
            var target = genPath(g, len) || genPath(g, 4);
            /* 建立畫面元素：最上方的資訊區（「第 N 關」＋時間倒數橫條＋說明文字，V1.58.0 統一，見 kit.top）、點陣場地 */
            var T = kit.top(root, { tip: '看好圖案怎麼連…' });
            T.setHead('第 ' + level + ' 關');
            T.setInfo('機會 ' + CHANCES + '／' + CHANCES);
            var cd = null;                              /* cd：回想階段的倒數（kit.countdown 的回傳物件） */
            var field = h('div', { 'class': 'pattern-field' });
            root.appendChild(field);                    /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
            var FW = field.clientWidth, FH = field.clientHeight;
            /* SVG 畫布 */
            var svg = kit.svg('svg', { 'class': 'pattern-svg', viewBox: '0 0 ' + FW + ' ' + FH, preserveAspectRatio: 'none' }, field);  /* kit.svg(標籤, 屬性, 父元素)：建立 SVG 向量圖形元素（形狀、線條…），畫圖用，放大縮小不會糊 */

            /* 算出點之間的間距 S，與每個點的座標（nx、ny：第 i 個點的 x、y） */
            var side = Math.min(FW - 90, FH - 90);
            var S = side / (g - 1);
            var cx = FW / 2, cy = FH / 2;
            function nx(i) { return cx + (i % g - (g - 1) / 2) * S; }
            function ny(i) { return cy + (Math.floor(i / g) - (g - 1) / 2) * S; }

            /* gLines 放畫出來的線；live 是手指正在拖曳的那條線；nodes 是各個點 */
            var gLines = kit.svg('g', {}, svg);
            var live = kit.svg('line', { 'class': 'pattern-live', x1: 0, y1: 0, x2: 0, y2: 0, visibility: 'hidden' }, svg);
            var nodes = [];
            for (var i = 0; i < g * g; i++) {
                nodes.push(kit.svg('circle', { 'class': 'pattern-node', cx: nx(i), cy: ny(i), r: NODE_R }, svg));
            }
            /* 畫一段線 */
            function seg(a, b, cls) {
                return kit.svg('line', { 'class': 'pattern-seg ' + (cls || ''), x1: nx(a), y1: ny(a), x2: nx(b), y2: ny(b) }, gLines);
            }

            /* state 目前階段（demo 示範/recall 回想/ok/fail）；path 玩家已畫的點；activeId 正在拖曳的手指 */
            var state = 'demo';
            var path = [];
            var activeId = null;
            var finger = null;

            /* 示範：用 Promise 的 .then() 把「每一段線」依序串起來，一段播完才播下一段 */
            /* ─── 示範 ─── */
            var stepMs = kit.ramp(level, DEMO_STEP_START, DEMO_STEP_END, RAMP_LEVELS);  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */
            /* my.wait 回傳 Promise（等一下）；my.tween 用動畫逐步畫出一段線 */
            var demo = my.wait(PREP_MS).then(function () {
                nodes[target[0]].classList.add('pattern-node--start');  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
                Sfx.play('flip');                       /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
                return my.wait(450);
            });
            /* (function (k) {...})(k)：立即執行函式，讓每一段的動畫記住自己的 k */
            for (var k = 1; k < target.length; k++) {
                (function (k) {
                    demo = demo.then(function () {
                        var a = target[k - 1], b = target[k];
                        var line = seg(a, b, 'pattern-seg--demo');
                        line.setAttribute('x2', nx(a)); line.setAttribute('y2', ny(a));  /* setAttribute：設定元素的 HTML 屬性（例如 aria-label、data-xxx） */
                        nodes[b].classList.add('pattern-node--on');
                        Sfx.play('tick');
                        return my.tween(stepMs, function (e) {  /* my.tween(毫秒, 函式)：動畫補間：在這段時間內，函式每一幀會收到 0→1 的進度 */
                            line.setAttribute('x2', nx(a) + (nx(b) - nx(a)) * e);
                            line.setAttribute('y2', ny(a) + (ny(b) - ny(a)) * e);
                        }, kit.linear);
                    });
                })(k);
            }
            /* 示範結束：清掉線與標記，進入回想階段，開始倒數 */
            demo.then(function () { return my.wait(500); }).then(function () {
                gLines.innerHTML = '';
                nodes.forEach(function (n) { n.setAttribute('class', 'pattern-node'); });  /* forEach：對陣列的每個元素各做一次 */
                state = 'recall';
                /* 操作提示（只在第一次進遊戲時）：手指＋箭頭，從圖案的「起點」往「第二個點」重複移動（第一關的正確連法） */
                if (Reaction.kit.once('pattern.hint')) Reaction.kit.hintOn(root, nodes[target[0]], { mode: 'drag', to: nodes[target[1]], text: '請依序拖過每個點' });  /* kit.once(key)：同一個頁面只有第一次回傳 true（用來讓提示只出現一次） */
                T.setTip('換你畫！拖過每個點，放開手指才算');
                Sfx.play('go');
                /* 回想的倒數（kit.countdown：時間橫條由左向右增長）；時間到就失敗 */
                cd = kit.countdown(my, T.time, (RECALL_BASE + RECALL_PER * len) * 1000, function () { if (state === 'recall') fail('時間到了'); });
            });

            /* 回想：玩家用手指畫 */
            /* ─── 回想：畫線 ─── */
            /* 找出離 (x,y) 最近、而且在吸附範圍內的點 */
            function nodeNear(x, y) {
                var best = -1, bd = SNAP_R * SNAP_R;
                for (var i = 0; i < g * g; i++) {
                    var dx = nx(i) - x, dy = ny(i) - y, d = dx * dx + dy * dy;
                    if (d <= bd) { bd = d; best = i; }
                }
                return best;
            }
            /* 把螢幕座標轉成畫布座標 */
            function localPt(e) {
                var r = field.getBoundingClientRect();  /* getBoundingClientRect：取得元素在螢幕上的位置與大小（算點擊位置、版面用） */
                return { x: (e.clientX - r.left) * FW / r.width, y: (e.clientY - r.top) * FH / r.height };
            }
            /* 加一個點到玩家路徑：先把中間沒走過的點也吃進去（手機規則）。這裡只記路徑、不判斷對錯——放開手指（onUp）才判斷 */
            function addNode(n) {
                /* 先吃進中間沒走過的點（手機的規則），再加 n */
                var chain = [];
                if (path.length) {
                    between(g, path[path.length - 1], n).forEach(function (m) { if (path.indexOf(m) < 0) chain.push(m); });  /* indexOf：找元素在陣列（或字串）裡的位置，找不到回傳 −1（所以 < 0 代表「不在裡面」） */
                }
                chain.push(n);
                for (var i = 0; i < chain.length; i++) {
                    var m = chain[i];
                    if (path.indexOf(m) >= 0) continue;
                    if (path.length) seg(path[path.length - 1], m, 'pattern-seg--mine');
                    path.push(m);
                    nodes[m].classList.add('pattern-node--on');
                    Sfx.play('tick');
                }
            }
            /* 手指拖回上一個點：取消最後一個點（把最後一段線與點的亮起拿掉） */
            function undoLast() {
                var gone = path[path.length - 1];
                path = path.slice(0, path.length - 1);
                if (gLines.lastChild) gLines.removeChild(gLines.lastChild);      /* 每個點（除了第一個）剛好對應一條線，最後畫的那條就是最後一個點的 */
                nodes[gone].classList.remove('pattern-node--on');
                Sfx.play('tick');
            }
            /* 把畫面上玩家畫的線與亮起的點全部清掉（重畫用） */
            function clearMine() {
                path = [];
                gLines.innerHTML = '';
                nodes.forEach(function (n) { n.setAttribute('class', 'pattern-node'); });
            }
            /* 手指按下：只有「還沒開始畫」時才從按下的位置的點開始 */
            function onDown(e) {
                if (state !== 'recall') return;
                e.preventDefault();                     /* preventDefault：取消瀏覽器的預設動作（例如拖曳時的捲動、文字選取） */
                activeId = e.pointerId;
                try { field.setPointerCapture(e.pointerId); } catch (err) { }  /* setPointerCapture：手指移出元素範圍後，仍然持續收到這個元素的移動事件（拖曳才不會中斷） */
                var p = localPt(e);
                finger = p;
                var n = nodeNear(p.x, p.y);
                if (n >= 0 && path.indexOf(n) < 0 && path.length === 0) addNode(n);
            }
            /* 手指移動：沿著移動的線段每 8px 檢查一次，快速拖過也不會漏掉中間的點 */
            function onMove(e) {
                if (state !== 'recall' || e.pointerId !== activeId) return;
                var p = localPt(e);
                /* 沿著手指移動的線段每 8px 檢查一次，快速拖過也不會漏掉中間的點 */
                var from = finger || p;
                var dist = Math.hypot(p.x - from.x, p.y - from.y), steps = Math.max(1, Math.ceil(dist / 8));  /* Math.ceil：無條件進位成整數 */
                for (var s = 1; s <= steps && state === 'recall'; s++) {
                    var x = from.x + (p.x - from.x) * s / steps, y = from.y + (p.y - from.y) * s / steps;
                    var n = nodeNear(x, y);
                    if (n < 0) continue;
                    if (path.indexOf(n) < 0) addNode(n);
                    else if (stepBack(path, n) !== path) undoLast();      /* 拖回上一個點：取消最後一個點 */
                }
                finger = p;
                if (state === 'recall' && path.length) {
                    var last = path[path.length - 1];
                    live.setAttribute('x1', nx(last)); live.setAttribute('y1', ny(last));
                    live.setAttribute('x2', p.x); live.setAttribute('y2', p.y);
                    live.setAttribute('visibility', 'visible');
                }
            }
            /* 手指放開：這時才判斷對錯（V1.65）。跟答案完全一樣＝過關；不一樣＝扣一次機會，橘色的線閃一下就清掉，直接再畫（不重新示範）。
               只點了一下（不到 MIN_JUDGE_NODES 個點）、或系統取消了這次觸控（pointercancel）：不算，靜靜清掉。 */
            function onUp(e) {
                if (e.pointerId !== activeId) return;
                activeId = null; finger = null;
                live.setAttribute('visibility', 'hidden');
                if (state !== 'recall') return;
                if (e.type === 'pointercancel' || path.length < MIN_JUDGE_NODES) { clearMine(); return; }
                if (samePath(path, target)) { succeed(); return; }
                wrong();
            }
            /* 畫錯了：扣一次機會；機會用完＝手機鎖住（失敗），還有機會＝橘色的線停一下、清掉、再畫一次 */
            function wrong() {
                errors++;
                Array.prototype.forEach.call(gLines.children, function (l) { l.setAttribute('class', 'pattern-seg pattern-seg--bad'); });
                Sfx.play('bad');
                var left = CHANCES - errors;
                T.setInfo('機會 ' + left + '／' + CHANCES);
                if (left <= 0) { fail('錯了 ' + CHANCES + ' 次，手機鎖住了'); return; }
                state = 'judge';                          /* 橘色的線閃一下的這段時間不收手指 */
                if (cd) cd.pause();                       /* 時間橫條也暫停，不要讓玩家因為看錯誤的線而吃掉時間 */
                T.setTip('畫錯了，還有 ' + left + ' 次機會，再畫一次');
                my.after(WRONG_FLASH_MS, function () {
                    if (state !== 'judge') return;
                    clearMine();
                    state = 'recall';
                    if (cd) cd.resume();
                });
            }
            /* 綁定手指事件 */
            field.addEventListener('pointerdown', onDown);  /* 指標事件（pointer）：手指與滑鼠通用，分成按下、移動、放開三種 */
            field.addEventListener('pointermove', onMove);
            field.addEventListener('pointerup', onUp);
            field.addEventListener('pointercancel', onUp);
            /* 這一局結束時把事件監聽拿掉（避免累積） */
            my.onDispose(function () {
                field.removeEventListener('pointerdown', onDown);
                field.removeEventListener('pointermove', onMove);
                field.removeEventListener('pointerup', onUp);
                field.removeEventListener('pointercancel', onUp);
            });

            /* 答對 */
            function succeed() {
                state = 'ok';
                live.setAttribute('visibility', 'hidden');
                Array.prototype.forEach.call(gLines.children, function (l) { l.setAttribute('class', 'pattern-seg pattern-seg--ok'); });
                Sfx.play('win');
                if (cd) cd.stop(); T.time.clear();
                bestLen = Math.max(bestLen, len);
                if (Reaction.setBest(ID, bestLen, function (v, b) { return v > b; })) newRec = true;
                ctx.setMeta(kit.meta(['第 ' + level + ' 關', fmtBest(Reaction.getBest(ID))]));
                T.setTip('答對了！');
                if (level >= LEVEL_MAX) {
                    my.after(kit.endWait(900), function () {
                        kit.result(root, { score: bestLen, num: '最長 ' + bestLen + ' 點', label: '全部記住了，太厲害了！', sfx: 'perfect', isNew: newRec, onAgain: restart });  /* kit.result：顯示結算卡片（成績、評語、再玩一次…），並自動記最佳紀錄、送世界排行榜 */
                    });
                    return;
                }
                my.after(1000, function () { round(level + 1); });
            }

            /* 失敗：把玩家畫的線標橘色，再疊上正確答案（綠色虛線） */
            function fail(reason) {
                if (state === 'fail') return;
                state = 'fail';
                live.setAttribute('visibility', 'hidden');
                if (cd) cd.stop();                      /* 時間橫條停在原地（時間到的話就是整條紅色） */
                T.setTip(reason + '，正確的圖案是這樣：');
                T.setInfo('手機鎖住了');
                /* 把我畫的線標橘色，再疊上正確答案（綠色虛線） */
                Array.prototype.forEach.call(gLines.children, function (l) { l.setAttribute('class', 'pattern-seg pattern-seg--bad'); });
                for (var k = 1; k < target.length; k++) seg(target[k - 1], target[k], 'pattern-seg--answer');
                nodes[target[0]].classList.add('pattern-node--start');
                my.after(kit.endWait(RESULT_DELAY_MS), function () {
                    kit.result(root, {
                        score: bestLen,        /* 世界排行榜成績（跟 setBest 存的同一個數字） */
                        num: bestLen ? '最長 ' + bestLen + ' 點' : '再試一次',
                        label: reason,
                        lines: ['這一關的圖案有 ' + len + ' 個點，用掉 ' + errors + ' 次機會'],
                        sfx: bestLen >= 6 ? 'win' : 'fail', isNew: newRec, onAgain: restart
                    });
                });
            }

            /* G.debug：測試用後門 */
            G.debug = {
                state: function () { return { level: level, g: g, len: len, state: state, path: path.slice(), target: target.slice(), errors: errors }; },
                nodePos: function (i) { var r = field.getBoundingClientRect(); return { x: r.left + nx(i) * r.width / FW, y: r.top + ny(i) * r.height / FH }; },
                field: field
            };
        }

        /* 重新開始：最長紀錄歸零 */
        function restart() { bestLen = 0; newRec = false; round(1); }
        round(1);
    }

    /* 遊戲身分證 */
    var G = {
        id: ID,
        name: '解鎖圖案',
        rule: '像手機的圖案解鎖：**先看一次示範的連線**，再用手指在點陣上**畫出同樣的圖案**，**放開手指**才判斷對錯。不能重複經過同一個點，拖錯了可以拖回上一個點取消。每一關**可以錯 3 次**，第 3 次錯手機就鎖住了！圖案一關比一關長，看你最長能記住幾個點！',
        mount: mount,
        /* 世界排行榜的成績規格 */
        score: SCORE,
        /* test 匯出純函式給 Node 自動測試 */
        test: { gridFor: gridFor, lenFor: lenFor, between: between, validPath: validPath, genPath: genPath, samePath: samePath, stepBack: stepBack, LEVEL_MAX: LEVEL_MAX, RAMP_LEVELS: RAMP_LEVELS, CHANCES: CHANCES, LEN_MAX: LEN_MAX, MIN_JUDGE_NODES: MIN_JUDGE_NODES, SCORE: SCORE }
    };
    /* 登記到遊戲清單 */
    Reaction.register(G);
})();
