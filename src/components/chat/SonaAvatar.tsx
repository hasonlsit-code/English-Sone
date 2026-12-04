import { Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";

export function SonaAvatar({ className, pulse }: { className?: string; pulse?: boolean }) {
  return (
    <span
      className={cn(
        "relative inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-[conic-gradient(from_200deg,#1152e4,#6d8bff,#bbe754,#1152e4)] p-[2px]",
        className,
      )}
      aria-hidden
    >
      <span className="flex size-full items-center justify-center rounded-full bg-navy text-lime">
        <Sparkles className="size-[55%]" />
      </span>
      {pulse && (
        <span className="absolute -right-0.5 -top-0.5 flex size-3">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-lime opacity-75" />
          <span className="relative inline-flex size-3 rounded-full border-2 border-navy bg-lime" />
        </span>
      )}
    </span>
  );
}
