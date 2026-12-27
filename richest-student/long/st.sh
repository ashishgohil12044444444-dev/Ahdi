# st.sh scene out.jpg cols frames   (16:9 sheet)
cd /tmp/claude-0/s/918851586084/scratchpad/skill/big/s$1; O=stl/$(date +%s%N); mkdir -p $O; IFS=, read -ra F <<< "$4"; W=${W:-3}; for ((i=0;i<W;i++)); do l=""; for ((j=i;j<${#F[@]};j+=W)); do l+="${F[j]},"; done; [ -n "$l" ] && node ../../roblox-style-animation/scripts/capture.mjs . $O "$l" 2>&1 | grep -v "^ *at " | sort | uniq -c | cut -c1-400 | head -4 & done; wait
python3 - ../$2 "$3" $O <<'P'
import sys,glob
from PIL import Image,ImageDraw
F=sorted(glob.glob(sys.argv[3]+'/*.jpg'));n=int(sys.argv[2]);w=1920//n;h=w*9//16
if F:
    W=Image.new('RGB',(w*n,h*((len(F)+n-1)//n)))
    for i,f in enumerate(F): W.paste(Image.open(f).resize((w,h)),(i%n*w,i//n*h));ImageDraw.Draw(W).text((i%n*w+6,i//n*h+4),f"{int(f[-9:-4])/30:.2f}",fill='red',font_size=20)
    W.save(sys.argv[1],quality=88)
P
rm -rf $O
