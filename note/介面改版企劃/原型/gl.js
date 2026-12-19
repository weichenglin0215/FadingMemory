/* gl.js — 三個原型共用的 WebGL2 小工具（不依賴任何套件）
   用法：var G = GLX(canvas); var p = G.prog(頂點碼或null, 片段碼); var t = G.tex(寬, 高, '16F'); G.draw(p, 目標, {參數}) */
(function (g) {
  'use strict';
  var VS = '#version 300 es\nin vec2 a;out vec2 uv;void main(){uv=a*.5+.5;gl_Position=vec4(a,0.,1.);}';   // 蓋滿整個畫面的大三角形
  g.GLX = function (canvas, opt) {
    var gl = canvas.getContext('webgl2', Object.assign({ antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }, opt || {}));
    if (!gl) throw new Error('這台裝置不支援 WebGL2');
    var full = !!gl.getExtension('EXT_color_buffer_float'), half = gl.getExtension('EXT_color_buffer_half_float');
    gl.getExtension('OES_texture_float_linear'); gl.getExtension('EXT_float_blend');
    if (!full && !half) throw new Error('這台裝置的顯示卡不能畫到浮點圖');
    var FM = { '8': [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE], '16F': [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT], '32F': full ? [gl.RGBA32F, gl.RGBA, gl.FLOAT] : [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT] };
    var tri = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, tri); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
    function sh(type, src) {
      var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { var log = gl.getShaderInfoLog(s), n = +(/0:(\d+)/.exec(log) || [])[1]; throw new Error(log + '\n>> ' + src.split('\n').slice(Math.max(0, n - 2), n + 1).join('\n>> ')); }
      return s;
    }
    var X = { gl: gl, full: full };
    X.prog = function (vs, fs) {
      var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs || VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float;precision highp sampler2D;in vec2 uv;\n' + fs));
      gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (var i = 0; i < n; i++) { var a = gl.getActiveUniform(p, i); u[a.name.replace('[0]', '')] = { l: gl.getUniformLocation(p, a.name), t: a.type, n: a.size }; }
      return { p: p, u: u };
    };
    // 一個「目標」可以同時有好幾張圖（count），用來一次寫出九種顏料
    X.tex = function (w, h, fmt, count, filter, wrap) {
      var f = FM[fmt || '16F'], T = [], fb = gl.createFramebuffer(), att = []; count = count || 1; gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      for (var i = 0; i < count; i++) {
        var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, f[0], w, h, 0, f[1], f[2], null);
        var q = filter === 'near' ? gl.NEAREST : gl.LINEAR, wr = wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE;
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, q); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, q); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wr); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wr);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0); T.push(t); att.push(gl.COLOR_ATTACHMENT0 + i);
      }
      gl.drawBuffers(att); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return { w: w, h: h, t: T, fb: fb };
    };
    X.pair = function (w, h, fmt, n, filter) { var o = { a: X.tex(w, h, fmt, n, filter), b: X.tex(w, h, fmt, n, filter), swap: function () { var t = o.a; o.a = o.b; o.b = t; } }; return o; };
    X.set = function (P, U) {
      var unit = 0;
      for (var k in U) {
        var u = P.u[k], v = U[k]; if (!u) continue;
        if (u.t === gl.SAMPLER_2D) {
          if (u.n > 1) { var ids = v.t.slice(0, u.n).map(function (t) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); return unit++; }); gl.uniform1iv(u.l, ids); }
          else { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, v.t ? v.t[0] : v); gl.uniform1i(u.l, unit++); }
        }
        else if (u.t === gl.INT || u.t === gl.BOOL) gl.uniform1i(u.l, v);
        else if (u.t === gl.FLOAT) u.n > 1 ? gl.uniform1fv(u.l, v) : gl.uniform1f(u.l, v);
        else if (u.t === gl.FLOAT_VEC2) gl.uniform2fv(u.l, v); else if (u.t === gl.FLOAT_VEC3) gl.uniform3fv(u.l, v); else if (u.t === gl.FLOAT_VEC4) gl.uniform4fv(u.l, v);
      }
    };
    // 畫滿目標（dst＝null 就是畫到螢幕）；box＝[x,y,w,h] 只算這一塊，省很多電
    X.draw = function (P, dst, U, box) {
      gl.useProgram(P.p); gl.bindFramebuffer(gl.FRAMEBUFFER, dst ? dst.fb : null); gl.viewport(0, 0, dst ? dst.w : canvas.width, dst ? dst.h : canvas.height);
      if (box) { gl.enable(gl.SCISSOR_TEST); gl.scissor(box[0], box[1], box[2], box[3]); }
      X.set(P, U || {}); gl.bindVertexArray(vao); gl.drawArrays(gl.TRIANGLES, 0, 3); if (box) gl.disable(gl.SCISSOR_TEST);
    };
    // 把 src 的一塊複製到 dst（每張圖都複製）
    X.copy = function (src, dst, box) {
      box = box || [0, 0, src.w, src.h]; var x0 = box[0], y0 = box[1], x1 = x0 + box[2], y1 = y0 + box[3];
      for (var i = 0; i < src.t.length; i++) {
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, src.fb); gl.readBuffer(gl.COLOR_ATTACHMENT0 + i); gl.bindTexture(gl.TEXTURE_2D, dst.t[i]);
        gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, x0, y0, x0, y0, x1 - x0, y1 - y0);
      }
      gl.readBuffer(gl.COLOR_ATTACHMENT0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    };
    X.read = function (src, i) { var o = new Float32Array(src.w * src.h * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, src.fb); gl.readBuffer(gl.COLOR_ATTACHMENT0 + (i || 0)); gl.readPixels(0, 0, src.w, src.h, gl.RGBA, gl.FLOAT, o); gl.readBuffer(gl.COLOR_ATTACHMENT0); return o; };
    return X;
  };
  // 著色器共用：雜訊
  g.GLX_NOISE = 'float h21(vec2 p){p=fract(p*vec2(234.34,435.345));p+=dot(p,p+34.23);return fract(p.x*p.y);}' +
    'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}' +
    'float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return s;}\n';
  // 把 500×850 的舞台等比例放進視窗
  g.fitStage = function (el) { function f() { var s = Math.min(innerWidth / 500, innerHeight / 850); el.style.transform = 'translate(' + (innerWidth - 500 * s) / 2 + 'px,' + (innerHeight - 850 * s) / 2 + 'px) scale(' + s + ')'; el._s = s; } addEventListener('resize', f); f(); };
  g.stagePos = function (el, e) { var r = el.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 500, (e.clientY - r.top) / r.height * 850]; };
})(window);
