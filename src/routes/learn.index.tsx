import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight, Play, Search, X } from "lucide-react";

import { TrackTile } from "@/components/learn/TrackTile";
import { TrialLesson } from "@/components/learn/TrialLesson";
import { TrackIcon } from "@/components/learn/bits";
import { METHOD } from "@/components/learn/method";
import { Button } from "@/components/ui/button";
import { TRACKS, allLessons, getTrack } from "@/data/curriculum";
import { useAuth } from "@/hooks/use-auth";
import { trackProgress } from "@/lib/curriculum";
import { usePrefs } from "@/lib/preferences";
import { useLessonScores } from "@/lib/progress";
import { matchesFilter, searchLessons, trackFilters, type TrackFilter } from "@/lib/study";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/learn/")({
  head: () => ({
    meta: [
      { title: "Lộ trình học · Sonevo" },
      {
        name: "description",
        content:
          "10 lộ trình tiếng Anh giao tiếp thực tế cho người Việt: gỡ gốc phát âm, giao tiếp cơ bản, IELTS Speaking và 7 chuyên ngành.",
      },
      { property: "og:title", content: "Lộ trình học tiếng Anh giao tiếp · Sonevo" },
      {
        property: "og:description",
        content:
          "Vững phát âm và nền tảng trước, bứt tốc IELTS & chuyên ngành sau – mỗi bài 10 phút.",
      },
    ],
  }),
  component: LearnPage,
});

function LearnPage() {
  const { user } = useAuth();
  const scores = useLessonScores().data ?? {};
  const prefs = usePrefs();
  const [tab, setTab] = useState<TrackFilter>("all");
  const [query, setQuery] = useState("");
  const searching = !!query.trim();
  const results = searching ? searchLessons(query, tab) : [];
  const visible = TRACKS.filter((t) => matchesFilter(t, tab));
  const active = getTrack(prefs.track ?? "core") ?? getTrack("core")!;
  const next = trackProgress(active, scores).next;
  const soon = TRACKS.filter((t) => t.status === "soon");

  return (
    <div className="space-y-7 sm:space-y-9">
      <header className="flex flex-wrap items-center justify-between gap-5">
        <div>
          <h1 className="text-4xl font-[950] sm:text-5xl">Bạn cần nói ở đâu?</h1>
          <p className="mt-2 text-lg text-muted-foreground">
            {allLessons().length} bài, từ phát âm cơ bản đến tiếng Anh theo nghề.
          </p>
        </div>
        {user && next && (
          <Button asChild size="lg" className="max-w-full">
            <Link to="/talk/$lessonId" params={{ lessonId: next.id }}>
              <Play className="fill-current" />
              <span className="truncate">Học tiếp · {next.titleVi}</span>
            </Link>
          </Button>
        )}
      </header>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex h-12 min-w-0 flex-[1_1_310px] items-center gap-3 rounded-full border-2 border-input bg-card px-5 focus-within:ring-2 focus-within:ring-primary">
          <Search className="size-5 shrink-0 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setQuery("");
            }}
            placeholder="Tìm bài học, chủ đề hoặc mẫu câu…"
            aria-label="Tìm bài học"
            className="min-w-0 flex-1 text-base outline-none placeholder:text-muted-foreground"
          />
          {query && (
            <button
              type="button"
              aria-label="Xóa tìm kiếm"
              className="rounded-full p-1 hover:bg-secondary"
              onClick={() => setQuery("")}
            >
              <X className="size-4" />
            </button>
          )}
        </div>
        <div role="group" aria-label="Lọc lộ trình" className="flex flex-wrap gap-1.5">
          {trackFilters.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={tab === f.id}
              onClick={() => setTab(f.id)}
              className={cn(
                "rounded-full border px-3 py-2.5 text-[13px] font-bold sm:px-4 sm:text-sm",
                tab === f.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-card hover:border-primary",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>
      {searching ? (
        <section>
          <p role="status" className="mb-3 font-bold">
            {results.length} bài học phù hợp
          </p>
          {results.length === 0 && (
            <div className="rounded-2xl border bg-card p-6 text-center">
              <p>Thử tìm “gọi món”, “sân bay” hoặc “hello”.</p>
              <Button
                variant="link"
                onClick={() => {
                  setTab("all");
                  setQuery("");
                }}
              >
                Xem tất cả lộ trình
              </Button>
            </div>
          )}
          <ul className="divide-y rounded-2xl bg-card">
            {results.map(({ lesson, track, phrase }) => {
              const content = (
                <>
                  <TrackIcon track={track} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-muted-foreground">
                      {track.title} · {lesson.level}
                    </span>
                    <span className="block text-lg font-extrabold">{lesson.titleVi}</span>
                    <span className="block text-sm text-muted-foreground">
                      {phrase ? `${phrase.en} — ${phrase.vi}` : lesson.title}
                    </span>
                  </span>
                  <span className="flex items-center gap-1 text-sm font-bold text-primary">
                    <span className="hidden sm:inline">{user ? "Vào học" : "Học thử"}</span>
                    <ChevronRight className="size-4" />
                  </span>
                </>
              );
              const row =
                "flex w-full items-center gap-3 rounded-2xl p-4 text-left hover:bg-primary-soft";
              return (
                <li key={lesson.id}>
                  {user ? (
                    <Link className={row} to="/talk/$lessonId" params={{ lessonId: lesson.id }}>
                      {content}
                    </Link>
                  ) : (
                    <TrialLesson lesson={lesson}>
                      <button type="button" className={row}>
                        {content}
                      </button>
                    </TrialLesson>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {visible.map((track) => (
              <TrackTile
                key={track.id}
                track={track}
                active={!!user && active.id === track.id}
                scores={user ? scores : undefined}
              />
            ))}
          </div>
          <section className="pt-4">
            <h2 className="text-2xl font-black sm:text-3xl">Trong một bài học</h2>
            <ol className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {METHOD.map((m) => (
                <li key={m.title} className="flex gap-4 lg:flex-col lg:gap-3">
                  <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                    <m.icon className="size-6" />
                  </span>
                  <div>
                    <p className="text-lg leading-snug font-extrabold">{m.title}</p>
                    <p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">
                      {m.text}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
          {tab === "all" && soon.length > 0 && (
            <section>
              <h2 className="text-lg font-bold">Sắp ra mắt</h2>
              <p className="mt-1 text-muted-foreground">{soon.map((t) => t.title).join(", ")}</p>
            </section>
          )}
        </>
      )}
    </div>
  );
}
