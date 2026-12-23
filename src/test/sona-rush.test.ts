import { describe, expect, it } from "vitest";

import {
  DAILY_WAVE_COUNT,
  buildRushDeck,
  comboMultiplier,
  computeWavePoints,
  formatShareCard,
  isFeverCombo,
} from "@/lib/sona-rush";

describe("Sona Rush game engine", () => {
  it("builds a deterministic 10-wave Daily Rush ending in a Boss Wave", () => {
    const a = buildRushDeck({ mode: "daily", dateSeed: "2026-12-23", isGuest: true });
    const b = buildRushDeck({ mode: "daily", dateSeed: "2026-12-23", isGuest: true });
    const c = buildRushDeck({ mode: "daily", dateSeed: "2026-12-24", isGuest: true });

    expect(a).toHaveLength(DAILY_WAVE_COUNT);
    expect(a.map((w) => w.id)).toEqual(b.map((w) => w.id));
    expect(a.map((w) => w.id)).not.toEqual(c.map((w) => w.id));
    const last = a.at(-1);
    expect(last?.kind).toBe("boss");
    if (last?.kind === "boss") {
      expect(last.guestTrialId).toBeTruthy();
    }
    expect(a.some((w) => w.kind === "vietlish")).toBe(true);
    expect(a.some((w) => w.kind === "reflex")).toBe(true);
    expect(a.some((w) => w.kind === "chunks")).toBe(true);
  });

  it("builds Endless decks for every topic with Boss Waves every 5 waves", () => {
    const deck = buildRushDeck({ mode: "endless", topic: "ielts", count: 15, isGuest: false });
    expect(deck).toHaveLength(15);
    expect(deck[4]?.kind).toBe("boss");
    expect(deck[9]?.kind).toBe("boss");
    expect(deck[14]?.kind).toBe("boss");
    for (const w of deck) {
      if (w.kind === "vietlish") {
        expect(w.options).toHaveLength(2);
        expect(w.options).toContain(w.correctEn);
      }
      if (w.kind === "reflex") {
        expect(w.options).toContain(w.answerEn);
        expect(w.options.length).toBeGreaterThanOrEqual(3);
      }
      if (w.kind === "chunks") {
        expect(w.scrambledOrder).toHaveLength(w.chunks.length);
      }
    }
  });

  it("computes combo multipliers, fever threshold, wave points, and Wordle share cards", () => {
    expect([
      comboMultiplier(0),
      comboMultiplier(2),
      comboMultiplier(4),
      comboMultiplier(7),
    ]).toEqual([1, 2, 3, 5]);
    expect(isFeverCombo(4)).toBe(false);
    expect(isFeverCombo(5)).toBe(true);

    const pts = computeWavePoints({ kind: "boss", combo: 5, remainingRatio: 0.5 });
    expect(pts).toBe(300 * 3 + 30);

    const deck = buildRushDeck({ mode: "daily", dateSeed: "2026-12-23", isGuest: true });
    const card = formatShareCard({
      mode: "daily",
      dateLabel: "2026-12-23",
      score: 1850,
      maxCombo: 6,
      logs: [
        { wave: deck[0]!, outcome: "win", note: "ok" },
        { wave: deck[1]!, outcome: "miss", note: "miss" },
        { wave: deck[9]!, outcome: "boss", note: "crit" },
      ],
    });
    expect(card).toContain("Sona Rush Daily");
    expect(card).toContain("🟩🟥👑");
    expect(card).toContain("https://sonevo.online/play");
  });
});
