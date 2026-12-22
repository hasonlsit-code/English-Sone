# Sonevo – Thiết kế sản phẩm & lộ trình học

> **Learn · Practice · Grow.** Nền tảng học tiếng Anh giao tiếp cho người Việt: giao tiếp cơ bản trước, chuyên ngành sau.

## 1. Bài toán & tầm nhìn

| Vấn đề của người học Việt | Hệ quả | Sonevo giải quyết |
| --- | --- | --- |
| Học ngữ pháp/từ vựng rời rạc, “biết mà không nói được” | Mất động lực | Mỗi bài là **một tình huống thật** kèm mục tiêu “làm được gì” (can-do) |
| Không biết bắt đầu từ đâu, học lan man | Bỏ dở | **Lộ trình tuyến tính** rõ ràng, luôn có “bài tiếp theo” |
| Tiếng Anh chung chung không dùng được ở công việc | Không thấy giá trị | **Lộ trình chuyên ngành**: ngân hàng, IT, du lịch, công sở… |
| Học xong quên | Lãng phí | **Ôn tập ngắt quãng** (Leitner) cho từng mẫu câu |
| Ngại nói | Không tiến bộ kỹ năng nói | **Nhập vai** + **luyện nói với micro** (nhận diện giọng nói) |

**Tầm nhìn:** sau 8–12 tuần, người mới bắt đầu tự tin xử lý các tình huống giao tiếp hằng ngày (A2) và có bộ mẫu câu cho công việc của mình.

## 2. Chân dung người dùng (personas)

1. **Lan, 22 tuổi – sinh viên năm cuối, mất gốc.** Cần nền tảng để phỏng vấn công ty nước ngoài. → Giao tiếp cơ bản → Công sở.
2. **Hùng, 28 tuổi – giao dịch viên ngân hàng.** Gặp khách nước ngoài vài lần/tuần, biết từ vựng nhưng không phản xạ. → Ngân hàng (song song ôn cơ bản).
3. **Mai, 26 tuổi – tester outsource.** Họp daily với khách Úc/Nhật. → Công nghệ & IT.
4. **Chị Thảo, 40 tuổi – chuẩn bị du lịch châu Âu.** Chỉ cần đủ dùng. → Giao tiếp cơ bản (unit 4–6) → Du lịch.

## 3. Khung học thuật

- **CEFR** (A1 → B1) làm thước đo; mỗi bài có cấp độ và câu mục tiêu *can-do*.
- **Phương pháp giao tiếp (Communicative Language Teaching)** + **lexical approach**: học theo *cụm/mẫu câu* hoàn chỉnh thay vì từ đơn lẻ.
- **Input → Practice → Output → Review** (tương đương PPP mở rộng):
  1. *Mẫu câu* (input có chú thích ngữ dụng: khi nào dùng, lịch sự hay thân mật, lỗi người Việt hay mắc).
  2. *Hội thoại* (input ngữ cảnh, nghe song ngữ, nghe từng câu).
  3. *Luyện tập* tăng dần độ khó: nhận diện (nghe chọn nghĩa) → nhớ lại (Việt → Anh) → điền từ → sắp xếp câu → **nhập vai chọn câu đáp** → **nói**.
  4. *Ôn tập* theo lịch Leitner: 1 → 3 → 7 → 14 ngày.
- **Thời lượng**: 8–12 phút/bài (microlearning), mục tiêu ngày tùy chọn 5–30 phút.

## 4. Cấu trúc nội dung

```
Track (lộ trình) ──► Unit (chủ đề, 3 bài) ──► Lesson (~10 phút)
                                               ├─ goal (can-do), level, minutes
                                               ├─ phrases[6]  {en, vi, note?}
                                               ├─ dialogue    {context, speakers, you, lines[6–8]}
                                               └─ tip         (văn hóa / ngữ pháp)
```

Bài tập **được sinh tự động** từ mẫu câu + hội thoại (`src/lib/curriculum.ts`), nên đội nội dung chỉ cần viết ngôn ngữ tự nhiên;
thêm bài mới = thêm một object trong `src/data/curriculum/`.

### 4.1 Lộ trình Giao tiếp cơ bản (A1 → A2) – 18 bài, ưu tiên phát triển

| # | Unit | Bài 1 | Bài 2 | Bài 3 |
| --- | --- | --- | --- | --- |
| 1 | Chào hỏi & làm quen | Chào hỏi hằng ngày | Giới thiệu bản thân | Tạm biệt & giữ liên lạc |
| 2 | Cuộc sống hằng ngày | Gia đình & sở thích | Thói quen hằng ngày | Thời tiết & small talk |
| 3 | Thời gian, hẹn gặp & gọi điện | Hỏi giờ & ngày tháng | Hẹn gặp & sắp lịch | Gọi điện thoại cơ bản |
| 4 | Ăn uống | Quán cà phê | Đặt bàn & gọi món | Thanh toán & nhận xét |
| 5 | Mua sắm | Hỏi giá & mặc cả | Thử đồ & chọn size | Đổi trả hàng |
| 6 | Đi lại & xử lý tình huống | Hỏi đường | Taxi & phương tiện công cộng | Khi gặp sự cố |

Thứ tự theo **nhu cầu giao tiếp** (gặp người → đời sống → thời gian → ăn → mua → đi lại), ngữ pháp đi kèm tăng dần
(to be → hiện tại đơn → giới từ thời gian → would/could lịch sự → quá khứ đơn).

### 4.2 Lộ trình chuyên ngành (A2 → B1) – đang mở rộng

| Lộ trình | Unit 1 (đã có) | Unit dự kiến |
| --- | --- | --- |
| **Ngân hàng & Tài chính** | Mở tài khoản · Chuyển tiền & đổi ngoại tệ · Tư vấn thẻ & khoản vay | Xử lý khiếu nại · Ngân hàng số & bảo mật · Đầu tư cơ bản |
| **Công nghệ & IT** | Daily stand-up · Báo lỗi · Demo sản phẩm | Estimation & sprint planning · Code review · Phỏng vấn kỹ thuật |
| **Du lịch & Khách sạn** | Sân bay · Nhận phòng · Tham quan | Nhà hàng khi du lịch · Sự cố hành lý · Lễ tân khách sạn (phía nhân viên) |
| **Công sở & Kinh doanh** | Phỏng vấn · Cuộc họp · Điện thoại & email | Thuyết trình · Đàm phán · Small talk với đối tác |
| Y tế · Bán hàng & CSKH · F&B | *Sắp ra mắt* | |

### 4.3 Quy tắc gợi ý lộ trình (onboarding)

1. Hỏi **mục tiêu** (hằng ngày / công việc + ngành / du lịch / thi cử), **trình độ tự đánh giá**, **mục tiêu ngày**.
2. Trình độ *Mới bắt đầu* hoặc *Biết chút ít* → luôn **Giao tiếp cơ bản** (nền tảng trước).
3. *Khá* + công việc → lộ trình ngành tương ứng; *Khá* + du lịch → Du lịch.
4. Người học đổi lộ trình chính bất cứ lúc nào; tiến độ từng bài giữ riêng.

## 5. Yêu cầu chức năng (đã hiện thực trong bản này)

| Mã | Chức năng | Mô tả / tiêu chí chấp nhận |
| --- | --- | --- |
| AUTH-01 | Đăng ký email | Tên hiển thị, email, mật khẩu ≥ 8 ký tự có chữ + số; báo trùng email; hỗ trợ xác nhận email |
| AUTH-02 | Đăng nhập | Email + mật khẩu; chuyển về trang trước đó (`redirect`) |
| AUTH-03 | Quên mật khẩu | Gửi link → `/reset-password` đặt mật khẩu mới |
| AUTH-04 | Tài khoản cũ | Đăng nhập tên + PIN; nâng cấp sang email, giữ tiến độ |
| ONB-01 | Khảo sát đầu vào | 3 bước, lưu vào user metadata, gợi ý lộ trình |
| LRN-01 | Danh mục lộ trình | Lộ trình nền tảng nổi bật, chuyên ngành, sắp ra mắt; % hoàn thành |
| LRN-02 | Bản đồ lộ trình | Unit → bài, trạng thái: hoàn thành (sao), tiếp theo, chưa học |
| LRN-03 | Bài học 4 giai đoạn | Mục tiêu → Mẫu câu (nghe, ghi chú) → Hội thoại (phát tự động, ẩn/hiện dịch) → Luyện tập |
| LRN-04 | 6 dạng bài tập | Nghe chọn nghĩa · Việt→Anh · Điền từ · Sắp xếp câu · Nhập vai · Nói (Web Speech API, khớp ≥ 70%) |
| LRN-05 | Chấm điểm | Hoàn thành khi ≥ 60%; 1/2/3 sao ở 60/75/90%; lưu điểm cao nhất |
| REV-01 | Ôn tập mẫu câu | Danh sách mẫu câu đến hạn, bài ôn trộn nghe/dịch |
| GAM-01 | Động lực | XP, cấp độ, chuỗi ngày (giờ Việt Nam), mục tiêu XP/ngày, bảng xếp hạng |
| LIB-01 | Thư viện | 3000 từ vựng A1–B2, luyện tập tự do, 12 chủ điểm ngữ pháp, từ điển (giữ từ bản cũ) |

## 6. Yêu cầu phi chức năng

- **Responsive**: mobile-first, thanh điều hướng dưới trên điện thoại; trình phát bài học toàn màn hình, không menu gây xao nhãng.
- **Hiệu năng**: nội dung lộ trình đóng gói tĩnh, không gọi mạng khi học; chỉ ghi DB khi kết thúc bài (1–2 RPC).
- **Bảo mật**: RLS, RPC SECURITY DEFINER giới hạn giá trị; không lưu khóa bí mật ở frontend.
- **Khả năng tiếp cận**: nút có `aria-label`, trạng thái đáp án bằng màu + biểu tượng + chữ, hỗ trợ bàn phím.
- **Ngôn ngữ**: giao diện tiếng Việt; nội dung tiếng Anh dùng giọng đọc en-US của thiết bị, hai giọng khác nhau cho hai vai.

## 7. Mô hình dữ liệu

### 7.1 Hiện tại (không đổi schema)

| Bảng | Dùng cho |
| --- | --- |
| `profiles` | Tên hiển thị, XP, cấp, streak, tổng câu đúng/đã làm |
| `word_progress` | Hộp Leitner cho **từ vựng** (`word_id` = id từ) và **mẫu câu** (`ph:<lessonId>:<i>`) |
| `grammar_scores` | Điểm cao nhất cho **bài ngữ pháp** và **bài giao tiếp** (`conv:<lessonId>`) |
| `study_sessions` | Lịch sử mỗi buổi học (`mode` = conversation / review / lesson / …) |
| `auth.users.raw_user_meta_data.prefs` | `onboarded`, `goal`, `level`, `track`, `dailyXp` |

### 7.2 Đề xuất v2 (nhờ Lovable tạo migration khi cần)

Khi số lộ trình lớn hoặc cần quản trị nội dung qua CMS:

- `tracks`, `units`, `lessons`, `phrases`, `dialogue_lines` – chuyển nội dung từ code sang DB, có trạng thái *draft/published*.
- `lesson_progress(user_id, lesson_id, best_pct, stars, attempts, completed_at)` – thay cho việc dùng chung `grammar_scores`.
- `learner_settings(user_id, goal, level, active_track, daily_xp, reminder_time)` – thay cho user metadata, cho phép báo cáo.
- `speaking_attempts(user_id, phrase_id, transcript, score, created_at)` – phân tích phát âm, phát hiện câu khó.
- `achievements`, `user_achievements` – huy hiệu (hoàn thành unit, streak 7/30 ngày…).

## 8. Lộ trình phát triển (roadmap)

| Giai đoạn | Thời gian | Nội dung |
| --- | --- | --- |
| **P1 – Nền tảng (bản này)** | Hiện tại | Auth email, onboarding, 5 lộ trình / 30 bài, 6 dạng bài tập, ôn tập, thiết kế Sonevo |
| P2 – Hoàn thiện cơ bản | +4 tuần | Thêm Unit 7–10 cơ bản (sức khỏe, nhà ở, công việc, kể chuyện quá khứ) đạt A2 trọn vẹn; bài kiểm tra cuối unit; placement test 10 câu |
| P3 – Chuyên ngành | +8 tuần | Mỗi ngành 3 unit (9 bài); mở Y tế, Bán hàng & CSKH, F&B |
| P4 – Nói & AI | +12 tuần | Hội thoại tự do với AI theo kịch bản bài (qua Lovable AI Gateway), chấm phát âm chi tiết, nhắc học qua email/push |
| P5 – B2B | sau đó | Lớp học cho doanh nghiệp/trung tâm: giáo viên giao bài, theo dõi tiến độ nhóm |

## 9. Chỉ số thành công (KPI)

- Tỷ lệ hoàn thành onboarding ≥ 80%; hoàn thành bài đầu tiên trong ngày đăng ký ≥ 60%.
- Retention D7 ≥ 30%, D30 ≥ 15%; số ngày học trung bình/tuần ≥ 3.
- Tỷ lệ hoàn thành unit 1 lộ trình cơ bản ≥ 50% người đăng ký.
- Độ chính xác trung bình bài tập 70–85% (quá cao = quá dễ, quá thấp = quá khó).

## 10. Thêm nội dung mới (hướng dẫn cho đội nội dung)

1. Mở `src/data/curriculum/core.ts`, `pronunciation.ts`, `ielts.ts` hoặc `domains.ts`, sao chép một bài mẫu chuẩn Sonevo 2.0.
2. Đặt `id` duy nhất, **không đổi id sau khi phát hành** (tiến độ gắn với id).
3. Viết 6 mẫu câu tự nhiên theo chuẩn Sonevo 2.0: kèm `ipa`, `pronunciationTip`, `register`, `chunks` (ghép lại khớp nguyên văn `en`), `cloze` có chủ đích (collocation/giới từ/ngữ pháp), `vietlish` trap và `pattern` thay thế; hội thoại 6–8 câu kèm `gist` (nghe không chữ), `contextualReplies` (nhiễu cùng ngữ cảnh) và `aiMission` cho trợ lý Sona.
4. Chạy `npm test` – bộ Content QA tự động kiểm tra id trùng, độ dài khóa DB, tính toàn vẹn `chunks`/`cloze`/`contextualReplies`/`grammarId` và sinh bài tập trên toàn bộ giáo trình.

## 11. Nâng cấp Sonevo 2.0 (Chuẩn sư phạm IELTS 8.0 cho người Việt)

- **Phủ chuẩn Sonevo 2.0 trên 100% giáo trình (60 bài / 7 lộ trình hoạt động):**
  - Track 0 `pronunciation` (*Gỡ gốc Phát âm & Phản xạ Tai*, 2 Unit / 6 bài A0→A1).
  - Track `core` mở rộng lên **8 Unit / 24 bài** (thêm Sức khỏe & Nhà ở + Kể chuyện & Nêu ý kiến A2+).
  - Track `ielts` (*Cầu nối B1+ & IELTS Speaking*, 2 Unit / 6 bài B1→B2).
  - Toàn bộ 4 lộ trình chuyên ngành (`banking`, `tech`, `travel`, `office`) nâng cấp chuẩn Sonevo 2.0 và mở rộng **2 Unit / 6 bài mỗi ngành** (thêm mảng xử lý sự cố, ngân hàng số, sprint planning, code review, phỏng vấn kỹ thuật, trễ chuyến/thất lạc hành lý, thuyết trình, đàm phán, góp ý 1-on-1).
- **Trình phát bài học 6 chặng:** Mục tiêu → Nghe hiểu không chữ (Blind Listening + 0.8x/1.0x) → Mẫu câu & Phát âm (IPA, nối âm, bẫy Vietlish, Micro-Grammar 60s) → Hội thoại đọc đuổi (Shadowing Mode + 3 mức phụ đề) → Luyện tập tăng dần độ khó (Targeted Cloze, Tránh Vietlish, Ghép cụm, Nhập vai phản xạ, Chấm nói hiển thị diff từng từ theo LCS + Vòng lặp ôn câu sai) → Thực chiến 60 giây cùng Sona AI Mission.
- **20 chủ điểm ngữ pháp ứng dụng (`src/data/grammar-applied.ts`):** bổ sung 8 chuyên đề người Việt mất điểm nặng nhất (Mạo từ `a/an/the`, Đếm được/không đếm được, `V-ing / to V`, Câu hỏi gián tiếp, 3 dạng Tương lai, Từ nối `Although/Despite/Because of`, Hedging lịch sự, Phrasal Verbs cốt lõi) kèm mẹo dùng khi nói & IELTS.
- **Tối ưu kho 3000 từ (`public/data/vocab.json`):** sắp lại thứ tự 50 bài A1 ưu tiên chủ đề giao tiếp cụ thể trước (đẩy từ chức năng xuống cuối), làm giàu 150 từ cốt lõi/dễ nhầm với IPA, collocation và cảnh báo Vietlish ngay trên Flashcard & Từ điển.
- **Chẩn đoán đầu vào 2 phút (`src/lib/placement.ts`):** Đo song song 2 trục (Nghe hiểu × Ngữ dụng/Vietlish) để phát hiện hồ sơ lệch kỹ năng và phân luồng chuẩn xác.
- **Ôn tập SRS chủ động (`buildReview`):** Tự động nâng dạng bài tập theo hộp Leitner (Box 0–1 nghe/điền cụm → Box 2 sửa Vietlish/dịch → Box 3 ghép cụm → Box 4–5 luyện nói).
- **Trợ lý AI Sona 2.0 (`src/lib/tutor.ts`):** Bổ sung chế độ `mission` (thực chiến theo checklist bài vừa học) và `ielts` (chấm phản hồi 4 tiêu chí theo khung A.R.E.A + Quy tắc 1 lỗi).
