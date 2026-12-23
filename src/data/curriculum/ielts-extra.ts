import type { Unit } from "./types";

/**
 * Extended IELTS Speaking Units (Units 3 & 4 — 6 additional lessons):
 * Part 2 Cue Cards (People, Places, Skills) + Part 3 Speculating, Nuance & Mock Checkpoint.
 */
export const ieltsExtraUnits: Unit[] = [
  {
    id: "ielts-u3",
    title: "Part 2 Cue Cards · Miêu tả 2 phút có chiều sâu",
    desc: "Nói trọn 2 phút không bí ý qua 3 nhóm đề thi gặp nhiều nhất: Con người, Địa điểm và Kỹ năng.",
    lessons: [
      {
        id: "ielts-u3-l1",
        kind: "standard",
        title: "Describing an inspiring person",
        titleVi: "Part 2: Miêu tả người truyền cảm hứng",
        goal: "Miêu tả tính cách và tầm ảnh hưởng của một người bằng collocation tự nhiên Band 7+.",
        level: "B1",
        minutes: 12,
        grammarId: "relative-clauses",
        microGrammar: {
          title: "Tránh mô tả sáo rỗng 'very kind, very smart'",
          rule: "Kết hợp tính từ cụ thể + mệnh đề quan hệ nêu dẫn chứng hành động ('who always takes the time to…') để câu tả người sống động và ăn điểm Lexical Resource.",
          example: "She's a down-to-earth mentor who always listens before giving advice.",
        },
        phrases: [
          {
            en: "The person I look up to most is my former manager.",
            vi: "Người mình ngưỡng mộ nhất là sếp cũ của mình.",
            ipa: "/ðə ˈpɜːrsən aɪ lʊk ʌp tə moʊst ɪz maɪ ˈfɔːrmər ˈmænɪdʒər/",
            pronunciationTip: "Nối 'look_up' (/lʊk-ʌp/) và nhấn vào 'UP' + 'MOST'.",
            register: "neutral",
            chunks: ["The person", "I look up to most", "is my former manager."],
            cloze: {
              target: "look up to",
              distractors: ["look down on", "look after", "look over"],
              explain: "'look up to someone' = ngưỡng mộ, kính trọng ai đó.",
            },
            vietlish: {
              wrong: "The person I very admire is my old boss.",
              why: "Không dùng 'very admire'; dùng 'really admire' hoặc cụm động từ 'look up to' tự nhiên hơn.",
            },
            pattern: {
              template: "The person I look up to most is [person].",
              examples: [
                "The person I look up to most is my older sister.",
                "The person I look up to most is my high school teacher.",
              ],
            },
          },
          {
            en: "What sets her apart is her calm attitude under pressure.",
            vi: "Điều làm cô ấy khác biệt là thái độ bình tĩnh dưới áp lực.",
            ipa: "/wʌt sets hɜːr əˈpɑːrt ɪz hɜːr kɑːm ˈætɪtuːd ˈʌndər ˈpreʃər/",
            pronunciationTip: "Đọc rõ /s/ ở 'sets', không đọc âm /l/ câm trong 'calm' (/kɑːm/).",
            register: "polite",
            chunks: ["What sets her apart", "is her calm attitude", "under pressure."],
            cloze: {
              target: "sets her apart",
              distractors: ["puts her away", "takes her out", "gives her up"],
              explain: "'set someone apart' = làm ai đó nổi bật, khác biệt so với số đông.",
            },
            vietlish: {
              wrong: "The thing make her different is calm feeling.",
              why: "Thiếu chia động từ 'makes'; cấu trúc mệnh đề 'What sets her apart is…' ghi điểm Grammar rất cao.",
            },
          },
          {
            en: "She is remarkably down-to-earth despite her success.",
            vi: "Cô ấy cực kỳ giản dị, gần gũi dù rất thành công.",
            ipa: "/ʃiː ɪz rɪˈmɑːrkəbli ˌdaʊn tə ˈɜːrθ dɪˈspaɪt hɜːr səkˈses/",
            pronunciationTip: "Bật âm /θ/ ở cuối 'earth' (/ɜːrθ/) và nhấn âm 2 'de-SPITE'.",
            register: "neutral",
            chunks: ["She is remarkably", "down-to-earth", "despite her success."],
            cloze: {
              target: "despite",
              distractors: ["although", "because", "however"],
              explain: "Trước cụm danh từ ('her success') dùng 'despite', không dùng 'although'.",
            },
            vietlish: {
              wrong: "She is very simple although her success.",
              why: "'although' phải đi với mệnh đề (S + V); còn 'down-to-earth' mô tả tính cách gần gũi chuẩn hơn 'simple'.",
            },
          },
          {
            en: "She has had a lasting impact on how I solve problems.",
            vi: "Cô ấy đã tạo ảnh hưởng lâu dài đến cách mình giải quyết vấn đề.",
            ipa: "/ʃiː hæz hæd ə ˈlæstɪŋ ˈɪmpækt ɒn haʊ aɪ sɒlv ˈprɒbləmz/",
            pronunciationTip:
              "Nhấn âm 1 của danh từ 'IM-pact' (/ˈɪmpækt/) và đọc rõ /z/ cuối 'problems'.",
            register: "formal",
            chunks: ["She has had", "a lasting impact on", "how I solve problems."],
            cloze: {
              target: "impact on",
              distractors: ["impact to", "impact for", "impact with"],
              explain: "Collocation cố định: 'have a lasting impact on + danh từ/mệnh đề'.",
            },
          },
          {
            en: "Whenever I feel stuck, I still recall her practical advice.",
            vi: "Mỗi khi thấy bế tắc, mình vẫn nhớ lại lời khuyên thực tế của cô ấy.",
            ipa: "/wenˈevər aɪ fiːl stʌk aɪ stɪl rɪˈkɔːl hɜːr ˈpræktɪkəl ədˈvaɪs/",
            pronunciationTip:
              "Đọc rõ /k/ cuối 'stuck' và /s/ cuối 'advice' (danh từ không đếm được).",
            register: "neutral",
            chunks: ["Whenever I feel stuck,", "I still recall", "her practical advice."],
            cloze: {
              target: "advice",
              distractors: ["advices", "advise", "advising"],
              explain: "'advice' là danh từ không đếm được (không thêm -s); 'advise' là động từ.",
            },
            vietlish: {
              wrong: "I always remember her useful advices.",
              why: "Không thêm -s vào 'advice' (danh từ không đếm được trong tiếng Anh).",
            },
          },
        ],
        dialogue: {
          context: "Giám khảo IELTS hỏi Part 2 về một người có ảnh hưởng lớn đến bạn.",
          speakers: { A: "Giám khảo", B: "Bạn" },
          you: "B",
          gist: {
            q: "Thí sinh ấn tượng nhất điều gì ở người quản lý cũ?",
            options: [
              "Mức lương rất cao và thường xuyên đi công tác",
              "Sự bình tĩnh dưới áp lực, tính cách gần gũi và lời khuyên thực tế",
              "Khả năng nói được năm ngoại ngữ",
            ],
            answer: 1,
          },
          lines: [
            [
              "A",
              "Could you describe a person who has positively influenced you?",
              "Bạn hãy miêu tả một người đã ảnh hưởng tích cực đến bạn nhé.",
            ],
            [
              "B",
              "The person I look up to most is my former manager, who guided me in my first job.",
              "Người mình ngưỡng mộ nhất là sếp cũ, người đã dẫn dắt mình ở công việc đầu tiên.",
            ],
            ["A", "What made her stand out to you?", "Điều gì khiến cô ấy nổi bật trong mắt bạn?"],
            [
              "B",
              "What sets her apart is her calm attitude under pressure. She is remarkably down-to-earth despite her success.",
              "Điều làm cô ấy khác biệt là thái độ bình tĩnh dưới áp lực. Cô ấy cực kỳ gần gũi dù rất thành công.",
            ],
            [
              "A",
              "How does she still influence you today?",
              "Ngày nay cô ấy vẫn ảnh hưởng tới bạn như thế nào?",
            ],
            [
              "B",
              "She has had a lasting impact on how I solve problems. Whenever I feel stuck, I still recall her practical advice.",
              "Cô ấy tạo ảnh hưởng lâu dài đến cách mình giải quyết vấn đề. Mỗi khi bế tắc, mình vẫn nhớ lời khuyên thực tế của cô ấy.",
            ],
          ],
          contextualReplies: [
            {
              lineIndex: 1,
              distractors: [
                {
                  text: "The person I very admire is my old boss.",
                  whyWrong:
                    "Lỗi Vietlish 'very admire' — hãy dùng 'look up to' hoặc 'really admire'.",
                },
                {
                  text: "I usually meet people at coffee shops.",
                  whyWrong: "Lạc đề, chưa giới thiệu người có ảnh hưởng đến bạn.",
                },
              ],
            },
            {
              lineIndex: 5,
              distractors: [
                {
                  text: "She gave me many good advices to my work.",
                  whyWrong: "'advice' không đếm được (không thêm -s và không đi với 'many').",
                },
                {
                  text: "She is very simple although her success.",
                  whyWrong:
                    "Sai cấu trúc 'although + cụm danh từ' và chưa trả lời câu hỏi về ảnh hưởng hiện tại.",
                },
              ],
            },
          ],
        },
        tip: "Khi tả người ở Part 2, hãy chia 4 ý gọn: (1) Họ là ai → (2) Tính cách nổi bật nhất → (3) 1 kỷ niệm minh chứng → (4) Tầm ảnh hưởng tới bạn hôm nay.",
        aiMission: {
          scenario: "Sona là giám khảo IELTS Part 2 nghe bạn miêu tả một người truyền cảm hứng.",
          checklist: [
            "Mở bài dùng 'The person I look up to most is…'",
            "Nêu 1 nét tính cách nổi bật bằng 'What sets him/her apart is…' hoặc 'down-to-earth'",
            "Chốt tầm ảnh hưởng dùng 'lasting impact on'",
          ],
          openingEn:
            "Now I'd like you to describe a person who has inspired you. Who is this person, and what makes them special?",
          openingVi:
            "Giờ bạn hãy miêu tả một người đã truyền cảm hứng cho bạn. Đó là ai và điều gì khiến họ đặc biệt?",
        },
      },
      {
        id: "ielts-u3-l2",
        kind: "standard",
        title: "Describing a memorable place",
        titleVi: "Part 2: Miêu tả địa điểm đáng nhớ",
        goal: "Khắc họa không khí, cảnh quan và cảm xúc tại một địa điểm bằng từ vựng giàu hình ảnh.",
        level: "B1",
        minutes: 12,
        grammarId: "articles-a-an-the",
        microGrammar: {
          title: "Tả địa điểm hấp dẫn bằng 'Vibe + Sensory details'",
          rule: "Đừng chỉ nói 'beautiful and quiet'. Hãy miêu tả không khí ('laid-back atmosphere'), vị trí ('tucked away in…') và cảm giác khi rời đi để bài nói Part 2 nghe như kể chuyện thật.",
          example: "It's a cozy café tucked away in a quiet alley with a laid-back atmosphere.",
        },
        phrases: [
          {
            en: "It's a charming coastal town tucked away in central Vietnam.",
            vi: "Đó là một thị trấn ven biển duyên dáng nằm nép mình ở miền Trung Việt Nam.",
            ipa: "/ɪts ə ˈtʃɑːrmɪŋ ˈkoʊstəl taʊn tʌkt əˈweɪ ɪn ˈsentrəl ˌvjetˈnæm/",
            pronunciationTip:
              "Đọc 'tucked' một âm tiết với âm cuối /t/ (/tʌkt/), nối 'tucked_away'.",
            register: "neutral",
            chunks: ["It's a charming", "coastal town", "tucked away in", "central Vietnam."],
            cloze: {
              target: "tucked away",
              distractors: ["put off", "broken down", "turned up"],
              explain:
                "'tucked away in…' = nằm khuất/nép mình yên bình ở đâu đó — cụm Band 7.5 cực tự nhiên.",
            },
          },
          {
            en: "What really draws me there is the laid-back atmosphere.",
            vi: "Điều thực sự thu hút mình tới đó là bầu không khí thư thái.",
            ipa: "/wʌt ˈrɪəli drɔːz miː ðer ɪz ðə ˌleɪdˈbæk ˈætməsfɪr/",
            pronunciationTip: "Đọc rõ /z/ ở 'draws' và nhấn âm 1 của 'AT-mosphere'.",
            register: "neutral",
            chunks: ["What really draws me there", "is the laid-back", "atmosphere."],
            cloze: {
              target: "laid-back",
              distractors: ["laid-off", "fall-back", "held-back"],
              explain: "'laid-back atmosphere' = bầu không khí thư giãn, thong thả không xô bồ.",
            },
            vietlish: {
              wrong: "The air there is very relax and quiet.",
              why: "Không khí/cảm giác của một nơi dùng 'atmosphere' (không dùng 'air' = không khí thở), và dùng tính từ 'relaxing' hoặc 'laid-back'.",
            },
          },
          {
            en: "The streets are lined with lantern-lit cafés and local eateries.",
            vi: "Những con phố san sát quán cà phê đèn lồng và quán ăn địa phương.",
            ipa: "/ðə striːts ɑːr laɪnd wɪð ˈlæntərn lɪt kæˈfeɪz ænd ˈloʊkəl ˈiːtəriz/",
            pronunciationTip: "Bật rõ âm /s/ ở 'streets' và âm cuối /d/ ở 'lined'.",
            register: "neutral",
            chunks: ["The streets are lined with", "lantern-lit cafés", "and local eateries."],
            cloze: {
              target: "lined with",
              distractors: ["filled by", "crowded of", "put with"],
              explain: "'be lined with…' = trải dài hai bên đường bởi hàng cây, quán xá…",
            },
          },
          {
            en: "It's the perfect escape from the hustle and bustle of city life.",
            vi: "Đó là nơi trốn hoàn hảo khỏi sự hối hả nhộn nhịp của đời sống thành thị.",
            ipa: "/ɪts ðə ˈpɜːrfɪkt ɪˈskeɪp frɒm ðə ˈhʌsəl ænd ˈbʌsəl əv ˈsɪti laɪf/",
            pronunciationTip:
              "Âm /t/ trong 'hustle' (/ˈhʌsəl/) và 'bustle' (/ˈbʌsəl/) đều câm — không đọc là 'hút-tồ'.",
            register: "neutral",
            chunks: ["It's the perfect escape", "from the hustle and bustle", "of city life."],
            cloze: {
              target: "hustle and bustle",
              distractors: ["noise and crowd", "fast and loud", "rush and crash"],
              explain:
                "Thành ngữ chuẩn Band 7+: 'the hustle and bustle of city life' = sự xô bồ của phố thị.",
            },
            pattern: {
              template: "[Place] is the perfect escape from [stressor].",
              examples: [
                "Da Lat is the perfect escape from the summer heat.",
                "That riverside park is the perfect escape from office stress.",
              ],
            },
          },
          {
            en: "Every visit leaves me feeling completely recharged.",
            vi: "Mỗi lần ghé thăm đều khiến mình thấy tràn đầy năng lượng trở lại.",
            ipa: "/ˈevri ˈvɪzɪt liːvz miː ˈfiːlɪŋ kəmˈpliːtli ˌriːˈtʃɑːrdʒd/",
            pronunciationTip: "Đọc rõ /z/ cuối 'leaves' và âm cuối /dʒd/ ở 'recharged'.",
            register: "neutral",
            chunks: ["Every visit", "leaves me feeling", "completely recharged."],
            cloze: {
              target: "recharged",
              distractors: ["recharging", "recharge", "charged up"],
              explain:
                "Sau 'leaves me feeling' dùng tính từ đuôi -ed ('recharged' = được nạp lại năng lượng).",
            },
          },
        ],
        dialogue: {
          context: "Thí sinh trả lời Part 2 về một địa điểm yên bình yêu thích.",
          speakers: { A: "Giám khảo", B: "Bạn" },
          you: "B",
          gist: {
            q: "Vì sao thí sinh thích quay lại thị trấn ven biển này?",
            options: [
              "Vì có nhiều trung tâm thương mại lớn",
              "Vì không khí thư thái, phố nhỏ xinh và giúp nạp lại năng lượng khỏi phố thị",
              "Vì gần sân bay quốc tế và rất đông vui",
            ],
            answer: 1,
          },
          lines: [
            [
              "A",
              "Tell me about a place you enjoy visiting to relax.",
              "Hãy kể về một nơi bạn thích ghé thăm để thư giãn.",
            ],
            [
              "B",
              "It's a charming coastal town tucked away in central Vietnam. What really draws me there is the laid-back atmosphere.",
              "Đó là một thị trấn ven biển duyên dáng nằm nép mình ở miền Trung. Điều thu hút mình là không khí thư thái.",
            ],
            [
              "A",
              "What does it look like when you walk around?",
              "Khi đi dạo quanh đó trông như thế nào?",
            ],
            [
              "B",
              "The streets are lined with lantern-lit cafés and local eateries, so you never run out of cozy spots.",
              "Những con phố san sát quán cà phê đèn lồng và quán ăn địa phương nên chẳng bao giờ thiếu góc ấm cúng.",
            ],
            [
              "A",
              "How do you usually feel after going there?",
              "Bạn thường cảm thấy thế nào sau khi đến đó?",
            ],
            [
              "B",
              "It's the perfect escape from the hustle and bustle of city life. Every visit leaves me feeling completely recharged.",
              "Đó là nơi trốn hoàn hảo khỏi sự xô bồ thành thị. Mỗi chuyến đi đều giúp mình nạp đầy năng lượng.",
            ],
          ],
          contextualReplies: [
            {
              lineIndex: 1,
              distractors: [
                {
                  text: "The air there is very relax and quiet.",
                  whyWrong:
                    "Nhầm 'air' với 'atmosphere' và sai dạng tính từ ('relaxing' thay vì 'relax').",
                },
                {
                  text: "I took a taxi to the airport yesterday.",
                  whyWrong: "Chưa giới thiệu địa điểm thư giãn yêu thích của bạn.",
                },
              ],
            },
            {
              lineIndex: 5,
              distractors: [
                {
                  text: "Every visit makes me feel very recharging.",
                  whyWrong:
                    "Miêu tả cảm giác của bản thân phải dùng đuôi -ed: 'recharged' (không phải 'recharging').",
                },
                {
                  text: "The streets are lined with local eateries.",
                  whyWrong: "Giám khảo đang hỏi về cảm giác của bạn sau chuyến đi.",
                },
              ],
            },
          ],
        },
        tip: "Mẹo phát âm ăn điểm: 'hustle' và 'bustle' đều câm chữ 't' — đọc mượt /ˈhʌsəl ən ˈbʌsəl/ giám khảo sẽ đánh giá rất cao độ tự nhiên.",
        aiMission: {
          scenario: "Sona là giám khảo IELTS Part 2 hỏi về một địa điểm đáng nhớ ở Việt Nam.",
          checklist: [
            "Giới thiệu vị trí dùng 'tucked away in…'",
            "Tả không khí dùng 'laid-back atmosphere' hoặc 'lined with…'",
            "Chốt cảm xúc bằng 'escape from the hustle and bustle' hoặc 'completely recharged'",
          ],
          openingEn:
            "Describe a quiet or memorable place you like to visit. Where is it, and why do you enjoy spending time there?",
          openingVi:
            "Hãy miêu tả một nơi yên bình hoặc đáng nhớ bạn thích ghé thăm. Nơi đó ở đâu và vì sao bạn thích tới đó?",
        },
      },
      {
        id: "ielts-u3-l3",
        kind: "standard",
        title: "Describing a useful skill",
        titleVi: "Part 2: Miêu tả kỹ năng hữu ích đã học",
        goal: "Kể quá trình tự học một kỹ năng từ lúc khó khăn đến khi thành thạo và ứng dụng thực tế.",
        level: "B2",
        minutes: 12,
        grammarId: "gerund-infinitive",
        microGrammar: {
          title: "Dùng V-ing (Gerund) linh hoạt khi nói về kỹ năng",
          rule: "Dùng cụm V-ing làm chủ ngữ ('Learning to cook…') hoặc sau các cụm cố định ('get the hang of + V-ing', 'worth + V-ing') giúp câu nói tự nhiên và giàu điểm ngữ pháp.",
          example: "It took me a few weeks to get the hang of editing short videos.",
        },
        phrases: [
          {
            en: "I picked up this skill mainly through hands-on practice.",
            vi: "Mình học được kỹ năng này chủ yếu nhờ thực hành trực tiếp.",
            ipa: "/aɪ pɪkt ʌp ðɪs skɪl ˈmeɪnli θruː ˌhændzˈɒn ˈpræktɪs/",
            pronunciationTip: "Nối 'picked_up' (/pɪkt-ʌp/) và bật âm /θ/ trong 'through'.",
            register: "neutral",
            chunks: ["I picked up this skill", "mainly through", "hands-on practice."],
            cloze: {
              target: "picked up",
              distractors: ["picked out", "took over", "gave away"],
              explain: "'pick up a skill' = học lỏm / tự tiếp thu được một kỹ năng qua thực tế.",
            },
            vietlish: {
              wrong: "I learned this skill by real doing.",
              why: "Dùng cụm bản xứ 'through hands-on practice' (thực hành thực chiến) tự nhiên hơn nhiều.",
            },
          },
          {
            en: "It took me a while to get the hang of it.",
            vi: "Mình mất một thời gian mới nắm bắt được cách làm quen tay.",
            ipa: "/ɪt tʊk miː ə waɪl tə ɡet ðə hæŋ əv ɪt/",
            pronunciationTip: "Đọc lướt 'to' (/tə/) và nối mượt 'hang_of_it' (/hæŋ əv ɪt/).",
            register: "casual",
            chunks: ["It took me a while", "to get the hang", "of it."],
            cloze: {
              target: "get the hang of",
              distractors: ["get the hand of", "take the catch of", "make the hold of"],
              explain:
                "Thành ngữ Band 7+: 'get the hang of something' = bắt đầu hiểu và làm quen tay.",
            },
          },
          {
            en: "There was a steep learning curve at the very beginning.",
            vi: "Giai đoạn đầu có độ dốc học tập khá gắt (khá khó làm quen).",
            ipa: "/ðer wəz ə stiːp ˈlɜːrnɪŋ kɜːrv æt ðə ˈveri bɪˈɡɪnɪŋ/",
            pronunciationTip: "Kéo dài nguyên âm /iː/ ở 'steep' và đọc cong lưỡi /ɜːr/ ở 'curve'.",
            register: "polite",
            chunks: ["There was a steep", "learning curve", "at the very beginning."],
            cloze: {
              target: "learning curve",
              distractors: ["learning line", "study road", "skill hill"],
              explain:
                "'a steep learning curve' = giai đoạn đầu phải học nhiều thứ khó trong thời gian ngắn.",
            },
          },
          {
            en: "Once you master the fundamentals, everything clicks into place.",
            vi: "Một khi nắm chắc nền tảng, mọi thứ sẽ khớp lại rất mạch lạc.",
            ipa: "/wʌns juː ˈmæstər ðə ˌfʌndəˈmentəlz ˈevriθɪŋ klɪks ˈɪntə pleɪs/",
            pronunciationTip: "Đọc rõ /s/ cuối 'once' và /s/ cuối 'clicks'.",
            register: "neutral",
            chunks: ["Once you master", "the fundamentals,", "everything clicks into place."],
            cloze: {
              target: "clicks into place",
              distractors: ["drops into point", "moves to spot", "falls to area"],
              explain: "'click into place' = tự dưng hiểu ra, mọi mảnh ghép khớp nhau trơn tru.",
            },
          },
          {
            en: "It has definitely paid off in both my career and daily life.",
            vi: "Kỹ năng này thực sự đã mang lại quả ngọt trong cả công việc lẫn đời sống.",
            ipa: "/ɪt hæz ˈdefɪnətli peɪd ɒf ɪn boʊθ maɪ kəˈrɪr ænd ˈdeɪli laɪf/",
            pronunciationTip: "Nối 'paid_off' (/peɪd-ɒf/) và bật âm /θ/ ở 'both'.",
            register: "neutral",
            chunks: ["It has definitely paid off", "in both my career", "and daily life."],
            cloze: {
              target: "paid off",
              distractors: ["paid out", "paid up", "paid in"],
              explain: "'pay off' = mang lại kết quả xứng đáng với công sức bỏ ra.",
            },
          },
        ],
        dialogue: {
          context: "Giám khảo hỏi về quá trình học một kỹ năng mới trong Part 2.",
          speakers: { A: "Giám khảo", B: "Bạn" },
          you: "B",
          gist: {
            q: "Quá trình học kỹ năng mới của thí sinh diễn ra thế nào?",
            options: [
              "Rất dễ dàng ngay từ ngày đầu tiên",
              "Ban đầu khá khó nhưng sau khi nắm nền tảng qua thực hành thì mang lại kết quả xứng đáng",
              "Phải bỏ dở giữa chừng vì không có thời gian",
            ],
            answer: 1,
          },
          lines: [
            [
              "A",
              "How did you go about learning this skill?",
              "Bạn đã bắt đầu học kỹ năng này như thế nào?",
            ],
            [
              "B",
              "I picked up this skill mainly through hands-on practice and short online tutorials.",
              "Mình học được kỹ năng này chủ yếu qua thực hành trực tiếp và các video hướng dẫn ngắn.",
            ],
            ["A", "Did you find it difficult at first?", "Lúc đầu bạn có thấy khó không?"],
            [
              "B",
              "Definitely! There was a steep learning curve at the very beginning, and it took me a while to get the hang of it.",
              "Chắc chắn rồi! Giai đoạn đầu khá khó làm quen và mình mất một lúc mới quen tay.",
            ],
            [
              "A",
              "Was it worth the effort in the end?",
              "Cuối cùng công sức bỏ ra có xứng đáng không?",
            ],
            [
              "B",
              "Once you master the fundamentals, everything clicks into place. It has definitely paid off in both my career and daily life.",
              "Khi đã nắm chắc nền tảng thì mọi thứ trơn tru ngay. Công sức bỏ ra thực sự xứng đáng cho cả công việc và đời sống.",
            ],
          ],
          contextualReplies: [
            {
              lineIndex: 1,
              distractors: [
                {
                  text: "I learned it by real doing every day.",
                  whyWrong: "Lỗi dịch thẳng 'real doing' — hãy dùng 'through hands-on practice'.",
                },
                {
                  text: "It is a charming coastal town.",
                  whyWrong: "Lạc đề, đang hỏi về cách bạn học kỹ năng.",
                },
              ],
            },
            {
              lineIndex: 3,
              distractors: [
                {
                  text: "It took me a while to get the hand of it.",
                  whyWrong: "Sai cụm cố định — phải là 'get the hang of it' (không phải 'hand').",
                },
                {
                  text: "It has already paid off in my job.",
                  whyWrong: "Giám khảo đang hỏi giai đoạn ban đầu có khó không.",
                },
              ],
            },
          ],
        },
        tip: "Bộ 3 cụm 'picked up' → 'steep learning curve / get the hang of it' → 'paid off' dùng được cho MỌI đề Part 2 về học kỹ năng, sở thích, thể thao hay ngoại ngữ!",
        aiMission: {
          scenario: "Sona là giám khảo IELTS Part 2 hỏi về một kỹ năng hữu ích bạn đã tự học.",
          checklist: [
            "Nêu cách học dùng 'picked up' hoặc 'hands-on practice'",
            "Mô tả khó khăn ban đầu dùng 'steep learning curve' hoặc 'get the hang of it'",
            "Chốt kết quả bằng 'paid off'",
          ],
          openingEn:
            "Describe a practical skill you learned outside of school. How did you learn it, and was it challenging at first?",
          openingVi:
            "Hãy miêu tả một kỹ năng thực tế bạn tự học ngoài trường lớp. Bạn học bằng cách nào và ban đầu có khó không?",
        },
      },
    ],
  },
  {
    id: "ielts-u4",
    title: "Part 3 Chuyên sâu & Thi thử Checkpoint",
    desc: "Dự đoán tương lai, lập luận đa chiều sắc bén và hoàn thành bài thi thử IELTS tổng hợp.",
    lessons: [
      {
        id: "ielts-u4-l1",
        kind: "standard",
        title: "Speculating about the future",
        titleVi: "Part 3: Dự đoán tương lai & xu hướng",
        goal: "Dự đoán xu hướng công nghệ và xã hội với các mức độ chắc chắn khác nhau (Band 7.5+).",
        level: "B2",
        minutes: 12,
        grammarId: "future-forms",
        microGrammar: {
          title: "Tránh lặp 'will' liên tục khi dự đoán tương lai",
          rule: "Thay vì mọi câu đều 'AI will…', hãy phân tầng độ chắc chắn: 'is bound to' (gần như chắc chắn), 'is likely to' (có khả năng cao), 'may well' (rất có thể) và 'is poised to' (đang sẵn đà).",
          example: "Remote work is bound to reshape how cities are designed over the next decade.",
        },
        phrases: [
          {
            en: "Automation is bound to reshape the job market.",
            vi: "Tự động hóa chắc chắn sẽ định hình lại thị trường lao động.",
            ipa: "/ˌɔːtəˈmeɪʃən ɪz baʊnd tə ˌriːˈʃeɪp ðə dʒɒb ˈmɑːrkɪt/",
            pronunciationTip: "Nhấn âm 3 'auto-MA-tion' và bật rõ /p/ cuối 'reshape'.",
            register: "formal",
            chunks: ["Automation is bound to", "reshape", "the job market."],
            cloze: {
              target: "is bound to",
              distractors: ["is binding to", "is bounded for", "will bound to"],
              explain:
                "'be bound to + V' = gần như chắc chắn sẽ xảy ra — tự nhiên hơn 'definitely will'.",
            },
            vietlish: {
              wrong: "Automation 100% will change the job market.",
              why: "Trong IELTS Speaking không nói '100% will'; dùng 'is bound to + V' học thuật và mượt hơn nhiều.",
            },
          },
          {
            en: "In the long run, people are likely to prioritize flexibility.",
            vi: "Về lâu dài, mọi người nhiều khả năng sẽ ưu tiên sự linh hoạt.",
            ipa: "/ɪn ðə lɒŋ rʌn ˈpiːpəl ɑːr ˈlaɪkli tə praɪˈɒrətaɪz ˌfleksəˈbɪləti/",
            pronunciationTip: "Nhấn vào 'OR' trong 'pri-OR-itize' (/praɪˈɒrətaɪz/).",
            register: "formal",
            chunks: ["In the long run,", "people are likely to", "prioritize flexibility."],
            cloze: {
              target: "In the long run",
              distractors: ["In the long walk", "On the long time", "At the long road"],
              explain: "'In the long run' = về dài hạn, nhìn xa hơn trong tương lai.",
            },
          },
          {
            en: "Traditional classrooms may well become more interactive.",
            vi: "Lớp học truyền thống rất có thể sẽ trở nên tương tác hơn nhiều.",
            ipa: "/trəˈdɪʃənəl ˈklæsruːmz meɪ wel bɪˈkʌm mɔːr ˌɪntərˈæktɪv/",
            pronunciationTip: "Nhấn 'DI' trong 'tra-DI-tional' và đọc rõ /z/ cuối 'classrooms'.",
            register: "polite",
            chunks: ["Traditional classrooms", "may well become", "more interactive."],
            cloze: {
              target: "may well",
              distractors: ["may good", "can well", "might nicely"],
              explain:
                "'may well + V' = rất có thể sẽ (mạnh hơn 'may' đơn thuần, nghe cực bản xứ).",
            },
          },
          {
            en: "It's hard to predict with certainty, though I expect a shift.",
            vi: "Khó mà dự đoán chắc chắn được, nhưng mình kỳ vọng sẽ có sự dịch chuyển.",
            ipa: "/ɪts hɑːrd tə prɪˈdɪkt wɪð ˈsɜːrtənti ðoʊ aɪ ɪkˈspekt ə ʃɪft/",
            pronunciationTip: "Đọc rõ âm /t/ ở cuối 'predict' và 'shift' (/ʃɪft/).",
            register: "formal",
            chunks: ["It's hard to predict", "with certainty,", "though I expect a shift."],
            cloze: {
              target: "predict",
              distractors: ["say before", "guess front", "tell future"],
              explain: "'predict with certainty' = dự đoán một cách chắc chắn.",
            },
          },
          {
            en: "A lot depends on how quickly regulations catch up.",
            vi: "Phần lớn phụ thuộc vào việc các quy định pháp lý theo kịp nhanh tới đâu.",
            ipa: "/ə lɒt dɪˈpendz ɒn haʊ ˈkwɪkli ˌreɡjʊˈleɪʃənz kætʃ ʌp/",
            pronunciationTip: "Đọc rõ /z/ cuối 'depends' và nối 'catch_up' (/kætʃ-ʌp/).",
            register: "neutral",
            chunks: ["A lot depends on", "how quickly", "regulations catch up."],
            cloze: {
              target: "catch up",
              distractors: ["catch out", "catch off", "catch in"],
              explain: "'catch up' = bắt kịp, theo kịp tốc độ phát triển.",
            },
          },
        ],
        dialogue: {
          context: "Giám khảo IELTS Part 3 hỏi dự đoán về tương lai việc làm và giáo dục.",
          speakers: { A: "Giám khảo", B: "Bạn" },
          you: "B",
          gist: {
            q: "Quan điểm của thí sinh về tương lai việc làm và công nghệ là gì?",
            options: [
              "Công nghệ sẽ không tác động gì tới công việc",
              "Tự động hóa chắc chắn sẽ định hình lại thị trường và mọi người sẽ ưu tiên sự linh hoạt",
              "Mọi lớp học sẽ đóng cửa hoàn toàn trong năm tới",
            ],
            answer: 1,
          },
          lines: [
            [
              "A",
              "How do you think technology will change the way we work in the future?",
              "Bạn nghĩ công nghệ sẽ thay đổi cách chúng ta làm việc trong tương lai ra sao?",
            ],
            [
              "B",
              "Automation is bound to reshape the job market, especially for repetitive tasks.",
              "Tự động hóa chắc chắn sẽ định hình lại thị trường lao động, nhất là các việc lặp đi lặp lại.",
            ],
            [
              "A",
              "Will people still want to work in traditional offices?",
              "Mọi người liệu còn muốn làm ở văn phòng truyền thống không?",
            ],
            [
              "B",
              "In the long run, people are likely to prioritize flexibility, though offices may well stay important for teamwork.",
              "Về lâu dài mọi người sẽ ưu tiên sự linh hoạt, dù văn phòng vẫn có thể quan trọng cho làm việc nhóm.",
            ],
            [
              "A",
              "Do you think AI tools will replace teachers?",
              "Bạn có nghĩ công cụ AI sẽ thay thế giáo viên không?",
            ],
            [
              "B",
              "It's hard to predict with certainty, though I expect a shift toward more interactive classrooms. A lot depends on how quickly regulations catch up.",
              "Khó dự đoán chắc chắn, nhưng mình kỳ vọng lớp học sẽ tương tác hơn. Phần lớn phụ thuộc vào tốc độ theo kịp của quy định.",
            ],
          ],
          contextualReplies: [
            {
              lineIndex: 1,
              distractors: [
                {
                  text: "Automation 100% will change all jobs.",
                  whyWrong:
                    "Tránh '100% will'; dùng 'is bound to reshape' nghe sắc bén và chuẩn IELTS hơn.",
                },
                {
                  text: "In the long walk, people prefer offices.",
                  whyWrong: "Sai thành ngữ — phải là 'In the long run' (không phải 'long walk').",
                },
              ],
            },
            {
              lineIndex: 5,
              distractors: [
                {
                  text: "A lot depend on how fast laws catch out.",
                  whyWrong:
                    "Sai chia động từ 'depends' và sai cụm động từ ('catch up', không phải 'catch out').",
                },
                {
                  text: "I learned this skill through hands-on practice.",
                  whyWrong: "Lạc đề, giám khảo đang hỏi dự đoán về AI trong giáo dục.",
                },
              ],
            },
          ],
        },
        tip: "Mỗi khi giám khảo hỏi câu bắt đầu bằng 'Will…' hoặc 'How will… in the future?', hãy mở bằng 'is bound to' hoặc 'In the long run, … is likely to' để ăn trọn điểm ngữ pháp tương lai.",
        aiMission: {
          scenario: "Sona là giám khảo IELTS Part 3 hỏi bạn dự đoán xu hướng công nghệ 10 năm tới.",
          checklist: [
            "Dùng 'is bound to' hoặc 'are likely to' thay cho 'will' đơn thuần",
            "Đưa góc nhìn dài hạn bằng 'In the long run'",
            "Thể hiện tư duy cân bằng dùng 'A lot depends on…'",
          ],
          openingEn:
            "How do you think artificial intelligence will change education or employment over the next decade?",
          openingVi:
            "Bạn nghĩ trí tuệ nhân tạo sẽ thay đổi giáo dục hay việc làm ra sao trong thập kỷ tới?",
        },
      },
      {
        id: "ielts-u4-l2",
        kind: "standard",
        title: "Counter-arguments & balanced nuance",
        titleVi: "Part 3: Phản biện mềm & lập luận hai chiều",
        goal: "Thừa nhận quan điểm đối lập rồi phản biện khéo léo để đạt điểm Coherence & Cohesion 7.5+.",
        level: "B2",
        minutes: 12,
        grammarId: "linking-contrast",
        microGrammar: {
          title: "Kỹ thuật 'Nhượng bộ → Lật ý' (Concession)",
          rule: "Đừng phản bác cực đoan kiểu 'No, that's wrong'. Hãy mở bằng 'While it's true that…' hoặc 'Admittedly, …' rồi lật lại bằng 'that doesn't mean…' hoặc 'nevertheless' để thể hiện tư duy phản biện chín chắn.",
          example:
            "While it's true that social media saves time, it can also shorten our attention span.",
        },
        phrases: [
          {
            en: "While it's true that living abroad is costly, it broadens your horizons.",
            vi: "Dù đúng là sống ở nước ngoài tốn kém, nhưng nó mở rộng tầm nhìn của bạn.",
            ipa: "/waɪl ɪts truː ðæt ˈlɪvɪŋ əˈbrɔːd ɪz ˈkɒstli ɪt ˈbrɔːdənz jʊr həˈraɪzənz/",
            pronunciationTip: "Nhấn âm 2 'a-BROAD' và 'ho-RI-zons' (/həˈraɪzənz/).",
            register: "formal",
            chunks: [
              "While it's true that",
              "living abroad is costly,",
              "it broadens your horizons.",
            ],
            cloze: {
              target: "broadens your horizons",
              distractors: ["opens your skies", "widens your views", "grows your eyes"],
              explain:
                "Collocation Band 7.5+: 'broaden someone's horizons' = mở mang tầm nhìn, trải nghiệm.",
            },
            vietlish: {
              wrong: "Although living abroad is costly, but it open my mind.",
              why: "Tuyệt đối KHÔNG dùng cả 'Although' và 'but' trong cùng một câu!",
            },
          },
          {
            en: "Admittedly, there is some truth to that argument.",
            vi: "Phải thừa nhận là lập luận đó cũng có phần đúng.",
            ipa: "/ədˈmɪtɪdli ðer ɪz sʌm truːθ tə ðæt ˈɑːrɡjumənt/",
            pronunciationTip: "Nhấn âm 2 'ad-MIT-tedly' và bật âm /θ/ cuối 'truth'.",
            register: "formal",
            chunks: ["Admittedly,", "there is some truth", "to that argument."],
            cloze: {
              target: "Admittedly",
              distractors: ["Admitting", "Admit", "Admission"],
              explain:
                "Trạng từ đầu câu 'Admittedly,' = phải công nhận là — mở đầu phản biện rất lịch sự.",
            },
          },
          {
            en: "Having said that, it overlooks an important factor.",
            vi: "Nói vậy nhưng góc nhìn đó lại bỏ qua một yếu tố quan trọng.",
            ipa: "/ˈhævɪŋ sed ðæt ɪt ˌoʊvərˈlʊks ən ɪmˈpɔːrtənt ˈfæktər/",
            pronunciationTip:
              "Đọc 'said' là /sed/ (không đọc /seɪd/) và rõ âm /s/ cuối 'overlooks'.",
            register: "formal",
            chunks: ["Having said that,", "it overlooks", "an important factor."],
            cloze: {
              target: "overlooks",
              distractors: ["looks over", "sees through", "watches out"],
              explain: "'overlook' = bỏ sót, xem nhẹ (khác với 'look over' = xem lướt qua).",
            },
          },
          {
            en: "It's rarely a black-and-white issue.",
            vi: "Vấn đề này hiếm khi chỉ có trắng hoặc đen tuyệt đối.",
            ipa: "/ɪts ˈrerli ə ˌblæk ən ˈwaɪt ˈɪʃuː/",
            pronunciationTip:
              "Nối mượt 'black_and_white' (/blæk ən waɪt/) và đọc 'issue' là /ˈɪʃuː/.",
            register: "neutral",
            chunks: ["It's rarely", "a black-and-white", "issue."],
            cloze: {
              target: "black-and-white",
              distractors: ["dark-and-light", "yes-and-no", "up-and-down"],
              explain: "'a black-and-white issue' = vấn đề rạch ròi đúng/sai tuyệt đối.",
            },
          },
          {
            en: "We need to strike a balance between convenience and privacy.",
            vi: "Chúng ta cần tìm điểm cân bằng giữa sự tiện lợi và quyền riêng tư.",
            ipa: "/wiː niːd tə straɪk ə ˈbæləns bɪˈtwiːn kənˈviːniəns ænd ˈpraɪvəsi/",
            pronunciationTip: "Đọc rõ /k/ cuối 'strike' và nhấn âm 1 của 'PRI-vacy' (/ˈpraɪvəsi/).",
            register: "formal",
            chunks: ["We need to strike a balance", "between convenience", "and privacy."],
            cloze: {
              target: "strike a balance",
              distractors: ["hit a balance", "do a balance", "push a balance"],
              explain: "Collocation vàng cho IELTS Part 3: 'strike a balance between A and B'.",
            },
            pattern: {
              template: "We need to strike a balance between [A] and [B].",
              examples: [
                "We need to strike a balance between economic growth and environmental protection.",
                "We need to strike a balance between work and personal time.",
              ],
            },
          },
        ],
        dialogue: {
          context:
            "Giám khảo IELTS Part 3 thử thách bạn bằng một ý kiến trái chiều về dữ liệu và tiện ích số.",
          speakers: { A: "Giám khảo", B: "Bạn" },
          you: "B",
          gist: {
            q: "Cách lập luận của thí sinh trong cuộc trao đổi này là gì?",
            options: [
              "Phản đối gay gắt mọi ứng dụng công nghệ",
              "Thừa nhận mặt hợp lý nhưng chỉ ra yếu tố bị bỏ sót và đề xuất cân bằng tiện lợi với quyền riêng tư",
              "Hoàn toàn đồng ý mà không nêu thêm góc nhìn nào",
            ],
            answer: 1,
          },
          lines: [
            [
              "A",
              "Some people say sharing personal data is fine as long as apps are free. Do you agree?",
              "Một số người cho rằng chia sẻ dữ liệu cá nhân chẳng sao miễn ứng dụng miễn phí. Bạn có đồng ý không?",
            ],
            [
              "B",
              "Admittedly, there is some truth to that argument because free services help millions of people.",
              "Phải thừa nhận lập luận đó có phần đúng vì dịch vụ miễn phí giúp ích cho hàng triệu người.",
            ],
            ["A", "So you don't see any concern with it?", "Vậy bạn không thấy lo ngại gì sao?"],
            [
              "B",
              "Having said that, it overlooks an important factor: most users rarely know how their data is stored. It's rarely a black-and-white issue.",
              "Nói vậy nhưng nó bỏ qua yếu tố quan trọng: đa số người dùng hiếm khi biết dữ liệu được lưu ra sao. Vấn đề này hiếm khi rạch ròi trắng đen.",
            ],
            ["A", "Then what's the best way forward?", "Vậy hướng đi tốt nhất là gì?"],
            [
              "B",
              "We need to strike a balance between convenience and privacy through clearer rules.",
              "Chúng ta cần cân bằng giữa sự tiện lợi và quyền riêng tư thông qua các quy định minh bạch hơn.",
            ],
          ],
          contextualReplies: [
            {
              lineIndex: 1,
              distractors: [
                {
                  text: "Although free apps are useful, but I don't agree.",
                  whyWrong: "Lỗi kinh điển dùng thừa 'but' sau 'Although' trong cùng một câu!",
                },
                {
                  text: "No, that's completely wrong.",
                  whyWrong: "Trả lời quá ngắn và cực đoan, mất điểm Fluency & Coherence ở Part 3.",
                },
              ],
            },
            {
              lineIndex: 5,
              distractors: [
                {
                  text: "We need to do a balance between easy and private.",
                  whyWrong:
                    "Sai collocation ('strike a balance') và sai từ loại ('convenience and privacy').",
                },
                {
                  text: "Automation is bound to reshape jobs.",
                  whyWrong: "Chưa trả lời giải pháp cho vấn đề tiện lợi và quyền riêng tư.",
                },
              ],
            },
          ],
        },
        tip: "Khi muốn ăn điểm Band 7.5+, hãy nhớ chuỗi 3 nhịp vàng ở Part 3: Admittedly… (thừa nhận) → Having said that… (lật ý) → Strike a balance… (chốt cân bằng).",
        aiMission: {
          scenario:
            "Sona là giám khảo IELTS Part 3 đưa ra một quan điểm gây tranh cãi về mạng xã hội hoặc du học.",
          checklist: [
            "Nhượng bộ mềm bằng 'Admittedly,…' hoặc 'While it's true that…'",
            "Lật ý bằng 'Having said that,…' (tuyệt đối không dùng 'Although… but…')",
            "Chốt bằng 'strike a balance between…'",
          ],
          openingEn:
            "Some people argue that studying abroad is no longer worth the high cost since everything can be learned online. What's your take?",
          openingVi:
            "Có ý kiến cho rằng du học không còn đáng với chi phí đắt đỏ vì mọi thứ đều học online được. Quan điểm của bạn ra sao?",
        },
      },
      {
        id: "ielts-u4-l3",
        kind: "checkpoint",
        title: "Full IELTS Speaking Mock Checkpoint",
        titleVi: "Thử thách tổng hợp: Thi thử IELTS Speaking",
        goal: "Kết hợp trọn bộ phản xạ câu giờ tự nhiên, mở ý A.R.E.A và chốt lập luận sắc nét trong 1 phiên thi thử.",
        level: "B2",
        minutes: 15,
        grammarId: "hedging-politeness",
        microGrammar: {
          title: "Cụm câu giờ tự nhiên (Natural Fillers) thay cho 'ờ… ừm…'",
          rule: "Khi cần 2 giây suy nghĩ ý khó ở Part 3, người bản xứ không im lặng hay 'uhm' kéo dài mà dùng cụm tự nhiên như 'That's an intriguing question…' hoặc 'Off the top of my head…' để giữ nhịp trôi chảy.",
          example:
            "That's an intriguing question. Off the top of my head, I'd say education plays the biggest role.",
        },
        phrases: [
          {
            en: "That's an intriguing question — let me think for a second.",
            vi: "Đó là một câu hỏi rất thú vị — để mình suy nghĩ một giây nhé.",
            ipa: "/ðæts ən ɪnˈtriːɡɪŋ ˈkwestʃən let miː θɪŋk fɔːr ə ˈsekənd/",
            pronunciationTip:
              "Nhấn âm 2 'in-TRI-guing' (/ɪnˈtriːɡɪŋ/) và giữ giọng bình tĩnh, tự nhiên.",
            register: "polite",
            chunks: ["That's an intriguing question —", "let me think", "for a second."],
            cloze: {
              target: "intriguing",
              distractors: ["boring", "confused", "sleepy"],
              explain:
                "'an intriguing question' = câu hỏi gợi tò mò, đáng suy ngẫm (nâng cấp từ 'good question').",
            },
          },
          {
            en: "Off the top of my head, I'd point to two main reasons.",
            vi: "Nghĩ nhanh trong đầu ngay lúc này thì mình thấy có hai lý do chính.",
            ipa: "/ɒf ðə tɒp əv maɪ hed aɪd pɔɪnt tə tuː meɪn ˈriːzənz/",
            pronunciationTip:
              "Đọc liền nhịp 'Off the top of my head' và bật rõ /z/ cuối 'reasons'.",
            register: "neutral",
            chunks: ["Off the top of my head,", "I'd point to", "two main reasons."],
            cloze: {
              target: "Off the top of my head",
              distractors: ["On the top of my mind", "In the front of my head", "Out of my brain"],
              explain:
                "Thành ngữ Band 8 giúp mua 2 giây suy nghĩ cực tự nhiên khi gặp câu hỏi bất ngờ.",
            },
          },
          {
            en: "To put it another way, quality matters more than quantity.",
            vi: "Nói theo cách khác thì chất lượng quan trọng hơn số lượng.",
            ipa: "/tə pʊt ɪt əˈnʌðər weɪ ˈkwɒləti ˈmætərz mɔːr ðæn ˈkwɒntəti/",
            pronunciationTip: "Nối 'put_it_another' và phân biệt rõ 'QUA-lity' vs 'QUAN-tity'.",
            register: "formal",
            chunks: ["To put it another way,", "quality matters more", "than quantity."],
            cloze: {
              target: "put it another way",
              distractors: ["say it other road", "speak another line", "tell different side"],
              explain: "'To put it another way' = nói cách khác / diễn giải lại cho rõ ý hơn.",
            },
          },
          {
            en: "Looking at the bigger picture, habits shape our future.",
            vi: "Nhìn ở bức tranh tổng thể hơn, thói quen định hình tương lai của chúng ta.",
            ipa: "/ˈlʊkɪŋ æt ðə ˈbɪɡər ˈpɪktʃər ˈhæbɪts ʃeɪp ˈaʊər ˈfjuːtʃər/",
            pronunciationTip: "Đọc rõ âm /s/ cuối 'habits' và bật nhẹ /p/ cuối 'shape'.",
            register: "formal",
            chunks: ["Looking at", "the bigger picture,", "habits shape our future."],
            cloze: {
              target: "bigger picture",
              distractors: ["larger photo", "wider painting", "taller image"],
              explain: "'Look at the bigger picture' = nhìn bao quát toàn cục thay vì tiểu tiết.",
            },
          },
          {
            en: "All things considered, consistent practice beats raw talent.",
            vi: "Xét trên mọi phương diện, luyện tập đều đặn luôn thắng tài năng bẩm sinh.",
            ipa: "/ɔːl θɪŋz kənˈsɪdərd kənˈsɪstənt ˈpræktɪs biːts rɔː ˈtælənt/",
            pronunciationTip: "Đọc rõ /z/ ở 'things', /d/ ở 'considered' và /s/ cuối 'beats'.",
            register: "formal",
            chunks: ["All things considered,", "consistent practice", "beats raw talent."],
            cloze: {
              target: "All things considered",
              distractors: ["All things thinking", "Every thing regarded", "Whole stuff seen"],
              explain:
                "'All things considered,' = xét tổng thể mọi mặt — câu chốt tuyệt đẹp cho cuối Part 3.",
            },
            vietlish: {
              wrong: "In summary, practice every day win natural talent.",
              why: "Trong văn nói tránh 'In summary' cứng nhắc và động từ 'win' không đi trực tiếp với đối thủ ('beat' mới đúng).",
            },
          },
        ],
        dialogue: {
          context:
            "Phiên thi thử IELTS Speaking cuối lộ trình kết hợp câu hỏi phản xạ nhanh và tổng kết.",
          speakers: { A: "Giám khảo", B: "Bạn" },
          you: "B",
          gist: {
            q: "Theo thí sinh, yếu tố nào quyết định thành công lâu dài khi học một kỹ năng khó?",
            options: [
              "Chỉ cần tài năng bẩm sinh là đủ",
              "Sự kiên trì luyện tập đều đặn và chất lượng học tập mỗi ngày",
              "Học dồn thật nhiều giờ vào một ngày cuối tuần",
            ],
            answer: 1,
          },
          lines: [
            [
              "A",
              "Why do some adults still struggle to master a foreign language?",
              "Vì sao nhiều người trưởng thành vẫn chật vật để làm chủ một ngoại ngữ?",
            ],
            [
              "B",
              "That's an intriguing question — off the top of my head, I'd point to two main reasons: fear of making mistakes and lack of daily speaking practice.",
              "Câu hỏi rất thú vị — nghĩ nhanh thì có hai lý do chính: sợ mắc lỗi và thiếu thực hành nói mỗi ngày.",
            ],
            [
              "A",
              "Does studying for hours once a week help?",
              "Học liền nhiều tiếng mỗi tuần một lần có hiệu quả không?",
            ],
            [
              "B",
              "Not really. To put it another way, quality matters more than quantity when building speaking habits.",
              "Không hẳn. Nói cách khác thì chất lượng quan trọng hơn số lượng khi xây dựng thói quen nói.",
            ],
            [
              "A",
              "So is talent more important than discipline?",
              "Vậy tài năng có quan trọng hơn kỷ luật không?",
            ],
            [
              "B",
              "Looking at the bigger picture, habits shape our future. All things considered, consistent practice beats raw talent.",
              "Nhìn ở bức tranh tổng thể, thói quen định hình tương lai. Xét mọi mặt thì luyện tập đều đặn luôn thắng tài năng bẩm sinh.",
            ],
          ],
          contextualReplies: [
            {
              lineIndex: 1,
              distractors: [
                {
                  text: "Uhm… I don't know, maybe because it's hard.",
                  whyWrong:
                    "Câu quá cụt và ngập ngừng — hãy dùng cụm câu giờ tự nhiên như 'Off the top of my head, I'd point to…'.",
                },
                {
                  text: "On the top of my mind, there are two reasons.",
                  whyWrong: "Sai thành ngữ — cụm đúng là 'Off the top of my head'.",
                },
              ],
            },
            {
              lineIndex: 5,
              distractors: [
                {
                  text: "In summary, practice every day win natural talent.",
                  whyWrong:
                    "Không dùng 'win' trực tiếp với đối thủ ('beat' mới đúng) và 'In summary' hơi cứng trong văn nói.",
                },
                {
                  text: "Let me think for a second about my hometown.",
                  whyWrong: "Lạc đề, giám khảo đang hỏi so sánh giữa tài năng và kỷ luật.",
                },
              ],
            },
          ],
        },
        tip: "Chúc mừng bạn đến chặng Checkpoint cuối lộ trình IELTS! Sau bài này, hãy bấm 'Gọi thoại thực chiến' cùng Sona IELTS Coach để mô phỏng đủ 3 Part liên tục.",
        aiMission: {
          scenario:
            "Sona đóng vai giám khảo IELTS Speaking thi thử ngắn 3 phần (Part 1 → Part 2 mini → Part 3) và chấm phản hồi Band dự kiến cuối phiên.",
          checklist: [
            "Dùng ít nhất 1 cụm câu giờ tự nhiên ('That's an intriguing question' / 'Off the top of my head')",
            "Diễn giải rõ ý bằng 'To put it another way' hoặc 'Looking at the bigger picture'",
            "Chốt câu trả lời bằng 'All things considered'",
          ],
          openingEn:
            "Welcome to your IELTS Speaking checkpoint! Let's start with a quick question: what helps someone become truly confident when speaking a new language?",
          openingVi:
            "Chào mừng đến bài thi thử IELTS Speaking! Bắt đầu bằng một câu nhanh nhé: điều gì giúp một người thực sự tự tin khi nói một ngôn ngữ mới?",
        },
      },
    ],
  },
];
