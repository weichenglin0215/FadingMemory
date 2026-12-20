/* paint_gl.js — 油畫調色盤的顯示卡程式（著色器）。paint.js 會來拿 window.PAINT_GL
   顏料場 P[3]：三張圖共 9 個頻道＝9 種顏料在這一點各有多少；加起來就是厚度。
   座標：第幾列就是舞台的 y（往下），所以不用翻來翻去。 */
window.PAINT_GL = (function () {
  'use strict';
  var N = GLX_NOISE;
  var OUT3 = `uniform sampler2D P[3];
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;layout(location=2) out vec4 o2;
`;
  /* 畫刀四周的位移場：由「流函數」算出來，天生不可壓縮，所以推過去的顏料會從旁邊鼓出來 */
  var FLOW = `uniform vec2 uP,uD,uX;uniform float uL,uSg;
vec2 vel(vec2 x){
  vec2 u=vec2(0.);
  for(int i=-2;i<=2;i++){
    vec2 r=x-uP-uX*uL*float(i)*.5;
    float g=exp(-dot(r,r)/(2.*uSg*uSg)),c=(uD.x*r.y-uD.y*r.x)/(uSg*uSg);
    u+=g*vec2(uD.x-c*r.y,uD.y+c*r.x);
  }
  return u*.36;
}
`;
  var KM = `uniform vec4 uK[27],uS[27],uC[9];
vec3 km(vec4 a,vec4 b,vec4 c){
  vec4 k0=vec4(0.),k1=k0,k2=k0,s0=vec4(1e-9),s1=s0,s2=s0;
  for(int i=0;i<9;i++){
    float q=i<4?a[i]:i<8?b[i-4]:c.x;
    k0+=q*uK[i*3];k1+=q*uK[i*3+1];k2+=q*uK[i*3+2];
    s0+=q*uS[i*3];s1+=q*uS[i*3+1];s2+=q*uS[i*3+2];
  }
  k0/=s0;k1/=s1;k2/=s2;
  k0=1.+k0-sqrt(k0*k0+2.*k0);k1=1.+k1-sqrt(k1*k1+2.*k1);k2=1.+k2-sqrt(k2*k2+2.*k2);
  return clamp(vec3(dot(uC[0],k0)+dot(uC[1],k1)+dot(uC[2],k2),dot(uC[3],k0)+dot(uC[4],k1)+dot(uC[5],k2),dot(uC[6],k0)+dot(uC[7],k1)+dot(uC[8],k2)),0.,1.);
}
`;
  return {
    /* 推：沿位移場往回找來源；用雙三次內插，條紋才不會一下子就糊掉 */
    adv: OUT3 + FLOW + `
vec4 w4(float t){return vec4(((-.5*t+1.)*t-.5)*t,(1.5*t-2.5)*t*t+1.,((-1.5*t+2.)*t+.5)*t,(.5*t-.5)*t*t);}
void main(){
  vec2 x=gl_FragCoord.xy;vec2 v=vel(x);
  if(dot(v,v)<1e-6){ivec2 i=ivec2(x);o0=texelFetch(P[0],i,0);o1=texelFetch(P[1],i,0);o2=texelFetch(P[2],i,0);return;}
  v=vel(x-.5*v);
  vec2 s=x-v-.5;vec2 f=fract(s);ivec2 b=ivec2(floor(s));vec4 wx=w4(f.x),wy=w4(f.y);
  o0=o1=o2=vec4(0.);vec4 a0=vec4(1e9),b0=-a0,a1=a0,b1=b0,a2=a0,b2=b0;
  for(int j=0;j<4;j++)for(int i=0;i<4;i++){
    ivec2 q=b+ivec2(i-1,j-1);float w=wx[i]*wy[j];
    vec4 t0=texelFetch(P[0],q,0),t1=texelFetch(P[1],q,0),t2=texelFetch(P[2],q,0);
    o0+=w*t0;o1+=w*t1;o2+=w*t2;
    if(i>0&&i<3&&j>0&&j<3){a0=min(a0,t0);b0=max(b0,t0);a1=min(a1,t1);b1=max(b1,t1);a2=min(a2,t2);b2=max(b2,t2);}
  }
  o0=clamp(o0,a0,b0);o1=clamp(o1,a1,b1);o2=clamp(o2,a2,b2);
}`,
    /* 刮＋塌＋滲：全部寫成「相鄰兩格互相交換」，這格少多少、鄰格就多多少 */
    flux: OUT3 + FLOW + N + `
uniform float uScr,uMix,uTal,uSeed,uSr;
struct C{vec4 a,b,c;float h;};
C at(ivec2 i){C r;i=clamp(i,ivec2(0),textureSize(P[0],0)-1);r.a=texelFetch(P[0],i,0);r.b=texelFetch(P[1],i,0);r.c=texelFetch(P[2],i,0);r.h=dot(r.a,vec4(1.))+dot(r.b,vec4(1.))+r.c.x;return r;}
vec2 fr(vec2 x,float h){
  float D=length(uD);if(D<1e-4)return vec2(0.);
  vec2 r=x-uP,d=uD/D;float s=dot(r,uX),n=dot(r,d);
  float m=smoothstep(uL+9.,uL-3.,abs(s))*smoothstep(13.,2.,abs(n))*min(1.,D/1.5);
  float stri=vn(vec2(s*.42+uSeed,uSeed*3.1))*.55+vn(vec2(s*1.1,uSeed))*.3;
  float hb=.16+.32*(1.-uSr)+.75*stri*uSr;float e=max(0.,h-hb)/max(h,1e-4);
  return m*e*uScr*(d+uX*(s/uL)*.75);
}
void main(){
  ivec2 i=ivec2(gl_FragCoord.xy);vec2 x=gl_FragCoord.xy;C c=at(i);vec4 A=c.a,B=c.b,D=c.c;
  vec2 f0=fr(x,c.h);float mv=clamp(length(vel(x))*.5,0.,1.);
  for(int k=0;k<4;k++){
    ivec2 e=k==0?ivec2(1,0):k==1?ivec2(-1,0):k==2?ivec2(0,1):ivec2(0,-1);vec2 ef=vec2(e);
    C n=at(i+e);vec2 fn=fr(x+ef,n.h);
    float go=max(0.,dot(f0,ef)),ge=max(0.,-dot(fn,ef));float s=c.h-n.h;
    go+=uTal*max(0.,s-.115)/max(c.h,1e-3);ge+=uTal*max(0.,-s-.115)/max(n.h,1e-3);
    go=min(go,.22);ge=min(ge,.22);
    A+=ge*n.a-go*c.a;B+=ge*n.b-go*c.b;D+=ge*n.c-go*c.c;
    // 滲混：跟遠一點（3 格）的鄰居交換配方、不改變厚度；兩邊算出來的量一樣，所以也守恆
    C m=at(i+e*3);float q=uMix*(mv+clamp(length(vel(x+ef*3.))*.5,0.,1.))*.5*min(c.h,m.h);
    if(c.h>1e-3&&m.h>1e-3){A+=q*(m.a/m.h-c.a/c.h);B+=q*(m.b/m.h-c.b/c.h);D+=q*(m.c/m.h-c.c/c.h);}
  }
  o0=max(A,0.);o1=max(B,0.);o2=max(D,0.);
}`,
    /* 流平：高的往低的流。流量跟厚度成正比（薄的地方流得慢），所以邊緣是一條清楚的線，不會暈開。
       uSt＝跟幾格外的鄰居交換（大步走得快）、uTh＝每像素允許的坡度（越稠越能撐住高低差）、uRt＝流的速度；
       uBl＝1 時只作用在畫刀底下（畫刀把顏料壓平）。兩格算出來的量一樣，所以顏料總量不變。 */
    level: OUT3 + `uniform float uSt,uTh,uRt,uBl,uL,uHw;uniform vec2 uP,uX,uE[9];
struct C{vec4 a,b,c;float h;};
C at(ivec2 i){C r;i=clamp(i,ivec2(0),textureSize(P[0],0)-1);r.a=texelFetch(P[0],i,0);r.b=texelFetch(P[1],i,0);r.c=texelFetch(P[2],i,0);r.h=dot(r.a,vec4(1.))+dot(r.b,vec4(1.))+r.c.x;return r;}
float wt(vec2 x){for(int k=0;k<9;k++)if(distance(x,uE[k])<44.)return 0.;vec2 q=x-vec2(250.,535.);if(length(q/vec2(206.,206.))>1.)return 0.;
  if(uBl<.5)return 1.;vec2 r=x-uP;float s=dot(r,uX),n=dot(r,vec2(-uX.y,uX.x));return smoothstep(uL+8.,uL-8.,abs(s))*smoothstep(uHw,uHw*.3,abs(n));}
vec4 w4(float t){return vec4(((-.5*t+1.)*t-.5)*t,(1.5*t-2.5)*t*t+1.,((-1.5*t+2.)*t+.5)*t,(.5*t-.5)*t*t);}
void main(){
  ivec2 i=ivec2(gl_FragCoord.xy);vec2 x=gl_FragCoord.xy;C c=at(i);vec4 A=c.a,B=c.b,D=c.c;float w=wt(x);vec2 u=vec2(0.);o0=A;o1=B;o2=D;if(w<=0.)return;
  for(int k=0;k<4;k++){
    ivec2 e=k==0?ivec2(1,0):k==1?ivec2(-1,0):k==2?ivec2(0,1):ivec2(0,-1);e*=int(uSt);C n=at(i+e);float s=c.h-n.h;
    float f=min(w,wt(x+vec2(e)))*uRt*clamp((max(c.h,n.h)-.055)*1.8,0.,1.)*max(0.,abs(s)-uTh*uSt);
    if(s>0.&&c.h>1e-4){f=min(f/c.h,.22);A-=f*c.a;B-=f*c.b;D-=f*c.c;u+=f*vec2(e);}else if(n.h>1e-4){f=min(f/n.h,.22);A+=f*n.a;B+=f*n.b;D+=f*n.c;u-=f*vec2(e)*min(1.,n.h/max(c.h,1e-3));}
  }
  // 厚度照上面的交換算（總量不變）；顏色改成「沿著流動方向往回找來源」，條紋才不會糊掉
  float H=dot(A,vec4(1.))+dot(B,vec4(1.))+D.x;
  if(dot(u,u)>1e-6&&c.h>.03){
    vec2 s=x-u-.5,f=fract(s);ivec2 b=ivec2(floor(s));vec4 wx=w4(f.x),wy=w4(f.y),q0=vec4(0.),q1=q0,q2=q0;
    for(int j=0;j<4;j++)for(int k=0;k<4;k++){ivec2 q=b+ivec2(k-1,j-1);float g=wx[k]*wy[j];q0+=g*texelFetch(P[0],q,0);q1+=g*texelFetch(P[1],q,0);q2+=g*texelFetch(P[2],q,0);}
    q0=max(q0,0.);q1=max(q1,0.);q2=max(q2,0.);float h=dot(q0,vec4(1.))+dot(q1,vec4(1.))+q2.x;if(h>.03){A=q0*H/h;B=q1*H/h;D=q2*H/h;}
  }
  o0=max(A,0.);o1=max(B,0.);o2=max(D,0.);
}`,
    /* 放上一坨顏料：不太圓、上面有擠出來的漩渦尖 */
    add: OUT3 + N + `
uniform vec3 uB;uniform vec4 uA0,uA1,uA2;uniform float uH,uSeed;
void main(){
  ivec2 i=ivec2(gl_FragCoord.xy);vec2 r=gl_FragCoord.xy-uB.xy;float an=atan(r.y,r.x);vec2 e=vec2(cos(an),sin(an));
  float R=uB.z*(1.+.22*(vn(e*1.4+uSeed)-.5)+.10*(vn(e*4.+uSeed)-.5));float d=length(r)/R;
  float p=d<1.?pow(1.-d*d,.55):0.;float sw=sin(an+d*9.+uSeed)*.5+.5;
  p*=1.+.28*sw*(1.-d)+.45*exp(-d*d*9.);vec4 k=vec4(p*uH);
  o0=texelFetch(P[0],i,0)+k*uA0;o1=texelFetch(P[1],i,0)+k*uA1;o2=texelFetch(P[2],i,0)+k*uA2;
}`,
    wipe: OUT3 + N + `
uniform float uX0,uK;uniform vec4 uM,uQ;
void main(){
  ivec2 i=ivec2(gl_FragCoord.xy);vec2 x=gl_FragCoord.xy;float e=length((x-uM.xy)/(uM.zw+46.));
  float f=e<1.&&abs(x.x-uX0)<=4.&&min(distance(x,uQ.xy),distance(x,uQ.zw))>42.?uK*(.82+.36*vn(vec2(x.y*.35,3.))):1.;
  o0=texelFetch(P[0],i,0)*f;o1=texelFetch(P[1],i,0)*f;o2=texelFetch(P[2],i,0)*f;
}`,
    /* 攪拌輔助：整灘顏料往平均配方靠攏一點點（厚度不變） */
    blend: OUT3 + `uniform vec4 uA0,uA1,uA2,uM,uQ;uniform float uE;
void main(){
  ivec2 i=ivec2(gl_FragCoord.xy);o0=texelFetch(P[0],i,0);o1=texelFetch(P[1],i,0);o2=texelFetch(P[2],i,0);
  float h=dot(o0,vec4(1.))+dot(o1,vec4(1.))+o2.x;vec2 e=(gl_FragCoord.xy-uM.xy)/(uM.zw+40.);if(dot(e,e)>1.||min(distance(gl_FragCoord.xy,uQ.xy),distance(gl_FragCoord.xy,uQ.zw))<42.)return;
  o0=mix(o0,uA0*h,uE);o1=mix(o1,uA1*h,uE);o2=mix(o2,uA2*h,uE);
}`,
    /* 九種顏料 → 一個顏色＋厚度 */
    comp: 'uniform sampler2D P[3];out vec4 o;' + KM + `
void main(){
  ivec2 i=ivec2(gl_FragCoord.xy);vec4 a=texelFetch(P[0],i,0),b=texelFetch(P[1],i,0),c=texelFetch(P[2],i,0);
  float h=dot(a,vec4(1.))+dot(b,vec4(1.))+c.x;o=vec4(h>1e-4?km(a,b,c):vec3(0.),h);
}`,
    probe: OUT3 + `uniform vec4 uM;
void main(){ivec2 i=ivec2(uM.xy+(uv*2.-1.)*(uM.zw+46.));o0=texelFetch(P[0],i,0);o1=texelFetch(P[1],i,0);o2=texelFetch(P[2],i,0);}`,
    /* 桌布＋木調色盤：只畫一次 */
    bg: N + `out vec4 o;
float pal(vec2 p){vec2 c=p-vec2(250.,486.);float a=atan(c.y,c.x);float r=length(c/vec2(237.,288.));r+=.035*cos(a*2.+.4)-.02*cos(3.*a+1.);return (r-1.)*235.;}
float hole(vec2 p){return length((p-vec2(407.,716.))/vec2(1.,.8))-25.;}
float sd(vec2 p){return max(pal(p),-hole(p));}
vec3 wood(vec2 p){
  vec2 q=p*vec2(.0052,.033);q.y+=.8*fbm(p*.006);float g=fbm(q+3.);
  float ring=.5+.5*sin((p.y*.045+5.*fbm(p*vec2(.0035,.009)+2.))*3.1);
  float fib=vn(p*vec2(.07,1.6))*.5+vn(p*vec2(.16,3.1))*.5;
  vec3 c=mix(vec3(.34,.185,.085),vec3(.62,.40,.215),.28+.5*g+.22*ring);c*=.87+.22*fib;return c*(.93+.1*vn(p*.02));
}
void main(){
  vec2 p=uv*vec2(500.,850.);vec2 t=p*1.15;
  float wv=.5+.5*sin(t.x*3.14159)*sin(t.y*3.14159),th=vn(t*vec2(.5,9.))*.5+vn(t*vec2(9.,.5))*.5;
  vec3 c=vec3(.105,.112,.118)*(.72+.36*wv+.42*th)*(1.15-.35*length(p-vec2(150.,200.))/700.);
  float d=sd(p),s=0.;for(int i=0;i<8;i++){float k=float(i)/7.;s+=smoothstep(10.,-16.,sd(p-vec2(5.+17.*k,7.+23.*k)))/8.;}c*=1.-.8*s;
  vec2 e=vec2(1.,0.);vec2 n=vec2(sd(p+e.xy)-sd(p-e.xy),sd(p+e.yx)-sd(p-e.yx))*.5;
  vec3 w=wood(p);float rim=smoothstep(-9.,-1.,d),li=dot(n,normalize(vec2(-.6,-.8)));
  w*=1.+rim*(.75*li);w*=1.-.35*smoothstep(-2.5,0.,d);w+=vec3(1.,.92,.8)*.16*rim*max(0.,li);
  w+=vec3(1.,.95,.85)*.05*smoothstep(330.,0.,length(p-vec2(150.,330.)));
  float st=smoothstep(.58,.78,fbm(p*.016+8.));w=mix(w,w*vec3(.80,.78,.76),st*.5);
  o=vec4(mix(w,c,smoothstep(-.7,.7,d)),1.);
}`,
    /* 最後上色：厚度 → 表面朝向 → 高光與陰影；再畫畫刀 */
    show: N + `
uniform sampler2D T,B;uniform vec4 uKn;uniform vec3 uKc;uniform float uKp;uniform float uHi,uCon,uBmp,uSmo;out vec4 o;
const vec2 S=vec2(500.,850.);
vec4 bs(vec2 x){ // 平滑取樣（B 樣條），高光才不會一格一格
  x-=.5;vec2 f=fract(x),b=x-f;vec2 w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(4.-6.*f*f+3.*f*f*f)/6.,w3=f*f*f/6.,w2=1.-w0-w1-w3;
  vec2 g0=w0+w1,g1=w2+w3;vec2 p0=b+w1/g0-.5,p1=b+w3/g1+1.5;
  return (texture(T,vec2(p0.x,p0.y)/S)*g0.x+texture(T,vec2(p1.x,p0.y)/S)*g1.x)*g0.y+(texture(T,vec2(p0.x,p1.y)/S)*g0.x+texture(T,vec2(p1.x,p1.y)/S)*g1.x)*g1.y;
}
float win(vec2 r){ // 窗戶映在濕顏料上的亮塊
  vec2 q=(r-vec2(-.62,-.72))/vec2(.40,.46);q=mat2(.96,.28,-.28,.96)*q;
  return smoothstep(1.,.82,abs(q.x))*smoothstep(1.,.82,abs(q.y))*(1.-.8*smoothstep(.10,.05,abs(q.x)))*(1.-.8*smoothstep(.09,.04,abs(q.y+.1)));
}
vec2 grad(vec2 p){ // 表面斜度；uSmo 越大，看越遠的高低差來算，小刀痕就被抹平
  vec2 g=vec2(bs(p+vec2(1.,0.)).a-bs(p-vec2(1.,0.)).a,bs(p+vec2(0.,1.)).a-bs(p-vec2(0.,1.)).a)*.5;if(uSmo<.3)return g;
  vec2 q=vec2(0.);float w=0.;
  for(int i=0;i<24;i++){float f=float(i)+.5,r=sqrt(f/24.)*uSmo*2.2,a=f*2.39996;vec2 d=vec2(cos(a),sin(a));float k=r*exp(-r*r/(2.*uSmo*uSmo));q+=d*k*texture(T,(p+d*r)/S).a;w+=k*r*.5;}
  return mix(g,q/w,smoothstep(0.,1.6,uSmo));
}
vec3 kn(vec2 l){ // 畫刀外形（x 沿刀身，0＝刀尖）：到刀身／刀頸／刀柄的距離
  float x=l.x,y=abs(l.y),t=clamp(x/112.,0.,1.);
  float w=17.5*pow(max(0.,sin(3.1416*pow(t,.72))),.62)*(1.-.25*t)+2.2*t;
  float b=max(y-w,max(-x,x-112.));
  float nk=max(y-2.6+.4*smoothstep(112.,150.,x),max(105.-x,x-168.));
  float u=(x-164.)/150.;float hw=8.+5.5*sin(3.1416*clamp(u*.92+.04,0.,1.))-2.5*smoothstep(.75,1.,u);
  return vec3(b,nk,max(y-hw,max(164.-x,x-312.+y*y*.06)));
}
void main(){
  vec2 p=vec2(uv.x,1.-uv.y)*S;vec3 wood=texture(B,p/S).rgb;vec4 c=bs(p);float h=c.a;
  vec2 g=grad(p);
  vec3 L=normalize(vec3(-.52,-.62,.62));float sh=1.;
  for(int i=1;i<=9;i++){float t=float(i)*2.1;float hh=texture(T,(p+L.xy*t*1.2)/S).a*9.*uBmp;sh=min(sh,1.-smoothstep(0.,4.5,hh-(h*9.*uBmp+t*L.z)));}
  vec2 ca=vec2(cos(uKn.w),sin(uKn.w)),cb=vec2(-ca.y,ca.x);float z=uKn.z;
  vec2 sp=p-uKn.xy-vec2(9.,12.)*(.35+z*.11);vec3 sk=kn(vec2(dot(sp,ca),dot(sp,cb)));float bl=3.+z*.5;
  float ks=smoothstep(bl,-bl,min(sk.x,min(sk.y,sk.z)));
  float cov=smoothstep(.012,.07,h);vec3 alb=c.rgb;
  vec3 n3=normalize(vec3(-g*6.4*uBmp,1.));
  float li0=.46+.12*n3.z-.06*n3.y+.86*max(0.,dot(n3,L))*mix(.30,1.,sh);vec3 col=alb*(1.08+(li0-1.08)*uCon);   // 1.08＝平面的亮度；uCon 越小，暗面越不暗
  vec3 V=vec3(0.,0.,1.),R=2.*n3.z*n3-V;float fr=.045+.5*pow(1.-n3.z,4.);vec2 rr=R.xy/(.55+max(R.z,0.));
  col+=uHi*win(rr)*(.26+fr)*mix(.4,1.,sh);
  col+=pow(max(0.,dot(n3,normalize(L+V))),70.)*.30*sh*uHi;
  vec3 base=wood*(1.-.40*(1.-sh))*mix(vec3(1.),alb*.9+.18,smoothstep(0.,.02,h)*.6);
  col=mix(base,col,cov);col*=1.-.58*ks;
  vec2 q=p-uKn.xy;vec2 l=vec2(dot(q,ca),dot(q,cb));vec3 k=kn(l);const float aa=.7;
  float lit=dot(cb,normalize(L.xy)),yy=l.y/13.,cyl=sqrt(max(0.,1.-yy*yy));
  float dh=.35+.65*clamp(cyl*.72+yy*lit*.6,0.,1.);
  vec3 hw=mix(vec3(.20,.075,.035),vec3(.42,.19,.085),fbm(vec2(l.x*.03,l.y*.5)+4.))*dh*1.25;hw+=.42*pow(max(0.,1.-abs(yy-lit*.42)*2.6),5.);
  vec3 fe=mix(vec3(.35,.24,.09),vec3(.96,.80,.46),clamp(cyl*.6+yy*lit*.5,0.,1.));fe+=.5*pow(max(0.,1.-abs(yy-lit*.4)*3.),6.);
  hw=mix(hw,fe,step(l.x,186.));hw*=1.-.35*smoothstep(1.5,0.,abs(l.x-186.));
  col=mix(col,hw,smoothstep(aa,-aa,k.z));
  float nc=sqrt(max(0.,1.-l.y*l.y/8.));col=mix(col,mix(vec3(.22),vec3(.88),clamp(nc*.6+l.y*lit*.16,0.,1.)),smoothstep(aa,-aa,k.y));
  // 刀身：拉絲不鏽鋼，尖端沾著顏料
  float br=vn(vec2(l.x*.12,l.y*3.4))*.5+vn(vec2(l.x*.4,l.y*7.))*.5,tilt=l.x*.012+l.y*lit*.05+.15*sin(ca.x*3.);
  vec3 st=mix(vec3(.40,.42,.44),vec3(.93,.95,.96),.5+.5*sin(tilt*3.2+.6));st*=.90+.16*br;st+=.30*smoothstep(1.8,.2,abs(k.x+1.))*smoothstep(0.,4.,l.y*lit);
  float sm=smoothstep(.46,.56,fbm(l*vec2(.05,.13)+vec2(0.,3.))+.42*smoothstep(62.,8.,l.x)-.20);
  vec3 pc=uKc*(.62+.5*br)+.12*br*br*br;st=mix(st,pc,sm*uKp);
  col=mix(col,st,smoothstep(aa,-aa,k.x));
  vec2 vg=(p-S*.5)/S;col*=1.06-.5*dot(vg,vg);col=max(col,0.);
  col=mix(12.92*col,1.055*pow(col,vec3(1./2.4))-.055,step(.0031308,col));
  o=vec4(col+(h21(p)-.5)/255.,1.);
}`
  };
})();
