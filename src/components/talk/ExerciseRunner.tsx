import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Repeat2, SkipForward, Turtle, Undo2, Volume2, Zap } from "lucide-react";

import { Feedback } from "@/components/game/Feedback";
import { GameProgress } from "@/components/game/GameProgress";
import { SpeakButton } from "@/components/game/SpeakButton";
import { speakerInitials } from "@/components/learn/bits";
import { Button } from "@/components/ui/button";
import { EXERCISE_LABELS, type Exercise } from "@/lib/curriculum";
import { SpeakingInput } from "./SpeakingInput";
import { PASS_SPEAKING_SCORE, type SpeakingEvaluation } from "@/lib/speaking-eval";
import { speak, stopSpeaking } from "@/lib/speech";
import { cn } from "@/lib/utils";
import { SpeakingScorecard } from "./SpeakingScorecard";

/** One answer; `key` is the phrase key for spaced repetition. `scored: false` = skipped or corrective retry. */
export interface TalkAnswer {
  key?: string | undefined;
  correct: boolean;
  scored: boolean;
}

interface QueuedItem {
  exercise: Exercise;
  isRetry: boolean;
}

export function ExerciseRunner({
  items,
  lessonContext,
  onDone,
}: {
  items: Exercise[];
  lessonContext?: { context?: string; level?: string } | undefined;
  onDone: (answers: TalkAnswer[]) => void;
}) {
  const [queue, setQueue] = useState<QueuedItem[]>(() =>
    items.map((exercise) => ({ exercise, isRetry: false })),
  );
  const [idx, setIdx] = useState(0);
  const answers = useRef<TalkAnswer[]>([]);
  const current = queue[idx];
  if (!current) return null;

  const { exercise: item, isRetry } = current;

  const next = (a: TalkAnswer) => {
    stopSpeaking();
    // Only record original attempts in score; missed items are queued once at the end for corrective reinforcement.
    if (!isRetry) answers.current.push(a);

    const shouldRequeue = !isRetry && a.scored && !a.correct && item.kind !== "speak";
    const nextQueue = shouldRequeue ? [...queue, { exercise: item, isRetry: true }] : queue;
    if (shouldRequeue) setQueue(nextQueue);

    if (idx + 1 >= nextQueue.length) onDone(answers.current);
    else setIdx(idx + 1);
  };

  const label = isRetry
    ? `Ôn lại câu vừa sai · ${EXERCISE_LABELS[item.kind]}`
    : EXERCISE_LABELS[item.kind];

  return (
    <div className="mx-auto max-w-[820px]">
      <GameProgress current={idx} total={queue.length} label={label} />
      {item.kind === "listen" && <ChoiceItem key={idx} item={item} onNext={next} />}
      {item.kind === "translate" && <ChoiceItem key={idx} item={item} onNext={next} />}
      {item.kind === "cloze" && <ChoiceItem key={idx} item={item} onNext={next} />}
      {item.kind === "vietlish" && <ChoiceItem key={idx} item={item} onNext={next} />}
      {item.kind === "reply" && <ChoiceItem key={idx} item={item} onNext={next} />}
      {item.kind === "order" && <OrderItem key={idx} item={item} onNext={next} />}
      {item.kind === "speak" && (
        <SpeakItem key={idx} item={item} lessonContext={lessonContext} onNext={next} />
      )}
    </div>
  );
}

type ChoiceExercise = Extract<
  Exercise,
  { kind: "listen" | "translate" | "cloze" | "vietlish" | "reply" }
>;

const REFLEX_WINDOW_MS = 8000;

function Prompt({ item, answered }: { item: ChoiceExercise; answered: boolean }) {
  const [reveal, setReveal] = useState(false);
  useEffect(() => {
    if (item.kind === "listen") speak(item.en, 0.9, { onError: () => setReveal(true) });
    if (item.kind === "reply") speak(item.prompt, 0.9, { alt: true });
  }, [item]);

  if (item.kind === "listen") {
    return (
      <div className="flex flex-col items-center gap-3 text-center">
        <p className="text-xs font-semibold text-muted-foreground">Nghe và chọn nghĩa đúng</p>
        <button
          type="button"
          onClick={() => speak(item.en, 0.9, { onError: () => setReveal(true) })}
          className="bg-brand inline-flex size-20 items-center justify-center rounded-full text-white shadow-pop transition-transform active:scale-95"
          aria-label="Nghe lại"
        >
          <Volume2 className="size-9" />
        </button>
        {answered || reveal ? (
          <div>
            <p className="text-xl font-extrabold text-foreground">{item.en}</p>
            {item.ipa && <p className="mt-0.5 font-mono text-xs text-primary">{item.ipa}</p>}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setReveal(true)}
            className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground hover:text-foreground"
          >
            Không nghe được? Hiện chữ
          </button>
        )}
        <button
          type="button"
          onClick={() => speak(item.en, 0.6, { onError: () => setReveal(true) })}
          className="text-xs font-semibold text-primary hover:underline"
        >
          🐢 Nghe chậm
        </button>
      </div>
    );
  }
  if (item.kind === "translate") {
    return (
      <div className="text-center">
        <p className="text-xs font-semibold text-muted-foreground">
          Nói câu này bằng tiếng Anh thế nào?
        </p>
        <p className="mt-3 font-display text-2xl font-extrabold text-foreground">{item.vi}</p>
      </div>
    );
  }
  if (item.kind === "vietlish") {
    return (
      <div className="text-center">
        <span className="inline-flex items-center gap-1 rounded-full bg-destructive-soft px-3 py-1 text-xs font-bold text-destructive">
          <AlertTriangle className="size-3.5" /> Tránh lỗi Vietlish
        </span>
        <p className="mt-2 text-xs font-semibold text-muted-foreground">
          Chọn cách nói tự nhiên chuẩn bản xứ
        </p>
        <p className="mt-2 font-display text-2xl font-extrabold text-foreground">{item.vi}</p>
      </div>
    );
  }
  if (item.kind === "cloze") {
    return (
      <div className="text-center">
        <p className="text-xs font-semibold text-muted-foreground">Điền cụm từ chuẩn ngữ dụng</p>
        <p className="mt-3 font-display text-2xl font-extrabold leading-relaxed text-foreground">
          {item.before}
          <span className="mx-1 inline-block min-w-20 border-b-4 border-primary align-baseline">
            &nbsp;
          </span>
          {item.after}
        </p>
        <p className="mt-2 text-sm text-muted-foreground">{item.vi}</p>
      </div>
    );
  }
  return (
    <div>
      <p className="text-center text-xs font-semibold text-muted-foreground">
        Bạn sẽ đáp lại thế nào?
      </p>
      <div className="mt-4 flex items-start gap-3">
        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-navy text-xs font-bold text-white">
          {speakerInitials(item.who)}
        </span>
        <div className="min-w-0 flex-1 rounded-2xl rounded-tl-sm bg-muted px-4 py-3">
          <p className="text-xs font-bold text-muted-foreground">{item.who}</p>
          <p className="font-semibold text-foreground">{item.prompt}</p>
          <p className="mt-0.5 text-sm text-muted-foreground">{item.promptVi}</p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Nghe lại câu hỏi"
          onClick={() => speak(item.prompt, 0.9, { alt: true })}
        >
          <Volume2 />
        </Button>
      </div>
    </div>
  );
}

function ChoiceItem({ item, onNext }: { item: ChoiceExercise; onNext: (a: TalkAnswer) => void }) {
  const [picked, setPicked] = useState<string | null>(null);
  const [fastReflex, setFastReflex] = useState(false);
  const startedAt = useRef(Date.now());
  const key = "key" in item ? item.key : undefined;
  const correct = picked === item.answer;

  const choose = (opt: string) => {
    if (picked !== null) return;
    setPicked(opt);
    if (
      item.kind === "reply" &&
      opt === item.answer &&
      Date.now() - startedAt.current <= REFLEX_WINDOW_MS
    ) {
      setFastReflex(true);
    }
    if (opt === item.answer && item.kind !== "listen")
      speak(item.kind === "cloze" ? item.en : item.answer);
  };

  useEffect(() => {
    if (picked !== null) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      const num = Number(e.key);
      if (num >= 1 && num <= item.options.length && item.options[num - 1]) {
        e.preventDefault();
        choose(item.options[num - 1]!);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const useTwoColGrid =
    item.kind === "cloze" ||
    (item.options.length >= 3 && item.options.every((o) => o.length <= 54));

  const whyWrong =
    picked && !correct && item.kind === "reply" ? item.whyWrongByOption?.[picked] : undefined;

  const answerNode = (() => {
    if (item.kind === "cloze") {
      return (
        <span>
          <b>{item.en}</b>
          {item.explain && (
            <span className="mt-1 block text-xs text-muted-foreground">💡 {item.explain}</span>
          )}
        </span>
      );
    }
    if (item.kind === "vietlish") {
      return (
        <span>
          <b>{item.answer}</b>
          <span className="mt-1 block text-xs text-muted-foreground">
            ⚠️ Tránh nói: <span className="line-through">{item.wrong}</span> — {item.why}
          </span>
        </span>
      );
    }
    if (item.kind === "reply") {
      return (
        <span>
          <b>{item.answer}</b> <span className="text-muted-foreground">– {item.answerVi}</span>
          {fastReflex && (
            <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-[11px] font-extrabold text-accent-foreground">
              <Zap className="size-3" /> Phản xạ nhanh!
            </span>
          )}
          {whyWrong && <span className="mt-1 block text-xs text-destructive">💡 {whyWrong}</span>}
        </span>
      );
    }
    if (item.kind === "listen") {
      return (
        <span>
          <b>{item.en}</b> = {item.answer}
          {item.pronunciationTip && (
            <span className="mt-1 block text-xs text-muted-foreground">
              🗣️ {item.pronunciationTip}
            </span>
          )}
        </span>
      );
    }
    return <b>{item.answer}</b>;
  })();

  return (
    <div>
      <div className="rounded-3xl border bg-card p-6 shadow-card">
        <Prompt item={item} answered={picked !== null} />
      </div>
      <div
        className={cn(
          "mt-4 grid gap-2.5",
          useTwoColGrid ? "grid-cols-1 sm:grid-cols-2" : "sm:grid-cols-1",
        )}
      >
        {item.options.map((opt, idx) => {
          const state =
            picked === null
              ? "idle"
              : opt === item.answer
                ? "right"
                : opt === picked
                  ? "wrong"
                  : "dim";
          return (
            <button
              key={opt}
              type="button"
              disabled={picked !== null}
              onClick={() => choose(opt)}
              className={cn(
                "flex min-h-14 items-center gap-3 break-words rounded-2xl border px-4 py-3 text-left font-semibold shadow-xs transition-all",
                item.kind === "cloze" && "justify-center text-center",
                state === "idle" &&
                  "border-border bg-card hover:border-primary/50 hover:bg-primary-soft/60",
                state === "right" && "border-success bg-success-soft text-foreground",
                state === "wrong" &&
                  "animate-shake border-destructive bg-destructive-soft text-foreground",
                state === "dim" && "border-border bg-card opacity-50",
              )}
            >
              {item.kind !== "cloze" && (
                <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-secondary font-mono text-[11px] font-extrabold text-muted-foreground">
                  {idx + 1}
                </span>
              )}
              <span className="min-w-0 flex-1">{opt}</span>
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <div className="mt-4">
          <Feedback
            correct={correct}
            answer={answerNode}
            onNext={() => onNext({ key, correct, scored: true })}
          />
        </div>
      )}
    </div>
  );
}

function OrderItem({
  item,
  onNext,
}: {
  item: Extract<Exercise, { kind: "order" }>;
  onNext: (a: TalkAnswer) => void;
}) {
  const [chosen, setChosen] = useState<number[]>([]);
  const [result, setResult] = useState<boolean | null>(null);
  const remaining = item.order.filter((i) => !chosen.includes(i));

  const check = () => {
    const ok = chosen.map((i) => item.tokens[i]).join(" ") === item.tokens.join(" ");
    setResult(ok);
    speak(item.en);
  };

  return (
    <div>
      <div className="rounded-3xl border bg-card p-5 shadow-card">
        <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
          {item.isChunks
            ? "Ghép các cụm từ theo đúng trật tự tự nhiên"
            : "Sắp xếp thành câu hoàn chỉnh"}
        </p>
        <p className="mt-1 font-semibold text-foreground">{item.vi}</p>
      </div>
      <div
        className={cn(
          "mt-4 flex min-h-20 flex-wrap content-start gap-2 rounded-2xl border-2 border-dashed p-3",
          result === true && "border-success bg-success-soft",
          result === false && "border-destructive bg-destructive-soft",
        )}
        aria-label="Câu của bạn"
      >
        {chosen.length === 0 && (
          <span className="text-sm text-muted-foreground">
            Chạm các {item.isChunks ? "cụm" : "từ"} bên dưới theo đúng thứ tự…
          </span>
        )}
        {chosen.map((i) => (
          <button
            key={i}
            type="button"
            disabled={result !== null}
            onClick={() => setChosen(chosen.filter((c) => c !== i))}
            className="rounded-xl border-2 border-primary/40 bg-primary-soft px-3 py-1.5 font-semibold text-foreground shadow-press"
          >
            {item.tokens[i]}
          </button>
        ))}
      </div>
      <div className="mt-3 flex min-h-12 flex-wrap gap-2">
        {remaining.map((i) => (
          <button
            key={i}
            type="button"
            disabled={result !== null}
            onClick={() => setChosen([...chosen, i])}
            className="rounded-xl border-2 border-border bg-card px-3 py-1.5 font-semibold text-foreground shadow-press hover:border-primary/50"
          >
            {item.tokens[i]}
          </button>
        ))}
      </div>
      {result === null ? (
        <div className="mt-4 grid grid-cols-[auto_1fr] gap-2">
          <Button
            variant="outline"
            size="lg"
            onClick={() => setChosen(chosen.slice(0, -1))}
            disabled={!chosen.length}
            aria-label="Hoàn tác"
          >
            <Undo2 />
          </Button>
          <Button size="lg" onClick={check} disabled={chosen.length !== item.tokens.length}>
            Kiểm tra
          </Button>
        </div>
      ) : (
        <div className="mt-4">
          <Feedback
            correct={result}
            answer={<b>{item.en}</b>}
            onNext={() => onNext({ key: item.key, correct: result, scored: true })}
          />
        </div>
      )}
    </div>
  );
}

function SpeakItem({
  item,
  lessonContext,
  onNext,
}: {
  item: Extract<Exercise, { kind: "speak" }>;
  lessonContext?: { context?: string; level?: string } | undefined;
  onNext: (a: TalkAnswer) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [practiceStyle, setPracticeStyle] = useState<"shadow" | "personalize">("shadow");
  const [evaluation, setEvaluation] = useState<SpeakingEvaluation | null>(null);
  const [previousScore, setPreviousScore] = useState<number | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [tries, setTries] = useState(0);
  const audioUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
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

  const applyResult = (res: SpeakingEvaluation, nextUrl?: string | null) => {
    if (audioUrlRef.current && audioUrlRef.current !== nextUrl) {
      try {
        URL.revokeObjectURL(audioUrlRef.current);
      } catch {
        /* ignore */
      }
    }
    audioUrlRef.current = nextUrl ?? null;
    setAudioUrl(nextUrl ?? null);
    setPreviousScore(
      evaluation && evaluation.mode === res.mode && evaluation.source === res.source
        ? evaluation.overallScore
        : null,
    );
    setEvaluation(res);
    if (res.mode === "audio") setTries((n) => n + 1);
  };
  const chooseStyle = (style: typeof practiceStyle) => {
    if (style === practiceStyle) return;
    stopSpeaking();
    setPracticeStyle(style);
    setPreviousScore(null);
    setEvaluation(null);
    setTries(0);
    if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    audioUrlRef.current = null;
    setAudioUrl(null);
  };
  const score = evaluation?.overallScore ?? 0;
  const passed = evaluation !== null && score >= PASS_SPEAKING_SCORE;

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border bg-card p-5 text-center shadow-card sm:p-6">
        <p className="text-xs font-bold text-muted-foreground">
          {practiceStyle === "personalize"
            ? "Tự nói câu của bạn theo khung mẫu — AI chấm độ tự nhiên & phát âm"
            : "Nghe mẫu rồi đọc to — AI chấm phát âm, ngữ điệu và hướng dẫn khắc phục"}
        </p>

        {item.pattern && (
          <div className="mx-auto mt-3 inline-flex gap-1 rounded-full bg-secondary p-1 text-xs font-bold">
            <button
              type="button"
              disabled={busy}
              onClick={() => chooseStyle("shadow")}
              className={cn(
                "rounded-full px-3 py-1 transition-colors",
                practiceStyle === "shadow"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground",
              )}
            >
              Đọc chuẩn câu mẫu
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => chooseStyle("personalize")}
              className={cn(
                "rounded-full px-3 py-1 transition-colors",
                practiceStyle === "personalize"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground",
              )}
            >
              Cá nhân hóa theo khung
            </button>
          </div>
        )}

        <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
          <p lang="en" className="font-display text-2xl font-extrabold text-foreground">
            {item.en}
          </p>
          {!busy && <SpeakButton text={item.en} />}
          <button
            type="button"
            disabled={busy}
            onClick={() => speak(item.en, 0.65)}
            className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs font-bold text-muted-foreground hover:text-foreground"
            title="Nghe chậm 0.65x"
          >
            <Turtle className="size-3.5" /> Chậm
          </button>
        </div>

        {item.ipa && <p className="mt-1 font-mono text-xs text-primary">{item.ipa}</p>}
        <p className="mt-1 text-sm text-muted-foreground">{item.vi}</p>
        {item.pronunciationTip && (
          <p className="mx-auto mt-2.5 max-w-md rounded-xl bg-primary-soft/70 px-3 py-1.5 text-xs text-foreground">
            🗣️ {item.pronunciationTip}
          </p>
        )}

        {item.pattern && (
          <div
            className={cn(
              "mx-auto mt-3 max-w-lg rounded-2xl border border-dashed p-3 text-left text-xs transition-colors",
              practiceStyle === "personalize"
                ? "border-primary/50 bg-primary-soft/50"
                : "border-border bg-muted/40",
            )}
          >
            <p className="flex items-center gap-1 font-bold text-primary">
              <Repeat2 className="size-3.5" /> Khung cá nhân hóa:
            </p>
            <p className="mt-1 font-semibold text-foreground">{item.pattern.template}</p>
            <p className="mt-1 text-muted-foreground">VD: {item.pattern.examples.join(" · ")}</p>
          </div>
        )}

        <SpeakingInput
          retry={!!evaluation}
          onBusy={setBusy}
          onResult={applyResult}
          prompt={{
            targetEn: item.en,
            targetVi: item.vi,
            ipa: item.ipa,
            pronunciationTip: item.pronunciationTip,
            vietlishWrong: item.vietlish?.wrong,
            vietlishWhy: item.vietlish?.why,
            context: lessonContext?.context,
            level: lessonContext?.level,
            practiceStyle,
            patternTemplate: practiceStyle === "personalize" ? item.pattern?.template : undefined,
          }}
        />
      </div>
      {evaluation && !busy && (
        <SpeakingScorecard
          evaluation={evaluation}
          targetEn={item.en}
          userAudioUrl={audioUrl}
          previousScore={previousScore}
          showWordDiff={practiceStyle === "shadow"}
        />
      )}

      <div className="grid grid-cols-2 gap-2">
        <Button
          variant="outline"
          size="lg"
          onClick={() => onNext({ key: item.key, correct: false, scored: false })}
        >
          <SkipForward /> Bỏ qua
        </Button>
        <Button
          size="lg"
          variant={passed ? "success" : "default"}
          disabled={!evaluation || busy}
          onClick={() =>
            onNext({
              key: item.key,
              correct: passed,
              scored: evaluation?.mode === "audio" && (passed || tries >= 2),
            })
          }
        >
          Tiếp tục
        </Button>
      </div>
    </div>
  );
}
