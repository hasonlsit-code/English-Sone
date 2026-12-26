import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpenText,
  Gamepad2,
  Keyboard,
  Layers,
  ListOrdered,
  Search,
  Shuffle,
  Zap,
} from "lucide-react";

import { LevelGrid } from "@/components/app/LevelGrid";
import { TrackIcon } from "@/components/learn/bits";
import { TRACKS, trackLessons } from "@/data/curriculum";
import { useLearner } from "@/hooks/use-learner";
import { LEVEL_INFO, batchTitle, type Level } from "@/lib/vocab";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/practice/")({
  head: () => ({
    meta: [
      { title: "Luyện tập tự do · Sonevo" },
      {
        name: "description",
        content:
          "7 chế độ luyện tập: thẻ ghi nhớ, trắc nghiệm tốc độ, gõ từ, nối cặp, sắp xếp câu, ngữ pháp, từ điển.",
      },
      { property: "og:title", content: "Luyện tập tự do · Sonevo" },
      { property: "og:description", content: "Chọn nguồn từ và chế độ luyện tập yêu thích." },
    ],
  }),
  component: PracticePage,
});

const MODES = [
  { mode: "flashcards", label: "Thẻ ghi nhớ", icon: Layers },
  { mode: "quiz", label: "Trắc nghiệm tốc độ", icon: Zap },
  { mode: "typing", label: "Gõ từ", icon: Keyboard },
  { mode: "matching", label: "Nối cặp", icon: Shuffle },
  { mode: "ordering", label: "Sắp xếp câu", icon: ListOrdered },
] as const;

function PracticePage() {
  const L = useLearner();
  const [src, setSrc] = useState<string>("A1");
  const [level, setLevel] = useState<Level>("A1");
  const batches = L.vocab?.batches.filter((b) => b.lv === level) ?? [];

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-black">Luyện tập tự do</h1>
      <Link
        to="/play"
        className="bg-mesh relative flex items-center justify-between gap-4 overflow-hidden rounded-3xl p-5 text-white shadow-card transition-transform hover:-translate-y-0.5"
      >
        <div className="bg-dots absolute inset-0 opacity-25" aria-hidden />
        <div className="relative flex items-center gap-3.5">
          <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-tangerine text-honey">
            <Gamepad2 className="size-6" />
          </span>
          <div>
            <p className="text-xs font-extrabold text-honey">
              Game mới · Daily 10 màn &amp; Sinh tồn
            </p>
            <p className="font-display text-lg font-black">Sona Rush · Phản Xạ Sinh Tồn</p>
            <p className="text-xs text-white/80">
              Săn bẫy Vietlish, bắt nhịp hội thoại &amp; vượt Boss nói cùng AI Sona.
            </p>
          </div>
        </div>
        <ArrowRight className="relative size-5 shrink-0 text-honey" />
      </Link>

      {/* Balanced 2-Column Desktop Layout */}
      <div className="grid items-start gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        {/* Track-wide 6-mode Study Kit launcher */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-1">
            <p className="text-sm font-extrabold">Bộ vận dụng theo 10 khóa giao tiếp</p>
            <span className="text-xs font-semibold text-muted-foreground">
              Flashcard · Nghe chép · Nối cặp · Đặt câu AI
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
            {TRACKS.filter((t) => t.status !== "soon").map((track) => {
              const lessons = trackLessons(track);
              const first = lessons[0];
              if (!first) return null;
              return (
                <Link
                  key={track.id}
                  to="/apply/$lessonId"
                  params={{ lessonId: first.id }}
                  search={{ scope: "track", tab: "flashcards" }}
                  className="flex items-center gap-2.5 rounded-2xl border border-border bg-card p-3 shadow-xs transition-colors hover:border-primary/45 hover:bg-primary-soft/40"
                >
                  <TrackIcon track={track} size="sm" />
                  <span className="min-w-0">
                    <span className="block text-xs leading-snug font-extrabold text-foreground">
                      {track.title}
                    </span>
                    <span className="block text-[11px] text-muted-foreground">
                      {lessons.length} bài · 6 chế độ
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        <div className="space-y-5 rounded-3xl border border-border bg-card p-5 shadow-card">
          <section className="space-y-3">
            <p className="text-sm font-extrabold">1. Chọn nguồn từ vựng</p>
            <button
              type="button"
              onClick={() => setSrc("due")}
              className={cn(
                "w-full rounded-2xl border-2 p-3 text-left font-semibold transition-colors",
                src === "due"
                  ? "border-accent bg-accent-soft"
                  : "border-border bg-background hover:border-primary/40",
              )}
            >
              Từ đến hạn ôn ({L.due})
            </button>
            <LevelGrid
              selected={src === level ? level : null}
              onPick={(lv) => {
                setLevel(lv);
                setSrc(lv);
              }}
            />
            <select
              aria-label="Chọn bài"
              value={batches.some((b) => b.id === src) ? src : ""}
              onChange={(e) => setSrc(e.target.value || level)}
              className="h-12 w-full rounded-2xl border-2 bg-background px-3 text-sm font-semibold"
            >
              <option value="">Ngẫu nhiên trong {LEVEL_INFO[level].name}</option>
              {batches.map((b) => (
                <option key={b.id} value={b.id}>
                  {batchTitle(b)}
                </option>
              ))}
            </select>
          </section>
          <section className="space-y-3 border-t border-border/70 pt-4">
            <p className="text-sm font-extrabold">2. Chọn chế độ luyện</p>
            <div className="grid grid-cols-2 gap-2.5">
              {MODES.map((m) => (
                <Link
                  key={m.mode}
                  to="/practice/$mode"
                  params={{ mode: m.mode }}
                  search={{ src }}
                  className="flex min-w-0 items-center gap-2.5 rounded-2xl border border-border bg-background p-3.5 transition-colors hover:border-primary/50 hover:bg-primary-soft/40"
                >
                  <m.icon className="size-5 shrink-0 text-primary" />
                  <span className="text-sm leading-snug font-bold">{m.label}</span>
                </Link>
              ))}
              <Link
                to="/grammar"
                className="flex min-w-0 items-center gap-2.5 rounded-2xl border border-border bg-background p-3.5 transition-colors hover:border-primary/50 hover:bg-primary-soft/40"
              >
                <BookOpenText className="size-5 shrink-0 text-primary" />
                <span className="text-sm leading-snug font-bold">Ngữ pháp</span>
              </Link>
              <Link
                to="/dictionary"
                className="flex min-w-0 items-center gap-2.5 rounded-2xl border border-border bg-background p-3.5 transition-colors hover:border-primary/50 hover:bg-primary-soft/40"
              >
                <Search className="size-5 shrink-0 text-primary" />
                <span className="text-sm leading-snug font-bold">Từ điển</span>
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
