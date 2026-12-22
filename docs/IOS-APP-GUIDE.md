# Sonevo iOS App — Hướng dẫn chạy thử, Build Cloud trên Windows & Đẩy lên App Store

Ứng dụng iOS Native nằm trong thư mục [`mobile/`](../mobile/) sử dụng **Expo (React Native + Expo Router)**, **dùng chung trực tiếp 100% kho kiến thức Sonevo 2.0** (60 bài chuẩn 6 chặng, 20 ngữ pháp ứng dụng, 3.000 từ vựng, thuật toán chấm phát âm `alignSpeech`, SRS chủ động) và đồng bộ thời gian thực cùng Supabase (`oozgldubrddhcbhjinav`) & AI Sona (`https://sonevo.vercel.app/api/chat`).

---

## 1. Chuẩn bị 1 lần duy nhất (trên Windows)

1. **Tạo file môi trường cho iOS:**
   ```powershell
   cd mobile
   Copy-Item .env.example .env
   ```
   Mở `mobile/.env` và điền đúng `EXPO_PUBLIC_SUPABASE_URL` và `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (lấy giống y hệt biến `VITE_SUPABASE_*` đang dùng trên Vercel).

2. **Cài dependencies trong `mobile/`:**
   ```powershell
   cd mobile
   npm install
   ```

3. **Cập nhật Redirect URL cho iOS Deep Link trong Supabase (khuyến nghị):**
   - Vào **Supabase Dashboard → Authentication → URL Configuration → Redirect URLs**
   - Thêm: `sonevo://auth`

4. **Tài khoản cần có để phát hành TestFlight / App Store:**
   - **Tài khoản Expo (miễn phí):** đăng ký tại <https://expo.dev> (gói Free có sẵn quota build cloud macOS hằng tháng).
   - **Apple Developer Program (\$99/năm):** đăng ký tại <https://developer.apple.com/programs/> để đưa app lên TestFlight & App Store.

---

## 2. Chạy thử ngay trên iPhone từ Windows

```powershell
cd mobile
npx expo start
```
- Mở ứng dụng **Expo Go** trên iPhone (cùng mạng Wi-Fi hoặc dùng `npx expo start --tunnel`) rồi quét mã QR.
- **Lưu ý quan trọng về Micro / Chấm phát âm:**
  - Trên **Expo Go**: toàn bộ 60 bài, giọng đọc chuẩn Apple (`AVSpeechSynthesizer`), bẫy Vietlish, SRS, 3.000 từ vựng, 20 ngữ pháp, AI Sona chat và thông báo nhắc học hoạt động ngay.
  - Tính năng **thu âm chấm phát âm từng từ native (`SFSpeechRecognizer`)** cần mã native iOS nên sẽ hoạt động đầy đủ trên **EAS Development Build / TestFlight** ở Bước 3 dưới đây.

---

## 3. Build file `.ipa` iOS trên Cloud từ Windows (Không cần máy Mac)

1. **Cài EAS CLI & đăng nhập Expo:**
   ```powershell
   npm install -g eas-cli
   eas login
   ```

2. **Liên kết dự án Expo (chạy 1 lần trong `mobile/`):**
   ```powershell
   cd mobile
   eas init
   ```
   > Đổi `"bundleIdentifier": "com.sonevo.app"` trong [`mobile/app.json`](../mobile/app.json) nếu bạn muốn dùng Bundle ID riêng (VD: `vn.sonevo.app`).

3. **Build bản chạy thử TestFlight / nội bộ (có đầy đủ Micro native `SFSpeechRecognizer`):**
   ```powershell
   cd mobile
   eas build --platform ios --profile preview
   ```
   EAS sẽ hỏi đăng nhập Apple ID → tự tạo chứng chỉ (Certificate + Provisioning Profile) trên máy chủ macOS cloud và build ra file `.ipa`.

4. **Build Production & nộp thẳng lên TestFlight / App Store Connect:**
   ```powershell
   cd mobile
   eas build --platform ios --profile production
   eas submit --platform ios --latest
   ```
   Sau ~5–10 phút, bản build sẽ xuất hiện trong **App Store Connect → TestFlight** để mời bạn bè/học viên cài thử, sau đó bấm **Submit for Review** lên App Store.

---

## 4. Checklist vượt kiểm duyệt Apple App Store (App Review)

| Hạng mục Apple kiểm tra | Trạng thái trong `mobile/` | Bạn cần hoàn thiện trước khi Submit |
| --- | --- | --- |
| **Guideline 4.2 (Native UX)** | Đã làm UI Native 5 tab, Haptics, Dark Mode, nhắc học iOS Notification 20:00, AVSpeech + SFSpeech | Không cần sửa thêm |
| **Quyền Micro & Speech (`Info.plist`)** | Đã khai báo tiếng Việt rõ ràng trong `mobile/app.json` | Giữ nguyên |
| **Export Compliance (`ITSAppUsesNonExemptEncryption`)** | Đã đặt `false` trong `mobile/app.json` | Không bị hỏi lại mỗi lần nộp TestFlight |
| **Icon 1024×1024 không trong suốt** | Đã tạo sẵn `mobile/assets/icon.png` (24-bit RGB) | Có thể thay nếu muốn đổi logo |
| **Chính sách quyền riêng tư (Privacy Policy URL)** | Cần 1 đường dẫn web công khai | Tạo trang `/privacy` hoặc trang Notion công khai và điền vào App Store Connect |
| **Tài khoản thử nghiệm (Demo Account)** | Bắt buộc khi app yêu cầu đăng nhập | Tạo 1 tài khoản email học thử và điền trong mục *App Review Information* |
| **Tùy chọn xóa tài khoản (Guideline 5.1.1(v))** | Đã có phần Tài khoản | Trước khi nộp bản chính thức App Store, nên thêm nút **Xóa tài khoản** (gọi Edge Function xóa `auth.users` của chính user) |
