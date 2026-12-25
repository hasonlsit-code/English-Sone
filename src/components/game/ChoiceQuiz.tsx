import { useEffect, useRef, useState } from "react";
import { Timer } from "lucide-react";

import { distractors, shuffle, POS_LABELS, type Word } from "@/lib/vocab";
import type { Answer } from "@/lib/srs";
import { cn } from "@/lib/utils";
import { Feedback } from "./Feedback";
import { GameProgress } from "./GameProgress";
import { SpeakButton } from "./SpeakButton";
import type { GameProps } from "./types";

export const SPEED_SECONDS = 8;
const TIMEOUT = "__timeout__";

interface Question {
  word: Word;
  dir: "en" | "vi";
  options: string[];
  answer: string;
}

function buildQuestion(word: Word, pool: Word[], dir: "en" | "vi"): Question {
  const others = distractors(word, pool, 3);
  const pick = (w: Word) => (dir === "en" ? w.vi : w.w);
  return { word, dir, answer: pick(word), options: shuffle([word, ...others].map(pick)) };
}

export function ChoiceQuiz({
  words,
  pool,
  onDone,
  speed = false,
}: GameProps & { speed?: boolean }) {
  const [questions] = useState(() =>
    shuffle(words).map((w, i) => buildQuestion(w, pool, i % 2 === 0 ? "en" : "vi")),
  );
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const answers = useRef<Answer[]>([]);
  const q = questions[idx];

  const choose = (opt: string) => {
    if (!q || picked !== null) return;
    setPicked(opt);
    answers.current.push({ wordId: q.word.id, correct: opt === q.answer });
  };

  useEffect(() => {
    if (!speed || picked !== null) return;
    const t = setTimeout(() => choose(TIMEOUT), SPEED_SECONDS * 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speed, idx, picked]);

  if (!q) return null;

  const next = () => {
    if (idx + 1 >= questions.length) {
      onDone(answers.current);
      return;
    }
    setIdx(idx + 1);
    setPicked(null);
  };

  const isCorrect = picked === q.answer;

  return (
    <div>
      <GameProgress
        current={idx}
        total={questions.length}
        label={speed ? "Trắc nghiệm tốc độ" : "Trắc nghiệm"}
      />
      {speed && picked === null && (
        <div className="mb-3 flex items-center gap-2" aria-label="Thời gian còn lại">
          <Timer className="size-4 text-streak" />
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
            <div
              key={idx}
              className="countdown-bar h-full rounded-full bg-streak"
              style={{ ["--countdown-ms" as string]: `${SPEED_SECONDS * 1000}ms` }}
            />
          </div>
        </div>
      )}
      <div className="rounded-3xl border bg-card p-5 text-center shadow-card">
        <p className="text-xs font-semibold text-muted-foreground">
          {q.dir === "en" ? "Chọn nghĩa tiếng Việt" : "Chọn từ tiếng Anh"}
        </p>
        <div className="mt-2 flex items-center justify-center gap-2">
          <p className="min-w-0 break-words text-3xl font-extrabold text-foreground">
            {q.dir === "en" ? q.word.w : q.word.vi}
          </p>
          {q.dir === "en" && <SpeakButton text={q.word.w} />}
        </div>
        <p className="mt-1 text-xs text-muted-foreground">{POS_LABELS[q.word.p] ?? q.word.p}</p>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {q.options.map((opt) => {
          const state =
            picked === null
              ? "idle"
              : opt === q.answer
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
            key={idx}
            correct={isCorrect}
            title={picked === TIMEOUT ? "Hết giờ!" : undefined}
            answer={
              <span>
                <b>{q.word.w}</b> = {q.word.vi}
              </span>
            }
            detail={q.word.ex}
            onNext={next}
          />
        </div>
      )}
    </div>
  );
}
