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
 * Sona glides vertically along the left rail to lock on and intercept signals.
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
    <div className="rush-panel rush-reflex animate-pop space-y-3.5 p-3.5 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-cyan-200">
          <Radio className="size-3.5 animate-pulse" /> Bắt sóng hội thoại · {wave.level}
        </span>
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "hidden rounded-full px-2.5 py-1 text-[11px] font-extrabold sm:block",
              waitingForAudio
                ? "bg-cyan-400/20 text-cyan-200 ring-1 ring-cyan-300/35"
                : "bg-white/10 text-honey",
            )}
          >
            {waitingForAudio ? "Đang nghe…" : "Chọn câu đáp"}
          </span>
          <button
            type="button"
            onClick={onReplay}
            data-replay
            className="inline-flex items-center gap-1 rounded-full bg-white/12 px-3 py-2 text-xs font-bold text-honey hover:bg-white/20"
          >
            <Volume2 className="size-3.5" /> Nghe lại
          </button>
        </div>
      </div>

      {/* Incoming Transmission Radar Card */}
      <div className="flex items-start gap-3 rounded-2xl border border-cyan-300/25 bg-[#141338]/90 p-3 sm:p-4">
        <div
          className="hidden h-10 shrink-0 items-end gap-0.5 rounded-xl bg-cyan-300/15 px-2.5 py-2 sm:flex"
          aria-hidden
        >
          {[0.5, 0.9, 0.65, 1, 0.7].map((h, i) => (
            <span
              key={i}
              className={cn("w-1 rounded-full bg-cyan-200", partnerSpeaking && "animate-rush-eq")}
              style={{
                height: `${Math.round(h * 22)}px`,
                animationDelay: `${i * 110}ms`,
              }}
            />
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-cyan-200">{wave.who}</p>
          <p
            lang="en"
            className="mt-0.5 text-base font-extrabold leading-snug text-white sm:text-xl"
          >
            “{wave.promptEn}”
          </p>
          <p className="mt-0.5 text-sm text-violet-100/85">{wave.promptVi}</p>
        </div>
      </div>

      {/* 3-Lane Rail + Floating Signal Capsules */}
      <div className="relative grid gap-3 sm:grid-cols-[108px_1fr] sm:items-stretch">
        {/* Left Vertical Flight Rail (desktop/tablet) */}
        <div className="rush-rail relative hidden overflow-hidden rounded-2xl border border-white/10 sm:block">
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
        <div className="grid gap-2 sm:auto-rows-fr sm:gap-2.5">
          {wave.options.map((opt, idx) => {
            const isRight = opt === wave.answerEn;
            const isWrong = pickedOpt === opt && !isRight;
            const isAimed = !answered && safeLane === idx;
            return (
              <button
                key={opt}
                type="button"
                disabled={answered}
                aria-pressed={isAimed}
                onFocus={() => !answered && onChangeLane(idx)}
                onMouseEnter={() => !answered && onChangeLane(idx)}
                onClick={() => onFirePick(opt, idx)}
                className={cn(
                  "flex min-h-16 items-center gap-3 rounded-2xl border-2 px-3 py-3 text-left transition-colors active:scale-[0.98] sm:min-h-[5.25rem] sm:px-4",
                  !answered && !isAimed && "border-[#8277bd] bg-[#30285a]",
                  !answered &&
                    isAimed &&
                    "border-[#ffbd55] bg-gradient-to-br from-[#713526] to-[#442636] shadow-[0_0_18px_rgba(255,174,73,0.18)]",
                  answered && isRight && "border-[#34D399] bg-[#34D399]/25 text-white",
                  answered &&
                    isWrong &&
                    "animate-shake border-destructive bg-destructive/30 text-white",
                  answered && !isRight && !isWrong && "border-white/10 opacity-35",
                )}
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
                  className="min-w-0 flex-1 text-sm font-extrabold leading-snug text-white sm:text-[1.05rem]"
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
