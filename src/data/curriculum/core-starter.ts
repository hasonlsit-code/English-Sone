import type { Lesson, Unit } from "./types";

const askAgain: Lesson = {
  id: "core-u0-l1",
  kind: "standard",
  title: "Sorry, I don't understand",
  titleVi: "Nghe không kịp thì nói gì",
  goal: "Nói được rằng mình chưa hiểu, nhờ người khác nói lại, nói chậm hoặc giải thích một từ.",
  level: "A1",
  minutes: 8,
  grammarId: "modal-verbs",
  microGrammar: {
    title: "“Can you + động từ” để nhờ người khác",
    rule: "Muốn nhờ, đặt 'Can you' trước động từ nguyên mẫu và thêm 'please' cho nhẹ: 'Can you say that again, please?'. Không thêm 'to' sau 'can'.",
    example: "Can you speak more slowly, please?",
  },
  phrases: [
    {
      en: "Sorry, I don't understand.",
      vi: "Xin lỗi, tôi không hiểu.",
      ipa: "/ˈsɑːri aɪ doʊnt ˌʌndərˈstænd/",
      pronunciationTip: "'understand' nhấn âm cuối: un-der-STAND, đọc đủ /nd/ ở cuối.",
      register: "neutral",
      chunks: ["Sorry,", "I don't", "understand."],
      cloze: {
        target: "don't",
        distractors: ["not", "am not", "no"],
        explain: "Phủ định của động từ thường cần 'don't': 'I don't understand'.",
      },
      vietlish: {
        wrong: "Sorry, I not understand.",
        why: "Dịch thẳng 'tôi không hiểu' nên thiếu 'do': phải là 'I don't understand'.",
      },
    },
    {
      en: "Can you say that again?",
      vi: "Bạn nói lại được không?",
      ipa: "/kæn juː seɪ ðæt əˈɡen/",
      pronunciationTip: "Nối 'that‿again'. Lên giọng nhẹ ở cuối câu.",
      register: "neutral",
      chunks: ["Can you", "say that", "again?"],
      cloze: {
        target: "say",
        distractors: ["to say", "saying", "said"],
        explain: "Sau 'can' là động từ nguyên mẫu, không có 'to'.",
      },
    },
    {
      en: "Can you speak more slowly, please?",
      vi: "Bạn nói chậm hơn giúp tôi nhé?",
      ipa: "/kæn juː spiːk mɔːr ˈsloʊli pliːz/",
      pronunciationTip:
        "Cụm đầu 'sp-' trong 'speak': đọc /s/ rồi vào /p/ ngay, không chêm 'ơ' ở giữa.",
      register: "polite",
      note: "Câu này hoàn toàn lịch sự. Người nói tiếng Anh gặp nó thường xuyên.",
      chunks: ["Can you speak", "more slowly,", "please?"],
      cloze: {
        target: "more slowly",
        distractors: ["more slow than", "very slower", "slowlier"],
        explain: "'Slowly' là trạng từ hai âm tiết, so sánh hơn là 'more slowly'.",
      },
    },
    {
      en: "What does this word mean?",
      vi: "Từ này nghĩa là gì?",
      ipa: "/wʌt dʌz ðɪs wɜːrd miːn/",
      pronunciationTip: "'word' đọc /wɜːrd/, có /d/ cuối. 'mean' kéo dài /iː/.",
      register: "neutral",
      chunks: ["What does", "this word", "mean?"],
      cloze: {
        target: "mean",
        distractors: ["means", "meaning", "to mean"],
        explain: "Đã có 'does' thì động từ chính giữ nguyên mẫu: 'mean'.",
      },
      vietlish: {
        wrong: "What this word mean is?",
        why: "Câu hỏi cần trợ động từ 'does' đứng trước chủ ngữ: 'What does this word mean?'.",
      },
      pattern: {
        template: "What does “[từ]” mean?",
        examples: ["What does “neighbor” mean?", "What does this sign mean?"],
      },
    },
    {
      en: "How do you say this in English?",
      vi: "Cái này tiếng Anh nói thế nào?",
      ipa: "/haʊ də juː seɪ ðɪs ɪn ˈɪŋɡlɪʃ/",
      pronunciationTip: "'English' kết thúc bằng /ʃ/. Chỉ tay vào đồ vật khi hỏi.",
      register: "neutral",
      chunks: ["How do you", "say this", "in English?"],
      cloze: {
        target: "in",
        distractors: ["by", "on", "at"],
        explain: "Nói bằng một thứ tiếng dùng 'in': 'in English', 'in Vietnamese'.",
      },
      vietlish: {
        wrong: "How to say this by English?",
        why: "Câu hỏi đầy đủ cần 'do you', và 'bằng tiếng Anh' là 'in English'.",
      },
    },
    {
      en: "I only speak a little English.",
      vi: "Tôi chỉ nói được một chút tiếng Anh.",
      ipa: "/aɪ ˈoʊnli spiːk ə ˈlɪtl ˈɪŋɡlɪʃ/",
      pronunciationTip: "Nhấn 'ONly' và 'LITtle' để người nghe biết nên nói chậm lại.",
      register: "neutral",
      chunks: ["I only speak", "a little", "English."],
      cloze: {
        target: "a little",
        distractors: ["a few", "a small", "a short"],
        explain: "'English' không đếm được nên dùng 'a little', không dùng 'a few'.",
      },
    },
  ],
  dialogue: {
    context: "Một người nước ngoài mới dọn đến cạnh nhà Mai và sang chào.",
    speakers: { A: "Ben", B: "Mai" },
    you: "B",
    gist: {
      q: "Ben là ai?",
      options: ["Người giao hàng", "Hàng xóm mới của Mai", "Giáo viên tiếng Anh của Mai"],
      answer: 1,
    },
    lines: [
      [
        "A",
        "Hi! I'm your new neighbor. I just moved in yesterday.",
        "Chào bạn! Mình là hàng xóm mới. Mình vừa dọn đến hôm qua.",
      ],
      [
        "B",
        "Sorry, I only speak a little English. Can you speak more slowly, please?",
        "Xin lỗi, tôi chỉ nói được một chút tiếng Anh. Bạn nói chậm hơn giúp tôi nhé?",
      ],
      [
        "A",
        "Of course. My name is Ben. I'm your new neighbor.",
        "Tất nhiên rồi. Mình tên là Ben. Mình là hàng xóm mới của bạn.",
      ],
      [
        "B",
        "Hi Ben, I'm Mai. What does “neighbor” mean?",
        "Chào Ben, mình là Mai. “Neighbor” nghĩa là gì?",
      ],
      ["A", "It means I live next to you.", "Nghĩa là mình sống ngay cạnh nhà bạn."],
      ["B", "Oh, I understand now! Welcome, Ben.", "À, giờ mình hiểu rồi! Chào mừng bạn, Ben."],
      ["A", "Thanks! Where can I park my bike?", "Cảm ơn! Mình để xe đạp ở đâu được nhỉ?"],
      ["B", "Sorry, can you say that again?", "Xin lỗi, bạn nói lại được không?"],
      ["A", "My bike. Where can I park it?", "Xe đạp của mình. Mình để nó ở đâu được?"],
      ["B", "Ah, your bike! You can park it here.", "À, xe đạp! Bạn để ở đây được."],
    ],
    contextualReplies: [
      {
        lineIndex: 1,
        distractors: [
          {
            text: "Yes, yes. OK, OK.",
            whyWrong:
              "Gật cho qua khi chưa hiểu thì cuộc nói chuyện sẽ tắc. Hãy nhờ người ta nói chậm lại.",
          },
          {
            text: "You speak slow. I not understand.",
            whyWrong:
              "Nghe như ra lệnh và thiếu 'don't'. Dùng 'Can you speak more slowly, please?'.",
          },
        ],
      },
      {
        lineIndex: 3,
        distractors: [
          {
            text: "Hi Ben, I'm Mai. What is mean “neighbor”?",
            whyWrong: "Thiếu 'does' và sai trật tự từ: 'What does “neighbor” mean?'.",
          },
          {
            text: "Yes, I have a new neighbor too.",
            whyWrong: "Mai chưa hiểu từ 'neighbor' nên câu này không khớp tình huống.",
          },
        ],
      },
      {
        lineIndex: 7,
        distractors: [
          {
            text: "What? Again!",
            whyWrong: "Quá cụt, dễ nghe thành khó chịu. Thêm 'Sorry' và 'can you…'.",
          },
          {
            text: "I park at school.",
            whyWrong: "Ben hỏi chỗ để xe của Ben, không hỏi Mai để xe ở đâu.",
          },
        ],
      },
    ],
  },
  aiMission: {
    scenario:
      "Sona là người mới chuyển đến khu phố, nói hơi nhanh và dùng một vài từ khó. Khi người học nhờ nói lại, nói chậm hoặc hỏi nghĩa, Sona làm đúng như vậy bằng câu rất ngắn, từ vựng A1.",
    checklist: [
      "Nói rằng bạn chưa hiểu",
      "Nhờ Sona nói lại hoặc nói chậm hơn",
      "Hỏi nghĩa của một từ",
    ],
    openingEn: "Hi there! I just moved in next door. Is there a good bakery nearby?",
    openingVi: "Chào bạn! Mình vừa chuyển đến nhà bên cạnh. Gần đây có tiệm bánh nào ngon không?",
  },
  tip: "Nghe chưa kịp là chuyện bình thường, kể cả với người học lâu. Nói 'Sorry, can you say that again?' luôn tốt hơn gật đầu cho qua.",
};

const spellName: Lesson = {
  id: "core-u0-l2",
  kind: "standard",
  title: "How do you spell your name?",
  titleVi: "Cho biết họ tên và số điện thoại",
  goal: "Cho người khác biết tên, họ và số điện thoại; nhờ hoặc trả lời khi cần đánh vần.",
  level: "A1",
  minutes: 8,
  grammarId: "present-simple",
  microGrammar: {
    title: "“First name” là tên, “family name” là họ",
    rule: "Tiếng Việt viết họ trước, tên sau; nhiều mẫu đơn tiếng Anh hỏi tên trước. Trần Minh sẽ điền: First name: Minh. Family name (hoặc Last name): Tran.",
    example: "My first name is Minh. My family name is Tran.",
  },
  phrases: [
    {
      en: "How do you spell your name?",
      vi: "Tên bạn đánh vần thế nào?",
      ipa: "/haʊ də juː spel jʊr neɪm/",
      pronunciationTip:
        "'spell' kết thúc bằng /l/: đầu lưỡi chạm lợi trên. 'name' có /m/ cuối, khép môi.",
      register: "neutral",
      chunks: ["How do you", "spell", "your name?"],
      cloze: {
        target: "spell",
        distractors: ["spelling", "spells", "to spell"],
        explain: "Sau 'do you' là động từ nguyên mẫu: 'spell'.",
      },
    },
    {
      en: "Let me write it down for you.",
      vi: "Để tôi viết ra cho bạn.",
      ipa: "/let miː raɪt ɪt daʊn fər juː/",
      pronunciationTip: "Chữ 'w' trong 'write' câm: /raɪt/. Nối 'write‿it'.",
      register: "polite",
      chunks: ["Let me", "write it down", "for you."],
      cloze: {
        target: "write it down",
        distractors: ["write down it", "writing it down", "to write it"],
        explain: "Với 'it', đặt 'it' ở giữa: 'write it down', không nói 'write down it'.",
      },
    },
    {
      en: "Yes, that's right.",
      vi: "Vâng, đúng rồi.",
      ipa: "/jes ðæts raɪt/",
      pronunciationTip: "Đọc đủ /ts/ trong 'that's' và /t/ nhẹ cuối 'right'.",
      register: "neutral",
      chunks: ["Yes,", "that's", "right."],
      cloze: {
        target: "that's",
        distractors: ["that", "that are", "those"],
        explain: "Cần động từ 'is': 'that's right' = 'that is right'.",
      },
    },
    {
      en: "My family name is Tran.",
      vi: "Họ của tôi là Trần.",
      ipa: "/maɪ ˈfæməli neɪm ɪz træn/",
      pronunciationTip: "Nối 'name‿is'. Nói chậm phần họ vì người nghe có thể chưa quen.",
      register: "neutral",
      chunks: ["My family name", "is", "Tran."],
      cloze: {
        target: "family name",
        distractors: ["name family", "name of house", "home name"],
        explain: "Họ là 'family name' hoặc 'last name'.",
      },
      vietlish: {
        wrong: "My name family is Tran.",
        why: "Trong tiếng Anh từ bổ nghĩa đứng trước: 'family name', không phải 'name family'.",
      },
      pattern: {
        template: "My family name is [họ]. My first name is [tên].",
        examples: ["My family name is Le.", "My first name is Hoa."],
      },
    },
    {
      en: "My phone number ends in four five six.",
      vi: "Số điện thoại của tôi có đuôi bốn năm sáu.",
      ipa: "/maɪ foʊn ˈnʌmbər endz ɪn fɔːr faɪv sɪks/",
      pronunciationTip: "Giữ âm cuối: 'five' có /v/, 'six' có /ks/. Đọc rời từng số.",
      register: "neutral",
      chunks: ["My phone number", "ends in", "four five six."],
      cloze: {
        target: "ends in",
        distractors: ["end in", "ends to", "ending in"],
        explain: "Chủ ngữ số ít 'my phone number' → 'ends', và đi với 'in'.",
      },
    },
    {
      en: "I'm here to pick up a package.",
      vi: "Tôi đến lấy một gói hàng.",
      ipa: "/aɪm hɪr tə pɪk ʌp ə ˈpækɪdʒ/",
      pronunciationTip: "Nối 'pick‿up‿a'. 'package' nhấn âm đầu: PACK-age.",
      register: "neutral",
      chunks: ["I'm here", "to pick up", "a package."],
      cloze: {
        target: "to pick up",
        distractors: ["for pick up", "picking", "pick up to"],
        explain: "Nói mục đích dùng 'to + động từ': 'I'm here to pick up…'.",
      },
      vietlish: {
        wrong: "I come here for take a package.",
        why: "Mục đích dùng 'to + động từ', không dùng 'for + động từ'. Đến lấy đồ là 'pick up'.",
      },
    },
  ],
  dialogue: {
    context: "Minh xuống quầy lễ tân của tòa nhà để lấy hàng. Nhân viên là người nước ngoài.",
    speakers: { A: "Kate", B: "Minh" },
    you: "B",
    gist: {
      q: "Vì sao Kate hỏi số điện thoại của Minh?",
      options: [
        "Để gọi điện cho Minh vào ngày mai",
        "Vì gói hàng bị mất",
        "Vì có hai gói hàng cùng tên Minh Tran",
      ],
      answer: 2,
    },
    lines: [
      ["A", "Hello! Can I help you?", "Xin chào! Tôi giúp gì được cho bạn?"],
      [
        "B",
        "Hi, I'm here to pick up a package. My name is Minh.",
        "Chào bạn, tôi đến lấy một gói hàng. Tôi tên là Minh.",
      ],
      ["A", "Sorry, how do you spell your name?", "Xin lỗi, tên bạn đánh vần thế nào?"],
      ["B", "Let me write it down for you.", "Để tôi viết ra cho bạn."],
      ["A", "Thank you. M, I, N, H. Is that right?", "Cảm ơn. M, I, N, H. Đúng không ạ?"],
      ["B", "Yes, that's right. My family name is Tran.", "Vâng, đúng rồi. Họ của tôi là Trần."],
      [
        "A",
        "I have two packages for Minh Tran. What's your phone number?",
        "Tôi có hai gói hàng tên Minh Tran. Số điện thoại của bạn là gì?",
      ],
      ["B", "My phone number ends in four five six.", "Số điện thoại của tôi có đuôi bốn năm sáu."],
      ["A", "Great. This one is yours.", "Tốt rồi. Gói này là của bạn."],
      ["B", "Thank you very much!", "Cảm ơn bạn rất nhiều!"],
    ],
    contextualReplies: [
      {
        lineIndex: 1,
        distractors: [
          {
            text: "I want my package now.",
            whyWrong: "Đúng ý nhưng nghe như ra lệnh. Mở bằng 'I'm here to pick up…' lịch sự hơn.",
          },
          {
            text: "No, I can help you.",
            whyWrong: "'Can I help you?' là lời mời giúp khách, không phải lời nhờ bạn giúp.",
          },
        ],
      },
      {
        lineIndex: 5,
        distractors: [
          {
            text: "Yes, that right. My name family is Tran.",
            whyWrong: "Thiếu 'is' ('that's right') và ngược trật tự ('family name').",
          },
          {
            text: "I'm fine, thanks. And you?",
            whyWrong: "Kate đang hỏi viết tên như vậy có đúng không, không hỏi thăm sức khỏe.",
          },
        ],
      },
      {
        lineIndex: 7,
        distractors: [
          {
            text: "My phone is very new.",
            whyWrong:
              "Kate hỏi số điện thoại để biết gói nào của bạn, không hỏi về chiếc điện thoại.",
          },
          {
            text: "My phone number end four five six.",
            whyWrong: "Thiếu -s và thiếu 'in': 'ends in four five six'.",
          },
        ],
      },
    ],
  },
  aiMission: {
    scenario:
      "Sona là lễ tân ở một tòa nhà. Sona hỏi tên, nhờ đánh vần, rồi hỏi ba số cuối điện thoại để tìm gói hàng. Dùng câu ngắn, từ vựng A1. Nhắc người học có thể dùng tên và số giả.",
    checklist: [
      "Nói bạn đến lấy hàng",
      "Cho biết tên và họ, xác nhận cách viết",
      "Đọc ba số cuối điện thoại (dùng số giả cũng được)",
    ],
    openingEn: "Good afternoon! Can I help you?",
    openingVi: "Chào buổi chiều! Tôi giúp gì được cho bạn?",
  },
  tip: "Khi đánh vần, vài chữ rất dễ nhầm: A /eɪ/, E /iː/, I /aɪ/; G /dʒiː/, J /dʒeɪ/; H /eɪtʃ/. Không chắc thì viết ra giấy hoặc điện thoại.",
};

const numbersPrices: Lesson = {
  id: "core-u0-l3",
  kind: "standard",
  title: "Fifteen or fifty?",
  titleVi: "Nghe đúng số và giá tiền",
  goal: "Nghe và nói được số, giá tiền; biết hỏi lại khi không chắc.",
  level: "A1",
  minutes: 8,
  grammarId: "countable-uncountable",
  microGrammar: {
    title: "“-teen” và “-ty”: nghe trọng âm",
    rule: "13–19 thường nhấn phần sau và kéo dài: fif-TEEN. 20, 30… 90 nhấn phần đầu, phần sau ngắn: FIF-ty. Chưa chắc thì hỏi lại từng chữ số: 'One five or five zero?'.",
    example: "Fifteen: one, five. Fifty: five, zero.",
  },
  phrases: [
    {
      en: "Is that fifteen or fifty?",
      vi: "Là mười lăm hay năm mươi?",
      ipa: "/ɪz ðæt ˌfɪfˈtiːn ɔːr ˈfɪfti/",
      pronunciationTip: "fif-TEEN: âm sau dài, có /n/. FIF-ty: âm đầu mạnh, âm sau ngắn.",
      register: "neutral",
      chunks: ["Is that", "fifteen", "or fifty?"],
      cloze: {
        target: "or",
        distractors: ["but", "so", "than"],
        explain: "Hỏi chọn một trong hai dùng 'or' (hay là).",
      },
      pattern: {
        template: "Is that [thirteen / thirty] or [thirty / thirteen]?",
        examples: ["Is that thirteen or thirty?", "Is that sixteen or sixty?"],
      },
    },
    {
      en: "They're three dollars each.",
      vi: "Mỗi cái ba đô.",
      ipa: "/ðer θriː ˈdɑːlərz iːtʃ/",
      pronunciationTip: "'three' bắt đầu bằng /θ/, đặt lưỡi giữa răng. 'dollars' có /z/ cuối.",
      register: "neutral",
      chunks: ["They're", "three dollars", "each."],
      cloze: {
        target: "each",
        distractors: ["every", "all of", "one by"],
        explain: "Giá của từng cái: đặt 'each' ở cuối câu.",
      },
      vietlish: {
        wrong: "Every one three dollar.",
        why: "Câu cần động từ 'are' và 'dollars' số nhiều: 'They're three dollars each'.",
      },
    },
    {
      en: "I'll take two, please.",
      vi: "Cho tôi hai cái.",
      ipa: "/aɪl teɪk tuː pliːz/",
      pronunciationTip: "'I'll' đọc gọn /aɪl/. 'take' có /k/ cuối.",
      register: "polite",
      chunks: ["I'll take", "two,", "please."],
      cloze: {
        target: "I'll take",
        distractors: ["I taking", "I'm take", "I'll to take"],
        explain: "Quyết định mua ngay lúc đó: 'I'll take…'.",
      },
    },
    {
      en: "Can you write the price, please?",
      vi: "Bạn viết giá ra giúp tôi nhé?",
      ipa: "/kæn juː raɪt ðə praɪs pliːz/",
      pronunciationTip: "'price' kết thúc bằng /s/, khác 'prize' /praɪz/ (giải thưởng).",
      register: "polite",
      note: "Rất hữu ích khi nghe số không kịp: đưa điện thoại cho họ bấm số.",
      chunks: ["Can you write", "the price,", "please?"],
      cloze: {
        target: "price",
        distractors: ["prize", "cost money", "pricing of"],
        explain: "'price' = giá tiền. 'prize' = giải thưởng.",
      },
    },
    {
      en: "Here's thirty dollars.",
      vi: "Tôi gửi ba mươi đô.",
      ipa: "/hɪrz ˈθɜːrti ˈdɑːlərz/",
      pronunciationTip: "THIR-ty nhấn âm đầu. Đọc đủ /z/ trong 'here's' và 'dollars'.",
      register: "neutral",
      chunks: ["Here's", "thirty", "dollars."],
      cloze: {
        target: "dollars",
        distractors: ["dollar", "dollar's", "of dollars"],
        explain: "Từ hai trở lên thêm -s: 'thirty dollars'. Riêng 'dong' thường không thêm -s.",
      },
    },
    {
      en: "That's twenty-one dollars in total.",
      vi: "Tổng cộng là hai mươi mốt đô.",
      ipa: "/ðæts ˌtwenti ˈwʌn ˈdɑːlərz ɪn ˈtoʊtl/",
      pronunciationTip: "'twenty-one' đọc liền hai từ, nhấn 'ONE'.",
      register: "neutral",
      chunks: ["That's", "twenty-one dollars", "in total."],
      cloze: {
        target: "in total",
        distractors: ["at total", "on total", "by total"],
        explain: "Tổng cộng = 'in total'.",
      },
    },
  ],
  dialogue: {
    context: "Nam đi chợ cuối tuần khi du lịch nước ngoài và mua quà.",
    speakers: { A: "Seller", B: "Nam" },
    you: "B",
    gist: {
      q: "Nam mua những gì?",
      options: ["Một áo và hai nam châm", "Hai áo và một nam châm", "Chỉ một chiếc áo"],
      answer: 0,
    },
    lines: [
      ["A", "Hi there! These T-shirts are fifteen dollars.", "Chào bạn! Áo thun này mười lăm đô."],
      ["B", "Sorry, is that fifteen or fifty?", "Xin lỗi, là mười lăm hay năm mươi?"],
      ["A", "Fifteen. One, five.", "Mười lăm. Một, năm."],
      ["B", "OK! And how much are the magnets?", "Vâng! Còn nam châm thì bao nhiêu?"],
      ["A", "They're three dollars each.", "Mỗi cái ba đô."],
      [
        "B",
        "I'll take one T-shirt and two magnets, please.",
        "Cho tôi một áo thun và hai nam châm.",
      ],
      ["A", "That's twenty-one dollars in total.", "Tổng cộng là hai mươi mốt đô."],
      ["B", "Can you write the price, please?", "Bạn viết giá ra giúp tôi nhé?"],
      ["A", "Sure. Twenty-one. Here you go.", "Được chứ. Hai mươi mốt. Đây bạn."],
      ["B", "Thank you. Here's thirty dollars.", "Cảm ơn bạn. Tôi gửi ba mươi đô."],
      ["A", "And nine dollars back. Have a nice day!", "Gửi lại bạn chín đô. Chúc một ngày vui!"],
    ],
    contextualReplies: [
      {
        lineIndex: 1,
        distractors: [
          {
            text: "Fifty? Too expensive! Goodbye.",
            whyWrong: "Bạn nghe chưa chắc mà đã bỏ đi. Hãy hỏi lại 'Is that fifteen or fifty?'.",
          },
          {
            text: "I am fifteen years old.",
            whyWrong: "Người bán nói giá áo là mười lăm đô, không hỏi tuổi.",
          },
        ],
      },
      {
        lineIndex: 5,
        distractors: [
          {
            text: "Give me one T-shirt, two magnet.",
            whyWrong: "'Give me' nghe như ra lệnh và 'magnet' thiếu -s. Dùng 'I'll take…, please'.",
          },
          {
            text: "I'll take a taxi, please.",
            whyWrong: "Người bán đang nói giá nam châm, không nói chuyện đi lại.",
          },
        ],
      },
      {
        lineIndex: 9,
        distractors: [
          {
            text: "Here's thirty dollar. Keep it.",
            whyWrong: "Thiếu -s ở 'dollars', và 'Keep it' nghĩa là bạn cho luôn tiền thừa.",
          },
          {
            text: "How much are the magnets?",
            whyWrong: "Bạn đã hỏi và đã chọn mua rồi; lúc này là lúc trả tiền.",
          },
        ],
      },
    ],
  },
  aiMission: {
    scenario:
      "Sona bán đồ lưu niệm ở chợ. Sona nói giá có những số dễ nhầm (thirteen/thirty, fifteen/fifty). Khi người học hỏi lại, Sona đọc từng chữ số. Câu ngắn, từ vựng A1.",
    checklist: ["Hỏi lại một con số", "Nói bạn muốn mua mấy cái", "Đưa tiền và nói số tiền"],
    openingEn: "Hello! This bag is fourteen dollars, and the hats are thirty.",
    openingVi: "Chào bạn! Cái túi này mười bốn đô, còn mũ thì ba mươi.",
  },
  tip: "Ở Việt Nam, giá thường nói theo nghìn: 50.000đ là 'fifty thousand dong'. 'Dong' thường không thêm -s.",
};

/** The very first unit: get someone to repeat, give your name, catch a number. */
export const starterUnit: Unit = {
  id: "core-u0",
  title: "Những câu cứu nguy đầu tiên",
  desc: "Nhờ nói lại, cho biết tên và nghe đúng con số trước khi bước vào các tình huống khác.",
  lessons: [askAgain, spellName, numbersPrices],
};
