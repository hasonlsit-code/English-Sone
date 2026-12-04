import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Flame, Loader2, Map, RotateCcw, Target, Zap } from "lucide-react";

import { Ring, Stars } from "@/components/learn/bits";
import { Button } from "@/components/ui/button";
import type { Lesson, Track } from "@/data/curriculum";
import { PASS_PCT, starsFor } from "@/lib/curriculum";
import type { SessionResult } from "@/lib/progress";
import { cn } from "@/lib/utils";

interface Props {
  lesson: Lesson;
  track: Track;
  correct: number;
  total: number;
  result: SessionResult | undefined;
  saving: boolean;
  error: string | null;
  onSaveRetry: () => void;
  next?: Lesson | undefined;
  onRetry: () => void;
}

export function TalkSummary({
  lesson,
  track,
  correct,
  total,
  result,
  saving,
  error,
  onSaveRetry,
  next,
  onRetry,
}: Props) {
  const pct = total ? Math.round((correct / total) * 100) : 0;
  const stars = starsFor(pct);
  const passed = pct >= PASS_PCT;
  const headline =
    pct >= 90
      ? "Xuất sắc!"
      : pct >= 75
        ? "Làm rất tốt!"
        : passed
          ? "Hoàn thành bài học!"
          : pct >= 40
            ? "Gần được rồi, thử lại nhé!"
            : "Ôn lại một chút rồi thử lại nhé!";

  return (
    <div className="space-y-4">
      <div className="bg-hero relative overflow-hidden rounded-3xl p-6 text-center text-white shadow-pop">
        <div className="bg-dots absolute inset-0 opacity-50" aria-hidden />
        <div className="relative flex flex-col items-center">
          <Ring
            value={pct}
            size={120}
            stroke={10}
            trackClass="stroke-white/15"
            barClass="stroke-lime"
          >
            <span className="text-3xl font-extrabold">{pct}%</span>
          </Ring>
          <Stars count={stars} className="mt-3 [&_svg]:size-7" />
          <h1 className="mt-3 text-2xl font-extrabold">{headline}</h1>
          <p className="text-sm text-white/75">
            {lesson.titleVi} · {correct}/{total} câu đúng
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Tile icon={<Zap className="size-5" />} label="XP" tone="bg-accent-soft text-navy">
          {saving ? <Loader2 className="size-5 animate-spin" /> : `+${result?.xp_gained ?? 0}`}
        </Tile>
        <Tile
          icon={<Flame className="size-5" />}
          label="Chuỗi ngày"
          tone="bg-destructive-soft text-streak"
        >
          {result?.streak ?? "–"}
        </Tile>
        <Tile
          icon={<Target className="size-5" />}
          label="Mẫu câu đã nhớ"
          tone="bg-success-soft text-success"
        >
          {result ? `+${result.newly_mastered}` : "–"}
        </Tile>
      </div>

      {error && (
        <div className="rounded-2xl bg-destructive-soft p-4 text-sm text-destructive">
          Chưa lưu được kết quả: {error}
          <Button size="sm" variant="outline" className="ml-2" onClick={onSaveRetry}>
            Thử lưu lại
          </Button>
        </div>
      )}

      {!passed && (
        <p className="rounded-2xl bg-accent-soft p-4 text-sm">
          Cần đạt từ <b>{PASS_PCT}%</b> để hoàn thành bài. Hãy xem lại phần mẫu câu và hội thoại rồi
          làm lại – bài tập sẽ được xáo trộn mới.
        </p>
      )}

      <div className="grid gap-2 sm:grid-cols-2">
        {passed && next ? (
          <Button size="xl" asChild className="sm:col-span-2">
            <Link to="/talk/$lessonId" params={{ lessonId: next.id }}>
              Bài tiếp: {next.titleVi} <ArrowRight />
            </Link>
          </Button>
        ) : null}
        <Button size="lg" variant={passed ? "outline" : "default"} onClick={onRetry}>
          <RotateCcw /> Làm lại
        </Button>
        <Button size="lg" variant="outline" asChild>
          <Link to="/learn/$trackId" params={{ trackId: track.id }}>
            <Map /> Về lộ trình
          </Link>
        </Button>
      </div>
    </div>
  );
}

function Tile({
  icon,
  label,
  tone,
  children,
}: {
  icon: ReactNode;
  label: string;
  tone: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-2xl border bg-card p-3 text-center shadow-card">
      <span
        className={cn("mx-auto inline-flex size-9 items-center justify-center rounded-xl", tone)}
      >
        {icon}
      </span>
      <p className="mt-1.5 text-xl font-extrabold">{children}</p>
      <p className="text-[11px] font-semibold text-muted-foreground">{label}</p>
    </div>
  );
}
