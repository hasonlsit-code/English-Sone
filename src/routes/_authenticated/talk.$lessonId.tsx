import { useState } from "react";
import { createFileRoute, notFound } from "@tanstack/react-router";

import { LessonPlayer } from "@/components/talk/LessonPlayer";
import { getLesson } from "@/data/curriculum";

export const Route = createFileRoute("/_authenticated/talk/$lessonId")({
  loader: ({ params }) => {
    const ref = getLesson(params.lessonId);
    if (!ref) throw notFound();
    return { title: ref.lesson.titleVi, goal: ref.lesson.goal };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.title ?? "Bài học"} · Sonevo` },
      { name: "description", content: loaderData?.goal ?? "Bài học tiếng Anh giao tiếp" },
    ],
  }),
  component: TalkPage,
});

function TalkPage() {
  const { lessonId } = Route.useParams();
  const ref = getLesson(lessonId)!;
  const [run, setRun] = useState(0);
  // Keying by lesson + run restarts the player (fresh shuffle) on retry or when moving to the next lesson.
  return (
    <LessonPlayer key={`${lessonId}:${run}`} lessonRef={ref} onRetry={() => setRun((r) => r + 1)} />
  );
}
