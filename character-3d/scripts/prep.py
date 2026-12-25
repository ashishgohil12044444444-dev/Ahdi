import cv2,numpy as np
from PIL import Image
SEG={'front':[((442,447),(520,582),20),((492,527),(493,528),30),((560,645),(684,836),19)],
'back':[((256,420),(285,472),17),((335,522),(336,523),30),((326,515),(526,804),30),((390,498),(372,580),9),((352,520),(348,548),9)],
'right':[((650,442),(536,514),17),((543,503),(545,507),26),((345,598),(168,710),19)],
'left':[((360,410),(432,512),18),((436,512),(437,513),29),((452,528),(690,848),20),((432,540),(433,612),12),((495,605),(520,690),9),((520,690),(592,680),10)]}
OUT={'front':((570,640),(612,850),1),'left':((512,560),(600,820),1),'back':None,'right':None}
REF=None
for k,S in SEG.items():
    u=np.array(Image.open(f'u_{k}.png')); s=np.array(Image.open(f'c_{k}.png')); h,w=s.shape[:2]; a=s[...,3]>127; lo=cv2.resize(u[...,:3],(w,h),interpolation=cv2.INTER_AREA)
    B=np.zeros((h,w),np.uint8); [cv2.line(B,p,q,255,2*r) for p,q,r in S]
    if k=='left': B[600:672,436:490]=0; B[535:610,452:492]=0     # hand and cuff stay
    if k=='front': B[590:675,520:566]=0
    m=((B>0)|~cv2.erode(a.astype(np.uint8),np.ones((3,3))).astype(bool)).astype(np.uint8); fill=cv2.inpaint(lo,m*255,5,cv2.INPAINT_TELEA); q=(B>0)&(fill.max(-1)>58)&(np.mgrid[:h,:w][0]>(411 if k=='front' else 445)); fill[q]=(38,39,47); fill=np.where((B>0)[...,None],cv2.GaussianBlur(fill,(0,0),3),fill)
    big=cv2.resize(fill,(w*4,h*4),interpolation=cv2.INTER_CUBIC); BB=cv2.GaussianBlur(cv2.resize(B,(w*4,h*4)),(9,9),0)[...,None]/255.
    c=u[...,:3]*(1-BB)+big*BB
    def strip(x0,x1,y0,y1,sx0,sx1):
        q=lambda v:v*4; n=q(sx1-sx0); src=c[q(y0):q(y1),q(sx0):q(sx1)]; i=np.arange(q(x1-x0)); j=i%(2*n); j=np.where(j<n,j,2*n-1-j); f=np.ones((q(y1-y0),q(x1-x0)),np.float32); f=np.pad(f[12:-12],((12,12),(0,0))); f=cv2.GaussianBlur(f,(1,25),0)[...,None]; c[q(y0):q(y1),q(x0):q(x1)]=src[:,j]*f+c[q(y0):q(y1),q(x0):q(x1)]*(1-f)
    al=a.copy()
    if k=='right': strip(403,431,155,222,367,402); strip(451,535,132,256,367,402); al[B>0]&=False
    if k=='left': strip(441,469,155,222,470,505); strip(340,417,132,256,470,505)
    if OUT[k]:
        (x0,y0),(x1,y1),_=OUT[k]; Y,X=np.mgrid[:h,:w]; al[(B>0)&(X>x0+(Y-y0)*(x1-x0)/(y1-y0))]=False
    if k=='left': Y,X=np.mgrid[:h,:w]; al[(B>0)&(X<395)&(Y<470)&(X<372)]=False
    if k=='back': al[(B>0)&(np.mgrid[:h,:w][1]<284)]=False
    hp=(c[...,2]-c[...,0]>22)&(c.max(-1)>150); mu=np.median(c[hp],0)
    if REF is None: REF=mu
    g=np.clip((c[...,2]-c[...,0]-8)/20,0,1)[...,None]*np.clip((c.max(-1)-90)/60,0,1)[...,None]; c=c*(1+(REF/mu-1)*g*(k=='right'))
    A=cv2.resize(al.astype(np.uint8)*255,(w*4,h*4),interpolation=cv2.INTER_CUBIC); Image.fromarray(np.dstack([c.clip(0,255).astype(np.uint8),A])).save(f'p_{k}.png')
W=Image.new('RGB',(2400,800),(255,0,255))
for i,k in enumerate(['front','left','back','right']): t=Image.open(f'p_{k}.png').resize((600,800)); W.paste(t,(600*i,0),t)
W.save('prep.jpg')
import trimesh
m=trimesh.load('tex_7_380.glb',force='mesh'); V=m.vertices; a=V[V[:,2].argmin()]; b=V[(V[:,2]+(V[:,1]<.9)*-9).argmax()]; print('sword ends',a,b)
for y in (.2,.5,.75,.85,1.,1.2,1.4): 
    q=V[abs(V[:,1]-y)<.01]; print(y,q.min(0).round(2),q.max(0).round(2))
