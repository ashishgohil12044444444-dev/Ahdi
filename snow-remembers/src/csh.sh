# csh.sh frames... -> snow/s.jpg
L=$(echo $@ | tr ' ' ','); for i in 0 1 2 3; do timeout 110 node snow/cfr.mjs $i 4 snow/pv $L & done; wait
python - $@ <<'P'
import sys;from PIL import Image,ImageDraw
F=[int(a) for a in sys.argv[1:]];c=8;W=Image.new('RGB',(c*250,((len(F)-1)//c+1)*444));d=ImageDraw.Draw(W)
for n,f in enumerate(F): W.paste(Image.open(f'snow/pv/{f:04d}.jpg').resize((250,444)),(250*(n%c),444*(n//c)));d.text((250*(n%c)+5,444*(n//c)+4),str(f),fill='yellow')
W.save('snow/s.jpg',quality=90)
P
