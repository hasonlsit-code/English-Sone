import { describe, expect, it } from "vitest";
import { allLessons, getLesson, TRACKS } from "@/data/curriculum";
import { phraseKey } from "@/lib/curriculum";
import {
  checkpointKey,
  dailyPlan,
  matchesFilter,
  readCheckpoint,
  searchLessons,
  trialQuestions,
  reviewRound,
} from "@/lib/study";

describe("Lesson discovery and previews", () => {
  it("searches Vietnamese with and without accents, and shows the matching phrase", () => {
    const results = searchLessons("  CHAO HOI   hang ngay ", "all");
    expect(results[0]?.lesson.id).toBe("core-u1-l1");
    expect(searchLessons("how’s it going", "foundation")[0]?.phrase?.en).toBe("How's it going?");
    expect(searchLessons("đường", "all")).toEqual(searchLessons("DUONG", "all"));
    expect(searchLessons("chao hoi hang ngay", "bridge")).toEqual([]);
    expect(searchLessons("...", "all")).toEqual([]);
  });
  it("keeps unpublished tracks out of the catalog", () => {
    expect(TRACKS.filter((t) => matchesFilter(t, "all")).every((t) => t.status !== "soon")).toBe(
      true,
    );
  });
  it("provides three playable questions for every lesson without duplicate choices", () => {
    for (const lesson of allLessons()) {
      const questions = trialQuestions(lesson);
      expect(questions, lesson.id).toHaveLength(3);
      for (const q of questions) {
        expect(new Set(q.choices).size, lesson.id).toBe(3);
        expect(q.choices).toContain(q.phrase.vi);
      }
    }
  });
});

describe("Study progress", () => {
  it("only restores valid unfinished stages for this lesson and user", () => {
    const lesson = getLesson("core-u1-l1")!.lesson;
    expect(checkpointKey("a", lesson.id)).not.toBe(checkpointKey("b", lesson.id));
    expect(checkpointKey("a", lesson.id)).not.toBe(checkpointKey("a", "other"));
    expect(readCheckpoint("practice", lesson)).toBe("practice");
    expect(readCheckpoint("summary", lesson)).toBeNull();
    expect(readCheckpoint("invalid", lesson)).toBeNull();
    expect(
      readCheckpoint("gist", { ...lesson, dialogue: { ...lesson.dialogue, gist: undefined } }),
    ).toBeNull();
  });
  it("counts a call separately from a lesson and cannot double count repeated sessions", () => {
    const call = { mode: "conversation", label: "Gọi thoại: Chào hỏi" };
    const lesson = { mode: "conversation", label: "Chào hỏi hằng ngày" };
    const review = { mode: "review", label: "Ôn tập mẫu câu" };
    expect(dailyPlan([], 0).completed).toBe(0);
    expect(dailyPlan([call, call], 0)).toEqual({
      call: true,
      lesson: false,
      review: false,
      completed: 1,
    });
    expect(dailyPlan([lesson, review, call], 1).review).toBe(false);
    expect(dailyPlan([lesson, review, call], 0).completed).toBe(3);
  });
  it("delivers an ordering exercise for a third-box phrase with chunks", () => {
    const id = phraseKey("core-u1-l1", 1);
    const progress = {
      [id]: { word_id: id, box: 3, next_review: "2026-01-01", correct_count: 3, wrong_count: 0 },
    };
    const round = reviewRound(progress, "2026-01-01", "core", false);
    expect(round.extra).toBe(false);
    expect(round.items).toHaveLength(1);
    expect(round.items[0]?.kind).toBe("order");
    const early = reviewRound(progress, "2025-12-31", "core", false);
    expect(early.extra).toBe(true);
    expect(early.items).toHaveLength(3);
    expect(early.items[0]).toMatchObject({ key: id });
  });

  it("has a short review for new learners, even with an old track id", () => {
    const round = reviewRound({}, "2026-01-01", "retired", true);
    expect(round.extra).toBe(true);
    expect(round.items).toHaveLength(3);
    expect(round.items.every((q) => q.kind !== "speak")).toBe(true);
  });
});
