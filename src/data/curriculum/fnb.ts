import type { Track } from "./types";

/**
 * Nhà hàng & F&B (Hospitality, Restaurant & Café Service), A2 → B1.
 * Covers table welcoming, recommending dishes & upselling, taking customized orders,
 * handling allergies & dietary needs, resolving service hiccups, and billing/farewell.
 */
export const fnbTrack: Track = {
  id: "fnb",
  kind: "domain",
  title: "Nhà hàng & F&B",
  subtitle: "Phục vụ, pha chế, lễ tân & quản lý",
  desc: "6 bài thực chiến cho nhà hàng, quán cà phê và khách sạn: chào đón & xếp bàn, giới thiệu món đặc trưng, ghi order chi tiết, xử lý dị ứng thực phẩm, giải quyết sự cố bàn ăn và tính tiền chuyên nghiệp.",
  icon: "Utensils",
  levels: "A2 → B1",
  audience:
    "Nhân viên phục vụ, barista, bartender, lễ tân nhà hàng và quản lý F&B tiếp khách quốc tế.",
  status: "available",
  units: [
    {
      id: "fnb-u1",
      title: "Đón khách, Gợi ý món & Ghi Order chuẩn",
      desc: "Tạo ấn tượng đầu tiên 5 sao, giới thiệu thực đơn hấp dẫn và xác nhận order không sai sót.",
      lessons: [
        {
          id: "fnb-u1-l1",
          kind: "standard",
          title: "Welcoming guests & seating",
          titleVi: "Nhận đặt bàn & đón khách vào chỗ",
          goal: "Chào đón khách chuyên nghiệp, hỏi số người, vị trí ngồi và báo thời gian chờ lịch sự.",
          level: "A2",
          minutes: 9,
          grammarId: "question-formation",
          microGrammar: {
            title: "Cách hỏi số người ăn cực gọn chuẩn nhà hàng: 'Table for…?'",
            rule: "Thay vì hỏi dài 'How many people are in your group?', nhân viên nhà hàng bản xứ nói gọn và lịch sự: 'A table for two?' hoặc 'How many in your party today?'.",
            example: "Good evening! Do you have a reservation, or is it a table for two?",
          },
          phrases: [
            {
              en: "Good evening! Do you have a reservation with us?",
              vi: "Chào buổi tối! Quý khách đã đặt bàn trước với nhà hàng chưa ạ?",
              ipa: "/ɡʊd ˈiːvnɪŋ duː juː hæv ə ˌrezərˈveɪʃən wɪð ʌs/",
              pronunciationTip: "Nhấn âm 3 'reser-VA-tion' và nối mượt 'with_us' (/wɪð-ʌs/).",
              register: "polite",
              chunks: ["Good evening!", "Do you have a reservation", "with us?"],
              cloze: {
                target: "reservation",
                distractors: ["appointment", "ticket", "seat-book"],
                explain:
                  "Đặt bàn nhà hàng dùng 'reservation' (còn khám bác sĩ dùng 'appointment').",
              },
              vietlish: {
                wrong: "Hello, do you order table before?",
                why: "Đặt bàn trước dùng 'have a reservation' (hoặc 'book a table in advance'), không dùng 'order table'.",
              },
            },
            {
              en: "How many are in your party this evening?",
              vi: "Tối nay đoàn mình đi bao nhiêu người ạ?",
              ipa: "/haʊ ˈmeni ɑːr ɪn jʊr ˈpɑːrti ðɪs ˈiːvnɪŋ/",
              pronunciationTip:
                "Trong F&B, 'party' nghĩa là nhóm khách đi cùng nhau (không phải bữa tiệc!).",
              register: "polite",
              chunks: ["How many are", "in your party", "this evening?"],
              cloze: {
                target: "party",
                distractors: ["team", "family group", "crowd"],
                explain:
                  "Thuật ngữ chuẩn ngành nhà hàng cho nhóm khách đi ăn cùng nhau là 'party'.",
              },
            },
            {
              en: "Would you prefer indoor seating or a table on the patio?",
              vi: "Quý khách muốn ngồi trong nhà hay bàn ngoài sân ạ?",
              ipa: "/wʊd juː prɪˈfɜːr ˈɪndɔːr ˈsiːtɪŋ ɔːr ə ˈteɪbəl ɑːn ðə ˈpætioʊ/",
              pronunciationTip: "Nhấn âm 1 'IN-door' và 'PA-tio' (/ˈpætioʊ/).",
              register: "polite",
              chunks: ["Would you prefer", "indoor seating", "or a table on the patio?"],
              cloze: {
                target: "seating",
                distractors: ["sitting", "chairs", "seats place"],
                explain:
                  "Khu vực chỗ ngồi trong nhà/ngoài trời gọi chuẩn là 'indoor / outdoor seating'.",
              },
              pattern: {
                template: "Would you prefer [seating A] or [seating B]?",
                examples: [
                  "Would you prefer a window table or a quiet booth?",
                  "Would you prefer indoor seating or the rooftop?",
                ],
              },
            },
            {
              en: "There's about a ten-minute wait right now — would you like to wait at the bar?",
              vi: "Hiện đang chờ khoảng mười phút — quý khách có muốn dùng đồ uống ở quầy bar trong lúc đợi không?",
              ipa: "/ðerz əˈbaʊt ə ten ˈmɪnɪt weɪt raɪt naʊ wʊd juː laɪk tə weɪt æt ðə bɑːr/",
              pronunciationTip: "Chú ý 'ten-minute' không thêm -s khi đứng trước danh từ 'wait'.",
              register: "polite",
              chunks: [
                "There's about a ten-minute wait",
                "right now —",
                "would you like to wait at the bar?",
              ],
              cloze: {
                target: "ten-minute wait",
                distractors: ["ten minutes waiting", "ten minute waits", "ten-minutes wait"],
                explain:
                  "Tính từ ghép chỉ thời gian đứng trước danh từ không thêm -s: 'a ten-minute wait'.",
              },
            },
            {
              en: "Right this way, please. Here are your menus.",
              vi: "Mời quý khách đi lối này ạ. Thực đơn của quý khách đây ạ.",
              ipa: "/raɪt ðɪs weɪ pliːz hɪr ɑːr jʊr ˈmenjuːz/",
              pronunciationTip: "Đọc 'menus' là /ˈmenjuːz/ (có âm /j/ nhẹ, không đọc 'mê-nu').",
              register: "polite",
              chunks: ["Right this way, please.", "Here are", "your menus."],
              cloze: {
                target: "Right this way",
                distractors: ["Go this road", "Follow my back", "Walk here"],
                explain: "Câu mời khách đi theo chuẩn 5 sao: 'Right this way, please.'",
              },
            },
          ],
          dialogue: {
            context: "Hai vị khách nước ngoài bước vào nhà hàng buổi tối chưa đặt bàn trước.",
            speakers: { A: "Lễ tân nhà hàng", B: "Khách hàng" },
            you: "A",
            gist: {
              q: "Hai vị khách chọn ngồi ở đâu?",
              options: [
                "Ở quầy bar chờ 30 phút",
                "Một bàn ngoài sân (patio) sau khi vào không cần đặt trước",
                "Rời đi vì nhà hàng hết bàn",
              ],
              answer: 1,
            },
            lines: [
              [
                "A",
                "Good evening! Do you have a reservation with us?",
                "Chào buổi tối! Quý khách đã đặt bàn trước với nhà hàng chưa ạ?",
              ],
              [
                "B",
                "No, we don't. Do you have a table for two?",
                "Chưa, mình chưa đặt. Còn bàn cho hai người không bạn?",
              ],
              [
                "A",
                "Yes, we do! Would you prefer indoor seating or a table on the patio?",
                "Dạ còn ạ! Quý khách thích ngồi trong nhà hay bàn ngoài sân ạ?",
              ],
              [
                "B",
                "The patio sounds lovely, please.",
                "Ngoài sân nghe tuyệt đấy, cho mình bàn ngoài đó nhé.",
              ],
              [
                "A",
                "Right this way, please. Here are your menus — your server will be right with you.",
                "Mời quý khách đi lối này ạ. Thực đơn đây ạ — nhân viên phục vụ sẽ ra ngay.",
              ],
              ["B", "Thank you so much!", "Cảm ơn bạn rất nhiều!"],
            ],
            contextualReplies: [
              {
                lineIndex: 0,
                distractors: [
                  {
                    text: "Hello, do you order table before?",
                    whyWrong:
                      "Lỗi Vietlish 'order table' — dùng 'Do you have a reservation with us?'.",
                  },
                  {
                    text: "Would you like to split the bill?",
                    whyWrong: "Khách vừa mới bước vào, chưa dùng bữa.",
                  },
                ],
              },
              {
                lineIndex: 4,
                distractors: [
                  {
                    text: "Follow me go outside.",
                    whyWrong:
                      "Nghe hơi cộc; dùng câu mời chuẩn nhà hàng 'Right this way, please.'.",
                  },
                  {
                    text: "How many are in your party?",
                    whyWrong: "Khách đã nói rõ bàn cho hai người ('table for two') rồi.",
                  },
                ],
              },
            ],
          },
          tip: "Bí quyết F&B chuyên nghiệp: luôn mời khách đi bằng 'Right this way, please' kèm động tác đưa bàn tay mở nhẹ hướng về phía bàn.",
          aiMission: {
            scenario:
              "Sona là khách nước ngoài ghé nhà hàng cùng bạn bè; bạn là lễ tân chào đón, hỏi chỗ ngồi và dẫn khách vào bàn.",
            checklist: [
              "Chào và hỏi đặt bàn ('Do you have a reservation?')",
              "Hỏi số khách hoặc chỗ ngồi ('indoor seating or on the patio')",
              "Mời vào bàn bằng 'Right this way, please' và đưa thực đơn",
            ],
            openingEn:
              "Good evening! We didn't book ahead — is there any chance you have room for three?",
            openingVi:
              "Chào buổi tối! Chúng tôi chưa đặt trước — nhà hàng còn bàn cho ba người không?",
          },
        },
        {
          id: "fnb-u1-l2",
          kind: "standard",
          title: "Recommending signature dishes",
          titleVi: "Giới thiệu món đặc trưng & gợi ý đồ uống",
          goal: "Mô tả món ăn hấp dẫn bằng tính từ vị giác và gợi ý thêm đồ uống/món kèm tinh tế (upsell).",
          level: "A2",
          minutes: 10,
          grammarId: "articles-a-an-the",
          microGrammar: {
            title: "Mô tả món ăn khiến khách thèm ngay: 'Cấu trúc + Hương vị'",
            rule: "Thay vì chỉ nói 'It is very delicious', hãy mô tả kết cấu ('crispy', 'tender', 'creamy') và vị ('savory', 'refreshing', 'rich') để khách hình dung rõ món ăn.",
            example:
              "Our grilled sea bass is crispy on the outside, tender inside, and pairs nicely with iced jasmine tea.",
          },
          phrases: [
            {
              en: "Our signature dish is the slow-braised beef pho.",
              vi: "Món đặc trưng của nhà hàng là phở bò ninh chậm.",
              ipa: "/ˈaʊər ˈsɪɡnətʃər dɪʃ ɪz ðə ˌsloʊˈbreɪzd biːf fɜː/",
              pronunciationTip:
                "Nhấn âm 1 'SIG-nature' (/ˈsɪɡnətʃər/) và bật rõ /d/ cuối 'braised'.",
              register: "polite",
              chunks: ["Our signature dish", "is the slow-braised", "beef pho."],
              cloze: {
                target: "signature dish",
                distractors: ["famous plate", "special food", "main sign"],
                explain:
                  "Món tủ/món đặc trưng làm nên tên tuổi nhà hàng gọi chuẩn là 'signature dish'.",
              },
            },
            {
              en: "It's crispy on the outside and tender on the inside.",
              vi: "Món này giòn rụm bên ngoài và mềm mọng bên trong.",
              ipa: "/ɪts ˈkrɪspi ɑːn ði ˈaʊtsaɪd ænd ˈtendər ɑːn ði ˈɪnsaɪd/",
              pronunciationTip: "Nhấn rõ hai từ vị giác 'CRIS-py' và 'TEN-der' cho sinh động.",
              register: "neutral",
              chunks: ["It's crispy on the outside", "and tender", "on the inside."],
              cloze: {
                target: "tender",
                distractors: ["softly", "weak", "smoothly"],
                explain:
                  "Thịt/cá mềm ngon dùng tính từ chuẩn ẩm thực là 'tender' (không dùng 'weak').",
              },
              vietlish: {
                wrong: "This food is very delicious, eat very good.",
                why: "Mô tả cụ thể kết cấu & vị ('crispy outside, tender inside') hấp dẫn hơn nhiều so với lặp 'very delicious'.",
              },
            },
            {
              en: "It's served with fresh herbs and a tangy dipping sauce.",
              vi: "Món này ăn kèm rau thơm tươi và nước chấm chua ngọt thanh nhẹ.",
              ipa: "/ɪts sɜːrvd wɪð freʃ ɜːrbz ænd ə ˈtæŋi ˈdɪpɪŋ sɔːs/",
              pronunciationTip:
                "Trong tiếng Anh-Mỹ, 'herbs' có chữ 'h' câm → đọc /ɜːrbz/ (Anh-Anh đọc /hɜːrbz/).",
              register: "polite",
              chunks: ["It's served with", "fresh herbs", "and a tangy dipping sauce."],
              cloze: {
                target: "served with",
                distractors: ["eaten together", "given with", "put along"],
                explain: "Món ăn kèm với gì dùng bị động chuẩn thực đơn: 'be served with…'.",
              },
            },
            {
              en: "Can I start you off with something refreshing to drink?",
              vi: "Mình có thể mở đầu bằng một thức uống mát lạnh cho quý khách không ạ?",
              ipa: "/kæn aɪ stɑːrt juː ɔːf wɪð ˈsʌmθɪŋ rɪˈfreʃɪŋ tə drɪŋk/",
              pronunciationTip: "Nối 'start_you_off' và nhấn âm 2 're-FRESH-ing'.",
              register: "polite",
              chunks: ["Can I start you off", "with something refreshing", "to drink?"],
              cloze: {
                target: "start you off",
                distractors: ["begin you on", "open you with", "give you first"],
                explain:
                  "Câu gợi ý đồ uống mở đầu siêu tự nhiên của phục vụ bản xứ: 'Can I start you off with…?'",
              },
            },
            {
              en: "That pairs really well with our homemade passionfruit iced tea.",
              vi: "Món đó kết hợp cực hợp với trà đá chanh dây nhà làm bên mình.",
              ipa: "/ðæt perz ˈriːəli wel wɪð ˈaʊər ˌhoʊmˈmeɪd ˈpæʃənfruːt aɪst tiː/",
              pronunciationTip: "Đọc rõ /z/ cuối 'pairs' và /t/ ở 'iced'.",
              register: "polite",
              chunks: ["That pairs really well", "with our homemade", "passionfruit iced tea."],
              cloze: {
                target: "pairs really well with",
                distractors: ["goes nice to", "matches good with", "fits delicious to"],
                explain: "Thuật ngữ F&B gợi ý kết hợp đồ ăn & đồ uống: 'pair well with…'.",
              },
              pattern: {
                template: "That pairs really well with [drink/side dish].",
                examples: [
                  "That pairs really well with a glass of white wine.",
                  "That pairs really well with our garlic fried rice.",
                ],
              },
            },
          ],
          dialogue: {
            context: "Khách lần đầu ghé quán nhờ phục vụ giới thiệu món ngon và đồ uống hợp vị.",
            speakers: { A: "Khách hàng", B: "Nhân viên phục vụ" },
            you: "B",
            gist: {
              q: "Nhân viên phục vụ đã gợi ý cặp món nào cho khách?",
              options: [
                "Pizza phô mai và nước ngọt có ga",
                "Chả giò giòn rụm ăn kèm rau thơm, nước chấm chua ngọt và trà chanh dây nhà làm",
                "Chỉ khuyên khách uống nước lọc",
              ],
              answer: 1,
            },
            lines: [
              [
                "A",
                "Everything looks amazing! What do you recommend for first-timers?",
                "Món nào trông cũng hấp dẫn! Bạn gợi ý gì cho khách lần đầu ghé quán?",
              ],
              [
                "B",
                "Our signature dish is the crispy spring rolls — crispy on the outside, tender inside, served with fresh herbs and a tangy dipping sauce.",
                "Món đặc trưng bên mình là chả giò — giòn bên ngoài, mềm bên trong, ăn kèm rau thơm và nước chấm chua ngọt thanh nhẹ.",
              ],
              [
                "A",
                "Ooh, that sounds delicious! I'll definitely try that.",
                "Ồ nghe ngon quá! Chắc chắn mình sẽ thử món đó.",
              ],
              [
                "B",
                "Can I start you off with something refreshing to drink? That pairs really well with our homemade passionfruit iced tea.",
                "Mình mở đầu bằng chút đồ uống mát lạnh nhé? Món đó đi kèm trà chanh dây nhà làm bên mình rất hợp đấy ạ.",
              ],
              [
                "A",
                "Yes please, make it two passionfruit iced teas!",
                "Vâng cho mình hai ly trà chanh dây luôn nhé!",
              ],
              [
                "B",
                "Great choice! I'll put those right in for you.",
                "Lựa chọn tuyệt vời! Mình sẽ gửi order vào bếp ngay nhé.",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 1,
                distractors: [
                  {
                    text: "This food is very delicious, eat very good.",
                    whyWrong:
                      "Quá chung chung và Vietlish — hãy mô tả rõ 'signature dish', 'crispy outside, tender inside'.",
                  },
                  {
                    text: "There's about a ten-minute wait right now.",
                    whyWrong: "Khách đã ngồi vào bàn và đang hỏi gợi ý món ăn.",
                  },
                ],
              },
              {
                lineIndex: 3,
                distractors: [
                  {
                    text: "Do you want drink anything? Buy tea.",
                    whyWrong:
                      "Thiếu tự nhiên và nghe như ép mua; dùng 'Can I start you off with…?' và 'pairs really well with…'.",
                  },
                  {
                    text: "Here is your bill.",
                    whyWrong: "Khách vừa mới gọi món xong!",
                  },
                ],
              },
            ],
          },
          tip: "Muốn tăng doanh số đồ uống một cách tinh tế mà khách vẫn vui, luôn dùng công thức 'That pairs really well with…' thay vì chỉ hỏi 'Any drinks?'.",
          aiMission: {
            scenario:
              "Sona là khách du lịch lần đầu đến nhà hàng Việt Nam; bạn là phục vụ giới thiệu 1 món đặc trưng và gợi ý đồ uống đi kèm.",
            checklist: [
              "Giới thiệu món tủ dùng 'signature dish'",
              "Mô tả vị/kết cấu ('crispy', 'tender', 'served with…')",
              "Gợi ý thêm đồ uống bằng 'pairs really well with…'",
            ],
            openingEn:
              "Hi! It's my first time trying authentic Vietnamese food here. What's your favorite dish on the menu?",
            openingVi:
              "Chào bạn! Đây là lần đầu mình thử đồ ăn Việt chuẩn vị ở đây. Bạn thích món nào nhất trên thực đơn?",
          },
        },
        {
          id: "fnb-u1-l3",
          kind: "standard",
          title: "Taking customized orders accurately",
          titleVi: "Ghi order chi tiết & tùy chỉnh đồ ăn/uống",
          goal: "Hỏi kỹ độ chín, lượng đá/đường, loại sữa và đọc lại order để tránh sai sót tuyệt đối.",
          level: "A2",
          minutes: 10,
          grammarId: "question-formation",
          microGrammar: {
            title: "Luôn đọc xác nhận lại order ('Just to confirm…')",
            rule: "Khi khách tùy chỉnh nhiều (độ chín, ít đá, sữa yến mạch, mang về hay dùng tại quán), đọc lặp lại ngắn gọn bắt đầu bằng 'Just to confirm…' giúp tránh nhầm món.",
            example: "Just to confirm: one iced oat latte with less sugar, for here, right?",
          },
          phrases: [
            {
              en: "How would you like your steak cooked?",
              vi: "Quý khách muốn bít-tết chín mức nào ạ?",
              ipa: "/haʊ wʊd juː laɪk jʊr steɪk kʊkt/",
              pronunciationTip:
                "Đọc 'steak' là /steɪk/ (giống 'take', KHÔNG đọc 'stích') và bật rõ /t/ cuối 'cooked'.",
              register: "polite",
              chunks: ["How would you like", "your steak", "cooked?"],
              cloze: {
                target: "cooked",
                distractors: ["made", "fired", "done well"],
                explain:
                  "Hỏi độ chín bít-tết (rare / medium-rare / medium / well-done) luôn dùng 'How would you like your steak cooked?'.",
              },
              vietlish: {
                wrong: "How do you want your beef cook?",
                why: "Phải dùng phân từ 'cooked' và nói chuẩn 'How would you like your steak cooked?'.",
              },
            },
            {
              en: "Would you like regular milk or a plant-based option like oat milk?",
              vi: "Bạn dùng sữa tươi thường hay sữa thực vật như sữa yến mạch ạ?",
              ipa: "/wʊd juː laɪk ˈreɡjələr mɪlk ɔːr ə ˈplænt beɪst ˈɑːpʃən laɪk oʊt mɪlk/",
              pronunciationTip: "Nhấn 'REG-ular' và đọc rõ /t/ ở 'oat' (/oʊt/).",
              register: "polite",
              chunks: ["Would you like regular milk", "or a plant-based option", "like oat milk?"],
              cloze: {
                target: "plant-based",
                distractors: ["tree-made", "vegetable-milk", "leaf-based"],
                explain:
                  "Sữa hạt/thực vật (oat, almond, soy) gọi chuẩn F&B là 'plant-based option'.",
              },
            },
            {
              en: "How sweet would you like it — normal or less sugar?",
              vi: "Bạn muốn độ ngọt thế nào — bình thường hay ít đường ạ?",
              ipa: "/haʊ swiːt wʊd juː laɪk ɪt ˈnɔːrməl ɔːr les ˈʃʊɡər/",
              pronunciationTip: "Kéo dài /iː/ ở 'sweet' và đọc 'sugar' là /ˈʃʊɡər/ (âm đầu /ʃ/).",
              register: "polite",
              chunks: ["How sweet", "would you like it —", "normal or less sugar?"],
              cloze: {
                target: "less sugar",
                distractors: ["fewer sugar", "small sugar", "little sweet"],
                explain:
                  "'sugar' không đếm được nên luôn dùng 'less sugar' (không dùng 'fewer sugar').",
              },
            },
            {
              en: "Is that for here or to go?",
              vi: "Bạn dùng tại quán hay mang đi ạ?",
              ipa: "/ɪz ðæt fɔːr hɪr ɔːr tə ɡoʊ/",
              pronunciationTip: "Lên giọng ở 'for here ↗', xuống giọng ở 'to go ↘'.",
              register: "neutral",
              chunks: ["Is that", "for here", "or to go?"],
              cloze: {
                target: "for here or to go",
                distractors: [
                  "stay in or walk out",
                  "sit here or bring home",
                  "eat inside or take out home",
                ],
                explain:
                  "Câu hỏi chuẩn mọi quán cà phê/F&B: 'For here or to go?' (Anh-Anh: 'Eat in or takeaway?').",
              },
            },
            {
              en: "Just to confirm: one medium-rare ribeye and an iced oat latte, half sweet.",
              vi: "Mình xác nhận lại nhé: một phần bít-tết tái vừa và một latte sữa yến mạch đá, nửa đường.",
              ipa: "/dʒʌst tə kənˈfɜːrm wʌn ˌmiːdiəmˈrer ˈrɪbaɪ ænd ən aɪst oʊt ˈlɑːteɪ hæf swiːt/",
              pronunciationTip: "Nhấn âm 2 'con-FIRM' và nhớ chữ 'l' trong 'half' câm → đọc /hæf/.",
              register: "polite",
              chunks: [
                "Just to confirm:",
                "one medium-rare ribeye",
                "and an iced oat latte, half sweet.",
              ],
              cloze: {
                target: "Just to confirm",
                distractors: ["Only to sure", "Check again say", "Right to tell"],
                explain: "'Just to confirm:' = để mình xác nhận lại chính xác nhé.",
              },
            },
          ],
          dialogue: {
            context: "Barista kiêm phục vụ ghi order chi tiết tại quán bistro – cà phê.",
            speakers: { A: "Nhân viên", B: "Khách hàng" },
            you: "A",
            gist: {
              q: "Khách đã tùy chỉnh ly latte của mình như thế nào?",
              options: [
                "Latte nóng sữa tươi thường, nhiều đường, mang đi",
                "Latte đá sữa yến mạch, ít đường, dùng tại quán",
                "Cà phê đen không đường, mang đi",
              ],
              answer: 1,
            },
            lines: [
              [
                "B",
                "Hi, can I get an iced latte and a grilled steak sandwich, please?",
                "Chào bạn, cho mình một ly latte đá và một bánh mì bít-tết nướng nhé.",
              ],
              [
                "A",
                "Sure! How would you like your steak cooked, and would you prefer regular milk or oat milk for the latte?",
                "Vâng ạ! Bạn muốn bít-tết chín cỡ nào, và latte dùng sữa thường hay sữa yến mạch ạ?",
              ],
              [
                "B",
                "Medium-rare for the steak, and oat milk please.",
                "Bít-tết tái vừa, còn latte dùng sữa yến mạch nhé.",
              ],
              [
                "A",
                "Got it. How sweet would you like it — normal or less sugar? And is that for here or to go?",
                "Rõ rồi ạ. Độ ngọt bình thường hay ít đường? Và bạn dùng tại quán hay mang đi ạ?",
              ],
              ["B", "Less sugar, and for here please.", "Ít đường và dùng tại quán nhé."],
              [
                "A",
                "Just to confirm: one medium-rare steak sandwich and an iced oat latte with less sugar, for here. Coming right up!",
                "Mình xác nhận lại nhé: một bánh mì bít-tết tái vừa và một latte sữa yến mạch đá ít đường, dùng tại quán. Có ngay đây ạ!",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 1,
                distractors: [
                  {
                    text: "How do you want your beef cook?",
                    whyWrong: "Sai dạng phân từ — hãy nói 'How would you like your steak cooked?'.",
                  },
                  {
                    text: "Your total comes to twenty dollars.",
                    whyWrong: "Chưa hỏi tùy chỉnh độ chín và loại sữa của khách.",
                  },
                ],
              },
              {
                lineIndex: 3,
                distractors: [
                  {
                    text: "Eat inside or bring home? Fewer sugar?",
                    whyWrong:
                      "Không dùng 'fewer sugar' và nói gọn chuẩn quán là 'For here or to go?'.",
                  },
                  {
                    text: "Right this way, please.",
                    whyWrong: "Đang ở bước hỏi chi tiết order tại quầy.",
                  },
                ],
              },
            ],
          },
          tip: "Khách quốc tế rất thích câu kết 'Coming right up!' (Có ngay đây ạ!) sau khi xác nhận order — vừa nhiệt tình vừa chuyên nghiệp.",
          aiMission: {
            scenario:
              "Sona là khách nước ngoài gọi đồ uống và món ăn có nhiều tùy chỉnh; bạn là barista/phục vụ ghi order chuẩn 100%.",
            checklist: [
              "Hỏi độ chín hoặc loại sữa ('regular or oat milk')",
              "Hỏi độ ngọt ('less sugar') và 'for here or to go'",
              "Đọc xác nhận lại toàn bộ order bằng 'Just to confirm…'",
            ],
            openingEn: "Hi! Could I order a matcha latte and a beef burger, please?",
            openingVi: "Chào bạn! Cho mình gọi một ly matcha latte và một burger bò nhé?",
          },
        },
      ],
    },
    {
      id: "fnb-u2",
      title: "Dị ứng thực phẩm, Xử lý sự cố & Thanh toán",
      desc: "Bảo vệ an toàn cho khách dị ứng, giải quyết hết món/trễ món khéo léo và tính tiền mượt mà.",
      lessons: [
        {
          id: "fnb-u2-l1",
          kind: "standard",
          title: "Dietary needs & food allergies",
          titleVi: "Xử lý dị ứng thực phẩm & ăn kiêng",
          goal: "Hỏi kỹ dị ứng thực phẩm, phân biệt ăn chay (vegetarian/vegan) và báo bếp xử lý an toàn.",
          level: "B1",
          minutes: 10,
          grammarId: "modal-verbs",
          microGrammar: {
            title: "Phân biệt sống còn trong F&B: 'Vegetarian' vs 'Vegan' & 'Gluten-free'",
            rule: "Vegetarian = ăn chay: không thịt, không cá nên cũng KHÔNG nước mắm; có thể ăn trứng, sữa. Vegan = thuần chay: bỏ thêm trứng, sữa, mật ong. Luôn xác nhận nguyên liệu với bếp bằng 'Let me double-check with the chef' thay vì đoán bừa.",
            example:
              "This dish contains fish sauce, so let me ask the chef to make a vegan version with soy sauce.",
          },
          phrases: [
            {
              en: "Does anyone at the table have any food allergies or dietary restrictions?",
              vi: "Trên bàn có ai bị dị ứng thực phẩm hoặc chế độ ăn kiêng đặc biệt nào không ạ?",
              ipa: "/dʌz ˈeniwʌn æt ðə ˈteɪbəl hæv ˈeni fuːd ˈælərdʒiz ɔːr ˈdaɪəteri rɪˈstrɪkʃənz/",
              pronunciationTip: "Nhấn âm 1 'AL-lergies' và âm 1 'DI-etary' (/ˈdaɪəteri/).",
              register: "formal",
              chunks: [
                "Does anyone at the table",
                "have any food allergies",
                "or dietary restrictions?",
              ],
              cloze: {
                target: "dietary restrictions",
                distractors: ["eating rules", "food stops", "diet limits"],
                explain:
                  "Chế độ ăn kiêng (chay, halal, không gluten) gọi chuẩn ngành là 'dietary restrictions'.",
              },
            },
            {
              en: "Just a heads-up: this sauce contains peanuts and shellfish.",
              vi: "Mình báo trước nhé: nước sốt này có chứa đậu phộng và hải sản có vỏ.",
              ipa: "/dʒʌst ə ˈhedzʌp ðɪs sɔːs kənˈteɪnz ˈpiːnʌts ænd ˈʃelfɪʃ/",
              pronunciationTip:
                "Đọc rõ /z/ cuối 'contains' và /s/ cuối 'peanuts'; 'shellfish' = tôm, cua, sò, ốc.",
              register: "polite",
              chunks: ["Just a heads-up:", "this sauce contains", "peanuts and shellfish."],
              cloze: {
                target: "contains",
                distractors: ["includes inside", "keeps", "holds"],
                explain: "Báo thành phần gây dị ứng luôn dùng động từ chuẩn 'contains' (chứa).",
              },
            },
            {
              en: "We can easily leave out the fish sauce to make it vegan.",
              vi: "Bếp có thể dễ dàng bỏ nước mắm ra để làm thành món thuần chay ạ.",
              ipa: "/wiː kæn ˈiːzəli liːv aʊt ðə fɪʃ sɔːs tə meɪk ɪt ˈviːɡən/",
              pronunciationTip: "Nối 'leave_out' và đọc 'vegan' là /ˈviːɡən/ (với âm /iː/).",
              register: "polite",
              chunks: ["We can easily leave out", "the fish sauce", "to make it vegan."],
              cloze: {
                target: "leave out",
                distractors: ["throw off", "drop away", "put out"],
                explain:
                  "'leave out an ingredient' = bỏ nguyên liệu đó ra khỏi món ăn theo yêu cầu khách.",
              },
              vietlish: {
                wrong: "We can delete fish sauce for vegetarian.",
                why: "Không nói 'delete' với nguyên liệu nấu ăn (dùng 'leave out'). Khách vegetarian lẫn vegan đều không dùng nước mắm.",
              },
            },
            {
              en: "Let me double-check with the chef to be 100% sure.",
              vi: "Để mình xác nhận kỹ lại với bếp trưởng cho chắc chắn 100% nhé.",
              ipa: "/let miː ˌdʌbəlˈtʃek wɪð ðə ʃef tə biː wʌn ˈhʌndrəd pərˈsent ʃʊr/",
              pronunciationTip: "Đọc 'chef' là /ʃef/ (âm /ʃ/, không đọc 'chép').",
              register: "polite",
              chunks: ["Let me double-check", "with the chef", "to be 100% sure."],
              cloze: {
                target: "double-check",
                distractors: ["two-check", "re-see", "check double"],
                explain:
                  "'double-check with the chef' = kiểm tra kỹ lại lần hai với bếp — cực kỳ tạo niềm tin.",
              },
            },
            {
              en: "Our rice noodles are naturally gluten-free.",
              vi: "Bánh phở/bún gạo bên mình tự nhiên đã không chứa gluten rồi ạ.",
              ipa: "/ˈaʊər raɪs ˈnuːdəlz ɑːr ˈnætʃrəli ˌɡluːtənˈfriː/",
              pronunciationTip: "Nhấn âm 1 'GLU-ten' (/ˈɡluːtən/) và đọc rõ /z/ cuối 'noodles'.",
              register: "polite",
              chunks: ["Our rice noodles", "are naturally", "gluten-free."],
              cloze: {
                target: "gluten-free",
                distractors: ["no-gluten", "zero-flour", "wheatless"],
                explain:
                  "Thuật ngữ chuẩn trên mọi thực đơn quốc tế cho món không gluten là 'gluten-free'.",
              },
            },
          ],
          dialogue: {
            context: "Khách bị dị ứng đậu phộng nghiêm trọng và bạn đi cùng ăn thuần chay (vegan).",
            speakers: { A: "Khách hàng", B: "Nhân viên phục vụ" },
            you: "B",
            gist: {
              q: "Nhân viên phục vụ xử lý yêu cầu dị ứng và ăn chay của bàn này ra sao?",
              options: [
                "Đoán đại là món không có đậu phộng mà không hỏi bếp",
                "Báo trước nước sốt có đậu phộng, đề xuất bỏ nước mắm làm bản vegan và xác nhận kỹ với bếp trưởng",
                "Khuyên khách chỉ nên uống trà",
              ],
              answer: 1,
            },
            lines: [
              [
                "B",
                "Before I put your order in, does anyone at the table have any food allergies or dietary restrictions?",
                "Trước khi gửi order vào bếp, bàn mình có ai dị ứng thực phẩm hay ăn kiêng gì không ạ?",
              ],
              [
                "A",
                "Yes! I have a severe peanut allergy, and my friend here is vegan.",
                "Có ạ! Mình dị ứng đậu phộng nặng, còn bạn mình ăn thuần chay.",
              ],
              [
                "B",
                "Thank you for telling me! Just a heads-up: our spring roll sauce contains peanuts, so we'll serve yours with a safe soy-lime dip instead.",
                "Cảm ơn bạn đã báo! Mình lưu ý trước là sốt cuốn có đậu phộng, nên bên mình sẽ đổi sang sốt chanh xì dầu an toàn cho bạn nhé.",
              ],
              [
                "A",
                "What about the stir-fried noodles for my vegan friend?",
                "Còn món mì xào cho bạn mình ăn thuần chay thì sao?",
              ],
              [
                "B",
                "We can easily leave out the fish sauce and egg to make it vegan. Let me double-check with the chef to be 100% sure.",
                "Bếp có thể bỏ nước mắm và trứng để làm bản thuần chay. Để mình xác nhận kỹ với bếp trưởng cho chắc 100% nhé.",
              ],
              [
                "A",
                "We really appreciate how careful you are!",
                "Chúng mình thực sự đánh giá cao sự cẩn thận của bạn!",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 2,
                distractors: [
                  {
                    text: "Don't worry, just take out the peanuts with your fork.",
                    whyWrong:
                      "Cực kỳ nguy hiểm với khách dị ứng nặng — luôn báo rõ 'contains peanuts' và đổi sốt an toàn riêng!",
                  },
                  {
                    text: "How would you like your steak cooked?",
                    whyWrong: "Cần phản hồi ngay về dị ứng đậu phộng của khách.",
                  },
                ],
              },
              {
                lineIndex: 4,
                distractors: [
                  {
                    text: "We can delete fish sauce, maybe okay.",
                    whyWrong:
                      "Không dùng 'delete' và tuyệt đối không đoán 'maybe' — dùng 'leave out' và 'double-check with the chef'.",
                  },
                  {
                    text: "Would you prefer indoor seating?",
                    whyWrong: "Đang xử lý yêu cầu món thuần chay cho khách.",
                  },
                ],
              },
            ],
          },
          tip: "Trong ẩm thực Việt Nam, nước mắm (fish sauce) và ruốc tôm ẩn trong rất nhiều món — luôn chủ động báo cho khách ăn chay, thuần chay hoặc dị ứng cá, tôm.",
          aiMission: {
            scenario:
              "Sona là khách nước ngoài dị ứng hải sản và đi cùng người ăn không gluten; bạn tư vấn an toàn và xác nhận với bếp.",
            checklist: [
              "Hỏi dị ứng/ăn kiêng ('food allergies or dietary restrictions')",
              "Cảnh báo thành phần ('contains shellfish') hoặc đề xuất bỏ nguyên liệu ('leave out…')",
              "Cam kết kiểm tra kỹ với bếp ('double-check with the chef')",
            ],
            openingEn:
              "Hi, I'm allergic to shrimp and my partner needs gluten-free dishes. What's safe for us to order?",
            openingVi:
              "Chào bạn, mình bị dị ứng tôm còn bạn đồng hành cần món không gluten. Món nào an toàn để tụi mình gọi?",
          },
        },
        {
          id: "fnb-u2-l2",
          kind: "standard",
          title: "Handling sold-out items & hiccups",
          titleVi: "Báo hết món, trễ món & xử lý phàn nàn bàn ăn",
          goal: "Báo hết món khéo léo kèm món thay thế tương đương và xử lý món nguội/trễ đầy thiện chí.",
          level: "B1",
          minutes: 10,
          grammarId: "hedging-politeness",
          microGrammar: {
            title: "Báo hết món không làm khách hụt hẫng: 'Hết A → Gợi ý ngay B tương tự'",
            rule: "Đừng chỉ nói 'No more salmon!'. Hãy nói 'I'm so sorry, we've just run out of the salmon, may I suggest our grilled sea bass instead — it's just as popular!'.",
            example:
              "I'm afraid we've just run out of the tiramisu, but our mango sticky rice is freshly made.",
          },
          phrases: [
            {
              en: "I'm afraid we've just run out of the grilled salmon.",
              vi: "Rất tiếc bên mình vừa mới hết món cá hồi nướng mất rồi ạ.",
              ipa: "/aɪm əˈfreɪd wiːv dʒʌst rʌn aʊt əv ðə ɡrɪld ˈsæmən/",
              pronunciationTip:
                "Chữ 'l' trong 'salmon' CÂM hoàn toàn → đọc /ˈsæmən/ (không đọc 'san-mơn').",
              register: "polite",
              chunks: ["I'm afraid we've just", "run out of", "the grilled salmon."],
              cloze: {
                target: "run out of",
                distractors: ["finish up", "over with", "empty of"],
                explain: "'run out of something' = vừa bán hết món gì (tự nhiên hơn 'finished').",
              },
              vietlish: {
                wrong: "Sorry, grilled salmon is finished already.",
                why: "Món ăn bán hết dùng 'we've just run out of…' hoặc 'sold out', không dùng 'is finished'.",
              },
            },
            {
              en: "May I suggest our seared sea bass instead? It has a similar flavor.",
              vi: "Mình gợi ý đổi sang món cá chẽm áp chảo nhé? Hương vị cũng tương tự rất ngon ạ.",
              ipa: "/meɪ aɪ səˈdʒest ˈaʊər sɪrd siː bæs ɪnˈsted ɪt hæz ə ˈsɪmələr ˈfleɪvər/",
              pronunciationTip:
                "Nhấn âm 2 'sug-GEST' và đọc 'bass' (cá) là /bæs/ (khác 'bass' âm nhạc /beɪs/).",
              register: "polite",
              chunks: ["May I suggest", "our seared sea bass instead?", "It has a similar flavor."],
              cloze: {
                target: "instead",
                distractors: ["replace", "change", "other"],
                explain: "Đặt 'instead' ở cuối câu để gợi ý món thay thế cực lịch sự.",
              },
            },
            {
              en: "So sorry for the delay — let me check on your order with the kitchen right now.",
              vi: "Rất xin lỗi vì món ra hơi chậm — để mình vào bếp kiểm tra ngay cho bàn mình nhé.",
              ipa: "/soʊ ˈsɑːri fɔːr ðə dɪˈleɪ let miː tʃek ɑːn jʊr ˈɔːrdər wɪð ðə ˈkɪtʃən raɪt naʊ/",
              pronunciationTip: "Nhấn âm 2 'de-LAY' và nối 'check_on'.",
              register: "polite",
              chunks: [
                "So sorry for the delay —",
                "let me check on your order",
                "with the kitchen right now.",
              ],
              cloze: {
                target: "check on",
                distractors: ["look for", "ask to", "look on"],
                explain: "'check on your order' = kiểm tra xem món của khách đang làm tới đâu rồi.",
              },
            },
            {
              en: "Let me take this back and have the kitchen remake it fresh for you.",
              vi: "Để mình mang món này vào nhờ bếp làm lại phần mới nóng hổi cho bạn ngay nhé.",
              ipa: "/let miː teɪk ðɪs bæk ænd hæv ðə ˈkɪtʃən ˌriːˈmeɪk ɪt freʃ fɔːr juː/",
              pronunciationTip:
                "Đọc rõ /k/ cuối 'back' và nhấn 're-MAKE' để thể hiện tinh thần xử lý ngay.",
              register: "polite",
              chunks: ["Let me take this back", "and have the kitchen", "remake it fresh for you."],
              cloze: {
                target: "remake",
                distractors: ["re-cook again", "do new", "make back"],
                explain: "'have the kitchen remake it' = nhờ bếp làm lại món mới hoàn toàn.",
              },
            },
            {
              en: "Please enjoy this dessert on the house to make up for the wait.",
              vi: "Mời quý khách dùng món tráng miệng này miễn phí để nhà hàng bù lại thời gian chờ nhé.",
              ipa: "/pliːz ɪnˈdʒɔɪ ðɪs dɪˈzɜːrt ɑːn ðə haʊs tə meɪk ʌp fɔːr ðə weɪt/",
              pronunciationTip:
                "Phân biệt 'dessert' (tráng miệng: /dɪˈzɜːrt/, nhấn âm 2) với 'desert' (sa mạc: /ˈdezərt/, nhấn âm 1)!",
              register: "polite",
              chunks: ["Please enjoy this dessert", "on the house", "to make up for the wait."],
              cloze: {
                target: "on the house",
                distractors: ["in the house", "from the shop", "free by us"],
                explain: "Thành ngữ vàng ngành F&B: 'on the house' = quán mời miễn phí!",
              },
            },
          ],
          dialogue: {
            context: "Khách phàn nàn món súp ra hơi chậm và bị nguội.",
            speakers: { A: "Khách hàng", B: "Quản lý / Phục vụ" },
            you: "B",
            gist: {
              q: "Nhân viên đã làm gì để biến sự cố thành trải nghiệm tích cực?",
              options: [
                "Giải thích là hôm nay quán đông nên khách thông cảm ăn tạm",
                "Xin lỗi chân thành, nhờ bếp làm lại tô mới nóng hổi và mời món tráng miệng miễn phí",
                "Hủy luôn toàn bộ bàn ăn của khách",
              ],
              answer: 1,
            },
            lines: [
              [
                "A",
                "Excuse me, we waited thirty minutes for this soup and it arrived lukewarm.",
                "Bạn ơi, tụi mình đợi 30 phút cho tô súp này mà mang ra lại hơi nguội rồi.",
              ],
              [
                "B",
                "So sorry for the delay and that it's not piping hot! Let me take this back and have the kitchen remake it fresh for you right away.",
                "Rất xin lỗi vì món ra trễ lại không nóng hổi! Để mình mang vào nhờ bếp làm lại tô mới nóng ngay lập tức nhé.",
              ],
              ["A", "Thanks, we'd really appreciate that.", "Cảm ơn bạn, vậy thì tốt quá."],
              [
                "B",
                "Here is your fresh, steaming bowl — and please enjoy this mango dessert on the house to make up for the wait.",
                "Tô súp nóng hổi mới làm của bạn đây ạ — và mời bàn mình dùng món tráng miệng xoài quán tặng để bù lại thời gian chờ nhé.",
              ],
              [
                "A",
                "Oh, you didn't have to do that! It tastes amazing now.",
                "Ồ chu đáo quá! Giờ ngon tuyệt luôn.",
              ],
              [
                "B",
                "I'm so glad to hear that. Let me know if you need anything else!",
                "Nghe vậy mình mừng quá. Cần thêm gì bạn cứ gọi mình nhé!",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 1,
                distractors: [
                  {
                    text: "Sorry, kitchen very busy today so soup cold.",
                    whyWrong:
                      "Đừng đổ lỗi do quán đông — hãy chủ động xin lỗi và làm lại tô mới ngay.",
                  },
                  {
                    text: "Is that for here or to go?",
                    whyWrong: "Khách đang ăn tại bàn và phàn nàn món bị nguội.",
                  },
                ],
              },
              {
                lineIndex: 3,
                distractors: [
                  {
                    text: "Enjoy this desert free by us.",
                    whyWrong:
                      "Sai chính tả 'desert' (sa mạc → đúng là 'dessert') và dùng thành ngữ chuẩn 'on the house'.",
                  },
                  {
                    text: "I'm afraid we've just run out of soup.",
                    whyWrong: "Đang mang tô súp mới nóng ra kèm món tặng xin lỗi cho khách.",
                  },
                ],
              },
            ],
          },
          tip: "Hai chữ dễ đọc nhầm trong nhà hàng: 'salmon' (/ˈsæmən/, câm chữ L) và 'dessert' (/dɪˈzɜːrt/, nhấn âm 2, 2 chữ S).",
          aiMission: {
            scenario:
              "Sona là khách bị báo hết món yêu thích hoặc nhận món hơi nguội; bạn xử lý cực khéo để khách hài lòng.",
            checklist: [
              "Báo hết món khéo ('run out of…') hoặc xin lỗi làm lại mới ('remake it fresh')",
              "Đề xuất món thay thế hấp dẫn ('May I suggest… instead?')",
              "Mời món/đồ uống thiện chí ('on the house')",
            ],
            openingEn: "Hi, I ordered the grilled salmon 25 minutes ago — is it almost ready?",
            openingVi: "Bạn ơi, mình gọi cá hồi nướng 25 phút trước rồi — sắp xong chưa vậy?",
          },
        },
        {
          id: "fnb-u2-l3",
          kind: "checkpoint",
          title: "Billing, splitting & warm farewell",
          titleVi: "Thử thách: Thanh toán, tách bill & tiễn khách",
          goal: "Hỏi gói đồ mang về, tách hóa đơn cho nhóm khách gọn gàng và tiễn khách tạo ấn tượng tốt đẹp.",
          level: "A2",
          minutes: 10,
          grammarId: "linking-contrast",
          microGrammar: {
            title: "Xử lý tách hóa đơn nhóm chuẩn nhà hàng quốc tế",
            rule: "Thay vì lúng túng khi nhóm đông đòi chia tiền, chủ động hỏi trước: 'Would you like it all on one check, or would you like to split the bill?' (Anh-Mỹ hay dùng 'check', Anh-Anh dùng 'bill').",
            example: "Would you like to pay together or split the bill evenly?",
          },
          phrases: [
            {
              en: "How was everything tonight? Can I get you a box for the leftovers?",
              vi: "Bữa ăn tối nay mọi thứ ổn chứ ạ? Mình lấy hộp gói phần còn lại mang về cho quý khách nhé?",
              ipa: "/haʊ wəz ˈevriθɪŋ təˈnaɪt kæn aɪ ɡet juː ə bɑːks fɔːr ðə ˈleftoʊvərz/",
              pronunciationTip: "Nhấn âm 1 'LEFT-overs' (/ˈleftoʊvərz/) và đọc rõ /z/ cuối.",
              register: "polite",
              chunks: ["How was everything tonight?", "Can I get you a box", "for the leftovers?"],
              cloze: {
                target: "leftovers",
                distractors: ["rest food", "remain eat", "spare dishes"],
                explain: "Đồ ăn còn thừa muốn gói mang về gọi tự nhiên là 'leftovers'.",
              },
              vietlish: {
                wrong: "Do you want pack the rest food go home?",
                why: "Dùng câu hỏi chuẩn lịch sự: 'Can I get you a box for the leftovers?'.",
              },
            },
            {
              en: "Would you like it together or would you like to split the bill?",
              vi: "Quý khách muốn thanh toán chung hay tách hóa đơn ạ?",
              ipa: "/wʊd juː laɪk ɪt təˈɡeðər ɔːr wʊd juː laɪk tə splɪt ðə bɪl/",
              pronunciationTip: "Bật rõ cụm phụ âm đầu /spl/ ở 'split' (/splɪt/).",
              register: "polite",
              chunks: ["Would you like it together", "or would you like to", "split the bill?"],
              cloze: {
                target: "split the bill",
                distractors: ["cut the bill", "divide money", "break check"],
                explain: "Chia/tách hóa đơn dùng collocation cố định 'split the bill'.",
              },
            },
            {
              en: "Here is your check — whenever you're ready, no rush at all.",
              vi: "Hóa đơn của quý khách đây ạ — lúc nào tiện thanh toán cũng được, không vội đâu ạ.",
              ipa: "/hɪr ɪz jʊr tʃek wenˈevər jʊr ˈredi noʊ rʌʃ æt ɔːl/",
              pronunciationTip: "Nối 'at_all' (/æt-ɔːl/) với giọng thả lỏng thân thiện.",
              register: "polite",
              chunks: ["Here is your check —", "whenever you're ready,", "no rush at all."],
              cloze: {
                target: "no rush",
                distractors: ["no fast", "not hurry", "slowly"],
                explain:
                  "'no rush at all' = cứ từ từ không vội — cử chỉ cực tinh tế khi đặt hóa đơn xuống bàn.",
              },
            },
            {
              en: "Would you like your receipt printed or sent by email?",
              vi: "Quý khách muốn in hóa đơn giấy hay gửi qua email ạ?",
              ipa: "/wʊd juː laɪk jʊr rɪˈsiːt ˈprɪntɪd ɔːr sent baɪ ˈiːmeɪl/",
              pronunciationTip: "Nhớ 'receipt' có âm /p/ câm → /rɪˈsiːt/.",
              register: "polite",
              chunks: ["Would you like your receipt", "printed", "or sent by email?"],
              cloze: {
                target: "printed",
                distractors: ["papered", "written", "typed"],
                explain: "Hóa đơn in giấy gọi là 'a printed receipt'.",
              },
            },
            {
              en: "Thank you for dining with us — we hope to see you again soon!",
              vi: "Cảm ơn quý khách đã dùng bữa tại nhà hàng — hẹn sớm gặp lại quý khách!",
              ipa: "/θæŋk juː fɔːr ˈdaɪnɪŋ wɪð ʌs wiː hoʊp tə siː juː əˈɡen suːn/",
              pronunciationTip: "Đọc 'dining' (/ˈdaɪnɪŋ/) với âm /aɪ/ rõ và nối 'with_us'.",
              register: "formal",
              chunks: ["Thank you for dining with us —", "we hope to see you", "again soon!"],
              cloze: {
                target: "dining with us",
                distractors: ["eating at here", "coming food", "meal with us"],
                explain: "Lời tiễn khách chuẩn nhà hàng cao cấp: 'Thank you for dining with us'.",
              },
            },
          ],
          dialogue: {
            context: "Nhóm khách vừa ăn xong, muốn gói đồ thừa và chia đôi hóa đơn.",
            speakers: { A: "Nhân viên phục vụ", B: "Khách hàng" },
            you: "A",
            gist: {
              q: "Nhóm khách yêu cầu nhân viên giúp 2 việc gì lúc cuối bữa?",
              options: [
                "Gọi thêm 2 món chính và đổi sang bàn ngoài trời",
                "Lấy hộp gói đồ thừa mang về và tách hóa đơn làm đôi để trả thẻ",
                "Xuất hóa đơn công ty qua đường bưu điện",
              ],
              answer: 1,
            },
            lines: [
              [
                "A",
                "How was everything tonight? Can I get you a box for the leftovers?",
                "Bữa ăn tối nay mọi thứ ngon miệng chứ ạ? Mình lấy hộp gói đồ ăn còn lại nhé?",
              ],
              [
                "B",
                "Everything was fantastic! Yes, a box for the noodles would be great, and could we get the bill?",
                "Mọi thứ tuyệt vời! Cho mình một hộp đựng mì và tính tiền luôn nhé?",
              ],
              [
                "A",
                "Of course! Would you like it together or would you like to split the bill?",
                "Dạ được ngay ạ! Quý khách muốn thanh toán chung hay tách hóa đơn ạ?",
              ],
              [
                "B",
                "Could we split it evenly on two cards?",
                "Chia đôi đều cho hai thẻ được không bạn?",
              ],
              [
                "A",
                "No problem at all. Here are your checks — whenever you're ready, no rush at all.",
                "Dạ không vấn đề gì. Hóa đơn của quý khách đây — cứ từ từ không vội đâu ạ.",
              ],
              [
                "A",
                "All set! Thank you for dining with us — we hope to see you again soon!",
                "Đã xong ạ! Cảm ơn quý khách đã dùng bữa — hẹn sớm gặp lại quý khách!",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 0,
                distractors: [
                  {
                    text: "Do you want pack the rest food go home?",
                    whyWrong: "Lỗi Vietlish — hãy nói 'Can I get you a box for the leftovers?'.",
                  },
                  {
                    text: "Good evening, do you have a reservation?",
                    whyWrong: "Khách đã dùng bữa xong và chuẩn bị thanh toán.",
                  },
                ],
              },
              {
                lineIndex: 2,
                distractors: [
                  {
                    text: "Pay together or cut the bill?",
                    whyWrong:
                      "Cụm đúng để tách hóa đơn là 'split the bill', không dùng 'cut the bill'.",
                  },
                  {
                    text: "Our signature dish is beef pho.",
                    whyWrong: "Khách đang yêu cầu tính tiền rồi.",
                  },
                ],
              },
            ],
          },
          tip: "Khi đặt hóa đơn xuống bàn, thêm 4 chữ 'no rush at all' khiến khách quốc tế cảm thấy cực kỳ thoải mái chứ không bị giục đứng dậy.",
          aiMission: {
            scenario:
              "Sona và bạn vừa ăn xong tại nhà hàng của bạn; bạn hỏi thăm, gói đồ thừa, tách bill và tiễn khách 5 sao.",
            checklist: [
              "Hỏi thăm bữa ăn & hỏi gói đồ thừa ('box for the leftovers')",
              "Hỏi thanh toán chung hay tách bill ('split the bill')",
              "Tiễn khách ấm áp ('Thank you for dining with us')",
            ],
            openingEn:
              "That meal was incredible! We're stuffed, so we'd love to take the rest home and settle up.",
            openingVi:
              "Bữa ăn tuyệt đỉnh luôn! Tụi mình no quá rồi nên muốn gói phần còn lại mang về và thanh toán nhé.",
          },
        },
      ],
    },
  ],
};
