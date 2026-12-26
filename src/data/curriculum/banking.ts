import type { Track } from "./types";

export const bankingTrack: Track = {
  id: "banking",
  kind: "domain",
  title: "Ngân hàng & Tài chính",
  subtitle: "Giao dịch viên, tư vấn, chăm sóc khách hàng",
  desc: "Tiếng Anh thực chiến ngành ngân hàng: mở tài khoản, chuyển tiền, tư vấn thẻ/khoản vay, xử lý khiếu nại và bảo mật ngân hàng số.",
  icon: "Landmark",
  levels: "A2 → B1",
  audience:
    "Nhân viên ngân hàng, tài chính, bảo hiểm phục vụ khách nước ngoài; sinh viên khối kinh tế.",
  status: "available",
  units: [
    {
      id: "bank-u1",
      title: "Tại quầy giao dịch",
      desc: "Những tình huống phổ biến nhất với khách hàng quốc tế.",
      lessons: [
        {
          id: "bank-u1-l1",
          kind: "standard",
          title: "Opening an account",
          titleVi: "Mở tài khoản",
          goal: "Chào khách, hỏi nhu cầu và hướng dẫn mở tài khoản thanh toán.",
          level: "A2",
          minutes: 10,
          grammarId: "modal-verbs",
          microGrammar: {
            title: "Nâng cấp giọng dịch vụ chuyên nghiệp: “May I…?” & “Certainly”",
            rule: "Khi làm giao dịch viên, thay 'Can I…?' bằng 'May I…?' và thay 'OK' bằng 'Certainly / Of course' giúp tạo cảm giác tin cậy, chuyên nghiệp ngay từ câu đầu.",
            example: "Certainly. May I see your passport, please?",
          },
          phrases: [
            {
              en: "How may I help you today?",
              vi: "Hôm nay tôi có thể giúp gì cho quý khách?",
              ipa: "/haʊ meɪ aɪ help juː təˈdeɪ/",
              pronunciationTip: "Giọng ấm áp, nhấn rõ ở 'HELP' và hạ nhẹ ở 'today'.",
              register: "formal",
              chunks: ["How may I", "help you", "today?"],
              cloze: {
                target: "may I",
                distractors: ["do I", "am I", "will I"],
                explain: "'How may I help you today?' là câu chào chuẩn mực nhất tại quầy ngân hàng.",
              },
            },
            {
              en: "I'd like to open a bank account.",
              vi: "Tôi muốn mở một tài khoản ngân hàng.",
              ipa: "/aɪd laɪk tə ˈoʊpən ə bæŋk əˈkaʊnt/",
              pronunciationTip: "Nhấn âm 2 ở 'ac-COUNT' (/əˈkaʊnt/) và bật âm /t/ cuối.",
              register: "polite",
              chunks: ["I'd like to", "open", "a bank account."],
              cloze: {
                target: "open",
                distractors: ["make", "create a new", "do"],
                explain: "Collocation chuẩn ngành ngân hàng: 'open an account' / 'close an account'.",
              },
              vietlish: {
                wrong: "I want to make a bank account.",
                why: "Mở tài khoản dùng động từ 'open' ('open a bank account'), không dùng 'make'.",
              },
            },
            {
              en: "May I see your passport, please?",
              vi: "Cho tôi xem hộ chiếu của quý khách được không?",
              ipa: "/meɪ aɪ siː jʊr ˈpæspɔːrt pliːz/",
              pronunciationTip: "Bật /t/ cuối 'passport' và lên giọng nhẹ ở cuối 'please ↗'.",
              register: "formal",
              chunks: ["May I see", "your passport,", "please?"],
              cloze: {
                target: "May I see",
                distractors: ["Give me", "Can you show to", "Let me watch"],
                explain: "'May I see your passport/ID, please?' là cách yêu cầu giấy tờ cực lịch sự.",
              },
            },
            {
              en: "Please fill in this form.",
              vi: "Quý khách vui lòng điền vào mẫu đơn này.",
              ipa: "/pliːz fɪl ɪn ðɪs fɔːrm/",
              pronunciationTip: "Anh-Anh hay dùng 'fill in', Anh-Mỹ hay dùng 'fill out' — cả hai đều chuẩn!",
              register: "polite",
              chunks: ["Please", "fill in", "this form."],
              cloze: {
                target: "fill in",
                distractors: ["write on", "put in", "fill up"],
                explain: "Điền thông tin vào đơn dùng cụm động từ 'fill in' hoặc 'fill out' (không dùng 'fill up' = đổ đầy xăng/nước).",
              },
              vietlish: {
                wrong: "Please fill up this form.",
                why: "'fill up' là đổ đầy bình xăng/ly nước; điền mẫu đơn phải dùng 'fill in' hoặc 'fill out'.",
              },
            },
            {
              en: "Please sign here.",
              vi: "Quý khách vui lòng ký vào đây.",
              ipa: "/pliːz saɪn hɪr/",
              pronunciationTip: "Chữ 'g' trong 'sign' hoàn toàn câm (/saɪn/), khác với danh từ 'signature' (/ˈsɪɡnətʃər/).",
              register: "polite",
              chunks: ["Please", "sign", "here."],
              cloze: {
                target: "sign",
                distractors: ["signature", "signing", "write name"],
                explain: "'sign' là động từ (ký tên), còn 'signature' là danh từ (chữ ký).",
              },
            },
            {
              en: "Your card will be ready in five working days.",
              vi: "Thẻ của quý khách sẽ có sau năm ngày làm việc.",
              ipa: "/jʊr kɑːrd wɪl bi ˈredi ɪn faɪv ˈwɜːrkɪŋ deɪz/",
              pronunciationTip: "Dùng giới từ 'in' cho khoảng thời gian tính từ hiện tại ('in five working days').",
              register: "formal",
              chunks: ["Your card will be ready", "in five", "working days."],
              cloze: {
                target: "in five working days",
                distractors: ["after five work days", "on five working days", "at five working days"],
                explain: "Chỉ thời hạn trong tương lai tính từ lúc nói dùng 'in + khoảng thời gian' ('in five working days' / 'business days').",
              },
            },
          ],
          dialogue: {
            context:
              "Một khách hàng người nước ngoài đến quầy muốn mở tài khoản. Bạn là giao dịch viên.",
            speakers: { A: "Khách hàng", B: "Giao dịch viên" },
            you: "B",
            gist: {
              q: "Khách hàng sẽ nhận được thẻ ghi nợ sau bao lâu?",
              options: ["Ngay trong ngày hôm nay", "Sau năm ngày làm việc", "Sau hai tuần"],
              answer: 1,
            },
            lines: [
              [
                "B",
                "Good morning. How may I help you today?",
                "Chào buổi sáng. Hôm nay tôi có thể giúp gì cho quý khách?",
              ],
              [
                "A",
                "Hi. I'd like to open a bank account.",
                "Chào bạn. Tôi muốn mở một tài khoản ngân hàng.",
              ],
              [
                "B",
                "Certainly. May I see your passport, please?",
                "Vâng ạ. Cho tôi xem hộ chiếu của quý khách được không?",
              ],
              ["A", "Here you are.", "Đây ạ."],
              [
                "B",
                "Thank you. Please fill in this form and sign here.",
                "Cảm ơn quý khách. Vui lòng điền mẫu đơn này và ký vào đây.",
              ],
              ["A", "When can I get my debit card?", "Khi nào tôi nhận được thẻ ghi nợ?"],
              [
                "B",
                "Your card will be ready in five working days.",
                "Thẻ của quý khách sẽ có sau năm ngày làm việc.",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 2,
                distractors: [
                  {
                    text: "OK. Give me your passport.",
                    whyWrong: "'OK. Give me…' quá cụt và thiếu chuyên nghiệp ở ngân hàng — hãy dùng 'Certainly. May I see your passport, please?'.",
                  },
                  {
                    text: "Your card will be ready in five working days.",
                    whyWrong: "Bạn cần kiểm tra hộ chiếu và hướng dẫn điền đơn trước khi hẹn ngày nhận thẻ.",
                  },
                ],
              },
              {
                lineIndex: 4,
                distractors: [
                  {
                    text: "Please fill up this form and signature here.",
                    whyWrong: "Điền đơn là 'fill in/out' (không dùng 'fill up') và động từ ký tên là 'sign' (không dùng 'signature').",
                  },
                  {
                    text: "How may I help you today?",
                    whyWrong: "Khách đã đưa hộ chiếu rồi — bước tiếp theo là hướng dẫn điền đơn và ký tên.",
                  },
                ],
              },
            ],
          },
          tip: "Trong ngành dịch vụ, dùng “May I…?” và “Certainly” thay cho “Can I…?” và “OK” để thể hiện sự chuyên nghiệp.",
          aiMission: {
            scenario: "Sona là khách hàng nước ngoài đến quầy ngân hàng muốn mở tài khoản thanh toán. Bạn là giao dịch viên.",
            checklist: [
              "Chào khách chuyên nghiệp bằng 'How may I help you today?'",
              "Xin xem hộ chiếu lịch sự và hướng dẫn điền mẫu đơn ('fill in this form')",
              "Thông báo thời gian nhận thẻ dùng 'in ... working days'",
            ],
            openingEn: "Hi there! I just moved to Vietnam and I'd like to open a bank account.",
            openingVi: "Chào bạn! Tôi mới chuyển sang Việt Nam và muốn mở một tài khoản ngân hàng.",
          },
        },
        {
          id: "bank-u1-l2",
          kind: "standard",
          title: "Transfers & exchange",
          titleVi: "Chuyển tiền & đổi ngoại tệ",
          goal: "Xử lý yêu cầu chuyển khoản, đổi tiền và thông báo phí giao dịch.",
          level: "A2",
          minutes: 10,
          grammarId: "countable-uncountable",
          microGrammar: {
            title: "Đọc số tiền lớn chuẩn không thêm '-s'",
            rule: "Khi có số đếm cụ thể phía trước (five hundred, twenty-five thousand, five million), các từ hundred / thousand / million KHÔNG thêm '-s'!",
            example: "Five million dong (ĐÚNG) · Five millions dong (SAI).",
          },
          phrases: [
            {
              en: "I'd like to transfer money to this account.",
              vi: "Tôi muốn chuyển tiền vào tài khoản này.",
              ipa: "/aɪd laɪk tə trænsˈfɜːr ˈmʌni tə ðɪs əˈkaʊnt/",
              pronunciationTip: "Động từ 'transfer' nhấn âm 2 (/trænsˈfɜːr/), người Mỹ cũng hay nhấn âm 1. Đi với giới từ 'to' ('transfer money to…').",
              register: "polite",
              chunks: ["I'd like to", "transfer money", "to this account."],
              cloze: {
                target: "transfer",
                distractors: ["transport", "send out to", "translate"],
                explain: "Thuật ngữ chuẩn cho chuyển khoản ngân hàng là 'transfer money to an account'.",
              },
            },
            {
              en: "How much would you like to transfer?",
              vi: "Quý khách muốn chuyển bao nhiêu?",
              ipa: "/haʊ mʌtʃ wʊd jə laɪk tə trænsˈfɜːr/",
              pronunciationTip: "'money' không đếm được nên luôn hỏi 'How much…', không dùng 'How many'.",
              register: "formal",
              chunks: ["How much", "would you like", "to transfer?"],
              cloze: {
                target: "How much",
                distractors: ["How many", "What number", "How big"],
                explain: "Hỏi số tiền luôn dùng 'How much'.",
              },
            },
            {
              en: "There is a transaction fee of two dollars.",
              vi: "Có phí giao dịch là hai đô la.",
              ipa: "/ðer ɪz ə trænˈzækʃn fiː əv tuː ˈdɑːlərz/",
              pronunciationTip: "'transaction' nhấn âm 2 (/trænˈzækʃn/); 'fee of + số tiền'.",
              register: "formal",
              chunks: ["There is", "a transaction fee", "of two dollars."],
              cloze: {
                target: "transaction fee",
                distractors: ["transfer price", "banking cost of", "service money"],
                explain: "'transaction fee' = phí giao dịch (thuật ngữ chuẩn quốc tế).",
              },
            },
            {
              en: "What's the exchange rate today?",
              vi: "Tỷ giá hôm nay là bao nhiêu?",
              ipa: "/wʌts ði ɪksˈtʃeɪndʒ reɪt təˈdeɪ/",
              pronunciationTip: "'the' trước nguyên âm 'exchange' đọc là /ðiː/; bật /t/ cuối 'rate'.",
              register: "neutral",
              chunks: ["What's", "the exchange rate", "today?"],
              cloze: {
                target: "exchange rate",
                distractors: ["change price", "money ratio", "rate change"],
                explain: "'exchange rate' = tỷ giá hối đoái.",
              },
            },
            {
              en: "I'd like to change dollars into dong.",
              vi: "Tôi muốn đổi đô la sang tiền đồng.",
              ipa: "/aɪd laɪk tə tʃeɪndʒ ˈdɑːlərz ˈɪntə dɔːŋ/",
              pronunciationTip: "Đổi từ tiền tệ A sang B dùng giới từ 'into': 'change/exchange dollars into dong'.",
              register: "polite",
              chunks: ["I'd like to", "change dollars", "into dong."],
              cloze: {
                target: "into",
                distractors: ["for to", "with", "at"],
                explain: "Cấu trúc đổi ngoại tệ: 'change/exchange [tiền A] into [tiền B]'.",
              },
              vietlish: {
                wrong: "I want to change dollar to Vietnam money.",
                why: "Dùng 'I'd like to change dollars into dong' (số nhiều 'dollars', giới từ 'into', tên tiền 'dong').",
              },
            },
            {
              en: "Here is your receipt.",
              vi: "Đây là biên lai của quý khách.",
              ipa: "/hɪr ɪz jʊr rɪˈsiːt/",
              pronunciationTip: "Nhớ âm 'p' câm trong 'receipt' (/rɪˈsiːt/)!",
              register: "polite",
              chunks: ["Here is", "your", "receipt."],
              cloze: {
                target: "receipt",
                distractors: ["recipe", "receive", "note paper"],
                explain: "Biên lai giao dịch là 'receipt' (/rɪˈsiːt/).",
              },
            },
          ],
          dialogue: {
            context: "Khách hàng muốn đổi đô la và chuyển một phần cho người thân.",
            speakers: { A: "Khách hàng", B: "Giao dịch viên" },
            you: "B",
            gist: {
              q: "Khách hàng đã thực hiện hai giao dịch nào tại quầy?",
              options: [
                "Mở tài khoản và xin khóa thẻ",
                "Đổi 500 đô sang tiền đồng và chuyển khoản 5 triệu đồng",
                "Rút tiền mặt và đóng tài khoản",
              ],
              answer: 1,
            },
            lines: [
              [
                "A",
                "Hello. What's the exchange rate today?",
                "Xin chào. Tỷ giá hôm nay là bao nhiêu?",
              ],
              [
                "B",
                "One US dollar is twenty-five thousand dong.",
                "Một đô la Mỹ bằng hai mươi lăm nghìn đồng.",
              ],
              [
                "A",
                "I'd like to change five hundred dollars into dong.",
                "Tôi muốn đổi năm trăm đô sang tiền đồng.",
              ],
              [
                "B",
                "Certainly. Anything else I can help you with?",
                "Vâng ạ. Quý khách còn cần gì nữa không?",
              ],
              [
                "A",
                "Yes, I'd like to transfer money to this account.",
                "Có, tôi muốn chuyển tiền vào tài khoản này.",
              ],
              ["B", "How much would you like to transfer?", "Quý khách muốn chuyển bao nhiêu?"],
              ["A", "Five million dong, please.", "Năm triệu đồng."],
              [
                "B",
                "There is a transaction fee of ten thousand dong. Here is your receipt.",
                "Có phí giao dịch mười nghìn đồng. Đây là biên lai của quý khách.",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 1,
                distractors: [
                  {
                    text: "One US dollar is twenty-five thousands dong.",
                    whyWrong: "Không thêm '-s' sau 'thousand' khi có số cụ thể phía trước ('twenty-five thousand').",
                  },
                  {
                    text: "Here is your receipt.",
                    whyWrong: "Khách mới hỏi tỷ giá hôm nay, chưa thực hiện giao dịch.",
                  },
                ],
              },
              {
                lineIndex: 5,
                distractors: [
                  {
                    text: "How many money do you send?",
                    whyWrong: "'money' không đếm được phải dùng 'How much', và câu chuyên nghiệp là 'How much would you like to transfer?'.",
                  },
                  {
                    text: "What's the exchange rate today?",
                    whyWrong: "Khách vừa yêu cầu chuyển khoản; bạn cần hỏi số tiền khách muốn chuyển.",
                  },
                ],
              },
            ],
          },
          tip: "Số lớn: thousand (nghìn), million (triệu), billion (tỷ). 5.000.000 = five million – không thêm “s”.",
        },
        {
          id: "bank-u1-l3",
          kind: "standard",
          title: "Cards & loans",
          titleVi: "Tư vấn thẻ & khoản vay",
          goal: "Giới thiệu sản phẩm thẻ tín dụng, lãi suất và điều kiện vay cơ bản.",
          level: "B1",
          minutes: 12,
          grammarId: "phrasal-verbs-core",
          microGrammar: {
            title: "Cụm động từ vàng ngành CSKH: “look into it right away”",
            rule: "Khi khách báo sự cố (thẻ bị khóa, giao dịch treo), trấn an ngay bằng lời xin lỗi ngắn + 'I'll look into it right away' (= Tôi sẽ kiểm tra ngay lập tức).",
            example: "I'm sorry about that. I'll look into it right away.",
          },
          phrases: [
            {
              en: "Would you be interested in a credit card?",
              vi: "Quý khách có quan tâm đến thẻ tín dụng không?",
              ipa: "/wʊd jə bi ˈɪntrəstɪd ɪn ə ˈkredɪt kɑːrd/",
              pronunciationTip: "'interested' đọc gọn 3 âm /ˈɪn-trəs-tɪd/ và luôn đi với giới từ 'in'!",
              register: "formal",
              chunks: ["Would you be", "interested in", "a credit card?"],
              cloze: {
                target: "interested in",
                distractors: ["interesting in", "interested on", "interested with"],
                explain: "Cảm nhận của người dùng tính từ đuôi '-ed' + giới từ 'in': 'interested in'.",
              },
              vietlish: {
                wrong: "Are you interesting in a credit card?",
                why: "'interesting' mô tả vật thú vị; cảm giác quan tâm của người phải dùng 'interested in'.",
              },
            },
            {
              en: "There is no annual fee for the first year.",
              vi: "Năm đầu tiên được miễn phí thường niên.",
              ipa: "/ðer ɪz noʊ ˈænjuəl fiː fər ðə fɜːrst jɪr/",
              pronunciationTip: "'annual' (/ˈænjuəl/ = hằng năm); 'annual fee' = phí thường niên.",
              register: "formal",
              chunks: ["There is no", "annual fee", "for the first year."],
              cloze: {
                target: "annual fee",
                distractors: ["year price", "yearly money", "month fee"],
                explain: "Thuật ngữ thẻ ngân hàng chuẩn: 'annual fee' (phí thường niên).",
              },
            },
            {
              en: "The interest rate is eight percent per year.",
              vi: "Lãi suất là tám phần trăm một năm.",
              ipa: "/ði ˈɪntrəst reɪt ɪz eɪt pərˈsent pɜːr jɪr/",
              pronunciationTip: "'percent' KHÔNG thêm '-s' ('eight percent', không nói 'eight percents').",
              register: "formal",
              chunks: ["The interest rate", "is eight percent", "per year."],
              cloze: {
                target: "interest rate",
                distractors: ["profit rate", "loan price", "percent money"],
                explain: "'interest rate' = lãi suất (tiền gửi hoặc khoản vay).",
              },
            },
            {
              en: "You need to provide proof of income.",
              vi: "Quý khách cần cung cấp giấy tờ chứng minh thu nhập.",
              ipa: "/juː niːd tə prəˈvaɪd pruːf əv ˈɪnkʌm/",
              pronunciationTip: "Collocation tài chính chuẩn: 'proof of income' (chứng minh thu nhập) / 'proof of address'.",
              register: "formal",
              chunks: ["You need to provide", "proof", "of income."],
              cloze: {
                target: "proof of income",
                distractors: ["paper of salary", "prove income", "salary proving"],
                explain: "'proof' là danh từ (bằng chứng/giấy tờ chứng minh), khác với động từ 'prove'.",
              },
            },
            {
              en: "My card was blocked.",
              vi: "Thẻ của tôi bị khóa.",
              ipa: "/maɪ kɑːrd wəz blɑːkt/",
              pronunciationTip: "Đuôi '-ed' của 'blocked' đọc là /t/ (/blɑːkt/); cấu trúc bị động quá khứ 'was blocked'.",
              register: "neutral",
              chunks: ["My card", "was", "blocked."],
              cloze: {
                target: "was blocked",
                distractors: ["blocked", "is blocking", "was block"],
                explain: "Thẻ bị khóa (bị động) dùng 'was blocked' / 'has been blocked'.",
              },
            },
            {
              en: "I'll look into it right away.",
              vi: "Tôi sẽ kiểm tra ngay cho quý khách.",
              ipa: "/aɪl lʊk ˈɪntə ɪt raɪt əˈweɪ/",
              pronunciationTip: "'look into it' = kiểm tra/xem xét kỹ vấn đề; 'right away' = ngay lập tức.",
              register: "formal",
              chunks: ["I'll", "look into it", "right away."],
              cloze: {
                target: "look into",
                distractors: ["look up", "see into", "watch for"],
                explain: "Cụm động từ chuyên nghiệp: 'look into a problem/issue' (kiểm tra, xử lý sự cố).",
              },
            },
          ],
          dialogue: {
            context: "Khách hàng đến báo thẻ bị khóa, bạn hỗ trợ và giới thiệu thêm sản phẩm.",
            speakers: { A: "Khách hàng", B: "Chuyên viên" },
            you: "B",
            gist: {
              q: "Vì sao thẻ của khách hàng bị khóa?",
              options: [
                "Thẻ đã hết hạn sử dụng",
                "Khách nhập sai mã PIN ba lần",
                "Khách chưa đóng phí thường niên",
              ],
              answer: 1,
            },
            lines: [
              [
                "A",
                "Hi, my card was blocked and I don't know why.",
                "Chào bạn, thẻ của tôi bị khóa mà tôi không biết tại sao.",
              ],
              [
                "B",
                "I'm sorry about that. I'll look into it right away.",
                "Rất xin lỗi quý khách. Tôi sẽ kiểm tra ngay.",
              ],
              [
                "B",
                "You entered the wrong PIN three times. I've unblocked it for you.",
                "Quý khách đã nhập sai mã PIN ba lần. Tôi đã mở khóa cho quý khách.",
              ],
              ["A", "Thank you so much.", "Cảm ơn bạn rất nhiều."],
              [
                "B",
                "By the way, would you be interested in a credit card?",
                "Nhân tiện, quý khách có quan tâm đến thẻ tín dụng không?",
              ],
              ["A", "Maybe. What's the annual fee?", "Có thể. Phí thường niên là bao nhiêu?"],
              [
                "B",
                "There is no annual fee for the first year. You only need to provide proof of income.",
                "Năm đầu được miễn phí thường niên. Quý khách chỉ cần cung cấp giấy tờ chứng minh thu nhập.",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 1,
                distractors: [
                  {
                    text: "Why did you block your card?",
                    whyWrong: "Câu hỏi nghe như đổ lỗi cho khách hàng — hãy xin lỗi ngắn và trấn an 'I'll look into it right away'.",
                  },
                  {
                    text: "Would you be interested in a credit card?",
                    whyWrong: "Cần giải quyết xong sự cố thẻ bị khóa của khách trước khi giới thiệu sản phẩm mới.",
                  },
                ],
              },
              {
                lineIndex: 6,
                distractors: [
                  {
                    text: "Free year price for first year. Give me salary paper.",
                    whyWrong: "Dùng thuật ngữ chuẩn 'no annual fee for the first year' và 'provide proof of income'.",
                  },
                  {
                    text: "My card was blocked.",
                    whyWrong: "Khách đang hỏi về phí thường niên của thẻ tín dụng.",
                  },
                ],
              },
            ],
          },
          tip: "Bán chéo (cross-selling) nên mở đầu bằng “By the way…” hoặc “May I also suggest…” sau khi đã giải quyết xong vấn đề của khách.",
        },
      ],
    },
    {
      id: "bank-u2",
      title: "Xử lý sự cố & Ngân hàng số",
      desc: "Giải quyết khiếu nại giao dịch, bảo mật OTP và tư vấn tiết kiệm.",
      lessons: [
        {
          id: "bank-u2-l1",
          kind: "standard",
          title: "Handling complaints & failed transfers",
          titleVi: "Xử lý giao dịch lỗi & khiếu nại",
          goal: "Trấn an khách đang bức xúc, giải thích giao dịch treo và cam kết thời gian hoàn tiền.",
          level: "B1",
          minutes: 12,
          grammarId: "hedging-politeness",
          microGrammar: {
            title: "Công thức 3 bước xoa dịu khách hàng (L.A.S)",
            rule: "Listen & Empathize ('I completely understand your frustration') → Apologize & Act ('I'll check the reference number right away') → Set timeline ('The amount will be refunded within 24 hours').",
            example: "I understand how frustrating that is. The amount will be refunded within 24 hours.",
          },
          phrases: [
            {
              en: "I completely understand your concern.",
              vi: "Tôi hoàn toàn hiểu sự lo lắng của quý khách.",
              ipa: "/aɪ kəmˈpliːtli ˌʌndərˈstænd jʊr kənˈsɜːrn/",
              pronunciationTip: "Hạ tông giọng bình tĩnh, nhấn ở 'com-PLETE-ly' và 'con-CERN' để tạo sự đồng cảm.",
              register: "formal",
              chunks: ["I completely", "understand", "your concern."],
              cloze: {
                target: "concern",
                distractors: ["angry", "worry about", "complaining"],
                explain: "'understand your concern / frustration' là câu đồng cảm chuẩn mực nhất trong CSKH ngân hàng.",
              },
            },
            {
              en: "I was charged twice for the same payment.",
              vi: "Tôi bị trừ tiền hai lần cho cùng một giao dịch.",
              ipa: "/aɪ wəz tʃɑːrdʒd twaɪs fər ðə seɪm ˈpeɪmənt/",
              pronunciationTip: "Bị trừ tiền = 'be charged' (/tʃɑːrdʒd/); 'twice' = hai lần.",
              register: "neutral",
              chunks: ["I was charged twice", "for", "the same payment."],
              cloze: {
                target: "charged twice",
                distractors: ["paid two", "minus twice", "cut money twice"],
                explain: "Bị trừ tiền hai lần dùng bị động chuẩn: 'be charged twice' (không dịch thẳng thành 'minus money').",
              },
              vietlish: {
                wrong: "My account was minus two times.",
                why: "'minus' là dấu trừ toán học — bị trừ tiền trên thẻ/tài khoản phải dùng 'was charged twice' hoặc 'was debited twice'.",
              },
            },
            {
              en: "Could you share the transaction reference number?",
              vi: "Quý khách vui lòng cung cấp mã tham chiếu giao dịch được không?",
              ipa: "/kʊd jə ʃer ðə trænˈzækʃn ˈrefrəns ˈnʌmbər/",
              pronunciationTip: "'reference' đọc gọn 2–3 âm /ˈref-rəns/ (nhấn âm 1).",
              register: "formal",
              chunks: ["Could you share", "the transaction", "reference number?"],
              cloze: {
                target: "reference number",
                distractors: ["code bill", "number paper", "transfer name"],
                explain: "'transaction reference number' = mã tra soát/mã tham chiếu giao dịch.",
              },
            },
            {
              en: "The payment is currently pending.",
              vi: "Giao dịch hiện đang ở trạng thái chờ xử lý.",
              ipa: "/ðə ˈpeɪmənt ɪz ˈkɜːrəntli ˈpendɪŋ/",
              pronunciationTip: "'pending' (/ˈpendɪŋ/) là từ chuẩn mô tả giao dịch đang treo/chờ đối soát.",
              register: "formal",
              chunks: ["The payment", "is currently", "pending."],
              cloze: {
                target: "pending",
                distractors: ["waiting", "hanging", "stopping"],
                explain: "Giao dịch đang chờ đối soát trong ngân hàng dùng tính từ 'pending' (không dùng 'hanging').",
              },
            },
            {
              en: "The amount will be refunded within three business days.",
              vi: "Số tiền sẽ được hoàn lại trong vòng ba ngày làm việc.",
              ipa: "/ði əˈmaʊnt wɪl bi rɪˈfʌndɪd wɪˈðɪn θriː ˈbɪznəs deɪz/",
              pronunciationTip: "'within' (= trong vòng tối đa…) mang tính cam kết rõ ràng hơn 'in'.",
              register: "formal",
              chunks: ["The amount", "will be refunded", "within three business days."],
              cloze: {
                target: "within",
                distractors: ["inside", "into", "between"],
                explain: "Trong vòng một thời hạn nhất định luôn dùng 'within' ('within 24 hours / three business days').",
              },
            },
            {
              en: "Thank you for your patience.",
              vi: "Cảm ơn quý khách đã kiên nhẫn chờ đợi.",
              ipa: "/θæŋk juː fər jʊr ˈpeɪʃns/",
              pronunciationTip: "'patience' (/ˈpeɪʃns/ = sự kiên nhẫn) — chuyên nghiệp hơn nhiều so với chỉ nói 'Sorry for waiting'!",
              register: "formal",
              chunks: ["Thank you", "for your", "patience."],
              cloze: {
                target: "patience",
                distractors: ["patient", "waiting time", "calm"],
                explain: "Sau 'your' cần danh từ 'patience' (sự kiên nhẫn); 'patient' là tính từ hoặc bệnh nhân.",
              },
            },
          ],
          dialogue: {
            context: "Khách hàng lo lắng gọi/đến quầy vì bị trừ tiền 2 lần khi quẹt thẻ mua hàng.",
            speakers: { A: "Khách hàng", B: "Chuyên viên" },
            you: "B",
            gist: {
              q: "Chuyên viên giải thích thế nào về khoản bị trừ lần thứ hai?",
              options: [
                "Tài khoản đã bị hacker chiếm đoạt",
                "Giao dịch đang treo chờ xử lý và sẽ hoàn trong vòng 3 ngày làm việc",
                "Khách phải tự liên hệ cửa hàng, ngân hàng không hỗ trợ",
              ],
              answer: 1,
            },
            lines: [
              ["A", "Excuse me! I was charged twice for the same payment this morning.", "Xin lỗi! Sáng nay tôi bị trừ tiền hai lần cho cùng một giao dịch."],
              ["B", "I completely understand your concern. Let me check that for you right away.", "Tôi hoàn toàn hiểu sự lo lắng của quý khách. Để tôi kiểm tra ngay."],
              ["B", "Could you share the transaction reference number?", "Quý khách cho tôi xin mã tham chiếu giao dịch được không ạ?"],
              ["A", "Sure, here it is on my banking app.", "Đây, nó hiện trên ứng dụng ngân hàng của tôi."],
              ["B", "Thank you. I see the second payment is currently pending. It hasn't been settled.", "Cảm ơn quý khách. Giao dịch thứ hai hiện đang ở trạng thái chờ, chưa quyết toán."],
              ["A", "So when will I get my money back?", "Vậy bao giờ tôi nhận lại tiền?"],
              ["B", "The amount will be refunded within three business days. Thank you for your patience.", "Số tiền sẽ được hoàn lại trong vòng ba ngày làm việc. Cảm ơn quý khách đã kiên nhẫn."],
            ],
            contextualReplies: [
              {
                lineIndex: 1,
                distractors: [
                  {
                    text: "Don't worry, maybe you pressed the button twice.",
                    whyWrong: "Tránh suy đoán đổ lỗi cho khách! Hãy đồng cảm trước: 'I completely understand your concern'.",
                  },
                  {
                    text: "The interest rate is eight percent per year.",
                    whyWrong: "Lạc đề — khách đang khiếu nại bị trừ tiền hai lần.",
                  },
                ],
              },
              {
                lineIndex: 6,
                distractors: [
                  {
                    text: "Money will back inside three work days.",
                    whyWrong: "Dùng bị động chuẩn 'will be refunded within three business days'.",
                  },
                  {
                    text: "Thank you for your patient.",
                    whyWrong: "Cần danh từ 'patience' (sự kiên nhẫn), không dùng 'patient' và chưa trả lời mốc thời gian hoàn tiền.",
                  },
                ],
              },
            ],
          },
          tip: "Trong CSKH quốc tế, câu 'Thank you for your patience' tạo cảm giác tích cực hơn nhiều so với 'Sorry for the delay' vì bạn đang khen ngợi sự lịch sự của khách.",
          aiMission: {
            scenario: "Sona là khách hàng nước ngoài đang rất lo vì bị trừ tiền 2 lần khi mua vé máy bay. Bạn là chuyên viên hỗ trợ ngân hàng.",
            checklist: [
              "Đồng cảm và trấn an khách ('I completely understand your concern')",
              "Xin mã tham chiếu giao dịch và giải thích trạng thái 'pending'",
              "Cam kết thời gian hoàn tiền bằng 'within ... business days' và cảm ơn khách",
            ],
            openingEn: "Hi, I'm really worried — I just noticed I was charged twice for my flight ticket!",
            openingVi: "Chào bạn, tôi rất lo — tôi vừa thấy mình bị trừ tiền hai lần cho vé máy bay!",
          },
        },
        {
          id: "bank-u2-l2",
          kind: "standard",
          title: "Digital banking & security",
          titleVi: "Ngân hàng số, OTP & bảo mật",
          goal: "Hướng dẫn khách kích hoạt ứng dụng ngân hàng, cài hạn mức và cảnh báo an toàn OTP.",
          level: "B1",
          minutes: 10,
          grammarId: "modal-verbs",
          microGrammar: {
            title: "Cảnh báo bảo mật rõ ràng với “Never + V” & “should never”",
            rule: "Khi nhắc quy tắc an toàn tài chính, dùng câu ngắn, dứt khoát và dễ nhớ: 'Never share your OTP with anyone — not even bank staff.'",
            example: "Please keep in mind that you should never share your OTP with anyone.",
          },
          phrases: [
            {
              en: "You can manage your account through our mobile app.",
              vi: "Quý khách có thể quản lý tài khoản qua ứng dụng di động của chúng tôi.",
              ipa: "/juː kæn ˈmænɪdʒ jʊr əˈkaʊnt θruː ˈaʊər ˈmoʊbl æp/",
              pronunciationTip: "'through' đọc là /θruː/ (âm 'gh' câm, đầu lưỡi đặt nhẹ giữa răng cho /θ/).",
              register: "formal",
              chunks: ["You can manage", "your account", "through our mobile app."],
              cloze: {
                target: "through",
                distractors: ["by on", "inside of", "across"],
                explain: "Thực hiện thao tác qua một nền tảng/ứng dụng dùng 'through' hoặc 'via' ('through our mobile app').",
              },
            },
            {
              en: "You'll receive a one-time passcode by SMS.",
              vi: "Quý khách sẽ nhận được mã xác thực một lần qua tin nhắn.",
              ipa: "/juːl rɪˈsiːv ə ˈwʌn taɪm ˈpæskoʊd baɪ ˌesemˈes/",
              pronunciationTip: "OTP = one-time passcode (hoặc one-time password); 'receive' nhấn âm 2 (/rɪˈsiːv/).",
              register: "formal",
              chunks: ["You'll receive", "a one-time passcode", "by SMS."],
              cloze: {
                target: "receive",
                distractors: ["receipt", "getting", "take"],
                explain: "'receive' là động từ (nhận được); không nhầm với danh từ 'receipt' (biên lai).",
              },
            },
            {
              en: "Never share your OTP with anyone.",
              vi: "Tuyệt đối không chia sẻ mã OTP với bất kỳ ai.",
              ipa: "/ˈnevər ʃer jʊr ˌoʊtiːˈpiː wɪð ˈeniwʌn/",
              pronunciationTip: "Cấu trúc chuẩn: 'share something WITH someone' (không dùng 'share to').",
              register: "formal",
              chunks: ["Never share", "your OTP", "with anyone."],
              cloze: {
                target: "with anyone",
                distractors: ["to anyone", "for anyone", "with no one"],
                explain: "Động từ 'share' đi với giới từ 'with'; đã có 'Never' thì dùng 'anyone' (không dùng phủ định kép 'no one').",
              },
              vietlish: {
                wrong: "Never share your OTP to anyone.",
                why: "Tiếng Việt nói 'chia sẻ cho ai', nhưng tiếng Anh luôn dùng 'share something WITH someone'.",
              },
            },
            {
              en: "You can set a daily transfer limit.",
              vi: "Quý khách có thể cài đặt hạn mức chuyển khoản theo ngày.",
              ipa: "/juː kæn set ə ˈdeɪli ˈtrænsfɜːr ˈlɪmɪt/",
              pronunciationTip: "Collocation chuẩn: 'set a daily limit' / 'raise your limit'.",
              register: "formal",
              chunks: ["You can set", "a daily", "transfer limit."],
              cloze: {
                target: "transfer limit",
                distractors: ["money maximum", "sending top", "limit transfer"],
                explain: "Danh từ ghép chuẩn tài chính: 'daily transfer limit' (hạn mức chuyển khoản ngày).",
              },
            },
            {
              en: "Please report any suspicious activity immediately.",
              vi: "Vui lòng báo ngay nếu thấy bất kỳ giao dịch đáng ngờ nào.",
              ipa: "/pliːz rɪˈpɔːrt ˈeni səˈspɪʃəs ækˈtɪvəti ɪˈmiːdiətli/",
              pronunciationTip: "'suspicious' nhấn âm 2: sə-SPI-shəs (/səˈspɪʃəs/).",
              register: "formal",
              chunks: ["Please report", "any suspicious activity", "immediately."],
              cloze: {
                target: "suspicious",
                distractors: ["strange of", "danger", "cheating"],
                explain: "'suspicious activity / transaction' = giao dịch bất thường, đáng ngờ.",
              },
            },
            {
              en: "You can freeze your card with one tap.",
              vi: "Quý khách có thể tạm khóa thẻ chỉ với một chạm.",
              ipa: "/juː kæn friːz jʊr kɑːrd wɪð wʌn tæp/",
              pronunciationTip: "'freeze your card' (= tạm khóa thẻ trên app để giữ an toàn) tự nhiên hơn 'stop your card'.",
              register: "polite",
              chunks: ["You can freeze", "your card", "with one tap."],
              cloze: {
                target: "freeze",
                distractors: ["ice", "close down", "off"],
                explain: "Tạm khóa thẻ ngay trên ứng dụng gọi là 'freeze / lock your card'.",
              },
            },
          ],
          dialogue: {
            context: "Bạn hướng dẫn khách nước ngoài kích hoạt ứng dụng ngân hàng số sau khi mở tài khoản.",
            speakers: { A: "Khách hàng", B: "Giao dịch viên" },
            you: "B",
            gist: {
              q: "Nếu làm mất thẻ, khách hàng có thể làm gì ngay trên ứng dụng?",
              options: [
                "Phải chờ đến sáng hôm sau ra chi nhánh",
                "Tạm khóa thẻ ngay lập tức chỉ với một chạm",
                "Gửi mã OTP cho nhân viên để khóa hộ",
              ],
              answer: 1,
            },
            lines: [
              ["B", "You can manage your account through our mobile app. Let's activate it now.", "Quý khách có thể quản lý tài khoản qua ứng dụng di động. Ta kích hoạt ngay nhé."],
              ["A", "Great! How do I verify my login?", "Tuyệt! Tôi xác thực đăng nhập thế nào?"],
              ["B", "You'll receive a one-time passcode by SMS. Just enter it here.", "Quý khách sẽ nhận mã OTP qua SMS. Chỉ cần nhập vào đây ạ."],
              ["A", "Got it. Is it safe if I lose my card?", "Hiểu rồi. Nếu tôi làm mất thẻ thì có an toàn không?"],
              ["B", "Yes, you can freeze your card with one tap, and you can also set a daily transfer limit.", "Có ạ, quý khách có thể tạm khóa thẻ chỉ với một chạm và cài hạn mức chuyển khoản ngày."],
              ["A", "That's really convenient. Anything else I should know?", "Tiện thật đấy. Còn lưu ý nào nữa không?"],
              ["B", "Please remember: never share your OTP with anyone, and report any suspicious activity immediately.", "Quý khách lưu ý: không bao giờ chia sẻ OTP với ai và báo ngay nếu có hoạt động đáng ngờ."],
            ],
            contextualReplies: [
              {
                lineIndex: 4,
                distractors: [
                  {
                    text: "You can ice your card on the phone.",
                    whyWrong: "Tạm khóa thẻ là 'freeze your card' (hoặc 'lock your card'), không dùng 'ice'.",
                  },
                  {
                    text: "Please share your OTP to me.",
                    whyWrong: "Sai cả nghiệp vụ bảo mật lẫn giới từ ('share with').",
                  },
                ],
              },
              {
                lineIndex: 6,
                distractors: [
                  {
                    text: "Never share your OTP to no one.",
                    whyWrong: "Lỗi giới từ 'to' (phải là 'with') và phủ định kép ('Never… anyone').",
                  },
                  {
                    text: "I was charged twice.",
                    whyWrong: "Khách đang hỏi thêm lưu ý bảo mật khi dùng app.",
                  },
                ],
              },
            ],
          },
          tip: "Luôn nhớ giới từ cố định 'share + [cái gì] + with + [ai]' — đây là một trong những lỗi Vietlish dai dẳng nhất của người Việt trong môi trường công việc.",
        },
        {
          id: "bank-u2-l3",
          kind: "standard",
          title: "Savings & investment basics",
          titleVi: "Tiết kiệm & tư vấn đầu tư cơ bản",
          goal: "So sánh gửi tiết kiệm có kỳ hạn, không kỳ hạn và giải thích rủi ro/lợi nhuận cơ bản.",
          level: "B1",
          minutes: 12,
          grammarId: "conditional-1",
          microGrammar: {
            title: "Tư vấn điều kiện rõ ràng bằng Câu điều kiện loại 1",
            rule: "Khi giải thích quy định rút trước hạn hoặc mức lãi suất theo kỳ hạn, dùng Câu điều kiện loại 1 ('If + Hiện tại đơn, S + will + V') để khách dễ hình dung quyền lợi.",
            example: "If you choose a 12-month term, you'll get a higher interest rate.",
          },
          phrases: [
            {
              en: "Are you looking for short-term or long-term savings?",
              vi: "Quý khách đang tìm gói tiết kiệm ngắn hạn hay dài hạn ạ?",
              ipa: "/ɑːr juː ˈlʊkɪŋ fər ˈʃɔːrt tɜːrm ɔːr ˈlɔːŋ tɜːrm ˈseɪvɪŋz/",
              pronunciationTip: "'savings' (tiền tiết kiệm) luôn có '-s' ở cuối (/ˈseɪvɪŋz/).",
              register: "formal",
              chunks: ["Are you looking for", "short-term", "or long-term savings?"],
              cloze: {
                target: "looking for",
                distractors: ["finding for", "searching to", "seeing for"],
                explain: "'look for' = tìm kiếm (không thêm 'for' sau 'find'!).",
              },
            },
            {
              en: "A fixed deposit offers a higher interest rate.",
              vi: "Tiền gửi có kỳ hạn mang lại lãi suất cao hơn.",
              ipa: "/ə fɪkst dɪˈpɑːzɪt ˈɔːfərz ə ˈhaɪər ˈɪntrəst reɪt/",
              pronunciationTip: "'deposit' nhấn âm 2: de-PO-zit (/dɪˈpɑːzɪt/).",
              register: "formal",
              chunks: ["A fixed deposit", "offers", "a higher interest rate."],
              cloze: {
                target: "fixed deposit",
                distractors: ["standing money", "locked saving", "hard deposit"],
                explain: "'fixed deposit' (hoặc 'term deposit') = tiền gửi tiết kiệm có kỳ hạn.",
              },
            },
            {
              en: "If you withdraw early, the rate will be lower.",
              vi: "Nếu quý khách rút trước hạn, lãi suất sẽ thấp hơn.",
              ipa: "/ɪf juː wɪðˈdrɔː ˈɜːrli ðə reɪt wɪl bi ˈloʊər/",
              pronunciationTip: "'withdraw' nhấn âm 2: with-DRAW (/wɪðˈdrɔː/ = rút tiền).",
              register: "formal",
              chunks: ["If you withdraw early,", "the rate", "will be lower."],
              cloze: {
                target: "withdraw",
                distractors: ["take out money back", "pull money", "minus"],
                explain: "Động từ chuyên ngành rút tiền là 'withdraw' (danh từ: 'withdrawal').",
              },
            },
            {
              en: "The minimum deposit is ten million dong.",
              vi: "Số tiền gửi tối thiểu là mười triệu đồng.",
              ipa: "/ðə ˈmɪnɪməm dɪˈpɑːzɪt ɪz ten ˈmɪljən dɔːŋ/",
              pronunciationTip: "'minimum' nhấn âm 1: MI-ni-mum (/ˈmɪnɪməm/).",
              register: "formal",
              chunks: ["The minimum deposit", "is ten million", "dong."],
              cloze: {
                target: "minimum",
                distractors: ["least", "fewest", "bottom"],
                explain: "'minimum deposit / balance' = mức tiền gửi / số dư tối thiểu.",
              },
            },
            {
              en: "Higher returns usually come with higher risk.",
              vi: "Lợi nhuận cao hơn thường đi kèm rủi ro cao hơn.",
              ipa: "/ˈhaɪər rɪˈtɜːrnz ˈjuːʒuəli kʌm wɪð ˈhaɪər rɪsk/",
              pronunciationTip: "'returns' trong tài chính nghĩa là lợi nhuận đầu tư; dùng 'usually' để diễn đạt khách quan.",
              register: "formal",
              chunks: ["Higher returns", "usually come with", "higher risk."],
              cloze: {
                target: "come with",
                distractors: ["go by", "bring to", "have on"],
                explain: "'come with' = đi kèm với (collocation cực tự nhiên khi giải thích đánh đổi lợi ích – rủi ro).",
              },
            },
            {
              en: "Would you like me to prepare a comparison table?",
              vi: "Quý khách có muốn tôi chuẩn bị một bảng so sánh không ạ?",
              ipa: "/wʊd jə laɪk miː tə prɪˈper ə kəmˈpærɪsn ˈteɪbl/",
              pronunciationTip: "'Would you like me to + V?' = Quý khách có muốn tôi làm giúp… không? (câu đề nghị cực tinh tế).",
              register: "formal",
              chunks: ["Would you like me to", "prepare", "a comparison table?"],
              cloze: {
                target: "like me to",
                distractors: ["want I", "like that I", "want me"],
                explain: "Cấu trúc chuẩn: 'Would you like me to + V?' (không dùng 'want that I…').",
              },
            },
          ],
          dialogue: {
            context: "Khách hàng muốn gửi tiết kiệm nhàn rỗi và hỏi tư vấn gói phù hợp.",
            speakers: { A: "Khách hàng", B: "Chuyên viên" },
            you: "B",
            gist: {
              q: "Điều gì xảy ra nếu khách rút tiền gửi có kỳ hạn trước ngày đáo hạn?",
              options: [
                "Bị mất toàn bộ tiền gốc",
                "Lãi suất nhận được sẽ thấp hơn",
                "Không được phép rút trong mọi trường hợp",
              ],
              answer: 1,
            },
            lines: [
              ["A", "I'd like to put some extra money into savings. What options do you have?", "Tôi muốn gửi tiết kiệm một khoản tiền nhàn rỗi. Bên bạn có gói nào?"],
              ["B", "Are you looking for short-term or long-term savings?", "Quý khách đang tìm gói tiết kiệm ngắn hạn hay dài hạn ạ?"],
              ["A", "Probably six to twelve months.", "Chắc khoảng sáu đến mười hai tháng."],
              ["B", "A fixed deposit offers a higher interest rate. The minimum deposit is ten million dong.", "Tiền gửi có kỳ hạn có lãi suất cao hơn. Mức gửi tối thiểu là mười triệu đồng."],
              ["A", "What if I need the money suddenly?", "Nếu tôi đột xuất cần tiền thì sao?"],
              ["B", "If you withdraw early, the rate will be lower, but your principal stays safe.", "Nếu rút trước hạn thì lãi suất sẽ thấp hơn, nhưng tiền gốc vẫn an toàn ạ."],
              ["B", "Would you like me to prepare a comparison table for six and twelve months?", "Quý khách có muốn tôi in bảng so sánh giữa kỳ hạn 6 và 12 tháng không?"],
            ],
            contextualReplies: [
              {
                lineIndex: 1,
                distractors: [
                  {
                    text: "Are you finding for short-term saving?",
                    whyWrong: "Dùng 'looking for' (không thêm 'for' sau 'find') và 'savings' (có -s).",
                  },
                  {
                    text: "Never share your OTP with anyone.",
                    whyWrong: "Khách đang hỏi về các gói tiết kiệm, chưa nói về OTP.",
                  },
                ],
              },
              {
                lineIndex: 5,
                distractors: [
                  {
                    text: "If you pull money early, rate is down.",
                    whyWrong: "Dùng động từ chuyên ngành 'withdraw early' và câu điều kiện loại 1 'the rate will be lower'.",
                  },
                  {
                    text: "The payment is currently pending.",
                    whyWrong: "Khách đang hỏi quy định rút trước hạn, không phải báo giao dịch treo.",
                  },
                ],
              },
            ],
          },
          tip: "Trong tư vấn tài chính, dùng cấu trúc 'Would you like me to + V?' để chủ động đề xuất hỗ trợ luôn tạo ấn tượng chuyên nghiệp vượt trội.",
        },
      ],
    },
  ],
};
