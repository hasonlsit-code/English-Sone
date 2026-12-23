import { sonaGaze, type SonaMood } from "@/lib/sona-expression";
import { cn } from "@/lib/utils";

interface SonaAvatarProps {
  className?: string;
  pulse?: boolean;
  mood?: SonaMood;
  characters?: number;
  still?: boolean;
}

export function SonaAvatar({
  className,
  pulse,
  mood = "idle",
  characters,
  still,
}: SonaAvatarProps) {
  const gaze = sonaGaze(mood, characters);
  return (
    <span
      className={cn("relative inline-flex size-9 shrink-0 rounded-full bg-[#ffebcf]", className)}
      aria-hidden
      data-mood={mood}
    >
      {still ? (
        <img src="/brand/sona.svg" alt="" className="size-full rounded-full" />
      ) : (
        <svg viewBox="0 0 200 200" className="sona-face size-full rounded-full">
          <use href="/brand/sona.svg#portrait" />
          {mood === "happy" ? (
            <path
              d="M63 103q9-14 18 0m38 0q9-14 18 0"
              fill="none"
              stroke="#211813"
              strokeLinecap="round"
              strokeWidth="4.5"
            />
          ) : (
            <g
              className="sona-gaze"
              style={{ transform: `translate(${gaze.x}px, ${gaze.y}px) scaleY(${gaze.scale})` }}
            >
              <g className="sona-blink" fill="#211813">
                <use href="/brand/sona.svg#eyes" />
              </g>
            </g>
          )}
          {mood === "speaking" || mood === "happy" ? (
            <g className={mood === "speaking" ? "sona-talk" : undefined}>
              <path
                d="M86 117Q100 114 114 117C113 139 87 139 86 117Z"
                fill="#6b291c"
                stroke="#281c15"
                strokeWidth="2.5"
              />
              <path d="M90 126Q100 121 110 126C106 134 95 134 90 126Z" fill="#ff9772" />
            </g>
          ) : mood === "thinking" ? (
            <ellipse cx="103" cy="123" rx="5.2" ry="4.5" fill="#49281b" />
          ) : (
            <use href="/brand/sona.svg#smile" />
          )}
        </svg>
      )}
      {pulse && (
        <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2 border-white bg-emerald-500" />
      )}
    </span>
  );
}
