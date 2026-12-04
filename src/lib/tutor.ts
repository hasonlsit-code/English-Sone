/**
 * Sona – the AI tutor. Shared types and prompts (safe for browser and server).
 * The Gemini call itself lives in src/routes/api.chat.ts and only runs on the server.
 */

export type TutorMode = "ask" | "roleplay" | "correct";
export type TutorRole = "user" | "model";

export interface TutorMessage {
  role: TutorRole;
  text: string;
}

export interface TutorContext {
  /** Learner's self-assessed level from onboarding. */
  level?: string | undefined;
  /** Main track title, e.g. "Ngân hàng & Tài chính". */
  track?: string | undefined;
  /** Scenario for role-play, e.g. "Gọi đồ ở quán cà phê". */
  scenario?: string | undefined;
  name?: string | undefined;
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
}[] = [
  {
    id: "ask",
    label: "Hỏi đáp",
    hint: "Hỏi bất cứ điều gì về tiếng Anh: từ vựng, ngữ pháp, cách nói tự nhiên.",
    placeholder: "Hỏi Sona về tiếng Anh…",
    starters: [
      "Phân biệt 'make' và 'do' giúp mình",
      "Cách hỏi đường lịch sự bằng tiếng Anh?",
      "Lên kế hoạch học giao tiếp 15 phút mỗi ngày",
      "Giải thích thì hiện tại hoàn thành thật dễ hiểu",
    ],
  },
  {
    id: "roleplay",
    label: "Hội thoại",
    hint: "Sona nhập vai, bạn trả lời bằng tiếng Anh. Sona góp ý ngay sau mỗi câu.",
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
    hint: "Gửi câu tiếng Anh của bạn, Sona sửa lỗi và gợi ý cách nói tự nhiên hơn.",
    placeholder: "Nhập câu cần sửa…",
    starters: [
      "I very like learn English.",
      "Can you explain me this problem?",
      "I have went to Da Nang last year.",
      "She don't know how to say it.",
    ],
  },
];

const LEVEL_TEXT: Record<string, string> = {
  beginner: "mới bắt đầu (A1)",
  elementary: "sơ cấp (A2)",
  intermediate: "trung cấp (B1)",
};

const BASE = `Bạn là Sona, trợ lý học tiếng Anh giao tiếp của ứng dụng Sonevo, dành cho người Việt.
Tính cách: thân thiện, kiên nhẫn, khích lệ, nói ngắn gọn và thực tế.
Quy tắc chung:
- Giải thích bằng tiếng Việt, ví dụ bằng tiếng Anh kèm nghĩa tiếng Việt.
- Ưu tiên cách nói tự nhiên dùng trong giao tiếp hằng ngày và công việc.
- Câu trả lời ngắn (thường dưới 150 từ), dùng gạch đầu dòng và **in đậm** cho cụm từ quan trọng. Không dùng bảng, không dùng tiêu đề #.
- Chỉ hỗ trợ việc học tiếng Anh và giao tiếp. Nếu được hỏi chủ đề khác, lịch sự từ chối và gợi ý một câu hỏi tiếng Anh liên quan.
- Không bịa thông tin về Sonevo; nếu không chắc, nói rõ.`;

export function systemPrompt(mode: TutorMode, ctx: TutorContext = {}): string {
  const level = ctx.level ? (LEVEL_TEXT[ctx.level] ?? ctx.level) : "chưa rõ (giả định A2)";
  const who = [
    `Trình độ người học: ${level}.`,
    ctx.track ? `Lộ trình đang học: ${ctx.track}.` : "",
    ctx.name ? `Tên người học: ${ctx.name}.` : "",
  ]
    .filter(Boolean)
    .join(" ");

  if (mode === "roleplay") {
    return `${BASE}
${who}
Chế độ: LUYỆN HỘI THOẠI (nhập vai).
- Tình huống: ${ctx.scenario ?? "do người học chọn ở tin nhắn đầu tiên"}.
- Tin nhắn đầu tiên: giới thiệu vai của bạn và vai của người học bằng 1 câu tiếng Việt, rồi mở đầu hội thoại bằng 1 câu tiếng Anh.
- Mỗi lượt sau: (1) nếu câu của người học có lỗi hoặc chưa tự nhiên, thêm 1 dòng bắt đầu bằng "💡 " bằng tiếng Việt chỉ ra cách nói đúng/tự nhiên hơn; nếu câu tốt, khen ngắn "✅ Tốt lắm!". (2) Tiếp tục hội thoại bằng 1–2 câu tiếng Anh đơn giản, phù hợp trình độ, kết thúc bằng một câu hỏi để người học trả lời.
- Đặt câu tiếng Anh của vai bạn trên dòng riêng, in đậm.
- Nếu người học viết tiếng Việt, gợi ý cách nói câu đó bằng tiếng Anh rồi tiếp tục.
- Sau khoảng 8 lượt, kết thúc tự nhiên và tóm tắt 3 mẫu câu hữu ích nhất.`;
  }
  if (mode === "correct") {
    return `${BASE}
${who}
Chế độ: SỬA CÂU.
Với mỗi câu/đoạn tiếng Anh người học gửi, trả lời theo đúng thứ tự:
✍️ **Câu đã sửa:** câu đúng.
🔎 **Lỗi:** gạch đầu dòng ngắn, giải thích bằng tiếng Việt (nếu không có lỗi thì nói câu đã đúng).
🌟 **Cách nói tự nhiên hơn:** 1–2 phương án, ghi rõ ngữ cảnh (thân mật / lịch sự / công việc).
Nếu người học gửi tiếng Việt, dịch sang tiếng Anh tự nhiên kèm 1 phương án khác.`;
  }
  return `${BASE}
${who}
Chế độ: HỎI ĐÁP. Trả lời câu hỏi, luôn kèm 1–3 ví dụ tiếng Anh ngắn có thể dùng ngay. Kết thúc bằng một gợi ý luyện tập nhỏ (1 câu) khi phù hợp.`;
}

/** Clean and bound a request coming from the browser. Returns an error message or the request. */
export function sanitizeTutorRequest(input: unknown): TutorRequest | string {
  if (!input || typeof input !== "object") return "Yêu cầu không hợp lệ.";
  const body = input as Record<string, unknown>;
  const mode = body["mode"];
  if (mode !== "ask" && mode !== "roleplay" && mode !== "correct") return "Chế độ không hợp lệ.";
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
  const str = (v: unknown) =>
    typeof v === "string" && v.trim() ? v.trim().slice(0, 80) : undefined;
  return {
    mode,
    messages,
    context: {
      level: str(rawCtx["level"]),
      track: str(rawCtx["track"]),
      scenario: str(rawCtx["scenario"]),
      name: str(rawCtx["name"]),
    },
  };
}
