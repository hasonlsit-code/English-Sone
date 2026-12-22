import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Keyboard,
  Loader2,
  Mic,
  Repeat2,
  Send,
  SkipForward,
  Square,
  Turtle,
  Undo2,
  Volume2,
  Zap,
} from "lucide-react";

import { Feedback } from "@/components/game/Feedback";
import { GameProgress } from "@/components/game/GameProgress";
import { SpeakButton } from "@/components/game/SpeakButton";
import { speakerInitials } from "@/components/learn/bits";
import { Button } from "@/components/ui/button";
import { EXERCISE_LABELS, type Exercise } from "@/lib/curriculum";
import { canListen, listenOnce } from "@/lib/listen";
import {
  PASS_SPEAKING_SCORE,
  buildLocalSpeakingEvaluation,
  type SpeakingEvaluation,
} from "@/lib/speaking-eval";
import { speak } from "@/lib/speech";
import { cn } from "@/lib/utils";
import {
  canRecordWebAudio,
  evaluateSpeaking,
  startWebAudioCapture,
  unlockWebSpeech,
  type WebAudioCapture,
} from "@/lib/web-voice";
import { LiveMicBars, SpeakingScorecard } from "./SpeakingScorecard";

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
    if (item.kind === "listen") speak(item.en);
    if (item.kind === "reply") speak(item.prompt, 0.9, { alt: true });
  }, [item]);

  if (item.kind === "listen") {
    return (
      <div className="flex flex-col items-center gap-3 text-center">
        <p className="text-xs font-semibold text-muted-foreground">Nghe và chọn nghĩa đúng</p>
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

function formatSec(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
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
  const [state, setState] = useState<"idle" | "listening" | "evaluating" | "done">("idle");
  const [practiceStyle, setPracticeStyle] = useState<"shadow" | "personalize">("shadow");
  const [evaluation, setEvaluation] = useState<SpeakingEvaluation | null>(null);
  const [previousScore, setPreviousScore] = useState<number | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [level, setLevel] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [tries, setTries] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [textMode, setTextMode] = useState(false);
  const [typedAnswer, setTypedAnswer] = useState("");

  const captureRef = useRef<WebAudioCapture | null>(null);
  const speechStopRef = useRef<(() => void) | null>(null);
  const audioUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      captureRef.current?.cancel();
      speechStopRef.current?.();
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
    setPreviousScore((prev) => (evaluation ? evaluation.overallScore : prev));
    setEvaluation(res);
    setTries((n) => n + 1);
    setState("done");
  };

  const evaluatePayload = async (payload: {
    audioBase64?: string;
    mimeType?: string;
    audioUrl?: string;
    text?: string;
  }) => {
    setState("evaluating");
    setError(null);
    try {
      const res = await evaluateSpeaking({
        audioBase64: payload.audioBase64,
        mimeType: payload.mimeType,
        text: payload.text,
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
      });

      if (res.silent) {
        if (payload.audioUrl) {
          try {
            URL.revokeObjectURL(payload.audioUrl);
          } catch {
            /* ignore */
          }
        }
        setError(res.summaryVi || "Chưa nghe rõ giọng bạn — hãy nói gần micro và rõ hơn nhé.");
        setState(evaluation ? "done" : "idle");
        return;
      }

      applyResult(res, payload.audioUrl ?? null);
      setTypedAnswer("");
    } catch (e) {
      if (payload.text) {
        const { evaluation: localEval } = buildLocalSpeakingEvaluation(payload.text, item.en, {
          ipa: item.ipa,
          pronunciationTip: item.pronunciationTip,
          mode: "text",
        });
        applyResult(localEval, null);
        setTypedAnswer("");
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
        e instanceof Error
          ? e.message
          : "Không kết nối được với AI chấm nói. Bạn có thể thử lại hoặc bỏ qua.",
      );
      setState(evaluation ? "done" : "idle");
    }
  };

  const stopAndGrade = async () => {
    const cap = captureRef.current;
    if (!cap) return;
    captureRef.current = null;
    setLevel(0);
    setElapsedMs(0);
    setState("evaluating");
    try {
      const audio = await cap.stop();
      await evaluatePayload({
        audioBase64: audio.base64,
        mimeType: audio.mimeType,
        audioUrl: audio.audioUrl,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Chưa thu được âm thanh, thử nói lại nhé.");
      setState(evaluation ? "done" : "idle");
    }
  };

  const record = async () => {
    if (state === "evaluating") return;
    unlockWebSpeech();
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
            void stopAndGrade();
          },
        });
        captureRef.current = cap;
        setState("listening");
        return;
      } catch (e) {
        setError(e instanceof Error ? e.message : "Không truy cập được micro trên thiết bị này.");
        setState(evaluation ? "done" : "idle");
        return;
      }
    }

    if (canListen()) {
      setState("listening");
      const { promise, stop } = listenOnce();
      speechStopRef.current = stop;
      try {
        const alts = await promise;
        const best = alts.reduce(
          (acc, t) => {
            const local = buildLocalSpeakingEvaluation(t, item.en, {
              ipa: item.ipa,
              pronunciationTip: item.pronunciationTip,
            });
            return local.evaluation.overallScore > acc.evaluation.overallScore ? local : acc;
          },
          buildLocalSpeakingEvaluation(alts[0] ?? "", item.en, {
            ipa: item.ipa,
            pronunciationTip: item.pronunciationTip,
          }),
        );
        applyResult(best.evaluation, null);
      } catch (e) {
        const code = e instanceof Error ? e.message : "";
        setError(
          code === "not-allowed" || code === "service-not-allowed"
            ? "Trình duyệt chưa được cấp quyền micro. Hãy cho phép micro rồi thử lại, hoặc bỏ qua."
            : code === "no-speech"
              ? "Không nghe thấy gì. Hãy nói to, rõ hơn."
              : "Không nhận diện được giọng nói. Hãy thử lại hoặc bỏ qua.",
        );
        setState(evaluation ? "done" : "idle");
      } finally {
        speechStopRef.current = null;
      }
      return;
    }

    setTextMode(true);
    setError("Trình duyệt không hỗ trợ ghi âm — bạn có thể gõ câu để AI chấm nhé.");
  };

  const handleMicButton = () => {
    if (state === "listening") {
      if (captureRef.current) void stopAndGrade();
      else speechStopRef.current?.();
      return;
    }
    void record();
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
              onClick={() => setPracticeStyle("shadow")}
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
              onClick={() => setPracticeStyle("personalize")}
              className={cn(
                "rounded-full px-3 py-1 transition-colors",
                practiceStyle === "personalize"
                  ? "bg-primary text-white shadow-xs"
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
          <SpeakButton text={item.en} />
          <button
            type="button"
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

        {!textMode ? (
          <div className="mt-4 flex flex-col items-center gap-2">
            <LiveMicBars level={level} active={state === "listening"} />
            <button
              type="button"
              disabled={state === "evaluating"}
              onClick={handleMicButton}
              className={cn(
                "inline-flex h-15 min-w-52 items-center justify-center gap-2 rounded-full px-6 text-sm font-extrabold text-white shadow-pop transition-all active:scale-95 disabled:opacity-60",
                state === "listening"
                  ? "bg-destructive ring-4 ring-destructive/25"
                  : "bg-brand hover:brightness-105",
              )}
              aria-label={state === "listening" ? "Dừng ghi âm và chấm điểm" : "Bấm để nói"}
            >
              {state === "evaluating" ? (
                <>
                  <Loader2 className="size-5 animate-spin" /> AI đang nghe &amp; chấm điểm…
                </>
              ) : state === "listening" ? (
                <>
                  <Square className="size-4 fill-current" /> Dừng &amp; AI chấm (
                  {formatSec(elapsedMs)})
                </>
              ) : (
                <>
                  <Mic className="size-5" />{" "}
                  {evaluation ? "Bấm để nói lại cải thiện" : "Bấm micro để nói"}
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
              className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
            >
              <Keyboard className="size-3.5" /> Không tiện bật mic? Gõ câu để AI chấm
            </button>
          </div>
        ) : (
          <form
            className="mx-auto mt-4 max-w-md space-y-2 text-left"
            onSubmit={(e) => {
              e.preventDefault();
              const trimmed = typedAnswer.trim();
              if (!trimmed || state === "evaluating") return;
              void evaluatePayload({ text: trimmed });
            }}
          >
            <div className="flex gap-2">
              <input
                value={typedAnswer}
                onChange={(e) => setTypedAnswer(e.target.value)}
                placeholder="Nhập câu tiếng Anh của bạn…"
                disabled={state === "evaluating"}
                className="h-11 min-w-0 flex-1 rounded-2xl border border-input bg-background px-3.5 text-sm font-semibold outline-none focus:ring-2 focus:ring-primary"
              />
              <Button type="submit" disabled={!typedAnswer.trim() || state === "evaluating"}>
                {state === "evaluating" ? (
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
          <p className="mt-3 rounded-xl bg-destructive-soft p-2.5 text-sm font-semibold text-destructive">
            {error}
          </p>
        )}
      </div>

      {evaluation && (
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
          disabled={!evaluation || state === "listening" || state === "evaluating"}
          onClick={() => onNext({ key: item.key, correct: passed, scored: passed || tries >= 2 })}
        >
          Tiếp tục
        </Button>
      </div>
    </div>
  );
}
