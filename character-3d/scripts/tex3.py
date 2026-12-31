# usage: tex.py seed_res faces texsize -> tex_<name>.glb
import sys,numpy as np,trimesh,cv2,time
from numba import njit,prange
from PIL import Image
from scipy.optimize import minimize
from scipy.spatial import cKDTree
import fast_simplification,xatlas
nm,NF,TS=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); t0=time.time()
m=trimesh.load(f'raw{nm}.ply',process=True)
m=m;cs=[c for c in m.split(only_watertight=False) if len(c.faces)>300]; m=trimesh.util.concatenate(cs)
trimesh.smoothing.filter_taubin(m,iterations=6)
v,f=fast_simplification.simplify(np.asarray(m.vertices,np.float32),np.asarray(m.faces),target_count=NF); m=trimesh.Trimesh(v,f,process=True)
c=(m.bounds[0]+m.bounds[1])/2; m.apply_translation([0,-m.bounds[0][1],0]); m.apply_scale(1.7/m.bounds[1][1])

from collections import namedtuple
SA,SB=np.array([.3393,.3989,-.4741]),np.array([.0137,1.0925,.4643])
def sword(P):
    # centre line of the sword, refined from the mesh itself
    t=(P-SA)@(SB-SA)/((SB-SA)@(SB-SA)); return t,np.linalg.norm(P-SA-np.clip(t,0,1)[:,None]*(SB-SA),axis=1)
V0=np.asarray(m.vertices); L=np.linalg.norm(SB-SA); ct=[]
for a in np.linspace(0,1,24):
    t_,d_=sword(V0); q=V0[(abs(t_-a)<.03)&(d_<.05)]; ct.append((a,*(np.median(q,0) if len(q)>8 else [np.nan]*3)))
ct=np.array(ct); base=SA+ct[:,:1]*(SB-SA); off=ct[:,1:]-base; free=(ct[:,0]<.42)|(ct[:,0]>.78); g_=np.isfinite(off[:,0])&free; OFF=[np.polyfit(ct[g_,0],off[g_,i],2) for i in range(3)]; print('sword offsets',off[g_].round(3).tolist())
def sword(P):
    t=(P-SA)@(SB-SA)/((SB-SA)@(SB-SA)); tc=np.clip(t,0,1); c=SA+tc[:,None]*(SB-SA)+np.stack([np.polyval(o,tc) for o in OFF],1); e=P-c; return t,np.linalg.norm(e,axis=1),e
print('mesh',len(m.faces),m.bounds.round(2).tolist(),time.time()-t0,flush=True)
@njit
def rast(P,F,A,W,H):
    Z=np.full((H,W),-1e9,np.float32); O=np.zeros((H,W,A.shape[1]),np.float32); I=np.full((H,W),-1,np.int32)
    for i in range(len(F)):
        a,b,c=P[F[i,0]],P[F[i,1]],P[F[i,2]]; d=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
        if abs(d)<1e-12: continue
        x0=max(0,int(np.floor(min(a[0],b[0],c[0])))); x1=min(W-1,int(np.ceil(max(a[0],b[0],c[0])))); y0=max(0,int(np.floor(min(a[1],b[1],c[1])))); y1=min(H-1,int(np.ceil(max(a[1],b[1],c[1]))))
        for y in range(y0,y1+1):
            for x in range(x0,x1+1):
                px=x+.5;py=y+.5
                w1=((px-a[0])*(c[1]-a[1])-(py-a[1])*(c[0]-a[0]))/d; w2=((b[0]-a[0])*(py-a[1])-(b[1]-a[1])*(px-a[0]))/d; w0=1-w1-w2
                if w0<-1e-3 or w1<-1e-3 or w2<-1e-3: continue
                z=w0*a[2]+w1*b[2]+w2*c[2]
                if z>Z[y,x]:
                    Z[y,x]=z; I[y,x]=i
                    for k in range(A.shape[1]): O[y,x,k]=w0*A[F[i,0],k]+w1*A[F[i,1],k]+w2*A[F[i,2],k]
    return Z,O,I

# anime face: lay fringe, eyes and nose on one smooth surface so the drawn face never tears
def flat(m):
    V=np.array(m.vertices); F=np.asarray(m.faces); s=1000; X0,Y0=-.24,1.34; w,h=360,330
    P_=np.c_[(V[:,0]-X0)*s,(V[:,1]-Y0)*s,V[:,2]]; Z=rast(P_.astype(np.float64),F,np.zeros((len(V),1)),w,h)[0]; ok=(Z>-1e8).astype(np.float32); Zf=np.where(ok>0,Z,0)
    b=lambda a:cv2.GaussianBlur(a,(0,0),17); sm=b(Zf)/np.maximum(b(ok),1e-3); sm=cv2.GaussianBlur(sm,(0,0),6)
    yy,xx=np.mgrid[:h,:w]; x=xx/s+X0; y=yy/s+Y0; e=np.maximum(abs(x+.063)/.112,abs(y-1.505)/.105); k=np.clip((1.18-e)/.3,0,1); k=k*k*(3-2*k)
    ix=np.clip(P_[:,0].astype(int),0,w-1); iy=np.clip(P_[:,1].astype(int),0,h-1); ins=(P_[:,0]>0)&(P_[:,0]<w)&(P_[:,1]>0)&(P_[:,1]<h); near=np.clip((V[:,2]-(Zf[iy,ix]-.09))/.03,0,1); a=k[iy,ix]*ins*near
    V[:,2]=V[:,2]*(1-a)+(sm[iy,ix]-.5*(np.maximum(sm[iy,ix]-V[:,2],0)>.03)*.004)*a; return trimesh.Trimesh(V,F,process=False)
m=flat(m)
AX={'front':(np.r_[1,0,0],np.r_[0,0,1]),'left':(np.r_[0,0,-1],np.r_[1,0,0]),'back':(np.r_[-1,0,0],np.r_[0,0,-1]),'right':(np.r_[0,0,1],np.r_[-1,0,0])}
V=np.asarray(m.vertices); t_,d_,_=sword(V); SW=d_<.05; N=np.asarray(m.vertex_normals); F=np.asarray(m.faces); FB=F[~SW[F].any(1)]; IM={}; FIT={}; dbg=[]
for k,(r,d) in AX.items():
    im=np.array(Image.open(f'p_{k}.png')); H,W=im.shape[:2]; q=cv2.resize(im[...,3],(W//4,H//4),interpolation=cv2.INTER_AREA)>127; ys,xs=np.where(q)
    x=V@r; y=V[:,1]; sc=(ys.max()-ys.min()+1)/1.7
    def sil(p): return rast(np.c_[x*p[0]+p[2],-y*p[1]+p[3],V@d].astype(np.float64),FB,np.zeros((len(V),1)),W//4,H//4)[0]>-1e8
    def cost(p): s=sil(p); return 1-(s&q).sum()/(s|q).sum()
    b=[sc,sc,xs.mean()-(x.mean())*sc,ys.max()+1.]; b=min(([b[0],b[1],b[2]+dx,b[3]] for dx in range(-40,41,8)),key=cost)
    R=minimize(cost,b,method='Nelder-Mead',options=dict(maxfev=90,initial_simplex=[b]+[list(np.array(b)+e) for e in np.diag([sc*.03,sc*.03,6,6])])); p=R.x; print(k,'IoU',round(1-R.fun,3),p.round(1),flush=True)
    s=sil(p); dbg.append(np.dstack([s*255,q*255,s*0]).astype(np.uint8)); FIT[k]=p*4
    if k in('left','right'):
        ext=lambda M:np.array([(np.where(r_)[0][[0,-1]] if r_.any() else (np.nan,np.nan)) for r_ in M],float)
        a,b_=ext(s),ext(q); D=np.where(np.isfinite(a)&np.isfinite(b_),b_-a,np.nan); yy=np.arange(len(D))
        from scipy.ndimage import median_filter,gaussian_filter1d
        D=np.stack([gaussian_filter1d(median_filter(np.interp(yy,yy[np.isfinite(D[:,i])],D[np.isfinite(D[:,i]),i]),31),9) for i in (0,1)],1).clip(-45,45); a=np.stack([gaussian_filter1d(np.interp(yy,yy[np.isfinite(a[:,i])],a[np.isfinite(a[:,i]),i]),6) for i in(0,1)],1)
        X,Y=np.meshgrid(np.arange(W),np.arange(H)); y4=np.clip(Y/4,0,len(D)-1).astype(int); u=np.clip((X/4-a[y4,0])/(a[y4,1]-a[y4,0]+1),0,1); mx=X+4*(D[y4,0]*(1-u)+D[y4,1]*u)
        im=cv2.remap(im,mx.astype(np.float32),Y.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)
    IM[k]=im
Image.fromarray(np.hstack(dbg)).resize((1728,576)).save(f'fit_{nm}.jpg')
vm,idx,uv=xatlas.parametrize(V.astype(np.float32),F.astype(np.uint32)); V=V[vm]; N=N[vm]; F=idx.astype(np.int64); print('uv',time.time()-t0,flush=True)
_,A,I=rast(np.c_[uv*TS,np.zeros(len(uv))].astype(np.float64),F,np.c_[V,N].astype(np.float64),TS,TS); M=I>=0; P=A[M][:,:3]; Q=A[M][:,3:]; Q/=np.linalg.norm(Q,axis=1,keepdims=True)+1e-9
C=np.zeros((len(P),3)); Wt=np.zeros(len(P)); 
for k,(r,d) in AX.items():
    im=IM[k]; H,W=im.shape[:2]; p=FIT[k]; h=2
    Z=rast(np.c_[(V@r*p[0]+p[2])/h,(-V[:,1]*p[1]+p[3])/h,V@d].astype(np.float64),F,np.zeros((len(V),1)),W//h,H//h)[0]; Z=cv2.dilate(Z,np.ones((3,3)))
    X=(P@r*p[0]+p[2]).astype(np.float32); Y=(-P[:,1]*p[1]+p[3]).astype(np.float32)
    al=(im[...,3]>200).astype(np.uint8); dt=cv2.distanceTransform(al,cv2.DIST_L2,3); bgr=im[...,:3].copy()
    # bleed inner colours outward so silhouettes never pick up the background
    lab=cv2.distanceTransformWithLabels((dt<=7).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)[1]; yy,xx=np.where(dt>7); LUT=np.zeros((lab.max()+1,2),np.int32); LUT[lab[yy,xx]]=np.c_[yy,xx]; j=LUT[lab]; bl=bgr[j[...,0],j[...,1]]
    g=lambda t,i=cv2.INTER_LINEAR: np.concatenate([cv2.remap(t,X[a:a+30000,None],Y[a:a+30000,None],i,borderMode=cv2.BORDER_REPLICATE)[:,0] for a in range(0,len(X),30000)])
    col=g(bl).astype(np.float64); z=g(Z); far=g(cv2.distanceTransform(1-al,cv2.DIST_L2,3))
    vis=(P@d>z-.012)&(far<24); nd=np.clip(Q@d,0,1); sm=lambda x,a,b:(lambda q:q*q*(3-2*q))(np.clip((x-a)/(b-a),0,1)); hd=P[:,1]>1.36; fb=k in('front','back'); w=np.where(vis,sm(nd,.18,.42)*(1 if fb else .03)+(1e-3*nd if fb else 0),0)
    C+=col*w[:,None]; Wt+=w; print(k,'seen',round((w>0).mean(),3),flush=True)
ok=Wt>2e-3; C[ok]/=Wt[ok,None]; print('covered',ok.mean())
D,i=cKDTree(np.c_[P[ok],Q[ok]*.04][::3]).query(np.c_[P[~ok],Q[~ok]*.04],k=4,workers=-1); w=1/(D+1e-4); C[~ok]=(C[ok][::3][i]*w[...,None]).sum(1)/w.sum(1)[:,None]

t_,d_,e_=sword(P); u_=t_; on=(d_<.034)&(t_>-.02)&(t_<1.02)
ax=(SB-SA)/L; r1=np.cross(ax,[0,1,0]); r1/=np.linalg.norm(r1); r2=np.cross(ax,r1); ang=np.arctan2(e_@r2,e_@r1)/np.pi
ins=on.copy(); G=.74; near=(abs(t_-G)<.03)&(d_<.075)
gold=np.r_[196,164,84.]; bk=np.r_[44,38,40.]; S_=np.tile(bk,(len(P),1)); hl=np.clip((e_@r1)/.02,-1,1); S_+=(np.clip(-e_@np.cross(ax,[1,0,0])/.02,0,1)**3)[:,None]*18
cap=(t_<.035)|((t_>.27)&(t_<.285))|((t_>.30)&(t_<.315)); S_[cap]=gold; h_=t_>G+.02; z1=((t_*46+ang*2)%1); z2=((t_*46-ang*2)%1); dia=h_&(z1<.42)&(z2<.42); S_[h_]=np.r_[70,34,38.]; S_[dia]=np.r_[222,206,170.]; S_[t_>.975]=gold; S_[near&(abs(t_-G)<.022)]=gold
S_[dia]=np.r_[150,128,104.]; near&=d_<.04; sel=(ins&((t_<.57)|(t_>G-.03)))|(near&(abs(t_-G)<.02)); C[sel]=S_[sel]; print('sword texels',sel.mean())

# thin strands behind the coat are hair, whatever picture landed on them
MM=trimesh.Trimesh(V,F,process=False); O=V-N*1e-3; zone=(V[:,1]>.88)&(V[:,1]<1.33)&(V[:,2]<.25); th=np.full(len(V),9.)
iv=np.where(zone)[0]; loc,ir,_=MM.ray.intersects_location(O[iv],-N[iv],multiple_hits=False); th[iv[ir]]=np.linalg.norm(loc-O[iv[ir]],axis=1); tt=cKDTree(V); 
thp=np.median(th[tt.query(P,k=12,workers=-1)[1]],1); lum=C.max(1); blue=C[:,2]-C[:,0]
hs=(P[:,1]>.965+.03*np.sin(P[:,0]*70))&(P[:,1]<1.27+.035*np.sin(P[:,0]*110))&((P[:,2]<.05)|((P[:,1]<1.13)&(abs(P[:,0]+.063)>.205)&(P[:,2]<.24)&(P[:,1]>.985)&(thp<.045)))&(thp<.05)&((lum<125)|(blue<25)|((lum>200)&(blue<22)))&(d_>.05)
sh=np.clip(.55+.45*Q[:,1]+.25*np.sin(P[:,0]*150+P[:,2]*110),0,1)[:,None]; C[hs]=(np.r_[116,164,196.]*(1-sh)+np.r_[163,205,224.]*sh)[hs]; h2=(P[:,1]>1.395)&(P[:,2]<.12)&((lum<112)|(blue<18)); C[h2]=(np.r_[116,164,196.]*(1-sh)+np.r_[163,205,224.]*sh)[h2]; print('hair fixed',hs.mean())
np.savez_compressed('bake.npz',P=P,Q=Q,M=M,C=C,Wt=Wt)
T=np.zeros((TS,TS,3),np.uint8); T[M]=C.clip(0,255); lab=cv2.distanceTransformWithLabels((~M).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)[1]; yy,xx=np.where(M); LUT=np.zeros((lab.max()+1,2),np.int32); LUT[lab[yy,xx]]=np.c_[yy,xx]; j=LUT[lab]; T=T[j[...,0],j[...,1]]
Image.fromarray(T).save(f'tex_{nm}.png'); uv2=uv.copy(); uv2[:,1]=1-uv2[:,1]
mat=trimesh.visual.material.PBRMaterial(baseColorTexture=Image.fromarray(T),metallicFactor=0,roughnessFactor=1); g=trimesh.Trimesh(V,F,vertex_normals=N,visual=trimesh.visual.TextureVisuals(uv=uv2,material=mat),process=False); g.export(f'tex_{nm}.glb'); print('done',time.time()-t0)
