#!/bin/bash
# Optional: the film voices (kit/voices), more alive than the small ones. English. Needs about 9 GB of disk, 12 GB of memory, pypi.org and huggingface.co. Without a graphics card one line takes 20-40 s.
set -e; H="${RBX_HOME:-$HOME/.roblox-style}"; V="$H/voices"; mkdir -p "$H"
if command -v uv >/dev/null; then [ -d "$V" ] || uv venv -q -p 3.12 "$V"; uv pip install -q --python "$V/bin/python" qwen-tts soundfile; else [ -d "$V" ] || python3 -m venv "$V"; "$V/bin/pip" install -q qwen-tts soundfile; fi
"$V/bin/python" -c "from qwen_tts import Qwen3TTSModel as M; M.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-Base', device_map='cpu')" >/dev/null && echo FILM VOICES READY
