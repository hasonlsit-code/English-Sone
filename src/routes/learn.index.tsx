import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Clock, Play, Sparkles } from "lucide-react";

import { LevelPill, Ring, TrackIcon, toneOf } from "@/components/learn/bits";
import { METHOD } from "@/components/learn/method";
import { Button } from "@/components/ui/button";
import { TRACKS, allLessons, trackLessons, type Track } from "@/data/curriculum";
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
          "7 lộ trình tiếng Anh giao tiếp chuẩn sư phạm IELTS 8.0: gỡ gốc phát âm, giao tiếp cơ bản, IELTS Speaking và chuyên ngành.",
      },
      { property: "og:title", content: "Lộ trình học tiếng Anh giao tiếp · Sonevo" },
      {
        property: "og:description",
        content: "Vững phát âm và nền tảng trước, bứt tốc IELTS & chuyên ngành sau – mỗi bài 10 phút.",
      },
    ],
  }),
  component: LearnPage,
});

type FilterTab = "all" | "foundation" | "bridge" | "domain";

function LearnPage() {
  const { user } = useAuth();
  const scores = (useLessonScores().data ?? {}) as ScoreMap;
  const prefs = usePrefs();
  const [tab, setTab] = useState<FilterTab>("all");

  const core = TRACKS.find((t) => t.kind === "core")!;
  const live = TRACKS.filter((t) => t.status !== "soon");
  const soon = TRACKS.filter((t) => t.status === "soon");
  const totalLessons = allLessons().length;

  const visibleTracks = live.filter((t) => {
    if (tab === "all") return t.id !== core.id;
    if (tab === "foundation") return t.kind === "foundation" || t.kind === "core";
    if (tab === "bridge") return t.kind === "bridge";
    return t.kind === "domain";
  });

  return (
    <div className="space-y-10">
      {/* Header + Filter Controls */}
      <header className="flex flex-col gap-6 border-b border-border pb-7 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-primary">
            Hệ thống {live.length} lộ trình · {totalLessons} bài học
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold leading-tight text-foreground sm:text-4xl">
            Chọn đúng lộ trình theo mục tiêu của bạn
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Học song song nhiều lộ trình vẫn được lưu tiến độ riêng biệt. Mọi bài học đều chuẩn 6
            chặng: nghe không chữ, IPA, bẫy Vietlish, đọc đuổi và thực chiến AI Sona.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Lọc lộ trình"
          className="inline-flex max-w-full shrink-0 flex-nowrap gap-1 overflow-x-auto rounded-full border border-border bg-card p-1 shadow-xs"
        >
          {(
            [
              { id: "all", label: "Tất cả" },
              { id: "foundation", label: "Gỡ gốc & Nền tảng" },
              { id: "bridge", label: "IELTS B1+" },
              { id: "domain", label: "Chuyên ngành" },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={tab === f.id}
              onClick={() => setTab(f.id)}
              className={cn(
                "whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all sm:text-sm",
                tab === f.id
                  ? "bg-[#111116] text-white shadow-xs dark:bg-primary"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </header>

      {/* Recommended Pathway Stepper */}
      <section className="grid gap-3 rounded-2xl border border-border bg-card p-4 shadow-xs sm:grid-cols-3">
        {[
          {
            num: "01",
            level: "A0 → A1",
            title: "Gỡ gốc Phát âm",
            note: "Sửa âm cuối, nối âm & ngữ điệu cho người mới hoặc mất gốc",
            to: "pronunciation",
          },
          {
            num: "02",
            level: "A1 → A2+",
            title: "Giao tiếp Cốt lõi",
            note: "24 bài đời sống thực tế tạo nền tảng phản xạ vững chắc",
            to: "core",
          },
          {
            num: "03",
            level: "B1 → B2",
            title: "IELTS & Chuyên ngành",
            note: "Nâng cấp Band nói hoặc ứng dụng ngay vào IT, Ngân hàng, Công sở",
            to: "ielts",
          },
        ].map((step) => (
          <Link
            key={step.num}
            to="/learn/$trackId"
            params={{ trackId: step.to }}
            className="group flex items-start gap-3 rounded-xl p-2.5 transition-colors hover:bg-secondary/70"
          >
            <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary-soft font-mono text-xs font-bold text-primary">
              {step.num}
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-foreground group-hover:text-primary">
                  {step.title}
                </span>
                <span className="font-mono text-[10px] font-semibold text-muted-foreground">
                  {step.level}
                </span>
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{step.note}</p>
            </div>
          </Link>
        ))}
      </section>

      {/* Featured Core Track (shown on "all") */}
      {tab === "all" && (
        <section aria-labelledby="core-heading">
          <h2 id="core-heading" className="sr-only">
            Lộ trình nền tảng khuyên dùng
          </h2>
          <CoreSpotlightCard
            track={core}
            scores={scores}
            signedIn={!!user}
            active={(prefs.track ?? "core") === core.id}
          />
        </section>
      )}

      {/* Track Grid */}
      <section aria-labelledby="tracks-grid-heading">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="tracks-grid-heading" className="font-display text-xl font-extrabold">
            {tab === "all"
              ? "Gỡ gốc Phát âm, IELTS & Chuyên ngành"
              : tab === "foundation"
                ? "Lộ trình Gỡ gốc & Giao tiếp Nền tảng"
                : tab === "bridge"
                  ? "Lộ trình Nâng tầm B1+ & IELTS Speaking"
                  : "Lộ trình Chuyên ngành Thực chiến"}
          </h2>
          <span className="font-mono text-xs text-muted-foreground">
            {visibleTracks.length} lộ trình
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {visibleTracks.map((t) => (
            <TrackCatalogCard
              key={t.id}
              track={t}
              scores={scores}
              signedIn={!!user}
              active={prefs.track === t.id}
            />
          ))}
        </div>
      </section>

      {/* Compact 4-pillar method recap */}
      <section
        aria-labelledby="method-heading"
        className="rounded-3xl border border-border bg-card p-6 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="method-heading" className="font-display text-lg font-extrabold">
            Cấu trúc sư phạm chuẩn trong từng bài học · ~10 phút
          </h2>
          <span className="font-mono text-xs font-semibold text-primary">Phương pháp 5P-V</span>
        </div>
        <ol className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {METHOD.map((m, i) => (
            <li key={m.title} className="flex gap-3">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <m.icon className="size-4.5" />
              </span>
              <div className="min-w-0">
                <p className="font-mono text-[10px] font-bold text-muted-foreground">
                  Bước 0{i + 1}
                </p>
                <p className="text-sm font-bold text-foreground">{m.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{m.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Upcoming tracks */}
      {soon.length > 0 && (
        <section aria-labelledby="soon-heading">
          <h2 id="soon-heading" className="mb-3 font-display text-base font-extrabold text-muted-foreground">
            Sắp ra mắt
          </h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {soon.map((t) => (
              <div
                key={t.id}
                className="flex items-center gap-3 rounded-2xl border border-dashed border-border bg-card/50 p-4"
              >
                <TrackIcon track={t} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-foreground">{t.title}</p>
                  <p className="truncate text-xs text-muted-foreground">{t.subtitle}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function CoreSpotlightCard({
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
    <div className="bg-mesh relative overflow-hidden rounded-[28px] p-6 text-white shadow-pop ring-1 ring-white/10 sm:p-8">
      <div className="bg-dots absolute inset-0 opacity-30" aria-hidden />
      <div className="relative grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-bold text-white">
              <Sparkles className="size-3.5" /> Khuyên dùng cho đa số người học
            </span>
            {active && signedIn && (
              <span className="rounded-full bg-white/14 px-3 py-1 text-xs font-semibold text-white">
                Đang là lộ trình chính
              </span>
            )}
          </div>
          <h3 className="mt-4 font-display text-3xl font-extrabold">{track.title}</h3>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
            {track.desc}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3 font-mono text-xs text-white/75">
            <span className="rounded-md bg-white/10 px-2 py-0.5 text-white">{track.levels}</span>
            <span>{track.units.length} chủ đề</span>
            <span>·</span>
            <span>{trackLessons(track).length} bài học</span>
          </div>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <Button size="lg" variant="hero" asChild>
              <Link to="/learn/$trackId" params={{ trackId: track.id }}>
                {prog.done > 0 ? "Tiếp tục lộ trình" : "Khám phá lộ trình"} <ArrowRight />
              </Link>
            </Button>
            {signedIn && prog.next && (
              <Button
                size="lg"
                asChild
                className="bg-white/10 text-white ring-1 ring-white/20 hover:bg-white/16"
              >
                <Link to="/talk/$lessonId" params={{ lessonId: prog.next.id }}>
                  <Play className="size-3.5 fill-current" /> Bài tiếp: {prog.next.titleVi}
                </Link>
              </Button>
            )}
          </div>
        </div>

        <ol className="grid gap-1.5">
          {track.units.slice(0, 6).map((u, i) => {
            const done = u.lessons.filter((l) => lessonState(l.id, scores).done).length;
            return (
              <li
                key={u.id}
                className="flex items-center gap-3 rounded-xl bg-white/7 px-3.5 py-2 ring-1 ring-white/10 backdrop-blur"
              >
                <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-white/12 font-mono text-[11px] font-bold">
                  0{i + 1}
                </span>
                <span className="min-w-0 flex-1 truncate text-sm font-medium">{u.title}</span>
                <span
                  className={cn(
                    "font-mono text-xs font-bold",
                    done === u.lessons.length ? "text-emerald-300" : "text-white/55",
                  )}
                >
                  {done}/{u.lessons.length}
                </span>
              </li>
            );
          })}
          {track.units.length > 6 && (
            <li className="px-2 pt-1 text-xs font-medium text-white/70">
              + {track.units.length - 6} chủ đề mở rộng A2+ (Sức khỏe, Kể chuyện &amp; Quan điểm)
            </li>
          )}
          {signedIn && (
            <li className="mt-2 flex items-center gap-3 px-1 text-xs text-white/80">
              <Ring
                value={prog.pct}
                size={36}
                stroke={4.5}
                trackClass="stroke-white/15"
                barClass="stroke-accent"
              >
                <span className="font-mono text-[9px] font-bold">{prog.pct}%</span>
              </Ring>
              Đã hoàn thành {prog.done}/{prog.total} bài · {prog.stars}★
            </li>
          )}
        </ol>
      </div>
    </div>
  );
}

function TrackCatalogCard({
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
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-pop"
    >
      <div className={cn("absolute inset-x-0 top-0 h-1 opacity-85", tone.bg)} aria-hidden />
      <div className="flex items-start gap-3.5">
        <TrackIcon track={track} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-lg font-extrabold text-foreground group-hover:text-primary">
              {track.title}
            </h3>
            {active && (
              <span
                className={cn(
                  "rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                  tone.soft,
                  tone.fg,
                )}
              >
                Đang học
              </span>
            )}
          </div>
          <p className="text-xs font-medium text-muted-foreground">{track.subtitle}</p>
        </div>
        {signedIn && (
          <Ring value={prog.pct} size={42} stroke={4.5} barClass={tone.ring}>
            <span className="font-mono text-[10px] font-bold">
              {prog.done}/{prog.total}
            </span>
          </Ring>
        )}
      </div>

      <p className="mt-3 line-clamp-2 flex-1 text-sm leading-relaxed text-muted-foreground">
        {track.desc}
      </p>

      <div className="mt-4 flex items-center gap-3 border-t border-border/70 pt-3.5 text-xs font-semibold text-muted-foreground">
        <LevelPill level={track.levels} />
        <span className="inline-flex items-center gap-1">
          <Clock className="size-3.5" /> {trackLessons(track).length} bài · {track.units.length} chủ
          đề
        </span>
        <span className="ml-auto inline-flex items-center gap-1 text-primary">
          Mở lộ trình
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}
