# Khắc phục email Sonevo bị vào Thư rác (Spam) trên Gmail

Tài liệu này giải thích **vì sao email xác nhận / đặt lại mật khẩu bị Gmail đẩy vào mục Thư rác** và hướng dẫn cấu hình chuẩn để email vào **Hộp thư chính (Primary Inbox)**.

---

## 1. Nguyên nhân gốc khiến email vào Spam

Gmail lọc thư rác dựa trên **uy tín máy chủ gửi (SMTP)**, **xác thực tên miền (SPF / DKIM / DMARC)** và **độ khớp tên miền giữa người gửi và liên kết trong email**:

1. **Dùng SMTP Gmail cá nhân (`smtp.gmail.com`) cho ứng dụng web:**
   - Khi bạn gửi email tự động từ tài khoản `@gmail.com` với tên hiển thị `Sonevo` nhưng chứa đường dẫn trỏ ra tên miền khác (`*.supabase.co` và `sonevo.vercel.app`), hệ thống chống giả mạo (anti-phishing) của Gmail đánh dấu là thư rác rất mạnh.
2. **Dùng mailer mặc định của Supabase (`noreply@mail.app.supabase.io`):**
   - Dùng chung IP với hàng nghìn dự án miễn phí khác, uy tín IP thấp và bị giới hạn 2 email/giờ → hầu hết rơi vào Spam.
3. **Mẫu email mặc định của Supabase quá sơ sài + gắn link `*.supabase.co`:**
   - Mẫu mặc định chỉ có 2 dòng tiếng Anh kèm đường dẫn `https://<project>.supabase.co/auth/v1/verify?...` khác hoàn toàn với tên miền website của bạn.

---

## 2. Giải pháp triệt để 100% vào Hộp thư chính (Khuyến nghị)

Sử dụng **Resend (miễn phí 3.000 email/tháng)** hoặc **Brevo (miễn phí 300 email/ngày)** kết hợp **tên miền riêng** (ví dụ `sonevo.vn`, `sonevo.edu.vn`, hoặc bất kỳ domain nào bạn sở hữu).

### Bước 1 — Xác thực tên miền (SPF + DKIM + DMARC)
1. Tạo tài khoản tại <https://resend.com> → **Domains → Add Domain** (nhập tên miền phụ khuyên dùng: `mail.tenmiencuaban.com` hoặc tên miền chính `tenmiencuaban.com`).
2. Thêm toàn bộ bản ghi **SPF (TXT/MX)** và **DKIM (TXT)** mà Resend cung cấp vào trang DNS của bạn (Cloudflare, Namecheap, MatBao, Tenten…).
3. Thêm thêm **1 bản ghi DMARC** bắt buộc cho Gmail:
   - **Type:** `TXT`
   - **Name / Host:** `_dmarc`
   - **Value:** `v=DMARC1; p=none; rua=mailto:postmaster@tenmiencuaban.com`
4. Quay lại Resend bấm **Verify DNS Records** đến khi trạng thái chuyển **Verified** (thường mất 5–15 phút).

### Bước 2 — Tạo API Key & cấu hình Custom SMTP trong Supabase
1. Trong Resend → **API Keys → Create API Key** (quyền *Sending access*).
2. Mở Supabase Dashboard → **Authentication → Emails → SMTP Settings**:
   <https://supabase.com/dashboard/project/oozgldubrddhcbhjinav/auth/smtp>
3. Bật **Enable Custom SMTP** và điền:

| Trường | Giá trị |
| --- | --- |
| **Sender email** | `no-reply@tenmiencuaban.com` *(hoặc `no-reply@mail.tenmiencuaban.com` trùng domain đã xác thực)* |
| **Sender name** | `Sonevo` |
| **Host** | `smtp.resend.com` |
| **Port number** | `465` |
| **Username** | `resend` |
| **Password** | API key `re_...` vừa tạo ở Resend |
| **Minimum interval per user** | `60` giây |

> ⚠️ **Lưu ý:** Tuyệt đối không dùng địa chỉ `@gmail.com` ở ô *Sender email* khi gửi qua Resend/Brevo — nếu không sẽ hỏng DMARC alignment và tiếp tục rơi Spam.

---

## 3. Dán mẫu email chống Spam vào Supabase (Áp dụng ngay)

App Sonevo đã được nâng cấp hỗ trợ:
- **Nhập trực tiếp mã OTP 6 chữ số (`{{ .Token }}`)** ngay trên màn hình đăng ký và quên mật khẩu.
- **Liên kết xác nhận dùng chính tên miền website (`{{ .SiteURL }}/auth?token_hash={{ .TokenHash }}&type=...`)** thay cho liên kết `*.supabase.co/auth/v1/verify` — giảm mạnh tỷ lệ bị Gmail đánh cờ lừa đảo và tránh trình quét link làm hỏng mã dùng 1 lần.

Vào **Supabase Dashboard → Authentication → Email Templates** (<https://supabase.com/dashboard/project/oozgldubrddhcbhjinav/auth/templates>) và cập nhật 3 mẫu sau:

### Mẫu A — Confirm signup (Xác nhận đăng ký)
- **Subject:** `Mã xác nhận tài khoản Sonevo: {{ .Token }}`
- **Body (HTML):**

```html
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px 16px; color: #111116; line-height: 1.6;">
  <p style="font-size: 18px; font-weight: 700; margin: 0 0 12px;">Chào mừng bạn đến với Sonevo</p>
  <p style="margin: 0 0 16px; font-size: 14px; color: #3f3f46;">
    Bạn vừa tạo tài khoản học tiếng Anh tại Sonevo bằng địa chỉ <strong>{{ .Email }}</strong>.
    Hãy nhập mã xác nhận 6 số bên dưới vào trang đăng ký:
  </p>
  <div style="background: #f4f4f6; border: 1px solid #e4e4e7; border-radius: 12px; padding: 16px; text-align: center; margin: 16px 0;">
    <span style="font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 28px; font-weight: 700; letter-spacing: 8px; color: #4338ca;">{{ .Token }}</span>
  </div>
  <p style="margin: 16px 0; font-size: 14px; color: #3f3f46;">
    Hoặc bấm vào liên kết xác nhận trực tiếp:
  </p>
  <p style="margin: 0 0 20px;">
    <a href="{{ .SiteURL }}/auth?token_hash={{ .TokenHash }}&type=signup" style="display: inline-block; background: #4338ca; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 14px; padding: 11px 20px; border-radius: 10px;">
      Xác nhận tài khoản
    </a>
  </p>
  <p style="font-size: 12px; color: #71717a; border-top: 1px solid #e4e4e7; padding-top: 12px; margin-top: 20px;">
    Nếu bạn không đăng ký tài khoản tại Sonevo, bạn có thể bỏ qua email này.<br />
    Sonevo · {{ .SiteURL }}
  </p>
</div>
```

### Mẫu B — Reset password (Đặt lại mật khẩu)
- **Subject:** `Mã đặt lại mật khẩu Sonevo: {{ .Token }}`
- **Body (HTML):**

```html
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px 16px; color: #111116; line-height: 1.6;">
  <p style="font-size: 18px; font-weight: 700; margin: 0 0 12px;">Yêu cầu đặt lại mật khẩu Sonevo</p>
  <p style="margin: 0 0 16px; font-size: 14px; color: #3f3f46;">
    Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản <strong>{{ .Email }}</strong>.
    Hãy nhập mã khôi phục 6 số sau tại trang Sonevo:
  </p>
  <div style="background: #f4f4f6; border: 1px solid #e4e4e7; border-radius: 12px; padding: 16px; text-align: center; margin: 16px 0;">
    <span style="font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 28px; font-weight: 700; letter-spacing: 8px; color: #4338ca;">{{ .Token }}</span>
  </div>
  <p style="margin: 16px 0; font-size: 14px; color: #3f3f46;">
    Hoặc bấm vào nút bên dưới để mở trang đặt mật khẩu mới:
  </p>
  <p style="margin: 0 0 20px;">
    <a href="{{ .SiteURL }}/auth?token_hash={{ .TokenHash }}&type=recovery" style="display: inline-block; background: #4338ca; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 14px; padding: 11px 20px; border-radius: 10px;">
      Đặt lại mật khẩu
    </a>
  </p>
  <p style="font-size: 12px; color: #71717a; border-top: 1px solid #e4e4e7; padding-top: 12px; margin-top: 20px;">
    Nếu bạn không yêu cầu đổi mật khẩu, hãy bỏ qua email này — mật khẩu cũ vẫn an toàn.<br />
    Sonevo · {{ .SiteURL }}
  </p>
</div>
```

### Mẫu C — Change Email Address (Đổi / nâng cấp email)
- **Subject:** `Xác nhận địa chỉ email mới trên Sonevo`
- **Body (HTML):**

```html
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px 16px; color: #111116; line-height: 1.6;">
  <p style="font-size: 18px; font-weight: 700; margin: 0 0 12px;">Xác nhận cập nhật email Sonevo</p>
  <p style="margin: 0 0 16px; font-size: 14px; color: #3f3f46;">
    Bấm vào nút bên dưới để xác nhận chuyển địa chỉ email tài khoản sang <strong>{{ .NewEmail }}</strong>:
  </p>
  <p style="margin: 0 0 20px;">
    <a href="{{ .SiteURL }}/auth?token_hash={{ .TokenHash }}&type=email_change" style="display: inline-block; background: #4338ca; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 14px; padding: 11px 20px; border-radius: 10px;">
      Xác nhận email mới
    </a>
  </p>
  <p style="font-size: 12px; color: #71717a; border-top: 1px solid #e4e4e7; padding-top: 12px; margin-top: 20px;">
    Sonevo · {{ .SiteURL }}
  </p>
</div>
```

---

## 4. Kiểm tra lại chất lượng thư trước khi mở rộng người dùng

1. Vào <https://www.mail-tester.com>, lấy 1 địa chỉ test tạm và thử đăng ký/quên mật khẩu tới địa chỉ đó → mục tiêu đạt **≥ 9/10 điểm** (kiểm tra rõ SPF Pass, DKIM Pass, DMARC Pass).
2. Khi gắn tên miền riêng cho website (ví dụ `https://sonevo.vn` trên Vercel), nhớ cập nhật **Site URL** trong Supabase → *Authentication → URL Configuration* trùng với domain gửi email (`no-reply@sonevo.vn`) để Gmail đạt điểm uy tín tối đa.
3. **Tùy chọn tạm thời khi chưa có tên miền riêng:** nếu bạn muốn người học đăng ký xong vào học ngay không bị kẹt ở bước chờ mail xác nhận, vào Supabase → *Authentication → Providers → Email* và tạm tắt **Confirm email** cho đến khi cấu hình xong Resend + tên miền riêng.
