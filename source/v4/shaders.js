/* ---------- the renderer: a glass protein with its ribbon inside, clouds, silk and a camera ---------- */
const M=4096,RING=12,TWD=1024,RW=M/TWD,VN=88,SP=1500;
const LIB=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler3D;
uniform sampler2D D;uniform int SA,SB;uniform mat4 XA,XB;uniform vec4 FA;uniform vec3 CA;uniform float mixk,T;uniform vec4 part[8];uniform mat4 VP;
const int M=${M};
vec4 F(int s,int g,int i){return texelFetch(D,ivec2(i&${TWD-1},s*${RW*3}+g*${RW}+(i>>10)),0);}
/* a slow, loose thread: where every piece starts before it finds its place */
vec3 loose(float s,float sd){return vec3(sin(s*31.+sd+T*.21)+.55*sin(s*67.+1.3*sd-T*.17),cos(s*27.+2.1*sd+T*.19)+.55*sin(s*59.+sd+T*.23),sin(s*37.+.7*sd-T*.16)+.5*cos(s*71.+sd))*.52;}
float sm(float x){x=clamp(x,0.,1.);return x*x*x*(x*(x*6.-15.)+10.);}
/* FA: front, spread, size of the loose thread in px, hide what is not made yet */
float ready(vec4 f,float u){return u<0.?sm((f.x-.75)*4.):sm((f.x*(1.+f.y)-u)/f.y);}
vec3 place(int s,mat4 X,vec4 f,vec3 c,int i,float u,int pt){
  vec3 p=F(s,0,i).xyz;vec4 o=part[pt];p=p*(1.-o.w)+o.xyz;vec3 q=(X*vec4(p,1.)).xyz;if(u<0.)return q;float k=ready(f,u);
  if(k<1.){float z=float(i)/float(M);q=mix(c+loose(z,float(s)*2.)*f.z,q,k);}return q;}
vec3 hue(float v){vec3 a=vec3(1.,.30,.06),b=vec3(1.,.58,.16),c=vec3(.10,.66,1.),d=vec3(.03,.20,1.);return v<.33?mix(a,b,v/.33):v<.6?mix(b,c,smoothstep(.33,.6,v)):mix(c,d,smoothstep(.6,1.,v));}
vec3 tone(float t,float l){vec3 c=t<.5?vec3(.03,.20,1.):t<1.5?vec3(.25,.13,1.):t<2.5?vec3(.01,.48,.82):t<3.5?vec3(1.,.27,.04):t<4.5?vec3(1.,.58,.14):vec3(.45,.95,1.);return t<2.5?mix(c,vec3(.12,.72,1.),l):c;}
`;
const VS=LIB+`
out vec3 vN,vP,vC;out float vI,vE;
void main(){
  int i=gl_VertexID/${RING},j=gl_VertexID-i*${RING};float a=6.2831853*float(j)/float(${RING});
  int i0=max(i-1,0),i2=min(i+1,M-1);vec4 t=F(SA,2,i),n=F(SA,1,i);int pt=int(t.z+.5);
  vec3 p0=place(SA,XA,FA,CA,i0,t.w,pt),p=place(SA,XA,FA,CA,i,t.w,pt),p2=place(SA,XA,FA,CA,i2,t.w,pt),N=mat3(XA)*n.xyz;
  float sc=length(XA[0].xyz),k=ready(FA,t.w),w=F(SA,0,i).w*sc,h=n.w*sc,w0=F(SA,0,i0).w*sc,w2=F(SA,0,i2).w*sc;bool ball=t.x>2.5&&w>0.;
  if(ball){float b=1.-part[pt].w;w*=b;h*=b;w0*=b;w2*=b;}
  float thin=.34*sc;if(w>0.&&t.w>=0.){float e=smoothstep(.45,1.,k);w=mix(min(w,thin),w,e);h=mix(min(h,thin),h,e);w0=mix(min(w0,thin),w0,e);w2=mix(min(w2,thin),w2,e);}
  float hid=mix(1.,smoothstep(.3,.75,k),t.w<0.?1.:FA.w);w*=hid;h*=hid;
  vec3 C=SA==1?hue(t.y*.98):mix(hue(min(k*1.02,1.)),tone(t.x,t.y),smoothstep(.75,1.,k));
  if(mixk>0.){
    vec4 tb=F(SB,2,i),nb=F(SB,1,i);float g=clamp(sm(mixk*1.55-t.w*.55),0.,1.);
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
/* a studio to reflect: one big cool lamp, a warm strip behind, a cyan strip below */
const ENV=`
float lamp(vec3 d,vec3 n,vec3 u,vec2 h,float r){float z=dot(d,n);if(z<.02)return 0.;vec3 v=cross(n,u);vec2 q=abs(vec2(dot(d,u),dot(d,v))/z)-h;float e=.05+r*1.3;return smoothstep(e,-e*.4,q.x)*smoothstep(e,-e*.4,q.y)/(1.+r*2.2);}
vec3 env(vec3 d,float r){
  vec3 c=mix(vec3(.004,.008,.03),vec3(.03,.10,.30),smoothstep(-.7,1.,d.y));
  c+=vec3(6.,6.8,8.)*lamp(d,normalize(vec3(-.55,.72,.48)),normalize(vec3(.80,.60,.02)),vec2(.42,.26),r);
  c+=vec3(6.5,2.1,.5)*lamp(d,normalize(vec3(.92,.12,-.30)),normalize(vec3(.12,1.,.1)),vec2(1.1,.13),r);
  c+=vec3(.3,2.4,4.6)*lamp(d,normalize(vec3(-.35,-.90,.25)),normalize(vec3(1.,-.3,.1)),vec2(1.2,.12),r);
  c+=vec3(1.6,2.,3.)*lamp(d,normalize(vec3(.3,.35,.95)),normalize(vec3(1.,0.,-.3)),vec2(.05,.6),r);
  return c;}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}`;
const HEAD=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler3D;out vec4 o;uniform vec3 eye;`;
const FS=HEAD+`in vec3 vN,vP,vC;in float vI,vE;uniform sampler2D Z;uniform sampler3D V;uniform mat4 LP,XI;uniform vec3 Lk,CA;uniform float Rp,VR,aoK,emi;uniform int taps;${ENV}
float shade(vec3 w){if(taps<1)return 1.;vec3 s=(LP*vec4(w,1.)).xyz*.5+.5;if(s.x<0.||s.y<0.||s.x>1.||s.y>1.||s.z>1.)return 1.;vec2 ed=min(s.xy,1.-s.xy);float far=smoothstep(0.,.12,min(min(ed.x,ed.y),1.-s.z)),r=0.,a=ign(gl_FragCoord.xy)*6.2831;
  for(int i=0;i<taps;i++){float f=(float(i)+.5)/float(taps),q=a+float(i)*2.3999632;r+=smoothstep(-.0012,.0012,texture(Z,s.xy+vec2(cos(q),sin(q))*sqrt(f)*.010).r-s.z+.0016);}
  return mix(1.,r/float(taps),far);}
void main(){
  vec3 N=normalize(vN),W=normalize(eye-vP);if(dot(N,W)<0.)N=-N;float nv=max(dot(N,W),0.),nl=dot(N,Lk),sh=shade(vP+N*2.5);
  vec3 c=vC;c=mix(c,mix(c,vec3(.5,.85,1.),.35),smoothstep(-.1,-.5,vI)*step(vE,2.5));
  float ao=1.;if(aoK>0.){vec3 l=(XI*vec4(vP,1.)).xyz+mat3(XI)*N/length(XI[0].xyz)*3.2;ao=1.-aoK*smoothstep(.35,1.5,texture(V,l/(2.*VR)+.5).r);}
  float wr=clamp((nl+.35)/1.35,0.,1.);vec3 r=c*(vec3(1.34,1.28,1.25)*wr*wr*mix(.16,1.,sh)+vec3(.15,.22,.50)*(N.y*.5+.6)*ao);
  r+=c*emi*(.55+1.3*pow(1.-nv,2.))*mix(.6,1.,ao);
  float fr=.05+.95*pow(1.-nv,5.);r+=env(reflect(-W,N),.16)*fr*.7*mix(.35,1.,sh)*ao;
  if(vE>2.5)r=r*.6+c*(vE>4.5?vec3(.35,.95,1.25):vec3(1.5));
  float z=clamp((CA.z-vP.z)/(Rp*1.2),0.,1.);r*=1.-.62*z;
  o=vec4(r,(eye.z-vP.z)/eye.z);}`;
const QV=`#version 300 es
out vec2 u;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);u=p;gl_Position=vec4(p,0.,1.);}`;
/* clouds behind the protein, lit from the upper left */
const NF=HEAD+`in vec2 u;uniform sampler3D NO;uniform vec2 hv;uniform vec3 CA;uniform float T,Rp,fogk;uniform int steps;${ENV}
float cl(vec3 p){vec3 w=vec3(texture(NO,p*.35+T*.0022).r,texture(NO,p*.35+.37).r,texture(NO,p*.35+.71-T*.0018).r)-.5;p+=w*.34;return texture(NO,p).r*.52+texture(NO,p*2.13+.2).r*.27+texture(NO,p*4.31+.6).r*.14+texture(NO,p*8.9+.1).r*.07;}
void main(){
  vec3 d=normalize(vec3(u*hv,-eye.z)),c=vec3(0.);float tr=1.,j=ign(gl_FragCoord.xy);int n=max(steps/3,10);
  for(int i=0;i<n;i++){float s=(float(i)+j)/float(n),z=mix(Rp*1.6,-Rp*5.5,s);vec3 p=eye+d*((eye.z-z)/-d.z),q=(p-CA)/Rp;
    float e=smoothstep(.50,.84,cl(q*.105+vec3(0.,T*.0016,T*.0024))+.03*exp(-dot(q.xy,q.xy)*.35));e*=smoothstep(0.,.18,s);
    float l=exp(-length(q-vec3(-1.7,1.5,-1.4))*.62),w=exp(-length(q-vec3(1.9,-1.1,-1.7))*.95);
    vec3 col=vec3(.0022,.006,.024)+vec3(.05,.27,.80)*l*l*1.15+vec3(1.1,.26,.04)*w*w*1.5+vec3(.10,.03,.34)*exp(-abs(q.y+.4)*1.2)*.045;
    float a=1.-exp(-e*9./float(n)*fogk*2.2);c+=tr*a*col;tr*=1.-a;}
  c+=tr*mix(vec3(.0009,.0018,.0065),vec3(.002,.006,.022),exp(-dot(u,u)*.9));o=vec4(c,3.);}`;
/* light through glass: walk along each ray, bend what is behind, take some colour, add reflections */
const GF=HEAD+`in vec2 u;uniform sampler2D S;uniform sampler3D V;uniform mat4 XI,XA;uniform vec2 hv;uniform float VR,iso,amt;uniform int steps;uniform vec3 Lk;${ENV}
float den(vec3 p){return texture(V,p/(2.*VR)+.5).r;}
vec3 grad(vec3 p){float e=VR*.021;return vec3(den(p+vec3(e,0.,0.))-den(p-vec3(e,0.,0.)),den(p+vec3(0.,e,0.))-den(p-vec3(0.,e,0.)),den(p+vec3(0.,0.,e))-den(p-vec3(0.,0.,e)));}
void main(){
  vec2 uv=u*.5+.5;vec4 s=texture(S,uv);o=s;if(amt<=0.)return;
  vec3 rd=normalize(vec3(u*hv,-eye.z)),a=(XI*vec4(eye,1.)).xyz,d=mat3(XI)*rd;float ls=length(d);d/=ls;
  float b=dot(a,d),q=b*b-dot(a,a)+VR*VR;if(q<0.)return;q=sqrt(q);float t0=-b-q,t1=-b+q,tz=s.a*eye.z/-rd.z*ls;
  float st=(t1-t0)/float(steps),t=t0+st*(.4+.2*ign(gl_FragCoord.xy)),th=0.,hit=-1.,pd=0.,co=0.;t1=min(t1,tz);
  for(int i=0;i<steps;i++){if(t>t1)break;float e=den(a+d*t);if(hit<0.&&e>iso){hit=t-st*clamp((e-iso)/max(e-pd,1e-3),0.,1.);}float in_=smoothstep(iso-.22,iso+.22,e);th+=st*in_;co+=min(max(e-iso,0.),1.2)*st;pd=e;t+=st;}
  if(hit<0.)return;
  vec3 hp=a+d*hit,N=normalize(mat3(XA)*-grad(hp)),W=-rd;float nv=clamp(dot(N,W),0.,1.),fr=.035+.965*pow(1.-nv,4.2);
  float px=length(XA[0].xyz);vec2 off=-N.xy*(1.-nv*.55)*min(th,16.)*px*.30/hv*.5;
  vec3 bk=vec3(texture(S,uv+off*.90).r,texture(S,uv+off).g,texture(S,uv+off*1.12).b);
  vec3 ab=exp(-th*vec3(.050,.017,.006));float nl=dot(N,Lk);
  vec3 c=bk*ab*1.08;
  c+=vec3(.004,.030,.115)*(1.-exp(-th*.060))*(.30+.9*clamp(nl*.5+.5,0.,1.))+vec3(.02,.10,.26)*co*.004;
  vec3 rf=env(reflect(rd,N),.02);c+=rf/(1.+dot(rf,vec3(.12)))*fr;
  vec3 film=.5+.5*cos(6.2832*(vec3(.02,.34,.66)+nv*1.35+hp.y*.012));c+=film*vec3(.45,.75,1.)*pow(1.-nv,2.8)*.50;
  c+=vec3(.10,.45,1.)*pow(1.-nv,3.)*.55;
  float hz=(eye.z-(eye+rd*hit/ls).z)/eye.z;o=vec4(mix(s.rgb,c,amt),s.a>2.?mix(s.a,hz,step(.5,amt)):s.a);}`;
/* particles: half of them build the protein's skin out of noise, half flow round it as silk */
const PV=LIB+`
uniform sampler2D P;uniform int NA;uniform vec3 eye;uniform float dpr,show,Rp,ka,kb;out vec4 v;flat out float vz;uint sd;
float R(){sd=sd*747796405u+2891336453u;uint w=((sd>>((sd>>28u)+4u))^sd)*277803737u;return float((w>>22u)^w)/4294967296.;}
float hb(int b,uint k){sd=uint(b)*7919u+k*104729u;R();return R();}
void main(){
  vec3 p,c;float a,s0=1.;int id=gl_VertexID;
  if(id<NA){
    sd=uint(id)*3u+11u;R();vec4 sp=texelFetch(P,ivec2(id&255,(id>>8)&255),0);float h=R();
    vec3 g=vec3(R()+R()+R()-1.5,R()+R()+R()-1.5,R()+R()+R()-1.5)*Rp*1.25;float r=length(g)/Rp,w=T*.05*(1.3-min(r,1.))+r*1.1,cw=cos(w),sw=sin(w);g.xz=mat2(cw,sw,-sw,cw)*g.xz;
    g+=Rp*.13*vec3(sin(g.y/Rp*3.+T*.10),cos(g.z/Rp*3.2+T*.08),sin(g.x/Rp*2.8-T*.09));
    float k=sm(FA.x*1.75-h*.75);vec3 q=(XA*vec4(sp.xyz,1.)).xyz;float e=sin(3.14159*k)*Rp*.30,f=h*6.2832+k*3.;
    p=mix(CA+g,q,k)+e*vec3(cos(f),.5*sin(f*1.3),sin(f));c=mix(hue(.10+k*.86),vec3(.35,.75,1.),k*.5);a=ka*mix(.30,.10,k)*(.35+R());s0=mix(1.5,1.,k);
  }else{
    int m=id-NA,st=m/${SP},b=st/46;float j=float(st%46)/45.-.5;sd=uint(id);float s=(float(m-st*${SP})+R())/${SP}.;
    float h1=hb(b,1u),h2=hb(b,2u),h3=hb(b,3u),h4=hb(b,4u),t=T*.045,q=h1*6.2832,th=q+s*(2.3+2.4*h2)+t*(.7+h3);
    float rr=Rp*(1.22+.95*h2+.26*sin(s*4.1+q*3.+t*2.)+j*(.30+.20*sin(s*3.1+q*5.+t*1.4))),y=Rp*((h3-.5)*1.9+.40*sin(s*3.3+q*2.+t*1.7)+j*(.10+.34*cos(s*4.7+q+t*1.9)));
    p=vec3(cos(th)*rr,y,sin(th)*rr);float w=(h4-.5)*1.7,cw=cos(w),sw=sin(w);p.xy=mat2(cw,sw,-sw,cw)*p.xy;p+=CA;
    float sig=fract(s*.55-T*.028+h1)-.5;sig=exp(-sig*sig*70.);a=kb*pow(sin(3.14159*s),1.4)*(.055+.42*sig)*(1.-1.1*abs(j));
    c=h4>.74?vec3(1.,.36,.07):mix(vec3(.05,.34,1.),vec3(.16,.85,1.),h2);c=mix(c,vec3(1.,.95,.9),sig*.30);}
  vz=(eye.z-p.z)/eye.z;float co=abs(p.z-CA.z)/Rp,z=s0*(1.15+co*co*1.5)*dpr;a*=s0*1.32/(1.15+co*co*1.5);gl_Position=VP*vec4(p,1.);gl_PointSize=clamp(z,1.,9.*dpr);
  v=vec4(c,a*show);if(v.a<.0015||vz<.15)gl_Position=vec4(2.,2.,2.,1.);}`;
const PF=`#version 300 es
precision highp float;precision highp sampler2D;in vec4 v;flat in float vz;uniform sampler2D S;out vec4 o;void main(){if(texelFetch(S,ivec2(gl_FragCoord.xy),0).a<vz-.004)discard;float r=length(gl_PointCoord-.5)*2.;o=vec4(v.rgb*v.a*smoothstep(1.,.2,r),0.);}`;
/* the camera: focus, glow, shafts of light, film response */
const CF=`#version 300 es
precision highp float;precision highp sampler2D;in vec2 u;out vec4 o;uniform sampler2D S;`;
const DN=CF+`uniform vec2 px;void main(){vec2 c=u*.5+.5;vec3 r=texture(S,c).rgb*.25;for(int i=0;i<4;i++){vec2 d=vec2(i&1,i>>1)*2.-1.;r+=texture(S,c+d*px).rgb*.125+texture(S,c+vec2(i<2?d.x*2.:0.,i<2?0.:d.x*2.)*px).rgb*.0625;}o=vec4(min(r,vec3(24.)),1.);}`;
const UPF=CF+`uniform vec2 px;uniform float k;void main(){vec2 c=u*.5+.5;vec3 r=texture(S,c).rgb*4.;for(int i=0;i<4;i++){vec2 d=vec2(i&1,i>>1)*2.-1.;r+=texture(S,c+d*px).rgb+texture(S,c+vec2(i<2?d.x:0.,i<2?0.:d.x)*px).rgb*2.;}o=vec4(r/16.,k);}`;
const BF=CF+`uniform vec2 px;uniform float focus,ap;uniform int taps;float coc(float a){return clamp(abs(a-focus)*ap,0.,1.)*step(a,2.);}
vec4 at(vec2 c){ivec2 z=textureSize(S,0);return texelFetch(S,clamp(ivec2(c*vec2(z)),ivec2(0),z-1),0);}
void main(){vec2 c=u*.5+.5;vec4 m=at(c);float k=coc(m.a),R=11.;vec3 r=m.rgb;float w=1.,mx=k;for(int i=1;i<30;i++){float f=sqrt(float(i)/30.),q=float(i)*2.3999632;vec4 s=at(c+vec2(cos(q),sin(q))*f*R*px);float e=coc(s.a),g=smoothstep(f-.15,f+.15,e);r+=min(s.rgb,vec3(14.))*g;w+=g;mx=max(mx,e*g);}o=vec4(r/w,mx);}`;
const EF=CF+`uniform sampler2D H,B0,B1;uniform float read,T,bl,expo;uniform vec2 sun;uniform vec4 mask;${ENV.slice(ENV.indexOf('float ign'))}
vec3 aces(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 c=u*.5+.5,e=(c-.5)*dot(u,u)*.0022*(1.-read);vec3 r=vec3(texture(S,c+e).r,texture(S,c).g,texture(S,c-e).b);vec4 h=texture(H,c);r=mix(r,h.rgb,smoothstep(.12,.6,h.a));
  vec3 b=texture(B0,c).rgb;r=mix(r,b*.35+texture(B1,c).rgb*.65,read)+b*bl*(1.-read);
  vec3 g=vec3(0.);vec2 d=(sun-c)/26.,q=c+d*ign(gl_FragCoord.xy);float w=1.;for(int i=0;i<26;i++){g+=texture(B1,q).rgb*w;q+=d;w*=.93;}r+=max(g/13.-.05,0.)*vec3(.55,.8,1.)*.34*(1.-read);
  float m=mask.x*(1.-smoothstep(mask.y,mask.z,mix(c.x,1.-c.y,mask.w)));if(mask.w>.5)m=mask.x*smoothstep(mask.y,mask.z,1.-c.y);r*=1.-m;
  r*=(1.-.30*dot(u,u)*.5)*expo;r=mix(r,r*.42/(1.+4.2*max(r.r,max(r.g,r.b))),read);r=pow(aces(r),vec3(1./2.2));o=vec4(r+(ign(gl_FragCoord.xy)-.5)/200.,1.);}`;
