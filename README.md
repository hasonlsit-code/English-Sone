# Sonevo – Learn · Practice · Grow

Nền tảng học tiếng Anh giao tiếp theo lộ trình cho người Việt: **giao tiếp cơ bản trước, chuyên ngành sau**
(ngân hàng, công nghệ, du lịch, công sở), kèm 3000 từ vựng A1–B2, 12 chủ điểm ngữ pháp và ôn tập ngắt quãng.

- 📘 Thiết kế sản phẩm & lộ trình: [docs/PRODUCT-DESIGN.md](docs/PRODUCT-DESIGN.md)
- 🚀 Deploy, đăng nhập & cơ sở dữ liệu: [docs/DEPLOY.md](docs/DEPLOY.md)

## Công nghệ

TanStack Start (React 19, SSR qua Nitro) · Tailwind CSS v4 · Supabase (Auth + Postgres) · Vitest.
Dự án kết nối [Lovable](https://lovable.dev); có thể deploy độc lập lên Vercel/Netlify với Supabase riêng.

## Chạy local

```sh
cp .env.example .env.local   # điền Supabase URL + publishable key
npm install
npx vite dev --port 5173
```

## Cấu trúc chính

| Đường dẫn | Nội dung |
| --- | --- |
| `src/data/curriculum/` | Nội dung lộ trình (track → unit → lesson) |
| `src/lib/curriculum.ts` | Sinh bài tập, chấm điểm, tiến độ lộ trình |
| `src/components/talk/` | Trình phát bài học giao tiếp (mẫu câu, hội thoại, luyện tập, nói) |
| `src/routes/` | Trang: `/`, `/learn`, `/learn/$trackId`, `/talk/$lessonId`, `/review`, `/account`, `/auth`… |
| `database/supabase-setup.sql` | SQL khởi tạo khi dùng Supabase riêng |
| `public/brand/` | Logo Sonevo |

## Kiểm thử

```sh
npm test
```
