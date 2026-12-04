import { allLessons, getLesson, trackLessons, type Lesson, type Track } from "@/data/curriculum";
import { shuffle } from "./vocab";
import { isDue, type ProgressMap } from "./srs";

/* ------------------------------------------------------------------ ids & storage keys */

/**
 * Lesson results are stored in the existing `grammar_scores` table under this prefix and
 * phrases go through the Leitner boxes in `word_progress` under `ph:`, so the communication
 * path needs no schema change (see docs/DEPLOY.md).
 */
export const LESSON_KEY_PREFIX = "conv:";
export const PHRASE_KEY_PREFIX = "ph:";

export const lessonKey = (lessonId: string) => `${LESSON_KEY_PREFIX}${lessonId}`;
export const phraseKey = (lessonId: string, i: number) => `${PHRASE_KEY_PREFIX}${lessonId}:${i}`;

export function parsePhraseKey(key: string): { lesson: Lesson; index: number } | null {
  if (!key.startsWith(PHRASE_KEY_PREFIX)) return null;
  const [lessonId, idx] = key.slice(PHRASE_KEY_PREFIX.length).split(":");
  const ref = lessonId ? getLesson(lessonId) : undefined;
  const index = Number(idx);
  if (!ref || !Number.isInteger(index) || !ref.lesson.phrases[index]) return null;
  return { lesson: ref.lesson, index };
}

/* ------------------------------------------------------------------ scoring */

export interface LessonScore {
  best_score: number;
  total: number;
  attempts: number;
}
export type ScoreMap = Record<string, LessonScore | undefined>;

/** A lesson counts as completed from this accuracy upward. */
export const PASS_PCT = 60;

export function scorePct(s: LessonScore | undefined) {
  return s && s.total > 0 ? Math.round((s.best_score / s.total) * 100) : 0;
}

export function starsFor(pct: number) {
  if (pct >= 90) return 3;
  if (pct >= 75) return 2;
  if (pct >= PASS_PCT) return 1;
  return 0;
}

export function lessonState(lessonId: string, scores: ScoreMap) {
  const s = scores[lessonKey(lessonId)];
  const pct = scorePct(s);
  return { pct, stars: starsFor(pct), done: pct >= PASS_PCT, attempted: !!s };
}

export interface TrackProgress {
  total: number;
  done: number;
  stars: number;
  pct: number;
  /** The lesson the learner should open next (first not completed), or undefined when all are done. */
  next?: Lesson | undefined;
}

export function trackProgress(track: Track, scores: ScoreMap): TrackProgress {
  const lessons = trackLessons(track);
  let done = 0;
  let stars = 0;
  let next: Lesson | undefined;
  for (const l of lessons) {
    const st = lessonState(l.id, scores);
    if (st.done) done++;
    else if (!next) next = l;
    stars += st.stars;
  }
  return {
    total: lessons.length,
    done,
    stars,
    pct: lessons.length ? Math.round((done / lessons.length) * 100) : 0,
    next,
  };
}

/* ------------------------------------------------------------------ exercises */

export type Exercise =
  | { kind: "listen"; key: string; en: string; options: string[]; answer: string }
  | { kind: "translate"; key: string; vi: string; en: string; options: string[]; answer: string }
  | {
      kind: "cloze";
      key: string;
      before: string;
      after: string;
      vi: string;
      en: string;
      options: string[];
      answer: string;
    }
  | {
      kind: "order";
      key?: string | undefined;
      en: string;
      vi: string;
      tokens: string[];
      order: number[];
    }
  | {
      kind: "reply";
      prompt: string;
      promptVi: string;
      who: string;
      options: string[];
      answer: string;
      answerVi: string;
    }
  | { kind: "speak"; key: string; en: string; vi: string };

export const EXERCISE_LABELS: Record<Exercise["kind"], string> = {
  listen: "Nghe & chọn nghĩa",
  translate: "Chọn câu tiếng Anh",
  cloze: "Điền từ còn thiếu",
  order: "Sắp xếp câu",
  reply: "Nhập vai: chọn câu đáp",
  speak: "Luyện nói",
};

const WORD_RE = /[A-Za-z][A-Za-z'-]*/g;
const STOP = new Set([
  "the",
  "and",
  "you",
  "your",
  "for",
  "are",
  "can",
  "could",
  "would",
  "please",
  "this",
  "that",
  "with",
  "have",
  "what",
  "it's",
  "i'm",
  "i'd",
  "i'll",
  "let's",
  "is",
  "do",
  "does",
  "to",
  "of",
  "a",
  "an",
  "in",
  "on",
  "at",
  "me",
  "my",
]);

/** The word blanked out in a cloze item: the longest content word of the phrase. */
export function clozeWord(en: string): string | undefined {
  const words = en.match(WORD_RE) ?? [];
  return words
    .filter((w) => w.length >= 3 && !STOP.has(w.toLowerCase()))
    .sort((a, b) => b.length - a.length)[0];
}

export function tokens(s: string) {
  return s.trim().split(/\s+/);
}

/** Normalize for comparing sentences: lowercase, no punctuation, single spaces. */
export function normalizeSentence(s: string) {
  return s
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9' ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Word-level similarity (0–1) between what was said and the target, order-insensitive. */
export function similarity(said: string, target: string) {
  const a = normalizeSentence(said).split(" ").filter(Boolean);
  const b = normalizeSentence(target).split(" ").filter(Boolean);
  if (!b.length) return 0;
  const bag = new Map<string, number>();
  for (const w of a) bag.set(w, (bag.get(w) ?? 0) + 1);
  let hit = 0;
  for (const w of b) {
    const n = bag.get(w) ?? 0;
    if (n > 0) {
      hit++;
      bag.set(w, n - 1);
    }
  }
  return hit / Math.max(b.length, a.length * 0.8);
}

function scrambled(n: number) {
  const idx = Array.from({ length: n }, (_, i) => i);
  for (let k = 0; k < 8; k++) {
    const s = shuffle(idx);
    if (s.some((v, i) => v !== i)) return s;
  }
  return idx.reverse();
}

function pickDistinct(candidates: string[], exclude: string, n: number) {
  const seen = new Set([exclude.toLowerCase()]);
  const out: string[] = [];
  for (const c of shuffle(candidates)) {
    if (out.length >= n) break;
    const k = c.toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(c);
  }
  return out;
}

/**
 * Build the practice part of a lesson from its content. Distractors come from the lesson
 * itself first (harder, same topic), then from other lessons.
 */
export function buildExercises(lesson: Lesson, opts: { speak: boolean }): Exercise[] {
  const others = allLessons().filter((l) => l.id !== lesson.id);
  const otherPhrases = others.flatMap((l) => l.phrases);
  const ph = lesson.phrases;
  const out: Exercise[] = [];

  const viPool = (exclude: string) => {
    const own = ph.map((p) => p.vi);
    const near = pickDistinct(own, exclude, 3);
    return near.length >= 3
      ? near
      : [
          ...near,
          ...pickDistinct(
            otherPhrases.map((p) => p.vi),
            exclude,
            3 - near.length,
          ),
        ];
  };
  const enPool = (exclude: string) => {
    const own = ph.map((p) => p.en);
    const near = pickDistinct(own, exclude, 3);
    return near.length >= 3
      ? near
      : [
          ...near,
          ...pickDistinct(
            otherPhrases.map((p) => p.en),
            exclude,
            3 - near.length,
          ),
        ];
  };

  // 1. Recognition: hear the phrase, pick its meaning (every phrase once).
  ph.forEach((p, i) => {
    out.push({
      kind: "listen",
      key: phraseKey(lesson.id, i),
      en: p.en,
      answer: p.vi,
      options: shuffle([p.vi, ...viPool(p.vi)]),
    });
  });

  // 2. Recall: Vietnamese → choose the English phrase (half of them, in a new order).
  shuffle(ph.map((p, i) => ({ p, i })))
    .slice(0, Math.ceil(ph.length / 2))
    .forEach(({ p, i }) => {
      out.push({
        kind: "translate",
        key: phraseKey(lesson.id, i),
        vi: p.vi,
        en: p.en,
        answer: p.en,
        options: shuffle([p.en, ...enPool(p.en)]),
      });
    });

  // 3. Cloze: blank the key word of each remaining phrase.
  const lessonWords = ph.map((p) => clozeWord(p.en)).filter((w): w is string => !!w);
  const globalWords = otherPhrases.map((p) => clozeWord(p.en)).filter((w): w is string => !!w);
  shuffle(ph.map((p, i) => ({ p, i })))
    .slice(0, Math.min(4, ph.length))
    .forEach(({ p, i }) => {
      const word = clozeWord(p.en);
      if (!word) return;
      // Locate the whole word, not a substring of an earlier one ("ill" inside "will").
      const at = p.en.search(
        new RegExp(`(?<![A-Za-z'-])${word.replace(/[-']/g, "\\$&")}(?![A-Za-z'-])`),
      );
      if (at < 0) return;
      const near = pickDistinct(lessonWords, word, 2);
      const taken = new Set(near.map((w) => w.toLowerCase()));
      const far = pickDistinct(
        globalWords.filter((w) => !taken.has(w.toLowerCase())),
        word,
        3 - near.length,
      );
      out.push({
        kind: "cloze",
        key: phraseKey(lesson.id, i),
        before: p.en.slice(0, at),
        after: p.en.slice(at + word.length),
        vi: p.vi,
        en: p.en,
        answer: word,
        options: shuffle([word, ...near, ...far]),
      });
    });

  // 4. Word order: dialogue lines of a comfortable length.
  const orderable = lesson.dialogue.lines.filter(([, en]) => {
    const n = tokens(en).length;
    return n >= 4 && n <= 11;
  });
  shuffle(orderable)
    .slice(0, 2)
    .forEach(([, en, vi]) => {
      const t = tokens(en);
      out.push({ kind: "order", en, vi, tokens: t, order: scrambled(t.length) });
    });

  // 5. Role-play: the other speaker talks, the learner picks the right answer.
  const { lines, you, speakers } = lesson.dialogue;
  const otherLines = others.flatMap((l) => l.dialogue.lines.map(([, en]) => en));
  const pairs: { prompt: (typeof lines)[number]; reply: (typeof lines)[number] }[] = [];
  for (let i = 1; i < lines.length; i++) {
    const prev = lines[i - 1]!;
    const cur = lines[i]!;
    if (cur[0] === you && prev[0] !== you) pairs.push({ prompt: prev, reply: cur });
  }
  shuffle(pairs)
    .slice(0, 3)
    .forEach(({ prompt, reply }) => {
      out.push({
        kind: "reply",
        prompt: prompt[1],
        promptVi: prompt[2],
        who: speakers[prompt[0]],
        answer: reply[1],
        answerVi: reply[2],
        options: shuffle([reply[1], ...pickDistinct(otherLines, reply[1], 2)]),
      });
    });

  // 6. Speaking: shadow two key phrases (only when the browser can listen).
  if (opts.speak) {
    shuffle(ph.map((p, i) => ({ p, i })))
      .slice(0, 2)
      .forEach(({ p, i }) =>
        out.push({ kind: "speak", key: phraseKey(lesson.id, i), en: p.en, vi: p.vi }),
      );
  }

  return out;
}

/** Review items for phrases that are due today, most overdue first. */
export function duePhraseKeys(progress: ProgressMap, today: string, limit = 12) {
  return Object.values(progress)
    .filter(
      (p) =>
        p.word_id.startsWith(PHRASE_KEY_PREFIX) && isDue(p, today) && parsePhraseKey(p.word_id),
    )
    .sort((a, b) => a.next_review.localeCompare(b.next_review) || a.box - b.box)
    .slice(0, limit)
    .map((p) => p.word_id);
}

export function countPhrases(progress: ProgressMap, minBox = 1) {
  return Object.values(progress).filter(
    (p) => p.word_id.startsWith(PHRASE_KEY_PREFIX) && p.box >= minBox,
  ).length;
}

/** Build a short mixed quiz over specific phrases (used by the review screen). */
export function buildReview(keys: string[]): Exercise[] {
  const items = keys.map(parsePhraseKey).filter((x): x is NonNullable<typeof x> => !!x);
  const allPh = allLessons().flatMap((l) => l.phrases);
  return items.map(({ lesson, index }, n) => {
    const p = lesson.phrases[index]!;
    const key = phraseKey(lesson.id, index);
    if (n % 2 === 0) {
      return {
        kind: "listen",
        key,
        en: p.en,
        answer: p.vi,
        options: shuffle([
          p.vi,
          ...pickDistinct(
            allPh.map((x) => x.vi),
            p.vi,
            3,
          ),
        ]),
      };
    }
    return {
      kind: "translate",
      key,
      vi: p.vi,
      en: p.en,
      answer: p.en,
      options: shuffle([
        p.en,
        ...pickDistinct(
          allPh.map((x) => x.en),
          p.en,
          3,
        ),
      ]),
    };
  });
}
