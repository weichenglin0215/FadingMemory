const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_whosaid.js'); const T = G.test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const SEED = seedOf(20261023); const rnd = rng(SEED);

// 玩家意見 2026-12：第 1、2 關各 2 個小人，第三題就改成三個人，到頂 5 個
ok(T.PEOPLE_FIRST === 2 && T.PEOPLE_FROM === 3 && T.PEOPLE[0] === 3 && T.PEOPLE[1] === 5, '參數：前兩關 2 人，第 3 關起 3 → 5');
ok(T.peopleFor(1) === 2 && T.peopleFor(2) === 2 && T.peopleFor(3) === 3 && T.peopleFor(T.RAMP_LEVELS) === 5 && T.peopleFor(60) === 5, '小人 2、2、3 … → 5');
ok(T.saysFor(1) === 1 && T.saysFor(T.RAMP_LEVELS) === 3 && T.saysFor(60) === 3, '每人句數 1 → 3');
ok(T.sayMs(1) === 900 && T.sayMs(T.RAMP_LEVELS) === 600 && T.sayMs(60) === 600, '每句 900 → 600 ms');
for (let l = 2; l <= 60; l++) ok(T.peopleFor(l) >= T.peopleFor(l - 1) && T.saysFor(l) >= T.saysFor(l - 1) && T.sayMs(l) <= T.sayMs(l - 1), '單調 ' + l);
for (let l = 1; l <= 60; l++) ok(T.ansMs(l) >= 5000 && T.sayMs(l) >= 500, '限時與每句時間下限 ' + l + '：' + T.ansMs(l));
const total = (lv) => T.peopleFor(lv) * T.saysFor(lv);
ok(total(1) === 2 && total(T.RAMP_LEVELS) === 15, '總句數 2 → 15');
// 版面（玩家意見 2026-12）：按鈕高度是原本 84 的 60%；一排最多 4 個人，超過分上下兩排；小人與泡泡放大；都放得進舞台
ok(T.BTN_H === Math.round(84 * 0.6), '下方按鈕高度縮短成 60%：' + T.BTN_H);
for (const H of [640, 667, 700, 760]) for (let n = 2; n <= 5; n++) {
  const W = 472, L = T.layoutPeople(n, W, H), tag = ' n=' + n + ' H=' + H;
  ok(L.items.length === n && L.rows === (n > T.ROW_MAX ? 2 : 1), '排數' + tag);
  ok(L.counts.every(c => c <= T.ROW_MAX) && L.counts.reduce((a, b) => a + b, 0) === n, '一排最多 4 個' + tag + JSON.stringify(L.counts));
  if (n === 5) ok(L.counts.join() === '3,2', '5 個人分成上 3 下 2');
  ok(L.big === (L.rows === 1), '一排才用大泡泡' + tag);
  ok(L.items.every(it => it.left >= 0 && it.left + it.width <= W + 1 && L.svgW <= it.width), '每個人在舞台寬度內' + tag);
  const by = {}; L.items.forEach(it => { (by[it.top] = by[it.top] || []).push(it); });
  Object.values(by).forEach(row => row.forEach((a, k) => { if (k) ok(a.left >= row[k - 1].left + row[k - 1].width - 1, '同一排的格子不重疊' + tag); }));
  const bz = T.BUBBLE_ZONE[L.rows > 1 ? 1 : 0], lastBottom = Math.max(...L.items.map(it => it.top + L.svgH));
  ok(Math.min(...L.items.map(it => it.top)) - bz >= T.TOP_PAD - 1, '最上排的泡泡不蓋到提示文字' + tag);
  if (H >= 667) ok(lastBottom <= L.slotsTop - 4, '最下排的小人在答案格上方' + tag + '：' + lastBottom + '／' + L.slotsTop);
  ok(L.slotsTop + T.SLOT_H + 12 + L.gridH <= H + 1, '答案格與按鈕放得進舞台' + tag);
  ok(L.svgW >= 70, '小人不會縮得太小（以前 5 人時寬 70）' + tag + '：' + L.svgW);
}
{ const a = T.layoutPeople(4, 472, 700), b = T.layoutPeople(5, 472, 700), c = T.layoutPeople(2, 472, 700);
  ok(c.svgW >= a.svgW && a.svgW >= b.svgW, '人少的時候小人比較大：' + [c.svgW, a.svgW, b.svgW]);
  ok(a.svgW >= 100 && b.svgW >= 90, '一排 4 人（以前寬 78）、兩排 5 人（以前寬 70）都比以前大：' + [a.svgW, b.svgW]); }
// 整關驗證
const askCnt = {}, consec = { n: 0 };
for (let i = 0; i < 6000; i++) {
  const lv = 1 + (i % 60), q = T.makeLevel(lv, rnd);
  ok(q.people.length === T.peopleFor(lv) && new Set(q.people.map(p => p.n)).size === q.people.length, '小人與顏色不重複');
  ok(q.events.length === total(lv), '總句數');
  q.people.forEach((p, k) => ok(q.events.filter(e => e.who === k).length === T.saysFor(lv), '每人句數相同'));
  ok(q.events.every(e => Number.isInteger(e.digit) && e.digit >= 0 && e.digit <= 9 && e.who >= 0 && e.who < q.people.length), '數字與說話者合法');
  ok(q.expect.length === q.says && q.ask >= 0 && q.ask < q.people.length, '答案長度');
  const sp = T.spoken(q);
  ok(sp[q.ask].join() === q.expect.join(), '答案＝該小人依序說的數字');
  ok(sp.every(a => a.length === q.says), '揭曉每人句數');
  askCnt[q.ask] = (askCnt[q.ask] || 0) + 1;
  for (let k = 1; k < q.events.length; k++) if (q.events[k].who === q.events[k - 1].who) consec.n++;
}
ok(Object.keys(askCnt).length === 5, '問的對象隨機：' + JSON.stringify(askCnt));
ok(consec.n > 100, '同一個小人有時會連續說兩次：' + consec.n);
// 說話順序是真的洗過（不是依序輪流）
let ordered = 0; for (let i = 0; i < 400; i++) { const q = T.makeLevel(20, rnd); if (q.events.every((e, k) => e.who === k % q.people.length)) ordered++; } ok(ordered < 5, '順序有打亂：' + ordered);
ok(T.rating(2) !== T.rating(5) && T.rating(5) !== T.rating(10) && T.rating(10) !== T.rating(20) && T.rating(20) !== T.rating(30), '評語分級');
// V1.29：不同的小人不會說出同一個數字
{ const spk = (q) => T.spoken(q);
  for (let l = 1; l <= T.MAX_LEVEL; l++) for (let i = 0; i < 80; i++) {
    const q = T.makeLevel(l, rnd), sp = spk(q);
    const owner = {}; sp.forEach((list, p) => list.forEach(d => { if (owner[d] != null && owner[d] !== p) ok(false, '第 ' + l + ' 關：數字 ' + d + ' 被兩個小人說了'); owner[d] = p; }));
    ok(sp.every(list => list.length === T.saysFor(l)) && sp.length === T.peopleFor(l), '人數與每人說的句數');
    ok(q.events.length === T.peopleFor(l) * T.saysFor(l) && q.events.every(e => e.digit >= 0 && e.digit <= 9 && Number.isInteger(e.digit)), '說話的句數與數字範圍');
    ok(q.expect.join() === sp[q.ask].join(), '答案＝被問的小人說過的數字（依說話順序）');
    // 池子夠大的時候，同一個小人說的數字也不重複（每人最多 floor(10/人數) 個不同數字）
    const pool = Math.floor(10 / T.peopleFor(l)); sp.forEach(list => ok(new Set(list).size === Math.min(list.length, pool) || new Set(list).size >= Math.min(list.length, pool), '同一個小人的數字：' + list.join('')));
  }
  // assignDigits 直接測：各種人數與句數
  for (let n = 2; n <= 5; n++) for (let m = 1; m <= 3; m++) for (let i = 0; i < 300; i++) {
    const a = T.assignDigits(n, m, rnd), flat = [];
    ok(a.length === n && a.every(x => x.length === m && x.every(d => d >= 0 && d <= 9)), n + ' 人 ' + m + ' 句的形狀');
    const seen = {}; a.forEach((x, p) => x.forEach(d => { ok(seen[d] == null || seen[d] === p, n + ' 人 ' + m + ' 句：數字 ' + d + ' 不能被兩個小人說'); seen[d] = p; }));
    if (m <= Math.floor(10 / n)) a.forEach(x => ok(new Set(x).size === m, '池子夠大時，同一個小人也不重複'));
  }
  // 每個數字都有機會被說到（不是固定那幾個）
  const cnt = new Array(10).fill(0); for (let i = 0; i < 2000; i++) T.assignDigits(3, 2, rnd).forEach(x => x.forEach(d => cnt[d]++)); ok(cnt.every(c => c > 800), '每個數字都會出現：' + cnt.join(',')); }
console.log(bad ? 'FAILED ' + bad + '（seed ' + SEED + '）' : 'ALL PASS');
