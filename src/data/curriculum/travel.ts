import type { Track } from "./types";

export const travelTrack: Track = {
  id: "travel",
  kind: "domain",
  title: "Du lịch & Khách sạn",
  subtitle: "Đi du lịch tự túc hoặc làm trong ngành",
  desc: "Trọn bộ tiếng Anh du lịch quốc tế: sân bay, khách sạn, tham quan và xử lý sự cố trễ chuyến, thất lạc hành lý, đổi phòng.",
  icon: "Plane",
  levels: "A2 → B1",
  audience:
    "Người chuẩn bị đi du lịch, du học, công tác nước ngoài; nhân viên lễ tân, hướng dẫn viên.",
  status: "available",
  units: [
    {
      id: "travel-u1",
      title: "Chuyến đi đầu tiên",
      desc: "Sân bay, khách sạn và tham quan.",
      lessons: [
        {
          id: "travel-u1-l1",
          kind: "standard",
          title: "At the airport",
          titleVi: "Làm thủ tục ở sân bay",
          goal: "Check-in, gửi hành lý, chọn ghế và nghe đúng cửa lên máy bay.",
          level: "A2",
          minutes: 10,
          grammarId: "prepositions-time-place",
          microGrammar: {
            title: "Phân biệt “on time” (đúng giờ) vs “in time” (kịp giờ)",
            rule: "Lịch trình tàu xe, chuyến bay chạy đúng giờ quy định luôn dùng 'on time'. Đến kịp trước khi cửa đóng/bắt đầu dùng 'in time'.",
            example: "Is my flight on time? · Hurry up so we arrive in time for boarding!",
          },
          phrases: [
            {
              en: "I'd like to check in for my flight to London.",
              vi: "Tôi muốn làm thủ tục cho chuyến bay đi London.",
              ipa: "/aɪd laɪk tə tʃek ɪn fər maɪ flaɪt tə ˈlʌndən/",
              pronunciationTip: "'check in FOR a flight TO + điểm đến'; bật nhẹ /t/ cuối 'flight'.",
              register: "polite",
              chunks: ["I'd like to check in", "for my flight", "to London."],
              cloze: {
                target: "check in for",
                distractors: ["check on", "register to", "sign in of"],
                explain: "Làm thủ tục chuyến bay luôn dùng cụm 'check in for a flight'.",
              },
            },
            {
              en: "How many bags are you checking in?",
              vi: "Anh/chị gửi mấy kiện hành lý?",
              ipa: "/haʊ ˈmeni bæɡz ɑːr juː ˈtʃekɪŋ ɪn/",
              pronunciationTip: "Đếm số kiện hành lý dùng 'bags' (đếm được), KHÔNG nói 'how many luggages'!",
              register: "polite",
              chunks: ["How many bags", "are you", "checking in?"],
              cloze: {
                target: "bags",
                distractors: ["luggages", "baggages", "luggage"],
                explain: "'luggage / baggage' không đếm được (không thêm -s); sau 'How many' dùng 'bags'.",
              },
              vietlish: {
                wrong: "I have two luggages to check in.",
                why: "'luggage' là danh từ không đếm được — nói 'two bags' hoặc 'two pieces of luggage'.",
              },
            },
            {
              en: "Can I have a window seat, please?",
              vi: "Cho tôi ghế cạnh cửa sổ được không?",
              ipa: "/kæn aɪ hæv ə ˈwɪndoʊ siːt pliːz/",
              pronunciationTip: "Ghế cạnh cửa sổ: 'window seat'; ghế sát lối đi: 'aisle seat' (/aɪl siːt/ — chữ 's' câm!).",
              register: "polite",
              chunks: ["Can I have", "a window seat,", "please?"],
              cloze: {
                target: "window seat",
                distractors: ["window sit", "glass chair", "door seat"],
                explain: "Danh từ chỗ ngồi là 'seat' (/siːt/), không dùng động từ 'sit'.",
              },
            },
            {
              en: "Your flight boards at gate twelve.",
              vi: "Chuyến bay của anh/chị mời khách lên máy bay ở cửa số 12.",
              ipa: "/jʊr flaɪt bɔːrdz æt ɡeɪt twelv/",
              pronunciationTip: "Động từ 'board' = lên máy bay/tàu; số cửa không cần 'the' ('at gate twelve').",
              register: "formal",
              chunks: ["Your flight boards", "at", "gate twelve."],
              cloze: {
                target: "boards",
                distractors: ["flies", "goes up", "walks"],
                explain: "'board' là động từ chuẩn sân bay nghĩa là bắt đầu cho hành khách lên máy bay.",
              },
            },
            {
              en: "Is my flight on time?",
              vi: "Chuyến bay của tôi có đúng giờ không?",
              ipa: "/ɪz maɪ flaɪt ɑːn taɪm/",
              pronunciationTip: "Lên giọng ở cuối 'time? ↗'; nhớ 'on time' (đúng lịch trình).",
              register: "neutral",
              chunks: ["Is my flight", "on", "time?"],
              cloze: {
                target: "on time",
                distractors: ["at time", "right time", "correct hour"],
                explain: "Đúng giờ lịch trình luôn là 'on time'.",
              },
            },
            {
              en: "The flight has been delayed.",
              vi: "Chuyến bay đã bị hoãn.",
              ipa: "/ðə flaɪt hæz biːn dɪˈleɪd/",
              pronunciationTip: "'delayed' nhấn âm 2 (/dɪˈleɪd/, kết thúc bằng /d/).",
              register: "formal",
              chunks: ["The flight", "has been", "delayed."],
              cloze: {
                target: "has been delayed",
                distractors: ["is delay", "was delaying", "delayed itself"],
                explain: "Chuyến bay bị hoãn (bị động hiện tại hoàn thành): 'has been delayed'.",
              },
            },
          ],
          dialogue: {
            context: "Bạn làm thủ tục tại quầy của hãng hàng không.",
            speakers: { A: "Nhân viên", B: "Bạn" },
            you: "B",
            gist: {
              q: "Bạn gửi mấy kiện hành lý và chọn chỗ ngồi nào?",
              options: [
                "Hai kiện hành lý và ghế lối đi",
                "Một kiện hành lý và ghế cạnh cửa sổ",
                "Chỉ mang hành lý xách tay, không gửi kiện nào",
              ],
              answer: 1,
            },
            lines: [
              [
                "A",
                "Good morning. Where are you flying today?",
                "Chào buổi sáng. Hôm nay anh/chị bay đi đâu?",
              ],
              [
                "B",
                "I'd like to check in for my flight to London.",
                "Tôi muốn làm thủ tục cho chuyến bay đi London.",
              ],
              [
                "A",
                "May I see your passport? How many bags are you checking in?",
                "Cho tôi xem hộ chiếu. Anh/chị gửi mấy kiện hành lý?",
              ],
              [
                "B",
                "Just one. Can I have a window seat, please?",
                "Chỉ một kiện. Cho tôi ghế cạnh cửa sổ nhé?",
              ],
              [
                "A",
                "Sure. Here is your boarding pass. Your flight boards at gate twelve.",
                "Vâng. Thẻ lên máy bay của anh/chị đây. Lên máy bay ở cửa số 12.",
              ],
              ["B", "Thank you. Is my flight on time?", "Cảm ơn. Chuyến bay có đúng giờ không?"],
              [
                "A",
                "Yes, it's on time. Have a nice flight!",
                "Có, đúng giờ ạ. Chúc anh/chị chuyến bay vui vẻ!",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 3,
                distractors: [
                  {
                    text: "One luggages. Give me window sit.",
                    whyWrong: "'luggage' không đếm được và danh từ ghế ngồi là 'window seat' (lịch sự: 'Can I have…?').",
                  },
                  {
                    text: "The flight has been delayed.",
                    whyWrong: "Nhân viên đang hỏi số kiện hành lý bạn gửi.",
                  },
                ],
              },
              {
                lineIndex: 5,
                distractors: [
                  {
                    text: "Thank you. Is my flight right hour?",
                    whyWrong: "Đúng giờ lịch trình phải nói 'on time' ('Is my flight on time?').",
                  },
                  {
                    text: "I'd like to check in for my flight.",
                    whyWrong: "Bạn đã check-in xong và nhận thẻ lên máy bay rồi.",
                  },
                ],
              },
            ],
          },
          tip: "Từ vựng sân bay: boarding pass (thẻ lên máy bay), carry-on (hành lý xách tay), aisle seat (/aɪl/, chữ s câm = ghế lối đi).",
          aiMission: {
            scenario: "Sona là nhân viên quầy check-in tại sân bay quốc tế. Bạn đến làm thủ tục bay đi Singapore hoặc London.",
            checklist: [
              "Yêu cầu làm thủ tục dùng 'I'd like to check in for my flight to…'",
              "Báo số kiện hành lý ký gửi và xin ghế cửa sổ/lối đi lịch sự",
              "Hỏi xem chuyến bay có đúng giờ không ('Is my flight on time?')",
            ],
            openingEn: "Good morning! Welcome to check-in. Where are you flying to today?",
            openingVi: "Chào buổi sáng! Chào mừng đến quầy làm thủ tục. Hôm nay bạn bay đi đâu ạ?",
          },
        },
        {
          id: "travel-u1-l2",
          kind: "standard",
          title: "Hotel check-in",
          titleVi: "Nhận phòng khách sạn",
          goal: "Nhận phòng, hỏi tiện ích và báo vấn đề với phòng.",
          level: "A2",
          minutes: 10,
          grammarId: "question-formation",
          microGrammar: {
            title: "Đặt phòng dưới tên ai dùng giới từ “under”",
            rule: "Khi check-in khách sạn hoặc nhà hàng, dùng cụm cố định 'a reservation under the name [Họ của bạn]'.",
            example: "Hi, I have a reservation under the name Nguyen.",
          },
          phrases: [
            {
              en: "I have a reservation under the name Nguyen.",
              vi: "Tôi đã đặt phòng dưới tên Nguyễn.",
              ipa: "/aɪ hæv ə ˌrezərˈveɪʃn ˈʌndər ðə neɪm nəˈwɪn/",
              pronunciationTip: "'reservation' nhấn âm 3: re-zər-VAY-shən (/ˌrezərˈveɪʃn/).",
              register: "polite",
              chunks: ["I have a reservation", "under the name", "Nguyen."],
              cloze: {
                target: "under the name",
                distractors: ["at the name", "by name", "with the name of"],
                explain: "Cụm chuẩn khách sạn: 'a reservation under the name [tên]'.",
              },
            },
            {
              en: "What time is breakfast?",
              vi: "Bữa sáng lúc mấy giờ?",
              ipa: "/wʌt taɪm ɪz ˈbrekfəst/",
              pronunciationTip: "'breakfast' đọc 2 âm /ˈbrek-fəst/ (không đọc 'brếch-phát'!).",
              register: "neutral",
              chunks: ["What time", "is", "breakfast?"],
              cloze: {
                target: "breakfast",
                distractors: ["the breakfast", "morning food", "eat morning"],
                explain: "Các bữa ăn nói chung không dùng 'the' ('breakfast', 'lunch', 'dinner').",
              },
            },
            {
              en: "What's the Wi-Fi password?",
              vi: "Mật khẩu Wi-Fi là gì?",
              ipa: "/wʌts ðə ˈwaɪfaɪ ˈpæswɜːrd/",
              pronunciationTip: "Nhấn âm 1 ở 'PASS-word' và bật nhẹ /d/ ở cuối.",
              register: "neutral",
              chunks: ["What's", "the Wi-Fi", "password?"],
              cloze: {
                target: "password",
                distractors: ["pass code key", "secret word", "login number"],
                explain: "'Wi-Fi password' = mật khẩu Wi-Fi.",
              },
            },
            {
              en: "What time is check-out?",
              vi: "Mấy giờ phải trả phòng?",
              ipa: "/wʌt taɪm ɪz ˈtʃek aʊt/",
              pronunciationTip: "Nếu muốn trả phòng muộn, hỏi thêm: 'Is late check-out available?'.",
              register: "neutral",
              chunks: ["What time", "is", "check-out?"],
              cloze: {
                target: "check-out",
                distractors: ["go out", "leave room", "return room"],
                explain: "Trả phòng khách sạn là 'check-out' (nhận phòng là 'check-in').",
              },
            },
            {
              en: "The air conditioner isn't working.",
              vi: "Máy lạnh không hoạt động.",
              ipa: "/ði er kənˈdɪʃənər ˈɪznt ˈwɜːrkɪŋ/",
              pronunciationTip: "Trong giao tiếp thường hay nói gọn là 'the AC' ('The AC isn't working').",
              register: "neutral",
              chunks: ["The air conditioner", "isn't", "working."],
              cloze: {
                target: "isn't working",
                distractors: ["not working", "doesn't work now", "is no work"],
                explain: "Đồ dùng ngay lúc này đang trục trặc dùng hiện tại tiếp diễn phủ định: 'isn't working'.",
              },
              vietlish: {
                wrong: "The air conditioner is broken down not cold.",
                why: "Chỉ cần nói gọn tự nhiên chuẩn bản xứ: 'The air conditioner isn't working' (hoặc 'isn't cooling').",
              },
            },
            {
              en: "Could I have an extra towel, please?",
              vi: "Cho tôi thêm một chiếc khăn tắm được không?",
              ipa: "/kʊd aɪ hæv ən ˈekstrə ˈtaʊəl pliːz/",
              pronunciationTip: "'towel' đọc mềm /ˈtaʊəl/; dùng 'extra' (= thêm) cực tiện ở khách sạn ('extra pillow / key card').",
              register: "polite",
              chunks: ["Could I have", "an extra towel,", "please?"],
              cloze: {
                target: "an extra",
                distractors: ["a more", "one add", "some more one"],
                explain: "Xin thêm một món đồ gì: 'an extra + danh từ số ít' ('an extra towel / pillow / key card').",
              },
            },
          ],
          dialogue: {
            context: "Bạn đến khách sạn sau chuyến bay dài.",
            speakers: { A: "Bạn", B: "Lễ tân" },
            you: "A",
            gist: {
              q: "Mật khẩu Wi-Fi của khách sạn được ghi ở đâu?",
              options: ["Trên bảng ở nhà hàng tầng 1", "Ở mặt sau thẻ phòng", "Trong email xác nhận"],
              answer: 1,
            },
            lines: [
              [
                "B",
                "Good evening. Welcome to the Grand Hotel.",
                "Chào buổi tối. Chào mừng đến với khách sạn Grand.",
              ],
              [
                "A",
                "Hi. I have a reservation under the name Nguyen.",
                "Chào bạn. Tôi đã đặt phòng dưới tên Nguyễn.",
              ],
              [
                "B",
                "Yes, a double room for three nights. Here is your key card.",
                "Vâng, phòng đôi ba đêm. Đây là thẻ phòng của quý khách.",
              ],
              ["A", "Thank you. What time is breakfast?", "Cảm ơn. Bữa sáng lúc mấy giờ?"],
              [
                "B",
                "From six to ten in the restaurant on the first floor.",
                "Từ sáu đến mười giờ ở nhà hàng tầng một.",
              ],
              ["A", "And what's the Wi-Fi password?", "Còn mật khẩu Wi-Fi là gì?"],
              [
                "B",
                "It's on the back of your key card. Enjoy your stay!",
                "Ở mặt sau thẻ phòng ạ. Chúc quý khách lưu trú vui vẻ!",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 1,
                distractors: [
                  {
                    text: "Hi. I booked room by name Nguyen.",
                    whyWrong: "Cụm chuẩn ở quầy lễ tân là 'I have a reservation under the name…'.",
                  },
                  {
                    text: "What time is check-out?",
                    whyWrong: "Lễ tân vừa chào đón — bạn cần báo tên đặt phòng để làm thủ tục nhận phòng trước.",
                  },
                ],
              },
              {
                lineIndex: 5,
                distractors: [
                  {
                    text: "What's the Wi-Fi key number?",
                    whyWrong: "Mật khẩu Wi-Fi luôn gọi là 'Wi-Fi password'.",
                  },
                  {
                    text: "I have a reservation under the name Nguyen.",
                    whyWrong: "Bạn đã check-in và nhận thẻ phòng rồi.",
                  },
                ],
              },
            ],
          },
          tip: "Ở Anh, “ground floor” là tầng trệt và “first floor” là tầng 2 kiểu Việt Nam. Ở Mỹ, “first floor” là tầng trệt.",
        },
        {
          id: "travel-u1-l3",
          kind: "standard",
          title: "Sightseeing",
          titleVi: "Tham quan & mua vé",
          goal: "Hỏi thông tin điểm tham quan, mua vé và nhờ chụp ảnh.",
          level: "A2",
          minutes: 8,
          grammarId: "question-formation",
          microGrammar: {
            title: "Nhờ chụp ảnh tự nhiên: “take a photo of us”",
            rule: "Chụp ảnh luôn đi với động từ 'take' (KHÔNG dùng 'make' hay 'shoot' với người lạ): 'Could you take a photo of us, please?'.",
            example: "Excuse me, could you take a photo of us?",
          },
          phrases: [
            {
              en: "What are the best places to visit here?",
              vi: "Ở đây có những nơi nào nên ghé thăm nhất?",
              ipa: "/wʌt ɑːr ðə best ˈpleɪsɪz tə ˈvɪzɪt hɪr/",
              pronunciationTip: "'places' đọc 2 âm /ˈpleɪ-sɪz/; câu hỏi siêu hữu ích với lễ tân hoặc người dân địa phương.",
              register: "neutral",
              chunks: ["What are", "the best places", "to visit here?"],
              cloze: {
                target: "to visit",
                distractors: ["for visit", "visiting", "to visiting"],
                explain: "'places to visit / things to do' dùng 'to V'.",
              },
            },
            {
              en: "What time does the museum open?",
              vi: "Bảo tàng mở cửa lúc mấy giờ?",
              ipa: "/wʌt taɪm dʌz ðə mjuːˈziːəm ˈoʊpən/",
              pronunciationTip: "'museum' nhấn âm 2: myoo-ZEE-əm (/mjuːˈziːəm/).",
              register: "neutral",
              chunks: ["What time", "does the museum", "open?"],
              cloze: {
                target: "does",
                distractors: ["is", "do", "are"],
                explain: "'open' là động từ thường, chủ ngữ số ít 'the museum' → dùng trợ động từ 'does'.",
              },
            },
            {
              en: "Two adult tickets, please.",
              vi: "Cho tôi hai vé người lớn.",
              ipa: "/tuː ˈædʌlt ˈtɪkɪts pliːz/",
              pronunciationTip: "Bật rõ /s/ số nhiều cuối 'tickets' (/ˈtɪkɪts/).",
              register: "polite",
              chunks: ["Two", "adult tickets,", "please."],
              cloze: {
                target: "adult tickets",
                distractors: ["big people tickets", "adults ticket", "old tickets"],
                explain: "Danh từ ghép: 'adult' giữ nguyên số ít làm định ngữ, thêm -s ở 'tickets'.",
              },
            },
            {
              en: "Is there a student discount?",
              vi: "Có giảm giá cho sinh viên không?",
              ipa: "/ɪz ðer ə ˈstuːdnt ˈdɪskaʊnt/",
              pronunciationTip: "Câu hỏi 'Có … không?' luôn dùng 'Is there…?' (số ít) hoặc 'Are there…?' (số nhiều).",
              register: "neutral",
              chunks: ["Is there", "a student", "discount?"],
              cloze: {
                target: "Is there",
                distractors: ["Have", "Is it have", "Are there"],
                explain: "Hỏi sự tồn tại của 1 ưu đãi số ít dùng 'Is there a…?' (không dùng 'Have a discount?').",
              },
              vietlish: {
                wrong: "Have student discount here?",
                why: "Câu hỏi này thiếu chủ ngữ và trợ động từ. Dùng 'Is there a student discount?' hoặc 'Do you offer a student discount?'.",
              },
            },
            {
              en: "Could you take a photo of us?",
              vi: "Bạn chụp giúp chúng tôi một tấm ảnh được không?",
              ipa: "/kʊd jə teɪk ə ˈfoʊtoʊ əv ʌs/",
              pronunciationTip: "Nối 'of‿us' (/əvʌs/); nhớ động từ 'take a photo'!",
              register: "polite",
              chunks: ["Could you", "take a photo", "of us?"],
              cloze: {
                target: "take a photo",
                distractors: ["make a photo", "do a picture", "capture us a photo"],
                explain: "Collocation cố định: 'take a photo / take a picture of someone'.",
              },
            },
            {
              en: "Is there a guided tour?",
              vi: "Có tour có hướng dẫn viên không?",
              ipa: "/ɪz ðer ə ˈɡaɪdɪd tʊr/",
              pronunciationTip: "'guided' đọc 2 âm /ˈɡaɪ-dɪd/ (sau /d/ đuôi -ed đọc là /ɪd/).",
              register: "neutral",
              chunks: ["Is there", "a guided", "tour?"],
              cloze: {
                target: "guided tour",
                distractors: ["guiding tour", "guide trip", "person tour"],
                explain: "'guided tour' = chuyến tham quan có hướng dẫn viên (âm thanh là 'audio guide').",
              },
            },
          ],
          dialogue: {
            context: "Bạn mua vé tham quan bảo tàng cùng một người bạn.",
            speakers: { A: "Bạn", B: "Nhân viên bán vé" },
            you: "A",
            gist: {
              q: "Thẻ sinh viên giúp bạn được ưu đãi bao nhiêu và tour tiếp theo bắt đầu lúc mấy giờ?",
              options: [
                "Miễn phí vé, tour bắt đầu lúc 1 giờ",
                "Giảm 20%, tour tiếp theo bắt đầu lúc 2 giờ",
                "Không có giảm giá, bảo tàng đóng cửa lúc 2 giờ",
              ],
              answer: 1,
            },
            lines: [
              [
                "A",
                "Hello. What time does the museum close today?",
                "Xin chào. Hôm nay bảo tàng đóng cửa lúc mấy giờ?",
              ],
              ["B", "At six p.m.", "Lúc sáu giờ chiều."],
              [
                "A",
                "Two adult tickets, please. Is there a student discount?",
                "Cho tôi hai vé người lớn. Có giảm giá cho sinh viên không?",
              ],
              [
                "B",
                "Yes, twenty percent off with a student card.",
                "Có, giảm hai mươi phần trăm nếu có thẻ sinh viên.",
              ],
              [
                "A",
                "Great, here's my student card. Is there a guided tour?",
                "Tuyệt, đây là thẻ sinh viên của tôi. Có tour có hướng dẫn viên không?",
              ],
              [
                "B",
                "Yes, the next tour starts at two o'clock.",
                "Có, tour tiếp theo bắt đầu lúc hai giờ.",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 2,
                distractors: [
                  {
                    text: "Two big people tickets. Have student sale off?",
                    whyWrong: "Dùng 'Two adult tickets, please. Is there a student discount?'.",
                  },
                  {
                    text: "Could you take a photo of us?",
                    whyWrong: "Bạn đang đứng mua vé ở quầy, chưa vào khu tham quan.",
                  },
                ],
              },
              {
                lineIndex: 4,
                distractors: [
                  {
                    text: "Is there a guiding tour?",
                    whyWrong: "Cụm cố định là 'a guided tour' (phân từ -ed).",
                  },
                  {
                    text: "What time does the museum close today?",
                    whyWrong: "Bạn đã hỏi giờ đóng cửa ở câu đầu rồi.",
                  },
                ],
              },
            ],
          },
          tip: "a.m. = buổi sáng (trước 12 giờ trưa), p.m. = buổi chiều/tối. Người nói tiếng Anh ít dùng giờ 24h trong giao tiếp.",
        },
      ],
    },
    {
      id: "travel-u2",
      title: "Xử lý sự cố khi đi nước ngoài",
      desc: "Trễ chuyến, thất lạc hành lý và giải quyết vấn đề ở khách sạn.",
      lessons: [
        {
          id: "travel-u2-l1",
          kind: "standard",
          title: "Flight delays & connections",
          titleVi: "Trễ chuyến & nối chuyến sân bay",
          goal: "Hỏi lý do trễ chuyến, xin đổi sang chuyến nối tiếp và yêu cầu hỗ trợ ăn/nghỉ.",
          level: "B1",
          minutes: 10,
          grammarId: "conditional-1",
          microGrammar: {
            title: "Phân biệt “miss a flight” (lỡ chuyến) vs “lose” (làm mất đồ)",
            rule: "Bị lỡ máy bay, tàu, xe buýt LUÔN dùng động từ 'miss' ('I missed my connecting flight'), tuyệt đối không dùng 'lose'!",
            example: "If this flight is delayed, I'll miss my connecting flight.",
          },
          phrases: [
            {
              en: "How long is the delay expected to be?",
              vi: "Dự kiến chuyến bay bị hoãn bao lâu ạ?",
              ipa: "/haʊ lɔːŋ ɪz ðə dɪˈleɪ ɪkˈspektɪd tə bi/",
              pronunciationTip: "Hỏi bình tĩnh và rõ ràng giúp nhân viên hãng ưu tiên hỗ trợ bạn hơn.",
              register: "polite",
              chunks: ["How long is", "the delay", "expected to be?"],
              cloze: {
                target: "delay",
                distractors: ["late", "slowing", "waiting"],
                explain: "Danh từ sự chậm trễ chuyến bay là 'delay' ('the delay').",
              },
            },
            {
              en: "I'm going to miss my connecting flight.",
              vi: "Tôi sắp bị lỡ chuyến bay nối tiếp rồi.",
              ipa: "/aɪm ˈɡoʊɪŋ tə mɪs maɪ kəˈnektɪŋ flaɪt/",
              pronunciationTip: "'connecting flight' = chuyến bay nối chuyến; nhớ dùng động từ 'miss'!",
              register: "neutral",
              chunks: ["I'm going to miss", "my connecting", "flight."],
              cloze: {
                target: "miss",
                distractors: ["lose", "late for", "drop"],
                explain: "Lỡ phương tiện giao thông luôn dùng 'miss' ('miss a flight / train / bus').",
              },
              vietlish: {
                wrong: "I will lose my next flight.",
                why: "Lỡ chuyến bay là 'miss a flight', không dùng 'lose' (làm rơi/mất đồ).",
              },
            },
            {
              en: "Could you rebook me on the next available flight?",
              vi: "Bạn có thể đặt lại cho tôi chuyến bay trống gần nhất không?",
              ipa: "/kʊd jə ˌriːˈbʊk miː ɑːn ðə nekst əˈveɪləbl flaɪt/",
              pronunciationTip: "'rebook' = đổi/đặt lại vé; dùng giới từ 'on' ('on the next flight').",
              register: "polite",
              chunks: ["Could you rebook me", "on the next", "available flight?"],
              cloze: {
                target: "rebook",
                distractors: ["rebuy", "book again to", "change ticket of"],
                explain: "'rebook someone on a flight' = đổi vé sang chuyến bay khác.",
              },
            },
            {
              en: "Will my luggage be transferred automatically?",
              vi: "Hành lý của tôi có được tự động chuyển sang chuyến mới không?",
              ipa: "/wɪl maɪ ˈlʌɡɪdʒ bi trænsˈfɜːrd ˌɔːtəˈmætɪkli/",
              pronunciationTip: "Câu hỏi sống còn khi bị đổi chuyến nối tiếp — tránh thất lạc vali!",
              register: "polite",
              chunks: ["Will my luggage", "be transferred", "automatically?"],
              cloze: {
                target: "be transferred",
                distractors: ["transfer", "is transferred", "transferring"],
                explain: "Bị động sau 'Will': 'Will + S + be + V3' ('be transferred').",
              },
            },
            {
              en: "Does the airline provide a meal voucher?",
              vi: "Hãng hàng không có cấp phiếu ăn không ạ?",
              ipa: "/dʌz ði ˈerlaɪn prəˈvaɪd ə miːl ˈvaʊtʃər/",
              pronunciationTip: "'voucher' đọc là /ˈvaʊtʃər/ (nhấn âm 1).",
              register: "polite",
              chunks: ["Does the airline", "provide", "a meal voucher?"],
              cloze: {
                target: "meal voucher",
                distractors: ["food paper", "eating ticket", "lunch card"],
                explain: "'meal voucher' = phiếu ăn miễn phí hãng cấp khi chuyến bay trễ nhiều giờ.",
              },
            },
            {
              en: "Which gate does the new flight depart from?",
              vi: "Chuyến bay mới khởi hành từ cửa nào ạ?",
              ipa: "/wɪtʃ ɡeɪt dʌz ðə nuː flaɪt dɪˈpɑːrt frəm/",
              pronunciationTip: "'depart from' = khởi hành từ (từ chuyên ngành sân bay).",
              register: "neutral",
              chunks: ["Which gate", "does the new flight", "depart from?"],
              cloze: {
                target: "depart from",
                distractors: ["leave at", "fly out at", "start in"],
                explain: "'depart from + cửa/nhà ga' = cất cánh / khởi hành từ.",
              },
            },
          ],
          dialogue: {
            context: "Chuyến bay của bạn bị hoãn 3 tiếng khiến bạn lỡ chuyến nối tiếp sang Paris.",
            speakers: { A: "Bạn", B: "Nhân viên hãng bay" },
            you: "A",
            gist: {
              q: "Nhân viên hãng bay đã hỗ trợ bạn như thế nào?",
              options: [
                "Hoàn tiền vé và yêu cầu bạn tự mua vé mới",
                "Đổi sang chuyến 7 giờ tối, tự chuyển hành lý và tặng phiếu ăn",
                "Bảo bạn chờ đến ngày hôm sau không có hỗ trợ",
              ],
              answer: 1,
            },
            lines: [
              ["A", "Excuse me, how long is the delay expected to be?", "Xin lỗi, dự kiến chuyến bay bị hoãn bao lâu ạ?"],
              ["B", "About three hours, I'm afraid.", "Tiếc là khoảng ba tiếng ạ."],
              ["A", "Oh no, I'm going to miss my connecting flight to Paris. Could you rebook me on the next available flight?", "Ôi không, tôi sẽ lỡ chuyến nối sang Paris mất. Bạn đổi cho tôi sang chuyến gần nhất được không?"],
              ["B", "Let me check… Yes, I've put you on the 7 p.m. flight. Here's your new boarding pass.", "Để tôi kiểm tra… Vâng, tôi đã chuyển anh/chị sang chuyến 7 giờ tối. Thẻ lên máy bay mới đây ạ."],
              ["A", "Thank you. Will my luggage be transferred automatically?", "Cảm ơn bạn. Hành lý của tôi có tự chuyển sang không?"],
              ["B", "Yes, it will go straight to Paris. And here's a meal voucher for the wait.", "Có ạ, hành lý sẽ chuyển thẳng sang Paris. Và đây là phiếu ăn cho thời gian chờ."],
            ],
            contextualReplies: [
              {
                lineIndex: 2,
                distractors: [
                  {
                    text: "I will lose my connecting flight. Give me new ticket.",
                    whyWrong: "Lỡ chuyến phải dùng 'miss' (không dùng 'lose') và yêu cầu lịch sự: 'Could you rebook me…?'.",
                  },
                  {
                    text: "Is there a student discount?",
                    whyWrong: "Bạn đang cần xử lý đổi chuyến bay nối tiếp bị lỡ.",
                  },
                ],
              },
              {
                lineIndex: 4,
                distractors: [
                  {
                    text: "Will my luggages transfer automatically?",
                    whyWrong: "'luggage' không thêm -s và cần thể bị động 'be transferred'.",
                  },
                  {
                    text: "What time is breakfast?",
                    whyWrong: "Bạn đang ở sân bay làm thủ tục đổi chuyến, không phải ở khách sạn.",
                  },
                ],
              },
            ],
          },
          tip: "Khi chuyến bay trễ lâu, cứ lịch sự hỏi: 'Does the airline provide a meal voucher?' Có được hay không tùy luật nơi bay và quy định của hãng, nên hỏi tại quầy.",
        },
        {
          id: "travel-u2-l2",
          kind: "standard",
          title: "Lost luggage & customs",
          titleVi: "Thất lạc hành lý & thủ tục hải quan",
          goal: "Khai báo thất lạc hành lý, mô tả vali và trả lời tự tin tại quầy nhập cảnh.",
          level: "B1",
          minutes: 10,
          grammarId: "present-perfect",
          microGrammar: {
            title: "Trả lời hải quan ngắn gọn, rõ ràng, đúng trọng tâm",
            rule: "Tại quầy nhập cảnh, trả lời đúng 3 thông tin: mục đích ('I'm here on holiday / for business'), thời gian lưu trú ('for five days') và nơi ở ('at the Grand Hotel').",
            example: "I'm here on holiday for five days. I'm staying at the Grand Hotel.",
          },
          phrases: [
            {
              en: "I'm here on holiday for five days.",
              vi: "Tôi đến đây du lịch trong năm ngày.",
              ipa: "/aɪm hɪr ɑːn ˈhɑːlɪdeɪ fər faɪv deɪz/",
              pronunciationTip: "Đi du lịch dùng 'on holiday / on vacation'; đi công tác dùng 'on business'.",
              register: "polite",
              chunks: ["I'm here", "on holiday", "for five days."],
              cloze: {
                target: "on holiday",
                distractors: ["for travel", "in holiday", "to tourism"],
                explain: "Cụm chuẩn trả lời hải quan: 'on holiday / on vacation' hoặc 'on business'.",
              },
            },
            {
              en: "I have nothing to declare.",
              vi: "Tôi không có hàng hóa cần khai báo hải quan.",
              ipa: "/aɪ hæv ˈnʌθɪŋ tə dɪˈkler/",
              pronunciationTip: "'declare' nhấn âm 2 (/dɪˈkler/); cụm chuẩn ở cổng xanh (Green Channel) hải quan.",
              register: "formal",
              chunks: ["I have", "nothing", "to declare."],
              cloze: {
                target: "declare",
                distractors: ["report to", "say", "tell"],
                explain: "Khai báo hải quan luôn dùng động từ 'declare' ('nothing to declare').",
              },
            },
            {
              en: "My suitcase didn't come out on the belt.",
              vi: "Vali của tôi không thấy ra trên băng chuyền.",
              ipa: "/maɪ ˈsuːtkeɪs ˈdɪdnt kʌm aʊt ɑːn ðə belt/",
              pronunciationTip: "'suitcase' đọc /ˈsuːtkeɪs/ (không đọc 'suýt-cây'); 'belt' = băng chuyền hành lý.",
              register: "neutral",
              chunks: ["My suitcase", "didn't come out", "on the belt."],
              cloze: {
                target: "belt",
                distractors: ["line", "moving road", "band"],
                explain: "Băng chuyền hành lý ở sân bay là 'baggage belt' hoặc 'carousel'.",
              },
            },
            {
              en: "It's a medium black hard-shell suitcase.",
              vi: "Nó là một chiếc vali vỏ cứng màu đen cỡ trung.",
              ipa: "/ɪts ə ˈmiːdiəm blæk hɑːrd ʃel ˈsuːtkeɪs/",
              pronunciationTip: "Trật tự tính từ tiếng Anh chuẩn: Kích cỡ (medium) → Màu sắc (black) → Chất liệu (hard-shell).",
              register: "neutral",
              chunks: ["It's a medium", "black hard-shell", "suitcase."],
              cloze: {
                target: "medium black",
                distractors: ["black medium", "middle black", "black middle"],
                explain: "Kích cỡ ('medium') luôn đứng trước màu sắc ('black').",
              },
            },
            {
              en: "Here is my baggage claim tag.",
              vi: "Đây là cuống thẻ hành lý của tôi.",
              ipa: "/hɪr ɪz maɪ ˈbæɡɪdʒ kleɪm tæɡ/",
              pronunciationTip: "Luôn giữ kỹ tờ sticker dán sau boarding pass — đó chính là 'baggage claim tag'!",
              register: "neutral",
              chunks: ["Here is", "my baggage", "claim tag."],
              cloze: {
                target: "baggage claim tag",
                distractors: ["bag ticket paper", "luggage card", "suitcase receipt"],
                explain: "'baggage claim tag' = thẻ nhận hành lý ký gửi.",
              },
            },
            {
              en: "Could you deliver it to my hotel once it's found?",
              vi: "Khi tìm thấy, hãng có thể giao về khách sạn giúp tôi không?",
              ipa: "/kʊd jə dɪˈlɪvər ɪt tə maɪ hoʊˈtel wʌns ɪts faʊnd/",
              pronunciationTip: "'once it's found' (= ngay khi nó được tìm thấy) rất tự nhiên và gọn gàng.",
              register: "polite",
              chunks: ["Could you deliver it", "to my hotel", "once it's found?"],
              cloze: {
                target: "deliver it to",
                distractors: ["ship it at", "bring it for", "send at"],
                explain: "'deliver something to + địa chỉ' = giao tận nơi.",
              },
            },
          ],
          dialogue: {
            context: "Vali của bạn không xuất hiện trên băng chuyền nên bạn đến quầy Lost & Found báo mất.",
            speakers: { A: "Bạn", B: "Nhân viên hành lý" },
            you: "A",
            gist: {
              q: "Vali bị thất lạc của bạn có đặc điểm gì?",
              options: [
                "Vali vải màu đỏ cỡ lớn",
                "Vali vỏ cứng màu đen cỡ trung",
                "Ba lô màu xanh cỡ nhỏ",
              ],
              answer: 1,
            },
            lines: [
              ["A", "Excuse me, my suitcase didn't come out on the belt.", "Xin lỗi, vali của tôi không thấy ra trên băng chuyền."],
              ["B", "I'm sorry about that. May I see your baggage claim tag?", "Rất xin lỗi anh/chị. Cho tôi xem thẻ hành lý ký gửi nhé?"],
              ["A", "Sure, here is my baggage claim tag.", "Vâng, đây là thẻ hành lý của tôi."],
              ["B", "Thank you. What does your suitcase look like?", "Cảm ơn. Vali của anh/chị trông như thế nào?"],
              ["A", "It's a medium black hard-shell suitcase with a yellow ribbon.", "Đó là vali vỏ cứng màu đen cỡ trung có buộc ruy-băng vàng."],
              ["B", "We haven't located it yet, but we're looking for it. Where are you staying?", "Chúng tôi chưa tìm thấy, nhưng đang tìm giúp anh/chị. Anh/chị ở đâu ạ?"],
              ["A", "At the Grand Hotel. Could you deliver it to my hotel once it's found?", "Ở khách sạn Grand. Khi có hàng, bạn giao về khách sạn giúp tôi được không?"],
            ],
            contextualReplies: [
              {
                lineIndex: 4,
                distractors: [
                  {
                    text: "It's a black middle suitcase.",
                    whyWrong: "Trật tự chuẩn là kích cỡ trước màu sắc, và cỡ trung là 'medium': 'a medium black suitcase'.",
                  },
                  {
                    text: "I have nothing to declare.",
                    whyWrong: "Nhân viên đang hỏi đặc điểm chiếc vali để tìm giúp bạn.",
                  },
                ],
              },
              {
                lineIndex: 6,
                distractors: [
                  {
                    text: "Could you deliver it at my hotel?",
                    whyWrong: "Cụm đúng dùng giới từ 'to': 'deliver it to my hotel'.",
                  },
                  {
                    text: "I'm here on holiday for five days.",
                    whyWrong: "Nhân viên cần tên khách sạn để giao vali về cho bạn.",
                  },
                ],
              },
            ],
          },
          tip: "Mẹo đi máy bay quốc tế: luôn chụp ảnh chiếc vali và thẻ 'baggage claim tag' trước khi ký gửi để khai báo cực nhanh nếu thất lạc.",
        },
        {
          id: "travel-u2-l3",
          kind: "standard",
          title: "Hotel issues & check-out",
          titleVi: "Xử lý sự cố khách sạn & trả phòng",
          goal: "Yêu cầu đổi phòng khi có sự cố, xin trả phòng muộn và gửi hành lý tại lễ tân.",
          level: "B1",
          minutes: 10,
          grammarId: "question-formation",
          microGrammar: {
            title: "Xin hỗ trợ ở khách sạn với câu hỏi gián tiếp “I was wondering if…”",
            rule: "Khi nhờ việc đặc biệt (đổi phòng yên tĩnh hơn, xin trả phòng trễ miễn phí), mở đầu bằng 'I was wondering if…' hoặc 'Would it be possible to…?' nghe lịch sự và dễ được giúp hơn.",
            example: "Would it be possible to switch to a quieter room?",
          },
          phrases: [
            {
              en: "The room next door is quite noisy.",
              vi: "Phòng bên cạnh khá ồn ào.",
              ipa: "/ðə ruːm nekst dɔːr ɪz kwaɪt ˈnɔɪzi/",
              pronunciationTip: "'next door' = phòng/nhà kế bên; dùng 'quite' làm mềm nhận xét.",
              register: "polite",
              chunks: ["The room next door", "is", "quite noisy."],
              cloze: {
                target: "next door",
                distractors: ["near door", "beside room", "next room to"],
                explain: "'the room next door' = phòng kế bên (không cần thêm 'to').",
              },
            },
            {
              en: "Would it be possible to switch to a quieter room?",
              vi: "Có thể đổi sang một phòng yên tĩnh hơn được không ạ?",
              ipa: "/wʊd ɪt bi ˈpɑːsəbl tə swɪtʃ tə ə ˈkwaɪətər ruːm/",
              pronunciationTip: "'Would it be possible to + V?' = mẫu yêu cầu lịch sự bậc nhất cho mọi dịch vụ.",
              register: "formal",
              chunks: ["Would it be possible", "to switch to", "a quieter room?"],
              cloze: {
                target: "switch to",
                distractors: ["change into", "move in", "exchange on"],
                explain: "Đổi sang phòng khác dùng 'switch to' hoặc 'move to' ('switch to a quieter room').",
              },
            },
            {
              en: "Is late check-out available?",
              vi: "Khách sạn có hỗ trợ trả phòng muộn không ạ?",
              ipa: "/ɪz leɪt ˈtʃek aʊt əˈveɪləbl/",
              pronunciationTip: "'available' nhấn âm 2: ə-VAY-lə-bl (/əˈveɪləbl/).",
              register: "polite",
              chunks: ["Is", "late check-out", "available?"],
              cloze: {
                target: "available",
                distractors: ["can have", "freeing", "opening"],
                explain: "'Is … available?' = Có sẵn / có hỗ trợ dịch vụ này không?",
              },
            },
            {
              en: "Could you store our luggage until five?",
              vi: "Khách sạn có thể giữ hành lý giúp chúng tôi đến 5 giờ không?",
              ipa: "/kʊd jə stɔːr ˈaʊər ˈlʌɡɪdʒ ənˈtɪl faɪv/",
              pronunciationTip: "Động từ 'store' (= cất giữ) rất chuyên nghiệp khi gửi vali sau khi check-out.",
              register: "polite",
              chunks: ["Could you store", "our luggage", "until five?"],
              cloze: {
                target: "store",
                distractors: ["stay", "put on", "save up"],
                explain: "Gửi giữ hành lý tại quầy lễ tân dùng 'store / keep our luggage'.",
              },
            },
            {
              en: "I'd like to check out now.",
              vi: "Tôi muốn làm thủ tục trả phòng bây giờ.",
              ipa: "/aɪd laɪk tə tʃek aʊt naʊ/",
              pronunciationTip: "Bật rõ /t/ cuối 'out' (/tʃek aʊt/).",
              register: "polite",
              chunks: ["I'd like to", "check out", "now."],
              cloze: {
                target: "check out",
                distractors: ["check off", "return room", "out room"],
                explain: "Làm thủ tục trả phòng luôn là 'check out'.",
              },
            },
            {
              en: "Could you help us call a taxi to the airport?",
              vi: "Bạn gọi giúp chúng tôi một chiếc taxi ra sân bay được không?",
              ipa: "/kʊd jə help ʌs kɔːl ə ˈtæksi tə ði ˈerpɔːrt/",
              pronunciationTip: "'help + O + V (nguyên mẫu)': 'help us call a taxi'.",
              register: "polite",
              chunks: ["Could you help us", "call a taxi", "to the airport?"],
              cloze: {
                target: "call a taxi",
                distractors: ["catch taxi", "book a car go", "phone taxi"],
                explain: "Nhờ lễ tân gọi xe taxi: 'call a taxi / arrange a taxi to the airport'.",
              },
            },
          ],
          dialogue: {
            context: "Sáng ngày cuối, bạn làm thủ tục trả phòng nhưng chuyến bay đến tối mới khởi hành.",
            speakers: { A: "Bạn", B: "Lễ tân" },
            you: "A",
            gist: {
              q: "Bạn nhờ lễ tân hỗ trợ hai việc gì khi trả phòng?",
              options: [
                "Đổi phòng và đặt thêm bữa sáng",
                "Giữ hành lý đến 5 giờ chiều và gọi giúp taxi ra sân bay",
                "Đặt thêm 2 đêm nữa vì bị trễ chuyến",
              ],
              answer: 1,
            },
            lines: [
              ["A", "Good morning. I'd like to check out now. Here is my key card.", "Chào buổi sáng. Tôi muốn trả phòng ngay bây giờ. Thẻ phòng đây ạ."],
              ["B", "Thank you. How was your stay with us?", "Cảm ơn quý khách. Kỳ nghỉ của quý khách ổn chứ ạ?"],
              ["A", "Everything was great, thank you! My flight isn't until tonight — could you store our luggage until five?", "Mọi thứ rất tuyệt, cảm ơn bạn! Tối nay tôi mới bay — khách sạn giữ hành lý giúp đến 5 giờ được không?"],
              ["B", "Of course, that's complimentary. Here's your claim ticket.", "Tất nhiên rồi, hoàn toàn miễn phí ạ. Phiếu nhận hành lý của quý khách đây."],
              ["A", "Wonderful. Also, could you help us call a taxi to the airport at five?", "Tuyệt quá. Nhờ bạn lúc 5 giờ gọi giúp chúng tôi taxi ra sân bay luôn nhé?"],
              ["B", "Certainly. We'll have a taxi waiting outside at five sharp.", "Vâng ạ. Đúng 5 giờ sẽ có taxi đợi sẵn bên ngoài."],
            ],
            contextualReplies: [
              {
                lineIndex: 2,
                distractors: [
                  {
                    text: "Could you save our luggages until five?",
                    whyWrong: "Dùng 'store our luggage' (không dùng 'save' và không thêm -s vào 'luggage').",
                  },
                  {
                    text: "I have a reservation under the name Nguyen.",
                    whyWrong: "Bạn đang làm thủ tục trả phòng, không phải nhận phòng.",
                  },
                ],
              },
              {
                lineIndex: 4,
                distractors: [
                  {
                    text: "Call a taxi for me at five.",
                    whyWrong: "Nên hỏi lịch sự bằng 'Could you help us call a taxi…?'.",
                  },
                  {
                    text: "The room next door is quite noisy.",
                    whyWrong: "Bạn đã trả phòng rồi và đang sắp xếp di chuyển ra sân bay.",
                  },
                ],
              },
            ],
          },
          tip: "'complimentary' trong khách sạn/hàng không nghĩa là 'miễn phí tặng kèm' (nghe sang trọng hơn từ 'free').",
        },
      ],
    },
  ],
};
