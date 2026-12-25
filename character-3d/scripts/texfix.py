import numpy as np,cv2; from PIL import Image
z=np.load('bake_small.npz'); P,Q,M,C=(z[k] for k in('P','Q','M','C')); X=P[:,0]+.063; y=P[:,1]; Z=P[:,2]; ss=lambda x,a,b:(lambda q:q*q*(3-2*q))(np.clip((x-a)/(b-a),0,1)).astype(np.float32)
lum=C.max(1); blue=C[:,2]-C[:,0]
th=np.arctan2(np.abs(X),Z-.06)*1.0; u=th*6.5+np.where(X>0,0,3.3)+.35*np.sin(y*13+th*2)+(1.62-y)*.6; c=np.floor(u); f=u-c; h=lambda k:np.modf(np.abs(np.sin(c*12.9898+k)*43758.5453))[0]
w=.66+.22*h(1)+.10*np.sin(y*(9+6*h(2))+6.28*h(3)); f2=np.modf(np.abs(u*2.3+h(4)))[0]
base=np.tile(np.float32([176,212,226]),(len(P),1)); sh=ss(f,w,w+.03)[:,None]; H=base*(1-sh)+np.float32([134,174,204])*sh
fine=((f2>.965)&(h(5)>.6)&(np.sin(y*21+c)>-.1)); H[fine]=[118,156,190]; ln=(f>.972)&(np.sin(y*11+c*2.1)>-.75); H[ln]=[62,84,128]
hl=(np.abs(y-1.602-.007*np.sin(u*5))<.012*np.abs(np.sin(u*3.1)))&(Q[:,1]>.0)&(f<w); H[hl]=[222,240,246]
H*=(1-.10*ss(1.5-y,0,.25))[:,None]
fb=np.maximum(ss(Q[:,2],.38,.55),ss(-Q[:,2],.45,.65)); bad=(lum<120)|(blue<16)|((lum>236)&(blue<30)); 
head=(y>1.435)|((y>1.27)&(Z<.045)&(np.abs(X)>.06)); k=np.where(head,1-fb,0); k=np.where(head&bad&((Z<.15)|(np.abs(X)>.112))&~((np.abs(X)<.10)&(Z>.15)),1,k); k=np.where((y>1.435)&(Q[:,1]>.8)&(Q[:,2]>-.2)&~bad,0,k)
C=C*(1-k[:,None])+H*k[:,None]
# collar and shoulder seen from the side: plain coat cloth
co=(y>1.27)&(y<=1.435)&(Z>=.045)&((np.abs(X)>.085)|((np.abs(X)>.05)&(Z<.15))); k=np.where(co,1-ss(Q[:,2],.25,.5),0); k=np.where(co&((np.abs(X)>.105)|(Z<.15))&(blue>25)&((y<1.40)|(Q[:,2]<.4)),1,k); coat=np.float32([41,41,46])*(1-.22*ss(np.sin(Z*70+y*25),.3,.5))[:,None]; C=C*(1-k[:,None])+coat*k[:,None]
TS=M.shape[0]; T=np.zeros((TS,TS,3),np.uint8); T[M]=C.clip(0,255); lab=cv2.distanceTransformWithLabels((~M).astype(np.uint8),cv2.DIST_L2,3,labelType=cv2.DIST_LABEL_PIXEL)[1]; yy,xx=np.where(M); L=np.zeros((lab.max()+1,2),np.int32); L[lab[yy,xx]]=np.c_[yy,xx]; j=L[lab]; Image.fromarray(T[j[...,0],j[...,1]]).save('tex_fix.png',compress_level=1)
