import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Check,
  Headphones,
  Loader2,
  Lock,
  RotateCcw,
  Shuffle,
  Sparkles,
  Turtle,
  Volume2,
  X,
  Zap,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useRecordSession } from "@/lib/progress";
import { speak, stopSpeaking } from "@/lib/speech";
import type { StudyPhraseItem } from "@/lib/study-kit";
import { cn } from "@/lib/utils";
import { shuffle } from "@/lib/vocab";

type CardDirection = "en-vi" | "vi-en" | "audio";

const GUEST_PREVIEW_CARDS = 2;

const DIRECTIONS: { id: CardDirection; label: string; hint: string }[] = [
  { id: "en-vi", label: "Anh → Việt", hint: "Nhìn câu tiếng Anh & đoán nghĩa" },
  { id: "vi-en", label: "Việt → Anh", hint: "Nhớ chủ động từ nghĩa tiếng Việt" },
  { id: "audio", label: "Chỉ nghe", hint: "Luyện tai không nhìn chữ" },
];

export function LessonFlashcards({
  items,
  lessonTitle,
  isGuest,
  onRequireAuth,
}: {
  items: StudyPhraseItem[];
  lessonTitle: string;
  isGuest: boolean;
  onRequireAuth: (title: string, desc: string) => void;
}) {
  const { user } = useAuth();
  const recordSession = useRecordSession();

  const [direction, setDirection] = useState<CardDirection>("en-vi");
  const [queue, setQueue] = useState<StudyPhraseItem[]>(items);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [knownCount, setKnownCount] = useState(0);
  const [missedKeys, setMissedKeys] = useState<Set<string>>(() => new Set());
  const [results, setResults] = useState<Map<string, boolean>>(() => new Map());
  const [finished, setFinished] = useState(false);
  const [savedXp, setSavedXp] = useState<number | null>(null);

  useEffect(() => {
    setQueue(items);
    setIdx(0);
    setFlipped(false);
    setKnownCount(0);
    setMissedKeys(new Set());
    setResults(new Map());
    setFinished(false);
    setSavedXp(null);
    return () => stopSpeaking();
  }, [items]);

  const card = queue[idx];

  // Auto-play audio in "audio" or "en-vi" mode when moving to a new card
  useEffect(() => {
    if (!card || finished) return;
    if (direction === "audio") {
      speak(card.phrase.en, 0.92);
    }
    return () => stopSpeaking();
  }, [card, direction, finished]);

  const rateCard = useCallback(
    (knew: boolean) => {
      if (!card) return;
      stopSpeaking();

      // PLG gate: guests can flip & preview the first 2 cards; advancing past card 2 prompts free signup
      if (isGuest && idx + 1 >= GUEST_PREVIEW_CARDS && queue.length > GUEST_PREVIEW_CARDS) {
        onRequireAuth(
          `trọn bộ ${queue.length} Flashcard 3D & Lịch ôn SRS`,
          `Bạn đã trải nghiệm ${GUEST_PREVIEW_CARDS} thẻ đầu tiên. Đăng ký miễn phí để học hết bộ thẻ và tự động lưu tiến độ nhớ ngắt quãng (SRS).`,
        );
        return;
      }

      const nextResults = new Map(results);
      if (!nextResults.has(card.key)) {
        nextResults.set(card.key, knew);
      }
      setResults(nextResults);

      let nextQueue = queue;
      if (knew) {
        setKnownCount((c) => c + 1);
      } else {
        setMissedKeys((prev) => new Set(prev).add(card.key));
        // Re-queue missed card near the end so the learner genuinely masters it
        nextQueue = [...queue, card];
        setQueue(nextQueue);
      }

      if (idx + 1 >= nextQueue.length) {
        setFinished(true);
        if (user && nextResults.size > 0) {
          const words = Array.from(nextResults.entries()).map(([id, correct]) => ({
            id,
            correct,
          }));
          const correctCount = words.filter((w) => w.correct).length;
          recordSession.mutate(
            {
              mode: "flashcards",
              label: `Flashcard: ${lessonTitle}`,
              correct: correctCount,
              total: words.length,
              words,
            },
            {
              onSuccess: (res) => setSavedXp(res.xp_gained),
            },
          );
        }
      } else {
        setIdx(idx + 1);
        setFlipped(false);
      }
    },
    [card, idx, isGuest, lessonTitle, onRequireAuth, queue, recordSession, results, user],
  );

  // Keyboard shortcuts for desktop speed
  useEffect(() => {
    if (finished || !card) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === "Space") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (flipped && (e.key === "1" || e.key === "ArrowLeft")) {
        e.preventDefault();
        rateCard(false);
      } else if (flipped && (e.key === "2" || e.key === "ArrowRight")) {
        e.preventDefault();
        rateCard(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [card, finished, flipped, rateCard]);

  const restart = (shuffled: boolean) => {
    stopSpeaking();
    setQueue(shuffled ? shuffle(items) : items);
    setIdx(0);
    setFlipped(false);
    setKnownCount(0);
    setMissedKeys(new Set());
    setResults(new Map());
    setFinished(false);
    setSavedXp(null);
  };

  if (items.length === 0) {
    return (
      <div className="rounded-3xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
        Chưa có mẫu câu nào cho bộ thẻ này.
      </div>
    );
  }

  if (finished) {
    const firstTryKnown = Array.from(results.values()).filter(Boolean).length;
    const pct = results.size ? Math.round((firstTryKnown / results.size) * 100) : 100;
    return (
      <div className="animate-pop space-y-5 rounded-3xl border border-border bg-card p-6 text-center shadow-card sm:p-8">
        <div className="mx-auto inline-flex size-16 items-center justify-center rounded-3xl bg-success-soft text-success">
          <Sparkles className="size-8" />
        </div>
        <div>
          <h2 className="font-display text-2xl font-black text-foreground">
            Hoàn thành bộ Flashcard 3D!
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Đã thuộc ngay lần đầu:{" "}
            <b className="text-foreground">
              {firstTryKnown}/{results.size} mẫu câu ({pct}%)
            </b>
            {missedKeys.size > 0 && ` · Đã ôn lại ${missedKeys.size} thẻ khó`}
          </p>
        </div>

        {user && (
          <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-primary-soft px-4 py-2 text-sm font-extrabold text-primary">
            {recordSession.isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" /> Đang lưu lịch ôn SRS…
              </>
            ) : (
              <>
                <Zap className="size-4" />{" "}
                {savedXp !== null ? `+${savedXp} XP · Đã cập nhật SRS` : "Đã lưu tiến độ SRS"}
              </>
            )}
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-2.5 pt-1">
          <Button size="lg" onClick={() => restart(true)}>
            <Shuffle className="size-4" /> Xáo trộn ôn lại
          </Button>
          <Button size="lg" variant="outline" onClick={() => restart(false)}>
            <RotateCcw className="size-4" /> Học lại theo thứ tự
          </Button>
        </div>
      </div>
    );
  }

  if (!card) return null;

  const progressPct = Math.min(100, Math.round((knownCount / items.length) * 100));

  return (
    <div className="space-y-4">
      {/* Mode selector + progress */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Chế độ lật thẻ">
          {DIRECTIONS.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => {
                setDirection(d.id);
                setFlipped(false);
              }}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-extrabold transition-colors",
                direction === d.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:border-primary/40",
              )}
            >
              {d.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-bold text-muted-foreground">
            Thẻ {Math.min(idx + 1, queue.length)}/{queue.length}
          </span>
          <button
            type="button"
            onClick={() => restart(true)}
            title="Xáo trộn bộ thẻ"
            className="inline-flex size-8 items-center justify-center rounded-full border border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-primary"
          >
            <Shuffle className="size-3.5" />
          </button>
        </div>
      </div>

      {/* Mastery bar */}
      <div className="space-y-1">
        <div className="h-2 overflow-hidden rounded-full bg-secondary">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${Math.max(4, progressPct)}%` }}
          />
        </div>
        {isGuest && items.length > GUEST_PREVIEW_CARDS && (
          <p className="flex items-center justify-between text-[11px] font-semibold text-muted-foreground">
            <span>Chế độ xem thử: miễn phí {GUEST_PREVIEW_CARDS} thẻ đầu tiên</span>
            <button
              type="button"
              onClick={() =>
                onRequireAuth(
                  `trọn bộ ${items.length} Flashcard 3D`,
                  "Tạo tài khoản miễn phí để mở toàn bộ thẻ và lưu lịch ôn ngắt quãng SRS.",
                )
              }
              className="inline-flex items-center gap-1 font-extrabold text-primary hover:underline"
            >
              <Lock className="size-3" /> Mở khóa {items.length} thẻ
            </button>
          </p>
        )}
      </div>

      {/* 3D Flip Card */}
      <div className="flip-scene">
        <div
          role="button"
          tabIndex={0}
          onClick={() => setFlipped((f) => !f)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setFlipped((f) => !f);
            }
          }}
          aria-label={
            flipped
              ? "Mặt sau thẻ ghi nhớ, bấm để lật lại"
              : "Mặt trước thẻ ghi nhớ, bấm để xem đáp án"
          }
          className={cn(
            "flip-card relative min-h-[300px] w-full cursor-pointer select-none sm:min-h-[320px]",
            flipped && "flipped",
          )}
        >
          {/* FRONT */}
          <div className="flip-face absolute inset-0 flex flex-col justify-between rounded-3xl border-2 border-border bg-card p-6 shadow-card">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-primary-soft px-2.5 py-1 text-[11px] font-extrabold text-primary">
                {card.lessonTitle} · {card.level}
              </span>
              <span className="text-[11px] font-bold text-muted-foreground">
                {DIRECTIONS.find((d) => d.id === direction)?.hint}
              </span>
            </div>

            <div className="my-auto flex flex-col items-center py-4 text-center">
              {direction === "en-vi" && (
                <>
                  <p className="font-display text-2xl font-black leading-snug text-foreground sm:text-3xl">
                    {card.phrase.en}
                  </p>
                  {card.phrase.ipa && (
                    <p className="mt-2 font-mono text-sm font-semibold text-primary">
                      {card.phrase.ipa}
                    </p>
                  )}
                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        speak(card.phrase.en, 0.94);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3.5 py-2 text-xs font-extrabold text-primary hover:bg-primary hover:text-primary-foreground"
                    >
                      <Volume2 className="size-4" /> Nghe 1.0x
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        speak(card.phrase.en, 0.65);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-2 text-xs font-bold text-muted-foreground hover:text-foreground"
                    >
                      <Turtle className="size-3.5" /> 0.65x
                    </button>
                  </div>
                </>
              )}

              {direction === "vi-en" && (
                <>
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Bạn sẽ nói câu này bằng tiếng Anh thế nào?
                  </p>
                  <p className="mt-3 font-display text-2xl font-black leading-snug text-foreground sm:text-3xl">
                    {card.phrase.vi}
                  </p>
                  {card.phrase.pattern && (
                    <p className="mt-3 rounded-xl bg-secondary px-3 py-1.5 font-mono text-xs font-semibold text-muted-foreground">
                      Gợi ý khung: {card.phrase.pattern.template}
                    </p>
                  )}
                </>
              )}

              {direction === "audio" && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      speak(card.phrase.en, 0.92);
                    }}
                    className="bg-brand inline-flex size-20 items-center justify-center rounded-full text-white shadow-pop transition-transform active:scale-95"
                    aria-label="Nghe mẫu câu"
                  >
                    <Headphones className="size-9" />
                  </button>
                  <p className="mt-3 text-sm font-extrabold text-foreground">
                    Nghe kỹ và nhắc lại thành tiếng
                  </p>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      speak(card.phrase.en, 0.65);
                    }}
                    className="mt-2 inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1.5 text-xs font-bold text-muted-foreground hover:text-foreground"
                  >
                    <Turtle className="size-3.5" /> Nghe chậm 0.65x
                  </button>
                </>
              )}
            </div>

            <p className="text-center text-xs font-bold text-muted-foreground">
              Chạm vào thẻ (hoặc nhấn phím Space) để lật xem đáp án ↻
            </p>
          </div>

          {/* BACK */}
          <div className="flip-face flip-back absolute inset-0 flex flex-col justify-between overflow-y-auto rounded-3xl border-2 border-primary/40 bg-card p-6 shadow-pop">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-success-soft px-2.5 py-1 text-[11px] font-extrabold text-success">
                Đáp án &amp; Ghi nhớ sâu
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    speak(card.phrase.en, 0.94);
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-3 py-1 text-xs font-extrabold text-primary"
                >
                  <Volume2 className="size-3.5" /> Nghe
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    speak(card.phrase.en, 0.65);
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs font-bold text-muted-foreground"
                >
                  🐢
                </button>
              </div>
            </div>

            <div className="my-auto space-y-2.5 py-3 text-center">
              <p className="font-display text-xl font-black leading-snug text-foreground sm:text-2xl">
                {card.phrase.en}
              </p>
              {card.phrase.ipa && (
                <p className="font-mono text-xs font-semibold text-primary sm:text-sm">
                  {card.phrase.ipa}
                </p>
              )}
              <p className="text-base font-extrabold text-primary">{card.phrase.vi}</p>

              {card.phrase.pronunciationTip && (
                <p className="mx-auto max-w-md rounded-xl bg-primary-soft/60 px-3 py-2 text-left text-xs text-foreground">
                  <b>Mẹo phát âm:</b> {card.phrase.pronunciationTip}
                </p>
              )}

              {card.phrase.vietlish && (
                <p className="mx-auto flex max-w-md items-start gap-1.5 rounded-xl bg-destructive-soft/80 px-3 py-2 text-left text-xs text-destructive">
                  <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
                  <span>
                    <b>Tránh Vietlish:</b>{" "}
                    <span className="line-through">{card.phrase.vietlish.wrong}</span> —{" "}
                    {card.phrase.vietlish.why}
                  </span>
                </p>
              )}
            </div>

            <p className="text-center text-[11px] font-semibold text-muted-foreground">
              Chọn mức độ nhớ bên dưới để chuyển thẻ tiếp theo
            </p>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      {flipped ? (
        <div className="grid grid-cols-2 gap-3">
          <Button
            type="button"
            size="xl"
            variant="outline"
            onClick={() => rateCard(false)}
            className="border-destructive/40 text-destructive hover:bg-destructive-soft hover:text-destructive"
          >
            <X className="size-4" /> Chưa chắc (Ôn lại)
          </Button>
          <Button
            type="button"
            size="xl"
            onClick={() => rateCard(true)}
            className="bg-success text-success-foreground hover:bg-success/90"
          >
            <Check className="size-4" /> Đã nhớ!
          </Button>
        </div>
      ) : (
        <Button
          type="button"
          size="xl"
          variant="secondary"
          className="w-full font-extrabold"
          onClick={() => setFlipped(true)}
        >
          Lật xem đáp án
        </Button>
      )}
    </div>
  );
}
