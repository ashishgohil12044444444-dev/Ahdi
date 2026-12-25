# st31.sh times... -> ch32/s.jpg
export FILM=ch32; ~/.roblox-style/venv/bin/python ch32/build.py || exit 1; mkdir -p ch32/pv; rm -f ch32/pv/*.jpg
L=$(python3 -c "import sys;print(','.join(str(round(float(a)*30)) for a in sys.argv[1:]))" $@); for i in 0 1 2; do timeout 110 node cfr31.mjs $i 3 ch32/pv $L & done; wait
~/.roblox-style/venv/bin/python - $L <<'P'
import sys,os;from PIL import Image,ImageDraw
F=[int(a) for a in sys.argv[1].split(',')];c=6;W=Image.new('RGB',(c*300,((len(F)-1)//c+1)*533));d=ImageDraw.Draw(W)
for n,f in enumerate(F):
    p=f'ch32/pv/{f:05d}.jpg'
    if os.path.exists(p): W.paste(Image.open(p).resize((300,533)),(300*(n%c),533*(n//c)))
    d.text((300*(n%c)+5,533*(n//c)+4),f'{f/30:.1f}',fill='yellow')
W.save('ch32/s.jpg',quality=88)
P
