// 調色盤的示範動作（錄影用）：像人一樣挖顏料、攪、比色、補一點、完成
window.DEMO = function* () {
  const P = PAINT, F = finger, LOG = window.DEMO_LOG = { dev: [] }, f = () => P.frame(1 / 60);
  const R = [0, 0, 1, 0, 3, 0, 0, 2, 0], T = P.mixRgb(R); P.reset({ amt: R, rgb: T, n: P.nameOf(T).n }); LOG.name = P.nameOf(T);
  let pos = [300, 700];
  function* wait(n) { while (n-- > 0) { f(); yield; } }
  function* go(x, y, n = 18) { const [a, b] = pos; for (let i = 1; i <= n; i++) { const t = i / n, q = t * t * (3 - 2 * t); pos = [a + (x - a) * q, b + (y - b) * q]; F(pos[0], pos[1], false); f(); yield; } }
  function* tap(x, y) { yield* go(x, y); F(x, y, true); yield* wait(5); F(x, y, false); }
  function* scoop(i, times = 1) { while (times--) { yield* tap(...P.DOL[i]); P.scoop(i); yield* wait(times ? 34 : 52); } }
  function* stir(path, n) { yield* go(...path(0)); P.press(...path(0)); for (let i = 1; i <= n; i++) { pos = path(i / n); F(pos[0], pos[1], true); P.drag(...pos); f(); yield; } P.release(); F(pos[0], pos[1], false); yield* wait(10); LOG.dev.push(+P.measure().dev.toFixed(1)); }
  const S = Math.sin, C = Math.cos, PI2 = Math.PI * 2;
  // 人在攪顏料：繞圈、來回刮、從外往內收
  const loops = (k, r, x = 250, y = 540) => t => [x + (r + 16 * S(t * 17)) * C(t * PI2 * k), y + (r * .9 + 14 * C(t * 13)) * S(t * PI2 * k)];
  const zig = (k, w, h, a = .5) => t => { const u = (t - .5) * 2 * h, v = w * S(t * PI2 * k); return [250 + u * C(a) - v * S(a), 540 + u * S(a) + v * C(a)]; };
  const gather = k => t => { const a = t * k * PI2 / 1.618, r = 105 * Math.abs(C(t * Math.PI * k)) + 8; return [250 + r * C(a), 540 + r * S(a)]; };
  function* look(n = 75) { yield* go(100, 90); F(100, 90, true); P.cmp(true); yield* wait(22); pos = [250, 372]; F(); yield* wait(n); P.cmp(false); yield* wait(22); }
  yield* wait(30);
  yield* scoop(2, 1); yield* scoop(4, 2);
  yield* stir(zig(3, 66, 46, .3), 150);          // 藍＋黃：先看到條紋，交界變綠
  yield* stir(loops(5, 44), 230);
  yield* scoop(7, 2);
  yield* stir(zig(4, 74, 66, 1.2), 190);
  yield* stir(gather(6), 250);
  yield* stir(loops(6.3, 50), 250);
  let g = 0; while (P.measure().dev > 3 && g++ < 5) yield* stir(g % 2 ? gather(5 + g * .37) : zig(4, 80, 72, g), 190);
  yield* look();                                  // 比一比：還差一點藍
  yield* scoop(4, 1);
  yield* stir(zig(4.5, 78, 64, .6), 200); yield* stir(gather(6.4), 230); g = 0;
  while (P.measure().dev > 2 && g++ < 6) yield* stir(g % 2 ? loops(5 + g * .37, 56) : zig(4, 80, 72, g), 190);
  yield* look(90);
  yield* tap(420, 805); P.finish(); yield* wait(14); F(); yield* wait(100);
  LOG.result = document.querySelector('#res big').textContent; LOG.mix = P.measure().amt.map(v => +v.toFixed(2));
};
