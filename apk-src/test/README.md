# Chạy thử phần Android (Robolectric, không cần điện thoại)

Thử `Stamp`, `StampReceiver`, `StampBridge` trên Android giả lập (SDK 26, 33, 34): thông báo hiện trên màn hình khoá,
3 nút ⏱/⏭/✕, ghi giờ → `take()`, tắt/ghim lại, hỏi quyền POST_NOTIFICATIONS, mở cài đặt thông báo.

```bash
cd apk-src/test
cp ../java/vn/cuog/cxroffline/Stamp*.java src/main/java/vn/cuog/cxroffline/
mkdir -p aar && for a in androidx/test/monitor/1.6.1/monitor-1.6.1 androidx/test/espresso/espresso-idling-resource/3.5.1/espresso-idling-resource-3.5.1; do
  curl -sfL -o aar/x.aar https://dl.google.com/dl/android/maven2/$a.aar && unzip -o -q aar/x.aar classes.jar -d aar && mv aar/classes.jar aar/$(basename $a).jar; done
bash ../build-res.sh /tmp/cxr-res   # layout banner màu (apk-src/res) → /tmp/cxr-res/res.apk
printf "android_merged_manifest=%s/src/main/AndroidManifest.xml\nandroid_custom_package=vn.cuog.cxroffline\nandroid_resource_apk=/tmp/cxr-res/res.apk\n" "$PWD" > src/test/resources/com/android/tools/test_config.properties
mvn -q -B test
```
Cần mạng tới Maven Central và `dl.google.com` (môi trường cloud `cxr-report` đã mở). Không kiểm tra được cách từng hãng máy hiển thị thông báo.
