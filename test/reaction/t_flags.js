// 舉旗子（flags，企劃 358 依使用者修改）的純函式檢查：口令的產生（否定句只在合理的狀態出現）、套用口令後該有的狀態、判定規則、難度隨答對句數線性增加
const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_flags.js'); const T = G.test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const SEED = seedOf(20261130), rnd = rng(SEED);
const near = (a, b, e) => Math.abs(a - b) <= (e == null ? 1e-9 : e);

// ── 難度（輸入是已經答對幾句）──
ok(T.intervalFor(0) === T.INTERVAL[0] && T.intervalFor(T.RAMP_LEVELS) === T.INTERVAL[1] && T.intervalFor(999) === T.INTERVAL[1], '口令間隔 ' + T.INTERVAL);
ok(T.graceFor(0) === Math.round(T.INTERVAL[0] * T.GRACE) && T.graceFor(T.RAMP_LEVELS) === Math.round(T.INTERVAL[1] * T.GRACE), '寬限時間 = 間隔 × ' + T.GRACE);
ok(near(T.negPFor(0), T.NEG_P[0]) && near(T.negPFor(T.RAMP_LEVELS), T.NEG_P[1]), '否定句機率 ' + T.NEG_P);
ok(T.bothPFor(T.BOTH_FROM - 1) === 0 && near(T.bothPFor(T.BOTH_FROM), T.BOTH_P[0], 1e-9) && near(T.bothPFor(T.RAMP_LEVELS), T.BOTH_P[1]), '兩面旗一起：第 ' + T.BOTH_FROM + ' 句起、到頂 ' + T.BOTH_P[1]);
ok(T.swapPFor(T.SWAP_FROM - 1) === 0 && near(T.swapPFor(T.SWAP_FROM), T.SWAP_P[0]) && near(T.swapPFor(T.RAMP_LEVELS), T.SWAP_P[1]), '對調口令：第 ' + T.SWAP_FROM + ' 句起、到頂 ' + T.SWAP_P[1]);
for (let n = 1; n <= 80; n++) ok(T.intervalFor(n) <= T.intervalFor(n - 1) && T.graceFor(n) <= T.graceFor(n - 1) && T.negPFor(n) >= T.negPFor(n - 1) && T.bothPFor(n) >= T.bothPFor(n - 1) && T.swapPFor(n) >= T.swapPFor(n - 1), '單調 ' + n);
{ const d = []; for (let n = 1; n <= T.RAMP_LEVELS; n++) d.push(T.intervalFor(n - 1) - T.intervalFor(n)); ok(Math.max(...d) - Math.min(...d) <= 1, '間隔線性縮短：每句 −' + Math.min(...d) + '～−' + Math.max(...d) + ' 毫秒'); }
ok(T.graceFor(T.RAMP_LEVELS) >= 400, '最快的時候寬限時間還有 ' + T.graceFor(T.RAMP_LEVELS) + ' 毫秒（人反應得過來）');
// V1.54.0 玩家意見「難度太低，縮短時間限制」：間隔與寬限都比原本（2200 → 950、62%）短
ok(T.INTERVAL[0] <= 1800 && T.INTERVAL[1] <= 800 && T.GRACE <= 0.7 && T.RAMP_LEVELS <= 40, '時間限制縮短：間隔 ' + T.INTERVAL + '、寬限比例 ' + T.GRACE + '、' + T.RAMP_LEVELS + ' 句到頂');

// ── 套用口令 ──
ok(JSON.stringify(T.applyCommand({ L: false, R: true }, { kind: 'raise', flags: ['L'], to: true })) === '{"L":true,"R":true}', '紅旗舉起來：紅旗該舉著、白旗不變');
ok(JSON.stringify(T.applyCommand({ L: true, R: true }, { kind: 'lower', flags: ['R'], to: false })) === '{"L":true,"R":false}', '白旗放下');
ok(JSON.stringify(T.applyCommand({ L: true, R: false }, { kind: 'keep', flags: ['L'], to: null })) === '{"L":true,"R":false}', '不要類口令：該有的狀態不變');
ok(JSON.stringify(T.applyCommand({ L: false, R: false }, { kind: 'raise', flags: ['L', 'R'], to: true })) === '{"L":true,"R":true}' && JSON.stringify(T.applyCommand({ L: true, R: true }, { kind: 'lower', flags: ['L', 'R'], to: false })) === '{"L":false,"R":false}', '兩面一起');
{ const r = { L: false, R: false }; T.applyCommand(r, { kind: 'raise', flags: ['L'], to: true }); ok(r.L === false, 'applyCommand 不會改到傳進去的物件'); }
ok(T.consistent({ L: true, R: false }, { L: true, R: false }) && !T.consistent({ L: true, R: false }, { L: true, R: true }), 'consistent');
ok(T.wrongFlags({ L: true, R: false }, { L: false, R: true }).join() === 'L,R' && T.wrongFlags({ L: true, R: false }, { L: true, R: true }).join() === 'R' && T.wrongFlags({ L: false, R: false }, { L: false, R: false }).length === 0, 'wrongFlags');
ok(T.describeState({ L: true, R: false }) === '紅旗舉著、白旗放下', 'describeState');

// ── 產生口令：長期模擬 ──
let req = { L: false, R: false }, prev = null, total = 0, st = { raise: 0, lower: 0, keep: 0, both: 0, swap: 0, negUp: 0, negDown: 0, same: 0, single: 0 }, text = new Set();
for (let i = 0; i < 60000; i++) {
  const count = i % 60, cmd = T.nextCommand(req, prev, count, rnd); total++; text.add(cmd.text);
  ok(['raise', 'lower', 'keep', 'swap'].includes(cmd.kind) && cmd.flags.length >= 1 && cmd.flags.every(f => f === 'L' || f === 'R'), '口令的種類與旗子');
  ok(((cmd.kind === 'keep' || cmd.kind === 'swap') === (cmd.to === null)) && (cmd.kind === 'raise' ? cmd.to === true : cmd.kind === 'lower' ? cmd.to === false : true), 'to 與種類對得上');
  ok(/^(紅旗|白旗)(舉起來|放下|不要舉|不舉|不要放下)$/.test(cmd.text) || /^兩面旗一起(舉起來|放下)$/.test(cmd.text) || /^(紅旗|白旗)(舉起來|放下)、(紅旗|白旗)(舉起來|放下)$/.test(cmd.text), '口令文字格式：' + cmd.text);
  if (cmd.kind === 'swap') {
    st.swap++; ok(count >= T.SWAP_FROM, '對調只在第 ' + T.SWAP_FROM + ' 句之後：' + count);
    ok(req.L !== req.R && cmd.flags.length === 2 && cmd.set.L === !req.L && cmd.set.R === !req.R, '對調只在兩面旗一高一低時出，兩面旗都要換狀態：' + cmd.text);
    ok(cmd.text.split('、').length === 2 && cmd.text.indexOf('紅旗') >= 0 && cmd.text.indexOf('白旗') >= 0 && cmd.text.indexOf(cmd.set.L ? '紅旗舉起來' : '紅旗放下') >= 0 && cmd.text.indexOf(cmd.set.R ? '白旗舉起來' : '白旗放下') >= 0, '對調的文字跟 set 一致（一手舉、一手放）：' + cmd.text);
  } else if (cmd.flags.length === 2) { st.both++; ok(count >= T.BOTH_FROM, '兩面旗一起只在第 ' + T.BOTH_FROM + ' 句之後：' + count); }
  if (cmd.kind === 'keep') { const f = cmd.flags[0]; st.keep++; if (/不要放下/.test(cmd.text)) { st.negDown++; ok(req[f] === true, '「不要放下」只在旗子現在舉著的時候出'); } else { st.negUp++; ok(req[f] === false && /不要舉|不舉/.test(cmd.text), '「不要舉／不舉」只在旗子現在放下的時候出'); } ok(cmd.text.startsWith(T.NAMES[f]), '否定句點名的旗子'); }
  if (cmd.kind === 'raise') st.raise++; if (cmd.kind === 'lower') st.lower++;
  if (prev && prev.flags.length === 1 && cmd.flags.length === 1) { st.single++; if (prev.flags[0] === cmd.flags[0]) st.same++; }
  const newReq = T.applyCommand(req, cmd); if (cmd.kind === 'keep') ok(newReq.L === req.L && newReq.R === req.R, '否定句不改變該有的狀態');
  req = newReq; prev = cmd;
}
console.log('口令分布 ' + JSON.stringify(st) + '；不同的口令文字 ' + text.size + ' 種');
ok(text.size >= 10, '口令文字有變化（紅白×舉放不要…）：' + text.size);
ok(st.raise > 8000 && st.lower > 8000 && st.keep > 4000 && st.both > 1500 && st.swap > 1500, '各類口令都有出現（含對調 ' + st.swap + ' 句）');
ok(st.negUp > 1500 && st.negDown > 1500, '兩種否定句都有出現（不要舉／不要放下）');
{ const rate = st.same / st.single; ok(rate > 0.55 && rate < 0.85, '連續同一面旗子的比例偏高：' + (100 * rate).toFixed(0) + '%（SAME_P ' + T.SAME_P + ' ＋ 隨機）'); }
// 否定句比例隨答對句數增加
{ function negRate(n) { let rq = { L: false, R: false }, pv = null, k = 0, N = 20000; for (let i = 0; i < N; i++) { const c = T.nextCommand(rq, pv, n, rnd); if (c.kind === 'keep') k++; rq = T.applyCommand(rq, c); pv = c; } return k / N; }
  const a = negRate(0), b = negRate(40); ok(b > a + 0.04, '否定句越後面越多（到頂還要扣掉「兩面一起」「對調」佔的機率）：' + (100 * a).toFixed(0) + '% → ' + (100 * b).toFixed(0) + '%'); }

// ── V1.54.0 對調口令：一手放下、另一手同時舉起 ──
{ const a = T.nextCommand({ L: true, R: false }, null, 40, (() => { let i = 0; const v = [0.0, 0.3]; return () => v[i++ % v.length]; })());
  ok(a.kind === 'swap' && a.text === '紅旗放下、白旗舉起來' && JSON.stringify(a.set) === '{"L":false,"R":true}', '紅旗舉著、白旗放下 → 「紅旗放下、白旗舉起來」：' + a.text);
  const b = T.nextCommand({ L: true, R: false }, null, 40, (() => { let i = 0; const v = [0.0, 0.9]; return () => v[i++ % v.length]; })());
  ok(b.kind === 'swap' && b.text === '白旗舉起來、紅旗放下', '也會先講另一面旗：' + b.text);
  ok(JSON.stringify(T.applyCommand({ L: true, R: false }, a)) === '{"L":false,"R":true}' && JSON.stringify(T.applyCommand({ L: false, R: true }, T.nextCommand({ L: false, R: true }, null, 40, () => 0))) === '{"L":true,"R":false}', 'applyCommand：對調兩面旗');
  // 兩面旗一樣高的時候不會出對調
  for (let i = 0; i < 3000; i++) { const s = rnd() < 0.5, c = T.nextCommand({ L: s, R: s }, null, 60, rnd); ok(c.kind !== 'swap', '兩面旗同高不出對調'); }
  // 前 SWAP_FROM 句不會出；後面越來越多
  for (let i = 0; i < 3000; i++) ok(T.nextCommand({ L: true, R: false }, null, T.SWAP_FROM - 1, rnd).kind !== 'swap', '還沒到第 ' + T.SWAP_FROM + ' 句不出對調');
  { const rate = n => { let k = 0, N = 20000; for (let i = 0; i < N; i++) if (T.nextCommand({ L: true, R: false }, null, n, rnd).kind === 'swap') k++; return k / N; }; const r0 = rate(T.SWAP_FROM), r1 = rate(T.RAMP_LEVELS); console.log('一高一低時對調的比例：第 ' + T.SWAP_FROM + ' 句 ' + (100 * r0).toFixed(0) + '% → 到頂 ' + (100 * r1).toFixed(0) + '%'); ok(r0 < 0.03 && r1 > 0.3 && r1 < 0.5, '對調比例 0 → 約 ' + 100 * T.SWAP_P[1] + '%'); }
  // 玩家只動一隻手（另一隻不動）→ 對調一定錯；兩手都換才對
  const sw = { kind: 'swap', flags: ['L', 'R'], to: null, set: { L: false, R: true } }, rq = T.applyCommand({ L: true, R: false }, sw);
  ok(!T.consistent({ L: false, R: false }, rq) && !T.consistent({ L: true, R: true }, rq) && T.consistent({ L: false, R: true }, rq) && T.wrongFlags({ L: true, R: false }, rq).join() === 'L,R', '對調：只動一隻手不算數，兩手都要換');
}

// ── 判定規則的模擬：完美玩家永遠不會錯；少動一下／亂動就錯 ──
function simulate(policy) {   // policy(cmd, actual, req) 回傳「寬限時間內玩家把旗子調成什麼」；回傳第幾句錯了（沒錯回傳 −1）
  let rq = { L: false, R: false }, actual = { L: false, R: false }, pv = null;
  for (let i = 0; i < 300; i++) {
    const cmd = T.nextCommand(rq, pv, i, rnd), start = { L: actual.L, R: actual.R }; rq = T.applyCommand(rq, cmd);
    const after = policy(cmd, start, rq);
    if (cmd.kind === 'keep' && cmd.flags.some(f => after[f] !== start[f])) return i;           // 「不要」類：被點名的旗子動了
    if (!T.consistent(after, rq)) return i;                                                    // 寬限結束：不一致
    actual = after; pv = cmd;
  }
  return -1;
}
ok(simulate((cmd, start, rq) => ({ L: rq.L, R: rq.R })) === -1, '完美玩家（旗子永遠照該有的狀態）300 句都不會錯');
ok(simulate((cmd, start, rq) => ({ L: start.L, R: start.R })) >= 0 && simulate((cmd, start, rq) => ({ L: start.L, R: start.R })) < 12, '完全不動的玩家很快就錯（遇到要舉／放的口令）');
ok(simulate((cmd, start, rq) => cmd.kind === 'keep' ? { L: !start.L, R: !start.R } : { L: rq.L, R: rq.R }) >= 0, '否定句的時候亂動就錯');
{ let firstWrong = []; for (let t = 0; t < 200; t++) firstWrong.push(simulate((cmd, start, rq) => cmd.kind === 'keep' ? { L: rq.L, R: rq.R } : { L: !rq.L, R: rq.R })); ok(firstWrong.every(x => x >= 0 && x <= 10), '紅旗永遠反著做的玩家一定很快錯'); }

// 程式裡的接線
{ const rd = p => require('fs').readFileSync(require('path').resolve(__dirname, p), 'utf8'), src = rd('../../js/reaction_flags.js'), css = rd('../../css/games/reaction_flags.css').split(/\s+/).join(' '), boot = rd('../../js/boot.js');
  ok(/api\.fail\(\{ delay: 3600/.test(src) && /flags-cmp__flag--bad/.test(src) && /scoreOf/.test(src), '失敗：口令與你的旗子並排、不一樣的標紅、停格 2 秒以上；成績用 scoreOf');
  ok(/\.flags-cloth--L \{[^}]*var\(--flg-red\)/.test(css) && /\.flags-cmp__flag--bad \{[^}]*var\(--c-bad/.test(css), '紅旗、紅色用 CSS 變數');
  ok(boot.indexOf("'js/reaction_flags.js'") > 0 && /左半邊/.test(G.rule), 'boot.js 有載入、玩法說明提到左半邊');
  ok(/pointerdown/.test(src) && /pointerup/.test(src) && /pointercancel/.test(src) && /p\.x < W \/ 2/.test(src), '按壓：左右半邊、支援兩指一起（pointerdown／pointerup／pointercancel）');
  ok(/max: 300/.test(src), '成績上限 300'); }
ok(T.rating(3) !== T.rating(10) && T.rating(10) !== T.rating(20) && T.rating(20) !== T.rating(40) && T.rating(40) !== T.rating(60), '評語分級');
// ── V1.38.0 玩家意見：口令要常常讓手指按住／放開；寬限時間要看得見（藍色橫條）；換新口令的表演要明顯 ──
{ // 動作率：一句口令讓「該有的旗子狀態」改變（＝玩家要按住或放開）的比例
  function actionRate(n, N) { let rq = { L: false, R: false }, pv = null, act = 0, up = 0, down = 0; for (let i = 0; i < N; i++) { const c = T.nextCommand(rq, pv, n, rnd), nq = T.applyCommand(rq, c); if (nq.L !== rq.L || nq.R !== rq.R) { act++; if (c.kind === 'raise') up++; else down++; } rq = nq; pv = c; } return { act: act / N, up: up / N, down: down / N }; }
  const a0 = actionRate(0, 30000), a20 = actionRate(20, 30000), a40 = actionRate(40, 30000), a80 = actionRate(80, 30000);
  console.log('要動手指的口令比例：第 0 句 ' + (100 * a0.act).toFixed(0) + '%、20 句 ' + (100 * a20.act).toFixed(0) + '%、40 句 ' + (100 * a40.act).toFixed(0) + '%');
  ok(a0.act >= 0.8 && a20.act >= 0.7 && a40.act >= 0.65 && a80.act >= 0.65, '大部分口令都要按住或放開（原本只有一半）');
  ok(a0.up >= 0.3 && a0.down >= 0.3 && a40.up >= 0.2 && a40.down >= 0.2, '按住（舉起來）和放開（放下）的口令都常常出現');
  ok(T.CHANGE_P >= 0.85 && T.NEG_P[0] <= 0.1 && T.NEG_P[1] <= 0.3, '不用動的「不要」類口令機率降低：' + T.NEG_P);
  // 兩面旗一起：永遠往至少一面會動的方向
  for (let i = 0; i < 4000; i++) { const rq = { L: rnd() < 0.5, R: rnd() < 0.5 }, c = T.nextCommand(rq, null, 60, rnd); if (c.flags.length === 2) { const nq = T.applyCommand(rq, c); ok(nq.L !== rq.L || nq.R !== rq.R, '兩面旗一起一定有旗子會動：' + JSON.stringify(rq) + ' ' + c.text); } }
}
{ const rd = p => require('fs').readFileSync(require('path').resolve(__dirname, p), 'utf8'), src = rd('../../js/reaction_flags.js'), css = rd('../../css/games/reaction_flags.css').split(/\s+/).join(' ');
  ok(/flags-grace__fill/.test(src) && /graceFill\.style\.animationDuration = gr \+ 'ms'/.test(src) && /var iv = intervalFor\(count\), gr = graceFor\(count\)/.test(src), '寬限條的長度＝這一句的寬限時間 graceFor');
  ok(/\.flags-grace__fill \{[^}]*background: var\(--c-blue\)/.test(css) && /\.flags-grace \{[^}]*bottom: 10px/.test(css) && /@keyframes flags-grace \{ from \{ transform: scaleX\(1\);[^}]*\} to \{ transform: scaleX\(0\);/.test(css), '藍色橫條在口令框下緣，從滿縮到空');
  ok(/flags-cmd--inL/.test(src) && /flags-cmd--inR/.test(src) && /cmdNo % 2/.test(src) && /Sfx\.play\('pop'\)/.test(src), '換新口令：左右交替滑進來、啵一聲');
  ok(/\.flags-cmd--inL \{ animation: flags-in-l 0\.26s[^}]*flags-flash 0\.45s/.test(css) && /@keyframes flags-flash \{ from \{ background: var\(--c-yellow\);/.test(css), '換新口令的動畫很快（0.26 秒滑進、0.45 秒閃色）');
  ok(/藍色橫條/.test(G.rule), '玩法說明提到藍色橫條');
  ok(/一手放下、另一手同時舉起/.test(G.rule) && /雙手一起動/.test(G.rule), '玩法說明提到雙手一起動、一手放下另一手舉起'); }
console.log(bad ? 'FAILED ' + bad + '（seed ' + SEED + '）' : 'ALL PASS');
