import { type PointerEvent } from "react";
import { ArrowLeft, ArrowRight, Shield, Zap } from "lucide-react";

import type { SonaMood } from "@/lib/sona-expression";
import type { RushWave } from "@/lib/sona-rush";
import { cn } from "@/lib/utils";
import { SonaRunnerSprite } from "./SonaRunnerSprite";

interface Props {
  wave: Extract<RushWave, { kind: "vietlish" }>;
  activeLane: 0 | 1;
  onChangeLane: (lane: 0 | 1) => void;
  onDashPick: (lane: 0 | 1) => void;
  /** Progress from 0 (start of wave) to 1 (gates reach Sona baseline). */
  elapsedPct: number;
  answered: boolean;
  pickedOpt: string | null;
  mood: SonaMood;
  fever: boolean;
  paused: boolean;
  dragX: number;
  dragging: boolean;
  onPointerDown: (e: PointerEvent<HTMLDivElement>) => void;
  onPointerMove: (e: PointerEvent<HTMLDivElement>) => void;
  onPointerUp: () => void;
}

/**
 * 2-Lane Gate Smash Arena for Vietlish duels.
 * Energy gates smoothly slide down the runway toward Sona's hoverboard baseline.
 */
export function VietlishLaneArena({
  wave,
  activeLane,
  onChangeLane,
  onDashPick,
  elapsedPct,
  answered,
  pickedOpt,
  mood,
  fever,
  paused,
  dragX,
  dragging,
  onPointerDown,
  onPointerMove,
  onPointerUp,
}: Props) {
  // Keep vertical slide well-bounded so gate copy stays crisp and readable
  const clamped = answered ? 0.55 : Math.max(0, Math.min(1, elapsedPct));
  const gateOffsetPx = Math.round(clamped * 76);
  const leanDeg = dragging ? Math.max(-14, Math.min(14, dragX / 7)) : activeLane === 0 ? -8 : 8;

  return (
    <div
      className="animate-pop space-y-3.5 rounded-3xl border border-white/12 bg-white/[0.06] p-4 backdrop-blur-md select-none touch-pan-y sm:p-5"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FB7185]/20 px-3 py-1 text-xs font-extrabold text-[#FDA4AF] ring-1 ring-[#FB7185]/35">
          <Shield className="size-3.5" /> Đua 2 làn · Triệt bẫy Vietlish · {wave.level}
        </span>
        <span className="text-[11px] font-semibold text-stone-300">
          ←/→ chuyển làn · Space lao xuyên cổng
        </span>
      </div>

      {/* Prompt Banner */}
      <div
        className="mx-auto max-w-xl rounded-2xl border border-white/15 bg-studio-card px-4 py-3 text-center shadow-lg transition-transform"
        style={{
          transform: `translateX(${dragX * 0.4}px)`,
          transitionDuration: dragging ? "0ms" : "180ms",
        }}
      >
        <p className="text-[11px] font-bold text-peach">Ý nghĩa cần nói chuẩn bản xứ</p>
        <p className="mt-1 font-display text-lg font-black text-white sm:text-xl">“{wave.vi}”</p>
      </div>

      {/* 2-Lane Perspective Runway */}
      <div className="relative overflow-hidden rounded-3xl border border-white/12 bg-black/25 p-3 sm:p-4">
        {/* Scrolling Lane Center Divider */}
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-y-0 left-1/2 w-1 -translate-x-1/2 opacity-50",
            !paused && !answered && "animate-rush-road",
          )}
          style={{
            backgroundImage:
              "repeating-linear-gradient(to bottom, rgba(255,206,133,0.75) 0 18px, transparent 18px 32px)",
          }}
        />

        {/* Advancing Energy Gates */}
        <div className="relative min-h-[218px] sm:min-h-[268px]">
          <div
            className="grid grid-cols-2 gap-3 transition-transform duration-100 ease-linear sm:gap-4"
            style={{ transform: `translateY(${gateOffsetPx}px)` }}
          >
            {wave.options.map((opt, idx) => {
              const sideIdx = idx as 0 | 1;
              const isRight = opt === wave.correctEn;
              const isWrong = pickedOpt === opt && !isRight;
              const isAimed = !answered && activeLane === sideIdx;
              const dragAim =
                !answered && ((sideIdx === 0 && dragX < -28) || (sideIdx === 1 && dragX > 28));

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={answered}
                  onMouseEnter={() => !answered && onChangeLane(sideIdx)}
                  onClick={() => onDashPick(sideIdx)}
                  className={cn(
                    "group relative flex min-h-28 flex-col justify-between rounded-2xl border-2 p-3.5 text-left transition-all active:scale-[0.97] sm:min-h-32 sm:p-4",
                    !answered &&
                      !isAimed &&
                      !dragAim &&
                      "border-white/15 bg-studio-card/85 hover:border-peach/70",
                    !answered &&
                      (isAimed || dragAim) &&
                      "border-honey bg-tangerine/35 shadow-[0_0_24px_rgba(255,206,133,0.3)] ring-2 ring-honey/35",
                    answered && isRight && "border-[#34D399] bg-[#34D399]/25 text-white",
                    answered &&
                      isWrong &&
                      "animate-shake border-destructive bg-destructive/30 text-white",
                    answered &&
                      !isRight &&
                      !isWrong &&
                      "scale-90 border-white/10 opacity-30 line-through",
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[11px] font-extrabold text-orange-200">
                      {sideIdx === 0 ? (
                        <>
                          <ArrowLeft className="size-3.5 text-peach" /> Cổng A
                        </>
                      ) : (
                        <>
                          Cổng B <ArrowRight className="size-3.5 text-peach" />
                        </>
                      )}
                    </span>
                    {!answered && (isAimed || dragAim) && (
                      <span className="inline-flex shrink-0 items-center gap-0.5 whitespace-nowrap rounded-full bg-honey px-1.5 py-0.5 text-[10px] font-black text-studio sm:px-2">
                        <Zap className="size-2.5" /> Ngắm
                      </span>
                    )}
                  </div>
                  <span
                    lang="en"
                    className="mt-2 block text-sm font-extrabold leading-snug text-white sm:text-base"
                  >
                    {opt}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Sona Hoverboard Runner Track at Baseline */}
          <div className="pointer-events-none relative mt-20 flex h-20 items-end sm:mt-32 sm:h-24">
            {/* Baseline guide rail */}
            <div className="absolute inset-x-4 bottom-2 h-1 rounded-full bg-white/12" />
            <div
              className="w-1/2 flex justify-center motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out"
              style={{
                transform: `translateX(${activeLane === 0 ? "0%" : "100%"})`,
              }}
            >
              <SonaRunnerSprite
                mood={mood}
                leanDeg={leanDeg}
                boost={fever || (answered && pickedOpt === wave.correctEn)}
                recoil={answered && pickedOpt !== null && pickedOpt !== wave.correctEn}
                size="md"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Explicit Dash CTA for touch/keyboard clarity */}
      {!answered && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => onDashPick(activeLane)}
            className="inline-flex items-center gap-1.5 rounded-full bg-honey px-4 py-1.5 text-xs font-black text-studio shadow transition-transform hover:scale-105 active:scale-95"
          >
            <Zap className="size-3.5" /> Lao xuyên Cổng {activeLane === 0 ? "A" : "B"} (Space)
          </button>
        </div>
      )}
    </div>
  );
}
