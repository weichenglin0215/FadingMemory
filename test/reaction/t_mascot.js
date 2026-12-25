// 吉祥物「舞獅」（js/mascot.js）：圖集跟程式的格子大小一致、九種表情齊全、遊戲用到的表情都存在、連續動作的遊戲不跳「通過」彈窗
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../../') + '/';
const read = f => fs.readFileSync(ROOT + f, 'utf8');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };

const win = {}; new Function('window', read('js/mascot.js'))(win);
const M = win.Mascot;
const png = fs.readFileSync(ROOT + M.SRC);
ok(png.readUInt32BE(16) === M.CW * 3 && png.readUInt32BE(20) === M.CH * 3, '圖集是 3×3 格，每格 ' + M.CW + '×' + M.CH);
ok(png.length < 400 * 1024, '圖集不要太大：' + Math.round(png.length / 1024) + ' KB');
ok(Object.values(M.MOODS).sort().join() === '0,1,2,3,4,5,6,7,8', '九種表情各佔一格');

// 遊戲裡用到的表情名稱要存在；生氣的臉不可以拿來對玩家
const users = fs.readdirSync(ROOT + 'js').filter(f => /^reaction_.*\.js$/.test(f) && !/reaction_kit\d?\.js/.test(f) && read('js/' + f).includes('kit.ownLion('));
ok(users.includes('reaction_balloon.js') && users.includes('reaction_area.js'), '吹氣球、面積一樣大都請舞獅出場');
/* 有主題外觀（SKIN）的遊戲，過關／失敗全部由舞獅出場 */
const skinned = fs.readdirSync(ROOT + 'js').filter(f => /^reaction_.*\.js$/.test(f) && /var SKIN = \{/.test(read('js/' + f)));
ok(skinned.length >= 37 && skinned.every(f => users.includes(f)), '每一款有主題的遊戲都有舞獅，沒有的：' + skinned.filter(f => !users.includes(f)).join('、'));
ok(skinned.every(f => /flat: true/.test(read('js/' + f))), '每一款有主題的遊戲都是純色風格');
for (const f of users) {
  const s = read('js/' + f), i = s.indexOf('function lion('), body = s.slice(i, s.indexOf('\n    }', i));
  /* 表情名稱＝moods 陣列裡的字串，加上 ['cry', 800] 這種「過一會兒換表情」的寫法（只看有名字的字串，不看選擇器與屬性名稱） */
  const names = [...body.matchAll(/'([a-z]+)'/g)].map(m => m[1]);
  ok(i > 0 && names.every(n => n in M.MOODS), f + ' 的表情都存在：' + names.join('、'));
  ok(!names.includes('angry'), f + ' 沒有用生氣的臉對玩家');
  /* 主角本人可以留著（杯子裡的兔子、過河的小熊、吃魚的貓…），湊熱鬧的角色一律換成舞獅 */
  const HERO = { 'reaction_cups.js': 'bunny', 'reaction_followme.js': 'bear' };
  const guests = [...s.matchAll(/Skin\.cast\.(bunny|bear|chick|grandma)\(/g)].map(m => m[1]).filter(n => n !== HERO[f]);
  ok(!guests.length, f + ' 不再請別的動物湊熱鬧：' + guests.join('、'));
}

// 載入順序：skin.js → mascot.js → 各遊戲；離線清單只放圖集，不放兩張大原圖
const boot = read('js/boot.js'), sw = read('sw.js');
ok(boot.indexOf("'js/skin.js'") < boot.indexOf("'js/mascot.js'") && boot.indexOf("'js/mascot.js'") < boot.indexOf("'js/reaction_speed.js'"), '載入順序');
ok(sw.includes("'js/mascot.js'") && sw.includes("'img/mascot/lion.png'") && !/img\/mascot\/記憶/.test(sw), '離線清單');

// 重心疊疊樂：疊一塊只是一步，不跳「通過第 N 關！」彈窗；其他闖關遊戲照常跳
const kit2 = read('js/reaction_kit2.js');
ok(/passCard: false/.test(read('js/reaction_stackup.js')), '重心疊疊樂關掉過關彈窗');
ok(kit2.indexOf('o.passCard === false') > 0 && kit2.indexOf('o.passCard === false') < kit2.indexOf('card = kit.passCard('), 'kit.run 認得 passCard: false');

console.log(bad ? 'FAILED ' + bad : 'ALL PASS');
process.exitCode = bad ? 1 : 0;
