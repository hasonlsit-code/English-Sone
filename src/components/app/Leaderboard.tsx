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
        "inline-flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-black",
        rank === 1 ? "bg-accent text-accent-foreground" : rank <= 3 ? "bg-accent-soft text-accent-foreground" : "bg-muted text-muted-foreground",
      )}
    >
      {rank === 1 ? <Crown className="size-4" /> : rank}
    </span>
  );
}

function MeTag() {
  return <span className="ml-1.5 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold uppercase text-primary-foreground">Bạn</span>;
}

export function Leaderboard({ rows }: { rows: LeaderRow[] }) {
  if (!rows.length) return <p className="text-sm text-muted-foreground">Chưa có ai trên bảng xếp hạng.</p>;
  return (
    <>
      {/* Phones: stacked rows, no horizontal scroll */}
      <ul className="space-y-2 md:hidden">
        {rows.map((r, i) => (
          <li
            key={`${r.display_name}-${i}`}
            className={cn("rounded-2xl border p-3", r.is_me ? "border-primary bg-primary-soft" : "bg-card")}
          >
            <div className="flex items-center gap-3">
              <RankBadge rank={i + 1} />
              <p className="min-w-0 flex-1 truncate font-bold text-foreground">
                {r.display_name}
                {r.is_me && <MeTag />}
              </p>
              <p className="shrink-0 font-extrabold text-foreground">{r.xp} XP</p>
            </div>
            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 pl-11 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1"><BookCheck className="size-3.5" />{r.words_mastered} từ</span>
              <span className="inline-flex items-center gap-1"><Flame className="size-3.5" />{r.streak} ngày</span>
              <span className="inline-flex items-center gap-1"><Target className="size-3.5" />{r.accuracy}%</span>
              <span className="inline-flex items-center gap-1"><CalendarDays className="size-3.5" />{fmtDate(r.last_study_date)}</span>
            </div>
          </li>
        ))}
      </ul>
      {/* Wider screens: table */}
      <div className="hidden overflow-hidden rounded-2xl border bg-card md:block">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-3 py-2">#</th>
              <th className="px-3 py-2">Tên</th>
              <th className="px-3 py-2 text-right">XP</th>
              <th className="px-3 py-2 text-right">Từ thuộc</th>
              <th className="px-3 py-2 text-right">Chuỗi</th>
              <th className="px-3 py-2 text-right">Chính xác</th>
              <th className="px-3 py-2 text-right">Học gần nhất</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={`${r.display_name}-${i}`} className={cn("border-t", r.is_me && "bg-primary-soft")}>
                <td className="px-3 py-2"><RankBadge rank={i + 1} /></td>
                <td className="max-w-48 truncate px-3 py-2 font-bold text-foreground">
                  {r.display_name}
                  {r.is_me && <MeTag />}
                </td>
                <td className="px-3 py-2 text-right font-extrabold">{r.xp}</td>
                <td className="px-3 py-2 text-right">{r.words_mastered}</td>
                <td className="px-3 py-2 text-right">{r.streak} ngày</td>
                <td className="px-3 py-2 text-right">{r.accuracy}%</td>
                <td className="px-3 py-2 text-right">{fmtDate(r.last_study_date)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
