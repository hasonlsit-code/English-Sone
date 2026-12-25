/* The maths of the landing story. Pure functions, so the timeline can be tested without a browser. */

export const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
/** How far p has come from a to b, 0 to 1. */
export const part = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number) => t * t * (3 - 2 * t);
/** Grows past 1 and settles, for speech bubbles. */
export const back = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;

type Move = (p: number) => string;
const slide = (x: number, scale: number): Move => {
  return (p) => `translate3d(${mix(x, -x, p)}%,0,0) scale(${scale})`;
};
const lift = (from: number, to: number): Move => {
  return (p) => `translate3d(0,${mix(from, to, p)}%,0) scale(1.04)`;
};
const zoom = (from: number, to: number): Move => {
  return (p) => `scale(${mix(from, to, p)})`;
};

/** One camera move per place, layer by layer. p runs 0 to 1 while the place is on stage. */
export const CAMERA: Record<string, { back: Move; cast: Move; front: Move }> = {
  travel: { back: slide(0.9, 1.03), cast: slide(2.2, 1.03), front: slide(7, 1.06) },
  banking: { back: zoom(1.01, 1.05), cast: zoom(1.01, 1.085), front: zoom(1.02, 1.26) },
  office: { back: lift(-1.6, 1.6), cast: lift(1.4, -0.4), front: lift(12, -3) },
  health: { back: slide(-0.7, 1.025), cast: slide(-1.7, 1.025), front: slide(-6, 1.05) },
  fnb: { back: zoom(1.06, 1.01), cast: zoom(1.11, 1.01), front: zoom(1.34, 1.02) },
};

/** The place on stage: the last one whose cut has been passed. */
export function placeAt(cuts: number[], y: number) {
  let now = 0;
  cuts.forEach((cut, i) => {
    if (y >= cut - 0.5) now = i;
  });
  return now;
}

/** Progress of the change at `cut`. The place switches at 0.5; below 0 and above 1 nothing passes. */
export const changeAt = (cut: number, y: number, reach: number) => (y - cut + reach) / (2 * reach);

/** Letter i of the departure board: how far its flap is open, 0 to 1. */
export const flapAt = (p: number, i: number, letters: number) =>
  clamp((part(p, 0.12, 0.42) * (letters + 9) - i) / 9);

/** Pain scale, counted from the "1" cell. Goes to seven, then settles on six, as people do. */
export function painAt(p: number) {
  const t = part(p, 0.2, 0.5);
  return t < 0.7 ? ease(t / 0.7) * 6 : 6 - ease((t - 0.7) / 0.3);
}

/** How much of the order ticket is out, 0 to 1. The printer feeds one line at a time. */
export function ticketAt(p: number) {
  const t = part(p, 0.1, 0.44) * 7;
  return Math.min(1, (Math.floor(t) + ease(clamp((t % 1) * 1.8))) / 7);
}
