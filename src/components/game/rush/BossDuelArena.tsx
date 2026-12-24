import { Keyboard, Loader2, Mic, Send, Square, Swords, Volume2 } from "lucide-react";

import { LiveMicBars, SpeakingScorecard } from "@/components/talk/SpeakingScorecard";
import { Button } from "@/components/ui/button";
import type { SonaMood } from "@/lib/sona-expression";
import type { RushWave } from "@/lib/sona-rush";
import { PASS_SPEAKING_SCORE, type SpeakingEvaluation } from "@/lib/speaking-eval";
import { cn } from "@/lib/utils";
import { SonaRunnerSprite } from "./SonaRunnerSprite";

interface Props {
  wave: Extract<RushWave, { kind: "boss" }>;
  bossHp: number;
  bossHitAnim: boolean;
  bossPhase: "idle" | "recording" | "evaluating";
  bossLevel: number;
  bossEval: SpeakingEvaluation | null;
  bossAudioUrl: string | null;
  bossError: string | null;
  bossTextMode: boolean;
  bossTyped: string;
  onSetTextMode: (next: boolean) => void;
  onSetTyped: (next: string) => void;
  onFocusChange: (focused: boolean) => void;
  onToggleMic: () => void;
  onSubmitText: (text: string) => void;
  onPlaySample: (text: string, rate: number, alt?: boolean) => void;
  answered: boolean;
  mood: SonaMood;
}

/**
 * Facing Widescreen Boss Duel Stage: Sona (left) with live mic aura vs Boss (right) with segmented HP bar.
 */
export function BossDuelArena({
  wave,
  bossHp,
  bossHitAnim,
  bossPhase,
  bossLevel,
  bossEval,
  bossAudioUrl,
  bossError,
  bossTextMode,
  bossTyped,
  onSetTextMode,
  onSetTyped,
  onFocusChange,
  onToggleMic,
  onSubmitText,
  onPlaySample,
  answered,
  mood,
}: Props) {
  const segments = 10;
  const filledSegments = Math.ceil((bossHp / 100) * segments);

  return (
    <div className="animate-pop space-y-3.5">
      <div className="rush-panel rush-boss p-3 sm:p-5">
        {/* Facing Battle Strip */}
        <div className="rush-versus grid items-center gap-2 rounded-2xl border border-white/15 p-3 sm:grid-cols-[1fr_auto_1fr] sm:gap-4 sm:p-5">
          {/* Left: Player Sona */}
          <div className="flex items-center gap-3">
            <SonaRunnerSprite
              mood={mood}
              level={bossPhase === "recording" ? bossLevel : 0}
              boost={bossPhase === "recording" || bossHp === 0}
              size="md"
            />
            <div>
              <p className="text-xs font-black text-honey">SONA · BẠN</p>
              <p className="text-[11px] font-semibold text-stone-300">
                {bossPhase === "recording"
                  ? "Đang nạp năng lượng…"
                  : bossPhase === "evaluating"
                    ? "Đang tính sát thương…"
                    : `Đạt ≥ ${PASS_SPEAKING_SCORE}đ để K.O.`}
              </p>
            </div>
          </div>

          {/* Center VS Badge */}
          <span className="hidden rounded-full bg-white/10 px-3 py-1 font-display text-xs font-black text-peach sm:inline-flex">
            VS
          </span>

          {/* Right: Boss Challenger & Segmented HP Bar */}
          <div className={cn("space-y-2", bossHitAnim && "animate-boss-hit")}>
            <div className="flex items-center justify-end gap-2.5">
              <div className="text-right">
                <p className="text-xs font-black text-[#ffba93]">BOSS · {wave.who}</p>
                <p className="font-mono text-[11px] font-extrabold text-white">{bossHp}/100 HP</p>
              </div>
              <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#FF6B3D]/25 text-[#FF6B3D] ring-1 ring-[#FF6B3D]/45">
                <Swords className="size-6" />
              </span>
            </div>
            <div className="flex gap-1" aria-label={`Boss còn ${bossHp} máu`}>
              {Array.from({ length: segments }).map((_, i) => (
                <span
                  key={i}
                  className={cn(
                    "h-2.5 flex-1 rounded-sm transition-all duration-300",
                    i < filledSegments
                      ? bossHp <= 40
                        ? "bg-[#FACC15]"
                        : "bg-gradient-to-r from-[#EF4444] to-[#FF6B3D]"
                      : "bg-white/12",
                  )}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Boss Taunt */}
        <div className="mt-3 flex items-start justify-between gap-2 rounded-2xl border border-violet-300/20 bg-[#191635] p-3.5">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-[#ffba93]">{wave.who} thách đấu:</p>
            <p lang="en" className="mt-0.5 text-base font-extrabold text-white sm:text-lg">
              “{wave.promptEn}”
            </p>
            <p className="mt-0.5 text-xs text-stone-300">{wave.promptVi}</p>
          </div>
          <button
            type="button"
            onClick={() => onPlaySample(wave.promptEn, 0.95, true)}
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-honey hover:bg-white/25"
            aria-label="Nghe câu thách đấu của Boss"
          >
            <Volume2 className="size-4" />
          </button>
        </div>

        {/* Attack Command Card */}
        <div className="mt-3 rounded-2xl bg-[#fff8ef] p-3 text-center text-[#27183f] sm:p-5">
          <p className="text-xs font-extrabold text-[#755f52]">
            {bossTextMode ? "Gõ" : "Đọc"} câu sau để hạ Boss · Không giới hạn thời gian
          </p>
          <p lang="en" className="mt-1 font-display text-xl font-black text-[#532bb2] sm:text-2xl">
            {wave.targetEn}
          </p>
          {wave.ipa && <p className="mt-0.5 font-mono text-xs text-[#684b3a]">{wave.ipa}</p>}
          <p className="mt-1 text-xs text-[#755f52]">{wave.targetVi}</p>

          {!answered && (
            <div className="mt-3.5">
              {!bossTextMode ? (
                <div className="flex flex-col items-center gap-2">
                  <LiveMicBars level={bossLevel} active={bossPhase === "recording"} />
                  <button
                    type="button"
                    disabled={bossPhase === "evaluating"}
                    onClick={onToggleMic}
                    className={cn(
                      "inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-extrabold text-white shadow-pop transition-all active:scale-95",
                      bossPhase === "recording"
                        ? "bg-destructive ring-4 ring-destructive/25"
                        : "bg-[#5732c4] hover:brightness-110",
                    )}
                  >
                    {bossPhase === "evaluating" ? (
                      <>
                        <Loader2 className="size-4 animate-spin" /> Đang tính lực sát thương AI…
                      </>
                    ) : bossPhase === "recording" ? (
                      <>
                        <Square className="size-3.5 fill-current" /> Dừng &amp; Bắn Laser!
                      </>
                    ) : (
                      <>
                        <Mic className="size-4" /> Bật micro để nói
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={bossPhase !== "idle"}
                    onClick={() => onSetTextMode(true)}
                    className="inline-flex items-center gap-1 min-h-9 text-xs font-bold text-[#532bb2] hover:underline disabled:opacity-50"
                  >
                    <Keyboard className="size-3.5" /> Gõ câu trả lời thay cho micro
                  </button>
                </div>
              ) : (
                <form
                  className="mx-auto max-w-md space-y-2 text-left"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const trimmed = bossTyped.trim();
                    if (!trimmed || bossPhase === "evaluating") return;
                    onSubmitText(trimmed);
                  }}
                >
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      value={bossTyped}
                      onFocus={() => onFocusChange(true)}
                      onBlur={() => onFocusChange(false)}
                      onChange={(e) => onSetTyped(e.target.value)}
                      placeholder="Gõ câu trả lời tiếng Anh…"
                      disabled={bossPhase === "evaluating"}
                      className="min-h-11 min-w-0 flex-1 rounded-xl border border-[#bdb6da] bg-white px-3 text-base font-semibold text-[#27183f] outline-none focus:ring-2 focus:ring-tangerine"
                    />
                    <Button
                      type="submit"
                      disabled={!bossTyped.trim() || bossPhase === "evaluating"}
                    >
                      {bossPhase === "evaluating" ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <Send className="size-4" />
                      )}
                      Bắn Boss
                    </Button>
                  </div>
                  <button
                    type="button"
                    disabled={bossPhase !== "idle"}
                    onClick={() => onSetTextMode(false)}
                    className="inline-flex items-center gap-1 min-h-9 text-xs font-bold text-[#532bb2] hover:underline disabled:opacity-50"
                  >
                    <Mic className="size-3.5" /> Quay lại nói bằng micro
                  </button>
                </form>
              )}
              {bossError && (
                <p className="mt-2.5 rounded-xl bg-destructive-soft p-2 text-xs font-semibold text-destructive">
                  {bossError}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {bossEval && (
        <div className="text-foreground">
          <SpeakingScorecard
            playSample={onPlaySample}
            evaluation={bossEval}
            targetEn={wave.targetEn}
            userAudioUrl={bossAudioUrl}
            compact
          />
        </div>
      )}
    </div>
  );
}
