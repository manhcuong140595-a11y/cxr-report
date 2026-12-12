# Quy ước làm việc — CXR Flight Report

## Quy trình cập nhật (bắt buộc)
- Mỗi lần đóng APK/đẩy web: **cập nhật `window.CXR_BUILD`** ở dòng đầu `mobile.js` (vd `0.46 · khoa3 · #80` = tên bản · versionCode) để người dùng nhận biết bản trên màn hình.
- **Mặc định: mỗi lần cập nhật chỉ tạo APK Android.** KHÔNG sửa/đẩy bản web.
- **Chỉ cập nhật web** (commit + push lên `main` / GitHub Pages) **khi người dùng nói rõ "đẩy lên web"**.
- Khi được yêu cầu đẩy web: đưa đúng thay đổi đã có trong APK mới nhất lên web.
- **42.1 và 42.3 cùng bố cục: mọi thay đổi (vị trí chữ, tự tính, tự tick…) LUÔN áp dụng cho cả hai mẫu nếu mẫu đó có hàng/ô tương ứng.**
- KHÔNG tự ý đổi cỡ chữ. Gửi ảnh xem trước cho người dùng duyệt trước khi đóng APK.

## Mốc phiên bản
- `CXR_Mobile_Offline_0.46_eta.apk`: `CXR_Mobile_Offline_0.46_eta.apk` = APK `0.46_na` (commit `0f28b2a`) + thay đổi ETA/ETD (commit `c095231`).
- `CXR_Mobile_Offline_0.46_nafix.apk` = `0.46_eta` + căn N/A/chữ đúng dòng chấm cho cả 8 mẫu (chỉ đổi `mobile.js`).
- `CXR_Mobile_Offline_0.46_noel.apk` = `0.46_nafix` + icon & màn hình chờ Giáng sinh/Tết (thay file trong `res/`, nguồn lưu ở `apk-res/`).
- Web từng = APK `0.46_noel` (cache `cxr-noel1202a`): có N/A thẳng hàng + icon/màn hình chờ Noel (`icons/*`, `splash.jpg` 720×1560 sinh từ `apk-res/`).
- `CXR_Mobile_Offline_0.46_deprmk.apk` = `0.46_noel` + 42.3 DEP Delay "due to"/Remarks ghi từ đầu dòng; ô "nhiều dòng" chỉ cao 1 dòng nhập như ô 1 dòng (khung xanh vừa dòng). 

- `CXR_Mobile_Offline_0.46_trencham.apk` = `0.46_deprmk` + chữ ngồi ngay trên hàng chấm (nâng 1px, KHÔNG nâng cao/thu nhỏ chữ — người dùng muốn chữ sát hàng chấm); ô đang gõ khớp vị trí chữ đã điền theo font thật. (Bản `daychu` nâng 5px đã bị huỷ.)

- `CXR_Mobile_Offline_0.46_dueto.apk` = `0.46_trencham` + 42.3 DEP Delay "due to"/Remarks: chữ gõ tay bắt đầu ngay sau nhãn, chân chữ chạm mép trên hàng chấm (khoảng cách 0); riêng N/A ở 2 hàng này giữ chỗ cũ (`NA_OLD_SPOT`).
- `CXR_Mobile_Offline_0.46_remarks.apk` = `0.46_dueto` + mở rộng cho Remarks, Others, Special information (42.1 & 42.3): chữ gõ tay sát nhãn, chạm hàng chấm (`TYPED_SPOT`), ô Special info kéo tới sát nhãn kế tiếp; **không tự co cỡ chữ** ở các ô này; N/A giữ chỗ cũ (`NA_OLD_SPOT`). Quy tắc: KHÔNG tự ý đổi cỡ chữ.
- `CXR_Mobile_Offline_0.46_dueto421.apk` = `0.46_remarks` + 42.1 DEP Delay "due to" (sát nhãn, chạm hàng chấm; N/A giữ chỗ cũ).
- `CXR_Mobile_Offline_0.46_arrdelay.apk` = `0.46_dueto421` + ARR Delay (42.1 & 42.3): số phút tự tính = giờ Start dòng 5 (A/C chocked) − STA (qua nửa đêm OK, sớm/đúng giờ = 0), tự tick No (sớm/đúng giờ) / Yes (trễ); người dùng tự nhập/tick/N/A thì giữ; số phút sát chữ "Delay", chạm hàng chấm; N/A giữ chỗ cũ.
- `CXR_Mobile_Offline_0.46_pdfnhanh.apk` = `0.46_arrdelay` + đổi chỗ nút N/A (trước) và nút thu màn hình (sau); xuất PDF nhanh hơn (cache từng trang `pdfPageCache`, tạo sẵn sau 1 giây; web chia sẻ thẳng Blob qua `CXRAndroid.shareBlob` trong `web.js`); sửa lỗi PDF thiếu ARR Delay tự tính (logic chuyển vào `initialFormValue`).
- `CXR_Mobile_Offline_0.46_maytinh.apk` = `0.46_pdfnhanh` + máy tính bỏ túi (nút giữa BBBT và N/A; bảng nổi 164px, mặc định góc trái dưới, kéo bằng tay cầm; + − × ÷ %, tính an toàn không eval; nút "Điền vào: <ô>" theo ô vừa chạm). Đổi cả `mobile.js` và `mobile.css`.
- `CXR_Mobile_Offline_0.46_khungo.apk` = `0.46_maytinh` + khung nhập khớp ô kẻ (`CELL_SNAP`: 42.3 Offload Start/Finish & Notified time, 55.1 bảng Offloaded bag/Remark/Actual check) + khung xanh khi nhập trùng khít 4 đường kẻ đen ở 470 ô trống trong bảng (`CELL_LINES`, CSS `.on-lines` trong `premium.css`). Đổi `mobile.js`, `premium.css`.
- `CXR_Mobile_Offline_0.46_nhanhgio.apk` = `0.46_khungo` + nút ⚡ Nhanh ở 42.3/42.1 mở bảng nhập nhanh giờ Time check (`openTimeQuick`, `ROWS_42`; gõ 4 số → HH:MM, ⏱ giờ hiện tại, Xong lưu một lần). Đổi `mobile.js`, `mobile.css`.
- `CXR_Mobile_Offline_0.46_nhanhgio2.apk` = `0.46_nhanhgio` + bảng nhập nhanh giờ phủ hết bề ngang màn hình (`#timeQuick` 100vw; iPad cột 150px). Chỉ đổi `mobile.css`.
- `CXR_Mobile_Offline_0.46_tuluu.apk` = `0.46_nhanhgio2` + nhập nhanh giờ tự lưu từng ô (0,4s sau khi gõ đủ giờ, khi rời ô, khi bấm ⏱, khi ẩn app, khi đóng bảng bằng bất kỳ cách nào); nút "Bỏ qua" đổi thành "Đóng". Đổi `mobile.js`, `mobile.css`.
- `CXR_Mobile_Offline_0.46_khoa.apk` (versionCode 78) = `0.46_tuluu` + **thông báo ghim màn hình khoá** (Android): tự bật khi mở mẫu 42.3/42.1, nút ⏱ Ghi giờ (dòng kế tiếp theo thứ tự `ROWS_42`), ⏭ Bỏ qua, ✕ Tắt; mở app → web lấy giờ đã bấm (`CXRStamp.take`) lưu vào chuyến. Thêm code Android (`apk-src/java`: Stamp, StampReceiver, StampBridge), quyền POST_NOTIFICATIONS. Web không có tính năng này (iOS không hỗ trợ). Người dùng thử lần 1: chưa thấy thông báo.
- `CXR_Mobile_Offline_0.46_khoa2.apk` (versionCode 79) = `0.46_khoa` + chẩn đoán màn hình khoá: dòng "🔒 Màn hình khoá: …" trong bảng ⚡ Nhanh (quyền, bị tắt, số ô đang ghim, lỗi gần nhất), nút "Bật thông báo" (mở cài đặt thông báo app), nút "Ghim lại". Bridge `CXRStamp` v2: `status()`, `openSettings()`.
- `CXR_Mobile_Offline_0.46_khoa3.apk` (versionCode 80) = `0.46_khoa2` + kênh thông báo mới `cxr_stamp2` mức DEFAULT không âm thanh/rung (kênh LOW cũ bị MagicOS/Android 15 ẩn khỏi màn hình khoá; xoá kênh cũ) + chẩn đoán báo khi kênh bị đổi về im lặng/ẩn + **tên bản hiện trên màn hình** (`window.CXR_BUILD` đầu `mobile.js`, hiện ở trang chủ và bảng ⚡ Nhanh). Người dùng dùng Honor Magic 7 (MagicOS 9 / Android 15).
- `CXR_Mobile_Offline_0.46_khoa4.apk` (versionCode 80) = `0.46_khoa3` nhưng tên bản CHỈ hiện ở trang chủ (bỏ khỏi bảng ⚡ Nhanh, theo yêu cầu).
- `CXR_Mobile_Offline_0.46_khoa5.apk` (versionCode 81, nhãn `0.46 · khoa5 · #81`) = `0.46_khoa4` + chạm thân thông báo mở `StampActivity` (ô ghi giờ nhỏ, `showWhenLocked`, không cần mở khoá, không vào app chính); các nút thông báo `setAuthenticationRequired(false)`. Người dùng báo ở khoa4: bấm thông báo bị đòi mở khoá rồi vào app. Robolectric 5/5 đạt.
- `CXR_Mobile_Offline_0.46_khoa6.apk` (versionCode 81, nhãn `0.46 · khoa6 · #81`) = `0.46_khoa5` + sửa lỗi giờ ghi từ màn hình khoá bị xoá khi đóng bảng ⚡ Nhanh (bảng chỉ lưu ô người dùng sửa, so với `data-orig`; ô chưa sửa tự cập nhật khi nhận giờ) + giờ chưa áp dụng được giữ trong localStorage `cxrStampPending` để thử lại. Ô ghi giờ màn hình khoá đã chạy trên Honor Magic 7 (khoa5).
- `CXR_Mobile_Offline_0.46_khoa7.apk` (versionCode 82, nhãn `0.46 · khoa7 · #82`) = `0.46_khoa6` + giao diện gọn: ô ghi giờ màn hình khoá (tên ô + ✕, 1 nút lớn "⏱ Ghi HH:MM" → "✓ Đã ghi", "Bỏ qua ›", "chuyến · còn n"); bảng ⚡ Nhanh (1 dòng đầu "⚡ Giờ 42.x · ✓ Đã lưu · Xong", bỏ chữ hướng dẫn và nút Đóng, Start/Finish nằm ngay hàng ARR/DEP, ⏱ nằm trong ô giờ, dòng 🔒 chỉ hiện khi có lỗi). Đổi `StampActivity.java`, `mobile.js`, `mobile.css`.
- `CXR_Mobile_Offline_0.46_khoa8.apk` (versionCode 83, nhãn `0.46 · khoa8 · #83`) = `0.46_khoa7` + thông báo kiểu `MediaStyle` (không gắn MediaSession → không chiếm thẻ nhạc): nút ⏰ Ghi giờ / ⏭ Bỏ qua hiện ngay trên banner thu gọn (`setShowActionsInCompactView(0,1)`), tiêu đề = tên ô, dòng dưới "Start/Finish · còn n · chuyến". Người dùng báo ở khoa7: phải nhấp đúp banner mới thấy nút. Robolectric 6/6 (có bài chụp banner thu gọn). Lưu ý: chạy thử phải chép `apk-src/java/.../Stamp*.java` vào `apk-src/test/src/main/java/...` trước (xem README).
- APK mới nhất: `CXR_Mobile_Offline_0.46_khoa9.apk` (versionCode 84, nhãn `0.46 · khoa9 · #84`) = `0.46_khoa8` + **banner thông báo màu** (gradient xanh→tím, chữ trắng; thu gọn: tên ô + "Start · còn n · chuyến", nút trắng "Ghi" + nút tròn ⏭; mở rộng: "⏰ Ghi giờ", "⏭ Bỏ qua", "✕") bằng `RemoteViews` + `DecoratedCustomViewStyle`; dự phòng MediaStyle của khoa8 nếu thiếu layout/Android < 7. Layout/drawable ở `apk-src/res/`; **dựng lại `resources.arsc` + `res/` bằng `bash apk-src/build-res.sh <thư_mục>`** (aapt2, giữ id cũ splash/mipmap bằng `--stable-ids`) rồi xoá `res/*` + `resources.arsc` cũ trong APK và chép bản mới vào (zip -0).
- **Web (`main`) = APK `0.46_tuluu`** (đẩy 2026-12-09, cache `cxr-tuluu1209a`).

## Ghi chú kỹ thuật
- **Chạy thử phần Android không cần điện thoại:** `apk-src/test/` (Robolectric, SDK 26/33/34) — xem `apk-src/test/README.md`. Cần môi trường cloud `cxr-report` (mở `dl.google.com`). 4/4 bài thử đạt ở `0.46_khoa2`.
- **Phần Android tự viết** nằm ở `apk-src/` (không có mã nguồn gốc của app). Ghép vào APK: `bash apk-src/build-native.sh <APK_vỏ> <thư_mục>` → chép `classes.dex` (zip -0) + `AndroidManifest.new.xml` (đổi tên `AndroidManifest.xml`) đè vào APK, rồi zipalign + ký. Script tự tăng versionCode và bỏ qua phần đã ghép. Cần apktool/smali/dalvik-exchange/android-sdk-platform-23/pyaxml.
- `apk-res/res/...`: icon (mipmap) + `splash.jpg` (1080×2340) của APK — từ khoa9 được `apk-src/build-res.sh` gộp cùng `apk-src/res/` (layout thông báo) thành `resources.arsc` + `res/` mới. Không phải file web.
- APK = vỏ Android (WebView) + thư mục `assets/` chứa cùng mã web (`app.js`, `mobile.js`, `form-layouts.js`, `forms/`...).
- Keystore gốc (của APK ≤ `0.46_na`) đã mất. Từ `0.46_eta` dùng **keystore mới** `cxr-release.jks`, alias `cxr`, SHA-256 cert `28:D5:BF:4E:...:8C:98` — người dùng giữ file (zip `CXR-keystore.zip`). Mỗi phiên mới: xin người dùng upload keystore để ký, cùng khoá thì cài đè được.
- KHÔNG commit keystore/mật khẩu vào repo (repo public).
- Cách build: lấy APK trước làm vỏ → thay file trong `assets/` (zip) → `zipalign -p 4` → `apksigner sign` (v2/v3).
- Đặt tên APK: `CXR_Mobile_Offline_<phiên bản>_<mô tả>.apk`.
