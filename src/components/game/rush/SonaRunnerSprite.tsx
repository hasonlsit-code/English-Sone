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
      ? "size-12 sm:size-14"
      : size === "lg"
        ? "size-20 sm:size-24"
        : "size-16 sm:size-[72px]";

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

      {/* Hoverboard Deck + Thruster Plume */}
      <div aria-hidden className="relative -mt-1.5 flex flex-col items-center">
        <span
          className={cn(
            "h-2 rounded-full transition-all",
            size === "sm" ? "w-11" : size === "lg" ? "w-20" : "w-14",
            boost
              ? "bg-gradient-to-r from-[#FACC15] via-white to-[#FF6B3D] shadow-[0_0_16px_rgba(250,204,21,0.85)]"
              : "bg-gradient-to-r from-tangerine via-honey to-tangerine shadow-[0_0_12px_rgba(255,171,115,0.6)]",
          )}
        />
        <span
          className={cn(
            "mt-0.5 rounded-full blur-[1px] transition-all",
            boost ? "h-3.5 w-8 bg-[#FACC15]/80" : "h-2 w-6 bg-peach/65",
          )}
        />
      </div>
    </div>
  );
}
