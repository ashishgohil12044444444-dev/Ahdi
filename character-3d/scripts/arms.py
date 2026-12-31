# builds: body without the fused arms, clean coat sides, new arms with fingers, clean sword -> parts.npz + atlas.png
import re,numpy as np,cv2,trimesh
from PIL import Image,ImageDraw,ImageFilter
s=open('rig.py').read(); i=s.index('bpy.ops.wm.read_factory'); exec(s[:i].replace("import bpy,","import ").replace("from mathutils import Quaternion,Vector,Matrix",""))
nb=len(B); names=[b[0] for b in B]; TX=np.array(Image.open('tex_7_380.png').convert('RGB'))
def colat(uv): h,w=TX.shape[:2]; return TX[((1-uv[:,1])*(h-1)).clip(0,h-1).astype(int),(uv[:,0]*(w-1)).clip(0,w-1).astype(int)].astype(float)
if abs(colat(UV)[y>1.6].mean(0)-[150,195,220]).sum()>90: UVc=np.c_[UV[:,0],1-UV[:,1]]
else: UVc=UV
C=colat(UVc); blue=(C[:,2]-C[:,0]>28)&(C.max(1)>105); skin=(C[:,0]>165)&(C[:,0]-C[:,2]>18)&(C[:,2]>105)
# ---- cut field, >0 removed
fld=np.full(len(V),-1.)
for sd in(1,-1):
    X=(x-cx)*sd; bd=np.interp(y,[.60,.70,.82,1.0,1.18,1.30,1.36],[.175,.152,.150,.142,.128,.140,.165]); f=np.minimum.reduce([X-bd,y-.665,1.352-y,z+.035+.0*y]); fld=np.maximum(fld,f)
hair=blue&(z<.0); fld[hair&(z<-.02)]=-1
sfree=(d<.034)&(t>-.05)&((t<.44)|((t>.80)&(d<.034)));  fld[sfree]=1
Fs=F[(fld[F]<=0).all(1)]; cr=F[((fld[F]>0).any(1))&((fld[F]<=0).any(1))]
vv=[V]; uu=[UV]; ww=[W]; new=[]; nxt=len(V); cache={}
def cutp(a,b):
    global nxt
    k=(min(a,b),max(a,b))
    if k not in cache:
        q=fld[a]/(fld[a]-fld[b]); q=min(max(q,0),1); vv.append((V[a]+(V[b]-V[a])*q)[None]); uu.append((UV[a]+(UV[b]-UV[a])*q)[None]); ww.append((W[a]+(W[b]-W[a])*q)[None]); cache[k]=nxt; nxt+=1
    return cache[k]
for tr in cr:
    P=[]
    for i_ in range(3):
        a,b=tr[i_],tr[(i_+1)%3]
        if fld[a]<=0: P.append(a)
        if (fld[a]<=0)!=(fld[b]<=0): P.append(cutp(a,b))
    for k in range(1,len(P)-1): new.append([P[0],P[k],P[k+1]])
Vb=np.vstack(vv); Ub=np.vstack(uu); Wb=np.vstack(ww); Fb=np.vstack([Fs,np.array(new)])
# leftover skin of the old hands, and loose crumbs
Cb=colat(np.c_[Ub[:,0],1-Ub[:,1]] if UVc is not UV else Ub); sk=(Cb[:,0]>150)&(Cb[:,0]-Cb[:,2]>14)&(Cb[:,2]>140)&(Vb[:,1]<1.0)&(Vb[:,1]>.6)&(abs(Vb[:,0]-cx)>.10); sk|=(Cb[:,2]-Cb[:,0]>24)&(Cb.max(1)>100)&(Vb[:,1]<1.30)&(abs(Vb[:,0]-cx)>.095)&(Vb[:,2]>-.03); Fb=Fb[~sk[Fb].any(1)]
_,iv=np.unique(Vb.round(5),axis=0,return_inverse=True); iv=iv.ravel(); e=iv[np.r_[Fb[:,[0,1]],Fb[:,[1,2]]]]
from scipy.sparse.csgraph import connected_components
n=iv.max()+1; _,lab=connected_components(csr_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n))); fl=lab[iv[Fb[:,0]]]; cnt_=np.bincount(fl); Fb=Fb[cnt_[fl]>700]; print('components kept',sorted(cnt_[cnt_>700]),'dropped faces',cnt_[cnt_<=700].sum())
armc=[k for k,nm in enumerate(names) if nm[:-1] in('arm','fore','hand')]; swc=ID['sword']; Wb[:,armc]=0; Wb[:,swc]*=0
def bodyW(P):
    X,Y,Z=P.T; w=np.zeros((len(P),nb)); lo=1-ss(Y,.76,.88)
    for sd,n in((1,'L'),(-1,'R')):
        side=ss((X-cx)*sd,-.02,.02); c1=ss(-Y,-.80,-.5); w[:,ID['coat'+n]]+=lo*side*c1; w[:,ID['hips']]+=lo*side*(1-c1)
    up=1-lo; a=ss(Y,.88,.98); b=ss(Y,1.02,1.14); c=ss(Y,1.33,1.40); w[:,ID['hips']]+=up*(1-a); w[:,ID['spine']]+=up*a*(1-b); w[:,ID['chest']]+=up*b*(1-c); w[:,ID['neck']]+=up*c; return w
lowS=Wb.sum(1); k=lowS<.35; Wb[k]=bodyW(Vb[k]); Wb/=Wb.sum(1,keepdims=True)
# ---- coat sides: radial surface around the torso, holes filled smoothly
zc=.09; ys=np.linspace(.52,1.36,114); TH=240; th=np.arange(TH)*2*np.pi/TH; YY,TT=np.meshgrid(ys,th,indexing='ij'); D=np.stack([np.cos(TT),0*TT,np.sin(TT)],-1).reshape(-1,3); O=np.stack([0*TT+cx,YY,0*TT+zc],-1).reshape(-1,3)
bl=(Cb[:,2]-Cb[:,0]>24)&(Cb.max(1)>100); Fc=Fb[~bl[Fb].any(1)]; mc=trimesh.Trimesh(Vb,Fc,process=False); loc,ir,_=mc.ray.intersects_location(O,D,multiple_hits=True); r=np.linalg.norm(loc-O[ir],axis=1); lim=np.interp(ys,[.52,.8,1.0,1.3],[.30,.24,.20,.19])[ir//TH]; ok=r<lim; Rm=np.zeros(len(O)); np.maximum.at(Rm,ir[ok],r[ok]); Rm=Rm.reshape(YY.shape)
sidez=abs(np.cos(TT)); minr=np.interp(YY,[.52,.8,1.0,1.3],[.13,.11,.09,.07]); known=(Rm>minr); 
Xc=np.cos(TT)*Rm; bad=(sidez>.75)&(YY>.66)&(YY<1.30); known&=~bad
from scipy.ndimage import distance_transform_edt
ii=distance_transform_edt(~known,return_distances=False,return_indices=True); G=Rm[tuple(ii)]; el=lambda q:np.interp(q,[.52,.66,.85,1.0,1.2,1.30,1.36],[.262,.228,.178,.148,.142,.135,.115])
prior=1/np.sqrt((np.cos(TT)/el(YY))**2+(np.sin(TT)/np.interp(YY,[.52,.8,1.0,1.3],[.20,.14,.12,.12]))**2); i0=np.argmin(abs(ys-.650)); rw=np.where(Rm[i0]>.8*prior[i0],Rm[i0],prior[i0]); rw=cv2.GaussianBlur(np.tile(rw,3)[None].astype(np.float32),(0,0),3)[0,TH:2*TH]; sb=ss(YY,.65,.90); prior=np.where(sidez>.3,rw[None]*(1-sb)+prior*sb,prior); known&=(Rm>.80*prior)|(sidez<.4); ii=distance_transform_edt(~known,return_distances=False,return_indices=True); G=Rm[tuple(ii)]; G=np.where(known,Rm,np.where(sidez>.8,prior,G))
for _ in range(500):
    q=(np.roll(G,1,1)+np.roll(G,-1,1)+np.vstack([G[:1],G[:-1]])+np.vstack([G[1:],G[-1:]]))/4; G=np.where(known,Rm,.985*q+.015*prior)
G=cv2.GaussianBlur(np.hstack([G]*3).astype(np.float32),(0,0),2)[:,TH:2*TH]-.004
hole=~known; hole=cv2.dilate(np.hstack([hole]*3).astype(np.uint8),np.ones((5,7)))[:,TH:2*TH]>0; hole&=(sidez>.30)&(YY>.628)
Pp=O+D*G.reshape(-1,1); gi=np.arange(len(O)).reshape(YY.shape); q=np.stack([gi[:-1],np.roll(gi,-1,1)[:-1],np.roll(gi,-1,1)[1:],gi[1:]],-1)[hole[:-1]&hole[1:]]; Fp=np.vstack([q[:,[0,2,1]],q[:,[0,3,2]]])
parts=[]   # V,F,UV(px in atlas),{bone:w}
nm=trimesh.Trimesh(Pp,Fp,process=False); 
if (nm.face_normals*(nm.triangles_center-[cx,0,zc])).sum()<0: Fp=Fp[:,::-1]
AT=2048
def box(u,v,b): return np.c_[b[0]+14+u*(b[2]-b[0]-28),b[1]+14+v*(b[3]-b[1]-28)]
bS,bL,bC,bP,bSc,bH,bG,bK,bN=(0,0,1024,700),(1024,0,2048,700),(0,700,1024,1000),(1024,700,2048,1400),(1100,1400,1300,2048),(1400,1400,1700,2048),(0,1400,256,1500),(0,1500,512,2048),(512,1500,700,1700)
tu=(TT/np.pi)%1; parts.append((Pp,Fp,box(tu.ravel(),1-((YY-.52)/.84).ravel(),bP),bodyW(Pp),{}))
# ---- arms (bind pose: 40 degrees out, straight)
A0=np.radians(40); bones=[]; jo={}
def tube(o,d,a,b,prof,bx,n=48,ov=1.0,vr=None):
    # prof: (t,r) list, a/b cross axes, u=.5 faces a
    pr=np.array(prof,float); tt=pr[:,0]; an=np.linspace(-np.pi,np.pi,n+1); P=o+tt[:,None,None]*d+pr[:,1][:,None,None]*(np.cos(an)[None,:,None]*a*ov+np.sin(an)[None,:,None]*b); 
    v=(tt-(vr or (tt.min(),tt.max()))[0])/np.ptp(vr or (tt.min(),tt.max())); U=np.stack(np.broadcast_arrays((an/(2*np.pi)+.5)[None],v.clip(0,1)[:,None]),-1).reshape(-1,2); g=np.arange(len(pr)*(n+1)).reshape(len(pr),n+1); f=np.vstack([np.stack([g[:-1,:-1],g[1:,:-1],g[1:,1:]],-1).reshape(-1,3),np.stack([g[:-1,:-1],g[1:,1:],g[:-1,1:]],-1).reshape(-1,3)]); V_=P.reshape(-1,3); T_=np.repeat(tt,n+1)
    ax=np.cross(a,b)@d
    return V_,(f[:,::-1] if ax>0 else f),box(U[:,0],U[:,1],bx),T_
LU,LF=.245,.215
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
def caps(P,a,b,ra,rb): ab=b-a; h=np.clip((P-a)@ab/(ab@ab),0,1); return np.linalg.norm(P-a-h[...,None]*ab,axis=-1)-(ra+(rb-ra)*h)
from skimage.measure import marching_cubes
# hand in local coords: l along fingers, p toward thumb, q toward palm
FG={'i':((.074,.0265,0),(.036,.022,.018),9,.0092),'m':((.078,.0085,-.001),(.040,.025,.019),2,.0094),'r':((.075,-.0095,0),(.037,.023,.018),-5,.0090),'p':((.068,-.0265,.002),(.029,.018,.016),-14,.0080),'t':((.022,.024,.008),(.030,.027,.022),0,.0110)}
JF={}
for k,(b0,ln,sp,rad) in FG.items():
    p=[np.array(b0)]; 
    for j_,l_ in enumerate(ln):
        if k=='t': di=np.array([.62+.14*j_,.72-.13*j_,.22]); 
        else: di=np.array([np.cos(np.radians(sp)),np.sin(np.radians(sp)),.06+.05*j_])
        p.append(p[-1]+di/np.linalg.norm(di)*l_)
    JF[k]=p
hx=.0016; gl=np.arange(-.03,.19,hx); gp=np.arange(-.066,.092,hx); gq=np.arange(-.03,.05,hx); GR=np.stack(np.meshgrid(gl,gp,gq,indexing='ij'),-1); Q=GR.reshape(-1,3); sc=np.array([1,1,1.])
palm=caps(Q,np.array([-.03,0,0]),np.array([.012,0,0]),.0205,.0200)
for k,rr in(('i',.0135),('m',.0135),('r',.0130),('p',.0122)): palm=smin(palm,caps(Q,np.array([.012,FG[k][0][1]*.45,0]),np.array(FG[k][0])-[.004,0,0],.0165,rr),.010)
palm=smin(palm,caps(Q,np.array([.016,.012,.006]),JF['t'][0],.0165,.0145),.012); fs={}
for k in FG:
    r0=FG[k][3]; d_=np.full(len(Q),9.)
    for j_ in range(3): d_=smin(d_,caps(Q,JF[k][j_],JF[k][j_+1],r0*(1-.09*j_),r0*(1-.09*(j_+1))),.002)
    fs[k]=d_
allf=np.min(list(fs.values()),0); sd=smin(palm,allf,.009); vh,fh,_,_=marching_cubes(sd.reshape(GR.shape[:3]),0,spacing=(hx,)*3); vh+=[gl[0],gp[0],gq[0]]; mh=trimesh.Trimesh(vh,fh); mh=max(mh.split(only_watertight=False),key=lambda q:len(q.faces)); trimesh.smoothing.filter_taubin(mh,iterations=6)
try: mh=mh.simplify_quadric_decimation(face_count=9000)
except Exception as ex: print('no decimation',ex)
if mh.volume<0: mh.invert()
vh=np.array(mh.vertices); fh=np.array(mh.faces); keys=list(FG); segd=np.stack([np.minimum.reduce([caps(vh,JF[k][j],JF[k][j+1],0,0) for j in range(3)]) for k in keys],1); own=segd.argmin(1); near=segd.min(1)
# weights along own finger
hw={'hand':np.zeros(len(vh))}; [hw.setdefault(k+str(j),np.zeros(len(vh))) for k in keys for j in range(3)]
nail=np.zeros(len(vh),bool); nh=np.array(mh.vertex_normals)
for a_,k in enumerate(keys):
    me_=own==a_; J_=JF[k]; pos=np.full((len(vh)),0.); dirs=[(J_[j+1]-J_[j])/np.linalg.norm(J_[j+1]-J_[j]) for j in range(3)]
    st=lambda j,wd:ss((vh-J_[j])@dirs[j],-wd,wd)
    w0=st(0,.011)*(1-ss(near,FG[k][3]*1.7,FG[k][3]*2.6) if k=='t' else 1); w1=st(1,.006); w2=st(2,.005); hw['hand'][me_]=(1-w0)[me_]; hw[k+'0'][me_]=(w0*(1-w1))[me_]; hw[k+'1'][me_]=(w0*w1*(1-w2))[me_]; hw[k+'2'][me_]=(w0*w1*w2)[me_]
    al=(vh-J_[3])@dirs[2]; bk=np.array([0,0,-1.]) if k!='t' else np.array([-.45,.45,-.75])/np.linalg.norm([.45,.45,.75]); nail|=me_&(al>-.009)&(al<.004)&(nh@bk>.80)
print('hand',len(vh),len(fh),'nail',nail.sum())
for sdn,n in((1,'L'),(-1,'R')):
    d_a=np.array([sdn*np.sin(A0),-np.cos(A0),0]); out=np.array([sdn*np.cos(A0),np.sin(A0),0]); fw=np.array([0,0,1.]); S0=np.array([cx+sdn*.142,1.282,.062]); El=S0+d_a*LU; Wr=El+d_a*LF
    J['arm'+n]=tuple(S0); J['fore'+n]=tuple(El); J['hand'+n]=tuple(Wr); 
    dome=[(-.064*np.cos(q_),.064*np.sin(q_)) for q_ in np.linspace(.02,np.pi/2,9)]
    P=tube(S0,d_a,out,fw,dome+[(.03,.0610),(.07,.0605),(.11,.0615),(.145,.0635),(.168,.0655),(.172,.0645),(.171,.0600),(.150,.055)],bS,vr=(-.062,.172)); parts.append((*P[:3],None,{'arm'+n:np.ones(len(P[0]))}))
    pr=[(q_,np.interp(q_,[.10,.18,LU-.03,LU,LU+.05,LU+.13],[.049,.0475,.0435,.0425,.0415,.0365])+.0010*np.sin(q_*130)) for q_ in np.linspace(.10,LU+.135,42)]
    P=tube(S0,d_a,out,fw,pr,bL,ov=1.04); w_=ss(P[3],LU-.045,LU+.045); parts.append((*P[:3],None,{'arm'+n:1-w_,'fore'+n:w_}))
    c0=LU+.108; P=tube(S0,d_a,out,fw,[(c0+.012,.036),(c0+.001,.0445),(c0,.0465),(c0+.003,.0480),(c0+.03,.0468),(c0+.06,.0452),(c0+.092,.0440),(c0+.096,.0425),(c0+.094,.0385),(c0+.078,.030),(c0+.075,.004)],bC,vr=(c0,c0+.096)); parts.append((*P[:3],None,{'fore'+n:np.ones(len(P[0]))}))
    M3=np.stack([d_a,fw,-out],0); H0=Wr-d_a*.004; Pv=H0+vh@M3; f_=fh if np.linalg.det(M3)>0 else fh[:,::-1]; uvh=box(.5+vh[:,1]*5,(vh[:,0]+.03)/.22,bK); parts.append((Pv,f_,uvh,None,{('hand'+n if k=='hand' else k+n):w for k,w in hw.items()}))
    J['fing'+n]=tuple(H0+np.array([.075,0,0])@M3); 
    for k in keys:
        for j in range(4): J[f'{k}{j}{n}']=tuple(H0+JF[k][j]@M3)
        for j in range(3): B.append((f'{k}{j}{n}',f'{k}{j+1}{n}',('hand'+n) if j==0 else f'{k}{j-1}{n}'))
# ---- sword on the same line as the old one
ax=SB-SA; Ls=np.linalg.norm(ax); ax/=Ls; e1=np.cross(ax,[0,1,0]); e1/=np.linalg.norm(e1); e2=np.cross(ax,e1); g=.735*Ls; SR=.0205
cap0=[(-.004,.001),(-.002,.012),(.004,SR),(.03,SR)]; pr=cap0+[(q_,SR) for q_ in np.linspace(.05,g-.012,14)]; P=tube(SA,ax,e1,e2,pr,bSc,n=20,ov=.72); parts.append((*P[:3],None,{'sword':np.ones(len(P[0]))}))
P=tube(SA,ax,e1,e2,[(g+.004,.0185),(g+.05,.0185),(g+.15,.0175),(Ls-.02,.0185),(Ls,.0195),(Ls+.008,.0175),(Ls+.012,.010),(Ls+.013,.0005)],bH,n=20,ov=.8); parts.append((*P[:3],None,{'sword':np.ones(len(P[0]))}))
P=tube(SA,ax,e1,e2,[(g-.012,.001),(g-.012,.020),(g-.005,.022),(g-.005,.046),(g-.003,.048),(g+.002,.048),(g+.004,.046),(g+.004,.001)],bG,n=8,ov=.85); parts.append((*P[:3],None,{'sword':np.ones(len(P[0]))}))
J['sword']=tuple(SA+ax*g*.9); J['swordtip']=tuple(SA+ax*Ls); B=[(a,'swordtip' if a=='sword' else b,c) for a,b,c in B]
# ---- atlas
SS=2; im=Image.new('RGB',(AT*SS,AT*SS),(38,38,44)); dr=ImageDraw.Draw(im)
gold=(203,170,100); gd=(150,118,62); ink=(16,16,22); coat=(43,43,49); cs=(29,29,35); sl=(46,49,62); ssd=(32,34,46)
def R_(b,c): dr.rectangle([b[0]*SS,b[1]*SS,b[2]*SS,b[3]*SS],fill=c)
def poly(b,pts,c): dr.polygon([((b[0]+u*(b[2]-b[0]))*SS,(b[1]+v*(b[3]-b[1]))*SS) for u,v in pts],fill=c)
def line(b,pts,c,w): dr.line([((b[0]+u*(b[2]-b[0]))*SS,(b[1]+v*(b[3]-b[1]))*SS) for u,v in pts],fill=c,width=int(w*SS),joint='curve')
def fold(b,u,v,w,h,c,sk=0): poly(b,[(u,v),(u+w*.5+sk*.3,v+h*.35),(u+sk,v+h),(u-w*.35+sk*.4,v+h*.45)],c)
rg=np.random.default_rng(4)
R_(bS,coat)
for _ in range(16): fold(bS,rg.uniform(.02,.95),rg.uniform(.25,.65),rg.uniform(.03,.07),rg.uniform(.18,.4),cs,rg.uniform(-.05,.05))
for o_ in(-1,1):
    pts=[(.5+o_*.075,0),(.5+o_*.075,.62),(.5,.76)]; line(bS,pts,ink,20); line(bS,pts,gold,13)
line(bS,[(.5,.76),(.5,.965)],ink,20); line(bS,[(.5,.76),(.5,.965)],gold,13); line(bS,[(0,.955),(1,.955)],ink,5); line(bS,[(0,.90),(1,.90)],ink,3)
R_(bL,sl)
for _ in range(22): fold(bL,rg.uniform(.02,.95),rg.uniform(.12,.8),rg.uniform(.04,.09),rg.uniform(.08,.2),ssd,rg.uniform(-.1,.1))
for u in(.18,.8): fold(bL,u,.40,.12,.18,ssd,.08); line(bL,[(u-.03,.42),(u+.05,.50)],ink,3)
R_(bC,coat); R_((0,700,1024,745),gold); line(bC,[(0,.155),(1,.155)],ink,6); 
for u,l_ in((.36,.36),(.40,.27),(.62,.30)): line(bC,[(u,.1),(u,l_)],gold,14)
for _ in range(9): fold(bC,rg.uniform(.05,.95),.3,.05,rg.uniform(.3,.6),cs)
line(bC,[(0,.93),(1,.93)],ink,4)
R_(bP,(41,41,46))
for _ in range(16): u=rg.uniform(.02,.95); fold(bP,u,rg.uniform(.05,.6),rg.uniform(.03,.08),rg.uniform(.25,.45),(31,31,36),rg.uniform(-.04,.04))
R_(bSc,(45,38,40)); L_=1024
R_(bG,(214,178,96)); R_(bH,(74,34,40))
[R_((0,1500+j,512,1501+j),tuple(int(p+(q-p)*max(0,(j/548-.72)/.28)) for p,q in zip((251,222,203),(249,205,188)))) for j in range(548)]; R_(bN,(253,232,222))
im=im.resize((AT,AT),Image.LANCZOS); A=np.array(im)
# scabbard and handle strips run along v: redraw rotated
sc_=np.array(im.crop(bSc)); hh,wl=sc_.shape[:2]; vv_=np.linspace(0,1,hh); sc2=np.zeros_like(sc_)+np.uint8([46,39,41]); sc2[(vv_<.045)|((vv_>.36)&(vv_<.38))|((vv_>.40)&(vv_<.42))]=gold; sc2[(vv_>.955)]=gold; sc2[:,int(.60*wl):int(.66*wl)][sc2[:,int(.60*wl):int(.66*wl)].sum(-1)<200]=(84,76,80); A[bSc[1]:bSc[3],bSc[0]:bSc[2]]=sc2
hh,wl=648,300; vv_,uu_=np.mgrid[:hh,:wl]/np.array([hh,wl])[:,None,None]; hd=np.zeros((hh,wl,3))+[72,32,38]; di=(abs(((vv_*9)%1)-.5)+abs(((uu_*4)%1)-.5)*1.2)<.24; hd[di]=[216,200,166]; hd[(abs(((vv_*9)%1)-.5)+abs(((uu_*4)%1)-.5)*1.2>.24)&(abs(((vv_*9)%1)-.5)+abs(((uu_*4)%1)-.5)*1.2<.30)]=[40,16,20]; hd[vv_>.86]=gold; hd[vv_<.05]=gold; A[1400:2048,1400:1700]=hd
Image.fromarray(A).save('atlas.png')
bn=[b[0] for b in B]; Bi={n:i for i,n in enumerate(bn)}; VV=[];FF=[];UU=[];WW=[];o=0
for P,f,uv,w0,wd in parts:
    w=np.zeros((len(P),len(bn))); 
    if w0 is not None: w[:,:nb]=w0
    for k,a in wd.items(): w[:,Bi[k]]=a
    VV.append(P);FF.append(np.asarray(f)+o);UU.append(np.c_[uv[:,0]/AT,1-uv[:,1]/AT]);WW.append(w/np.maximum(w.sum(1,keepdims=True),1e-6));o+=len(P)
Wb=np.c_[Wb,np.zeros((len(Wb),len(bn)-nb))]; use=np.unique(Fb); mp=-np.ones(len(Vb),int); mp[use]=np.arange(len(use))
import pickle; pickle.dump(dict(body=(Vb[use],mp[Fb],Ub[use],Wb[use]),add=(np.vstack(VV),np.vstack(FF),np.vstack(UU),np.vstack(WW)),B=B,J=J,flip=UVc is not UV),open('parts.pkl','wb')); print('body',len(use),len(Fb),'new',o,'bones',len(B))
for nme,(P,f,u,w),tx in(('b',(Vb[use],mp[Fb],Ub[use],0),'tex_7_380.png'),('n',(np.vstack(VV),np.vstack(FF),np.vstack(UU),0),'atlas.png')):
    trimesh.Trimesh(P,f,process=False,visual=trimesh.visual.TextureVisuals(uv=u,image=Image.open(tx))).export(f'q{nme}.glb')
