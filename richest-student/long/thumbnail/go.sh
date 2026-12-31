cd /tmp/claude-0/s/918851586084/scratchpad/skill/big/s0; [ "$1" ] || { rm -rf stl/t; mkdir -p stl/t; timeout 58 node ../../roblox-style-animation/scripts/capture.mjs . stl/t 5,35,65,95,155,185,215,245,275 raw 2>&1 | head -5; }; cd ../thumb; python3 a.py && python3 b.py; python3 -c "
from PIL import Image
W=Image.new('RGB',(1280,1440+180));W.paste(Image.open('thumb1.jpg'),(0,0));W.paste(Image.open('thumb2.jpg'),(0,720));W.paste(Image.open('thumb1_s.jpg'),(0,1440));W.paste(Image.open('thumb2_s.jpg'),(340,1440));W.save('both.jpg')"
