import type { Track } from "./types";

/**
 * Y tế & Chăm sóc sức khỏe (Healthcare & Patient Communication), A2 → B1.
 * Covers patient intake, symptoms & pain scale, allergies & history,
 * physical exam instructions, medication dosing, and emergency / follow-up care.
 */
export const healthTrack: Track = {
  id: "health",
  kind: "domain",
  title: "Y tế & Chăm sóc sức khỏe",
  subtitle: "Bác sĩ, điều dưỡng, dược sĩ & người đi khám",
  desc: "6 bài thực chiến cho môi trường bệnh viện, phòng khám và nhà thuốc: tiếp nhận bệnh nhân, hỏi triệu chứng, kiểm tra dị ứng, hướng dẫn thăm khám, kê đơn thuốc và dặn dò tái khám an toàn.",
  icon: "HeartPulse",
  levels: "A2 → B1",
  audience: "Bác sĩ, điều dưỡng, dược sĩ, lễ tân phòng khám quốc tế và người đi khám ở nước ngoài.",
  status: "available",
  units: [
    {
      id: "health-u1",
      title: "Tiếp nhận bệnh nhân & Khai thác triệu chứng",
      desc: "Chào đón trấn an, hỏi lý do khám, thang điểm đau và kiểm tra tiền sử dị ứng.",
      lessons: [
        {
          id: "health-u1-l1",
          kind: "standard",
          title: "Patient intake & registration",
          titleVi: "Tiếp đón bệnh nhân & đăng ký khám",
          goal: "Đón tiếp bệnh nhân lịch sự, kiểm tra thông tin hẹn khám và bảo hiểm y tế.",
          level: "A2",
          minutes: 10,
          grammarId: "question-formation",
          microGrammar: {
            title: "Hỏi thông tin bệnh nhân thật nhẹ nhàng với 'Could I / May I'",
            rule: "Trong y tế, tránh hỏi cộc lốc kiểu 'Give me your passport'. Luôn mở bằng 'Could I check…?' hoặc 'Do you have an appointment?' để bệnh nhân thấy được quan tâm.",
            example: "Could I check your ID and insurance card, please?",
          },
          phrases: [
            {
              en: "Good morning. Do you have an appointment today?",
              vi: "Chào buổi sáng. Hôm nay bạn có lịch hẹn trước không?",
              ipa: "/ɡʊd ˈmɔːrnɪŋ duː juː hæv ən əˈpɔɪntmənt təˈdeɪ/",
              pronunciationTip: "Nhấn âm 2 'ap-POINT-ment' và nối 'have_an' (/hæv-ən/).",
              register: "polite",
              chunks: ["Good morning.", "Do you have", "an appointment today?"],
              cloze: {
                target: "appointment",
                distractors: ["meeting", "schedule", "booking"],
                explain: "Lịch hẹn khám bác sĩ luôn dùng từ chuẩn 'appointment'.",
              },
              vietlish: {
                wrong: "Do you have a meeting with doctor today?",
                why: "Hẹn khám y tế dùng 'an appointment', không dùng 'meeting' (họp công việc).",
              },
            },
            {
              en: "What brings you to the clinic today?",
              vi: "Hôm nay bạn đến phòng khám vì vấn đề gì ạ?",
              ipa: "/wʌt brɪŋz juː tə ðə ˈklɪnɪk təˈdeɪ/",
              pronunciationTip: "Đọc rõ /z/ cuối 'brings' và nhấn âm 1 của 'CLI-nic'.",
              register: "polite",
              chunks: ["What brings you", "to the clinic", "today?"],
              cloze: {
                target: "brings you",
                distractors: ["takes you", "makes you", "puts you"],
                explain:
                  "Câu hỏi mở chuẩn của y tá/bác sĩ bản xứ: 'What brings you in / to the clinic today?'",
              },
              pattern: {
                template: "What brings you to [clinic/hospital/pharmacy] today?",
                examples: [
                  "What brings you to the pharmacy today?",
                  "What brings you into the clinic this morning?",
                ],
              },
            },
            {
              en: "Could I see your ID and insurance card, please?",
              vi: "Tôi có thể xem giấy tờ tùy thân và thẻ bảo hiểm của bạn không?",
              ipa: "/kʊd aɪ siː jʊr ˌaɪˈdiː ænd ɪnˈʃʊrəns kɑːrd pliːz/",
              pronunciationTip:
                "Nhấn âm 2 'in-SUR-ance' (/ɪnˈʃʊrəns/) và bật rõ /z/ cuối 'please'.",
              register: "polite",
              chunks: ["Could I see", "your ID and", "insurance card, please?"],
              cloze: {
                target: "insurance",
                distractors: ["protect", "safety", "secure"],
                explain: "Thẻ bảo hiểm y tế gọi là 'insurance card' (hoặc 'health insurance').",
              },
            },
            {
              en: "Please fill out this intake form while you wait.",
              vi: "Vui lòng điền phiếu tiếp nhận này trong lúc chờ nhé.",
              ipa: "/pliːz fɪl aʊt ðɪs ˈɪnteɪk fɔːrm waɪl juː weɪt/",
              pronunciationTip: "Nối 'fill_out' (/fɪl-aʊt/) và đọc rõ âm cuối /t/ ở 'wait'.",
              register: "polite",
              chunks: ["Please fill out", "this intake form", "while you wait."],
              cloze: {
                target: "fill out",
                distractors: ["write up", "make in", "put down"],
                explain: "Điền vào mẫu đơn dùng cụm động từ chuẩn 'fill out' (hoặc 'fill in').",
              },
              vietlish: {
                wrong: "Please write full this paper when waiting.",
                why: "Điền biểu mẫu dùng 'fill out a form', không dịch thẳng là 'write full'.",
              },
            },
            {
              en: "The doctor will be with you in about ten minutes.",
              vi: "Bác sĩ sẽ khám cho bạn trong khoảng mười phút nữa.",
              ipa: "/ðə ˈdɒktər wɪl biː wɪð juː ɪn əˈbaʊt ten ˈmɪnɪts/",
              pronunciationTip:
                "Đọc 'minutes' là /ˈmɪnɪts/ (không đọc là 'mai-nút') và bật rõ /s/ cuối.",
              register: "polite",
              chunks: ["The doctor will be with you", "in about", "ten minutes."],
              cloze: {
                target: "be with you",
                distractors: ["come to you", "meet with you", "stay for you"],
                explain:
                  "'The doctor will be with you shortly / in 10 minutes' là câu trấn an cực chuyên nghiệp.",
              },
            },
          ],
          dialogue: {
            context: "Bệnh nhân người nước ngoài đến quầy lễ tân phòng khám quốc tế.",
            speakers: { A: "Bệnh nhân", B: "Điều dưỡng / Lễ tân" },
            you: "B",
            gist: {
              q: "Bệnh nhân cần làm gì trong lúc chờ gặp bác sĩ?",
              options: [
                "Đi chụp X-quang ngay lập tức",
                "Đưa giấy tờ tùy thân, thẻ bảo hiểm và điền phiếu tiếp nhận",
                "Quay lại vào ngày hôm sau vì phòng khám hết lịch",
              ],
              answer: 1,
            },
            lines: [
              [
                "A",
                "Hi, I booked a check-up for 10 a.m.",
                "Chào bạn, tôi có đặt lịch khám lúc 10 giờ sáng.",
              ],
              [
                "B",
                "Good morning. Do you have an appointment under your full name? Could I see your ID and insurance card, please?",
                "Chào buổi sáng. Bạn đặt lịch dưới tên đầy đủ nào ạ? Cho mình xem giấy tờ tùy thân và thẻ bảo hiểm nhé.",
              ],
              [
                "A",
                "Sure, here is my passport and insurance.",
                "Vâng, hộ chiếu và bảo hiểm của tôi đây.",
              ],
              [
                "B",
                "Thank you. What brings you to the clinic today?",
                "Cảm ơn bạn. Hôm nay bạn đến phòng khám vì vấn đề gì ạ?",
              ],
              [
                "A",
                "I've had a sore throat and a mild fever since yesterday.",
                "Tôi bị đau họng và sốt nhẹ từ hôm qua.",
              ],
              [
                "B",
                "Got it. Please fill out this intake form while you wait. The doctor will be with you in about ten minutes.",
                "Mình đã ghi nhận. Bạn vui lòng điền phiếu tiếp nhận này trong lúc chờ, bác sĩ sẽ khám trong khoảng 10 phút nữa nhé.",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 3,
                distractors: [
                  {
                    text: "Why you come hospital today?",
                    whyWrong:
                      "Nghe cụt và thiếu trợ động từ; hãy hỏi lịch sự 'What brings you to the clinic today?'.",
                  },
                  {
                    text: "Please take two tablets after meals.",
                    whyWrong: "Lễ tân chưa hỏi triệu chứng và chưa khám, không thể dặn uống thuốc.",
                  },
                ],
              },
              {
                lineIndex: 5,
                distractors: [
                  {
                    text: "Write full this paper and sit there.",
                    whyWrong:
                      "Lỗi Vietlish 'write full' và giọng mệnh lệnh; dùng 'Please fill out this intake form'.",
                  },
                  {
                    text: "Do you have an appointment today?",
                    whyWrong: "Bệnh nhân đã xác nhận lịch hẹn từ đầu rồi.",
                  },
                ],
              },
            ],
          },
          tip: "Trong phòng khám quốc tế, câu 'What brings you in today?' thân thiện và tự nhiên hơn nhiều so với 'What is your problem?'.",
          aiMission: {
            scenario:
              "Sona là bệnh nhân người nước ngoài lần đầu tới phòng khám của bạn; bạn đóng vai lễ tân/điều dưỡng tiếp đón.",
            checklist: [
              "Hỏi lịch hẹn & mượn giấy tờ/thẻ bảo hiểm lịch sự",
              "Hỏi lý do khám dùng 'What brings you to the clinic today?'",
              "Hướng dẫn điền phiếu ('fill out this intake form') và báo thời gian chờ",
            ],
            openingEn: "Hi there, I'm not feeling very well today. Can I see a doctor?",
            openingVi:
              "Chào bạn, hôm nay tôi thấy trong người không khỏe lắm. Tôi có thể gặp bác sĩ được không?",
          },
        },
        {
          id: "health-u1-l2",
          kind: "standard",
          title: "Asking about symptoms & pain",
          titleVi: "Hỏi triệu chứng & mức độ đau",
          goal: "Hỏi rõ triệu chứng bắt đầu từ bao giờ, đau ở đâu và đánh giá thang điểm đau 1–10.",
          level: "A2",
          minutes: 10,
          grammarId: "present-perfect",
          microGrammar: {
            title: "Dùng Present Perfect để hỏi triệu chứng kéo dài",
            rule: "Triệu chứng bắt đầu trong quá khứ và vẫn đang tiếp diễn dùng 'How long have you had…?' (không dùng 'How long do you have…?').",
            example: "How long have you had this headache? — For about three days.",
          },
          phrases: [
            {
              en: "How long have you had these symptoms?",
              vi: "Bạn bị những triệu chứng này bao lâu rồi?",
              ipa: "/haʊ lɒŋ hæv juː hæd ðiːz ˈsɪmptəmz/",
              pronunciationTip: "Đọc rõ âm /z/ ở 'these' và 'symptoms' (/ˈsɪmptəmz/).",
              register: "polite",
              chunks: ["How long", "have you had", "these symptoms?"],
              cloze: {
                target: "have you had",
                distractors: ["do you have", "are you having", "did you has"],
                explain:
                  "Hỏi khoảng thời gian kéo dài tới hiện tại luôn dùng Hiện tại hoàn thành 'How long have you had…?'",
              },
              vietlish: {
                wrong: "How long do you have this sick?",
                why: "Phải dùng thì hiện tại hoàn thành 'have you had' và danh từ 'symptoms / illness', không dùng tính từ 'sick' đứng sau 'this'.",
              },
              pattern: {
                template: "How long have you had [symptom]?",
                examples: [
                  "How long have you had this cough?",
                  "How long have you had a stomachache?",
                ],
              },
            },
            {
              en: "On a scale of one to ten, how bad is the pain?",
              vi: "Trên thang điểm từ một đến mười, cơn đau nặng cỡ nào?",
              ipa: "/ɒn ə skeɪl əv wʌn tə ten haʊ bæd ɪz ðə peɪn/",
              pronunciationTip:
                "Nhấn vào 'SCALE' và 'BAD'; giữ nhịp đều, rõ chữ để bệnh nhân dễ đánh giá.",
              register: "polite",
              chunks: ["On a scale of", "one to ten,", "how bad is the pain?"],
              cloze: {
                target: "scale",
                distractors: ["score", "meter", "grade"],
                explain: "Thang điểm đau chuẩn y khoa: 'On a scale of 1 to 10'.",
              },
            },
            {
              en: "Is the pain sharp, dull, or throbbing?",
              vi: "Cơn đau nhói, âm ỉ hay giật từng cơn?",
              ipa: "/ɪz ðə peɪn ʃɑːrp dʌl ɔːr ˈθrɒbɪŋ/",
              pronunciationTip:
                "Lên giọng nhẹ sau 'sharp ↗', 'dull ↗' và xuống giọng ở 'throbbing ↘'.",
              register: "neutral",
              chunks: ["Is the pain", "sharp, dull,", "or throbbing?"],
              cloze: {
                target: "throbbing",
                distractors: ["jumping", "running", "hitting"],
                explain:
                  "'sharp' (đau nhói), 'dull' (đau âm ỉ), 'throbbing' (đau nhức giật từng nhịp).",
              },
            },
            {
              en: "Have you noticed any fever, nausea, or dizziness?",
              vi: "Bạn có thấy sốt, buồn nôn hay chóng mặt không?",
              ipa: "/hæv juː ˈnoʊtɪst ˈeni ˈfiːvər ˈnɔːziə ɔːr ˈdɪzinəs/",
              pronunciationTip:
                "Đọc 'nausea' là /ˈnɔːziə/ (buồn nôn) và 'dizziness' nhấn âm 1 /ˈdɪzinəs/.",
              register: "polite",
              chunks: ["Have you noticed", "any fever, nausea,", "or dizziness?"],
              cloze: {
                target: "dizziness",
                distractors: ["spinning", "falling", "sleepiness"],
                explain: "Chóng mặt là danh từ 'dizziness' (tính từ: 'dizzy').",
              },
            },
            {
              en: "Does anything make it better or worse?",
              vi: "Có điều gì làm cơn đau đỡ hơn hoặc nặng hơn không?",
              ipa: "/dʌz ˈeniθɪŋ meɪk ɪt ˈbetər ɔːr wɜːrs/",
              pronunciationTip: "Đọc cong lưỡi /ɜːr/ ở 'worse' (/wɜːrs/) và bật rõ /s/ cuối.",
              register: "neutral",
              chunks: ["Does anything", "make it better", "or worse?"],
              cloze: {
                target: "worse",
                distractors: ["more bad", "badder", "worst"],
                explain: "So sánh hơn của 'bad' là 'worse', tuyệt đối không nói 'more bad'.",
              },
            },
          ],
          dialogue: {
            context: "Bác sĩ khai thác cơn đau bụng và các triệu chứng đi kèm của bệnh nhân.",
            speakers: { A: "Bác sĩ", B: "Bệnh nhân" },
            you: "A",
            gist: {
              q: "Cơn đau của bệnh nhân có đặc điểm gì?",
              options: [
                "Đau nhẹ mức 2/10 và không có triệu chứng kèm theo",
                "Đau âm ỉ mức 6/10 từ tối qua, nặng hơn sau khi ăn và có hơi buồn nôn",
                "Đau đầu dữ dội mức 10/10 suốt một tháng",
              ],
              answer: 1,
            },
            lines: [
              [
                "A",
                "How long have you had these symptoms?",
                "Bạn bị những triệu chứng này bao lâu rồi?",
              ],
              [
                "B",
                "My stomach started hurting last night after dinner.",
                "Bụng tôi bắt đầu đau từ tối qua sau bữa tối.",
              ],
              [
                "A",
                "On a scale of one to ten, how bad is the pain? Is it sharp, dull, or throbbing?",
                "Trên thang 1 đến 10 cơn đau nặng cỡ nào? Đau nhói, âm ỉ hay giật từng cơn?",
              ],
              [
                "B",
                "Around a six. It's mostly a dull ache right here.",
                "Cỡ khoảng 6. Chủ yếu là đau âm ỉ ngay chỗ này.",
              ],
              [
                "A",
                "Have you noticed any fever, nausea, or dizziness? And does anything make it worse?",
                "Bạn có sốt, buồn nôn hay chóng mặt không? Có gì làm nó nặng hơn không?",
              ],
              [
                "B",
                "A little nausea, and it gets worse right after I eat.",
                "Hơi buồn nôn một chút, và đau hơn ngay sau khi ăn.",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 0,
                distractors: [
                  {
                    text: "How long do you have this sick?",
                    whyWrong:
                      "Sai thì và sai từ loại; dùng 'How long have you had these symptoms?'.",
                  },
                  {
                    text: "Please pay at the front desk.",
                    whyWrong: "Chưa hỏi triệu chứng để khám bệnh.",
                  },
                ],
              },
              {
                lineIndex: 4,
                distractors: [
                  {
                    text: "Does anything make it more bad?",
                    whyWrong: "Không nói 'more bad' — dạng so sánh hơn chuẩn là 'worse'.",
                  },
                  {
                    text: "Good morning, do you have an appointment?",
                    whyWrong:
                      "Đang trong quá trình hỏi triệu chứng, không phải khâu tiếp nhận ban đầu.",
                  },
                ],
              },
            ],
          },
          tip: "Bộ 4 câu hỏi y khoa quốc tế (OPQRST rút gọn): How long → Where → Scale 1–10 → Better or worse giúp khai thác bệnh sử cực bài bản chỉ trong 1 phút.",
          aiMission: {
            scenario:
              "Sona là bệnh nhân bị đau đầu và sốt; bạn đóng vai bác sĩ khai thác đầy đủ triệu chứng.",
            checklist: [
              "Hỏi thời gian kéo dài dùng 'How long have you had…?'",
              "Đánh giá mức độ đau bằng thang 1–10 ('On a scale of one to ten')",
              "Hỏi thêm triệu chứng kèm theo (fever, nausea, dizziness)",
            ],
            openingEn: "Doctor, I've been feeling awful with a really bad headache.",
            openingVi: "Bác sĩ ơi, tôi thấy rất mệt và đau đầu dữ dội lắm.",
          },
        },
        {
          id: "health-u1-l3",
          kind: "standard",
          title: "Allergies & medical history",
          titleVi: "Kiểm tra dị ứng & tiền sử bệnh",
          goal: "Hỏi chắc chắn về dị ứng thuốc, bệnh nền và các thuốc đang dùng trước khi kê đơn.",
          level: "B1",
          minutes: 10,
          grammarId: "articles-a-an-the",
          microGrammar: {
            title: "Cụm chuẩn 'be allergic to' & 'be on medication'",
            rule: "Luôn đi với giới từ 'to' ('allergic to penicillin'). Khi hỏi có đang dùng thuốc hằng ngày không, người bản xứ nói 'Are you currently taking / on any medication?'.",
            example: "Are you allergic to any medications? — Yes, I'm allergic to penicillin.",
          },
          phrases: [
            {
              en: "Are you allergic to any medications or foods?",
              vi: "Bạn có bị dị ứng với loại thuốc hay thực phẩm nào không?",
              ipa: "/ɑːr juː əˈlɜːrdʒɪk tə ˈeni ˌmedɪˈkeɪʃənz ɔːr fuːdz/",
              pronunciationTip:
                "Nhấn âm 2 'al-LER-gic' (/əˈlɜːrdʒɪk/) và đọc rõ /z/ cuối 'medications'.",
              register: "polite",
              chunks: ["Are you allergic to", "any medications", "or foods?"],
              cloze: {
                target: "allergic to",
                distractors: ["allergy with", "allergic with", "allergy for"],
                explain: "Cụm cố định: 'be allergic to + danh từ' (dị ứng với cái gì).",
              },
              vietlish: {
                wrong: "Do you allergy with any medicine?",
                why: "'allergy' là danh từ nên phải dùng 'have an allergy to' hoặc tính từ 'Are you allergic to…?'.",
              },
              pattern: {
                template: "Are you allergic to [substance]?",
                examples: [
                  "Are you allergic to penicillin or aspirin?",
                  "Are you allergic to seafood or peanuts?",
                ],
              },
            },
            {
              en: "Are you currently taking any prescription drugs?",
              vi: "Hiện tại bạn có đang dùng loại thuốc kê đơn nào không?",
              ipa: "/ɑːr juː ˈkɜːrəntli ˈteɪkɪŋ ˈeni prɪˈskrɪpʃən drʌɡz/",
              pronunciationTip:
                "Nhấn âm 2 'pre-SCRIP-tion' và nhớ động từ dùng thuốc là 'take' (không phải 'eat').",
              register: "formal",
              chunks: ["Are you currently taking", "any prescription", "drugs?"],
              cloze: {
                target: "taking",
                distractors: ["eating", "drinking", "having on"],
                explain:
                  "Uống thuốc trong tiếng Anh luôn dùng 'take medicine / medication', không dùng 'eat/drink'.",
              },
              vietlish: {
                wrong: "Are you eating any medicine now?",
                why: "Người Việt hay dịch 'uống/ăn thuốc' thành 'eat/drink medicine'; chuẩn bản xứ là 'take medication'.",
              },
            },
            {
              en: "Do you have any chronic conditions like asthma or diabetes?",
              vi: "Bạn có bệnh nền mạn tính nào như hen suyễn hay tiểu đường không?",
              ipa: "/duː juː hæv ˈeni ˈkrɒnɪk kənˈdɪʃənz laɪk ˈæzmə ɔːr ˌdaɪəˈbiːtiːz/",
              pronunciationTip:
                "Chữ 'th' trong 'asthma' câm → đọc /ˈæzmə/; 'diabetes' đọc /ˌdaɪəˈbiːtiːz/.",
              register: "formal",
              chunks: ["Do you have", "any chronic conditions", "like asthma or diabetes?"],
              cloze: {
                target: "chronic",
                distractors: ["long", "heavy", "old"],
                explain: "Bệnh mạn tính dùng thuật ngữ chuẩn 'chronic condition'.",
              },
            },
            {
              en: "Have you ever had surgery or been hospitalized?",
              vi: "Bạn đã từng phẫu thuật hoặc phải nhập viện bao giờ chưa?",
              ipa: "/hæv juː ˈevər hæd ˈsɜːrdʒəri ɔːr biːn ˈhɒspɪtəlaɪzd/",
              pronunciationTip:
                "Nhấn âm 1 'SUR-gery' (/ˈsɜːrdʒəri/) và bật rõ /d/ cuối 'hospitalized'.",
              register: "polite",
              chunks: ["Have you ever", "had surgery", "or been hospitalized?"],
              cloze: {
                target: "hospitalized",
                distractors: ["hospitaled", "sick in bed", "clinic stayed"],
                explain: "Nhập viện dùng dạng bị động chuẩn 'be hospitalized'.",
              },
            },
            {
              en: "I'll make a note of that in your medical chart.",
              vi: "Tôi sẽ ghi chú thông tin đó vào hồ sơ bệnh án của bạn.",
              ipa: "/aɪl meɪk ə noʊt əv ðæt ɪn jʊr ˈmedɪkəl tʃɑːrt/",
              pronunciationTip: "Nối 'make_a_note_of' mượt mà và bật nhẹ /t/ cuối 'chart'.",
              register: "polite",
              chunks: ["I'll make a note of that", "in your", "medical chart."],
              cloze: {
                target: "make a note of",
                distractors: ["do a note for", "write a paper of", "put a line to"],
                explain: "'make a note of something' = ghi chú cẩn thận lại thông tin quan trọng.",
              },
            },
          ],
          dialogue: {
            context:
              "Điều dưỡng kiểm tra tiền sử dị ứng và thuốc đang dùng trước khi bác sĩ kê toa.",
            speakers: { A: "Điều dưỡng", B: "Bệnh nhân" },
            you: "A",
            gist: {
              q: "Thông tin quan trọng nào cần ghi ngay vào hồ sơ bệnh án của bệnh nhân?",
              options: [
                "Bệnh nhân không bị dị ứng bất kỳ loại thuốc nào",
                "Bệnh nhân bị dị ứng penicillin và đang uống thuốc huyết áp hằng ngày",
                "Bệnh nhân vừa phẫu thuật tuần trước",
              ],
              answer: 1,
            },
            lines: [
              [
                "A",
                "Before we prescribe anything, are you allergic to any medications or foods?",
                "Trước khi kê đơn, bạn có bị dị ứng thuốc hay thực phẩm nào không?",
              ],
              [
                "B",
                "Yes, I'm allergic to penicillin — it gives me a rash.",
                "Có, tôi dị ứng penicillin — uống vào là nổi mẩn đỏ.",
              ],
              [
                "A",
                "Thank you for letting me know. I'll make a note of that in your medical chart. Are you currently taking any prescription drugs?",
                "Cảm ơn bạn đã báo. Tôi sẽ ghi chú ngay vào bệnh án. Hiện bạn có đang uống thuốc kê đơn nào không?",
              ],
              [
                "B",
                "Just a daily pill for high blood pressure.",
                "Chỉ uống một viên thuốc huyết áp mỗi ngày thôi.",
              ],
              [
                "A",
                "Got it. Do you have any other chronic conditions, or have you ever had surgery?",
                "Tôi rõ rồi. Bạn có bệnh nền nào khác hoặc từng phẫu thuật chưa?",
              ],
              [
                "B",
                "No other conditions, and no surgeries so far.",
                "Không có bệnh nền nào khác và cũng chưa từng mổ.",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 0,
                distractors: [
                  {
                    text: "Do you allergy with any medicine?",
                    whyWrong:
                      "Sai cấu trúc — dùng tính từ 'Are you allergic to…?' thay cho 'Do you allergy with'.",
                  },
                  {
                    text: "Please take one pill after dinner.",
                    whyWrong: "Tuyệt đối phải hỏi dị ứng trước khi dặn uống thuốc!",
                  },
                ],
              },
              {
                lineIndex: 2,
                distractors: [
                  {
                    text: "Are you eating any medicine now?",
                    whyWrong:
                      "Lỗi Vietlish 'eat medicine' — tiếng Anh luôn dùng 'take medication / prescription drugs'.",
                  },
                  {
                    text: "Is the pain sharp or dull?",
                    whyWrong: "Cần xác nhận ghi chú dị ứng và hỏi thuốc bệnh nhân đang dùng.",
                  },
                ],
              },
            ],
          },
          tip: "Luôn nhắc lại rõ tên thuốc bệnh nhân dị ứng ('penicillin') khi ghi hồ sơ để xác nhận an toàn 2 lớp theo chuẩn bệnh viện quốc tế.",
          aiMission: {
            scenario:
              "Sona là bệnh nhân cần kê kháng sinh; bạn đóng vai điều dưỡng kiểm tra dị ứng và tiền sử bệnh.",
            checklist: [
              "Hỏi dị ứng dùng 'Are you allergic to…?'",
              "Hỏi thuốc đang dùng ('currently taking any prescription drugs')",
              "Xác nhận ghi vào hồ sơ ('make a note of that in your medical chart')",
            ],
            openingEn:
              "Hi nurse, the doctor said I might need antibiotics. What do you need to check first?",
            openingVi:
              "Chào điều dưỡng, bác sĩ bảo có thể tôi cần dùng kháng sinh. Bạn cần kiểm tra gì trước vậy?",
          },
        },
      ],
    },
    {
      id: "health-u2",
      title: "Thăm khám, Kê đơn & Dặn dò an toàn",
      desc: "Hướng dẫn nhẹ nhàng khi khám, dặn liều thuốc chuẩn xác và xử lý tình huống khẩn cấp.",
      lessons: [
        {
          id: "health-u2-l1",
          kind: "standard",
          title: "During the physical exam",
          titleVi: "Hướng dẫn trong lúc thăm khám",
          goal: "Hướng dẫn bệnh nhân hít thở, đo sinh hiệu và trấn an khi lấy mẫu xét nghiệm.",
          level: "A2",
          minutes: 10,
          grammarId: "modal-verbs",
          microGrammar: {
            title: "Dùng 'I'm going to…' để báo trước mọi thao tác y tế",
            rule: "Nguyên tắc vàng giao tiếp lâm sàng: luôn báo trước cho bệnh nhân trước khi chạm vào họ bằng 'I'm going to check your…' hoặc 'You'll feel a small pinch'.",
            example: "I'm going to listen to your lungs now. Please take a deep breath in.",
          },
          phrases: [
            {
              en: "I'm going to check your blood pressure and temperature.",
              vi: "Tôi sẽ đo huyết áp và thân nhiệt cho bạn nhé.",
              ipa: "/aɪm ˈɡoʊɪŋ tə tʃek jʊr blʌd ˈpreʃər ænd ˈtemprətʃər/",
              pronunciationTip:
                "Đọc 'blood' là /blʌd/ (không đọc /bluːd/) và 'temperature' 3 âm tiết /ˈtemprətʃər/.",
              register: "polite",
              chunks: ["I'm going to check", "your blood pressure", "and temperature."],
              cloze: {
                target: "blood pressure",
                distractors: ["blood push", "heart force", "blood weight"],
                explain: "Huyết áp trong tiếng Anh là 'blood pressure'.",
              },
            },
            {
              en: "Please roll up your sleeve and relax your arm.",
              vi: "Bạn vui lòng xắn tay áo lên và thả lỏng cánh tay nhé.",
              ipa: "/pliːz roʊl ʌp jʊr sliːv ænd rɪˈlæks jʊr ɑːrm/",
              pronunciationTip: "Nối 'roll_up' (/roʊl-ʌp/) và kéo dài nguyên âm /iː/ ở 'sleeve'.",
              register: "polite",
              chunks: ["Please roll up", "your sleeve", "and relax your arm."],
              cloze: {
                target: "roll up",
                distractors: ["pull down", "turn off", "put up"],
                explain: "Xắn tay áo lên dùng cụm động từ 'roll up your sleeve'.",
              },
            },
            {
              en: "Take a deep breath in, hold it, and breathe out slowly.",
              vi: "Hít một hơi thật sâu, nín lại một chút rồi thở ra từ từ nhé.",
              ipa: "/teɪk ə diːp breθ ɪn hoʊld ɪt ænd briːð aʊt ˈsloʊli/",
              pronunciationTip:
                "Phân biệt danh từ 'breath' (/breθ/, âm vô thanh) và động từ 'breathe' (/briːð/, âm hữu thanh).",
              register: "polite",
              chunks: ["Take a deep breath in,", "hold it,", "and breathe out slowly."],
              cloze: {
                target: "breathe out",
                distractors: ["breath out", "blow away", "air out"],
                explain:
                  "Động từ thở ra là 'breathe out' (có chữ -e ở cuối), còn 'breath' là danh từ hơi thở.",
              },
              vietlish: {
                wrong: "Please breath deeply and open mouth.",
                why: "'breath' là danh từ — muốn nói động từ hãy dùng 'breathe deeply' hoặc 'take a deep breath'.",
              },
            },
            {
              en: "You'll feel a quick pinch, and then it's all done.",
              vi: "Bạn sẽ thấy nhói nhẹ một giây thôi rồi xong ngay.",
              ipa: "/juːl fiːl ə kwɪk pɪntʃ ænd ðen ɪts ɔːl dʌn/",
              pronunciationTip: "Đọc nhẹ nhàng, kéo êm âm /tʃ/ ở 'pinch' để trấn an bệnh nhân.",
              register: "casual",
              chunks: ["You'll feel", "a quick pinch,", "and then it's all done."],
              cloze: {
                target: "pinch",
                distractors: ["cut", "hit", "punch"],
                explain:
                  "Trước khi tiêm/lấy máu, y tá luôn nói 'a quick pinch' (nhói nhẹ như kiến cắn) thay vì nói 'pain'.",
              },
            },
            {
              en: "Your vital signs look completely normal.",
              vi: "Các chỉ số sinh hiệu của bạn hoàn toàn bình thường.",
              ipa: "/jʊr ˈvaɪtəl saɪnz lʊk kəmˈpliːtli ˈnɔːrməl/",
              pronunciationTip: "Chữ 'g' trong 'signs' câm → đọc /saɪnz/; nhấn âm 1 'VI-tal'.",
              register: "polite",
              chunks: ["Your vital signs", "look completely", "normal."],
              cloze: {
                target: "vital signs",
                distractors: ["life numbers", "body points", "health marks"],
                explain:
                  "Các chỉ số sinh tồn (mạch, nhiệt độ, huyết áp, nhịp thở) gọi chung là 'vital signs'.",
              },
            },
          ],
          dialogue: {
            context: "Điều dưỡng đo sinh hiệu và nghe phổi cho bệnh nhân trong phòng khám.",
            speakers: { A: "Điều dưỡng", B: "Bệnh nhân" },
            you: "A",
            gist: {
              q: "Kết quả kiểm tra sinh hiệu của bệnh nhân thế nào?",
              options: [
                "Huyết áp tăng rất cao cần nhập viện ngay",
                "Các chỉ số sinh hiệu đều hoàn toàn bình thường",
                "Bệnh nhân từ chối đo huyết áp",
              ],
              answer: 1,
            },
            lines: [
              [
                "A",
                "I'm going to check your blood pressure and temperature first. Please roll up your sleeve and relax your arm.",
                "Tôi sẽ đo huyết áp và thân nhiệt trước nhé. Bạn vui lòng xắn tay áo và thả lỏng cánh tay.",
              ],
              ["B", "Sure, is this high enough?", "Vâng, xắn cỡ này đủ chưa ạ?"],
              [
                "A",
                "Perfect. Now I'll listen to your chest — take a deep breath in, hold it, and breathe out slowly.",
                "Chuẩn rồi. Giờ tôi sẽ nghe phổi — bạn hít sâu vào, giữ nhẹ rồi thở ra từ từ nhé.",
              ],
              ["B", "Okay… how does everything look?", "Vâng… mọi thứ thế nào ạ?"],
              [
                "A",
                "Your vital signs look completely normal. We just need a quick blood test — you'll feel a quick pinch, and then it's all done.",
                "Chỉ số sinh hiệu của bạn hoàn toàn bình thường. Mình chỉ cần lấy chút máu xét nghiệm — nhói nhẹ một giây là xong ngay nhé.",
              ],
              [
                "B",
                "That's a relief, thank you for being so gentle.",
                "Nhẹ nhõm quá, cảm ơn bạn đã rất nhẹ nhàng.",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 2,
                distractors: [
                  {
                    text: "Please breath deeply now.",
                    whyWrong:
                      "Sai chính tả/phát âm: động từ phải là 'breathe' (/briːð/), hoặc dùng 'take a deep breath'.",
                  },
                  {
                    text: "Are you allergic to any foods?",
                    whyWrong: "Đang hướng dẫn thao tác nghe phổi, không phải hỏi tiền sử dị ứng.",
                  },
                ],
              },
              {
                lineIndex: 4,
                distractors: [
                  {
                    text: "Your life numbers are fine, now big pain needle.",
                    whyWrong:
                      "Tránh dùng 'big pain'; hãy nói chuyên nghiệp 'vital signs' và 'a quick pinch'.",
                  },
                  {
                    text: "Please roll up your sleeve.",
                    whyWrong: "Bệnh nhân đang hỏi kết quả kiểm tra vừa rồi.",
                  },
                ],
              },
            ],
          },
          tip: "Tránh dùng từ 'pain' hay 'hurt' trước khi tiêm — cụm 'a quick pinch' giúp giảm cảm giác lo âu của bệnh nhân rõ rệt.",
          aiMission: {
            scenario:
              "Sona là bệnh nhân hơi sợ kim tiêm; bạn đóng vai điều dưỡng đo sinh hiệu và hướng dẫn lấy máu nhẹ nhàng.",
            checklist: [
              "Báo trước thao tác đo huyết áp & xắn tay áo ('roll up your sleeve')",
              "Hướng dẫn hít thở sâu ('take a deep breath in… breathe out slowly')",
              "Trấn an trước khi lấy máu ('feel a quick pinch') và báo sinh hiệu bình thường",
            ],
            openingEn:
              "Hi, I'm a little nervous about medical exams and needles. What are we doing first?",
            openingVi:
              "Chào bạn, tôi hơi hồi hộp khi đi khám và sợ kim tiêm lắm. Mình làm gì trước vậy?",
          },
        },
        {
          id: "health-u2-l2",
          kind: "standard",
          title: "Explaining prescriptions & dosing",
          titleVi: "Hướng dẫn đơn thuốc & cách uống",
          goal: "Giải thích rõ liều dùng, thời điểm uống, tác dụng phụ và yêu cầu uống đủ liệu trình.",
          level: "B1",
          minutes: 10,
          grammarId: "countable-uncountable",
          microGrammar: {
            title: "Công thức dặn liều thuốc chuẩn dược sĩ quốc tế",
            rule: "Luôn nêu đủ 4 ý theo thứ tự: (1) Số viên ('Take one tablet') → (2) Tần suất ('twice a day') → (3) Thời điểm ('after meals') → (4) Thời gian ('for five days').",
            example: "Take one tablet twice a day after meals for five days.",
          },
          phrases: [
            {
              en: "Take one tablet twice a day after meals.",
              vi: "Uống một viên hai lần mỗi ngày sau bữa ăn.",
              ipa: "/teɪk wʌn ˈtæblət twaɪs ə deɪ ˈæftər miːlz/",
              pronunciationTip: "Đọc rõ âm /s/ ở 'twice' (/twaɪs/) và âm /z/ cuối 'meals'.",
              register: "polite",
              chunks: ["Take one tablet", "twice a day", "after meals."],
              cloze: {
                target: "twice a day",
                distractors: ["two time a day", "double a day", "second a day"],
                explain:
                  "2 lần mỗi ngày dùng 'twice a day' (1 lần: 'once a day'; 3 lần: 'three times a day').",
              },
              vietlish: {
                wrong: "Drink one medicine two time per day after eat.",
                why: "Phải dùng 'Take one tablet twice a day after meals' — tránh 'drink medicine' và 'two time'.",
              },
              pattern: {
                template: "Take [number] tablet(s) [frequency] [before/after meals].",
                examples: [
                  "Take two capsules once a day before breakfast.",
                  "Take one tablet three times a day after meals.",
                ],
              },
            },
            {
              en: "Be sure to finish the entire course of antibiotics.",
              vi: "Nhớ uống hết toàn bộ liệu trình kháng sinh nhé.",
              ipa: "/biː ʃʊr tə ˈfɪnɪʃ ði ɪnˈtaɪər kɔːrs əv ˌæntibaɪˈɒtɪks/",
              pronunciationTip: "Đọc 'course' là /kɔːrs/ và nhấn 'OT' trong 'anti-bi-OT-ics'.",
              register: "polite",
              chunks: ["Be sure to finish", "the entire course", "of antibiotics."],
              cloze: {
                target: "course",
                distractors: ["class", "line", "box"],
                explain: "Liệu trình thuốc gọi chuẩn là 'a course of antibiotics'.",
              },
            },
            {
              en: "This medication may cause mild drowsiness.",
              vi: "Thuốc này có thể gây buồn ngủ nhẹ.",
              ipa: "/ðɪs ˌmedɪˈkeɪʃən meɪ kɔːz maɪld ˈdraʊzinəs/",
              pronunciationTip: "Nhấn âm 1 'DROW-siness' (/ˈdraʊzinəs/) và đọc rõ /d/ cuối 'mild'.",
              register: "formal",
              chunks: ["This medication", "may cause", "mild drowsiness."],
              cloze: {
                target: "drowsiness",
                distractors: ["sleeping", "tired", "nap"],
                explain:
                  "Cảnh báo y khoa chuẩn cho tác dụng phụ buồn ngủ là 'cause drowsiness' (tính từ: 'drowsy').",
              },
            },
            {
              en: "Avoid alcohol and heavy machinery while taking this.",
              vi: "Tránh uống rượu bia và vận hành máy móc nặng khi đang dùng thuốc này.",
              ipa: "/əˈvɔɪd ˈælkəhɒl ænd ˈhevi məˈʃiːnəri waɪl ˈteɪkɪŋ ðɪs/",
              pronunciationTip: "Nhấn âm 2 'a-VOID' và 'ma-CHI-nery' (/məˈʃiːnəri/).",
              register: "formal",
              chunks: ["Avoid alcohol", "and heavy machinery", "while taking this."],
              cloze: {
                target: "Avoid",
                distractors: ["Don't", "Stop to", "Skip"],
                explain:
                  "Sau 'Avoid' đi trực tiếp với danh từ hoặc V-ing ('Avoid alcohol / driving').",
              },
            },
            {
              en: "Store the syrup in a cool, dry place away from sunlight.",
              vi: "Bảo quản si-rô ở nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp.",
              ipa: "/stɔːr ðə ˈsɪrəp ɪn ə kuːl draɪ pleɪs əˈweɪ frɒm ˈsʌnlaɪt/",
              pronunciationTip: "Đọc 'syrup' là /ˈsɪrəp/ và bật rõ /s/ ở 'place'.",
              register: "polite",
              chunks: ["Store the syrup", "in a cool, dry place", "away from sunlight."],
              cloze: {
                target: "Store",
                distractors: ["Put on", "Save up", "Hold"],
                explain:
                  "Hướng dẫn bảo quản thuốc dùng động từ chuẩn 'Store in a cool, dry place'.",
              },
            },
          ],
          dialogue: {
            context: "Dược sĩ giải thích chi tiết đơn thuốc cho bệnh nhân tại quầy thuốc.",
            speakers: { A: "Bệnh nhân", B: "Dược sĩ" },
            you: "B",
            gist: {
              q: "Dược sĩ lưu ý bệnh nhân điều gì quan trọng nhất khi dùng thuốc?",
              options: [
                "Ngừng thuốc ngay khi thấy đỡ hơn sau 1 ngày",
                "Uống 1 viên 2 lần/ngày sau ăn, uống hết liệu trình và tránh lái xe/rượu bia do thuốc gây buồn ngủ nhẹ",
                "Uống thuốc lúc bụng đói trước khi chạy bộ",
              ],
              answer: 1,
            },
            lines: [
              [
                "A",
                "Hi, could you explain how to take these prescriptions?",
                "Chào bạn, bạn giải thích giúp tôi cách uống các thuốc này nhé?",
              ],
              [
                "B",
                "Of course. Take one tablet twice a day after meals, and be sure to finish the entire course of antibiotics.",
                "Tất nhiên rồi. Bạn uống một viên hai lần mỗi ngày sau bữa ăn và nhớ uống hết trọn liệu trình kháng sinh nhé.",
              ],
              [
                "A",
                "Even if I feel completely fine after three days?",
                "Kể cả khi tôi thấy khỏe hẳn sau ba ngày sao?",
              ],
              [
                "B",
                "Yes, stopping early can make the infection come back. Also, this medication may cause mild drowsiness.",
                "Đúng vậy, ngừng sớm có thể khiến nhiễm trùng quay lại. Ngoài ra thuốc này có thể gây buồn ngủ nhẹ.",
              ],
              [
                "A",
                "Good to know! Is there anything else I should avoid?",
                "May quá! Còn gì khác tôi nên tránh không?",
              ],
              [
                "B",
                "Avoid alcohol and driving if you feel sleepy, and store the bottle in a cool, dry place.",
                "Tránh rượu bia và lái xe nếu thấy buồn ngủ, và bảo quản lọ thuốc ở nơi khô ráo thoáng mát nhé.",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 1,
                distractors: [
                  {
                    text: "Drink one medicine two time per day after eat.",
                    whyWrong:
                      "Lỗi Vietlish nặng — phải dùng 'Take one tablet twice a day after meals'.",
                  },
                  {
                    text: "Your vital signs look completely normal.",
                    whyWrong: "Bệnh nhân đang hỏi cách uống đơn thuốc.",
                  },
                ],
              },
              {
                lineIndex: 5,
                distractors: [
                  {
                    text: "Don't drink wine and save it in cool room.",
                    whyWrong:
                      "Cách dặn chuẩn dược sĩ là 'Avoid alcohol… and store in a cool, dry place'.",
                  },
                  {
                    text: "How long have you had these symptoms?",
                    whyWrong: "Bệnh nhân đang hỏi các lưu ý cần tránh khi uống thuốc.",
                  },
                ],
              },
            ],
          },
          tip: "Nhớ kỹ 3 động từ chuẩn ngành Dược: 'take' (uống thuốc), 'finish the course' (uống đủ liệu trình), 'store' (bảo quản thuốc).",
          aiMission: {
            scenario:
              "Sona là khách nước ngoài mua thuốc theo đơn; bạn là dược sĩ hướng dẫn liều uống và cảnh báo an toàn.",
            checklist: [
              "Nêu rõ liều lượng & thời điểm ('Take one tablet twice a day after meals')",
              "Nhắc uống đủ liệu trình ('finish the entire course')",
              "Cảnh báo tác dụng phụ ('mild drowsiness') và điều cần tránh ('Avoid alcohol')",
            ],
            openingEn:
              "Hi pharmacist, I just got this prescription from the doctor. How should I take it safely?",
            openingVi:
              "Chào dược sĩ, tôi vừa nhận đơn này từ bác sĩ. Tôi nên uống thế nào cho an toàn?",
          },
        },
        {
          id: "health-u2-l3",
          kind: "checkpoint",
          title: "Urgent care & follow-up instructions",
          titleVi: "Thử thách: Cấp cứu & dặn dò tái khám",
          goal: "Trấn an bệnh nhân trong tình huống khẩn, nêu dấu hiệu cảnh báo và hẹn tái khám rõ ràng.",
          level: "B1",
          minutes: 12,
          grammarId: "conditional-2",
          microGrammar: {
            title: "Dặn dấu hiệu cảnh báo an toàn bằng câu điều kiện 'If…'",
            rule: "Luôn kết thúc buổi khám bằng hướng dẫn 'Safety-netting' (dặn dấu hiệu quay lại ngay): 'If your symptoms get worse, seek medical attention immediately.'",
            example: "If you develop shortness of breath, come back to the ER immediately.",
          },
          phrases: [
            {
              en: "Try to stay calm — you're in good hands now.",
              vi: "Hãy cố gắng giữ bình tĩnh — bạn đang được chăm sóc rất tốt rồi.",
              ipa: "/traɪ tə steɪ kɑːm jʊr ɪn ɡʊd hændz naʊ/",
              pronunciationTip:
                "Giữ giọng trầm ấm; không đọc âm /l/ ở 'calm' (/kɑːm/) và bật rõ /z/ ở 'hands'.",
              register: "polite",
              chunks: ["Try to stay calm —", "you're in good hands", "now."],
              cloze: {
                target: "in good hands",
                distractors: ["in safe arms", "in fine fingers", "on good care"],
                explain: "'be in good hands' = đang được chăm sóc bởi người giỏi và đáng tin cậy.",
              },
            },
            {
              en: "Come back immediately if you experience shortness of breath.",
              vi: "Hãy quay lại ngay lập tức nếu bạn cảm thấy khó thở.",
              ipa: "/kʌm bæk ɪˈmiːdiətli ɪf juː ɪkˈspɪriəns ˈʃɔːrtnəs əv breθ/",
              pronunciationTip: "Nhấn âm 2 'im-ME-diately' và đọc rõ âm /θ/ cuối 'breath'.",
              register: "formal",
              chunks: ["Come back immediately", "if you experience", "shortness of breath."],
              cloze: {
                target: "shortness of breath",
                distractors: ["short breathing", "hard breath", "small air"],
                explain:
                  "Thuật ngữ y khoa chuẩn cho triệu chứng khó thở/hụt hơi là 'shortness of breath'.",
              },
              vietlish: {
                wrong: "Come back fast if you hard to breath.",
                why: "Dùng cụm chuẩn 'Come back immediately if you experience shortness of breath'.",
              },
            },
            {
              en: "Get plenty of rest and stay well hydrated.",
              vi: "Hãy nghỉ ngơi thật nhiều và uống đủ nước nhé.",
              ipa: "/ɡet ˈplenti əv rest ænd steɪ wel ˈhaɪdreɪtɪd/",
              pronunciationTip: "Nhấn âm 1 'HY-drated' (/ˈhaɪdreɪtɪd/) và bật rõ /t/ ở 'rest'.",
              register: "polite",
              chunks: ["Get plenty of rest", "and stay well", "hydrated."],
              cloze: {
                target: "hydrated",
                distractors: ["watered", "wet", "drinking"],
                explain:
                  "'stay hydrated' = giữ cơ thể đủ nước (tự nhiên và chuyên nghiệp hơn 'drink many water').",
              },
            },
            {
              en: "We'd like to schedule a follow-up visit in one week.",
              vi: "Chúng tôi muốn đặt lịch tái khám cho bạn sau một tuần.",
              ipa: "/wiːd laɪk tə ˈskedʒuːl ə ˈfɒloʊ ʌp ˈvɪzɪt ɪn wʌn wiːk/",
              pronunciationTip: "Nối 'follow_up' (/ˈfɒloʊ-ʌp/) và đọc rõ /t/ cuối 'visit'.",
              register: "polite",
              chunks: ["We'd like to schedule", "a follow-up visit", "in one week."],
              cloze: {
                target: "follow-up",
                distractors: ["re-check", "again-go", "next-see"],
                explain: "Lịch tái khám gọi chuẩn là 'a follow-up visit / appointment'.",
              },
            },
            {
              en: "Don't hesitate to call our hotline if anything feels off.",
              vi: "Đừng ngần ngại gọi đường dây nóng của chúng tôi nếu thấy bất cứ điều gì bất ổn.",
              ipa: "/doʊnt ˈhezɪteɪt tə kɔːl ˈaʊər ˈhɒtlaɪn ɪf ˈeniθɪŋ fiːlz ɒf/",
              pronunciationTip: "Nhấn âm 1 'HES-itate' (/ˈhezɪteɪt/) và đọc rõ /z/ cuối 'feels'.",
              register: "polite",
              chunks: ["Don't hesitate to call", "our hotline", "if anything feels off."],
              cloze: {
                target: "hesitate",
                distractors: ["afraid", "shy", "wait"],
                explain:
                  "'Don't hesitate to + V' = đừng ngần ngại làm gì — câu dặn dò ấm áp chuẩn dịch vụ.",
              },
            },
          ],
          dialogue: {
            context: "Bác sĩ hoàn tất xử trí cho bệnh nhân sốt cao và dặn dò trước khi về nhà.",
            speakers: { A: "Bác sĩ", B: "Bệnh nhân" },
            you: "A",
            gist: {
              q: "Khi nào bệnh nhân cần quay lại phòng khám ngay lập tức?",
              options: [
                "Sau đúng một tháng kể cả khi đã khỏi hẳn",
                "Ngay khi thấy khó thở hoặc dấu hiệu bất ổn; còn bình thường thì tái khám sau 1 tuần",
                "Không cần quay lại nữa",
              ],
              answer: 1,
            },
            lines: [
              [
                "A",
                "Try to stay calm — you're in good hands now. Your fever is already coming down.",
                "Hãy yên tâm giữ bình tĩnh — bạn đang được chăm sóc tốt rồi. Cơn sốt đang hạ xuống rồi đấy.",
              ],
              [
                "B",
                "Thank you, doctor. Can I go home and recover today?",
                "Cảm ơn bác sĩ. Hôm nay tôi có thể về nhà nghỉ dưỡng không?",
              ],
              [
                "A",
                "Yes. Get plenty of rest and stay well hydrated over the next few days.",
                "Được nhé. Hãy nghỉ ngơi thật nhiều và uống đủ nước trong vài ngày tới.",
              ],
              [
                "B",
                "What warning signs should I watch out for?",
                "Tôi cần để ý những dấu hiệu cảnh báo nào ạ?",
              ],
              [
                "A",
                "Come back immediately if you experience shortness of breath or a high fever. Otherwise, we'd like to schedule a follow-up visit in one week.",
                "Quay lại ngay nếu thấy khó thở hoặc sốt cao trở lại. Còn ổn định thì mình đặt lịch tái khám sau 1 tuần nhé.",
              ],
              [
                "B",
                "Understood. I'll book the follow-up at reception.",
                "Tôi hiểu rồi. Tôi sẽ đặt lịch tái khám ở quầy lễ tân.",
              ],
            ],
            contextualReplies: [
              {
                lineIndex: 2,
                distractors: [
                  {
                    text: "Sleep many and drink many water.",
                    whyWrong:
                      "'water' không đếm được (không dùng 'many'); dùng 'Get plenty of rest and stay well hydrated'.",
                  },
                  {
                    text: "Please roll up your sleeve.",
                    whyWrong: "Đã khám xong, bệnh nhân đang hỏi chăm sóc khi về nhà.",
                  },
                ],
              },
              {
                lineIndex: 4,
                distractors: [
                  {
                    text: "Come back fast if you hard to breath.",
                    whyWrong:
                      "Lỗi Vietlish — hãy nói 'Come back immediately if you experience shortness of breath'.",
                  },
                  {
                    text: "Store the syrup away from sunlight.",
                    whyWrong: "Bệnh nhân đang hỏi các dấu hiệu cảnh báo nguy hiểm cần lưu ý.",
                  },
                ],
              },
            ],
          },
          tip: "Chúc mừng hoàn thành lộ trình Y tế! Cụm 'stay well hydrated' và 'follow-up visit' dùng được cho hầu hết mọi ca tư vấn y khoa.",
          aiMission: {
            scenario:
              "Sona là bệnh nhân vừa hạ sốt và chuẩn bị ra về; bạn là bác sĩ trấn an, dặn cách chăm sóc, dấu hiệu cảnh báo và hẹn tái khám.",
            checklist: [
              "Trấn an bệnh nhân ('you're in good hands')",
              "Dặn nghỉ ngơi & uống đủ nước ('plenty of rest', 'stay well hydrated')",
              "Nêu dấu hiệu quay lại ngay ('shortness of breath') và hẹn 'follow-up visit'",
            ],
            openingEn:
              "Doctor, I'm feeling a bit better now, but I'm worried my symptoms might get worse at home. What should I do?",
            openingVi:
              "Bác sĩ ơi, tôi thấy đỡ hơn chút rồi nhưng lo về nhà triệu chứng lại nặng thêm. Tôi nên làm gì ạ?",
          },
        },
      ],
    },
  ],
};
