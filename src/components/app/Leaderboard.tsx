import { Crown, Flame, BookCheck, Target, CalendarDays } from "lucide-react";

import type { LeaderRow } from "@/lib/progress";
import { cn } from "@/lib/utils";

function fmtDate(d: string | null) {
  if (!d) return "Chưa học";
  const [y, m, day] = d.split("-");
  return `${day}/${m}/${y}`;
}

function RankBadge({ rank }: { rank: number }) {
  return (
    <span
      className={cn(
        "inline-flex size-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold",
        rank === 1
          ? "bg-amber-400/20 text-amber-600 dark:text-amber-300"
          : rank <= 3
            ? "bg-primary-soft text-primary"
            : "bg-secondary text-muted-foreground",
      )}
    >
      {rank === 1 ? <Crown className="size-3.5" /> : rank}
    </span>
  );
}

function MeTag() {
  return (
    <span className="ml-1.5 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold uppercase text-primary-foreground">
      Bạn
    </span>
  );
}

export function Leaderboard({ rows }: { rows: LeaderRow[] }) {
  if (!rows.length) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card/50 p-5 text-sm text-muted-foreground">
        Chưa có ai trên bảng xếp hạng.
      </div>
    );
  }
  return (
    <>
      {/* Phones: stacked rows */}
      <ul className="space-y-2 md:hidden">
        {rows.map((r, i) => (
          <li
            key={`${r.display_name}-${i}`}
            className={cn(
              "rounded-2xl border p-3.5 shadow-xs",
              r.is_me ? "border-primary/40 bg-primary-soft/50" : "border-border bg-card",
            )}
          >
            <div className="flex items-center gap-3">
              <RankBadge rank={i + 1} />
              <p className="min-w-0 flex-1 truncate text-sm font-bold text-foreground">
                {r.display_name}
                {r.is_me && <MeTag />}
              </p>
              <p className="shrink-0 font-mono text-sm font-extrabold text-primary">{r.xp} XP</p>
            </div>
            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 pl-10 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <BookCheck className="size-3.5" />
                {r.words_mastered} từ
              </span>
              <span className="inline-flex items-center gap-1">
                <Flame className="size-3.5 text-streak" />
                {r.streak} ngày
              </span>
              <span className="inline-flex items-center gap-1">
                <Target className="size-3.5" />
                {r.accuracy}%
              </span>
              <span className="inline-flex items-center gap-1">
                <CalendarDays className="size-3.5" />
                {fmtDate(r.last_study_date)}
              </span>
            </div>
          </li>
        ))}
      </ul>

      {/* Wider screens: crisp table */}
      <div className="hidden overflow-hidden rounded-2xl border border-border bg-card shadow-xs md:block">
        <table className="w-full text-sm">
          <thead className="border-b border-border bg-secondary/50 text-left text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-2.5">#</th>
              <th className="px-4 py-2.5">Người học</th>
              <th className="px-4 py-2.5 text-right">XP</th>
              <th className="px-4 py-2.5 text-right">Từ thuộc</th>
              <th className="px-4 py-2.5 text-right">Chuỗi</th>
              <th className="px-4 py-2.5 text-right">Chính xác</th>
              <th className="px-4 py-2.5 text-right">Gần nhất</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((r, i) => (
              <tr
                key={`${r.display_name}-${i}`}
                className={cn(
                  "transition-colors hover:bg-secondary/35",
                  r.is_me && "bg-primary-soft/50",
                )}
              >
                <td className="px-4 py-2.5">
                  <RankBadge rank={i + 1} />
                </td>
                <td className="max-w-44 truncate px-4 py-2.5 font-bold text-foreground">
                  {r.display_name}
                  {r.is_me && <MeTag />}
                </td>
                <td className="px-4 py-2.5 text-right font-mono font-bold text-primary">{r.xp}</td>
                <td className="px-4 py-2.5 text-right font-mono text-muted-foreground">
                  {r.words_mastered}
                </td>
                <td className="px-4 py-2.5 text-right font-mono text-muted-foreground">
                  {r.streak}d
                </td>
                <td className="px-4 py-2.5 text-right font-mono text-muted-foreground">
                  {r.accuracy}%
                </td>
                <td className="px-4 py-2.5 text-right text-xs text-muted-foreground">
                  {fmtDate(r.last_study_date)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
