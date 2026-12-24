import { type PointerEvent } from "react";
import { Check, Crosshair, Shield, X, Zap } from "lucide-react";

import type { SonaMood } from "@/lib/sona-expression";
import type { RushWave } from "@/lib/sona-rush";
import { cn } from "@/lib/utils";
import { SonaRunnerSprite } from "./SonaRunnerSprite";

interface Props {
  wave: Extract<RushWave, { kind: "vietlish" }>;
  activeLane: 0 | 1;
  onChangeLane: (lane: 0 | 1) => void;
  onDashPick: (lane: 0 | 1) => void;
  /** Normalized time elapsed, used for the gate movement. */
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
  onPointerUp: (e: PointerEvent<HTMLDivElement>) => void;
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
  const aim = dragging && Math.abs(dragX) > 28 ? (dragX < 0 ? 0 : 1) : activeLane;
  const lean = dragging ? Math.max(-14, Math.min(14, dragX / 7)) : aim === 0 ? -6 : 6;
  const progress = Math.max(0, Math.min(1, elapsedPct));

  return (
    <div
      className="rush-duel relative touch-pan-y select-none"
      data-answered={answered}
      data-paused={paused}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <div className="rush-question">
        <p className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[.1em] text-[#ffd59b]">
          <Shield className="size-4" /> Tránh bẫy Vietlish{" "}
          <span className="rounded-md bg-white/15 px-1.5 py-0.5">{wave.level}</span>
        </p>
        <h2 className="mt-2 text-balance text-xl font-black leading-tight sm:text-[clamp(1.35rem,2.2vw,2rem)]">
          “{wave.vi}”
        </h2>
      </div>
      <div className="rush-road relative isolate overflow-hidden">
        <div aria-hidden className="rush-track" />
        <div aria-hidden className="rush-divider" />
        <div
          className="rush-gates relative z-10 grid grid-cols-2 items-stretch"
          style={{
            transform: answered ? undefined : "translateY(" + Math.round(progress * 27) + "px)",
          }}
        >
          {wave.options.map((opt, i) => {
            const lane = i as 0 | 1;
            const right = opt === wave.correctEn;
            const selected = aim === i;
            const state = answered
              ? right
                ? "win"
                : pickedOpt === opt
                  ? "miss"
                  : "dim"
              : selected
                ? "aim"
                : "idle";
            return (
              <button
                key={opt}
                type="button"
                disabled={answered}
                data-state={state}
                aria-pressed={answered ? opt === pickedOpt : selected}
                onMouseEnter={() => !answered && !dragging && onChangeLane(lane)}
                onFocus={() => !answered && onChangeLane(lane)}
                onClick={() => onDashPick(lane)}
                className="rush-gate"
              >
                <span className="flex w-full items-center justify-between gap-1">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="rush-letter">{i ? "B" : "A"}</span>
                    <span className="hidden text-xs font-black sm:inline">Phím {i + 1}</span>
                  </span>
                  {state === "aim" && (
                    <span className="inline-flex items-center gap-1 text-xs font-black">
                      <Crosshair className="size-4" />
                      <span className="hidden sm:inline">Đang chọn</span>
                    </span>
                  )}
                  {state === "win" && <Check className="size-5" aria-label="Đúng" />}
                  {state === "miss" && <X className="size-5" aria-label="Sai" />}
                </span>
                <span
                  lang="en"
                  className="my-auto block pt-2 text-[15px] font-extrabold leading-snug text-white [overflow-wrap:anywhere] sm:text-[clamp(1rem,1.42vw,1.25rem)]"
                >
                  {opt}
                </span>
              </button>
            );
          })}
        </div>
        <div className="rush-flight pointer-events-none relative">
          <div
            className="rush-craft absolute inset-y-0 flex w-1/2 items-end justify-center"
            style={{ transform: aim ? "translateX(100%)" : "translateX(0)" }}
          >
            <SonaRunnerSprite
              mood={mood}
              leanDeg={lean}
              boost={fever || (answered && pickedOpt === wave.correctEn)}
              recoil={answered && pickedOpt !== null && pickedOpt !== wave.correctEn}
            />
          </div>
        </div>
      </div>
      {!answered && (
        <div className="rush-dash flex flex-wrap items-center justify-center gap-3 px-3 py-3 text-xs font-bold sm:gap-5">
          <span className="hidden items-center gap-1.5 text-[#cbc6ea] sm:flex">
            <kbd>←</kbd>
            <kbd>→</kbd> Chuyển làn
          </span>
          <button
            type="button"
            onClick={() => onDashPick(activeLane)}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-gradient-to-b from-[#ffe397] to-[#ffad45] px-5 text-sm font-black text-[#401932] shadow-[0_3px_0_#b95428] hover:brightness-110 active:translate-y-0.5"
          >
            <Zap className="size-4 fill-current" /> Vượt cổng {activeLane === 0 ? "A" : "B"}
            <span className="hidden rounded-md border border-black/15 bg-white/35 px-1.5 py-0.5 text-[11px] sm:inline">
              Space
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
