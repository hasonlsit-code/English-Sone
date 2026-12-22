// 8 applied grammar lessons targeting the highest-frequency mistakes of Vietnamese learners
// in both everyday communication and IELTS Speaking/Writing.
import type { GrammarLesson } from "@/lib/grammar";

export const GRAMMAR_APPLIED: GrammarLesson[] = [
  {
    id: "articles-a-an-the",
    title: "Mạo từ a / an / the & Không mạo từ",
    titleEn: "Articles (a, an, the, Ø)",
    level: "A1",
    summary:
      "Lỗi mất điểm số 1 của người Việt vì tiếng Việt không có mạo từ. Nắm 4 quy tắc cốt lõi giúp câu nói tự nhiên và chuẩn ngữ pháp ngay lập tức.",
    spokenTip:
      "Khi nói nhanh, đọc lướt 'a' thành /ə/, 'an' thành /ən/ và nối phụ âm trước nó ('work‿as‿an accountant'). Trước nguyên âm đọc 'the' thành /ðiː/ ('the airport').",
    formulas: [
      { label: "Nhắc lần đầu / Nghề nghiệp", formula: "a / an + danh từ đếm được số ít" },
      { label: "Đã xác định / Duy nhất / So sánh nhất", formula: "the + danh từ (số ít hoặc số nhiều)" },
      { label: "Nói chung / Bữa ăn / Phương tiện với by", formula: "Ø (không mạo từ) + danh từ số nhiều / không đếm được" },
    ],
    explanation: [
      "Dùng 'a' trước âm phụ âm (a university /juː/, a teacher) và 'an' trước âm nguyên âm (an hour /aʊ/, an engineer) — xét theo ÂM ĐỌC, không phải chữ cái.",
      "Bắt buộc dùng 'a/an' trước nghề nghiệp số ít: I'm a designer, She works as an accountant.",
      "Dùng 'the' khi cả hai người đều biết rõ đang nói về cái nào (Could you close the window?), hoặc trước so sánh nhất (the nearest bank).",
      "KHÔNG dùng 'the' khi nói chung về số nhiều/không đếm được (I like coffee, Dogs are friendly), bữa ăn (have lunch) và phương tiện sau 'by' (by motorbike, by bus).",
    ],
    signals: "an hour · a university · the nearest / the best · by bus · have breakfast · go to work",
    examples: [
      { en: "I work as an accountant in a small company.", vi: "Tôi làm kế toán tại một công ty nhỏ." },
      { en: "Excuse me, where is the nearest bank?", vi: "Xin lỗi, ngân hàng gần nhất ở đâu?" },
      { en: "I usually go to work by motorbike.", vi: "Tôi thường đi làm bằng xe máy." },
      { en: "Life in big cities is very fast-paced.", vi: "Cuộc sống ở các thành phố lớn rất hối hả." },
      { en: "I'll be ready in an hour.", vi: "Tôi sẽ sẵn sàng sau một tiếng nữa." },
    ],
    mistakes: [
      {
        wrong: "She is engineer.",
        right: "She is an engineer.",
        note: "Người Việt rất hay quên mạo từ 'a/an' trước danh từ nghề nghiệp số ít.",
      },
      {
        wrong: "I go to school by the bus.",
        right: "I go to school by bus.",
        note: "Sau 'by' chỉ phương tiện giao thông không bao giờ dùng 'a' hoặc 'the'.",
      },
      {
        wrong: "It takes a hour to get there.",
        right: "It takes an hour to get there.",
        note: "Chữ 'h' trong 'hour' câm (/aʊər/), bắt đầu bằng âm nguyên âm nên dùng 'an'.",
      },
      {
        wrong: "I love the coffee in the morning.",
        right: "I love coffee in the morning.",
        note: "Nói sở thích chung về đồ uống không dùng 'the' (chỉ dùng 'the coffee' khi nhắc 1 ly cụ thể).",
      },
    ],
    exercises: [
      {
        q: "My older brother works as ___ engineer in Singapore.",
        options: ["a", "an", "the", "Ø (không dùng)"],
        answer: 1,
        explain: "Trước nghề nghiệp bắt đầu bằng âm nguyên âm ('engineer' /ˌendʒɪˈnɪr/) dùng 'an'.",
      },
      {
        q: "I usually commute to the office by ___ motorbike.",
        options: ["a", "an", "the", "Ø (không dùng)"],
        answer: 3,
        explain: "Cụm phương tiện giao thông với 'by' không dùng mạo từ: 'by motorbike / by bus'.",
      },
      {
        q: "Excuse me, could you tell me where ___ nearest ATM is?",
        options: ["a", "an", "the", "Ø (không dùng)"],
        answer: 2,
        explain: "Trước so sánh nhất ('nearest') luôn dùng mạo từ xác định 'the'.",
      },
      {
        q: "Wait for me — I'll be back in ___ hour.",
        options: ["a", "an", "the", "one of"],
        answer: 1,
        explain: "'hour' có âm 'h' câm (/aʊər/) nên phải dùng 'an hour'.",
      },
      {
        q: "She graduated from ___ university in Australia.",
        options: ["a", "an", "the", "many"],
        answer: 0,
        explain: "'university' bắt đầu bằng âm phụ âm /j/ (/ˌjuːnɪˈvɜːrsəti/) nên dùng 'a university'.",
      },
    ],
  },
  {
    id: "countable-uncountable",
    title: "Danh từ đếm được & không đếm được",
    titleEn: "Countable & Uncountable Nouns",
    level: "A2",
    summary:
      "Tránh lỗi thêm '-s' bừa bãi vào các từ cực hay dùng trong công việc & IELTS như information, advice, feedback, luggage, furniture.",
    spokenTip:
      "Muốn đếm danh từ không đếm được khi nói, hãy ghép đơn vị phía trước: 'a piece of advice', 'some useful feedback', 'two bags' (thay cho 'two luggages').",
    formulas: [
      { label: "Đếm được số nhiều", formula: "many / a few / fewer + N(s/es) + V (số nhiều)" },
      { label: "Không đếm được", formula: "much / a little / less + N (KHÔNG thêm s) + V (số ít)" },
      { label: "Dùng được cho cả hai", formula: "a lot of / some / any / plenty of + N" },
    ],
    explanation: [
      "Nhiều danh từ trong tiếng Việt đếm được ('một lời khuyên', 'nhiều thông tin') nhưng trong tiếng Anh là KHÔNG ĐẾM ĐƯỢC: advice, information, feedback, news, luggage, furniture, traffic, equipment, research.",
      "Danh từ không đếm được KHÔNG bao giờ dùng với 'a/an' và KHÔNG thêm '-s', luôn chia động từ số ít (The news is great!).",
      "Dùng 'less' cho danh từ không đếm được (less sugar, less traffic) và 'fewer' cho danh từ đếm được số nhiều (fewer mistakes).",
      "'people' luôn là số nhiều (không thêm -s: many people are…) và 'news' tuy có -s nhưng là không đếm được số ít!",
    ],
    signals: "advice · information · feedback · luggage · furniture · traffic · news · equipment",
    examples: [
      { en: "Thank you for the helpful feedback.", vi: "Cảm ơn anh/chị vì phản hồi hữu ích." },
      { en: "Could you give me some advice on this?", vi: "Bạn cho mình xin chút lời khuyên về việc này được không?" },
      { en: "There is less traffic on Sunday mornings.", vi: "Sáng Chủ nhật ít kẹt xe hơn." },
      { en: "Can I get this latte with less sugar?", vi: "Cho mình ly latte này ít đường được không?" },
      { en: "All the information you need is on our website.", vi: "Mọi thông tin bạn cần đều có trên trang web của chúng tôi." },
    ],
    mistakes: [
      {
        wrong: "Thank you for giving me many useful informations.",
        right: "Thank you for giving me a lot of useful information.",
        note: "'information' không đếm được — không thêm '-s' và không dùng 'many'.",
      },
      {
        wrong: "She gave me a good advice.",
        right: "She gave me a piece of good advice / some good advice.",
        note: "Không dùng 'a/an' trực tiếp trước 'advice'.",
      },
      {
        wrong: "Can I have small sugar in my coffee?",
        right: "Can I have less sugar in my coffee?",
        note: "Lượng ít hơn cho danh từ không đếm được dùng 'less', không dùng 'small' hay 'few'.",
      },
      {
        wrong: "How many luggages are you checking in?",
        right: "How many bags are you checking in? / How much luggage do you have?",
        note: "'luggage' không đếm được (không thêm -s); muốn đếm số kiện thì dùng 'bags'.",
      },
    ],
    exercises: [
      {
        q: "Could you send me ___ about the new loan package?",
        options: ["an information", "some information", "many informations", "few information"],
        answer: 1,
        explain: "'information' là danh từ không đếm được, không thêm '-s' và không dùng 'an/many/few'.",
      },
      {
        q: "I'd like my iced tea with ___ sugar, please.",
        options: ["few", "fewer", "less", "small"],
        answer: 2,
        explain: "'sugar' không đếm được nên dùng 'less sugar'.",
      },
      {
        q: "The good news ___ that our team finished ahead of schedule.",
        options: ["is", "are", "were", "have"],
        answer: 0,
        explain: "'news' là danh từ không đếm được nên luôn chia động từ số ít ('is').",
      },
      {
        q: "We received very positive ___ from the client after the demo.",
        options: ["a feedback", "feedbacks", "feedback", "many feedback"],
        answer: 2,
        explain: "'feedback' là danh từ không đếm được — không dùng 'a' và không thêm '-s'.",
      },
      {
        q: "There are ___ people at the gym before 7 a.m.",
        options: ["less", "much", "fewer", "a little"],
        answer: 2,
        explain: "'people' là danh từ đếm được số nhiều nên dùng 'fewer'.",
      },
    ],
  },
  {
    id: "gerund-infinitive",
    title: "Động từ V-ing & to V thông dụng",
    titleEn: "Gerunds (V-ing) & Infinitives (to V)",
    level: "A2",
    summary:
      "Khi nào dùng V-ing và khi nào dùng to V sau động từ, tính từ và giới từ — xóa sạch lỗi 'look forward to hear' hay 'Would you mind to open'.",
    spokenTip:
      "Mẹo nhớ nhanh 1 giây: SAU MỌI GIỚI TỪ (in, on, at, for, about, of, without, look forward to…) luôn dùng V-ing!",
    formulas: [
      { label: "Nhóm V-ing (sở thích / cảm xúc / tránh né)", formula: "enjoy / mind / finish / avoid / suggest / keep + V-ing" },
      { label: "Nhóm to V (mong muốn / kế hoạch / lời hứa)", formula: "want / would like / decide / plan / promise / need + to V" },
      { label: "Sau giới từ (kể cả 'to' trong cụm cố định)", formula: "Giới từ (for, about, in, look forward to…) + V-ing" },
    ],
    explanation: [
      "Các động từ đi với V-ing cực hay gặp khi giao tiếp: enjoy, mind (Would you mind waiting?), suggest, finish, avoid, spend time.",
      "Các động từ đi với to V: want, would like, decide, plan, hope, need, manage, struggle (I struggled to keep up).",
      "Bẫy kinh điển trong email công việc: 'look forward to' có chữ 'to' là GIỚI TỪ nên phía sau PHẢI là V-ing ('I look forward to hearing from you').",
      "Sau tính từ dùng 'to V': It's easy to use, I'm happy to help, Nice to meet you.",
    ],
    signals: "Would you mind + V-ing · look forward to + V-ing · thank you for + V-ing · would like + to V",
    examples: [
      { en: "Would you mind waiting for a few minutes?", vi: "Bạn có phiền đợi vài phút không?" },
      { en: "I look forward to hearing from you soon.", vi: "Tôi mong sớm nhận được phản hồi từ anh/chị." },
      { en: "Thank you for helping me with the report.", vi: "Cảm ơn bạn đã giúp mình làm báo cáo." },
      { en: "I'd like to open a savings account.", vi: "Tôi muốn mở một tài khoản tiết kiệm." },
      { en: "She suggested meeting earlier next week.", vi: "Cô ấy đề nghị họp sớm hơn vào tuần tới." },
    ],
    mistakes: [
      {
        wrong: "I look forward to hear from you.",
        right: "I look forward to hearing from you.",
        note: "Trong 'look forward to', từ 'to' là giới từ nên động từ theo sau bắt buộc thêm '-ing'.",
      },
      {
        wrong: "Would you mind to open the window?",
        right: "Would you mind opening the window?",
        note: "Sau 'mind' luôn dùng V-ing.",
      },
      {
        wrong: "Thank you for help me today.",
        right: "Thank you for helping me today.",
        note: "Sau giới từ 'for' phải dùng V-ing ('for helping').",
      },
      {
        wrong: "What do you want eat tonight?",
        right: "What do you want to eat tonight?",
        note: "Sau 'want' luôn cần 'to' trước động từ thứ hai ('want to eat').",
      },
    ],
    exercises: [
      {
        q: "I look forward to ___ from you by Friday.",
        options: ["hear", "hearing", "heard", "be hear"],
        answer: 1,
        explain: "'look forward to + V-ing' là mẫu câu kết email công việc chuẩn.",
      },
      {
        q: "Would you mind ___ down the air conditioner a bit?",
        options: ["turn", "to turn", "turning", "turned"],
        answer: 2,
        explain: "Sau 'Would you mind' luôn dùng V-ing ('turning').",
      },
      {
        q: "Thanks so much for ___ the time to meet with us.",
        options: ["take", "taking", "to take", "took"],
        answer: 1,
        explain: "Sau giới từ 'for' luôn dùng động từ dạng V-ing.",
      },
      {
        q: "At first, I struggled ___ with the fast pace.",
        options: ["keep up", "keeping up", "to keep up", "kept up"],
        answer: 2,
        explain: "Cấu trúc chuẩn: 'struggle to + V' (chật vật để làm gì).",
      },
      {
        q: "My manager suggested ___ the demo to Thursday.",
        options: ["move", "to move", "moving", "moved"],
        answer: 2,
        explain: "Sau 'suggest' dùng V-ing ('suggested moving'), không dùng 'suggest to V'.",
      },
    ],
  },
  {
    id: "question-formation",
    title: "Đặt câu hỏi chuẩn & Câu hỏi lịch sự",
    titleEn: "Question Formation & Indirect Questions",
    level: "A2",
    summary:
      "Chữa triệt để lỗi quên đảo trợ động từ ('Where you live?') và biết cách đặt câu hỏi gián tiếp cực lịch sự khi giao tiếp với người lạ hoặc khách hàng.",
    spokenTip:
      "Khi đã mở đầu bằng 'Could you tell me…' hoặc 'Do you know…', vế sau KHÔNG ĐẢO NGỮ nữa — nói trật tự như câu kể bình thường!",
    formulas: [
      { label: "Câu hỏi trực tiếp (động từ thường)", formula: "(Wh-) + do / does / did + S + V(nguyên mẫu)?" },
      { label: "Câu hỏi gián tiếp lịch sự (Wh-)", formula: "Could you tell me / Do you know + Wh- + S + V?" },
      { label: "Câu hỏi gián tiếp Yes/No", formula: "Do you know + if / whether + S + V?" },
    ],
    explanation: [
      "Tiếng Việt giữ nguyên trật tự câu khi hỏi ('Bạn sống ở đâu?'), nên người Việt hay quên trợ động từ 'do/does/did'. Trong tiếng Anh, câu hỏi trực tiếp luôn đảo trợ động từ lên trước chủ ngữ.",
      "Khi nói chuyện với người lạ, khách hàng hoặc sếp, câu hỏi trực tiếp ('Where is the bank?') hơi thẳng; bọc bằng 'Could you tell me…' nghe lịch sự hơn nhiều.",
      "CỰC QUAN TRỌNG: Trong câu hỏi gián tiếp, chỉ đảo ngữ ở phần mở đầu ('Could you…'), phần câu hỏi lồng phía sau giữ nguyên trật tự S + V: 'Could you tell me where the station IS?' (không nói 'where is the station?').",
    ],
    signals: "Could you tell me… · Do you know… · Would you happen to know… · I was wondering if…",
    examples: [
      { en: "How long does it take to get to the airport?", vi: "Đi ra sân bay mất bao lâu?" },
      { en: "Could you tell me where the nearest bank is?", vi: "Bạn có thể chỉ giúp tôi ngân hàng gần nhất ở đâu không?" },
      { en: "Do you know what time the museum closes?", vi: "Bạn có biết bảo tàng đóng cửa lúc mấy giờ không?" },
      { en: "Do you know if this bus goes to the city center?", vi: "Bạn có biết xe buýt này có đi vào trung tâm không?" },
      { en: "Could you tell me how much the fee is?", vi: "Cho tôi hỏi phí giao dịch là bao nhiêu ạ?" },
    ],
    mistakes: [
      {
        wrong: "How long it takes to get there?",
        right: "How long does it take to get there?",
        note: "Câu hỏi trực tiếp ở hiện tại đơn phải có trợ động từ 'does' trước 'it'.",
      },
      {
        wrong: "Could you tell me where is the fitting room?",
        right: "Could you tell me where the fitting room is?",
        note: "Trong câu hỏi gián tiếp ('Could you tell me…'), vế sau KHÔNG đảo 'is' lên trước chủ ngữ.",
      },
      {
        wrong: "Do you know what time does the train leave?",
        right: "Do you know what time the train leaves?",
        note: "Bỏ 'does' và chia động từ 'leaves' như câu khẳng định sau 'Do you know…'.",
      },
    ],
    exercises: [
      {
        q: "Excuse me, could you tell me where ___?",
        options: ["is the gate 12", "the gate 12 is", "gate 12 is", "is gate 12"],
        answer: 2,
        explain: "Câu hỏi gián tiếp không đảo 'is' lên trước; số cửa không dùng 'the' ('gate 12 is').",
      },
      {
        q: "How long ___ to get to the airport by taxi?",
        options: ["it takes", "does it take", "is it take", "takes it"],
        answer: 1,
        explain: "Câu hỏi trực tiếp với động từ thường 'take' và chủ ngữ 'it' cần 'does it take'.",
      },
      {
        q: "Do you know ___ the flight is on time?",
        options: ["does", "if", "that is", "what"],
        answer: 1,
        explain: "Câu hỏi gián tiếp dạng Có/Không dùng 'if' hoặc 'whether'.",
      },
      {
        q: "Could you tell me what time ___?",
        options: ["does breakfast start", "breakfast starts", "starts breakfast", "is breakfast start"],
        answer: 1,
        explain: "Sau 'Could you tell me', giữ trật tự khẳng định S + V ('breakfast starts').",
      },
      {
        q: "Why ___ you call me yesterday?",
        options: ["wasn't", "didn't", "don't", "weren't"],
        answer: 1,
        explain: "'call' là động từ thường ở quá khứ ('yesterday') nên dùng trợ động từ 'didn't'.",
      },
    ],
  },
  {
    id: "future-forms",
    title: "3 cách nói Tương lai tự nhiên (will · going to · V-ing)",
    titleEn: "Future Forms (will, be going to, Present Continuous)",
    level: "A2",
    summary:
      "Người Việt hay dùng 'will' cho mọi câu tương lai, nhưng người bản xứ phân biệt rất rõ giữa quyết định tức thì, dự định sẵn và lịch hẹn đã chốt.",
    spokenTip:
      "Trong văn nói tự nhiên, 'I am going to' thường đọc gọn thành 'I'm gonna' (/aɪm ˈɡʌnə/), còn 'I will' luôn rút gọn thành 'I'll' (/aɪl/).",
    formulas: [
      { label: "Quyết định ngay lúc nói / Lời hứa", formula: "S + will ('ll) + V(nguyên mẫu)" },
      { label: "Dự định đã có sẵn / Dấu hiệu sắp xảy ra", formula: "S + am/is/are + going to + V(nguyên mẫu)" },
      { label: "Lịch hẹn đã chốt ngày giờ rõ ràng", formula: "S + am/is/are + V-ing + thời gian tương lai" },
    ],
    explanation: [
      "Dùng 'will ('ll)' khi bạn vừa mới quyết định tại chỗ (gọi món: 'I'll have the chicken', chốt mua: 'I'll take it', hứa hỗ trợ: 'I'll look into it right away').",
      "Dùng 'be going to' khi bạn đã có ý định trước lúc nói (Today, I'm going to work on the payment feature) hoặc thấy dấu hiệu rõ (Look at the clouds — it's going to rain).",
      "Dùng Hiện tại tiếp diễn (am/is/are + V-ing) cho lịch hẹn đã đặt sẵn với người khác (I'm meeting the client at 3 p.m. tomorrow).",
    ],
    signals: "I'll take it / I'll look into it · going to (kế hoạch/dấu hiệu) · meeting at 3 p.m. tomorrow",
    examples: [
      { en: "Great, I'll have the grilled chicken.", vi: "Tuyệt, tôi sẽ gọi món gà nướng." },
      { en: "Today, I'm going to work on the checkout bug.", vi: "Hôm nay tôi sẽ xử lý lỗi trang thanh toán." },
      { en: "Look at those dark clouds — it's going to rain!", vi: "Nhìn đám mây đen kìa — trời sắp mưa rồi!" },
      { en: "I'm meeting our Japanese client at two o'clock tomorrow.", vi: "Ngày mai lúc 2 giờ tôi có lịch họp với khách hàng Nhật." },
      { en: "Don't worry, I'll send you the file right away.", vi: "Đừng lo, tôi sẽ gửi tệp cho bạn ngay." },
    ],
    mistakes: [
      {
        wrong: "Look at the dark clouds! It will rain.",
        right: "Look at the dark clouds! It's going to rain.",
        note: "Dự đoán dựa vào dấu hiệu rõ rệt ngay trước mắt dùng 'be going to'.",
      },
      {
        wrong: "Today, I will going to finish the report.",
        right: "Today, I'm going to finish the report.",
        note: "Không bao giờ trộn 'will' với 'going to' — dùng 'am/is/are going to'.",
      },
      {
        wrong: "I'm going to take it! (khi vừa chốt mua hàng)",
        right: "OK, I'll take it!",
        note: "Quyết định tức thì tại quầy hàng/nhà hàng luôn dùng 'I'll…'.",
      },
    ],
    exercises: [
      {
        q: "The server just went down! — Don't worry, I ___ check the logs right away.",
        options: ["am going to", "'ll", "am checking", "checked"],
        answer: 1,
        explain: "Phản ứng / lời đề nghị giúp đỡ tức thì ngay lúc nói dùng 'will ('ll)'.",
      },
      {
        q: "Look at the sky! It ___ rain any minute now.",
        options: ["will", "is going to", "rains", "rained"],
        answer: 1,
        explain: "Có dấu hiệu rõ ràng trước mắt dùng 'is going to'.",
      },
      {
        q: "We've already booked the room. We ___ the client at 10 a.m. tomorrow.",
        options: ["are meeting", "will met", "meet to", "going to meet"],
        answer: 0,
        explain: "Lịch hẹn đã chốt sẵn giờ giấc, địa điểm dùng Hiện tại tiếp diễn ('are meeting').",
      },
      {
        q: "In today's stand-up: 'Today, I ___ work on the API integration.'",
        options: ["will going to", "am going to", "going to", "am go to"],
        answer: 1,
        explain: "Kế hoạch dự định trong ngày dùng 'am going to + V'.",
      },
      {
        q: "Twenty-two dollars? Okay, ___ it!",
        options: ["I'll take", "I'm taking", "I take", "I going to take"],
        answer: 0,
        explain: "Quyết định mua ngay tại thời điểm nói dùng 'I'll take it'.",
      },
    ],
  },
  {
    id: "linking-contrast",
    title: "Từ nối nguyên nhân & tương phản (Although · Despite · Because of)",
    titleEn: "Linking Words (Contrast & Cause)",
    level: "B1",
    summary:
      "Xóa sạch lỗi 'Although… but…' và 'Because… so…' kinh điển của người Việt; nâng thẳng điểm mạch lạc (Coherence) trong cả giao tiếp và IELTS.",
    spokenTip:
      "Quy tắc tối thượng: Trong 1 câu tiếng Anh, CHỈ dùng 1 từ nối — đã có 'Although' thì BỎ 'but', đã có 'Because' thì BỎ 'so'!",
    formulas: [
      { label: "Nhượng bộ + Mệnh đề (S + V)", formula: "Although / Even though + S + V, S + V (KHÔNG có 'but')" },
      { label: "Nhượng bộ + Cụm danh từ / V-ing", formula: "Despite / In spite of + N / V-ing, S + V" },
      { label: "Nguyên nhân + Cụm danh từ", formula: "Because of / Due to + N / V-ing (khác 'Because + S + V')" },
    ],
    explanation: [
      "Tiếng Việt luôn nói cặp đôi 'Mặc dù… nhưng…' và 'Bởi vì… nên…'. Khi dịch sang tiếng Anh, PHẢI bỏ vế thứ hai ('but' / 'so').",
      "'Although / Even though' đi với cả mệnh đề (S + V), còn 'Despite / In spite of' đi với danh từ hoặc V-ing (không thêm 'of' sau 'Despite'!).",
      "Tương tự, 'Because' đi với S + V, còn 'Because of / Due to' đi với danh từ ('due to heavy traffic').",
      "Trong văn nói tự nhiên và IELTS Speaking, có thể dùng 'Having said that,' hoặc 'However,' ở đầu câu sau để phản biện mềm mại.",
    ],
    signals: "Although + S + V · Despite + N/V-ing · Because of + N · However · Having said that",
    examples: [
      { en: "Although it was raining, we still went jogging.", vi: "Mặc dù trời mưa, chúng tôi vẫn đi chạy bộ." },
      { en: "Despite the heavy traffic, I arrived on time.", vi: "Bất chấp kẹt xe nặng, tôi vẫn đến đúng giờ." },
      { en: "The flight was delayed because of bad weather.", vi: "Chuyến bay bị hoãn vì thời tiết xấu." },
      { en: "Remote work saves time. Having said that, it can feel isolating.", vi: "Làm việc từ xa tiết kiệm thời gian. Tuy nhiên, nó có thể gây cảm giác cô lập." },
      { en: "Even though I was nervous, the presentation went well.", vi: "Dù khá hồi hộp nhưng buổi thuyết trình đã diễn ra tốt đẹp." },
    ],
    mistakes: [
      {
        wrong: "Although she is busy, but she always helps me.",
        right: "Although she is busy, she always helps me.",
        note: "Đã dùng 'Although' thì tuyệt đối KHÔNG dùng 'but' trong cùng một câu!",
      },
      {
        wrong: "Because it rained heavily, so we stayed home.",
        right: "Because it rained heavily, we stayed home.",
        note: "Không dùng đồng thời cả 'Because' và 'so' trong một câu.",
      },
      {
        wrong: "Despite of the high cost, many people still buy it.",
        right: "Despite the high cost, many people still buy it.",
        note: "'Despite' KHÔNG có 'of' (chỉ có 'In spite of').",
      },
      {
        wrong: "I was late because the traffic jam.",
        right: "I was late because of the traffic jam.",
        note: "'the traffic jam' là cụm danh từ nên phải dùng 'because of' (hoặc 'due to').",
      },
    ],
    exercises: [
      {
        q: "___ the high living costs, many young people still move to big cities.",
        options: ["Although", "Despite", "Despite of", "Because"],
        answer: 1,
        explain: "'the high living costs' là cụm danh từ và mang nghĩa tương phản → dùng 'Despite' (không có 'of').",
      },
      {
        q: "Although I studied late last night, ___ I still felt energetic this morning.",
        options: ["but", "so", "Ø (không điền)", "however"],
        answer: 2,
        explain: "Đã có 'Although' ở đầu câu thì không thêm 'but' hay từ nối thừa ở vế sau.",
      },
      {
        q: "Our flight to London was delayed ___ a technical issue.",
        options: ["because", "due to", "although", "so"],
        answer: 1,
        explain: "'a technical issue' là cụm danh từ chỉ nguyên nhân → dùng 'due to' (hoặc 'because of').",
      },
      {
        q: "___ working from home boosts productivity, it also has clear drawbacks.",
        options: ["Despite", "Even though", "Because of", "However"],
        answer: 1,
        explain: "Vế sau có đầy đủ chủ ngữ ('working from home') + động từ ('boosts') nên dùng 'Even though'.",
      },
      {
        q: "The plan sounds great. ___, we need to check the budget first.",
        options: ["Although", "Because", "Having said that", "Despite"],
        answer: 2,
        explain: "'Having said that,' đứng đầu câu mới theo sau bởi dấu phẩy để nêu góc nhìn cân bằng.",
      },
    ],
  },
  {
    id: "hedging-politeness",
    title: "Ngôn ngữ lịch sự & Làm mềm câu (Hedging)",
    titleEn: "Politeness & Hedging in Speech",
    level: "B1",
    summary:
      "Bí quyết giao tiếp công sở quốc tế và đạt IELTS Speaking 7.5+: tránh lối nói tuyệt đối, cộc lốc bằng các cấu trúc làm mềm tự nhiên.",
    spokenTip:
      "Trong môi trường quốc tế, nói 'I'm not sure I agree' hay 'It might be better to…' luôn thuyết phục hơn nhiều so với 'You are wrong' hay 'You must…'.",
    formulas: [
      { label: "Làm mềm ý kiến / xu hướng", formula: "S + tend to + V · I tend to think that… · In most cases…" },
      { label: "Bất đồng quan điểm chuyên nghiệp", formula: "I see your point, but… · I agree to some extent, however…" },
      { label: "Từ chối / báo tin xấu khéo léo", formula: "I'm afraid (that) + S + V · Would it be possible to…?" },
    ],
    explanation: [
      "Người học Châu Á hay dùng các từ tuyệt đối ('always', 'all people', 'never', 'must') khiến câu nói bị cứng hoặc thiếu khách quan trong thảo luận.",
      "Dùng 'tend to + V' (có xu hướng), 'generally' (nhìn chung), 'could / might' (có thể) giúp lập luận chín chắn và chuẩn học thuật.",
      "Khi góp ý lỗi cho đồng nghiệp hoặc nhân viên, mở đầu bằng 'I think there might be a small mistake…' luôn nhận được sự hợp tác tốt hơn.",
      "Khi từ chối lời mời hoặc yêu cầu, mở đầu bằng 'I'm afraid…' (= Tôi e là / Tiếc là…) thay cho 'No, I can't'.",
    ],
    signals: "tend to · to some extent · I'm afraid · I see your point, but · might / could · a bit",
    examples: [
      { en: "Young people tend to rely heavily on messaging apps.", vi: "Người trẻ có xu hướng phụ thuộc nhiều vào ứng dụng nhắn tin." },
      { en: "I see your point, but we also need to consider the cost.", vi: "Tôi hiểu ý bạn, nhưng ta cũng cần cân nhắc chi phí." },
      { en: "I'm afraid Mr. Smith isn't available at the moment.", vi: "Rất tiếc hiện tại ông Smith không tiện nghe máy." },
      { en: "I'm not entirely convinced that it works for everyone.", vi: "Tôi không hoàn toàn chắc cách này phù hợp với tất cả mọi người." },
      { en: "This option seems a bit expensive for our current budget.", vi: "Phương án này có vẻ hơi đắt so với ngân sách hiện tại." },
    ],
    mistakes: [
      {
        wrong: "You are wrong. Your plan is bad.",
        right: "I see your point, but I'm not sure this plan fits our timeline.",
        note: "Phản biện trực diện kiểu 'You are wrong' bị xem là thiếu chuyên nghiệp trong văn hóa công sở phương Tây.",
      },
      {
        wrong: "I trend to think remote work is better.",
        right: "I tend to think remote work is better.",
        note: "'trend' là danh từ (xu hướng), động từ đúng là 'tend to'.",
      },
      {
        wrong: "I am agree to some extent.",
        right: "I agree to some extent.",
        note: "'agree' là động từ thường — tuyệt đối không thêm 'am' phía trước!",
      },
    ],
    exercises: [
      {
        q: "Busy office workers ___ skip breakfast during the week.",
        options: ["trend to", "tend to", "intend", "are tend to"],
        answer: 1,
        explain: "'tend to + V' diễn tả xu hướng chung một cách khách quan, mềm mại.",
      },
      {
        q: "___ I won't be able to join the meeting at three.",
        options: ["I'm scary", "I'm afraid", "I worry that", "I fear to"],
        answer: 1,
        explain: "'I'm afraid…' là cụm làm mềm lời từ chối hoặc tin không vui cực chuẩn.",
      },
      {
        q: "I ___ with you to some extent, though there are still risks.",
        options: ["am agree", "agree", "agreeing", "have agree"],
        answer: 1,
        explain: "'agree' là động từ thường, dùng trực tiếp 'I agree'.",
      },
      {
        q: "Which response sounds most polite when disagreeing in a meeting?",
        options: [
          "No, that idea makes no sense.",
          "You are wrong about the customers.",
          "I see your point, but our customers might prefer a simpler flow.",
          "I totally disagree and stop talking.",
        ],
        answer: 2,
        explain: "Ghi nhận quan điểm đối phương trước ('I see your point, but…') kèm hedging ('might') là chuẩn giao tiếp chuyên nghiệp.",
      },
      {
        q: "In the long run, overworking ___ lead to burnout.",
        options: ["must always", "could", "definitely will to", "is"],
        answer: 1,
        explain: "Dùng động từ khuyết thiếu 'could' để nhận định hệ quả một cách chín chắn, khách quan.",
      },
    ],
  },
  {
    id: "phrasal-verbs-core",
    title: "Cụm động từ sinh tồn (Phrasal Verbs)",
    titleEn: "Essential Phrasal Verbs",
    level: "B1",
    summary:
      "Làm chủ nhóm cụm động từ xuất hiện dày đặc nhất trong giao tiếp thực tế và công sở: look into, figure out, catch up with, put off, run out of, pick up.",
    spokenTip:
      "Nhớ quy tắc vàng về đại từ: với cụm động từ tách được, đại từ (it / them / me) PHẢI kẹp ở giữa: 'check it out', 'pick it up', 'try it on'!",
    formulas: [
      { label: "Tách được + Đại từ (it / them)", formula: "V + it/them + tiểu từ (pick it up · try it on · figure it out)" },
      { label: "Không tách được (2 từ)", formula: "look into (kiểm tra) · get off (xuống xe) · deal with (xử lý)" },
      { label: "Cụm 3 từ siêu ăn điểm", formula: "catch up with · run out of · come up with · get along with" },
    ],
    explanation: [
      "Người bản xứ cực kỳ chuộng Phrasal Verbs khi nói thay cho từ Latin dài dòng: 'look into' (kiểm tra/điều tra), 'put off' (trì hoãn), 'figure out' (tìm ra cách giải quyết).",
      "Trong công sở & IT: 'get back to someone' (phản hồi lại ai), 'walk someone through' (hướng dẫn từng bước), 'follow up on' (theo dõi tiến độ).",
      "Trong đời sống: 'pick up' (đón ai / ghé lấy đồ / học lỏm kỹ năng), 'run out of' (hết sạch thứ gì), 'catch up with' (gặp hàn huyên hoặc bắt kịp tiến độ).",
      "Cẩn thận trật tự từ: nói 'try the shirt on' hoặc 'try on the shirt' đều được, NHƯNG khi thay bằng 'it' chỉ được nói 'try it on' (cấm nói 'try on it').",
    ],
    signals: "look into · figure out · get back to · pick up · run out of · put off · catch up with",
    examples: [
      { en: "I'm sorry about that. I'll look into it right away.", vi: "Rất xin lỗi quý khách. Tôi sẽ kiểm tra ngay lập tức." },
      { en: "Thanks for getting back to me so quickly.", vi: "Cảm ơn anh/chị đã phản hồi nhanh như vậy." },
      { en: "We ran out of coffee in the office pantry.", vi: "Khu pantry văn phòng hết sạch cà phê rồi." },
      { en: "Don't worry, we'll figure it out together.", vi: "Đừng lo, chúng ta sẽ cùng tìm ra cách giải quyết." },
      { en: "Let's not put off this meeting until next week.", vi: "Đừng trì hoãn cuộc họp này sang tuần sau nhé." },
    ],
    mistakes: [
      {
        wrong: "Can I try on it?",
        right: "Can I try it on?",
        note: "Đại từ 'it/them' luôn đứng GIỮA động từ và tiểu từ ('try it on', 'check it out').",
      },
      {
        wrong: "Which stop should I get down?",
        right: "Which stop should I get off at?",
        note: "Xuống xe buýt/tàu là 'get off', không dịch thẳng thành 'get down'.",
      },
      {
        wrong: "We have out of milk.",
        right: "We've run out of milk.",
        note: "Thiếu động từ 'run' trong cụm 'run out of' (hết sạch thứ gì).",
      },
    ],
    exercises: [
      {
        q: "Your card was blocked? Let me ___ it right away.",
        options: ["look into", "look up", "look after", "look out"],
        answer: 0,
        explain: "'look into' = kiểm tra, tìm hiểu nguyên nhân vấn đề.",
      },
      {
        q: "This jacket looks great. Can I ___?",
        options: ["try on it", "try it on", "wear on it", "test it on"],
        answer: 1,
        explain: "Đại từ 'it' bắt buộc đứng giữa 'try' và 'on': 'try it on'.",
      },
      {
        q: "Thanks for ___ to me about the updated contract.",
        options: ["getting back", "coming back", "turning back", "giving back"],
        answer: 0,
        explain: "'get back to someone' = liên lạc / phản hồi lại cho ai.",
      },
      {
        q: "We need to buy more paper — the printer has ___ it.",
        options: ["run away from", "run out of", "put off", "picked up"],
        answer: 1,
        explain: "'run out of something' = hết sạch thứ gì.",
      },
      {
        q: "It's a tricky bug, but I'm sure our team can ___.",
        options: ["figure out it", "figure it out", "find it up", "solve out it"],
        answer: 1,
        explain: "'figure it out' = tìm ra lời giải / hiểu ra vấn đề (đại từ 'it' đứng giữa).",
      },
    ],
  },
];
