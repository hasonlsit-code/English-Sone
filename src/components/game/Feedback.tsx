import { useEffect, useRef, type ReactNode } from "react";
import { CheckCircle2, XCircle, ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Correct answers move on automatically after this many milliseconds. */
export const AUTO_ADVANCE_MS = 3000;

interface FeedbackProps {
  correct: boolean;
  title?: string | undefined;
  answer?: ReactNode;
  detail?: ReactNode;
  onNext: () => void;
  nextLabel?: string | undefined;
}

/**
 * Answer feedback. Correct: countdown bar + auto-advance after 3s (tapping "Tiếp" early cancels the timer).
 * Wrong: stays on screen with the correct answer until the learner taps "Tiếp tục".
 */
export function Feedback({ correct, title, answer, detail, onNext, nextLabel }: FeedbackProps) {
  const fired = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const onNextRef = useRef(onNext);
  onNextRef.current = onNext;
  const btnRef = useRef<HTMLButtonElement>(null);

  const go = () => {
    if (fired.current) return;
    fired.current = true;
    if (timer.current) clearTimeout(timer.current);
    onNextRef.current();
  };

  useEffect(() => {
    btnRef.current?.focus({ preventScroll: true });
    btnRef.current?.scrollIntoView?.({ block: "nearest", behavior: "smooth" });
    if (!correct) return;
    timer.current = setTimeout(go, AUTO_ADVANCE_MS);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [correct]);

  return (
    <div
      role="status"
      className={cn(
        "animate-pop rounded-2xl border-2 p-4 shadow-card",
        correct ? "border-success/40 bg-success-soft" : "border-destructive/40 bg-destructive-soft",
      )}
    >
      <div className="flex items-start gap-3">
        {correct ? (
          <CheckCircle2 className="mt-0.5 size-6 shrink-0 text-success" />
        ) : (
          <XCircle className="mt-0.5 size-6 shrink-0 text-destructive" />
        )}
        <div className="min-w-0 flex-1">
          <p className={cn("font-bold", correct ? "text-success" : "text-destructive")}>
            {title ?? (correct ? "Chính xác!" : "Chưa đúng rồi")}
          </p>
          {answer && (
            <div className="mt-1 break-words text-sm text-foreground">
              {!correct && <span className="text-muted-foreground">Đáp án đúng: </span>}
              {answer}
            </div>
          )}
          {detail && <div className="mt-1 break-words text-sm text-muted-foreground">{detail}</div>}
        </div>
      </div>
      {correct && (
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-success/20" aria-hidden>
          <div
            data-testid="countdown"
            className="countdown-bar h-full rounded-full bg-success"
            style={{ ["--countdown-ms" as string]: `${AUTO_ADVANCE_MS}ms` }}
          />
        </div>
      )}
      <Button
        ref={btnRef}
        onClick={go}
        variant={correct ? "success" : "default"}
        size="lg"
        className="mt-3 w-full"
      >
        {nextLabel ?? (correct ? "Tiếp" : "Tiếp tục")}
        <ArrowRight />
      </Button>
    </div>
  );
}
