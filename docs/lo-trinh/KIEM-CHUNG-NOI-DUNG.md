# Kiểm chứng nội dung tiếng Anh của Sonevo

Ngày kiểm: 26/12/2026. Phạm vi: phần dữ liệu học trên web, nhánh `feat/learning-paths`.

## 1. Kết luận ngắn

Phần lớn nội dung tốt: câu ngắn, có tình huống, tiếng Việt tự nhiên, không có bài nào phải bỏ. Lỗi tập trung ở bốn chỗ:

1. **Bài điền từ có hai đáp án đúng.** Người học chọn đúng mà vẫn bị chấm sai. Đây là lỗi hại niềm tin nhất.
2. **Lời dạy quá tay**: “luôn”, “tuyệt đối”, “số 1”, “gấp 10 lần”, “99%”. Vài chỗ dạy sai hẳn, ví dụ bảo “big brother” là cách nói sai.
3. **Hứa điểm IELTS**: gắn “Band 7+”, “Band 7.5” cho từng cụm từ. Thang chấm chính thức tính trung bình cả bài thi, không chấm từng cụm.
4. **Phiên âm lẫn giọng Anh và giọng Mỹ** trong khi giọng đọc của app là giọng Mỹ.

| | Cao | Trung bình | Thấp | Cộng |
|---|---:|---:|---:|---:|
| Câu chữ trong bài học, ngữ pháp, lời nhắc của Sona | 75 | 95 | 55 | **225** |
| Bảng từ vựng | 18 | 21 | 0 | **39** |
| Phiên âm giọng Mỹ (một loại lỗi, 187 từ trong 136 câu) | | 1 | | **1** |

- **Cao**: sai sự thật, có hai đáp án đúng, hoặc hứa điều không chứng minh được.
- **Trung bình**: gây hiểu nhầm hoặc có thể bị cãi.
- **Thấp**: nói quá, chưa tự nhiên nhất.

Trong 225 chỗ sửa câu chữ có 52 chỗ là thay phương án nhiễu của bài điền từ. Một lỗi có thể chiếm vài dòng, vì mỗi dòng là một chỗ phải sửa.

## 2. Đã kiểm thế nào

| Nội dung | Số lượng | Đọc từng mục | Kiểm bằng máy |
|---|---:|---|---|
| Bài học | 84 | Đủ 84 | Đủ |
| Câu mẫu | 480 | Đủ 480 | Đủ |
| Câu thoại | 544 | Đủ 544 | Đủ |
| Câu trả lời sai trong phần nhập vai | 340 | Đủ | Đủ |
| Bẫy Vietlish | 117 | Đủ | Đủ |
| Bài ngữ pháp | 20 (100 câu hỏi, 76 lỗi mẫu, 112 ví dụ) | Đủ | Đủ |
| Câu xếp lớp | 6 | Đủ | Đủ |
| Từ vựng | 3.000 | **160 từ**, 40 từ mỗi mức, chọn ngẫu nhiên | Đủ 3.000 (cấu trúc, phiên âm) |

Khi đọc, mỗi câu được soi theo: tiếng Anh có đúng và còn dùng không, tiếng Việt có đúng và tự nhiên không, có hợp mức không, phiên âm có khớp câu không, bài điền từ có đúng một đáp án không, lời giải thích có đúng không.

Máy kiểm: mã bài không trùng, chỗ trống có trong câu, bốn phương án khác nhau, các cụm ghép lại đúng thành câu, đáp án nằm trong phạm vi, mọi từ có nghĩa và ví dụ.

**Đã thử áp dụng** toàn bộ sửa đổi trên một bản sao. Chạy với dữ liệu bài học đã sửa, 102 trên 102 bài kiểm thử hiện có của dự án đều qua. Các dòng sửa ở `src/lib` và `src/components` mới kiểm việc khớp chữ, chưa chạy thử. Bản gốc chưa bị đụng tới.

### Chưa kiểm được

- **2.840 từ vựng còn lại** chỉ qua máy, chưa được đọc. Mẫu 160 từ có 3 mục sai về nghĩa hoặc ví dụ (khoảng 2%), nên phần còn lại nhiều khả năng còn vài chục mục tương tự.
- **Chưa có giáo viên hay người bản ngữ duyệt.** Việc “nghe có tự nhiên không” là đánh giá biên tập, có tra từ điển ở các chỗ nghi ngờ.
- **Chưa nghe thử giọng đọc** của từng câu.
- **Mức A1–B2 của từng bài** được đối chiếu với mô tả của Hội đồng châu Âu, không tra từng từ trong English Profile. Trang Cambridge Dictionary, Oxford Learner's Dictionaries, English Profile và British Council không mở được lúc kiểm, nên không được dùng làm nguồn ở đây. Từ điển đã dùng là Longman (LDOCE).

## 3. Cách áp dụng

Mọi sửa đổi nằm trong `docs/lo-trinh/sua-noi-dung.json`. Chạy từ thư mục gốc:

```
node docs/lo-trinh/ap-dung-sua.mjs            # kiểm tra, không ghi
node docs/lo-trinh/ap-dung-sua.mjs --write    # ghi
```

- Cột “Đang ghi” khớp nguyên văn với mã nguồn. Nếu một chỗ không khớp, script dừng và không ghi gì.
- Chạy **trước** khi thêm bài mới hoặc viết lại `placement.ts`, vì bảng này dựa trên bản hiện tại.
- Không câu mẫu nào bị thêm, xóa hay đổi thứ tự, nên tiến độ người học giữ nguyên. Hai câu mẫu được viết lại tại chỗ: `ielts-u2-l2` câu 2 và `core-u8-l2` câu 3.
- Không chạy lần hai.

## 4. Các quyết định về sự nhất quán

| Vấn đề | Quyết định |
|---|---|
| “I'm fine, thanks” có sáo rỗng không? | Không. Đúng và lịch sự. Dạy thêm “Not bad, thanks”, “Pretty good” để đỡ lặp. |
| Giọng nào? | Giọng Mỹ, vì giọng đọc của app là giọng Mỹ. Cách nói kiểu Anh vẫn được nhắc là đúng. |
| “Chuẩn bản xứ” | Bỏ dần. Chuẩn quốc tế hiện nay nhìn vào mức **dễ hiểu**, không phải giống người bản xứ. Từ “bản xứ” còn 42 chỗ trong dữ liệu; khoảng 15 chỗ “chuẩn bản xứ” nên đổi thành “tự nhiên” ở lần biên tập sau. Không gấp. |
| Band IELTS | Không gắn band cho cụm từ, mẹo hay câu trả lời. Nếu Sona ước lượng band thì phải ghi rõ là ước lượng. |
| Câu sai trong bẫy Vietlish | Phải thật sự sai. Câu chỉ kém lịch sự thì nói rõ “đúng ngữ pháp nhưng nghe như ra lệnh”. |
| Phương án nhiễu | Trước khi thêm bài, thử đặt từng phương án vào câu. Nếu câu vẫn đúng và hợp cảnh thì phải đổi. |

## 5. Bảng sửa câu chữ (225)

Nguồn “Biên tập” nghĩa là đánh giá của người kiểm, không có tài liệu riêng để dẫn. Các nguồn khác có đường dẫn ở mục 9.

#### `src/data/curriculum/core.ts` (43)

| # | Mức | Bài / mục | Trường | Đang ghi | Thay bằng | Lý do | Nguồn |
|---|---|---|---|---|---|---|---|
| 1 | Cao | thông tin lộ trình | audience | `"Người mới bắt đầu hoặc mất gốc, muốn nói được tiếng Anh trong 8–12 tuần."` | `"Người mới bắt đầu hoặc mất gốc, muốn nói được trong những tình huống hằng ngày."` | Không có căn cứ cho mốc 8–12 tuần. Pearson ước tính từ A1 lên hết A2 cần khoảng 95–290 giờ học; cả 84 bài của app cộng lại chỉ khoảng 14 giờ. | Pearson GSE 2017 |
| 2 | Cao | core-u1-l1 | microGrammar.title | `"Tránh câu sáo rỗng “I'm fine, thank you, and you?”"` | `"“I'm fine, thanks” đúng và lịch sự; học thêm vài cách đáp khác"` | Tự mâu thuẫn: chính bài này dạy “I'm fine, thanks. And you?” rồi lại chê nó sáo rỗng. Câu này đúng và vẫn dùng bình thường. | Biên tập |
| 3 | Cao | core-u1-l1 | microGrammar.rule | `"Trong giao tiếp thật, người bản xứ trả lời ngắn gọn, tự nhiên như “Pretty good”, “Not bad, thanks”, rồi hỏi lại bằng “And you?” hoặc “How about you?”."` | `"“I'm fine, thanks” luôn dùng được. Để đỡ lặp, bạn có thể đáp “Pretty good” hoặc “Not bad, thanks”, rồi hỏi lại bằng “And you?” hoặc “How about you?”."` | Đi cùng dòng trên. | Biên tập |
| 4 | Thấp | core-u1-l1 | tip | `là lịch sự nhất.` | `là đủ lịch sự.` | Nói quá. | Biên tập |
| 5 | Trung bình | core-u1-l2 | microGrammar.rule | `a trước phụ âm, an trước nguyên âm (a, e, i, o, u).` | `a trước âm phụ âm, an trước âm nguyên âm. Xét theo cách đọc, không theo chữ viết: an engineer, an IT engineer, nhưng a university teacher.` | Quy tắc a/an theo âm đọc, không theo chữ cái. | Biên tập |
| 6 | Trung bình | core-u1-l3<br>“Can I have your phone number?” | cloze.distractors | `["Give me", "Can you give", "Do I take"]` | `["Can I to have", "Am I have", "Do I take"]` | “Can you give your phone number?” vẫn đúng ngữ pháp nên dễ bị cãi là có hai đáp án. | Biên tập |
| 7 | Cao | core-u2-l1<br>“I have one younger sister.” | pronunciationTip | `"Dùng 'younger sister / older brother' — tuyệt đối không dịch thẳng thành 'small sister' hay 'big brother' khi giới thiệu tuổi!"` | `"Nói rõ tuổi thì dùng 'younger sister / older brother'. 'Little sister' và 'big brother' cũng đúng, nghe thân mật hơn; chỉ 'small sister' là sai."` | Sai sự thật: “big brother” là cách nói chuẩn, từ điển ghi hẳn nghĩa anh/chị lớn tuổi hơn. | LDOCE: big |
| 8 | Thấp | core-u2-l1<br>“There are four people in my family.” | vietlish.why | `Không bao giờ bắt đầu câu bằng 'Have…' (phải là 'There are…') và 'people' đã là số nhiều, không thêm 's'!` | `Để nói có bao nhiêu người, dùng 'There are…', không mở câu kể bằng 'Have…'. 'People' đã là số nhiều nên không thêm 's'.` | “Không bao giờ” là quá: câu mệnh lệnh “Have a seat” vẫn đúng. | Biên tập |
| 9 | Thấp | core-u2-l2 | tip | `Đây là lỗi phổ biến nhất của người Việt.` | `Người Việt rất hay bỏ quên -s này khi nói.` | Có nghiên cứu cho thấy người Việt hay rụng -s ngữ pháp, nhưng không có căn cứ để nói “phổ biến nhất”. | Disney & Le 2024 |
| 10 | Thấp | core-u2-l2 | dialogue 2A | `Wow, that's early! How do you go to work?` | `Wow, that's early! How do you get to work?` | Hỏi phương tiện đi làm, “get to work” là cách nói quen thuộc hơn. | Biên tập |
| 11 | Thấp | core-u2-l2 | contextualReplies[3].whyWrong | `('How do you go to work?')` | `('How do you get to work?')` | Khớp với câu thoại đã sửa. | Biên tập |
| 12 | Trung bình | core-u2-l3 | microGrammar.rule | `(không nói 'Today is hot' nghe hơi cứng)` | `('Today is hot' không sai, chỉ là ít gặp hơn)` | “Today is hot” không sai. | Biên tập |
| 13 | Cao | core-u3-l1<br>“It's a quarter past nine.” | cloze.distractors | `["over", "after", "pass"]` | `["over", "than", "pass"]` | Hai đáp án đúng: “a quarter after nine” là cách nói chuẩn ở Mỹ. | LDOCE: quarter |
| 14 | Thấp | core-u3-l1<br>“It's a quarter past nine.” | cloze.explain | `"Giờ hơn dùng 'past' ('quarter past nine' = 9:15), giờ kém dùng 'to' ('quarter to ten' = 9:45)."` | `"Giờ hơn dùng 'past' ('quarter past nine' = 9:15; người Mỹ còn nói 'quarter after nine'), giờ kém dùng 'to' ('quarter to ten' = 9:45)."` | Bổ sung cách nói Mỹ vì giọng đọc của app là giọng Mỹ. | LDOCE: quarter |
| 15 | Trung bình | core-u3-l2<br>“How about Sunday afternoon?” | cloze.distractors | `["How is", "What for", "Why about"]` | `["How to", "What for", "Why about"]` | “How is Sunday afternoon?” dùng được khi hẹn giờ. | Biên tập |
| 16 | Trung bình | core-u3-l2<br>“Let's meet at the café at three.” | cloze.distractors | `["Let's to meet", "We meet", "Let meeting"]` | `["Let's to meet", "Let we meet", "Let meeting"]` | “We meet at the café at three” là câu đúng. | Biên tập |
| 17 | Thấp | core-u3-l3 | microGrammar.rule | `Khi gọi điện thoại tiếng Anh (không nhìn thấy mặt), người bản xứ luôn xưng 'This is Lan speaking' và hỏi 'Who is this?' thay vì 'I am Lan'.` | `Khi gọi điện (không nhìn thấy mặt), cách xưng tên quen thuộc là 'This is Lan' hoặc 'This is Lan speaking'. Với bạn bè, 'Hi, it's Lan' cũng tự nhiên. Tránh mở lời bằng 'I am Lan'.` | “Luôn” là quá; “it's Lan” cũng dùng thường xuyên. | Biên tập |
| 18 | Trung bình | core-u3-l3<br>“Could I speak to Mr. Smith, please?” | cloze.distractors | `["meet with", "talk at", "speak with to"]` | `["meet to", "talk at", "speak with to"]` | “Could I meet with Mr. Smith?” đúng ngữ pháp và khớp cả câu tiếng Việt “cho tôi gặp”. | Biên tập |
| 19 | Trung bình | core-u4-l1<br>“Can I get a latte, please?” | cloze.distractors | `["Give me", "I am want", "Take me"]` | `["Can I to get", "I am want", "Take me"]` | “Give me a latte, please” đúng ngữ pháp, chỉ kém lịch sự; bài Vietlish cùng câu đã dạy ý đó rồi. | Biên tập |
| 20 | Trung bình | core-u4-l1<br>“What size would you like?” | cloze.distractors | `["do you", "are you", "will you"]` | `["you would", "are you", "will you"]` | “What size do you like?” là câu đúng. | Biên tập |
| 21 | Thấp | core-u4-l1<br>“A medium one, please.” | cloze.distractors | `["middle", "center", "normal"]` | `["middle", "center", "half"]` | “A normal one, please” vẫn hiểu và dùng được. | Biên tập |
| 22 | Trung bình | core-u4-l2<br>“I'll have the grilled chicken.” | cloze.distractors | `["I will eat", "I'm having to", "Give me"]` | `["I'll having", "I'm having to", "I have will"]` | “I will eat…” và “Give me…” đúng ngữ pháp, chỉ kém tự nhiên khi gọi món. | Biên tập |
| 23 | Cao | core-u4-l3 | microGrammar.rule | `riêng tiền mặt dùng 'in cash' (không nói 'by cash').` | `riêng tiền mặt dùng 'in cash'. Bạn có thể gặp 'pay by cash', nhưng 'in cash' là cách chắc chắn đúng.` | Nói “không nói 'by cash'” là sai: từ điển có ghi cụm “pay (by) cash”. | LDOCE: cash, pay |
| 24 | Thấp | core-u4-l3 | microGrammar.example | `Sorry, we only take payment in cash.` | `Sorry, we only take cash.` | Câu gọn, đời thường hơn. | Biên tập |
| 25 | Cao | core-u4-l3<br>“Can I pay by card?” | cloze.distractors | `["with", "on", "in"]` | `["in", "at", "for"]` | “Pay with card” và “pay on card” đều có người dùng, nên bài có hơn một đáp án. | Biên tập |
| 26 | Cao | core-u4-l3<br>“Can I pay by card?” | vietlish.wrong | `"Can I pay by cash?"` | `"Can I pay in card?"` | Đưa một câu dùng được làm câu sai. | LDOCE: cash, pay |
| 27 | Cao | core-u4-l3<br>“Can I pay by card?” | vietlish.why | `"Tiền mặt dùng 'in cash' (hoặc 'with cash'), chỉ có thẻ mới dùng 'by card'."` | `"Thẻ dùng 'by card' (hoặc 'with a card'); 'in' đi với tiền mặt: 'in cash'."` | Đi cùng dòng trên. | LDOCE: cash, pay |
| 28 | Cao | core-u4-l3<br>“Let's split the bill.” | cloze.distractors | `["divide", "cut", "share out"]` | `["break", "cut", "slice"]` | “Divide the bill” đúng và cùng nghĩa. | Biên tập |
| 29 | Trung bình | core-u4-l3<br>“Keep the change.” | cloze.distractors | `["extra money", "rest", "small money"]` | `["exchange", "returning", "small money"]` | “Keep the rest” / “Keep the extra money” đúng ngữ pháp và cùng ý. | Biên tập |
| 30 | Trung bình | core-u4-l3<br>“I think there's a mistake on the bill.” | cloze.distractors | `["in the bill", "at the bill", "of the bill"]` | `["to the bill", "at the bill", "of the bill"]` | “A mistake in the bill” cũng đúng. | Biên tập |
| 31 | Thấp | core-u4-l3 | contextualReplies[6].text | `"Thanks. Can I pay on card?"` | `"Thanks. Can I pay in card?"` | “On card” có người dùng ở Anh; “in card” thì chắc chắn sai. | Biên tập |
| 32 | Cao | core-u5-l2<br>“It fits perfectly.” | cloze.distractors | `["fit", "is fit", "suits size"]` | `["fitting", "is fit", "suits size"]` | “It fit perfectly” đúng ở quá khứ trong tiếng Anh Mỹ. | LDOCE: fit |
| 33 | Thấp | core-u5-l3<br>“I'd like to return it.” | cloze.explain | `Không bao giờ nói 'return back' vì thừa nghĩa — chỉ cần 'return it'.` | `'Return' đã có nghĩa trả lại nên thêm 'back' là thừa; chỉ cần 'return it'.` | Bớt tuyệt đối. | Biên tập |
| 34 | Trung bình | core-u5-l3<br>“Do you have the receipt?” | cloze.distractors | `["recipe", "receive", "paper bill"]` | `["recipe", "receive", "receiving"]` | “Do you have the paper bill?” là câu đúng. | Biên tập |
| 35 | Thấp | core-u6-l1<br>“Excuse me, where is the nearest bank?” | pronunciationTip | `(không dùng 'Sorry' để gọi người lạ!)` | `('Sorry' cũng có người dùng, nhưng 'Excuse me' rõ ý hơn)` | “Sorry, where's…?” vẫn được dùng để bắt chuyện, nhất là ở Anh. | Biên tập |
| 36 | Cao | core-u6-l1<br>“Turn left at the traffic lights.” | vietlish.wrong | `"Turn to the left at the traffic lights."` | `"Turn to left at the traffic lights."` | “Turn to the left” là câu đúng, không phải lỗi. | Biên tập |
| 37 | Cao | core-u6-l1<br>“Turn left at the traffic lights.” | vietlish.why | `"Chỉ cần nói gọn 'Turn left' (không cần 'to the') — tự nhiên và đúng chuẩn chỉ đường."` | `"Không đặt 'to' ngay trước 'left': nói 'Turn left'. ('Turn to the left' vẫn đúng, chỉ dài hơn.)"` | Đi cùng dòng trên. | LDOCE: left |
| 38 | Cao | core-u6-l1<br>“It's next to the supermarket.” | cloze.distractors | `["next", "near to", "beside to"]` | `["next", "near from", "beside to"]` | Hai đáp án đúng: “near to the supermarket” có trong từ điển. | LDOCE: near |
| 39 | Cao | core-u6-l1<br>“It's next to the supermarket.” | pronunciationTip | `"'next to' luôn đi kèm 'to' (cạnh bên), còn 'near' thì KHÔNG đi kèm 'to' ('near the bank')."` | `"'next to' luôn có 'to' (cạnh bên). 'near' thường dùng thẳng: 'near the bank' ('near to' cũng đúng, hay gặp ở Anh)."` | Dạy sai: “near to” là cách nói đúng. | LDOCE: near |
| 40 | Cao | core-u6-l1<br>“It's next to the supermarket.” | cloze.explain | `"'next to' (có 'to'), còn 'near' và 'beside' không có 'to'!"` | `"'next to' phải có 'to'; 'beside' thì không có 'to'; 'near' thường dùng không có 'to'."` | Đi cùng dòng trên. | LDOCE: near |
| 41 | Trung bình | core-u6-l1<br>“It's about a five-minute walk.” | vietlish.wrong | `"It's about five minutes walking."` | `"It's about a five-minutes walk."` | Câu cũ người bản ngữ vẫn nói; lỗi thật là thêm -s. | Biên tập |
| 42 | Trung bình | core-u6-l1<br>“It's about a five-minute walk.” | vietlish.why | `"Cách nói tự nhiên chuẩn bản xứ là 'It's about a five-minute walk' hoặc 'It takes about five minutes on foot'."` | `"Trong cụm 'a five-minute walk', 'minute' không thêm -s. Cách khác cũng đúng: 'It takes about five minutes on foot'."` | Đi cùng dòng trên. | Biên tập |
| 43 | Trung bình | core-u6-l3<br>“I don't feel well.” | pronunciationTip | `"Trạng từ 'well' dùng cho sức khỏe — tự nhiên hơn 'I feel not good'."` | `"Ở đây 'well' là tính từ, nghĩa là 'khỏe'. Đừng nói 'I feel not good'."` | Sai thuật ngữ: từ điển xếp “well” (khỏe) là tính từ. | LDOCE: well |

#### `src/data/curriculum/core-extra.ts` (19)

| # | Mức | Bài / mục | Trường | Đang ghi | Thay bằng | Lý do | Nguồn |
|---|---|---|---|---|---|---|---|
| 44 | Thấp | core-u7-l1<br>“Get plenty of rest and drink lots of water.” | pronunciationTip | `(tự nhiên hơn 'very much')` | `(dùng được với cả danh từ đếm được và không đếm được)` | So sánh với “very much” không liên quan. | Biên tập |
| 45 | Trung bình | core-u7-l2 | microGrammar.title | `"“furniture” (nội thất) & “rent” (tiền thuê) đều KHÔNG đếm được"` | `"“furniture” (nội thất) là danh từ không đếm được"` | “Rent” không phải ví dụ tốt: “rents” vẫn dùng (rents are rising). | Biên tập |
| 46 | Trung bình | core-u7-l2 | microGrammar.rule | `Không nói 'many furnitures' hay 'a furnisheds apartment'. Nói` | `Không nói 'many furnitures', hãy nói 'some furniture'. Khi hỏi thuê nhà, nhớ thêm` | “a furnisheds apartment” không phải lỗi có thật. | Biên tập |
| 47 | Thấp | core-u7-l2 | tip | `tự nhiên gấp 10 lần 'I am convenient at…' (sai ngữ pháp!).` | `thay cho 'I am convenient at…' ('convenient' tả thời gian hoặc địa điểm, không tả người).` | “Gấp 10 lần” là số bịa; lỗi là dùng từ, không phải ngữ pháp. | Biên tập |
| 48 | Trung bình | core-u7-l3<br>“I'd like to request two days off next month.” | cloze.distractors | `["off days of", "rest days", "free days out"]` | `["off days of", "day offs", "free days out"]` | “Two rest days next month” đúng ngữ pháp. | Biên tập |
| 49 | Trung bình | core-u7-l3 | contextualReplies[4].text | `"I'll catch up with my emails tomorrow."` | `"I'll catch up my emails tomorrow."` | “Catch up with my emails” không hẳn sai; thiếu giới từ mới là lỗi rõ. Từ điển ghi “catch up on” cho công việc. | LDOCE: catch up |
| 50 | Trung bình | core-u7-l3 | contextualReplies[4].whyWrong | `"Với công việc/email dùng giới từ 'on': 'catch up on everything / emails'."` | `"Thiếu giới từ 'on': 'catch up on my emails / on everything'."` | Đi cùng dòng trên. | LDOCE: catch up |
| 51 | Thấp | core-u8-l1 | microGrammar.title | `với “have a blast” & thì` | `với “have an amazing time” & thì` | “Have a blast” nêu ở tiêu đề nhưng cả bài không dạy. | Biên tập |
| 52 | Trung bình | core-u8-l1 | microGrammar.rule | `'breath-taking'` | `'breathtaking'` | Chính tả: viết liền. | LDOCE: breathtaking |
| 53 | Thấp | core-u8-l1<br>“We had an amazing time there.” | cloze.explain | `= Tôi là người rất hài hước!` | `= Tôi là người rất thú vị!` | “Fun” là vui, thú vị; “hài hước” là “funny”. | Biên tập |
| 54 | Thấp | core-u8-l1<br>“We had an amazing time there.” | vietlish.why | `nghĩa là 'Chúng tôi hài hước'` | `nghĩa là 'Chúng tôi là những người thú vị'` | Như trên. | Biên tập |
| 55 | Thấp | core-u8-l1<br>“The best part was the local street food.” | cloze.distractors | `["Most good thing", "Best of part", "The better part"]` | `["Most good thing", "Best of part", "The most best part"]` | “The better part was…” đúng ngữ pháp. | Biên tập |
| 56 | Thấp | core-u8-l2 | microGrammar.rule | `'From my experience…'` | `'In my experience…'` | “In my experience” là cụm cố định được từ điển ghi. “From my experience” không sai, nhưng nên dạy dạng chuẩn hơn. Bốn dòng dưới đổi cùng nhau. | LDOCE: experience |
| 57 | Thấp | core-u8-l2<br>“From my experience, practicing daily works best.” | ipa | `/frəm maɪ ɪkˈspɪriəns` | `/ɪn maɪ ɪkˈspɪriəns` | Như trên. | LDOCE: experience |
| 58 | Thấp | core-u8-l2<br>“From my experience, practicing daily works best.” | chunks | `["From my experience,", "practicing daily", "works best."]` | `["In my experience,", "practicing daily", "works best."]` | Như trên. | LDOCE: experience |
| 59 | Thấp | core-u8-l2 | phrases[2].en | `"From my experience, practicing daily works best."` | `"In my experience, practicing daily works best."` | Như trên. | LDOCE: experience |
| 60 | Thấp | core-u8-l2 | dialogue 3B | `Exactly! From my experience, practicing daily` | `Exactly! In my experience, practicing daily` | Như trên. | LDOCE: experience |
| 61 | Thấp | core-u8-l3<br>“Can we take a rain check?” | pronunciationTip | `(thành ngữ siêu tự nhiên với bạn bè/đồng nghiệp!)` | `(thành ngữ thân mật, chủ yếu trong tiếng Anh Mỹ)` | Người học nên biết đây là cách nói Mỹ. | Biên tập |
| 62 | Trung bình | core-u8-l3 | tip | `Hoàn thành Unit 8 là bạn đã vững toàn bộ khung giao tiếp A1 → A2+! Bước tiếp theo tuyệt vời nhất là chuyển sang lộ trình Chuyên ngành hoặc Cầu nối B1+ & IELTS Speaking.` | `Hoàn thành Unit 8 nghĩa là bạn đã đi hết các tình huống A1 → A2+ của lộ trình này. Bài nào còn dưới 60% thì ôn lại trước, rồi chọn lộ trình nghề nghiệp, du lịch hoặc IELTS Speaking.` | Học xong 24 bài không đồng nghĩa với “vững toàn bộ” A2+. | Biên tập |

#### `src/data/curriculum/pronunciation.ts` (12)

| # | Mức | Bài / mục | Trường | Đang ghi | Thay bằng | Lý do | Nguồn |
|---|---|---|---|---|---|---|---|
| 63 | Cao | thông tin lộ trình | subtitle | `"Nền âm chuẩn cho người Việt trong 1 tuần"` | `"6 bài nền về âm, trọng âm và ngữ điệu"` | Không có căn cứ cho mốc một tuần. | CEFR CV 2020 (thang âm vị) |
| 64 | Cao | thông tin lộ trình | desc | `Khắc phục 6 điểm nghẽn lớn nhất khiến người Việt nghe không ra và nói người bản xứ không hiểu: âm cuối` | `Tập những điểm dễ khiến người Việt bị nghe nhầm: âm cuối` | Nói 6 điểm nhưng chỉ liệt kê 5; “lớn nhất” không có nguồn. | Biên tập |
| 65 | Trung bình | pron-u1-l1 | tip | `"Mẹo vàng cho người Việt: khi luyện câu mới, hãy phóng đại nhẹ âm cuối /s, z, t, d, k, p/ trong 1 tuần đầu — sau đó nói tốc độ thường âm cuối sẽ tự động chuẩn và sắc nét."` | `"Khi luyện câu mới, đọc chậm và đọc đủ âm cuối /s, z, t, d, k, p/, rồi nói lại ở tốc độ thường. Đừng thêm âm 'ơ' phía sau: 'like' chứ không phải 'lai-cơ'."` | Không có gì “tự động chuẩn” sau 1 tuần; cảnh báo thêm nguyên âm hữu ích hơn. | Biên tập |
| 66 | Thấp | pron-u1-l3 | microGrammar.title | `"Bí mật số 1 của giọng bản xứ: Âm Schwa /ə/"` | `"Âm Schwa /ə/: âm tiết không nhấn thì đọc nhẹ"` | Mục tiêu là dễ hiểu, không phải giọng bản xứ. | CEFR CV 2020, tr. 133–135 |
| 67 | Thấp | pron-u1-l3 | microGrammar.rule | `các âm còn lại đọc cực nhẹ thành /ə/ (như 'ơ' lướt).` | `các âm còn lại đọc nhẹ và ngắn, nhiều khi thành /ə/ (như 'ơ' lướt).` | Âm không nhấn không phải lúc nào cũng thành /ə/. | Biên tập |
| 68 | Thấp | pron-u1-l3 | tip | `"Quy tắc vàng dễ nhớ nhất về trọng âm: mọi từ đuôi -tion / -sion (conversation, information, decision) LUÔN nhấn ngay trước đuôi đó!"` | `"Quy tắc dễ nhớ: từ đuôi -tion / -sion (conversation, information, decision) hầu hết nhấn ngay trước đuôi đó. Một từ hay gặp ngoài quy tắc là 'television': nhiều người nhấn âm đầu."` | “Luôn” là quá: từ điển ghi “television” có hai cách nhấn, cách đầu nhấn âm đầu. | LDOCE: television |
| 69 | Trung bình | pron-u1-l3<br>“I'm a photographer.” | cloze.target | `target: "a"` | `target: "a photographer"` | Đích “a” quá ngắn và xuất hiện hai lần trong câu. | Biên tập |
| 70 | Trung bình | pron-u1-l3<br>“I'm a photographer.” | cloze.distractors | `["an", "the", "one"]` | `["photographer", "an photographer", "a photography"]` | “I'm the photographer” là câu đúng. | Biên tập |
| 71 | Trung bình | pron-u2-l2<br>“Not at all. Go right ahead.” | pronunciationTip | `Nhớ trả lời 'Not at all' (= Không phiền)` | `'Go right ahead' là CHO PHÉP người khác làm. Nhớ trả lời 'Not at all' (= Không phiền)` | “Go right ahead” không hợp khi chính mình được nhờ làm việc gì. | Biên tập |
| 72 | Thấp | pron-u2-l2<br>“No worries, happy to help!” | cloze.explain | `tự nhiên và ấm áp hơn hẳn 'You're welcome' lặp lại mãi.` | `là một lựa chọn thân thiện bên cạnh 'You're welcome'.` | “You're welcome” hoàn toàn tự nhiên. | Biên tập |
| 73 | Trung bình | pron-u2-l3 | tip | `thay vì im lặng hay 'ờm...' sẽ lập tức tăng mạnh điểm Fluency!` | `để có thêm vài giây suy nghĩ thay vì im lặng. Dùng vừa phải, đừng lặp ở mọi câu.` | Không cụm từ nào “lập tức tăng mạnh điểm”; band tính theo cả bài thi. | IELTS Band Descriptors 2025 |
| 74 | Thấp | pron-u2 | unit title | `title: "Nghe & nói tự nhiên như bản xứ"` | `title: "Nghe & nói liền mạch, dễ hiểu"` | Chuẩn hiện nay là nói dễ hiểu, không phải giống người bản xứ. | CEFR CV 2020, tr. 133–135 |

#### `src/data/curriculum/ielts.ts` (30)

| # | Mức | Bài / mục | Trường | Đang ghi | Thay bằng | Lý do | Nguồn |
|---|---|---|---|---|---|---|---|
| 75 | Cao | thông tin lộ trình | audience | `đang chuẩn bị thi IELTS Speaking 6.5–7.5+.` | `đang chuẩn bị phần Speaking của IELTS.` | Hứa khoảng điểm mà app không có số liệu để chứng minh. | IELTS Band Descriptors 2025 |
| 76 | Cao | ielts-u2 | unit title | `Lập luận & Ngôn ngữ nâng Band (Part 3)` | `Lập luận & nêu quan điểm (Part 3)` | Band được chấm trung bình trên cả bài thi, không gắn cho từng cụm từ. | IELTS Band Descriptors 2025 |
| 77 | Thấp | ielts-u1-l1 | tip | `độ dài đẹp nhất là 3–4 câu (~20–30 giây)` | `trả lời khoảng 2–4 câu là vừa` | Trang chính thức chỉ cho biết Part 1 dài 4–5 phút, không có con số “20–30 giây”. | ielts.org, Speaking format |
| 78 | Cao | ielts-u1-l1 | cloze.explain | `là cụm tự nhiên Band 7+ thay cho` | `là cụm tự nhiên thay cho` | Band được chấm trung bình trên cả bài thi, không gắn cho từng cụm từ. | IELTS Band Descriptors 2025 |
| 79 | Cao | ielts-u1-l1 | cloze.explain | `, Band 7.5 Lexical Resource)` | `)` | Band được chấm trung bình trên cả bài thi, không gắn cho từng cụm từ. | IELTS Band Descriptors 2025 |
| 80 | Trung bình | ielts-u1-l1<br>“To give you an example, I go jogging every morning.” | pronunciationTip | `cụm mở ví dụ tự nhiên hơn hẳn 'For example' cứng nhắc.` | `cụm mở ví dụ, dùng xen kẽ với 'For example' cho đỡ lặp.` | “For example” không cứng nhắc. | Biên tập |
| 81 | Trung bình | ielts-u1-l1 | dialogue 3B (en) | `"To give you an example, I go jogging every Sunday morning with a local club."` | `"Mostly with others. I go jogging every Sunday morning with a local club."` | Được hỏi chạy một mình hay cùng người khác mà đáp “To give you an example” là lạc câu hỏi. | Biên tập |
| 82 | Trung bình | ielts-u1-l1 | dialogue 3B (vi) | `"Lấy ví dụ nhé, sáng Chủ nhật nào mình cũng chạy cùng một câu lạc bộ gần nhà."` | `"Chủ yếu là cùng mọi người. Sáng Chủ nhật nào mình cũng chạy với một câu lạc bộ gần nhà."` | Như trên. | Biên tập |
| 83 | Cao | ielts-u1-l2 | microGrammar.title | `"Kỹ năng vàng Band 7+: Circumlocution (Nói vòng)"` | `"Quên từ thì nói vòng (circumlocution)"` | Band được chấm trung bình trên cả bài thi, không gắn cho từng cụm từ. | IELTS Band Descriptors 2025 |
| 84 | Cao | ielts-u1-l2 | microGrammar.rule | `Ngay cả thí sinh Band 8.0 cũng có lúc quên từ!` | `Ai cũng có lúc quên từ.` | Band được chấm trung bình trên cả bài thi, không gắn cho từng cụm từ. | IELTS Band Descriptors 2025 |
| 85 | Trung bình | ielts-u1-l2 | dialogue 5B (en) | `"In other words, it saves time and keeps the food healthy."` | `"Mainly because it saves time. In other words, I can have dinner ready in fifteen minutes."` | “In other words” phải diễn đạt lại một ý vừa nói; câu cũ trả lời “vì sao” mà không có ý trước đó. | Biên tập |
| 86 | Trung bình | ielts-u1-l2 | dialogue 5B (vi) | `"Nói cách khác, nó tiết kiệm thời gian mà đồ ăn vẫn lành mạnh."` | `"Chủ yếu vì nó tiết kiệm thời gian. Nói cách khác, mười lăm phút là mình có bữa tối."` | Như trên. | Biên tập |
| 87 | Trung bình | ielts-u1-l3 | tip | `bạn sẽ nói trơn tru đủ 2 phút!` | `bài nói sẽ có thứ tự và dễ kéo dài hơn.` | Không ai bảo đảm được nói trơn tru đủ 2 phút nhờ 4 cụm từ. | Biên tập |
| 88 | Cao | ielts-u2-l1 | microGrammar.title | `"Hedging — Chìa khóa phân biệt Band 6.0 và Band 7.5+"` | `"Hedging: nói giảm mức độ khẳng định"` | Band được chấm trung bình trên cả bài thi, không gắn cho từng cụm từ. | IELTS Band Descriptors 2025 |
| 89 | Cao | ielts-u2-l1 | tip | `hedging để đạt Band 7.5+!` | `hedging để ý kiến có chừng mực hơn.` | Band được chấm trung bình trên cả bài thi, không gắn cho từng cụm từ. | IELTS Band Descriptors 2025 |
| 90 | Trung bình | ielts-u2-l1<br>“I tend to think that balance is key.” | cloze.distractors | `["intend to", "trend to", "want to"]` | `["intend to", "trend to", "tend"]` | “I want to think that balance is key” là câu đúng. | Biên tập |
| 91 | Thấp | ielts-u2-l1 | vietlish.why | `Lỗi kinh điển số 1 của học viên Việt Nam!` | `Lỗi rất hay gặp!` | Không có số liệu xếp hạng. | Biên tập |
| 92 | Trung bình | ielts-u2-l1<br>“It largely depends on the individual.” | pronunciationTip | `nâng thẳng cấp độ diễn đạt từ A2 lên B2.` | `giúp ý chính xác hơn: 'phần lớn phụ thuộc vào…'.` | Một trạng từ không đổi được trình độ. | CEFR CV 2020 |
| 93 | Cao | ielts-u2-l2 | microGrammar.rule | `tạo ra câu phức tự nhiên chuẩn Band 7.5.` | `tạo ra một câu phức tự nhiên.` | Band được chấm trung bình trên cả bài thi, không gắn cho từng cụm từ. | IELTS Band Descriptors 2025 |
| 94 | Thấp | ielts-u2-l2 | tip | `đây là lỗi cực phổ biến của thí sinh Châu Á khi đi thi IELTS!` | `hai từ này rất dễ lẫn khi nói nhanh.` | Khái quát về “thí sinh Châu Á” không có nguồn. | Biên tập |
| 95 | Trung bình | ielts-u2-l2<br>“People used to communicate face to face much more.” | cloze.distractors | `["use to", "were used to", "usually"]` | `["use to", "were used to", "used"]` | “People usually communicate…” đúng ngữ pháp. | Biên tập |
| 96 | Cao | ielts-u2-l2<br>“Whereas nowadays, most people rely on messaging apps.” | vi | `"Trong khi ngày nay, hầu hết mọi người đều dựa vào ứng dụng nhắn tin."` | `"Bố mẹ mình ngày trước viết thư, còn mình thì dùng ứng dụng nhắn tin."` | Đi cùng dòng phrases[1].en bên dưới. | Biên tập |
| 97 | Cao | ielts-u2-l2<br>“Whereas nowadays, most people rely on messaging apps.” | ipa | `"/werˈæz ˈnaʊədeɪz moʊst ˈpiːpl rɪˈlaɪ ɒn ˈmesɪdʒɪŋ æps/"` | `"/maɪ ˈperənts roʊt ˈletərz werˈæz aɪ rɪˈlaɪ ɑːn ˈmesɪdʒɪŋ æps/"` | Như trên. | Biên tập |
| 98 | Cao | ielts-u2-l2<br>“Whereas nowadays, most people rely on messaging apps.” | chunks | `["Whereas nowadays,", "most people rely on", "messaging apps."]` | `["My parents wrote letters,", "whereas I rely on", "messaging apps."]` | Như trên. | Biên tập |
| 99 | Cao | ielts-u2-l2<br>“Whereas nowadays, most people rely on messaging apps.” | pronunciationTip | `là từ nối so sánh tương phản cực kỳ học thuật mà vẫn tự nhiên khi nói.` | `nối hai vế trái ngược trong CÙNG một câu, không đứng riêng một vế.` | Như trên. | Biên tập |
| 100 | Cao | ielts-u2-l2 | phrases[1].en | `en: "Whereas nowadays, most people rely on messaging apps."` | `en: "My parents wrote letters, whereas I rely on messaging apps."` | Câu cũ là mảnh câu: “whereas” cần hai vế. Người học thuộc lòng câu này sẽ nói sai. | Biên tập |
| 101 | Cao | ielts-u2-l3 | goal | ` bằng collocation tự nhiên Band 7+.` | ` bằng cụm từ tự nhiên.` | Band được chấm trung bình trên cả bài thi, không gắn cho từng cụm từ. | IELTS Band Descriptors 2025 |
| 102 | Trung bình | ielts-u2-l3<br>“One practical solution would be to improve public transport.” | cloze.distractors | `["practice solve", "real solving", "good answer"]` | `["practice solve", "real solving", "practical solve"]` | “One good answer would be to…” đúng và hợp nghĩa. | Biên tập |
| 103 | Trung bình | ielts-u2-l3 | dialogue.gist | `Đầu tư công viên, cải thiện giao thông công cộng và có nỗ lực chung` | `Cải thiện giao thông công cộng và có nỗ lực chung` | Hội thoại không hề nhắc tới công viên. | Biên tập |
| 132 | Cao | ielts-u2-l1 | aiMission.checklist | `Dùng 1 collocation nâng Band (` | `Dùng 1 cụm từ tự nhiên (` | Band được chấm trung bình trên cả bài thi, không gắn cho từng cụm từ. | IELTS Band Descriptors 2025 |

#### `src/data/curriculum/ielts-extra.ts` (19)

| # | Mức | Bài / mục | Trường | Đang ghi | Thay bằng | Lý do | Nguồn |
|---|---|---|---|---|---|---|---|
| 104 | Trung bình | ielts-u3 | unit desc | `3 nhóm đề thi gặp nhiều nhất` | `3 nhóm đề quen thuộc` | Không có thống kê đề thi để nói “gặp nhiều nhất”. | Biên tập |
| 105 | Cao | ielts-u3-l1 | goal | ` bằng collocation tự nhiên Band 7+.` | ` bằng cụm từ tự nhiên.` | Band được chấm trung bình trên cả bài thi, không gắn cho từng cụm từ. | IELTS Band Descriptors 2025 |
| 106 | Trung bình | ielts-u3-l2 | tip | `"Mẹo phát âm ăn điểm: 'hustle' và 'bustle' đều câm chữ 't' — đọc mượt /ˈhʌsəl ən ˈbʌsəl/ giám khảo sẽ đánh giá rất cao độ tự nhiên."` | `"Chữ 't' trong 'hustle' và 'bustle' câm: đọc /ˈhʌsəl ən ˈbʌsəl/."` | Không ai biết giám khảo sẽ “đánh giá rất cao” một từ. | IELTS Band Descriptors 2025 |
| 107 | Cao | ielts-u3-l2 | cloze.explain | ` — cụm Band 7.5 cực tự nhiên.` | `.` | Band được chấm trung bình trên cả bài thi, không gắn cho từng cụm từ. | IELTS Band Descriptors 2025 |
| 108 | Cao | ielts-u3-l2 | cloze.explain | `Thành ngữ chuẩn Band 7+: ` | `Cụm cố định: ` | Band được chấm trung bình trên cả bài thi, không gắn cho từng cụm từ. | IELTS Band Descriptors 2025 |
| 109 | Cao | ielts-u3-l2<br>“Every visit leaves me feeling completely recharged.” | cloze.distractors | `["recharging", "recharge", "charged up"]` | `["recharging", "recharge", "recharges"]` | “Feeling completely charged up” đúng và gần nghĩa. | Biên tập |
| 110 | Cao | ielts-u3-l3 | cloze.explain | `Thành ngữ Band 7+: ` | `Thành ngữ: ` | Band được chấm trung bình trên cả bài thi, không gắn cho từng cụm từ. | IELTS Band Descriptors 2025 |
| 111 | Trung bình | ielts-u3-l3 | tip | `dùng được cho MỌI đề Part 2 về` | `dùng được cho nhiều đề Part 2 về` | Học thuộc một bộ cho mọi đề đi ngược thang chấm (câu học thuộc chỉ thấy ở band thấp). | IELTS Band Descriptors 2025 |
| 112 | Cao | ielts-u4-l1 | goal | ` (Band 7.5+).` | `.` | Band được chấm trung bình trên cả bài thi, không gắn cho từng cụm từ. | IELTS Band Descriptors 2025 |
| 113 | Trung bình | ielts-u4-l1 | tip | `để ăn trọn điểm ngữ pháp tương lai.` | `để nói rõ mức độ chắc chắn.` | Band được chấm trung bình trên cả bài thi, không gắn cho từng cụm từ. | IELTS Band Descriptors 2025 |
| 114 | Cao | ielts-u4-l2 | tip | `Khi muốn ăn điểm Band 7.5+, hãy nhớ chuỗi 3 nhịp vàng ở Part 3:` | `Để cân hai mặt của một vấn đề ở Part 3, thử chuỗi 3 nhịp:` | Band được chấm trung bình trên cả bài thi, không gắn cho từng cụm từ. | IELTS Band Descriptors 2025 |
| 115 | Cao | ielts-u4-l2 | cloze.explain | `Collocation Band 7.5+: ` | `Cụm cố định: ` | Band được chấm trung bình trên cả bài thi, không gắn cho từng cụm từ. | IELTS Band Descriptors 2025 |
| 116 | Trung bình | ielts-u4-l2<br>“While it's true that living abroad is costly, it broadens your horizons.” | cloze.distractors | `["opens your skies", "widens your views", "grows your eyes"]` | `["opens your skies", "broads your horizons", "grows your eyes"]` | “Widens your views” hiểu được và gần nghĩa. | Biên tập |
| 117 | Trung bình | ielts-u4-l3<br>“That's an intriguing question — let me think for a second.” | cloze.distractors | `["boring", "confused", "sleepy"]` | `["intrigued", "interested", "annoyed"]` | Trước chỗ trống là “an” nên cả ba phương án cũ bị loại ngay mà không cần biết nghĩa. | Biên tập |
| 118 | Cao | ielts-u4-l3 | cloze.explain | `Thành ngữ Band 8 giúp mua 2 giây suy nghĩ cực tự nhiên khi gặp câu hỏi bất ngờ.` | `Thành ngữ giúp bạn có thêm vài giây suy nghĩ khi gặp câu hỏi bất ngờ.` | Band được chấm trung bình trên cả bài thi, không gắn cho từng cụm từ. | IELTS Band Descriptors 2025 |
| 119 | Trung bình | ielts-u4-l3 | dialogue 3B (en) | `"Not really. To put it another way, quality matters more than quantity when building speaking habits."` | `"Not really, because you forget a lot in between. To put it another way, a little every day beats one long session."` | “To put it another way” phải nói lại ý trước; câu cũ đổi sang ý khác. | Biên tập |
| 120 | Trung bình | ielts-u4-l3 | dialogue 3B (vi) | `"Không hẳn. Nói cách khác thì chất lượng quan trọng hơn số lượng khi xây dựng thói quen nói."` | `"Không hẳn, vì giữa các buổi bạn quên khá nhiều. Nói cách khác, mỗi ngày một chút vẫn hơn một buổi học dài."` | Như trên. | Biên tập |
| 121 | Trung bình | ielts-u4-l3 | dialogue.gist | `Sự kiên trì luyện tập đều đặn và chất lượng học tập mỗi ngày` | `Luyện tập đều đặn, mỗi ngày một chút` | Khớp với câu thoại đã sửa. | Biên tập |
| 122 | Cao | ielts-u4-l3 | aiMission.scenario | `và chấm phản hồi Band dự kiến cuối phiên.` | `và góp ý theo 4 tiêu chí chấm. Mức band nêu cuối phiên chỉ là ước lượng của AI, không phải điểm thi.` | AI không phải giám khảo được chứng nhận; phải nói rõ là ước lượng. | IELTS Band Descriptors 2025 |

#### `src/lib/guest-trial.ts` (2)

| # | Mức | Bài / mục | Trường | Đang ghi | Thay bằng | Lý do | Nguồn |
|---|---|---|---|---|---|---|---|
| 123 | Cao | (toàn file) | vietlishWhy | `dùng 'really into' và 'helps me unwind' chuẩn Band 7+.` | `dùng 'really into' và 'helps me unwind'.` | Band được chấm trung bình trên cả bài thi, không gắn cho từng cụm từ. | IELTS Band Descriptors 2025 |
| 124 | Thấp | (toàn file) | vietlishWhy | `tự nhiên và lịch sự chuẩn bản xứ.` | `tự nhiên và lịch sự.` | Mục tiêu là dễ hiểu, lịch sự; không phải “chuẩn bản xứ”. | CEFR CV 2020 |

#### `src/lib/tutor.ts` (4)

| # | Mức | Bài / mục | Trường | Đang ghi | Thay bằng | Lý do | Nguồn |
|---|---|---|---|---|---|---|---|
| 125 | Cao | (toàn file) | prompt BASE | `trợ lý học tiếng Anh giao tiếp chuẩn sư phạm IELTS 8.0 của ứng dụng Sonevo` | `trợ lý học tiếng Anh giao tiếp của ứng dụng Sonevo` | IELTS không có “chuẩn sư phạm 8.0”. | IELTS Band Descriptors 2025 |
| 126 | Cao | (toàn file) | prompt IELTS | `HUẤN LUYỆN VIÊN IELTS SPEAKING (Chuẩn Band 8.0 cho người Việt).` | `LUYỆN IELTS SPEAKING cho người Việt. Chỉ góp ý theo 4 tiêu chí chấm công khai; nếu người học hỏi điểm, nói rõ đó là ước lượng, không phải điểm thi.` | Như trên. | IELTS Band Descriptors 2025 |
| 127 | Cao | (toàn file) | prompt IELTS | `**Nâng cấp +1 Band:**` | `**Từ vựng nên thử:**` | Band được chấm trung bình trên cả bài thi, không gắn cho từng cụm từ. | IELTS Band Descriptors 2025 |
| 128 | Cao | (toàn file) | prompt IELTS | `viết lại ngắn gọn câu của người học ở mức +1 Band.` | `viết lại ngắn gọn câu của người học, giữ nguyên ý.` | Band được chấm trung bình trên cả bài thi, không gắn cho từng cụm từ. | IELTS Band Descriptors 2025 |

#### `src/components/app/Onboarding.tsx` (2)

| # | Mức | Bài / mục | Trường | Đang ghi | Thay bằng | Lý do | Nguồn |
|---|---|---|---|---|---|---|---|
| 129 | Trung bình | (toàn file) | desc | `muốn học chuyên ngành hoặc nâng Band` | `muốn học theo nghề hoặc luyện IELTS Speaking` | Hứa “nâng Band” không có căn cứ. | IELTS Band Descriptors 2025 |
| 134 | Cao | (toàn file) | mô tả kết quả | `Bắt đầu bằng 1 tuần Gỡ gốc Phát âm giúp bạn hết rụng âm cuối và nghe tốt hơn hẳn.` | `Bắt đầu bằng những câu ngắn hay dùng nhất, xen kẽ vài bài phát âm.` | Không có căn cứ để hứa “hết rụng âm cuối” sau một tuần. | Biên tập |

#### `src/components/learn/GuestPlacementDialog.tsx` (1)

| # | Mức | Bài / mục | Trường | Đang ghi | Thay bằng | Lý do | Nguồn |
|---|---|---|---|---|---|---|---|
| 130 | Trung bình | (toàn file) | desc | `Mở ý A.R.E.A, nâng Band` | `Luyện trả lời Part 1, 2, 3` | Như trên. | IELTS Band Descriptors 2025 |

#### `src/components/talk/ExerciseRunner.tsx` (1)

| # | Mức | Bài / mục | Trường | Đang ghi | Thay bằng | Lý do | Nguồn |
|---|---|---|---|---|---|---|---|
| 131 | Thấp | (toàn file) | label | `Chọn cách nói tự nhiên chuẩn bản xứ` | `Chọn cách nói tự nhiên` | Bỏ mốc “bản xứ”. | CEFR CV 2020 |

#### `src/lib/speaking-eval.ts` (1)

| # | Mức | Bài / mục | Trường | Đang ghi | Thay bằng | Lý do | Nguồn |
|---|---|---|---|---|---|---|---|
| 133 | Cao | (toàn file) | prompt | `razor-sharp IELTS 8.5 English speaking & pronunciation coach` | `precise English speaking & pronunciation coach` | AI không có chứng chỉ hay điểm IELTS. | IELTS Band Descriptors 2025 |

#### `src/lib/placement.ts` (2)

| # | Mức | Bài / mục | Trường | Đang ghi | Thay bằng | Lý do | Nguồn |
|---|---|---|---|---|---|---|---|
| 135 | Cao | (toàn file) | summary | `Bắt đầu bằng 1 tuần Gỡ gốc Phát âm sẽ giúp bạn bật lên rất nhanh!` | `Nên học xen vài bài phát âm và nối âm trong lúc đi tiếp.` | Như trên. | Biên tập |
| 136 | Cao | (toàn file) | summary | `Nên xây nền âm chuẩn (âm cuối, nối âm) trước trong 1 tuần với lộ trình Gỡ gốc Phát âm rồi sang Giao tiếp cơ bản.` | `Bạn nên bắt đầu từ Chặng 1: những câu ngắn hay dùng nhất, xen kẽ vài bài phát âm.` | Như trên. | Biên tập |

#### `src/data/curriculum/banking.ts` (2)

| # | Mức | Bài / mục | Trường | Đang ghi | Thay bằng | Lý do | Nguồn |
|---|---|---|---|---|---|---|---|
| 137 | Cao | bank-u1-l2<br>“I'd like to transfer money to this account.” | cloze.distractors | `["move", "send out to", "switch"]` | `["transport", "send out to", "translate"]` | “Move money to this account” đúng và cùng nghĩa. | Biên tập |
| 138 | Trung bình | bank-u2-l3<br>“The minimum deposit is ten million dong.” | cloze.distractors | `["smallest", "fewest", "bottom"]` | `["least", "fewest", "bottom"]` | “The smallest deposit is…” đúng ngữ pháp. | Biên tập |

#### `src/data/curriculum/tech.ts` (9)

| # | Mức | Bài / mục | Trường | Đang ghi | Thay bằng | Lý do | Nguồn |
|---|---|---|---|---|---|---|---|
| 139 | Trung bình | tech-u1-l1<br>“Today, I'm going to work on the payment feature.” | vietlish.wrong | `"Today, I will make the payment feature."` | `"Today, I going to work the payment feature."` | Câu cũ đúng ngữ pháp, không phải lỗi. | Biên tập |
| 140 | Trung bình | tech-u1-l1<br>“Today, I'm going to work on the payment feature.” | vietlish.why | `"Trong team Agile/IT quốc tế, dùng 'I'm going to work on…' tự nhiên hơn nhiều so với 'make a feature'."` | `"Thiếu 'am' trước 'going to' và thiếu 'on' sau 'work': 'I'm going to work on…'."` | Đi cùng dòng trên. | Biên tập |
| 141 | Thấp | tech-u1-l1 | vietlish.why | `Lỗi kinh điển số 1 của dân văn phòng Việt:` | `Lỗi rất hay gặp:` | Không có số liệu xếp hạng. | Biên tập |
| 142 | Cao | tech-u1-l2<br>“I found a bug on the checkout page.” | cloze.distractors | `["in", "at", "into"]` | `["to", "onto", "into"]` | “A bug in the checkout page” đúng, dân kỹ thuật dùng thường xuyên. | Biên tập |
| 143 | Trung bình | tech-u1-l2<br>“The app crashes when I click this button.” | vi | `"Ứng dụng bị treo khi tôi bấm nút này."` | `"Ứng dụng bị sập khi tôi bấm nút này."` | “Crash” là phần mềm đột ngột ngừng chạy (sập, văng); “treo” thường là “freeze”. Lẫn hai từ làm sai báo cáo lỗi. | LDOCE: crash |
| 144 | Trung bình | tech-u1-l2 | dialogue 2A (vi) | `"Ứng dụng bị treo khi tôi bấm nút Thanh toán."` | `"Ứng dụng bị sập khi tôi bấm nút Thanh toán."` | Như trên. | Biên tập |
| 145 | Trung bình | tech-u1-l3<br>“We'll take note and update it in the next sprint.” | cloze.distractors | `["make note of it", "write down to", "do a note"]` | `["make a notice", "write down to", "do a note"]` | “We'll make note of it and update it” đúng. | Biên tập |
| 146 | Thấp | tech-u2-l1<br>“We should leave some buffer for testing.” | cloze.distractors | `["free space", "spare hour", "backup time of"]` | `["bumper", "spare hour", "backup time of"]` | “Leave some free space for testing” đúng ngữ pháp. | Biên tập |
| 147 | Trung bình | tech-u2-l2<br>“Overall, the implementation looks very clean.” | cloze.distractors | `["implement", "coding", "doing work"]` | `["implement", "implementing", "doing work"]` | “The coding looks very clean” vẫn nói được. | Biên tập |

#### `src/data/curriculum/travel.ts` (11)

| # | Mức | Bài / mục | Trường | Đang ghi | Thay bằng | Lý do | Nguồn |
|---|---|---|---|---|---|---|---|
| 148 | Thấp | travel-u1-l1 | goal | `chọn ghế và trả lời câu hỏi ở cửa an ninh.` | `chọn ghế và nghe đúng cửa lên máy bay.` | Bài không dạy câu hỏi an ninh nào. | Biên tập |
| 149 | Thấp | travel-u1-l1<br>“Your flight boards at gate twelve.” | vi | `"Chuyến bay của anh/chị lên máy bay ở cửa số 12."` | `"Chuyến bay của anh/chị mời khách lên máy bay ở cửa số 12."` | “Chuyến bay lên máy bay” là câu tiếng Việt vô lý. | Biên tập |
| 150 | Thấp | travel-u1-l1 | grammarId | `grammarId: "countable-uncountable"` | `grammarId: "prepositions-time-place"` | Bài nói về “on time / in time” (giới từ), không phải danh từ đếm được. | Biên tập |
| 151 | Trung bình | travel-u1-l2<br>“I have a reservation under the name Nguyen.” | ipa | `ˈʌndər ðə neɪm/` | `ˈʌndər ðə neɪm nəˈwɪn/` | Phiên âm thiếu từ cuối “Nguyen”. | Biên tập |
| 152 | Trung bình | travel-u1-l2<br>“I have a reservation under the name Nguyen.” | cloze.distractors | `["in the name", "by name", "with the name of"]` | `["at the name", "by name", "with the name of"]` | “In the name (of)” cũng dùng khi đặt chỗ. | Biên tập |
| 153 | Trung bình | travel-u1-l3<br>“Is there a student discount?” | cloze.distractors | `["Have", "Does it have", "Are there"]` | `["Have", "Is it have", "Are there"]` | “Does it have a student discount?” là câu đúng. | Biên tập |
| 154 | Trung bình | travel-u1-l3<br>“Is there a student discount?” | vietlish.why | `Không mở đầu câu hỏi bằng 'Have…' — phải dùng` | `Câu hỏi này thiếu chủ ngữ và trợ động từ. Dùng` | “Have you got…?” vẫn mở đầu bằng “Have”. | Biên tập |
| 155 | Cao | travel-u2-l1 | tip | `"Khi bị delay trên 2–3 tiếng ở sân bay quốc tế, đừng ngại hỏi lịch sự: 'Does the airline provide a meal voucher?' — đây là quyền lợi tiêu chuẩn của hành khách."` | `"Khi chuyến bay trễ lâu, cứ lịch sự hỏi: 'Does the airline provide a meal voucher?' Có được hay không tùy luật nơi bay và quy định của hãng, nên hỏi tại quầy."` | Không phải quyền lợi chung ở mọi nơi. Ví dụ ở EU, mốc giờ có suất ăn là 2, 3 hoặc 4 tiếng tùy quãng đường. | europa.eu, Air passenger rights |
| 156 | Trung bình | travel-u2-l2 | dialogue 5B (en) | `"We've located it — it's coming on the next flight. Where are you staying?"` | `"We haven't located it yet, but we're looking for it. Where are you staying?"` | Câu sau khách nói “once it's found” (khi tìm thấy), nên nhân viên không thể vừa báo đã tìm thấy. | Biên tập |
| 157 | Trung bình | travel-u2-l2 | dialogue 5B (vi) | `"Chúng tôi định vị được rồi — nó sẽ đến trên chuyến sau. Anh/chị ở đâu ạ?"` | `"Chúng tôi chưa tìm thấy, nhưng đang tìm giúp anh/chị. Anh/chị ở đâu ạ?"` | Như trên. | Biên tập |
| 158 | Trung bình | travel-u2-l3 | microGrammar.rule | `có tỷ lệ được đồng ý cao nhất!` | `nghe lịch sự và dễ được giúp hơn.` | Không có số liệu về tỷ lệ. | Biên tập |

#### `src/data/curriculum/office.ts` (10)

| # | Mức | Bài / mục | Trường | Đang ghi | Thay bằng | Lý do | Nguồn |
|---|---|---|---|---|---|---|---|
| 159 | Trung bình | thông tin lộ trình | levels | `levels: "A2 → B2"` | `levels: "B1 → B2"` | Cả 6 bài đều từ B1 trở lên; ghi A2 khiến người mới vào nhầm. | Đếm từ mã nguồn |
| 160 | Cao | office-u1-l1<br>“Tell me a little about yourself.” | pronunciationTip | `Câu mở màn 99% buổi phỏng vấn` | `Câu mở màn rất hay gặp khi phỏng vấn` | Con số 99% không có nguồn. | Biên tập |
| 161 | Trung bình | office-u1-l1<br>“Tell me a little about yourself.” | cloze.distractors | `["about you", "for yourself", "of yourself"]` | `["about your", "for yourself", "of yourself"]` | “Tell me a little about you” có người dùng. | Biên tập |
| 162 | Thấp | office-u1-l1 | microGrammar.rule | `KHÔNG bao giờ thêm '-s' vào 'experience': 'three years of experience in marketing' (KHÔNG nói 'experiences').` | `không thêm '-s' vào 'experience': 'three years of experience in marketing'. ('Experiences' chỉ dùng khi kể những trải nghiệm cụ thể.)` | “Experience” có nghĩa đếm được là trải nghiệm. | LDOCE: experience |
| 163 | Thấp | office-u1-l2<br>“I agree with you.” | cloze.explain | `Lỗi phổ biến nhất của người Việt:` | `Lỗi rất hay gặp:` | Không có số liệu xếp hạng. | Biên tập |
| 164 | Trung bình | office-u1-l3<br>“Thanks for getting back to me.” | cloze.distractors | `["get back", "replying back", "coming back"]` | `["get back", "returning back", "turning back"]` | “Thanks for replying back to me” nhiều người dùng; “coming back to me” hiểu được. | Biên tập |
| 165 | Trung bình | office-u1-l3<br>“Thanks for getting back to me.” | cloze.explain | `; không dùng thừa 'reply back'.` | `.` | Đi cùng dòng trên. | Biên tập |
| 166 | Thấp | office-u2-l1 | tip | `"Tránh câu kết kiểu sinh viên 'That's the end of my presentation. Thank you.' — dùng 'To wrap up… I'd be happy to take any questions now.' sẽ tạo phong thái quản lý chuyên nghiệp ngay lập tức!"` | `"Khi kết bài, tóm lại một câu bằng 'To wrap up…' rồi mời hỏi: 'I'd be happy to take any questions now.' Người nghe biết rõ đã đến phần hỏi đáp."` | “Kiểu sinh viên” và “ngay lập tức” là chê bai và nói quá. | Biên tập |
| 167 | Trung bình | office-u2-l2<br>“Just to recap, we've agreed on the revised timeline.” | cloze.distractors | `["agreed with to", "been agree on", "agreed about"]` | `["agreed with to", "been agree on", "agreed to on"]` | “We've agreed about the revised timeline” đúng ngữ pháp. | Biên tập |
| 168 | Trung bình | office-u2-l3 | dialogue.gist | `Báo trước sớm hơn khi có vướng mắc` | `Báo trước sớm hơn khi thiết kế thay đổi` | Hội thoại nói về thay đổi thiết kế, không phải vướng mắc. | Biên tập |

#### `src/data/curriculum/health.ts` (9)

| # | Mức | Bài / mục | Trường | Đang ghi | Thay bằng | Lý do | Nguồn |
|---|---|---|---|---|---|---|---|
| 169 | Trung bình | health-u1-l1<br>“The doctor will be with you in about ten minutes.” | cloze.distractors | `["come to you", "meet with you", "stay for you"]` | `["be for you", "be to you", "stay for you"]` | “Come to you”, “meet with you” đúng ngữ pháp và hợp cảnh. | Biên tập |
| 170 | Trung bình | health-u1-l1 | dialogue 1B (en) | `"Good morning. Do you have an appointment under your full name? Could I see your ID and insurance card, please?"` | `"Good morning. Could I see your ID and insurance card, please?"` | Khách vừa nói đã đặt lịch 10 giờ; hỏi lại “đặt dưới tên đầy đủ” nghe gượng. | Biên tập |
| 171 | Trung bình | health-u1-l1 | dialogue 1B (vi) | `"Chào buổi sáng. Bạn đặt lịch dưới tên đầy đủ nào ạ? Cho mình xem giấy tờ tùy thân và thẻ bảo hiểm nhé."` | `"Chào buổi sáng. Cho mình xem giấy tờ tùy thân và thẻ bảo hiểm nhé."` | Như trên. | Biên tập |
| 172 | Thấp | health-u1-l2 | tip | `giúp khai thác bệnh sử cực bài bản chỉ trong 1 phút.` | `giúp hỏi bệnh đủ ý và đúng thứ tự.` | Mốc “1 phút” không có căn cứ. | Biên tập |
| 173 | Trung bình | health-u2-l1 | tip | `"Tránh dùng từ 'pain' hay 'hurt' trước khi tiêm — cụm 'a quick pinch' giúp giảm cảm giác lo âu của bệnh nhân rõ rệt."` | `"Trước khi tiêm, 'You'll feel a quick pinch' là câu báo trước nhẹ nhàng và quen thuộc."` | Khẳng định về tác dụng y khoa mà không có nguồn. | Biên tập |
| 174 | Trung bình | health-u2-l2<br>“Avoid alcohol and heavy machinery while taking this.” | cloze.distractors | `["Don't", "Stop to", "Skip"]` | `["Don't", "Stop to", "Stay"]` | “Skip alcohol…” hiểu được và đúng ngữ pháp. | Biên tập |
| 175 | Trung bình | health-u2-l2 | dialogue 4A (vi) | `"May quá! Còn gì khác tôi nên tránh không?"` | `"Cảm ơn, tôi biết rồi! Còn gì khác tôi nên tránh không?"` | “Good to know” không phải “May quá”. | Biên tập |
| 176 | Trung bình | health-u2-l3 | grammarId | `grammarId: "conditional-2"` | `grammarId: "conditional-1"` | Các câu trong bài là điều kiện loại 1 (có thể xảy ra). | Biên tập |
| 177 | Thấp | health-u2-l3 | tip | `dùng được cho hầu hết mọi ca tư vấn y khoa.` | `dùng được trong nhiều ca tư vấn.` | Nói quá. | Biên tập |

#### `src/data/curriculum/sales.ts` (13)

| # | Mức | Bài / mục | Trường | Đang ghi | Thay bằng | Lý do | Nguồn |
|---|---|---|---|---|---|---|---|
| 178 | Thấp | sales-u1-l1 | contextualReplies[2].text | `"Would you like to pay by cash?"` | `"Would you like to pay in cash?"` | Thống nhất với “in cash” đã dạy. | LDOCE: cash |
| 179 | Trung bình | sales-u1-l1 | dialogue.gist | `Một chiếc túi quà tặng bạn trong mức ngân sách dưới 80 đô` | `Một chiếc túi nhỏ tặng em gái, giá dưới 80 đô` | Hội thoại nói mua cho em gái, không phải cho bạn. | Biên tập |
| 180 | Trung bình | sales-u1-l2<br>“It's lightweight yet durable, so it's ideal for daily use.” | ipa | `jet ˈdjʊrəbəl soʊ` | `jet ˈdʊrəbəl soʊ` | App dùng giọng Mỹ: không có âm /j/. | Biên tập |
| 181 | Trung bình | sales-u1-l2<br>“It's lightweight yet durable, so it's ideal for daily use.” | pronunciationTip | `(/ˈdjʊrəbəl/)` | `(/ˈdʊrəbəl/)` | Như trên. | Biên tập |
| 182 | Cao | sales-u1-l2<br>“Compared to the standard model, the Pro version lasts twice as long.” | cloze.distractors | `["two times longer", "double long", "twice longer than"]` | `["two times long", "double long", "twice longer than"]` | “Lasts two times longer” rất phổ biến, khó coi là sai. | Biên tập |
| 183 | Cao | sales-u1-l3<br>“Good news: we're running a 15% discount this week.” | cloze.distractors | `["playing", "doing", "making"]` | `["playing", "opening", "going"]` | “We're doing a 15% discount” đúng, người bán hàng hay nói. | Biên tập |
| 184 | Cao | sales-u2-l1 | tip | `"Tránh tuyệt đối câu 'Calm down' trong mọi tình huống CSKH tiếng Anh — thay bằng 'I completely understand why you're frustrated' hiệu quả gấp 10 lần."` | `"Đừng nói 'Calm down' với khách đang bực, vì nghe như ra lệnh. Hãy ghi nhận cảm xúc trước: 'I completely understand why you're frustrated.'"` | “Hiệu quả gấp 10 lần” là số bịa. | Biên tập |
| 185 | Thấp | sales-u2-l1<br>“I'm truly sorry for the inconvenience this has caused.” | cloze.explain | `là câu xin lỗi chuẩn mực nhất trong CSKH.` | `là câu xin lỗi rất quen thuộc trong CSKH.` | Nói quá. | Biên tập |
| 186 | Cao | sales-u2-l1<br>“Let me look into this right away and get it sorted.” | cloze.distractors | `["look at", "see inside", "find over"]` | `["look on", "see inside", "find over"]` | “Let me look at this right away” đúng và rất tự nhiên. | Biên tập |
| 187 | Trung bình | sales-u2-l3<br>“As a gesture of goodwill, here's a 10% voucher for your next order.” | vi | `"Thay lời tri ân, bên mình gửi tặng bạn mã giảm 10% cho đơn hàng tiếp theo."` | `"Để tỏ thiện chí, bên mình gửi tặng bạn mã giảm 10% cho đơn hàng tiếp theo."` | “Goodwill” là thiện chí, thường đi sau lời xin lỗi; không phải tri ân. | Biên tập |
| 188 | Trung bình | sales-u2-l3<br>“As a gesture of goodwill, here's a 10% voucher for your next order.” | cloze.explain | `= như một thiện chí/lời tri ân — cụm đỉnh cao giữ chân khách.` | `= như một cử chỉ thiện chí, thường nói sau khi xin lỗi khách.` | Như trên. | Biên tập |
| 189 | Trung bình | sales-u2-l3<br>“We truly appreciate your patience and look forward to serving you again.” | pronunciationTip | `Sau 'look forward to' LUÔN là V-ing ('serving', không dùng 'serve')!` | `Sau 'look forward to' là V-ing ('serving') hoặc danh từ ('your reply'), không dùng 'serve'.` | “Look forward to your reply” cũng đúng. | Biên tập |
| 190 | Trung bình | sales-u2-l3 | tip | `"Nhớ quy tắc bất di bất dịch trong CSKH & email: 'look forward to + V-ing' ('serving you', 'hearing from you')."` | `"Trong CSKH và email: 'look forward to' + V-ing ('hearing from you') hoặc + danh từ ('your reply')."` | Như trên. | Biên tập |

#### `src/data/curriculum/fnb.ts` (8)

| # | Mức | Bài / mục | Trường | Đang ghi | Thay bằng | Lý do | Nguồn |
|---|---|---|---|---|---|---|---|
| 191 | Trung bình | fnb-u1-l2<br>“It's served with fresh herbs and a tangy dipping sauce.” | ipa | `freʃ hɜːrbz ænd` | `freʃ ɜːrbz ænd` | Trái với chính ghi chú của câu (giọng Mỹ câm chữ h). | Biên tập |
| 192 | Trung bình | fnb-u1-l3 | microGrammar.rule | `giúp tỷ lệ nhầm món giảm về 0.` | `giúp tránh nhầm món.` | “Giảm về 0” là số bịa. | Biên tập |
| 193 | Cao | fnb-u2-l1 | microGrammar.rule | `Vegetarian = ăn chay (có thể ăn trứng/sữa); Vegan = thuần chay (KHÔNG trứng, sữa, mật ong, nước mắm!).` | `Vegetarian = ăn chay: không thịt, không cá nên cũng KHÔNG nước mắm; có thể ăn trứng, sữa. Vegan = thuần chay: bỏ thêm trứng, sữa, mật ong.` | Đang dạy ngầm rằng khách vegetarian ăn được nước mắm. Đây là lỗi có thể khiến nhân viên phục vụ sai món. | LDOCE: vegetarian |
| 194 | Cao | fnb-u2-l1 | tip | `luôn chủ động báo cho khách vegan/dị ứng hải sản để ghi điểm tuyệt đối!` | `luôn chủ động báo cho khách ăn chay, thuần chay hoặc dị ứng cá, tôm.` | Như trên; đây là chuyện an toàn, không phải ghi điểm. | LDOCE: vegetarian |
| 195 | Cao | fnb-u2-l1<br>“Just a heads-up: this sauce contains peanuts and shellfish.” | pronunciationTip | `Đọc rõ /z/ cuối 'contains' và 'peanuts';` | `Đọc rõ /z/ cuối 'contains' và /s/ cuối 'peanuts';` | Sai: “peanuts” kết thúc bằng /s/, đúng như IPA của chính câu này. | Biên tập |
| 196 | Cao | fnb-u2-l1<br>“We can easily leave out the fish sauce to make it vegan.” | vietlish.why | `(dùng 'leave out'), và người không ăn nước mắm thường là 'vegan'.` | `(dùng 'leave out'). Khách vegetarian lẫn vegan đều không dùng nước mắm.` | Như dòng microGrammar. | LDOCE: vegetarian |
| 197 | Trung bình | fnb-u2-l2<br>“So sorry for the delay — let me check on your order with the kitchen right now.” | cloze.distractors | `["look for", "ask to", "see about"]` | `["look for", "ask to", "look on"]` | “Let me see about your order” đúng và tự nhiên. | Biên tập |
| 198 | Thấp | fnb-u2-l2 | tip | `Nhớ 2 chữ hay đọc nhầm nhất ngành F&B:` | `Hai chữ dễ đọc nhầm trong nhà hàng:` | Không có số liệu xếp hạng. | Biên tập |

#### `src/data/grammar-data.ts` (18)

| # | Mức | Bài / mục | Trường | Đang ghi | Thay bằng | Lý do | Nguồn |
|---|---|---|---|---|---|---|---|
| 199 | Cao | present-continuous<br>“She is very annoying! She ___ her phone.” | options | `"always loses"` | `"always losing"` | Hai đáp án đúng. “She always loses her phone” là câu đúng. | Biên tập |
| 200 | Cao | present-continuous<br>“We ___ a party next Saturday. Do you want to come?” | options | `"have"` | `"has"` | Hai đáp án đúng. “We have a party next Saturday” dùng được cho lịch đã định. | Biên tập |
| 201 | Thấp | present-continuous | signals | `Keep silent!` | `Be quiet!` | “Be quiet!” là câu người ta thật sự nói. | Biên tập |
| 202 | Trung bình | present-perfect<br>“Have you ___ eaten sushi before?” | options | `"never"` | `"since"` | “Have you never eaten sushi before?” đúng (hỏi ngạc nhiên). | Biên tập |
| 203 | Trung bình | modal-verbs | points | `Động từ khuyết thiếu không bao giờ đứng một mình mà phải đi kèm với một động từ chính dạng nguyên thể.` | `Trong câu đầy đủ, sau động từ khuyết thiếu là động từ chính dạng nguyên thể. Câu trả lời ngắn thì có thể bỏ động từ chính: 'Yes, I can.'` | “Yes, I can” cho thấy “không bao giờ” là sai. | Biên tập |
| 204 | Cao | conditional-1 | mistakes.wrong | `"wrong": "If I am free, I stay at home."` | `"wrong": "If I am free tomorrow, I stay at home."` | Câu cũ là điều kiện loại 0, đúng ngữ pháp. | Biên tập |
| 205 | Cao | conditional-1 | mistakes.right | `"right": "If I am free, I will stay at home."` | `"right": "If I am free tomorrow, I will stay at home."` | Đi cùng dòng trên. | Biên tập |
| 206 | Thấp | conditional-2 | examples.vi | `cô ấy đã có thể trở thành người mẫu` | `cô ấy có thể trở thành người mẫu` | “Đã” làm người học hiểu là chuyện quá khứ (loại 3). | Biên tập |
| 207 | Cao | conditional-2<br>“If they ___ so much, they wouldn't be so tired.” | options | `"hadn't worked"` | `"aren't work"` | Hai đáp án đúng. “If they hadn't worked so much, they wouldn't be so tired” là câu điều kiện hỗn hợp đúng. | Biên tập |
| 208 | Trung bình | conditional-2<br>“She could go to the party if she ___ her homework.” | options | `"finishes"` | `"finishing"` | “She could go… if she finishes” có thể đúng khi “could” chỉ khả năng. | Biên tập |
| 209 | Cao | passive-voice<br>“Rice ___ in Vietnam.” | options | `"grows"` | `"is grow"` | Hai đáp án đúng. “Rice grows in Vietnam” là câu đúng. | Biên tập |
| 210 | Thấp | passive-voice | mistakes.wrong | `"wrong": "My homework is finished by me yesterday."` | `"wrong": "The bridge is built in 1902."` | “Finished by me” gượng; bị động tự nhiên khi không cần nêu người làm. | Biên tập |
| 211 | Thấp | passive-voice | mistakes.right | `"right": "My homework was finished by me yesterday."` | `"right": "The bridge was built in 1902."` | Như trên. | Biên tập |
| 212 | Thấp | passive-voice | mistakes.note | `Phải dùng 'was' vì có trạng từ 'yesterday'.` | `Phải dùng 'was' vì có mốc quá khứ 'in 1902'.` | Như trên. | Biên tập |
| 213 | Trung bình | reported-speech | mistakes.note | `Người học hay quên lùi thì 'will' thành 'would' và quên đổi trạng từ thời gian.` | `Khi kể lại, 'will' thường lùi thành 'would' và 'tomorrow' đổi thành 'the next day'. Nếu ngày mai vẫn chưa tới, người bản ngữ có thể giữ nguyên 'will'.` | Lùi thì là thông lệ, không bắt buộc khi điều được kể vẫn còn đúng. | Biên tập |
| 214 | Trung bình | reported-speech | mistakes.note | `Động từ chính 'like' phải lùi về quá khứ 'liked' vì động từ tường thuật 'asked' ở quá khứ.` | `Sau 'asked', 'like' thường lùi thành 'liked'. Khi nói chuyện hằng ngày, giữ 'like' cũng không bị coi là sai.` | Như trên. | Biên tập |
| 215 | Thấp | prepositions-time-place | mistakes.right | `"right": "We arrived at night at 10 p.m."` | `"right": "We arrived at 10 p.m."` | “At night at 10 p.m.” lặp nghĩa. | Biên tập |
| 216 | Cao | prepositions-time-place<br>“The keys are ___ the table.” | options | `"underneath"` | `"into"` | Hai đáp án đúng. “The keys are underneath the table” đúng. | Biên tập |

#### `src/data/grammar-applied.ts` (9)

| # | Mức | Bài / mục | Trường | Đang ghi | Thay bằng | Lý do | Nguồn |
|---|---|---|---|---|---|---|---|
| 217 | Trung bình | articles-a-an-the | summary | `Lỗi mất điểm số 1 của người Việt vì tiếng Việt không có mạo từ. Nắm 4 quy tắc cốt lõi giúp câu nói tự nhiên và chuẩn ngữ pháp ngay lập tức.` | `Người Việt hay quên mạo từ vì tiếng Việt không có. Nắm 4 quy tắc cốt lõi là đủ cho hầu hết câu nói hằng ngày.` | “Số 1” và “ngay lập tức” không có căn cứ. | Biên tập |
| 218 | Thấp | future-forms | spokenTip | `còn 'I will' luôn rút gọn thành 'I'll' (/aɪl/).` | `còn 'I will' thường rút gọn thành 'I'll' (/aɪl/).` | Không phải lúc nào cũng rút gọn. | Biên tập |
| 219 | Trung bình | future-forms<br>“Look at the sky! It ___ rain any minute now.” | options | `"will", "is going to"` | `"will going to", "is going to"` | “It will rain any minute now” khó coi là sai. | Biên tập |
| 220 | Cao | linking-contrast | summary | `; nâng thẳng điểm mạch lạc (Coherence) trong cả giao tiếp và IELTS.` | `, để câu nói gọn và mạch lạc hơn.` | Không có căn cứ để hứa nâng điểm. | IELTS Band Descriptors 2025 |
| 221 | Cao | linking-contrast | spokenTip | `Quy tắc tối thượng: Trong 1 câu tiếng Anh, CHỈ dùng 1 từ nối — đã có 'Although' thì BỎ 'but', đã có 'Because' thì BỎ 'so'!` | `Đã có 'Although' thì bỏ 'but', đã có 'Because' thì bỏ 'so'. Đừng dùng hai từ nối cho cùng một quan hệ.` | “Chỉ 1 từ nối trong 1 câu” là sai: “I was tired, but I stayed because it was fun” có hai từ nối và đúng. | Biên tập |
| 222 | Cao | hedging-politeness | summary | `Bí quyết giao tiếp công sở quốc tế và đạt IELTS Speaking 7.5+: tránh lối nói` | `Cách giữ hòa khí khi làm việc với người nước ngoài: tránh lối nói` | Hứa mức điểm không có căn cứ. | IELTS Band Descriptors 2025 |
| 223 | Thấp | hedging-politeness | points | `Người học Châu Á hay dùng các từ tuyệt đối` | `Khi mới học, ta hay dùng các từ tuyệt đối` | Khái quát theo vùng, không có nguồn. | Biên tập |
| 224 | Trung bình | hedging-politeness<br>“___ I won't be able to join the meeting at three.” | options | `"I worry that"` | `"I'm fear"` | “I worry that I won't be able to join” đúng ngữ pháp. | Biên tập |
| 225 | Trung bình | phrasal-verbs-core<br>“Thanks for ___ to me about the updated contract.” | options | `"coming back"` | `"returning back"` | “Thanks for coming back to me” có người dùng. | Biên tập |

## 6. Bảng sửa từ vựng (39)

File `public/data/vocab.json`.

| # | Mức | Từ | Trường | Đang ghi | Thay bằng | Lý do | Nguồn |
|---|---|---|---|---|---|---|---|
| V1 | Cao | increase | ipa | `/ˈɪnˌkɹis/` | `/ɪnˈkriːs/` | Động từ/tính từ này bị ghi sai trọng âm hoặc sai âm. | LDOCE: increase |
| V2 | Cao | produce | ipa | `/ˈpɹoʊdus/` | `/prəˈduːs/` | Động từ/tính từ này bị ghi sai trọng âm hoặc sai âm. | Biên tập |
| V3 | Cao | import | ipa | `/ˈɪmˌpɔɹt/` | `/ɪmˈpɔːrt/` | Động từ/tính từ này bị ghi sai trọng âm hoặc sai âm. | Biên tập |
| V4 | Cao | export | ipa | `/ˈɛkspɔɹt/` | `/ɪkˈspɔːrt/` | Động từ/tính từ này bị ghi sai trọng âm hoặc sai âm. | Biên tập |
| V5 | Cao | reject | ipa | `/ˈɹidʒɛkt/` | `/rɪˈdʒekt/` | Động từ/tính từ này bị ghi sai trọng âm hoặc sai âm. | LDOCE: reject |
| V6 | Cao | conduct | ipa | `/ˈkɑndəkt/` | `/kənˈdʌkt/` | Động từ/tính từ này bị ghi sai trọng âm hoặc sai âm. | Biên tập |
| V7 | Cao | permit | ipa | `/ˈpɝˌmɪt/` | `/pərˈmɪt/` | Động từ/tính từ này bị ghi sai trọng âm hoặc sai âm. | LDOCE: permit |
| V8 | Cao | convert | ipa | `/ˈkɑnvɝt/` | `/kənˈvɜːrt/` | Động từ/tính từ này bị ghi sai trọng âm hoặc sai âm. | LDOCE: convert |
| V9 | Cao | decrease | ipa | `/ˈdiˌkɹis/` | `/dɪˈkriːs/` | Động từ/tính từ này bị ghi sai trọng âm hoặc sai âm. | Biên tập |
| V10 | Cao | separate | ipa | `/ˈsɛpɝˌeɪt/` | `/ˈsepərət/` | Động từ/tính từ này bị ghi sai trọng âm hoặc sai âm. | LDOCE: separate |
| V11 | Cao | eleven | ipa | `/ˈiɫɛvən/` | `/ɪˈlevən/` | Động từ/tính từ này bị ghi sai trọng âm hoặc sai âm. | Biên tập |
| V12 | Cao | effect | ipa | `/ˈifɛkt/` | `/ɪˈfekt/` | Động từ/tính từ này bị ghi sai trọng âm hoặc sai âm. | Biên tập |
| V13 | Cao | effective | ipa | `/ˈifɛktɪv/` | `/ɪˈfektɪv/` | Động từ/tính từ này bị ghi sai trọng âm hoặc sai âm. | Biên tập |
| V14 | Cao | effectively | ipa | `/ˈifɛktɪvɫi/` | `/ɪˈfektɪvli/` | Động từ/tính từ này bị ghi sai trọng âm hoặc sai âm. | Biên tập |
| V15 | Cao | emergency | ipa | `/ˈimɝdʒənsi/` | `/ɪˈmɜːrdʒənsi/` | Động từ/tính từ này bị ghi sai trọng âm hoặc sai âm. | LDOCE: emergency |
| V16 | Cao | emotion | ipa | `/ˈiˌmoʊʃən/` | `/ɪˈmoʊʃən/` | Động từ/tính từ này bị ghi sai trọng âm hoặc sai âm. | Biên tập |
| V17 | Cao | emotional | ipa | `/ˈiˌmoʊʃənəɫ/` | `/ɪˈmoʊʃənəl/` | Động từ/tính từ này bị ghi sai trọng âm hoặc sai âm. | Biên tập |
| V18 | Trung bình | product | ipa | `/ˈprɒdʌkt/` | `/ˈprɑːdʌkt/` | Âm /ɒ/ kiểu Anh, trong khi giọng đọc và phần còn lại là giọng Mỹ. | Biên tập |
| V19 | Trung bình | college | ipa | `/ˈkɒlɪdʒ/` | `/ˈkɑːlɪdʒ/` | Âm /ɒ/ kiểu Anh, trong khi giọng đọc và phần còn lại là giọng Mỹ. | Biên tập |
| V20 | Trung bình | job | ipa | `/dʒɒb/` | `/dʒɑːb/` | Âm /ɒ/ kiểu Anh, trong khi giọng đọc và phần còn lại là giọng Mỹ. | Biên tập |
| V21 | Trung bình | cost | ipa | `/kɒst/` | `/kɔːst/` | Âm /ɒ/ kiểu Anh, trong khi giọng đọc và phần còn lại là giọng Mỹ. | Biên tập |
| V22 | Trung bình | problem | ipa | `/ˈprɒbləm/` | `/ˈprɑːbləm/` | Âm /ɒ/ kiểu Anh, trong khi giọng đọc và phần còn lại là giọng Mỹ. | Biên tập |
| V23 | Trung bình | popular | ipa | `/ˈpɒpjələr/` | `/ˈpɑːpjələr/` | Âm /ɒ/ kiểu Anh, trong khi giọng đọc và phần còn lại là giọng Mỹ. | Biên tập |
| V24 | Trung bình | hospital | ipa | `/ˈhɒspɪtl/` | `/ˈhɑːspɪtl/` | Âm /ɒ/ kiểu Anh, trong khi giọng đọc và phần còn lại là giọng Mỹ. | Biên tập |
| V25 | Trung bình | coffee | ipa | `/ˈkɒfi/` | `/ˈkɔːfi/` | Âm /ɒ/ kiểu Anh, trong khi giọng đọc và phần còn lại là giọng Mỹ. | Biên tập |
| V26 | Trung bình | conversation | ipa | `/ˌkɒnvərˈseɪʃn/` | `/ˌkɑːnvərˈseɪʃn/` | Âm /ɒ/ kiểu Anh, trong khi giọng đọc và phần còn lại là giọng Mỹ. | Biên tập |
| V27 | Trung bình | technology | ipa | `/tekˈnɒlədʒi/` | `/tekˈnɑːlədʒi/` | Âm /ɒ/ kiểu Anh, trong khi giọng đọc và phần còn lại là giọng Mỹ. | Biên tập |
| V28 | Trung bình | quality | ipa | `/ˈkwɒləti/` | `/ˈkwɑːləti/` | Âm /ɒ/ kiểu Anh, trong khi giọng đọc và phần còn lại là giọng Mỹ. | Biên tập |
| V29 | Trung bình | knowledge | ipa | `/ˈnɒlɪdʒ/` | `/ˈnɑːlɪdʒ/` | Âm /ɒ/ kiểu Anh, trong khi giọng đọc và phần còn lại là giọng Mỹ. | Biên tập |
| V30 | Trung bình | opportunity | ipa | `/ˌɒpərˈtuːnəti/` | `/ˌɑːpərˈtuːnəti/` | Âm /ɒ/ kiểu Anh, trong khi giọng đọc và phần còn lại là giọng Mỹ. | Biên tập |
| V31 | Trung bình | colleague | ipa | `/ˈkɒliːɡ/` | `/ˈkɑːliːɡ/` | Âm /ɒ/ kiểu Anh, trong khi giọng đọc và phần còn lại là giọng Mỹ. | Biên tập |
| V32 | Trung bình | borrow | ipa | `/ˈbɒroʊ/` | `/ˈbɑːroʊ/` | Âm /ɒ/ kiểu Anh, trong khi giọng đọc và phần còn lại là giọng Mỹ. | Biên tập |
| V33 | Trung bình | responsible | ipa | `/rɪˈspɒnsəbl/` | `/rɪˈspɑːnsəbl/` | Âm /ɒ/ kiểu Anh, trong khi giọng đọc và phần còn lại là giọng Mỹ. | Biên tập |
| V34 | Trung bình | confident | ipa | `/ˈkɒnfɪdənt/` | `/ˈkɑːnfɪdənt/` | Âm /ɒ/ kiểu Anh, trong khi giọng đọc và phần còn lại là giọng Mỹ. | Biên tập |
| V35 | Trung bình | contract | ipa | `/ˈkɒntrækt/` | `/ˈkɑːntrækt/` | Âm /ɒ/ kiểu Anh, trong khi giọng đọc và phần còn lại là giọng Mỹ. | Biên tập |
| V36 | Trung bình | as | exVi | `Cô ấy làm việc như một y tá trong bệnh viện.` | `Cô ấy làm y tá trong một bệnh viện.` | “Như một y tá” nghĩa là không phải y tá thật. | Biên tập |
| V37 | Cao | curtain | exVi | `Cô ấy đã kéo rèm lại để cho ánh nắng chiếu vào.` | `Cô ấy kéo rèm ra để ánh nắng chiếu vào.` | “Kéo rèm lại” là đóng rèm, ngược nghĩa. | Biên tập |
| V38 | Trung bình | billion | ex | `The population of the world is over seven billion people.` | `The population of the world is over eight billion people.` | Dân số thế giới đã vượt 8 tỷ từ năm 2022. | UNFPA; Wikipedia: World population |
| V39 | Trung bình | billion | exVi | `Dân số thế giới là hơn bảy tỷ người.` | `Dân số thế giới là hơn tám tỷ người.` | Như trên. | UNFPA; Wikipedia: World population |

## 7. Bảng sửa phiên âm (83 từ, 187 lần)

Theo quy ước ghi trong `types.ts` là phiên âm giọng Mỹ. Chỉ đổi trọn từ nằm giữa hai dấu `/ /` trong các file ở `src/data/curriculum/`, sau khi đã sửa bảng ở mục 5. Mức: trung bình. Nguồn: biên tập, đối chiếu cách ghi giọng Mỹ của LDOCE.

| Đang ghi | Thay bằng | Số lần |
|---|---|---|
| `ɒn` | `ɑːn` | 35 |
| `lɒŋ` | `lɔːŋ` | 10 |
| `ɒf` | `ɔːf` | 7 |
| `ˈwɒdəjə` | `ˈwʌdəjə` | 7 |
| `nɒt` | `nɑːt` | 6 |
| `ˈrɪəli` | `ˈriːəli` | 6 |
| `ˈsɒri` | `ˈsɑːri` | 5 |
| `lɒt` | `lɑːt` | 4 |
| `frɒm` | `frʌm` | 4 |
| `dɪˈpɒzɪt` | `dɪˈpɑːzɪt` | 4 |
| `ˈkɒfi` | `ˈkɔːfi` | 3 |
| `təˈmɒroʊ` | `təˈmɑːroʊ` | 3 |
| `praɪˈɒrəti` | `praɪˈɔːrəti` | 3 |
| `lɒst` | `lɔːst` | 3 |
| `blɒkt` | `blɑːkt` | 3 |
| `njuː` | `nuː` | 3 |
| `ˈkwɒləti` | `ˈkwɑːləti` | 2 |
| `ˈfɒloʊ` | `ˈfɑːloʊ` | 2 |
| `ˈdɒlərz` | `ˈdɑːlərz` | 2 |
| `tɒp` | `tɑːp` | 2 |
| `stɒp` | `stɑːp` | 2 |
| `hɒt` | `hɑːt` | 2 |
| `dɒŋ` | `dɔːŋ` | 2 |
| `ˈɒnɪst` | `ˈɑːnɪst` | 2 |
| `ˈwɒrənti` | `ˈwɔːrənti` | 2 |
| `ˈwɒlɪt` | `ˈwɑːlɪt` | 2 |
| `ˈkɒntrækt` | `ˈkɑːntrækt` | 2 |
| `ˈhɒspɪtl` | `ˈhɑːspɪtl` | 2 |
| `praɪˈɒrətaɪz` | `praɪˈɔːrətaɪz` | 2 |
| `kɒst` | `kɔːst` | 2 |
| `ˈlɒŋ` | `ˈlɔːŋ` | 1 |
| `wɒdəjə` | `wʌdəjə` | 1 |
| `lɒts` | `lɑːts` | 1 |
| `ˌɒnˈlaɪn` | `ˌɑːnˈlaɪn` | 1 |
| `ˌæntibaɪˈɒtɪks` | `ˌæntibaɪˈɑːtɪks` | 1 |
| `ˌkɒnvərˈseɪʃn` | `ˌkɑːnvərˈseɪʃn` | 1 |
| `ˌkɒnfərˈmeɪʃən` | `ˌkɑːnfərˈmeɪʃən` | 1 |
| `ˌhændzˈɒn` | `ˌhændzˈɑːn` | 1 |
| `ˈθrɒbɪŋ` | `ˈθrɑːbɪŋ` | 1 |
| `ˈʃɒpɪŋ` | `ˈʃɑːpɪŋ` | 1 |
| `ˈɒpʃənz` | `ˈɑːpʃənz` | 1 |
| `ˈɒpʃən` | `ˈɑːpʃən` | 1 |
| `ˈɒfərz` | `ˈɔːfərz` | 1 |
| `ˈɒfər` | `ˈɔːfər` | 1 |
| `ˈælkəhɒl` | `ˈælkəhɔːl` | 1 |
| `ˈwɒtʃɪŋ` | `ˈwɑːtʃɪŋ` | 1 |
| `ˈwɒnə` | `ˈwɑːnə` | 1 |
| `ˈpɒsəbl` | `ˈpɑːsəbl` | 1 |
| `ˈprɒdʒekt` | `ˈprɑːdʒekt` | 1 |
| `ˈprɒbləmz` | `ˈprɑːbləmz` | 1 |
| `ˈmɒdəl` | `ˈmɑːdəl` | 1 |
| `ˈlɒɡɪn` | `ˈlɔːɡɪn` | 1 |
| `ˈkɒstli` | `ˈkɔːstli` | 1 |
| `ˈkɒntæktləs` | `ˈkɑːntæktləs` | 1 |
| `ˈkɒliːɡz` | `ˈkɑːliːɡz` | 1 |
| `ˈkɒl-iːɡz` | `ˈkɑːl-iːɡz` | 1 |
| `ˈkwɒntəti` | `ˈkwɑːntəti` | 1 |
| `ˈkrɒnɪk` | `ˈkrɑːnɪk` | 1 |
| `ˈhɒtlaɪn` | `ˈhɑːtlaɪn` | 1 |
| `ˈhɒspɪtəlaɪzd` | `ˈhɑːspɪtəlaɪzd` | 1 |
| `ˈhɒlɪdeɪ` | `ˈhɑːlɪdeɪ` | 1 |
| `ˈdʒɒɡɪŋ` | `ˈdʒɑːɡɪŋ` | 1 |
| `ˈdɒktər` | `ˈdɑːktər` | 1 |
| `ˈbɒðər` | `ˈbɑːðər` | 1 |
| `ɡɒt` | `ɡɑːt` | 1 |
| `wɒnt` | `wɑːnt` | 1 |
| `sɒlv` | `sɑːlv` | 1 |
| `rɪˈzɒlvd` | `rɪˈzɑːlvd` | 1 |
| `rɪˈspɒnsəbl` | `rɪˈspɑːnsəbl` | 1 |
| `kɒsts` | `kɔːsts` | 1 |
| `fəˈtɒɡrəfər` | `fəˈtɑːɡrəfər` | 1 |
| `fəˈtɒɡrəfi` | `fəˈtɑːɡrəfi` | 1 |
| `dʒɒb` | `dʒɑːb` | 1 |
| `bɒks` | `bɑːks` | 1 |
| `aɪˈdɪə` | `aɪˈdiːə` | 1 |
| `njuːz` | `nuːz` | 1 |
| `hoʊldɒn` | `hoʊldɑːn` | 1 |
| `traɪ-ɪ-tɒn` | `traɪ-ɪ-tɑːn` | 1 |
| `ɡetɒf` | `ɡetɔːf` | 1 |
| `peɪd-ɒf` | `peɪd-ɔːf` | 1 |
| `ˈfɒloʊ-ʌp` | `ˈfɑːloʊ-ʌp` | 1 |
| `nɒ-tə-tɔːl` | `nɑː-tə-tɔːl` | 1 |
| `dɪˈpendzɒn` | `dɪˈpendzɑːn` | 1 |

## 8. Khoảng trống nội dung

| Đối tượng | Thiếu gì | Xử lý |
|---|---|---|
| Người mới | Không có bài nào dạy nói “tôi không hiểu, bạn nói lại được không” cho đến bài thứ 9; không có bài cho biết họ tên khi cần đánh vần; không có bài phân biệt 15 với 50. Đây là những việc mức A1 của Hội đồng châu Âu nêu rõ. | **3 bài mới**: `core-u0-l1`, `core-u0-l2`, `core-u0-l3` |
| Người học IELTS | Lộ trình bỏ qua phần hỏi về bản thân ở Part 1 (nhà ở, công việc, quê quán). Các bài Part 2 đều là hỏi đáp, chưa bài nào cho người học nói liền một mạch. | **2 bài mới**: `ielts-u0-l1`, `ielts-u3-l4` |
| Người học IELTS | Chỉ có Speaking, không có Listening, Reading, Writing. | Ghi rõ trên màn hình: “IELTS Speaking” |
| Người đi làm văn phòng mức A2 | Lộ trình Công sở bắt đầu ngay ở B1. | Sửa nhãn mức; dẫn người A2 qua Chặng 3 và 4 trước |
| Người có nền | Không có lộ trình “nói sâu” cho người không thi IELTS. | Dùng lại bài sẵn có, xem `PHAN-TICH-CHOT.md` |
| Từ vựng | Mức A1–B2 của bảng từ xếp theo **tần suất trên web**, không theo CEFR. “Website”, “software” nằm ở A1, còn “hello”, “mother”, “seven”, “breakfast” ở A2; “slowly” ở B1; thiếu “motorbike”. | Trước mắt đổi nhãn thành “theo tần suất”. Xếp lại sau |

Năm bài mới nằm trong `src/data/curriculum/core-starter.ts` (ba bài đầu của người mới) và `src/data/curriculum/ielts-added.ts` (hai bài IELTS): 30 câu mẫu, viết riêng, khớp kiểu `Lesson` khi biên dịch và qua các bài kiểm nội dung của dự án. Quy tắc “bài mới bổ sung không kéo lùi người đang học” đã làm xong cùng lúc.

Ghi nhận thêm, không cần sửa ngay:

- `health-u2-l2` dặn uống hết liều kháng sinh. Câu này quen thuộc ở quầy thuốc, nhưng app nên có dòng “câu mẫu để luyện nói, không phải lời khuyên y tế”.
- Vài bài liên kết sang bài ngữ pháp chưa thật khớp chủ đề, ví dụ `fnb-u2-l3`, `core-u5-l2`. Không sai, chỉ kém ích.
- Trong bài nghe, bốn phương án là nghĩa tiếng Việt của các câu cùng bài. Khi thêm câu mới, tránh hai câu có nghĩa gần như nhau.
- Phiên âm trong bảng từ vựng dùng hai kiểu ký hiệu khác nhau (813 từ dùng `ɹ`, 489 từ dùng `ɝ`). Người học vẫn đọc được; nên thống nhất khi xếp lại từ vựng.

## 9. Nguồn đã mở

1. Council of Europe (2020). *CEFR Companion Volume*. Trang chính thức `https://rm.coe.int/common-european-framework-of-reference-for-languages-learning-teaching/16809ea0d4` từ chối truy cập lúc kiểm; toàn văn được đọc từ bản lưu của Đại học Anadolu: <https://cdn.anadolu.edu.tr/files/anadolu-cms/3geBBOeb/uploads/cefr-companion-volume-eng-320ee803fab44860.pdf>
2. IELTS (2025). *Speaking Band Descriptors*. <https://ielts.org/cdn/ielts-downloadable-assets/ielts-guidance-and-support/ielts-guides/ielts-speaking-band-descriptors.pdf>
3. IELTS. *Academic format: Speaking*. <https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-speaking>
4. *Longman Dictionary of Contemporary English* (LDOCE). <https://www.ldoceonline.com/dictionary/> kèm từ cần tra. Đã mở: big, breathtaking, cash, catch-up, comfortable, convert, crash, emergency, experience, fit, get-back, increase, left, near, pay, permit, quarter, reject, separate, split, television, vegetarian, well.
5. Pearson (2017). *How long does it take to learn a language?* <https://www.pearson.com/content/dam/one-dot-com/one-dot-com/pearson-languages/en-gb/blogs/GSE-learning-hours-report.pdf>
6. European Union. *Air passenger rights*. <https://europa.eu/youreurope/citizens/travel/passenger-rights/air/index_en.htm>
7. Disney & Le (2024). *Languages* 9(10), 327. <https://www.mdpi.com/2226-471X/9/10/327>
8. UNFPA, *8 billion*: <https://www.unfpa.org/8billion>; Wikipedia, *World population* (mốc 15/11/2022, dẫn số liệu Liên Hợp Quốc): <https://en.wikipedia.org/wiki/World_population>. Trang un.org từ chối truy cập.
