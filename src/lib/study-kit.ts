import { getLesson, type Lesson, type Phrase } from "@/data/curriculum";
import { phraseKey, similarity } from "./curriculum";
import { shuffle } from "./vocab";

export type StudyScope = "lesson" | "unit" | "track";
export type ApplyTab = "flashcards" | "dictation" | "match" | "personalize" | "cheatsheet";

export const APPLY_TABS: readonly ApplyTab[] = [
  "flashcards",
  "dictation",
  "match",
  "personalize",
  "cheatsheet",
] as const;

export const STUDY_SCOPES: readonly StudyScope[] = ["lesson", "unit", "track"] as const;

export interface StudyPhraseItem {
  /** Stable Leitner SRS key (`ph:<lessonId>:<phraseIndex>`). */
  key: string;
  phrase: Phrase;
  phraseIndex: number;
  lessonId: string;
  lessonTitle: string;
  unitTitle: string;
  trackId: string;
  trackTitle: string;
  level: string;
}

/**
 * Collect study phrases scoped to a single lesson, its parent unit, or the entire track.
 */
export function collectStudyPhrases(lessonId: string, scope: StudyScope): StudyPhraseItem[] {
  const ref = getLesson(lessonId);
  if (!ref) return [];

  const targetLessons: { lesson: Lesson; unitTitle: string }[] =
    scope === "lesson"
      ? [{ lesson: ref.lesson, unitTitle: ref.unit.title }]
      : scope === "unit"
        ? ref.unit.lessons.map((l) => ({ lesson: l, unitTitle: ref.unit.title }))
        : ref.track.units.flatMap((u) => u.lessons.map((l) => ({ lesson: l, unitTitle: u.title })));

  const items: StudyPhraseItem[] = [];
  for (const { lesson, unitTitle } of targetLessons) {
    lesson.phrases.forEach((phrase, phraseIndex) => {
      items.push({
        key: phraseKey(lesson.id, phraseIndex),
        phrase,
        phraseIndex,
        lessonId: lesson.id,
        lessonTitle: lesson.titleVi,
        unitTitle,
        trackId: ref.track.id,
        trackTitle: ref.track.title,
        level: lesson.level,
      });
    });
  }
  return items;
}

/* ------------------------------------------------------------------ Dictation */

export type DictationToken =
  | { kind: "text"; text: string }
  | {
      kind: "blank";
      blankIndex: number;
      answer: string;
      prefix: string;
      suffix: string;
    };

export interface DictationChallenge {
  difficulty: "easy" | "full";
  tokens: DictationToken[];
  blanks: string[];
  fullEn: string;
}

const STOP_WORDS = new Set([
  "the",
  "and",
  "for",
  "with",
  "that",
  "this",
  "from",
  "have",
  "your",
  "just",
  "what",
  "when",
  "where",
  "will",
  "would",
  "could",
  "should",
  "there",
  "here",
  "very",
  "some",
  "into",
  "about",
  "please",
]);

function splitPunct(token: string): { prefix: string; core: string; suffix: string } {
  const m = /^([^A-Za-z0-9']*)([A-Za-z0-9'’-]+)([^A-Za-z0-9']*)$/.exec(token);
  if (!m) return { prefix: "", core: token, suffix: "" };
  return { prefix: m[1] ?? "", core: m[2] ?? token, suffix: m[3] ?? "" };
}

/**
 * Build a dictation challenge for a phrase:
 * - "easy": masks 2–3 high-value content words (preferring `phrase.cloze.target` + long content words)
 * - "full": learner listens and types the complete English sentence
 */
export function buildDictationChallenge(
  phrase: Phrase,
  difficulty: "easy" | "full",
): DictationChallenge {
  if (difficulty === "full") {
    return {
      difficulty: "full",
      tokens: [],
      blanks: [phrase.en],
      fullEn: phrase.en,
    };
  }

  const rawWords = phrase.en.trim().split(/\s+/);
  const parsed = rawWords.map((raw, idx) => ({ idx, raw, ...splitPunct(raw) }));

  const clozeWords = new Set(
    (phrase.cloze?.target ?? "")
      .toLowerCase()
      .split(/\s+/)
      .map((w) => w.replace(/[^a-z0-9']/g, ""))
      .filter((w) => w.length >= 2),
  );

  // Score candidate indices so blanks target meaningful, memorable words
  const candidates = parsed
    .filter((w) => /[A-Za-z]{2,}/.test(w.core))
    .map((w) => {
      const lower = w.core.toLowerCase().replace(/[^a-z0-9']/g, "");
      let priority = w.core.length;
      if (clozeWords.has(lower)) priority += 20;
      if (STOP_WORDS.has(lower)) priority -= 6;
      return { idx: w.idx, priority };
    })
    .sort((a, b) => b.priority - a.priority);

  const desiredBlanks = rawWords.length <= 4 ? 1 : rawWords.length <= 8 ? 2 : 3;
  const chosen = new Set<number>();
  for (const c of candidates) {
    if (chosen.size >= desiredBlanks) break;
    // Prefer spacing blanks out when possible
    if (
      chosen.size > 0 &&
      (chosen.has(c.idx - 1) || chosen.has(c.idx + 1)) &&
      candidates.length > desiredBlanks + 2
    ) {
      continue;
    }
    chosen.add(c.idx);
  }
  // Fallback if spacing skipped too many
  for (const c of candidates) {
    if (chosen.size >= desiredBlanks) break;
    chosen.add(c.idx);
  }

  const tokens: DictationToken[] = [];
  const blanks: string[] = [];
  for (const w of parsed) {
    if (chosen.has(w.idx)) {
      const blankIndex = blanks.length;
      blanks.push(w.core);
      tokens.push({
        kind: "blank",
        blankIndex,
        answer: w.core,
        prefix: w.prefix,
        suffix: w.suffix,
      });
    } else {
      tokens.push({ kind: "text", text: w.raw });
    }
  }

  return {
    difficulty: "easy",
    tokens,
    blanks,
    fullEn: phrase.en,
  };
}

export function checkDictationBlank(input: string, answer: string): boolean {
  if (!input.trim() || !answer.trim()) return false;
  return similarity(input, answer) === 1;
}

/* ------------------------------------------------------------------ Match Sprint */

export interface MatchCard {
  id: string;
  pairId: string;
  side: "en" | "vi";
  text: string;
  ipa?: string | undefined;
  srsKey: string;
}

export interface MatchDeck {
  left: MatchCard[];
  right: MatchCard[];
  pairCount: number;
}

export function buildMatchPairs(items: StudyPhraseItem[], count = 6): MatchDeck {
  const unique: StudyPhraseItem[] = [];
  const seenEn = new Set<string>();
  for (const item of shuffle(items)) {
    const key = item.phrase.en.toLowerCase();
    if (seenEn.has(key)) continue;
    seenEn.add(key);
    unique.push(item);
    if (unique.length >= count) break;
  }

  const left: MatchCard[] = unique.map((item, idx) => ({
    id: `en:${idx}:${item.key}`,
    pairId: item.key,
    side: "en",
    text: item.phrase.en,
    ipa: item.phrase.ipa,
    srsKey: item.key,
  }));

  const right: MatchCard[] = shuffle(
    unique.map((item, idx) => ({
      id: `vi:${idx}:${item.key}`,
      pairId: item.key,
      side: "vi" as const,
      text: item.phrase.vi,
      srsKey: item.key,
    })),
  );

  return { left, right, pairCount: unique.length };
}

/* ------------------------------------------------------------------ Personal Notebook */

export interface NotebookEntry {
  id: string;
  lessonId: string;
  lessonTitle: string;
  trackId: string;
  patternTemplate?: string | undefined;
  sentence: string;
  betterVersion?: string | null | undefined;
  betterVersionVi?: string | null | undefined;
  score: number;
  summaryVi: string;
  createdAt: string;
}

const NOTEBOOK_KEY = "sonevo:notebook_v1";
const MATCH_BEST_KEY = "sonevo:match_best_v1";

export function readNotebook(lessonId?: string): NotebookEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(NOTEBOOK_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid = parsed.filter(
      (e): e is NotebookEntry =>
        Boolean(e) &&
        typeof e === "object" &&
        typeof e.id === "string" &&
        typeof e.sentence === "string",
    );
    return lessonId ? valid.filter((e) => e.lessonId === lessonId) : valid;
  } catch {
    return [];
  }
}

export function saveNotebookEntry(entry: Omit<NotebookEntry, "id" | "createdAt">): NotebookEntry {
  const full: NotebookEntry = {
    ...entry,
    id: `nb_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
  };
  if (typeof window !== "undefined") {
    try {
      const existing = readNotebook();
      const next = [full, ...existing].slice(0, 120);
      localStorage.setItem(NOTEBOOK_KEY, JSON.stringify(next));
    } catch {
      /* ignore quota errors */
    }
  }
  return full;
}

export function deleteNotebookEntry(id: string): void {
  if (typeof window === "undefined") return;
  try {
    const next = readNotebook().filter((e) => e.id !== id);
    localStorage.setItem(NOTEBOOK_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
}

export function readMatchBestTime(scopeKey: string): number | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(MATCH_BEST_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, number>;
    const v = map[scopeKey];
    return typeof v === "number" && Number.isFinite(v) && v > 0 ? v : null;
  } catch {
    return null;
  }
}

export function saveMatchBestTime(scopeKey: string, seconds: number): number {
  const rounded = Math.max(1, Math.round(seconds * 10) / 10);
  if (typeof window === "undefined") return rounded;
  try {
    const raw = localStorage.getItem(MATCH_BEST_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, number>) : {};
    const prev = map[scopeKey];
    const best = typeof prev === "number" && prev > 0 ? Math.min(prev, rounded) : rounded;
    map[scopeKey] = best;
    localStorage.setItem(MATCH_BEST_KEY, JSON.stringify(map));
    return best;
  } catch {
    return rounded;
  }
}
