import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  EyeOff,
  Hand,
  Lightbulb,
  Loader2,
  MessageSquareText,
  Mic,
  Phone,
  PhoneOff,
  Radio,
  Send,
  Sparkles,
  Square,
  Type,
  Volume2,
  X,
} from "lucide-react";

import {
  WEB_VOICE_SCENARIOS,
  getWebVoiceScenario,
  type WebVoiceScenario,
} from "@/data/voiceScenarios";
import { useAuth } from "@/hooks/use-auth";
import { usePrefs } from "@/lib/preferences";
import { useRecordSession } from "@/lib/progress";
import { speak, stopSpeaking } from "@/lib/speech";
import { cn } from "@/lib/utils";
import {
  sendWebVoiceTurn,
  startWebAudioCapture,
  unlockWebSpeech,
  type WebAudioCapture,
} from "@/lib/web-voice";

import { onOpenVoiceCall, type VoiceCallDetail } from "./tutor-store";

type ViewState = "picker" | "call" | "summary";
type CallPhase = "idle" | "speaking" | "listening" | "thinking";
type CaptionMode = "both" | "en" | "hidden";

interface CallTurn {
  id: string;
  role: "model" | "user";
  textEn: string;
  textVi?: string | undefined;
  tipVi?: string | null | undefined;
  betterEn?: string | null | undefined;
}

const RATES = [0.8, 0.95, 1.08] as const;
const EQ_WEIGHTS = [0.55, 0.88, 1.0, 0.82, 0.5] as const;

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function VoiceCallModal() {
  const { user } = useAuth();
  const prefs = usePrefs();
  const recordSession = useRecordSession();

  const [open, setOpen] = useState(false);
  const [view, setView] = useState<ViewState>("picker");
  const [scenario, setScenario] = useState<WebVoiceScenario>(() => WEB_VOICE_SCENARIOS[0]!);
  const [phase, setPhase] = useState<CallPhase>("idle");
  const [turns, setTurns] = useState<CallTurn[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showHints, setShowHints] = useState(false);
  const [captionMode, setCaptionMode] = useState<CaptionMode>("both");
  const [rate, setRate] = useState<number>(0.95);
  const [altVoice, setAltVoice] = useState(false);
  const [handsFree, setHandsFree] = useState(true);
  const [level, setLevel] = useState(0);
  const [transcriptOpen, setTranscriptOpen] = useState(false);
  const [tipExpanded, setTipExpanded] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [savedXp, setSavedXp] = useState<number | null>(null);

  const captureRef = useRef<WebAudioCapture | null>(null);
  const phaseRef = useRef<CallPhase>("idle");
  const viewRef = useRef<ViewState>("picker");
  const openRef = useRef(false);
  const handsFreeRef = useRef(handsFree);
  const rateRef = useRef(rate);
  const altVoiceRef = useRef(altVoice);
  const turnsRef = useRef<CallTurn[]>(turns);
  const scenarioRef = useRef<WebVoiceScenario>(scenario);
  const speakSeqRef = useRef(0);
  const sendingRef = useRef(false);
  const autoTimerRef = useRef<number | null>(null);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  useEffect(() => {
    viewRef.current = view;
  }, [view]);
  useEffect(() => {
    openRef.current = open;
  }, [open]);
  useEffect(() => {
    handsFreeRef.current = handsFree;
  }, [handsFree]);
  useEffect(() => {
    rateRef.current = rate;
  }, [rate]);
  useEffect(() => {
    altVoiceRef.current = altVoice;
  }, [altVoice]);
  useEffect(() => {
    turnsRef.current = turns;
  }, [turns]);
  useEffect(() => {
    scenarioRef.current = scenario;
  }, [scenario]);

  const clearAutoTimer = useCallback(() => {
    if (autoTimerRef.current !== null) {
      window.clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }
  }, []);

  const stopHardware = useCallback(() => {
    clearAutoTimer();
    speakSeqRef.current += 1;
    stopSpeaking();
    captureRef.current?.cancel();
    captureRef.current = null;
    setLevel(0);
  }, [clearAutoTimer]);

  // Lock body scroll while modal is open
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  // Clean unmount
  useEffect(() => () => stopHardware(), [stopHardware]);

  // Live timer during active call
  useEffect(() => {
    if (!open || view !== "call") return;
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [open, view]);

  const beginListeningRef = useRef<() => Promise<void>>(async () => {});

  const speakSona = useCallback(
    (textEn: string, allowAutoListen = true) => {
      if (!openRef.current || viewRef.current !== "call" || !textEn.trim()) return;
      clearAutoTimer();
      const seq = ++speakSeqRef.current;
      setPhase("speaking");
      phaseRef.current = "speaking";

      const started = speak(textEn, rateRef.current, {
        alt: altVoiceRef.current,
        onEnd: () => {
          if (!openRef.current || viewRef.current !== "call" || speakSeqRef.current !== seq) return;
          if (allowAutoListen && handsFreeRef.current) {
            autoTimerRef.current = window.setTimeout(() => {
              if (
                openRef.current &&
                viewRef.current === "call" &&
                speakSeqRef.current === seq &&
                phaseRef.current === "speaking"
              ) {
                void beginListeningRef.current();
              }
            }, 340);
          } else {
            setPhase("idle");
            phaseRef.current = "idle";
          }
        },
      });

      if (!started) {
        setPhase("idle");
        phaseRef.current = "idle";
      }
    },
    [clearAutoTimer],
  );

  const submitTurn = useCallback(
    async (payload: { audioBase64?: string; mimeType?: string; text?: string }) => {
      if (!openRef.current || viewRef.current !== "call" || sendingRef.current) return;
      sendingRef.current = true;
      setPhase("thinking");
      phaseRef.current = "thinking";
      setNotice(null);
      setShowHints(false);
      setTipExpanded(false);

      try {
        const sc = scenarioRef.current;
        const history = turnsRef.current.map((t) => ({ role: t.role, text: t.textEn }));
        const res = await sendWebVoiceTurn({
          ...payload,
          scenario: sc.scenarioPrompt,
          role: sc.role,
          level: prefs.level ?? sc.level,
          name: (user?.user_metadata?.["display_name"] as string | undefined) ?? undefined,
          history,
        });

        if (!openRef.current || viewRef.current !== "call") return;

        if (res.silent || !res.replyEn) {
          setNotice("Chưa nghe rõ giọng bạn — hãy chạm Micro và nói gần hơn chút nhé.");
          setPhase("idle");
          phaseRef.current = "idle";
          return;
        }

        const nowId = String(Date.now());
        const userTurn: CallTurn = {
          id: `u-${nowId}`,
          role: "user",
          textEn: res.userText,
          tipVi: res.tipVi,
          betterEn: res.betterEn,
        };
        const botTurn: CallTurn = {
          id: `m-${nowId}`,
          role: "model",
          textEn: res.replyEn,
          textVi: res.replyVi,
        };

        setTurns((prev) => [...prev, userTurn, botTurn]);
        if (res.suggestions.length > 0) setSuggestions(res.suggestions);
        speakSona(res.replyEn, true);
      } catch (e) {
        if (!openRef.current || viewRef.current !== "call") return;
        setNotice(e instanceof Error ? e.message : "Kết nối bị gián đoạn, thử nói lại nhé.");
        setPhase("idle");
        phaseRef.current = "idle";
      } finally {
        sendingRef.current = false;
      }
    },
    [prefs.level, speakSona, user],
  );

  const finishListeningAndSend = useCallback(async () => {
    if (!captureRef.current || sendingRef.current || phaseRef.current !== "listening") return;
    const activeCapture = captureRef.current;
    captureRef.current = null;
    setLevel(0);
    setPhase("thinking");
    phaseRef.current = "thinking";

    try {
      const audio = await activeCapture.stop();
      if (!openRef.current || viewRef.current !== "call") return;
      await submitTurn({ audioBase64: audio.base64, mimeType: audio.mimeType });
    } catch (e) {
      if (!openRef.current || viewRef.current !== "call") return;
      setNotice(e instanceof Error ? e.message : "Không thu được âm thanh, thử nói lại nhé.");
      setPhase("idle");
      phaseRef.current = "idle";
    }
  }, [submitTurn]);

  const beginListening = useCallback(async () => {
    if (!openRef.current || viewRef.current !== "call" || sendingRef.current) return;
    clearAutoTimer();
    speakSeqRef.current += 1;
    stopSpeaking();
    captureRef.current?.cancel();
    captureRef.current = null;
    setNotice(null);

    try {
      const cap = await startWebAudioCapture({
        onLevel: (lvl) => setLevel(lvl),
        isHandsFree: () => handsFreeRef.current,
        onAutoStop: () => {
          void finishListeningAndSend();
        },
      });
      if (!openRef.current || viewRef.current !== "call") {
        cap.cancel();
        return;
      }
      captureRef.current = cap;
      setPhase("listening");
      phaseRef.current = "listening";
    } catch (e) {
      setPhase("idle");
      phaseRef.current = "idle";
      setNotice(e instanceof Error ? e.message : "Chưa bật được Micro.");
    }
  }, [clearAutoTimer, finishListeningAndSend]);

  useEffect(() => {
    beginListeningRef.current = beginListening;
  }, [beginListening]);

  /** Start a specific scenario right inside a user click gesture (unlocks iOS Safari TTS!). */
  const startScenario = useCallback(
    (sc: WebVoiceScenario) => {
      stopHardware();
      unlockWebSpeech();
      setScenario(sc);
      scenarioRef.current = sc;
      const opening: CallTurn = {
        id: `open-${Date.now()}`,
        role: "model",
        textEn: sc.openingEn,
        textVi: sc.openingVi,
      };
      setTurns([opening]);
      turnsRef.current = [opening];
      setSuggestions(sc.initialSuggestions);
      setShowHints(false);
      setTranscriptOpen(false);
      setTipExpanded(false);
      setNotice(null);
      setElapsedSec(0);
      setSavedXp(null);
      setView("call");
      viewRef.current = "call";
      setOpen(true);
      openRef.current = true;
      speakSona(sc.openingEn, true);
    },
    [speakSona, stopHardware],
  );

  // Global event listener from anywhere in the web app
  useEffect(() => {
    return onOpenVoiceCall((detail: VoiceCallDetail) => {
      stopHardware();
      setOpen(true);
      openRef.current = true;
      setTranscriptOpen(false);
      setNotice(null);

      if (!detail.scenarioId && !detail.scenario && !detail.openingEn) {
        setView("picker");
        viewRef.current = "picker";
        return;
      }

      const base = getWebVoiceScenario(detail.scenarioId);
      const custom: WebVoiceScenario = {
        ...base,
        id: detail.scenarioId ?? "custom",
        title: detail.title ?? base.title,
        level: detail.level ?? base.level,
        role: detail.role ?? base.role,
        scenarioPrompt: detail.scenario ?? base.scenarioPrompt,
        openingEn: detail.openingEn ?? base.openingEn,
        openingVi: detail.openingVi ?? base.openingVi,
      };

      if (detail.autoStart !== false) {
        startScenario(custom);
      } else {
        setScenario(custom);
        scenarioRef.current = custom;
        setView("picker");
        viewRef.current = "picker";
      }
    });
  }, [startScenario, stopHardware]);

  const handleClose = () => {
    stopHardware();
    setOpen(false);
    openRef.current = false;
    setTranscriptOpen(false);
  };

  const handlePrimaryOrbOrMic = () => {
    if (phase === "thinking") return;
    unlockWebSpeech();
    if (phase === "listening") {
      void finishListeningAndSend();
      return;
    }
    void beginListening();
  };

  const handleEndCall = async () => {
    stopHardware();
    setView("summary");
    viewRef.current = "summary";

    const spokenTurns = turnsRef.current.filter((t) => t.role === "user").length;
    if (spokenTurns > 0 && user) {
      try {
        const res = await recordSession.mutateAsync({
          mode: "conversation",
          label: `Gọi thoại: ${scenarioRef.current.title}`,
          correct: spokenTurns,
          total: spokenTurns,
          words: [],
        });
        setSavedXp(res.xp_gained);
      } catch {
        /* non-fatal */
      }
    }
  };

  const cycleRate = () => {
    const idx = RATES.indexOf(rate as (typeof RATES)[number]);
    setRate(RATES[(idx + 1) % RATES.length] ?? 0.95);
  };

  const cycleCaption = () => {
    setCaptionMode((c) => (c === "both" ? "en" : c === "en" ? "hidden" : "both"));
  };

  const latestBot = useMemo(
    () => [...turns].reverse().find((t) => t.role === "model") ?? turns[0],
    [turns],
  );
  const latestUser = useMemo(
    () => [...turns].reverse().find((t) => t.role === "user"),
    [turns],
  );
  const userTurnCount = turns.filter((t) => t.role === "user").length;
  const coachedItems = useMemo(() => turns.filter((t) => t.role === "user" && t.tipVi), [turns]);

  if (!open) return null;

  const freeTalk = WEB_VOICE_SCENARIOS[0]!;
  const scenarioGrid = WEB_VOICE_SCENARIOS.slice(1);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Gọi thoại trực tiếp cùng AI Sona"
      className="fixed inset-0 z-50 flex flex-col bg-[#09122D] text-white"
    >
      {/* ===================================================================== */}
      {/* VIEW 1: SCENARIO PICKER HUB                                           */}
      {/* ===================================================================== */}
      {view === "picker" && (
        <div className="mx-auto flex h-full w-full max-w-2xl flex-col">
          <header className="flex items-center justify-between px-4 pb-3 pt-[max(1rem,env(safe-area-inset-top))] sm:px-6">
            <div>
              <h2 className="font-display text-xl font-extrabold tracking-tight text-white">
                Gọi thoại trực tiếp cùng Sona
              </h2>
              <p className="text-xs text-slate-400">
                Bật mic nói chuyện hai chiều · hoạt động ngay trên Safari iPhone &amp; máy tính
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Đóng"
              className="inline-flex size-9 items-center justify-center rounded-full bg-white/10 text-white/80 transition-colors hover:bg-white/20 hover:text-white"
            >
              <X className="size-5" />
            </button>
          </header>

          {!user ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
              <div className="flex size-20 items-center justify-center rounded-full bg-[#1D63F4]/25 ring-2 ring-[#A3E635]/40">
                <Mic className="size-9 text-[#A3E635]" />
              </div>
              <h3 className="mt-5 font-display text-2xl font-extrabold">
                Luyện nói trực tiếp với AI Sona
              </h3>
              <p className="mt-2 max-w-sm text-sm text-slate-300">
                Đăng nhập miễn phí để bật micro trò chuyện hai chiều, nhận sửa lỗi Vietlish tinh tế
                và tích lũy XP mỗi ngày.
              </p>
              <Link
                to="/auth"
                search={{ mode: "signup" }}
                onClick={handleClose}
                className="mt-6 inline-flex h-12 items-center gap-2 rounded-2xl bg-[#1D63F4] px-6 text-sm font-extrabold text-white shadow-lg transition-transform hover:scale-[1.01]"
              >
                Tạo tài khoản miễn phí <ArrowRight className="size-4" />
              </Link>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto px-4 pb-[max(2rem,env(safe-area-inset-bottom))] pt-2 sm:px-6">
              {/* Quick Free-Talk Hero */}
              <div className="rounded-3xl border border-white/12 bg-gradient-to-br from-[#13224F] to-[#0D183B] p-5 shadow-xl">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full bg-[#A3E635]/15 px-3 py-1 text-xs font-bold text-[#D9F99D]">
                    <span className="size-2 rounded-full bg-[#A3E635]" />
                    Hội thoại trực tiếp hai chiều
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setAltVoice((v) => !v)}
                      className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold text-slate-200 hover:bg-white/15"
                    >
                      {altVoice ? "Giọng Nam" : "Giọng Nữ"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setHandsFree((v) => !v)}
                      className={cn(
                        "rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors",
                        handsFree ? "bg-[#A3E635] text-[#09122D]" : "bg-white/10 text-slate-200",
                      )}
                    >
                      {handsFree ? "Rảnh tay: BẬT" : "Thủ công"}
                    </button>
                  </div>
                </div>

                <h3 className="mt-3 font-display text-2xl font-extrabold">{freeTalk.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                  Nói tiếng Anh tự nhiên như gọi điện thoại. Sona nghe trực tiếp, đáp lại ngay bằng
                  giọng bản xứ và gợi ý câu trả lời khi bạn bí ý.
                </p>

                <button
                  type="button"
                  onClick={() => startScenario(freeTalk)}
                  className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#1D63F4] px-5 text-sm font-extrabold text-white shadow-lg shadow-[#1D63F4]/30 transition-all hover:bg-[#1D63F4]/90 active:scale-[0.98]"
                >
                  <Mic className="size-4 text-[#A3E635]" />
                  Bắt đầu gọi ngay
                  <ArrowRight className="size-4" />
                </button>
              </div>

              {/* 6 Curated Scenarios */}
              <div className="mt-6">
                <p className="mb-3 text-sm font-extrabold text-slate-200">
                  Chọn tình huống thực tế
                </p>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {scenarioGrid.map((sc) => (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => startScenario(sc)}
                      className="group flex flex-col items-start rounded-2xl border border-white/10 bg-white/[0.06] p-4 text-left transition-all hover:border-[#1D63F4]/60 hover:bg-white/[0.1] active:scale-[0.98]"
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span
                          className="inline-flex size-10 items-center justify-center rounded-xl text-xl"
                          style={{ backgroundColor: `${sc.accent}28` }}
                        >
                          {sc.emoji}
                        </span>
                        <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-extrabold text-slate-300">
                          {sc.level}
                        </span>
                      </div>
                      <p className="mt-3 text-sm font-extrabold text-white">{sc.title}</p>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-400">
                        {sc.subtitle}
                      </p>
                      <span className="mt-3 inline-flex items-center gap-1 text-xs font-extrabold text-[#60A5FA] group-hover:text-[#A3E635]">
                        Gọi ngay <ArrowRight className="size-3" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* VIEW 2: ACTIVE LIVE VOICE CALL STUDIO                                 */}
      {/* ===================================================================== */}
      {view === "call" && (
        <div className="mx-auto flex h-full w-full max-w-xl flex-col">
          {/* Top Call Bar */}
          <header className="flex items-center justify-between gap-2 px-4 pt-[max(0.85rem,env(safe-area-inset-top))]">
            <div className="flex min-w-0 items-center gap-2 rounded-full bg-white/[0.09] px-3 py-1.5">
              <span
                className={cn(
                  "size-2 shrink-0 rounded-full",
                  phase === "listening" ? "animate-pulse bg-[#A3E635]" : "bg-[#38BDF8]",
                )}
              />
              <span className="truncate text-xs font-bold text-white">{scenario.title}</span>
              <span className="font-mono text-[11px] font-bold tabular-nums text-slate-400">
                {formatTimer(elapsedSec)}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={cycleRate}
                className="rounded-full bg-white/10 px-2.5 py-1.5 font-mono text-[11px] font-bold tabular-nums text-slate-200 hover:bg-white/15"
                title="Đổi tốc độ nói"
              >
                {rate}x
              </button>
              <button
                type="button"
                onClick={() => setHandsFree((v) => !v)}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-bold transition-colors",
                  handsFree ? "bg-[#A3E635] text-[#09122D]" : "bg-white/10 text-slate-200",
                )}
              >
                {handsFree ? <Radio className="size-3" /> : <Hand className="size-3" />}
                <span>{handsFree ? "Rảnh tay" : "Thủ công"}</span>
              </button>
            </div>
          </header>

          {/* Center Reactive Orb + Captions + Hints */}
          <div className="flex flex-1 flex-col items-center justify-center gap-4 overflow-y-auto px-4 py-3">
            {/* Reactive Voice Orb */}
            <div className="relative flex size-48 shrink-0 items-center justify-center">
              <span
                aria-hidden
                className={cn(
                  "pointer-events-none absolute size-44 rounded-full transition-transform duration-100",
                  phase === "listening"
                    ? "bg-[#A3E635]/20"
                    : phase === "speaking"
                      ? "animate-pulse bg-[#38BDF8]/25"
                      : "bg-[#1D63F4]/20",
                )}
                style={{
                  transform:
                    phase === "listening" ? `scale(${(1.04 + level * 0.44).toFixed(3)})` : undefined,
                }}
              />
              <span
                aria-hidden
                className={cn(
                  "pointer-events-none absolute size-36 rounded-full transition-transform duration-100",
                  phase === "listening"
                    ? "bg-[#10B981]/25"
                    : phase === "speaking"
                      ? "animate-ping bg-[#1D63F4]/20"
                      : "bg-[#1D63F4]/15",
                )}
                style={{
                  transform:
                    phase === "listening" ? `scale(${(1.02 + level * 0.25).toFixed(3)})` : undefined,
                }}
              />

              {phase === "thinking" && (
                <span
                  aria-hidden
                  className="pointer-events-none absolute size-36 animate-spin rounded-full border-2 border-transparent border-t-[#A3E635] border-r-[#60A5FA]"
                />
              )}

              <button
                type="button"
                onClick={handlePrimaryOrbOrMic}
                aria-label={phase === "listening" ? "Dừng và gửi lượt nói" : "Bật micro nói"}
                className={cn(
                  "relative z-10 flex size-32 items-center justify-center rounded-full border-2 shadow-2xl transition-transform active:scale-95",
                  phase === "listening"
                    ? "border-[#A3E635] bg-[#10B981] shadow-[#10B981]/40"
                    : phase === "speaking"
                      ? "border-[#60A5FA] bg-[#1D63F4] shadow-[#1D63F4]/40"
                      : "border-blue-300/35 bg-[#152554] shadow-[#1D63F4]/30",
                )}
              >
                {phase === "listening" ? (
                  <span className="flex h-12 items-center gap-1.5">
                    {EQ_WEIGHTS.map((w, i) => (
                      <span
                        key={i}
                        className="w-1.5 rounded-full bg-[#ECFCCB] transition-all duration-75"
                        style={{ height: `${Math.round(12 + Math.max(0.12, level) * w * 34)}px` }}
                      />
                    ))}
                  </span>
                ) : phase === "speaking" ? (
                  <Volume2 className="size-10 text-white" />
                ) : phase === "thinking" ? (
                  <Sparkles className="size-9 animate-pulse text-[#A3E635]" />
                ) : (
                  <Mic className="size-10 text-white" />
                )}
              </button>
            </div>

            {/* Live Status Line */}
            <p
              className={cn(
                "text-center text-xs font-bold",
                phase === "listening" ? "text-[#A3E635]" : "text-blue-200",
              )}
            >
              {phase === "listening"
                ? handsFree
                  ? "Đang nghe bạn nói… (tự gửi khi bạn ngừng nói)"
                  : "Đang nghe bạn nói… bấm nút giữa khi xong"
                : phase === "speaking"
                  ? "Sona đang nói · chạm quả cầu để ngắt lời"
                  : phase === "thinking"
                    ? "Sona đang nghe & chuẩn bị đáp lại…"
                    : "Chạm nút Micro bên dưới để trả lời"}
            </p>

            {/* Floating Live Caption Glass Card */}
            {latestBot && (
              <div className="w-full rounded-3xl border border-white/12 bg-white/[0.07] p-4 backdrop-blur-md">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-slate-400">
                    Sona · Lượt {Math.max(1, userTurnCount + 1)}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        unlockWebSpeech();
                        speakSona(latestBot.textEn, false);
                      }}
                      className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold text-blue-200 hover:bg-white/15"
                    >
                      <Volume2 className="size-3" /> Nghe lại
                    </button>
                    <button
                      type="button"
                      onClick={cycleCaption}
                      className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold text-slate-200 hover:bg-white/15"
                    >
                      {captionMode === "hidden" ? (
                        <EyeOff className="size-3" />
                      ) : (
                        <Type className="size-3" />
                      )}
                      {captionMode === "both"
                        ? "Anh + Việt"
                        : captionMode === "en"
                          ? "Chỉ Anh"
                          : "Ẩn chữ"}
                    </button>
                  </div>
                </div>

                {captionMode === "hidden" ? (
                  <button
                    type="button"
                    onClick={() => setCaptionMode("en")}
                    className="w-full py-2 text-center text-sm text-slate-300"
                  >
                    🎧 Đang ẩn phụ đề để luyện nghe thuần — chạm để hiện câu tiếng Anh
                  </button>
                ) : (
                  <>
                    <p className="text-lg font-bold leading-snug text-white sm:text-xl">
                      {latestBot.textEn}
                    </p>
                    {captionMode === "both" && latestBot.textVi && (
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-300/80">
                        {latestBot.textVi}
                      </p>
                    )}
                  </>
                )}

                {latestUser?.tipVi && (
                  <button
                    type="button"
                    onClick={() => setTipExpanded((v) => !v)}
                    className="mt-3 w-full rounded-2xl border border-[#A3E635]/30 bg-[#A3E635]/10 px-3 py-2 text-left"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-bold text-[#D9F99D]">
                        💡{" "}
                        {latestUser.betterEn
                          ? `Tự nhiên hơn: “${latestUser.betterEn}”`
                          : latestUser.tipVi}
                      </span>
                      {tipExpanded ? (
                        <ChevronUp className="size-3.5 shrink-0 text-[#BEF264]" />
                      ) : (
                        <ChevronDown className="size-3.5 shrink-0 text-[#BEF264]" />
                      )}
                    </div>
                    {tipExpanded && (
                      <div className="mt-1.5 space-y-1 text-xs text-slate-200">
                        <p className="text-slate-300">Bạn vừa nói: “{latestUser.textEn}”</p>
                        <p>{latestUser.tipVi}</p>
                      </div>
                    )}
                  </button>
                )}
              </div>
            )}

            {notice && (
              <p className="rounded-xl bg-amber-400/15 px-3 py-1.5 text-center text-xs font-semibold text-amber-200">
                {notice}
              </p>
            )}

            {/* Smart Reply Suggestions */}
            {suggestions.length > 0 && (
              <div className="flex w-full flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowHints((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.07] px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-white/12"
                >
                  <Lightbulb className="size-3.5 text-yellow-300" />
                  {showHints ? "Ẩn gợi ý trả lời" : "Bí ý? Xem 2 gợi ý nói ngay"}
                </button>

                {showHints && (
                  <div className="w-full space-y-1.5">
                    {suggestions.map((s) => (
                      <div
                        key={s}
                        className="flex items-center gap-2 rounded-2xl border border-blue-400/30 bg-[#1D63F4]/20 px-3 py-2"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            unlockWebSpeech();
                            speak(s, 0.88, { alt: altVoice });
                          }}
                          className="flex flex-1 items-center gap-2 text-left text-xs font-semibold text-white"
                        >
                          <Volume2 className="size-4 shrink-0 text-blue-300" />
                          <span>{s}</span>
                        </button>
                        <button
                          type="button"
                          disabled={phase === "thinking"}
                          onClick={() => {
                            unlockWebSpeech();
                            stopSpeaking();
                            captureRef.current?.cancel();
                            captureRef.current = null;
                            void submitTurn({ text: s });
                          }}
                          title="Gửi câu gợi ý này"
                          className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-[#A3E635] text-[#09122D] disabled:opacity-40"
                        >
                          <Send className="size-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Bottom Call Controls */}
          <footer className="flex items-center justify-around px-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-2">
            <button
              type="button"
              onClick={() => setTranscriptOpen(true)}
              className="flex w-16 flex-col items-center gap-1.5"
            >
              <span className="relative inline-flex size-13 items-center justify-center rounded-full bg-white/12 text-slate-100 hover:bg-white/20">
                <MessageSquareText className="size-5" />
                {turns.length > 1 && (
                  <span className="absolute -right-0.5 -top-0.5 flex min-w-5 items-center justify-center rounded-full bg-[#1D63F4] px-1 text-[10px] font-extrabold text-white">
                    {turns.length}
                  </span>
                )}
              </span>
              <span className="text-[11px] font-bold text-slate-300">Nhật ký</span>
            </button>

            <div className="flex flex-col items-center gap-1.5">
              <button
                type="button"
                disabled={phase === "thinking"}
                onClick={handlePrimaryOrbOrMic}
                aria-label={phase === "listening" ? "Xong lượt nói" : "Bật micro nói"}
                className={cn(
                  "flex size-[74px] items-center justify-center rounded-full shadow-xl transition-transform active:scale-95",
                  phase === "listening"
                    ? "bg-[#A3E635] text-[#09122D] shadow-[#A3E635]/30"
                    : phase === "thinking"
                      ? "bg-slate-800 text-[#A3E635]"
                      : "bg-[#1D63F4] text-white shadow-[#1D63F4]/40",
                )}
              >
                {phase === "thinking" ? (
                  <Loader2 className="size-8 animate-spin" />
                ) : phase === "listening" ? (
                  <Square className="size-7 fill-current" />
                ) : (
                  <Mic className="size-8" />
                )}
              </button>
              <span className="text-[11px] font-bold text-slate-200">
                {phase === "listening"
                  ? "Xong lượt nói"
                  : phase === "speaking"
                    ? "Chạm để nói"
                    : phase === "thinking"
                      ? "Đang phản hồi"
                      : "Bật mic nói"}
              </span>
            </div>

            <button
              type="button"
              onClick={() => void handleEndCall()}
              className="flex w-16 flex-col items-center gap-1.5"
            >
              <span className="inline-flex size-13 items-center justify-center rounded-full bg-[#EF4444] text-white shadow-lg shadow-[#EF4444]/30 hover:bg-[#DC2626]">
                <PhoneOff className="size-5" />
              </span>
              <span className="text-[11px] font-bold text-slate-300">Kết thúc</span>
            </button>
          </footer>

          {/* Slide-up Transcript Sheet */}
          {transcriptOpen && (
            <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/60 backdrop-blur-xs">
              <div className="mx-auto flex max-h-[82vh] w-full max-w-xl flex-col rounded-t-3xl border-t border-white/15 bg-[#0B1535] text-white shadow-2xl">
                <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                  <div>
                    <h3 className="font-display text-base font-extrabold">Nhật ký cuộc hội thoại</h3>
                    <p className="text-xs text-slate-400">
                      {scenario.title} · chạm nút loa để nghe lại
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTranscriptOpen(false)}
                    className="inline-flex size-8 items-center justify-center rounded-full bg-white/10 text-white"
                  >
                    <X className="size-4" />
                  </button>
                </div>

                <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
                  {turns.map((turn) => (
                    <div
                      key={turn.id}
                      className={cn(
                        "max-w-[90%] rounded-2xl p-3.5",
                        turn.role === "user"
                          ? "ml-auto bg-[#1D63F4]/35"
                          : "mr-auto bg-white/[0.08]",
                      )}
                    >
                      <p className="text-[11px] font-extrabold text-blue-300">
                        {turn.role === "user" ? "Bạn" : "Sona"}
                      </p>
                      <p className="mt-1 text-sm font-bold leading-relaxed text-white">
                        {turn.textEn}
                      </p>
                      {turn.textVi && (
                        <p className="mt-1 text-xs text-slate-300/80">{turn.textVi}</p>
                      )}
                      {turn.tipVi && (
                        <div className="mt-2 border-t border-white/10 pt-2 text-xs">
                          {turn.betterEn && (
                            <p className="font-bold text-[#BEF264]">✨ {turn.betterEn}</p>
                          )}
                          <p className="mt-0.5 text-slate-200">💡 {turn.tipVi}</p>
                        </div>
                      )}
                      {turn.role === "model" && (
                        <div className="mt-2.5 flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              unlockWebSpeech();
                              speak(turn.textEn, 0.95, { alt: altVoice });
                            }}
                            className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold text-blue-200"
                          >
                            <Volume2 className="size-3" /> 1.0x
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              unlockWebSpeech();
                              speak(turn.textEn, 0.7, { alt: altVoice });
                            }}
                            className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold text-slate-200"
                          >
                            🐢 0.7x
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* VIEW 3: CALL SUMMARY                                                  */}
      {/* ===================================================================== */}
      {view === "summary" && (
        <div className="mx-auto flex h-full w-full max-w-lg flex-col overflow-y-auto px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(2rem,env(safe-area-inset-top))]">
          <div className="flex flex-col items-center text-center">
            <div className="flex size-18 items-center justify-center rounded-full bg-[#A3E635]/15">
              <CheckCircle2 className="size-10 text-[#A3E635]" />
            </div>
            <h2 className="mt-4 font-display text-2xl font-extrabold">
              {userTurnCount > 0 ? "Cuộc hội thoại tuyệt vời!" : "Đã kết thúc cuộc gọi"}
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              {scenario.title} · {formatTimer(elapsedSec)}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl bg-white/[0.07] p-3.5 text-center">
              <p className="font-display text-2xl font-extrabold tabular-nums">{userTurnCount}</p>
              <p className="mt-0.5 text-[11px] font-semibold text-slate-400">Lượt bạn nói</p>
            </div>
            <div className="rounded-2xl bg-white/[0.07] p-3.5 text-center">
              <p className="font-display text-2xl font-extrabold tabular-nums text-[#A3E635]">
                {savedXp !== null ? `+${savedXp}` : userTurnCount > 0 ? "…" : "0"}
              </p>
              <p className="mt-0.5 text-[11px] font-semibold text-slate-400">XP nhận được</p>
            </div>
            <div className="rounded-2xl bg-white/[0.07] p-3.5 text-center">
              <p className="font-display text-2xl font-extrabold tabular-nums">
                {formatTimer(elapsedSec)}
              </p>
              <p className="mt-0.5 text-[11px] font-semibold text-slate-400">Thời lượng</p>
            </div>
          </div>

          {coachedItems.length > 0 && (
            <div className="mt-5 space-y-3 rounded-3xl bg-white/[0.06] p-4">
              <p className="text-sm font-extrabold text-white">
                Điểm nâng cấp tự nhiên trong cuộc gọi
              </p>
              {coachedItems.map((item) => (
                <div key={item.id} className="space-y-1 border-t border-white/10 pt-3 text-xs">
                  <p className="text-slate-400">Bạn nói: “{item.textEn}”</p>
                  {item.betterEn && (
                    <button
                      type="button"
                      onClick={() => {
                        unlockWebSpeech();
                        speak(item.betterEn!, 0.9, { alt: altVoice });
                      }}
                      className="flex items-center gap-1.5 text-left text-sm font-bold text-[#A3E635]"
                    >
                      <Volume2 className="size-4 shrink-0" />
                      <span>{item.betterEn}</span>
                    </button>
                  )}
                  <p className="text-slate-200">💡 {item.tipVi}</p>
                </div>
              ))}
            </div>
          )}

          <div className="mt-6 space-y-2.5">
            <button
              type="button"
              onClick={() => startScenario(scenario)}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#1D63F4] text-sm font-extrabold text-white"
            >
              <Phone className="size-4" /> Gọi thêm lượt nữa
            </button>
            <button
              type="button"
              onClick={() => setView("picker")}
              className="flex h-11 w-full items-center justify-center rounded-2xl bg-white/10 text-sm font-bold text-slate-200 hover:bg-white/15"
            >
              Chọn tình huống khác
            </button>
            <button
              type="button"
              onClick={handleClose}
              className="flex h-11 w-full items-center justify-center rounded-2xl text-sm font-semibold text-slate-400 hover:text-white"
            >
              Đóng
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
