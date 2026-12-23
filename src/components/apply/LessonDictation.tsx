import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Headphones,
  Lightbulb,
  Loader2,
  RotateCcw,
  Turtle,
  Volume2,
  XCircle,
  Zap,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { alignSpeech } from "@/lib/curriculum";
import { sfxCorrect, sfxWrong } from "@/lib/game-sfx";
import { useRecordSession } from "@/lib/progress";
import { speak, stopSpeaking } from "@/lib/speech";
import {
  buildDictationChallenge,
  checkDictationBlank,
  type StudyPhraseItem,
} from "@/lib/study-kit";
import { cn } from "@/lib/utils";
import { shuffle } from "@/lib/vocab";

export function LessonDictation({
  items,
  lessonTitle,
}: {
  items: StudyPhraseItem[];
  lessonTitle: string;
}) {
  const { user } = useAuth();
  const recordSession = useRecordSession();

  const [difficulty, setDifficulty] = useState<"easy" | "full">("easy");
  const [deck, setDeck] = useState<StudyPhraseItem[]>(() => items.slice(0, 8));
  const [idx, setIdx] = useState(0);
  const [blankValues, setBlankValues] = useState<string[]>([]);
  const [fullText, setFullText] = useState("");
  const [showVi, setShowVi] = useState(false);
  const [checked, setChecked] = useState<{
    passed: boolean;
    scorePct: number;
    blankCorrect?: boolean[] | undefined;
  } | null>(null);
  const [score, setScore] = useState(0);
  const [wordLog, setWordLog] = useState<{ id: string; correct: boolean }[]>([]);
  const [done, setDone] = useState(false);
  const [savedXp, setSavedXp] = useState<number | null>(null);

  useEffect(() => {
    setDeck(items.slice(0, 8));
    setIdx(0);
    setChecked(null);
    setScore(0);
    setWordLog([]);
    setDone(false);
    setSavedXp(null);
    return () => stopSpeaking();
  }, [items]);

  const item = deck[idx];
  const challenge = useMemo(
    () => (item ? buildDictationChallenge(item.phrase, difficulty) : null),
    [item, difficulty],
  );

  // Reset inputs & auto-play phrase on each new item
  useEffect(() => {
    if (!item || !challenge || done) return;
    setBlankValues(challenge.blanks.map(() => ""));
    setFullText("");
    setShowVi(false);
    setChecked(null);
    speak(item.phrase.en, 0.92);
    return () => stopSpeaking();
  }, [item, challenge, done]);

  const revealOneHint = () => {
    if (!challenge || checked) return;
    if (difficulty === "easy") {
      const next = [...blankValues];
      const targetIdx = next.findIndex(
        (v, i) => !checkDictationBlank(v, challenge.blanks[i] ?? ""),
      );
      if (targetIdx >= 0) {
        const answer = challenge.blanks[targetIdx] ?? "";
        const current = next[targetIdx] ?? "";
        const revealLen = Math.min(answer.length, Math.max(2, current.length + 2));
        next[targetIdx] = answer.slice(0, revealLen);
        setBlankValues(next);
      }
    } else {
      const words = challenge.fullEn.split(/\s+/);
      const typedWords = fullText.trim() ? fullText.trim().split(/\s+/) : [];
      const nextWord = words[typedWords.length];
      if (nextWord) {
        setFullText(typedWords.length > 0 ? `${fullText.trim()} ${nextWord} ` : `${nextWord} `);
      }
    }
  };

  const handleCheck = (e: FormEvent) => {
    e.preventDefault();
    if (!item || !challenge || checked) return;

    let passed = false;
    let scorePct = 0;
    let blankCorrect: boolean[] | undefined;

    if (difficulty === "easy") {
      blankCorrect = challenge.blanks.map((ans, i) =>
        checkDictationBlank(blankValues[i] ?? "", ans),
      );
      const ok = blankCorrect.filter(Boolean).length;
      scorePct = Math.round((ok / challenge.blanks.length) * 100);
      passed = ok === challenge.blanks.length;
    } else {
      const diff = alignSpeech(fullText, challenge.fullEn);
      scorePct = Math.round(diff.score * 100);
      passed = scorePct >= 80;
    }

    if (passed) {
      sfxCorrect();
      setScore((s) => s + 1);
    } else {
      sfxWrong();
    }

    setChecked({ passed, scorePct, blankCorrect });
    setWordLog((prev) => [...prev, { id: item.key, correct: passed }]);
  };

  const handleNext = () => {
    stopSpeaking();
    if (idx + 1 >= deck.length) {
      setDone(true);
      if (user && wordLog.length > 0) {
        const finalCorrect = wordLog.filter((w) => w.correct).length;
        recordSession.mutate(
          {
            mode: "dictation",
            label: `Nghe chép: ${lessonTitle}`,
            correct: finalCorrect,
            total: wordLog.length,
            words: wordLog,
          },
          { onSuccess: (r) => setSavedXp(r.xp_gained) },
        );
      }
    } else {
      setIdx(idx + 1);
    }
  };

  const restart = (freshShuffle = false) => {
    stopSpeaking();
    const nextDeck = (freshShuffle ? shuffle(items) : items).slice(0, 8);
    setDeck(nextDeck);
    setIdx(0);
    setScore(0);
    setWordLog([]);
    setDone(false);
    setChecked(null);
    setSavedXp(null);
  };

  if (!item || !challenge) return null;

  if (done) {
    const pct = deck.length ? Math.round((score / deck.length) * 100) : 0;
    return (
      <div className="animate-pop space-y-5 rounded-3xl border border-border bg-card p-6 text-center shadow-card sm:p-8">
        <span className="mx-auto inline-flex size-16 items-center justify-center rounded-3xl bg-primary-soft text-primary">
          <Headphones className="size-8" />
        </span>
        <div>
          <h2 className="font-display text-2xl font-black">Hoàn thành Nghe chép chính tả!</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Chính xác{" "}
            <b className="text-foreground">
              {score}/{deck.length} câu ({pct}%)
            </b>{" "}
            · Cấp độ {difficulty === "easy" ? "Điền từ khóa" : "Chép trọn câu"}
          </p>
        </div>

        {user && (
          <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-primary-soft px-4 py-2 text-sm font-extrabold text-primary">
            {recordSession.isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" /> Đang lưu điểm…
              </>
            ) : (
              <>
                <Zap className="size-4" />{" "}
                {savedXp !== null ? `+${savedXp} XP · Đã cập nhật SRS` : "Đã lưu kết quả"}
              </>
            )}
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-2.5">
          {difficulty === "easy" && (
            <Button
              size="lg"
              onClick={() => {
                setDifficulty("full");
                restart(true);
              }}
            >
              Thử cấp độ Chép trọn câu <ArrowRight className="size-4" />
            </Button>
          )}
          <Button size="lg" variant="outline" onClick={() => restart(true)}>
            <RotateCcw className="size-4" /> Luyện lượt mới
          </Button>
        </div>
      </div>
    );
  }

  const fullDiff =
    checked && difficulty === "full" ? alignSpeech(fullText, challenge.fullEn) : null;

  return (
    <div className="space-y-4">
      {/* Top difficulty & counter */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          {(
            [
              { id: "easy", label: "Điền từ khóa" },
              { id: "full", label: "Chép trọn câu" },
            ] as const
          ).map((lv) => (
            <button
              key={lv.id}
              type="button"
              onClick={() => {
                setDifficulty(lv.id);
                setChecked(null);
              }}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-extrabold transition-colors",
                difficulty === lv.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:border-primary/40",
              )}
            >
              {lv.label}
            </button>
          ))}
        </div>
        <span className="font-mono text-xs font-bold text-muted-foreground">
          Câu {idx + 1}/{deck.length} · Đúng {score}
        </span>
      </div>

      {/* Main Dictation Card */}
      <div className="space-y-5 rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6">
        {/* Audio player strip */}
        <div className="flex flex-wrap items-center justify-center gap-3 rounded-2xl bg-primary-soft/70 p-4">
          <button
            type="button"
            onClick={() => speak(item.phrase.en, 0.94)}
            className="bg-brand inline-flex size-14 items-center justify-center rounded-full text-white shadow-pop transition-transform active:scale-95"
            aria-label="Nghe câu tốc độ chuẩn"
          >
            <Volume2 className="size-6" />
          </button>
          <div className="space-y-1 text-left">
            <p className="text-sm font-extrabold text-foreground">Nghe kỹ và điền chính xác</p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => speak(item.phrase.en, 0.68)}
                className="inline-flex items-center gap-1 rounded-full bg-card px-2.5 py-1 text-xs font-bold text-primary shadow-xs hover:bg-secondary"
              >
                <Turtle className="size-3.5" /> Nghe chậm 0.7x
              </button>
              <button
                type="button"
                onClick={() => setShowVi((s) => !s)}
                className="inline-flex items-center gap-1 rounded-full bg-card px-2.5 py-1 text-xs font-bold text-muted-foreground shadow-xs hover:text-foreground"
              >
                {showVi ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                {showVi ? "Ẩn nghĩa Việt" : "Xem nghĩa Việt"}
              </button>
            </div>
          </div>
        </div>

        {showVi && (
          <p className="rounded-xl bg-secondary px-3.5 py-2 text-center text-sm font-bold text-foreground">
            “{item.phrase.vi}”
          </p>
        )}

        {/* Input area */}
        <form onSubmit={handleCheck} className="space-y-4">
          {difficulty === "easy" ? (
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-2.5 rounded-2xl border border-border bg-background p-4 text-base font-bold leading-relaxed sm:text-lg">
              {challenge.tokens.map((tok, ti) => {
                if (tok.kind === "text") {
                  return (
                    <span key={ti} className="text-foreground">
                      {tok.text}
                    </span>
                  );
                }
                const ok = checked?.blankCorrect?.[tok.blankIndex];
                const widthCh = Math.max(6, Math.min(18, tok.answer.length + 2));
                return (
                  <span key={ti} className="inline-flex items-center">
                    {tok.prefix}
                    <input
                      type="text"
                      lang="en"
                      autoComplete="off"
                      spellCheck={false}
                      disabled={Boolean(checked)}
                      value={blankValues[tok.blankIndex] ?? ""}
                      onChange={(e) => {
                        const next = [...blankValues];
                        next[tok.blankIndex] = e.target.value;
                        setBlankValues(next);
                      }}
                      placeholder={"_".repeat(Math.min(6, tok.answer.length))}
                      style={{ width: `${widthCh}ch` }}
                      aria-label={`Ô trống số ${tok.blankIndex + 1}`}
                      className={cn(
                        "rounded-xl border-2 bg-card px-2 py-1 text-center font-mono text-base font-extrabold outline-none transition-colors",
                        checked
                          ? ok
                            ? "border-success bg-success-soft text-success"
                            : "border-destructive bg-destructive-soft text-destructive"
                          : "border-primary/40 text-foreground focus:border-primary",
                      )}
                    />
                    {tok.suffix}
                  </span>
                );
              })}
            </div>
          ) : (
            <textarea
              rows={3}
              lang="en"
              autoComplete="off"
              spellCheck={false}
              disabled={Boolean(checked)}
              value={fullText}
              onChange={(e) => setFullText(e.target.value)}
              placeholder="Gõ trọn câu tiếng Anh bạn vừa nghe được…"
              aria-label="Gõ lại toàn bộ câu tiếng Anh"
              className="w-full rounded-2xl border-2 border-input bg-background p-4 text-base font-semibold outline-none focus:border-primary"
            />
          )}

          {!checked ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={revealOneHint}>
                <Lightbulb className="size-4 text-amber-500" /> Gợi ý 1 từ
              </Button>
              <Button
                type="submit"
                size="lg"
                disabled={
                  difficulty === "easy" ? blankValues.every((v) => !v.trim()) : !fullText.trim()
                }
              >
                Kiểm tra đáp án
              </Button>
            </div>
          ) : (
            <div className="animate-pop space-y-3">
              <div
                className={cn(
                  "rounded-2xl border p-4",
                  checked.passed
                    ? "border-success/30 bg-success-soft/70"
                    : "border-destructive/30 bg-destructive-soft/70",
                )}
              >
                <p
                  className={cn(
                    "flex items-center gap-2 text-sm font-extrabold",
                    checked.passed ? "text-success" : "text-destructive",
                  )}
                >
                  {checked.passed ? (
                    <CheckCircle2 className="size-4 shrink-0" />
                  ) : (
                    <XCircle className="size-4 shrink-0" />
                  )}
                  {checked.passed
                    ? `Chuẩn xác! (${checked.scorePct}%)`
                    : `Khớp ${checked.scorePct}% — xem câu gốc bên dưới nhé:`}
                </p>

                <p className="mt-2 text-base font-black text-foreground">{item.phrase.en}</p>
                {item.phrase.ipa && (
                  <p className="font-mono text-xs font-semibold text-primary">{item.phrase.ipa}</p>
                )}
                <p className="mt-1 text-xs font-semibold text-muted-foreground">{item.phrase.vi}</p>

                {fullDiff && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {fullDiff.words.map((w, wi) => (
                      <span
                        key={wi}
                        className={cn(
                          "rounded-md px-2 py-0.5 text-xs font-extrabold",
                          w.matched
                            ? "bg-success-soft text-success"
                            : "bg-destructive-soft text-destructive underline decoration-wavy",
                        )}
                      >
                        {w.word}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <Button type="button" size="xl" className="w-full" onClick={handleNext}>
                {idx + 1 >= deck.length ? "Xem kết quả" : "Câu tiếp theo"}{" "}
                <ArrowRight className="size-4" />
              </Button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
