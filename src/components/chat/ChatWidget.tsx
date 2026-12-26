import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  ArrowUp,
  CheckCircle2,
  GraduationCap,
  Loader2,
  MessageCircleQuestion,
  Mic,
  PenLine,
  Phone,
  RotateCcw,
  Sparkles,
  Square,
  Theater,
  Volume2,
  X,
} from "lucide-react";

import { GuestSpeakingTrial } from "@/components/learn/GuestSpeakingTrial";
import { Button } from "@/components/ui/button";
import { getTrack } from "@/data/curriculum";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { GUEST_TRIAL_SCENARIOS } from "@/lib/guest-trial";
import { canListen, listenOnce } from "@/lib/listen";
import { usePrefs } from "@/lib/preferences";
import { chatMood, relaxed, sonaSpeechEvents } from "@/lib/sona-expression";
import { canSpeak, speak, stopSpeaking } from "@/lib/speech";
import {
  BAND_NOTE,
  TUTOR_LIMITS,
  TUTOR_MODES,
  mayNameBand,
  type TutorMessage,
  type TutorMode,
} from "@/lib/tutor";
import { cn } from "@/lib/utils";

import { Markdown, speakableText } from "./Markdown";
import { SonaAvatar } from "./SonaAvatar";
import { onOpenTutor, openVoiceCall, type MissionPayload } from "./tutor-store";

const STORE = "sona:v2";
const MODE_ICON = {
  ask: MessageCircleQuestion,
  roleplay: Theater,
  correct: PenLine,
  ielts: GraduationCap,
  mission: Sparkles,
} as const;
const TAB_MODES = TUTOR_MODES.filter((m) => !m.hiddenTab);
/** Routes where the floating launcher button stays hidden (focused lesson, apply hub, auth). */
const HIDDEN_LAUNCHER = ["/talk", "/review", "/apply", "/auth", "/reset-password", "/admin"];

type Threads = Record<TutorMode, TutorMessage[]>;
const EMPTY: Threads = { ask: [], roleplay: [], correct: [], ielts: [], mission: [] };

function loadThreads(): Threads {
  try {
    const raw = sessionStorage.getItem(STORE);
    if (raw) return { ...EMPTY, ...(JSON.parse(raw) as Partial<Threads>) };
  } catch {
    /* ignore */
  }
  return EMPTY;
}

export function ChatWidget() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { user } = useAuth();
  const prefs = usePrefs();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<TutorMode>("ask");
  const [threads, setThreads] = useState<Threads>(EMPTY);
  const [mission, setMission] = useState<MissionPayload | null>(null);
  const [input, setInput] = useState("");
  const [pendingMode, setPendingMode] = useState<TutorMode | null>(null);
  const busy = pendingMode !== null;
  const [focused, setFocused] = useState(false);
  const [guest, setGuest] = useState(relaxed);
  const [error, setError] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const stopListenRef = useRef<(() => void) | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const pendingRef = useRef<{ mode: TutorMode; prompt: string } | null>(null);

  const messages = threads[mode];
  const streaming = pendingMode === mode && !!messages.at(-1)?.text;
  const mood = user
    ? chatMood({
        speaking: speaking !== null || streaming,
        listening,
        waiting: pendingMode === mode,
        focused,
      })
    : guest.mood;
  const modeInfo = TUTOR_MODES.find((m) => m.id === mode) ?? TUTOR_MODES[0]!;
  const hideLauncher = HIDDEN_LAUNCHER.some((p) => path === p || path.startsWith(`${p}/`));

  useEffect(() => setThreads(loadThreads()), []);
  useEffect(() => {
    try {
      sessionStorage.setItem(STORE, JSON.stringify(threads));
    } catch {
      /* ignore */
    }
  }, [threads]);
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);
  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 150);
    return () => {
      clearTimeout(timer);
      setFocused(false);
      stopListenRef.current?.();
      stopSpeaking();
    };
  }, [open, mode]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const send = useCallback(
    async (text: string, m: TutorMode = mode, base?: TutorMessage[]) => {
      const content = text.trim().slice(0, TUTOR_LIMITS.chars);
      if (!content || busy) return;
      stopSpeaking();
      setError(null);
      setInput("");
      const history = [...(base ?? threads[m]), { role: "user" as const, text: content }];
      setThreads((t) => ({ ...t, [m]: [...history, { role: "model", text: "" }] }));
      setPendingMode(m);
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      let got = "";
      try {
        const { data } = await supabase.auth.getSession();
        const token = data.session?.access_token;
        const track = getTrack(prefs.track ?? "core");
        const missionScenario =
          m === "mission" && mission
            ? `${mission.scenario} (Câu mở lời đầu tiên của bạn là: "${mission.openingEn}")`
            : undefined;
        const res = await fetch("/api/chat", {
          method: "POST",
          signal: ctrl.signal,
          headers: {
            "content-type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            mode: m,
            messages: history.slice(-TUTOR_LIMITS.history),
            context: {
              level: prefs.level,
              track: track?.title,
              scenario:
                m === "mission" ? missionScenario : m === "roleplay" ? history[0]?.text : undefined,
              name: (user?.user_metadata?.["display_name"] as string | undefined) ?? undefined,
              ...(m === "mission" && mission
                ? {
                    lessonTitle: mission.lessonTitle,
                    checklist: mission.checklist,
                    phrases: mission.phrases,
                  }
                : {}),
            },
          }),
        });
        if (!res.ok || !res.body) {
          const j = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(j.error ?? "Sona chưa trả lời được, thử lại nhé.");
        }
        const reader = res.body.getReader();
        const dec = new TextDecoder();
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          got += dec.decode(value, { stream: true });
          const snapshot = got;
          setThreads((t) => {
            const list = t[m].slice();
            list[list.length - 1] = { role: "model", text: snapshot };
            return { ...t, [m]: list };
          });
        }
        if (!got.trim()) throw new Error("Sona chưa trả lời được, thử lại nhé.");
      } catch (e) {
        const aborted = (e as Error).name === "AbortError";
        if (!aborted) setError((e as Error).message);
        setThreads((t) => {
          const list = t[m].slice();
          if (!got.trim()) {
            list.pop(); // empty reply
            if (!aborted) list.pop(); // let the learner resend the question
          }
          return { ...t, [m]: list };
        });
        if (!aborted && !got.trim()) setInput(content);
      } finally {
        setPendingMode(null);
        abortRef.current = null;
      }
    },
    [busy, mission, mode, prefs.level, prefs.track, threads, user],
  );

  // openTutor() from anywhere in the app (including Lesson Summary -> AI Mission).
  useEffect(
    () =>
      onOpenTutor((d) => {
        setOpen(true);
        if (d.mission) {
          setMission(d.mission);
          setMode("mission");
          setError(null);
          const opener = `🎯 Nhiệm vụ bài **${d.mission.lessonTitle}** bắt đầu!\n**${d.mission.openingEn}**\n*(${d.mission.openingVi})*`;
          setThreads((t) => ({ ...t, mission: [{ role: "model", text: opener }] }));
          if (canSpeak()) speak(d.mission.openingEn, 0.9, sonaSpeechEvents(setSpeaking, 0, null));
          return;
        }
        if (d.mode) setMode(d.mode);
        if (d.prompt) pendingRef.current = { mode: d.mode ?? "ask", prompt: d.prompt };
      }),
    [],
  );
  useEffect(() => {
    const p = pendingRef.current;
    if (!open || !p || busy || !user || p.mode !== mode) return;
    pendingRef.current = null;
    // A new role-play or IELTS topic starts a fresh thread.
    void send(p.prompt, p.mode, p.mode === "roleplay" || p.mode === "ielts" ? [] : undefined);
  }, [open, mode, busy, user, send]);

  const reset = () => {
    stopSpeaking();
    abortRef.current?.abort();
    if (mode === "mission" && mission) {
      const opener = `🎯 Nhiệm vụ bài **${mission.lessonTitle}** bắt đầu lại!\n**${mission.openingEn}**\n*(${mission.openingVi})*`;
      setThreads((t) => ({ ...t, mission: [{ role: "model", text: opener }] }));
    } else {
      setThreads((t) => ({ ...t, [mode]: [] }));
    }
    setError(null);
  };

  const toggleMic = async () => {
    if (listening) {
      stopListenRef.current?.();
      return;
    }
    stopSpeaking();
    const lang = mode === "ask" ? "vi-VN" : "en-US";
    const { promise, stop } = listenOnce(lang);
    stopListenRef.current = stop;
    setListening(true);
    try {
      const [best] = await promise;
      if (best) setInput((v) => (v ? `${v} ${best}` : best));
    } catch (e) {
      const code = (e as Error).message;
      if (code !== "aborted")
        setError(
          code.includes("allowed")
            ? "Hãy cho phép dùng micro để nói với Sona."
            : "Chưa nhận được lời nói. Hãy kiểm tra micro hoặc gõ câu hỏi.",
        );
    } finally {
      setListening(false);
      stopListenRef.current = null;
    }
  };

  const readAloud = (i: number, text: string) => {
    if (speaking === i) {
      stopSpeaking();
      setSpeaking(null);
      return;
    }
    const en = speakableText(text);
    if (!en) return;
    stopListenRef.current?.();
    speak(en, 0.9, sonaSpeechEvents(setSpeaking, i, null));
  };

  // Hide completely only when on a focused route AND the panel wasn't explicitly opened.
  if (hideLauncher && !open) return null;

  return (
    <>
      {/* Floating launcher only on wide 2xl+ screens where side gutters exist (never overlaps cards on 1024–1440px); smaller screens use the top header Sona button. */}
      {!hideLauncher && !user && (
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Đóng trợ lý Sona" : "Mở trợ lý AI Sona"}
          aria-expanded={open}
          className={cn(
            "group fixed bottom-6 right-6 z-40 hidden items-center gap-2.5 rounded-full bg-tangerine p-1.5 pr-4 text-sm font-bold text-white shadow-pop ring-1 ring-white/15 transition-transform hover:-translate-y-0.5 2xl:flex",
          )}
        >
          {open ? (
            <span className="flex size-9 items-center justify-center rounded-full bg-white/10">
              <X className="size-5" />
            </span>
          ) : (
            <SonaAvatar pulse />
          )}
          <span>{open ? "Đóng" : "Thử nói với Sona"}</span>
        </button>
      )}

      {/* Panel */}
      {open && (
        <section
          role="dialog"
          aria-label="Trợ lý AI Sona"
          className={cn(
            "fixed z-50 flex flex-col overflow-hidden bg-card shadow-pop ring-1 ring-border",
            "inset-0 sm:inset-auto sm:bottom-24 sm:right-6 sm:h-[min(680px,calc(100vh-8rem))] sm:w-[420px] sm:rounded-3xl",
            "animate-in fade-in slide-in-from-bottom-4 duration-200",
          )}
        >
          <header className="bg-mesh relative shrink-0 overflow-hidden px-4 pb-3 pt-4 text-white">
            <div className="bg-dots absolute inset-0 opacity-30" aria-hidden />
            <div className="relative flex items-center gap-2 sm:gap-3">
              <SonaAvatar
                className="size-14 ring-2 ring-white/45"
                mood={mood}
                characters={user ? input.length : guest.characters}
              />
              <div className="min-w-0 flex-1">
                <p className="font-display font-extrabold leading-tight">
                  {mode === "mission" && mission ? `Sona · Thực chiến` : "Sona · Trợ lý AI"}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-white/85" role="status">
                  <span className="size-1.5 rounded-full bg-honey" />
                  {mode === "mission" && mission
                    ? mission.lessonTitle
                    : mood === "listening"
                      ? "Đang lắng nghe…"
                      : mood === "thinking"
                        ? "Đang suy nghĩ…"
                        : mood === "speaking"
                          ? "Đang trả lời…"
                          : "Luyện hội thoại và sửa câu"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setOpen(false);
                  openVoiceCall();
                }}
                className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1.5 text-xs font-extrabold text-white ring-1 ring-white/20 transition-colors hover:bg-white/25"
                title="Chuyển sang gọi thoại trực tiếp"
              >
                <Phone className="size-3 text-honey" /> Gọi
              </button>
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={reset}
                  className="rounded-full p-2 text-white/70 hover:bg-white/10 hover:text-white"
                  aria-label="Cuộc trò chuyện mới"
                  title="Cuộc trò chuyện mới"
                >
                  <RotateCcw className="size-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full p-2 text-white/70 hover:bg-white/10 hover:text-white"
                aria-label="Đóng"
              >
                <X className="size-5" />
              </button>
            </div>
            {user && (
              <div className="relative mt-3 grid grid-cols-4 gap-1 rounded-2xl bg-white/10 p-1 text-[11px] font-bold">
                {TAB_MODES.map((m) => {
                  const Icon = MODE_ICON[m.id];
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMode(m.id)}
                      className={cn(
                        "flex items-center justify-center gap-1 rounded-xl px-1.5 py-2 transition-colors",
                        mode === m.id
                          ? "bg-white text-navy shadow"
                          : "text-white/80 hover:bg-white/10",
                      )}
                    >
                      <Icon className="size-3.5 shrink-0" />
                      <span className="truncate">{m.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </header>

          {/* Active Lesson Mission Checklist Banner */}
          {mode === "mission" && mission && (
            <div className="border-b bg-primary-soft/75 px-4 py-2.5 text-xs">
              <p className="font-extrabold text-primary">🎯 Mục tiêu nhiệm vụ:</p>
              <ul className="mt-1 space-y-0.5 text-muted-foreground">
                {mission.checklist.map((item) => (
                  <li key={item} className="flex items-start gap-1.5">
                    <CheckCircle2 className="mt-0.5 size-3 shrink-0 text-primary" />
                    <span className="text-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {user && (mode === "ielts" || (mode === "mission" && mayNameBand(mission?.scenario))) && (
            <p className="border-b px-4 py-2 text-xs text-muted-foreground">{BAND_NOTE}</p>
          )}

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-background px-4 py-4">
            {!user ? (
              <div className="space-y-4">
                <div className="flex items-start gap-2.5 rounded-2xl bg-primary-soft/75 p-3.5">
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold text-foreground">
                      Cùng Sona gọi món bằng tiếng Anh nhé!
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Bạn có thể nói thử trong 10–15 giây và nhận góp ý phát âm mà không cần đăng
                      nhập.
                    </p>
                  </div>
                </div>
                <GuestSpeakingTrial
                  compact
                  onExpressionChange={setGuest}
                  initialScenario={GUEST_TRIAL_SCENARIOS[0]}
                />
                <div className="rounded-2xl border border-border bg-card p-4 text-center">
                  <p className="text-xs font-bold text-foreground">
                    Muốn chat hỏi đáp, nhập vai nhiều lượt và luyện IELTS không giới hạn?
                  </p>
                  <div className="mt-3 flex flex-col gap-2">
                    <Button asChild onClick={() => setOpen(false)}>
                      <Link to="/auth" search={{ mode: "signup" }}>
                        Tạo tài khoản miễn phí
                      </Link>
                    </Button>
                    <Button variant="ghost" size="sm" asChild>
                      <Link to="/auth" onClick={() => setOpen(false)}>
                        Đã có tài khoản? Đăng nhập
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            ) : messages.length === 0 ? (
              <div className="pt-2">
                <div className="flex items-start gap-2">
                  <SonaAvatar className="size-9" mood={mood} characters={input.length} />
                  <div className="rounded-2xl rounded-tl-sm bg-card px-3.5 py-2.5 text-sm shadow-card ring-1 ring-black/5">
                    {modeInfo.hint}
                  </div>
                </div>
                {modeInfo.starters.length > 0 && (
                  <>
                    <p className="mb-2 mt-5 text-xs font-bold text-muted-foreground">
                      {mode === "roleplay"
                        ? "Chọn tình huống"
                        : mode === "ielts"
                          ? "Chọn đề luyện nói"
                          : "Thử hỏi"}
                    </p>
                    <div className="grid gap-2">
                      {modeInfo.starters.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => void send(s)}
                          className="rounded-2xl border bg-card px-3.5 py-2.5 text-left text-sm font-semibold shadow-press transition-colors hover:border-primary/50 hover:bg-primary-soft"
                        >
                          {mode === "roleplay" ? `🎭 ${s}` : mode === "ielts" ? `🎓 ${s}` : s}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            ) : (
              messages.map((m, i) =>
                m.role === "user" ? (
                  <div key={i} className="flex justify-end">
                    <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-sm bg-primary px-3.5 py-2.5 text-sm text-primary-foreground">
                      {i === 0 && mode === "roleplay" ? `🎭 Tình huống: ${m.text}` : m.text}
                    </div>
                  </div>
                ) : (
                  <div key={i} className="flex items-start gap-2">
                    <SonaAvatar
                      className="size-9"
                      still={speaking !== i && i !== messages.length - 1}
                      mood={
                        speaking === i
                          ? "speaking"
                          : i === messages.length - 1 && speaking === null
                            ? mood
                            : "idle"
                      }
                      characters={input.length}
                    />
                    <div className="min-w-0 max-w-[88%] rounded-2xl rounded-tl-sm bg-card px-3.5 py-2.5 text-sm leading-relaxed shadow-card ring-1 ring-black/5">
                      {m.text ? (
                        <>
                          <Markdown text={m.text} />
                          {canSpeak() &&
                            speakableText(m.text) &&
                            !(busy && i === messages.length - 1) && (
                              <button
                                type="button"
                                onClick={() => readAloud(i, m.text)}
                                className="mt-2 inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-1 text-[11px] font-bold text-primary"
                              >
                                {speaking === i ? (
                                  <Square className="size-3 fill-current" />
                                ) : (
                                  <Volume2 className="size-3.5" />
                                )}
                                {speaking === i ? "Dừng" : "Nghe tiếng Anh"}
                              </button>
                            )}
                        </>
                      ) : (
                        <span className="flex gap-1 py-1" aria-label="Sona đang trả lời">
                          {[0, 1, 2].map((d) => (
                            <span
                              key={d}
                              className="size-2 animate-bounce rounded-full bg-primary/50"
                              style={{ animationDelay: `${d * 120}ms` }}
                            />
                          ))}
                        </span>
                      )}
                    </div>
                  </div>
                ),
              )
            )}
            {error && (
              <p className="rounded-2xl bg-destructive-soft px-3.5 py-2.5 text-sm text-destructive">
                {error}
              </p>
            )}
          </div>

          {user && (
            <form
              className="border-t bg-card p-3 pb-safe"
              onSubmit={(e) => {
                e.preventDefault();
                void send(input);
              }}
            >
              <div className="flex items-end gap-2 rounded-2xl border bg-background p-1.5 focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/15">
                {canListen() && (
                  <button
                    type="button"
                    onClick={() => void toggleMic()}
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-xl transition-colors",
                      listening
                        ? "animate-pulse bg-destructive text-white"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                    aria-label={listening ? "Dừng nghe" : "Nói để nhập"}
                    title={mode === "ask" ? "Nói tiếng Việt" : "Nói tiếng Anh"}
                  >
                    <Mic className="size-4" />
                  </button>
                )}
                <textarea
                  ref={inputRef}
                  rows={1}
                  value={input}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  maxLength={TUTOR_LIMITS.chars}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                      e.preventDefault();
                      void send(input);
                    }
                  }}
                  placeholder={listening ? "Đang nghe…" : modeInfo.placeholder}
                  className="max-h-28 min-h-9 flex-1 resize-none bg-transparent px-1 py-2 text-base outline-none sm:text-sm placeholder:text-muted-foreground"
                  aria-label="Tin nhắn cho Sona"
                />
                {busy ? (
                  <button
                    type="button"
                    onClick={() => abortRef.current?.abort()}
                    className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-navy text-white"
                    aria-label="Dừng trả lời"
                  >
                    <Loader2 className="size-4 animate-spin" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!input.trim()}
                    className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-opacity disabled:opacity-40"
                    aria-label="Gửi"
                  >
                    <ArrowUp className="size-4" />
                  </button>
                )}
              </div>
              <p className="mt-1.5 text-center text-[10px] text-muted-foreground">
                Sona dùng AI (Google Gemini) và có thể sai. Hãy kiểm tra lại thông tin quan trọng.
              </p>
            </form>
          )}
        </section>
      )}
    </>
  );
}
