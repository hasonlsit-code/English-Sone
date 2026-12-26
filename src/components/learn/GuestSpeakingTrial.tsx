import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Keyboard, Loader2, Mic, Send, Sparkles, Square, Turtle, Volume2 } from "lucide-react";

import { SonaAvatar } from "@/components/chat/SonaAvatar";
import { chatMood, relaxed, sonaSpeechEvents, type SonaExpression } from "@/lib/sona-expression";
import { LiveMicBars, SpeakingScorecard } from "@/components/talk/SpeakingScorecard";
import { Button } from "@/components/ui/button";
import {
  GUEST_AI_MAX_TURNS,
  GUEST_TRIAL_SCENARIOS,
  evaluateGuestSpeaking,
  getGuestAiRemaining,
  markGuestAiUsed,
  type GuestTrialScenario,
} from "@/lib/guest-trial";
import { canListen, listenOnce } from "@/lib/listen";
import { buildLocalSpeakingEvaluation, type SpeakingEvaluation } from "@/lib/speaking-eval";
import { speak, stopSpeaking } from "@/lib/speech";
import { cn } from "@/lib/utils";
import { trackVisitor } from "@/lib/visitors";
import {
  canRecordWebAudio,
  startWebAudioCapture,
  unlockWebSpeech,
  type WebAudioCapture,
} from "@/lib/web-voice";

function formatSec(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

export function GuestSpeakingTrial({
  initialScenario,
  allowPicker = false,
  compact = false,
  onScored,
  onExpressionChange,
}: {
  initialScenario?: GuestTrialScenario | undefined;
  allowPicker?: boolean;
  compact?: boolean;
  onExpressionChange?: (expression: SonaExpression) => void;
  onScored?: (evaluation: SpeakingEvaluation) => void;
}) {
  const [scenario, setScenario] = useState<GuestTrialScenario>(
    () => initialScenario ?? GUEST_TRIAL_SCENARIOS[0]!,
  );
  const [phase, setPhase] = useState<"idle" | "recording" | "evaluating">("idle");
  const [level, setLevel] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [remaining, setRemaining] = useState<number>(() => getGuestAiRemaining());
  const [evaluation, setEvaluation] = useState<SpeakingEvaluation | null>(null);
  const [previousScore, setPreviousScore] = useState<number | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [textMode, setTextMode] = useState(false);
  const [typedAnswer, setTypedAnswer] = useState("");

  const [focused, setFocused] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const mood = chatMood({
    speaking,
    listening: phase === "recording",
    waiting: phase === "evaluating",
    focused: textMode && focused,
  });
  useEffect(
    () => onExpressionChange?.({ mood, characters: typedAnswer.length }),
    [onExpressionChange, mood, typedAnswer.length],
  );
  useEffect(() => () => onExpressionChange?.(relaxed), [onExpressionChange]);

  const playSample = (text: string, rate: number, alt = false) => {
    speak(text, rate, { alt, ...sonaSpeechEvents(setSpeaking, true, false) });
  };

  const captureRef = useRef<WebAudioCapture | null>(null);
  const speechStopRef = useRef<(() => void) | null>(null);
  const audioUrlRef = useRef<string | null>(null);

  useEffect(() => {
    if (initialScenario && initialScenario.id !== scenario.id) {
      setScenario(initialScenario);
      setEvaluation(null);
      setPreviousScore(null);
      setError(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialScenario?.id]);

  useEffect(() => {
    return () => {
      captureRef.current?.cancel();
      speechStopRef.current?.();
      stopSpeaking();
      if (audioUrlRef.current) {
        try {
          URL.revokeObjectURL(audioUrlRef.current);
        } catch {
          /* ignore */
        }
      }
    };
  }, []);

  const applyEvaluation = (res: SpeakingEvaluation, nextUrl?: string | null) => {
    if (audioUrlRef.current && audioUrlRef.current !== nextUrl) {
      try {
        URL.revokeObjectURL(audioUrlRef.current);
      } catch {
        /* ignore */
      }
    }
    audioUrlRef.current = nextUrl ?? null;
    setAudioUrl(nextUrl ?? null);
    setPreviousScore((prev) => (evaluation ? evaluation.overallScore : prev));
    setEvaluation(res);
    trackVisitor("speak_done", scenario.id);
    onScored?.(res);
  };

  const evaluatePayload = async (payload: {
    audioBase64?: string;
    mimeType?: string;
    audioUrl?: string;
    text?: string;
  }) => {
    setPhase("evaluating");
    setError(null);

    if (getGuestAiRemaining() <= 0) {
      if (payload.text) {
        const { evaluation: local } = buildLocalSpeakingEvaluation(
          payload.text,
          scenario.targetEn,
          {
            ipa: scenario.ipa,
            pronunciationTip: scenario.pronunciationTip,
            vietlishWrong: scenario.vietlishWrong,
            vietlishWhy: scenario.vietlishWhy,
            mode: "text",
          },
        );
        applyEvaluation(local, null);
        setTypedAnswer("");
        setPhase("idle");
        return;
      }
      if (payload.audioUrl) {
        try {
          URL.revokeObjectURL(payload.audioUrl);
        } catch {
          /* ignore */
        }
      }
      setError(
        "Bạn đã dùng hết 2 lượt chấm AI miễn phí cho khách. Tạo tài khoản miễn phí để luyện nói AI không giới hạn nhé!",
      );
      setPhase("idle");
      return;
    }

    try {
      const res = await evaluateGuestSpeaking({
        trialId: scenario.id,
        audioBase64: payload.audioBase64,
        mimeType: payload.mimeType,
        text: payload.text,
      });

      if (res.silent) {
        if (payload.audioUrl) {
          try {
            URL.revokeObjectURL(payload.audioUrl);
          } catch {
            /* ignore */
          }
        }
        setError(res.summaryVi || "Sona chưa nghe rõ giọng bạn — hãy nói gần micro và rõ hơn nhé.");
        setPhase("idle");
        return;
      }

      const left = markGuestAiUsed();
      setRemaining(left);
      applyEvaluation(res, payload.audioUrl ?? null);
      setTypedAnswer("");
      setPhase("idle");
    } catch (err) {
      if (payload.text) {
        const { evaluation: local } = buildLocalSpeakingEvaluation(
          payload.text,
          scenario.targetEn,
          {
            ipa: scenario.ipa,
            pronunciationTip: scenario.pronunciationTip,
            mode: "text",
          },
        );
        applyEvaluation(local, null);
        setTypedAnswer("");
        setPhase("idle");
        return;
      }
      if (payload.audioUrl) {
        try {
          URL.revokeObjectURL(payload.audioUrl);
        } catch {
          /* ignore */
        }
      }
      setError(
        err instanceof Error
          ? err.message
          : "Không kết nối được AI chấm nói lúc này. Bạn thử lại hoặc gõ câu nhé.",
      );
      setPhase("idle");
    }
  };

  const stopAndGrade = async () => {
    const cap = captureRef.current;
    if (!cap) return;
    captureRef.current = null;
    setLevel(0);
    setElapsedMs(0);
    setPhase("evaluating");

    try {
      const audio = await cap.stop();
      await evaluatePayload({
        audioBase64: audio.base64,
        mimeType: audio.mimeType,
        audioUrl: audio.audioUrl,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Chưa thu được âm thanh, bạn thử nói lại nhé.");
      setPhase("idle");
    }
  };

  const startRecording = async () => {
    if (phase === "evaluating") return;
    unlockWebSpeech();
    stopSpeaking();
    setError(null);

    if (canRecordWebAudio() && remaining > 0) {
      try {
        const cap = await startWebAudioCapture({
          createPlaybackUrl: true,
          onLevel: (lvl, ms) => {
            setLevel(lvl);
            setElapsedMs(ms);
            if (ms >= 15_000 && captureRef.current === cap) {
              void stopAndGrade();
            }
          },
          onAutoStop: () => {
            void stopAndGrade();
          },
        });
        captureRef.current = cap;
        setPhase("recording");
        return;
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Không truy cập được micro trên thiết bị này.",
        );
        setPhase("idle");
        return;
      }
    }

    if (canListen()) {
      setPhase("recording");
      const req = listenOnce("en-US");
      speechStopRef.current = req.stop;
      try {
        const alts = await req.promise;
        const { evaluation: local } = buildLocalSpeakingEvaluation(
          alts[0] ?? "",
          scenario.targetEn,
          {
            ipa: scenario.ipa,
            pronunciationTip: scenario.pronunciationTip,
          },
        );
        applyEvaluation(local, null);
        setPhase("idle");
      } catch {
        setError("Chưa nhận diện được giọng nói. Bạn thử lại hoặc gõ câu trả lời nhé.");
        setPhase("idle");
      } finally {
        speechStopRef.current = null;
      }
      return;
    }

    setTextMode(true);
    setError("Trình duyệt không hỗ trợ ghi âm — bạn gõ câu bên dưới để Sona AI chấm thử nhé.");
  };

  const toggleMic = () => {
    if (phase === "recording") {
      if (captureRef.current) void stopAndGrade();
      else speechStopRef.current?.();
      return;
    }
    void startRecording();
  };

  return (
    <div className={cn("space-y-3.5", compact && "space-y-3")}>
      {allowPicker && (
        <div className="flex flex-wrap gap-1.5">
          {GUEST_TRIAL_SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => {
                captureRef.current?.cancel();
                captureRef.current = null;
                stopSpeaking();
                setPhase("idle");
                setScenario(sc);
                setEvaluation(null);
                setPreviousScore(null);
                setError(null);
              }}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-bold transition-colors",
                sc.id === scenario.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
              )}
            >
              {sc.label}
            </button>
          ))}
        </div>
      )}

      {/* Partner Prompt Bubble */}
      <div className="rounded-2xl border border-border bg-background/90 p-3.5">
        <div className="flex items-start justify-between gap-2">
          {!onExpressionChange && (
            <SonaAvatar mood={mood} characters={typedAnswer.length} className="size-11" />
          )}
          <div className="min-w-0 flex-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-primary">
              <Sparkles className="size-3.5" /> {scenario.partnerName} nói với bạn
            </span>
            <p lang="en" className="mt-1 font-bold text-foreground">
              “{scenario.partnerPromptEn}”
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">{scenario.partnerPromptVi}</p>
          </div>
          <button
            type="button"
            onClick={() => playSample(scenario.partnerPromptEn, 0.92, true)}
            aria-label="Nghe câu hỏi của đối thoại"
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary hover:bg-primary hover:text-primary-foreground"
          >
            <Volume2 className="size-4" />
          </button>
        </div>
      </div>

      {/* Learner Speaking Prompt + Mic Dock */}
      <div className="rounded-2xl border-2 border-primary/30 bg-card p-4 text-center shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 text-left">
          <span className="text-xs font-extrabold text-primary">Đến lượt bạn đáp lại</span>
          <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-[11px] font-bold text-primary">
            Còn {remaining}/{GUEST_AI_MAX_TURNS} lượt chấm AI miễn phí
          </span>
        </div>

        <p
          lang="en"
          className="mt-2.5 font-display text-lg font-extrabold text-foreground sm:text-xl"
        >
          {scenario.targetEn}
        </p>
        <p className="mt-0.5 font-mono text-xs text-primary">{scenario.ipa}</p>
        <p className="mt-1 text-xs text-muted-foreground">{scenario.targetVi}</p>

        <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => playSample(scenario.targetEn, 0.95)}
            className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-3 py-1 text-xs font-bold text-primary hover:bg-primary hover:text-primary-foreground"
          >
            <Volume2 className="size-3.5" /> Nghe mẫu
          </button>
          <button
            type="button"
            onClick={() => playSample(scenario.targetEn, 0.65)}
            className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-xs font-bold text-muted-foreground hover:text-foreground"
          >
            <Turtle className="size-3.5" /> Nghe chậm
          </button>
        </div>

        {!textMode ? (
          <div className="mt-3.5 flex flex-col items-center gap-2">
            <LiveMicBars level={level} active={phase === "recording"} />
            <button
              type="button"
              disabled={phase === "evaluating"}
              onClick={toggleMic}
              className={cn(
                "inline-flex h-13 min-w-52 items-center justify-center gap-2 rounded-full px-5 text-sm font-extrabold text-white shadow-pop transition-all active:scale-95 disabled:opacity-60",
                phase === "recording"
                  ? "bg-destructive ring-4 ring-destructive/25"
                  : "bg-brand hover:brightness-105",
              )}
            >
              {phase === "evaluating" ? (
                <>
                  <Loader2 className="size-4 animate-spin" /> Sona AI đang nghe &amp; chấm…
                </>
              ) : phase === "recording" ? (
                <>
                  <Square className="size-3.5 fill-current" /> Dừng &amp; chấm điểm (
                  {formatSec(elapsedMs)})
                </>
              ) : (
                <>
                  <Mic className="size-4" />{" "}
                  {evaluation ? "Nói lại để cải thiện điểm" : "Bấm nói thử 10–15s cùng Sona"}
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                captureRef.current?.cancel();
                captureRef.current = null;
                setTextMode(true);
                setError(null);
              }}
              className="inline-flex min-h-10 items-center gap-1 text-sm font-bold text-primary hover:underline"
            >
              <Keyboard className="size-3.5" /> Không tiện bật mic? Gõ câu để AI chấm
            </button>
          </div>
        ) : (
          <form
            className="mx-auto mt-3.5 max-w-md space-y-2 text-left"
            onSubmit={(e) => {
              e.preventDefault();
              const trimmed = typedAnswer.trim();
              if (!trimmed || phase === "evaluating") return;
              void evaluatePayload({ text: trimmed });
            }}
          >
            <div className="flex gap-2">
              <input
                value={typedAnswer}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                onChange={(e) => setTypedAnswer(e.target.value)}
                placeholder="Gõ câu trả lời tiếng Anh của bạn…"
                disabled={phase === "evaluating"}
                className="h-11 min-w-0 flex-1 rounded-xl border border-input bg-background px-3 text-sm font-semibold outline-none focus:ring-2 focus:ring-primary"
              />
              <Button type="submit" disabled={!typedAnswer.trim() || phase === "evaluating"}>
                {phase === "evaluating" ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Send className="size-4" />
                )}
                Chấm
              </Button>
            </div>
            <button
              type="button"
              onClick={() => {
                setTextMode(false);
                setError(null);
              }}
              className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
            >
              <Mic className="size-3.5" /> Quay lại nói bằng micro
            </button>
          </form>
        )}

        {error && (
          <p className="mt-3 rounded-xl bg-destructive-soft p-2.5 text-xs font-semibold text-destructive">
            {error}
          </p>
        )}
      </div>

      {/* Live AI Scorecard */}
      {evaluation && (
        <SpeakingScorecard
          evaluation={evaluation}
          playSample={playSample}
          targetEn={scenario.targetEn}
          userAudioUrl={audioUrl}
          previousScore={previousScore}
          compact={compact}
        />
      )}

      {remaining === 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-primary/25 bg-primary-soft/75 px-4 py-3 text-xs">
          <p className="font-semibold text-foreground">
            Bạn đã trải nghiệm đủ 2 lượt AI chấm nói miễn phí — tạo tài khoản để luyện không giới
            hạn!
          </p>
          <Button size="sm" asChild>
            <Link to="/auth" search={{ mode: "signup" }}>
              Tạo tài khoản miễn phí
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
}
