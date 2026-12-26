import type { PathPosition } from "@/lib/paths";
import { cn } from "@/lib/utils";

/** All stages of a path on one line, each filled as far as it has been learned. */
export function StageStrip({ position }: { position: PathPosition }) {
  return (
    <ol className="flex gap-2.5" aria-label={`Các chặng của ${position.path.title}`}>
      {position.stages.map((s) => {
        const here = s === position.current;
        return (
          <li key={s.stage.id} className="min-w-0 flex-1">
            <span
              className={cn(
                "block h-3 overflow-hidden rounded-full bg-foreground/12",
                here && "ring-2 ring-primary ring-offset-2 ring-offset-card",
              )}
            >
              <span
                className={cn("block h-full rounded-full", here ? "bg-primary" : "bg-success")}
                style={{ width: `${s.total ? (s.done / s.total) * 100 : 0}%` }}
              />
            </span>
            <span
              className={cn(
                "mt-1.5 block truncate text-xs font-bold",
                here ? "text-primary" : "text-muted-foreground",
              )}
            >
              {s.stage.label}
              <span className="sr-only">
                : {s.stage.title}, {s.done}/{s.total} bài{here && ", bạn đang ở đây"}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
