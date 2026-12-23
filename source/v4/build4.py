import re,json,sys
R=lambda p:open(p,encoding='utf8').read()
e=R('../engine.js')
helpers=e[e.index('/* shapes: every sample'):e.index('const MAKE=[')]
make=e[e.index('const MAKE=['):e.index('const eng=(()=>{')]
k=e.index('const mul=(a,b)'); poses=e[k:e.index('/* each scene: size',k)]
data=R('../data.js')
world=lambda mk,pdb,sc,tail:pdb+R('shaders.js')+helpers+mk+R('eng.js')+poses+R('stage.js')+sc+tail
def check(s,name):
    assert not re.search('[\u2013\u2014]',s),name
    open(name,'w',encoding='utf8',newline='\n').write(s); open('chk-'+name.replace('.html','.js'),'w',encoding='utf8').write(s[s.rindex('<script>')+8:s.rindex('</script>')]); print(name,len(s.encode()))
# --- roadmap
t=R('../new.html')
def r(a,b,n=1):
    global t
    assert t.count(a)==n,(t.count(a),a[:80]); t=t.replace(a,b)
i=t.index('const PDB='); j=t.index('/* ---------- toy trainer',i)
t=t[:i]+world(make,data,R('road-scenes.js'),'')+'\n'+t[j:]
r('</style>',R('cinema.css')+'</style>')
r('@media(prefers-reduced-motion:reduce){*{transition','@media(prefers-reduced-motion:reduce){*,::before,::after{transition')
t=re.sub(r"scenes\.forEach\(s=>\{const g=e=>.*?\nnums","nums",t,flags=re.S) if 'scenes.forEach' in t else t
r('looks open: I found nobody selling a check of the marking yet','looks open in biology: I found nobody selling a check of the marking there yet')
r('</h2>\n  <p class="lead">Think of a student','</h2>\n  <p class="lead">Think of a student')
r('Switch the three protections on and off and watch what the model learns.</p>','Switch the three protections on and off and watch what the model learns.</p>\n  <p><a href="@@PRODUCT@@" target="_blank" rel="noopener">See the whole product on its own page, with a small task you can run</a></p>') if '--p' in sys.argv or 1 else 0
prod=R('product.url').strip() if __import__('os').path.exists('product.url') else 'https://claude.ai/'
t=t.replace('@@PRODUCT@@',prod)
check(t,'road.html')
# --- product
if len(sys.argv)>1:
    exec(R('prod4.py'))
