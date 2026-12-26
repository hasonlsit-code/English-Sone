import type { Unit } from "./types";

/**
 * Core Track Units 7–8 (A2 → A2+ completion):
 * - Unit 7: Sức khỏe & Đời sống (Health, pharmacy, renting/housing)
 * - Unit 8: Kể chuyện & Đưa ra ý kiến (Past experiences, opinions, polite refusal — bridge to B1)
 */
export const coreExtraUnits: Unit[] = [
  {
    id: "core-u7",
    title: "Sức khỏe & Nhà ở",
    desc: "Mô tả triệu chứng, mua thuốc, thuê nhà và báo sửa chữa đồ đạc.",
    lessons: [
      {
        id: "core-u7-l1",
        kind: "standard",
        title: "At the doctor & pharmacy",
        titleVi: "Mô tả triệu chứng & mua thuốc",
        goal: "Nói triệu chứng phổ biến, hỏi mua thuốc và hiểu liều dùng cơ bản.",
        level: "A2",
        minutes: 10,
        grammarId: "articles-a-an-the",
        microGrammar: {
          title: "Nhớ mạo từ “a” trước các cơn đau: “a headache / a sore throat”",
          rule: "Khi mô tả triệu chứng thường gặp ở tiếng Anh, dùng 'I have + a + tên triệu chứng': a headache, a fever, a cough, a sore throat.",
          example: "I have a sore throat and a mild fever. What do you recommend?",
        },
        phrases: [
          {
            en: "I have a sore throat and a fever.",
            vi: "Tôi bị đau họng và sốt.",
            ipa: "/aɪ hæv ə sɔːr θroʊt ənd ə ˈfiːvər/",
            pronunciationTip: "Thổi hơi nhẹ đầu lưỡi cho /θ/ ở 'throat' (/θroʊt/); nhớ có mạo từ 'a' trước cả hai triệu chứng.",
            register: "neutral",
            chunks: ["I have", "a sore throat", "and a fever."],
            cloze: {
              target: "a sore throat",
              distractors: ["pain throat", "throat hurt", "sick throat"],
              explain: "Đau họng chuẩn bản xứ là 'a sore throat' (không dịch thành 'pain throat').",
            },
            vietlish: {
              wrong: "I am pain throat and fever.",
              why: "Không dùng 'am pain' — nói 'I have a sore throat and a fever'.",
            },
          },
          {
            en: "How long have you felt like this?",
            vi: "Bạn thấy như vậy bao lâu rồi?",
            ipa: "/haʊ lɔːŋ hæv jə felt laɪk ðɪs/",
            pronunciationTip: "Hỏi tình trạng kéo dài từ quá khứ đến hiện tại dùng Hiện tại hoàn thành ('have you felt').",
            register: "polite",
            chunks: ["How long", "have you felt", "like this?"],
            cloze: {
              target: "have you felt",
              distractors: ["do you feel", "did you felt", "are you feeling"],
              explain: "'How long' hỏi quãng thời gian kéo dài tới hiện tại luôn dùng Hiện tại hoàn thành.",
            },
          },
          {
            en: "Do I need a prescription for this?",
            vi: "Thuốc này tôi có cần đơn bác sĩ không?",
            ipa: "/duː aɪ niːd ə prɪˈskrɪpʃn fər ðɪs/",
            pronunciationTip: "'prescription' nhấn âm 2 (/prɪˈskrɪpʃn/ = đơn thuốc bác sĩ).",
            register: "neutral",
            chunks: ["Do I need", "a prescription", "for this?"],
            cloze: {
              target: "prescription",
              distractors: ["doctor paper", "medicine list", "recipe"],
              explain: "'prescription' = đơn thuốc; 'over-the-counter' = thuốc mua không cần đơn.",
            },
          },
          {
            en: "Take two tablets after meals.",
            vi: "Uống hai viên sau bữa ăn.",
            ipa: "/teɪk tuː ˈtæbləts ˈæftər miːlz/",
            pronunciationTip: "Uống thuốc trong tiếng Anh luôn dùng 'take medicine / take tablets', KHÔNG dùng 'drink medicine'!",
            register: "neutral",
            chunks: ["Take", "two tablets", "after meals."],
            cloze: {
              target: "Take",
              distractors: ["Drink", "Eat", "Have drink"],
              explain: "Uống thuốc luôn đi với động từ 'take' ('take medicine / tablets / pills'), tuyệt đối không dùng 'drink'!",
            },
            vietlish: {
              wrong: "I need to drink medicine after lunch.",
              why: "Tiếng Việt nói 'uống thuốc', nhưng tiếng Anh BẮT BUỘC dùng 'take medicine'.",
            },
          },
          {
            en: "Does it make you sleepy?",
            vi: "Thuốc này có gây buồn ngủ không?",
            ipa: "/dʌz ɪt meɪk juː ˈsliːpi/",
            pronunciationTip: "Cấu trúc 'make + O + tính từ': 'make you sleepy / drowsy' (cực hữu ích khi mua thuốc cảm cúm!).",
            register: "neutral",
            chunks: ["Does it", "make you", "sleepy?"],
            cloze: {
              target: "make you sleepy",
              distractors: ["make you sleep", "do you sleepy", "cause sleepy"],
              explain: "'make someone + tính từ' ('make you sleepy' = làm bạn buồn ngủ).",
            },
          },
          {
            en: "Get plenty of rest and drink lots of water.",
            vi: "Hãy nghỉ ngơi thật nhiều và uống nhiều nước nhé.",
            ipa: "/ɡet ˈplenti əv rest ənd drɪŋk lɑːts əv ˈwɔːtər/",
            pronunciationTip: "'plenty of' = thật nhiều, dồi dào (dùng được với cả danh từ đếm được và không đếm được).",
            register: "polite",
            chunks: ["Get plenty of rest", "and drink", "lots of water."],
            cloze: {
              target: "plenty of rest",
              distractors: ["many rests", "a lot rest", "much resting"],
              explain: "'rest' (sự nghỉ ngơi) là danh từ không đếm được → dùng 'plenty of rest'.",
            },
          },
        ],
        dialogue: {
          context: "Bạn bị đau họng nhẹ nên ghé hiệu thuốc hỏi mua thuốc.",
          speakers: { A: "Bạn", B: "Dược sĩ" },
          you: "A",
          gist: {
            q: "Dược sĩ hướng dẫn bạn uống thuốc thế nào?",
            options: [
              "Uống một viên trước khi ngủ",
              "Uống hai viên sau bữa ăn và không gây buồn ngủ",
              "Phải đi bệnh viện lấy đơn bác sĩ mới mua được",
            ],
            answer: 1,
          },
          lines: [
            ["B", "Hello! How can I help you today?", "Xin chào! Hôm nay tôi giúp gì được bạn?"],
            ["A", "Hi, I have a sore throat and a mild fever.", "Chào bạn, tôi bị đau họng và sốt nhẹ."],
            ["B", "I'm sorry to hear that. How long have you felt like this?", "Rất tiếc nghe vậy. Bạn thấy thế này bao lâu rồi?"],
            ["A", "Since yesterday evening. Do I need a prescription for throat medicine?", "Từ tối hôm qua. Mua thuốc đau họng có cần đơn bác sĩ không?"],
            ["B", "No, you can take these tablets. Take two tablets after meals.", "Không cần, bạn có thể dùng loại viên này. Uống hai viên sau bữa ăn."],
            ["A", "Thanks. Does it make you sleepy? I have to work today.", "Cảm ơn. Thuốc này có gây buồn ngủ không? Hôm nay tôi phải đi làm."],
            ["B", "No, it's non-drowsy. Get plenty of rest and drink lots of water!", "Không, loại này không gây buồn ngủ. Nhớ nghỉ nhiều và uống nhiều nước nhé!"],
          ],
          contextualReplies: [
            {
              lineIndex: 1,
              distractors: [
                {
                  text: "Hi, I am pain throat and want drink medicine.",
                  whyWrong: "Dùng 'I have a sore throat' và uống thuốc phải dùng 'take medicine', không dùng 'drink'.",
                },
                {
                  text: "Get plenty of rest!",
                  whyWrong: "Bạn đang là người bệnh đi mua thuốc, không phải dược sĩ dặn dò.",
                },
              ],
            },
            {
              lineIndex: 5,
              distractors: [
                {
                  text: "Does it do you sleepy?",
                  whyWrong: "Gây cảm giác gì dùng động từ 'make': 'Does it make you sleepy?'.",
                },
                {
                  text: "How long have you felt like this?",
                  whyWrong: "Dược sĩ đã hướng dẫn xong thuốc — bạn cần hỏi xem thuốc có gây buồn ngủ không.",
                },
              ],
            },
          ],
        },
        tip: "Ghi nhớ tuyệt đối: Uống thuốc = 'take medicine' (KHÔNG BAO GIỜ dùng 'drink medicine'!).",
      },
      {
        id: "core-u7-l2",
        kind: "standard",
        title: "Renting a place & home issues",
        titleVi: "Thuê nhà & báo hỏng đồ trong nhà",
        goal: "Hỏi điều khoản thuê nhà, tiền cọc và báo sự cố điện/nước với chủ nhà.",
        level: "A2",
        minutes: 10,
        grammarId: "countable-uncountable",
        microGrammar: {
          title: "“furniture” (nội thất) là danh từ không đếm được",
          rule: "Không nói 'many furnitures', hãy nói 'some furniture'. Khi hỏi thuê nhà, nhớ thêm 'fully furnished' (đầy đủ nội thất) và 'utilities included' (đã gồm điện nước).",
          example: "Is the apartment furnished, and are utilities included in the rent?",
        },
        phrases: [
          {
            en: "Is the apartment fully furnished?",
            vi: "Căn hộ đã có đầy đủ nội thất chưa?",
            ipa: "/ɪz ði əˈpɑːrtmənt ˈfʊli ˈfɜːrnɪʃt/",
            pronunciationTip: "'furnished' (/ˈfɜːrnɪʃt/) = có sẵn đồ đạc nội thất (giường, tủ, bàn ghế).",
            register: "polite",
            chunks: ["Is the apartment", "fully", "furnished?"],
            cloze: {
              target: "furnished",
              distractors: ["furnitures", "furniture", "furnishing"],
              explain: "Tính từ mô tả căn hộ có sẵn đồ đạc là 'furnished' ('fully furnished').",
            },
          },
          {
            en: "Are utilities included in the rent?",
            vi: "Tiền thuê đã bao gồm điện nước chưa?",
            ipa: "/ɑːr juːˈtɪlətiz ɪnˈkluːdɪd ɪn ðə rent/",
            pronunciationTip: "'utilities' (/juːˈtɪlətiz/) = các dịch vụ điện, nước, gas, internet.",
            register: "polite",
            chunks: ["Are utilities", "included", "in the rent?"],
            cloze: {
              target: "included in",
              distractors: ["including in", "include with", "inside of"],
              explain: "Bị động chuẩn: 'be included in the rent / price' (đã bao gồm trong giá).",
            },
          },
          {
            en: "How much is the security deposit?",
            vi: "Tiền đặt cọc là bao nhiêu?",
            ipa: "/haʊ mʌtʃ ɪz ðə sɪˈkjʊrəti dɪˈpɑːzɪt/",
            pronunciationTip: "'security deposit' = tiền cọc thuê nhà (được hoàn lại khi kết thúc hợp đồng).",
            register: "polite",
            chunks: ["How much is", "the security", "deposit?"],
            cloze: {
              target: "security deposit",
              distractors: ["safe money", "keep money", "booking fee"],
              explain: "'security deposit' = tiền đặt cọc thuê nhà.",
            },
          },
          {
            en: "The sink in the kitchen is leaking.",
            vi: "Bồn rửa trong bếp đang bị rò nước.",
            ipa: "/ðə sɪŋk ɪn ðə ˈkɪtʃɪn ɪz ˈliːkɪŋ/",
            pronunciationTip: "'leaking' (/ˈliːkɪŋ/, kéo dài /iː/) = bị rỉ/rò nước.",
            register: "neutral",
            chunks: ["The sink", "in the kitchen", "is leaking."],
            cloze: {
              target: "leaking",
              distractors: ["dropping", "flowing out", "breaking water"],
              explain: "Ống nước/vòi/bồn bị rỉ nước luôn dùng động từ 'leak' ('is leaking').",
            },
          },
          {
            en: "Could you send someone to fix it?",
            vi: "Anh/chị có thể cử người đến sửa giúp được không?",
            ipa: "/kʊd jə send ˈsʌmwʌn tə fɪks ɪt/",
            pronunciationTip: "Câu lịch sự, hiệu quả khi nhắn chủ nhà hoặc ban quản lý tòa nhà.",
            register: "polite",
            chunks: ["Could you send", "someone", "to fix it?"],
            cloze: {
              target: "to fix",
              distractors: ["for fix", "fixing", "fixed"],
              explain: "Chỉ mục đích: 'send someone to fix it'.",
            },
          },
          {
            en: "When would be a good time for the repairman to come?",
            vi: "Mấy giờ thì tiện cho thợ sửa chữa ghé qua ạ?",
            ipa: "/wen wʊd bi ə ɡʊd taɪm fər ðə rɪˈpermæn tə kʌm/",
            pronunciationTip: "'When would be a good time…?' — hỏi lịch cực kỳ tinh tế, dùng được trong cả công việc lẫn đời sống!",
            register: "polite",
            chunks: ["When would be", "a good time", "for the repairman to come?"],
            cloze: {
              target: "a good time",
              distractors: ["convenient you", "a fine hour", "good timing for"],
              explain: "'When would be a good time…?' là cách hỏi lịch hẹn chuẩn bản xứ.",
            },
          },
        ],
        dialogue: {
          context: "Bạn nhắn/gọi cho chủ nhà báo vòi nước bếp bị rỉ nước.",
          speakers: { A: "Bạn", B: "Chủ nhà" },
          you: "A",
          gist: {
            q: "Thợ sửa chữa sẽ ghé qua căn hộ vào lúc nào?",
            options: ["Ngay tối nay lúc 8 giờ", "Sáng mai lúc 10 giờ", "Cuối tuần này"],
            answer: 1,
          },
          lines: [
            ["A", "Hi Sarah, sorry to bother you. The sink in the kitchen is leaking.", "Chào Sarah, xin lỗi làm phiền chị. Bồn rửa bếp đang bị rò nước."],
            ["B", "Oh no! Is it leaking badly?", "Ôi không! Có rò nhiều không?"],
            ["A", "Not too badly, I put a bucket under it. Could you send someone to fix it?", "Không quá nặng, tôi đặt xô hứng bên dưới rồi. Chị cử thợ qua sửa giúp được không?"],
            ["B", "Of course. When would be a good time for the repairman to come?", "Được chứ. Khi nào thì tiện cho thợ sửa qua?"],
            ["A", "Tomorrow morning at ten works best for me.", "Sáng mai lúc 10 giờ là tiện nhất cho tôi."],
            ["B", "Great, I'll arrange it and confirm with you shortly.", "Tuyệt, chị sẽ sắp xếp và nhắn xác nhận lại sớm nhé."],
          ],
          contextualReplies: [
            {
              lineIndex: 2,
              distractors: [
                {
                  text: "Send someone for fix it now!",
                  whyWrong: "Nên dùng 'Could you send someone to fix it?' (lịch sự và đúng 'to fix', không dùng 'for fix').",
                },
                {
                  text: "Is the apartment fully furnished?",
                  whyWrong: "Bạn đang sống trong căn hộ và báo sự cố rò nước.",
                },
              ],
            },
            {
              lineIndex: 4,
              distractors: [
                {
                  text: "I am convenient tomorrow at ten.",
                  whyWrong: "Không dùng 'convenient' cho người! Hãy nói 'Tomorrow morning at ten works best for me'.",
                },
                {
                  text: "How much is the security deposit?",
                  whyWrong: "Chủ nhà đang hỏi khung giờ tiện để thợ sang sửa.",
                },
              ],
            },
          ],
        },
        tip: "Khi chốt khung giờ thuận tiện với ai đó, dùng '[Thời gian] works best for me' thay cho 'I am convenient at…' ('convenient' tả thời gian hoặc địa điểm, không tả người).",
      },
      {
        id: "core-u7-l3",
        kind: "standard",
        title: "Calling in sick & taking time off",
        titleVi: "Xin nghỉ ốm & báo nghỉ phép",
        goal: "Báo xin nghỉ ốm hoặc xin nghỉ phép lịch sự, bàn giao công việc rõ ràng.",
        level: "A2",
        minutes: 8,
        grammarId: "modal-verbs",
        microGrammar: {
          title: "Phân biệt “take a day off” (xin nghỉ 1 ngày) & “call in sick” (báo nghỉ ốm)",
          rule: "Xin nghỉ phép có kế hoạch dùng 'take a day off / take two days off'. Báo ốm đột xuất vào buổi sáng dùng 'call in sick' hoặc 'take a sick day'.",
          example: "I'm not feeling well today, so I need to take a sick day.",
        },
        phrases: [
          {
            en: "I'm afraid I won't be able to make it in today.",
            vi: "Rất tiếc hôm nay tôi không thể đến văn phòng được.",
            ipa: "/aɪm əˈfreɪd aɪ woʊnt bi ˈeɪbl tə meɪk ɪt ɪn təˈdeɪ/",
            pronunciationTip: "'make it in' = có mặt tại văn phòng/buổi họp — cụm cực tự nhiên của người bản xứ!",
            register: "polite",
            chunks: ["I'm afraid", "I won't be able to", "make it in today."],
            cloze: {
              target: "make it in",
              distractors: ["come inside", "go to in", "do it in"],
              explain: "'make it in (to the office)' = đến làm việc được.",
            },
          },
          {
            en: "I've come down with a bad cold.",
            vi: "Tôi vừa bị cảm lạnh khá nặng.",
            ipa: "/aɪv kʌm daʊn wɪð ə bæd koʊld/",
            pronunciationTip: "'come down with [bệnh nhẹ]' = bắt đầu đổ bệnh (cảm, cúm, sốt) — phrasal verb siêu tự nhiên!",
            register: "neutral",
            chunks: ["I've come down with", "a bad", "cold."],
            cloze: {
              target: "come down with",
              distractors: ["fall down to", "get down of", "sick with"],
              explain: "'come down with a cold / the flu' = mắc bệnh cảm/cúm.",
            },
          },
          {
            en: "I'd like to request two days off next month.",
            vi: "Tôi muốn xin nghỉ phép hai ngày vào tháng tới.",
            ipa: "/aɪd laɪk tə rɪˈkwest tuː deɪz ɔːf nekst mʌnth/",
            pronunciationTip: "'two days off' (nghỉ 2 ngày), 'a day off' (nghỉ 1 ngày).",
            register: "formal",
            chunks: ["I'd like to request", "two days off", "next month."],
            cloze: {
              target: "days off",
              distractors: ["off days of", "day offs", "free days out"],
              explain: "Ngày nghỉ phép chuẩn công sở là 'day off / days off'.",
            },
            vietlish: {
              wrong: "I want to ask for two off days.",
              why: "Trật tự chuẩn tiếng Anh đặt 'off' phía sau: 'two days off' (và dùng 'request' / 'take').",
            },
          },
          {
            en: "Minh will cover my urgent tasks while I'm away.",
            vi: "Minh sẽ hỗ trợ xử lý các việc gấp giúp tôi trong lúc tôi vắng mặt.",
            ipa: "/mɪn wɪl ˈkʌvər maɪ ˈɜːrdʒənt tæsks waɪl aɪm əˈweɪ/",
            pronunciationTip: "'cover for someone / cover my tasks' = trực thay / làm đỡ phần việc khi đồng nghiệp nghỉ.",
            register: "formal",
            chunks: ["Minh will cover", "my urgent tasks", "while I'm away."],
            cloze: {
              target: "cover",
              distractors: ["replace me", "hold on", "do instead"],
              explain: "'cover someone's shift / tasks' = đảm nhận công việc thay khi đồng nghiệp nghỉ.",
            },
          },
          {
            en: "I'll catch up on everything once I'm back.",
            vi: "Khi quay lại tôi sẽ nhanh chóng cập nhật lại toàn bộ công việc.",
            ipa: "/aɪl kætʃ ʌp ɑːn ˈevriθɪŋ wʌns aɪm bæk/",
            pronunciationTip: "'catch up ON + công việc/email' (khác với 'catch up WITH + bạn bè'!).",
            register: "polite",
            chunks: ["I'll catch up on", "everything", "once I'm back."],
            cloze: {
              target: "catch up on",
              distractors: ["catch up to", "chase on", "follow up to"],
              explain: "'catch up on work / emails / sleep' = làm bù / cập nhật phần bị bỏ lỡ.",
            },
          },
          {
            en: "Feel better soon and get some rest!",
            vi: "Mau khỏe lại và nhớ nghỉ ngơi nhé!",
            ipa: "/fiːl ˈbetər suːn ənd ɡet sʌm rest/",
            pronunciationTip: "Câu chúc đồng nghiệp/bạn bè bị ốm tự nhiên nhất ('Get well soon' hoặc 'Feel better soon').",
            register: "polite",
            chunks: ["Feel better soon", "and get", "some rest!"],
            cloze: {
              target: "Feel better soon",
              distractors: ["Healthy fast", "Get good soon", "Recover quickly soon"],
              explain: "'Feel better soon!' / 'Get well soon!' = Chúc bạn mau khỏe!",
            },
          },
        ],
        dialogue: {
          context: "Sáng thứ Ba bạn bị sốt cảm nên nhắn/gọi báo xin nghỉ ốm với quản lý.",
          speakers: { A: "Bạn", B: "Quản lý" },
          you: "A",
          gist: {
            q: "Bạn đã sắp xếp công việc gấp trong ngày nghỉ ốm như thế nào?",
            options: [
              "Để đó sang tuần sau mới làm",
              "Nhờ Minh hỗ trợ các việc gấp và sẽ làm bù khi quay lại",
              "Vẫn cố đến văn phòng họp buổi sáng",
            ],
            answer: 1,
          },
          lines: [
            ["A", "Hi David, I'm afraid I won't be able to make it in today. I've come down with a bad cold.", "Chào David, tiếc là hôm nay tôi không đi làm được. Tôi bị cảm khá nặng."],
            ["B", "Oh no, I'm sorry to hear that. Do you need to see a doctor?", "Ôi không, tiếc quá. Bạn có cần đi khám bác sĩ không?"],
            ["A", "I think I just need a sick day to rest. Minh will cover my urgent tasks while I'm away.", "Chắc tôi chỉ cần nghỉ một ngày hồi sức. Minh sẽ hỗ trợ các việc gấp giúp tôi."],
            ["B", "Thanks for letting me know early and arranging coverage.", "Cảm ơn bạn đã báo sớm và sắp xếp người hỗ trợ."],
            ["A", "No problem. I'll catch up on everything once I'm back tomorrow.", "Không có gì. Mai đi làm lại tôi sẽ cập nhật toàn bộ công việc."],
            ["B", "Don't worry about work. Feel better soon and get some rest!", "Đừng lo chuyện công việc. Mau khỏe và nghỉ ngơi đi nhé!"],
          ],
          contextualReplies: [
            {
              lineIndex: 2,
              distractors: [
                {
                  text: "I take one off day. Minh replace me.",
                  whyWrong: "Trật tự chuẩn là 'a day off / a sick day' và bàn giao công việc dùng 'Minh will cover my urgent tasks'.",
                },
                {
                  text: "Feel better soon!",
                  whyWrong: "Bạn đang là người xin nghỉ ốm, không phải quản lý chúc bạn.",
                },
              ],
            },
            {
              lineIndex: 4,
              distractors: [
                {
                  text: "I'll catch up my emails tomorrow.",
                  whyWrong: "Thiếu giới từ 'on': 'catch up on my emails / on everything'.",
                },
                {
                  text: "I'd like to request two days off next month.",
                  whyWrong: "Đang báo nghỉ ốm hôm nay, không phải xin phép tháng sau.",
                },
              ],
            },
          ],
        },
        tip: "Khi báo nghỉ ốm ở công ty nước ngoài, đừng chỉ nói 'I'm sick today' — luôn kèm thêm ai sẽ hỗ trợ việc gấp ('…will cover my urgent tasks') để ghi điểm tinh thần trách nhiệm!",
      },
    ],
  },
  {
    id: "core-u8",
    title: "Kể chuyện & Nêu ý kiến (Cầu nối B1)",
    desc: "Kể lại trải nghiệm đáng nhớ, nêu quan điểm và từ chối khéo — bước đệm lên B1.",
    lessons: [
      {
        id: "core-u8-l1",
        kind: "standard",
        title: "Talking about past experiences",
        titleVi: "Kể lại chuyến đi & trải nghiệm",
        goal: "Kể lại một chuyến đi hoặc kỷ niệm đáng nhớ bằng thì quá khứ đơn tự nhiên.",
        level: "A2",
        minutes: 10,
        grammarId: "past-simple",
        microGrammar: {
          title: "Kể chuyện sinh động với “have an amazing time” & thì Quá khứ đơn",
          rule: "Đừng chỉ dùng mỗi 'very good / very fun'! Thêm 1–2 tính từ sinh động như 'unforgettable' (khó quên), 'breathtaking' (đẹp ngỡ ngàng) hoặc 'totally worth it' (hoàn toàn xứng đáng).",
          example: "Last summer we went to Hoi An and had an amazing time. It was totally worth it!",
        },
        phrases: [
          {
            en: "I went to Hoi An with my friends last summer.",
            vi: "Mùa hè năm ngoái mình đi Hội An với nhóm bạn.",
            ipa: "/aɪ went tə hɔɪ ɑːn wɪð maɪ frendz læst ˈsʌmər/",
            pronunciationTip: "Quá khứ của 'go' là 'went'; trước 'last summer' KHÔNG dùng giới từ 'in'.",
            register: "casual",
            chunks: ["I went to Hoi An", "with my friends", "last summer."],
            cloze: {
              target: "went to",
              distractors: ["have gone to", "was go to", "go to"],
              explain: "Có mốc thời gian cụ thể 'last summer' → bắt buộc dùng quá khứ đơn 'went to'.",
            },
            vietlish: {
              wrong: "I have been to Hoi An last summer.",
              why: "Có mốc thời gian cụ thể ('last summer') dùng quá khứ đơn 'I went to…', không dùng hiện tại hoàn thành.",
            },
            pattern: {
              template: "I went to [Da Lat / Phu Quoc / Japan] with [my family / my friends] last year.",
              examples: ["I went to Da Lat with my family last year.", "I went to Phu Quoc last month."],
            },
          },
          {
            en: "We had an amazing time there.",
            vi: "Chúng mình đã có khoảng thời gian tuyệt vời ở đó.",
            ipa: "/wiː hæd ən əˈmeɪzɪŋ taɪm ðer/",
            pronunciationTip: "Nối 'had‿an‿amazing' mượt mà; cụm 'have a great/amazing time' cực tự nhiên!",
            register: "casual",
            chunks: ["We had", "an amazing time", "there."],
            cloze: {
              target: "had an amazing time",
              distractors: ["were very fun", "played very happy", "did great time"],
              explain: "Diễn tả 'đã đi chơi rất vui' dùng 'had a great/amazing time' (KHÔNG nói 'I was very fun' = Tôi là người rất thú vị!).",
            },
            vietlish: {
              wrong: "We were very fun in Hoi An.",
              why: "'We were fun' nghĩa là 'Chúng tôi là những người thú vị', không phải 'Chúng tôi đi chơi vui'! Hãy nói 'We had a lot of fun' hoặc 'We had an amazing time'.",
            },
          },
          {
            en: "The best part was the local street food.",
            vi: "Phần thích nhất là đồ ăn đường phố địa phương.",
            ipa: "/ðə best pɑːrt wəz ðə ˈloʊkl striːt fuːd/",
            pronunciationTip: "Cụm 'The best part was…' giúp câu chuyện có điểm nhấn rõ ràng thay vì kể lan man.",
            register: "neutral",
            chunks: ["The best part", "was", "the local street food."],
            cloze: {
              target: "The best part",
              distractors: ["Most good thing", "Best of part", "The most best part"],
              explain: "So sánh nhất luôn có 'The': 'The best part was…'.",
            },
          },
          {
            en: "Even though it rained on the first day, we still enjoyed it.",
            vi: "Dù ngày đầu tiên trời mưa, tụi mình vẫn rất thích.",
            ipa: "/ˈiːvn ðoʊ ɪt reɪnd ɑːn ðə fɜːrst deɪ wiː stɪl ɪnˈdʒɔɪd ɪt/",
            pronunciationTip: "NHỚ: Đã có 'Even though / Although' thì TUYỆT ĐỐI KHÔNG thêm 'but' ở giữa câu!",
            register: "neutral",
            chunks: ["Even though it rained", "on the first day,", "we still enjoyed it."],
            cloze: {
              target: "Even though",
              distractors: ["Despite", "Because of", "However"],
              explain: "Theo sau là mệnh đề đầy đủ 'it rained' nên dùng 'Even though / Although'.",
            },
          },
          {
            en: "It was totally worth the trip.",
            vi: "Chuyến đi hoàn toàn xứng đáng.",
            ipa: "/ɪt wəz ˈtoʊtəli wɜːrθ ðə trɪp/",
            pronunciationTip: "'worth' kết thúc bằng âm /θ/ (/wɜːrθ/); cụm chốt review cực hay cho du lịch/phim/quán ăn!",
            register: "casual",
            chunks: ["It was", "totally worth", "the trip."],
            cloze: {
              target: "worth",
              distractors: ["deserve", "worthy of to", "value"],
              explain: "'be worth + danh từ / V-ing': 'worth the trip', 'worth visiting'.",
            },
          },
          {
            en: "You should definitely visit if you get the chance.",
            vi: "Nếu có dịp bạn nhất định nên ghé thăm nhé.",
            ipa: "/juː ʃʊd ˈdefɪnətli ˈvɪzɪt ɪf juː ɡet ðə tʃæns/",
            pronunciationTip: "'get the chance' = có cơ hội — câu gợi ý thân thiện cho người đối diện.",
            register: "casual",
            chunks: ["You should definitely visit", "if you", "get the chance."],
            cloze: {
              target: "get the chance",
              distractors: ["have chance to", "take a lucky", "get opportunity to"],
              explain: "'if you get the chance' = nếu bạn có dịp (cụm cực tự nhiên trong giao tiếp).",
            },
          },
        ],
        dialogue: {
          context: "Bạn kể lại chuyến đi Hội An gần đây cho một người bạn nước ngoài nghe.",
          speakers: { A: "Tom", B: "Bạn" },
          you: "B",
          gist: {
            q: "Điểm bạn thích nhất trong chuyến đi Hội An là gì?",
            options: [
              "Đi mua sắm ở trung tâm thương mại",
              "Đồ ăn đường phố địa phương",
              "Thời tiết nắng đẹp suốt cả chuyến đi",
            ],
            answer: 1,
          },
          lines: [
            ["A", "Have you been anywhere interesting recently?", "Gần đây bạn có đi đâu thú vị không?"],
            ["B", "Yes! I went to Hoi An with my friends last summer. We had an amazing time there.", "Có! Hè năm ngoái mình đi Hội An với nhóm bạn. Tụi mình chơi vui lắm."],
            ["A", "Oh, I've heard great things about Hoi An! What did you like most?", "Ồ, mình nghe nhiều lời khen về Hội An lắm! Bạn thích nhất điều gì?"],
            ["B", "The best part was the local street food, especially cao lau and banh mi.", "Thích nhất là đồ ăn đường phố địa phương, đặc biệt là cao lầu và bánh mì."],
            ["A", "How was the weather?", "Thời tiết lúc đó thế nào?"],
            ["B", "Even though it rained on the first day, we still enjoyed it. It was totally worth the trip!", "Dù ngày đầu trời mưa nhưng tụi mình vẫn rất thích. Chuyến đi hoàn toàn xứng đáng!"],
          ],
          contextualReplies: [
            {
              lineIndex: 1,
              distractors: [
                {
                  text: "Yes! I have been to Hoi An last summer. We were very fun.",
                  whyWrong: "Có 'last summer' phải dùng quá khứ đơn 'went to' và dùng 'had an amazing time' (không nói 'were fun').",
                },
                {
                  text: "I have a sore throat and a fever.",
                  whyWrong: "Tom đang hỏi về chuyến đi thú vị gần đây của bạn.",
                },
              ],
            },
            {
              lineIndex: 5,
              distractors: [
                {
                  text: "Although it rained on the first day, but we still enjoyed it.",
                  whyWrong: "Đã dùng 'Although / Even though' thì KHÔNG thêm 'but' trong cùng một câu!",
                },
                {
                  text: "The best part was the local street food.",
                  whyWrong: "Tom đang hỏi về thời tiết ('How was the weather?').",
                },
              ],
            },
          ],
        },
        tip: "Chữa triệt để lỗi 'I was very fun': 'fun' mô tả sự việc/con người thú vị; muốn nói 'mình đã chơi rất vui', luôn dùng 'I had a lot of fun' hoặc 'I had an amazing time'!",
      },
      {
        id: "core-u8-l2",
        kind: "standard",
        title: "Sharing opinions & giving reasons",
        titleVi: "Nêu ý kiến & giải thích lý do",
        goal: "Trình bày quan điểm cá nhân rõ ràng kèm 1–2 lý do thuyết phục trong hội thoại hằng ngày.",
        level: "A2",
        minutes: 10,
        grammarId: "linking-contrast",
        microGrammar: {
          title: "Nói quan điểm tự nhiên thay vì lặp mãi “I think…”",
          rule: "Luân phiên dùng: 'Personally, I think…', 'In my experience…', 'The main reason is that…' giúp bạn bước thẳng sang phong thái B1 tự tin.",
          example: "Personally, I prefer studying online because it saves commuting time.",
        },
        phrases: [
          {
            en: "Personally, I prefer working in the morning.",
            vi: "Cá nhân mình thích làm việc vào buổi sáng hơn.",
            ipa: "/ˈpɜːrsənəli aɪ prɪˈfɜːr ˈwɜːrkɪŋ ɪn ðə ˈmɔːrnɪŋ/",
            pronunciationTip: "'prefer' nhấn âm 2 (/prɪˈfɜːr/); sau 'prefer' dùng V-ing hoặc danh từ ('prefer A to B').",
            register: "neutral",
            chunks: ["Personally,", "I prefer working", "in the morning."],
            cloze: {
              target: "prefer",
              distractors: ["more like", "better like", "rathering"],
              explain: "Thích cái gì hơn dùng động từ 'prefer' (KHÔNG nói 'more like'!).",
            },
            vietlish: {
              wrong: "I more like working in the morning.",
              why: "Không dịch 'thích hơn' thành 'more like' — hãy dùng 'I prefer…' hoặc 'I like … more'.",
            },
            pattern: {
              template: "Personally, I prefer [working from home / reading paper books / tea to coffee].",
              examples: ["Personally, I prefer tea to coffee.", "Personally, I prefer working from home."],
            },
          },
          {
            en: "The main reason is that it saves a lot of time.",
            vi: "Lý do chính là nó tiết kiệm rất nhiều thời gian.",
            ipa: "/ðə meɪn ˈriːzn ɪz ðæt ɪt seɪvz ə lɑːt əv taɪm/",
            pronunciationTip: "Cấu trúc giải thích lý do cực mượt mà cho cả đời sống lẫn IELTS Speaking Part 1.",
            register: "neutral",
            chunks: ["The main reason", "is that", "it saves a lot of time."],
            cloze: {
              target: "is that",
              distractors: ["is because of", "are that", "why is"],
              explain: "Cấu trúc chuẩn: 'The main reason is that + S + V' (tránh lặp nghĩa 'The reason is because…').",
            },
          },
          {
            en: "In my experience, practicing daily works best.",
            vi: "Theo kinh nghiệm của mình, luyện tập mỗi ngày là hiệu quả nhất.",
            ipa: "/ɪn maɪ ɪkˈspɪriəns ˈpræktɪsɪŋ ˈdeɪli wɜːrks best/",
            pronunciationTip: "'practicing daily' làm chủ ngữ số ít nên động từ 'works' thêm '-s'!",
            register: "neutral",
            chunks: ["In my experience,", "practicing daily", "works best."],
            cloze: {
              target: "works best",
              distractors: ["work good", "is work best", "does best"],
              explain: "Chủ ngữ V-ing ('practicing daily') luôn chia động từ số ít: 'works best'.",
            },
          },
          {
            en: "That makes a lot of sense.",
            vi: "Nghe rất có lý đấy.",
            ipa: "/ðæt meɪks ə lɑːt əv sens/",
            pronunciationTip: "Cụm phản hồi cực tự nhiên khi bạn thấy ý kiến của người kia hợp lý (thay cho 'You are right' mãi).",
            register: "neutral",
            chunks: ["That makes", "a lot of", "sense."],
            cloze: {
              target: "makes a lot of sense",
              distractors: ["has very reason", "is many sense", "does sense"],
              explain: "Collocation cố định: 'make sense / make a lot of sense' (có lý, hợp lý).",
            },
          },
          {
            en: "I'm not a big fan of crowded places.",
            vi: "Mình không thích những chỗ đông đúc cho lắm.",
            ipa: "/aɪm nɑːt ə bɪɡ fæn əv ˈkraʊdɪd ˈpleɪsɪz/",
            pronunciationTip: "Cách nói 'không thích' mềm mại, lịch sự hơn nhiều so với 'I hate…'!",
            register: "casual",
            chunks: ["I'm not", "a big fan of", "crowded places."],
            cloze: {
              target: "a big fan of",
              distractors: ["like very much", "big fan with", "a fan for"],
              explain: "'not a big fan of + N/V-ing' = không thích lắm (tự nhiên chuẩn bản xứ).",
            },
          },
          {
            en: "What's your take on this?",
            vi: "Góc nhìn của bạn về chuyện này thế nào?",
            ipa: "/wʌts jʊr teɪk ɑːn ðɪs/",
            pronunciationTip: "Cách hỏi lại ý kiến người khác tự nhiên và hiện đại hơn hẳn 'What is your opinion?'.",
            register: "casual",
            chunks: ["What's", "your take", "on this?"],
            cloze: {
              target: "your take on",
              distractors: ["your thinking of", "your look on", "your talk about"],
              explain: "'What's your take on [topic]?' = Bạn nghĩ sao / quan điểm của bạn về việc này thế nào?",
            },
          },
        ],
        dialogue: {
          context: "Bạn và đồng nghiệp trò chuyện ở quán cà phê về việc học online và học trực tiếp.",
          speakers: { A: "Claire", B: "Bạn" },
          you: "B",
          gist: {
            q: "Lý do chính bạn thích học online hơn là gì?",
            options: [
              "Vì học phí hoàn toàn miễn phí",
              "Vì tiết kiệm thời gian đi lại và giúp học đều đặn mỗi ngày",
              "Vì không phải làm bài tập",
            ],
            answer: 1,
          },
          lines: [
            ["A", "Do you prefer learning English online or in a classroom?", "Bạn thích học tiếng Anh online hay ở lớp hơn?"],
            ["B", "Personally, I prefer learning online. The main reason is that it saves a lot of time.", "Cá nhân mình thích học online hơn. Lý do chính là tiết kiệm được rất nhiều thời gian."],
            ["A", "That makes a lot of sense, especially with busy traffic.", "Nghe rất có lý, nhất là khi giao thông đông đúc."],
            ["B", "Exactly! In my experience, practicing daily for fifteen minutes works best. What's your take on this?", "Chuẩn luôn! Theo kinh nghiệm của mình, luyện mỗi ngày 15 phút là hiệu quả nhất. Bạn nghĩ sao?"],
            ["A", "I agree! Plus, I'm not a big fan of commuting after a long day at work.", "Mình đồng ý! Với lại mình cũng chẳng thích chạy xe ngoài đường sau một ngày làm việc dài."],
            ["B", "True! Speaking of which, let's practice together for ten minutes tomorrow.", "Đúng thế! Nhân tiện, mai mình cùng luyện nói với nhau mười phút nhé."],
          ],
          contextualReplies: [
            {
              lineIndex: 1,
              distractors: [
                {
                  text: "I more like learning online. Because save time.",
                  whyWrong: "Không nói 'more like' (dùng 'prefer') và câu thứ hai thiếu chủ ngữ ('it saves a lot of time').",
                },
                {
                  text: "It was totally worth the trip.",
                  whyWrong: "Claire đang hỏi sở thích giữa học online và học trực tiếp.",
                },
              ],
            },
            {
              lineIndex: 3,
              distractors: [
                {
                  text: "Practice daily work best. What your opinion?",
                  whyWrong: "Chủ ngữ V-ing chia số ít ('practicing daily works best') và câu hỏi cần 'is' ('What's your take on this?').",
                },
                {
                  text: "The sink in the kitchen is leaking.",
                  whyWrong: "Lạc đề khỏi cuộc trò chuyện về cách học tiếng Anh.",
                },
              ],
            },
          ],
        },
        tip: "Bỏ túi ngay 3 cụm cực sang mà cực dễ dùng này: 'Personally, I prefer…', 'That makes a lot of sense', và 'I'm not a big fan of…'!",
      },
      {
        id: "core-u8-l3",
        kind: "checkpoint",
        title: "Handling twists & saying no gracefully",
        titleVi: "Từ chối khéo & xử lý tình huống bất ngờ",
        goal: "Tổng hợp phản xạ A2+: từ chối lịch sự, đề xuất phương án thay thế và xử lý tình huống phát sinh.",
        level: "A2",
        minutes: 10,
        grammarId: "hedging-politeness",
        microGrammar: {
          title: "Công thức từ chối không mất lòng: “Cảm ơn → Báo khéo → Hẹn dịp khác”",
          rule: "Người Việt đôi khi ngại từ chối hoặc từ chối quá thẳng ('No, I don't want'). Công thức chuẩn: 'I'd love to, but…' + lý do ngắn + 'Maybe next time!'.",
          example: "I'd love to join, but I have an early flight tomorrow. Maybe next time!",
        },
        phrases: [
          {
            en: "I'd love to, but I already have plans.",
            vi: "Mình rất muốn đi, nhưng mình lỡ có kế hoạch trước rồi.",
            ipa: "/aɪd lʌv tə bʌt aɪ ɔːlˈredi hæv plænz/",
            pronunciationTip: "Câu từ chối lời mời ấm áp, khéo léo và phổ biến nhất trong tiếng Anh giao tiếp!",
            register: "polite",
            chunks: ["I'd love to,", "but I already", "have plans."],
            cloze: {
              target: "I'd love to",
              distractors: ["I very love", "I'm love to", "I like to"],
              explain: "'I'd love to, but…' = Mình rất muốn lắm, nhưng mà… (mềm mại và giữ thiện cảm).",
            },
          },
          {
            en: "Can we take a rain check?",
            vi: "Mình hẹn sang dịp khác được không?",
            ipa: "/kæn wiː teɪk ə reɪn tʃek/",
            pronunciationTip: "'take a rain check' = hoãn lời mời sang lần sau (thành ngữ thân mật, chủ yếu trong tiếng Anh Mỹ).",
            register: "casual",
            chunks: ["Can we", "take", "a rain check?"],
            cloze: {
              target: "rain check",
              distractors: ["next check", "weather check", "later bill"],
              explain: "'take a rain check' là thành ngữ phổ biến nghĩa là hẹn lần khác vì lần này bận.",
            },
          },
          {
            en: "Something urgent just came up.",
            vi: "Vừa có việc gấp phát sinh.",
            ipa: "/ˈsʌmθɪŋ ˈɜːrdʒənt dʒʌst keɪm ʌp/",
            pronunciationTip: "'come up' (quá khứ: 'came up') = đột xuất phát sinh — lý do lịch sự mà không cần giải thích dài dòng.",
            register: "polite",
            chunks: ["Something urgent", "just", "came up."],
            cloze: {
              target: "came up",
              distractors: ["happened up", "went up", "showed up"],
              explain: "'Something came up' = Có việc đột xuất xảy ra.",
            },
          },
          {
            en: "I'm running about ten minutes late.",
            vi: "Mình đang bị trễ khoảng mười phút.",
            ipa: "/aɪm ˈrʌnɪŋ əˈbaʊt ten ˈmɪnɪts leɪt/",
            pronunciationTip: "'be running late' (= đang bị trễ giờ) tự nhiên hơn nhiều so với 'I am late ten minutes'!",
            register: "neutral",
            chunks: ["I'm running", "about ten minutes", "late."],
            cloze: {
              target: "running",
              distractors: ["going", "coming", "being"],
              explain: "Collocation chuẩn: 'be running late' (đang trên đường tới nhưng bị trễ một chút).",
            },
            vietlish: {
              wrong: "I am late ten minutes.",
              why: "Đặt khoảng thời gian TRƯỚC 'late' và dùng 'running': 'I'm running ten minutes late' (hoặc 'I'm ten minutes late').",
            },
          },
          {
            en: "Thanks for understanding!",
            vi: "Cảm ơn bạn đã thông cảm nhé!",
            ipa: "/θæŋks fər ˌʌndərˈstændɪŋ/",
            pronunciationTip: "Sau 'for' luôn chia V-ing ('for understanding') — chốt câu xin lỗi/đổi lịch cực kỳ duyên dáng.",
            register: "polite",
            chunks: ["Thanks", "for", "understanding!"],
            cloze: {
              target: "understanding",
              distractors: ["understand", "understood", "sympathy"],
              explain: "Sau giới từ 'for' dùng V-ing: 'Thanks for understanding!'.",
            },
          },
          {
            en: "Let's reschedule for next week instead.",
            vi: "Thay vào đó mình dời lịch sang tuần sau nhé.",
            ipa: "/lets ˌriːˈskedʒuːl fər nekst wiːk ɪnˈsted/",
            pronunciationTip: "'reschedule FOR + thời gian mới' (dời lịch sang thời điểm khác).",
            register: "polite",
            chunks: ["Let's reschedule", "for next week", "instead."],
            cloze: {
              target: "reschedule",
              distractors: ["replan", "change time", "move schedule"],
              explain: "'reschedule' = sắp xếp/dời lại lịch hẹn.",
            },
          },
        ],
        dialogue: {
          context: "Bạn hẹn ăn tối với đồng nghiệp nhưng sát giờ lại có việc đột xuất và bị kẹt lịch.",
          speakers: { A: "Ben", B: "Bạn" },
          you: "B",
          gist: {
            q: "Bạn đã xử lý thế nào khi có việc đột xuất ngay trước giờ hẹn tối?",
            options: [
              "Im lặng không tới và tắt máy",
              "Báo khéo có việc gấp phát sinh và chủ động hẹn dời sang tuần sau",
              "Chạy đến trễ hai tiếng không báo trước",
            ],
            answer: 1,
          },
          lines: [
            ["A", "Hey! Are we still on for dinner at seven tonight?", "Này! Tối nay 7 giờ vẫn đi ăn tối như hẹn chứ?"],
            ["B", "I'm so sorry, Ben. Something urgent just came up at work.", "Mình xin lỗi lắm Ben. Ở công ty vừa có việc gấp phát sinh."],
            ["A", "Oh, no worries at all! Do you need to cancel?", "Ồ, không sao đâu! Bạn cần hủy buổi tối nay à?"],
            ["B", "I'd love to go, but I don't think I can make it tonight. Can we take a rain check?", "Mình rất muốn đi, nhưng chắc tối nay không kịp mất. Hẹn dịp khác được không?"],
            ["A", "Sure thing! Work comes first.", "Được chứ! Công việc là trên hết mà."],
            ["B", "Thanks for understanding! Let's reschedule for next week instead.", "Cảm ơn bạn đã thông cảm nhé! Mình dời sang tuần sau nhé."],
          ],
          contextualReplies: [
            {
              lineIndex: 1,
              distractors: [
                {
                  text: "No, I don't want to go tonight.",
                  whyWrong: "Từ chối quá thẳng làm mất thiện cảm — hãy báo khéo: 'I'm so sorry… Something urgent just came up.'",
                },
                {
                  text: "I'm running ten minutes late.",
                  whyWrong: "Bạn cần báo hủy/dời buổi tối vì việc đột xuất chứ không chỉ trễ 10 phút.",
                },
              ],
            },
            {
              lineIndex: 5,
              distractors: [
                {
                  text: "Thanks for understand! Let's replan next week.",
                  whyWrong: "Sau 'for' dùng V-ing ('understanding') và dời lịch dùng 'reschedule'.",
                },
                {
                  text: "I'm not a big fan of dinner.",
                  whyWrong: "Ben vừa thông cảm cho bạn — bạn nên cảm ơn và chốt dời sang tuần sau.",
                },
              ],
            },
          ],
        },
        tip: "Hoàn thành Unit 8 nghĩa là bạn đã đi hết các tình huống A1 → A2+ của lộ trình này. Bài nào còn dưới 60% thì ôn lại trước, rồi chọn lộ trình nghề nghiệp, du lịch hoặc IELTS Speaking.",
        aiMission: {
          scenario: "Sona là người bạn rủ bạn đi ăn tối thứ Sáu, nhưng bạn đột xuất có việc bận cần từ chối khéo và hẹn lại lịch mới.",
          checklist: [
            "Từ chối khéo dùng 'I'd love to, but…' hoặc 'Something urgent came up'",
            "Đề xuất dời lịch dùng 'take a rain check' hoặc 'reschedule for…'",
            "Cảm ơn sự thông cảm bằng 'Thanks for understanding!'",
          ],
          openingEn: "Hey! We're still on for Friday night dinner at seven, right? I'm so excited!",
          openingVi: "Này! Tối thứ Sáu lúc 7 giờ vẫn đi ăn tối đúng không? Mình háo hức quá!",
        },
      },
    ],
  },
];
