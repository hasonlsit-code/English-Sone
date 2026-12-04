import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { X } from "lucide-react";

import { aggregateAnswers, type Answer } from "@/lib/srs";
import { useRecordSession, type RecordInput } from "@/lib/progress";
import type { GrammarLesson } from "@/lib/grammar";
import type { Word } from "@/lib/vocab";
import { cn } from "@/lib/utils";
import { Flashcards } from "./Flashcards";
import { ChoiceQuiz } from "./ChoiceQuiz";
import { TypingGame } from "./TypingGame";
import { MatchingGame } from "./MatchingGame";
import { SentenceOrder } from "./SentenceOrder";
import { GrammarQuiz } from "./GrammarQuiz";
import { Summary } from "./Summary";
import { LeaveGuard } from "@/components/app/LeaveGuard";

const STEPS = ["Thẻ ghi nhớ", "Trắc nghiệm", "Gõ từ", "Nối cặp", "Sắp xếp câu", "Ngữ pháp"];

interface Props {
  title: string;
  words: Word[];
  pool: Word[];
  grammar: GrammarLesson;
  onNext?: (() => void) | undefined;
  onRetry: () => void;
}

/** Integrated lesson: one continuous flow over the same word group, ending in a summary. */
export function LessonFlow({ title, words, pool, grammar, onNext, onRetry }: Props) {
  const [step, setStep] = useState(0);
  const answers = useRef<Answer[]>([]);
  const lastInput = useRef<RecordInput | null>(null);
  const record = useRecordSession();

  const advance = (a: Answer[], count = true) => {
    if (count) answers.current.push(...a);
    setStep((s) => s + 1);
  };

  const finishGrammar = (a: Answer[]) => {
    answers.current.push(...a);
    const agg = aggregateAnswers(answers.current);
    const input: RecordInput = {
      mode: "lesson",
      label: title,
      correct: agg.correct,
      total: agg.total,
      words: agg.words,
      grammar: { lessonId: grammar.id, score: a.filter((x) => x.correct).length, total: a.length },
    };
    lastInput.current = input;
    record.mutate(input);
    setStep(STEPS.length);
  };

  if (step >= STEPS.length) {
    const agg = aggregateAnswers(answers.current);
    const perWord = new Map(agg.words.map((w) => [w.id, w.correct]));
    return (
      <Summary
        title={title}
        correct={agg.correct}
        total={agg.total}
        result={record.data}
        saving={record.isPending}
        error={record.error ? record.error.message : null}
        wordResults={words.map((w) => ({ word: w, correct: perWord.get(w.id) ?? false }))}
        onNext={onNext}
        onRetry={onRetry}
        onSaveRetry={() => lastInput.current && record.mutate(lastInput.current)}
      />
    );
  }

  return (
    <div>
      <LeaveGuard when />
      <div className="mb-4 flex items-center gap-2">
        <div className="flex flex-1 gap-1">
          {STEPS.map((s, i) => (
            <div key={s} className={cn("h-1.5 flex-1 rounded-full", i < step ? "bg-primary" : i === step ? "bg-accent" : "bg-muted")} />
          ))}
        </div>
        <Link to="/lesson" aria-label="Thoát bài học" className="rounded-full p-1 text-muted-foreground hover:bg-muted">
          <X className="size-5" />
        </Link>
      </div>
      <p className="mb-3 truncate text-xs font-semibold text-muted-foreground">
        Bước {step + 1}/{STEPS.length}: {STEPS[step]} · {title}
      </p>
      {step === 0 && <Flashcards words={words} onDone={(a) => advance(a, false)} />}
      {step === 1 && <ChoiceQuiz words={words} pool={pool} onDone={advance} />}
      {step === 2 && <TypingGame words={words} onDone={advance} />}
      {step === 3 && <MatchingGame words={words} onDone={advance} />}
      {step === 4 && <SentenceOrder words={words} onDone={advance} />}
      {step === 5 && <GrammarQuiz exercises={grammar.exercises} title={grammar.title} onDone={finishGrammar} />}
    </div>
  );
}
