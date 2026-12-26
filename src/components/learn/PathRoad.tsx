import { Link } from "@tanstack/react-router";
import { Check, ChevronDown, Zap } from "lucide-react";

import type { Lesson } from "@/data/curriculum";
import { isSetAside, lessonState, type ScoreMap } from "@/lib/curriculum";
import { stageLessons, type PathPosition, type StageStatus } from "@/lib/paths";
import { cn } from "@/lib/utils";
import { TrialLesson } from "./TrialLesson";

/** A path as a road: stages in order, where the learner stands, and the lessons on the way. */
export function PathRoad({
  position,
  scores,
  mine,
  member,
  openFirst = false,
}: {
  position: PathPosition;
  scores: ScoreMap;
  /** The learner follows this path, so it can say where they are. */
  mine: boolean;
  member: boolean;
  /** Show the first stage's lessons to someone who follows no path yet. */
  openFirst?: boolean;
}) {
  const { stages, next } = position;
  return (
    <ol>
      {stages.map((s, i) => {
        const here = mine && s === position.current;
        const lessons = stageLessons(s.stage);
        const minutes = lessons.reduce((sum, l) => sum + l.minutes, 0);
        return (
          <li key={s.stage.id} className="relative pl-12 sm:pl-16">
            {i < stages.length - 1 && (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-8 -bottom-4 left-[17px] border-l-4 border-dotted sm:left-[22px]",
                  s.state === "done" ? "border-success" : "border-input",
                )}
              />
            )}
            <Marker status={s} here={here} />
            <details className="group/stage" open={here || (openFirst && i === 0)}>
              <summary
                className={cn(
                  "flex cursor-pointer list-none items-start gap-3 rounded-2xl px-4 py-3 hover:bg-primary-soft [&::-webkit-details-marker]:hidden",
                  here && "bg-primary-soft",
                )}
              >
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline gap-x-3">
                    <span className="text-lg leading-snug font-extrabold sm:text-xl">
                      {s.stage.title}
                    </span>
                    {mine && <StateNote status={s} here={here} />}
                  </span>
                  <span className="mt-0.5 block text-[15px] leading-snug text-muted-foreground">
                    {s.stage.canDo}
                  </span>
                </span>
                <span className="mt-1 flex shrink-0 items-center gap-1 text-sm font-bold whitespace-nowrap">
                  <span className="hidden sm:inline">
                    {s.done > 0 ? `${s.done}/${s.total} bài` : `${s.total} bài · ${minutes} phút`}
                  </span>
                  <span className="sm:hidden">
                    {s.done > 0 ? `${s.done}/${s.total}` : `${s.total} bài`}
                  </span>
                  <ChevronDown className="size-5 text-muted-foreground motion-safe:transition-transform group-open/stage:rotate-180" />
                </span>
              </summary>
              <ul className="grid gap-x-6 pt-1 pb-2 md:grid-cols-2">
                {lessons.map((l) => (
                  <li key={l.id}>
                    <LessonLine
                      lesson={l}
                      scores={scores}
                      member={member}
                      next={mine && l.id === next?.id}
                    />
                  </li>
                ))}
              </ul>
            </details>
            {i < stages.length - 1 && <div className="h-3" />}
          </li>
        );
      })}
    </ol>
  );
}

function Marker({ status, here }: { status: StageStatus; here: boolean }) {
  const { stage, state } = status;
  return (
    <span
      className={cn(
        "absolute top-3 left-0 z-10 inline-flex size-9 items-center justify-center rounded-full text-base font-black sm:size-12 sm:text-xl",
        here
          ? "bg-sona text-ink ring-4 ring-sona/25"
          : state === "done"
            ? "bg-success text-success-foreground"
            : "border-2 border-input bg-card",
      )}
    >
      <span className="sr-only">{stage.label}: </span>
      {state === "done" ? (
        <Check aria-hidden="true" className="size-5 sm:size-6" />
      ) : (
        <span aria-hidden="true">{stage.label.match(/\d/)?.[0] ?? <Zap className="size-5" />}</span>
      )}
    </span>
  );
}

function StateNote({ status, here }: { status: StageStatus; here: boolean }) {
  const text = here
    ? "Bạn đang ở đây"
    : status.state === "known"
      ? "Bạn có thể đã biết"
      : status.state === "left"
        ? `Còn ${status.total - status.done} bài`
        : status.state === "done"
          ? "Đã xong"
          : null;
  if (!text) return null;
  return (
    <span className={cn("text-sm font-bold", here ? "text-primary" : "text-muted-foreground")}>
      {text}
    </span>
  );
}

/** One lesson on a line. Visitors get the short trial, members the lesson itself. */
export function LessonLine({
  lesson,
  scores,
  member,
  next,
}: {
  lesson: Lesson;
  scores: ScoreMap;
  member: boolean;
  next?: boolean;
}) {
  const { done } = lessonState(lesson.id, scores);
  const content = (
    <>
      <span
        className={cn(
          "inline-flex size-5 shrink-0 items-center justify-center rounded-full",
          done ? "bg-success text-success-foreground" : "border-2 border-input",
          next && "border-primary bg-primary",
        )}
      >
        {done && <Check aria-label="Đã đạt" className="size-3.5" />}
      </span>
      <span
        className={cn("min-w-0 flex-1 leading-snug", next ? "font-extrabold" : "font-semibold")}
      >
        {lesson.titleVi}
        {next && <span className="block text-sm text-primary">Bài tiếp theo</span>}
        {isSetAside(lesson.id, scores) && (
          <span className="block text-sm text-primary">Mới bổ sung</span>
        )}
      </span>
      <span className="shrink-0 text-sm text-muted-foreground">{lesson.minutes} phút</span>
    </>
  );
  const row =
    "flex min-h-12 w-full items-center gap-3 rounded-xl px-4 py-2 text-left text-[15px] hover:bg-primary-soft";
  return member ? (
    <Link to="/talk/$lessonId" params={{ lessonId: lesson.id }} className={row}>
      {content}
    </Link>
  ) : (
    <TrialLesson lesson={lesson}>
      <button type="button" className={row}>
        {content}
      </button>
    </TrialLesson>
  );
}
