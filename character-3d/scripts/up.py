import torch,numpy as np,torch.nn as nn,torch.nn.functional as F,sys
from PIL import Image
torch.set_num_threads(4)
class RDB(nn.Module):
    def __init__(s,n=64,g=32):
        super().__init__(); 
        for i in range(5): setattr(s,f'conv{i+1}',nn.Conv2d(n+i*g,g if i<4 else n,3,1,1))
    def forward(s,x):
        f=[x]
        for i in range(4): f.append(F.leaky_relu(getattr(s,f'conv{i+1}')(torch.cat(f,1)),.2))
        return s.conv5(torch.cat(f,1))*.2+x
class RR(nn.Module):
    def __init__(s): super().__init__(); s.rdb1,s.rdb2,s.rdb3=RDB(),RDB(),RDB()
    def forward(s,x): return s.rdb3(s.rdb2(s.rdb1(x)))*.2+x
class N(nn.Module):
    def __init__(s):
        super().__init__(); c=lambda a,b:nn.Conv2d(a,b,3,1,1); s.conv_first=c(3,64); s.body=nn.Sequential(*[RR() for _ in range(6)]); s.conv_body=c(64,64); s.conv_up1=c(64,64); s.conv_up2=c(64,64); s.conv_hr=c(64,64); s.conv_last=c(64,3)
    def forward(s,x):
        f=s.conv_first(x); f=f+s.conv_body(s.body(f)); l=lambda t:F.leaky_relu(t,.2)
        f=l(s.conv_up1(F.interpolate(f,scale_factor=2))); f=l(s.conv_up2(F.interpolate(f,scale_factor=2))); return s.conv_last(l(s.conv_hr(f)))
n=N(); n.load_state_dict(torch.load('esr.pth',weights_only=True)['params_ema']); n.eval()
U='/root/.claude/uploads/dac8fcc5-fa8d-5d8a-a0ce-7ce112d0f310/'
for k,f in {'back':'96e3a472','right':'1d735c36','left':'ed74a06e'}.items():
    a=np.array(Image.open(U+f+'-image.png').convert('RGB')); m=np.array(Image.open(f'c_{k}.png'))[...,3]; h,w=m.shape; T=288; P=16; o=np.zeros((h*4,w*4,3),np.uint8)
    p=np.pad(a,((P,P),(P,P),(0,0)),'edge')
    with torch.inference_mode(), torch.autocast('cpu',torch.bfloat16):
        for y in range(0,h,T):
            for x in range(0,w,T):
                q=p[y:y+T+2*P,x:x+T+2*P]; r=n(torch.from_numpy(q.copy()).permute(2,0,1)[None].float()/255)[0].float().clamp(0,1).permute(1,2,0).numpy()
                z=r[P*4:-P*4,P*4:-P*4]; o[y*4:y*4+z.shape[0],x*4:x*4+z.shape[1]]=z*255+.5
    M=np.array(Image.fromarray(m).resize((w*4,h*4),Image.LANCZOS)); Image.fromarray(np.dstack([o,M])).save(f'u_{k}.png'); print(k,flush=True)
