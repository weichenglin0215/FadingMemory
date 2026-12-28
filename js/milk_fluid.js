/* ═══════════════════════════════════════════════════════════════════
   milk_fluid.js — 奶茶調色的牛奶流體（網格流體，全部在顯示卡上算；需要 js/glx.js）
   由原型 note/介面改版企劃/原型/ink.js 的「重力：牛奶沉進紅茶」場景搬來（V1.68）。可調的參數在 js/reaction_milktea.js 的 FLUID。
   和原型不同的地方（玩家回饋：茶色淡的時候牛奶邊緣有一圈髒髒的深色、混完顏色混濁）：
     · 畫面只輸出「牛奶顏色＋透明度」疊在茶的上面——混出來的顏色一定介於茶色和牛奶色之間，不會比茶深、不會灰濁。
     · 牛奶雲會慢慢淡掉（參數 fade），最後整杯就是遊戲算出來的那個均勻混色。
   用法：var F = MilkFluid(canvas, 參數); F.reset(); 每個畫格 F.frame(dt, 是否正在倒, 暫時改掉的參數或 null); F.draw(牛奶色, 液面在畫布高度的比例)
   彩色顏料（記色調色，js/reaction_colorrecall.js）：reset 之後設 F.o.mode = 1（整格都是液體、沒有液面），自己往 F.src 放色點
   { x, y, r, c:[r,g,b] 0～1 }，F.frame 的第 4 個參數可以給「手指攪動」{ x, y, r, vx, vy }，畫面用 F.drawColor(模擬裡的上緣 y, 高度)
   （畫布對到模擬的 x 100～400）。染料的 rgb 是「顏色 × 濃度」、alpha 是濃度，牛奶只用 r，不受影響。
   ═══════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var VW = 250, VH = 425, ITER = 30;
  var SURF = 300, BOTTOM = 770;               /* 模擬裡的液面與杯底 */
  var HEAD = 'const vec2 S=vec2(500.,850.);uniform sampler2D M,V,P,D,Q,Q1;uniform float uDt;uniform int uMode;uniform float uSurf;\n';
  var ease = function (u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };

  g.MilkFluid = function (cv, PARAM) {
    var G = GLX(cv, { alpha: true }), F = {}, vel = G.pair(VW, VH, '16F', 1), prs = G.pair(VW, VH, '32F', 1, G.gl.getExtension('OES_texture_float_linear') ? '' : 'near'), div = G.tex(VW, VH, '16F', 1, 'near'), mask = G.tex(VW, VH, '16F', 1), dye = G.pair(VW, VH, '16F', 1), t1 = G.tex(VW, VH, '16F', 1), d1 = G.tex(VW, VH, '16F', 1);
    var SHAPE = `uniform vec4 uA[8],uB[8],uC[8];uniform int uN;
float loc(int t,vec2 q,vec2 p){if(t==0)return length(q)-p.x;if(t==1){vec2 d=abs(q)-p+6.;return length(max(d,0.))+min(max(d.x,d.y),0.)-6.;}float m=-1e9;for(int k=0;k<3;k++){float e=float(k)*2.0944-.5236;m=max(m,dot(q,vec2(cos(e),sin(e))));}return m-p.x*.5;}
vec2 rot(vec2 q,float a){float c=cos(a),s=sin(a);return vec2(q.x*c+q.y*s,-q.x*s+q.y*c);}
float bd(int i,vec2 p){return loc(int(uA[i].w),rot(p-uA[i].xy,uA[i].z),uB[i].xy);}
float wall(vec2 p){vec2 d=abs(p-vec2(250.,270.))-vec2(150.,500.)+46.;return 46.-length(max(d,0.))-min(max(d.x,d.y),0.);}
`;
    // 遮罩：哪裡是固體（負值）、固體往哪裡動、哪裡是空氣
    var pM = G.prog(null, HEAD + SHAPE + `out vec4 o;void main(){vec2 p=uv*S;float d=wall(p);vec2 v=vec2(0.);for(int i=0;i<uN;i++){float e=bd(i,p);if(e<d)d=e;if(e<2.){vec2 r=p-uA[i].xy;v=uC[i].xy+uC[i].z*vec2(-r.y,r.x);}}float air=uMode==2?step(p.y,uSurf):uMode==0?step(842.,p.y):0.;o=vec4(d,v,air);}`);
    var BACK = 'vec2 vel(vec2 p){return texture(V,p/S).xy;}vec2 back(vec2 p,float dt){vec2 v=vel(p);return p-dt*vel(p-.5*dt*v);}\n';
    var pA = G.prog(null, HEAD + BACK + 'out vec4 o;void main(){o=texture(Q,back(uv*S,uDt)/S);}');
    // 來回搬一次、把誤差扣回來：漩渦和花紋才不會糊掉
    var pB = G.prog(null, HEAD + BACK + `out vec4 o;void main(){vec2 p=uv*S,b=back(p,uDt),z=vec2(textureSize(Q,0));vec4 r=texture(Q1,uv)+.5*(texture(Q,uv)-texture(Q1,back(p,-uDt)/S));vec2 c=(floor(b/S*z-.5)+.5)/z,e=1./z;vec4 A=texture(Q,c),B=texture(Q,c+vec2(e.x,0.)),C=texture(Q,c+vec2(0.,e.y)),E=texture(Q,c+e);o=clamp(r,min(min(A,B),min(C,E)),max(max(A,B),max(C,E)));}`);
    var pF = G.prog(null, HEAD + `uniform float uBu,uVo,uDa,uIn;uniform vec4 uJ;uniform vec2 uJv;uniform vec3 uEd;uniform vec2 uAu;uniform float uT;out vec4 o;ivec2 I;vec2 at(ivec2 d){return texelFetch(V,clamp(I+d,ivec2(0),ivec2(249,424)),0).xy;}
float curl(ivec2 c){return (at(c+ivec2(1,0)).y-at(c-ivec2(1,0)).y-at(c+ivec2(0,1)).x+at(c-ivec2(0,1)).x)*.25;}
void main(){I=ivec2(gl_FragCoord.xy);vec2 p=uv*S,v=at(ivec2(0));vec4 m=texelFetch(M,I,0);
  if(m.r<0.){o=vec4(m.yz,0.,0.);return;}
  if(m.a>.5&&uMode==2){o=vec4(texture(V,vec2(p.x,uSurf+3.)/S).xy,0.,0.);return;}
  float c=curl(ivec2(0));vec2 g=vec2(abs(curl(ivec2(1,0)))-abs(curl(ivec2(-1,0))),abs(curl(ivec2(0,1)))-abs(curl(ivec2(0,-1))));g/=length(g)+1e-3;v+=uVo*uDt*c*vec2(g.y,-g.x)*smoothstep(0.,14.,m.r);
  // 漩渦推力：幾層正弦波疊出來的旋轉場。uEd＝(漩渦大小, 強度, 沒在流動時也推的力)；uAu＝自動攪動的大圈（順轉、逆轉輪流）
  if(uEd.y+uEd.z>0.){float k=3.1416/uEd.x,t=uT;vec2 q=p+vec2(23.*sin(t*.7),19.*cos(t*.9));vec2 f=vec2(sin(k*q.y+1.3*t+1.7*sin(k*.7*q.x+t)),sin(k*q.x-1.1*t+1.7*sin(k*.7*q.y-.8*t)))+.6*vec2(sin(k*2.1*q.y-1.4*t+2.),sin(k*1.9*q.x+1.7*t+4.));
    v+=uDt*f*(uEd.y*min(1.,length(v)/90.)+uEd.z)*smoothstep(0.,12.,m.r);}
  if(uAu.y>0.){vec2 r=p-(uMode==1?vec2(250.,430.):vec2(250.,(uSurf+790.)*.5));float R=uMode==1?200.:150.;float e=length(r)/R;v+=uDt*uAu.x*uAu.y*vec2(-r.y,r.x)/R*smoothstep(1.35,.3,e);}
  v.y+=uBu*uDt*texture(D,uv).r;v*=1.-uDa*uDt;
  if(uJ.w>0.)v=mix(v,uJv,uJ.w*smoothstep(uJ.z,uJ.z*.4,distance(p,uJ.xy)));
  if(uMode==0&&p.y<12.)v=vec2(0.,uIn);
  if(uMode==0){float k=smoothstep(700.,830.,p.y);v=mix(v,vec2(v.x*.9,max(v.y,uIn*.6)),k);}   // 出口附近：只准往外流，才不會倒灌
  o=vec4(clamp(v,-900.,900.),0.,0.);}`);
    var NB = 'ivec2 I;const ivec2 X=ivec2(1,0),Y=ivec2(0,1);vec4 mk(ivec2 d){return texelFetch(M,clamp(I+d,ivec2(0),ivec2(249,424)),0);}\n';
    var pD = G.prog(null, HEAD + NB + `uniform vec4 uJ;uniform float uSr,uMean;out vec4 o;vec2 ve(ivec2 d){vec4 m=mk(d);return m.r<0.?m.yz:texelFetch(V,clamp(I+d,ivec2(0),ivec2(249,424)),0).xy;}
void main(){I=ivec2(gl_FragCoord.xy);vec4 m=mk(ivec2(0));if(m.r<0.||m.a>.5){o=vec4(0.);return;}float d=.5*(ve(X).x-ve(-X).x+ve(Y).y-ve(-Y).y);if(uJ.w>0.)d-=2.*(uSr*smoothstep(uJ.z,uJ.z*.4,distance(uv*S,uJ.xy))-uMean);o=vec4(d,0.,0.,0.);}`);
    var pJ = G.prog(null, HEAD + NB + `float C;float pr(ivec2 d){vec4 m=mk(d);ivec2 j=I+d;if(m.a>.5)return 0.;if(m.r<0.||j.x<0||j.x>249||j.y<0||j.y>424)return C;return texelFetch(P,j,0).r;}out vec4 o;
void main(){I=ivec2(gl_FragCoord.xy);vec4 m=mk(ivec2(0));if(m.a>.5){o=vec4(0.);return;}C=texelFetch(P,I,0).r;if(m.r<0.){o=vec4(C*.9,0.,0.,0.);return;}o=vec4((pr(X)+pr(-X)+pr(Y)+pr(-Y)-texelFetch(Q,I,0).r)*.25,0.,0.,0.);}`);
    var pG = G.prog(null, HEAD + NB + `float C;float pr(ivec2 d){vec4 m=mk(d);ivec2 j=I+d;if(m.a>.5)return 0.;if(m.r<0.||j.x<0||j.x>249||j.y<0||j.y>424)return C;return texelFetch(P,j,0).r;}out vec4 o;
void main(){I=ivec2(gl_FragCoord.xy);vec4 m=mk(ivec2(0));vec2 v=texelFetch(V,I,0).xy;if(m.r<0.){o=vec4(m.yz,0.,0.);return;}C=texelFetch(P,I,0).r;if(m.a<.5)v-=.5*vec2(pr(X)-pr(-X),pr(Y)-pr(-Y));o=vec4(v,0.,0.);}`);
    // 擴散：跟 uSt 格外的四個鄰居互相拉近（固體、空氣不參與，所以總量不變）。用在速度＝變黏稠；用在顏色＝混得快
    var pN = G.prog(null, HEAD + `uniform float uSt,uK;uniform vec2 uW;out vec4 o;void main(){ivec2 i=ivec2(gl_FragCoord.xy),z=textureSize(Q,0);vec4 c=texelFetch(Q,i,0),m=texture(M,uv);o=c;if(uK<=0.)return;bool sd=m.r<0.;if(sd||m.a>.5)return;vec4 s=vec4(0.);
  for(int k=0;k<4;k++){ivec2 e=(k==0?ivec2(1,0):k==1?ivec2(-1,0):k==2?ivec2(0,1):ivec2(0,-1))*int(uSt),j=i+e;if(j.x<0||j.y<0||j.x>=z.x||j.y>=z.y)continue;vec4 n=texture(M,(vec2(j)+.5)/vec2(z));if(n.a>.5)continue;if(n.r<0.){if(uW.x>.5)s+=uW.y*(vec4(n.yz,0.,0.)-c);continue;}s+=texelFetch(Q,j,0)-c;}
  o=c+uK*s;}`);
    var pS = G.prog(null, HEAD + `uniform float uLn,uKeep;uniform vec4 uSp[4];uniform vec3 uSc[4];uniform float uIn;out vec4 o;void main(){vec2 p=uv*S;vec4 c=texture(Q,uv);if(uMode==2&&p.y<uSurf+2.)c=texture(Q,vec2(p.x,uSurf+3.)/S);for(int i=0;i<4;i++)if(uSp[i].w>0.)c=mix(c,vec4(uSc[i],1.),uSp[i].w*smoothstep(uSp[i].z,uSp[i].z*.75,distance(p,uSp[i].xy)));
  if(uMode==0&&p.y<12.){float k=floor((p.x-7.)/uLn),f=fract((p.x-7.)/uLn);float on=smoothstep(.0,.12,f)*smoothstep(1.,.88,f);int q=int(mod(k,6.));c.rgb=uIn<1.?vec3(0.):on*vec3(q==0,q==2,q==4);}c*=uKeep;o=c;}`);
    var pV = G.prog(null, `uniform sampler2D D;uniform vec3 uMilk;uniform float uTop,uSurf,uDen,uAlpha;out vec4 o;
void main(){float y=1.-uv.y;if(y<uTop){o=vec4(0.);return;}vec2 p=vec2(100.+uv.x*300.,uSurf+(y-uTop)/(1.-uTop)*(770.-uSurf));
  float d=max(texture(D,p/vec2(500.,850.)).r,0.);float a=(1.-exp(-d*uDen))*uAlpha;o=vec4(uMilk*a,a);}`);
    F.P = PARAM;
    var P = PARAM;                                  /* 這一個畫格實際用的參數（frame 可以暫時改掉其中幾項） */
    function smooth(pair, steps, k, wall, U) { steps.forEach(function (s) { U.Q = pair.a; U.uSt = s; U.uK = k; U.uW = wall; G.draw(pN, pair.b, U); pair.swap(); }); }
    function shapes() { var A = new Float32Array(32), B = new Float32Array(32), C = new Float32Array(32); F.bodies.forEach(function (b, i) { A.set([b.x, b.y, b.a || 0, b.t + .01], i * 4); B.set([b.p[0], b.p[1] || 0, 0, 0], i * 4); C.set([b.vx || 0, b.vy || 0, b.w || 0, b.kind || 0], i * 4); }); return { uA: A, uB: B, uC: C, uN: F.bodies.length }; }
    F.step = function (dt) {
      var o = F.o, j = F.jet, p = P; if (j) { j.r *= p.size; F.src.forEach(function (s) { s.r *= p.size; }); if (j.rate) { j.rate /= Math.max(1, p.size); F.left = p.autoS; } }
      if (!p.auto) F.left = 0; else if (F.left > 0) F.left -= dt; var au = p.auto && F.left > 0 ? Math.min(1, F.left) * p.autoF : 0; F.au = (F.au || 0) + (au - (F.au || 0)) * .06;
      var U = Object.assign(shapes(), { uDt: dt, uMode: o.mode, uSurf: o.surf, M: mask, uJ: j ? [j.x, j.y, j.r, 1] : [0, 0, 1, 0], uJv: j ? [j.vx || 0, j.vy || 0] : [0, 0], uBu: o.buoy, uVo: o.vort * p.conf * (1 - p.visc), uDa: o.damp + 2.2 * p.visc * p.visc, uT: F.T, uLn: 27 * p.size, uEd: [p.eddyS, p.eddy * 900 * (1 - .8 * p.visc), F.au * 420], uAu: [Math.sin(F.T * 1.1) > 0 ? 520 : -520, F.au], uIn: o.inflow, uSr: j ? j.rate || 0 : 0, uMean: j && o.mode === 1 ? (j.rate || 0) * .49 * j.r * j.r / (203 * 203) : 0 }), k; F.T += dt;
      G.draw(pM, mask, U);
      U.V = U.Q = vel.a; G.draw(pA, t1, U); U.Q1 = t1; G.draw(pB, vel.b, U); vel.swap();
      U.V = vel.a; U.D = dye.a; G.draw(pF, vel.b, U); vel.swap(); if (p.visc > 0) smooth(vel, [1, 2, 4, 2, 1].concat(p.visc > .5 ? [6, 3, 6, 3, 1] : []), .24 * Math.sqrt(p.visc), [1, 1], U); U.V = vel.a; G.draw(pD, div, U); U.Q = div;
      for (k = 0; k < ITER; k++) { U.P = prs.a; G.draw(pJ, prs.b, U); prs.swap(); }
      U.P = prs.a; G.draw(pG, vel.b, U); vel.swap(); U.V = vel.a;
      U.Q = dye.a; G.draw(pA, d1, U); U.Q1 = d1; G.draw(pB, dye.b, U); dye.swap(); if (p.mix > 0) smooth(dye, p.mix > .6 ? [1, 1, 2, 1] : [1, 1], Math.min(.24, .22 * p.mix * p.mix), [0, 0], U);
      var sp = new Float32Array(16), sc = new Float32Array(12); F.src.slice(0, 4).forEach(function (s, i) { sp.set([s.x, s.y, s.r, s.k == null ? 1 : s.k], i * 4); sc.set(s.c, i * 3); }); U.Q = dye.a; U.uSp = sp; U.uSc = sc; U.uKeep = Math.exp(-dt / p.fade); G.draw(pS, dye.b, U); dye.swap(); F.src.length = 0;
    };
    F.reset = function () {
      [vel.a, vel.b, prs.a, prs.b, dye.a, dye.b, t1, d1].forEach(function (t) { G.gl.bindFramebuffer(G.gl.FRAMEBUFFER, t.fb); G.gl.clear(G.gl.COLOR_BUFFER_BIT); });
      G.gl.bindFramebuffer(G.gl.FRAMEBUFFER, null);
      F.o = { mode: 2, buoy: PARAM.buoy, vort: PARAM.vort, damp: PARAM.damp, inflow: 0, surf: SURF }; F.bodies = []; F.jet = null; F.src = []; F.T = 0; F.left = 0; F.au = 0; F.t = 0;
    };
    /* 一個畫格：pouring＝正在倒牛奶（牛奶從液面上方左右稍微擺動著沖下去） */
    F.frame = function (dt, pouring, over, stir) {
      P = over ? Object.assign({}, PARAM, over) : PARAM;
      dt = Math.min(Math.min(dt, 1 / 30) * P.speed, 1 / 12); F.t += dt;     /* 一步最多走 1/12 秒，時間快慢調很大也不會爆掉 */
      var o = F.o;
      o.vort = P.vort; o.damp = P.damp;
      o.buoy = P.buoy * (1 - .75 * ease((F.t - 6) / 6));
      if (pouring) {
        var x = 250 + P.pourSway * Math.sin(F.t * 1.1 - 1);
        F.jet = { x: x, y: o.surf + 16, r: P.pourR, vx: 0, vy: P.pourSpeed, rate: P.pourRate };
        F.src.push({ x: x, y: o.surf + 15, r: P.pourR * .75, c: [1, 0, 0] });
      } else F.jet = stir || null;
      F.step(dt);
    };
    F.draw = function (milk, top) { G.draw(pV, null, { D: dye.a, uMilk: [milk[0] / 255, milk[1] / 255, milk[2] / 255], uTop: top, uSurf: SURF, uDen: PARAM.density, uAlpha: PARAM.alpha }); };
    var pC = null;                                  /* 彩色顏料的畫法（用到才編譯） */
    F.drawColor = function (y0, h) {
      if (!pC) pC = G.prog(null, `uniform sampler2D D;uniform float uY0,uH,uDen,uAlpha;out vec4 o;void main(){vec2 p=vec2(100.+uv.x*300.,uY0+(1.-uv.y)*uH);
  vec4 c=texture(D,p/vec2(500.,850.));float d=max(c.a,0.);float a=(1.-exp(-d*uDen))*uAlpha;o=vec4(clamp(c.rgb/max(d,1e-4),0.,1.)*a,a);}`);
      G.draw(pC, null, { D: dye.a, uY0: y0, uH: h, uDen: PARAM.density, uAlpha: PARAM.alpha });
    };
    F.reset();
    return F;
  };
})(window);
