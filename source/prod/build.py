import re,json
R=lambda p:open(p,encoding='utf8').read()
t=R('../new.html'); e=R('../engine.js')
def sub(a,b):
    global e
    assert e.count(a)==1,(e.count(a),a[:80]); e=e.replace(a,b)
def cut(a,b,new=''):
    global e
    i=e.index(a); j=e.index(b,i); e=e[:i]+new+e[j:]
# the engine, without the forty steps
e=e[:e.index('/* each scene: size in angstroms')]
sub('uniform int SA,SB;uniform mat4 XA,XB;uniform vec4 FA,FB;uniform vec3 CA,CB;uniform float mixk,T,still;uniform vec4 part[8];uniform vec2 fold;','uniform int SA;uniform mat4 XA;uniform vec4 FA;uniform vec3 CA;uniform float T;uniform vec4 part[8];')
sub('vec4 o=part[pt];p+=o.xyz;','vec4 o=part[pt];p=p*(1.-o.w)+o.xyz;')
sub('bool ball=t.x>2.5&&w>0.;','bool ball=t.x>2.5&&w>0.;if(ball){float b=1.-part[pt].w;w*=b;h*=b;w0*=b;w2*=b;}')
sub(':vec3(1.,.62,.2);return',':vec3(.45,.95,1.);return')
sub('vec3 C=SA==1?mix(hue(t.y*.98),hue(1.),0.):mix(','vec3 C=mix(')
cut('  if(mixk>0.){','  vec3 d=p2-p0;')
sub('*(1.-smoothstep(0.,.35,mixk))','')
sub('if(o.mixk>0)need(o.SB);','')
cut('const MAKE=[','const eng=','''const MAKE=[
  ()=>protein(PDB.gfp,()=>0),
  ()=>shape().end(),
  ()=>protein(PDB.rot,i=>i%3===1?1:i%3===2?2:0),
  ()=>protein(PDB.kcs,i=>i%2?2:0,S=>{for(let k=0;k<6;k++)ball(S,[0,0,0],2.1,k<3?4:3,k+1)},110)
];
''')
cut('function stick(','function protein(')
d=json.loads(re.search(r'const PDB=(\{.*\})',R('../data.js'),re.S).group(1)); data='const PDB='+json.dumps({k:d[k] for k in('gfp','rot','kcs')},separators=(',',':'))+';\n'
# shared look
css=t[t.index(':root{'):t.index('.panel{background')]
css=re.sub(r'^#(map|steps|beads|heads).*\n','',css,flags=re.M); css=re.sub(r'^\.side.*\n|^\.prog\{.*\n|^#steps,.*\n|^\.nogl #(map|steps|beads).*\n','',css,flags=re.M)
css=css.replace(',#map::after','').replace('.scene,#map{','.scene{').replace('--bd:#0d1733;','--bd:#0d1733;\n  --mark:light-dark(#2563e8,#7fb2ff);\n  --bad:light-dark(#e8590c,#ff9a63);\n  --more:light-dark(#ff7a33,#ff9a5c);\n  --less:light-dark(#2f6bf0,#5b93ff);\n  --even:light-dark(#d6e2f6,#22325c);')
m1=t[t.index('@media(max-width:1020px){'):t.index('@media(max-width:720px){')]; m2=t[t.index('@media(max-width:720px){'):t.index('</style>')]
pick=lambda m,keys:'\n'.join(l for l in m.split('\n')[1:] if l.strip().startswith(keys))
mid='@media(max-width:1020px){\n'+pick(m1,('.frame','.cap','.hero','.scene'))+'\n}\n'
small='@media(max-width:720px){\n'+pick(m2,('section','body','.scene','.frame','.cap','.hero','table.stack','#motion','h1','h2','nav'))+'''
  .scene.long{height:300svh}
  .box>div{grid-template-columns:minmax(0,1fr);gap:16px}
  .box li{grid-template-columns:minmax(0,1fr);gap:0}
  #runs button{grid-template-columns:minmax(0,1fr) 92px;row-gap:2px}
  #runs .vd{grid-column:2;grid-row:2}
  #runs button>span:first-child{grid-row:1/3}
  .nums{gap:16px 18px}
  .nums span{font-size:15px}
  .beads{grid-template-columns:repeat(6,22px)}
  .kinds td:nth-child(2){width:auto}
  .kinds td:nth-child(2)::before{content:none!important}
}
@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}html{scroll-behavior:auto}}
'''
head=t[:t.index('<style>')]
head=head.replace('<title>Startup roadmap</title>','<title>Project 7 product</title>')
head=re.sub(r'<meta name="claude:search" content="[^"]*">','<meta name="claude:search" content="An explainer of one product: practice tasks for AI in biology, with a marker that checks the real result and a record of the cheats that fooled it. The reader runs a small gene table task, closes holes in its marker one at a time and sees the marks change. It also lists what is decided and what is still open. Smooth 3D proteins in blue and orange.">',head)
out=head+'<style>\n'+css+R('page.css')+mid+small+'</style>\n</head>\n'+R('body.html')+'\n<script>\n{\nconst $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];\nconst still=matchMedia("(prefers-reduced-motion:reduce)").matches;\n'
js=R('lab.js')+R('ui.js')+data+e+R('tail.js')
out+=js+'}\n</script>\n</body>\n</html>\n'
assert not re.search('[\u2013\u2014]',out)
assert 'mixk' not in out and 'weave' not in out
open('product.html','w',encoding='utf8',newline='\n').write(out); open('p.js','w',encoding='utf8').write(js.replace('eng=(()','eng=(()',1)); print(len(out.encode()),'bytes'); print(mid); print(small[:900])
