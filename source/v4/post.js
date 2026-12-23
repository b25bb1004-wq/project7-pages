(async()=>{const S=[],$=s=>document.querySelector(s),A=s=>[...document.querySelectorAll(s)],w=m=>new Promise(r=>setTimeout(r,m));const bad=()=>(document.body.innerText.match(/NaN|undefined|Infinity|\[object/g)||[]).length;
S.push('synced t3 '+$('#beads button[data-n="3"]').className+' us '+$('#asks [data-k="us"][data-v="n"]').getAttribute('aria-pressed'));
$('#bd').click();S.push('after done: '+$('#prog').innerText+' | '+$('#panel h2').innerText);
for(let n=1;n<=40;n++){$('#beads button[data-n="'+n+'"]').click();if(!$('#panel h2').innerText||bad())S.push('bad cell '+n)}S.push('40: '+$('#panel h2').innerText+' next disabled '+$('#bn').disabled);
for(let m=0;m<8;m++){['d1','d2','d3'].forEach((k,i)=>{const e=$('#'+k);if(e.checked!==!!(m>>i&1))e.click()});S.push(m.toString(2).padStart(3,'0')+' '+$('#gameV').innerText)}
for(const r of ['us','eu','in','asia','online','all']){$('#regions [data-r="'+r+'"]').click();S.push(r+' '+A('#plist>li').length+' '+$('#pcount').innerText)}
for(const v of ['y','n'])for(const k of ['leave','us','co']){$('#asks [data-k="'+k+'"][data-v="'+v+'"]').click();S.push(k+v+' '+$('#pcount').innerText.slice(0,40)+' focus '+(document.activeElement.dataset.k===k))}
S.push('YC '+A('#plist>li').find(l=>l.innerText.includes('Y Combinator, spring')).innerText.replace(/\n+/g,' / '));S.push('near '+$('#near').innerText.replace(/\n+/g,' / '));
$('#regions [data-r="hide"]').click();S.push('hidden '+A('#plist>li').length);
A('#quiz button[data-a="1"]').map(b=>b.dataset.q).forEach(q=>$('#quiz button[data-q="'+q+'"][data-a="1"]').click());S.push('quiz '+A('#quiz .why b').map(b=>b.innerText).join(' '));
A('#callrow button').forEach((b,i)=>{b.click();if(i<2)b.click()});S.push('calls '+$('#callV').innerText);
for(let i=0;i<12;i++)$('#sn').click();S.push('slide '+$('#sinfo h3').innerText);
for(const x of ['','-5','0','1e9','abc']){A('.calc input').forEach(i=>{i.value=x;i.dispatchEvent(new Event('input',{bubbles:true}))});if(bad())S.push('BAD input '+x);S.push(x+' > '+$('#u-out').innerText.slice(0,50)+' | '+$('#r-out').innerText.slice(0,50)+' | '+$('#s-out').innerText.slice(0,60))}
for(const x of ['','<img src=x onerror=__e.push(1)>','We leverage a revolutionary AI-powered platform']){$('#line').value=x;$('#line').dispatchEvent(new Event('input'));S.push('line: '+$('#lineV').innerText.replace(/\n/g,' / '))}
A('details').forEach(d=>d.open=true);await w(1500);const W=document.documentElement.clientWidth;const vis=e=>e.getClientRects().length&&getComputedStyle(e).visibility!='hidden';
S.push('tiny text '+JSON.stringify(A('body *').filter(e=>vis(e)&&!e.closest('script')&&[...e.childNodes].some(n=>n.nodeType==3&&n.data.trim())&&parseFloat(getComputedStyle(e).fontSize)<13).slice(0,6).map(e=>e.tagName+'.'+e.className+' '+getComputedStyle(e).fontSize)));
S.push('small controls '+JSON.stringify(A('button,select,textarea,input:not([type=checkbox]),summary').filter(e=>vis(e)&&(r=>r.height<43.5||r.width<43.5)(e.getBoundingClientRect())).slice(0,8).map(e=>(e.id||e.innerText.slice(0,20))+' '+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height))));
S.push('too wide '+JSON.stringify(A('main *').filter(e=>vis(e)&&!e.closest('#steps,svg')&&e.getBoundingClientRect().right>innerWidth+1).slice(0,6).map(e=>e.tagName+'.'+e.className)));
$('#map').scrollIntoView();await w(1500);const f0=__stat.f;$('#motion').click();await w(900);const f1=__stat.f;await w(400);S.push('paused, still drawing '+(__stat.f-f1)+' label '+$('#motion').innerText);$('#motion').click();await w(300);S.push('playing again '+(__stat.f>f1+3));
S.push('beads off screen '+A('#beads button').filter(e=>{const r=e.getBoundingClientRect();return r.left<0||r.right>innerWidth||r.top<0}).length+', at one spot '+(40-new Set(A('#beads button').map(e=>e.style.transform)).size));
S.push('W '+W+' sw '+document.documentElement.scrollWidth+' bad '+bad()+' errors '+JSON.stringify(__e)+' db '+__db.path+' sets '+__db.sets+' keys '+Object.keys(__db.doc?.v||{}).length+' | '+$('#saved').innerText);
return S.join('\n')})()