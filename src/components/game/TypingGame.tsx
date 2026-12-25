import { useRef, useState, type FormEvent } from "react";
import { Lightbulb } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { POS_LABELS, shuffle, type Word } from "@/lib/vocab";
import type { Answer } from "@/lib/srs";
import { Feedback } from "./Feedback";
import { GameProgress } from "./GameProgress";
import { SpeakButton } from "./SpeakButton";
import type { GameProps } from "./types";

export function normalizeAnswer(s: string) {
  return s.toLowerCase().replace(/[’`]/g, "'").replace(/\s+/g, " ").trim();
}

function maskExample(ex: string, word: string) {
  const esc = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`\\b${esc}\\w*`, "i");
  return re.test(ex) ? ex.replace(re, "_____") : null;
}

export function TypingGame({ words, onDone }: Pick<GameProps, "words" | "onDone">) {
  const [items] = useState<Word[]>(() => shuffle(words));
  const [idx, setIdx] = useState(0);
  const [value, setValue] = useState("");
  const [result, setResult] = useState<boolean | null>(null);
  const [hint, setHint] = useState(false);
  const answers = useRef<Answer[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const word = items[idx];
  if (!word) return null;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (result !== null || !value.trim()) return;
    const ok = normalizeAnswer(value) === normalizeAnswer(word.w);
    setResult(ok);
    answers.current.push({ wordId: word.id, correct: ok });
  };

  const next = () => {
    if (idx + 1 >= items.length) {
      onDone(answers.current);
      return;
    }
    setIdx(idx + 1);
    setValue("");
    setResult(null);
    setHint(false);
    setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 50);
  };

  const masked = maskExample(word.ex, word.w);
  const hintText = word.w
    .split("")
    .map((c, i) => (i === 0 || c === " " || c === "-" ? c : "_"))
    .join(" ");

  return (
    <div>
      <GameProgress current={idx} total={items.length} label="Gõ từ tiếng Anh" />
      <div className="rounded-3xl border bg-card p-5 shadow-card">
        <p className="text-xs font-semibold text-muted-foreground">Gõ từ tiếng Anh có nghĩa là</p>
        <p className="mt-1 break-words text-2xl font-extrabold text-foreground">{word.vi}</p>
        <p className="text-xs text-muted-foreground">{POS_LABELS[word.p] ?? word.p}</p>
        {masked && (
          <p className="mt-3 break-words rounded-xl bg-muted p-3 text-sm text-foreground">
            {masked}
          </p>
        )}
        {hint && (
          <p className="mt-3 font-mono text-lg tracking-widest text-primary" aria-label="Gợi ý">
            {hintText}
          </p>
        )}
      </div>

      <form onSubmit={submit} className="mt-4 space-y-3">
        <Input
          ref={inputRef}
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          disabled={result !== null}
          placeholder="Nhập từ tiếng Anh…"
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          aria-label="Câu trả lời"
          className="h-14 rounded-2xl border-2 bg-card text-lg font-semibold"
        />
        {result === null && (
          <div className="grid grid-cols-[auto_1fr] gap-2">
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={() => setHint(true)}
              disabled={hint}
            >
              <Lightbulb /> Gợi ý
            </Button>
            <Button type="submit" size="lg" disabled={!value.trim()}>
              Kiểm tra
            </Button>
          </div>
        )}
      </form>

      {result !== null && (
        <div className="mt-4">
          <Feedback
            key={idx}
            correct={result}
            answer={
              <span className="inline-flex items-center gap-2">
                <b className="text-lg">{word.w}</b>
                <SpeakButton text={word.w} className="size-8" />
              </span>
            }
            detail={result ? word.ex : value ? `Bạn đã gõ: “${value}”` : undefined}
            onNext={next}
          />
        </div>
      )}
    </div>
  );
}
