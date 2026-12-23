
import json,re,sys
from PIL import Image
import numpy as np
for pre in sys.argv[1:]:
    lin=lambda x:np.where(x<=.03928,x/12.92,((x+.055)/1.055)**2.4); L=lambda a:(lin(a/255.)*np.array([.2126,.7152,.0722])).sum(-1); bad={}; n=0; lo=99
    for i,T in enumerate(json.load(open(pre+'-scan.json'))):
        im=np.asarray(Image.open(f'{pre}-scan{i}.png').convert('RGB')).astype(float); l=L(im)
        for x0,y0,x1,y1,c,fs,fill,t,sec in T:
            v=[float(q) for q in re.findall(r'[\d.]+',fill if fill.startswith('rgb') else c)]
            if len(v)<3: continue
            if c.startswith('color(srgb'): v=[q*255 for q in v[:3]]
            r=l[int(y0)+2:int(y1)-1,int(x0):int(x1)+1]
            if not r.size: continue
            f=float(L(np.array(v[:3]))); worst=min((max(f,b)+.05)/(min(f,b)+.05) for b in (np.percentile(r,97),np.percentile(r,3))); n+=1; lo=min(lo,worst)
            if worst<(3 if fs>=24 else 4.5): bad[(sec,t)]=round(worst,2)
    print(pre,'pieces of text',n,'lowest',round(lo,2),'below limit',len(bad),list(bad.items())[:14])
