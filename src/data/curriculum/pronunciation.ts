import type { Track } from "./types";

/**
 * Track 0 – Pronunciation & Listening Foundation (A0 → A1) tailored specifically for
 * Vietnamese learners: ending sounds, minimal pairs, word stress/schwa, connected speech,
 * polite intonation, and chunking.
 */
export const pronunciationTrack: Track = {
  id: "pronunciation",
  kind: "foundation",
  title: "Gỡ gốc Phát âm & Phản xạ Tai",
  subtitle: "6 bài nền về âm, trọng âm và ngữ điệu",
  desc: "Tập những điểm dễ khiến người Việt bị nghe nhầm: âm cuối, cặp âm dễ nhầm, trọng âm, nối âm và ngữ điệu lịch sự.",
  icon: "AudioWaveform",
  levels: "A0 → A1",
  audience:
    "Người mới bắt đầu, mất gốc, hoặc đã biết từ vựng nhưng nghe tốc độ thật không kịp và hay bị hỏi lại khi nói.",
  status: "available",
  units: [
    {
      id: "pron-u1",
      title: "Nền âm chuẩn cho người Việt",
      desc: "Chỉnh âm cuối sinh tử, cặp âm khó và trọng âm từ.",
      lessons: [
        {
          id: "pron-u1-l1",
          kind: "pronunciation",
          title: "Ending sounds that change meaning",
          titleVi: "Âm cuối sinh tử (/s/, /t/, /d/, /k/)",
          goal: "Bật rõ âm cuối để phân biệt nghĩa và tránh bị người nước ngoài hiểu nhầm.",
          level: "A0",
          minutes: 8,
          grammarId: "present-simple",
          microGrammar: {
            title: "Âm cuối mang thông tin ngữ pháp",
            rule: "Trong tiếng Anh, rụng âm cuối /s/ hay /t, d/ không chỉ là lỗi phát âm mà còn làm mất số nhiều, thì hiện tại đơn (he works) và thì quá khứ (worked).",
            example: "She works late (có /s/) · I liked it (bật /t/ ở cuối liked).",
          },
          phrases: [
            {
              en: "She likes iced coffee.",
              vi: "Cô ấy thích cà phê đá.",
              ipa: "/ʃiː laɪks aɪst ˈkɔːfi/",
              pronunciationTip:
                "Giữ rõ /s/ ở cuối 'likes' và bật nhẹ /t/ ở cuối 'iced' trước khi sang 'coffee'.",
              register: "neutral",
              chunks: ["She likes", "iced coffee."],
              cloze: {
                target: "likes",
                distractors: ["like", "liking", "is like"],
                explain: "Chủ ngữ 'She' cần động từ thêm -s ('likes'), phát âm âm gió /s/ rõ ở cuối.",
              },
              vietlish: {
                wrong: "She like ice coffee.",
                why: "Rụng âm cuối /s/ ở 'likes' và thiếu -ed (/t/) trong 'iced coffee'.",
              },
              pattern: {
                template: "She likes [iced tea / black coffee / green tea].",
                examples: ["She likes iced tea.", "He likes black coffee."],
              },
            },
            {
              en: "I need a cup of hot tea.",
              vi: "Tôi cần một tách trà nóng.",
              ipa: "/aɪ niːd ə kʌp əv hɑːt tiː/",
              pronunciationTip:
                "Bật âm /d/ ở 'need' và nối sang 'a' (/niːdə/); bật /p/ ở 'cup' để không nghe thành 'cut'.",
              register: "neutral",
              chunks: ["I need", "a cup of", "hot tea."],
              cloze: {
                target: "cup of",
                distractors: ["cup for", "glass on", "mug at"],
                explain: "Cụm định lượng chuẩn dùng 'of': a cup of tea, a glass of water.",
              },
              vietlish: {
                wrong: "I need one cup hot tea.",
                why: "Thiếu giới từ 'of' nối giữa danh từ định lượng và đồ uống ('a cup of hot tea').",
              },
            },
            {
              en: "Please check your seat belt.",
              vi: "Vui lòng kiểm tra dây an toàn của bạn.",
              ipa: "/pliːz tʃek jʊr siːt belt/",
              pronunciationTip:
                "Bật /z/ cuối 'please', /k/ cuối 'check' và /t/ cuối 'seat', 'belt' — đừng nuốt âm cuối.",
              register: "polite",
              chunks: ["Please check", "your seat belt."],
              cloze: {
                target: "check",
                distractors: ["checked", "checking", "checks"],
                explain: "Câu mệnh lệnh lịch sự bắt đầu bằng 'Please + V nguyên mẫu'.",
              },
            },
            {
              en: "He worked late last night.",
              vi: "Anh ấy đã làm việc muộn tối qua.",
              ipa: "/hiː wɜːrkt leɪt læst naɪt/",
              pronunciationTip:
                "Đuôi -ed sau /k/ đọc là /t/ ('work-t'), tuyệt đối không đọc thành 2 âm tiết 'work-kịt'.",
              register: "neutral",
              chunks: ["He worked late", "last night."],
              cloze: {
                target: "worked",
                distractors: ["work", "working", "was work"],
                explain: "'last night' là quá khứ đơn → 'worked' (đuôi -ed đọc là /t/).",
              },
              vietlish: {
                wrong: "He work late yesterday night.",
                why: "Không chia quá khứ 'worked' và người bản xứ nói 'last night', không nói 'yesterday night'.",
              },
            },
            {
              en: "That's a great idea!",
              vi: "Ý tưởng hay quá!",
              ipa: "/ðæts ə ɡreɪt aɪˈdiːə/",
              pronunciationTip: "Đọc rõ âm /s/ trong 'That's' và nối /t/ của 'great' sang 'idea'.",
              register: "casual",
              chunks: ["That's", "a great", "idea!"],
              cloze: {
                target: "That's",
                distractors: ["That", "It", "There"],
                explain: "Câu cần động từ to be rút gọn 'That's' (= That is).",
              },
            },
            {
              en: "Thanks a lot for your help.",
              vi: "Cảm ơn bạn rất nhiều vì đã giúp đỡ.",
              ipa: "/θæŋks ə lɑːt fər jʊr help/",
              pronunciationTip:
                "Đừng quên /s/ ở cuối 'Thanks' (nối thành 'Thank-sə-lot') và /p/ ở cuối 'help'.",
              register: "polite",
              chunks: ["Thanks a lot", "for your help."],
              cloze: {
                target: "Thanks a lot",
                distractors: ["Thank a lot", "Thanks very", "Thank so"],
                explain: "Dùng 'Thanks a lot' (có -s) hoặc 'Thank you very much' — không nói 'Thank a lot'.",
              },
              vietlish: {
                wrong: "Thank you a lot for help me.",
                why: "Sau 'for' dùng danh từ hoặc V-ing ('for your help' / 'for helping me'), và tự nhiên hơn là 'Thanks a lot'.",
              },
            },
          ],
          dialogue: {
            context: "Minh và đồng nghiệp nước ngoài trò chuyện nhanh trước khi vào họp sáng.",
            speakers: { A: "Kate", B: "Minh" },
            you: "B",
            gist: {
              q: "Vì sao Minh hơi mệt vào buổi sáng?",
              options: [
                "Minh bị kẹt xe trên đường đi làm",
                "Minh đã làm việc muộn tối qua",
                "Minh quên mang máy tính",
              ],
              answer: 1,
            },
            lines: [
              ["A", "Morning, Minh! You look tired today.", "Chào buổi sáng Minh! Hôm nay trông bạn hơi mệt."],
              ["B", "Yeah, I worked late last night.", "Ừ, tối qua mình làm việc muộn."],
              ["A", "Oh no! Do you want some coffee?", "Ôi không! Bạn có muốn uống chút cà phê không?"],
              ["B", "Actually, I need a cup of hot tea.", "Thật ra mình cần một tách trà nóng."],
              ["A", "Sure, let's grab one before the meeting.", "Được thôi, đi lấy một ly trước khi họp nhé."],
              ["B", "That's a great idea! Thanks a lot for your help.", "Ý hay quá! Cảm ơn bạn rất nhiều nhé."],
            ],
            contextualReplies: [
              {
                lineIndex: 1,
                distractors: [
                  {
                    text: "Yes, I work late yesterday night.",
                    whyWrong: "Quá khứ đơn phải chia 'worked' và dùng 'last night' thay vì 'yesterday night'.",
                  },
                  {
                    text: "Please check your seat belt.",
                    whyWrong: "Không đúng ngữ cảnh — Kate đang hỏi thăm vì trông bạn hơi mệt.",
                  },
                ],
              },
              {
                lineIndex: 5,
                distractors: [
                  {
                    text: "Thank a lot for help me.",
                    whyWrong: "Cụm đúng là 'Thanks a lot' (có -s) và 'for your help' hoặc 'for helping me'.",
                  },
                  {
                    text: "She likes iced coffee.",
                    whyWrong: "Không khớp với lời rủ đi lấy trà trước cuộc họp của Kate.",
                  },
                ],
              },
            ],
          },
          tip: "Khi luyện câu mới, đọc chậm và đọc đủ âm cuối /s, z, t, d, k, p/, rồi nói lại ở tốc độ thường. Đừng thêm âm 'ơ' phía sau: 'like' chứ không phải 'lai-cơ'.",
          aiMission: {
            scenario: "Sona là đồng nghiệp nước ngoài rủ bạn đi uống trà/cà phê đầu giờ sáng.",
            checklist: [
              "Nói rõ lý do bạn mệt (dùng 'worked late last night' hoặc 1 việc tối qua)",
              "Đề nghị một tách trà hoặc cà phê dùng 'I need a cup of...'",
              "Cảm ơn tự nhiên bằng 'Thanks a lot for...'",
            ],
            openingEn: "Morning! You look a bit tired today. Did you stay up late?",
            openingVi: "Chào buổi sáng! Hôm nay trông bạn hơi mệt. Tối qua bạn thức khuya à?",
          },
        },
        {
          id: "pron-u1-l2",
          kind: "pronunciation",
          title: "Tricky sound pairs for Vietnamese speakers",
          titleVi: "Cặp âm người Việt dễ nhầm (/θ-ð/, /ʃ-s/, /iː-ɪ/)",
          goal: "Phát âm đúng 3 cặp âm dễ nhầm nhất: th (/θ, ð/), s/sh và i dài/i ngắn.",
          level: "A0",
          minutes: 10,
          microGrammar: {
            title: "Khẩu hình miệng quyết định độ rõ của từ",
            rule: "Âm 'th' đặt đầu lưỡi chạm nhẹ giữa hai hàm răng (không đọc thành 'tờ' hay 'đờ'); âm /ʃ/ (sh) chu môi nhẹ như lúc ra hiệu 'suỵt!'.",
            example: "think (/θ/) ≠ sink (/s/) · she (/ʃ/) ≠ see (/s/) · cheap (/iː/) ≠ chip (/ɪ/).",
          },
          phrases: [
            {
              en: "I think this shirt is cheap.",
              vi: "Tôi nghĩ chiếc áo sơ mi này rẻ.",
              ipa: "/aɪ θɪŋk ðɪs ʃɜːrt ɪz tʃiːp/",
              pronunciationTip:
                "Đặt đầu lưỡi ra nhẹ cho 'think' & 'this'; chu môi âm /ʃ/ ở 'shirt'; kéo dài âm /iː/ ở 'cheap' (không đọc thành 'chip').",
              register: "neutral",
              chunks: ["I think", "this shirt", "is cheap."],
              cloze: {
                target: "think",
                distractors: ["thank", "thing", "sink"],
                explain: "'I think' = tôi nghĩ; dễ bị phát âm nhầm thành 'sink' (chìm) nếu không đặt lưỡi ra giữa răng.",
              },
              vietlish: {
                wrong: "I am think this shirt very cheap.",
                why: "Không dùng 'am' trước động từ thường 'think', và phải có 'is' trước tính từ 'cheap'.",
              },
            },
            {
              en: "Thank you for thinking of me.",
              vi: "Cảm ơn bạn đã nghĩ đến tôi.",
              ipa: "/θæŋk juː fər ˈθɪŋkɪŋ əv miː/",
              pronunciationTip: "Cả 'Thank' và 'thinking' đều bắt đầu bằng âm gió /θ/ — thổi hơi nhẹ qua đầu lưỡi.",
              register: "polite",
              chunks: ["Thank you", "for thinking", "of me."],
              cloze: {
                target: "thinking",
                distractors: ["think", "thought", "to think"],
                explain: "Sau giới từ 'for', động từ luôn ở dạng V-ing ('for thinking').",
              },
            },
            {
              en: "She showed me the shoes.",
              vi: "Cô ấy đã chỉ cho tôi xem đôi giày.",
              ipa: "/ʃiː ʃoʊd miː ðə ʃuːz/",
              pronunciationTip: "Chu môi cho cả 3 âm /ʃ/ trong 'She', 'showed', 'shoes'; cuối 'shoes' rung nhẹ âm /z/.",
              register: "neutral",
              chunks: ["She showed me", "the shoes."],
              cloze: {
                target: "showed me",
                distractors: ["showed to me", "saw me", "show me"],
                explain: "Cấu trúc chuẩn: 'show someone something' (không thêm 'to' trước tân ngữ người ngay sau 'show').",
              },
            },
            {
              en: "Please sit in this seat.",
              vi: "Xin mời ngồi ở ghế này.",
              ipa: "/pliːz sɪt ɪn ðɪs siːt/",
              pronunciationTip: "'sit' (/sɪt/) đọc ngắn và dứt khoát; 'seat' (/siːt/) mỉm cười kéo dài âm /iː/.",
              register: "polite",
              chunks: ["Please sit", "in this seat."],
              cloze: {
                target: "seat",
                distractors: ["sit", "sat", "chairing"],
                explain: "'sit' là động từ (ngồi), còn 'seat' là danh từ (chỗ ngồi).",
              },
              vietlish: {
                wrong: "Please sit in this sit.",
                why: "Nhầm giữa động từ 'sit' (/sɪt/) và danh từ 'seat' (/siːt/).",
              },
            },
            {
              en: "I'd like the fish and chips.",
              vi: "Cho tôi món cá và khoai tây chiên.",
              ipa: "/aɪd laɪk ðə fɪʃ ənd tʃɪps/",
              pronunciationTip: "'fish' kết thúc bằng /ʃ/ chu môi; 'chips' bắt đầu bằng /tʃ/ bật mạnh và kết thúc /s/.",
              register: "polite",
              chunks: ["I'd like", "the fish", "and chips."],
              cloze: {
                target: "I'd like",
                distractors: ["I'm like", "I liking", "I would"],
                explain: "'I'd like + món ăn' là cách gọi món tự nhiên và lịch sự.",
              },
            },
            {
              en: "Both of them live near the beach.",
              vi: "Cả hai người họ sống gần bãi biển.",
              ipa: "/boʊθ əv ðəm lɪv nɪr ðə biːtʃ/",
              pronunciationTip: "'live' (/lɪv/) đọc ngắn; 'beach' (/biːtʃ/) kéo dài âm /iː/ để tránh đọc thành từ nhạy cảm!",
              register: "neutral",
              chunks: ["Both of them", "live near", "the beach."],
              cloze: {
                target: "live",
                distractors: ["leave", "living", "lives"],
                explain: "'Both of them' là số nhiều → dùng 'live' (/lɪv/, sống), khác với 'leave' (/liːv/, rời đi).",
              },
              pattern: {
                template: "I live near [the beach / the park / the city center].",
                examples: ["I live near the park.", "My parents live near the beach."],
              },
            },
          ],
          dialogue: {
            context: "Bạn cùng người bạn nước ngoài ghé một cửa hàng nhỏ gần biển rồi vào quán ăn trưa.",
            speakers: { A: "Emma", B: "Bạn" },
            you: "B",
            gist: {
              q: "Hai người đang nhận xét về món đồ và gọi món gì?",
              options: [
                "Áo sơ mi đắt tiền và gọi mì Ý",
                "Áo sơ mi giá rẻ và gọi món cá khoai tây chiên",
                "Đôi giày thể thao và gọi cà phê",
              ],
              answer: 1,
            },
            lines: [
              ["A", "Look at this shop near the beach!", "Nhìn cửa hàng gần bãi biển này xem!"],
              ["B", "I think this shirt is cheap. And she showed me the shoes too.", "Mình nghĩ chiếc áo sơ mi này rẻ. Cô ấy cũng chỉ cho mình đôi giày nữa."],
              ["A", "Nice! Are you hungry now?", "Tuyệt! Giờ bạn đói chưa?"],
              ["B", "Yes! Let's sit at that table.", "Rồi! Ngồi ở bàn kia nhé."],
              ["A", "Please sit in this seat. What will you order?", "Ngồi ghế này đi. Bạn sẽ gọi món gì?"],
              ["B", "I'd like the fish and chips, please.", "Mình sẽ gọi món cá và khoai tây chiên."],
            ],
            contextualReplies: [
              {
                lineIndex: 1,
                distractors: [
                  {
                    text: "I am think this shirt very chip.",
                    whyWrong: "Không dùng 'am think', phải có 'is' và phân biệt 'cheap' (rẻ) với 'chip' (khoai chiên).",
                  },
                  {
                    text: "Thank you for thinking of me.",
                    whyWrong: "Không khớp với câu Emma vừa rủ xem cửa hàng.",
                  },
                ],
              },
              {
                lineIndex: 5,
                distractors: [
                  {
                    text: "Give me fish and chip.",
                    whyWrong: "Dùng 'I'd like...' lịch sự hơn và món chuẩn là 'fish and chips' (có -s).",
                  },
                  {
                    text: "Both of them live near the beach.",
                    whyWrong: "Emma đang hỏi bạn gọi món gì ('What will you order?').",
                  },
                ],
              },
            ],
          },
          tip: "Hãy soi gương khi tập 2 cặp âm này: âm /θ, ð/ phải thấy đầu lưỡi ló nhẹ ra ngoài răng; âm /iː/ (seat, beach, cheap) khóe miệng phải kéo ngang như đang cười.",
          aiMission: {
            scenario: "Sona là người bạn đi dạo gần biển cùng bạn, rủ vào quán ăn trưa.",
            checklist: [
              "Nhận xét 1 món đồ với 'I think this ... is cheap'",
              "Gọi món lịch sự dùng 'I'd like the fish and chips'",
              "Kể nơi bạn sống bằng mẫu 'I live near...'",
            ],
            openingEn: "What a nice little town near the beach! Where do you live back home?",
            openingVi: "Thị trấn nhỏ gần biển này thích quá! Ở nhà bạn sống gần khu nào?",
          },
        },
        {
          id: "pron-u1-l3",
          kind: "pronunciation",
          title: "Word stress & the schwa sound",
          titleVi: "Trọng âm từ & âm lướt Schwa (/ə/)",
          goal: "Nhấn đúng trọng âm và đọc lướt âm không nhấn để nói tự nhiên, hết giọng Việt đều đều.",
          level: "A1",
          minutes: 9,
          microGrammar: {
            title: "Âm Schwa /ə/: âm tiết không nhấn thì đọc nhẹ",
            rule: "Tiếng Việt đọc rõ mọi âm tiết như nhau; tiếng Anh CHỈ đọc to-rõ-dài ở âm tiết có trọng âm, các âm còn lại đọc nhẹ và ngắn, nhiều khi thành /ə/ (như 'ơ' lướt).",
            example: "ba-NA-na (/bəˈnænə/) · to-MOR-row (/təˈmɑːroʊ/) · COM-for-ta-ble (/ˈkʌmftəbl/).",
          },
          phrases: [
            {
              en: "See you tomorrow morning.",
              vi: "Hẹn gặp bạn sáng mai nhé.",
              ipa: "/siː jə təˈmɑːroʊ ˈmɔːrnɪŋ/",
              pronunciationTip: "Nhấn mạnh ở 'MOR' (to-MOR-row) và 'MORN' (MORN-ing); âm đầu 'to-' đọc lướt /tə/.",
              register: "neutral",
              chunks: ["See you", "tomorrow morning."],
              cloze: {
                target: "tomorrow",
                distractors: ["yesterday", "tonight", "next day"],
                explain: "Dùng 'tomorrow morning' (không dùng 'next day morning').",
              },
            },
            {
              en: "This chair is very comfortable.",
              vi: "Chiếc ghế này rất thoải mái.",
              ipa: "/ðɪs tʃer ɪz ˈveri ˈkʌmftəbl/",
              pronunciationTip: "'comfortable' đọc 3 âm tiết /ˈkʌmf-tə-bl/ (nhấn âm 1), KHÔNG đọc 4 âm 'com-for-tây-bồ'!",
              register: "neutral",
              chunks: ["This chair", "is very", "comfortable."],
              cloze: {
                target: "comfortable",
                distractors: ["comfort", "comfortably", "comforting"],
                explain: "Sau 'is very' cần tính từ mô tả cảm giác dễ chịu: 'comfortable'.",
              },
              vietlish: {
                wrong: "This chair very comfortable.",
                why: "Tiếng Việt không có 'to be' trước tính từ, nhưng tiếng Anh bắt buộc có 'is' ('This chair is very comfortable').",
              },
            },
            {
              en: "I'm a photographer.",
              vi: "Tôi là nhiếp ảnh gia.",
              ipa: "/aɪm ə fəˈtɑːɡrəfər/",
              pronunciationTip: "Chú ý dịch trọng âm: PHO-to (âm 1) → pho-TOG-rapher (âm 2)!",
              register: "neutral",
              chunks: ["I'm", "a photographer."],
              cloze: {
                target: "a photographer",
                distractors: ["photographer", "an photographer", "a photography"],
                explain: "Luôn dùng mạo từ 'a/an' trước nghề nghiệp số ít ('a photographer').",
              },
              vietlish: {
                wrong: "I'm photographer.",
                why: "Người Việt rất hay quên mạo từ 'a/an' trước nghề nghiệp.",
              },
              pattern: {
                template: "I'm a/an [teacher / engineer / designer / accountant].",
                examples: ["I'm an engineer.", "I'm a product designer."],
              },
            },
            {
              en: "Let's check the schedule.",
              vi: "Cùng xem lại lịch trình nhé.",
              ipa: "/lets tʃek ðə ˈskedʒuːl/",
              pronunciationTip: "Nhấn âm 1: SKE-jool (/ˈskedʒuːl/ kiểu Mỹ hoặc /ˈʃedjuːl/ kiểu Anh).",
              register: "neutral",
              chunks: ["Let's check", "the schedule."],
              cloze: {
                target: "Let's",
                distractors: ["Let", "We let", "Let's to"],
                explain: "'Let's + V nguyên mẫu' (= Let us), không thêm 'to'.",
              },
            },
            {
              en: "I love fresh vegetables.",
              vi: "Tôi rất thích rau củ tươi.",
              ipa: "/aɪ lʌv freʃ ˈvedʒtəblz/",
              pronunciationTip: "'vegetables' chỉ đọc 3 âm tiết /ˈvedʒ-tə-blz/, KHÔNG đọc 4 âm 've-ge-tây-bồ'!",
              register: "casual",
              chunks: ["I love", "fresh vegetables."],
              cloze: {
                target: "fresh",
                distractors: ["newly", "clean", "young"],
                explain: "Collocation chuẩn cho rau củ/thực phẩm tươi sống là 'fresh vegetables'.",
              },
            },
            {
              en: "We had a great conversation.",
              vi: "Chúng tôi đã có một cuộc trò chuyện rất tuyệt.",
              ipa: "/wiː hæd ə ɡreɪt ˌkɑːnvərˈseɪʃn/",
              pronunciationTip: "Từ kết thúc bằng '-tion' LUÔN nhấn vào âm tiết ngay trước nó: con-ver-SA-tion.",
              register: "neutral",
              chunks: ["We had", "a great", "conversation."],
              cloze: {
                target: "had",
                distractors: ["made", "did", "talked"],
                explain: "Collocation chuẩn: 'have a conversation' (quá khứ: 'had a conversation').",
              },
            },
          ],
          dialogue: {
            context: "Bạn trò chuyện với một đồng nghiệp mới tại khu pantry văn phòng.",
            speakers: { A: "Alex", B: "Bạn" },
            you: "B",
            gist: {
              q: "Công việc của Alex là gì và hai người hẹn gặp lại khi nào?",
              options: [
                "Alex là đầu bếp, hẹn gặp tối nay",
                "Alex là nhiếp ảnh gia, hẹn gặp sáng mai",
                "Alex là tài xế, hẹn gặp cuối tuần",
              ],
              answer: 1,
            },
            lines: [
              ["A", "Hi! Come sit here. This chair is very comfortable.", "Chào! Lại đây ngồi đi. Chiếc ghế này êm lắm."],
              ["B", "Thanks! What do you do here, Alex?", "Cảm ơn! Bạn làm vị trí gì ở đây vậy Alex?"],
              ["A", "I'm a photographer for the marketing team.", "Mình là nhiếp ảnh gia cho nhóm marketing."],
              ["B", "Cool! Let's check the schedule for the shoot.", "Hay quá! Cùng xem lịch buổi chụp nhé."],
              ["A", "Sure. We had a great conversation today!", "Được chứ. Hôm nay nói chuyện với bạn vui thật!"],
              ["B", "Same here. See you tomorrow morning!", "Mình cũng vậy. Hẹn gặp bạn sáng mai nhé!"],
            ],
            contextualReplies: [
              {
                lineIndex: 3,
                distractors: [
                  {
                    text: "Let's to check the schedule.",
                    whyWrong: "Sau 'Let's' dùng động từ nguyên mẫu không 'to' ('Let's check').",
                  },
                  {
                    text: "I love fresh vegetables.",
                    whyWrong: "Lạc đề — Alex vừa giới thiệu anh ấy là nhiếp ảnh gia cho nhóm marketing.",
                  },
                ],
              },
              {
                lineIndex: 5,
                distractors: [
                  {
                    text: "See you next day morning!",
                    whyWrong: "Người bản xứ nói 'See you tomorrow morning', không nói 'next day morning'.",
                  },
                  {
                    text: "I'm photographer.",
                    whyWrong: "Thiếu mạo từ 'a' và sai ngữ cảnh tạm biệt.",
                  },
                ],
              },
            ],
          },
          tip: "Quy tắc dễ nhớ: từ đuôi -tion / -sion (conversation, information, decision) hầu hết nhấn ngay trước đuôi đó. Một từ hay gặp ngoài quy tắc là 'television': nhiều người nhấn âm đầu.",
        },
      ],
    },
    {
      id: "pron-u2",
      title: "Nghe & nói liền mạch, dễ hiểu",
      desc: "Nối âm, giảm âm để nghe tốc độ thật và làm chủ ngữ điệu lịch sự.",
      lessons: [
        {
          id: "pron-u2-l1",
          kind: "pronunciation",
          title: "Connected speech & weak forms",
          titleVi: "Nối âm & Giảm âm khi nghe nhanh",
          goal: "Nghe hiểu được các cụm nối âm/giảm âm cực phổ biến trong giao tiếp tốc độ thật.",
          level: "A1",
          minutes: 10,
          microGrammar: {
            title: "Tại sao đọc chữ thì hiểu mà nghe lại không ra?",
            rule: "Khi nói tốc độ thật, người bản xứ nối phụ âm cuối với nguyên âm đầu từ sau và đọc lướt trợ động từ: 'want to' → wanna, 'going to' → gonna, 'did you' → didja.",
            example: "What do you do? → /ˈwʌdəjə duː/ · Check it out → /ˈtʃekɪˌtaʊt/.",
          },
          phrases: [
            {
              en: "What do you want to eat?",
              vi: "Bạn muốn ăn gì?",
              ipa: "/ˈwʌdəjə ˈwɑːnə iːt/",
              pronunciationTip: "'What do you' nối thành /wʌdəjə/, 'want to' đọc lướt thành 'wanna' trong văn nói thân mật.",
              register: "casual",
              chunks: ["What do you", "want to", "eat?"],
              cloze: {
                target: "want to",
                distractors: ["want", "wanting to", "wants to"],
                explain: "Sau 'want' luôn dùng 'to + V' ('want to eat').",
              },
              vietlish: {
                wrong: "What do you want eat?",
                why: "Thiếu 'to' giữa hai động từ 'want' và 'eat' (phải là 'want to eat').",
              },
              pattern: {
                template: "What do you want to [eat / drink / do / watch]?",
                examples: ["What do you want to drink?", "What do you want to do tonight?"],
              },
            },
            {
              en: "I'm going to grab a coffee.",
              vi: "Tôi định đi mua một ly cà phê.",
              ipa: "/aɪm ˈɡʌnə ɡræb ə ˈkɔːfi/",
              pronunciationTip: "'going to' trong văn nói nghe như 'gonna'; 'grab a' nối thành /ɡræbə/.",
              register: "casual",
              chunks: ["I'm going to", "grab a coffee."],
              cloze: {
                target: "grab a",
                distractors: ["catch a", "hold a", "bring a"],
                explain: "'grab a coffee / grab lunch' là collocation cực tự nhiên nghĩa là đi mua/ăn nhanh một bữa.",
              },
            },
            {
              en: "Did you get my message?",
              vi: "Bạn đã nhận được tin nhắn của mình chưa?",
              ipa: "/ˈdɪdʒə ɡet maɪ ˈmesɪdʒ/",
              pronunciationTip: "'Did you' nối phụ âm /d/ + /j/ thành /dɪdʒə/ ('did-jơ') — rất hay gặp khi nghe người bản xứ!",
              register: "neutral",
              chunks: ["Did you", "get my", "message?"],
              cloze: {
                target: "get",
                distractors: ["got", "getting", "gets"],
                explain: "Đã có trợ động từ quá khứ 'Did' nên động từ chính 'get' giữ nguyên mẫu.",
              },
              vietlish: {
                wrong: "Did you got my message?",
                why: "Lỗi kinh điển chia quá khứ 2 lần — đã có 'Did' thì 'get' phải về nguyên mẫu.",
              },
            },
            {
              en: "Pick it up on your way home.",
              vi: "Tiện đường về nhà thì ghé lấy nhé.",
              ipa: "/ˌpɪkɪˈtʌp ɑːn jʊr weɪ hoʊm/",
              pronunciationTip: "Nối liền 3 từ 'Pick‿it‿up' nghe thành /pɪ-kɪ-tʌp/! Không dùng 'to' trước 'home'.",
              register: "casual",
              chunks: ["Pick it up", "on your way", "home."],
              cloze: {
                target: "on your way",
                distractors: ["in your way", "at your way", "on your road"],
                explain: "Cụm cố định: 'on your way home' (trên đường về nhà). 'in your way' nghĩa là chắn đường!",
              },
              vietlish: {
                wrong: "Pick it up on your way to home.",
                why: "'home' trong cụm 'go home / way home' là trạng từ nên không thêm 'to'.",
              },
            },
            {
              en: "Give me a second.",
              vi: "Đợi mình một giây nhé.",
              ipa: "/ˈɡɪmi ə ˈsekənd/",
              pronunciationTip: "'Give me' nói nhanh nối thành 'gimme'; 'second' bật nhẹ âm /d/ ở cuối.",
              register: "casual",
              chunks: ["Give me", "a second."],
              cloze: {
                target: "a second",
                distractors: ["one time", "little bit", "some second"],
                explain: "'Give me a second / a minute' là cách nói tự nhiên để bảo ai chờ một lát.",
              },
            },
            {
              en: "Let me check it out.",
              vi: "Để mình xem thử nhé.",
              ipa: "/ˈlemi ˈtʃekɪˌtaʊt/",
              pronunciationTip: "'Let me' nối thành 'lemme'; 'check‿it‿out' nối mượt thành /tʃe-kɪ-taʊt/.",
              register: "casual",
              chunks: ["Let me", "check it out."],
              cloze: {
                target: "check it out",
                distractors: ["check out it", "look it out", "see it out"],
                explain: "Với đại từ 'it', luôn đặt ở GIỮA cụm động từ: 'check it out' (không nói 'check out it').",
              },
            },
          ],
          dialogue: {
            context: "Bạn và người bạn cùng phòng trò chuyện nhanh vào cuối giờ chiều.",
            speakers: { A: "Sam", B: "Bạn" },
            you: "B",
            gist: {
              q: "Hai người dự định làm gì?",
              options: [
                "Đi siêu thị mua rau nấu cơm tối",
                "Đi uống cà phê và xem thử một quán ăn mới",
                "Ở nhà dọn dẹp phòng",
              ],
              answer: 1,
            },
            lines: [
              ["A", "Hey! Did you get my message?", "Này! Bạn nhận được tin nhắn của mình chưa?"],
              ["B", "Give me a second… Oh yes, let me check it out.", "Đợi mình một giây… Ồ rồi, để mình xem thử."],
              ["A", "I'm going to grab a coffee. Want to join?", "Mình định đi làm ly cà phê. Đi cùng không?"],
              ["B", "Sure! What do you want to eat after that?", "Đi chứ! Sau đó bạn muốn ăn gì?"],
              ["A", "There's a new noodle place nearby.", "Có một quán mì mới gần đây."],
              ["B", "Sounds great! I can also pick up some fruit on my way home.", "Nghe tuyệt đấy! Tiện đường về mình cũng ghé mua ít trái cây."],
            ],
            contextualReplies: [
              {
                lineIndex: 1,
                distractors: [
                  {
                    text: "Yes, let me check out it.",
                    whyWrong: "Đại từ 'it' phải đặt giữa 'check' và 'out': 'check it out'.",
                  },
                  {
                    text: "Did you got my message?",
                    whyWrong: "Bạn đang trả lời câu hỏi của Sam, hơn nữa 'Did you got' bị sai ngữ pháp.",
                  },
                ],
              },
              {
                lineIndex: 3,
                distractors: [
                  {
                    text: "Sure! What do you want eat?",
                    whyWrong: "Thiếu 'to' sau 'want' — phải là 'want to eat'.",
                  },
                  {
                    text: "Pick it up on your way to home.",
                    whyWrong: "Không đúng mạch hội thoại và thừa 'to' trước 'home'.",
                  },
                ],
              },
            ],
          },
          tip: "Khi luyện nghe, đừng cố nghe từng chữ riêng lẻ — hãy tập nghe cả cụm nối như một từ dài duy nhất ('check-it-out', 'pick-it-up', 'did-you').",
        },
        {
          id: "pron-u2-l2",
          kind: "pronunciation",
          title: "Polite intonation & softening requests",
          titleVi: "Ngữ điệu lịch sự (tránh nghe cộc lốc)",
          goal: "Dùng đúng lên-xuống giọng và cụm làm mềm câu để giao tiếp lịch sự, thiện cảm.",
          level: "A1",
          minutes: 9,
          grammarId: "modal-verbs",
          microGrammar: {
            title: "Tại sao người Việt dễ bị hiểu nhầm là 'ra lệnh'?",
            rule: "Tiếng Việt dùng từ cuối câu ('nhé, ạ, nha') để lịch sự. Tiếng Anh dùng CẤU TRÚC MỞ ĐẦU ('Could you…?', 'Would you mind…?') cộng với NGỮ ĐIỆU LÊN NHẸ ở cuối câu hỏi Yes/No.",
            example: "Close the window. (ra lệnh) → Could you close the window, please? ↗ (lịch sự).",
          },
          phrases: [
            {
              en: "Could you say that again, please?",
              vi: "Bạn có thể nhắc lại câu đó giúp mình được không?",
              ipa: "/kʊd jə seɪ ðæt əˈɡen pliːz/",
              pronunciationTip: "Lên giọng nhẹ ở cuối 'please ↗' để thể hiện sự thân thiện, không sốt ruột.",
              register: "polite",
              chunks: ["Could you", "say that again,", "please?"],
              cloze: {
                target: "Could you",
                distractors: ["Are you", "Do you can", "Must you"],
                explain: "'Could you + V…?' là công thức vàng nhờ vả lịch sự trong mọi tình huống.",
              },
              vietlish: {
                wrong: "Say again!",
                why: "'Say again!' nghe như quát mắng. Luôn bọc bằng 'Sorry, could you say that again, please?'.",
              },
            },
            {
              en: "Would you mind opening the window?",
              vi: "Bạn có phiền mở giúp cửa sổ không?",
              ipa: "/wʊd jə maɪnd ˈoʊpnɪŋ ðə ˈwɪndoʊ/",
              pronunciationTip: "'Would you' nối nhẹ thành /wʊdʒə/; lên giọng ở cuối 'window ↗'.",
              register: "polite",
              chunks: ["Would you mind", "opening", "the window?"],
              cloze: {
                target: "opening",
                distractors: ["open", "to open", "opened"],
                explain: "Sau 'Would you mind' LUÔN dùng V-ing ('opening', 'waiting', 'helping').",
              },
              vietlish: {
                wrong: "Would you mind to open the window?",
                why: "Sau 'mind' luôn là V-ing, không dùng 'to V'.",
              },
              pattern: {
                template: "Would you mind [waiting a moment / speaking a bit slower / closing the door]?",
                examples: ["Would you mind waiting a moment?", "Would you mind closing the door?"],
              },
            },
            {
              en: "Not at all. Go right ahead.",
              vi: "Không phiền chút nào. Bạn cứ tự nhiên.",
              ipa: "/nɑːt ət ɔːl ɡoʊ raɪt əˈhed/",
              pronunciationTip: "Nối 'Not‿at‿all' nghe mượt thành /nɑː-tə-tɔːl/! 'Go right ahead' là CHO PHÉP người khác làm. Nhớ trả lời 'Not at all' (= Không phiền) thay vì 'Yes' khi đồng ý với câu 'Would you mind…?'!",
              register: "polite",
              chunks: ["Not at all.", "Go right ahead."],
              cloze: {
                target: "Not at all",
                distractors: ["Yes, I mind", "Of course not mind", "No thanks"],
                explain: "Câu hỏi 'Bạn có phiền không?' → đồng ý phải nói 'Not at all' / 'No, not at all' (Không phiền chút nào).",
              },
            },
            {
              en: "Excuse me, is this seat taken?",
              vi: "Xin lỗi, ghế này có ai ngồi chưa ạ?",
              ipa: "/ɪkˈskjuːz miː ɪz ðɪs siːt ˈteɪkən/",
              pronunciationTip: "Mở đầu bằng 'Excuse me' hạ giọng lịch sự, rồi lên giọng ở 'taken ↗'.",
              register: "polite",
              chunks: ["Excuse me,", "is this seat", "taken?"],
              cloze: {
                target: "taken",
                distractors: ["taking", "take", "took"],
                explain: "Bị động tự nhiên: 'Is this seat taken?' (Ghế này có người ngồi chưa?).",
              },
            },
            {
              en: "I'm sorry to bother you.",
              vi: "Xin lỗi đã làm phiền bạn.",
              ipa: "/aɪm ˈsɑːri tə ˈbɑːðər juː/",
              pronunciationTip: "Âm 'th' trong 'bother' là /ð/ có rung cổ họng; giọng mềm và trầm ở cuối câu.",
              register: "polite",
              chunks: ["I'm sorry", "to bother you."],
              cloze: {
                target: "bother",
                distractors: ["bothering", "disturbed", "angry"],
                explain: "'sorry to bother you' là câu mở đầu cực khéo khi cần ngắt lời đồng nghiệp hoặc người lạ.",
              },
            },
            {
              en: "No worries, happy to help!",
              vi: "Không có gì đâu, rất vui được giúp!",
              ipa: "/noʊ ˈwɜːriz ˈhæpi tə help/",
              pronunciationTip: "Nhấn ở 'WOR-ries' và 'HAP-py' với tông giọng vui vẻ, ấm áp.",
              register: "neutral",
              chunks: ["No worries,", "happy to help!"],
              cloze: {
                target: "happy to",
                distractors: ["happy for", "glad of", "nice to"],
                explain: "'happy to help' (rất sẵn lòng giúp đỡ) là một lựa chọn thân thiện bên cạnh 'You're welcome'.",
              },
            },
          ],
          dialogue: {
            context: "Bạn ngồi trên tàu hỏa và hỏi người ngồi cạnh về chỗ ngồi và cửa sổ.",
            speakers: { A: "Bạn", B: "Hành khách" },
            you: "A",
            gist: {
              q: "Bạn đã nhờ người ngồi cạnh việc gì?",
              options: [
                "Đổi chỗ ngồi cạnh lối đi",
                "Mở giúp cửa sổ vì hơi nóng",
                "Giữ giúp hành lý một lát",
              ],
              answer: 1,
            },
            lines: [
              ["A", "Excuse me, is this seat taken?", "Xin lỗi, ghế này có ai ngồi chưa ạ?"],
              ["B", "No, it's free. Go right ahead.", "Chưa, còn trống đấy. Bạn cứ ngồi tự nhiên."],
              ["A", "Thanks! I'm sorry to bother you, would you mind opening the window?", "Cảm ơn! Xin lỗi làm phiền bạn, bạn có phiền mở giúp cửa sổ không?"],
              ["B", "Not at all! It is a bit warm in here.", "Không phiền chút nào! Trong này cũng hơi nóng thật."],
              ["A", "Thank you so much. That feels much better.", "Cảm ơn bạn nhiều lắm. Dễ chịu hơn hẳn."],
              ["B", "No worries, happy to help!", "Không có gì, rất vui được giúp!"],
            ],
            contextualReplies: [
              {
                lineIndex: 2,
                distractors: [
                  {
                    text: "Open the window right now!",
                    whyWrong: "Câu mệnh lệnh cụt lủn nghe rất bất lịch sự với người lạ.",
                  },
                  {
                    text: "Would you mind to open the window?",
                    whyWrong: "Sau 'Would you mind' phải dùng V-ing ('opening').",
                  },
                ],
              },
              {
                lineIndex: 4,
                distractors: [
                  {
                    text: "Not at all, go right ahead.",
                    whyWrong: "Người kia vừa mở cửa sổ giúp bạn, bạn nên cảm ơn chứ không nói 'Không phiền'.",
                  },
                  {
                    text: "Say again!",
                    whyWrong: "Không phù hợp ngữ cảnh và thiếu lịch sự.",
                  },
                ],
              },
            ],
          },
          tip: "Ghi nhớ phản xạ ngược của câu 'Would you mind…?': Nếu bạn ĐỒNG Ý giúp, hãy nói 'Not at all!' (= Không phiền đâu). Đừng nói 'Yes' vì 'Yes' nghĩa là 'Có, tôi thấy phiền'!",
        },
        {
          id: "pron-u2-l3",
          kind: "pronunciation",
          title: "Speaking in chunks, not word by word",
          titleVi: "Tư duy theo cụm & nối mạch câu",
          goal: "Ngắt nghỉ đúng cụm ý (Thought Groups) để nói trôi chảy, có điểm nhấn và dễ nghe.",
          level: "A1",
          minutes: 10,
          microGrammar: {
            title: "Cách hết 'nói cà giật từng chữ'",
            rule: "Người bản xứ không nói từng từ rời mà gộp 2–4 từ thành 1 cụm ý (chunk), nghỉ rất nhẹ giữa các cụm và nhấn vào từ mang nghĩa chính.",
            example: "To be honest, / I'm still learning, / so please bear with me.",
          },
          phrases: [
            {
              en: "To be honest, I'm still learning.",
              vi: "Thật lòng mà nói, mình vẫn đang học thôi.",
              ipa: "/tə bi ˈɑːnɪst aɪm stɪl ˈlɜːrnɪŋ/",
              pronunciationTip: "Đọc liền cụm 'To be honest' (âm 'h' câm: /ˈɑːnɪst/), nghỉ nhẹ 0.3 giây rồi đọc vế sau.",
              register: "neutral",
              chunks: ["To be honest,", "I'm still", "learning."],
              cloze: {
                target: "To be honest",
                distractors: ["To honest", "Honestly to be", "Be honestly"],
                explain: "'To be honest,' là cụm mở đầu cực tự nhiên giúp câu nói có nhịp thở và chân thành.",
              },
              vietlish: {
                wrong: "Honestly, I still learning.",
                why: "Thiếu động từ to be 'am' trong thì hiện tại tiếp diễn ('I'm still learning').",
              },
            },
            {
              en: "In my opinion, it takes time.",
              vi: "Theo ý kiến của mình, việc đó cần thời gian.",
              ipa: "/ɪn maɪ əˈpɪnjən ɪt teɪks taɪm/",
              pronunciationTip: "Gộp cụm 'In my opinion' (nhấn 'PIN'), nghỉ nhẹ rồi nhấn từ 'TIME'.",
              register: "neutral",
              chunks: ["In my opinion,", "it takes time."],
              cloze: {
                target: "takes time",
                distractors: ["needs times", "spends time", "makes time"],
                explain: "Collocation chuẩn: 'it takes time' (việc đó tốn/cần thời gian). Không thêm 's' vào 'time'.",
              },
            },
            {
              en: "Let me think for a second.",
              vi: "Để mình nghĩ một giây nhé.",
              ipa: "/ˈlemi θɪŋk fər ə ˈsekənd/",
              pronunciationTip: "Cụm 'câu giờ' tuyệt vời thay cho 'ờ... à...' khi bạn đang tìm từ tiếng Anh!",
              register: "neutral",
              chunks: ["Let me think", "for a second."],
              cloze: {
                target: "for a second",
                distractors: ["in a second", "at a second", "on a second"],
                explain: "Khoảng thời gian ngắn dùng 'for': 'for a second / for a moment'.",
              },
            },
            {
              en: "What I mean is, we need more practice.",
              vi: "Ý mình là, chúng ta cần luyện tập thêm.",
              ipa: "/wʌt aɪ miːn ɪz wiː niːd mɔːr ˈpræktɪs/",
              pronunciationTip: "Ngắt rõ sau 'What I mean is,' — cực hữu ích khi muốn giải thích lại ý cho rõ hơn.",
              register: "neutral",
              chunks: ["What I mean is,", "we need", "more practice."],
              cloze: {
                target: "What I mean is",
                distractors: ["My mean is", "That I mean", "How I mean is"],
                explain: "Không dịch 'Ý tôi là' thành 'My mean is'! Cụm chuẩn bản xứ là 'What I mean is…' hoặc 'I mean…'.",
              },
              vietlish: {
                wrong: "My mean is we need more practice.",
                why: "'mean' là động từ, không dùng 'My mean is'. Hãy nói 'What I mean is…' hoặc 'I mean…'.",
              },
            },
            {
              en: "It depends on the situation.",
              vi: "Còn tùy vào tình huống nữa.",
              ipa: "/ɪt dɪˈpendz ɑːn ðə ˌsɪtʃuˈeɪʃn/",
              pronunciationTip: "Nhớ bật /z/ ở 'depends' và nối sang 'on' (/dɪˈpendzɑːn/).",
              register: "neutral",
              chunks: ["It depends", "on the situation."],
              cloze: {
                target: "depends on",
                distractors: ["depend in", "depends to", "depending on"],
                explain: "'It depends on…' (phải có -s sau 'It' và đi với giới từ 'on').",
              },
              vietlish: {
                wrong: "It depend the situation.",
                why: "Rụng âm -s sau 'It' và thiếu giới từ 'on' ('It depends on…').",
              },
              pattern: {
                template: "It depends on [the weather / my schedule / the price].",
                examples: ["It depends on the weather.", "It depends on my schedule."],
              },
            },
            {
              en: "By the way, how long have you lived here?",
              vi: "À nhân tiện, bạn sống ở đây bao lâu rồi?",
              ipa: "/baɪ ðə weɪ haʊ lɔːŋ hæv jə lɪvd hɪr/",
              pronunciationTip: "'By the way' đọc nhanh mượt như 1 khối rồi mới ngắt sang câu hỏi.",
              register: "casual",
              chunks: ["By the way,", "how long", "have you lived here?"],
              cloze: {
                target: "By the way",
                distractors: ["On the way", "In the way", "With the way"],
                explain: "'By the way' = nhân tiện (dùng để chuyển chủ đề tự nhiên trong hội thoại).",
              },
            },
          ],
          dialogue: {
            context: "Bạn trò chuyện với một người bạn nước ngoài về việc học ngôn ngữ mới.",
            speakers: { A: "Liam", B: "Bạn" },
            you: "B",
            gist: {
              q: "Bạn chia sẻ quan điểm gì về việc học tiếng Anh?",
              options: [
                "Chỉ cần học thuộc ngữ pháp là đủ",
                "Cần thời gian và luyện tập thêm để nói tự nhiên",
                "Không thể tự học tiếng Anh được",
              ],
              answer: 1,
            },
            lines: [
              ["A", "Your English sounds really good!", "Tiếng Anh của bạn nghe ổn thật đấy!"],
              ["B", "Thanks! To be honest, I'm still learning.", "Cảm ơn! Thật lòng thì mình vẫn đang học thôi."],
              ["A", "Do you think speaking is the hardest part?", "Bạn có nghĩ kỹ năng nói là phần khó nhất không?"],
              ["B", "Let me think for a second. It depends on the situation.", "Để mình nghĩ một giây. Còn tùy tình huống nữa."],
              ["A", "What do you mean?", "Ý bạn là sao?"],
              ["B", "What I mean is, we need more practice with real conversations.", "Ý mình là chúng ta cần luyện tập thêm qua hội thoại thực tế."],
              ["A", "I totally agree! In my opinion, it takes time.", "Mình hoàn toàn đồng ý! Theo mình thì chuyện đó cần thời gian."],
            ],
            contextualReplies: [
              {
                lineIndex: 1,
                distractors: [
                  {
                    text: "Honestly, I still learning.",
                    whyWrong: "Thiếu 'am' trong 'I'm still learning'.",
                  },
                  {
                    text: "On the way, how long have you lived here?",
                    whyWrong: "Chuyển chủ đề phải dùng 'By the way', không dùng 'On the way' (trên đường đi).",
                  },
                ],
              },
              {
                lineIndex: 5,
                distractors: [
                  {
                    text: "My mean is we need more practice.",
                    whyWrong: "Không dùng 'My mean is' — cụm chuẩn là 'What I mean is…'.",
                  },
                  {
                    text: "It depend the situation.",
                    whyWrong: "Thiếu -s và giới từ 'on' ('It depends on…'), đồng thời chưa giải thích câu hỏi của Liam.",
                  },
                ],
              },
            ],
          },
          tip: "Dùng các cụm 'câu giờ' tự nhiên như 'Let me think for a second', 'To be honest', 'It depends' để có thêm vài giây suy nghĩ thay vì im lặng. Dùng vừa phải, đừng lặp ở mọi câu.",
          aiMission: {
            scenario: "Sona là một người bạn nước ngoài khen tiếng Anh của bạn và hỏi kinh nghiệm học nói.",
            checklist: [
              "Mở lời khiêm tốn bằng 'To be honest, ...'",
              "Dùng ít nhất 1 cụm nối tự nhiên ('Let me think...', 'It depends on...', hoặc 'What I mean is...')",
              "Chuyển chủ đề hỏi lại Sona bằng 'By the way, ...'",
            ],
            openingEn: "Hey, your English sounds really natural! How do you practice speaking?",
            openingVi: "Này, tiếng Anh của bạn nghe tự nhiên thật đấy! Bạn luyện nói kiểu gì vậy?",
          },
        },
      ],
    },
  ],
};
