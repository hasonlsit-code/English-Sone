// 12 grammar lessons for Vietnamese learners (formula, explanation, examples, common mistakes, exercises).
import type { GrammarLesson } from "@/lib/grammar";

export const GRAMMAR_DATA: GrammarLesson[] = [
  {
    "id": "present-simple",
    "title": "Thì hiện tại đơn",
    "titleEn": "Present Simple",
    "summary": "Thì hiện tại đơn được dùng để diễn tả một sự thật hiển nhiên, một thói quen hoặc một hành động lặp đi lặp lại ở hiện tại.",
    "formulas": [
      {
        "label": "Khẳng định",
        "formula": "S + V(s/es) + O / S + am/is/are + N/Adj"
      },
      {
        "label": "Phủ định",
        "formula": "S + do/does + not + V(nguyên mẫu) / S + am/is/are + not + N/Adj"
      },
      {
        "label": "Nghi vấn",
        "formula": "Do/Does + S + V(nguyên mẫu)? / Am/Is/Are + S + N/Adj?"
      }
    ],
    "explanation": [
      "Diễn tả một chân lý hoặc sự thật hiển nhiên (Ví dụ: Mặt trời mọc ở đằng Đông).",
      "Diễn tả thói quen, sở thích hoặc những hành động lặp đi lặp lại hàng ngày.",
      "Diễn tả lịch trình, thời khóa biểu đã được sắp đặt sẵn (như giờ tàu chạy, lịch thi đấu).",
      "Lưu ý chia động từ: Thêm 's' hoặc 'es' khi chủ ngữ là ngôi thứ 3 số ít (He, She, It, Danh từ số ít).",
      "Cách thêm 'es': Thêm vào sau các động từ kết thúc bằng: o, ch, s, x, sh, z (Ví dụ: goes, watches).",
      "Với động từ 'To be', ta chia thành 'am', 'is', hoặc 'are' tùy thuộc vào chủ ngữ."
    ],
    "signals": "Always, usually, often, sometimes, rarely, never, every day/week/month, once/twice a week.",
    "examples": [
      {
        "en": "The sun rises in the East.",
        "vi": "Mặt trời mọc ở hướng Đông."
      },
      {
        "en": "I drink coffee every morning.",
        "vi": "Tôi uống cà phê mỗi buổi sáng."
      },
      {
        "en": "She works as a nurse in a big hospital.",
        "vi": "Cô ấy làm y tá tại một bệnh viện lớn."
      },
      {
        "en": "They don't like playing video games.",
        "vi": "Họ không thích chơi trò chơi điện tử."
      },
      {
        "en": "The train leaves at 8:00 AM tomorrow.",
        "vi": "Tàu khởi hành vào lúc 8 giờ sáng mai."
      },
      {
        "en": "Do you go to the gym on weekends?",
        "vi": "Bạn có đi tập gym vào cuối tuần không?"
      }
    ],
    "mistakes": [
      {
        "wrong": "She go to school by bus.",
        "right": "She goes to school by bus.",
        "note": "Quên chia động từ khi chủ ngữ là ngôi thứ 3 số ít (She)."
      },
      {
        "wrong": "He doesn't likes apples.",
        "right": "He doesn't like apples.",
        "note": "Khi đã dùng trợ động từ 'does/doesn't', động từ chính phải ở dạng nguyên mẫu không chia."
      },
      {
        "wrong": "I am play soccer every day.",
        "right": "I play soccer every day.",
        "note": "Người Việt hay dùng dư động từ 'to be' khi đang dùng động từ thường ở hiện tại đơn."
      },
      {
        "wrong": "Do she work here?",
        "right": "Does she work here?",
        "note": "Dùng sai trợ động từ; 'She' đi với 'Does', không đi với 'Do'."
      }
    ],
    "exercises": [
      {
        "q": "My father ___ the newspaper every morning.",
        "options": [
          "read",
          "reads",
          "reading",
          "is read"
        ],
        "answer": 1,
        "explain": "Chủ ngữ 'My father' là ngôi thứ 3 số ít, nên động từ 'read' phải thêm 's'."
      },
      {
        "q": "___ you often go to the cinema?",
        "options": [
          "Are",
          "Does",
          "Do",
          "Is"
        ],
        "answer": 2,
        "explain": "Chủ ngữ là 'you' nên ta dùng trợ động từ 'Do' cho câu hỏi."
      },
      {
        "q": "Water ___ at 100 degrees Celsius.",
        "options": [
          "boil",
          "boiling",
          "is boil",
          "boils"
        ],
        "answer": 3,
        "explain": "Đây là một sự thật hiển nhiên, 'Water' là danh từ không đếm được (tương đương ngôi thứ 3 số ít) nên thêm 's' vào động từ."
      },
      {
        "q": "She ___ not like spicy food.",
        "options": [
          "does",
          "do",
          "is",
          "are"
        ],
        "answer": 0,
        "explain": "Trong câu phủ định với động từ thường, chủ ngữ 'She' đi với trợ động từ 'does'."
      },
      {
        "q": "We usually ___ breakfast at 7 AM.",
        "options": [
          "has",
          "have",
          "having",
          "to have"
        ],
        "answer": 1,
        "explain": "Chủ ngữ 'We' là số nhiều, động từ giữ nguyên mẫu là 'have'."
      }
    ]
  },
  {
    "id": "present-continuous",
    "title": "Thì hiện tại tiếp diễn",
    "titleEn": "Present Continuous",
    "summary": "Thì hiện tại tiếp diễn dùng để diễn tả một hành động đang xảy ra tại thời điểm nói hoặc xung quanh thời điểm nói.",
    "formulas": [
      {
        "label": "Khẳng định",
        "formula": "S + am/is/are + V-ing"
      },
      {
        "label": "Phủ định",
        "formula": "S + am/is/are + not + V-ing"
      },
      {
        "label": "Nghi vấn (Câu hỏi)",
        "formula": "Am/Is/Are + S + V-ing?"
      },
      {
        "label": "Câu hỏi có từ để hỏi",
        "formula": "Wh- + am/is/are + S + V-ing?"
      }
    ],
    "explanation": [
      "Diễn tả hành động đang xảy ra tại thời điểm nói (ví dụ: đang học bài, đang ăn cơm).",
      "Diễn tả hành động đang diễn ra nhưng không nhất thiết phải ngay tại thời điểm nói (ví dụ: đang đọc một cuốn sách hay dạo gần đây).",
      "Diễn tả một kế hoạch hoặc sự sắp xếp chắc chắn sẽ xảy ra trong tương lai gần.",
      "Dùng với trạng từ 'always' để phàn nàn về một thói quen gây khó chịu.",
      "Không dùng thì này với các động từ chỉ cảm giác hoặc trạng thái (stative verbs) như: love, like, hate, want, know, understand.",
      "Quy tắc thêm 'ing': Tận cùng là 'e' thì bỏ 'e' thêm 'ing', từ một âm tiết kết thúc bằng phụ âm-nguyên âm-phụ âm thì gấp đôi phụ âm cuối."
    ],
    "signals": "now, right now, at the moment, at present, Look!, Listen!, Be quiet!, currently, these days",
    "examples": [
      {
        "en": "I am writing a blog post at the moment.",
        "vi": "Tôi đang viết một bài blog ngay lúc này."
      },
      {
        "en": "She is not working today because she is sick.",
        "vi": "Hôm nay cô ấy không làm việc vì cô ấy bị ốm."
      },
      {
        "en": "Are you watching the football match on TV?",
        "vi": "Bạn có đang xem trận bóng đá trên TV không?"
      },
      {
        "en": "They are meeting their clients tomorrow afternoon.",
        "vi": "Họ sẽ gặp khách hàng của mình vào chiều mai (kế hoạch đã định)."
      },
      {
        "en": "He is always losing his keys!",
        "vi": "Anh ấy cứ hay làm mất chìa khóa suốt thôi! (Phàn nàn)"
      },
      {
        "en": "We are studying English to get a better job.",
        "vi": "Chúng tôi đang học tiếng Anh để có công việc tốt hơn."
      }
    ],
    "mistakes": [
      {
        "wrong": "I working in the office now.",
        "right": "I am working in the office now.",
        "note": "Người Việt thường quên động từ to-be 'am/is/are' khi chia thì tiếp diễn."
      },
      {
        "wrong": "She is listenning to music.",
        "right": "She is listening to music.",
        "note": "Từ 'listen' có trọng âm rơi vào âm tiết đầu, không gấp đôi phụ âm 'n'."
      },
      {
        "wrong": "I am wanting a cup of coffee.",
        "right": "I want a cup of coffee.",
        "note": "Động từ 'want' là động từ chỉ trạng thái, không dùng ở dạng tiếp diễn."
      },
      {
        "wrong": "They are moveing to a new house.",
        "right": "They are moving to a new house.",
        "note": "Động từ tận cùng bằng 'e' (move) phải bỏ 'e' trước khi thêm 'ing'."
      }
    ],
    "exercises": [
      {
        "q": "Look! The bus ___.",
        "options": [
          "comes",
          "is coming",
          "is comeing",
          "come"
        ],
        "answer": 1,
        "explain": "Có 'Look!' là dấu hiệu thì hiện tại tiếp diễn, 'come' bỏ 'e' thêm 'ing'."
      },
      {
        "q": "What ___ you ___ at the moment?",
        "options": [
          "do / do",
          "is / doing",
          "are / doing",
          "are / do"
        ],
        "answer": 2,
        "explain": "Chủ ngữ 'you' đi với to-be 'are', động từ chính thêm -ing."
      },
      {
        "q": "I can't talk right now. I ___ my homework.",
        "options": [
          "am doing",
          "do",
          "doing",
          "am do"
        ],
        "answer": 0,
        "explain": "'Right now' chỉ hành động đang xảy ra, công thức là S + am/is/are + V-ing."
      },
      {
        "q": "She is very annoying! She ___ her phone.",
        "options": [
          "is always lose",
          "always losing",
          "is always losing",
          "loses always"
        ],
        "answer": 2,
        "explain": "Dùng thì tiếp diễn với 'always' để diễn tả sự phàn nàn, bực bội."
      },
      {
        "q": "We ___ a party next Saturday. Do you want to come?",
        "options": [
          "has",
          "having",
          "are have",
          "are having"
        ],
        "answer": 3,
        "explain": "Dùng hiện tại tiếp diễn để chỉ một kế hoạch chắc chắn trong tương lai."
      }
    ]
  },
  {
    "id": "past-simple",
    "title": "Thì quá khứ đơn",
    "titleEn": "Past Simple",
    "summary": "Thì quá khứ đơn dùng để diễn tả một hành động đã xảy ra và kết thúc hoàn toàn trong quá khứ.",
    "formulas": [
      {
        "label": "Động từ Tobe (Khẳng định/Phủ định/Nghi vấn)",
        "formula": "S + was/were (+ not) + O / Was/Were + S + O?"
      },
      {
        "label": "Động từ thường (Khẳng định)",
        "formula": "S + V2/V-ed + O"
      },
      {
        "label": "Động từ thường (Phủ định)",
        "formula": "S + did not (didn't) + V-inf + O"
      },
      {
        "label": "Động từ thường (Nghi vấn)",
        "formula": "Did + S + V-inf + O?"
      }
    ],
    "explanation": [
      "Dùng để diễn tả một hành động đã xảy ra và chấm dứt tại một thời điểm cụ thể trong quá khứ.",
      "Dùng để kể lại một chuỗi các hành động xảy ra liên tiếp nhau trong quá khứ.",
      "Dùng để nói về một thói quen hoặc một tình trạng đã từng tồn tại trong quá khứ nhưng nay không còn nữa.",
      "Với động từ có quy tắc, ta thêm đuôi '-ed' vào sau động từ.",
      "Với động từ bất quy tắc, ta sử dụng cột thứ 2 trong bảng động từ bất quy tắc (V2).",
      "Khi đã sử dụng trợ động từ 'did' trong câu phủ định hoặc nghi vấn, động từ chính phải đưa về dạng nguyên thể (V-inf)."
    ],
    "signals": "yesterday, last (week/month/year), ago, in + năm trong quá khứ (e.g., in 1990), once upon a time",
    "examples": [
      {
        "en": "I visited my grandparents in the countryside last summer.",
        "vi": "Tôi đã đi thăm ông bà ở quê vào mùa hè năm ngoái."
      },
      {
        "en": "She didn't go to school yesterday because she was sick.",
        "vi": "Hôm qua cô ấy không đi học vì cô ấy bị ốm."
      },
      {
        "en": "Did you watch the football match on TV last night?",
        "vi": "Tối qua bạn có xem trận bóng đá trên tivi không?"
      },
      {
        "en": "He bought a new car two days ago.",
        "vi": "Anh ấy đã mua một chiếc xe hơi mới cách đây hai ngày."
      },
      {
        "en": "They were very happy at the party last Sunday.",
        "vi": "Họ đã rất vui vẻ tại bữa tiệc chủ nhật tuần trước."
      },
      {
        "en": "I finished my homework, had dinner, and then went to bed.",
        "vi": "Tôi đã làm xong bài tập, ăn tối rồi sau đó đi ngủ."
      }
    ],
    "mistakes": [
      {
        "wrong": "I didn't went to the cinema last night.",
        "right": "I didn't go to the cinema last night.",
        "note": "Sau trợ động từ 'didn't', động từ phải ở dạng nguyên thể, không chia quá khứ."
      },
      {
        "wrong": "She was buy a new dress yesterday.",
        "right": "She bought a new dress yesterday.",
        "note": "Không dùng 'was/were' đứng trước động từ thường ở thì quá khứ đơn."
      },
      {
        "wrong": "Did you saw my keys on the table?",
        "right": "Did you see my keys on the table?",
        "note": "Trong câu hỏi với 'Did', động từ chính phải chuyển về nguyên thể 'see'."
      },
      {
        "wrong": "They was at home an hour ago.",
        "right": "They were at home an hour ago.",
        "note": "Chủ ngữ số nhiều 'They' phải đi với động từ tobe 'were'."
      }
    ],
    "exercises": [
      {
        "q": "My father ___ a lot of photos when he was in Paris last year.",
        "options": [
          "takes",
          "took",
          "taken",
          "is taking"
        ],
        "answer": 1,
        "explain": "Câu có 'last year' là dấu hiệu quá khứ đơn, động từ 'take' chuyển sang quá khứ là 'took'."
      },
      {
        "q": "___ you go to the doctor yesterday morning?",
        "options": [
          "Do",
          "Are",
          "Were",
          "Did"
        ],
        "answer": 3,
        "explain": "Câu hỏi thì quá khứ đơn với động từ thường 'go' mượn trợ động từ 'Did'."
      },
      {
        "q": "We ___ very tired after the long trip last night.",
        "options": [
          "were",
          "was",
          "are",
          "did"
        ],
        "answer": 0,
        "explain": "Chủ ngữ 'We' đi với động từ tobe 'were' trong quá khứ."
      },
      {
        "q": "I ___ the email because I didn't have his address.",
        "options": [
          "not sent",
          "didn't sent",
          "didn't send",
          "wasn't send"
        ],
        "answer": 2,
        "explain": "Cấu trúc phủ định: didn't + V-inf. 'send' là dạng nguyên thể của 'sent'."
      },
      {
        "q": "Where ___ they stay when they visited Da Lat?",
        "options": [
          "did",
          "do",
          "were",
          "was"
        ],
        "answer": 0,
        "explain": "Câu hỏi có từ để hỏi (Wh-word) ở quá khứ đơn cần mượn trợ động từ 'did' trước chủ ngữ."
      }
    ]
  },
  {
    "id": "present-perfect",
    "title": "Thì hiện tại hoàn thành",
    "titleEn": "Present Perfect",
    "summary": "Thì hiện tại hoàn thành dùng để diễn tả một hành động đã xảy ra trong quá khứ nhưng kết quả vẫn còn lưu lại hoặc liên quan đến hiện tại.",
    "formulas": [
      {
        "label": "Khẳng định",
        "formula": "S + have/has + V3/V-ed"
      },
      {
        "label": "Phủ định",
        "formula": "S + have/has + not + V3/V-ed"
      },
      {
        "label": "Nghi vấn (Câu hỏi)",
        "formula": "Have/Has + S + V3/V-ed?"
      },
      {
        "label": "Cách chia trợ động từ",
        "formula": "I/You/We/They + have; He/She/It/Số ít + has"
      }
    ],
    "explanation": [
      "Diễn tả một hành động xảy ra trong quá khứ và kéo dài đến hiện tại.",
      "Diễn tả một trải nghiệm hoặc kinh nghiệm trong đời (thường dùng với ever, never).",
      "Diễn tả một hành động vừa mới xảy ra và để lại kết quả (thường dùng với just, recently).",
      "Diễn tả một hành động lặp đi lặp lại nhiều lần trong quá khứ.",
      "Diễn tả một hành động xảy ra tại một thời điểm không xác định rõ ràng trong quá khứ.",
      "Sử dụng 'Since' + mốc thời gian và 'For' + khoảng thời gian."
    ],
    "signals": "just, recently, lately, already, yet, ever, never, since, for, so far, until now, up to present.",
    "examples": [
      {
        "en": "I have lived in Hanoi for ten years.",
        "vi": "Tôi đã sống ở Hà Nội được mười năm rồi."
      },
      {
        "en": "She has just finished her homework.",
        "vi": "Cô ấy vừa mới làm xong bài tập về nhà."
      },
      {
        "en": "Have you ever been to Thailand?",
        "vi": "Bạn đã bao giờ đi Thái Lan chưa?"
      },
      {
        "en": "We haven't seen him since last Monday.",
        "vi": "Chúng tôi đã không gặp anh ấy kể từ thứ Hai tuần trước."
      },
      {
        "en": "They have watched this movie three times.",
        "vi": "Họ đã xem bộ phim này ba lần rồi."
      },
      {
        "en": "He has already eaten breakfast.",
        "vi": "Anh ấy đã ăn sáng rồi."
      }
    ],
    "mistakes": [
      {
        "wrong": "I have seen that film yesterday.",
        "right": "I saw that film yesterday.",
        "note": "Nếu có mốc thời gian xác định trong quá khứ (yesterday), phải dùng thì Quá khứ đơn, không dùng Hiện tại hoàn thành."
      },
      {
        "wrong": "She has lived here since five years.",
        "right": "She has lived here for five years.",
        "note": "'Five years' là một khoảng thời gian nên phải dùng 'for', 'since' chỉ đi với mốc thời gian."
      },
      {
        "wrong": "I have buy a new car.",
        "right": "I have bought a new car.",
        "note": "Sau have/has phải dùng động từ ở dạng quá khứ phân từ (V3/V-ed)."
      },
      {
        "wrong": "He have finished his work.",
        "right": "He has finished his work.",
        "note": "Chủ ngữ ngôi thứ ba số ít (He/She/It) phải đi với 'has', không dùng 'have'."
      }
    ],
    "exercises": [
      {
        "q": "I ___ my keys. I can't find them anywhere.",
        "options": [
          "lose",
          "have lost",
          "losted",
          "am losing"
        ],
        "answer": 1,
        "explain": "Hành động làm mất chìa khóa xảy ra trong quá khứ và để lại kết quả ở hiện tại (không tìm thấy)."
      },
      {
        "q": "She ___ for this company since 2015.",
        "options": [
          "has worked",
          "works",
          "have worked",
          "worked"
        ],
        "answer": 0,
        "explain": "Dấu hiệu 'since 2015' chỉ một hành động bắt đầu trong quá khứ kéo dài đến hiện tại, chủ ngữ 'She' đi với 'has'."
      },
      {
        "q": "Have you ___ eaten sushi before?",
        "options": [
          "since",
          "yet",
          "ever",
          "just"
        ],
        "answer": 2,
        "explain": "'Ever' thường dùng trong câu hỏi để hỏi về trải nghiệm (đã từng làm gì chưa)."
      },
      {
        "q": "They haven't finished the project ___.",
        "options": [
          "already",
          "never",
          "since",
          "yet"
        ],
        "answer": 3,
        "explain": "'Yet' dùng trong câu phủ định hoặc nghi vấn của thì Hiện tại hoàn thành, đứng cuối câu."
      },
      {
        "q": "We ___ each other for a long time.",
        "options": [
          "knew",
          "know",
          "have known",
          "has known"
        ],
        "answer": 2,
        "explain": "'For a long time' là dấu hiệu của thì Hiện tại hoàn thành. Chủ ngữ 'We' đi với 'have'."
      }
    ]
  },
  {
    "id": "comparison",
    "title": "So sánh hơn và so sánh nhất",
    "titleEn": "Comparatives & Superlatives",
    "summary": "Bài học cung cấp các công thức và quy tắc quan trọng để so sánh đặc điểm giữa hai hoặc nhiều sự vật, con người trong tiếng Anh.",
    "formulas": [
      {
        "label": "So sánh hơn (Tính từ/Trạng từ ngắn)",
        "formula": "S + V + adj/adv-er + than + Object/Noun/Pronoun"
      },
      {
        "label": "So sánh hơn (Tính từ/Trạng từ dài)",
        "formula": "S + V + more + adj/adv + than + Object/Noun/Pronoun"
      },
      {
        "label": "So sánh nhất (Tính từ/Trạng từ ngắn)",
        "formula": "S + V + the + adj/adv-est (+ Noun)"
      },
      {
        "label": "So sánh nhất (Tính từ/Trạng từ dài)",
        "formula": "S + V + the most + adj/adv (+ Noun)"
      }
    ],
    "explanation": [
      "Tính từ ngắn là những tính từ có 1 âm tiết (ví dụ: tall, short, fast).",
      "Tính từ dài là những tính từ có từ 2 âm tiết trở lên (ví dụ: expensive, beautiful, intelligent).",
      "Các tính từ 2 âm tiết kết thúc bằng đuôi -y, -le, -ow, -er được coi là tính từ ngắn (ví dụ: happy -> happier, narrow -> narrower).",
      "Đối với tính từ kết thúc bằng 'y', ta đổi 'y' thành 'i' rồi mới thêm đuôi -er hoặc -est.",
      "Một số trường hợp bất quy tắc phổ biến: good -> better -> best; bad -> worse -> worst; far -> farther/further -> farthest/furthest.",
      "Luôn phải có mạo từ 'the' đứng trước cấu trúc so sánh nhất."
    ],
    "signals": "than (trong so sánh hơn), the, of all, in the world, in my family (trong so sánh nhất)",
    "examples": [
      {
        "en": "My house is bigger than your house.",
        "vi": "Nhà của tôi lớn hơn nhà của bạn."
      },
      {
        "en": "She runs faster than her brother.",
        "vi": "Cô ấy chạy nhanh hơn anh trai mình."
      },
      {
        "en": "This dress is more expensive than that one.",
        "vi": "Chiếc váy này đắt hơn chiếc váy kia."
      },
      {
        "en": "Mount Everest is the highest mountain in the world.",
        "vi": "Đỉnh Everest là ngọn núi cao nhất thế giới."
      },
      {
        "en": "He is the most intelligent student in my class.",
        "vi": "Cậu ấy là học sinh thông minh nhất trong lớp tôi."
      },
      {
        "en": "Today is the worst day of my life.",
        "vi": "Hôm nay là ngày tồi tệ nhất trong đời tôi."
      }
    ],
    "mistakes": [
      {
        "wrong": "She is more taller than me.",
        "right": "She is taller than me.",
        "note": "Không dùng 'more' đi kèm với tính từ ngắn đã thêm đuôi '-er'."
      },
      {
        "wrong": "This car is the most fast.",
        "right": "This car is the fastest.",
        "note": "'Fast' là tính từ ngắn, phải dùng đuôi '-est' thay vì dùng 'most'."
      },
      {
        "wrong": "He is gooder than his friend.",
        "right": "He is better than his friend.",
        "note": "'Good' là tính từ bất quy tắc, dạng so sánh hơn là 'better'."
      },
      {
        "wrong": "Who is tallest person in your family?",
        "right": "Who is the tallest person in your family?",
        "note": "So sánh nhất luôn cần có mạo từ 'the' phía trước tính từ."
      }
    ],
    "exercises": [
      {
        "q": "Gold is _______ than silver.",
        "options": [
          "expensive",
          "more expensive",
          "most expensive",
          "the most expensive"
        ],
        "answer": 1,
        "explain": "Đây là câu so sánh hơn với tính từ dài 'expensive', ta dùng 'more + adj + than'."
      },
      {
        "q": "Who is the _______ student in the class?",
        "options": [
          "goodest",
          "better",
          "best",
          "well"
        ],
        "answer": 2,
        "explain": "So sánh nhất của tính từ bất quy tắc 'good' là 'the best'."
      },
      {
        "q": "It was the _______ movie I have ever seen.",
        "options": [
          "boringest",
          "more boring",
          "most boring",
          "boring"
        ],
        "answer": 2,
        "explain": "'Boring' là tính từ dài, cấu trúc so sánh nhất là 'the most + adj'."
      },
      {
        "q": "A laptop is _______ than a smartphone.",
        "options": [
          "heavyer",
          "heavier",
          "heavy",
          "more heavy"
        ],
        "answer": 1,
        "explain": "'Heavy' kết thúc bằng 'y', ta đổi 'y' thành 'i' rồi thêm 'er' thành 'heavier'."
      },
      {
        "q": "The Nile is the _______ river in the world.",
        "options": [
          "longer",
          "most long",
          "long",
          "longest"
        ],
        "answer": 3,
        "explain": "'Long' là tính từ ngắn, so sánh nhất dùng đuôi '-est'."
      }
    ]
  },
  {
    "id": "modal-verbs",
    "title": "Động từ khuyết thiếu",
    "titleEn": "Modal Verbs",
    "summary": "Động từ khuyết thiếu là các động từ hỗ trợ dùng để diễn tả khả năng, sự cho phép, nghĩa vụ hoặc lời khuyên trong tiếng Anh.",
    "formulas": [
      {
        "label": "Khẳng định",
        "formula": "S + Modal Verb + V (nguyên thể không To)"
      },
      {
        "label": "Phủ định",
        "formula": "S + Modal Verb + not + V (nguyên thể không To)"
      },
      {
        "label": "Nghi vấn",
        "formula": "Modal Verb + S + V (nguyên thể không To)?"
      }
    ],
    "explanation": [
      "Trong câu đầy đủ, sau động từ khuyết thiếu là động từ chính dạng nguyên thể. Câu trả lời ngắn thì có thể bỏ động từ chính: 'Yes, I can.'",
      "Không chia động từ khuyết thiếu theo ngôi (không thêm -s/-es ở ngôi thứ 3 số ít).",
      "Can/Could dùng để chỉ khả năng hoặc xin phép.",
      "Must dùng cho nghĩa vụ bắt buộc, trong khi Should dùng để đưa ra lời khuyên.",
      "May/Might dùng để chỉ sự dự đoán hoặc khả năng xảy ra không chắc chắn.",
      "Để tạo câu phủ định, chỉ cần thêm 'not' ngay sau động từ khuyết thiếu (viết tắt: can't, shouldn't, mustn't...)."
    ],
    "signals": "can, could, must, should, may, might, shall, will, would",
    "examples": [
      {
        "en": "I can swim very fast.",
        "vi": "Tôi có thể bơi rất nhanh."
      },
      {
        "en": "You should go to the doctor.",
        "vi": "Bạn nên đi khám bác sĩ."
      },
      {
        "en": "You mustn't smoke here.",
        "vi": "Bạn không được phép hút thuốc ở đây."
      },
      {
        "en": "It might rain this afternoon.",
        "vi": "Trời có thể sẽ mưa chiều nay."
      },
      {
        "en": "Could you open the door, please?",
        "vi": "Bạn có thể vui lòng mở cửa giúp tôi không?"
      },
      {
        "en": "We must finish our homework tonight.",
        "vi": "Chúng ta phải hoàn thành bài tập về nhà tối nay."
      }
    ],
    "mistakes": [
      {
        "wrong": "She cans play the piano.",
        "right": "She can play the piano.",
        "note": "Không thêm 's' vào sau động từ khuyết thiếu dù chủ ngữ là ngôi thứ ba số ít."
      },
      {
        "wrong": "I must to go now.",
        "right": "I must go now.",
        "note": "Sau động từ khuyết thiếu là động từ nguyên thể không có 'to'."
      },
      {
        "wrong": "He doesn't can drive.",
        "right": "He cannot drive.",
        "note": "Không dùng trợ động từ do/does để phủ định động từ khuyết thiếu."
      },
      {
        "wrong": "I will can help you.",
        "right": "I will be able to help you.",
        "note": "Không được sử dụng hai động từ khuyết thiếu đứng liền nhau."
      }
    ],
    "exercises": [
      {
        "q": "You ___ park your car here. It's a 'No Parking' zone.",
        "options": [
          "must",
          "mustn't",
          "should",
          "can"
        ],
        "answer": 1,
        "explain": "Dùng 'mustn't' để chỉ sự cấm đoán (không được phép)."
      },
      {
        "q": "___ you help me with this heavy box, please?",
        "options": [
          "Should",
          "Must",
          "Could",
          "May"
        ],
        "answer": 2,
        "explain": "Dùng 'Could' để đưa ra lời yêu cầu giúp đỡ một cách lịch sự."
      },
      {
        "q": "It's getting late. We ___ go home now.",
        "options": [
          "should",
          "mights",
          "can to",
          "shoulds"
        ],
        "answer": 0,
        "explain": "'Should' dùng để đưa ra lời khuyên hoặc ý kiến nên làm gì; các phương án khác sai ngữ pháp."
      },
      {
        "q": "She ___ speak three languages fluently.",
        "options": [
          "cans",
          "can to",
          "can",
          "could to"
        ],
        "answer": 2,
        "explain": "Động từ 'can' không chia theo ngôi và theo sau là động từ nguyên thể không 'to'."
      },
      {
        "q": "Take an umbrella. It ___ rain later.",
        "options": [
          "must",
          "shouldn't",
          "mustn't",
          "might"
        ],
        "answer": 3,
        "explain": "Dùng 'might' để diễn tả một khả năng có thể xảy ra trong tương lai nhưng không chắc chắn."
      }
    ]
  },
  {
    "id": "conditional-1",
    "title": "Câu điều kiện loại 1",
    "titleEn": "First Conditional",
    "summary": "Câu điều kiện loại 1 dùng để diễn tả một sự việc có thật hoặc có khả năng xảy ra ở hiện tại hoặc tương lai khi có một điều kiện nhất định.",
    "formulas": [
      {
        "label": "Khẳng định (Affirmative)",
        "formula": "If + S + V(s/es), S + will + V-inf"
      },
      {
        "label": "Phủ định (Negative)",
        "formula": "If + S + don't/doesn't + V-inf, S + will not (won't) + V-inf"
      },
      {
        "label": "Câu hỏi (Question)",
        "formula": "Will + S + V-inf + if + S + V(s/es)?"
      },
      {
        "label": "Với Unless (If... not)",
        "formula": "Unless + S + V(s/es), S + will + V-inf"
      }
    ],
    "explanation": [
      "Mệnh đề 'If' (mệnh đề điều kiện) sử dụng thì Hiện tại đơn (Present Simple).",
      "Mệnh đề chính (mệnh đề kết quả) sử dụng thì Tương lai đơn (Future Simple).",
      "Hai mệnh đề có thể đổi chỗ cho nhau; nếu mệnh đề 'If' đứng trước thì phải có dấu phẩy.",
      "Dùng để dự đoán một kết quả chắc chắn hoặc có khả năng cao sẽ xảy ra.",
      "Có thể dùng các động từ khuyết thiếu khác như 'can', 'may', 'must' trong mệnh đề chính để thay cho 'will'.",
      "'Unless' tương đương với 'If... not', mang nghĩa là 'Trừ khi'."
    ],
    "signals": "Dấu hiệu nhận biết: Trong câu thường xuất hiện các từ nối như 'If' (nếu), 'Unless' (trừ khi), 'As soon as' (ngay khi), 'Provided that' (miễn là).",
    "examples": [
      {
        "en": "If it rains, we will stay at home.",
        "vi": "Nếu trời mưa, chúng tôi sẽ ở nhà."
      },
      {
        "en": "If you study hard, you will pass the exam.",
        "vi": "Nếu bạn học hành chăm chỉ, bạn sẽ đỗ kỳ thi."
      },
      {
        "en": "I will call you if I have any news.",
        "vi": "Tôi sẽ gọi cho bạn nếu tôi có bất kỳ tin tức nào."
      },
      {
        "en": "If he doesn't hurry, he will miss the train.",
        "vi": "Nếu anh ấy không khẩn trương, anh ấy sẽ lỡ chuyến tàu."
      },
      {
        "en": "Unless she invites me, I won't go to the party.",
        "vi": "Trừ khi cô ấy mời tôi, nếu không tôi sẽ không đi dự tiệc."
      },
      {
        "en": "If you are hungry, you can eat the cake.",
        "vi": "Nếu bạn đói, bạn có thể ăn cái bánh đó."
      }
    ],
    "mistakes": [
      {
        "wrong": "If it will rain, we will stay at home.",
        "right": "If it rains, we will stay at home.",
        "note": "Người Việt hay dùng 'will' ở cả hai mệnh đề. Mệnh đề If phải dùng hiện tại đơn."
      },
      {
        "wrong": "If I am free tomorrow, I stay at home.",
        "right": "If I am free tomorrow, I will stay at home.",
        "note": "Thiếu 'will' ở mệnh đề chính khi nói về sự việc trong tương lai."
      },
      {
        "wrong": "Unless you don't study, you will fail.",
        "right": "Unless you study, you will fail.",
        "note": "'Unless' bản thân đã mang nghĩa phủ định, không dùng 'don't' phía sau."
      },
      {
        "wrong": "If he go to the market, he will buy food.",
        "right": "If he goes to the market, he will buy food.",
        "note": "Quên chia động từ ngôi thứ 3 số ít (he/she/it) trong mệnh đề If."
      }
    ],
    "exercises": [
      {
        "q": "If I ___ time, I will help you with your homework.",
        "options": [
          "will have",
          "have",
          "had",
          "having"
        ],
        "answer": 1,
        "explain": "Mệnh đề If dùng hiện tại đơn với chủ ngữ 'I' nên chọn 'have'."
      },
      {
        "q": "She will be late for the meeting if she ___ now.",
        "options": [
          "doesn't leave",
          "won't leave",
          "didn't leave",
          "not leave"
        ],
        "answer": 0,
        "explain": "Mệnh đề If ở thể phủ định của thì hiện tại đơn với chủ ngữ 'she' dùng 'doesn't leave'."
      },
      {
        "q": "If you eat too much fast food, you ___ weight.",
        "options": [
          "gain",
          "gained",
          "will gain",
          "would gain"
        ],
        "answer": 2,
        "explain": "Mệnh đề chính của câu điều kiện loại 1 dùng thì tương lai đơn 'will + V'."
      },
      {
        "q": "Unless you ___ a coat, you will catch a cold.",
        "options": [
          "don't wear",
          "will wear",
          "wears",
          "wear"
        ],
        "answer": 3,
        "explain": "'Unless' bằng 'If not', sau nó dùng thể khẳng định của hiện tại đơn."
      },
      {
        "q": "What ___ if you don't pass the exam?",
        "options": [
          "will you do",
          "do you do",
          "you will do",
          "did you do"
        ],
        "answer": 0,
        "explain": "Đây là câu hỏi ở mệnh đề chính, cấu trúc: Will + S + V-inf?"
      }
    ]
  },
  {
    "id": "conditional-2",
    "title": "Câu điều kiện loại 2",
    "titleEn": "Second Conditional",
    "summary": "Dùng để diễn tả những tình huống không có thật, giả định hoặc trái ngược với thực tế ở hiện tại hoặc tương lai.",
    "formulas": [
      {
        "label": "Câu khẳng định",
        "formula": "If + S + V2/ed (were), S + would/could/might + V-inf"
      },
      {
        "label": "Câu phủ định",
        "formula": "If + S + did not + V-inf, S + would/could + not + V-inf"
      },
      {
        "label": "Câu nghi vấn",
        "formula": "Would/Could + S + V-inf + if + S + V2/ed?"
      }
    ],
    "explanation": [
      "Mệnh đề If (mệnh đề điều kiện) chia ở thì Quá khứ đơn (Past Simple).",
      "Mệnh đề chính (mệnh đề kết quả) sử dụng động từ khuyết thiếu quá khứ như 'would', 'could', 'might' cộng với động từ nguyên mẫu.",
      "Động từ 'to be' trong mệnh đề If thường được chia là 'were' cho tất cả các ngôi (I/he/she/it/we/you/they) trong văn phong trang trọng.",
      "Dùng để nói về những mong muốn trái ngược với sự thật ở hiện tại.",
      "Dùng để đưa ra lời khuyên với cấu trúc 'If I were you, I would...'.",
      "Thứ tự của hai mệnh đề có thể thay đổi; nếu mệnh đề 'If' đứng trước thì phải có dấu phẩy ngăn cách."
    ],
    "signals": "Các cụm từ giả định: If, unless (if...not), as if, as though (trong ngữ cảnh không thực tế).",
    "examples": [
      {
        "en": "If I had a lot of money, I would travel around the world.",
        "vi": "Nếu tôi có nhiều tiền, tôi sẽ đi du lịch vòng quanh thế giới."
      },
      {
        "en": "If she were taller, she could become a model.",
        "vi": "Nếu cô ấy cao hơn, cô ấy có thể trở thành người mẫu."
      },
      {
        "en": "What would you do if you saw a ghost?",
        "vi": "Bạn sẽ làm gì nếu bạn nhìn thấy một con ma?"
      },
      {
        "en": "If I were you, I would buy that laptop.",
        "vi": "Nếu tôi là bạn, tôi sẽ mua chiếc máy tính xách tay đó."
      },
      {
        "en": "He would be happier if he didn't work so hard.",
        "vi": "Anh ấy sẽ hạnh phúc hơn nếu anh ấy không làm việc quá vất vả."
      },
      {
        "en": "If it rained tomorrow, we would cancel the picnic.",
        "vi": "Nếu ngày mai trời mưa (khó xảy ra), chúng tôi sẽ hủy buổi dã ngoại."
      }
    ],
    "mistakes": [
      {
        "wrong": "If I will have time, I would help you.",
        "right": "If I had time, I would help you.",
        "note": "Người Việt hay dùng 'will' sau 'If', nhưng mệnh đề điều kiện loại 2 phải dùng thì Quá khứ đơn."
      },
      {
        "wrong": "If he was here, he will fix it.",
        "right": "If he were/was here, he would fix it.",
        "note": "Lỗi kết hợp nhầm giữa loại 1 và loại 2; mệnh đề chính phải dùng 'would' thay vì 'will'."
      },
      {
        "wrong": "If I were you, I will buy it.",
        "right": "If I were you, I would buy it.",
        "note": "Lời khuyên 'If I were you' luôn đi kèm với 'would' để chỉ tình huống giả định."
      },
      {
        "wrong": "If I would win the lottery, I would buy a car.",
        "right": "If I won the lottery, I would buy a car.",
        "note": "Không dùng 'would' trong mệnh đề If."
      }
    ],
    "exercises": [
      {
        "q": "If I ___ the answer, I would tell you.",
        "options": [
          "know",
          "knew",
          "will know",
          "have known"
        ],
        "answer": 1,
        "explain": "Mệnh đề If của câu điều kiện loại 2 chia ở Quá khứ đơn (knew)."
      },
      {
        "q": "If he ___ rich, he would buy a private jet.",
        "options": [
          "is",
          "will be",
          "were",
          "has been"
        ],
        "answer": 2,
        "explain": "Trong câu điều kiện loại 2, 'to be' chia là 'were' cho tất cả các ngôi."
      },
      {
        "q": "What ___ you do if you won a million dollars?",
        "options": [
          "will",
          "do",
          "would",
          "did"
        ],
        "answer": 2,
        "explain": "Mệnh đề chính của câu điều kiện loại 2 dùng 'would + V-inf'."
      },
      {
        "q": "If they ___ so much, they wouldn't be so tired.",
        "options": [
          "don't work",
          "didn't work",
          "won't work",
          "aren't work"
        ],
        "answer": 1,
        "explain": "Cấu trúc phủ định của thì Quá khứ đơn trong mệnh đề If là 'didn't + V-inf'."
      },
      {
        "q": "She could go to the party if she ___ her homework.",
        "options": [
          "finished",
          "finishing",
          "will finish",
          "finish"
        ],
        "answer": 0,
        "explain": "Mệnh đề If cần chia ở thì Quá khứ đơn (finished) để phù hợp với 'could' ở mệnh đề chính."
      }
    ]
  },
  {
    "id": "passive-voice",
    "title": "Câu bị động",
    "titleEn": "Passive Voice",
    "summary": "Câu bị động được dùng khi ta muốn nhấn mạnh vào đối tượng chịu tác động của hành động thay vì người thực hiện hành động đó.",
    "formulas": [
      {
        "label": "Khẳng định",
        "formula": "S + be + V3/V-ed (+ by O)"
      },
      {
        "label": "Phủ định",
        "formula": "S + be + not + V3/V-ed (+ by O)"
      },
      {
        "label": "Nghi vấn",
        "formula": "Be + S + V3/V-ed (+ by O)?"
      },
      {
        "label": "Với động từ khuyết thiếu",
        "formula": "S + modal verb + be + V3/V-ed"
      }
    ],
    "explanation": [
      "Câu bị động dùng để nhấn mạnh hành động hoặc đối tượng nhận tác động.",
      "Tân ngữ (O) của câu chủ động trở thành chủ ngữ (S) của câu bị động.",
      "Động từ 'to be' phải được chia theo thì của câu chủ động và phù hợp với chủ ngữ mới.",
      "Động từ chính luôn ở dạng quá khứ phân từ (V3/V-ed).",
      "Nếu tác nhân là 'by me/you/him/her/them/people/someone', ta có thể lược bỏ.",
      "Vị trí trạng ngữ: Trạng từ chỉ nơi chốn + by O + trạng từ chỉ thời gian."
    ],
    "signals": "by (bởi), các cấu trúc thì (is/am/are + V3, was/were + V3, have been + V3)",
    "examples": [
      {
        "en": "The cake was made by my mother.",
        "vi": "Chiếc bánh được làm bởi mẹ tôi."
      },
      {
        "en": "English is spoken all over the world.",
        "vi": "Tiếng Anh được nói trên toàn thế giới."
      },
      {
        "en": "The window was broken yesterday.",
        "vi": "Cửa sổ đã bị vỡ ngày hôm qua."
      },
      {
        "en": "This project will be finished next week.",
        "vi": "Dự án này sẽ được hoàn thành vào tuần tới."
      },
      {
        "en": "The house is being cleaned right now.",
        "vi": "Ngôi nhà đang được dọn dẹp ngay lúc này."
      },
      {
        "en": "A new hospital has been built in this area.",
        "vi": "Một bệnh viện mới vừa được xây dựng ở khu vực này."
      }
    ],
    "mistakes": [
      {
        "wrong": "The car fixed by my father yesterday.",
        "right": "The car was fixed by my father yesterday.",
        "note": "Thiếu động từ 'to be'. Câu bị động luôn cần 'to be' đi kèm V3/V-ed."
      },
      {
        "wrong": "The bridge is built in 1902.",
        "right": "The bridge was built in 1902.",
        "note": "Sai thì của động từ 'to be'. Phải dùng 'was' vì có mốc quá khứ 'in 1902'."
      },
      {
        "wrong": "She was invite to the party.",
        "right": "She was invited to the party.",
        "note": "Quên không chia động từ chính ở dạng quá khứ phân từ (V3/V-ed)."
      },
      {
        "wrong": "The dinner cooked by she.",
        "right": "The dinner was cooked by her.",
        "note": "Sau 'by' phải dùng đại từ tân ngữ (her) chứ không dùng đại từ chủ ngữ (she)."
      }
    ],
    "exercises": [
      {
        "q": "The bridge ___ in 1995.",
        "options": [
          "built",
          "was built",
          "is built",
          "was build"
        ],
        "answer": 1,
        "explain": "Sự việc xảy ra trong quá khứ (1995) nên dùng bị động thì Quá khứ đơn: was/were + V3."
      },
      {
        "q": "Rice ___ in Vietnam.",
        "options": [
          "are grown",
          "is grow",
          "is grown",
          "grown"
        ],
        "answer": 2,
        "explain": "Rice là danh từ không đếm được nên dùng số ít 'is'. Đây là sự thật hiển nhiên ở hiện tại."
      },
      {
        "q": "The letter ___ yet.",
        "options": [
          "hasn't been sent",
          "not sent",
          "wasn't send",
          "is not sent"
        ],
        "answer": 0,
        "explain": "Dấu hiệu 'yet' dùng cho thì Hiện tại hoàn thành. Cấu trúc bị động: have/has + been + V3."
      },
      {
        "q": "Trees ___ along the street at the moment.",
        "options": [
          "are planted",
          "were planted",
          "are being planted",
          "will be planted"
        ],
        "answer": 2,
        "explain": "Dấu hiệu 'at the moment' dùng thì Hiện tại tiếp diễn. Cấu trúc bị động: am/is/are + being + V3."
      },
      {
        "q": "This problem can ___ easily.",
        "options": [
          "be solved",
          "solved",
          "is solved",
          "been solved"
        ],
        "answer": 0,
        "explain": "Sau động từ khuyết thiếu 'can' là cấu trúc: modal verb + be + V3."
      }
    ]
  },
  {
    "id": "relative-clauses",
    "title": "Mệnh đề quan hệ",
    "titleEn": "Relative Clauses",
    "summary": "Mệnh đề quan hệ là mệnh đề phụ dùng để bổ nghĩa cho danh từ đứng trước nó, giúp câu văn chi tiết và rõ nghĩa hơn.",
    "formulas": [
      {
        "label": "Thay thế cho danh từ chỉ người (Chủ ngữ)",
        "formula": "N (person) + WHO + V + O"
      },
      {
        "label": "Thay thế cho danh từ chỉ người (Tân ngữ)",
        "formula": "N (person) + WHOM + S + V"
      },
      {
        "label": "Thay thế cho danh từ chỉ vật",
        "formula": "N (thing) + WHICH + V + O / S + V"
      },
      {
        "label": "Thay thế cho sự sở hữu",
        "formula": "N (person/thing) + WHOSE + N + V/S+V"
      },
      {
        "label": "Mệnh đề quan hệ trạng ngữ (nơi chốn/thời gian)",
        "formula": "N (place/time) + WHERE/WHEN + S + V"
      }
    ],
    "explanation": [
      "Who: Dùng làm chủ ngữ hoặc tân ngữ thay thế cho danh từ chỉ người.",
      "Whom: Dùng làm tân ngữ thay thế cho danh từ chỉ người (trong văn viết trang trọng).",
      "Which: Dùng làm chủ ngữ hoặc tân ngữ thay thế cho danh từ chỉ vật hoặc cả một mệnh đề phía trước.",
      "That: Có thể thay thế cho Who, Whom, Which trong mệnh đề quan hệ xác định.",
      "Whose: Dùng để chỉ sở hữu cho danh từ chỉ người hoặc vật đứng trước đó.",
      "Where/When/Why: Dùng để thay thế cho các trạng từ chỉ nơi chốn, thời gian và lý do."
    ],
    "signals": "Who, Whom, Which, That, Whose, Where, When, Why",
    "examples": [
      {
        "en": "The man who lives next door is a doctor.",
        "vi": "Người đàn ông sống cạnh nhà tôi là một bác sĩ."
      },
      {
        "en": "The book which I bought yesterday is very interesting.",
        "vi": "Cuốn sách mà tôi mua hôm qua rất thú vị."
      },
      {
        "en": "That is the girl whose father is a famous singer.",
        "vi": "Đó là cô gái có bố là một ca sĩ nổi tiếng."
      },
      {
        "en": "I will never forget the day when we first met.",
        "vi": "Tôi sẽ không bao giờ quên ngày mà chúng ta gặp nhau lần đầu."
      },
      {
        "en": "The house where I was born is very small.",
        "vi": "Ngôi nhà nơi tôi sinh ra rất nhỏ."
      },
      {
        "en": "The woman whom you met at the party is my aunt.",
        "vi": "Người phụ nữ mà bạn gặp ở bữa tiệc là dì của tôi."
      }
    ],
    "mistakes": [
      {
        "wrong": "The girl who she is talking to you is my sister.",
        "right": "The girl who is talking to you is my sister.",
        "note": "Không lặp lại đại từ (she) sau đại từ quan hệ (who) vì 'who' đã đóng vai trò chủ ngữ."
      },
      {
        "wrong": "The house which I live in it is old.",
        "right": "The house which I live in is old.",
        "note": "Không lặp lại tân ngữ 'it' khi đã dùng đại từ quan hệ 'which' thay thế cho danh từ đó."
      },
      {
        "wrong": "My father, that is a lawyer, is 50 years old.",
        "right": "My father, who is a lawyer, is 50 years old.",
        "note": "Không dùng 'that' trong mệnh đề quan hệ không xác định (mệnh đề có dấu phẩy)."
      },
      {
        "wrong": "This is the car who I want to buy.",
        "right": "This is the car which I want to buy.",
        "note": "Dùng 'which' cho vật (car), không dùng 'who' (chỉ dùng cho người)."
      }
    ],
    "exercises": [
      {
        "q": "The boy ___ is wearing a blue shirt is my cousin.",
        "options": [
          "which",
          "who",
          "whom",
          "whose"
        ],
        "answer": 1,
        "explain": "Dùng 'who' để thay thế cho danh từ chỉ người 'The boy' đóng vai trò chủ ngữ."
      },
      {
        "q": "This is the village ___ I grew up.",
        "options": [
          "where",
          "which",
          "when",
          "that"
        ],
        "answer": 0,
        "explain": "Dùng 'where' để chỉ nơi chốn (ngôi làng)."
      },
      {
        "q": "The lady ___ laptop was stolen has called the police.",
        "options": [
          "who",
          "whom",
          "which",
          "whose"
        ],
        "answer": 3,
        "explain": "Dùng 'whose' để chỉ sự sở hữu (chiếc laptop của người phụ nữ)."
      },
      {
        "q": "The movie ___ we watched last night was boring.",
        "options": [
          "who",
          "whose",
          "which",
          "whom"
        ],
        "answer": 2,
        "explain": "Dùng 'which' để thay thế cho danh từ chỉ vật 'The movie'."
      },
      {
        "q": "The teacher to ___ I spoke yesterday was very helpful.",
        "options": [
          "who",
          "whom",
          "which",
          "that"
        ],
        "answer": 1,
        "explain": "Sau giới từ (to) chỉ người, ta phải dùng 'whom', không dùng 'who' hay 'that'."
      }
    ]
  },
  {
    "id": "reported-speech",
    "title": "Câu tường thuật",
    "titleEn": "Reported Speech",
    "summary": "Câu tường thuật được dùng để thuật lại lời nói của một người khác bằng cách thay đổi thì của động từ, đại từ và trạng ngữ chỉ thời gian.",
    "formulas": [
      {
        "label": "Câu trần thuật (Statements)",
        "formula": "S + said (that) / told someone (that) + S + V (lùi thì)"
      },
      {
        "label": "Câu hỏi Có/Không (Yes/No Questions)",
        "formula": "S + asked + (O) + if/whether + S + V (lùi thì)"
      },
      {
        "label": "Câu hỏi có từ để hỏi (Wh-questions)",
        "formula": "S + asked + (O) + Wh-word + S + V (lùi thì)"
      },
      {
        "label": "Câu mệnh lệnh (Commands/Requests)",
        "formula": "S + told/asked + O + (not) to + V-inf"
      }
    ],
    "explanation": [
      "Lùi thì của động từ: Khi động từ tường thuật ở thì quá khứ (said, told), động từ chính trong câu phải lùi một thì về quá khứ.",
      "Thay đổi đại từ: Đại từ nhân xưng và tính từ sở hữu cần thay đổi để phù hợp với ngữ cảnh của người tường thuật.",
      "Thay đổi trạng từ thời gian: 'Now' thành 'then', 'today' thành 'that day', 'yesterday' thành 'the day before', v.v.",
      "Thay đổi trạng từ nơi chốn: 'Here' đổi thành 'there', 'this' đổi thành 'that', 'these' đổi thành 'those'.",
      "Trình tự từ trong câu hỏi: Trong câu tường thuật, câu hỏi chuyển về dạng khẳng định (không dùng trợ động từ do/does/did và không đảo ngữ).",
      "Động từ tường thuật: Sử dụng 'said' khi không có tân ngữ và 'told' khi có tân ngữ theo sau."
    ],
    "signals": "Các động từ như: said, told, asked, wondered, wanted to know.",
    "examples": [
      {
        "en": "He said, 'I am tired now.' -> He said that he was tired then.",
        "vi": "Anh ấy nói: 'Bây giờ tôi đang mệt.' -> Anh ấy nói rằng lúc đó anh ấy đang mệt."
      },
      {
        "en": "She said, 'I will visit you tomorrow.' -> She said she would visit me the next day.",
        "vi": "Cô ấy nói: 'Tôi sẽ thăm bạn vào ngày mai.' -> Cô ấy nói cô ấy sẽ thăm tôi vào ngày hôm sau."
      },
      {
        "en": "'Do you like coffee?' he asked. -> He asked if I liked coffee.",
        "vi": "'Bạn có thích cà phê không?' anh ấy hỏi. -> Anh ấy hỏi liệu tôi có thích cà phê không."
      },
      {
        "en": "'Where do you live?' she asked me. -> She asked me where I lived.",
        "vi": "'Bạn sống ở đâu?' cô ấy hỏi tôi. -> Cô ấy hỏi tôi nơi tôi sống."
      },
      {
        "en": "'Don't shout,' the teacher said. -> The teacher told us not to shout.",
        "vi": "'Đừng hét lên,' giáo viên nói. -> Giáo viên bảo chúng tôi không được hét lên."
      },
      {
        "en": "My mom said, 'I bought this book yesterday.' -> My mom said she had bought that book the day before.",
        "vi": "Mẹ tôi nói: 'Mẹ đã mua quyển sách này hôm qua.' -> Mẹ nói mẹ đã mua quyển sách đó ngày hôm trước."
      }
    ],
    "mistakes": [
      {
        "wrong": "He told that he was busy.",
        "right": "He said that he was busy. / He told me that he was busy.",
        "note": "Sau 'told' bắt buộc phải có một tân ngữ (người nghe), còn 'said' thì không."
      },
      {
        "wrong": "She asked me where did I go.",
        "right": "She asked me where I went.",
        "note": "Trong câu tường thuật, không dùng trợ động từ (do/does/did) và không đảo ngữ như câu hỏi trực tiếp."
      },
      {
        "wrong": "He said he will come tomorrow.",
        "right": "He said he would come the next day.",
        "note": "Khi kể lại, 'will' thường lùi thành 'would' và 'tomorrow' đổi thành 'the next day'. Nếu ngày mai vẫn chưa tới, người bản ngữ có thể giữ nguyên 'will'."
      },
      {
        "wrong": "They asked me if I like pizza.",
        "right": "They asked me if I liked pizza.",
        "note": "Sau 'asked', 'like' thường lùi thành 'liked'. Khi nói chuyện hằng ngày, giữ 'like' cũng không bị coi là sai."
      }
    ],
    "exercises": [
      {
        "q": "Nam said, 'I am doing my homework.' -> Nam said that he ___ his homework.",
        "options": [
          "is doing",
          "was doing",
          "did",
          "has done"
        ],
        "answer": 1,
        "explain": "Thì hiện tại tiếp diễn (am doing) lùi một thì thành quá khứ tiếp diễn (was doing)."
      },
      {
        "q": "She asked me: 'Where is your mother now?' -> She asked me where my mother ___ then.",
        "options": [
          "is",
          "was",
          "was she",
          "is she"
        ],
        "answer": 1,
        "explain": "Câu hỏi Wh- trong lời nói gián tiếp không đảo ngữ và phải lùi thì 'is' thành 'was'."
      },
      {
        "q": "The doctor told me, '___ stay up late.'",
        "options": [
          "not to",
          "to not",
          "don't",
          "did not"
        ],
        "answer": 0,
        "explain": "Cấu trúc câu mệnh lệnh phủ định là 'told someone + not + to-V'."
      },
      {
        "q": "They said that they ___ that movie the night before.",
        "options": [
          "saw",
          "see",
          "had seen",
          "have seen"
        ],
        "answer": 2,
        "explain": "Dấu hiệu 'the night before' cho thấy câu trực tiếp ở thì quá khứ đơn, khi tường thuật lùi thành quá khứ hoàn thành (had seen)."
      },
      {
        "q": "He asked me ___ I was a student.",
        "options": [
          "that",
          "if",
          "what",
          "did"
        ],
        "answer": 1,
        "explain": "Với câu hỏi Yes/No, ta dùng 'if' hoặc 'whether' để mở đầu mệnh đề tường thuật."
      }
    ]
  },
  {
    "id": "prepositions-time-place",
    "title": "Giới từ in / on / at",
    "titleEn": "Prepositions: in, on, at",
    "summary": "Bài học này hướng dẫn cách sử dụng đúng các giới từ phổ biến In, On, At để chỉ thời gian và địa điểm trong tiếng Anh.",
    "formulas": [
      {
        "label": "Thời gian (Time)",
        "formula": "At (giờ/dịp lễ) / On (ngày/thứ) / In (tháng/năm/buổi/mùa)"
      },
      {
        "label": "Địa điểm (Place)",
        "formula": "At (điểm cụ thể) / On (bề mặt/đường) / In (không gian kín/khu vực lớn)"
      },
      {
        "label": "Quy tắc hình phễu",
        "formula": "At (Cụ thể nhất) > On (Cụ thể vừa) > In (Khái quát nhất)"
      }
    ],
    "explanation": [
      "Dùng 'At' cho thời gian cụ thể (giờ giấc) hoặc các địa điểm có tính chất là một điểm dừng chân, địa chỉ chính xác.",
      "Dùng 'On' cho các ngày trong tuần, ngày tháng cụ thể hoặc trên một bề mặt, tên đường.",
      "Dùng 'In' cho các khoảng thời gian dài như tháng, năm, mùa, thế kỷ và các khu vực địa lý lớn như thành phố, quốc gia.",
      "Ngoại lệ thời gian: 'in the morning/afternoon/evening' nhưng 'at night'.",
      "Phương tiện giao thông: Dùng 'on' cho xe bus, tàu hỏa, máy bay (có thể đi lại bên trong), nhưng 'in' cho xe hơi, taxi.",
      "Không dùng giới từ trước các từ: next, last, this, every (ví dụ: go next Monday, không nói go on next Monday)."
    ],
    "signals": "Các từ chỉ thời gian (7 a.m, Monday, 2023, summer) và các từ chỉ địa danh (Home, Street, City, School).",
    "examples": [
      {
        "en": "I usually get up at 6 o'clock.",
        "vi": "Tôi thường thức dậy vào lúc 6 giờ."
      },
      {
        "en": "My birthday is on October 20th.",
        "vi": "Sinh nhật của tôi vào ngày 20 tháng 10."
      },
      {
        "en": "We are going to visit Dalat in summer.",
        "vi": "Chúng tôi sẽ đi thăm Đà Lạt vào mùa hè."
      },
      {
        "en": "She is waiting for you at the bus stop.",
        "vi": "Cô ấy đang đợi bạn ở trạm xe buýt."
      },
      {
        "en": "There is a beautiful picture on the wall.",
        "vi": "Có một bức tranh đẹp ở trên tường."
      },
      {
        "en": "He lives in a big city.",
        "vi": "Anh ấy sống ở một thành phố lớn."
      }
    ],
    "mistakes": [
      {
        "wrong": "I will see you in Monday.",
        "right": "I will see you on Monday.",
        "note": "Phải dùng 'on' trước các ngày trong tuần."
      },
      {
        "wrong": "She lives at Le Loi street.",
        "right": "She lives on Le Loi street.",
        "note": "Dùng 'on' cho tên đường, chỉ dùng 'at' khi có số nhà cụ thể."
      },
      {
        "wrong": "I'm in the bus now.",
        "right": "I'm on the bus now.",
        "note": "Với phương tiện công cộng lớn, ta dùng 'on'."
      },
      {
        "wrong": "We arrived at night in 10 p.m.",
        "right": "We arrived at 10 p.m.",
        "note": "Trước giờ cụ thể luôn luôn dùng 'at'."
      }
    ],
    "exercises": [
      {
        "q": "The meeting starts ___ 9:30 a.m.",
        "options": [
          "in",
          "on",
          "at",
          "to"
        ],
        "answer": 2,
        "explain": "Dùng 'at' trước thời gian cụ thể (giờ giấc)."
      },
      {
        "q": "They moved to this house ___ 2015.",
        "options": [
          "in",
          "on",
          "at",
          "by"
        ],
        "answer": 0,
        "explain": "Dùng 'in' trước năm."
      },
      {
        "q": "Is your brother ___ home right now?",
        "options": [
          "in",
          "on",
          "at",
          "into"
        ],
        "answer": 2,
        "explain": "Cụm từ cố định 'at home' (ở nhà)."
      },
      {
        "q": "I'll see you ___ Sunday morning.",
        "options": [
          "in",
          "at",
          "of",
          "on"
        ],
        "answer": 3,
        "explain": "Mặc dù có 'morning' (thường dùng in), nhưng vì có 'Sunday' nên ta phải dùng giới từ 'on' cho ngày."
      },
      {
        "q": "The keys are ___ the table.",
        "options": [
          "in",
          "on",
          "at",
          "into"
        ],
        "answer": 1,
        "explain": "Dùng 'on' để chỉ vật nằm trên bề mặt của vật khác."
      }
    ]
  }
];
