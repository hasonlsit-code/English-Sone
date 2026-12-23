import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  BookText,
  CheckCircle2,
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
import { LevelPill } from "@/components/learn/bits";
import { Button } from "@/components/ui/button";
import type { LessonRef, Register } from "@/data/curriculum";
import { buildExercises, lessonKey } from "@/lib/curriculum";
import { useAuth } from "@/hooks/use-auth";
import { checkpointKey, readCheckpoint, stageLabels, type StudyStage } from "@/lib/study";
import { canSpeakPractice, type DialogueSpeakingReport } from "@/lib/speaking-eval";
import { useRecordSession, type RecordInput } from "@/lib/progress";
import { speak, stopSpeaking } from "@/lib/speech";
import { cn } from "@/lib/utils";
import { DialogueStage } from "./DialogueStage";
import { useDialogueAudio } from "@/lib/dialogue-practice";
import { ExerciseRunner, type TalkAnswer } from "./ExerciseRunner";
import { TalkSummary } from "./TalkSummary";

const REGISTER_META: Record<Register, { label: string; cls: string }> = {
  casual: { label: "Thân mật", cls: "bg-lv-a2-soft text-lv-a2" },
  neutral: { label: "Tự nhiên", cls: "bg-secondary text-muted-foreground" },
  polite: { label: "Lịch sự", cls: "bg-primary-soft text-primary" },
  formal: { label: "Trang trọng", cls: "bg-lv-b2-soft text-lv-b2" },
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
                  <span className="rounded-full bg-accent px-2.5 py-0.5 font-bold text-accent-foreground">
                    Phát âm cốt lõi
                  </span>
                )}
                {lesson.kind === "checkpoint" && (
                  <span className="rounded-full bg-accent px-2.5 py-0.5 font-bold text-accent-foreground">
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
  const [picked, setPicked] = useState<number | null>(null);
  const { play, phase, index, active, rate, changeRate, stop } = useDialogueAudio(
    dialogue,
    speak,
    stopSpeaking,
    0.8,
  );
  const playingLine = active ? index : null;
  const playedOnce = phase === "finished";
  useEffect(() => () => stopSpeaking(), []);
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
            onClick={() => (playingLine !== null ? stop() : play(playedOnce ? 0 : index))}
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
                : "Bấm phát để nghe từ câu hiện tại"}
          </p>
          {phase === "error" && (
            <p role="alert" className="text-sm text-destructive">
              Chưa phát được âm thanh. Thử lại hoặc chuyển sang mẫu câu có phụ đề.
            </p>
          )}
          {index > 0 && !playedOnce && (
            <button className="text-xs font-bold text-primary" onClick={() => play(0)}>
              Nghe từ đầu
            </button>
          )}
          <div className="inline-flex gap-1 rounded-full bg-muted p-1 text-xs font-bold">
            {([0.8, 1] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  changeRate(r);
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

      <div className="grid gap-2 sm:grid-cols-[auto_1fr]">
        {picked === null && (
          <Button variant="outline" size="lg" onClick={() => (stop(), onNext())}>
            Bỏ qua bước nghe
          </Button>
        )}
        <Button
          size="xl"
          className={cn(picked !== null && "sm:col-span-2")}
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
  const [failed, setFailed] = useState(false);
  const [heard, setHeard] = useState<Set<number>>(new Set());
  const play = (i: number, rate = 0.9) => {
    setFailed(false);
    speak(lesson.phrases[i]!.en, rate, {
      onEnd: () => setHeard((h) => new Set(h).add(i)),
      onError: () => setFailed(true),
    });
  };
  return (
    <div>
      <h2 className="text-xl font-extrabold">Mẫu câu cốt lõi & phát âm</h2>
      <p className="text-sm text-muted-foreground">
        Chạm vào từng câu để nghe chuẩn hoặc bấm 🐢 để nghe chậm tách âm cuối, đọc to theo 2–3 lần.
      </p>
      {failed && (
        <p role="alert" className="text-sm text-destructive">
          Không phát được giọng mẫu. Kiểm tra giọng tiếng Anh của thiết bị rồi thử lại.
        </p>
      )}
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
                    heard.has(i)
                      ? "bg-primary text-primary-foreground"
                      : "bg-primary-soft text-primary",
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
        Nghe, chép và nhập vai <ArrowRight />
      </Button>
    </div>
  );
}
