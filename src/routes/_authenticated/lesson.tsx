import { useEffect, useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { CalendarClock, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { LevelGrid } from "@/components/app/LevelGrid";
import { LessonFlow } from "@/components/game/LessonFlow";
import { useLearner } from "@/hooks/use-learner";
import { grammarForBatch } from "@/lib/grammar";
import { countMastered, dueWords, pickNextBatch } from "@/lib/srs";
import { LEVELS, LEVEL_INFO, batchLabel, batchTitle, type Level, type Word } from "@/lib/vocab";

type LessonSearch = { batch?: string; level?: Level; src?: "due" };

export const Route = createFileRoute("/_authenticated/lesson")({
  validateSearch: (s: Record<string, unknown>): LessonSearch => {
    const out: LessonSearch = {};
    if (typeof s["batch"] === "string") out.batch = s["batch"];
    if (typeof s["level"] === "string" && (LEVELS as string[]).includes(s["level"]))
      out.level = s["level"] as Level;
    if (s["src"] === "due") out.src = "due";
    return out;
  },
  head: () => ({
    meta: [
      { title: "Bài học tích hợp · Sonevo" },
      {
        name: "description",
        content:
          "Học 10 từ qua 6 bước: thẻ ghi nhớ, trắc nghiệm, gõ từ, nối cặp, sắp xếp câu và ngữ pháp.",
      },
      { property: "og:title", content: "Bài học tích hợp · Sonevo" },
      {
        property: "og:description",
        content: "Một luồng học liền mạch trên cùng một nhóm từ, kết thúc bằng bảng tổng kết.",
      },
    ],
  }),
  component: LessonPage,
});

function LessonPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const L = useLearner();
  const [run, setRun] = useState(0);
  const [dueSet, setDueSet] = useState<Word[] | null>(null);

  useEffect(() => {
    if (!L.vocab || L.loading || !search.level || search.batch) return;
    const b = pickNextBatch(
      L.vocab.batches.filter((x) => x.lv === search.level),
      L.progress,
      L.today,
    );
    if (b) void navigate({ to: "/lesson", search: { batch: b.id }, replace: true });
  }, [L.vocab, L.loading, search.level, search.batch, L.progress, L.today, navigate]);

  useEffect(() => {
    if (search.src === "due" && L.vocab && !L.loading && dueSet === null) {
      setDueSet(dueWords(L.vocab.words, L.progress, L.today, 10));
    }
  }, [search.src, L.vocab, L.loading, L.progress, L.today, dueSet]);

  if (!L.vocab || L.loading)
    return <Loader2 className="mx-auto mt-10 size-8 animate-spin text-muted-foreground" />;
  const vocab = L.vocab;

  if (search.src === "due") {
    if (!dueSet) return null;
    if (dueSet.length < 4)
      return (
        <div className="rounded-3xl border bg-card p-6 text-center shadow-card">
          <CalendarClock className="mx-auto size-10 text-accent-foreground" />
          <p className="mt-2 font-bold">Chưa đủ từ đến hạn ôn (cần ít nhất 4).</p>
          <Button className="mt-4" onClick={() => void navigate({ to: "/lesson", search: {} })}>
            Học bài mới
          </Button>
        </div>
      );
    return (
      <LessonFlow
        key={run}
        title="Ôn tập đến hạn"
        words={dueSet}
        pool={vocab.words}
        grammar={grammarForBatch(dueSet[0]!.lv, run + 1)}
        onRetry={() => setRun(run + 1)}
      />
    );
  }

  const batch = search.batch ? vocab.batchById.get(search.batch) : undefined;
  if (batch) {
    const words = batch.w.map((id) => vocab.byId.get(id)).filter((w): w is Word => !!w);
    const levelBatches = vocab.batches.filter((b) => b.lv === batch.lv);
    const next =
      levelBatches.find((b) => b.n === batch.n + 1) ??
      vocab.batches.find((b) => b.lv === LEVELS[LEVELS.indexOf(batch.lv) + 1] && b.n === 1);
    return (
      <LessonFlow
        key={`${batch.id}-${run}`}
        title={batchLabel(batch)}
        words={words}
        pool={vocab.words.filter((w) => w.lv === batch.lv)}
        grammar={grammarForBatch(batch.lv, batch.n)}
        onRetry={() => setRun(run + 1)}
        onNext={
          next ? () => void navigate({ to: "/lesson", search: { batch: next.id } }) : undefined
        }
      />
    );
  }

  return <Picker />;
}

function Picker() {
  const L = useLearner();
  const navigate = useNavigate();
  const [level, setLevel] = useState<Level>("A1");
  const [limit, setLimit] = useState(20);
  const batches = useMemo(
    () => L.vocab?.batches.filter((b) => b.lv === level) ?? [],
    [L.vocab, level],
  );

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-black">Bài học tích hợp</h1>
      {L.due >= 4 && (
        <Button
          variant="accent"
          size="lg"
          className="w-full"
          onClick={() => void navigate({ to: "/lesson", search: { src: "due" } })}
        >
          <CalendarClock /> Ôn tập {L.due} từ đến hạn
        </Button>
      )}
      <LevelGrid
        mastered={L.masteredByLevel}
        selected={level}
        onPick={(lv) => {
          setLevel(lv);
          setLimit(20);
        }}
      />
      <Button
        size="lg"
        className="w-full"
        onClick={() => void navigate({ to: "/lesson", search: { level } })}
      >
        Bắt đầu bài gợi ý của {LEVEL_INFO[level].name}
      </Button>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {batches.slice(0, limit).map((b) => {
          const m = countMastered(b.w, L.progress);
          const seen = b.w.filter((id) => L.progress[id]).length;
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => void navigate({ to: "/lesson", search: { batch: b.id } })}
              className="min-w-0 rounded-2xl border bg-card p-3 text-left shadow-card hover:border-primary/50"
            >
              <p className="leading-snug font-bold">{batchTitle(b)}</p>
              <p className="truncate text-xs text-muted-foreground">
                {b.w
                  .slice(0, 4)
                  .map((id) => L.vocab?.byId.get(id)?.w)
                  .join(", ")}
                …
              </p>
              <p className="mt-1 text-xs font-semibold text-primary">
                Đã học {seen}/10 · Thuộc {m}/10
              </p>
            </button>
          );
        })}
      </div>
      {limit < batches.length && (
        <Button variant="outline" className="w-full" onClick={() => setLimit(limit + 20)}>
          Xem thêm bài
        </Button>
      )}
    </div>
  );
}
