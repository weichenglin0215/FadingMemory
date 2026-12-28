// 左右合字（規格：note/左右合字_新規則規格.md）
const { game, rng, seedOf } = require('./load.js');
const G = game('reaction_mergechar.js'); const T = G.test;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const SEED = seedOf(20261228); const rnd = rng(SEED);

// ───────── 題庫 ─────────
// 格式：每格一個字（基本多文種平面）、(左,右) 不重複、拼出的字不重複、拼出的字不等於偏旁本身
ok(T.COMBOS.length >= 1400, '出題庫組數 ' + T.COMBOS.length);
ok(T.EXTRA_COMMON.length >= 600 && T.EXTRA_COMBOS.length >= 3400, '補充庫組數 ' + T.EXTRA_COMBOS.length + '（常用 ' + T.EXTRA_COMMON.length + '）');
const seenPair = new Set(), seenCh = new Set();
T.COMBOS.concat(T.EXTRA_COMBOS).forEach(c => {
  ok([c.l, c.r, c.ch].every(t => typeof t === 'string' && t.length === 1 && (t < '\uD800' || t > '\uDFFF')), '每格一個字 ' + c.l + c.r + c.ch);
  ok(!seenPair.has(c.l + c.r), '(左,右) 不重複（兩庫之間也是） ' + c.l + c.r); seenPair.add(c.l + c.r);
  ok(!seenCh.has(c.ch), '拼出的字不重複 ' + c.ch + '（' + c.l + c.r + '）'); seenCh.add(c.ch);
  ok(T.merge(c.l, c.r) === c.ch, 'merge 查得到 ' + c.l + c.r);
  ok(c.ch !== c.l && c.ch !== c.r, '拼出的字不等於偏旁本身 ' + c.ch);
});
T.EXTRA_COMBOS.forEach(c => ok(T.LEFTS.includes(c.l) && T.RIGHTS.includes(c.r), '補充庫的左右偏旁都是出題庫用過的（不然永遠拼不到）：' + c.l + c.r + c.ch));
ok(T.LEFTS.length >= 45 && T.RIGHTS.length >= 300, '左偏旁 ' + T.LEFTS.length + ' 種、右偏旁 ' + T.RIGHTS.length + ' 種');
// 修掉的錯字（舊題庫拼錯的）
[['豸', '苗', '貓'], ['王', '离', '璃'], ['馬', '爻', '駁']].forEach(([l, r, ch]) => ok(T.BY_COMMON[l + r] === ch, '出題庫 ' + l + '＋' + r + '＝' + ch));
[['犭', '苗', '猫'], ['馬', '交', '駮'], ['女', '市', '姉']].forEach(([l, r, ch]) => ok(T.merge(l, r) === ch && !T.BY_COMMON[l + r], '補充庫 ' + l + '＋' + r + '＝' + ch));
ok(T.merge('王', '離') === null && T.merge('貝', '共') === null, '王＋離、貝＋共 不是字（璃的右邊是离；貢是上下結構）');
// 玩家回報漏掉的字，以及原本會被冤扣命的常見字
[['女', '口', '如'], ['火', '少', '炒'], ['山', '我', '峨'], ['山', '夾', '峽'], ['弓', '玄', '弦'], ['弓', '也', '弛'], ['石', '占', '砧'], ['月', '工', '肛'], ['忄', '單', '憚']]
  .forEach(([l, r, ch]) => ok(T.merge(l, r) === ch, '收錄 ' + l + '＋' + r + '＝' + ch));
ok(['虫', '阝', '牜', '豸'].every(l => T.LEFTS.includes(l)), '補上的偏旁');
ok(['沽', '炷', '忡', '岐'].every(ch => T.EXTRA_COMBOS.some(c => c.ch === ch)), '冷僻字移到補充庫');          // 仕（亻＋士）沒收：畫面上不會出現「士」
[['耳', '又', '取'], ['身', '寸', '射'], ['貝', '攵', '敗'], ['虫', '章', '蟑']].forEach(([l, r, ch]) => ok(T.COMBOS.some(c => c.l === l && c.r === r && c.ch === ch), '常見字升到出題庫 ' + ch));
// 常用字（含補充庫的 common）才算岔路；次常用字、異體字只判定對錯
ok(T.BY_COMMON['氵古'] === '沽' && T.BY_COMMON['冫欠'] === '次', '補充庫的常用字算岔路');
ok(T.merge('犭', '苗') === '猫' && !T.BY_COMMON['犭苗'] && T.merge('女', '言') === '娮' && !T.BY_COMMON['女言'], '次常用字與異體字不算岔路');
ok(T.merge('工', '氵') === null && T.merge('氵', '日') === null, '不是字的組合回傳 null');

// ───────── 難度 ─────────
ok([1, 9, 10, 14, 15, 19, 20, 60].map(T.pairsFor).join() === '5,5,6,6,7,7,8,8', '組數 5／6／7／8');
ok([1, 9, 10, 19, 20, 60].map(T.forksFor).join() === '0,0,1,1,2,2', '岔路 0／1／2');
ok(T.timeMs(1) === 60000 && T.timeMs(T.RAMP_LEVELS) === 50000 && T.timeMs(60) === 50000, '限時 60 → 50 秒');
for (let l = 2; l <= 60; l++) ok(T.timeMs(l) <= T.timeMs(l - 1), '限時單調');
ok(T.PENALTY_MS === 3000, '連錯一次扣 3 秒');

// ───────── 能不能全部連完、岔路 ─────────
ok(T.canFinish(['亻', '月'], ['半', '巴']), '伴＋肥：連得完');
ok(!T.canFinish(['亻'], ['巴']), '亻＋巴 連不完');
ok(!T.canFinish(['亻', '月'], ['半']), '兩邊塊數不同就連不完');
{ const f = T.forksOf(['亻', '月'], ['半', '巴']); ok(f.length === 1 && f[0].ch === '胖', '唯一的岔路是 月＋半＝胖：' + f.map(x => x.ch).join('')); }
ok(T.forksOf(['女', '口'], ['古', '少']).length === 0, '姑／吵、妙／咕 兩種接法都行，沒有岔路');
T.TRAPS.forEach(s => {
  const t = T.trapOf(s), [a, b] = t.pairs;
  ok(a.ch && b.ch && t.trap.ch && T.BY_COMMON[a.l + a.r] && T.BY_COMMON[b.l + b.r] && T.BY_COMMON[t.trap.l + t.trap.r] && !T.merge(a.l, b.r) && a.l !== b.l && a.r !== b.r,
    '岔路素材 ' + s + '：兩組和誘餌都在出題庫、另一個交叉不是字');
});
ok(T.validTraps().length === T.TRAPS.length, '每一組岔路素材都有效');

// ───────── 出題 ─────────
let fewer = 0, forked = 0; const seenL = new Set(), seenTrap = new Set(), pos0 = new Set(), t0 = Date.now(), N = 3000;
for (let i = 0; i < N; i++) {
  const lv = 1 + (i % 60), q = T.makeLevel(lv, rnd), n = T.pairsFor(lv), want = T.forksFor(lv);
  ok(q.L.length === n && q.R.length === n && q.pairs.length === n, '每欄 ' + n + ' 塊');
  ok(new Set(q.L).size === n && new Set(q.R).size === n, '同一欄偏旁不重複');
  ok(q.L.every(l => !q.R.includes(l)), '左右兩欄沒有同一個偏旁');
  ok(q.pairs.every(p => q.L.includes(p.l) && q.R.includes(p.r) && T.BY_COMMON[p.l + p.r] === p.ch), '出題的接法都來自出題庫');
  ok(T.canFinish(q.L, q.R), '一定有解 ' + q.L.join('') + '/' + q.R.join(''));
  const forks = T.forksOf(q.L, q.R);
  ok(forks.length === q.forks.length && forks.length <= want, '岔路數不超過指定值 lv' + lv);
  if (forks.length < want) fewer++;
  if (forks.length) forked++;
  forks.forEach(f => seenTrap.add(f.ch));
  q.L.forEach(l => seenL.add(l));
  if (lv === 10) pos0.add(q.L.indexOf(q.pairs[0].l));
}
const each = (Date.now() - t0) / N;
console.log('每題出題 ' + each.toFixed(2) + ' 毫秒；岔路比指定少的 ' + fewer + '／' + N + '；用過的左偏旁 ' + seenL.size + '；誘餌字 ' + seenTrap.size + ' 種');
ok(fewer <= N * 0.02, '岔路數幾乎都湊得出來（少一處的 ' + fewer + '）');
ok(forked > 0 && seenTrap.size >= 15, '誘餌字夠多樣 ' + seenTrap.size);
ok(seenL.size >= 40, '出現過的左偏旁 ' + seenL.size);
ok(pos0.size >= 5, '位置隨機 ' + pos0.size);
ok(each < 30, '出題夠快 ' + each.toFixed(2) + ' 毫秒');

// ───────── 卡住 ─────────
{ const L = ['氵', '口'], R = ['工', '尼'];
  ok(!T.isStuck(L, R, {}, {}), '一開始不是卡住');
  ok(T.isStuck(L, R, { 氵: true }, { 尼: true }), '連了 氵＋尼＝泥，剩下 口＋工 拼不成字'); }

// ───────── 線上的字不互相蓋住 ─────────
// 跟畫面一樣的座標：寬 472、高 640、8 組
{ const W = 472, H = 640, n = 8, top = 66, gap = 8, ph = Math.min(88, Math.floor((H - top - 16 - (n - 1) * gap) / n)), pw = 124;
  const center = (side, i) => ({ x: side === 'L' ? 8 + pw : W - pw - 8, y: top + i * (ph + gap) + ph / 2 });
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let worst = Infinity, hit = 0; const M = 20000;
  for (let t = 0; t < M; t++) {
    const to = shuffle([0, 1, 2, 3, 4, 5, 6, 7]), order = shuffle([0, 1, 2, 3, 4, 5, 6, 7]), taken = [];
    let min = Infinity;
    order.forEach(li => {
      const p = T.placeBadge(center('L', li), center('R', to[li]), taken);
      taken.forEach(q => { min = Math.min(min, Math.hypot(p.x - q.x, p.y - q.y)); });
      taken.push(p);
    });
    worst = Math.min(worst, min); if (min < T.BADGE - 8) hit++;
  }
  console.log('圓牌中心最近距離 ' + worst.toFixed(1) + '（直徑 ' + T.BADGE + '）；壓到超過 8px 的接法 ' + hit + '／' + M);
  ok(hit <= M * 0.005, '圓牌幾乎不重疊 ' + hit);
  ok(worst >= T.BADGE / 2, '最糟也露出一半以上，點得到 ' + worst.toFixed(1));
}

// ───────── 說明與接線 ─────────
{ const read = p => require('fs').readFileSync(require('path').resolve(__dirname, '../../', p), 'utf8'), boot = read('js/boot.js');
  const a = boot.indexOf("'js/mergechar_bank.js'"), b = boot.indexOf("'js/reaction_mergechar.js'");
  ok(a > 0 && b > a, '補充庫在遊戲之前載入');
  ok(read('sw.js').includes("'js/mergechar_bank.js'"), '離線清單有補充庫'); }
ok(/只要能拼成一個字就算對/.test(G.rule) && /拆開重連/.test(G.rule) && /全部連完就過關/.test(G.rule), '玩法說明寫了新規則');
ok(/扣 3 秒/.test(G.rule) && /時間到就結束/.test(G.rule) && !/命/.test(G.rule), '玩法說明：答錯只扣時間，沒有命');
{ const src = require('fs').readFileSync(require('path').resolve(__dirname, '../../js/reaction_mergechar.js'), 'utf8');
  const a = src.indexOf('function tapPiece(side, i)'), b = src.indexOf('function connect(li, ri)'), c = src.indexOf('/* 揭曉：清掉玩家的線');
  ok(a > 0 && b > a && c > b, '找得到函式');
  ok(src.slice(a, b).includes('cut(old)'), '點連好的偏旁會拆線');
  const body = src.slice(b, c);
  ok(body.indexOf('cut(c)') > 0 && body.indexOf('conns.length >= n') > 0 && !body.includes('q.pairs'), '點線上的字會拆線；全部連完就過關；判定不比對出題的接法');
  ok(!body.includes('api.fail'), '卡住不判輸');
  ok(body.includes('tm.cut(PENALTY_MS)') && !src.includes('api.lose') && !/lives:/.test(src), '答錯只扣時間，沒有命');
  ok(/tm = api\.timer\(timeMs\(level\)/.test(src) && /api\.fail\(\{[^}]*時間到/.test(src), '時間到就失敗'); }
ok(T.rating(2) !== T.rating(5) && T.rating(5) !== T.rating(10) && T.rating(10) !== T.rating(20) && T.rating(20) !== T.rating(30), '評語分級');
console.log(bad ? 'FAILED ' + bad + '（seed ' + SEED + '）' : 'ALL PASS');
