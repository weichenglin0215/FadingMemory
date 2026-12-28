/* ═══════════════════════════════════════════════════════════════════
   reaction_ghostleg.js — 秒反應・鬼腳圖
   樣式：css/games/reaction_ghostleg.css（這款專屬的 class 一律以「ghostleg-」開頭；共用元件在 css/reaction_common.css）
   台灣童玩「阿彌陀佛」鬼腳圖：5 條直線、一堆橫線；上方有一個「起點」、下方有一個「終點」（都是綠底黑字），
   但照著現有的橫線走，從起點走不到終點。玩家要「畫上一條橫線」，讓起點接到終點。關卡制，成績＝通過關數。
   ───────────────────────────────────────────────────────────────────
   · V1.28（玩家意見）整個改玩法（以前是手指沿著線描一遍）：
       - 題目一開始就標出起點與終點（綠底黑字），現有的線走不到終點；
       - 玩家用手指先按住某一條直線，再往左或往右拖到相鄰的直線，就畫上一條很粗的藍色橫線
         （從按下的位置畫到隔壁那條直線；只有一次機會；拖到一半放開＝取消，可以重畫）；
       - 畫好之後開始「評審動畫」：從起點開始畫出一條綠色粗虛線，經過每個轉折點，看看最後能不能抵達終點，抵達就過關；
       - 操作提示改成鉛筆圖示畫出一條藍色水平橫線（取消手指圖示）。
   · 5 條直線 × ROWS 層；橫線連接相鄰兩條直線，同一層的橫線不可相鄰（不然路徑不明確）；
     現有橫線總數 RUNGS 4→24（線性）。玩家畫的橫線會貼齊到最近的一層（snapRow），那一層的那個位置要是空的（canPlace）。
   · V1.32（玩家意見：難度太低，橫線密集堆在同一欄之間；正確路線應該經過甲乙丙丁戊五條直線、橫線平均分布；
     難度在於「不容易看出轉折點」；正確橫線的上下要留出空間，避免手指誤畫）出題改成「先定路線、再撒橫線」：
       1. 先隨機決定一條「正確路線」：從起點走過 VISIT（3→5）條不同的直線、共轉 TURNS（3→7）次彎（5＝甲乙丙丁戊全部都經過），
          每個轉彎各占一層，平均分散在整張圖上；其中一個轉彎就是玩家要畫的那一條，其他的轉彎先畫好。
       2. 其餘的橫線（湊滿 RUNGS 條）平均撒在四個「縫」（相鄰兩條直線之間）：各縫的橫線數最多差 1 條；挑橫線最少的那一層、離同一條直線上其他橫線最遠的位置放，
          而且不碰到正確路線走過的直線（不會擋住路線，只是用來混淆，讓人不容易看出轉折點）。
       3. 玩家要畫的位置，上下 SOL_GAP 層以內、跟它相接的兩條直線上都不放其他橫線（留出空間，手指不容易畫錯）。
       4. 驗證（窮舉）：現有的橫線走不到終點；畫對的位置數在 1～MAX_SOL 之間（第 1 關可以多一點、越後面越少）；
          每一種畫對的位置，畫上去之後的路線都經過 VISIT 條以上的直線、而且上下都留得出空間。
          RUNGS 太大（ROWS 太少）放不下時，會自動少放幾條（出題記錄會顯示實際放了幾條）。
   · V1.33（玩家意見：還是太容易，答案幾乎都在「起點那條直線」或「終點那條直線」上——從起點往下看、或從終點往上看就找到了）：
     量過舊版：80～94% 的答案貼著起點或終點的直線，到頂的關卡有 47% 的答案在起點的路線「還沒轉過彎」的地方。改成：
       1. 答案不碰起點、終點的直線（AVOID_ENDS）：玩家要畫的橫線，兩端都不是起點那條、也不是終點那條直線。
       2. 答案藏在路線的中段（HIDE_BEFORE、HIDE_AFTER）：從起點走到答案之前，路線至少已經轉了 HIDE_BEFORE 次彎；
          走過答案之後，還要再轉 HIDE_AFTER 次彎才到終點（第 1 關 1、1 → 到頂 2、3；起點在丙又要碰到甲與戊時，前面藏 3 個在 16 層裡放不下）。所以從起點往下推、或從終點往上推，
          都要先追過好幾個轉彎，才看得到關鍵位置。
       3. （第一輪做法，第二輪已改掉）第 SWEEP_FROM 關起，路線先一路走到一邊的邊緣、再一路走到另一邊的邊緣。
       4. 上面的條件「每一種畫對的位置」都要符合（不是只有出題時設計的那一個），不會留下一個容易找的答案。
       5. 路線變長、轉彎變多，層數 ROWS 從 12 改成 16（第二輪：之字形路線＋打斷「＝」要多空幾層；畫面高度不變，每層間距約 37 → 28px）。
       6. MAX_SOL 改成算「答案區段」（answerGroups）：同一對直線之間、上下相連的幾層算同一個答案。V1.32 答案上下留白之後，
          答案的上一層、下一層一定也畫得對，舊的算法每題至少 3 個「位置」，到頂的上限 2 永遠達不到、每題都在放寬。
       7. 起點先平均地隨機決定，再出題（以前是出題成功的才留下，起點會偏向甲、戊）。這個起點出不了題時，先用同樣嚴格的條件換別的起點，
          最後才放寬條件（橫線很少的第 1 關，「丙」當起點幾乎出不了題）。
     另外檢討過「改成刪掉一條橫線」：刪的話，答案一定是起點路線上的某一個轉彎，玩家只要沿著起點的路線、每個轉彎試一次「這裡不轉會到哪」，
     量過：刪一條的候選（起點路線上的轉彎）平均 3～8 個，畫一條的候選（能畫的空位）平均 10～33 個，而且刪的候選全在你已經追過的那條路上，
     一個一個試就好，反而更容易，所以維持「畫一條橫線」。
   · V1.33 第二輪（玩家意見：改完還是很容易，正確路線就像「工整的樓梯」，有橫線就穿過去、走到邊緣再回頭；其他橫線都沒有干擾作用）：
     原因：第一輪的路線是「一路往同一個方向、每一層一步、間距平均」，而其他橫線為了不擋路，被放在離路線最遠的地方，
     所以正確路線一眼就是一條斜斜的樓梯，旁邊的橫線跟它完全沒有交集。改成：
       1. 之字形路線（makeZigzag）：同一個方向最多連走 STAIR 步（3 步；第一輪的樓梯是 4 步），方向至少回頭 REVERSE 次（第 1 關 1 → 到頂 3），
          看起來不會是一條斜線；第 SWEEP_FROM（12）關起仍然要碰到甲與戊兩邊（但是左右來回走過去，不是一路走過去）。
       2. 轉彎的層數不規則（randomRows）：先保留必要的間隔（一般 1 層、路線回頭 2 層、答案前後 SOL_GAP 層），剩下的層隨機分配，不會等距。
       3. 其他橫線貼著路線旁邊放（DECOY_NEAR）：優先放在「路線所在直線的隔壁那一縫」（碰到路線隔壁的直線、但不碰路線本身），
          所以路線兩旁一直有橫線，別的路線跟正確路線交錯在一起，眼睛很容易跳錯線。
       4. 答案所在的那一段，上下相連最多 GROUP_MAX 層（太長＝很好畫中）。
       5. 整張圖不准有「＝」（cancelPairs）：同一縫的上下兩條橫線，如果兩條之間、左右兩旁的縫都沒有橫線，走過去又走回來＝互相抵消，
          會玩的人一眼就把它們忽略。所以撒其他橫線時，只要圖上還有「＝」（路線回頭、或疊在同一縫），下一條就一定放在兩條之間、旁邊的縫，
          把「＝」變成交錯的「Z」，非追不可（必要時可以比 RUNGS 多放 BREAK_EXTRA 條；放下去之後「＝」的總數不能變多，變少越多越優先）；
          沒有「＝」之後，其他橫線都不能造出新的「＝」。最後玩家看到的題目一定沒有「＝」，而且每一種答案畫上去，也不會跟原本的橫線變成「＝」
          （量過：不管這一條的話，86% 的答案會跟正上方或正下方的橫線變成「＝」，玩家很快就會學到「畫成＝的那條就是答案」）。
          路線也不會在邊緣直線來回（甲→乙→甲 這種抵消沒辦法打斷）。
     第一輪的其他規則（答案不碰起點終點的直線、前後各藏幾個轉彎、每一種畫對的位置都要符合、答案算區段）都保留。
   · V1.33.2（答案位置太好猜：答案幾乎都在正確路線的中段）：量過（你的參數，每關 40 題共 1200 題，「能當答案的轉彎」＝第 2 個～倒數第 2 個，平分成前／中／後三段，看答案落在哪一段），
     舊版全部 2／92／6%（第 8～15 關 0／100／0%）。原因：HIDE_BEFORE／HIDE_AFTER 是「前後各至少」，16 層的圖上答案只能落在正中間那一兩個轉彎。改成：
       1. HIDE_BEFORE＋HIDE_AFTER 改成「前後合計」（前＋後＝正確路線轉彎數 − 1，所以只是要求路線夠長，見 hideAt、fitPlan）。
       2. 答案是正確路線上的第幾個轉彎，每一題抽一個位置 u（0～1，只抽一次，失敗重蓋也不換，不然「好蓋的位置」會被偏好），u 對應到的轉彎不能當答案
          （碰到起點或終點的直線）時，改挑離它最近、能當答案的轉彎（core 的 answerIndex）。
       3. 出題先要求「答案落在 u 那一段（前／中／後）」，在原本就有的「放寬一級」範圍內一級一級試（makeLevel 的 pos）；還是做不到才不管位置。
          結果：全部 32／44／24%（第 1～7 關 30／38／33、8～15 關 21／58／21、16～22 關 37／33／30、23～30 關 41／45／14）。
          還是有限制：有些起點在 STAIR／REVERSE／碰兩邊的限制下，合規的路線只有寥寥幾條（量過第 10、20、30 關放寬一級之後，每個起點 1～9 條），答案位置被路線形狀限制住，「後段」比較少。
          想更平均有兩個辦法：POS_EXTRA（路線形狀再多放寬：1 級 → 全部 37／34／29%、2 級 → 33／33／34%，但分別有約 23%、27% 的題目超過「放寬一級」，同方向會連走 STAIR＋2 步，比較像樓梯），
          或直接改 STAIR、REVERSE（到頂 STAIR 3→4、REVERSE 5→3：全部 36／34／30%，各段 34～39／33～37／28～33%）。
       4. 起點一題只抽一次、不再因為做不出來而換起點（舊版第 23～30 關丙、丁很少出現：71,71,22,16,70,70；現在 45,60,58,49,53,55）；做不出來就放寬條件。
       5. 修了一個悄悄排除答案位置的問題：答案貼著路線「回頭」時，兩個轉彎中間唯一能放打斷「＝」橫線的那一層，剛好落在答案的留白裡，這種位置永遠放不下橫線
          （randomRows 現在這個間隔空 SOL_GAP＋1 層）。出題也變快了（canPlace、placements 不再每次重建查詢表、逐個走一遍；便宜的檢查放前面；
          先探路再試，做不出來的那一級整級跳過）：電腦每題平均 39.8 → 9.0 ms、最慢 265 → 136 ms。
   · V1.43.0（玩家意見：太容易）：**第 10 關起要畫 2 條橫線才過得了關、第 20 關起要畫 3 條**（NEED_FROM），只畫比這少的條數一定走不到終點。
     做法（makePuzzle）：先用原本的出題（makeLevel）做出一張「畫 1 條就過關」的圖，再從「正確路線走過的橫線」裡挑 need−1 條拿掉，
     跟原本玩家要畫的那一條合起來就是玩家要畫的 need 條（req）。拿掉之後要驗證（minimalNeed）：不畫、畫 1 條、（要畫 3 條時）畫任意 2 條都走不到終點，
     所以一定要畫滿 need 條。畫滿 need 條、起點才走得到終點就過關，任何一種畫法都算（不一定是設計的那一組）。
     畫面：玩家畫的橫線可以**在同一個位置再畫一次＝刪掉那一條**；畫滿 need 條才開始評審動畫；畫面下方寫「已畫 N／need 條」。
   · 限時（V1.43.0 延長）：TIME_S（第 1 關 → 到頂，秒；30→60 改成 45→90），要畫的橫線每多一條再加 EXTRA_RUNG_S 秒（第 10 關起 ＋25、第 20 關起 ＋50），越難的關卡限時越長。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    /* 新手導讀：整個檔案包在 (function () { ... })(); 裡（叫「立即執行函式」），裡面的變數都是這個檔案私有的，不會跟別的遊戲檔案的同名變數打架。
       檔案由上往下大致分成：① 參數區（標題寫著可以自己調整的參數：難度、秒數、文字大多在這）；② 純函式（只做計算、不碰畫面：出題、判斷對錯，單元測試直接測它們）；③ 畫面（mount 是進場、setup 是每一關開始時呼叫，負責把畫面建出來並處理點擊）。
       最後的 Reaction.register(G) 把這款遊戲「登記」給選單（沒有這行，選單就看不到它）。'use strict' 是嚴格模式：打錯變數名稱會直接報錯，而不是默默建立新變數。
       這款遊戲的代號是 'ghostleg'：選單、成績、存檔都靠它；樣式在 css/games/reaction_ghostleg.css，裡面的 class 名稱一律以 ghostleg- 開頭。 */
    'use strict';

    var ID = 'ghostleg';                                /* 這款遊戲的代號：選單、成績、存檔、CSS class 前綴都用它 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 30 };  /* 成績規格：better（max＝越大越好、min＝越小越好）、decimals 小數位數、format 顯示格式、label 名稱、min／max 合理範圍（超出範圍的成績不會送排行榜） */
    var h = UI.h, kit = Reaction.kit;                   /* h：建立網頁元素的小工具；kit：闖關遊戲共用的工具箱 */

    /* ═══ 可以自己調的參數 ═══ */
    var RAMP_LEVELS = 30;                       /* 幾關之後難度到頂（也是最後一關） */
    var COLS = 6, ROWS = 16;                    /* 直線數、層數（V1.33 由 12 改 16：路線是之字形、轉彎變多，還要空出層來放打斷「＝」的橫線） */
    var X0 = 25, DX = 84, Y_TOP = 76, Y_BOT = 520;   /* 第 1 條直線的 x、直線間距、上下端 y（舞台座標） */
    var RUNGS = [16, 40];                        /* 現有橫線數：第 1 關 → 到頂 */
    var MAX_SOL = [2, 1];                       /* 「畫哪裡才對」的答案區段數上限：第 1 關 → 到頂（越後面越少種畫法；V1.33 起同一對直線上下相連的幾層算一個） */
    var VISIT = [5, 6];                         /* 正確路線（畫對之後的路線）要經過幾條不同的直線：第 1 關 → 到頂（5＝甲乙丙丁戊全部都經過） */
    var TURNS = [8, 16];                         /* 正確路線轉幾次彎（含玩家要畫的那一條）：第 1 關 → 到頂，轉彎越多越不容易看出轉折點 */
    var DENSITY_MAX = 1.3;                      /* 橫線數上限 ＝ 層數 × 這個值（每一層平均最多幾條）：太多會放不下（要留白、又不能擋住正確路線），RUNGS 設得比這個大會自動壓低 */
    var HIDE_BEFORE = [3, 9];                   /* V1.33.2 起 HIDE_BEFORE＋HIDE_AFTER 是「前後合計」：答案之前路線已經轉的次數＋答案之後還要轉的次數（＝正確路線的轉彎數 − 1），合計至少 HIDE_BEFORE＋HIDE_AFTER：第 1 關 → 到頂。
                                                   以前是前後「各至少」，16 層的圖上答案就只能落在路線正中間；現在答案是路線上第幾個轉彎，每一題平均地隨機挑（前段、中段、後段都會出現），前面藏得少、後面就藏得多 */
    var HIDE_AFTER = [3, 9];                    /* 同上（兩個加起來才有意義）。16 層放不下時 fitPlan 會自動壓低（出題記錄會顯示實際的轉彎數） */
    var AVOID_ENDS = true;                      /* V1.33：答案（玩家要畫的橫線）的兩端都不可以是起點那條、終點那條直線 */
    var SWEEP_FROM = 8;                        /* V1.33：從第幾關起，正確路線要碰到甲與戊兩邊的邊緣直線（第二輪起是左右來回走過去，不是一路走過去） */
    var STAIR = [2, 3];                         /* V1.33 第二輪：正確路線同一個方向最多連走幾步：第 1 關 → 到頂（越小越不像樓梯；第一輪的樓梯是 4 步。
                                                   到頂改成 2 的話，加上「碰到甲與戊」和打斷「＝」要多空的層，16 層放不下，會常常放寬條件） */
    var BREAK_EXTRA = 3;                        /* V1.33 第二輪：為了打斷「＝」，橫線數最多可以比 RUNGS 多幾條（橫線少的前幾關才會用到） */
    var REVERSE = [2, 5];                       /* V1.33 第二輪：正確路線的方向至少要回頭幾次（往右變往左、往左變往右）：第 1 關 → 到頂 */
    var DECOY_NEAR = 4;                         /* V1.33 第二輪：其他橫線放在「路線隔壁那一縫」的機會是放在別處的幾倍（越大越貼著路線、干擾越多；1＝不特別貼近） */
    var GROUP_MAX = [8, 4];                     /* V1.33 第二輪：答案那一段上下相連最多幾層：第 1 關 → 到頂（太長＝隨便畫都對；前面的關卡橫線少，答案段本來就長） */
    var POS_EXTRA = 0;                          /* V1.33.2：為了讓答案落在抽到的位置（前／中／後），路線形狀「再多」放寬幾級（超過原本就有的放寬一級；每一級＝同方向多連走 1 步、少回頭 1 次）：
                                                   0＝不再多放寬（預設，全部 32／44／24%）、1＝37／34／29%、2＝33／33／34%（答案位置更平均，第 23 關起的「後段」多很多），但分別約 23%、27% 的題目會超過「放寬一級」、路線比較像樓梯。
                                                   你的 STAIR、REVERSE 本身影響更大：到頂 STAIR 3→4、REVERSE 5→3 也能讓位置平均（36／34／30%） */
    var SOL_GAP = 2;                            /* 玩家要畫的位置，跟它相接的兩條直線上，上下幾層以內不放其他橫線（2＝上下各空 1 層；1＝不特別空出來） */
    var TIME_S = [45, 90];                      /* 每關限時（秒）：第 1 關 → 到頂；V1.43.0 起從 30→60 延長成 45→90 */
    var NEED_FROM = [10, 20];                   /* V1.43.0：第 10 關起要畫 2 條橫線、第 20 關起要畫 3 條 */
    var EXTRA_RUNG_S = 25;                      /* 要畫的橫線每多一條，限時再多幾秒 */
    var TOUCH_X = 30;                           /* 手指按在直線的左右多遠以內，算按到那條直線（px） */
    var DRAG_MIN = 14;                          /* 往左右拖超過多遠，才決定要往哪邊畫（px） */
    var JOIN_FRAC = 0.8;                        /* 拖到隔壁直線的幾成距離，就算接上了 */
    var ROUTE_MS = [1500, 3200];                /* 評審動畫（畫出綠色虛線）的時間範圍 */
    var HOLD_MS = 2000;                         /* 動畫畫完後停多久才進下一關／結算 */
    var LABELS = ['甲', '乙', '丙', '丁', '戊', '己'];    /* 直線的名稱標籤（甲乙丙丁戊己），題目文字用 */

    /* ═══ 純函式（也給 Node 測試用）═══ */
    /* V1.33：出題的純函式搬到 js/ghostleg_core.js（鬼腳圖減一 也用同一套）；這裡帶入本款的參數 */
    var C = GhostlegCore({ COLS: COLS, ROWS: ROWS, X0: X0, DX: DX, Y_TOP: Y_TOP, Y_BOT: Y_BOT, SOL_GAP: SOL_GAP, DECOY_NEAR: DECOY_NEAR, BREAK_EXTRA: BREAK_EXTRA, AVOID_ENDS: AVOID_ENDS, art: { col: function () { return ART.col.apply(null, arguments); }, rung: function () { return ART.rung.apply(null, arguments); } } });
    var colX = C.colX, rowY = C.rowY, snapRow = C.snapRow, rungSet = C.rungSet, follow = C.follow, canPlace = C.canPlace, placements = C.placements, visitedCols = C.visitedCols, gapCounts = C.gapCounts, makeWalk = C.makeWalk, spreadRows = C.spreadRows, crowded = C.crowded, hideOf = C.hideOf, answerGroups = C.answerGroups, hardEnough = C.hardEnough, cancelPairs = C.cancelPairs, makesCancel = C.makesCancel, routeShape = C.routeShape, makeZigzag = C.makeZigzag, randomRows = C.randomRows, routeLength = C.routeLength, partialRoute = C.partialRoute, construct = C.construct;
    function rungCap() { return Math.floor(ROWS * DENSITY_MAX); }  /* Math.floor：無條件捨去成整數 */
    function rungCount(level) { return Math.min(rungCap(), Math.round(kit.ramp(level, RUNGS[0], RUNGS[1], RAMP_LEVELS))); }  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */
    function maxSolAt(level) { return Math.max(1, Math.round(kit.ramp(level, MAX_SOL[0], MAX_SOL[1], RAMP_LEVELS))); }  /* Math.round：四捨五入成整數 */
    /* 這一關要畫幾條橫線（1／2／3） */
    function needAt(level) { return level >= NEED_FROM[1] ? 3 : level >= NEED_FROM[0] ? 2 : 1; }
    function timeMs(level) { return Math.round((kit.ramp(level, TIME_S[0], TIME_S[1], RAMP_LEVELS) + EXTRA_RUNG_S * (needAt(level) - 1)) * 1000); }
    function visitAt(level) { return Math.round(kit.ramp(level, VISIT[0], VISIT[1], RAMP_LEVELS)); }
    function turnsAt(level) { return Math.round(kit.ramp(level, TURNS[0], TURNS[1], RAMP_LEVELS)); }
    function hideAt(level) { return { b: Math.round(kit.ramp(level, HIDE_BEFORE[0], HIDE_BEFORE[1], RAMP_LEVELS)), a: Math.round(kit.ramp(level, HIDE_AFTER[0], HIDE_AFTER[1], RAMP_LEVELS)) }; }
    function groupMaxAt(level) { return Math.round(kit.ramp(level, GROUP_MAX[0], GROUP_MAX[1], RAMP_LEVELS)); }
    function stairAt(level) { return Math.round(kit.ramp(level, STAIR[0], STAIR[1], RAMP_LEVELS)); }
    function revAt(level) { return Math.round(kit.ramp(level, REVERSE[0], REVERSE[1], RAMP_LEVELS)); }
    /* 試著出一題（先定路線、再撒橫線）：n＝現有橫線數，limit＝答案區段數上限，vNeed＝正確路線至少經過幾條直線，
       hide＝每一種答案前後「合計」至少藏幾個轉彎（V1.33.2：以前是前後各至少 hb、ha 個），sweep＝路線要不要碰到甲與戊，sh＝{ stair, rev, turns } 路線的之字形條件（turns＝至少轉幾次彎）；
       start＝起點（由 makeLevel 先平均地隨機決定）；u＝答案在正確路線上的相對位置（0～1，由 makeLevel 每一題只抽一次，見 core 的 answerIndex），pos＝true 時答案一定要落在 u 那一段（前／中／後）；失敗回傳 null */
    function buildLevel(level, start, n, limit, vNeed, hide, sweep, sh, u, pos, rand) {
        var cst = construct({ start: start, n: n, vNeed: vNeed, sweep: sweep, minTurns: Math.max(sh.turns, hide + 1), stair: sh.stair, rev: sh.rev, u: u, pos: pos }, rand);
        if (!cst) return null;
        var rungs = cst.rungs, sol = cst.sol, target = cst.target, walk = cst.walk;
        var cc = gapCounts(rungs);
        if (Math.max.apply(null, cc) - Math.min.apply(null, cc) > 1) return null;                    /* 各縫的橫線數最多差 1 條（便宜的檢查，放在最前面：九成以上的失敗都卡在這裡，不用再往下做耗時的窮舉） */
        var f0 = follow(rungs, start), full = rungs.concat([sol]), f1 = follow(full, start);
        if (f1.end !== target || target === f0.end || visitedCols(full, start).length < vNeed) return null;
        var sols = placements(rungs, start).filter(function (p) { return p.end === target; }).map(function (p) { return { row: p.row, col: p.col }; });  /* filter：留下符合條件的元素，回傳新陣列 */
        var groups = answerGroups(sols);
        if (!sols.length || groups.length > limit || groups.some(function (gr) { return gr.to - gr.from + 1 > groupMaxAt(level); })) return null;  /* some：陣列裡「只要有一個」元素符合條件就回傳 true */
        if (crowded(rungs, sol.row, sol.col) || !sols.some(function (p) { return p.row === sol.row && p.col === sol.col; })) return null;      /* 原本設計的那個位置（上下留白）一定要在解答裡 */
        if (!sols.every(function (p) { return hardEnough(rungs, start, target, p, hide); })) return null;   /* 每一種畫對的位置都不碰起點終點的直線、前後合計藏得夠深（不能留一個容易找的） */
        if (cancelPairs(rungs) || sols.some(function (p) { return makesCancel(rungs, p.row, p.col); })) return null;   /* 題目沒有「＝」；每一種答案畫上去也不會變成「＝」 */
        return { rungs: rungs, start: start, target: target, end0: f0.end, solutions: sols, sol: sol, sweep: !!sweep, hide: hideOf(rungs, start, sol), shape: routeShape(walk), turn: cst.sj, turns: walk.length - 1 };
    }
    /* 出題：回傳 { rungs, start, target（終點欄）, end0（現有橫線走到的欄）, solutions: [{row, col}], sol, sweep, hide, shape, turn, turns }。
       target ≠ end0（現有的線走不到終點）；答案區段數在 1～maxSolAt(level) 之間、每段最多 GROUP_MAX 層；正確路線經過 visitAt(level) 條以上的直線；
       每一種畫對的位置都不碰起點、終點的直線，前後「合計」藏 hideAt(level) 的 b＋a 個以上的轉彎（V1.33.2）；路線是之字形（stairAt、revAt）；第 SWEEP_FROM 關起碰到甲與戊。
       V1.33.2：答案是正確路線上的第幾個轉彎（回傳的 turn／turns），每一題平均地隨機挑（u 一題只抽一次，失敗重蓋也不換），所以答案會出現在路線的前段、中段、後段。
       橫線數先照參數試，找不到才逐步放寬（答案區段數、經過的直線數，最後才放寬藏的深度與之字形）；真的放不下才一條一條少放。 */
    var TRIES_STAGE = 60, TRIES_OTHER = 40, GEN_BUDGET_MS = 400;
    /* V1.33.1：參數調太大（例如 TURNS、HIDE_BEFORE、HIDE_AFTER 都 ≥ 5），16 層根本放不下——以前會試很久之後退回「只有 1 條橫線」的保底題。
       現在先把要求壓到放得下的範圍：路線至少要轉 max(TURNS, 前＋後＋1) 次彎；從要求的次數開始往下試「每一個起點都做得出這麼多次彎的之字形路線嗎」
       （用固定的亂數種子試，不影響出題的亂數；每一關只算一次、記起來），找到做得出來的就用它。
       V1.33.2：答案前後藏的轉彎改成「合計」（前＋後＝路線轉彎數 − 1），壓下來時合計最多只能是「做得出來的轉彎數 − 1」。
       放得下的參數完全不受影響。回傳 { turns（至少轉幾次彎）, hide（前後合計至少藏幾個轉彎）} */
    var fitCache = {};
    /* 固定種子的亂數（mulberry32）：fitPlan、walkPossible 試路線用，不影響出題的亂數（同一個種子永遠走出同一串數字） */
    function fixedRand(seed) {
        return function () {
            seed = (seed + 0x6D2B79F5) | 0; var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }
    function hasAnswer(w) { return C.answerIndex(0.5, w) >= 0; }                 /* 路線上有沒有轉彎能當答案（給 makeZigzag 的 accept 用） */
    function fitPlan(level, rev) {
        if (fitCache[level]) return fitCache[level];
        var hd = hideAt(level), stair = stairAt(level), sweep = level >= SWEEP_FROM, v = visitAt(level), n = rungCount(level);
        var prng = fixedRand(12345 + level);
        var want = Math.max(turnsAt(level), hd.b + hd.a + 1), plan = null;
        for (var m = want; m >= 3 && !plan; m--) {
            /* 每一個起點都要做得出來（原本的之字形條件、或放寬一級＝makeLevel 的第 4 級：同方向多走 1 步、少回頭 1 次，都算）——
               只挑「勉強放得下」的長度的話，只有從最左、最右出發才做得出來，起點就變成線索了。
               路線上要有一個轉彎能當答案（不碰起點、終點的直線）；挑哪一個由每一題抽到的 u 決定（見 core 的 answerIndex），這裡只要確定有 */
            var okAll = true;
            for (var s0 = 0; s0 < COLS && okAll; s0++) {
                var okS = false;
                for (var i = 0; i < 16 && !okS; i++) {
                    okS = !!(makeZigzag(s0, v, sweep, m, stair, rev, Math.min(ROWS - 2, n + 1), prng, hasAnswer) ||
                        makeZigzag(s0, v - 1, sweep, m, stair + 1, Math.max(1, rev - 1), Math.min(ROWS - 2, n + 1), prng, hasAnswer));
                }
                okAll = okS;
            }
            if (okAll) plan = { turns: Math.min(turnsAt(level), m), hide: Math.min(hd.b + hd.a, m - 1) };
        }
        return (fitCache[level] = plan || { turns: 3, hide: 2 });
    }
    /* 這一級的條件（S）下，這個起點走得出路線嗎？——便宜的探路（只試之字形路線，不蓋整張圖），做不出來就整級跳過，不用把這一級的幾百次嘗試用完。
       S.pos＝true 時，路線還要讓答案落在 u 抽到的那一段。用固定的亂數種子，不影響出題的亂數 */
    function walkPossible(level, S, start, n, sweep, u) {
        var prng = fixedRand(9000 + level * 7 + start), third = Math.min(2, Math.floor(u * 3));
        var acc = function (w) { var k = C.answerIndex(u, w); return k >= 0 && (!S.pos || C.answerThird(k, w.length - 1) === third); };
        for (var i = 0; i < 3; i++) {
            if (makeZigzag(start, Math.max(2, S.v), sweep, Math.max(S.sh.turns, S.hide + 1), S.sh.stair, S.sh.rev, Math.min(ROWS - 2, n + 1), prng, acc)) return true;
        }
        return false;
    }
    /* V1.33.2 的出題順序：起點（平均）和答案位置 u（平均）都是一題一次抽好，之後不換。
       先照「答案一定要落在 u 抽到的那一段（前／中／後）」一級一級放寬（答案區段數、經過的直線數，最後才放寬藏的深度與之字形，都只放寬一級）；
       這樣還是做不出來（有些起點在你的參數下合規的路線只有寥寥幾條，答案位置被路線形狀限制住），才不管位置，再從最嚴格的那一級重來一次。
       都不行才換別的起點，最後是最寬鬆的一級。 */
    function makeLevel(level, rand) {
        rand = rand || Math.random;                     /* 沒有傳亂數函式就用 Math.random（測試時可以傳固定的亂數，結果才能重現） */
        var limit = maxSolAt(level), want = rungCount(level), v0 = visitAt(level), sweep = level >= SWEEP_FROM, t0 = Date.now();  /* Date.now()：現在的時間（毫秒），拿來算「經過了多久」 */
        var sh = { stair: stairAt(level), rev: revAt(level) }, fit = fitPlan(level, sh.rev), hide = fit.hide;
        sh.turns = fit.turns;
        var rel = { stair: sh.stair + 1, rev: Math.max(1, sh.rev - 1), turns: sh.turns };      /* 放寬一級的路線形狀：同方向多走 1 步、少回頭 1 次 */
        var u = rand();                                                            /* 答案在正確路線上的位置（0～1）：一題只抽一次，失敗重蓋也不換，不然「好蓋的位置」會比較常被留下來 */
        var start = kit.randInt(0, COLS - 1, rand);                                /* 起點先決定（平均分布），再出題；做不出來就放寬條件，不換起點（換起點會讓起點偏向甲、戊） */
        var base = [
            { v: v0, lim: limit, hide: hide, sh: sh, n: 250 },
            { v: v0, lim: limit + 1, hide: hide, sh: sh, n: TRIES_STAGE },
            { v: v0 - 1, lim: limit + 2, hide: hide, sh: sh, n: TRIES_STAGE },
            { v: v0 - 1, lim: limit + 3, hide: Math.max(2, hide - 2), sh: rel, n: TRIES_STAGE }
        ];
        var stages = base.map(function (s) { return Object.assign({ pos: true }, s); });  /* map：把陣列的每個元素轉換成別的東西，回傳新陣列 */
        for (var ex = 1; ex <= POS_EXTRA; ex++) {                                  /* POS_EXTRA：為了答案位置，路線形狀再多放寬幾級（只在「答案要落在抽到的那一段」的這一輪用） */
            stages.push({ v: v0 - 1, lim: limit + 3, hide: Math.max(2, hide - 2), sh: { stair: sh.stair + 1 + ex, rev: Math.max(1, sh.rev - 1 - ex), turns: sh.turns }, n: TRIES_STAGE, pos: true });
        }
        stages = stages.concat(base.map(function (s) { return Object.assign({ pos: false }, s); }));
        /* 橫線數：先試剛好 want 條；做不出來先試多 1 條（各縫的橫線數最多差 1 條，want 剛好是縫數的倍數時一定要每縫一樣多，很難湊；多 1 條就好湊多了），再一條一條少放 */
        var counts = [want, want + 1];
        for (var dn = 1; dn <= 14 && want - dn >= 1; dn++) counts.push(want - dn);
        for (var ci = 0; ci < counts.length; ci++) {
            var nn = counts[ci];
            for (var st = 0; st < stages.length; st++) {
                var S = stages[st];
                if (Date.now() - t0 > GEN_BUDGET_MS) { ci = counts.length; break; }    /* 花太久了：直接跳到下面最寬鬆的條件 */
                if (!walkPossible(level, S, start, nn, sweep, u)) continue;
                for (var tries = 0; tries < S.n; tries++) {
                    if (Date.now() - t0 > GEN_BUDGET_MS) { ci = counts.length; st = stages.length; break; }
                    var lv = buildLevel(level, start, nn, S.lim, Math.max(2, S.v), S.hide, sweep, S.sh, u, S.pos, rand);
                    if (lv) return lv;
                }
            }
        }
        var others = []; for (var c0 = 0; c0 < COLS; c0++) if (c0 !== start) others.push(c0);
        others = kit.shuffle(others, rand);             /* kit.shuffle(陣列, rand)：把陣列隨機洗牌，回傳新陣列（不會動到原本的） */
        for (var s2 = 0; s2 < others.length; s2++) for (var t2 = 0; t2 < TRIES_STAGE; t2++) {       /* 這個起點真的出不了題：換別的起點再試 */
            if (Date.now() - t0 > GEN_BUDGET_MS) break;
            var lv2 = buildLevel(level, others[s2], want, limit + 3, Math.max(2, v0 - 1), Math.max(2, hide - 2), sweep, rel, u, false, rand);
            if (lv2) return lv2;
        }
        /* V1.33.1：最寬鬆的條件（前後合計藏 2 個轉彎、回頭 1 次、不必碰兩邊、少一點轉彎）——還是一張完整的圖，不會退回只有 1 條橫線 */
        var easy = { stair: sh.stair + 2, rev: 1, turns: Math.min(sh.turns, 6) };
        for (var e = 0; e < 400; e++) {
            var lv3 = buildLevel(level, kit.randInt(0, COLS - 1, rand), Math.max(1, want - (e % 6)), limit + 3, 2, 2, false, easy, u, false, rand);  /* kit.randInt(最小, 最大, rand)：隨機整數（含最小與最大） */
            if (lv3) return lv3;
        }
        var r0 = [{ row: 4, col: 2 }], f0 = follow(r0, 0);                          /* 保底：很簡單的一題（現有 1 條橫線，把起點接到隔壁） */
        return { rungs: r0, start: 0, target: 1, end0: f0.end, sol: { row: 4, col: 0 }, sweep: false, hide: { before: 0, after: 0 }, shape: { maxRun: 1, rev: 0 }, turn: 0, turns: 1, solutions: placements(r0, 0).filter(function (p) { return p.end === 1; }).map(function (p) { return { row: p.row, col: p.col }; }) };
    }
    /* 從 start 走下去，走過哪些橫線（依序，每條 { row, col }） */
    function routeRungs(rungs, start) {
        var s = rungSet(rungs), col = start, out = [];
        for (var r = 0; r < ROWS; r++) {
            if (s[r + ',' + col]) { out.push({ row: r, col: col }); col++; }
            else if (s[r + ',' + (col - 1)]) { out.push({ row: r, col: col - 1 }); col--; }
        }
        return out;
    }
    /* 一定要畫滿 need 條才走得到終點嗎：不畫、畫 1 條、（need＝3 時）畫任意 2 條，從 start 都走不到 target */
    function minimalNeed(rungs, start, target, need) {
        if (follow(rungs, start).end === target) return false;
        var singles = placements(rungs, start);
        if (singles.some(function (p) { return p.end === target; })) return false;
        if (need >= 3) {
            for (var i = 0; i < singles.length; i++) {
                var r1 = rungs.concat([{ row: singles[i].row, col: singles[i].col }]);
                if (placements(r1, start).some(function (p) { return p.end === target; })) return false;
            }
        }
        return true;
    }
    /* V1.43.0 出題：回傳跟 makeLevel 一樣的欄位，另外多 need（要畫幾條）、req（玩家要畫的設計答案，need 條）；
       need＝1 就是 makeLevel；need ≥ 2 時，q.solutions＝req，q.rungs 是拿掉「正確路線上的 need−1 條橫線」之後的圖 */
    function makePuzzle(level, rand) {
        rand = rand || Math.random;
        var need = needAt(level), base = null;
        if (need === 1) { base = makeLevel(level, rand); return Object.assign({}, base, { need: 1, req: [base.sol] }); }
        for (var t = 0; t < 80; t++) {
            base = makeLevel(level, rand);
            if (base.rungs.length < 2) continue;
            var sameAs = function (a, b) { return a.row === b.row && a.col === b.col; };
            var cand = routeRungs(base.rungs.concat([base.sol]), base.start).filter(function (g) { return !sameAs(g, base.sol); });
            if (cand.length < need - 1) continue;
            for (var k = 0; k < 14; k++) {
                var pick = kit.shuffle(cand, rand).slice(0, need - 1);
                var rungs2 = base.rungs.filter(function (g) { return !pick.some(function (p) { return sameAs(p, g); }); });
                if (!minimalNeed(rungs2, base.start, base.target, need)) continue;
                var req = [base.sol].concat(pick);
                return Object.assign({}, base, { rungs: rungs2, end0: follow(rungs2, base.start).end, need: need, req: req, solutions: req });
            }
        }
        return Object.assign({}, base, { need: 1, req: [base.sol] });          /* 保底（實測不會用到）：做不出來就當一般的一條橫線 */
    }
    /* 評審動畫花多久：路線越長越久（每 px 約 2.4 毫秒），夾在 ROUTE_MS 範圍內 */
    function routeMs(route) { return Math.round(kit.clamp(routeLength(route) * 2.4, ROUTE_MS[0], ROUTE_MS[1])); }  /* kit.clamp(值, 最小, 最大)：把數值限制在範圍內（太小就取最小、太大就取最大） */
    /* 答案區段的文字：「第 5～7 層的 乙～丙 之間」 */
    function groupText(g) { return '第 ' + (g.from + 1) + (g.to > g.from ? '～' + (g.to + 1) : '') + ' 層的 ' + LABELS[g.col] + '～' + LABELS[g.col + 1] + ' 之間'; }
    /* 結算畫面的評語：依成績回傳一句話 */
    function rating(n) {
        if (n >= 15) return '鬼腳圖大師！全部通關！';
        if (n >= 10) return '高手！';
        if (n >= 6) return '不錯喔！';
        if (n >= 3) return '再接再厲！';
        return '想一想橫線要畫在哪裡，再來一次！';
    }

    /* mount：選單按下這款遊戲時會呼叫它。把「闖關」的流程（第幾關、過關、失敗、結算、最佳紀錄）交給共用骨架 kit.run，我們只提供 setup（每一關怎麼畫）、rating（評語）等小零件。 */
    function mount(root, ctx) {
        /* V1.28 起鬼腳圖整個改玩法（畫一條橫線把起點接到終點；以前是手指沿線描），舊版的最佳紀錄不能比：第一次進來清掉（只清一次） */
        Reaction.migrateBest(ID, function () { return null; }, '.v128');
        kit.run(root, ctx, {
            id: ID, G: G, maxLevel: RAMP_LEVELS, goodAt: 5,
            steps: true, stageClass: 'ghostleg-stage',
            numText: function (v) { return v + ' 關'; },
            rating: rating,
            lines: function (S) { return ['通過 ' + S.cleared + ' 關']; },
            setup: setup
        });
    }

    /* setup(api)：每一關開始時呼叫一次，負責出題並把這一關的畫面建出來。api 是共用骨架給的工具：api.stage（這一關的畫面容器）、api.level（第幾關）、
       api.after（延遲執行，換關後自動作廢）、api.timer（倒數計時）、api.pass／api.fail（過關／失敗）。 */
    function setup(api) {
        var stage = api.stage, level = api.level, my = api.my;
        var q = makePuzzle(level, api.rand), NEED = q.need;
        api.info = q;                                   /* 把這一關的題目資料掛在 api.info，測試與 debug 用（玩家看不到） */
        console.log('[鬼腳圖] 第 ' + level + ' 關：現有橫線 ' + q.rungs.length + ' 條；起點 ' + LABELS[q.start] + '、終點 ' + (q.target + 1) + '（現有的線走到 ' + (q.end0 + 1) + '）；答案 ' + answerGroups(q.solutions).length + ' 段：' + answerGroups(q.solutions).map(groupText).join('、') + '；正確路線經過 ' + visitedCols(q.rungs.concat([q.solutions[0]]), q.start).map(function (x) { return LABELS[x]; }).join('') + '；答案是正確路線的第 ' + (q.turn + 1) + '／' + q.turns + ' 個轉彎（前後藏了 ' + q.hide.before + '、' + q.hide.after + ' 個）' + '；路線同方向最多連走 ' + q.shape.maxRun + ' 步、回頭 ' + q.shape.rev + ' 次' + (q.sweep ? '、碰到甲與戊' : '') + '；各縫橫線數 ' + gapCounts(q.rungs).join(',') + '；要畫 ' + NEED + ' 條；限時 ' + timeMs(level) + ' ms');  /* 在瀏覽器主控台（按 F12）印出這一關的出題內容，方便除錯與驗證 */

        /* 畫出整張圖（js/ghostleg_core.js 的 drawBoard，「鬼腳圖減一」也用同一個，外觀一樣） */
        var board = C.drawBoard(stage, q, LABELS, NEED > 1 ? '走不到終點！要畫 ' + NEED + ' 條橫線：按住直線往旁邊拖，原處再畫一次＝刪掉' : '照現有的線走不到終點！按住一條直線、往旁邊拖，畫上一條橫線');
        var gUser = board.gUser, gRoute = board.gRoute, gHint = board.gHint, endBoxes = board.endBoxes, msg = board.msg;

        /* 操作提示（只在第一次進遊戲時）：鉛筆圖示在「正確位置」畫出一條藍色水平橫線，重複播放（沒有手指圖示）；玩家一按下去就消失 */
        var hintOn = false, pencil = null;
        if (level === 1 && kit.once('ghostleg.hint') && q.solutions.length) {  /* kit.once(key)：同一個頁面只有第一次回傳 true（用來讓提示只出現一次） */
            var sol = q.solutions[0], hy = rowY(sol.row), hx1 = colX(sol.col), hx2 = colX(sol.col + 1);
            var hl = kit.svg('path', { d: leafD(hx1, hx1, hy), 'class': 'ghostleg-user ghostleg-user--hint' }, gHint);
            pencil = h('div', { 'class': 'ghostleg-pencil', text: String.fromCodePoint(0x270F) + String.fromCodePoint(0xFE0F) });
            stage.appendChild(pencil);                  /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
            hintOn = true;
            var t0h = performance.now();                /* performance.now()：高精度的時間（毫秒），計時用 */
            my.loop(function (now) {                    /* my.loop(函式)：每個畫面更新（約每秒 60 次）就執行一次函式；函式回傳 false 就停止 */
                if (!hintOn) return false;
                var p = ((now - t0h) % 2400) / 2400, e = Math.min(1, p / 0.7);
                var x2 = hx1 + (hx2 - hx1) * e;
                hl.setAttribute('d', leafD(hx1, x2, hy)); hl.setAttribute('opacity', p > 0.9 ? Math.max(0, (1 - p) / 0.1) : 1);
                pencil.style.left = (x2 - 6) + 'px'; pencil.style.top = (hy - 34) + 'px';
            });
        }
        function hideHint() { hintOn = false; if (pencil) { if (pencil.parentNode) pencil.parentNode.removeChild(pencil); pencil = null; } while (gHint.firstChild) gHint.removeChild(gHint.firstChild); }

        /* 畫橫線：按住某一條直線 → 往左或往右拖到相鄰的直線 → 畫上一條粗藍線（貼齊最近的一層）；拖到一半放開＝取消 */
        var drag = null, locked = false, placed = [];                  /* placed：玩家畫的橫線 [{ row, col, line（SVG 元素） }]，最多 NEED 條 */
        function colAt(x, y) {
            if (y < Y_TOP - 6 || y > Y_BOT + 6) return -1;
            var best = -1, bd = 1e9;
            for (var k = 0; k < COLS; k++) { var d = Math.abs(x - colX(k)); if (d < bd) { bd = d; best = k; } }  /* Math.abs：取絕對值（去掉負號） */
            return bd <= TOUCH_X ? best : -1;
        }
        stage.addEventListener('pointerdown', function (e) {  /* 指標事件（pointer）：手指與滑鼠通用，分成按下、移動、放開三種 */
            if (api.over || locked || drag) return;
            var p = kit.localPt(e, stage), col = colAt(p.x, p.y);
            if (col < 0) return;
            e.preventDefault();                         /* preventDefault：取消瀏覽器的預設動作（例如拖曳時的捲動、文字選取） */
            try { stage.setPointerCapture(e.pointerId); } catch (err) { }  /* setPointerCapture：手指移出元素範圍後，仍然持續收到這個元素的移動事件（拖曳才不會中斷） */
            hideHint();
            drag = { id: e.pointerId, col: col, row: snapRow(p.y), x0: p.x, dir: 0, line: null };
        });
        stage.addEventListener('pointermove', function (e) {
            if (!drag || e.pointerId !== drag.id || locked) return;
            var p = kit.localPt(e, stage), dx = p.x - drag.x0;
            if (!drag.dir) {
                if (Math.abs(dx) < DRAG_MIN) return;
                var dir = dx > 0 ? 1 : -1, nb = drag.col + dir;
                if (nb < 0 || nb > COLS - 1) return;                       /* 那一邊沒有直線 */
                drag.dir = dir;
                var y = rowY(drag.row);
                drag.line = kit.svg('path', { d: leafD(colX(drag.col), colX(drag.col), y), 'class': 'ghostleg-user' }, gUser);
            }
            var from = colX(drag.col), to = colX(drag.col + drag.dir), f = kit.clamp((p.x - from) / (to - from), 0, 1);
            drag.line.setAttribute('d', leafD(from, from + (to - from) * f, rowY(drag.row)));
            if (f >= JOIN_FRAC) { var d0 = drag; drag = null; commit(d0); }
        });
        function up(e) {
            if (!drag || e.pointerId !== drag.id) return;
            if (drag.line) gUser.removeChild(drag.line);                   /* 沒拖到隔壁的直線：取消，可以重畫 */
            drag = null;
        }
        stage.addEventListener('pointerup', up);
        stage.addEventListener('pointercancel', up);

        function flash(text) { msg.textContent = text; }  /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
        /* 熊貓：作答時一直坐在起點上（蓋住起點的方框沒關係，玩家意見 2026-12），搭好之後沿著路線走回地面 */
        var panda = null;
        if (window.Skin) {
            Skin.fx().clear();
            panda = { el: kit.svg('g', { 'class': 'ghostleg-panda' }, board.svg), face: {} };
            ['idle', 'happy', 'cry'].forEach(function (m) { panda.face[m] = Skin.img(panda.el, 'ghostleg-panda-' + m, -26, -29, 52, 56, pandaArt(m), 3); });
            panda.mood = function (m) { for (var k in panda.face) panda.face[k].style.display = k === m ? '' : 'none'; };
            panda.to = function (x, y, a) { panda.el.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + (a || 0).toFixed(1) + ')'); };
            var rest = function (hop) { panda.to(colX(q.start), Y_TOP - 28 - (hop || 0), 0); };     /* 坐在起點上；hop＝往上跳幾 px */
            panda.mood('idle'); rest();
            /* 開場示範：起點的熊貓跳兩下，綠色終點冒出一圈圈光（只告訴玩家從哪到哪） */
            Skin.intro(my, 'ghostleg', 350, function (fx) {
                fx.play(2300, function (x, p, t) { if (drag || placed.length || locked) { if (!locked) rest(); return false; } rest(p < 0.96 ? Math.abs(Math.sin(t / 190)) * 9 : 0); var o = Skin.sv(board.svg), ex = o.x + colX(q.target) * o.k, ey = o.y + (Y_BOT + 30) * o.k, a = Math.min(1, p * 10) * (p > 0.88 ? (1 - p) / 0.12 : 1); x.globalAlpha = a; for (var i = 0; i < 3; i++) { var u = (p * 2.6 + i / 3) % 1; x.globalAlpha = a * (1 - u); Skin.rr(x, ex - 24 - u * 16, ey - 24 - u * 16, 48 + u * 32, 48 + u * 32, 10 + u * 6); x.strokeStyle = '#2f9e4f'; x.lineWidth = 5 * (1 - u) + 1; x.stroke(); } });
            });
        }
        function syncSteps() { api.steps(NEED, Math.max(0, NEED - placed.length)); }       /* 步數倒數橫條：還要畫幾條橫線（畫一條少一格，刪掉一條加回一格） */
        syncSteps();
        function progressText() { return NEED > 1 ? '已畫 ' + placed.length + '／' + NEED + ' 條（畫在同一條橫線上再畫一次＝刪掉它）' : ''; }
        function commit(d) {
            var col = Math.min(d.col, d.col + d.dir), row = d.row;
            /* V1.43.0：畫在自己已經畫過的橫線上（同一層、同一個位置）＝把那一條刪掉 */
            for (var i = 0; i < placed.length; i++) if (placed[i].row === row && placed[i].col === col) {
                gUser.removeChild(d.line); gUser.removeChild(placed[i].line); placed.splice(i, 1); syncSteps();
                Sfx.play('click'); flash(progressText());  /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
                return;
            }
            if (!canPlace(q.rungs.concat(placed), row, col)) {             /* 那一層那個位置已經有橫線（或緊鄰）：不算，請換個位置 */
                gUser.removeChild(d.line); Sfx.play('bad');
                flash('那裡已經有橫線了，換個位置畫');
                return;
            }
            var y = rowY(row);
            d.line.setAttribute('d', leafD(colX(d.col), colX(d.col + d.dir), y));
            if (window.Skin) { var o = Skin.sv(board.svg); [colX(col), colX(col + 1)].forEach(function (px) { Skin.fx().burst('leaf', o.x + px * o.k, o.y + y * o.k, { n: 6, cs: ['#79b356', '#b7dd84'], s: [7, 12], v: [60, 190], g: 240, life: [0.5, 1] }); }); }          // 竹葉搭上去：兩端抖落幾片小葉
            placed.push({ row: row, col: col, line: d.line }); syncSteps();
            Sfx.play('click');
            if (placed.length < NEED) { flash(progressText()); return; }       /* 還沒畫滿：繼續畫 */
            locked = true; api.stopTimer();
            msg.textContent = '';
            judge();
        }
        /* 評審動畫：從起點開始畫出一條綠色粗虛線，經過每個轉折點，看看最後能不能抵達終點 */
        function judge() {
            var f = follow(q.rungs.concat(placed.map(function (p) { return { row: p.row, col: p.col }; })), q.start), ms = routeMs(f.route), total = routeLength(f.route);
            var line = kit.svg('polyline', { points: '', 'class': 'ghostleg-route' }, gRoute);
            my.tween(ms, function (e) {                 /* my.tween(毫秒, 函式)：動畫補間：在這段時間內，函式每一幀會收到 0→1 的進度 */
                var pr = partialRoute(f.route, total * e);
            line.setAttribute('points', pr.map(function (p) { return p.x.toFixed(1) + ',' + p.y.toFixed(1); }).join(' '));
            if (panda) { var hd = pr[pr.length - 1]; panda.el.style.display = ''; panda.to(hd.x, hd.y, Math.sin(e * total / 13) * 9); }          // 熊貓走在路線最前面
            }, kit.linear).then(function () {
                var win = f.end === q.target;
                C.markEnds(board, f.end, q.target);
                Sfx.play(win ? 'ok' : 'bad');
            if (panda) {                                                  // 到地面：對了＝開心跳、竹葉和星星；錯了＝哭
                var ex = colX(f.end), o = Skin.sv(board.svg), X = o.x + ex * o.k, Y = o.y + (Y_BOT + 20) * o.k, fx = Skin.fx(); panda.mood(win ? 'happy' : 'cry'); lion(win, X);
                if (win) { my.tween(HOLD_MS - 200, function (e) { panda.to(ex, Y_BOT + 26 - Math.abs(Math.sin(e * Math.PI * 4)) * 34 * (1 - e * 0.5), 0); }, kit.linear); fx.burst('star', X, Y, { n: 20, cs: ['#ffd84d', '#ffffff', '#9fd36a'], s: [8, 15], v: [160, 440], life: [0.8, 1.5] }); fx.rain('leaf', { n: 34, cs: ['#79b356', '#a8d275', '#5b9a42'], s: [9, 16] }); }
                else { my.tween(500, function (e) { panda.to(ex, Y_BOT + 26 * e, 0); }, kit.easeInQuad); fx.burst('drop', X, Y, { n: 16, cs: ['#8fd0f2', '#bfe6fa'], s: [6, 10], v: [90, 230], ang: -Math.PI / 2, spread: 2.2, life: [0.7, 1.2] }); }
            }
                api.after(HOLD_MS, function () {        /* api.after(毫秒, 函式)：過幾毫秒再執行；這一關結束後會自動作廢（不會跑到下一關去） */
                    if (win) api.pass({ delay: 0 });    /* api.pass({ delay })：宣告「過關」，delay 毫秒後進下一關（最後一關則進結算） */
                    else api.fail({ delay: 0, lines: [NEED > 1 ? '這 ' + NEED + ' 條橫線畫在這裡，會走到終點 ' + (f.end + 1) + '，不是綠色的終點 ' + (q.target + 1) : '這條橫線畫在這裡，會走到終點 ' + (f.end + 1) + '，不是綠色的終點 ' + (q.target + 1), '只有一次機會，要想清楚橫線畫在哪一層、哪兩條直線之間'] });  /* api.fail({ delay, lines })：宣告「失敗」，delay 毫秒後進結算畫面，lines 是結算要多寫的說明行 */
                });
            });
        }
        api.timer(timeMs(level), function () {          /* 開始倒數（畫面上方的時間條）：時間到就呼叫後面那個函式 */
            hideHint(); locked = true;
            if (drag && drag.line) gUser.removeChild(drag.line);
            drag = null;
            msg.textContent = '';
            api.fail({ delay: 600, lines: ['時間到了', '答案：' + answerGroups(q.solutions).slice(0, 3).map(groupText).join('、')] });
        });

        /* 驗證用：用真的 PointerEvent 畫一條橫線（往右拖到隔壁的直線） */
        function fire(type, x, y) {
            var r = stage.getBoundingClientRect(), sc = r.width / (stage.clientWidth || r.width);  /* getBoundingClientRect：取得元素在螢幕上的位置與大小（算點擊位置、版面用） */
            stage.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 9, clientX: r.left + x * sc, clientY: r.top + y * sc }));
        }
        function drawAt(row, col, dir) {
            var y = rowY(row), a = colX(dir > 0 ? col : col + 1), b = colX(dir > 0 ? col + 1 : col);
            fire('pointerdown', a, y);
            for (var k = 1; k <= 10; k++) fire('pointermove', a + (b - a) * k / 10, y);
            fire('pointerup', b, y);
        }
        /* 給測試／debug 用：api.solve 自動走出正解、api.wrong 故意走錯一步、api.state 回報目前狀態（瀏覽器自動測試會呼叫它們，玩家用不到）。 */
        api.solve = function () { q.req.forEach(function (s) { drawAt(s.row, s.col, 1); }); };  /* forEach：對陣列的每個元素各做一次 */
        api.wrong = function () {
            /* 畫滿 NEED 條、而且走不到終點：每一條都挑「畫上去之後終點不對」的位置（畫得滿就好，走不到終點由 minimalNeed 保證不到 NEED 條時成立） */
            for (var k = 0; k < NEED; k++) {
                var cur = q.rungs.concat(placed.map(function (p) { return { row: p.row, col: p.col }; }));
                var bad = placements(cur, q.start).filter(function (p) { return p.end !== q.target; })[0];
                if (bad) drawAt(bad.row, bad.col, 1);
            }
        };
        api.draw = drawAt;
    }

    /* ═══ 主題外觀（V1.73）：竹林架竹葉 ═══ 直線是竹竿、橫線是細長的竹葉；熊貓從起點沿著路線爬回地面。 */
    var SKIN = {
        ink: 'dark', flat: true,
        bg: function (x, W, H) {
            var S = Skin; x.fillStyle = '#f5f9e4'; x.fillRect(0, 0, W, H);
            x.fillStyle = '#ebf3d2'; [[30, 16], [130, 12], [222, 18], [330, 12], [430, 16]].forEach(function (q) { x.fillRect(q[0], 0, q[1], H); });          // 遠方的竹子：很淡的直條
            S.side(function () { S.grass(x, 0, H - 109, W, '#6fae4c', 12, 3); x.beginPath(); x.rect(-4, H - 112, W + 8, 120); S.box(x, '#e6bd85', 5); });          // 地面：配角
        }
    };
    function bambooArt(x, w, hh) { var S = Skin; S.rr(x, 1.5, 1.5, w - 3, hh - 3, 4); S.box(x, '#a5d65e', 2.8); for (var y = 25; y < hh; y += 56) S.line(x, [[1.5, y], [w - 1.5, y]], S.INK, 2.4, 'butt'); }
    /* 細長的竹葉（橫著，兩頭尖）；h 是厚度 */
    function leafArt(c) { return function (x, w, hh) { var S = Skin, m = hh / 2; x.beginPath(); x.moveTo(2, m); x.bezierCurveTo(w * 0.22, 0, w * 0.62, 0.5, w - 2, m); x.bezierCurveTo(w * 0.62, hh - 0.5, w * 0.22, hh, 2, m); x.closePath(); S.box(x, c, 2.8); }; }
    var ART = {
        col: function (svg, cx, y0, y1) { Skin.img(svg, 'ghostleg-bamboo', cx - 6, y0 - 8, 12, y1 - y0 + 18, bambooArt, 3); },
        rung: function (svg, x1, x2, y, g) { var im = Skin.img(svg, 'ghostleg-leaf', x1 - 3, y - 6.5, x2 - x1 + 6, 13, leafArt('#3fa03c'), 3); if ((g.row + g.col) % 2) im.setAttribute('transform', 'translate(' + (x1 + x2) + ' 0) scale(-1 1)'); }
    };
    /* 玩家畫的竹葉（形狀的 d 字串；從 x1 長到 x2） */
    function leafD(x1, x2, y) { var w = x2 - x1, t = 9 * Math.min(1, Math.abs(w) / 30); return 'M' + x1 + ' ' + y + ' C' + (x1 + w * 0.22).toFixed(1) + ' ' + (y - t * 1.3).toFixed(1) + ' ' + (x1 + w * 0.62).toFixed(1) + ' ' + (y - t).toFixed(1) + ' ' + x2.toFixed(1) + ' ' + y + ' C' + (x1 + w * 0.62).toFixed(1) + ' ' + (y + t).toFixed(1) + ' ' + (x1 + w * 0.22).toFixed(1) + ' ' + (y + t * 1.3).toFixed(1) + ' ' + x1 + ' ' + y + ' Z'; }
    function pandaArt(m) { return function (x) { Skin.cast.panda(x, 26, 29, 0.56, { mood: m, t: 330 }); }; }
    /* 吉祥物舞獅：站在下面的地上，跟走到終點的熊貓分開兩邊 */
    function lion(pass, X) {
        if (!window.Skin || !window.Mascot) return;
        var fx = Skin.fx(); Reaction.kit.ownLion(fx, { x: X < 250 ? 400 : 100, y: fx.H - 2, h: 128, moods: ['yeah'] });
    }
    /* ═══ 主題外觀結束 ═══ */

    /* 遊戲登記資料：id 代號、name 選單上的名稱、rule 玩法說明（**包起來的是粗體重點）、mount 進場函式、score 成績規格、test 給單元測試用的內部函式。 */
    var G = {
        skin: SKIN,                       // 主題外觀（背景與文字顏色；js/skin.js）
        id: ID,
        name: '鬼腳圖',
        rule: '這是台灣童玩「阿彌陀佛」。上方有綠色的起點，下方有綠色的終點，但照著現有的橫線走，**從起點到不了終點**。請你**按住一條直線，往左或往右拖到隔壁的直線，畫上一條橫線**，讓起點接到終點。**第 10 關起要畫 2 條、第 20 關起要畫 3 條才走得到**；畫錯了，在同一條橫線上再畫一次就會刪掉它。**只有一次機會**，畫滿之後會從起點開始一路走下去，遇到橫線就轉彎，看能不能走到終點。',
        mount: mount,
        score: SCORE,
        test: { makePuzzle: makePuzzle, needAt: needAt, routeRungs: routeRungs, minimalNeed: minimalNeed, NEED_FROM: NEED_FROM, EXTRA_RUNG_S: EXTRA_RUNG_S, colX: colX, rowY: rowY, snapRow: snapRow, rungCount: rungCount, rungCap: rungCap, DENSITY_MAX: DENSITY_MAX, maxSolAt: maxSolAt, timeMs: timeMs, follow: follow, canPlace: canPlace, visitAt: visitAt, turnsAt: turnsAt, visitedCols: visitedCols, gapCounts: gapCounts, makeWalk: makeWalk, makeZigzag: makeZigzag, cancelPairs: cancelPairs, makesCancel: makesCancel, randomRows: randomRows, routeShape: routeShape, stairAt: stairAt, revAt: revAt, fitPlan: fitPlan, groupMaxAt: groupMaxAt, answerGroups: answerGroups, groupText: groupText, hideOf: hideOf, hideAt: hideAt, hardEnough: hardEnough, answerIndex: C.answerIndex, answerOk: C.answerOk, answerThird: C.answerThird, walkPossible: walkPossible, construct: C.construct, spreadRows: spreadRows, crowded: crowded, placements: placements, makeLevel: makeLevel, routeLength: routeLength, partialRoute: partialRoute, routeMs: routeMs, rating: rating, COLS: COLS, ROWS: ROWS, RAMP_LEVELS: RAMP_LEVELS, Y_TOP: Y_TOP, Y_BOT: Y_BOT, RUNGS: RUNGS, MAX_SOL: MAX_SOL, VISIT: VISIT, TURNS: TURNS, SOL_GAP: SOL_GAP, HIDE_BEFORE: HIDE_BEFORE, HIDE_AFTER: HIDE_AFTER, AVOID_ENDS: AVOID_ENDS, SWEEP_FROM: SWEEP_FROM, BREAK_EXTRA: BREAK_EXTRA, STAIR: STAIR, REVERSE: REVERSE, DECOY_NEAR: DECOY_NEAR, GROUP_MAX: GROUP_MAX, POS_EXTRA: POS_EXTRA, TIME_S: TIME_S, HOLD_MS: HOLD_MS, ROUTE_MS: ROUTE_MS }
    };
    /* 把這款遊戲登記給選單（沒有這行，選單就看不到它） */
    Reaction.register(G);
})();
