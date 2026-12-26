import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";

import { useAuth } from "@/hooks/use-auth";
import { getLesson } from "@/data/curriculum";
import { lessonKey, scorePct, type ScoreMap } from "@/lib/curriculum";
import {
  clearGuestDiagnosis,
  onGuestDiagnosis,
  rawGuestDiagnosis,
  readGuestDiagnosis,
} from "@/lib/guest-trial";
import {
  courseNext,
  getPath,
  pathLessons,
  pathPosition,
  resolveChoice,
  resolvePosition,
} from "@/lib/paths";
import { prefsFromResult } from "@/lib/placement";
import { savePrefs, usePrefs, type LearnerPrefs } from "@/lib/preferences";
import { useLessonScores } from "@/lib/progress";

const NO_SCORES: ScoreMap = {};

/** The result a visitor saved on this device. Null on the server and while hydrating. */
export function useGuestDiagnosis() {
  const raw = useSyncExternalStore(onGuestDiagnosis, rawGuestDiagnosis, () => null);
  // Storage is only read once `raw` says so: the first render has to match the server's HTML.
  return useMemo(() => (raw ? readGuestDiagnosis() : null), [raw]);
}

/**
 * Where this person is on their path: a member from their preferences and scores, a visitor from
 * the result saved on the device. `position` is undefined when nobody has chosen a path yet.
 */
export function useLearningPath() {
  const { user, loading } = useAuth();
  const prefs = usePrefs();
  const query = useLessonScores();
  const guest = useGuestDiagnosis();
  const scores = (query.data as ScoreMap | undefined) ?? NO_SCORES;
  const chosen = user && (prefs.onboarded || prefs.track || !guest) ? prefs : (guest ?? prefs);
  const position = useMemo(() => resolvePosition(chosen, scores), [chosen, scores]);
  return {
    /** False until the next lesson can be named without changing a moment later. */
    ready: !loading && (!user || query.isSuccess || query.isError),
    prefs,
    scores,
    /** What the position is worked out from: the account, or a result found before signing up. */
    chosen,
    position,
  };
}

/**
 * What to open after the lesson just finished, counting its result before the server has it.
 * A lesson from outside the path is followed by the rest of its own course.
 */
export function useNextLesson(lessonId: string, correct: number, total: number) {
  const { chosen, scores } = useLearningPath();
  const key = lessonKey(lessonId);
  const before = scores[key];
  const result = { best_score: correct, total, attempts: (before?.attempts ?? 0) + 1 };
  const counted = scorePct(result) > scorePct(before) ? { ...scores, [key]: result } : scores;
  const position = resolvePosition(chosen, counted) ?? pathPosition(getPath("start")!, counted);
  const onPath = pathLessons(position.path).some((l) => l.id === lessonId);
  const course = onPath ? undefined : courseNext(getLesson(lessonId)!.track, counted, position);
  return course ?? position.next;
}

/** What still has to be written to the account, or undefined when it is up to date. */
export function pendingPathPatch(prefs: LearnerPrefs, scores: ScoreMap): LearnerPrefs | undefined {
  const choice = resolveChoice(prefs, scores);
  if (!choice) return undefined;
  const next = resolvePosition(prefs, scores)?.next;
  const patch: LearnerPrefs = {
    path: choice.path,
    startStage: choice.startStage,
    startLesson: choice.startLesson,
    workTrack: choice.workTrack,
    track: next ? getLesson(next.id)!.track.id : prefs.track,
  };
  const same = (Object.keys(patch) as (keyof LearnerPrefs)[]).every((k) => patch[k] === prefs[k]);
  return same ? undefined : patch;
}

/**
 * Writes the path to the account: once for accounts older than paths, once for a visitor who
 * found their starting point before signing up, and whenever the next lesson is in another
 * course, because the phone app only reads `track`.
 */
export function useSettlePath(enabled: boolean) {
  const { user } = useAuth();
  const prefs = usePrefs();
  const query = useLessonScores();
  const scores = query.data as ScoreMap | undefined;
  const guest = useGuestDiagnosis();
  const tried = useRef("");

  useEffect(() => {
    if (!enabled || !user || !scores) return;
    const fromGuest = guest && !prefs.onboarded;
    const patch = fromGuest ? prefsFromResult(guest) : pendingPathPatch(prefs, scores);
    if (guest && !fromGuest) clearGuestDiagnosis();
    if (!patch) return;
    // One attempt per change: an account that cannot be saved still works from what is on screen.
    const key = user.id + JSON.stringify(patch);
    if (tried.current === key) return;
    tried.current = key;
    void savePrefs(prefs, patch)
      .then(() => fromGuest && clearGuestDiagnosis())
      .catch(() => {});
  }, [enabled, user, prefs, scores, guest]);
}
