import { describe, expect, it } from "vitest";

import { GUEST_TRIAL_SCENARIOS, getGuestTrial, pickGuestTrialForLesson } from "@/lib/guest-trial";
import {
  PASS_SPEAKING_SCORE,
  aggregateDialogueReport,
  buildLocalSpeakingEvaluation,
  buildSpeakingEvalPrompt,
  clampScore,
  sanitizeSpeakingEvalResponse,
  verdictForScore,
  type DialogueTurnOutcome,
} from "@/lib/speaking-eval";

describe("speaking evaluation prompt & sanitizer", () => {
  it("builds tailored prompts for shadow, recall, and personalize audio/text modes", () => {
    const shadowPrompt = buildSpeakingEvalPrompt({
      targetEn: "Could I get an iced latte, please?",
      targetVi: "Cho tôi một ly latte đá nhé.",
      ipa: "/kʊd aɪ ɡet ən aɪst ˈlɑːteɪ pliːz/",
      pronunciationTip: "Bật rõ âm /t/ cuối 'iced'.",
      vietlishWrong: "Give me one ice latte.",
      vietlishWhy: "Nghe như ra lệnh.",
      partnerPromptEn: "Hi! What can I get for you?",
      context: "Gọi đồ uống ở quán cà phê",
      level: "A2",
      practiceStyle: "shadow",
      mode: "audio",
    });
    expect(shadowPrompt).toContain("Could I get an iced latte, please?");
    expect(shadowPrompt).toContain("ACTUAL spoken audio");
    expect(shadowPrompt).toContain("Give me one ice latte.");
    expect(shadowPrompt).toContain("Hi! What can I get for you?");

    const recallPrompt = buildSpeakingEvalPrompt({
      targetEn: "I'd like a table for two.",
      targetVi: "Tôi muốn đặt bàn cho hai người.",
      practiceStyle: "recall",
      mode: "text",
    });
    expect(recallPrompt).toContain("active recall");
    expect(recallPrompt).toContain("DO NOT invent acoustic pronunciation mistakes");

    const personalPrompt = buildSpeakingEvalPrompt({
      targetEn: "I've worked in marketing for three years.",
      patternTemplate: "I've worked in [field] for [duration].",
      practiceStyle: "personalize",
      mode: "audio",
    });
    expect(personalPrompt).toContain("I've worked in [field] for [duration].");
  });

  it("sanitizes AI JSON output, clamps out-of-range scores, and normalizes issues", () => {
    const res = sanitizeSpeakingEvalResponse(
      {
        silent: false,
        transcript: "Could I get an **ice** latte please",
        overallScore: 140,
        scores: {
          pronunciation: 78.6,
          fluency: -10,
          accuracy: 92,
          naturalness: 84,
        },
        summaryVi: "Nói rõ ý, chú ý âm cuối /t/ ở **iced**.",
        strengthsVi: ["Ngữ điệu lịch sự, rõ ràng.", ""],
        issues: [
          {
            category: "pronunciation",
            title: "Rụng âm cuối /t/ trong 'iced'",
            problem: "Bạn đọc 'ice' thay vì 'iced'.",
            fix: "Bật nhẹ đầu lưỡi âm /t/ ở cuối: /aɪst/.",
            drillPhrase: "an iced latte",
            ipa: "/ən aɪst ˈlɑːteɪ/",
          },
          {
            category: "unknown_cat",
            title: "Nhấn sai nhịp",
            problem: "Hơi đều giọng.",
            fix: "Nhấn vào 'latte' và lên nhẹ cuối câu.",
          },
        ],
        betterVersion: "**Could I get an iced latte, please?**",
        betterVersionVi: "Cho tôi một ly latte đá nhé.",
        nextStepVi: "Nghe chậm cụm 'an iced latte' rồi đọc lại.",
      },
      { targetEn: "Could I get an iced latte, please?", mode: "audio" },
    );

    expect(res.silent).toBe(false);
    expect(res.transcript).toBe("Could I get an ice latte please");
    expect(res.overallScore).toBe(100);
    expect(res.scores).toEqual({
      pronunciation: 79,
      fluency: 0,
      accuracy: 92,
      naturalness: 84,
    });
    expect(res.verdict).toBe("excellent");
    expect(res.summaryVi).not.toContain("**");
    expect(res.strengthsVi).toEqual(["Ngữ điệu lịch sự, rõ ràng."]);
    expect(res.issues).toHaveLength(2);
    expect(res.issues[0]?.category).toBe("pronunciation");
    expect(res.issues[0]?.drillPhrase).toBe("an iced latte");
    expect(res.issues[1]?.category).toBe("pronunciation"); // invalid category safely defaulted
    expect(res.betterVersion).toBe("Could I get an iced latte, please?");
    expect(res.source).toBe("ai");
  });

  it("handles silent or empty AI responses cleanly", () => {
    const silent = sanitizeSpeakingEvalResponse(
      { silent: true, transcript: "" },
      { targetEn: "Good morning!", mode: "audio" },
    );
    expect(silent.silent).toBe(true);
    expect(silent.overallScore).toBe(0);
    expect(silent.verdict).toBe("retry");
  });

  it("scores only language use for typed answers", () => {
    const textEval = sanitizeSpeakingEvalResponse(
      {
        silent: false,
        transcript: "I'd like an iced coffee, please.",
        scores: { pronunciation: 15, fluency: 88, accuracy: 95, naturalness: 90 },
      },
      { targetEn: "I'd like an iced coffee, please.", mode: "text" },
    );
    expect(textEval.scores.pronunciation).toBe(0);
    expect(textEval.scores.fluency).toBe(0);
    expect(textEval.mode).toBe("text");
    expect(textEval.overallScore).toBeGreaterThanOrEqual(85);
  });

  it("clamps scores and maps verdicts accurately", () => {
    expect(clampScore(120)).toBe(100);
    expect(clampScore(-5)).toBe(0);
    expect(clampScore("not-a-number", 50)).toBe(50);
    expect([
      verdictForScore(92),
      verdictForScore(PASS_SPEAKING_SCORE),
      verdictForScore(60),
      verdictForScore(40),
    ]).toEqual(["excellent", "good", "fair", "retry"]);
  });
});

describe("local fallback evaluation & dialogue report aggregation", () => {
  it("produces word alignment and remediation tips locally when offline", () => {
    const { evaluation, alignment } = buildLocalSpeakingEvaluation(
      "I like coffee",
      "I'd like an iced coffee, please.",
      {
        ipa: "/aɪd laɪk ən aɪst ˈkɔːfi pliːz/",
        pronunciationTip: "Bật rõ âm /d/ ở I'd và /z/ ở please.",
      },
    );
    expect(evaluation.source).toBe("local");
    expect(evaluation.silent).toBe(false);
    expect(alignment.missing).toContain("iced");
    expect(evaluation.issues.length).toBeGreaterThanOrEqual(1);
    expect(evaluation.issues.some((i) => i.category === "missing")).toBe(true);
    expect(evaluation.issues.some((i) => i.category === "pronunciation")).toBe(true);
  });

  it("aggregates multi-turn dialogue outcomes, deduplicates fixes, and flags weak turns", () => {
    const outcomes: DialogueTurnOutcome[] = [
      {
        lineIndex: 1,
        targetEn: "Good morning! How are you?",
        targetVi: "Chào buổi sáng! Bạn khỏe không?",
        attempts: 2,
        firstScore: 68,
        bestScore: 86,
        evaluation: sanitizeSpeakingEvalResponse(
          {
            transcript: "Good morning! How are you?",
            overallScore: 86,
            scores: { pronunciation: 84, fluency: 88, accuracy: 90, naturalness: 84 },
            strengthsVi: ["Ngữ điệu thân thiện."],
            issues: [
              {
                category: "pronunciation",
                title: "Âm cuối /s/",
                problem: "Chưa rõ âm cuối.",
                fix: "Xì nhẹ âm /s/ cuối từ.",
              },
            ],
          },
          { targetEn: "Good morning! How are you?", mode: "audio" },
        ),
      },
      {
        lineIndex: 3,
        targetEn: "I'm fine, thanks. And you?",
        targetVi: "Mình khỏe, cảm ơn. Còn bạn?",
        attempts: 1,
        firstScore: 62,
        bestScore: 62,
        evaluation: sanitizeSpeakingEvalResponse(
          {
            transcript: "I fine thank and you",
            overallScore: 62,
            scores: { pronunciation: 60, fluency: 64, accuracy: 60, naturalness: 64 },
            strengthsVi: ["Nói đủ ý chính."],
            issues: [
              {
                category: "pronunciation",
                title: "Âm cuối /s/",
                problem: "Thiếu /s/ trong thanks.",
                fix: "Bật rõ /s/ cuối 'thanks'.",
              },
              {
                category: "vietlish",
                title: "Thiếu động từ to be",
                problem: "Nói 'I fine' thay vì 'I'm fine'.",
                fix: "Luôn ghép 'I'm' trước tính từ.",
                drillPhrase: "I'm fine, thanks",
              },
            ],
          },
          { targetEn: "I'm fine, thanks. And you?", mode: "audio" },
        ),
      },
    ];

    const report = aggregateDialogueReport(outcomes, 3);
    expect(report.turnsCompleted).toBe(2);
    expect(report.totalTurns).toBe(3);
    expect(report.overallScore).toBe(74);
    expect(report.scores).toEqual({
      pronunciation: 72,
      fluency: 76,
      accuracy: 75,
      naturalness: 74,
    });
    expect(report.verdict).toBe("good");
    expect(report.weakLineIndices).toEqual([3]);
    expect(report.totalImprovement).toBe(18);
    // Deduplicated "Âm cuối /s/" + prioritized from weakest turn first
    expect(report.topIssues).toHaveLength(2);
    expect(report.topIssues[0]?.title).toBe("Âm cuối /s/");
    expect(report.topIssues[1]?.category).toBe("vietlish");
  });
});

describe("guest speaking trial allowlist", () => {
  it("resolves curated trial scenarios safely and rejects unknown ids", () => {
    expect(GUEST_TRIAL_SCENARIOS.length).toBeGreaterThanOrEqual(5);
    for (const sc of GUEST_TRIAL_SCENARIOS) {
      expect(getGuestTrial(sc.id)?.targetEn).toBe(sc.targetEn);
      expect(sc.ipa).toMatch(/^\/.+\/$/);
    }
    expect(getGuestTrial("arbitrary-injection")).toBeUndefined();
    expect(pickGuestTrialForLesson("ielts-u1-l1").id).toBe("ielts");
    expect(pickGuestTrialForLesson("travel-u1-l1").id).toBe("travel");
    expect(pickGuestTrialForLesson("core-u1-l1").id).toBe("greeting");
  });
});
