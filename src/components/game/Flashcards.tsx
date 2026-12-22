import { useRef, useState } from "react";
import { RotateCcw, Check, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { POS_LABELS } from "@/lib/vocab";
import type { Answer } from "@/lib/srs";
import { cn } from "@/lib/utils";
import { GameProgress } from "./GameProgress";
import { SpeakButton } from "./SpeakButton";
import type { GameProps } from "./types";

/** Active recall: think of the meaning, flip, then rate yourself. "Chưa nhớ" cards come back once at the end. */
export function Flashcards({ words, onDone }: Pick<GameProps, "words" | "onDone">) {
  const [queue, setQueue] = useState(() => words.map((w) => w.id));
  const [pos, setPos] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const firstRating = useRef(new Map<string, boolean>());
  const requeued = useRef(new Set<string>());
  const byId = new Map(words.map((w) => [w.id, w]));

  const id = queue[pos];
  const word = id ? byId.get(id) : undefined;
  if (!word) return null;

  const rate = (known: boolean) => {
    if (!firstRating.current.has(word.id)) firstRating.current.set(word.id, known);
    let nextQueue = queue;
    if (!known && !requeued.current.has(word.id)) {
      requeued.current.add(word.id);
      nextQueue = [...queue, word.id];
      setQueue(nextQueue);
    }
    if (pos + 1 >= nextQueue.length) {
      const answers: Answer[] = words.map((w) => ({
        wordId: w.id,
        correct: firstRating.current.get(w.id) ?? false,
      }));
      onDone(answers);
      return;
    }
    setFlipped(false);
    setPos(pos + 1);
  };

  return (
    <div>
      <GameProgress current={pos} total={queue.length} label="Thẻ ghi nhớ" />
      <div className="flip-scene">
        <div
          role="button"
          tabIndex={0}
          aria-label={flipped ? "Lật về mặt trước" : "Lật thẻ xem nghĩa"}
          onClick={() => setFlipped((f) => !f)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setFlipped((f) => !f);
            }
          }}
          className={cn("flip-card relative h-80 cursor-pointer select-none", flipped && "flipped")}
        >
          <div className="flip-face paper-lines absolute inset-0 flex flex-col items-center justify-center rounded-3xl border bg-card p-6 text-center shadow-card">
            <Badge variant="secondary" className="mb-3">
              {POS_LABELS[word.p] ?? word.p}
            </Badge>
            <p className="break-words text-4xl font-extrabold tracking-tight text-foreground">{word.w}</p>
            {word.ipa && <p className="mt-1 font-mono text-sm text-primary">{word.ipa}</p>}
            <SpeakButton text={word.w} className="mt-4" />
            <p className="mt-6 text-xs text-muted-foreground">Nghĩ nghĩa của từ, rồi chạm để lật thẻ</p>
          </div>
          <div className="flip-face flip-back absolute inset-0 flex flex-col justify-center overflow-y-auto rounded-3xl border border-primary/30 bg-primary-soft p-5 shadow-card">
            <p className="text-sm font-semibold text-primary">
              {word.w} {word.ipa && <span className="font-mono text-xs opacity-80">{word.ipa}</span>}
            </p>
            <p className="mt-1 break-words text-2xl font-extrabold text-foreground">{word.vi}</p>
            {word.col && word.col.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {word.col.map((c) => (
                  <span
                    key={c}
                    className="rounded-full bg-card px-2.5 py-0.5 text-xs font-semibold text-foreground shadow-sm"
                  >
                    ✨ {c}
                  </span>
                ))}
              </div>
            )}
            <div className="mt-3 rounded-2xl bg-card p-3.5">
              <div className="flex items-start gap-2">
                <p className="min-w-0 flex-1 break-words text-sm font-medium text-foreground">{word.ex}</p>
                <SpeakButton text={word.ex} label="Nghe câu ví dụ" className="size-8" />
              </div>
              <p className="mt-1 break-words text-xs text-muted-foreground">{word.exVi}</p>
            </div>
            {word.vn && (
              <p className="mt-2.5 rounded-xl bg-destructive-soft px-3 py-1.5 text-xs font-semibold text-destructive">
                ⚠️ {word.vn}
              </p>
            )}
          </div>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {flipped ? (
          <>
            <Button variant="outline" size="lg" onClick={() => rate(false)}>
              <X /> Chưa nhớ
            </Button>
            <Button variant="success" size="lg" onClick={() => rate(true)}>
              <Check /> Đã nhớ
            </Button>
          </>
        ) : (
          <Button size="lg" className="col-span-2" onClick={() => setFlipped(true)}>
            <RotateCcw /> Lật thẻ
          </Button>
        )}
      </div>
    </div>
  );
}
