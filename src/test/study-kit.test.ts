import { describe, expect, it } from "vitest";

import {
  buildDictationChallenge,
  buildMatchPairs,
  checkDictationBlank,
  collectStudyPhrases,
} from "@/lib/study-kit";

describe("study-kit per-lesson and per-track engine", () => {
  it("collects phrases across lesson, unit, and track scopes including new domains", () => {
    const lessonItems = collectStudyPhrases("health-u1-l1", "lesson");
    const unitItems = collectStudyPhrases("health-u1-l1", "unit");
    const trackItems = collectStudyPhrases("health-u1-l1", "track");

    expect(lessonItems.length).toBeGreaterThanOrEqual(5);
    expect(unitItems.length).toBeGreaterThan(lessonItems.length);
    expect(trackItems.length).toBeGreaterThan(unitItems.length);
    expect(lessonItems[0]?.key).toBe("ph:health-u1-l1:0");
    expect(lessonItems[0]?.trackId).toBe("health");

    expect(collectStudyPhrases("sales-u1-l1", "track").length).toBeGreaterThanOrEqual(30);
    expect(collectStudyPhrases("fnb-u1-l1", "track").length).toBeGreaterThanOrEqual(30);
    expect(collectStudyPhrases("non-existent", "lesson")).toEqual([]);
  });

  it("builds easy and full dictation challenges and grades flexibly", () => {
    const item = collectStudyPhrases("sales-u1-l1", "lesson")[0]!;
    const easy = buildDictationChallenge(item.phrase, "easy");
    expect(easy.blanks.length).toBeGreaterThanOrEqual(1);
    expect(easy.blanks.length).toBeLessThanOrEqual(3);
    expect(easy.tokens.filter((t) => t.kind === "blank")).toHaveLength(easy.blanks.length);
    const reconstructed = easy.tokens
      .map((t) => (t.kind === "text" ? t.text : `${t.prefix}${t.answer}${t.suffix}`))
      .join(" ");
    expect(reconstructed).toBe(item.phrase.en);

    const full = buildDictationChallenge(item.phrase, "full");
    expect(full.blanks).toEqual([item.phrase.en]);

    expect(checkDictationBlank("  Receipt! ", "receipt")).toBe(true);
    expect(checkDictationBlank("i am", "I'm")).toBe(true);
    expect(checkDictationBlank("wrong", "receipt")).toBe(false);
  });

  it("builds matched EN-VI sprint decks with distinct cards", () => {
    const items = collectStudyPhrases("fnb-u1-l1", "unit");
    const deck = buildMatchPairs(items, 6);
    expect(deck.pairCount).toBe(6);
    expect(deck.left).toHaveLength(6);
    expect(deck.right).toHaveLength(6);
    const leftPairs = new Set(deck.left.map((c) => c.pairId));
    const rightPairs = new Set(deck.right.map((c) => c.pairId));
    expect(leftPairs).toEqual(rightPairs);
  });
});
