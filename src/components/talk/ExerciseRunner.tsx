import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Headphones,
  Loader2,
  Mic,
  MicOff,
  Repeat2,
  SkipForward,
  Undo2,
  Volume2,
  Zap,
} from "lucide-react";

import { Feedback } from "@/components/game/Feedback";
import { GameProgress } from "@/components/game/GameProgress";
import { SpeakButton } from "@/components/game/SpeakButton";
import { speakerInitials } from "@/components/learn/bits";
import { Button } from "@/components/ui/button";
import {
  EXERCISE_LABELS,
  alignSpeech,
  type Exercise,
  type SpeechAlignment,
} from "@/lib/curriculum";
import { listenOnce } from "@/lib/listen";
import { speak } from "@/lib/speech";
import { cn } from "@/lib/utils";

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
  onDone,
}: {
  items: Exercise[];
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
    <div>
      <GameProgress current={idx} total={queue.length} label={label} />
      {item.kind === "listen" && <ChoiceItem key={idx} item={item} onNext={next} />}
      {item.kind === "translate" && <ChoiceItem key={idx} item={item} onNext={next} />}
      {item.kind === "cloze" && <ChoiceItem key={idx} item={item} onNext={next} />}
      {item.kind === "vietlish" && <ChoiceItem key={idx} item={item} onNext={next} />}
      {item.kind === "reply" && <ChoiceItem key={idx} item={item} onNext={next} />}
      {item.kind === "order" && <OrderItem key={idx} item={item} onNext={next} />}
      {item.kind === "speak" && <SpeakItem key={idx} item={item} onNext={next} />}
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
    if (item.kind === "listen") speak(item.en);
    if (item.kind === "reply") speak(item.prompt, 0.9, { alt: true });
  }, [item]);

  if (item.kind === "listen") {
    return (
      <div className="flex flex-col items-center gap-3 text-center">
        <p className="text-xs font-semibold text-muted-foreground">
          Nghe và chọn nghĩa đúng
        </p>
        <button
          type="button"
          onClick={() => speak(item.en)}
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
          onClick={() => speak(item.en, 0.6)}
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
        <p className="text-xs font-semibold text-muted-foreground">
          Điền cụm từ chuẩn ngữ dụng
        </p>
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
        <SpeakButton text={item.prompt} className="size-9" />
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
    if (item.kind === "reply" && opt === item.answer && Date.now() - startedAt.current <= REFLEX_WINDOW_MS) {
      setFastReflex(true);
    }
    if (opt === item.answer && item.kind !== "listen")
      speak(item.kind === "cloze" ? item.en : item.answer);
  };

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
            <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-[11px] font-extrabold text-white">
              <Zap className="size-3" /> Phản xạ nhanh!
            </span>
          )}
          {whyWrong && (
            <span className="mt-1 block text-xs text-destructive">💡 {whyWrong}</span>
          )}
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
        className={cn("mt-4 grid gap-2", item.kind === "cloze" ? "grid-cols-2" : "sm:grid-cols-1")}
      >
        {item.options.map((opt) => {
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
                "min-h-14 break-words rounded-2xl border px-4 py-3 text-left font-semibold shadow-xs transition-all",
                item.kind === "cloze" && "text-center",
                state === "idle" &&
                  "border-border bg-card hover:border-primary/50 hover:bg-primary-soft/60",
                state === "right" && "border-success bg-success-soft text-foreground",
                state === "wrong" &&
                  "animate-shake border-destructive bg-destructive-soft text-foreground",
                state === "dim" && "border-border bg-card opacity-50",
              )}
            >
              {opt}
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

const PASS_SIMILARITY = 0.7;

function SpeakItem({
  item,
  onNext,
}: {
  item: Extract<Exercise, { kind: "speak" }>;
  onNext: (a: TalkAnswer) => void;
}) {
  const [state, setState] = useState<"idle" | "listening" | "done">("idle");
  const [heard, setHeard] = useState<string>("");
  const [alignment, setAlignment] = useState<SpeechAlignment | null>(null);
  const [tries, setTries] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const stopRef = useRef<() => void>(() => {});

  useEffect(() => () => stopRef.current(), []);

  const record = async () => {
    setError(null);
    setState("listening");
    const { promise, stop } = listenOnce();
    stopRef.current = stop;
    try {
      const alts = await promise;
      const best = alts.reduce(
        (acc, t) => {
          const al = alignSpeech(t, item.en);
          return al.score > acc.al.score ? { t, al } : acc;
        },
        { t: alts[0] ?? "", al: alignSpeech(alts[0] ?? "", item.en) },
      );
      setHeard(best.t);
      setAlignment(best.al);
      setTries((n) => n + 1);
      setState("done");
    } catch (e) {
      const code = e instanceof Error ? e.message : "";
      setError(
        code === "not-allowed" || code === "service-not-allowed"
          ? "Trình duyệt chưa được cấp quyền micro. Hãy cho phép micro rồi thử lại, hoặc bỏ qua."
          : code === "no-speech"
            ? "Không nghe thấy gì. Hãy nói to, rõ hơn."
            : "Không nhận diện được giọng nói. Hãy thử lại hoặc bỏ qua.",
      );
      setState("idle");
    }
  };

  const score = alignment?.score ?? 0;
  const passed = state === "done" && score >= PASS_SIMILARITY;
  const pct = Math.round(score * 100);

  return (
    <div>
      <div className="rounded-3xl border bg-card p-6 text-center shadow-card">
        <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
          Nghe mẫu rồi đọc to theo ngữ điệu
        </p>

        {/* Word-level diff feedback once spoken, else full target phrase */}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          {alignment ? (
            <div className="flex flex-wrap justify-center gap-1.5" aria-label="Đối chiếu từng từ">
              {alignment.words.map((w, i) => (
                <span
                  key={`${w.word}-${i}`}
                  className={cn(
                    "rounded-xl px-2 py-0.5 text-xl font-extrabold",
                    w.matched
                      ? "bg-success-soft text-success"
                      : "bg-destructive-soft text-destructive underline decoration-wavy",
                  )}
                >
                  {w.word}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-2xl font-extrabold text-foreground">{item.en}</p>
          )}
          <SpeakButton text={item.en} />
        </div>

        {item.ipa && <p className="mt-1 font-mono text-xs text-primary">{item.ipa}</p>}
        <p className="mt-1 text-sm text-muted-foreground">{item.vi}</p>
        {item.pronunciationTip && (
          <p className="mx-auto mt-2 max-w-md rounded-xl bg-primary-soft/70 px-3 py-1.5 text-xs text-foreground">
            🗣️ {item.pronunciationTip}
          </p>
        )}

        <button
          type="button"
          onClick={() => (state === "listening" ? stopRef.current() : void record())}
          className={cn(
            "mx-auto mt-5 inline-flex size-20 items-center justify-center rounded-full text-white shadow-pop transition-transform active:scale-95",
            state === "listening" ? "animate-pulse bg-destructive" : "bg-brand",
          )}
          aria-label={state === "listening" ? "Dừng ghi âm" : "Bấm để nói"}
        >
          {state === "listening" ? <MicOff className="size-8" /> : <Mic className="size-8" />}
        </button>
        <p className="mt-2 text-xs font-semibold text-muted-foreground">
          {state === "listening" ? (
            <span className="inline-flex items-center gap-1">
              <Loader2 className="size-3 animate-spin" /> Đang nghe…
            </span>
          ) : (
            "Bấm micro và đọc to câu trên"
          )}
        </p>
        {error && (
          <p className="mt-3 rounded-xl bg-destructive-soft p-2 text-sm text-destructive">
            {error}
          </p>
        )}
        {state === "done" && alignment && (
          <div
            className={cn(
              "mt-4 rounded-2xl p-3 text-left text-sm",
              passed ? "bg-success-soft" : "bg-accent-soft",
            )}
          >
            <p className="flex items-center gap-1 font-semibold">
              <Headphones className="size-4 shrink-0" /> Máy nghe được:{" "}
              <span className="italic">“{heard || "…"}”</span>
            </p>
            <p className="mt-1 font-bold">
              {passed ? `Tuyệt vời! Khớp ${pct}%` : `Khớp ${pct}% – thử đọc lại để đạt từ 70% nhé`}
            </p>
            {alignment.missing.length > 0 && (
              <p className="mt-1 text-xs text-muted-foreground">
                Chú ý đọc rõ hơn: <b>{alignment.missing.join(", ")}</b>
              </p>
            )}
          </div>
        )}

        {item.pattern && (
          <div className="mt-4 rounded-2xl border border-dashed bg-muted/40 p-3 text-left text-xs">
            <p className="flex items-center gap-1 font-bold text-primary">
              <Repeat2 className="size-3.5" /> Cá nhân hóa câu của riêng bạn:
            </p>
            <p className="mt-1 font-semibold text-foreground">{item.pattern.template}</p>
            <p className="mt-1 text-muted-foreground">VD: {item.pattern.examples.join(" · ")}</p>
          </div>
        )}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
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
          disabled={state !== "done"}
          onClick={() => onNext({ key: item.key, correct: passed, scored: passed || tries >= 2 })}
        >
          Tiếp tục
        </Button>
      </div>
    </div>
  );
}
