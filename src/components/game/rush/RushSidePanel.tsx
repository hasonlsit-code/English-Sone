import {
  Flame,
  Pause,
  Play,
  ShieldCheck,
  Snowflake,
  Swords,
  Flag,
  Check,
  X,
  Keyboard,
} from "lucide-react";

import { SonaBotMascot } from "@/components/chat/SonaBotMascot";
import type { SonaMood } from "@/lib/sona-expression";
import {
  RUSH_PACES,
  type RushMode,
  type RushPace,
  type RushWave,
  type WaveLogEntry,
} from "@/lib/sona-rush";
import { cn } from "@/lib/utils";

interface Props {
  mode: RushMode;
  pace: RushPace;
  waveIdx: number;
  deckLength: number;
  waveKind: RushWave["kind"];
  logs: WaveLogEntry[];
  combo: number;
  fever: boolean;
  feverShield: boolean;
  freezeCharges: number;
  paused: boolean;
  answered: boolean;
  sonaMood: SonaMood;
  sonaCallout: string;
  bossLevel: number;
  bossTypedLen: number;
  onFreeze: () => void;
  onTogglePause: () => void;
}

const KEY_HINTS: Record<RushWave["kind"], [string, string][]> = {
  vietlish: [
    ["← →", "Chuyển làn"],
    ["Space", "Vượt cổng"],
    ["1 2", "Chọn nhanh"],
  ],
  reflex: [
    ["↑ ↓", "Chọn câu đáp"],
    ["Space", "Bắt sóng"],
    ["1 2 3", "Chọn nhanh"],
  ],
  chunks: [
    ["1 – 5", "Chọn cụm từ"],
    ["Kéo thả", "Đưa từ vào ô sáng"],
    ["−1s", "Khi sai thứ tự"],
  ],
  boss: [
    ["Mic", "Đọc câu mẫu"],
    ["Gõ", "Trả lời bằng chữ"],
    ["K.O.", "Hồi tim và thêm lượt +5s"],
  ],
};

/**
 * Right telemetry & power-up panel on desktop for Sona Rush 2.0.
 */
export function RushSidePanel({
  mode,
  pace,
  waveIdx,
  deckLength,
  waveKind,
  logs,
  combo,
  fever,
  feverShield,
  freezeCharges,
  paused,
  answered,
  sonaMood,
  sonaCallout,
  bossLevel,
  bossTypedLen,
  onFreeze,
  onTogglePause,
}: Props) {
  const canUsePower = waveKind !== "boss" && !answered;
  const paceMeta = RUSH_PACES[pace];

  // Show full 10 waves in Daily mode, or a rolling 10-slot window in Endless mode
  const totalSlots = mode === "daily" ? deckLength : 10;
  const windowStart = mode === "daily" ? 0 : Math.floor(waveIdx / 10) * 10;

  return (
    <aside className="rush-side hidden space-y-3 lg:block">
      {/* Live Sona Companion Card */}
      <div className="rush-panel">
        <div className="flex items-center gap-3">
          <SonaBotMascot
            mood={sonaMood}
            level={bossLevel}
            characters={bossTypedLen}
            size="md"
            className="size-[74px] shrink-0 sm:size-[74px]"
          />
          <div className="min-w-0 flex-1">
            <span className="inline-flex items-center rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-extrabold text-honey">
              Sona · Nhịp {paceMeta.label}
            </span>
            <p className="mt-1.5 text-[13px] font-extrabold leading-snug text-white">
              {sonaCallout}
            </p>
          </div>
        </div>

        {/* Combo Fever Gauge */}
        <div className="mt-3.5 space-y-1.5 border-t border-white/10 pt-3">
          <div className="flex items-center justify-between text-[11px] font-bold">
            <span
              className={cn(
                "inline-flex items-center gap-1",
                fever ? "text-[#FACC15]" : "text-stone-300",
              )}
            >
              <Flame className="size-3.5" /> {fever ? "FEVER ĐANG CHÁY" : `Nạp Fever (${combo}/5)`}
            </span>
            {feverShield && (
              <span className="inline-flex items-center gap-1 rounded-full bg-cyan-400/20 px-2 py-0.5 text-[10px] font-extrabold text-cyan-200">
                <ShieldCheck className="size-3" /> Khiên
              </span>
            )}
          </div>
          <div className="flex gap-1.5">
            {Array.from({ length: 5 }, (_, i) => (
              <span
                key={i}
                className={cn(
                  "h-2 flex-1 -skew-x-12 rounded-sm",
                  i < combo ? "bg-gradient-to-r from-orange-500 to-amber-300" : "bg-white/15",
                )}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Wave Mini-Map */}
      <div className="rush-panel">
        <div className="mb-2.5 flex items-center justify-between text-[11px] font-bold text-stone-300">
          <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-white">
            <Flag className="size-4 text-[#bca4ff]" /> Tiến trình
          </span>
          <span className="font-mono text-honey">
            {mode === "daily" ? `${waveIdx + 1}/${deckLength}` : `Màn ${waveIdx + 1}`}
          </span>
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          {Array.from({ length: totalSlots }).map((_, i) => {
            const idx = windowStart + i;
            const entry = logs[idx];
            const isCurrent = idx === waveIdx;
            const isBossSlot = mode === "daily" ? idx === deckLength - 1 : (idx + 1) % 5 === 0;
            return (
              <span
                key={idx}
                className={cn(
                  "flex h-8 items-center justify-center rounded-lg border font-mono text-[11px] font-extrabold transition-all",
                  entry?.outcome === "boss"
                    ? "border-[#FACC15] bg-[#FACC15]/25 text-[#FACC15]"
                    : entry?.outcome === "win"
                      ? "border-[#34D399]/60 bg-[#34D399]/20 text-[#6EE7B7]"
                      : entry?.outcome === "miss"
                        ? "border-destructive/60 bg-destructive/25 text-[#FCA5A5]"
                        : isCurrent
                          ? "border-[#ffe09e] bg-[#ffc267] text-[#391934] shadow-[0_0_12px_#ffb95142]"
                          : isBossSlot
                            ? "border-[#FF6B3D]/40 bg-[#FF6B3D]/15 text-[#FF8A65]"
                            : "border-white/10 bg-white/[0.04] text-[#b4b1cf]",
                )}
              >
                {isBossSlot ? (
                  <Swords aria-label={`Boss màn ${idx + 1}`} className="size-4" />
                ) : entry ? (
                  entry.outcome === "miss" ? (
                    <X className="size-4" aria-label="Sai" />
                  ) : (
                    <Check className="size-4" aria-label="Đúng" />
                  )
                ) : (
                  idx + 1
                )}
              </span>
            );
          })}
        </div>
      </div>

      {/* Power-Ups & Controls */}
      <div className="rush-panel space-y-3">
        <p className="text-sm font-extrabold text-white">Kỹ năng</p>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={!canUsePower || freezeCharges <= 0 || paused}
            onClick={onFreeze}
            className={cn(
              "flex flex-col items-center gap-1 rounded-2xl border p-2.5 text-center transition-all",
              canUsePower && freezeCharges > 0 && !paused
                ? "border-cyan-300/45 bg-cyan-400/20 text-cyan-100 hover:bg-cyan-400/30"
                : "border-white/10 bg-white/[0.04] text-white/30",
            )}
          >
            <Snowflake className="size-4" />
            <span className="text-xs font-extrabold">+5s ({freezeCharges})</span>
            <span className="text-[10px] opacity-80">Phím F</span>
          </button>
          <button
            type="button"
            disabled={!canUsePower}
            onClick={onTogglePause}
            className={cn(
              "flex flex-col items-center gap-1 rounded-2xl border p-2.5 text-center transition-all",
              canUsePower
                ? "border-white/20 bg-white/10 text-white hover:bg-white/20"
                : "border-white/10 bg-white/[0.04] text-white/30",
            )}
          >
            {paused ? <Play className="size-4 fill-current" /> : <Pause className="size-4" />}
            <span className="text-xs font-extrabold">{paused ? "Tiếp tục" : "Tạm dừng"}</span>
            <span className="text-[10px] opacity-80">Phím P</span>
          </button>
        </div>

        <div className="border-t border-white/10 pt-3">
          <p className="mb-2 inline-flex items-center gap-2 text-xs font-extrabold text-white">
            <Keyboard className="size-4 text-[#bca4ff]" />
            Điều khiển
          </p>
          <ul className="space-y-1 text-xs font-bold text-[#d4cde8]">
            {KEY_HINTS[waveKind].map(([keys, label]) => (
              <li key={keys} className="flex items-center justify-between gap-2">
                <span>{label}</span>
                <kbd>{keys}</kbd>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  );
}
