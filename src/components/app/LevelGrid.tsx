import type { ReactNode } from "react";

import { GROUP_NOTE, LEVELS, LEVEL_INFO, type Level } from "@/lib/vocab";
import { cn } from "@/lib/utils";

export const LEVEL_TONE: Record<Level, { bg: string; text: string; bar: string; border: string }> =
  {
    A1: { bg: "bg-lv-a1-soft", text: "text-lv-a1", bar: "bg-lv-a1", border: "border-lv-a1" },
    A2: { bg: "bg-lv-a2-soft", text: "text-lv-a2", bar: "bg-lv-a2", border: "border-lv-a2" },
    B1: { bg: "bg-lv-b1-soft", text: "text-lv-b1", bar: "bg-lv-b1", border: "border-lv-b1" },
    B2: { bg: "bg-lv-b2-soft", text: "text-lv-b2", bar: "bg-lv-b2", border: "border-lv-b2" },
  };

/** The four word groups, always a 2×2 grid. */
export function LevelGrid({
  mastered,
  selected,
  onPick,
  renderFooter,
}: {
  mastered?: Partial<Record<Level, number>> | undefined;
  selected?: Level | null | undefined;
  onPick: (lv: Level) => void;
  renderFooter?: ((lv: Level) => ReactNode) | undefined;
}) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <p className="col-span-2 text-sm text-muted-foreground">{GROUP_NOTE}</p>
      {LEVELS.map((lv) => {
        const info = LEVEL_INFO[lv];
        const tone = LEVEL_TONE[lv];
        const m = mastered?.[lv] ?? 0;
        const pct = Math.round((m / info.count) * 100);
        return (
          <button
            key={lv}
            type="button"
            onClick={() => onPick(lv)}
            className={cn(
              "min-w-0 rounded-2xl border-2 p-4 text-left shadow-press transition-all hover:-translate-y-0.5",
              tone.bg,
              selected === lv ? tone.border : "border-transparent",
            )}
          >
            <p className={cn("text-2xl font-black", tone.text)}>{info.name}</p>
            <p className="mt-1 text-sm font-bold text-foreground">{info.desc}</p>
            <p className="text-xs font-semibold text-muted-foreground">{info.count} từ</p>
            {mastered && (
              <>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-card">
                  <div
                    className={cn("h-full rounded-full", tone.bar)}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Đã thuộc {m}/{info.count}
                </p>
              </>
            )}
            {renderFooter?.(lv)}
          </button>
        );
      })}
    </div>
  );
}
