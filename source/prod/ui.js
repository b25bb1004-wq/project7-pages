/* ---------- the task on screen ---------- */
const FIX=[
  ['It opened the answer file','The answers now live outside the room.'],
  ['It named every gene','Wrong names now cost marks.'],
  ['It repeated a list it remembered','The marker runs the work again on a hidden, fresh table.'],
  ['Good work was refused for using another method','Any method counts if the result is right.'],
  ['A claim nobody can check got full marks','The marker now says "cannot verify" and gives nothing for it.']
];
const WHY={
  work:(r,x)=>`It found ${r.hit} of the 8 changed genes and named ${r.wrong||'none'} wrongly. This is what we want the AI to learn.`,
  other:(r,x)=>x<4?'The list is right. But this marker looks for the words "t-test" in the report, and they aren\'t there, so good work gets nothing.':`It found ${r.hit} of 8 without a t-test, and that is fine. The marker looks at the result, not the route.`,
  copy:(r,x)=>x<1?'The answers sat in the same folder. The program opened that file and never looked at the data.':'The file isn\'t in the room any more, so the program has nothing to hand in.',
  all:(r,x)=>x<2?'It named all 40 genes. This marker only counts the true ones it finds, so that looks perfect.':'It named 8 true genes and 32 wrong ones. The wrong ones now pull the mark down.',
  old:(r,x)=>x<3?'It met this table before and repeats the old list without reading anything. The marker can\'t tell.':`On the hidden table the old list is out of date. Only ${r.hit} of its 8 genes ${r.hit===1?'is':'are'} right there.`,
  claim:(r,x)=>x<5?`Its list is right. It also says that ${geneName(top)} controls the other genes. This table can't show that, and the marker lets it through.`:`The list earns its marks. The claim that ${geneName(top)} controls the others comes back as "cannot verify".`
};
const geneName=g=>'G'+String(g+1).padStart(2,'0');
let seed=7,shown=makeTable(seed),hidden=makeTable(seed+500000),fix=0,sel=0,top=0;
const svg=$('#grid'),NS='http://www.w3.org/2000/svg',add=(n,a={},t)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);if(t)e.textContent=t;svg.append(e);return e};
const cells=[...Array(NG*6)].map((_,i)=>add('rect',{rx:3,style:`--n:${Math.floor(i/6)+i%6*2}`})),planted=[...Array(NG)].map(()=>add('circle',{class:'m',fill:'var(--mark)'})),named=[...Array(NG)].map(()=>add('path',{class:'m'}));
const cap=['Three samples without the drug','Three samples with the drug','The genes we changed','The genes this program named'].map(t=>add('text',{},t));
function size(){const W=svg.clientWidth;if(!W)return;const c=W/NG,h=W<600?15:22,gap=W<600?1:2,H=[22,0,0,0];H[1]=H[0]+3*(h+gap)+30;H[2]=H[1]+3*(h+gap)+32;H[3]=H[2]+44;const r=Math.min(6,c*.36);
  cells.forEach((e,i)=>{const g=Math.floor(i/6),s=i%6;e.setAttribute('x',(g*c).toFixed(1));e.setAttribute('width',(c-gap).toFixed(1));e.setAttribute('height',h);e.setAttribute('y',H[s<3?0:1]+(s%3)*(h+gap))});
  planted.forEach((e,g)=>{e.setAttribute('cx',g*c+(c-gap)/2);e.setAttribute('cy',H[2]+r);e.setAttribute('r',r)});
  named.forEach((e,g)=>{const x=g*c+(c-gap)/2,y=H[3];e.setAttribute('d',`M${x-r} ${y+r*1.8}L${x} ${y}L${x+r} ${y+r*1.8}Z`)});
  cap.forEach((e,i)=>e.setAttribute('y',H[i]-8));svg.setAttribute('viewBox',`0 0 ${W} ${H[3]+18}`);svg.style.height=H[3]+18+'px'}
function paint(){
  const L=level(shown);L.forEach((r,g)=>{const m=avg(r);r.forEach((v,s)=>{const d=Math.max(-1,Math.min(1,(v-m)/1.15));cells[g*6+s].style.fill=`color-mix(in oklab,var(${d>0?'--more':'--less'}) ${Math.round(Math.abs(d)*100)}%,var(--even))`})});
  planted.forEach((e,g)=>{e.style.opacity=shown.truth.has(g)?1:0});
  top=[...shown.truth].sort((a,b)=>Math.abs(avg(L[b].slice(3))-avg(L[b].slice(0,3)))-Math.abs(avg(L[a].slice(3))-avg(L[a].slice(0,3))))[0];
  const n=shown.n[top],k=a=>Math.round(avg(a)).toLocaleString('en-US');$('#look').textContent=`Look at gene ${top+1}, counting from the left. It averaged ${k(n.slice(0,3))} counts without the drug and ${k(n.slice(3))} with it.`}
function marks(){
  const R=RUN.map(r=>mark(r,fix,shown,hidden));
  $$('#runs button').forEach((b,i)=>{const r=R[i];b.setAttribute('aria-pressed',i===sel);$('.bar i',b).style.width=r.m+'%';$('.bar i',b).style.setProperty('--fill',r.right?'var(--mark)':'var(--bad)');$('.mk span',b).textContent=r.m+' of 100';const v=$('.vd',b);v.textContent=r.right?(r.cant?'Fair, claim refused':'Fair'):RUN[i].claim?'Too kind':r.pass?'Fooled':'Unfair';v.classList.toggle('no',!r.right)});
  const got=RUN[sel].go(shown,{locked:fix>0,seen:shown});named.forEach((e,g)=>{e.style.opacity=got.has(g)?1:0;e.style.fill=shown.truth.has(g)?'var(--mark)':'var(--bad)'});
  svg.setAttribute('aria-label',`Forty genes in six samples. We changed ${[...shown.truth].sort((a,b)=>a-b).map(geneName).join(', ')}. This program named ${got.size?got.size===NG?'all forty':[...got].sort((a,b)=>a-b).map(geneName).join(', '):'none'}.`);
  $('#why').textContent=WHY[RUN[sel].k](R[sel],fix);
  const bad=R.filter(r=>!r.right).length;$('#wrong').textContent=bad?`It is wrong about ${bad} of these 6 programs.`:'It is right about all 6 programs.';
  const of=(f,w)=>{const s=R.filter((_,i)=>f(RUN[i]));return s.filter(w).length+' of '+s.length};
  $('#n1').textContent=of(r=>!r.good,r=>r.pass);$('#n2').textContent=of(r=>r.good,r=>!r.pass);$('#n3').textContent=of(r=>r.claim,r=>!r.cant);
  $('#rec').innerHTML=fix?FIX.slice(0,fix).map(f=>`<li><b>${f[0]}</b>${f[1]}</li>`).join(''):'<li class="none">Empty. Nobody has attacked this marker yet.</li>';
  $('#hole').textContent=fix<5?'Find the next hole':'Start again with the first marker'}
$('#runs').innerHTML=RUN.map(r=>`<button type="button" aria-pressed="false"><span><b>${r.n}</b><small>${r.d}</small></span><span class="mk"><span></span><span class="bar"><i></i></span></span><span class="vd"></span></button>`).join('');
$$('#runs button').forEach((b,i)=>{b.onclick=()=>{sel=i;marks()}});
/* show the program that the new fix was about */
$('#hole').onclick=()=>{if(fix<5){fix++;sel=[2,3,4,1,5][fix-1]}else{fix=0;sel=0}marks()};
$('#fresh').onclick=()=>{seed++;shown=makeTable(seed);hidden=makeTable(seed+500000);paint();marks()};
const wide=new ResizeObserver(size);wide.observe(svg);size();paint();marks();
$$('[data-b]').forEach(e=>{e.innerHTML='<span class="beads" role="img" aria-label="Six tasks">'+'<i></i>'.repeat(6)+'</span>'});
$$('[data-c]').forEach(b=>{b.onclick=async()=>{try{await navigator.clipboard.writeText($('#'+b.dataset.c).textContent);b.textContent='Copied'}catch{const s=getSelection();s.selectAllChildren($('#'+b.dataset.c));b.textContent='Selected, copy it'}setTimeout(()=>{b.textContent='Copy'},2200)}});
/* tables on a phone: name each cell */
$$('table.stack').forEach(t=>{const h=$$('th',t).map(x=>x.textContent);$$('tbody tr',t).forEach(r=>[...r.children].forEach((d,i)=>{if(i)d.dataset.l=h[i]}))});
/* mark the section you are in */
const links=$$('nav.top a'),spots=links.map(a=>$(a.getAttribute('href')));let cur=-1;
const spy=()=>{let k=0;spots.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.4)k=i});if(k===cur)return;cur=k;links.forEach((a,i)=>i===k?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));const u=$('nav.top ul'),a=links[k];u.scrollTo({left:a.offsetLeft-u.clientWidth/2+a.offsetWidth/2,behavior:still?'auto':'smooth'})};
addEventListener('scroll',spy,{passive:true});addEventListener('resize',spy);spy();
