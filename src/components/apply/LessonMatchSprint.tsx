import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Flame,
  Loader2,
  Play,
  RotateCcw,
  Timer,
  Trophy,
  Volume2,
  Zap,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { sfxCorrect, sfxVictory, sfxWrong } from "@/lib/game-sfx";
import { useRecordSession } from "@/lib/progress";
import { speak, stopSpeaking } from "@/lib/speech";
import {
  buildMatchPairs,
  readMatchBestTime,
  saveMatchBestTime,
  type MatchCard,
  type MatchDeck,
  type StudyPhraseItem,
} from "@/lib/study-kit";
import { cn } from "@/lib/utils";

const ROUND_SECONDS = 60;

export function LessonMatchSprint({
  items,
  scopeKey,
  lessonTitle,
}: {
  items: StudyPhraseItem[];
  scopeKey: string;
  lessonTitle: string;
}) {
  const { user } = useAuth();
  const recordSession = useRecordSession();

  const [phase, setPhase] = useState<"ready" | "playing" | "won" | "timeout">("ready");
  const [deck, setDeck] = useState<MatchDeck>(() => buildMatchPairs(items, 6));
  const [selectedLeft, setSelectedLeft] = useState<MatchCard | null>(null);
  const [selectedRight, setSelectedRight] = useState<MatchCard | null>(null);
  const [matchedIds, setMatchedIds] = useState<Set<string>>(() => new Set());
  const [wrongFlash, setWrongFlash] = useState<[string, string] | null>(null);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [timeLeftMs, setTimeLeftMs] = useState(ROUND_SECONDS * 1000);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [bestTime, setBestTime] = useState<number | null>(() => readMatchBestTime(scopeKey));
  const [savedXp, setSavedXp] = useState<number | null>(null);

  const startedAtRef = useRef(0);

  useEffect(() => {
    setBestTime(readMatchBestTime(scopeKey));
    setPhase("ready");
    setDeck(buildMatchPairs(items, 6));
    return () => stopSpeaking();
  }, [items, scopeKey]);

  // Countdown tick while playing
  useEffect(() => {
    if (phase !== "playing") return;
    const id = window.setInterval(() => {
      const elapsed = Date.now() - startedAtRef.current;
      const remain = Math.max(0, ROUND_SECONDS * 1000 - elapsed);
      setTimeLeftMs(remain);
      if (remain <= 0) {
        window.clearInterval(id);
        sfxWrong();
        setPhase("timeout");
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [phase]);

  const startRound = () => {
    stopSpeaking();
    const nextDeck = buildMatchPairs(items, Math.min(6, items.length));
    setDeck(nextDeck);
    setSelectedLeft(null);
    setSelectedRight(null);
    setMatchedIds(new Set());
    setWrongFlash(null);
    setCombo(0);
    setMaxCombo(0);
    setMistakes(0);
    setSavedXp(null);
    setTimeLeftMs(ROUND_SECONDS * 1000);
    startedAtRef.current = Date.now();
    setPhase("playing");
  };

  const evaluatePair = (left: MatchCard, right: MatchCard) => {
    if (left.pairId === right.pairId) {
      sfxCorrect();
      const nextMatched = new Set(matchedIds);
      nextMatched.add(left.pairId);
      setMatchedIds(nextMatched);
      setSelectedLeft(null);
      setSelectedRight(null);
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));

      if (nextMatched.size >= deck.pairCount) {
        const secs = Math.max(0.5, (Date.now() - startedAtRef.current) / 1000);
        setElapsedSec(Math.round(secs * 10) / 10);
        const newBest = saveMatchBestTime(scopeKey, secs);
        setBestTime(newBest);
        sfxVictory();
        setPhase("won");

        if (user) {
          recordSession.mutate(
            {
              mode: "matching",
              label: `Nối cặp tốc độ: ${lessonTitle}`,
              correct: deck.pairCount,
              total: deck.pairCount + mistakes,
              words: deck.left.map((c) => ({ id: c.srsKey, correct: true })),
            },
            { onSuccess: (r) => setSavedXp(r.xp_gained) },
          );
        }
      }
    } else {
      sfxWrong();
      setMistakes((m) => m + 1);
      setCombo(0);
      setWrongFlash([left.id, right.id]);
      window.setTimeout(() => {
        setWrongFlash(null);
        setSelectedLeft(null);
        setSelectedRight(null);
      }, 360);
    }
  };

  const pickLeft = (card: MatchCard) => {
    if (phase !== "playing" || matchedIds.has(card.pairId) || wrongFlash) return;
    setSelectedLeft(card);
    if (selectedRight) {
      evaluatePair(card, selectedRight);
    }
  };

  const pickRight = (card: MatchCard) => {
    if (phase !== "playing" || matchedIds.has(card.pairId) || wrongFlash) return;
    setSelectedRight(card);
    if (selectedLeft) {
      evaluatePair(selectedLeft, card);
    }
  };

  if (phase === "ready") {
    return (
      <div className="space-y-5 rounded-3xl border border-border bg-card p-6 text-center shadow-card sm:p-8">
        <span className="mx-auto inline-flex size-16 items-center justify-center rounded-3xl bg-amber-500/15 text-amber-600 dark:text-amber-300">
          <Timer className="size-8" />
        </span>
        <div>
          <h2 className="font-display text-2xl font-black">Nối cặp tốc độ · 60 giây</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-muted-foreground">
            Chạm 1 câu tiếng Anh rồi chạm nghĩa tiếng Việt tương ứng nhanh nhất có thể để luyện phản
            xạ đọc–hiểu tức thì.
          </p>
        </div>
        {bestTime !== null && (
          <p className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3.5 py-1.5 text-xs font-extrabold text-primary">
            <Trophy className="size-3.5" /> Kỷ lục của bạn: {bestTime.toFixed(1)}s
          </p>
        )}
        <div>
          <Button size="xl" onClick={startRound}>
            <Play className="size-4 fill-current" /> Bắt đầu bấm giờ
          </Button>
        </div>
      </div>
    );
  }

  if (phase === "won" || phase === "timeout") {
    const won = phase === "won";
    return (
      <div className="animate-pop space-y-5 rounded-3xl border border-border bg-card p-6 text-center shadow-card sm:p-8">
        <span
          className={cn(
            "mx-auto inline-flex size-16 items-center justify-center rounded-3xl",
            won ? "bg-success-soft text-success" : "bg-destructive-soft text-destructive",
          )}
        >
          {won ? <Trophy className="size-8" /> : <Timer className="size-8" />}
        </span>
        <div>
          <h2 className="font-display text-2xl font-black">
            {won ? `Tuyệt vời! Hoàn thành trong ${elapsedSec.toFixed(1)}s` : "Hết 60 giây rồi!"}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {won
              ? `Combo cao nhất x${Math.max(1, maxCombo)} · Sai ${mistakes} lần`
              : `Bạn đã nối được ${matchedIds.size}/${deck.pairCount} cặp. Thử lại để phá kỷ lục nhé!`}
          </p>
          {bestTime !== null && won && (
            <p className="mt-2 text-xs font-extrabold text-primary">
              🏆 Thành tích tốt nhất: {bestTime.toFixed(1)}s
            </p>
          )}
        </div>

        {won && user && (
          <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-primary-soft px-4 py-2 text-sm font-extrabold text-primary">
            {recordSession.isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" /> Đang lưu XP…
              </>
            ) : (
              <>
                <Zap className="size-4" />{" "}
                {savedXp !== null ? `+${savedXp} XP · Đã cộng tiến độ` : "Đã lưu kết quả"}
              </>
            )}
          </div>
        )}

        <Button size="xl" onClick={startRound}>
          <RotateCcw className="size-4" /> Chơi vòng mới (xáo trộn)
        </Button>
      </div>
    );
  }

  const timeSec = (timeLeftMs / 1000).toFixed(1);
  const timerPct = Math.max(0, Math.min(100, (timeLeftMs / (ROUND_SECONDS * 1000)) * 100));
  const lowTime = timeLeftMs <= 10000;

  return (
    <div className="space-y-4">
      {/* Live HUD */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-card px-4 py-3 shadow-xs">
        <div className="flex items-center gap-2">
          <Timer
            className={cn("size-4", lowTime ? "animate-pulse text-destructive" : "text-primary")}
          />
          <span
            className={cn(
              "font-mono text-base font-black tabular-nums",
              lowTime ? "text-destructive" : "text-foreground",
            )}
          >
            {timeSec}s
          </span>
        </div>
        <div className="flex items-center gap-3 text-xs font-extrabold">
          <span className="inline-flex items-center gap-1 text-success">
            <CheckCircle2 className="size-3.5" /> {matchedIds.size}/{deck.pairCount} cặp
          </span>
          {combo >= 2 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-amber-700 dark:text-amber-300">
              <Flame className="size-3.5" /> Combo x{combo}
            </span>
          )}
        </div>
      </div>

      <div className="h-1.5 overflow-hidden rounded-full bg-secondary">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-100",
            lowTime ? "bg-destructive" : "bg-primary",
          )}
          style={{ width: `${timerPct}%` }}
        />
      </div>

      {/* Matching Grid */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5">
        {/* English Column */}
        <div className="space-y-2">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
            Tiếng Anh
          </p>
          {deck.left.map((card) => {
            const matched = matchedIds.has(card.pairId);
            const selected = selectedLeft?.id === card.id;
            const wrong = wrongFlash?.[0] === card.id;
            return (
              <div
                key={card.id}
                className={cn(
                  "relative flex items-center gap-1.5 rounded-2xl border-2 p-3 text-left transition-all",
                  matched
                    ? "pointer-events-none border-success/30 bg-success-soft/50 opacity-45"
                    : wrong
                      ? "animate-shake border-destructive bg-destructive-soft"
                      : selected
                        ? "border-primary bg-primary-soft shadow-sm"
                        : "border-border bg-card hover:border-primary/40",
                )}
              >
                <button
                  type="button"
                  disabled={matched}
                  onClick={() => pickLeft(card)}
                  className="min-w-0 flex-1 text-left"
                >
                  <span className="block text-xs font-extrabold leading-snug text-foreground sm:text-sm">
                    {card.text}
                  </span>
                </button>
                {!matched && (
                  <button
                    type="button"
                    aria-label="Nghe câu tiếng Anh"
                    onClick={(e) => {
                      e.stopPropagation();
                      speak(card.text, 0.94);
                    }}
                    className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary text-muted-foreground hover:bg-primary-soft hover:text-primary"
                  >
                    <Volume2 className="size-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Vietnamese Column */}
        <div className="space-y-2">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
            Tiếng Việt
          </p>
          {deck.right.map((card) => {
            const matched = matchedIds.has(card.pairId);
            const selected = selectedRight?.id === card.id;
            const wrong = wrongFlash?.[1] === card.id;
            return (
              <button
                key={card.id}
                type="button"
                disabled={matched}
                onClick={() => pickRight(card)}
                className={cn(
                  "flex min-h-[58px] w-full items-center rounded-2xl border-2 p-3 text-left text-xs font-bold leading-snug transition-all sm:text-sm",
                  matched
                    ? "pointer-events-none border-success/30 bg-success-soft/50 text-success opacity-45"
                    : wrong
                      ? "animate-shake border-destructive bg-destructive-soft text-destructive"
                      : selected
                        ? "border-primary bg-primary-soft text-primary shadow-sm"
                        : "border-border bg-card text-foreground hover:border-primary/40",
                )}
              >
                {card.text}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
