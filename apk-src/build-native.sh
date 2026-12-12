#!/usr/bin/env bash
# Ghép phần Android tự viết (thông báo "Ghi giờ" màn hình khoá) vào APK có sẵn — KHÔNG có mã nguồn gốc của app.
# Cần: apktool, smali/baksmali, dalvik-exchange (dx), android-sdk-platform-23, zipalign, apksigner, python3 + pyaxml.
# Dùng: bash apk-src/build-native.sh <APK_vỏ_cũ.apk> <thư_mục_làm_việc>
# Kết quả: <thư_mục>/classes.dex + <thư_mục>/AndroidManifest.new.xml để chép đè vào APK rồi zipalign + ký.
set -euo pipefail
APK="$1"; W="$2"; HERE="$(cd "$(dirname "$0")" && pwd)"
JAR=/usr/lib/android-sdk/platforms/android-23/android.jar
mkdir -p "$W" && cd "$W"
rm -rf smali0 smali1 cls stub orig && mkdir -p cls stub/vn/cuog/cxroffline orig
unzip -o -q "$APK" classes.dex AndroidManifest.xml -d orig
baksmali d orig/classes.dex -o smali0
# Bản vỏ đã có StampBridge thì không ghép lại lần nữa.
if [ -f smali0/vn/cuog/cxroffline/StampBridge.smali ]; then rm -f smali0/vn/cuog/cxroffline/Stamp*.smali; fi
printf 'package vn.cuog.cxroffline;\npublic class MainActivity extends android.app.Activity {}\n' > stub/vn/cuog/cxroffline/MainActivity.java
javac -source 8 -target 8 -bootclasspath "$JAR" -encoding UTF-8 -d cls "$HERE"/java/vn/cuog/cxroffline/*.java stub/vn/cuog/cxroffline/MainActivity.java
rm -f cls/vn/cuog/cxroffline/MainActivity.class
dalvik-exchange --dex --output=stamp.dex cls && rm -rf smali_stamp && baksmali d stamp.dex -o smali_stamp
cp -r smali0 smali1 && cp smali_stamp/vn/cuog/cxroffline/*.smali smali1/vn/cuog/cxroffline/
python3 - <<'PY'
p='smali1/vn/cuog/cxroffline/MainActivity.smali'; s=open(p).read()
if 'CXRStamp' not in s:
    a='    const-string v2, "CXRAndroid"\n\n    invoke-virtual {v0, v1, v2}, Landroid/webkit/WebView;->addJavascriptInterface(Ljava/lang/Object;Ljava/lang/String;)V\n'
    b=a+'\n    iget-object v0, p0, Lvn/cuog/cxroffline/MainActivity;->web:Landroid/webkit/WebView;\n\n    new-instance v1, Lvn/cuog/cxroffline/StampBridge;\n\n    invoke-direct {v1, p0}, Lvn/cuog/cxroffline/StampBridge;-><init>(Landroid/app/Activity;)V\n\n    const-string v2, "CXRStamp"\n\n    invoke-virtual {v0, v1, v2}, Landroid/webkit/WebView;->addJavascriptInterface(Ljava/lang/Object;Ljava/lang/String;)V\n'
    assert s.count(a)==1; s=s.replace(a,b); open(p,'w').write(s)
PY
smali a smali1 -o classes.dex --api 26
python3 - <<'PY'
import pyaxml
from lxml import etree
ax,_=pyaxml.AXML.from_axml(open('orig/AndroidManifest.xml','rb').read()); x=ax.to_xml()
A='{http://schemas.android.com/apk/res/android}'
if not any(e.get(A+'name')=='android.permission.POST_NOTIFICATIONS' for e in x.findall('uses-permission')):
    e=etree.Element('uses-permission'); e.set(A+'name','android.permission.POST_NOTIFICATIONS'); x.insert(1,e)
app=x.find('application')
if not any(e.get(A+'name')=='.StampReceiver' for e in app.findall('receiver')):
    r=etree.SubElement(app,'receiver'); r.set(A+'name','.StampReceiver'); r.set(A+'exported','false')
if not any(e.get(A+'name')=='.StampActivity' for e in app.findall('activity')):
    a2=etree.SubElement(app,'activity'); a2.set(A+'name','.StampActivity'); a2.set(A+'exported','false')
    a2.set(A+'showWhenLocked','true'); a2.set(A+'excludeFromRecents','true'); a2.set(A+'taskAffinity','vn.cuog.cxroffline.stamp')
    a2.set(A+'noHistory','true')
if not any(e.get(A+'name')=='.StampOpen' for e in app.findall('activity')):
    a3=etree.SubElement(app,'activity'); a3.set(A+'name','.StampOpen'); a3.set(A+'exported','false')
    a3.set(A+'excludeFromRecents','true'); a3.set(A+'noHistory','true')
x.set(A+'versionCode',str(int(x.get(A+'versionCode'))+1))
o=pyaxml.AXML(); o.from_xml(x); open('AndroidManifest.new.xml','wb').write(o.pack())
PY
echo "OK: $W/classes.dex  $W/AndroidManifest.new.xml"
