from mk import *
rr=random.Random(4)
fx=lambda n: Image.open(f'../vfx/{n}.png').convert('RGBA')
def flames(C,L,c=(255,120,20)):
    a=np.asarray(C).astype(float)
    for x,y,s,r in L:
        m=fx('fire_01').resize((s,s),Image.LANCZOS).rotate(r).filter(ImageFilter.GaussianBlur(5)); q=np.zeros((H,W)); A=np.asarray(m.getchannel('A')).astype(float)/255*np.asarray(m.convert('L')).astype(float)/255; x0,y0=int(x-s/2),int(y-s/2); X0,Y0,X1,Y1=max(0,x0),max(0,y0),min(W,x0+s),min(H,y0+s)
        if X1<=X0 or Y1<=Y0: continue
        q[Y0:Y1,X0:X1]=A[Y0-y0:Y1-y0,X0-x0:X1-x0]; a=255-(255-a)*(1-q[...,None]*.8*np.array(c)/255); a=255-(255-a)*(1-(q[...,None]**3)*np.array((255,220,120))/255*.45)
    return Image.fromarray(a.clip(0,255).astype(np.uint8))
A=grade(F(1),(.55,.7,1.05),.4,.8,5); A=light(A,480,420,760,(90,140,230),.25); d=ImageDraw.Draw(A)
put(A,pop(keyb(2) if 0 else key(2),1.05,1.05),1200,455,1390,glow=(60,120,240)); text(A,'CLEANER',430,125,190,(255,255,255),24,3,fill2=(165,198,255))
B=grade(F(0),(1.25,.85,.75),1.35,1.1,3); B=light(B,1440,620,900,(255,90,20),.75); B=rays(B,1440,560,(255,170,60),.16); B=flames(B,[(960+i*105+rr.randrange(-30,30),760+rr.randrange(-60,120),rr.randrange(560,820),rr.randrange(-14,14)) for i in range(10)])
put(B,pop(key(6),1.15,1.12),420,1590,1080,line=(255,230,150),lw=6,glow=(255,90,10)); put(B,pop(key(3),1.15,1.12),960,1375,1290,line=(255,236,150),glow=(255,150,30),gr=60); text(B,'LEGEND',1560,125,205,(255,240,90),24,-3,fill2=(255,120,16))
Z=[(1010,-20),(1045,190),(930,300),(990,560),(870,690),(915,900),(850,1100)]
M=Image.new('L',(W,H)); ImageDraw.Draw(M).polygon(Z+[(W+9,1100),(W+9,-20)],fill=255); C=A.copy(); C.paste(B,(0,0),M); d=ImageDraw.Draw(C)
for w_,c in ((50,(12,10,16)),(26,(255,255,255))): d.line(Z,fill=c,width=w_,joint='curve')
save(C,'cat1')
