import type { Track } from "./types";

export const techTrack: Track = {
  id: "tech",
  kind: "domain",
  title: "Công nghệ & IT",
  subtitle: "Developer, tester, BA, PM",
  desc: "Tiếng Anh thực chiến cho kỹ sư phần mềm làm việc với team và khách hàng quốc tế: daily stand-up, báo lỗi, demo sản phẩm, sprint planning, code review và phỏng vấn kỹ thuật.",
  icon: "Cpu",
  levels: "A2 → B2",
  audience: "Kỹ sư phần mềm, tester, BA, PM làm outsource hoặc trong công ty đa quốc gia.",
  status: "available",
  units: [
    {
      id: "tech-u1",
      title: "Làm việc với team quốc tế",
      desc: "Báo cáo tiến độ, báo lỗi và demo sản phẩm với khách hàng.",
      lessons: [
        {
          id: "tech-u1-l1",
          kind: "standard",
          title: "Daily stand-up",
          titleVi: "Họp daily stand-up",
          goal: "Báo cáo việc đã làm, việc sắp làm và vướng mắc trong cuộc họp hằng ngày.",
          level: "A2",
          minutes: 10,
          grammarId: "future-forms",
          microGrammar: {
            title: "3 thì vàng trong Daily Stand-up (Past · Going to · Present)",
            rule: "Hôm qua đã xong → Quá khứ đơn ('Yesterday, I finished…'); Hôm nay dự định làm → 'Today, I'm going to work on…'; Vướng mắc hiện tại → 'I'm blocked by…'.",
            example: "Yesterday I finished the login page. Today I'm going to work on payments.",
          },
          phrases: [
            {
              en: "Yesterday, I finished the login page.",
              vi: "Hôm qua tôi đã làm xong trang đăng nhập.",
              ipa: "/ˈjestərdeɪ aɪ ˈfɪnɪʃt ðə ˈlɒɡɪn peɪdʒ/",
              pronunciationTip: "'finished' kết thúc bằng /t/ (/ˈfɪnɪʃt/), KHÔNG đọc thành 'fi-ni-sịt'!",
              register: "neutral",
              chunks: ["Yesterday,", "I finished", "the login page."],
              cloze: {
                target: "finished",
                distractors: ["finish", "have finished", "was finish"],
                explain: "Có mốc quá khứ 'Yesterday' luôn chia quá khứ đơn ('finished').",
              },
              vietlish: {
                wrong: "Yesterday, I already finish the login page.",
                why: "Quên chia quá khứ 'finished' và dùng thừa 'already' cùng 'yesterday'.",
              },
              pattern: {
                template: "Yesterday, I finished [the search API / the checkout tests / fixing bug #42].",
                examples: ["Yesterday, I finished the search API.", "Yesterday, I finished writing unit tests."],
              },
            },
            {
              en: "Today, I'm going to work on the payment feature.",
              vi: "Hôm nay tôi sẽ làm tính năng thanh toán.",
              ipa: "/təˈdeɪ aɪm ˈɡoʊɪŋ tə wɜːrk ɒn ðə ˈpeɪmənt ˈfiːtʃər/",
              pronunciationTip: "Cụm chuẩn IT: 'work ON a feature/ticket/task' (giới từ 'on', không dùng 'work the feature').",
              register: "neutral",
              chunks: ["Today,", "I'm going to work on", "the payment feature."],
              cloze: {
                target: "work on",
                distractors: ["work", "do on", "make in"],
                explain: "Làm một task/tính năng luôn dùng 'work on + danh từ'.",
              },
              vietlish: {
                wrong: "Today, I will make the payment feature.",
                why: "Trong team Agile/IT quốc tế, dùng 'I'm going to work on…' tự nhiên hơn nhiều so với 'make a feature'.",
              },
            },
            {
              en: "I'm blocked by the API issue.",
              vi: "Tôi đang bị chặn bởi lỗi API.",
              ipa: "/aɪm blɒkt baɪ ði ˌeɪpiːˈaɪ ˈɪʃuː/",
              pronunciationTip: "'issue' đọc là /ˈɪʃuː/ (nhấn âm 1, âm /ʃ/), không đọc là 'ít-su'!",
              register: "neutral",
              note: "“blocked” = không thể tiếp tục vì phụ thuộc việc khác.",
              chunks: ["I'm blocked", "by", "the API issue."],
              cloze: {
                target: "blocked by",
                distractors: ["blocking by", "stuck to", "stopped of"],
                explain: "Thuật ngữ chuẩn Agile: 'be blocked by + nguyên nhân' (đang bị vướng bởi…). ",
              },
            },
            {
              en: "I need some help with the database.",
              vi: "Tôi cần hỗ trợ về cơ sở dữ liệu.",
              ipa: "/aɪ niːd sʌm help wɪð ðə ˈdeɪtəbeɪs/",
              pronunciationTip: "'database' nhấn âm 1: DAY-tə-base (/ˈdeɪtəbeɪs/); 'help WITH + vấn đề'.",
              register: "neutral",
              chunks: ["I need", "some help", "with the database."],
              cloze: {
                target: "with",
                distractors: ["about", "for to", "on of"],
                explain: "Cấu trúc chuẩn: 'need help with something' (cần giúp về việc gì).",
              },
            },
            {
              en: "It should be done by Friday.",
              vi: "Việc này sẽ xong trước thứ Sáu.",
              ipa: "/ɪt ʃʊd bi dʌn baɪ ˈfraɪdeɪ/",
              pronunciationTip: "'by Friday' = chậm nhất là đến thứ Sáu (khác với 'until Friday' = kéo dài liên tục đến thứ Sáu).",
              register: "neutral",
              chunks: ["It should be done", "by", "Friday."],
              cloze: {
                target: "by",
                distractors: ["until", "in", "at"],
                explain: "Hạn chót (deadline) luôn dùng giới từ 'by': 'by Friday / by end of day (EOD)'.",
              },
            },
            {
              en: "Let's discuss it after the meeting.",
              vi: "Chúng ta bàn việc đó sau cuộc họp nhé.",
              ipa: "/lets dɪˈskʌs ɪt ˈæftər ðə ˈmiːtɪŋ/",
              pronunciationTip: "CHÚ Ý: 'discuss' đi thẳng với tân ngữ — TUYỆT ĐỐI KHÔNG nói 'discuss about it'!",
              register: "neutral",
              chunks: ["Let's discuss it", "after", "the meeting."],
              cloze: {
                target: "discuss it",
                distractors: ["discuss about it", "discussing it", "discuss to it"],
                explain: "'discuss' là ngoại động từ đi thẳng tân ngữ ('discuss it'), KHÔNG dùng 'about'!",
              },
              vietlish: {
                wrong: "Let's discuss about it after the meeting.",
                why: "Lỗi kinh điển số 1 của dân văn phòng Việt: 'talk ABOUT it' nhưng 'discuss it' (không có 'about')!",
              },
            },
          ],
          dialogue: {
            context: "Buổi daily stand-up 15 phút với Scrum Master người Úc.",
            speakers: { A: "Scrum Master", B: "Bạn" },
            you: "B",
            gist: {
              q: "Vướng mắc (blocker) hiện tại của bạn trong buổi stand-up là gì?",
              options: [
                "Chưa xong trang đăng nhập",
                "Đang bị chặn bởi lỗi API và cần team backend hỗ trợ",
                "Máy tính bị hỏng không cài được trình duyệt",
              ],
              answer: 1,
            },
            lines: [
              [
                "A",
                "Good morning, everyone. Let's start. What did you do yesterday?",
                "Chào buổi sáng mọi người. Bắt đầu nhé. Hôm qua bạn làm gì?",
              ],
              [
                "B",
                "Yesterday, I finished the login page.",
                "Hôm qua tôi đã làm xong trang đăng nhập.",
              ],
              ["A", "Great. What are you working on today?", "Tuyệt. Hôm nay bạn làm gì?"],
              [
                "B",
                "Today, I'm going to work on the payment feature.",
                "Hôm nay tôi sẽ làm tính năng thanh toán.",
              ],
              ["A", "Any blockers?", "Có vướng mắc gì không?"],
              [
                "B",
                "Yes, I'm blocked by the API issue. I need some help from the backend team.",
                "Có, tôi đang bị chặn bởi lỗi API. Tôi cần backend hỗ trợ.",
              ],
              [
                "A",
                "OK, let's discuss it after the meeting.",
                "Được, chúng ta bàn sau cuộc họp nhé.",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 1,
                distractors: [
                  {
                    text: "Yesterday, I already finish the login page.",
                    whyWrong: "Quá khứ đơn phải chia 'finished' và không ghép 'already' với 'yesterday'.",
                  },
                  {
                    text: "Today, I'm going to work on the payment feature.",
                    whyWrong: "Scrum Master đang hỏi việc bạn làm HÔM QUA ('What did you do yesterday?').",
                  },
                ],
              },
              {
                lineIndex: 5,
                distractors: [
                  {
                    text: "Yes, let's discuss about the API after meeting.",
                    whyWrong: "Không dùng 'discuss about', và cần nêu rõ bạn đang bị chặn bởi lỗi gì ('I'm blocked by…').",
                  },
                  {
                    text: "Yesterday, I finished the login page.",
                    whyWrong: "Scrum Master đang hỏi về vướng mắc ('Any blockers?').",
                  },
                ],
              },
            ],
          },
          tip: "Stand-up chỉ cần 3 ý: Yesterday – Today – Blockers. Đặc biệt nhớ không nói 'discuss about' — chỉ nói 'discuss it'!",
          aiMission: {
            scenario: "Sona là Scrum Master người Úc đang điều hành buổi daily stand-up 15 phút của dự án.",
            checklist: [
              "Báo việc đã làm hôm qua bằng quá khứ đơn ('Yesterday, I finished…')",
              "Nêu việc hôm nay dùng 'work on…' và ước lượng xong dùng 'by [ngày]'",
              "Nêu 1 vướng mắc dùng 'I'm blocked by…' và hẹn trao đổi sau họp (tránh 'discuss about')",
            ],
            openingEn: "Morning team! Let's kick off stand-up. What did you wrap up yesterday?",
            openingVi: "Chào buổi sáng cả nhóm! Bắt đầu stand-up nhé. Hôm qua bạn đã hoàn thành việc gì?",
          },
        },
        {
          id: "tech-u1-l2",
          kind: "standard",
          title: "Reporting a bug",
          titleVi: "Báo lỗi & hỗ trợ kỹ thuật",
          goal: "Mô tả lỗi rõ ràng: bước tái hiện, kết quả mong đợi và kết quả thực tế.",
          level: "B1",
          minutes: 12,
          grammarId: "present-simple",
          microGrammar: {
            title: "Mô tả hành vi lặp lại của lỗi bằng Hiện tại đơn",
            rule: "Khi tường thuật lỗi vẫn đang xảy ra trong phần mềm, dùng Hiện tại đơn: 'The app crashes when I click Pay', 'It works on Chrome but not on Safari'.",
            example: "When I click Submit, the page freezes and shows an error.",
          },
          phrases: [
            {
              en: "I found a bug on the checkout page.",
              vi: "Tôi phát hiện một lỗi ở trang thanh toán.",
              ipa: "/aɪ faʊnd ə bʌɡ ɒn ðə ˈtʃekaʊt peɪdʒ/",
              pronunciationTip: "Trên một trang web/màn hình luôn dùng giới từ 'on': 'on the checkout page'.",
              register: "neutral",
              chunks: ["I found a bug", "on", "the checkout page."],
              cloze: {
                target: "on",
                distractors: ["in", "at", "into"],
                explain: "Trang web / màn hình dùng giới từ 'on' ('on the checkout page', 'on mobile').",
              },
            },
            {
              en: "Here are the steps to reproduce it.",
              vi: "Đây là các bước để tái hiện lỗi.",
              ipa: "/hɪr ɑːr ðə steps tə ˌriːprəˈduːs ɪt/",
              pronunciationTip: "'reproduce' nhấn âm 3: re-prə-DUCE (/ˌriːprəˈduːs/) — thuật ngữ QA chuẩn quốc tế.",
              register: "neutral",
              chunks: ["Here are", "the steps", "to reproduce it."],
              cloze: {
                target: "reproduce",
                distractors: ["remake", "repeat again", "copy"],
                explain: "'steps to reproduce' = các bước tái hiện lỗi (thuật ngữ chuẩn Jira/GitHub).",
              },
            },
            {
              en: "The app crashes when I click this button.",
              vi: "Ứng dụng bị treo khi tôi bấm nút này.",
              ipa: "/ði æp ˈkræʃɪz wen aɪ klɪk ðɪs ˈbʌtn/",
              pronunciationTip: "'crashes' thêm '-es' đọc thành 2 âm /ˈkræ-ʃɪz/! Đừng rụng đuôi -es sau 'The app'.",
              register: "neutral",
              chunks: ["The app crashes", "when I click", "this button."],
              cloze: {
                target: "crashes",
                distractors: ["crash", "is crash", "crashing"],
                explain: "Chủ ngữ số ít 'The app' ở hiện tại đơn → 'crashes' (thêm -es sau -sh).",
              },
              vietlish: {
                wrong: "The app is crash when I click this button.",
                why: "'crash' là động từ thường — bỏ 'is' và chia ngôi thứ 3 số ít: 'The app crashes'.",
              },
            },
            {
              en: "It works fine on Chrome but not on Safari.",
              vi: "Nó chạy tốt trên Chrome nhưng không chạy trên Safari.",
              ipa: "/ɪt wɜːrks faɪn ɒn kroʊm bʌt nɒt ɒn səˈfɑːri/",
              pronunciationTip: "Trình duyệt và hệ điều hành dùng giới từ 'on' ('on Chrome', 'on iOS').",
              register: "neutral",
              chunks: ["It works fine", "on Chrome", "but not on Safari."],
              cloze: {
                target: "works fine",
                distractors: ["runs good", "work fine", "is fine work"],
                explain: "'It works fine' = chạy ổn (nhớ chia -s sau 'It').",
              },
            },
            {
              en: "Could you share your screen?",
              vi: "Bạn chia sẻ màn hình được không?",
              ipa: "/kʊd jə ʃer jʊr skriːn/",
              pronunciationTip: "Cụm phụ âm đầu 'scr-' trong 'screen' (/skriːn/): đọc gọn /s-k-r/.",
              register: "polite",
              chunks: ["Could you", "share", "your screen?"],
              cloze: {
                target: "share your screen",
                distractors: ["open your screen", "show screen to", "turn screen"],
                explain: "Trong họp Zoom/Meet luôn dùng 'share your screen'.",
              },
            },
            {
              en: "I'll fix it and let you know.",
              vi: "Tôi sẽ sửa và báo lại cho bạn.",
              ipa: "/aɪl fɪks ɪt ənd let juː noʊ/",
              pronunciationTip: "'let you know' = báo lại cho bạn biết (tự nhiên hơn 'inform to you').",
              register: "neutral",
              chunks: ["I'll fix it", "and", "let you know."],
              cloze: {
                target: "let you know",
                distractors: ["tell to you", "inform to you", "let you knowing"],
                explain: "Sau 'let + O' dùng V nguyên mẫu: 'let you know' (báo bạn biết).",
              },
            },
          ],
          dialogue: {
            context: "Tester (bạn) gọi cho developer nước ngoài để báo một lỗi nghiêm trọng.",
            speakers: { A: "Bạn", B: "Developer" },
            you: "A",
            gist: {
              q: "Lỗi trang thanh toán xảy ra trên trình duyệt nào?",
              options: ["Cả Chrome lẫn Safari", "Chỉ trên Safari (Chrome chạy bình thường)", "Chỉ trên Firefox"],
              answer: 1,
            },
            lines: [
              [
                "A",
                "Hi Mark, I found a bug on the checkout page.",
                "Chào Mark, tôi phát hiện một lỗi ở trang thanh toán.",
              ],
              ["B", "Oh no. What happens?", "Ôi không. Chuyện gì xảy ra vậy?"],
              [
                "A",
                "The app crashes when I click the Pay button.",
                "Ứng dụng bị treo khi tôi bấm nút Thanh toán.",
              ],
              ["B", "Which browser are you using?", "Bạn đang dùng trình duyệt nào?"],
              [
                "A",
                "It works fine on Chrome but not on Safari.",
                "Nó chạy tốt trên Chrome nhưng không chạy trên Safari.",
              ],
              ["B", "Could you share your screen?", "Bạn chia sẻ màn hình được không?"],
              [
                "A",
                "Sure. Here are the steps to reproduce it.",
                "Được. Đây là các bước tái hiện lỗi.",
              ],
              [
                "B",
                "Got it. I'll fix it and let you know.",
                "Hiểu rồi. Tôi sẽ sửa và báo lại cho bạn.",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 2,
                distractors: [
                  {
                    text: "The app is crash when I click Pay.",
                    whyWrong: "Không dùng 'is crash' — chia hiện tại đơn: 'The app crashes'.",
                  },
                  {
                    text: "Could you share your screen?",
                    whyWrong: "Mark đang hỏi hiện tượng lỗi xảy ra là gì ('What happens?').",
                  },
                ],
              },
              {
                lineIndex: 6,
                distractors: [
                  {
                    text: "Sure. Here are the steps to remake it.",
                    whyWrong: "Tái hiện lỗi dùng động từ chuyên ngành 'reproduce' ('steps to reproduce it').",
                  },
                  {
                    text: "I'm blocked by the API issue.",
                    whyWrong: "Mark vừa nhờ bạn chia sẻ màn hình để xem cách tái hiện lỗi.",
                  },
                ],
              },
            ],
          },
          tip: "Một bug report tốt gồm: Steps to reproduce · Expected result · Actual result · Environment (browser, device, version).",
        },
        {
          id: "tech-u1-l3",
          kind: "standard",
          title: "Product demo",
          titleVi: "Demo sản phẩm cho khách hàng",
          goal: "Dẫn dắt buổi demo, giới thiệu tính năng và tiếp nhận góp ý.",
          level: "B1",
          minutes: 12,
          grammarId: "gerund-infinitive",
          microGrammar: {
            title: "Cấu trúc vàng giới thiệu tính năng: “allows users to + V”",
            rule: "Thay vì nói 'Users can…' lặp đi lặp lại, dùng 'This feature allows/enables users to + V' nghe cực kỳ chuyên nghiệp khi demo cho khách hàng.",
            example: "This feature allows users to pay online in one click.",
          },
          phrases: [
            {
              en: "Let me walk you through the new features.",
              vi: "Để tôi giới thiệu lần lượt các tính năng mới.",
              ipa: "/ˈlemi wɔːk juː θruː ðə njuː ˈfiːtʃərz/",
              pronunciationTip: "'walk someone through' = dẫn dắt từng bước (rất tự nhiên khi demo/thuyết trình).",
              register: "polite",
              chunks: ["Let me", "walk you through", "the new features."],
              cloze: {
                target: "walk you through",
                distractors: ["introduce you", "go you through", "show to you"],
                explain: "'walk someone through something' = hướng dẫn/trình bày chi tiết từng bước.",
              },
            },
            {
              en: "As you can see on the screen…",
              vi: "Như anh chị thấy trên màn hình…",
              ipa: "/æz juː kæn siː ɒn ðə skriːn/",
              pronunciationTip: "Cụm chuyển cảnh mượt mà khi chia sẻ màn hình qua Zoom/Teams.",
              register: "polite",
              chunks: ["As you can see", "on", "the screen…"],
              cloze: {
                target: "on the screen",
                distractors: ["in the screen", "at the screen", "into screen"],
                explain: "Hiển thị trên màn hình luôn dùng giới từ 'on' ('on the screen').",
              },
            },
            {
              en: "This feature allows users to pay online.",
              vi: "Tính năng này cho phép người dùng thanh toán trực tuyến.",
              ipa: "/ðɪs ˈfiːtʃər əˈlaʊz ˈjuːzərz tə peɪ ˌɒnˈlaɪn/",
              pronunciationTip: "Cấu trúc 'allow + người + to V'; bật âm /z/ ở 'allows' và 'users'.",
              register: "formal",
              chunks: ["This feature", "allows users", "to pay online."],
              cloze: {
                target: "allows users to",
                distractors: ["allows users", "lets users to", "allows for users"],
                explain: "'allow someone TO V' (có 'to'), khác với 'let someone V' (không 'to').",
              },
              vietlish: {
                wrong: "This feature allows users pay online.",
                why: "Sau 'allow + tân ngữ' bắt buộc có 'to': 'allows users to pay online'.",
              },
            },
            {
              en: "Do you have any questions so far?",
              vi: "Đến giờ anh chị có câu hỏi nào không?",
              ipa: "/də jə hæv ˈeni ˈkwestʃənz soʊ fɑːr/",
              pronunciationTip: "'so far' (= cho đến thời điểm này) — nên hỏi giữa buổi demo để giữ tương tác.",
              register: "polite",
              chunks: ["Do you have", "any questions", "so far?"],
              cloze: {
                target: "so far",
                distractors: ["until now time", "too far", "by now yet"],
                explain: "'so far' = tính đến lúc này trong buổi trình bày.",
              },
            },
            {
              en: "That's a good point.",
              vi: "Đó là một ý rất hay.",
              ipa: "/ðæts ə ɡʊd pɔɪnt/",
              pronunciationTip: "Câu ghi nhận góp ý khách hàng cực lịch sự trước khi bàn tiếp hoặc hẹn xử lý.",
              register: "polite",
              chunks: ["That's", "a good", "point."],
              cloze: {
                target: "good point",
                distractors: ["nice mean", "well idea", "right thinking"],
                explain: "'That's a good point / valid point' = Ý kiến rất xác đáng.",
              },
            },
            {
              en: "We'll take note and update it in the next sprint.",
              vi: "Chúng tôi sẽ ghi nhận và cập nhật trong sprint tiếp theo.",
              ipa: "/wiːl teɪk noʊt ənd ʌpˈdeɪt ɪt ɪn ðə nekst sprɪnt/",
              pronunciationTip: "Động từ 'update' nhấn âm 2 (/ʌpˈdeɪt/), danh từ nhấn âm 1 (/ˈʌpdeɪt/).",
              register: "polite",
              chunks: ["We'll take note", "and update it", "in the next sprint."],
              cloze: {
                target: "take note",
                distractors: ["make note of it", "write down to", "do a note"],
                explain: "'take note' / 'make a note of that' = ghi nhận ý kiến.",
              },
            },
          ],
          dialogue: {
            context: "Bạn demo phiên bản mới của ứng dụng cho khách hàng Nhật qua Zoom.",
            speakers: { A: "Bạn", B: "Khách hàng" },
            you: "A",
            gist: {
              q: "Khách hàng đề xuất thêm tính năng nào trong buổi demo?",
              options: [
                "Đổi màu giao diện sang chế độ tối",
                "Cho phép người dùng lưu thông tin thẻ thanh toán",
                "Xóa bỏ tính năng thanh toán trực tuyến",
              ],
              answer: 1,
            },
            lines: [
              [
                "A",
                "Thank you for joining. Let me walk you through the new features.",
                "Cảm ơn anh chị đã tham gia. Để tôi giới thiệu các tính năng mới.",
              ],
              [
                "A",
                "As you can see on the screen, this feature allows users to pay online.",
                "Như anh chị thấy trên màn hình, tính năng này cho phép người dùng thanh toán trực tuyến.",
              ],
              [
                "B",
                "It looks good. Can users save their card details?",
                "Trông tốt đấy. Người dùng có lưu được thông tin thẻ không?",
              ],
              [
                "A",
                "Not yet. Do you think it's important?",
                "Hiện chưa. Anh chị có nghĩ điều đó quan trọng không?",
              ],
              [
                "B",
                "Yes, our customers buy every week.",
                "Có, khách hàng của chúng tôi mua hàng mỗi tuần.",
              ],
              [
                "A",
                "That's a good point. We'll take note and update it in the next sprint.",
                "Đó là một ý rất hay. Chúng tôi sẽ ghi nhận và cập nhật trong sprint tới.",
              ],
              [
                "A",
                "Do you have any other questions so far?",
                "Đến giờ anh chị còn câu hỏi nào khác không?",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 5,
                distractors: [
                  {
                    text: "No, we don't have time for that.",
                    whyWrong: "Từ chối thẳng khi demo gây mất thiện cảm — hãy ghi nhận trước ('That's a good point') rồi hẹn sprint sau.",
                  },
                  {
                    text: "This feature allows users pay online.",
                    whyWrong: "Thiếu 'to' sau 'allows users' và chưa phản hồi góp ý của khách.",
                  },
                ],
              },
              {
                lineIndex: 3,
                distractors: [
                  {
                    text: "No. Why you need that?",
                    whyWrong: "Hơi cộc và thiếu trợ động từ 'do' — hãy nói nhẹ nhàng: 'Not yet. Do you think it's important?'.",
                  },
                  {
                    text: "I found a bug on the checkout page.",
                    whyWrong: "Khách vừa hỏi sản phẩm đã hỗ trợ lưu thẻ chưa.",
                  },
                ],
              },
            ],
          },
          tip: "Khi khách góp ý, đừng nói “No” ngay. Hãy ghi nhận trước (“That's a good point”), rồi mới giải thích hoặc hẹn thời gian xử lý.",
        },
      ],
    },
    {
      id: "tech-u2",
      title: "Sprint Planning, Code Review & Phỏng vấn",
      desc: "Ước lượng công việc, góp ý code chuyên nghiệp và trả lời phỏng vấn kỹ thuật.",
      lessons: [
        {
          id: "tech-u2-l1",
          kind: "standard",
          title: "Sprint planning & estimation",
          titleVi: "Ước lượng & lập kế hoạch Sprint",
          goal: "Thảo luận phạm vi công việc, ước lượng thời gian thực tế và thương lượng độ ưu tiên.",
          level: "B1",
          minutes: 12,
          grammarId: "conditional-1",
          microGrammar: {
            title: "Báo rủi ro tiến độ chuyên nghiệp bằng “If we include…, it'll take…”",
            rule: "Thay vì im lặng nhận bừa deadline rồi trễ, kỹ sư chuyên nghiệp luôn chỉ rõ đánh đổi (trade-off) bằng câu điều kiện loại 1.",
            example: "If we include data export in this sprint, it'll take two extra days.",
          },
          phrases: [
            {
              en: "Let's break this task down into smaller tickets.",
              vi: "Hãy tách đầu việc này thành các ticket nhỏ hơn nhé.",
              ipa: "/lets breɪk ðɪs tæsk daʊn ˈɪntə ˈsmɔːlər ˈtɪkɪts/",
              pronunciationTip: "'break something down into…' = chia nhỏ việc lớn (rất hay dùng trong Sprint Planning).",
              register: "neutral",
              chunks: ["Let's break", "this task down", "into smaller tickets."],
              cloze: {
                target: "break",
                distractors: ["cut", "divide down", "separate down"],
                explain: "Cụm động từ chuẩn: 'break a task down into smaller parts'.",
              },
            },
            {
              en: "I'd estimate around three days for this.",
              vi: "Tôi ước lượng khoảng ba ngày cho việc này.",
              ipa: "/aɪd ˈestɪmeɪt əˈraʊnd θriː deɪz fər ðɪs/",
              pronunciationTip: "Động từ 'estimate' đọc đuôi /-meɪt/ (/ˈestɪmeɪt/), còn danh từ đọc /-mət/ (/ˈestɪmət/).",
              register: "polite",
              chunks: ["I'd estimate", "around three days", "for this."],
              cloze: {
                target: "estimate",
                distractors: ["guess time", "predicting", "calculate day"],
                explain: "Ước lượng thời gian dự án dùng 'estimate' ('I'd estimate around…').",
              },
            },
            {
              en: "We should leave some buffer for testing.",
              vi: "Chúng ta nên chừa thêm thời gian dự phòng cho việc kiểm thử.",
              ipa: "/wiː ʃʊd liːv sʌm ˈbʌfər fər ˈtestɪŋ/",
              pronunciationTip: "'buffer' (/ˈbʌfər/) = khoảng thời gian dự phòng chống rủi ro — từ khóa vàng khi làm việc với PM!",
              register: "neutral",
              chunks: ["We should leave", "some buffer", "for testing."],
              cloze: {
                target: "buffer",
                distractors: ["free space", "spare hour", "backup time of"],
                explain: "'leave some buffer' = chừa thời gian dự phòng trong lịch trình.",
              },
            },
            {
              en: "That feels a bit tight for this sprint.",
              vi: "Lịch đó có vẻ hơi gấp cho sprint này.",
              ipa: "/ðæt fiːlz ə bɪt taɪt fər ðɪs sprɪnt/",
              pronunciationTip: "'tight' = gấp gáp (tight deadline / tight schedule) — cách từ chối khéo mà không gay gắt.",
              register: "polite",
              chunks: ["That feels", "a bit tight", "for this sprint."],
              cloze: {
                target: "a bit tight",
                distractors: ["too hurry", "very rush", "short time"],
                explain: "'a bit tight' = hơi gấp/căng (dùng kèm 'a bit' để làm mềm câu nói).",
              },
            },
            {
              en: "Which item has the highest priority?",
              vi: "Hạng mục nào có độ ưu tiên cao nhất?",
              ipa: "/wɪtʃ ˈaɪtəm hæz ðə ˈhaɪɪst praɪˈɒrəti/",
              pronunciationTip: "'priority' nhấn âm 2: pri-O-ri-ty (/praɪˈɒrəti/).",
              register: "neutral",
              chunks: ["Which item", "has", "the highest priority?"],
              cloze: {
                target: "priority",
                distractors: ["important", "firsting", "urgent"],
                explain: "'have the highest priority' / 'top priority' = ưu tiên hàng đầu.",
              },
            },
            {
              en: "Can we push this to the next sprint?",
              vi: "Ta đẩy việc này sang sprint sau được không?",
              ipa: "/kæn wiː pʊʃ ðɪs tə ðə nekst sprɪnt/",
              pronunciationTip: "'push [task] to the next sprint' = dời sang sprint tới (cực thông dụng trong team Agile).",
              register: "polite",
              chunks: ["Can we push this", "to", "the next sprint?"],
              cloze: {
                target: "push this to",
                distractors: ["delay this for", "throw this to", "put back at"],
                explain: "'push something to the next sprint' / 'move something to…' = dời lịch hạng mục.",
              },
            },
          ],
          dialogue: {
            context: "Buổi Sprint Planning: PM muốn thêm một tính năng mới vào sprint đã gần kín lịch.",
            speakers: { A: "PM", B: "Bạn (Tech Lead)" },
            you: "B",
            gist: {
              q: "Bạn và PM thống nhất xử lý yêu cầu xuất dữ liệu thế nào?",
              options: [
                "Làm cố cả cuối tuần để kịp trong sprint này",
                "Ưu tiên luồng thanh toán trước và đẩy xuất dữ liệu sang sprint sau",
                "Hủy bỏ hoàn toàn tính năng xuất dữ liệu",
              ],
              answer: 1,
            },
            lines: [
              ["A", "Can we also fit the CSV export feature into this sprint?", "Chúng ta nhét thêm tính năng xuất CSV vào sprint này được không?"],
              ["B", "Hmm, that feels a bit tight for this sprint. I'd estimate around three days for it.", "Hmm, vậy hơi gấp cho sprint này. Tôi ước lượng việc đó mất khoảng ba ngày."],
              ["A", "What if we reduce QA time slightly?", "Nếu ta giảm nhẹ thời gian QA thì sao?"],
              ["B", "We should leave some buffer for testing so we don't ship bugs. Which item has the highest priority?", "Ta nên chừa thời gian dự phòng cho test để tránh đẩy lỗi lên. Hạng mục nào ưu tiên cao nhất?"],
              ["A", "Definitely the payment flow.", "Chắc chắn là luồng thanh toán rồi."],
              ["B", "Great. Then can we push the CSV export to the next sprint and break it down tomorrow?", "Tuyệt. Vậy ta đẩy xuất CSV sang sprint sau và mai chia nhỏ ticket nhé?"],
            ],
            contextualReplies: [
              {
                lineIndex: 1,
                distractors: [
                  {
                    text: "No, impossible! Too rush!",
                    whyWrong: "Trả lời quá gắt — hãy dùng hedging chuyên nghiệp: 'That feels a bit tight… I'd estimate around three days.'",
                  },
                  {
                    text: "The app crashes when I click Pay.",
                    whyWrong: "PM đang hỏi có thêm tính năng xuất CSV vào sprint này được không.",
                  },
                ],
              },
              {
                lineIndex: 5,
                distractors: [
                  {
                    text: "Can we throw CSV to next sprint?",
                    whyWrong: "Không dùng 'throw' cho công việc — dùng 'push [task] to the next sprint'.",
                  },
                  {
                    text: "Yesterday, I finished the login page.",
                    whyWrong: "Hai người đang chốt phạm vi sprint, không phải họp daily stand-up.",
                  },
                ],
              },
            ],
          },
          tip: "Trong môi trường quốc tế, nói rõ ước lượng + bảo vệ thời gian test ('leave some buffer for testing') được đánh giá cao hơn nhiều so với đồng ý đại rồi trễ hẹn.",
        },
        {
          id: "tech-u2-l2",
          kind: "standard",
          title: "Polite code review",
          titleVi: "Code review & góp ý kỹ thuật lịch sự",
          goal: "Góp ý mã nguồn mang tính xây dựng, tránh gây tự ái và tiếp nhận feedback chuyên nghiệp.",
          level: "B2",
          minutes: 10,
          grammarId: "hedging-politeness",
          microGrammar: {
            title: "Góp ý code theo nguyên tắc 'Nói về code, không công kích người'",
            rule: "Tránh viết 'Why did you write this? It's wrong.' Thay bằng câu hỏi gợi mở dùng 'we' hoặc 'might': 'What do you think about extracting this helper?' / 'This might fail if the list is empty.'",
            example: "Nice cleanup! One small suggestion: this might break if user is null.",
          },
          phrases: [
            {
              en: "Overall, the implementation looks very clean.",
              vi: "Nhìn chung phần cài đặt trông rất gọn gàng.",
              ipa: "/ˌoʊvərˈɔːl ði ˌɪmplɪmenˈteɪʃn lʊks ˈveri kliːn/",
              pronunciationTip: "Luôn mở đầu review bằng 1 lời khen cụ thể trước khi góp ý chi tiết!",
              register: "polite",
              chunks: ["Overall,", "the implementation", "looks very clean."],
              cloze: {
                target: "implementation",
                distractors: ["implement", "coding", "doing work"],
                explain: "'the implementation' = phần hiện thực hóa mã nguồn.",
              },
            },
            {
              en: "Could we handle the edge case when the input is empty?",
              vi: "Ta xử lý thêm trường hợp biên khi dữ liệu đầu vào rỗng nhé?",
              ipa: "/kʊd wiː ˈhændl ði edʒ keɪs wen ði ˈɪnpʊt ɪz ˈempti/",
              pronunciationTip: "'edge case' = trường hợp biên; dùng 'Could we…?' tạo tinh thần đồng đội.",
              register: "polite",
              chunks: ["Could we handle", "the edge case", "when the input is empty?"],
              cloze: {
                target: "edge case",
                distractors: ["corner bug", "side problem", "border error"],
                explain: "'edge case' là thuật ngữ phần mềm chuẩn chỉ các tình huống ngoại lệ/biên.",
              },
            },
            {
              en: "This might cause a memory leak in production.",
              vi: "Đoạn này có thể gây rò rỉ bộ nhớ trên môi trường thật.",
              ipa: "/ðɪs maɪt kɔːz ə ˈmeməri liːk ɪn prəˈdʌkʃn/",
              pronunciationTip: "Dùng 'might cause' (hedging) vừa chính xác kỹ thuật vừa giữ hòa khí team.",
              register: "polite",
              chunks: ["This might cause", "a memory leak", "in production."],
              cloze: {
                target: "cause",
                distractors: ["cause to", "lead", "make to"],
                explain: "'cause + danh từ' (không có 'to'): 'cause a memory leak'.",
              },
            },
            {
              en: "What do you think about extracting this into a helper?",
              vi: "Bạn thấy sao nếu tách đoạn này ra thành một hàm phụ trợ?",
              ipa: "/ˈwɒdəjə θɪŋk əˈbaʊt ɪkˈstræktɪŋ ðɪs ˈɪntə ə ˈhelpər/",
              pronunciationTip: "Sau giới từ 'about' luôn dùng V-ing ('about extracting').",
              register: "polite",
              chunks: ["What do you think about", "extracting this", "into a helper?"],
              cloze: {
                target: "extracting",
                distractors: ["extract", "to extract", "extracted"],
                explain: "Sau giới từ 'about' động từ luôn ở dạng V-ing.",
              },
            },
            {
              en: "Good catch! I'll update it right now.",
              vi: "Bắt lỗi hay quá! Mình sẽ cập nhật ngay bây giờ.",
              ipa: "/ɡʊd kætʃ aɪl ʌpˈdeɪt ɪt raɪt naʊ/",
              pronunciationTip: "'Good catch!' = cụm cảm ơn siêu tự nhiên khi đồng nghiệp phát hiện lỗi trong PR của bạn.",
              register: "casual",
              chunks: ["Good catch!", "I'll update it", "right now."],
              cloze: {
                target: "Good catch",
                distractors: ["Nice taking", "Good grab", "Well found"],
                explain: "'Good catch!' là câu khen ngắn gọn chuẩn bản xứ khi ai đó soi ra lỗi tinh ý.",
              },
            },
            {
              en: "Looks good to me — feel free to merge.",
              vi: "Ổn rồi đấy — bạn cứ thoải mái merge nhé.",
              ipa: "/lʊks ɡʊd tə miː fiːl friː tə mɜːrdʒ/",
              pronunciationTip: "LGTM = 'Looks good to me'; 'feel free to + V' = cứ tự nhiên làm gì.",
              register: "casual",
              chunks: ["Looks good to me —", "feel free", "to merge."],
              cloze: {
                target: "feel free to",
                distractors: ["feel freely to", "free to", "feeling free"],
                explain: "'feel free to + V' = cứ thoải mái thực hiện.",
              },
            },
          ],
          dialogue: {
            context: "Bạn và đồng nghiệp trao đổi nhanh về một Pull Request trước khi phát hành.",
            speakers: { A: "Đồng nghiệp", B: "Bạn" },
            you: "B",
            gist: {
              q: "Điểm nào bạn đề nghị đồng nghiệp bổ sung trước khi merge?",
              options: [
                "Viết lại toàn bộ bằng ngôn ngữ khác",
                "Xử lý thêm trường hợp dữ liệu đầu vào rỗng",
                "Xóa toàn bộ bài kiểm thử tự động",
              ],
              answer: 1,
            },
            lines: [
              ["A", "Hey, did you get a chance to review my PR?", "Này, bạn đã kịp xem PR của mình chưa?"],
              ["B", "Yes! Overall, the implementation looks very clean.", "Rồi! Nhìn chung code viết rất gọn."],
              ["A", "Awesome! Anything I should change?", "Tuyệt! Có chỗ nào mình cần sửa không?"],
              ["B", "Could we handle the edge case when the input is empty? Otherwise it might crash.", "Ta xử lý thêm trường hợp input rỗng nhé? Nếu không nó có thể bị crash."],
              ["A", "Good catch! I'll add a check and push an update right now.", "Soi hay quá! Mình thêm kiểm tra và đẩy lên ngay."],
              ["B", "Once that's in, looks good to me — feel free to merge!", "Thêm xong phần đó là ổn rồi — bạn cứ thoải mái merge nhé!"],
            ],
            contextualReplies: [
              {
                lineIndex: 3,
                distractors: [
                  {
                    text: "Why you didn't check empty input? Wrong code!",
                    whyWrong: "Quá gay gắt và công kích cá nhân; hãy góp ý mềm mại bằng 'Could we handle the edge case…?'.",
                  },
                  {
                    text: "We should leave some buffer for testing.",
                    whyWrong: "Đồng nghiệp đang hỏi chi tiết cần sửa trong PR.",
                  },
                ],
              },
              {
                lineIndex: 5,
                distractors: [
                  {
                    text: "OK, feel freely to merge.",
                    whyWrong: "Cụm cố định dùng tính từ 'free': 'feel free to merge'.",
                  },
                  {
                    text: "Good catch! I'll update it.",
                    whyWrong: "Bạn là người review, đồng nghiệp mới là người sửa code.",
                  },
                ],
              },
            ],
          },
          tip: "Trong team quốc tế, câu mở đầu bằng 'Could we…?' hoặc 'What do you think about…?' giúp code review trở thành cuộc trao đổi hợp tác thay vì tranh cãi.",
        },
        {
          id: "tech-u2-l3",
          kind: "standard",
          title: "Technical interview",
          titleVi: "Phỏng vấn kỹ thuật & kiến trúc",
          goal: "Trình bày dự án, giải thích đánh đổi kỹ thuật (trade-offs) và trả lời câu hỏi khó tự tin.",
          level: "B2",
          minutes: 12,
          grammarId: "linking-contrast",
          microGrammar: {
            title: "Trả lời câu hỏi kỹ thuật theo khung S.T.A.R + Trade-off",
            rule: "Khi được hỏi về dự án khó, nêu ngắn: Situation (Bối cảnh) → Action (Giải pháp bạn làm) → Result (Con số cụ thể: 'cut load time by 40%'). Luôn nêu ưu/nhược điểm (trade-offs) để thể hiện tư duy Senior.",
            example: "We switched to caching, which cut API response time by half.",
          },
          phrases: [
            {
              en: "I was responsible for building the payment service.",
              vi: "Tôi chịu trách nhiệm xây dựng dịch vụ thanh toán.",
              ipa: "/aɪ wəz rɪˈspɒnsəbl fər ˈbɪldɪŋ ðə ˈpeɪmənt ˈsɜːrvɪs/",
              pronunciationTip: "'be responsible FOR + V-ing' (giới từ 'for' + V-ing!).",
              register: "formal",
              chunks: ["I was responsible for", "building", "the payment service."],
              cloze: {
                target: "responsible for building",
                distractors: ["responsible to build", "responsibility for build", "responsible of building"],
                explain: "Cấu trúc cố định: 'be responsible for + V-ing / N'.",
              },
              vietlish: {
                wrong: "I was responsible to build the payment service.",
                why: "'responsible' đi với giới từ 'for + V-ing' ('responsible for building'), không dùng 'to build'.",
              },
            },
            {
              en: "We cut the loading time by forty percent.",
              vi: "Chúng tôi đã giảm thời gian tải xuống bốn mươi phần trăm.",
              ipa: "/wiː kʌt ðə ˈloʊdɪŋ taɪm baɪ ˈfɔːrti pərˈsent/",
              pronunciationTip: "Mức chênh lệch tăng/giảm bao nhiêu % luôn dùng giới từ 'by' ('cut by 40%', 'increased by 20%').",
              register: "formal",
              chunks: ["We cut", "the loading time", "by forty percent."],
              cloze: {
                target: "by",
                distractors: ["to", "into", "of"],
                explain: "Tăng/giảm đi một lượng bao nhiêu dùng 'by' ('cut by 40%'); giảm xuống CÒN bao nhiêu mới dùng 'to'.",
              },
            },
            {
              en: "The main trade-off is higher memory usage.",
              vi: "Sự đánh đổi chính là mức tiêu thụ bộ nhớ cao hơn.",
              ipa: "/ðə meɪn ˈtreɪd ɒf ɪz ˈhaɪər ˈmeməri ˈjuːsɪdʒ/",
              pronunciationTip: "'trade-off' (sự đánh đổi) — từ khóa giúp bạn ghi điểm cực cao ở vòng System Design!",
              register: "formal",
              chunks: ["The main trade-off", "is", "higher memory usage."],
              cloze: {
                target: "trade-off",
                distractors: ["exchange back", "bad deal", "minus side"],
                explain: "'trade-off' = sự đánh đổi kỹ thuật (ví dụ tốc độ nhanh hơn nhưng tốn RAM hơn).",
              },
            },
            {
              en: "Let me clarify the requirements before I start.",
              vi: "Cho phép tôi làm rõ các yêu cầu trước khi bắt đầu.",
              ipa: "/ˈlemi ˈklærəfaɪ ðə rɪˈkwaɪərmənts bɪˈfɔːr aɪ stɑːrt/",
              pronunciationTip: "'clarify' nhấn âm 1 (/ˈklærəfaɪ/); cực kỳ nên nói ở đầu bài live-coding / thiết kế hệ thống!",
              register: "formal",
              chunks: ["Let me clarify", "the requirements", "before I start."],
              cloze: {
                target: "clarify",
                distractors: ["clear up to", "clean", "explain me"],
                explain: "'clarify the requirements' = làm rõ đề bài/yêu cầu kỹ thuật.",
              },
            },
            {
              en: "I haven't used that tool in production yet, but I'd be happy to learn it.",
              vi: "Tôi chưa dùng công cụ đó trên môi trường thật, nhưng tôi rất sẵn lòng học.",
              ipa: "/aɪ ˈhævnt juːzd ðæt tuːl ɪn prəˈdʌkʃn jet bʌt aɪd bi ˈhæpi tə lɜːrn ɪt/",
              pronunciationTip: "Câu trả lời trung thực và thông minh nhất khi gặp công nghệ bạn chưa từng đụng tới!",
              register: "polite",
              chunks: ["I haven't used that tool", "in production yet,", "but I'd be happy to learn it."],
              cloze: {
                target: "haven't used",
                distractors: ["didn't use yet", "don't use yet", "am not using yet"],
                explain: "Có 'yet' (tính tới hiện tại vẫn chưa) dùng Hiện tại hoàn thành: 'haven't used… yet'.",
              },
            },
            {
              en: "Could you tell me about the team's engineering culture?",
              vi: "Anh/chị có thể chia sẻ thêm về văn hóa kỹ thuật của đội ngũ không ạ?",
              ipa: "/kʊd jə tel miː əˈbaʊt ðə tiːmz ˌendʒɪˈnɪrɪŋ ˈkʌltʃər/",
              pronunciationTip: "Câu hỏi ngược cho nhà tuyển dụng giúp bạn nổi bật như một kỹ sư chủ động, chuyên nghiệp.",
              register: "polite",
              chunks: ["Could you tell me about", "the team's", "engineering culture?"],
              cloze: {
                target: "tell me about",
                distractors: ["say me about", "talk me", "explain me"],
                explain: "'tell someone about something' (không dùng 'say me' hay 'explain me').",
              },
            },
          ],
          dialogue: {
            context: "Vòng phỏng vấn kỹ thuật với Engineering Manager của công ty sản phẩm quốc tế.",
            speakers: { A: "Engineering Manager", B: "Bạn" },
            you: "B",
            gist: {
              q: "Kết quả tối ưu hóa hiệu năng mà ứng viên đạt được là gì?",
              options: [
                "Giảm một nửa số lượng lập trình viên trong nhóm",
                "Giảm 40% thời gian tải trang nhờ bổ sung cơ chế caching",
                "Chuyển toàn bộ hệ thống sang chạy ngoại tuyến",
              ],
              answer: 1,
            },
            lines: [
              ["A", "Tell me about a technical challenge you're proud of solving.", "Hãy kể về một bài toán kỹ thuật khó mà bạn tự hào đã giải quyết."],
              ["B", "In my last role, I was responsible for building our checkout service, which was quite slow.", "Ở vị trí trước, tôi phụ trách dịch vụ thanh toán vốn chạy khá chậm."],
              ["A", "How did you improve it?", "Bạn đã cải thiện nó như thế nào?"],
              ["B", "We introduced Redis caching and cut the loading time by forty percent.", "Chúng tôi thêm lớp đệm Redis và giảm 40% thời gian tải."],
              ["A", "Were there any downsides to adding a cache?", "Việc thêm cache có nhược điểm nào không?"],
              ["B", "Yes, the main trade-off is higher memory usage and keeping cache data fresh.", "Có, đánh đổi chính là tốn RAM hơn và phải giữ dữ liệu cache luôn mới."],
            ],
            contextualReplies: [
              {
                lineIndex: 1,
                distractors: [
                  {
                    text: "I was responsible to build checkout service.",
                    whyWrong: "Cấu trúc đúng là 'responsible for building' và có mạo từ/tính từ sở hữu trước 'checkout service'.",
                  },
                  {
                    text: "Looks good to me — feel free to merge.",
                    whyWrong: "Nhà tuyển dụng đang hỏi về bài toán kỹ thuật bạn từng giải quyết.",
                  },
                ],
              },
              {
                lineIndex: 5,
                distractors: [
                  {
                    text: "No downsides at all, it is 100% perfect.",
                    whyWrong: "Trong kỹ thuật không có giải pháp nào không có đánh đổi — nêu rõ 'The main trade-off is…' tạo ấn tượng Senior.",
                  },
                  {
                    text: "Let me clarify the requirements.",
                    whyWrong: "Người phỏng vấn đang hỏi nhược điểm của chính giải pháp bạn vừa kể.",
                  },
                ],
              },
            ],
          },
          tip: "Khi phỏng vấn bằng tiếng Anh, nhớ công thức lượng hóa: thay vì nói 'I made it faster', hãy nói 'We cut the loading time by 40%'!",
          aiMission: {
            scenario: "Sona là Engineering Manager đang phỏng vấn bạn cho vị trí kỹ sư phần mềm tại công ty công nghệ toàn cầu.",
            checklist: [
              "Giới thiệu trách nhiệm dự án dùng 'I was responsible for + V-ing'",
              "Nêu 1 kết quả cụ thể dùng 'cut / improved … by [số]%'",
              "Chỉ ra 1 đánh đổi kỹ thuật dùng 'The main trade-off is…'",
            ],
            openingEn: "Thanks for joining today! Could you walk me through a challenging project you worked on recently?",
            openingVi: "Cảm ơn bạn đã tham gia hôm nay! Bạn kể cho mình nghe về một dự án thử thách gần đây nhé?",
          },
        },
      ],
    },
  ],
};
