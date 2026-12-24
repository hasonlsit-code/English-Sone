import { SonaAvatar } from "@/components/chat/SonaAvatar";
import type { SonaMood } from "@/lib/sona-expression";
import { cn } from "@/lib/utils";

interface Props {
  mood: SonaMood;
  /** Lean angle in degrees (negative = left, positive = right). */
  leanDeg?: number;
  /** Live audio/mic level (0..1) to expand charge aura. */
  level?: number;
  /** Extra glow state during Fever or Boost Dash. */
  boost?: boolean;
  /** Recoil visual state on hit/miss. */
  recoil?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string | undefined;
}

/**
 * Interactive Sona avatar riding a glowing hoverboard thruster.
 * Driven purely by GPU transforms (`translate3d`, `rotate`, `scale`).
 */
export function SonaRunnerSprite({
  mood,
  leanDeg = 0,
  level = 0,
  boost = false,
  recoil = false,
  size = "md",
  className,
}: Props) {
  const dim =
    size === "sm"
      ? "size-10 sm:size-11"
      : size === "lg"
        ? "size-20 sm:size-24"
        : "size-[54px] sm:size-16";

  const auraScale = 1 + Math.min(1, level) * 0.45 + (boost ? 0.14 : 0);

  return (
    <div
      className={cn(
        "relative inline-flex select-none flex-col items-center motion-safe:transition-transform motion-safe:duration-200",
        className,
      )}
      style={{
        transform: `rotate(${leanDeg}deg) ${recoil ? "translateY(8px) scale(0.92)" : boost ? "scale(1.07)" : "scale(1)"}`,
      }}
    >
      {/* Dynamic Charge Aura */}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-[-10%] rounded-full transition-opacity duration-150",
          level > 0.08 || boost
            ? "bg-gradient-to-tr from-tangerine/35 via-honey/35 to-cyan-300/20 opacity-100 blur-md"
            : "opacity-0",
        )}
        style={{ transform: `scale(${auraScale})` }}
      />

      {/* Floating Avatar */}
      <div className={cn("animate-rush-hover relative", dim)}>
        <SonaAvatar
          mood={mood}
          className={cn(
            "size-full shadow-lg ring-2 transition-shadow",
            boost
              ? "ring-[#FACC15] shadow-[0_0_24px_rgba(250,204,21,0.55)]"
              : recoil
                ? "ring-destructive shadow-[0_0_20px_rgba(220,38,38,0.5)]"
                : "ring-peach",
          )}
        />
      </div>

      <img
        src="/rush/ship.svg"
        alt=""
        draggable={false}
        className={cn(
          "pointer-events-none relative -mt-[26%] h-auto max-w-none drop-shadow-[0_3px_9px_#7264fd75]",
          size === "sm" ? "w-[72px]" : size === "lg" ? "w-36" : "w-[108px] sm:w-[128px]",
        )}
      />
    </div>
  );
}
