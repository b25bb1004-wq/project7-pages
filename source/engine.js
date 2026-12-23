/* ---------- the protein: one smooth ribbon swept along a path ---------- */
const M=4096,RING=12,TWD=1024,RW=TWD>>0&&M/TWD;
const LIB=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
uniform sampler2D D;uniform int SA,SB;uniform mat4 XA,XB;uniform vec4 FA,FB;uniform vec3 CA,CB;uniform float mixk,T,still;uniform vec4 part[8];uniform vec2 fold;uniform mat4 VP;
const int M=${M};
vec4 F(int s,int g,int i){return texelFetch(D,ivec2(i&${TWD-1},s*${RW*3}+g*${RW}+(i>>10)),0);}
/* a slow, loose thread: where every piece starts before it finds its place */
vec3 loose(float s,float sd){return vec3(sin(s*31.+sd+T*.21)+.55*sin(s*67.+1.3*sd-T*.17),cos(s*27.+2.1*sd+T*.19)+.55*sin(s*59.+sd+T*.23),sin(s*37.+.7*sd-T*.16)+.5*cos(s*71.+sd))*.52;}
float sm(float x){x=clamp(x,0.,1.);return x*x*x*(x*(x*6.-15.)+10.);}
/* F: front, spread, size of the loose thread in px, hide what is not made yet */
float ready(vec4 f,float u){return u<0.?1.:sm((f.x*(1.+f.y)-u)/f.y);}
vec3 place(int s,mat4 X,vec4 f,vec3 c,int i,float u,int pt){
  vec3 p=F(s,0,i).xyz;vec4 o=part[pt];p+=o.xyz;vec3 q=(X*vec4(p,1.)).xyz;float k=ready(f,u);
  if(k<1.){float z=float(i)/float(M);q=mix(c+loose(z,float(s)*2.)*f.z,q,k);}return q;}
vec3 hue(float v){vec3 a=vec3(1.,.36,.12),b=vec3(1.,.66,.22),c=vec3(.2,.66,.93),d=vec3(.035,.17,.86);return v<.33?mix(a,b,v/.33):v<.6?mix(b,c,smoothstep(.33,.6,v)):mix(c,d,smoothstep(.6,1.,v));}
vec3 tone(float t,float l){vec3 c=t<.5?vec3(.035,.17,.86):t<1.5?vec3(.21,.16,.88):t<2.5?vec3(.02,.42,.78):t<3.5?vec3(1.,.36,.1):vec3(1.,.62,.2);return t<2.5?mix(c,vec3(.24,.68,.95),l):c;}
`;
const VS=LIB+`
uniform int pass;out vec3 vN,vP,vC;out float vI,vE;
void main(){
  int i=gl_VertexID/${RING},j=gl_VertexID-i*${RING};float a=6.2831853*float(j)/float(${RING});
  int i0=max(i-1,0),i2=min(i+1,M-1);vec4 t=F(SA,2,i),n=F(SA,1,i);int pt=int(t.z+.5);
  vec3 p0=place(SA,XA,FA,CA,i0,t.w,pt),p=place(SA,XA,FA,CA,i,t.w,pt),p2=place(SA,XA,FA,CA,i2,t.w,pt),N=mat3(XA)*n.xyz;
  float sc=length(XA[0].xyz),k=ready(FA,t.w),w=F(SA,0,i).w*sc,h=n.w*sc,w0=F(SA,0,i0).w*sc,w2=F(SA,0,i2).w*sc;bool ball=t.x>2.5&&w>0.;
  float thin=.34*sc;if(w>0.&&t.w>=0.){float e=smoothstep(.45,1.,k);w=mix(min(w,thin),w,e);h=mix(min(h,thin),h,e);w0=mix(min(w0,thin),w0,e);w2=mix(min(w2,thin),w2,e);}
  float hid=mix(1.,smoothstep(.3,.75,k),FA.w);w*=hid;h*=hid;
  vec3 C=SA==1?mix(hue(t.y*.98),hue(1.),0.):mix(hue(min(k*1.02,1.)),tone(t.x,t.y),smoothstep(.75,1.,k));
  if(mixk>0.){
    vec4 tb=F(SB,2,i),nb=F(SB,1,i);float g=sm(mixk*1.55-t.w*.55);g=clamp(g,0.,1.);
    /* the thread travels unwound along a loose curve, and winds up only once it has arrived */
    float un=(1.-smoothstep(.72,1.,g))*100.,sw=sin(3.14159*g);sw*=sw*150.;
    vec3 b0=(XB*vec4(F(SB,0,i0).xyz-F(SB,1,i0).xyz*F(SB,2,i0).w*un,1.)).xyz+loose(float(i0)/float(M)*.55,4.)*sw,b=(XB*vec4(F(SB,0,i).xyz-nb.xyz*tb.w*un,1.)).xyz+loose(float(i)/float(M)*.55,4.)*sw,b2=(XB*vec4(F(SB,0,i2).xyz-F(SB,1,i2).xyz*F(SB,2,i2).w*un,1.)).xyz+loose(float(i2)/float(M)*.55,4.)*sw;
    p0=mix(p0,b0,g);p=mix(p,b,g);p2=mix(p2,b2,g);N=mix(normalize(N+1e-5),normalize(nb.xyz+1e-5),g);float mid=1.-.75*sin(3.14159*g);
    float ar=un*.01;w=mix(w,mix(F(SB,0,i).w,min(F(SB,0,i).w,2.6),ar),g);h=mix(h,mix(nb.w,min(nb.w,2.6),ar),g);w=mix(min(w,3.4),w,mid);h=mix(min(h,3.4),h,mid);w0=mix(w0,F(SB,0,i0).w,g);w2=mix(w2,F(SB,0,i2).w,g);C=mix(C,hue(tb.y*.98),g);
  }
  vec3 d=p2-p0;float L=max(length(d),1e-4);vec3 Tn=d/L;N=N-Tn*dot(N,Tn);N=length(N)>1e-4?normalize(N):normalize(cross(Tn,vec3(.31,.2,.93)));vec3 S=cross(Tn,N);
  float c=cos(a),s=sin(a),x=sign(c)*pow(abs(c)+1e-5,.8),y=sign(s)*pow(abs(s)+1e-5,.8);
  vec3 q=p+S*x*w+N*y*h,m=S*sign(c)*pow(abs(c)+1e-5,1.2)*h+N*sign(s)*pow(abs(s)+1e-5,1.2)*w;m=length(m)>1e-5?normalize(m):N;
  float dr=clamp((w2-w0)/L,-3.,3.);m=normalize(m-Tn*dr*(ball?1.:c*c*.7)+1e-6);
  vN=m;vP=q;vC=C;vI=s*step(h*1.4,w);vE=t.x;gl_Position=VP*vec4(q,1.);}`;
const SH=`
uniform sampler2D Z;uniform mat4 LP;uniform float soft;uniform int taps;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float shade(vec3 w,float rad,float bias){if(taps<1)return 1.;vec3 s=(LP*vec4(w,1.)).xyz*.5+.5;if(s.x<0.||s.y<0.||s.x>1.||s.y>1.||s.z>1.)return 1.;vec2 ed=min(s.xy,1.-s.xy);float far=smoothstep(0.,.12,min(min(ed.x,ed.y),1.-s.z)),r=0.,a=ign(gl_FragCoord.xy)*6.2831;
  for(int i=0;i<taps;i++){float f=(float(i)+.5)/float(taps),q=a+float(i)*2.3999632;vec2 o=vec2(cos(q),sin(q))*sqrt(f)*rad;r+=smoothstep(-.0012,.0012,texture(Z,s.xy+o).r-s.z+bias);}
  return mix(1.,r/float(taps),far);}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2D;in vec3 vN,vP,vC;in float vI,vE;out vec4 o;uniform vec3 eye,bg,Lk,CA;uniform float dark,Rp,srad,flat_;${SH}
void main(){
  vec3 N=normalize(vN),V=normalize(eye-vP);if(dot(N,V)<0.)N=-N;
  float nv=max(dot(N,V),0.),nl=dot(N,Lk),sh=shade(vP+N*2.5,srad,.0016);
  vec3 c=vC;c=mix(c,mix(c,vec3(.62,.86,1.),.34),smoothstep(-.1,-.5,vI)*step(vE,2.5));
  float wrap=clamp((nl+.45)/1.45,0.,1.);wrap*=wrap;
  float core=max(flat_,smoothstep(.1,1.05,length(vP-CA)/Rp));
  vec3 sky=mix(vec3(.95,.98,1.06),vec3(.42,.55,.86),dark),gnd=mix(vec3(.62,.66,.82),vec3(.10,.12,.26),dark);
  vec3 amb=mix(gnd,sky,N.y*.5+.5)*mix(.55,1.,core);
  vec3 key=vec3(1.05,1.,.96)*wrap*mix(.18,1.,sh);
  vec3 r=c*(amb*.62+key*.95);
  /* light that leaks through the thin edges */
  r+=c*pow(1.-nv,2.)*(.35+.4*max(-nl,0.))*mix(.7,1.1,dark);
  vec3 H=normalize(Lk+V);float nh=max(dot(N,H),0.);r+=(pow(nh,90.)*.55+pow(nh,14.)*.10)*mix(.25,1.,sh);
  float fr=pow(1.-nv,4.);r=mix(r,mix(vec3(1.),vec3(.36,.72,1.),dark),fr*mix(.42,.5,dark));
  float z=clamp((-vP.z)/(Rp*1.15),0.,1.);r=mix(r,bg,z*mix(.5,.55,dark)*(.4+.6*z));
  r=r/(1.+max(r-.85,0.)*.55);r=pow(clamp(r,0.,1.),vec3(1./2.2));o=vec4(r,1.);}`;
const BV=`#version 300 es
out vec2 u;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);u=p;gl_Position=vec4(p,.99999,1.);}`;
const BF=`#version 300 es
precision highp float;precision highp sampler2D;in vec2 u;out vec4 o;uniform vec3 eye,bg,CA,glow;uniform vec2 hv;uniform float dark,Rp,wall,shk;${SH}
void main(){
  vec3 d=vec3(u*hv,-eye.z);float t=(eye.z-wall)/eye.z;vec3 w=eye+d*t;vec2 q=(w.xy-CA.xy)/(Rp*1.9);float g=exp(-dot(q,q)*1.1);
  vec3 c=mix(bg,glow,g*mix(.9,.62,dark));
  if(shk>0.){float s=shade(w,.034,0.);c*=mix(vec3(1.),mix(vec3(.70,.78,.93),vec3(.42,.45,.6),dark),(1.-s)*shk);}
  c=pow(c,vec3(1./2.2));o=vec4(c+(ign(gl_FragCoord.xy)-.5)/160.,1.);}`;
const DV=LIB+`
uniform float dpr;out vec4 v;float h1(float n){return fract(sin(n)*43758.5453);}
void main(){float n=float(gl_VertexID);int i=int(h1(n*1.17+3.)*float(M-1));vec4 t=F(SA,2,i);float k=ready(FA,t.w);
  vec3 g=vec3(h1(n+.1)+h1(n+7.7)+h1(n+2.9)-1.5,h1(n+.5)+h1(n+5.1)+h1(n+9.3)-1.5,h1(n+.9)+h1(n+4.4)+h1(n+6.2)-1.5)*1.5;
  g+=.12*vec3(sin(T*.3+n),cos(T*.27+n*1.3),sin(T*.24+n*.7));
  vec3 p=place(SA,XA,FA,CA,i,t.w,int(t.z+.5))+g*FA.z*.72*pow(1.-k,.8);float a=smoothstep(0.,.35,1.-k)*(1.-smoothstep(0.,.35,mixk))*(1.-FA.w);if(t.w<0.)a=0.;
  gl_Position=VP*vec4(p,1.);gl_PointSize=a>0.?mix(1.6,4.6,h1(n*2.3)*h1(n*3.1))*dpr:0.;v=vec4(pow(hue(k),vec3(1./2.2)),a*.5);if(a<=0.)gl_Position=vec4(2.,2.,2.,1.);}`;
const DF=`#version 300 es
precision mediump float;in vec4 v;out vec4 o;void main(){float r=length(gl_PointCoord-.5)*2.;o=vec4(v.rgb,v.a*smoothstep(1.,.35,r));}`;

/* shapes: every sample holds a place, a flat direction, a width, a thickness, a colour and a part */
function shape(){const A=new Float32Array(M*12);let k=0;return{A,at:()=>k,put(p,n,w,h,tone,lite,part,u){if(k>=M)return;const a=k*4,b=(M+k)*4,c=(2*M+k)*4;A[a]=p[0];A[a+1]=p[1];A[a+2]=p[2];A[a+3]=w;A[b]=n[0];A[b+1]=n[1];A[b+2]=n[2];A[b+3]=h;A[c]=tone;A[c+1]=lite;A[c+2]=part;A[c+3]=u;k++},end(){if(!k)return this;const l=k-1;while(k<M){for(const o of[0,M,2*M])for(let j=0;j<4;j++)A[(o+k)*4+j]=A[(o+l)*4+j];A[k*4+3]=0;A[(M+k)*4+3]=0;k++}return this}}}
const V3={s:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],a:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],m:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],d:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],x:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],n:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},l:(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k]};
const mix=(a,b,k)=>a+(b-a)*k,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const spl=(P,t)=>{const n=P.length,i=Math.min(n-2,Math.floor(t)),f=t-i,q=k=>P[cl(k,0,n-1)],b=[(1-f)**3/6,(3*f**3-6*f*f+4)/6,(-3*f**3+3*f*f+3*f+1)/6,f**3/6],r=[0,0,0];for(let j=0;j<4;j++){const p=q(i-1+j);r[0]+=p[0]*b[j];r[1]+=p[1]*b[j];r[2]+=p[2]*b[j]}return r};
/* bend the control points until the smooth curve runs through the real ones */
const through=P=>{let C=P.map(p=>[...p]);for(let r=0;r<9;r++)C=C.map((c,i)=>{const s=[C[Math.max(0,i-1)],c,C[Math.min(P.length-1,i+1)]];return c.map((v,j)=>v+P[i][j]-(s[0][j]+4*s[1][j]+s[2][j])/6)});return C};
const B64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',unp=(s,st)=>{const o=[];for(let i=0;i<s.length;i+=6)o.push([0,2,4].map(j=>((B64.indexOf(s[i+j])<<6|B64.indexOf(s[i+j+1]))-2048)*st));return o};
function ribbon(S,cnt,P,ss,tone,part,u0,u1){
  const n=P.length,N=P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)];return V3.n([0,1,2].map(j=>2*p[j]-a[j]-b[j]+1e-4))});
  for(let i=1;i<n;i++)if(!(ss[i]==='H'&&ss[i-1]==='H')&&V3.d(N[i],N[i-1])<0)N[i]=V3.m(N[i],-1);
  let Q=P.map(p=>[...p]);for(let r=0;r<2;r++)Q=Q.map((p,i)=>ss[i]==='H'||i<1||i>n-2?p:p.map((v,j)=>(Q[i-1][j]+2*v+Q[i+1][j])/4));
  const NN=N.map((v,i)=>ss[i]!=='E'?v:V3.n(V3.a(V3.a(N[Math.max(0,i-1)],V3.m(v,2)),N[Math.min(n-1,i+1)])));
  const C=through(Q),W={H:[1.32,.27,.0],E:[1.12,.30,.38],C:[.34,.34,1]},prof=P.map((_,i)=>W[ss[i]]);
  const tip=new Float32Array(n).fill(-1);for(let i=0;i<n;i++)if(ss[i]==='E'&&ss[i+1]!=='E')tip[i]=1;
  for(let k=0;k<cnt;k++){const t=(k/(cnt-1))*(n-1),i=Math.min(n-2,Math.floor(t)),f=t-i,e=sm(.15,.85,f),a=prof[i],b=prof[i+1];let w=mix(a[0],b[0],e),h=mix(a[1],b[1],e);const l=mix(a[2],b[2],e);
    for(let q=i;q<=Math.min(n-1,i+2);q++)if(tip[q]>0){const z=q+.35-t;if(z>=0&&z<1.75)w=Math.max(.34,1.95*z/1.75);else if(z<0)w=.34}
    const end=Math.min(k,cnt-1-k);if(end<3){w*=end/3;h*=end/3}
    S.put(spl(C,t),V3.n(spl(NN,t)),w,h,tone,l,part,mix(u0,u1,k/(cnt-1)))}}
function ball(S,c,r,tone,part){for(let k=0;k<16;k++){const a=Math.PI*k/15,y=-Math.cos(a)*r,q=Math.sin(a)*r;S.put([c[0],c[1]+y,c[2]],[1,0,0],k%15?q:0,k%15?q:0,tone,0,part,-1)}}
function stick(S,a,b,r,tone,part){const n=V3.n(V3.x(V3.s(b,a),[.3,.9,.2]));for(let k=0;k<5;k++)S.put(V3.l(a,b,k<1?0:k>3?1:(k-1)/2),n,k%4?r:0,k%4?r:0,tone,0,part,-1)}
function protein(d,tones,extra,spare=0){const S=shape(),ch=d.c.map(([r,s])=>({ss:r.replace(/([A-Z])(\d+)/g,(_,a,n)=>a.repeat(+n)),P:unp(s,d.st)})),tot=ch.reduce((a,c)=>a+c.P.length,0);let u=0;
  ch.forEach((c,i)=>{const v=u+c.P.length/tot;ribbon(S,Math.floor((M-spare)*c.P.length/tot),c.P,c.ss,tones(i),extra&&d.fe!==undefined?i+1:0,u,v);u=v});extra?.(S,unp(d.x,d.st),d);return S.end()}
const MAKE=[
  ()=>protein(PDB.gfp,()=>0),
  ()=>shape().end(),
  ()=>protein(PDB.rec,()=>0,(S,X,d)=>{d.b.forEach(([a,b])=>stick(S,X[a],X[b],.26,3,1));X.forEach(p=>ball(S,p,.62,3,1))},330),
  ()=>protein(PDB.tim,()=>0),
  ()=>protein(PDB.kcs,i=>i%2?2:0,(S)=>{for(let k=0;k<6;k++)ball(S,[0,0,0],1.45,3,k+1)},110),
  ()=>{/* DNA, drawn from its textbook sizes */const S=shape(),n=46,rise=3.32,tw=34.3*Math.PI/180,R=9.4,g=2.45,at=(i,o,r)=>{const a=i*tw+o;return[r*Math.cos(a),(i-(n-1)/2)*rise,r*Math.sin(a)]};
    for(const s of[0,1]){const c=900;for(let k=0;k<c;k++){const t=k/(c-1)*(n-1),e=Math.min(1,Math.min(k,c-1-k)/4),p=at(t,s*g,R);S.put(p,V3.n([p[0],0,p[2]]),1.75*e,.42*e,s?1:0,0,0,s?1-k/c:k/c)}}
    for(let i=0;i<n;i++){const a=at(i,0,R-.6),b=at(i,g,R-.6),c=V3.l(a,b,.5+(i*7%3-1)*.05),nn=[0,1,0],L=(p,q,t)=>{for(let k=0;k<9;k++){const e=k%8?1:0;S.put(V3.l(p,q,cl((k-1)/6)),nn,1.15*e,.34*e,t,.75,0,i/n)}};L(a,V3.l(c,a,.06),2);L(V3.l(c,b,.06),b,i*5%4<2?2:1)}return S.end()},
  ()=>protein(PDB.rot,i=>i%3===1?1:i%3===2?2:0),
  ()=>protein(PDB.hb,i=>[0,2,1,0][i],(S,X,d)=>{for(let c=0;c<4;c++){const Y=X.slice(c*d.n,(c+1)*d.n);d.b.forEach(([a,b])=>{if(a!==d.fe&&b!==d.fe)stick(S,Y[a],Y[b],.3,4,c+1)});ball(S,Y[d.fe],1.25,3,c+1)}},1150)
];
const eng=(()=>{
  const cv=$('#gl'),gl=cv&&cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});if(!gl)return null;
  const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS)&&!gl.isContextLost())console.error(gl.getShaderInfoLog(x));gl.attachShader(p,x)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)){console.error(gl.getProgramInfoLog(p));return null}
    const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name.replace('[0]','')]=gl.getUniformLocation(p,a.name)}return{p,u}};
  const main=prog(VS,FS),shad=prog(VS,`#version 300 es
precision highp float;in vec3 vN,vP,vC;in float vI,vE;void main(){}`),back=prog(BV,BF),dots=prog(DV,DF);if(!main||!shad||!back||!dots)return null;
  const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA32F,TWD,RW*3*MAKE.length);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
  const Zs=1536,zt=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,zt);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,Zs,Zs);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
  const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,zt,0);gl.drawBuffers([gl.NONE]);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  const I=new Uint32Array((M-1)*RING*6);let k=0;for(let i=0;i<M-1;i++)for(let j=0;j<RING;j++){const a=i*RING+j,b=i*RING+(j+1)%RING,c=a+RING,d=b+RING;I[k++]=a;I[k++]=b;I[k++]=c;I[k++]=b;I[k++]=d;I[k++]=c}
  const va=gl.createVertexArray();gl.bindVertexArray(va);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW);const vb=gl.createVertexArray();
  const have={},up=(s,A)=>{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texSubImage2D(gl.TEXTURE_2D,0,0,s*RW*3,TWD,RW*3,gl.RGBA,gl.FLOAT,A);have[s]=1};
  const need=s=>{if(!have[s])up(s,MAKE[s]().A)};
  const set=(P,o)=>{gl.useProgram(P.p);for(const n in o){const l=P.u[n];if(!l)continue;const v=o[n];if(typeof v==='number')(n==='SA'||n==='SB'||n==='D'||n==='Z'||n==='taps'||n==='pass')?gl.uniform1i(l,v):gl.uniform1f(l,v);else if(n==='part')gl.uniform4fv(l,v);else if(v.length===16)gl.uniformMatrix4fv(l,false,v);else if(v.length===4)gl.uniform4fv(l,v);else if(v.length===3)gl.uniform3fv(l,v);else gl.uniform2fv(l,v)}};
  return{cv,gl,need,up,draw(o){need(o.SA);if(o.mixk>0)need(o.SB);o.D=0;o.Z=1;gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(va);
    if(o.taps){gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,Zs,Zs);gl.clearDepth(1);gl.clear(gl.DEPTH_BUFFER_BIT);set(shad,{...o,VP:o.LP});gl.drawElements(gl.TRIANGLES,I.length,gl.UNSIGNED_INT,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
    gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,zt);
    if(cv.width!==o.w||cv.height!==o.h){cv.width=o.w;cv.height=o.h}gl.viewport(0,0,o.w,o.h);gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.bindVertexArray(vb);gl.depthMask(false);gl.disable(gl.DEPTH_TEST);set(back,o);gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
    gl.bindVertexArray(va);set(main,o);gl.drawElements(gl.TRIANGLES,I.length,gl.UNSIGNED_INT,0);
    if(o.dots){gl.bindVertexArray(vb);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);set(dots,o);gl.drawArrays(gl.POINTS,0,o.dots);gl.depthMask(true);gl.disable(gl.BLEND)}}}
})();

const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
const pose=(yaw,pitch,roll,s,p)=>{const[cy,sy,cx,sx,cz,sz]=[Math.cos(yaw),Math.sin(yaw),Math.cos(pitch),Math.sin(pitch),Math.cos(roll),Math.sin(roll)];
  const Y=[cy,0,-sy,0,0,1,0,0,sy,0,cy,0,0,0,0,1],X=[1,0,0,0,0,cx,sx,0,0,-sx,cx,0,0,0,0,1],Z=[cz,sz,0,0,-sz,cz,0,0,0,0,1,0,0,0,0,1],r=mul(Z,mul(X,Y));for(let i=0;i<12;i++)r[i]*=s;r[12]=p[0];r[13]=p[1];r[14]=p[2];return r};
/* each scene: size in angstroms, how fast it forms, and how it is held */
const SC={
  0:{r:27,f:p=>1,y:(p,t)=>.5+Math.sin(t*.16)*.5+p*.9,x:()=>.16,z:()=>-.2},
  2:{r:32,f:p=>sm(-.25,.3,p),y:(p,t)=>-.4+Math.sin(t*.14)*.28+p*.8,x:()=>.12,z:()=>.06},
  3:{r:27,sp:.12,hide:1,f:p=>.04+.96*cl((p+.12)/.86),y:(p,t)=>.2+Math.sin(t*.14)*.22+p*1.3,x:p=>.95-p*.35,z:()=>-.15},
  4:{r:36,f:p=>sm(-.25,.28,p),y:(p,t)=>.3+Math.sin(t*.12)*.2+p*.5,x:p=>.1+1.25*sm(.3,.95,p),z:()=>0},
  5:{r:56,f:p=>sm(-.25,.4,p),y:(p,t)=>t*.13+p*1.4,x:()=>.12,z:()=>-.62},
  6:{r:42,f:p=>sm(-.25,.28,p),y:(p,t)=>t*.2+p,x:p=>.42+p*.35,z:()=>.1},
  7:{r:37,f:p=>sm(-.25,.24,p),y:(p,t)=>.6+Math.sin(t*.13)*.22+p*.7,x:()=>.2,z:()=>.05}
};
const scenes=$$('.scene'),map=$('#steps'),nums=$('#beads');
let T0=0,last=0,raf=0,play=!still,q=0,slow=0,mx=0,birth=still?1:0,settle=0,warmed=false,hover=0,lay=null,lastS=-1;
const prog=scenes.map(()=>null),fd=new Float32Array(40),fdT=new Float32Array(40),stat=window.__stat={};
const coarse=matchMedia('(pointer:coarse)').matches,QL=[[2,14],[1.5,12],[1.15,10],[.9,6],[.7,0]];if(coarse)q=1;
const probe=document.createElement('i');probe.style.cssText='position:absolute;width:0;height:0;visibility:hidden';document.body.append(probe);
const rgb=(el,v)=>{probe.style.background=getComputedStyle(el).getPropertyValue(v)||'#fff';el.append(probe);const x=getComputedStyle(probe).backgroundColor.match(/[\d.]+/g);return x?x.slice(0,3).map(n=>(n/255)**2.2):[1,1,1]};
let fogs=null,glow=null,dark=0;const readFog=()=>{fogs=[...scenes,map].map(e=>rgb(e,'--g'));glow=rgb(document.body,'--glow');dark=fogs[0][0]+fogs[0][1]+fogs[0][2]<.8?1:0};

/* the forty steps: a thread through five columns, wound into a helix where the work is done */
function layout(){
  const W=map.clientWidth,H=map.clientHeight,vw=innerWidth,wide=vw>1020,nar=vw<=720,side=wide?$('.side').getBoundingClientRect().right+34:nar?(W<350?10:14):24,x0=side,x1=W-(wide?Math.max(20,(W-1500)/2):nar?(W<350?4:6):14);
  const cw=(x1-x0)/5,r=W<350?7:nar?9:wide?15:12,top=nar?142:wide?164:150,bot=nar?58:wide?74:70,rh=(H-top-bot)/7;
  lay={W,H,r,cw,top,rh,nar,wide,x:c=>x0+cw*c+r+(nar?5:9),y:i=>top+rh*i};
  nums.style.setProperty('--w',(cw-r*2-(nar?6:17))+'px');
  [...nums.children].forEach((b,k)=>{const c=Math.floor(k/8),i=c%2?7-k%8:k%8;b.style.transform=`translate(${(lay.x(c)+r+(nar?2:7)).toFixed(1)}px,${lay.y(i).toFixed(1)}px) translateY(-50%)`});
  $$('#heads span').forEach((h,c)=>{h.style.transform=`translate(${(lay.x(c)-r-1).toFixed(1)}px,${top-(nar?66:86)}px)`});
  weave()}
function weave(){
  if(!eng||!lay)return;const S=shape(),{r,cw,rh,H,W}=lay,seg=[];
  const nx=(c)=>lay.x(c),arc=(c,t)=>{/* turn between columns */const dn=c%2===0,y=lay.y(dn?7:0),a=Math.PI*t,h=Math.min(rh*.5,cw*.26,42)*(dn?1:-1);return[nx(c)+cw*(.5-.5*Math.cos(a)),y+h*Math.sin(a)]};
  const at=s=>{/* s in steps */const c=cl(Math.floor((s+.5)/8),0,4),k=s-c*8;const col=t=>[nx(c),lay.y(c%2?7-t:t)];
    if(k<0)return c===0?[nx(0),lay.y(k)]:arc(c-1,1+k);if(k>7)return c===4?col(k):arc(c,k-7);return col(k)};
  const st=s=>{const k=((s%8)+8)%8;return k<=7?1:0};
  const pos=s=>{/* the turn takes the whole gap between steps 8 and 9 */const c=Math.floor(s/8),k=s-c*8;if(s<0)return[nx(0),lay.y(s)];if(k<=7||c>=4)return[nx(Math.min(c,4)),lay.y(c%2?7-k:k)];return arc(c,k-7)};
  const s0=-.42,s1=39.42;
  for(let i=0;i<M;i++){const u=i/(M-1),s=mix(s0,s1,u),p=pos(s),a=pos(Math.max(s0,s-.02)),b=pos(Math.min(s1,s+.02)),T=V3.n([b[0]-a[0],b[1]-a[1],0]),B=[T[1],-T[0],0];
    const k=cl(Math.round(s),0,39),z=s-k,nb=cl(k+(z>0?1:-1),0,39),same=Math.floor(nb/8)===Math.floor(k/8);let f=mix(fd[k],same?fd[nb]:0,sm(.3,.7,Math.abs(z)));const kk=((s%8)+8)%8,turn=s>0&&s<39&&kk>7;if(turn)f=0;else if(!same)f=fd[k]*(1-sm(.12,.42,Math.abs(z))*(k%39?1:0));
    const col=turn?Math.min(fd[k],fd[nb])*.62:mix(0,1,f),ph=s*Math.PI*4,rr=r*f,rho=[B[0]*Math.cos(ph),B[1]*Math.cos(ph),Math.sin(ph)];
    const node=Math.exp(-((z*rh/ (lay.nar?5:6.5))**2)),thin=lay.nar?1.9:2.5,rad=thin+(1-f)*node*(lay.nar?2.4:3.6),e=Math.min(1,Math.min(i,M-1-i)/14);
    const sw=(1-f)*(lay.nar?1.6:3)*Math.sin(s*1.9);
    S.put([p[0]+rho[0]*rr+B[0]*sw-W/2,-(p[1]+rho[1]*rr+B[1]*sw-H/2),rho[2]*rr],[rho[0],-rho[1],rho[2]],mix(rad,r*.60,f)*e,mix(rad,lay.nar?1.6:2.3,f)*e,0,col,0,rr/100)}
  eng.up(1,S.A)}
function frame(now){
  raf=0;const vh=eng.cv.clientHeight,vw=eng.cv.clientWidth,ms=last?now-last:16;last=now;const dt=Math.min(.05,ms/1000);if(play)T0+=dt;
  let best=-1,area=0;const rc=scenes.map((s,i)=>{const r=s.getBoundingClientRect(),v=Math.min(vh,r.bottom)-Math.max(0,r.top);if(v>area){area=v;best=i}return r}),mr=map.getBoundingClientRect(),mv=Math.min(vh,mr.bottom)-Math.max(0,mr.top),onMap=mv>0;
  document.body.classList.toggle('live',area>0||onMap);if(area<=0&&!onMap){last=0;return}
  if(onMap&&(mv>=area||rc[0].bottom>0)||best===0)best=-2;
  const wide=vw>1020,nar=vw<=720,ease=play?1-Math.exp(-dt*4.2):1,fov=.42,E=vh/2/Math.tan(fov/2);let moving=0;
  /* wind finished steps */
  let ch=0;for(let k=0;k<40;k++){const w=get('t'+(k+1))?1:0,d=w-fd[k];if(d){fd[k]=play&&Math.abs(d)>.003?fd[k]+d*(1-Math.exp(-dt*3.2)):w;ch=1}}if(ch){if(lay&&onMap)weave();moving=1}else if(!eng||!lay)layout();
  const i=best===-2?0:best,s=scenes[i],r=rc[i],id=+s.dataset.s,c=SC[id];
  const raw=(vh*.0-r.top)/Math.max(1,r.height-vh),want=cl(raw,-.45,1.35);if(prog[i]===null||lastS!==i&&Math.abs(want-prog[i])>.6)prog[i]=want;lastS=i;prog[i]+=(want-prog[i])*ease;if(Math.abs(want-prog[i])>.0005)moving=1;const p=prog[i];
  /* where the shape sits: beside the words, or above them on small screens */
  const rad=wide?Math.min(vh*.40,vw*.235):Math.min(vh*(nar?.225:.27),vw*.40),stick=Math.max(0,r.top)-Math.max(0,vh-r.bottom),cx=wide?vw*.70-vw/2:0,cy0=wide?vh*.02:vh*(nar?.235:.2)-(nar?6:0);
  let cen=[cx,cy0-stick*.55,0],size=rad/c.r;if(id===5)size=rad*1.5/c.r;
  const tm=T0;if(best===-2&&birth<1){birth=play?Math.min(1,birth+dt/5.2):1;moving=1}
  const fr=still||(!play&&best!==-2)?1:best===-2?(1-(1-birth)**1.7):c.f(p),X=pose(c.y(still?.5:p,tm),c.x(still?.6:p,tm),c.z(p,tm),size,cen);
  const part=new Float32Array(32);
  if(id===2){const k=still?1:sm(.12,.62,p);part.set([Math.sin(k*3)*4*(1-k),(1-k)*34,(1-k)*9,0],4)}
  if(id===4)for(let k=0;k<6;k++){const z=((k/6+tm*.045)%1);part.set([0,mix(34,-34,z),0,0],4+k*4)}
  if(id===7){const k=still?0:1-sm(.1,.62,p),D=[[-1,.75,.3],[1,.75,-.3],[-1,-.75,-.3],[1,-.75,.3]];D.forEach((d,j)=>part.set(d.map(v=>v*k*13).concat(0),4+j*4))}
  let mk=0,XB=X,bg=fogs[i],pr=rad;
  if(best===-2){const k=cl(1-mr.top/(vh*.92));mx=play?mx+(k-mx)*ease:k>.5?1:0;if(Math.abs(k-mx)<.0015)mx=k;else moving=1;mk=mx;
    const g=sm(.05,.95,mx),mc=[mr.left+mr.width/2-vw/2,-(mr.top+mr.height/2-vh/2),0];XB=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,mc[0],mc[1],0,1]);
    bg=fogs[0].map((x,j)=>mix(x,fogs[scenes.length][j],g));cen=cen.map((v,j)=>mix(v,mc[j]+(j===0&&wide?vw*.14:0),g));pr=mix(rad,Math.max(lay.W*(wide?.36:.55),lay.H*.55),g);
    nums.style.opacity=$('#heads').style.opacity=sm(.8,1,mx);nums.style.visibility=mx<.8?'hidden':''}
  const eye=[0,0,E],n=E*.2,f=E*3,P=new Float32Array([E/(vw/2),0,0,0,0,E/(vh/2),0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]),VP=mul(P,new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,-E,1]));
  /* the key light, up and to the left, sees the shape and the wall behind it */
  const Lk=V3.n([-.42,.72,.62]),lx=V3.n(V3.x([0,1,0],Lk)),ly=V3.x(Lk,lx),lr=pr*1.75,LV=new Float32Array([lx[0],ly[0],Lk[0],0,lx[1],ly[1],Lk[1],0,lx[2],ly[2],Lk[2],0,-V3.d(lx,cen),-V3.d(ly,cen),-V3.d(Lk,cen),1]),LP=mul(new Float32Array([1/lr,0,0,0,0,1/lr,0,0,0,0,-1/(lr*2),0,0,0,0,1]),LV);
  const[dm,taps]=QL[q],dpr=Math.min(devicePixelRatio||1,2)<dm?(devicePixelRatio||1)*(q===0&&devicePixelRatio<1.3?1.4:1):dm;
  eng.draw({SA:mk>=1?1:id,SB:1,XA:mk>=1?XB:X,XB,mixk:mk>=1?0:mk,FA:mk>=1?[1,.5,1,0]:[fr,c.sp||.6,rad*.92,c.hide||0],FB:[1,1,1,0],CA:cen,CB:cen,T:tm,part,VP,LP,eye,bg,glow,Lk,dark,Rp:pr,flat_:mk,srad:.011*rad/pr*mix(1,.45,mk),hv:[vw/2,vh/2],wall:-pr*1.15,shk:taps?(mk>0?mix(.9,.55,mk):.9):0,taps,dpr,dots:(fr<1&&!still&&mk<.4)?(q>2?900:2600):0,w:Math.max(2,Math.round(vw*dpr)),h:Math.max(2,Math.round(vh*dpr))});
  if(play&&warmed&&ms<1500){slow=ms>27?slow+(ms>120?6:1):Math.max(0,slow-.5);if(slow>24&&q<QL.length-1){q++;slow=0}else if(slow>60&&ms>70){slow=0;$('#motion').click()}}
  stat.f=(stat.f||0)+1;stat.q=q;stat.ms=mix(stat.ms||ms,ms,.05);
  if(play||settle-->0)go()}
const go=()=>{if(!raf&&eng&&!document.hidden)raf=requestAnimationFrame(frame)};

nums.innerHTML=Q.slice(1).map((s,i)=>`<button type="button" data-n="${i+1}"><b>${i+1}</b><span>${s[0]}</span></button>`).join('');
$('#heads').innerHTML=PH.map(p=>`<span>${p.n}</span>`).join('');
$$('#beads button').forEach(b=>{b.onclick=()=>show(+b.dataset.n,true)});
if(eng){
  readFog();for(let k=0;k<40;k++)fd[k]=get('t'+(k+1))?1:0;eng.need(0);layout();
  addEventListener('scroll',go,{passive:true});new ResizeObserver(()=>{layout();settle=2;go()}).observe(map);addEventListener('resize',()=>{layout();settle=2;go()});document.addEventListener('visibilitychange',()=>{last=0;go()});document.fonts?.ready.then(()=>{layout();go()});
  const re=()=>{readFog();settle=2;go()};matchMedia('(prefers-color-scheme:dark)').addEventListener('change',re);new MutationObserver(re).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  eng.cv.addEventListener('webglcontextlost',e=>{e.preventDefault();document.body.classList.add('nogl')});
  const mb=$('#motion'),lab=()=>{mb.innerHTML=`<svg viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" d="${play?'M5 3h4v14H5zM11 3h4v14h-4z':'M5 2.500 17 10 5 17.500z'}"/></svg><span>${play?'Pause motion':'Play motion'}</span>`};lab();mb.onclick=()=>{play=!play;last=0;settle=30;lab();go()};
  const left=[2,3,4,5,6,7],warm=()=>{if(left.length){eng.need(left.shift());setTimeout(warm,120)}else warmed=true};setTimeout(warm,700);
  go()
}else document.body.classList.add('nogl');
