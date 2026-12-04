import { useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Check, Clock, Loader2, Play, Target, Users } from "lucide-react";
import { toast } from "sonner";

import { LevelPill, Ring, Stars, TrackIcon, toneOf } from "@/components/learn/bits";
import { Button } from "@/components/ui/button";
import { getTrack, type Lesson, type Track } from "@/data/curriculum";
import { useAuth } from "@/hooks/use-auth";
import { lessonState, trackProgress, type ScoreMap } from "@/lib/curriculum";
import { savePrefs, usePrefs } from "@/lib/preferences";
import { useLessonScores } from "@/lib/progress";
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
    <div className="grid gap-8 lg:grid-cols-[340px_1fr]">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <Link
          to="/learn"
          className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Tất cả lộ trình
        </Link>
        <div className="rounded-3xl border bg-card p-6 shadow-card">
          <TrackIcon track={track} size="lg" />
          <h1 className="mt-4 text-2xl font-extrabold">{track.title}</h1>
          <p className="text-sm font-semibold text-muted-foreground">{track.subtitle}</p>
          <p className="mt-3 text-sm text-muted-foreground">{track.desc}</p>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex items-start gap-2">
              <Target className={cn("mt-0.5 size-4 shrink-0", tone.fg)} />
              <dd>Trình độ {track.levels}</dd>
            </div>
            <div className="flex items-start gap-2">
              <Users className={cn("mt-0.5 size-4 shrink-0", tone.fg)} />
              <dd>{track.audience}</dd>
            </div>
          </dl>
          {user ? (
            <>
              <div className="mt-5 flex items-center gap-4 rounded-2xl bg-muted p-4">
                <Ring value={prog.pct} size={60} stroke={6} barClass={tone.ring}>
                  <span className="text-sm font-extrabold">{prog.pct}%</span>
                </Ring>
                <div className="text-sm">
                  <p className="font-bold">
                    {prog.done}/{prog.total} bài hoàn thành
                  </p>
                  <p className="text-muted-foreground">
                    {prog.stars} / {prog.total * 3} sao
                  </p>
                </div>
              </div>
              <div className="mt-4 grid gap-2">
                {prog.next ? (
                  <Button size="lg" asChild>
                    <Link to="/talk/$lessonId" params={{ lessonId: prog.next.id }}>
                      <Play /> {prog.done ? "Học tiếp" : "Bắt đầu"}: {prog.next.titleVi}
                    </Link>
                  </Button>
                ) : (
                  <p className="rounded-xl bg-success-soft p-3 text-center text-sm font-semibold text-success">
                    🎉 Bạn đã hoàn thành lộ trình này!
                  </p>
                )}
                {!isActive && (
                  <Button variant="outline" onClick={() => void follow()} disabled={saving}>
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
        </div>
      </aside>

      <div className="space-y-8">
        {track.units.map((unit, ui) => (
          <section key={unit.id} aria-labelledby={`${unit.id}-h`}>
            <div className="mb-4 flex items-center gap-3">
              <span
                className={cn(
                  "inline-flex size-10 items-center justify-center rounded-2xl text-sm font-extrabold text-white",
                  tone.bg,
                )}
              >
                {ui + 1}
              </span>
              <div>
                <h2 id={`${unit.id}-h`} className="text-lg font-extrabold">
                  {unit.title}
                </h2>
                <p className="text-sm text-muted-foreground">{unit.desc}</p>
              </div>
            </div>
            <ol className="relative ml-5 space-y-3 border-l-2 border-dashed border-border pl-8">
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
        ))}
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
  return (
    <li className="relative">
      <span
        className={cn(
          "absolute -left-[3.05rem] top-5 inline-flex size-8 items-center justify-center rounded-full border-4 border-background",
          st.done
            ? "bg-success text-white"
            : isNext
              ? cn(tone.bg, "text-white ring-4 ring-primary/20")
              : "bg-muted text-muted-foreground",
        )}
        aria-hidden
      >
        {st.done ? (
          <Check className="size-4" />
        ) : isNext ? (
          <Play className="size-3.5 fill-current" />
        ) : (
          <span className="size-2 rounded-full bg-muted-foreground/40" />
        )}
      </span>
      <Link
        {...(signedIn
          ? { to: "/talk/$lessonId" as const, params: { lessonId: lesson.id } }
          : {
              to: "/auth" as const,
              search: { mode: "signup" as const, redirect: `/talk/${lesson.id}` },
            })}
        className={cn(
          "flex items-center gap-4 rounded-2xl border bg-card p-4 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/40",
          isNext && "border-2 border-primary/50",
        )}
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <LevelPill level={lesson.level} />
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="size-3" /> {lesson.minutes} phút
            </span>
            {isNext && (
              <span className="rounded-full bg-lime px-2 py-0.5 text-[10px] font-extrabold text-navy">
                TIẾP THEO
              </span>
            )}
          </div>
          <p className="mt-1.5 font-bold text-foreground">{lesson.titleVi}</p>
          <p className="text-sm text-muted-foreground">{lesson.title}</p>
          <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">🎯 {lesson.goal}</p>
        </div>
        <div className="shrink-0 text-right">
          {st.attempted ? (
            <>
              <Stars count={st.stars} />
              <p className="mt-1 text-xs font-bold text-muted-foreground">{st.pct}%</p>
            </>
          ) : (
            <span className="inline-flex size-9 items-center justify-center rounded-full bg-primary-soft text-primary">
              <Play className="size-4 fill-current" />
            </span>
          )}
        </div>
      </Link>
    </li>
  );
}
