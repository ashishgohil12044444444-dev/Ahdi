import json,sys,numpy as np; sys.path.insert(0,'.'); from conv import pack
from PIL import Image
C='/tmp/claude-0/s/918851586084/scratchpad/skill/cat/ch/'
for n in ('boy','olivia','boo','margo','masha'):
    d=json.load(open(C+n+'.json')); q=lambda b: pack(np.array(b['P']).reshape(-1,3),np.array(b['U']).reshape(-1,2),np.array(b['N']).reshape(-1,3),np.array(b['I']))
    o=dict(v=2,n=n,h=d['h'],hc=d['hc'],j=d['j'],p={k:q(b) for k,b in d['p'].items()},a=[])
    for b in d['a']:
        P=np.array(b['P']).reshape(-1,3); U=np.array(b['U']).reshape(-1,2); o['a'].append(dict(t=f"{int(U[:,0].mean()*4)},{int(max(0,(1-U[:,1].mean())*1024-568)//256)}",b='head',c=[round(float(x),3) for x in (P.min(0)+P.max(0))/2],z=[round(float(x),3) for x in P.max(0)-P.min(0)],**q(b)))
    json.dump(o,open(f'out/{n}.json','w'),separators=(',',':')); Image.open(C+n+'.png').convert('RGBA').save(f'out/{n}.png'); print(n,[a['t'] for a in o['a']])
