#!/usr/bin/env bash
# Runs on the CI emulator: start the app, lock the phone, play "Hey Jarvis" into its microphone.
set -euo pipefail
cd "$(dirname "$0")/.."
PKG=com.personal.jarvis
OUT=${RUNNER_TEMP:-/tmp}/smoke; mkdir -p "$OUT"
PROTO="$ANDROID_HOME/emulator/lib"
GEN=$(mktemp -d)
python3 -m grpc_tools.protoc -I "$PROTO" --python_out="$GEN" --grpc_python_out="$GEN" "$PROTO/emulator_controller.proto"
say() { echo "Playing $1"; PYTHONPATH="$GEN" python3 ci/say.py "app/src/test/resources/$1" || fail "could not play $1"; }
show_ui() {
  adb shell uiautomator dump /sdcard/ui.xml > /dev/null
  adb exec-out cat /sdcard/ui.xml | grep -oE 'text="[^"]+"|bounds="[^"]+"' | grep -A1 '^text' | grep -v '^--' | paste - - || true
}
fail() {
  adb exec-out screencap -p > "$OUT/failure.png" || true
  adb shell dumpsys audio | grep -iE 'silenced|rec update' | tail -5 || true
  adb logcat -d | grep -E ' Jarvis |AndroidRuntime' | tail -40 || true
  echo "::error::Emulator test: $1"; exit 1
}
count() { adb logcat -d -s Jarvis:I | grep -c "$1" || true; }
wait_for() { for _ in $(seq 25); do [ "$(count "$1")" -ge "$2" ] && return 0; sleep 1; done; return 1; }

adb install -r -g app/build/outputs/apk/debug/app-debug.apk
adb logcat -c
adb shell am start -W -n $PKG/.MainActivity
sleep 4
adb exec-out screencap -p > "$OUT/1-home.png"
show_ui
XY=$(adb exec-out cat /sdcard/ui.xml | python3 -c '
import re, sys
xml = sys.stdin.read()
i = xml.index("Jarvis चालू करें")
x1, y1, x2, y2 = map(int, re.search(r"bounds=\"\[(\d+),(\d+)\]\[(\d+),(\d+)\]", xml[i:]).groups())
print((x1 + x2) // 2, (y1 + y2) // 2)')
adb shell input tap $XY
wait_for LISTENING 1 || fail "the service did not start listening"
adb shell dumpsys activity services $PKG | grep -E 'isForeground=true|types=' || fail "not a foreground service"
adb shell dumpsys notification --noredact | grep -q "pkg=$PKG" || fail "no notification"

# Screen off and locked.
adb shell locksettings set-pin 1234
adb shell input keyevent KEYCODE_SLEEP
sleep 15
adb shell dumpsys power | grep -E 'mWakefulness='
adb shell dumpsys power | grep -q 'mWakefulness=Awake' && fail "the screen did not turn off"
adb shell dumpsys window | grep -iE 'mShowingLockscreen|isKeyguardShowing|mDreamingLockscreen' | head -3 || true

say other_hi.pcm
sleep 2
[ "$(count WAKE)" -eq 0 ] || fail "woke up on other speech"
say wake_en.pcm
wait_for REPLY 1 || fail "did not answer Hey Jarvis with the screen off"
wait_for LISTENING 2 || fail "did not listen again after the reply"
sleep 2
say wake_hi.pcm
wait_for REPLY 2 || fail "did not answer the second time"
adb logcat -d -s Jarvis:I

adb shell input keyevent KEYCODE_WAKEUP
adb shell wm dismiss-keyguard; adb shell input text 1234; adb shell input keyevent KEYCODE_ENTER
sleep 3
adb exec-out screencap -p > "$OUT/2-after.png"
show_ui
adb shell run-as $PKG am startservice --user 0 -n $PKG/.JarvisService -a stop
sleep 3
adb shell dumpsys activity services $PKG | grep -q 'isForeground=true' && fail "Stop did not stop the service"
echo "::notice::Emulator: heard Hey Jarvis twice with the screen off and locked, then stopped."
