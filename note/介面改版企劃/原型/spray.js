/* spray.js — 水花：水面被撞到時噴出的小水滴、細水霧、泡沫（畫在粒子水的上面）
   怎麼知道「撞到了」：一顆水在這一小步裡，速度被別的東西（球、牆、別的水）突然改變很多＝受到撞擊。
   撞擊夠大 → 從那裡往水面外找到第一個空的地方 → 噴出水滴。水滴走拋物線，掉回水裡就消失，留下一點泡沫；碰到牆會彈一下。
   參數都在 Spray.o，滑桿會直接改它。 */
(function (g) {
  'use strict';
  var MAX = 4000, W = 500, H = 850;
  g.Spray = function () {
    var P = this, n = 0, F = function () { return new Float32Array(MAX); }, x = F(), y = F(), u = F(), v = F(), r = F(), life = F(), full = F(), kind = new Uint8Array(MAX), gl, prog, buf, vao, data = new Float32Array(MAX * 7), col = [.3, .6, .85], debt = 0;
    // amount 數量、size 大小、vary 大小差異、power 噴多高、cone 散開程度、sens 靈敏度、drag 空氣阻力、mist 水霧、foam 泡沫、stay 泡沫停留秒數
    P.o = { on: true, amount: 1, size: 3, vary: .6, power: 1, cone: .5, sens: .5, drag: .3, mist: .5, foam: .5, stay: 1.5 };
    P.count = function () { var c = [0, 0, 0]; for (var i = 0; i < n; i++) c[kind[i]]++; return { 水滴: c[0], 水霧: c[1], 泡沫: c[2] }; };
    function add(k, X, Y, U, V, R, L) { if (n >= MAX) return; x[n] = X; y[n] = Y; u[n] = U; v[n] = V; r[n] = R; life[n] = full[n] = L; kind[n++] = k; }
    function del(i) { var l = --n; [x, y, u, v, r, life, full, kind].forEach(function (A) { A[i] = A[l]; }); }
    // 這個位置附近有幾顆水（0＝空的）
    function wet(S, X, Y, st, or, GW, R) { var h = S.h, cx = (X / h | 0) + 2, cy = (Y / h | 0) + 2, c = 0, R2 = R * R; if (X < 0 || Y < -h || X > W || Y > H) return 0; for (var j = -1; j <= 1; j++) for (var i = -1; i <= 1; i++) { var q = (cy + j) * GW + cx + i; for (var k = st[q]; k < st[q + 1]; k++) { var m = or[k], a = S.x[m] - X, b = S.y[m] - Y; if (a * a + b * b < R2) c++; } } return c; }
    // 東西撞進水面：沿著它的外圈找「剛好在水面線上」的點，從那裡往斜上方噴（像皇冠一樣），撞得越快噴越多越高
    function crown(S, st, or, GW, bsd, dts, ux, uy, T) {
      var o = P.o, d0 = S.d0;
      var thin = Math.pow(1 - S.sticky, 2.2); if (thin < .03) return;   // 越黏越濺不起來
      S.bodies.forEach(function (B) {
        if (B.ghost) return; var sv = Math.hypot(B.vx, B.vy), top = sv + Math.abs(B.w) * B.R; if (top < T * .7 + 20) return;
        for (var a = 0; a < 36; a++) {
          var e = (a + Math.random()) / 36 * 6.283, c = Math.cos(e), s = Math.sin(e), R = B.R + 6; if (B.t) { while (R > 6 && bsd(B, B.x + c * R, B.y + s * R) > 8) R -= 5; if (B.t === 2 && R < B.R * .5) continue; }
          var X = B.x + c * R, Y = B.y + s * R; if (S.sd(X, Y) < 4 || wet(S, X - ux * 6, Y - uy * 6, st, or, GW, d0 * 1.2) < 2 || wet(S, X + ux * 13, Y + uy * 13, st, or, GW, d0 * 1.1) > 1) continue;
          var vx = B.vx - B.w * s * R, vy = B.vy + B.w * c * R, sp = Math.hypot(vx, vy), into = Math.max(0, -(vx * ux + vy * uy)), out = Math.max(0, vx * c + vy * s), f = into + .7 * out + .12 * sp; if (f < T * .7 + 20) continue;
          if (Math.random() > thin * o.amount * Math.min(2.2, f / 260) * 34 * dts) continue;
          var sx = c * -uy + s * ux > 0 ? 1 : -1, n2 = 1 + (Math.random() * 3 | 0), pw = Math.min(1.7, .35 + f / 420) * o.power * (.4 + .6 * thin);
          X += ux * 8; Y += uy * 8; if (bsd(B, X, Y) < 3) { X += sx * -uy * 8; Y += sx * ux * 8; }
          while (n2--) { var up = (200 + 400 * Math.random()) * pw, sd = sx * (.25 + .95 * Math.random()) * o.cone * up, r0 = o.size * Math.max(.3, 1 + o.vary * (Math.pow(Math.random(), 2) * 2.2 - .7)); add(0, X + (Math.random() - .5) * 8, Y, ux * up - uy * sd + B.vx * .2, uy * up + ux * sd, r0, 3); }
          if (Math.random() < o.mist) add(1, X, Y, ux * 200 * pw - uy * sx * 160 * o.cone, uy * 200 * pw + ux * sx * 160 * o.cone, 5 + 8 * Math.random(), .35 + .5 * Math.random());
          if (Math.random() < o.foam) add(2, X - ux * 12, Y - uy * 12, 0, 0, 1.6 + 2.8 * Math.random(), o.stay * (.4 + .9 * Math.random()));
        }
      });
    }
    P.scan = function (S, qx, qy, rho, r0, gx, gy, st, or, GW, bsd, dts) { // 找撞擊點、噴水滴
      var o = P.o; if (!o.on || !o.amount) return; var N = S.n, gl0 = Math.hypot(S.g[0], S.g[1]) || 1, ux = -S.g[0] / gl0, uy = -S.g[1] / gl0, T = 330 - 290 * o.sens, made = 0, cap = 40, d0 = S.d0;
      crown(S, st, or, GW, bsd, dts, ux, uy, T);
      for (var i = 0; i < N && made < cap; i++) {
        var J = Math.hypot(S.vx[i] - qx[i], S.vy[i] - qy[i]), sp = Math.hypot(S.vx[i], S.vy[i]), surf = rho[i] / r0 < .8 && Math.hypot(gx[i], gy[i]) * S.h > .35;
        var e = J > T ? (J - T) / 500 : surf && sp > T + 330 ? (sp - T - 330) / 1500 : 0; if (e <= 0) continue;
        if (Math.random() > Math.min(1, e) * o.amount * .22 * (d0 / 7.84) * Math.pow(1 - S.sticky, 2)) continue;
        // 往水面外走，找到空的地方
        var X = S.x[i], Y = S.y[i], ok = false, sx = 0, bb = null;
        for (var k = 0; k < 13; k++) {
          var hit = null; for (var b = 0; b < S.bodies.length; b++) { var B = S.bodies[b]; if (!B.ghost && bsd(B, X, Y) < 4) hit = B; }
          if (hit) { bb = hit; sx = (X - hit.x) * -uy + (Y - hit.y) * ux > 0 ? 1 : -1; X += sx * -uy * 7 + ux * 3; Y += sx * ux * 7 + uy * 3; continue; }
          if (S.sd(X, Y) < 4) break; if (wet(S, X, Y, st, or, GW, d0 * 1.15) < 2) { ok = true; break; } X += ux * 5; Y += uy * 5;
        }
        if (!ok) continue; made++;
        var f = Math.min(1.5, .45 + J / 520) * o.power, up = (210 + 330 * Math.random()) * f, a = (Math.random() - .5) * 2, side = (a * 1.1 + sx * .8) * o.cone * up * .8, ivx = S.vx[i] * .25, ivy = S.vy[i] * .25, c = 1 + (Math.random() * 2.2 | 0);
        while (c--) { var q = .55 + .8 * Math.random(), R = o.size * Math.max(.3, 1 + o.vary * (Math.pow(Math.random(), 2) * 2.2 - .7)); add(0, X + (Math.random() - .5) * 6, Y + (Math.random() - .5) * 6, ivx + (ux * up - uy * side) * q, ivy + (uy * up + ux * side) * q, R, 3); }
        if (Math.random() < o.mist) add(1, X, Y, ivx + (ux * up * .8 - uy * side * 1.5) * .7, ivy + (uy * up * .8 + ux * side * 1.5) * .7, 5 + 9 * Math.random(), .35 + .5 * Math.random());
        if (Math.random() < o.foam) add(2, S.x[i], S.y[i], 0, 0, 1.4 + 2.4 * Math.random(), o.stay * (.4 + .9 * Math.random()));
      }
    };
    P.move = function (S, dt, st, or, GW, bsd) {
      if (S.n) col = [S.c[0], S.c[1], S.c[2]].map(function (A) { return Math.exp(-A[S.n >> 1]); });
      for (var i = n - 1; i >= 0; i--) {
        life[i] -= dt; var k = kind[i]; if (life[i] <= 0 || !P.o.on) { del(i); continue; }
        if (k === 2) { // 泡沫：跟著附近的水漂，浮到水面
          var m = -1, bd = 400, cx = (x[i] / S.h | 0) + 2, cy = (y[i] / S.h | 0) + 2; for (var a = -1; a <= 1; a++) for (var b = -1; b <= 1; b++) { var q = (cy + a) * GW + cx + b; for (var j = st[q] || 0; j < (st[q + 1] || 0); j++) { var z = or[j], d = Math.pow(S.x[z] - x[i], 2) + Math.pow(S.y[z] - y[i], 2); if (d < bd) { bd = d; m = z; } } }
          if (m < 0) { del(i); continue; } var G = Math.hypot(S.g[0], S.g[1]) || 1, rise = wet(S, x[i] - S.g[0] / G * 7, y[i] - S.g[1] / G * 7, st, or, GW, S.d0) ? 60 : 0; x[i] += (S.vx[m] - S.g[0] / G * rise) * dt; y[i] += (S.vy[m] - S.g[1] / G * rise) * dt; continue;
        }
        var dr = Math.exp(-dt * (k === 1 ? 5.5 : P.o.drag * (1 + 3 / Math.max(1, r[i])))), gr = k === 1 ? .25 : 1; u[i] = (u[i] + S.g[0] * gr * dt) * dr; v[i] = (v[i] + S.g[1] * gr * dt) * dr; x[i] += u[i] * dt; y[i] += v[i] * dt; if (k === 1) { r[i] += dt * 14; continue; }
        if (x[i] < -20 || x[i] > W + 20 || y[i] > H + 20 || y[i] < -300) { del(i); continue; }
        var w = S.sd(x[i], y[i]); if (w < r[i]) { var nx = S.sd(x[i] + 2, y[i]) - S.sd(x[i] - 2, y[i]), ny = S.sd(x[i], y[i] + 2) - S.sd(x[i], y[i] - 2), L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L; x[i] += nx * (r[i] - w); y[i] += ny * (r[i] - w); var vn = u[i] * nx + v[i] * ny; if (vn < 0) { u[i] = (u[i] - 1.25 * vn * nx) * .55; v[i] = (v[i] - 1.25 * vn * ny) * .55; } if (Math.hypot(u[i], v[i]) < 70) life[i] -= dt * 4; }
        for (var bb = 0; bb < S.bodies.length; bb++) { var B = S.bodies[bb]; if (!B.ghost && bsd(B, x[i], y[i]) < 0) { life[i] = 0; } }
        if (full[i] - life[i] > .09 && wet(S, x[i], y[i], st, or, GW, S.d0 * .9) >= 2) { if (Math.random() < P.o.foam * .6) add(2, x[i], y[i], 0, 0, 1.2 + r[i] * .5, P.o.stay * (.3 + .6 * Math.random())); del(i); }
      }
    };
    P.draw = function (G, S, k) {
      if (!n) return;
      if (!prog || gl !== G.gl) {
        gl = G.gl; prog = G.prog('#version 300 es\nlayout(location=0) in vec2 a;layout(location=1) in vec2 d;layout(location=2) in vec3 b;uniform float uZ;out vec2 uv;out vec2 vd;flat out vec3 vb;void main(){uv=a;vd=d;vb=b;float s=1.+min(1.3,length(d)/520.);if(b.y>.5)s=1.;gl_Position=vec4(a.x/250.-1.,1.-a.y/425.,0.,1.);gl_PointSize=max(2.,b.x*2.*s*uZ+2.);}',
          `in vec2 vd;flat in vec3 vb;uniform vec3 uC;out vec4 o;
void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q);vec3 c;float a;
  if(vb.y>1.5){a=smoothstep(1.,.7,r)*(.30+.45*smoothstep(.3,.9,r))*min(1.,vb.z*2.);c=vec3(.93,.97,1.);}
  else if(vb.y>.5){a=.17*exp(-r*r*3.5)*vb.z;c=vec3(.95,.98,1.);}
  else{float sp=length(vd),s=1.+min(1.3,sp/520.);vec2 d=sp>1.?vd/sp:vec2(0.,1.);vec2 l=vec2(dot(q,d),dot(q,vec2(-d.y,d.x)))*vec2(1.,s);r=length(l);a=smoothstep(1.,.80,r);
    // 小水滴像透鏡：上緣暗、下面亮，左上角一點高光
    float e=q.y*.5+.5;c=mix(uC*.55,mix(uC,vec3(1.),.55),smoothstep(.15,.95,e));c+=.9*smoothstep(.42,.12,length(q*vec2(1.,1.)-vec2(-.30,-.34)));a*=.55+.4*smoothstep(.35,1.,r)+.4*smoothstep(.42,.12,length(q-vec2(-.30,-.34)));a=min(a,.96);}
  c=pow(clamp(c,0.,1.),vec3(1./2.2));o=vec4(c*a,a);}`);
        buf = gl.createBuffer(); vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
        [[0, 2, 0], [1, 2, 8], [2, 3, 16]].forEach(function (q) { gl.enableVertexAttribArray(q[0]); gl.vertexAttribPointer(q[0], q[1], gl.FLOAT, false, 28, q[2]); }); gl.bindVertexArray(null);
      }
      for (var i = 0; i < n; i++) { var j = i * 7; data[j] = x[i]; data[j + 1] = y[i]; data[j + 2] = u[i]; data[j + 3] = v[i]; data[j + 4] = r[i]; data[j + 5] = kind[i]; data[j + 6] = life[i] / full[i]; }
      gl.useProgram(prog.p); gl.bindFramebuffer(gl.FRAMEBUFFER, null); G.set(prog, { uZ: k, uC: col }); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, n * 7); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.drawArrays(gl.POINTS, 0, n); gl.disable(gl.BLEND); gl.bindVertexArray(null);
    };
  };
})(window);
