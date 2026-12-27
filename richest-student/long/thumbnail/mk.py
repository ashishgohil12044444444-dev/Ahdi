import numpy as np,random,math
from PIL import Image,ImageDraw,ImageFilter,ImageFont,ImageEnhance,ImageChops
D='../s0/stl/t/'; W,H=1920,1080; F=lambda n: Image.open(D+f'{n*30+5:05d}.jpg').convert('RGB')
def keyb(n):
    a=np.asarray(F(n)).astype(float); r,g,b=a[...,0],a[...,1],a[...,2]; k=np.clip((b-np.maximum(r,g)-85)/90,0,1); b2=np.where(k>.02,np.minimum(b,np.maximum(r,g)*1.15+10),b); m=Image.fromarray(np.dstack([r,g,b2,(1-k)*255]).clip(0,255).astype(np.uint8),'RGBA'); A=m.getchannel('A').filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8)); m.putalpha(A); return m.crop(A.point(lambda v:255 if v>40 else 0).getbbox())
def key(n):
    a=np.asarray(F(n)).astype(float); r,g,b=a[...,0],a[...,1],a[...,2]; k=np.clip((g-np.maximum(r,b)-25)/110,0,1); al=1-k; g2=np.minimum(g,np.maximum(r,b)*1.04+6); g2=np.where(k>.02,g2,g); 
    m=Image.fromarray(np.dstack([r,g2,b,al*255]).clip(0,255).astype(np.uint8),'RGBA'); A=m.getchannel('A').filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8)); m.putalpha(A); return m.crop(A.point(lambda v:255 if v>40 else 0).getbbox())
def pop(m,s=1.12,c=1.1): a=m.getchannel('A'); q=ImageEnhance.Contrast(ImageEnhance.Color(m.convert('RGB')).enhance(s)).enhance(c); q.putalpha(a); return q
def put(C,m,h,x,y,line=(255,255,255),lw=9,glow=None,gr=42,flip=0,rot=0):   # (x, y) = centre of the lower edge
    m=m.resize((int(m.width*h/m.height),int(h)),Image.LANCZOS); m=m.transpose(0) if flip else m; m=m.rotate(rot,expand=1,resample=Image.BICUBIC) if rot else m
    P=80; T=Image.new('RGBA',(m.width+2*P,m.height+2*P)); T.paste(m,(P,P)); a=T.getchannel('A'); big=a.filter(ImageFilter.GaussianBlur(lw*.55)).point(lambda v:min(255,int(max(0,v-14)*7))); ox,oy=int(x-T.width/2),int(y-T.height+P)
    if glow: g=a.filter(ImageFilter.GaussianBlur(gr)).point(lambda v:min(255,int(v*1.7))); C.paste(Image.new('RGB',T.size,glow),(ox,oy),g)
    if line: C.paste(Image.new('RGB',T.size,line),(ox,oy),big)
    C.paste(T.convert('RGB'),(ox,oy),a)
def text(C,s,x,y,size,fill=(255,222,30),stroke=22,rot=0,shadow=14,fill2=None):
    f=ImageFont.truetype('anton.ttf',size); b=f.getbbox(s,stroke_width=stroke); w,h=b[2]-b[0]+80,b[3]-b[1]+80; T=Image.new('RGBA',(w,h)); d=ImageDraw.Draw(T); o=(40-b[0],40-b[1])
    d.text((o[0]+shadow*.6,o[1]+shadow),s,font=f,fill=(0,0,0,255),stroke_width=stroke,stroke_fill=(0,0,0,255)); d.text(o,s,font=f,fill=(12,10,16,255),stroke_width=stroke,stroke_fill=(12,10,16,255))
    M=Image.new('L',(w,h)); ImageDraw.Draw(M).text(o,s,font=f,fill=255); g=np.linspace(0,1,h)[:,None,None]; c=np.array(fill)*(1-g)+np.array(fill2 or fill)*g; T.paste(Image.fromarray(np.broadcast_to(c,(h,w,3)).astype(np.uint8)),(0,0),M)
    if rot: T=T.rotate(rot,expand=1,resample=Image.BICUBIC)
    C.paste(T.convert('RGB'),(int(x-T.width/2),int(y-T.height/2)),T.getchannel('A'))
def grade(m,mul,sat=1,br=1,blur=5): m=ImageEnhance.Brightness(ImageEnhance.Color(m).enhance(sat)).enhance(br).filter(ImageFilter.GaussianBlur(blur)); return Image.fromarray((np.asarray(m)*np.array(mul)).clip(0,255).astype(np.uint8))
def light(C,x,y,r,c,k):
    yy,xx=np.mgrid[0:H,0:W]; d=np.clip(1-np.hypot(xx-x,yy-y)/r,0,1)[...,None]**1.6*k; a=np.asarray(C).astype(float); return Image.fromarray((255-(255-a)*(1-d*np.array(c)/255)).clip(0,255).astype(np.uint8))
def rays(C,x,y,c,k,n=18,x0=0):
    M=Image.new('L',(W,H)); d=ImageDraw.Draw(M)
    for i in range(n): a=i*2*math.pi/n; d.polygon([(x,y),(x+2600*math.cos(a),y+2600*math.sin(a)),(x+2600*math.cos(a+math.pi/n),y+2600*math.sin(a+math.pi/n))],fill=int(255*k))
    M=M.filter(ImageFilter.GaussianBlur(10)); C.paste(Image.new('RGB',(W,H),c),(0,0),M); return C
def bill(w):
    h=int(w*.47); m=Image.new('RGBA',(w,h),(150,214,132,255)); d=ImageDraw.Draw(m); d.rectangle((w*.03,h*.06,w*.97,h*.94),outline=(28,104,50),width=max(3,w//40)); d.ellipse((w*.34,h*.12,w*.66,h*.88),fill=(196,238,180),outline=(28,104,50),width=max(2,w//50)); f=ImageFont.truetype('anton.ttf',int(h*.56)); d.text((w/2,h*.5),'$',font=f,fill=(28,104,50),anchor='mm'); return m
def money(C,L):
    for x,y,w,r,b in L:
        m=bill(w); q=m.width; m=m.resize((q,int(m.height*(.72+.28*math.cos(r))))); T_=Image.new('RGBA',(m.width+90,m.height+90),(150,214,132,0)); T_.paste(m,(45,45)); m=T_.rotate(r*57,expand=1,resample=Image.BICUBIC); m=m.filter(ImageFilter.GaussianBlur(b)) if b else m; a=m.getchannel('A'); s=a.filter(ImageFilter.GaussianBlur(10)).point(lambda v:v//2); C.paste(Image.new('RGB',m.size),(int(x-m.width/2)+10,int(y-m.height/2)+16),s); C.paste(m.convert('RGB'),(int(x-m.width/2),int(y-m.height/2)),a)
def arrow(C,p0,p1,p2,c=(235,30,36),w=34):
    L=[]; 
    for i in range(41): t=i/40; L.append(tuple((1-t)**2*a+2*t*(1-t)*b+t*t*e for a,b,e in zip(p0,p1,p2)))
    d=ImageDraw.Draw(C); dx,dy=L[-1][0]-L[-6][0],L[-1][1]-L[-6][1]; n=math.hypot(dx,dy); dx/=n; dy/=n; tip=(p2[0]+dx*74,p2[1]+dy*74)
    for ww,cc,e in ((w+22,(255,255,255),13),(w,c,0)):
        for a,b in zip(L,L[1:]): d.line((*a,*b),fill=cc,width=ww); d.ellipse((a[0]-ww/2,a[1]-ww/2,a[0]+ww/2,a[1]+ww/2),fill=cc)
        k=66+e; d.polygon([(tip[0]+dx*e*1.6,tip[1]+dy*e*1.6),(p2[0]-dx*e-dy*k,p2[1]-dy*e+dx*k),(p2[0]-dx*e+dy*k,p2[1]-dy*e-dx*k)],fill=cc)
def save(C,n): C=ImageEnhance.Sharpness(C).enhance(1.25); C.resize((1280,720),Image.LANCZOS).save(n+'.png'); C.resize((1280,720),Image.LANCZOS).save(n+'.jpg',quality=94); C.resize((320,180),Image.LANCZOS).save(n+'_s.jpg',quality=90)
