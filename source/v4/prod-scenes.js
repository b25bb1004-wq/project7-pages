const SC={
  3:{r:39,f:()=>1,y:(p,t)=>.3+Math.sin(t*.12)*.24+p*.6,x:p=>.1+p*.35,z:()=>0,part:(a,p,t,on)=>{/* right ones go through the middle; wrong ones come close and are turned away */
    for(let k=0;k<3;k++){const z=(k/3+t*.05+.2)%1;a.set([0,mix(46,-46,z),0,1-on*sm(0,.1,z)*sm(1,.9,z)],4+k*4);
      const w=(k/3+1/6+t*.05+.2)%1,u=w*2-1,e=u*u*u*.62+u*.38,d=k%2?-1:1;a.set([d*34*e,29+20*e*e,(k-1)*9*e*e,1-on*sm(0,.16,w)*sm(1,.84,w)],16+k*4)}return 0}},
  2:{r:42,f:p=>sm(-.25,.10,p),y:(p,t)=>t*.12+p*3.2,x:p=>.42+p*.25,z:()=>.1},
  0:{r:27,f:p=>.16+.36*sm(-.2,1,p),y:(p,t)=>.5+t*.09+p*.7,x:()=>.16,z:()=>-.2}
};
/* light up one step of the ring at a time */
const ring=$$('#ring li'),long=$('.scene.long');let step=-1;const lit=k=>{if(k===step)return;step=k;ring.forEach((l,i)=>l.classList.toggle('on',i===k||k===-9))};
const count=()=>{if(still||!eng||document.body.classList.contains('nogl')){lit(-9);return}const r=long.getBoundingClientRect();lit(cl(Math.floor(-r.top/Math.max(1,r.height-innerHeight)*6.2),0,5))};
addEventListener('scroll',count,{passive:true});addEventListener('resize',count);
start();count();
