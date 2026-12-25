from rembg import remove,new_session
from PIL import Image
import numpy as np
U='/root/.claude/uploads/dac8fcc5-fa8d-5d8a-a0ce-7ce112d0f310/'
F={'front':'fb877c1b','back':'96e3a472','right':'1d735c36','left':'ed74a06e'}
s=new_session('isnet-anime'); sh=[]
for k,f in F.items():
    im=Image.open(U+f+'-image.png').convert('RGB'); c=remove(im,session=s); c.save(f'cut_{k}.png'); a=np.array(c)[...,3]>128; y,x=np.where(a); print(k,im.size,x.min(),x.max(),y.min(),y.max())
    b=Image.new('RGBA',c.size,(255,0,255,255)); b.alpha_composite(c); sh.append(b.convert('RGB').resize((600,800)))
W=Image.new('RGB',(2400,800)); [W.paste(i,(600*j,0)) for j,i in enumerate(sh)]; W.save('cuts.jpg')
