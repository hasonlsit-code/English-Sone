import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Turtle, Volume2, Zap } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { getTrack } from "@/data/curriculum";
import { FIELD_TRACK_IDS, type PathId } from "@/lib/paths";
import {
  PLACEMENT_QUESTIONS,
  beginnerResult,
  evaluatePlacement,
  insistOnWanted,
  resultPath,
  shouldStopEarly,
  type PlacementAnswer,
  type PlacementResult,
} from "@/lib/placement";
import { canSpeak, speak, stopSpeaking } from "@/lib/speech";
import { cn } from "@/lib/utils";
import { trackVisitor } from "@/lib/visitors";
import { DOORS } from "./doors";

const STEPS = ["door", "self", "quiz", "result"] as const;
type Step = (typeof STEPS)[number];

const SELF = [
  {
    label: "Gần như chưa nói được",
    desc: "Biết vài từ, chưa ghép thành câu. Vào học luôn, không cần trả lời câu hỏi.",
    quiz: false,
  },
  {
    label: "Nói được vài câu ngắn",
    desc: "Chào hỏi, gọi món được, còn ngập ngừng.",
    quiz: true,
  },
  {
    label: "Nói chuyện được về chủ đề quen",
    desc: "Kể về mình, về công việc, người nghe hiểu được.",
    quiz: true,
  },
];

const UNHEARD: PlacementAnswer = { choice: null, unheard: true };

/** Keeps the choices that just opened in view on a small phone. */
const reveal = (n: HTMLElement | null) => n?.scrollIntoView?.({ block: "nearest" });

const row =
  "flex w-full items-center gap-3 rounded-2xl border-2 border-border bg-card p-3 text-left transition-colors hover:border-primary focus-visible:border-primary";

/**
 * Finds someone's starting point: way in, self rating, up to ten questions, result. Used by
 * first-time members and by visitors; `actions` is what each of them can do with the result.
 */
export function StartFinder({
  initialPath,
  saved,
  onResult,
  actions,
}: {
  initialPath?: PathId | undefined;
  /** An earlier result to show again. */
  saved?: PlacementResult | null | undefined;
  onResult?: (result: PlacementResult) => void;
  actions: (result: PlacementResult) => ReactNode;
}) {
  const direct = initialPath && initialPath !== "field";
  const [step, setStep] = useState<Step>(
    direct ? "self" : saved && !initialPath ? "result" : "door",
  );
  const [wanted, setWanted] = useState<PathId | undefined>(initialPath);
  const [workTrack, setWorkTrack] = useState<string>();
  const [answers, setAnswers] = useState<PlacementAnswer[]>([]);
  const [result, setResult] = useState<PlacementResult | undefined>(saved ?? undefined);

  // Moving on replaces the button that had focus, so hand focus to the new question.
  const top = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  useEffect(() => {
    if (moved.current) top.current?.focus();
    moved.current = true;
  }, [step, answers.length]);
  useEffect(() => stopSpeaking, []);
  useEffect(() => {
    if (initialPath) trackVisitor("door", initialPath);
  }, [initialPath]);

  const show = (next: PlacementResult) => {
    stopSpeaking();
    setResult(next);
    setStep("result");
    onResult?.(next);
  };
  const choose = (path: PathId, track?: string) => {
    if (path !== initialPath) trackVisitor("door", path);
    setWanted(path);
    setWorkTrack(track);
    setStep("self");
  };
  const answer = (given: PlacementAnswer) => {
    const all = [...answers, given];
    // Someone who cannot hear one question will not hear the others either.
    const silent = all.some((a) => a.unheard);
    while (silent && PLACEMENT_QUESTIONS[all.length]?.audio) all.push(UNHEARD);
    if (all.length === PLACEMENT_QUESTIONS.length || shouldStopEarly(all)) {
      const found = evaluatePlacement(all, wanted!, workTrack);
      trackVisitor("placement_done", found.path);
      show(found);
    } else setAnswers(all);
  };
  const back = () => {
    stopSpeaking();
    if (step === "quiz" && answers.length > 0) {
      const kept = answers.slice(0, -1);
      // Not back to a listening question that was passed over for lack of sound.
      while (kept.some((a) => a.unheard) && PLACEMENT_QUESTIONS[kept.length]!.audio) kept.pop();
      setAnswers(kept);
    } else setStep(step === "self" ? "door" : "self");
  };

  const at = STEPS.indexOf(step);
  return (
    <div ref={top} tabIndex={-1} className="outline-none">
      <div className="mb-4 flex h-8 items-center gap-3 pr-8">
        {(step === "self" || step === "quiz") && (
          <button
            type="button"
            onClick={back}
            aria-label="Quay lại"
            className="-ml-2 inline-flex size-10 shrink-0 items-center justify-center rounded-full hover:bg-secondary"
          >
            <ArrowLeft className="size-5" />
          </button>
        )}
        <span className="text-sm font-bold whitespace-nowrap text-muted-foreground">
          Bước {at + 1} trên {STEPS.length}
        </span>
        <span className="flex flex-1 gap-1" aria-hidden="true">
          {STEPS.map((s, i) => (
            <span
              key={s}
              className={cn("h-1.5 flex-1 rounded-full", i <= at ? "bg-primary" : "bg-border")}
            />
          ))}
        </span>
      </div>

      {step === "door" && (
        <>
          <DialogTitle className="text-2xl font-black">Bạn đang ở đâu?</DialogTitle>
          <DialogDescription className="mt-1 text-[15px]">
            Chọn câu giống bạn nhất. Lúc nào cũng đổi lại được.
          </DialogDescription>
          <ul className="mt-4 grid gap-2">
            {DOORS.map((d) => (
              <li key={d.id}>
                <button
                  type="button"
                  className={cn(row, wanted === d.id && "border-primary bg-primary-soft")}
                  aria-expanded={d.id === "field" ? wanted === "field" : undefined}
                  onClick={() => (d.id === "field" ? setWanted("field") : choose(d.id))}
                >
                  <img
                    src={`/study/places/${d.art}/thumb.webp`}
                    alt=""
                    width={56}
                    height={56}
                    className="size-14 shrink-0 rounded-xl object-cover object-[50%_72%]"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block leading-snug font-extrabold">{d.door}</span>
                    <span className="block text-sm leading-snug text-muted-foreground">
                      {d.who}
                    </span>
                  </span>
                </button>
                {d.id === "field" && wanted === "field" && (
                  <div
                    ref={reveal}
                    role="group"
                    aria-label="Chọn lĩnh vực"
                    className="mt-3 mb-1 scroll-my-4"
                  >
                    <p className="text-sm font-bold">Bạn cần cho việc gì?</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {FIELD_TRACK_IDS.map((id) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => choose("field", id)}
                          className="min-h-11 rounded-full border-2 border-input bg-card px-4 text-sm font-bold hover:border-primary hover:bg-primary-soft"
                        >
                          {getTrack(id)!.title}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </>
      )}

      {step === "self" && (
        <>
          <DialogTitle className="text-2xl font-black">
            Hiện giờ bạn nói tiếng Anh tới đâu?
          </DialogTitle>
          <DialogDescription className="mt-1 text-[15px]">
            Hai mức sau có thêm tối đa mười câu hỏi ngắn, khoảng ba phút.
          </DialogDescription>
          <ul className="mt-4 grid gap-2">
            {SELF.map((s) => (
              <li key={s.label}>
                <button
                  type="button"
                  className={cn(row, "p-4")}
                  onClick={() => {
                    if (!s.quiz) return show(beginnerResult(wanted!, workTrack));
                    trackVisitor("placement_start");
                    setAnswers([]);
                    setStep("quiz");
                  }}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg leading-snug font-extrabold">{s.label}</span>
                    <span className="block text-sm leading-snug text-muted-foreground">
                      {s.desc}
                    </span>
                  </span>
                  <ArrowRight className="size-5 shrink-0 text-primary" />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      {step === "quiz" && (
        <Question
          key={answers.length}
          index={answers.length}
          onAnswer={answer}
          onSkip={() => show(beginnerResult(wanted!, workTrack))}
        />
      )}

      {step === "result" && result && (
        <Result
          result={result}
          onInsist={() => show(insistOnWanted(result))}
          onRestart={() => {
            setAnswers([]);
            setStep("door");
          }}
        >
          {actions(result)}
        </Result>
      )}
    </div>
  );
}

function Question({
  index,
  onAnswer,
  onSkip,
}: {
  index: number;
  onAnswer: (answer: PlacementAnswer) => void;
  onSkip: () => void;
}) {
  const q = PLACEMENT_QUESTIONS[index]!;
  const [slow, setSlow] = useState(false);
  const [audible, setAudible] = useState(canSpeak);

  useEffect(() => {
    if (q.audio) speak(q.audio, 1, { onError: () => setAudible(false) });
    return stopSpeaking;
  }, [q]);

  return (
    <>
      <p className="text-sm font-bold text-primary">
        Câu {index + 1} trên {PLACEMENT_QUESTIONS.length} · {q.badge}
      </p>
      <DialogTitle className="mt-1 text-xl leading-snug font-extrabold">{q.prompt}</DialogTitle>
      <DialogDescription className="sr-only">
        Chọn một câu trả lời, hoặc chọn “Tôi không biết”.
      </DialogDescription>
      {q.audio && (
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2 rounded-2xl bg-primary-soft p-4">
          <Button size="lg" onClick={() => speak(q.audio!, 1)}>
            <Volume2 /> Nghe lại
          </Button>
          <Button
            size="lg"
            variant="outline"
            onClick={() => {
              setSlow(true);
              speak(q.audio!, 0.65);
            }}
          >
            <Turtle /> Nghe chậm
          </Button>
          <div className="w-full text-center text-sm">
            {!audible && <p role="status">Máy này chưa phát được âm thanh.</p>}
            <button
              type="button"
              onClick={() => onAnswer(UNHEARD)}
              className="min-h-10 font-bold text-primary underline"
            >
              {audible ? "Giờ tôi không nghe được, bỏ các câu nghe" : "Bỏ các câu nghe"}
            </button>
          </div>
        </div>
      )}
      <div className="mt-3 grid gap-2">
        {q.options.map((option, choice) => (
          <button
            key={option}
            type="button"
            onClick={() => onAnswer({ choice, slow })}
            className={cn(row, "min-h-13 px-4 text-base font-bold")}
          >
            {option}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onAnswer({ choice: null, slow })}
          className="min-h-12 rounded-2xl border-2 border-dashed border-input px-4 text-left text-base font-bold text-muted-foreground hover:border-primary hover:text-foreground"
        >
          Tôi không biết
        </button>
      </div>
      <Button variant="link" className="mt-2 px-0" onClick={onSkip}>
        Bỏ qua, học từ đầu
      </Button>
    </>
  );
}

/** Why the basics come before the path someone asked for. */
function detour({ wanted, workTrack }: PlacementResult) {
  if (wanted === "ielts") return "Đi qua chặng này trước rồi vào IELTS sẽ dễ hơn.";
  if (wanted === "deeper") return "Đi qua chặng này trước rồi nói dài sẽ dễ hơn.";
  return `Sáu bài ${getTrack(workTrack!)!.title} đều dùng câu dài. Đi qua chặng này trước sẽ dễ hơn.`;
}

function Result({
  result,
  onInsist,
  onRestart,
  children,
}: {
  result: PlacementResult;
  onInsist: () => void;
  onRestart: () => void;
  children: ReactNode;
}) {
  const path = resultPath(result);
  const startAt = path.stages.findIndex((s) => s.id === result.startStage);
  const start = path.stages[startAt]!;
  const wantedName = { start: "", deeper: "Nói sâu hơn", ielts: "IELTS", field: "" }[result.wanted];
  return (
    <>
      <DialogTitle className="text-2xl leading-tight font-black">
        Gợi ý điểm bắt đầu: {start.label}
      </DialogTitle>
      <DialogDescription className="mt-1 text-[15px]">{result.summary}</DialogDescription>
      <ol className="mt-4 rounded-2xl bg-muted p-4" aria-label={path.title}>
        {path.stages.slice(path.id === "field" && startAt > 0 ? 1 : 0).map((s) => {
          const i = path.stages.indexOf(s);
          const here = i === startAt;
          return (
            <li key={s.id} className="relative flex gap-3 pb-3 last:pb-0">
              {i < path.stages.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute top-7 bottom-0 left-[13px] w-0.5 bg-input"
                />
              )}
              <span
                aria-hidden="true"
                className={cn(
                  "mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-black",
                  here
                    ? "bg-primary text-primary-foreground"
                    : "border-2 border-input bg-card text-muted-foreground",
                )}
              >
                {s.label.match(/\d/)?.[0] ?? <Zap className="size-4" />}
              </span>
              <span className="min-w-0 pt-1">
                <span className={cn("block leading-tight", here ? "font-black" : "font-semibold")}>
                  {s.title}
                </span>
                {here && <span className="mt-1 block text-sm leading-snug">{s.canDo}</span>}
                {i < startAt && (
                  <span className="block text-sm text-muted-foreground">Bạn có thể đã biết</span>
                )}
              </span>
            </li>
          );
        })}
      </ol>
      {result.path !== result.wanted && (
        <p className="mt-3 text-[15px]">
          {detour(result)}{" "}
          <button
            type="button"
            onClick={onInsist}
            className="min-h-10 font-bold text-primary underline"
          >
            Vẫn vào {wantedName || getTrack(result.workTrack!)!.title} ngay
          </button>
        </p>
      )}
      <div className="mt-4 grid gap-2">{children}</div>
      <p className="mt-3 text-sm text-muted-foreground">
        Đây là gợi ý để chọn bài, không phải chứng nhận trình độ.{" "}
        <button
          type="button"
          onClick={onRestart}
          className="min-h-10 font-bold text-primary underline"
        >
          Chọn lại
        </button>
      </p>
    </>
  );
}
