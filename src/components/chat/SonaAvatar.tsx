import { Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";

export function SonaAvatar({ className, pulse }: { className?: string; pulse?: boolean }) {
  return (
    <span
      className={cn(
        "relative inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-[conic-gradient(from_210deg,#4338ca,#818cf8,#ff5a36,#4338ca)] p-[2px]",
        className,
      )}
      aria-hidden
    >
      <span className="flex size-full items-center justify-center rounded-full bg-[#111116] text-white">
        <Sparkles className="size-[52%]" />
      </span>
      {pulse && (
        <span className="absolute -right-0.5 -top-0.5 flex size-2.5">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-75" />
          <span className="relative inline-flex size-2.5 rounded-full border-2 border-[#111116] bg-accent" />
        </span>
      )}
    </span>
  );
}
