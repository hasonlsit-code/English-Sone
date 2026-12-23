import { useRef, useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { PencilLine } from "lucide-react";

import { Button } from "@/components/ui/button";
import { GrammarQuiz } from "@/components/game/GrammarQuiz";
import { SpeakButton } from "@/components/game/SpeakButton";
import { Summary } from "@/components/game/Summary";
import { useAuth } from "@/hooks/use-auth";
import { getGrammarLesson } from "@/lib/grammar";
import { useRecordSession, type RecordInput } from "@/lib/progress";
import type { Answer } from "@/lib/srs";
import { LeaveGuard } from "@/components/app/LeaveGuard";

export const Route = createFileRoute("/grammar/$id")({
  loader: ({ params }) => {
    const lesson = getGrammarLesson(params.id);
    if (!lesson) throw notFound();
    return { lesson };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.lesson.title} · Ngữ pháp tiếng Anh` : "Ngữ pháp" },
      { name: "description", content: loaderData?.lesson.summary ?? "Bài ngữ pháp tiếng Anh" },
      {
        property: "og:title",
        content: loaderData
          ? `${loaderData.lesson.title} (${loaderData.lesson.titleEn})`
          : "Ngữ pháp",
      },
      {
        property: "og:description",
        content: loaderData?.lesson.summary ?? "Bài ngữ pháp tiếng Anh",
      },
    ],
  }),
  component: GrammarPage,
});

function GrammarPage() {
  const { lesson } = Route.useLoaderData();
  const { user } = useAuth();
  const record = useRecordSession();
  const [phase, setPhase] = useState<"read" | "quiz" | "done">("read");
  const [run, setRun] = useState(0);
  const [result, setResult] = useState<Answer[]>([]);
  const lastInput = useRef<RecordInput | null>(null);

  const finish = (a: Answer[]) => {
    setResult(a);
    setPhase("done");
    if (!user) return;
    const correct = a.filter((x) => x.correct).length;
    const input: RecordInput = {
      mode: "grammar",
      label: lesson.title,
      correct,
      total: a.length,
      words: [],
      grammar: { lessonId: lesson.id, score: correct, total: a.length },
    };
    lastInput.current = input;
    record.mutate(input);
  };

  if (phase === "quiz")
    return (
      <>
        <LeaveGuard
          when
          description="Bạn đang làm dở bài tập ngữ pháp. Nếu thoát bây giờ, điểm của lượt này sẽ không được lưu."
        />
        <GrammarQuiz key={run} exercises={lesson.exercises} title={lesson.title} onDone={finish} />
      </>
    );
  if (phase === "done") {
    const correct = result.filter((x) => x.correct).length;
    return (
      <Summary
        title={`Ngữ pháp · ${lesson.title}`}
        correct={correct}
        total={result.length}
        result={record.data}
        saving={record.isPending}
        error={record.error ? record.error.message : null}
        wordResults={[]}
        onRetry={() => {
          record.reset();
          setRun(run + 1);
          setPhase("quiz");
        }}
        onSaveRetry={() => lastInput.current && record.mutate(lastInput.current)}
        extra={
          !user && (
            <p className="rounded-2xl bg-accent-soft p-3 text-sm">
              <Link to="/auth" className="font-bold underline">
                Đăng nhập
              </Link>{" "}
              để lưu điểm và nhận XP.
            </p>
          )
        }
      />
    );
  }

  return (
    <article className="space-y-5">
      <header className="bg-hero rounded-3xl p-5 text-white shadow-pop">
        <p className="text-sm opacity-90">{lesson.titleEn}</p>
        <h1 className="text-2xl font-black">{lesson.title}</h1>
        <p className="mt-1 text-sm opacity-90">{lesson.summary}</p>
      </header>
      {lesson.spokenTip && (
        <section className="rounded-2xl border border-lime bg-accent-soft p-4 text-sm">
          <p className="font-extrabold text-foreground">🗣️ Mẹo dùng khi nói &amp; IELTS</p>
          <p className="mt-1 text-foreground">{lesson.spokenTip}</p>
        </section>
      )}
      <section>
        <h2 className="mb-2 font-extrabold">Công thức</h2>
        <div className="space-y-2">
          {lesson.formulas.map((f) => (
            <div key={f.label} className="rounded-2xl border bg-card p-3">
              <p className="text-xs font-semibold text-muted-foreground">{f.label}</p>
              <p className="break-words font-bold text-primary">{f.formula}</p>
            </div>
          ))}
        </div>
      </section>
      <section>
        <h2 className="mb-2 font-extrabold">Giải thích</h2>
        <ul className="list-disc space-y-1 pl-5 text-sm">
          {lesson.explanation.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
        {lesson.signals && <p className="mt-2 rounded-xl bg-muted p-3 text-sm">{lesson.signals}</p>}
      </section>
      <section>
        <h2 className="mb-2 font-extrabold">Ví dụ</h2>
        <ul className="space-y-2">
          {lesson.examples.map((e) => (
            <li key={e.en} className="flex items-start gap-2 rounded-2xl border bg-card p-3">
              <div className="min-w-0 flex-1">
                <p className="break-words font-semibold">{e.en}</p>
                <p className="break-words text-sm text-muted-foreground">{e.vi}</p>
              </div>
              <SpeakButton text={e.en} className="size-8" />
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="mb-2 font-extrabold">Lỗi người Việt hay mắc</h2>
        <ul className="space-y-2">
          {lesson.mistakes.map((m) => (
            <li key={m.wrong} className="rounded-2xl border bg-card p-3 text-sm">
              <p className="break-words text-destructive line-through">{m.wrong}</p>
              <p className="break-words font-semibold text-success">{m.right}</p>
              <p className="mt-1 text-muted-foreground">{m.note}</p>
            </li>
          ))}
        </ul>
      </section>
      <Button size="lg" className="w-full" onClick={() => setPhase("quiz")}>
        <PencilLine /> Làm {lesson.exercises.length} bài tập
      </Button>
    </article>
  );
}
