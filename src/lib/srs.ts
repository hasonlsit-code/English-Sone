import type { Batch, Word } from "./vocab";

/** A word counts as mastered ("đã thuộc") from this Leitner box upward. */
export const MASTERED_BOX = 3;
/** Days until next review after reaching each box (index = box). Mirrors the database function. */
export const BOX_INTERVAL_DAYS = [0, 0, 1, 3, 7, 14];

export interface WordProgress {
  word_id: string;
  box: number;
  next_review: string;
  correct_count: number;
  wrong_count: number;
}

export type ProgressMap = Record<string, WordProgress>;

export interface Answer {
  wordId?: string;
  correct: boolean;
}

/** Today's date (YYYY-MM-DD) in Vietnam time (Asia/Saigon). */
export function saigonToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function isMastered(p: WordProgress | undefined) {
  return !!p && p.box >= MASTERED_BOX;
}

export function isDue(p: WordProgress | undefined, today: string) {
  return !!p && p.next_review <= today;
}

/** Level from XP: 0→1, 100→2, 400→3, 900→4 … (same formula as the database). */
export function levelFromXp(xp: number) {
  return Math.floor(Math.sqrt(Math.max(0, xp) / 100)) + 1;
}

export function xpForLevel(level: number) {
  return (level - 1) * (level - 1) * 100;
}

/** Collapse answers into totals plus one result per word (correct only if never wrong). */
export function aggregateAnswers(answers: Answer[]) {
  const perWord = new Map<string, boolean>();
  let correct = 0;
  for (const a of answers) {
    if (a.correct) correct++;
    if (a.wordId) perWord.set(a.wordId, (perWord.get(a.wordId) ?? true) && a.correct);
  }
  return {
    correct,
    total: answers.length,
    accuracy: answers.length ? Math.round((correct / answers.length) * 100) : 0,
    words: [...perWord.entries()].map(([id, ok]) => ({ id, correct: ok })),
  };
}

/** Recommended batch for a stage: first with unseen words, else most due, else first not mastered. */
export function pickNextBatch(
  batches: Batch[],
  progress: ProgressMap,
  today: string,
): Batch | undefined {
  const withUnseen = batches.find((b) => b.w.some((id) => !progress[id]));
  if (withUnseen) return withUnseen;
  let best: Batch | null = null;
  let bestDue = 0;
  for (const b of batches) {
    const due = b.w.filter((id) => isDue(progress[id], today)).length;
    if (due > bestDue) {
      best = b;
      bestDue = due;
    }
  }
  if (best) return best;
  return batches.find((b) => b.w.some((id) => !isMastered(progress[id]))) ?? batches[0];
}

/** Words due for review today, most overdue / lowest box first. */
export function dueWords(words: Word[], progress: ProgressMap, today: string, limit = 10): Word[] {
  return words
    .filter((w) => isDue(progress[w.id], today))
    .sort((a, b) => {
      const pa = progress[a.id]!;
      const pb = progress[b.id]!;
      return pa.next_review.localeCompare(pb.next_review) || pa.box - pb.box;
    })
    .slice(0, limit);
}

export function countMastered(ids: string[], progress: ProgressMap) {
  return ids.filter((id) => isMastered(progress[id])).length;
}
