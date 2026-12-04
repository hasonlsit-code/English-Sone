import { useEffect, useRef, useState } from "react";
import { Headphones, Loader2, Mic, MicOff, SkipForward, Undo2, Volume2 } from "lucide-react";

import { Feedback } from "@/components/game/Feedback";
import { GameProgress } from "@/components/game/GameProgress";
import { SpeakButton } from "@/components/game/SpeakButton";
import { speakerInitials } from "@/components/learn/bits";
import { Button } from "@/components/ui/button";
import { EXERCISE_LABELS, similarity, type Exercise } from "@/lib/curriculum";
import { listenOnce } from "@/lib/listen";
import { speak } from "@/lib/speech";
import { cn } from "@/lib/utils";

/** One answer; `key` is the phrase key for spaced repetition. `scored: false` = skipped (not counted). */
export interface TalkAnswer {
  key?: string | undefined;
  correct: boolean;
  scored: boolean;
}

export function ExerciseRunner({
  items,
  onDone,
}: {
  items: Exercise[];
  onDone: (answers: TalkAnswer[]) => void;
}) {
  const [idx, setIdx] = useState(0);
  const answers = useRef<TalkAnswer[]>([]);
  const item = items[idx];
  if (!item) return null;

  const next = (a: TalkAnswer) => {
    answers.current.push(a);
    if (idx + 1 >= items.length) onDone(answers.current);
    else setIdx(idx + 1);
  };

  return (
    <div>
      <GameProgress current={idx} total={items.length} label={EXERCISE_LABELS[item.kind]} />
      {item.kind === "listen" && <ChoiceItem key={idx} item={item} onNext={next} />}
      {item.kind === "translate" && <ChoiceItem key={idx} item={item} onNext={next} />}
      {item.kind === "cloze" && <ChoiceItem key={idx} item={item} onNext={next} />}
      {item.kind === "reply" && <ChoiceItem key={idx} item={item} onNext={next} />}
      {item.kind === "order" && <OrderItem key={idx} item={item} onNext={next} />}
      {item.kind === "speak" && <SpeakItem key={idx} item={item} onNext={next} />}
    </div>
  );
}

type ChoiceExercise = Extract<Exercise, { kind: "listen" | "translate" | "cloze" | "reply" }>;

function Prompt({ item, answered }: { item: ChoiceExercise; answered: boolean }) {
  const [reveal, setReveal] = useState(false);
  useEffect(() => {
    if (item.kind === "listen") speak(item.en);
    if (item.kind === "reply") speak(item.prompt, 0.9, { alt: true });
  }, [item]);

  if (item.kind === "listen") {
    return (
      <div className="flex flex-col items-center gap-3 text-center">
        <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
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
          <p className="text-xl font-extrabold text-foreground">{item.en}</p>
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
        <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
          Nói câu này bằng tiếng Anh thế nào?
        </p>
        <p className="mt-3 text-2xl font-extrabold text-foreground">{item.vi}</p>
      </div>
    );
  }
  if (item.kind === "cloze") {
    return (
      <div className="text-center">
        <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
          Chọn từ còn thiếu
        </p>
        <p className="mt-3 text-2xl font-extrabold leading-relaxed text-foreground">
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
      <p className="text-center text-xs font-bold uppercase tracking-wide text-muted-foreground">
        Bạn sẽ đáp lại thế nào?
      </p>
      <div className="mt-4 flex items-start gap-3">
        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-navy text-xs font-bold text-white">
          {speakerInitials(item.who)}
        </span>
        <div className="min-w-0 rounded-2xl rounded-tl-sm bg-muted px-4 py-3">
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
  const key = "key" in item ? item.key : undefined;
  const correct = picked === item.answer;

  const choose = (opt: string) => {
    if (picked !== null) return;
    setPicked(opt);
    if (opt === item.answer && item.kind !== "listen")
      speak(item.kind === "cloze" ? item.en : item.answer);
  };

  const answerNode =
    item.kind === "cloze" ? (
      <b>{item.en}</b>
    ) : item.kind === "reply" ? (
      <span>
        <b>{item.answer}</b> <span className="text-muted-foreground">– {item.answerVi}</span>
      </span>
    ) : item.kind === "listen" ? (
      <span>
        <b>{item.en}</b> = {item.answer}
      </span>
    ) : (
      <b>{item.answer}</b>
    );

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
                "min-h-14 break-words rounded-2xl border-2 px-4 py-3 text-left font-semibold shadow-press transition-all",
                item.kind === "cloze" && "text-center",
                state === "idle" &&
                  "border-border bg-card hover:border-primary/50 hover:bg-primary-soft",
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
          Sắp xếp thành câu hoàn chỉnh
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
            Chạm các từ bên dưới theo đúng thứ tự…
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
  const [score, setScore] = useState(0);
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
          const s = similarity(t, item.en);
          return s > acc.s ? { t, s } : acc;
        },
        { t: alts[0] ?? "", s: -1 },
      );
      setHeard(best.t);
      setScore(Math.max(0, best.s));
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

  const passed = state === "done" && score >= PASS_SIMILARITY;
  const pct = Math.round(score * 100);

  return (
    <div>
      <div className="rounded-3xl border bg-card p-6 text-center shadow-card">
        <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
          Nghe rồi nói lại thành tiếng
        </p>
        <div className="mt-3 flex items-center justify-center gap-2">
          <p className="text-2xl font-extrabold text-foreground">{item.en}</p>
          <SpeakButton text={item.en} />
        </div>
        <p className="mt-1 text-sm text-muted-foreground">{item.vi}</p>

        <button
          type="button"
          onClick={() => (state === "listening" ? stopRef.current() : void record())}
          className={cn(
            "mx-auto mt-6 inline-flex size-20 items-center justify-center rounded-full text-white shadow-pop transition-transform active:scale-95",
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
            "Bấm micro và đọc câu trên"
          )}
        </p>
        {error && (
          <p className="mt-3 rounded-xl bg-destructive-soft p-2 text-sm text-destructive">
            {error}
          </p>
        )}
        {state === "done" && (
          <div
            className={cn(
              "mt-4 rounded-2xl p-3 text-left text-sm",
              passed ? "bg-success-soft" : "bg-accent-soft",
            )}
          >
            <p className="flex items-center gap-1 font-semibold">
              <Headphones className="size-4" /> Bạn nói:{" "}
              <span className="italic">“{heard || "…"}”</span>
            </p>
            <p className="mt-1 font-bold">
              {passed ? `Tuyệt vời! Khớp ${pct}%` : `Khớp ${pct}% – thử lại để đạt từ 70% nhé`}
            </p>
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
