import { Flame, TrendingUp } from "lucide-react";

import type { SessionRow } from "@/lib/progress";
import { cn } from "@/lib/utils";
import { ActivityScroll, type MasteryPillar } from "./ActivityScroll";

export interface WeeklyDayPoint {
  date: string;
  label: string;
  xp: number;
  isToday: boolean;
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

/**
 * Compact top Dashboard strip pairing sleek 7-day capsule rhythm bars (left)
 * with the interactive unrolling Activity Scroll log (right).
 */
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
  return (
    <section className="grid items-stretch gap-4 xl:grid-cols-12">
      {/* Left: Sleek 7-Day Capsule Rhythm Bars */}
      <div className="flex flex-col justify-between rounded-3xl border border-border bg-card px-5 py-4 shadow-card xl:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex size-7 items-center justify-center rounded-lg bg-primary-soft text-primary">
              <TrendingUp className="size-4" />
            </span>
            <h2 className="font-display text-sm font-black text-foreground">Nhịp học 7 ngày</h2>
            <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-bold text-foreground">
              {activeDays7}/7 ngày
            </span>
            <span className="text-xs font-extrabold text-primary">+{weeklyXp} XP</span>
          </div>

          {bestStreak > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-0.5 font-mono text-[11px] font-bold text-primary">
              <Flame className="size-3 text-streak" /> Kỷ lục {bestStreak} ngày
            </span>
          )}
        </div>

        <div className="mt-3 grid grid-cols-7 gap-2 sm:gap-3">
          {weeklyDays.map((d) => {
            const pct =
              d.xp > 0 ? Math.max(20, Math.min(100, Math.round((d.xp / Math.max(1, goal)) * 100))) : 0;
            const hitGoal = d.xp >= goal;
            return (
              <div
                key={d.date}
                title={`${d.isToday ? "Hôm nay" : d.label}: ${d.xp}/${goal} XP`}
                className="group flex flex-col items-center gap-1.5"
              >
                <div className="relative flex h-12 w-full max-w-12 items-end justify-center overflow-hidden rounded-full bg-secondary/80 p-1 transition-transform group-hover:scale-105">
                  {pct > 0 ? (
                    <div
                      className={cn(
                        "w-full rounded-full transition-all duration-300",
                        hitGoal
                          ? "bg-gradient-to-t from-emerald-600 to-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.35)]"
                          : "bg-gradient-to-t from-primary to-amber-400",
                      )}
                      style={{ height: `${pct}%` }}
                    />
                  ) : (
                    <span className="mb-1 size-1.5 rounded-full bg-border" />
                  )}
                </div>
                <span
                  className={cn(
                    "font-mono text-[10px] font-extrabold leading-none",
                    d.isToday
                      ? "rounded-full bg-primary px-1.5 py-0.5 text-primary-foreground"
                      : "text-muted-foreground",
                  )}
                >
                  {d.isToday ? "Nay" : d.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right: Interactive Unrolling Activity Scroll */}
      <div className="xl:col-span-5">
        <ActivityScroll sessions={sessions} modeLabels={modeLabels} mastery={mastery} />
      </div>
    </section>
  );
}
