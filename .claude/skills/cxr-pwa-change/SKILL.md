---
name: cxr-pwa-change
description: Quy trình sửa và phát hành CXR Flight Report (e-report sân bay Cam Ranh: biểu mẫu FSAGS, BBBT, VU, VZ Ramp, xuất PDF, chạy offline) — mặc định tạo APK Android, chỉ đẩy web khi được yêu cầu rõ. Dùng mỗi khi sửa giao diện, thêm/sửa biểu mẫu hoặc toạ độ ô nhập, đổi config mặc định, tạo APK, hoặc chuẩn bị commit/push.
---

# Sửa & phát hành CXR Flight Report

Cùng một bộ mã web (vanilla JS, không build step) chạy ở 2 nơi:
- **APK Android** = vỏ WebView + thư mục `assets/` chứa mã web. **Đây là đích mặc định.**
- **Web PWA** = nhánh `main` repo cxr-report (GitHub Pages), sinh bằng `build-pwa.sh` từ CXR_Mobile_Source.

Đọc `CLAUDE.md` để biết mốc APK mới nhất trước khi làm.

## Bước 0 — Xác định đích (BẮT BUỘC)
- Mặc định: **chỉ tạo APK**. KHÔNG commit/push lên `main`.
- Chỉ cập nhật web khi người dùng nói rõ **"đẩy lên web"**; khi đó đưa đúng thay đổi đã có trong APK mới nhất lên web.
- Không chắc → hỏi lại, không tự đẩy web.

## Bản đồ file
| Việc | File |
|---|---|
| Giá trị mặc định (tên, hãng bay, checklist, danh sách mẫu) | `config.js` (`window.CXR_DEFAULTS`) |
| Toạ độ ô nhập trên ảnh biểu mẫu | `form-layouts.js` (`CXR_FORM_LAYOUTS`, `CXR_FOCUS_BOUNDS`) — ≈300KB một dòng, chỉ `grep -n '"<fieldId>"'` rồi sửa cục bộ, không đọc cả file |
| Logic mobile, đồng bộ chuyến, N/A, nhớ chữ ký | `mobile.js` |
| Desktop / form workspace | `app.js`, `form-workspace.js` |
| Ảnh nền biểu mẫu | `forms/<formId>/page-NN.png` |
| Xuất PDF | `pdf-export.js` |
| Giao diện | `styles.css`, `mobile.css`, `premium.css`, `themes.css`, `themes.js` |
| Icon / màn hình chờ APK | `apk-res/res/...` (không phải file web) |
| Cache offline web | `sw.js` |

## Kiểm tra sau mỗi lần sửa mã
```bash
for f in *.js; do node --check "$f" || echo "LỖI: $f"; done
```
Sửa giao diện/biểu mẫu: chạy `python3 -m http.server 8080`, chụp màn hình bằng Playwright viewport điện thoại (`devices['Pixel 7']` / `devices['iPhone 13']`) để xác nhận chữ nằm đúng dòng chấm.

## Tạo APK (mặc định)
1. Lấy APK mới nhất làm vỏ (xem `CLAUDE.md`).
2. Thay file đã sửa trong `assets/` của APK (zip); icon/splash thì chép đè `res/` từ `apk-res/` bằng `zip -0`.
3. `zipalign -p 4` → `apksigner sign` (v2/v3) bằng keystore `cxr-release.jks`, alias `cxr`.
   - Keystore do người dùng giữ — **xin người dùng cung cấp mỗi phiên**. Ký khoá khác → không cài đè được, mất dữ liệu trên máy.
   - **KHÔNG commit keystore/mật khẩu** (repo public).
4. Đặt tên: `CXR_Mobile_Offline_<phiên bản>_<mô tả>.apk`.
5. Cập nhật mục "Mốc phiên bản" trong `CLAUDE.md` (APK mới = APK trước + thay đổi gì; web đã có chưa).

## Đẩy web (chỉ khi được yêu cầu "đẩy lên web")
1. **Đổi `CACHE` trong `sw.js`** (vd `cxr-<mô tả>`) và comment dòng 2. Không đổi → iPhone vẫn chạy bản cũ.
2. File mới → thêm vào mảng `FILES` trong `sw.js`. Kiểm tra thiếu file:
   ```bash
   node -e 'const fs=require("fs");const L=JSON.parse(fs.readFileSync("sw.js","utf8").match(/const FILES = (\[.*\]);/)[1]);L.filter(p=>p!=="./"&&!fs.existsSync(p)).forEach(p=>console.log("THIẾU:",p))'
   ```
3. Commit `0.xx: <tóm tắt tiếng Việt>` rồi push `main`; cập nhật `CLAUDE.md` ghi web đã có thay đổi nào.

## Quy ước chung
- Dữ liệu chỉ lưu trên máy (localStorage) — không thêm gọi mạng/analytics.
- UI và commit message tiếng Việt; thuật ngữ hàng không giữ tiếng Anh (ETA, ETD, ULD, Delay ARR…).
