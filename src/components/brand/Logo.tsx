import { cn } from "@/lib/utils";

/**
 * Official Sonevo brand icon (dark navy rounded squircle with blue-white S-book ribbon & lime spark),
 * matching the browser favicon and iOS app icon everywhere across the web UI.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <img
      src="/brand/icon-512.png"
      alt=""
      width={512}
      height={512}
      draggable={false}
      className={cn("size-9 shrink-0 select-none rounded-xl object-cover", className)}
    />
  );
}

/** App icon variant for dark surfaces and compact badges. */
export function LogoIcon({ className }: { className?: string }) {
  return <LogoMark className={cn("size-9 rounded-xl ring-1 ring-white/15", className)} />;
}

/** Crisp modern Sonevo wordmark with signature accent dot. */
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
