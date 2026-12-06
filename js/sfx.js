/* ═══════════════════════════════════════════════════════════════════
   sfx.js — 秒反應的共用音效模組（全部用 Web Audio 即時合成，不用任何音檔）
   ───────────────────────────────────────────────────────────────────
   · 風格：歡樂的 8-bit 電子遊戲音（方波＋三角波＋雜訊），靈感來自老任天堂風格，
     但每一個音效、每一段音樂都是這裡自己編的，不是任何現成曲子。
   · 所有遊戲用同一組音效，所以「答對／答錯／過關／失敗」聽起來永遠一致：
       Sfx.play('ok')       答對、點到正確目標（清脆的兩音「叮」）
       Sfx.play('bad')      答錯、點錯（低沉往下滑的「咚」）
       Sfx.play('tick')     倒數、節拍的短滴聲
       Sfx.play('go')       倒數結束、開始（高音「嗶」）
       Sfx.play('click')    一般按鍵的輕觸聲
       Sfx.play('win')      過關（往上的琶音）
       Sfx.play('perfect')  超級好成績（長一點的歡呼）
       Sfx.play('fail')     挑戰失敗（往下掉的短旋律）
       Sfx.play('pop')      爆破（氣球、泡泡）
       Sfx.play('whoosh')   揮過、滑過
       Sfx.play('zoom')     鏡頭推進（往上掃的音）
       Sfx.play('flip')     翻牌、換字
       Sfx.play('noteL'/'noteC'/'noteR')  三個位置的短音（C5／E5／G5），Sfx.play('kick') 底鼓
       Sfx.play('fanfare')  進榜的歡呼號角（約 3 秒，世界排行榜用）
       Sfx.play('boom')     煙火爆開（低沉的「咚」加一串閃亮高音，世界排行榜用）
       Sfx.play('bombmake') 獲得爆炸方格（往上衝的「咻」加一串閃亮的上行音；連號長龍、拖曳湊十）
       Sfx.play('bombblast') 引爆爆炸方格（低沉的轟隆加碎裂的雜訊）
       Sfx.play('bombhit', i) 爆炸的光束衝破一格（短促的碎裂聲；i＝第幾格，音高一格比一格高）
       Sfx.play('shuffle')  沒有可消除的方塊、重新安排盤面（三個往下的短音）
     Sfx.play(名稱, 參數, 延遲秒數)：參數是給音效函式用的（只有 bombhit 用到）；延遲秒數＝幾秒之後才播（用 Web Audio 的時間排程，比 setTimeout 準，動畫要「在某個時間點出聲」時用）。
   · 音效目錄：Sfx.catalog()＝每個音效的呼叫寫法與說明（CATALOG），主選單漢堡選單的「測試音效」頁用它列出全部音效；
     新增音效時 SFX 表與 CATALOG 都要加（測試 t_sfxtest.js 會檢查）。
   · 結算背景音樂：Sfx.bgm('result') 開始循環、Sfx.stopBgm() 停止（重複呼叫不會重頭播）。
     js/reaction.js 會自己偵測結算畫面（有 data-sfx 或 .rx-result__num 的卡片）
     自動播「過關／失敗」短旋律，接著接上背景音樂；卡片被移除就停。
   · 長音：Sfx.inflateStart()／Sfx.inflateStop()（吹氣球按住時音高一路往上）、
     Sfx.pourStart()／Sfx.pourStop()（倒水的嘩啦聲）。
   · 靜音：Sfx.setMuted(true)／Sfx.toggle()，設定記在 localStorage（fm.sfx.muted），
     右上角的喇叭按鈕就是用這個。
   · 瀏覽器規定：要有「使用者手勢」之後 AudioContext 才會真的出聲，所以
     reaction.js 在整個頁面的 pointerdown／pointerup／click／keydown 都會呼叫
     Sfx.unlock()；沒有出聲只會是安靜，不會報錯，也不會卡住遊戲。
   ═══════════════════════════════════════════════════════════════════ */

/* 【新手導讀：Web Audio 是什麼】瀏覽器內建的聲音合成功能。想像一組電子樂器：「振盪器 Oscillator」產生固定波形的聲音（方波、三角波…），「增益 Gain」控制音量，「濾波器 Filter」改變音色，把它們用 connect() 接起來，最後接到 destination（喇叭）就會出聲。這個檔案完全用這些零件即時合成音效，不需要任何音檔。 */
(function (global) {
    'use strict';

    var KEY_MUTED = 'fm.sfx.muted';
    /* ctx：AudioContext（整個聲音系統），第一次需要時才建立 */
    var ctx = null;          /* AudioContext，第一次需要時才建立 */
    /* master：總音量節點，所有聲音都要先經過它再到喇叭，所以靜音只要把它設成 0 */
    var master = null;       /* 總音量 */
    /* noiseBuf：一段預先做好的白噪音（隨機的聲音），爆破、水聲、刷過聲共用 */
    var noiseBuf = null;     /* 一段白噪音，爆破／刷過的聲音共用 */
    var muted = false;
    /* 讀取上次的靜音設定（localStorage 可能不能用，所以包 try/catch） */
    try { muted = global.localStorage.getItem(KEY_MUTED) === '1'; } catch (e) { }

    /* 總音量 0.5 */
    var MASTER_VOL = 0.5;

    /* ═══ 省電（V1.63.0.0 玩家意見：玩這個遊戲很耗電）═══
       聲音系統（AudioContext）只要開著，就算沒有任何聲音，手機的音訊晶片也一直在工作，iPhone 上特別耗電。
       所以：超過 IDLE_MS 沒有碰畫面、也沒有播聲音，就讓它休眠（suspend）；一有觸碰或要播聲音就馬上叫醒（resume）。
       切到別的 App／分頁時立刻休眠。背景音樂或按住中的長音播放時不休眠。 */
    var IDLE_MS = 20000;
    var idleTimer = null;
    function busy() { return !!(bgmName || Sfx._inf || Sfx._pour); }   /* 還有持續中的聲音 */
    function sleepNow() {
        if (idleTimer) { global.clearTimeout(idleTimer); idleTimer = null; }
        if (ctx && ctx.state === 'running' && ctx.suspend) { try { ctx.suspend(); } catch (e) { } }
    }
    /* 重新開始計算「閒置多久」 */
    function armIdle() {
        if (!global.setTimeout || !global.clearTimeout) return;   /* 沒有計時器的環境（例如影片工具的離線配音）就不做省電 */
        if (idleTimer) global.clearTimeout(idleTimer);
        idleTimer = global.setTimeout(function () { idleTimer = null; if (busy()) armIdle(); else sleepNow(); }, Sfx.idleMs);
    }
    /* 叫醒聲音系統（休眠中才需要）；排進去的聲音會在醒來後照順序播出 */
    function wake() {
        if (!ctx || muted) return;
        if (ctx.state !== 'running' && ctx.state !== 'closed' && ctx.resume) { try { var p = ctx.resume(); if (p && p.catch) p.catch(function () { }); } catch (e) { } }
        armIdle();
    }

    /* ensure：確保 AudioContext 存在（沒有就建立）；瀏覽器不支援就回傳 null，後面的函式遇到 null 就安靜地什麼都不做 */
    function ensure() {
        if (ctx) return ctx;
        var AC = global.AudioContext || global.webkitAudioContext;
        if (!AC) return null;
        try {
            ctx = new AC();
            master = ctx.createGain();
            master.gain.value = muted ? 0 : MASTER_VOL;
            master.connect(ctx.destination);
        } catch (e) { ctx = null; }
        return ctx;
    }

    /* 音名轉頻率：MIDI 音符編號 69 是 A4＝440Hz，每升高 12 個編號頻率就加倍（所以用 2 的次方） */
    /* 音名 → 頻率：midi 69＝A4＝440Hz */
    function hz(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }

    /* tone：發出一個音。freq 頻率、t0 開始時間、dur 長度；o.type 波形（square 方波＝8-bit 風格、triangle 三角波、sine 正弦、sawtooth 鋸齒）、o.slideTo 結尾音高（滑音） */
    /* 一個音：type 波形、vol 音量、slideTo 結尾音高（做滑音）、attack／release 淡入淡出 */
    function tone(freq, t0, dur, o) {
        var c = ensure();
        if (!c) return null;
        o = o || {};
        var osc = c.createOscillator();
        var g = c.createGain();
        /* osc.type：波形 */
        osc.type = o.type || 'square';
        osc.frequency.setValueAtTime(freq, t0);
        if (o.slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.slideTo), t0 + dur);
        var vol = o.vol == null ? 0.18 : o.vol;
        var atk = o.attack == null ? 0.004 : o.attack;
        /* 音量包絡：開始時快速升到音量 (attack)，然後指數下降到幾乎 0，聽起來像彈出來的聲音，不會有「啪」的爆音 */
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(vol, t0 + atk);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        osc.connect(g);
        g.connect(o.output || master);
        osc.start(t0);
        osc.stop(t0 + dur + 0.03);
        return osc;
    }

    /* noise：發出一段噪音（爆破聲、水聲）。用帶通／高通濾波器決定聽起來高或低 */
    function noise(t0, dur, o) {
        var c = ensure();
        if (!c) return;
        o = o || {};
        /* 第一次用時才建立噪音緩衝區：填入隨機數字 −1 ～ 1 */
        if (!noiseBuf) {
            noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
            var d = noiseBuf.getChannelData(0);
            for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        }
        var src = c.createBufferSource();
        src.buffer = noiseBuf;
        src.loop = true;
        var f = c.createBiquadFilter();
        f.type = o.filter || 'bandpass';
        f.frequency.setValueAtTime(o.freq || 2000, t0);
        if (o.freqTo) f.frequency.exponentialRampToValueAtTime(o.freqTo, t0 + dur);
        f.Q.value = o.q == null ? 0.8 : o.q;
        var g = c.createGain();
        var vol = o.vol == null ? 0.2 : o.vol;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(vol, t0 + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        src.connect(f);
        f.connect(g);
        g.connect(o.output || master);
        src.start(t0);
        src.stop(t0 + dur + 0.03);
    }

    /* seq：依序發出一串音符（notes 是 MIDI 編號，null 代表休止） */
    /* 一串音：notes＝[midi 或 null(休止)]，每個音 step 秒 */
    function seq(notes, t0, step, o) {
        for (var i = 0; i < notes.length; i++) {
            if (notes[i] != null) tone(hz(notes[i]), t0 + i * step, step * (o && o.len ? o.len : 0.95), o);
        }
    }

    /* 音效表 SFX：每個音效是一個函式，t 是開始時間；呼叫 Sfx.play('ok') 就會執行對應的函式 */
    /* ═══ 音效表 ═══ */
    var SFX = {
        /* 答對：兩個高音的「叮」（B5→E6），金幣聲的感覺 */
        ok: function (t) {
            tone(hz(83), t, 0.07, { vol: 0.16 });
            tone(hz(88), t + 0.07, 0.32, { vol: 0.16 });
        },
        /* 答錯：往下滑的低音「咚」 */
        bad: function (t) {
            tone(220, t, 0.14, { type: 'sawtooth', vol: 0.16, slideTo: 130 });
            tone(131, t + 0.12, 0.28, { type: 'triangle', vol: 0.22, slideTo: 70 });
        },
        tick: function (t) { tone(1000, t, 0.045, { vol: 0.1 }); },
        /* 心跳複製：三個位置各一個短音（C5／E5／G5），打對時發出，湊起來像小旋律；kick 是每一拍的底鼓 */
        noteL: function (t) { tone(hz(72), t, 0.12, { vol: 0.16, type: 'triangle' }); },
        noteC: function (t) { tone(hz(76), t, 0.12, { vol: 0.16, type: 'triangle' }); },
        noteR: function (t) { tone(hz(79), t, 0.12, { vol: 0.16, type: 'triangle' }); },
        kick: function (t) { tone(150, t, 0.1, { vol: 0.2, type: 'sine', slideTo: 55 }); },
        go: function (t) { tone(hz(84), t, 0.22, { vol: 0.16 }); },
        click: function (t) { tone(hz(79), t, 0.05, { vol: 0.1, type: 'triangle' }); },
        flip: function (t) { tone(hz(72), t, 0.04, { vol: 0.09 }); tone(hz(76), t + 0.04, 0.05, { vol: 0.09 }); },
        /* 過關：C 大調往上的琶音 */
        win: function (t) {
            seq([72, 76, 79, 84, 88], t, 0.075, { vol: 0.15 });
            tone(hz(91), t + 0.375, 0.3, { vol: 0.14 });
            tone(hz(96), t + 0.5, 0.55, { vol: 0.15 });
        },
        /* 超級好：更長的歡呼＋和弦 */
        perfect: function (t) {
            seq([67, 72, 76, 79, 84, 79, 84, 88], t, 0.085, { vol: 0.15 });
            [72, 76, 79, 84].forEach(function (m) { tone(hz(m), t + 0.7, 0.7, { vol: 0.09, type: 'triangle' }); });  /* forEach：對陣列的每個元素各做一次 */
            tone(hz(96), t + 0.7, 0.55, { vol: 0.1 });
            tone(hz(100), t + 0.85, 0.55, { vol: 0.15 });
        },
        /* 失敗：往下掉的短旋律（最後一個音拖長下滑） */
        fail: function (t) {
            seq([67, 66, 65], t, 0.16, { vol: 0.15, type: 'square' });
            tone(hz(64), t + 0.48, 0.6, { vol: 0.17, type: 'triangle', slideTo: hz(58) });
        },
        pop: function (t) {
            noise(t, 0.16, { freq: 1800, q: 0.6, vol: 0.4 });
            tone(180, t, 0.1, { type: 'triangle', vol: 0.2, slideTo: 60 });
        },
        whoosh: function (t) { noise(t, 0.48, { freq: 500, freqTo: 4000, q: 1.2, vol: 0.12 }); },
        zoom: function (t) { tone(300, t, 0.9, { type: 'sine', vol: 0.12, slideTo: 1500, attack: 0.05 }); },
        /* 結算前的「完成」短音（不知道輸贏時用） */
        done: function (t) { seq([72, 79, 84], t, 0.09, { vol: 0.13 }); },
        /* 進榜歡呼號角（約 3 秒）：G-C-E-G 往上衝 → 高音 C 長音配和弦 → 一串閃亮高音 → 最後的 C 大調長和弦 */
        fanfare: function (t) {
            seq([67, 72, 76, 79], t, 0.1, { vol: 0.16 });
            tone(hz(84), t + 0.45, 1.6, { vol: 0.16 });
            [72, 76, 79].forEach(function (m) { tone(hz(m), t + 0.45, 0.9, { vol: 0.09, type: 'triangle' }); });
            seq([79, 84, 88, 91, 88, 91, 96], t + 1.1, 0.09, { vol: 0.14 });
            [60, 72, 76, 79, 84].forEach(function (m) { tone(hz(m), t + 1.8, 1.3, { vol: 0.09, type: 'triangle' }); });
            tone(hz(96), t + 1.8, 1.33, { vol: 0.12 });
            noise(t + 1.8, 0.5, { filter: 'highpass', freq: 6000, vol: 0.05 });
        },
        /* 煙火爆開：低沉的「咚」＋一小串往上的閃亮音 */
        boom: function (t) {
            tone(130, t, 0.2, { type: 'sine', vol: 0.2, slideTo: 50 });
            noise(t, 0.6, { filter: 'highpass', freq: 3000, freqTo: 8000, vol: 0.07 });
            seq([84, 88, 91, 95, 98, 103], t + 0.04, 0.05, { vol: 0.05, type: 'triangle' });
        },
        /* 獲得爆炸方格：低音往上衝的「咻」＋一串閃亮的上行音（C 大調），最後一個高音拖長、再灑一點高頻的閃粉聲 */
        bombmake: function (t) {
            tone(150, t, 0.24, { type: 'sawtooth', vol: 0.1, slideTo: 640, attack: 0.02 });
            seq([72, 76, 79, 84, 88, 91], t + 0.05, 0.05, { vol: 0.11, type: 'square' });
            tone(hz(96), t + 0.35, 0.66, { vol: 0.09, type: 'triangle' });
            noise(t + 0.3, 0.36, { filter: 'highpass', freq: 5000, freqTo: 9000, vol: 0.05 });
        },
        /* 引爆：低沉往下掉的轟隆（正弦波 150Hz→36Hz）＋鋸齒波的衝擊＋一大片往下掃的噪音＋開頭一下尖銳的碎裂 */
        bombblast: function (t) {
            tone(120, t, 0.85, { type: 'sine', vol: 0.2, slideTo: 36 });
            tone(150, t, 0.48, { type: 'sawtooth', vol: 0.1, slideTo: 60 });
            noise(t, 0.65, { filter: 'lowpass', freq: 2600, freqTo: 180, q: 0.7, vol: 0.24 });
            noise(t, 0.28, { filter: 'highpass', freq: 3500, vol: 0.18 });
        },
        /* 光束衝破一格：短促的方波＋碎裂的高頻噪音；i＝第幾格（0 起），音高與噪音的亮度一格比一格高，連起來像一串往上爬的「噠噠噠」 */
        bombhit: function (t, i) {
            var n = Math.min(Math.max(0, i || 0), 14);
            tone(hz(60 + n * 2), t, 0.07, { type: 'square', vol: 0.09 });
            noise(t, 0.07, { filter: 'highpass', freq: 3000 + n * 150, vol: 0.12 });
        },
        /* 重新安排盤面：三個往下的短音（像洗牌），最後一個拖長一點 */
        shuffle: function (t) {
            seq([79, 76, 72], t, 0.07, { vol: 0.12, type: 'triangle' });
            tone(hz(67), t + 0.21, 0.24, { vol: 0.12, type: 'triangle', slideTo: hz(60) });
        }
    };

    /* ═══ 音效目錄 CATALOG：每個音效的「呼叫寫法」與「說明」（主選單漢堡選單的「測試音效」頁用它列出全部音效） ═══
       · 新增音效時，SFX 表裡加一個函式，這裡也要加一筆（測試 t_sfxtest.js 會檢查兩邊有沒有對上，漏寫會報錯）。
       · kind：'play'＝一般音效（點一下播一次，name＝SFX 表的名字）；
               'bgm'＝背景音樂（點一下開始循環、再點一下停止）；'hold'＝長音（start／stop 兩個函式，點一下開始、再點一下停止）。
       · plays：點一下要播的內容 [[參數, 延遲秒數], …]；不寫就是播一次（沒有參數、不延遲）。bombhit 的音高跟著參數一格比一格高，所以示範連播 8 格。 */
    var CATALOG = [
        { kind: 'play', name: 'ok', call: "Sfx.play('ok')", desc: '答對、點到正確目標（清脆的兩音「叮」）' },
        { kind: 'play', name: 'bad', call: "Sfx.play('bad')", desc: '答錯、點錯（低沉往下滑的「咚」）' },
        { kind: 'play', name: 'tick', call: "Sfx.play('tick')", desc: '倒數、節拍的短滴聲' },
        { kind: 'play', name: 'go', call: "Sfx.play('go')", desc: '倒數結束、開始（高音「嗶」）' },
        { kind: 'play', name: 'click', call: "Sfx.play('click')", desc: '一般按鍵的輕觸聲' },
        { kind: 'play', name: 'win', call: "Sfx.play('win')", desc: '過關（往上的琶音）' },
        { kind: 'play', name: 'perfect', call: "Sfx.play('perfect')", desc: '超級好成績（長一點的歡呼）' },
        { kind: 'play', name: 'fail', call: "Sfx.play('fail')", desc: '挑戰失敗（往下掉的短旋律）' },
        { kind: 'play', name: 'done', call: "Sfx.play('done')", desc: '結算前的「完成」短音（不知道輸贏時用）' },
        { kind: 'play', name: 'pop', call: "Sfx.play('pop')", desc: '爆破（氣球、泡泡）' },
        { kind: 'play', name: 'whoosh', call: "Sfx.play('whoosh')", desc: '揮過、滑過' },
        { kind: 'play', name: 'zoom', call: "Sfx.play('zoom')", desc: '鏡頭推進（往上掃的音）' },
        { kind: 'play', name: 'flip', call: "Sfx.play('flip')", desc: '翻牌、換字' },
        { kind: 'play', name: 'noteL', call: "Sfx.play('noteL')", desc: '左邊位置的短音（C5）' },
        { kind: 'play', name: 'noteC', call: "Sfx.play('noteC')", desc: '中間位置的短音（E5）' },
        { kind: 'play', name: 'noteR', call: "Sfx.play('noteR')", desc: '右邊位置的短音（G5）' },
        { kind: 'play', name: 'kick', call: "Sfx.play('kick')", desc: '底鼓（每一拍的「咚」）' },
        { kind: 'play', name: 'fanfare', call: "Sfx.play('fanfare')", desc: '進榜的歡呼號角（約 3 秒，世界排行榜用）' },
        { kind: 'play', name: 'boom', call: "Sfx.play('boom')", desc: '煙火爆開（低沉的「咚」加一串閃亮高音，世界排行榜用）' },
        { kind: 'play', name: 'bombmake', call: "Sfx.play('bombmake')", desc: '獲得爆炸方格（往上衝的「咻」加一串閃亮的上行音；連號長龍、拖曳湊十）' },
        { kind: 'play', name: 'bombblast', call: "Sfx.play('bombblast')", desc: '引爆爆炸方格（低沉的轟隆加碎裂的雜訊）' },
        {
            kind: 'play', name: 'bombhit', call: "Sfx.play('bombhit', i)", desc: '爆炸的光束衝破一格（短促的碎裂聲；i＝第幾格，音高一格比一格高。這裡連播 8 格當示範）',
            plays: [[0, 0], [1, 0.07], [2, 0.14], [3, 0.21], [4, 0.28], [5, 0.35], [6, 0.42], [7, 0.49]]
        },
        { kind: 'play', name: 'shuffle', call: "Sfx.play('shuffle')", desc: '沒有可消除的方塊、重新安排盤面（三個往下的短音）' },
        { kind: 'bgm', name: 'result', call: "Sfx.bgm('result') ／ Sfx.stopBgm()", desc: '結算背景音樂（4 小節歡樂循環，約 36 秒後自動停；點一下開始，再點一下停止）' },
        { kind: 'hold', start: 'inflateStart', stop: 'inflateStop', call: 'Sfx.inflateStart() ／ Sfx.inflateStop()', desc: '吹氣球的長音（音高一路往上；點一下開始，再點一下停止）' },
        { kind: 'hold', start: 'pourStart', stop: 'pourStop', call: 'Sfx.pourStart() ／ Sfx.pourStop()', desc: '倒水的嘩啦聲（點一下開始，再點一下停止）' }
    ];

    /* 結算背景音樂：自己編的 4 小節循環（C 大調和弦 C－Am－F－G） */
    /* ═══ 結算背景音樂：自己編的 4 小節歡樂循環（C - Am - F - G），160 BPM ═══ */
    /* 八分音符長度：一拍 = 60/160 秒，八分音符是它的一半 */
    var STEP = 60 / 160 / 2 * 1.5;       /* 八分音符的長度（秒） */
    /* 旋律：每小節 8 個音（MIDI 編號） */
    var LEAD = [
        [76, 79, 84, 79, 76, 79, 84, 88],     /* C  */
        [76, 81, 84, 81, 76, 81, 84, 81],     /* Am */
        [77, 81, 84, 81, 77, 81, 84, 89],     /* F  */
        [74, 79, 83, 79, 74, 83, 79, 83],      /* G  */
        [76, 79, 84, 79, 76, 79, 84, 88],     /* C  */
        [76, 81, 84, 81, 76, 81, 84, 81],     /* Am */
        [77, 81, 84, 81, 77, 81, 84, 89],     /* F  */
        [74, 79, 83, 79, 84, 96, 88, 96]      /* G  */];
    /* 低音：各小節的根音 */
    var BASS = [48, 45, 41, 43, 48, 45, 41, 45];                /* 各小節的根音 */
    var bgmTimer = null, bgmName = null, bgmNext = 0, bgmBar = 0, bgmGain = null;
    var BGM_MAX_BARS = 16;               /* 結算音樂最多播幾小節：一輪 8 小節約 18 秒，16 小節＝兩輪約 36 秒（省電，V1.64.0.0） */

    /* 排程背景音樂：每 80ms 檢查一次，把接下來 0.25 秒內要播的音符先排進去（Web Audio 的時間很精準，所以提前排好，播放才不會卡頓） */
    function bgmSchedule() {
        var c = ctx;
        if (!c || !bgmName || !bgmGain) return;
        /* 省電（V1.64.0.0）：結算音樂只播 BGM_MAX_BARS 小節（完整兩輪），最後一小節播完就停，聲音系統閒置 20 秒後休眠。
           原本會一直循環到玩家離開結算畫面：手機放著不動，喇叭與音訊晶片就一直在工作 */
        if (bgmBar >= BGM_MAX_BARS) {
            if (c.currentTime >= bgmNext) Sfx.stopBgm();
            return;
        }
        while (bgmNext < c.currentTime + 0.25 && bgmBar < BGM_MAX_BARS) {
            var bar = bgmBar % 8;
            for (var i = 0; i < 8; i++) {
                var t = bgmNext + i * STEP;
                tone(hz(LEAD[bar][i]), t, STEP * 0.85, { vol: 0.045, output: bgmGain });
                if (i % 2 === 0) tone(hz(BASS[bar]), t, STEP * 1.7, { type: 'triangle', vol: 0.09, output: bgmGain });
                if (i % 2 === 1) noise(t, 0.03, { filter: 'highpass', freq: 7000, vol: 0.025, output: bgmGain });
            }
            bgmNext += 8 * STEP;
            bgmBar++;
        }
    }

    /* Sfx 是對外的介面：其他檔案只呼叫 Sfx.play／bgm／setMuted…，不用管上面的細節 */
    var Sfx = {
        /* unlock：瀏覽器規定要有使用者操作後才能出聲，所以在使用者第一次點擊時呼叫 resume 解鎖 */
        unlock: function () {
            var c = ensure();
            if (c) wake();
        },
        /* play：播放一個音效；靜音或不支援時什麼都不做。arg＝給音效函式的參數（例如 bombhit 的第幾格）；delay＝幾秒之後才播（可省略，沒給就馬上播） */
        play: function (name, arg, delay) {
            if (muted) return;
            var c = ensure();
            if (!c || !SFX[name]) return;
            wake();
            try { SFX[name](c.currentTime + 0.005 + (delay > 0 ? delay : 0), arg); } catch (e) { }
        },
        /* bgm：開始播放背景音樂（重複呼叫同一首不會重頭播） */
        bgm: function (name) {
            if (muted) return;
            var c = ensure();
            if (!c || bgmName === name) return;
            wake();
            Sfx.stopBgm();
            bgmName = name;
            bgmBar = 0;
            bgmNext = c.currentTime + 0.05;
            /* 背景音樂專用的音量節點：結束時整個淡出，不會突然截斷 */
            /* 背景音樂專用的音量節點：結束時整個淡出，不會突然截斷 */
            bgmGain = c.createGain();
            bgmGain.gain.value = 1;
            bgmGain.connect(master);
            bgmTimer = global.setInterval(bgmSchedule, 80);
            bgmSchedule();
        },
        /* stopBgm：停止背景音樂（0.25 秒淡出） */
        stopBgm: function () {
            bgmName = null;
            if (bgmTimer) { global.clearInterval(bgmTimer); bgmTimer = null; }
            if (bgmGain && ctx) {
                var g = bgmGain;
                bgmGain = null;
                try {
                    g.gain.cancelScheduledValues(ctx.currentTime);
                    g.gain.setValueAtTime(g.gain.value, ctx.currentTime);
                    g.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.25);
                } catch (e) { }
                global.setTimeout(function () { try { g.disconnect(); } catch (e) { } }, 600);
            }
        },
        isBgmPlaying: function () { return !!bgmName; },

        /* 吹氣球的長音：按住時鋸齒波的音高一路往上（140Hz → 900Hz），放開停止 */
        /* 吹氣球的長音：按住時音高一路往上，放開停止 */
        inflateStart: function () {
            if (muted) return;
            var c = ensure();
            if (!c || Sfx._inf) return;
            wake();
            var osc = c.createOscillator();
            var g = c.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(140, c.currentTime);
            osc.frequency.exponentialRampToValueAtTime(900, c.currentTime + 10);
            g.gain.setValueAtTime(0.0001, c.currentTime);
            g.gain.linearRampToValueAtTime(0.07, c.currentTime + 0.05);
            osc.connect(g);
            g.connect(master);
            osc.start();
            Sfx._inf = { osc: osc, g: g };
        },
        inflateStop: function () {
            var inf = Sfx._inf;
            if (!inf || !ctx) return;
            Sfx._inf = null;
            try {
                inf.g.gain.cancelScheduledValues(ctx.currentTime);
                inf.g.gain.setValueAtTime(inf.g.gain.value, ctx.currentTime);
                inf.g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.08);
                inf.osc.stop(ctx.currentTime + 0.1);
            } catch (e) { }
        },

        /* 倒水的長音：帶通噪音（水流嘩啦聲），用一個 9Hz 的 LFO（低頻振盪器）讓濾波頻率忽高忽低，做出水聲的起伏；音高固定，不透露水位 */
        /* 倒水的長音：帶通雜訊（水流嘩啦聲），按住時持續，放開淡出。音高固定，不透露水位 */
        pourStart: function () {
            if (muted) return;
            var c = ensure();
            if (!c || Sfx._pour) return;
            wake();
            if (!noiseBuf) { noise(c.currentTime, 0.01, { vol: 0.0001 }); }
            var src = c.createBufferSource();
            src.buffer = noiseBuf;
            src.loop = true;
            var f = c.createBiquadFilter();
            f.type = 'bandpass';
            f.frequency.value = 1500;
            f.Q.value = 0.9;
            var lfo = c.createOscillator();      /* 水聲忽大忽小的起伏 */
            var lg = c.createGain();
            lfo.frequency.value = 9;
            lg.gain.value = 500;
            lfo.connect(lg);
            lg.connect(f.frequency);
            var g = c.createGain();
            g.gain.setValueAtTime(0.0001, c.currentTime);
            g.gain.linearRampToValueAtTime(0.16, c.currentTime + 0.06);
            src.connect(f);
            f.connect(g);
            g.connect(master);
            src.start();
            lfo.start();
            Sfx._pour = { src: src, lfo: lfo, g: g };
        },
        pourStop: function () {
            var p = Sfx._pour;
            if (!p || !ctx) return;
            Sfx._pour = null;
            try {
                p.g.gain.cancelScheduledValues(ctx.currentTime);
                p.g.gain.setValueAtTime(p.g.gain.value, ctx.currentTime);
                p.g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.12);
                p.src.stop(ctx.currentTime + 0.15);
                p.lfo.stop(ctx.currentTime + 0.15);
            } catch (e) { }
        },

        /* 是否靜音／設定靜音（記在 localStorage）／切換靜音 */
        isMuted: function () { return muted; },
        setMuted: function (m) {
            muted = !!m;
            try { global.localStorage.setItem(KEY_MUTED, muted ? '1' : '0'); } catch (e) { }
            if (master) master.gain.value = muted ? 0 : MASTER_VOL;
            if (muted) { Sfx.stopBgm(); Sfx.inflateStop(); Sfx.pourStop(); sleepNow(); }
            return muted;
        },
        toggle: function () { return Sfx.setMuted(!muted); },

        /* 音效目錄（給「測試音效」頁用）：回傳 CATALOG 的複本，改動回傳值不會影響音效；names＝SFX 表裡所有音效的名字（測試用，檢查目錄有沒有漏） */
        catalog: function () { return CATALOG.map(function (c) { return JSON.parse(JSON.stringify(c)); }); },
        names: function () { return Object.keys(SFX); },

        /* 測試／除錯用：目前 AudioContext 的狀態 */
        /* 測試／除錯用：目前 AudioContext 的狀態，沒有 Web Audio 就是 'none' */
        state: function () { return ctx ? ctx.state : 'none'; }
    };

    Sfx.idleMs = IDLE_MS;                               /* 閒置多久讓聲音系統休眠（測試時可以改短） */
    global.Sfx = Sfx;
    /* 手指一碰畫面就叫醒（iPhone 規定要在觸碰的當下叫醒才保證有效），並重新計算閒置時間；切到背景就立刻休眠 */
    if (global.document && global.document.addEventListener) {
        global.document.addEventListener('pointerdown', function () { wake(); }, true);
        global.document.addEventListener('visibilitychange', function () { if (global.document.hidden) sleepNow(); else if (busy()) wake(); });
    }
})(window);
