import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Headphones,
  Lightbulb,
  Play,
  Sparkles,
  Square,
  TrendingUp,
  Turtle,
  Volume2,
  Wrench,
} from "lucide-react";

import { Ring } from "@/components/learn/bits";
import { alignSpeech } from "@/lib/curriculum";
import {
  ISSUE_CATEGORY_META,
  VERDICT_META,
  type SpeakingEvaluation,
  type SpeakingScores,
} from "@/lib/speaking-eval";
import { speak, playRecording } from "@/lib/speech";
import { cn } from "@/lib/utils";

const METRICS: { key: keyof SpeakingScores; label: string }[] = [
  { key: "pronunciation", label: "Phát âm" },
  { key: "fluency", label: "Trôi chảy" },
  { key: "accuracy", label: "Chính xác" },
  { key: "naturalness", label: "Tự nhiên" },
];

function barTone(score: number) {
  if (score >= 85) return "bg-success";
  if (score >= 70) return "bg-primary";
  if (score >= 50) return "bg-accent";
  return "bg-destructive";
}

function scoreTextTone(score: number) {
  if (score >= 85) return "text-success";
  if (score >= 70) return "text-primary";
  if (score >= 50) return "text-accent";
  return "text-destructive";
}

interface ScorecardProps {
  playSample?: (text: string, speed: number) => void;
  evaluation: SpeakingEvaluation;
  targetEn: string;
  /** Optional blob URL of the learner's own recording for side-by-side self-monitoring. */
  userAudioUrl?: string | null | undefined;
  /** Previous attempt score on this same sentence so retries can highlight progress. */
  previousScore?: number | null | undefined;
  /** Hide word-by-word strict diff when learner is creating a personalized sentence. */
  showWordDiff?: boolean;
  compact?: boolean;
}

export function SpeakingScorecard({
  playSample = speak,
  evaluation,
  targetEn,
  userAudioUrl,
  previousScore,
  showWordDiff = true,
  compact = false,
}: ScorecardProps) {
  const [playingUser, setPlayingUser] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setFailed(false);
    return () => stopRef.current?.();
  }, [userAudioUrl]);
  const toggleUserAudio = () => {
    if (playingUser) {
      stopRef.current?.();
      return;
    }
    if (!userAudioUrl) return;
    setPlayingUser(true);
    setFailed(false);
    stopRef.current = playRecording(
      userAudioUrl,
      () => setPlayingUser(false),
      () => {
        setPlayingUser(false);
        setFailed(true);
      },
    );
  };
  const acoustic = evaluation.mode === "audio" && evaluation.source === "ai";
  const verdict = VERDICT_META[evaluation.verdict];
  const delta = typeof previousScore === "number" ? evaluation.overallScore - previousScore : null;
  const alignment =
    showWordDiff && !evaluation.silent && evaluation.transcript
      ? alignSpeech(evaluation.transcript, targetEn)
      : null;

  return (
    <div
      className={cn(
        "animate-pop rounded-3xl border border-border bg-card text-left shadow-card",
        compact ? "space-y-3.5 p-4" : "space-y-4 p-4 sm:p-5",
      )}
    >
      {/* Header: Overall Score Ring + 4 Sub-score Bars */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3.5">
          <Ring
            value={evaluation.overallScore}
            size={compact ? 72 : 82}
            stroke={7}
            barClass={verdict.ringCls}
          >
            <div className="text-center leading-none">
              <span
                className={cn(
                  "block font-display font-black tabular-nums",
                  compact ? "text-xl" : "text-2xl",
                  scoreTextTone(evaluation.overallScore),
                )}
              >
                {evaluation.overallScore}
              </span>
              <span className="text-[10px] font-bold text-muted-foreground">/100</span>
            </div>
          </Ring>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={cn("rounded-full px-2.5 py-0.5 text-xs font-extrabold", verdict.toneCls)}
              >
                {verdict.label}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
                <Sparkles className="size-3 text-primary" />
                {evaluation.source === "ai"
                  ? evaluation.mode === "audio"
                    ? "AI chấm giọng nói"
                    : "AI chấm câu"
                  : "Đối chiếu từ"}
              </span>
            </div>
            {delta !== null && delta !== 0 && (
              <p
                className={cn(
                  "inline-flex items-center gap-1 text-xs font-bold",
                  delta > 0 ? "text-success" : "text-muted-foreground",
                )}
              >
                <TrendingUp className="size-3.5" />
                {delta > 0 ? `+${delta} điểm so với lần trước` : `${delta} điểm so với lần trước`}
              </p>
            )}
          </div>
        </div>

        {/* 4 Criteria Mini Bars */}
        <div className="grid flex-1 grid-cols-2 gap-x-4 gap-y-2.5">
          {METRICS.filter(
            (m) =>
              acoustic ||
              m.key === "accuracy" ||
              (evaluation.source === "ai" && m.key === "naturalness"),
          ).map((m) => {
            const val = evaluation.scores[m.key];

            return (
              <div key={m.key}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-muted-foreground">
                    {evaluation.source === "local" ? "Khớp từ" : m.label}
                  </span>
                  <span className={cn("font-extrabold tabular-nums", scoreTextTone(val))}>
                    {val}
                  </span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-secondary">
                  <div
                    className={cn("h-full rounded-full transition-all duration-500", barTone(val))}
                    style={{ width: `${val}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {!acoustic && (
        <p className="text-xs font-semibold text-muted-foreground">
          Lượt này chưa đánh giá phát âm hoặc độ trôi chảy.
        </p>
      )}
      {failed && <p role="alert">Không mở được bản ghi trên thiết bị này.</p>}
      <div className="flex flex-wrap items-center gap-2 border-y border-border/70 py-2.5">
        {userAudioUrl && (
          <button
            type="button"
            onClick={toggleUserAudio}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-colors",
              playingUser
                ? "bg-destructive text-white"
                : "bg-primary-soft text-primary hover:bg-primary hover:text-primary-foreground",
            )}
          >
            {playingUser ? (
              <Square className="size-3 fill-current" />
            ) : (
              <Play className="size-3 fill-current" />
            )}
            {playingUser ? "Đang phát giọng bạn" : "Nghe lại giọng bạn"}
          </button>
        )}
        <button
          type="button"
          onClick={() => playSample(targetEn, 0.95)}
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-bold text-foreground transition-colors hover:border-primary/40 hover:text-primary"
        >
          <Volume2 className="size-3.5 text-primary" /> Nghe giọng mẫu
        </button>
        <button
          type="button"
          onClick={() => playSample(targetEn, 0.65)}
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-bold text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
        >
          <Turtle className="size-3.5" /> 0.65x Chậm
        </button>
      </div>

      {/* Verbatim Transcript + Interactive Word-Level Diff */}
      <div className="space-y-2 rounded-2xl bg-background/80 p-3.5">
        <p className="flex items-start gap-1.5 text-xs font-semibold text-muted-foreground">
          <Headphones className="mt-0.5 size-3.5 shrink-0 text-primary" />
          <span>
            {evaluation.mode === "text"
              ? "Câu bạn gõ"
              : evaluation.source === "local"
                ? "Trình duyệt nhận được"
                : "AI nghe được"}{" "}
            <span className="font-bold text-foreground">“{evaluation.transcript || "…"}”</span>
          </span>
        </p>

        {alignment && alignment.words.length > 0 && (
          <div>
            <div className="flex flex-wrap gap-1.5" aria-label="Đối chiếu từng từ với câu mẫu">
              {alignment.words.map((w, idx) => (
                <button
                  key={`${w.word}-${idx}`}
                  type="button"
                  onClick={() => playSample(w.word, 0.72)}
                  title="Chạm để nghe phát âm chậm từ này"
                  className={cn(
                    "rounded-lg px-2 py-0.5 text-sm font-extrabold transition-transform active:scale-95",
                    w.matched
                      ? "bg-success-soft text-success hover:brightness-95"
                      : "bg-destructive-soft text-destructive underline decoration-wavy underline-offset-2 hover:brightness-95",
                  )}
                >
                  {w.word}
                </button>
              ))}
            </div>
            {alignment.extra.length > 0 && (
              <p className="mt-2 text-xs font-semibold text-muted-foreground">
                Từ thừa hoặc khác mẫu · {alignment.extra.join(" · ")}
              </p>
            )}
            {alignment.missing.length > 0 && (
              <p className="mt-1.5 text-[11px] text-muted-foreground">
                Chạm vào từng từ màu đỏ để nghe mẫu chậm và đọc tách âm rõ hơn.
              </p>
            )}
          </div>
        )}
      </div>

      {/* AI Coach Summary & Strengths */}
      <div className="space-y-2">
        <p className="text-sm font-bold leading-relaxed text-foreground">{evaluation.summaryVi}</p>
        {evaluation.strengthsVi.length > 0 && (
          <ul className="space-y-1">
            {evaluation.strengthsVi.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground"
              >
                <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-success" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Prioritized Issues & Concrete Fixes */}
      {evaluation.issues.length > 0 && (
        <div className="space-y-2.5">
          <p className="flex items-center gap-1.5 text-xs font-extrabold text-foreground">
            <Wrench className="size-3.5 text-accent" /> Điểm cần sửa &amp; cách khắc phục
          </p>
          <ul className="space-y-2.5">
            {evaluation.issues.map((issue, idx) => {
              const meta = ISSUE_CATEGORY_META[issue.category];
              return (
                <li
                  key={`${issue.title}-${idx}`}
                  className={cn(
                    "rounded-2xl border border-border/80 border-l-4 bg-background/70 p-3.5",
                    meta.borderCls,
                  )}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[11px] font-bold",
                        meta.badgeCls,
                      )}
                    >
                      {meta.label}
                    </span>
                    <span className="text-sm font-extrabold text-foreground">{issue.title}</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    {issue.problem}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-foreground">
                    <span className="font-extrabold text-primary">Cách khắc phục: </span>
                    {issue.fix}
                  </p>
                  {issue.drillPhrase && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-2 rounded-xl bg-card px-3 py-2 ring-1 ring-border/70">
                      <span className="text-xs font-extrabold text-foreground">
                        “{issue.drillPhrase}”
                      </span>
                      {issue.ipa && (
                        <span className="font-mono text-xs text-primary">{issue.ipa}</span>
                      )}
                      <div className="ml-auto flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => playSample(issue.drillPhrase!, 0.92)}
                          className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-1 text-[11px] font-bold text-primary hover:bg-primary hover:text-primary-foreground"
                        >
                          <Volume2 className="size-3" /> Nghe
                        </button>
                        <button
                          type="button"
                          onClick={() => playSample(issue.drillPhrase!, 0.62)}
                          className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-1 text-[11px] font-bold text-muted-foreground hover:text-foreground"
                        >
                          🐢 Chậm
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Optional Native Upgrade */}
      {evaluation.betterVersion && (
        <div className="flex items-start gap-2.5 rounded-2xl bg-primary-soft/75 p-3.5">
          <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-extrabold text-primary">Gợi ý nói tự nhiên hơn</p>
            <p className="mt-0.5 text-sm font-extrabold text-foreground">
              {evaluation.betterVersion}
            </p>
            {evaluation.betterVersionVi && (
              <p className="mt-0.5 text-xs text-muted-foreground">{evaluation.betterVersionVi}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => playSample(evaluation.betterVersion!, 0.92)}
            aria-label="Nghe câu gợi ý tự nhiên hơn"
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform active:scale-95"
          >
            <Volume2 className="size-4" />
          </button>
        </div>
      )}

      {/* Concrete Next Step */}
      {evaluation.nextStepVi && (
        <p className="flex items-start gap-2 rounded-xl bg-accent-soft/80 px-3 py-2 text-xs font-semibold text-foreground">
          <Lightbulb className="mt-0.5 size-3.5 shrink-0 text-accent" />
          <span>
            <b>Bước tiếp theo:</b> {evaluation.nextStepVi}
          </span>
        </p>
      )}
    </div>
  );
}

const BAR_WEIGHTS = [0.35, 0.62, 0.85, 1, 0.78, 0.94, 0.68, 1, 0.84, 0.58, 0.9, 0.44];

/** Compact live acoustic volume meter used during active microphone capture. */
export function LiveMicBars({ level, active }: { level: number; active: boolean }) {
  return (
    <div className="flex h-8 items-center justify-center gap-1" aria-hidden>
      {BAR_WEIGHTS.map((w, i) => {
        const dynamic = active ? Math.max(0.18, Math.min(1, 0.22 + level * w * 1.15)) : 0.16;
        return (
          <span
            key={i}
            className={cn(
              "w-1.5 rounded-full transition-all duration-100",
              active ? "bg-destructive" : "bg-border",
            )}
            style={{ height: `${Math.round(dynamic * 28)}px` }}
          />
        );
      })}
    </div>
  );
}
