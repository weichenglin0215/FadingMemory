// 流體示範：場景會照自己的時間表演；LIQ＝粒子水、INK＝網格流體。寫法「場景:秒數:參數=值,參數=值」
window.DEMO = function* (arg) {
  var P = window.LIQ || window.INK, a = arg.split(':'), end = +a[1]; P.go(a[0]);
  if (a[2]) { a[2].split(',').forEach(function (s) { s = s.split('='); P.PN.set(s[0], s[1] === 'on' ? true : +s[1]); }); P.go(a[0]); }
  while (P.t() < end) { P.frame(1 / 60); yield; }
  var s = P.S(); window.DEMO_LOG = s.stats ? s.stats() : { '最大流速': Math.round(s.maxDiv()) };
};
