import { ieltsExtraUnits } from "./ielts-extra";
import type { Track } from "./types";

/**
 * Bridge B1+ & IELTS Speaking Track (B1 → B2 / Band 7.0+).
 * Solves the #1 plateau for Vietnamese learners: moving from short A2 answers
 * to extended, fluent, idiomatic, well-structured speech (A.R.E.A, paraphrasing,
 * storytelling, hedging, comparing, and cause-effect collocations).
 */
export const ieltsBridgeTrack: Track = {
  id: "ielts",
  kind: "bridge",
  title: "Cầu nối B1+ & IELTS Speaking",
  subtitle: "12 bài chiến lược Part 1–2–3 & luyện đề cùng Sona AI",
  desc: "Phá vỡ trần trung cấp cho người Việt: 4 chủ đề, 12 bài từ khung mở ý A.R.E.A, diễn đạt vòng, Part 2 Cue Cards đến lập luận đa chiều Part 3 và thi thử tổng hợp cùng Sona IELTS Coach.",
  icon: "GraduationCap",
  levels: "B1 → B2",
  audience:
    "Sinh viên, người đi làm đã nói được câu cơ bản nhưng hay bị cụt ý, hoặc đang chuẩn bị thi IELTS Speaking 6.5–7.5+.",
  status: "available",
  units: [
    {
      id: "ielts-u1",
      title: "Mở rộng ý & Phản xạ tự nhiên (Part 1 & 2)",
      desc: "Hết trả lời cụt: mở rộng bằng A.R.E.A, paraphrase và kể chuyện mạch lạc.",
      lessons: [
        {
          id: "ielts-u1-l1",
          kind: "standard",
          title: "Extending answers with A.R.E.A",
          titleVi: "Mở rộng câu trả lời theo khung A.R.E.A",
          goal: "Trả lời câu hỏi quen thuộc dài 3–4 câu mạch lạc thay vì trả lời cụt 1 câu.",
          level: "B1",
          minutes: 12,
          grammarId: "present-simple",
          microGrammar: {
            title: "Công thức A.R.E.A chấm dứt bệnh 'trả lời cụt'",
            rule: "Answer (Trả lời thẳng) → Reason (Lý do) → Example (Ví dụ cụ thể) → Alternative (So sánh/thói quen khác). Áp dụng công thức này tự động tăng điểm Fluency & Coherence.",
            example:
              "I'm really into cooking (A) because it helps me unwind after work (R). For instance, I make pasta every Sunday (E).",
          },
          phrases: [
            {
              en: "I'm really into photography these days.",
              vi: "Dạo này mình cực kỳ mê nhiếp ảnh.",
              ipa: "/aɪm ˈrɪəli ˈɪntə fəˈtɒɡrəfi ðiːz deɪz/",
              pronunciationTip:
                "Nhấn 'REALLY' và 'TOG' (pho-TOG-raphy); thay thế hoàn hảo cho 'I very like'!",
              register: "neutral",
              chunks: ["I'm really into", "photography", "these days."],
              cloze: {
                target: "really into",
                distractors: ["very like", "much enjoy", "interesting in"],
                explain:
                  "'be really into + N/V-ing' là cụm tự nhiên Band 7+ thay cho 'I very like' (sai ngữ pháp).",
              },
              vietlish: {
                wrong: "I very like photography.",
                why: "Không bao giờ dùng 'very + động từ like'. Hãy dùng 'I really like…' hoặc 'I'm really into…'.",
              },
              pattern: {
                template: "I'm really into [running / podcasts / cooking] these days.",
                examples: [
                  "I'm really into podcasts these days.",
                  "I'm really into cooking Korean food.",
                ],
              },
            },
            {
              en: "It helps me unwind after a long day.",
              vi: "Nó giúp mình thư giãn sau một ngày dài.",
              ipa: "/ɪt helps miː ʌnˈwaɪnd ˈæftər ə lɒŋ deɪ/",
              pronunciationTip: "'unwind' nhấn âm 2 (/ʌnˈwaɪnd/); thay vì lặp lại mãi từ 'relax'.",
              register: "neutral",
              chunks: ["It helps me", "unwind", "after a long day."],
              cloze: {
                target: "unwind",
                distractors: ["unwinding", "relaxed", "resting"],
                explain:
                  "Sau 'help + O' dùng V nguyên mẫu ('help me unwind' = giúp tôi xả hơi, Band 7.5 Lexical Resource).",
              },
            },
            {
              en: "To give you an example, I go jogging every morning.",
              vi: "Lấy một ví dụ nhé, sáng nào mình cũng đi chạy bộ.",
              ipa: "/tə ɡɪv juː ən ɪɡˈzæmpl aɪ ɡoʊ ˈdʒɒɡɪŋ ˈevri ˈmɔːrnɪŋ/",
              pronunciationTip:
                "Nối 'give‿you‿an‿example' mượt mà; cụm mở ví dụ tự nhiên hơn hẳn 'For example' cứng nhắc.",
              register: "neutral",
              chunks: ["To give you an example,", "I go jogging", "every morning."],
              cloze: {
                target: "go jogging",
                distractors: ["do jogging", "play jogging", "make jogging"],
                explain:
                  "Hoạt động thể thao đuôi -ing dùng với 'go': go jogging, go swimming, go cycling.",
              },
              vietlish: {
                wrong: "I play jogging every morning.",
                why: "Người Việt hay dịch 'chơi thể thao' thành 'play' cho mọi môn — nhưng jogging/swimming phải dùng 'go + V-ing'.",
              },
            },
            {
              en: "It's a great way to recharge my batteries.",
              vi: "Đó là cách tuyệt vời để nạp lại năng lượng.",
              ipa: "/ɪts ə ɡreɪt weɪ tə ˌriːˈtʃɑːrdʒ maɪ ˈbætəriz/",
              pronunciationTip:
                "Cụm ẩn dụ tự nhiên (idiomatic language) dùng được cho hầu hết chủ đề sở thích/cuối tuần/du lịch.",
              register: "neutral",
              chunks: ["It's a great way", "to recharge", "my batteries."],
              cloze: {
                target: "recharge",
                distractors: ["full", "refill", "reload"],
                explain:
                  "Collocation tự nhiên: 'recharge my batteries' (nạp lại năng lượng tinh thần).",
              },
            },
            {
              en: "On the other hand, I rarely stay up late.",
              vi: "Mặt khác, mình hiếm khi thức khuya.",
              ipa: "/ɒn ði ˈʌðər hænd aɪ ˈrerli steɪ ʌp leɪt/",
              pronunciationTip: "'the' đứng trước nguyên âm 'other' đọc là /ðiː/ ('đi-ơ-đờ').",
              register: "neutral",
              chunks: ["On the other hand,", "I rarely", "stay up late."],
              cloze: {
                target: "stay up late",
                distractors: ["sleep late", "wake late", "go late"],
                explain: "'stay up late' = thức khuya (khác với 'sleep in' = ngủ nướng).",
              },
            },
            {
              en: "Whenever I have free time, I catch up with friends.",
              vi: "Bất cứ khi nào rảnh, mình đều gặp gỡ hàn huyên với bạn bè.",
              ipa: "/wenˈevər aɪ hæv friː taɪm aɪ kætʃ ʌp wɪð frendz/",
              pronunciationTip:
                "'catch up with' là phrasal verb cực ăn điểm, tự nhiên hơn nhiều so với 'meet and talk to friends'.",
              register: "neutral",
              chunks: ["Whenever I have free time,", "I catch up", "with friends."],
              cloze: {
                target: "catch up with",
                distractors: ["catch on with", "meet up to", "talk with up"],
                explain:
                  "'catch up with someone' = gặp gỡ, hỏi thăm chuyện gần đây của bạn bè/người thân.",
              },
            },
          ],
          dialogue: {
            context:
              "Buổi luyện IELTS Speaking Part 1: giám khảo hỏi về thói quen thư giãn cuối tuần.",
            speakers: { A: "Giám khảo", B: "Bạn" },
            you: "B",
            gist: {
              q: "Người học làm gì vào cuối tuần để thư giãn?",
              options: [
                "Ở nhà xem phim cả ngày",
                "Chạy bộ buổi sáng và gặp gỡ bạn bè uống cà phê",
                "Đi làm thêm cuối tuần",
              ],
              answer: 1,
            },
            lines: [
              [
                "A",
                "What do you usually do to relax on weekends?",
                "Cuối tuần bạn thường làm gì để thư giãn?",
              ],
              [
                "B",
                "I'm really into running these days because it helps me unwind after a long day.",
                "Dạo này mình rất mê chạy bộ vì nó giúp mình xả hơi sau ngày dài.",
              ],
              [
                "A",
                "That sounds healthy! Do you run alone or with others?",
                "Nghe lành mạnh đấy! Bạn chạy một mình hay cùng người khác?",
              ],
              [
                "B",
                "To give you an example, I go jogging every Sunday morning with a local club.",
                "Lấy ví dụ nhé, sáng Chủ nhật nào mình cũng chạy cùng một câu lạc bộ gần nhà.",
              ],
              ["A", "And what about in the afternoon?", "Thế còn buổi chiều thì sao?"],
              [
                "B",
                "Whenever I have free time, I catch up with friends over coffee. It's a great way to recharge my batteries.",
                "Mỗi khi rảnh mình thường gặp bạn bè uống cà phê. Đó là cách tuyệt vời để nạp lại năng lượng.",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 1,
                distractors: [
                  {
                    text: "I very like running. It is good.",
                    whyWrong:
                      "Sai 'very like' và câu quá ngắn/cụt, thiếu lý do theo khung A.R.E.A.",
                  },
                  {
                    text: "Yes, I always relax.",
                    whyWrong: "Trả lời chung chung, không nêu rõ hoạt động cụ thể để phát triển ý.",
                  },
                ],
              },
              {
                lineIndex: 5,
                distractors: [
                  {
                    text: "I play coffee with friends.",
                    whyWrong:
                      "Dịch thẳng từ tiếng Việt; phải dùng 'catch up with friends over coffee'.",
                  },
                  {
                    text: "In the afternoon I sleep late.",
                    whyWrong: "Sai ý nghĩa (ngủ trưa là 'take a nap') và quá đơn giản cho mức B1+.",
                  },
                ],
              },
            ],
          },
          tip: "Trong IELTS Speaking Part 1, độ dài đẹp nhất là 3–4 câu (~20–30 giây). Đừng chỉ nói 'Yes, I like it' — hãy luôn nối thêm 'because…' và một ví dụ thật của chính bạn.",
          aiMission: {
            scenario:
              "Sona đóng vai giám khảo IELTS Speaking Part 1 hỏi về chủ đề Hobbies & Weekends.",
            checklist: [
              "Mở đầu bằng 'I'm really into...' thay vì 'I like'",
              "Giải thích lý do dùng 'unwind' hoặc 'recharge my batteries'",
              "Đưa ra 1 ví dụ cụ thể theo khung A.R.E.A",
            ],
            openingEn: "Let's talk about your free time. What do you enjoy doing on weekends?",
            openingVi: "Hãy nói về thời gian rảnh của bạn. Cuối tuần bạn thích làm gì?",
          },
        },
        {
          id: "ielts-u1-l2",
          kind: "standard",
          title: "Paraphrasing & natural fillers",
          titleVi: "Diễn đạt vòng khi quên từ & từ nối tự nhiên",
          goal: "Giữ mạch nói liên tục ngay cả khi quên từ vựng, không đứng hình hay ngập ngừng.",
          level: "B1",
          minutes: 10,
          grammarId: "relative-clauses",
          microGrammar: {
            title: "Kỹ năng vàng Band 7+: Circumlocution (Nói vòng)",
            rule: "Ngay cả thí sinh Band 8.0 cũng có lúc quên từ! Thay vì im lặng 5 giây, dùng mệnh đề quan hệ mô tả công dụng: 'It's a kind of [loại] that you use to [công dụng]'.",
            example: "Quên từ 'kettle'? → 'It's a kitchen appliance that you use to boil water.'",
          },
          phrases: [
            {
              en: "I can't think of the exact word, but it's a kind of tool.",
              vi: "Mình không nhớ chính xác từ đó, nhưng nó là một loại dụng cụ.",
              ipa: "/aɪ kænt θɪŋk əv ði ɪɡˈzækt wɜːrd bʌt ɪts ə kaɪnd əv tuːl/",
              pronunciationTip: "Cụm cứu nguy chuyên nghiệp giúp giữ điểm Fluency thay vì im bặt.",
              register: "neutral",
              chunks: ["I can't think of", "the exact word,", "but it's a kind of tool."],
              cloze: {
                target: "exact word",
                distractors: ["true word", "correct speak", "right mean"],
                explain: "'the exact word' = từ chính xác.",
              },
            },
            {
              en: "It's something you use to keep food fresh.",
              vi: "Nó là thứ bạn dùng để giữ thực phẩm tươi.",
              ipa: "/ɪts ˈsʌmθɪŋ jə juːz tə kiːp fuːd freʃ/",
              pronunciationTip: "Cấu trúc mô tả đồ vật cực gọn (rút gọn đại từ quan hệ 'that').",
              register: "neutral",
              chunks: ["It's something", "you use to", "keep food fresh."],
              cloze: {
                target: "keep food fresh",
                distractors: ["make food newly", "stay food fresh", "hold food clean"],
                explain: "Cấu trúc 'keep + O + Adj': keep food fresh, keep the room clean.",
              },
            },
            {
              en: "That's a tough question, let me think.",
              vi: "Câu hỏi này khá hóc búa, để mình nghĩ chút nhé.",
              ipa: "/ðæts ə tʌf ˈkwestʃən ˈlemi θɪŋk/",
              pronunciationTip: "'tough' đọc là /tʌf/ (giống 'tắp'), không đọc là 'tau' hay 'tô'!",
              register: "neutral",
              chunks: ["That's a tough question,", "let me think."],
              cloze: {
                target: "tough question",
                distractors: ["heavy question", "strong question", "big asking"],
                explain: "'a tough question' = câu hỏi khó (collocation chuẩn bản xứ).",
              },
            },
            {
              en: "How should I put it? It feels quite stressful.",
              vi: "Nên diễn đạt thế nào nhỉ? Cảm giác khá căng thẳng.",
              ipa: "/haʊ ʃʊd aɪ pʊt ɪt ɪt fiːlz kwaɪt ˈstresfl/",
              pronunciationTip:
                "'How should I put it?' mua thêm 2 giây suy nghĩ mà nghe cực kỳ bản xứ.",
              register: "neutral",
              chunks: ["How should I put it?", "It feels", "quite stressful."],
              cloze: {
                target: "put it",
                distractors: ["speak it", "tell it", "talk it"],
                explain: "'How should I put it?' = Tôi nên diễn đạt chuyện này sao cho khéo nhỉ?",
              },
            },
            {
              en: "In other words, quality matters more than speed.",
              vi: "Nói cách khác, chất lượng quan trọng hơn tốc độ.",
              ipa: "/ɪn ˈʌðər wɜːrdz ˈkwɒləti ˈmætərz mɔːr ðæn spiːd/",
              pronunciationTip:
                "Động từ 'matters' = quan trọng (ngắn gọn và đẳng cấp hơn 'is more important').",
              register: "neutral",
              chunks: ["In other words,", "quality matters", "more than speed."],
              cloze: {
                target: "matters",
                distractors: ["important", "meaning", "cares"],
                explain: "'matter' là động từ (quan trọng): 'Quality matters more than speed.'",
              },
            },
            {
              en: "Actually, what I'm trying to say is that it saves money.",
              vi: "Thật ra điều mình muốn nói là nó tiết kiệm tiền.",
              ipa: "/ˈæktʃuəli wʌt aɪm ˈtraɪɪŋ tə seɪ ɪz ðæt ɪt seɪvz ˈmʌni/",
              pronunciationTip:
                "'Actually' đọc 3 âm /ˈæk-tʃu-li/, dùng để làm rõ hoặc chỉnh lại ý vừa nói.",
              register: "neutral",
              chunks: ["Actually,", "what I'm trying to say", "is that it saves money."],
              cloze: {
                target: "saves money",
                distractors: ["keeps money", "economies money", "less money"],
                explain: "Collocation chuẩn: 'save money / save time'.",
              },
              vietlish: {
                wrong: "Actually, it is very economy for money.",
                why: "'economy' là danh từ (nền kinh tế), không dùng như tính từ. Hãy nói 'It saves money' hoặc 'It's cost-effective'.",
              },
            },
          ],
          dialogue: {
            context: "Bạn mô tả một món đồ gia dụng hữu ích nhưng tạm quên tên tiếng Anh của nó.",
            speakers: { A: "Giám khảo", B: "Bạn" },
            you: "B",
            gist: {
              q: "Người học đã xử lý thế nào khi quên từ tiếng Anh của món đồ?",
              options: [
                "Chuyển sang nói tiếng Việt rồi dừng lại",
                "Mô tả công dụng bằng cấu trúc nói vòng để giữ mạch nói",
                "Xin đổi sang câu hỏi khác",
              ],
              answer: 1,
            },
            lines: [
              [
                "A",
                "What is one useful item in your kitchen?",
                "Một món đồ hữu ích trong bếp của bạn là gì?",
              ],
              [
                "B",
                "Oh, I can't think of the exact word, but it's something you use to cook food with hot air.",
                "Ồ, mình không nhớ chính xác từ đó, nhưng nó là thứ dùng khí nóng để nấu đồ ăn.",
              ],
              ["A", "Do you mean an air fryer?", "Ý bạn là nồi chiên không dầu à?"],
              [
                "B",
                "Yes, an air fryer! How should I put it? It makes cooking effortless.",
                "Đúng rồi, nồi chiên không dầu! Diễn đạt sao nhỉ? Nó giúp việc nấu nướng nhẹ tênh.",
              ],
              ["A", "Why do you like it so much?", "Sao bạn thích nó đến vậy?"],
              [
                "B",
                "In other words, it saves time and keeps the food healthy.",
                "Nói cách khác, nó tiết kiệm thời gian mà đồ ăn vẫn lành mạnh.",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 1,
                distractors: [
                  {
                    text: "Sorry, I forget the word. I don't know.",
                    whyWrong:
                      "Dừng hẳn mạch nói làm rớt điểm Fluency; hãy diễn tả công dụng bằng 'It's something you use to…'.",
                  },
                  {
                    text: "It is very economy for money.",
                    whyWrong: "Sai từ loại 'economy' và chưa trả lời món đồ là gì.",
                  },
                ],
              },
              {
                lineIndex: 5,
                distractors: [
                  {
                    text: "My mean is it make food fast.",
                    whyWrong: "Sai 'My mean is' và thiếu -s ở 'makes'.",
                  },
                  {
                    text: "I'm really into photography these days.",
                    whyWrong: "Lạc khỏi chủ đề đồ dùng nhà bếp.",
                  },
                ],
              },
            ],
          },
          tip: "Giám khảo IELTS đánh giá RẤT CAO khả năng nói vòng (paraphrasing) — vì đó là minh chứng bạn thực sự làm chủ ngôn ngữ chứ không chỉ học vẹt danh sách từ.",
        },
        {
          id: "ielts-u1-l3",
          kind: "standard",
          title: "Storytelling structure for Part 2",
          titleVi: "Kể chuyện mạch lạc 2 phút (Part 2)",
          goal: "Dẫn dắt câu chuyện quá khứ có bối cảnh, diễn biến và cảm xúc đúc kết rõ ràng.",
          level: "B1",
          minutes: 12,
          grammarId: "past-simple",
          microGrammar: {
            title: "Khung kể chuyện 4 nhịp (Bối cảnh → Bước ngoặt → Cảm xúc → Bài học)",
            rule: "Khi kể chuyện quá khứ (Part 2 hoặc kể chuyện đời thực), người Việt rất hay quên chia quá khứ đơn ở nửa sau câu chuyện. Neo các mốc thời gian ('Back then…', 'At first…', 'Looking back…') để giữ đúng thì.",
            example: "At first I struggled a lot, but eventually I got the hang of it.",
          },
          phrases: [
            {
              en: "I'd like to talk about a skill I picked up last year.",
              vi: "Mình muốn kể về một kỹ năng mình mới học được năm ngoái.",
              ipa: "/aɪd laɪk tə tɔːk əˈbaʊt ə skɪl aɪ pɪkt ʌp læst jɪr/",
              pronunciationTip:
                "'pick up a skill' = tự học / tiếp thu một kỹ năng (tự nhiên hơn 'learn a skill').",
              register: "neutral",
              chunks: ["I'd like to talk about", "a skill I picked up", "last year."],
              cloze: {
                target: "picked up",
                distractors: ["picked on", "took up to", "got on"],
                explain: "'pick up a skill/language' = học được một kỹ năng qua thực hành.",
              },
            },
            {
              en: "At first, I struggled to keep up.",
              vi: "Ban đầu, mình khá chật vật để theo kịp.",
              ipa: "/æt fɜːrst aɪ ˈstrʌɡld tə kiːp ʌp/",
              pronunciationTip: "'struggled' kết thúc bằng /d/; 'keep up' = bắt kịp nhịp độ.",
              register: "neutral",
              chunks: ["At first,", "I struggled", "to keep up."],
              cloze: {
                target: "struggled to",
                distractors: ["hard to", "difficult to", "struggling for"],
                explain:
                  "'struggle to + V' là động từ diễn tả việc gặp nhiều khó khăn rất sinh động.",
              },
              vietlish: {
                wrong: "At first, I very difficult to follow.",
                why: "Không dùng 'I + difficult' (phải là 'It was difficult for me' hoặc hay hơn: 'I struggled to keep up').",
              },
            },
            {
              en: "However, after a few weeks, I got the hang of it.",
              vi: "Tuy nhiên, sau vài tuần mình đã nắm được bí quyết của nó.",
              ipa: "/haʊˈevər ˈæftər ə fjuː wiːks aɪ ɡɒt ðə hæŋ əv ɪt/",
              pronunciationTip:
                "'get the hang of something' = bắt đầu làm thành thạo một việc gì đó (idiom cực tự nhiên!).",
              register: "neutral",
              chunks: ["However,", "after a few weeks,", "I got the hang of it."],
              cloze: {
                target: "got the hang of",
                distractors: ["got the hand of", "had the hold on", "caught the way"],
                explain: "Idiom chuẩn: 'get the hang of something' (nắm bắt được cách làm).",
              },
            },
            {
              en: "What stood out to me was how supportive everyone was.",
              vi: "Điều khiến mình ấn tượng nhất là mọi người hỗ trợ nhau rất nhiệt tình.",
              ipa: "/wʌt stʊd aʊt tə miː wʌz haʊ səˈpɔːrtɪv ˈevriwʌn wʌz/",
              pronunciationTip:
                "Cấu trúc mệnh đề danh ngữ 'What stood out to me was…' ghi điểm Grammatical Range cực mạnh!",
              register: "neutral",
              chunks: ["What stood out to me", "was how supportive", "everyone was."],
              cloze: {
                target: "stood out",
                distractors: ["stood up", "looked out", "came up"],
                explain: "'stand out' (quá khứ: 'stood out') = nổi bật, gây ấn tượng mạnh.",
              },
            },
            {
              en: "It turned out to be a rewarding experience.",
              vi: "Hóa ra đó lại là một trải nghiệm vô cùng xứng đáng.",
              ipa: "/ɪt tɜːrnd aʊt tə bi ə rɪˈwɔːrdɪŋ ɪkˈspɪriəns/",
              pronunciationTip:
                "'turned out' (hóa ra là) + 'rewarding' (bổ ích, xứng đáng công sức).",
              register: "neutral",
              chunks: ["It turned out to be", "a rewarding", "experience."],
              cloze: {
                target: "turned out",
                distractors: ["became out", "found out", "went out"],
                explain: "'turn out to be…' = hóa ra là, kết quả cuối cùng là.",
              },
            },
            {
              en: "Looking back, I'm really glad I didn't give up.",
              vi: "Nhìn lại thì mình thực sự mừng vì đã không bỏ cuộc.",
              ipa: "/ˈlʊkɪŋ bæk aɪm ˈrɪəli ɡlæd aɪ ˈdɪdnt ɡɪv ʌp/",
              pronunciationTip:
                "Câu kết Part 2 hoàn hảo: chuyển nhẹ từ quá khứ về cảm xúc hiện tại.",
              register: "neutral",
              chunks: ["Looking back,", "I'm really glad", "I didn't give up."],
              cloze: {
                target: "Looking back",
                distractors: ["Seeing back", "Watch back", "Turning behind"],
                explain:
                  "'Looking back,' = Khi nhìn lại (cụm kết chuyện tự nhiên nhất của người bản xứ).",
              },
            },
          ],
          dialogue: {
            context: "Bạn kể lại trải nghiệm học một kỹ năng mới cho người bạn nước ngoài nghe.",
            speakers: { A: "Rachel", B: "Bạn" },
            you: "B",
            gist: {
              q: "Trải nghiệm học kỹ năng mới của người học diễn ra như thế nào?",
              options: [
                "Rất dễ ngay từ ngày đầu tiên",
                "Lúc đầu chật vật nhưng sau vài tuần đã nắm được và thấy rất xứng đáng",
                "Bỏ cuộc sau hai tuần vì quá khó",
              ],
              answer: 1,
            },
            lines: [
              [
                "A",
                "Have you learned any new skills recently?",
                "Gần đây bạn có học thêm kỹ năng mới nào không?",
              ],
              [
                "B",
                "Yes! I'd like to talk about public speaking, a skill I picked up last year.",
                "Có chứ! Mình muốn kể về kỹ năng thuyết trình mà mình học được năm ngoái.",
              ],
              ["A", "Wow, was it intimidating at the beginning?", "Ồ, lúc đầu có thấy khớp không?"],
              [
                "B",
                "At first, I struggled to keep up. However, after a few weeks, I got the hang of it.",
                "Ban đầu mình chật vật lắm. Nhưng sau vài tuần thì mình bắt nhịp được.",
              ],
              ["A", "What helped you improve the most?", "Điều gì giúp bạn tiến bộ nhiều nhất?"],
              [
                "B",
                "What stood out to me was how supportive everyone was. Looking back, I'm really glad I didn't give up.",
                "Điều ấn tượng nhất là mọi người rất nhiệt tình hỗ trợ. Nhìn lại mình mừng vì đã không bỏ cuộc.",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 3,
                distractors: [
                  {
                    text: "At first, I very difficult. Then I know it.",
                    whyWrong:
                      "Sai cấu trúc 'I very difficult' và quên chia quá khứ 'knew'. Dùng 'I struggled to...' tự nhiên hơn nhiều.",
                  },
                  {
                    text: "It depends on the situation.",
                    whyWrong: "Rachel đang hỏi trải nghiệm thực tế của bạn lúc mới bắt đầu.",
                  },
                ],
              },
              {
                lineIndex: 5,
                distractors: [
                  {
                    text: "Seeing back, I am happy I don't give up.",
                    whyWrong: "Cụm đúng là 'Looking back' và vế sau là quá khứ 'didn't give up'.",
                  },
                  {
                    text: "I can't think of the exact word.",
                    whyWrong: "Chưa trả lời câu hỏi về yếu tố giúp bạn tiến bộ.",
                  },
                ],
              },
            ],
          },
          tip: "Trong IELTS Part 2, hãy dành 1 phút chuẩn bị ghi ra 4 cụm chuyển ý (At first → However → What stood out → Looking back) thay vì cố viết câu đầy đủ — bạn sẽ nói trơn tru đủ 2 phút!",
          aiMission: {
            scenario:
              "Sona đóng vai giám khảo IELTS Part 2 yêu cầu bạn kể về một kỹ năng hữu ích bạn đã học.",
            checklist: [
              "Giới thiệu kỹ năng dùng 'picked up'",
              "Kể khó khăn ban đầu & bước ngoặt bằng 'struggled to' và 'got the hang of it'",
              "Kết lại cảm xúc bằng 'Looking back, ...'",
            ],
            openingEn:
              "Now I'd like you to describe a useful skill you learned recently. Take your time and tell me about it.",
            openingVi:
              "Bây giờ hãy mô tả một kỹ năng hữu ích bạn học được gần đây. Cứ kể tự nhiên nhé.",
          },
        },
      ],
    },
    {
      id: "ielts-u2",
      title: "Lập luận & Ngôn ngữ nâng Band (Part 3)",
      desc: "Hedging tinh tế, so sánh hai chiều và diễn đạt nguyên nhân – hệ quả.",
      lessons: [
        {
          id: "ielts-u2-l1",
          kind: "standard",
          title: "Expressing nuanced opinions with hedging",
          titleVi: "Đưa ý kiến tinh tế với Hedging",
          goal: "Tránh lối nói tuyệt đối cứng nhắc; biết dùng ngôn ngữ ước lượng khách quan khi thảo luận.",
          level: "B2",
          minutes: 12,
          grammarId: "modal-verbs",
          microGrammar: {
            title: "Hedging — Chìa khóa phân biệt Band 6.0 và Band 7.5+",
            rule: "Người Việt hay nói khẳng định 100% ('All young people love phones' / 'Remote work is always good'). Trong giao tiếp học thuật và công sở quốc tế, hãy làm mềm bằng 'tend to', 'in most cases', 'to some extent'.",
            example:
              "Young people use phones all the time → Young people tend to rely heavily on their phones.",
          },
          phrases: [
            {
              en: "I tend to think that balance is key.",
              vi: "Mình thiên về suy nghĩ rằng sự cân bằng mới là mấu chốt.",
              ipa: "/aɪ tend tə θɪŋk ðæt ˈbæləns ɪz kiː/",
              pronunciationTip:
                "'I tend to think' tinh tế và tự nhiên hơn rất nhiều so với lặp đi lặp lại 'I think'.",
              register: "polite",
              chunks: ["I tend to think", "that balance", "is key."],
              cloze: {
                target: "tend to",
                distractors: ["intend to", "trend to", "want to"],
                explain:
                  "'tend to + V' = có xu hướng / thiên về (khác với 'intend to' = có ý định làm gì).",
              },
              vietlish: {
                wrong: "I trend to think balance is important.",
                why: "Nhầm giữa danh từ 'trend' (xu hướng) và động từ 'tend to' (có xu hướng).",
              },
            },
            {
              en: "I agree with that to some extent.",
              vi: "Mình đồng ý với quan điểm đó ở một mức độ nhất định.",
              ipa: "/aɪ əˈɡriː wɪð ðæt tə sʌm ɪkˈstent/",
              pronunciationTip:
                "Tuyệt đối KHÔNG nói 'I am agree'! Dùng 'to some extent' mở đường rất khéo để nêu thêm góc nhìn thứ hai.",
              register: "polite",
              chunks: ["I agree with that", "to some extent."],
              cloze: {
                target: "I agree",
                distractors: ["I am agree", "I'm agreeing", "I have agree"],
                explain: "'agree' là động từ thường — KHÔNG dùng cùng 'am/is/are'!",
              },
              vietlish: {
                wrong: "I am agree with you.",
                why: "Lỗi kinh điển số 1 của học viên Việt Nam! 'agree' là động từ nên chỉ nói 'I agree with you'.",
              },
            },
            {
              en: "Having said that, there are clear drawbacks.",
              vi: "Nói như vậy nhưng vẫn có những mặt hạn chế rõ ràng.",
              ipa: "/ˈhævɪŋ sed ðæt ðer ɑːr klɪr ˈdrɔːbæks/",
              pronunciationTip:
                "'Having said that,' là cụm chuyển ý phản biện mềm mại cực ăn điểm trong họp & IELTS Part 3.",
              register: "formal",
              chunks: ["Having said that,", "there are", "clear drawbacks."],
              cloze: {
                target: "drawbacks",
                distractors: ["bad sides", "downsides of", "weakness"],
                explain:
                  "'clear drawbacks' = những nhược điểm rõ ràng (số nhiều khớp với 'there are').",
              },
            },
            {
              en: "It largely depends on the individual.",
              vi: "Điều đó phần lớn phụ thuộc vào từng cá nhân.",
              ipa: "/ɪt ˈlɑːrdʒli dɪˈpendz ɒn ði ˌɪndɪˈvɪdʒuəl/",
              pronunciationTip:
                "Thêm trạng từ 'largely' trước 'depends on' nâng thẳng cấp độ diễn đạt từ A2 lên B2.",
              register: "formal",
              chunks: ["It largely depends", "on the individual."],
              cloze: {
                target: "largely depends",
                distractors: ["big depends", "large depend", "mostly depend"],
                explain: "Trạng từ 'largely' bổ nghĩa cho động từ chia số ít 'depends'.",
              },
            },
            {
              en: "In most cases, remote work boosts productivity.",
              vi: "Trong hầu hết trường hợp, làm việc từ xa giúp tăng năng suất.",
              ipa: "/ɪn moʊst ˈkeɪsɪz rɪˈmoʊt wɜːrk buːsts ˌproʊdʌkˈtɪvəti/",
              pronunciationTip:
                "Collocation đắt giá: 'boost productivity' (thúc đẩy năng suất) thay cho 'make work higher'.",
              register: "formal",
              chunks: ["In most cases,", "remote work", "boosts productivity."],
              cloze: {
                target: "boosts",
                distractors: ["grows", "ups", "strongs"],
                explain:
                  "'boost productivity / confidence / morale' là collocation chuẩn học thuật và công sở.",
              },
            },
            {
              en: "I'm not entirely convinced that it works for everyone.",
              vi: "Mình không hoàn toàn bị thuyết phục rằng nó phù hợp với tất cả mọi người.",
              ipa: "/aɪm nɒt ɪnˈtaɪərli kənˈvɪnst ðæt ɪt wɜːrks fər ˈevriwʌn/",
              pronunciationTip:
                "Cách bất đồng quan điểm đẳng cấp — lịch sự, điềm tĩnh và khách quan thay vì nói thẳng 'I disagree!'.",
              register: "polite",
              chunks: ["I'm not entirely convinced", "that it works", "for everyone."],
              cloze: {
                target: "convinced",
                distractors: ["convincing", "believed", "surely"],
                explain:
                  "'be convinced that…' (bị thuyết phục rằng — dùng phân từ -ed cho cảm nhận của người).",
              },
            },
          ],
          dialogue: {
            context: "Thảo luận IELTS Part 3 (hoặc họp nhóm công ty) về xu hướng làm việc từ xa.",
            speakers: { A: "Giám khảo", B: "Bạn" },
            you: "B",
            gist: {
              q: "Quan điểm của người nói về làm việc từ xa là gì?",
              options: [
                "Hoàn toàn ủng hộ 100% cho mọi ngành nghề",
                "Thấy có lợi cho năng suất nhưng cần sự cân bằng vì cũng có nhược điểm",
                "Phản đối hoàn toàn vì nhân viên lười biếng",
              ],
              answer: 1,
            },
            lines: [
              [
                "A",
                "Do you think working from home is better than working in an office?",
                "Bạn có nghĩ làm việc tại nhà tốt hơn ở văn phòng không?",
              ],
              [
                "B",
                "I agree with that to some extent. In most cases, remote work boosts productivity.",
                "Mình đồng ý ở một mức độ nào đó. Đa phần làm việc từ xa giúp tăng năng suất.",
              ],
              ["A", "Are there any downsides to it?", "Nó có nhược điểm nào không?"],
              [
                "B",
                "Having said that, there are clear drawbacks, like feeling isolated from colleagues.",
                "Nói vậy nhưng cũng có hạn chế rõ ràng, như cảm giác bị tách biệt với đồng nghiệp.",
              ],
              [
                "A",
                "So should companies let everyone work remotely?",
                "Vậy công ty có nên cho tất cả làm từ xa không?",
              ],
              [
                "B",
                "I'm not entirely convinced that it works for everyone. I tend to think that balance is key.",
                "Mình không hoàn toàn chắc nó hợp với tất cả. Mình nghiêng về việc giữ sự cân bằng.",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 1,
                distractors: [
                  {
                    text: "Yes, I am agree. Work at home is always best.",
                    whyWrong:
                      "Sai 'I am agree' và khẳng định tuyệt đối 'always best' thiếu khách quan.",
                  },
                  {
                    text: "No, office is bad.",
                    whyWrong: "Quá cụt và thiếu lập luận cân bằng.",
                  },
                ],
              },
              {
                lineIndex: 5,
                distractors: [
                  {
                    text: "I trend to think every people should go to office.",
                    whyWrong:
                      "Nhầm 'trend' với 'tend', và không nói 'every people' (dùng 'everyone').",
                  },
                  {
                    text: "I'm really into working from home.",
                    whyWrong:
                      "Giám khảo đang hỏi ở tầm chính sách công ty (Part 3), không hỏi sở thích cá nhân.",
                  },
                ],
              },
            ],
          },
          tip: "Trong IELTS Part 3, hãy tránh nói về bản thân quá nhiều ('I, me, my') — chuyển sang góc nhìn xã hội ('most people', 'companies', 'individuals') kết hợp hedging để đạt Band 7.5+!",
          aiMission: {
            scenario:
              "Sona là giám khảo IELTS Speaking Part 3 thảo luận về Remote Work & Technology.",
            checklist: [
              "Tránh 'I am agree' — dùng 'I agree to some extent' hoặc 'I tend to think'",
              "Nêu cả 2 mặt dùng 'Having said that, ...'",
              "Dùng 1 collocation nâng Band ('boost productivity', 'clear drawbacks')",
            ],
            openingEn: "In your view, has technology made our work-life balance better or worse?",
            openingVi:
              "Theo bạn, công nghệ đang giúp cân bằng công việc – cuộc sống tốt hơn hay tệ hơn?",
          },
        },
        {
          id: "ielts-u2-l2",
          kind: "standard",
          title: "Comparing past vs. present & weighing pros/cons",
          titleVi: "So sánh quá khứ – hiện tại & cân nhắc lợi hại",
          goal: "So sánh sự thay đổi giữa các thế hệ và trình bày hai mặt vấn đề mạch lạc.",
          level: "B2",
          minutes: 10,
          grammarId: "comparison",
          microGrammar: {
            title: "So sánh sâu bằng 'used to' + 'whereas'",
            rule: "Câu hỏi Part 3 rất hay hỏi 'Xưa khác nay thế nào?'. Ghép quá khứ 'used to + V' với liên từ đối lập 'whereas' (trong khi đó) tạo ra câu phức tự nhiên chuẩn Band 7.5.",
            example:
              "People used to read printed newspapers, whereas nowadays most rely on social media.",
          },
          phrases: [
            {
              en: "People used to communicate face to face much more.",
              vi: "Trước đây mọi người thường giao tiếp trực tiếp nhiều hơn nhiều.",
              ipa: "/ˈpiːpl juːst tə kəˈmjuːnɪkeɪt feɪs tə feɪs mʌtʃ mɔːr/",
              pronunciationTip:
                "'used to' đọc nối là /juːstə/ (âm /s/ vô thanh, không đọc thành /juːzd/).",
              register: "neutral",
              chunks: ["People used to", "communicate face to face", "much more."],
              cloze: {
                target: "used to",
                distractors: ["use to", "were used to", "usually"],
                explain: "'used to + V' diễn tả thói quen trong quá khứ nay không còn nữa.",
              },
              vietlish: {
                wrong: "In the past, people are used to talk face to face.",
                why: "'be used to + V-ing' là 'quen với việc gì'; còn 'đã từng' phải là 'used to + V' (không có 'are').",
              },
            },
            {
              en: "Whereas nowadays, most people rely on messaging apps.",
              vi: "Trong khi ngày nay, hầu hết mọi người đều dựa vào ứng dụng nhắn tin.",
              ipa: "/werˈæz ˈnaʊədeɪz moʊst ˈpiːpl rɪˈlaɪ ɒn ˈmesɪdʒɪŋ æps/",
              pronunciationTip:
                "'whereas' (/werˈæz/) là từ nối so sánh tương phản cực kỳ học thuật mà vẫn tự nhiên khi nói.",
              register: "formal",
              chunks: ["Whereas nowadays,", "most people rely on", "messaging apps."],
              cloze: {
                target: "rely on",
                distractors: ["rely in", "depend with", "use on"],
                explain: "'rely on' = dựa vào, phụ thuộc vào (đồng nghĩa cao cấp của 'depend on').",
              },
            },
            {
              en: "One major advantage is convenience.",
              vi: "Một lợi thế lớn là sự tiện lợi.",
              ipa: "/wʌn ˈmeɪdʒər ədˈvæntɪdʒ ɪz kənˈviːniəns/",
              pronunciationTip:
                "'convenience' là danh từ (/kənˈviːniəns/), khác tính từ 'convenient' (/kənˈviːniənt/).",
              register: "formal",
              chunks: ["One major advantage", "is convenience."],
              cloze: {
                target: "convenience",
                distractors: ["convenient", "conveniently", "comfortable"],
                explain: "Sau 'is' cần danh từ làm bổ ngữ cho 'advantage' → 'convenience'.",
              },
              vietlish: {
                wrong: "One big advantage is convenient.",
                why: "Nhầm tính từ 'convenient' với danh từ 'convenience'.",
              },
            },
            {
              en: "On the flip side, we lose a sense of connection.",
              vi: "Ở mặt trái của vấn đề, chúng ta đánh mất cảm giác gắn kết.",
              ipa: "/ɒn ðə flɪp saɪd wiː luːz ə sens əv kəˈnekʃn/",
              pronunciationTip:
                "'On the flip side,' tự nhiên và bớt nhàm chán hơn 'On the other hand' trong văn nói.",
              register: "neutral",
              chunks: ["On the flip side,", "we lose", "a sense of connection."],
              cloze: {
                target: "a sense of",
                distractors: ["a feel of", "some feeling", "the mood of"],
                explain:
                  "'a sense of connection / community / belonging' là cụm danh từ siêu ăn điểm IELTS!",
              },
            },
            {
              en: "Compared to ten years ago, life is far more fast-paced.",
              vi: "So với mười năm trước, cuộc sống nhanh hơn rất nhiều.",
              ipa: "/kəmˈperd tə ten jɪrz əˈɡoʊ laɪf ɪz fɑːr mɔːr ˈfæst peɪst/",
              pronunciationTip:
                "Dùng 'far more' thay cho 'very more' (sai ngữ pháp!) để nhấn mạnh so sánh hơn.",
              register: "formal",
              chunks: ["Compared to ten years ago,", "life is far more", "fast-paced."],
              cloze: {
                target: "far more",
                distractors: ["very more", "many more", "too much"],
                explain:
                  "Nhấn mạnh tính từ so sánh hơn dùng 'much more / far more', TUYỆT ĐỐI không dùng 'very more'.",
              },
              vietlish: {
                wrong: "Life is very more fast than before.",
                why: "Không dùng 'very' trước so sánh hơn — phải dùng 'much faster' hoặc 'far more fast-paced'.",
              },
            },
            {
              en: "Overall, I believe the benefits outweigh the risks.",
              vi: "Nhìn chung, mình tin lợi ích lớn hơn rủi ro.",
              ipa: "/ˌoʊvərˈɔːl aɪ bɪˈliːv ðə ˈbenɪfɪts aʊtˈweɪ ðə rɪsks/",
              pronunciationTip:
                "'outweigh' (/aʊtˈweɪ/ = nặng ký hơn, vượt trội hơn) — từ đinh cho mọi bài Speaking & Writing!",
              register: "formal",
              chunks: ["Overall, I believe", "the benefits outweigh", "the risks."],
              cloze: {
                target: "outweigh",
                distractors: ["overweight", "more heavy", "bigger than"],
                explain:
                  "'outweigh' là động từ (vượt trội hơn); đừng nhầm với tính từ 'overweight' (thừa cân)!",
              },
            },
          ],
          dialogue: {
            context: "Trao đổi về cách giao tiếp giữa các thế hệ xưa và nay.",
            speakers: { A: "Giám khảo", B: "Bạn" },
            you: "B",
            gist: {
              q: "Người học kết luận thế nào về sự thay đổi trong cách giao tiếp?",
              options: [
                "Công nghệ hoàn toàn có hại cho các mối quan hệ",
                "Có mặt trái nhưng nhìn chung lợi ích vẫn lớn hơn rủi ro",
                "Không có gì thay đổi so với 10 năm trước",
              ],
              answer: 1,
            },
            lines: [
              [
                "A",
                "How has communication changed compared to the past?",
                "Cách giao tiếp đã thay đổi thế nào so với trước đây?",
              ],
              [
                "B",
                "People used to communicate face to face much more, whereas nowadays most rely on messaging apps.",
                "Trước đây mọi người giao tiếp trực tiếp nhiều hơn, trong khi nay hầu hết dựa vào ứng dụng nhắn tin.",
              ],
              [
                "A",
                "Do you see that as a positive change?",
                "Bạn có thấy đó là thay đổi tích cực không?",
              ],
              [
                "B",
                "One major advantage is convenience. On the flip side, we sometimes lose a sense of connection.",
                "Một lợi thế lớn là sự tiện lợi. Ở mặt trái, đôi khi ta mất đi cảm giác gắn kết.",
              ],
              ["A", "So overall, is it better now?", "Vậy nhìn chung bây giờ có tốt hơn không?"],
              [
                "B",
                "Overall, I believe the benefits outweigh the risks if we use technology mindfully.",
                "Nhìn chung mình tin lợi ích vượt trội hơn rủi ro nếu ta dùng công nghệ có chừng mực.",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 1,
                distractors: [
                  {
                    text: "People are used to talk more before. Now is very more fast.",
                    whyWrong:
                      "Sai cả 'are used to talk' (phải là 'used to talk') và 'very more fast' (phải là 'much faster').",
                  },
                  {
                    text: "One big advantage is convenient.",
                    whyWrong: "Sai từ loại 'convenient' và chưa trả lời so sánh xưa – nay.",
                  },
                ],
              },
              {
                lineIndex: 5,
                distractors: [
                  {
                    text: "The benefits overweight the risks.",
                    whyWrong: "'overweight' nghĩa là thừa cân! Động từ đúng là 'outweigh'.",
                  },
                  {
                    text: "At first, I struggled to keep up.",
                    whyWrong: "Không liên quan tới câu hỏi tổng kết của giám khảo.",
                  },
                ],
              },
            ],
          },
          tip: "Đừng nhầm 'outweigh' (vượt trội về lợi ích) với 'overweight' (thừa cân) — đây là lỗi cực phổ biến của thí sinh Châu Á khi đi thi IELTS!",
        },
        {
          id: "ielts-u2-l3",
          kind: "standard",
          title: "Cause, effect & solutions",
          titleVi: "Phân tích nguyên nhân – hệ quả & giải pháp",
          goal: "Diễn đạt mạch nhân-quả và đề xuất giải pháp bằng collocation tự nhiên Band 7+.",
          level: "B2",
          minutes: 12,
          grammarId: "conditional-2",
          microGrammar: {
            title: "Nâng cấp từ nối 'because / so' lên cấp B2",
            rule: "Thay vì chỉ dùng 'because' và 'so', hãy luân phiên dùng 'be driven by' (xuất phát từ), 'lead to' (dẫn đến), 'as a result' và câu điều kiện loại 2 'If governments invested in…' để đề xuất giải pháp.",
            example:
              "Heavy traffic leads to stress → If cities invested in public transport, air quality would improve.",
          },
          phrases: [
            {
              en: "This trend is mainly driven by rising living costs.",
              vi: "Xu hướng này chủ yếu xuất phát từ chi phí sinh hoạt tăng cao.",
              ipa: "/ðɪs trend ɪz ˈmeɪnli ˈdrɪvn baɪ ˈraɪzɪŋ ˈlɪvɪŋ kɒsts/",
              pronunciationTip:
                "'be driven by' (được thúc đẩy bởi) + 'living costs' (chi phí sinh hoạt) — cụm vàng cho kinh tế/đô thị.",
              register: "formal",
              chunks: ["This trend is", "mainly driven by", "rising living costs."],
              cloze: {
                target: "driven by",
                distractors: ["drove by", "driving from", "pushed of"],
                explain: "Cấu trúc bị động học thuật: 'be driven by + nguyên nhân'.",
              },
            },
            {
              en: "In the long run, this could lead to burnout.",
              vi: "Về lâu dài, điều này có thể dẫn đến kiệt sức.",
              ipa: "/ɪn ðə lɒŋ rʌn ðɪs kʊd liːd tə ˈbɜːrnaʊt/",
              pronunciationTip:
                "'in the long run' (về lâu dài) kết hợp 'could lead to' (có thể dẫn đến — hedging hoàn hảo!).",
              register: "formal",
              chunks: ["In the long run,", "this could lead to", "burnout."],
              cloze: {
                target: "lead to",
                distractors: ["lead for", "result to", "cause to"],
                explain:
                  "'lead to + N/V-ing' (dẫn đến) và 'result in + N', không dùng 'cause to + N'.",
              },
              vietlish: {
                wrong: "This can cause to many problems.",
                why: "'cause' đi thẳng với danh từ ('cause many problems'), còn 'lead' mới đi với 'to' ('lead to many problems').",
              },
            },
            {
              en: "One practical solution would be to improve public transport.",
              vi: "Một giải pháp thực tế sẽ là cải thiện giao thông công cộng.",
              ipa: "/wʌn ˈpræktɪkl səˈluːʃn wʊd bi tə ɪmˈpruːv ˈpʌblɪk ˈtrænspɔːrt/",
              pronunciationTip:
                "'would be to + V' mang sắc thái đề xuất chín chắn, giả định lịch sự.",
              register: "formal",
              chunks: ["One practical solution", "would be to", "improve public transport."],
              cloze: {
                target: "practical solution",
                distractors: ["practice solve", "real solving", "good answer"],
                explain: "'a practical solution' = giải pháp thiết thực, khả thi.",
              },
            },
            {
              en: "If cities invested more in parks, residents would feel happier.",
              vi: "Nếu các thành phố đầu tư nhiều hơn vào công viên, cư dân sẽ thấy hạnh phúc hơn.",
              ipa: "/ɪf ˈsɪtiz ɪnˈvestɪd mɔːr ɪn pɑːrks ˈrezɪdənts wʊd fiːl ˈhæpiər/",
              pronunciationTip:
                "Câu điều kiện loại 2 ('If + V-ed, S + would + V') là điểm cộng lớn cho tiêu chí Grammatical Range!",
              register: "formal",
              chunks: ["If cities invested", "more in parks,", "residents would feel happier."],
              cloze: {
                target: "invested",
                distractors: ["invest", "would invest", "investing"],
                explain:
                  "Câu điều kiện loại 2: mệnh đề 'If' chia quá khứ đơn ('invested'), mệnh đề chính dùng 'would + V'.",
              },
            },
            {
              en: "Raising public awareness also plays a vital role.",
              vi: "Nâng cao nhận thức cộng đồng cũng đóng vai trò sống còn.",
              ipa: "/ˈreɪzɪŋ ˈpʌblɪk əˈwernəs ˈɔːlsoʊ pleɪz ə ˈvaɪtl roʊl/",
              pronunciationTip:
                "Collocation chuẩn: 'raise awareness' (nâng cao nhận thức) + 'play a vital role' (đóng vai trò then chốt).",
              register: "formal",
              chunks: ["Raising public awareness", "also plays", "a vital role."],
              cloze: {
                target: "plays a vital role",
                distractors: ["does a big role", "makes a main role", "takes a high role"],
                explain: "Collocation cố định: 'play a vital/key/crucial role'.",
              },
            },
            {
              en: "Ultimately, it takes joint effort from both individuals and governments.",
              vi: "Suy cho cùng, điều này đòi hỏi nỗ lực chung từ cả cá nhân lẫn chính phủ.",
              ipa: "/ˈʌltɪmətli ɪt teɪks dʒɔɪnt ˈefərt frəm boʊθ ˌɪndɪˈvɪdʒuəlz ənd ˈɡʌvərnmənts/",
              pronunciationTip:
                "'joint effort' (nỗ lực chung) — câu chốt hoàn hảo cho mọi câu hỏi giải pháp xã hội!",
              register: "formal",
              chunks: [
                "Ultimately, it takes",
                "joint effort from",
                "both individuals and governments.",
              ],
              cloze: {
                target: "joint effort",
                distractors: ["together try", "same working", "common power"],
                explain: "'joint effort' = sự chung tay, nỗ lực phối hợp.",
              },
            },
          ],
          dialogue: {
            context: "Phần thảo luận IELTS Part 3 về áp lực sống ở các đô thị lớn.",
            speakers: { A: "Giám khảo", B: "Bạn" },
            you: "B",
            gist: {
              q: "Giải pháp nào được đề xuất để giảm áp lực sống ở thành phố lớn?",
              options: [
                "Cấm toàn bộ xe cá nhân ngay lập tức",
                "Đầu tư công viên, cải thiện giao thông công cộng và có nỗ lực chung từ cá nhân lẫn chính phủ",
                "Chuyển toàn bộ công ty về vùng nông thôn",
              ],
              answer: 1,
            },
            lines: [
              [
                "A",
                "Why do so many young people feel stressed in big cities?",
                "Vì sao nhiều người trẻ cảm thấy căng thẳng ở các thành phố lớn?",
              ],
              [
                "B",
                "This trend is mainly driven by rising living costs and heavy traffic.",
                "Xu hướng này chủ yếu xuất phát từ chi phí sinh hoạt tăng cao và kẹt xe.",
              ],
              [
                "A",
                "What could happen if this continues?",
                "Điều gì có thể xảy ra nếu tình trạng này kéo dài?",
              ],
              [
                "B",
                "In the long run, this could lead to burnout and health issues.",
                "Về lâu dài, điều này có thể dẫn đến kiệt sức và các vấn đề sức khỏe.",
              ],
              [
                "A",
                "What can be done to improve city life?",
                "Có thể làm gì để cải thiện cuộc sống đô thị?",
              ],
              [
                "B",
                "One practical solution would be to improve public transport. Ultimately, it takes joint effort from both individuals and governments.",
                "Một giải pháp thiết thực là cải thiện giao thông công cộng. Suy cho cùng, cần sự chung tay từ cả cá nhân lẫn chính phủ.",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 3,
                distractors: [
                  {
                    text: "This can cause to many stress.",
                    whyWrong:
                      "Không nói 'cause to' và 'stress' không đếm được (không dùng 'many stress').",
                  },
                  {
                    text: "I'm really into living in a big city.",
                    whyWrong: "Giám khảo đang hỏi về hệ quả dài hạn ('What could happen?').",
                  },
                ],
              },
              {
                lineIndex: 5,
                distractors: [
                  {
                    text: "Government should does a big role.",
                    whyWrong:
                      "Sau 'should' là động từ nguyên mẫu và cụm đúng là 'play a vital role', không dùng 'do a role'.",
                  },
                  {
                    text: "People used to live in villages.",
                    whyWrong: "Chưa đưa ra giải pháp cải thiện cuộc sống đô thị hiện nay.",
                  },
                ],
              },
            ],
          },
          tip: "Khi gặp câu hỏi 'What solutions can you suggest?', luôn đi theo công thức 2 tầng: (1) Giải pháp từ chính phủ/công ty + (2) Trách nhiệm cá nhân → câu trả lời sâu sắc và đạt điểm Coherence cao nhất.",
          aiMission: {
            scenario:
              "Sona là giám khảo IELTS Speaking Part 3 hỏi về các vấn đề đô thị & môi trường.",
            checklist: [
              "Nêu nguyên nhân dùng 'driven by' hoặc hệ quả dùng 'lead to'",
              "Đề xuất giải pháp bằng câu điều kiện loại 2 ('If cities invested...') hoặc 'One practical solution would be...'",
              "Chốt ý bằng 'joint effort' hoặc 'plays a vital role'",
            ],
            openingEn:
              "Many big cities face serious traffic congestion and air pollution. What do you think causes this, and how can it be solved?",
            openingVi:
              "Nhiều thành phố lớn đối mặt với kẹt xe và ô nhiễm không khí nghiêm trọng. Theo bạn nguyên nhân là gì và giải quyết ra sao?",
          },
        },
      ],
    },
    ...ieltsExtraUnits,
  ],
};
