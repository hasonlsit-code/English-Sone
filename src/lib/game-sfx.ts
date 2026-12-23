/**
 * Zero-asset Web Audio API synthesizer for Sona Rush arcade sound effects.
 * Safely no-ops on SSR or browsers without AudioContext, with persistent mute control.
 */

const MUTE_KEY = "sonevo:rush_muted_v1";

type AudioCtxCtor = typeof AudioContext;
let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (ctx) {
    if (ctx.state === "suspended") void ctx.resume().catch(() => {});
    return ctx;
  }
  const Ctor: AudioCtxCtor | undefined =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: AudioCtxCtor }).webkitAudioContext;
  if (!Ctor) return null;
  try {
    ctx = new Ctor();
    return ctx;
  } catch {
    return null;
  }
}

export function isSfxMuted(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

export function setSfxMuted(muted: boolean) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
  } catch {
    /* ignore */
  }
}

function tone(
  freq: number,
  durationSec: number,
  opts?: { type?: OscillatorType; gain?: number; delay?: number; slideTo?: number },
) {
  if (isSfxMuted()) return;
  const ac = getCtx();
  if (!ac) return;
  const now = ac.currentTime + (opts?.delay ?? 0);
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = opts?.type ?? "sine";
  osc.frequency.setValueAtTime(freq, now);
  if (opts?.slideTo) {
    osc.frequency.exponentialRampToValueAtTime(opts.slideTo, now + durationSec);
  }
  const vol = opts?.gain ?? 0.1;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(vol, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

export function sfxCorrect(combo = 1) {
  const boost = Math.min(combo, 8) * 28;
  tone(520 + boost, 0.11, { type: "triangle", gain: 0.11 });
  tone(700 + boost, 0.14, { type: "triangle", gain: 0.1, delay: 0.07 });
}

export function sfxFever() {
  tone(587.3, 0.1, { type: "triangle", gain: 0.11 });
  tone(783.9, 0.1, { type: "triangle", gain: 0.11, delay: 0.07 });
  tone(1046.5, 0.22, { type: "sine", gain: 0.12, delay: 0.14 });
}

export function sfxWrong() {
  tone(260, 0.16, { type: "sawtooth", gain: 0.07, slideTo: 150 });
  tone(170, 0.2, { type: "triangle", gain: 0.07, delay: 0.08, slideTo: 115 });
}

export function sfxBossCrit() {
  tone(523.25, 0.1, { type: "triangle", gain: 0.12 });
  tone(659.25, 0.1, { type: "triangle", gain: 0.12, delay: 0.08 });
  tone(783.99, 0.12, { type: "triangle", gain: 0.12, delay: 0.16 });
  tone(1046.5, 0.3, { type: "sine", gain: 0.14, delay: 0.25 });
}

export function sfxTick() {
  tone(880, 0.04, { type: "sine", gain: 0.035 });
}

export function sfxVictory() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, i) => {
    tone(n, i === 3 ? 0.34 : 0.12, { type: "triangle", gain: 0.11, delay: i * 0.09 });
  });
}

const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

/** Ascending musical chime as each magnetic chunk locks into the sentence track. */
export function sfxChunkSnap(stepIndex: number) {
  const freq = PENTATONIC[Math.min(stepIndex, PENTATONIC.length - 1)] ?? 659.25;
  tone(freq, 0.11, { type: "triangle", gain: 0.1 });
  tone(freq * 1.5, 0.09, { type: "sine", gain: 0.05, delay: 0.04 });
}

/** Tactile rubbery bounce when tapping an out-of-order chunk. */
export function sfxChunkBounce() {
  tone(220, 0.1, { type: "sawtooth", gain: 0.06, slideTo: 155 });
}

/** Crisp laser zap when vaporizing a Vietlish trap or blasting a Boss. */
export function sfxLaser() {
  tone(980, 0.14, { type: "sawtooth", gain: 0.06, slideTo: 240 });
  tone(1320, 0.1, { type: "sine", gain: 0.05, delay: 0.02, slideTo: 520 });
}

/** Subtle whoosh on drag/swipe release. */
export function sfxSwipe() {
  tone(320, 0.09, { type: "sine", gain: 0.05, slideTo: 620 });
}
