/* ═══════════════════════════════════════════════════════════════════
   reaction_area.js — 秒反應・面積一樣大
   樣式：css/games/reaction_area.css（這款專屬的 class 一律以「area-」開頭；共用元件在 css/reaction_common.css）
   黃色的是「題目圖形」，綠色的是「你的圖形」。拖曳你的圖形左下角的「十字箭頭」把它放大縮小（中心固定不動），
   讓兩個圖形的面積一樣大，按「確定」。面積差在這一關的容許範圍內就過關。沒有任何數字，只能靠眼睛。
   V1.63.0（玩家意見）：改成關卡制；以圖形的正中央為固定點縮放、手柄在左下角；第 1 關兩個圖形的中心疊在一起，
   越後面的關卡兩個圖形上下分得越開；低關卡你的圖形是正方形，中高關卡慢慢多出圓形、三角形、五角形。
   ───────────────────────────────────────────────────────────────────
   · V1.65（玩家意見）：圖形盡量放大——兩個圖形裡「比較寬的那一個」寬度佔舞台寬的 85～90%（STAGE_FRAC）；
     題目圖形貼著畫面上緣（TOP_PAD 以下），下方的空間留給你的圖形（兩個中心相距 sep，但不能超出畫面，所以越後面實際相距有上限）。
   · 目標面積 A：等效邊長 ＝ 比較寬的圖形寬度 ÷ 它的單位寬度（A ＝ 等效邊長²），由 makeRound 依舞台寬算出來。
   · 你的圖形用「等效邊長 s」描述大小（面積 ＝ s²），不管它是哪一種形狀。
   · 兩個圖形都用「外框的正中央」當中心（三角形、五角形的重心偏下，用外框中心看起來才是疊在一起的）。
   · 拖曳是「慢速微調」：手指越慢，變化量越小（kit.dragDamp）。
   · 這一關的面積差 ＝ |s² − A| ÷ A × 100（%），在容許範圍 TOL 以內過關，超過或時間到就失敗；成績是通過幾關。
   · 揭曉：你的圖形滑到題目圖形上（中心對齊），只在題目裡的部分是橘色、只在你的圖形裡的部分是藍色，
     下方的面積差數字從 0.0000% 跑到 XX.XXXX%（你的比較大）或 -XX.XXXX%（比較小）。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    /* 新手導讀：整個檔案包在 (function () { ... })(); 裡（叫「立即執行函式」），裡面的變數都是這個檔案私有的，不會跟別的遊戲檔案的同名變數打架。
       檔案由上往下大致分成：① 參數區（標題寫著可以自己調整的參數：難度、秒數、文字大多在這）；② 純函式（只做計算、不碰畫面：出題、判斷對錯，單元測試直接測它們）；③ 畫面（mount 是進場、setup 是每一關開始時呼叫，負責把畫面建出來並處理點擊）。
       最後的 Reaction.register(G) 把這款遊戲「登記」給選單（沒有這行，選單就看不到它）。'use strict' 是嚴格模式：打錯變數名稱會直接報錯，而不是默默建立新變數。
       這款遊戲的代號是 'area'：選單、成績、存檔都靠它；樣式在 css/games/reaction_area.css，裡面的 class 名稱一律以 area- 開頭。 */
    'use strict';

    var ID = 'area';                                    /* 這款遊戲的代號：選單、成績、存檔、CSS class 前綴都用它 */
    /* 世界排行榜成績規格（欄位說明見 js/leaderboard.js 開頭） */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 90 };  /* 成績規格：better（max＝越大越好、min＝越小越好）、decimals 小數位數、format 顯示格式、label 名稱、min／max 合理範圍（超出範圍的成績不會送排行榜） */
    var h = UI.h, kit = Reaction.kit;                   /* h：建立網頁元素的小工具；kit：闖關遊戲共用的工具箱 */

    /* ═══ 可以自己調的參數（寫成 [第 1 關, 難度到頂] 的是難度曲線，中間線性變化）═══ */
    var RAMP_LEVELS = 30;                           /* 幾關之後難度到頂 */
    var MAX_LEVEL = 90;                             /* 最後一關：過了第 90 關就算全破（也是成績的上限） */
    var TOL = [15, 3];                              /* 容許的面積差（%）：超過就失敗 */
    var SEP = [0, 300];                             /* 兩個圖形中心上下相距（px）：第 1 關疊在一起（0），越後面分得越開 */
    var TIME_S = [30, 20];                          /* 每關限時（秒） */
    var STAGE_FRAC = [0.85, 0.9];                   /* 兩個圖形裡比較寬的那一個，寬度佔舞台寬的比例（玩家意見：至少 85%，圖形盡量放大） */
    var SQ_MIN = 40;                                /* 你的圖形等效邊長最小可以縮到幾 px */
    var EDGE = 8;                                   /* 你的圖形（寬度）離舞台左右邊至少留幾 px：最大只能拉到這麼寬 */
    var BOT_KEEP = 60;                              /* 你的圖形在答案大小時，下緣離舞台底部至少留幾 px（給「確定」按鈕） */
    var FAR = [[0.5, 0.72], [1.32, 1.55]];          /* 起始大小相對答案的倍率範圍（兩段擇一：明顯太小或明顯太大；太大那一段會被「最大寬度」限制，放不下就只出太小那一段） */
    var FAR_UP_MIN = 1.1;                           /* 「太大」那一段最少要大幾倍（再小起始大小可能就在容許範圍內了） */
    var HANDLE = 76, TOUCH_R = 62;                  /* 十字箭頭手柄的總寬（px）、可以抓住的半徑 */
    var KINDS = ['circle', 'triangle', 'star', 'cross', 'ell', 'pentagon'];  /* 題目圖形：圓形、三角形、星形、十字、L 形、五角形 */
    /* 「你的圖形」從第幾關開始可能是哪一種：低關卡只有正方形，之後慢慢加圓形、三角形、五角形（剛解鎖的那一關一定出新的那一種） */
    var ANS_FROM = [['square', 1], ['circle', 8], ['triangle', 14], ['pentagon', 20]];
    var ANS_NAME = { square: '正方形', circle: '圓形', triangle: '三角形', pentagon: '五角形' };
    var STAR_K = 0.4;                               /* 五角星內外半徑比 */
    var TOP_PAD = 44;                               /* 遊戲區上方（說明文字）保留的高度（px）：題目圖形的上緣貼在這裡 */
    var COUNT_MS = 1100;                            /* 面積差數字從 0 跑到答案花的時間 */
    var PASS_MS = 1300;                             /* 過關：數字停住之後多久換下一關 */
    var HOLD_MS = 2400;                             /* 失敗：數字停住之後，畫面維持多久才跳出結算彈窗 */
    /* 干擾用的動態條紋背景（共用元件 js/reaction_bgstripe.js，各欄位的意思見該檔開頭）：from 是從第幾關開始出現（想關掉改成 0，想晚一點出現就調大）；數字寫成 [起, 終] 會從第 from 關起漸漸變強 */
    var BG = { from: 12, type: 'random', diff: [3, 5], width: 64, move: 'x', speed: 16, spin: 4 };

    /* 十字型箭頭（上下左右四個箭頭）的多邊形頂點，中心在 (0,0)，總寬 size */
    function arrowPoints(size) {
        var a = size / 2, hl = size * 0.19, hw = size * 0.12, sw = size * 0.04, b = a - hl;
        return [[0, -a], [hw, -b], [sw, -b], [sw, -sw], [b, -sw], [b, -hw], [a, 0], [b, hw], [b, sw], [sw, sw], [sw, b], [hw, b],
        [0, a], [-hw, b], [-sw, b], [-sw, sw], [-b, sw], [-b, hw], [-a, 0], [-b, -hw], [-b, -sw], [-sw, -sw], [-sw, -b], [-hw, -b]];
    }

    /* ═══ 純函式（也給 Node 測試用）═══ */
    /* 小工具：讓 [第 1 關的值, 到頂的值] 這種成對的設定，依關卡線性變化 */
    function ramp(level, pair) { return kit.ramp(level, pair[0], pair[1], RAMP_LEVELS); }  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */
    function tolFor(level) { return Math.round(ramp(level, TOL) * 10) / 10; }  /* 這一關容許的面積差（%），四捨五入到小數 1 位。Math.round：四捨五入成整數 */
    function sepFor(level) { return Math.round(ramp(level, SEP)); }            /* 這一關兩個圖形中心上下相距幾 px */
    function timeFor(level) { return Math.round(ramp(level, TIME_S)); }        /* 這一關限時幾秒 */
    /* 這一關「你的圖形」可能的形狀清單 */
    function answerKinds(level) { return ANS_FROM.filter(function (a) { return level >= a[1]; }).map(function (a) { return a[0]; }); }  /* filter：留下符合條件的元素；map：把每個元素轉換成別的東西 */

    /* 簡單多邊形面積（鞋帶公式） */
    function polyArea(pts) {
        var a = 0;
        for (var i = 0; i < pts.length; i++) { var p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }
        return Math.abs(a) / 2;                         /* Math.abs：取絕對值（去掉負號） */
    }
    /* 把多邊形平移到「外框的正中央在 (0,0)」，回傳 { pts, hw（外框半寬）, hh（外框半高） } */
    function centerBox(pts) {
        var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; });
        var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);  /* apply：把整個陣列當成一個個參數傳進去 */
        var mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
        return { pts: pts.map(function (p) { return [p[0] - mx, p[1] - my]; }), hw: (x1 - x0) / 2, hh: (y1 - y0) / 2 };
    }
    /* 正 n 邊形的頂點（外接圓半徑 R、第一個頂點朝正上方） */
    function regular(n, R) {
        var pts = [];
        for (var i = 0; i < n; i++) { var ang = (-90 + i * 360 / n) * Math.PI / 180; pts.push([R * Math.cos(ang), R * Math.sin(ang)]); }
        return pts;
    }
    /* 依形狀種類與目標面積 A，算出形狀：{ kind, r（只有圓形）, pts（多邊形頂點）, hw, hh（外框半寬、半高） }，中心＝外框正中央 */
    function shapeOf(kind, A) {
        if (kind === 'circle') { var r = Math.sqrt(A / Math.PI); return { kind: kind, r: r, hw: r, hh: r }; }  /* Math.sqrt：開根號（算兩點距離時常用：勾股定理） */
        var pts, i;
        if (kind === 'square') {
            var e0 = Math.sqrt(A) / 2;
            pts = [[-e0, -e0], [e0, -e0], [e0, e0], [-e0, e0]];
        } else if (kind === 'triangle') {
            var a = Math.sqrt(4 * A / Math.sqrt(3)), t = a * Math.sqrt(3) / 2;
            pts = [[0, -2 * t / 3], [-a / 2, t / 3], [a / 2, t / 3]];
        } else if (kind === 'pentagon') {
            pts = regular(5, Math.sqrt(2 * A / (5 * Math.sin(2 * Math.PI / 5))));
        } else if (kind === 'star') {
            var R = Math.sqrt(A / (5 * STAR_K * Math.sin(Math.PI / 5)));
            pts = [];
            for (i = 0; i < 10; i++) {
                var rad = i % 2 === 0 ? R : R * STAR_K, ang = (-90 + i * 36) * Math.PI / 180;
                pts.push([rad * Math.cos(ang), rad * Math.sin(ang)]);
            }
        } else if (kind === 'cross') {
            var w = Math.sqrt(A / 5), q = w / 2, e = 1.5 * w;
            pts = [[-q, -e], [q, -e], [q, -q], [e, -q], [e, q], [q, q], [q, e], [-q, e], [-q, q], [-e, q], [-e, -q], [-q, -q]];
        } else {
            var u = Math.sqrt(A / 3);
            pts = [[-u, -u], [0, -u], [0, 0], [u, 0], [u, u], [-u, u]];
        }
        var c = centerBox(pts);
        return { kind: kind, pts: c.pts, hw: c.hw, hh: c.hh };
    }
    function areaOf(shape) { return shape.kind === 'circle' ? Math.PI * shape.r * shape.r : polyArea(shape.pts); }
    /* 出一關：{ level, ans（你的圖形種類）, kind（題目圖形種類）, A（目標面積）, sAns（答案的等效邊長）, s0（起始等效邊長）, tol, sep, timeS } */
    /* 你的圖形（種類 kind）最大可以拉到的等效邊長：寬度不超過 舞台寬 W − 左右各 EDGE */
    function maxSide(kind, W) { return (W - 2 * EDGE) / (2 * shapeOf(kind, 1).hw); }
    function makeRound(level, rand, W) {
        rand = rand || Math.random;                     /* 沒有傳亂數函式就用 Math.random（測試時可以傳固定的亂數，結果才能重現） */
        W = W || 472;                                   /* 舞台寬（px）；沒給就用一般手機的 472 */
        var list = answerKinds(level), ans = kit.pick(list, rand);  /* kit.pick(陣列, rand)：從陣列隨機挑一個元素 */
        ANS_FROM.forEach(function (a) { if (a[1] === level) ans = a[0]; });          /* 剛解鎖的那一關：一定出新的形狀 */
        var kind = kit.pick(KINDS.filter(function (k) { return k !== ans; }), rand);  /* 題目和你的圖形不能同一種（同一種等於只要把邊對齊，太簡單） */
        /* 圖形盡量放大：兩個圖形面積相同時，比較寬的那一個寬度 ＝ 舞台寬 × STAGE_FRAC（單位面積 1 的外框半寬 hw 乘以等效邊長就是寬度的一半） */
        var wide = Math.max(shapeOf(kind, 1).hw, shapeOf(ans, 1).hw);
        var frac = kit.randFloat(STAGE_FRAC[0], STAGE_FRAC[1], rand);  /* kit.randFloat(最小, 最大, rand)：隨機小數 */
        var sAns = frac * W / (2 * wide), A = sAns * sAns;
        var sMax = maxSide(ans, W);
        /* 起始大小：明顯太小，或明顯太大（太大那一段不能超過最大寬度；放不下就一定出太小那一段） */
        var upHi = Math.min(FAR[1][1], sMax / sAns), upLo = Math.min(FAR[1][0], upHi - 0.02);
        var useUp = upLo >= FAR_UP_MIN && rand() < 0.5;
        var s0 = useUp ? sAns * kit.randFloat(upLo, upHi, rand) : sAns * kit.randFloat(FAR[0][0], FAR[0][1], rand);
        s0 = kit.clamp(s0, SQ_MIN, sMax);               /* kit.clamp(值, 最小, 最大)：把數值限制在範圍內（太小就取最小、太大就取最大） */
        return { level: level, ans: ans, kind: kind, A: A, sAns: sAns, s0: s0, sMax: sMax, tol: tolFor(level), sep: sepFor(level), timeS: timeFor(level) };
    }
    /* 兩個圖形的中心位置：遊戲區寬 W、高 H，想要相距 sep。hhT、hhM＝題目圖形、你的圖形（答案大小時）外框的半高。
       回傳 { cx, targetY（題目圖形中心）, mineY（你的圖形中心） }：
       題目圖形貼著畫面上緣（上緣在 TOP_PAD）；你的圖形在它下面 sep，但下緣不能低過 H − BOT_KEEP（「確定」按鈕的位置），放不下就少相距一點（至少兩個中心重疊）。 */
    function layout(W, H, sep, hhT, hhM) {
        var targetY = TOP_PAD + (hhT || 0);
        var mineY = Math.max(targetY, Math.min(targetY + sep, H - BOT_KEEP - (hhM || 0)));
        return { cx: W / 2, targetY: targetY, mineY: mineY };
    }
    /* 手柄畫在哪裡：本來是你的圖形外框的左下角，但圖形很寬時會超出畫面，所以限制在畫面內（整個手柄都看得到、抓得到） */
    function handleShow(hp, W, H) {
        return { x: kit.clamp(hp.x, HANDLE / 2 + 2, W - HANDLE / 2 - 2), y: kit.clamp(hp.y, HANDLE / 2 + TOP_PAD, H - HANDLE / 2 - 2) };
    }
    /* 手柄位置＝你的圖形「外框的左下角」。per：等效邊長每 1 px 時外框半寬、半高是多少（跟形狀有關） */
    function handlePos(cx, cy, per, s) { return { x: cx - per.hw * s, y: cy + per.hh * s }; }
    /* 手指移動 (dx, dy) → 等效邊長變化多少：把手指的移動「投影」到手柄會走的方向（往左下＝變大、往右上＝變小），手柄就會跟著手指走 */
    function deltaSide(per, dx, dy) { return (-per.hw * dx + per.hh * dy) / (per.hw * per.hw + per.hh * per.hh); }
    /* 面積差（%）：你的面積與目標面積的差 ÷ 目標面積 */
    function errPct(s, A) { return Math.abs(s * s - A) / A * 100; }
    /* 有號的面積差（%）：＋＝你的比較大、－＝比較小 */
    function signedPct(s, A) { return (s * s - A) / A * 100; }
    /* 這個大小過不過關 */
    function judge(s, q) { return errPct(s, q.A) <= q.tol; }
    /* 數字動畫的字串：正數不加號（XX.XXXX%），負數加負號（-XX.XXXX%） */
    function fmtDiff(p) { return (p < 0 ? '-' : '') + Math.abs(p).toFixed(4) + '%'; }
    /* 結算畫面的評語：依成績回傳一句話 */
    function rating(n) {
        if (n >= 25) return '眼睛裡裝了尺！';
        if (n >= 15) return '估面積高手！';
        if (n >= 8) return '不錯喔！';
        if (n >= 3) return '再接再厲！';
        return '面積很難用眼睛估：邊長差一點，面積就差兩倍多';
    }

    /* mount：選單按下這款遊戲時會呼叫它。把「闖關」的流程（第幾關、過關、失敗、結算、最佳紀錄）交給共用骨架 kit.run，我們只提供 setup（每一關怎麼畫）、rating（評語）等小零件。 */
    function mount(root, ctx) {
        /* V1.63.0 改成關卡制，成績的意思從「面積差 %」變成「幾關」，手機裡的舊紀錄要清掉（只清一次，用旗標記住）。
           不用 Reaction.migrateBest：它看到 .sync 記號（現行版本寫的最佳紀錄都有）就當成新單位、不會清（做法跟挑豆子一樣）。 */
        var flag = Reaction.bestKey(ID) + '.v163';
        if (!UI.store.get(flag, false)) { UI.store.set(Reaction.bestKey(ID), null); UI.store.set(Reaction.bestKey(ID) + '.sync', false); UI.store.set(flag, true); }
        kit.run(root, ctx, {
            id: ID, G: G, maxLevel: MAX_LEVEL, goodAt: 8, stageClass: 'area-stage',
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
        var W = stage.clientWidth || 472, H = stage.clientHeight || 690;
        var q = makeRound(level, api.rand, W);
        api.info = q;                                   /* 把這一關的題目資料掛在 api.info，測試與 debug 用（玩家看不到） */
        kit.bgStripe(stage, my, level, BG);             /* 在舞台最底下墊一層淡淡的動態條紋，干擾面積的目測 */
        var per = shapeOf(q.ans, 1);                    /* 面積 1（等效邊長 1）時的外框半寬、半高：等效邊長 s 時就是它的 s 倍 */
        var L = layout(W, H, q.sep, shapeOf(q.kind, q.A).hh, per.hh * q.sAns);
        var s = q.s0, locked = false, hint = null;
        console.log('[面積一樣大] 第 ' + level + ' 關：題目 ' + q.kind + '、你的圖形 ' + q.ans + '，目標面積 ' + q.A.toFixed(2) + '（等效邊長 ' + q.sAns.toFixed(2) + '），起始 ' + q.s0.toFixed(2) + '，容許 ' + q.tol + '%，中心相距 ' + q.sep + 'px，限時 ' + q.timeS + ' 秒');  /* 在瀏覽器主控台（按 F12）印出這一關的出題內容，方便除錯與驗證 */

        var svg = kit.svg('svg', { 'class': 'area-svg', viewBox: '0 0 ' + W + ' ' + H, width: W, height: H }, stage);  /* kit.svg(標籤, 屬性, 父元素)：建立 SVG 向量圖形元素（形狀、線條…），畫圖用，放大縮小不會糊 */
        /* 畫一個圖形（中心在自己的 (0,0)）；回傳圖形元素 */
        function draw(parent, shape, cls) {
            if (shape.kind === 'circle') return kit.svg('circle', { cx: 0, cy: 0, r: shape.r, 'class': cls }, parent);
            return kit.svg('polygon', { points: shape.pts.map(function (p) { return p[0].toFixed(2) + ',' + p[1].toFixed(2); }).join(' '), 'class': cls }, parent);  /* map：把陣列的每個元素轉換成別的東西，回傳新陣列 */
        }
        var target = shapeOf(q.kind, q.A);
        var gTarget = kit.svg('g', { transform: 'translate(' + L.cx + ' ' + L.targetY.toFixed(2) + ')' }, svg);
        var targetEl = draw(gTarget, target, 'area-target');
        var gMine = kit.svg('g', {}, svg);                 /* 你的圖形：整組平移到中心位置，圖形本身依目前大小重畫 */
        var mineEl = draw(gMine, shapeOf(q.ans, s * s), 'area-mine');
        /* 主題：兩塊布的花紋、布裡面那一圈縫線 */
        var stitchT = null, stitchM = null;
        if (window.Skin) {
            targetEl.style.fill = clothFill('target'); mineEl.style.fill = clothFill('mine');
            stitchT = draw(gTarget, target, 'area-stitch'); stitchT.setAttribute('transform', 'scale(0.93)');
            stitchM = draw(gMine, shapeOf(q.ans, s * s), 'area-stitch area-stitch--m'); stitchM.setAttribute('transform', 'scale(0.92)');
        }
        var dot = kit.svg('circle', { cx: 0, cy: 0, r: 5, 'class': 'area-dot' }, gMine);   /* 中心點：縮放時不會動的地方 */
        var handle = kit.svg('polygon', { points: arrowPoints(HANDLE).map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), 'class': 'area-handle' }, svg);
        var top = h('div', { 'class': 'area-top', text: '黃色是題目，綠色是你的' + ANS_NAME[q.ans] });
        stage.appendChild(top);                         /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
        var diffEl = h('div', { 'class': 'area-diff', text: fmtDiff(0) });   /* 揭曉時的面積差數字動畫 */
        stage.appendChild(diffEl);
        api.setInfo('容許 ' + q.tol.toFixed(4) + '%');

        /* 重畫你的圖形與手柄（大小變了就呼叫一次） */
        function paint() {
            var sh = shapeOf(q.ans, s * s);
            [mineEl, stitchM].forEach(function (el) {
                if (!el) return;
                if (sh.kind === 'circle') el.setAttribute('r', sh.r);
                else el.setAttribute('points', sh.pts.map(function (p) { return p[0].toFixed(2) + ',' + p[1].toFixed(2); }).join(' '));
            });
            gMine.setAttribute('transform', 'translate(' + L.cx + ' ' + L.mineY.toFixed(2) + ')');
            var hp = handleShow(handlePos(L.cx, L.mineY, per, s), W, H);
            handle.setAttribute('transform', 'translate(' + hp.x.toFixed(2) + ' ' + hp.y.toFixed(2) + ')');
        }
        paint();
        var okBtn = h('button', { 'class': 'btn btn--go area-ok', text: '確定' });
        stage.appendChild(okBtn);

        /* 操作提示（只在第一次玩第 1 關時）：手指＋箭頭，從手柄出發，往「面積一樣大的位置」重複移動 */
        if (level === 1 && kit.once('area.hint')) {
            var p0 = handleShow(handlePos(L.cx, L.mineY, per, s), W, H), p1 = handleShow(handlePos(L.cx, L.mineY, per, q.sAns), W, H);
            hint = kit.fingerHint(stage, { mode: 'drag', x: p0.x, y: p0.y, dx: p1.x - p0.x, dy: p1.y - p0.y, delay: 400, text: '請拖曳十字箭頭調整圖形大小' });  /* kit.once(key)：同一個頁面只有第一次回傳 true（用來讓提示只出現一次） */
        }
        function hideHint() { if (hint) { hint.remove(); hint = null; } }

        /* 開場示範：我的布變大、變小各一次（虛線的影子），十字箭頭跟著動，讓玩家知道「拖箭頭＝放大縮小」 */
        if (window.Skin) Skin.intro(my, 'area', 500, function (fx) {
            var o = Skin.at(stage);
            fx.play(2300, function (x, p) {
                if (locked) return false;
                var k = 1 + Math.sin(p * Math.PI * 2) * 0.2, sh = shapeOf(q.ans, s * s * k * k), at = outline(sh, o.x + L.cx, o.y + L.mineY), hp = handleShow(handlePos(L.cx, L.mineY, per, s * k), W, H);
                x.globalAlpha = Math.min(1, Math.sin(p * Math.PI) * 3);
                x.beginPath(); for (var i = 0; i < 96; i++) { var e = at(i / 96); if (i) x.lineTo(e.x, e.y); else x.moveTo(e.x, e.y); } x.closePath(); x.fillStyle = 'rgba(255,255,255,0.22)'; x.fill(); Skin.stitch(x, Skin.INK, 3, [12, 9]);
                Skin.ring(x, o.x + hp.x, o.y + hp.y, 58, (p * 3) % 1);        // 十字箭頭外面的圓圈：一圈一圈擴大，提醒「拖這裡」
            });
        });

        kit.dragDamp(stage, {
            enabled: function () { return !locked && !api.over; },
            start: function (p) {
                var hp = handleShow(handlePos(L.cx, L.mineY, per, s), W, H), dx = p.x - hp.x, dy = p.y - hp.y;
                if (Math.sqrt(dx * dx + dy * dy) > TOUCH_R) return false;
                hideHint();
                return true;
            },
            move: function (dx, dy) {
                if (locked) return;
                s = kit.clamp(s + deltaSide(per, dx, dy), SQ_MIN, q.sMax);
                paint();
            }
        });

        kit.onTap(okBtn, function () { submit(false); });    /* kit.onTap(元素, 函式)：幫元素綁定「點一下」的動作（手機觸控與電腦滑鼠通用，反應比一般 click 快） */
        api.timer(q.timeS * 1000, function () { submit(true); });  /* 開始倒數（畫面上方的時間條）：時間到就用目前的大小判定，一定算失敗 */

        /* 交卷：timeUp＝時間到（不管大小都算失敗） */
        function submit(timeUp) {
            if (locked || api.over) return;
            locked = true; hideHint(); api.stopTimer();
            okBtn.style.display = 'none'; handle.style.display = 'none'; top.style.display = 'none';
            Sfx.play('click');                          /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
            var real = errPct(s, q.A), pass = !timeUp && judge(s, q), sp = signedPct(s, q.A);
            /* 揭曉：你的圖形滑到題目圖形上（中心對齊），兩個都半透明 */
            targetEl.classList.add('area-target--rev'); mineEl.classList.add('area-mine--rev'); dot.style.display = 'none';  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
            targetEl.style.fill = ''; mineEl.style.fill = '';           // 揭曉時換回平塗的橘、藍，重疊與多出來的部分才看得清楚
            if (stitchT) stitchT.style.display = 'none'; if (stitchM) stitchM.style.display = 'none';
            var legend = h('div', { 'class': 'area-top', text: '橘色＝只有題目有　藍色＝只有你的有' });
            stage.appendChild(legend);
            var ty = L.targetY - L.mineY;
            my.tween(ty ? 700 : 150, function (e) {     /* my.tween(毫秒, 函式)：動畫補間：在這段時間內，函式每一幀會收到 0→1 的進度。本來就疊在一起（第 1 關）就不用滑 */
                gMine.setAttribute('transform', 'translate(' + L.cx + ' ' + (L.mineY + ty * e).toFixed(2) + ')');
            }, kit.easeInOutCubic).then(function () {
                /* 疊合之後：面積差從 0.0000% 跑到最後的數字（正＝你的比較大、負＝比較小），停住後再維持一下 */
                diffEl.classList.add('area-diff--on');
                diffEl.classList.toggle('area-diff--neg', sp < 0);
                return my.tween(COUNT_MS, function (e) { diffEl.textContent = fmtDiff(sp * e); }, kit.easeOutCubic);  /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
            }).then(function () {
                diffEl.textContent = fmtDiff(sp);
                var verdict = h('div', { 'class': 'area-verdict' + (pass ? ' area-verdict--ok' : ''), text: pass ? '過關！' : (timeUp ? '時間到' : (sp > 0 ? '你的太大了' : '你的太小了')) });
                stage.appendChild(verdict);
                kit.flash(stage, pass, my);             /* kit.flash(舞台, 對或錯, 計時器)：畫面閃一下綠光或紅光 */
                lion(pass, real, q.tol, diffEl);
                if (window.Skin) {
                    var fx = Skin.fx(), o = Skin.at(stage), cx = o.x + L.cx, cy = o.y + L.targetY;
                    if (pass) {          // 過關：針線沿著外框把兩塊布縫起來，最後灑鈕扣
                        var at = outline(target, cx, cy);
                        fx.play(1150, function (x, p) { sewAlong(x, at, Skin.io(p), '#ffffff'); }, { done: function () { Skin.fx().play(900, function (x) { sewAlong(x, at, 1, '#ffffff'); }); } });
                        fx.burst('button', cx, cy, { n: 16, s: [7, 13], v: [220, 460], stagger: 0.15 }); fx.burst('confetti', cx, cy, { n: 26, s: [8, 13], v: [200, 480] });
                    } else {             // 沒過：布邊掉下幾片碎布和線頭
                        fx.burst('crumb', cx, cy + shapeOf(q.kind, q.A).hh * 0.6, { n: 14, cs: ['#f8cf57', '#7cc48a', '#e8705f'], s: [6, 12], v: [30, 130], w: 220, life: [0.9, 1.5] });
                    }
                }
                if (pass) { api.pass({ delay: PASS_MS }); return; }  /* api.pass({ delay })：宣告「過關」，delay 毫秒後進下一關（最後一關則進結算） */
                api.fail({ delay: HOLD_MS, lines: [(timeUp ? '時間到！' : '') + '你的圖形面積是題目的 ' + (100 + sp).toFixed(4) + '%', '這一關要在 ±' + q.tol.toFixed(4) + '% 以內，你差了 ' + real.toFixed(4) + '%'] });  /* api.fail({ delay, lines })：宣告「失敗」，delay 毫秒後進結算畫面，lines 是結算要多寫的說明行 */
            });
        }

        /* 給測試／debug 用：api.solve 把大小調到正解、api.wrong 故意調錯、api.setSide 指定大小（瀏覽器自動測試會呼叫它們，玩家用不到） */
        api.solve = function () { s = q.sAns; paint(); submit(false); };
        api.wrong = function () { s = kit.clamp(q.sAns * 0.7, SQ_MIN, q.sMax); paint(); submit(false); };
        api.setSide = function (v) { s = kit.clamp(v, SQ_MIN, q.sMax); paint(); };
        api.side = function () { return s; };
    }

    /* ═══ 主題外觀（V1.73）：拼布師傅裁布 ═══
       桌上鋪著裁縫墊，題目是一塊黃色小花布、你的是綠色圓點布；過關時針線把兩塊布縫在一起。
       flat: true＝純色模式：全部用純色塊＋咖啡色邊線，沒有漸層、陰影、細紋理。 */
    var SKIN = {
        ink: 'dark', flat: true,
        bg: function (x, W, H) {
            var S = Skin; S.side(function () {                                       // 整個背景都是配角：細線＋淡彩（主角是中間的兩塊布）
            S.wood(x, 0, 0, W, H, { c: '#f7e9cf', line: '#e3cda8', n: 9 });                     // 淡色的木頭桌面：單一顏色＋接縫，東西直接放在桌上，不用墊子、不畫框
            /* 四周散著裁縫的小東西：兩塊碎布（條紋、圓點）、剪刀、線軸、鈕扣 */
            [[440, 560, 0.5, 52, 40, '#e8705f', 'stripe', '#fbd3c8', 15], [52, 590, -0.35, 48, 36, '#6fa8dc', 'dot', '#eaf4fd', 15]].forEach(function (q) {
                S.at0(x, q[0], q[1], q[2], 1, function () { S.cloth(x, -q[3] / 2, -q[4] / 2, q[3], q[4], { c: q[5], print: q[6], p: q[7], g: q[8] }); x.beginPath(); x.rect(-q[3] / 2, -q[4] / 2, q[3], q[4]); S.edge(x, 2.8); });
            });
            S.scissors(x, 450, 632, 0.8, -0.4, '#e8705f', 0.4); S.spool(x, 52, 645, 0.8, '#6fa8dc'); S.button(x, 86, 657, 11, '#f8cf57', 4, 0.4); S.button(x, 34, 548, 10, '#e8705f', 2, 1); S.button(x, 414, 520, 11, '#7cc48a', 4, 0.2);
            });
        }
    };
    /* 把 SVG 圖形換成布料：純色底＋花朵或圓點 */
    function clothFill(which) {
        return which === 'target'
            ? Skin.pat('area-t', 72, 62, function (x, w, h) { Skin.cloth(x, 0, 0, w, h, { c: '#ffc21a', print: 'flower', p: '#fff6dc', p2: '#ee5340', g: 36 }); })
            : Skin.pat('area-m', 60, 52, function (x, w, h) { Skin.cloth(x, 0, 0, w, h, { c: '#35bd5b', print: 'dot', p: '#eefaf0', g: 30 }); });
    }
    /* 沿著一個圖形的外框走：回傳「走到 t（0～1）時的位置」；dx,dy 是圖形中心 */
    function outline(shape, dx, dy) {
        var pts = shape.kind === 'circle' ? regular(48, shape.r) : shape.pts, len = [0], i;
        for (i = 0; i < pts.length; i++) { var a = pts[i], b = pts[(i + 1) % pts.length]; len.push(len[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
        return function (t) { var d = t * len[pts.length], k = 0; while (k < pts.length - 1 && len[k + 1] < d) k++; var a = pts[k], b = pts[(k + 1) % pts.length], u = (d - len[k]) / (len[k + 1] - len[k] || 1); return { x: dx + a[0] + (b[0] - a[0]) * u, y: dy + a[1] + (b[1] - a[1]) * u, a: Math.atan2(b[1] - a[1], b[0] - a[0]) }; };
    }
    function drawNeedle(x, p, rot) { x.save(); x.translate(p.x, p.y); x.rotate(rot); x.beginPath(); x.moveTo(0, 0); x.lineTo(-46, -5); x.quadraticCurveTo(-55, 0, -46, 5); x.closePath(); Skin.box(x, '#dfe6ec', 2.5); Skin.ell(x, -44, 0, 4.5, 1.4); x.fillStyle = '#5b6672'; x.fill(); x.restore(); }
    /* 針線縫過外框：p＝縫到哪裡（0～1） */
    function sewAlong(x, at, p, col) { x.beginPath(); for (var i = 0; i <= 160 * p; i++) { var q = at(i / 160); if (i) x.lineTo(q.x, q.y); else x.moveTo(q.x, q.y); } Skin.stitch(x, col, 3.4, [11, 8]); if (p < 1) { var e = at(Math.max(0.001, p)); drawNeedle(x, e, e.a + 0.35); } }
    /* 吉祥物舞獅（js/mascot.js）看結果出場，站在左下角。
       右邊就是面積差數字，不能蓋到（尤其是最前面的負號），所以先量數字左邊還有多寬，舞獅的大小跟著空位變。
       過關：差距在容許範圍的四分之一以內＝星星眼，其他＝比 YA；時間到＝昏倒；只差一點點（容許範圍的兩倍以內）＝嚇一跳再哭；差很多＝大哭 */
    function lion(pass, err, tol, numEl) {
        if (!window.Skin || !window.Mascot) return;
        var box = numEl.getBoundingClientRect(), rg = document.createRange(); rg.selectNodeContents(numEl);      /* rg：只量文字本身有多寬（數字的框是整個舞台寬） */
        var free = Skin.at(numEl).x + (rg.getBoundingClientRect().left - box.left) * (box.width ? numEl.clientWidth / box.width : 1);      /* 數字左邊的空位（px）；舞台有縮放，要換算回來 */
        var tall = Skin.clamp(free * 1.4, 130, 180);
        Reaction.kit.ownLion(Skin.fx(), { x: Math.max(tall * 0.35, free / 2), h: tall, moods: [err <= tol / 4 ? 'star' : 'yeah'] });
    }
    /* ═══ 主題外觀結束 ═══ */

    /* 遊戲登記資料：id 代號、name 選單上的名稱、rule 玩法說明（**包起來的是粗體重點）、mount 進場函式、score 成績規格、test 給單元測試用的內部函式。 */
    var G = {
        skin: SKIN,                       // 主題外觀（背景與文字顏色；js/skin.js）
        id: ID,
        name: '面積一樣大',
        rule: '黃色是題目圖形，綠色是你的圖形。拖曳左下角的十字箭頭，圖形會以正中央為中心放大縮小，**讓兩個圖形的面積一樣大**，再按「確定」。沒有任何數字，**面積差在容許範圍內才過關**。越後面兩個圖形分得越開（題目在上、你的在下）、容許範圍越小，你的圖形也會**從正方形變成其他形狀**。手指移動越慢，變化越細。',
        mount: mount,
        score: SCORE,
        /* test：把內部函式與參數交給單元測試（test/reaction/ 底下的 t_*.js）使用，遊戲本身不會用到。 */
        test: {
            tolFor: tolFor, sepFor: sepFor, timeFor: timeFor, answerKinds: answerKinds, polyArea: polyArea, centerBox: centerBox, regular: regular, shapeOf: shapeOf, areaOf: areaOf, makeRound: makeRound, layout: layout, handlePos: handlePos, handleShow: handleShow, maxSide: maxSide, deltaSide: deltaSide,
            errPct: errPct, signedPct: signedPct, judge: judge, fmtDiff: fmtDiff, rating: rating, arrowPoints: arrowPoints,
            RAMP_LEVELS: RAMP_LEVELS, MAX_LEVEL: MAX_LEVEL, TOL: TOL, SEP: SEP, TIME_S: TIME_S, STAGE_FRAC: STAGE_FRAC, SQ_MIN: SQ_MIN, EDGE: EDGE, BOT_KEEP: BOT_KEEP, FAR: FAR, FAR_UP_MIN: FAR_UP_MIN, HANDLE: HANDLE, TOUCH_R: TOUCH_R, KINDS: KINDS, ANS_FROM: ANS_FROM, TOP_PAD: TOP_PAD, COUNT_MS: COUNT_MS, PASS_MS: PASS_MS, HOLD_MS: HOLD_MS
        }
    };
    /* 把這款遊戲登記給選單（沒有這行，選單就看不到它） */
    Reaction.register(G);
})();
