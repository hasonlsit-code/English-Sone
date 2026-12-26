import type { ReactNode } from "react";
import {
  AudioWaveform,
  Briefcase,
  Cpu,
  GraduationCap,
  HeartPulse,
  Landmark,
  MessagesSquare,
  Plane,
  ShoppingBag,
  Star,
  Utensils,
  type LucideIcon,
} from "lucide-react";

import type { Track } from "@/data/curriculum";
import { cn } from "@/lib/utils";
import { LEVEL_WORDS } from "./course-order";

const ICONS: Record<Track["icon"], LucideIcon> = {
  AudioWaveform,
  MessagesSquare,
  GraduationCap,
  Landmark,
  Cpu,
  Plane,
  Briefcase,
  HeartPulse,
  ShoppingBag,
  Utensils,
};

/** Harmonized track palette. */
export const TRACK_TONE: Record<string, { bg: string; fg: string; soft: string; ring: string }> = {
  pronunciation: {
    bg: "bg-[#ff5a36]",
    fg: "text-accent",
    soft: "bg-accent-soft",
    ring: "stroke-[#ff5a36]",
  },
  core: {
    bg: "bg-primary text-primary-foreground",
    fg: "text-primary",
    soft: "bg-primary-soft",
    ring: "stroke-primary",
  },
  ielts: {
    bg: "bg-lv-b2 dark:text-ink",
    fg: "text-lv-b2",
    soft: "bg-lv-b2-soft",
    ring: "stroke-lv-b2",
  },
  banking: {
    bg: "bg-[#059669]",
    fg: "text-success",
    soft: "bg-success-soft",
    ring: "stroke-[#059669]",
  },
  tech: {
    bg: "bg-lv-a2 dark:text-ink",
    fg: "text-lv-a2",
    soft: "bg-lv-a2-soft",
    ring: "stroke-lv-a2",
  },
  travel: {
    bg: "bg-[#d97706]",
    fg: "text-lv-a2",
    soft: "bg-amber-500/12",
    ring: "stroke-[#d97706]",
  },
  office: {
    bg: "bg-ink",
    fg: "text-ink dark:text-stone-300",
    soft: "bg-stone-500/12",
    ring: "stroke-ink",
  },
  health: {
    bg: "bg-[#0d9488]",
    fg: "text-[#0f766e] dark:text-[#5eead4]",
    soft: "bg-[#0d9488]/12",
    ring: "stroke-[#0d9488]",
  },
  sales: {
    bg: "bg-[#e11d48]",
    fg: "text-[#be123c] dark:text-[#fda4af]",
    soft: "bg-[#e11d48]/12",
    ring: "stroke-[#e11d48]",
  },
  fnb: {
    bg: "bg-[#ea580c]",
    fg: "text-[#c2410c] dark:text-[#fdba74]",
    soft: "bg-[#ea580c]/12",
    ring: "stroke-[#ea580c]",
  },
};
const DEFAULT_TONE = {
  bg: "bg-muted-foreground",
  fg: "text-muted-foreground",
  soft: "bg-muted",
  ring: "stroke-muted-foreground",
};

export function toneOf(trackId: string) {
  return TRACK_TONE[trackId] ?? DEFAULT_TONE;
}

export function TrackIcon({
  track,
  className,
  size = "md",
}: {
  track: Track;
  className?: string;
  size?: "xs" | "sm" | "md" | "lg";
}) {
  const Icon = ICONS[track.icon];
  const tone = toneOf(track.id);
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center text-white shadow-xs",
        track.status === "soon" ? "bg-muted-foreground/40" : tone.bg,
        size === "xs" && "size-6 rounded-lg",
        size === "sm" && "size-9 rounded-xl",
        size === "md" && "size-11 rounded-xl",
        size === "lg" && "size-13 rounded-2xl",
        className,
      )}
    >
      <Icon
        className={cn(
          size === "xs"
            ? "size-3.5"
            : size === "sm"
              ? "size-4"
              : size === "md"
                ? "size-5"
                : "size-6",
        )}
      />
    </span>
  );
}

export function Stars({ count, className }: { count: number; className?: string }) {
  return (
    <span className={cn("inline-flex gap-0.5", className)} aria-label={`${count}/3 sao`}>
      {[1, 2, 3].map((i) => (
        <Star
          key={i}
          className={cn(
            "size-3.5",
            i <= count ? "fill-amber-400 text-amber-400" : "text-muted-foreground/25",
          )}
        />
      ))}
    </span>
  );
}

/** Circular progress (0–100). */
export function Ring({
  value,
  size = 56,
  stroke = 6,
  className,
  trackClass = "stroke-muted",
  barClass = "stroke-primary",
  children,
}: {
  value: number;
  size?: number;
  stroke?: number;
  className?: string;
  trackClass?: string;
  barClass?: string;
  children?: ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, value));
  return (
    <span
      className={cn("relative inline-flex shrink-0 items-center justify-center", className)}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          className={trackClass}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - v / 100)}
          className={cn("transition-[stroke-dashoffset] duration-700", barClass)}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center">{children}</span>
    </span>
  );
}

export function LevelPill({ level, className }: { level: string; className?: string }) {
  return (
    <span
      title={LEVEL_WORDS[level]}
      className={cn(
        "inline-flex items-center rounded-md border border-border bg-secondary px-2 py-0.5 text-xs font-bold text-foreground",
        className,
      )}
    >
      {level}
    </span>
  );
}

/** Avatar initials for a speaker name: "Nhân viên" → "NV", "Bạn" → "B". */
export function speakerInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}
