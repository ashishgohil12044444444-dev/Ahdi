# rend.sh n...: sound and frames of the scenes
cd /tmp/claude-0/s/918851586084/scratchpad/skill
for i in "$@"; do (cd cat/s$i; cp ../score.py score.py; ln -sfn ../snd snd; PYTHONPATH=../../roblox-style-animation/engine timeout 170 /root/.roblox-style/venv/bin/python sound.py 2>&1 | grep "^line\|^mix\|Error" | sed "s/^/s$i /"); roblox-style-animation/scripts/rbx render cat/s$i 2>&1 | tail -1 | sed "s/^/s$i /"; date > cat/s$i/render.done; done
