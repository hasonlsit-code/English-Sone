import { useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import {
  ArrowLeft,
  Check,
  Clock,
  Gamepad2,
  Layers,
  Loader2,
  Play,
  Sparkles,
  Target,
  Users,
} from "lucide-react";
import { toast } from "sonner";

import { openTutor } from "@/components/chat/tutor-store";
import { CourseGuide } from "@/components/learn/CourseGuide";
import { levelsInWords } from "@/components/learn/course-order";
import { PlaceHead } from "@/components/learn/PlaceHead";
import { PLACE_LINES } from "@/components/learn/place-lines";
import { TrialLesson } from "@/components/learn/TrialLesson";
import { DEFAULT_TRACK_PANEL, TRACK_ART, trackIconSrc } from "@/components/learn/track-art";
import { LevelPill, Ring, Stars, toneOf } from "@/components/learn/bits";
import { Button } from "@/components/ui/button";
import { getTrack, type Lesson, type Track } from "@/data/curriculum";
import { useAuth } from "@/hooks/use-auth";
import { pendingPathPatch, useLearningPath } from "@/hooks/use-learning-path";
import { isSetAside, lessonState, trackProgress, type ScoreMap } from "@/lib/curriculum";
import { courseNext, getPath, pathPosition, resolveChoice } from "@/lib/paths";
import { goalOf } from "@/lib/placement";
import { savePrefs } from "@/lib/preferences";
import type { RushTopic } from "@/lib/sona-rush";
import { BAND_NOTE } from "@/lib/tutor";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/learn/$trackId")({
  loader: ({ params }) => {
    const track = getTrack(params.trackId);
    if (!track || track.status === "soon") throw notFound();
    return { title: track.title, desc: track.desc };
  },
  head: ({ loaderData, params }) => ({
    links: PLACE_LINES[params.trackId] ? placePreloads(params.trackId) : [],
    meta: [
      { title: `${loaderData?.title ?? "Khóa học"} · Sonevo` },
      { name: "description", content: loaderData?.desc ?? "Khóa tiếng Anh giao tiếp" },
      { property: "og:title", content: `${loaderData?.title ?? "Khóa học"} · Sonevo` },
      { property: "og:description", content: loaderData?.desc ?? "" },
    ],
  }),
  component: TrackPage,
});

/**
 * The header picture is the first thing on the page. Which of the two shows depends on the width of
 * the column, so windows between these sizes (sidebar or not) wait for the image itself.
 */
const placePreloads = (id: string) =>
  [
    { file: "tall", media: "(max-width: 867px)" },
    { file: "scene", media: "(min-width: 1140px)" },
  ].map(({ file, media }) => ({
    rel: "preload",
    as: "image",
    href: `/study/places/${id}/${file}.webp`,
    media,
  }));

function TrackPage() {
  const { trackId } = Route.useParams();
  const track = getTrack(trackId)!;
  const { user } = useAuth();
  const { ready, prefs, scores, position } = useLearningPath();
  const prog = trackProgress(track, scores);
  const next = courseNext(track, scores, position);
  // Finished here: on to the next lesson of the learner's own path.
  const onward = (position ?? pathPosition(getPath("start")!, scores)).next;
  const tone = toneOf(track.id);
  const firstLesson = track.units[0]?.lessons[0];
  const own = resolveChoice({ track: track.id }, scores);
  const isActive =
    !!own &&
    own.path === position?.path.id &&
    (own.path !== "field" || own.workTrack === prefs.workTrack);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState<"all" | "todo" | "done">("all");
  const allTrackLessons = track.units.flatMap((u) => u.lessons);
  const todoCount = allTrackLessons.filter((l) => !lessonState(l.id, scores).done).length;
  const doneCount = allTrackLessons.length - todoCount;

  const follow = async () => {
    setSaving(true);
    try {
      await savePrefs(prefs, {
        ...pendingPathPatch({ track: track.id }, scores),
        goal: goalOf(own!.path!, own!.workTrack),
      });
      toast.success(
        `Từ giờ bài tiếp theo của bạn theo “${getPath(own!.path!, own!.workTrack)!.title}”`,
      );
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Không lưu được");
    } finally {
      setSaving(false);
    }
  };

  const hasPlace = track.id in PLACE_LINES;
  const mainAction = !user ? (
    <Link to="/auth" search={{ mode: "signup", redirect: `/learn/${track.id}` }}>
      Đăng ký để bắt đầu học
    </Link>
  ) : !ready ? (
    <span aria-hidden="true">Đang tìm bài tiếp theo</span>
  ) : next ? (
    <Link to="/talk/$lessonId" params={{ lessonId: next.id }}>
      {prog.done ? "Học tiếp" : "Bắt đầu"}: {next.titleVi}
    </Link>
  ) : onward ? (
    <Link to="/talk/$lessonId" params={{ lessonId: onward.id }}>
      Đi tiếp: {onward.titleVi}
    </Link>
  ) : (
    <Link to="/learn">Chọn hướng đi tiếp</Link>
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)] xl:grid-cols-[360px_minmax(0,1fr)] xl:gap-8">
      <Link
        to="/learn"
        className="-mb-5 inline-flex min-h-11 items-center gap-1.5 justify-self-start text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground lg:col-span-full xl:-mb-7"
      >
        <ArrowLeft className="size-4" /> Tất cả khóa học
      </Link>
      {hasPlace && (
        <div className="max-sm:-mx-4 lg:col-span-full">
          <PlaceHead track={track} action={mainAction} />
        </div>
      )}
      <CourseGuide track={track} position={ready ? position : undefined} level={prefs.level} />
      {/* Sticky Left Track Overview Rail */}
      <aside className="space-y-4 lg:sticky lg:top-5 lg:self-start">
        <div className="overflow-hidden rounded-3xl border border-border bg-card">
          {!hasPlace && (
            <div
              className={cn(
                "relative overflow-hidden px-5 pt-5 pb-1 sm:px-6 sm:pt-6",
                TRACK_ART[track.id]?.panel ?? DEFAULT_TRACK_PANEL,
              )}
            >
              <h1 className="relative z-10 text-3xl leading-[1.12] font-[950]">{track.title}</h1>
              <p className="relative z-10 mt-2 text-[15px] leading-snug font-bold opacity-90">
                {track.subtitle}
              </p>
              <img
                src={trackIconSrc(track.id)}
                width={220}
                height={220}
                alt=""
                className="mx-auto my-6 w-40 object-contain"
              />
            </div>
          )}
          <div className="p-5 sm:p-6">
            <p className="text-[15px] leading-relaxed text-muted-foreground">{track.desc}</p>

            <dl className="mt-5 space-y-2.5 border-t border-border/70 pt-4 text-sm text-muted-foreground">
              <div className="flex items-start gap-2">
                <Target className={cn("mt-0.5 size-4 shrink-0", tone.fg)} />
                <dd className="text-foreground">{levelsInWords(track.levels)}</dd>
              </div>
              <div className="flex items-start gap-2">
                <Users className={cn("mt-0.5 size-4 shrink-0", tone.fg)} />
                <dd>{track.audience}</dd>
              </div>
            </dl>

            {track.id === "ielts" && (
              <>
                <Button
                  variant="secondary"
                  size="default"
                  className="mt-4 h-auto min-h-11 w-full py-2 font-bold whitespace-normal text-primary"
                  onClick={() => openTutor({ mode: "ielts" })}
                >
                  <Sparkles className="size-4" /> Luyện Part 1, 2, 3 cùng Sona
                </Button>
                <p className="mt-2 text-sm leading-snug text-muted-foreground">{BAND_NOTE}</p>
              </>
            )}

            {user ? (
              <>
                <div className="mt-5 flex items-center gap-4 rounded-2xl border border-border bg-background p-4">
                  <Ring value={prog.pct} size={56} stroke={5.5} barClass={tone.ring}>
                    <span className="font-mono text-xs font-extrabold">{prog.pct}%</span>
                  </Ring>
                  <div className="text-xs">
                    <p className="text-sm font-bold text-foreground">
                      {prog.done}/{prog.total} bài hoàn thành
                    </p>
                    <p className="mt-0.5 font-mono text-muted-foreground">
                      {prog.stars} / {prog.total * 3} sao
                    </p>
                  </div>
                </div>
                <div className="mt-4 grid gap-2 empty:hidden">
                  {!hasPlace && (
                    <Button
                      size="lg"
                      className="h-auto min-h-11 whitespace-normal text-center"
                      asChild
                    >
                      {mainAction}
                    </Button>
                  )}
                  {ready && !isActive && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => void follow()}
                      disabled={saving}
                    >
                      {saving && <Loader2 className="animate-spin" />} Đặt làm lộ trình chính
                    </Button>
                  )}
                </div>
              </>
            ) : (
              !hasPlace && (
                <Button size="lg" className="mt-5 w-full" asChild>
                  {mainAction}
                </Button>
              )
            )}

            {/* Track-wide Study Kit & Sona Rush Shortcuts */}
            {firstLesson && (
              <div className="mt-3 grid gap-2 border-t border-border/70 pt-3">
                <Button
                  variant="secondary"
                  size="sm"
                  className="w-full justify-start font-bold"
                  asChild
                >
                  <Link
                    to="/apply/$lessonId"
                    params={{ lessonId: firstLesson.id }}
                    search={{ scope: "track", tab: "flashcards" }}
                  >
                    <Layers className="size-4 text-primary" /> Flashcard và bài ôn cả khóa
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start font-bold"
                  asChild
                >
                  <Link to="/play" search={{ topic: track.id as RushTopic }}>
                    <Gamepad2 className="size-4 text-amber-600 dark:text-amber-300" /> Chơi Sona
                    Rush chủ đề này
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Unit Quick-Jump Navigator */}
        <nav
          aria-label="Mục lục chủ đề"
          className="hidden rounded-3xl border border-border bg-card p-4 shadow-xs lg:block"
        >
          <p className="mb-2.5 px-2 text-sm font-extrabold">Chủ đề ({track.units.length})</p>
          <ul className="space-y-1">
            {track.units.map((unit, ui) => {
              const unitDone = unit.lessons.filter((l) => lessonState(l.id, scores).done).length;
              const allDone = unitDone === unit.lessons.length;
              return (
                <li key={unit.id}>
                  <a
                    href={`#unit-${unit.id}`}
                    className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:bg-primary-soft hover:text-primary"
                  >
                    <span
                      className={cn(
                        "inline-flex size-5 shrink-0 items-center justify-center rounded-md font-mono text-[10px] font-extrabold",
                        allDone ? "bg-success-soft text-success" : "bg-secondary text-foreground",
                      )}
                    >
                      {String(ui + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1 truncate">{unit.title}</span>
                    {user && (
                      <span className="shrink-0 font-mono text-[10px] font-bold opacity-80">
                        {unitDone}/{unit.lessons.length}
                      </span>
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      {/* Right Connected Journey Syllabus (Method A: unified rich timeline column) */}
      <div className="space-y-7">
        {user && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-card px-3.5 py-2.5 shadow-xs">
            <p className="text-xs font-bold text-muted-foreground">
              Khóa gồm <b className="text-foreground">{track.units.length} chủ đề</b> ·{" "}
              <b className="text-foreground">{allTrackLessons.length} bài học</b>
            </p>
            <div role="group" aria-label="Lọc bài học" className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "all", label: `Tất cả (${allTrackLessons.length})` },
                  { id: "todo", label: `Chưa học (${todoCount})` },
                  { id: "done", label: `Hoàn thành (${doneCount})` },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={filter === opt.id}
                  onClick={() => setFilter(opt.id)}
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-bold transition-colors",
                    filter === opt.id
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-muted-foreground hover:text-foreground",
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {track.units.map((unit, ui) => {
          const unitDone = unit.lessons.filter((l) => lessonState(l.id, scores).done).length;
          const visibleLessons = unit.lessons.filter((l) => {
            if (!user || filter === "all") return true;
            const done = lessonState(l.id, scores).done;
            return filter === "done" ? done : !done;
          });
          if (visibleLessons.length === 0) return null;
          return (
            <section
              key={unit.id}
              id={`unit-${unit.id}`}
              aria-labelledby={`${unit.id}-h`}
              className="scroll-mt-6"
            >
              <div className="mb-3.5 flex items-center gap-3.5">
                <span
                  className={cn(
                    "inline-flex size-10 shrink-0 items-center justify-center rounded-xl text-base font-black",
                    TRACK_ART[track.id]?.panel ?? DEFAULT_TRACK_PANEL,
                  )}
                >
                  {ui + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <h2 id={`${unit.id}-h`} className="font-display text-xl font-black sm:text-2xl">
                    {unit.title}
                  </h2>
                  <p className="text-xs text-muted-foreground sm:text-sm">{unit.desc}</p>
                </div>
                {user && (
                  <span className="shrink-0 rounded-full border border-border bg-card px-2.5 py-1 font-mono text-xs font-semibold text-muted-foreground">
                    {unitDone}/{unit.lessons.length}
                  </span>
                )}
              </div>

              <ol className="relative ml-5 space-y-3 border-l-2 border-border pl-7">
                {visibleLessons.map((lesson) => (
                  <LessonRow
                    key={lesson.id}
                    lesson={lesson}
                    track={track}
                    scores={scores}
                    isNext={ready && next?.id === lesson.id}
                    signedIn={!!user}
                  />
                ))}
              </ol>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function LessonRow({
  lesson,
  track,
  scores,
  isNext,
  signedIn,
}: {
  lesson: Lesson;
  track: Track;
  scores: ScoreMap;
  isNext: boolean;
  signedIn: boolean;
}) {
  const st = lessonState(lesson.id, scores);
  const tone = toneOf(track.id);
  const samplePhrase = lesson.phrases[0]?.en;
  const mainActionCls =
    "group flex w-full min-w-0 flex-1 items-center gap-4 p-4 text-left transition-colors hover:bg-primary-soft/25 sm:p-5";
  const content = (
    <div className="min-w-0 flex-1">
      <div className="flex flex-wrap items-center gap-1.5">
        <LevelPill level={lesson.level} />
        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
          <Clock className="size-3" /> {lesson.minutes} phút
        </span>
        <span className="rounded-full bg-secondary px-2 py-0.5 font-mono text-[10px] font-bold text-muted-foreground">
          {lesson.phrases.length} mẫu câu
        </span>
        {lesson.kind === "pronunciation" && (
          <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-bold text-accent">
            Phát âm
          </span>
        )}
        {lesson.kind === "checkpoint" && (
          <span className="rounded-full bg-lv-b2-soft px-2 py-0.5 text-[10px] font-bold text-lv-b2">
            Thử thách
          </span>
        )}
        {lesson.aiMission && (
          <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2 py-0.5 text-[10px] font-bold text-primary">
            <Sparkles className="size-2.5" /> Sona AI
          </span>
        )}
        {isSetAside(lesson.id, scores) && (
          <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-bold text-accent">
            Mới bổ sung
          </span>
        )}
        {isNext && signedIn && (
          <span className="rounded-full bg-ink px-2.5 py-0.5 text-[10px] font-bold text-white dark:bg-primary dark:text-primary-foreground">
            Tiếp theo
          </span>
        )}
      </div>
      <p className="mt-1.5 font-display text-lg font-extrabold text-foreground group-hover:text-primary sm:text-xl">
        {lesson.titleVi}
      </p>
      <p className="text-sm font-semibold text-muted-foreground">{lesson.title}</p>
      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{lesson.goal}</p>
      {samplePhrase && (
        <p className="mt-2 hidden truncate rounded-lg bg-background px-2.5 py-1 text-[11px] font-semibold text-foreground/80 xl:inline-block xl:max-w-full">
          Mẫu: <span lang="en">“{samplePhrase}”</span>
        </p>
      )}
    </div>
  );
  return (
    <li className="relative">
      <span
        className={cn(
          "absolute -left-[2.68rem] top-6 inline-flex size-7 items-center justify-center rounded-full border-[3px] border-background",
          st.done
            ? "bg-success text-success-foreground"
            : isNext
              ? TRACK_ART[track.id]?.panel
              : "bg-secondary text-muted-foreground",
        )}
        aria-hidden
      >
        {st.done ? (
          <Check className="size-3.5" />
        ) : isNext ? (
          <Play className="size-3 fill-current" />
        ) : (
          <span className="size-1.5 rounded-full bg-muted-foreground/45" />
        )}
      </span>

      {/* Unified Lesson Card: main lesson link + integrated review action (no nested links) */}
      <div
        className={cn(
          "flex flex-col overflow-hidden rounded-2xl border bg-card shadow-xs transition-all hover:border-primary/45 sm:flex-row sm:items-stretch",
          isNext && signedIn ? "border-primary/50 ring-1 ring-primary/15" : "border-border",
        )}
      >
        <div className="min-w-0 flex-1">
          {signedIn ? (
            <Link to="/talk/$lessonId" params={{ lessonId: lesson.id }} className={mainActionCls}>
              {content}
            </Link>
          ) : (
            <TrialLesson lesson={lesson}>
              <button type="button" className={mainActionCls}>
                {content}
              </button>
            </TrialLesson>
          )}
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-border/70 bg-background/50 px-4 py-3 sm:w-44 sm:shrink-0 sm:flex-col sm:justify-center sm:border-l sm:border-t-0 sm:px-3.5">
          {st.attempted ? (
            <div className="flex items-center gap-2 sm:flex-col sm:gap-0.5 sm:text-center">
              <Stars count={st.stars} />
              <p className="font-mono text-xs font-extrabold text-foreground">{st.pct}%</p>
            </div>
          ) : signedIn ? (
            <Link
              to="/talk/$lessonId"
              params={{ lessonId: lesson.id }}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-extrabold text-primary-foreground transition-colors hover:brightness-105"
            >
              <Play className="size-3 fill-current" /> Vào học
            </Link>
          ) : (
            <TrialLesson lesson={lesson}>
              <button
                type="button"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-extrabold text-primary-foreground transition-colors hover:brightness-105"
              >
                <Play className="size-3 fill-current" /> Học thử
              </button>
            </TrialLesson>
          )}
          <Link
            to="/apply/$lessonId"
            params={{ lessonId: lesson.id }}
            title={`Mở bộ Flashcard & vận dụng cho bài ${lesson.titleVi}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-[11px] font-extrabold text-primary transition-colors hover:border-primary/50 hover:bg-primary-soft sm:w-full"
          >
            <Layers className="size-3.5" />
            <span>Ôn tập / Flashcard</span>
          </Link>
        </div>
      </div>
    </li>
  );
}
