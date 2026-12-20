/* dough.js — 擀水餃皮：手指拖曳＝推棍子。計算在 dough_sim.js，這裡管畫面、按鈕、滑桿。 */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); }, st = $('#st'), cv = $('#cv'), G = GLX(cv), gl = G.gl, S = new DoughSim(), N = S.N, REC = /[?&]rec\b/.test(location.search);
  /* ═══ 左上角漢堡選單的滑桿（v＝預設值） ═══ */
  var PN = PANEL(st), V, ITEMS = [
    { g: '棍子' },
    { k: 'r0', n: '細棍的粗細', min: 4, max: 16, v: 8 }, { k: 'r1', n: '中棍的粗細', min: 8, max: 26, v: 15 }, { k: 'r2', n: '粗棍的粗細', min: 14, max: 44, v: 25 }, { k: 'len', n: '棍子的長度', min: 40, max: 180, step: 5, v: 100 },
    { g: '麵皮的手感' },
    { k: 'visc', n: '麵皮的筋道（軟 → 硬，推不太動）', min: 0, max: 100, v: 45 }, { k: 'flat', n: '厚度流平的速度（慢 → 快）', min: 0, max: 100, v: 55 }, { k: 'soft', n: '帶動的範圍（只動一點 → 旁邊跟著動）', min: 0, max: 40, v: 12 }, { k: 'round', n: '邊緣自動圓滑', min: 0, max: 100, v: 25 }, { k: 'back', n: '放手後回縮', min: 0, max: 100, v: 0 }, { k: 'size', n: '一開始的大小（％，改了會重來）', min: 25, max: 100, step: 5, v: 45, late: true },
    { g: '麵皮的材質' },
    { k: 'bump', n: '凹凸高度（厚度感）', min: 0, max: 200, v: 130 }, { k: 'con', n: '亮面與暗面的差異', min: 0, max: 200, v: 80 }, { k: 'hi', n: '高光亮度', min: 0, max: 200, v: 60 }, { k: 'flour', n: '麵粉顆粒', min: 0, max: 100, v: 45 }, { k: 'thin', n: '薄的地方透光', min: 0, max: 100, v: 60 },
    { g: '題目' }, { k: 'live', n: '邊擀邊顯示相似度', check: true, v: true }, { k: 'line', n: '顯示題目外框（虛線）', check: true, v: true }
  ];
  function tune() { V = PN.v; S.o.grip = .72 - .0058 * V.visc; S.o.flat = V.flat / 100; S.o.soft = V.soft; S.o.round = V.round / 100; S.o.back = V.back / 100; dirty = true; $('#dash').style.display = V.line || over ? '' : 'none'; $('#fit').style.display = V.live ? '' : 'none'; }

  /* ═══ 畫面 ═══ */
  var tex = gl.createTexture(), buf = new Float32Array(N * N * 2), tgt = gl.createTexture(), tb = new Float32Array(N * N * 2);
  function upload(t, b) { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, N, N, 0, gl.RG, gl.FLOAT, b);[gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q, gl.LINEAR); });[gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q, gl.CLAMP_TO_EDGE); }); }
  var pV = G.prog(null, GLX_NOISE + `
uniform sampler2D T,Q;uniform vec4 uPin,uPn2;uniform float uBmp,uCon,uHi,uFl,uThin,uRes;uniform vec2 uSh;out vec4 o;
const vec3 L=vec3(-.50,-.62,.60);
vec4 w4(float t){return vec4(((-t+3.)*t-3.)*t+1.,((3.*t-6.)*t)*t+4.,((-3.*t+3.)*t+3.)*t+1.,t*t*t)/6.;}
vec2 bs(sampler2D s,vec2 p){p=(p-vec2(10.,200.))/2.;p=clamp(p,vec2(1.),vec2(238.));vec2 i=floor(p),f=p-i;vec4 x=w4(f.x),y=w4(f.y);vec2 gx=vec2(x.x+x.y,x.z+x.w),gy=vec2(y.x+y.y,y.z+y.w);vec4 h=vec4(x.y/gx.x-1.,x.w/gx.y+1.,y.y/gy.x-1.,y.w/gy.y+1.);
  vec2 a=texture(s,(i+vec2(h.x,h.z)+.5)/240.).rg,b=texture(s,(i+vec2(h.y,h.z)+.5)/240.).rg,c=texture(s,(i+vec2(h.x,h.w)+.5)/240.).rg,d=texture(s,(i+vec2(h.y,h.w)+.5)/240.).rg;return (a*gx.x+b*gx.y)*gy.x+(c*gx.x+d*gx.y)*gy.y;}
float hgt(vec2 p){vec2 d=bs(T,p);float w=5.+3.*clamp(d.y,.3,3.),e=clamp(-d.x/w,0.,1.);return sqrt(1.-(1.-e)*(1.-e))*(2.2+3.2*clamp(d.y,.2,5.));}   // 高度（像素）：邊緣是圓弧
vec3 wood(vec2 p){float pl=floor(p.y/142.);vec2 q=vec2(p.x+pl*171.,p.y);float n=fbm(vec2(q.x*.006,q.y*.06+pl*9.)),r=fbm(vec2(q.x*.018,q.y*.42));vec3 c=mix(vec3(.42,.25,.13),vec3(.62,.41,.22),n)*(.84+.30*r);float g=abs(fract(p.y/142.)-.0);g=min(g,1.-g)*142.;return c*(1.-.45*smoothstep(1.8,.4,g));}
float pinD(vec2 p){vec2 a=uPn2.xy,d=p-uPin.xy;float u=dot(d,a),v=dot(d,vec2(-a.y,a.x)),L2=uPin.w,r=uPin.z;float b=max(abs(u)-L2,abs(v)-r);float hr=r*.5+2.,c=max(abs(u)-L2-34.,abs(v)-hr);vec2 k=vec2(abs(u)-L2-30.,v);return min(min(b,c),length(k*vec2(.8,1.))-hr*1.25);}
void main(){
  vec2 p=vec2(uv.x,1.-uv.y)*vec2(500.,850.);vec3 l=normalize(L);vec3 c=wood(p);
  float fl=fbm(p*.02+3.)*.7+fbm(p*.11)*.5,sp=smoothstep(.62,.95,vn(p*1.3)*vn(p*.43+7.)+.35);c=mix(c,vec3(.93,.90,.82),clamp(smoothstep(.45,.95,fl)*.42*smoothstep(330.,120.,length(p-vec2(250.,440.)))+sp*.25*uFl,0.,.8));
  vec2 d=bs(T,p);float rs=0.;
  for(int i=1;i<=5;i++)rs+=smoothstep(5.,-7.,bs(T,p-vec2(2.6,3.6)*float(i)).x)*.2;c*=1.-.46*rs;
  float m=smoothstep(.9,-.9,d.x);
  if(d.x<2.){
    float h=hgt(p);vec2 g=vec2(hgt(p+vec2(1.5,0.))-hgt(p-vec2(1.5,0.)),hgt(p+vec2(0.,1.5))-hgt(p-vec2(0.,1.5)))/3.;
    vec2 mg=vec2(vn(p*.55+9.)-vn(p*.55+vec2(1.1,0.)+9.),vn(p*.55+9.)-vn(p*.55+vec2(0.,1.1)+9.))*.10*uFl;
    vec3 n=normalize(vec3(-(g*1.15*uBmp+mg),1.));
    float t=1.-exp(-1.9*max(d.y,0.)-.5);vec3 al=mix(vec3(.80,.66,.45),vec3(.93,.865,.73),mix(1.,t,uThin));al*=.975+.05*fbm(p*.05+2.);al=mix(al,vec3(.97,.95,.90),uFl*(.35*smoothstep(.50,.85,fbm(p*.06+20.))+.5*sp));
    float li=.50+.62*max(0.,dot(n,l))+.06*n.z;li=.97+(li-.95)*uCon;vec3 wr=mix(vec3(1.,.90,.74),vec3(1.),clamp(li,0.,1.));vec3 s=al*li*wr;
    vec3 hv=normalize(l+vec3(0.,0.,1.));s+=uHi*(.16*pow(max(0.,dot(n,hv)),22.)+.10*pow(max(0.,dot(n,hv)),90.));c=mix(c,s,m);
  }
  if(uRes>0.){vec2 q=p-uSh;float t=bs(Q,q).x;float a=smoothstep(1.,-1.,t),b=m;c=mix(c,vec3(.86,.22,.02),uRes*.72*a*(1.-b));c=mix(c,vec3(.05,.24,.72),uRes*.62*b*(1.-a));}
  // 擀麵棍：木頭圓柱，兩頭有握把；抬起來時影子比較遠
  if(uPn2.w>0.){
    float z=uPn2.z;vec2 so=vec2(7.,10.)+vec2(10.,16.)*z;c*=1.-.40*uPn2.w*(1.-.4*z)*smoothstep(7.+9.*z,-7.-9.*z,pinD(p-so));
    float e=pinD(p);if(e<1.5){vec2 a=uPn2.xy,f=p-uPin.xy,ny=vec2(-a.y,a.x);float u=dot(f,a),v=dot(f,ny),r=uPin.z,hr=r*.5+2.;bool body=abs(u)<uPin.w;float R=body?r:abs(u)>uPin.w+22.?hr*1.25:hr;float k=clamp(v/R,-1.,1.);vec3 n=normalize(vec3(ny*k+a*(body?smoothstep(uPin.w-5.,uPin.w,abs(u))*.5*sign(u):0.),sqrt(max(0.,1.-k*k))+.12));
      float gr=fbm(vec2(u*.03+3.,asin(k)*R*.22+uPin.x*.0+9.));vec3 al=mix(vec3(.56,.31,.13),vec3(.80,.53,.27),gr);al=mix(al,vec3(.93,.90,.82),.30*smoothstep(.5,.8,fbm(vec2(u*.06,v*.09)+4.))*float(body));if(!body)al*=.82;
      vec3 s=al*(.30+.95*max(0.,dot(n,l)))+.22*pow(max(0.,dot(n,normalize(l+vec3(0.,0.,1.)))),40.);c=mix(c,s,smoothstep(1.,-1.,e)*uPn2.w);}
  }
  vec2 w=(p-vec2(250.,425.))/vec2(500.,850.);c*=1.05-.45*dot(w,w);c=max(c,0.);c=mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));o=vec4(c+(h21(p)-.5)/255.,1.);}`);

  /* ═══ 棍子與操作 ═══ */
  var pin = { x: 250, y: 440, ax: 1, ay: 0, z: 1, a: 0, down: false, k: 1 }, undo = [], over = false, dirty = true, calm = 0, res = 0, resTo = 0, last = null, order = Object.keys(S.SHAPES), idx = 0, sh = [0, 0], moved = 0;
  var RAD = function () { return V['r' + pin.k]; }, LEN = function () { return V.len * [.45, .72, 1][pin.k]; };   // 細棍短一點，才好修小地方
  function press(x, y) { if (over) return; undo.push(S.snap()); if (undo.length > 15) undo.shift(); pin.down = true; pin.x = x; pin.y = y; moved = 0; last = [x, y]; dirty = true; }
  function drag(x, y) {
    if (!pin.down) return; var dx = x - pin.x, dy = y - pin.y, d = Math.hypot(dx, dy); if (d < 1.2) return;
    // 棍子永遠跟推的方向垂直；剛開始推時轉快一點
    var nx = -dy / d, ny = dx / d; if (nx * pin.ax + ny * pin.ay < 0) { nx = -nx; ny = -ny; } var t = moved < 12 ? .75 : Math.min(.5, d * .035); pin.ax += (nx - pin.ax) * t; pin.ay += (ny - pin.ay) * t; var l = Math.hypot(pin.ax, pin.ay) || 1; pin.ax /= l; pin.ay /= l;
    if (moved > 5) S.push(pin.x, pin.y, x, y, pin.ax, pin.ay, RAD(), LEN()); pin.x = x; pin.y = y; moved += d; calm = 60; dirty = true;
  }
  function release() { pin.down = false; calm = 90; dirty = true; }
  var $t = $('#tt'), sc = null, fc = 0;
  function show() { sc = S.score(); $('#fit').innerHTML = '<span>相似度<b>' + sc.fit.toFixed(1) + '%</b></span><span>大小<b>' + (Math.abs(sc.size) < .5 ? '剛好' : (sc.size > 0 ? '大 ' : '小 ') + Math.abs(sc.size).toFixed(0) + '%') + '</b></span><span>厚薄均勻<b>' + sc.even.toFixed(0) + '%</b></span>'; }
  function reset(id) {
    if (id) idx = order.indexOf(id); id = order[idx]; S.reset(id, V.size / 100); undo = []; over = false; resTo = res = 0; sh = [0, 0]; calm = 10; pin.a = 0; pin.down = false; $('#res').classList.remove('on');
    for (var i = 0; i < N * N; i++) tb[i * 2] = S.T[i]; upload(tgt, tb);
    var P = S.outline(S.T).map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L'); $('#ov').innerHTML = '<g id="dash" fill="none" stroke-linejoin="round"><path d="M' + P + 'Z" stroke="#0007" stroke-width="5" stroke-dasharray="13 9"/><path d="M' + P + 'Z" stroke="#fff" stroke-width="3" stroke-dasharray="13 9"/></g>';
    $t.innerHTML = '擀成「' + S.SHAPES[id][0] + '」<small>拖曳棍子，把麵皮推到虛線</small>'; tune(); show(); dirty = true;
  }
  function finish() { // 把題目外框移到麵皮中心再比，所以擀歪了位置沒關係
    if (over) return; over = true; release(); for (var i = 0; i < 20; i++) S.relax(false); show(); sh = sc.shift; resTo = 1; $('#dash').style.display = ''; $('#dash').setAttribute('transform', 'translate(' + sh[0].toFixed(1) + ' ' + sh[1].toFixed(1) + ')');
    $('#res big').textContent = '相似度 ' + sc.fit.toFixed(1) + '%'; $('#res p').innerHTML = '<em class="l">橘色＝還缺的</em>　<em class="m">藍色＝多出來的</em><br>大小' + (sc.size > 0 ? '大了 ' : '小了 ') + Math.abs(sc.size).toFixed(1) + '%，厚薄均勻 ' + sc.even.toFixed(0) + '%'; $('#res').classList.add('on');
  }
  function frame(dt) {
    fc++; var z = pin.down ? 0 : 1; if (Math.abs(z - pin.z) > .01) { pin.z += (z - pin.z) * .25; dirty = true; } var a = pin.down || pin.hover ? 1 : 0; if (Math.abs(a - pin.a) > .01) { pin.a += (a - pin.a) * (a ? .4 : .08); dirty = true; } else if (pin.a !== a) { pin.a = a; dirty = true; }
    if (Math.abs(resTo - res) > .01) { res += (resTo - res) * .12; dirty = true; }
    if (calm > 0) { calm--; S.relax(pin.down); dirty = true; if (fc % 8 === 0 || !calm) show(); }
    if (!dirty) return; dirty = false;   // 沒有變化就不重畫，省電
    for (var i = 0, n = N * N; i < n; i++) { buf[i * 2] = S.F[i]; buf[i * 2 + 1] = S.H[i]; } upload(tex, buf);
    G.draw(pV, null, { T: tex, Q: tgt, uPin: [pin.x, pin.y - 3 * pin.z, RAD(), LEN()], uPn2: [pin.ax, pin.ay, pin.z, pin.a], uBmp: V.bump / 100, uCon: V.con / 100, uHi: V.hi / 100, uFl: V.flour / 100, uThin: V.thin / 100, uRes: res, uSh: sh });
  }
  function pick(k) { pin.k = k; document.querySelectorAll('#pins button').forEach(function (b, i) { b.classList.toggle('on', i === k); }); dirty = true; }
  document.querySelectorAll('#pins button').forEach(function (b, i) { b.onclick = function () { pick(i); }; });
  $('#un').onclick = function () { if (undo.length && !over) { S.load(undo.pop()); calm = 2; } }; $('#rs').onclick = $('#ag').onclick = function () { reset(); }; $('#nx').onclick = $('#nx2').onclick = function () { idx = (idx + 1) % order.length; reset(); }; $('#ok').onclick = finish;
  st.addEventListener('pointerdown', function (e) { if (e.target !== cv) return; st.setPointerCapture(e.pointerId); var p = stagePos(st, e); press(p[0], p[1]); });
  st.addEventListener('pointermove', function (e) { if (!pin.down) return; (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach(function (q) { var p = stagePos(st, q); drag(p[0], p[1]); }); });
  ['pointerup', 'pointercancel'].forEach(function (n) { st.addEventListener(n, function () { if (pin.down) release(); }); });
  fitStage(st); $('#ov').innerHTML = '<g id="dash"></g>'; PN.show('擀水餃皮', ITEMS, function (k) { tune(); if (k === 'size' || k === '*') reset(); }); tune(); pick(1); reset(new URLSearchParams(location.search).get('s') || 'ellipse'); dispatchEvent(new Event('resize'));
  if (!REC) (function loop() { requestAnimationFrame(function () { frame(1 / 60); loop(); }); })();
  window.DOUGH = { PN: PN, S: S, frame: frame, press: press, drag: drag, release: release, finish: finish, reset: reset, pick: pick, pin: pin, score: function () { return S.score(); }, rad: RAD, len: LEN };
})();
