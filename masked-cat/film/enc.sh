# video of the scenes that need no more repair
cd /tmp/claude-0/s/918851586084/scratchpad/skill/cat; mkdir -p out
for i in "$@"; do nice ffmpeg -v error -y -framerate 30 -i s$i/frames/%05d.jpg -c:v libx264 -preset faster -crf 24 -pix_fmt yuv420p -r 30 out/t$i.mp4 && mv out/t$i.mp4 out/s$i.mp4; echo "s$i $(stat -c %s out/s$i.mp4)"; done; echo ENCODED
