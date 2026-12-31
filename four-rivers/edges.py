import json; from PIL import Image,ImageDraw
A=[round(a*30) for a in json.load(open('cuts.json'))]+[4513]; L=[]
for i in range(len(A)-1): L+=[(i,A[i]+1),(i,A[i+1]-1)]
for s in range(0,len(L),80):
    W=Image.new('RGB',(192*10,108*8))
    for n,(i,f) in enumerate(L[s:s+80]):
        im=Image.open(f'frames/{min(f,4512):05d}.jpg'); im.draft('RGB',(480,270)); im=im.resize((192,108)); ImageDraw.Draw(im).text((3,2),f'#{i} {f/30:.1f}',fill='yellow',stroke_width=1,stroke_fill='black'); W.paste(im,(192*(n%10),108*(n//10)))
    W.save(f'edge_{s//80}.jpg',quality=88)
