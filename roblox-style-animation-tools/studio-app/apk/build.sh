#!/bin/bash
# builds 3D-Studio.apk from the finished page (../../u). Needs: aapt apksigner zipalign dalvik-exchange android-sdk-platform-23
set -e; cd "$(dirname "$0")"; J=/usr/lib/android-sdk/platforms/android-23/android.jar; U=../../u; mkdir -p out/stub out/classes out/apk/assets/www; [ -d out/apk/assets/www ] && find out/apk/assets/www -type f -delete; cp $U/* out/apk/assets/www/
# icon
mk() { mkdir -p res/mipmap-$1; convert ic.png -resize $2x$2 \( -size $2x$2 xc:black -fill white -draw "roundrectangle 0,0,$(($2-1)),$(($2-1)),$(($2/5)),$(($2/5))" \) -alpha off -compose CopyOpacity -composite PNG32:res/mipmap-$1/icon.png; }
mk mdpi 48; mk hdpi 72; mk xhdpi 96; mk xxhdpi 144; mk xxxhdpi 192; mkdir -p res/mipmap-anydpi-v26 res/drawable-xxhdpi; convert icw.png -resize 324x324 -quality 88 res/drawable-xxhdpi/leo.jpg
echo '<?xml version="1.0" encoding="utf-8"?><adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android"><background android:drawable="@color/chrome"/><foreground android:drawable="@drawable/leo"/></adaptive-icon>' > res/mipmap-anydpi-v26/icon.xml
javac -nowarn -source 8 -target 8 -bootclasspath $J -d out/stub stub/android/webkit/*.java 2>&1 | grep -v "warning\|JAVA\|Note" || true
javac -nowarn -source 8 -target 8 -bootclasspath $J -cp out/stub -d out/classes src/com/leo/studio3d/*.java 2>&1 | grep -v "warning\|JAVA\|Note" || true
dalvik-exchange --dex --min-sdk-version=24 --output=out/apk/classes.dex out/classes 2>&1 | grep -v JAVA || true
aapt package -f -M AndroidManifest.xml -S res -I $J -F out/raw.apk out/apk
zipalign -f 4 out/raw.apk out/aligned.apk
[ -f key.jks ] || keytool -genkeypair -keystore key.jks -storepass android -keypass android -alias studio -keyalg RSA -keysize 2048 -validity 20000 -dname "CN=3D Studio" 2>/dev/null
apksigner sign --ks key.jks --ks-pass pass:android --min-sdk-version 24 --out ../../3D-Studio.apk out/aligned.apk; ls -la ../../3D-Studio.apk
