import type { Lesson, Unit } from "./types";

const part1Familiar: Lesson = {
  id: "ielts-u0-l1",
  kind: "standard",
  title: "Home, work and hometown",
  titleVi: "Part 1: Nhà ở, công việc, quê quán",
  goal: "Trả lời các câu hỏi quen thuộc của Part 1 về bản thân bằng hai đến ba câu có chi tiết thật.",
  level: "B1",
  minutes: 10,
  grammarId: "present-simple",
  microGrammar: {
    title: "Trả lời thẳng, rồi thêm một chi tiết",
    rule: "Câu đầu trả lời đúng câu hỏi. Câu sau thêm một chi tiết thật: ở đâu, vì sao hoặc cảm thấy thế nào. Không cần từ khó và không nên học thuộc cả bài.",
    example: "An apartment. It's quite small, but it gets a lot of light.",
  },
  phrases: [
    {
      en: "I work in customer service, mostly from home.",
      vi: "Mình làm chăm sóc khách hàng, chủ yếu là làm tại nhà.",
      ipa: "/aɪ wɜːrk ɪn ˈkʌstəmər ˈsɜːrvɪs ˈmoʊstli frʌm hoʊm/",
      pronunciationTip: "Nối 'work‿in'. Đọc /s/ cuối 'service' và /m/ cuối 'home'.",
      register: "neutral",
      chunks: ["I work in", "customer service,", "mostly from home."],
      cloze: {
        target: "work in",
        distractors: ["work a", "working in", "am work in"],
        explain: "Nói về lĩnh vực: 'work in + ngành' (work in banking, work in IT).",
      },
      vietlish: {
        wrong: "I am work customer service.",
        why: "Không ghép 'am' với 'work'; nói về lĩnh vực cần 'in': 'I work in customer service'.",
      },
      pattern: {
        template: "I work in [lĩnh vực], mostly [ở đâu / với ai].",
        examples: [
          "I work in banking, mostly with small businesses.",
          "I work in IT, mostly remotely.",
        ],
      },
    },
    {
      en: "I'm in my final year of a marketing degree.",
      vi: "Mình đang học năm cuối ngành marketing.",
      ipa: "/aɪm ɪn maɪ ˈfaɪnl jɪr əv ə ˈmɑːrkətɪŋ dɪˈɡriː/",
      pronunciationTip: "'degree' nhấn âm sau: de-GREE. 'marketing' nhấn âm đầu.",
      register: "neutral",
      chunks: ["I'm in", "my final year", "of a marketing degree."],
      cloze: {
        target: "in my final year",
        distractors: ["at my final year", "study final year", "on the year final"],
        explain: "Đang học năm thứ mấy: 'in my first / second / final year'.",
      },
    },
    {
      en: "I come from Nam Dinh, but I live in Hanoi now.",
      vi: "Mình quê Nam Định nhưng giờ sống ở Hà Nội.",
      ipa: "/aɪ kʌm frʌm nɑːm dɪn bʌt aɪ lɪv ɪn hæˈnɔɪ naʊ/",
      pronunciationTip: "'live' đọc /lɪv/ ngắn, có /v/ cuối; khác 'leave' /liːv/.",
      register: "neutral",
      chunks: ["I come from", "Nam Dinh,", "but I live in", "Hanoi now."],
      cloze: {
        target: "come from",
        distractors: ["came from in", "am come from", "coming of"],
        explain: "Nói quê quán: 'I come from…' hoặc 'I'm from…', không ghép 'am come'.",
      },
    },
    {
      en: "What I like most about my hometown is the food.",
      vi: "Điều mình thích nhất ở quê là đồ ăn.",
      ipa: "/wʌt aɪ laɪk moʊst əˈbaʊt maɪ ˈhoʊmtaʊn ɪz ðə fuːd/",
      pronunciationTip: "Dừng nhẹ sau 'hometown', rồi nhấn 'FOOD' vì đó là ý chính.",
      register: "neutral",
      chunks: ["What I like most", "about my hometown", "is the food."],
      cloze: {
        target: "is",
        distractors: ["are", "it is", "that"],
        explain: "Cả cụm 'What I like most…' là chủ ngữ số ít, nên chỉ cần 'is'.",
      },
    },
    {
      en: "It's quite small, but it gets a lot of light.",
      vi: "Nó khá nhỏ nhưng nhiều ánh sáng.",
      ipa: "/ɪts kwaɪt smɔːl bʌt ɪt ɡets ə lɑːt əv laɪt/",
      pronunciationTip: "'quite' /kwaɪt/ (khá) khác 'quiet' /ˈkwaɪət/ (yên tĩnh).",
      register: "neutral",
      chunks: ["It's quite small,", "but it gets", "a lot of light."],
      cloze: {
        target: "quite",
        distractors: ["quiet", "enough", "a lot"],
        explain: "'quite small' = khá nhỏ. 'quiet' nghĩa là yên tĩnh.",
      },
    },
    {
      en: "The street is noisy, but I don't mind it that much.",
      vi: "Đường hơi ồn, nhưng mình không thấy phiền lắm.",
      ipa: "/ðə striːt ɪz ˈnɔɪzi bʌt aɪ doʊnt maɪnd ɪt ðæt mʌtʃ/",
      pronunciationTip: "Cụm 'str-' trong 'street' đọc liền, không chêm 'ơ'. Nối 'mind‿it'.",
      register: "neutral",
      chunks: ["The street is noisy,", "but I don't mind it", "that much."],
      cloze: {
        target: "don't mind it",
        distractors: ["not mind it", "don't minding it", "am not mind it"],
        explain: "'I don't mind it' = tôi không thấy phiền.",
      },
    },
  ],
  dialogue: {
    context: "Phần đầu một buổi luyện IELTS Speaking: giám khảo hỏi về bản thân bạn.",
    speakers: { A: "Examiner", B: "Candidate" },
    you: "B",
    gist: {
      q: "Thí sinh nghĩ gì về căn hộ của mình?",
      options: [
        "Rộng nhưng tối và đắt",
        "Nhỏ, ngoài đường hơi ồn, nhưng vẫn thích",
        "Muốn chuyển đi ngay vì quá ồn",
      ],
      answer: 1,
    },
    lines: [
      ["A", "Do you work, or are you a student?", "Bạn đi làm hay đang đi học?"],
      [
        "B",
        "I work in customer service, mostly from home. I like helping people, though some days are long.",
        "Mình làm chăm sóc khách hàng, chủ yếu là làm tại nhà. Mình thích giúp mọi người, dù có hôm khá dài.",
      ],
      ["A", "Do you live in a house or an apartment?", "Bạn sống ở nhà riêng hay căn hộ?"],
      [
        "B",
        "An apartment. It's quite small, but it gets a lot of light.",
        "Căn hộ. Nó khá nhỏ nhưng nhiều ánh sáng.",
      ],
      [
        "A",
        "Is there anything you don't like about it?",
        "Có điều gì ở đó mà bạn không thích không?",
      ],
      [
        "B",
        "Well, the street is noisy, but I don't mind it that much.",
        "À, đường hơi ồn, nhưng mình không thấy phiền lắm.",
      ],
      ["A", "Where do you come from?", "Quê bạn ở đâu?"],
      [
        "B",
        "I come from Nam Dinh, but I live in Hanoi now. What I like most about my hometown is the food.",
        "Mình quê Nam Định nhưng giờ sống ở Hà Nội. Điều mình thích nhất ở quê là đồ ăn.",
      ],
    ],
    contextualReplies: [
      {
        lineIndex: 1,
        distractors: [
          {
            text: "Yes, I am.",
            whyWrong: "Câu hỏi có 'or' cần bạn chọn một vế rồi thêm chi tiết, không trả lời 'Yes'.",
          },
          {
            text: "I am work customer service in home.",
            whyWrong: "Không ghép 'am' với 'work'; 'từ nhà' là 'from home' hoặc 'at home'.",
          },
        ],
      },
      {
        lineIndex: 3,
        distractors: [
          {
            text: "Apartment.",
            whyWrong: "Đúng nhưng quá cụt. Thêm một chi tiết thật để giám khảo có thứ để nghe.",
          },
          {
            text: "My hometown is famous for its food.",
            whyWrong: "Giám khảo hỏi nơi ở hiện tại, chưa hỏi về quê.",
          },
        ],
      },
      {
        lineIndex: 7,
        distractors: [
          {
            text: "I am come from Nam Dinh.",
            whyWrong: "Thừa 'am': 'I come from Nam Dinh' hoặc 'I'm from Nam Dinh'.",
          },
          {
            text: "I came here by bus this morning.",
            whyWrong: "'Where do you come from?' hỏi quê quán, không hỏi sáng nay bạn đi bằng gì.",
          },
        ],
      },
    ],
  },
  aiMission: {
    scenario:
      "Sona hỏi như phần 1 của một buổi luyện IELTS Speaking: công việc hoặc học tập, nơi ở, quê quán, sở thích. Mỗi lượt một câu hỏi ngắn. Cuối buổi góp ý một điểm tốt và một điểm nên sửa, không cho điểm band.",
    checklist: [
      "Trả lời mỗi câu bằng 2–3 câu",
      "Thêm ít nhất một chi tiết thật của bạn",
      "Dùng 'What I like most about… is…' một lần",
    ],
    openingEn: "Let's start with some questions about you. Do you work, or are you a student?",
    openingVi: "Ta bắt đầu bằng vài câu hỏi về bạn nhé. Bạn đi làm hay đang đi học?",
  },
  tip: "Part 1 dài 4–5 phút, hỏi về những chủ đề quen thuộc như nhà ở, gia đình, công việc, học tập và sở thích (ielts.org).",
};

/** Opens the IELTS course: the familiar questions the test itself starts with. */
export const ieltsPart1Unit: Unit = {
  id: "ielts-u0",
  title: "Khởi động Part 1",
  desc: "Nói về bản thân: công việc, nơi ở, quê quán.",
  lessons: [part1Familiar],
};

/** Closes unit `ielts-u3`: the one lesson where the learner talks without a break, as in Part 2. */
export const ieltsLongTurnLesson: Lesson = {
  id: "ielts-u3-l4",
  kind: "standard",
  title: "Your two-minute talk",
  titleVi: "Part 2: Tự nói liền một mạch",
  goal: "Dùng một phút chuẩn bị để ghi ý, rồi tự nói liền một đến hai phút mà không cần ai hỏi thêm.",
  level: "B1",
  minutes: 12,
  grammarId: "present-simple",
  microGrammar: {
    title: "Một phút chuẩn bị: ghi từ khóa, không viết câu",
    rule: "Chia giấy thành 4 ô: Là gì → Bắt đầu khi nào → Diễn ra thế nào → Vì sao quan trọng. Mỗi ô ghi 2–3 từ khóa. Khi nói, đi lần lượt từng ô.",
    example: "walk after dinner → two years ago → 20 min, no phone → clears my head",
  },
  phrases: [
    {
      en: "I'd like to talk about a habit that helps me every day.",
      vi: "Mình muốn nói về một thói quen giúp ích cho mình mỗi ngày.",
      ipa: "/aɪd laɪk tə tɔːk əˈbaʊt ə ˈhæbɪt ðæt helps miː ˈevri deɪ/",
      pronunciationTip: "'habit' nhấn âm đầu, có /t/ cuối. 'helps' giữ cả /lps/.",
      register: "neutral",
      chunks: ["I'd like to talk about", "a habit", "that helps me", "every day."],
      cloze: {
        target: "talk about",
        distractors: ["discuss about", "talk on to", "say about to"],
        explain: "'talk about' có 'about'; còn 'discuss' thì không đi với 'about'.",
      },
      pattern: {
        template: "I'd like to talk about [a place / a skill / a habit] that [vì sao đáng nói].",
        examples: [
          "I'd like to talk about a skill that took me years to learn.",
          "I'd like to talk about a place that makes me feel calm.",
        ],
      },
    },
    {
      en: "I started doing this about two years ago.",
      vi: "Mình bắt đầu làm việc này khoảng hai năm trước.",
      ipa: "/aɪ ˈstɑːrtɪd ˈduːɪŋ ðɪs əˈbaʊt tuː jɪrz əˈɡoʊ/",
      pronunciationTip: "'started' có hai âm tiết: START-ed /ˈstɑːrtɪd/.",
      register: "neutral",
      chunks: ["I started", "doing this", "about two years ago."],
      cloze: {
        target: "started",
        distractors: ["have started", "start", "starting"],
        explain: "Có 'two years ago' nên dùng quá khứ đơn: 'started'.",
      },
      vietlish: {
        wrong: "I have started doing this about two years ago.",
        why: "'ago' chỉ một thời điểm đã qua, đi với quá khứ đơn, không đi với hiện tại hoàn thành.",
      },
    },
    {
      en: "What usually happens is that I walk for twenty minutes.",
      vi: "Thường thì mình đi bộ hai mươi phút.",
      ipa: "/wʌt ˈjuːʒuəli ˈhæpənz ɪz ðæt aɪ wɔːk fɔːr ˈtwenti ˈmɪnɪts/",
      pronunciationTip: "'walk' /wɔːk/ câm chữ l. Đọc /s/ cuối 'minutes'.",
      register: "neutral",
      chunks: ["What usually happens", "is that I walk", "for twenty minutes."],
      cloze: {
        target: "for",
        distractors: ["since", "during", "from"],
        explain: "Khoảng thời gian kéo dài dùng 'for': 'for twenty minutes'.",
      },
    },
    {
      en: "It may sound simple, but it clears my head.",
      vi: "Nghe thì đơn giản, nhưng nó giúp đầu óc mình nhẹ nhõm.",
      ipa: "/ɪt meɪ saʊnd ˈsɪmpl bʌt ɪt klɪrz maɪ hed/",
      pronunciationTip: "Lên nhẹ ở 'simple', ngắt, rồi xuống giọng ở 'head'.",
      register: "neutral",
      chunks: ["It may sound simple,", "but it clears", "my head."],
      cloze: {
        target: "sound",
        distractors: ["sounds", "sounding", "to sound"],
        explain: "Sau 'may' là động từ nguyên mẫu: 'may sound'.",
      },
    },
    {
      en: "If I skip it, I really notice the difference.",
      vi: "Hôm nào bỏ, mình thấy khác hẳn.",
      ipa: "/ɪf aɪ skɪp ɪt aɪ ˈriːəli ˈnoʊtɪs ðə ˈdɪfrəns/",
      pronunciationTip: "Nối 'skip‿it'. 'difference' thường đọc hai âm tiết: DIF-rence.",
      register: "neutral",
      chunks: ["If I skip it,", "I really notice", "the difference."],
      cloze: {
        target: "difference",
        distractors: ["different", "differently", "differ"],
        explain: "Sau 'the' cần danh từ: 'the difference'.",
      },
    },
    {
      en: "So that's why this habit matters to me.",
      vi: "Vì vậy thói quen này quan trọng với mình.",
      ipa: "/soʊ ðæts waɪ ðɪs ˈhæbɪt ˈmætərz tə miː/",
      pronunciationTip: "Xuống giọng ở 'me' để báo rằng bạn đã nói xong.",
      register: "neutral",
      chunks: ["So that's why", "this habit", "matters to me."],
      cloze: {
        target: "matters to",
        distractors: ["matter to", "is matter for", "matters at"],
        explain: "'matter to someone' = quan trọng với ai; chủ ngữ số ít nên thêm -s.",
      },
    },
  ],
  dialogue: {
    context:
      "Part 2: bạn nhận đề, có một phút ghi ý rồi nói một mình. Hãy thử nói liền sáu câu của thí sinh trước khi xem phần dịch.",
    speakers: { A: "Examiner", B: "Candidate" },
    you: "B",
    gist: {
      q: "Thói quen nào được kể trong bài nói?",
      options: [
        "Đọc sách trước khi ngủ",
        "Tập gym mỗi sáng",
        "Đi bộ sau bữa tối và không cầm điện thoại",
      ],
      answer: 2,
    },
    lines: [
      [
        "A",
        "Please describe a small habit that helps you in daily life. Take a minute to make some notes first.",
        "Hãy miêu tả một thói quen nhỏ giúp ích cho bạn trong cuộc sống. Bạn có một phút để ghi ý trước.",
      ],
      [
        "B",
        "I'd like to talk about a habit that helps me every day. It's a short walk after dinner, without my phone.",
        "Mình muốn nói về một thói quen giúp ích cho mình mỗi ngày. Đó là đi bộ một quãng ngắn sau bữa tối, không mang điện thoại.",
      ],
      [
        "B",
        "I started doing this about two years ago. I was working from home, and some days I didn't go outside at all.",
        "Mình bắt đầu làm việc này khoảng hai năm trước. Hồi đó mình làm việc tại nhà, có hôm chẳng ra khỏi cửa.",
      ],
      [
        "B",
        "What usually happens is that I walk for twenty minutes around the lake near my home. Sometimes my sister comes with me, and we talk about our day.",
        "Thường thì mình đi bộ hai mươi phút quanh cái hồ gần nhà. Đôi khi em gái đi cùng, và hai chị em kể nhau nghe chuyện trong ngày.",
      ],
      [
        "B",
        "It may sound simple, but it clears my head. When I get home, I stop thinking about work, and I sleep much better.",
        "Nghe thì đơn giản, nhưng nó giúp đầu óc mình nhẹ nhõm. Về đến nhà là mình thôi nghĩ về công việc và ngủ ngon hơn nhiều.",
      ],
      [
        "B",
        "If I skip it, I really notice the difference. Last month it rained for a whole week, and I felt tired and a bit grumpy.",
        "Hôm nào bỏ, mình thấy khác hẳn. Tháng trước mưa suốt cả tuần, mình thấy mệt và hơi cáu.",
      ],
      [
        "B",
        "So that's why this habit matters to me. It costs nothing, and it gives me a quiet moment at the end of the day.",
        "Vì vậy thói quen này quan trọng với mình. Nó chẳng tốn đồng nào mà cho mình một lúc yên tĩnh vào cuối ngày.",
      ],
      [
        "A",
        "Thank you. Do many of your friends have a similar habit?",
        "Cảm ơn bạn. Nhiều bạn bè của bạn có thói quen tương tự không?",
      ],
      [
        "B",
        "A few of them do, but most prefer the gym. I think walking is easier to keep up.",
        "Vài người có, nhưng đa số thích phòng gym hơn. Mình nghĩ đi bộ dễ duy trì hơn.",
      ],
    ],
    contextualReplies: [
      {
        lineIndex: 1,
        distractors: [
          {
            text: "What do you want me to say?",
            whyWrong: "Part 2 là phần bạn tự nói. Hãy mở bài ngay bằng 'I'd like to talk about…'.",
          },
          {
            text: "I think habits are important for society.",
            whyWrong: "Đề hỏi một thói quen của chính bạn, chưa bàn chuyện xã hội như Part 3.",
          },
        ],
      },
      {
        lineIndex: 8,
        distractors: [
          {
            text: "Yes, I have a similar habit.",
            whyWrong: "Giám khảo hỏi về bạn bè của bạn, không hỏi lại về bạn.",
          },
          {
            text: "Almost my friends go to gym.",
            whyWrong: "'Hầu hết bạn tôi' là 'most of my friends', và cần 'the': 'go to the gym'.",
          },
        ],
      },
    ],
  },
  aiMission: {
    scenario:
      "Sona đưa một đề Part 2 đời thường, nhắc người học ghi ý một phút, rồi để người học nói liền, KHÔNG ngắt lời. Khi người học nói xong, Sona hỏi thêm một câu ngắn, sau đó góp ý về thứ tự ý và một lỗi nên sửa. Không cho điểm band.",
    checklist: [
      "Ghi 4 ô từ khóa trước khi nói",
      "Nói liền ít nhất một phút, đủ mở, thân và kết",
      "Trả lời câu hỏi thêm của giám khảo",
    ],
    openingEn:
      "Here is your topic: describe an object you use every day. Take one minute to make notes, then start when you're ready.",
    openingVi:
      "Đề của bạn: hãy miêu tả một đồ vật bạn dùng mỗi ngày. Dành một phút ghi ý, rồi bắt đầu khi sẵn sàng.",
  },
  tip: "Part 2 kéo dài 3–4 phút, gồm một phút chuẩn bị và phần tự nói tối đa hai phút (ielts.org). Đừng học thuộc cả bài: thang chấm chỉ nhắc đến câu học thuộc ở các mức thấp nhất.",
};
