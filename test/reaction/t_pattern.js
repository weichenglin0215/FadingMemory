const { game } = require('./load.js');
const G = game('reaction_pattern.js'); const T = G.test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
// between
ok(JSON.stringify(T.between(3, 0, 2)) === '[1]', '0->2 passes 1');
ok(JSON.stringify(T.between(3, 0, 8)) === '[4]', '0->8 passes 4');
ok(JSON.stringify(T.between(3, 0, 1)) === '[]', 'adjacent');
ok(JSON.stringify(T.between(3, 0, 5)) === '[]', 'knight move');
ok(JSON.stringify(T.between(3, 2, 6)) === '[4]', '2->6 passes 4');
ok(JSON.stringify(T.between(4, 0, 15)) === '[5,10]', '4x4 diagonal');
ok(JSON.stringify(T.between(4, 0, 3)) === '[1,2]', '4x4 row');
// validPath
ok(T.validPath(3, [0, 1, 2]), 'ok'); ok(!T.validPath(3, [0, 2]), '0->2 needs 1'); ok(T.validPath(3, [1, 0, 2]), 'jump over visited? 1,0,2 -> 0->2 passes 1 visited');
ok(!T.validPath(3, [0, 1, 0]), 'repeat');
// levels
ok(T.gridFor(1) === 3 && T.gridFor(6) === 3 && T.gridFor(7) === 4, 'grid'); ok(T.lenFor(1) === 4 && T.lenFor(6) === 9 && T.lenFor(7) === 8 && T.lenFor(13) === 14 && T.lenFor(15) === 16 && T.lenFor(20) === 16, 'len（V1.65：最長 16 點＝4×4 全部的點）');
ok(T.LEVEL_MAX === 15 && T.lenFor(T.LEVEL_MAX) === T.LEN_MAX && T.LEN_MAX === 16, '最後一關（第 15 關）剛好 16 點');
// 產生器：每一關、每個種子都能產生合法且長度正確的圖案
let n = 0;
for (let lv = 1; lv <= T.LEVEL_MAX; lv++) for (let k = 0; k < 150; k++) {
  const g = T.gridFor(lv), len = T.lenFor(lv); const p = T.genPath(g, len);
  n++; ok(p && p.length === len && T.validPath(g, p), 'gen lvl' + lv);
}

// ── V1.65.0.0 玩家意見：放開手指才判斷對錯、每關 3 次機會、學歷門檻 16 點才是博士 ──
ok(T.CHANCES === 3, '每一關可以錯 3 次（全站唯一允許錯 3 次的遊戲）');
ok(T.samePath([0, 1, 2], [0, 1, 2]) && !T.samePath([0, 1, 2], [0, 1]) && !T.samePath([0, 1], [0, 1, 2]) && !T.samePath([0, 1, 2], [0, 2, 1]) && !T.samePath(null, [0]), 'samePath：長度與順序都要一樣');
ok(JSON.stringify(T.stepBack([4, 5, 8], 5)) === '[4,5]' && JSON.stringify(T.stepBack([4, 5, 8], 4)) === '[4,5,8]' && JSON.stringify(T.stepBack([4], 4)) === '[4]' && JSON.stringify(T.stepBack([], 4)) === '[]', 'stepBack：拖回上一個點才取消最後一個點（回到更早的點、只有一個點時都不動）');
{ const fs = require('fs'), src = fs.readFileSync(__dirname + '/../../js/reaction_pattern.js', 'utf8');
  const add = src.split('function addNode')[1].split('function undoLast')[0];
  ok(!/fail\(|succeed\(/.test(add), '拖曳經過點的時候（addNode）不判斷對錯、不立刻失敗：放開手指才判斷');
  const up = src.split('function onUp')[1].split('function wrong')[0];
  ok(/samePath\(path, target\)/.test(up) && /succeed\(\)/.test(up) && /wrong\(\)/.test(up), '放開手指（onUp）：跟答案一樣就過關、不一樣就 wrong()');
  ok(/pointercancel/.test(up) && /MIN_JUDGE_NODES/.test(up), '系統取消觸控、只點一下：不判斷');
  const wr = src.split('function wrong')[1].split('/* 答對 */')[0];
  ok(/errors\+\+/.test(wr) && /CHANCES - errors/.test(wr) && /left <= 0\) \{ fail\(/.test(wr), '畫錯扣一次機會；機會用完就失敗（手機鎖住）');
  ok(!/demo|round\(/.test(wr.split('my.after')[1].split('});')[0]), '畫錯後清掉線再畫，不重新表演示範、也不重開這一關');
  ok(/cd\.pause\(\)/.test(wr) && /cd\.resume\(\)/.test(wr), '畫錯閃橘色的那段時間，時間橫條暫停');
  ok(/可以錯 3 次/.test(src) && /放開手指/.test(src.split('rule:')[1]), '規則文字寫明放開手指才判斷、可以錯 3 次');
}
// 學歷門檻：4×4 全部的點（16 點）才是博士
{ global.window.FM_SCORE_SPECS = { pattern: T.SCORE }; delete require.cache[require.resolve('../../js/grade.js')]; require('../../js/grade.js');
  const stg = v => Grade.stage(T.SCORE, v), names = ['小學', '中學', '高中', '大學', '碩士', '博士'];
  ok(stg(16) === 5 && stg(15) === 4 && stg(13) === 4 && stg(12) === 3 && stg(10) === 3 && stg(9) === 2 && stg(7) === 2 && stg(6) === 1 && stg(5) === 1 && stg(4) === 0, '學歷：16 點博士、13～15 碩士、10～12 大學、7～9 高中、5～6 中學、4 以下小學');
  ok(T.SCORE.max >= T.lenFor(T.LEVEL_MAX) && T.SCORE.st.length === 6, '成績上限涵蓋最長的圖案，st 有六個門檻');
}
console.log('generated', n, bad ? 'FAILED ' + bad : 'ALL PASS');
