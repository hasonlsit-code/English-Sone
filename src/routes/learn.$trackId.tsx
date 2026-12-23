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
import { TrialLesson } from "@/components/learn/TrialLesson";
import { LevelPill, Ring, Stars, toneOf } from "@/components/learn/bits";
import { Button } from "@/components/ui/button";
import { getTrack, type Lesson, type Track } from "@/data/curriculum";
import { useAuth } from "@/hooks/use-auth";
import { lessonState, trackProgress, type ScoreMap } from "@/lib/curriculum";
import { savePrefs, usePrefs } from "@/lib/preferences";
import { useLessonScores } from "@/lib/progress";
import type { RushTopic } from "@/lib/sona-rush";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/learn/$trackId")({
  loader: ({ params }) => {
    const track = getTrack(params.trackId);
    if (!track || track.status === "soon") throw notFound();
    return { title: track.title, desc: track.desc };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.title ?? "Lộ trình"} · Sonevo` },
      { name: "description", content: loaderData?.desc ?? "Lộ trình tiếng Anh giao tiếp" },
      { property: "og:title", content: `${loaderData?.title ?? "Lộ trình"} · Sonevo` },
      { property: "og:description", content: loaderData?.desc ?? "" },
    ],
  }),
  component: TrackPage,
});

function TrackPage() {
  const { trackId } = Route.useParams();
  const track = getTrack(trackId)!;
  const { user } = useAuth();
  const scores = (useLessonScores().data ?? {}) as ScoreMap;
  const prefs = usePrefs();
  const prog = trackProgress(track, scores);
  const tone = toneOf(track.id);
  const firstLesson = track.units[0]?.lessons[0];
  const isActive = (prefs.track ?? "core") === track.id;
  const [saving, setSaving] = useState(false);

  const follow = async () => {
    setSaving(true);
    try {
      await savePrefs(prefs, { track: track.id });
      toast.success(`Đã đặt “${track.title}” làm lộ trình chính`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Không lưu được");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[330px_1fr]">
      {/* Sticky Left Track Overview Rail */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <Link
          to="/learn"
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" /> Tất cả lộ trình
        </Link>
        <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-card">
          <div className={cn("absolute inset-x-0 top-0 h-1", tone.bg)} aria-hidden />
          <div className="flex items-start justify-between">
            <img src={`/study/${track.id}.png`} width={84} height={84} alt="" />
            <LevelPill level={track.levels} />
          </div>
          <h1 className="mt-4 font-display text-2xl font-extrabold text-foreground">
            {track.title}
          </h1>
          <p className="mt-0.5 text-xs font-semibold text-muted-foreground">{track.subtitle}</p>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{track.desc}</p>

          <dl className="mt-5 space-y-2.5 border-t border-border/70 pt-4 text-xs text-muted-foreground">
            <div className="flex items-start gap-2">
              <Target className={cn("mt-0.5 size-4 shrink-0", tone.fg)} />
              <dd className="text-foreground">Trình độ mục tiêu: {track.levels}</dd>
            </div>
            <div className="flex items-start gap-2">
              <Users className={cn("mt-0.5 size-4 shrink-0", tone.fg)} />
              <dd>{track.audience}</dd>
            </div>
          </dl>

          {track.id === "ielts" && (
            <Button
              variant="secondary"
              size="default"
              className="mt-4 w-full font-bold text-primary"
              onClick={() => openTutor({ mode: "ielts" })}
            >
              <Sparkles className="size-4" /> Luyện đề IELTS Part 1–2–3 cùng Sona
            </Button>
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
              <div className="mt-4 grid gap-2">
                {prog.next ? (
                  <Button
                    size="lg"
                    className="h-auto min-h-11 whitespace-normal text-center"
                    asChild
                  >
                    <Link to="/talk/$lessonId" params={{ lessonId: prog.next.id }}>
                      <Play className="size-3.5 fill-current" />{" "}
                      {prog.done ? "Học tiếp" : "Bắt đầu"}: {prog.next.titleVi}
                    </Link>
                  </Button>
                ) : (
                  <p className="rounded-xl bg-success-soft p-3 text-center text-xs font-semibold text-success">
                    🎉 Bạn đã hoàn thành lộ trình này!
                  </p>
                )}
                {!isActive && (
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
            <Button size="lg" className="mt-5 w-full" asChild>
              <Link to="/auth" search={{ mode: "signup", redirect: `/learn/${track.id}` }}>
                Đăng ký để bắt đầu học
              </Link>
            </Button>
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
                  <Layers className="size-4 text-primary" /> Bộ vận dụng &amp; Flashcard lộ trình
                </Link>
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start font-bold"
                asChild
              >
                <Link to="/play" search={{ topic: track.id as RushTopic }}>
                  <Gamepad2 className="size-4 text-amber-600 dark:text-amber-300" /> Chơi Sona Rush
                  chủ đề này
                </Link>
              </Button>
            </div>
          )}
        </div>
      </aside>

      {/* Right Connected Journey Syllabus */}
      <div className="space-y-9">
        {track.units.map((unit, ui) => {
          const unitDone = unit.lessons.filter((l) => lessonState(l.id, scores).done).length;
          return (
            <section key={unit.id} aria-labelledby={`${unit.id}-h`}>
              <div className="mb-4 flex items-center gap-3.5">
                <span
                  className={cn(
                    "inline-flex size-10 shrink-0 items-center justify-center rounded-xl font-mono text-sm font-extrabold text-white shadow-xs",
                    tone.bg,
                  )}
                >
                  {String(ui + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0 flex-1">
                  <h2 id={`${unit.id}-h`} className="font-display text-lg font-extrabold">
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
                {unit.lessons.map((lesson) => (
                  <LessonRow
                    key={lesson.id}
                    lesson={lesson}
                    track={track}
                    scores={scores}
                    isNext={prog.next?.id === lesson.id}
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
  const row = cn(
    "group flex w-full items-center gap-4 rounded-2xl border bg-card p-4 text-left shadow-xs transition-colors hover:border-primary/45",
    isNext && signedIn ? "border-primary/50 ring-1 ring-primary/15" : "border-border",
  );
  const content = (
    <>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <LevelPill level={lesson.level} />
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="size-3" /> {lesson.minutes} phút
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
          {isNext && signedIn && (
            <span className="rounded-full bg-ink px-2.5 py-0.5 text-[10px] font-bold text-white dark:bg-primary dark:text-primary-foreground">
              Tiếp theo
            </span>
          )}
        </div>
        <p className="mt-1.5 font-display text-base font-extrabold text-foreground group-hover:text-primary">
          {lesson.titleVi}
        </p>
        <p className="text-xs font-medium text-muted-foreground">{lesson.title}</p>
        <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">{lesson.goal}</p>
      </div>

      <div className="shrink-0 text-right">
        {st.attempted ? (
          <>
            <Stars count={st.stars} />
            <p className="mt-1 font-mono text-xs font-bold text-muted-foreground">{st.pct}%</p>
          </>
        ) : (
          <span className="inline-flex size-9 items-center justify-center rounded-full bg-primary-soft text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
            <Play className="size-4 fill-current" />
            {!signedIn && <span className="sr-only">Học thử</span>}
          </span>
        )}
      </div>
    </>
  );
  return (
    <li className="relative">
      <span
        className={cn(
          "absolute -left-[2.68rem] top-5 inline-flex size-7 items-center justify-center rounded-full border-[3px] border-background",
          st.done
            ? "bg-success text-success-foreground"
            : isNext
              ? cn(tone.bg, "text-white ring-4 ring-primary/15")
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

      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-stretch">
        <div className="min-w-0 flex-1">
          {signedIn ? (
            <Link to="/talk/$lessonId" params={{ lessonId: lesson.id }} className={row}>
              {content}
            </Link>
          ) : (
            <TrialLesson lesson={lesson}>
              <button type="button" className={row}>
                {content}
              </button>
            </TrialLesson>
          )}
        </div>
        <Link
          to="/apply/$lessonId"
          params={{ lessonId: lesson.id }}
          title={`Mở bộ Flashcard & vận dụng cho bài ${lesson.titleVi}`}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-2xl border border-border bg-card px-3.5 py-2.5 text-xs font-extrabold text-primary shadow-xs transition-colors hover:border-primary/50 hover:bg-primary-soft sm:flex-col sm:px-3"
        >
          <Layers className="size-4" />
          <span>Ôn tập</span>
        </Link>
      </div>
    </li>
  );
}
