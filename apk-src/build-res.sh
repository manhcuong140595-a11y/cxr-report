#!/usr/bin/env bash
# Dựng lại resources.arsc + res/ của APK (icon, màn hình chờ + layout thông báo màu) bằng aapt2, GIỮ NGUYÊN id cũ.
# Dùng: bash apk-src/build-res.sh <thư_mục_làm_việc>
# Kết quả: <thư_mục>/res.apk (resources.arsc + res/...) → chép đè resources.arsc + res/ vào APK (zip -0).
set -euo pipefail
W="$1"; HERE="$(cd "$(dirname "$0")" && pwd)"; ROOT="$(dirname "$HERE")"
JAR=/usr/lib/android-sdk/platforms/android-23/android.jar
rm -rf "$W/res" "$W/flat" && mkdir -p "$W/res" "$W/flat"
cp -r "$HERE"/res/layout "$HERE"/res/drawable "$HERE"/res/mipmap-anydpi-v26 "$W/res/"
# Ảnh icon/màn hình chờ lấy từ apk-res/ (thư mục -v4 → bỏ hậu tố, aapt2 tự thêm lại)
for d in "$ROOT"/apk-res/res/*; do n=$(basename "$d"); n=${n%-v4}; mkdir -p "$W/res/$n"; cp "$d"/* "$W/res/$n/"; done
cat > "$W/ids.txt" <<'IDS'
vn.cuog.cxroffline:drawable/splash = 0x7f010000
vn.cuog.cxroffline:mipmap/ic_launcher = 0x7f020000
vn.cuog.cxroffline:mipmap/ic_launcher_background = 0x7f020001
vn.cuog.cxroffline:mipmap/ic_launcher_foreground = 0x7f020002
IDS
printf '<manifest xmlns:android="http://schemas.android.com/apk/res/android" package="vn.cuog.cxroffline"/>\n' > "$W/m.xml"
aapt2 compile --dir "$W/res" -o "$W/flat"
aapt2 link -o "$W/res.apk" -I "$JAR" --manifest "$W/m.xml" --stable-ids "$W/ids.txt" --min-sdk-version 23 --no-auto-version "$W"/flat/*.flat
aapt2 dump resources "$W/res.apk" | grep -E "resource 0x" 
