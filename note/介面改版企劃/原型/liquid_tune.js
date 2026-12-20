/* liquid_tune.js — 粒子水 8 個場景的滑桿清單，以及「滑桿的數字 → 程式參數」的換算
   late＝要重來才看得出來的參數（改完會自動重新開始這個場景）。 */
window.LIQTUNE = {
  items: function (k, sc, S) { // k 場景代號；S 是剛做好的場景（拿它原本的參數當預設值）
    var two = !!sc.two, honey = k === 'slide', spray = k === 'slosh' || k === 'push', colors = two || S.mixc > 0, L = [{ g: '液體的手感' }];
    if (honey) L.push({ k: 'visc', n: '左邊的黏稠度（水 → 蜂蜜）', min: 0, max: 100, v: 0 }, { k: 'visc2', n: '右邊的黏稠度（水 → 蜂蜜）', min: 0, max: 100, v: 87 });
    else L.push({ k: 'visc', n: '黏稠度（水 → 蜂蜜）', min: 0, max: 100, v: 0 });
    L.push({ k: 'coh', n: '黏聚力（散開 → 拉絲像膠）', min: 0, max: 100, v: spray ? 6 : 20 },
      { k: 'h', n: '小水滴的尺寸（改了會重來）', min: 9, max: 20, step: .5, v: spray ? 12 : 14, late: true },
      { k: 'fat', n: '水滴的圓胖程度', min: 1, max: 1.7, step: .05, v: 1.25 },
      { k: 'speed', n: '時間快慢', min: .3, max: 1.5, step: .05, v: spray ? 1.2 : 1 });
    L.push({ g: '混色與攪動' });
    if (two) L.push({ k: 'two', n: '放兩種顏色的液體（看混色用，會重來）', check: true, v: false });
    if (honey) L.push({ k: 'mix', n: '顏色混合速度（慢 → 快）', min: 0, max: 100, v: 0 }); else L.push({ k: 'mix', n: '顏色混合速度（慢 → 快）', min: 0, max: 100, v: colors && S.mixc ? Math.round(Math.sqrt(S.mixc / .3) * 100) : 30 });
    L.push({ k: 'eddyS', n: '漩渦的尺寸（細 → 大）', min: 12, max: 140, v: 45 }, { k: 'eddy', n: '漩渦的強度', min: 0, max: 100, v: 0 }, { k: 'auto', n: '自動攪動（液體自己翻攪）', check: true, v: false }, { k: 'autoF', n: '自動攪動的力道', min: 10, max: 200, v: 80 });
    L.push({ g: '水花' }, { k: 'spray', n: '撞擊水面時濺起水花', check: true, v: spray }, { k: 'sA', n: '水花的數量', min: 0, max: 300, v: 130 }, { k: 'sR', n: '水花水滴的大小', min: 1, max: 8, step: .1, v: 3.2 }, { k: 'sV', n: '水滴大小的差異', min: 0, max: 100, v: 70 }, { k: 'sP', n: '噴起的高度', min: 20, max: 250, v: 110 }, { k: 'sC', n: '往兩旁散開的程度', min: 0, max: 150, v: 60 },
      { k: 'sS', n: '靈敏度（多輕的撞擊就會濺）', min: 0, max: 100, v: 55 }, { k: 'sD', n: '空氣阻力', min: 0, max: 100, v: 15 }, { k: 'sM', n: '水霧', min: 0, max: 100, v: 45 }, { k: 'sF', n: '泡沫的數量', min: 0, max: 100, v: 50 }, { k: 'sL', n: '泡沫停留幾秒', min: .2, max: 5, step: .1, v: 1.4 });
    L.push({ g: '水的外觀' }, { k: 'edge', n: '水面的圓邊（平 → 像果凍）', min: 0, max: 150, v: spray ? 45 : 65 }, { k: 'gloss', n: '高光亮度', min: 0, max: 200, v: 100 }, { k: 'op', n: '透明 → 不透明', min: 0, max: 100, v: Math.round(sc.v.op * 100) }, { k: 'foam', n: '水流變快時發白', min: 0, max: 200, v: Math.round((S.foam || 0) * 100) });
    return L;
  },
  apply: function (p, sc, S, view) {
    S.sticky = p.visc / 100; if (p.visc2 != null) { S.split = 250; S.sticky2 = p.visc2 / 100; }
    S.coh = p.coh / 100 * .3; S.mixc = Math.pow(p.mix / 100, 2) * .3; S.eddy = [p.eddyS, p.eddy / 100]; S.auto = p.auto ? p.autoF / 100 : 0; S.foam = p.foam / 100;
    if (p.spray && !S.spray) S.spray = new Spray();
    if (S.spray) Object.assign(S.spray.o, { on: p.spray, amount: p.sA / 100, size: p.sR, vary: p.sV / 100, power: p.sP / 100, cone: p.sC / 100, sens: p.sS / 100, drag: p.sD / 25, mist: p.sM / 100, foam: p.sF / 100, stay: p.sL });
    Object.assign(view, sc.v, { splat: p.fat, edge: p.edge / 100, gloss: p.gloss / 100, op: p.op / 100 });
  }
};
