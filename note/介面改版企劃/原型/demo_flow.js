// 流體示範：場景會照自己的時間表演；LIQ＝粒子水、INK＝網格流體
window.DEMO = function* (arg) {
  var P = window.LIQ || window.INK, a = arg.split(':'), end = +a[1]; P.go(a[0]);
  while (P.t() < end) { P.frame(1 / 60); yield; }
  var s = P.S(); window.DEMO_LOG = s.stats ? s.stats() : { '最大流速': Math.round(s.maxDiv()) };
};
