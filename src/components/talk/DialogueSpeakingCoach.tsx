import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeftRight,
  ArrowRight,
  Award,
  CheckCircle2,
  Eye,
  EyeOff,
  Gauge,
  Mic,
  RotateCcw,
  Sparkles,
  Turtle,
  Volume2,
  Wrench,
} from "lucide-react";

import { Ring, speakerInitials } from "@/components/learn/bits";
import { Button } from "@/components/ui/button";
import type { Lesson, Phrase } from "@/data/curriculum";
import { normalizeSentence } from "@/lib/curriculum";
import { SpeakingInput } from "./SpeakingInput";
import {
  ISSUE_CATEGORY_META,
  PASS_SPEAKING_SCORE,
  VERDICT_META,
  aggregateDialogueReport,
  type DialogueSpeakingReport,
  type DialogueTurnOutcome,
  type SpeakingEvaluation,
} from "@/lib/speaking-eval";
import { speak, stopSpeaking } from "@/lib/speech";
import { cn } from "@/lib/utils";
import { SpeakingScorecard } from "./SpeakingScorecard";

interface TurnRecord extends DialogueTurnOutcome {
  audioUrl?: string | undefined;
  previousScore?: number | null | undefined;
}

function findMatchingPhrase(lineEn: string, phrases: Phrase[]): Phrase | undefined {
  const normLine = normalizeSentence(lineEn);
  if (!normLine) return undefined;
  return phrases.find((p) => {
    const normPhrase = normalizeSentence(p.en);
    return normPhrase && (" " + normLine + " ").includes(" " + normPhrase + " ");
  });
}

export function DialogueSpeakingCoach({
  active,
  lesson,
  onNext,
  onReportChange,
}: {
  active: boolean;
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

  const [busy, setBusy] = useState(false);
  const [playFailed, setPlayFailed] = useState(false);
  const [partnerLinePlaying, setPartnerLinePlaying] = useState<number | null>(null);
  const [generation, setGeneration] = useState(0);
  const [reviewQueue, setReviewQueue] = useState<number[]>([]);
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

      setPlayFailed(false);
      const id = ++runIdRef.current;
      stopSpeaking();

      const step = (k: number) => {
        if (id !== runIdRef.current) return;
        const idx = partnerIndices[k];
        if (idx === undefined) {
          setPartnerLinePlaying(null);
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
          onCancel: () => {
            if (id === runIdRef.current) setPartnerLinePlaying(null);
          },
          onError: () => {
            if (id !== runIdRef.current) return;
            setPlayFailed(true);
            setPartnerLinePlaying(null);
          },
        });
        if (!started) {
          setPartnerLinePlaying(null);
        }
      };
      step(0);
    },
    [dialogue.lines, learnerLineIndices, rate, role],
  );

  // Auto-play partner lead-in when entering a new turn
  useEffect(() => {
    if (showReport || !active) return;
    setPlayFailed(false);
    playPartnerLeadIn(activeTurnIdx, rate);
    return stopAllHardware;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTurnIdx, role, showReport, active, generation]);

  const saveTurnEvaluation = useCallback(
    (lineIdx: number, evaluation: SpeakingEvaluation, audioUrl?: string) => {
      const line = dialogue.lines[lineIdx];
      if (!line) return;
      if (audioUrl) audioUrlsRef.current.add(audioUrl);

      setRecords((prev) => {
        const existing = prev[lineIdx];
        const comparable =
          existing &&
          existing.evaluation.mode === evaluation.mode &&
          existing.evaluation.source === evaluation.source;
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
            firstScore: comparable ? existing.firstScore : evaluation.overallScore,
            bestScore: comparable
              ? Math.max(existing.bestScore, evaluation.overallScore)
              : evaluation.overallScore,
            previousScore: comparable ? existing.evaluation.overallScore : null,
            audioUrl,
          },
        };
      });
    },
    [dialogue.lines],
  );

  const clearRecords = () => {
    for (const url of audioUrlsRef.current) URL.revokeObjectURL(url);
    audioUrlsRef.current.clear();
    setRecords({});
    setGeneration((n) => n + 1);
  };
  const switchRole = () => {
    stopAllHardware();
    setRole((r) => (r === "A" ? "B" : "A"));
    // Keep feedback and recordings for both roles until the learner resets.
    setGeneration((n) => n + 1);
    setReviewQueue([]);
    setActiveTurnIdx(0);
    setShowReport(false);
    setPeekedLine(null);
    setExpandedPastTurn(null);
  };

  const resetAll = () => {
    stopAllHardware();
    clearRecords();
    setReviewQueue([]);
    setActiveTurnIdx(0);
    setShowReport(false);
    setPeekedLine(null);
    setExpandedPastTurn(null);
  };

  const jumpToTurnByLine = (lineIdx: number, queue: number[] = []) => {
    const pos = learnerLineIndices.indexOf(lineIdx);
    if (pos === activeTurnIdx && !showReport) return;
    if (pos < 0) return;
    setReviewQueue(queue);
    stopAllHardware();
    setShowReport(false);
    setActiveTurnIdx(pos);
    window.setTimeout(() => {
      activeCardRef.current?.scrollIntoView({ behavior: "auto", block: "center" });
    }, 60);
  };

  const currentRecord = activeLineIndex >= 0 ? records[activeLineIndex] : undefined;
  const isLastTurn = reviewQueue.length
    ? reviewQueue.length === 1
    : activeTurnIdx >= learnerLineIndices.length - 1;
  const advance = () => {
    stopAllHardware();
    if (isLastTurn) {
      setReviewQueue([]);
      if (completedOutcomes.length) setShowReport(true);
      else onNext();
      return;
    }
    jumpToTurnByLine(
      reviewQueue[1] ?? learnerLineIndices[activeTurnIdx + 1]!,
      reviewQueue.slice(1),
    );
  };
  const showEnglishTarget = !hideScript || peekedLine === activeLineIndex;

  // Visible slice of dialogue lines up through the active learner turn (or all lines on report)
  const visibleLimit = showReport ? dialogue.lines.length : activeLineIndex + 1;

  if (showReport) {
    const verdict = VERDICT_META[report.verdict];
    const metrics = [
      { label: "Phát âm", value: report.scores.pronunciation },
      { label: "Trôi chảy", value: report.scores.fluency },
      { label: "Chính xác", value: report.scores.accuracy },
      { label: "Tự nhiên", value: report.scores.naturalness },
    ].filter((_, i) => i === 2 || (i === 3 ? report.naturalnessTurns : report.audioTurns) > 0);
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
                  <Award className="size-3.5 text-accent" /> Tổng kết nhập vai · {verdict.label}
                </span>
                {report.totalImprovement > 0 && (
                  <span className="rounded-full bg-success px-2.5 py-0.5 text-xs font-extrabold text-success-foreground">
                    +{report.totalImprovement} điểm sau khi sửa
                  </span>
                )}
              </div>
              <h3 className="mt-2 font-display text-xl font-extrabold sm:text-2xl">
                Đã luyện {report.turnsCompleted}/{report.totalTurns} lượt với vai{" "}
                {dialogue.speakers[role]}
              </h3>
              <p className="mt-1 text-sm text-white/80">
                AI đã nhận xét phát âm và độ trôi chảy của {report.audioTurns}/
                {report.turnsCompleted} lượt. Điểm dưới 80 được đánh dấu để bạn luyện lại.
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
                              className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-0.5 text-[11px] font-bold text-primary hover:bg-primary hover:text-primary-foreground"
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
              onClick={() => jumpToTurnByLine(report.weakLineIndices[0]!, report.weakLineIndices)}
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
            className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-extrabold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            <ArrowLeftRight className="size-3.5" />
            Vai {dialogue.speakers[role]}
          </button>
          <button
            type="button"
            disabled={busy}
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
            {hideScript ? "Ẩn mẫu" : "Hiện mẫu"}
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
                    ? "bg-primary text-primary-foreground ring-4 ring-primary/20"
                    : rec
                      ? rec.evaluation.overallScore >= PASS_SPEAKING_SCORE
                        ? "bg-success text-success-foreground"
                        : "bg-accent text-accent-foreground"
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

      {reviewQueue.length > 0 && (
        <p role="status" className="text-center text-sm font-bold text-primary">
          Ôn riêng các câu dưới 80 điểm · Còn {reviewQueue.length} câu
        </p>
      )}
      {playFailed && (
        <p role="status" className="text-sm text-destructive">
          Chưa phát được lời thoại. Chạm biểu tượng loa để nghe lại.
        </p>
      )}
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
                        disabled={busy}
                        onClick={() => {
                          setPlayFailed(false);
                          speak(en, rate, { alt: who === "B", onError: () => setPlayFailed(true) });
                        }}
                        aria-label="Nghe lại câu đối thoại"
                        className="rounded-full p-1 text-primary hover:bg-primary-soft"
                      >
                        <Volume2 className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          setPlayFailed(false);
                          speak(en, 0.65, { alt: who === "B", onError: () => setPlayFailed(true) });
                        }}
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
                  <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-accent-foreground">
                    {speakerInitials(dialogue.speakers[who])}
                  </span>
                  <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-4 py-3 text-primary-foreground shadow-xs">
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
                {expanded && !busy && pastRec && (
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
                    disabled={busy}
                    onClick={() => speak(en, 0.95, { alt: who === "B" })}
                    className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-1 text-xs font-bold text-primary hover:bg-primary hover:text-primary-foreground"
                  >
                    <Volume2 className="size-3.5" /> Nghe mẫu
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setPlayFailed(false);
                      speak(en, 0.65, { alt: who === "B", onError: () => setPlayFailed(true) });
                    }}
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
                        {matchedPhrase.en} · {matchedPhrase.ipa}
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

              {active && (
                <SpeakingInput
                  key={role + "-" + idx + "-" + generation}
                  retry={Boolean(currentRecord)}
                  onBusy={setBusy}
                  beforeStart={stopAllHardware}
                  prompt={{
                    targetEn: en,
                    targetVi: vi,
                    ipa:
                      matchedPhrase && normalizeSentence(matchedPhrase.en) === normalizeSentence(en)
                        ? matchedPhrase.ipa
                        : undefined,
                    pronunciationTip: matchedPhrase?.pronunciationTip,
                    vietlishWrong: matchedPhrase?.vietlish?.wrong,
                    vietlishWhy: matchedPhrase?.vietlish?.why,
                    partnerPromptEn,
                    context: dialogue.context,
                    level: lesson.level,
                    practiceStyle: hideScript ? "recall" : "shadow",
                  }}
                  onResult={(evaluation, url) => saveTurnEvaluation(idx, evaluation, url)}
                />
              )}
              {/* Live AI Evaluation Scorecard for this turn */}
              {currentRecord && !busy && (
                <SpeakingScorecard
                  evaluation={currentRecord.evaluation}
                  targetEn={en}
                  userAudioUrl={currentRecord.audioUrl}
                  previousScore={currentRecord.previousScore}
                  showWordDiff={!hideScript}
                />
              )}

              {/* Turn Navigation Bar */}
              <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                {!currentRecord && (
                  <Button variant="ghost" size="sm" onClick={advance} disabled={busy}>
                    Bỏ qua lượt này
                  </Button>
                )}
                {currentRecord && (
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="default"
                      variant={
                        currentRecord.evaluation.overallScore >= PASS_SPEAKING_SCORE
                          ? "success"
                          : "default"
                      }
                      disabled={busy}
                      onClick={advance}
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
