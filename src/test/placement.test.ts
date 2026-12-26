import { describe, expect, it } from "vitest";

import {
  PLACEMENT_QUESTIONS,
  beginnerResult,
  evaluatePlacement,
  insistOnWanted,
  resultLesson,
  shouldStopEarly,
  type PlacementAnswer,
} from "@/lib/placement";

/** Answers with this many right at each level, the listening ones first. */
function answers(a1: number, a2: number, b1: number, slow = false): PlacementAnswer[] {
  const left = { A1: a1, A2: a2, B1: b1 };
  return PLACEMENT_QUESTIONS.map((q) => ({
    choice: left[q.level]-- > 0 ? q.answer : null,
    slow,
  }));
}
const at = (a: PlacementAnswer[], ...to: Parameters<typeof beginnerResult>) =>
  evaluatePlacement(a, ...to).startStage;

describe("ten-question placement", () => {
  it("has 3 A1, 3 A2 and 4 B1 questions, half of them listening", () => {
    const count = (l: string) => PLACEMENT_QUESTIONS.filter((q) => q.level === l).length;
    expect([count("A1"), count("A2"), count("B1")]).toEqual([3, 3, 4]);
    expect(PLACEMENT_QUESTIONS.filter((q) => q.axis === "listening")).toHaveLength(5);
    for (const q of PLACEMENT_QUESTIONS) expect(!!q.audio).toBe(q.axis === "listening");
  });

  it.each([
    ["weak at A1", answers(1, 3, 4), ["start-1", "start-1", "start-1", "field-0", "field-0"]],
    ["A1 only", answers(2, 1, 4), ["start-2", "start-2", "start-2", "field-0", "start-3"]],
    ["A1 and A2", answers(3, 2, 2), ["start-3", "start-3", "start-4", "field-1", "start-4"]],
    ["all three", answers(2, 2, 3), ["start-4", "deeper-2", "ielts-1", "field-1", "field-1"]],
  ])("follows the scoring table: %s", (_, given, expected) => {
    expect([
      at(given, "start"),
      at(given, "deeper"),
      at(given, "ielts"),
      at(given, "field", "travel"),
      at(given, "field", "office"),
    ]).toEqual(expected);
  });

  it("keeps someone with a base off the IELTS path unless they asked for it", () => {
    const result = evaluatePlacement(answers(3, 3, 4), "deeper");
    expect(result).toMatchObject({ path: "deeper", startStage: "deeper-2", level: "intermediate" });
    expect(resultLesson(result).id).toBe("ielts-u1-l1");
  });

  it("does not start above stage 2 when the listening is weak", () => {
    const deaf = PLACEMENT_QUESTIONS.map((q) => ({
      choice: q.axis === "listening" ? null : q.answer,
    }));
    for (const path of ["start", "deeper", "ielts"] as const) {
      expect(["start-1", "start-2"]).toContain(at(deaf, path));
    }
    expect(at(answers(3, 3, 4, true), "ielts")).toBe("start-2");
    expect(at(answers(3, 3, 4, true), "field", "office")).toBe("start-2");
  });

  it("leaves the listening questions out for someone who cannot hear them", () => {
    const silent = (right: (level: string) => boolean): PlacementAnswer[] =>
      PLACEMENT_QUESTIONS.map((q) =>
        q.audio ? { choice: null, unheard: true } : { choice: right(q.level) ? q.answer : null },
      );
    expect(
      at(
        silent(() => true),
        "ielts",
      ),
    ).toBe("ielts-1");
    expect(
      at(
        silent((level) => level !== "B1"),
        "start",
      ),
    ).toBe("start-3");
    expect(
      at(
        silent((level) => level === "A1"),
        "start",
      ),
    ).toBe("start-2");
    expect(
      at(
        silent(() => false),
        "start",
      ),
    ).toBe("start-1");
    expect(
      evaluatePlacement(
        silent(() => true),
        "start",
      ).summary,
    ).toContain("chưa tính phần nghe");
    // Two unheard and one wrong is not three wrong answers.
    expect(shouldStopEarly(silent(() => false).slice(0, 3))).toBe(false);
  });

  it("stops after three wrong answers at the easiest level", () => {
    expect(shouldStopEarly(answers(0, 0, 0).slice(0, 3))).toBe(true);
    expect(shouldStopEarly(answers(1, 0, 0).slice(0, 3))).toBe(false);
    expect(shouldStopEarly(answers(0, 0, 0).slice(0, 2))).toBe(false);
    expect(at(answers(0, 0, 0).slice(0, 3), "start")).toBe("start-1");
  });

  it("starts self-declared beginners at the first lesson", () => {
    expect(resultLesson(beginnerResult("start")).id).toBe("core-u0-l1");
    expect(beginnerResult("ielts")).toMatchObject({ path: "start", wanted: "ielts" });
  });

  it("lets the learner take the path they came for", () => {
    expect(insistOnWanted(beginnerResult("ielts"))).toMatchObject({
      path: "ielts",
      startStage: "ielts-1",
      track: "ielts",
    });
    expect(insistOnWanted(beginnerResult("field", "office"))).toMatchObject({
      startStage: "field-1",
      track: "office",
    });
  });

  it("describes the result without claiming a level", () => {
    for (const given of [answers(0, 0, 0), answers(3, 1, 0), answers(3, 3, 1), answers(3, 3, 4)]) {
      expect(evaluatePlacement(given, "start").summary).not.toMatch(/[ABC][12]|bạn đạt/i);
    }
  });
});
