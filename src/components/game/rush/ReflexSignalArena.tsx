import { Crosshair, Radio, Volume2 } from "lucide-react";

import type { SonaMood } from "@/lib/sona-expression";
import type { RushWave } from "@/lib/sona-rush";
import { cn } from "@/lib/utils";
import { SonaRunnerSprite } from "./SonaRunnerSprite";

interface Props {
  wave: Extract<RushWave, { kind: "reflex" }>;
  activeLane: number;
  onChangeLane: (lane: number) => void;
  onFirePick: (opt: string, idx: number) => void;
  waitingForAudio: boolean;
  partnerSpeaking: boolean;
  onReplay: () => void;
  answered: boolean;
  pickedOpt: string | null;
  mood: SonaMood;
  fever: boolean;
}

/**
 * 3-Lane Signal Intercept Arena for Reflex dialogue waves.
 * Sona glides vertically along the left rail to lock on and intercept bobbing signal capsules.
 */
export function ReflexSignalArena({
  wave,
  activeLane,
  onChangeLane,
  onFirePick,
  waitingForAudio,
  partnerSpeaking,
  onReplay,
  answered,
  pickedOpt,
  mood,
  fever,
}: Props) {
  const safeLane = Math.max(0, Math.min(wave.options.length - 1, activeLane));
  const laneTopPct = ((safeLane + 0.5) / Math.max(1, wave.options.length)) * 100;

  return (
    <div className="animate-pop space-y-3.5 rounded-3xl border border-white/12 bg-white/[0.06] p-4 backdrop-blur-md sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-peach/20 px-3 py-1 text-xs font-extrabold text-orange-200 ring-1 ring-peach/35">
          <Radio className="size-3.5 animate-pulse" /> Chặn sóng 3 làn · {wave.level}
        </span>
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "rounded-full px-2.5 py-1 text-[11px] font-extrabold",
              waitingForAudio
                ? "bg-cyan-400/20 text-cyan-200 ring-1 ring-cyan-300/35"
                : "bg-white/10 text-honey",
            )}
          >
            {waitingForAudio ? "🎧 Đang phát (chờ giờ)…" : "🎯 Khóa mục tiêu & bắn!"}
          </span>
          <button
            type="button"
            onClick={onReplay}
            className="inline-flex items-center gap-1 rounded-full bg-white/12 px-3 py-1 text-xs font-bold text-honey hover:bg-white/20"
          >
            <Volume2 className="size-3.5" /> Nghe lại
          </button>
        </div>
      </div>

      {/* Incoming Transmission Radar Card */}
      <div className="flex items-start gap-3 rounded-2xl border border-peach/25 bg-studio-card p-3.5 sm:p-4">
        <div
          className="flex h-10 shrink-0 items-end gap-0.5 rounded-xl bg-tangerine/25 px-2.5 py-2"
          aria-hidden
        >
          {[0.5, 0.9, 0.65, 1, 0.7].map((h, i) => (
            <span
              key={i}
              className={cn("w-1 rounded-full bg-peach", partnerSpeaking && "animate-rush-eq")}
              style={{
                height: `${Math.round(h * 22)}px`,
                animationDelay: `${i * 110}ms`,
              }}
            />
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold text-orange-200">{wave.who} đang nói với bạn…</p>
          <p lang="en" className="mt-0.5 text-base font-extrabold text-white sm:text-lg">
            “{wave.promptEn}”
          </p>
          <p className="mt-0.5 text-xs text-stone-300">{wave.promptVi}</p>
        </div>
      </div>

      {/* 3-Lane Rail + Floating Signal Capsules */}
      <div className="relative grid gap-3 sm:grid-cols-[108px_1fr] sm:items-stretch">
        {/* Left Vertical Flight Rail (desktop/tablet) */}
        <div className="relative hidden overflow-hidden rounded-2xl border border-white/10 bg-black/25 sm:block">
          <div
            aria-hidden
            className="absolute inset-y-4 left-1/2 w-0.5 -translate-x-1/2 bg-white/12"
          />
          {/* Horizontal lock-on laser sight line */}
          {!answered && (
            <div
              aria-hidden
              className="pointer-events-none absolute left-1/2 right-0 h-0.5 bg-gradient-to-r from-honey via-honey/60 to-transparent transition-[top] duration-200"
              style={{ top: `${laneTopPct}%` }}
            />
          )}
          <div
            className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 transition-[top] duration-200 ease-out"
            style={{ top: `${laneTopPct}%` }}
          >
            <SonaRunnerSprite
              mood={mood}
              boost={fever || (answered && pickedOpt === wave.answerEn)}
              recoil={answered && pickedOpt !== null && pickedOpt !== wave.answerEn}
              size="sm"
            />
          </div>
        </div>

        {/* Signal Target Capsules */}
        <div className="grid gap-2.5">
          {wave.options.map((opt, idx) => {
            const isRight = opt === wave.answerEn;
            const isWrong = pickedOpt === opt && !isRight;
            const isAimed = !answered && safeLane === idx;
            return (
              <button
                key={opt}
                type="button"
                disabled={answered}
                onMouseEnter={() => !answered && onChangeLane(idx)}
                onClick={() => onFirePick(opt, idx)}
                className={cn(
                  "animate-rush-bob flex min-h-16 items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left transition-all active:scale-[0.98]",
                  !answered &&
                    !isAimed &&
                    "border-white/15 bg-white/[0.07] hover:border-honey hover:bg-tangerine/25",
                  !answered &&
                    isAimed &&
                    "translate-x-1 border-honey bg-tangerine/30 shadow-[0_0_20px_rgba(255,206,133,0.22)]",
                  answered && isRight && "border-[#34D399] bg-[#34D399]/25 text-white",
                  answered &&
                    isWrong &&
                    "animate-shake border-destructive bg-destructive/30 text-white",
                  answered && !isRight && !isWrong && "border-white/10 opacity-35",
                )}
                style={{ animationDelay: `${idx * 240}ms` }}
              >
                <span
                  className={cn(
                    "inline-flex size-8 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-black",
                    isAimed && !answered ? "bg-honey text-studio" : "bg-white/12 text-honey",
                  )}
                >
                  {idx + 1}
                </span>
                <span
                  lang="en"
                  className="min-w-0 flex-1 text-sm font-bold leading-snug text-white sm:text-base"
                >
                  {opt}
                </span>
                {isAimed && !answered && (
                  <Crosshair className="hidden size-4 shrink-0 text-honey sm:block" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
