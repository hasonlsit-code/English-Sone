import { coreExtraUnits } from "./core-extra";
import { starterUnit } from "./core-starter";
import type { Track } from "./types";

/**
 * Giao tiếp cơ bản (General English for everyday communication), A1 → A2+.
 * Ordered by communicative need: first aid → meet people → daily life → time & plans → food → shopping → getting around → health & home → stories & opinions.
 */
export const coreTrack: Track = {
  id: "core",
  kind: "core",
  title: "Giao tiếp cơ bản",
  subtitle: "Nền tảng cho mọi người học",
  desc: "9 chủ đề, 27 bài: nhờ nói lại khi nghe không kịp, chào hỏi, làm quen, gọi món, mua sắm, hỏi đường, chăm sóc sức khỏe, kể chuyện và nêu ý kiến bằng tiếng Anh.",
  icon: "MessagesSquare",
  levels: "A1 → A2+",
  audience: "Người mới bắt đầu hoặc mất gốc, muốn nói được trong những tình huống hằng ngày.",
  status: "available",
  units: [
    starterUnit,
    {
      id: "core-u1",
      title: "Chào hỏi & làm quen",
      desc: "Mở đầu và kết thúc một cuộc trò chuyện tự nhiên.",
      lessons: [
        {
          id: "core-u1-l1",
          kind: "standard",
          title: "Hello & How are you?",
          titleVi: "Chào hỏi hằng ngày",
          goal: "Chào hỏi, hỏi thăm sức khỏe và đáp lại một cách tự nhiên.",
          level: "A1",
          minutes: 8,
          grammarId: "present-simple",
          microGrammar: {
            title: "“I'm fine, thanks” đúng và lịch sự; học thêm vài cách đáp khác",
            rule: "“I'm fine, thanks” luôn dùng được. Để đỡ lặp, bạn có thể đáp “Pretty good” hoặc “Not bad, thanks”, rồi hỏi lại bằng “And you?” hoặc “How about you?”.",
            example: "How's it going? — Not bad, thanks! How about you?",
          },
          phrases: [
            {
              en: "Good morning!",
              vi: "Chào buổi sáng!",
              ipa: "/ɡʊd ˈmɔːrnɪŋ/",
              pronunciationTip: "Đọc nhẹ âm /d/ ở 'Good' và nhấn vào 'MORN' (/ˈmɔːrnɪŋ/).",
              register: "polite",
              note: "Dùng trước 12 giờ trưa. Sau đó: Good afternoon / Good evening.",
              cloze: {
                target: "morning",
                distractors: ["night", "noon", "midnight"],
                explain: "Dùng 'Good morning' chào buổi sáng; 'Good night' chỉ dùng để chúc ngủ ngon khi tạm biệt tối.",
              },
            },
            {
              en: "How are you?",
              vi: "Bạn khỏe không?",
              ipa: "/haʊ ɑːr juː/",
              pronunciationTip: "Nói tự nhiên thường đọc lướt 'are' thành /ər/: /haʊ ər juː/.",
              register: "neutral",
              chunks: ["How", "are", "you?"],
              cloze: {
                target: "are",
                distractors: ["is", "do", "am"],
                explain: "Với chủ ngữ 'you' dùng động từ to be 'are'.",
              },
            },
            {
              en: "I'm fine, thanks. And you?",
              vi: "Mình khỏe, cảm ơn. Còn bạn?",
              ipa: "/aɪm faɪn θæŋks ænd juː/",
              pronunciationTip: "Bật rõ âm cuối /s/ trong 'thanks' và lên giọng nhẹ ở cuối 'And you? ↗'.",
              register: "neutral",
              chunks: ["I'm fine,", "thanks.", "And you?"],
              cloze: {
                target: "thanks",
                distractors: ["thank", "thanking", "thankful"],
                explain: "Cảm ơn ngắn gọn dùng 'thanks' (có -s) hoặc 'thank you' — không nói 'thank' đứng một mình.",
              },
              vietlish: {
                wrong: "I fine, thank. And you?",
                why: "Thiếu động từ to be ('I'm fine') và thiếu -s trong 'thanks' (hoặc dùng 'thank you').",
              },
            },
            {
              en: "Not bad, thank you.",
              vi: "Cũng ổn, cảm ơn bạn.",
              ipa: "/nɑːt bæd θæŋk juː/",
              pronunciationTip: "Đặt đầu lưỡi giữa hai răng cho âm /θ/ trong 'thank'.",
              register: "neutral",
              chunks: ["Not bad,", "thank", "you."],
              cloze: {
                target: "Not bad",
                distractors: ["No bad", "Not badly", "Nothing bad"],
                explain: "'Not bad' = Cũng ổn đấy (rất tự nhiên khi không quá hào hứng nhưng vẫn tích cực).",
              },
            },
            {
              en: "How's it going?",
              vi: "Dạo này thế nào?",
              ipa: "/haʊz ɪt ˈɡoʊɪŋ/",
              pronunciationTip: "Nối liền 'How's‿it' thành /haʊzɪt/ — câu chào cực phổ biến nơi công sở hiện đại.",
              register: "casual",
              note: "Thân mật, dùng với bạn bè, đồng nghiệp.",
              chunks: ["How's", "it", "going?"],
              cloze: {
                target: "going",
                distractors: ["go", "goes", "went"],
                explain: "Cụm cố định: 'How's it going?' (= Mọi chuyện dạo này thế nào?).",
              },
              vietlish: {
                wrong: "How is it go?",
                why: "Cụm bản xứ cố định dùng V-ing: 'How's it going?'.",
              },
            },
            {
              en: "Nice to see you again.",
              vi: "Rất vui được gặp lại bạn.",
              ipa: "/naɪs tə siː juː əˈɡen/",
              pronunciationTip: "Đọc rõ âm /s/ ở cuối 'Nice'; 'to' đọc lướt thành /tə/.",
              register: "polite",
              note: "Dùng với người ĐÃ quen; gặp lần đầu dùng 'Nice to meet you'.",
              chunks: ["Nice to", "see you", "again."],
              cloze: {
                target: "see",
                distractors: ["meet", "watch", "look"],
                explain: "Gặp lại người quen dùng 'see you again'; 'meet' chỉ dùng cho lần gặp đầu tiên.",
              },
              pattern: {
                template: "Nice to see you again, [tên đồng nghiệp / bạn bè]!",
                examples: ["Nice to see you again, Linh!", "Great to see you again!"],
              },
            },
          ],
          dialogue: {
            context: "Hai đồng nghiệp gặp nhau ở thang máy vào buổi sáng.",
            speakers: { A: "Linh", B: "Tom" },
            you: "B",
            gist: {
              q: "Tuần này công việc của Tom như thế nào?",
              options: [
                "Rất rảnh rỗi vì đang nghỉ phép",
                "Rất bận nhưng mừng vì mai đã là thứ Sáu",
                "Mới nghỉ việc hôm qua",
              ],
              answer: 1,
            },
            lines: [
              ["A", "Good morning, Tom!", "Chào buổi sáng, Tom!"],
              ["B", "Good morning, Linh! How are you?", "Chào buổi sáng, Linh! Bạn khỏe không?"],
              ["A", "I'm fine, thanks. And you?", "Mình khỏe, cảm ơn. Còn bạn?"],
              [
                "B",
                "Not bad, thank you. A little tired today.",
                "Cũng ổn, cảm ơn. Hôm nay hơi mệt một chút.",
              ],
              ["A", "Busy week?", "Tuần này bận à?"],
              [
                "B",
                "Yes, very busy. But it's Friday tomorrow!",
                "Ừ, rất bận. Nhưng mai là thứ Sáu rồi!",
              ],
              ["A", "Nice! Have a good day.", "Tuyệt! Chúc một ngày tốt lành."],
              ["B", "You too. See you later!", "Bạn cũng vậy. Gặp lại sau nhé!"],
            ],
            contextualReplies: [
              {
                lineIndex: 1,
                distractors: [
                  {
                    text: "Good night, Linh! How are you?",
                    whyWrong: "Hai người gặp nhau buổi sáng — 'Good night' chỉ dùng để chúc ngủ ngon.",
                  },
                  {
                    text: "Good morning! Nice to meet you.",
                    whyWrong: "Linh và Tom là đồng nghiệp đã quen biết, không dùng 'Nice to meet you' (chỉ cho lần đầu).",
                  },
                ],
              },
              {
                lineIndex: 3,
                distractors: [
                  {
                    text: "No bad, thank. I little tired.",
                    whyWrong: "Cụm đúng là 'Not bad, thank you' (hoặc 'thanks') và 'A little tired'.",
                  },
                  {
                    text: "You too. See you later!",
                    whyWrong: "Linh vừa hỏi thăm bạn ('And you?'), chưa phải lúc chào tạm biệt.",
                  },
                ],
              },
              {
                lineIndex: 7,
                distractors: [
                  {
                    text: "Me too. Good morning!",
                    whyWrong: "Khi người khác chúc 'Have a good day', hãy đáp 'You too!' (Chúc bạn cũng vậy), không dùng 'Me too'.",
                  },
                  {
                    text: "I'm fine, thanks. And you?",
                    whyWrong: "Linh đang chào tạm biệt và chúc bạn một ngày tốt lành.",
                  },
                ],
              },
            ],
          },
          tip: "Người bản xứ hỏi “How are you?” như một lời chào, không cần kể chi tiết. Đáp ngắn gọn rồi hỏi lại “And you?” là đủ lịch sự. Khi ai chúc “Have a good day”, luôn đáp “You too!” chứ không nói “Me too!”.",
          aiMission: {
            scenario: "Sona là đồng nghiệp gặp bạn ở thang máy văn phòng vào sáng thứ Năm.",
            checklist: [
              "Chào buổi sáng và hỏi thăm tự nhiên ('How are you?' / 'How's it going?')",
              "Chia sẻ nhanh 1 câu về tuần làm việc của bạn",
              "Đáp lại lời chúc ngày mới bằng 'You too!' và chào tạm biệt",
            ],
            openingEn: "Good morning! Nice to see you again. How's it going?",
            openingVi: "Chào buổi sáng! Vui quá lại gặp bạn. Dạo này thế nào?",
          },
        },
        {
          id: "core-u1-l2",
          kind: "standard",
          title: "Introducing yourself",
          titleVi: "Giới thiệu bản thân",
          goal: "Nói tên, quê quán, công việc và hỏi lại người đối diện.",
          level: "A1",
          minutes: 10,
          grammarId: "present-simple",
          microGrammar: {
            title: "Bắt buộc có mạo từ “a / an” trước nghề nghiệp",
            rule: "Tiếng Việt nói 'Tôi là kế toán' (không có từ 'một'), nhưng tiếng Anh luôn phải có a/an trước danh từ nghề nghiệp số ít: a trước âm phụ âm, an trước âm nguyên âm. Xét theo cách đọc, không theo chữ viết: an engineer, an IT engineer, nhưng a university teacher.",
            example: "I work as an accountant. · I'm a designer. · She is an engineer.",
          },
          phrases: [
            {
              en: "My name is Minh.",
              vi: "Tên tôi là Minh.",
              ipa: "/maɪ neɪm ɪz mɪn/",
              pronunciationTip: "Trong giao tiếp thân mật có thể nói gọn hơn: 'I'm Minh' (/aɪm mɪn/).",
              register: "neutral",
              chunks: ["My name", "is", "Minh."],
              cloze: {
                target: "name is",
                distractors: ["name", "names is", "name are"],
                explain: "Cần động từ to be số ít 'is' sau 'My name'.",
              },
              pattern: {
                template: "Hi, I'm [tên của bạn]. / My name is [tên của bạn].",
                examples: ["Hi, I'm Lan.", "My name is Tuan."],
              },
            },
            {
              en: "Nice to meet you.",
              vi: "Rất vui được gặp bạn.",
              ipa: "/naɪs tə miːt juː/",
              pronunciationTip: "'meet you' nói tự nhiên nối nhẹ thành /miːtʃuː/ ('mít-chu').",
              register: "polite",
              note: "Chỉ dùng cho lần gặp đầu tiên.",
              chunks: ["Nice to", "meet", "you."],
              cloze: {
                target: "meet",
                distractors: ["meeting", "met", "see again"],
                explain: "Cấu trúc 'Nice to + V nguyên mẫu': 'Nice to meet you' (lần đầu gặp).",
              },
            },
            {
              en: "Where are you from?",
              vi: "Bạn đến từ đâu?",
              ipa: "/wer ɑːr juː frʌm/",
              pronunciationTip: "Câu hỏi bắt đầu bằng Wh- (Where/What) xuống giọng ở cuối câu ('from ↘').",
              register: "neutral",
              chunks: ["Where", "are you", "from?"],
              cloze: {
                target: "from",
                distractors: ["in", "at", "of"],
                explain: "Hỏi quê quán cố định dùng 'be from': 'Where are you from?'.",
              },
              vietlish: {
                wrong: "Where do you from?",
                why: "'from' là giới từ, không phải động từ thường — phải dùng 'are' ('Where are you from?'), không dùng 'do'.",
              },
            },
            {
              en: "I'm from Da Nang, Vietnam.",
              vi: "Tôi đến từ Đà Nẵng, Việt Nam.",
              ipa: "/aɪm frʌm dɑː næŋ ˌvjetˈnæm/",
              pronunciationTip: "Trong tiếng Anh, 'Vietnam' nhấn vào âm 2: Viet-NAM (/ˌvjetˈnæm/).",
              register: "neutral",
              chunks: ["I'm from", "Da Nang,", "Vietnam."],
              cloze: {
                target: "I'm from",
                distractors: ["I from", "I come", "I'm come from"],
                explain: "Dùng 'I'm from…' hoặc 'I come from…' — tuyệt đối không trộn thành 'I'm come from'!",
              },
              vietlish: {
                wrong: "I'm come from Vietnam.",
                why: "Lỗi dư 'to be' cực phổ biến của người Việt: chọn 1 trong 2 — 'I'm from Vietnam' HOẶC 'I come from Vietnam'.",
              },
              pattern: {
                template: "I'm from [thành phố của bạn], Vietnam.",
                examples: ["I'm from Hanoi, Vietnam.", "I'm from Ho Chi Minh City."],
              },
            },
            {
              en: "What do you do?",
              vi: "Bạn làm nghề gì?",
              ipa: "/ˈwʌdəjə duː/",
              pronunciationTip: "'What do you' đọc lướt rất nhanh thành /ˈwʌdəjə/, nhấn rõ vào chữ 'DO' cuối câu.",
              register: "neutral",
              note: "Hỏi về công việc, không phải “bạn đang làm gì”.",
              chunks: ["What", "do you", "do?"],
              cloze: {
                target: "do you do",
                distractors: ["are you doing", "is your work", "do you job"],
                explain: "'What do you do?' hỏi nghề nghiệp; còn 'What are you doing?' hỏi ngay lúc này đang làm gì.",
              },
            },
            {
              en: "I work as an accountant.",
              vi: "Tôi làm kế toán.",
              ipa: "/aɪ wɜːrk æz ən əˈkaʊntənt/",
              pronunciationTip: "Nối 'work‿as‿an' nhẹ nhàng; nhấn âm 2 ở 'ac-COUNT-ant'.",
              register: "neutral",
              chunks: ["I work", "as", "an accountant."],
              cloze: {
                target: "as an",
                distractors: ["like an", "as a", "to an"],
                explain: "Cụm chuẩn nghề nghiệp: 'work as a/an + nghề'. Vì 'accountant' bắt đầu bằng nguyên âm nên dùng 'an'.",
              },
              vietlish: {
                wrong: "I'm work accountant.",
                why: "Dư 'am' trước động từ 'work', thiếu 'as' và thiếu mạo từ 'an'.",
              },
              pattern: {
                template: "I work as a/an [nghề của bạn].",
                examples: ["I work as a developer.", "I work as a teacher."],
              },
            },
          ],
          dialogue: {
            context: "Bạn gặp một người mới tại buổi giao lưu của công ty.",
            speakers: { A: "Sarah", B: "Minh" },
            you: "B",
            gist: {
              q: "Sarah đến từ đâu và làm nghề gì?",
              options: [
                "Đến từ London, làm kế toán",
                "Đến từ Sydney, làm nhà thiết kế",
                "Đến từ Đà Nẵng, làm lập trình viên",
              ],
              answer: 1,
            },
            lines: [
              ["A", "Hi, I'm Sarah. What's your name?", "Chào, mình là Sarah. Bạn tên gì?"],
              [
                "B",
                "Hi Sarah. My name is Minh. Nice to meet you.",
                "Chào Sarah. Tên mình là Minh. Rất vui được gặp bạn.",
              ],
              [
                "A",
                "Nice to meet you too. Where are you from?",
                "Mình cũng rất vui được gặp bạn. Bạn đến từ đâu?",
              ],
              [
                "B",
                "I'm from Da Nang, Vietnam. And you?",
                "Mình đến từ Đà Nẵng, Việt Nam. Còn bạn?",
              ],
              [
                "A",
                "I'm from Sydney. What do you do, Minh?",
                "Mình đến từ Sydney. Bạn làm nghề gì vậy Minh?",
              ],
              [
                "B",
                "I work as an accountant. How about you?",
                "Mình làm kế toán. Còn bạn thì sao?",
              ],
              [
                "A",
                "I'm a designer. I work for a small company.",
                "Mình là nhà thiết kế. Mình làm cho một công ty nhỏ.",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 3,
                distractors: [
                  {
                    text: "I'm come from Da Nang, Vietnam.",
                    whyWrong: "Không ghép 'I'm' với 'come'! Chọn 'I'm from…' hoặc 'I come from…'.",
                  },
                  {
                    text: "I work as an accountant.",
                    whyWrong: "Sarah đang hỏi quê quán ('Where are you from?'), chưa hỏi nghề nghiệp.",
                  },
                ],
              },
              {
                lineIndex: 5,
                distractors: [
                  {
                    text: "I'm reading a book now.",
                    whyWrong: "'What do you do?' hỏi nghề nghiệp, không phải bạn đang làm gì lúc này.",
                  },
                  {
                    text: "I work accountant. And you?",
                    whyWrong: "Thiếu 'as an' trước danh từ nghề nghiệp ('I work as an accountant').",
                  },
                ],
              },
            ],
          },
          tip: "Nhớ dùng “a/an” trước nghề nghiệp: I'm a teacher, I'm an engineer. Người Việt hay quên mạo từ này và hay trộn nhầm “I'm come from” thay vì “I'm from”.",
          aiMission: {
            scenario: "Sona là đồng nghiệp quốc tế mới gặp bạn lần đầu tại sự kiện công ty.",
            checklist: [
              "Giới thiệu tên của chính bạn và nói 'Nice to meet you'",
              "Nói thành phố quê quán dùng 'I'm from...'",
              "Giới thiệu nghề nghiệp/ngành học đúng mạo từ a/an rồi hỏi lại Sona",
            ],
            openingEn: "Hi there! I'm Sona. I don't think we've met before — what's your name?",
            openingVi: "Chào bạn! Mình là Sona. Hình như mình chưa gặp nhau trước đây — bạn tên gì thế?",
          },
        },
        {
          id: "core-u1-l3",
          kind: "standard",
          title: "Saying goodbye & keeping in touch",
          titleVi: "Tạm biệt & giữ liên lạc",
          goal: "Kết thúc cuộc trò chuyện lịch sự và trao đổi thông tin liên lạc.",
          level: "A1",
          minutes: 8,
          grammarId: "modal-verbs",
          microGrammar: {
            title: "Kết thúc hội thoại khéo léo mà không gây hụt hẫng",
            rule: "Khi cần rời đi trước, người bản xứ thường ghép 2 bước: (1) Báo nhẹ 'Sorry, I have to go now' + (2) Khen/cảm ơn cuộc trò chuyện bằng thì quá khứ 'It was nice talking to you'.",
            example: "Sorry, I have to go now. It was nice talking to you! Let's keep in touch.",
          },
          phrases: [
            {
              en: "It was nice talking to you.",
              vi: "Rất vui được nói chuyện với bạn.",
              ipa: "/ɪt wəz naɪs ˈtɔːkɪŋ tə juː/",
              pronunciationTip: "Dùng quá khứ 'was' vì cuộc trò chuyện vừa kết thúc; âm 'l' trong 'talking' câm (/ˈtɔːkɪŋ/).",
              register: "polite",
              chunks: ["It was nice", "talking", "to you."],
              cloze: {
                target: "talking",
                distractors: ["talk", "talked", "to talk to"],
                explain: "Cấu trúc tự nhiên khi chia tay: 'It was nice talking to you' (nice + V-ing).",
              },
            },
            {
              en: "Sorry, I have to go now.",
              vi: "Xin lỗi, giờ mình phải đi rồi.",
              ipa: "/ˈsɑːri aɪ hæf tə ɡoʊ naʊ/",
              pronunciationTip: "'have to' khi nghĩa là 'phải làm gì' đọc với âm /f/: /hæftə/ ('háp-tơ'), không đọc /hæv/!",
              register: "polite",
              chunks: ["Sorry,", "I have to", "go now."],
              cloze: {
                target: "have to",
                distractors: ["have", "must to", "has to"],
                explain: "'have to + V' = phải làm gì (lịch sự, nhẹ hơn 'must'); không bao giờ viết 'must to'.",
              },
              vietlish: {
                wrong: "Sorry, I must to go now.",
                why: "Sau 'must' không có 'to'; và khi xin phép rời đi, 'I have to go' nghe tự nhiên và mềm mại hơn nhiều.",
              },
            },
            {
              en: "Can I have your phone number?",
              vi: "Cho mình xin số điện thoại của bạn nhé?",
              ipa: "/kæn aɪ hæv jʊr foʊn ˈnʌmbər/",
              pronunciationTip: "Nối 'Can‿I' (/kænaɪ/); lên giọng nhẹ cuối câu để nghe thân thiện.",
              register: "polite",
              chunks: ["Can I have", "your phone", "number?"],
              cloze: {
                target: "Can I have",
                distractors: ["Can I to have", "Am I have", "Do I take"],
                explain: "'Can I have…?' là cách xin thông tin/đồ vật cực kỳ lịch sự và tự nhiên.",
              },
              pattern: {
                template: "Can I have your [phone number / email / LinkedIn]?",
                examples: ["Can I have your email?", "Can I have your Instagram?"],
              },
            },
            {
              en: "Are you on Facebook?",
              vi: "Bạn có dùng Facebook không?",
              ipa: "/ɑːr juː ɑːn ˈfeɪsbʊk/",
              pronunciationTip: "Với mạng xã hội (Facebook, Zalo, LinkedIn, Instagram), người bản xứ dùng giới từ 'on'!",
              register: "casual",
              chunks: ["Are you", "on", "Facebook?"],
              cloze: {
                target: "on",
                distractors: ["in", "at", "with"],
                explain: "Hỏi ai có dùng mạng xã hội nào không: 'Are you on Facebook / LinkedIn / Zalo?'.",
              },
              vietlish: {
                wrong: "Do you play Facebook?",
                why: "Tiếng Việt hay nói 'chơi Facebook', nhưng tiếng Anh dùng 'Are you on Facebook?' hoặc 'Do you use Facebook?'.",
              },
            },
            {
              en: "Let's keep in touch.",
              vi: "Giữ liên lạc nhé.",
              ipa: "/lets kiːp ɪn tʌtʃ/",
              pronunciationTip: "Nối 'keep‿in' và bật rõ âm /tʃ/ cuối 'touch' (/tʌtʃ/).",
              register: "neutral",
              chunks: ["Let's", "keep", "in touch."],
              cloze: {
                target: "keep in touch",
                distractors: ["keep on touch", "hold in touch", "stay contact"],
                explain: "Collocation cố định: 'keep in touch' hoặc 'stay in touch' (giữ liên lạc).",
              },
            },
            {
              en: "Take care!",
              vi: "Bảo trọng nhé!",
              ipa: "/teɪk ker/",
              pronunciationTip: "Nhấn nhẹ âm /k/ ở 'Take' và kéo dài nguyên âm đôi ở 'care'.",
              register: "casual",
              chunks: ["Take", "care!"],
              cloze: {
                target: "Take care",
                distractors: ["Take careful", "Be care", "Keep care"],
                explain: "'Take care!' là lời chào tạm biệt ấm áp dùng được với cả bạn bè lẫn đồng nghiệp.",
              },
            },
          ],
          dialogue: {
            context: "Cuối buổi giao lưu, bạn muốn giữ liên lạc với Sarah.",
            speakers: { A: "Sarah", B: "Minh" },
            you: "B",
            gist: {
              q: "Minh và Sarah trao đổi cách liên lạc nào?",
              options: [
                "Chỉ trao đổi địa chỉ email công ty",
                "Trao đổi số điện thoại và kết bạn Facebook",
                "Hẹn gặp lại ngay sáng mai ở văn phòng",
              ],
              answer: 1,
            },
            lines: [
              [
                "B",
                "Sorry, I have to go now. It was nice talking to you.",
                "Xin lỗi, giờ mình phải đi rồi. Rất vui được nói chuyện với bạn.",
              ],
              [
                "A",
                "You too, Minh. Let's keep in touch.",
                "Mình cũng vậy, Minh. Giữ liên lạc nhé.",
              ],
              [
                "B",
                "Sure. Can I have your phone number?",
                "Chắc chắn rồi. Cho mình xin số điện thoại nhé?",
              ],
              ["A", "Of course. It's 0912 345 678.", "Tất nhiên. Số mình là 0912 345 678."],
              ["B", "Thanks. Are you on Facebook too?", "Cảm ơn. Bạn có dùng Facebook không?"],
              [
                "A",
                "Yes, I'll send you a friend request.",
                "Có, mình sẽ gửi lời mời kết bạn cho bạn.",
              ],
              ["B", "Great. Take care!", "Tuyệt. Bảo trọng nhé!"],
              ["A", "Bye, see you soon!", "Tạm biệt, sớm gặp lại!"],
            ],
            contextualReplies: [
              {
                lineIndex: 2,
                distractors: [
                  {
                    text: "Give me your phone number.",
                    whyWrong: "'Give me…' nghe như ra lệnh; hãy nói 'Can I have your phone number?'.",
                  },
                  {
                    text: "Sorry, I must to go now.",
                    whyWrong: "Sai 'must to go' và không trả lời gợi ý giữ liên lạc của Sarah.",
                  },
                ],
              },
              {
                lineIndex: 4,
                distractors: [
                  {
                    text: "Thanks. Do you play Facebook too?",
                    whyWrong: "Không nói 'play Facebook' — hãy dùng 'Are you on Facebook?'.",
                  },
                  {
                    text: "Nice to meet you!",
                    whyWrong: "Hai người đã nói chuyện xong và đang trao đổi liên lạc trước khi về.",
                  },
                ],
              },
            ],
          },
          tip: "Đọc số điện thoại từng chữ số một; số 0 đọc là “oh” hoặc “zero”. Hai số giống nhau liền nhau có thể nói “double”: 55 = double five.",
        },
      ],
    },
    {
      id: "core-u2",
      title: "Cuộc sống hằng ngày",
      desc: "Nói về gia đình, sở thích, thói quen và thời tiết.",
      lessons: [
        {
          id: "core-u2-l1",
          kind: "standard",
          title: "Family & hobbies",
          titleVi: "Gia đình & sở thích",
          goal: "Kể về gia đình và sở thích của mình, hỏi về người khác.",
          level: "A1",
          minutes: 10,
          grammarId: "present-simple",
          microGrammar: {
            title: "Nói về sở thích tự nhiên với “like + V-ing” & “There are…”",
            rule: "Khi nói 'Gia đình tôi có 4 người', người bản xứ hay dùng 'There are four people in my family' (hoặc 'I'm from a family of four'). Với sở thích, dùng 'like / enjoy + V-ing'.",
            example: "I like watching movies and playing badminton.",
          },
          phrases: [
            {
              en: "Do you have any brothers or sisters?",
              vi: "Bạn có anh chị em không?",
              ipa: "/də jə hæv ˈeni ˈbrʌðərz ɔːr ˈsɪstərz/",
              pronunciationTip: "Đọc rõ âm /z/ số nhiều ở 'brothers' và 'sisters'; 'Do you' đọc lướt /dəjə/.",
              register: "neutral",
              chunks: ["Do you have", "any brothers", "or sisters?"],
              cloze: {
                target: "any",
                distractors: ["some", "much", "a"],
                explain: "Trong câu hỏi số nhiều không rõ có hay không, dùng 'any' ('any brothers or sisters').",
              },
            },
            {
              en: "I have one younger sister.",
              vi: "Tôi có một em gái.",
              ipa: "/aɪ hæv wʌn ˈjʌŋɡər ˈsɪstər/",
              pronunciationTip: "Nói rõ tuổi thì dùng 'younger sister / older brother'. 'Little sister' và 'big brother' cũng đúng, nghe thân mật hơn; chỉ 'small sister' là sai.",
              register: "neutral",
              chunks: ["I have", "one younger", "sister."],
              cloze: {
                target: "younger",
                distractors: ["small", "little of", "short"],
                explain: "Em gái = 'younger sister', anh trai = 'older brother' (không dùng 'small sister').",
              },
              vietlish: {
                wrong: "I have one small sister.",
                why: "Tiếng Việt nói 'em nhỏ', nhưng tiếng Anh dùng 'younger sister' (hoặc 'little sister'), không nói 'small sister'.",
              },
              pattern: {
                template: "I have [an older brother / two younger sisters / no siblings].",
                examples: ["I have an older brother.", "I'm an only child."],
              },
            },
            {
              en: "There are four people in my family.",
              vi: "Gia đình tôi có bốn người.",
              ipa: "/ðer ɑːr fɔːr ˈpiːpl ɪn maɪ ˈfæməli/",
              pronunciationTip: "'family' đọc gọn 2–3 âm tiết /ˈfæm-li/ (nhấn âm 1); không thêm 's' vào 'people'.",
              register: "neutral",
              chunks: ["There are", "four people", "in my family."],
              cloze: {
                target: "There are",
                distractors: ["Have", "There is", "My family are"],
                explain: "Diễn tả 'có bao nhiêu người' dùng 'There are + số nhiều', không bắt đầu câu bằng 'Have four people'.",
              },
              vietlish: {
                wrong: "Have four peoples in my family.",
                why: "Để nói có bao nhiêu người, dùng 'There are…', không mở câu kể bằng 'Have…'. 'People' đã là số nhiều nên không thêm 's'.",
              },
            },
            {
              en: "What do you do in your free time?",
              vi: "Bạn làm gì vào thời gian rảnh?",
              ipa: "/ˈwʌdəjə duː ɪn jʊr friː taɪm/",
              pronunciationTip: "Cụm thời gian cố định dùng giới từ 'in': 'in your free time'.",
              register: "neutral",
              chunks: ["What do you do", "in your", "free time?"],
              cloze: {
                target: "in your free time",
                distractors: ["at your free time", "on your free time", "with free time"],
                explain: "Giới từ chuẩn luôn là 'in + free time' (hoặc 'in your spare time').",
              },
            },
            {
              en: "I like watching movies and playing badminton.",
              vi: "Tôi thích xem phim và chơi cầu lông.",
              ipa: "/aɪ laɪk ˈwɑːtʃɪŋ ˈmuːviz ənd ˈpleɪɪŋ ˈbædmɪntən/",
              pronunciationTip: "Đọc rõ âm /z/ số nhiều của 'movies'; nhấn âm 1 ở 'BAD-min-ton'.",
              register: "neutral",
              note: "like + V-ing để nói sở thích.",
              chunks: ["I like", "watching movies", "and playing badminton."],
              cloze: {
                target: "watching",
                distractors: ["see", "looking", "watch"],
                explain: "'watch movies' (xem phim tại nhà/màn hình) và sau 'like' dùng V-ing ('watching').",
              },
              pattern: {
                template: "I like [listening to music / cooking / reading books].",
                examples: ["I like listening to music.", "I like reading books and cycling."],
              },
            },
            {
              en: "Me too!",
              vi: "Mình cũng vậy!",
              ipa: "/miː tuː/",
              pronunciationTip: "Nhấn ở 'TOO' để thể hiện sự hào hứng khi tìm thấy điểm chung.",
              register: "casual",
              cloze: {
                target: "Me too",
                distractors: ["I too", "Me also", "I am too"],
                explain: "Đồng tình với câu khẳng định ngắn gọn nhất là 'Me too!' (không nói 'I too!').",
              },
            },
          ],
          dialogue: {
            context: "Giờ nghỉ trưa, bạn trò chuyện với đồng nghiệp mới.",
            speakers: { A: "Anna", B: "Bạn" },
            you: "B",
            gist: {
              q: "Bạn và Anna có điểm chung nào?",
              options: [
                "Cả hai đều có hai anh trai",
                "Cả hai đều thích chơi cầu lông",
                "Cả hai đều ghét xem phim",
              ],
              answer: 1,
            },
            lines: [
              ["A", "So, do you have any brothers or sisters?", "Vậy bạn có anh chị em không?"],
              [
                "B",
                "Yes, I have one younger sister. There are four people in my family.",
                "Có, mình có một em gái. Gia đình mình có bốn người.",
              ],
              [
                "A",
                "That's nice. What do you do in your free time?",
                "Hay quá. Bạn làm gì vào thời gian rảnh?",
              ],
              [
                "B",
                "I like watching movies and playing badminton.",
                "Mình thích xem phim và chơi cầu lông.",
              ],
              [
                "A",
                "Really? I play badminton every Sunday.",
                "Thật à? Mình chơi cầu lông mỗi Chủ nhật.",
              ],
              [
                "B",
                "Me too! Let's play together sometime.",
                "Mình cũng vậy! Hôm nào chơi cùng nhau nhé.",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 1,
                distractors: [
                  {
                    text: "Yes, I have one small sister. Have four peoples.",
                    whyWrong: "Dùng 'younger sister' (không phải 'small') và 'There are four people' (không phải 'Have four peoples').",
                  },
                  {
                    text: "I like watching movies.",
                    whyWrong: "Anna đang hỏi về anh chị em trong gia đình, chưa hỏi sở thích.",
                  },
                ],
              },
              {
                lineIndex: 3,
                distractors: [
                  {
                    text: "I very like see movie and play badminton.",
                    whyWrong: "Không dùng 'very like'; dùng 'like watching movies and playing badminton'.",
                  },
                  {
                    text: "There are four people in my family.",
                    whyWrong: "Anna đang hỏi bạn làm gì vào thời gian rảnh.",
                  },
                ],
              },
            ],
          },
          tip: "Anh/chị/em trong tiếng Anh: older brother (anh trai), younger sister (em gái). Không nói “small sister”, và không thêm “s” vào “people”.",
          aiMission: {
            scenario: "Sona là đồng nghiệp mới ngồi ăn trưa cùng bạn và muốn làm quen.",
            checklist: [
              "Kể về gia đình thật của bạn dùng 'There are... people in my family'",
              "Chia sẻ ít nhất 2 sở thích dùng 'I like + V-ing'",
              "Hỏi lại Sona về thời gian rảnh của Sona",
            ],
            openingEn: "Hey, thanks for having lunch with me! Tell me a bit about your family.",
            openingVi: "Này, cảm ơn bạn ăn trưa cùng mình! Kể chút về gia đình bạn đi.",
          },
        },
        {
          id: "core-u2-l2",
          kind: "standard",
          title: "Daily routine",
          titleVi: "Thói quen hằng ngày",
          goal: "Mô tả một ngày bình thường của bạn bằng thì hiện tại đơn.",
          level: "A1",
          minutes: 10,
          grammarId: "present-simple",
          microGrammar: {
            title: "Giới từ phương tiện “by + phương tiện” (không có “the”)",
            rule: "Đi bằng phương tiện gì luôn dùng 'by + danh từ số ít' không có a/the: by motorbike, by bus, by car. Riêng đi bộ là 'on foot'!",
            example: "I go to work by motorbike. · She goes to school on foot.",
          },
          phrases: [
            {
              en: "I usually get up at six thirty.",
              vi: "Tôi thường dậy lúc sáu giờ rưỡi.",
              ipa: "/aɪ ˈjuːʒuəli ɡet ʌp æt sɪks ˈθɜːrti/",
              pronunciationTip: "Nối 'get‿up' (/ɡetʌp/) và đặt đầu lưỡi ra cho âm /θ/ trong 'thirty'.",
              register: "neutral",
              chunks: ["I usually", "get up", "at six thirty."],
              cloze: {
                target: "at",
                distractors: ["in", "on", "to"],
                explain: "Giờ giấc cụ thể luôn đi với giới từ 'at': at six thirty, at eight o'clock.",
              },
              pattern: {
                template: "I usually get up at [giờ thức dậy của bạn].",
                examples: ["I usually get up at seven.", "I usually get up at six fifteen."],
              },
            },
            {
              en: "I go to work by motorbike.",
              vi: "Tôi đi làm bằng xe máy.",
              ipa: "/aɪ ɡoʊ tə wɜːrk baɪ ˈmoʊtərbaɪk/",
              pronunciationTip: "Không dùng 'the' trước 'work' ('go to work') và không dùng 'a/the' sau 'by' ('by motorbike').",
              register: "neutral",
              note: "by + phương tiện, không có “the”: by bus, by car.",
              chunks: ["I go to work", "by", "motorbike."],
              cloze: {
                target: "by motorbike",
                distractors: ["with motorbike", "by the motorbike", "on motorbike"],
                explain: "Đi lại bằng phương tiện: 'by + phương tiện' (không thêm a/the).",
              },
              vietlish: {
                wrong: "I go to work by the motorbike.",
                why: "Sau 'by' chỉ phương tiện giao thông không bao giờ dùng 'a' hay 'the' ('by motorbike', 'by bus').",
              },
            },
            {
              en: "I start work at eight.",
              vi: "Tôi bắt đầu làm việc lúc tám giờ.",
              ipa: "/aɪ stɑːrt wɜːrk æt eɪt/",
              pronunciationTip: "Bật nhẹ /t/ ở cuối 'start' và 'eight'.",
              register: "neutral",
              chunks: ["I start work", "at", "eight."],
              cloze: {
                target: "start work",
                distractors: ["start the work", "open work", "begin job"],
                explain: "Cụm chuẩn công sở: 'start work' (vào làm) và 'finish work' (tan làm).",
              },
            },
            {
              en: "I have lunch with my colleagues.",
              vi: "Tôi ăn trưa với đồng nghiệp.",
              ipa: "/aɪ hæv lʌntʃ wɪð maɪ ˈkɑːliːɡz/",
              pronunciationTip: "'colleagues' đọc 2 âm tiết /ˈkɑːl-iːɡz/ (nhấn âm 1, âm cuối /z/), đừng nhầm với 'college' (đại học)!",
              register: "neutral",
              chunks: ["I have lunch", "with my", "colleagues."],
              cloze: {
                target: "have lunch",
                distractors: ["eat the lunch", "do lunch", "take a lunch"],
                explain: "Các bữa ăn dùng 'have': have breakfast, have lunch, have dinner (không dùng 'the').",
              },
            },
            {
              en: "What time do you finish work?",
              vi: "Bạn tan làm lúc mấy giờ?",
              ipa: "/wʌt taɪm də jə ˈfɪnɪʃ wɜːrk/",
              pronunciationTip: "Chu môi âm /ʃ/ cuối 'finish' (/ˈfɪnɪʃ/).",
              register: "neutral",
              chunks: ["What time", "do you", "finish work?"],
              cloze: {
                target: "do you",
                distractors: ["are you", "does you", "you"],
                explain: "Câu hỏi thì hiện tại đơn với động từ thường 'finish' cần trợ động từ 'do' ('do you finish').",
              },
              vietlish: {
                wrong: "What time you finish work?",
                why: "Người Việt hay quên trợ động từ 'do' trong câu hỏi hiện tại đơn — phải là 'What time do you finish work?'.",
              },
            },
            {
              en: "I go to bed at around eleven.",
              vi: "Tôi đi ngủ khoảng mười một giờ.",
              ipa: "/aɪ ɡoʊ tə bed æt əˈraʊnd ɪˈlevən/",
              pronunciationTip: "'at around' (= vào khoảng) giúp nói giờ giấc tự nhiên, mềm mại hơn.",
              register: "neutral",
              chunks: ["I go to bed", "at around", "eleven."],
              cloze: {
                target: "go to bed",
                distractors: ["go to sleep bed", "go to the bed", "come to bed"],
                explain: "'go to bed' (đi ngủ — không có 'the').",
              },
            },
          ],
          dialogue: {
            context: "Một người bạn nước ngoài hỏi về một ngày của bạn.",
            speakers: { A: "James", B: "Bạn" },
            you: "B",
            gist: {
              q: "Sau khi tan làm lúc 5 giờ, bạn làm gì?",
              options: [
                "Đi uống cà phê với đồng nghiệp",
                "Đi tập gym",
                "Về nhà đi ngủ ngay",
              ],
              answer: 1,
            },
            lines: [
              ["A", "What time do you get up?", "Bạn dậy lúc mấy giờ?"],
              ["B", "I usually get up at six thirty.", "Mình thường dậy lúc sáu giờ rưỡi."],
              ["A", "Wow, that's early! How do you get to work?", "Ồ, sớm thế! Bạn đi làm bằng gì?"],
              [
                "B",
                "I go to work by motorbike. I start work at eight.",
                "Mình đi làm bằng xe máy. Mình bắt đầu làm lúc tám giờ.",
              ],
              ["A", "What time do you finish work?", "Bạn tan làm lúc mấy giờ?"],
              ["B", "At five. Then I go to the gym.", "Lúc năm giờ. Sau đó mình đi tập gym."],
              ["A", "You're very healthy!", "Bạn sống lành mạnh thật!"],
            ],
            contextualReplies: [
              {
                lineIndex: 1,
                distractors: [
                  {
                    text: "I usually get up on six thirty.",
                    whyWrong: "Giờ cụ thể phải dùng giới từ 'at' ('at six thirty'), không dùng 'on'.",
                  },
                  {
                    text: "I go to work by motorbike.",
                    whyWrong: "James đang hỏi giờ bạn thức dậy ('What time do you get up?').",
                  },
                ],
              },
              {
                lineIndex: 3,
                distractors: [
                  {
                    text: "I go to work by the motorbike.",
                    whyWrong: "Không dùng 'the' sau 'by' chỉ phương tiện ('by motorbike').",
                  },
                  {
                    text: "At five. Then I go to bed.",
                    whyWrong: "James đang hỏi bạn đi làm bằng phương tiện gì ('How do you get to work?').",
                  },
                ],
              },
            ],
          },
          tip: "Với he/she/it, động từ thêm -s: She gets up, He goes to work. Người Việt rất hay bỏ quên -s này khi nói.",
        },
        {
          id: "core-u2-l3",
          kind: "standard",
          title: "Weather & small talk",
          titleVi: "Thời tiết & chuyện phiếm",
          goal: "Bắt chuyện bằng chủ đề thời tiết và cuối tuần.",
          level: "A2",
          minutes: 8,
          grammarId: "past-simple",
          microGrammar: {
            title: "Dùng “It” làm chủ ngữ giả cho thời tiết",
            rule: "Tiếng Việt nói 'Hôm nay nóng thật', tiếng Anh luôn phải có chủ ngữ giả 'It': 'It's really hot today' ('Today is hot' không sai, chỉ là ít gặp hơn).",
            example: "It's really hot today. · It looks like it's going to rain.",
          },
          phrases: [
            {
              en: "Lovely weather today, isn't it?",
              vi: "Hôm nay trời đẹp nhỉ?",
              ipa: "/ˈlʌvli ˈweðər təˈdeɪ ˈɪznt ɪt/",
              pronunciationTip: "Hạ giọng nhẹ ở cuối 'isn't it? ↘' vì bạn đang gợi chuyện mong người nghe đồng ý.",
              register: "polite",
              note: "Câu hỏi đuôi để bắt chuyện, mong người nghe đồng ý.",
              chunks: ["Lovely weather", "today,", "isn't it?"],
              cloze: {
                target: "isn't it",
                distractors: ["doesn't it", "aren't it", "is it"],
                explain: "Câu hỏi đuôi cho chủ ngữ 'weather' (= it) + 'is' ẩn → 'isn't it?'.",
              },
            },
            {
              en: "It's really hot today.",
              vi: "Hôm nay nóng thật.",
              ipa: "/ɪts ˈriːəli hɑːt təˈdeɪ/",
              pronunciationTip: "Nhấn rõ 'REALLY HOT' và bật /t/ cuối 'hot'.",
              register: "casual",
              chunks: ["It's", "really hot", "today."],
              cloze: {
                target: "It's really",
                distractors: ["Today very", "Weather is", "It very"],
                explain: "Nói về thời tiết luôn dùng 'It's + trạng từ + tính từ' ('It's really hot').",
              },
              vietlish: {
                wrong: "Today very hot.",
                why: "Thiếu chủ ngữ giả 'It' và động từ 'is' — phải nói 'It's really hot today'.",
              },
            },
            {
              en: "It looks like it's going to rain.",
              vi: "Trông có vẻ sắp mưa.",
              ipa: "/ɪt lʊks laɪk ɪts ˈɡoʊɪŋ tə reɪn/",
              pronunciationTip: "Cấu trúc 'It looks like…' cực đa năng để dự đoán dựa vào dấu hiệu trước mắt.",
              register: "neutral",
              chunks: ["It looks like", "it's going to", "rain."],
              cloze: {
                target: "looks like",
                distractors: ["sees like", "watches like", "look as"],
                explain: "'It looks like…' = Trông có vẻ như là (nhớ chia -s cho 'looks').",
              },
            },
            {
              en: "Did you have a good weekend?",
              vi: "Cuối tuần của bạn vui không?",
              ipa: "/ˈdɪdʒə hæv ə ɡʊd ˈwiːkend/",
              pronunciationTip: "'Did you' nối thành /ˈdɪdʒə/; câu hỏi mở đầu sáng thứ Hai hay nhất nơi công sở!",
              register: "neutral",
              chunks: ["Did you have", "a good", "weekend?"],
              cloze: {
                target: "have",
                distractors: ["had", "has", "having"],
                explain: "Đã có trợ động từ quá khứ 'Did' nên 'have' giữ nguyên mẫu.",
              },
            },
            {
              en: "Any plans for the weekend?",
              vi: "Cuối tuần có kế hoạch gì không?",
              ipa: "/ˈeni plænz fər ðə ˈwiːkend/",
              pronunciationTip: "Nhớ âm /z/ số nhiều ở 'plans' và giới từ 'for' ('plans for the weekend').",
              register: "casual",
              chunks: ["Any plans", "for", "the weekend?"],
              cloze: {
                target: "for",
                distractors: ["in", "at", "with"],
                explain: "Collocation chuẩn: 'plans for the weekend / plans for tonight'.",
              },
            },
            {
              en: "Nothing special, just relaxing at home.",
              vi: "Không có gì đặc biệt, chỉ nghỉ ngơi ở nhà.",
              ipa: "/ˈnʌθɪŋ ˈspeʃl dʒʌst rɪˈlæksɪŋ æt hoʊm/",
              pronunciationTip: "Câu trả lời 'cứu cánh' cực tự nhiên khi cuối tuần bạn không đi đâu xa.",
              register: "casual",
              chunks: ["Nothing special,", "just relaxing", "at home."],
              cloze: {
                target: "at home",
                distractors: ["in home", "on home", "to home"],
                explain: "'at home' (ở nhà) là cụm cố định, không dùng 'in home'.",
              },
            },
          ],
          dialogue: {
            context: "Bạn đứng chờ xe buýt cạnh một người hàng xóm.",
            speakers: { A: "Mr. Brown", B: "Bạn" },
            you: "B",
            gist: {
              q: "Ông Brown đã làm gì vào cuối tuần qua?",
              options: [
                "Ở nhà nghỉ ngơi đọc sách",
                "Đi câu cá cùng con trai",
                "Đi du lịch biển cùng gia đình",
              ],
              answer: 1,
            },
            lines: [
              ["A", "Lovely weather today, isn't it?", "Hôm nay trời đẹp nhỉ?"],
              ["B", "Yes, it is. But it's really hot.", "Vâng, đúng vậy. Nhưng nóng thật."],
              [
                "A",
                "True. Did you have a good weekend?",
                "Đúng thế. Cuối tuần của cháu vui không?",
              ],
              [
                "B",
                "Nothing special, just relaxing at home. And you?",
                "Không có gì đặc biệt, chỉ nghỉ ngơi ở nhà. Còn bác?",
              ],
              ["A", "I went fishing with my son.", "Bác đi câu cá với con trai."],
              [
                "B",
                "That sounds fun! Oh, it looks like it's going to rain.",
                "Nghe vui quá! Ồ, trông có vẻ sắp mưa rồi.",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 1,
                distractors: [
                  {
                    text: "Yes. Today very hot.",
                    whyWrong: "Thiếu chủ ngữ giả 'It' và 'is' — phải là 'It's really hot'.",
                  },
                  {
                    text: "I went fishing with my son.",
                    whyWrong: "Ông Brown đang nói về thời tiết hôm nay, chưa hỏi chuyện cuối tuần.",
                  },
                ],
              },
              {
                lineIndex: 3,
                distractors: [
                  {
                    text: "Nothing special, just relaxing in home.",
                    whyWrong: "Cụm đúng là 'at home', không dùng 'in home'.",
                  },
                  {
                    text: "Any plans for the weekend?",
                    whyWrong: "Ông Brown vừa hỏi cuối tuần ĐÃ QUA của bạn ('Did you have…?').",
                  },
                ],
              },
            ],
          },
          tip: "Small talk an toàn: thời tiết, cuối tuần, đồ ăn, du lịch. Tránh hỏi tuổi, lương, cân nặng khi mới quen.",
        },
      ],
    },
    {
      id: "core-u3",
      title: "Thời gian, hẹn gặp & gọi điện",
      desc: "Hỏi giờ, sắp xếp lịch hẹn và nói chuyện điện thoại.",
      lessons: [
        {
          id: "core-u3-l1",
          kind: "standard",
          title: "Time & dates",
          titleVi: "Hỏi giờ & ngày tháng",
          goal: "Hỏi và nói giờ, thứ, ngày tháng chính xác.",
          level: "A1",
          minutes: 8,
          grammarId: "prepositions-time-place",
          microGrammar: {
            title: "Quy tắc vàng 3 giới từ thời gian: AT – ON – IN",
            rule: "Đi từ nhỏ đến lớn: AT + giờ (at 9:15) → ON + thứ/ngày (on Monday, on May 5th) → IN + tháng/mùa/năm (in May, in 2026).",
            example: "The meeting is at 9:15 on Monday in May.",
          },
          phrases: [
            {
              en: "What time is it?",
              vi: "Mấy giờ rồi?",
              ipa: "/wʌt taɪm ɪz ɪt/",
              pronunciationTip: "Nối mượt 'time‿is‿it' thành /taɪ-mɪ-zɪt/.",
              register: "neutral",
              chunks: ["What time", "is", "it?"],
              cloze: {
                target: "is it",
                distractors: ["it is", "are it", "does it"],
                explain: "Câu hỏi đảo động từ to be lên trước chủ ngữ: 'What time is it?'.",
              },
            },
            {
              en: "It's a quarter past nine.",
              vi: "Bây giờ là chín giờ mười lăm.",
              ipa: "/ɪts ə ˈkwɔːrtər pæst naɪn/",
              pronunciationTip: "'quarter' nhấn âm 1 (/ˈkwɔːrtər/); trong đời sống hiện đại bạn cũng có thể nói gọn 'nine fifteen'.",
              register: "neutral",
              note: "quarter past = hơn 15 phút; quarter to = kém 15 phút.",
              chunks: ["It's", "a quarter past", "nine."],
              cloze: {
                target: "past",
                distractors: ["over", "than", "pass"],
                explain: "Giờ hơn dùng 'past' ('quarter past nine' = 9:15; người Mỹ còn nói 'quarter after nine'), giờ kém dùng 'to' ('quarter to ten' = 9:45).",
              },
            },
            {
              en: "It's half past three.",
              vi: "Bây giờ là ba giờ rưỡi.",
              ipa: "/ɪts hæf pæst θriː/",
              pronunciationTip: "Âm 'l' trong 'half' câm (/hæf/); thổi hơi đầu lưỡi cho /θ/ trong 'three' (đừng đọc thành 'tree'!).",
              register: "neutral",
              chunks: ["It's", "half past", "three."],
              cloze: {
                target: "half past",
                distractors: ["half to", "thirty past", "middle past"],
                explain: "Giờ rưỡi dùng 'half past + giờ' (hoặc nói số trực tiếp: 'three thirty').",
              },
            },
            {
              en: "What's the date today?",
              vi: "Hôm nay là ngày bao nhiêu?",
              ipa: "/wʌts ðə deɪt təˈdeɪ/",
              pronunciationTip: "Phân biệt 'date' (ngày dương lịch) và 'day' (thứ trong tuần: 'What day is it today?').",
              register: "neutral",
              chunks: ["What's", "the date", "today?"],
              cloze: {
                target: "date",
                distractors: ["day", "time", "number"],
                explain: "Hỏi ngày dương lịch dùng 'date'; hỏi thứ (Thứ Hai, Thứ Ba…) dùng 'day'.",
              },
              vietlish: {
                wrong: "Today is what day?",
                why: "Tiếng Anh luôn đưa từ để hỏi lên đầu câu: 'What's the date today?' (hỏi ngày) hoặc 'What day is it today?' (hỏi thứ).",
              },
            },
            {
              en: "It's Monday, the fifth of May.",
              vi: "Hôm nay là thứ Hai, ngày 5 tháng 5.",
              ipa: "/ɪts ˈmʌndeɪ ðə fɪfθ əv meɪ/",
              pronunciationTip: "Ngày trong tháng luôn dùng số thứ tự ('first, second, third, fifth') — bật rõ âm gió /θ/ cuối 'fifth'.",
              register: "neutral",
              chunks: ["It's Monday,", "the fifth", "of May."],
              cloze: {
                target: "fifth",
                distractors: ["five", "fifteen", "fifty"],
                explain: "Nói ngày trong tháng dùng số thứ tự: 'the fifth of May' (hoặc 'May fifth').",
              },
            },
            {
              en: "When is your birthday?",
              vi: "Sinh nhật bạn là khi nào?",
              ipa: "/wen ɪz jʊr ˈbɜːrθdeɪ/",
              pronunciationTip: "Nhớ âm /θ/ ở giữa 'birth-day' (/ˈbɜːrθdeɪ/), không đọc thành 'bớt-đây'.",
              register: "neutral",
              chunks: ["When is", "your", "birthday?"],
              cloze: {
                target: "When",
                distractors: ["What time", "How long", "Where"],
                explain: "Hỏi ngày/tháng nói chung dùng 'When'; 'What time' chỉ dùng hỏi mấy giờ.",
              },
            },
          ],
          dialogue: {
            context: "Bạn hỏi giờ và ngày tháng với một đồng nghiệp.",
            speakers: { A: "Bạn", B: "Kate" },
            you: "A",
            gist: {
              q: "Vì sao bạn bất ngờ khi nghe hôm nay là ngày 5 tháng 5?",
              options: [
                "Vì sắp trễ chuyến bay",
                "Vì hôm nay là sinh nhật mẹ bạn",
                "Vì hôm nay là hạn nộp báo cáo",
              ],
              answer: 1,
            },
            lines: [
              ["A", "Excuse me, what time is it?", "Xin lỗi, mấy giờ rồi?"],
              ["B", "It's a quarter past nine.", "Chín giờ mười lăm."],
              ["A", "Thanks. And what's the date today?", "Cảm ơn. Thế hôm nay là ngày bao nhiêu?"],
              ["B", "It's Monday, the fifth of May.", "Hôm nay thứ Hai, ngày 5 tháng 5."],
              [
                "A",
                "Oh no! It's my mother's birthday today.",
                "Ôi không! Hôm nay là sinh nhật mẹ mình.",
              ],
              [
                "B",
                "Don't worry, you still have time to buy a gift.",
                "Đừng lo, bạn vẫn còn thời gian mua quà.",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 2,
                distractors: [
                  {
                    text: "Thanks. Today is what date?",
                    whyWrong: "Đưa từ để hỏi lên đầu câu: 'What's the date today?'.",
                  },
                  {
                    text: "It's half past three.",
                    whyWrong: "Kate vừa báo giờ là 9:15; bạn muốn hỏi tiếp hôm nay là ngày bao nhiêu.",
                  },
                ],
              },
              {
                lineIndex: 4,
                distractors: [
                  {
                    text: "Oh no! Birthday of my mother is today.",
                    whyWrong: "Sở hữu cách tự nhiên hơn nhiều: 'my mother's birthday'.",
                  },
                  {
                    text: "When is your birthday?",
                    whyWrong: "Bạn đang nhớ ra hôm nay là ngày đặc biệt của mẹ mình.",
                  },
                ],
              },
            ],
          },
          tip: "Giới từ thời gian: at + giờ (at 9 o'clock), on + thứ/ngày (on Monday, on May 5th), in + tháng/năm (in May, in 2026).",
        },
        {
          id: "core-u3-l2",
          kind: "standard",
          title: "Making plans",
          titleVi: "Hẹn gặp & sắp xếp lịch",
          goal: "Rủ ai đó đi chơi, đề xuất thời gian và đồng ý/từ chối lịch sự.",
          level: "A2",
          minutes: 10,
          grammarId: "modal-verbs",
          microGrammar: {
            title: "Từ chối lịch sự mà vẫn giữ thiện cảm",
            rule: "Đừng từ chối cộc lốc bằng 'No, I can't'. Công thức bản xứ gồm 3 nhịp: 'I'm afraid I can't' (báo khéo) + lý do ngắn ('I'm busy') + đề xuất giờ khác ('How about Sunday?').",
            example: "I'm afraid I can't. How about Sunday afternoon?",
          },
          phrases: [
            {
              en: "Are you free this Saturday?",
              vi: "Thứ Bảy này bạn rảnh không?",
              ipa: "/ɑːr juː friː ðɪs ˈsætərdeɪ/",
              pronunciationTip: "Trước 'this / next / last + thứ/tuần', KHÔNG dùng 'on' ('this Saturday', không nói 'on this Saturday').",
              register: "casual",
              chunks: ["Are you free", "this", "Saturday?"],
              cloze: {
                target: "this Saturday",
                distractors: ["on this Saturday", "in this Saturday", "at Saturday"],
                explain: "Không dùng giới từ on/in/at trước 'this / next / last' ('this Saturday', 'next week').",
              },
              vietlish: {
                wrong: "Are you free on this Saturday?",
                why: "Đã có 'this' (hoặc 'next / last') thì bỏ giới từ 'on' — chỉ nói 'this Saturday' hoặc 'on Saturday'.",
              },
            },
            {
              en: "Would you like to have coffee?",
              vi: "Bạn có muốn đi uống cà phê không?",
              ipa: "/wʊd jə laɪk tə hæv ˈkɔːfi/",
              pronunciationTip: "Sau 'Would you like' luôn có 'to + V' ('to have coffee'); nối 'would you' thành /wʊdʒə/.",
              register: "polite",
              chunks: ["Would you like", "to have", "coffee?"],
              cloze: {
                target: "to have",
                distractors: ["having", "have", "for have"],
                explain: "Cấu trúc lời mời lịch sự: 'Would you like + to V?'.",
              },
            },
            {
              en: "That sounds great!",
              vi: "Nghe tuyệt đấy!",
              ipa: "/ðæt saʊndz ɡreɪt/",
              pronunciationTip: "Bật rõ âm /z/ ở 'sounds' ('That sounds great!') — tuyệt đối không quên -s!",
              register: "casual",
              chunks: ["That", "sounds", "great!"],
              cloze: {
                target: "sounds",
                distractors: ["sound", "hears", "listens"],
                explain: "Chủ ngữ 'That' là số ít → 'sounds' (động từ nối: nghe có vẻ tuyệt).",
              },
              vietlish: {
                wrong: "It hears very good!",
                why: "Nghĩa 'nghe có vẻ hay đấy' dùng động từ 'sound', không dùng 'hear': 'That sounds great!'.",
              },
            },
            {
              en: "I'm afraid I can't. I'm busy.",
              vi: "Tiếc là mình không đi được. Mình bận rồi.",
              ipa: "/aɪm əˈfreɪd aɪ kænt aɪm ˈbɪzi/",
              pronunciationTip: "'I'm afraid…' ở đây nghĩa là 'Mình e rằng / Tiếc là…', KHÔNG phải 'Tôi sợ'!",
              register: "polite",
              note: "“I'm afraid…” giúp lời từ chối mềm mại hơn.",
              chunks: ["I'm afraid", "I can't.", "I'm busy."],
              cloze: {
                target: "I'm afraid",
                distractors: ["I'm scary", "I worry", "I'm fear"],
                explain: "'I'm afraid + mệnh đề' là cụm làm mềm lời từ chối hoặc tin xấu cực phổ biến.",
              },
            },
            {
              en: "How about Sunday afternoon?",
              vi: "Chiều Chủ nhật thì sao?",
              ipa: "/haʊ əˈbaʊt ˈsʌndeɪ ˌæftərˈnuːn/",
              pronunciationTip: "Nối 'How‿about' mượt mà; lên giọng nhẹ cuối câu để đề xuất.",
              register: "neutral",
              chunks: ["How about", "Sunday", "afternoon?"],
              cloze: {
                target: "How about",
                distractors: ["How to", "What for", "Why about"],
                explain: "Đề xuất phương án thay thế: 'How about + thời gian/V-ing?' hoặc 'What about…?'.",
              },
              pattern: {
                template: "How about [Friday evening / tomorrow at 5 / next week]?",
                examples: ["How about Friday evening?", "How about tomorrow at 5?"],
              },
            },
            {
              en: "Let's meet at the café at three.",
              vi: "Hẹn gặp ở quán cà phê lúc ba giờ nhé.",
              ipa: "/lets miːt æt ðə kæˈfeɪ æt θriː/",
              pronunciationTip: "Cả địa điểm nhỏ ('at the café') và giờ cụ thể ('at three') đều dùng giới từ 'at'.",
              register: "casual",
              chunks: ["Let's meet", "at the café", "at three."],
              cloze: {
                target: "Let's meet",
                distractors: ["Let's to meet", "Let we meet", "Let meeting"],
                explain: "'Let's + V nguyên mẫu' dùng để chốt kế hoạch.",
              },
            },
          ],
          dialogue: {
            context: "Bạn nhắn rủ một người bạn đi cà phê cuối tuần.",
            speakers: { A: "Bạn", B: "David" },
            you: "A",
            gist: {
              q: "Hai người cuối cùng chốt gặp nhau khi nào và ở đâu?",
              options: [
                "Chiều thứ Bảy ở công ty",
                "3 giờ chiều Chủ nhật tại quán cà phê gần công viên",
                "Sáng Chủ nhật tại nhà David",
              ],
              answer: 1,
            },
            lines: [
              [
                "A",
                "Hi David! Are you free this Saturday?",
                "Chào David! Thứ Bảy này bạn rảnh không?",
              ],
              [
                "B",
                "I'm afraid I can't. I'm busy on Saturday.",
                "Tiếc là không được. Thứ Bảy mình bận rồi.",
              ],
              [
                "A",
                "No problem. How about Sunday afternoon?",
                "Không sao. Chiều Chủ nhật thì sao?",
              ],
              ["B", "Sunday is fine. What do you want to do?", "Chủ nhật được. Bạn muốn làm gì?"],
              ["A", "Would you like to have coffee?", "Bạn có muốn đi uống cà phê không?"],
              [
                "B",
                "That sounds great! Where shall we meet?",
                "Nghe tuyệt đấy! Mình gặp nhau ở đâu?",
              ],
              [
                "A",
                "Let's meet at the café near the park at three.",
                "Hẹn ở quán cà phê gần công viên lúc ba giờ nhé.",
              ],
              ["B", "Perfect. See you then!", "Hoàn hảo. Gặp bạn lúc đó!"],
            ],
            contextualReplies: [
              {
                lineIndex: 2,
                distractors: [
                  {
                    text: "Why you busy on Saturday?",
                    whyWrong: "Thiếu 'are' và hỏi vặn lý do bận hơi thiếu tinh tế — nên đổi sang đề xuất lịch khác 'How about Sunday?'.",
                  },
                  {
                    text: "It hears very good!",
                    whyWrong: "David vừa báo bận không đi thứ Bảy được, không hợp đáp 'Nghe hay đấy'.",
                  },
                ],
              },
              {
                lineIndex: 6,
                distractors: [
                  {
                    text: "Let's to meet in the café on three.",
                    whyWrong: "Sau 'Let's' không có 'to' và giờ giấc dùng 'at three'.",
                  },
                  {
                    text: "I'm afraid I can't.",
                    whyWrong: "David đang hỏi hai người nên gặp nhau ở đâu ('Where shall we meet?').",
                  },
                ],
              },
            ],
          },
          tip: "“Would you like to + V?” là cách mời lịch sự nhất. Với bạn thân có thể nói “Do you want to grab a coffee?”.",
          aiMission: {
            scenario: "Sona là người bạn nước ngoài nhưng bận vào thứ Bảy; bạn cần rủ Sona đi cà phê và chốt giờ/địa điểm cuối tuần.",
            checklist: [
              "Hỏi lịch rảnh dùng 'Are you free…?'",
              "Đề xuất thời gian khác bằng 'How about…?' khi Sona báo bận",
              "Chốt địa điểm và giờ hẹn dùng 'Let's meet at…'",
            ],
            openingEn: "Hey! Long time no see. Did you want to hang out sometime this week?",
            openingVi: "Này! Lâu quá không gặp. Tuần này bạn muốn tụ tập hôm nào không?",
          },
        },
        {
          id: "core-u3-l3",
          kind: "standard",
          title: "Phone calls",
          titleVi: "Gọi điện thoại cơ bản",
          goal: "Gọi điện, xin gặp người, để lại lời nhắn và nhờ nói chậm lại.",
          level: "A2",
          minutes: 10,
          grammarId: "modal-verbs",
          microGrammar: {
            title: "Xưng tên qua điện thoại: “This is…” chứ không phải “I am…”",
            rule: "Khi gọi điện (không nhìn thấy mặt), cách xưng tên quen thuộc là 'This is Lan' hoặc 'This is Lan speaking'. Với bạn bè, 'Hi, it's Lan' cũng tự nhiên. Tránh mở lời bằng 'I am Lan'.",
            example: "Hello, this is Lan speaking. Could I speak to Mr. Smith, please?",
          },
          phrases: [
            {
              en: "Hello, this is Lan speaking.",
              vi: "Xin chào, tôi là Lan đây.",
              ipa: "/həˈloʊ ðɪs ɪz læn ˈspiːkɪŋ/",
              pronunciationTip: "Nhớ âm /z/ nối 'this‿is' và âm đầu /sp/ trong 'speaking'.",
              register: "polite",
              note: "Qua điện thoại dùng “This is…”, không dùng “I am…”.",
              chunks: ["Hello,", "this is Lan", "speaking."],
              cloze: {
                target: "this is",
                distractors: ["I am", "here is", "that are"],
                explain: "Xưng danh qua điện thoại luôn dùng 'This is [tên] speaking'.",
              },
              vietlish: {
                wrong: "Hello, I am Lan calling you.",
                why: "Qua điện thoại người bản xứ luôn nói 'Hello, this is Lan speaking' (hoặc 'This is Lan').",
              },
            },
            {
              en: "Could I speak to Mr. Smith, please?",
              vi: "Cho tôi gặp ông Smith được không ạ?",
              ipa: "/kʊd aɪ spiːk tə ˈmɪstər smɪθ pliːz/",
              pronunciationTip: "Âm 'l' trong 'Could' câm (/kʊd/); nối 'Could‿I' thành /kʊdaɪ/.",
              register: "polite",
              chunks: ["Could I speak", "to Mr. Smith,", "please?"],
              cloze: {
                target: "speak to",
                distractors: ["meet to", "talk at", "speak with to"],
                explain: "Xin nối máy gặp ai qua điện thoại: 'speak to + tên' (không dùng 'meet' vì gọi điện không gặp mặt trực tiếp).",
              },
              vietlish: {
                wrong: "Can I meet Mr. Smith on the phone?",
                why: "Tiếng Việt nói 'cho tôi gặp anh A' qua điện thoại, nhưng tiếng Anh phải dùng 'speak to' (nói chuyện với), không dùng 'meet'.",
              },
            },
            {
              en: "Hold on, please.",
              vi: "Xin vui lòng giữ máy.",
              ipa: "/hoʊld ɑːn pliːz/",
              pronunciationTip: "Nối 'Hold‿on' (/hoʊldɑːn/); trang trọng hơn có thể nói 'Just a moment, please.'",
              register: "polite",
              chunks: ["Hold", "on,", "please."],
              cloze: {
                target: "Hold on",
                distractors: ["Keep on", "Wait on", "Take on"],
                explain: "'Hold on' / 'Hold the line' = vui lòng giữ máy chờ một lát.",
              },
            },
            {
              en: "He's not here right now.",
              vi: "Hiện giờ anh ấy không có ở đây.",
              ipa: "/hiːz nɑːt hɪr raɪt naʊ/",
              pronunciationTip: "Trong văn phòng còn hay dùng 'He's not available at the moment'.",
              register: "neutral",
              chunks: ["He's not here", "right", "now."],
              cloze: {
                target: "right now",
                distractors: ["at now", "in now", "on now"],
                explain: "'right now' (ngay lúc này) không dùng giới từ phía trước.",
              },
            },
            {
              en: "Can I leave a message?",
              vi: "Tôi có thể để lại lời nhắn không?",
              ipa: "/kæn aɪ liːv ə ˈmesɪdʒ/",
              pronunciationTip: "Phân biệt 'leave' (/liːv/ kéo dài = để lại) với 'live' (/lɪv/ ngắn = sống).",
              register: "polite",
              chunks: ["Can I", "leave", "a message?"],
              cloze: {
                target: "leave",
                distractors: ["let", "give", "put"],
                explain: "Collocation cố định: 'leave a message' (để lại lời nhắn) và 'take a message' (ghi lại lời nhắn giúp ai).",
              },
            },
            {
              en: "Could you speak more slowly, please?",
              vi: "Bạn có thể nói chậm hơn được không?",
              ipa: "/kʊd jə spiːk mɔːr ˈsloʊli pliːz/",
              pronunciationTip: "Câu 'cứu mạng' số 1 khi gọi điện tiếng Anh — dùng trạng từ 'slowly', không dùng tính từ 'slow'!",
              register: "polite",
              chunks: ["Could you speak", "more slowly,", "please?"],
              cloze: {
                target: "more slowly",
                distractors: ["more slow", "slowlier", "slowly more"],
                explain: "Trạng từ đuôi -ly so sánh hơn dùng 'more + trạng từ': 'more slowly'.",
              },
            },
          ],
          dialogue: {
            context: "Bạn gọi điện đến văn phòng đối tác để gặp ông Smith.",
            speakers: { A: "Lễ tân", B: "Lan" },
            you: "B",
            gist: {
              q: "Vì sao Lan phải để lại số điện thoại?",
              options: [
                "Vì đường dây bị mất sóng",
                "Vì ông Smith hiện không có ở văn phòng nên Lan nhắn gọi lại",
                "Vì lễ tân nghe nhầm công ty",
              ],
              answer: 1,
            },
            lines: [
              [
                "A",
                "Good afternoon, ABC Company. How can I help you?",
                "Chào buổi chiều, công ty ABC xin nghe. Tôi có thể giúp gì ạ?",
              ],
              [
                "B",
                "Hello, this is Lan speaking. Could I speak to Mr. Smith, please?",
                "Xin chào, tôi là Lan. Cho tôi gặp ông Smith được không ạ?",
              ],
              [
                "A",
                "Hold on, please… I'm sorry, he's not here right now.",
                "Xin vui lòng giữ máy… Xin lỗi, hiện ông ấy không có ở đây.",
              ],
              ["B", "Can I leave a message?", "Tôi có thể để lại lời nhắn không?"],
              ["A", "Of course. What's your number?", "Tất nhiên. Số điện thoại của chị là gì?"],
              [
                "B",
                "Sorry, could you speak more slowly, please?",
                "Xin lỗi, anh có thể nói chậm hơn được không?",
              ],
              ["A", "Sure. What is your phone number?", "Vâng. Số điện thoại của chị là gì ạ?"],
              [
                "B",
                "It's 0903 112 233. Please ask him to call me back.",
                "Là 0903 112 233. Nhờ anh bảo ông ấy gọi lại cho tôi.",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 1,
                distractors: [
                  {
                    text: "Hello, I am Lan. Can I meet Mr. Smith?",
                    whyWrong: "Qua điện thoại dùng 'this is Lan speaking' và 'speak to Mr. Smith' (không dùng 'meet').",
                  },
                  {
                    text: "Hold on, please.",
                    whyWrong: "Bạn là người gọi đến, lễ tân mới là người mời bạn giữ máy.",
                  },
                ],
              },
              {
                lineIndex: 3,
                distractors: [
                  {
                    text: "Can I put a message?",
                    whyWrong: "Collocation chuẩn là 'leave a message' (để lại lời nhắn).",
                  },
                  {
                    text: "Nice to meet you!",
                    whyWrong: "Lễ tân vừa báo ông Smith không có mặt; bạn cần hỏi để lại lời nhắn.",
                  },
                ],
              },
            ],
          },
          tip: "Đừng ngại nhờ nói chậm hoặc nhắc lại: “Sorry, could you repeat that?” – người bản xứ hoàn toàn quen với điều này.",
        },
      ],
    },
    {
      id: "core-u4",
      title: "Ăn uống",
      desc: "Gọi đồ ở quán cà phê, nhà hàng và thanh toán.",
      lessons: [
        {
          id: "core-u4-l1",
          kind: "standard",
          title: "At the café",
          titleVi: "Gọi đồ ở quán cà phê",
          goal: "Gọi đồ uống, chọn size, yêu cầu tùy chỉnh và hỏi giá.",
          level: "A1",
          minutes: 8,
          grammarId: "modal-verbs",
          microGrammar: {
            title: "Dùng “Can I get…?” / “I'd like…” thay cho “Give me…”",
            rule: "Người Việt hay dịch thẳng 'Cho tôi…' thành 'Give me…', nghe hơi cộc khi gọi món. Dùng 'Can I get…?' hoặc 'I'd like…' luôn lịch sự và tự nhiên.",
            example: "Can I get a latte, please? · Less sugar, please.",
          },
          phrases: [
            {
              en: "Can I get a latte, please?",
              vi: "Cho tôi một ly latte nhé?",
              ipa: "/kæn aɪ ɡet ə ˈlɑːteɪ pliːz/",
              pronunciationTip: "Nối 'Can‿I' và 'get‿a' (/ɡetə/); bật /z/ nhẹ ở cuối 'please'.",
              register: "polite",
              chunks: ["Can I get", "a latte,", "please?"],
              cloze: {
                target: "Can I get",
                distractors: ["Can I to get", "I am want", "Take me"],
                explain: "'Can I get…?' hoặc 'I'd like…' là cách gọi đồ chuẩn bản xứ và lịch sự nhất.",
              },
              vietlish: {
                wrong: "Give me one latte.",
                why: "'Give me…' nghe như ra lệnh! Hãy dùng 'Can I get a latte, please?' hoặc 'I'd like a latte, please.'.",
              },
              pattern: {
                template: "Can I get a/an [iced coffee / green tea / cappuccino], please?",
                examples: ["Can I get an iced coffee, please?", "Can I get a green tea, please?"],
              },
            },
            {
              en: "What size would you like?",
              vi: "Bạn muốn size nào?",
              ipa: "/wʌt saɪz wʊd jə laɪk/",
              pronunciationTip: "'would you' nối nhanh thành /wʊdʒə/; bật rõ âm /z/ cuối 'size'.",
              register: "polite",
              chunks: ["What size", "would you", "like?"],
              cloze: {
                target: "would you",
                distractors: ["you would", "are you", "will you"],
                explain: "'What size would you like?' là câu hỏi lịch sự chuẩn của nhân viên phục vụ.",
              },
            },
            {
              en: "A medium one, please.",
              vi: "Cho tôi size vừa.",
              ipa: "/ə ˈmiːdiəm wʌn pliːz/",
              pronunciationTip: "Nhấn âm 1 ở 'ME-di-um'; thêm 'please' cuối câu để câu ngắn vẫn lịch sự.",
              register: "polite",
              chunks: ["A medium", "one,", "please."],
              cloze: {
                target: "medium",
                distractors: ["middle", "center", "half"],
                explain: "Cỡ đồ uống/quần áo chuẩn: small (nhỏ) – medium (vừa) – large (lớn). Không dùng 'middle'.",
              },
              vietlish: {
                wrong: "Middle size, please.",
                why: "Size vừa trong tiếng Anh là 'medium' (M), không phải 'middle' (ở giữa).",
              },
            },
            {
              en: "Less sugar, please.",
              vi: "Cho ít đường nhé.",
              ipa: "/les ˈʃʊɡər pliːz/",
              pronunciationTip: "'sugar' đọc với âm /ʃ/ chu môi (/ˈʃʊɡər/), không đọc là 'su-gờ'!",
              register: "polite",
              chunks: ["Less", "sugar,", "please."],
              cloze: {
                target: "Less",
                distractors: ["Small", "Few", "Short"],
                explain: "Dùng 'less' cho danh từ không đếm được (less sugar, less ice) — không dùng 'small sugar'.",
              },
              vietlish: {
                wrong: "Small sugar, please.",
                why: "Không dịch 'ít đường' thành 'small sugar' — phải dùng 'less sugar' (hoặc 'less ice').",
              },
            },
            {
              en: "For here or to go?",
              vi: "Uống tại đây hay mang đi?",
              ipa: "/fər hɪr ɔːr tə ɡoʊ/",
              pronunciationTip: "Lên giọng ở 'here ↗' và xuống giọng ở 'go ↘'. Anh-Anh hay nói 'Eat in or takeaway?'.",
              register: "neutral",
              chunks: ["For here", "or", "to go?"],
              cloze: {
                target: "to go",
                distractors: ["bring go", "go out", "take home"],
                explain: "'to go' (mang đi) là cụm cố định cực phổ biến tại quán cà phê/đồ ăn nhanh.",
              },
            },
            {
              en: "How much is it?",
              vi: "Bao nhiêu tiền vậy?",
              ipa: "/haʊ mʌtʃ ɪz ɪt/",
              pronunciationTip: "Nối liền 'is‿it' thành /ɪzɪt/ và bật âm /tʃ/ cuối 'much'.",
              register: "neutral",
              chunks: ["How much", "is", "it?"],
              cloze: {
                target: "How much",
                distractors: ["How many", "What money", "How cost"],
                explain: "Hỏi giá tiền luôn dùng 'How much is it?' (vì tiền không đếm được, không dùng 'How many').",
              },
            },
          ],
          dialogue: {
            context: "Bạn gọi đồ uống tại một quán cà phê.",
            speakers: { A: "Nhân viên", B: "Bạn" },
            you: "B",
            gist: {
              q: "Khách hàng đã gọi đồ uống thế nào?",
              options: [
                "Latte size lớn, nhiều đường, uống tại quán",
                "Latte size vừa, ít đường, mang đi",
                "Trà nóng size nhỏ, mang đi",
              ],
              answer: 1,
            },
            lines: [
              ["A", "Hi! What can I get for you?", "Chào bạn! Bạn dùng gì ạ?"],
              ["B", "Can I get a latte, please?", "Cho tôi một ly latte nhé?"],
              ["A", "Sure. What size would you like?", "Vâng. Bạn muốn size nào?"],
              ["B", "A medium one, please. Less sugar.", "Cho tôi size vừa. Ít đường nhé."],
              ["A", "For here or to go?", "Uống tại đây hay mang đi?"],
              ["B", "To go, please. How much is it?", "Mang đi. Bao nhiêu tiền vậy?"],
              ["A", "That's four dollars fifty.", "Của bạn là 4 đô 50."],
            ],
            contextualReplies: [
              {
                lineIndex: 1,
                distractors: [
                  {
                    text: "Give me one latte right now.",
                    whyWrong: "'Give me… right now' nghe rất thô lỗ; hãy dùng 'Can I get a latte, please?'.",
                  },
                  {
                    text: "I'm fine, thank you.",
                    whyWrong: "Nhân viên hỏi bạn muốn gọi gì ('What can I get for you?'), không phải hỏi sức khỏe.",
                  },
                ],
              },
              {
                lineIndex: 3,
                distractors: [
                  {
                    text: "Middle size, small sugar.",
                    whyWrong: "Phải nói 'A medium one' (size vừa) và 'less sugar' (ít đường).",
                  },
                  {
                    text: "To go, please.",
                    whyWrong: "Nhân viên đang hỏi size đồ uống ('What size would you like?').",
                  },
                ],
              },
              {
                lineIndex: 5,
                distractors: [
                  {
                    text: "Bring go, please. How many is it?",
                    whyWrong: "Cụm đúng là 'To go, please' và hỏi giá là 'How much is it?'.",
                  },
                  {
                    text: "A medium one, please.",
                    whyWrong: "Nhân viên đang hỏi uống tại quán hay mang đi ('For here or to go?').",
                  },
                ],
              },
            ],
          },
          tip: "“Can I get…?” và “I'd like…” lịch sự hơn nhiều so với “Give me…”. Nhớ bộ 3 hay sai: medium (không phải middle), less sugar (không phải small sugar), to go (mang đi).",
          aiMission: {
            scenario: "Sona là nhân viên pha chế tại một quán cà phê quốc tế. Bạn bước vào gọi đồ uống yêu thích.",
            checklist: [
              "Gọi 1 món đồ uống lịch sự bằng 'Can I get…?' hoặc 'I'd like…'",
              "Chọn size (small/medium/large) và tùy chỉnh ít đường/ít đá",
              "Chọn dùng tại quán hoặc mang đi ('For here' / 'To go') và hỏi giá",
            ],
            openingEn: "Hi there! Welcome in. What can I get for you today?",
            openingVi: "Chào bạn! Hôm nay bạn muốn dùng món gì ạ?",
          },
        },
        {
          id: "core-u4-l2",
          kind: "standard",
          title: "At the restaurant",
          titleVi: "Đặt bàn & gọi món",
          goal: "Đặt bàn, hỏi món đặc biệt và gọi món ở nhà hàng.",
          level: "A2",
          minutes: 10,
          grammarId: "modal-verbs",
          microGrammar: {
            title: "Gọi món tại nhà hàng dùng “I'll have…” chứ không phải “I will eat…”",
            rule: "Khi nhìn thực đơn và chọn món ngay lúc đó, người bản xứ dùng thì tương lai quyết định tức thì rút gọn: 'I'll have the grilled chicken.'",
            example: "What do you recommend? — Great, I'll have the grilled chicken.",
          },
          phrases: [
            {
              en: "I'd like to book a table for two.",
              vi: "Tôi muốn đặt bàn cho hai người.",
              ipa: "/aɪd laɪk tə bʊk ə ˈteɪbl fər tuː/",
              pronunciationTip: "Collocation chuẩn: 'book a table for + số người' (hoặc 'make a reservation').",
              register: "polite",
              chunks: ["I'd like to", "book a table", "for two."],
              cloze: {
                target: "book a table",
                distractors: ["order a desk", "buy a table", "put a seat"],
                explain: "Đặt bàn nhà hàng dùng động từ 'book' hoặc 'reserve' ('book a table for two').",
              },
            },
            {
              en: "Can we see the menu, please?",
              vi: "Cho chúng tôi xem thực đơn được không?",
              ipa: "/kæn wiː siː ðə ˈmenjuː pliːz/",
              pronunciationTip: "'menu' nhấn âm 1: ME-nyoo (/ˈmenjuː/), không đọc là 'mê-nu'.",
              register: "polite",
              chunks: ["Can we see", "the menu,", "please?"],
              cloze: {
                target: "see the menu",
                distractors: ["look menu", "watch the menu", "read a food"],
                explain: "'see the menu' / 'have a look at the menu' là cụm tự nhiên nhất ở nhà hàng.",
              },
            },
            {
              en: "What do you recommend?",
              vi: "Bạn gợi ý món gì?",
              ipa: "/ˈwʌdəjə ˌrekəˈmend/",
              pronunciationTip: "'recommend' nhấn âm 3: re-cə-MEND (/ˌrekəˈmend/).",
              register: "neutral",
              chunks: ["What", "do you", "recommend?"],
              cloze: {
                target: "recommend",
                distractors: ["introduce", "advise", "suggesting"],
                explain: "Hỏi nhân viên giới thiệu món ngon dùng 'recommend' — không dùng 'introduce'!",
              },
              vietlish: {
                wrong: "What food do you introduce?",
                why: "Tiếng Việt nói 'giới thiệu món gì', nhưng trong tiếng Anh dùng 'recommend' (gợi ý món ngon), không dùng 'introduce' (giới thiệu người).",
              },
            },
            {
              en: "I'll have the grilled chicken.",
              vi: "Tôi sẽ dùng món gà nướng.",
              ipa: "/aɪl hæv ðə ɡrɪld ˈtʃɪkɪn/",
              pronunciationTip: "Đuôi '-ed' của 'grilled' đọc là /d/; bật /tʃ/ ở 'chicken'.",
              register: "neutral",
              note: "“I'll have…” là cách gọi món phổ biến nhất.",
              chunks: ["I'll have", "the grilled", "chicken."],
              cloze: {
                target: "I'll have",
                distractors: ["I'll having", "I'm having to", "I have will"],
                explain: "'I'll have + tên món' là cách gọi món tự nhiên nhất tại nhà hàng.",
              },
              pattern: {
                template: "I'll have the [beef noodles / fried rice / salmon salad], please.",
                examples: ["I'll have the beef noodles, please.", "I'll have the salmon salad."],
              },
            },
            {
              en: "Is it spicy?",
              vi: "Món này có cay không?",
              ipa: "/ɪz ɪt ˈspaɪsi/",
              pronunciationTip: "Nối 'Is‿it' (/ɪzɪt/); nhấn âm 1 ở 'SPI-cy' và lên giọng cuối câu.",
              register: "neutral",
              chunks: ["Is", "it", "spicy?"],
              cloze: {
                target: "spicy",
                distractors: ["hotly", "pepper", "chili"],
                explain: "Vị cay của món ăn dùng tính từ 'spicy' (khác với 'hot' có thể bị hiểu là nóng nhiệt độ).",
              },
            },
            {
              en: "I'm allergic to seafood.",
              vi: "Tôi bị dị ứng hải sản.",
              ipa: "/aɪm əˈlɜːrdʒɪk tə ˈsiːfuːd/",
              pronunciationTip: "Nhấn âm 2 ở 'al-LER-gic' (/əˈlɜːrdʒɪk/) và luôn đi với giới từ 'to'!",
              register: "neutral",
              chunks: ["I'm allergic", "to", "seafood."],
              cloze: {
                target: "allergic to",
                distractors: ["allergic with", "allergy to", "allergic of"],
                explain: "Cấu trúc cố định: 'be allergic to + thứ gây dị ứng' ('allergic' là tính từ đi với 'to').",
              },
              vietlish: {
                wrong: "I am allergy with seafood.",
                why: "'allergy' là danh từ; phải dùng tính từ + giới từ: 'I'm allergic to seafood' (hoặc 'I have a seafood allergy').",
              },
            },
          ],
          dialogue: {
            context: "Bạn và bạn bè vào một nhà hàng vào buổi tối.",
            speakers: { A: "Phục vụ", B: "Bạn" },
            you: "B",
            gist: {
              q: "Vì sao bạn hỏi món gà nướng có cay không trước khi gọi?",
              options: [
                "Vì bạn thích ăn thật cay",
                "Vì bạn không ăn được đồ cay",
                "Vì bạn bị dị ứng thịt gà",
              ],
              answer: 1,
            },
            lines: [
              [
                "A",
                "Good evening. Do you have a reservation?",
                "Chào buổi tối. Quý khách đã đặt bàn chưa ạ?",
              ],
              [
                "B",
                "No, we don't. A table for two, please.",
                "Chưa. Cho chúng tôi một bàn hai người.",
              ],
              ["A", "This way, please. Here is the menu.", "Mời đi lối này. Đây là thực đơn ạ."],
              ["B", "Thank you. What do you recommend?", "Cảm ơn. Bạn gợi ý món gì?"],
              [
                "A",
                "Our grilled chicken is very popular.",
                "Món gà nướng của chúng tôi rất được ưa chuộng.",
              ],
              [
                "B",
                "Is it spicy? I don't eat spicy food.",
                "Món đó có cay không? Tôi không ăn cay.",
              ],
              ["A", "No, it's not spicy at all.", "Không, hoàn toàn không cay ạ."],
              ["B", "Great, I'll have the grilled chicken.", "Tuyệt, tôi sẽ dùng món gà nướng."],
            ],
            contextualReplies: [
              {
                lineIndex: 3,
                distractors: [
                  {
                    text: "Thank you. What food do you introduce?",
                    whyWrong: "Hỏi gợi ý món ăn dùng 'What do you recommend?', không dùng 'introduce'.",
                  },
                  {
                    text: "I'd like to book a table for two.",
                    whyWrong: "Phục vụ đã dẫn bạn vào bàn và đưa thực đơn rồi.",
                  },
                ],
              },
              {
                lineIndex: 7,
                distractors: [
                  {
                    text: "I will eat chicken grilled.",
                    whyWrong: "Tính từ đứng trước danh từ ('grilled chicken') và gọi món tự nhiên là 'I'll have…'.",
                  },
                  {
                    text: "No, we don't have a reservation.",
                    whyWrong: "Phục vụ vừa xác nhận món không cay để bạn chốt gọi món.",
                  },
                ],
              },
            ],
          },
          tip: "Nếu bị dị ứng, luôn nói rõ: “I'm allergic to peanuts/seafood.” – nhà hàng ở nước ngoài rất coi trọng điều này.",
        },
        {
          id: "core-u4-l3",
          kind: "standard",
          title: "Paying the bill",
          titleVi: "Thanh toán & nhận xét",
          goal: "Xin hóa đơn, chọn cách thanh toán và khen/góp ý món ăn.",
          level: "A2",
          minutes: 8,
          grammarId: "past-simple",
          microGrammar: {
            title: "Phân biệt giới từ thanh toán: “by card” vs “in cash”",
            rule: "Trả qua thẻ/chuyển khoản dùng 'by' ('pay by card', 'pay by bank transfer'); riêng tiền mặt dùng 'in cash'. Bạn có thể gặp 'pay by cash', nhưng 'in cash' là cách chắc chắn đúng.",
            example: "Can I pay by card? — Sorry, we only take cash.",
          },
          phrases: [
            {
              en: "Could we have the bill, please?",
              vi: "Cho chúng tôi xin hóa đơn được không?",
              ipa: "/kʊd wiː hæv ðə bɪl pliːz/",
              pronunciationTip: "Nối nhẹ 'Could‿we'; ở Mỹ hay dùng 'check' thay cho 'bill'.",
              register: "polite",
              note: "Anh-Anh: bill; Anh-Mỹ: check.",
              chunks: ["Could we have", "the bill,", "please?"],
              cloze: {
                target: "the bill",
                distractors: ["a money", "the paper", "price"],
                explain: "Xin hóa đơn thanh toán ở nhà hàng: 'Could we have the bill/check, please?'.",
              },
            },
            {
              en: "Can I pay by card?",
              vi: "Tôi trả bằng thẻ được không?",
              ipa: "/kæn aɪ peɪ baɪ kɑːrd/",
              pronunciationTip: "Bật nhẹ /d/ cuối 'card' để không nhầm với 'car' (xe hơi)!",
              register: "neutral",
              chunks: ["Can I pay", "by", "card?"],
              cloze: {
                target: "by",
                distractors: ["in", "at", "for"],
                explain: "Cụm cố định: 'pay by card' (thẻ) và 'pay in cash' (tiền mặt).",
              },
              vietlish: {
                wrong: "Can I pay in card?",
                why: "Thẻ dùng 'by card' (hoặc 'with a card'); 'in' đi với tiền mặt: 'in cash'.",
              },
            },
            {
              en: "Let's split the bill.",
              vi: "Chia tiền nhé.",
              ipa: "/lets splɪt ðə bɪl/",
              pronunciationTip: "Cụm phụ âm đầu 'spl-' trong 'split' (/splɪt/): bật rõ /s-p-l/ nối liền.",
              register: "casual",
              chunks: ["Let's", "split", "the bill."],
              cloze: {
                target: "split",
                distractors: ["break", "cut", "slice"],
                explain: "Chia hóa đơn ăn uống tự nhiên nhất là 'split the bill' (không dùng 'cut the bill').",
              },
            },
            {
              en: "Keep the change.",
              vi: "Không cần thối lại đâu.",
              ipa: "/kiːp ðə tʃeɪndʒ/",
              pronunciationTip: "'change' ở đây là tiền thừa/tiền thối lại; kết thúc bằng âm /dʒ/.",
              register: "casual",
              chunks: ["Keep", "the", "change."],
              cloze: {
                target: "change",
                distractors: ["exchange", "returning", "small money"],
                explain: "'the change' = tiền thối lại.",
              },
            },
            {
              en: "The food was delicious.",
              vi: "Đồ ăn rất ngon.",
              ipa: "/ðə fuːd wəz dɪˈlɪʃəs/",
              pronunciationTip: "Dùng quá khứ 'was' vì bữa ăn đã xong; nhấn âm 2 ở 'de-LI-cious' (/dɪˈlɪʃəs/).",
              register: "polite",
              chunks: ["The food", "was", "delicious."],
              cloze: {
                target: "was",
                distractors: ["were", "is been", "be"],
                explain: "'food' là danh từ không đếm được (số ít) và bữa ăn đã kết thúc → dùng 'was'.",
              },
            },
            {
              en: "I think there's a mistake on the bill.",
              vi: "Tôi nghĩ hóa đơn bị nhầm.",
              ipa: "/aɪ θɪŋk ðerz ə mɪˈsteɪk ɑːn ðə bɪl/",
              pronunciationTip: "Mở đầu bằng 'I think…' làm mềm lời góp ý rất khéo, không gây căng thẳng với nhân viên.",
              register: "polite",
              chunks: ["I think", "there's a mistake", "on the bill."],
              cloze: {
                target: "on the bill",
                distractors: ["to the bill", "at the bill", "of the bill"],
                explain: "Mục/lỗi ghi trên hóa đơn dùng giới từ 'on': 'a mistake on the bill'.",
              },
            },
          ],
          dialogue: {
            context: "Bữa ăn kết thúc, bạn gọi phục vụ để thanh toán.",
            speakers: { A: "Bạn", B: "Phục vụ" },
            you: "A",
            gist: {
              q: "Có vấn đề gì xảy ra khi bạn xem hóa đơn?",
              options: [
                "Nhà hàng không nhận thẻ tín dụng",
                "Hóa đơn bị tính nhầm số lượng đồ uống",
                "Món ăn quá mặn nên bạn xin giảm giá",
              ],
              answer: 1,
            },
            lines: [
              [
                "A",
                "Excuse me, could we have the bill, please?",
                "Xin lỗi, cho chúng tôi xin hóa đơn nhé?",
              ],
              ["B", "Of course. How was everything?", "Vâng ạ. Mọi thứ ổn chứ ạ?"],
              ["A", "The food was delicious, thank you.", "Đồ ăn rất ngon, cảm ơn bạn."],
              [
                "B",
                "I'm glad you enjoyed it. Here you are.",
                "Rất vui vì quý khách hài lòng. Hóa đơn đây ạ.",
              ],
              [
                "A",
                "Hmm, I think there's a mistake. We only had two drinks.",
                "Hmm, tôi nghĩ có nhầm lẫn. Chúng tôi chỉ gọi hai đồ uống.",
              ],
              [
                "B",
                "I'm so sorry. Let me fix that for you.",
                "Thành thật xin lỗi. Để tôi sửa lại cho quý khách.",
              ],
              ["A", "Thanks. Can I pay by card?", "Cảm ơn. Tôi trả bằng thẻ được không?"],
              ["B", "Yes, of course.", "Vâng, tất nhiên ạ."],
            ],
            contextualReplies: [
              {
                lineIndex: 2,
                distractors: [
                  {
                    text: "The food were delicious.",
                    whyWrong: "'food' không đếm được nên chia số ít: 'The food was delicious'.",
                  },
                  {
                    text: "Let's split the bill.",
                    whyWrong: "Phục vụ đang hỏi bạn thấy bữa ăn thế nào ('How was everything?').",
                  },
                ],
              },
              {
                lineIndex: 6,
                distractors: [
                  {
                    text: "Thanks. Can I pay in card?",
                    whyWrong: "Cụm chuẩn là 'pay by card' (hoặc 'pay in cash').",
                  },
                  {
                    text: "Keep the change.",
                    whyWrong: "Bạn chưa trả tiền mặt mà muốn hỏi xem có quẹt thẻ được không.",
                  },
                ],
              },
            ],
          },
          tip: "Ở Mỹ thường để lại tiền tip 15–20%. Ở Anh và châu Âu, tip nhỏ hoặc phí dịch vụ đã có sẵn trong hóa đơn.",
        },
      ],
    },
    {
      id: "core-u5",
      title: "Mua sắm",
      desc: "Hỏi giá, thử đồ, đổi trả và mặc cả.",
      lessons: [
        {
          id: "core-u5-l1",
          kind: "standard",
          title: "Asking for prices",
          titleVi: "Hỏi giá & mặc cả",
          goal: "Hỏi giá, so sánh và đề nghị giảm giá lịch sự.",
          level: "A1",
          minutes: 8,
          grammarId: "comparison",
          microGrammar: {
            title: "So sánh mềm với “a bit” & “a cheaper one”",
            rule: "Khi chê đắt ở chợ, nói 'It's too expensive' nghe hơi gắt; thêm 'a bit' ('It's a bit expensive') sẽ khéo léo và dễ được giảm giá hơn. Dùng 'one' thay thế danh từ đã nhắc để khỏi lặp từ.",
            example: "This bag is a bit expensive. Do you have a cheaper one?",
          },
          phrases: [
            {
              en: "How much is this bag?",
              vi: "Cái túi này bao nhiêu tiền?",
              ipa: "/haʊ mʌtʃ ɪz ðɪs bæɡ/",
              pronunciationTip: "Hỏi 1 món dùng 'is this…', nhiều món dùng 'are these…' ('How much are these shoes?').",
              register: "neutral",
              chunks: ["How much", "is", "this bag?"],
              cloze: {
                target: "How much",
                distractors: ["How many", "How price", "What cost"],
                explain: "Hỏi giá tiền luôn bắt đầu bằng 'How much…'.",
              },
            },
            {
              en: "It's a bit expensive.",
              vi: "Hơi đắt một chút.",
              ipa: "/ɪts ə bɪt ɪkˈspensɪv/",
              pronunciationTip: "Nhấn âm 2 ở 'ex-PEN-sive' (/ɪkˈspensɪv/); nối 'bit‿expensive'.",
              register: "polite",
              chunks: ["It's", "a bit", "expensive."],
              cloze: {
                target: "a bit",
                distractors: ["little bit of", "a few", "small"],
                explain: "'a bit + tính từ' (= hơi… một chút) giúp câu chê nhẹ nhàng, lịch sự hơn.",
              },
            },
            {
              en: "Do you have a cheaper one?",
              vi: "Bạn có cái nào rẻ hơn không?",
              ipa: "/də jə hæv ə ˈtʃiːpər wʌn/",
              pronunciationTip: "'cheaper' kéo dài âm /iː/ (/ˈtʃiːpər/); dùng 'one' thay cho 'bag'.",
              register: "neutral",
              chunks: ["Do you have", "a cheaper", "one?"],
              cloze: {
                target: "cheaper",
                distractors: ["more cheap", "cheapest", "cheaply"],
                explain: "'cheap' là tính từ ngắn (1 âm tiết) nên so sánh hơn là 'cheaper', không nói 'more cheap'.",
              },
              vietlish: {
                wrong: "Do you have a more cheap one?",
                why: "Tính từ 1 âm tiết thêm '-er' ('cheaper'), không dùng 'more cheap'.",
              },
            },
            {
              en: "Can you give me a discount?",
              vi: "Bạn có thể giảm giá cho tôi không?",
              ipa: "/kæn jə ɡɪv miː ə ˈdɪskaʊnt/",
              pronunciationTip: "Danh từ 'discount' nhấn âm 1: DIS-count (/ˈdɪskaʊnt/).",
              register: "polite",
              chunks: ["Can you", "give me", "a discount?"],
              cloze: {
                target: "a discount",
                distractors: ["a sale off", "a down price", "cheaper price"],
                explain: "Collocation chuẩn: 'give someone a discount' (giảm giá cho ai). 'sale off' là cụm Vietlish!",
              },
              vietlish: {
                wrong: "Can you sale off for me?",
                why: "Người bản xứ KHÔNG nói 'sale off'! Hãy dùng 'give me a discount' hoặc 'Is this on sale?'.",
              },
            },
            {
              en: "I'll take it.",
              vi: "Tôi lấy cái này.",
              ipa: "/aɪl teɪk ɪt/",
              pronunciationTip: "Nối 'take‿it' (/teɪkɪt/) — câu chốt mua đồ tự nhiên hơn hẳn 'I will buy it'.",
              register: "neutral",
              chunks: ["I'll", "take", "it."],
              cloze: {
                target: "take it",
                distractors: ["buy this one it", "get bring", "catch it"],
                explain: "Chốt mua món hàng tại cửa hàng dùng 'I'll take it' (số ít) hoặc 'I'll take them' (số nhiều).",
              },
            },
            {
              en: "I'm just looking, thanks.",
              vi: "Tôi chỉ xem thôi, cảm ơn.",
              ipa: "/aɪm dʒʌst ˈlʊkɪŋ θæŋks/",
              pronunciationTip: "Câu 'thần chú' lịch sự khi nhân viên cửa hàng hỏi 'Can I help you?' lúc bạn mới dạo xem.",
              register: "polite",
              note: "Dùng khi nhân viên hỏi “Can I help you?” mà bạn chưa muốn mua.",
              chunks: ["I'm", "just looking,", "thanks."],
              cloze: {
                target: "just looking",
                distractors: ["only seeing", "just watching", "look only"],
                explain: "Cụm cố định khi dạo xem cửa hàng: 'I'm just looking, thanks.' (hoặc 'just browsing').",
              },
            },
          ],
          dialogue: {
            context: "Bạn đi chợ đêm và muốn mua một chiếc túi.",
            speakers: { A: "Bạn", B: "Người bán" },
            you: "A",
            gist: {
              q: "Cuối cùng bạn mua chiếc túi với giá bao nhiêu?",
              options: ["30 đô", "25 đô", "22 đô"],
              answer: 2,
            },
            lines: [
              ["B", "Hello! Can I help you?", "Xin chào! Tôi giúp gì được bạn?"],
              ["A", "Yes. How much is this bag?", "Vâng. Cái túi này bao nhiêu tiền?"],
              ["B", "It's thirty dollars.", "Ba mươi đô."],
              [
                "A",
                "Hmm, it's a bit expensive. Can you give me a discount?",
                "Hmm, hơi đắt. Bạn giảm giá cho tôi được không?",
              ],
              ["B", "OK, twenty-five dollars for you.", "Được, hai lăm đô cho bạn."],
              ["A", "How about twenty?", "Hai mươi thì sao?"],
              ["B", "Twenty-two. That's my best price.", "Hai mươi hai. Đó là giá tốt nhất rồi."],
              ["A", "OK, I'll take it.", "Được, tôi lấy cái này."],
            ],
            contextualReplies: [
              {
                lineIndex: 3,
                distractors: [
                  {
                    text: "Too expensive! Can you sale off?",
                    whyWrong: "Không dùng cụm Vietlish 'sale off' — hãy nói 'It's a bit expensive. Can you give me a discount?'.",
                  },
                  {
                    text: "I'm just looking, thanks.",
                    whyWrong: "Bạn vừa hỏi giá và muốn mặc cả để mua chiếc túi này.",
                  },
                ],
              },
              {
                lineIndex: 7,
                distractors: [
                  {
                    text: "OK, I'll take them.",
                    whyWrong: "Chỉ mua 1 chiếc túi (số ít) nên dùng 'I'll take it', không dùng 'them'.",
                  },
                  {
                    text: "How much is this bag?",
                    whyWrong: "Người bán vừa chốt giá cuối 22 đô.",
                  },
                ],
              },
            ],
          },
          tip: "Mặc cả phổ biến ở chợ và cửa hàng nhỏ, nhưng không dùng ở siêu thị hay trung tâm thương mại. Lưu ý: tiếng Anh KHÔNG có cụm 'sale off' — dùng 'on sale' (đang giảm giá) hoặc 'discount' (giảm giá).",
        },
        {
          id: "core-u5-l2",
          kind: "standard",
          title: "Trying on clothes",
          titleVi: "Thử đồ & chọn size",
          goal: "Hỏi size, màu, xin thử đồ và nhận xét độ vừa vặn.",
          level: "A2",
          minutes: 8,
          grammarId: "prepositions-time-place",
          microGrammar: {
            title: "Phân biệt “fit” (vừa cỡ) vs “suit” (hợp dáng/màu)",
            rule: "'It fits' nghĩa là vừa vặn kích cỡ (không chật/rộng). 'It suits you' nghĩa là hợp màu da, phong cách và làm bạn trông đẹp hơn.",
            example: "The medium shirt fits perfectly, and blue really suits you!",
          },
          phrases: [
            {
              en: "Do you have this in a medium?",
              vi: "Cái này có size M không?",
              ipa: "/də jə hæv ðɪs ɪn ə ˈmiːdiəm/",
              pronunciationTip: "Hỏi kích cỡ hoặc màu sắc luôn dùng giới từ 'in': 'in a medium', 'in blue'.",
              register: "neutral",
              chunks: ["Do you have", "this", "in a medium?"],
              cloze: {
                target: "in a medium",
                distractors: ["with medium", "on medium", "at a middle"],
                explain: "Hỏi size/màu của quần áo luôn đi với giới từ 'in': 'in a medium / in black'.",
              },
            },
            {
              en: "Can I try it on?",
              vi: "Tôi thử được không?",
              ipa: "/kæn aɪ traɪ ɪt ɑːn/",
              pronunciationTip: "Nối liền 'try‿it‿on' (/traɪ-ɪ-tɑːn/); với quần/giày (số nhiều) đổi thành 'try them on'.",
              register: "neutral",
              chunks: ["Can I", "try it", "on?"],
              cloze: {
                target: "try it on",
                distractors: ["try on it", "wear test it", "check it on"],
                explain: "Đại từ 'it' luôn đặt giữa 'try' và 'on': 'try it on' (thử quần áo/giày).",
              },
              vietlish: {
                wrong: "Can I try on it?",
                why: "Với cụm động từ tách được, đại từ 'it / them' PHẢI nằm ở giữa: 'try it on' / 'try them on'.",
              },
            },
            {
              en: "Where is the fitting room?",
              vi: "Phòng thử đồ ở đâu?",
              ipa: "/wer ɪz ðə ˈfɪtɪŋ ruːm/",
              pronunciationTip: "Cũng có thể nói 'changing room' (phổ biến ở Anh).",
              register: "neutral",
              chunks: ["Where is", "the fitting", "room?"],
              cloze: {
                target: "fitting room",
                distractors: ["trying room", "clothes room", "test room"],
                explain: "Phòng thử đồ chuẩn bản xứ là 'fitting room' hoặc 'changing room' (không nói 'trying room').",
              },
            },
            {
              en: "It's too small for me.",
              vi: "Nó quá chật với tôi.",
              ipa: "/ɪts tuː smɔːl fər miː/",
              pronunciationTip: "'too + tính từ' mang nghĩa tiêu cực (quá mức cần thiết): too small, too tight, too loose.",
              register: "neutral",
              chunks: ["It's", "too small", "for me."],
              cloze: {
                target: "too small",
                distractors: ["very small for", "small too", "much small"],
                explain: "Khi kích cỡ không vừa, dùng 'too + tính từ + for me' ('too small for me').",
              },
            },
            {
              en: "Do you have it in another color?",
              vi: "Có màu khác không?",
              ipa: "/də jə hæv ɪt ɪn əˈnʌðər ˈkʌlər/",
              pronunciationTip: "Dùng 'another' + danh từ số ít ('another color'); 'other' + số nhiều ('other colors').",
              register: "neutral",
              chunks: ["Do you have it", "in another", "color?"],
              cloze: {
                target: "another",
                distractors: ["other", "others", "more one"],
                explain: "'another + danh từ đếm được số ít' ('another color', 'another size').",
              },
            },
            {
              en: "It fits perfectly.",
              vi: "Vừa như in.",
              ipa: "/ɪt fɪts ˈpɜːrfɪktli/",
              pronunciationTip: "Bật rõ âm /s/ cuối 'fits' sau chủ ngữ 'It'!",
              register: "neutral",
              chunks: ["It", "fits", "perfectly."],
              cloze: {
                target: "fits",
                distractors: ["fitting", "is fit", "suits size"],
                explain: "'fit' là động từ thường chia ngôi thứ 3 số ít 'fits' — không nói 'It is fit'.",
              },
              vietlish: {
                wrong: "It is fit with me.",
                why: "'fit' là động từ đi thẳng tân ngữ không có 'is' hay 'with': 'It fits me' / 'It fits perfectly'.",
              },
            },
          ],
          dialogue: {
            context: "Bạn đang chọn áo sơ mi trong một cửa hàng quần áo.",
            speakers: { A: "Bạn", B: "Nhân viên" },
            you: "A",
            gist: {
              q: "Cuối cùng bạn chọn chiếc áo sơ mi nào?",
              options: [
                "Size M màu trắng",
                "Size L màu xanh dương",
                "Không mua chiếc nào vì đều quá rộng",
              ],
              answer: 1,
            },
            lines: [
              [
                "A",
                "Excuse me, do you have this shirt in a medium?",
                "Xin lỗi, áo sơ mi này có size M không?",
              ],
              ["B", "Yes, here you are.", "Có, của bạn đây."],
              ["A", "Can I try it on?", "Tôi thử được không?"],
              ["B", "Sure. The fitting room is over there.", "Được ạ. Phòng thử đồ ở đằng kia."],
              [
                "A",
                "Hmm, it's too small for me. Do you have a large?",
                "Hmm, chật quá. Có size L không?",
              ],
              ["B", "Yes. We also have it in blue.", "Có ạ. Chúng tôi cũng có màu xanh dương."],
              [
                "A",
                "Great, I'll try the blue one… It fits perfectly!",
                "Tuyệt, tôi sẽ thử cái xanh… Vừa như in!",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 2,
                distractors: [
                  {
                    text: "Can I try on it?",
                    whyWrong: "Đại từ 'it' phải đặt ở giữa 'try' và 'on': 'Can I try it on?'.",
                  },
                  {
                    text: "It fits perfectly!",
                    whyWrong: "Bạn mới cầm áo trên tay, chưa mặc thử nên cần xin thử đồ trước.",
                  },
                ],
              },
              {
                lineIndex: 6,
                distractors: [
                  {
                    text: "Great, it is fit with me!",
                    whyWrong: "Không dùng 'is fit with me' — phải nói 'It fits me' hoặc 'It fits perfectly!'.",
                  },
                  {
                    text: "Where is the trying room?",
                    whyWrong: "Phòng thử đồ là 'fitting room' và bạn đã biết chỗ rồi.",
                  },
                ],
              },
            ],
          },
          tip: "too + tính từ = quá (mang nghĩa không tốt): too big, too tight. Muốn khen thì dùng “It fits well / It suits you”.",
        },
        {
          id: "core-u5-l3",
          kind: "standard",
          title: "Returns & complaints",
          titleVi: "Đổi trả hàng",
          goal: "Trình bày vấn đề với sản phẩm và yêu cầu đổi hoặc hoàn tiền.",
          level: "A2",
          minutes: 10,
          grammarId: "past-simple",
          microGrammar: {
            title: "Trình bày sự cố bằng Quá khứ đơn + Hiện tại đơn",
            rule: "Khi đi đổi trả hàng, dùng Quá khứ đơn kể lúc mua ('I bought this yesterday') và Hiện tại đơn mô tả lỗi hiện tại ('It doesn't work').",
            example: "I bought these headphones yesterday, but they don't work.",
          },
          phrases: [
            {
              en: "I bought this yesterday.",
              vi: "Tôi mua cái này hôm qua.",
              ipa: "/aɪ bɔːt ðɪs ˈjestərdeɪ/",
              pronunciationTip: "'bought' đọc là /bɔːt/ (âm 'gh' câm hoàn toàn, bật nhẹ /t/ ở cuối).",
              register: "neutral",
              chunks: ["I bought", "this", "yesterday."],
              cloze: {
                target: "bought",
                distractors: ["buyed", "buy", "have bought"],
                explain: "'yesterday' dùng quá khứ đơn; quá khứ bất quy tắc của 'buy' là 'bought' (không dùng 'have bought' với yesterday!).",
              },
              vietlish: {
                wrong: "I have bought this yesterday.",
                why: "Khi có mốc thời gian cụ thể trong quá khứ ('yesterday', 'last week'), BẮT BUỘC dùng quá khứ đơn ('I bought'), không dùng hiện tại hoàn thành.",
              },
            },
            {
              en: "It doesn't work.",
              vi: "Nó không hoạt động.",
              ipa: "/ɪt ˈdʌznt wɜːrk/",
              pronunciationTip: "Với vật đi theo cặp (headphones, shoes, glasses), đổi sang số nhiều: 'They don't work'.",
              register: "neutral",
              chunks: ["It", "doesn't", "work."],
              cloze: {
                target: "doesn't work",
                distractors: ["don't work", "isn't work", "not working"],
                explain: "Chủ ngữ số ít 'It' + động từ thường 'work' → phủ định là 'doesn't work'.",
              },
            },
            {
              en: "I'd like to return it.",
              vi: "Tôi muốn trả lại món này.",
              ipa: "/aɪd laɪk tə rɪˈtɜːrn ɪt/",
              pronunciationTip: "Động từ 'return' đã mang nghĩa 'trả lại' nên KHÔNG thêm 'back' ('return it', không nói 'return back').",
              register: "polite",
              chunks: ["I'd like to", "return", "it."],
              cloze: {
                target: "return it",
                distractors: ["return back it", "give back return", "send back to"],
                explain: "'Return' đã có nghĩa trả lại nên thêm 'back' là thừa; chỉ cần 'return it'.",
              },
              vietlish: {
                wrong: "I want to return back this item.",
                why: "Lỗi lặp nghĩa kinh điển: 'return' đã nghĩa là 'trả lại', bỏ chữ 'back' và dùng 'I'd like to return this item'.",
              },
            },
            {
              en: "Can I exchange it for a new one?",
              vi: "Tôi có thể đổi cái mới không?",
              ipa: "/kæn aɪ ɪksˈtʃeɪndʒ ɪt fər ə nuː wʌn/",
              pronunciationTip: "Cấu trúc chuẩn: 'exchange A for B' (đổi A lấy B — dùng giới từ 'for').",
              register: "polite",
              chunks: ["Can I exchange it", "for", "a new one?"],
              cloze: {
                target: "exchange it for",
                distractors: ["exchange it to", "change it with", "switch it into"],
                explain: "Đổi hàng tại cửa hàng: 'exchange [món cũ] for [món mới]'.",
              },
            },
            {
              en: "Do you have the receipt?",
              vi: "Bạn có hóa đơn không?",
              ipa: "/də jə hæv ðə rɪˈsiːt/",
              pronunciationTip: "CHÚ Ý: chữ 'p' trong 'receipt' HOÀN TOÀN CÂM — đọc là /rɪˈsiːt/ ('ri-sít'), đừng đọc là 'ri-síp'!",
              register: "neutral",
              chunks: ["Do you have", "the", "receipt?"],
              cloze: {
                target: "receipt",
                distractors: ["recipe", "receive", "receiving"],
                explain: "'receipt' (/rɪˈsiːt/) = biên lai mua hàng; đừng nhầm với 'recipe' (/ˈresəpi/) = công thức nấu ăn!",
              },
            },
            {
              en: "I'd like a refund, please.",
              vi: "Tôi muốn được hoàn tiền.",
              ipa: "/aɪd laɪk ə ˈriːfʌnd pliːz/",
              pronunciationTip: "Danh từ 'refund' nhấn âm 1: RE-fund (/ˈriːfʌnd/).",
              register: "polite",
              chunks: ["I'd like", "a refund,", "please."],
              cloze: {
                target: "a refund",
                distractors: ["a return money", "back money", "a repay"],
                explain: "Yêu cầu hoàn tiền dùng danh từ 'a refund' ('I'd like a refund / get a refund').",
              },
            },
          ],
          dialogue: {
            context: "Chiếc tai nghe bạn mua hôm qua bị hỏng, bạn quay lại cửa hàng.",
            speakers: { A: "Bạn", B: "Nhân viên" },
            you: "A",
            gist: {
              q: "Bạn chọn giải pháp nào cho chiếc tai nghe bị hỏng?",
              options: [
                "Yêu cầu hoàn lại tiền mặt",
                "Đổi lấy một đôi tai nghe mới",
                "Nhờ cửa hàng gửi đi bảo hành 1 tháng",
              ],
              answer: 1,
            },
            lines: [
              [
                "A",
                "Hi. I bought these headphones yesterday, but they don't work.",
                "Chào bạn. Tôi mua tai nghe này hôm qua nhưng nó không hoạt động.",
              ],
              [
                "B",
                "I'm sorry to hear that. Do you have the receipt?",
                "Rất tiếc về điều đó. Bạn có hóa đơn không?",
              ],
              ["A", "Yes, here it is.", "Có, đây ạ."],
              [
                "B",
                "Would you like to exchange them or get a refund?",
                "Bạn muốn đổi cái khác hay được hoàn tiền?",
              ],
              ["A", "Can I exchange them for a new pair?", "Tôi đổi một đôi mới được không?"],
              [
                "B",
                "Of course. Let me get a new pair for you.",
                "Tất nhiên. Để tôi lấy đôi mới cho bạn.",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 4,
                distractors: [
                  {
                    text: "Can I exchange them to a new one?",
                    whyWrong: "Đi với giới từ 'for' ('exchange them for…') và tai nghe dùng 'a new pair'.",
                  },
                  {
                    text: "Do you have the receipt?",
                    whyWrong: "Nhân viên vừa hỏi bạn muốn đổi mới hay hoàn tiền.",
                  },
                ],
              },
              {
                lineIndex: 2,
                distractors: [
                  {
                    text: "Yes, here is my recipe.",
                    whyWrong: "'recipe' là công thức nấu ăn! Biên lai là 'receipt' (/rɪˈsiːt/).",
                  },
                  {
                    text: "I bought this yesterday.",
                    whyWrong: "Nhân viên đang hỏi xem bạn có giữ biên lai mua hàng không.",
                  },
                ],
              },
            ],
          },
          tip: "Bình tĩnh và lịch sự giúp bạn được hỗ trợ nhanh hơn. Lưu ý phát âm từ hay đọc sai nhất: 'receipt' (/rɪˈsiːt/, âm p câm).",
        },
      ],
    },
    {
      id: "core-u6",
      title: "Đi lại & xử lý tình huống",
      desc: "Hỏi đường, đi taxi, phương tiện công cộng và nhờ giúp đỡ.",
      lessons: [
        {
          id: "core-u6-l1",
          kind: "standard",
          title: "Asking for directions",
          titleVi: "Hỏi đường",
          goal: "Hỏi đường, hiểu chỉ dẫn cơ bản và cảm ơn.",
          level: "A1",
          minutes: 10,
          grammarId: "prepositions-time-place",
          microGrammar: {
            title: "Cụm tính từ ghép chỉ thời gian đi bộ: “a five-minute walk”",
            rule: "Khi ghép số + danh từ làm tính từ đứng trước 'walk' hoặc 'drive', danh từ ở giữa KHÔNG thêm -s: 'a five-minute walk' (không nói 'a five-minutes walk').",
            example: "It's about a five-minute walk. · It's a ten-minute drive.",
          },
          phrases: [
            {
              en: "Excuse me, where is the nearest bank?",
              vi: "Xin lỗi, ngân hàng gần nhất ở đâu?",
              ipa: "/ɪkˈskjuːz miː wer ɪz ðə ˈnɪrɪst bæŋk/",
              pronunciationTip: "Mở đầu bằng 'Excuse me' khi bắt chuyện người lạ ('Sorry' cũng có người dùng, nhưng 'Excuse me' rõ ý hơn).",
              register: "polite",
              chunks: ["Excuse me,", "where is", "the nearest bank?"],
              cloze: {
                target: "nearest",
                distractors: ["most near", "nearly", "closely"],
                explain: "So sánh nhất của tính từ ngắn 'near' là 'the nearest' (gần nhất).",
              },
            },
            {
              en: "Go straight ahead.",
              vi: "Đi thẳng về phía trước.",
              ipa: "/ɡoʊ streɪt əˈhed/",
              pronunciationTip: "'straight' đọc là /streɪt/ (âm 'gh' câm, bật /t/ cuối).",
              register: "neutral",
              chunks: ["Go", "straight", "ahead."],
              cloze: {
                target: "straight",
                distractors: ["direct", "forwardly", "line"],
                explain: "Cụm chỉ đường cố định: 'Go straight ahead' (đi thẳng về phía trước).",
              },
            },
            {
              en: "Turn left at the traffic lights.",
              vi: "Rẽ trái ở chỗ đèn giao thông.",
              ipa: "/tɜːrn left æt ðə ˈtræfɪk laɪts/",
              pronunciationTip: "Không dùng 'to' sau 'turn': nói 'turn left / turn right', tuyệt đối không nói 'turn to left'!",
              register: "neutral",
              chunks: ["Turn left", "at", "the traffic lights."],
              cloze: {
                target: "Turn left",
                distractors: ["Turn to left", "Go to left", "Move lefting"],
                explain: "'turn left / turn right' đi thẳng hướng rẽ không cần 'to'.",
              },
              vietlish: {
                wrong: "Turn to left at the traffic lights.",
                why: "Không đặt 'to' ngay trước 'left': nói 'Turn left'. ('Turn to the left' vẫn đúng, chỉ dài hơn.)",
              },
            },
            {
              en: "It's next to the supermarket.",
              vi: "Nó ở bên cạnh siêu thị.",
              ipa: "/ɪts nekst tə ðə ˈsuːpərmɑːrkɪt/",
              pronunciationTip: "'next to' luôn có 'to' (cạnh bên). 'near' thường dùng thẳng: 'near the bank' ('near to' cũng đúng, hay gặp ở Anh).",
              register: "neutral",
              chunks: ["It's", "next to", "the supermarket."],
              cloze: {
                target: "next to",
                distractors: ["next", "near from", "beside to"],
                explain: "'next to' phải có 'to'; 'beside' thì không có 'to'; 'near' thường dùng không có 'to'.",
              },
            },
            {
              en: "Is it far from here?",
              vi: "Có xa đây không?",
              ipa: "/ɪz ɪt fɑːr frəm hɪr/",
              pronunciationTip: "Nối 'Is‿it' (/ɪzɪt/) và lên giọng cuối câu 'here? ↗'.",
              register: "neutral",
              chunks: ["Is it", "far", "from here?"],
              cloze: {
                target: "far from",
                distractors: ["far to", "far of", "far at"],
                explain: "'far' luôn đi với giới từ 'from': 'far from here'.",
              },
            },
            {
              en: "It's about a five-minute walk.",
              vi: "Đi bộ khoảng năm phút.",
              ipa: "/ɪts əˈbaʊt ə faɪv ˈmɪnɪt wɔːk/",
              pronunciationTip: "'minute' không thêm 's' trong cụm 'a five-minute walk'!",
              register: "neutral",
              chunks: ["It's about", "a five-minute", "walk."],
              cloze: {
                target: "five-minute",
                distractors: ["five-minutes", "five minutes of", "five minute's"],
                explain: "Tính từ ghép đứng trước danh từ ('walk') giữ dạng số ít: 'a five-minute walk'.",
              },
              vietlish: {
                wrong: "It's about a five-minutes walk.",
                why: "Trong cụm 'a five-minute walk', 'minute' không thêm -s. Cách khác cũng đúng: 'It takes about five minutes on foot'.",
              },
            },
          ],
          dialogue: {
            context: "Bạn đang du lịch và cần tìm ngân hàng để rút tiền.",
            speakers: { A: "Bạn", B: "Người qua đường" },
            you: "A",
            gist: {
              q: "Ngân hàng gần nhất nằm ở đâu và đi bộ mất bao lâu?",
              options: [
                "Rẽ phải, đi bộ 15 phút, đối diện công viên",
                "Rẽ trái ở đèn giao thông, cạnh siêu thị, đi bộ 5 phút",
                "Nằm ngay trên đường đối diện, mất 1 phút",
              ],
              answer: 1,
            },
            lines: [
              [
                "A",
                "Excuse me, where is the nearest bank?",
                "Xin lỗi, ngân hàng gần nhất ở đâu ạ?",
              ],
              [
                "B",
                "Go straight ahead and turn left at the traffic lights.",
                "Đi thẳng rồi rẽ trái ở đèn giao thông.",
              ],
              [
                "A",
                "Turn left at the traffic lights. Is it far from here?",
                "Rẽ trái ở đèn giao thông. Có xa đây không ạ?",
              ],
              [
                "B",
                "No, it's about a five-minute walk. It's next to the supermarket.",
                "Không, đi bộ khoảng năm phút. Nó ở cạnh siêu thị.",
              ],
              ["A", "Thank you so much!", "Cảm ơn bạn nhiều!"],
              ["B", "You're welcome.", "Không có gì."],
            ],
            contextualReplies: [
              {
                lineIndex: 2,
                distractors: [
                  {
                    text: "Turn to left. Is it far to here?",
                    whyWrong: "Cụm đúng là 'Turn left' (không 'to') và 'far from here' (không 'far to').",
                  },
                  {
                    text: "It's next to the supermarket.",
                    whyWrong: "Bạn đang là người hỏi đường, chưa biết ngân hàng cạnh chỗ nào.",
                  },
                ],
              },
              {
                lineIndex: 4,
                distractors: [
                  {
                    text: "Thank you! You're welcome.",
                    whyWrong: "'You're welcome' là câu người ĐƯỢC cảm ơn đáp lại, không tự nói sau 'Thank you'.",
                  },
                  {
                    text: "Go straight ahead.",
                    whyWrong: "Người qua đường đã chỉ xong đường, bạn nên cảm ơn.",
                  },
                ],
              },
            ],
          },
          tip: "Lặp lại chỉ dẫn của người khác (như trong hội thoại trên) là mẹo giúp bạn nhớ và xác nhận mình nghe đúng.",
        },
        {
          id: "core-u6-l2",
          kind: "standard",
          title: "Taxis & public transport",
          titleVi: "Taxi & phương tiện công cộng",
          goal: "Nói điểm đến, hỏi giá vé, giờ chạy và nơi xuống xe.",
          level: "A2",
          minutes: 10,
          grammarId: "modal-verbs",
          microGrammar: {
            title: "Phân biệt “get on / get off” (xe buýt, tàu) vs “get in / get out of” (taxi, ô tô)",
            rule: "Phương tiện có thể đứng/đi lại bên trong (bus, train, plane) dùng 'get on / get off'. Xe nhỏ phải cúi người chui vào (taxi, car) dùng 'get in / get out of'.",
            example: "Which stop should I get off at? · Let's get in the taxi.",
          },
          phrases: [
            {
              en: "Could you take me to the airport, please?",
              vi: "Làm ơn chở tôi ra sân bay.",
              ipa: "/kʊd jə teɪk miː tə ði ˈerpɔːrt pliːz/",
              pronunciationTip: "'the' trước nguyên âm 'airport' đọc là /ðiː/ ('đi e-pót').",
              register: "polite",
              chunks: ["Could you", "take me to", "the airport, please?"],
              cloze: {
                target: "take me to",
                distractors: ["carry me to", "bring me at", "drive me on"],
                explain: "Nhờ tài xế chở đến đâu dùng 'take me to + địa điểm'.",
              },
            },
            {
              en: "How long does it take?",
              vi: "Mất bao lâu?",
              ipa: "/haʊ lɔːŋ dʌz ɪt teɪk/",
              pronunciationTip: "Hỏi thời gian di chuyển cố định dùng 'How long does it take?' (nhớ trợ động từ 'does').",
              register: "neutral",
              chunks: ["How long", "does it", "take?"],
              cloze: {
                target: "does it take",
                distractors: ["it takes", "is it take", "does it spend"],
                explain: "Chủ ngữ giả 'It' đi với động từ 'take' khi hỏi thời lượng: 'How long does it take?'.",
              },
              vietlish: {
                wrong: "How long it takes?",
                why: "Quên đảo trợ động từ 'does' trong câu hỏi — phải là 'How long does it take?'.",
              },
            },
            {
              en: "Does this bus go to the city center?",
              vi: "Xe buýt này có đi vào trung tâm thành phố không?",
              ipa: "/dʌz ðɪs bʌs ɡoʊ tə ðə ˈsɪti ˈsentər/",
              pronunciationTip: "Chủ ngữ 'this bus' số ít nên mở đầu câu hỏi bằng 'Does'.",
              register: "neutral",
              chunks: ["Does this bus", "go to", "the city center?"],
              cloze: {
                target: "Does",
                distractors: ["Is", "Do", "Are"],
                explain: "Động từ thường 'go' với chủ ngữ số ít 'this bus' dùng trợ động từ 'Does'.",
              },
            },
            {
              en: "A one-way ticket, please.",
              vi: "Cho tôi một vé một chiều.",
              ipa: "/ə ˈwʌn weɪ ˈtɪkɪt pliːz/",
              pronunciationTip: "Vé khứ hồi là 'a round-trip ticket' (Mỹ) hoặc 'a return ticket' (Anh).",
              register: "polite",
              chunks: ["A one-way", "ticket,", "please."],
              cloze: {
                target: "one-way",
                distractors: ["one-road", "single go", "only-way"],
                explain: "Vé một chiều = 'a one-way ticket' (hoặc 'a single ticket' ở Anh).",
              },
            },
            {
              en: "Which stop should I get off at?",
              vi: "Tôi nên xuống ở trạm nào?",
              ipa: "/wɪtʃ stɑːp ʃʊd aɪ ɡet ɔːf æt/",
              pronunciationTip: "Âm 'l' trong 'should' câm (/ʃʊd/); nối 'get‿off' (/ɡetɔːf/).",
              register: "neutral",
              chunks: ["Which stop", "should I", "get off at?"],
              cloze: {
                target: "get off",
                distractors: ["get down", "go down", "step out of"],
                explain: "Xuống xe buýt/tàu điện chuẩn bản xứ là 'get off' — người Việt rất hay dịch nhầm thành 'get down'!",
              },
              vietlish: {
                wrong: "Which stop should I get down?",
                why: "Không dịch 'xuống xe' thành 'get down'! Xuống xe buýt/tàu luôn là 'get off'.",
              },
            },
            {
              en: "Could you stop here, please?",
              vi: "Làm ơn dừng ở đây.",
              ipa: "/kʊd jə stɑːp hɪr pliːz/",
              pronunciationTip: "Nói gọn hơn khi ngồi taxi: 'Right here is fine, thanks!'",
              register: "polite",
              chunks: ["Could you", "stop here,", "please?"],
              cloze: {
                target: "stop here",
                distractors: ["stop at here", "stopping here", "park in here"],
                explain: "'here / there' là trạng từ nên KHÔNG dùng giới từ 'at/in' phía trước ('stop here').",
              },
            },
          ],
          dialogue: {
            context: "Bạn lên taxi để đi từ khách sạn ra sân bay.",
            speakers: { A: "Bạn", B: "Tài xế" },
            you: "A",
            gist: {
              q: "Chuyến taxi ra nhà ga số 2 dự kiến mất bao lâu và bao nhiêu tiền?",
              options: [
                "Khoảng 15 phút và 10 đô",
                "Khoảng 30 phút (nếu không kẹt xe) và 20 đô",
                "Khoảng 1 tiếng và 50 đô",
              ],
              answer: 1,
            },
            lines: [
              ["B", "Hello. Where to?", "Xin chào. Đi đâu ạ?"],
              ["A", "Could you take me to the airport, please?", "Làm ơn chở tôi ra sân bay."],
              ["B", "Sure. Which terminal?", "Vâng. Nhà ga nào ạ?"],
              [
                "A",
                "Terminal two, please. How long does it take?",
                "Nhà ga số hai. Mất bao lâu vậy?",
              ],
              [
                "B",
                "About thirty minutes, if there's no traffic.",
                "Khoảng ba mươi phút nếu không kẹt xe.",
              ],
              ["A", "OK. How much will it cost?", "Được. Hết bao nhiêu tiền?"],
              ["B", "Around twenty dollars.", "Khoảng hai mươi đô."],
            ],
            contextualReplies: [
              {
                lineIndex: 1,
                distractors: [
                  {
                    text: "Carry me to the airport.",
                    whyWrong: "'carry' là vác/bế trên tay! Nhờ chở đi bằng xe dùng 'Could you take me to…?'.",
                  },
                  {
                    text: "A one-way ticket, please.",
                    whyWrong: "Bạn đang ngồi trên taxi, không phải quầy bán vé tàu/xe buýt.",
                  },
                ],
              },
              {
                lineIndex: 3,
                distractors: [
                  {
                    text: "Terminal two. How long it takes?",
                    whyWrong: "Thiếu trợ động từ 'does' trong câu hỏi: 'How long does it take?'.",
                  },
                  {
                    text: "Which stop should I get down?",
                    whyWrong: "Tài xế hỏi nhà ga nào ('Which terminal?') và xuống xe không dùng 'get down'.",
                  },
                ],
              },
            ],
          },
          tip: "“How long does it take?” hỏi về thời gian; “How far is it?” hỏi về khoảng cách. Đừng nhầm hai câu này, và nhớ xuống xe buýt là “get off” (không phải “get down”).",
        },
        {
          id: "core-u6-l3",
          kind: "standard",
          title: "Asking for help",
          titleVi: "Khi gặp sự cố",
          goal: "Nhờ giúp đỡ khi bị lạc, mất đồ hoặc không khỏe.",
          level: "A2",
          minutes: 10,
          grammarId: "past-simple",
          microGrammar: {
            title: "Phân biệt “I'm lost” (bị lạc) vs “I lost…” (làm mất đồ)",
            rule: "'I'm lost' dùng tính từ 'lost' (= Tôi bị lạc đường). 'I lost my wallet' dùng động từ quá khứ của 'lose' (= Tôi làm rơi/mất ví).",
            example: "Excuse me, I'm lost. · Oh no, I lost my wallet on the bus!",
          },
          phrases: [
            {
              en: "Could you help me, please?",
              vi: "Bạn có thể giúp tôi được không?",
              ipa: "/kʊd jə help miː pliːz/",
              pronunciationTip: "Nối 'Could‿you' (/kʊdʒə/); nói rõ ràng, bình tĩnh khi cần hỗ trợ.",
              register: "polite",
              chunks: ["Could you", "help me,", "please?"],
              cloze: {
                target: "help me",
                distractors: ["helping me", "help to me", "helped me"],
                explain: "'Could you + V nguyên mẫu + O': 'help me' (không thêm 'to' trước 'me').",
              },
            },
            {
              en: "I'm lost.",
              vi: "Tôi bị lạc.",
              ipa: "/aɪm lɔːst/",
              pronunciationTip: "Bật rõ cụm âm cuối /st/ trong 'lost' (/lɔːst/).",
              register: "neutral",
              cloze: {
                target: "lost",
                distractors: ["lose", "losing", "missed"],
                explain: "Bị lạc đường dùng cấu trúc 'be + lost': 'I'm lost / We're lost'.",
              },
            },
            {
              en: "I lost my wallet.",
              vi: "Tôi bị mất ví.",
              ipa: "/aɪ lɔːst maɪ ˈwɑːlɪt/",
              pronunciationTip: "'wallet' nhấn âm 1 (/ˈwɑːlɪt/), không thêm 'am' trước 'lost' khi nói làm mất đồ!",
              register: "neutral",
              chunks: ["I lost", "my", "wallet."],
              cloze: {
                target: "I lost",
                distractors: ["I am lost", "I lose", "I was lose"],
                explain: "Làm mất đồ vật dùng động từ quá khứ 'I lost + đồ vật' (không dùng 'I am lost my wallet').",
              },
              vietlish: {
                wrong: "I am lost my wallet.",
                why: "'I'm lost' = tôi bị lạc; còn làm mất ví phải bỏ 'am': 'I lost my wallet'.",
              },
            },
            {
              en: "I don't feel well.",
              vi: "Tôi thấy không khỏe.",
              ipa: "/aɪ doʊnt fiːl wel/",
              pronunciationTip: "Ở đây 'well' là tính từ, nghĩa là 'khỏe'. Đừng nói 'I feel not good'.",
              register: "neutral",
              chunks: ["I don't", "feel", "well."],
              cloze: {
                target: "feel well",
                distractors: ["feeling good", "feel health", "am well"],
                explain: "Sau 'don't' là động từ nguyên mẫu 'feel', đi với 'well' để chỉ trạng thái sức khỏe.",
              },
            },
            {
              en: "Where is the nearest hospital?",
              vi: "Bệnh viện gần nhất ở đâu?",
              ipa: "/wer ɪz ðə ˈnɪrɪst ˈhɑːspɪtl/",
              pronunciationTip: "'hospital' nhấn âm 1: HOS-pi-tl (/ˈhɑːspɪtl/).",
              register: "neutral",
              chunks: ["Where is", "the nearest", "hospital?"],
              cloze: {
                target: "the nearest",
                distractors: ["a near", "most near", "nearly"],
                explain: "So sánh nhất luôn có 'the' trước 'nearest'.",
              },
            },
            {
              en: "Please call the police.",
              vi: "Làm ơn gọi cảnh sát.",
              ipa: "/pliːz kɔːl ðə pəˈliːs/",
              pronunciationTip: "'police' nhấn âm 2: pə-LEECE (/pəˈliːs/), KHÔNG nhấn âm 1 như 'pô-lít'!",
              register: "neutral",
              chunks: ["Please", "call", "the police."],
              cloze: {
                target: "the police",
                distractors: ["a police", "polices", "for police"],
                explain: "Luôn nói 'call the police' (có 'the', không thêm 's' vào 'police').",
              },
            },
          ],
          dialogue: {
            context: "Bạn bị mất ví khi đang đi dạo và nhờ một nhân viên cửa hàng giúp đỡ.",
            speakers: { A: "Bạn", B: "Nhân viên" },
            you: "A",
            gist: {
              q: "Bạn nhờ nhân viên cửa hàng làm giúp việc gì?",
              options: [
                "Chở bạn ra đồn cảnh sát",
                "Gọi điện giúp cho hãng xe buýt vì bạn nghi làm rơi ví trên xe",
                "Cho bạn mượn tiền mua vé về khách sạn",
              ],
              answer: 1,
            },
            lines: [
              ["A", "Excuse me, could you help me, please?", "Xin lỗi, bạn giúp tôi được không?"],
              ["B", "Of course. What's wrong?", "Tất nhiên. Có chuyện gì vậy?"],
              [
                "A",
                "I lost my wallet. I think it was on the bus.",
                "Tôi bị mất ví. Tôi nghĩ nó rơi trên xe buýt.",
              ],
              [
                "B",
                "Oh no. You should call the bus company.",
                "Ôi không. Bạn nên gọi cho công ty xe buýt.",
              ],
              [
                "A",
                "I don't have their number. Could you call them for me?",
                "Tôi không có số của họ. Bạn gọi giúp tôi được không?",
              ],
              [
                "B",
                "Sure, no problem. Please wait a moment.",
                "Được, không vấn đề gì. Bạn đợi một chút nhé.",
              ],
              ["A", "Thank you. You're very kind.", "Cảm ơn bạn. Bạn thật tốt bụng."],
            ],
            contextualReplies: [
              {
                lineIndex: 2,
                distractors: [
                  {
                    text: "I am lost my wallet.",
                    whyWrong: "Bỏ 'am' khi có đồ vật phía sau — phải nói 'I lost my wallet'.",
                  },
                  {
                    text: "I'm fine, thanks. And you?",
                    whyWrong: "Nhân viên đang hỏi xem bạn gặp sự cố gì ('What's wrong?').",
                  },
                ],
              },
              {
                lineIndex: 4,
                distractors: [
                  {
                    text: "Call them for me right now!",
                    whyWrong: "Thiếu lịch sự khi đang nhờ người lạ giúp đỡ; hãy dùng 'Could you call them for me?'.",
                  },
                  {
                    text: "Where is the nearest hospital?",
                    whyWrong: "Bạn bị mất ví chứ không bị thương hay ốm.",
                  },
                ],
              },
            ],
          },
          tip: "Số khẩn cấp: Mỹ 911, Anh 999, châu Âu 112. Hãy lưu sẵn trước khi đi du lịch.",
          aiMission: {
            scenario: "Sona là nhân viên lễ tân khách sạn/cửa hàng. Bạn vừa gặp sự cố (mất đồ hoặc lạc đường) và cần nhờ Sona hỗ trợ.",
            checklist: [
              "Mở lời lịch sự bằng 'Excuse me, could you help me, please?'",
              "Mô tả đúng sự cố ('I lost my…' hoặc 'I'm lost')",
              "Nhờ Sona hỗ trợ một hành động cụ thể và cảm ơn",
            ],
            openingEn: "Hi there, you look a bit worried. Is everything okay? How can I help?",
            openingVi: "Chào bạn, trông bạn có vẻ hơi lo lắng. Mọi chuyện ổn chứ? Mình giúp gì được bạn?",
          },
        },
      ],
    },
    ...coreExtraUnits,
  ],
};
