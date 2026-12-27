cd /tmp/claude-0/s/918851586084/scratchpad/skill
for i in "$@"; do (cd big/s$i; PYTHONPATH=../../roblox-style-animation/engine timeout 100 /root/.roblox-style/venv/bin/python sound.py 2>&1 | grep "^line\|^mix\|Error" | sed "s/^/s$i /"); roblox-style-animation/scripts/rbx render big/s$i 2>&1 | tail -1 | sed "s/^/s$i /"; done
