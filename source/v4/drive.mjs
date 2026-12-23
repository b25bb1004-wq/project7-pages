// node drive.mjs <page> <theme> <w> <h> <dpr> <prefix> <port> <shots json: [[name, selector|null, frac, waitMs], ...]> [mobile]
import{spawn}from'node:child_process';import{writeFileSync}from'node:fs';import{resolve}from'node:path';
const[,,page,theme,W,H,D,pre,port,shotsJ,mob]=process.argv,w=+W,h=+H;
const dir=process.cwd().replace(/\\/g,'/');
const ch=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--no-first-run','--hide-scrollbars','--enable-gpu','--ignore-gpu-blocklist',...(process.env.FLAGS||'--use-angle=d3d11').split(' '),'--allow-file-access-from-files','--remote-debugging-port='+port,`--user-data-dir=${dir}/cdp-${pre}-${Date.now()}`,`--window-size=${w},${h}`,'about:blank'],{stdio:'ignore'});
const sl=ms=>new Promise(r=>setTimeout(r,ms));let tg;for(let i=0;i<60&&!tg;i++){await sl(150);try{tg=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type==='page')}catch{}}
const ws=new WebSocket(tg.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const wait={},log=[];
ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id){wait[d.id]?.(d);return}if(d.method==='Runtime.consoleAPICalled')log.push(d.params.type+': '+d.params.args.map(a=>a.value??a.description).join(' ').slice(0,600));if(d.method==='Runtime.exceptionThrown')log.push('EXC '+(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text).slice(0,600));if(d.method==='Log.entryAdded')log.push('LOG '+d.params.entry.text.slice(0,300))};
const cmd=(m,p={})=>new Promise(r=>{const i=++id;wait[i]=r;ws.send(JSON.stringify({id:i,method:m,params:p}))});const ev=async x=>{const r=await cmd('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});return r.result?.exceptionDetails?'ERR '+r.result.exceptionDetails.exception?.description:r.result?.result?.value};
await cmd('Page.enable');await cmd('Runtime.enable');await cmd('Log.enable');
await cmd('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:+D,mobile:!!mob});
await cmd('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:theme},{name:'prefers-reduced-motion',value:process.env.STILL?'reduce':'no-preference'}]});
const{readFileSync}=await import('node:fs');if(process.env.SHIM)process.env.PRE=readFileSync('shim.js','utf8');if(process.env.TEST)process.env.POST=readFileSync(process.env.TEST==='p'?'post-p.js':'post.js','utf8');
if(process.env.PRE)await cmd('Page.addScriptToEvaluateOnNewDocument',{source:process.env.PRE});
await cmd('Page.navigate',{url:`file:///${dir}/${page}`});await sl(2600);
await ev("document.documentElement.style.scrollBehavior='auto'");
console.log('gpu',await ev("(()=>{const g=document.createElement('canvas').getContext('webgl2');if(!g)return'none';const e=g.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'?'})()"));
for(const[n,sel,fr,ms,js]of JSON.parse(shotsJ)){
  if(sel)await ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)}),r=e.getBoundingClientRect(),d=Math.max(0,r.height-innerHeight);scrollTo(0,scrollY+r.top+d*${fr})})()`);
  if(js)console.log(n,'js',JSON.stringify(await ev(js)));
  await sl(ms||1500);const a=await ev('__stat.f'),t=Date.now();await sl(500);const b=await ev('__stat.f');
  const s=await cmd('Page.captureScreenshot',{format:'jpeg',quality:82});writeFileSync(`${pre}-${n}.jpg`,Buffer.from(s.result.data,'base64'));
  console.log(n,'fps',Math.round((b-a)/(Date.now()-t)*1000),'q',await ev('__stat.q'),'ms',(+await ev('__stat.ms')||0).toFixed(1))}
if(process.env.POST)console.log('post\n'+await ev(process.env.POST));
console.log(log.length?log.slice(0,14).join('\n'):'no console messages');ws.close();ch.kill();await sl(200);process.exit(0);
