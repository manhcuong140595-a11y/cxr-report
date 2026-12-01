# Quy ước làm việc — CXR Flight Report

## Quy trình cập nhật (bắt buộc)
- **Mặc định: mỗi lần cập nhật chỉ tạo APK Android.** KHÔNG sửa/đẩy bản web.
- **Chỉ cập nhật web** (commit + push lên `main` / GitHub Pages) **khi người dùng nói rõ "đẩy lên web"**.
- Khi được yêu cầu đẩy web: đưa đúng thay đổi đã có trong APK mới nhất lên web.

## Mốc phiên bản
- APK mới nhất người dùng xác nhận: `CXR_Mobile_Offline_0.46_na.apk` (khớp commit `0f28b2a`).
- Commit `c095231` (ATA→ETA, ATD→ETD) chỉ có trên web, chưa có trong APK nào.

## Ghi chú kỹ thuật
- APK = vỏ Android (WebView) + thư mục `assets/` chứa cùng mã web (`app.js`, `mobile.js`, `form-layouts.js`, `forms/`...).
- APK gốc ký bằng chữ ký v2/v3. Muốn cài đè (giữ dữ liệu) phải ký lại bằng **đúng keystore gốc** của người dùng; ký khoá khác → phải gỡ app cũ (mất dữ liệu lưu trên máy).
- Đặt tên APK: `CXR_Mobile_Offline_<phiên bản>_<mô tả>.apk`.
