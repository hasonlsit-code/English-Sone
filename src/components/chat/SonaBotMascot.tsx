import { cn } from "@/lib/utils";

import type { WaveMood } from "./AcousticWaveCanvas";

interface Props {
  mood: WaveMood;
  /** Live microphone amplitude 0..1 when mood === "listening". */
  level?: number;
  size?: "md" | "lg";
  onClick?: () => void;
  className?: string;
}

/**
 * Cute expressive Sona AI Robot Companion mascot.
 * Hand-crafted vector design synced with Sonevo's Cobalt Studio palette
 * (#09122D Midnight Navy · #1D63F4 Electric Cobalt · #38BDF8 Cyan · #A3E635 Spark Lime).
 */
export function SonaBotMascot({ mood, level = 0, size = "lg", onClick, className }: Props) {
  const isListening = mood === "listening";
  const isSpeaking = mood === "speaking";
  const isThinking = mood === "thinking";
  const isHappy = mood === "happy";

  const glowColor = isListening
    ? "rgba(163, 230, 53, 0.34)"
    : isSpeaking
      ? "rgba(56, 189, 248, 0.34)"
      : isHappy
        ? "rgba(163, 230, 53, 0.32)"
        : "rgba(29, 99, 244, 0.30)";

  const eyeColor = isListening || isHappy ? "#A3E635" : "#38BDF8";
  const earLedColor = isListening ? "#A3E635" : isSpeaking ? "#38BDF8" : "#60A5FA";
  const dim = size === "lg" ? "h-48 w-48 sm:h-56 sm:w-56" : "h-36 w-36 sm:h-44 sm:w-44";

  const auraScale = isListening ? 1.04 + Math.min(0.28, level * 0.32) : isSpeaking ? 1.08 : 1;

  const content = (
    <div className={cn("relative flex items-center justify-center select-none", dim, className)}>
      {/* Ambient studio halo behind Sona */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-3 rounded-full blur-2xl transition-all duration-150"
        style={{
          background: `radial-gradient(circle, ${glowColor} 0%, rgba(9,18,45,0) 72%)`,
          transform: `scale(${auraScale.toFixed(3)})`,
        }}
      />

      {/* Reactive sonar ripple rings when actively listening or speaking */}
      {(isListening || isSpeaking) && (
        <>
          <span
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-4 rounded-full border transition-transform duration-100",
              isListening ? "border-[#A3E635]/40" : "animate-ping border-[#38BDF8]/30",
            )}
            style={
              isListening
                ? { transform: `scale(${(1.0 + level * 0.24).toFixed(3)})` }
                : undefined
            }
          />
          <span
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-8 rounded-full border transition-transform duration-100",
              isListening ? "border-[#34D399]/35" : "border-[#60A5FA]/25",
            )}
            style={
              isListening
                ? { transform: `scale(${(1.0 + level * 0.14).toFixed(3)})` }
                : undefined
            }
          />
        </>
      )}

      {/* Grounded glow pad shadow */}
      <div
        aria-hidden
        className="sona-bot-shadow pointer-events-none absolute bottom-2 h-3.5 w-28 rounded-full blur-md"
        style={{
          background: isListening
            ? "rgba(163, 230, 53, 0.45)"
            : "rgba(29, 99, 244, 0.55)",
        }}
      />

      {/* Floating Cute Sona Robot SVG */}
      <svg
        viewBox="0 0 240 240"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="sona-bot-float relative z-10 h-full w-full drop-shadow-[0_14px_26px_rgba(0,0,0,0.45)]"
        role="img"
        aria-label="Trợ lý robot Sona"
      >
        <defs>
          <linearGradient id="sonaShell" x1="65" y1="45" x2="180" y2="205" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#EDF3FF" />
            <stop offset="100%" stopColor="#C8D8F8" />
          </linearGradient>
          <linearGradient id="sonaVisor" x1="72" y1="74" x2="168" y2="146" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0E1C46" />
            <stop offset="60%" stopColor="#08112B" />
            <stop offset="100%" stopColor="#040917" />
          </linearGradient>
          <linearGradient id="sonaBlue" x1="40" y1="50" x2="200" y2="160" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
          <linearGradient id="sonaBody" x1="90" y1="152" x2="150" y2="215" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F8FAFF" />
            <stop offset="100%" stopColor="#BFD3FA" />
          </linearGradient>
          <filter id="neonGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Celebratory / Thinking Spark Stars */}
        {(isHappy || isThinking || mood === "idle") && (
          <g className={isThinking ? "animate-pulse" : undefined}>
            <path
              d="M192 44 L195 51 L202 54 L195 57 L192 64 L189 57 L182 54 L189 51 Z"
              fill="#A3E635"
              filter="url(#neonGlow)"
            />
            {isHappy && (
              <path
                d="M44 58 L46.5 63.5 L52 66 L46.5 68.5 L44 74 L41.5 68.5 L36 66 L41.5 63.5 Z"
                fill="#38BDF8"
                filter="url(#neonGlow)"
              />
            )}
          </g>
        )}

        {/* Cute Spark Antenna on top */}
        <path
          d="M120 52 L120 34"
          stroke="#93C5FD"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle
          cx="120"
          cy="28"
          r={isListening ? "8" : "6.5"}
          fill="#A3E635"
          filter="url(#neonGlow)"
        />
        <circle cx="118" cy="26" r="2.2" fill="#FFFFFF" opacity="0.9" />

        {/* Studio Headphone Band */}
        <path
          d="M54 114 C54 64, 82 44, 120 44 C158 44, 186 64, 186 114"
          stroke="url(#sonaBlue)"
          strokeWidth="10"
          strokeLinecap="round"
        />

        {/* Cozy Lounging / Hovering Torso */}
        <path
          d="M84 160 C84 150, 96 146, 120 146 C144 146, 156 150, 156 160 L152 194 C150 206, 138 212, 120 212 C102 212, 90 206, 88 194 Z"
          fill="url(#sonaBody)"
        />
        {/* Chest Cobalt Core Badge */}
        <rect x="104" y="168" width="32" height="16" rx="8" fill="#09122D" />
        <circle
          cx="113"
          cy="176"
          r="3.2"
          fill={isListening ? "#A3E635" : "#38BDF8"}
          filter="url(#neonGlow)"
        />
        <rect x="120" y="174" width="10" height="4" rx="2" fill="#60A5FA" opacity="0.85" />

        {/* Cute Floating Left & Right Paws/Hands */}
        <ellipse
          cx="68"
          cy={isListening ? "168" : "178"}
          rx="12"
          ry="9"
          transform={isListening ? "rotate(-26 68 168)" : "rotate(-14 68 178)"}
          fill="url(#sonaShell)"
        />
        <ellipse
          cx="172"
          cy={isSpeaking || isHappy ? "164" : "178"}
          rx="12"
          ry="9"
          transform={isSpeaking || isHappy ? "rotate(28 172 164)" : "rotate(14 172 178)"}
          fill="url(#sonaShell)"
        />

        {/* Left & Right Headphone Ear Cups */}
        <rect x="44" y="92" width="18" height="42" rx="9" fill="url(#sonaBlue)" />
        <rect
          x="48"
          y="101"
          width="5"
          height="24"
          rx="2.5"
          fill={earLedColor}
          filter="url(#neonGlow)"
        />
        <rect x="178" y="92" width="18" height="42" rx="9" fill="url(#sonaBlue)" />
        <rect
          x="187"
          y="101"
          width="5"
          height="24"
          rx="2.5"
          fill={earLedColor}
          filter="url(#neonGlow)"
        />

        {/* Soundwave arcs around headphone ears when listening */}
        {isListening && (
          <g stroke="#A3E635" strokeWidth="2.4" strokeLinecap="round" opacity="0.85">
            <path d="M36 102 C31 108, 31 118, 36 124" />
            <path d="M28 96 C21 106, 21 120, 28 130" opacity="0.5" />
            <path d="M204 102 C209 108, 209 118, 204 124" />
            <path d="M212 96 C219 106, 219 120, 212 130" opacity="0.5" />
          </g>
        )}

        {/* Main Ceramic Rounded Robot Head */}
        <rect x="58" y="54" width="124" height="100" rx="44" fill="url(#sonaShell)" />
        {/* Soft glossy top rim highlight */}
        <path
          d="M84 64 C98 58, 142 58, 156 64"
          stroke="#FFFFFF"
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.85"
        />

        {/* Glossy Midnight Navy Face Visor */}
        <rect x="70" y="70" width="100" height="72" rx="30" fill="url(#sonaVisor)" />
        {/* Visor glass reflection */}
        <path
          d="M86 78 C98 73, 126 73, 144 76"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Kawaii Soft Rosy Cheek Dots */}
        <ellipse cx="86" cy="118" rx="6.5" ry="3.8" fill="#F472B6" opacity="0.32" />
        <ellipse cx="154" cy="118" rx="6.5" ry="3.8" fill="#F472B6" opacity="0.32" />

        {/* EXPRESSIVE EYES BY STATE */}
        {isHappy ? (
          <g stroke={eyeColor} strokeWidth="5" strokeLinecap="round" filter="url(#neonGlow)">
            <path d="M89 104 Q99 91 109 104" />
            <path d="M131 104 Q141 91 151 104" />
          </g>
        ) : isThinking ? (
          <g filter="url(#neonGlow)">
            <ellipse cx="99" cy="98" rx="8.5" ry="10" fill={eyeColor} />
            <circle cx="102" cy="94" r="3" fill="#FFFFFF" />
            <ellipse cx="141" cy="98" rx="8.5" ry="10" fill={eyeColor} />
            <circle cx="144" cy="94" r="3" fill="#FFFFFF" />
          </g>
        ) : (
          <g className="sona-eye-blink" filter="url(#neonGlow)">
            <ellipse
              cx="99"
              cy="102"
              rx={isListening ? "9.5" : "8.5"}
              ry={isListening ? "12" : "10.5"}
              fill={eyeColor}
            />
            <circle cx="96" cy="98" r="3.2" fill="#FFFFFF" />
            <circle cx="103" cy="105" r="1.4" fill="#FFFFFF" opacity="0.85" />

            <ellipse
              cx="141"
              cy="102"
              rx={isListening ? "9.5" : "8.5"}
              ry={isListening ? "12" : "10.5"}
              fill={eyeColor}
            />
            <circle cx="138" cy="98" r="3.2" fill="#FFFFFF" />
            <circle cx="145" cy="105" r="1.4" fill="#FFFFFF" opacity="0.85" />
          </g>
        )}

        {/* EXPRESSIVE MOUTH / VOICE WAVE INSIDE VISOR */}
        {isSpeaking ? (
          <g filter="url(#neonGlow)">
            {[
              { x: 105, delay: "0ms", h: 10 },
              { x: 112, delay: "90ms", h: 15 },
              { x: 119, delay: "180ms", h: 18 },
              { x: 126, delay: "120ms", h: 15 },
              { x: 133, delay: "40ms", h: 10 },
            ].map((b) => (
              <rect
                key={b.x}
                x={b.x}
                y={124 - b.h / 2}
                width="4"
                height={b.h}
                rx="2"
                fill="#38BDF8"
                className="sona-talk-bar"
                style={{ animationDelay: b.delay }}
              />
            ))}
          </g>
        ) : isThinking ? (
          <g fill="#A3E635" filter="url(#neonGlow)">
            <circle cx="110" cy="124" r="3" className="animate-bounce" />
            <circle
              cx="120"
              cy="124"
              r="3"
              className="animate-bounce"
              style={{ animationDelay: "120ms" }}
            />
            <circle
              cx="130"
              cy="124"
              r="3"
              className="animate-bounce"
              style={{ animationDelay: "240ms" }}
            />
          </g>
        ) : isListening ? (
          <path
            d="M111 122 Q120 129 129 122"
            stroke="#A3E635"
            strokeWidth="3.5"
            strokeLinecap="round"
            filter="url(#neonGlow)"
          />
        ) : (
          <path
            d="M109 121 Q120 130 131 121"
            stroke="#38BDF8"
            strokeWidth="3.5"
            strokeLinecap="round"
            filter="url(#neonGlow)"
          />
        )}
      </svg>
    </div>
  );

  if (!onClick) return content;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={isListening ? "Dừng và gửi lượt nói" : "Chạm vào Sona để nói ngay"}
      className="group cursor-pointer rounded-full transition-transform hover:scale-[1.03] active:scale-[0.96] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A3E635]"
    >
      {content}
    </button>
  );
}
