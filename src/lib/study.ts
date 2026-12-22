import { allLessons, getLesson, getTrack, type Lesson, type Track } from "@/data/curriculum";
import { buildReview, duePhraseKeys, parsePhraseKey, phraseKey } from "./curriculum";
import type { ProgressMap } from "./srs";
import { shuffle } from "./vocab";

export const stageLabels = {
  intro: "Mục tiêu",
  gist: "Nghe hiểu",
  phrases: "Mẫu câu",
  dialogue: "Hội thoại & Nói",
  practice: "Luyện tập",
  summary: "Kết quả",
} as const;

export type StudyStage = keyof typeof stageLabels;
export type Checkpoint = Exclude<StudyStage, "intro" | "summary">;

// A checkpoint is a position, never an answer, recording, or score.
export function checkpointKey(userId: string, lessonId: string) {
  return `sonevo.v1.${userId}.${lessonId}`;
}

export function readCheckpoint(value: string | null, lesson: Lesson): Checkpoint | null {
  if (value === "gist" && lesson.dialogue.gist) return value;
  if (value === "phrases" || value === "dialogue" || value === "practice") return value;
  return null;
}

export const trackFilters = [
  { id: "all", label: "Tất cả" },
  { id: "foundation", label: "Nền tảng" },
  { id: "bridge", label: "IELTS" },
  { id: "domain", label: "Chuyên ngành" },
] as const;
export type TrackFilter = (typeof trackFilters)[number]["id"];

export function matchesFilter(track: Track, filter: TrackFilter) {
  return (
    track.status !== "soon" &&
    (filter === "all" ||
      track.kind === filter ||
      (filter === "foundation" && track.kind === "core"))
  );
}

function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

const catalog = allLessons().map((lesson) => {
  const { track, unit } = getLesson(lesson.id)!;
  const title = normalize([lesson.titleVi, lesson.title].join(" "));
  const topic = normalize([unit.title, track.title, lesson.level, lesson.goal].join(" "));
  const examples = lesson.phrases.map(({ en, vi }) => normalize(`${en} ${vi}`));
  return { lesson, track, title, topic, examples };
});

export function searchLessons(query: string, filter: TrackFilter) {
  const term = normalize(query);
  if (!term) return [];
  return catalog
    .flatMap(({ lesson, track, title, topic, examples }) => {
      if (!matchesFilter(track, filter)) return [];
      const index = examples.findIndex((p) => p.includes(term));
      const rank = title.includes(term) ? 0 : topic.includes(term) ? 1 : 2;
      if (rank === 2 && index < 0) return [];
      return [{ lesson, track, rank, phrase: lesson.phrases[index] }];
    })
    .sort((a, b) => a.rank - b.rank);
}

export function trialQuestions(lesson: Lesson) {
  const meanings = [...new Set(lesson.phrases.map((p) => p.vi))];
  return lesson.phrases.slice(0, 3).map((phrase) => {
    const others = shuffle(meanings.filter((meaning) => meaning !== phrase.vi)).slice(0, 2);
    return { phrase, choices: shuffle([...others, phrase.vi]) };
  });
}

export function dailyPlan(sessions: { mode: string; label: string }[], due: number) {
  const isCall = (s: { label: string }) => s.label.startsWith("Gọi thoại:");
  const call = sessions.some(isCall);
  const lesson = sessions.some((s) => s.mode === "conversation" && !isCall(s));
  const review =
    due === 0 && sessions.some((s) => ["review", "lesson", "flashcards"].includes(s.mode));
  return { call, lesson, review, completed: [call, lesson, review].filter(Boolean).length };
}

// Prioritize the scheduled queue. Spare-time practice is deliberately kept
// separate so an early check never pushes a due date forward.
export function reviewRound(progress: ProgressMap, today: string, trackId: string, speak: boolean) {
  const due = duePhraseKeys(progress, today, 12);
  if (due.length) return { items: buildReview(due, progress, { speak }), extra: false };

  const previous = Object.keys(progress)
    .filter((key) => parsePhraseKey(key))
    .sort((a, b) => progress[a]!.next_review.localeCompare(progress[b]!.next_review));
  const first = getTrack(trackId)?.units[0]?.lessons[0] ?? getTrack("core")!.units[0]!.lessons[0]!;
  const examples = first.phrases.map((_, i) => phraseKey(first.id, i));
  const keys = [...new Set([...previous, ...examples])].slice(0, 3);
  return { items: buildReview(keys, progress, { speak: false }), extra: true };
}
