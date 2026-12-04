import { describe, expect, it } from "vitest";

import { TRACKS, allLessons, getLesson, trackLessons } from "@/data/curriculum";
import {
  buildExercises,
  buildReview,
  clozeWord,
  lessonState,
  parsePhraseKey,
  phraseKey,
  similarity,
  starsFor,
  trackProgress,
} from "@/lib/curriculum";

describe("curriculum content", () => {
  it("has unique lesson ids that fit the database key limits", () => {
    const ids = allLessons().map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const l of allLessons()) {
      expect(`conv:${l.id}`.length).toBeLessThanOrEqual(60);
      expect(phraseKey(l.id, 9).length).toBeLessThanOrEqual(80);
    }
  });

  it("gives every lesson enough material for its exercises", () => {
    for (const l of allLessons()) {
      expect(l.phrases.length, l.id).toBeGreaterThanOrEqual(5);
      expect(l.dialogue.lines.length, l.id).toBeGreaterThanOrEqual(6);
      expect(
        l.dialogue.lines.some(([s]) => s === l.dialogue.you),
        l.id,
      ).toBe(true);
      const clozable = l.phrases.filter((p) => clozeWord(p.en)).length;
      expect(clozable, l.id).toBeGreaterThanOrEqual(4);
    }
  });

  it("puts the core track first and lists every live track with lessons", () => {
    expect(TRACKS[0]?.id).toBe("core");
    for (const t of TRACKS.filter((x) => x.status !== "soon"))
      expect(trackLessons(t).length).toBeGreaterThan(0);
  });
});

describe("exercise generation", () => {
  const lesson = getLesson("core-u1-l1")!.lesson;

  it("always includes the right answer among distinct options", () => {
    for (let run = 0; run < 20; run++) {
      for (const ex of allLessons().flatMap((l) => buildExercises(l, { speak: true }))) {
        if ("options" in ex) {
          expect(ex.options).toContain(ex.answer);
          expect(new Set(ex.options.map((o) => o.toLowerCase())).size).toBe(ex.options.length);
          expect(ex.options.length).toBeGreaterThanOrEqual(3);
        }
        if (ex.kind === "cloze") expect(ex.before + ex.answer + ex.after).toBe(ex.en);
        if (ex.kind === "order")
          expect([...ex.order].sort((a, b) => a - b)).toEqual(ex.tokens.map((_, i) => i));
      }
    }
  });

  it("skips speaking items when the browser cannot listen", () => {
    expect(buildExercises(lesson, { speak: false }).some((e) => e.kind === "speak")).toBe(false);
  });

  it("builds review items from phrase keys", () => {
    const keys = [phraseKey("core-u1-l1", 0), phraseKey("bank-u1-l1", 2), "ph:missing:1", "of"];
    expect(parsePhraseKey(keys[0]!)?.index).toBe(0);
    expect(buildReview(keys)).toHaveLength(2);
  });
});

describe("scoring", () => {
  it("maps accuracy to stars and completion", () => {
    expect([starsFor(59), starsFor(60), starsFor(80), starsFor(95)]).toEqual([0, 1, 2, 3]);
    const scores = { "conv:core-u1-l1": { best_score: 9, total: 10, attempts: 1 } };
    expect(lessonState("core-u1-l1", scores)).toMatchObject({ done: true, stars: 3 });
    const core = TRACKS[0]!;
    expect(trackProgress(core, scores)).toMatchObject({ done: 1, next: { id: "core-u1-l2" } });
  });

  it("scores speech by word overlap", () => {
    expect(similarity("good morning", "Good morning!")).toBe(1);
    expect(similarity("how are", "How are you?")).toBeLessThan(0.7);
    expect(similarity("I'm fine thanks and you", "I'm fine, thanks. And you?")).toBe(1);
  });
});
