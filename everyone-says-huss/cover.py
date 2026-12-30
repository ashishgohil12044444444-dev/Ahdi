from PIL import Image,ImageDraw,ImageFont; import os
if not os.path.exists('/tmp/claude-0/s/918851586084/scratchpad/anton.ttf'):
    from fontTools.ttLib import TTFont; f=TTFont('../../sk/roblox-style-animation/lib/anton.woff2'); f.flavor=None; f.save('/tmp/claude-0/s/918851586084/scratchpad/anton.ttf')
F=lambda s:ImageFont.truetype('/tmp/claude-0/s/918851586084/scratchpad/anton.ttf',s); k=2
im=Image.open('pv_cover/stills/00030.jpg').convert('RGB').resize((1080*k,1920*k),Image.LANCZOS)
def bub(x,y,s,a,tail):
    global im
    L=Image.new('RGBA',im.size,(0,0,0,0)); d=ImageDraw.Draw(L); x*=k;y*=k;s*=k; f=F(s); w=d.textlength('HUSS',font=f); p=s*.32; b=[x-w/2-p,y-s*.78,x+w/2+p,y+s*.62]; o=int(s*.07); T=[(x-s*.25,b[3]-o*2),(x+s*.25,b[3]-o*2),(tail[0]*k,tail[1]*k)]
    d.polygon(T,fill=(20,20,28,255)); d.line(T+[T[0]],fill=(20,20,28,255),width=o*2,joint='curve'); d.rounded_rectangle([b[0]-o,b[1]-o,b[2]+o,b[3]+o],s*.45,fill=(20,20,28,255)); d.rounded_rectangle(b,s*.4,fill=(255,255,255,255)); d.polygon([(T[0][0]+o,T[0][1]),(T[1][0]-o,T[1][1]),(T[2][0],T[2][1]-o*2)],fill=(255,255,255,255)); d.text((x,y-s*.08),'HUSS',font=f,fill=(230,40,40,255),anchor='mm')
    L=L.rotate(a,center=(x,y),resample=Image.BICUBIC); im.paste(L,(0,0),L)
import json; [bub(*b) for b in json.load(open('cover.json'))]
d=ImageDraw.Draw(im)
for t,y,s,c in (('EVERYONE',150,215,(255,255,255)),('ONLY SAYS THIS',345,150,(255,214,40))): d.text((540*k,y*k),t,font=F(s*k),fill=c,anchor='mm',stroke_width=int(s*k*.06),stroke_fill=(20,20,28))
im.resize((1080,1920),Image.LANCZOS).save('../../huss_cover.jpg',quality=93)
