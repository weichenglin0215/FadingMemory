/* ═══════════════════════════════════════════════════════════════════
   leaderboard.js — 秒反應「世界排行榜」核心（資料、網路、判斷；不含畫面）
   ───────────────────────────────────────────────────────────────────
   【這個檔案做什麼】
   · 每款遊戲結束時呼叫 Leaderboard.submit(遊戲id, 成績)：
       1. 拿「進場時就抓好的前 30 名」跟這次成績比，看有沒有機會進榜——
          明顯進不了榜就「完全不連網」、也不會問玩家任何事（省流量、省資料庫、新玩家沒有負擔）；
       2. 有機會進榜，但玩家還沒有帳號 → 請 js/identity_ui.js 跳出「建立暱稱與密碼」彈窗
          （V1.35.0 起：暱稱全站唯一、密碼是 4 位數字，帳號流程在 js/identity.js）；已登入就直接送；
       3. 呼叫資料庫函式 MF_submit_score（帶「裝置憑證」）或 MF_register（新玩家建帳號＋寫入第一筆成績），
          由資料庫「最後裁定」並回傳最新榜單；
       4. 真的進榜 → 請 UI 放「恭喜＋煙火＋歡呼音樂」。
   · V1.35.0 起這個檔案也保管「我是誰」的本機資料（player_id、裝置憑證、暱稱快取：getPid／getToken／getNick／setSession／clearIdentity）；
     建立帳號、登入、改暱稱、同步個人最佳等流程在 js/identity.js，畫面在 js/identity_ui.js。
   · 進場時 Leaderboard.prefetch(遊戲) 先把該款遊戲的前 30 名抓回來存著，
     玩家看完玩法說明、按下一步時，榜單通常已經在手上，不用等網路。
   · 沒網路、連線逾時都不會影響遊戲：成績先存在這支手機，下次開頁面時補送。
   · V1.25.0 起主選單（index.html）也載入這個檔案：Leaderboard.overtaken() 查「這位玩家在哪些遊戲被別人超越」，
     給「阿嬤都比你厲害」彈窗用（js/menu.js）；五星評價（js/rating.js）也借用這裡的 rpc 與玩家代號。

   【為什麼不用 supabase-js（官方 SDK）】
   LoveIsABitMessy 是用 SDK（createClient）。這裡改成直接用 fetch 呼叫同一個 Supabase
   專案的 REST 介面（SDK 底層做的也是這件事），原因有三：
     1. 少載一個約 40KB（壓縮後）的外部 JS，頁面開得快，也少一個 CDN 當掉的風險；
     2. SDK 會讀寫瀏覽器 localStorage 裡的「登入狀態」（sb-…-auth-token）。
        如果 LoveIsABitMessy 與本遊戲放在同一個網域（例如都在 xxx.github.io 底下），
        兩邊會共用同一份 localStorage，SDK 可能會把管理者的登入狀態讀走或洗掉；
        直接用 fetch 只帶 anon key，完全不碰登入狀態，兩個專案互不影響；
     3. 這裡只需要呼叫兩個函式，用 fetch 只要約 20 行。

   【資料流（網路效能設計）】
     進場：1 次讀取（約 2KB）→ 存在記憶體與 localStorage（60 秒內再進同一款遊戲不重抓）
     結束：先在本機判斷能不能進榜 → 不能就 0 次連線；可以才 1 次寫入，
           寫入的回應裡「直接附上最新榜單」，所以寫完不用再多讀一次。
     重送同一筆成績是安全的（資料庫只在「嚴格更好」時才會更新），所以失敗時放心重試。

   【每款遊戲怎麼接上來】（以零秒出手為例，見 js/reaction_speed.js）
     1. 在 Reaction.register({...}) 加一個 score 設定：
          score: { better: 'min', decimals: 4, format: '{v} 秒', label: '與 0 秒的差', min: 0, max: 60 }
        better：'min'＝越小越好、'max'＝越大越好；decimals：成績小數位數（整數型填 0）；
        format：成績怎麼顯示，{v} 會換成數字；label：榜單成績欄的小標；
        min／max：合理範圍（要跟資料庫 MF_games 那一列一致，見 supabase/MF_leaderboard.sql）。
     2. 小數型成績：結算時產生一次「最終成績」，之後顯示、存最佳紀錄、送排行榜全部用同一個數字。
        · 誤差型（越小越好、完全命中是 0）→ Leaderboard.fakeTail(數字)：第 3、4 位一律亂數；
        · 其他小數型（用時、撐了幾秒、分數、視力…）→ Leaderboard.fake4(數字)：只換掉是 0 的那一位。
        規則寫在 note/FadingMemory小遊戲企劃書規範.md 的 B4；test/reaction/t_scoretail.js 會檢查。
     3. 結算時送成績：用共用的 kit.result 顯示結算卡片的遊戲，在 kit.result 的設定裡多給一行
        score: 最終成績，卡片出現之後就會自動送（時機正確、不會漏）；自己畫結算卡片的遊戲
        （神準落下、不可能任務等）在卡片加進畫面「之後」呼叫 Leaderboard.submit(ID, 最終成績)。
        ★ 只送「真的算成績」的結果：越小越好的遊戲，失敗時算出來的數字可能很小（例如不可能任務摔到警戒線＝0 公分），
          一定要先判斷成功再送，不能只靠 min～max 範圍擋（範圍只擋「明顯不可能」的數字）。
     4. 資料庫 MF_games 要有這款遊戲那一列（better／min／max 要一致）：
        執行 node test/leaderboard/gen_games_sql.cjs --write，會從全部遊戲檔案重新產生
        supabase/MF_leaderboard.sql 裡的登記列；再到 Supabase 的 SQL Editor 重新執行整份 SQL（可重複執行）。
        （test/reaction/t_leaderboard.js 會檢查兩邊是否一致，忘了做測試會失敗。）
   ═══════════════════════════════════════════════════════════════════ */

(function (global) {
    'use strict';

    /* ═══ 設定（要改就改這裡） ═══
       URL／KEY：Supabase 專案網址與 anon（公開）金鑰，跟 LoveIsABitMessy 是同一個專案
       （見 LoveIsABitMessy/web/js/supabaseClient.js）。anon key 本來就設計成可以公開放在
       網頁裡，真正的保護是資料庫端的 RLS 與函式（見 supabase/MF_leaderboard.sql）。
       ★ 絕對不要把 service_role 金鑰放進任何網頁程式碼。 */
    var CFG = {
        URL: 'https://tpdznlutkzeficitudac.supabase.co',
        KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRwZHpubHV0a3plZmljaXR1ZGFjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYyMzI2NTMsImV4cCI6MjA5MTgwODY1M30.Cid4HYePpAHA0oYffdm_5ZlthWt_nyAPpFjFcy4hsik',
        NICK_MAX: 8,                 /* 暱稱最多幾個字（資料庫函式裡的 c_nick_len 也是 8，兩邊要一致） */
        LIMIT_DEFAULT: 30,           /* 榜單預設保留幾名（實際以資料庫回傳的 limit 為準） */
        CACHE_TTL_MS: 60 * 1000,     /* 榜單快取多久之內不重抓：越短越即時、越長越省流量 */
        READ_TIMEOUT_MS: 8000,       /* 讀榜單最多等幾毫秒（逾時就當作連不上） */
        WRITE_TIMEOUT_MS: 10000,     /* 寫成績最多等幾毫秒 */
        OFFLINE_COOLDOWN_MS: 60000,  /* 連線失敗後，這段時間內不再嘗試連線（成績先存著，之後補送） */
        OVERTAKE_TTL_MS: 60 * 1000,  /* 「阿嬤都比你厲害」：被超越的清單多久之內不重抓（主選單每打開一次「秒反應」最多 1 次小查詢） */
        MYRANKS_TTL_MS: 30 * 1000,   /* 「成績」彈窗：各遊戲名次多久之內不重抓 */
        MSG_TTL_MS: 5 * 60 * 1000,   /* 「我的訊息」：沒指定時間的呼叫（myMessages()）用這個：開發者的回覆多久之內不重抓；打開「我的訊息」彈窗一定會重抓 */
        MSG_LOAD_TTL_MS: 10 * 1000   /* 打開主選單時檢查新訊息用的快取時間（messages.js 的 checkOnLoad）：要短，玩家才看得到「剛剛才回覆」的新訊息；
                                        太短則是來回切換頁面時每次都連網，所以抓過 10 秒內的就直接用（每次打開主選單最多 1～2 個小查詢，沒給過意見的訪客完全不連網） */
    };

    /* localStorage 的 key（全部用 fm.lb. 開頭，不會跟 fm.reaction.best.* 或 LoveIsABitMessy 的資料混在一起） */
    var KEY_PID = 'fm.lb.pid';           /* 玩家編號 player_id：已登入＝帳號的編號（資料庫發的，永遠不變）；V1.34 以前的舊玩家未認領＝他原本的舊代號 */
    var KEY_NICK = 'fm.lb.nick';         /* 暱稱（本機快取，顯示用；以資料庫為準） */
    var KEY_TOKEN = 'fm.lb.token';       /* 裝置憑證：登入成功時資料庫發的，證明「這支瀏覽器是這個 player_id」；只存在這支瀏覽器，絕對不顯示、不傳給別人 */
    var KEY_ANON = 'fm.lb.anon';         /* 還沒有帳號時，給「意見、評價」用的匿名代號（成績不能匿名，一定要帳號） */
    var KEY_RELOGIN = 'fm.lb.relogin';   /* 有帳號、但這支瀏覽器的憑證失效了（例如在別台改了密碼）：下次需要時請玩家重新登入 */
    var KEY_PENDING = 'fm.lb.pending';   /* 還沒送出的成績：{ 遊戲id: {score, at} } */
    var KEY_BOARD = 'fm.lb.board.';      /* 榜單快取：fm.lb.board.<遊戲id> */
    var KEY_FBPEND = 'fm.lb.fbpending';  /* 還沒送出的玩家意見：[ {game, text, at} ]（最多留 5 筆） */
    var KEY_OVERTAKE = 'fm.lb.overtaken'; /* 「阿嬤都比你厲害」的快取：{ at, pid, list: [ {game_id, rank, at}, … ] } */
    var KEY_MSGS = 'fm.lb.messages';     /* 「我的訊息」的快取：{ at, key（查了哪些代號）, unseen, items: [ {pid, feedback_id, game_title, message, created_at, reply}, … ] } */
    var KEY_MSGDEL = 'fm.lb.msgdismiss'; /* 勾了「下次不顯示」、但還沒成功通知資料庫的訊息：{ 代號: [訊息編號, …] }（連上網之後補送） */
    var KEY_MYRANKS = 'fm.lb.myranks';   /* 主選單「成績」彈窗的快取：{ at, pid, list: [ {game_id, rank, score}, … ] } */
    var FB_MAX = 600;                    /* 玩家意見最多幾個字（輸入框 js/dialog.js 的 FB_MAX、資料庫 MF_feedback 的檢查與 MF_submit_feedback 的 c_max_len 也都是 600，要改就一起改） */

    var Leaderboard = {};

    /* ═══════════════════════════════════════════════════════════════
       一、純函式（不碰網路、不碰畫面，Node 測試直接呼叫：見 test/reaction/t_leaderboard.js）
       ═══════════════════════════════════════════════════════════════ */

    /* 偽造到小數點後 4 位：回傳「小數 4 位、而且第 3、4 位都不是 0」的數字。
       用意（使用者的要求）：讓玩家覺得分數非常精確，產生更強烈的挑戰感——
       「1.2300」看起來像四捨五入過，「1.2347」看起來像真的量到 0.1 毫秒。
       做法：
         1. 先把數字換成「以 0.0001 為單位的整數」n（不直接用小數運算，避免 0.1+0.2 這種浮點誤差）；
         2. 取出 n 的個位（＝小數第 4 位）與十位（＝小數第 3 位）；
         3. 哪一位是 0，就換成 1～9 的隨機數字（只動那一位，其他位數照原樣）。
       注意：
         · 這是「顯示用的假精度」：換上去的數字只是亂數，最多讓成績差 0.0099（第 3 位補 9、第 4 位補 9）。
         · 真正的 0（完全精準、毫無誤差）不偽造，維持 0，不然「完美」會變成 0.0xyz。
         · 只在「結算那一刻」呼叫一次，之後畫面、最佳紀錄、排行榜都用回傳的同一個數字；
           不要每次顯示都重新呼叫，不然同一個成績會看到不同的尾數。
       rand：可以傳入自己的亂數函式（測試用），預設 Math.random。 */
    function fake4(v, rand) {
        rand = rand || Math.random;
        var sign = v < 0 ? -1 : 1;
        var n = Math.round(Math.abs(v) * 10000);        /* Math.round：四捨五入成整數 */
        if (!isFinite(n)) return v;
        if (n === 0) return 0;
        var d4 = n % 10;                       /* 小數第 4 位 */
        var d3 = Math.floor(n / 10) % 10;      /* 小數第 3 位 */
        if (d4 === 0) n += 1 + Math.floor(rand() * 9);  /* Math.floor：無條件捨去成整數 */
        if (d3 === 0) n += 10 * (1 + Math.floor(rand() * 9));
        return sign * n / 10000;
    }

    /* 「尾數亂數」成績（V1.59.1）：整數與小數前兩位＝真的數字（第 3 位起無條件捨去），
       **小數第 3、4 位一律換成亂數**（各 1～9，兩位都不會是 0）。
       給「誤差型」成績用——越小越好、完全命中是 0 的遊戲（差幾度、差幾 %、差幾公分、跟 0 秒差多少…）。
       用意（玩家意見）：如果完全命中就是 0.0000，第一名之後沒有人能超越，其他玩家就沒有追的動力。
       改用這個函式後，完全命中也只會得到 0.0011～0.0099 之間的數字，永遠還有進步的空間。
       跟 fake4 的差別：fake4 只換掉「是 0 的那一位」、真正的 0 維持 0；fakeTail 兩位一律換掉、0 也換。
       注意：
         · 前兩位小數比較小的人，成績一定比較小；前兩位一樣時，名次由亂數決定。
         · 只在「結算那一刻」呼叫一次，之後畫面文字、評語、最佳紀錄、排行榜都用回傳的同一個數字。
         · 結算說明裡如果有「可以反推出成績」的數字（例如「線以下 50.0000%」、「偏右幾公釐」），
           要用這個成績推回去顯示，不能顯示真實值（會出現「差 0.0047% 卻剛好 50.0000%」的矛盾）。
       rand：可以傳入自己的亂數函式（測試用），預設 Math.random。 */
    function fakeTail(v, rand) {
        rand = rand || Math.random;
        if (!isFinite(v)) return v;
        var sign = v < 0 ? -1 : 1;
        var head = Math.floor(Math.abs(v) * 100 + 1e-7);    /* 前兩位小數（+1e-7 是避免 1.23 × 100 算成 122.999…） */
        var tail = (1 + Math.floor(rand() * 9)) * 10 + (1 + Math.floor(rand() * 9));   /* 第 3 位、第 4 位 */
        return sign * (head * 100 + tail) / 10000;
    }

    /* 把數字轉成固定小數位數的字串（decimals 是 0 就是整數字串）；group 為 true 時整數部分加千分位逗號（例如 117,681） */
    function fmtNum(v, decimals, group) {
        var s = Number(v).toFixed(decimals || 0);
        if (group) s = s.replace(/^(-?\d+)/, function (m) { return m.replace(/\B(?=(\d{3})+(?!\d))/g, ','); });
        return s;
    }

    /* 依遊戲的 score 設定，把成績轉成要顯示的文字（例如 '{v} 秒' → '0.1237 秒'、'第 {v} 關' → '第 21 關'） */
    function fmt(spec, v) {
        return String((spec && spec.format) || '{v}').replace('{v}', fmtNum(v, spec && spec.decimals, spec && spec.group));
    }

    /* 把「創下紀錄的時間」（資料庫給的 ISO 時間字串，例如 '2026-01-02T08:30:00+00:00'）轉成 'yyYY-MM-DD'（例如 '2026-01-02'），顯示在世界排行榜暱稱後面。
       用這支手機的時區算「哪一天」；時間字串壞掉、或資料庫還沒更新（沒有這個欄位）就回傳空字串，畫面就不顯示日期。 */
    function fmtDate(at) {
        if (at == null || at === '') return '';
        var d = new Date(at);
        if (isNaN(d.getTime())) return '';
        function two(n) { return (n < 10 ? '0' : '') + n; }
        return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate());
    }

    /* a 是不是「嚴格」比 b 好（better：'min'＝越小越好、'max'＝越大越好） */
    function isBetter(a, b, better) {
        return better === 'min' ? a < b : a > b;
    }

    /* 暱稱清理：去掉控制字元、零寬字元、文字方向控制字元，連續空白變一個空格，
       去頭尾空白，最多 CFG.NICK_MAX 個「字」。
       用 Array.from 切字（不是 slice）：emoji 或少見的漢字在 JavaScript 字串裡佔兩個單位，
       直接 slice 可能把一個字切成兩半變亂碼。 */
    function cleanNick(raw) {
        var s = String(raw == null ? '' : raw)
            .replace(/[\u{0}-\u{1f}\u{7f}-\u{9f}\u{200b}-\u{200f}\u{2028}-\u{202e}\u{2060}-\u{2064}\u{feff}]+/gu, ' ')
            .replace(/\s+/g, ' ')
            .trim();
        return Array.from(s).slice(0, CFG.NICK_MAX).join('').trim();
    }

    /* 玩家意見清理：去掉控制字元（保留換行）、零寬字元、文字方向控制字元，連續空白縮成一個，
       連續三個以上的換行縮成兩個，去頭尾空白，最多 FB_MAX 個「字」（用 Array.from 切，不會把 emoji 切成兩半）。 */
    function cleanFeedback(raw) {
        var s = String(raw == null ? '' : raw)
            .replace(/\r\n?/g, '\n')
            .replace(/[\u{0}-\u{8}\u{b}\u{c}\u{e}-\u{1f}\u{7f}-\u{9f}\u{200b}-\u{200f}\u{2028}-\u{202e}\u{2060}-\u{2064}\u{feff}]+/gu, ' ')
            .replace(/[ \t]+/g, ' ')
            .replace(/ ?\n ?/g, '\n')
            .replace(/\n{3,}/g, '\n\n')
            .trim();
        return Array.from(s).slice(0, FB_MAX).join('').trim();
    }

    /* 這次成績有沒有機會進榜？（只是「在本機先篩一下」，最後以資料庫為準）
       board：之前抓到的榜單（可能是 null＝不知道）；score：這次成績；better：'min' 或 'max'。
       · 不知道榜單 → true（交給資料庫判斷）。
       · 榜上已經有「我」的紀錄 → 必須比我自己的紀錄「嚴格更好」才有意義（沒更好就不用送）。
       · 榜上不到 limit 名 → 一定進得去。
       · 榜滿了 → 要「嚴格」勝過最後一名（同分的話先達成的人排前面，後到的擠不掉）。
       榜單的最後一名只會越來越強（成績只會被更好的取代），所以就算手上的榜單有點舊，
       這個判斷也只會「多送」、不會「錯擋」。 */
    function qualifies(board, score, better) {
        if (!board || !board.top) return true;
        var rows = board.top;
        var limit = board.limit || CFG.LIMIT_DEFAULT;
        for (var i = 0; i < rows.length; i++) {
            if (rows[i].mine) return isBetter(score, rows[i].score, better);
        }
        if (rows.length < limit) return true;
        return isBetter(score, rows[rows.length - 1].score, better);
    }

    /* 產生隨機玩家代號（UUID v4）。優先用瀏覽器內建的 crypto.randomUUID，
       舊瀏覽器退回 getRandomValues，再不行才用 Math.random。 */
    function newUuid() {
        try { if (global.crypto && global.crypto.randomUUID) return global.crypto.randomUUID(); } catch (e) { }
        var b = new Array(16), i;
        try {
            var u = new Uint8Array(16);
            global.crypto.getRandomValues(u);
            for (i = 0; i < 16; i++) b[i] = u[i];
        } catch (e) {
            for (i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
        }
        b[6] = (b[6] & 0x0f) | 0x40;      /* 版本 4 */
        b[8] = (b[8] & 0x3f) | 0x80;      /* 變體 */
        var hex = b.map(function (x) { return (x + 256).toString(16).slice(1); }).join('');  /* map：把陣列的每個元素轉換成別的東西，回傳新陣列 */
        return hex.slice(0, 8) + '-' + hex.slice(8, 12) + '-' + hex.slice(12, 16) + '-' + hex.slice(16, 20) + '-' + hex.slice(20);
    }

    /* ═══════════════════════════════════════════════════════════════
       二、狀態與小工具
       ═══════════════════════════════════════════════════════════════ */

    /* state：這一頁（reaction.html）執行期間的暫存資料
       boards：各款遊戲目前手上的榜單 { id: board }；inflight：正在抓的請求（避免同一款重複抓）；
       netDownUntil：連線失敗後，這個時間之前不再嘗試；gate：正在跳「建立帳號／登入」彈窗的 Promise（同一時間只跳一個）。
       （V1.35.0 起沒有「先不要就不再追問」：新玩家每次進前 30 名都會再問一次。） */
    var state = { boards: {}, inflight: {}, netDownUntil: 0, gate: null, overtakeP: null, myRanksP: null, msgP: null };

    function log() {
        if (global.console && console.log) console.log.apply(console, ['[排行榜]'].concat([].slice.call(arguments)));
    }

    function store() { return global.UI.store; }

    /* 找出遊戲物件：可以傳 id 字串，也可以傳 Reaction.register 登記的遊戲物件 */
    function resolveGame(ref) {
        if (ref && typeof ref === 'object') return ref;
        var list = (global.Reaction && Reaction.list && Reaction.list()) || [];
        for (var i = 0; i < list.length; i++) if (list[i].id === ref) return list[i];
        return null;
    }

    /* 這款遊戲有沒有接排行榜（有 score 設定才有） */
    function supports(ref) {
        var g = resolveGame(ref);
        return !!(g && g.score && g.score.better);
    }

    /* 刪掉一個 localStorage 項目（UI.store 沒有 remove 時，寫入 null 也等於「沒有」） */
    function del(key) {
        var s = store();
        if (s.remove) s.remove(key); else s.set(key, null);
    }

    function getNick() {
        var n = store().get(KEY_NICK, '');
        return typeof n === 'string' ? cleanNick(n) : '';
    }

    /* 帳號／舊代號的 player_id（只讀，沒有就回傳 ''）。
       已登入＝帳號的編號；V1.34 以前的舊玩家還沒認領＝他原本的舊代號。 */
    function peekPid() {
        var pid = store().get(KEY_PID, null);
        return (pid && typeof pid === 'string') ? pid : '';
    }

    /* 裝置憑證（沒有回傳 ''）：寫成績、改暱稱、改密碼、同步個人最佳都要它 */
    function getToken() {
        var t = store().get(KEY_TOKEN, '');
        return (typeof t === 'string' && t) ? t : '';
    }

    /* 已登入：有 player_id 也有憑證（憑證有沒有被資料庫撤銷，要等下一次呼叫資料庫才知道） */
    function isLoggedIn() {
        return !!(peekPid() && getToken());
    }

    /* 有帳號、但這支瀏覽器的憑證失效了（資料庫回 bad_token 之後設的旗標） */
    function needRelogin() {
        return !getToken() && !!store().get(KEY_RELOGIN, false);
    }

    /* 這支瀏覽器現在是哪一種身分：
         'in'      已登入；
         'relogin' 有帳號、憑證失效，要重新登入；
         'legacy'  V1.34 以前的舊玩家（有暱稱、還沒設密碼）：進網頁就會被請去「建立暱稱與密碼」；
         'guest'   訪客（還沒有帳號；進前 30 名時才會請他建立）。 */
    function identityState() {
        if (isLoggedIn()) return 'in';
        if (needRelogin()) return 'relogin';
        if (peekPid() && getNick()) return 'legacy';
        return 'guest';
    }

    /* 匿名代號：還沒有帳號時，意見與評價用（成績不能匿名）。第一次用到才產生，之後固定存在 localStorage。
       V1.34 以前「有 player_id 但沒有暱稱」的瀏覽器，原本的代號直接沿用成匿名代號（過去的評價、意見還連得上）。 */
    function anonId() {
        var a = store().get(KEY_ANON, null);
        if (a && typeof a === 'string') return a;
        var old = peekPid();
        if (old && !getNick() && !getToken()) {
            a = old;
            del(KEY_PID);
        } else {
            a = newUuid();
        }
        store().set(KEY_ANON, a);
        return a;
    }

    /* 這一刻呼叫資料庫時要帶的 player_id：
         已登入 → 帳號的編號；V1.34 以前的舊玩家（還沒認領）→ 他原本的舊代號（資料庫認得，匿名意見／評價照常可以送）；
         其他（訪客、憑證失效）→ 匿名代號（不能拿帳號的編號當匿名用，資料庫會拒絕冒用）。 */
    function getPid() {
        var st = identityState();
        if (st === 'in' || st === 'legacy') return peekPid();
        return anonId();
    }

    /* 登入／建立帳號／認領成功之後，把「我是誰」存起來：player_id、裝置憑證、暱稱 */
    function setSession(d) {
        if (!d || !d.player_id || !d.token) return false;
        store().set(KEY_PID, d.player_id);
        store().set(KEY_TOKEN, d.token);
        if (d.nick) store().set(KEY_NICK, cleanNick(d.nick));
        del(KEY_RELOGIN);
        return true;
    }

    /* 資料庫說憑證無效（bad_token）：清掉憑證、記下「需要重新登入」，player_id 與暱稱留著（登入彈窗要帶入暱稱） */
    function markRelogin() {
        del(KEY_TOKEN);
        store().set(KEY_RELOGIN, true);
    }

    /* 只更新暱稱的本機快取（改暱稱成功、確認憑證時別台改了暱稱） */
    function cacheNick(raw) {
        var n = cleanNick(raw);
        if (n) store().set(KEY_NICK, n);
        return n;
    }

    /* 資料庫沒有這個舊代號的紀錄（早就掉出所有前 30 名）：只把舊代號與舊暱稱丟掉、當新玩家；
       待送的成績與意見留著（帳號建好之後會補送）。 */
    function dropLegacy() {
        del(KEY_PID);
        del(KEY_NICK);
    }

    /* 登出：清掉這支瀏覽器上所有跟「我是誰」有關的資料（player_id、憑證、暱稱、待送的成績與意見、榜單與被超越快取），
       回到「訪客」。個人最佳的清除在 js/identity.js（它知道有哪些 key）。 */
    function clearIdentity() {
        [KEY_PID, KEY_TOKEN, KEY_NICK, KEY_RELOGIN, KEY_PENDING, KEY_FBPEND, KEY_OVERTAKE, KEY_MSGS, KEY_MSGDEL].forEach(del);
        Object.keys(state.boards).forEach(function (k) { delete state.boards[k]; });  /* forEach：對陣列的每個元素各做一次 */
        ((global.Reaction && global.Reaction.list && global.Reaction.list()) || []).forEach(function (g) { del(KEY_BOARD + g.id); });
        try {
            Object.keys(global.localStorage).forEach(function (k) { if (k.indexOf(KEY_BOARD) === 0) global.localStorage.removeItem(k); });  /* indexOf：找元素在陣列（或字串）裡的位置，找不到回傳 −1（所以 < 0 代表「不在裡面」） */
        } catch (e) { }
    }

    /* 這支瀏覽器「可能有成績在榜上」嗎：要已登入。
       主選單用它決定要不要查「阿嬤都比你厲害」：訪客與舊玩家（還沒認領）完全不連網。 */
    function hasPlayer() {
        return isLoggedIn();
    }

    /* ═══════════════════════════════════════════════════════════════
       三、網路：呼叫 Supabase 的 RPC（資料庫函式）
       ═══════════════════════════════════════════════════════════════ */

    /* 呼叫資料庫函式。永遠不會丟例外，結果一律是下面兩種之一：
         { ok: true,  data: 函式回傳的 JSON }
         { ok: false, error: 'timeout' | 'network' | 'http_4xx/5xx' | ... }
       · AbortController：逾時就中止請求，不讓玩家一直等。
       · 沒有用 fetch 的 keepalive 選項：它搭配跨網域的預檢請求（CORS preflight）在部分瀏覽器不支援。
         「玩家剛送出就離開頁面」的情況改由 submit() 的「先寫入待送佇列、收到答覆才刪」處理。 */
    /* 測試模式時不准送出的寫入函式（各功能自己已經擋掉，這裡是最後一道保險） */
    var DEV_BLOCKED = { MF_submit_score: 1, MF_register: 1, MF_log_plays: 1, MF_submit_rating: 1 };
    function devOn() { return !!(global.DevMode && global.DevMode.on()); }
    function rpc(name, args, timeoutMs) {
        if (devOn()) {
            if (DEV_BLOCKED[name]) return Promise.resolve({ ok: false, error: 'devmode', ms: 0 });
            if (name === 'MF_sync_bests') args = { p_player_id: args.p_player_id, p_token: args.p_token, p_items: [] };   /* 只下載、不上傳 */
        }
        if (!global.fetch) return Promise.resolve({ ok: false, error: 'nofetch' });
        var ctl = global.AbortController ? new global.AbortController() : null;
        var timer = ctl ? global.setTimeout(function () { ctl.abort(); }, timeoutMs) : null;
        var t0 = Date.now();                            /* Date.now()：現在的時間（毫秒），拿來算「經過了多久」 */
        return global.fetch(CFG.URL + '/rest/v1/rpc/' + name, {
            method: 'POST',
            headers: { 'apikey': CFG.KEY, 'Authorization': 'Bearer ' + CFG.KEY, 'Content-Type': 'application/json' },
            body: JSON.stringify(args),                 /* JSON.stringify／parse：物件和文字互轉（存進 localStorage 或傳給伺服器時用） */
            signal: ctl ? ctl.signal : undefined
        }).then(function (res) {
            return res.json().then(function (data) {
                return res.ok ? { ok: true, data: data } : { ok: false, error: 'http_' + res.status, detail: data };
            }, function () { return { ok: false, error: 'badjson' }; });
        }).catch(function (e) {                         /* catch：Promise（承諾）失敗時才執行的函式，這裡用來吞掉錯誤，避免整個程式中斷 */
            return { ok: false, error: (e && e.name === 'AbortError') ? 'timeout' : 'network' };
        }).then(function (r) {
            if (timer) global.clearTimeout(timer);
            r.ms = Date.now() - t0;
            return r;
        });
    }

    /* ═══════════════════════════════════════════════════════════════
       四、榜單：讀取與快取
       ═══════════════════════════════════════════════════════════════ */

    /* 把資料庫回傳的榜單存起來（記憶體＋localStorage），之後都從這裡拿 */
    function putBoard(id, data) {
        var b = { id: id, better: data.better, limit: data.limit || CFG.LIMIT_DEFAULT, top: data.top || [], at: Date.now(), stale: false };
        state.boards[id] = b;
        store().set(KEY_BOARD + id, { at: b.at, data: { better: b.better, limit: b.limit, top: b.top } });
        return b;
    }

    /* 讀 localStorage 裡的榜單快取（沒有或壞掉回傳 null） */
    function diskBoard(id) {
        var d = store().get(KEY_BOARD + id, null);
        if (!d || !d.data || !d.data.top) return null;
        return { id: id, better: d.data.better, limit: d.data.limit || CFG.LIMIT_DEFAULT, top: d.data.top, at: d.at || 0, stale: false };
    }

    /* 手上目前的榜單（同步，不連網；可能是 null） */
    function cachedBoard(id) {
        return state.boards[id] || diskBoard(id);
    }

    /* 讀取某款遊戲的榜單，回傳 Promise（一定 resolve，不會 reject）：
         · 快取還新鮮（CACHE_TTL_MS 之內）→ 直接用，不連網；
         · 否則連網抓；同一款遊戲同時有多個人要，只會真的連一次；
         · 連不上 → 有舊快取就用舊的（board.stale = true），完全沒有就回傳 null。
       opts.force：不管快取，強制重抓。 */
    function load(ref, opts) {
        opts = opts || {};
        var g = resolveGame(ref);
        if (!g || !supports(g)) return Promise.resolve(null);
        var id = g.id, now = Date.now();
        if (!opts.force) {
            var fresh = state.boards[id] || diskBoard(id);
            if (fresh && now - fresh.at < CFG.CACHE_TTL_MS) {
                state.boards[id] = fresh;
                return Promise.resolve(fresh);
            }
        }
        if (state.inflight[id]) return state.inflight[id];
        if (now < state.netDownUntil) return Promise.resolve(cachedBoardStale(id));
        var p = rpc('MF_get_top', { p_game_id: id, p_player_id: getPid() }, CFG.READ_TIMEOUT_MS).then(function (r) {
            delete state.inflight[id];
            if (r.ok && r.data && r.data.top) {
                var b = putBoard(id, r.data);
                log('讀到榜單', id, '共', b.top.length, '名', '（' + r.ms + ' ms）');
                return b;
            }
            if (r.ok) {
                log('資料庫沒有登記這款遊戲：', id, '→ 請確認 MF_games 裡有這一列');
                return null;
            }
            if (r.error !== 'http_404') state.netDownUntil = Date.now() + CFG.OFFLINE_COOLDOWN_MS;
            log('讀不到榜單', id, r.error, '→ 改用舊快取' + (cachedBoardStale(id) ? '' : '（沒有，榜單暫時空白）'));
            return cachedBoardStale(id);
        });
        state.inflight[id] = p;
        return p;
    }

    /* 連不上網路時用的「舊榜單」：標記 stale，畫面可以提示「這是舊資料」 */
    function cachedBoardStale(id) {
        var b = state.boards[id] || diskBoard(id);
        if (!b) return null;
        b.stale = true;
        return b;
    }

    /* 進場時呼叫：先把榜單抓回來放著（不等結果，也不顯示任何東西） */
    function prefetch(ref) {
        return load(ref);
    }

    /* ═══════════════════════════════════════════════════════════════
       五、送出成績
       ═══════════════════════════════════════════════════════════════ */

    /* 還沒送出去的成績（連不上網路時）：每款遊戲只留最好的一筆 */
    function savePending(id, score, better) {
        if (devOn()) return;
        var p = store().get(KEY_PENDING, {}) || {};
        var cur = p[id];
        if (!cur || isBetter(score, cur.score, better)) p[id] = { score: score, at: Date.now() };
        store().set(KEY_PENDING, p);
    }

    /* 補送之前沒送出去的成績（要已登入才送）。資料庫有給出明確答覆（不管收不收）就刪掉那一筆；連線失敗就留著，下次再說。
       憑證失效（bad_token）→ 標記「需要重新登入」、成績留著，等玩家重新登入之後再補送。 */
    function flushPending() {
        if (devOn()) return Promise.resolve();          /* 之前正常模式留下的待送成績先放著，回到正常模式再送 */
        var p = store().get(KEY_PENDING, {}) || {};
        var ids = Object.keys(p);
        if (!ids.length || !isLoggedIn()) return Promise.resolve();
        var i = 0;
        function next() {
            if (i >= ids.length) { store().set(KEY_PENDING, p); return Promise.resolve(); }
            var id = ids[i++], it = p[id];
            return rpc('MF_submit_score', { p_game_id: id, p_player_id: peekPid(), p_token: getToken(), p_score: it.score }, CFG.WRITE_TIMEOUT_MS)
                .then(function (r) {
                    if (r.ok && r.data && r.data.error === 'bad_token') {
                        markRelogin();
                        store().set(KEY_PENDING, p);
                        log('補送時發現憑證失效，成績先留著，等重新登入');
                        return null;
                    }
                    if (!r.ok && r.error !== 'http_400' && r.error !== 'http_404') {
                        store().set(KEY_PENDING, p);
                        log('補送失敗（', r.error, '），下次再試');
                        return null;                         /* 連不上就先停，不要連續失敗好幾次 */
                    }
                    log('補送成績', id, it.score, r.ok && r.data ? (r.data.saved ? '→ 已進榜' : '→ 沒有進榜') : '→ 被資料庫拒絕');
                    if (r.ok && r.data && r.data.top) putBoard(id, r.data);
                    if (r.ok && r.data && r.data.saved) forgetOvertaken();
                    delete p[id];
                    return next();
                });
        }
        return next();
    }

    /* 現在畫面上有沒有結算卡片（reaction.js 提供）。沒有＝玩家已經開始下一局，不要再彈大視窗打斷他 */
    function resultShowing() {
        return global.Reaction && global.Reaction.resultShowing ? global.Reaction.resultShowing() : true;
    }

    /* 用來判斷「有沒有機會進榜」的榜單：
         · 已登入 → 手上有的榜單（可能是 null＝不知道，交給資料庫判斷）；
         · 還沒登入（訪客、舊玩家、憑證失效）→ 一定要「知道榜單」才跳建立帳號的彈窗（免得白白問玩家），
           手上沒有就先連網抓一次；還是抓不到（沒網路）→ 回傳 null。 */
    function boardForJudge(g) {
        var b = cachedBoard(g.id);
        if (isLoggedIn() || b) return Promise.resolve(b);
        return load(g);
    }

    /* 資料庫有給明確答覆（d）之後的共同收尾（用憑證送的、新玩家建帳號時一起送的，都走這裡）：
       清掉待送佇列裡「不比這筆好」的紀錄、更新榜單、真的進榜就慶祝。回傳 { status }。 */
    function afterServer(g, spec, id, score, d, ms) {
        /* 被拒絕的成績重送也一樣會被拒絕，留著只會每次開頁面白白重試 */
        var pend = (store().get(KEY_PENDING, {}) || {});
        if (pend[id] && !isBetter(pend[id].score, score, spec.better)) { delete pend[id]; store().set(KEY_PENDING, pend); }
        if (!d || d.ok === false) {
            log('資料庫拒絕這筆成績：', d && d.error, '→ 請確認 MF_games 的設定（範圍、遊戲代號）');
            return { status: 'rejected', error: d && d.error };
        }
        putBoard(id, d);
        log('資料庫回覆：', d.saved ? '已進榜，名次 ' + d.rank : '沒有進榜', '（' + (ms || 0) + ' ms）');
        if (d.saved) {
            forgetOvertaken();          /* 名次變了：主選單的「阿嬤都比你厲害」下次要重抓，不能用舊的 */
            var info = { game: g, spec: spec, score: score, rank: d.rank, board: state.boards[id] };
            if (Leaderboard.ui) {
                if (resultShowing() && Leaderboard.ui.celebrate) Leaderboard.ui.celebrate(info);
                else if (Leaderboard.ui.toast) Leaderboard.ui.toast('上一局進榜了！世界第 ' + d.rank + ' 名');
            }
            return { status: 'saved', rank: d.rank };
        }
        return { status: 'not-saved' };
    }

    /* 已登入：用裝置憑證送成績。
       憑證失效（資料庫回 bad_token，例如在別台改了密碼）→ 請玩家重新登入（Identity.gateForScore 會跳登入彈窗），登入成功再送一次。 */
    function sendWithToken(g, spec, id, score, retried) {
        if (Date.now() < state.netDownUntil) {
            savePending(id, score, spec.better);
            log('剛剛連線失敗過，成績先存在本機');
            return Promise.resolve({ status: 'offline' });
        }
        /* 先寫進待送佇列再連網（寫在前面）：就算玩家這時按「返回」離開頁面、請求被中斷，
           下次開頁面也會補送；收到資料庫的明確答覆之後才把它刪掉。重送是安全的。 */
        savePending(id, score, spec.better);
        return rpc('MF_submit_score', { p_game_id: id, p_player_id: peekPid(), p_token: getToken(), p_score: score }, CFG.WRITE_TIMEOUT_MS)
            .then(function (r) {
                if (!r.ok) {
                    state.netDownUntil = Date.now() + CFG.OFFLINE_COOLDOWN_MS;
                    log('送出失敗（', r.error, '），成績先存在本機，下次補送');
                    if (Leaderboard.ui && Leaderboard.ui.toast) Leaderboard.ui.toast('連不上排行榜，成績先記在這支手機，下次連線時補送');
                    return { status: 'offline' };
                }
                if (r.data && r.data.error === 'bad_token') {
                    markRelogin();
                    log('憑證失效，需要重新登入');
                    if (retried) return { status: 'need-login' };
                    return gateAndSend(g, spec, id, score, true);
                }
                return afterServer(g, spec, id, score, r.data, r.ms);
            });
    }

    /* 還沒有可用的帳號（訪客／舊玩家未認領／憑證失效）卻有機會進榜：交給 Identity 跳彈窗，成功之後再把成績送出去。
       同一時間只跳一個彈窗：彈窗開著時又結算了一局，這一局的成績先存進待送，帳號建好之後補送。
       V1.35.0：新玩家按「先不要」就什麼都不留；下一次又進前 30 名會再跳（不記住「不要」）。 */
    function gateAndSend(g, spec, id, score, retried) {
        var I = global.Identity;
        if (!I || !I.gateForScore) return Promise.resolve({ status: 'no-account' });
        if (state.gate) {
            savePending(id, score, spec.better);
            return Promise.resolve({ status: 'pending-login' });
        }
        /* 舊玩家與憑證失效的玩家，成績先存起來（彈窗是非跳不可、或關掉也還要留著成績）；新玩家的成績直接跟著建帳號一起送 */
        if (identityState() !== 'guest') savePending(id, score, spec.better);
        var p = state.gate = I.gateForScore(g, spec, score);
        return p.then(function (r) { state.gate = null; return r; }, function () { state.gate = null; return { kind: 'cancel' }; })
            .then(function (r) {
                if (r && r.kind === 'registered') {
                    var out = afterServer(g, spec, id, score, r.data, 0);
                    flushPending();                              /* 順便補送其他款還沒送出的成績 */
                    return out;
                }
                if (r && r.kind === 'logged-in') {
                    /* 登入（或認領）成功：用新的憑證把這一局送出去（retried＝true：這次再失敗就不再無限重試）；順便補送其他款的待送成績 */
                    return sendWithToken(g, spec, id, score, true).then(function (out) { flushPending(); return out; });
                }
                if (r && r.kind === 'not-qualified') {
                    if (Leaderboard.ui && Leaderboard.ui.toast) Leaderboard.ui.toast('剛剛有人比你快一步，這次沒有進榜');
                    return { status: 'not-qualified' };
                }
                if (r && r.kind === 'offline') return { status: 'offline' };
                return { status: 'skipped' };
            });
    }

    /* 遊戲結束時呼叫。value 是這一局的最終成績（要跟畫面上顯示的是同一個數字）。
       回傳 Promise，resolve 一個 { status } 物件（status：skip／not-qualified／offline／rejected／saved／not-saved／
       skipped（玩家按了先不要）／need-login／no-account／pending-login），
       遊戲本身不需要等它，也不需要處理它——整個過程失敗最多就是榜上沒有這一筆，不會影響遊戲。 */
    function submit(ref, value) {
        var g = resolveGame(ref);
        if (!supports(g) || typeof value !== 'number' || !isFinite(value)) return Promise.resolve({ status: 'skip' });
        var spec = g.score, id = g.id;
        var score = Math.round(value * 10000) / 10000;
        if (devOn()) { log('測試模式：成績不記錄、不送排行榜', id, score); return Promise.resolve({ status: 'skip' }); }
        log('結算', g.name, '成績', fmt(spec, score), '（原始數字 ' + score + '）');
        /* 超出這款遊戲 score.min～max 的成績不送（例如 0 關、沒成功的不可能任務）：
           資料庫也會用同一個範圍擋掉，在這裡先擋可以省一次連線，而且不會問玩家任何事 */
        if (typeof spec.min === 'number' && score < spec.min || typeof spec.max === 'number' && score > spec.max) {
            log('成績不在這款遊戲的有效範圍（' + spec.min + '～' + spec.max + '）→ 不送排行榜');
            return Promise.resolve({ status: 'skip' });
        }
        /* 先判斷有沒有機會進榜：沒機會就什麼都不問、完全不連網（新玩家玩的時候不會被打斷） */
        return boardForJudge(g).then(function (board) {
            var can = qualifies(board, score, spec.better);
            log('本機判斷', can ? '有機會進榜' : '進不了榜 → 不連網', board ? '（手上榜單 ' + board.top.length + ' 名）' : '（手上沒有榜單）');
            if (!can) return { status: 'not-qualified' };
            if (isLoggedIn()) return sendWithToken(g, spec, id, score, false);
            if (!board) { log('還沒登入、又抓不到榜單 → 這次先不問帳號'); return { status: 'offline' }; }
            return gateAndSend(g, spec, id, score, false);
        });
    }

    /* ═══════════════════════════════════════════════════════════════
       五之二、玩家意見（結算彈窗的「我有話要說」）
       每一筆意見都帶著遊戲代號，資料庫 MF_feedback 才分得出是哪一款遊戲的意見。
       連不上網路（或資料庫還沒更新到有這個函式）→ 先存在這支手機，下次開頁面補送；
       資料庫明確拒絕的（格式不對、遊戲沒登記）就不再重試。
       回傳 Promise<{status}>，status：sent／queued／too-many／rejected／skip
       ═══════════════════════════════════════════════════════════════ */
    function sendFeedback(ref, raw, retried) {
        var g = resolveGame(ref);
        var id = g ? g.id : (typeof ref === 'string' ? ref : '');
        var text = cleanFeedback(raw);
        if (!id || Array.from(text).length < 2) return Promise.resolve({ status: 'skip' });
        var args = {
            p_game_id: id, p_player_id: getPid(), p_message: text,
            p_token: getToken() || null,
            p_version: (global.FM_VERSION && global.FM_VERSION.version) ? String(global.FM_VERSION.version).slice(0, 32) : null
        };
        return rpc('MF_submit_feedback', args, CFG.WRITE_TIMEOUT_MS).then(function (r) {
            if (r.ok && r.data && r.data.error === 'bad_token' && !retried) {
                /* 憑證失效：標記需要重新登入，這則意見改用匿名代號再送一次（意見不該因為憑證失效就送不出去） */
                markRelogin();
                return sendFeedback(ref, raw, true);
            }
            if (r.ok && r.data && r.data.ok) { log('意見已送出', id); return { status: 'sent' }; }
            if (r.ok && r.data && r.data.error === 'too_many') return { status: 'too-many' };
            if (r.ok) { log('資料庫拒絕這則意見：', r.data && r.data.error); return { status: 'rejected' }; }
            if (r.error === 'http_400') return { status: 'rejected' };
            /* 連不上（逾時、斷線、404＝資料庫還沒建好這個函式）：先存起來 */
            var q = store().get(KEY_FBPEND, []) || [];
            q.push({ game: id, text: text, at: Date.now() });
            store().set(KEY_FBPEND, q.slice(-5));
            log('意見先存在本機（', r.error, '），下次補送');
            return { status: 'queued' };
        });
    }

    /* 補送之前沒送出去的意見：一筆一筆送，連不上就停；超過 30 天的丟掉 */
    function flushFeedback() {
        var q = store().get(KEY_FBPEND, []) || [];
        if (!q.length) return Promise.resolve();
        var keep = [], i = 0, stop = false;
        q = q.filter(function (it) { return it && it.game && it.text && Date.now() - it.at < 30 * 24 * 3600 * 1000; });  /* filter：留下符合條件的元素，回傳新陣列 */
        function next() {
            if (i >= q.length || stop) { store().set(KEY_FBPEND, keep.concat(q.slice(i))); return Promise.resolve(); }
            var it = q[i++];
            return rpc('MF_submit_feedback', { p_game_id: it.game, p_player_id: getPid(), p_message: it.text, p_token: getToken() || null, p_version: null }, CFG.WRITE_TIMEOUT_MS)
                .then(function (r) {
                    if (r.ok && r.data && r.data.error === 'bad_token') { markRelogin(); stop = true; keep.push(it); return next(); }
                    if (!r.ok && r.error !== 'http_400') { stop = true; keep.push(it); }
                    return next();
                });
        }
        return next();
    }

    /* ═══════════════════════════════════════════════════════════════
       五之三、「阿嬤都比你厲害」：這位玩家在哪些遊戲被別人比下去了（主選單 js/menu.js 用）
       呼叫資料庫函式 MF_get_overtaken（supabase/MF_leaderboard.sql 第 7 節），拿回
         [ { game_id, rank, at }, … ]：這位玩家「被超越」的遊戲（有人在他創下／刷新紀錄「之後」才排到他前面，兩人都在前 30 名）；
         他創紀錄時就已經比他好的人不算（不是第一名不等於被超越）。最近被超越的排最前面，at 是被超越的時間。
       網路效能：
         · 還沒登入（訪客、還沒認領的舊玩家）→ 直接回傳 []，完全不連網；
         · 結果存在 localStorage，CFG.OVERTAKE_TTL_MS（60 秒）之內再問就直接用；
         · 自己的成績進榜（名次變了）會清掉快取（forgetOvertaken），下次回主選單一定重抓；
         · 同時有好幾個地方在問，只會真的連一次。
       回傳 Promise（一定 resolve）：清單（可能是空陣列）；連不上或資料庫還沒有這個函式（404）回傳 null。
       ═══════════════════════════════════════════════════════════════ */
    function forgetOvertaken() {
        store().set(KEY_OVERTAKE, null);
        store().set(KEY_MYRANKS, null);        /* 名次變了：「成績」彈窗的名次也一起重抓（同一件事） */
    }

    /* 忘掉某款遊戲在這支瀏覽器上的榜單相關資料（開發測試時想清掉自己亂測出來的第一名用，見 Identity.forgetBest）：
       記憶體與 localStorage 裡這款的榜單快取、還沒送出的成績，以及「各遊戲名次」「被超越」兩份快取（名次會變，下次重抓）。
       只動這支瀏覽器；資料庫裡的成績要另外用 SQL 刪（見 note/世界排行榜說明.md「刪掉自己測試出來的最佳成績」）。 */
    function forgetGame(id) {
        if (!id) return;
        delete state.boards[id];
        del(KEY_BOARD + id);
        var p = store().get(KEY_PENDING, {}) || {};
        if (p[id]) { delete p[id]; store().set(KEY_PENDING, p); }
        forgetOvertaken();
    }

    /* 只留格式正確的列（防止資料庫回傳的東西或 localStorage 被改壞時，畫面拿到奇怪的值） */
    function cleanOvertaken(list) {
        if (!Array.isArray(list)) return [];
        return list.filter(function (x) {
            return x && typeof x.game_id === 'string' && /^[a-z0-9_]{1,32}$/.test(x.game_id) &&
                typeof x.rank === 'number' && x.rank >= 2 && x.rank === Math.floor(x.rank);
        }).map(function (x) { return { game_id: x.game_id, rank: x.rank, at: x.at || null }; });
    }

    function overtaken(opts) {
        opts = opts || {};
        var pid = peekPid();
        if (!isLoggedIn()) return Promise.resolve([]);
        var c = store().get(KEY_OVERTAKE, null), now = Date.now();
        if (!opts.force && c && c.pid === pid && Array.isArray(c.list) && now - c.at >= 0 && now - c.at < CFG.OVERTAKE_TTL_MS) {
            return Promise.resolve(cleanOvertaken(c.list));
        }
        if (state.overtakeP) return state.overtakeP;
        if (now < state.netDownUntil) return Promise.resolve(null);
        state.overtakeP = rpc('MF_get_overtaken', { p_player_id: pid }, CFG.READ_TIMEOUT_MS).then(function (r) {
            state.overtakeP = null;
            if (r.ok && Array.isArray(r.data)) {
                var list = cleanOvertaken(r.data);
                store().set(KEY_OVERTAKE, { at: Date.now(), pid: pid, list: list });
                log('被超越的遊戲', list.length, '款（' + r.ms + ' ms）');
                return list;
            }
            if (r.error === 'http_404') log('資料庫還沒有 MF_get_overtaken（請重新執行 supabase/MF_leaderboard.sql）');
            else if (!r.ok) state.netDownUntil = Date.now() + CFG.OFFLINE_COOLDOWN_MS;
            return null;
        });
        return state.overtakeP;
    }

    /* ═══════════════════════════════════════════════════════════════
       五之四、「成績」彈窗：這位玩家在每款遊戲的世界名次（主選單左上角漢堡選單，js/menu_nav.js 用）
       呼叫資料庫函式 MF_get_my_ranks，拿回 [ { game_id, rank, score }, … ]（只有「在前 30 名」的遊戲才會有一列；名次由前到後）。
       做法跟 overtaken 一樣：還沒登入就不連網；結果存在 localStorage，CFG.MYRANKS_TTL_MS 之內再問就直接用；
       同時有好幾個地方在問，只會真的連一次。
       · cachedMyRanks()：同步拿「上次存的」名次（不管有沒有過期，只要是同一位玩家），彈窗一打開先畫它，網路回來再更新；
       · myRanks()：回傳 Promise（一定 resolve）：清單（可能是空陣列）；連不上或資料庫還沒有這個函式（404）回傳 null。
       ═══════════════════════════════════════════════════════════════ */
    /* 只留格式正確的列（防止資料庫回傳的東西或 localStorage 被改壞時，畫面拿到奇怪的值） */
    function cleanMyRanks(list) {
        if (!Array.isArray(list)) return [];
        return list.filter(function (x) {
            return x && typeof x.game_id === 'string' && /^[a-z0-9_]{1,32}$/.test(x.game_id) &&
                typeof x.rank === 'number' && x.rank >= 1 && x.rank === Math.floor(x.rank) &&
                typeof x.score === 'number' && isFinite(x.score);
        }).map(function (x) { return { game_id: x.game_id, rank: x.rank, score: x.score }; });
    }

    function cachedMyRanks() {
        var c = store().get(KEY_MYRANKS, null);
        return (c && c.pid === peekPid() && isLoggedIn() && Array.isArray(c.list)) ? cleanMyRanks(c.list) : null;
    }

    function myRanks(opts) {
        opts = opts || {};
        var pid = peekPid();
        if (!isLoggedIn()) return Promise.resolve([]);
        var c = store().get(KEY_MYRANKS, null), now = Date.now();
        if (!opts.force && c && c.pid === pid && Array.isArray(c.list) && now - c.at >= 0 && now - c.at < CFG.MYRANKS_TTL_MS) {
            return Promise.resolve(cleanMyRanks(c.list));
        }
        if (state.myRanksP) return state.myRanksP;
        if (now < state.netDownUntil) return Promise.resolve(null);
        state.myRanksP = rpc('MF_get_my_ranks', { p_player_id: pid }, CFG.READ_TIMEOUT_MS).then(function (r) {
            state.myRanksP = null;
            if (r.ok && Array.isArray(r.data)) {
                var list = cleanMyRanks(r.data);
                store().set(KEY_MYRANKS, { at: Date.now(), pid: pid, list: list });
                log('各遊戲名次', list.length, '款（' + r.ms + ' ms）');
                return list;
            }
            if (r.error === 'http_404') log('資料庫還沒有 MF_get_my_ranks（請重新執行 supabase/MF_leaderboard.sql）');
            else if (!r.ok) state.netDownUntil = Date.now() + CFG.OFFLINE_COOLDOWN_MS;
            return null;
        });
        return state.myRanksP;
    }

    /* ═══════════════════════════════════════════════════════════════
       五之四之一、「我的訊息」：玩家提過的意見，以及開發者的回覆（主選單 js/messages.js 用）
       呼叫資料庫函式 MF_get_my_messages（supabase/MF_leaderboard.sql 第 5B 節），拿回
         { items: [ { feedback_id, game_title, message（意見原文）, created_at, reply: null | { id, body, at, dismissed } } ], unseen }
       · 要查「哪些代號」：已登入的帳號（帶憑證）、還沒登入時給意見與評價用的匿名代號（有的話）、舊玩家的舊代號。
         都沒有（從沒給過意見、也沒登入）就完全不連網。同一位玩家先以訪客身分給意見、後來才建立帳號，兩個代號的意見都看得到。
       · 結果存在 localStorage，CFG.MSG_TTL_MS（5 分鐘）之內再問就直接用（myMessages({ maxAge: 毫秒 }) 可以指定這次接受多舊的快取；
         主選單載入時用 CFG.MSG_LOAD_TTL_MS＝10 秒，所以開發者剛回覆、玩家重新開網頁就看得到）；同時有好幾個地方在問，只會真的連一次。
       · 玩家勾了「下次不顯示此訊息」：dismissMessages 先改本機快取（畫面立刻對），再通知資料庫；通知不到的記在 KEY_MSGDEL，下次連上網補送。
       回傳 Promise（一定 resolve）：{ items, unseen }；連不上或資料庫還沒有這個函式（404）回傳 null（畫面改用 cachedMyMessages）。
       ═══════════════════════════════════════════════════════════════ */
    /* 要查的代號：[ { pid, token } ]（token 空字串＝沒有憑證）；沒有任何代號回傳 [] */
    function messagePids() {
        var out = [], acct = isLoggedIn() ? peekPid() : '', anon = store().get(KEY_ANON, null);
        if (acct) out.push({ pid: acct, token: getToken() });
        else if (peekPid()) out.push({ pid: peekPid(), token: '' });         /* V1.34 以前的舊玩家（還沒設密碼）：意見是用舊代號送的 */
        if (anon && typeof anon === 'string' && anon !== (acct || peekPid())) out.push({ pid: anon, token: '' });
        return out;
    }
    function msgKey(ids) { return ids.map(function (x) { return x.pid; }).join(','); }

    /* 只留格式正確的列，文字長度也限制住（防止資料庫回傳的東西或 localStorage 被改壞時，畫面拿到奇怪的值） */
    function cleanMessages(list, pid) {
        if (!Array.isArray(list)) return [];
        var out = [];
        list.forEach(function (x) {
            if (!x || typeof x !== 'object') return;
            var r = x.reply, reply = null;
            if (r && typeof r === 'object' && typeof r.body === 'string' && typeof r.id === 'number' && isFinite(r.id)) {
                reply = { id: r.id, body: r.body.slice(0, 1100), at: typeof r.at === 'string' ? r.at : '', dismissed: !!r.dismissed };
            }
            if (!reply && typeof x.message !== 'string') return;
            out.push({
                pid: pid || (typeof x.pid === 'string' ? x.pid : ''), feedback_id: typeof x.feedback_id === 'number' ? x.feedback_id : null,
                game_title: typeof x.game_title === 'string' ? x.game_title.slice(0, 40) : '',
                message: typeof x.message === 'string' ? x.message.slice(0, 700) : '',
                created_at: typeof x.created_at === 'string' ? x.created_at : '', reply: reply
            });
        });
        return out;
    }
    /* 還沒通知到資料庫的「下次不顯示」：本機先當成已讀 */
    function applyMsgDismissed(items) {
        var pend = store().get(KEY_MSGDEL, {}) || {};
        items.forEach(function (it) {
            if (it.reply && Array.isArray(pend[it.pid]) && pend[it.pid].indexOf(it.reply.id) >= 0) it.reply.dismissed = true;
        });
        return items;
    }
    function unseenOf(items) {
        var n = 0;
        items.forEach(function (it) { if (it.reply && !it.reply.dismissed) n++; });
        return n;
    }

    function cachedMyMessages() {
        var c = store().get(KEY_MSGS, null), ids = messagePids();
        if (!c || !ids.length || c.key !== msgKey(ids) || !Array.isArray(c.items)) return null;
        var items = applyMsgDismissed(cleanMessages(c.items, null));
        return { items: items, unseen: unseenOf(items) };
    }

    /* 補送「下次不顯示」：每個代號一次呼叫；成功的從待送名單拿掉 */
    function flushMsgDismiss() {
        var pend = store().get(KEY_MSGDEL, {}) || {}, ids = messagePids(), jobs = [];
        ids.forEach(function (x) {
            var list = Array.isArray(pend[x.pid]) ? pend[x.pid].slice(0, 100) : [];
            if (!list.length) return;
            jobs.push(rpc('MF_dismiss_messages', { p_player_id: x.pid, p_token: x.token || null, p_ids: list }, CFG.WRITE_TIMEOUT_MS).then(function (r) {
                if (r.ok && r.data && (r.data.ok || r.data.error === 'bad_args' || r.data.error === 'bad_token')) {     /* 通知成功，或是資料庫明確拒絕（再送也沒用）→ 不再重送 */
                    var cur = store().get(KEY_MSGDEL, {}) || {};
                    cur[x.pid] = (cur[x.pid] || []).filter(function (id) { return list.indexOf(id) < 0; });
                    if (!cur[x.pid].length) delete cur[x.pid];
                    if (Object.keys(cur).length) store().set(KEY_MSGDEL, cur); else del(KEY_MSGDEL);
                    /* 待送名單拿掉之後，本機快取（KEY_MSGS）裡這幾則也要記成「已讀」；不然 5 分鐘快取還沒過期時，重開主選單會把已勾過的訊息再跳出來一次 */
                    var c = store().get(KEY_MSGS, null);
                    if (c && Array.isArray(c.items)) {
                        c.items.forEach(function (it) { if (it && it.pid === x.pid && it.reply && list.indexOf(it.reply.id) >= 0) it.reply.dismissed = true; });
                        store().set(KEY_MSGS, c);
                    }
                }
            }));
        });
        return Promise.all(jobs).then(function () { }, function () { });
    }

    function myMessages(opts) {
        opts = opts || {};
        var ids = messagePids();
        if (!ids.length) return Promise.resolve({ items: [], unseen: 0 });
        var key = msgKey(ids), c = store().get(KEY_MSGS, null), now = Date.now();
        var ttl = (typeof opts.maxAge === 'number') ? opts.maxAge : CFG.MSG_TTL_MS;      /* opts.maxAge：這次願意接受多舊的快取（毫秒）；沒給就用 CFG.MSG_TTL_MS */
        if (!opts.force && c && c.key === key && Array.isArray(c.items) && now - c.at >= 0 && now - c.at < ttl) return Promise.resolve(cachedMyMessages());
        if (state.msgP) return state.msgP;
        if (now < state.netDownUntil) return Promise.resolve(null);
        state.msgP = Promise.all(ids.map(function (x) {
            return rpc('MF_get_my_messages', { p_player_id: x.pid, p_token: x.token || null }, CFG.READ_TIMEOUT_MS).then(function (r) { return { x: x, r: r }; });
        })).then(function (rs) {
            state.msgP = null;
            var items = [], failed = false;
            rs.forEach(function (o) {
                if (o.r.ok && o.r.data && o.r.data.ok) items = items.concat(cleanMessages(o.r.data.items, o.x.pid));
                else if (o.r.ok && o.r.data && o.r.data.error === 'bad_token') log('訊息：憑證不對，這個代號先略過');
                else if (o.r.error === 'http_404') { failed = true; log('資料庫還沒有 MF_get_my_messages（請重新執行 supabase/MF_leaderboard.sql）'); }
                else { failed = true; state.netDownUntil = Date.now() + CFG.OFFLINE_COOLDOWN_MS; }
            });
            if (failed) return null;
            items.sort(function (a, b) {
                var ta = (a.reply && a.reply.at) || a.created_at, tb = (b.reply && b.reply.at) || b.created_at;
                return ta < tb ? 1 : (ta > tb ? -1 : 0);
            });
            store().set(KEY_MSGS, { at: Date.now(), key: key, items: items });
            log('我的訊息', items.length, '則');
            flushMsgDismiss();
            applyMsgDismissed(items);
            return { items: items, unseen: unseenOf(items) };
        });
        return state.msgP;
    }

    /* 勾了「下次不顯示此訊息」。list：[ { pid, id } ]（pid 是這則訊息屬於哪個代號，取自 myMessages 回傳的 items）。回傳 Promise */
    function dismissMessages(list) {
        list = (Array.isArray(list) ? list : []).filter(function (x) { return x && typeof x.pid === 'string' && typeof x.id === 'number'; });
        if (!list.length) return Promise.resolve();
        var pend = store().get(KEY_MSGDEL, {}) || {};
        list.forEach(function (x) {
            pend[x.pid] = pend[x.pid] || [];
            if (pend[x.pid].indexOf(x.id) < 0) pend[x.pid].push(x.id);
        });
        store().set(KEY_MSGDEL, pend);
        return flushMsgDismiss();
    }

    /* ═══════════════════════════════════════════════════════════════
       五之五、還沒上傳的東西（主選單「安裝與離線」的「雲端同步」用，js/offline.js）
       pendingCount()：{ scores 還沒送出的成績幾筆、feedback 還沒送出的意見幾則、bests 還沒上傳的個人最佳幾款（js/identity.js 記的） }
       flushAll()：把成績與意見立刻補送一次（Promise，一定 resolve）；個人最佳由呼叫的人再叫 Identity.syncBests
       ═══════════════════════════════════════════════════════════════ */
    function pendingCount() {
        var p = store().get(KEY_PENDING, {}) || {}, f = store().get(KEY_FBPEND, []) || [], b = store().get('fm.lb.bestpending', {}) || {};
        return { scores: Object.keys(p).length, feedback: Array.isArray(f) ? f.length : 0, bests: Object.keys(b).length };
    }
    function flushAll() {
        return Promise.resolve(flushPending()).then(function () { return flushFeedback(); }).then(function () { }, function () { });
    }

    /* 頁面載入時呼叫一次：稍等一下（不跟進場的榜單讀取搶頻寬）再補送沒送出去的成績與意見 */
    function init() {
        global.UI.wait(1500).then(flushPending).then(flushFeedback);
    }

    /* ═══════════════════════════════════════════════════════════════
       六、對外介面
       ═══════════════════════════════════════════════════════════════ */
    Leaderboard.CFG = CFG;
    Leaderboard.fake4 = fake4;
    Leaderboard.fakeTail = fakeTail;
    Leaderboard.fmt = fmt;
    Leaderboard.fmtNum = fmtNum;
    Leaderboard.fmtDate = fmtDate;
    Leaderboard.isBetter = isBetter;
    Leaderboard.supports = supports;
    Leaderboard.load = load;
    Leaderboard.cached = cachedBoard;
    Leaderboard.prefetch = prefetch;
    /* 這個成績「有機會進前 30 名」嗎？（V1.57.0：玩家按「返回」離開時，決定要不要先結算）
       只看手上的榜單（進場時就抓好了），不連網。回傳 true＝有機會、false＝進不了（或這款遊戲沒有排行榜／成績不在有效範圍）、null＝手上沒有榜單、不知道。 */
    function wouldQualify(ref, value) {
        var g = resolveGame(ref);
        if (!supports(g) || typeof value !== 'number' || !isFinite(value)) return false;
        var spec = g.score, score = Math.round(value * 10000) / 10000;
        if (typeof spec.min === 'number' && score < spec.min || typeof spec.max === 'number' && score > spec.max) return false;
        var board = cachedBoard(g.id);
        if (!board || !board.top) return null;
        return qualifies(board, score, spec.better);
    }
    Leaderboard.wouldQualify = wouldQualify;
    Leaderboard.submit = submit;
    Leaderboard.getNick = getNick;
    Leaderboard.cleanNick = cleanNick;
    Leaderboard.token = getToken;                /* 裝置憑證（沒有回傳 ''） */
    Leaderboard.isLoggedIn = isLoggedIn;
    Leaderboard.peekPid = peekPid;               /* 帳號（或舊代號）的 player_id；沒有回傳 '' */
    Leaderboard.identityState = identityState;   /* 'in'／'relogin'／'legacy'／'guest' */
    Leaderboard.setSession = setSession;         /* 登入成功後存下 player_id、憑證、暱稱（js/identity.js 用） */
    Leaderboard.cacheNick = cacheNick;
    Leaderboard.dropLegacy = dropLegacy;
    Leaderboard.markRelogin = markRelogin;
    Leaderboard.clearIdentity = clearIdentity;
    Leaderboard.flushPending = flushPending;
    Leaderboard.forgetOvertaken = forgetOvertaken;
    Leaderboard.forgetGame = forgetGame;          /* 忘掉某款遊戲在這支瀏覽器上的榜單快取、待送成績（Identity.forgetBest 用） */
    Leaderboard.putBoard = putBoard;
    Leaderboard.cleanFeedback = cleanFeedback;
    Leaderboard.sendFeedback = sendFeedback;
    Leaderboard.overtaken = overtaken;
    Leaderboard.myRanks = myRanks;               /* 這位玩家在每款遊戲的世界名次（主選單「成績」彈窗） */
    Leaderboard.cachedMyRanks = cachedMyRanks;
    Leaderboard.myMessages = myMessages;         /* 玩家提過的意見與開發者的回覆（主選單「我的訊息」） */
    Leaderboard.cachedMyMessages = cachedMyMessages;
    Leaderboard.dismissMessages = dismissMessages;   /* 勾了「下次不顯示此訊息」 */
    Leaderboard.pendingCount = pendingCount;     /* 還沒上傳的成績／意見／個人最佳有幾筆（「安裝與離線」的雲端同步） */
    Leaderboard.flushAll = flushAll;             /* 立刻補送成績與意見 */
    Leaderboard.hasPlayer = hasPlayer;
    Leaderboard.pid = getPid;            /* 這一刻呼叫資料庫要帶的 player_id（已登入＝帳號編號，否則匿名代號）：五星評價（js/rating.js）用 */
    Leaderboard.rpc = rpc;               /* 呼叫資料庫函式（永遠不丟例外）：五星評價（js/rating.js）共用同一組網址與金鑰 */
    Leaderboard.init = init;
    Leaderboard.ui = null;       /* js/leaderboard_ui.js 載入後會把畫面功能掛在這裡 */
    /* 給 Node 測試用的內部函式與狀態 */
    Leaderboard.test = {
        fake4: fake4, fakeTail: fakeTail, fmt: fmt, isBetter: isBetter, qualifies: qualifies, cleanNick: cleanNick, newUuid: newUuid,
        cleanFeedback: cleanFeedback, flushFeedback: flushFeedback, KEY_FBPEND: KEY_FBPEND,
        cleanOvertaken: cleanOvertaken, KEY_OVERTAKE: KEY_OVERTAKE, cleanMyRanks: cleanMyRanks, KEY_MYRANKS: KEY_MYRANKS,
        cleanMessages: cleanMessages, messagePids: messagePids, KEY_MSGS: KEY_MSGS, KEY_MSGDEL: KEY_MSGDEL, flushMsgDismiss: flushMsgDismiss,
        state: state, rpc: rpc, putBoard: putBoard, savePending: savePending, flushPending: flushPending,
        KEY_PID: KEY_PID, KEY_NICK: KEY_NICK, KEY_PENDING: KEY_PENDING, KEY_BOARD: KEY_BOARD,
        KEY_TOKEN: KEY_TOKEN, KEY_ANON: KEY_ANON, KEY_RELOGIN: KEY_RELOGIN, identityState: identityState, anonId: anonId, boardForJudge: boardForJudge
    };

    global.Leaderboard = Leaderboard;
})(window);
