import { GRAMMAR_DATA } from "@/data/grammar-data";
import type { Level } from "./vocab";

export interface GrammarExercise {
  q: string;
  options: string[];
  answer: number;
  explain: string;
}

export interface GrammarLesson {
  id: string;
  title: string;
  titleEn: string;
  summary: string;
  formulas: { label: string; formula: string }[];
  explanation: string[];
  signals: string;
  examples: { en: string; vi: string }[];
  mistakes: { wrong: string; right: string; note: string }[];
  exercises: GrammarExercise[];
}

export const GRAMMAR_LESSONS: GrammarLesson[] = GRAMMAR_DATA;

export function getGrammarLesson(id: string) {
  return GRAMMAR_LESSONS.find((l) => l.id === id);
}

const BY_LEVEL: Record<Level, string[]> = {
  A1: ["present-simple", "prepositions-time-place", "present-continuous", "comparison", "modal-verbs", "past-simple"],
  A2: ["past-simple", "present-perfect", "comparison", "modal-verbs", "conditional-1", "present-continuous", "prepositions-time-place", "present-simple"],
  B1: ["present-perfect", "conditional-1", "conditional-2", "passive-voice", "relative-clauses", "modal-verbs", "past-simple", "comparison"],
  B2: ["conditional-2", "passive-voice", "relative-clauses", "reported-speech", "present-perfect", "conditional-1", "modal-verbs", "prepositions-time-place"],
};

/** The grammar lesson used inside an integrated lesson for a given batch. */
export function grammarForBatch(level: Level, batchNumber: number): GrammarLesson {
  const ids = BY_LEVEL[level];
  const id = ids[(Math.max(1, batchNumber) - 1) % ids.length] ?? "present-simple";
  return getGrammarLesson(id) ?? GRAMMAR_LESSONS[0]!;
}
