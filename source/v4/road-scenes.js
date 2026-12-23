const SC={
  0:{r:27,f:()=>1,y:(p,t)=>.5+t*.09+p*.9,x:()=>.16,z:()=>-.2},
  2:{r:32,f:p=>sm(-.25,.3,p),y:(p,t)=>-.4+Math.sin(t*.14)*.34+p*.9,x:()=>.12,z:()=>.06,part:(a,p)=>{const k=sm(.12,.62,p);a.set([Math.sin(k*3)*4*(1-k),(1-k)*34,(1-k)*9,0],4);return 0}},
  3:{r:27,sp:.12,hide:1,f:p=>.04+.96*cl((p+.12)/.86),y:(p,t)=>.2+Math.sin(t*.14)*.26+p*1.4,x:p=>.95-p*.35,z:()=>-.15},
  4:{r:36,f:p=>sm(-.25,.28,p),y:(p,t)=>.3+Math.sin(t*.12)*.26+p*.5,x:p=>.1+1.25*sm(.3,.95,p),z:()=>0,part:(a,p,t)=>{for(let k=0;k<6;k++){const z=(k/6+t*.045)%1;a.set([0,mix(34,-34,z),0,0],4+k*4)}return 0}},
  5:{r:56,k:1.5,f:p=>sm(-.25,.4,p),y:(p,t)=>t*.15+p*1.4,x:()=>.12,z:()=>-.62},
  6:{r:42,f:p=>sm(-.25,.28,p),y:(p,t)=>t*.2+p,x:p=>.42+p*.35,z:()=>.1},
  7:{r:37,f:p=>sm(-.25,.24,p),y:(p,t)=>.6+Math.sin(t*.13)*.26+p*.7,x:()=>.2,z:()=>.05,part:(a,p)=>{const k=1-sm(.1,.62,p);[[-1,.75,.3],[1,.75,-.3],[-1,-.75,-.3],[1,-.75,.3]].forEach((d,j)=>a.set(d.map(v=>v*k*13).concat(0),4+j*4));return sm(0,.12,k)}}
};
const nums=$('#beads'),fd=new Float32Array(40);let lay=null;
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
/* finished steps wind up */
function wind(dt,on){let ch=0;for(let k=0;k<40;k++){const w=get('t'+(k+1))?1:0,d=w-fd[k];if(d){fd[k]=play&&Math.abs(d)>.003?fd[k]+d*(1-Math.exp(-dt*3.2)):w;ch=1}}if(ch&&lay&&on)weave();else if(!lay)layout()}
nums.innerHTML=Q.slice(1).map((s,i)=>`<button type="button" data-n="${i+1}"><b>${i+1}</b><span>${s[0]}</span></button>`).join('');
$('#heads').innerHTML=PH.map(p=>`<span>${p.n}</span>`).join('');
$$('#beads button').forEach(b=>{b.onclick=()=>show(+b.dataset.n,true)});
if(eng){for(let k=0;k<40;k++)fd[k]=get('t'+(k+1))?1:0;layout();new ResizeObserver(()=>{layout();settle=3;go()}).observe(map);document.fonts?.ready.then(()=>{layout();go()})}
start();
