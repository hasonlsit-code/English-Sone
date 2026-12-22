import { useEffect, useState, type ReactElement } from "react";
import { Link } from "@tanstack/react-router";
import { Check, Ear, Eye, RotateCcw, Turtle, Volume2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Lesson } from "@/data/curriculum";
import { canSpeak, speak, stopSpeaking } from "@/lib/speech";
import { trialQuestions } from "@/lib/study";
import { cn } from "@/lib/utils";
import { shuffle } from "@/lib/vocab";

export function TrialLesson({ lesson, children }: { lesson: Lesson; children: ReactElement }) {
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[92dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-3xl bg-card p-5 sm:rounded-3xl sm:p-7">
        <div className="flex items-center gap-3 pr-5">
          <img src="/study/sona.webp" alt="" className="size-12 rounded-full" />
          <div>
            <DialogTitle className="font-extrabold">{lesson.titleVi}</DialogTitle>
            <DialogDescription className="mt-1">
              Học thử cùng Sona · {lesson.level}
            </DialogDescription>
          </div>
        </div>
        <TrialRound lesson={lesson} />
      </DialogContent>
    </Dialog>
  );
}

function TrialRound({ lesson }: { lesson: Lesson }) {
  const [round, setRound] = useState(() => trialQuestions(lesson));
  const [missed, setMissed] = useState<typeof round>([]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [hint, setHint] = useState(false);
  const [audio, setAudio] = useState(canSpeak);
  const current = round[index];

  useEffect(() => () => stopSpeaking(), [index]);

  if (!current) {
    return (
      <div className="grid gap-3 text-center" role="status">
        <img className="mx-auto size-24" alt="" src="/study/target.png" />
        <p className="text-2xl font-black">
          Bạn đã đúng {round.length - missed.length}/{round.length} câu
        </p>
        {missed.length > 0 ? (
          <Button
            size="lg"
            onClick={() => {
              setRound(missed.map((q) => ({ ...q, choices: shuffle(q.choices) })));
              setMissed([]);
              setIndex(0);
            }}
          >
            <RotateCcw /> Luyện lại {missed.length} câu sai
          </Button>
        ) : (
          <p className="text-muted-foreground">Hãy thử nói lại từng câu trong bài học đầy đủ.</p>
        )}
        <Button size="lg" variant={missed.length ? "outline" : "default"} asChild>
          <Link to="/auth" search={{ mode: "signup", redirect: `/talk/${lesson.id}` }}>
            Đăng ký để học cả bài
          </Link>
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            setIndex(0);
            setMissed([]);
            setRound(trialQuestions(lesson));
          }}
        >
          Thử lại từ đầu
        </Button>
      </div>
    );
  }

  const { phrase, choices } = current;
  const answered = picked !== null;
  const play = (speed: number) => {
    if (!speak(phrase.en, speed, { onError: () => setAudio(false) })) setAudio(false);
  };

  return (
    <div className="grid gap-4">
      <div
        className="flex items-center gap-3 text-sm font-bold text-muted-foreground"
        aria-live="polite"
      >
        <span>
          Câu {index + 1}/{round.length}
        </span>
        <div className="flex flex-1 gap-1.5">
          {round.map((_, i) => (
            <span
              key={i}
              className={cn("h-1.5 flex-1 rounded-full", i <= index ? "bg-primary" : "bg-muted")}
            />
          ))}
        </div>
      </div>
      <div className="grid justify-items-center gap-3 rounded-2xl bg-primary-soft px-3 py-5">
        {audio && (
          <div className="flex flex-wrap justify-center gap-2">
            <Button onClick={() => play(1)}>
              <Volume2 /> Nghe câu
            </Button>
            <Button variant="outline" onClick={() => play(0.65)}>
              <Turtle /> Nghe chậm
            </Button>
          </div>
        )}
        {hint || answered || !audio ? (
          <div className="text-center">
            <p lang="en" className="text-lg font-extrabold">
              {phrase.en}
            </p>
            {phrase.ipa && <p className="text-sm text-muted-foreground">{phrase.ipa}</p>}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setHint(true)}
            className="flex items-center gap-1.5 text-sm font-bold text-primary"
          >
            <Eye className="size-4" /> Xem câu tiếng Anh
          </button>
        )}
      </div>
      <div className="space-y-2">
        <p className="flex items-center gap-2 font-bold">
          <Ear className="size-4" /> Câu này có nghĩa là gì?
        </p>
        {choices.map((choice) => {
          const correct = answered && choice === phrase.vi;
          const wrong = answered && choice === picked && !correct;
          return (
            <button
              type="button"
              key={choice}
              disabled={answered}
              className={cn(
                "flex w-full items-center justify-between gap-2 rounded-xl border px-4 py-3 text-left font-semibold enabled:hover:border-primary enabled:hover:bg-primary-soft",
                correct && "border-success bg-success-soft",
                wrong && "border-destructive bg-destructive-soft",
              )}
              onClick={() => {
                setPicked(choice);
                if (choice !== phrase.vi) setMissed((prev) => [...prev, current]);
              }}
            >
              {choice}
              {correct ? (
                <Check className="size-5 shrink-0 text-success" />
              ) : wrong ? (
                <X className="size-5 shrink-0 text-destructive" />
              ) : null}
            </button>
          );
        })}
      </div>
      {answered && (
        <>
          <div role="status" className="text-sm leading-relaxed">
            <p className="font-extrabold">
              {picked === phrase.vi ? "Chính xác!" : `Đáp án đúng là “${phrase.vi}”`}
            </p>
            <p>{phrase.pronunciationTip ?? phrase.note ?? phrase.cloze?.explain}</p>
          </div>
          <Button
            size="lg"
            onClick={() => {
              setPicked(null);
              setHint(false);
              setIndex((i) => i + 1);
            }}
          >
            {index === round.length - 1 ? "Xem kết quả" : "Câu tiếp theo"}
          </Button>
        </>
      )}
    </div>
  );
}
