/* ═══════════════════════════════════════════════════════════════════
   menu_nav.js — 主選單（index.html）左上角的漢堡選單（V1.38.0）
   ───────────────────────────────────────────────────────────────────
   點左上角的漢堡按鈕，往下展開幾項（設定、我的成績、我的強項、我的訊息、安裝與離線、我有話要說、測試音效）：
     「設定」→ 設定彈窗：顯示暱稱、「修改暱稱」按鈕、「音樂音效」喇叭圖示（預設開；點一下切換，關掉＝全部靜音，跟遊戲裡右上角的喇叭是同一個開關）。
              暱稱的規則見 js/identity.js：沒有帳號的訪客還沒有暱稱（成績進世界前 30 名時才請他取），
              所以訪客的「修改暱稱」是灰的，旁邊給一顆「我已有帳號，登入」。
     「我有話要說」→ 意見彈窗：給「整個網站」的意見（介面、功能、操作、錯誤、想要的新遊戲）；
              跟各款遊戲結算彈窗的「我有話要說」是同一個彈窗，只是遊戲代號記成 'site'（MF_feedback 的「全站意見（主選單）」）。
     「成績」→ 成績彈窗：每款遊戲的世界名次，由前到後排；右邊的「玩」直接進那款遊戲。列表用手指上下拖曳，放手帶慣性（js/scroller.js，
              跟「選一個想玩的遊戲」、世界排行榜是同一個元件）。
              資料有兩個來源：
                ① 世界名次：資料庫 MF_get_my_ranks（Leaderboard.myRanks；只有進了前 30 名的遊戲才有名次，要登入才查）；
                ② 玩過但還沒進榜的遊戲：這支手機上的個人最佳（fm.reaction.best.<id>）。★ 只收「已確認是現行單位」的（.sync 記號，見 js/identity.js），
                   有些遊戲改版時換過成績單位，舊紀錄要等進那款遊戲時才會換算，直接顯示會是錯的數字。
              成績怎麼顯示（'12.3456 秒'、'第 21 關'）靠 js/score_specs.js（自動產生）加上 Leaderboard.fmt。
     「測試音效」→ 全畫面的測試頁：把 js/sfx.js 的全部音效（音效表 SFX、背景音樂、吹氣球與倒水的長音）排成一列一個的橫向大按鈕，
              每顆按鈕兩行：第一行是呼叫寫法（例如 Sfx.play('ok')），第二行是這個音效的說明；點一下就播放。
              背景音樂與長音是「點一下開始、再點一下停止」（亮底色＝正在播）。清單來自 Sfx.catalog()（sfx.js 的 CATALOG），新增音效不用改這裡。
              目前是靜音時不會出聲，頁面上會提醒到「設定」打開音樂音效。
   「我的訊息」見 js/messages.js（彈窗列出這位玩家提過的意見與開發者的回覆；有新回覆時漢堡按鈕有紅點、這一項旁邊有數字）。
   buildRows 是純函式（不碰網路、不碰畫面），Node 測試直接驗證（test/reaction/t_menunav.js）。
   ═══════════════════════════════════════════════════════════════════ */

(function (global) {
    'use strict';

    var h = global.UI.h;
    var LB = global.Leaderboard;
    var ID = global.Identity;
    var M = global.FMMenu;
    var KEY_BEST = 'fm.reaction.best.';
    /* 主選單的「我有話要說」：不屬於某一款遊戲，遊戲代號記成 'site'（supabase/MF_leaderboard.sql 有登記這個代號） */
    var SITE_FEEDBACK = { id: 'site' };
    var SITE_FEEDBACK_TEXT = {
        sub: '給整個「記憶模糊」的意見',
        placeholder: '介面好不好用、哪裡看不懂、遇到什麼問題、想要什麼新功能或新遊戲…想說什麼都可以。'
    };
    var SCROLL_THRESHOLD = 8;          /* 手指移動超過幾個舞台像素才算拖曳（沒超過就是點一下，「玩」按鈕照常收到點擊） */

    function sfx(name) { if (global.Sfx) { global.Sfx.unlock(); global.Sfx.play(name); } }  /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
    function toast(text) { if (global.Dlg && global.Dlg.toast) global.Dlg.toast(text); }
    function byId(id) { return document.getElementById(id); }

    /* ═══════════════════════════════════════════════════════════════
       一、純函式
       ═══════════════════════════════════════════════════════════════ */

    /* 成績列。
       o.ranks   資料庫回傳的 [ { game_id, rank, score }, … ]（進了前 30 名的遊戲）；
       o.bests   這支手機上「確認過單位」的個人最佳 { 遊戲id: 數字 }；
       o.order   選單裡全部遊戲的 id（照選單順序；不在裡面的 id 一律丟掉，同名次時也照這個順序）；
       o.recent  最近玩過的 id（最新的在前面）。
       回傳 { ranked: [ {id, rank, score} ]（依名次由前到後）, played: [ {id, score} ]（玩過但不在 ranked 裡，最近玩的在前面） }。 */
    function buildRows(o) {
        o = o || {};
        var order = {};
        (o.order || []).forEach(function (id, i) { order[id] = i; });  /* forEach：對陣列的每個元素各做一次 */
        var seen = {}, ranked = [];
        (o.ranks || []).forEach(function (x) {
            if (!x || order[x.game_id] == null || seen[x.game_id]) return;
            if (typeof x.rank !== 'number' || !(x.rank >= 1) || x.rank !== Math.floor(x.rank) || typeof x.score !== 'number' || !isFinite(x.score)) return;  /* Math.floor：無條件捨去成整數 */
            seen[x.game_id] = true;
            ranked.push({ id: x.game_id, rank: x.rank, score: x.score });
        });
        ranked.sort(function (a, b) { return (a.rank - b.rank) || (order[a.id] - order[b.id]); });  /* sort：排序；比較函式回傳負數代表 a 排前面、回傳正數代表 b 排前面 */

        var recent = {};
        (o.recent || []).forEach(function (id, i) { recent[id] = i; });
        var played = [];
        Object.keys(o.bests || {}).forEach(function (id) {
            var v = o.bests[id];
            if (order[id] == null || seen[id] || typeof v !== 'number' || !isFinite(v)) return;
            played.push({ id: id, score: v });
        });
        played.sort(function (a, b) {
            var ra = recent[a.id] != null ? recent[a.id] : 1e6, rb = recent[b.id] != null ? recent[b.id] : 1e6;
            return (ra - rb) || (order[a.id] - order[b.id]);
        });
        return { ranked: ranked, played: played };
    }

    /* 成績數字 → 顯示文字（'12.3456 秒'）；沒有這款遊戲的格式就照數字顯示 */
    function scoreText(id, v) {
        var spec = global.FM_SCORE_SPECS && global.FM_SCORE_SPECS[id];
        return spec ? LB.fmt(spec, v) : String(v);
    }

    /* 這支手機上「確認過單位」、而且有成績格式的個人最佳（見檔案開頭的說明） */
    function localBests() {
        var out = {}, st = global.UI.store;
        M.GAME_CELLS.forEach(function (c) {
            if (!(global.FM_SCORE_SPECS && global.FM_SCORE_SPECS[c.id])) return;
            var v = st.get(KEY_BEST + c.id, null);
            if (typeof v === 'number' && isFinite(v) && st.get(KEY_BEST + c.id + '.sync', false)) out[c.id] = v;
        });
        return out;
    }

    /* ═══════════════════════════════════════════════════════════════
       二、「設定」彈窗
       ═══════════════════════════════════════════════════════════════ */
    function openSettings() {
        var nickEl = h('div', { 'class': 'set-nick' });
        var hint = h('div', { 'class': 'set-hint' });
        var loginBtn = h('button', { 'class': 'pill pill--blue set-login', on: { click: function () { sfx('click'); ID.askLogin().then(paint); } } });
        var rename = h('button', { 'class': 'btn btn--sky btn--sm', text: '修改暱稱', on: { click: onRename } });

        /* 音樂音效：右邊一顆喇叭圖示，點一下開／關（預設是開；沒有存過靜音設定就是開）。
           跟遊戲裡右上角的喇叭共用同一個設定（Sfx.setMuted 存在 localStorage）：開＝喇叭有聲波，關＝喇叭打叉。 */
        var soundRow = null;
        if (global.Sfx) {
            var soundIco = h('span', { 'class': 'set-sound__ico' });
            soundRow = h('button', { 'class': 'set-sound', attrs: { role: 'switch' } }, [h('span', { 'class': 'set-sound__txt', text: '音樂音效' }), soundIco]);
            var paintSound = function () {
                var on = !global.Sfx.isMuted();
                soundIco.innerHTML = global.UI.icon(on ? 'volume' : 'mute');
                soundRow.classList.toggle('is-off', !on);  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
                soundRow.setAttribute('aria-checked', on ? 'true' : 'false');  /* setAttribute：設定元素的 HTML 屬性（例如 aria-label、data-xxx） */
                soundRow.setAttribute('aria-label', '音樂音效：' + (on ? '開' : '關'));
            };
            soundRow.addEventListener('click', function () {
                global.Sfx.setMuted(!global.Sfx.isMuted());
                paintSound();
                if (!global.Sfx.isMuted()) sfx('ok');           /* 剛打開聲音：播一聲讓他聽見 */
            });
            paintSound();
        }

        /* 開發者測試模式（js/devmode.js）：只有開發者帳號看得到（或目前開著——換了帳號也一定關得掉）。兩個勾選框只能勾一個。 */
        var devRow = null, DM = global.DevMode;
        if (DM && (DM.isDeveloper() || DM.switchedOn())) {
            var devOpts = [{ on: true, cls: 'set-dev__opt--test', text: '測試不記錄' }, { on: false, cls: 'set-dev__opt--ok', text: '正常' }].map(function (o) {
                var box = h('span', { 'class': 'set-dev__box', attrs: { 'aria-hidden': 'true' } });
                var el = h('button', { 'class': 'set-dev__opt ' + o.cls, type: 'button', attrs: { role: 'radio' } }, [box, h('span', { text: o.text })]);
                el.addEventListener('click', function () {
                    if (DM.switchedOn() === o.on) return;
                    DM.setSwitch(o.on); sfx('click'); paintDev();
                    toast(o.on ? '已開啟測試模式：所有遊戲都不記錄成績' : '已回到正常模式：成績照常記錄');
                });
                return { el: el, box: box, on: o.on };
            });
            devRow = h('div', { 'class': 'set-dev', attrs: { role: 'radiogroup', 'aria-label': '開發者測試模式' } }, devOpts.map(function (x) { return x.el; }));
            var paintDev = function () {
                devOpts.forEach(function (x) {
                    var picked = DM.switchedOn() === x.on;
                    x.box.textContent = picked ? '✅' : '☐';
                    x.el.setAttribute('aria-checked', picked ? 'true' : 'false');
                });
            };
            paintDev();
        }

        /* 依目前身分重畫暱稱區（登入、改暱稱之後也會呼叫） */
        function paint() {
            var st = LB.identityState(), nick = LB.getNick();
            nickEl.textContent = nick || '（還沒有暱稱）';     /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
            nickEl.classList.toggle('set-nick--none', !nick);
            var text = '', login = '';
            if (st === 'guest') { text = '成績進入世界前 30 名時，就能取暱稱。'; login = '我已有帳號，登入'; }
            else if (st === 'relogin') { text = '登入已經失效，請重新登入後再修改暱稱。'; login = '重新登入'; }
            else if (st === 'legacy') { text = '你的暱稱還沒有設密碼，按「修改暱稱」會先請你建立密碼。'; }
            hint.textContent = text;
            hint.hidden = !text;
            loginBtn.textContent = login;
            loginBtn.hidden = !login;
            rename.disabled = st === 'guest' || st === 'relogin';
        }

        function onRename() {
            var st = LB.identityState();
            if (st === 'legacy') { ID.ensureLegacy({}).then(paint); return; }
            if (st !== 'in') return;
            ID.ui.renameDialog().then(function (ok) { if (ok) { paint(); toast('暱稱已經改成「' + LB.getNick() + '」'); } });
        }

        Dlg.open({
            cls: 'dlg--set', title: '設定',
            children: [
                h('div', { 'class': 'set-row' }, [h('div', { 'class': 'set-label', text: '暱稱' }), nickEl]),
                hint, loginBtn, rename, soundRow, devRow
            ],
            buttons: [{ text: '關閉', kind: 'line', cls: 'nav-close' }]          /* 白底藍框藍字，高度 2/3（.nav-close） */
        });
        paint();
    }

    /* ═══════════════════════════════════════════════════════════════
       三、「成績」彈窗
       ═══════════════════════════════════════════════════════════════ */

    /* 一列：名次（前三名是金銀銅牌，沿用世界排行榜的樣式）｜遊戲名稱＋成績｜「玩」。r.rank 是 null＝玩過但還沒進榜（名次欄放「—」） */
    function rowEl(r) {
        var cell = M.gameById[r.id];
        var ranked = r.rank != null, top = ranked && r.rank <= 3;
        var cls = 'lb-row sc-row' + (top ? ' lb-row--top lb-row--r' + r.rank : (ranked ? (r.rank % 2 ? '' : ' lb-row--alt') : ' sc-row--played lb-row--alt'));
        var rank = top
            ? h('div', { 'class': 'lb-rank' }, [
                r.rank === 1 ? h('span', { 'class': 'lb-crown', html: global.UI.icon('crown') }) : null,
                h('span', { 'class': 'lb-medal', text: String(r.rank) })
            ])
            : h('div', { 'class': 'lb-rank lb-rank--n', text: ranked ? String(r.rank) : '—' });
        return h('div', { 'class': cls, attrs: { 'data-id': r.id } }, [
            rank,
            h('div', { 'class': 'sc-main' }, [
                h('div', { 'class': 'sc-name', text: cell.name }),
                h('div', { 'class': 'sc-score', text: scoreText(r.id, r.score) })
            ]),
            h('button', {
                'class': 'sc-play', text: '玩', attrs: { 'aria-label': '玩' + cell.name },
                on: { click: function (e) { e.stopPropagation(); M.pickGame(r.id); } }
            })
        ]);
    }

    var scoresCtl = null;                       /* 開著的「我的成績」彈窗（從選單標題列的 🏆 也能打開，避免連點疊兩層） */
    function openScores() {
        if (scoresCtl && scoresCtl.isOpen()) return scoresCtl;
        var limit = LB.CFG.LIMIT_DEFAULT;
        var sub = h('div', { 'class': 'lb-sub' });
        var note = h('div', { 'class': 'lb-note' });
        var list = h('div', { 'class': 'lb-list' });
        var thumb = h('div', { 'class': 'lb-thumb' });
        var viewport = h('div', { 'class': 'lb-viewport' }, [list, thumb]);
        var scroller = global.Scroller.make(viewport, list, thumb, { threshold: SCROLL_THRESHOLD });
        var closed = false;
        var order = M.GAME_CELLS.map(function (c) { return c.id; });  /* map：把陣列的每個元素轉換成別的東西，回傳新陣列 */

        /* ranks：資料庫的名次（可以是 null＝還沒拿到／連不上）；offline：連不上網路 */
        function render(ranks, offline) {
            var rows = buildRows({ ranks: ranks || [], bests: localBests(), order: order, recent: M.recentIds() });
            var st = LB.identityState();
            list.innerHTML = '';                        /* innerHTML = ''：把元素裡面的東西全部清掉 */
            if (!rows.ranked.length && !rows.played.length) {
                list.appendChild(h('div', { 'class': 'lb-msg lb-msg--first' }, [  /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
                    h('span', { html: global.UI.icon('trophy', 'lb-msg__icon') }),
                    h('div', { text: '還沒有成績' }),
                    h('div', { 'class': 'lb-msg__sub', text: '到「秒反應」玩一款吧！' })
                ]));
            } else {
                rows.ranked.forEach(function (r) { list.appendChild(rowEl(r)); });
                if (rows.played.length) {
                    list.appendChild(h('div', { 'class': 'sc-sep', text: rows.ranked.length ? '還沒進世界前 ' + limit + ' 名' : '你玩過的遊戲' }));
                    rows.played.forEach(function (r) { list.appendChild(rowEl({ id: r.id, rank: null, score: r.score })); });
                }
            }
            /* 副標題要短（標題右邊只放得下約 11 個字，太長會被「…」收掉） */
            if (rows.ranked.length) sub.textContent = '世界前 ' + limit + ' 名：' + rows.ranked.length + ' 款';
            else sub.textContent = st === 'in' ? '還沒進榜，繼續加油！' : '進前 ' + limit + ' 名就有名次';
            note.textContent = offline ? '目前連不上網路，世界名次先不顯示' : (rows.ranked.length || rows.played.length ? '名次依世界排行榜，點「玩」直接挑戰' : '');
            scroller.refresh();
        }

        scoresCtl = Dlg.open({
            tall: true, cls: 'dlg--scores dlg--top',
            onClose: function () { closed = true; scroller.destroy(); },
            children: [
                h('div', { 'class': 'lb-head' }, [
                    h('div', { 'class': 'lb-head__icon', html: global.UI.icon('trophy') }),
                    h('div', { 'class': 'lb-head__txt' }, [h('div', { 'class': 'lb-title', text: '🏆我的成績' }), sub])
                ]),
                viewport,
                note
            ],
            buttons: [{ text: '關閉', kind: 'line', cls: 'nav-close' }]          /* 白底藍框藍字，高度 2/3（.nav-close） */
        });

        /* 先畫上次存的名次（沒有就只畫玩過的），網路回來再更新 */
        var cached = LB.cachedMyRanks ? LB.cachedMyRanks() : null;
        render(cached, false);
        if (LB.myRanks && LB.isLoggedIn()) {
            var latest = cached, offline = false;
            LB.myRanks().then(function (list2) {
                if (closed) return;
                if (list2) latest = list2; else offline = true;
                render(latest, offline);
            });
            /* V1.57.3.2：順便跟帳號同步全部的個人最佳（別台裝置的新紀錄、管理者「否定本機成績」的重設），本機有變才重畫。
               以前只有進那款遊戲、或開頁面時距離上次同步超過一小時才同步，這裡看到的可能是舊的。 */
            if (ID && ID.syncBests) {
                ID.syncBests({ all: true }).then(function (r) {
                    if (!closed && r && r.ok) render(latest, offline);
                });
            }
        }
        return scoresCtl;
    }

    /* ═══════════════════════════════════════════════════════════════
       「測試音效」全畫面頁（清單來自 Sfx.catalog()，見 js/sfx.js 的 CATALOG）
       ═══════════════════════════════════════════════════════════════ */
    var SFX_HIT_MS = 260;                     /* 按下去之後，按鈕亮底色多久（毫秒） */
    var SFX_MUTED_TEXT = '目前是靜音，聽不到聲音：到「設定」打開「音樂音效」';
    var sfxCtl = null;                        /* 開著的「測試音效」頁（避免連點疊兩層） */

    function openSfxTest() {
        var S = global.Sfx;
        if (!S || !S.catalog) return null;
        if (sfxCtl && sfxCtl.isOpen()) return sfxCtl;
        var items = S.catalog();
        var note = h('div', { 'class': 'lb-note', text: S.isMuted() ? SFX_MUTED_TEXT : '點一下播放；背景音樂與長音再點一下停止' });
        var list = h('div', { 'class': 'lb-list sfxt-list' });
        var thumb = h('div', { 'class': 'lb-thumb' });
        var viewport = h('div', { 'class': 'lb-viewport' }, [list, thumb]);
        var scroller = global.Scroller.make(viewport, list, thumb, { threshold: SCROLL_THRESHOLD });
        var longOn = [];                          /* 正在播的背景音樂／長音（關掉頁面時要全部停掉）：[{ it, el }] */

        function setOn(it, el, on) {
            el.classList.toggle('is-on', on);
            el.setAttribute('aria-pressed', on ? 'true' : 'false');
            longOn = longOn.filter(function (x) { return x.el !== el; });
            if (on) longOn.push({ it: it, el: el });
        }
        function stopLong(x) {
            if (x.it.kind === 'bgm') S.stopBgm(); else S[x.it.stop]();
            setOn(x.it, x.el, false);
        }
        function press(it, el) {
            S.unlock();
            if (S.isMuted()) { note.textContent = SFX_MUTED_TEXT; toast(SFX_MUTED_TEXT); return; }
            if (it.kind === 'play') {
                (it.plays || [[undefined, 0]]).forEach(function (p) { S.play(it.name, p[0], p[1]); });
                el.classList.add('is-hit');
                global.setTimeout(function () { el.classList.remove('is-hit'); }, SFX_HIT_MS);
            } else if (el.classList.contains('is-on')) {
                stopLong({ it: it, el: el });
            } else {
                if (it.kind === 'bgm') S.bgm(it.name); else S[it.start]();
                setOn(it, el, true);
            }
        }
        items.forEach(function (it) {
            var el = h('button', {
                'class': 'sfxt-btn' + (it.kind === 'play' ? '' : ' sfxt-btn--long'), attrs: { type: 'button' },
                on: { click: function () { press(it, el); } }
            }, [
                h('span', { 'class': 'sfxt-call', text: it.call }),
                h('span', { 'class': 'sfxt-desc', text: it.desc })
            ]);
            list.appendChild(el);
        });

        sfxCtl = Dlg.open({
            tall: true, cls: 'dlg--sfxtest dlg--top',
            onClose: function () { longOn.slice().forEach(stopLong); scroller.destroy(); },
            children: [
                h('div', { 'class': 'lb-head' }, [
                    h('div', { 'class': 'lb-head__txt' }, [
                        h('div', { 'class': 'lb-title', text: '🔊測試音效' }),
                        h('div', { 'class': 'lb-sub', text: '共 ' + items.length + ' 個' })
                    ])
                ]),
                viewport,
                note
            ],
            buttons: [{ text: '關閉', kind: 'line', cls: 'nav-close' }]          /* 白底藍框藍字，高度 2/3（.nav-close） */
        });
        scroller.refresh();
        return sfxCtl;
    }

    /* ═══════════════════════════════════════════════════════════════
       四、漢堡按鈕與往下展開的選單
       ═══════════════════════════════════════════════════════════════ */
    function initNav() {
        var btn = byId('nav-btn'), pop = byId('nav-pop');
        if (!btn || !pop) return;
        byId('icon-nav').innerHTML = global.UI.icon('menu');
        byId('icon-nav-settings').innerHTML = global.UI.icon('gear');
        byId('icon-nav-scores').textContent = '🏆';        /* 「🏆我的成績」「👑我的強項」直接用 emoji 當圖示 */
        byId('icon-nav-strengths').textContent = '👑';
        byId('icon-nav-messages').textContent = '💬';       /* 「💬我的訊息」（js/messages.js） */
        byId('icon-nav-offline').innerHTML = global.UI.icon('download');
        byId('icon-nav-feedback').innerHTML = global.UI.icon('chat');
        byId('icon-nav-sfxtest').textContent = '🔊';       /* 「🔊測試音效」也直接用 emoji 當圖示 */

        function setOpen(on) {
            pop.hidden = !on;
            btn.setAttribute('aria-expanded', on ? 'true' : 'false');
        }
        btn.addEventListener('click', function (e) {
            e.stopPropagation();
            sfx('click');
            setOpen(pop.hidden);
        });
        /* 點選單以外的地方、按 Esc，都把選單收起來 */
        document.addEventListener('click', function (e) { if (!pop.hidden && !pop.contains(e.target)) setOpen(false); });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) setOpen(false); });

        byId('nav-settings').addEventListener('click', function () { setOpen(false); sfx('click'); openSettings(); });
        byId('nav-scores').addEventListener('click', function () { setOpen(false); sfx('click'); openScores(); });
        byId('nav-strengths').addEventListener('click', function () { setOpen(false); sfx('click'); if (global.FMStrengths) global.FMStrengths.open(); });
        byId('nav-messages').addEventListener('click', function () { setOpen(false); sfx('click'); if (global.FMMessages) global.FMMessages.open(); });
        byId('nav-offline').addEventListener('click', function () { setOpen(false); sfx('click'); if (global.OfflineDialog) global.OfflineDialog.show(); });
        byId('nav-feedback').addEventListener('click', function () { setOpen(false); sfx('click'); Dlg.feedback(SITE_FEEDBACK, SITE_FEEDBACK_TEXT); });
        byId('nav-sfxtest').addEventListener('click', function () { setOpen(false); sfx('click'); openSfxTest(); });
    }

    /* 給 Node 測試用（test/reaction/t_menunav.js） */
    global.FMNav = { buildRows: buildRows, scoreText: scoreText, openScores: openScores, openSfxTest: openSfxTest };

    global.UI.ready(initNav);
})(window);
