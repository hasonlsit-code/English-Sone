import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { TRACKS, allLessons, getLesson, trackLessons } from "@/data/curriculum";
import {
  alignSpeech,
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
import { GRAMMAR_LESSONS, getGrammarLesson } from "@/lib/grammar";
import { PLACEMENT_QUESTIONS, evaluatePlacement, recommendTrack } from "@/lib/placement";
import type { ProgressMap } from "@/lib/srs";
import type { Batch, Word } from "@/lib/vocab";

describe("curriculum content & Sonevo 2.0 QA gate", () => {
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
      const clozable = l.phrases.filter((p) => p.cloze || clozeWord(p.en)).length;
      expect(clozable, l.id).toBeGreaterThanOrEqual(4);
    }
  });

  it("validates Sonevo 2.0 pedagogical metadata integrity across all lessons", () => {
    for (const l of allLessons()) {
      if (l.grammarId) {
        expect(getGrammarLesson(l.grammarId), `${l.id} grammarId=${l.grammarId}`).toBeDefined();
      }
      if (l.dialogue.gist) {
        expect(l.dialogue.gist.options).toHaveLength(3);
        expect(new Set(l.dialogue.gist.options).size, `${l.id} gist options`).toBe(3);
        expect(l.dialogue.gist.answer).toBeGreaterThanOrEqual(0);
        expect(l.dialogue.gist.answer).toBeLessThan(3);
      }
      if (l.dialogue.contextualReplies) {
        for (const cr of l.dialogue.contextualReplies) {
          const line = l.dialogue.lines[cr.lineIndex];
          expect(line, `${l.id} reply line ${cr.lineIndex}`).toBeDefined();
          expect(line![0], `${l.id} reply line ${cr.lineIndex} speaker`).toBe(l.dialogue.you);
          expect(cr.distractors.length, `${l.id} reply distractors`).toBeGreaterThanOrEqual(2);
          for (const d of cr.distractors) {
            expect(d.text.toLowerCase()).not.toBe(line![1].toLowerCase());
            expect(d.whyWrong.length).toBeGreaterThan(5);
          }
        }
      }
      for (const p of l.phrases) {
        if (p.chunks) {
          expect(p.chunks.join(" "), `${l.id} chunks for "${p.en}"`).toBe(p.en);
        }
        if (p.cloze) {
          expect(
            p.en.includes(p.cloze.target),
            `${l.id} cloze target "${p.cloze.target}" in "${p.en}"`,
          ).toBe(true);
          const opts = [p.cloze.target, ...p.cloze.distractors].map((x) => x.toLowerCase());
          expect(new Set(opts).size, `${l.id} distinct cloze options`).toBe(4);
        }
        if (p.vietlish) {
          expect(p.vietlish.wrong.toLowerCase()).not.toBe(p.en.toLowerCase());
          expect(p.vietlish.why.length).toBeGreaterThan(10);
        }
      }
    }
  });

  it("puts the core track first and achieves 100% Sonevo 2.0 coverage across all 10 live tracks", () => {
    expect(TRACKS[0]?.id).toBe("core");
    expect(TRACKS.some((t) => t.id === "pronunciation" && t.status === "available")).toBe(true);
    expect(TRACKS.some((t) => t.id === "ielts" && t.status === "available")).toBe(true);
    expect(TRACKS.some((t) => t.id === "health" && t.status === "available")).toBe(true);
    expect(TRACKS.some((t) => t.id === "sales" && t.status === "available")).toBe(true);
    expect(TRACKS.some((t) => t.id === "fnb" && t.status === "available")).toBe(true);
    const live = TRACKS.filter((x) => x.status !== "soon");
    expect(live.length).toBe(10);
    for (const t of live) expect(trackLessons(t).length).toBeGreaterThanOrEqual(6);

    const lessons = allLessons();
    expect(lessons.length).toBeGreaterThanOrEqual(84);
    for (const l of lessons) {
      expect(l.dialogue.gist, `${l.id} missing gist`).toBeDefined();
      expect(
        l.dialogue.contextualReplies?.length,
        `${l.id} missing contextualReplies`,
      ).toBeGreaterThanOrEqual(2);
      expect(l.microGrammar, `${l.id} missing microGrammar`).toBeDefined();
      expect(
        l.phrases.every((p) => !!p.ipa && !!p.cloze),
        `${l.id} missing ipa/cloze`,
      ).toBe(true);
    }
  });
});

describe("applied grammar & vocabulary QA gate", () => {
  it("provides 20 valid applied grammar lessons with distinct options", () => {
    expect(GRAMMAR_LESSONS.length).toBe(20);
    const ids = GRAMMAR_LESSONS.map((g) => g.id);
    expect(new Set(ids).size).toBe(20);
    for (const g of GRAMMAR_LESSONS) {
      expect(g.formulas.length, g.id).toBeGreaterThanOrEqual(2);
      expect(g.mistakes.length, g.id).toBeGreaterThanOrEqual(3);
      expect(g.exercises.length, g.id).toBeGreaterThanOrEqual(5);
      for (const ex of g.exercises) {
        expect(ex.answer, g.id).toBeGreaterThanOrEqual(0);
        expect(ex.answer, g.id).toBeLessThan(ex.options.length);
        expect(new Set(ex.options).size, g.id).toBe(ex.options.length);
      }
    }
  });

  it("keeps vocab.json lossless with concrete A1 batches first and enriched core words", () => {
    const raw = fs.readFileSync(path.resolve("public/data/vocab.json"), "utf8");
    const data = JSON.parse(raw) as { words: Word[]; batches: Batch[] };
    expect(data.words.length).toBeGreaterThanOrEqual(3000);
    expect(data.batches.length).toBeGreaterThanOrEqual(300);
    const wordIds = new Set(data.words.map((w) => w.id));
    expect(wordIds.size).toBe(data.words.length);
    for (const b of data.batches) {
      for (const id of b.w) expect(wordIds.has(id), `batch ${b.id} missing ${id}`).toBe(true);
    }
    const a1 = data.batches.filter((b) => b.lv === "A1");
    expect(a1[0]?.t).not.toBe("function");
    expect(a1[0]?.n).toBe(1);
    expect(a1.at(-1)?.t).toBe("function");
    const enriched = data.words.filter((w) => w.ipa && w.col && w.col.length >= 2);
    expect(enriched.length).toBeGreaterThanOrEqual(140);
    const withIpa = data.words.filter((w) => typeof w.ipa === "string" && /^\/.+\/$/.test(w.ipa));
    expect(withIpa).toHaveLength(data.words.length);
  });
});

describe("exercise generation", () => {
  const lesson = getLesson("core-u1-l1")!.lesson;
  const cafeLesson = getLesson("core-u4-l1")!.lesson;

  it("always includes the right answer among distinct options", () => {
    for (let run = 0; run < 10; run++) {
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

  it("generates Sonevo 2.0 drills (vietlish, targeted cloze, chunk order, contextual reply)", () => {
    const items = buildExercises(cafeLesson, { speak: true });
    expect(items.some((e) => e.kind === "vietlish")).toBe(true);
    expect(items.some((e) => e.kind === "cloze" && !!e.explain)).toBe(true);
    expect(items.some((e) => e.kind === "order" && e.isChunks)).toBe(true);
    expect(items.some((e) => e.kind === "reply" && !!e.whyWrongByOption)).toBe(true);
  });

  it("skips speaking items when the browser cannot listen", () => {
    expect(buildExercises(lesson, { speak: false }).some((e) => e.kind === "speak")).toBe(false);
  });

  it("builds review items from phrase keys and escalates difficulty by Leitner box", () => {
    const keys = [phraseKey("core-u1-l1", 0), phraseKey("bank-u1-l1", 2), "ph:missing:1", "of"];
    expect(parsePhraseKey(keys[0]!)?.index).toBe(0);
    expect(buildReview(keys)).toHaveLength(2);

    const kCafe = phraseKey("core-u4-l1", 0); // has vietlish, chunks, cloze
    const progress: ProgressMap = {
      [kCafe]: {
        word_id: kCafe,
        box: 4,
        next_review: "2026-01-01",
        correct_count: 5,
        wrong_count: 0,
      },
    };
    const highBox = buildReview([kCafe], progress, { speak: true });
    expect(highBox[0]?.kind).toBe("speak");

    progress[kCafe]!.box = 2;
    const midBox = buildReview([kCafe], progress, { speak: true });
    expect(midBox[0]?.kind).toBe("vietlish");
  });
});

describe("scoring & speech alignment", () => {
  it("maps accuracy to stars and completion", () => {
    expect([starsFor(59), starsFor(60), starsFor(80), starsFor(95)]).toEqual([0, 1, 2, 3]);
    const scores = { "conv:core-u1-l1": { best_score: 9, total: 10, attempts: 1 } };
    expect(lessonState("core-u1-l1", scores)).toMatchObject({ done: true, stars: 3 });
    const core = TRACKS[0]!;
    expect(trackProgress(core, scores)).toMatchObject({ done: 1, next: { id: "core-u1-l2" } });
  });

  it("scores speech with order awareness, contractions, and missing-word diff", () => {
    expect(similarity("good morning", "Good morning!")).toBe(1);
    expect(similarity("how are", "How are you?")).toBeLessThan(0.7);
    expect(similarity("I'm fine thanks and you", "I'm fine, thanks. And you?")).toBe(1);
    // Order awareness: reversed words should NOT score 1.0
    expect(similarity("morning good", "Good morning!")).toBeLessThan(0.7);
    // Contraction fairness: "I would like" matches "I'd like"
    expect(
      similarity("I would like an iced coffee please", "I'd like an iced coffee, please."),
    ).toBe(1);
    const diff = alignSpeech("I like coffee", "She likes iced coffee.");
    expect(diff.missing).toContain("She");
    expect(diff.missing).toContain("iced");
  });
});

describe("diagnostic placement", () => {
  it("routes learners accurately across pronunciation, core, and ielts tracks", () => {
    const allRight = PLACEMENT_QUESTIONS.map((q) => q.answer);
    const allWrong = PLACEMENT_QUESTIONS.map((q) => (q.answer + 1) % 3);

    // Spiky profile: misses both listening questions even if accuracy is perfect -> Track 0 pronunciation
    const weakListening = PLACEMENT_QUESTIONS.map((q) =>
      q.axis === "listening" ? (q.answer + 1) % 3 : q.answer,
    );
    expect(evaluatePlacement(weakListening, "work", "tech").track).toBe("pronunciation");
    expect(evaluatePlacement(allWrong, "daily").track).toBe("pronunciation");
    expect(evaluatePlacement(allRight, "exam").track).toBe("ielts");
    expect(evaluatePlacement(allRight, "work", "banking").track).toBe("banking");
    expect(recommendTrack("exam", "intermediate")).toBe("ielts");
    expect(recommendTrack("daily", "beginner")).toBe("pronunciation");
  });
});
