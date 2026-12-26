import { getLesson, getTrack } from "@/data/curriculum";
import { getPath, pathPosition, type LearningPath, type PathId } from "./paths";
import type { GoalId, LearnerPrefs, SelfLevel } from "./preferences";

export interface PlacementQuestion {
  id: string;
  level: "A1" | "A2" | "B1";
  axis: "listening" | "accuracy" | "pragmatics";
  badge: string;
  prompt: string;
  /** Spoken audio played without showing text (listening axis). */
  audio?: string | undefined;
  options: [string, string, string];
  answer: number;
}

/**
 * Ten questions, easy to hard, three or four per level. The level of each question is the
 * author's judgement and has not been tried on real learners yet.
 */
export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: "n1-listen-a1",
    level: "A1",
    axis: "listening",
    badge: "Nghe",
    prompt: "Nghe và cho biết: bây giờ là mấy giờ?",
    audio: "It's a quarter to seven.",
    options: ["6 giờ 45", "7 giờ 15", "7 giờ 45"],
    answer: 0,
  },
  {
    id: "n2-listen-a1",
    level: "A1",
    axis: "listening",
    badge: "Nghe",
    prompt: "Nghe và cho biết: món màu xanh dương giá bao nhiêu?",
    audio: "The red one is thirty dollars, and the blue one is thirteen.",
    options: ["30 đô", "33 đô", "13 đô"],
    answer: 2,
  },
  {
    id: "n3-form-a1",
    level: "A1",
    axis: "accuracy",
    badge: "Câu đúng",
    prompt: "Chọn từ đúng: “___ your brother work in a bank?”",
    options: ["Is", "Does", "Do"],
    answer: 1,
  },
  {
    id: "n4-listen-a2",
    level: "A2",
    axis: "listening",
    badge: "Nghe",
    prompt: "Nghe và cho biết: hai người sẽ gặp nhau ở đâu?",
    audio: "The café is closed today, so let's meet at the station instead.",
    options: ["Ở quán cà phê", "Ở nhà ga", "Họ không gặp nữa"],
    answer: 1,
  },
  {
    id: "n5-form-a2",
    level: "A2",
    axis: "accuracy",
    badge: "Câu đúng",
    prompt: "Chọn từ đúng: “I ___ him at the airport last Friday.”",
    options: ["have met", "meet", "met"],
    answer: 2,
  },
  {
    id: "n6-reply-a2",
    level: "A2",
    axis: "pragmatics",
    badge: "Đáp lời",
    prompt: "Có người hỏi: “Would you mind waiting a minute?” Bạn ĐỒNG Ý chờ. Bạn đáp thế nào?",
    options: ["Not at all.", "Yes, I would.", "No, thank you."],
    answer: 0,
  },
  {
    id: "n7-listen-b1",
    level: "B1",
    axis: "listening",
    badge: "Nghe",
    prompt: "Nghe và cho biết: người nói đã gọi điện chưa?",
    audio: "I was going to call you, but my phone died.",
    options: [
      "Gọi rồi nhưng không ai nghe máy",
      "Chưa gọi vì điện thoại hết pin",
      "Đang gọi thì bị ngắt giữa chừng",
    ],
    answer: 1,
  },
  {
    id: "n8-listen-b1",
    level: "B1",
    axis: "listening",
    badge: "Nghe",
    prompt: "Nghe và chọn ý đúng:",
    audio: "I would've told you if I'd known.",
    options: [
      "Người nói đã biết nhưng giấu",
      "Người nói sẽ kể khi biết tin",
      "Người nói không biết nên đã không kể",
    ],
    answer: 2,
  },
  {
    id: "n9-form-b1",
    level: "B1",
    axis: "accuracy",
    badge: "Câu đúng",
    prompt: "Chọn từ đúng: “She's lived here ___ 2019, so she knows everyone.”",
    options: ["since", "for", "from"],
    answer: 0,
  },
  {
    id: "n10-meaning-b1",
    level: "B1",
    axis: "pragmatics",
    badge: "Hiểu ý",
    prompt:
      "Bạn hỏi: “How did the interview go?” Người kia đáp: “It could have been better.” Ý họ là gì?",
    options: ["Buổi phỏng vấn rất tốt", "Buổi phỏng vấn chưa tốt lắm", "Buổi phỏng vấn bị dời lại"],
    answer: 1,
  },
];

export interface PlacementAnswer {
  /** null: "Tôi không biết". */
  choice: number | null;
  /** Heard at slow speed: counts for the level, not for the listening score. */
  slow?: boolean | undefined;
  /** The learner could not hear it: left out of the scoring instead of counted as wrong. */
  unheard?: boolean | undefined;
}

export interface PlacementResult {
  /** Undefined when the questions were skipped. */
  score?: number | undefined;
  total: number;
  level: SelfLevel;
  /** Path to follow now. */
  path: PathId;
  startStage: string;
  /** Path the learner asked for; differs from `path` when the basics come first. */
  wanted: PathId;
  workTrack?: string | undefined;
  /** Course holding the first lesson, still read by the phone app. */
  track: string;
  summary: string;
}

type Row = 0 | 1 | 2 | 3;

/** Starting stage per result row (scoring table in PHAN-TICH-CHOT.md, section 5). */
const START_AT: Record<PathId | "office", readonly [string, string, string, string]> = {
  start: ["start-1", "start-2", "start-3", "start-4"],
  deeper: ["start-1", "start-2", "start-3", "deeper-2"],
  ielts: ["start-1", "start-2", "start-4", "ielts-1"],
  field: ["field-0", "field-0", "field-1", "field-1"],
  // Every office lesson is B1 or harder, so the basics come first.
  office: ["field-0", "start-3", "start-4", "field-1"],
};

const LEVEL_OF_ROW: readonly SelfLevel[] = ["beginner", "elementary", "elementary", "intermediate"];

/** Three wrong answers at the easiest level settle the result. */
export function shouldStopEarly(answers: readonly PlacementAnswer[]) {
  const easiest = PLACEMENT_QUESTIONS.filter((q) => q.level === "A1").length;
  return (
    answers.length === easiest &&
    !answers.some((a) => a.unheard) &&
    answers.every((a, i) => a.choice !== PLACEMENT_QUESTIONS[i]!.answer)
  );
}

function resultFor(
  row: Row,
  wanted: PathId,
  workTrack: string | undefined,
  summary: string,
  capped = false,
): PlacementResult {
  const field = wanted === "field" && !!workTrack;
  let startStage = START_AT[field && workTrack === "office" ? "office" : wanted][row];
  // Little of the listening was right: go through the sound lessons of the beginner path.
  if (capped && startStage.startsWith("start-") && startStage > "start-2") startStage = "start-2";
  const path = startStage.split("-")[0] as PathId;
  const stages = getPath(path, workTrack)!;
  const first = pathPosition(stages, {}, startStage).next!;
  return {
    total: PLACEMENT_QUESTIONS.length,
    level: LEVEL_OF_ROW[row]!,
    path,
    startStage,
    wanted,
    workTrack: field ? workTrack : undefined,
    track: getLesson(first.id)!.track.id,
    summary,
  };
}

const BEGINNER_SUMMARY = "Bắt đầu từ những câu ngắn hay dùng nhất, xen vài bài phát âm.";

/** For people who say they can barely speak yet, and for everyone who skips the questions. */
export function beginnerResult(wanted: PathId, workTrack?: string | undefined): PlacementResult {
  return resultFor(0, wanted, workTrack, BEGINNER_SUMMARY);
}

export function evaluatePlacement(
  answers: readonly PlacementAnswer[],
  wanted: PathId,
  workTrack?: string | undefined,
): PlacementResult {
  const right = { A1: 0, A2: 0, B1: 0 };
  const asked = { A1: 0, A2: 0, B1: 0 };
  let heard = 0;
  let sound = true;
  PLACEMENT_QUESTIONS.forEach((q, i) => {
    const a = answers[i];
    if (a?.unheard) {
      sound = false;
      return;
    }
    asked[q.level]++;
    if (!a || a.choice !== q.answer) return;
    right[q.level]++;
    if (q.axis === "listening" && !a.slow) heard++;
  });
  const score = right.A1 + right.A2 + right.B1;

  // Two of three, and three of four for B1; the same share of what is left without sound.
  const enough = {
    A1: right.A1 >= Math.ceil((asked.A1 * 2) / 3),
    A2: right.A2 >= Math.ceil((asked.A2 * 2) / 3),
    B1: right.B1 >= Math.ceil((asked.B1 * 3) / 4),
  };
  let row: Row = !enough.A1 ? 0 : !enough.A2 ? 1 : !enough.B1 ? 2 : 3;
  const weakEar = sound && heard <= 1;
  if (weakEar && row > 1) row = 1;

  const good = ["câu ngắn quen thuộc"];
  if (enough.A2) good.push("câu hằng ngày");
  if (enough.B1) good.push("câu dài hơn");
  const ear = !sound
    ? " Kết quả chưa tính phần nghe. Bài nào thấy nhanh quá, bạn lùi lại một chặng."
    : weakEar
      ? " Phần nghe nên tập thêm, nên bạn đi qua các bài về âm trước."
      : heard < 5
        ? " Nghe câu dài nên tập thêm."
        : "";
  const summary = !enough.A1 ? BEGINNER_SUMMARY : `Bạn làm tốt phần ${good.join(", ")}.${ear}`;
  return { ...resultFor(row, wanted, workTrack, summary, weakEar), score };
}

/** The learner insists on the path they came for: start at its first real stage. */
export function insistOnWanted(result: PlacementResult): PlacementResult {
  const path = getPath(result.wanted, result.workTrack)!;
  const startStage = `${result.wanted}-1`;
  const first = path.stages.find((s) => s.id === startStage)!.lessonIds[0]!;
  return { ...result, path: result.wanted, startStage, track: getLesson(first)!.track.id };
}

export function resultPath(result: PlacementResult): LearningPath {
  return getPath(result.path, result.workTrack)!;
}

export function resultLesson(result: PlacementResult) {
  return pathPosition(resultPath(result), {}, result.startStage).next!;
}

/** Everything a result changes in the learner's preferences. */
export function prefsFromResult(result: PlacementResult): LearnerPrefs {
  return {
    onboarded: true,
    path: result.path,
    startStage: result.startStage,
    startLesson: undefined,
    workTrack: result.workTrack,
    track: result.track,
    goal: goalOf(result.wanted, result.workTrack),
    level: result.level,
    placementScore: result.score,
  };
}

/** The phone app and Sona still read a goal. */
export function goalOf(path: PathId, workTrack?: string | undefined): GoalId {
  if (path === "ielts") return "exam";
  if (path === "field") return workTrack === "travel" ? "travel" : "work";
  return "daily";
}

/** Reads a result saved by the earlier six-question version. */
export function upgradeOldResult(old: {
  level: SelfLevel;
  track: string;
  goal?: GoalId | undefined;
}): PlacementResult | undefined {
  if (!getTrack(old.track)) return undefined;
  const row: Row = old.level === "beginner" ? 0 : old.level === "elementary" ? 1 : 3;
  const summary = "Gợi ý từ lần bạn trả lời trước.";
  if (old.track === "core" || old.track === "pronunciation") {
    return resultFor(row === 3 ? 2 : row, "start", undefined, summary);
  }
  if (old.track === "ielts") {
    return resultFor(3, old.goal === "exam" ? "ielts" : "deeper", undefined, summary);
  }
  return resultFor(3, "field", old.track, summary);
}
