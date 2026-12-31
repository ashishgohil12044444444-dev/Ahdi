import numpy as np
from PIL import Image,ImageFilter,ImageEnhance,ImageDraw
from scipy.ndimage import distance_transform_edt as edt, label
def key(f):
    a=np.asarray(Image.open(f).convert('RGB')).astype(float); r,g,b=a[...,0],a[...,1],a[...,2]; k=np.clip((g-np.maximum(r,b)-25)/110,0,1); g2=np.where(k>.02,np.minimum(g,np.maximum(r,b)*1.02+4),g); al=1-k; L,n=label(al>.4); 
    if n>1: c=np.bincount(L.ravel()); c[0]=0; al=al*(L==c.argmax())+al*((L==0)&(al>0))*0+al*(L!=c.argmax())*(L>0)*(c[L]>3000)
    return Image.fromarray(np.dstack([r,g2,b,al*255]).clip(0,255).astype(np.uint8),'RGBA')
def logo(f,out,bg=(84,176,247),zoom=1.0,cx=.5,top=.075,lw=34,cut=0):
    m=key(f); q=np.asarray(m).astype(float); lu=q[...,:3].mean(2); sa=q[...,:3].max(2)-q[...,:3].min(2); top_=np.where((q[...,3]>100).any(1))[0][0]; z=(sa<26)&(lu>45)&(lu<225)&(q[...,3]>40); z[top_+430:]=False; zz=np.asarray(Image.fromarray((z*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))).astype(float)/255; nl=178+lu/225*50; q[...,:3]=q[...,:3]*(1-zz[...,None])+np.dstack([nl,nl+2,nl+9])*zz[...,None]; m=Image.fromarray(q.clip(0,255).astype(np.uint8),'RGBA'); bb=m.getchannel('A').point(lambda v:255 if v>100 else 0).getbbox(); m=m.crop((bb[0],bb[1],bb[2],2048)); s=zoom; m=m.resize((int(m.width*s),int(m.height*s)),Image.LANCZOS); N=2048; T=Image.new('RGBA',(N,N)); T.paste(m,(int(N*cx-m.width/2),int(N*top)),m)
    al=np.asarray(T.getchannel('A')).astype(float)/255; d=edt(al<.5); w=np.clip(lw-d+.5,0,1); w=np.asarray(Image.fromarray((w*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6))).astype(float)/255
    if cut: A=np.clip(w+al,0,1); q=np.asarray(ImageEnhance.Contrast(ImageEnhance.Color(T.convert('RGB')).enhance(1.12)).enhance(1.06)).astype(float); q=255*(1-al[...,None])+q*al[...,None]; return Image.fromarray(np.dstack([q,A*255]).clip(0,255).astype(np.uint8),'RGBA')
    yy=np.linspace(0,1,N)[:,None,None]; B=np.array(bg)*(1.03-.06*yy)*np.ones((N,N,3)); q=T.convert('RGB'); q=ImageEnhance.Contrast(ImageEnhance.Color(q).enhance(1.12)).enhance(1.06); C=B*(1-w[...,None])+255*w[...,None]; C=C*(1-al[...,None])+np.asarray(q).astype(float)*al[...,None]
    I=Image.fromarray(C.clip(0,255).astype(np.uint8)).resize((1024,1024),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2,70,2)); I.save(out); return I
def cutout(f,h,lw):
    I=logo(f,'lg/tmp.png',zoom=1.0,cx=.5,top=.05,lw=1); return None
if __name__=='__main__':
    from PIL import ImageFont
    logo('lg/o/00005.jpg','lg/logo-1.png',zoom=1.2,cx=.515,top=.085,lw=34)
    logo('lg/o/00065.jpg','lg/logo-2.png',bg=(255,205,40),zoom=1.2,cx=.515,top=.085,lw=34)
    # channel banner 2560 x 1440, everything inside the 1546 x 423 that phones show
    BG=(84,176,247); W,H=2560,1440; C=Image.new('RGB',(W,H),BG); k=logo('lg/o/00005.jpg','',zoom=1.2,cx=.515,top=.085,lw=44,cut=1); b=k.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox(); k=k.crop((b[0],b[1],b[2],1500)); s=418/k.height; k=k.resize((int(k.width*s),418),Image.LANCZOS); x0=(W-1546)//2; C.paste(k.convert('RGB'),(x0+20,(H-423)//2+3),k); c=k
    f=ImageFont.truetype('fnt/cap.ttf',190); dr=ImageDraw.Draw(C); w=dr.textlength('SUBSCRIBE',font=f); X=x0+1546-18-w/2; f=f if w<900 else ImageFont.truetype('fnt/cap.ttf',int(190*900/w)); w=dr.textlength('SUBSCRIBE',font=f); X=x0+1546-40-w/2; Y=H/2+10
    dr.text((X,Y),'SUBSCRIBE',font=f,fill=(232,28,40),stroke_width=13,stroke_fill='white',anchor='mm'); dr.text((X,Y),'SUBSCRIBE',font=f,fill=(232,28,40),anchor='mm'); C.save('lg/banner.png'); print(w,c.size)
    V=Image.new('RGB',(1536,1024+0)); 
    for i in (1,2):
        q=Image.open(f'lg/logo-{i}.png').resize((600,600),3); V.paste(q,((i-1)*620,0)); M=Image.new('L',(200,200)); ImageDraw.Draw(M).ellipse((0,0,199,199),fill=255); V.paste(q.resize((200,200),3),(1270,(i-1)*220),M)
    V.paste(C.crop((507,508,2053,932)).resize((1536,421),3),(0,602)); V.save('lg/z.jpg')
