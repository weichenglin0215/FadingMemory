/* ═══════════════════════════════════════════════════════════════════
   reaction_kit2.js — 第二批共用工具（V1.20.0 的 28 款新遊戲用）
   ───────────────────────────────────────────────────────────────────
   載入順序：reaction_kit.js 之後、各遊戲之前。內容（都掛在 Reaction.kit 底下）：
     kit.fingerHint()  操作提示（每一種都附一句短文字，例如「請點擊色塊」「請往左右拖曳」）：
                         · 點擊物件（不是按鈕）→ 手指圖示＋縮放動畫（mode:'tap'）；手指擺在「第一關的正確位置」
                         · 拖曳 → 手指圖示＋箭頭，手指從「第一關的起始位置」往「目標位置」重複移動（mode:'drag'）
                         · 上下左右四個方向都能拖 → 四個箭頭，手指依序往四個方向移動（mode:'drag4'）
                         · 需要持續按住 → 手指按下去不放＋波紋＋「請持續按住螢幕」（mode:'hold'）
     kit.onTap()       綁 pointerdown（本專案規定判定一律用 pointerdown，不用 click）
     kit.dragDamp()    「慢速微調」拖曳：手指移動越慢，實際變化量越小（可以微調到很細），
                       手指移動越快，變化量越接近 1:1（粗調很快）
     kit.run()         「闖關」遊戲骨架：標題列（第 N 關／命）、時間條、每關 setup(api)、
                       過關／失敗／扣命、結算（自動登最佳紀錄、送世界排行榜、可從前 5 關繼續）
     kit.single()      「單回合」遊戲骨架：一次機會、api.finish(誤差) 就結算（成績第 3、4 位
                       為 0 時偽造成非 0，只產生一次）
   遊戲檔案只要寫「每一關長什麼樣子、怎麼判定」，其餘流程都在這裡，所以行為一致、也只要測一次。
   ═══════════════════════════════════════════════════════════════════ */

/* 【新手導讀】這個檔案不是遊戲，是「遊戲的骨架」。看遊戲檔案時，遇到 kit.run(...) 或 kit.single(...)，
   意思就是「把這一款遊戲交給骨架去跑」；遊戲檔案自己只負責畫題目、判斷對錯，然後呼叫 api.pass() / api.fail() / api.finish()。 */
(function (global) {
    'use strict';

    var h = UI.h;
    var kit = Reaction.kit;

    /* ─── 手指圖示（SVG 字串）：食指伸出的手。指尖在 viewBox 的 (17, 3) ─── */
    var FINGER_SVG =
        '<svg viewBox="0 0 48 60" width="56" height="70" aria-hidden="true">' +
        '<path d="M17 3c-2.6 0-4.5 2-4.5 4.6V30l-3.4-3.6c-1.9-2-5-1.8-6.4.4-1 1.6-.7 3.6.7 5.1L16 49c2 2.2 4.8 3.4 7.8 3.4H33c5.6 0 10.2-4.600 10.200-10.200V27c0-2.500-2-4.500-4.500-4.500-.7 0-1.400.2-2 .5-.6-1.800-2.300-3-4.300-3-1.100 0-2.100.4-2.900 1.100-.8-1.700-2.400-2.800-4.300-2.800-.6 0-1.200.1-1.800.4V7.600C21.500 5 19.600 3 17 3z" ' +
        'fill="#FFFDF3" stroke="#4A3B1E" stroke-width="2.4" stroke-linejoin="round"/></svg>';
    var FINGER_TIP = { x: 17, y: 3 };       /* 指尖在 svg 裡的位置（px，svg 顯示大小 56×70，viewBox 48×60，比例 1.1667） */
    /* 自己排動畫的畫面（例如數字方格的「操作說明」示範）也用同一個手指圖示：kit.FINGER_SVG 是圖，kit.FINGER_TIP 是指尖在圖裡的位置（viewBox 座標） */
    kit.FINGER_SVG = FINGER_SVG;
    kit.FINGER_TIP = FINGER_TIP;

    /* 拖曳方向 → 短文字：橫向「請往左右拖曳」、直向「請往上下拖曳」、斜向「請往上下左右拖曳」 */
    kit.dragText = function (dx, dy) {
        var ax = Math.abs(dx || 0), ay = Math.abs(dy || 0);  /* Math.abs：取絕對值（去掉負號） */
        if (ax > ay * 2) return '請往左右拖曳';
        if (ay > ax * 2) return '請往上下拖曳';
        return '請往上下左右拖曳';
    };

    /* kit.fingerHint(parent, o)：在 parent（要是 position:relative 的容器）裡顯示操作提示（手指圖示＋一句短文字）。
       o.mode：'tap'（縮放＋波紋）／'drag'（從起點往終點重複移動＋箭頭）／'drag4'（上下左右四個方向）／'hold'（按住不放）
       o.x, o.y：指尖的位置（parent 左上角為原點，邏輯 px）。tap／hold＝要點（按）的位置；drag＝第一關的「起始位置」
       o.dx, o.dy：drag 模式，終點（目標位置）相對起點的位移；drag4 的 o.len＝四個箭頭各多長（預設 80）
       o.text：短文字（例如「請點擊色塊」）；drag／drag4／hold 沒給就依方向自動產生（kit.dragText）
       o.labelAbove：true＝文字放在手指上方（預設放下方，放不下會自動翻到另一邊）
       o.delay：幾毫秒後才顯示（預設 0）
       回傳 { el, label, remove() }；提示不攔截任何點擊（pointer-events:none）。 */
    kit.fingerHint = function (parent, o) {
        var mode = o.mode || 'tap';
        var root = h('div', { 'class': 'rx-hint rx-hint--' + mode });
        root.style.left = o.x + 'px';
        root.style.top = o.y + 'px';
        var fx = FINGER_TIP.x * 56 / 48, fy = FINGER_TIP.y * 70 / 60;
        var finger = h('div', { 'class': 'rx-hint__finger', html: FINGER_SVG });
        finger.style.marginLeft = (-fx) + 'px';
        finger.style.marginTop = (-fy) + 'px';
        /* box：整個提示佔的範圍（parent 座標），用來決定文字放哪裡 */
        var box = { l: o.x - 30, r: o.x + 40, t: o.y - 30, b: o.y + 72 };
        var text = o.text;
        if (mode === 'drag') {
            var dx = o.dx || 0, dy = o.dy || 0;
            var len = Math.sqrt(dx * dx + dy * dy), ang = Math.atan2(dy, dx) * 180 / Math.PI;  /* Math.sqrt：開根號（算兩點距離時常用：勾股定理） */
            /* 箭頭：從起點畫到終點（淡淡的線＋箭頭尖端），手指沿著它重複移動 */
            var arrow = h('div', { 'class': 'rx-hint__arrow' });
            arrow.style.width = len + 'px';
            arrow.style.transform = 'rotate(' + ang.toFixed(2) + 'deg)';
            root.appendChild(arrow);                    /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
            finger.style.setProperty('--dx', dx + 'px');  /* style.setProperty('--名稱', 值)：用 JS 設定 CSS 變數，CSS 裡用 var(--名稱) 取用（把算好的尺寸交給樣式） */
            finger.style.setProperty('--dy', dy + 'px');
            box.l = Math.min(o.x, o.x + dx) - 30; box.r = Math.max(o.x, o.x + dx) + 40;
            box.t = Math.min(o.y, o.y + dy) - 30; box.b = Math.max(o.y, o.y + dy) + 72;
            if (!text) text = kit.dragText(dx, dy);
        } else if (mode === 'drag4') {
            /* 四個方向各一支箭頭；手指依序往上、右、下、左各走一趟再回到中心（見 css 的 rx-drag4） */
            var L = o.len || 80;
            [[0, -1, -90], [1, 0, 0], [0, 1, 90], [-1, 0, 180]].forEach(function (d) {  /* forEach：對陣列的每個元素各做一次 */
                var a = h('div', { 'class': 'rx-hint__arrow' });
                a.style.width = L + 'px';
                a.style.transform = 'rotate(' + d[2] + 'deg)';
                root.appendChild(a);
            });
            finger.style.setProperty('--l', L + 'px');
            box.l = o.x - L - 30; box.r = o.x + L + 40; box.t = o.y - L - 30; box.b = o.y + L + 72;
            if (!text) text = '請往上下左右拖曳';
        } else if (mode === 'hold') {
            root.appendChild(h('div', { 'class': 'rx-hint__ring' }));
            if (!text) text = '請持續按住螢幕';
        } else {
            root.appendChild(h('div', { 'class': 'rx-hint__ring' }));
        }
        root.appendChild(finger);
        parent.appendChild(root);
        /* 短文字：放在提示範圍的下方；下方放不下就翻到上方，再放不下就貼邊 */
        var label = null;
        if (text) {
            label = h('div', { 'class': 'rx-hint__label', text: text });
            parent.appendChild(label);
            var pw = parent.clientWidth || 500, ph = parent.clientHeight || 850;
            var lw = label.offsetWidth, lh = label.offsetHeight;
            var left = Math.max(6, Math.min(pw - lw - 6, (box.l + box.r) / 2 - lw / 2));
            var top = o.labelAbove ? box.t - lh - 8 : box.b + 8;
            if (top + lh > ph - 6) top = box.t - lh - 8;
            if (top < 6) top = Math.max(6, Math.min(ph - lh - 6, top));
            label.style.left = left + 'px';
            label.style.top = top + 'px';
        }
        /* 延遲出現：先藏起來，時間到才顯示 */
        if (o.delay) {
            root.style.visibility = 'hidden';
            if (label) label.style.visibility = 'hidden';
            setTimeout(function () {                    /* setTimeout(函式, 毫秒)：過一段時間後執行一次函式 */
                root.style.visibility = '';
                if (label) label.style.visibility = '';
            }, o.delay);
        }
        return {
            el: root, label: label,
            remove: function () {
                if (root.parentNode) root.parentNode.removeChild(root);
                if (label && label.parentNode) label.parentNode.removeChild(label);
            }
        };
    };

    /* kit.ptIn(host, el, fx, fy)：元素 el 的某個位置（寬的 fx、高的 fy，預設正中央）在 host 裡的座標（邏輯 px）。
       操作提示的手指要擺在「正確的點擊位置」，就用它從答案元素算出座標。 */
    kit.ptIn = function (host, el, fx, fy) {
        var hr = host.getBoundingClientRect(), r = el.getBoundingClientRect();  /* getBoundingClientRect：取得元素在螢幕上的位置與大小（算點擊位置、版面用） */
        var sc = hr.width / (host.clientWidth || hr.width) || 1;
        return {
            x: (r.left - hr.left + r.width * (fx == null ? 0.5 : fx)) / sc,
            y: (r.top - hr.top + r.height * (fy == null ? 0.5 : fy)) / sc
        };
    };

    /* kit.onTap：綁 pointerdown（preventDefault 避免觸控裝置多送一次 click）；fn 回傳 false 不擋預設行為 */
    kit.onTap = function (el, fn) {
        el.addEventListener('pointerdown', function (e) { e.preventDefault(); fn(e); });  /* preventDefault：取消瀏覽器的預設動作（例如拖曳時的捲動、文字選取） */
    };

    /* kit.dragDamp(el, o)：慢速微調拖曳。
       o.start(p, e)：手指按下（p 是 o.ref || el 左上角為原點的邏輯座標），回傳 false 表示不接這次按下
       o.move(dx, dy, p, e)：每次移動，dx／dy 是「打過折」的變化量（邏輯 px）
       o.end(e)：放開（或被系統取消）
       o.enabled()：回傳 false 時完全不理
       o.gainMin（預設 0.25）：手指很慢時的增益；o.speedFull（預設 1）：速度（px／毫秒）達到這個值以上增益才是 1 */
    kit.dragDamp = function (el, o) {
        var gMin = o.gainMin == null ? 0.25 : o.gainMin, vFull = o.speedFull || 1;
        var d = null;
        function gainFor(speed) { return kit.lerp(gMin, 1, kit.clamp(speed / vFull, 0, 1)); }  /* kit.clamp(值, 最小, 最大)：把數值限制在範圍內（太小就取最小、太大就取最大） */
        el.addEventListener('pointerdown', function (e) {  /* 指標事件（pointer）：手指與滑鼠通用，分成按下、移動、放開三種 */
            if (d || (o.enabled && !o.enabled())) return;
            var p = kit.localPt(e, o.ref || el);
            if (o.start && o.start(p, e) === false) return;
            e.preventDefault();
            try { el.setPointerCapture(e.pointerId); } catch (err) { }  /* setPointerCapture：手指移出元素範圍後，仍然持續收到這個元素的移動事件（拖曳才不會中斷） */
            d = { id: e.pointerId, x: p.x, y: p.y, t: performance.now() };  /* performance.now()：高精度的時間（毫秒），計時用 */
        });
        el.addEventListener('pointermove', function (e) {
            if (!d || e.pointerId !== d.id) return;
            var p = kit.localPt(e, o.ref || el), now = performance.now();
            var rx = p.x - d.x, ry = p.y - d.y, dt = Math.max(1, now - d.t);
            var g = gainFor(Math.sqrt(rx * rx + ry * ry) / dt);
            d.x = p.x; d.y = p.y; d.t = now;
            o.move(rx * g, ry * g, p, e);
        });
        function end(e) {
            if (!d || e.pointerId !== d.id) return;
            d = null;
            if (o.end) o.end(e);
        }
        el.addEventListener('pointerup', end);
        el.addEventListener('pointercancel', end);
        return { gainFor: gainFor, active: function () { return !!d; } };
    };


    /* kit.startCover(stage, o)：在遊戲區蓋一層「準備好了按開始」的遮罩，按下才呼叫 o.onStart()。
       o.text：遮罩上的說明；o.btn：按鈕字（預設「開始」）。回傳 { remove() } */
    kit.startCover = function (stage, o) {
        var btn = h('button', { 'class': 'btn btn--go', text: o.btn || '開始' });
        var cover = h('div', { 'class': 'rx-cover' }, [h('div', { 'class': 'rx-cover__text', text: o.text || '' }), btn]);
        stage.appendChild(cover);
        kit.onTap(btn, function () {                    /* kit.onTap(元素, 函式)：幫元素綁定「點一下」的動作（手機觸控與電腦滑鼠通用，反應比一般 click 快） */
            if (!cover.parentNode) return;
            cover.parentNode.removeChild(cover);
            Sfx.play('go');                             /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
            o.onStart();
        });
        return { remove: function () { if (cover.parentNode) cover.parentNode.removeChild(cover); }, btn: btn };
    };

    /* kit.clock(parent, my)：碼表（顯示「時間 X.XXXX 秒」）。
       start()／stop()（回傳含罰秒的總毫秒）／penalty(ms)（加罰秒）／ms()（目前總毫秒） */
    kit.clock = function (parent, my) {
        var el = h('div', { 'class': 'rx-clock', text: '時間 0.0000 秒' });
        if (parent) parent.appendChild(el);
        var t0 = null, pen = 0, stopped = null, loop = null;
        function total() { return stopped != null ? stopped : (t0 == null ? 0 : performance.now() - t0 + pen); }
        function paint() { el.textContent = '時間 ' + kit.sec(total()) + ' 秒'; }  /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
        var CLOCK_MS = 50;                              /* 碼表的數字每幾毫秒重畫一次：一秒 20 次看起來一樣在跑，比每個畫面（60 次）省電（V1.63.0.0）。成績用 performance.now() 算，跟重畫次數無關 */
        return {
            el: el,
            start: function () {
                t0 = performance.now(); pen = 0; stopped = null;
                var iv = setInterval(function () { if (my.dead) { clearInterval(iv); return; } paint(); }, CLOCK_MS);  /* setInterval：每隔固定時間重複執行；這一局作廢時自己停掉 */
                loop = { stop: function () { clearInterval(iv); } };
            },
            stop: function () { if (stopped == null) stopped = total(); if (loop) { loop.stop(); loop = null; } paint(); return stopped; },
            penalty: function (ms) { pen += ms; el.classList.add('rx-clock--pen'); my.after(400, function () { el.classList.remove('rx-clock--pen'); }); paint(); },  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
            ms: total
        };
    };


    /* kit.hintOn(host, el, o)：把操作提示放在「某個元素」上（舊的 35 款遊戲用）。
       host：提示的容器（要是 position:relative／absolute，例如 #screen 或遊戲區）；
       el：手指要擺的元素——tap／hold＝要點（按）的正確元素；drag＝第一關拖曳的「起始元素」；
       o.fx／o.fy：指尖落在元素寬／高的幾分之幾（預設正中央）；
       el 給 null 時改用 o.x／o.y（host 左上角起算的邏輯座標），用在「整個畫面都可以點／滑」的遊戲。
       drag 的目標位置：o.to ＝目標元素（o.tfx／o.tfy 指定落在它的哪裡，預設正中央）或 { x, y }（host 座標）；
       或直接給位移 o.dx／o.dy。
       o.mode：'tap'／'drag'／'drag4'／'hold'；o.text：短文字（例如「請點擊色塊」）；o.delay：延遲幾毫秒才出現。
       玩家在 host 裡第一次按下（pointerdown）就自動消失；回傳 { remove() }。 */
    kit.hintOn = function (host, el, o) {
        o = o || {};
        var x = o.x, y = o.y, dx = o.dx, dy = o.dy;
        if (el) { var p = kit.ptIn(host, el, o.fx, o.fy); x = p.x; y = p.y; }
        if (o.to) {
            var q = o.to.getBoundingClientRect ? kit.ptIn(host, o.to, o.tfx, o.tfy) : o.to;
            dx = q.x - x; dy = q.y - y;
        }
        var hint = kit.fingerHint(host, { mode: o.mode || 'tap', x: x, y: y, dx: dx, dy: dy, len: o.len, text: o.text, labelAbove: o.labelAbove, delay: o.delay });
        function off() { hint.remove(); host.removeEventListener('pointerdown', off, true); }
        host.addEventListener('pointerdown', off, true);
        return { remove: off, el: hint.el, label: hint.label };
    };


    /* kit.once(key)：同一個頁面只有第一次呼叫回傳 true（舊遊戲的操作提示只在第一次進遊戲時顯示，重玩不再顯示） */
    var onceSeen = {};
    kit.once = function (key) { if (onceSeen[key]) return false; onceSeen[key] = true; return true; };

    /* ═══ 共用的最佳紀錄比較 ═══ */
    function gt(v, b) { return v > b; }
    function lt(v, b) { return v < b; }

    /* ═══════════════════════════════════════════════════════════════
       kit.run(root, ctx, o)：闖關式遊戲骨架
       ───────────────────────────────────────────────────────────────
       o.id／o.G：遊戲 id、遊戲物件（骨架會把 G.debug 掛上去）
       o.setup(api)：每一關開始時呼叫，在 api.stage 裡畫這一關
       o.numText(score)：結算大字（例如 '12 關'）；o.fmtBest 省略就用 numText
       o.rating(score, S)：結算評語（字串）
       o.lives：幾條命（預設 1）；o.maxLevel：最後一關（過了就全破）
       o.scoreBase：成績＝通過的關數＋這個數字（照抄曲線用 1：成績＝撐到第幾關，跟標題列的「第 N 關」一致）
       o.scoreOf(S)：成績不是「過幾關」時的算法（例如累計分數）；有這個就不提供「從前 5 關繼續」
       o.head(level, S)：標題列左邊的文字（預設「第 N 關」）
       o.info(S)：標題列右邊的文字（預設：多條命時顯示命）
       o.lines(S)：結算頁的說明行
       o.noTimer：true＝這款遊戲「自己控制時間／節奏」（東西自己飛過來／掉下來、漏掉或錯過就結束，或是考驗最短時間），所以沒有時間限制，也不放時間橫條（V1.58.0；不要拿它當不給時間限制的藉口——一般的解題遊戲一定要給時間）
       o.steps：true＝這款遊戲有「步數限制」，資訊區多一條步數倒數橫條（橘白相間、每步一格；見 api.steps）
       o.tip：true＝資訊區最下面多一行說明文字（見 api.setTip）
       o.resume：false 表示不提供從前 5 關繼續（也不會在下次進場時從「最佳關卡的前一關」開始）。
         ⚠ 只有「成績是累計分數／單局」（本來就沒有 scoreOf 以外的關卡數可記）或「後面的關卡要靠前面關卡的內容」（這個看過嗎、重心疊疊樂）才該設 false；
         一般的闖關遊戲（包含不限時的自由解題）都不要設，不然玩到高關卡後重玩永遠從第 1 關開始（V1.47 稽核：test/reaction/t_entrylevel.js）
       o.passCard：false 表示過關時「不要」跳「通過第 N 關！」彈窗，等 api.pass 的 delay 到了直接接下一關（V1.73）。
         給「一關只是連續動作裡的一步」的遊戲用（重心疊疊樂：一關＝疊一塊），每一步都跳彈窗會打斷節奏；真正有新題目的闖關遊戲不要關
       o.leaveSettle：true 表示這是「沒有失敗、玩到不想玩為止」的自由解題遊戲（數獨系列、黑白不連三…）——玩家按左上角「返回」時，
         不是直接離開，而是先把這一局結算（顯示結算卡片、記最佳、送世界排行榜）；結算卡片出來之後再按「返回」才真的離開。
         一題都還沒解開就按返回，直接離開（見 Reaction.onLeave，js/reaction.js 的返回鈕會先問它）
       （V1.34.0）成績＝過關數的闖關遊戲，結算時會記下「到過第幾關」，下次進場從最佳關卡的前 5 關開始，見 kit.entryLevel（reaction_kit.js）
       api：
         api.level／api.S／api.stage／api.my／api.rand
         api.timer(ms, onTimeout)／api.stopTimer()：時間倒數橫條（畫面最上方，由左向右增長；只能同時有一個）；回傳 { left(), total, cut(d), stop() }（cut＝扣掉 d 毫秒的剩餘時間）
           ⚠ 每一款遊戲每一關都要呼叫 api.timer 給時間限制（時間可以寬裕，但不能沒有），不然玩家卡住只能按「返回」；
              例外只有「遊戲自己控制時間／節奏」或「考驗最短時間完成」或「自動在特定秒數內結束」的遊戲（見 note/FadingMemory小遊戲企劃書規範.md）
         api.steps(總步數[, 剩餘步數])／api.stepsLeft(剩餘步數)：步數倒數橫條（要 o.steps: true）；api.setTip(字)：說明文字（要 o.tip: true）
         api.after(ms, fn)：這一關專用的延遲（換關後自動作廢）
         api.pass({gain, delay, manual})：過關；manual(go)＝不自動換關，改呼叫 manual 並把「換關」函式 go 交給它，由它決定什麼時候呼叫（V1.43.0，見 kit.passNext）；
         api.fail({lines, delay})：失敗結束；api.lose({lines})：扣一條命（命沒了就失敗）
         api.skip(ms)：不算過關也不算失敗，進下一關；api.redo(ms)：不算過關也不算失敗，同一關重新出題（V1.43.1）
         api.setInfo(text)：改標題列右邊文字（也可以傳一個元素）；api.top：資訊區（kit.top 的回傳物件）
         api.solve／api.wrong：遊戲設定，給驗證用（debug.solve() 會呼叫它們）
       ═══════════════════════════════════════════════════════════════ */
    /* kit.passNext(api, o)：過關後先跳出「答對說明」彈窗，玩家按「繼續下一關」才進下一關（V1.43.0：題目長得很像，玩家沒發現已經換了新題目）。
       這種彈窗有說明要讀，不會自己消失；一樣先停住讓玩家看清楚過關畫面（kit.PASS_HOLD_MS）才跳出來。
       o.title（預設「通過第 N 關！」）／o.text／o.children（說明內容）／o.btn（預設「繼續下一關」；最後一關改叫「看結果」）／o.gain／o.log */
    kit.passNext = function (api, o) {
        o = o || {};
        api.pass({                                      /* api.pass({ delay })：宣告「過關」，delay 毫秒後進下一關（最後一關則進結算） */
            gain: o.gain, log: o.log,
            manual: function (go) {
                var last = api.S.level >= (api.maxLevel || 1e9);
                Dlg.open({
                    host: api.stage, cls: 'rx-passnext', title: o.title || '通過第 ' + api.level + ' 關！', text: o.text, children: o.children,
                    buttons: [{ text: o.btn || (last ? '看結果' : '繼續下一關'), kind: 'primary', onClick: go }]
                });
            }
        });
    };

    /* 沒有時間橫條的遊戲（o.noTimer）用的替身：api.timer 以外的地方照常呼叫 bar.set／clear／hold 都不會出錯 */
    var NO_BAR = { el: null, set: function () { }, clear: function () { }, hold: function () { } };

    kit.run = function (root, ctx, o) {
        var R = null, S = null, api = null, tok = 0;
        var card = null;                                /* 正在等著跳出（或已經跳出）的「通過」彈窗（kit.passCard） */
        function dropCard() { if (card) { card.close(); card = null; } }
        var startAt = 1;                                /* 這一局從第幾關開始（V1.47.0：從「最佳關卡 − 4」進場時會大於 1；「返回」要用它判斷『這一局到底有沒有解開任何一題』） */
        var elLv, elInfo, bar, stage, top;              /* top：畫面最上方的資訊區（kit.top 的回傳物件）；bar：它的時間倒數橫條 */
        var G = o.G;
        function numText(v) { return o.numText(v); }
        function fmtBest(v) { return v == null ? '' : '最佳 ' + (o.fmtBest || numText)(v); }
        ctx.setMeta(fmtBest(Reaction.getBest(o.id)));   /* Reaction.getBest／setBest：讀／寫這款遊戲的個人最佳紀錄（存在手機的 localStorage） */

        function livesText() {
            if (!(o.lives > 1)) return '';
            var s = '命 ';
            for (var i = 0; i < o.lives; i++) s += i < S.lives ? '●' : '○';
            return s;
        }
        /* 標題列右邊：字串就當文字放；是元素（例如數字方格的「得分 X／目標」，X 要放大換色）就整個放進去 */
        function putInfo(v) {
            if (v && v.nodeType) { elInfo.textContent = ''; elInfo.appendChild(v); } else elInfo.textContent = v || '';  /* nodeType：只有 DOM 元素／文字節點才有的屬性，用來分辨是元素還是字串 */
        }
        function paintHead() {
            elLv.textContent = o.head ? o.head(S.level, S) : '第 ' + S.level + ' 關';
            var info = o.info ? o.info(S) : livesText();
            putInfo(info);
        }

        function start(from) {
            if (R) R.dispose();
            R = kit.round();
            var my = R;
            root.innerHTML = '';                        /* innerHTML = ''：把元素裡面的東西全部清掉 */
            from = from || 1;
            startAt = from;
            if (o.resume !== false && !o.scoreOf) Reaction.beginRun(o.id, from, o.scoreBase ? 0 : 1); else Reaction.entryRun = null;   /* 登記這一局從第幾關開始：優惠送的關卡不算成績（見 reaction_core.js） */
            S = { level: from, cleared: from - 1, lives: o.lives || 1, score: 0, over: false, finished: false, log: [] };
            /* 畫面最上方的資訊區（V1.58.0 統一，見 kit.top）：「第 N 關」列＋時間倒數橫條＋（o.steps 才有）步數橫條＋（o.tip 才有）說明文字 */
            top = kit.top(root, { steps: !!o.steps, tip: !!o.tip, time: !o.noTimer });
            elLv = top.lv; elInfo = top.info; bar = top.time || NO_BAR;
            stage = h('div', { 'class': 'rx-stage' });
            root.appendChild(stage);
            bar.clear();
            if (o.mountExtra) o.mountExtra(root, my);
            my.after(250, function () { nextLevel(from); });
        }

        function nextLevel(n) {
            if (R.dead || S.finished) return;
            tok++;
            dropCard();
            S.level = n;
            var my = R, myTok = tok;
            var cd = null;                              /* cd：這一關正在跑的倒數（kit.countdown 的回傳物件），同一時間只有一個 */
            if (api && api.stopTimer) api.stopTimer();  /* 上一關的倒數如果還在跑（例如測試用的跳關），先停掉 */
            stage.innerHTML = '';
            stage.className = 'rx-stage' + (o.stageClass ? ' ' + o.stageClass : '');
            bar.clear();                                /* 時間橫條回到「還沒開始」（只有底色） */
            if (top.steps) top.steps.clear();           /* 步數橫條也先藏起來，等這一關自己呼叫 api.steps 才出現 */
            api = {
                level: n, S: S, stage: stage, my: my, rand: Math.random, over: false, root: root, maxLevel: o.maxLevel,
                after: function (ms, fn) { return my.after(ms, function () { if (myTok === tok) fn(); }); },
                setInfo: function (t) { putInfo(t); },
                top: top,                               /* 畫面最上方的資訊區（kit.top 的回傳物件）：想在時間條旁邊多放東西的遊戲用（數字方格系列的得分條） */
                /* 說明文字（資訊區最下面一行，要 o.tip: true 才有）：api.setTip('請點擊…') */
                setTip: function (t) { top.setTip(t); },
                /* 步數倒數橫條（要 o.steps: true 才有）：api.steps(總步數[, 剩餘步數])＝這一關有幾步、剩幾步（第一次呼叫＝滿格）；
                   之後每用掉一步，呼叫 api.stepsLeft(剩餘步數)——從右邊開始減少，最後一格（最左邊）是橘色。 */
                steps: function (total, left) { if (top.steps) top.steps.set(left == null ? total : left, total); },
                stepsLeft: function (left) { if (top.steps) top.steps.set(left); },
                stopTimer: function () {
                    if (cd) { cd.stop(); cd = null; }
                },
                /* api.timer(毫秒, 時間到要做的事)：這一關開始倒數（時間倒數橫條由左向右增長，見 kit.countdown）；
                   回傳 { left(), total, cut(d), stop() }，cut(d)＝從剩餘時間扣掉 d 毫秒（選錯的罰時） */
                timer: function (ms, onTimeout) {
                    api.stopTimer();
                    cd = kit.countdown(my, bar, ms, function () {
                        if (myTok !== tok || api.over) return;
                        api.timedOut = true;             /* 時間到：成績不好時，舞獅用「昏倒」的臉（見 api.fail） */
                        onTimeout();
                    });
                    return cd;
                },
                /* api.redo(ms)：不算過關也不算失敗，同一關重新出題（例如搶十五打成和局） */
                redo: function (ms) {
                    if (api.over) return; api.over = true; api.stopTimer(); bar.clear();
                    my.after(ms || 0, function () { nextLevel(n); });
                },
                /* api.skip(ms)：不算過關也不算失敗，直接進下一關（例如「先記住」的暖身題） */
                skip: function (ms) {
                    if (api.over) return; api.over = true; api.stopTimer(); bar.clear();
                    my.after(ms || 0, function () { nextLevel(n + 1); });
                },
                pass: function (x) {
                    if (api.over) return; api.over = true; api.stopTimer(); bar.clear();
                    x = x || {};
                    S.cleared++; S.score += x.gain || 0;
                    if (x.log) S.log.push(x.log);
                    Sfx.play('ok'); paintHead();
                    var wait = x.delay != null ? x.delay : (o.passDelay != null ? o.passDelay : 700);
                    var last = o.maxLevel && n >= o.maxLevel;
                    if (o.passCard === false && !last && !x.manual) {     /* 連續動作的遊戲：不跳彈窗、不多停，直接接下一步 */
                        my.after(wait, function () { if (myTok === tok) nextLevel(n + 1); });
                        return;
                    }
                    var plan = kit.passPlan(wait, x.reveal), hold = plan.hold;       /* 過關畫面停多久、舞獅什麼時候出來（x.reveal：揭曉動畫演多久，毫秒，沒演完舞獅不出來），見 kit.passPlan */
                    if (x.manual && !last) my.after(plan.lion, function () { if (myTok === tok && !S.finished) kit.lion(root); });      /* 一般過關由 kit.passCard 叫；最後一關由 kit.result 叫 */
                    if (x.manual) {          /* 等玩家按「繼續下一關」才換關（只會換一次） */
                        var went = false;
                        my.after(hold, function () {
                            if (myTok !== tok || S.finished) return;
                            x.manual(function () { if (went || my.dead) return; went = true; if (last) finish(x, true); else nextLevel(n + 1); });
                        });
                    } else if (last) my.after(kit.endWait(hold, x.reveal), function () { if (myTok === tok) finish(x, true); });      /* 最後一關：直接進結算，不另外跳「通過」 */
                    else {
                        var head = /第\s*(\d+)\s*(關|題)/.exec((elLv && elLv.textContent) || '');       /* 彈窗的關號、「關／題」跟畫面上的標題一致 */
                        card = kit.passCard(my, { level: head ? +head[1] : n, unit: head ? head[2] : '關', host: root, hold: wait, reveal: x.reveal },
                            function () { if (myTok === tok && !S.finished) nextLevel(n + 1); });
                    }
                },
                fail: function (x) {
                    if (api.over) return; api.over = true; api.stopTimer();    /* 失敗：時間條停在原地（時間到的失敗，就停在整條紅色），不清掉 */
                    x = x || {};
                    Sfx.play('bad');
                    if (api.timedOut) kit.timedOut();
                    /* x.delay：玩家總共能看答案多久；x.reveal：其中揭曉動畫演多久（慢動作、倒帶重播…），沒演完舞獅不會出來（見 kit.endWait） */
                    my.after(kit.endWait(x.delay != null ? x.delay : 1500, x.reveal), function () { finish(x, false); });
                },
                lose: function (x) {
                    if (api.over) return S.lives;
                    S.lives--;
                    paintHead();
                    if (S.lives <= 0) { api.fail(x); return 0; }  /* api.fail({ delay, lines })：宣告「失敗」，delay 毫秒後進結算畫面，lines 是結算要多寫的說明行 */
                    Sfx.play('bad');
                    return S.lives;
                }
            };
            paintHead();
            if (global.Skin && Skin.fx) Skin.fx().clear();              /* 主題外觀（V1.73）：上一關還在飄的花瓣、彩帶先收掉，不要蓋到新的題目 */
            kit.lionClear(root);                        /* 上一關的舞獅也收掉 */
            o.setup(api);
        }

        function finish(x, allClear) {
            if (S.finished) return;
            S.finished = true;
            dropCard();
            var score = o.scoreOf ? o.scoreOf(S) : (o.scoreBase ? Math.min(S.cleared + o.scoreBase, o.maxLevel || 1e9) : S.cleared);   /* o.scoreBase：成績＝通過關數＋幾（撐到第幾關＝＋1） */
            var isNew = score > 0 ? Reaction.setBest(o.id, score, gt) : false;
            ctx.setMeta(fmtBest(Reaction.getBest(o.id)));
            var resume = null, leveled = o.resume !== false && !o.scoreOf;     /* leveled：成績＝過關數的闖關遊戲（才記關卡、才從最佳關卡 − 5 進場） */
            if (leveled && !allClear && S.level > 1) {
                var from = kit.resumeFrom(S.level);
                resume = { level: from, run: function () { start(from); } };
            }
            var credit = Reaction.creditOnly(o.id, score);      /* 這一局一關都沒真的通過：成績只是進場優惠送的關卡，不算（kit.result 會說明、不送排行榜） */
            var lines = (credit ? [] : (o.lines ? o.lines(S, allClear) : [])).concat((x && x.lines) || []);
            console.log('[' + (G && G.name || o.id) + '] 結算：成績 ' + score + (credit ? '（只是進場優惠送的關卡，不計入最佳）' : '') + (S.level ? '（停在第 ' + S.level + ' 關）' : ''));
            kit.result(root, {                          /* kit.result：顯示結算卡片（成績、評語、再玩一次…），並自動記最佳紀錄、送世界排行榜 */
                score: score,
                num: numText(score),
                label: o.rating ? o.rating(score, S) : '',
                lines: lines, isNew: isNew, note: o.note,
                sfx: allClear ? 'perfect' : (!credit && score >= (o.goodAt || 5) ? 'win' : 'fail'),
                onAgain: function () { start(1); },
                resume: resume, now: !!(x && x.now),    /* now：玩家按「返回」的結算，不等舞獅、馬上顯示 */
                level: leveled ? (allClear ? (o.maxLevel || S.level) : S.level) : null     /* V1.34.0：記住到過第幾關（見 kit.noteLevel） */
            });
        }

        if (G) {
            G.debug = {
                state: function () { return { level: S.level, cleared: S.cleared, lives: S.lives, score: S.score, over: !!(api && api.over), finished: S.finished }; },
                api: function () { return api; },
                solve: function () { return api && api.solve && api.solve(); },
                wrong: function () { return api && api.wrong && api.wrong(); },
                restart: function () { start(1); },
                goto: function (n) { if (R) { api && (api.over = true); nextLevel(n); } },
                info: function () { return api && api.info; }
            };
        }
        /* V1.34.0 進場：闖關遊戲從「個人最佳關卡的前一關」開始（沒玩過就是第 1 關；V1.65 起差距是 1）。
           o.scoreBase 有值＝成績本身就是「撐到第幾關」，舊紀錄換算關卡不用再 ＋1。 */
        var from0 = (o.resume !== false && !o.scoreOf) ? kit.entryLevel(o.id, o.scoreBase ? 0 : 1) : 1;
        start(from0);
        kit.entryNotice(o.id, from0);
        /* 自由解題遊戲：「返回」＝結束這一局（先結算，見檔頭說明）。回傳 true＝已經處理（顯示結算卡片），返回鈕不要離開 */
        Reaction.onLeave = o.leaveSettle ? function () {
            if (!S || S.finished || S.cleared < startAt) return false;   /* cleared 一開始就是 startAt − 1（跳過的關卡也算過了），所以「< startAt」＝這一局一題都還沒解開，直接離開 */
            if (api) api.over = true;
            finish({ now: true }, false);
            return true;
        } : function () {
            /* V1.57.0（玩家意見）：一般的闖關遊戲玩到一半按「返回」，用「已經完成的關卡」先結算——
               刷新了個人最佳而且有機會進前 30 名 → 跳出結算卡片＋恭喜彈窗（再按一次「返回」才離開）；刷新了但進不了榜 → 個人最佳照樣記下、直接離開；沒刷新 → 直接離開 */
            if (!S || S.finished || S.cleared < startAt) return false;
            var score = o.scoreOf ? o.scoreOf(S) : (o.scoreBase ? Math.min(S.cleared + o.scoreBase, o.maxLevel || 1e9) : S.cleared);
            if (!(score > 0)) return false;
            var verdict = kit.leaveVerdict(o.id, score, 'max');
            if (verdict === 'none') return false;
            if (verdict === 'silent') {
                Reaction.setBest(o.id, score, gt); Reaction.pendingBest = null;
                if (o.resume !== false && !o.scoreOf && S.level > 1) kit.noteLevel(o.id, S.level);   /* 到過第幾關也記下（下次進場從最佳關卡 − 4 開始） */
                return false;
            }
            if (api) api.over = true;
            finish({ now: true }, false);
            return true;
        };
    };

    /* ═══════════════════════════════════════════════════════════════
       kit.single(root, ctx, o)：單回合（一次機會）遊戲骨架
       ───────────────────────────────────────────────────────────────
       o.id／o.G／o.title（上方說明文字）／o.better（'min'|'max'）
       o.timeSec：時間限制（秒，V1.58.0）：這一回合開始就倒數（時間橫條在畫面最上方，由左向右增長），時間到還沒交卷 → 結算「時間到了」（沒有成績、不記最佳、不送排行榜）；
         單次機會的「靠眼睛調整／畫圖」遊戲一定要給（不然玩家卡住只能按返回），時間要寬裕。不給＝這款遊戲自己控制節奏（東西自己在動，例如兩針重疊、貓咪走山路）或考驗最短時間（成績就是用時）
       o.timeManual：（選填，V1.65）true＝不要一進回合就開始倒數，由遊戲在玩家按下開始時呼叫 api.startTimer()（遊戲有「準備好了按開始」遮罩時用）
       o.onTimeout(api, showResult)：（選填，V1.65）時間到的時候先呼叫它，讓遊戲有機會把「沒完成的部分」亮出來（例如乘法表抓錯：把還沒點的答案標成紅色）；
         它必須在適當的時候（例如停格 2 秒後）呼叫 showResult() 才會進「時間到了」的結算；沒給就直接進結算
       o.setup(api)：每一回合開始呼叫，在 api.stage 裡畫題目
       o.numText(v)：結算大字；o.rating(v)；o.sfx(v)（'perfect'|'win'|'fail'）
       o.fake4：預設 true（成績第 3、4 位為 0 時偽造成非 0，結算時只產生一次）；整數成績設 false
       誤差型成績（越小越好、完全命中是 0）：遊戲自己在交卷時用 Leaderboard.fakeTail(real) 產生成績，
       揭曉畫面與說明行都用它，再用 api.finish(real, { score: 那個成績 }) 交進來（V1.59.1）
       o.max：成績上限（偽造後不超過）
       api：
         api.stage／api.my／api.setTip(text)／api.stopTimer()
         api.finish(real, x)：（交卷時會自動停掉倒數）real 是真實成績；x.score（選填）是遊戲已經產生好的最終成績（給了就不再用 fake4）；x.lines 是結算說明行；x.sign（選填，＋1／−1）：結算大字加正負號
       ═══════════════════════════════════════════════════════════════ */
    kit.single = function (root, ctx, o) {
        var R = null, api = null, done = false, G = o.G;
        var better = o.better === 'min' ? lt : gt;
        function fmtBest(v) { return v == null ? '' : '最佳 ' + (o.fmtBest || o.numText)(v); }
        ctx.setMeta(fmtBest(Reaction.getBest(o.id)));

        function round() {
            if (R) R.dispose();
            R = kit.round();
            var my = R;
            done = false;
            root.innerHTML = '';
            /* 最上方的資訊區（V1.58.0 統一，見 kit.top）：說明文字；有 o.timeSec 才有時間倒數橫條 */
            var top = kit.top(root, { head: false, tip: o.title || ' ', time: !!o.timeSec });
            var tip = top.tip;                           /* tip：說明文字（操作說明、出錯的原因會寫在這裡） */
            var stage = h('div', { 'class': 'rx-stage' + (o.stageClass ? ' ' + o.stageClass : '') });
            root.appendChild(stage);
            var cd = null;                               /* cd：這一回合的倒數（kit.countdown 的回傳物件） */
            api = {
                stage: stage, my: my, root: root, rand: Math.random, tip: tip, over: false,   /* over：這一回合是否已經結束（交卷或時間到），遊戲的點擊處理要先檢查它 */
                restart: function () { round(); },
                setTip: function (t) { top.setTip(t); },
                stopTimer: function () { if (cd) { cd.stop(); cd = null; } },
                finish: function (real, x) {
                    if (done) return;
                    done = true; api.over = true; if (cd) { cd.stop(); cd = null; }
                    x = x || {};
                    var v = x.score != null ? x.score : (o.fake4 === false ? real : Leaderboard.fake4(real));
                    if (o.max != null && v > o.max) v = o.max;
                    console.log('[' + (G && G.name || o.id) + '] 實際 ' + Number(real).toFixed(6) + ' → 成績 ' + Number(v).toFixed(4));
                    var isNew = Reaction.setBest(o.id, v, better);
                    ctx.setMeta(fmtBest(Reaction.getBest(o.id)));
                    kit.result(root, {
                        /* x.sign（＋1／−1）：結算大字加上正負號（容量一半：＋倒太多、−倒太少）；成績與排行榜仍是不帶號的 v */
                        score: v, num: (x.sign ? (x.sign > 0 ? '+' : '−') : '') + o.numText(v), label: o.rating ? o.rating(v) : '',
                        lines: x.lines || [], isNew: isNew,
                        sfx: o.sfx ? o.sfx(v) : 'win', onAgain: round
                    });
                }
            };
            if (G) G.debug = o.debug ? o.debug(api) : {};
            if (global.Skin && Skin.fx) Skin.fx().clear();              /* 主題外觀（V1.73）：上一關還在飄的花瓣、彩帶先收掉，不要蓋到新的題目 */
            o.setup(api);
            /* 時間限制（V1.58.0）：時間橫條跑完還沒交卷 → 結算「時間到了」（沒有成績）。
               startTimer＝開始倒數；預設一進回合就倒數，遊戲自己有「按開始」的遮罩時給 o.timeManual: true，等玩家按下開始再呼叫 api.startTimer()（V1.65） */
            function startTimer() {
              if (!o.timeSec || cd || done) return;
              cd = kit.countdown(my, top.time, o.timeSec * 1000, function () {
                if (done) return;
                done = true; api.over = true; cd = null;
                top.setTip('時間到了');
                kit.flash(stage, false, my);
                kit.timedOut();                         /* 時間到：舞獅用昏倒的臉 */
                console.log('[' + (G && G.name || o.id) + '] 時間到了（' + o.timeSec + ' 秒），沒有成績');
                function showResult() {
                    if (my.dead) return;                 /* 玩家已經離開或重來了，就不用再結算 */
                    kit.result(root, {
                        num: '時間到了', label: '這一次沒有成績', lines: ['限時 ' + o.timeSec + ' 秒，還沒交卷'],
                        sfx: 'fail', againText: '再挑戰一次', onAgain: round
                    });
                }
                if (o.onTimeout) o.onTimeout(api, showResult); else showResult();
              });
            }
            api.startTimer = startTimer;
            if (o.timeSec && !o.timeManual) startTimer();
        }
        round();
    };
})(window);
