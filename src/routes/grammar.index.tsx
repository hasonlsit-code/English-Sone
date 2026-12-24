import { createFileRoute, Link } from "@tanstack/react-router";

import { GRAMMAR_LESSONS } from "@/lib/grammar";
import { useGrammarScores } from "@/lib/progress";

export const Route = createFileRoute("/grammar/")({
  head: () => ({
    meta: [
      { title: `${GRAMMAR_LESSONS.length} chủ điểm ngữ pháp ứng dụng · Sonevo` },
      { name: "description", content: `${GRAMMAR_LESSONS.length} chủ điểm ngữ pháp cốt lõi & chống lỗi Vietlish cho người Việt: thì, mạo từ, danh từ đếm được, V-ing/to V, câu hỏi lịch sự, hedging, phrasal verbs.` },
      { property: "og:title", content: `${GRAMMAR_LESSONS.length} chủ điểm ngữ pháp tiếng Anh ứng dụng` },
      { property: "og:description", content: "Công thức ngắn gọn, mẹo nói tự nhiên, lỗi người Việt hay mắc và bài tập thực hành." },
    ],
  }),
  component: GrammarList,
});

function GrammarList() {
  const scores = useGrammarScores();
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-black">Ngữ pháp ứng dụng ({GRAMMAR_LESSONS.length} chủ điểm)</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Tập trung vào cách dùng thật khi giao tiếp &amp; chữa các lỗi người Việt mất điểm nhiều nhất.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {GRAMMAR_LESSONS.map((l, i) => {
          const s = scores.data?.[l.id];
          return (
            <Link key={l.id} to="/grammar/$id" params={{ id: l.id }} className="flex min-w-0 gap-3 rounded-2xl border bg-card p-4 shadow-card hover:border-primary/50">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft font-black text-primary">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate font-bold">{l.title}</p>
                  {l.level && (
                    <span className="shrink-0 rounded-full bg-navy px-2 py-0.5 text-[10px] font-bold text-white">
                      {l.level}
                    </span>
                  )}
                </div>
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
