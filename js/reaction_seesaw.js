/* ═══════════════════════════════════════════════════════════════════
   reaction_seesaw.js — 秒反應・蹺蹺板比重（企劃 257；V1.36.0 改成「真正的槓桿」：重量 × 離支點的距離）
   樣式：css/games/reaction_seesaw.css（這款專屬的 class 一律以「seesaw-」開頭；共用元件在 css/reaction_common.css）
   公園的蹺蹺板。**一開始動物們就已經坐在蹺蹺板上**（左右各幾隻，板子是歪的）。玩家要**把動物拖到板子上合適的座位**，
   直到蹺蹺板**平衡**。動物**越大越重**（身上的數字就是重量）；板子上每個座位離支點 1、2、3… 格，**離支點越遠，這隻動物壓得越用力**——
   跟真的蹺蹺板一樣，平衡的條件是「左邊的 重量×格數 加起來 ＝ 右邊的 重量×格數 加起來」（物理上叫「力矩」）。
   ───────────────────────────────────────────────────────────────────
   · 為什麼這樣改（玩家意見）：舊版只看「左邊幾公斤、右邊幾公斤」，動物坐在哪裡一點關係也沒有，不像真的蹺蹺板；而且動物的大小跟重量無關，
     看不出誰重。現在：① 動物的大小跟著重量放大（size ＝ SIZE_BASE ＋ SIZE_STEP × 重量）；② 板子兩邊各有 S 個座位，座位上標著離支點的格數；
     ③ 平衡 ＝ 力矩相等：Σ（重量 × 座位格數，右邊為正、左邊為負）＝ 0；④ 傾斜角 ＝ 力矩差 × TILT_PER_UNIT（度）——離支點遠的重動物，一隻就能壓過好幾隻輕的。
   · 對人類來說難在哪（V1.36.0 的出題設計依據）：要同時想「誰重」和「放在哪格」兩件事，座位只有那幾個、一個座位只能坐一隻，
     可行的放法很少（有的題目只有一種）。第一直覺通常是「把重的放到另一邊」，可是力矩要剛好相等，往往得讓重的靠近支點、輕的放到遠處，
     甚至讓兩隻換座位；越後面，動物越多、座位越擠、有的動物被「固定」不能動（要繞著牠們排）、可行的放法越少。
   · 一定有解：出題（makeLevel）用窮舉（solve）算出「有幾種放法會平衡」（重量一樣的動物互換座位算同一種），第 1 關很多種，到頂只剩 MAX_SOLS[1] 種以內；
     而且從現在的放法到平衡，**最少要換 MOVES 隻的座位**，初始的力矩差不超過 DIFF_MAX（傾斜角才不會超過上限而看不出來）。
   · 難度（線性）：動物 3 → 7 隻（ANIMALS）、重量上限 3 → 9（WEIGHT_MAX）、每邊 4 個座位（SLOTS；動物越多座位越擠）、第 PIN_FROM 關起有 0 → 3 隻被固定（PINNED）、
     會平衡的放法上限 40 → 3 種（MAX_SOLS）、最少要換座位的隻數 1 → 2（MOVES_MIN）、限時 60 → 90 秒（TIME_S；V1.71 以前是 60 → 30，現在難在想，時間給夠）。
   · 直覺陷阱（V1.71）：人的習慣是「每換一次，都要讓板子比剛才平一點」。habitWins(題目) 就是照這個習慣玩的人過不過得了。
     以前沒有控制它，電腦實測到了第 30 關還有 43% 的題目，不用想就這樣一路靠過去就平衡了。
     現在每一關先決定「這一題讓不讓習慣過關」（HABIT_P：第 1 關 100% → 到頂 15%，鋸齒曲線 kit.wave，每 5 關一個喘息關），再去找符合的題目：
     過不了的題目，得先讓板子**更歪**（例如先把重的搬近支點、空出遠的座位給輕的），才擺得平。
   · 操作：把動物拖到板子上，放開時會**吸附到最近的座位**；放在別隻動物的座位上＝兩隻換位置（被固定的動物不能換）；放到板子外面＝回到原來的座位。
     拿起一隻動物，板子馬上重新計算、跟著傾斜，所以看傾斜角變了多少，就知道那隻的力矩是多少。
   · 過關：所有動物都坐在板上（沒有被拿在手上）、兩邊力矩一樣、板子靜止，就過關；動物們都笑了。
   · 失敗（V1.63.1.0 改）：時間到、或換座位的次數用完還沒平衡 → 動物**全部留在玩家放的位置**，放錯座位的動物用**紅色圓圈**框起來，
     蹺蹺板**下方**再畫出一個縮小的「正確放法」（平衡的那種：同重量的動物視為一樣，沒放錯的動物維持原座位，只有放錯的才換位置）。
   · 換座位有次數上限（V1.63.1.0 新增，玩家意見：避免不經思考亂換）：每關最多換「最少要換的隻數 × MOVE_MULT ＋ MOVE_EXTRA」次（無條件進位，
     第 1 關寬鬆、越後面越緊；一定不少於「最少要換的隻數」，所以一定做得到）。拖起來又放回原座位不算；一次換位（兩隻互換）算 1 次。
     畫面最上方的步數橫條（橘白相間，每次一格）顯示還剩幾次，次數用完而且還沒平衡就失敗；最後一次剛好換平衡了，照樣過關。
   · 動物與數字圓圈放大（V1.63.1.0，玩家意見）：重量圓圈的直徑 28 → 56px、字 22 → 44px；動物輕的（重 1）27 → 54px 剛好是 200%，
     重的放大比較少（重 9：67 → 102px）——真的全部 200% 的話，重 9 會變成 134px，比兩個座位間距（約 52px）寬兩倍多，
     板子兩端的座位會超出舞台邊緣，所以只放大到 SIZE_BASE／SIZE_STEP 設定的程度（想要全部 200% 就改成 44／10）。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    /* 新手導讀：整個檔案包在 (function () { ... })(); 裡（叫「立即執行函式」），裡面的變數都是這個檔案私有的，不會跟別的遊戲檔案的同名變數打架。
       檔案由上往下大致分成：① 參數區（標題寫著可以自己調整的參數：難度、秒數、文字大多在這）；② 純函式（只做計算、不碰畫面：出題、判斷對錯，單元測試直接測它們）；③ 畫面（mount 是進場、setup 是每一關開始時呼叫，負責把畫面建出來並處理點擊）。
       最後的 Reaction.register(G) 把這款遊戲「登記」給選單（沒有這行，選單就看不到它）。'use strict' 是嚴格模式：打錯變數名稱會直接報錯，而不是默默建立新變數。
       這款遊戲的代號是 'seesaw'：選單、成績、存檔都靠它；樣式在 css/games/reaction_seesaw.css，裡面的 class 名稱一律以 seesaw- 開頭。 */
    'use strict';

    var ID = 'seesaw';                                  /* 這款遊戲的代號：選單、成績、存檔、CSS class 前綴都用它 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 90 };  /* 成績規格：better（max＝越大越好、min＝越小越好）、decimals 小數位數、format 顯示格式、label 名稱、min／max 合理範圍（超出範圍的成績不會送排行榜） */
    var h = UI.h, kit = Reaction.kit;                   /* h：建立網頁元素的小工具；kit：闖關遊戲共用的工具箱 */

    /* ═══ 可以自己調的參數 ═══ */
    var RAMP_LEVELS = 30;                       /* 幾關之後難度到頂 */
    var ANIMALS = [3, 7];                       /* 動物隻數：第 1 關 → 到頂 */
    var WEIGHT_MAX = [3, 9];                    /* 動物重量上限（1～W）：第 1 關 → 到頂 */
    var SLOTS = [4, 4];                         /* 板子每一邊有幾個座位（離支點 1～S 格）：第 1 關 → 到頂。座位多了，會平衡的放法就暴增（實測 6 個座位時多半有上百種，等於亂放也會平衡），所以座位數固定 4，靠「動物變多、有的被固定」讓座位越來越擠 */
    var PINNED = [0, 3];                        /* 被固定、不能拖動的動物隻數：到了 PIN_FROM 關起才有，這裡是（第 1 關 → 到頂）的線性值 */
    var PIN_FROM = 8;                           /* 第幾關起才有被固定的動物 */
    var MOVES = [1, 4];                         /* 從初始放法到平衡「最少要換幾隻的座位」的上限：第 1 關 → 到頂 */
    var MOVES_MIN = [1, 2];                     /* 同上的下限：第 1 關 → 到頂（太少＝只要動一下就好，太簡單） */
    var MAX_SOLS = [40, 3];                     /* 「會平衡的放法」（重量一樣的動物互換座位算同一種）最多有幾種：第 1 關 → 到頂（放法越少越難試出來） */
    var TIME_S = [60, 90];                      /* 每關限時（秒）：第 1 關 → 到頂（V1.71 由 60→30 改：後面的題目要先算再動，時間給夠） */
    var HABIT_P = [1, 0.15];                    /* 「每一步都讓板子更平」就過得了的題目占多少：第 1 關 → 到頂（鋸齒曲線）；其餘的題目要先讓它更歪才擺得平 */
    var TILT_PER_UNIT = 1.5, TILT_MAX = 36;     /* 力矩差每 1 單位，蹺蹺板傾斜幾度；最多傾斜幾度 */
    var DIFF_MAX = Math.floor(TILT_MAX / TILT_PER_UNIT);      /* 初始力矩差上限（再大傾斜角就卡在上限、量不出來） */
    var SIZE_BASE = 48, SIZE_STEP = 6;          /* 動物的大小（px）＝ SIZE_BASE ＋ SIZE_STEP × 重量：越重越大（重 1 ＝ 54px、重 9 ＝ 102px；V1.63.1.0 放大，原本是 22／5＝27～67px；實測一階只差 4px 時，重 3 和重 5 看起來幾乎一樣大，而且動物的圖有留白，畫出來比方框小。要全部放大 200% 就改成 44／10，但重的會超出舞台） */
    var MOVE_MULT = [2, 1.5];                   /* 換座位次數上限的倍數：第 1 關 → 到頂。上限 ＝ 無條件進位（最少要換的隻數 × 倍數 ＋ MOVE_EXTRA） */
    var MOVE_EXTRA = [3, 1];                    /* 換座位次數上限的固定加碼：第 1 關 → 到頂（第 1 關最少只要換 1 隻，上限 1×2＋3 ＝ 5 次；到頂最少要換 2～4 隻，上限 4～7 次） */
    var FAIL_MS = 5000;                         /* 失敗之後停多久才進結算畫面（毫秒）：要讓玩家看紅圈與下方的正確放法 */
    var ANSWER_SCALE = 0.6;                     /* 失敗時，蹺蹺板下方「正確放法」縮小成幾倍（板子寬 × 這個數） */
    var SPRING = { omega: 9, zeta: 0.5 };       /* 蹺蹺板傾斜的彈簧動畫：角頻率、阻尼比（小於 1 會有一點彈跳） */
    var SETTLE_MS = 350;                        /* 平衡之後要靜止多久才算過關 */
    var SOLVE_CAP = 400;                        /* 數「會平衡的放法」時，數到這麼多就停（超過上限的題目不要，不用數更多） */
    var MAX_LEVEL = 90;                             /* 最後一關：過了第 90 關就算全破（也是成績的上限） */
    var SPECIES = [                             /* 動物（id 對應 CSS 的 .seesaw-an--id 與 theme 的毛色變數） */
        { id: 'bear', name: '熊' }, { id: 'pig', name: '豬' }, { id: 'dog', name: '狗' }, { id: 'cat', name: '貓' },
        { id: 'rabbit', name: '兔' }, { id: 'chick', name: '雞' }, { id: 'panda', name: '貓熊' }
    ];

    /* ═══ 純函式（也給 Node 測試用）═══ */
    function ramp(level, pair) { return Math.round(kit.ramp(level, pair[0], pair[1], RAMP_LEVELS)); }  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */
    function nFor(level) { return ramp(level, ANIMALS); }
    function weightMaxFor(level) { return ramp(level, WEIGHT_MAX); }
    function slotsFor(level) { return ramp(level, SLOTS); }
    function pinnedFor(level) { return level < PIN_FROM ? 0 : ramp(level, PINNED); }
    function movesRange(level) { return [ramp(level, MOVES_MIN), ramp(level, MOVES)]; }
    function maxSolsFor(level) { return ramp(level, MAX_SOLS); }
    function habitPFor(level) { return kit.wave(level, HABIT_P[0], HABIT_P[1], RAMP_LEVELS); }  /* kit.wave(關卡, 起始值, 到頂值, 到頂關卡)：鋸齒難度，整體越來越難、每 5 關有一個喘息關 */
    function timeMs(level) { return Math.round(kit.ramp(level, TIME_S[0], TIME_S[1], RAMP_LEVELS) * 1000); }  /* Math.round：四捨五入成整數 */
    /* 動物的大小（px）：越重越大 */
    function sizeOf(weight) { return SIZE_BASE + SIZE_STEP * weight; }
    /* 這一關最多可以換幾次座位：k 是「最少要換幾隻的座位」（q.best.moves）。k × 倍數 ＋ 加碼，無條件進位（減掉一點點誤差，免得 4.0000000001 被進成 5），
       而且一定不少於 k——每次換位至少讓一隻坐到對的座位，所以 k 次一定做得完，題目不會因為次數不夠而無解 */
    function moveLimit(level, k) {
        return Math.max(k, Math.ceil(k * kit.ramp(level, MOVE_MULT[0], MOVE_MULT[1], RAMP_LEVELS) + kit.ramp(level, MOVE_EXTRA[0], MOVE_EXTRA[1], RAMP_LEVELS) - 1e-9));
    }
    /* 失敗時，把 solve 找出來的平衡放法（best）配給每隻動物：重量一樣的動物長得一樣、力道也一樣，所以
       「現在坐的座位剛好是平衡放法裡這個重量該有的座位」的動物算放對了、維持原座位；沒放對的動物，再依序分到剩下的座位。
       回傳 { target（每隻動物該坐的座位）, wrong（每隻是不是放錯了） }，wrong 為 true 的隻數就是 solve 說的「最少要換幾隻」。純函式 */
    function matchTargets(weights, pos, best) {
        var left = {}, target = [], wrong = [], i;
        for (i = 0; i < weights.length; i++) (left[weights[i]] = left[weights[i]] || []).push(best[i]);   /* left[重量]：這個重量在平衡放法裡還沒有動物認領的座位 */
        for (i = 0; i < weights.length; i++) {
            var at = left[weights[i]].indexOf(pos[i]);
            wrong[i] = at < 0;
            if (at >= 0) { left[weights[i]].splice(at, 1); target[i] = pos[i]; }
        }
        for (i = 0; i < weights.length; i++) if (wrong[i]) target[i] = left[weights[i]].shift();
        return { target: target, wrong: wrong };
    }
    /* 兩邊的力矩：pos[i] 是座位（左邊 −S～−1、右邊 1～S，離支點的格數；0＝被拿在手上，不算）。
       回傳 { l（左邊 重量×格數 的總和）, r（右邊的）, net（右 − 左；大於 0 ＝右邊下沉）} */
    function torqueOf(weights, pos) {
        var l = 0, r = 0;
        for (var i = 0; i < weights.length; i++) { if (pos[i] < 0) l += weights[i] * -pos[i]; else if (pos[i] > 0) r += weights[i] * pos[i]; }
        return { l: l, r: r, net: r - l };
    }
    /* 蹺蹺板的目標傾斜角（度，CSS rotate 順時針為正）：右邊的力矩大 → 右邊下沉 → 順時針 → 正角度 */
    function angleFor(net) { return kit.clamp(TILT_PER_UNIT * net, -TILT_MAX, TILT_MAX); }  /* kit.clamp(值, 最小, 最大)：把數值限制在範圍內（太小就取最小、太大就取最大） */
    /* 窮舉所有「會平衡的放法」：fixedPos[i] 不為 0 的動物是被固定的（不能動）；其他動物可以坐到任何沒人坐的座位（−S～−1、1～S）。
       pos0 是現在的放法（算「最少要換幾隻」用）；數到 cap 種就停。
       回傳 { count（會平衡的放法有幾種，最多 cap ＋ 1）, moves（最近的一種要換幾隻的座位）, best（那一種的座位陣列）}；沒有解 count ＝ 0。
       做法：重的先放（剪枝比較有效）；每放一隻，如果「剩下的動物就算全部放在最遠的座位也補不回目前的力矩差」就不用往下找。 */
    function solve(weights, fixedPos, pos0, S, cap) {
        var n = weights.length, order = [], i, base = 0, used = {};
        for (i = 0; i < n; i++) { if (fixedPos[i]) { used[fixedPos[i]] = true; base += weights[i] * fixedPos[i]; } else order.push(i); }
        order.sort(function (a, b) { return weights[b] - weights[a] || a - b; });  /* sort：排序；比較函式回傳負數代表 a 排前面、回傳正數代表 b 排前面 */
        var rem = [], acc = 0;
        for (i = order.length - 1; i >= 0; i--) { acc += weights[order[i]] * S; rem[i] = acc; }
        rem[order.length] = 0;
        /* 重量一樣的動物長得一樣大、力道也一樣，互換座位算同一種放法：所以同重量的動物，座位編號一定要由小到大（只數一種） */
        var init = {};                                              /* init[重量]：現在坐著這個重量的（可以動的）動物的座位集合，算「最少要換幾隻」用 */
        order.forEach(function (a) { (init[weights[a]] = init[weights[a]] || {})[pos0[a]] = true; });  /* forEach：對陣列的每個元素各做一次 */
        var count = 0, best = null, bestMoves = 99, cur = pos0.slice();  /* slice()：複製一份陣列（之後改複本，不會動到原本的資料） */
        for (i = 0; i < n; i++) if (fixedPos[i]) cur[i] = fixedPos[i];
        function leaf() {
            var kept = 0, k, w;
            for (k = 0; k < order.length; k++) { w = weights[order[k]]; if (init[w][cur[order[k]]]) kept++; }
            var moves = order.length - kept;
            count++;
            if (moves < bestMoves) { bestMoves = moves; best = cur.slice(); }
        }
        function dfs(k, net) {
            if (count > cap) return;
            if (k === order.length) { if (net === 0) leaf(); return; }
            if (Math.abs(net) > rem[k]) return;         /* Math.abs：取絕對值（去掉負號） */
            var a = order[k], w = weights[a], minS = -S;
            if (k > 0 && weights[order[k - 1]] === w) minS = cur[order[k - 1]] + 1;                  /* 同重量：座位編號要比前一隻大 */
            for (var s = minS; s <= S; s++) {
                if (!s || used[s]) continue;
                used[s] = true; cur[a] = s;
                dfs(k + 1, net + w * s);
                used[s] = false;
            }
        }
        dfs(0, base);
        return { count: count, moves: bestMoves, best: best };
    }
    /* x（板子上的水平位置，單位：格；支點在 0）最接近的座位：回傳 −S～−1 或 1～S（靠近支點的 0 附近看 x 的正負決定哪一邊） */
    function nearestSlot(x, S) {
        var s = Math.round(x);
        if (s === 0) s = x < 0 ? -1 : 1;
        return Math.max(-S, Math.min(S, s));
    }
    /* 要放在座位 want（已經被別隻坐了或被固定）時，改坐哪個空座位：由近到遠找（先同一邊再另一邊）；found 是「已經有人坐的座位」的集合；沒有空位回傳 0 */
    function freeSlotNear(want, taken, S) {
        for (var d = 0; d <= 2 * S; d++) {
            var cands = d === 0 ? [want] : [want - d, want + d];
            for (var k = 0; k < cands.length; k++) { var s = cands[k]; if (s && s >= -S && s <= S && !taken[s]) return s; }
        }
        return 0;
    }
    /* 照人的習慣玩：每次都換「讓板子最平」的那一步（搬到空位、或跟別隻互換），而且一定要比現在更平才換；
       limit 次以內換到平衡就回傳 true，找不到更平的一步（卡住）或次數用完就回傳 false */
    function habitWins(weights, pos0, fixed, S, limit) {
        var pos = pos0.slice(), n = weights.length;
        for (var k = 0; k < limit; k++) {
            var now = Math.abs(torqueOf(weights, pos).net), best = now, next = null;
            for (var a = 0; a < n; a++) {
                if (fixed[a]) continue;
                for (var s = -S; s <= S; s++) {
                    if (!s || s === pos[a]) continue;
                    var other = pos.indexOf(s);         /* indexOf：這個座位現在是哪一隻坐的（−1 ＝沒人坐） */
                    if (other >= 0 && fixed[other]) continue;
                    var p2 = pos.slice(); if (other >= 0) p2[other] = pos[a]; p2[a] = s;
                    var v = Math.abs(torqueOf(weights, p2).net);
                    if (v < best) { best = v; next = p2; }
                }
            }
            if (!next) return false;
            pos = next;
            if (best === 0) return true;
        }
        return false;
    }
    /* 出一關：{ n, kinds（動物編號，對應 SPECIES）, weights, pos（初始座位）, fixed（被固定的動物：true／false 陣列）, S（每邊座位數）, net（初始力矩差，右 − 左）, sols（會平衡的放法有幾種）, best（solve 的結果）, habit（照習慣玩過不過得了）, level } */
    function makeLevel(level, rand) {
        rand = rand || Math.random;                     /* 沒有傳亂數函式就用 Math.random（測試時可以傳固定的亂數，結果才能重現） */
        var n = nFor(level), W = weightMaxFor(level), S = slotsFor(level), np = Math.min(pinnedFor(level), n - 2), mr = movesRange(level), maxSols = maxSolsFor(level), habit = rand() < habitPFor(level);
        var allSlots = []; for (var q = -S; q <= S; q++) if (q) allSlots.push(q);
        for (var tr = 0; tr < 4000; tr++) {
            var weights = [], i;
            for (i = 0; i < n; i++) weights.push(kit.randInt(1, W, rand));  /* kit.randInt(最小, 最大, rand)：隨機整數（含最小與最大） */
            if (weights.every(function (x) { return x === weights[0]; })) continue;  /* every：陣列裡「每一個」元素都符合條件才回傳 true */
            var slots = kit.shuffle(allSlots, rand), pos = [], fixedPos = [], fixed = [];  /* kit.shuffle(陣列, rand)：把陣列隨機洗牌，回傳新陣列（不會動到原本的） */
            for (i = 0; i < n; i++) { pos.push(slots[i]); fixed.push(i < np); fixedPos.push(i < np ? slots[i] : 0); }
            var net = torqueOf(weights, pos).net;
            if (Math.abs(net) < 2 || Math.abs(net) > DIFF_MAX) continue;
            var left = pos.filter(function (x) { return x < 0; }).length;  /* filter：留下符合條件的元素，回傳新陣列 */
            if (left === 0 || left === n) continue;                                        /* 一邊空空的：太明顯 */
            var sol = solve(weights, fixedPos, pos, S, maxSols);
            if (sol.count < 1 || sol.count > maxSols) continue;                            /* 沒有解，或放法太多（太容易試出來） */
            if (sol.moves < mr[0] || sol.moves > mr[1]) continue;
            if (tr < 3000 && habitWins(weights, pos, fixed, S, moveLimit(level, sol.moves)) !== habit) continue;    /* 直覺陷阱：這一題讓不讓「一路靠平」的人過（抽了 3000 次都沒有就不要求） */
            var kinds = kit.shuffle(SPECIES.map(function (sp, k) { return k; }), rand).slice(0, n);  /* map：把陣列的每個元素轉換成別的東西，回傳新陣列 */
            return { n: n, kinds: kinds, weights: weights, pos: pos, fixed: fixed, S: S, net: net, sols: sol.count, best: sol, habit: habit, level: level };
        }
        /* 保底：熊 3 在右 1 格、豬 1 在右 2 格、狗 2 在左 1 格（右 5、左 2，差 3）；各 3 隻都能動，搬一隻就平衡（豬 1 搬到左 3 格：左 2＋3＝5） */
        var fw = [3, 1, 2], fp = [1, 2, -1], fx = [false, false, false];
        return { n: 3, kinds: [0, 2, 1], weights: fw, pos: fp, fixed: fx, S: 4, net: 3, sols: 1, best: solve(fw, [0, 0, 0], fp, 4, SOLVE_CAP), habit: true, level: level };
    }
    /* 結算畫面的評語：依成績回傳一句話 */
    function rating(n) {
        if (n >= 25) return '蹺蹺板大師！';
        if (n >= 15) return '力矩算得很準！';
        if (n >= 8) return '不錯喔！';
        if (n >= 3) return '再接再厲！';
        return '重的靠近支點、輕的放遠一點，再來一次！';
    }

    /* mount：選單按下這款遊戲時會呼叫它。把「闖關」的流程（第幾關、過關、失敗、結算、最佳紀錄）交給共用骨架 kit.run，我們只提供 setup（每一關怎麼畫）、rating（評語）等小零件。 */
    function mount(root, ctx) {
        kit.run(root, ctx, {
            id: ID, G: G, maxLevel: MAX_LEVEL, goodAt: 5, stageClass: 'seesaw-stage',
            steps: true,                                /* 換座位有次數上限：時間橫條下面多一條步數倒數橫條（V1.63.1.0，見 kit.stepbar；setup 裡用 api.steps 設定總次數） */
            numText: function (v) { return v + ' 關'; },
            rating: rating,
            lines: function (S) { return ['通過 ' + S.cleared + ' 關']; },
            setup: setup
        });
    }

    /* 動物的臉（SVG）：毛色由 CSS 的 .seesaw-an--種類 決定；不同動物的耳朵、鼻子不一樣 */
    function animalSvg(id) {
        var s = kit.svg('svg', { 'class': 'seesaw-face', viewBox: '0 0 60 60', width: 60, height: 60 });  /* kit.svg(標籤, 屬性, 父元素)：建立 SVG 向量圖形元素（形狀、線條…），畫圖用，放大縮小不會糊 */
        function el(tag, attrs, cls) { attrs['class'] = cls; return kit.svg(tag, attrs, s); }
        /* 耳朵（畫在臉後面） */
        if (id === 'bear' || id === 'panda') { el('circle', { cx: 13, cy: 17, r: 8 }, 'seesaw-ear' + (id === 'panda' ? ' seesaw-ear--dark' : '')); el('circle', { cx: 47, cy: 17, r: 8 }, 'seesaw-ear' + (id === 'panda' ? ' seesaw-ear--dark' : '')); }
        if (id === 'pig' || id === 'cat') { el('path', { d: 'M9 24 L13 6 L26 16 Z' }, 'seesaw-ear'); el('path', { d: 'M51 24 L47 6 L34 16 Z' }, 'seesaw-ear'); }
        if (id === 'dog') { el('ellipse', { cx: 11, cy: 30, rx: 7, ry: 14 }, 'seesaw-ear seesaw-ear--dark2'); el('ellipse', { cx: 49, cy: 30, rx: 7, ry: 14 }, 'seesaw-ear seesaw-ear--dark2'); }
        if (id === 'rabbit') { el('ellipse', { cx: 21, cy: 11, rx: 6, ry: 15 }, 'seesaw-ear'); el('ellipse', { cx: 39, cy: 11, rx: 6, ry: 15 }, 'seesaw-ear'); }
        if (id === 'chick') { el('path', { d: 'M30 10 Q26 2 22 6 Q27 6 28 12 Z M30 10 Q34 2 38 6 Q33 6 32 12 Z' }, 'seesaw-ear'); }
        el('circle', { cx: 30, cy: 35, r: 21 }, 'seesaw-head');
        if (id === 'panda') { el('ellipse', { cx: 22, cy: 32, rx: 5, ry: 7 }, 'seesaw-patch'); el('ellipse', { cx: 38, cy: 32, rx: 5, ry: 7 }, 'seesaw-patch'); }
        el('circle', { cx: 22, cy: 32, r: 2.8 }, 'seesaw-eye'); el('circle', { cx: 38, cy: 32, r: 2.8 }, 'seesaw-eye');
        if (id === 'pig') { el('ellipse', { cx: 30, cy: 42, rx: 8, ry: 6 }, 'seesaw-snout'); el('circle', { cx: 27, cy: 42, r: 1.4 }, 'seesaw-eye'); el('circle', { cx: 33, cy: 42, r: 1.4 }, 'seesaw-eye'); }
        else if (id === 'chick') el('path', { d: 'M25 40 L35 40 L30 47 Z' }, 'seesaw-beak');
        else if (id === 'cat') { el('path', { d: 'M26 40 L34 40 L30 44 Z' }, 'seesaw-nose'); el('path', { d: 'M8 38 L19 40 M8 44 L19 43 M52 38 L41 40 M52 44 L41 43' }, 'seesaw-whisker'); }
        else { el('ellipse', { cx: 30, cy: 41, rx: 4, ry: 3 }, 'seesaw-nose'); }
        el('path', { d: 'M24 48 Q30 51 36 48' }, 'seesaw-mouth');                  /* 平常的嘴（一條淡淡的線） */
        el('path', { d: 'M22 46 Q30 56 38 46' }, 'seesaw-smile');                  /* 平衡時的笑（平常是藏起來的） */
        return s;
    }

    /* setup(api)：每一關開始時呼叫一次，負責出題並把這一關的畫面建出來。api 是共用骨架給的工具：api.stage（這一關的畫面容器）、api.level（第幾關）、
       api.after（延遲執行，換關後自動作廢）、api.timer（倒數計時）、api.pass／api.fail（過關／失敗）。 */
    function setup(api) {
        var stage = api.stage, level = api.level;       /* stage：這一關的畫面容器（要畫的東西都放進去）；level：現在是第幾關 */
        var q = makeLevel(level, api.rand), n = q.n, weights = q.weights, pos = q.pos.slice(), S = q.S;
        var limit = moveLimit(level, q.best.moves), used = 0;   /* limit：這一關最多可以換幾次座位；used：已經換了幾次 */
        api.info = q;                                   /* 把這一關的題目資料掛在 api.info，測試與 debug 用（玩家看不到） */
        console.log('[蹺蹺板比重] 第 ' + level + ' 關：' + n + ' 隻動物 ' + q.kinds.map(function (k, i) { return SPECIES[k].name + weights[i] + '@' + pos[i] + (q.fixed[i] ? '（固定）' : ''); }).join('、') + '；初始力矩 左 ' + torqueOf(weights, pos).l + '／右 ' + torqueOf(weights, pos).r + '（差 ' + q.net + '）；' + q.sols + ' 種平衡放法，最少換 ' + q.best.moves + ' 隻，一路靠平' + (q.habit ? '過得了' : '會卡住') + '；限時 ' + timeMs(level) + ' ms；最多換 ' + limit + ' 次座位');  /* 在瀏覽器主控台（按 F12）印出這一關的出題內容，方便除錯與驗證 */

        var field = h('div', { 'class': 'seesaw-field' });                  /* 這一關專用的容器：所有東西和事件監聽都放在裡面，換關時整個丟掉 */
        var W = stage.clientWidth || 472, PL = Math.min(W - 12, 460), PX = W / 2, PY = 360, HALF = PL / 2, DS = (HALF - 38) / S;          /* DS：相鄰座位的間距（px） */
        stage.appendChild(field);                       /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
        var hasPin = q.fixed.indexOf(true) >= 0;        /* 這一關有沒有固定的動物（indexOf：找不到會是 −1）；有的話，上方說明改成提醒「黑底數字的不能動」 */
        field.appendChild(h('div', { 'class': 'qz-note seesaw-tip', text: hasPin ? '黑底數字的動物是固定的，不能移動；力道＝重量×離支點的格數' : '動物越大越重；座位離支點越遠，壓得越用力（重量×格數）' }));
        var pivot = h('div', { 'class': 'seesaw-pivot' });
        pivot.style.cssText = 'left:' + (PX - 40) + 'px;top:' + (PY + 6) + 'px;';
        field.appendChild(pivot);
        var board = h('div', { 'class': 'seesaw-board' });  /* board：盤面（所有格子都放在裡面） */
        board.style.cssText = 'left:' + (PX - HALF) + 'px;top:' + (PY - 8) + 'px;width:' + PL + 'px;';
        field.appendChild(board);
        /* 座位的刻度：每個座位一個小刻痕，下面寫著離支點幾格（主畫面的木板與失敗後下方「正確放法」的木板都要畫） */
        function addTicks(parent) {
            for (var sl = -S; sl <= S; sl++) {
                if (!sl) continue;
                var tick = h('div', { 'class': 'seesaw-slot', text: String(Math.abs(sl)) });
                tick.style.left = (HALF + sl * DS - 14) + 'px';
                parent.appendChild(tick);
            }
        }
        addTicks(board);
        var aim = h('div', { 'class': 'seesaw-aim' });                       /* 拖曳時，標出「放開會坐到哪個座位」的虛線圓圈 */
        aim.style.display = 'none'; board.appendChild(aim);
        var info = h('div', { 'class': 'qz-note seesaw-info', text: '' });
        info.style.top = (PY + 104) + 'px';
        field.appendChild(info);
        /* 板子下面的一行字：玩的時候顯示「還能換 N 次座位」（同時更新最上方的步數橫條）；過關、失敗時換成別的話 */
        function showLeft() {
            info.textContent = '還能換 ' + (limit - used) + ' 次座位';
            info.classList.toggle('seesaw-info--low', limit - used <= 1);   /* 只剩最後一次：字變紅色提醒 */
        }
        showLeft();
        api.steps(limit, limit);

        /* 動物們：makeAnimal 做出第 i 隻（身體＋重量圓圈；被固定的有虛線框，數字圓圈是黑底白字，樣式寫在 css 的 .seesaw-an--pin）。主畫面與失敗後的「正確放法」都用它 */
        function makeAnimal(i) {
            var sp = SPECIES[q.kinds[i]], el = h('div', { 'class': 'seesaw-an seesaw-an--' + sp.id + (q.fixed[i] ? ' seesaw-an--pin' : '') }), sz = sizeOf(weights[i]);
            el.style.width = el.style.height = sz + 'px';
            el.appendChild(animalSvg(sp.id));
            el.appendChild(h('div', { 'class': 'seesaw-badge', text: String(weights[i]) }));
            return el;
        }
        var els = [];
        q.kinds.forEach(function (k, i) {
            var el = makeAnimal(i);
            el.setAttribute('data-i', String(i));                                 /* 第幾隻（測試用） */
            els.push(el);
            if (!q.fixed[i]) kit.onTap(el, function (e) { startDrag(i, e); });  /* kit.onTap(元素, 函式)：幫元素綁定「點一下」的動作（手機觸控與電腦滑鼠通用，反應比一般 click 快） */
        });
        /* 放回板子上：每隻動物坐在自己的座位（越重的越大，所以輕的疊在重的前面，才不會被擋住） */
        function seat() {
            for (var i = 0; i < n; i++) {
                if (!pos[i]) continue;
                var el = els[i], sz = sizeOf(weights[i]);
                if (el.parentNode !== board) board.appendChild(el);
                el.style.left = (HALF + pos[i] * DS - sz / 2) + 'px';
                el.style.zIndex = String(60 - weights[i]);
            }
        }
        seat();
        var lastPos = q.pos.slice();                                             /* 每隻動物上一次坐的座位（放到板子外面時回去） */
        var held = -1, drag = null, over = false, angle = 0, vel = 0, settle = 0, won = false;
        function target() { return angleFor(torqueOf(weights, pos).net); }
        angle = target(); board.style.transform = 'rotate(' + angle.toFixed(3) + 'deg)';
        api.my.loop(function (now, dt) {                /* my.loop(函式)：每個畫面更新（約每秒 60 次）就執行一次函式；函式回傳 false 就停止 */
            if (!board.isConnected) return false;                                /* 換關了（板子已經被丟掉）：迴圈停止 */
            var d = Math.min(dt, 50) / 1000, tgt = target();
            /* 彈簧：加速度 = −ω²(角度 − 目標) − 2ζω × 角速度 */
            vel += (-SPRING.omega * SPRING.omega * (angle - tgt) - 2 * SPRING.zeta * SPRING.omega * vel) * d;
            angle += vel * d;
            board.style.transform = 'rotate(' + angle.toFixed(3) + 'deg)';
            /* 平衡而且靜止一小段時間 → 過關 */
            var t = torqueOf(weights, pos);
            if (!won && !over && held < 0 && t.net === 0 && Math.abs(angle) < 0.4 && Math.abs(vel) < 2) { settle += d * 1000; if (settle >= SETTLE_MS) win(); } else settle = 0;
        });
        api.timer(timeMs(level), function () { timeout(); });  /* 開始倒數（畫面上方的時間條）：時間到就呼叫後面那個函式 */
        if (level === 1 && kit.once('seesaw.hint')) {   /* kit.once(key)：同一個頁面只有第一次回傳 true（用來讓提示只出現一次） */
            var mv = -1; for (var m = 0; m < n; m++) if (!q.fixed[m] && q.best.best[m] !== pos[m]) { mv = m; break; }
            if (mv >= 0) {
                var ts = q.best.best[mv], tx = PX + ts * DS;                      /* 提示：拖到「平衡的放法裡那個座位」 */
                api.after(0, function () { kit.hintOn(stage, els[mv], { mode: 'drag', to: { x: tx, y: PY - 30 }, delay: 700, text: '把動物拖到另一個座位' }); });  /* 操作提示（手指圖示指出該點哪裡）：玩家第一次按下就消失 */
            }
        }

        /* 手指的位置換算成「板子上的水平位置（格）」：板子會傾斜，所以先把手指的位置轉回水平（反向旋轉 angle 度） */
        function slotAt(p) {
            var th = angle * Math.PI / 180, dx = p.x - PX, dy = p.y - PY, lx = dx * Math.cos(th) + dy * Math.sin(th), ly = -dx * Math.sin(th) + dy * Math.cos(th);
            if (Math.abs(lx) > HALF + 24 || ly < -170 || ly > 60) return 0;      /* 不在板子上 */
            return nearestSlot(lx / DS, S);
        }
        function takenSlots(except) { var t = {}; for (var i = 0; i < n; i++) if (i !== except && pos[i]) t[pos[i]] = true; return t; }
        function showAim(s) {
            if (!s) { aim.style.display = 'none'; return; }
            var sz = sizeOf(weights[drag.i]);
            aim.style.display = ''; aim.style.width = aim.style.height = sz + 'px'; aim.style.left = (HALF + s * DS - sz / 2) + 'px';
        }
        function startDrag(i, e) {
            if (drag || over || won || used >= limit) return;                     /* 換座位的次數用完了：不能再拿（等著判定過關或失敗） */
            var p = kit.localPt(e, field);
            try { field.setPointerCapture(e.pointerId); } catch (err) { }  /* setPointerCapture：手指移出元素範圍後，仍然持續收到這個元素的移動事件（拖曳才不會中斷） */
            drag = { i: i, id: e.pointerId };
            lastPos[i] = pos[i]; held = i; pos[i] = 0;                                                    /* 離開板子：不算在任何一邊，板子馬上重新計算、開始傾斜 */
            var el = els[i]; field.appendChild(el); el.classList.add('seesaw-an--held'); el.style.zIndex = '90';  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
            moveHeld(p);
            seat();
        }
        function moveHeld(p) {
            var el = els[drag.i], sz = sizeOf(weights[drag.i]);
            el.style.left = (p.x - sz / 2) + 'px'; el.style.top = (p.y - sz / 2) + 'px'; el.style.bottom = 'auto';
            var s = slotAt(p); showAim(s ? freeSlotFor(s, drag.i) : 0);
        }
        /* 放在座位 s：沒人坐＝就是 s；別隻（可以動的）坐著＝換位置的話會坐 s；被固定的動物坐著＝改坐最近的空座位 */
        function freeSlotFor(s, i) {
            var taken = takenSlots(i), who = -1;
            for (var k = 0; k < n; k++) if (k !== i && pos[k] === s) who = k;
            if (who < 0) return s;
            if (!q.fixed[who] && lastPos[i]) return s;                                                  /* 可以換位置 */
            return freeSlotNear(s, taken, S) || lastPos[i];
        }
        field.addEventListener('pointermove', function (e) { if (drag && e.pointerId === drag.id) moveHeld(kit.localPt(e, field)); });  /* 指標事件（pointer）：手指與滑鼠通用，分成按下、移動、放開三種 */
        function drop(e) {
            if (!drag || e.pointerId !== drag.id) return;
            var i = drag.i, p = kit.localPt(e, field), el = els[i];
            drag = null; held = -1; el.classList.remove('seesaw-an--held'); el.style.top = ''; el.style.bottom = ''; aim.style.display = 'none';
            var s = slotAt(p), dest = lastPos[i], from = lastPos[i];                                   /* 放到板子外面：回到原來的座位；from：拿起來之前坐的座位 */
            if (s) {
                var want = freeSlotFor(s, i), who = -1;
                for (var k = 0; k < n; k++) if (k !== i && pos[k] === want) who = k;
                if (who >= 0) { pos[who] = lastPos[i]; lastPos[who] = pos[who]; }                       /* 換位置：對方坐到我原來的座位 */
                dest = want;
            }
            pos[i] = dest; lastPos[i] = dest;
            seat();
            if (s) { el.classList.remove('seesaw-an--drop'); void el.offsetWidth; el.classList.add('seesaw-an--drop'); }                 /* 坐上去有一點彈跳 */
            Sfx.play('pop');                            /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
            if (dest !== from) {                                                                        /* 真的換了座位才算一次（拿起來又放回原位不算；兩隻互換也只算 1 次） */
                used++;
                api.stepsLeft(limit - used);                                                            /* 最上方的步數橫條少一格 */
                showLeft();
                if (used >= limit && torqueOf(weights, pos).net !== 0) reveal('moves');                 /* 最後一次也沒換平衡：失敗（剛好換平衡了就不用管，等判定過關） */
            }
        }
        field.addEventListener('pointerup', drop);
        field.addEventListener('pointercancel', drop);

        /* 過關：鎖住畫面、顯示成功效果，並呼叫 api.pass 進下一關（或結算） */
        function win() {
            if (won || api.over) return;
            won = true; stage.classList.add('seesaw-happy');
            var t = torqueOf(weights, pos);
            info.textContent = '兩邊的力矩都是 ' + t.l + '，平衡了！';
            kit.flash(stage, true, api.my);             /* kit.flash(舞台, 對或錯, 計時器)：畫面閃一下綠光（答對）或紅光（答錯） */
            api.pass({ delay: 2000, reveal: 1000 });                  /* api.pass({ delay })：宣告「過關」，delay 毫秒後進下一關（最後一關則進結算） */
        }
        /* 失敗（reason：'time' 時間到、'moves' 換座位的次數用完）：動物全部留在玩家放的位置，放錯座位的用紅色圓圈框起來，
           蹺蹺板下方再畫一個縮小的「正確放法」（見 showAnswer），然後呼叫 api.fail 進結算 */
        function reveal(reason) {
            if (won || api.over || over) return;
            over = true;
            if (drag) { var i0 = drag.i; drag = null; held = -1; els[i0].classList.remove('seesaw-an--held'); els[i0].style.top = ''; els[i0].style.bottom = ''; aim.style.display = 'none'; pos[i0] = lastPos[i0] || 1; }
            seat();
            /* 找一種平衡的放法（從現在的座位找換最少隻的），再把「該去的座位」配給每隻動物；同重量的動物沒放錯就維持原座位 */
            var fixedPos = q.fixed.map(function (f, i) { return f ? pos[i] : 0; }), sol = solve(weights, fixedPos, pos, S, SOLVE_CAP), m = sol.best ? matchTargets(weights, pos, sol.best) : null;
            var names = [];
            if (m) {
                for (var i = 0; i < n; i++) {
                    if (!m.wrong[i]) continue;
                    els[i].classList.add('seesaw-an--wrong');                                              /* 紅色圓圈：這隻放錯座位了 */
                    names.push(SPECIES[q.kinds[i]].name + '（重 ' + weights[i] + '）→ ' + (m.target[i] < 0 ? '左 ' : '右 ') + Math.abs(m.target[i]) + ' 格');
                }
                showAnswer(m.target);
            }
            info.classList.remove('seesaw-info--low');
            info.textContent = (reason === 'moves' ? '次數用完了！' : '時間到！') + (m ? '紅圈的動物放錯了' : '');
            kit.flash(stage, false, api.my);
            api.fail({ delay: FAIL_MS, lines: [reason === 'moves' ? '換座位的次數用完了，蹺蹺板還沒平衡' : '時間到！蹺蹺板還沒平衡', names.length ? '一種平衡的放法：' + names.join('、') : ''] });  /* api.fail({ delay, lines })：宣告「失敗」，delay 毫秒後進結算畫面，lines 是結算要多寫的說明行 */
        }
        function timeout() { reveal('time'); }                                                      /* 時間到 */
        /* 失敗後蹺蹺板下方的「正確放法」：縮小的蹺蹺板（平放、有支點與座位刻度），動物坐在 target[i] 座位（跟主畫面同樣的動物與重量圓圈） */
        function showAnswer(target) {
            var maxSz = 0, i;
            for (i = 0; i < n; i++) maxSz = Math.max(maxSz, sizeOf(weights[i]));
            var boardTop = maxSz + 40, fullH = boardTop + 78;                                           /* 還沒縮小時的高度：上面放最大的動物＋重量圓圈，下面放座位刻度與支點 */
            var view = h('div', { 'class': 'seesaw-answer' });
            view.style.top = (PY + 144) + 'px';                                                       /* 整個寬度（左右各留 0）置中，標題字才不會被縮小後的板寬擠成好幾行 */
            view.appendChild(h('div', { 'class': 'seesaw-answer__cap', text: '正確的放法：兩邊力道都是 ' + torqueOf(weights, target).l }));
            var hold = h('div', { 'class': 'seesaw-answer__hold' });
            hold.style.width = Math.round(PL * ANSWER_SCALE) + 'px'; hold.style.height = Math.round(fullH * ANSWER_SCALE) + 'px';
            var box = h('div', { 'class': 'seesaw-answer__box' });                                        /* 用 scale 整個縮小（裡面照原尺寸畫） */
            box.style.cssText = 'width:' + PL + 'px;height:' + fullH + 'px;transform:scale(' + ANSWER_SCALE + ');';
            var mpivot = h('div', { 'class': 'seesaw-pivot' });
            mpivot.style.cssText = 'left:' + (HALF - 40) + 'px;top:' + (boardTop + 14) + 'px;';
            box.appendChild(mpivot);
            var mboard = h('div', { 'class': 'seesaw-board' });
            mboard.style.cssText = 'left:0;top:' + boardTop + 'px;width:' + PL + 'px;';
            box.appendChild(mboard);
            addTicks(mboard);
            for (i = 0; i < n; i++) {
                var el = makeAnimal(i), sz = sizeOf(weights[i]);
                el.style.left = (HALF + target[i] * DS - sz / 2) + 'px';
                el.style.zIndex = String(60 - weights[i]);
                mboard.appendChild(el);
            }
            hold.appendChild(box);
            view.appendChild(hold);
            field.appendChild(view);
        }
        /* 驗證用：api.solve 照最近的一種平衡放法坐好；api.wrong 直接當作時間到 */
        api.solve = function () { for (var i = 0; i < n; i++) { pos[i] = q.best.best[i]; lastPos[i] = pos[i]; } seat(); };
        api.wrong = function () { timeout(); };
    }

    /* 遊戲登記資料：id 代號、name 選單上的名稱、rule 玩法說明（**包起來的是粗體重點）、mount 進場函式、score 成績規格、test 給單元測試用的內部函式。 */
    var G = {
        id: ID,
        name: '蹺蹺板比重',
        rule: '蹺蹺板上一開始就坐著幾隻動物，板子是歪的。動物越大越重（身上的數字是重量），**座位離支點越遠，壓得越用力**：每隻動物的力道＝重量×離支點的格數。**把動物拖到合適的座位，讓兩邊的力道加起來一樣**，蹺蹺板就平衡了。放在別隻動物的座位上會換位置，數字是黑底白字的動物是固定的，不能移動。拿起一隻動物，板子會跟著傾斜，看傾斜角變了多少，就知道那隻的力道。**換座位的次數有限**（上方橘色格子是剩下的次數，拿起來又放回原位不算），不要亂換。在時間與次數內讓蹺蹺板平衡就過關，看你能過幾關。失敗時，放錯的動物會被紅圈圈起來，下方會顯示正確的放法。越後面，動物越多、越重、座位越擠，而且一路讓板子變平往往會卡住，**有時候要先讓它更歪**！',
        mount: mount,
        score: SCORE,
        /* test：把內部函式與參數交給單元測試（test/reaction/ 底下的 t_*.js）使用，遊戲本身不會用到。 */
        test: {
            nFor: nFor, weightMaxFor: weightMaxFor, slotsFor: slotsFor, pinnedFor: pinnedFor, movesRange: movesRange, maxSolsFor: maxSolsFor, timeMs: timeMs, sizeOf: sizeOf, torqueOf: torqueOf, angleFor: angleFor, solve: solve,
            nearestSlot: nearestSlot, freeSlotNear: freeSlotNear, habitPFor: habitPFor, habitWins: habitWins, HABIT_P: HABIT_P, makeLevel: makeLevel, rating: rating, moveLimit: moveLimit, matchTargets: matchTargets,
            MOVE_MULT: MOVE_MULT, MOVE_EXTRA: MOVE_EXTRA, FAIL_MS: FAIL_MS, ANSWER_SCALE: ANSWER_SCALE,
            RAMP_LEVELS: RAMP_LEVELS, ANIMALS: ANIMALS, WEIGHT_MAX: WEIGHT_MAX, SLOTS: SLOTS, PINNED: PINNED, PIN_FROM: PIN_FROM, MOVES: MOVES, MOVES_MIN: MOVES_MIN, MAX_SOLS: MAX_SOLS, TIME_S: TIME_S,
            TILT_PER_UNIT: TILT_PER_UNIT, TILT_MAX: TILT_MAX, DIFF_MAX: DIFF_MAX, SIZE_BASE: SIZE_BASE, SIZE_STEP: SIZE_STEP, SPRING: SPRING, SETTLE_MS: SETTLE_MS, SOLVE_CAP: SOLVE_CAP, SPECIES: SPECIES, MAX_LEVEL: MAX_LEVEL
        }
    };
    /* 把這款遊戲登記給選單（沒有這行，選單就看不到它） */
    Reaction.register(G);
})();
