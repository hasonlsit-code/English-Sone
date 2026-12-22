import type { GoalId, SelfLevel } from "./preferences";

export interface PlacementQuestion {
  id: string;
  axis: "listening" | "accuracy" | "pragmatics";
  badge: string;
  prompt: string;
  /** Spoken audio played without showing text (listening axis). */
  audio?: string | undefined;
  options: [string, string, string];
  answer: number;
}

/**
 * 6-question (~2–3 minute) diagnostic placement tailored for Vietnamese learners.
 * Evaluates two independent axes often imbalanced in Asian learners ("spiky profile"):
 * 1. Listening decoding (ending sounds, connected speech)
 * 2. Accuracy & pragmatics (Vietlish traps, register, B1+ fluency)
 */
export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: "p1-listen-a1",
    axis: "listening",
    badge: "Nghe hiểu · A1",
    prompt: "Nghe câu sau và chọn ý đúng nhất:",
    audio: "Could I get an iced coffee with less sugar?",
    options: [
      "Cho tôi một ly cà phê nóng nhiều đường?",
      "Cho tôi một ly cà phê đá ít đường được không?",
      "Quán có bán trà sữa ít đá không?",
    ],
    answer: 1,
  },
  {
    id: "p2-listen-a2",
    axis: "listening",
    badge: "Nghe hiểu · A2",
    prompt: "Nghe câu sau và chọn ý đúng nhất:",
    audio: "I'm afraid I can't make it on Saturday. How about Sunday?",
    options: [
      "Tôi sợ đi một mình vào thứ Bảy.",
      "Thứ Bảy này tôi chắc chắn đến được.",
      "Tiếc là thứ Bảy mình bận không đi được. Chủ nhật thì sao?",
    ],
    answer: 2,
  },
  {
    id: "p3-vietlish-a1",
    axis: "accuracy",
    badge: "Tránh Vietlish · A1",
    prompt: "Chọn câu tiếng Anh đúng tự nhiên cho: “Tôi đồng ý với bạn và tôi làm kế toán.”",
    options: [
      "I am agree with you, and I work accountant.",
      "I agree with you, and I work as an accountant.",
      "I'm agreeing with you, and I am work an accountant.",
    ],
    answer: 1,
  },
  {
    id: "p4-collocation-a2",
    axis: "accuracy",
    badge: "Ngữ dụng · A2",
    prompt: "Điền vào chỗ trống: “Could you explain ___ how this card works?”",
    options: ["me", "to me", "for me"],
    answer: 1,
  },
  {
    id: "p5-register-a2",
    axis: "pragmatics",
    badge: "Sắc thái giao tiếp · A2",
    prompt: "Nhân viên hỏi: “Would you mind waiting for two minutes?” — Nếu bạn ĐỒNG Ý chờ, bạn đáp sao?",
    options: [
      "Yes, I mind!",
      "Wait two minutes okay.",
      "Not at all, take your time.",
    ],
    answer: 2,
  },
  {
    id: "p6-fluency-b1",
    axis: "pragmatics",
    badge: "Tư duy B1+ / IELTS",
    prompt: "Trong cuộc họp hoặc thi IELTS, cách nào diễn đạt “đồng ý một phần nhưng có mặt hạn chế” tự nhiên nhất?",
    options: [
      "I agree to some extent. Having said that, there are clear drawbacks.",
      "I am agree half. But very bad also.",
      "Yes, I very like it and no problem.",
    ],
    answer: 0,
  },
];

export interface PlacementResult {
  score: number;
  total: number;
  listeningScore: number;
  listeningTotal: number;
  level: SelfLevel;
  track: string;
  summary: string;
}

/** Recommendation rule combining learner goal, diagnosed/self-assessed level, and work field. */
export function recommendTrack(
  goal: GoalId | undefined,
  level: SelfLevel | undefined,
  workTrack?: string,
) {
  if (level === "beginner") return "pronunciation";
  if (level !== "intermediate") return "core";
  if (goal === "exam") return "ielts";
  if (goal === "travel") return "travel";
  if (goal === "work") return workTrack ?? "office";
  return "ielts";
}

export function evaluatePlacement(
  answers: number[],
  goal: GoalId | undefined,
  workTrack?: string,
): PlacementResult {
  let score = 0;
  let listeningScore = 0;
  let listeningTotal = 0;

  PLACEMENT_QUESTIONS.forEach((q, idx) => {
    const ok = answers[idx] === q.answer;
    if (ok) score++;
    if (q.axis === "listening") {
      listeningTotal++;
      if (ok) listeningScore++;
    }
  });

  let level: SelfLevel;
  let summary: string;

  if (score <= 2 || listeningScore === 0) {
    level = "beginner";
    summary =
      listeningScore === 0 && score >= 3
        ? "Bạn có nền đọc hiểu ổn nhưng tai chưa quen tốc độ & nối âm thật. Bắt đầu bằng 1 tuần Gỡ gốc Phát âm sẽ giúp bạn bật lên rất nhanh!"
        : "Nên xây nền âm chuẩn (âm cuối, nối âm) trước trong 1 tuần với lộ trình Gỡ gốc Phát âm rồi sang Giao tiếp cơ bản.";
  } else if (score <= 4) {
    level = "elementary";
    summary =
      "Bạn đã nắm được nền cơ bản (A1–A2), nhưng còn một vài bẫy Vietlish & ngữ dụng. Lộ trình Giao tiếp cơ bản sẽ khóa chặt phản xạ cho bạn.";
  } else {
    level = "intermediate";
    summary =
      "Nền nghe và ngữ dụng của bạn khá tốt (B1+)! Bạn sẵn sàng đi thẳng vào lộ trình chuyên ngành hoặc Cầu nối B1+ / IELTS Speaking.";
  }

  return {
    score,
    total: PLACEMENT_QUESTIONS.length,
    listeningScore,
    listeningTotal,
    level,
    track: recommendTrack(goal, level, workTrack),
    summary,
  };
}
