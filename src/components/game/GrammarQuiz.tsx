import { useRef, useState } from "react";

import type { GrammarExercise } from "@/lib/grammar";
import type { Answer } from "@/lib/srs";
import { shuffle } from "@/lib/vocab";
import { cn } from "@/lib/utils";
import { Feedback } from "./Feedback";
import { GameProgress } from "./GameProgress";

function renderQuestion(q: string) {
  const parts = q.split(/(_{2,})/);
  return parts.map((p, i) =>
    /^_{2,}$/.test(p) ? (
      <span key={i} className="mx-1 inline-block min-w-12 border-b-2 border-primary align-baseline">
        &nbsp;
      </span>
    ) : (
      <span key={i}>{p}</span>
    ),
  );
}

export function GrammarQuiz({
  exercises,
  title,
  onDone,
}: {
  exercises: GrammarExercise[];
  title: string;
  onDone: (answers: Answer[]) => void;
}) {
  const [items] = useState(() =>
    exercises.map((e) => ({
      ...e,
      correctText: e.options[e.answer] ?? "",
      shuffled: shuffle(e.options),
    })),
  );
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const answers = useRef<Answer[]>([]);
  const item = items[idx];
  if (!item) return null;

  const choose = (opt: string) => {
    if (picked !== null) return;
    setPicked(opt);
    answers.current.push({ correct: opt === item.correctText });
  };
  const next = () => {
    if (idx + 1 >= items.length) {
      onDone(answers.current);
      return;
    }
    setIdx(idx + 1);
    setPicked(null);
  };

  return (
    <div>
      <GameProgress current={idx} total={items.length} label={`Ngữ pháp · ${title}`} />
      <div className="rounded-3xl border bg-card p-5 shadow-card">
        <p className="text-xs font-semibold text-muted-foreground">Chọn đáp án đúng</p>
        <p className="mt-2 break-words text-lg font-semibold leading-relaxed text-foreground">
          {renderQuestion(item.q)}
        </p>
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {item.shuffled.map((opt) => {
          const state =
            picked === null
              ? "idle"
              : opt === item.correctText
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
                "min-h-14 rounded-2xl border-2 px-4 py-3 text-left font-semibold shadow-press transition-all break-words",
                state === "idle" &&
                  "border-border bg-card hover:border-primary/50 hover:bg-primary-soft",
                state === "right" && "border-success bg-success-soft",
                state === "wrong" && "animate-shake border-destructive bg-destructive-soft",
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
            key={idx}
            correct={picked === item.correctText}
            answer={<b>{item.correctText}</b>}
            detail={item.explain}
            onNext={next}
          />
        </div>
      )}
    </div>
  );
}
