import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Loader2, RotateCcw, Search, Sparkles, X } from "lucide-react";

import { openTutor } from "@/components/chat/tutor-store";
import { SpeakButton } from "@/components/game/SpeakButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LEVELS, POS_LABELS, batchTitle, foldText, vocabQuery } from "@/lib/vocab";

export const Route = createFileRoute("/dictionary")({
  head: () => ({
    meta: [
      { title: "Từ điển 3000 từ tiếng Anh · Sonevo" },
      {
        name: "description",
        content:
          "Tra 3000 từ tiếng Anh thông dụng có phiên âm IPA, nghĩa tiếng Việt, câu ví dụ song ngữ và phát âm chuẩn.",
      },
      { property: "og:title", content: "Từ điển 3000 từ tiếng Anh · Sonevo" },
      {
        property: "og:description",
        content: "Phiên âm IPA đầy đủ, nghĩa tiếng Việt, từ loại, câu ví dụ song ngữ và phát âm.",
      },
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
    let list = vocab.data.words.filter(
      (w) => (!level || w.lv === level) && (!batch || w.b === batch),
    );
    if (f) {
      list = list.filter((w) => foldText(w.w).includes(f) || foldText(w.vi).includes(f));
      const rank = (s: string) => (s === f ? 0 : s.startsWith(f) ? 1 : 2);
      list.sort((a, b) => rank(foldText(a.w)) - rank(foldText(b.w)));
    }
    return list;
  }, [vocab.data, q, level, batch]);

  const batchesByLevel = useMemo(() => {
    if (!vocab.data) return [];
    const targets = level ? [level] : [...LEVELS];
    return targets.map((lv) => ({
      lv,
      items: vocab.data!.batches.filter((b) => b.lv === lv),
    }));
  }, [vocab.data, level]);

  const hasFilter = Boolean(q.trim() || level || batch);
  const clearFilters = () => {
    setQ("");
    setLevel("");
    setBatch("");
    setLimit(40);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-black sm:text-3xl">Từ điển 3.000 từ</h1>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
            Đầy đủ phiên âm IPA, ví dụ song ngữ và phát âm chuẩn cho mọi cấp độ A1–B2.
          </p>
        </div>
        {hasFilter && (
          <Button variant="ghost" size="sm" onClick={clearFilters} className="text-xs font-bold">
            <RotateCcw className="size-3.5" /> Xóa bộ lọc
          </Button>
        )}
      </div>

      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setLimit(40);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") setQ("");
          }}
          placeholder="Tìm theo từ tiếng Anh hoặc nghĩa tiếng Việt…"
          className="h-12 rounded-2xl border-2 pl-11 pr-10 text-base"
          aria-label="Tìm từ"
        />
        {q && (
          <button
            type="button"
            onClick={() => setQ("")}
            aria-label="Xóa từ tìm kiếm"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <select
          aria-label="Cấp độ"
          value={level}
          onChange={(e) => {
            setLevel(e.target.value);
            setBatch("");
            setLimit(40);
          }}
          className="h-11 min-w-0 rounded-xl border-2 bg-card px-3 text-sm font-semibold"
        >
          <option value="">Tất cả cấp độ (A1–B2)</option>
          {LEVELS.map((l) => (
            <option key={l} value={l}>
              Cấp độ {l}
            </option>
          ))}
        </select>

        <select
          aria-label="Lọc theo bài học"
          value={batch}
          onChange={(e) => {
            const val = e.target.value;
            setBatch(val);
            if (val && !level) {
              const found = vocab.data?.batches.find((b) => b.id === val);
              if (found) setLevel(found.lv);
            }
            setLimit(40);
          }}
          className="h-11 min-w-0 rounded-xl border-2 bg-card px-3 text-sm font-semibold"
        >
          <option value="">
            {level ? `Tất cả bài trong ${level}` : "Tất cả bài (hoặc chọn bài theo cấp độ)"}
          </option>
          {batchesByLevel.map((grp) => (
            <optgroup key={grp.lv} label={`Cấp độ ${grp.lv}`}>
              {grp.items.map((b) => (
                <option key={b.id} value={b.id}>
                  {batchTitle(b)}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>

      {vocab.isLoading ? (
        <Loader2 className="mx-auto size-8 animate-spin text-muted-foreground" />
      ) : (
        <>
          <p role="status" className="text-xs font-semibold text-muted-foreground">
            Tìm thấy <b className="text-foreground">{results.length.toLocaleString("vi-VN")}</b> từ
            {level ? ` · cấp độ ${level}` : ""}
            {q.trim() ? ` khớp với “${q.trim()}”` : ""}
          </p>

          {results.length === 0 ? (
            <div className="rounded-3xl border border-border bg-card p-7 text-center shadow-card">
              <span className="mx-auto inline-flex size-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                <Search className="size-6" />
              </span>
              <h2 className="mt-3 text-lg font-extrabold text-foreground">
                Không tìm thấy từ “{q.trim() || "phù hợp"}”
              </h2>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-muted-foreground">
                Từ này không nằm trong danh sách 3.000 từ cốt lõi
                {level ? ` ở cấp độ ${level}` : ""} hoặc có thể bị gõ nhầm chính tả.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {(level || batch) && (
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => {
                      setLevel("");
                      setBatch("");
                    }}
                  >
                    Tìm trên tất cả cấp độ
                  </Button>
                )}
                {hasFilter && (
                  <Button variant="outline" size="sm" onClick={clearFilters}>
                    <RotateCcw className="size-3.5" /> Xóa bộ lọc
                  </Button>
                )}
                {q.trim() && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      openTutor({
                        mode: "ask",
                        prompt: `Giải thích nghĩa, phiên âm IPA và 2 ví dụ tự nhiên của từ "${q.trim()}"`,
                      })
                    }
                  >
                    <Sparkles className="size-3.5 text-primary" /> Hỏi Sona về “{q.trim()}”
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {results.slice(0, limit).map((w) => (
                <li key={w.id} className="rounded-2xl border bg-card p-3.5 shadow-card">
                  <div className="flex items-start gap-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="break-words">
                        <b className="text-lg">{w.w}</b>{" "}
                        {w.ipa && (
                          <span className="font-mono text-xs font-semibold text-primary">
                            {w.ipa}
                          </span>
                        )}{" "}
                        <span className="text-xs text-muted-foreground">
                          ({POS_LABELS[w.p] ?? w.p}) · {w.lv}
                        </span>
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
          )}

          {limit < results.length && (
            <Button variant="outline" className="w-full" onClick={() => setLimit(limit + 40)}>
              Xem thêm ({results.length - limit} từ còn lại)
            </Button>
          )}
        </>
      )}
    </div>
  );
}
