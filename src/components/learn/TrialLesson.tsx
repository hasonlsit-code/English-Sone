import { useEffect, useState, type ReactElement } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Check,
  Ear,
  Eye,
  Mic,
  RotateCcw,
  Sparkles,
  Turtle,
  Volume2,
  X,
} from "lucide-react";

import { relaxed, type SonaExpression } from "@/lib/sona-expression";
import { SonaAvatar } from "@/components/chat/SonaAvatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { getLesson, getTrack, type Lesson } from "@/data/curriculum";
import { pickGuestTrialForLesson } from "@/lib/guest-trial";
import { PASS_SPEAKING_SCORE, type SpeakingEvaluation } from "@/lib/speaking-eval";
import { canSpeak, speak, stopSpeaking } from "@/lib/speech";
import { trialQuestions } from "@/lib/study";
import { cn } from "@/lib/utils";
import { GuestSpeakingTrial } from "./GuestSpeakingTrial";

export function TrialLesson({ lesson, children }: { lesson: Lesson; children: ReactElement }) {
  const [activeLesson, setActiveLesson] = useState<Lesson>(lesson);
  const [expression, setExpression] = useState(relaxed);
  const [runKey, setRunKey] = useState(0);

  useEffect(() => {
    setActiveLesson(lesson);
  }, [lesson]);

  return (
    <Dialog
      onOpenChange={(open) => {
        if (!open) stopSpeaking();
      }}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[92dvh] w-[calc(100%-1.5rem)] overflow-y-auto rounded-3xl bg-card p-5 sm:max-w-xl sm:rounded-3xl sm:p-7">
        <div className="flex items-center gap-3 pr-6">
          <SonaAvatar className="size-12" {...expression} />
          <div className="min-w-0">
            <DialogTitle className="truncate font-extrabold">{activeLesson.titleVi}</DialogTitle>
            <DialogDescription className="mt-0.5 text-xs">
              Học thử miễn phí cùng Sona AI · {activeLesson.level} · Không cần tài khoản
            </DialogDescription>
          </div>
        </div>
        <TrialRound
          key={`${activeLesson.id}:${runKey}`}
          lesson={activeLesson}
          onExpressionChange={setExpression}
          onSwitchLesson={(nextLesson) => {
            stopSpeaking();
            setActiveLesson(nextLesson);
            setRunKey((k) => k + 1);
          }}
          onRestart={() => {
            stopSpeaking();
            setRunKey((k) => k + 1);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}

function TrialRound({
  onExpressionChange,
  lesson,
  onSwitchLesson,
  onRestart,
}: {
  onExpressionChange: (expression: SonaExpression) => void;
  lesson: Lesson;
  onSwitchLesson: (nextLesson: Lesson) => void;
  onRestart: () => void;
}) {
  const [questions] = useState(() => trialQuestions(lesson).slice(0, 2));
  const [step, setStep] = useState<"quiz" | "speak" | "summary">("quiz");
  const [index, setIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [hint, setHint] = useState(false);
  const [audio, setAudio] = useState(canSpeak);
  const [speakingEval, setSpeakingEval] = useState<SpeakingEvaluation | null>(null);

  const trialScenario = pickGuestTrialForLesson(lesson.id);
  const current = step === "quiz" ? questions[index] : undefined;

  useEffect(() => () => stopSpeaking(), [index, step]);

  const totalSteps = questions.length + 1;
  const activeStepNum = step === "quiz" ? index : questions.length;

  // Smart recommendation after trial based on listening + speaking performance
  const lessonRef = getLesson(lesson.id);
  const needsPronunciationBase =
    correctCount < questions.length ||
    (speakingEval !== null && speakingEval.overallScore < PASS_SPEAKING_SCORE);
  const pronFirst = getTrack("pronunciation")?.units[0]?.lessons[0];
  const recommendedLesson =
    needsPronunciationBase && pronFirst && pronFirst.id !== lesson.id
      ? pronFirst
      : (lessonRef?.next ?? getTrack("core")?.units[0]?.lessons[1] ?? lesson);
  const recommendedTrack = getLesson(recommendedLesson.id)?.track ?? lessonRef?.track;

  if (step === "summary") {
    const speakScore = speakingEval?.overallScore ?? null;
    const diagnosisText =
      speakScore !== null && speakScore >= 80 && correctCount === questions.length
        ? "Tai nghe và phát âm của bạn rất ổn! Bạn đã sẵn sàng đi tiếp bài hội thoại sâu hơn."
        : needsPronunciationBase
          ? "Bạn nên củng cố âm cuối & nối âm với lộ trình Gỡ gốc Phát âm để nghe–nói bật nhanh hơn."
          : "Khởi đầu rất tốt! Hãy thử ngay bài tiếp theo hoặc tạo tài khoản để học trọn bài đầy đủ 5 chặng.";

    return (
      <div className="space-y-4" role="status">
        <div className="bg-mesh relative overflow-hidden rounded-3xl p-5 text-center text-white">
          <div className="bg-dots absolute inset-0 opacity-30" aria-hidden />
          <div className="relative">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-extrabold">
              <Sparkles className="size-3.5 text-honey" /> Hoàn thành học thử!
            </span>
            <p className="mt-2.5 text-2xl font-black">
              Nghe hiểu {correctCount}/{questions.length}
              {speakScore !== null ? ` · Nói AI ${speakScore}/100` : ""}
            </p>
            <p className="mt-1.5 text-sm text-white/80">{diagnosisText}</p>
          </div>
        </div>

        {/* Personalized Next Step Card */}
        <div className="rounded-2xl border border-primary/25 bg-primary-soft/60 p-4">
          <p className="text-xs font-extrabold text-primary">Đề xuất bước tiếp theo dành cho bạn</p>
          <p className="mt-1 font-display text-base font-extrabold text-foreground">
            {recommendedLesson.titleVi}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {recommendedTrack?.title} · {recommendedLesson.level} · {recommendedLesson.goal}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {recommendedLesson.id !== lesson.id && (
              <Button size="default" onClick={() => onSwitchLesson(recommendedLesson)}>
                Học thử bài gợi ý <ArrowRight className="size-4" />
              </Button>
            )}
            {recommendedTrack && (
              <Button size="default" variant="outline" asChild>
                <Link to="/learn/$trackId" params={{ trackId: recommendedTrack.id }}>
                  Xem lộ trình {recommendedTrack.title}
                </Link>
              </Button>
            )}
          </div>
        </div>

        <div className="grid gap-2">
          <Button size="lg" variant="default" className="w-full" asChild>
            <Link to="/auth" search={{ mode: "signup", redirect: `/talk/${recommendedLesson.id}` }}>
              Tạo tài khoản miễn phí để học trọn bài &amp; lưu kết quả
            </Link>
          </Button>
          <Button variant="ghost" size="sm" onClick={onRestart}>
            <RotateCcw className="size-3.5" /> Thử lại bài này
          </Button>
        </div>
      </div>
    );
  }

  if (step === "speak") {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3 text-xs font-bold text-muted-foreground">
          <span className="inline-flex items-center gap-1 text-primary">
            <Mic className="size-3.5" /> Bước {totalSteps}/{totalSteps} · Nói thử cùng Sona AI
          </span>
          <div className="flex flex-1 gap-1.5">
            {Array.from({ length: totalSteps }).map((_, i) => (
              <span key={i} className="h-1.5 flex-1 rounded-full bg-primary" />
            ))}
          </div>
        </div>

        <GuestSpeakingTrial
          initialScenario={trialScenario}
          onExpressionChange={onExpressionChange}
          compact
          onScored={(ev) => setSpeakingEval(ev)}
        />

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <Button variant="ghost" size="sm" onClick={() => setStep("summary")}>
            {speakingEval ? "Xem gợi ý bài tiếp theo" : "Bỏ qua bước nói"}
          </Button>
          {speakingEval && (
            <Button size="lg" onClick={() => setStep("summary")}>
              Xem kết quả &amp; gợi ý học tiếp <ArrowRight className="size-4" />
            </Button>
          )}
        </div>
      </div>
    );
  }

  const { phrase, choices } = current!;
  const answered = picked !== null;
  const play = (speed: number) => {
    const reset = () => onExpressionChange(relaxed);
    speak(phrase.en, speed, {
      onStart: () => onExpressionChange({ mood: "speaking", characters: 0 }),
      onEnd: reset,
      onCancel: reset,
      onError: () => {
        reset();
        setAudio(false);
      },
    });
  };

  return (
    <div className="grid gap-4">
      <div
        className="flex items-center gap-3 text-xs font-bold text-muted-foreground"
        aria-live="polite"
      >
        <span>
          Bước {activeStepNum + 1}/{totalSteps} · Nghe hiểu
        </span>
        <div className="flex flex-1 gap-1.5">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <span
              key={i}
              className={cn(
                "h-1.5 flex-1 rounded-full",
                i <= activeStepNum ? "bg-primary" : "bg-muted",
              )}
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
            {phrase.ipa && <p className="font-mono text-xs text-primary">{phrase.ipa}</p>}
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
        <p className="flex items-center gap-2 text-sm font-bold">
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
                "flex w-full items-center justify-between gap-2 rounded-xl border px-4 py-3 text-left text-sm font-semibold enabled:hover:border-primary enabled:hover:bg-primary-soft",
                correct && "border-success bg-success-soft",
                wrong && "border-destructive bg-destructive-soft",
              )}
              onClick={() => {
                setPicked(choice);
                if (choice === phrase.vi) setCorrectCount((c) => c + 1);
              }}
            >
              <span>{choice}</span>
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
          <div role="status" className="rounded-xl bg-background p-3 text-sm leading-relaxed">
            <p className="font-extrabold">
              {picked === phrase.vi ? "Chính xác!" : `Đáp án đúng là “${phrase.vi}”`}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {phrase.pronunciationTip ?? phrase.note ?? phrase.cloze?.explain}
            </p>
          </div>
          <Button
            size="lg"
            onClick={() => {
              setPicked(null);
              setHint(false);
              if (index + 1 < questions.length) {
                setIndex((i) => i + 1);
              } else {
                setStep("speak");
              }
            }}
          >
            {index + 1 < questions.length ? (
              <>
                Câu tiếp theo <ArrowRight className="size-4" />
              </>
            ) : (
              <>
                <Mic className="size-4" /> Sang bước nói thử cùng Sona AI
              </>
            )}
          </Button>
        </>
      )}
    </div>
  );
}
