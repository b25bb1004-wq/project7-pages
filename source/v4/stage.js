/* ---------- one long camera shot behind the whole page ---------- */
const rooms=$$('main>section'),map=$('#steps'),MR=rooms.findIndex(e=>e.id==='map'),kind=rooms.map((e,i)=>e.classList.contains('scene')?'scene':i===MR?'map':'read'),stat=window.__stat={};
const caps=rooms.map(e=>e.querySelector('.frame .cap'));
/* a run of reading sections sits between two shapes */
const runs=rooms.map((_,i)=>{if(kind[i]!=='read')return null;let a=i,b=i;while(kind[a-1]==='read')a--;while(kind[b+1]==='read')b++;const f=k=>rooms[k]&&kind[k]==='scene'?+rooms[k].dataset.s:-1;return{a,b,prev:f(a-1),next:f(b+1)}});
const HERO=+rooms[0].dataset.s,prefer=/swiftshader|llvmpipe|basic render/i.test(eng?.name||'')?4:matchMedia('(pointer:coarse)').matches?2:/apple|intel|uhd|iris/i.test(eng?.name||'')?1:0;
const QL=[{d:2,ms:4,taps:14,steps:78,na:65536,st:12},{d:1.5,ms:4,taps:12,steps:58,na:52000,st:8},{d:1.15,ms:4,taps:10,steps:42,na:36000,st:5},{d:.9,ms:2,taps:6,steps:28,na:18000,st:2},{d:.65,ms:0,taps:0,steps:16,na:5000,st:0}];
let T0=0,last=0,raf=0,play=!still,q=prefer,slow=0,mx=0,birth=still?1:0,settle=0,warmed=false,S=null,seenMap=false,odd=0,lastY=-1,px=0,py=0,ptr=[0,0];
if(matchMedia('(hover:hover)').matches&&!still)addEventListener('pointermove',e=>{ptr=[e.clientX/innerWidth*2-1,e.clientY/innerHeight*2-1]},{passive:true});
const inv=X=>{const s=X[0]*X[0]+X[1]*X[1]+X[2]*X[2],r=[X[0],X[4],X[8],0,X[1],X[5],X[9],0,X[2],X[6],X[10],0,0,0,0,1].map(v=>v/s);r[15]=1;for(let j=0;j<3;j++)r[12+j]=-(r[j]*X[12]+r[4+j]*X[13]+r[8+j]*X[14]);return new Float32Array(r)};
function frame(now){
  raf=0;const vh=eng.cv.clientHeight,vw=eng.cv.clientWidth,ms=last?now-last:16;last=now;const dt=Math.min(.05,ms/1000);if(play)T0+=dt;
  const tm=T0,wide=vw>1020,nar=vw<=720,rc=rooms.map(e=>e.getBoundingClientRect()),mid=vh*.5,eas=k=>play?1-Math.exp(-dt*k):1;
  let i=rc.findIndex(r=>r.bottom>mid);if(i<0)i=rooms.length-1;
  let rv=rc[rc.length-1].bottom<vh?1-Math.max(0,rc[rc.length-1].bottom)/vh:0;rc.forEach((r,k)=>{if(kind[k]==='read')rv+=Math.max(0,Math.min(vh,r.bottom)-Math.max(0,r.top))/vh});
  const r=rc[i],run=runs[i],mr=MR<0?null:rc[MR],onMap=!!mr&&mr.top<vh&&mr.bottom>0;
  if(typeof wind==='function')wind(dt,onMap);
  /* the thread of forty steps takes over from the first shape */
  if(onMap){const k=still?(mr.top<vh*.5?1:0):cl(1-mr.top/(vh*.92));mx=play&&seenMap?mx+(k-mx)*eas(4.2):k;if(Math.abs(k-mx)<.0015)mx=k}else mx=0;seenMap=onMap||rc[0].bottom>0;
  /* what the camera should be looking at */
  let id,p,f,g=0;const cr=caps.map(e=>e&&e.getBoundingClientRect()).filter(b=>b&&b.bottom>0&&b.top<vh),live=cr.length?Math.min(...cr.map(b=>b.top)):vh,vis=cr.length?Math.max(...cr.map(b=>sm(0,.25*vh,b.bottom))):0;
  if(kind[i]==='scene'){id=+rooms[i].dataset.s;p=i?cl(-r.top/Math.max(1,r.height-vh),-.4,1.4):-r.top/vh;f=i?SC[id].f(p):1}
  else if(run){g=cl((mid-rc[run.a].top)/(rc[run.b].bottom-rc[run.a].top));const old=run.prev>=0&&(g<.62||run.next<0);id=old?run.prev:run.next;p=old?1.36+g*.9:-.36-(1-g)*.9;f=run.prev<0?sm(.03,.12,g)*(1-sm(.7,.9,g)):run.next<0?1:old?1-sm(.42,.6,g):0}
  if(!run&&kind[i]==='map'||onMap&&mx>0){id=HERO;p=1;f=1}
  if(still)f=1;const c=SC[id],rd=sm(.08,.55,rv),cap=caps[i],ct=!wide&&cap?cap.offsetTop:vh*(nar?.58:.68),room=Math.max(0,ct-62),rad=wide?Math.min(vh*.41,vw*.24):Math.max(vh*.13,Math.min(vh*(nar?.235:.27),vw*.42,room*.49)),sd=i%4<2?1:-1;
  const cx=wide?vw*.205:0,cy=wide?0:vh/2-(62+Math.max(ct,62+rad*2))/2,to=[mix(cx,wide?vw*.24*sd:0,rd),mix(cy,(.5-g)*vh*.24,rd),rad*(c.k||1)/c.r*mix(1,1.45,rd)];
  if(!S)S={id,f:0,c:to,rd,y:0};if(typeof lead==='function')lead(id,p);
  if(S.id!==id){if(S.f<.03||mx>0||still||!play){S.id=id;S.f=mx>0||still||!play?f:0}else f=0}
  if(i===0&&S.id===HERO&&birth<1&&mx===0){birth=play?Math.min(1,birth+dt/5.4):1;S.f=play?1-(1-birth)**1.8:1}else{if(tm>1||!play)birth=1;S.f+=(f-S.f)*eas(f<S.f?5:3.6);if(Math.abs(f-S.f)<.002)S.f=f}
  S.c=S.c.map((v,j)=>v+(to[j]-v)*eas(3.4));S.rd+=(rd-S.rd)*eas(7);if(Math.abs(rd-S.rd)<.003)S.rd=rd;px+=((play?ptr[0]:0)-px)*eas(1.8);py+=((play?ptr[1]:0)-py)*eas(1.8);
  /* out of focus and nothing scrolling: half the frames are enough */
  const y=scrollY,skip=play&&S.rd>.98&&y===lastY&&!settle&&(odd^=1);lastY=y;
  if(play&&warmed&&ms<1500){slow=ms>27?slow+(ms>120?5:1):Math.max(0,slow-.5);if(slow>22&&q<QL.length-1){q++;slow=0}else if(slow>60&&ms>70){slow=0;$('#motion').click()}}
  stat.f=(stat.f||0)+1;stat.q=q;stat.ms=mix(stat.ms||ms,ms,.05);stat.id=S.id;stat.fr=S.f;stat.rd=S.rd;
  if(!skip){
    const C=SC[S.id],P=S.id===id?p:1.4,Q=QL[q],fr=S.f;let cen=[S.c[0],S.c[1],0],size=S.c[2],R0=rad,XB=null;const X0=pose(C.y(still?.5:P,tm)+px*.10,C.x(still?.6:P,tm)+py*.07,C.z(P,tm),size,cen);let X=X0;
    const part=new Float32Array(32),apart=C.part?C.part(part,still?.8:P,tm,sm(.75,1,fr)):0;
    if(mx>0){const w=sm(.05,.95,mx),sr=map.getBoundingClientRect(),mc=[sr.left+sr.width/2-vw/2,-(sr.top+sr.height/2-vh/2),0];XB=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,mc[0],mc[1],0,1]);cen=cen.map((v,j)=>mix(v,mc[j]+(j===0&&wide?vw*.14:0),w));R0=mix(rad,Math.max(lay.W*(wide?.36:.55),lay.H*.55),w);
      nums.style.opacity=$('#heads').style.opacity=sm(.8,1,mx);nums.style.visibility=mx<.8?'hidden':''}
    const E=vh/2/Math.tan(.21),eye=[0,0,E],n=E*.2,fa=E*4,VP=mul(new Float32Array([E/(vw/2),0,0,0,0,E/(vh/2),0,0,0,0,(fa+n)/(n-fa),-1,0,0,2*fa*n/(n-fa),0]),new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,-E,1]));
    /* the key light, up and to the left */
    const Lk=V3.n([-.50,.72,.52]),lx=V3.n(V3.x([0,1,0],Lk)),ly=V3.x(Lk,lx),lr=Math.max(R0,rad*size*C.r/rad/(C.k||1))*1.55,LV=new Float32Array([lx[0],ly[0],Lk[0],0,lx[1],ly[1],Lk[1],0,lx[2],ly[2],Lk[2],0,-V3.d(lx,cen),-V3.d(ly,cen),-V3.d(Lk,cen),1]),LP=mul(new Float32Array([1/lr,0,0,0,0,1/lr,0,0,0,0,-1/(lr*2),0,0,0,0,1]),LV);
    const want=Math.min(devicePixelRatio||1,Q.d)*(q===0&&(devicePixelRatio||1)<1.3?1.25:1),dpr=Math.min(want,2700/Math.max(vw,vh)),thread=mx>=1,open=1-sm(0,.28,mx),glass=sm(.55,1,fr)*open*(1-apart);
    eng.draw({SA:thread?1:S.id,SB:1,XA:thread?XB:X,XB:XB||X,XI:inv(X0),mixk:thread?0:mx,FA:thread?[1,.5,1,0]:[fr,C.sp||.6,rad*.92*mix(1,1.3,S.rd),C.hide||0],CA:cen,T:tm,part,VP,LP,eye,Lk,Rp:R0,hv:[vw/2,vh/2],vol:S.id,amt:glass,iso:mix(1.5,ISO,glass),aoK:.62*glass,emi:mix(.5,.24,glass)+mx*.45,
      steps:Math.round(Q.steps*mix(1,.6,S.rd)),taps:Q.taps,ms:Q.ms,NA:Q.na,dust:thread?0:Q.na+(mx>0?0:Q.st*46*SP),show:open,ka:mix(1.15,.12,sm(.5,1,fr))*cl((rad/320)**1.4,.16,1),kb:mix(.62,.5,S.rd)*(birth<1?sm(.05,.7,birth):1)*cl((Math.min(vw,vh)/860)**1.2,.26,1),
      fogk:mix(1,.42,mx),ap:mx>0?0:2.3,read:S.rd,bl:.20*(1-mx*.3),expo:1.12,sun:[.5+cen[0]/vw-(wide?.20:.32),.98],mask:mx>0?[0,0,1,0]:wide?[.92*Math.max(1-S.rd,vis),.40,.64,0]:[.95*vis,(live-52)/vh,(live-4)/vh,1],dpr,w:Math.max(2,Math.round(vw*dpr)),h:Math.max(2,Math.round(vh*dpr))});
    stat.n=(stat.n||0)+1}
  if(play||settle-->0)go()}
const go=()=>{if(!raf&&eng&&!document.hidden)raf=requestAnimationFrame(frame)};
function start(){
  if(!eng){document.body.classList.add('nogl');return}
  eng.need(HERO);addEventListener('scroll',go,{passive:true});addEventListener('resize',()=>{settle=3;go()});document.addEventListener('visibilitychange',()=>{last=0;go()});
  eng.cv.addEventListener('webglcontextlost',e=>{e.preventDefault();play=false;document.body.classList.add('nogl')});
  const mb=$('#motion'),lab=()=>{document.body.classList.toggle('held',!play);mb.innerHTML=`<svg viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" d="${play?'M5 3h4v14H5zM11 3h4v14h-4z':'M5 2.500 17 10 5 17.500z'}"/></svg><span>${play?'Pause motion':'Play motion'}</span>`};lab();mb.onclick=()=>{play=!play;last=0;settle=30;lab();go()};
  const left=[...new Set(rooms.map(e=>e.dataset.s).filter(Boolean).map(Number))].filter(s=>s!==HERO),warm=()=>{if(left.length){eng.need(left.shift());setTimeout(warm,140)}else warmed=true};setTimeout(warm,900);go()}
/* numbers, charts and pictures start when you reach them */
const seen=new IntersectionObserver(l=>l.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');seen.unobserve(e.target)}}),{threshold:.25});$$('.watch,#chart,#grid,.share,.mix,.stage').forEach(e=>seen.observe(e));
