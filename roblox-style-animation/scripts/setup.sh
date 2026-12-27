#!/bin/bash
# One-time setup, safe to run again. Everything is free; about 0.9 GB is downloaded into ~/.roblox-style (or $RBX_HOME).
set -u; export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
SKILL="$(cd "$(dirname "$0")/.." && pwd)"; H="${RBX_HOME:-$HOME/.roblox-style}"; ok=1; say() { printf '%-10s %s\n' "$1" "$2"; }; mkdir -p "$H/lib" "$H/kokoro"
v=$(node -v 2>/dev/null | sed 's/v//;s/\..*//'); [ "${v:-0}" -ge 18 ] && say node ok || { say node "MISSING: Node.js 18+ (nodejs.org)"; ok=0; }
command -v ffmpeg >/dev/null && command -v ffprobe >/dev/null && say ffmpeg ok || { say ffmpeg "MISSING (apt install ffmpeg | brew install ffmpeg | winget install ffmpeg)"; ok=0; }
if [ ! -f "$H/lib/three.module.min.js" ] || [ ! -f "$H/lib/anton.woff2" ] || [ ! -f "$H/lib/hindi.woff2" ]; then t=$(mktemp -d); (cd "$t" && npm pack --silent three@0.170.0 @fontsource/anton@5 @fontsource/baloo-2@5 >/dev/null 2>&1; for f in *.tgz; do mkdir -p x && tar xzf "$f" -C x --strip-components=1; done
  cp x/build/three.module.min.js x/examples/jsm/loaders/GLTFLoader.js x/examples/jsm/geometries/RoundedBoxGeometry.js "$H/lib/" && sed -i.bak "s#'../utils/BufferGeometryUtils.js'#'/lib/BufferGeometryUtils.js'#" "$H/lib/GLTFLoader.js" && cp x/examples/jsm/utils/BufferGeometryUtils.js "$H/lib/"; cp x/files/anton-latin-400-normal.woff2 "$H/lib/anton.woff2"; cp x/files/baloo-2-devanagari-800-normal.woff2 "$H/lib/hindi.woff2"); rm -rf "$t"; fi
[ -s "$H/lib/three.module.min.js" ] && [ -s "$H/lib/anton.woff2" ] && say 3d-engine ok || { say 3d-engine "download FAILED (needs registry.npmjs.org)"; ok=0; }
# a browser: an installed one, else Playwright's
cd "$H" && [ -f package.json ] || echo '{"private":true}' > "$H/package.json"
if ! node "$SKILL/scripts/capture.mjs" --test >/dev/null 2>&1; then (cd "$H" && npm i --silent playwright >/dev/null 2>&1 && npx playwright install chromium >/dev/null 2>&1); fi
node "$SKILL/scripts/capture.mjs" --test >/dev/null 2>&1 && say browser ok || { say browser "MISSING: install Google Chrome, or set CHROME=/path/to/chrome"; ok=0; }
PY="$H/venv/bin/python"; if [ ! -x "$PY" ]; then if command -v uv >/dev/null; then uv venv -q "$H/venv" >/dev/null 2>&1; else python3 -m venv "$H/venv" >/dev/null 2>&1; fi; fi; [ -x "$PY" ] || PY="$H/venv/Scripts/python.exe"
I="import numpy,scipy,PIL,kokoro_onnx,faster_whisper"; "$PY" -c "$I" 2>/dev/null || { if command -v uv >/dev/null; then uv pip install -q --python "$PY" numpy scipy pillow kokoro-onnx faster-whisper >/dev/null 2>&1; else "$PY" -m pip install -q numpy scipy pillow kokoro-onnx faster-whisper >/dev/null 2>&1; fi; }
"$PY" -c "$I" 2>/dev/null && say python ok || { say python "FAILED: needs Python 3.10+ and pypi.org"; ok=0; }
B=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0; for f in kokoro-v1.0.onnx voices-v1.0.bin; do if [ ! -s "$H/kokoro/$f" ]; then if [ -s "$HOME/.faceless-shorts/kokoro/$f" ]; then ln -sf "$HOME/.faceless-shorts/kokoro/$f" "$H/kokoro/$f"; else curl -fsSL -o "$H/kokoro/$f.part" "$B/$f" && mv "$H/kokoro/$f.part" "$H/kokoro/$f"; fi; fi; done
[ -s "$H/kokoro/kokoro-v1.0.onnx" ] && [ -s "$H/kokoro/voices-v1.0.bin" ] && say voice "ok (Kokoro)" || { say voice "download FAILED (needs github.com)"; ok=0; }
"$PY" -c "from faster_whisper import WhisperModel as W;W('small.en',device='cpu',compute_type='int8')" >/dev/null 2>&1 && say timing "ok (Whisper)" || say timing "Whisper model not available (needs huggingface.co): word times will be estimated, a little less exact"
chmod +x "$SKILL/scripts/rbx" 2>/dev/null; "$SKILL/scripts/rbx" packs 2>/dev/null; [ $ok = 1 ] && echo READY || { echo "Fix the lines above, then run setup.sh again."; exit 1; }
