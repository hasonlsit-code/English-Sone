import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useNextLesson } from "@/hooks/use-learning-path";
import { getLesson } from "@/data/curriculum";
import type { ScoreMap } from "@/lib/curriculum";
import { clearGuestDiagnosis, saveGuestDiagnosis } from "@/lib/guest-trial";
import { PLACEMENT_QUESTIONS, evaluatePlacement } from "@/lib/placement";
import type { LearnerPrefs } from "@/lib/preferences";

const member = vi.hoisted(() => ({ prefs: {} as LearnerPrefs, scores: {} as ScoreMap }));
vi.mock("@/hooks/use-auth", () => ({ useAuth: () => ({ user: { id: "u" }, loading: false }) }));
vi.mock("@/lib/progress", () => ({
  useLessonScores: () => ({ data: member.scores, isSuccess: true }),
}));
vi.mock("@/lib/preferences", () => ({ usePrefs: () => member.prefs, savePrefs: vi.fn() }));

const passed = (...ids: string[]): ScoreMap =>
  Object.fromEntries(ids.map((id) => [`conv:${id}`, { best_score: 9, total: 10, attempts: 1 }]));
const after = (id: string, correct: number) =>
  renderHook(() => useNextLesson(id, correct, 10)).result.current?.id;

describe("What a finished lesson leads to", () => {
  it("is the next lesson of the path, before the server has the result", () => {
    member.prefs = { path: "start", startStage: "start-1", track: "core" };
    member.scores = {};
    expect(after("core-u0-l1", 8)).toBe("core-u1-l1");
    expect(after("core-u0-l1", 3)).toBe("core-u0-l1");
  });

  it("crosses into another course when the path does", () => {
    member.scores = passed("core-u0-l1", "core-u1-l1", "core-u0-l2");
    expect(after("core-u1-l2", 10)).toBe("pron-u1-l1");
  });

  it("follows the starting point found before signing up, until the account has its own", () => {
    member.prefs = {};
    member.scores = {};
    saveGuestDiagnosis(
      evaluatePlacement(
        PLACEMENT_QUESTIONS.map((q) => ({ choice: q.answer })),
        "deeper",
      ),
    );
    expect(after("ielts-u1-l1", 9)).not.toBe("core-u1-l1");
    expect(getLesson(after("ielts-u1-l1", 9)!)!.track.id).toBe("ielts");
    clearGuestDiagnosis();
    member.prefs = { path: "start", startStage: "start-1", track: "core" };
  });

  it("does not lose an earlier pass to a worse repeat", () => {
    member.scores = passed("core-u0-l1");
    expect(after("core-u0-l1", 2)).toBe("core-u1-l1");
  });

  it("stays in the course for a lesson from outside the path", () => {
    member.scores = passed("core-u0-l1");
    expect(after("bank-u1-l1", 9)).toBe("bank-u1-l2");
  });
});
