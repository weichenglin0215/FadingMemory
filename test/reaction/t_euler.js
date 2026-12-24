const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_euler.js'); const T = G.test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const near = (a, b, e) => Math.abs(a - b) < (e || 1e-9);
const SEED = seedOf(20261009); const rnd = rng(SEED);

// 難度曲線
ok(T.edgesAt(1) === 6 && T.edgesAt(T.RAMP_LEVELS) === 20 && T.edgesAt(60) === 20, '邊數端點');
ok(T.timeFor(6) === Math.round((T.TIME_BASE_S + 6 * T.TIME_PER_EDGE_S) * 1000) && T.timeFor(20) > T.timeFor(6) && T.timeFor(20) <= 40000, '限時＝基本秒數＋每條邊 ' + T.TIME_PER_EDGE_S + ' 秒（線越多越久）');
ok(near(T.counterFrac(1), 0.2) && near(T.counterFrac(T.RAMP_LEVELS), 0.6), '反直覺比例端點');
// 已知圖形：方形（4 個偶數點，能）、K4（4 個奇數點，不能）、房子（2 個奇數點，能）、不連通（不能）
const square = [[0, 1], [1, 5], [5, 4], [4, 0]], k4 = [[0, 1], [0, 4], [0, 5], [1, 4], [1, 5], [4, 5]], house = [[5, 6], [6, 10], [10, 9], [9, 5], [1, 5], [1, 6]];
ok(T.isEulerian(square) && T.oddNodes(square).length === 0, '方形能');
ok(!T.isEulerian(k4) && T.oddNodes(k4).length === 4, 'K4 不能');
ok(T.isEulerian(house) && T.oddNodes(house).length === 2, '房子能');
ok(!T.isEulerian([[0, 1], [10, 11]]) && !T.connected([[0, 1], [10, 11]]), '不連通不能');
// 候選邊：每格兩條斜線，同一格的斜線只選一條
{ const cs = T.candidates(); ok(cs.length === 2 * 4 * 3 + 2 * 9, '候選邊數 ' + cs.length); }
// 隨機走一條路：連通、邊不重複、每格最多一條斜線、必定能一筆畫
for (let i = 0; i < 1500; i++) {
  const E = 4 + (i % 18), g = T.randomTrail(E, rnd);
  ok(g.length <= E && g.length >= Math.min(E, 3) && T.connected(g), '連通且邊數 ≤ ' + E + '：' + g.length);
  ok(T.isEulerian(g), '走出來的路必定能一筆畫');
  ok(new Set(g.map(e => Math.min(e[0], e[1]) + '-' + Math.max(e[0], e[1]))).size === g.length, '邊不重複');
  const diag = {}; g.forEach(e => { const dr = Math.abs(Math.floor(e[0] / 4) - Math.floor(e[1] / 4)), dc = Math.abs(e[0] % 4 - e[1] % 4); if (dr === 1 && dc === 1) { const cell = Math.min(Math.floor(e[0] / 4), Math.floor(e[1] / 4)) * 4 + Math.min(e[0] % 4, e[1] % 4); ok(!diag[cell], '同一格最多一條斜線'); diag[cell] = 1; } });
}
// addEdge：加在現有的點上、不重複
{ const g = T.randomTrail(8, rnd); for (let i = 0; i < 100; i++) { const e = T.addEdge(g, rnd); ok(e && !g.some(x => (x[0] === e[0] && x[1] === e[1]) || (x[0] === e[1] && x[1] === e[0])), 'addEdge 不重複'); ok(g.some(x => x.indexOf(e[0]) >= 0 || x.indexOf(e[1]) >= 0), 'addEdge 接在現有的點上'); } }
// 出題：答案對、各約一半、奇數點與標記一致；反直覺題符合邊數界線
let yes = 0, total = 0, counter = 0, cOK = 0, spares = 0;
for (let l = 1; l <= 60; l++) for (let k = 0; k < 40; k++) {
  const want = rnd() < 0.5, q = T.makeGraph(l, rnd, want); total++;
  ok(q.yes === T.isEulerian(q.edges), '標記與判定一致');
  ok(q.yes === want || (q.edges.length === 6 || q.edges.length === 8), '要的答案出得來（保底除外）'); if (q.spare) spares++;
  ok(q.odd.join() === T.oddNodes(q.edges).join(), '奇數點');
  ok(T.connected(q.edges), '連通');
  if (q.yes) yes++;
  if (q.counter) { counter++; if (!q.yes && q.edges.length <= T.SIMPLE_MAX) cOK++; }
  if (l >= 15) ok(Math.abs(q.edges.length - T.edgesAt(l)) <= 3 || q.counter, '邊數接近目標 ' + q.edges.length + ' vs ' + T.edgesAt(l));
}
ok(yes / total > 0.4 && yes / total < 0.6, '能／不能約一半：' + yes / total);
ok(counter > 100 && cOK === counter, '反直覺題 ' + counter + ' 題都符合邊數界線：' + cOK);
ok(spares === 0, '每一題都找得到符合難度的圖，不用拿備用的：' + spares);
// V1.71 難度設計：① 第 1～LOOP_TO 題是一個圈圈 ② 到第 TAIL_TO 題都有尾巴 ③ 之後起點藏在連著 3、5 條線的點，隨便走越來越走不完
{ const buf = new Int32Array(8), adjOf = es => { const m = Array.from({ length: 16 }, () => []); es.forEach((e, i) => { m[e[0]].push(e[1], i); m[e[1]].push(e[0], i); }); return m; };   // 鄰接表＋位元記錄走過的線（量很多次，寫快一點）
  const walk = (es, start) => { const m = es.adj || (es.adj = adjOf(es)); let used = 0, cur = start, n = 0; for (;;) { const a = m[cur]; let c = 0; for (let i = 0; i < a.length; i += 2) if (!(used >> a[i + 1] & 1)) buf[c++] = i; if (!c) return n === es.length; const i = buf[Math.floor(rnd() * c)]; used |= 1 << a[i + 1]; n++; cur = a[i]; } };
  const L = [1, 3, 6, 7, 10, 15, 20, 25, 30, 45], R = L.map(l => { let right = 0, any = 0, corner = 0, n = 60; for (let i = 0; i < n; i++) { const q = T.makeGraph(l, rnd, true), d = T.degrees(q.edges), nodes = Object.keys(d).map(Number), odd = q.odd.length ? q.odd : nodes, tail = q.odd.some(k => d[k] === 1);
      if (l <= T.LOOP_TO) ok(!q.odd.length && nodes.every(k => d[k] === 2), '第 ' + l + ' 題是一個圈圈'); else if (l <= T.TAIL_TO) ok(tail, '第 ' + l + ' 題有尾巴'); else ok(!tail, '第 ' + l + ' 題沒有尾巴，起點藏起來了');
      for (let j = 0; j < 40; j++) { if (walk(q.edges, odd[j % odd.length])) right++; if (walk(q.edges, nodes[Math.floor(rnd() * nodes.length)])) any++; if (walk(q.edges, T.cornerNode(q.edges))) corner++; } } return [right, corner, any].map(x => x / (n * 40)); });
  console.log('隨便走的完成率（起點選對／從左上角開始／起點亂選）：' + L.map((l, i) => '第 ' + l + ' 題 ' + R[i].map(x => x.toFixed(2)).join('／')).join('、'));
  ok(R[0][0] === 1 && R[0][2] === 1, '第 1 題從哪裡開始都走得完'); ok(R[1][0] > 0.6 && R[4][0] < 0.75 && R[8][0] < 0.35 && R[8][1] < 0.06, '越後面越不能隨便走'); }
for (const l of [1, 7, 15, 30, 60]) { const t0 = Date.now(); let worst = 0; for (let i = 0; i < 60; i++) { const t1 = Date.now(); T.makeGraph(l, rnd, true); worst = Math.max(worst, Date.now() - t1); } const avg = (Date.now() - t0) / 60; console.log('第 ' + l + ' 題出題平均 ' + avg.toFixed(1) + ' ms、最慢 ' + worst + ' ms'); ok(avg < 40 && worst < 400, '第 ' + l + ' 題出題夠快'); }
// 一筆畫路線：每條邊剛好走一次、相鄰、起點是奇數點（若有）
for (let i = 0; i < 400; i++) {
  const q = T.makeGraph(1 + (i % 60), rnd, true); const p = T.eulerPath(q.edges);
  ok(p && p.length === q.edges.length + 1, '路線長度 = 邊數 + 1');
  const used = new Set(); let good = true;
  for (let k = 1; k < p.length; k++) { const key = Math.min(p[k - 1], p[k]) + '-' + Math.max(p[k - 1], p[k]); if (used.has(key) || !q.edges.some(e => Math.min(e[0], e[1]) + '-' + Math.max(e[0], e[1]) === key)) good = false; used.add(key); }
  ok(good && used.size === q.edges.length, '每條邊剛好走一次');
  if (q.odd.length) ok(p[0] === q.odd[0] && p[p.length - 1] === q.odd[1], '從一個奇數點出發、在另一個結束');
}
ok(T.eulerPath(k4) === null, '不能一筆畫的圖沒有路線');
ok(T.rating(2) !== T.rating(8) && T.rating(8) !== T.rating(15) && T.rating(15) !== T.rating(30) && T.rating(30) !== T.rating(45), '評語分級');
console.log('反直覺題 ' + counter + ' / ' + total + '；能 ' + (yes / total * 100).toFixed(1) + '%');
// V1.27：評審動畫的畫線路線：能一筆畫＝全部新的線（粗綠＋箭頭）、不能＝必須重複走線（粗紅虛線）
{ const key = (a, b) => Math.min(a, b) + '-' + Math.max(a, b);
  let yes = 0, no = 0, repSum = 0;
  for (let l = 1; l <= T.MAX_LEVEL; l++) for (let i = 0; i < 40; i++) {
    const q = T.makeGraph(l, rnd, i % 2 === 0), r = T.penRoute(q.edges), st = r.steps;
    // 筆不離開：每一步的起點是上一步的終點，每一步走的是圖上真的有的線
    const edgeSet = new Set(q.edges.map(e => key(e[0], e[1])));
    st.forEach((s, k) => { ok(edgeSet.has(key(s.a, s.b)), '步驟走的是圖上的線'); if (k > 0) ok(st[k - 1].b === s.a, '筆不離開：上一步終點＝這一步起點'); });
    // 每條線恰好有一步是「新的」，重複的步驟只走畫過的線
    const seen = new Set(); let newCnt = 0;
    st.forEach(s => { const kk = key(s.a, s.b); if (s.kind === 'new') { ok(!seen.has(kk), '新的線只畫一次'); seen.add(kk); newCnt++; } else ok(seen.has(kk), '重複走的一定是已經畫過的線'); });
    ok(newCnt === q.edges.length && seen.size === edgeSet.size, '全部的線都畫到了');
    ok(r.repeats === st.filter(s => s.kind === 'repeat').length, 'repeats 計數');
    if (q.yes) { yes++; ok(r.repeats === 0 && st.length === q.edges.length, '能一筆畫：沒有重複的線'); }
    else { no++; repSum += r.repeats; ok(r.repeats >= 1, '不能一筆畫：一定要重複走線才畫得完'); }
    // 動畫時間：每條線的時間夾在範圍內、整段不超過上限
    const each = Math.max(T.STEP_MS[0], Math.min(T.STEP_MS[1], T.ANIM_MAX_MS / Math.max(1, st.length))); ok(each * st.length <= Math.max(T.ANIM_MAX_MS, T.STEP_MS[0] * st.length) + 1e-6, '動畫總時間');
  }
  ok(yes > 800 && no > 800, '能／不能都測到');
  console.log('不能一筆畫的題目，平均重複走 ' + (repSum / no).toFixed(2) + ' 條線');
  // 箭頭：三角形、尖端在線段 55% 之後、指向 b
  const A = { x: 0, y: 0 }, B = { x: 100, y: 0 }, pts = T.arrowPoints(A, B).split(' ').map(p => p.split(',').map(Number));
  ok(pts.length === 3 && pts[0][0] > 55 && Math.abs(pts[0][1]) < 1e-9 && pts[1][0] < pts[0][0] && pts[2][0] < pts[0][0] && Math.abs(pts[1][1] + pts[2][1]) < 1e-6, '箭頭朝 +x：' + JSON.stringify(pts));
  const pts2 = T.arrowPoints(B, A).split(' ').map(p => p.split(',').map(Number)); ok(pts2[0][0] < 45, '反方向的箭頭朝 −x');
  ok(T.HOLD_MS === 2000, '動畫之後停 2 秒才結算');
  const src = require('fs').readFileSync(require('path').resolve(__dirname, '../../js/reaction_euler.js'), 'utf8');
  ok(src.indexOf('奇數點有') < 0 && src.indexOf("dots[k].classList.add('euler-node--odd')") < 0 && src.indexOf('其實不行') < 0, '不再用文字說明奇數點'); }

// ── V1.65：改成玩家用手指畫線（路線判斷 tryStep）──
{ const house2 = [[5, 6], [6, 10], [10, 9], [9, 5], [1, 5], [1, 6]];
  ok(G.name === '一筆畫', '遊戲名稱：' + G.name);
  ok(T.edgeKey(6, 5) === '5-6' && T.edgeKey(5, 6) === '5-6', 'edgeKey 不分方向');
  ok(T.tryStep(house2, [], 5) === 'none', '還沒按下起點：不動作');
  ok(T.tryStep(house2, [5], 6) === 'add', '碰到有線相連、沒畫過的點 → 畫一條');
  ok(T.tryStep(house2, [5], 5) === 'none', '碰到自己所在的點 → 不動作');
  ok(T.tryStep(house2, [5], 10) === 'none', '兩點之間沒有線 → 不動作');
  ok(T.tryStep(house2, [5, 6], 5) === 'undo', '拖回上一個點 → 收回最後一條線');
  ok(T.tryStep(house2, [5, 6, 10], 5) === 'none', '5 不是上一個點、而且 10-5 沒有線 → 不動作');
  ok(T.tryStep(house2, [5, 6, 10, 9], 5) === 'add', '走完一圈回到起點：9-5 還沒畫過 → 畫一條');
  ok(T.tryStep(house2, [5, 6, 10, 9, 5], 9) === 'undo', '回到 5 之後拖回 9 → 收回');
  ok(T.tryStep(house2, [5, 6, 10, 9, 5], 6) === 'none', '5-6 已經畫過了 → 不重複畫');
  ok(T.allDrawn(house2, [5, 6, 10, 9, 5, 1, 6]) && !T.allDrawn(house2, [5, 6, 10, 9, 5, 1]), 'allDrawn：路線長度＝邊數＋1 才算畫完');
}
// 模擬：照 eulerPath 一步一步碰點，必定畫完；從錯的點出發（有 2 個奇數點時）一定畫不完
{ let solved = 0, stuck = 0, wrongStartTried = 0;
  for (let l = 1; l <= T.MAX_LEVEL; l += 3) for (let i = 0; i < 25; i++) {
    const q = T.makeGraph(l, rnd, true), path = T.eulerPath(q.edges);
    ok(q.yes && path && path.length === q.edges.length + 1, '新玩法的題目一定能一筆畫');
    let trail = [path[0]];
    for (let k = 1; k < path.length; k++) { ok(T.tryStep(q.edges, trail, path[k]) === 'add', '正確畫法每一步都是 add'); trail.push(path[k]); }
    ok(T.allDrawn(q.edges, trail), '照正解走一遍＝畫完'); solved++;
    if (q.odd.length === 2) {
      // 從偶數點出發：用深度優先把所有走法試一遍，沒有任何一種走法能畫完
      const start = Number(Object.keys(T.degrees(q.edges)).find(k => !q.odd.includes(Number(k))));
      let can = false; const seen = new Set(), full = (1 << q.edges.length) - 1;       // 走過的線用位元記；「同一組線＋停在同一點」只展開一次（結果跟全部展開一樣，但快很多）
      (function dfs(cur, used) { if (can) return; if (used === full) { can = true; return; } const st = used * 16 + cur; if (seen.has(st)) return; seen.add(st); q.edges.forEach((e, i) => { if ((used >> i & 1) || (e[0] !== cur && e[1] !== cur)) return; dfs(e[0] === cur ? e[1] : e[0], used | 1 << i); }); })(start, 0);
      ok(!can, '有 2 個奇數點時，從偶數點出發畫不完'); wrongStartTried++; if (!can) stuck++;
    }
  }
  ok(solved > 300 && wrongStartTried > 50, '測到的題數 ' + solved + '／從偶數點出發 ' + wrongStartTried);
}
{ const src = require('fs').readFileSync(require('path').resolve(__dirname, '../../js/reaction_euler.js'), 'utf8');
  ok(/makeGraph\(level, api\.rand, true\)/.test(src), '每一題都是「能一筆畫」的圖');
  ok(!/bYes|bNo|'不能'|btnrow/.test(src.split('function setup')[1]), '不再有「能／不能」按鈕');
  ok(/onUp[\s\S]*finish\(false/.test(src), '手指提早離開＝失敗');
  ok(/pointerdown/.test(src) && /pointermove/.test(src) && /pointercancel/.test(src), '用手指拖曳畫線');
  ok(/touch-action:\s*none/.test(require('fs').readFileSync(require('path').resolve(__dirname, '../../css/games/reaction_euler.css'), 'utf8')), 'CSS：畫面上拖曳時不捲動');
  ok(/api\.timer\(limit/.test(src), '有時間限制');
}
// V1.71 整張圖擺在畫面中間：左右、上下留的空間一樣多，而且不會超出 4×4 格子的範圍
{ const lo = T.posOf(0), hi = T.posOf(15);
  for (let lv = 1; lv <= 60; lv++) {
    const q = T.makeGraph(lv, rnd, true), off = T.centerOff(q.edges), P = q.edges.flat().map(id => { const p = T.posOf(id); return { x: p.x + off.x, y: p.y + off.y }; });
    const xs = P.map(p => p.x), ys = P.map(p => p.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    ok(near(x0 - lo.x, hi.x - x1) && near(y0 - lo.y, hi.y - y1), '第 ' + lv + ' 題：圖形在正中間');
    ok(x0 >= lo.x - 1e-9 && x1 <= hi.x + 1e-9 && y0 >= lo.y - 1e-9 && y1 <= hi.y + 1e-9, '第 ' + lv + ' 題：沒有超出範圍');
  }
}
console.log(bad ? 'FAILED ' + bad + '（seed ' + SEED + '）' : 'ALL PASS');
