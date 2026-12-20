// 擀水餃皮的示範：先粗棍推大、再中棍、最後細棍修邊（dough_auto.js 決定下一棍推哪裡）
window.DEMO = function* (id) {
  const D = DOUGH, ids = (id || 'heart').split(','), E = t => t * t * (3 - 2 * t); let pos = [250, 640], L = window.DEMO_LOG = [];
  function* go(p, n) { const q = pos.slice(); for (let i = 1; i <= n; i++) { const t = E(i / n); pos = [q[0] + (p[0] - q[0]) * t, q[1] + (p[1] - q[1]) * t]; finger(pos[0], pos[1], false); D.frame(1 / 60); yield; } }
  for (const s of ids) {
    D.reset(s); for (let i = 0; i < 40; i++) { D.frame(1 / 60); yield; }
    for (let k = 0; k < 64; k++) {
      const want = k < 10 ? 2 : k < 22 ? 1 : 0; if (D.pin.k !== want) D.pick(want);
      const p = doughPlan(D.S, D.rad(), D.len()); if (Math.abs(p.d) < 3 && k > 24) break;
      yield* go(p.p0, k < 12 ? 12 : 7); D.press(...p.p0); const n = k < 22 ? 20 : 11;
      for (let i = 1; i <= n; i++) { const t = E(i / n); pos = [p.p0[0] + (p.p1[0] - p.p0[0]) * t, p.p0[1] + (p.p1[1] - p.p0[1]) * t]; finger(pos[0], pos[1], true); D.drag(...pos); D.frame(1 / 60); yield; }
      D.release();
    }
    finger(); for (let i = 0; i < 30; i++) { D.frame(1 / 60); yield; } D.finish(); for (let i = 0; i < 130; i++) { D.frame(1 / 60); yield; }
    L.push([s, +D.score().fit.toFixed(1)]);
  }
};
