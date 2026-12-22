import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  BookText,
  CheckCircle2,
  Eye,
  EyeOff,
  Gauge,
  Headphones,
  Lightbulb,
  Mic,
  Pause,
  Play,
  Repeat2,
  Sparkles,
  Target,
  Volume2,
  X,
} from "lucide-react";

import { LeaveGuard } from "@/components/app/LeaveGuard";
import { LevelPill, speakerInitials } from "@/components/learn/bits";
import { Button } from "@/components/ui/button";
import type { LessonRef, Register } from "@/data/curriculum";
import { buildExercises, lessonKey } from "@/lib/curriculum";
import { useAuth } from "@/hooks/use-auth";
import { checkpointKey, readCheckpoint, stageLabels, type StudyStage } from "@/lib/study";
import { canSpeakPractice, type DialogueSpeakingReport } from "@/lib/speaking-eval";
import { useRecordSession, type RecordInput } from "@/lib/progress";
import { speak, stopSpeaking } from "@/lib/speech";
import { cn } from "@/lib/utils";
import { DialogueSpeakingCoach } from "./DialogueSpeakingCoach";
import { ExerciseRunner, type TalkAnswer } from "./ExerciseRunner";
import { TalkSummary } from "./TalkSummary";

const REGISTER_META: Record<Register, { label: string; cls: string }> = {
  casual: { label: "Thân mật", cls: "bg-lv-a2-soft text-[#0284c7]" },
  neutral: { label: "Tự nhiên", cls: "bg-secondary text-muted-foreground" },
  polite: { label: "Lịch sự", cls: "bg-primary-soft text-primary" },
  formal: { label: "Trang trọng", cls: "bg-lv-b2-soft text-[#7c3aed]" },
};

export function LessonPlayer({
  lessonRef,
  onRetry,
}: {
  lessonRef: LessonRef;
  onRetry: () => void;
}) {
  const { lesson, track, unit, next } = lessonRef;
  const hasGist = !!lesson.dialogue.gist;
  const stages = useMemo(
    () =>
      hasGist
        ? ([
            { id: "intro", label: "Mục tiêu", icon: Target },
            { id: "gist", label: "Nghe hiểu", icon: Headphones },
            { id: "phrases", label: "Mẫu câu", icon: BookOpen },
            { id: "dialogue", label: "Hội thoại & Nói", icon: Mic },
            { id: "practice", label: "Luyện tập", icon: Sparkles },
          ] as const)
        : ([
            { id: "intro", label: "Mục tiêu", icon: Target },
            { id: "phrases", label: "Mẫu câu", icon: BookOpen },
            { id: "dialogue", label: "Hội thoại & Nói", icon: Mic },
            { id: "practice", label: "Luyện tập", icon: Sparkles },
          ] as const),
    [hasGist],
  );

  const { user } = useAuth();
  const key = user ? checkpointKey(user.id, lesson.id) : null;
  const [stage, setStage] = useState<StudyStage>("intro");
  const [canSave, setCanSave] = useState(true);
  const saved = useMemo(() => {
    try {
      return key ? readCheckpoint(localStorage.getItem(key), lesson) : null;
    } catch {
      return null;
    }
  }, [key, lesson]);
  const [answers, setAnswers] = useState<TalkAnswer[]>([]);
  const [speakingReport, setSpeakingReport] = useState<DialogueSpeakingReport | null>(null);
  const exercises = useMemo(() => buildExercises(lesson, { speak: canSpeakPractice() }), [lesson]);
  const record = useRecordSession();
  const lastInput = useRef<RecordInput | null>(null);

  useEffect(() => () => stopSpeaking(), []);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    if (!key || stage === "intro") return;
    try {
      if (stage === "summary") {
        if (record.isSuccess) localStorage.removeItem(key);
      } else {
        localStorage.setItem(key, stage);
      }
    } catch {
      setCanSave(false);
    }
  }, [key, stage, record.isSuccess]);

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
        speakingReport={speakingReport}
        next={next}
        onRetry={onRetry}
      />
    );
  }

  const stageIdx = stages.findIndex((s) => s.id === stage);

  return (
    <div>
      <LeaveGuard
        when={stage === "practice" || (!canSave && stage !== "intro")}
        description={
          canSave
            ? "Bạn có thể quay lại từ đầu chặng Luyện tập trên thiết bị này. Các câu trả lời của lượt hiện tại sẽ không được lưu."
            : "Thiết bị không lưu được vị trí đang học."
        }
      />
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
          {stages.map((s, i) => (
            <li key={s.id} className="flex-1" aria-current={stageIdx === i ? "step" : undefined}>
              <div
                className={cn(
                  "h-1.5 rounded-full transition-colors",
                  i < stageIdx ? "bg-success" : i === stageIdx ? "bg-primary" : "bg-border",
                )}
              />
              <span
                className={cn(
                  "mt-1.5 text-[12px] font-bold max-sm:sr-only",
                  i === stageIdx ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {s.label}
              </span>
            </li>
          ))}
        </ol>
        <span className="text-sm font-bold sm:hidden">
          {stageIdx + 1}/{stages.length} · {stageLabels[stage]}
        </span>
      </div>

      {stage === "intro" && (
        <div className="space-y-4">
          <div className="bg-mesh relative overflow-hidden rounded-3xl p-6 text-white shadow-pop ring-1 ring-white/10 sm:p-7">
            <div className="bg-dots absolute inset-0 opacity-30" aria-hidden />
            <div className="relative">
              <p className="font-mono text-xs font-semibold text-white/75">
                {track.title} · {unit.title}
              </p>
              <h1 className="mt-2 font-display text-3xl font-extrabold">{lesson.titleVi}</h1>
              <p className="mt-0.5 text-white/75">{lesson.title}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-semibold">
                <LevelPill
                  level={lesson.level}
                  className="border-white/15 bg-white/15 text-white"
                />
                {lesson.kind === "pronunciation" && (
                  <span className="rounded-full bg-accent px-2.5 py-0.5 font-bold text-white">
                    Phát âm cốt lõi
                  </span>
                )}
                {lesson.kind === "checkpoint" && (
                  <span className="rounded-full bg-accent px-2.5 py-0.5 font-bold text-white">
                    Thử thách cuối chủ đề
                  </span>
                )}
                <span className="rounded-full bg-white/12 px-2.5 py-0.5">
                  ~{lesson.minutes} phút
                </span>
                <span className="rounded-full bg-white/12 px-2.5 py-0.5">
                  {lesson.phrases.length} mẫu câu
                </span>
                <span className="rounded-full bg-white/12 px-2.5 py-0.5">
                  {exercises.length} bài tập
                </span>
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-border/90 bg-card p-5 shadow-card">
            <p className="flex items-center gap-2 text-sm font-bold text-primary">
              <Target className="size-4" /> Sau bài này bạn có thể
            </p>
            <p className="mt-1.5 font-display text-lg font-extrabold text-foreground">
              {lesson.goal}
            </p>
            <p className="mt-4 text-xs font-bold text-muted-foreground">Tình huống</p>
            <p className="mt-0.5 text-sm leading-relaxed text-foreground">
              {lesson.dialogue.context}
            </p>
            <p className="mt-3.5 flex items-center gap-2 rounded-xl bg-primary-soft px-3 py-2 text-xs font-semibold text-primary">
              <Mic className="size-4 shrink-0" />
              Gồm phần nghe hội thoại, thực hành nhập vai nói trực tiếp và AI chấm điểm + hướng dẫn
              khắc phục từng lỗi.
            </p>
            {lesson.aiMission && (
              <p className="mt-2 flex items-center gap-2 rounded-xl bg-accent-soft px-3 py-2 text-xs font-semibold text-foreground">
                <Sparkles className="size-4 shrink-0 text-accent" />
                Cuối bài, bạn còn có thử thách gọi thoại thực chiến cùng Sona.
              </p>
            )}
          </div>
          {saved && (
            <div className="grid gap-2 text-center">
              <Button size="xl" onClick={() => setStage(saved)}>
                <Play className="fill-current" /> Học tiếp từ chặng {stageLabels[saved]}
              </Button>
              <p className="text-xs text-muted-foreground">
                Bắt đầu từ đầu chặng đã lưu trên thiết bị này.
              </p>
            </div>
          )}
          <Button
            size="xl"
            variant={saved ? "outline" : "default"}
            className="w-full"
            onClick={() => setStage(hasGist ? "gist" : "phrases")}
          >
            {saved ? "Học lại từ đầu" : hasGist ? "Bắt đầu nghe thử" : "Bắt đầu"} <ArrowRight />
          </Button>
        </div>
      )}

      {stage === "gist" && lesson.dialogue.gist && (
        <BlindListeningStage lessonRef={lessonRef} onNext={() => setStage("phrases")} />
      )}
      {stage === "phrases" && (
        <PhraseStage lessonRef={lessonRef} onNext={() => setStage("dialogue")} />
      )}
      {stage === "dialogue" && (
        <DialogueStage
          lessonRef={lessonRef}
          onNext={() => setStage("practice")}
          onReportChange={setSpeakingReport}
        />
      )}
      {stage === "practice" && (
        <ExerciseRunner
          items={exercises}
          lessonContext={{ context: lesson.dialogue.context, level: lesson.level }}
          onDone={finish}
        />
      )}
    </div>
  );
}

/**
 * Stage 0: Blind Listening (Sound-to-Meaning).
 * Learners hear the dialogue once without seeing text and answer 1 gist question.
 */
function BlindListeningStage({ lessonRef, onNext }: { lessonRef: LessonRef; onNext: () => void }) {
  const { dialogue } = lessonRef.lesson;
  const gist = dialogue.gist!;
  const [playingLine, setPlayingLine] = useState<number | null>(null);
  const [rate, setRate] = useState<0.8 | 1>(0.8);
  const [picked, setPicked] = useState<number | null>(null);
  const [playedOnce, setPlayedOnce] = useState(false);
  const runId = useRef(0);

  useEffect(
    () => () => {
      runId.current++;
      stopSpeaking();
    },
    [],
  );

  const playAll = (speed = rate) => {
    const id = ++runId.current;
    setPlayedOnce(true);
    const step = (i: number) => {
      if (id !== runId.current) return;
      if (i >= dialogue.lines.length) {
        setPlayingLine(null);
        return;
      }
      setPlayingLine(i);
      const [who, en] = dialogue.lines[i]!;
      speak(en, speed, { alt: who === "B", onEnd: () => setTimeout(() => step(i + 1), 350) });
    };
    step(0);
  };

  const stop = () => {
    runId.current++;
    stopSpeaking();
    setPlayingLine(null);
  };

  const correct = picked === gist.answer;

  return (
    <div className="space-y-4">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-bold text-primary">
          <Headphones className="size-3.5" /> Bước 1 · Luyện tai trước khi nhìn chữ
        </span>
        <h2 className="mt-2 text-xl font-extrabold">Nghe hiểu ý chính</h2>
        <p className="text-sm text-muted-foreground">
          Đừng lo nếu chưa nghe ra từng từ — hãy bắt từ khóa và đoán ý chính của đoạn hội thoại.
        </p>
      </div>

      <div className="rounded-3xl border bg-card p-6 text-center shadow-card">
        <p className="text-xs font-semibold text-muted-foreground">{dialogue.context}</p>
        <div className="mt-5 flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={() => (playingLine !== null ? stop() : playAll(rate))}
            className="bg-brand inline-flex size-20 items-center justify-center rounded-full text-white shadow-pop transition-transform active:scale-95"
            aria-label={playingLine !== null ? "Dừng phát" : "Nghe hội thoại"}
          >
            {playingLine !== null ? (
              <Pause className="size-8" />
            ) : (
              <Play className="ml-1 size-8 fill-current" />
            )}
          </button>
          <p className="text-xs font-semibold text-muted-foreground">
            {playingLine !== null
              ? `Đang phát câu ${playingLine + 1}/${dialogue.lines.length} (${dialogue.speakers[dialogue.lines[playingLine]![0]]})`
              : playedOnce
                ? "Bấm để nghe lại cả đoạn"
                : "Bấm để nghe hội thoại (không hiện chữ)"}
          </p>
          <div className="inline-flex gap-1 rounded-full bg-muted p-1 text-xs font-bold">
            {([0.8, 1] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  setRate(r);
                  if (playingLine !== null) playAll(r);
                }}
                className={cn(
                  "rounded-full px-3 py-1 transition-colors",
                  rate === r ? "bg-card text-foreground shadow-sm" : "text-muted-foreground",
                )}
              >
                {r === 0.8 ? "🐢 0.8x Chậm" : "⚡ 1.0x Tự nhiên"}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-3xl border bg-card p-5 shadow-card">
        <p className="text-sm font-extrabold text-foreground">{gist.q}</p>
        <div className="mt-3 grid gap-2">
          {gist.options.map((opt, idx) => {
            const state =
              picked === null
                ? "idle"
                : idx === gist.answer
                  ? "right"
                  : idx === picked
                    ? "wrong"
                    : "dim";
            return (
              <button
                key={opt}
                type="button"
                disabled={picked !== null}
                onClick={() => {
                  stop();
                  setPicked(idx);
                }}
                className={cn(
                  "min-h-12 rounded-2xl border-2 px-4 py-3 text-left text-sm font-semibold shadow-press transition-all",
                  state === "idle" &&
                    "border-border bg-card hover:border-primary/50 hover:bg-primary-soft",
                  state === "right" && "border-success bg-success-soft text-foreground",
                  state === "wrong" && "border-destructive bg-destructive-soft text-foreground",
                  state === "dim" && "border-border bg-card opacity-50",
                )}
              >
                {opt}
              </button>
            );
          })}
        </div>
        {picked !== null && (
          <div
            className={cn(
              "mt-3 flex items-start gap-2 rounded-2xl p-3 text-sm font-semibold",
              correct ? "bg-success-soft text-foreground" : "bg-accent-soft text-foreground",
            )}
          >
            <CheckCircle2
              className={cn("mt-0.5 size-4 shrink-0", correct ? "text-success" : "text-primary")}
            />
            <span>
              {correct
                ? "Tai bạn bắt ý chính rất tốt! Giờ hãy mổ xẻ các mẫu câu cốt lõi trong đoạn vừa nghe."
                : "Không sao cả — nghe lần đầu chưa quen là rất bình thường! Bước tiếp theo sẽ tách từng mẫu câu và nối âm cho bạn."}
            </span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-[auto_1fr] gap-2">
        {picked === null && (
          <Button variant="outline" size="lg" onClick={() => (stop(), onNext())}>
            Bỏ qua bước nghe
          </Button>
        )}
        <Button
          size="xl"
          className={cn(picked !== null && "col-span-2")}
          disabled={picked === null}
          onClick={() => (stop(), onNext())}
        >
          Học mẫu câu cốt lõi <ArrowRight />
        </Button>
      </div>
    </div>
  );
}

function PhraseStage({ lessonRef, onNext }: { lessonRef: LessonRef; onNext: () => void }) {
  const { lesson } = lessonRef;
  const [heard, setHeard] = useState<Set<number>>(new Set());
  const play = (i: number, rate = 0.9) => {
    speak(lesson.phrases[i]!.en, rate);
    setHeard((h) => new Set(h).add(i));
  };
  return (
    <div>
      <h2 className="text-xl font-extrabold">Mẫu câu cốt lõi & phát âm</h2>
      <p className="text-sm text-muted-foreground">
        Chạm vào từng câu để nghe chuẩn hoặc bấm 🐢 để nghe chậm tách âm cuối, đọc to theo 2–3 lần.
      </p>
      <ul className="mt-4 space-y-2.5">
        {lesson.phrases.map((p, i) => {
          const reg = p.register ? REGISTER_META[p.register] : null;
          return (
            <li
              key={p.en}
              className={cn(
                "rounded-2xl border-2 bg-card p-4 shadow-press transition-colors",
                heard.has(i) ? "border-primary/35" : "border-border",
              )}
            >
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => play(i, 0.9)}
                  aria-label={`Nghe câu: ${p.en}`}
                  className={cn(
                    "inline-flex size-10 shrink-0 items-center justify-center rounded-full transition-transform active:scale-95",
                    heard.has(i) ? "bg-primary text-white" : "bg-primary-soft text-primary",
                  )}
                >
                  <Play className="ml-0.5 size-4 fill-current" />
                </button>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => play(i, 0.9)}
                      className="text-left text-lg font-bold text-foreground hover:text-primary"
                    >
                      {p.en}
                    </button>
                    {reg && (
                      <span
                        className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold", reg.cls)}
                      >
                        {reg.label}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => play(i, 0.6)}
                      className="ml-auto rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground hover:bg-primary-soft hover:text-primary"
                      aria-label="Nghe chậm"
                      title="Nghe chậm 0.6x"
                    >
                      🐢 Chậm
                    </button>
                  </div>
                  {p.ipa && <p className="mt-0.5 font-mono text-xs text-primary/85">{p.ipa}</p>}
                  <p className="mt-0.5 text-sm text-muted-foreground">{p.vi}</p>

                  {p.pronunciationTip && (
                    <p className="mt-2 flex items-start gap-1.5 rounded-xl bg-primary-soft/70 px-2.5 py-1.5 text-xs text-foreground">
                      <Volume2 className="mt-0.5 size-3.5 shrink-0 text-primary" />
                      <span>
                        <b>Phát âm:</b> {p.pronunciationTip}
                      </span>
                    </p>
                  )}
                  {p.note && (
                    <p className="mt-1.5 flex items-start gap-1.5 rounded-xl bg-accent-soft px-2.5 py-1.5 text-xs text-foreground">
                      <Lightbulb className="mt-0.5 size-3.5 shrink-0 text-accent" />
                      <span>{p.note}</span>
                    </p>
                  )}
                  {p.vietlish && (
                    <p className="mt-1.5 flex items-start gap-1.5 rounded-xl bg-destructive-soft/80 px-2.5 py-1.5 text-xs text-foreground">
                      <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-destructive" />
                      <span>
                        <b>Tránh Vietlish:</b>{" "}
                        <span className="line-through opacity-80">{p.vietlish.wrong}</span> —{" "}
                        {p.vietlish.why}
                      </span>
                    </p>
                  )}
                  {p.pattern && (
                    <p className="mt-1.5 flex items-start gap-1.5 rounded-xl bg-muted/70 px-2.5 py-1.5 text-xs text-muted-foreground">
                      <Repeat2 className="mt-0.5 size-3.5 shrink-0 text-primary" />
                      <span>
                        <b className="text-foreground">Khung thay thế:</b> {p.pattern.template}
                      </span>
                    </p>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {lesson.microGrammar && (
        <div className="mt-4 rounded-2xl border bg-card p-4 shadow-card">
          <div className="flex items-start gap-2.5">
            <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <BookText className="size-4" />
            </span>
            <div className="min-w-0 flex-1 text-sm">
              <p className="text-xs font-bold text-primary">Ngữ pháp ứng dụng 60 giây</p>
              <p className="mt-0.5 font-extrabold text-foreground">{lesson.microGrammar.title}</p>
              <p className="mt-1 text-muted-foreground">{lesson.microGrammar.rule}</p>
              <p className="mt-1.5 rounded-xl bg-muted px-3 py-1.5 font-semibold text-foreground">
                {lesson.microGrammar.example}
              </p>
              {lesson.grammarId && (
                <Link
                  to="/grammar/$id"
                  params={{ id: lesson.grammarId }}
                  target="_blank"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
                >
                  Xem bài ngữ pháp đầy đủ <ArrowRight className="size-3" />
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {lesson.tip && (
        <div className="mt-4 flex gap-3 rounded-2xl border border-accent/30 bg-accent-soft p-4 text-sm text-foreground">
          <Lightbulb className="mt-0.5 size-5 shrink-0 text-accent" />
          <p>
            <b>Mẹo văn hóa & giao tiếp:</b> {lesson.tip}
          </p>
        </div>
      )}
      <Button size="xl" className="mt-5 w-full" onClick={() => (stopSpeaking(), onNext())}>
        Nghe & đọc đuổi hội thoại <ArrowRight />
      </Button>
    </div>
  );
}

type CaptionMode = "both" | "en" | "hidden";
const CAPTION_LABEL: Record<CaptionMode, string> = {
  both: "Anh + Việt",
  en: "Chỉ tiếng Anh",
  hidden: "Ẩn chữ",
};

function DialogueStage({
  lessonRef,
  onNext,
  onReportChange,
}: {
  lessonRef: LessonRef;
  onNext: () => void;
  onReportChange: (report: DialogueSpeakingReport | null) => void;
}) {
  const { dialogue } = lessonRef.lesson;
  const [mode, setMode] = useState<"listen" | "speak">("listen");
  const [caption, setCaption] = useState<CaptionMode>("both");
  const [rate, setRate] = useState<0.8 | 1>(1);
  const [shadowing, setShadowing] = useState(false);
  const [yourTurn, setYourTurn] = useState<number | null>(null);
  const [playing, setPlaying] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(1);
  const runId = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      runId.current++;
      if (timerRef.current) clearTimeout(timerRef.current);
      stopSpeaking();
    },
    [],
  );

  const cycleCaption = () =>
    setCaption((c) => (c === "both" ? "en" : c === "en" ? "hidden" : "both"));

  const playFrom = (start: number, opts?: { speed?: number; shadow?: boolean }) => {
    const id = ++runId.current;
    if (timerRef.current) clearTimeout(timerRef.current);
    const speed = opts?.speed ?? rate;
    const isShadow = opts?.shadow ?? shadowing;

    const speakLine = (i: number) => {
      if (id !== runId.current) return;
      setYourTurn(null);
      setPlaying(i);
      const [who, en] = dialogue.lines[i]!;
      speak(en, speed, {
        alt: who === "B",
        onEnd: () => {
          timerRef.current = setTimeout(() => step(i + 1), 350);
        },
      });
    };

    const step = (i: number) => {
      if (id !== runId.current) return;
      if (i >= dialogue.lines.length) {
        setPlaying(null);
        setYourTurn(null);
        return;
      }
      setRevealed((r) => Math.max(r, i + 1));
      const [who] = dialogue.lines[i]!;
      if (isShadow && who === dialogue.you) {
        setPlaying(i);
        setYourTurn(i);
        timerRef.current = setTimeout(() => speakLine(i), 3200);
        return;
      }
      speakLine(i);
    };
    step(start);
  };

  const stop = () => {
    runId.current++;
    if (timerRef.current) clearTimeout(timerRef.current);
    stopSpeaking();
    setPlaying(null);
    setYourTurn(null);
  };

  const allShown = revealed >= dialogue.lines.length;

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-extrabold">Hội thoại &amp; Thực hành nói</h2>
          <p className="text-sm text-muted-foreground">{dialogue.context}</p>
        </div>
      </div>

      {/* Mode Switcher: Listen vs Interactive AI Speaking Coach */}
      <div
        role="tablist"
        aria-label="Chế độ học hội thoại"
        className="mt-3.5 grid grid-cols-2 gap-1.5 rounded-2xl border border-border bg-secondary/80 p-1.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "listen"}
          onClick={() => {
            stop();
            setMode("listen");
          }}
          className={cn(
            "flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-extrabold transition-all sm:text-sm",
            mode === "listen"
              ? "bg-card text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Headphones className="size-4 text-primary" />
          <span>Nghe hội thoại</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "speak"}
          onClick={() => {
            stop();
            setMode("speak");
          }}
          className={cn(
            "flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-extrabold transition-all sm:text-sm",
            mode === "speak"
              ? "bg-primary text-white shadow-xs"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Mic className="size-4" />
          <span>Thực hành nói · AI chấm</span>
        </button>
      </div>

      {mode === "speak" ? (
        <div className="mt-4">
          <DialogueSpeakingCoach
            lesson={lessonRef.lesson}
            onNext={onNext}
            onReportChange={onReportChange}
          />
        </div>
      ) : (
        <>
          {/* Controls bar: speed, caption mode, shadowing */}
          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={cycleCaption}>
              {caption === "hidden" ? (
                <EyeOff className="size-3.5" />
              ) : (
                <Eye className="size-3.5" />
              )}{" "}
              {CAPTION_LABEL[caption]}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const nextRate: 0.8 | 1 = rate === 0.8 ? 1 : 0.8;
                setRate(nextRate);
                if (playing !== null) playFrom(playing, { speed: nextRate });
              }}
            >
              <Gauge className="size-3.5" /> {rate === 0.8 ? "0.8x Chậm" : "1.0x Tự nhiên"}
            </Button>
            <Button
              variant={shadowing ? "default" : "outline"}
              size="sm"
              onClick={() => {
                const next = !shadowing;
                setShadowing(next);
                if (playing !== null) playFrom(playing, { shadow: next });
              }}
            >
              <Mic className="size-3.5" /> {shadowing ? "Đọc đuổi: Bật" : "Đọc đuổi"}
            </Button>
          </div>

          {shadowing && (
            <p className="mt-2 rounded-xl border border-accent/25 bg-accent-soft px-3 py-2 text-xs font-semibold text-foreground">
              🎙️ Chế độ đọc đuổi: máy sẽ tạm dừng 3 giây ở lượt của{" "}
              <b>{dialogue.speakers[dialogue.you]}</b> để bạn đọc to trước, sau đó mới phát giọng
              mẫu đối chiếu.
            </p>
          )}

          <div className="mt-3 space-y-3 rounded-3xl border bg-card p-4 shadow-card">
            {dialogue.lines.slice(0, revealed).map(([who, en, vi], i) => {
              const mine = who === dialogue.you;
              const isTurn = yourTurn === i;
              return (
                <div
                  key={i}
                  className={cn("animate-pop flex items-end gap-2", mine && "flex-row-reverse")}
                >
                  <span
                    className={cn(
                      "inline-flex size-8 shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
                      mine ? "bg-accent text-white" : "bg-[#111116] text-white dark:bg-secondary",
                    )}
                  >
                    {speakerInitials(dialogue.speakers[who])}
                  </span>
                  <button
                    type="button"
                    onClick={() => speak(en, rate, { alt: who === "B" })}
                    className={cn(
                      "max-w-[82%] rounded-2xl px-4 py-2.5 text-left transition-shadow",
                      mine
                        ? "rounded-br-sm bg-primary text-white"
                        : "rounded-bl-sm bg-muted text-foreground",
                      playing === i && "ring-4 ring-lime/70",
                      isTurn && "ring-4 ring-amber-400",
                    )}
                  >
                    <span
                      className={cn(
                        "block text-[11px] font-bold",
                        mine ? "text-white/75" : "text-muted-foreground",
                      )}
                    >
                      {dialogue.speakers[who]}
                      {mine && dialogue.speakers[who] !== "Bạn" && " (bạn)"}
                      {isTurn && " · 🎙️ Đến lượt bạn đọc to!"}
                    </span>
                    {caption === "hidden" ? (
                      <span
                        className={cn(
                          "block text-sm italic",
                          mine ? "text-white/80" : "text-muted-foreground",
                        )}
                      >
                        (Đang ẩn chữ — chạm để nghe lại)
                      </span>
                    ) : (
                      <>
                        <span className="block font-semibold">{en}</span>
                        {caption === "both" && (
                          <span
                            className={cn(
                              "mt-0.5 block text-sm",
                              mine ? "text-white/80" : "text-muted-foreground",
                            )}
                          >
                            {vi}
                          </span>
                        )}
                      </>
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
              <Button
                size="lg"
                onClick={() => {
                  stop();
                  setMode("speak");
                }}
              >
                <Mic /> Thực hành nói · AI chấm
              </Button>
            ) : (
              <Button
                size="lg"
                onClick={() => {
                  const i = revealed;
                  setRevealed(i + 1);
                  const [who, en] = dialogue.lines[i]!;
                  speak(en, rate, { alt: who === "B" });
                }}
              >
                Câu tiếp <ArrowRight />
              </Button>
            )}
          </div>

          {allShown && (
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-primary/25 bg-primary-soft/60 px-4 py-3 text-xs">
              <p className="font-semibold text-foreground">
                Đã nghe xong hội thoại! Thử đóng vai nói trực tiếp để AI chấm điểm và hướng dẫn cách
                sửa lỗi nhé.
              </p>
              <button
                type="button"
                onClick={() => (stop(), onNext())}
                className="shrink-0 font-bold text-primary hover:underline"
              >
                Hoặc sang Luyện tập →
              </button>
            </div>
          )}

          {!allShown && (
            <p className="mt-3 text-center text-xs text-muted-foreground">
              Mẹo: bạn có thể chuyển sang tab <b>Thực hành nói · AI chấm</b> bất kỳ lúc nào để đóng
              vai nói trực tiếp.
            </p>
          )}
        </>
      )}
    </div>
  );
}
