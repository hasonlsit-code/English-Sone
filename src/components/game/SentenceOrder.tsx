import { useRef, useState } from "react";
import { Undo2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { shuffle, type Word } from "@/lib/vocab";
import type { Answer } from "@/lib/srs";
import { cn } from "@/lib/utils";
import { Feedback } from "./Feedback";
import { GameProgress } from "./GameProgress";
import { SpeakButton } from "./SpeakButton";
import type { GameProps } from "./types";

export const ORDER_COUNT = 5;

function tokens(s: string) {
  return s.trim().split(/\s+/);
}

function scrambled(n: number) {
  const idx = Array.from({ length: n }, (_, i) => i);
  if (n < 2) return idx;
  for (let k = 0; k < 6; k++) {
    const s = shuffle(idx);
    if (s.some((v, i) => v !== i)) return s;
  }
  return idx.reverse();
}

export function SentenceOrder({ words, onDone }: Pick<GameProps, "words" | "onDone">) {
  const [items] = useState(() => {
    const good = words.filter((w) => {
      const n = tokens(w.ex).length;
      return n >= 3 && n <= 12;
    });
    const list = good.length >= 3 ? good : words;
    return shuffle(list)
      .slice(0, ORDER_COUNT)
      .map((w) => ({ word: w, toks: tokens(w.ex), order: scrambled(tokens(w.ex).length) }));
  });
  const [idx, setIdx] = useState(0);
  const [chosen, setChosen] = useState<number[]>([]);
  const [result, setResult] = useState<boolean | null>(null);
  const answers = useRef<Answer[]>([]);
  const item = items[idx];
  if (!item) return null;

  const check = () => {
    const ok = chosen.map((i) => item.toks[i]).join(" ") === item.toks.join(" ");
    setResult(ok);
    answers.current.push({ wordId: item.word.id, correct: ok });
  };

  const next = () => {
    if (idx + 1 >= items.length) {
      onDone(answers.current);
      return;
    }
    setIdx(idx + 1);
    setChosen([]);
    setResult(null);
  };

  const remaining = item.order.filter((i) => !chosen.includes(i));

  return (
    <div>
      <GameProgress current={idx} total={items.length} label="Sắp xếp câu" />
      <div className="rounded-3xl border bg-card p-5 shadow-card">
        <p className="text-xs font-semibold text-muted-foreground">Sắp xếp thành câu có nghĩa</p>
        <p className="mt-1 break-words font-semibold text-foreground">{item.word.exVi}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Từ khóa: <b className="text-primary">{item.word.w}</b>
        </p>
      </div>

      <div
        className={cn(
          "mt-4 flex min-h-20 flex-wrap content-start gap-2 rounded-2xl border-2 border-dashed p-3",
          result === true && "border-success bg-success-soft",
          result === false && "border-destructive bg-destructive-soft",
        )}
        aria-label="Câu của bạn"
      >
        {chosen.length === 0 && (
          <span className="text-sm text-muted-foreground">
            Chạm các từ bên dưới theo đúng thứ tự…
          </span>
        )}
        {chosen.map((i) => (
          <button
            key={i}
            type="button"
            disabled={result !== null}
            onClick={() => setChosen(chosen.filter((c) => c !== i))}
            className="rounded-xl border-2 border-primary/40 bg-primary-soft px-3 py-1.5 font-semibold text-foreground shadow-press"
          >
            {item.toks[i]}
          </button>
        ))}
      </div>

      <div className="mt-3 flex min-h-12 flex-wrap gap-2">
        {remaining.map((i) => (
          <button
            key={i}
            type="button"
            disabled={result !== null}
            onClick={() => setChosen([...chosen, i])}
            className="rounded-xl border-2 border-border bg-card px-3 py-1.5 font-semibold text-foreground shadow-press hover:border-primary/50"
          >
            {item.toks[i]}
          </button>
        ))}
      </div>

      {result === null && (
        <div className="mt-4 grid grid-cols-[auto_1fr] gap-2">
          <Button
            variant="outline"
            size="lg"
            onClick={() => setChosen(chosen.slice(0, -1))}
            disabled={!chosen.length}
            aria-label="Hoàn tác"
          >
            <Undo2 />
          </Button>
          <Button size="lg" onClick={check} disabled={chosen.length !== item.toks.length}>
            Kiểm tra
          </Button>
        </div>
      )}

      {result !== null && (
        <div className="mt-4">
          <Feedback
            key={idx}
            correct={result}
            answer={
              <span className="inline-flex flex-wrap items-center gap-2">
                <b>{item.word.ex}</b>
                <SpeakButton text={item.word.ex} label="Nghe câu" className="size-8" />
              </span>
            }
            detail={result ? item.word.ex : undefined}
            onNext={next}
          />
        </div>
      )}
    </div>
  );
}
