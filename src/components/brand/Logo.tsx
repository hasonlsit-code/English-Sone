import { cn } from "@/lib/utils";

/**
 * Modern Sonevo vector emblem: precision acoustic wave-bars inside an Obsidian-Indigo squircle
 * with a single Coral Spark voice dot. Crisp at 24px through 128px.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden
      className={cn("size-9 shrink-0 select-none", className)}
    >
      <rect width="40" height="40" rx="12" fill="url(#sonevo-obsidian)" />
      {/* Acoustic wave ribbon forming an abstract 'S' */}
      <rect x="10.5" y="16" width="3.6" height="10" rx="1.8" fill="#A5B4FC" />
      <rect x="16.4" y="10.5" width="3.6" height="19" rx="1.8" fill="#FFFFFF" />
      <rect x="22.3" y="13.5" width="3.6" height="15" rx="1.8" fill="#FFFFFF" />
      <rect x="28.2" y="18.5" width="3.6" height="7.5" rx="1.8" fill="#A5B4FC" />
      <circle cx="30" cy="12" r="2.7" fill="#FF5A36" />
      <defs>
        <linearGradient
          id="sonevo-obsidian"
          x1="2"
          y1="2"
          x2="38"
          y2="39"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#111116" />
          <stop offset="0.58" stopColor="#262262" />
          <stop offset="1" stopColor="#4338CA" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** App icon variant for dark surfaces and compact badges. */
export function LogoIcon({ className }: { className?: string }) {
  return <LogoMark className={cn("size-9 rounded-xl ring-1 ring-white/15", className)} />;
}

/** Crisp modern Sonevo wordmark with signature coral accent dot. */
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
        "inline-flex items-baseline font-display text-[1.35rem] font-extrabold tracking-[-0.04em]",
        tone === "dark" ? "text-foreground" : "text-white",
        className,
      )}
      aria-label="Sonevo"
    >
      sonevo
      <span className="ml-0.5 inline-block size-1.5 rounded-full bg-accent" aria-hidden />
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
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      {tone === "light" ? <LogoIcon className="size-8" /> : <LogoMark className="size-8" />}
      <span className="leading-none">
        <Wordmark tone={tone} />
        {tagline && (
          <span
            className={cn(
              "mt-1 block text-[10px] font-medium tracking-[0.12em]",
              tone === "dark" ? "text-muted-foreground" : "text-white/65",
            )}
          >
            Learn · Practice · Grow
          </span>
        )}
      </span>
    </span>
  );
}
