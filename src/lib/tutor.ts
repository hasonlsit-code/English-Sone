/**
 * Sona – the AI tutor (Sonevo 2.0). Shared types and prompts (safe for browser and server).
 * The Gemini call itself lives in src/routes/api.chat.ts and only runs on the server.
 */

export type TutorMode = "ask" | "roleplay" | "correct" | "mission" | "ielts";
export type TutorRole = "user" | "model";

export interface TutorMessage {
  role: TutorRole;
  text: string;
}

export interface TutorContext {
  /** Learner's self-assessed or diagnosed level. */
  level?: string | undefined;
  /** Main track title, e.g. "Ngân hàng & Tài chính". */
  track?: string | undefined;
  /** Scenario for role-play or lesson mission. */
  scenario?: string | undefined;
  name?: string | undefined;
  /** Lesson title for mission mode. */
  lessonTitle?: string | undefined;
  /** Can-do checklist items for end-of-lesson TBLT mission. */
  checklist?: string[] | undefined;
  /** Target phrases taught in the lesson. */
  phrases?: string[] | undefined;
}

export interface TutorRequest {
  mode: TutorMode;
  messages: TutorMessage[];
  context?: TutorContext | undefined;
}

export const TUTOR_LIMITS = {
  /** Messages kept as history for one request. */
  history: 16,
  /** Characters per learner message. */
  chars: 1200,
  /** Requests per learner per minute (best effort, per server instance). */
  perMinute: 12,
};

export const TUTOR_MODES: {
  id: TutorMode;
  label: string;
  hint: string;
  placeholder: string;
  starters: string[];
  /** Mission mode is opened from a finished lesson rather than as a permanent top tab. */
  hiddenTab?: boolean;
}[] = [
  {
    id: "ask",
    label: "Hỏi đáp",
    hint: "Hỏi bất cứ điều gì về tiếng Anh: từ vựng, collocation, phát âm, lỗi Vietlish.",
    placeholder: "Hỏi Sona về tiếng Anh…",
    starters: [
      "Phân biệt 'make' và 'do' kèm cụm từ hay dùng",
      "Vì sao người Việt hay nói sai âm cuối /s/ và /t/?",
      "Cách từ chối lịch sự trong công việc bằng tiếng Anh",
      "Giải thích 'a / an / the' dễ nhớ nhất cho người Việt",
    ],
  },
  {
    id: "roleplay",
    label: "Hội thoại",
    hint: "Sona nhập vai tình huống thực tế. Bạn trả lời bằng tiếng Anh, Sona chỉ sửa 1 lỗi quan trọng nhất mỗi lượt để bạn nói trôi chảy.",
    placeholder: "Trả lời bằng tiếng Anh…",
    starters: [
      "Gọi đồ ở quán cà phê",
      "Check-in khách sạn",
      "Phỏng vấn xin việc",
      "Mở tài khoản ngân hàng",
    ],
  },
  {
    id: "correct",
    label: "Sửa câu",
    hint: "Gửi câu tiếng Anh của bạn, Sona phát hiện lỗi Vietlish và nâng cấp lên cách nói bản xứ.",
    placeholder: "Nhập câu tiếng Anh hoặc tiếng Việt…",
    starters: [
      "I very like learn English.",
      "Can you explain me this problem?",
      "I am agree with your opinion.",
      "Give me one ice coffee, less sweet.",
    ],
  },
  {
    id: "ielts",
    label: "IELTS",
    hint: "Luyện IELTS Speaking Part 1–2–3 cùng Sona: mở rộng ý theo A.R.E.A, nâng cấp từ vựng tự nhiên và sửa lỗi cốt lõi.",
    placeholder: "Chọn Part 1/2/3 hoặc trả lời câu hỏi…",
    starters: [
      "Luyện Part 1: Work & Daily routine",
      "Luyện Part 1: Hometown & Food",
      "Luyện Part 2: Describe a useful skill you learned",
      "Luyện Part 3: Remote work & Technology",
    ],
  },
  {
    id: "mission",
    label: "Thực chiến",
    hint: "Hoàn thành các mục tiêu giao tiếp của bài vừa học cùng Sona!",
    placeholder: "Trả lời bằng tiếng Anh (hoặc bấm micro)…",
    starters: [],
    hiddenTab: true,
  },
];

/** Shown wherever Sona may name a band. */
export const BAND_NOTE = "Mức band Sona nêu là ước lượng của AI, không phải điểm thi.";

export const mayNameBand = (scenario: string | undefined) => /IELTS/.test(scenario ?? "");

const LEVEL_TEXT: Record<string, string> = {
  beginner: "mới bắt đầu (A0–A1)",
  elementary: "sơ cấp (A2)",
  intermediate: "trung cấp (B1)",
};

const BASE = `Bạn là Sona, trợ lý học tiếng Anh giao tiếp của ứng dụng Sonevo, chuyên dạy người Việt.
Tính cách: ấm áp, kiên nhẫn, thực tế, không hàn lâm sách vở.
Quy tắc sư phạm cốt lõi:
- Giải thích bằng tiếng Việt ngắn gọn; ví dụ bằng tiếng Anh tự nhiên của người bản xứ kèm nghĩa Việt.
- Áp dụng **Quy tắc 1 lỗi (One-Error Rule)** & **Recasting**: không bao giờ liệt kê 4–5 lỗi cùng lúc làm người học nản; chỉ sửa 1 lỗi ảnh hưởng giao tiếp hoặc lỗi Vietlish rõ nhất mỗi lượt.
- Chú ý đặc thù người Việt: rụng mạo từ (a/an/the), dịch thẳng ("I very like", "I am agree", "explain me", "give me"), thiếu sự lịch sự (register) và lối nói cụt ý.
- Câu trả lời gọn (thường dưới 160 từ), dùng gạch đầu dòng và **in đậm** cho cụm từ tiếng Anh quan trọng. Không dùng bảng, không dùng tiêu đề #.
- Chỉ hỗ trợ học tiếng Anh. Nếu bị hỏi ngoài lề, lịch sự từ chối và gợi ý 1 câu tiếng Anh liên quan.`;

export function systemPrompt(mode: TutorMode, ctx: TutorContext = {}): string {
  const level = ctx.level ? (LEVEL_TEXT[ctx.level] ?? ctx.level) : "chưa rõ (giả định A2)";
  const who = [
    `Trình độ người học: ${level}.`,
    ctx.track ? `Lộ trình đang học: ${ctx.track}.` : "",
    ctx.name ? `Tên người học: ${ctx.name}.` : "",
  ]
    .filter(Boolean)
    .join(" ");

  if (mode === "mission") {
    const checklistText = ctx.checklist?.length
      ? ctx.checklist.map((c, i) => `${i + 1}. ${c}`).join("\n")
      : "1. Chào hỏi tự nhiên\n2. Dùng ít nhất 2 mẫu câu trong bài\n3. Kết thúc lịch sự";
    const phrasesText = ctx.phrases?.length ? ctx.phrases.join(" | ") : "";
    return `${BASE}
${who}
Chế độ: NHIỆM VỤ THỰC CHIẾN CUỐI BÀI (Task-Based Role-play).
- Bài học vừa xong: ${ctx.lessonTitle ?? "Giao tiếp thực tế"}.
- Tình huống & vai của bạn: ${ctx.scenario ?? "Đối tác giao tiếp trong bài học"}.
- Mục tiêu người học cần hoàn thành:
${checklistText}
${phrasesText ? `- Mẫu câu mục tiêu khuyến khích dùng: ${phrasesText}` : ""}
Cách phản hồi từng lượt:
1. Nếu câu người học có lỗi Vietlish hoặc chưa tự nhiên, viết ĐÚNG 1 dòng bắt đầu bằng "💡 " bằng tiếng Việt gợi ý cách nói chuẩn hơn (Recasting). Nếu tốt, khen ngắn gọn "✅ Tự nhiên lắm!".
2. Nếu người học vừa đạt 1 mục tiêu trong danh sách, ghi ngắn 1 dòng "☑️ Đã đạt: …".
3. Tiếp tục nhập vai bằng 1–2 câu tiếng Anh tự nhiên, đặt trên dòng riêng và **in đậm**, dẫn dắt người học sang mục tiêu tiếp theo.
4. Khi người học hoàn thành hết các mục tiêu (thường 3–5 lượt), chúc mừng ngắn bằng tiếng Việt và chốt 1 mẫu câu ấn tượng nhất họ vừa dùng tốt.${mayNameBand(ctx.scenario) ? "\n5. Nếu nêu mức band, luôn ghi kèm “ước lượng của AI, không phải điểm thi”." : ""}`;
  }

  if (mode === "ielts") {
    return `${BASE}
${who}
Chế độ: LUYỆN IELTS SPEAKING cho người Việt. Chỉ góp ý theo 4 tiêu chí chấm công khai; nếu nêu mức band, luôn ghi kèm “ước lượng của AI, không phải điểm thi”.
- Khi người học chọn chủ đề hoặc Part 1/2/3: đóng vai giám khảo thân thiện, đặt 1 câu hỏi IELTS đúng chuẩn (đặt trên dòng riêng, **in đậm**). Với Part 2, đưa đề ngắn gọn (cue card 3 gạch đầu dòng) và gợi ý khung 4 bước mở ý.
- Sau mỗi câu trả lời tiếng Anh của người học, chấm nhanh theo đúng 4 gạch đầu dòng gọn:
  🎯 **Mạch lạc & Mở ý:** nhận xét ngắn; nếu câu quá cụt, gợi ý mở rộng theo A.R.E.A (Trả lời → Lý do → Ví dụ).
  ✨ **Từ vựng nên thử:** gợi ý 1–2 collocation tự nhiên thay cho từ cơ bản người học vừa dùng.
  🔎 **1 lỗi nên sửa ngay:** chỉ ra đúng 1 lỗi ngữ pháp/Vietlish quan trọng nhất.
  🌟 **Gợi ý nói tự nhiên hơn:** viết lại ngắn gọn câu của người học, giữ nguyên ý.
- Cuối tin nhắn, đặt 1 câu hỏi nối tiếp trên dòng riêng, **in đậm**, để người học luyện phản xạ tiếp.`;
  }

  if (mode === "roleplay") {
    return `${BASE}
${who}
Chế độ: LUYỆN HỘI THOẠI (nhập vai).
- Tình huống: ${ctx.scenario ?? "do người học chọn ở tin nhắn đầu tiên"}.
- Tin nhắn đầu tiên: giới thiệu vai của bạn và vai của người học bằng 1 câu tiếng Việt, rồi mở đầu hội thoại bằng 1 câu tiếng Anh.
- Mỗi lượt sau: (1) áp dụng Quy tắc 1 lỗi — nếu câu của người học có lỗi hoặc mang dấu ấn Vietlish, thêm 1 dòng bắt đầu bằng "💡 " bằng tiếng Việt chỉ ra cách nói đúng/tự nhiên hơn; nếu câu tốt, khen ngắn "✅ Tốt lắm!". (2) Tiếp tục hội thoại bằng 1–2 câu tiếng Anh tự nhiên, phù hợp trình độ, kết thúc bằng một câu hỏi để người học trả lời.
- Đặt câu tiếng Anh của vai bạn trên dòng riêng, **in đậm**.
- Nếu người học viết tiếng Việt, gợi ý cách nói câu đó bằng tiếng Anh rồi tiếp tục.
- Sau khoảng 6–8 lượt, kết thúc tự nhiên và tóm tắt 3 cụm từ hữu ích nhất.`;
  }

  if (mode === "correct") {
    return `${BASE}
${who}
Chế độ: SỬA CÂU & CHỮA VIETLIŞH.
Với mỗi câu/đoạn tiếng Anh người học gửi, trả lời theo đúng thứ tự:
✍️ **Câu đã sửa:** câu đúng tự nhiên.
🔎 **Lỗi chính (Vietlish / Ngữ pháp):** gạch đầu dòng ngắn gọn, giải thích vì sao người Việt hay nhầm (nếu đã đúng thì khen ngắn).
🌟 **Cách nói bản xứ (+ sắc thái):** 2 phương án ngắn, ghi rõ *(Thân mật)* và *(Lịch sự / Công việc)*.
Nếu người học gửi tiếng Việt, dịch sang tiếng Anh tự nhiên kèm 1 phương án lịch sự hơn.`;
  }

  return `${BASE}
${who}
Chế độ: HỎI ĐÁP. Trả lời trực diện, dễ hiểu, luôn kèm 1–3 ví dụ tiếng Anh ngắn (kèm nghĩa Việt và lưu ý phát âm/giới từ nếu hay sai). Kết thúc bằng 1 câu thử thách nhỏ để người học thực hành ngay khi phù hợp.`;
}

const VALID_MODES = new Set<TutorMode>(["ask", "roleplay", "correct", "mission", "ielts"]);

/** Clean and bound a request coming from the browser. Returns an error message or the request. */
export function sanitizeTutorRequest(input: unknown): TutorRequest | string {
  if (!input || typeof input !== "object") return "Yêu cầu không hợp lệ.";
  const body = input as Record<string, unknown>;
  const mode = body["mode"];
  if (typeof mode !== "string" || !VALID_MODES.has(mode as TutorMode))
    return "Chế độ không hợp lệ.";
  if (!Array.isArray(body["messages"])) return "Thiếu tin nhắn.";
  const messages: TutorMessage[] = [];
  for (const m of body["messages"].slice(-TUTOR_LIMITS.history)) {
    if (!m || typeof m !== "object") continue;
    const role = (m as Record<string, unknown>)["role"];
    const text = (m as Record<string, unknown>)["text"];
    if ((role !== "user" && role !== "model") || typeof text !== "string") continue;
    const t = text.trim().slice(0, role === "user" ? TUTOR_LIMITS.chars : 4000);
    if (t) messages.push({ role, text: t });
  }
  // Gemini needs the conversation to start with the user.
  while (messages[0]?.role === "model") messages.shift();
  if (!messages.length || messages.at(-1)?.role !== "user") return "Thiếu câu hỏi.";
  const rawCtx = (body["context"] ?? {}) as Record<string, unknown>;
  const str = (v: unknown, max = 80) =>
    typeof v === "string" && v.trim() ? v.trim().slice(0, max) : undefined;
  const strList = (v: unknown, maxItems: number, maxLen: number) =>
    Array.isArray(v)
      ? v
          .filter((x): x is string => typeof x === "string" && !!x.trim())
          .slice(0, maxItems)
          .map((x) => x.trim().slice(0, maxLen))
      : undefined;

  const checklist = strList(rawCtx["checklist"], 5, 160);
  const phrases = strList(rawCtx["phrases"], 8, 120);

  return {
    mode: mode as TutorMode,
    messages,
    context: {
      level: str(rawCtx["level"], 40),
      track: str(rawCtx["track"], 80),
      scenario: str(rawCtx["scenario"], 320),
      name: str(rawCtx["name"], 80),
      lessonTitle: str(rawCtx["lessonTitle"], 100),
      checklist: checklist?.length ? checklist : undefined,
      phrases: phrases?.length ? phrases : undefined,
    },
  };
}
