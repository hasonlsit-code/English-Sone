import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";

export type FxTone = "win" | "crit" | "miss" | "fever";

export interface RushFxHandle {
  /** Spawn an impact spark burst + shockwave ring at normalized coordinates (0..1, 0..1). */
  burst: (xNorm: number, yNorm: number, tone: FxTone) => void;
  /** Fire an animated neon laser beam between two normalized arena coordinates. */
  fireBeam: (x1: number, y1: number, x2: number, y2: number, color?: string) => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  gravity: number;
  star: boolean;
}

interface RingWave {
  x: number;
  y: number;
  r: number;
  maxR: number;
  color: string;
  alpha: number;
}

interface Beam {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  life: number;
  maxLife: number;
}

interface StarStreak {
  x: number;
  y: number;
  speed: number;
  len: number;
  alpha: number;
}

const PALETTES: Record<FxTone, string[]> = {
  win: ["#FFCE85", "#34D399", "#FFAB73", "#FFFFFF"],
  crit: ["#FACC15", "#FFCE85", "#FFAB73", "#FB7185", "#FFFFFF"],
  miss: ["#FB7185", "#EF4444", "#F97316"],
  fever: ["#FACC15", "#FF6B3D", "#FFCE85", "#FFAB73"],
};

/**
 * Zero-rerender 60fps HTML5 Canvas FX overlay for Sona Rush.
 * Renders spark bursts, shockwave rings, neon laser beams, ambient Fever embers,
 * and subtle parallax speed lines.
 */
export const RushFxCanvas = forwardRef<
  RushFxHandle,
  { fever: boolean; speedLines?: boolean; paused?: boolean }
>(function RushFxCanvas({ fever, speedLines = false, paused = false }, ref) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const feverRef = useRef(fever);
  const speedLinesRef = useRef(speedLines);
  const pausedRef = useRef(paused);
  const particlesRef = useRef<Particle[]>([]);
  const ringsRef = useRef<RingWave[]>([]);
  const beamsRef = useRef<Beam[]>([]);
  const streaksRef = useRef<StarStreak[]>([]);

  useEffect(() => {
    feverRef.current = fever;
  }, [fever]);

  useEffect(() => {
    speedLinesRef.current = speedLines;
  }, [speedLines]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useImperativeHandle(ref, () => ({
    burst(xNorm, yNorm, tone) {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      const cx = xNorm * w;
      const cy = yNorm * h;
      const palette = PALETTES[tone];
      const count = tone === "crit" ? 38 : tone === "fever" ? 30 : tone === "win" ? 22 : 16;

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const speed = (tone === "crit" ? 210 : 145) + Math.random() * 190;
        particlesRef.current.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (tone === "miss" ? 20 : 65),
          size: 2.5 + Math.random() * (tone === "crit" ? 4.5 : 3),
          color: palette[i % palette.length]!,
          alpha: 1,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.45,
          gravity: tone === "miss" ? 460 : 320,
          star: tone === "crit" && i % 3 === 0,
        });
      }

      ringsRef.current.push({
        x: cx,
        y: cy,
        r: 8,
        maxR: tone === "crit" ? 130 : 85,
        color: palette[0]!,
        alpha: 0.85,
      });
    },
    fireBeam(x1, y1, x2, y2, color = "#FFCE85") {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      beamsRef.current.push({
        x1: x1 * w,
        y1: y1 * h,
        x2: x2 * w,
        y2: y2 * h,
        color,
        life: 0,
        maxLife: 0.36,
      });
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    let lastTs = performance.now();
    let emberAccum = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = Math.max(200, parent.clientWidth);
      const h = Math.max(200, parent.clientHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    if (ro && canvas.parentElement) ro.observe(canvas.parentElement);

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      if (pausedRef.current) {
        rafId = window.requestAnimationFrame(draw);
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;

      ctx.clearRect(0, 0, w, h);

      // Subtle 60fps parallax speed lines for kinetic runner feel
      if (speedLinesRef.current && !reducedMotion) {
        const targetCount = feverRef.current ? 30 : 18;
        while (streaksRef.current.length < targetCount) {
          streaksRef.current.push({
            x: Math.random() * w,
            y: Math.random() * h,
            speed: 120 + Math.random() * 190,
            len: 10 + Math.random() * 20,
            alpha: 0.08 + Math.random() * 0.14,
          });
        }
        const mult = feverRef.current ? 1.85 : 1;
        ctx.save();
        ctx.lineCap = "round";
        for (const s of streaksRef.current) {
          s.y += s.speed * mult * dt;
          if (s.y - s.len > h) {
            s.y = -s.len;
            s.x = Math.random() * w;
          }
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(s.x, s.y + s.len * (feverRef.current ? 1.45 : 1));
          ctx.strokeStyle = feverRef.current ? "#FFCE85" : "#FFAB73";
          ctx.globalAlpha = s.alpha * (feverRef.current ? 1.4 : 1);
          ctx.lineWidth = feverRef.current ? 1.8 : 1.2;
          ctx.stroke();
        }
        ctx.restore();
      }

      // Ambient rising Fever sparks
      if (feverRef.current && !reducedMotion) {
        emberAccum += dt;
        if (emberAccum > 0.085 && particlesRef.current.length < 90) {
          emberAccum = 0;
          const palette = PALETTES.fever;
          particlesRef.current.push({
            x: Math.random() * w,
            y: h + 4,
            vx: (Math.random() - 0.5) * 35,
            vy: -(65 + Math.random() * 85),
            size: 1.8 + Math.random() * 2.4,
            color: palette[Math.floor(Math.random() * palette.length)]!,
            alpha: 0.75,
            life: 0,
            maxLife: 1.4 + Math.random() * 0.9,
            gravity: -15,
            star: false,
          });
        }
      }

      // Update & draw shockwave rings
      const rings = ringsRef.current;
      for (let i = rings.length - 1; i >= 0; i--) {
        const rg = rings[i]!;
        rg.r += (rg.maxR - rg.r) * Math.min(1, dt * 11);
        rg.alpha -= dt * 2.1;
        if (rg.alpha <= 0.02) {
          rings.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.beginPath();
        ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
        ctx.strokeStyle = rg.color;
        ctx.globalAlpha = rg.alpha;
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();
      }

      // Update & draw laser beams
      const beams = beamsRef.current;
      for (let i = beams.length - 1; i >= 0; i--) {
        const b = beams[i]!;
        b.life += dt;
        if (b.life >= b.maxLife) {
          beams.splice(i, 1);
          continue;
        }
        const t = 1 - b.life / b.maxLife;
        ctx.save();
        ctx.lineCap = "round";
        // Outer neon aura
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.lineTo(b.x2, b.y2);
        ctx.strokeStyle = b.color;
        ctx.globalAlpha = t * 0.55;
        ctx.lineWidth = 14 * t;
        ctx.shadowColor = b.color;
        ctx.shadowBlur = 18;
        ctx.stroke();
        // Bright white core
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.lineTo(b.x2, b.y2);
        ctx.strokeStyle = "#FFFFFF";
        ctx.globalAlpha = t;
        ctx.lineWidth = 4.5 * t;
        ctx.stroke();
        ctx.restore();
      }

      // Update & draw particles
      const parts = particlesRef.current;
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i]!;
        p.life += dt;
        if (p.life >= p.maxLife) {
          parts.splice(i, 1);
          continue;
        }
        p.vy += p.gravity * dt;
        p.vx *= 1 - dt * 1.4;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const progress = p.life / p.maxLife;
        const alpha = p.alpha * (1 - progress);

        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = p.star ? 10 : 5;
        if (p.star) {
          ctx.translate(p.x, p.y);
          ctx.rotate(progress * 4);
          ctx.fillRect(-p.size, -p.size / 3, p.size * 2, (p.size * 2) / 3);
          ctx.fillRect(-p.size / 3, -p.size, (p.size * 2) / 3, p.size * 2);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(0.8, p.size * (1 - progress * 0.45)), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro?.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 z-30 h-full w-full"
    />
  );
});
