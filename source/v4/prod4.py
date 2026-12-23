P='../prod/'
b=R(P+'body.html'); css=R('../new.html'); css=css[css.index(':root{'):css.index('.panel{background')]
css=re.sub(r'^#(map|steps|beads|heads).*\n','',css,flags=re.M); css=re.sub(r'^\.side.*\n|^\.prog\{.*\n|^#steps,.*\n|^\.nogl #(map|steps|beads).*\n','',css,flags=re.M).replace(',#map::after','').replace('.scene,#map{','.scene{')
pc=R(P+'page.css').replace('.hero .cap h1{font-size:clamp(40px,4.6vw,70px)}\n','')
n=R('../new.html'); m1=n[n.index('@media(max-width:1020px){'):n.index('@media(max-width:720px){')]; m2=n[n.index('@media(max-width:720px){'):n.index('@media(prefers-reduced-motion:reduce)')]
pick=lambda m,keys:'\n'.join(l for l in m.split('\n')[1:] if l.strip().startswith(keys))
bl=R(P+'build.py'); extra=bl[bl.index("  .scene.long{height:300svh}"):bl.index("}\n@media(prefers-reduced-motion:reduce)")]
css+=pc+'@media(max-width:1020px){\n'+pick(m1,('.frame','.cap','#motion'))+'\n}\n@media(max-width:720px){\n'+pick(m2,('.frame','.cap','table.stack'))+'\n'+extra+'}\n@media(prefers-reduced-motion:reduce){*,::before,::after{transition:none!important;animation:none!important}html{scroll-behavior:auto}}\n'+R('cinema.css')+R('prod.css')
head=n[:n.index('<style>')].replace('<title>Startup roadmap</title>','<title>Project 7 product</title>')
head=re.sub(r'<meta name="claude:search" content="[^"]*">','<meta name="claude:search" content="An explainer of one product: practice tasks for AI in biology, with a marker that checks the real result and a record of the cheats that fooled it. The reader runs a small gene table task, closes holes in its marker one at a time and sees the marks change. It also lists what is decided and what is still open. A glass protein in moving blue and orange light fills the page behind the text.">',head)
d=json.loads(re.search(r'const PDB=(\{.*\})',data,re.S).group(1)); pdb='const PDB='+json.dumps({k:d[k] for k in('gfp','rot','kcs')},separators=(',',':'))+';\n'
mk='''const MAKE=[
  ()=>protein(PDB.gfp,()=>0),
  ()=>shape().end(),
  ()=>protein(PDB.rot,i=>i%3===1?1:i%3===2?2:0),
  ()=>protein(PDB.kcs,i=>i%2?2:0,S=>{for(let k=0;k<6;k++)ball(S,[0,0,0],2.1,k<3?5:3,k+1)},110)
];
'''
h=helpers; i=h.index('function stick('); j=h.index('function protein('); h=h[:i]+h[j:]
js='{\nconst $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];\nconst still=matchMedia("(prefers-reduced-motion:reduce)").matches;\n'+R(P+'lab.js')+R(P+'ui.js')+pdb+R('shaders.js')+h+mk+R('eng.js')+poses+R('stage.js')+R('prod-scenes.js')+'}\n'
check(head+'<style>\n'+css+'</style>\n</head>\n'+b+'\n<script>\n'+js+'</script>\n</body>\n</html>\n','product.html')
