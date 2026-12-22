import { alignSpeech, type SpeechAlignment } from "./curriculum";
import { canListen } from "./listen";
import { canRecordWebAudio } from "./web-voice";

export type SpeakingPracticeStyle = "shadow" | "recall" | "personalize";

export type SpeakingIssueCategory =
  "pronunciation" | "intonation" | "grammar" | "vietlish" | "vocabulary" | "missing";

export type SpeakingVerdict = "excellent" | "good" | "fair" | "retry";

export interface SpeakingScores {
  pronunciation: number;
  fluency: number;
  accuracy: number;
  naturalness: number;
}

export interface SpeakingIssue {
  category: SpeakingIssueCategory;
  title: string;
  problem: string;
  fix: string;
  drillPhrase?: string | undefined;
  ipa?: string | undefined;
}

export interface SpeakingEvaluation {
  silent: boolean;
  transcript: string;
  overallScore: number;
  scores: SpeakingScores;
  verdict: SpeakingVerdict;
  summaryVi: string;
  strengthsVi: string[];
  issues: SpeakingIssue[];
  betterVersion?: string | null | undefined;
  betterVersionVi?: string | null | undefined;
  nextStepVi: string;
  source: "ai" | "local";
  mode: "audio" | "text";
}

export interface SpeakingEvalPromptInput {
  targetEn: string;
  targetVi?: string | undefined;
  ipa?: string | undefined;
  pronunciationTip?: string | undefined;
  vietlishWrong?: string | undefined;
  vietlishWhy?: string | undefined;
  partnerPromptEn?: string | undefined;
  context?: string | undefined;
  level?: string | undefined;
  practiceStyle?: SpeakingPracticeStyle | undefined;
  patternTemplate?: string | undefined;
  mode: "audio" | "text";
}

export interface DialogueTurnOutcome {
  lineIndex: number;
  targetEn: string;
  targetVi: string;
  evaluation: SpeakingEvaluation;
  attempts: number;
  firstScore: number;
  bestScore: number;
}

export interface DialogueSpeakingReport {
  turnsCompleted: number;
  audioTurns: number;
  naturalnessTurns: number;
  totalTurns: number;
  overallScore: number;
  scores: SpeakingScores;
  verdict: SpeakingVerdict;
  strengthsVi: string[];
  topIssues: SpeakingIssue[];
  weakLineIndices: number[];
  totalImprovement: number;
}

export const PASS_SPEAKING_SCORE = 70;

export const ISSUE_CATEGORY_META: Record<
  SpeakingIssueCategory,
  { label: string; badgeCls: string; borderCls: string }
> = {
  pronunciation: {
    label: "Phát âm",
    badgeCls: "bg-destructive-soft text-destructive",
    borderCls: "border-l-destructive",
  },
  intonation: {
    label: "Ngữ điệu",
    badgeCls: "bg-lv-b2-soft text-[#7c3aed]",
    borderCls: "border-l-[#7c3aed]",
  },
  grammar: {
    label: "Ngữ pháp",
    badgeCls: "bg-accent-soft text-accent",
    borderCls: "border-l-accent",
  },
  vietlish: {
    label: "Tránh Vietlish",
    badgeCls: "bg-destructive-soft text-destructive",
    borderCls: "border-l-destructive",
  },
  vocabulary: {
    label: "Từ vựng",
    badgeCls: "bg-primary-soft text-primary",
    borderCls: "border-l-primary",
  },
  missing: {
    label: "Thiếu từ",
    badgeCls: "bg-accent-soft text-accent",
    borderCls: "border-l-accent",
  },
};

export const VERDICT_META: Record<
  SpeakingVerdict,
  { label: string; shortLabel: string; toneCls: string; ringCls: string }
> = {
  excellent: {
    label: "Xuất sắc",
    shortLabel: "Xuất sắc",
    toneCls: "bg-success-soft text-success",
    ringCls: "stroke-success",
  },
  good: {
    label: "Rất tốt",
    shortLabel: "Rất tốt",
    toneCls: "bg-primary-soft text-primary",
    ringCls: "stroke-primary",
  },
  fair: {
    label: "Cần chỉnh nhẹ",
    shortLabel: "Cần chỉnh nhẹ",
    toneCls: "bg-accent-soft text-accent",
    ringCls: "stroke-accent",
  },
  retry: {
    label: "Nên luyện lại",
    shortLabel: "Luyện thêm",
    toneCls: "bg-destructive-soft text-destructive",
    ringCls: "stroke-destructive",
  },
};

const VALID_CATEGORIES = new Set<SpeakingIssueCategory>([
  "pronunciation",
  "intonation",
  "grammar",
  "vietlish",
  "vocabulary",
  "missing",
]);

/** Speaking practice works via MediaRecorder + AI audio OR Web Speech API fallback. */
export function canSpeakPractice(): boolean {
  return canRecordWebAudio() || canListen();
}

export function clampScore(value: unknown, fallback = 0): number {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(0, Math.min(100, Math.round(num)));
}

export function verdictForScore(score: number): SpeakingVerdict {
  if (score >= 85) return "excellent";
  if (score >= PASS_SPEAKING_SCORE) return "good";
  if (score >= 50) return "fair";
  return "retry";
}

export function buildSpeakingEvalPrompt(input: SpeakingEvalPromptInput): string {
  const style = input.practiceStyle ?? "shadow";
  const styleRule =
    style === "personalize"
      ? `The learner is creating their OWN personalized sentence using the frame "${input.patternTemplate ?? input.targetEn}" (reference example: "${input.targetEn}"). Reward valid personal variations; do NOT penalize changing the slot words as long as grammar, pronunciation, and naturalness are strong.`
      : style === "recall"
        ? `The learner is speaking from Vietnamese meaning without reading the English script ("active recall"). Accept natural paraphrases that accurately convey "${input.targetVi ?? input.targetEn}" in context — reward naturalness and communicative accuracy, not blind word-for-word matching.`
        : `The learner is practicing speaking this dialogue/target line aloud. Evaluate both how clearly they produced the target sentence and whether any natural minor variation still sounds native.`;

  const audioRule =
    input.mode === "audio"
      ? `You are listening to the learner's ACTUAL spoken audio. Carefully inspect Vietnamese-speaker audio traits: dropped ending consonants (/s/, /z/, /t/, /d/, /k/, /p/), /θ/-/ð/ ("th"), /ʃ/-/s/, missing articles, flat/choppy word-by-word intonation, misplaced stress, and connected speech. Give specific, practical mouth/tongue/rhythm fixes in Vietnamese.`
      : `The learner typed their spoken answer (text-only fallback, no audio). Set scores.pronunciation and scores.fluency to 0. DO NOT invent acoustic pronunciation mistakes; focus your feedback on phrasing, grammar, Vietlish traps, register, and naturalness, plus 1 proactive pronunciation tip for saying the corrected sentence aloud.`;

  const contextLines = [
    `Target English: "${input.targetEn}"`,
    input.targetVi ? `Vietnamese meaning: "${input.targetVi}"` : "",
    input.ipa ? `Reference IPA: ${input.ipa}` : "",
    input.pronunciationTip ? `Lesson pronunciation focus: ${input.pronunciationTip}` : "",
    input.vietlishWrong
      ? `Known Vietlish trap to watch for: "${input.vietlishWrong}" (${input.vietlishWhy ?? ""})`
      : "",
    input.partnerPromptEn ? `Partner just said: "${input.partnerPromptEn}"` : "",
    input.context ? `Conversation situation: ${input.context}` : "",
    `Learner CEFR level: ${input.level ?? "A2"}`,
  ]
    .filter(Boolean)
    .join("\n");

  return `You are Sona, an encouraging, razor-sharp IELTS 8.5 English speaking & pronunciation coach for Vietnamese learners on Sonevo.

${contextLines}

Practice mode: ${styleRule}
Input type: ${audioRule}

Return ONLY valid JSON matching this exact schema:
{
  "silent": false,
  "transcript": "exact verbatim transcript of what the learner actually said (do NOT silently fix errors; if spoken in Vietnamese, transcribe it verbatim)",
  "overallScore": 82,
  "scores": {
    "pronunciation": 78,
    "fluency": 84,
    "accuracy": 86,
    "naturalness": 80
  },
  "summaryVi": "1-2 short, warm Vietnamese sentences evaluating the delivery honestly and specifically (max 38 words).",
  "strengthsVi": ["1-2 short Vietnamese bullet points noting concrete things the learner did well"],
  "issues": [
    {
      "category": "pronunciation | intonation | grammar | vietlish | vocabulary | missing",
      "title": "short Vietnamese title of the mistake (max 10 words)",
      "problem": "what happened vs what is expected (max 22 words, Vietnamese + English examples in quotes)",
      "fix": "concrete, actionable Vietnamese how-to-fix instruction (mouth position, stress, rhythm, or exact replacement, max 32 words)",
      "drillPhrase": "short English word or 2-5 word chunk to practice aloud right now",
      "ipa": "optional US IPA of drillPhrase when helpful, e.g. /aɪst/"
    }
  ],
  "betterVersion": "optional cleaner/more natural English sentence if learner's wording can be improved or had errors; otherwise null",
  "betterVersionVi": "natural Vietnamese meaning of betterVersion (only when betterVersion is non-null, else null)",
  "nextStepVi": "1 concrete, motivating Vietnamese practice step for their retry (max 22 words)"
}

Strict grading rubric:
- If audio is silent, noise-only, or unintelligible: return {"silent":true,"transcript":"","overallScore":0,"scores":{"pronunciation":0,"fluency":0,"accuracy":0,"naturalness":0},"summaryVi":"","strengthsVi":[],"issues":[],"betterVersion":null,"betterVersionVi":null,"nextStepVi":""}.
- Calibrate scores honestly so learners can see real progress:
  - 90–100: Clear, natural, accurate, native-like rhythm and ending sounds.
  - 75–89: Communicates clearly with 1–2 small pronunciation/intonation/phrasing tweaks.
  - 55–74: Understandable, but noticeable dropped endings, missing key words, Vietlish, or hesitant rhythm.
  - 20–54: Incomplete, heavy errors, wrong meaning, or mostly Vietnamese.
- overallScore should roughly reflect the weighted average of the 4 sub-scores for audio only (pronunciation 35%, accuracy 30%, fluency 20%, naturalness 15%).
- Include 0 issues if overallScore >= 93 and no real flaws; otherwise prioritize the 1–3 highest-impact issues so the learner is never overwhelmed.
- Never use markdown asterisks or bullet symbols inside JSON string values. Keep all coaching text in natural Vietnamese.`;
}

function cleanStr(v: unknown, max: number): string {
  if (typeof v !== "string") return "";
  return v.replace(/\*\*/g, "").replace(/\s+/g, " ").trim().slice(0, max);
}

export function sanitizeSpeakingEvalResponse(
  raw: unknown,
  opts: { fallbackTranscript?: string; targetEn: string; mode: "audio" | "text" },
): SpeakingEvaluation {
  const obj = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const transcript =
    opts.mode === "text" && opts.fallbackTranscript
      ? cleanStr(opts.fallbackTranscript, 400)
      : cleanStr(obj["transcript"], 400);
  const silent = obj["silent"] === true || !transcript;

  const rawScores =
    obj["scores"] && typeof obj["scores"] === "object"
      ? (obj["scores"] as Record<string, unknown>)
      : {};

  const required =
    opts.mode === "audio"
      ? ["accuracy", "naturalness", "pronunciation", "fluency"]
      : ["accuracy", "naturalness"];
  const incomplete = required.some((k) => {
    const value = rawScores[k];
    return (
      !(typeof value === "number" || (typeof value === "string" && value.trim())) ||
      !Number.isFinite(Number(value))
    );
  });
  if (silent || incomplete) {
    return {
      silent: true,
      transcript: "",
      overallScore: 0,
      scores: { pronunciation: 0, fluency: 0, accuracy: 0, naturalness: 0 },
      verdict: "retry",
      summaryVi:
        !silent || opts.mode === "text"
          ? "Chưa nhận đủ tiêu chí để chấm điểm. Hãy thử lại hoặc đối chiếu từng từ."
          : "Chưa nghe rõ giọng bạn. Hãy nói gần micro hơn một chút nhé.",
      strengthsVi: [],
      issues: [],
      betterVersion: null,
      betterVersionVi: null,
      nextStepVi: "Nghe lại câu mẫu 1 lần rồi bấm micro đọc chậm, rõ từng cụm từ.",
      source: "ai",
      mode: opts.mode,
    };
  }

  const accuracy = clampScore(rawScores["accuracy"]);
  const naturalness = clampScore(rawScores["naturalness"]);
  const fluency = opts.mode === "text" ? 0 : clampScore(rawScores["fluency"]);
  const pronunciation = opts.mode === "text" ? 0 : clampScore(rawScores["pronunciation"]);
  const weighted = Math.round(
    pronunciation * 0.35 + accuracy * 0.3 + fluency * 0.2 + naturalness * 0.15,
  );
  const overallScore =
    opts.mode === "text"
      ? Math.round(accuracy * 0.6 + naturalness * 0.4)
      : obj["overallScore"] !== undefined && Number.isFinite(Number(obj["overallScore"]))
        ? clampScore(obj["overallScore"], weighted)
        : weighted;

  const strengthsVi = Array.isArray(obj["strengthsVi"])
    ? obj["strengthsVi"]
        .map((s) => cleanStr(s, 140))
        .filter(Boolean)
        .slice(0, 3)
    : [];

  const rawIssues = Array.isArray(obj["issues"]) ? obj["issues"] : [];
  const issues: SpeakingIssue[] = [];
  for (const item of rawIssues.slice(0, 3)) {
    if (!item || typeof item !== "object") continue;
    const rec = item as Record<string, unknown>;
    const rawCat = typeof rec["category"] === "string" ? rec["category"].trim().toLowerCase() : "";
    const category: SpeakingIssueCategory = VALID_CATEGORIES.has(rawCat as SpeakingIssueCategory)
      ? (rawCat as SpeakingIssueCategory)
      : "pronunciation";
    if (opts.mode === "text" && (category === "pronunciation" || category === "intonation"))
      continue;
    const title = cleanStr(rec["title"], 90);
    const problem = cleanStr(rec["problem"], 180);
    const fix = cleanStr(rec["fix"], 260);
    if (!title && !fix) continue;
    const drillPhrase = cleanStr(rec["drillPhrase"], 80) || undefined;
    const ipa = cleanStr(rec["ipa"], 80) || undefined;
    issues.push({
      category,
      title: title || "Điểm cần chỉnh",
      problem:
        problem ||
        (opts.mode === "text"
          ? "Hãy so sánh cách dùng từ với mẫu."
          : "Cần phát âm và nhấn trọng âm rõ hơn ở đoạn này."),
      fix: fix || "Nghe chậm câu mẫu 0.65x rồi đọc đuổi theo 2 lần.",
      drillPhrase,
      ipa,
    });
  }

  const betterVersion = cleanStr(obj["betterVersion"], 220) || null;
  const betterVersionVi = betterVersion ? cleanStr(obj["betterVersionVi"], 220) || null : null;

  const verdict = verdictForScore(overallScore);
  const defaultSummary =
    opts.mode === "text"
      ? "Hãy đối chiếu cách dùng từ và ngữ pháp với câu mẫu."
      : verdict === "excellent"
        ? "Phát âm rõ ràng, nhịp điệu tự nhiên và rất dễ hiểu!"
        : verdict === "good"
          ? "Bạn truyền đạt rõ ý và khá tự nhiên, chỉ cần chỉnh nhẹ một vài chi tiết nhỏ."
          : verdict === "fair"
            ? "Bạn đã bắt được ý chính, hãy luyện rõ hơn các âm cuối và cụm từ còn thiếu nhé."
            : "Câu vừa rồi còn thiếu nhiều từ khóa — nghe mẫu chậm rồi thử lại cùng mình nhé!";

  const summaryVi = cleanStr(obj["summaryVi"], 260) || defaultSummary;
  const nextStepVi =
    cleanStr(obj["nextStepVi"], 180) ||
    (issues[0]?.drillPhrase
      ? `Nghe chậm cụm "${issues[0].drillPhrase}" 2 lần rồi nói lại cả câu.`
      : "Nghe lại câu mẫu tốc độ tự nhiên và thử nói lại dứt khoát hơn.");

  return {
    silent: false,
    transcript,
    overallScore,
    scores: { pronunciation, fluency, accuracy, naturalness },
    verdict,
    summaryVi,
    strengthsVi:
      strengthsVi.length > 0
        ? strengthsVi
        : opts.mode === "text"
          ? []
          : overallScore >= PASS_SPEAKING_SCORE
            ? ["Giữ được ý chính của câu và phản xạ nói tốt."]
            : ["Bạn đã chủ động nói thành tiếng — bước quan trọng nhất để bật phản xạ."],
    issues,
    betterVersion,
    betterVersionVi,
    nextStepVi,
    source: "ai",
    mode: opts.mode,
  };
}

/**
 * Deterministic fallback evaluation when AI server is unavailable or offline.
 * Compares word order and suggests lesson-specific drills.
 */
export function buildLocalSpeakingEvaluation(
  transcript: string,
  targetEn: string,
  opts?: {
    ipa?: string | undefined;
    pronunciationTip?: string | undefined;
    vietlishWrong?: string | undefined;
    vietlishWhy?: string | undefined;
    mode?: "audio" | "text";
  },
): { evaluation: SpeakingEvaluation; alignment: SpeechAlignment } {
  const clean = transcript.trim();
  const alignment = alignSpeech(clean, targetEn);
  const mode = opts?.mode ?? "audio";

  if (!clean) {
    return {
      alignment,
      evaluation: {
        silent: true,
        transcript: "",
        overallScore: 0,
        scores: { pronunciation: 0, fluency: 0, accuracy: 0, naturalness: 0 },
        verdict: "retry",
        summaryVi: "Chưa nhận được lời nói — hãy bật micro và đọc to rõ hơn nhé.",
        strengthsVi: [],
        issues: [],
        betterVersion: null,
        betterVersionVi: null,
        nextStepVi: "Nghe câu mẫu 1 lần rồi đọc lại chậm rãi.",
        source: "local",
        mode,
      },
    };
  }

  const accuracy = Math.round(alignment.score * 100);
  // A transcript only measures overlap. Acoustic properties require audio assessment.
  const pronunciation = 0,
    fluency = 0,
    naturalness = 0;
  const overallScore = accuracy;
  const verdict = verdictForScore(overallScore);

  const issues: SpeakingIssue[] = [];
  if (alignment.missing.length > 0) {
    const sampleMissed = alignment.missing.slice(0, 3).join(", ");
    issues.push({
      category: "missing",
      title: `Chưa rõ ${alignment.missing.length} từ trong câu mẫu`,
      problem: `Hệ thống chưa nhận rõ: "${sampleMissed}".`,
      fix: "Nghe chậm các từ này rồi ghép lại với từ đứng trước và sau trong câu mẫu.",
      drillPhrase: alignment.missing.slice(0, 3).join(" "),
    });
  }
  if (opts?.pronunciationTip && overallScore < 92) {
    issues.push({
      category: "pronunciation",
      title: "Chú ý trọng âm và âm cuối câu này",
      problem: "Người Việt dễ đọc lướt âm cuối hoặc tách rời từng từ khi nói nhanh.",
      fix: opts.pronunciationTip,
      drillPhrase: targetEn,
      ipa: opts.ipa,
    });
  }

  if (alignment.extra.length)
    issues.push({
      category: "vocabulary",
      title: "Từ khác câu mẫu",
      problem: alignment.extra.slice(0, 6).join(" · "),
      fix: "So sánh lại thứ tự từ. Một cách diễn đạt khác vẫn có thể đúng nghĩa.",
    });
  const matchedCount = alignment.words.filter((w) => w.matched).length;
  const strengthsVi: string[] = [];
  if (matchedCount > 0) {
    strengthsVi.push(`Nhận diện khớp ${matchedCount}/${alignment.words.length} từ trong câu mẫu.`);
  }
  const summaryVi =
    "Điểm này chỉ dựa trên các từ khớp với câu mẫu theo đúng thứ tự. Câu diễn đạt khác có thể vẫn đúng nghĩa.";
  return {
    alignment,
    evaluation: {
      silent: false,
      transcript: clean,
      overallScore,
      scores: { pronunciation, fluency, accuracy, naturalness },
      verdict,
      summaryVi,
      strengthsVi,
      issues,
      betterVersion: overallScore < 88 ? targetEn : null,
      betterVersionVi: null,
      nextStepVi:
        alignment.missing.length > 0
          ? `Luyện riêng "${alignment.missing.slice(0, 2).join(" ")}" rồi ghép lại đọc trọn câu.`
          : "Thử đọc lại nhanh hơn một chút theo nhịp tự nhiên của người bản xứ.",
      source: "local",
      mode,
    },
  };
}

/** Combine per-turn speaking outcomes into a unified end-of-dialogue report card. */
export function aggregateDialogueReport(
  outcomes: DialogueTurnOutcome[],
  totalTurns: number,
): DialogueSpeakingReport {
  if (outcomes.length === 0) {
    return {
      turnsCompleted: 0,
      audioTurns: 0,
      naturalnessTurns: 0,
      totalTurns,
      overallScore: 0,
      scores: { pronunciation: 0, fluency: 0, accuracy: 0, naturalness: 0 },
      verdict: "retry",
      strengthsVi: [],
      topIssues: [],
      weakLineIndices: [],
      totalImprovement: 0,
    };
  }

  const audio = outcomes.filter(
    (o) => o.evaluation.source === "ai" && o.evaluation.mode === "audio",
  );
  const ai = outcomes.filter((o) => o.evaluation.source === "ai");
  const avg = (vals: number[]) =>
    !vals.length ? 0 : Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  const overallScore = avg(outcomes.map((o) => o.evaluation.overallScore));
  const scores: SpeakingScores = {
    pronunciation: avg(audio.map((o) => o.evaluation.scores.pronunciation)),
    fluency: avg(audio.map((o) => o.evaluation.scores.fluency)),
    accuracy: avg(outcomes.map((o) => o.evaluation.scores.accuracy)),
    naturalness: avg(ai.map((o) => o.evaluation.scores.naturalness)),
  };

  const strengthsSet = new Set<string>();
  for (const o of outcomes) {
    for (const s of o.evaluation.strengthsVi) {
      if (strengthsSet.size < 3) strengthsSet.add(s);
    }
  }

  // Prioritize issues from lower-scoring turns and deduplicate by normalized title.
  const sortedByWeakest = [...outcomes].sort(
    (a, b) => a.evaluation.overallScore - b.evaluation.overallScore,
  );
  const seenIssue = new Set<string>();
  const topIssues: SpeakingIssue[] = [];
  for (const o of sortedByWeakest) {
    for (const issue of o.evaluation.issues) {
      const key = `${issue.category}:${issue.title.toLowerCase()}`;
      if (seenIssue.has(key)) continue;
      seenIssue.add(key);
      topIssues.push(issue);
      if (topIssues.length >= 4) break;
    }
    if (topIssues.length >= 4) break;
  }

  const weakLineIndices = outcomes
    .filter((o) => o.evaluation.overallScore < 80)
    .map((o) => o.lineIndex);

  const totalImprovement = outcomes.reduce(
    (sum, o) => sum + Math.max(0, o.bestScore - o.firstScore),
    0,
  );

  return {
    turnsCompleted: outcomes.length,
    audioTurns: audio.length,
    naturalnessTurns: ai.length,
    totalTurns,
    overallScore,
    scores,
    verdict: verdictForScore(overallScore),
    strengthsVi: [...strengthsSet],
    topIssues,
    weakLineIndices,
    totalImprovement,
  };
}
