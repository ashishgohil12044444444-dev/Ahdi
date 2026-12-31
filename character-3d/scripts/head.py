# new face (own clean surface, redrawn) + separate fringe layer in front of it + tidy side hair
import numpy as np,cv2,pickle,trimesh
from PIL import Image,ImageDraw,ImageFilter
from scipy.interpolate import splprep,splev,RegularGridInterpolator
from tex3lib import rast
D=pickle.load(open('parts.pkl','rb')); V,F,UV,W=D['body']; B=D['B']; cx=-.063; ss=lambda x,a,b:(lambda q:q*q*(3-2*q))(np.clip((x-a)/(b-a),0,1))
PX=np.array([552.4,600.5,465.7,1094.])*4
def r2w(p): p=np.asarray(p,float); return np.c_[((1300+p[:,0]/1.5)-PX[2])/PX[0]-cx,(PX[3]-250-p[:,1]/1.5)/PX[1]]   # reference px -> (X,y)
def smooth(p,n=200,closed=False):
    p=np.asarray(p,float); p=np.vstack([p,p[:1]]) if closed else p; t,_=splprep(p.T,s=0,per=closed,k=min(3,len(p)-1)); return np.array(splev(np.linspace(0,1,n),t)).T
# ---- old front surface of the head
X0,Y0,S=-.16,1.34,1000; gw,gh=320,360; P_=np.c_[(V[:,0]-cx-X0)*S,(V[:,1]-Y0)*S,V[:,2]]; Z=rast(P_.astype(np.float64),F,np.zeros((len(V),1)),gw,gh)[0]; ok=(Z>.12).astype(np.float32); Zf=np.where(ok>0,Z,0).astype(np.float32); b=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s); H=b(Zf,15)/np.maximum(b(ok,15),1e-3); H=np.where(b(ok,15)>.02,H,.2)
from scipy.ndimage import map_coordinates
Hf=lambda X,y:map_coordinates(H,[(np.asarray(y)-Y0)*S,(np.asarray(X)-X0)*S],order=1,mode='nearest')
# ---- face surface
jaw=[(366,905),(392,948),(432,1002),(492,1052),(562,1100),(600,1122),(640,1133),(680,1122),(720,1102),(790,1050),(848,1000),(888,944),(912,900)]; jw=r2w(jaw); jw[:,0]-=(jw[0,0]+jw[-1,0])/2; jw=np.c_[(jw[:,0]-jw[::-1,0])/2,(jw[:,1]+jw[::-1,1])/2]
out=np.vstack([jw,[(.098,1.505),(.101,1.54),(.094,1.58),(.070,1.607),(.03,1.618),(-.03,1.618),(-.070,1.607),(-.094,1.58),(-.101,1.54),(-.098,1.505)]]); OL=smooth(out,241,True)[:-1]; C0=np.array([0,1.50])
def zface(X,y):
    zc=np.interp(y,[1.395,1.405,1.415,1.43,1.44,1.452,1.465,1.485,1.505,1.53,1.56,1.59,1.62],[.268,.2760,.2800,.2795,.2820,.2805,.2815,.2825,.2830,.2860,.2875,.2830,.270]); 
    z=zc-.088*(1-np.sqrt(np.clip(1-(X/.114)**2,0,1))); g=lambda a,c,s:np.exp(-((a-c)/s)**2)
    z+=.0135*g(X,0,.0068)*np.where(y<1.4745,g(y,1.4745,.0075),g(y,1.4745,.021)); z+=.0035*g(X,0,.010)*g(y,1.500,.02)
    z-=.0045*(g(X,.050,.026)+g(X,-.050,.026))*g(y,1.508,.022); z+=.003*(g(X,.052,.024)+g(X,-.052,.024))*g(y,1.462,.022); z-=.0012*g(X,0,.02)*g(y,1.4405,.003); return z
R_=np.r_[np.linspace(.0,.94,48),.96,.98,1.0]; n=len(OL); rows=[]; 
for s in R_: q=C0+s*(OL-C0); rows.append(np.c_[q[:,0],q[:,1],zface(q[:,0],q[:,1])-.007*ss(np.full(n,s),.86,1.0)**2])
e=rows[-1]
for k,(sh,dz) in enumerate(((1.0,.006),(.985,.016),(.96,.035),(.92,.06),(.88,.085))): q=C0+(e[:,:2]-C0)*sh; rows.append(np.c_[q,e[:,2]-dz])
FV=np.vstack(rows); g=np.arange(len(FV)).reshape(len(rows),n); q=np.stack([g[:-1],g[1:],np.roll(g,-1,1)[1:],np.roll(g,-1,1)[:-1]],-1).reshape(-1,4); FF=np.vstack([q[:,[0,1,2]],q[:,[0,2,3]]])
tm=trimesh.Trimesh(FV,FF,process=False); 
if tm.face_normals[:n*40,2].mean()<0: FF=FF[:,::-1]
CS=2048; cw=.24; toC=lambda X,y:np.stack([(X+cw/2)/cw,(1.625-y)/cw],-1)   # 0..1 canvas
# ---- painted face
SSA=2; N_=CS*SSA; sx=cw; im=Image.new('RGB',(N_,N_),(252,230,214)); 
cv=lambda p:[tuple(v) for v in (toC(*r2w(p).T)*N_)]; u1=.000302/cw*N_
def soft(pts,col,bl,al=1.):
    global im
    m=Image.new('L',(N_//4,N_//4)); ImageDraw.Draw(m).polygon([(a/4,c/4) for a,c in cv(pts)],fill=int(255*al)); m=m.filter(ImageFilter.GaussianBlur(bl*u1/4)).resize((N_,N_),Image.BILINEAR); im.paste(Image.new('RGB',(N_,N_),col),(0,0),m)
def fill(pts,col): ImageDraw.Draw(im).polygon(cv(pts),fill=col)
def taper(pts,w,col,ends=(0,0)):
    c=np.array(cv(smooth(pts,120))); t=np.linspace(0,1,120); d=np.gradient(c,axis=0); nn=np.c_[-d[:,1],d[:,0]]/np.linalg.norm(d,axis=1)[:,None]; ww=w*u1/2*(np.sin(np.pi*np.clip(t,0,1))**.55*(1-0)+np.where(t<.5,ends[0],ends[1])*(1-np.sin(np.pi*t)**.55)); ImageDraw.Draw(im).polygon([tuple(v) for v in np.vstack([c+nn*ww[:,None],(c-nn*ww[:,None])[::-1]])],fill=col)
MX=638.5
soft([(300,380),(980,380),(980,560),(880,640),(830,600),(760,560),(690,640),(640,700),(585,640),(520,560),(450,600),(400,640),(300,560)],(240,205,189),9)       # shadow of the fringe
soft([(300,700),(352,760),(372,900),(430,985),(520,1060),(640,1120),(640,1160),(300,1160)],(243,211,196),12,.8); soft([(980,700),(925,760),(905,900),(847,985),(757,1060),(637,1120),(637,1160),(980,1160)],(243,211,196),12,.8)
for s in(1,-1):
    f=lambda p:[(MX+(MX-a)*(-1),c) if s>0 else (2*MX-a,c) for a,c in p]
    soft(f([(395,850),(455,838),(500,858),(470,890),(410,890)]),(250,206,192),16,.75)
    up=[(368,732),(388,708),(422,690),(462,683),(498,688),(520,706),(530,734)]; lowr=[(530,734),(524,772),(502,798),(470,809),(434,801),(404,780),(384,756),(368,732)]
    eye=np.vstack([smooth(up,60),smooth(lowr,60)]); fill(f(eye),(252,252,253))
    # iris painted on its own layer, clipped by the eye shape
    ey=Image.new('L',(N_,N_)); ImageDraw.Draw(ey).polygon(cv(f(eye)),fill=255); L=Image.new('RGB',(N_,N_),(252,252,253)); ld=ImageDraw.Draw(L); el=lambda c,rx,ry,col:ld.polygon(cv(f([(c[0]+rx*np.cos(a),c[1]+ry*np.sin(a)) for a in np.linspace(0,2*np.pi,90)])),fill=col)
    ld.polygon(cv(f(np.vstack([smooth(up,60),smooth([(a,c+20) for a,c in up],60)[::-1]]))),fill=(206,214,230))
    ic=(464,744); el(ic,46,68,(58,42,16)); el(ic,42,64,(150,116,34))
    for i in range(40): 
        k=i/39; yy0=ic[1]-8+k*58; hw_=38*np.sqrt(max(0,1-((yy0-ic[1])/60)**2)); c=tuple(int(p+(q-p)*k) for p,q in zip((168,132,44),(240,211,120))); ld.polygon(cv(f([(ic[0]-hw_,yy0),(ic[0]+hw_,yy0),(ic[0]+hw_*.98,yy0+3),(ic[0]-hw_*.98,yy0+3)])),fill=c)
    ld.polygon(cv(f(np.vstack([[(ic[0]+39*np.cos(a),ic[1]+61*np.sin(a)) for a in np.linspace(np.pi,2*np.pi,40)],[(ic[0]+30,ic[1]-22),(ic[0],ic[1]-12),(ic[0]-30,ic[1]-22)]]))),fill=(112,82,22))
    el((ic[0],ic[1]+4),13,27,(74,52,16)); el((ic[0],ic[1]+4),9.5,23,(38,27,10)); 
    hx=-1 if s<0 else 1; hc=(ic[0]-20*(1 if s<0 else 1)*(1 if s<0 else 1),714) if s<0 else (ic[0]-20,714)
    im.paste(L,(0,0),ey)
    # highlights sit on the same side in both eyes
    dr=ImageDraw.Draw(im); cxw=f([ic])[0][0]; E=lambda c,rx,ry,col:dr.polygon(cv([(c[0]+rx*np.cos(a),c[1]+ry*np.sin(a)) for a in np.linspace(0,2*np.pi,60)]),fill=col); E((cxw-20,716),14,20,(255,255,255)); E((cxw+18,784),7,8,(255,246,214))
    # lashes and lid
    top=[(350,722),(376,697),(416,676),(462,667),(503,673),(527,695),(537,738)]; und=[(531,738),(518,711),(497,693),(462,688),(424,696),(393,714),(374,737)]
    fill(f(np.vstack([smooth(top,60),smooth(und,60)])),(104,132,172)); taper(f(und),9,(30,34,58),(.35,.6)); taper(f(top),3.5,(38,46,76)); taper(f([(344,712),(362,722),(380,738)]),9,(38,46,76),(0,.9))
    taper(f([(384,756),(402,784),(432,807)]),3,(120,84,80)); taper(f([(436,812),(470,821),(504,809)]),4.5,(52,40,52))
    taper(f([(410,650),(455,638),(505,645),(540,674)]),3,(164,112,98)); taper(f([(372,606),(420,588),(476,584),(532,604)]),12,(74,100,142),(.15,.4))
soft([(622,862),(608,884),(626,906),(640,900),(634,880)],(238,176,158),3,.9); taper([(620,866),(610,884),(626,903)],4,(150,84,72)); 
taper([(562,986),(590,995),(626,999)],4.5,(120,66,62)); taper([(652,999),(688,995),(716,986)],4.5,(120,66,62)); taper([(622,999),(640,1000),(656,999)],2,(190,130,120)); soft([(612,1026),(638,1032),(666,1026),(652,1038),(626,1038)],(232,160,150),3,.95)
im=im.resize((CS,CS),Image.LANCZOS)
# ---- fringe layer: hair pixels of the drawing
fr=np.array(Image.open('p_front.png')).astype(np.uint8); px0=(cx-cw/2)*PX[0]+PX[2]; py0=PX[3]-1.625*PX[1]; M=np.array([[cw*PX[0]/CS,0,px0],[0,cw*PX[1]/CS,py0]]); hr=cv2.warpAffine(fr,M.astype(np.float32),(CS,CS),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP); rgb=hr[...,:3].astype(int); u2=.000302/cw*CS
blu=(rgb[...,2]-rgb[...,0]>22)&(rgb.max(-1)>95); 
def rect(m,b_,v): (a0,c0),(a1,c1)=(toC(*r2w([b_[:2],b_[2:]]).T)*CS).astype(int); m[c0:c1,a0:a1]=v
for r in((354,652,531,840),(726,652,906,840)): rect(blu,r,False)
el_=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(2*r*u2)|1,)*2); bm=blu.astype(np.uint8); op=cv2.morphologyEx(bm,cv2.MORPH_OPEN,el_(4.5)); keep=(cv2.dilate(op,el_(16))>0)&blu; _,lb,st,_=cv2.connectedComponentsWithStats(keep.astype(np.uint8)); keep=np.isin(lb,[i for i in range(1,len(st)) if st[i,4]>4000]); keep=cv2.morphologyEx(keep.astype(np.uint8),cv2.MORPH_CLOSE,el_(4))
for r in((354,655,531,840),(726,655,906,840),(343,835,927,1290)): rect(keep,r,0)
src=keep.copy()
for p in ([(338,600),(350,700),(356,770),(374,835),(421,926),(396,902),(366,868),(346,838),(332,760)],[(924,600),(910,740),(898,790),(880,858),(855,922),(884,888),(912,842),(934,760)],[(414,520),(420,600),(432,682),(443,610),(462,520)],[(520,540),(542,630),(585,755),(578,665),(562,560)],[(586,580),(632,690),(688,792),(674,700),(652,580)],[(655,540),(672,620),(688,704),(704,620),(716,520)],[(796,560),(814,620),(826,672),(831,600),(828,520)]): cv2.fillPoly(keep,[np.round(toC(*r2w(smooth(p,80,True) if 0 else p).T)*CS).astype(np.int32)],1)
hm=cv2.dilate(keep,el_(1.5)); hm=(cv2.GaussianBlur(hm.astype(np.float32),(0,0),1.3*u2)>.5).astype(np.uint8); _,l2,s2,_=cv2.connectedComponentsWithStats(1-hm); hm[np.isin(l2,[i for i in range(1,len(s2)) if s2[i,4]<(60*u2)**2])]=1
er=(cv2.erode(src,el_(3.0))>0)&(rgb.max(-1)>165)&(rgb[...,2]-rgb[...,0]>24); lab=cv2.distanceTransformWithLabels((1-er).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)[1];  yy,xx=np.where(er); LUT=np.zeros((lab.max()+1,2),int); LUT[lab[yy,xx]]=np.c_[yy,xx]; j=LUT[lab]; ht=hr[...,:3][j[...,0],j[...,1]]; hb=cv2.GaussianBlur(ht,(0,0),3*u2); ht=np.where((er|((src>0)&(cv2.erode(src,el_(1.2))>0)))[...,None],ht,hb)
sdf=(cv2.distanceTransform(hm,cv2.DIST_L2,5)-cv2.distanceTransform(1-hm,cv2.DIST_L2,5))*cw/CS
gs=.0017; gx=np.arange(-.1185,.1186,gs); gy=np.arange(1.40,1.6205,gs); GX,GY=np.meshgrid(gx,gy); uvc=toC(GX,GY)*CS; sd=cv2.remap(sdf.astype(np.float32),uvc[...,0].astype(np.float32),uvc[...,1].astype(np.float32),cv2.INTER_LINEAR)
rim=np.minimum.reduce([ss(.1185-abs(GX),0,.016),ss(1.6205-GY,0,.022),ss(GY-1.40,0,.055)]); puff=.0075*np.sqrt(np.clip(sd/.010,0,1)); base=Hf(GX,GY); inner=ss(.112-abs(GX),0,.02)
zt=np.maximum(base-.001,zface(GX*.97,GY)+.0075*inner)*1+puff*.9+.0015-(1-rim)*.014; side=ss(abs(GX),.066,.082)*(1-ss(GY,1.515,1.565)); zt=zt*(1-side)+np.minimum(zt,zface(GX,GY)+.0065-.02*(1-rim))*side; zb=zt-puff-.0025
def grid(z,flip):
    P=np.c_[GX.ravel(),GY.ravel(),z.ravel()]; g=np.arange(GX.size).reshape(GX.shape); f=np.vstack([np.stack([g[:-1,:-1],g[:-1,1:],g[1:,1:]],-1).reshape(-1,3),np.stack([g[:-1,:-1],g[1:,1:],g[1:,:-1]],-1).reshape(-1,3)]); return P,(f[:,::-1] if flip else f)
def clip(P,F,fl,extra=()):
    """keep fl>0, cut triangles exactly at 0"""
    A=np.c_[(P,)+tuple(extra)]; ins=fl[F]>0; full=F[ins.all(1)]; cr=F[ins.any(1)&~ins.all(1)]; add=[]; nf=[]; c={}; n0=len(P)
    def cp(a,b):
        k=(min(a,b),max(a,b))
        if k not in c: q=fl[a]/(fl[a]-fl[b]); c[k]=n0+len(add); add.append(A[a]+(A[b]-A[a])*q)
        return c[k]
    for t in cr:
        o=[]
        for i in range(3):
            a,b=t[i],t[(i+1)%3]
            if fl[a]>0: o.append(a)
            if (fl[a]>0)!=(fl[b]>0): o.append(cp(a,b))
        nf+=[[o[0],o[k],o[k+1]] for k in range(1,len(o)-1)]
    A=np.vstack([A]+([np.array(add)] if add else [])); f=np.vstack([full]+([np.array(nf)] if nf else [])); us=np.unique(f); mp=np.zeros(len(A),int); mp[us]=np.arange(len(us)); return A[us],mp[f]
Pt,Ft=clip(*grid(zt,False),sd.ravel()); Pb,Fb=clip(*grid(zb,True),sd.ravel())
# rim faces between the two shells are closed because puff is 0 at the edge apart from .0025: stitch
FR=np.vstack([Pt,Pb]); FRf=np.vstack([Ft,Fb+len(Pt)]); 
def bed(f): e=np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]); s=set(map(tuple,e)); return [(a,b_) for a,b_ in e if (b_,a) not in s]
kb={tuple(np.round(p[:2],6)):i for i,p in enumerate(Pb)}; st_=[]
for a,b_ in bed(Ft):
    c,d=kb.get(tuple(np.round(Pt[a,:2],6))),kb.get(tuple(np.round(Pt[b_,:2],6)))
    if c is not None and d is not None: st_+=[[a,c+len(Pt),b_],[b_,c+len(Pt),d+len(Pt)]]
FRf=np.vstack([FRf,np.array(st_)]); print('fringe',len(FR),len(FRf),'face',len(FV),len(FF))
# ---- take the old flat face away
X=V[:,0]-cx; pol=(np.c_[OL[:,0]*.985,C0[1]+(OL[:,1]-C0[1])*.985]); pl=cv2.fillPoly(np.zeros((gh,gw),np.uint8),[np.round(np.c_[(pol[:,0]-X0)*S,(pol[:,1]-Y0)*S]).astype(np.int32)],1); sf=(cv2.distanceTransform(pl,cv2.DIST_L2,5)-cv2.distanceTransform(1-pl,cv2.DIST_L2,5))/S
hs=(cv2.resize(hm,(480,480),interpolation=cv2.INTER_AREA)); ix=np.clip(((X-X0)*S).astype(int),0,gw-1); iy=np.clip(((V[:,1]-Y0)*S).astype(int),0,gh-1); inr=(abs(X)<.15)&(V[:,1]>1.345); depth=V[:,2]-(np.minimum(Hf(X,V[:,1]),zface(np.clip(X,-.11,.11),V[:,1]))-.035); f=np.where(inr,np.minimum(sf[iy,ix],depth),-1); f=np.where(V[:,1]>1.600,-1,f)
A,F2=clip(V,F,-f,(UV,W)); V2,UV2,W2=A[:,:3],A[:,3:5],A[:,5:]; print('body',len(F),'->',len(F2))
hw=np.zeros((1,W.shape[1])); hw[0,[b_[0] for b_ in B].index('head')]=1
AV=np.vstack([FV,FR]); AV[:,0]+=cx; AF=np.vstack([FF,FRf+len(FV)]); a=toC(FV[:,0],FV[:,1]); c=toC(FR[:,0],FR[:,1]); AU=np.vstack([np.c_[a[:,0]*.5,1-a[:,1]],np.c_[.5+c[:,0]*.5,1-c[:,1]]]); D['body']=(V2,F2,UV2,W2); D['face']=(AV,AF,AU,np.repeat(hw,len(AV),0)); pickle.dump(D,open('parts2.pkl','wb'))
Image.fromarray(np.hstack([np.array(im),ht.astype(np.uint8)])).save('face.png'); dbg=np.array(im).copy(); dbg[hm>0]=ht[hm>0]; Image.fromarray(dbg.astype(np.uint8)).resize((1100,1100)).save('dbg.jpg')
