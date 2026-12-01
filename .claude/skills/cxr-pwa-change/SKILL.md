---
name: cxr-pwa-change
description: Quy trình sửa và phát hành bản web PWA CXR Flight Report (e-report sân bay Cam Ranh: biểu mẫu FSAGS, BBBT, VU, VZ Ramp, xuất PDF, chạy offline). Dùng mỗi khi sửa giao diện, thêm/sửa biểu mẫu hoặc toạ độ ô nhập, đổi config mặc định, hoặc chuẩn bị commit/push trong repo cxr-report.
---

# Sửa & phát hành CXR PWA

Repo là bản web tĩnh (vanilla JS, không build step) sinh từ `build-pwa.sh` của CXR_Mobile_Source. Người dùng chính chạy trên iPhone/Android ở chế độ offline, nên **lỗi cache = người dùng không thấy bản mới**.

## Bản đồ file
| Việc | File |
|---|---|
| Giá trị mặc định (tên, hãng bay, checklist) | `config.js` (`window.CXR_DEFAULTS`) |
| Toạ độ ô nhập trên ảnh biểu mẫu | `form-layouts.js` (`CXR_FORM_LAYOUTS`, `CXR_FOCUS_BOUNDS`) — file rất lớn, chỉ sửa bằng tìm-thay đúng `id` ô |
| Logic mobile, đồng bộ chuyến, nhớ chữ ký | `mobile.js` |
| Logic desktop / form workspace | `app.js`, `form-workspace.js` |
| Ảnh nền biểu mẫu | `forms/<formId>/page-NN.png` |
| Xuất PDF | `pdf-export.js` |
| Giao diện | `styles.css`, `mobile.css`, `premium.css`, `themes.css` |
| Cache offline | `sw.js` |

## Quy tắc bắt buộc
1. **Mọi thay đổi đều phải đổi `CACHE` trong `sw.js`** (vd `cxr-<mô tả ngắn hoặc hash>`), và sửa dòng comment thứ 2 cho khớp. Không đổi → iPhone vẫn chạy bản cũ.
2. **Thêm file mới** (ảnh form, css, js) → thêm đường dẫn vào mảng `FILES` trong `sw.js` (và comment dòng 2). Thiếu → app lỗi khi offline.
3. Không đọc nguyên `form-layouts.js` (≈300KB); dùng `grep -n '"<fieldId>"'` rồi sửa cục bộ.
4. Dữ liệu chỉ lưu trên máy (localStorage) — không thêm gọi mạng/analytics.
5. Chữ trên UI và commit message viết **tiếng Việt**; thuật ngữ hàng không giữ nguyên tiếng Anh (ETA, ETD, ULD, Delay ARR…).

## Kiểm tra trước khi commit
```bash
for f in *.js; do node --check "$f" || echo "LỖI: $f"; done
```
```bash
node -e 'const s=require("fs").readFileSync("sw.js","utf8");const L=JSON.parse(s.match(/const FILES = (\[.*\]);/)[1]);const fs=require("fs");L.filter(p=>p!=="./"&&!fs.existsSync(p)).forEach(p=>console.log("THIẾU:",p))'
```
Khi đổi giao diện/biểu mẫu: chạy `python3 -m http.server 8080` rồi chụp màn hình bằng Playwright ở viewport iPhone (`devices['iPhone 13']`) để xác nhận ô nhập nằm đúng dòng chấm.

## Commit
- Định dạng: `0.xx: <tóm tắt tiếng Việt, ngăn bằng dấu phẩy>` (giữ số phiên bản hiện tại nếu chưa lên bản mới).
- Push lên nhánh phát triển được giao, không push thẳng `main` khi chưa được phép.
