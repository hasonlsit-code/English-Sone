import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Briefcase,
  Building2,
  ChevronDown,
  ChevronUp,
  Coffee,
  EyeOff,
  GraduationCap,
  Hand,
  Landmark,
  Lightbulb,
  Loader2,
  MessageCircle,
  MessageSquareText,
  Mic,
  Phone,
  PhoneOff,
  Plane,
  Radio,
  Send,
  Square,
  Type,
  Volume2,
  X,
  type LucideIcon,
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

import { AcousticWaveCanvas } from "./AcousticWaveCanvas";
import { sonaSpeechEvents } from "@/lib/sona-expression";
import { SonaAvatar } from "./SonaAvatar";
import { SonaBotMascot } from "./SonaBotMascot";
import { BAND_NOTE, mayNameBand } from "@/lib/tutor";
import { onOpenVoiceCall, type VoiceCallDetail } from "./tutor-store";

type ViewState = "picker" | "call" | "summary";
type CallPhase = "idle" | "speaking" | "listening" | "thinking";
type CaptionMode = "both" | "en" | "hidden";

interface CallTurn {
  id: string;
  spoken?: boolean;
  role: "model" | "user";
  textEn: string;
  textVi?: string | undefined;
  tipVi?: string | null | undefined;
  betterEn?: string | null | undefined;
}

const RATES = [0.8, 0.95, 1.08] as const;

const SCENARIO_ICONS: Record<string, LucideIcon> = {
  "free-talk": MessageCircle,
  "coffee-shop": Coffee,
  "job-interview": Briefcase,
  "airport-travel": Plane,
  "office-standup": Building2,
  "banking-service": Landmark,
  "ielts-mock": GraduationCap,
};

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
  const [handsFree, setHandsFree] = useState(false);
  const [draft, setDraft] = useState("");
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);
  const [openingMic, setOpeningMic] = useState(false);
  const task = useRef<AbortController | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [level, setLevel] = useState(0);
  const [transcriptOpen, setTranscriptOpen] = useState(false);
  const [tipExpanded, setTipExpanded] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [savedXp, setSavedXp] = useState<number | null>(null);

  const captureRef = useRef<WebAudioCapture | null>(null);
  const logEndRef = useRef<HTMLDivElement | null>(null);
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
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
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
    task.current?.abort();
    task.current = null;
    sendingRef.current = false;
    setOpeningMic(false);
    setSeconds(0);
    speakSeqRef.current += 1;
    stopSpeaking();
    captureRef.current?.cancel();
    captureRef.current = null;
    setLevel(0);
  }, [clearAutoTimer]);

  const pauseCall = useCallback(() => {
    stopHardware();
    setPhase("idle");
    phaseRef.current = "idle";
  }, [stopHardware]);
  useEffect(() => {
    const hide = () => {
      if (!document.hidden || !openRef.current || viewRef.current !== "call") return;
      pauseCall();
      setNotice("Đã tạm dừng khi bạn rời màn hình. Bấm micro để tiếp tục.");
    };
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  }, [pauseCall]);

  // Lock body scroll & Escape to close picker/summary
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && viewRef.current !== "call") {
        stopHardware();
        setOpen(false);
        openRef.current = false;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, stopHardware]);

  useEffect(() => () => stopHardware(), [stopHardware]);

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

      const idle = () => {
        if (seq === speakSeqRef.current) {
          setPhase("idle");
          phaseRef.current = "idle";
        }
      };
      const started = speak(textEn, rateRef.current, {
        onCancel: idle,
        onError: () => {
          if (seq !== speakSeqRef.current) return;
          idle();
          setNotice("Chưa phát được tiếng. Hãy bật phụ đề hoặc bấm Nghe lại.");
        },
        alt: altVoiceRef.current,
        onEnd: () => {
          if (!openRef.current || viewRef.current !== "call" || speakSeqRef.current !== seq) return;
          if (allowAutoListen && handsFreeRef.current) {
            autoTimerRef.current = window.setTimeout(() => {
              if (!handsFreeRef.current) {
                idle();
                return;
              }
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
      const controller = new AbortController();
      task.current = controller;
      const timeout = window.setTimeout(() => {
        if (task.current === controller) {
          pauseCall();
          setNotice("Sona phản hồi quá lâu. Bạn có thể thử lại.");
        }
      }, 30000);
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
          signal: controller.signal,
          scenario: sc.scenarioPrompt,
          role: sc.role,
          level: prefs.level ?? sc.level,
          name: (user?.user_metadata?.["display_name"] as string | undefined) ?? undefined,
          history,
        });

        if (controller.signal.aborted || !openRef.current || viewRef.current !== "call") return;

        if (res.silent || !res.replyEn) {
          setNotice("Chưa nghe rõ giọng bạn — hãy chạm Micro hoặc vào Sona rồi nói gần hơn nhé.");
          setPhase("idle");
          phaseRef.current = "idle";
          return;
        }

        const nowId = String(Date.now());
        const userTurn: CallTurn = {
          id: `u-${nowId}`,
          role: "user",
          spoken: !!payload.audioBase64,
          textEn: payload.text ?? res.userText,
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
        setSuggestions(res.suggestions);
        if (payload.text) setDraft("");
        speakSona(res.replyEn, !payload.text);
      } catch (e) {
        if (controller.signal.aborted || !openRef.current || viewRef.current !== "call") return;
        setNotice(e instanceof Error ? e.message : "Kết nối bị gián đoạn, thử nói lại nhé.");
        setPhase("idle");
        phaseRef.current = "idle";
      } finally {
        clearTimeout(timeout);
        if (task.current === controller) {
          sendingRef.current = false;
          task.current = null;
        }
      }
    },
    [prefs.level, speakSona, user, pauseCall],
  );

  const finishListeningAndSend = useCallback(async () => {
    if (!captureRef.current || sendingRef.current || phaseRef.current !== "listening") return;
    const controller = task.current;
    const activeCapture = captureRef.current;
    captureRef.current = null;
    setLevel(0);
    setPhase("thinking");
    phaseRef.current = "thinking";

    try {
      const audio = await activeCapture.stop();
      if (controller?.signal.aborted) return;
      if (!openRef.current || viewRef.current !== "call") return;
      await submitTurn({ audioBase64: audio.base64, mimeType: audio.mimeType });
    } catch (e) {
      if (controller?.signal.aborted || !openRef.current || viewRef.current !== "call") return;
      setNotice(e instanceof Error ? e.message : "Không thu được âm thanh, thử nói lại nhé.");
      setPhase("idle");
      phaseRef.current = "idle";
    }
  }, [submitTurn]);

  const beginListening = useCallback(async () => {
    if (!openRef.current || viewRef.current !== "call" || sendingRef.current) return;
    if (task.current && phaseRef.current === "listening") return;
    pauseCall();
    const controller = new AbortController();
    task.current = controller;
    setOpeningMic(true);
    setNotice(null);
    try {
      const cap = await startWebAudioCapture({
        signal: controller.signal,
        onLevel: (lvl, ms) => {
          if (!controller.signal.aborted) {
            setLevel(lvl);
            setSeconds(Math.floor(ms / 1000));
          }
        },
        onError: (message) => {
          if (!controller.signal.aborted) {
            pauseCall();
            setNotice(message);
          }
        },
        isHandsFree: () => handsFreeRef.current,
        onAutoStop: () => {
          if (!controller.signal.aborted) void finishListeningAndSend();
        },
      });
      if (controller.signal.aborted || !openRef.current || viewRef.current !== "call") {
        cap.cancel();
        return;
      }
      setOpeningMic(false);
      captureRef.current = cap;
      setPhase("listening");
      phaseRef.current = "listening";
    } catch (e) {
      if (controller.signal.aborted) return;
      setOpeningMic(false);
      task.current = null;
      setPhase("idle");
      phaseRef.current = "idle";
      setNotice(e instanceof Error ? e.message : "Chưa bật được Micro.");
    }
  }, [pauseCall, finishListeningAndSend]);

  useEffect(() => {
    beginListeningRef.current = beginListening;
  }, [beginListening]);

  const startScenario = useCallback(
    (sc: WebVoiceScenario) => {
      stopHardware();
      unlockWebSpeech();
      setDraft("");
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
        initialSuggestions: detail.suggestion
          ? [detail.suggestion]
          : detail.scenario
            ? []
            : base.initialSuggestions,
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
    if (phaseRef.current === "thinking" || openingMic) return;
    unlockWebSpeech();
    if (phaseRef.current === "listening") {
      void finishListeningAndSend();
      return;
    }
    void beginListening();
  };

  const handleEndCall = async () => {
    if (viewRef.current !== "call") return;
    stopHardware();
    const seq = speakSeqRef.current;
    setView("summary");
    viewRef.current = "summary";

    const spokenTurns = turnsRef.current.filter((t) => t.spoken).length;
    if (spokenTurns > 0 && user) {
      try {
        const res = await recordSession.mutateAsync({
          mode: "conversation",
          label: `Gọi thoại: ${scenarioRef.current.title}`,
          correct: spokenTurns,
          total: spokenTurns,
          words: [],
        });
        if (speakSeqRef.current === seq) setSavedXp(res.xp_gained);
      } catch {
        if (speakSeqRef.current === seq) setSavedXp(0);
      }
    }
  };

  const preview = (text: string, speed: number, id = "sample") => {
    if (phaseRef.current === "thinking") return;
    pauseCall();
    speak(text, speed, {
      alt: altVoice,
      ...sonaSpeechEvents(setPreviewId, id, null),
      onError: () => {
        setPreviewId(null);
        setNotice("Chưa phát được giọng mẫu. Hãy thử lại.");
      },
    });
  };
  const sendText = (text: string) => {
    if (phaseRef.current === "thinking" || !text.trim()) return;
    pauseCall();
    void submitTurn({ text: text.trim() });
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
  const latestUser = useMemo(() => [...turns].reverse().find((t) => t.role === "user"), [turns]);
  const userTurnCount = turns.filter((t) => t.role === "user").length;
  const spokenCount = turns.filter((t) => t.spoken).length;
  const coachedItems = useMemo(() => turns.filter((t) => t.role === "user" && t.tipVi), [turns]);

  if (!open) return null;

  const voiceMood = previewId !== null ? "speaking" : phase;
  const speakerLabel = (turn: CallTurn) => {
    const active = previewId === turn.id || (phase === "speaking" && turn.id === latestBot?.id);
    return (
      <p className="flex items-center gap-1.5 text-xs font-extrabold text-orange-300">
        {turn.role === "user" ? (
          "Bạn"
        ) : (
          <>
            <SonaAvatar className="size-7" still={!active} mood={active ? "speaking" : "idle"} />
            Sona
          </>
        )}
      </p>
    );
  };
  const freeTalk = WEB_VOICE_SCENARIOS[0]!;
  const scenarioGrid = WEB_VOICE_SCENARIOS.slice(1);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Phòng hội thoại trực tiếp cùng AI Sona"
      className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-studio text-white"
    >
      {/* Atmospheric Studio Backdrop */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 65% 48% at 50% 10%, rgba(203, 83, 19, 0.28), transparent 72%), radial-gradient(ellipse 45% 40% at 85% 85%, rgba(255, 206, 133, 0.10), transparent 70%), linear-gradient(180deg, #35231C 0%, #241810 100%)",
        }}
      />
      <div className="bg-dots pointer-events-none absolute inset-0 opacity-20" aria-hidden />

      {/* ===================================================================== */}
      {/* VIEW 1: WIDESCREEN SCENARIO STUDIO PICKER                             */}
      {/* ===================================================================== */}
      {view === "picker" && (
        <div className="relative z-10 mx-auto flex h-full w-full max-w-5xl flex-col">
          <header className="flex items-center justify-between px-4 pb-3 pt-[max(1rem,env(safe-area-inset-top))] sm:px-6 lg:pt-6">
            <div className="flex items-center gap-3">
              <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-tangerine/25 ring-1 ring-peach/35">
                <Radio className="size-5 text-honey" />
              </span>
              <div>
                <h2 className="font-display text-lg font-extrabold tracking-tight text-white sm:text-xl">
                  Phòng Hội Thoại Trực Tiếp · Sona AI
                </h2>
                <p className="text-xs text-stone-400">
                  Giao tiếp bằng giọng nói hai chiều theo thời gian thực · nhận diện sóng âm trực
                  tiếp
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Đóng"
              className="inline-flex size-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.07] text-white/80 transition-colors hover:bg-white/15 hover:text-white"
            >
              <X className="size-5" />
            </button>
          </header>

          {!user ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
              <SonaBotMascot mood="idle" size="lg" />
              <div className="mt-2 w-full max-w-md">
                <AcousticWaveCanvas mood="idle" height={64} />
              </div>
              <h3 className="mt-4 font-display text-2xl font-extrabold">
                Trò chuyện trực tiếp cùng Sona
              </h3>
              <p className="mt-2 max-w-sm text-sm text-stone-300">
                Đăng nhập miễn phí để bật micro giao tiếp hai chiều với Sona, nhận sửa lỗi tự nhiên
                và lưu tiến độ XP mỗi ngày.
              </p>
              <Link
                to="/auth"
                search={{ mode: "signup" }}
                onClick={handleClose}
                className="mt-6 inline-flex h-12 items-center gap-2 rounded-2xl bg-tangerine px-6 text-sm font-extrabold text-white shadow-lg shadow-tangerine/35 transition-transform hover:scale-[1.02]"
              >
                Tạo tài khoản miễn phí <ArrowRight className="size-4" />
              </Link>
            </div>
          ) : (
            <div className="studio-scroll flex-1 overflow-y-auto px-4 pb-[max(2rem,env(safe-area-inset-bottom))] pt-2 sm:px-6">
              <div className="relative overflow-hidden rounded-[28px] border border-white/12 bg-gradient-to-br from-[#78412a]/95 via-studio-card/95 to-studio/95 p-5 shadow-2xl sm:p-7">
                <div className="grid items-center gap-6 lg:grid-cols-[1.15fr_0.85fr]">
                  {/* Left: Controls & Hero CTA */}
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-2 rounded-full border border-honey/30 bg-honey/12 px-3 py-1 text-xs font-bold text-orange-100">
                        <span className="size-2 animate-pulse rounded-full bg-honey" />
                        Sona đang trực tuyến
                      </span>
                      <button
                        type="button"
                        onClick={() => setAltVoice((v) => !v)}
                        className="rounded-full border border-white/12 bg-white/[0.08] px-3 py-1 text-xs font-bold text-stone-200 transition-colors hover:bg-white/15"
                      >
                        {altVoice ? "🎙️ Giọng Nam" : "🎙️ Giọng Nữ"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setHandsFree((v) => !v)}
                        className={cn(
                          "rounded-full px-3 py-1 text-xs font-bold transition-colors",
                          handsFree
                            ? "bg-honey text-studio"
                            : "border border-white/12 bg-white/[0.08] text-stone-200",
                        )}
                      >
                        {handsFree ? "Rảnh tay · Tự bật mic" : "Chế độ: Thủ công"}
                      </button>
                    </div>

                    <div>
                      <h3 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                        {freeTalk.title}
                      </h3>
                      <p className="mt-2 max-w-lg text-sm leading-relaxed text-stone-300">
                        Mở micro và trò chuyện tự nhiên bằng tiếng Anh như gọi điện với người bản
                        xứ. Sona lắng nghe theo sóng âm thực tế, đáp lại ngay và gợi ý câu khi bạn
                        bí ý.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => startScenario(freeTalk)}
                        className="inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-2xl bg-tangerine px-6 text-sm font-extrabold text-white shadow-lg shadow-tangerine/40 transition-all hover:bg-[#a43b08] active:scale-[0.98] sm:w-auto"
                      >
                        <Mic className="size-4 text-honey" />
                        Bắt đầu gọi ngay
                        <ArrowRight className="size-4" />
                      </button>
                      <span className="text-xs text-stone-400">
                        Chạm vào Sona hoặc chọn tình huống bên dưới
                      </span>
                    </div>
                  </div>

                  <div className="relative flex flex-col items-center justify-center rounded-3xl border border-white/10 bg-studio/75 px-4 pb-3 pt-4">
                    <SonaBotMascot mood="idle" size="md" onClick={() => startScenario(freeTalk)} />
                    <div className="-mt-3 w-full">
                      <AcousticWaveCanvas mood="idle" height={68} />
                    </div>
                    <p className="mt-0.5 text-[11px] font-semibold tracking-wide text-orange-200/80">
                      Chạm vào Sona để bắt đầu trò chuyện ngay
                    </p>
                  </div>
                </div>
              </div>

              {/* 6 Real-Life Scenarios Grid */}
              <div className="mt-6">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-sm font-extrabold text-stone-200">Chọn tình huống thực tế</p>
                  <span className="text-xs text-stone-400">6 bối cảnh giao tiếp phổ biến</span>
                </div>
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
                  {scenarioGrid.map((sc) => {
                    const Icon = SCENARIO_ICONS[sc.id] ?? MessageCircle;
                    return (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => startScenario(sc)}
                        className="group relative flex flex-col items-start overflow-hidden rounded-2xl border border-white/10 bg-white/[0.045] p-4 text-left backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:border-peach/50 hover:bg-white/[0.085] active:scale-[0.98]"
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span
                            className="inline-flex size-10 items-center justify-center rounded-xl ring-1 ring-white/10"
                            style={{ backgroundColor: `${sc.accent}24`, color: sc.accent }}
                          >
                            <Icon className="size-5" />
                          </span>
                          <span className="rounded-full border border-white/10 bg-white/[0.07] px-2.5 py-0.5 text-[10px] font-extrabold text-stone-300">
                            {sc.level}
                          </span>
                        </div>
                        <p className="mt-3.5 text-sm font-extrabold text-white">{sc.title}</p>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-stone-400">
                          {sc.subtitle}
                        </p>
                        <span className="mt-3.5 inline-flex items-center gap-1 text-xs font-extrabold text-peach transition-colors group-hover:text-honey">
                          Gọi ngay{" "}
                          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* VIEW 2: ACTIVE LIVE VOICE CALL STUDIO (WIDESCREEN SPLIT ON DESKTOP)   */}
      {/* ===================================================================== */}
      {view === "call" && (
        <div className="relative z-10 mx-auto flex h-full w-full max-w-6xl flex-col">
          {/* Top Studio Header */}
          <header className="flex items-center justify-between gap-2 border-b border-white/[0.07] px-4 py-3 pt-[max(0.85rem,env(safe-area-inset-top))] sm:px-6">
            <div className="flex min-w-0 items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.06] px-3.5 py-1.5">
              <span
                className={cn(
                  "size-2 shrink-0 rounded-full",
                  phase === "listening" ? "animate-pulse bg-honey" : "bg-peach",
                )}
              />
              <span className="truncate text-xs font-extrabold text-white">{scenario.title}</span>
              <span className="rounded-full bg-white/10 px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums text-stone-300">
                {formatTimer(elapsedSec)}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => setAltVoice((v) => !v)}
                className="hidden rounded-full border border-white/10 bg-white/[0.08] px-3 py-1.5 text-[11px] font-bold text-stone-200 hover:bg-white/15 sm:inline-flex"
              >
                {altVoice ? "Giọng Nam" : "Giọng Nữ"}
              </button>
              <button
                type="button"
                onClick={cycleRate}
                className="rounded-full border border-white/10 bg-white/[0.08] px-2.5 py-1.5 font-mono text-[11px] font-bold tabular-nums text-stone-200 hover:bg-white/15"
                title="Đổi tốc độ nói"
              >
                {rate}x
              </button>
              <button
                type="button"
                onClick={() => setHandsFree((v) => !v)}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-bold transition-colors",
                  handsFree
                    ? "bg-honey text-studio"
                    : "border border-white/10 bg-white/[0.08] text-stone-200",
                )}
              >
                {handsFree ? <Radio className="size-3" /> : <Hand className="size-3" />}
                <span>{handsFree ? "Rảnh tay" : "Thủ công"}</span>
              </button>
            </div>
          </header>
          {mayNameBand(scenario.scenarioPrompt) && (
            <p className="px-4 pt-2 text-center text-xs text-stone-300 sm:px-6">{BAND_NOTE}</p>
          )}

          <div className="grid min-h-0 flex-1 lg:grid-cols-[1.25fr_0.85fr]">
            <div className="flex min-h-0 flex-col justify-between px-4 sm:px-6">
              <div className="studio-scroll flex flex-1 flex-col items-center gap-3 overflow-y-auto py-3 [&>*]:shrink-0 [&>:first-child]:mt-auto [&>:last-child]:mb-auto">
                <div className="relative flex w-full flex-col items-center">
                  <SonaBotMascot
                    mood={focused && voiceMood === "idle" ? "focused" : voiceMood}
                    characters={draft.length}
                    level={level}
                    size="lg"
                    onClick={handlePrimaryOrbOrMic}
                  />
                  <div className="-mt-4 w-full max-w-xl">
                    <AcousticWaveCanvas mood={voiceMood} level={level} height={100} />
                  </div>
                </div>

                {/* Live State Badge */}
                <span
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-bold",
                    phase === "listening"
                      ? "border-honey/40 bg-honey/12 text-orange-100"
                      : phase === "speaking"
                        ? "border-peach/40 bg-peach/12 text-orange-200"
                        : "border-white/10 bg-white/[0.06] text-stone-300",
                  )}
                >
                  <span
                    className={cn(
                      "size-2 rounded-full",
                      phase === "listening"
                        ? "animate-pulse bg-honey"
                        : phase === "speaking"
                          ? "animate-pulse bg-peach"
                          : "bg-stone-400",
                    )}
                  />
                  {phase === "listening"
                    ? handsFree
                      ? "Sona đang lắng nghe bạn… (tự gửi khi ngừng nói)"
                      : "Đang thu âm… bấm nút giữa khi nói xong"
                    : phase === "speaking"
                      ? "Sona đang nói · chạm vào Sona để ngắt lời"
                      : phase === "thinking"
                        ? "Sona đang nghe & chuẩn bị đáp lại…"
                        : "Chạm nút Micro bên dưới để trả lời"}
                </span>

                {(phase === "listening" || openingMic) && (
                  <button
                    className="rounded-full border border-white/30 px-4 py-2 text-xs font-bold"
                    onClick={pauseCall}
                  >
                    {openingMic ? "Đang mở mic · Hủy" : `Hủy bản ghi · ${seconds}/18 giây`}
                  </button>
                )}
                {/* Live Floating Caption Card */}
                {latestBot && (
                  <div className="w-full max-w-xl rounded-3xl border border-white/12 bg-white/[0.06] p-4 backdrop-blur-md">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-stone-400">
                        Sona · Lượt {Math.max(1, userTurnCount + 1)}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            unlockWebSpeech();
                            if (phaseRef.current !== "thinking") {
                              pauseCall();
                              speakSona(latestBot.textEn, false);
                            }
                          }}
                          className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold text-orange-200 hover:bg-white/15"
                        >
                          <Volume2 className="size-3" /> Nghe lại
                        </button>
                        <button
                          type="button"
                          onClick={cycleCaption}
                          className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold text-stone-200 hover:bg-white/15"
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
                        className="w-full py-2 text-center text-sm text-stone-300"
                      >
                        🎧 Đang ẩn phụ đề để luyện nghe thuần — chạm để hiện câu tiếng Anh
                      </button>
                    ) : (
                      <>
                        <p className="text-lg font-bold leading-snug text-white sm:text-xl">
                          {latestBot.textEn}
                        </p>
                        {captionMode === "both" && latestBot.textVi && (
                          <p className="mt-1.5 text-sm leading-relaxed text-stone-300/80">
                            {latestBot.textVi}
                          </p>
                        )}
                      </>
                    )}

                    {latestUser?.tipVi && (
                      <button
                        type="button"
                        onClick={() => setTipExpanded((v) => !v)}
                        className="mt-3 w-full rounded-2xl border border-honey/30 bg-honey/10 px-3 py-2 text-left"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-xs font-bold text-orange-100">
                            💡{" "}
                            {latestUser.betterEn
                              ? `Tự nhiên hơn: “${latestUser.betterEn}”`
                              : latestUser.tipVi}
                          </span>
                          {tipExpanded ? (
                            <ChevronUp className="size-3.5 shrink-0 text-orange-200" />
                          ) : (
                            <ChevronDown className="size-3.5 shrink-0 text-orange-200" />
                          )}
                        </div>
                        {tipExpanded && (
                          <div className="mt-1.5 space-y-1 text-xs text-stone-200">
                            <p className="text-stone-300">Câu của bạn · “{latestUser.textEn}”</p>
                            <p>{latestUser.tipVi}</p>
                          </div>
                        )}
                      </button>
                    )}
                  </div>
                )}

                {notice && (
                  <p className="rounded-xl bg-amber-400/15 px-3.5 py-1.5 text-center text-xs font-semibold text-amber-200">
                    {notice}
                  </p>
                )}

                {/* Mobile-only collapsible Reply Hints (Desktop has permanent right panel!) */}
                {suggestions.length > 0 && (
                  <div className="flex w-full max-w-xl flex-col items-center gap-2 lg:hidden">
                    <button
                      type="button"
                      onClick={() => setShowHints((v) => !v)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.07] px-3 py-1.5 text-xs font-bold text-stone-200 hover:bg-white/12"
                    >
                      <Lightbulb className="size-3.5 text-yellow-300" />
                      {showHints ? "Ẩn gợi ý trả lời" : "Xem gợi ý trả lời"}
                    </button>

                    {showHints && (
                      <div className="w-full space-y-1.5">
                        {suggestions.map((s) => (
                          <div
                            key={s}
                            className="flex items-center gap-2 rounded-2xl border border-orange-400/30 bg-tangerine/20 px-3 py-2"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                preview(s, 0.88);
                              }}
                              className="flex flex-1 items-center gap-2 text-left text-xs font-semibold text-white"
                            >
                              <Volume2 className="size-4 shrink-0 text-orange-300" />
                              <span>{s}</span>
                            </button>
                            <button
                              type="button"
                              disabled={phase === "thinking"}
                              onClick={() => {
                                sendText(s);
                              }}
                              title="Gửi câu gợi ý này"
                              className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-honey text-studio disabled:opacity-40"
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

              <form
                className="mx-auto mb-2 flex w-full max-w-xl items-center gap-2 rounded-2xl border border-white/15 bg-white/[0.07] p-1.5"
                onSubmit={(e) => {
                  e.preventDefault();
                  sendText(draft);
                }}
              >
                <input
                  lang="en"
                  aria-label="Gõ câu trả lời cho Sona"
                  placeholder="Gõ câu trả lời thay cho micro…"
                  className="min-w-0 flex-1 bg-transparent px-2 text-base text-white placeholder:text-stone-400 sm:text-sm"
                  disabled={phase === "thinking"}
                  value={draft}
                  onBlur={() => setFocused(false)}
                  onFocus={() => {
                    setFocused(true);
                    if (phaseRef.current !== "thinking") pauseCall();
                  }}
                  onChange={(e) => setDraft(e.target.value)}
                  maxLength={300}
                />
                <button
                  type="submit"
                  disabled={!draft.trim() || phase === "thinking"}
                  aria-label="Gửi câu trả lời"
                  className="grid size-10 place-items-center rounded-xl bg-orange-600 disabled:opacity-40"
                >
                  <Send className="size-4" />
                </button>
              </form>
              {/* Bottom Call Controls */}
              <footer className="flex items-center justify-center gap-8 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-2 sm:gap-12">
                <button
                  type="button"
                  onClick={() => {
                    if (phaseRef.current !== "thinking") pauseCall();
                    setTranscriptOpen(true);
                  }}
                  className="flex w-16 flex-col items-center gap-1.5 lg:hidden"
                >
                  <span className="relative inline-flex size-13 items-center justify-center rounded-full bg-white/12 text-stone-100 hover:bg-white/20">
                    <MessageSquareText className="size-5" />
                    {turns.length > 1 && (
                      <span className="absolute -right-0.5 -top-0.5 flex min-w-5 items-center justify-center rounded-full bg-tangerine px-1 text-[10px] font-extrabold text-white">
                        {turns.length}
                      </span>
                    )}
                  </span>
                  <span className="text-[11px] font-bold text-stone-300">Nhật ký</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    stopHardware();
                    setView("picker");
                    viewRef.current = "picker";
                  }}
                  className="hidden w-20 flex-col items-center gap-1.5 lg:flex"
                >
                  <span className="inline-flex size-13 items-center justify-center rounded-full border border-white/12 bg-white/[0.08] text-stone-200 transition-colors hover:bg-white/15">
                    <MessageCircle className="size-5" />
                  </span>
                  <span className="text-[11px] font-bold text-stone-300">Đổi chủ đề</span>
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
                        ? "bg-honey text-studio shadow-honey/35"
                        : phase === "thinking"
                          ? "bg-stone-800 text-honey"
                          : "bg-tangerine text-white shadow-tangerine/45 hover:bg-[#a43b08]",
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
                  <span className="text-[11px] font-bold text-stone-200">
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
                  className="flex w-16 flex-col items-center gap-1.5 lg:w-20"
                >
                  <span className="inline-flex size-13 items-center justify-center rounded-full bg-[#EF4444] text-white shadow-lg shadow-[#EF4444]/30 transition-colors hover:bg-[#DC2626]">
                    <PhoneOff className="size-5" />
                  </span>
                  <span className="text-[11px] font-bold text-stone-300">Kết thúc</span>
                </button>
              </footer>
            </div>

            {/* RIGHT DESKTOP PANEL: Live Transcript & Always-Ready Reply Hints */}
            <aside className="hidden min-h-0 flex-col border-l border-white/[0.08] bg-[#241911]/65 backdrop-blur-md lg:flex">
              <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-3.5">
                <div>
                  <p className="text-sm font-extrabold text-white">Nhật ký hội thoại trực tiếp</p>
                  <p className="text-[11px] text-stone-400">
                    Nghe lại từng câu hoặc xem gợi ý nâng cấp tự nhiên
                  </p>
                </div>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[11px] font-bold text-stone-300">
                  {turns.length} câu
                </span>
              </div>

              <div className="studio-scroll flex-1 space-y-3 overflow-y-auto p-4">
                {turns.map((turn) => (
                  <div
                    key={turn.id}
                    className={cn(
                      "max-w-[92%] rounded-2xl p-3.5",
                      turn.role === "user"
                        ? "ml-auto border border-peach/30 bg-tangerine/25"
                        : "mr-auto border border-white/[0.08] bg-white/[0.05]",
                    )}
                  >
                    {speakerLabel(turn)}
                    <p className="mt-1 text-sm font-bold leading-relaxed text-white">
                      {turn.textEn}
                    </p>
                    {turn.textVi && <p className="mt-1 text-xs text-stone-300/80">{turn.textVi}</p>}
                    {turn.tipVi && (
                      <div className="mt-2 border-t border-white/10 pt-2 text-xs">
                        {turn.betterEn && (
                          <p className="font-bold text-orange-200">✨ {turn.betterEn}</p>
                        )}
                        <p className="mt-0.5 text-stone-200">💡 {turn.tipVi}</p>
                      </div>
                    )}
                    {turn.role === "model" && (
                      <div className="mt-2 flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            preview(turn.textEn, 0.95, turn.id);
                          }}
                          className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold text-orange-200 hover:bg-white/15"
                        >
                          <Volume2 className="size-3" /> 1.0x
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            preview(turn.textEn, 0.7, turn.id);
                          }}
                          className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold text-stone-200 hover:bg-white/15"
                        >
                          🐢 0.7x
                        </button>
                      </div>
                    )}
                  </div>
                ))}
                <div ref={logEndRef} />
              </div>

              {/* Desktop Docked Smart Reply Hints */}
              {suggestions.length > 0 && (
                <div className="border-t border-white/[0.08] bg-white/[0.03] p-4">
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-yellow-200">
                    <Lightbulb className="size-3.5 text-yellow-300" />
                    Bí ý? Chạm để nghe mẫu hoặc gửi thử:
                  </p>
                  <div className="space-y-1.5">
                    {suggestions.map((s) => (
                      <div
                        key={s}
                        className="flex items-center gap-2 rounded-xl border border-orange-400/25 bg-tangerine/15 px-3 py-2"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            preview(s, 0.88);
                          }}
                          className="flex flex-1 items-center gap-2 text-left text-xs font-semibold text-white hover:text-orange-200"
                        >
                          <Volume2 className="size-3.5 shrink-0 text-orange-300" />
                          <span>{s}</span>
                        </button>
                        <button
                          type="button"
                          disabled={phase === "thinking"}
                          onClick={() => {
                            sendText(s);
                          }}
                          title="Gửi câu gợi ý này"
                          className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-honey text-studio transition-transform hover:scale-105 disabled:opacity-40"
                        >
                          <Send className="size-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </aside>
          </div>

          {/* Mobile Slide-up Transcript Sheet */}
          {transcriptOpen && (
            <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/60 backdrop-blur-xs lg:hidden">
              <div className="mx-auto flex max-h-[82vh] w-full max-w-xl flex-col rounded-t-3xl border-t border-white/15 bg-studio text-white shadow-2xl">
                <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                  <div>
                    <h3 className="font-display text-base font-extrabold">
                      Nhật ký cuộc hội thoại
                    </h3>
                    <p className="text-xs text-stone-400">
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

                <div className="studio-scroll flex-1 space-y-3 overflow-y-auto px-4 py-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
                  {turns.map((turn) => (
                    <div
                      key={turn.id}
                      className={cn(
                        "max-w-[90%] rounded-2xl p-3.5",
                        turn.role === "user"
                          ? "ml-auto bg-tangerine/35"
                          : "mr-auto bg-white/[0.08]",
                      )}
                    >
                      {speakerLabel(turn)}
                      <p className="mt-1 text-sm font-bold leading-relaxed text-white">
                        {turn.textEn}
                      </p>
                      {turn.textVi && (
                        <p className="mt-1 text-xs text-stone-300/80">{turn.textVi}</p>
                      )}
                      {turn.tipVi && (
                        <div className="mt-2 border-t border-white/10 pt-2 text-xs">
                          {turn.betterEn && (
                            <p className="font-bold text-orange-200">✨ {turn.betterEn}</p>
                          )}
                          <p className="mt-0.5 text-stone-200">💡 {turn.tipVi}</p>
                        </div>
                      )}
                      {turn.role === "model" && (
                        <div className="mt-2.5 flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              preview(turn.textEn, 0.95, turn.id);
                            }}
                            className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold text-orange-200"
                          >
                            <Volume2 className="size-3" /> 1.0x
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              preview(turn.textEn, 0.7, turn.id);
                            }}
                            className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold text-stone-200"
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
      {/* VIEW 3: CELEBRATORY CALL SUMMARY                                      */}
      {/* ===================================================================== */}
      {view === "summary" && (
        <div className="studio-scroll relative z-10 mx-auto flex h-full w-full max-w-lg flex-col overflow-y-auto px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))]">
          <div className="flex flex-col items-center text-center">
            <SonaBotMascot mood={previewId ? "speaking" : "happy"} size="md" />
            <div className="-mt-3 w-full max-w-xs">
              <AcousticWaveCanvas mood="happy" height={52} />
            </div>
            <h2 className="mt-2 font-display text-2xl font-extrabold">
              {userTurnCount > 0 ? "Cuộc hội thoại tuyệt vời!" : "Đã kết thúc cuộc gọi"}
            </h2>
            <p className="mt-1 text-sm text-stone-400">
              {scenario.title} · {formatTimer(elapsedSec)}
            </p>
            {mayNameBand(scenario.scenarioPrompt) && (
              <p className="mt-1 text-xs text-stone-300">{BAND_NOTE}</p>
            )}
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-3.5 text-center">
              <p className="font-display text-2xl font-extrabold tabular-nums">{spokenCount}</p>
              <p className="mt-0.5 text-[11px] font-semibold text-stone-400">Lượt bạn nói</p>
            </div>
            <div className="rounded-2xl border border-honey/25 bg-honey/[0.08] p-3.5 text-center">
              <p className="font-display text-2xl font-extrabold tabular-nums text-honey">
                {savedXp !== null ? `+${savedXp}` : spokenCount > 0 && user ? "…" : "0"}
              </p>
              <p className="mt-0.5 text-[11px] font-semibold text-stone-300">XP nhận được</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-3.5 text-center">
              <p className="font-display text-2xl font-extrabold tabular-nums">
                {formatTimer(elapsedSec)}
              </p>
              <p className="mt-0.5 text-[11px] font-semibold text-stone-400">Thời lượng</p>
            </div>
          </div>

          {coachedItems.length > 0 && (
            <div className="mt-5 space-y-3 rounded-3xl border border-white/10 bg-white/[0.05] p-4">
              <p className="text-sm font-extrabold text-white">
                Điểm nâng cấp tự nhiên trong cuộc gọi
              </p>
              {coachedItems.map((item) => (
                <div key={item.id} className="space-y-1 border-t border-white/10 pt-3 text-xs">
                  <p className="text-stone-400">Bạn nói: “{item.textEn}”</p>
                  {item.betterEn && (
                    <button
                      type="button"
                      onClick={() => {
                        unlockWebSpeech();
                        speak(item.betterEn!, 0.9, {
                          alt: altVoice,
                          ...sonaSpeechEvents(setPreviewId, "summary", null),
                        });
                      }}
                      className="flex items-center gap-1.5 text-left text-sm font-bold text-honey"
                    >
                      <Volume2 className="size-4 shrink-0" />
                      <span>{item.betterEn}</span>
                    </button>
                  )}
                  <p className="text-stone-200">💡 {item.tipVi}</p>
                </div>
              ))}
            </div>
          )}

          <div className="mt-6 space-y-2.5">
            <button
              type="button"
              onClick={() => startScenario(scenario)}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-tangerine text-sm font-extrabold text-white shadow-lg shadow-tangerine/35 hover:bg-[#a43b08]"
            >
              <Phone className="size-4" /> Gọi thêm lượt nữa
            </button>
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                setView("picker");
              }}
              className="flex h-11 w-full items-center justify-center rounded-2xl border border-white/10 bg-white/[0.07] text-sm font-bold text-stone-200 hover:bg-white/12"
            >
              Chọn tình huống khác
            </button>
            <button
              type="button"
              onClick={handleClose}
              className="flex h-11 w-full items-center justify-center rounded-2xl text-sm font-semibold text-stone-400 hover:text-white"
            >
              Đóng
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
