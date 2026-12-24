import { useEffect, useRef, useState } from "react";
import { ChevronDown, History, ScrollText } from "lucide-react";

import type { SessionRow } from "@/lib/progress";
import { cn } from "@/lib/utils";

export interface MasteryPillar {
  label: string;
  value: string;
  pct: number;
  barClass: string;
}

interface Props {
  sessions: SessionRow[];
  modeLabels: Record<string, string>;
  mastery: MasteryPillar[];
}

export function ActivityScroll({ sessions, modeLabels, mastery }: Props) {
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const closeTimerRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const open = hovered || pinned;
  const latest = sessions[0];
  const latestPct =
    latest && latest.total > 0 ? Math.round((latest.correct / latest.total) * 100) : null;

  const scheduleClose = () => {
    if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => setHovered(false), 140);
  };

  const cancelClose = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setPinned(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPinned(false);
        setHovered(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => () => cancelClose(), []);

  return (
    <div
      ref={containerRef}
      className="relative mt-3 border-t border-border/70 pt-2.5"
      onMouseEnter={() => {
        cancelClose();
        if (window.matchMedia("(hover: hover)").matches) setHovered(true);
      }}
      onMouseLeave={scheduleClose}
    >
      {/* Full activity log and skill progress */}
      <button
        type="button"
        aria-expanded={open}
        onClick={() => {
          if (pinned) setHovered(false);
          setPinned(!pinned);
        }}
        className="group flex w-full items-center gap-2.5 rounded-xl py-1 text-left"
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
          <ScrollText className="size-[18px]" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-black group-hover:text-primary">
            Nhật ký hoạt động
          </span>
          <span className="block truncate text-xs font-semibold text-muted-foreground">
            {latest
              ? `${modeLabels[latest.mode] ?? latest.mode} · ${latest.label}`
              : "Chưa có buổi học nào"}
          </span>
        </span>
        {latest && (
          <span className="shrink-0 text-right text-xs font-bold text-primary">
            {latestPct !== null && <span className="block text-foreground">{latestPct}%</span>}+
            {latest.xp} XP
          </span>
        )}
        <ChevronDown
          className={cn("size-4 text-muted-foreground transition-transform", open && "rotate-180")}
        />
      </button>

      {/* Unrolling Parchment Scroll Panel (Overlay, zero layout shift) */}
      <div
        className={cn(
          "absolute inset-x-0 top-[calc(100%+8px)] z-30 origin-top overflow-hidden rounded-3xl border-2 border-[#dfc3a4] bg-gradient-to-b from-[#fff9f0] via-card to-[#fff6ea] shadow-pop transition-all duration-300 ease-out dark:border-[#5a4131] dark:from-[#2d221b] dark:via-card dark:to-[#241b15]",
          open
            ? "pointer-events-auto max-h-[440px] translate-y-0 scale-y-100 opacity-100"
            : "pointer-events-none max-h-0 -translate-y-2 scale-y-95 opacity-0",
        )}
        aria-hidden={!open}
        inert={!open}
      >
        <div className="max-h-[420px] space-y-4 overflow-y-auto p-4 sm:p-5">
          {/* Rolled top edge inside panel */}
          <div className="flex items-center justify-between gap-2 border-b border-border/70 pb-2.5">
            <p className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-primary">
              <History className="size-3.5" /> Tiến độ &amp; nhật ký
            </p>
            <button
              type="button"
              onClick={() => {
                setPinned(false);
                setHovered(false);
              }}
              className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-bold text-muted-foreground hover:text-foreground"
            >
              Thu gọn
            </button>
          </div>

          {/* Compact 4-pillar mastery strip */}
          <div className="grid grid-cols-2 gap-2">
            {mastery.map((m) => (
              <div
                key={m.label}
                className="rounded-xl border border-border/70 bg-background/85 px-2.5 py-2"
              >
                <div className="flex items-center justify-between gap-1 text-[10px]">
                  <span className="truncate font-semibold text-muted-foreground">{m.label}</span>
                  <span className="shrink-0 font-mono font-bold text-foreground">{m.value}</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn("h-full rounded-full transition-all", m.barClass)}
                    style={{ width: `${Math.max(m.pct, m.pct > 0 ? 5 : 0)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Recent sessions timeline */}
          {sessions.length > 0 ? (
            <SessionList sessions={sessions.slice(0, 8)} modeLabels={modeLabels} />
          ) : (
            <p className="rounded-2xl border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
              Buổi học đầu tiên của bạn sẽ xuất hiện ở đây.
            </p>
          )}
        </div>

        {/* Decorative bottom scroll dowel */}
        <span
          aria-hidden
          className="block h-1.5 w-full bg-gradient-to-r from-[#b87b4a]/30 via-[#d99b66]/65 to-[#b87b4a]/30"
        />
      </div>
    </div>
  );
}

export function SessionList({ sessions, modeLabels }: Pick<Props, "sessions" | "modeLabels">) {
  return (
    <ul className="space-y-1.5">
      {sessions.map((s) => (
        <li
          key={s.id}
          className="flex items-center gap-3 rounded-2xl border border-border/60 bg-background/75 px-3 py-2"
        >
          <span
            className="size-2 shrink-0 rounded-full bg-primary shadow-[0_0_8px_rgba(188,73,13,0.45)]"
            aria-hidden
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-extrabold text-foreground">
              {modeLabels[s.mode] ?? s.mode}
            </p>
            <p className="text-[11px] leading-snug text-muted-foreground">
              {s.label} ·{" "}
              {new Date(s.created_at).toLocaleString("vi-VN", {
                timeZone: "Asia/Ho_Chi_Minh",
                dateStyle: "short",
                timeStyle: "short",
              })}
            </p>
          </div>
          <div className="shrink-0 text-right font-mono">
            <p className="text-xs font-black text-foreground">
              {s.total ? Math.round((s.correct / s.total) * 100) : 0}%
            </p>
            <p className="text-[10px] font-bold text-primary">+{s.xp} XP</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
