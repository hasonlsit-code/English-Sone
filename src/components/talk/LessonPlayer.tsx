import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  Eye,
  EyeOff,
  Headphones,
  Lightbulb,
  Pause,
  Play,
  Sparkles,
  Target,
  X,
} from "lucide-react";

import { LevelPill, speakerInitials } from "@/components/learn/bits";
import { Button } from "@/components/ui/button";
import type { LessonRef } from "@/data/curriculum";
import { buildExercises, lessonKey } from "@/lib/curriculum";
import { canListen } from "@/lib/listen";
import { useRecordSession, type RecordInput } from "@/lib/progress";
import { speak, stopSpeaking } from "@/lib/speech";
import { cn } from "@/lib/utils";
import { ExerciseRunner, type TalkAnswer } from "./ExerciseRunner";
import { TalkSummary } from "./TalkSummary";
import { LeaveGuard } from "@/components/app/LeaveGuard";

const STAGES = [
  { id: "intro", label: "Mục tiêu", icon: Target },
  { id: "phrases", label: "Mẫu câu", icon: BookOpen },
  { id: "dialogue", label: "Hội thoại", icon: Headphones },
  { id: "practice", label: "Luyện tập", icon: Sparkles },
] as const;
type StageId = (typeof STAGES)[number]["id"] | "summary";

export function LessonPlayer({
  lessonRef,
  onRetry,
}: {
  lessonRef: LessonRef;
  onRetry: () => void;
}) {
  const { lesson, track, unit, next } = lessonRef;
  const [stage, setStage] = useState<StageId>("intro");
  const [answers, setAnswers] = useState<TalkAnswer[]>([]);
  const exercises = useMemo(() => buildExercises(lesson, { speak: canListen() }), [lesson]);
  const record = useRecordSession();
  const lastInput = useRef<RecordInput | null>(null);

  useEffect(() => () => stopSpeaking(), []);

  const finish = (a: TalkAnswer[]) => {
    setAnswers(a);
    const scored = a.filter((x) => x.scored);
    const correct = scored.filter((x) => x.correct).length;
    const perPhrase = new Map<string, boolean>();
    for (const x of scored)
      if (x.key) perPhrase.set(x.key, (perPhrase.get(x.key) ?? true) && x.correct);
    const input: RecordInput = {
      mode: "conversation",
      label: `${lesson.titleVi} · ${track.title}`,
      correct,
      total: scored.length,
      words: [...perPhrase.entries()].map(([id, ok]) => ({ id, correct: ok })),
      grammar: { lessonId: lessonKey(lesson.id), score: correct, total: scored.length },
    };
    lastInput.current = input;
    record.mutate(input);
    setStage("summary");
  };

  if (stage === "summary") {
    const scored = answers.filter((x) => x.scored);
    return (
      <TalkSummary
        lesson={lesson}
        track={track}
        correct={scored.filter((x) => x.correct).length}
        total={scored.length}
        result={record.data}
        saving={record.isPending}
        error={record.error ? record.error.message : null}
        onSaveRetry={() => lastInput.current && record.mutate(lastInput.current)}
        next={next}
        onRetry={onRetry}
      />
    );
  }

  const stageIdx = STAGES.findIndex((s) => s.id === stage);

  return (
    <div>
      <LeaveGuard when={stage !== "intro"} />
      <div className="mb-5 flex items-center gap-3">
        <Link
          to="/learn/$trackId"
          params={{ trackId: track.id }}
          aria-label="Thoát bài học"
          className="rounded-full p-2 text-muted-foreground hover:bg-muted"
          onClick={() => stopSpeaking()}
        >
          <X className="size-5" />
        </Link>
        <ol className="flex flex-1 gap-1.5" aria-label="Các bước của bài học">
          {STAGES.map((s, i) => (
            <li key={s.id} className="flex-1">
              <div
                className={cn(
                  "h-2 rounded-full",
                  i < stageIdx ? "bg-primary" : i === stageIdx ? "bg-lime" : "bg-muted",
                )}
              />
              <span
                className={cn(
                  "mt-1 hidden text-[11px] font-semibold sm:block",
                  i === stageIdx ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {s.label}
              </span>
            </li>
          ))}
        </ol>
      </div>

      {stage === "intro" && (
        <div className="space-y-4">
          <div className="bg-hero relative overflow-hidden rounded-3xl p-6 text-white shadow-pop">
            <div className="bg-dots absolute inset-0 opacity-50" aria-hidden />
            <div className="relative">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-lime">
                {track.title} · {unit.title}
              </p>
              <h1 className="mt-2 text-3xl font-extrabold">{lesson.titleVi}</h1>
              <p className="text-white/75">{lesson.title}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-semibold">
                <LevelPill level={lesson.level} className="bg-white/15" />
                <span className="rounded-full bg-white/15 px-2 py-0.5">~{lesson.minutes} phút</span>
                <span className="rounded-full bg-white/15 px-2 py-0.5">
                  {lesson.phrases.length} mẫu câu
                </span>
                <span className="rounded-full bg-white/15 px-2 py-0.5">
                  {exercises.length} bài tập
                </span>
              </div>
            </div>
          </div>
          <div className="rounded-3xl border bg-card p-5 shadow-card">
            <p className="flex items-center gap-2 text-sm font-bold text-primary">
              <Target className="size-4" /> Sau bài này bạn có thể
            </p>
            <p className="mt-1 text-lg font-bold text-foreground">{lesson.goal}</p>
            <p className="mt-4 text-sm font-semibold text-muted-foreground">Tình huống</p>
            <p className="text-sm text-foreground">{lesson.dialogue.context}</p>
          </div>
          <Button size="xl" className="w-full" onClick={() => setStage("phrases")}>
            Bắt đầu <ArrowRight />
          </Button>
        </div>
      )}

      {stage === "phrases" && (
        <PhraseStage lessonRef={lessonRef} onNext={() => setStage("dialogue")} />
      )}
      {stage === "dialogue" && (
        <DialogueStage lessonRef={lessonRef} onNext={() => setStage("practice")} />
      )}
      {stage === "practice" && <ExerciseRunner items={exercises} onDone={finish} />}
    </div>
  );
}

function PhraseStage({ lessonRef, onNext }: { lessonRef: LessonRef; onNext: () => void }) {
  const { lesson } = lessonRef;
  const [heard, setHeard] = useState<Set<number>>(new Set());
  const play = (i: number) => {
    speak(lesson.phrases[i]!.en);
    setHeard((h) => new Set(h).add(i));
  };
  return (
    <div>
      <h2 className="text-xl font-extrabold">Mẫu câu cốt lõi</h2>
      <p className="text-sm text-muted-foreground">
        Chạm vào từng câu để nghe, đọc to theo 2–3 lần.
      </p>
      <ul className="mt-4 space-y-2">
        {lesson.phrases.map((p, i) => (
          <li key={p.en}>
            <button
              type="button"
              onClick={() => play(i)}
              className={cn(
                "flex w-full items-start gap-3 rounded-2xl border-2 bg-card p-4 text-left shadow-press transition-colors hover:border-primary/40",
                heard.has(i) ? "border-primary/30" : "border-border",
              )}
            >
              <span
                className={cn(
                  "inline-flex size-9 shrink-0 items-center justify-center rounded-full",
                  heard.has(i) ? "bg-primary text-white" : "bg-primary-soft text-primary",
                )}
              >
                <Play className="size-4 fill-current" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-lg font-bold text-foreground">{p.en}</span>
                <span className="block text-sm text-muted-foreground">{p.vi}</span>
                {p.note && (
                  <span className="mt-1.5 flex items-start gap-1 rounded-lg bg-accent-soft px-2 py-1 text-xs text-foreground">
                    <Lightbulb className="mt-0.5 size-3 shrink-0" /> {p.note}
                  </span>
                )}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {lesson.tip && (
        <div className="mt-4 flex gap-3 rounded-2xl border border-lime bg-accent-soft p-4 text-sm">
          <Lightbulb className="mt-0.5 size-5 shrink-0 text-navy" />
          <p>
            <b>Mẹo:</b> {lesson.tip}
          </p>
        </div>
      )}
      <Button size="xl" className="mt-5 w-full" onClick={onNext}>
        Nghe hội thoại <ArrowRight />
      </Button>
    </div>
  );
}

function DialogueStage({ lessonRef, onNext }: { lessonRef: LessonRef; onNext: () => void }) {
  const { dialogue } = lessonRef.lesson;
  const [showVi, setShowVi] = useState(true);
  const [playing, setPlaying] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(1);
  const runId = useRef(0);

  useEffect(
    () => () => {
      runId.current++;
      stopSpeaking();
    },
    [],
  );

  const playFrom = (start: number) => {
    const id = ++runId.current;
    const step = (i: number) => {
      if (id !== runId.current) return;
      if (i >= dialogue.lines.length) {
        setPlaying(null);
        return;
      }
      setPlaying(i);
      setRevealed((r) => Math.max(r, i + 1));
      const [who, en] = dialogue.lines[i]!;
      speak(en, 0.9, { alt: who === "B", onEnd: () => setTimeout(() => step(i + 1), 350) });
    };
    step(start);
  };

  const stop = () => {
    runId.current++;
    stopSpeaking();
    setPlaying(null);
  };

  const allShown = revealed >= dialogue.lines.length;

  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold">Hội thoại</h2>
          <p className="text-sm text-muted-foreground">{dialogue.context}</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setShowVi(!showVi)}>
          {showVi ? <EyeOff /> : <Eye />} {showVi ? "Ẩn" : "Hiện"} dịch
        </Button>
      </div>

      <div className="mt-4 space-y-3 rounded-3xl border bg-card p-4 shadow-card">
        {dialogue.lines.slice(0, revealed).map(([who, en, vi], i) => {
          const mine = who === dialogue.you;
          return (
            <div
              key={i}
              className={cn("animate-pop flex items-end gap-2", mine && "flex-row-reverse")}
            >
              <span
                className={cn(
                  "inline-flex size-8 shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
                  mine ? "bg-lime text-navy" : "bg-navy text-white",
                )}
              >
                {speakerInitials(dialogue.speakers[who])}
              </span>
              <button
                type="button"
                onClick={() => speak(en, 0.9, { alt: who === "B" })}
                className={cn(
                  "max-w-[80%] rounded-2xl px-4 py-2.5 text-left transition-shadow",
                  mine
                    ? "rounded-br-sm bg-primary text-white"
                    : "rounded-bl-sm bg-muted text-foreground",
                  playing === i && "ring-4 ring-lime/70",
                )}
              >
                <span
                  className={cn(
                    "block text-[11px] font-bold",
                    mine ? "text-white/70" : "text-muted-foreground",
                  )}
                >
                  {dialogue.speakers[who]}
                  {mine && dialogue.speakers[who] !== "Bạn" && " (bạn)"}
                </span>
                <span className="block font-semibold">{en}</span>
                {showVi && (
                  <span
                    className={cn(
                      "mt-0.5 block text-sm",
                      mine ? "text-white/80" : "text-muted-foreground",
                    )}
                  >
                    {vi}
                  </span>
                )}
              </button>
            </div>
          );
        })}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        {playing !== null ? (
          <Button variant="outline" size="lg" onClick={stop}>
            <Pause /> Dừng
          </Button>
        ) : (
          <Button variant="outline" size="lg" onClick={() => playFrom(allShown ? 0 : revealed)}>
            <Play /> {allShown ? "Nghe lại cả bài" : "Phát tự động"}
          </Button>
        )}
        {allShown ? (
          <Button size="lg" onClick={() => (stop(), onNext())}>
            Luyện tập <ArrowRight />
          </Button>
        ) : (
          <Button
            size="lg"
            onClick={() => {
              const i = revealed;
              setRevealed(i + 1);
              const [who, en] = dialogue.lines[i]!;
              speak(en, 0.9, { alt: who === "B" });
            }}
          >
            Câu tiếp <ArrowRight />
          </Button>
        )}
      </div>
      <p className="mt-3 text-center text-xs text-muted-foreground">
        Mẹo: chạm vào một câu để nghe lại. Bạn đóng vai <b>{dialogue.speakers[dialogue.you]}</b>{" "}
        trong phần nhập vai.
      </p>
    </div>
  );
}
