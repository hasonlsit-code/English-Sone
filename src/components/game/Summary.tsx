import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  Trophy,
  Target,
  Zap,
  BookCheck,
  Flame,
  Check,
  X,
  Loader2,
  ArrowRight,
  RotateCcw,
  Home,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import type { SessionResult } from "@/lib/progress";
import type { Word } from "@/lib/vocab";
import { cn } from "@/lib/utils";

interface SummaryProps {
  title: string;
  subtitle?: string | undefined;
  correct: number;
  total: number;
  result: SessionResult | null | undefined;
  saving: boolean;
  error: string | null | undefined;
  wordResults: { word: Word; correct: boolean }[];
  onNext?: (() => void) | undefined;
  nextLabel?: string | undefined;
  onRetry?: (() => void) | undefined;
  onSaveRetry?: (() => void) | undefined;
  extra?: ReactNode;
}

function Stat({
  icon,
  label,
  value,
  tone,
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  tone: string;
}) {
  return (
    <div className="rounded-2xl border bg-card p-4 shadow-card">
      <div className={cn("mb-2 inline-flex size-9 items-center justify-center rounded-xl", tone)}>
        {icon}
      </div>
      <p className="text-2xl font-extrabold text-foreground">{value}</p>
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
    </div>
  );
}

export function Summary({
  title,
  subtitle,
  correct,
  total,
  result,
  saving,
  error,
  wordResults,
  onNext,
  nextLabel,
  onRetry,
  onSaveRetry,
  extra,
}: SummaryProps) {
  const accuracy = total ? Math.round((correct / total) * 100) : 0;
  const learnedNow = wordResults.filter((w) => w.correct).length;
  const headline =
    accuracy >= 90
      ? "Xuất sắc!"
      : accuracy >= 70
        ? "Làm tốt lắm!"
        : accuracy >= 50
          ? "Cố lên nhé!"
          : "Ôn lại thêm một chút nhé!";

  return (
    <div className="space-y-4">
      <div className="bg-hero overflow-hidden rounded-3xl p-6 text-white shadow-pop">
        <Trophy className="size-10 text-honey" />
        <h2 className="mt-2 text-2xl font-extrabold">{headline}</h2>
        <p className="text-sm opacity-90">{title}</p>
        {subtitle && <p className="text-xs opacity-75">{subtitle}</p>}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Stat
          icon={<Target className="size-5" />}
          label="Độ chính xác"
          value={`${accuracy}%`}
          tone="bg-primary-soft text-primary"
        />
        <Stat
          icon={<Zap className="size-5" />}
          label="XP nhận được"
          value={
            saving ? <Loader2 className="size-6 animate-spin" /> : `+${result?.xp_gained ?? 0}`
          }
          tone="bg-accent-soft text-accent-foreground"
        />
        <Stat
          icon={<BookCheck className="size-5" />}
          label={wordResults.length ? "Từ thuộc bài này" : "Câu đúng"}
          value={wordResults.length ? `${learnedNow}/${wordResults.length}` : `${correct}/${total}`}
          tone="bg-success-soft text-success"
        />
        <Stat
          icon={<Flame className="size-5" />}
          label="Chuỗi ngày học"
          value={
            saving ? <Loader2 className="size-6 animate-spin" /> : `${result?.streak ?? 0} ngày`
          }
          tone="bg-destructive-soft text-streak"
        />
      </div>

      {result && (
        <p className="rounded-2xl bg-muted p-3 text-center text-sm text-muted-foreground">
          Cấp độ <b className="text-foreground">{result.level}</b> · Tổng{" "}
          <b className="text-foreground">{result.total_xp} XP</b> · Đã thuộc{" "}
          <b className="text-foreground">{result.total_mastered}</b> từ
          {result.newly_mastered > 0 && <> (+{result.newly_mastered} từ mới thuộc)</>}
        </p>
      )}
      {error && (
        <div className="rounded-2xl border border-destructive/40 bg-destructive-soft p-3 text-sm text-foreground">
          Chưa lưu được kết quả: {error}
          {onSaveRetry && (
            <Button size="sm" variant="outline" className="ml-2" onClick={onSaveRetry}>
              Thử lưu lại
            </Button>
          )}
        </div>
      )}

      {extra}

      {wordResults.length > 0 && (
        <div className="rounded-2xl border bg-card p-4 shadow-card">
          <p className="mb-2 text-sm font-bold text-foreground">Kết quả từng từ</p>
          <ul className="divide-y">
            {wordResults.map(({ word, correct: ok }) => (
              <li key={word.id} className="flex items-center gap-3 py-2">
                <span
                  className={cn(
                    "inline-flex size-6 shrink-0 items-center justify-center rounded-full",
                    ok ? "bg-success-soft text-success" : "bg-destructive-soft text-destructive",
                  )}
                >
                  {ok ? <Check className="size-4" /> : <X className="size-4" />}
                </span>
                <span className="min-w-0 flex-1 break-words">
                  <b className="text-foreground">{word.w}</b>{" "}
                  <span className="text-sm text-muted-foreground">– {word.vi}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-2 sm:grid-cols-3">
        {onNext && (
          <Button size="lg" onClick={onNext} className="sm:order-3">
            {nextLabel ?? "Bài tiếp theo"} <ArrowRight />
          </Button>
        )}
        {onRetry && (
          <Button size="lg" variant="outline" onClick={onRetry} className="sm:order-2">
            <RotateCcw /> Học lại
          </Button>
        )}
        <Button size="lg" variant="ghost" asChild className="sm:order-1">
          <Link to="/">
            <Home /> Trang chủ
          </Link>
        </Button>
      </div>
    </div>
  );
}
