import { coreTrack } from "./core";
import {
  bankingTrack,
  fnbTrack,
  healthTrack,
  officeTrack,
  salesTrack,
  techTrack,
  travelTrack,
  upcomingTracks,
} from "./domains";
import { ieltsBridgeTrack } from "./ielts";
import { pronunciationTrack } from "./pronunciation";
import type { Lesson, Track, Unit } from "./types";

export { ADDED_LESSONS } from "./added";
export type * from "./types";

/**
 * Every track in catalog order:
 * - coreTrack stays at index 0 for backward compatibility with existing links & tests
 * - pronunciationTrack (Track 0 foundation for beginners / lost basics)
 * - ieltsBridgeTrack (B1+ fluency & IELTS Speaking bridge)
 * - live ESP domain tracks (all 7 industry specializations), then any upcoming tracks.
 */
export const TRACKS: Track[] = [
  coreTrack,
  pronunciationTrack,
  ieltsBridgeTrack,
  bankingTrack,
  techTrack,
  travelTrack,
  officeTrack,
  healthTrack,
  salesTrack,
  fnbTrack,
  ...upcomingTracks,
];

export interface LessonRef {
  lesson: Lesson;
  unit: Unit;
  track: Track;
  /** 0-based index across the whole track. */
  index: number;
  prev?: Lesson | undefined;
  next?: Lesson | undefined;
}

const lessonIndex = new Map<string, LessonRef>();
for (const track of TRACKS) {
  const flat = track.units.flatMap((unit) => unit.lessons.map((lesson) => ({ lesson, unit })));
  flat.forEach(({ lesson, unit }, index) => {
    if (lessonIndex.has(lesson.id)) throw new Error(`Duplicate lesson id ${lesson.id}`);
    lessonIndex.set(lesson.id, {
      lesson,
      unit,
      track,
      index,
      prev: flat[index - 1]?.lesson,
      next: flat[index + 1]?.lesson,
    });
  });
}

export function getTrack(id: string): Track | undefined {
  return TRACKS.find((t) => t.id === id);
}

export function getLesson(id: string): LessonRef | undefined {
  return lessonIndex.get(id);
}

export function trackLessons(track: Track): Lesson[] {
  return track.units.flatMap((u) => u.lessons);
}

export function allLessons(): Lesson[] {
  return TRACKS.flatMap(trackLessons);
}
