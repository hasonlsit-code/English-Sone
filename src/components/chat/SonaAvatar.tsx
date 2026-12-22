import { cn } from "@/lib/utils";

export function SonaAvatar({ className, pulse }: { className?: string; pulse?: boolean }) {
  return (
    <span
      className={cn(
        "relative inline-flex size-9 shrink-0 rounded-full ring-2 ring-white/60",
        className,
      )}
      aria-hidden
    >
      <img src="/study/sona.webp" alt="" className="size-full rounded-full" />
      {pulse && (
        <span className="absolute -right-0.5 -top-0.5 flex size-2.5">
          <span className="relative inline-flex size-2.5 rounded-full border-2 border-white bg-emerald-400" />
        </span>
      )}
    </span>
  );
}
