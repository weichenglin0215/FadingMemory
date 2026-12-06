/* ═══════════════════════════════════════════════════════════════════
   numgrid_ui.js — 「數字方格」系列遊戲的共用引擎與介面（連號長龍 numchain、拖曳湊十 sumten 共用；V1.57.4）
   樣式：css/numgrid.css（class 一律以「numgrid-」開頭）。掛在 Reaction.numGrid。
   ───────────────────────────────────────────────────────────────────
   兩款遊戲的介面與操作完全一樣：一個 1～9 的數字方格盤面（第 1 關 5×7，第 20 關起 8×11），手指拖出一串方格拿去計算：
   收得走就拿分，收走的格子消失、上面的方格往下掉、最上面掉下新的方格補滿（像 Candy Crush），
   到時間內湊到目標分數就過關。**不一樣的只有規則**：什麼樣的一串算數、掉下來的新數字怎麼挑——這些由各遊戲檔案
   （js/reaction_numchain.js、js/reaction_sumten.js）用 spec 交給這裡；介面、拖曳、掉落動畫、爆炸方格、重新安排盤面、**算分**（chainScore／blastScore：看這一串幾格）都只在這個檔案寫一份。
   ───────────────────────────────────────────────────────────────────
   · 怎麼選方格（V1.62 起兩種操作方式，由盤面下面控制列的「可多次拖曳」勾選框切換；以前的「快速拖曳」勾選框、點選、「浮窗」勾選框都拿掉了）：
       手指按在一格上開始一串，拖到相鄰的格子（要不要符合規則由 spec.canStep 決定）就接上去，拖回上一格＝收回一格。
       ①單次拖曳（預設，不勾）：**手指一離開就直接計算**，收得走就收走拿分，收不走挑選清掉；「確定」按鈕不能按。
       ②多次拖曳（勾了）：手指放開不計算，挑到的一串留著，**起點與終點的格子畫黑白相間的粗虛線框閃爍**（2/3 時間出現、1/3 時間消失），
         玩家可以慢慢看盤面，再從起點或終點的格子接著拖（從起點拖＝把整串反過來接在後面，所以「拖回上一格收回」一樣能用），
         按右下角「確定」才計算。按在別的地方：目前只挑了 1 格就直接換成新的一格；挑了 2 格以上要「真的拖到下一格」才換成新的一串
         （免得不小心點一下就把挑好的清掉）；按在這串中間的格子不理會。
         「確定」時只是還不夠長（spec.commit 回傳 ok:false、fail 不是 true）：提醒但挑選留著；算失敗（fail:true）：閃紅、清掉。
       勾選與否記在手機裡（MODE_KEY，兩款共用）。
   · 盤面下面的控制列：左邊 ❓（打開操作說明）、中間「可多次拖曳」勾選框、右邊「確定」。每格的高度只有寬度的 CELL_ASPECT（95%），省下的高度放控制列。
       按 ❓ 或改勾選框會打開「操作說明」彈窗（js/numgrid_help.js；上面是會動的示範盤面、下面是文字、「下一則」切換兩種方式），彈窗開著的時候倒數暫停。
   · 畫面配色（V1.60 起）：得分與「正確的解答」都用橘色——標題列右邊的「得分 X／目標」X 放大、橘色；時間條下面多一條橘色「得分條」（從左往右變長）；
       挑選（拖曳）中的格子橘底白字；收走時的「＋分數」橘字白框。其他東西避開橘色：時間到標出的格子改藍底、拖曳湊十的數字 5 改藍色。
       收不走而且規則說「這串算失敗」（spec.commit 回傳 fail: true，拖曳湊十）：那幾格閃紅一下、播答錯的音效。
   · 爆炸方格（V1.60 起，解決「下面的方格湊不出來、一直卡在下面，只剩上面掉下來的有機會得分」）：
       一串拖超過 BOMB_LEN 格，收走之後最後拖的那一格（保留它的數字）會變成「爆炸方格」：隨機是「垂直」（引爆時清掉整欄）或「水平」（清掉整列）；
       拖超過 BOMB_BOTH_LEN 格，變成「垂直＋水平」（十字：清掉整欄加整列）。底色加上紅色 BLAST_COLOR：垂直是直條紋、水平是橫條紋、十字是同心圓。
       之後只要有一串「包含」爆炸方格（照原本的規則收走），那一格就引爆：同欄／同列的方格全部跟著消失（波及的方格再有爆炸方格，一起連鎖引爆）。
       **BOMB_LEN、BOMB_BOTH_LEN、BLAST_GAIN 三個數字兩款遊戲各有自己的一份**（難度不同），寫在各遊戲檔案的參數區，這裡只負責執行：
       波及的方格接在這一串後面繼續算分（blastScore），算幾成由各遊戲的 BLAST_GAIN 決定（0 不計分；1＝跟一般方格一樣）。
   · 爆炸方格的演出（V1.60.1 起；時間全部用毫秒排好，不看畫面更新的快慢，所以每台手機看到的節奏一樣）：
       獲得——這一串的方格一格接一格飛向最後那一格，那一格「變身」：放大、彈回、白光一閃，紅色衝擊波、閃光星往外散、方向箭頭浮出來（播「bombmake」音效）；
         之後一直有紅色外框一明一滅、白色亮光掃過，讓玩家一眼找到它。
       引爆——蓄力（爆炸方格放大、發抖、泛紅光）→ 轟（整個盤面震動、紅色衝擊波、「bombblast」音效）→ 紅色光束一格一格往外衝（每格 BLAST_STEP_MS 毫秒），
         衝到哪一格那一格就變紅碎裂、飛出碎片（每格一聲「bombhit」，音高一格比一格高）；光束炸到另一個爆炸方格，它蓄力一下也跟著引爆。全部衝完，上面的方格才往下掉。
   · 重新安排盤面（V1.60.1 起）：每次方格掉完，檢查盤面上還有沒有能收走的一串（spec.hasMove）；沒有的話——
       跳出小彈窗「沒有可消除的方塊，重新安排盤面」→ 盤面上的方格全部往下掉出去 → 清空 → 原來的那些方格（數字、爆炸方格都不變，只換位置）重新從上面落下 → 落定後收掉彈窗。
       新盤面一定有能收走的一串（NG.reshuffle：先試很多種排法，挑合格的；實在排不出來才改幾個數字 spec.rescue）。重新安排花的時間會補回倒數的時間（SHUFFLE_PAUSE_TIME），不算在玩家頭上。
   · 算分（兩款一樣；拖曳湊十 V1.62.0.2 起從「數字總和」改成看格數）：一串 n 格得 1＋2＋…＋n 分（chainScore），一次收越多格分數越高。
   · 純函式（chainScore、blastScore、gridOf、collapse、fillNew、beginDrag／dragStep、multiPress／restartDrag／endCells／blinkOn、bounce、bombKindFor、planRemoval、moveBombs、blastTimes、reshuffle、keyframe）不碰畫面，t_numchain.js、t_sumten.js、t_numbomb.js、t_numdrag.js 直接測。
   ───────────────────────────────────────────────────────────────────
   spec（各遊戲交給 NG.mount 的規則）：
     id、G（遊戲物件）、maxLevel、rating(n)、logLine(q, level)（出題時印在主控台的一行）
     makePuzzle(level, rand) → q { vals, target, level, gr }；newState(q) → st { gr, vals, bombs, sel, score, done, level }；timeMs(level)
       （st.bombs[i]＝第 i 格是不是爆炸方格：null／'v'／'h'／'x'）
     canStep(st, last, k)：手指從 last 拖到相鄰的 k，這一步符合規則嗎（數字的限制；相鄰由這裡檢查）
     commit(st, rand) → 手指離開（多次拖曳是按「確定」）時收走：{ ok:true, gain, blastGain, cells, oldVals, moves, fresh, extra, extraVals, fired, bomb } 或 { ok:false, reason, n, fail }（收不走：單次拖曳一律清掉挑選；多次拖曳只有 fail 才清掉。fail＝這串算失敗：另外閃紅＋答錯音效）；沒有挑選回傳 null
       （extra＝被爆炸波及的格子、extraVals＝它們原本的數字、fired＝引爆的爆炸方格 [{ k, kind }]、bomb＝這次新產生的爆炸方格 { from, at, kind } 或 null；
        gain＝這次總共得幾分、blastGain＝其中被波及的方格貢獻的分數）
     hasMove(gr, vals)：這個盤面還有沒有能收走的一串（true／false）；goodBoard(gr, vals, level)（可省略）：這個盤面夠不夠好（重新安排時優先挑夠好的）；
     rescue(gr, vals, level, rand)（可省略）：實在排不出能玩的盤面時的最後手段，直接改 vals 的幾個數字
     digitColor(v)（可省略）→ 數字 v 的字色；沒給就用「雙數 EVEN_COLOR、單數深色」
     hint(st)（可省略）→ 第 1 關操作提示要指的格子（至少兩格）；沒給就用 best(st, 4)
     failMsg(r)：收不走的時候，標題列右邊暫時顯示的提醒（只拖到 1 格、又不算失敗時不顯示）；best(st, stopAt) → 盤面上目前最好的一串（格子編號陣列，提示／時間到標出來／測試用）
     hintText、failLines(st, q, shown) → 時間到的說明行、links(st) → 挑選的格子之間要連的線 [[a, b], …]
     demo → 「操作說明」彈窗的示範資料 { vals（5×5＝25 個數字）, path（9 格、依拖的順序、前後相鄰）, fill（收走後補進來的 9 個數字）, gain（這一串得幾分）, how（一句這款遊戲的挑法） }
   ═══════════════════════════════════════════════════════════════════ */
(function (global) {
    'use strict';
    var h = global.UI.h, kit = global.Reaction.kit;
    var NG = global.Reaction.numGrid = global.Reaction.numGrid || {};

    /* ═══ 可以自己調的參數（兩款遊戲共用；爆炸方格的 BOMB_LEN、BOMB_BOTH_LEN、BLAST_GAIN 在各遊戲檔案）═══ */
    var GRID_W = [5, 8];                        /* 盤面欄數：第 1 關 → 到頂（四捨五入成整數；每格是正方形） */
    var GRID_H = [7, 11];                       /* 盤面列數：第 1 關 → 到頂 */
    var GRID_RAMP_LEVELS = 20;                  /* 盤面大小幾關之後長到最大（玩家指定：第 1 關 5×7，第 20 關起 8×11） */
    var CELL_MAX = 90;                          /* 每格最大幾 px（盤面小的時候格子不要大得誇張） */
    var HIT = 0.84;                             /* 手指判定範圍：手指要落在格子中央這麼大的範圍內（佔格子邊長的比例）才算碰到這一格，避免斜著劃過轉角時誤碰旁邊的格子 */
    var DIGIT_H = 0.85;                         /* 數字的高度佔格子高度的比例（玩家指定 85%） */
    var CELL_ASPECT = 0.95;                     /* 每格的高度 ÷ 寬度（玩家指定 95%：省下的高度給盤面下面的控制列） */
    var TOP_PAD = 4;                            /* 盤面上方至少留幾 px（跟得分條的距離） */
    var BAR_GAP = 4;                            /* 盤面跟控制列之間至少留幾 px */
    var BAR_H = 58;                             /* 控制列（❓、「可多次拖曳」、「確定」）的高度（px） */
    var BOTTOM_PAD = 0;                         /* 控制列下面留幾 px */
    /* ── 多次拖曳：起點與終點的黑白虛線框 ── */
    var END_BLINK_MS = 900;                     /* 閃爍一個週期幾毫秒 */
    var END_ON = 2 / 3;                         /* 一個週期裡框「出現」的比例（玩家指定：2/3 出現、1/3 消失） */
    var END_LINE = 0.1;                         /* 框線粗細（佔格子寬度的比例） */
    var END_DASH = 0.16;                        /* 黑白相間：每一段黑、每一段白各多長（佔格子寬度的比例） */
    var END_DARK = '#000000';                   /* 虛線的黑色段 */
    var END_LIGHT = '#FFFFFF';                  /* 虛線的白色段 */
    var END_DIGIT = 0.76;                       /* 起點、終點那兩格的數字縮成幾倍大（讓出位置給虛線框；1＝不縮） */
    var MODE_KEY = 'fm.reaction.numgrid.multi'; /* 手機裡記住「可多次拖曳」有沒有勾（兩款遊戲共用；沒記過＝不勾） */
    var BLAST_COLOR = 'rgb(255, 64, 64)';       /* 爆炸方格底色上的紅色（玩家指定 RGB 255,64,64）；爆炸的光束、衝擊波、碎片也用這個顏色 */
    var POP_MS = 150;                           /* 收走時，每一格縮小消失的時間（毫秒） */
    var POP_GAP_MS = 12;                        /* 收走時，一串裡相鄰兩格消失的時間差（毫秒，一格接一格） */
    var FALL_DELAY_MS = 150;                    /* 收走之後，等多久上面的方格才開始往下掉（毫秒） */
    var FALL_MS = 380;                          /* 方格往下掉到定位的時間（毫秒，最後有一點彈跳）；掉的時候手指不能拖 */
    var BAD_MS = 650;                           /* 挑的這串算失敗時，那幾格閃紅多久（毫秒） */
    /* ── 獲得爆炸方格的演出 ── */
    var GATHER_MS = 240;                        /* 這一串的方格飛向新爆炸方格，要飛多久（毫秒） */
    var BORN_MS = 640;                          /* 新爆炸方格「變身」的動畫多久（放大彈回、衝擊波、閃光星、方向箭頭） */
    var BORN_FALL_GAP_MS = 180;                 /* 變身開始之後，等多久上面的方格才往下掉（毫秒；變身的動畫會一直播到掉落的途中） */
    /* ── 引爆爆炸方格的演出 ── */
    var WINDUP_MS = 130;                        /* 引爆前「蓄力」多久：爆炸方格放大、發抖、泛紅光（毫秒） */
    var BLAST_STEP_MS = 100;                     /* 紅色光束每衝破一格要多久（毫秒；越小衝得越快，越大越看得清楚「一格一格」） */
    var CHAIN_MS = 70;                          /* 連鎖：光束炸到另一個爆炸方格，它蓄力多久才跟著引爆（毫秒） */
    var SHATTER_MS = 460;                       /* 被衝破的格子，碎片飛散的時間（毫秒） */
    var BEAM_FADE_MS = 240;                     /* 光束衝到盤面邊緣之後，餘光消失的時間（毫秒） */
    var SHAKE_MS = 340;                         /* 每次引爆，整個盤面震動多久（毫秒） */
    var SHAKE_PX = 6;                           /* 盤面震動的最大幅度（px；炸得越多越接近這個值） */
    var BLAST_FALL_GAP_MS = 120;                 /* 最後一格被衝破之後，等多久上面的方格才往下掉（毫秒） */
    var IDLE_FRAME_MS = 33;                     /* 盤面上只剩爆炸方格在閃的時候，每隔幾毫秒重畫一次（33 約每秒 30 次，省電） */
    /* ── 重新安排盤面 ── */
    var SHUFFLE_TRIES = 30;                     /* 重新安排時，每一個標準最多試幾種排法 */
    var SHUFFLE_POPUP_MS = 900;                 /* 小彈窗先出現多久，才開始清空盤面（毫秒） */
    var SHUFFLE_CLEAR_MS = 360;                 /* 清空盤面：每一格往下掉出盤面要多久（毫秒） */
    var SHUFFLE_CLEAR_ROW_MS = 32;              /* 清空盤面：上一列比下一列晚多久開始掉（毫秒；下面的先掉） */
    var SHUFFLE_GAP_MS = 160;                   /* 盤面清空之後，等多久新的盤面才從上面落下（毫秒） */
    var SHUFFLE_FILL_COL_MS = 34;               /* 新盤面落下：每一欄比前一欄晚多久開始（毫秒） */
    var SHUFFLE_FILL_ROW_MS = 30;               /* 新盤面落下：同一欄裡，上一列比下一列晚多久開始（毫秒；下面的先落地） */
    var SHUFFLE_SETTLE_MS = 300;                /* 新盤面落定之後，小彈窗再停多久才收掉（毫秒） */
    var SHUFFLE_PAUSE_TIME = true;              /* true＝重新安排盤面花的時間，補回倒數的時間（不算在玩家頭上） */
    var EVEN_COLOR = 'rgb(180, 0, 0)';          /* 連號長龍盤面上雙數數字（2、4、6、8）的字色（玩家指定：紅色 RGB 180,0,0）；單數維持一般的深色。拖曳湊十用自己的三種顏色（reaction_sumten.js 的 digitColor）。挑選中、失敗閃紅、時間到標出的格子一律白字，不然彩色字落在有色底上看不清楚 */
    var DIAG = false;                           /* 能不能走斜的（true＝八個方向，false＝只能上下左右） */
    /* 新爆炸方格「變身」時，大小怎麼變：[進度 0～1, 倍數]，兩個點之間用平滑曲線接（1→放大到 1.5 倍→縮到 0.86→彈到 1.1→回到 1） */
    var BORN_SCALE = [[0, 1], [0.16, 1.5], [0.42, 0.86], [0.68, 1.1], [1, 1]];

    /* ═══ 純函式（不碰畫面）═══ */
    /* 棋盤（gr）：{ w 欄數, h 列數, n 全部幾格, nb 每一格的鄰居 }。格子編號 ＝ 列 × w ＋ 欄。鄰居：上下左右（DIAG 開了還有四個斜角）。同樣大小只做一次 */
    var GRIDS = {};
    function gridOf(w, hh) {
        var key = w + 'x' + hh;
        if (GRIDS[key]) return GRIDS[key];
        var nb = [], i;
        for (i = 0; i < w * hh; i++) {
            var r = Math.floor(i / w), c = i % w, list = [];  /* Math.floor：無條件捨去成整數 */
            for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) {
                if (!dr && !dc) continue;
                if (!DIAG && dr && dc) continue;
                var rr = r + dr, cc = c + dc;
                if (rr >= 0 && rr < hh && cc >= 0 && cc < w) list.push(rr * w + cc);
            }
            nb.push(list);
        }
        GRIDS[key] = { w: w, h: hh, n: w * hh, nb: nb };
        return GRIDS[key];
    }
    function neighbors(gr, i) { return gr.nb[i]; }
    function adjacent(gr, a, b) { return gr.nb[a].indexOf(b) >= 0; }  /* indexOf：找元素在陣列（或字串）裡的位置，找不到回傳 −1（所以 >= 0 代表「在裡面」） */
    /* 第 level 關的各項難度（都是 [第 1 關, 到頂] 線性變化，用共用的 kit.ramp）；maxLevel 是「到頂的關卡」 */
    function ramp(level, pair, maxLevel) { return kit.ramp(level, pair[0], pair[1], maxLevel); }
    function dimsFor(level) { return { w: Math.max(3, Math.round(ramp(level, GRID_W, GRID_RAMP_LEVELS))), h: Math.max(3, Math.round(ramp(level, GRID_H, GRID_RAMP_LEVELS))) }; }  /* Math.round：四捨五入成整數 */
    function gridFor(level) { var d = dimsFor(level); return gridOf(d.w, d.h); }

    /* ── 算分（連號長龍、拖曳湊十共用）── */
    /* 一串 n 格的分數：1＋2＋…＋n（3 格 6 分、4 格 10 分、8 格 36 分；分數長得比格數快，所以一次收越多格越划算） */
    function chainScore(n) { return n * (n + 1) / 2; }
    /* 爆炸波及 m 格的得分（這一串是 n 格）：波及的格子接在這一串後面繼續算（第 n＋1 格得 n＋1 分、第 n＋2 格得 n＋2 分…），
       再乘上 rate（各遊戲的 BLAST_GAIN：0＝不計分、1＝跟一般方格一樣）；四捨五入成整數 */
    function blastScore(n, m, rate) { return m > 0 && rate > 0 ? Math.round(rate * (chainScore(n + m) - chainScore(n))) : 0; }  /* Math.round：四捨五入成整數 */

    /* ── 收走、掉落 ──
       collapse(gr, vals, removed)：把 removed（要收走的格子編號）拿掉，每一欄剩下的方格往下掉到底。
       回傳 { vals（掉完之後的盤面，最上面缺的格子是 null）, moves（剩下的方格怎麼掉：[{ from, to }]，沒動的方格也有一筆 from＝to）, fresh（缺的格子＝新方格最後停的位置，由上到下、一欄一欄） } */
    function collapse(gr, vals, removed) {
        var rm = {}, out = [], moves = [], fresh = [], i, c, r;
        removed.forEach(function (k) { rm[k] = 1; });
        for (i = 0; i < gr.n; i++) out.push(null);
        for (c = 0; c < gr.w; c++) {
            var keep = [];
            for (r = gr.h - 1; r >= 0; r--) { i = r * gr.w + c; if (vals[i] != null && !rm[i]) keep.push(i); }   /* 由下往上，留下沒被收走的 */
            keep.forEach(function (from, j) { var to = (gr.h - 1 - j) * gr.w + c; out[to] = vals[from]; moves.push({ from: from, to: to }); });
            for (r = 0; r < gr.h - keep.length; r++) fresh.push(r * gr.w + c);
        }
        return { vals: out, moves: moves, fresh: fresh };
    }
    /* 把 fresh（缺的格子＝新方格最後停的位置）都填上數字（直接改 vals）：一次挑「四周已經有數字的格子最多」的那一格先填（同樣多就隨機），
       這樣每個新方格寫數字的時候，四周大多已經知道是什麼了。pick(k)：這一格要寫什麼數字（各遊戲自己的推算法） */
    function fillNew(gr, vals, fresh, pick, rand) {
        rand = rand || Math.random;
        var todo = fresh.slice();
        while (todo.length) {
            var bi = 0, bs = -1;
            for (var j = 0; j < todo.length; j++) {
                var known = 0;
                gr.nb[todo[j]].forEach(function (n) { if (vals[n] != null) known++; });
                var s = known + rand() * 0.5;
                if (s > bs) { bs = s; bi = j; }
            }
            var k = todo.splice(bi, 1)[0];
            vals[k] = pick(k);
        }
        return vals;
    }
    /* 在還空著的格子（free[i] 為 true）裡，隨機找一條長度剛好是 len 的「不重疊的路」；找不到回傳 null（深度優先搜尋，走不下去就退回去換一條） */
    function growWalk(gr, free, len, rand) {
        var starts = [];
        for (var i = 0; i < gr.n; i++) if (free[i]) starts.push(i);
        starts = kit.shuffle(starts, rand);               /* kit.shuffle(陣列, rand)：把陣列隨機洗牌，回傳新陣列（不會動到原本的） */
        var budget = { n: 600 };
        for (var s = 0; s < starts.length && s < 40 && budget.n > 0; s++) {
            var path = [starts[s]], mark = {};
            mark[starts[s]] = 1;
            if (walk(path, mark)) return path;
        }
        return null;
        function walk(path, mark) {
            if (path.length === len) return true;
            if (budget.n-- <= 0) return false;
            var last = path[path.length - 1];
            var opts = kit.shuffle(gr.nb[last].filter(function (k) { return free[k] && !mark[k]; }), rand);  /* filter：留下符合條件的元素，回傳新陣列 */
            for (var j = 0; j < opts.length; j++) {
                path.push(opts[j]); mark[opts[j]] = 1;
                if (walk(path, mark)) return true;
                path.pop(); delete mark[opts[j]];
            }
            return false;
        }
    }

    /* ── 挑選方格 ──
       st.sel＝這一次拖曳挑到的格子（依拖的順序）。手指按下開始新的一串，手指離開就拿去計算。
       beginDrag(st, k)：手指按在第 k 格，從這一格開始新的一串 */
    function beginDrag(st, k) { st.sel = [k]; }
    /* 手指拖到第 k 格：回傳 'add'（接上這一格）／'back'（拖回上一格，最後一格收回）／null（不行，什麼都沒發生）。
       規則：要跟這一串的最後一格相鄰、還沒在串裡、而且 canStep(st, last, k) 說可以（數字的限制）。 */
    function dragStep(st, k, canStep) {
        var sel = st.sel, last = sel[sel.length - 1];
        if (!sel.length || k < 0 || k >= st.gr.n || st.vals[k] == null || k === last) return null;
        if (sel.length >= 2 && k === sel[sel.length - 2]) { sel.pop(); return 'back'; }
        if (sel.indexOf(k) >= 0 || !adjacent(st.gr, last, k) || (canStep && !canStep(st, last, k))) return null;
        sel.push(k);
        return 'add';
    }

    /* ── 多次拖曳（勾了「可多次拖曳」，說明見檔案開頭）── */
    /* 一串（sel）的起點與終點：沒有挑選回傳 []，只挑 1 格回傳 [那一格]，否則 [起點, 終點] */
    function endCells(sel) { return sel.length > 1 ? [sel[0], sel[sel.length - 1]] : sel.slice(); }
    /* 虛線框的閃爍：t＝框開始出現之後過了幾毫秒；一個週期（period）的前面 on 這個比例畫出來，其餘不畫 */
    function blinkOn(t, period, on) { return ((t % period) + period) % period < period * on; }
    /* 多次拖曳時手指按在第 k 格：
         'extend' 按在終點或起點 → 接著拖（按在起點的話把整串反過來，讓起點變成「最後一格」，之後照 dragStep 接在後面／收回）；
         'new'    目前沒有挑選、或只挑了 1 格 → 直接從這一格重新開始；
         'pending' 按在別的地方、而且已經挑了 2 格以上 → 先留著舊的，等手指真的拖到下一格（restartDrag）才換掉；
         'inside' 按在這串中間的格子 → 不理會 */
    function multiPress(st, k) {
        var sel = st.sel;
        if (sel.length && k === sel[sel.length - 1]) return 'extend';
        if (sel.length && k === sel[0]) { sel.reverse(); return 'extend'; }
        if (sel.indexOf(k) >= 0) return 'inside';
        if (sel.length <= 1) { st.sel = [k]; return 'new'; }
        return 'pending';
    }
    /* 'pending' 之後：手指從 from 拖到第 k 格，這一步合規則的話，舊的挑選丟掉、換成 [from, k]（回傳 true）；不合規則什麼都不動 */
    function restartDrag(st, from, k, canStep) {
        var tmp = { gr: st.gr, vals: st.vals, sel: [from] };
        if (dragStep(tmp, k, canStep) !== 'add') return false;
        st.sel = tmp.sel;
        return true;
    }

    /* ── 爆炸方格（說明見檔案開頭）──
       bombs 是跟盤面一樣長的陣列：bombs[i] ＝ null（一般方格）／'v'（垂直）／'h'（水平）／'x'（垂直＋水平） */
    function emptyBombs(n) { var out = []; for (var i = 0; i < n; i++) out.push(null); return out; }
    /* 一串拖了 n 格，收走之後會產生哪一種爆炸方格：null（不產生）／'v'／'h'（隨機二選一）／'x'（十字）。
       opts＝{ len（超過幾格產生）, both（超過幾格變十字）}：各遊戲自己的參數（沒給就永遠不產生） */
    function bombKindFor(n, rand, opts) {
        rand = rand || Math.random;
        var len = opts && opts.len != null ? opts.len : Infinity, both = opts && opts.both != null ? opts.both : Infinity;
        if (n > both) return 'x';
        if (n > len) return rand() < 0.5 ? 'v' : 'h';
        return null;
    }
    /* 第 k 格的爆炸方格（種類 kind）引爆會清掉哪些格子：垂直＝同一欄、水平＝同一列、十字＝兩個都要（含它自己；格子編號由小到大） */
    function blastCells(gr, k, kind) {
        var out = [], r = Math.floor(k / gr.w), c = k % gr.w, i;
        if (kind === 'v' || kind === 'x') for (i = 0; i < gr.h; i++) out.push(i * gr.w + c);
        if (kind === 'h' || kind === 'x') for (i = 0; i < gr.w; i++) if (kind !== 'x' || i !== c) out.push(r * gr.w + i);   /* 十字：交叉的那一格已經算過了 */
        return out.sort(function (a, b) { return a - b; });
    }
    /* 這一串（cells，格子編號；lastCell＝最後拖的那一格）收走時，到底要拿掉哪些格子：
       · 這一串裡的爆炸方格會引爆，同欄／同列的方格一起拿掉；被波及的方格裡還有爆炸方格，也跟著連鎖引爆；
       · 這一串夠長（bombKindFor）的話，最後拖的那一格不拿掉，改成新的爆炸方格（保留它的數字；先炸完才產生，所以不會被這次的爆炸清掉）。
       opts＝{ len, both }：這款遊戲的爆炸方格門檻（見 bombKindFor）。
       回傳 { removed（要拿掉的全部格子，含這一串）, extra（被波及、不在這一串裡的格子，依編號）, fired（引爆的爆炸方格 [{ k, kind }]）, bomb（新產生的 { from, kind } 或 null） } */
    function planRemoval(gr, bombs, cells, lastCell, rand, opts) {
        var gone = {}, queue = [], seen = {}, fired = [], extra = [];
        cells.forEach(function (k) { gone[k] = 1; if (bombs[k]) queue.push(k); });
        while (queue.length) {
            var b = queue.shift();
            if (seen[b]) continue;
            seen[b] = 1; fired.push({ k: b, kind: bombs[b] });
            blastCells(gr, b, bombs[b]).forEach(function (k) {
                if (!gone[k]) { gone[k] = 1; extra.push(k); }
                if (bombs[k] && !seen[k]) queue.push(k);
            });
        }
        var kind = bombKindFor(cells.length, rand, opts), bomb = null;
        if (kind) { delete gone[lastCell]; extra = extra.filter(function (k) { return k !== lastCell; }); bomb = { from: lastCell, kind: kind }; }
        extra.sort(function (a, b) { return a - b; });
        var removed = Object.keys(gone).map(Number).sort(function (a, b) { return a - b; });  /* Object.keys：物件的所有鍵（這裡是格子編號的字串），map(Number) 轉回數字 */
        return { removed: removed, extra: extra, fired: fired, bomb: bomb };
    }
    /* 方格掉落（cz＝collapse 的結果）之後，爆炸方格跟著方格一起掉：回傳 { bombs（新的陣列）, at（新產生的爆炸方格最後停在哪一格，沒有就是 −1）}。引爆掉的爆炸方格沒有在 moves 裡，自然就不見了 */
    function moveBombs(gr, bombs, cz, plan) {
        var out = emptyBombs(gr.n), at = -1;
        cz.moves.forEach(function (m) { out[m.to] = bombs[m.from]; if (plan && plan.bomb && m.from === plan.bomb.from) at = m.to; });
        if (at >= 0) out[at] = plan.bomb.kind;
        return { bombs: out, at: at };
    }
    /* 引爆的時間表（畫面演出用）：光束從爆炸方格出發，每衝過一格花 step 毫秒；
       fired＝planRemoval 的 fired（[{ k, kind }]）、chainSet＝這一串裡的格子（{ 格子編號: 1 }，這些爆炸方格同時引爆，時間 0）、
       step＝光束每格幾毫秒、chainDelay＝光束炸到另一個爆炸方格，它晚幾毫秒才引爆（蓄力）。
       回傳 { fireAt（每個爆炸方格引爆的時間）, hitAt（每個被波及的格子被衝破的時間；爆炸方格自己＝引爆的時間）, by（每個被波及的格子是被哪個爆炸方格炸到的）, end（最後一個時間） }；
       時間都是「從第一聲爆炸算起」的毫秒數 */
    function blastTimes(gr, fired, chainSet, step, chainDelay) {
        var fireAt = {}, hitAt = {}, by = {}, INF = 1e9, end = 0, i, j;
        function dist(a, b) { return Math.abs(Math.floor(a / gr.w) - Math.floor(b / gr.w)) + Math.abs(a % gr.w - b % gr.w); }   /* 同一欄或同一列，兩格差幾格 */
        fired.forEach(function (f) { fireAt[f.k] = chainSet && chainSet[f.k] != null ? 0 : INF; });
        for (var round = 0; round <= fired.length; round++) {      /* 一顆炸到另一顆：引爆時間 ＝ 炸到它那顆的時間 ＋ 光束跑過去的時間 ＋ 蓄力；反覆算到不再變（取最早的） */
            var changed = false;
            for (i = 0; i < fired.length; i++) {
                var b = fired[i];
                if (fireAt[b.k] >= INF) continue;
                var cells = blastCells(gr, b.k, b.kind);
                for (j = 0; j < fired.length; j++) {
                    var c = fired[j];
                    if (c === b || (chainSet && chainSet[c.k] != null) || cells.indexOf(c.k) < 0) continue;
                    var t = fireAt[b.k] + dist(b.k, c.k) * step + chainDelay;
                    if (t < fireAt[c.k]) { fireAt[c.k] = t; changed = true; }
                }
            }
            if (!changed) break;
        }
        fired.forEach(function (b) {
            if (fireAt[b.k] >= INF) return;
            blastCells(gr, b.k, b.kind).forEach(function (k) {
                var t = fireAt[b.k] + dist(b.k, k) * step;
                if (hitAt[k] == null || t < hitAt[k]) { hitAt[k] = t; by[k] = b.k; }
            });
        });
        fired.forEach(function (b) { if (fireAt[b.k] < INF) hitAt[b.k] = fireAt[b.k]; });     /* 爆炸方格自己：引爆的那一刻碎裂 */
        Object.keys(hitAt).forEach(function (k) { if (hitAt[k] > end) end = hitAt[k]; });
        return { fireAt: fireAt, hitAt: hitAt, by: by, end: end };
    }
    /* 重新安排盤面：把盤面上所有的方格（數字、爆炸方格都跟著方格走）隨機換位置，直到合格。
       tiers＝合格標準，由嚴到鬆，每個是 function(vals) → true／false；每個標準最多試 tries 種排法，前面的標準試不出來才換鬆一點的。
       回傳 { order（新盤面第 p 格是原來的第 order[p] 格）, vals, bombs, tier（第幾個標準合格；−1＝全都不合格，回傳的是最後試的那一種）} */
    function reshuffle(gr, vals, bombs, tiers, rand, tries) {
        rand = rand || Math.random; tries = tries || 30;
        var ids = [], i, last = null;
        for (i = 0; i < vals.length; i++) ids.push(i);
        for (var t = 0; t < tiers.length; t++) {
            for (var a = 0; a < tries; a++) {
                var order = kit.shuffle(ids, rand), v2 = [], b2 = [];
                for (i = 0; i < order.length; i++) { v2.push(vals[order[i]]); b2.push(bombs ? bombs[order[i]] : null); }
                last = { order: order, vals: v2, bombs: b2, tier: t };
                if (tiers[t](v2)) return last;
            }
        }
        if (!last) { var o2 = kit.shuffle(ids, rand); last = { order: o2, vals: o2.map(function (k) { return vals[k]; }), bombs: o2.map(function (k) { return bombs ? bombs[k] : null; }), tier: -1 }; }
        last.tier = -1;
        return last;
    }
    /* 關鍵影格：frames＝[[進度, 值], …]（進度由小到大、0～1），回傳進度 u 時的值（兩個影格之間用平滑曲線接；超出範圍就停在頭尾的值） */
    function keyframe(u, frames) {
        if (u <= frames[0][0]) return frames[0][1];
        for (var i = 1; i < frames.length; i++) {
            if (u <= frames[i][0]) {
                var a = frames[i - 1], b = frames[i], p = (u - a[0]) / (b[0] - a[0]);
                p = p * p * (3 - 2 * p);                       /* 平滑：兩端慢、中間快 */
                return a[1] + (b[1] - a[1]) * p;
            }
        }
        return frames[frames.length - 1][1];
    }
    /* 動畫用的緩動：落地時有一點彈跳（easeOutBounce） */
    function bounce(t) {
        if (t >= 1) return 1;
        if (t < 1 / 2.75) return 7.5625 * t * t;
        if (t < 2 / 2.75) { t -= 1.5 / 2.75; return 7.5625 * t * t + 0.75; }
        if (t < 2.5 / 2.75) { t -= 2.25 / 2.75; return 7.5625 * t * t + 0.9375; }
        t -= 2.625 / 2.75; return 7.5625 * t * t + 0.984375;
    }
    function easeOut(p) { return 1 - (1 - p) * (1 - p); }     /* 先快後慢 */
    function easeIn(p) { return p * p; }                      /* 先慢後快 */
    function clamp01(p) { return p < 0 ? 0 : (p > 1 ? 1 : p); }

    /* ── 遊戲盤面和「操作說明」示範盤面共用的畫法（兩邊長得一樣）── */
    /* 圓角方塊的路徑（之後自己 fill／stroke／clip） */
    function roundRect(ctx, x, y, w, hgt, r) {
        ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r); ctx.lineTo(x + w, y + hgt - r);
        ctx.quadraticCurveTo(x + w, y + hgt, x + w - r, y + hgt); ctx.lineTo(x + r, y + hgt); ctx.quadraticCurveTo(x, y + hgt, x, y + hgt - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
    }
    /* 多次拖曳的起點、終點：在左上角 (x, y)、寬 w、高 hgt 的格子裡面畫一圈黑白相間的粗虛線框（先畫一圈白色實線，再用黑色虛線蓋上去，沒蓋到的地方就是白色那幾段） */
    function endFrame(ctx, x, y, w, hgt) {
        var lw = Math.max(2, w * END_LINE), pad = Math.max(1, w * 0.03) + lw / 2;
        ctx.save();
        ctx.lineWidth = lw; ctx.lineCap = 'butt';                   /* butt：線段兩端切平（前面畫連線用的是圓頭，圓頭會讓黑段變長、白段變短） */
        roundRect(ctx, x + pad, y + pad, w - 2 * pad, hgt - 2 * pad, w * 0.1);
        ctx.setLineDash([]); ctx.strokeStyle = END_LIGHT; ctx.stroke();                              /* 一圈白色實線 */
        ctx.setLineDash([w * END_DASH, w * END_DASH]); ctx.strokeStyle = END_DARK; ctx.stroke();     /* setLineDash([實, 空])：黑色虛線蓋在白線上 */
        ctx.restore();                                              /* restore：還原成畫之前的設定（虛線不會影響後面畫的東西） */
    }

    /* ═══ 畫面與操作 ═══ */
    /* mount：選單按下這款遊戲時各遊戲檔案會呼叫它。把「闖關」的流程（第幾關、過關、失敗、結算、最佳紀錄）交給共用骨架 kit.run，我們只提供 setup（每一關怎麼畫）、rating（評語）等小零件。 */
    function mount(root, ctx, spec) {
        kit.run(root, ctx, {
            id: spec.id, G: spec.G, maxLevel: spec.maxLevel, goodAt: 5, stageClass: 'numgrid-stage',
            numText: function (v) { return v + ' 關'; },
            rating: spec.rating,
            info: function (S) { return S.infoNode || S.infoText || ''; },          /* 標題列右邊：得分 X／目標（setup 裡每次得分都更新 S.infoNode；是一個元素，X 才能放大、換顏色） */
            lines: function (S) { return ['通過 ' + S.cleared + ' 關']; },
            setup: function (api) { setup(api, spec); }
        });
    }

    /* 得分條：時間倒數橫條的正下方，橘色，隨得分從左邊往右邊變長（滿＝達到目標分數）。整局只建一條，每一關歸零重來 */
    function scoreBarOf(api) {
        var top = api.top;
        if (!top || !top.el) return null;
        var el = top.el.querySelector('.numgrid-scorebar');
        if (!el) {
            el = h('div', { 'class': 'numgrid-scorebar' }, [h('div', { 'class': 'numgrid-scorebar__fill' })]);
            var tm = top.time && top.time.el;
            top.el.insertBefore(el, tm ? tm.nextSibling : null);                     /* 插在時間條後面（沒有時間條就放最後） */
        }
        return { el: el, fill: el.firstChild };
    }

    /* setup(api, spec)：每一關開始時呼叫一次，負責出題並把這一關的畫面建出來。 */
    function setup(api, spec) {
        if (NG.help && NG.help.isOpen()) NG.help.close();   /* 上一次留著的「操作說明」彈窗先收掉（換關卡、重開一局時） */
        var stage = api.stage, level = api.level;       /* stage：這一關的畫面容器；level：現在是第幾關 */
        var q = spec.makePuzzle(level, api.rand), st = spec.newState(q), GR = q.gr, over = false;
        if (!st.bombs) st.bombs = emptyBombs(GR.n);     /* 爆炸方格：沒有的話補一個空的 */
        api.info = q;                                   /* 把這一關的題目資料掛在 api.info，測試與 debug 用（玩家看不到） */
        api.game = st;
        console.log(spec.logLine(q, level));
        var SB = scoreBarOf(api);                       /* 得分條要先放好，後面才量得到「剩下多高」給盤面 */
        if (SB) SB.fill.style.width = '0%';

        /* 盤面大小：欄數、列數隨關卡變（第 1 關 5×7、第 20 關起 8×11），每格寬 cell、高 cellH（寬的 CELL_ASPECT＝95%）；寬高都要放得下，取比較小的那個（盡量大）。
           上方不留說明列（得分在標題列右邊、得分條在時間條下面），最下面是控制列：剩下的高度全給盤面，多出來的空白上下平分（盤面置中） */
        var W = stage.clientWidth || 472, H = stage.clientHeight || 640;
        var avail = H - TOP_PAD - BAR_GAP - BAR_H - BOTTOM_PAD;          /* 盤面可以用的高度（扣掉下面的控制列） */
        var cell = Math.floor(Math.min((W - 6) / GR.w, avail / (GR.h * CELL_ASPECT), CELL_MAX)), cellH = Math.floor(cell * CELL_ASPECT), BW = cell * GR.w, BH = cellH * GR.h;
        var bx = Math.round((W - BW) / 2), by = TOP_PAD + Math.floor(Math.max(0, avail - BH) / 2);
        var cv = h('canvas', { 'class': 'numgrid-board' });
        cv.style.cssText = 'left:' + bx + 'px;top:' + by + 'px;width:' + BW + 'px;height:' + BH + 'px;';
        var DPR = Reaction.kit.canvasDpr(3);              /* 畫布解析度倍率＝螢幕像素密度 × 舞台縮放倍率（剛好跟螢幕一樣細，不多畫；V1.64.0.0 省電） */
        cv.width = Math.round(BW * DPR); cv.height = Math.round(BH * DPR);
        /* 畫的時候一律當格子是邊長 cell 的正方形（下面所有的畫法、動畫都用同一套座標），整張畫布再直向壓成 KY 倍＝每格高 cellH。
           VH：用「正方形座標」算的盤面高度（清畫面、整片泛紅光要用它，不能用 cv.height） */
        var VH = GR.h * cell * DPR, KY = cv.height / VH;
        stage.appendChild(cv);                          /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
        var g = cv.getContext('2d');

        /* 顏色：從主題變數讀（canvas 不能直接用 var(--xxx)）。橘色＝得分與正確的解答（挑選中的格子、＋分數）；藍色＝時間到標出的提示格子；紅色＝爆炸 */
        var cs = getComputedStyle(document.documentElement);
        function cvar(name, fallback) { var v = cs.getPropertyValue(name); return v && v.trim() ? v.trim() : fallback; }
        var COL = {
            ink: cvar('--c-ink', '#4A3B1E'), card: cvar('--c-card', '#FFFDF3'), line: cvar('--bd-c', '#E3D19A'), back: cvar('--c-card-alt', '#FFF6D8'),
            sel: cvar('--c-orange', '#E8843A'), on: cvar('--c-on-accent', '#FFFFFF'), hot: cvar('--c-blue', '#3A7BBF'), even: EVEN_COLOR, bad: cvar('--c-red', '#C93A2E'), blast: BLAST_COLOR
        };

        /* 數字的字級：量「8」的筆畫實際高度，算出讓數字高度剛好是格子高度 DIGIT_H 倍的字級；用 kit.drawGlyph 讓每個數字的筆畫外框置中 */
        var FF = getComputedStyle(cv).fontFamily || 'sans-serif', fontPx = 0;
        g.font = '900 100px ' + FF;
        var m8 = g.measureText('8'), hh = m8.actualBoundingBoxAscent + m8.actualBoundingBoxDescent;
        var fontPer = cell * DIGIT_H / (isFinite(hh) && hh > 0 ? hh / 100 : 0.72);   /* 舊瀏覽器量不到時，用數字高度約字級 0.72 倍估 */
        fontPx = Math.round(fontPer * DPR);

        /* 動畫：anim[i]＝第 i 格從第 from 列（可以是小數、負數＝在盤面上方）往下掉；fx＝收走、爆炸、得分的動畫；shake＝畫面震動；born[i]＝第 i 格的新爆炸方格什麼時候「變身」；
           busyUntil＝掉完之前手指不能拖；shown＝時間到時標出的最好一串；msgTimer＝標題列右邊暫時換成提醒文字的計時器；shuf＝正在重新安排盤面（沒有就是 null） */
        var anim = {}, fx = [], shake = [], born = {}, looping = false, busyUntil = 0, shown = null, msgTimer = null, badFlash = null;   /* badFlash：{ cells（算失敗的格子）, until } */
        var shuf = null, shufId = 0, shakeCss = '', animT = 0, cd = null;     /* animT：這一個畫面的時間（爆炸方格待機閃光用） */
        /* 操作：multi＝勾了「可多次拖曳」；pid＝正在拖的那根手指的編號（只認一根；null＝沒在拖）；lastPt＝手指上一個位置；
           pending＝多次拖曳時按在別的地方、還沒拖到下一格的那一格（見 multiPress）；endT0＝虛線框從什麼時候開始閃；help＝開著的「操作說明」彈窗 */
        var multi = !!global.UI.store.get(MODE_KEY, false), pid = null, lastPt = null, pending = null, endT0 = 0, help = null;
        function cx(i) { return (i % GR.w + 0.5) * cell * DPR; }
        function cyRow(r) { return (r + 0.5) * cell * DPR; }
        function rowOf(i) { return Math.floor(i / GR.w); }
        /* 現在要不要畫起點、終點的虛線框：多次拖曳、手指放開著、而且有挑選 */
        function hasEnds() { return multi && !over && pid == null && st.sel.length > 0; }
        /* 一般格子的數字字色：遊戲自己規定（spec.digitColor，拖曳湊十）；沒規定就是雙數紅字、單數深色（連號長龍） */
        var inkOf = spec.digitColor || function (v) { return v % 2 === 0 ? COL.even : COL.ink; };
        /* 第 i 格現在畫在第幾列（掉落中的格子，依動畫進度在 from 列到定位列之間；動畫播完就刪掉） */
        function rowNow(i, t) {
            var row = rowOf(i), a = anim[i];
            if (a) {
                var p = (t - a.t0) / a.ms;
                if (p >= 1) delete anim[i];
                else if (p > 0) row = a.from + (row - a.from) * bounce(p);
                else row = a.from;                           /* 還沒輪到掉：停在原處 */
            }
            return row;
        }
        /* 第 i 格現在要畫的爆炸方格種類（新的爆炸方格還沒「變身」之前，先畫成一般方格） */
        function bombKindAt(i, t) {
            var k = st.bombs[i];
            if (!k) return null;
            var b = born[i];
            return b && t < b.t0 ? null : k;
        }
        function hasBombs() { for (var i = 0; i < st.bombs.length; i++) if (st.bombs[i]) return true; return false; }

        /* 四個尖角的閃光星 */
        function star(ctx, x, y, r) {
            ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.3, y - r * 0.3); ctx.lineTo(x + r, y); ctx.lineTo(x + r * 0.3, y + r * 0.3);
            ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.3, y + r * 0.3); ctx.lineTo(x - r, y); ctx.lineTo(x - r * 0.3, y - r * 0.3); ctx.closePath(); ctx.fill();
        }
        /* 朝 (dx, dy) 方向的三角箭頭（dx、dy 是 −1／0／1） */
        function arrow(ctx, x, y, dx, dy, r) {
            var px = -dy, py = dx;
            ctx.beginPath(); ctx.moveTo(x + dx * r, y + dy * r); ctx.lineTo(x - dx * r * 0.6 + px * r, y - dy * r * 0.6 + py * r); ctx.lineTo(x - dx * r * 0.6 - px * r, y - dy * r * 0.6 - py * r); ctx.closePath(); ctx.fill();
        }

        /* 爆炸方格的底色花紋（紅色 BLAST_COLOR）：垂直＝直條紋、水平＝橫條紋、十字＝同心圓。畫在格子的圓角方塊裡面（ctx 已經用 roundRect 設好裁切範圍的 x, y, s） */
        function drawBombPattern(ctx, x, y, s, kind, r) {
            ctx.save();
            roundRect(ctx, x, y, s, s, r); ctx.clip();                                   /* clip：之後畫的東西只留在圓角方塊裡面 */
            ctx.fillStyle = COL.blast;
            var i;
            if (kind === 'x') {                                                          /* 同心圓：最外面紅色，往裡面 紅、底色、紅、底色 */
                ctx.fillRect(x, y, s, s);
                [[0.6, COL.card], [0.46, COL.blast], [0.32, COL.card]].forEach(function (ring) {
                    ctx.fillStyle = ring[1]; ctx.beginPath(); ctx.arc(x + s / 2, y + s / 2, s * ring[0], 0, Math.PI * 2); ctx.fill();
                });
            } else {                                                                     /* 條紋：把一邊切成 9 等分，第 1、3、5、7、9 條塗紅色 */
                for (i = 0; i < 9; i += 2) { if (kind === 'v') ctx.fillRect(x + i * s / 9, y, s / 9 + 0.5, s); else ctx.fillRect(x, y + i * s / 9, s, s / 9 + 0.5); }
            }
            ctx.restore();
        }
        /* 爆炸方格的待機閃光（讓玩家一眼找到它）：紅色外框一明一滅，白色亮光斜斜掃過去（每隔一陣子一次） */
        function drawBombGlow(ctx, x, y, s, r) {
            var ph = (Math.round(x / 6) * 131 + Math.round(y / 6) * 71) % 2000;          /* 每一格的相位不同，不會全部同時閃 */
            ctx.save();
            ctx.globalAlpha = 0.4 + 0.5 * (0.5 + 0.5 * Math.sin(animT / 230 + ph));
            ctx.strokeStyle = COL.blast; ctx.lineWidth = Math.max(2, s * 0.08);
            roundRect(ctx, x, y, s, s, r); ctx.stroke();
            ctx.restore();
            var u = ((animT + ph) % 2000) / 2000;
            if (u < 0.3) {                                                                /* 前 30% 的時間亮光掃過，其餘時間不顯示 */
                var p = u / 0.3, bx0 = x - s * 0.5 + p * s * 1.9;
                ctx.save();
                roundRect(ctx, x, y, s, s, r); ctx.clip();
                ctx.globalAlpha = 0.6 * Math.sin(p * Math.PI);
                ctx.fillStyle = COL.on;
                ctx.beginPath(); ctx.moveTo(bx0, y + s); ctx.lineTo(bx0 + s * 0.16, y + s); ctx.lineTo(bx0 + s * 0.16 + s * 0.4, y); ctx.lineTo(bx0 + s * 0.4, y); ctx.closePath(); ctx.fill();
                ctx.restore();
            }
        }
        /* 畫一格：ctx 的 (x, y) 是左上角、size 是邊長（畫布像素）、v 是數字、state 是 'sel'（挑選了，橘底）／'bad'（剛剛算失敗，紅底閃一下）／
           'hot'（時間到標出的，藍底）／空字串（一般）、bomb 是爆炸方格的種類（null／'v'／'h'／'x'；一般狀態才畫花紋與待機閃光） */
        function drawCell(ctx, x, y, size, v, state, bomb, digitScale) {
            var pad = Math.max(1, Math.round(size * 0.03)), rr = size * 0.1;
            ctx.fillStyle = state === 'sel' ? COL.sel : (state === 'bad' ? COL.bad : (state === 'hot' ? COL.hot : COL.card));
            ctx.strokeStyle = COL.line; ctx.lineWidth = Math.max(1, DPR * 0.8);
            roundRect(ctx, x + pad, y + pad, size - 2 * pad, size - 2 * pad, rr); ctx.fill(); if (!state) ctx.stroke();
            if (bomb && !state) drawBombPattern(ctx, x + pad, y + pad, size - 2 * pad, bomb, rr);
            var ink = state ? COL.on : inkOf(v);
            if (bomb && !state && ink === COL.even) ink = COL.ink;                       /* 紅色的雙數字落在紅色花紋上看不清楚：爆炸方格改深色 */
            ctx.fillStyle = ink; ctx.font = '900 ' + Math.max(1, Math.round(fontPer * size / cell * (digitScale || 1))) + 'px ' + FF;   /* 挑選中／失敗／標出的格子白字，其餘照 inkOf */
            kit.drawGlyph(ctx, String(v), x + size / 2, y + size / 2);
            if (bomb && !state) drawBombGlow(ctx, x + pad, y + pad, size - 2 * pad, rr);
        }
        /* 第 i 格現在要畫成哪一種：挑選中／剛剛算失敗（閃紅）／時間到標出的／一般 */
        function stateMap(t) {
            var m = {};
            if (shown) shown.forEach(function (k) { m[k] = 'hot'; });
            if (badFlash && t < badFlash.until) badFlash.cells.forEach(function (k) { m[k] = 'bad'; });
            st.sel.forEach(function (k) { m[k] = 'sel'; });
            return m;
        }
        /* 爆炸方格現在的大小倍數：變身的時候照 BORN_SCALE 放大彈回，平常輕輕「呼吸」（±3%） */
        function bombScale(i, t) {
            var b = born[i];
            if (b) {
                if (t >= b.t0 + b.ms) delete born[i];
                else if (t >= b.t0) return keyframe((t - b.t0) / b.ms, BORN_SCALE);
            }
            return 1 + 0.03 * Math.sin(t / 240 + i);
        }

        /* ── 畫面震動：每次引爆加一筆；paint 每個畫面把還沒結束的加起來，用 CSS 把整個盤面平移一下（越晚越小） ── */
        function applyShake(t) {
            var sx = 0, sy = 0;
            shake = shake.filter(function (s) { return t - s.t0 < s.ms; });
            shake.forEach(function (s) {
                var p = (t - s.t0) / s.ms;
                if (p < 0) return;
                var a = s.amp * (1 - p) * (1 - p);
                sx += a * Math.sin(p * 41 + s.ph); sy += a * Math.cos(p * 33 + s.ph * 1.7);
            });
            var css = sx || sy ? 'translate(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px)' : '';
            if (css !== shakeCss) { cv.style.transform = css; shakeCss = css; }
        }

        /* ── 各種動畫（fx）怎麼畫；pr＝這個動畫播到哪裡（0～1）──
           動畫的種類：pop 一格縮小消失；gather 方格飛向新爆炸方格；born 新爆炸方格變身的衝擊波與閃光星；shatter 爆炸衝破的格子（蓄力→碎裂）；
           beam 紅色光束；ring 衝擊波；burst 閃光星往外散；flash 整個盤面泛紅光；gain 得分數字往上飄 */
        function drawShatter(f, t) {
            var c = cell * DPR, x = (f.k % GR.w) * c, y = rowOf(f.k) * c, ox = x + c / 2, oy = y + c / 2, size, u;
            if (t < f.t0 - f.charge) { if (f.pre) drawCell(g, x, y, c, f.v, '', f.bomb); return; }     /* 還沒輪到：照原樣站在那裡 */
            if (t < f.t0) {                                                              /* 蓄力：放大、發抖、越來越紅 */
                u = (t - (f.t0 - f.charge)) / f.charge; size = c * (1 + 0.3 * easeOut(u));
                var jx = Math.sin(t * 0.8) * c * 0.035 * u, jy = Math.cos(t * 0.7) * c * 0.035 * u;
                drawCell(g, ox - size / 2 + jx, oy - size / 2 + jy, size, f.v, '', f.bomb);
                g.globalAlpha = 0.8 * u; g.fillStyle = COL.blast; roundRect(g, ox - size / 2 + jx, oy - size / 2 + jy, size, size, size * 0.1); g.fill(); g.globalAlpha = 1;
                return;
            }
            var p = (t - f.t0) / f.ms;
            if (p >= 1) return;
            if (p < 0.34) {                                                              /* 被衝破的那一下：整格變亮紅、白色數字放大，很快淡掉 */
                u = p / 0.34; size = c * (1 + 0.22 * easeOut(u));
                g.globalAlpha = 1 - u * u; g.fillStyle = COL.blast; roundRect(g, ox - size / 2, oy - size / 2, size, size, size * 0.12); g.fill();
                g.globalAlpha = Math.max(0, 1 - u * 1.4); g.fillStyle = COL.on; g.font = '900 ' + Math.max(1, Math.round(fontPx * (1 + 0.5 * u))) + 'px ' + FF;
                kit.drawGlyph(g, String(f.v), ox, oy);
            }
            var e = easeOut(p), fall = p * p * c * 0.9;                                  /* 碎片：往外飛、越飛越小、慢慢往下掉、旋轉 */
            f.shards.forEach(function (s) {
                var d = s.sp * c * e, sz = s.w * c * (1 - p * 0.75);
                g.save(); g.translate(ox + Math.cos(s.a) * d, oy + Math.sin(s.a) * d + fall); g.rotate(s.r0 + s.rv * p);
                g.globalAlpha = Math.max(0, 1 - p * p);
                g.fillStyle = s.col === 0 ? COL.card : (s.col === 1 ? COL.blast : COL.bad);
                g.fillRect(-sz / 2, -sz * 0.35, sz, sz * 0.7);
                if (s.col === 0) { g.strokeStyle = COL.line; g.lineWidth = Math.max(1, DPR); g.strokeRect(-sz / 2, -sz * 0.35, sz, sz * 0.7); }
                g.restore();
            });
            g.globalAlpha = 1;
        }
        function drawBeam(f, t) {
            var c = cell * DPR, col = f.k % GR.w, row = rowOf(f.k), ox = (col + 0.5) * c, oy = (row + 0.5) * c, el = t - f.t0, arms = [];
            if (f.dir !== 'h') { arms.push([0, -1, row]); arms.push([0, 1, GR.h - 1 - row]); }
            if (f.dir !== 'v') { arms.push([-1, 0, col]); arms.push([1, 0, GR.w - 1 - col]); }
            arms.forEach(function (arm) {
                var len = arm[2];
                if (len <= 0) return;
                var head = Math.min(len, el / BLAST_STEP_MS), done = len * BLAST_STEP_MS, fade = el > done ? clamp01((el - done) / BEAM_FADE_MS) : 0;
                var L = head * c + c * 0.5, dx = arm[0], dy = arm[1], k = 1 - fade * 0.7;      /* L：光束的長度（從爆炸方格中心到光束頭）；餘光階段越來越細 */
                [[0.92, COL.blast, 0.36], [0.58, COL.blast, 0.92], [0.26, COL.on, 1]].forEach(function (ly) {      /* 三層：寬的紅色光暈、紅色光束、白色亮芯 */
                    var w = c * ly[0] * k;
                    g.globalAlpha = ly[2] * (1 - fade); g.fillStyle = ly[1];
                    if (dx) g.fillRect(dx > 0 ? ox : ox - L, oy - w / 2, L, w); else g.fillRect(ox - w / 2, dy > 0 ? oy : oy - L, w, L);
                });
                if (!fade) {                                                              /* 光束頭：一團亮光 */
                    var hx = ox + dx * (head + 0.5) * c, hy = oy + dy * (head + 0.5) * c, gr2 = g.createRadialGradient(hx, hy, 0, hx, hy, c * 0.7);
                    gr2.addColorStop(0, 'rgba(255,255,255,0.95)'); gr2.addColorStop(0.35, 'rgba(255,64,64,0.7)'); gr2.addColorStop(1, 'rgba(255,64,64,0)');
                    g.globalAlpha = 1; g.fillStyle = gr2; g.fillRect(hx - c, hy - c, c * 2, c * 2);
                }
            });
            g.globalAlpha = 1;
        }
        function drawBorn(f, t) {
            var c = cell * DPR, p = (t - f.t0) / f.ms, row = rowNow(f.k, t), x = (f.k % GR.w + 0.5) * c, y = (row + 0.5) * c, i, a, d;
            [[0, 1.7], [0.12, 2.2]].forEach(function (ring) {                           /* 兩圈衝擊波往外擴散：紅色粗圈疊上白色細圈 */
                var qq = clamp01((p - ring[0]) / 0.62);
                if (qq <= 0 || qq >= 1) return;
                var rad = c * (0.5 + (ring[1] - 0.5) * easeOut(qq)), lw = Math.max(1, c * 0.17 * (1 - qq));
                g.globalAlpha = 0.95 * (1 - qq); g.lineWidth = lw; g.strokeStyle = COL.blast; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.stroke();
                g.lineWidth = lw * 0.4; g.strokeStyle = COL.on; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.stroke();
            });
            if (p < 0.4) {                                                              /* 十字閃光：紅光帶白芯，快速收縮 */
                var fl = 1 - p / 0.4;
                g.globalAlpha = fl; g.fillStyle = COL.blast;
                g.fillRect(x - c * fl, y - c * 0.05, c * 2 * fl, c * 0.1); g.fillRect(x - c * 0.05, y - c * fl, c * 0.1, c * 2 * fl);
                g.fillStyle = COL.on; g.fillRect(x - c * 0.8 * fl, y - c * 0.02, c * 1.6 * fl, c * 0.04); g.fillRect(x - c * 0.02, y - c * 0.8 * fl, c * 0.04, c * 1.6 * fl);
            }
            var e = easeOut(clamp01(p / 0.85));
            for (i = 0; i < 8; i++) {                                                   /* 8 顆閃光星往外散：偶數顆白底紅邊、奇數顆紅色 */
                a = i * Math.PI / 4 + 0.2; d = c * (0.55 + (i % 2 ? 0.7 : 1.0) * e);
                g.globalAlpha = Math.max(0, 1 - p * 1.1); g.fillStyle = i % 2 ? COL.blast : COL.on;
                var rs = c * (i % 2 ? 0.1 : 0.15) * (1 - p * 0.6);
                if (i % 2 === 0) { g.strokeStyle = COL.blast; g.lineWidth = Math.max(1, c * 0.03); }
                star(g, x + Math.cos(a) * d, y + Math.sin(a) * d, rs);
                if (i % 2 === 0) { g.beginPath(); g.moveTo(x + Math.cos(a) * d - rs, y + Math.sin(a) * d); g.lineTo(x + Math.cos(a) * d + rs, y + Math.sin(a) * d); g.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d - rs); g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d + rs); g.stroke(); }
            }
            if (p > 0.15) {                                                             /* 方向箭頭：垂直＝上下、水平＝左右、十字＝四個方向，往外浮出再淡掉 */
                var ap = (p - 0.15) / 0.85, off = c * (0.58 + 0.4 * easeOut(ap)), dirs = [];
                if (f.bk !== 'h') { dirs.push([0, -1]); dirs.push([0, 1]); }
                if (f.bk !== 'v') { dirs.push([-1, 0]); dirs.push([1, 0]); }
                g.globalAlpha = ap < 0.2 ? ap / 0.2 : 1 - (ap - 0.2) / 0.8; g.fillStyle = COL.blast; g.strokeStyle = COL.on; g.lineWidth = Math.max(1, c * 0.04);
                dirs.forEach(function (dr) { arrow(g, x + dr[0] * off, y + dr[1] * off, dr[0], dr[1], c * 0.17); });
            }
            g.globalAlpha = 1;
        }
        function drawFx(f, t) {
            var c = cell * DPR, pr = (t - f.t0) / f.ms, x0, y0, s;
            if (f.kind === 'pop') {                           /* 一格縮小淡出（橘色，白色數字）；還沒輪到的先停在全大 */
                pr = Math.max(0, pr); s = 1 - pr; x0 = cx(f.k); y0 = cyRow(rowOf(f.k));
                g.globalAlpha = 1 - pr * pr; g.fillStyle = COL.sel;
                g.fillRect(x0 - c / 2 * s, y0 - c / 2 * s, c * s, c * s);
                g.fillStyle = COL.on; g.font = '900 ' + Math.max(1, Math.round(fontPx * s)) + 'px ' + FF;
                kit.drawGlyph(g, String(f.v), x0, y0);
                g.globalAlpha = 1;
                return;
            }
            if (f.kind === 'shatter') { drawShatter(f, t); return; }
            if (t < f.t0) return;                             /* 其餘的動畫：還沒輪到就先不畫 */
            if (f.kind === 'beam') drawBeam(f, t);
            else if (f.kind === 'born') drawBorn(f, t);
            else if (f.kind === 'gather') {                   /* 橘色的小菱形飛向新爆炸方格：越飛越快、越飛越小，後面拖一條淡淡的尾巴 */
                var e = easeIn(pr), e0 = easeIn(Math.max(0, pr - 0.18)), px = f.x0 + (f.x1 - f.x0) * e, py = f.y0 + (f.y1 - f.y0) * e;
                g.globalAlpha = 0.5 * (1 - pr); g.strokeStyle = COL.sel; g.lineWidth = c * 0.12; g.lineCap = 'round';
                g.beginPath(); g.moveTo(f.x0 + (f.x1 - f.x0) * e0, f.y0 + (f.y1 - f.y0) * e0); g.lineTo(px, py); g.stroke();
                g.globalAlpha = 1 - pr * 0.4; g.fillStyle = COL.sel; star(g, px, py, c * 0.22 * (1 - pr * 0.6));
                g.globalAlpha = 1;
            } else if (f.kind === 'ring') {                   /* 衝擊波：圈圈往外擴散（紅色粗圈疊白色細圈） */
                var rad = f.r0 + (f.r1 - f.r0) * easeOut(pr), lw = Math.max(1, f.lw * (1 - pr));
                g.globalAlpha = 0.9 * (1 - pr); g.lineWidth = lw; g.strokeStyle = COL.blast; g.beginPath(); g.arc(f.x, f.y, rad, 0, Math.PI * 2); g.stroke();
                g.lineWidth = lw * 0.35; g.strokeStyle = COL.on; g.beginPath(); g.arc(f.x, f.y, rad, 0, Math.PI * 2); g.stroke();
                g.globalAlpha = 1;
            } else if (f.kind === 'burst') {                  /* 閃光星往四面八方散開 */
                f.parts.forEach(function (pt) {
                    var d = pt.d * c * easeOut(pr);
                    g.globalAlpha = Math.max(0, 1 - pr * pr); g.fillStyle = pt.col ? COL.blast : COL.on;
                    star(g, f.x + Math.cos(pt.a) * d, f.y + Math.sin(pt.a) * d, pt.s * c * (1 - pr * 0.7));
                });
                g.globalAlpha = 1;
            } else if (f.kind === 'flash') {                  /* 整個盤面泛一下紅光 */
                g.globalAlpha = f.a * (1 - pr) * (1 - pr); g.fillStyle = COL.blast; g.fillRect(0, 0, cv.width, VH); g.globalAlpha = 1;
            } else {                                          /* 得分的數字：橘色字、白色外框，往上飄並淡出 */
                g.globalAlpha = 1 - pr * pr; g.font = '900 ' + Math.round(c * (f.big ? 1 : 0.8)) + 'px ' + FF;
                var gp = kit.glyphAnchor(g, f.text, f.x, f.y - pr * c * 1.6);
                g.strokeStyle = COL.on; g.lineWidth = c * 0.14; g.lineJoin = 'round'; g.strokeText(f.text, gp.x, gp.y);
                g.fillStyle = COL.sel; g.fillText(f.text, gp.x, gp.y);
                g.globalAlpha = 1;
            }
        }

        /* 重畫整個盤面：底色、每一格（挑選的是橘底白字、掉落中的在半路上）、連線，以及各種動畫（fx） */
        function paint(now) {
            var c = cell * DPR, t = now == null ? performance.now() : now, i;
            animT = t;
            applyShake(t);
            g.setTransform(1, 0, 0, KY, 0, 0);          /* setTransform：之後畫的東西直向壓成 KY 倍（正方形座標 → 95% 高的格子） */
            g.clearRect(0, 0, cv.width, VH);
            g.fillStyle = COL.back; g.fillRect(0, 0, cv.width, VH);
            var states = stateMap(t), tops = [], ends = {};
            if (hasEnds()) endCells(st.sel).forEach(function (k) { ends[k] = END_DIGIT; });     /* 多次拖曳的起點、終點：數字縮小一點 */
            if (!(shuf && shuf.phase === 'gap')) for (i = 0; i < GR.n; i++) {   /* 每一格：底、數字（掉落中的格子，依動畫進度畫在 from 列到定位列之間）；重新安排的空檔盤面是空的 */
                var v = st.vals[i];
                if (v == null) continue;
                var row = rowNow(i, t);
                if (shuf && shuf.phase === 'clear') {                           /* 清空盤面：每一格依序往下掉出盤面（越掉越快） */
                    var cp = (t - shuf.t0c - shuf.delay[i]) / SHUFFLE_CLEAR_MS;
                    if (cp >= 1) continue;
                    if (cp > 0) row += cp * cp * (GR.h + 1 - rowOf(i));
                }
                var kind = bombKindAt(i, t);
                if (kind && !states[i]) { tops.push([i, row, v, kind]); continue; }     /* 爆炸方格最後畫（放大的時候蓋在鄰居上面） */
                drawCell(g, (i % GR.w) * c, row * c, c, v, states[i] || '', kind, ends[i]);
            }
            tops.forEach(function (o) {
                var i2 = o[0], b = born[i2], u = b && t >= b.t0 ? (t - b.t0) / b.ms : -1, size = c * bombScale(i2, t);
                var x = (i2 % GR.w) * c + (c - size) / 2, y = o[1] * c + (c - size) / 2;
                drawCell(g, x, y, size, o[2], '', o[3]);
                if (u >= 0 && u < 0.3) { g.globalAlpha = 1 - u / 0.3; g.fillStyle = COL.on; roundRect(g, x, y, size, size, size * 0.1); g.fill(); g.globalAlpha = 1; }   /* 變身的那一瞬間：白光一閃 */
            });
            var links = st.sel.length > 1 ? spec.links(st) : [];
            if (links.length) {                            /* 連線：挑選的格子之間，接得起來的連一條線 */
                g.strokeStyle = COL.on; g.globalAlpha = 0.5; g.lineWidth = c * 0.16; g.lineCap = 'round';
                g.beginPath();
                links.forEach(function (l) { g.moveTo(cx(l[0]), cyRow(rowOf(l[0]))); g.lineTo(cx(l[1]), cyRow(rowOf(l[1]))); });
                g.stroke(); g.globalAlpha = 1;
            }
            if (hasEnds() && blinkOn(t - endT0, END_BLINK_MS, END_ON)) endCells(st.sel).forEach(function (k) {     /* 多次拖曳：起點、終點的黑白虛線框（提醒可以從這兩格接著拖） */
                endFrame(g, (k % GR.w) * c, rowOf(k) * c, c, c);
            });
            fx = fx.filter(function (f) { return t - f.t0 < f.ms; });
            fx.forEach(function (f) { drawFx(f, t); });
        }
        function hasAnim() { for (var k in anim) return true; return false; }     /* 還有沒有掉落中的格子 */
        function busyNow(now) { return fx.length || shake.length || shuf || hasAnim() || (badFlash && now < badFlash.until); }
        /* 有動畫要播時，跑一個畫面更新迴圈，播完就停；盤面上有爆炸方格的待機閃光、或多次拖曳的虛線框在閃的時候也要一直更新（只剩這些時降低更新次數省電） */
        function kick() {
            if (looping) return;
            looping = true;
            var lastPaint = 0;
            api.my.loop(function (now) {                   /* my.loop(函式)：每個畫面更新就執行一次函式；函式回傳 false 就停止 */
                if (!busyNow(now) && now - lastPaint < IDLE_FRAME_MS) return;
                lastPaint = now; paint(now);
                if (!busyNow(now) && !hasBombs() && !hasEnds()) { if (badFlash) { badFlash = null; paint(now); } looping = false; return false; }
            });
        }
        /* 在 at（performance.now 的時間點）播音效；arg＝音效的參數（bombhit 是第幾格）。用 Web Audio 的排程，時間很準 */
        function sfxAt(name, at, arg) { Sfx.play(name, arg, Math.max(0, at - performance.now()) / 1000); }

        /* 標題列右邊：「得分 X／目標」（靠右，X 放大、橘色），並更新得分條。寫進 S.infoNode，過關時標題列重畫也不會不見；say 讓它暫時換成一句提醒 */
        function refresh() {
            if (msgTimer != null) { api.my.cancel(msgTimer); msgTimer = null; }
            var node = h('span', {}, ['得分 ', h('span', { 'class': 'numgrid-score', text: String(st.score) }), '／' + q.target]);
            api.S.infoNode = node; api.setInfo(node);
            if (SB) SB.fill.style.width = (100 * kit.clamp(st.score / q.target, 0, 1)).toFixed(1) + '%';   /* kit.clamp(值, 最小, 最大)：把數值限制在範圍內 */
        }
        function say(text) {
            api.setInfo(text);
            if (msgTimer != null) api.my.cancel(msgTimer);
            msgTimer = api.after(1500, function () { msgTimer = null; api.setInfo(api.S.infoNode || ''); });
        }

        /* ── 盤面下面的控制列：左邊 ❓（操作說明）、中間「可多次拖曳」勾選框、右邊「確定」（沒勾的時候不能按） ── */
        var btnHelp = h('button', { 'class': 'numgrid-helpbtn', text: '❓', attrs: { type: 'button', 'aria-label': '操作說明' }, on: { click: function () { Sfx.play('click'); openHelp(); } } });
        var chk = h('input', { 'class': 'numgrid-check__box', attrs: { type: 'checkbox' }, on: { change: function () { Sfx.play('click'); setMode(chk.checked); } } });
        var btnOk = h('button', { 'class': 'btn btn--primary numgrid-ok', text: '確定', attrs: { type: 'button' } });
        kit.onTap(btnOk, confirmPick);                  /* kit.onTap(元素, 函式)：手指一按下去（pointerdown）就執行 */
        var bar = h('div', { 'class': 'numgrid-bar' }, [btnHelp, h('label', { 'class': 'numgrid-check' }, [chk, h('span', { text: '可多次拖曳' })]), btnOk]);
        bar.style.height = BAR_H + 'px'; bar.style.bottom = BOTTOM_PAD + 'px';
        stage.appendChild(bar);
        function paintBar() { chk.checked = multi; btnOk.disabled = !multi; }
        paintBar();

        paint(); refresh();
        cd = api.timer(spec.timeMs(level), function () { finish('time'); });  /* 開始倒數（畫面上方的時間條）：時間到就呼叫後面那個函式 */
        /* 第 k 格中心在舞台上的位置（px） */
        function stageX(k) { return bx + (k % GR.w + 0.5) * cell; }
        function stageY(k) { return by + (rowOf(k) + 0.5) * cellH; }
        if (level === 1 && kit.once(spec.id + '.hint')) {   /* kit.once(key)：同一個頁面只有第一次回傳 true（用來讓提示只出現一次） */
            var p0 = spec.hint ? spec.hint(st) : spec.best(st, 4);
            if (p0.length >= 2) kit.hintOn(stage, null, { mode: 'drag', x: stageX(p0[0]), y: stageY(p0[0]), dx: stageX(p0[1]) - stageX(p0[0]), dy: stageY(p0[1]) - stageY(p0[0]), delay: 500, text: spec.hintText });  /* 操作提示（手指圖示指出該怎麼拖） */
        }

        /* 把舞台座標換算成格子編號（棋盤外、或沒落在格子中央 HIT 範圍內回傳 −1；loose＝true 時整格都算，按下去的那一下用） */
        function cellAt(x, y, loose) {
            var px = x - bx, py = y - by, c = Math.floor(px / cell), r = Math.floor(py / cellH);
            if (c < 0 || c >= GR.w || r < 0 || r >= GR.h) return -1;
            if (!loose) {
                if (Math.abs(px - (c + 0.5) * cell) > HIT * cell / 2 || Math.abs(py - (r + 0.5) * cellH) > HIT * cellH / 2) return -1;
            }
            return r * GR.w + c;
        }
        /* 手指移動到 p：把「上一個位置到 p」切成小步（每步最多 1/4 格），一步一步呼叫 dragStep，手指移太快也不會跳過格子 */
        function feed(p) {
            if (over || api.over || pid == null) return;
            var from = lastPt || p, dist = kit.dist(from.x, from.y, p.x, p.y), steps = Math.max(1, Math.ceil(dist / (cellH / 4)));  /* Math.ceil：無條件進位成整數 */
            var changed = false;
            for (var s = 1; s <= steps; s++) {
                var k = cellAt(from.x + (p.x - from.x) * s / steps, from.y + (p.y - from.y) * s / steps);
                if (k < 0) continue;
                if (pending != null) {                    /* 多次拖曳、按在別的地方：拖到合規則的下一格，舊的挑選才換成這一串新的 */
                    if (restartDrag(st, pending, k, spec.canStep)) { pending = null; Sfx.play('tick'); changed = true; }
                    continue;
                }
                var act = dragStep(st, k, spec.canStep);
                if (act) { Sfx.play(act === 'add' ? 'tick' : 'flip'); changed = true; }  /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
            }
            lastPt = p;
            if (changed) paint();
        }
        stage.addEventListener('pointerdown', function (e) {  /* 指標事件（pointer）：手指與滑鼠通用，分成按下、移動、放開三種 */
            if (over || api.over || help || pid != null || performance.now() < busyUntil) return;   /* 方格還在往下掉、或正在重新安排盤面：先不能拖 */
            var p = kit.localPt(e, stage), k = cellAt(p.x, p.y, true);
            if (k < 0 || st.vals[k] == null) return;
            badFlash = null;                             /* 上一次失敗的紅色閃爍：開始新的一串就收掉 */
            e.preventDefault();                          /* preventDefault：取消瀏覽器的預設動作（例如拖曳時的捲動、文字選取） */
            if (!multi) beginDrag(st, k);
            else {
                var how = multiPress(st, k);
                if (how === 'inside') { say('從虛線框的格子接著拖'); paint(); return; }
                pending = how === 'pending' ? k : null;
            }
            pid = e.pointerId; lastPt = p;
            try { stage.setPointerCapture(e.pointerId); } catch (err) { }  /* setPointerCapture：手指移出元素範圍後，仍然持續收到這個元素的移動事件（拖曳才不會中斷） */
            Sfx.play('tick'); paint();
        });
        stage.addEventListener('pointermove', function (e) { if (pid === e.pointerId) feed(kit.localPt(e, stage)); });
        /* 手指放開：單次拖曳馬上計算；多次拖曳留著挑選，起點、終點開始閃虛線框 */
        function up(e) {
            if (pid !== e.pointerId) return;
            var tapped = pending != null;                /* 按在別的地方、沒拖到下一格就放開：舊的挑選留著 */
            pid = null; lastPt = null; pending = null;
            if (over || api.over) return;
            if (!multi) { runCommit(); return; }
            endT0 = performance.now();                   /* 虛線框從「出現」開始閃 */
            if (tapped) say('重選請從新格子往外拖');
            paint(); kick();
        }
        stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);

        /* 「確定」按鈕（只有勾了「可多次拖曳」才能按）：計算目前挑好的一串 */
        function confirmPick() {
            if (!multi || over || api.over || help || pid != null || performance.now() < busyUntil) return;
            if (!st.sel.length) { say('請先拖曳挑選方格'); return; }
            Sfx.play('click'); runCommit();
        }
        /* 換操作方式（勾或取消「可多次拖曳」）：記在手機裡、挑到一半的清掉、打開這一種方式的操作說明 */
        function setMode(v) {
            multi = !!v; global.UI.store.set(MODE_KEY, multi);
            pid = null; lastPt = null; pending = null; badFlash = null; st.sel = [];
            paintBar(); paint(); openHelp();
        }
        /* 打開「操作說明」彈窗（js/numgrid_help.js；先顯示目前這一種方式）。彈窗開著的時候倒數暫停（看說明不扣時間），關掉接著倒數 */
        function openHelp() {
            if (over || api.over || help || !NG.openHelp) return;
            if (pid != null) { pid = null; lastPt = null; pending = null; if (!multi) st.sel = []; paint(); }     /* 另一根手指還在拖：這一次不算 */
            if (cd && cd.pause) cd.pause();
            help = NG.openHelp({
                host: api.root, spec: spec, multi: multi, my: api.my,
                onClose: function () {
                    help = null;
                    if (over || api.over) return;
                    if (cd && cd.resume) cd.resume();
                    endT0 = performance.now(); paint(); kick();
                }
            });
        }

        /* 計算：收得走就收走；收不走：單次拖曳一律清掉挑選；多次拖曳只有「算失敗」才清掉（只是還不夠長的話，挑選留著繼續拖） */
        function runCommit() {
            var n = st.sel.length, r = spec.commit(st, api.rand);
            if (!r) return;
            if (r.ok) { collect(r); return; }
            if (multi && !r.fail) { say(spec.failMsg(r)); endT0 = performance.now(); paint(); kick(); return; }
            st.sel = [];
            if (r.fail) {                                 /* 規則說「這串算失敗」（拖曳湊十）：那幾格閃紅一下、播答錯音效 */
                badFlash = { cells: r.cells.slice(), until: performance.now() + BAD_MS };
                Sfx.play('bad'); say(spec.failMsg(r)); paint(); kick();
                return;
            }
            if (n >= 2) say(spec.failMsg(r));             /* 只點一下（1 格）不提醒 */
            paint();
        }
        /* 碎片：被衝破的格子飛散的碎片（ax、ay＝飛離爆炸方格的方向，−1／0／1；兩個都 0 就往四面八方） */
        function makeShards(ax, ay) {
            var out = [], base = ax || ay ? Math.atan2(ay, ax) : 0, spread = ax || ay ? 1.9 : 6.28;
            for (var j = 0; j < 7; j++) out.push({ a: base + (api.rand() - 0.5) * spread, sp: 0.7 + api.rand() * 1.1, w: 0.14 + api.rand() * 0.14, r0: api.rand() * 6.28, rv: (api.rand() - 0.5) * 12, col: j % 3 });
            return out;
        }
        /* 閃光星：往四面八方的粒子 */
        function makeParts(n) {
            var out = [];
            for (var j = 0; j < n; j++) out.push({ a: j * 6.2832 / n + api.rand() * 0.4, d: 0.7 + api.rand() * 0.9, s: 0.08 + api.rand() * 0.08, col: j % 2 });
            return out;
        }
        /* 收走成功：播消失動畫、讓方格往下掉（新方格從盤面上方掉進來），然後判斷過關。時間表（全部是 performance.now 的毫秒時間點）：
           ① 這一串一格接一格縮小消失（t0 起，每格晚 POP_GAP_MS）；  ② 有新的爆炸方格：這一串的方格飛向它，飛到之後它「變身」（bornAt）；
           ③ 有爆炸方格引爆：串收完之後蓄力（WINDUP_MS）→ 轟（fireBase）→ 光束一格一格往外衝（blastTimes），被衝到的格子碎裂；
           ④ 全部演完，上面的方格才往下掉（fallAt）；掉完才檢查盤面還有沒有能收走的（沒有就重新安排）。 */
        function collect(r) {
            var t0 = performance.now(), n = r.cells.length, nb = r.bomb, fired = r.fired || [], extra = r.extra || [], hasBlast = fired.length > 0;
            var chainSet = {}, kindOf = {}, valOf = {};
            r.cells.forEach(function (k, j) { chainSet[k] = 1; valOf[k] = r.oldVals[j]; });
            fired.forEach(function (f) { kindOf[f.k] = f.kind; });
            extra.forEach(function (k, j) { valOf[k] = r.extraVals[j]; });
            var fireBase = t0 + (n - 1) * POP_GAP_MS + WINDUP_MS, tl = hasBlast ? blastTimes(GR, fired, chainSet, BLAST_STEP_MS, CHAIN_MS) : null, blastEnd = t0;
            /* ① 這一串：一格接一格縮小消失（爆炸方格等著引爆、新的爆炸方格留著不消失） */
            r.cells.forEach(function (k, j) {
                if ((nb && k === nb.from) || kindOf[k]) return;
                fx.push({ kind: 'pop', k: k, v: r.oldVals[j], t0: t0 + j * POP_GAP_MS, ms: POP_MS });
                if (nb) fx.push({ kind: 'gather', x0: cx(k), y0: cyRow(rowOf(k)), x1: cx(nb.from), y1: cyRow(rowOf(nb.from)), t0: t0 + j * POP_GAP_MS, ms: GATHER_MS });
            });
            /* ③ 引爆 */
            if (hasBlast) {
                var hits = [], c = cell * DPR, firstFire = -1;
                fired.forEach(function (f) {
                    var tf = fireBase + tl.fireAt[f.k], ox = cx(f.k), oy = cyRow(rowOf(f.k)), reborn = nb && f.k === nb.from;     /* reborn：引爆的就是最後拖的那一格（它炸完又變回新的爆炸方格，不碎裂） */
                    if (firstFire < 0) firstFire = tf;
                    if (!reborn) fx.push({ kind: 'shatter', k: f.k, v: valOf[f.k], bomb: f.kind, pre: true, charge: chainSet[f.k] ? WINDUP_MS : CHAIN_MS, t0: tf, ms: SHATTER_MS, shards: makeShards(0, 0) });
                    fx.push({ kind: 'beam', k: f.k, dir: f.kind, t0: tf, ms: (f.kind === 'x' ? Math.max(GR.w, GR.h) : (f.kind === 'v' ? GR.h : GR.w)) * BLAST_STEP_MS + BEAM_FADE_MS });
                    fx.push({ kind: 'ring', x: ox, y: oy, r0: c * 0.4, r1: c * 2.4, lw: c * 0.3, t0: tf, ms: 420 });
                    fx.push({ kind: 'burst', x: ox, y: oy, parts: makeParts(12), t0: tf, ms: 460 });
                    fx.push({ kind: 'flash', a: 0.3, t0: tf, ms: 220 });
                    shake.push({ t0: tf, ms: SHAKE_MS, amp: SHAKE_PX * (0.6 + 0.4 * Math.min(1, extra.length / 10)), ph: api.rand() * 6.28 });
                    sfxAt('bombblast', tf);
                    if (tf > blastEnd) blastEnd = tf;
                });
                extra.forEach(function (k) {
                    if (kindOf[k]) return;                      /* 連鎖的爆炸方格上面已經處理了 */
                    var th = fireBase + tl.hitAt[k], src = tl.by[k] != null ? tl.by[k] : k;
                    var ax = Math.sign(k % GR.w - src % GR.w), ay = Math.sign(rowOf(k) - rowOf(src));
                    fx.push({ kind: 'shatter', k: k, v: valOf[k], bomb: null, pre: true, charge: 0, t0: th, ms: SHATTER_MS, shards: makeShards(ax, ay) });
                    hits.push(th);
                    if (th > blastEnd) blastEnd = th;
                });
                hits.sort(function (a, b) { return a - b; });
                hits.forEach(function (th, j) { if (hits.length <= 14 || j % 2 === 0) sfxAt('bombhit', th, j); });     /* 一格一聲，音高一格比一格高（太多格就隔一格播，免得變成噪音） */
                if (r.blastGain > 0) fx.push({ kind: 'gain', text: '＋' + r.blastGain, x: cx(fired[0].k), y: cyRow(rowOf(fired[0].k)), t0: firstFire, ms: 1000, big: true });
            }
            /* ② 新的爆炸方格：飛到之後變身 */
            var bornAt = 0;
            if (nb) {
                bornAt = Math.max(t0 + (n - 2) * POP_GAP_MS + GATHER_MS, hasBlast ? blastEnd + SHATTER_MS * 0.25 : 0);
                born[nb.at] = { t0: bornAt, ms: BORN_MS };
                fx.push({ kind: 'born', k: nb.at, bk: nb.kind, t0: bornAt, ms: BORN_MS });
                sfxAt('bombmake', bornAt);
            }
            var last = r.cells[r.cells.length - 1];
            fx.push({ kind: 'gain', text: '＋' + (r.gain - (r.blastGain || 0)), x: cx(last), y: cyRow(rowOf(last)), t0: t0, ms: 900 });
            /* ④ 掉落：剩下的方格從原來的列掉到新的列；新方格從盤面上方（欄裡缺幾格就從幾列以上）掉進來 */
            var fallAt = Math.max(t0 + FALL_DELAY_MS, hasBlast ? blastEnd + BLAST_FALL_GAP_MS : 0, nb ? bornAt + BORN_FALL_GAP_MS : 0), colNew = {};
            r.fresh.forEach(function (k) { colNew[k % GR.w] = (colNew[k % GR.w] || 0) + 1; });
            r.moves.forEach(function (mv) { if (rowOf(mv.from) !== rowOf(mv.to)) anim[mv.to] = { from: rowOf(mv.from), t0: fallAt, ms: FALL_MS }; });
            r.fresh.forEach(function (k) { anim[k] = { from: rowOf(k) - colNew[k % GR.w], t0: fallAt, ms: FALL_MS }; });
            busyUntil = fallAt + FALL_MS + 30;
            Sfx.play('ok'); refresh(); paint(t0); kick();
            if (st.score >= q.target) finish('ok');
            else api.after(Math.max(0, busyUntil - performance.now()) + 60, checkStuck);      /* 掉完了：盤面還有能收走的嗎？ */
        }

        /* ── 重新安排盤面（說明見檔案開頭）── */
        function stuck() { return !!spec.hasMove && !spec.hasMove(GR, st.vals); }
        /* 盤面沒有能收走的一串就開始重新安排（回傳有沒有開始）；不用等掉落動畫的測試也能呼叫 */
        function checkStuck() {
            if (over || api.over || shuf || !stuck()) return false;
            startShuffle();
            return true;
        }
        function showPopup() {
            var el = h('div', { 'class': 'numgrid-popup' }, [h('div', { text: '沒有可消除的方塊，' }), h('div', { text: '重新安排盤面' })]);
            stage.appendChild(el);
            return el;
        }
        function hidePopup(sh, soon) {
            var el = sh && sh.el;
            if (!el || !el.parentNode) return;
            if (soon) { el.parentNode.removeChild(el); return; }
            el.classList.add('numgrid-popup--out');                      /* 先淡出，淡完再拿掉 */
            api.after(260, function () { if (el.parentNode) el.parentNode.removeChild(el); });
        }
        function startShuffle() {
            var id = ++shufId, i;
            var tiers = [];
            if (spec.goodBoard) tiers.push(function (vals) { return spec.goodBoard(GR, vals, level); });
            tiers.push(function (vals) { return spec.hasMove(GR, vals); });
            var res = reshuffle(GR, st.vals, st.bombs, tiers, api.rand, SHUFFLE_TRIES);
            if (res.tier < 0 && spec.rescue) spec.rescue(GR, res.vals, level, api.rand);     /* 每種排法都不行（例如數字太少變化）：最後手段，改幾個數字 */
            var delay = [], maxD = 0, fillD = 0;
            for (i = 0; i < GR.n; i++) {
                delay.push((GR.h - 1 - rowOf(i)) * SHUFFLE_CLEAR_ROW_MS + (i % GR.w) * 6);     /* 清空：下面的列先掉 */
                if (delay[i] > maxD) maxD = delay[i];
                var fd = (i % GR.w) * SHUFFLE_FILL_COL_MS + (GR.h - 1 - rowOf(i)) * SHUFFLE_FILL_ROW_MS;     /* 落下：左邊的欄先、下面的列先 */
                if (fd > fillD) fillD = fd;
            }
            var clearTotal = maxD + SHUFFLE_CLEAR_MS, fillTotal = fillD + FALL_MS;
            shuf = { id: id, phase: 'popup', pend: res, delay: delay, t0c: 0, el: showPopup() };
            busyUntil = Infinity; st.sel = []; pid = null; pending = null;
            if (SHUFFLE_PAUSE_TIME && cd && cd.cut) cd.cut(-(SHUFFLE_POPUP_MS + clearTotal + SHUFFLE_GAP_MS + fillTotal + SHUFFLE_SETTLE_MS));    /* 這段時間補回倒數（cut 的負數＝加時間） */
            Sfx.play('shuffle'); paint(); kick();
            api.after(SHUFFLE_POPUP_MS, function () {                       /* ① 彈窗先停一下 → ② 盤面清空 */
                if (!shuf || shuf.id !== id) return;
                shuf.phase = 'clear'; shuf.t0c = performance.now(); Sfx.play('whoosh');
                api.after(clearTotal, function () {
                    if (!shuf || shuf.id !== id) return;
                    shuf.phase = 'gap';                                     /* ③ 整個盤面是空的 */
                    api.after(SHUFFLE_GAP_MS, function () {
                        if (!shuf || shuf.id !== id) return;
                        applyShuffle();                                    /* ④ 原來的方格重新從上面落下 */
                        api.after(fillTotal + SHUFFLE_SETTLE_MS, function () {
                            if (!shuf || shuf.id !== id) return;
                            hidePopup(shuf, false); shuf = null; busyUntil = 0;     /* ⑤ 落定了：收掉彈窗，玩家可以拖了 */
                            Sfx.play('ok'); paint();
                            checkStuck();
                        });
                    });
                });
            });
        }
        /* 把新排好的盤面放上去，每一格從盤面上方落下（左邊的欄先、下面的列先） */
        function applyShuffle() {
            var t = performance.now(), i;
            st.vals = shuf.pend.vals.slice(); st.bombs = shuf.pend.bombs.slice();
            anim = {}; born = {};
            for (i = 0; i < GR.n; i++) anim[i] = { from: rowOf(i) - GR.h - 1, t0: t + (i % GR.w) * SHUFFLE_FILL_COL_MS + (GR.h - 1 - rowOf(i)) * SHUFFLE_FILL_ROW_MS, ms: FALL_MS };
            shuf.phase = 'refill';
            Sfx.play('whoosh'); paint(t); kick();
        }
        /* 重新安排到一半就結束（時間到）：直接換成新盤面、收掉彈窗，不留下半套動畫 */
        function abortShuffle() {
            if (!shuf) return;
            if (shuf.phase !== 'refill') { st.vals = shuf.pend.vals.slice(); st.bombs = shuf.pend.bombs.slice(); }
            anim = {}; hidePopup(shuf, true); shuf = null; shufId++;
        }

        /* 結束：kind ＝ 'ok'（達標）／'time'（時間到） */
        function finish(kind) {
            if (over || api.over) return;
            over = true; pid = null; pending = null;
            if (help) help.close();
            abortShuffle();
            if (kind === 'ok') {
                kit.flash(stage, true, api.my);         /* kit.flash(舞台, 對或錯, 計時器)：畫面閃一下綠光（答對）或紅光（答錯） */
                api.pass({ delay: 1400 });              /* api.pass({ delay })：宣告「過關」，delay 毫秒後進下一關（最後一關則進結算） */
                return;
            }
            /* 時間到：把盤面上目前最好的一串標出來（藍底，讓玩家知道本來還有什麼可以拿） */
            st.sel = []; shown = spec.best(st, 0); busyUntil = 0; paint(); kick();
            kit.flash(stage, false, api.my);
            api.fail({ delay: 3000, lines: spec.failLines(st, q, shown) });  /* api.fail({ delay, lines })：宣告「失敗」，delay 毫秒後進結算畫面，lines 是結算要多寫的說明行 */
        }
        /* 驗證用：api.solve 每次拿盤面上最好的一串，一直拿到達標；api.wrong 直接當作時間到 */
        api.solve = function () {
            for (var n = 0; n < 300 && !over && !api.over && st.score < q.target; n++) {
                var p = spec.best(st, 0);
                if (p.length < 2) break;
                st.sel = p.slice();
                if (!spec.commit(st, api.rand)) break;
                refresh(); paint();
                if (st.score >= q.target) finish('ok');
            }
        };
        api.wrong = function () { finish('time'); };
        /* 拍縮圖用：先把盤面上最好那串的前 n 格選起來（像手指正拖到一半） */
        api.preview = function (n) { st.sel = spec.best(st, 0).slice(0, n); paint(); };
        /* 驗證／拍縮圖用：直接指定挑選的格子（依序） */
        api.select = function (cells) { st.sel = cells.slice(); paint(); };
        /* 驗證用：目前的操作方式（true＝多次拖曳）、倒數還剩幾毫秒、盤面每格的寬高（舞台 px） */
        api.multi = function () { return multi; };
        api.timeLeft = function () { return cd ? cd.left() : 0; };
        api.cellSize = function () { return { w: cell, h: cellH }; };
        /* 驗證用：檢查盤面卡住了嗎（卡住就開始重新安排，回傳 true）；看目前演出到哪裡：{ fx 動畫數, shake 震動數, bombs 盤面上爆炸方格數, shuf 重新安排的階段（沒有是空字串）, busy 手指能不能拖 } */
        api.checkStuck = checkStuck;
        api.fxInfo = function () { return { fx: fx.length, shake: shake.length, bombs: st.bombs.filter(Boolean).length, shuf: shuf ? shuf.phase : '', busy: performance.now() < busyUntil }; };
    }

    NG.GRID_W = GRID_W; NG.GRID_H = GRID_H; NG.GRID_RAMP_LEVELS = GRID_RAMP_LEVELS; NG.CELL_MAX = CELL_MAX;
    NG.EVEN_COLOR = EVEN_COLOR; NG.HIT = HIT; NG.DIGIT_H = DIGIT_H; NG.DIAG = DIAG; NG.BLAST_COLOR = BLAST_COLOR;
    NG.BLAST_STEP_MS = BLAST_STEP_MS; NG.CHAIN_MS = CHAIN_MS; NG.WINDUP_MS = WINDUP_MS; NG.BORN_SCALE = BORN_SCALE;
    NG.SHUFFLE_PAUSE_TIME = SHUFFLE_PAUSE_TIME; NG.SHUFFLE_TRIES = SHUFFLE_TRIES;
    NG.gridOf = gridOf; NG.neighbors = neighbors; NG.adjacent = adjacent; NG.ramp = ramp; NG.dimsFor = dimsFor; NG.gridFor = gridFor;
    NG.collapse = collapse; NG.fillNew = fillNew; NG.growWalk = growWalk;
    NG.chainScore = chainScore; NG.blastScore = blastScore;
    NG.beginDrag = beginDrag; NG.dragStep = dragStep;
    NG.multiPress = multiPress; NG.restartDrag = restartDrag; NG.endCells = endCells; NG.blinkOn = blinkOn;
    NG.roundRect = roundRect; NG.endFrame = endFrame;
    NG.CELL_ASPECT = CELL_ASPECT; NG.BAR_H = BAR_H; NG.BAR_GAP = BAR_GAP; NG.TOP_PAD = TOP_PAD; NG.BOTTOM_PAD = BOTTOM_PAD;
    NG.END_BLINK_MS = END_BLINK_MS; NG.END_DIGIT = END_DIGIT; NG.END_ON = END_ON; NG.MODE_KEY = MODE_KEY;
    NG.emptyBombs = emptyBombs; NG.bombKindFor = bombKindFor; NG.blastCells = blastCells; NG.planRemoval = planRemoval; NG.moveBombs = moveBombs;
    NG.blastTimes = blastTimes; NG.reshuffle = reshuffle; NG.keyframe = keyframe;
    NG.bounce = bounce;
    NG.mount = mount;
})(window);
