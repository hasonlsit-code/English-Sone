import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Layers, Zap, Keyboard, Shuffle, ListOrdered, BookOpenText, Search } from "lucide-react";

import { LevelGrid } from "@/components/app/LevelGrid";
import { useLearner } from "@/hooks/use-learner";
import { batchTitle, type Level } from "@/lib/vocab";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/practice/")({
  head: () => ({
    meta: [
      { title: "Luyện tập tự do · Game Học Tiếng Anh 3000 Từ" },
      { name: "description", content: "7 chế độ luyện tập: thẻ ghi nhớ, trắc nghiệm tốc độ, gõ từ, nối cặp, sắp xếp câu, ngữ pháp, từ điển." },
      { property: "og:title", content: "Luyện tập tự do · 3000 Từ" },
      { property: "og:description", content: "Chọn nguồn từ và chế độ luyện tập yêu thích." },
    ],
  }),
  component: PracticePage,
});

const MODES = [
  { mode: "flashcards", label: "Thẻ ghi nhớ", icon: Layers },
  { mode: "quiz", label: "Trắc nghiệm tốc độ", icon: Zap },
  { mode: "typing", label: "Gõ từ", icon: Keyboard },
  { mode: "matching", label: "Nối cặp", icon: Shuffle },
  { mode: "ordering", label: "Sắp xếp câu", icon: ListOrdered },
] as const;

function PracticePage() {
  const L = useLearner();
  const [src, setSrc] = useState<string>("A1");
  const [level, setLevel] = useState<Level>("A1");
  const batches = L.vocab?.batches.filter((b) => b.lv === level) ?? [];

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-black">Luyện tập tự do</h1>
      <section className="space-y-3">
        <p className="text-sm font-bold">1. Chọn nguồn từ</p>
        <button
          type="button"
          onClick={() => setSrc("due")}
          className={cn("w-full rounded-2xl border-2 p-3 text-left font-semibold", src === "due" ? "border-accent bg-accent-soft" : "bg-card")}
        >
          Từ đến hạn ôn ({L.due})
        </button>
        <LevelGrid selected={src === level ? level : null} onPick={(lv) => { setLevel(lv); setSrc(lv); }} />
        <select
          aria-label="Chọn bài"
          value={batches.some((b) => b.id === src) ? src : ""}
          onChange={(e) => setSrc(e.target.value || level)}
          className="h-12 w-full rounded-2xl border-2 bg-card px-3 text-sm"
        >
          <option value="">Ngẫu nhiên trong {level}</option>
          {batches.map((b) => <option key={b.id} value={b.id}>{batchTitle(b)}</option>)}
        </select>
      </section>
      <section className="space-y-3">
        <p className="text-sm font-bold">2. Chọn chế độ</p>
        <div className="grid grid-cols-2 gap-3">
          {MODES.map((m) => (
            <Link key={m.mode} to="/practice/$mode" params={{ mode: m.mode }} search={{ src }}
              className="flex min-w-0 flex-col items-start gap-2 rounded-2xl border bg-card p-4 shadow-card hover:border-primary/50">
              <m.icon className="size-6 text-primary" />
              <span className="truncate font-bold">{m.label}</span>
            </Link>
          ))}
          <Link to="/grammar" className="flex min-w-0 flex-col items-start gap-2 rounded-2xl border bg-card p-4 shadow-card">
            <BookOpenText className="size-6 text-primary" /><span className="truncate font-bold">Ngữ pháp</span>
          </Link>
          <Link to="/dictionary" className="flex min-w-0 flex-col items-start gap-2 rounded-2xl border bg-card p-4 shadow-card">
            <Search className="size-6 text-primary" /><span className="truncate font-bold">Từ điển</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
