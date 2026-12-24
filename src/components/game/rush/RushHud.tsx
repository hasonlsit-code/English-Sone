import {
  Flame,
  Heart,
  Headphones,
  LogOut,
  Pause,
  ShieldCheck,
  Snowflake,
  Timer,
  Trophy,
} from "lucide-react";
import { MAX_HEARTS, comboMultiplier, isFeverCombo, type RushMode } from "@/lib/sona-rush";
import type { UseRushTimerResult } from "./useRushTimer";
import { cn } from "@/lib/utils";

import { RushAudioControls, type RushAudioProps } from "./RushAudioControls";

interface Props extends RushAudioProps {
  mode: RushMode;
  waveIdx: number;
  total: number;
  hearts: number;
  combo: number;
  score: number;
  shield: boolean;
  charges: number;
  answered: boolean;
  boss: boolean;
  timer: UseRushTimerResult;
  callout: string;
  onFreeze: () => void;
  onPause: () => void;
  onExit: () => void;
}

export function RushHud({
  mode,
  waveIdx,
  total,
  hearts,
  combo,
  score,
  shield,
  muted,
  musicEnabled,
  onToggleMusic,
  charges,
  answered,
  boss,
  timer,
  callout,
  onFreeze,
  onPause,
  onMute,
  onExit,
}: Props) {
  const seconds = Math.ceil(timer.timeLeftMs / 1000);
  const holding = timer.isHoldingAudio;
  const urgent = !holding && seconds <= 3 && !answered;
  const fever = isFeverCombo(combo);
  return (
    <header className="rush-hud">
      <div className="rush-scoreline flex flex-wrap items-center gap-x-3 gap-y-2 sm:gap-x-5">
        <div className="mr-auto flex items-center gap-3">
          <span className="rush-brand hidden font-black uppercase tracking-tight sm:inline">
            Sona <span>Rush</span>
          </span>
          <span className="rush-stage-label rounded-lg border border-white/10 bg-white/10 px-2.5 py-1 text-xs font-black tabular-nums sm:text-sm">
            Màn {waveIdx + 1}
            {mode === "daily" ? "/" + total : ""}
          </span>
        </div>
        <div className="flex items-center gap-1" aria-label={`Còn ${hearts} tim`}>
          {Array.from({ length: MAX_HEARTS }, (_, i) => (
            <Heart
              key={i}
              className={cn(
                "size-[18px] transition-transform sm:size-6",
                i < hearts
                  ? "fill-[#ff5279] text-[#ff7e98] drop-shadow-[0_2px_6px_#ff40694d]"
                  : "scale-90 text-white/25",
              )}
            />
          ))}
        </div>
        <span
          className={cn(
            "flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-black sm:text-sm",
            fever ? "bg-[#ffba5f] text-[#391c33]" : "bg-[#ff885024] text-[#ffbc7f]",
          )}
        >
          <Flame className="size-4 fill-current" />
          {fever && <span className="hidden sm:inline">Fever</span>}×{comboMultiplier(combo)}
        </span>
        <span className="flex items-center gap-1.5 text-base font-black tabular-nums text-[#ffdc83] sm:min-w-20 sm:text-xl">
          <Trophy className="size-4 sm:size-5" />
          {score.toLocaleString("vi-VN")}
          <span className="sr-only"> điểm</span>
        </span>
        <div className="rush-hud-actions flex items-center justify-end gap-1.5 sm:ml-auto">
          <span className="rush-fever-count mr-auto text-xs font-black text-[#d2c9fc] sm:hidden">
            {fever ? "🔥 Fever" : `Fever ${combo}/5`}
          </span>
          {shield && (
            <span className="rush-compact inline-flex items-center gap-1 text-xs font-black text-cyan-200 lg:hidden">
              <ShieldCheck className="size-4" aria-label="Khiên" />
              <span className="hidden min-[420px]:inline">Khiên</span>
            </span>
          )}
          {!boss && !answered && (
            <div className="rush-compact flex gap-1.5 lg:hidden">
              <button
                type="button"
                onClick={onFreeze}
                disabled={!charges}
                aria-label={`Thêm 5 giây, còn ${charges} lượt`}
                className="gap-1 text-cyan-200 disabled:opacity-40"
              >
                <Snowflake /> +5s ({charges})
              </button>
              <button type="button" aria-label="Tạm dừng" onClick={onPause}>
                <Pause />
              </button>
            </div>
          )}
          <RushAudioControls
            muted={muted}
            onMute={onMute}
            musicEnabled={musicEnabled}
            onToggleMusic={onToggleMusic}
          />
          <button type="button" onClick={onExit} className="gap-2" aria-label="Thoát">
            <LogOut />
            <span className="hidden sm:inline">Thoát</span>
          </button>
        </div>
      </div>
      {!boss ? (
        <div className={cn("rush-clock", holding && "is-holding", urgent && "is-urgent")}>
          {holding ? <Headphones className="size-4" /> : <Timer className="size-4" />}
          <span className="shrink-0 text-sm font-black tabular-nums">
            {holding ? "Đang nghe" : `${seconds}s`}
          </span>
          <div
            role="progressbar"
            aria-label="Thời gian còn lại"
            aria-valuenow={Math.round(timer.progressPct)}
            className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/10"
          >
            <div
              className="h-full origin-left rounded-full transition-transform duration-75 ease-linear"
              style={{
                transform: "scaleX(" + timer.progressPct / 100 + ")",
                background: "linear-gradient(90deg, var(--clock-start),currentColor)",
              }}
            />
          </div>
        </div>
      ) : null}
      <p className="rush-compact-tip mt-1.5 text-center text-xs font-bold leading-snug text-[#e3dcff] lg:hidden">
        {callout}
      </p>
    </header>
  );
}
