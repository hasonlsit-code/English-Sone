import { GRAMMAR_APPLIED } from "@/data/grammar-applied";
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
  /** Optional CEFR badge for grouping and level pills. */
  level?: Level | undefined;
  /** Concise speaking / pronunciation tip for real conversation & IELTS. */
  spokenTip?: string | undefined;
  formulas: { label: string; formula: string }[];
  explanation: string[];
  signals: string;
  examples: { en: string; vi: string }[];
  mistakes: { wrong: string; right: string; note: string }[];
  exercises: GrammarExercise[];
}

export const GRAMMAR_LESSONS: GrammarLesson[] = [...GRAMMAR_DATA, ...GRAMMAR_APPLIED];

export function getGrammarLesson(id: string) {
  return GRAMMAR_LESSONS.find((l) => l.id === id);
}

const BY_LEVEL: Record<Level, string[]> = {
  A1: [
    "present-simple",
    "articles-a-an-the",
    "prepositions-time-place",
    "present-continuous",
    "comparison",
    "modal-verbs",
    "past-simple",
  ],
  A2: [
    "past-simple",
    "countable-uncountable",
    "gerund-infinitive",
    "question-formation",
    "future-forms",
    "present-perfect",
    "comparison",
    "modal-verbs",
    "conditional-1",
  ],
  B1: [
    "present-perfect",
    "linking-contrast",
    "hedging-politeness",
    "phrasal-verbs-core",
    "conditional-1",
    "conditional-2",
    "passive-voice",
    "relative-clauses",
  ],
  B2: [
    "hedging-politeness",
    "linking-contrast",
    "phrasal-verbs-core",
    "conditional-2",
    "passive-voice",
    "relative-clauses",
    "reported-speech",
    "present-perfect",
  ],
};

/** The grammar lesson used inside an integrated lesson for a given batch. */
export function grammarForBatch(level: Level, batchNumber: number): GrammarLesson {
  const ids = BY_LEVEL[level];
  const id = ids[(Math.max(1, batchNumber) - 1) % ids.length] ?? "present-simple";
  return getGrammarLesson(id) ?? GRAMMAR_LESSONS[0]!;
}
