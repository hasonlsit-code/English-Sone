import { cn } from "@/lib/utils";

/** The Sonevo "S" ribbon-book mark with its lime spark. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <img
      src="/brand/mark.png"
      alt=""
      width={331}
      height={292}
      className={cn("h-9 w-auto select-none", className)}
      draggable={false}
    />
  );
}

/** App icon (navy rounded square) for dark surfaces and small sizes. */
export function LogoIcon({ className }: { className?: string }) {
  return (
    <img
      src="/brand/icon.png"
      alt=""
      width={261}
      height={260}
      className={cn("size-9 select-none", className)}
      draggable={false}
    />
  );
}

/** SONEVO wordmark: geometric caps with a lime notch on the V. */
export function Wordmark({
  className,
  tone = "dark",
}: {
  className?: string;
  tone?: "dark" | "light";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-baseline font-display text-xl font-extrabold tracking-[0.04em]",
        tone === "dark" ? "text-navy dark:text-white" : "text-white",
        className,
      )}
      aria-label="Sonevo"
    >
      SONE
      <span className="relative inline-block">
        V
        <span
          aria-hidden
          className="absolute left-1/2 top-[0.14em] h-0 w-0 -translate-x-1/2 border-x-[0.22em] border-t-[0.3em] border-x-transparent border-t-lime"
        />
      </span>
      O
    </span>
  );
}

export function Logo({
  className,
  tone = "dark",
  tagline = false,
}: {
  className?: string;
  tone?: "dark" | "light";
  tagline?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      {tone === "light" ? <LogoIcon className="size-9" /> : <LogoMark className="h-8" />}
      <span className="leading-none">
        <Wordmark tone={tone} />
        {tagline && (
          <span
            className={cn(
              "mt-1 block text-[9px] font-semibold tracking-[0.3em]",
              tone === "dark" ? "text-muted-foreground" : "text-white/70",
            )}
          >
            LEARN · PRACTICE · GROW
          </span>
        )}
      </span>
    </span>
  );
}
