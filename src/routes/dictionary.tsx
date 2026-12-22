import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SpeakButton } from "@/components/game/SpeakButton";
import { LEVELS, POS_LABELS, batchTitle, foldText, vocabQuery } from "@/lib/vocab";

export const Route = createFileRoute("/dictionary")({
  head: () => ({
    meta: [
      { title: "Từ điển 3000 từ tiếng Anh · Sonevo" },
      { name: "description", content: "Tra 3000 từ tiếng Anh thông dụng theo từ hoặc nghĩa tiếng Việt, lọc theo cấp độ và bài, nghe phát âm." },
      { property: "og:title", content: "Từ điển 3000 từ tiếng Anh" },
      { property: "og:description", content: "Nghĩa tiếng Việt, từ loại, câu ví dụ song ngữ và phát âm." },
    ],
  }),
  component: Dictionary,
});

function Dictionary() {
  const vocab = useQuery(vocabQuery);
  const [q, setQ] = useState("");
  const [level, setLevel] = useState("");
  const [batch, setBatch] = useState("");
  const [limit, setLimit] = useState(40);

  const results = useMemo(() => {
    if (!vocab.data) return [];
    const f = foldText(q);
    let list = vocab.data.words.filter((w) => (!level || w.lv === level) && (!batch || w.b === batch));
    if (f) {
      list = list.filter((w) => foldText(w.w).includes(f) || foldText(w.vi).includes(f));
      const rank = (s: string) => (s === f ? 0 : s.startsWith(f) ? 1 : 2);
      list.sort((a, b) => rank(foldText(a.w)) - rank(foldText(b.w)));
    }
    return list;
  }, [vocab.data, q, level, batch]);

  const batches = vocab.data?.batches.filter((b) => b.lv === level) ?? [];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-black">Từ điển</h1>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
        <Input value={q} onChange={(e) => { setQ(e.target.value); setLimit(40); }} placeholder="Tìm theo từ tiếng Anh hoặc nghĩa tiếng Việt…" className="h-12 rounded-2xl border-2 pl-10 text-base" aria-label="Tìm từ" />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <select aria-label="Cấp độ" value={level} onChange={(e) => { setLevel(e.target.value); setBatch(""); }} className="h-11 min-w-0 rounded-xl border-2 bg-card px-2 text-sm">
          <option value="">Tất cả cấp độ</option>
          {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
        <select aria-label="Bài" value={batch} disabled={!level} onChange={(e) => setBatch(e.target.value)} className="h-11 min-w-0 rounded-xl border-2 bg-card px-2 text-sm">
          <option value="">Tất cả bài</option>
          {batches.map((b) => <option key={b.id} value={b.id}>{batchTitle(b)}</option>)}
        </select>
      </div>
      {vocab.isLoading ? (
        <Loader2 className="mx-auto size-8 animate-spin text-muted-foreground" />
      ) : (
        <>
          <p className="text-xs text-muted-foreground">{results.length} từ</p>
          <ul className="space-y-2">
            {results.slice(0, limit).map((w) => (
              <li key={w.id} className="rounded-2xl border bg-card p-3 shadow-card">
                <div className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="break-words">
                      <b className="text-lg">{w.w}</b>{" "}
                      {w.ipa && <span className="font-mono text-xs text-primary">{w.ipa}</span>}{" "}
                      <span className="text-xs text-muted-foreground">({POS_LABELS[w.p] ?? w.p}) · {w.lv}</span>
                    </p>
                    <p className="break-words font-semibold text-primary">{w.vi}</p>
                    {w.col && w.col.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {w.col.map((c) => (
                          <span
                            key={c}
                            className="rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-semibold text-primary"
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                    )}
                    <p className="mt-1.5 break-words text-sm">{w.ex}</p>
                    <p className="break-words text-sm text-muted-foreground">{w.exVi}</p>
                    {w.vn && (
                      <p className="mt-1.5 rounded-xl bg-destructive-soft/80 px-2.5 py-1 text-xs font-semibold text-destructive">
                        ⚠️ {w.vn}
                      </p>
                    )}
                  </div>
                  <SpeakButton text={w.w} />
                </div>
              </li>
            ))}
          </ul>
          {limit < results.length && <Button variant="outline" className="w-full" onClick={() => setLimit(limit + 40)}>Xem thêm</Button>}
        </>
      )}
    </div>
  );
}
