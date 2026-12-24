import { useCallback, useEffect, useRef, useState } from "react";

import { AUDIO_HOLD_CAP_MS } from "@/lib/sona-rush";

export interface UseRushTimerOptions {
  /** Unique key per wave instance (triggers full reset when changed). */
  waveKey: string;
  /** Duration of the wave in milliseconds. */
  durationMs: number;
  /** True when the timer should actively tick down (false on lobby, boss, result, gameover). */
  active: boolean;
  /** Pauses countdown while preserving exact remaining milliseconds. */
  paused: boolean;
  /** Holds the countdown while partner audio plays (capped at AUDIO_HOLD_CAP_MS). */
  waitingForAudio: boolean;
  /** Called once when remaining time reaches 0. */
  onTimeout: () => void;
  /** Called once per integer second when 1..3 seconds remain. */
  onLowTick?: ((sec: number) => void) | undefined;
}

export interface UseRushTimerResult {
  timeLeftMs: number;
  totalMs: number;
  elapsedMs: number;
  progressPct: number;
  isHoldingAudio: boolean;
  addTime: (ms: number) => void;
  penalize: (ms: number) => void;
}

/**
 * Drift-free deadline-based countdown hook driven by `requestAnimationFrame` + `performance.now()`.
 * Holds during voice playback (capped at 5s) and cleanly supports Pause, Freeze (+5s), and penalties.
 */
export function useRushTimer({
  waveKey,
  durationMs,
  active,
  paused,
  waitingForAudio,
  onTimeout,
  onLowTick,
}: UseRushTimerOptions): UseRushTimerResult {
  const safeDuration = Math.max(1000, durationMs);
  const [timeLeftMs, setTimeLeftMs] = useState(safeDuration);
  const [totalMs, setTotalMs] = useState(safeDuration);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isHoldingAudio, setIsHoldingAudio] = useState(false);

  const remainingRef = useRef(safeDuration);
  const totalRef = useRef(safeDuration);
  const elapsedRef = useRef(0);
  const lastFrameRef = useRef<number | null>(null);
  const holdAccumRef = useRef(0);
  const timedOutRef = useRef(false);
  const lastTickSecRef = useRef(-1);
  const lastUiSyncRef = useRef(0);

  const onTimeoutRef = useRef(onTimeout);
  const onLowTickRef = useRef(onLowTick);
  onTimeoutRef.current = onTimeout;
  onLowTickRef.current = onLowTick;

  // Reset cleanly on every new wave key
  useEffect(() => {
    remainingRef.current = safeDuration;
    totalRef.current = safeDuration;
    elapsedRef.current = 0;
    holdAccumRef.current = 0;
    timedOutRef.current = false;
    lastTickSecRef.current = -1;
    lastFrameRef.current = null;
    lastUiSyncRef.current = 0;
    setTimeLeftMs(safeDuration);
    setTotalMs(safeDuration);
    setElapsedMs(0);
    setIsHoldingAudio(false);
  }, [waveKey, safeDuration]);

  const addTime = useCallback((ms: number) => {
    if (ms <= 0) return;
    remainingRef.current += ms;
    totalRef.current = Math.max(totalRef.current, remainingRef.current);
    setTimeLeftMs(remainingRef.current);
    setTotalMs(totalRef.current);
    lastTickSecRef.current = -1;
  }, []);

  const penalize = useCallback((ms: number) => {
    if (ms <= 0) return;
    remainingRef.current = Math.max(300, remainingRef.current - ms);
    setTimeLeftMs(remainingRef.current);
  }, []);

  useEffect(() => {
    if (!active || paused || timedOutRef.current) {
      lastFrameRef.current = null;
      if (!active || paused) setIsHoldingAudio(false);
      return;
    }

    let rafId = 0;
    lastFrameRef.current = performance.now();

    const step = (now: number) => {
      if (timedOutRef.current) return;
      const prev = lastFrameRef.current ?? now;
      lastFrameRef.current = now;
      // Clamp dt to 120ms so switching browser tabs doesn't wipe the entire wave unfairly
      const dt = Math.min(120, Math.max(0, now - prev));

      const shouldHold = waitingForAudio && holdAccumRef.current < AUDIO_HOLD_CAP_MS;
      if (shouldHold) {
        holdAccumRef.current += dt;
        setIsHoldingAudio((cur) => (cur ? cur : true));
        rafId = window.requestAnimationFrame(step);
        return;
      }

      setIsHoldingAudio((cur) => (cur ? false : cur));

      remainingRef.current = Math.max(0, remainingRef.current - dt);
      elapsedRef.current += dt;

      const sec = Math.ceil(remainingRef.current / 1000);
      if (sec <= 3 && sec > 0 && sec !== lastTickSecRef.current) {
        lastTickSecRef.current = sec;
        onLowTickRef.current?.(sec);
      }

      // Sync React state at ~20fps for smooth progress & minimal re-render overhead
      if (now - lastUiSyncRef.current >= 50 || remainingRef.current === 0) {
        lastUiSyncRef.current = now;
        setTimeLeftMs(remainingRef.current);
        setElapsedMs(elapsedRef.current);
      }

      if (remainingRef.current <= 0) {
        timedOutRef.current = true;
        onTimeoutRef.current();
        return;
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
      lastFrameRef.current = null;
    };
  }, [active, paused, waitingForAudio, waveKey]);

  const progressPct =
    totalMs > 0 ? Math.max(0, Math.min(100, (timeLeftMs / totalMs) * 100)) : 0;

  return {
    timeLeftMs,
    totalMs,
    elapsedMs,
    progressPct,
    isHoldingAudio,
    addTime,
    penalize,
  };
}
