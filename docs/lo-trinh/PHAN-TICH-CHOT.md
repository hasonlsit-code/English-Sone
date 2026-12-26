# Phân tích chốt: lộ trình học của Sonevo

Ngày chốt: 26/12/2026. Đi kèm: `KIEM-CHUNG-NOI-DUNG.md` (kiểm từng câu), `sua-noi-dung.json` (bảng sửa để máy áp dụng). Năm bài mới nằm trong `src/data/curriculum/core-starter.ts` và `ielts-added.ts`.

## 1. Quyết định

1. **Người học chọn một trong bốn lối vào, thay vì chọn giữa mười khóa ngang nhau.**
   - Tôi mới bắt đầu hoặc mất gốc
   - Tôi có nền, muốn nói sâu hơn
   - Tôi luyện IELTS Speaking
   - Tôi cần cho công việc hoặc chuyến đi
2. **Mỗi lối vào là một chuỗi chặng có thứ tự.** Lúc nào màn hình cũng chỉ ra *một* bài nên học tiếp.
3. **Người mới thấy bài mức đầu trước.** Bài phát âm được xen vào giữa các bài nói, không bắt học riêng trước.
4. **Không khóa bài nào.** App gợi ý thứ tự; ai muốn học trước vẫn mở được.
5. **Mười khóa hiện có giữ nguyên** mã, đường dẫn và tiến độ. Chặng là lớp sắp xếp đặt lên trên.
6. **Thêm 5 bài** ở những chỗ lộ trình bị đứt: 3 bài cho người mới, 2 bài cho IELTS Speaking. Tổng thành 89 bài.
7. **Bài xếp lớp tăng từ 6 lên 10 câu**, chấm theo từng mức. Người tự nhận mới bắt đầu được bỏ qua bài này.
8. **Bỏ các lời hứa không chứng minh được**: “nói được trong 8–12 tuần”, “nền âm chuẩn trong 1 tuần”, “Band 7+”, “99%”, “gấp 10 lần”.
9. **Sửa 225 chỗ câu chữ và 39 chỗ từ vựng**, trong đó 93 chỗ mức cao.

## 2. Hiện nay chưa rõ ở đâu

| Chỗ | Đang thế nào | Hệ quả |
|---|---|---|
| Trang chủ | Nút chính “Học thử ngay” mở cùng một bài cho mọi người. Sau đó là năm cảnh du lịch, ngân hàng, văn phòng, y tế, nhà hàng, rồi mười khóa ngang nhau. | Người mất gốc gặp câu mức A2–B1 như “On a scale of one to ten, how bad is the pain?” trước khi thấy bài dành cho mình. |
| Trang chủ | “Chưa biết nên bắt đầu từ đâu?” nằm **sau** toàn bộ phần trên. | Người cần chỉ đường nhất phải cuộn xa nhất. |
| Trang khóa học `/learn` | Mười ô bằng nhau, chỉ ghi tên, mức và số bài. Bộ lọc chỉ theo loại khóa. Khóa IELTS đứng thứ ba. | Không biết khóa nào học trước, khóa nào học sau. |
| Trang một khóa | Không nói khóa này đứng trước hay sau khóa nào. Học xong chỉ hiện lời chúc mừng. | Học xong là hết đường. |
| Trang chủ khi đã đăng nhập | “Đề xuất khóa học thêm” dựa vào mục tiêu, không xét trình độ. | Người mới chọn “công việc” được gợi ý khóa Công sở, mà cả 6 bài ở đó đều từ mức B1. |
| Xếp lớp | Ai có nền và chọn “giao tiếp hằng ngày” bị đưa sang khóa IELTS. | Sai nhu cầu. |
| Xếp lớp | Chỉ một câu ở mức B1; phương án sai là tiếng Anh vỡ nên dễ đoán. | Không phân biệt được người khá với người đoán giỏi. |
| Khóa IELTS | Chỉ có Speaking, nhưng tên khóa không nói rõ. | Dễ tưởng là luyện đủ bốn kỹ năng. |

Bằng chứng nằm ở `src/routes/index.tsx`, `src/routes/learn.index.tsx`, `src/routes/learn.$trackId.tsx`, `src/lib/placement.ts`. Khóa học hiện có 84 bài, không phải 78.

## 3. Năm kiểu người học

**Hạnh, 34 tuổi, mất gốc.** “Tôi học hồi phổ thông, giờ quên hết. Tôi muốn biết *hôm nay học bài nào*.”
- Thấy đầu tiên: Chặng 1 với bài “Nghe không kịp thì nói gì”.
- Được hạ xuống dưới: IELTS, khóa theo nghề, bảng từ vựng 3.000 từ.
- Xong khi: tự chào hỏi, cho biết tên, hỏi giá, gọi món và hỏi đường được, rồi đi tiếp tới hết Chặng 4.

**Quân, 27 tuổi, có nền.** “Tôi nói được câu ngắn nhưng nhanh hết ý. Đừng bắt tôi học lại chào hỏi.”
- Thấy đầu tiên: “Nói dài, có ý” (nếu làm tốt bài xếp lớp).
- Được hạ xuống dưới: Chặng 1–4, vẫn mở được dưới tên “Ôn lại nền”.
- Xong khi: kể được một chuyện, nêu ý kiến hai mặt, rồi chọn một lĩnh vực.

**Vy, 21 tuổi, thi IELTS.** “Tôi muốn học theo từng phần thi, biết mình đang ở đâu.”
- Thấy đầu tiên: Part 1 → Part 2 → Part 3 → Thi thử, kèm dòng “Chỉ luyện Speaking”.
- Được hạ xuống dưới: đời sống cơ bản, khóa nghề.
- Xong khi: đạt đủ 14 bài và làm một buổi thi thử với Sona. App không hứa điểm.

**Tú, 30 tuổi, cần cho công việc hoặc chuyến đi.** “Tuần sau tôi tiếp khách nước ngoài”, hoặc “tháng sau tôi bay”.
- Thấy đầu tiên: chọn một trong bảy lĩnh vực, rồi vào bài đầu của lĩnh vực đó. Nếu nền yếu thì có gói 6 bài cấp tốc trước.
- Được hạ xuống dưới: sáu lĩnh vực còn lại, IELTS.
- Xong khi: đạt đủ 6 bài của lĩnh vực.

**An, đã học Sonevo hai tháng.** “Đừng làm mất điểm của tôi, đừng bắt tôi quay lại.”
- Mọi điểm và sao giữ nguyên. Bài nên học tiếp vẫn là bài đang dở.
- Bài mới gắn nhãn “Mới bổ sung”, không tự chen vào kế hoạch hôm nay.

**Khách và người đã đăng nhập** thấy cùng bốn lối vào và cùng thứ tự. Khách học thử một câu của bất kỳ bài nào và làm bài xếp lớp; lựa chọn được giữ trên máy 14 ngày như hiện nay và chuyển sang tài khoản khi đăng ký.

## 4. Các chặng

Thời lượng là tổng số phút ghi trong bài, chưa tính ôn lại.

### Lối 1: Mới bắt đầu (33 bài, khoảng 5 giờ)

| Chặng | Học xong làm được gì | Bài, theo đúng thứ tự |
|---|---|---|
| **1. Nói những câu đầu tiên** (7 bài, 58 phút) | Nhờ nói lại, chào hỏi, cho biết tên, nghe đúng số | `core-u0-l1`\*, `core-u1-l1`, `core-u0-l2`\*, `core-u1-l2`, `pron-u1-l1`, `core-u0-l3`\*, `core-u1-l3` |
| **2. Chuyện hằng ngày** (8 bài, 73 phút) | Kể về mình, hỏi giờ, gọi đồ uống, hỏi giá, hỏi đường | `core-u2-l1`, `core-u2-l2`, `pron-u1-l2`, `core-u3-l1`, `core-u4-l1`, `pron-u1-l3`, `core-u5-l1`, `core-u6-l1` |
| **3. Tự xoay xở khi ra ngoài** (11 bài, 103 phút) | Hẹn gặp, gọi điện, ăn nhà hàng, đổi trả, đi taxi, nhờ giúp | `core-u2-l3`, `core-u3-l2`, `core-u3-l3`, `pron-u2-l1`, `core-u4-l2`, `core-u4-l3`, `core-u5-l2`, `core-u5-l3`, `pron-u2-l2`, `core-u6-l2`, `core-u6-l3` |
| **4. Giải quyết việc và kể chuyện** (7 bài, 68 phút) | Đi khám, thuê nhà, xin nghỉ, kể trải nghiệm, nêu ý kiến, từ chối khéo | `core-u7-l1`, `core-u7-l2`, `core-u7-l3`, `core-u8-l1`, `core-u8-l2`, `pron-u2-l3`, `core-u8-l3` |

\* Bài mới. Xong Chặng 4, app mời chọn một trong ba lối còn lại.

### Lối 2: Nói sâu hơn (16 bài, khoảng 3 giờ)

| Chặng | Bài |
|---|---|
| **1. Ôn nhanh nền** (5 bài, 50 phút) | `core-u8-l1`, `core-u8-l2`, `core-u8-l3`, `pron-u2-l1`, `pron-u2-l3` |
| **2. Nói dài, có ý** (6 bài, 70 phút) | `ielts-u1-l1`, `ielts-u1-l2`, `ielts-u1-l3`, `ielts-u3-l1`, `ielts-u3-l2`, `ielts-u3-l3` |
| **3. Nêu và bảo vệ ý kiến** (5 bài, 58 phút) | `ielts-u2-l1`, `ielts-u2-l2`, `ielts-u2-l3`, `ielts-u4-l1`, `ielts-u4-l2` |

Chặng 2 và 3 dùng chung bài với lối IELTS. Màn hình cần nói thẳng: “Bài dùng chung với luyện IELTS Speaking, hữu ích kể cả khi bạn không thi.” Bài đã đạt ở lối này được tính luôn ở lối kia.

### Lối 3: IELTS Speaking (14 bài, khoảng 2 giờ 45 phút)

| Chặng | Bài |
|---|---|
| **1. Part 1: nói về bản thân** (3 bài, 32 phút) | `ielts-u0-l1`\*, `ielts-u1-l1`, `ielts-u1-l2` |
| **2. Part 2: nói một mình hai phút** (5 bài, 60 phút) | `ielts-u1-l3`, `ielts-u3-l1`, `ielts-u3-l2`, `ielts-u3-l3`, `ielts-u3-l4`\* |
| **3. Part 3: bàn luận** (5 bài, 58 phút) | `ielts-u2-l1`, `ielts-u2-l2`, `ielts-u2-l3`, `ielts-u4-l1`, `ielts-u4-l2` |
| **4. Thi thử** (1 bài, 15 phút) | `ielts-u4-l3` |

Sắp theo phần thi vì đó là cách người học nghĩ về bài thi. Dưới tên lối ghi: “Chỉ luyện Speaking. Chưa có Listening, Reading, Writing.”

### Lối 4: Công việc hoặc chuyến đi

| Chặng | Bài |
|---|---|
| **0. Cấp tốc** (6 bài, 52 phút, chỉ gợi ý khi nền yếu) | `core-u0-l1`\*, `core-u0-l3`\*, `core-u4-l1`, `core-u5-l1`, `core-u6-l1`, `core-u6-l2` |
| **1. Tình huống chính** (3 bài) | unit 1 của lĩnh vực: `bank-u1`, `tech-u1`, `travel-u1`, `office-u1`, `health-u1`, `sales-u1` hoặc `fnb-u1` |
| **2. Tình huống khó** (3 bài) | unit 2 của cùng lĩnh vực |

Công sở là ngoại lệ: cả 6 bài từ mức B1. Người chưa tới B1 nên qua Chặng 3 và 4 của lối 1 trước; app nói rõ lý do và vẫn cho vào.

### Quy tắc vào, đi tiếp và kết thúc

- **Đạt một bài**: từ 60%, như hiện nay.
- **Chặng hiện tại**: chặng sớm nhất, tính từ chặng xuất phát, có dưới 80% số bài đạt.
- **Bài nên học tiếp**: bài đầu tiên chưa đạt trong chặng hiện tại.
- **Đi tiếp khi đạt 80%**: ví dụ 6 trên 7 bài. Một bài khó không giữ chân cả chặng; nó nằm ở mục “Còn lại ở chặng trước”.
- **Chặng xong hẳn**: đạt 100% số bài. **Lối xong**: mọi chặng từ điểm xuất phát đã xong.
- **Chặng trước điểm xuất phát** ghi “Bạn có thể đã biết”, không tính vào phần trăm.
- **Không khóa bài.** Lý do: bài xếp lớp chỉ là ước lượng, và người cần gấp phải vào được ngay bài họ cần.

Mốc 60% đã có sẵn trong app. Mốc 80% là quyết định thiết kế, chưa có số liệu; nên xem lại sau khi có khoảng 100 người đi hết Chặng 1.

### Bảo vệ người đang học

1. Không đổi mã bài, không đổi thứ tự câu trong bài. Điểm và lịch ôn giữ nguyên.
2. Lần đầu mở bản mới, người đã có tiến độ được gán lối theo khóa chính đang chọn: `core` và `pronunciation` vào lối 1, `ielts` vào lối 3, khóa nghề vào lối 4. Chặng xuất phát là **chặng chứa bài đang dở**. Họ đổi được bất cứ lúc nào.
3. Năm bài mới (`ADDED_LESSON_IDS`) không tính vào tổng, không thành “bài tiếp theo” với người đã đạt một bài đứng sau trong cùng khóa, cho đến khi họ tự mở.

### Dữ liệu cho bên triển khai

```ts
export type PathId = "start" | "deeper" | "ielts" | "field";
export interface PathStage { id: string; title: string; canDo: string; lessonIds: string[] }
export interface LearningPath { id: PathId; title: string; stages: PathStage[] }
// lối "field" dựng từ track nghề: cấp tốc + unit 1 + unit 2

// LearnerPrefs, đều tùy chọn, lưu trong user metadata nên không cần đổi database:
//   path?: PathId; startStage?: string; workTrack?: string
```

`prefs.track` vẫn được ghi, bằng khóa chứa bài nên học tiếp, để bản điện thoại không bị ảnh hưởng.

## 5. Bài xếp lớp

**Sáu câu chưa đủ.** Năm câu dừng ở A1–A2, chỉ một câu B1, và phương án sai quá lộ. Người đoán bừa có khoảng 1,8% cơ hội bị xếp nhầm vào nhóm khá; với cách mới là 0,7%. Lợi ích lớn hơn là mỗi mức có ba đến bốn câu để dựa vào.

**Bước 1. Chọn lối vào** (bốn lối; lối 4 hỏi thêm lĩnh vực).

**Bước 2. Tự đánh giá một câu**: “Hiện giờ bạn nói tiếng Anh tới đâu?”
- “Gần như chưa nói được” → vào thẳng Chặng 1, không phải làm bài.
- “Nói được vài câu ngắn” → làm bài.
- “Nói chuyện được về chủ đề quen” → làm bài.

**Bước 3. Mười câu, khoảng ba phút**, dễ trước khó sau. Có nút “Tôi không biết”, tính như câu chưa đúng và không trừ điểm. Sai cả ba câu A1 thì dừng sớm. Câu nghe phát ở tốc độ thường; nút nghe chậm vẫn có, nhưng câu đã nghe chậm thì tính cho mức mà không tính vào điểm nghe.

```ts
// Thêm vào interface PlacementQuestion hiện có:  level: "A1" | "A2" | "B1";

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: "n1-listen-a1",
    level: "A1",
    axis: "listening",
    badge: "Nghe",
    prompt: "Nghe và cho biết: bây giờ là mấy giờ?",
    audio: "It's a quarter to seven.",
    options: ["6 giờ 45", "7 giờ 15", "7 giờ 45"],
    answer: 0,
  },
  {
    id: "n2-listen-a1",
    level: "A1",
    axis: "listening",
    badge: "Nghe",
    prompt: "Nghe và cho biết: món màu xanh dương giá bao nhiêu?",
    audio: "The red one is thirty dollars, and the blue one is thirteen.",
    options: ["30 đô", "33 đô", "13 đô"],
    answer: 2,
  },
  {
    id: "n3-form-a1",
    level: "A1",
    axis: "accuracy",
    badge: "Câu đúng",
    prompt: "Chọn từ đúng: “___ your brother work in a bank?”",
    options: ["Is", "Does", "Do"],
    answer: 1,
  },
  {
    id: "n4-listen-a2",
    level: "A2",
    axis: "listening",
    badge: "Nghe",
    prompt: "Nghe và cho biết: hai người sẽ gặp nhau ở đâu?",
    audio: "The café is closed today, so let's meet at the station instead.",
    options: ["Ở quán cà phê", "Ở nhà ga", "Họ không gặp nữa"],
    answer: 1,
  },
  {
    id: "n5-form-a2",
    level: "A2",
    axis: "accuracy",
    badge: "Câu đúng",
    prompt: "Chọn từ đúng: “I ___ him at the airport last Friday.”",
    options: ["have met", "meet", "met"],
    answer: 2,
  },
  {
    id: "n6-reply-a2",
    level: "A2",
    axis: "pragmatics",
    badge: "Đáp lời",
    prompt: "Có người hỏi: “Would you mind waiting a minute?” Bạn ĐỒNG Ý chờ. Bạn đáp thế nào?",
    options: ["Not at all.", "Yes, I would.", "No, thank you."],
    answer: 0,
  },
  {
    id: "n7-listen-b1",
    level: "B1",
    axis: "listening",
    badge: "Nghe",
    prompt: "Nghe và cho biết: người nói đã gọi điện chưa?",
    audio: "I was going to call you, but my phone died.",
    options: [
      "Gọi rồi nhưng không ai nghe máy",
      "Chưa gọi vì điện thoại hết pin",
      "Đang gọi thì bị ngắt giữa chừng",
    ],
    answer: 1,
  },
  {
    id: "n8-listen-b1",
    level: "B1",
    axis: "listening",
    badge: "Nghe",
    prompt: "Nghe và chọn ý đúng:",
    audio: "I would've told you if I'd known.",
    options: [
      "Người nói đã biết nhưng giấu",
      "Người nói sẽ kể khi biết tin",
      "Người nói không biết nên đã không kể",
    ],
    answer: 2,
  },
  {
    id: "n9-form-b1",
    level: "B1",
    axis: "accuracy",
    badge: "Câu đúng",
    prompt: "Chọn từ đúng: “She's lived here ___ 2019, so she knows everyone.”",
    options: ["since", "for", "from"],
    answer: 0,
  },
  {
    id: "n10-meaning-b1",
    level: "B1",
    axis: "pragmatics",
    badge: "Hiểu ý",
    prompt:
      "Bạn hỏi: “How did the interview go?” Người kia đáp: “It could have been better.” Ý họ là gì?",
    options: [
      "Buổi phỏng vấn rất tốt",
      "Buổi phỏng vấn chưa tốt lắm",
      "Buổi phỏng vấn bị dời lại",
    ],
    answer: 1,
  },
];
```

**Cách chấm**

| Kết quả | Mức | Điểm xuất phát ở lối 1 | Lối 2 | Lối 3 | Lối 4 |
|---|---|---|---|---|---|
| A1 đúng dưới 2/3 | `beginner` | Chặng 1 | Lối 1, Chặng 1 | Lối 1, Chặng 1 | Cấp tốc |
| A1 từ 2/3, A2 dưới 2/3 | `elementary` | Chặng 2 | Lối 1, Chặng 2 | Lối 1, Chặng 2 | Cấp tốc (Công sở: lối 1, Chặng 3) |
| A2 từ 2/3, B1 dưới 3/4 | `elementary` | Chặng 3 | Lối 1, Chặng 3 | Lối 1, Chặng 4 | Unit 1 (Công sở: lối 1, Chặng 4) |
| Cả ba mức đạt | `intermediate` | Chặng 4 | Chặng 2 | Chặng 1 | Unit 1 |

- Xét từ trên xuống, dừng ở dòng đầu tiên khớp.
- Nghe đúng từ 1/5 câu trở xuống: xuất phát không cao hơn Chặng 2 của lối 1, để đi qua các bài cặp âm, trọng âm, rồi nối âm ở Chặng 3.
- Khi bị dẫn sang lối 1, màn hình ghi rõ: “Đi qua chặng này trước rồi vào IELTS sẽ dễ hơn”, kèm nút “Vẫn vào IELTS ngay”.

**Lời kết quả.** “Gợi ý điểm bắt đầu: Chặng 3. Bạn làm tốt phần A1 và A2; phần nghe câu dài nên tập thêm. Đây là gợi ý để chọn bài, không phải chứng nhận trình độ.” Không ghi “Bạn đạt B1+”.

Mức của từng câu là đánh giá của người soạn, chưa thử trên người học thật. Sau khoảng 200 lượt làm nên xem câu nào ai cũng đúng hoặc ai cũng sai để thay.

## 6. Sắp xếp từng màn hình

Phần này chỉ nói thứ tự và chữ. Giao diện vườn ấm và thú cưng giữ nguyên.

**Trang chủ cho khách**. Quyết định cần giúp: *mình thuộc nhóm nào?*

```
[ Hero: giữ câu mở đầu ]   nút chính: “Tìm điểm bắt đầu”   nút phụ: “Học thử một câu”
[ Bạn đang ở đâu? ]        4 thẻ lối vào; mỗi thẻ: ai hợp · chặng đầu · số bài
[ Thử một câu với Sona ]
[ Năm cảnh công việc và chuyến đi ]   dưới tên “Khi bạn đã có nền, hoặc cần gấp”
[ Sona Rush ] [ Tra cứu ] [ Câu hỏi thường gặp ] [ Đăng ký ]
```

Phần “Chọn ngay trong 10 lộ trình” chuyển sang `/learn`. Nút xếp lớp cũ gộp vào “Tìm điểm bắt đầu”.

**Trang khóa học `/learn`**. Quyết định: *học gì tiếp?*

```
Lộ trình của bạn        (đã chọn lối: chặng hiện tại, bài tiếp theo; chưa chọn: 4 thẻ)
1  Bắt đầu từ đây       Chặng 1 → 2 → 3 → 4 (đánh số, nối nhau)
2  Đi sâu hơn           Nói sâu hơn · IELTS Speaking
3  Theo công việc và chuyến đi   7 lĩnh vực, ghi “nên có nền A2” (Công sở: B1)
   Tất cả 10 khóa       danh sách gọn, ô tìm kiếm giữ nguyên
```

Tiêu đề đổi từ “Bạn cần nói ở đâu?” thành “Bạn nên học gì tiếp?”.

**Trang một khóa**. Quyết định: *khóa này có dành cho mình không?*
- Thêm một dòng trên cùng: “Nên học trước: … · Học xong đi tiếp: …”.
- Người mới mở khóa cao hơn mức của mình thấy: “Khóa này từ B1. Bạn đang ở Chặng 2. Vẫn học được, hoặc quay lại Chặng 2.”
- Khi xong khóa: nút “Đi tiếp: …” trỏ sang chặng hoặc lối kế tiếp, thay cho mỗi lời chúc mừng.

**Trang chủ khi đã đăng nhập**. Quyết định: *hôm nay làm gì?*
1. Khu vườn và “Kế hoạch hôm nay”: ôn → bài tiếp theo **của lối** → nói với Sona.
2. “Bạn đang ở đây”: dải chặng, ví dụ “Chặng 2 trên 4 · 3/8 bài”, và mục “Còn lại ở chặng trước” nếu có.
3. Trò chơi, công cụ học tập.
4. “Đề xuất khóa học thêm”: chỉ hiện khi đã xong một chặng, tối đa hai gợi ý, không gợi ý khóa cao hơn mức hiện tại quá một bậc.

**Đăng ký lần đầu**. Bốn bước: chọn lối → tự đánh giá → mười câu (bỏ qua được) → kết quả với một nút “Học bài đầu tiên”. Mục tiêu điểm mỗi ngày hỏi sau bài đầu. Nếu khách đã làm bài xếp lớp thì không hỏi lại.

**Từ vựng.** Nhãn “A1, A2…” của bảng 3.000 từ đổi thành “Nhóm 1–4, theo mức hay gặp trên web”. Mức này xếp theo tần suất, không theo trình độ: “website” ở nhóm đầu còn “hello”, “mother” ở nhóm sau.

## 7. Phương pháp và bằng chứng

| Nguyên tắc | Bằng chứng | Độ chắc | Trong app |
|---|---|---|---|
| **Ôn cách quãng** | Tổng hợp 317 thí nghiệm: học rải nhớ lâu hơn học dồn; muốn nhớ càng lâu thì khoảng cách càng dài [1] | Mạnh | Có: 1, 3, 7, 14 ngày. Các con số cụ thể là lựa chọn thiết kế |
| **Tự nhớ lại thay vì đọc lại** | Sau 2 ngày và 1 tuần, nhóm tự nhớ lại nhớ nhiều hơn; ngay sau 5 phút thì đọc lại hơn [2]. Thí nghiệm với đoạn văn, không phải nói ngoại ngữ | Khá mạnh | Có: điền từ, ghép câu, nói lại |
| **Học theo cụm** | Một nghiên cứu 5 tuần: nhóm luyện cụm nói trôi chảy hơn rõ [3]. Chỉ 19 người | Vừa | Có: mỗi câu chia cụm |
| **Học qua việc cần làm** | Các bản tổng hợp cho kết quả tốt, nhưng một nhóm tác giả chỉ tìm được 3 nghiên cứu thiết kế sạch, hiệu quả nhỏ hơn nhiều [4, nguồn thứ cấp] | Vừa | Có: nhiệm vụ với Sona cuối bài |
| **Sửa lỗi ngay** | Bản tổng hợp của Li (2010) cho hiệu quả mức vừa [5, nguồn thứ cấp] | Vừa | Có: giải thích sau mỗi câu |
| **Nghe trước khi xem chữ** | Chưa tìm được nguồn đủ tốt nói rằng cách này hơn | Lựa chọn thiết kế | Có: nghe ý chính trước. Giữ lại, không quảng cáo là đã chứng minh |
| **Nói đuổi theo mẫu** | Hữu ích cho nghe nhận âm và phát âm, sau khi đã hiểu bài; không thay cho nói tự do [6] | Vừa | Có một phần |
| **Mục tiêu là dễ hiểu, không phải giọng bản xứ** | Hội đồng châu Âu đã viết lại thang phát âm theo hướng này [7]. IELTS cũng chấm phát âm theo mức người nghe hiểu được [8] | Mạnh (chuẩn chính thức) | Chưa nhất quán: còn nhiều chữ “chuẩn bản xứ” |
| **Âm cuối cho người Việt** | 16 người có bằng ngành tiếng Anh vẫn bỏ /s, z/ cuối 28,4% số lần; đuôi -s ngữ pháp 45,1% [9]. Một nghiên cứu nhỏ khác thấy âm cuối, cụm phụ âm và trọng âm làm người nghe khó hiểu [10] | Vừa (mẫu nhỏ) | Có: bài phát âm đầu tiên |

**Lời hứa phải bỏ hoặc sửa**

- *“Nói được trong 8–12 tuần.”* Pearson ước tính từ con số không đến hết A2 cần khoảng 190 giờ với người học nhanh và 770 giờ với người học chậm [11]. Toàn bộ 84 bài hiện có khoảng 14 giờ. Nói thật: “Khoảng 10 phút một bài. Xong Chặng 1 bạn chào hỏi, cho biết tên và nghe được số.”
- *“Nền âm chuẩn trong 1 tuần”, “bật lên rất nhanh”.* Không có nguồn.
- *“Band 7+” cho từng cụm từ.* Thang chấm chính thức tính theo cả bài thi [8].
- *“Chuẩn sư phạm IELTS 8.0” của Sona.* Không có chuẩn nào như vậy.

## 8. Làm ngay

Theo thứ tự ưu tiên. Mục 1–6 là phần bắt buộc; 7–10 làm tiếp trong cùng phiên nếu còn thời gian.

| # | Việc | Xong khi |
|---|---|---|
| 1 | Chạy `node docs/lo-trinh/ap-dung-sua.mjs --write` | Báo 225/225 và 39/39; toàn bộ bài kiểm thử qua; `grep -rE "Band ?[0-9]" src/data` chỉ còn dòng ghi chú đầu file `ielts.ts` |
| 2 | Thêm 5 bài mới (nay ở `core-starter.ts` và `ielts-added.ts`) và quy tắc “mới bổ sung” | Có 89 bài. Tài khoản mới: bài đầu là `core-u0-l1`. Tài khoản đã đạt `core-u1-l1`: bài tiếp là `core-u1-l2`, tổng khóa cơ bản vẫn 24 |
| 3 | Dữ liệu bốn lối và hàm tính chặng hiện tại, bài tiếp theo | Kiểm thử: mọi mã bài tồn tại; không lặp trong một lối; lối 1 đủ 33 bài; đạt 6/7 bài Chặng 1 thì chuyển sang Chặng 2; người cũ không bị đưa về chặng trước bài đang dở |
| 4 | Xếp lớp mới 10 câu | Đủ các dòng của bảng chấm; sai hết → Chặng 1; đúng hết + chọn lối 2 → lối 2, Chặng 2, **không** sang IELTS; sai mọi câu nghe → không quá Chặng 2. Ba kỳ vọng cũ trong `curriculum.test.ts` trỏ về `pronunciation` cần sửa theo |
| 5 | Trang `/learn` theo mục 6 | Khách mới thấy bốn lối trước mọi khóa nghề và IELTS ở màn hình 390 px và 1440 px; tìm kiếm vẫn chạy |
| 6 | Trang chủ cho khách | Bốn lối nằm ngay dưới phần mở đầu; bấm “Mới bắt đầu” rồi “Gần như chưa nói được” là tới bài `core-u0-l1` trong tối đa 3 lần bấm |
| 7 | Trang chủ khi đã đăng nhập | Bài trong “Kế hoạch hôm nay” trùng bài tiếp theo của lối; có dải chặng; người ở Chặng 1 không thấy gợi ý khóa Công sở hay IELTS |
| 8 | Đăng ký lần đầu | Bốn bước; khách đã xếp lớp không bị hỏi lại; bỏ qua thì vào Chặng 1 |
| 9 | Trang một khóa | Có dòng trước/sau; học xong có nút đi tiếp, không còn ngõ cụt |
| 10 | Nhãn nhóm từ vựng; dòng “Chỉ luyện Speaking” ở lối IELTS | Không còn nhãn A1–B2 trên bảng từ; dòng chú thích hiện ở `/learn` và trang khóa IELTS |

## 9. Để sau

- Giáo viên tiếng Anh duyệt nội dung, bắt đầu từ Chặng 1 và 2.
- Đọc nốt 2.840 từ vựng chưa đọc, xếp lại theo trình độ, thêm từ đời sống còn thiếu như “motorbike”.
- Thêm bài A2 cho Công sở.
- Thêm đề Part 2 và chủ đề Part 1 nếu nhiều người chọn lối IELTS.
- Đo: tỷ lệ chọn từng lối, tỷ lệ xong bài đầu, xong Chặng 1, và câu xếp lớp nào quá dễ hoặc quá khó.
- Thu gọn “chuẩn bản xứ” còn lại trong ghi chú.
- Đồng bộ bốn lối sang bản điện thoại.

## 10. Câu hỏi cho chủ sản phẩm

Nếu chưa trả lời, bên triển khai làm theo phần “đề nghị”.

1. Tên bốn lối vào như trên đã hợp cách bạn nói với khách chưa? *Đề nghị: dùng luôn.*
2. Có đồng ý bỏ hẳn “8–12 tuần” và mọi con số band không? *Đề nghị: bỏ, vì không chứng minh được.*
3. Sona có nên tiếp tục ước lượng band sau buổi thi thử không? *Đề nghị: giữ, ghi rõ “ước lượng của AI, không phải điểm thi”.*
4. Có thể mời một giáo viên duyệt khoảng 15 bài đầu không? *Đề nghị: nên, trước khi quảng bá mạnh.*

## 11. Nguồn

Đã mở và đọc, trừ khi ghi khác.

1. Cepeda, Pashler, Vul, Wixted & Rohrer (2006). *Distributed practice in verbal recall tasks*. Psychological Bulletin 132(3), 354–380. <https://www.yorku.ca/ncepeda/publications/CPVWR2006.html>
2. Roediger & Karpicke (2006). *Test-enhanced learning*. Psychological Science 17(3), 249–255. <https://www.hendrix.edu/uploadedFiles/Academics/Faculty_Resources/Faculty_Development_Newsletters/Testing%20effect.pdf>
3. McGuire & Larson-Hall (2017). *Teaching Formulaic Sequences in the Classroom: Effects on Spoken Fluency*. TESL Canada Journal 34(3), 1–25. <https://files.eric.ed.gov/fulltext/EJ1174049.pdf>
4. Bryfonski & McKay (2019), Xuan và cộng sự, Boers và cộng sự: chỉ đọc qua bài tóm tắt của Luiz Otávio Barros. <https://www.luizotaviobarros.com/task-based-learning-ppp/>
5. Li (2010): chỉ đọc qua bài tóm tắt của ELT Research Bites. <https://eltresearchbites-archive.englishup.me/is-corrective-feedback-effective/>
6. Hamada (2021). *Shadowing Procedures in Teaching and Their Future*. The Language Teacher 45(6). <https://jalt-publications.org/sites/default/files/pdf-article/45.6tlt-art3.pdf>
7. Council of Europe (2020). *CEFR Companion Volume*, tr. 133–135. Trang chính thức từ chối truy cập lúc kiểm; đọc toàn văn từ bản lưu: <https://cdn.anadolu.edu.tr/files/anadolu-cms/3geBBOeb/uploads/cefr-companion-volume-eng-320ee803fab44860.pdf>
8. IELTS (2025). *Speaking Band Descriptors*. <https://ielts.org/cdn/ielts-downloadable-assets/ielts-guidance-and-support/ielts-guides/ielts-speaking-band-descriptors.pdf>. Cấu trúc bài thi: <https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-speaking>
9. Disney & Le (2024). *Languages* 9(10), 327. <https://www.mdpi.com/2226-471X/9/10/327>
10. Tran Thanh Huong (2017). *The Intelligibility of the Vietnamese Accented English*. Education and Linguistics Research 3(1). Chỉ 3 người nói, 8 người nghe. <https://www.macrothink.org/journal/index.php/elr/article/download/10877/8850>
11. Pearson (2017). *How long does it take to learn a language?* <https://www.pearson.com/content/dam/one-dot-com/one-dot-com/pearson-languages/en-gb/blogs/GSE-learning-hours-report.pdf>

**Không mở được nên không dùng:** Cambridge Dictionary, English Profile, trang giờ học của Cambridge English, Oxford Learner's Dictionaries, British Council.

**Là quyết định thiết kế, không phải kết quả nghiên cứu:** bốn lối vào, thứ tự bài trong chặng, mốc 80%, mức của từng câu xếp lớp, cách xen bài phát âm.

## 12. Nhật ký các phiên

### Phiên 1, 26/12/2026: nghiên cứu và duyệt

Agent nghiên cứu viết mục 1–11. Người điều phối đọc lại toàn bộ 225 chỗ sửa câu chữ, 39 chỗ từ vựng và 5 bài mới, rồi chốt:

1. Duyệt bốn lối vào, các chặng, cách xếp lớp 10 câu và toàn bộ sửa đổi nội dung.
2. Bỏ “8–12 tuần” và mọi con số band gắn với từng cụm từ. Sona vẫn ước lượng band sau buổi thi thử, kèm dòng “ước lượng của AI, không phải điểm thi”.
3. **Khác đề nghị ở mục 6:** giữ nguyên truyện cuộn “Một ngày Milo chỉ nói tiếng Anh”, kể cả đoạn kết vườn đêm với các ô cửa. Các ô cửa được xếp theo nhóm lối vào thay vì mười ô ngang nhau.
4. Làm thêm trong mục 9: trên điện thoại, nút chính ở đầu trang khóa học không được nằm dưới thanh điều hướng.
5. Cần chủ sản phẩm xem lại: câu 1 và câu 4 ở mục 10 (tên bốn lối; mời giáo viên duyệt).

### Phiên 2, 26/12/2026: thiết kế và xây dựng

Đã làm đủ mười việc ở mục 8. Chưa đưa lên trang thật.

**Khách và người học thấy gì khác**

- **Trang chủ cho khách:** bốn lối vào nằm ngay dưới phần mở đầu, lối “Mới bắt đầu” to nhất. Từ đó tới bài đầu tiên mất 3 lần bấm.
- **Trang Học:** bốn lối đứng trước, khóa nghề và IELTS nằm sau. Người đã có lộ trình thấy các chặng theo thứ tự, mình đang ở đâu và bài kế tiếp.
- **Xếp lớp:** 10 câu, có nút “Tôi không biết” và dừng sớm khi đã rõ. Ai nói mình gần như chưa nói được thì vào thẳng Chặng 1, không phải làm bài.
- **Trang chủ khi đã đăng nhập:** bài hôm nay là bài kế tiếp của lộ trình, kèm hai bài sau đó và các bài còn thiếu.
- **Đăng ký lần đầu:** bốn bước. Khách đã xếp lớp không bị hỏi lại.
- **Trang khóa học:** có dòng nên học gì trước, gì sau. Học xong có nút đi tiếp. Trên điện thoại, nút chính hiện ngay khi mở trang.
- **Nội dung:** đã áp dụng 225 chỗ sửa câu chữ và 39 chỗ từ vựng, thêm 5 bài mới. Tổng cộng 89 bài.
- **Truyện cuộn của Milo** giữ nguyên. Mười ô cửa ở vườn đêm nay xếp thành ba nhóm.
- Mọi màn hình lấy bài kế tiếp từ cùng một chỗ, nên không còn chuyện mỗi trang chỉ một bài.

**Khác kế hoạch, và vì sao**

1. **Mốc 80%.** Đạt 80% số bài thì sang chặng mới, nhưng nếu bài cuối chặng còn chưa mở thì vẫn mời học bài đó trước. Nếu không, người học đều sẽ bị đẩy qua mất bài cuối.
2. **Bài mới bổ sung.** Người đã học qua đoạn đó không bị kéo lùi. Người mới bắt đầu từ bài `core-u0-l1` thì vẫn học đủ.
3. **Tài khoản cũ.** Vào đúng chặng chứa bài đang dở. Các bài chưa học trước đó nằm ở mục “Còn lại ở chặng trước”.
4. **Đổi khóa trên điện thoại.** App điện thoại chưa có bốn lối, nên nếu người học đổi khóa ở đó, web tự chọn lại lộ trình cho khớp.
5. **Nghe yếu.** Đúng từ 1 trên 5 câu nghe trở xuống thì không xếp quá Chặng 2, kể cả khi các câu khác đều đúng.
6. **Chữ trên màn hình.** Kết quả xếp lớp nói bằng lời thay vì A1, A2. Mã mức cũng bỏ khỏi danh sách; trang khóa học giải thích mức đó làm được gì. “Lộ trình” là đường đi nhiều chặng, “khóa” là từng khóa học.
7. **Khóa IELTS** đổi tên thành “IELTS Speaking”, kèm dòng “Chỉ luyện Speaking”.
8. **Ô cửa có ba nhóm, không phải bốn.** Lối “Nói sâu hơn” và lối IELTS dùng chung một khóa nên đứng chung.
9. **Học ngoài lộ trình.** Xong bài thì “Bài tiếp” đi tiếp trong khóa đó, không kéo về lộ trình.

**Đã kiểm**

- Dùng máy chủ giả cho 11 kiểu người học; không có yêu cầu nào tới cơ sở dữ liệu thật.
- Bài kế tiếp trùng nhau ở trang chủ, trang Học và trang khóa học.
- Ở các cỡ màn hình đã đo, từ 360 đến 1440 px, trang không bị cuộn ngang.
- Chưa thử trên điện thoại thật, với micro thật, hay học trọn một bài từ đầu đến cuối bằng tài khoản giả.

**Còn lại**

- Bạn xem lại tên bốn lối vào và việc mời giáo viên duyệt khoảng 15 bài đầu (mục 10, câu 1 và 4).
- Mức của từng câu xếp lớp và mốc 80% chưa thử với người học thật. Nên xem lại khi có khoảng 200 lượt xếp lớp và 100 người xong Chặng 1.
- App điện thoại chưa hiện bốn lối.
- Bảng từ vựng mới đổi nhãn, chưa xếp lại theo độ khó.
- Các việc khác ở mục 9.

### Phiên 3, 26/12/2026: kiểm thử toàn hệ thống

**Kết luận.** Phần lộ trình chạy đúng với gần như mọi kiểu người học. Có 3 lỗi quan trọng nên sửa trước khi đưa lên web: gợi ý sai bài tiếp theo ngay sau khi đăng ký, xếp sai người có điện thoại không phát được tiếng, và trang quản trị bị lặp khi chưa đăng nhập. Không gặp lỗi nào làm sập trang học.

**Đã thử gì**

- Bấm thật như người dùng trên trình duyệt Chrome giả lập điện thoại, máy tính bảng và máy tính, giao diện sáng và tối. Dữ liệu là dữ liệu giả, không đụng tới cơ sở dữ liệu thật.
- 16 cách trả lời bài xếp lớp: đúng hết, sai hết, bỏ qua hết, chỉ nghe yếu, và cả người không đồng ý với kết quả.
- Học trọn một bài từ đầu đến cuối bằng tài khoản giả, một lần đạt và một lần không đạt.
- Trang chủ và truyện cuộn, trò chơi, từ điển, ngữ pháp, luyện tập, ôn tập, đăng nhập, quyền riêng tư, trang quản trị.
- Đọc 54 câu tiếng Anh lấy ngẫu nhiên và toàn bộ 5 bài mới: tự nhiên và đúng, chỉ có một chỗ phiên âm chưa thống nhất. Máy soát thêm 5.082 câu bài tập, không câu nào thiếu đáp án hoặc có hai đáp án giống nhau.
- Số trên trang Khách vãng lai khớp với cách đếm riêng ở cả 4 khoảng thời gian: hôm nay, 7 ngày, 30 ngày, tất cả.

**Kết quả theo từng kiểu người học**

| Người học | Kết quả |
|---|---|
| Mới bắt đầu, chưa có tài khoản | Tốt. 3 lần bấm là thấy bài đầu tiên. |
| Có nền, muốn nói sâu hơn | Xếp đúng chặng. Vướng lỗi 1 sau khi đăng ký, nếu bắt đầu từ Chặng 1 của lối này hoặc từ Chặng 3, 4 của lối Mới bắt đầu. |
| Luyện IELTS | Tốt. Ai chưa đủ nền được khuyên học trước, nhưng vẫn vào IELTS ngay được. |
| Cần cho công việc hoặc chuyến đi | Xếp đúng. Vướng lỗi 1 ở nhánh cấp tốc và khó chọn ngành trên điện thoại nhỏ (lỗi 4). |
| Đã làm bài kiểm tra cũ trước đây | Tốt. Kết quả cũ được chuyển sang lộ trình mới. |
| Thành viên cũ | Tốt. Giữ nguyên bài đã học; trang chủ và trang Học gợi ý cùng một bài. |
| Điện thoại không phát được tiếng | Chưa tốt. Có thể bị xếp thấp hơn trình độ (lỗi 3). |

**Lỗi quan trọng**

1. **Gợi ý sai bài tiếp theo (đã sửa).** Khách tìm điểm bắt đầu, đăng ký rồi học xong bài đầu. Nút “Bài tiếp” lại đưa về bài Chào hỏi của Chặng 1, dù họ được xếp ở chặng cao hơn. Trang chủ và trang khóa học vẫn gợi ý đúng.
2. **Trang quản trị bị lặp khi chưa đăng nhập (đã sửa).** Mở thẳng trang quản trị lúc chưa đăng nhập thì địa chỉ web dài ra liên tục, đăng nhập xong thì về trang chủ, không về trang quản trị. Đoạn này có từ trước đợt sửa lộ trình. Đăng nhập trước rồi mới mở trang quản trị thì không bị.
3. **Máy không phát được tiếng bị xếp quá thấp (đã sửa).** Trang bảo người học chọn “Tôi không biết” ở câu nghe, rồi tính các câu đó là sai. Người trả lời đúng hết các câu còn lại vẫn bị xếp vào Chặng 1, không có lời giải thích.

**Lỗi nhỏ**

4. **Khó chọn ngành trên điện thoại nhỏ (đã sửa).** Các nút chọn ngành hiện ra bên dưới mép màn hình và không tự cuộn tới.
5. **Zalo trên Android bị ghi là máy tính bảng (đã sửa).** Số “Thiết bị” trên trang Khách vãng lai sẽ lệch.
6. **“Học xong bài đầu tiên” đếm cả bài không đạt (đã sửa).** Người làm đúng 50%, tức là chưa đạt, vẫn được tính.
7. **Bài học thử thứ hai không ghi lúc bắt đầu (đã sửa).** Trang quản trị chỉ thấy lúc học xong.
8. **Nút Quay lại của điện thoại (để sau).** Bấm khi đang làm bài xếp lớp thì rời trang, mất các câu đã trả lời.
9. **Một số nút nhỏ, khó bấm trên điện thoại (đã sửa).** Ví dụ nút đóng cửa sổ, “Chọn lại”, “Học thử” trong danh sách bài.
10. **Chữ dùng chưa thống nhất (đã sửa).** “Chặng” vừa là đoạn của lộ trình, vừa là bước trong một bài. Bước “Cấp tốc” mang dấu “!” như cảnh báo.
11. **Phần nói thử của bài đầu tiên lệch chủ đề (đã sửa).** Bài dạy cách nhờ nói lại, nhưng phần nói thử hỏi “How's it going today?”.
12. **Phiên âm của “transfer” (đã sửa).** Hai câu trong cùng một bài Ngân hàng ghi trọng âm khác nhau.

**Chưa thử được**

- iPhone thật, trình duyệt Safari, và ứng dụng Facebook hay Zalo thật.
- Micro thật, giọng nói thật và việc AI chấm điểm: máy thử không có khóa AI. Khi AI không trả lời, bài học tự chuyển sang so từng từ và vẫn học tiếp được.
- Đăng ký bằng email hoặc Google thật.
- Cách trang chạy khi nhiều người vào cùng lúc.
- Trang tải nặng hơn bản đang chạy khoảng 7 đến 9% phần mã, chưa đo được ảnh hưởng trên mạng di động thật.

### Phiên 4, 26/12/2026: sửa lỗi và thêm trang Khách vãng lai

**Đã sửa sau kiểm thử.** Ba lỗi quan trọng và gần hết lỗi nhỏ ở Phiên 3. Đáng chú ý:

- Khách đăng ký xong học bài đầu thì nút “Bài tiếp” đi đúng lộ trình đã được gợi ý.
- Người không nghe được có nút “Bỏ các câu nghe”. Những câu đó không bị tính là sai, và kết quả nói rõ là chưa tính phần nghe.
- Trang quản trị không còn lặp địa chỉ khi chưa đăng nhập, và đăng nhập xong thì quay lại đúng trang.

**Để sau**

- Nút Quay lại của điện thoại khi đang làm bài xếp lớp. Sửa chỗ này đụng tới cách cả trang web nhớ vị trí cuộn, nên cần làm và thử riêng. Trang Khách vãng lai sẽ cho biết có bao nhiêu người bỏ dở bài xếp lớp để quyết định.
- Màn hình rất nhỏ (360 x 640): nút học chính nằm dưới phần nhìn thấy đầu tiên, phải cuộn một chút.

**Trang Khách vãng lai trong quản trị**

- Trả lời câu hỏi “khách dừng ở đâu” bằng 5 bước: vào web, thử một phần, mở trang đăng ký, tạo tài khoản, học đạt bài đầu tiên. Bước mất nhiều người nhất được đánh dấu.
- Có thêm: trang hay vào và trang hay rời đi, lối vào được chọn, truyện đọc tới đâu, nguồn đến, tỉnh thành (ước đoán), thiết bị, và đường đi của 60 khách gần nhất.
- Không lưu tên, email, địa chỉ mạng hay lời khách nói. Người đã có tài khoản không nằm trong số liệu. Dữ liệu tự xóa sau 12 tháng. Trang quyền riêng tư đã ghi rõ.
- Cách đọc: mỗi trình duyệt là một khách, nên một người dùng hai máy tính thành hai. Dưới 30 khách thì tỉ lệ còn dao động nhiều, chưa nên kết luận.
- Cần chạy tệp `database/visitor-analytics.sql` một lần trong Supabase. Số liệu chỉ có từ lúc đó.
