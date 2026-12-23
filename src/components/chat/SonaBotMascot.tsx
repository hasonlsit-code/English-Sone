import type { SonaMood } from "@/lib/sona-expression";
import { cn } from "@/lib/utils";
import { SonaAvatar } from "./SonaAvatar";

interface Props {
  mood: SonaMood;
  level?: number;
  characters?: number;
  size?: "md" | "lg";
  onClick?: () => void;
  className?: string;
}

export function SonaBotMascot({
  mood,
  level = 0,
  characters = 0,
  size = "lg",
  onClick,
  className,
}: Props) {
  const listening = mood === "listening";
  const content = (
    <span
      className={cn(
        "relative inline-flex items-center justify-center select-none",
        size === "lg" ? "size-48 sm:size-56" : "size-36 sm:size-44",
        className,
      )}
    >
      <span
        aria-hidden
        className="absolute motion-reduce:transform-none! inset-[8%] rounded-full bg-orange-300/25 ring-1 ring-orange-200/50 motion-safe:transition-transform motion-safe:duration-100"
        style={{ transform: `scale(${listening ? 1.05 + Math.min(1, level) * 0.16 : 1})` }}
      />
      <SonaAvatar
        mood={mood}
        characters={characters}
        className="size-[78%] shadow-lg ring-2 ring-[#ffbf83]"
      />
    </span>
  );

  if (!onClick) return content;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={
        listening
          ? "Dừng và gửi lượt nói"
          : mood === "speaking"
            ? "Ngắt lời Sona"
            : "Chạm vào Sona để nói ngay"
      }
      className="inline-flex rounded-full motion-safe:transition-transform motion-safe:hover:scale-[1.03] motion-safe:active:scale-95 focus-visible:ring-2 focus-visible:ring-orange-200"
    >
      {content}
    </button>
  );
}
