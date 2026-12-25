import { useEffect, useRef, useState } from "react";

import type { Stage, StageOptions } from "./stage";

// Scene modules, and Three.js with them, load on demand after the page is interactive.
export function useThreeStage<T>(
  load: () => Promise<{ mount: (options: StageOptions<T>) => Stage }>,
  state: T,
  globalPointer = false,
  paused = false,
) {
  const hostRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef(state);
  const pausedRef = useRef(paused);
  const stageRef = useRef<Stage | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    stateRef.current = state;
    pausedRef.current = paused;
    stageRef.current?.refresh();
  }, [state, paused]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let cancelled = false;
    setReady(false);
    void load()
      .then(({ mount }) => {
        if (cancelled) return;
        stageRef.current = mount({ host, globalPointer, stateRef, pausedRef, setReady });
      })
      .catch(() => {
        // Keep the accessible HTML fallback if WebGL or the lazy chunk is unavailable.
        if (!cancelled) setReady(false);
      });

    return () => {
      cancelled = true;
      stageRef.current?.dispose();
      stageRef.current = null;
    };
  }, [load, globalPointer]);

  return { hostRef, ready };
}
