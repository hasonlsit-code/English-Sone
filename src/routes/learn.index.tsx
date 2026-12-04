import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Clock, Sparkles } from "lucide-react";

import { LevelPill, Ring, TrackIcon, toneOf } from "@/components/learn/bits";
import { METHOD } from "@/components/learn/method";
import { Button } from "@/components/ui/button";
import { TRACKS, trackLessons, type Track } from "@/data/curriculum";
import { useAuth } from "@/hooks/use-auth";
import { lessonState, trackProgress, type ScoreMap } from "@/lib/curriculum";
import { usePrefs } from "@/lib/preferences";
import { useLessonScores } from "@/lib/progress";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/learn/")({
  head: () => ({
    meta: [
      { title: "Lộ trình học · Sonevo" },
      {
        name: "description",
        content:
          "Chọn lộ trình tiếng Anh giao tiếp: cơ bản cho mọi người, hoặc chuyên ngành ngân hàng, công nghệ, du lịch, công sở.",
      },
      { property: "og:title", content: "Lộ trình học tiếng Anh giao tiếp · Sonevo" },
      {
        property: "og:description",
        content: "Giao tiếp cơ bản trước, chuyên ngành sau – mỗi bài 10 phút.",
      },
    ],
  }),
  component: LearnPage,
});

function LearnPage() {
  const { user } = useAuth();
  const scores = (useLessonScores().data ?? {}) as ScoreMap;
  const prefs = usePrefs();
  const core = TRACKS.find((t) => t.kind === "core")!;
  const domains = TRACKS.filter((t) => t.kind === "domain" && t.status !== "soon");
  const soon = TRACKS.filter((t) => t.status === "soon");

  return (
    <div className="space-y-10">
      <header className="max-w-2xl">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-primary">Lộ trình học</p>
        <h1 className="mt-2 text-3xl font-extrabold leading-tight sm:text-4xl">
          Giao tiếp cơ bản trước, chuyên ngành sau.
        </h1>
        <p className="mt-3 text-muted-foreground">
          Bắt đầu với lộ trình <b className="text-foreground">Giao tiếp cơ bản</b> để có nền tảng,
          sau đó chọn lĩnh vực bạn cần. Bạn có thể học song song nhiều lộ trình – tiến độ được lưu
          riêng cho từng bài.
        </p>
      </header>

      <section aria-labelledby="core-heading">
        <h2 id="core-heading" className="sr-only">
          Lộ trình nền tảng
        </h2>
        <CoreCard
          track={core}
          scores={scores}
          signedIn={!!user}
          active={(prefs.track ?? "core") === core.id}
        />
      </section>

      <section
        aria-labelledby="method-heading"
        className="rounded-3xl border bg-card p-6 shadow-card"
      >
        <h2 id="method-heading" className="text-lg font-extrabold">
          Mỗi bài học gồm 4 bước · ~10 phút
        </h2>
        <ol className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {METHOD.map((m, i) => (
            <li key={m.title} className="flex gap-3">
              <span className="relative inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                <m.icon className="size-5" />
                <span className="absolute -right-1 -top-1 inline-flex size-5 items-center justify-center rounded-full bg-lime text-[10px] font-extrabold text-navy">
                  {i + 1}
                </span>
              </span>
              <span className="min-w-0">
                <span className="block font-bold">{m.title}</span>
                <span className="block text-sm text-muted-foreground">{m.text}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="domain-heading">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h2 id="domain-heading" className="text-xl font-extrabold">
              Lộ trình chuyên ngành
            </h2>
            <p className="text-sm text-muted-foreground">
              Mẫu câu và hội thoại theo đúng công việc của bạn.
            </p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {domains.map((t) => (
            <DomainCard
              key={t.id}
              track={t}
              scores={scores}
              signedIn={!!user}
              active={prefs.track === t.id}
            />
          ))}
        </div>
      </section>

      <section aria-labelledby="soon-heading">
        <h2 id="soon-heading" className="mb-3 text-lg font-extrabold">
          Sắp ra mắt
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {soon.map((t) => (
            <div
              key={t.id}
              className="flex items-center gap-3 rounded-2xl border border-dashed bg-card/60 p-4"
            >
              <TrackIcon track={t} size="sm" />
              <div className="min-w-0">
                <p className="truncate font-bold">{t.title}</p>
                <p className="truncate text-xs text-muted-foreground">{t.subtitle}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function CoreCard({
  track,
  scores,
  signedIn,
  active,
}: {
  track: Track;
  scores: ScoreMap;
  signedIn: boolean;
  active: boolean;
}) {
  const prog = trackProgress(track, scores);
  return (
    <div className="bg-hero relative overflow-hidden rounded-[2rem] p-6 text-white shadow-pop sm:p-8">
      <div className="bg-dots absolute inset-0 opacity-50" aria-hidden />
      <div
        className="absolute -right-20 -top-20 size-72 rounded-full bg-primary/50 blur-3xl"
        aria-hidden
      />
      <div className="relative grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-lime px-3 py-1 text-xs font-extrabold text-navy">
              <Sparkles className="size-3.5" /> Khuyên dùng cho mọi người
            </span>
            {active && signedIn && (
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
                Đang theo học
              </span>
            )}
          </div>
          <h3 className="mt-4 text-3xl font-extrabold">{track.title}</h3>
          <p className="mt-2 max-w-xl text-white/80">{track.desc}</p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm text-white/80">
            <span>{track.levels}</span>
            <span>·</span>
            <span>{track.units.length} chủ đề</span>
            <span>·</span>
            <span>{trackLessons(track).length} bài học</span>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            <Button size="lg" variant="accent" asChild>
              <Link to="/learn/$trackId" params={{ trackId: track.id }}>
                {prog.done > 0 ? "Tiếp tục lộ trình" : "Xem lộ trình"} <ArrowRight />
              </Link>
            </Button>
            {signedIn && prog.next && (
              <Button size="lg" variant="hero" asChild>
                <Link to="/talk/$lessonId" params={{ lessonId: prog.next.id }}>
                  Học bài tiếp: {prog.next.titleVi}
                </Link>
              </Button>
            )}
          </div>
        </div>
        <ol className="grid gap-2">
          {track.units.map((u, i) => {
            const done = u.lessons.filter((l) => lessonState(l.id, scores).done).length;
            return (
              <li
                key={u.id}
                className="flex items-center gap-3 rounded-2xl bg-white/8 px-4 py-2.5 ring-1 ring-white/10 backdrop-blur"
              >
                <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-white/15 text-xs font-bold">
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1 truncate text-sm font-semibold">{u.title}</span>
                <span
                  className={cn(
                    "text-xs font-bold",
                    done === u.lessons.length ? "text-lime" : "text-white/60",
                  )}
                >
                  {done}/{u.lessons.length}
                </span>
              </li>
            );
          })}
          {signedIn && (
            <li className="mt-1 flex items-center gap-3 px-1 text-sm text-white/80">
              <Ring
                value={prog.pct}
                size={40}
                stroke={5}
                trackClass="stroke-white/15"
                barClass="stroke-lime"
              >
                <span className="text-[10px] font-bold">{prog.pct}%</span>
              </Ring>
              Đã hoàn thành {prog.done}/{prog.total} bài · {prog.stars} sao
            </li>
          )}
        </ol>
      </div>
    </div>
  );
}

function DomainCard({
  track,
  scores,
  signedIn,
  active,
}: {
  track: Track;
  scores: ScoreMap;
  signedIn: boolean;
  active: boolean;
}) {
  const prog = trackProgress(track, scores);
  const tone = toneOf(track.id);
  return (
    <Link
      to="/learn/$trackId"
      params={{ trackId: track.id }}
      className="group flex flex-col rounded-3xl border bg-card p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/40"
    >
      <div className="flex items-start gap-4">
        <TrackIcon track={track} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-extrabold">{track.title}</h3>
            {active && (
              <span
                className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold", tone.soft, tone.fg)}
              >
                Đang học
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground">{track.subtitle}</p>
        </div>
        {signedIn && (
          <Ring value={prog.pct} size={44} stroke={5} barClass={tone.ring}>
            <span className="text-[10px] font-bold">
              {prog.done}/{prog.total}
            </span>
          </Ring>
        )}
      </div>
      <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{track.desc}</p>
      <div className="mt-4 flex items-center gap-3 border-t pt-3 text-xs font-semibold text-muted-foreground">
        <LevelPill level={track.levels} />
        <span className="inline-flex items-center gap-1">
          <Clock className="size-3.5" /> {trackLessons(track).length} bài
        </span>
        <span className="ml-auto inline-flex items-center gap-1 text-primary group-hover:gap-2">
          Xem lộ trình <ArrowRight className="size-3.5 transition-all" />
        </span>
      </div>
      {track.status === "growing" && (
        <p className="mt-2 text-[11px] text-muted-foreground">
          Đang mở rộng thêm chủ đề mới mỗi tháng.
        </p>
      )}
    </Link>
  );
}
