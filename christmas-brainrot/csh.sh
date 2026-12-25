# csh.sh frames...  -> contact sheet ch30/s.jpg
L=$(echo $@ | tr ' ' ','); mkdir -p ch30/pv; for i in 0 1 2; do timeout 110 node cfr.mjs $i 3 ch30/pv $L & done; wait
python - $@ <<'P'
import sys;from PIL import Image,ImageDraw
F=[int(a) for a in sys.argv[1:]];c=8;W=Image.new('RGB',(c*250,((len(F)-1)//c+1)*444));d=ImageDraw.Draw(W)
for n,f in enumerate(F): W.paste(Image.open(f'ch30/pv/{f:04d}.jpg').resize((250,444)),(250*(n%c),444*(n//c)));d.text((250*(n%c)+5,444*(n//c)+4),str(f),fill='yellow')
W.save('ch30/s.jpg',quality=90)
P
