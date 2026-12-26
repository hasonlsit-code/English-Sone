import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Flashcards } from "@/components/game/Flashcards";
import { ChoiceQuiz } from "@/components/game/ChoiceQuiz";
import { TypingGame } from "@/components/game/TypingGame";
import { MatchingGame } from "@/components/game/MatchingGame";
import { SentenceOrder } from "@/components/game/SentenceOrder";
import { Summary } from "@/components/game/Summary";
import { useLearner } from "@/hooks/use-learner";
import { useRecordSession, type RecordInput } from "@/lib/progress";
import { aggregateAnswers, dueWords, isMastered, type Answer } from "@/lib/srs";
import { LEVELS, LEVEL_INFO, batchLabel, sample, type Level, type Word } from "@/lib/vocab";
import { LeaveGuard } from "@/components/app/LeaveGuard";

const MODES: Record<string, string> = {
  flashcards: "Thẻ ghi nhớ",
  quiz: "Trắc nghiệm tốc độ",
  typing: "Gõ từ",
  matching: "Nối cặp",
  ordering: "Sắp xếp câu",
};

export const Route = createFileRoute("/_authenticated/practice/$mode")({
  validateSearch: (s: Record<string, unknown>): { src?: string } =>
    typeof s["src"] === "string" ? { src: s["src"] } : {},
  beforeLoad: ({ params }) => {
    if (!MODES[params.mode]) throw notFound();
  },
  head: ({ params }) => ({
    meta: [
      { title: `${MODES[params.mode] ?? "Luyện tập"} · Sonevo` },
      { name: "description", content: "Luyện tập từ vựng tiếng Anh theo chế độ bạn chọn." },
      { property: "og:title", content: `${MODES[params.mode] ?? "Luyện tập"} · Sonevo` },
      { property: "og:description", content: "Luyện từ vựng với lặp lại ngắt quãng." },
    ],
  }),
  component: PracticeMode,
});

function PracticeMode() {
  const { mode } = Route.useParams();
  const { src = "A1" } = Route.useSearch();
  const L = useLearner();
  const record = useRecordSession();
  const [run, setRun] = useState(0);
  const [words, setWords] = useState<Word[] | null>(null);
  const [done, setDone] = useState<Answer[] | null>(null);
  const lastInput = useRef<RecordInput | null>(null);

  useEffect(() => {
    if (!L.vocab || L.loading || words) return;
    const v = L.vocab;
    let w: Word[];
    let label = src;
    if (src === "due") w = dueWords(v.words, L.progress, L.today, 10);
    else if ((LEVELS as string[]).includes(src)) {
      label = LEVEL_INFO[src as Level].name;
      const lw = v.words.filter((x) => x.lv === (src as Level));
      const due = dueWords(lw, L.progress, L.today, 10);
      const fresh = lw.filter((x) => !L.progress[x.id]).slice(0, 30);
      const learning = lw.filter((x) => L.progress[x.id] && !isMastered(L.progress[x.id]));
      w = [
        ...due,
        ...sample(
          [...learning, ...fresh].filter((x) => !due.includes(x)),
          10 - due.length,
        ),
      ];
    } else {
      const b = v.batchById.get(src);
      w = b ? b.w.map((id) => v.byId.get(id)).filter((x): x is Word => !!x) : [];
      if (b) label = batchLabel(b);
    }
    lastLabel.current = label;
    setWords(w);
  }, [L.vocab, L.loading, L.progress, L.today, src, words, run]);
  const lastLabel = useRef(src);

  if (!L.vocab || !words)
    return <Loader2 className="mx-auto mt-10 size-8 animate-spin text-muted-foreground" />;
  if (words.length < 4)
    return (
      <div className="rounded-3xl border bg-card p-6 text-center shadow-card">
        <p className="font-bold">Chưa đủ từ để luyện (cần ít nhất 4).</p>
        <Button asChild className="mt-4">
          <Link to="/practice">Chọn nguồn khác</Link>
        </Button>
      </div>
    );

  const finish = (a: Answer[]) => {
    const agg = aggregateAnswers(a);
    const input: RecordInput = {
      mode,
      label: lastLabel.current,
      correct: agg.correct,
      total: agg.total,
      words: agg.words,
    };
    lastInput.current = input;
    record.mutate(input);
    setDone(a);
  };

  if (done) {
    const agg = aggregateAnswers(done);
    const per = new Map(agg.words.map((w) => [w.id, w.correct]));
    return (
      <Summary
        title={`${MODES[mode]} · ${lastLabel.current}`}
        correct={agg.correct}
        total={agg.total}
        result={record.data}
        saving={record.isPending}
        error={record.error ? record.error.message : null}
        wordResults={words
          .filter((w) => per.has(w.id))
          .map((w) => ({ word: w, correct: per.get(w.id) ?? false }))}
        nextLabel="Luyện tiếp"
        onNext={() => {
          setDone(null);
          setWords(null);
          record.reset();
          setRun(run + 1);
        }}
        onRetry={() => {
          setDone(null);
          record.reset();
          setRun(run + 1);
        }}
        onSaveRetry={() => lastInput.current && record.mutate(lastInput.current)}
      />
    );
  }

  const pool = L.vocab.words.filter((w) => w.lv === words[0]!.lv);
  const key = `${run}`;
  return (
    <div>
      <LeaveGuard
        when
        description="Bạn đang luyện dở. Nếu thoát bây giờ, kết quả lượt luyện này sẽ không được lưu."
      />
      {mode === "flashcards" && <Flashcards key={key} words={words} onDone={finish} />}
      {mode === "quiz" && <ChoiceQuiz key={key} words={words} pool={pool} speed onDone={finish} />}
      {mode === "typing" && <TypingGame key={key} words={words} onDone={finish} />}
      {mode === "matching" && <MatchingGame key={key} words={words} onDone={finish} />}
      {mode === "ordering" && <SentenceOrder key={key} words={words} onDone={finish} />}
    </div>
  );
}
