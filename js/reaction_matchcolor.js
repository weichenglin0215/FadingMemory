/* ═══════════════════════════════════════════════════════════════════
   reaction_matchcolor.js — 秒反應・色不異空
   樣式：css/games/reaction_matchcolor.css（這款專屬的 class 一律以「matchcolor-」開頭；共用元件在 css/reaction_common.css）
   畫面左右各一個一模一樣大小的長方形色塊，中間隔著一條 100px 寬的黑色長方形，
   盡量填滿遊戲畫面。左邊的色塊顏色固定不變；右邊的色塊顏色會一直在變。
   玩家用肉眼盯著看，覺得左右兩個色塊「顏色完全相同」的那一刻，點擊畫面任何
   一處——右邊的色塊就定住，兩個色塊互相靠攏、緊緊貼在一起（黑色長方形縮到
   0 寬），畫面下緣顯示兩個色塊實際的色差 ΔE，越接近 0 越準。
   ───────────────────────────────────────────────────────────────────
   · 三擇一：每一局隨機從「明度／彩度／色相」挑一個屬性，右邊色塊「只有這一個屬性」會一直變，另外兩個永遠跟左邊一模一樣——
     也就是說左右兩邊「不同」的只有這一個屬性，玩家要判斷的就是它什麼時候對上。
   · **變化速度用「人眼色差」控制（V1.63.0.0 玩家意見：不管變的是明度、彩度還是色相，難度要一樣）**：
     右邊色塊離左邊色塊的色差（CIEDE2000 的 ΔE00，見 js/color_sense.js）每秒固定走 SPEED 個單位，
     在「左邊 −RANGE ～ 右邊 +RANGE」之間來回跑（穿過左邊的顏色、跑到另一邊再折回來）。
     起點故意設在離左邊色塊有一段距離（OFF）的地方、而且一定是朝著左邊靠近。
     以前用 HSV 百分比控制速度，三種屬性看起來快慢差很多。
   · 色差：比的是畫面上「實際顯示」的兩個顏色（8 位元 RGB 四捨五入之後的值）的 ΔE00，所以真實的差距可以剛好是 0；
     ΔE00 約 1 ＝ 並排仔細看剛好分得出來，10 以上一眼就知道不同。三種屬性用同一把尺，成績才能放在一起比。
   · 成績（V1.59 玩家意見：第一名是 0.0000 之後，別人就沒有想追的動力）：整數與小數前兩位是真的色差，
     **小數第 3、4 位一律是亂數**（各 1～9，用共用的 Leaderboard.fakeTail，見 js/leaderboard.js）。就算完全命中，成績也是 0.0011～0.0099 之間，永遠還有進步的空間。
   · 觸發用 pointerdown（手指一碰到螢幕就算），不是 click（要等手指離開才算），
     跟「神準落下」「不可能任務」同一個理由：時機型的遊戲不能把手指按著不放的
     那段時間算進去。凍結的是「畫面上最後一次畫出來的顏色」（玩家眼睛實際看到
     的那一幀），不是點下去那一瞬間才重新算的顏色。
   · 最佳紀錄＝歷來最小的色差，越小越好。
   ═══════════════════════════════════════════════════════════════════ */

/* （這款是較早寫的遊戲：只玩一局、沒有關卡，所以不用 kit.round，直接在 mount 裡寫；共通結構見 js/reaction_sticks.js 開頭的「新手導讀」） */
(function () {
    'use strict';

    /* 遊戲代號 */
    var ID = 'matchcolor';

    /* 世界排行榜的成績規格（欄位說明見 js/leaderboard.js 開頭）；資料庫 MF_games 裡 matchcolor 那一列要一致
       （node test/leaderboard/gen_games_sql.cjs 會從這裡產生 insert，test/reaction/t_leaderboard.js 會檢查兩邊是否一致）。 */
    var SCORE = { better: 'min', decimals: 4, format: 'ΔE {v}', label: '色差', min: 0, max: 300,
        st: [300, 5, 3, 1.8, 1, 0.5] };  /* st：學歷階段門檻（小學、中學、高中、大學、碩士、博士），色差小於等於門檻就達到那一階（見 js/grade.js） */
    /* UI.h：建立 HTML 元素的小工具 */
    var h = UI.h;

    /* 設定集中在這一區 */
    /* ═══ 可以自己調的參數 ═══ */
    /* 兩個色塊中間黑色長方形的寬度 */
    var TIME_S = 60;            /* 時間限制（秒，V1.58.0，給得很寬裕）：時間到就用右邊色塊當下的顏色算色差（等於最後一刻才點下去） */
    var GAP_PX = 100;           /* 兩個色塊中間黑色長方形的寬度（邏輯 px） */
    var CLOSE_MS = 500;         /* 點擊之後，兩個色塊互相靠攏的時間 */
    var SPEED = 2.5;            /* 右邊色塊每秒走幾個 ΔE00（三種屬性一樣）；想讓遊戲更簡單／更難就調這個（越慢越簡單） */
    var RANGE = 10;             /* 右邊色塊最遠跑到離左邊幾個 ΔE00（兩邊都是） */
    var OFF = [7, 9.5];         /* 起點離左邊色塊幾個 ΔE00（最小～最大之間隨機；要小於等於 RANGE） */
    var BASE_L = [50, 65], BASE_C = [30, 42];   /* 左邊色塊的明度 L、彩度 C 範圍（CIELAB LCh）：中間明度、中等彩度，最容易比較，兩邊也都有變化空間 */

    /* 色差的顯示格式（4 位小數；成績用 Leaderboard.fakeTail 產生過） */
    function fmtDe(v) { return 'ΔE ' + v.toFixed(4); }
    /* 最佳紀錄文字 */
    function fmtBest(v) { return v == null ? '' : '最佳 ' + fmtDe(v); }

    /* ═══ 顏色換算 ═══ */
    /* 把顏色轉成 CSS 的 rgb() 字串 */
    function cssRgb(c) { return 'rgb(' + c.r + ',' + c.g + ',' + c.b + ')'; }
    /* 兩個畫面顏色（{r,g,b}）的人眼色差 ΔE00 */
    function diffDe(c1, c2) { return ColorSense.rgbDeltaE00(c1, c2); }

    /* 把 u 折回 [lo, hi]：碰到上限就往回走、碰到下限再往回走（像三角波），讓右邊色塊一直來回掃 */
    function fold(u, lo, hi) {
        var span = hi - lo;
        var m = ((u - lo) % (2 * span) + 2 * span) % (2 * span);
        return lo + (m <= span ? m : 2 * span - m);
    }

    /* 開一個新局：決定哪個屬性在變、左邊色塊是什麼顏色、右邊色塊從哪開始往哪個方向走。
       回傳 { dim, left:{r,g,b}, offsetAt(秒) → 右邊色塊離左邊幾個 ΔE00（帶正負號）, colorAt(秒) → 右邊色塊的 {r,g,b} } */
    function newRound(random) {
        random = random || Math.random;                 /* 沒有傳亂數函式就用 Math.random（測試時可以傳固定的亂數，結果才能重現） */
        function rand(lo, hi) { return lo + random() * (hi - lo); }
        var dim = ColorSense.DIMS[Math.floor(random() * ColorSense.DIMS.length)];  /* Math.floor：無條件捨去成整數 */
        var lab = null, ruler = null;
        for (var i = 0; i < 400 && !ruler; i++) {       /* 抽一個「往兩邊都能走到 RANGE」的左邊顏色 */
            var raw = ColorSense.lch(rand(BASE_L[0], BASE_L[1]), rand(BASE_C[0], BASE_C[1]), rand(0, 360));
            if (!ColorSense.inGamut(raw)) continue;
            lab = ColorSense.rgbToLab(ColorSense.toRgb8(raw));
            ruler = ColorSense.ruler(lab, dim, RANGE, RANGE);   /* 色差刻度尺：ruler.at(s)＝離左邊 s 個 ΔE00 的顏色 */
        }
        /* 起點離左邊一段距離，並且朝著左邊靠近 */
        var off = rand(OFF[0], OFF[1]), dir = random() < 0.5 ? 1 : -1, start = -dir * off;
        function offsetAt(sec) { return fold(start + dir * SPEED * sec, -RANGE, RANGE); }
        function colorAt(sec) { return ColorSense.toRgb8(ruler.at(offsetAt(sec))); }
        return { dim: dim, left: ColorSense.toRgb8(lab), offsetAt: offsetAt, colorAt: colorAt };
    }

    /* mount：遊戲進場點 */
    function mount(root, ctx) {
        /* 舊版最佳紀錄只有兩位小數的真實差異度：第一次進來換算成「4 位、第 3／4 位不為 0」 */
        Reaction.migrateBest(ID, function (v) { return Leaderboard.fake4(v); });
        Reaction.fixZeroBest(ID);                       /* 舊版完全命中記成 0 的最佳紀錄換成 0.00XY（見 reaction_core.js） */
        /* 替整個畫面加上黑底 class（樣式在 css/games/reaction_matchcolor.css 的 .matchcolor-bg） */
        root.classList.add('matchcolor-bg');            /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
        var R = null;                                   /* R：這一局的計時器管家（kit.round），重玩時作廢上一局的倒數 */

        /* round：開一局 */
        function round() {
            if (R) R.dispose();
            R = Reaction.kit.round();
            var my = R;
            root.innerHTML = '';
            var T = Reaction.kit.top(root, { head: false });   /* 最上方的資訊區（只有時間倒數橫條，V1.58.0 統一，見 kit.top） */                        /* innerHTML = ''：把元素裡面的東西全部清掉 */
            ctx.setMeta(fmtBest(Reaction.getBest(ID))); /* Reaction.getBest／setBest：讀／寫這款遊戲的個人最佳紀錄（存在手機的 localStorage） */

            var rd = newRound();
            var leftRgb = rd.left;

            /* 左色塊、中間縫、右色塊 */
            var leftEl = h('div', { 'class': 'matchcolor-block' });
            var gapEl = h('div', { 'class': 'matchcolor-gap' });
            var rightEl = h('div', { 'class': 'matchcolor-block' });
            leftEl.style.background = cssRgb(leftRgb);
            gapEl.style.flexBasis = GAP_PX + 'px';
            root.appendChild(h('div', { 'class': 'matchcolor-field' }, [leftEl, gapEl, rightEl]));  /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */

            var foot = h('div', { 'class': 'matchcolor-foot' }, [
                h('div', { 'class': 'matchcolor-hint', text: '當你覺得兩個方塊顏色是完全相同時，\n請點擊畫面確認。' })
            ]);
            root.appendChild(foot);
            /* 操作提示（只在第一次進遊戲時）：點畫面任一處 → 手指縮放，放在畫面下方（不擋住兩個色塊） */
            if (Reaction.kit.once('matchcolor.hint')) Reaction.kit.hintOn(root, root, { mode: 'tap', fy: 0.82, text: '請點擊畫面' });  /* kit.once(key)：同一個頁面只有第一次回傳 true（用來讓提示只出現一次） */

            /* phase 目前階段；raf 動畫的編號；shownRgb 玩家眼睛實際看到的最後一次畫出來的顏色 */
            var phase = 'running';
            var raf = null;
            var shownRgb = null;     /* 玩家眼睛實際看到的、最後一次畫出來的右邊顏色 */
            var t0 = performance.now();                 /* performance.now()：高精度的時間（毫秒），計時用 */

            /* 畫一個畫面：算出右邊色塊現在的顏色 */
            function paint(now) {
                shownRgb = rd.colorAt((now - t0) / 1000);
                rightEl.style.background = cssRgb(shownRgb);
            }
            /* requestAnimationFrame：瀏覽器每次畫面更新時呼叫，持續更新顏色 */
            function frame(now) {
                if (phase !== 'running') return;
                paint(now);
                raf = requestAnimationFrame(frame);     /* requestAnimationFrame：請瀏覽器在下一次畫面更新前呼叫函式（做動畫用，約每秒 60 次） */
            }
            paint(t0);
            raf = requestAnimationFrame(frame);

            /* 點擊畫面任一處（pointerdown 一碰就算，不是 click）：凍結最後一次畫出來的顏色，算色差 */
            /* 點擊畫面任一處：整個 root 監聽（不是某顆按鈕）。phase 不是 running 的時候
               （已經結算了），點畫面不做事，只有「再玩一次」按鈕能重來。 */
            function onDown(e) {                        /* 指標事件（pointer）：手指與滑鼠通用，分成按下、移動、放開三種 */
                if (phase !== 'running') return;
                e.preventDefault();                     /* preventDefault：取消瀏覽器的預設動作（例如拖曳時的捲動、文字選取） */
                settle();
            }
            root.addEventListener('pointerdown', onDown);
            /* 時間限制（V1.58.0）：kit.countdown 讓時間橫條由左向右增長；時間到就用右邊色塊當下的顏色結算（等於最後一刻才點下去） */
            var cd = Reaction.kit.countdown(my, T.time, TIME_S * 1000, function () { settle(); });
            /* 結算：凍結最後一次畫出來的顏色，算色差（玩家點畫面，或時間到） */
            function settle() {
                if (phase !== 'running') return;
                phase = 'done';
                cd.stop();                              /* 停掉倒數（時間橫條停在原地；時間到的話就是整條紅色） */
                cancelAnimationFrame(raf);
                root.removeEventListener('pointerdown', onDown);

                /* 最終成績（人眼色差 ΔE00）：第 3、4 位是亂數，只產生這一次，結算文字、評語、最佳紀錄都用它 */
                var realDiff = diffDe(leftRgb, shownRgb);
                var diff = Leaderboard.fakeTail(realDiff);
                console.log('色不異空：這局變的是' + ColorSense.DIM_NAME[rd.dim] + '，實際色差 ΔE00 ' + realDiff.toFixed(6) + ' → 成績 ' + fmtDe(diff));
                var isNew = Reaction.setBest(ID, diff, function (v, b) { return v < b; });
                ctx.setMeta(fmtBest(Reaction.getBest(ID)));

                /* 兩個色塊靠攏：黑色縫的寬度用 CSS transition 縮到 0 */
                /* 兩個色塊靠攏：黑色長方形的寬度用 CSS transition 縮到 0（見 .matchcolor-gap） */
                gapEl.classList.add('matchcolor-gap--closed');

                foot.innerHTML = '';
                if (window.Sfx) Sfx.play('click');      /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
                /* 結算彈窗（公版 kit.result）：貼在畫面下緣、背後不壓暗，兩個色塊靠攏的揭曉才看得到；
                   帶 score 會在彈窗出現之後自動送世界排行榜 */
                Reaction.kit.result(root, {             /* kit.result：顯示結算卡片（成績、評語、再玩一次…），並自動記最佳紀錄、送世界排行榜 */
                    num: '色差 ' + fmtDe(diff), isNew: isNew, score: diff, dock: 'bottom', reveal: CLOSE_MS + 300,
                    sfx: diff <= 0.8 ? 'perfect' : (diff <= 3 ? 'win' : 'neutral'), againText: '再玩一次', onAgain: round
                });
            }
        }

        round();
    }

    /* Reaction.register：把這款遊戲登記到遊戲清單 */
    Reaction.register({
        id: ID,
        name: '色不異空',
        rule: '畫面左右各有一個色塊，中間隔著一條黑色長方形。左邊的色塊顏色不會變，右邊的色塊顏色會一直在變（每一局只有明度、彩度、色相其中一種在變，變化速度用人眼色差換算過，三種難度一樣）。用眼睛仔細看，覺得**兩個色塊的顏色「完全相同」的那一刻，馬上點擊畫面**！兩個色塊會靠在一起，並告訴你實際的色差 ΔE，越接近 0 就越準。限時 1 分鐘，時間到就用當下的顏色算。',
        mount: mount,
        /* 世界排行榜的成績規格 */
        score: SCORE,
        /* test：給單元測試（test/reaction/t_matchcolor.js）用的內部函式 */
        test: { diffDe: diffDe, newRound: newRound, fmtDe: fmtDe, SPEED: SPEED, RANGE: RANGE, OFF: OFF, BASE_L: BASE_L, BASE_C: BASE_C, TIME_S: TIME_S }
    });
    /* 讓 CLOSE_MS 同時決定 CSS transition 的時間（用 CSS 變數 --mc-close-ms） */
    /* 讓 CLOSE_MS 這個參數同時決定 CSS transition 的時間（見 mount 之後的 style 設定） */
    if (typeof document !== 'undefined') document.documentElement.style.setProperty('--mc-close-ms', CLOSE_MS + 'ms');  /* style.setProperty('--名稱', 值)：用 JS 設定 CSS 變數，CSS 裡用 var(--名稱) 取用（把算好的尺寸交給樣式） */
})();
