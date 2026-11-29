import { useEffect, useRef, useState } from "react";

import { shuffle, type Word } from "@/lib/vocab";
import type { Answer } from "@/lib/srs";
import { cn } from "@/lib/utils";
import { Feedback } from "./Feedback";
import { GameProgress } from "./GameProgress";
import type { GameProps } from "./types";

const ROUND_SIZE = 5;

export function MatchingGame({ words, onDone }: Pick<GameProps, "words" | "onDone">) {
  const [rounds] = useState(() => {
    const s = shuffle(words);
    const out: { left: Word[]; right: Word[] }[] = [];
    for (let i = 0; i < s.length; i += ROUND_SIZE) {
      const chunk = s.slice(i, i + ROUND_SIZE);
      out.push({ left: shuffle(chunk), right: shuffle(chunk) });
    }
    return out;
  });
  const [r, setR] = useState(0);
  const [selL, setSelL] = useState<string | null>(null);
  const [selR, setSelR] = useState<string | null>(null);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [mistakes, setMistakes] = useState<Set<string>>(new Set());
  const [flash, setFlash] = useState<{ l: string; r: string } | null>(null);
  const answers = useRef<Answer[]>([]);
  const round = rounds[r];

  useEffect(() => {
    if (!selL || !selR) return;
    if (selL === selR) {
      setMatched((m) => new Set(m).add(selL));
      setSelL(null);
      setSelR(null);
      return;
    }
    setMistakes((m) => new Set(m).add(selL));
    setFlash({ l: selL, r: selR });
    const t = setTimeout(() => {
      setFlash(null);
      setSelL(null);
      setSelR(null);
    }, 600);
    return () => clearTimeout(t);
  }, [selL, selR]);

  if (!round) return null;
  const done = matched.size === round.left.length;
  const roundOk = mistakes.size === 0;
  const missed = round.left.filter((w) => mistakes.has(w.id));

  const next = () => {
    for (const w of round.left) answers.current.push({ wordId: w.id, correct: !mistakes.has(w.id) });
    if (r + 1 >= rounds.length) {
      onDone(answers.current);
      return;
    }
    setR(r + 1);
    setMatched(new Set());
    setMistakes(new Set());
  };

  const tile = (id: string, side: "l" | "r", text: string) => {
    const isMatched = matched.has(id);
    const selected = side === "l" ? selL === id : selR === id;
    const wrong = flash && (side === "l" ? flash.l === id : flash.r === id);
    return (
      <button
        key={id}
        type="button"
        disabled={isMatched || !!flash || done}
        onClick={() => (side === "l" ? setSelL(id) : setSelR(id))}
        className={cn(
          "min-h-14 w-full min-w-0 rounded-2xl border-2 px-3 py-2 text-sm font-semibold shadow-press transition-all break-words",
          side === "l" ? "text-base" : "text-left",
          !isMatched && !selected && !wrong && "border-border bg-card hover:border-primary/50",
          selected && !wrong && "border-primary bg-primary-soft",
          wrong && "animate-shake border-destructive bg-destructive-soft",
          isMatched && "border-success/50 bg-success-soft opacity-70",
        )}
      >
        {text}
      </button>
    );
  };

  return (
    <div>
      <GameProgress current={r} total={rounds.length} label="Nối cặp từ – nghĩa" />
      <p className="mb-3 text-sm text-muted-foreground">Chạm một từ tiếng Anh rồi chạm nghĩa tiếng Việt tương ứng.</p>
      <div className="grid grid-cols-2 gap-2">
        <div className="flex min-w-0 flex-col gap-2">{round.left.map((w) => tile(w.id, "l", w.w))}</div>
        <div className="flex min-w-0 flex-col gap-2">{round.right.map((w) => tile(w.id, "r", w.vi))}</div>
      </div>
      {done && (
        <div className="mt-4">
          <Feedback
            key={r}
            correct={roundOk}
            title={roundOk ? "Nối đúng tất cả!" : "Hoàn thành – có cặp bị nối sai"}
            answer={
              !roundOk && (
                <ul className="mt-1 space-y-0.5">
                  {missed.map((w) => (
                    <li key={w.id}>
                      <b>{w.w}</b> = {w.vi}
                    </li>
                  ))}
                </ul>
              )
            }
            onNext={next}
          />
        </div>
      )}
    </div>
  );
}
