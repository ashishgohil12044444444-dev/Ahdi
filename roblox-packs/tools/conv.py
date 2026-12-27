# whole avatars -> one small file each: 15 body parts + hair and accessories, joints from where the parts overlap
import json,base64,sys,numpy as np
from PIL import Image,ImageOps
sys.path.insert(0,'.'); from load import load,D
b64=lambda a: base64.b64encode(a.tobytes()).decode()
def pack(P,U,N,I):
    lo,hi=P.min(0),P.max(0); s=np.maximum(hi-lo,1e-6); q=np.round((P-lo)/s*65535).astype('<u2'); u=np.round(np.clip(U,-1,2)*16384+16384).astype('<u2'); n=np.round(N*127).astype('i1'); assert len(P)<65536
    return dict(l=[round(float(x),4) for x in lo],s=[round(float(x),4) for x in s],P=b64(q),U=b64(u),N=b64(n),I=b64(np.asarray(I).astype('<u2')))
def sub(m,tri):
    I=m['I'].reshape(-1,3)[tri].ravel(); u,inv=np.unique(I,return_inverse=True); return m['P'][u],m['U'][u],m['N'][u],inv.ravel()
def avatar(m,extra,name):
    T=m['I'].reshape(-1,3); x=m['U'][T][:,:,0].mean(1)*1024; y=(1-m['U'][T][:,:,1].mean(1))*1024; ymax=(1-m['U'][T][:,:,1].min(1))*1024
    hair=(ymax>570)|((x<240)&(y>270)); L=x<759; reg=np.full(len(T),'',dtype=object)
    reg[hair]='hair'; b=~hair; reg[b&(x>=240)&(x<494)&(y>=272)]='head'; t=b&(x<494)&(y<272); reg[t&(y<168)]='chest'; reg[t&(y>=168)]='hips'; r=b&(x>=494)
    for n,a,c in (('ua',0,129.5),('la',129.5,214.5),('ha',214.5,285),('ul',285,413.5),('ll',413.5,499),('fo',499,570)):
        for sd,k in (('L',L),('R',~L)): reg[r&k&(y>=a)&(y<c)]=n+sd
    B={k:sub(m,reg==k) for k in ('head','chest','hips','uaL','laL','haL','uaR','laR','haR','ulL','llL','foL','ulR','llR','foR') if (reg==k).any()}
    if len(B)!=15: raise ValueError(f"{name}: {sorted(set(reg))}")
    f=lambda k,i:(B[k][0].min(0)[i]+B[k][0].max(0)[i])/2
    # face forward = +z: the centre of the face picture
    hp,hu,hn,hi=B['head']; k=(np.abs(hu[:,0]*1024-368)<40)&(np.abs((1-hu[:,1])*1024-392)<40); nz=hn[k].mean(0) if k.any() else None
    if nz is None: q=np.argsort(np.abs(hu[:,0]*1024-368)+np.abs((1-hu[:,1])*1024-392))[:6]; nz=hn[q].mean(0)
    a=np.arctan2(nz[0],nz[2]); a=np.round(a/(np.pi/2))*np.pi/2 if abs(((a/(np.pi/2))+.5)%1-.5)<.12 else a; ca,sa=np.cos(-a),np.sin(-a); Rm=np.array([[ca,0,sa],[0,1,0],[-sa,0,ca]]); 
    w=None; out={}
    def tr(P,N,c,s): return ((P-c)@Rm.T)*s,N@Rm.T
    hw=((B['head'][0]@Rm.T).max(0)-(B['head'][0]@Rm.T).min(0))[0]; s=1.17/hw; c=np.array([f('head',0),min(B[k][0].min(0)[1] for k in B),f('chest',2)])
    B={k:(*tr(v[0],v[2],c,s),v[1],v[3]) for k,v in B.items()}; B={k:(P,U,N,I) for k,(P,N,U,I) in B.items()}
    if B['uaL'][0][:,0].mean()<0:       # left hand on +x
        B={(k[:-1]+('R' if k[-1]=='L' else 'L') if k[-1] in 'LR' else k):v for k,v in B.items()}
    lo={k:v[0].min(0) for k,v in B.items()}; hi_={k:v[0].max(0) for k,v in B.items()}; cz=(lo['chest'][2]+hi_['chest'][2])/2
    ov=lambda a,b:(np.maximum(lo[a],lo[b])+np.minimum(hi_[a],hi_[b]))/2; z0=np.array([0,1,1])
    J={'hips':ov('hips','chest')*z0,'chest':ov('hips','chest')*z0,'head':ov('chest','head')*z0}
    for q in 'LR':
        g=1 if q=='L' else -1; u='ua'+q; e=min(.3,(hi_[u][1]-lo[u][1])*.35); sh=ov('chest',u); sh[1]=hi_[u][1]-e; sh[0]=(lo[u][0]+.2) if g>0 else (hi_[u][0]-.2); J[u]=sh; J['la'+q]=ov(u,'la'+q); J['ha'+q]=ov('la'+q,'ha'+q); u='ul'+q; h=ov('hips',u); h[1]=hi_[u][1]-min(.3,(hi_[u][1]-lo[u][1])*.4); h[0]=(lo[u][0]+hi_[u][0])/2; J[u]=h; J['ll'+q]=ov(u,'ll'+q); J['fo'+q]=ov('ll'+q,'fo'+q)
    r=lambda v:[round(float(q),4) for q in v]; out=dict(v=2,n=name,h=round(float(hi_['head'][1]),3),hc=r((lo['head']+hi_['head'])/2),j={k:r(v) for k,v in J.items()},p={k:pack(*v) for k,v in B.items()},a=[])
    # hair and accessories: one per picture tile
    ti=np.where(reg=='hair')[0]; key=[(int(x[i]//256),int(max(0,(y[i]-568))//256)) if y[i]>=560 else (0,-1) for i in ti]
    for kk in sorted(set(key)):
        P,U,N,I=sub(m,ti[[q==kk for q in key]]); P,N=tr(P,N,c,s); cy=(P[:,1].min()+P[:,1].max())/2; out['a'].append(dict(t=f'{kk[0]},{kk[1]}',b='head' if P[:,1].max()>lo['head'][1]+.25 else 'chest',c=r((P.min(0)+P.max(0))/2),z=r(P.max(0)-P.min(0)),**pack(P,U,N,I)))
    return out,a,s,c
if __name__=='__main__':
    M=load(); seen={}
    for i,m in enumerate(M):
        if m['P'].max(0)[1]<200 or (m['P'].max(0)-m['P'].min(0))[1]<13: continue
        n=m['name'].replace('Mtl','').lower()+('' if m['name'] not in seen else 'b'); seen[m['name']]=1
        try: o,a,s,c=avatar(m,None,n)
        except Exception as e: print('SKIP',n,repr(e)[:150]); continue
        json.dump(o,open(f'out/{n}.json','w'),separators=(',',':'))
        if m['img']: im=ImageOps.flip(Image.open(D+m['img']).convert('RGBA')); im.save(f'out/{n}.png'); q=im.size[0]
        else: q=0
        import os; print(n,'tex',q,'turn',round(np.degrees(a)),'h',o['h'],'json',os.path.getsize(f'out/{n}.json')//1000,'K','acc',[(z['t'],z['b'],z['z']) for z in o['a']])
