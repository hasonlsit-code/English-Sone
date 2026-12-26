import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { allLessons, getLesson, getTrack, trackLessons } from "@/data/curriculum";
import { isSetAside, lessonKey, trackProgress, type ScoreMap } from "@/lib/curriculum";
import { readGuestDiagnosis, saveGuestDiagnosis } from "@/lib/guest-trial";
import {
  FIELD_TRACK_IDS,
  PATH_IDS,
  baseOf,
  courseNext,
  getPath,
  pathLessons,
  pathPosition,
  resolveChoice,
  resolvePosition,
  suggestTracks,
  type LearningPath,
} from "@/lib/paths";
import { beginnerResult } from "@/lib/placement";

const paths: LearningPath[] = [
  ...PATH_IDS.filter((id) => id !== "field").map((id) => getPath(id)!),
  ...FIELD_TRACK_IDS.map((id) => getPath("field", id)!),
];
const passed = (...ids: string[]): ScoreMap =>
  Object.fromEntries(ids.map((id) => [lessonKey(id), { best_score: 8, total: 10, attempts: 1 }]));
const failed = (id: string): ScoreMap => ({
  [lessonKey(id)]: { best_score: 3, total: 10, attempts: 1 },
});
const start = getPath("start")!;
const stage = (n: number) => start.stages[n - 1]!.lessonIds;
const core = getTrack("core")!;
const oldCore = (n: number) =>
  trackLessons(core)
    .filter((l) => !l.id.startsWith("core-u0"))
    .slice(0, n)
    .map((l) => l.id);

describe("path data", () => {
  it("only lists lessons that exist, each once per path", () => {
    expect(allLessons()).toHaveLength(89);
    expect(paths).toHaveLength(10);
    for (const path of paths) {
      const ids = path.stages.flatMap((s) => s.lessonIds);
      for (const id of ids) expect(getLesson(id), id).toBeDefined();
      expect(new Set(ids).size, path.title).toBe(ids.length);
    }
  });

  it("covers every beginner lesson and every IELTS lesson", () => {
    expect(pathLessons(start)).toHaveLength(33);
    expect(pathLessons(getPath("deeper")!)).toHaveLength(16);
    expect(pathLessons(getPath("ielts")!).map((l) => l.id)).toHaveLength(14);
    const beginner = [...trackLessons(core), ...trackLessons(getTrack("pronunciation")!)];
    expect(new Set(pathLessons(start))).toEqual(new Set(beginner));
    expect(new Set(pathLessons(getPath("ielts")!))).toEqual(
      new Set(trackLessons(getTrack("ielts")!)),
    );
  });
});

describe("where a learner is", () => {
  it("starts a new account at the first lesson", () => {
    const at = pathPosition(start, {});
    expect(at.next?.id).toBe("core-u0-l1");
    expect(at).toMatchObject({ done: 0, total: 33, finished: false });
    expect(at.stages.map((s) => s.state)).toEqual(["current", "ahead", "ahead", "ahead"]);
  });

  it("moves on at 6 of 7 and keeps the open lesson as a leftover", () => {
    const five = pathPosition(start, passed(...stage(1).slice(0, 5)));
    expect(five.current?.stage.id).toBe("start-1");
    const six = pathPosition(start, passed(...stage(1).filter((id) => id !== "pron-u1-l1")));
    expect(six.current?.stage.id).toBe("start-2");
    expect(six.next?.id).toBe("core-u2-l1");
    expect(six.leftovers.map((l) => l.id)).toEqual(["pron-u1-l1"]);
    expect(six.stages[0]).toMatchObject({ state: "left", done: 6, total: 7 });
  });

  it("offers the last lesson of a stage before moving on, unless it was tried or skipped", () => {
    const six = passed(...stage(1).slice(0, 6));
    expect(pathPosition(start, six).next?.id).toBe("core-u1-l3");
    expect(pathPosition(start, { ...six, ...failed("core-u1-l3") }).next?.id).toBe("core-u2-l1");
    expect(pathPosition(start, { ...six, ...passed("core-u2-l1") }).next?.id).toBe("core-u2-l2");
  });

  it("comes back for leftovers before calling the path finished", () => {
    const all = pathLessons(start).map((l) => l.id);
    const at = pathPosition(start, passed(...all.filter((id) => id !== "core-u4-l3")));
    expect(at).toMatchObject({ finished: false, next: { id: "core-u4-l3" }, leftovers: [] });
    expect(pathPosition(start, passed(...all))).toMatchObject({ finished: true, pct: 100 });
  });

  it("does not count stages before the starting point", () => {
    const at = pathPosition(start, {}, "start-3");
    expect(at.stages.map((s) => s.state)).toEqual(["known", "known", "current", "ahead"]);
    expect(at).toMatchObject({ total: 18, next: { id: "core-u2-l3" } });
    expect(at.skipped).toHaveLength(15);
  });

  it("walks a newcomer through every stage in the written order", () => {
    let scores: ScoreMap = {};
    for (const lesson of pathLessons(start)) {
      expect(pathPosition(start, scores).next?.id).toBe(lesson.id);
      scores = { ...scores, ...passed(lesson.id) };
    }
    expect(trackProgress(core, scores)).toMatchObject({ done: 27, total: 27 });
  });
});

describe("lessons added later", () => {
  it("do not pull back or lengthen the course for someone already past them", () => {
    const scores = passed("core-u1-l1");
    expect(trackProgress(core, scores)).toMatchObject({ total: 24, next: { id: "core-u1-l2" } });
    expect(isSetAside("core-u0-l1", scores)).toBe(true);
    expect(resolvePosition({ track: "core" }, scores)?.next?.id).toBe("core-u1-l2");
  });

  it("count again once opened", () => {
    const scores = { ...passed(...oldCore(5)), ...failed("core-u0-l3") };
    expect(isSetAside("core-u0-l3", scores)).toBe(false);
    expect(trackProgress(core, scores).total).toBe(25);
  });

  it("stay in order for a newcomer who follows the path", () => {
    const scores = passed("core-u0-l1", "core-u1-l1");
    expect(isSetAside("core-u0-l2", scores)).toBe(false);
    expect(pathPosition(start, scores).next?.id).toBe("core-u0-l2");
  });
});

describe("accounts from before paths existed", () => {
  it("keep the lesson they are in the middle of", () => {
    for (let n = 1; n < 24; n++) {
      const scores = passed(...oldCore(n));
      const lesson = trackProgress(core, scores).next!;
      const at = resolvePosition({ track: "core" }, scores)!;
      expect(at.next?.id, `after ${n} lessons`).toBe(lesson.id);
      expect(at.current?.stage.lessonIds).toContain(lesson.id);
    }
  });

  it("carry on along the path after that lesson", () => {
    const before = passed(...oldCore(6));
    const choice = resolveChoice({ track: "core" }, before)!;
    expect(choice).toMatchObject({ path: "start", startStage: "start-2" });
    const after = { ...before, ...passed(choice.startLesson!) };
    expect(resolvePosition(choice, after)?.next?.id).toBe("pron-u1-l2");
  });

  it("show what they never did in earlier stages, and count what they did", () => {
    const at = resolvePosition({ track: "core" }, passed(...oldCore(7)))!;
    expect(at.current?.stage.id).toBe("start-3");
    expect(at.leftovers.map((l) => l.id)).toEqual([
      "pron-u1-l1",
      "pron-u1-l2",
      "core-u4-l1",
      "pron-u1-l3",
      "core-u5-l1",
      "core-u6-l1",
    ]);
    expect(at.done).toBe(7);
  });

  it("map each main course to a path", () => {
    expect(resolveChoice({ track: "pronunciation" }, {})).toMatchObject({ path: "start" });
    expect(resolveChoice({ track: "ielts" }, {})).toMatchObject({ startStage: "ielts-1" });
    expect(resolveChoice({ track: "banking" }, {})).toMatchObject({
      path: "field",
      workTrack: "banking",
      startStage: "field-1",
    });
    expect(resolveChoice({}, {})).toBeUndefined();
    expect(resolveChoice({ track: "nope" }, {})).toBeUndefined();
  });

  it("do not send someone who finished a course back to its first stage", () => {
    const at = resolvePosition({ track: "core" }, passed(...oldCore(24)))!;
    expect(at.next?.id).toBe("pron-u2-l3");
    expect(at).toMatchObject({ done: 24, total: 30 });
    const bank = trackLessons(getTrack("banking")!).map((l) => l.id);
    expect(resolvePosition({ track: "banking" }, passed(...bank))?.finished).toBe(true);
  });

  it("follow a main course picked on the phone", () => {
    const prefs = { path: "start", startStage: "start-2", track: "travel" } as const;
    expect(resolveChoice(prefs, {})).toMatchObject({ path: "field", workTrack: "travel" });
    expect(resolveChoice({ ...prefs, track: "pronunciation" }, {})?.path).toBe("start");
  });
});

describe("what screens read", () => {
  it("names the path's lesson on the course page too", () => {
    const at = pathPosition(start, passed("core-u0-l1"));
    expect(at.next?.id).toBe("core-u1-l1");
    expect(courseNext(core, passed("core-u0-l1"), at)?.id).toBe("core-u1-l1");
    expect(courseNext(getTrack("travel")!, {}, at)?.id).toBe("travel-u1-l1");
  });

  it("never offers office or IELTS to someone in the first stages", () => {
    const first = pathPosition(start, passed("core-u0-l1"));
    expect(suggestTracks(first, {}, {})).toEqual([]);
    const scores = passed(...stage(1));
    const second = pathPosition(start, scores);
    expect(baseOf(second)).toBe(2);
    const ids = suggestTracks(second, scores, { workTrack: "office" }).map((t) => t.id);
    expect(ids).toHaveLength(2);
    expect(ids).not.toContain("office");
    expect(ids).not.toContain("ielts");
  });
});

describe("a guest's saved result", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());
  const saveOld = (level: string, track: string, goal?: string, createdAt = Date.now()) =>
    localStorage.setItem(
      "sonevo:guest_diagnosis_v1",
      JSON.stringify({ result: { level, track, score: 3, summary: "" }, goal, createdAt }),
    );

  it("comes back as it was saved", () => {
    saveGuestDiagnosis(beginnerResult("field", "travel"));
    expect(readGuestDiagnosis()).toMatchObject({ path: "field", startStage: "field-0" });
  });

  it("still works when it was saved by the six-question version", () => {
    saveOld("beginner", "pronunciation");
    expect(readGuestDiagnosis()).toMatchObject({ path: "start", startStage: "start-1" });
    saveOld("intermediate", "ielts", "daily");
    expect(readGuestDiagnosis()).toMatchObject({ path: "deeper", startStage: "deeper-2" });
    saveOld("intermediate", "ielts", "exam");
    expect(readGuestDiagnosis()).toMatchObject({ path: "ielts", startStage: "ielts-1" });
    saveOld("intermediate", "banking", "work");
    expect(readGuestDiagnosis()).toMatchObject({ path: "field", workTrack: "banking" });
  });

  it("is dropped after 14 days or when unreadable", () => {
    saveOld("beginner", "core", undefined, Date.now() - 15 * 86_400_000);
    expect(readGuestDiagnosis()).toBeNull();
    localStorage.setItem("sonevo:guest_diagnosis_v1", "{oops");
    expect(readGuestDiagnosis()).toBeNull();
  });
});
