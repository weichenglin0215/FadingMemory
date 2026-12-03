/* ═══════════════════════════════════════════════════════════════════
   messages.js — 主選單的「我的訊息」（V1.60.0.0）
   ───────────────────────────────────────────────────────────────────
   玩家在遊戲裡填「我有話要說」之後，開發者可以在 admin/feedback.html 回覆。這個檔案負責玩家這一邊：
     ① 打開主選單（index.html）之後，如果有「還沒勾過『下次不顯示』」的新回覆，跳出彈窗「新訊息」（只放還沒讀過的開發者回覆，沒有回覆的意見、已經勾過的都不放）：
          每則訊息顯示玩家自己當初的意見原文、開發者的回覆，最下面一個勾選框「下次不顯示此訊息」（預設打勾，見 DISMISS_DEFAULT）；
          按「關閉」（或用任何方式把彈窗關掉）時，打勾的訊息會通知資料庫標成已讀，之後不會再自動跳出來（換手機也一樣，因為記在資料庫）；
          沒打勾的，下次打開主選單還會再跳。
     ② 漢堡選單的「我的訊息」：彈窗列出這位玩家提過的全部意見與開發者的回覆（沒有回覆的標示「還沒有回覆」），新的在前，
          可以隨時回頭看。打開它就算「看過了」：目前列出的新回覆會一起標成已讀（這一次畫面上還是會標「新」）。
     ③ 有新回覆時：漢堡按鈕右上角出現紅點、「我的訊息」旁邊顯示幾則新回覆。
   資料與網路都在 js/leaderboard.js（Leaderboard.myMessages／cachedMyMessages／dismissMessages；訪客只要沒給過意見就完全不連網）；
   這裡只管畫面。資料庫在 supabase/MF_leaderboard.sql 第 5B 節（MF_messages）。
   ★ 將來要做「玩家之間互留訊息」：資料表 MF_messages 已經是通用的訊息匣（kind、sender_id），這個彈窗的卡片（cardEl）只要多一種
     「誰寄的」的標題就能沿用。
   純函式（pendingItems、shortDate、replyLabel）不碰畫面，Node 測試直接驗證（test/reaction/t_messages.js）。
   ═══════════════════════════════════════════════════════════════════ */

(function (global) {
    'use strict';

    var h = global.UI.h;
    var LB = global.Leaderboard;
    var DISMISS_DEFAULT = true;          /* 新回覆彈窗裡「下次不顯示此訊息」預設有沒有打勾：true＝按「關閉」就當作看過了；改 false＝玩家要自己勾，沒勾的每次打開主選單都會再跳 */
    var POPUP_DELAY_MS = 1200;           /* 主選單打開之後，等多久才查訊息、跳彈窗（不跟進場的其他讀取搶頻寬，也讓玩家先看到選單） */
    var WAIT_FREE_MS = 500;              /* 別的彈窗開著時，每隔多久再看一次它關了沒 */
    var WAIT_FREE_MAX = 120;             /* 最多看幾次（500 毫秒 × 120 ＝ 1 分鐘）；一直有彈窗開著就放棄，只留紅點 */
    var LOAD_TTL_FALLBACK_MS = 10000;    /* Leaderboard.CFG.MSG_LOAD_TTL_MS 讀不到時用的快取時間 */
    var SCROLL_THRESHOLD = 8;           /* 手指移動超過幾個舞台像素才算拖曳（沒超過就是點一下，勾選框照常收到點擊） */
    var QUOTE_MAX = 300;                 /* 卡片裡玩家自己的意見最多顯示幾個字（太長的用「…」收尾） */

    function sfx(name) { if (global.Sfx) { global.Sfx.unlock(); global.Sfx.play(name); } }

    /* ═══════════════════════════════════════════════════════════════
       一、純函式
       ═══════════════════════════════════════════════════════════════ */

    /* 資料庫的時間字串 → Date（Postgres 會給 6 位小數，瀏覽器只保證看得懂 3 位，所以先砍掉多的）；看不懂回傳 null */
    function parseTime(s) {
        if (!s) return null;
        var d = new Date(String(s).replace(/(\.\d{3})\d+/, '$1'));
        return isNaN(d.getTime()) ? null : d;
    }
    /* 「2026-12-03」（這支手機的時區）；看不懂回傳空字串 */
    function shortDate(s) {
        var d = parseTime(s);
        if (!d) return '';
        function p2(n) { return n < 10 ? '0' + n : String(n); }
        return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
    }

    /* 還沒勾過「下次不顯示」的新回覆（新的在前）。items 是 Leaderboard.myMessages 回傳的清單 */
    function pendingItems(items) {
        return (Array.isArray(items) ? items : []).filter(function (it) { return it && it.reply && !it.reply.dismissed; });
    }

    /* 玩家的意見原文：太長的用「…」收尾（以字為單位，不會切到一半的表情符號） */
    function clip(text, max) {
        var a = Array.from(String(text || ''));
        return a.length > max ? a.slice(0, max).join('') + '…' : a.join('');
    }

    /* 卡片上方那一行小字：「你的意見・零秒出手・2026-12-03」；遊戲名稱是空的（例如主選單的全站意見）就寫「給整個網站的意見」 */
    function metaText(it) {
        var parts = ['你的意見', it.game_title || '整個網站'];
        var d = shortDate(it.created_at);
        if (d) parts.push(d);
        return parts.join('・');
    }
    /* 回覆那一行小字：「開發者回覆・2026-12-04」 */
    function replyLabel(it) {
        var d = it.reply ? shortDate(it.reply.at) : '';
        return d ? '開發者回覆・' + d : '開發者回覆';
    }

    /* ═══════════════════════════════════════════════════════════════
       二、卡片與清單
       ═══════════════════════════════════════════════════════════════ */

    /* 一則訊息的卡片。o.check＝true：最下面加「下次不顯示此訊息」勾選框（新回覆彈窗用）；o.fresh＝true：回覆旁標「新」。
       回傳 { el, input（勾選框；沒有就是 null）, item } */
    function cardEl(it, o) {
        o = o || {};
        var kids = [];
        if (it.message) {
            kids.push(h('div', { 'class': 'msg-meta', text: metaText(it) }));
            kids.push(h('div', { 'class': 'msg-quote', text: clip(it.message, QUOTE_MAX) }));
        }
        var input = null;
        if (it.reply) {
            kids.push(h('div', { 'class': 'msg-label' }, [
                h('span', { text: replyLabel(it) }),
                o.fresh ? h('span', { 'class': 'msg-new', text: '新' }) : null
            ]));
            kids.push(h('div', { 'class': 'msg-body', text: it.reply.body }));
            if (o.check) {
                input = h('input', { attrs: { type: 'checkbox' } });
                input.checked = DISMISS_DEFAULT;
                kids.push(h('label', { 'class': 'msg-check' }, [input, h('span', { text: '下次不顯示此訊息' })]));
            }
        } else {
            kids.push(h('div', { 'class': 'msg-wait', text: '還沒有回覆（開發者不一定每則都會回覆，謝謝你的意見！）' }));
        }
        return { el: h('div', { 'class': 'msg-card' + (it.reply ? '' : ' msg-card--wait') }, kids), input: input, item: it };
    }

    /* 可拖曳捲動的清單視窗（沿用世界排行榜的 .lb-viewport／.lb-thumb；內容放在 .msg-list）。回傳 { viewport, list, scroller } */
    function scrollBox() {
        var list = h('div', { 'class': 'msg-list' });
        var thumb = h('div', { 'class': 'lb-thumb' });
        var viewport = h('div', { 'class': 'lb-viewport msg-viewport' }, [list, thumb]);
        return { viewport: viewport, list: list, scroller: global.Scroller.make(viewport, list, thumb, { threshold: SCROLL_THRESHOLD }) };
    }

    /* 通知資料庫：這些訊息「下次不顯示」。items：要標的訊息（myMessages 回傳的列） */
    function markSeen(items) {
        var list = [];
        (items || []).forEach(function (it) { if (it && it.reply && typeof it.pid === 'string') list.push({ pid: it.pid, id: it.reply.id }); });
        if (!list.length || !LB || !LB.dismissMessages) return Promise.resolve();
        return LB.dismissMessages(list).then(refreshBadge, refreshBadge);
    }

    /* ═══════════════════════════════════════════════════════════════
       三、新回覆彈窗（打開主選單時）
       ═══════════════════════════════════════════════════════════════ */
    var popupCtl = null;

    function showNewPopup(items) {
        if (popupCtl && popupCtl.isOpen()) return popupCtl;
        var box = scrollBox(), cards = [];
        items.forEach(function (it) { var c = cardEl(it, { check: true }); cards.push(c); box.list.appendChild(c.el); });
        sfx('ok');
        popupCtl = global.Dlg.open({
            cls: 'dlg--msgs dlg--top', title: '💬 新訊息', sub: '開發者回覆了你的意見',
            children: [box.viewport],
            buttons: [{ text: '關閉', kind: 'line', cls: 'nav-close' }],
            onClose: function () {
                box.scroller.destroy();
                markSeen(cards.filter(function (c) { return c.input && c.input.checked; }).map(function (c) { return c.item; }));
            }
        });
        box.scroller.refresh();
        return popupCtl;
    }

    /* ═══════════════════════════════════════════════════════════════
       四、「我的訊息」彈窗（漢堡選單）
       ═══════════════════════════════════════════════════════════════ */
    var listCtl = null;

    function openMessages() {
        if (listCtl && listCtl.isOpen()) return listCtl;
        var box = scrollBox(), note = h('div', { 'class': 'lb-note' }), sub = h('div', { 'class': 'lb-sub' });
        var closed = false, seenOnce = {};     /* seenOnce：這一次打開已經標過已讀的訊息編號（網路回來重畫時不要重複通知） */

        function render(res, offline) {
            var items = res ? res.items : [];
            box.list.innerHTML = '';
            if (!items.length) {
                box.list.appendChild(h('div', { 'class': 'lb-msg lb-msg--first' }, [
                    h('div', { text: res ? '還沒有訊息' : (offline ? '目前連不上網路' : '讀取中…') }),
                    h('div', { 'class': 'lb-msg__sub', text: res ? '在遊戲結算畫面按「我有話要說」留下意見，開發者回覆之後會出現在這裡。' : '' })
                ]));
            } else {
                items.forEach(function (it) { box.list.appendChild(cardEl(it, { fresh: !!(it.reply && !it.reply.dismissed) }).el); });
            }
            var n = pendingItems(items).length;
            sub.textContent = items.length ? '共 ' + items.length + ' 則' + (n ? '，' + n + ' 則新回覆' : '') : '';
            note.textContent = offline && items.length ? '目前連不上網路，先顯示上次看到的' : '';
            box.scroller.refresh();
            /* 看過了：目前列出的新回覆標成已讀（畫面上這一次還是標「新」） */
            var fresh = pendingItems(items).filter(function (it) { return !seenOnce[it.reply.id]; });
            fresh.forEach(function (it) { seenOnce[it.reply.id] = true; });
            if (fresh.length && res && !offline) markSeen(fresh);
        }

        listCtl = global.Dlg.open({
            tall: true, cls: 'dlg--msgs dlg--msgslist dlg--top',
            onClose: function () { closed = true; box.scroller.destroy(); },
            children: [
                h('div', { 'class': 'lb-head' }, [
                    h('div', { 'class': 'lb-head__txt' }, [h('div', { 'class': 'lb-title', text: '💬我的訊息' }), sub])
                ]),
                box.viewport,
                note
            ],
            buttons: [{ text: '關閉', kind: 'line', cls: 'nav-close' }]
        });
        var cached = LB.cachedMyMessages ? LB.cachedMyMessages() : null;
        render(cached, false);
        if (LB.myMessages) {
            LB.myMessages({ force: true }).then(function (r) {
                if (closed) return;
                if (r) render(r, false); else render(cached, true);
            });
        }
        return listCtl;
    }

    /* ═══════════════════════════════════════════════════════════════
       五、紅點與開頁面時的檢查
       ═══════════════════════════════════════════════════════════════ */
    /* 漢堡按鈕的紅點與「我的訊息」旁的數字；res 沒給就看本機快取 */
    function refreshBadge(res) {
        var r = (res && res.items) ? res : (LB && LB.cachedMyMessages ? LB.cachedMyMessages() : null);
        var n = r ? pendingItems(r.items).length : 0;
        var btn = document.getElementById('nav-btn'), badge = document.getElementById('nav-messages-badge');
        if (btn) btn.classList.toggle('has-msg', n > 0);
        if (badge) { badge.hidden = n === 0; badge.textContent = n > 9 ? '9+' : String(n); }
        return n;
    }

    /* 別的彈窗開著就不打斷，每 WAIT_FREE_MS 看一次它關了沒，關了才跳「新訊息」（最多等 WAIT_FREE_MAX 次，一直開著就放棄、只留紅點）。
       跳之前用「最新的」本機快取重算要放哪幾則：等的時候玩家可能已經自己打開「我的訊息」看過了，那就不用再跳。回傳 Promise */
    function showWhenFree(r, tries) {
        if (!document.querySelector('.dlg')) {
            var now = (LB.cachedMyMessages && LB.cachedMyMessages()) || r;
            var list = pendingItems(now.items);
            refreshBadge(now);
            if (list.length) showNewPopup(list);
            return Promise.resolve();
        }
        if (tries <= 0) return Promise.resolve();
        return global.UI.wait(WAIT_FREE_MS).then(function () { return showWhenFree(r, tries - 1); });
    }

    /* 主選單載入後：稍等一下再查，有新回覆就跳彈窗。
       查的時候只接受 CFG.MSG_LOAD_TTL_MS（10 秒）以內的快取，不是 5 分鐘：不然開發者剛回覆、玩家幾分鐘內重新開網頁，用的還是舊結果、看不到新訊息 */
    function checkOnLoad() {
        if (!LB || !LB.myMessages || !global.Dlg) return Promise.resolve();
        refreshBadge();
        var ttl = (LB.CFG && typeof LB.CFG.MSG_LOAD_TTL_MS === 'number') ? LB.CFG.MSG_LOAD_TTL_MS : LOAD_TTL_FALLBACK_MS;
        return global.UI.wait(POPUP_DELAY_MS).then(function () { return LB.myMessages({ maxAge: ttl }); }).then(function (r) {
            if (!r) return;
            refreshBadge(r);
            if (!pendingItems(r.items).length) return;
            return showWhenFree(r, WAIT_FREE_MAX);
        });
    }

    global.FMMessages = {
        open: openMessages, checkOnLoad: checkOnLoad, refreshBadge: refreshBadge, showNewPopup: showNewPopup,
        pendingItems: pendingItems, shortDate: shortDate, metaText: metaText, replyLabel: replyLabel, clip: clip, cardEl: cardEl,
        DISMISS_DEFAULT: DISMISS_DEFAULT
    };

    global.UI.ready(checkOnLoad);
})(window);
