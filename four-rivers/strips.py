# strips.py n from to name : sheet of small pictures, 8 in a row
import sys,pathlib; from PIL import Image,ImageDraw
n,a,b,name=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; F=[f for f in range(a,b,n) if pathlib.Path(f'frames/{f:05d}.jpg').exists()]; w,h,c=240,135,8
W=Image.new('RGB',(w*c,h*((len(F)-1)//c+1)))
for i,f in enumerate(F):
    im=Image.open(f'frames/{f:05d}.jpg'); im.draft('RGB',(480,270)); im=im.resize((w,h)); ImageDraw.Draw(im).text((3,2),f'{f/30:.1f}',fill='yellow',stroke_width=1,stroke_fill='black'); W.paste(im,(w*(i%c),h*(i//c)))
W.save(f'strip_{name}.jpg',quality=88)
