import { useCallback, useEffect, useRef, useState } from "react";
import type { Dialogue, Lesson } from "@/data/curriculum/types";
import { alignSpeech } from "./curriculum";

export const RATES = [0.65, 0.8, 1, 1.15] as const;
export function echoDelay(text: string, speed: number) {
  return Math.round(
    Math.min(14000, Math.max(2500, 900 + (text.trim().split(/\s+/).length * 470) / speed)),
  );
}

type Playback = "all" | "one" | "echo" | "repeat";
type Speak = (
  text: string,
  rate: number,
  options: { alt: boolean; onEnd: () => void; onCancel: () => void; onError: () => void },
) => unknown;

// Both players advance only after the active line ends. Changing speed, replaying a
// single line or leaving the screen invalidates even callbacks already in the queue.
export function useDialogueAudio(
  dialogue: Dialogue,
  speak: Speak,
  stopSpeaking: () => void,
  initialRate = 1,
) {
  const [rate, setRate] = useState(initialRate);
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<"idle" | "playing" | "echo" | "finished" | "error">("idle");
  const [mode, setMode] = useState<Playback>("all");
  const run = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const active = phase === "playing" || phase === "echo";
  const invalidate = useCallback(() => {
    run.current++;
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
  }, []);
  useEffect(
    () => () => {
      invalidate();
    },
    [invalidate],
  );
  const stop = useCallback(() => {
    invalidate();
    stopSpeaking();
    setPhase("idle");
  }, [invalidate, stopSpeaking]);
  function play(start = index, kind: Playback = "all", speed = rate) {
    stop();
    const id = run.current;
    setMode(kind);
    const step = (i: number) => {
      if (id !== run.current) return;
      const line = dialogue.lines[i];
      if (!line) {
        setPhase("finished");
        return;
      }
      setIndex(i);
      setPhase("playing");
      speak(line[1], speed, {
        alt: line[0] === "B",
        onCancel: () => {
          if (run.current === id) setPhase("idle");
        },
        onError: () => {
          if (run.current === id) setPhase("error");
        },
        onEnd: () => {
          if (id !== run.current) return;
          if (kind === "one") {
            setPhase("idle");
            return;
          }
          const echo = kind === "echo" && line[0] === dialogue.you;
          if (echo) setPhase("echo");
          timer.current = setTimeout(
            () => step(kind === "repeat" ? i : i + 1),
            echo ? echoDelay(line[1], speed) : kind === "repeat" ? 1150 : 350,
          );
        },
      });
    };
    step(start);
  }
  const changeRate = (speed: number) => {
    setRate(speed);
    if (active) play(index, mode, speed);
  };
  return { index, rate, active, phase, mode, play, stop, changeRate };
}

export function useDictation(dialogue: Dialogue) {
  const [index, setIndex] = useState(0);
  const [draft, setDraft] = useState("");
  const [hint, setHint] = useState(false);
  const [checked, setChecked] = useState(false);
  const [solved, setSolved] = useState<Set<number>>(() => new Set());
  const line = dialogue.lines[index]!;
  const result = checked ? alignSpeech(draft, line[1]) : null;
  const correct = !!result && result.score === 1;
  function check() {
    if (!draft.trim()) return;
    setChecked(true);
    if (alignSpeech(draft, line[1]).score === 1) setSolved((prev) => new Set(prev).add(index));
  }
  function select(next: number) {
    if (!dialogue.lines[next]) return;
    setIndex(next);
    setDraft("");
    setHint(false);
    setChecked(false);
  }
  const pending = dialogue.lines.findIndex((_, i) => !solved.has(i));
  const next = index + 1 < dialogue.lines.length ? index + 1 : pending;
  return {
    index,
    draft,
    hint,
    checked,
    solved,
    line,
    result,
    correct,
    check,
    select,
    next,
    reveal: () => setHint(true),
    edit: (text: string) => {
      setDraft(text);
      setChecked(false);
    },
  };
}

/** Continue the actual lesson situation rather than the generic free-talk greeting. */
export function lessonConversation(lesson: Lesson) {
  const { dialogue, aiMission } = lesson;
  const pair = dialogue.lines.findIndex(
    ([who], i) => who !== dialogue.you && dialogue.lines[i + 1]?.[0] === dialogue.you,
  );
  const opening = dialogue.lines[Math.max(0, pair)]!;
  return {
    title: lesson.titleVi,
    level: lesson.level,
    scenario: aiMission?.scenario ?? dialogue.context + " " + lesson.goal,
    role: aiMission
      ? "English conversation partner in this scenario"
      : `Play ${dialogue.speakers[opening[0]]} in this situation. Continue in English.`,
    openingEn: aiMission?.openingEn ?? opening[1],
    openingVi: aiMission?.openingVi ?? opening[2],
    suggestion: !aiMission && pair >= 0 ? dialogue.lines[pair + 1]![1] : "",
  };
}
