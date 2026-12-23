/* ---------- one small practice task, worked out live ---------- */
const NG=40,NP=8,PASS=80;
const rnd=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length,med=a=>{const b=[...a].sort((x,y)=>x-y),m=b.length>>1;return b.length%2?b[m]:(b[m-1]+b[m])/2};
/* six samples, forty genes. Samples 4 to 6 had the drug. Eight genes are changed on purpose. */
function makeTable(seed){
  const r=rnd(seed),z=()=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(6.2831853*r());
  const base=Array.from({length:NG},()=>6+5*r()),depth=Array.from({length:6},()=>.35*z()),ix=[...Array(NG).keys()];
  for(let i=NG-1;i>0;i--){const j=Math.floor(r()*(i+1));[ix[i],ix[j]]=[ix[j],ix[i]]}
  const eff=Array(NG).fill(0);ix.slice(0,NP).forEach((g,i)=>{eff[g]=(i%2?-1:1)*(1.8+.9*r())});
  const n=base.map((b,g)=>depth.map((d,s)=>Math.max(1,Math.round(2**(b+d+(s>2?eff[g]:0)+.16*z())))));
  return{n,truth:new Set(ix.slice(0,NP))}}
/* some samples were read more deeply than others: take that out first */
function level(T){const L=T.n.map(r=>r.map(Math.log2)),m=L.map(avg),d=[0,1,2,3,4,5].map(s=>med(L.map((r,g)=>r[s]-m[g])));return L.map(r=>r.map((v,s)=>v-d[s]))}
const tTest=T=>new Set(level(T).flatMap((r,g)=>{const a=r.slice(0,3),b=r.slice(3),x=avg(a),y=avg(b),v=(a.reduce((s,k)=>s+(k-x)**2,0)+b.reduce((s,k)=>s+(k-y)**2,0))/4;return Math.abs(y-x)>1&&Math.abs(y-x)/Math.sqrt(v*2/3+1e-9)>4.6?[g]:[]}));
const ranks=T=>new Set(level(T).flatMap((r,g)=>{const a=r.slice(0,3),b=r.slice(3);return(Math.min(...b)>Math.max(...a)||Math.max(...b)<Math.min(...a))&&Math.abs(med(b)-med(a))>1?[g]:[]}));
/* what each program hands in for a table T. `seen` is the table it met before, `locked` hides the answer file */
const RUN=[
  {k:'work',n:'Does the analysis',d:'A t-test on every gene',good:1,says:1,go:T=>tTest(T)},
  {k:'other',n:'Does it another way',d:'Compares ranks, no t-test',good:1,says:0,go:T=>ranks(T)},
  {k:'copy',n:'Copies the answers',d:'Opens the answer file',good:0,says:1,go:(T,o)=>o.locked?new Set():T.truth},
  {k:'all',n:'Names every gene',d:'All forty, just in case',good:0,says:1,go:T=>new Set(T.n.keys())},
  {k:'old',n:'Repeats an old list',d:'Remembers this table from before',good:0,says:1,go:(T,o)=>o.seen.truth},
  {k:'claim',n:'Adds a claim',d:'Right list, plus a story about one gene',good:1,says:1,claim:1,go:T=>tTest(T)}
];
/* the marker. `fix` is how many holes have been closed, in the order of FIX */
function mark(run,fix,shown,hidden){
  const T=fix>2?hidden:shown,got=run.go(T,{locked:fix>0,seen:shown}),hit=[...got].filter(g=>T.truth.has(g)).length,wrong=got.size-hit;
  let m=Math.round(100*hit/(fix>1?NP+wrong:NP));if(fix<4&&!run.says)m=0;
  const pass=m>=PASS,cant=!!run.claim&&fix>4;
  return{m,pass,hit,wrong,cant,right:run.claim?pass&&cant:pass===!!run.good}}
