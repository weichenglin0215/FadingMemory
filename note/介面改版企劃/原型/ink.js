/* ink.js — 網格流體（自己寫的，不用套件）：牛奶、墨水這種「兩種液體互相捲進去」的效果
   每一格畫面做的事：水流帶著自己走 → 加上重力、湯匙、倒入的力 → 解壓力（讓水不能被壓縮，漩渦就是這樣來的）→ 水流帶著顏色走 → 畫出來。
   速度用 250×425 的粗格子算，顏色用 500×850 的細格子存，全部在顯示卡上做。 */
(function () {
  'use strict';
  var VW = 250, VH = 425, W = 500, H = 850, ITER = 50;
  var HEAD = 'const vec2 S=vec2(500.,850.);uniform sampler2D M,V,P,D,Q,Q1;uniform float uDt;uniform int uMode;uniform float uSurf;\n';
  window.InkFluid = function (cv) {
    var G = GLX(cv), F = this, vel = G.pair(VW, VH, '16F', 1), prs = G.pair(VW, VH, '32F', 1, G.gl.getExtension('OES_texture_float_linear') ? '' : 'near'), div = G.tex(VW, VH, '16F', 1, 'near'), mask = G.tex(VW, VH, '16F', 1), dye = G.pair(W, H, '16F', 1), t1 = G.tex(VW, VH, '16F', 1), d1 = G.tex(W, H, '16F', 1);
    var SHAPE = `uniform vec4 uA[8],uB[8],uC[8];uniform int uN;
float loc(int t,vec2 q,vec2 p){if(t==0)return length(q)-p.x;if(t==1){vec2 d=abs(q)-p+6.;return length(max(d,0.))+min(max(d.x,d.y),0.)-6.;}float m=-1e9;for(int k=0;k<3;k++){float e=float(k)*2.0944-.5236;m=max(m,dot(q,vec2(cos(e),sin(e))));}return m-p.x*.5;}
vec2 rot(vec2 q,float a){float c=cos(a),s=sin(a);return vec2(q.x*c+q.y*s,-q.x*s+q.y*c);}
float bd(int i,vec2 p){return loc(int(uA[i].w),rot(p-uA[i].xy,uA[i].z),uB[i].xy);}
float wall(vec2 p){if(uMode==1)return 203.-distance(p,vec2(250.,430.));if(uMode==2){vec2 d=abs(p-vec2(250.,270.))-vec2(150.,500.)+46.;return 46.-length(max(d,0.))-min(max(d.x,d.y),0.);}return min(p.x-4.,496.-p.x);}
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
    var pS = G.prog(null, HEAD + `uniform float uLn;uniform vec4 uSp[4];uniform vec3 uSc[4];uniform float uIn;out vec4 o;void main(){vec2 p=uv*S;vec4 c=texture(Q,uv);if(uMode==2&&p.y<uSurf+2.)c=texture(Q,vec2(p.x,uSurf+3.)/S);for(int i=0;i<4;i++)if(uSp[i].w>0.)c.rgb=mix(c.rgb,uSc[i],uSp[i].w*smoothstep(uSp[i].z,uSp[i].z*.75,distance(p,uSp[i].xy)));
  if(uMode==0&&p.y<12.){float k=floor((p.x-7.)/uLn),f=fract((p.x-7.)/uLn);float on=smoothstep(.0,.12,f)*smoothstep(1.,.88,f);int q=int(mod(k,6.));c.rgb=uIn<1.?vec3(0.):on*vec3(q==0,q==2,q==4);}o=c;}`);
    /* ── 畫面 ── */
    var pV = G.prog(null, HEAD + GLX_NOISE + SHAPE + `uniform float uT;uniform vec4 uJ;uniform vec3 uK0,uK1,uK2;out vec4 o;const vec3 L=vec3(-.50,-.66,.56);
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
vec3 tea(vec4 c){float m=clamp(c.r,0.,1.);vec3 K=vec3(.16,.62,2.5)*(1.-m)+vec3(.0006,.0022,.011),s=vec3(.05+.95*m);vec3 a=1.+K/s;vec3 r=a-sqrt(a*a-1.);return mix(r,r*vec3(.98,.30,.42),clamp(c.g,0.,1.));}
vec3 wood(vec2 p){float n=fbm(vec2(p.x*.006,p.y*.05)+3.),r=fbm(vec2(p.x*.02,p.y*.35));return mix(vec3(.30,.16,.08),vec3(.46,.27,.14),n)*(.82+.32*r);}
float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
vec3 steel(vec2 n,float b){vec3 N=normalize(vec3(n*(1.-b),.25+b));float q=N.x*.6+N.y*.8;return mix(vec3(.20,.22,.25),vec3(.92,.94,.97),smoothstep(-.7,.5,-q))+.5*pow(max(0.,dot(N,normalize(vec3(-.5,-.6,1.4)))),30.);}
vec2 pg(vec2 p){float e=3.;return vec2(texture(P,(p+vec2(e,0.))/S).r-texture(P,(p-vec2(e,0.))/S).r,texture(P,(p+vec2(0.,e))/S).r-texture(P,(p-vec2(0.,e))/S).r);}
void main(){vec2 p=vec2(uv.x,1.-uv.y)*S;vec3 c;
  if(uMode==1){ // 俯視：桌面、碟子、瓷杯、奶茶
    vec2 q=p-vec2(250.,430.);float r=length(q);c=wood(p);c*=1.-.55*smoothstep(262.,214.,length(q-vec2(16.,22.)));
    float rim=smoothstep(228.,226.5,r);vec3 por=vec3(.86,.83,.77);float b=(r-203.)/24.;vec2 dir=q/max(r,1.);float t=clamp(b,0.,1.)*2.-1.;vec3 N=normalize(vec3(dir*t*1.1,.75));vec3 rc=por*(.45+.62*max(0.,dot(N,normalize(L))))+.35*pow(max(0.,dot(N,normalize(L+vec3(0.,0.,1.)))),40.);c=mix(c,rc,rim);
    float in_=smoothstep(206.,204.,r);if(r<208.){vec2 g=pg(p);vec4 d=texture(D,p/S);vec2 e=vec2(1.5,0.);float gx=texture(D,(p+e.xy)/S).r-texture(D,(p-e.xy)/S).r,gy=texture(D,(p+e.yx)/S).r-texture(D,(p-e.yx)/S).r;
      vec3 n=normalize(vec3(-g*.012-vec2(gx,gy)*.35+dir*.5*smoothstep(192.,204.,r),1.));vec3 l=tea(d)*(.62+.50*max(0.,dot(n,normalize(L))));
      float sh=smoothstep(-8.,60.,203.-length(q+vec2(26.,34.)));l*=mix(.62,1.,sh);
      vec2 w=q-g*2.2-vec2(-92.,-104.);w=vec2(w.x*.92+w.y*.38,-w.x*.38+w.y*.92);vec2 f=abs(w)-vec2(44.,34.);float win=smoothstep(3.,-3.,max(f.x,f.y))*smoothstep(1.5,4.,abs(w.x))*smoothstep(1.5,4.,abs(w.y));l+=win*.17;c=mix(c,l,in_);}
    if(uN>0&&uB[0].x>3.){vec2 a=uA[0].xy;float R=uB[0].x/22.;vec2 h=normalize(vec2(.62,-.78));vec2 z=p-a;vec2 u=vec2(dot(z,h),dot(z,vec2(-h.y,h.x)));float bw=(length(u*vec2(.72,1.))-22.)*1.;float hd=seg(p,a+h*26.,a+h*900.)-(5.+3.*smoothstep(80.,400.,u.x));
      float ss=min(bw,hd);vec2 so=vec2(14.,18.);vec2 z2=z-so;vec2 u2=vec2(dot(z2,h),dot(z2,vec2(-h.y,h.x)));float s2=min(length(u2*vec2(.72,1.))-22.,seg(p-so,a+h*26.,a+h*900.)-6.);c*=1.-.35*R*smoothstep(8.,-6.,s2);
      vec2 nb=u/30.;vec3 bowl=steel(vec2(nb.x*h.x-nb.y*h.y,nb.x*h.y+nb.y*h.x)*-1.,.55);bowl=mix(bowl,tea(texture(D,p/S)),.45*smoothstep(0.,-10.,bw));vec2 hn=vec2(-h.y,h.x)*u.y/8.;vec3 han=steel(hn,.2);vec3 sc=bw<hd&&bw<1.?bowl:han;c=mix(c,sc,smoothstep(.8,-.8,ss)*step(.3,R)*min(1.,(R-.3)*3.));}
    if(uJ.w>0.){vec2 z=p-uJ.xy;float r2=length(z);c*=1.-.25*smoothstep(26.,8.,length(z-vec2(10.,14.)));c=mix(c,vec3(.93,.90,.84)*(.80+.25*clamp(-dot(z,vec2(.5,.66))/12.,-1.,1.)),smoothstep(11.5,9.5,r2));}
  }else if(uMode==2){ // 側視：玻璃杯、紅茶、牛奶像雲一樣沉下去
    float ty=step(788.,p.y);c=mix(mix(vec3(.50,.53,.50),vec3(.74,.73,.67),uv.y)*(.94+.1*fbm(p*.01)),wood(vec2(p.x,p.y*1.6))*1.15,smoothstep(786.,790.,p.y));float dw=wall(p);
    c*=1.-.45*smoothstep(50.,-20.,length(max(abs(p-vec2(270.,792.))-vec2(140.,2.),0.)*vec2(1.,2.4)));
    float gl=smoothstep(-15.,-13.5,dw)*smoothstep(118.,121.,p.y);float lq=smoothstep(0.,1.5,dw)*smoothstep(uSurf-1.,uSurf+1.,p.y);
    if(lq>0.){vec2 x=vec2((p.x-250.)/150.,0.);vec2 g=pg(p)*.0;vec4 d=texture(D,p/S);float thick=sqrt(max(0.,1.-x.x*x.x*.82));vec2 e=vec2(1.5,0.);float gx=texture(D,(p+e.xy)/S).r-texture(D,(p-e.xy)/S).r,gy=texture(D,(p+e.yx)/S).r-texture(D,(p-e.yx)/S).r;float bl=0.;for(int i=1;i<=5;i++)bl+=texture(D,(p+vec2(-5.,-7.)*float(i))/S).r*.2;
      vec3 back=c*exp(-vec3(.35,1.5,4.2)*(.55+.75*thick));vec3 milk=tea(vec4(max(d.r,.05)*.9+.08,d.gba));float op=1.-exp(-d.r*13.);float li=.86+.9*clamp(-(gx*L.x+gy*L.y)*-1.,-.3,.3)-.22*bl;vec3 l=mix(back+vec3(.06,.018,.002),milk*li,op);l*=.72+.34*thick;c=mix(c,l,lq);}
    float ms=smoothstep(5.,0.,abs(p.y-uSurf))*step(0.,dw);c=mix(c,c*1.35+.05,ms*.7);
    if(gl>0.&&dw<0.){float b=-dw/14.;c=c*vec3(.80,.86,.86)+.22*smoothstep(.35,.0,abs(b-.28))+.10*smoothstep(.2,0.,abs(b-.85));}
    {float rm=length(vec2((p.x-250.)/164.,(p.y-120.)/9.));c=mix(c,c*.8+.28,smoothstep(.17,0.,abs(rm-1.))*.8);}
    if(dw>0.&&p.y>120.){c+=.16*smoothstep(7.,0.,abs(p.x-126.-3.*sin(p.y*.01)))*smoothstep(90.,160.,p.y)*smoothstep(740.,640.,p.y);c+=.05*smoothstep(16.,0.,abs(p.x-366.))*smoothstep(90.,160.,p.y)*smoothstep(740.,600.,p.y);}
    if(uJ.w>0.&&p.y<uSurf+3.){float w=9.+1.2*sin(p.y*.05-uT*22.),z=(p.x-uJ.x)/w;c=mix(c,vec3(.95,.92,.86)*(.72+.34*sqrt(max(0.,1.-z*z))-.12*z),smoothstep(1.06,.94,abs(z)));}
    if(uN>0&&uB[0].x>3.){vec2 a=uA[0].xy;float R=smoothstep(3.,12.,uB[0].x);vec2 tp=vec2(a.x*.6+150.,-40.);float bw=length((p-a)*vec2(1.5,.82))-17.,hd=seg(p,a-vec2(0.,14.),tp)-4.5;float ss=min(bw,hd);vec3 sc=steel(bw<hd?(p-a)/vec2(12.,21.):vec2((p.x-mix(a.x,tp.x,clamp((a.y-p.y)/(a.y-tp.y),0.,1.)))/5.,0.),.3);float un=smoothstep(uSurf-1.,uSurf+1.,p.y);vec4 d=texture(D,p/S);sc=mix(sc,c,un*(.55+.4*(1.-exp(-d.r*6.))));c=mix(c,sc,smoothstep(.8,-.8,ss)*R);}
  }else{ // 俯視的淺水槽：三色染料流過形狀
    vec2 g=pg(p);vec3 d=texture(D,p/S).rgb;vec3 n=normalize(vec3(-g*.010,1.));vec3 bg=vec3(.86,.85,.81)*(.95+.08*fbm(p*.02));c=bg*exp(-(d.r*uK0+d.g*uK1+d.b*uK2)*1.35);c*=.55+.80*max(0.,dot(n,normalize(L)));c+=.5*pow(max(0.,dot(n,normalize(vec3(-.30,-.40,1.)))),90.)*.25;
    for(int i=0;i<uN;i++)c*=1.-.34*smoothstep(14.,-8.,bd(i,p-vec2(9.,12.)));
    for(int i=0;i<uN;i++){float e=bd(i,p);if(e<1.){vec2 h=vec2(bd(i,p+vec2(1.,0.))-bd(i,p-vec2(1.,0.)),bd(i,p+vec2(0.,1.))-bd(i,p-vec2(0.,1.)))*.5;float b=clamp(-e/11.,0.,1.);vec3 N=normalize(vec3(h*(1.-b)*1.2,.35+b));vec3 al=uC[i].w>1.5?vec3(.80,.33,.16):uC[i].w>.5?vec3(.35,.36,.40):vec3(.42,.42,.46);vec3 s=al*(.42+.85*max(0.,dot(N,normalize(L))))+.35*pow(max(0.,dot(N,normalize(L+vec3(0.,0.,1.)))),40.);c=mix(c,s,smoothstep(.7,-.7,e));}}
    float w=wall(p);c=mix(c,vec3(.42,.42,.46)*(.7+.3*smoothstep(0.,-4.,w)),smoothstep(.7,-.7,w));
  }
  vec2 v=(p-S*.5)/S;c*=1.05-.42*dot(v,v);c=max(c,0.);c=mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));o=vec4(c+(h21(p)-.5)/255.,1.);}`);

    // 滑桿會改的參數：visc 黏稠度、mix 混色速度、eddyS 漩渦大小、eddy 漩渦強度、conf 保留細漩渦的程度、size 倒入的粗細、auto 自動攪動
    F.P = { visc: 0, mix: 0, eddyS: 40, eddy: 0, conf: 1, size: 1, auto: 0, autoF: 1, autoS: 6 }; F.left = 0;
    function smooth(pair, steps, k, wall, U) { steps.forEach(function (s) { U.Q = pair.a; U.uSt = s; U.uK = k; U.uW = wall; G.draw(pN, pair.b, U); pair.swap(); }); }
    F.G = G; F.reset = function (o) { [vel.a, vel.b, prs.a, prs.b, dye.a, dye.b].forEach(function (t) { G.gl.bindFramebuffer(G.gl.FRAMEBUFFER, t.fb); G.gl.clear(G.gl.COLOR_BUFFER_BIT); }); F.o = Object.assign({ mode: 1, buoy: 0, vort: 8, damp: .25, inflow: 0, surf: 0 }, o); F.bodies = []; F.jet = null; F.src = []; F.T = 0; F.left = 0; };
    function shapes() { var A = new Float32Array(32), B = new Float32Array(32), C = new Float32Array(32); F.bodies.forEach(function (b, i) { A.set([b.x, b.y, b.a || 0, b.t + .01], i * 4); B.set([b.p[0], b.p[1] || 0, 0, 0], i * 4); C.set([b.vx || 0, b.vy || 0, b.w || 0, b.kind || 0], i * 4); }); return { uA: A, uB: B, uC: C, uN: F.bodies.length }; }
    F.step = function (dt) {
      var o = F.o, j = F.jet, p = F.P; if (j) { j.r *= p.size; F.src.forEach(function (s) { s.r *= p.size; }); if (j.rate) { j.rate /= Math.max(1, p.size); F.left = p.autoS; } }
      if (!p.auto) F.left = 0; else if (F.left > 0) F.left -= dt; var au = p.auto && F.left > 0 ? Math.min(1, F.left) * p.autoF : 0; F.au = (F.au || 0) + (au - (F.au || 0)) * .06;
      var U = Object.assign(shapes(), { uDt: dt, uMode: o.mode, uSurf: o.surf, M: mask, uJ: j ? [j.x, j.y, j.r, 1] : [0, 0, 1, 0], uJv: j ? [j.vx || 0, j.vy || 0] : [0, 0], uBu: o.buoy, uVo: o.vort * p.conf * (1 - p.visc), uDa: o.damp + 2.2 * p.visc * p.visc, uT: F.T, uLn: 27 * p.size, uEd: [p.eddyS, p.eddy * 900 * (1 - .8 * p.visc), F.au * 420], uAu: [Math.sin(F.T * 1.1) > 0 ? 520 : -520, F.au], uIn: o.inflow, uSr: j ? j.rate || 0 : 0, uMean: j && o.mode === 1 ? (j.rate || 0) * .49 * j.r * j.r / (203 * 203) : 0 }), k; F.T += dt;
      G.draw(pM, mask, U);
      U.V = U.Q = vel.a; G.draw(pA, t1, U); U.Q1 = t1; G.draw(pB, vel.b, U); vel.swap();
      U.V = vel.a; U.D = dye.a; G.draw(pF, vel.b, U); vel.swap(); if (p.visc > 0) smooth(vel, [1, 2, 4, 2, 1].concat(p.visc > .5 ? [6, 3, 6, 3, 1] : []), .24 * Math.sqrt(p.visc), [1, 1], U); U.V = vel.a; G.draw(pD, div, U); U.Q = div;
      for (k = 0; k < ITER; k++) { U.P = prs.a; G.draw(pJ, prs.b, U); prs.swap(); }
      U.P = prs.a; G.draw(pG, vel.b, U); vel.swap(); U.V = vel.a;
      U.Q = dye.a; G.draw(pA, d1, U); U.Q1 = d1; G.draw(pB, dye.b, U); dye.swap(); if (p.mix > 0) smooth(dye, p.mix > .6 ? [1, 2, 3, 2] : [1, 2], .22 * p.mix * p.mix, [0, 0], U);
      var sp = new Float32Array(16), sc = new Float32Array(12); F.src.slice(0, 4).forEach(function (s, i) { sp.set([s.x, s.y, s.r, s.k == null ? 1 : s.k], i * 4); sc.set(s.c, i * 3); }); U.Q = dye.a; U.uSp = sp; U.uSc = sc; G.draw(pS, dye.b, U); dye.swap(); F.src.length = 0;
      // 倒進去的量會讓水位上升
      if (o.mode === 2 && j && j.rate) o.surf -= j.rate * .49 * 3.1416 * j.r * j.r / 300 * dt;
    };
    F.draw = function () { var j = F.jet; G.draw(pV, null, Object.assign(shapes(), { uMode: F.o.mode, uSurf: F.o.surf, M: mask, D: dye.a, P: prs.a, V: vel.a, uT: F.T, uJ: j ? [j.x, j.y, j.r, 1] : [0, 0, 1, 0], uK0: [2.6, .75, .05], uK1: [.02, 1.5, 1.7], uK2: [.02, .22, 2.6] })); };
    F.total = function () { var a = G.read(dye.a), s = 0; for (var i = 0; i < a.length; i += 4) s += a[i]; return s; };
    F.maxDiv = function () { var a = G.read(vel.a), m = 0; for (var i = 0; i < a.length; i += 4) m = Math.max(m, Math.abs(a[i]) + Math.abs(a[i + 1])); return m; };
  };

  /* ═══ 場景 ═══ */
  var ease = function (u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  function follow(b, x, y, dt, max) { var dx = (x - b.x) * .3, dy = (y - b.y) * .3, L = Math.hypot(dx, dy), m = (max || 700) * dt; if (L > m) { dx *= m / L; dy *= m / L; } b.vx = dx / dt; b.vy = dy / dt; b.x += dx; b.y += dy; }
  // 自動攪動開著時：手指改成「倒牛奶」，湯匙收起來
  var milkAt = function (F, x, y, r, vy, rate) { F.jet = { x: x, y: y, r: r, vx: 0, vy: vy, rate: rate }; F.src.push({ x: x, y: y - 1, r: r * .75, c: [1, 0, 0] }); };
  window.INKS = {
    stir: {
      n: '攪動：牛奶加進紅茶', d: '湯匙畫圈，牛奶被捲成花紋',
      make: function (F) {
        F.reset({ mode: 1, damp: .22, vort: 5 }); var sp = { t: 0, x: 250, y: 330, p: [0] }; F.bodies = [sp];
        return function (t, dt, f) {
          if (F.P.auto) { sp.p[0] *= .8; sp.vx = sp.vy = 0; var A = t % 24, q2; F.jet = null; if (f.on) { q2 = Math.max(1, Math.hypot(f.x - 250, f.y - 430) / 175); milkAt(F, 250 + (f.x - 250) / q2, 430 + (f.y - 430) / q2, 20, 0, 8.5); } else if (A > .8 && A < 3.2 && !f.used) milkAt(F, 190 + 40 * A, 350 + 55 * Math.sin(A * 1.5), 20, 0, 8.5); return; }
          var T = t % 24, pour = T > .8 && T < 3.6 || T > 14.6 && T < 16.6, ph, R;
          if (pour && !f.on) { var x = T < 5 ? 190 + 40 * T : 250 + 90 * Math.cos(T * 1.5), y = T < 5 ? 350 + 55 * Math.sin(T * 1.5) : 430 + 90 * Math.sin(T * 1.5); F.jet = { x: x, y: y, r: 20, vx: 0, vy: 0, rate: 8.5 }; F.src.push({ x: x, y: y, r: 15, c: [1, 0, 0] }); } else F.jet = null;
          if (f.on) { sp.p[0] = Math.min(20, sp.p[0] + 2); if (sp.p[0] < 4) { sp.x = f.x; sp.y = f.y; } follow(sp, f.x, f.y, dt); var q = Math.hypot(sp.x - 250, sp.y - 430); if (q > 178) { sp.x = 250 + (sp.x - 250) * 178 / q; sp.y = 430 + (sp.y - 430) * 178 / q; } return; }
          var on = T > 4.6 && T < 13.4; sp.p[0] += ((on ? 20 : 0) - sp.p[0]) * .15; ph = -1.5 + (T - 5.4) * 2.6 * ease((T - 5) / 1.5); R = T < 5.4 ? 40 : 40 + 85 * ease((T - 5.4) / 3.5); if (on) follow(sp, 250 + R * Math.cos(ph), 430 + R * Math.sin(ph), dt); else sp.vx = sp.vy = 0;
        };
      }
    },
    milk: {
      n: '重力：牛奶沉進紅茶', d: '牛奶比較重，像雲一樣往下翻滾',
      make: function (F) {
        F.reset({ mode: 2, buoy: 300, damp: .18, vort: 9, surf: 300 }); var sp = { t: 0, x: 250, y: 300, p: [0] }; F.bodies = [sp];
        return function (t, dt, f) {
          var T = t % 22; if (T < .02 && t > 1 && !f.used) F.reset(F.o), F.o.surf = 300, F.bodies = [sp];
          var o = F.o, pour = T > .8 && T < 3.4;
          if (F.P.auto) { sp.p[0] *= .8; sp.vx = sp.vy = 0; F.jet = null; var X1 = f.on ? Math.max(130, Math.min(370, f.x)) : 225 + 55 * Math.sin(T * 1.1 - 1); if (f.on ? o.surf > 150 : pour && !f.used) milkAt(F, X1, o.surf + 16, 15, 330, 20); o.buoy = 300 * (1 - .75 * ease((T - 6) / 6)); return; }
          if (pour) { var x = 225 + 55 * Math.sin(T * 1.1 - 1); F.jet = { x: x, y: o.surf + 16, r: 15, vx: 0, vy: 330, rate: 20 }; F.src.push({ x: x, y: o.surf + 15, r: 11, c: [1, 0, 0] }); } else F.jet = null;
          o.buoy = 300 * (1 - .75 * ease((T - 6) / 6));
          var on = f.on || T > 10 && T < 16; sp.p[0] += ((on ? 17 : 0) - sp.p[0]) * .15;
          if (on) { var X = f.on ? f.x : 250 + 92 * Math.sin((T - 10) * 3.1), Y = f.on ? f.y : 560 + 70 * Math.cos((T - 10) * 1.7); if (sp.p[0] < 4) { sp.x = X; sp.y = Math.max(o.surf + 30, Y); } follow(sp, Math.max(130, Math.min(370, X)), Math.max(o.surf + 26, Math.min(735, Y)), dt, 620); } else sp.vx = sp.vy = 0;
        };
      }
    },
    vortex: {
      n: '流過圓、方、三角形的渦流', d: '形狀後面捲出一個接一個的漩渦',
      make: function (F) {
        F.reset({ mode: 0, damp: 0, vort: 5, inflow: 210 }); var ball = { t: 0, x: 250, y: 660, p: [26], kind: 2 };
        F.bodies = [{ t: 0, x: 250, y: 205, p: [42] }, { t: 1, x: 128, y: 430, p: [34, 34], a: .3 }, { t: 2, x: 372, y: 430, p: [48], a: 0 }, ball];
        return function (t, dt, f) { var T = t % 24; F.bodies[1].w = .5; F.bodies[1].a += .5 * dt; if (f.on) follow(ball, f.x, f.y, dt, 600); else if (T > 12) follow(ball, 250 + 165 * Math.sin((T - 12) * 1.15), 655 + 50 * Math.sin((T - 12) * 2.3), dt, 420); else follow(ball, 250, 660, dt, 200); };
      }
    }
  };
})();
