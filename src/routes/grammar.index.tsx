import { createFileRoute, Link } from "@tanstack/react-router";

import { GRAMMAR_LESSONS } from "@/lib/grammar";
import { useGrammarScores } from "@/lib/progress";

export const Route = createFileRoute("/grammar/")({
  head: () => ({
    meta: [
      { title: "12 bài ngữ pháp tiếng Anh · Game Học Tiếng Anh 3000 Từ" },
      { name: "description", content: "12 bài ngữ pháp cốt lõi với công thức, giải thích tiếng Việt, ví dụ song ngữ, lỗi thường gặp và bài tập." },
      { property: "og:title", content: "12 bài ngữ pháp tiếng Anh" },
      { property: "og:description", content: "Thì, so sánh, câu điều kiện, bị động, mệnh đề quan hệ, câu tường thuật, in/on/at." },
    ],
  }),
  component: GrammarList,
});

function GrammarList() {
  const scores = useGrammarScores();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-black">Ngữ pháp</h1>
      <div className="grid gap-3 sm:grid-cols-2">
        {GRAMMAR_LESSONS.map((l, i) => {
          const s = scores.data?.[l.id];
          return (
            <Link key={l.id} to="/grammar/$id" params={{ id: l.id }} className="flex min-w-0 gap-3 rounded-2xl border bg-card p-4 shadow-card hover:border-primary/50">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft font-black text-primary">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{l.title}</p>
                <p className="truncate text-xs text-muted-foreground">{l.titleEn}</p>
                {s && <p className="mt-1 text-xs font-semibold text-success">Điểm cao nhất: {s.best_score}/{s.total}</p>}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
