import { getLesson, getTrack, trackLessons, type Lesson, type Track } from "@/data/curriculum";
import { isSetAside, lessonState, trackProgress, type ScoreMap } from "./curriculum";

/**
 * Learning paths: an ordering laid over the courses. Every screen that names a "next lesson"
 * reads it from here, so two screens can never disagree. Design: docs/lo-trinh/PHAN-TICH-CHOT.md.
 */
export type PathId = "start" | "deeper" | "ielts" | "field";

export interface PathStage {
  id: string;
  /** Shown before the title: "Chặng 2" or "Cấp tốc". */
  label: string;
  title: string;
  /** What the learner can do afterwards, in plain words. */
  canDo: string;
  lessonIds: readonly string[];
}

export interface LearningPath {
  id: PathId;
  title: string;
  /** The same path in the learner's own words, used where they choose. */
  door: string;
  /** Who it suits. */
  who: string;
  note?: string | undefined;
  stages: readonly PathStage[];
}

export const PATH_IDS: readonly PathId[] = ["start", "deeper", "ielts", "field"];

export const FIELD_TRACK_IDS = [
  "travel",
  "fnb",
  "office",
  "sales",
  "banking",
  "tech",
  "health",
] as const;

/** Share of a stage that must be passed before a lesson can be left behind. */
export const STAGE_PASS = 0.8;

const START: LearningPath = {
  id: "start",
  title: "Mới bắt đầu",
  door: "Tôi mới bắt đầu hoặc mất gốc",
  who: "Học lại từ những câu ngắn nhất, có kèm bài phát âm.",
  stages: [
    {
      id: "start-1",
      label: "Chặng 1",
      title: "Nói những câu đầu tiên",
      canDo: "Nhờ nói lại, chào hỏi, cho biết tên, nghe đúng số",
      lessonIds: [
        "core-u0-l1",
        "core-u1-l1",
        "core-u0-l2",
        "core-u1-l2",
        "pron-u1-l1",
        "core-u0-l3",
        "core-u1-l3",
      ],
    },
    {
      id: "start-2",
      label: "Chặng 2",
      title: "Chuyện hằng ngày",
      canDo: "Kể về mình, hỏi giờ, gọi đồ uống, hỏi giá, hỏi đường",
      lessonIds: [
        "core-u2-l1",
        "core-u2-l2",
        "pron-u1-l2",
        "core-u3-l1",
        "core-u4-l1",
        "pron-u1-l3",
        "core-u5-l1",
        "core-u6-l1",
      ],
    },
    {
      id: "start-3",
      label: "Chặng 3",
      title: "Tự xoay xở khi ra ngoài",
      canDo: "Hẹn gặp, gọi điện, ăn nhà hàng, đổi trả, đi taxi, nhờ giúp",
      lessonIds: [
        "core-u2-l3",
        "core-u3-l2",
        "core-u3-l3",
        "pron-u2-l1",
        "core-u4-l2",
        "core-u4-l3",
        "core-u5-l2",
        "core-u5-l3",
        "pron-u2-l2",
        "core-u6-l2",
        "core-u6-l3",
      ],
    },
    {
      id: "start-4",
      label: "Chặng 4",
      title: "Giải quyết việc và kể chuyện",
      canDo: "Đi khám, thuê nhà, xin nghỉ, kể trải nghiệm, nêu ý kiến, từ chối khéo",
      lessonIds: [
        "core-u7-l1",
        "core-u7-l2",
        "core-u7-l3",
        "core-u8-l1",
        "core-u8-l2",
        "pron-u2-l3",
        "core-u8-l3",
      ],
    },
  ],
};

const DEEPER: LearningPath = {
  id: "deeper",
  title: "Nói sâu hơn",
  door: "Tôi có nền, muốn nói sâu hơn",
  who: "Nói được câu ngắn nhưng nhanh hết ý, muốn kể và nêu ý kiến dài hơn.",
  note: "Bài dùng chung với luyện IELTS Speaking, hữu ích kể cả khi bạn không thi.",
  stages: [
    {
      id: "deeper-1",
      label: "Chặng 1",
      title: "Ôn nhanh nền",
      canDo: "Kể trải nghiệm, nêu ý kiến, từ chối khéo, nói nối âm",
      lessonIds: ["core-u8-l1", "core-u8-l2", "core-u8-l3", "pron-u2-l1", "pron-u2-l3"],
    },
    {
      id: "deeper-2",
      label: "Chặng 2",
      title: "Nói dài, có ý",
      canDo: "Trả lời dài hơn một câu, kể một chuyện có đầu có cuối",
      lessonIds: [
        "ielts-u1-l1",
        "ielts-u1-l2",
        "ielts-u1-l3",
        "ielts-u3-l1",
        "ielts-u3-l2",
        "ielts-u3-l3",
      ],
    },
    {
      id: "deeper-3",
      label: "Chặng 3",
      title: "Nêu và bảo vệ ý kiến",
      canDo: "Nói hai mặt của một vấn đề, so sánh, giải thích nguyên nhân",
      lessonIds: ["ielts-u2-l1", "ielts-u2-l2", "ielts-u2-l3", "ielts-u4-l1", "ielts-u4-l2"],
    },
  ],
};

const IELTS: LearningPath = {
  id: "ielts",
  title: "IELTS Speaking",
  door: "Tôi luyện IELTS Speaking",
  who: "Sắp thi, muốn tập theo đúng từng phần thi nói.",
  note: "Chỉ luyện Speaking. Chưa có Listening, Reading, Writing.",
  stages: [
    {
      id: "ielts-1",
      label: "Chặng 1",
      title: "Part 1: nói về bản thân",
      canDo: "Trả lời câu hỏi về nơi ở, công việc, sở thích",
      lessonIds: ["ielts-u0-l1", "ielts-u1-l1", "ielts-u1-l2"],
    },
    {
      id: "ielts-2",
      label: "Chặng 2",
      title: "Part 2: nói một mình hai phút",
      canDo: "Ghi ý trong một phút rồi nói liền một mạch",
      lessonIds: ["ielts-u1-l3", "ielts-u3-l1", "ielts-u3-l2", "ielts-u3-l3", "ielts-u3-l4"],
    },
    {
      id: "ielts-3",
      label: "Chặng 3",
      title: "Part 3: bàn luận",
      canDo: "Nêu ý kiến hai mặt, so sánh, dự đoán",
      lessonIds: ["ielts-u2-l1", "ielts-u2-l2", "ielts-u2-l3", "ielts-u4-l1", "ielts-u4-l2"],
    },
    {
      id: "ielts-4",
      label: "Chặng 4",
      title: "Thi thử",
      canDo: "Đi hết ba phần trong một buổi với Sona",
      lessonIds: ["ielts-u4-l3"],
    },
  ],
};

/** The rush stage in front of a field, for people whose basics are weak. */
export const RUSH_STAGE_ID = "field-0";

const RUSH: PathStage = {
  id: RUSH_STAGE_ID,
  label: "Cấp tốc",
  title: "Sáu bài cần trước",
  canDo: "Nhờ nói lại, nghe số, gọi món, hỏi giá, hỏi đường, đi taxi",
  lessonIds: ["core-u0-l1", "core-u0-l3", "core-u4-l1", "core-u5-l1", "core-u6-l1", "core-u6-l2"],
};

export const FIELD_DOOR = {
  title: "Công việc hoặc chuyến đi",
  door: "Tôi cần cho công việc hoặc chuyến đi",
  who: "Có việc cụ thể trước mắt, muốn vào thẳng tình huống đó.",
};

const isField = (id: string | undefined): id is (typeof FIELD_TRACK_IDS)[number] =>
  (FIELD_TRACK_IDS as readonly (string | undefined)[]).includes(id);

const fieldPaths = new Map<string, LearningPath>(
  FIELD_TRACK_IDS.map((id) => {
    const track = getTrack(id)!;
    const [first, second] = track.units;
    return [
      id,
      {
        id: "field",
        title: track.title,
        door: FIELD_DOOR.door,
        who: FIELD_DOOR.who,
        stages: [
          RUSH,
          {
            id: "field-1",
            label: "Chặng 1",
            title: "Tình huống chính",
            canDo: first!.title,
            lessonIds: first!.lessons.map((l) => l.id),
          },
          {
            id: "field-2",
            label: "Chặng 2",
            title: "Tình huống khó",
            canDo: second!.title,
            lessonIds: second!.lessons.map((l) => l.id),
          },
        ],
      },
    ];
  }),
);

/** `field` needs a known work course; anything else has none. */
export function getPath(id: PathId, workTrack?: string | undefined): LearningPath | undefined {
  if (id === "start") return START;
  if (id === "deeper") return DEEPER;
  if (id === "ielts") return IELTS;
  return workTrack ? fieldPaths.get(workTrack) : undefined;
}

export function stageLessons(stage: PathStage): Lesson[] {
  return stage.lessonIds.map((id) => getLesson(id)!.lesson);
}

export function pathLessons(path: LearningPath): Lesson[] {
  return path.stages.flatMap(stageLessons);
}

/* ------------------------------------------------------------------ where someone is */

export type StageState = "known" | "done" | "current" | "left" | "ahead";

export interface StageStatus {
  stage: PathStage;
  /** known: before the starting point. left: moved on with a lesson or two open. */
  state: StageState;
  done: number;
  total: number;
}

export interface PathPosition {
  path: LearningPath;
  stages: StageStatus[];
  /** Where the next lesson is; undefined once the path is finished. */
  current: StageStatus | undefined;
  next: Lesson | undefined;
  /** Open in the current stage, after `next`. */
  upcoming: Lesson[];
  /** Still open in earlier stages. */
  leftovers: Lesson[];
  /** Never passed, in stages before the starting point. */
  skipped: Lesson[];
  /** Counted from the starting stage, or from the first one for older accounts. */
  done: number;
  total: number;
  pct: number;
  stars: number;
  finished: boolean;
}

export function pathPosition(
  path: LearningPath,
  scores: ScoreMap,
  startStage?: string | undefined,
  startLesson?: string | undefined,
): PathPosition {
  const startAt = Math.max(
    0,
    path.stages.findIndex((s) => s.id === startStage),
  );
  // Placed by an old course position, not by a test: earlier stages are unfinished, not known.
  const placed = !startLesson;
  const countFrom = placed ? startAt : Number(path.stages[0]!.id === RUSH_STAGE_ID);
  const open = path.stages.map((stage) =>
    stageLessons(stage).filter((l) => !isSetAside(l.id, scores)),
  );
  const undone = open.map((lessons) => lessons.filter((l) => !lessonState(l.id, scores).done));
  const attempted = (l: Lesson) => lessonState(l.id, scores).attempted;
  const mostlyDone = (i: number) => {
    const total = open[i]!.length;
    return total === 0 || (total - undone[i]!.length) / total >= STAGE_PASS;
  };
  const passed = (i: number) => {
    const lessons = open[i]!;
    if (undone[i]!.length === 0) return true;
    if (!mostlyDone(i)) return false;
    // At 6 of 7 a hard lesson is left behind, but the last lesson of someone who simply has not
    // reached it yet is still their next one.
    return attempted(lessons.at(-1)!) || open.slice(i + 1).some((later) => later.some(attempted));
  };

  // Someone halfway through a lesson when paths arrived finishes that one first.
  const anchorAt = undone.findIndex(
    (lessons, i) => i >= startAt && lessons.some((l) => l.id === startLesson),
  );
  let at = anchorAt;
  if (at < 0) at = path.stages.findIndex((_, i) => i >= startAt && !passed(i));
  if (at < 0) at = undone.findIndex((lessons, i) => i >= startAt && lessons.length > 0);
  if (at < 0) at = undone.findIndex((lessons, i) => i >= countFrom && lessons.length > 0);

  const next =
    at < 0
      ? undefined
      : (undone[at]!.find((l) => l.id === startLesson) ??
        (mostlyDone(at) ? undone[at]!.find((l) => !attempted(l)) : undefined) ??
        undone[at]![0]);
  const everyStagePassed = path.stages.every((_, i) => i < startAt || passed(i));

  const stages = path.stages.map((stage, i): StageStatus => {
    const left = undone[i]!.length;
    let state: StageState = "ahead";
    if (i < countFrom) state = "known";
    else if (left === 0) state = "done";
    else if (i === at) state = "current";
    else if (i < at || i < startAt || everyStagePassed) state = "left";
    return { stage, state, done: open[i]!.length - left, total: open[i]!.length };
  });
  const counted = stages.slice(countFrom);
  const done = counted.reduce((n, s) => n + s.done, 0);
  const total = counted.reduce((n, s) => n + s.total, 0);

  return {
    path,
    stages,
    current: at < 0 ? undefined : stages[at],
    next,
    upcoming: at < 0 ? [] : undone[at]!.filter((l) => l.id !== next?.id),
    leftovers: stages.flatMap((s, i) =>
      s.state === "left" ? undone[i]!.filter((l) => l.id !== next?.id) : [],
    ),
    skipped: undone.slice(0, countFrom).flat(),
    done,
    total,
    pct: total ? Math.round((done / total) * 100) : 0,
    stars: open
      .slice(countFrom)
      .flat()
      .reduce((n, l) => n + lessonState(l.id, scores).stars, 0),
    finished: at < 0,
  };
}

/* ------------------------------------------------------------------ whose path */

/** The part of the learner's preferences (or a guest's saved result) a path is read from. */
export interface PathChoice {
  path?: PathId | undefined;
  startStage?: string | undefined;
  /**
   * Set for accounts older than paths: the lesson they were in the middle of, or the last one of
   * the course they had finished.
   */
  startLesson?: string | undefined;
  workTrack?: string | undefined;
  track?: string | undefined;
}

function pathCourses(path: LearningPath) {
  return new Set(pathLessons(path).map((l) => getLesson(l.id)!.track.id));
}

function stageOf(path: LearningPath, lessonId: string) {
  return path.stages.find((s) => s.lessonIds.includes(lessonId))?.id;
}

/**
 * Accounts from before paths existed, and accounts whose main course was changed on the phone,
 * only have `track`. They start in the stage holding the lesson they are in the middle of.
 */
function choiceFromTrack(trackId: string, scores: ScoreMap): PathChoice | undefined {
  const track = getTrack(trackId);
  if (!track) return undefined;
  const workTrack = isField(trackId) ? trackId : undefined;
  const id: PathId = workTrack ? "field" : trackId === "ielts" ? "ielts" : "start";
  const path = getPath(id, workTrack);
  if (!path) return undefined;

  const { next } = trackProgress(track, scores);
  const started = trackLessons(track).some((l) => lessonState(l.id, scores).attempted);
  if (!next && trackId === "pronunciation") return choiceFromTrack("core", scores);
  if (!started) return { path: id, workTrack, startStage: id === "field" ? "field-1" : `${id}-1` };
  return {
    path: id,
    workTrack,
    startStage: next ? stageOf(path, next.id) : path.stages.at(-1)!.id,
    startLesson: next?.id ?? trackLessons(track).at(-1)!.id,
  };
}

/** The learner's path, or undefined for someone who has not chosen one. */
export function resolveChoice(prefs: PathChoice, scores: ScoreMap): PathChoice | undefined {
  const path = prefs.path && getPath(prefs.path, prefs.workTrack);
  if (path && (!prefs.track || pathCourses(path).has(prefs.track))) {
    const { track: _, ...choice } = prefs;
    return choice;
  }
  return prefs.track ? choiceFromTrack(prefs.track, scores) : undefined;
}

export function resolvePosition(prefs: PathChoice, scores: ScoreMap): PathPosition | undefined {
  const choice = resolveChoice(prefs, scores);
  const path = choice?.path && getPath(choice.path, choice.workTrack);
  return path && pathPosition(path, scores, choice.startStage, choice.startLesson);
}

/** Next lesson of one course: the path's own next lesson when it is part of that course. */
export function courseNext(track: Track, scores: ScoreMap, position?: PathPosition | undefined) {
  const next = position?.next;
  return next && getLesson(next.id)?.track.id === track.id
    ? next
    : trackProgress(track, scores).next;
}

/* ------------------------------------------------------------------ is this course for me */

/**
 * How far someone's basics go, on the scale of the beginner path: 1–4 are its stages,
 * 5 means past all of them.
 */
export function baseOf(position: PathPosition, level?: string | undefined): number {
  const { path, current } = position;
  if (path.id === "start") {
    if (!current) return 5;
    return path.stages.indexOf(current.stage) + 1;
  }
  if (path.id === "field" && level !== "intermediate") {
    return current?.stage.id === RUSH_STAGE_ID ? 2 : 3;
  }
  return 5;
}

/** Base a course assumes, on the same scale. */
export function baseNeeded(trackId: string): number {
  if (trackId === "core" || trackId === "pronunciation") return 1;
  return trackId === "ielts" || trackId === "office" ? 5 : 3;
}

/** Up to two courses outside the path, offered once a stage is finished. */
export function suggestTracks(
  position: PathPosition,
  scores: ScoreMap,
  prefs: { level?: string | undefined; workTrack?: string | undefined },
): Track[] {
  if (!position.stages.some((s) => s.state === "done")) return [];
  const base = baseOf(position, prefs.level);
  const mine = pathCourses(position.path);
  return [prefs.workTrack, ...FIELD_TRACK_IDS, "ielts"]
    .filter((id, i, all): id is string => !!id && all.indexOf(id) === i && !mine.has(id))
    .filter((id) => baseNeeded(id) <= base + 1)
    .map((id) => getTrack(id)!)
    .filter((t) => !!trackProgress(t, scores).next)
    .slice(0, 2);
}

/** The lesson after this one, for a visitor trying lessons without an account. */
export function lessonAfter(lessonId: string, path: LearningPath | undefined): Lesson | undefined {
  const order = path ? pathLessons(path) : [];
  const at = order.findIndex((l) => l.id === lessonId);
  return at >= 0 ? order[at + 1] : getLesson(lessonId)?.next;
}

/** "Chặng 2 trên 4 · 3/8 bài" */
export function whereText({ path, current }: PathPosition) {
  if (!current) return `Đã xong ${path.title}`;
  const { stage, done, total } = current;
  const numbered = path.stages.filter((s) => s.id !== RUSH_STAGE_ID).length;
  const label = stage.id === RUSH_STAGE_ID ? stage.label : `${stage.label} trên ${numbered}`;
  return `${label} · ${done}/${total} bài`;
}
