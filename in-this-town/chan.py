# the videos that play on the phones: 12 pictures of every phone video, 4 x 3 in one file
import subprocess,glob,os,time
from PIL import Image
D={'b':(15.2,20.6),'c':(40.75,42.3),'d':(56,59),'e':(71.9,73.8),'g':(92,96.2)};fr={k:[round((a+(b-a)*i/11)*30) for i in range(12)] for k,(a,b) in D.items()}
al=[x for v in fr.values() for x in v];O=f'stl/ch{time.time_ns()}';os.makedirs(O)
ps=[subprocess.Popen(['node','../roblox-style-animation/scripts/capture.mjs','.',O,','.join(map(str,al[i::4]))]) for i in range(4)];[p.wait() for p in ps]
G={int(f[-9:-4]):f for f in glob.glob(O+'/*.jpg')}
for k,v in fr.items():
    W=Image.new('RGB',(960,1284))
    for i,n in enumerate(v):
        im=Image.open(G[n]);w,h=im.size;W.paste(im.crop((int(w*.035),int(h*.02),int(w*.965),int(h*.98))).resize((240,428)),(i%4*240,i//4*428))
    W.save(f'm/ch_{k}.jpg',quality=88)
