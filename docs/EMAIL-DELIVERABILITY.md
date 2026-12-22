# Khắc phục triệt để: Email vào Hộp thư chính (Không Spam) & Bấm kích hoạt mượt trên Điện thoại

Tài liệu này hướng dẫn xử lý dứt điểm 2 lỗi thường gặp nhất của email kích hoạt tài khoản Sonevo:
1. **Điện thoại không bấm được nút kích hoạt trong email** (trong khi máy tính vẫn bấm được).
2. **Email tự động rơi vào mục Thư rác (Spam)** nên điện thoại không báo thông báo (Push Notification) khi có thư tới.

---

## 1. Vì sao trên điện thoại không bấm được nút kích hoạt?

Có **3 nguyên nhân thực tế** khiến máy tính bấm được nhưng điện thoại lại "đơ" hoặc không mở được:

1. **App Gmail trên iPhone/Android TỰ ĐỘNG KHÓA MỌI NÚT BẤM VÀ LINK trong thư mục Spam:**
   - Khi thư kích hoạt rơi vào Thư rác (Spam), điện thoại vừa **không hiện thông báo**, vừa **vô hiệu hóa toàn bộ liên kết bên trong** (bấm vào nút không phản hồi). Chỉ cần xử lý để thư vào **Hộp thư chính (Primary Inbox)** là điện thoại vừa báo chuông thông báo ngay, vừa bấm nút được bình thường.
2. **`Site URL` trong Supabase đang để `http://localhost:3000` (hoặc đăng ký từ `localhost` / Expo Go):**
   - Trên máy tính, link `http://localhost:...` vẫn mở được vì máy tính chính là `localhost`, còn trên điện thoại thì hoàn toàn chết.
   - *(Đã sửa trong code Web & iOS: app Sonevo luôn gửi link HTTPS `https://sonevo.vercel.app/auth`, không còn gửi `localhost` hay `exp://` nữa.)*
3. **Nút HTML dạng `<a style="display:inline-block">` dễ lỗi vùng chạm trên iOS Mail / Outlook Mobile:**
   - Các mẫu email bên dưới đã được viết lại theo chuẩn **Bulletproof HTML Table Button** kèm **đường dẫn HTTPS dự phòng** + **mã OTP 6 chữ số lớn**, chạm mượt trên mọi app mail iPhone/Android.

---

## 2. Cấu hình bắt buộc trong Supabase (Làm 1 lần — 2 phút)

### Bước A — Đặt đúng `Site URL` & `Redirect URLs`
Mở **Supabase Dashboard → Authentication → URL Configuration**:
<https://supabase.com/dashboard/project/oozgldubrddhcbhjinav/auth/url-configuration>

- **Site URL:** `https://sonevo.vercel.app` *(tuyệt đối không để `http://localhost:3000`)*
- **Redirect URLs** (thêm đủ các dòng sau):
  - `https://sonevo.vercel.app/**`
  - `https://sonevo.vercel.app/auth`
  - `https://sonevo.vercel.app/reset-password`
  - `https://sonevo.vercel.app/account`

---

## 3. Đưa 100% Email tự động vào Hộp thư chính Gmail (Để điện thoại báo thông báo ngay)

Gmail chỉ gửi **thông báo đẩy (Notification)** trên điện thoại khi thư vào **Hộp thư chính (Primary)** — điều kiện bắt buộc của Google từ 2024 là email phải có đủ **SPF + DKIM + DMARC** từ một dịch vụ gửi thư chuẩn (không dùng mailer mặc định của Supabase, không dùng SMTP `@gmail.com` cá nhân).

### Dùng **Resend (Miễn phí 3.000 email/tháng)** + Tên miền riêng của bạn
*(Bạn có thể dùng tên miền phụ như `mail.tieutieu.vn` / `mail.sonevo.vn` hoặc bất kỳ tên miền nào bạn sở hữu)*

1. **Đăng ký Resend:** vào <https://resend.com> → **Domains → Add Domain** → nhập tên miền gửi thư (khuyên dùng subdomain: `mail.tenmiencuaban.vn`).
2. **Xác thực DNS (SPF + DKIM + DMARC):** mở trang quản lý DNS tên miền của bạn (Cloudflare, MatBao, Tenten, Namecheap…) và dán đủ 3 bản ghi Resend cấp (**MX**, **TXT SPF**, **TXT DKIM**), cộng thêm 1 bản ghi **DMARC**:
   - **Type:** `TXT`
   - **Host / Name:** `_dmarc` *(hoặc `_dmarc.mail` nếu dùng subdomain `mail.`)*
   - **Value:** `v=DMARC1; p=none; rua=mailto:postmaster@tenmiencuaban.vn`
3. Bấm **Verify DNS Records** trong Resend cho đến khi hiện **Verified** (~5–15 phút).
4. Vào **Resend → API Keys → Create API Key** (quyền *Sending access*), sao chép khóa `re_...`.
5. Mở **Supabase Dashboard → Authentication → Emails → SMTP Settings**:
   <https://supabase.com/dashboard/project/oozgldubrddhcbhjinav/auth/smtp>
   Bật **Enable Custom SMTP** và điền:

| Trường | Giá trị |
| --- | --- |
| **Sender email** | `no-reply@mail.tenmiencuaban.vn` *(trùng đúng domain đã Verified ở Resend)* |
| **Sender name** | `Sonevo` |
| **Host** | `smtp.resend.com` |
| **Port number** | `465` |
| **Username** | `resend` |
| **Password** | API Key `re_...` từ Resend |
| **Minimum interval per user** | `60` giây |

> ⚠️ **Không điền `@gmail.com` vào ô Sender email** khi dùng Resend — Gmail sẽ đánh lỗi DMARC và đẩy ngay vào Thư rác.

---

## 4. Dán 3 mẫu Email chuẩn Mobile (Chạm được trên mọi điện thoại + Chống Spam)

Mở **Supabase Dashboard → Authentication → Email Templates**:
<https://supabase.com/dashboard/project/oozgldubrddhcbhjinav/auth/templates>

### Mẫu 1 — Confirm signup (Xác nhận đăng ký)
- **Subject:** `Mã kích hoạt Sonevo: {{ .Token }}`
- **Body (HTML):**

```html
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6fb;padding:24px 12px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;">
  <tr>
    <td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:16px;border:1px solid #e5e9f2;padding:28px 22px;color:#0b1226;line-height:1.6;">
        <tr>
          <td>
            <p style="margin:0 0 8px;font-size:20px;font-weight:800;color:#09122d;">Chào mừng bạn đến với Sonevo</p>
            <p style="margin:0 0 18px;font-size:14px;color:#475569;">
              Bạn vừa tạo tài khoản học tiếng Anh bằng email <strong>{{ .Email }}</strong>.
              Bấm nút bên dưới để kích hoạt ngay, hoặc nhập mã 6 số vào màn hình ứng dụng:
            </p>
            <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 20px;">
              <tr>
                <td align="center" bgcolor="#1d63f4" style="border-radius:12px;">
                  <a href="{{ .SiteURL }}/auth?token_hash={{ .TokenHash }}&amp;type=signup" target="_blank" rel="noopener" style="display:inline-block;padding:14px 26px;font-size:15px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:12px;">
                    Kích hoạt tài khoản Sonevo
                  </a>
                </td>
              </tr>
            </table>
            <div style="background:#f4f6fb;border:1px solid #dbe4f5;border-radius:12px;padding:16px;text-align:center;margin:0 0 18px;">
              <div style="font-size:12px;color:#64748b;margin-bottom:6px;">Hoặc nhập mã xác nhận 6 số</div>
              <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:30px;font-weight:800;letter-spacing:8px;color:#1d63f4;">{{ .Token }}</div>
            </div>
            <p style="margin:0 0 14px;font-size:12px;color:#64748b;word-break:break-all;">
              Nếu nút trên không mở được, hãy chạm vào liên kết trực tiếp:<br />
              <a href="{{ .SiteURL }}/auth?token_hash={{ .TokenHash }}&amp;type=signup" target="_blank" rel="noopener" style="color:#1d63f4;">{{ .SiteURL }}/auth?token_hash={{ .TokenHash }}&amp;type=signup</a>
            </p>
            <p style="margin:18px 0 0;padding-top:14px;border-top:1px solid #e5e9f2;font-size:12px;color:#94a3b8;">
              Nếu bạn không đăng ký Sonevo, bạn có thể bỏ qua email này.<br />
              Sonevo · {{ .SiteURL }}
            </p>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
```

### Mẫu 2 — Reset password (Đặt lại mật khẩu)
- **Subject:** `Mã đặt lại mật khẩu Sonevo: {{ .Token }}`
- **Body (HTML):**

```html
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6fb;padding:24px 12px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;">
  <tr>
    <td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:16px;border:1px solid #e5e9f2;padding:28px 22px;color:#0b1226;line-height:1.6;">
        <tr>
          <td>
            <p style="margin:0 0 8px;font-size:20px;font-weight:800;color:#09122d;">Đặt lại mật khẩu Sonevo</p>
            <p style="margin:0 0 18px;font-size:14px;color:#475569;">
              Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho <strong>{{ .Email }}</strong>.
              Bấm nút bên dưới hoặc nhập mã 6 số vào trang khôi phục:
            </p>
            <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 20px;">
              <tr>
                <td align="center" bgcolor="#1d63f4" style="border-radius:12px;">
                  <a href="{{ .SiteURL }}/auth?token_hash={{ .TokenHash }}&amp;type=recovery" target="_blank" rel="noopener" style="display:inline-block;padding:14px 26px;font-size:15px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:12px;">
                    Đặt lại mật khẩu
                  </a>
                </td>
              </tr>
            </table>
            <div style="background:#f4f6fb;border:1px solid #dbe4f5;border-radius:12px;padding:16px;text-align:center;margin:0 0 18px;">
              <div style="font-size:12px;color:#64748b;margin-bottom:6px;">Mã khôi phục 6 số</div>
              <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:30px;font-weight:800;letter-spacing:8px;color:#1d63f4;">{{ .Token }}</div>
            </div>
            <p style="margin:0 0 14px;font-size:12px;color:#64748b;word-break:break-all;">
              Liên kết dự phòng:<br />
              <a href="{{ .SiteURL }}/auth?token_hash={{ .TokenHash }}&amp;type=recovery" target="_blank" rel="noopener" style="color:#1d63f4;">{{ .SiteURL }}/auth?token_hash={{ .TokenHash }}&amp;type=recovery</a>
            </p>
            <p style="margin:18px 0 0;padding-top:14px;border-top:1px solid #e5e9f2;font-size:12px;color:#94a3b8;">
              Nếu bạn không yêu cầu đổi mật khẩu, hãy bỏ qua thư này — mật khẩu cũ vẫn an toàn.<br />
              Sonevo · {{ .SiteURL }}
            </p>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
```

### Mẫu 3 — Change Email Address (Đổi email)
- **Subject:** `Xác nhận địa chỉ email mới trên Sonevo`
- **Body (HTML):**

```html
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6fb;padding:24px 12px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;">
  <tr>
    <td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:16px;border:1px solid #e5e9f2;padding:28px 22px;color:#0b1226;line-height:1.6;">
        <tr>
          <td>
            <p style="margin:0 0 8px;font-size:20px;font-weight:800;color:#09122d;">Xác nhận email mới</p>
            <p style="margin:0 0 18px;font-size:14px;color:#475569;">
              Bấm nút bên dưới để xác nhận chuyển tài khoản Sonevo sang <strong>{{ .NewEmail }}</strong>:
            </p>
            <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 20px;">
              <tr>
                <td align="center" bgcolor="#1d63f4" style="border-radius:12px;">
                  <a href="{{ .SiteURL }}/auth?token_hash={{ .TokenHash }}&amp;type=email_change" target="_blank" rel="noopener" style="display:inline-block;padding:14px 26px;font-size:15px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:12px;">
                    Xác nhận email mới
                  </a>
                </td>
              </tr>
            </table>
            <p style="margin:0 0 14px;font-size:12px;color:#64748b;word-break:break-all;">
              Liên kết dự phòng:<br />
              <a href="{{ .SiteURL }}/auth?token_hash={{ .TokenHash }}&amp;type=email_change" target="_blank" rel="noopener" style="color:#1d63f4;">{{ .SiteURL }}/auth?token_hash={{ .TokenHash }}&amp;type=email_change</a>
            </p>
            <p style="margin:18px 0 0;padding-top:14px;border-top:1px solid #e5e9f2;font-size:12px;color:#94a3b8;">
              Sonevo · {{ .SiteURL }}
            </p>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
```

---

## 5. Kiểm tra nhanh sau khi cấu hình

1. Dùng <https://www.mail-tester.com> đăng ký thử 1 email test → mục tiêu đạt **≥ 9/10** (cả **SPF**, **DKIM**, **DMARC** đều màu xanh *Pass*).
2. Đăng ký thử bằng 1 địa chỉ `@gmail.com` đang đăng nhập trên iPhone → kiểm tra:
   - Điện thoại hiện **thông báo Gmail** ngay (thư vào **Hộp thư chính**, không vào Spam).
   - Chạm nút **Kích hoạt tài khoản Sonevo** trên điện thoại → mở thẳng `https://sonevo.vercel.app/auth?...` và hiện màn hình **"Kích hoạt thành công!"**.
