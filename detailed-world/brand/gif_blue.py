import numpy as np,math,subprocess,sys,os
from PIL import Image,ImageFilter,ImageEnhance,ImageDraw,ImageFont
from scipy.ndimage import distance_transform_edt as edt,label
BG=(84,176,247); W,H=2560,1440; N=32
def cut(f,hero):
    a=np.asarray(Image.open(f).convert('RGB')).astype(float)[60:1000]; r,g,b=a[...,0],a[...,1],a[...,2]; k=np.clip((g-np.maximum(r,b)-25)/110,0,1); g2=np.where(k>.02,np.minimum(g,np.maximum(r,b)*1.02+4),g); al=1-k; L,n=label(al>.4); c=np.bincount(L.ravel()); al=np.where(L>0,al*(c[L]>150),al*(al<.4))
    rgb=np.dstack([r,g2,b])
    if hero=='new':
        lu=rgb.mean(2); sa=rgb.max(2)-rgb.min(2); top=np.where((al>.4).any(1))[0]; y0=np.where((al[:,330:900]>.4).any(1))[0][0]; z=(sa<26)&(lu>45)&(lu<225)&(al>.2); z[y0+260:]=False; z=np.asarray(Image.fromarray((z*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8))).astype(float)/255; nl=178+lu/225*50; rgb=rgb*(1-z[...,None])+np.dstack([nl,nl+2,nl+9])*z[...,None]
    d=edt(al<.5); w=np.clip(20-d+.5,0,1); w=np.asarray(Image.fromarray((w*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1))).astype(float)/255; q=np.asarray(ImageEnhance.Contrast(ImageEnhance.Color(Image.fromarray(rgb.clip(0,255).astype(np.uint8))).enhance(1.12)).enhance(1.06)).astype(float); return Image.fromarray(np.dstack([255*(1-al[...,None])+q*al[...,None],np.clip(w+al,0,1)*255]).clip(0,255).astype(np.uint8),'RGBA')
F=ImageFont.truetype('../../build/fnt/cap.ttf',148); S='SUBSCRIBE'; adv=[F.getlength(S[:i]) for i in range(len(S)+1)]; TW=adv[-1]
def layer(ch,st,fill):
    T=Image.new('RGBA',(360,360),fill+(0,)); ImageDraw.Draw(T).text((180,180),ch,font=F,fill=fill+(255,),stroke_width=st,stroke_fill=fill+(255,),anchor='mm'); return T
G=[(layer(c,13,(255,255,255)),layer(c,0,(232,28,40))) for c in S]
def words(C,i,cx,cy):
    p=i/N*2*math.pi; k=1+.045*math.sin(p*2)
    for j in (0,1):
        for n in range(len(S)):
            ph=p*2-n*.62; x=cx+((adv[n]+adv[n+1])/2-TW/2)*k; y=cy-30*math.sin(ph); r=7*math.cos(ph); z=int(360*k); m=G[n][j].resize((z,z),3).rotate(r,resample=3); C.paste(m.convert('RGB'),(int(x-z/2),int(y-z/2)),m.getchannel('A'))
def make(hero):
    o=0 if hero=='new' else 1200; D='mb'; os.makedirs(D,exist_ok=True); s=.545 if hero=='new' else .465; x0=(W-1546)//2
    for i in range(N):
        C=Image.new('RGB',(W,H),BG); m=cut(f'../gf2/o/{i:05d}.jpg',hero); m=m.crop((10,0,1100,int(768) if hero=='new' else 912)); m=m.resize((int(m.width*s),int(m.height*s)),3); y=(H+423)//2-m.height; C.paste(m.convert('RGB'),(x0-30,y),m.getchannel('A')); words(C,i,x0+1546-50-TW/2,H/2+10); C.resize((1280,720),3).save(f'{D}/{i:03d}.png')
make(sys.argv[1])
