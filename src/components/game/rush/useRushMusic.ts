import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { isSfxMuted } from "@/lib/game-sfx";

const LEVEL_KEY = "sonevo:rush_music_v1";
const DEFAULT_LEVEL = 25;
const TRACK = "/rush/sunset-sprint.mp3";

function readLevel() {
  // Migrate the old mute setting once, then keep the two controls independent.
  const initial = isSfxMuted() ? 0 : DEFAULT_LEVEL;
  try {
    const saved = localStorage.getItem(LEVEL_KEY);
    if (saved !== null && Number(saved) >= 0 && Number(saved) <= 100) return Number(saved);
    localStorage.setItem(LEVEL_KEY, String(initial));
  } catch {
    // Storage may be disabled.
  }
  return initial;
}

// This context only plays the recorded soundtrack. Suspending it preserves the
// loop position without interrupting prompts, recordings or the game's sound effects.
function createPlayer(onError: () => void) {
  const context = new AudioContext();
  const output = context.createGain();
  output.gain.value = 0;
  output.connect(context.destination);
  const request = new AbortController();
  const { signal } = request;
  const fail = () => {
    if (!signal.aborted) onError();
  };

  void context.resume().catch(fail);
  void fetch(TRACK, { signal })
    .then((response) => {
      if (!response.ok) throw new Error("Music unavailable");
      return response.arrayBuffer();
    })
    .then((data) => context.decodeAudioData(data))
    .then((buffer) => {
      if (signal.aborted) return;
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.connect(output);
      source.start();
    })
    .catch(fail);

  return {
    update(volume: number, hold: boolean, duck: boolean) {
      if (hold || volume === 0) {
        output.gain.cancelScheduledValues(context.currentTime);
        output.gain.value = 0;
        void context.suspend().catch(fail);
        return;
      }
      const gain = (volume / 100) * (duck ? 0.16 : 1);
      output.gain.setTargetAtTime(gain, context.currentTime, duck ? 0.025 : 0.14);
      void context.resume().catch(fail);
    },
    dispose() {
      request.abort();
      output.disconnect();
      void context.close().catch(() => {});
    },
  };
}

interface Options {
  playing: boolean;
  paused: boolean;
  boss: boolean;
  speaking: boolean;
}

export function useRushMusic({ playing, paused, boss, speaking }: Options) {
  const [volume, setVolume] = useState(DEFAULT_LEVEL);
  const [hidden, setHidden] = useState(false);
  const previous = useRef(DEFAULT_LEVEL);
  const player = useRef<ReturnType<typeof createPlayer> | null>(null);

  const stop = useCallback(() => {
    player.current?.dispose();
    player.current = null;
  }, []);

  useEffect(() => {
    setVolume(readLevel());
    const onVisibility = () => setHidden(document.hidden);
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      stop();
    };
  }, [stop]);

  // Start in the button gesture so mobile browsers can unlock audio.
  function start() {
    if (player.current) return;
    const fail = () => {
      stop();
      setVolume(0);
      toast.info("Chưa phát được nhạc nền. Bạn vẫn có thể chơi bình thường.");
    };
    try {
      player.current = createPlayer(fail);
    } catch {
      fail();
    }
  }

  useEffect(() => {
    if (!playing) {
      stop();
      return;
    }
    player.current?.update(volume, paused || hidden || boss, speaking);
  }, [playing, paused, hidden, boss, speaking, volume, stop]);

  function changeVolume(value: number) {
    if (volume > 0) previous.current = volume;
    setVolume(value);
    try {
      localStorage.setItem(LEVEL_KEY, String(value));
    } catch {
      // The setting still applies for this visit.
    }
    if (playing && value > 0 && !player.current) start();
  }

  return {
    volume,
    changeVolume,
    toggle: () => changeVolume(volume > 0 ? 0 : previous.current),
    startRun: () => {
      if (volume > 0) start();
    },
  };
}
