import { useState } from "react";
import { Check, Flame, TrendingUp, X } from "lucide-react";

import type { SessionRow } from "@/lib/progress";
import { Ring } from "@/components/learn/bits";
import { cn } from "@/lib/utils";
import { ActivityScroll, SessionList, type MasteryPillar } from "./ActivityScroll";

export interface WeeklyDayPoint {
  date: string;
  label: string;
  xp: number;
  isToday: boolean;
  sessions: SessionRow[];
}

interface Props {
  weeklyDays: WeeklyDayPoint[];
  goal: number;
  activeDays7: number;
  weeklyXp: number;
  bestStreak: number;
  sessions: SessionRow[];
  modeLabels: Record<string, string>;
  mastery: MasteryPillar[];
}

export function TopPulseBar({
  weeklyDays,
  goal,
  activeDays7,
  weeklyXp,
  bestStreak,
  sessions,
  modeLabels,
  mastery,
}: Props) {
  const [date, setDate] = useState<string | null>(null);
  const selected = weeklyDays.find((d) => d.date === date);
  return (
    <section
      className="garden-panel garden-week flex flex-col justify-between"
      onKeyDown={(e) => {
        if (e.key === "Escape") setDate(null);
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <h2 className="inline-flex items-center gap-2 text-lg font-black">
          <TrendingUp className="size-5 text-primary" />
          Nhịp học 7 ngày
        </h2>
        <span className="text-sm font-extrabold text-primary">+{weeklyXp} XP</span>
      </div>
      <div className="mt-1 flex flex-wrap justify-between gap-1 text-xs font-semibold text-muted-foreground">
        <span>Đã học {activeDays7}/7 ngày</span>
        {bestStreak > 0 && (
          <span className="inline-flex items-center gap-1">
            <Flame className="size-3.5 text-streak" />
            Kỷ lục {bestStreak} ngày
          </span>
        )}
      </div>
      <div className="my-auto flex justify-between gap-1 pt-4 pb-1">
        {weeklyDays.map((d) => {
          const pct = Math.min(100, (d.xp / Math.max(1, goal)) * 100);
          const hitGoal = d.xp >= goal;
          const label = d.date.split("-").reverse().join("/");
          return (
            <button
              type="button"
              key={d.date}
              className={cn("garden-day", d.isToday && "is-today")}
              title={`${label} · ${d.xp}/${goal} XP`}
              aria-pressed={date === d.date}
              aria-label={`Nhật ký ngày ${label}, ${d.xp} XP`}
              aria-current={d.isToday ? "date" : undefined}
              onClick={() => setDate(date === d.date ? null : d.date)}
            >
              <span className="text-[11px] font-extrabold">{d.isToday ? "Nay" : d.label}</span>
              <Ring
                size={32}
                stroke={3}
                value={pct}
                trackClass={d.isToday ? "stroke-primary/30" : "stroke-border/60"}
                barClass={hitGoal ? "stroke-success" : "stroke-primary"}
              >
                {hitGoal ? (
                  <Check className="size-4 text-success" strokeWidth={3} />
                ) : d.xp > 0 ? (
                  <span className="text-[10px] font-extrabold">{d.xp}</span>
                ) : (
                  <span className="size-1.5 rounded-full bg-current opacity-50" />
                )}
              </Ring>
            </button>
          );
        })}
      </div>
      {selected ? (
        <div className="mt-3 border-t border-border pt-2">
          <div className="flex items-center justify-between gap-1 text-sm font-extrabold">
            <p aria-live="polite">
              Ngày {selected.date.split("-").reverse().join("/")} · {selected.xp} XP
            </p>
            <button
              type="button"
              aria-label="Đóng nhật ký ngày"
              className="grid size-8 place-items-center rounded-full hover:bg-secondary"
              onClick={() => setDate(null)}
            >
              <X className="size-4" />
            </button>
          </div>
          {selected.sessions.length ? (
            <div key={selected.date} className="mt-1 max-h-48 overflow-y-auto">
              <SessionList sessions={selected.sessions} modeLabels={modeLabels} />
            </div>
          ) : (
            <p className="pb-1 text-xs text-muted-foreground">Chưa có buổi học trong ngày này.</p>
          )}
        </div>
      ) : (
        <ActivityScroll sessions={sessions} modeLabels={modeLabels} mastery={mastery} />
      )}
    </section>
  );
}
