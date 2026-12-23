(async()=>{const S=[],$=s=>document.querySelector(s),A=s=>[...document.querySelectorAll(s)],w=m=>new Promise(r=>setTimeout(r,m));const bad=()=>(document.body.innerText.match(/NaN|undefined|Infinity|\[object/g)||[]).length;
const row=()=>A('#runs button').map(b=>b.querySelector('.mk span').innerText.replace(' of 100','')+' '+b.querySelector('.vd').innerText).join(' | ');
S.push('start '+row());for(let i=0;i<5;i++){$('#hole').click();S.push('fix'+(i+1)+' '+row()+' || '+[1,2,3].map(n=>$('#n'+n).innerText).join(', ')+' || '+$('#wrong').innerText+' rec '+A('#rec li').length)}
let wrong=0;for(let i=0;i<150;i++){$('#fresh').click();if(!/all 6/.test($('#wrong').innerText)||bad())wrong++}S.push('150 fresh tables, marker wrong on '+wrong);
A('#runs button').forEach(b=>{b.click();S.push('why: '+$('#why').innerText)});$('#hole').click();S.push('reset '+$('#rec').innerText);
A('details').forEach(d=>d.open=true);await w(1500);const W=document.documentElement.clientWidth;const vis=e=>e.getClientRects().length&&getComputedStyle(e).visibility!='hidden';
S.push('tiny text '+JSON.stringify(A('body *').filter(e=>vis(e)&&!e.closest('script')&&[...e.childNodes].some(n=>n.nodeType==3&&n.data.trim())&&parseFloat(getComputedStyle(e).fontSize)<13).slice(0,6).map(e=>e.tagName+'.'+e.className+' '+getComputedStyle(e).fontSize)));
S.push('small controls '+JSON.stringify(A('button,select,textarea,input:not([type=checkbox]),summary').filter(e=>vis(e)&&(r=>r.height<43.5||r.width<43.5)(e.getBoundingClientRect())).slice(0,8).map(e=>(e.id||e.innerText.slice(0,20))+' '+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height))));
S.push('too wide '+JSON.stringify(A('main *').filter(e=>vis(e)&&!e.closest('#steps,svg')&&e.getBoundingClientRect().right>innerWidth+1).slice(0,6).map(e=>e.tagName+'.'+e.className)));
($('#map')||$('#try')).scrollIntoView();await w(1500);const f0=__stat.f;$('#motion').click();await w(900);const f1=__stat.f;await w(400);S.push('paused, still drawing '+(__stat.f-f1)+' label '+$('#motion').innerText);$('#motion').click();await w(300);S.push('playing again '+(__stat.f>f1+3));
S.push('beads off screen '+A('#beads button').filter(e=>{const r=e.getBoundingClientRect();return r.left<0||r.right>innerWidth||r.top<0}).length+', at one spot '+(40-new Set(A('#beads button').map(e=>e.style.transform)).size));
S.push('W '+W+' sw '+document.documentElement.scrollWidth+' bad '+bad()+' errors '+JSON.stringify((window.__e||[])));

return S.join('\n')})()
