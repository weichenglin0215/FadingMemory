// 省電（V1.64.0.0，玩家意見：玩一小時五十分鐘耗掉 iPhone 13 一半電力）
//   1. kit.freeze：結算卡片蓋住遊戲時，凍結背後的動畫迴圈（r.loop 停在原地、解凍後接著跑；作廢的局不會復活；補間動畫照樣跑完）
//   2. js/reaction.js：結算卡片出現 1.5 秒後凍結（貼邊卡片 5 秒）、卡片拿掉就解凍
//   3. css/reaction_common.css：凍結時遊戲畫面裡的 CSS 動畫全部暫停，結算卡片本身除外
//   4. js/sfx.js：結算音樂只播 16 小節（約 36 秒）就自己停（用假的 Web Audio 實際跑排程）
//   5. kit.canvasDpr：畫布解析度＝螢幕像素密度 × 舞台縮放倍率（數字方格兩款改用它）
//   6. 神準落下的三角形改用 transform 移動、選單與排行榜的裝飾動畫不再無限循環
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.resolve(__dirname, '../../') + '/';
const rd = p => fs.readFileSync(ROOT + p, 'utf8');
let bad = 0, total = 0;
const ok = (c, m) => { total++; if (!c) { bad++; console.log('FAIL', m); } };

// 假的 requestAnimationFrame：排進 queue，tick() 才一次執行一輪（每輪 +16 毫秒）
let queue = [], clock = 1000;
global.requestAnimationFrame = f => { queue.push(f); return queue.length; };
global.cancelAnimationFrame = () => { };
function tick(n) { for (let i = 0; i < n; i++) { const q = queue; queue = []; clock += 16; q.forEach(f => f(clock)); } }
// 假的 <html>：記下 class
const htmlCls = new Set();
global.document = { documentElement: { classList: { toggle: (c, on) => { on ? htmlCls.add(c) : htmlCls.delete(c); } } } };

require('./load.js');
const kit = Reaction.kit;

(async function () {
  // ═══ 1. kit.freeze ═══
  {
    ok(typeof kit.freeze === 'function' && typeof kit.isFrozen === 'function', 'kit.freeze／kit.isFrozen 存在');
    const r = kit.round();
    let n = 0; const dts = [];
    r.loop((now, dt) => { n++; dts.push(dt); });
    tick(3);
    ok(n === 3, '沒凍結：每個畫面都跑（3 次）：' + n);
    kit.freeze(true);
    ok(kit.isFrozen() && htmlCls.has('rx-frozen'), '凍結：<html> 加上 rx-frozen');
    tick(5);
    ok(n === 3 && queue.length === 0, '凍結中：迴圈停在原地，也不再要求下一個畫面（' + n + '，排隊 ' + queue.length + '）');
    clock += 5000;                                   // 凍結了 5 秒
    kit.freeze(false);
    ok(!kit.isFrozen() && !htmlCls.has('rx-frozen'), '解凍：拿掉 rx-frozen');
    tick(2);
    ok(n === 5, '解凍後接著跑：' + n);
    ok(dts[3] === 16, '解凍後第一個畫面 dt 從 16 毫秒重新算（不會一次跳 5 秒）：' + dts[3]);
    // 重複凍結／解凍不會重複登記
    kit.freeze(true); kit.freeze(true); tick(1); kit.freeze(false); kit.freeze(false); tick(1);
    ok(n === 6 && queue.length === 1, '重複呼叫 freeze 不會讓迴圈多跑一份：' + n + '，排隊 ' + queue.length);
    // 凍結中作廢的局：解凍後不會復活
    kit.freeze(true); tick(1); r.dispose(); kit.freeze(false); tick(3);
    ok(n === 6 && queue.length === 0, '凍結中作廢的局，解凍後不會再跑：' + n);
    // 回傳 false 停止的迴圈、handle.stop() 停止的迴圈：凍結解凍後都不會復活
    const r2 = kit.round();
    let a = 0, b = 0;
    const hb = r2.loop(() => { b++; });
    r2.loop(() => { a++; if (a >= 2) return false; });
    tick(3);
    ok(a === 2 && b === 3, '一般情況：回傳 false 的迴圈跑 2 次就停、另一個照跑：' + a + '／' + b);
    kit.freeze(true); tick(1); hb.stop(); kit.freeze(false); tick(3);
    ok(a === 2 && b === 3, '凍結中被 stop() 的迴圈，解凍後不會復活：' + b);
    r2.dispose();
    // 補間動畫：凍結時畫面不動，但保底計時器讓它照樣跑完（Promise 會 resolve，接在後面的流程不會卡住）
    const r3 = kit.round();
    let last = -1, done = false;
    kit.freeze(true);
    r3.tween(60, p => { last = p; }).then(() => { done = true; });
    tick(3);
    await new Promise(res => setTimeout(res, 600));
    ok(done && last === 1, '凍結中的補間動畫：保底計時器到了直接跳到終點、Promise 完成：' + done + '／' + last);
    kit.freeze(false); r3.dispose(); queue = [];
  }

  // ═══ 2. js/reaction.js 接線 ═══
  {
    const src = rd('js/reaction.js');
    ok(/var FREEZE_MS = 1500;/.test(src) && /var FREEZE_DOCK_MS = 5000;/.test(src), '結算卡片出現 1.5 秒後凍結；貼邊卡片 5 秒');
    ok(/closest\('\.dlg--dock'\)/.test(src) && /freezeTimer = setTimeout\(function \(\) \{ if \(showing && Reaction\.kit\) Reaction\.kit\.freeze\(true\); \}, docked \? FREEZE_DOCK_MS : FREEZE_MS\);/.test(src), '卡片出現：排一個計時器凍結（卡片還在才凍結）');
    const rm = src.split('m.removedNodes')[1] || '';
    ok(/clearTimeout\(freezeTimer\);\s*if \(Reaction\.kit\) Reaction\.kit\.freeze\(false\);/.test(rm), '卡片拿掉：取消計時器並解凍');
  }

  // ═══ 3. CSS：凍結時暫停遊戲畫面的 CSS 動畫（卡片除外） ═══
  {
    const css = rd('css/reaction_common.css').split(/\s+/).join(' ');
    ok(/html\.rx-frozen #screen \*:not\(\.dlg\):not\(\.dlg \*\) \{ animation-play-state: paused !important;/.test(css), 'html.rx-frozen 時 #screen 裡（彈窗 .dlg 除外）的動畫全部暫停');
  }

  // ═══ 4. 結算音樂：只播 16 小節（約 36 秒）就自己停 ═══
  {
    let now = 0, oscs = 0, iv = null;
    const param = () => ({ value: 1, setValueAtTime() { }, linearRampToValueAtTime() { }, exponentialRampToValueAtTime() { }, cancelScheduledValues() { } });
    const node = () => ({ connect() { }, disconnect() { } });
    class FakeAC {
      constructor() { this.state = 'running'; this.destination = {}; this.sampleRate = 100; }
      get currentTime() { return now; }
      createGain() { return Object.assign(node(), { gain: param() }); }
      createOscillator() { oscs++; return Object.assign(node(), { frequency: param(), start() { }, stop() { } }); }
      createBuffer() { return { getChannelData: () => new Float32Array(100) }; }
      createBufferSource() { return Object.assign(node(), { start() { }, stop() { } }); }
      createBiquadFilter() { return Object.assign(node(), { frequency: param(), Q: { value: 1 } }); }
      resume() { this.state = 'running'; return Promise.resolve(); }
      suspend() { this.state = 'suspended'; return Promise.resolve(); }
    }
    const sb = { AudioContext: FakeAC, setInterval: f => { iv = f; return 1; }, clearInterval: () => { iv = null; }, setTimeout: () => 2, clearTimeout: () => { }, console };
    sb.window = sb;
    vm.runInNewContext(rd('js/sfx.js'), sb, { filename: 'sfx.js' });
    const S = sb.Sfx;
    S.unlock();
    S.bgm('result');
    ok(S.isBgmPlaying() && typeof iv === 'function', '開始播結算音樂');
    let stopAt = null;
    for (now = 0; now < 120; now += 0.08) { if (iv) iv(); if (!S.isBgmPlaying() && stopAt == null) stopAt = now; }
    const STEP = 60 / 160 / 2 * 1.5, BAR = 8 * STEP;
    ok(stopAt != null && stopAt >= 16 * BAR && stopAt < 16 * BAR + 0.5, '播完 16 小節（' + (16 * BAR).toFixed(2) + ' 秒）就自己停：' + (stopAt && stopAt.toFixed(2)));
    ok(iv === null, '停了之後排程計時器也拿掉');
    ok(oscs === 16 * (8 + 4), '剛好排了 16 小節的音符（每小節主旋律 8 個＋低音 4 個）：' + oscs);
    const desc = S.catalog().find(c => c.kind === 'bgm').desc;
    ok(/約 36 秒後自動停/.test(desc), '「測試音效」頁的說明寫了會自動停：' + desc);
  }

  // ═══ 5. 畫布解析度 ═══
  {
    const dpr0 = global.devicePixelRatio, st0 = global.Stage.rect;
    const at = (d, s) => { global.devicePixelRatio = d; global.Stage.rect = () => ({ scale: s }); return kit.canvasDpr(3); };
    ok(Math.abs(at(3, 0.78) - 2.34) < 1e-9, 'iPhone 13（像素密度 3、舞台 0.78 倍）：2.34（原本 3）');
    ok(at(1, 0.5) === 1, '舞台縮得很小：最少 1');
    ok(at(3, 1.5) === 3, '上限 3');
    ok(at(2, 1) === 2, '電腦（像素密度 2、舞台 1 倍）：2');
    global.devicePixelRatio = dpr0; global.Stage.rect = st0;
    for (const f of ['js/numgrid_ui.js', 'js/numgrid_help.js']) {
      const s = rd(f);
      ok(/var DPR = Reaction\.kit\.canvasDpr\(3\);/.test(s) && !/Math\.min\(3, window\.devicePixelRatio/.test(s), f + '：畫布倍率用 kit.canvasDpr');
    }
  }

  // ═══ 6. 其他 ═══
  {
    const drop = rd('js/reaction_drop.js');
    ok(/function placeTri\(x, y\) \{ tri\.style\.transform = 'translate\(' \+ x \+ 'px,' \+ y \+ 'px\)'; \}/.test(drop) && !/tri\.style\.(left|top) = (?!'0px')/.test(drop), '神準落下：三角形用 transform 移動（不再每個畫面改 left／top）');
    const menu = rd('css/menu.css'), lb = rd('css/leaderboard.css');
    ok(/animation: gm-beat 1\.3s ease-in-out 4;/.test(menu), '選單彈窗的表情跳 4 下就停');
    ok(/animation: lb-shine 3\.4s ease-in-out 3;/.test(lb) && /animation: lb-bounce 1\.3s ease-in-out 4;/.test(lb), '排行榜第一名的流光掃 3 次、恭喜徽章彈 4 下就停');
  }

  console.log((bad ? bad + ' FAIL / ' : '') + total + ' checks');
  console.log(bad ? 'SOME FAILED' : 'ALL PASS');
  process.exit(bad ? 1 : 0);
})();
