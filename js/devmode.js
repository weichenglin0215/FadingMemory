/* ═══════════════════════════════════════════════════════════════════
   devmode.js — 開發者測試模式（測試中玩的局，一律不記錄任何成績）
   ───────────────────────────────────────────────────────────────────
   目的：開發者用自己的帳號測試高關卡時，不能讓成績進到正式資料庫（這支手機上的「個人最佳」也不能記，
         否則切回正常模式時，下一次同步就會把它上傳）。
   什麼時候「不記錄」（DevMode.on() 回傳 true）：
     ① 主選單「設定」最下面勾了「測試不記錄」（存在這支瀏覽器，重開還是勾著，直到改回「正常」）；
     ② 從「選擇關卡」點了紅色號碼進場（網址帶 &nr=1），或進場關卡超過平常能選的範圍（只有開發者帳號做得到）；
     ③ 本機開發版（localhost 或直接開檔案）網址帶 &test=1（難度分析報告的圖片連結就是這樣開的）。
   不記錄的東西（各檔案呼叫 DevMode.on() 擋掉）：
     個人最佳成績、到過的最高關卡（reaction_core.js／reaction_kit.js）、世界排行榜與待送成績（leaderboard.js）、
     帳號個人最佳的上傳（identity.js；下載照常）、遊玩次數（plays.js）、五星評價（rating.js）。
     「我有話要說」照常送出（是刻意按下去的意見，不是成績）。
   這個開關只會「少記錄」，不會讓任何人多拿到好處，所以帳號名單寫在前端程式裡即可。
   ═══════════════════════════════════════════════════════════════════ */
(function (g) {
    'use strict';

    /* 開發者的測試帳號：暱稱與 UUID（player_id）兩個都符合才算。要增減帳號改這裡。 */
    var ACCOUNTS = [
        { nick: '開心花宅在家', id: '1f6ae593-d35f-4c10-a13a-5d71841227e4' },
        { nick: '阿公好開心', id: '49a65eea-1af7-4220-accf-7d0de93cc2a3' },
        { nick: '開心花手機', id: 'bbadd784-521b-4d97-8c39-4a87741d9d02' }
    ];
    var DEV_LEVELS = 30;                        /* 開發者帳號的「選擇關卡」至少列到第幾關 */
    var KEY = 'fm.dev.norecord';                /* 設定裡的勾選：true＝測試不記錄 */
    var BADGE_TEXT = '測試中・成績不記錄';

    function store() { return g.UI && g.UI.store; }
    function query() { return (g.location && g.location.search) || ''; }
    /* 是不是本機的開發版（不是雲端版本）：直接開檔案，或 localhost／127.0.0.1 */
    function isLocal(loc) {
        var l = loc || g.location || {}, host = String(l.hostname || '');
        return l.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(host) || /\.(localhost|test)$/.test(host);
    }
    /* 本機開發版＋網址帶 test=1 */
    function localTest() { return isLocal() && /[?&]test=1(&|$)/.test(query()); }
    function switchedOn() { var s = store(); return !!(s && s.get(KEY, false) === true); }
    function fromUrl() { return localTest() || /[?&]nr=1(&|$)/.test(query()); }

    /* 這一頁是不是「整頁不記錄」：進頁面那一刻就是測試模式，之後在別的分頁改回正常，這一頁仍然不記錄 */
    var latched = switchedOn() || fromUrl();

    var D = {
        ACCOUNTS: ACCOUNTS, DEV_LEVELS: DEV_LEVELS, KEY: KEY,
        isLocal: isLocal, localTest: localTest, switchedOn: switchedOn,
        /* 目前登入的是不是開發者帳號 */
        isDeveloper: function () {
            var LB = g.Leaderboard;
            if (!LB || !LB.peekPid || !LB.getNick) return false;
            var pid = String(LB.peekPid() || '').toLowerCase(), nick = LB.getNick() || '';
            return ACCOUNTS.some(function (a) { return a.id === pid && a.nick === nick; });
        },
        /* 現在要不要「不記錄」 */
        on: function () { return latched || switchedOn(); },
        /* 可不可以從任意關卡進場（開發者帳號，或本機的測試連結） */
        anyLevel: function () { return D.isDeveloper() || localTest(); },
        /* 這一頁從現在起不記錄（例如用紅色號碼進場） */
        latch: function () { latched = true; paint(); },
        /* 「設定」裡切換 */
        setSwitch: function (on) {
            var s = store();
            if (s) s.set(KEY, !!on);
            latched = !!on || fromUrl();
            paint();
        }
    };

    /* 畫面上的提醒：紅框＋下方一條紅色標籤（忘了關掉測試模式時看得到） */
    var badge = null;
    function paint() {
        var doc = g.document;
        if (!doc || !doc.body) return;
        if (D.on()) {
            if (!badge) {
                badge = doc.createElement('div');
                badge.className = 'devmode-badge';
                badge.appendChild(doc.createElement('span')).textContent = BADGE_TEXT;
                doc.body.appendChild(badge);
            }
        } else if (badge) {
            badge.parentNode.removeChild(badge);
            badge = null;
        }
    }
    D.paint = paint;

    if (g.document) {
        if (g.document.body) paint(); else g.document.addEventListener('DOMContentLoaded', paint);
    }
    if (g.addEventListener) g.addEventListener('storage', function (e) { if (!e.key || String(e.key).indexOf(KEY) >= 0) paint(); });

    g.DevMode = D;
})(typeof window === 'undefined' ? globalThis : window);
