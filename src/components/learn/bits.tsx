import type { ReactNode } from "react";
import {
  Briefcase,
  Cpu,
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

const ICONS: Record<Track["icon"], LucideIcon> = {
  MessagesSquare,
  Landmark,
  Cpu,
  Plane,
  Briefcase,
  HeartPulse,
  ShoppingBag,
  Utensils,
};

/** Per-track accent, so each domain is recognizable in lists and maps. */
export const TRACK_TONE: Record<string, { bg: string; fg: string; soft: string; ring: string }> = {
  core: { bg: "bg-primary", fg: "text-primary", soft: "bg-primary-soft", ring: "stroke-primary" },
  banking: { bg: "bg-navy-2", fg: "text-navy-2", soft: "bg-secondary", ring: "stroke-navy-2" },
  tech: {
    bg: "bg-[#0e8fb3]",
    fg: "text-[#0e8fb3]",
    soft: "bg-lv-a2-soft",
    ring: "stroke-[#0e8fb3]",
  },
  travel: {
    bg: "bg-[#1f9d62]",
    fg: "text-[#1f9d62]",
    soft: "bg-success-soft",
    ring: "stroke-[#1f9d62]",
  },
  office: {
    bg: "bg-[#9b3fd8]",
    fg: "text-[#9b3fd8]",
    soft: "bg-lv-b2-soft",
    ring: "stroke-[#9b3fd8]",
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
        "inline-flex shrink-0 items-center justify-center text-white",
        track.status === "soon" ? "bg-muted-foreground/40" : tone.bg,
        size === "xs" && "size-6 rounded-lg",
        size === "sm" && "size-9 rounded-xl",
        size === "md" && "size-12 rounded-2xl",
        size === "lg" && "size-16 rounded-3xl",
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
                ? "size-6"
                : "size-8",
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
            i <= count ? "fill-[#f5b301] text-[#f5b301]" : "text-muted-foreground/30",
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
      className={cn(
        "inline-flex items-center rounded-full bg-navy px-2 py-0.5 text-[10px] font-bold tracking-wide text-white",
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
