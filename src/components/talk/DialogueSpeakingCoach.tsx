import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeftRight,
  ArrowRight,
  Award,
  CheckCircle2,
  Eye,
  EyeOff,
  Gauge,
  Keyboard,
  Loader2,
  Mic,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  Turtle,
  Volume2,
  Wrench,
} from "lucide-react";

import { Ring, speakerInitials } from "@/components/learn/bits";
import { Button } from "@/components/ui/button";
import type { Lesson, Phrase } from "@/data/curriculum";
import { normalizeSentence } from "@/lib/curriculum";
import { canListen, listenOnce } from "@/lib/listen";
import {
  ISSUE_CATEGORY_META,
  PASS_SPEAKING_SCORE,
  VERDICT_META,
  aggregateDialogueReport,
  buildLocalSpeakingEvaluation,
  type DialogueSpeakingReport,
  type DialogueTurnOutcome,
  type SpeakingEvaluation,
} from "@/lib/speaking-eval";
import { speak, stopSpeaking } from "@/lib/speech";
import { cn } from "@/lib/utils";
import {
  canRecordWebAudio,
  evaluateSpeaking,
  startWebAudioCapture,
  unlockWebSpeech,
  type WebAudioCapture,
} from "@/lib/web-voice";
import { LiveMicBars, SpeakingScorecard } from "./SpeakingScorecard";

interface TurnRecord extends DialogueTurnOutcome {
  audioUrl?: string | undefined;
  previousScore?: number | null | undefined;
}

function findMatchingPhrase(lineEn: string, phrases: Phrase[]): Phrase | undefined {
  const normLine = normalizeSentence(lineEn);
  if (!normLine) return undefined;
  return phrases.find((p) => {
    const normPhrase = normalizeSentence(p.en);
    return (
      normPhrase &&
      (normLine === normPhrase || normLine.includes(normPhrase) || normPhrase.includes(normLine))
    );
  });
}

function formatSec(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function DialogueSpeakingCoach({
  lesson,
  onNext,
  onReportChange,
}: {
  lesson: Lesson;
  onNext: () => void;
  onReportChange?: (report: DialogueSpeakingReport | null) => void;
}) {
  const { dialogue } = lesson;
  const [role, setRole] = useState<"A" | "B">(dialogue.you);
  const [hideScript, setHideScript] = useState(false);
  const [peekedLine, setPeekedLine] = useState<number | null>(null);
  const [rate, setRate] = useState<0.8 | 1>(1);
  const [activeTurnIdx, setActiveTurnIdx] = useState(0);
  const [showReport, setShowReport] = useState(false);
  const [expandedPastTurn, setExpandedPastTurn] = useState<number | null>(null);
  const [records, setRecords] = useState<Record<number, TurnRecord>>({});

  // Recording / evaluation state
  const [phase, setPhase] = useState<"idle" | "partner" | "recording" | "evaluating">("idle");
  const [partnerLinePlaying, setPartnerLinePlaying] = useState<number | null>(null);
  const [level, setLevel] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [textMode, setTextMode] = useState(false);
  const [typedAnswer, setTypedAnswer] = useState("");

  const captureRef = useRef<WebAudioCapture | null>(null);
  const speechFallbackStopRef = useRef<(() => void) | null>(null);
  const runIdRef = useRef(0);
  const audioUrlsRef = useRef<Set<string>>(new Set());
  const activeCardRef = useRef<HTMLDivElement | null>(null);

  const learnerLineIndices = useMemo(() => {
    const indices: number[] = [];
    dialogue.lines.forEach(([who], idx) => {
      if (who === role) indices.push(idx);
    });
    return indices;
  }, [dialogue.lines, role]);

  const activeLineIndex = learnerLineIndices[activeTurnIdx] ?? -1;
  const activeLine = activeLineIndex >= 0 ? dialogue.lines[activeLineIndex] : undefined;
  const matchedPhrase = useMemo(
    () => (activeLine ? findMatchingPhrase(activeLine[1], lesson.phrases) : undefined),
    [activeLine, lesson.phrases],
  );

  // Previous partner prompt right before the current learner line
  const partnerPromptEn = useMemo(() => {
    if (activeLineIndex <= 0) return undefined;
    for (let i = activeLineIndex - 1; i >= 0; i--) {
      const line = dialogue.lines[i];
      if (line && line[0] !== role) return line[1];
    }
    return undefined;
  }, [activeLineIndex, dialogue.lines, role]);

  const completedOutcomes = useMemo(
    () =>
      learnerLineIndices
        .map((lineIdx) => records[lineIdx])
        .filter((r): r is TurnRecord => Boolean(r)),
    [learnerLineIndices, records],
  );

  const report = useMemo(
    () => aggregateDialogueReport(completedOutcomes, learnerLineIndices.length),
    [completedOutcomes, learnerLineIndices.length],
  );

  useEffect(() => {
    onReportChange?.(completedOutcomes.length > 0 ? report : null);
  }, [completedOutcomes.length, onReportChange, report]);

  const stopAllHardware = useCallback(() => {
    runIdRef.current += 1;
    stopSpeaking();
    setPartnerLinePlaying(null);
    captureRef.current?.cancel();
    captureRef.current = null;
    speechFallbackStopRef.current?.();
    speechFallbackStopRef.current = null;
    setLevel(0);
    setElapsedMs(0);
  }, []);

  useEffect(() => {
    const urls = audioUrlsRef.current;
    return () => {
      stopAllHardware();
      for (const u of urls) {
        try {
          URL.revokeObjectURL(u);
        } catch {
          /* ignore */
        }
      }
      urls.clear();
    };
  }, [stopAllHardware]);

  // Play the partner lines leading up to the current learner turn
  const playPartnerLeadIn = useCallback(
    (turnPos: number, speed = rate) => {
      const targetLineIdx = learnerLineIndices[turnPos];
      if (targetLineIdx === undefined) return;
      const prevLearnerIdx = turnPos > 0 ? (learnerLineIndices[turnPos - 1] ?? -1) : -1;
      const partnerIndices: number[] = [];
      for (let i = prevLearnerIdx + 1; i < targetLineIdx; i++) {
        if (dialogue.lines[i]?.[0] !== role) partnerIndices.push(i);
      }
      if (partnerIndices.length === 0) return;

      const id = ++runIdRef.current;
      stopSpeaking();
      setPhase("partner");

      const step = (k: number) => {
        if (id !== runIdRef.current) return;
        const idx = partnerIndices[k];
        if (idx === undefined) {
          setPartnerLinePlaying(null);
          setPhase("idle");
          return;
        }
        setPartnerLinePlaying(idx);
        const [who, en] = dialogue.lines[idx]!;
        const started = speak(en, speed, {
          alt: who === "B",
          onEnd: () => {
            if (id !== runIdRef.current) return;
            window.setTimeout(() => step(k + 1), 260);
          },
          onError: () => {
            if (id !== runIdRef.current) return;
            setPartnerLinePlaying(null);
            setPhase("idle");
          },
        });
        if (!started) {
          setPartnerLinePlaying(null);
          setPhase("idle");
        }
      };
      step(0);
    },
    [dialogue.lines, learnerLineIndices, rate, role],
  );

  // Auto-play partner lead-in when entering a new turn
  useEffect(() => {
    if (showReport) return;
    playPartnerLeadIn(activeTurnIdx, rate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTurnIdx, role, showReport]);

  const saveTurnEvaluation = useCallback(
    (lineIdx: number, evaluation: SpeakingEvaluation, audioUrl?: string) => {
      const line = dialogue.lines[lineIdx];
      if (!line) return;
      if (audioUrl) audioUrlsRef.current.add(audioUrl);

      setRecords((prev) => {
        const existing = prev[lineIdx];
        if (existing?.audioUrl && existing.audioUrl !== audioUrl) {
          try {
            URL.revokeObjectURL(existing.audioUrl);
            audioUrlsRef.current.delete(existing.audioUrl);
          } catch {
            /* ignore */
          }
        }
        return {
          ...prev,
          [lineIdx]: {
            lineIndex: lineIdx,
            targetEn: line[1],
            targetVi: line[2],
            evaluation,
            attempts: (existing?.attempts ?? 0) + 1,
            firstScore: existing ? existing.firstScore : evaluation.overallScore,
            bestScore: existing
              ? Math.max(existing.bestScore, evaluation.overallScore)
              : evaluation.overallScore,
            previousScore: existing ? existing.evaluation.overallScore : null,
            audioUrl: audioUrl ?? existing?.audioUrl,
          },
        };
      });
    },
    [dialogue.lines],
  );

  const runEvaluation = useCallback(
    async (payload: {
      audioBase64?: string;
      mimeType?: string;
      audioUrl?: string;
      text?: string;
    }) => {
      if (!activeLine || activeLineIndex < 0) return;
      setPhase("evaluating");
      setError(null);

      try {
        const result = await evaluateSpeaking({
          audioBase64: payload.audioBase64,
          mimeType: payload.mimeType,
          text: payload.text,
          targetEn: activeLine[1],
          targetVi: activeLine[2],
          ipa: matchedPhrase?.ipa,
          pronunciationTip: matchedPhrase?.pronunciationTip,
          vietlishWrong: matchedPhrase?.vietlish?.wrong,
          vietlishWhy: matchedPhrase?.vietlish?.why,
          partnerPromptEn,
          context: dialogue.context,
          level: lesson.level,
          practiceStyle: hideScript ? "recall" : "shadow",
        });

        if (result.silent) {
          if (payload.audioUrl) {
            try {
              URL.revokeObjectURL(payload.audioUrl);
            } catch {
              /* ignore */
            }
          }
          setError(
            result.summaryVi ||
              "AI chưa nghe rõ giọng bạn — hãy nói gần micro và rõ hơn một chút nhé.",
          );
          setPhase("idle");
          return;
        }

        saveTurnEvaluation(activeLineIndex, result, payload.audioUrl);
        setTypedAnswer("");
        setPhase("idle");
      } catch (err) {
        if (payload.text) {
          // Graceful local fallback for typed mode when AI server is unavailable
          const { evaluation } = buildLocalSpeakingEvaluation(payload.text, activeLine[1], {
            ipa: matchedPhrase?.ipa,
            pronunciationTip: matchedPhrase?.pronunciationTip,
            vietlishWrong: matchedPhrase?.vietlish?.wrong,
            vietlishWhy: matchedPhrase?.vietlish?.why,
            mode: "text",
          });
          saveTurnEvaluation(activeLineIndex, evaluation);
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
          err instanceof Error ? err.message : "AI chưa chấm được lượt nói vừa rồi, thử lại nhé.",
        );
        setPhase("idle");
      }
    },
    [
      activeLine,
      activeLineIndex,
      dialogue.context,
      hideScript,
      lesson.level,
      matchedPhrase,
      partnerPromptEn,
      saveTurnEvaluation,
    ],
  );

  const stopRecordingAndGrade = useCallback(async () => {
    const cap = captureRef.current;
    if (!cap) return;
    captureRef.current = null;
    setLevel(0);
    setElapsedMs(0);
    setPhase("evaluating");

    try {
      const audio = await cap.stop();
      await runEvaluation({
        audioBase64: audio.base64,
        mimeType: audio.mimeType,
        audioUrl: audio.audioUrl,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Chưa thu được âm thanh, thử nói lại nhé.");
      setPhase("idle");
    }
  }, [runEvaluation]);

  const startRecording = async () => {
    if (phase === "evaluating") return;
    unlockWebSpeech();
    stopAllHardware();
    setError(null);

    if (canRecordWebAudio()) {
      try {
        const cap = await startWebAudioCapture({
          createPlaybackUrl: true,
          onLevel: (lvl, ms) => {
            setLevel(lvl);
            setElapsedMs(ms);
          },
          onAutoStop: () => {
            void stopRecordingAndGrade();
          },
        });
        captureRef.current = cap;
        setPhase("recording");
        return;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Không mở được micro trên thiết bị này.");
        setPhase("idle");
        return;
      }
    }

    // Browser without MediaRecorder: fallback to Web Speech Recognition + local evaluation
    if (canListen() && activeLine) {
      setPhase("recording");
      const req = listenOnce("en-US");
      speechFallbackStopRef.current = req.stop;
      try {
        const alts = await req.promise;
        const transcript = alts[0] ?? "";
        const { evaluation } = buildLocalSpeakingEvaluation(transcript, activeLine[1], {
          ipa: matchedPhrase?.ipa,
          pronunciationTip: matchedPhrase?.pronunciationTip,
          mode: "audio",
        });
        saveTurnEvaluation(activeLineIndex, evaluation);
        setPhase("idle");
      } catch {
        setError("Không nhận diện được giọng nói. Bạn có thể thử lại hoặc chuyển sang gõ câu.");
        setPhase("idle");
      } finally {
        speechFallbackStopRef.current = null;
      }
      return;
    }

    setTextMode(true);
    setError("Thiết bị chưa hỗ trợ ghi âm micro — bạn có thể gõ câu trả lời để AI chấm nhé.");
  };

  const handleToggleMic = () => {
    if (phase === "recording") {
      if (captureRef.current) {
        void stopRecordingAndGrade();
      } else {
        speechFallbackStopRef.current?.();
      }
      return;
    }
    void startRecording();
  };

  const switchRole = () => {
    stopAllHardware();
    setRole((r) => (r === "A" ? "B" : "A"));
    setRecords({});
    setActiveTurnIdx(0);
    setShowReport(false);
    setPeekedLine(null);
    setExpandedPastTurn(null);
    setError(null);
  };

  const resetAll = () => {
    stopAllHardware();
    setRecords({});
    setActiveTurnIdx(0);
    setShowReport(false);
    setPeekedLine(null);
    setExpandedPastTurn(null);
    setError(null);
  };

  const jumpToTurnByLine = (lineIdx: number) => {
    const pos = learnerLineIndices.indexOf(lineIdx);
    if (pos < 0) return;
    stopAllHardware();
    setShowReport(false);
    setActiveTurnIdx(pos);
    setError(null);
    window.setTimeout(() => {
      activeCardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 60);
  };

  const currentRecord = activeLineIndex >= 0 ? records[activeLineIndex] : undefined;
  const isLastTurn = activeTurnIdx >= learnerLineIndices.length - 1;
  const showEnglishTarget = !hideScript || peekedLine === activeLineIndex || Boolean(currentRecord);

  // Visible slice of dialogue lines up through the active learner turn (or all lines on report)
  const visibleLimit = showReport ? dialogue.lines.length : activeLineIndex + 1;

  if (showReport) {
    const verdict = VERDICT_META[report.verdict];
    const metrics = [
      { label: "Phát âm", value: report.scores.pronunciation },
      { label: "Trôi chảy", value: report.scores.fluency },
      { label: "Chính xác", value: report.scores.accuracy },
      { label: "Tự nhiên", value: report.scores.naturalness },
    ];
    return (
      <div className="animate-pop space-y-4">
        <div className="bg-mesh relative overflow-hidden rounded-3xl p-6 text-white shadow-pop ring-1 ring-white/10">
          <div className="bg-dots absolute inset-0 opacity-30" aria-hidden />
          <div className="relative flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
            <Ring
              value={report.overallScore}
              size={104}
              stroke={9}
              trackClass="stroke-white/15"
              barClass="stroke-accent"
            >
              <div className="text-center leading-none">
                <span className="block font-display text-3xl font-black tabular-nums">
                  {report.overallScore}
                </span>
                <span className="text-[10px] font-bold text-white/75">/100</span>
              </div>
            </Ring>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-0.5 text-xs font-extrabold text-white">
                  <Award className="size-3.5 text-accent" /> Tổng kết luyện nói AI · {verdict.label}
                </span>
                {report.totalImprovement > 0 && (
                  <span className="rounded-full bg-success px-2.5 py-0.5 text-xs font-extrabold text-white">
                    +{report.totalImprovement} điểm sau khi sửa
                  </span>
                )}
              </div>
              <h3 className="mt-2 font-display text-xl font-extrabold sm:text-2xl">
                Hoàn thành {report.turnsCompleted}/{report.totalTurns} lượt nói vai{" "}
                {dialogue.speakers[role]}
              </h3>
              <p className="mt-1 text-sm text-white/80">
                {report.overallScore >= 85
                  ? "Phản xạ và phát âm của bạn rất tự nhiên trong tình huống này!"
                  : report.overallScore >= PASS_SPEAKING_SCORE
                    ? "Bạn giao tiếp rõ ý và tự tin — sửa thêm vài lỗi nhỏ bên dưới là đạt chuẩn bản xứ."
                    : "Bắt đầu rất tốt! Hãy ôn lại các điểm khắc phục bên dưới rồi luyện lại những câu dưới 80 điểm nhé."}
              </p>
            </div>
          </div>

          <div className="relative mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {metrics.map((m) => (
              <div key={m.label} className="rounded-2xl bg-white/10 px-3 py-2.5 text-center">
                <p className="font-display text-xl font-black tabular-nums">{m.value}</p>
                <p className="text-[11px] font-semibold text-white/75">{m.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Per-turn breakdown with instant jump-to-retry */}
        <div className="rounded-3xl border border-border bg-card p-5 shadow-card">
          <p className="text-sm font-extrabold text-foreground">Điểm từng lượt nói của bạn</p>
          <ul className="mt-3 space-y-2">
            {learnerLineIndices.map((lineIdx, idx) => {
              const line = dialogue.lines[lineIdx]!;
              const rec = records[lineIdx];
              const score = rec?.evaluation.overallScore ?? null;
              return (
                <li
                  key={lineIdx}
                  className="flex items-center gap-3 rounded-2xl border border-border/80 bg-background/70 px-3.5 py-2.5"
                >
                  <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary font-mono text-xs font-extrabold text-foreground">
                    {idx + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-foreground">{line[1]}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {rec ? `AI nghe: “${rec.evaluation.transcript}”` : "Chưa thực hành lượt này"}
                    </p>
                  </div>
                  {score !== null && (
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2.5 py-0.5 text-xs font-extrabold tabular-nums",
                        VERDICT_META[rec!.evaluation.verdict].toneCls,
                      )}
                    >
                      {score}đ
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => jumpToTurnByLine(lineIdx)}
                    className="shrink-0 rounded-full border border-border bg-card px-2.5 py-1 text-xs font-bold text-primary hover:border-primary/40 hover:bg-primary-soft"
                  >
                    {rec ? "Nói lại" : "Nói ngay"}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Strengths & Consolidated Action Plan */}
        {(report.strengthsVi.length > 0 || report.topIssues.length > 0) && (
          <div className="space-y-4 rounded-3xl border border-border bg-card p-5 shadow-card">
            {report.strengthsVi.length > 0 && (
              <div>
                <p className="flex items-center gap-1.5 text-sm font-extrabold text-success">
                  <CheckCircle2 className="size-4" /> Điểm bạn làm tốt
                </p>
                <ul className="mt-2 space-y-1">
                  {report.strengthsVi.map((s) => (
                    <li key={s} className="text-xs leading-relaxed text-muted-foreground">
                      • {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {report.topIssues.length > 0 && (
              <div>
                <p className="flex items-center gap-1.5 text-sm font-extrabold text-foreground">
                  <Wrench className="size-4 text-accent" /> Kế hoạch khắc phục ưu tiên
                </p>
                <ul className="mt-2.5 space-y-2.5">
                  {report.topIssues.map((issue, idx) => {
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
                          <span className="text-sm font-extrabold text-foreground">
                            {issue.title}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-foreground">
                          <span className="font-extrabold text-primary">Cách khắc phục: </span>
                          {issue.fix}
                        </p>
                        {issue.drillPhrase && (
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold text-foreground">
                              “{issue.drillPhrase}”
                            </span>
                            {issue.ipa && (
                              <span className="font-mono text-xs text-primary">{issue.ipa}</span>
                            )}
                            <button
                              type="button"
                              onClick={() => speak(issue.drillPhrase!, 0.72)}
                              className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-0.5 text-[11px] font-bold text-primary hover:bg-primary hover:text-white"
                            >
                              <Volume2 className="size-3" /> Nghe chậm
                            </button>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Report Actions */}
        <div className="grid gap-2 sm:grid-cols-2">
          {report.weakLineIndices.length > 0 && (
            <Button
              variant="outline"
              size="lg"
              onClick={() => jumpToTurnByLine(report.weakLineIndices[0]!)}
            >
              <RotateCcw className="size-4" /> Luyện lại {report.weakLineIndices.length} câu dưới
              80đ
            </Button>
          )}
          <Button variant="outline" size="lg" onClick={switchRole}>
            <ArrowLeftRight className="size-4" /> Đổi sang vai{" "}
            {dialogue.speakers[role === "A" ? "B" : "A"]}
          </Button>
          <Button
            size="xl"
            className={cn(report.weakLineIndices.length === 0 ? "sm:col-span-2" : "sm:col-span-2")}
            onClick={() => {
              stopAllHardware();
              onNext();
            }}
          >
            Sang bài luyện tập <ArrowRight />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      {/* Compact Coach Settings Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-card px-3.5 py-2.5 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={switchRole}
            className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-extrabold text-primary transition-colors hover:bg-primary hover:text-white"
          >
            <ArrowLeftRight className="size-3.5" />
            Vai của bạn: {dialogue.speakers[role]}
          </button>
          <button
            type="button"
            onClick={() => {
              setHideScript((h) => !h);
              setPeekedLine(null);
            }}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition-colors",
              hideScript
                ? "border-accent/40 bg-accent-soft text-accent"
                : "border-border bg-background text-muted-foreground hover:text-foreground",
            )}
          >
            {hideScript ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
            {hideScript ? "Đang ẩn tiếng Anh (Tự phản xạ)" : "Hiện câu mẫu"}
          </button>
          <button
            type="button"
            onClick={() => setRate((r) => (r === 0.8 ? 1 : 0.8))}
            className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2.5 py-1 text-xs font-bold text-muted-foreground hover:text-foreground"
          >
            <Gauge className="size-3.5" /> {rate === 0.8 ? "0.8x" : "1.0x"}
          </button>
        </div>

        {/* Turn Progress Dots */}
        <div className="flex items-center gap-1.5">
          {learnerLineIndices.map((lineIdx, idx) => {
            const rec = records[lineIdx];
            const isCurrent = idx === activeTurnIdx;
            return (
              <button
                key={lineIdx}
                type="button"
                onClick={() => jumpToTurnByLine(lineIdx)}
                title={`Lượt nói ${idx + 1}${rec ? ` (${rec.evaluation.overallScore}đ)` : ""}`}
                className={cn(
                  "inline-flex size-6 items-center justify-center rounded-full text-[11px] font-extrabold transition-all",
                  isCurrent
                    ? "bg-primary text-white ring-4 ring-primary/20"
                    : rec
                      ? rec.evaluation.overallScore >= PASS_SPEAKING_SCORE
                        ? "bg-success text-white"
                        : "bg-accent text-white"
                      : "bg-secondary text-muted-foreground hover:bg-primary-soft hover:text-primary",
                )}
              >
                {idx + 1}
              </button>
            );
          })}
          {completedOutcomes.length > 0 && (
            <button
              type="button"
              onClick={() => {
                stopAllHardware();
                setShowReport(true);
              }}
              className="ml-1 text-xs font-bold text-primary hover:underline"
            >
              Tổng kết ({report.overallScore}đ)
            </button>
          )}
        </div>
      </div>

      {/* Live Dialogue Thread up to Active Learner Turn */}
      <div className="space-y-3">
        {dialogue.lines.slice(0, visibleLimit).map(([who, en, vi], idx) => {
          const isLearner = who === role;
          const isCurrentTurn = idx === activeLineIndex;
          const pastRec = records[idx];

          // Partner line bubble
          if (!isLearner) {
            const isSpeaking = partnerLinePlaying === idx;
            return (
              <div key={idx} className="animate-pop flex items-end gap-2.5">
                <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-navy text-[10px] font-bold text-white">
                  {speakerInitials(dialogue.speakers[who])}
                </span>
                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl rounded-bl-sm border bg-card px-4 py-3 shadow-xs transition-all",
                    isSpeaking ? "border-primary ring-4 ring-primary/15" : "border-border",
                  )}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[11px] font-bold text-muted-foreground">
                      {dialogue.speakers[who]}
                      {isSpeaking && " · đang nói…"}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => speak(en, rate, { alt: who === "B" })}
                        aria-label="Nghe lại câu đối thoại"
                        className="rounded-full p-1 text-primary hover:bg-primary-soft"
                      >
                        <Volume2 className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => speak(en, 0.65, { alt: who === "B" })}
                        aria-label="Nghe chậm"
                        className="rounded-full p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"
                      >
                        <Turtle className="size-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-0.5 font-semibold text-foreground">{en}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{vi}</p>
                </div>
              </div>
            );
          }

          // Completed earlier learner turn (compact summary pill, expandable)
          if (!isCurrentTurn) {
            const expanded = expandedPastTurn === idx;
            return (
              <div key={idx} className="space-y-2">
                <div className="flex flex-row-reverse items-end gap-2.5">
                  <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-white">
                    {speakerInitials(dialogue.speakers[who])}
                  </span>
                  <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-4 py-3 text-white shadow-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-white/80">
                        {dialogue.speakers[who]} (bạn)
                      </span>
                      {pastRec && (
                        <span className="rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-extrabold tabular-nums">
                          {pastRec.evaluation.overallScore}/100 ·{" "}
                          {VERDICT_META[pastRec.evaluation.verdict].shortLabel}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 font-semibold">
                      {pastRec ? pastRec.evaluation.transcript : en}
                    </p>
                    <p className="mt-0.5 text-xs text-white/80">{vi}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] font-bold">
                      {pastRec && (
                        <button
                          type="button"
                          onClick={() => setExpandedPastTurn(expanded ? null : idx)}
                          className="rounded-full bg-white/15 px-2.5 py-0.5 hover:bg-white/25"
                        >
                          {expanded ? "Ẩn nhận xét AI" : "Xem nhận xét AI"}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => jumpToTurnByLine(idx)}
                        className="rounded-full bg-white/15 px-2.5 py-0.5 hover:bg-white/25"
                      >
                        Nói lại lượt này
                      </button>
                    </div>
                  </div>
                </div>
                {expanded && pastRec && (
                  <SpeakingScorecard
                    evaluation={pastRec.evaluation}
                    targetEn={en}
                    userAudioUrl={pastRec.audioUrl}
                    previousScore={pastRec.previousScore}
                    showWordDiff={!hideScript}
                    compact
                  />
                )}
              </div>
            );
          }

          // ACTIVE LEARNER SPEAKING TURN STUDIO CARD
          return (
            <div
              key={idx}
              ref={activeCardRef}
              className="animate-pop space-y-3 rounded-3xl border-2 border-primary/40 bg-card p-4 shadow-pop sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-xs font-extrabold text-accent">
                  <Mic className="size-3.5" /> Lượt nói {activeTurnIdx + 1}/
                  {learnerLineIndices.length} · Đến lượt bạn
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => speak(en, 0.95, { alt: who === "B" })}
                    className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-1 text-xs font-bold text-primary hover:bg-primary hover:text-white"
                  >
                    <Volume2 className="size-3.5" /> Nghe mẫu
                  </button>
                  <button
                    type="button"
                    onClick={() => speak(en, 0.65, { alt: who === "B" })}
                    className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs font-bold text-muted-foreground hover:text-foreground"
                  >
                    <Turtle className="size-3.5" /> Chậm
                  </button>
                </div>
              </div>

              {/* Meaning + Target Script */}
              <div className="rounded-2xl bg-background/85 p-4">
                <p className="text-xs font-bold text-muted-foreground">Ý cần diễn đạt</p>
                <p className="mt-0.5 text-base font-extrabold text-foreground">{vi}</p>

                {showEnglishTarget ? (
                  <div className="mt-2.5 border-t border-border/70 pt-2.5">
                    <p lang="en" className="font-display text-xl font-extrabold text-primary">
                      {en}
                    </p>
                    {matchedPhrase?.ipa && (
                      <p className="mt-0.5 font-mono text-xs text-primary/80">
                        {matchedPhrase.ipa}
                      </p>
                    )}
                    {matchedPhrase?.pronunciationTip && (
                      <p className="mt-1.5 text-xs text-muted-foreground">
                        🗣️ {matchedPhrase.pronunciationTip}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-2.5">
                    <p className="text-xs font-semibold text-muted-foreground">
                      Tự nói câu tiếng Anh theo ý trên — AI chấp nhận cả cách diễn đạt tự nhiên
                      khác!
                    </p>
                    <button
                      type="button"
                      onClick={() => setPeekedLine(idx)}
                      className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-1 text-xs font-bold text-primary"
                    >
                      <Eye className="size-3.5" /> Xem gợi ý
                    </button>
                  </div>
                )}
              </div>

              {/* Microphone Dock or Text Input Fallback */}
              {!textMode ? (
                <div className="flex flex-col items-center gap-2.5 py-1 text-center">
                  <LiveMicBars level={level} active={phase === "recording"} />

                  <button
                    type="button"
                    disabled={phase === "evaluating"}
                    onClick={handleToggleMic}
                    aria-label={phase === "recording" ? "Dừng và chấm điểm" : "Bấm micro để nói"}
                    className={cn(
                      "inline-flex h-16 min-w-52 items-center justify-center gap-2.5 rounded-full px-6 text-sm font-extrabold text-white shadow-pop transition-all active:scale-95 disabled:opacity-60",
                      phase === "recording"
                        ? "bg-destructive ring-4 ring-destructive/25"
                        : "bg-brand hover:brightness-105",
                    )}
                  >
                    {phase === "evaluating" ? (
                      <>
                        <Loader2 className="size-5 animate-spin" /> AI đang nghe &amp; chấm điểm…
                      </>
                    ) : phase === "recording" ? (
                      <>
                        <Square className="size-4 fill-current" /> Dừng &amp; AI chấm (
                        {formatSec(elapsedMs)})
                      </>
                    ) : (
                      <>
                        <Mic className="size-5" />{" "}
                        {currentRecord ? "Bấm để nói lại cải thiện" : "Bấm để nói câu này"}
                      </>
                    )}
                  </button>

                  <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-muted-foreground">
                    <span>
                      {phase === "recording"
                        ? "Đọc trọn câu rồi bấm dừng (tối đa 18 giây)"
                        : phase === "partner"
                          ? "Đối thoại đang phát — chạm micro bất kỳ lúc nào để bắt đầu nói"
                          : "AI chấm phát âm, ngữ điệu, độ chính xác & chỉ cách sửa cụ thể"}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        stopAllHardware();
                        setTextMode(true);
                        setError(null);
                      }}
                      className="inline-flex items-center gap-1 font-bold text-primary hover:underline"
                    >
                      <Keyboard className="size-3.5" /> Không tiện bật mic? Gõ câu
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  className="space-y-2.5"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const trimmed = typedAnswer.trim();
                    if (!trimmed || phase === "evaluating") return;
                    void runEvaluation({ text: trimmed });
                  }}
                >
                  <div className="flex gap-2">
                    <input
                      value={typedAnswer}
                      onChange={(e) => setTypedAnswer(e.target.value)}
                      placeholder="Nhập câu tiếng Anh bạn muốn nói…"
                      disabled={phase === "evaluating"}
                      className="h-12 min-w-0 flex-1 rounded-2xl border border-input bg-background px-4 text-sm font-semibold outline-none focus:ring-2 focus:ring-primary"
                    />
                    <Button
                      type="submit"
                      size="lg"
                      disabled={!typedAnswer.trim() || phase === "evaluating"}
                    >
                      {phase === "evaluating" ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <Send className="size-4" />
                      )}
                      AI chấm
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
                <p
                  role="alert"
                  className="rounded-2xl bg-destructive-soft px-3.5 py-2.5 text-xs font-semibold text-destructive"
                >
                  {error}
                </p>
              )}

              {/* Live AI Evaluation Scorecard for this turn */}
              {currentRecord && (
                <SpeakingScorecard
                  evaluation={currentRecord.evaluation}
                  targetEn={en}
                  userAudioUrl={currentRecord.audioUrl}
                  previousScore={currentRecord.previousScore}
                  showWordDiff={!hideScript}
                />
              )}

              {/* Turn Navigation Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    stopAllHardware();
                    if (isLastTurn) {
                      if (completedOutcomes.length > 0) setShowReport(true);
                      else onNext();
                    } else {
                      setActiveTurnIdx((i) => i + 1);
                      setError(null);
                    }
                  }}
                >
                  {currentRecord ? "Giữ điểm & đi tiếp" : "Bỏ qua lượt này"}
                </Button>

                {currentRecord && (
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="default"
                      disabled={phase === "recording" || phase === "evaluating"}
                      onClick={() => void startRecording()}
                    >
                      <RotateCcw className="size-4" /> Nói lại
                    </Button>
                    <Button
                      size="default"
                      variant={
                        currentRecord.evaluation.overallScore >= PASS_SPEAKING_SCORE
                          ? "success"
                          : "default"
                      }
                      onClick={() => {
                        stopAllHardware();
                        if (isLastTurn) {
                          setShowReport(true);
                        } else {
                          setActiveTurnIdx((i) => i + 1);
                          setError(null);
                        }
                      }}
                    >
                      {isLastTurn ? (
                        <>
                          <Sparkles className="size-4" /> Xem tổng kết phần nói
                        </>
                      ) : (
                        <>
                          Lượt tiếp theo <ArrowRight className="size-4" />
                        </>
                      )}
                    </Button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer escape hatch so learners can always proceed to Practice or reset */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-muted-foreground">
        <button
          type="button"
          onClick={resetAll}
          className="inline-flex items-center gap-1 font-semibold hover:text-foreground"
        >
          <RotateCcw className="size-3.5" /> Làm mới hội thoại
        </button>
        <button
          type="button"
          onClick={() => {
            stopAllHardware();
            onNext();
          }}
          className="inline-flex items-center gap-1 font-bold text-primary hover:underline"
        >
          Chuyển thẳng sang Luyện tập <ArrowRight className="size-3.5" />
        </button>
      </div>
    </div>
  );
}
