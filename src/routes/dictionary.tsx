import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, Loader2, RotateCcw, Search, Sparkles, X } from "lucide-react";

import { openTutor } from "@/components/chat/tutor-store";
import { SpeakButton } from "@/components/game/SpeakButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TRACKS, type Phrase } from "@/data/curriculum";
import { LEVEL_WORDS } from "@/components/learn/course-order";
import {
  LEVELS,
  LEVEL_INFO,
  POS_LABELS,
  batchTitle,
  foldText,
  vocabQuery,
  type Level,
  type Word,
} from "@/lib/vocab";
import { cn } from "@/lib/utils";

type SourceTab = "all" | "core" | "domains";

interface DomainPhraseEntry {
  id: string;
  phrase: Phrase;
  lessonId: string;
  lessonTitle: string;
  level: string;
  trackId: string;
  trackTitle: string;
  foldedEn: string;
  foldedVi: string;
}

const LIVE_TRACKS = TRACKS.filter((t) => t.status !== "soon");

const DOMAIN_PHRASES: DomainPhraseEntry[] = LIVE_TRACKS.flatMap((track) =>
  track.units.flatMap((unit) =>
    unit.lessons.flatMap((lesson) =>
      lesson.phrases.map((phrase, idx) => ({
        id: `dp:${lesson.id}:${idx}`,
        phrase,
        lessonId: lesson.id,
        lessonTitle: lesson.titleVi,
        level: lesson.level,
        trackId: track.id,
        trackTitle: track.title,
        foldedEn: foldText(phrase.en),
        foldedVi: foldText(phrase.vi),
      })),
    ),
  ),
);

type UnifiedItem =
  | { kind: "word"; word: Word; rank: number }
  | { kind: "phrase"; entry: DomainPhraseEntry; rank: number };

export const Route = createFileRoute("/dictionary")({
  head: () => ({
    meta: [
      { title: "Từ điển Anh – Việt & Kho mẫu câu đa ngành · Sonevo" },
      {
        name: "description",
        content:
          "Tra cứu từ vựng tiếng Anh thông dụng và kho mẫu câu giao tiếp thực tế từ 10 khóa học — có phiên âm IPA, cảnh báo Vietlish và phát âm chuẩn.",
      },
      { property: "og:title", content: "Từ điển Anh – Việt & Kho mẫu câu · Sonevo" },
      {
        property: "og:description",
        content:
          "Phiên âm IPA đầy đủ, nghĩa tiếng Việt, mẫu câu chuyên ngành thực tế và trợ lý tra cứu AI Sona.",
      },
    ],
  }),
  component: Dictionary,
});

/** Words come in frequency groups, course phrases carry the level of their lesson. */
function levelName(level: Level, source: SourceTab) {
  if (source === "domains") return `mức ${level}: ${LEVEL_WORDS[level]}`;
  const group = LEVEL_INFO[level].name;
  return source === "core" ? group : `${group}, mẫu câu mức ${level}`;
}

function Dictionary() {
  const vocab = useQuery(vocabQuery);
  const [source, setSource] = useState<SourceTab>("all");
  const [q, setQ] = useState("");
  const [level, setLevel] = useState<Level | "">("");
  const [batch, setBatch] = useState("");
  const [trackId, setTrackId] = useState("");
  const [limit, setLimit] = useState(40);

  const results = useMemo<UnifiedItem[]>(() => {
    const f = foldText(q);
    const rankOf = (enFolded: string, viFolded: string) => {
      if (!f) return 2;
      if (enFolded === f || viFolded === f) return 0;
      if (enFolded.startsWith(f) || viFolded.startsWith(f)) return 1;
      return 2;
    };

    const items: UnifiedItem[] = [];

    if ((source === "all" || source === "core") && vocab.data && !trackId) {
      for (const w of vocab.data.words) {
        if (level && w.lv !== level) continue;
        if (batch && w.b !== batch) continue;
        const wEn = foldText(w.w);
        const wVi = foldText(w.vi);
        if (f && !wEn.includes(f) && !wVi.includes(f)) continue;
        items.push({ kind: "word", word: w, rank: rankOf(wEn, wVi) });
      }
    }

    if ((source === "all" || source === "domains") && !batch) {
      for (const entry of DOMAIN_PHRASES) {
        if (trackId && entry.trackId !== trackId) continue;
        if (level && entry.level !== level) continue;
        if (f && !entry.foldedEn.includes(f) && !entry.foldedVi.includes(f)) continue;
        // In "all" without search query, keep core words first and surface domain phrases cleanly when searched or filtered
        const baseRank = f ? rankOf(entry.foldedEn, entry.foldedVi) : source === "domains" ? 0 : 3;
        items.push({ kind: "phrase", entry, rank: baseRank });
      }
    }

    if (f) {
      items.sort((a, b) => a.rank - b.rank);
    } else if (source === "all" && !trackId) {
      items.sort((a, b) => a.rank - b.rank);
    }

    return items;
  }, [vocab.data, source, q, level, batch, trackId]);

  const batchesByLevel = useMemo(() => {
    if (!vocab.data) return [];
    const targets = level ? [level] : LEVELS;
    return targets.map((lv) => ({
      lv,
      items: vocab.data!.batches.filter((b) => b.lv === lv),
    }));
  }, [vocab.data, level]);

  const hasFilter = Boolean(q.trim() || level || batch || trackId || source !== "all");
  const clearFilters = () => {
    setSource("all");
    setQ("");
    setLevel("");
    setBatch("");
    setTrackId("");
    setLimit(40);
  };

  const totalIndexed = (vocab.data?.words.length ?? 0) + DOMAIN_PHRASES.length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-black sm:text-3xl">Từ điển Anh – Việt</h1>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
            Kho từ vựng cốt lõi kết hợp{" "}
            <b className="text-foreground">{DOMAIN_PHRASES.length} mẫu câu thực tế</b> từ 10 khóa
            học — đầy đủ IPA và phát âm chuẩn.
          </p>
        </div>
        {hasFilter && (
          <Button variant="ghost" size="sm" onClick={clearFilters} className="text-xs font-bold">
            <RotateCcw className="size-3.5" /> Xóa bộ lọc
          </Button>
        )}
      </div>

      {/* Source Tabs */}
      <div role="tablist" aria-label="Nguồn từ điển" className="flex flex-wrap gap-1.5">
        {(
          [
            {
              id: "all",
              label: totalIndexed ? `Tất cả (${totalIndexed.toLocaleString("vi-VN")})` : "Tất cả",
            },
            { id: "core", label: "Từ vựng cốt lõi" },
            {
              id: "domains",
              label: `Mẫu câu 10 chuyên ngành (${DOMAIN_PHRASES.length})`,
            },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={source === t.id}
            onClick={() => {
              setSource(t.id);
              if (t.id === "core") setTrackId("");
              if (t.id === "domains") setBatch("");
              setLimit(40);
            }}
            className={cn(
              "rounded-full border px-3.5 py-2 text-xs font-extrabold transition-colors sm:text-sm",
              source === t.id
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-foreground hover:border-primary/50",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="sticky top-0 z-10 -mx-1 space-y-2.5 bg-background/95 px-1 pb-3 pt-1 backdrop-blur-md">
        <div className="grid gap-2.5 lg:grid-cols-[1.4fr_1fr]">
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
              placeholder="Tìm từ tiếng Anh, mẫu câu chuyên ngành hoặc nghĩa tiếng Việt…"
              className="h-12 rounded-2xl border-2 pl-11 pr-10 text-base"
              aria-label="Tìm từ hoặc mẫu câu"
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
              aria-label={source === "domains" ? "Mức của mẫu câu" : "Nhóm từ"}
              value={level}
              onChange={(e) => {
                setLevel(e.target.value as Level | "");
                setBatch("");
                setLimit(40);
              }}
              className="h-12 min-w-0 rounded-2xl border-2 bg-card px-3 text-sm font-semibold"
            >
              <option value="">
                {source === "domains" ? "Mọi mức" : "Cả bốn nhóm từ (theo mức hay gặp)"}
              </option>
              {LEVELS.map((l) => (
                <option key={l} value={l}>
                  {levelName(l, source)}
                </option>
              ))}
            </select>

            {source === "domains" ? (
              <select
                aria-label="Lọc theo khóa học"
                value={trackId}
                onChange={(e) => {
                  setTrackId(e.target.value);
                  setLimit(40);
                }}
                className="h-12 min-w-0 rounded-2xl border-2 bg-card px-3 text-sm font-semibold"
              >
                <option value="">Tất cả 10 khóa</option>
                {LIVE_TRACKS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title} ({t.levels})
                  </option>
                ))}
              </select>
            ) : (
              <select
                aria-label="Lọc theo bài học"
                value={batch}
                onChange={(e) => {
                  const val = e.target.value;
                  setBatch(val);
                  if (val) {
                    setTrackId("");
                    if (!level) {
                      const found = vocab.data?.batches.find((b) => b.id === val);
                      if (found) setLevel(found.lv);
                    }
                  }
                  setLimit(40);
                }}
                className="h-12 min-w-0 rounded-2xl border-2 bg-card px-3 text-sm font-semibold"
              >
                <option value="">
                  {level ? `Tất cả bài của ${LEVEL_INFO[level].name}` : "Tất cả bài từ vựng"}
                </option>
                {batchesByLevel.map((grp) => (
                  <optgroup key={grp.lv} label={LEVEL_INFO[grp.lv].name}>
                    {grp.items.map((b) => (
                      <option key={b.id} value={b.id}>
                        {batchTitle(b)}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            )}
          </div>
        </div>
      </div>

      {vocab.isLoading && source !== "domains" ? (
        <Loader2 className="mx-auto size-8 animate-spin text-muted-foreground" />
      ) : (
        <>
          <p role="status" className="text-xs font-semibold text-muted-foreground">
            Tìm thấy <b className="text-foreground">{results.length.toLocaleString("vi-VN")}</b> kết
            quả
            {level ? ` · ${levelName(level, source)}` : ""}
            {trackId ? ` · ${LIVE_TRACKS.find((t) => t.id === trackId)?.title ?? ""}` : ""}
            {q.trim() ? ` khớp với “${q.trim()}”` : ""}
          </p>

          {results.length === 0 ? (
            <div className="rounded-3xl border border-border bg-card p-7 text-center shadow-card">
              <span className="mx-auto inline-flex size-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                <Search className="size-6" />
              </span>
              <h2 className="mt-3 text-lg font-extrabold text-foreground">
                Không tìm thấy “{q.trim() || "kết quả phù hợp"}”
              </h2>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-muted-foreground">
                Mục này chưa có trong kho từ điển hiện tại
                {level ? ` ở ${levelName(level, source)}` : ""} hoặc có thể bị gõ nhầm chính tả. Bạn
                có thể hỏi AI Sona giải thích ngay lập tức.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {(level || batch || trackId) && (
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => {
                      setLevel("");
                      setBatch("");
                      setTrackId("");
                    }}
                  >
                    Tìm trên toàn bộ kho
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
                        prompt: `Giải thích nghĩa, phiên âm IPA và 2 ví dụ tự nhiên của "${q.trim()}"`,
                      })
                    }
                  >
                    <Sparkles className="size-3.5 text-primary" /> Hỏi Sona về “{q.trim()}”
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {results.slice(0, limit).map((item) =>
                item.kind === "word" ? (
                  <li key={item.word.id} className="rounded-2xl border bg-card p-3.5 shadow-card">
                    <div className="flex items-start gap-2.5">
                      <div className="min-w-0 flex-1">
                        <p className="break-words">
                          <b className="text-lg">{item.word.w}</b>{" "}
                          {item.word.ipa && (
                            <span className="font-mono text-xs font-semibold text-primary">
                              {item.word.ipa}
                            </span>
                          )}{" "}
                          <span className="text-xs text-muted-foreground">
                            ({POS_LABELS[item.word.p] ?? item.word.p}) ·{" "}
                            {LEVEL_INFO[item.word.lv].name}
                          </span>
                        </p>
                        <p className="break-words font-semibold text-primary">{item.word.vi}</p>
                        {item.word.col && item.word.col.length > 0 && (
                          <div className="mt-1.5 flex flex-wrap gap-1">
                            {item.word.col.map((c) => (
                              <span
                                key={c}
                                className="rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-semibold text-primary"
                              >
                                {c}
                              </span>
                            ))}
                          </div>
                        )}
                        <p className="mt-1.5 break-words text-sm">{item.word.ex}</p>
                        <p className="break-words text-sm text-muted-foreground">
                          {item.word.exVi}
                        </p>
                        {item.word.vn && (
                          <p className="mt-1.5 rounded-xl bg-destructive-soft/80 px-2.5 py-1 text-xs font-semibold text-destructive">
                            ⚠️ {item.word.vn}
                          </p>
                        )}
                      </div>
                      <SpeakButton text={item.word.w} />
                    </div>
                  </li>
                ) : (
                  <li key={item.entry.id} className="rounded-2xl border bg-card p-3.5 shadow-card">
                    <div className="flex items-start gap-2.5">
                      <div className="min-w-0 flex-1">
                        <div className="mb-1 flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-0.5 text-[11px] font-extrabold text-primary">
                            <BookOpen className="size-3" /> {item.entry.trackTitle}
                          </span>
                          <span className="rounded-md bg-secondary px-1.5 py-0.5 font-mono text-[11px] font-bold text-foreground">
                            {item.entry.level}
                          </span>
                          <Link
                            to="/learn/$trackId"
                            params={{ trackId: item.entry.trackId }}
                            className="text-[11px] font-semibold text-muted-foreground hover:text-primary hover:underline"
                          >
                            {item.entry.lessonTitle}
                          </Link>
                          <Link
                            to="/apply/$lessonId"
                            params={{ lessonId: item.entry.lessonId }}
                            className="ml-auto text-[11px] font-extrabold text-primary hover:underline"
                          >
                            Ôn bộ này →
                          </Link>
                        </div>
                        <p className="break-words text-base font-extrabold text-foreground">
                          {item.entry.phrase.en}
                        </p>
                        {item.entry.phrase.ipa && (
                          <p className="mt-0.5 font-mono text-xs font-semibold text-primary">
                            {item.entry.phrase.ipa}
                          </p>
                        )}
                        <p className="mt-1 break-words text-sm font-semibold text-foreground/90">
                          {item.entry.phrase.vi}
                        </p>
                        {item.entry.phrase.pattern && (
                          <p className="mt-1 text-xs text-muted-foreground">
                            Khung câu:{" "}
                            <code className="font-mono font-bold text-foreground">
                              {item.entry.phrase.pattern.template}
                            </code>
                          </p>
                        )}
                        {item.entry.phrase.vietlish && (
                          <p className="mt-1.5 rounded-xl bg-destructive-soft/80 px-2.5 py-1.5 text-xs text-destructive">
                            <b>Tránh Vietlish:</b>{" "}
                            <span className="line-through">{item.entry.phrase.vietlish.wrong}</span>{" "}
                            — {item.entry.phrase.vietlish.why}
                          </p>
                        )}
                      </div>
                      <SpeakButton text={item.entry.phrase.en} />
                    </div>
                  </li>
                ),
              )}
            </ul>
          )}

          {limit < results.length && (
            <Button variant="outline" className="w-full" onClick={() => setLimit(limit + 40)}>
              Xem thêm ({(results.length - limit).toLocaleString("vi-VN")} mục còn lại)
            </Button>
          )}
        </>
      )}
    </div>
  );
}
