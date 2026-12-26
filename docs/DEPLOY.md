# Deploy & cơ sở dữ liệu – Sonevo

Tài liệu này trả lời: **dữ liệu người học được lưu ở đâu, đăng nhập/đăng ký hoạt động thế nào, và deploy ra sao** để tiến độ không bị mất.

## 0. Hệ thống đang chạy (Phương án B)

| Thành phần | Giá trị |
| --- | --- |
| Website | https://sonevo.online (Vercel project `sonevo`, alias dự phòng `https://sonevo.vercel.app`, liên kết repo GitHub, nhánh production: `main`) |
| Database + Auth | Supabase project `oozgldubrddhcbhjinav` (đã chạy `database/supabase-setup.sql`) |
| Biến môi trường Vercel | `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_PUBLIC_SITE_URL=https://sonevo.online` |
| Supabase Auth | Site URL `https://sonevo.online`; redirect: `https://sonevo.online/**`, `https://www.sonevo.online/**`, `https://sonevo.vercel.app/**`, `http://localhost:5173/**`; mật khẩu tối thiểu 8 ký tự; hỗ trợ Email + Google OAuth |

**Trợ lý AI Sona (Gemini):** route server `POST /api/chat` (`src/routes/api.chat.ts`) gọi Google Gemini.
Thêm biến môi trường trên Vercel (chỉ server, **không** có tiền tố `VITE_`):

| Biến | Giá trị |
| --- | --- |
| `GEMINI_API_KEY` | API key tạo tại <https://aistudio.google.com/apikey> |
| `GEMINI_MODEL` (tùy chọn) | mặc định `gemini-3.5-flash-lite`, tự chuyển sang `gemini-flash-lite-latest` / `gemini-flash-latest` nếu model bị Google ngừng cấp |

Key chỉ nằm trên server; trình duyệt gửi tin nhắn kèm phiên đăng nhập Supabase, server kiểm tra người dùng,
giới hạn ~12 tin/phút/người, độ dài tin nhắn và lịch sử, rồi stream câu trả lời về. Chưa có key thì Sona báo
“Trợ lý AI chưa được bật”, phần còn lại của app vẫn chạy bình thường.

Mỗi lần push lên `main`, Vercel tự build và deploy production; push nhánh khác tạo bản preview.

**Email (SMTP chống vào Spam Gmail):** tránh dùng mailer mặc định của Supabase hoặc SMTP Gmail cá nhân (`smtp.gmail.com`) vì rất dễ bị Gmail lọc vào Thư rác do lệch tên miền gửi và liên kết.
Khuyên dùng **Resend** (miễn phí 3.000 email/tháng) hoặc **Brevo** kết hợp tên miền riêng đã xác thực **SPF + DKIM + DMARC**, sau đó cấu hình tại *Authentication → Emails → SMTP Settings* (<https://supabase.com/dashboard/project/oozgldubrddhcbhjinav/auth/smtp>):

| Trường | Resend (Khuyên dùng) | Brevo |
| --- | --- | --- |
| Host | `smtp.resend.com` | `smtp-relay.brevo.com` |
| Port | `465` | `587` |
| Username | `resend` | email đăng nhập Brevo |
| Password | API Key `re_...` | SMTP Key |
| Sender email | `no-reply@<ten-mien-cua-ban>` | `no-reply@<ten-mien-cua-ban>` |
| Sender name | `Sonevo` | `Sonevo` |

Xem hướng dẫn chi tiết từng bước DNS + bộ **3 mẫu email tiếng Việt có mã OTP 6 số và link cùng tên miền (chống Spam)** tại [`docs/EMAIL-DELIVERABILITY.md`](./EMAIL-DELIVERABILITY.md). Mật khẩu SMTP chỉ nhập trong Supabase Dashboard, **không** lưu vào repo.

## 1. Kiến trúc

```
Trình duyệt (React + TanStack Start)
   │  supabase-js (publishable key, phiên đăng nhập trong localStorage)
   ▼
Supabase  ─ Auth  : email + mật khẩu, xác nhận email, quên mật khẩu
          ─ Postgres: profiles · word_progress · grammar_scores · study_sessions
          ─ RPC   : record_session · save_grammar_score · get_leaderboard
             (SECURITY DEFINER, tính XP/streak/Leitner phía server, RLS bật)
   ▲
Hosting SSR (Nitro): Lovable/Cloudflare Workers  hoặc  Vercel  hoặc  Netlify
```

- **Mọi dữ liệu học tập nằm trong Postgres**, không nằm trong trình duyệt → đổi máy, xóa cache vẫn còn.
- Hosting chỉ chạy giao diện; thay đổi nơi hosting **không** làm mất dữ liệu, miễn là trỏ đúng Supabase.
- Lộ trình giao tiếp mới **không cần bảng mới**: kết quả bài lưu ở `grammar_scores` với khóa `conv:<lessonId>`,
  mẫu câu đi qua hộp Leitner ở `word_progress` với khóa `ph:<lessonId>:<i>`, tùy chọn người học (mục tiêu, lộ trình chính)
  lưu trong `auth.users.raw_user_meta_data.prefs`.

## 2. Đăng nhập / đăng ký (đã thay đổi)

| Trước | Sau |
| --- | --- |
| Tên hiển thị + PIN 4 số (email giả `@hocta3000.app`), không khôi phục được | **Email + mật khẩu** (≥ 8 ký tự, có chữ và số) |
| Không có quên mật khẩu | **Quên mật khẩu** qua email → `/reset-password` |
| — | Xác nhận email (nếu bật trong Supabase), báo lỗi tiếng Việt rõ ràng |
| — | Tài khoản cũ vẫn đăng nhập được ở “Tài khoản cũ (tên + PIN)” và **nâng cấp sang email** trong trang Tài khoản, giữ nguyên tiến độ |

## 3. Chọn phương án deploy

### Phương án A – Tiếp tục với Lovable (đơn giản nhất)

Dự án đã kết nối Lovable Cloud (Supabase do Lovable quản lý) nên **dữ liệu đã được lưu bền vững**. Chỉ cần:

1. Mở dự án trong Lovable → **Publish**. Dùng URL `*.lovable.app` hoặc gắn tên miền riêng.
2. Lovable Cloud → **Users / Auth settings**:
   - Bật đăng nhập **Email**; chọn bật/tắt **Confirm email** (bật = an toàn hơn, app đã xử lý cả hai trường hợp).
   - **Site URL** = tên miền chính thức; thêm vào **Redirect URLs**: `https://<tên-miền>/reset-password` và `https://<tên-miền>/account`.
3. Xong. Không cần biến môi trường – Lovable tự cấp.

> Lưu ý: nếu bạn deploy bản build ở nơi khác (Vercel, GitHub Pages…) mà **không** đặt biến môi trường Supabase,
> app sẽ không kết nối được DB – đây là nguyên nhân thường gặp khiến “không lưu được dữ liệu”.

### Phương án B – Tự chủ hoàn toàn: Vercel + Supabase của bạn (khuyến nghị khi rời Lovable)

**Bước 1 – Tạo database**

1. Tạo project tại <https://supabase.com> (Region: Singapore cho người dùng Việt Nam).
2. **SQL Editor → New query**, dán toàn bộ [`database/supabase-setup.sql`](../database/supabase-setup.sql) → **Run**.
3. **Authentication → Providers → Email**: bật. Tùy chọn bật *Confirm email*.
4. **Authentication → URL Configuration**:
   - Site URL: `https://<tên-miền>`
   - Redirect URLs: `https://<tên-miền>/reset-password`, `https://<tên-miền>/account`, và `http://localhost:5173/**` khi dev.
5. **Project Settings → API**: chép *Project URL* và *Publishable key* (hoặc *anon key*).
   **Không** dùng `service_role`/secret key ở frontend.

**Bước 2 – Deploy lên Vercel**

1. Vercel → **Add New Project** → Import repo GitHub này.
2. Framework preset: *Other* (hoặc để Vercel tự nhận). Build command: `npm run build`. Output: để trống
   (Nitro tự nhận môi trường Vercel và xuất `.vercel/output`).
3. **Environment Variables**:
   - `VITE_SUPABASE_URL` = Project URL
   - `VITE_SUPABASE_PUBLISHABLE_KEY` = Publishable/anon key
4. Deploy. Gắn tên miền ở *Settings → Domains*, rồi cập nhật lại Site URL ở Supabase.

Netlify tương tự (Nitro tự nhận preset). Muốn ép preset: đặt biến `NITRO_PRESET=vercel` / `netlify` / `cloudflare-module`.

**Bước 3 – Chuyển dữ liệu cũ (nếu có người học trên Lovable Cloud)**

- Xuất bảng `profiles`, `word_progress`, `grammar_scores`, `study_sessions` (CSV) từ Lovable Cloud và import vào Supabase mới.
- Tài khoản (`auth.users`) cần được di chuyển bằng công cụ của Supabase (pg_dump schema `auth`) hoặc yêu cầu người học đăng ký lại;
  với số người dùng nhỏ, cách đơn giản là đăng ký lại.

### Chạy local

```bash
cp .env.example .env.local   # điền URL + publishable key
bun install                  # hoặc npm install
npx vite dev --port 5173
```

## 4. Bảo mật & vận hành

- RLS bật cho mọi bảng; người học chỉ đọc được dữ liệu của mình. Ghi dữ liệu **chỉ** qua RPC kiểm tra `auth.uid()` và giới hạn giá trị.
- XP, streak, hộp Leitner được tính trên server (không tin client).
- Mật khẩu do Supabase Auth băm (bcrypt). Bật *Leaked password protection* trong Supabase để chặn mật khẩu đã lộ.
- Sao lưu: Supabase Pro có Point-in-Time Recovery; gói Free nên `pg_dump` định kỳ.
- Thay đổi schema khi còn dùng Lovable: **nhờ Lovable tạo migration** (không sửa tay `drizzle/` hay `supabase/migrations/`).
  Đề xuất schema v2 ở [PRODUCT-DESIGN.md](./PRODUCT-DESIGN.md#7-mô-hình-dữ-liệu).

## 5. Bật trang Quản trị Admin (`/admin`) & đo lường thời gian / AI

1. **Chạy SQL nâng cấp DB** (trên Supabase riêng `oozgldubrddhcbhjinav`):
   - Mở **SQL Editor → New query**, dán toàn bộ [`database/admin-analytics.sql`](../database/admin-analytics.sql) → **Run**.
   - Script tạo bảng `user_roles`, `user_activity_daily`, `ai_usage_logs`, `admin_audit_logs`, bổ sung cột `duration_seconds` / `platform` cho `study_sessions`, tạo RPC `ping_activity` và cập nhật `record_session`.
   - Để xem **khách vãng lai** (`/admin/visitors`), chạy thêm [`database/visitor-analytics.sql`](../database/visitor-analytics.sql) theo cách tương tự. Số liệu chỉ có từ lúc chạy script; trước đó web vẫn hoạt động bình thường, chỉ là không ghi.
   - Muốn biết khách đến từ bài đăng nào, thêm `?utm_source=ten-nguon` vào link khi chia sẻ, ví dụ `https://sonevo.online/?utm_source=nhom-facebook-a`.
2. **Biến môi trường server-only trên Vercel (tùy chọn)**:
   - Admin Dashboard đã hoạt động **ngay lập tức** bằng JWT của tài khoản Admin thông qua các Postgres RPC bảo mật (`admin_check_me`, `admin_get_snapshot`, `admin_get_user_detail`, `admin_update_user`, `log_ai_usage_auth`).
   - Tùy chọn thêm `SUPABASE_URL` và `SUPABASE_SERVICE_ROLE_KEY` (không có tiền tố `VITE_`) nếu muốn ghi thêm log cho khách chưa đăng nhập (`guest_speaking_trial`) và chặn chính xác hạn mức AI theo số lượt/ngày trên server.
3. **Cấp quyền Admin đầu tiên** (chạy trong Supabase SQL Editor, thay bằng email đã đăng ký của bạn):

   ```sql
   insert into public.user_roles (user_id, role, status, note)
   select id, 'admin', 'active', 'Owner account'
   from auth.users
   where email = 'you@example.com'
   on conflict (user_id) do update set
     role = 'admin',
     status = 'active',
     updated_at = now();
   ```

4. Truy cập `https://sonevo.online/admin` (hoặc mục **Quản trị** ở thanh bên trái sau khi đăng nhập bằng tài khoản admin).

> Bảo mật: quyền admin được kiểm tra **hoàn toàn ở server** qua bảng `public.user_roles` (không lưu trong `user_metadata`). Người dùng thường không thấy menu Quản trị và mọi request tới `/api/admin/*` đều trả `403`.
