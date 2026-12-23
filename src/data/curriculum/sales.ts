import type { Track } from "./types";

/**
 * Bán hàng & CSKH (Sales, Retail & Customer Care), A2 → B1.
 * Covers greeting & discovery, pitching value, handling price objections,
 * de-escalating complaints, returns/refunds, and omnichannel after-sales care.
 */
export const salesTrack: Track = {
  id: "sales",
  kind: "domain",
  title: "Bán hàng & CSKH",
  subtitle: "Sales, retail, call center & chủ shop",
  desc: "6 bài thực chiến cho nhân viên kinh doanh, bán lẻ và chăm sóc khách hàng: mở lời tinh tế, khai thác nhu cầu, thuyết phục theo lợi ích, hạ nhiệt phàn nàn, xử lý đổi trả và giữ chân khách quốc tế.",
  icon: "ShoppingBag",
  levels: "A2 → B1",
  audience:
    "Nhân viên bán hàng, tư vấn viên, CSKH, call center và chủ doanh nghiệp bán hàng cho khách nước ngoài.",
  status: "available",
  units: [
    {
      id: "sales-u1",
      title: "Khai thác nhu cầu, Tư vấn & Chốt đơn",
      desc: "Mở lời dễ chịu, biến tính năng thành lợi ích và xử lý băn khoăn về giá đầy tự tin.",
      lessons: [
        {
          id: "sales-u1-l1",
          kind: "standard",
          title: "Warm welcome & needs discovery",
          titleVi: "Chào đón & khai thác nhu cầu khách",
          goal: "Chào khách thân thiện không gây áp lực và đặt câu hỏi mở để hiểu đúng nhu cầu mua.",
          level: "A2",
          minutes: 10,
          grammarId: "question-formation",
          microGrammar: {
            title: "Đừng hỏi 'What do you want?' — nghe quá sỗ sàng!",
            rule: "Trong bán lẻ và tư vấn quốc tế, câu hỏi mở chuẩn là 'Are you looking for anything in particular?' hoặc 'What brings you in today?'. Nếu khách chỉ xem qua, tôn trọng họ bằng 'Take your time!'.",
            example: "Welcome in! Are you looking for anything in particular today?",
          },
          phrases: [
            {
              en: "Welcome in! Are you looking for anything in particular?",
              vi: "Chào mừng bạn ghé thăm! Bạn đang tìm món gì cụ thể không ạ?",
              ipa: "/ˈwelkəm ɪn ɑːr juː ˈlʊkɪŋ fɔːr ˈeniθɪŋ ɪn pərˈtɪkjələr/",
              pronunciationTip: "Nối 'Welcome_in' và nhấn âm 2 'par-TI-cular' (/pərˈtɪkjələr/).",
              register: "polite",
              chunks: ["Welcome in!", "Are you looking for", "anything in particular?"],
              cloze: {
                target: "in particular",
                distractors: ["in special", "for specific", "on detail"],
                explain:
                  "'anything in particular' = món gì cụ thể không — câu mở lời chuẩn retail quốc tế.",
              },
              vietlish: {
                wrong: "Hello, what do you want to buy today?",
                why: "'What do you want?' nghe như chất vấn; dùng 'Are you looking for anything in particular?' tinh tế hơn hẳn.",
              },
            },
            {
              en: "Feel free to browse — I'm right here if you need a hand.",
              vi: "Bạn cứ thoải mái xem nhé — mình ở ngay đây nếu bạn cần hỗ trợ.",
              ipa: "/fiːl friː tə braʊz aɪm raɪt hɪr ɪf juː niːd ə hænd/",
              pronunciationTip: "Đọc rõ âm /z/ cuối 'browse' (/braʊz/) và nối 'need_a_hand'.",
              register: "polite",
              chunks: ["Feel free to browse —", "I'm right here", "if you need a hand."],
              cloze: {
                target: "browse",
                distractors: ["watch", "see around", "view"],
                explain: "Xem lướt hàng hóa trong cửa hàng gọi chuẩn là 'browse'.",
              },
            },
            {
              en: "Who are you shopping for today?",
              vi: "Hôm nay bạn mua cho bản thân hay tặng ai ạ?",
              ipa: "/huː ɑːr juː ˈʃɒpɪŋ fɔːr təˈdeɪ/",
              pronunciationTip:
                "Nhấn nhẹ vào 'WHO' và 'SHOP-ping' để thể hiện sự quan tâm tự nhiên.",
              register: "casual",
              chunks: ["Who are you", "shopping for", "today?"],
              cloze: {
                target: "shopping for",
                distractors: ["buying to", "finding of", "taking for"],
                explain: "'shop for someone' = đi mua đồ cho ai đó.",
              },
            },
            {
              en: "Do you have a preferred style or budget in mind?",
              vi: "Bạn có phong cách hay mức ngân sách dự kiến nào trong đầu chưa?",
              ipa: "/duː juː hæv ə prɪˈfɜːrd staɪl ɔːr ˈbʌdʒɪt ɪn maɪnd/",
              pronunciationTip: "Nhấn âm 2 'pre-FERRED' và âm 1 'BUD-get' (/ˈbʌdʒɪt/).",
              register: "polite",
              chunks: ["Do you have", "a preferred style", "or budget in mind?"],
              cloze: {
                target: "in mind",
                distractors: ["in head", "in brain", "on think"],
                explain: "'have something in mind' = có sẵn ý định/mức dự kiến trong đầu.",
              },
              pattern: {
                template: "Do you have a preferred [color/size/budget] in mind?",
                examples: [
                  "Do you have a preferred color or size in mind?",
                  "Do you have a rough budget in mind?",
                ],
              },
            },
            {
              en: "Let me show you a couple of great options.",
              vi: "Để mình giới thiệu cho bạn vài lựa chọn rất ổn nhé.",
              ipa: "/let miː ʃoʊ juː ə ˈkʌpəl əv ɡreɪt ˈɒpʃənz/",
              pronunciationTip:
                "Đọc mượt 'a couple of' (/ə ˈkʌpəl əv/) và bật rõ /z/ cuối 'options'.",
              register: "polite",
              chunks: ["Let me show you", "a couple of", "great options."],
              cloze: {
                target: "a couple of",
                distractors: ["a pair with", "two kind of", "some few"],
                explain:
                  "'a couple of + danh từ số nhiều' = một vài (nghe thân thiện, tự nhiên khi tư vấn).",
              },
            },
          ],
          dialogue: {
            context: "Khách nước ngoài bước vào cửa hàng tìm mua quà tặng.",
            speakers: { A: "Nhân viên bán hàng", B: "Khách hàng" },
            you: "A",
            gist: {
              q: "Khách hàng đang muốn mua món đồ như thế nào?",
              options: [
                "Một chiếc vali du lịch cỡ lớn không giới hạn giá",
                "Một chiếc túi quà tặng bạn trong mức ngân sách dưới 80 đô",
                "Chỉ hỏi đường ra trạm xe buýt",
              ],
              answer: 1,
            },
            lines: [
              [
                "A",
                "Welcome in! Are you looking for anything in particular today?",
                "Chào mừng bạn ghé cửa hàng! Hôm nay bạn đang tìm món gì cụ thể không ạ?",
              ],
              [
                "B",
                "I'm looking for a gift for my sister, maybe a small bag.",
                "Mình đang tìm quà tặng em gái, chắc một chiếc túi nhỏ.",
              ],
              [
                "A",
                "Lovely! Do you have a preferred style or budget in mind?",
                "Tuyệt quá! Bạn có kiểu dáng yêu thích hay ngân sách dự kiến nào không?",
              ],
              [
                "B",
                "Something minimalist and under eighty dollars.",
                "Kiểu tối giản một chút và dưới 80 đô nhé.",
              ],
              [
                "A",
                "Let me show you a couple of great options right over here. Feel free to browse and try them on.",
                "Để mình đưa bạn xem vài mẫu rất đẹp ngay bên này. Bạn cứ thoải mái xem và đeo thử nhé.",
              ],
              [
                "B",
                "Thanks, this beige one looks super cute!",
                "Cảm ơn bạn, chiếc màu be này xinh quá!",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 0,
                distractors: [
                  {
                    text: "What do you want to buy?",
                    whyWrong:
                      "Nghe quá thẳng thừng; hãy mở lời lịch sự 'Are you looking for anything in particular?'.",
                  },
                  {
                    text: "We don't accept refunds here.",
                    whyWrong: "Khách vừa bước vào cửa hàng, không nên nói chuyện hoàn tiền ngay.",
                  },
                ],
              },
              {
                lineIndex: 2,
                distractors: [
                  {
                    text: "How much money do you have in your head?",
                    whyWrong:
                      "Hỏi thẳng 'How much money do you have' rất bất lịch sự; dùng 'budget in mind'.",
                  },
                  {
                    text: "Would you like to pay by cash?",
                    whyWrong: "Khách chưa chọn được sản phẩm nào cả.",
                  },
                ],
              },
            ],
          },
          tip: "Luôn hỏi 'budget in mind' thay vì 'how much money you have' — khách hàng quốc tế sẽ đánh giá cực cao sự tinh tế của bạn.",
          aiMission: {
            scenario:
              "Sona là khách nước ngoài ghé shop tìm quà; bạn là nhân viên bán hàng chào đón và khai thác nhu cầu.",
            checklist: [
              "Chào đón bằng 'Welcome in! Are you looking for anything in particular?'",
              "Hỏi kiểu dáng/ngân sách dự kiến ('preferred style or budget in mind')",
              "Gợi ý xem thử ('a couple of great options' / 'Feel free to browse')",
            ],
            openingEn: "Hi, I'm just having a quick look around for a birthday gift.",
            openingVi: "Chào bạn, mình đang xem qua một chút để tìm quà sinh nhật.",
          },
        },
        {
          id: "sales-u1-l2",
          kind: "standard",
          title: "Pitching features & benefits",
          titleVi: "Giới thiệu tính năng & lợi ích sản phẩm",
          goal: "Chuyển thông số sản phẩm thành lợi ích thực tế và so sánh hai lựa chọn thuyết phục.",
          level: "B1",
          minutes: 10,
          grammarId: "comparison",
          microGrammar: {
            title: "Công thức bán hàng 'Feature → So you can (Benefit)'",
            rule: "Khách mua lợi ích, không mua thông số khô khan. Luôn nối tính năng bằng 'which means…' hoặc 'so you can…' để chốt giá trị thật.",
            example:
              "It's lightweight and waterproof, which means you can carry it anywhere in any weather.",
          },
          phrases: [
            {
              en: "This is one of our bestsellers for a reason.",
              vi: "Đây là một trong những mẫu bán chạy nhất bên mình, hoàn toàn có lý do đấy.",
              ipa: "/ðɪs ɪz wʌn əv ˈaʊər ˌbestˈselərz fɔːr ə ˈriːzən/",
              pronunciationTip:
                "Đọc rõ /z/ cuối 'bestsellers' (sau 'one of our' luôn là danh từ số nhiều).",
              register: "neutral",
              chunks: ["This is one of", "our bestsellers", "for a reason."],
              cloze: {
                target: "bestsellers",
                distractors: ["best-buy", "hot-sells", "top-buying"],
                explain:
                  "Sản phẩm bán chạy nhất dùng từ chuẩn 'bestseller' (số nhiều: 'bestsellers').",
              },
            },
            {
              en: "It's lightweight yet durable, so it's ideal for daily use.",
              vi: "Nó vừa nhẹ vừa bền nên cực kỳ lý tưởng để dùng hằng ngày.",
              ipa: "/ɪts ˈlaɪtweɪt jet ˈdjʊrəbəl soʊ ɪts aɪˈdiːəl fɔːr ˈdeɪli juːs/",
              pronunciationTip:
                "Âm 'gh' trong 'lightweight' câm; nhấn âm 1 'DU-rable' (/ˈdjʊrəbəl/).",
              register: "polite",
              chunks: ["It's lightweight yet durable,", "so it's ideal", "for daily use."],
              cloze: {
                target: "durable",
                distractors: ["stronger", "hardly", "longing"],
                explain: "Tính từ chuẩn miêu tả sản phẩm bền bỉ theo thời gian là 'durable'.",
              },
              vietlish: {
                wrong: "It is very light and use very long time.",
                why: "Dùng tính từ gọn đẹp 'lightweight yet durable' chuyên nghiệp hơn dịch thẳng từng từ.",
              },
            },
            {
              en: "Compared to the standard model, the Pro version lasts twice as long.",
              vi: "So với bản tiêu chuẩn, bản Pro dùng bền lâu gấp đôi.",
              ipa: "/kəmˈperd tə ðə ˈstændərd ˈmɒdəl ðə proʊ ˈvɜːrʒən læsts twaɪs æz lɒŋ/",
              pronunciationTip: "Đọc rõ /s/ cuối 'lasts' (/læsts/) và nhấn vào 'TWICE'.",
              register: "polite",
              chunks: [
                "Compared to the standard model,",
                "the Pro version",
                "lasts twice as long.",
              ],
              cloze: {
                target: "twice as long",
                distractors: ["two times longer", "double long", "twice longer than"],
                explain:
                  "Cấu trúc so sánh gấp đôi chuẩn ngữ pháp: 'twice as + tính/trạng từ + as' (hoặc 'twice as long').",
              },
            },
            {
              en: "It also comes with a two-year warranty.",
              vi: "Sản phẩm còn đi kèm chế độ bảo hành hai năm nữa.",
              ipa: "/ɪt ˈɔːlsoʊ kʌmz wɪð ə tuː jɪr ˈwɒrənti/",
              pronunciationTip:
                "Nhấn âm 1 'WAR-ranty' (/ˈwɒrənti/) và nhớ 'two-year' không thêm -s khi làm tính từ ghép.",
              register: "polite",
              chunks: ["It also comes with", "a two-year", "warranty."],
              cloze: {
                target: "warranty",
                distractors: ["guaranteeing", "repairing", "insurance"],
                explain:
                  "Chế độ bảo hành sản phẩm dùng từ chuẩn 'warranty' (đi với 'come with a… warranty').",
              },
              pattern: {
                template: "It also comes with [bonus/warranty].",
                examples: [
                  "It also comes with free shipping nationwide.",
                  "It also comes with a one-year replacement warranty.",
                ],
              },
            },
            {
              en: "If you're looking for value, I'd definitely recommend this one.",
              vi: "Nếu bạn tìm sự đáng tiền thì mình rất khuyên chọn mẫu này.",
              ipa: "/ɪf jʊr ˈlʊkɪŋ fɔːr ˈvæljuː aɪd ˈdefɪnətli ˌrekəˈmend ðɪs wʌn/",
              pronunciationTip: "Nhấn âm 3 'recom-MEND' và nối 'this_one'.",
              register: "polite",
              chunks: ["If you're looking for value,", "I'd definitely recommend", "this one."],
              cloze: {
                target: "recommend",
                distractors: ["introduce", "advise you buy", "tell"],
                explain: "Gợi ý sản phẩm dùng động từ chuẩn 'recommend + danh từ'.",
              },
            },
          ],
          dialogue: {
            context: "Nhân viên tư vấn so sánh hai mẫu tai nghe cho khách nước ngoài.",
            speakers: { A: "Khách hàng", B: "Tư vấn viên" },
            you: "B",
            gist: {
              q: "Vì sao tư vấn viên khuyên khách chọn bản Pro?",
              options: [
                "Vì bản Pro rẻ nhất cửa hàng",
                "Vì pin lâu gấp đôi bản tiêu chuẩn, nhẹ bền và có bảo hành 2 năm",
                "Vì bản tiêu chuẩn đã ngừng sản xuất",
              ],
              answer: 1,
            },
            lines: [
              [
                "A",
                "What's the main difference between these two headphones?",
                "Hai mẫu tai nghe này khác nhau chính ở điểm nào vậy?",
              ],
              [
                "B",
                "Great question! Compared to the standard model, the Pro version lasts twice as long on a single charge.",
                "Câu hỏi hay lắm! So với bản tiêu chuẩn, bản Pro dùng pin lâu gấp đôi chỉ với một lần sạc.",
              ],
              [
                "A",
                "Nice! Is it comfortable for commuting every day?",
                "Hay đấy! Đeo đi làm hằng ngày có thoải mái không?",
              ],
              [
                "B",
                "Yes — this is one of our bestsellers for a reason. It's lightweight yet durable, so it's ideal for daily use.",
                "Có ạ — mẫu này bán chạy nhất có lý do cả. Rất nhẹ nhưng bền nên cực kỳ lý tưởng dùng hằng ngày.",
              ],
              ["A", "What if something goes wrong with it?", "Lỡ nó gặp trục trặc thì sao?"],
              [
                "B",
                "It also comes with a two-year warranty. If you're looking for value, I'd definitely recommend this one.",
                "Sản phẩm còn kèm bảo hành 2 năm nữa. Nếu tìm sự đáng tiền thì mình khuyên mạnh mẫu này nhé.",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 1,
                distractors: [
                  {
                    text: "The Pro is double long battery than normal.",
                    whyWrong: "Sai cấu trúc so sánh — hãy nói 'lasts twice as long'.",
                  },
                  {
                    text: "Welcome in! Feel free to browse.",
                    whyWrong: "Khách đang hỏi so sánh cụ thể hai sản phẩm.",
                  },
                ],
              },
              {
                lineIndex: 5,
                distractors: [
                  {
                    text: "It has two years repairing free.",
                    whyWrong: "Dùng cụm chuẩn 'comes with a two-year warranty'.",
                  },
                  {
                    text: "Sorry, I don't know.",
                    whyWrong: "Cần nêu chính sách bảo hành để tăng độ tin cậy cho khách.",
                  },
                ],
              },
            ],
          },
          tip: "Không thêm -s vào danh từ trong cụm tính từ ghép: nói 'a two-year warranty' (KHÔNG nói 'a two-years warranty').",
          aiMission: {
            scenario:
              "Sona đang phân vân giữa 2 gói/mẫu sản phẩm; bạn là tư vấn viên so sánh lợi ích và đề xuất lựa chọn đáng tiền nhất.",
            checklist: [
              "So sánh 2 bản dùng 'Compared to…' / 'twice as long'",
              "Nêu lợi ích thực tế dùng 'lightweight yet durable' hoặc 'ideal for daily use'",
              "Nhấn mạnh bảo hành ('comes with a… warranty') và đưa lời khuyên",
            ],
            openingEn:
              "I'm deciding between the basic model and the Pro version. Is the upgrade really worth it?",
            openingVi:
              "Mình đang phân vân giữa bản cơ bản và bản Pro. Nâng cấp có thực sự đáng tiền không?",
          },
        },
        {
          id: "sales-u1-l3",
          kind: "standard",
          title: "Handling objections & closing",
          titleVi: "Báo giá, xử lý từ chối & chốt đơn",
          goal: "Xử lý khéo léo khi khách chê đắt, đưa ưu đãi đúng lúc và chốt đơn nhẹ nhàng.",
          level: "B1",
          minutes: 10,
          grammarId: "hedging-politeness",
          microGrammar: {
            title: "Xử lý chê giá bằng kỹ thuật 'Đồng cảm → Giá trị → Phương án'",
            rule: "Đừng cãi lại khách khi họ nói 'It's expensive'. Hãy đồng cảm trước ('I totally get that'), nêu giá trị lâu dài, rồi đưa thêm lựa chọn linh hoạt hoặc ưu đãi.",
            example: "I totally understand. Since it's on promotion today, we can take 15% off.",
          },
          phrases: [
            {
              en: "I totally understand — let's see what fits your budget best.",
              vi: "Mình hoàn toàn hiểu — để xem phương án nào vừa ngân sách bạn nhất nhé.",
              ipa: "/aɪ ˈtoʊtəli ˌʌndərˈstænd lets siː wʌt fɪts jʊr ˈbʌdʒɪt best/",
              pronunciationTip: "Nhấn 'TO-tally' và bật rõ /s/ cuối 'fits'.",
              register: "polite",
              chunks: ["I totally understand —", "let's see what fits", "your budget best."],
              cloze: {
                target: "fits your budget",
                distractors: ["matches your money", "suits your wallet price", "goes your cash"],
                explain:
                  "Collocation chuẩn sales: 'fit someone's budget' = vừa với ngân sách của ai.",
              },
            },
            {
              en: "Good news: we're running a 15% discount this week.",
              vi: "Tin vui là tuần này bên mình đang có ưu đãi giảm 15%.",
              ipa: "/ɡʊd njuːz wɪr ˈrʌnɪŋ ə ˌfɪfˈtiːn pərˈsent ˈdɪskaʊnt ðɪs wiːk/",
              pronunciationTip:
                "Danh từ 'DIS-count' nhấn âm 1 (/ˈdɪskaʊnt/); đọc rõ 'fifteen' nhấn âm 2 tránh nhầm 'fifty'.",
              register: "neutral",
              chunks: ["Good news:", "we're running a 15% discount", "this week."],
              cloze: {
                target: "running",
                distractors: ["playing", "doing", "making"],
                explain:
                  "Chạy chương trình khuyến mãi dùng collocation chuẩn 'run a discount / promotion'.",
              },
              vietlish: {
                wrong: "We are doing sale off 15% this week.",
                why: "'sale off' là cách nói Vietlish — chuẩn bản xứ là 'running a 15% discount' hoặc '15% off'.",
              },
            },
            {
              en: "In the long run, it saves you money on replacements.",
              vi: "Tính về lâu dài thì nó giúp bạn tiết kiệm chi phí thay mới.",
              ipa: "/ɪn ðə lɒŋ rʌn ɪt seɪvz juː ˈmʌni ɒn rɪˈpleɪsmənts/",
              pronunciationTip: "Đọc rõ /z/ cuối 'saves' và /s/ cuối 'replacements'.",
              register: "polite",
              chunks: ["In the long run,", "it saves you money", "on replacements."],
              cloze: {
                target: "saves you money",
                distractors: ["keeps you cash", "holds your price", "cuts your pay"],
                explain:
                  "Cấu trúc 'save someone money on something' = giúp ai tiết kiệm tiền cho việc gì.",
              },
            },
            {
              en: "Would you like me to set this aside or ring it up for you?",
              vi: "Bạn muốn mình giữ riêng món này hay tính tiền luôn cho bạn ạ?",
              ipa: "/wʊd juː laɪk miː tə set ðɪs əˈsaɪd ɔːr rɪŋ ɪt ʌp fɔːr juː/",
              pronunciationTip: "Nối 'set_this_aside' và 'ring_it_up' (/rɪŋ ɪt ʌp/).",
              register: "polite",
              chunks: ["Would you like me to", "set this aside", "or ring it up for you?"],
              cloze: {
                target: "ring it up",
                distractors: ["call it up", "count it down", "pay it on"],
                explain:
                  "'ring something up' = quét mã/tính tiền tại quầy thu ngân; 'set aside' = giữ hàng hộ khách.",
              },
            },
            {
              en: "We accept card, cash, and contactless payments.",
              vi: "Bên mình nhận thanh toán thẻ, tiền mặt và chạm không tiếp xúc.",
              ipa: "/wiː əkˈsept kɑːrd kæʃ ænd ˈkɒntæktləs ˈpeɪmənts/",
              pronunciationTip: "Bật rõ /t/ cuối 'accept' và âm /ʃ/ cuối 'cash'.",
              register: "polite",
              chunks: ["We accept", "card, cash,", "and contactless payments."],
              cloze: {
                target: "contactless",
                distractors: ["touch-freeing", "no-hand", "un-touched"],
                explain:
                  "Thanh toán chạm (Apple Pay/thẻ chạm) gọi chuẩn là 'contactless payments'.",
              },
            },
          ],
          dialogue: {
            context: "Khách thích sản phẩm nhưng băn khoăn vì giá hơi cao so với dự tính.",
            speakers: { A: "Khách hàng", B: "Nhân viên bán hàng" },
            you: "B",
            gist: {
              q: "Điều gì giúp khách quyết định mua hàng ngay?",
              options: [
                "Nhân viên giảm giá xuống còn một nửa",
                "Sản phẩm bền tiết kiệm lâu dài và đang có ưu đãi giảm 15% trong tuần này",
                "Khách quyết định không mua và rời đi",
              ],
              answer: 1,
            },
            lines: [
              [
                "A",
                "I really like it, honestly, but it's a bit over my budget.",
                "Thật lòng là mình rất thích nhưng giá hơi vượt ngân sách một chút.",
              ],
              [
                "B",
                "I totally understand — let's see what fits your budget best. In the long run, it saves you money on replacements.",
                "Mình hoàn toàn hiểu — để xem phương án nào vừa ngân sách bạn nhất. Tính lâu dài mẫu này rất bền, đỡ tốn tiền thay mới.",
              ],
              [
                "A",
                "True… is there any discount available right now?",
                "Cũng đúng… hiện tại có ưu đãi nào không bạn?",
              ],
              [
                "B",
                "Good news: we're running a 15% discount this week, which brings it right within your budget.",
                "Tin vui là tuần này bên mình đang giảm 15%, giá sau giảm vừa khít ngân sách bạn luôn.",
              ],
              [
                "A",
                "Oh, that makes it much more reasonable! I'll take it.",
                "Ồ vậy thì hợp lý hơn hẳn! Mình lấy chiếc này nhé.",
              ],
              [
                "B",
                "Wonderful! Let me ring it up for you — we accept card, cash, and contactless payments.",
                "Tuyệt vời! Để mình tính tiền cho bạn — bên mình nhận thẻ, tiền mặt và thanh toán chạm nhé.",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 3,
                distractors: [
                  {
                    text: "We are doing sale off 15% today.",
                    whyWrong: "Tránh Vietlish 'sale off'; hãy nói 'we're running a 15% discount'.",
                  },
                  {
                    text: "No, it's not expensive at all!",
                    whyWrong: "Không nên phản bác thẳng khách hàng khi họ băn khoăn về giá.",
                  },
                ],
              },
              {
                lineIndex: 5,
                distractors: [
                  {
                    text: "Give me money here.",
                    whyWrong:
                      "Rất thiếu lịch sự; hãy nói 'Let me ring it up for you — we accept card or cash'.",
                  },
                  {
                    text: "Do you have a preferred style in mind?",
                    whyWrong: "Khách đã chốt mua rồi, cần tiến hành thanh toán ngay.",
                  },
                ],
              },
            ],
          },
          tip: "Tránh hoàn toàn từ 'sale off' (lỗi Vietlish siêu phổ biến ở biển quảng cáo VN!) — người bản xứ nói '15% off' hoặc 'a 15% discount'.",
          aiMission: {
            scenario:
              "Sona là khách hàng thích sản phẩm nhưng đang chê giá cao; bạn là nhân viên sales xử lý khéo và chốt đơn.",
            checklist: [
              "Đồng cảm trước ('I totally understand')",
              "Nêu giá trị lâu dài hoặc ưu đãi ('running a … discount' / 'saves you money')",
              "Chốt nhẹ nhàng ('ring it up for you' + phương thức thanh toán)",
            ],
            openingEn:
              "I love the quality of this jacket, but $120 is a bit steep for me right now.",
            openingVi:
              "Mình thích chất lượng chiếc áo khoác này lắm, nhưng 120 đô lúc này hơi cao với mình.",
          },
        },
      ],
    },
    {
      id: "sales-u2",
      title: "Chăm sóc khách hàng & Xử lý phàn nàn",
      desc: "Hạ nhiệt khách đang bực, giải quyết đổi trả minh bạch và chăm sóc hậu mãi 5 sao.",
      lessons: [
        {
          id: "sales-u2-l1",
          kind: "standard",
          title: "De-escalating customer complaints",
          titleVi: "Lắng nghe & hạ nhiệt khách phàn nàn",
          goal: "Xin lỗi chân thành, đồng cảm không đổ lỗi và cam kết phương án xử lý ngay lập tức.",
          level: "B1",
          minutes: 10,
          grammarId: "hedging-politeness",
          microGrammar: {
            title: "Công thức L.A.S.T xử lý phàn nàn chuẩn CSKH quốc tế",
            rule: "Listen (Lắng nghe) → Apologize ('I'm truly sorry for the inconvenience') → Solve ('Let me look into this right away') → Thank ('Thank you for bringing this to our attention').",
            example:
              "I completely understand your frustration, and I'm going to fix this right away.",
          },
          phrases: [
            {
              en: "I'm truly sorry for the inconvenience this has caused.",
              vi: "Tôi thành thật xin lỗi vì sự bất tiện mà việc này đã gây ra.",
              ipa: "/aɪm ˈtruːli ˈsɒri fɔːr ði ˌɪnkənˈviːniəns ðɪs hæz kɔːzd/",
              pronunciationTip: "Nhấn 'VE' trong 'in-con-VE-nience' và bật rõ /d/ cuối 'caused'.",
              register: "formal",
              chunks: ["I'm truly sorry", "for the inconvenience", "this has caused."],
              cloze: {
                target: "inconvenience",
                distractors: ["trouble thing", "uncomfortable", "bad luck"],
                explain: "'sorry for the inconvenience' là câu xin lỗi chuẩn mực nhất trong CSKH.",
              },
            },
            {
              en: "I completely understand why you're frustrated.",
              vi: "Tôi hoàn toàn hiểu vì sao bạn lại cảm thấy bức xúc.",
              ipa: "/aɪ kəmˈpliːtli ˌʌndərˈstænd waɪ jʊr ˈfrʌstreɪtɪd/",
              pronunciationTip: "Nhấn âm 1 'FRUS-trated' (/ˈfrʌstreɪtɪd/) và đọc rõ âm cuối /ɪd/.",
              register: "polite",
              chunks: ["I completely understand", "why you're", "frustrated."],
              cloze: {
                target: "frustrated",
                distractors: ["frustrating", "angry of", "madness"],
                explain:
                  "Miêu tả cảm xúc của khách dùng tính từ -ed ('frustrated'), không dùng 'frustrating'.",
              },
              vietlish: {
                wrong: "Please calm down, it's not my fault.",
                why: "Nói 'calm down' hay 'not my fault' sẽ đổ thêm dầu vào lửa! Luôn mở bằng sự đồng cảm 'I completely understand…'.",
              },
            },
            {
              en: "Let me look into this right away and get it sorted.",
              vi: "Để tôi kiểm tra ngay lập tức và giải quyết ổn thỏa cho bạn.",
              ipa: "/let miː lʊk ˈɪntə ðɪs raɪt əˈweɪ ænd ɡet ɪt ˈsɔːrtɪd/",
              pronunciationTip:
                "Nối 'look_into' và 'get_it_sorted' thật dứt khoát để khách thấy yên tâm.",
              register: "polite",
              chunks: ["Let me look into this", "right away", "and get it sorted."],
              cloze: {
                target: "look into",
                distractors: ["look at", "see inside", "find over"],
                explain: "'look into something' = kiểm tra, điều tra kỹ vấn đề để xử lý.",
              },
            },
            {
              en: "Thank you for bringing this to our attention.",
              vi: "Cảm ơn bạn đã phản hồi để chúng tôi biết và khắc phục.",
              ipa: "/θæŋk juː fɔːr ˈbrɪŋɪŋ ðɪs tə ˈaʊər əˈtenʃən/",
              pronunciationTip: "Bật rõ âm /θ/ ở 'Thank' và nhấn âm 2 'at-TEN-tion'.",
              register: "formal",
              chunks: ["Thank you for", "bringing this", "to our attention."],
              cloze: {
                target: "attention",
                distractors: ["eyes", "noticeable", "watching"],
                explain: "'bring something to someone's attention' = báo để ai đó lưu ý và xử lý.",
              },
            },
            {
              en: "I'll personally follow up until this is resolved.",
              vi: "Tôi sẽ trực tiếp theo sát cho đến khi vấn đề này được giải quyết xong.",
              ipa: "/aɪl ˈpɜːrsənəli ˈfɒloʊ ʌp ʌnˈtɪl ðɪs ɪz rɪˈzɒlvd/",
              pronunciationTip: "Nhấn 'PER-sonally' và đọc rõ âm cuối /vd/ ở 'resolved'.",
              register: "formal",
              chunks: ["I'll personally follow up", "until this is", "resolved."],
              cloze: {
                target: "resolved",
                distractors: ["finished off", "cleaned up", "ended down"],
                explain: "Giải quyết triệt để sự cố CSKH dùng động từ chuẩn 'resolve an issue'.",
              },
            },
          ],
          dialogue: {
            context: "Khách hàng bực mình gọi đến vì đơn hàng giao trễ 4 ngày so với hẹn.",
            speakers: { A: "Khách hàng", B: "Nhân viên CSKH" },
            you: "B",
            gist: {
              q: "Nhân viên CSKH đã hạ nhiệt khách hàng bằng cách nào?",
              options: [
                "Đổ lỗi cho bên vận chuyển và bảo khách tự gọi họ",
                "Xin lỗi chân thành, đồng cảm, kiểm tra ngay và cam kết theo sát đến khi xong",
                "Cúp máy để khách gọi lại sau",
              ],
              answer: 1,
            },
            lines: [
              [
                "A",
                "My order is four days late and nobody replied to my email!",
                "Đơn hàng của tôi trễ 4 ngày rồi mà chẳng ai trả lời email cả!",
              ],
              [
                "B",
                "I'm truly sorry for the inconvenience this has caused. I completely understand why you're frustrated.",
                "Tôi thành thật xin lỗi vì sự bất tiện này. Tôi hoàn toàn hiểu vì sao bạn lại bức xúc.",
              ],
              [
                "A",
                "I needed it for an event tomorrow morning.",
                "Tôi cần nó cho sự kiện sáng mai cơ.",
              ],
              [
                "B",
                "Let me look into this right away and get it sorted. Could I have your order number?",
                "Để tôi kiểm tra ngay lập tức và xử lý cho bạn. Cho tôi xin mã đơn hàng của bạn nhé?",
              ],
              ["A", "It's #48219.", "Mã là #48219."],
              [
                "B",
                "Thank you for bringing this to our attention. I'm arranging express delivery today and I'll personally follow up until this is resolved.",
                "Cảm ơn bạn đã báo lại. Tôi đang đặt giao hỏa tốc ngay hôm nay và sẽ trực tiếp theo sát đến khi xong nhé.",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 1,
                distractors: [
                  {
                    text: "Please calm down, it's the shipping company's fault.",
                    whyWrong: "Tuyệt đối không bảo khách 'calm down' hay đổ lỗi bên thứ ba!",
                  },
                  {
                    text: "We're running a 15% discount this week.",
                    whyWrong:
                      "Khách đang khiếu nại giao trễ, quảng cáo giảm giá lúc này sẽ phản tác dụng.",
                  },
                ],
              },
              {
                lineIndex: 3,
                distractors: [
                  {
                    text: "Wait a few days more and see.",
                    whyWrong:
                      "Quá thụ động — hãy cam kết hành động ngay 'Let me look into this right away'.",
                  },
                  {
                    text: "You're welcome, have a nice day!",
                    whyWrong: "Vấn đề của khách vẫn chưa hề được giải quyết.",
                  },
                ],
              },
            ],
          },
          tip: "Tránh tuyệt đối câu 'Calm down' trong mọi tình huống CSKH tiếng Anh — thay bằng 'I completely understand why you're frustrated' hiệu quả gấp 10 lần.",
          aiMission: {
            scenario:
              "Sona là khách hàng đang rất bực vì nhận nhầm sản phẩm; bạn là CSKH lắng nghe, hạ nhiệt và xử lý.",
            checklist: [
              "Xin lỗi & đồng cảm không đổ lỗi ('sorry for the inconvenience' / 'understand why you're frustrated')",
              "Cam kết kiểm tra ngay ('look into this right away')",
              "Hứa theo sát ('personally follow up until this is resolved')",
            ],
            openingEn:
              "This is ridiculous! I ordered a black medium jacket and you sent me a small pink shirt!",
            openingVi:
              "Thật vô lý! Tôi đặt áo khoác đen cỡ M mà bên bạn lại gửi nhầm cái áo hồng cỡ S!",
          },
        },
        {
          id: "sales-u2-l2",
          kind: "standard",
          title: "Returns, exchanges & refunds",
          titleVi: "Xử lý đổi trả, hoàn tiền & bảo hành",
          goal: "Giải thích chính sách đổi trả mạch lạc và hướng dẫn khách nhận hoàn tiền hoặc đổi mới.",
          level: "B1",
          minutes: 10,
          grammarId: "modal-verbs",
          microGrammar: {
            title: "Phân biệt rõ 'refund', 'exchange' và 'store credit'",
            rule: "Luôn chủ động đưa khách 2 lựa chọn tích cực ('a full refund' hoặc 'an instant exchange') thay vì nói 'No, we can't…' trước.",
            example: "We can either offer a full refund or exchange it for a brand-new unit.",
          },
          phrases: [
            {
              en: "Do you happen to have the receipt or order confirmation?",
              vi: "Bạn có giữ hóa đơn hoặc email xác nhận đơn hàng không ạ?",
              ipa: "/duː juː ˈhæpən tə hæv ðə rɪˈsiːt ɔːr ˈɔːrdər ˌkɒnfərˈmeɪʃən/",
              pronunciationTip:
                "Chữ 'p' trong 'receipt' CÂM hoàn toàn → đọc /rɪˈsiːt/ (không đọc 'ri-síp').",
              register: "polite",
              chunks: ["Do you happen to have", "the receipt", "or order confirmation?"],
              cloze: {
                target: "receipt",
                distractors: ["recipe", "receive", "paper bill"],
                explain:
                  "Hóa đơn mua hàng là 'receipt' (/rɪˈsiːt/), đừng nhầm với 'recipe' (công thức nấu ăn)!",
              },
              vietlish: {
                wrong: "Give me your recipe to return this.",
                why: "'recipe' là công thức nấu ăn! Hóa đơn mua hàng phải là 'receipt' (âm /p/ câm).",
              },
            },
            {
              en: "Your item is eligible for a full refund within 30 days.",
              vi: "Sản phẩm của bạn đủ điều kiện hoàn tiền 100% trong vòng 30 ngày.",
              ipa: "/jʊr ˈaɪtəm ɪz ˈelɪdʒəbəl fɔːr ə fʊl ˈriːfʌnd wɪˈðɪn ˈθɜːrti deɪz/",
              pronunciationTip:
                "Nhấn âm 1 'EL-igible' (/ˈelɪdʒəbəl/) và danh từ 'RE-fund' (/ˈriːfʌnd/).",
              register: "formal",
              chunks: ["Your item is eligible", "for a full refund", "within 30 days."],
              cloze: {
                target: "eligible for",
                distractors: ["possible to", "allowed on", "capable of"],
                explain: "'be eligible for + danh từ' = đủ điều kiện được hưởng chính sách gì.",
              },
            },
            {
              en: "Would you prefer an exchange or a refund to your original card?",
              vi: "Bạn muốn đổi sang sản phẩm mới hay hoàn tiền về thẻ ban đầu ạ?",
              ipa: "/wʊd juː prɪˈfɜːr ən ɪksˈtʃeɪndʒ ɔːr ə ˈriːfʌnd tə jʊr əˈrɪdʒənəl kɑːrd/",
              pronunciationTip: "Nhấn âm 2 'pre-FER' và 'o-RI-ginal'.",
              register: "polite",
              chunks: ["Would you prefer", "an exchange", "or a refund to your original card?"],
              cloze: {
                target: "exchange",
                distractors: ["change back", "swap out", "trade off"],
                explain: "Đổi hàng tại cửa hàng gọi chuẩn là 'an exchange'.",
              },
            },
            {
              en: "The refund will appear in your account within three to five business days.",
              vi: "Tiền hoàn sẽ hiển thị trong tài khoản của bạn sau ba đến năm ngày làm việc.",
              ipa: "/ðə ˈriːfʌnd wɪl əˈpɪr ɪn jʊr əˈkaʊnt wɪˈðɪn θriː tə faɪv ˈbɪznəs deɪz/",
              pronunciationTip: "Đọc 'business' chỉ 2 âm tiết /ˈbɪznəs/ (không đọc 'bu-si-nét').",
              register: "formal",
              chunks: [
                "The refund will appear",
                "in your account",
                "within three to five business days.",
              ],
              cloze: {
                target: "business days",
                distractors: ["working times", "office days", "company days"],
                explain: "Ngày làm việc (không tính Thứ 7/CN) dùng cụm chuẩn 'business days'.",
              },
            },
            {
              en: "We'll also cover the return shipping cost for you.",
              vi: "Bên mình cũng sẽ chịu toàn bộ phí gửi trả hàng cho bạn nhé.",
              ipa: "/wiːl ˈɔːlsoʊ ˈkʌvər ðə rɪˈtɜːrn ˈʃɪpɪŋ kɒst fɔːr juː/",
              pronunciationTip: "Đọc rõ /s/ và /t/ cuối 'cost' (/kɒst/).",
              register: "polite",
              chunks: ["We'll also cover", "the return shipping cost", "for you."],
              cloze: {
                target: "cover",
                distractors: ["pay over", "handle up", "spend on"],
                explain: "'cover the cost' = chịu/chi trả khoản chi phí đó thay cho khách.",
              },
            },
          ],
          dialogue: {
            context: "Khách muốn trả lại sản phẩm bị lỗi nhỏ và hỏi về thời gian nhận lại tiền.",
            speakers: { A: "Khách hàng", B: "Nhân viên CSKH" },
            you: "B",
            gist: {
              q: "Khách hàng chọn phương án nào và bao lâu nhận được tiền?",
              options: [
                "Đổi sang sản phẩm khác đắt tiền hơn",
                "Hoàn tiền 100% về thẻ ban đầu trong 3–5 ngày làm việc và miễn phí vận chuyển trả hàng",
                "Không đủ điều kiện đổi trả vì quá 30 ngày",
              ],
              answer: 1,
            },
            lines: [
              [
                "A",
                "Hi, the zipper on this backpack broke after two days. Can I return it?",
                "Chào bạn, khóa kéo chiếc ba lô này bị hỏng sau 2 ngày. Tôi trả lại được không?",
              ],
              [
                "B",
                "I'm really sorry about that! Do you happen to have the receipt or order confirmation?",
                "Mình rất xin lỗi về lỗi này! Bạn có giữ hóa đơn hoặc xác nhận đơn hàng không ạ?",
              ],
              [
                "A",
                "Yes, I have the email receipt right here on my phone.",
                "Có, mình có hóa đơn email ngay trên điện thoại đây.",
              ],
              [
                "B",
                "Great, your item is eligible for a full refund within 30 days. Would you prefer an exchange or a refund to your original card?",
                "Tuyệt rồi, sản phẩm đủ điều kiện hoàn tiền 100% trong 30 ngày. Bạn muốn đổi chiếc mới hay hoàn về thẻ ban đầu ạ?",
              ],
              [
                "A",
                "A refund, please. How long does it usually take?",
                "Hoàn tiền giúp mình nhé. Thường mất bao lâu vậy?",
              ],
              [
                "B",
                "The refund will appear in your account within three to five business days, and we'll also cover the return shipping cost.",
                "Tiền hoàn sẽ về tài khoản trong 3–5 ngày làm việc và bên mình cũng chịu toàn bộ phí gửi trả nhé.",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 1,
                distractors: [
                  {
                    text: "Give me your recipe first.",
                    whyWrong:
                      "Nhầm tai hại giữa 'recipe' (công thức nấu ăn) và 'receipt' (hóa đơn)!",
                  },
                  {
                    text: "It's lightweight yet durable.",
                    whyWrong:
                      "Sản phẩm vừa bị hỏng khóa kéo, cần xin lỗi và kiểm tra hóa đơn để xử lý đổi trả.",
                  },
                ],
              },
              {
                lineIndex: 5,
                distractors: [
                  {
                    text: "Money back in three office days.",
                    whyWrong:
                      "Thiếu động từ và dùng sai 'office days' — chuẩn là 'within three to five business days'.",
                  },
                  {
                    text: "Who are you shopping for today?",
                    whyWrong: "Khách đang hỏi thời gian nhận lại tiền hoàn.",
                  },
                ],
              },
            ],
          },
          tip: "Mẹo nhớ phát âm đắt giá: 'receipt' (/rɪˈsiːt/) có chữ 'p' câm — đừng đọc thành 'ri-síp' hay nhầm với 'recipe'!",
          aiMission: {
            scenario:
              "Sona là khách mang sản phẩm lỗi đến yêu cầu đổi/hoàn tiền; bạn xử lý nhanh gọn và chuyên nghiệp.",
            checklist: [
              "Hỏi hóa đơn lịch sự ('receipt or order confirmation')",
              "Xác nhận đủ điều kiện và đưa 2 lựa chọn ('exchange or a refund')",
              "Nêu rõ thời gian nhận tiền ('three to five business days')",
            ],
            openingEn:
              "Hi, I bought these earbuds last week and the left side stopped working. What's your return policy?",
            openingVi:
              "Chào bạn, tuần trước mình mua tai nghe này mà bên trái ngừng hoạt động rồi. Chính sách trả hàng bên bạn thế nào?",
          },
        },
        {
          id: "sales-u2-l3",
          kind: "checkpoint",
          title: "After-sales support & customer loyalty",
          titleVi: "Thử thách: Hỗ trợ đa kênh & giữ chân khách",
          goal: "Hỗ trợ trọn vẹn qua điện thoại/chat, xác nhận mức độ hài lòng và tạo thiện cảm quay lại.",
          level: "B1",
          minutes: 12,
          grammarId: "phrasal-verbs-core",
          microGrammar: {
            title: "Khép lại phiên CSKH bằng câu kiểm tra 2 bước",
            rule: "Trước khi chào tạm biệt, luôn hỏi 'Is there anything else I can help you with today?' và gửi kèm mã/ưu đãi tri ân (nếu có sự cố) để biến khách từng phàn nàn thành khách trung thành.",
            example: "As a gesture of goodwill, I've added a 10% voucher to your account.",
          },
          phrases: [
            {
              en: "Thanks for holding — I've just updated your order status.",
              vi: "Cảm ơn bạn đã chờ máy — mình vừa cập nhật trạng thái đơn hàng của bạn rồi.",
              ipa: "/θæŋks fɔːr ˈhoʊldɪŋ aɪv dʒʌst ʌpˈdeɪtɪd jʊr ˈɔːrdər ˈsteɪtəs/",
              pronunciationTip: "Bật rõ /s/ cuối 'Thanks' và nhấn âm 1 'STA-tus' (/ˈsteɪtəs/).",
              register: "polite",
              chunks: ["Thanks for holding —", "I've just updated", "your order status."],
              cloze: {
                target: "holding",
                distractors: ["waiting phone", "staying line", "keeping ear"],
                explain:
                  "Khi quay lại nghe điện thoại sau khi để khách chờ, luôn nói 'Thanks for holding'.",
              },
            },
            {
              en: "As a gesture of goodwill, here's a 10% voucher for your next order.",
              vi: "Thay lời tri ân, bên mình gửi tặng bạn mã giảm 10% cho đơn hàng tiếp theo.",
              ipa: "/æz ə ˈdʒestʃər əv ˌɡʊdˈwɪl hɪrz ə ten pərˈsent ˈvaʊtʃər fɔːr jʊr nekst ˈɔːrdər/",
              pronunciationTip: "Đọc 'gesture' là /ˈdʒestʃər/ và nhấn 'VOU-cher' (/ˈvaʊtʃər/).",
              register: "formal",
              chunks: ["As a gesture of goodwill,", "here's a 10% voucher", "for your next order."],
              cloze: {
                target: "goodwill",
                distractors: ["good-heart", "nice-mind", "kind-gift"],
                explain:
                  "'As a gesture of goodwill' = như một thiện chí/lời tri ân — cụm đỉnh cao giữ chân khách.",
              },
            },
            {
              en: "I've emailed you a summary of everything we discussed.",
              vi: "Mình đã gửi email tóm tắt toàn bộ những gì chúng ta vừa trao đổi.",
              ipa: "/aɪv ˈiːmeɪld juː ə ˈsʌməri əv ˈevriθɪŋ wiː dɪˈskʌst/",
              pronunciationTip: "Đọc rõ /t/ cuối 'discussed' (/dɪˈskʌst/, không đọc 3 âm tiết).",
              register: "polite",
              chunks: ["I've emailed you", "a summary of", "everything we discussed."],
              cloze: {
                target: "summary",
                distractors: ["shorting", "totality", "ending"],
                explain:
                  "'a summary of everything we discussed' = bản tóm tắt toàn bộ nội dung đã thống nhất.",
              },
            },
            {
              en: "Is there anything else I can assist you with today?",
              vi: "Hôm nay mình còn có thể hỗ trợ thêm điều gì cho bạn nữa không?",
              ipa: "/ɪz ðer ˈeniθɪŋ els aɪ kæn əˈsɪst juː wɪð təˈdeɪ/",
              pronunciationTip: "Nhấn âm 2 'as-SIST' và lên giọng nhẹ cuối câu 'today? ↗'.",
              register: "formal",
              chunks: ["Is there anything else", "I can assist you with", "today?"],
              cloze: {
                target: "assist you with",
                distractors: ["help to you", "support for you", "do you with"],
                explain:
                  "'assist someone with something' = hỗ trợ ai việc gì (trang trọng và mượt hơn 'help').",
              },
            },
            {
              en: "We truly appreciate your patience and look forward to serving you again.",
              vi: "Chúng tôi rất trân trọng sự kiên nhẫn của bạn và mong sớm được phục vụ bạn lần tới.",
              ipa: "/wiː ˈtruːli əˈpriːʃieɪt jʊr ˈpeɪʃəns ænd lʊk ˈfɔːrwərd tə ˈsɜːrvɪŋ juː əˈɡen/",
              pronunciationTip:
                "Sau 'look forward to' LUÔN là V-ing ('serving', không dùng 'serve')!",
              register: "formal",
              chunks: [
                "We truly appreciate your patience",
                "and look forward to",
                "serving you again.",
              ],
              cloze: {
                target: "serving",
                distractors: ["serve", "served", "service"],
                explain: "Cấu trúc kinh điển: 'look forward to + V-ing' ('serving you again').",
              },
              vietlish: {
                wrong: "We look forward to serve you next time.",
                why: "Sau 'look forward to' phải dùng V-ing ('serving'), không dùng động từ nguyên mẫu 'serve'!",
              },
            },
          ],
          dialogue: {
            context:
              "Nhân viên CSKH hoàn tất xử lý đơn hàng qua điện thoại và gửi lời tri ân khách.",
            speakers: { A: "Nhân viên CSKH", B: "Khách hàng" },
            you: "A",
            gist: {
              q: "Nhân viên CSKH đã làm gì thêm ngoài việc cập nhật lại đơn hàng?",
              options: [
                "Tính thêm phí xử lý nhanh",
                "Gửi tặng voucher 10% thiện chí và gửi email tóm tắt những gì đã trao đổi",
                "Yêu cầu khách tự gọi lại tuần sau",
              ],
              answer: 1,
            },
            lines: [
              [
                "A",
                "Thanks for holding — I've just updated your order status and your replacement ships out this afternoon.",
                "Cảm ơn bạn đã chờ máy — mình vừa cập nhật đơn và sản phẩm đổi mới sẽ giao đi ngay chiều nay.",
              ],
              [
                "B",
                "Awesome, that was way faster than I expected!",
                "Tuyệt quá, nhanh hơn mình nghĩ nhiều luôn!",
              ],
              [
                "A",
                "As a gesture of goodwill, here's a 10% voucher for your next order. I've emailed you a summary of everything we discussed.",
                "Thay lời thiện chí, bên mình gửi tặng mã giảm 10% cho đơn sau và đã gửi email tóm tắt toàn bộ trao đổi nhé.",
              ],
              ["B", "That's really thoughtful, thank you!", "Chu đáo quá, cảm ơn bạn nhiều!"],
              [
                "A",
                "Is there anything else I can assist you with today? We truly appreciate your patience and look forward to serving you again.",
                "Hôm nay mình còn hỗ trợ thêm được gì cho bạn không? Rất cảm ơn sự kiên nhẫn của bạn và mong sớm được phục vụ bạn lần tới!",
              ],
              [
                "B",
                "All set! Have a wonderful afternoon.",
                "Xong hết rồi! Chúc bạn buổi chiều vui vẻ.",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 0,
                distractors: [
                  {
                    text: "Sorry wait phone, I fixed it.",
                    whyWrong:
                      "Quá cộc lốc — hãy dùng câu chuẩn tổng đài 'Thanks for holding — I've just updated…'.",
                  },
                  {
                    text: "Do you happen to have the receipt?",
                    whyWrong: "Đã kiểm tra đơn xong, cần thông báo kết quả cập nhật cho khách.",
                  },
                ],
              },
              {
                lineIndex: 4,
                distractors: [
                  {
                    text: "We look forward to serve you again.",
                    whyWrong:
                      "Sai ngữ pháp kinh điển — sau 'look forward to' phải dùng V-ing ('serving')!",
                  },
                  {
                    text: "Okay bye now.",
                    whyWrong: "Thiếu bước hỏi còn cần hỗ trợ gì thêm và lời cảm ơn chuyên nghiệp.",
                  },
                ],
              },
            ],
          },
          tip: "Nhớ quy tắc bất di bất dịch trong CSKH & email: 'look forward to + V-ing' ('serving you', 'hearing from you').",
          aiMission: {
            scenario:
              "Sona là khách hàng vừa được xử lý xong đơn hàng gặp sự cố; bạn khép lại cuộc gọi chuẩn 5 sao.",
            checklist: [
              "Cảm ơn khách chờ máy ('Thanks for holding') và xác nhận đã cập nhật đơn",
              "Gửi thiện chí ('gesture of goodwill') và báo đã gửi email tóm tắt",
              "Hỏi còn hỗ trợ gì không và chốt bằng 'look forward to serving you again'",
            ],
            openingEn: "Hello? Are you still there? Did you manage to update my shipping address?",
            openingVi:
              "Alo? Bạn còn ở đó không? Bạn đã cập nhật được địa chỉ giao hàng của tôi chưa?",
          },
        },
      ],
    },
  ],
};
