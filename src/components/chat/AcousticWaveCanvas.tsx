import { useEffect, useRef } from "react";
import type { SonaMood } from "@/lib/sona-expression";

type WaveMood = Exclude<SonaMood, "focused">;

interface Props {
  mood: WaveMood;
  /** Live normalized microphone amplitude (0..1) when mood === "listening". */
  level?: number;
  height?: number;
  className?: string;
}

interface RibbonSpec {
  freq: number;
  speed: number;
  ampScale: number;
  phaseShift: number;
  lineWidth: number;
  alpha: number;
}

const RIBBONS: RibbonSpec[] = [
  { freq: 2.1, speed: 1.5, ampScale: 1.0, phaseShift: 0, lineWidth: 2.8, alpha: 0.92 },
  { freq: 3.1, speed: 2.1, ampScale: 0.72, phaseShift: 1.35, lineWidth: 2.0, alpha: 0.55 },
  { freq: 1.55, speed: 1.1, ampScale: 0.52, phaseShift: 2.7, lineWidth: 1.6, alpha: 0.36 },
  { freq: 4.3, speed: 2.7, ampScale: 0.34, phaseShift: 4.1, lineWidth: 1.2, alpha: 0.26 },
];

/**
 * 60fps HTML5 Canvas multi-ribbon acoustic soundwave visualizer.
 * Smoothly blends live microphone amplitude, AI speech cadence, and ambient studio breathing.
 */
export function AcousticWaveCanvas({ mood, level = 0, height = 112, className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const moodRef = useRef<WaveMood>(mood);
  const levelRef = useRef<number>(level);

  useEffect(() => {
    moodRef.current = mood;
  }, [mood]);

  useEffect(() => {
    levelRef.current = level;
  }, [level]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let rafId = 0;
    let t = 0;
    let smoothAmp = 0.22;
    let lastTs = performance.now();

    const resize = () => {
      const parent = canvas.parentElement;
      const cssW = Math.max(240, parent?.clientWidth ?? 480);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    if (ro && canvas.parentElement) ro.observe(canvas.parentElement);

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const curMood = moodRef.current;
      const curLevel = levelRef.current;

      const speedMult =
        curMood === "listening"
          ? 1.55 + curLevel * 1.4
          : curMood === "speaking"
            ? 1.85
            : curMood === "thinking"
              ? 1.25
              : 0.68;

      t += dt * speedMult;

      // Target amplitude per state
      let targetAmp = 0.2;
      if (curMood === "listening") {
        targetAmp = 0.24 + Math.min(1, curLevel * 1.15) * 0.76;
      } else if (curMood === "speaking") {
        // Organic rhythmic speech-syllable cadence
        const cadence =
          0.5 +
          0.26 * Math.sin(t * 2.9) +
          0.18 * Math.sin(t * 5.7 + 0.8) +
          0.08 * Math.cos(t * 8.9);
        targetAmp = Math.max(0.25, Math.min(0.92, cadence));
      } else if (curMood === "thinking") {
        targetAmp = 0.34 + 0.14 * Math.sin(t * 2.2);
      } else if (curMood === "happy") {
        targetAmp = 0.42 + 0.14 * Math.sin(t * 2.4);
      } else {
        targetAmp = 0.2 + 0.06 * Math.sin(t * 1.2);
      }

      smoothAmp += (targetAmp - smoothAmp) * Math.min(1, dt * 11);

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      const midY = h / 2;
      const maxAmp = h * 0.38;

      ctx.clearRect(0, 0, w, h);

      // Subtle center acoustic axis line
      const axisGrad = ctx.createLinearGradient(0, 0, w, 0);
      axisGrad.addColorStop(0, "rgba(203, 179, 162, 0)");
      axisGrad.addColorStop(0.5, "rgba(203, 179, 162, 0.18)");
      axisGrad.addColorStop(1, "rgba(203, 179, 162, 0)");
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(w, midY);
      ctx.strokeStyle = axisGrad;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Palette per mood
      const colors =
        curMood === "listening"
          ? ["#34D399", "#FFCE85", "#FFAB73"]
          : curMood === "speaking"
            ? ["#ff8844", "#FFAB73", "#FFDF92"]
            : curMood === "thinking"
              ? ["#F38B44", "#FFCE85", "#FFAB73"]
              : curMood === "happy"
                ? ["#FFCE85", "#FFAB73", "#FFD2AD"]
                : ["#ed772d", "#FFAB73", "#FFCE85"];

      // Draw translucent harmonic ribbons back-to-front
      for (let r = RIBBONS.length - 1; r >= 0; r--) {
        const spec = RIBBONS[r]!;
        const grad = ctx.createLinearGradient(0, 0, w, 0);
        grad.addColorStop(0, "rgba(203, 83, 19, 0)");
        grad.addColorStop(0.18, colors[0]!);
        grad.addColorStop(0.5, colors[1]!);
        grad.addColorStop(0.82, colors[2]!);
        grad.addColorStop(1, "rgba(255, 171, 115, 0)");

        ctx.save();
        ctx.globalAlpha = spec.alpha;
        ctx.strokeStyle = grad;
        ctx.lineWidth = spec.lineWidth;
        if (r === 0) {
          ctx.shadowColor = colors[1]!;
          ctx.shadowBlur = curMood === "listening" ? 16 : 12;
        }

        ctx.beginPath();
        const steps = Math.max(72, Math.floor(w / 5));
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const x = u * w;
          // Bell-shaped envelope smoothly fading to 0 at edges
          const envelope = Math.pow(Math.sin(Math.PI * u), 1.65);
          const primary = Math.sin(u * Math.PI * 2 * spec.freq - t * spec.speed + spec.phaseShift);
          const harmonic =
            0.35 *
            Math.sin(u * Math.PI * 2 * (spec.freq * 1.85) + t * (spec.speed * 1.35) + r * 1.1);
          const y = midY + (primary + harmonic) * envelope * maxAmp * smoothAmp * spec.ampScale;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Soft glowing fill beneath the main ribbon
        if (r === 0) {
          ctx.lineTo(w, midY);
          ctx.lineTo(0, midY);
          ctx.closePath();
          const fillGrad = ctx.createLinearGradient(0, midY - maxAmp, 0, midY + maxAmp);
          fillGrad.addColorStop(
            0,
            curMood === "listening" ? "rgba(255, 206, 133, 0.14)" : "rgba(255, 171, 115, 0.13)",
          );
          fillGrad.addColorStop(1, "rgba(53, 35, 28, 0)");
          ctx.fillStyle = fillGrad;
          ctx.shadowBlur = 0;
          ctx.fill();
        }
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(draw);
    };

    const updateMotion = () => {
      window.cancelAnimationFrame(rafId);
      if (!motion.matches) rafId = window.requestAnimationFrame(draw);
    };
    updateMotion();
    motion.addEventListener("change", updateMotion);
    return () => {
      motion.removeEventListener("change", updateMotion);
      window.cancelAnimationFrame(rafId);
      ro?.disconnect();
    };
  }, [height]);

  return (
    <div className={className} aria-hidden>
      <canvas ref={canvasRef} className="block w-full motion-reduce:invisible" />
    </div>
  );
}
