# OBJ of whole avatars -> one json per avatar: 15 body parts + hair/accessories, joints found from where parts overlap
import json,collections,sys
import numpy as np
D="/tmp/claude-0/s/918851586084/scratchpad/up18/roblox-character-7/"; F=D+"source/roblox character 7_z/roblox character 7.obj"
V=[];VT=[];VN=[];G=collections.OrderedDict();g=None;m=None
for l in open(F):
    t=l.split()
    if not t: continue
    if t[0]=='v': a=list(map(float,t[1:4])); V.append([-a[0],a[1],-a[2]])
    elif t[0]=='vt': VT.append(list(map(float,t[1:3])))
    elif t[0]=='vn': a=list(map(float,t[1:4])); VN.append([-a[0],a[1],-a[2]])
    elif t[0] in 'og': g=' '.join(t[1:])
    elif t[0]=='usemtl': m=t[1]
    elif t[0]=='f':
        c=[tuple(int(x) for x in a.split('/')) for a in t[1:]]
        for i in range(1,len(c)-1): G.setdefault(g,(m,[]))[1].extend([c[0],c[i],c[i+1]])
W={'boy':('Olivertree22',['Handle1']),'olivia':('Olivia80044',['Handle2','Handle3']),'boo':('Boo',['Handle4']),'margo':('Margo',['Handle5','Handle6']),'masha':('Masha',['Handle7','Handle8'])}
def mesh(n):
    ix={};P=[];U=[];N=[];I=[]
    for k in G[n][1]:
        if k not in ix: ix[k]=len(ix); P.append(V[k[0]-1]); U.append(VT[k[1]-1]); N.append(VN[k[2]-1])
        I.append(ix[k])
    return np.array(P),np.array(U),np.array(N),I
for who,(pre,acc) in W.items():
    B={n:mesh(n) for n in G if n.startswith(pre) and n not in acc}; assert len(B)==15,(who,len(B))
    c={n:(b[0].min(0)+b[0].max(0))/2 for n,b in B.items()}; head=max(c,key=lambda n:c[n][1]); cx=c[head][0]; R=[n for n in B if n!=head]
    R.sort(key=lambda n:-abs(c[n][0]-cx)); arms,rest=R[:6],R[6:]; tor=sorted(rest,key=lambda n:abs(c[n][0]-cx))[:2]; legs=[n for n in rest if n not in tor]; tor.sort(key=lambda n:-c[n][1])
    name={head:'head',tor[0]:'chest',tor[1]:'hips'}
    for grp,ns in ((arms,('ua','la','ha')),(legs,('ul','ll','fo'))):
        for s in (1,-1):
            q=sorted([n for n in grp if (c[n][0]-cx)*s>0],key=lambda n:-c[n][1]); assert len(q)==3
            for n,k in zip(q,ns): name[n]=k+('L' if s>0 else 'R')
    inv={k:n for n,k in name.items()}; lo={k:B[n][0].min(0) for k,n in inv.items()}; hi={k:B[n][0].max(0) for k,n in inv.items()}
    ov=lambda a,b:((np.maximum(lo[a],lo[b])+np.minimum(hi[a],hi[b]))/2)
    J={'hips':ov('hips','chest')*[0,1,1]+[cx,0,0],'chest':ov('hips','chest')*[0,1,1]+[cx,0,0],'head':ov('chest','head')*[0,1,1]+[cx,0,0]}
    for s in 'LR':
        a='ua'+s; w=hi[a][0]-lo[a][0]; sh=ov('chest',a); sh[1]=hi[a][1]-.3; sh[0]=(lo[a][0]+.2) if s=='L' else (hi[a][0]-.2); J[a]=sh; J['la'+s]=ov(a,'la'+s); J['ha'+s]=ov('la'+s,'ha'+s); h=ov('hips','ul'+s); h[1]=hi['ul'+s][1]-.3; h[0]=(lo['ul'+s][0]+hi['ul'+s][0])/2; J['ul'+s]=h; J['ll'+s]=ov('ul'+s,'ll'+s); J['fo'+s]=ov('ll'+s,'fo'+s)
    cz=J['chest'][2]; O=np.array([cx,min(v[1] for v in lo.values()),cz]); r=lambda a:[round(float(x),4) for x in np.asarray(a).ravel()]
    out={'hc':r((lo['head']+hi['head'])/2-O),'j':{k:r(v-O) for k,v in J.items()},'h':round(float(hi['head'][1]-O[1]),3),'p':{},'a':[]}
    for k,n in inv.items(): P,U,N,I=B[n]; out['p'][k]={'P':r(P-O),'U':r(U),'N':r(N),'I':I}
    for n in acc: P,U,N,I=mesh(n); out['a'].append({'P':r(P-O),'U':r(U),'N':r(N),'I':I,'n':n})
    H=B[inv['head']]; f=H[2][:,2]>.6; uv=H[1][f]; print(who,'height',out['h'],'front faces +z',f.sum(),(H[2][:,2]<-.6).sum(),'face uv',uv.min(0).round(3),uv.max(0).round(3),'head',(lo['head']-O).round(2),(hi['head']-O).round(2))
    json.dump(out,open(f'cat/ch/{who}.json','w'),separators=(',',':'))
