import { Flame, Pause, Play, ShieldCheck, Snowflake, Swords } from "lucide-react";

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

const KEY_HINTS: Record<RushWave["kind"], string[]> = {
  vietlish: ["← / → (A / D): Chuyển làn", "Space / Enter: Lao xuyên cổng", "1 / 2: Chọn nhanh"],
  reflex: ["↑ / ↓ (W / S): Đổi tâm ngắm", "1 / 2 / 3 hoặc Space: Bắn", "Đồng hồ chờ phát xong câu"],
  chunks: ["Chạm hoặc kéo thả vào ô sáng", "Phím 1–5: Chọn nhanh cụm", "Sai thứ tự: -1 giây"],
  boss: ["Bấm micro đọc câu mẫu", "Hoặc gõ câu khi ồn ào", "Hạ Boss hồi 1 ❤️ + 1 ❄️"],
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
  const comboChargePct = Math.min(100, (combo / 5) * 100);
  const canUsePower = waveKind !== "boss" && !answered;
  const paceMeta = RUSH_PACES[pace];

  // Show full 10 waves in Daily mode, or a rolling 10-slot window in Endless mode
  const totalSlots = mode === "daily" ? deckLength : 10;
  const windowStart = mode === "daily" ? 0 : Math.floor(waveIdx / 10) * 10;

  return (
    <aside className="hidden space-y-3 lg:block">
      {/* Live Sona Companion Card */}
      <div className="rounded-3xl border border-white/12 bg-white/[0.06] p-4 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <SonaBotMascot
            mood={sonaMood}
            level={bossLevel}
            characters={bossTypedLen}
            size="md"
            className="h-16 w-16 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <span className="inline-flex items-center rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-extrabold text-honey">
              Nhịp: {paceMeta.label}
            </span>
            <p className="mt-1.5 text-xs font-extrabold leading-snug text-orange-50">
              {sonaCallout}
            </p>
          </div>
        </div>

        {/* Combo Fever Gauge */}
        <div className="mt-3.5 space-y-1.5 border-t border-white/10 pt-3">
          <div className="flex items-center justify-between text-[11px] font-bold">
            <span className={cn("inline-flex items-center gap-1", fever ? "text-[#FACC15]" : "text-stone-300")}>
              <Flame className="size-3.5" /> {fever ? "FEVER ĐANG CHÁY" : `Nạp Fever (${combo}/5)`}
            </span>
            {feverShield && (
              <span className="inline-flex items-center gap-1 rounded-full bg-cyan-400/20 px-2 py-0.5 text-[10px] font-extrabold text-cyan-200">
                <ShieldCheck className="size-3" /> Khiên
              </span>
            )}
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white/10">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-300",
                fever ? "bg-gradient-to-r from-[#FF6B3D] to-[#FACC15]" : "bg-peach",
              )}
              style={{ width: `${comboChargePct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Wave Mini-Map */}
      <div className="rounded-3xl border border-white/12 bg-white/[0.06] p-4 backdrop-blur-md">
        <div className="mb-2.5 flex items-center justify-between text-[11px] font-bold text-stone-300">
          <span>Bản đồ màn chơi</span>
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
                          ? "scale-105 border-honey bg-tangerine text-white shadow"
                          : isBossSlot
                            ? "border-[#FF6B3D]/40 bg-[#FF6B3D]/15 text-[#FF8A65]"
                            : "border-white/10 bg-white/[0.04] text-stone-400",
                )}
              >
                {isBossSlot && !entry ? <Swords className="size-3.5" /> : idx + 1}
              </span>
            );
          })}
        </div>
      </div>

      {/* Power-Ups & Controls */}
      <div className="rounded-3xl border border-white/12 bg-white/[0.06] p-4 backdrop-blur-md space-y-2.5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-stone-300">Kỹ năng</p>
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

        <div className="border-t border-white/10 pt-2.5">
          <p className="mb-1.5 text-[11px] font-bold text-stone-300">Điều khiển màn này</p>
          <ul className="space-y-1 text-[11px] text-stone-300/90">
            {KEY_HINTS[waveKind].map((h) => (
              <li key={h} className="flex items-center gap-1.5">
                <span className="size-1 shrink-0 rounded-full bg-honey" />
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  );
}
