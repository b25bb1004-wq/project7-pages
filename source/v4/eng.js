/* a 3D map of how crowded each spot is, and points on its skin */
function volume(A){
  let R=0;for(let i=0;i<M;i++)if(A[i*4+3]>0&&A[(2*M+i)*4]<2.5)R=Math.max(R,Math.hypot(A[i*4],A[i*4+1],A[i*4+2]));R+=6;
  const V=new Float32Array(VN**3),s=VN/(2*R),K=6.1*s,g=3;
  for(let i=0;i+g<M;i+=g){if(!(A[i*4+3]>0)||A[(2*M+i)*4]>2.5)continue;const w=Math.min(1,Math.hypot(A[i*4]-A[(i+g)*4],A[i*4+1]-A[(i+g)*4+1],A[i*4+2]-A[(i+g)*4+2])/2.9),c=[0,1,2].map(j=>(A[i*4+j]+R)*s-.5);
    for(let z=Math.max(0,Math.ceil(c[2]-K));z<=Math.min(VN-1,c[2]+K);z++)for(let y=Math.max(0,Math.ceil(c[1]-K));y<=Math.min(VN-1,c[1]+K);y++){const e=((z-c[2])**2+(y-c[1])**2)/(K*K);if(e>=1)continue;const h=Math.sqrt(1-e)*K,o=(z*VN+y)*VN;for(let x=Math.max(0,Math.ceil(c[0]-h));x<=Math.min(VN-1,c[0]+h);x++){const f=1-e-((x-c[0])/K)**2;V[o+x]+=f*f*w}}}
  const P=new Float32Array(65536*4),at=(x,y,z)=>{x=(x+R)*s-.5;y=(y+R)*s-.5;z=(z+R)*s-.5;const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z);if(a<0||b<0||c<0||a>VN-2||b>VN-2||c>VN-2)return 0;x-=a;y-=b;z-=c;const o=(c*VN+b)*VN+a,L=q=>V[q]*(1-x)+V[q+1]*x,F=q=>L(q)*(1-y)+L(q+VN)*y;return F(o)*(1-z)+F(o+VN*VN)*z};
  for(let n=0;n<65536;n++){let i=0;do i=Math.floor(Math.random()*M);while(!(A[i*4+3]>0)||A[(2*M+i)*4]>2.5);const u=Math.random()*2-1,f=Math.random()*6.2832,q=Math.sqrt(1-u*u),d=[q*Math.cos(f),u,q*Math.sin(f)],p=[A[i*4],A[i*4+1],A[i*4+2]];let h=0;for(;h<26&&at(p[0]+d[0]*h,p[1]+d[1]*h,p[2]+d[2]*h)>ISO;h+=1.5);let l=Math.max(0,h-1.5);for(let k=0;k<5;k++){const m=(l+h)/2;at(p[0]+d[0]*m,p[1]+d[1]*m,p[2]+d[2]*m)>ISO?l=m:h=m}P.set([p[0]+d[0]*l,p[1]+d[1]*l,p[2]+d[2]*l],n*4)}
  return{V,R,P}}
const ISO=.62;
const eng=(()=>{
  const cv=$('#gl'),gl=cv&&cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl||!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float')))return null;
  const info=gl.getExtension('WEBGL_debug_renderer_info'),name=info?String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)):'';
  const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS)&&!gl.isContextLost())console.error(gl.getShaderInfoLog(x));gl.attachShader(p,x)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)){console.error(gl.getProgramInfoLog(p));return null}
    const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name.replace('[0]','')]=[gl.getUniformLocation(p,a.name),a.type]}return{p,u}};
  const G={ribbon:prog(VS,FS),shadow:prog(VS,`#version 300 es
precision highp float;in vec3 vN,vP,vC;in float vI,vE;void main(){}`),cloud:prog(QV,NF),glass:prog(QV,GF),dust:prog(PV,PF),down:prog(QV,DN),up:prog(QV,UPF),blur:prog(QV,BF),end:prog(QV,EF)};if(Object.values(G).some(p=>!p))return null;
  const par=(t,f,w=gl.CLAMP_TO_EDGE)=>{for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,f],[gl.TEXTURE_MAG_FILTER,f],[gl.TEXTURE_WRAP_S,w],[gl.TEXTURE_WRAP_T,w]])gl.texParameteri(t,a,b);if(t===gl.TEXTURE_3D)gl.texParameteri(t,gl.TEXTURE_WRAP_R,w)};
  const tex=(f,w,h,k)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,f,w,h);par(gl.TEXTURE_2D,k);return t},fbo=t=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return f};
  gl.activeTexture(gl.TEXTURE0);const shapes=tex(gl.RGBA32F,TWD,RW*3*MAKE.length,gl.NEAREST);
  const Zs=1536,zt=tex(gl.DEPTH_COMPONENT24,Zs,Zs,gl.NEAREST),zf=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,zf);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,zt,0);gl.drawBuffers([gl.NONE]);
  const v3=(n,f,a,w)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_3D,t);gl.texImage3D(gl.TEXTURE_3D,0,f,n,n,n,0,gl.RED,f===gl.R8?gl.UNSIGNED_BYTE:gl.FLOAT,a);par(gl.TEXTURE_3D,gl.LINEAR,w);return t};
  gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);const noise=v3(32,gl.R8,Uint8Array.from({length:32768},()=>Math.random()*256),gl.REPEAT);
  const I=new Uint32Array((M-1)*RING*6);let k=0;for(let i=0;i<M-1;i++)for(let j=0;j<RING;j++){const a=i*RING+j,b=i*RING+(j+1)%RING,c=a+RING,d=b+RING;I.set([a,b,c,b,d,c],k);k+=6}
  const va=gl.createVertexArray();gl.bindVertexArray(va);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW);const vb=gl.createVertexArray();
  const have={},up=(s,A)=>{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,shapes);gl.texSubImage2D(gl.TEXTURE_2D,0,0,s*RW*3,TWD,RW*3,gl.RGBA,gl.FLOAT,A);have[s]=have[s]||{}};
  const need=s=>{if(have[s])return have[s];const A=MAKE[s]().A;up(s,A);if(s===1)return have[s];const q=volume(A),h=have[s];h.R=q.R;h.V=v3(VN,gl.R16F,q.V,gl.CLAMP_TO_EDGE);h.P=tex(gl.RGBA32F,256,256,gl.NEAREST);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,256,256,gl.RGBA,gl.FLOAT,q.P);return h};
  const set=(P,o)=>{gl.useProgram(P.p);for(const n in P.u){const v=o[n],[l,t]=P.u[n];if(v===undefined)continue;if(typeof v==='number')t===gl.FLOAT?gl.uniform1f(l,v):gl.uniform1i(l,v);else if(n==='part')gl.uniform4fv(l,v);else if(v.length===16)gl.uniformMatrix4fv(l,false,v);else if(v.length===4)gl.uniform4fv(l,v);else if(v.length===3)gl.uniform3fv(l,v);else gl.uniform2fv(l,v)}};
  const bind=(u,t,d)=>{gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(d||gl.TEXTURE_2D,t)},quad=(P,o,f,w,h)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.viewport(0,0,w,h);set(P,o);gl.drawArrays(gl.TRIANGLES,0,3)};
  /* picture buffers, made again when the window changes */
  let B=null;const most=Math.max(0,...(gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES)||[]));
  const buffers=(w,h,ms)=>{ms=Math.min(ms,most);if(B&&B.w===w&&B.h===h&&B.ms===ms)return B;
    if(B){B.t.forEach(t=>gl.deleteTexture(t));B.f.forEach(f=>gl.deleteFramebuffer(f));B.r.forEach(r=>gl.deleteRenderbuffer(r))}
    B={w,h,ms,t:[],f:[],r:[]};const mk=(a,b)=>{const t=tex(gl.RGBA16F,a,b,gl.LINEAR),f=fbo(t);B.t.push(t);B.f.push(f);return{t,f,w:a,h:b}},c=(v,d)=>Math.max(2,Math.ceil(v/d));gl.activeTexture(gl.TEXTURE15);
    B.a=mk(w,h);B.b=mk(w,h);B.n=mk(c(w,3),c(h,3));B.d=mk(c(w,2),c(h,2));B.m=[2,4,8,16,32,64].map(d=>mk(c(w,d),c(h,d)));
    B.s=gl.createFramebuffer();B.f.push(B.s);gl.bindFramebuffer(gl.FRAMEBUFFER,B.s);for(const[at,f]of[[gl.COLOR_ATTACHMENT0,gl.RGBA16F],[gl.DEPTH_ATTACHMENT,gl.DEPTH_COMPONENT24]]){const r=gl.createRenderbuffer();B.r.push(r);gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,ms,f,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,at,gl.RENDERBUFFER,r)}
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)console.error('picture buffer');return B};
  /* small copy pass: puts the clouds behind the ribbon */
  const copy=prog(QV,`#version 300 es
precision highp float;in vec2 u;uniform sampler2D S;out vec4 o;void main(){vec2 c=u*.5+.5,p=1./vec2(textureSize(S,0));vec3 r=vec3(0.);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++)r+=texture(S,c+vec2(x,y)*p).rgb*float((2-abs(x))*(2-abs(y)));o=vec4(r/16.,3.);}`);
  return{cv,gl,need,up,name,draw(o){
    const h=need(o.SA),g=o.vol?need(o.vol):h;if(o.mixk>0)need(o.SB);if(cv.width!==o.w||cv.height!==o.h){cv.width=o.w;cv.height=o.h}const b=buffers(o.w,o.h,o.ms);
    Object.assign(o,{D:0,Z:1,V:2,S:3,P:4,NO:6,H:5,B0:7,B1:8,VR:g.R||1});
    gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);bind(1,null);bind(3,null);bind(0,shapes);gl.bindVertexArray(va);
    if(o.taps){gl.bindFramebuffer(gl.FRAMEBUFFER,zf);gl.viewport(0,0,Zs,Zs);gl.clear(gl.DEPTH_BUFFER_BIT);set(G.shadow,{...o,VP:o.LP});gl.drawElements(gl.TRIANGLES,I.length,gl.UNSIGNED_INT,0)}
    bind(1,zt);if(g.V)bind(2,g.V,gl.TEXTURE_3D);bind(6,noise,gl.TEXTURE_3D);gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(vb);
    quad(G.cloud,o,b.n.f,b.n.w,b.n.h);bind(3,b.n.t);gl.depthMask(false);quad(copy,{S:3},b.s,o.w,o.h);
    gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.bindVertexArray(va);set(G.ribbon,o);gl.drawElements(gl.TRIANGLES,I.length,gl.UNSIGNED_INT,0);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,b.s);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,b.a.f);gl.blitFramebuffer(0,0,o.w,o.h,0,0,o.w,o.h,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(vb);
    bind(3,b.a.t);quad(G.glass,{...o,amt:g.V?o.amt:0},b.b.f,o.w,o.h);
    if(o.dust){bind(4,(g.P||h.P));gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.ONE,gl.ONE,gl.ZERO,gl.ONE);set(G.dust,o);gl.drawArrays(gl.POINTS,0,o.dust);gl.disable(gl.BLEND)}
    bind(3,b.b.t);quad(G.blur,{S:3,px:[1/o.w*2,1/o.h*2],focus:1,ap:o.ap,taps:0},b.d.f,b.d.w,b.d.h);
    let src=b.b;for(const m of b.m){bind(3,src.t);quad(G.down,{S:3,px:[1/src.w,1/src.h]},m.f,m.w,m.h);src=m}
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);for(let i=b.m.length-1;i>0;i--){const s=b.m[i],d=b.m[i-1];bind(3,s.t);quad(G.up,{S:3,px:[1/s.w,1/s.h],k:.62},d.f,d.w,d.h)}gl.disable(gl.BLEND);
    bind(3,b.b.t);bind(5,b.d.t);bind(7,b.m[0].t);bind(8,b.m[1].t);quad(G.end,o,null,o.w,o.h)}}
})();
