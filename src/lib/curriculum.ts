import {
  ADDED_LESSONS,
  allLessons,
  getLesson,
  trackLessons,
  type Lesson,
  type Phrase,
  type SubstitutionPattern,
  type Track,
  type VietlishTrap,
} from "@/data/curriculum";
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

/**
 * A lesson added later does not count, and is never "next", for someone who already passed a
 * later lesson of the same course, until they open it themselves. The exception is a newcomer:
 * whoever opened the first added lesson is on the new path, so lessons that path teaches earlier
 * do not push an added one aside.
 */
export function isSetAside(lessonId: string, scores: ScoreMap) {
  const taughtBefore = ADDED_LESSONS[lessonId];
  const ref = taughtBefore && getLesson(lessonId);
  if (!ref || lessonState(lessonId, scores).attempted) return false;
  const newcomer = lessonState("core-u0-l1", scores).attempted;
  return trackLessons(ref.track)
    .slice(ref.index + 1)
    .some((l) => lessonState(l.id, scores).done && !(newcomer && taughtBefore.includes(l.id)));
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
  const lessons = trackLessons(track).filter((l) => !isSetAside(l.id, scores));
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
  | {
      kind: "listen";
      key: string;
      en: string;
      ipa?: string | undefined;
      pronunciationTip?: string | undefined;
      options: string[];
      answer: string;
    }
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
      explain?: string | undefined;
    }
  | {
      kind: "vietlish";
      key: string;
      vi: string;
      wrong: string;
      why: string;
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
      isChunks?: boolean | undefined;
    }
  | {
      kind: "reply";
      prompt: string;
      promptVi: string;
      who: string;
      options: string[];
      answer: string;
      answerVi: string;
      whyWrongByOption?: Record<string, string> | undefined;
    }
  | {
      kind: "speak";
      key: string;
      en: string;
      vi: string;
      ipa?: string | undefined;
      pronunciationTip?: string | undefined;
      vietlish?: VietlishTrap | undefined;
      pattern?: SubstitutionPattern | undefined;
    };

export const EXERCISE_LABELS: Record<Exercise["kind"], string> = {
  listen: "Nghe & chọn nghĩa",
  translate: "Chọn câu tiếng Anh",
  cloze: "Điền cụm từ chuẩn",
  vietlish: "Tránh lỗi Vietlish",
  order: "Ghép cụm thành câu",
  reply: "Nhập vai phản xạ",
  speak: "Luyện nói & phát âm",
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

/** Fallback word blanked out in a cloze item when no authored `phrase.cloze` exists. */
export function clozeWord(en: string): string | undefined {
  const words = en.match(WORD_RE) ?? [];
  return words
    .filter((w) => w.length >= 3 && !STOP.has(w.toLowerCase()))
    .sort((a, b) => b.length - a.length)[0];
}

export function tokens(s: string) {
  return s.trim().split(/\s+/);
}

/** Common English contractions expanded so speech recognition variants ("I would" vs "I'd") match fairly. */
const CONTRACTIONS: [RegExp, string][] = [
  [/\bi'm\b/g, "i am"],
  [/\bi'd\b/g, "i would"],
  [/\bi'll\b/g, "i will"],
  [/\bi've\b/g, "i have"],
  [/\byou're\b/g, "you are"],
  [/\byou'd\b/g, "you would"],
  [/\byou'll\b/g, "you will"],
  [/\byou've\b/g, "you have"],
  [/\bhe's\b/g, "he is"],
  [/\bshe's\b/g, "she is"],
  [/\bit's\b/g, "it is"],
  [/\bwe're\b/g, "we are"],
  [/\bwe'll\b/g, "we will"],
  [/\bwe've\b/g, "we have"],
  [/\bthey're\b/g, "they are"],
  [/\bthey'll\b/g, "they will"],
  [/\bthat's\b/g, "that is"],
  [/\bthere's\b/g, "there is"],
  [/\bwhat's\b/g, "what is"],
  [/\bhow's\b/g, "how is"],
  [/\blet's\b/g, "let us"],
  [/\bcan't\b/g, "can not"],
  [/\bcannot\b/g, "can not"],
  [/\bwhere's\b/g, "where is"],
  [/\bwho's\b/g, "who is"],
  [/\bwe'd\b/g, "we would"],
  [/\bthey'd\b/g, "they would"],
  [/\bthey've\b/g, "they have"],
  [/\bmustn't\b/g, "must not"],
  [/\bwon't\b/g, "will not"],
  [/\bdon't\b/g, "do not"],
  [/\bdoesn't\b/g, "does not"],
  [/\bdidn't\b/g, "did not"],
  [/\bisn't\b/g, "is not"],
  [/\baren't\b/g, "are not"],
  [/\bwasn't\b/g, "was not"],
  [/\bweren't\b/g, "were not"],
  [/\bhaven't\b/g, "have not"],
  [/\bhasn't\b/g, "has not"],
  [/\bwouldn't\b/g, "would not"],
  [/\bcouldn't\b/g, "could not"],
  [/\bshouldn't\b/g, "should not"],
];

/** Normalize for comparing sentences: lowercase, no punctuation, single spaces. */
export function normalizeSentence(s: string) {
  return s
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9' ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const SMALL_NUMBERS =
  "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty".split(
    " ",
  );

function expandForSpeech(s: string): string[] {
  let text = normalizeSentence(s.normalize("NFD").replace(/\p{M}/gu, "").replace(/[đĐ]/g, "d"))
    .replace(/\b(okay|ok)\b/g, "ok")
    .replace(/\b([0-9]|1[0-9]|20)\b/g, (n) => SMALL_NUMBERS[Number(n)]!);
  for (const [re, rep] of CONTRACTIONS) text = text.replace(re, rep);
  return text.split(" ").filter(Boolean);
}

export interface WordMatch {
  word: string;
  matched: boolean;
}

export interface SpeechAlignment {
  score: number;
  words: WordMatch[];
  missing: string[];
  extra: string[];
}

/**
 * Word-order-aware speech alignment using Longest Common Subsequence (LCS).
 * Handles contractions fairly ("I would like" matches "I'd like") and returns per-word
 * match status so the UI can highlight exactly which words were missed or mispronounced.
 */
export function alignSpeech(said: string, target: string): SpeechAlignment {
  const displayTokens = tokens(target);
  const saidWords = expandForSpeech(said);

  // Map each target display token to its expanded normalized word(s).
  const targetExpanded: { word: string; displayIdx: number }[] = [];
  displayTokens.forEach((tok, displayIdx) => {
    const parts = expandForSpeech(tok);
    for (const word of parts) targetExpanded.push({ word, displayIdx });
  });

  const m = saidWords.length;
  const n = targetExpanded.length;
  if (n === 0) return { score: 0, words: [], missing: [], extra: saidWords };

  // Standard LCS DP table.
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (saidWords[i - 1] === targetExpanded[j - 1]!.word) {
        dp[i]![j] = dp[i - 1]![j - 1]! + 1;
      } else {
        dp[i]![j] = Math.max(dp[i - 1]![j]!, dp[i]![j - 1]!);
      }
    }
  }

  // Backtrack to find which expanded target indices matched in order.
  const matchedExpanded = new Set<number>();
  const matchedSaid = new Set<number>();
  let i = m;
  let j = n;
  while (i > 0 && j > 0) {
    if (saidWords[i - 1] === targetExpanded[j - 1]!.word) {
      matchedExpanded.add(j - 1);
      matchedSaid.add(i - 1);
      i--;
      j--;
    } else if (dp[i - 1]![j]! >= dp[i]![j - 1]!) {
      i--;
    } else {
      j--;
    }
  }

  // Collapse back to display tokens: a display token counts as matched if all its parts matched.
  const perDisplay = new Map<number, boolean>();
  targetExpanded.forEach((item, idx) => {
    const prev = perDisplay.get(item.displayIdx) ?? true;
    perDisplay.set(item.displayIdx, prev && matchedExpanded.has(idx));
  });

  const words: WordMatch[] = displayTokens.map((word, idx) => ({
    word,
    matched: perDisplay.get(idx) ?? true,
  }));
  const missing = words.filter((w) => !w.matched).map((w) => w.word);
  const lcsLen = dp[m]![n]!;
  const extra = saidWords.filter((_, idx) => !matchedSaid.has(idx));
  const score = lcsLen / Math.max(n, m);
  return { score: Math.min(1, score), words, missing, extra };
}

/** Order-aware word similarity (0–1) between what was said and the target phrase. */
export function similarity(said: string, target: string) {
  return alignSpeech(said, target).score;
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

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function locateTarget(en: string, target: string): number {
  const boundaryRe = new RegExp(`(?<![A-Za-z'-])${escapeRegExp(target)}(?![A-Za-z'-])`);
  const at = en.search(boundaryRe);
  return at >= 0 ? at : en.indexOf(target);
}

function makeClozeExercise(
  lessonId: string,
  p: Phrase,
  i: number,
  lessonWords: string[],
  globalWords: string[],
): Extract<Exercise, { kind: "cloze" }> | null {
  // Prefer author-crafted targeted collocation/grammar cloze.
  if (p.cloze) {
    const at = locateTarget(p.en, p.cloze.target);
    if (at >= 0) {
      const distractors = pickDistinct(p.cloze.distractors, p.cloze.target, 3);
      if (distractors.length >= 2) {
        return {
          kind: "cloze",
          key: phraseKey(lessonId, i),
          before: p.en.slice(0, at),
          after: p.en.slice(at + p.cloze.target.length),
          vi: p.vi,
          en: p.en,
          answer: p.cloze.target,
          options: shuffle([p.cloze.target, ...distractors]),
          explain: p.cloze.explain,
        };
      }
    }
  }

  // Fallback for legacy lessons without `phrase.cloze`.
  const word = clozeWord(p.en);
  if (!word) return null;
  const at = locateTarget(p.en, word);
  if (at < 0) return null;
  const near = pickDistinct(lessonWords, word, 2);
  const taken = new Set(near.map((w) => w.toLowerCase()));
  const far = pickDistinct(
    globalWords.filter((w) => !taken.has(w.toLowerCase())),
    word,
    3 - near.length,
  );
  return {
    kind: "cloze",
    key: phraseKey(lessonId, i),
    before: p.en.slice(0, at),
    after: p.en.slice(at + word.length),
    vi: p.vi,
    en: p.en,
    answer: word,
    options: shuffle([word, ...near, ...far]),
  };
}

function makeVietlishExercise(
  lessonId: string,
  p: Phrase,
  i: number,
  enPool: (exclude: string) => string[],
): Extract<Exercise, { kind: "vietlish" }> | null {
  if (!p.vietlish) return null;
  const extra = enPool(p.en).find(
    (c) =>
      c.toLowerCase() !== p.vietlish!.wrong.toLowerCase() && c.toLowerCase() !== p.en.toLowerCase(),
  );
  if (!extra) return null;
  return {
    kind: "vietlish",
    key: phraseKey(lessonId, i),
    vi: p.vi,
    wrong: p.vietlish.wrong,
    why: p.vietlish.why,
    en: p.en,
    answer: p.en,
    options: shuffle([p.en, p.vietlish.wrong, extra]),
  };
}

/**
 * Build the practice part of a lesson from its content, ordered by increasing cognitive demand:
 * 1. Sound Recognition (listen)
 * 2. Targeted Collocation / Grammar Cloze (cloze)
 * 3. Vietlish Spot & Fix (vietlish)
 * 4. Active Recall (translate)
 * 5. Chunk / Word Assembly (order)
 * 6. Contextual Role-play Reflex (reply)
 * 7. Word-Diff Speaking & Personalization (speak)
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

  // 1. Recognition: hear the phrase, pick its meaning (up to 4 items if lesson has rich drills, else all).
  const hasRichDrills = ph.some((p) => p.vietlish || p.cloze);
  const listenItems = hasRichDrills
    ? shuffle(ph.map((p, i) => ({ p, i }))).slice(0, Math.min(4, ph.length))
    : ph.map((p, i) => ({ p, i }));
  listenItems.forEach(({ p, i }) => {
    out.push({
      kind: "listen",
      key: phraseKey(lesson.id, i),
      en: p.en,
      ipa: p.ipa,
      pronunciationTip: p.pronunciationTip,
      answer: p.vi,
      options: shuffle([p.vi, ...viPool(p.vi)]),
    });
  });

  // 2. Targeted Collocation Cloze (prioritize authored `phrase.cloze`).
  const lessonWords = ph.map((p) => clozeWord(p.en)).filter((w): w is string => !!w);
  const globalWords = otherPhrases.map((p) => clozeWord(p.en)).filter((w): w is string => !!w);
  const clozeCandidates = [
    ...shuffle(ph.map((p, i) => ({ p, i })).filter(({ p }) => !!p.cloze)),
    ...shuffle(ph.map((p, i) => ({ p, i })).filter(({ p }) => !p.cloze)),
  ].slice(0, Math.min(4, ph.length));
  for (const { p, i } of clozeCandidates) {
    const item = makeClozeExercise(lesson.id, p, i, lessonWords, globalWords);
    if (item) out.push(item);
  }

  // 3. Vietlish Spot & Fix (up to 2 items for phrases with authored Vietlish traps).
  const vietlishIndices = new Set<number>();
  shuffle(ph.map((p, i) => ({ p, i })).filter(({ p }) => !!p.vietlish))
    .slice(0, 2)
    .forEach(({ p, i }) => {
      const item = makeVietlishExercise(lesson.id, p, i, enPool);
      if (item) {
        vietlishIndices.add(i);
        out.push(item);
      }
    });

  // 4. Recall: Vietnamese → choose the English phrase (prioritize phrases not yet in vietlish).
  const translateCandidates = [
    ...shuffle(ph.map((p, i) => ({ p, i })).filter(({ i }) => !vietlishIndices.has(i))),
    ...shuffle(ph.map((p, i) => ({ p, i })).filter(({ i }) => vietlishIndices.has(i))),
  ].slice(0, Math.min(3, Math.ceil(ph.length / 2)));
  translateCandidates.forEach(({ p, i }) => {
    out.push({
      kind: "translate",
      key: phraseKey(lesson.id, i),
      vi: p.vi,
      en: p.en,
      answer: p.en,
      options: shuffle([p.en, ...enPool(p.en)]),
    });
  });

  // 5. Chunk / Word Assembly: prefer meaningful chunks from phrases, fallback to dialogue lines.
  const chunkedPhrases = ph
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => p.chunks && p.chunks.length >= 3 && p.chunks.length <= 6);
  if (chunkedPhrases.length > 0) {
    shuffle(chunkedPhrases)
      .slice(0, 2)
      .forEach(({ p, i }) => {
        const t = p.chunks!;
        out.push({
          kind: "order",
          key: phraseKey(lesson.id, i),
          en: p.en,
          vi: p.vi,
          tokens: t,
          order: scrambled(t.length),
          isChunks: true,
        });
      });
  } else {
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
  }

  // 6. Contextual Role-play: prefer authored same-context distractors with `whyWrong`.
  const { lines, you, speakers, contextualReplies } = lesson.dialogue;
  const contextualByLine = new Map((contextualReplies ?? []).map((r) => [r.lineIndex, r]));
  const otherLines = others.flatMap((l) => l.dialogue.lines.map(([, en]) => en));
  const pairs: {
    lineIndex: number;
    prompt: (typeof lines)[number];
    reply: (typeof lines)[number];
  }[] = [];
  for (let i = 1; i < lines.length; i++) {
    const prev = lines[i - 1]!;
    const cur = lines[i]!;
    if (cur[0] === you && prev[0] !== you) pairs.push({ lineIndex: i, prompt: prev, reply: cur });
  }
  const orderedPairs = [
    ...shuffle(pairs.filter((p) => contextualByLine.has(p.lineIndex))),
    ...shuffle(pairs.filter((p) => !contextualByLine.has(p.lineIndex))),
  ].slice(0, 3);
  orderedPairs.forEach(({ lineIndex, prompt, reply }) => {
    const authored = contextualByLine.get(lineIndex);
    if (authored && authored.distractors.length >= 2) {
      const distractors = authored.distractors.filter(
        (d) => d.text.toLowerCase() !== reply[1].toLowerCase(),
      );
      if (distractors.length >= 2) {
        const picked = distractors.slice(0, 2);
        const whyWrongByOption: Record<string, string> = {};
        for (const d of picked) whyWrongByOption[d.text] = d.whyWrong;
        out.push({
          kind: "reply",
          prompt: prompt[1],
          promptVi: prompt[2],
          who: speakers[prompt[0]],
          answer: reply[1],
          answerVi: reply[2],
          options: shuffle([reply[1], ...picked.map((d) => d.text)]),
          whyWrongByOption,
        });
        return;
      }
    }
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

  // 7. Active Speaking: shadow + personalize key phrases when browser supports speech recognition.
  if (opts.speak) {
    const speakPool = [
      ...shuffle(
        ph.map((p, i) => ({ p, i })).filter(({ p }) => !!p.pattern || !!p.pronunciationTip),
      ),
      ...shuffle(ph.map((p, i) => ({ p, i })).filter(({ p }) => !p.pattern && !p.pronunciationTip)),
    ].slice(0, 2);
    speakPool.forEach(({ p, i }) =>
      out.push({
        kind: "speak",
        key: phraseKey(lesson.id, i),
        en: p.en,
        vi: p.vi,
        ipa: p.ipa,
        pronunciationTip: p.pronunciationTip,
        vietlish: p.vietlish,
        pattern: p.pattern,
      }),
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

/**
 * Build an Active Progressive SRS review session.
 * When `progress` is supplied, difficulty escalates with the phrase's Leitner box:
 * - Box 0–1: listen / targeted cloze
 * - Box 2:   vietlish / translate
 * - Box 3:   chunk assembly / cloze
 * - Box 4–5: speaking (when supported) / translate
 */
export function buildReview(
  keys: string[],
  progress?: ProgressMap,
  opts?: { speak?: boolean },
): Exercise[] {
  const items = keys.map(parsePhraseKey).filter((x): x is NonNullable<typeof x> => !!x);
  const allPh = allLessons().flatMap((l) => l.phrases);
  const allVi = allPh.map((x) => x.vi);
  const allEn = allPh.map((x) => x.en);
  const globalWords = allPh.map((x) => clozeWord(x.en)).filter((w): w is string => !!w);

  const enPool = (exclude: string) => pickDistinct(allEn, exclude, 3);

  return items.map(({ lesson, index }, n) => {
    const p = lesson.phrases[index]!;
    const key = phraseKey(lesson.id, index);
    const box = progress?.[key]?.box;

    // Progressive active recall when Leitner box info is available.
    if (typeof box === "number") {
      if (box >= 4 && opts?.speak) {
        return {
          kind: "speak",
          key,
          en: p.en,
          vi: p.vi,
          ipa: p.ipa,
          pronunciationTip: p.pronunciationTip,
          vietlish: p.vietlish,
          pattern: p.pattern,
        };
      }
      if (box === 3 && p.chunks && p.chunks.length >= 3) {
        return {
          kind: "order",
          key,
          en: p.en,
          vi: p.vi,
          tokens: p.chunks,
          order: scrambled(p.chunks.length),
          isChunks: true,
        };
      }
      if (box === 2 && p.vietlish) {
        const vl = makeVietlishExercise(lesson.id, p, index, enPool);
        if (vl) return vl;
      }
      if ((box <= 1 && n % 2 === 1) || box === 3) {
        const lessonWords = lesson.phrases
          .map((x) => clozeWord(x.en))
          .filter((w): w is string => !!w);
        const cl = makeClozeExercise(lesson.id, p, index, lessonWords, globalWords);
        if (cl) return cl;
      }
    }

    if (n % 2 === 0) {
      return {
        kind: "listen",
        key,
        en: p.en,
        ipa: p.ipa,
        pronunciationTip: p.pronunciationTip,
        answer: p.vi,
        options: shuffle([p.vi, ...pickDistinct(allVi, p.vi, 3)]),
      };
    }
    return {
      kind: "translate",
      key,
      vi: p.vi,
      en: p.en,
      answer: p.en,
      options: shuffle([p.en, ...pickDistinct(allEn, p.en, 3)]),
    };
  });
}
