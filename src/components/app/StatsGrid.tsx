import type { ReactNode } from "react";
import { Zap, Flame, BookCheck, Target } from "lucide-react";

import { cn } from "@/lib/utils";

function Tile({ icon, label, value, sub, tone }: { icon: ReactNode; label: string; value: ReactNode; sub?: ReactNode; tone: string }) {
  return (
    <div className="min-w-0 rounded-2xl border bg-card p-4 shadow-card">
      <div className="flex items-center gap-2">
        <span className={cn("inline-flex size-8 shrink-0 items-center justify-center rounded-lg", tone)}>{icon}</span>
        <span className="truncate text-xs font-semibold text-muted-foreground">{label}</span>
      </div>
      <p className="mt-2 truncate text-2xl font-extrabold text-foreground">{value}</p>
      {sub && <div className="mt-0.5 truncate text-xs text-muted-foreground">{sub}</div>}
    </div>
  );
}

/** 2×2 on phones, 4 across on wider screens. */
export function StatsGrid({
  xp,
  level,
  streak,
  mastered,
  accuracy,
}: {
  xp: number;
  level: number;
  streak: number;
  mastered: number;
  accuracy: number;
}) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <Tile icon={<Zap className="size-4" />} label="Kinh nghiệm" value={`${xp} XP`} sub={`Cấp độ ${level}`} tone="bg-accent-soft text-accent-foreground" />
      <Tile icon={<Flame className="size-4" />} label="Chuỗi ngày" value={`${streak} ngày`} sub="Học mỗi ngày để giữ chuỗi" tone="bg-destructive-soft text-streak" />
      <Tile icon={<BookCheck className="size-4" />} label="Từ đã thuộc" value={mastered} sub="trên 3000 từ" tone="bg-success-soft text-success" />
      <Tile icon={<Target className="size-4" />} label="Độ chính xác" value={`${accuracy}%`} sub="Tất cả bài đã làm" tone="bg-primary-soft text-primary" />
    </div>
  );
}
