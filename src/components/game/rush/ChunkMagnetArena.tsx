import { useState, type DragEvent } from "react";
import { Flag, Zap } from "lucide-react";

import type { SonaMood } from "@/lib/sona-expression";
import type { RushWave } from "@/lib/sona-rush";
import { cn } from "@/lib/utils";
import { SonaRunnerSprite } from "./SonaRunnerSprite";

interface Props {
  wave: Extract<RushWave, { kind: "chunks" }>;
  chosenChunks: number[];
  bouncedChunk: number | null;
  onTapChunk: (originalIdx: number) => void;
  answered: boolean;
  mood: SonaMood;
  fever: boolean;
}

/**
 * Kinetic Magnet Launch Arena for Chunks waves.
 * Supports click/tap, keyboard 1–5, and HTML5 Drag-and-Drop onto the active magnetic slot.
 * Sona visibly accelerates across the mini sprint track with every locked chunk.
 */
export function ChunkMagnetArena({
  wave,
  chosenChunks,
  bouncedChunk,
  onTapChunk,
  answered,
  mood,
  fever,
}: Props) {
  const [dragOverSlot, setDragOverSlot] = useState(false);
  const chargePct = Math.round((chosenChunks.length / Math.max(1, wave.chunks.length)) * 100);
  const remainingOrder = wave.scrambledOrder.filter((idx) => !chosenChunks.includes(idx));

  const onDragStart = (e: DragEvent<HTMLButtonElement>, originalIdx: number) => {
    e.dataTransfer.setData("text/plain", String(originalIdx));
    e.dataTransfer.effectAllowed = "move";
  };

  const onDropOnSlot = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOverSlot(false);
    if (answered) return;
    const raw = e.dataTransfer.getData("text/plain");
    const parsed = Number(raw);
    if (raw.trim() && remainingOrder.includes(parsed)) {
      onTapChunk(parsed);
    }
  };

  return (
    <div className="rush-panel rush-chunks animate-pop space-y-4 p-3.5 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-honey">
          <Zap className="size-3.5" /> Ghép cụm từ · {wave.level}
        </span>
        <span className="text-xs font-extrabold text-honey">Năng lượng {chargePct}%</span>
      </div>

      {/* Mini Sprint Track Driven by Chunk Progress */}
      <div className="rush-sprint relative overflow-hidden rounded-2xl border border-white/10 px-4 py-3 sm:p-6">
        <div className="relative flex h-16 items-center">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/12">
            <div
              className="h-full rounded-full bg-gradient-to-r from-tangerine via-peach to-[#FACC15] transition-all duration-300"
              style={{ width: `${chargePct}%` }}
            />
          </div>
          <span className="ml-2 inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-[#FACC15]/20 text-[#FACC15] ring-1 ring-[#FACC15]/40">
            <Flag className="size-4" />
          </span>
          <div
            className="pointer-events-none absolute top-0 -translate-x-1/2 motion-safe:transition-[left] motion-safe:duration-300 motion-safe:ease-out"
            style={{ left: `${Math.min(88, Math.max(8, chargePct * 0.8 + 8))}%` }}
          >
            <SonaRunnerSprite
              mood={mood}
              leanDeg={chargePct > 0 && chargePct < 100 ? 10 : 0}
              boost={fever || chargePct === 100}
              size="sm"
            />
          </div>
        </div>
      </div>

      <p className="py-1 text-center font-display text-lg font-black text-white sm:py-3 sm:text-2xl">
        “{wave.vi}”
      </p>

      {/* Magnetic Launch Rail Slots (Drop Target) */}
      <div
        onDragOver={(e) => {
          if (answered) return;
          e.preventDefault();
          setDragOverSlot(true);
        }}
        onDragLeave={() => setDragOverSlot(false)}
        onDrop={onDropOnSlot}
        className={cn(
          "rush-slots flex flex-wrap gap-2 rounded-2xl border-2 bg-[#151332] p-2 transition-colors sm:p-4",
          dragOverSlot ? "border-honey bg-honey/15" : "border-violet-300/25",
        )}
      >
        {wave.chunks.map((_, slotIdx) => {
          const filledIdx = chosenChunks[slotIdx];
          const isNext = slotIdx === chosenChunks.length && !answered;
          return (
            <div
              key={slotIdx}
              className={cn(
                "flex min-h-12 min-w-[4.4rem] flex-1 sm:min-h-16 sm:min-w-24 items-center justify-center rounded-xl border-2 px-3 py-2 text-center text-sm font-extrabold transition-all",
                filledIdx !== undefined
                  ? "animate-pop border-honey bg-honey/20 text-[#ECFCCB] shadow-[0_0_12px_rgba(255,206,133,0.3)]"
                  : isNext
                    ? cn(
                        "border-dashed text-orange-200",
                        dragOverSlot
                          ? "scale-[1.03] border-[#FACC15] bg-[#FACC15]/20"
                          : "border-peach bg-peach/10",
                      )
                    : "border-dashed border-white/15 bg-white/[0.03] text-white/30",
              )}
            >
              {filledIdx !== undefined
                ? wave.chunks[filledIdx]
                : isNext
                  ? "Ô " + (slotIdx + 1)
                  : `#${slotIdx + 1}`}
            </div>
          );
        })}
      </div>

      {/* Floating Draggable Energy Tile Deck */}
      <div className="space-y-3 sm:py-3">
        <div className="flex flex-wrap justify-center gap-3">
          {remainingOrder.map((origIdx, visIdx) => {
            const isBounced = bouncedChunk === origIdx;
            return (
              <button
                key={origIdx}
                type="button"
                draggable={!answered}
                disabled={answered}
                onDragStart={(e) => onDragStart(e, origIdx)}
                onClick={() => onTapChunk(origIdx)}
                className={cn(
                  "inline-flex min-h-12 cursor-grab items-center gap-2 rounded-xl border px-3 py-2.5 text-sm sm:px-4 sm:text-base font-extrabold transition-all active:scale-95 active:cursor-grabbing",
                  isBounced
                    ? "animate-shake border-destructive bg-destructive/30 text-white"
                    : "border-[#9981f7] bg-[#563ba9] text-white shadow-[0_4px_0_#342265] hover:-translate-y-0.5 hover:border-honey hover:bg-[#6848cc]",
                )}
              >
                <span className="inline-flex size-5 items-center justify-center rounded-md bg-white/15 font-mono text-[10px] font-black text-honey">
                  {visIdx + 1}
                </span>
                <span lang="en">{wave.chunks[origIdx]}</span>
              </button>
            );
          })}
        </div>
        {!answered && (
          <p className="pt-1 text-center text-xs font-semibold text-violet-100/80">
            Chọn hoặc kéo cụm từ vào ô sáng theo thứ tự.
          </p>
        )}
      </div>
    </div>
  );
}
