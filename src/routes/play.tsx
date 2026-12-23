import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Flame,
  Gamepad2,
  Heart,
  Infinity as InfinityIcon,
  Keyboard,
  Loader2,
  Mic,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  Swords,
  Trophy,
  Undo2,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import { toast } from "sonner";

import { LiveMicBars, SpeakingScorecard } from "@/components/talk/SpeakingScorecard";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import {
  isSfxMuted,
  setSfxMuted,
  sfxBossCrit,
  sfxCorrect,
  sfxFever,
  sfxTick,
  sfxVictory,
  sfxWrong,
} from "@/lib/game-sfx";
import { evaluateGuestSpeaking, getGuestAiRemaining, markGuestAiUsed } from "@/lib/guest-trial";
import { canListen, listenOnce } from "@/lib/listen";
import { useRecordSession } from "@/lib/progress";
import {
  DAILY_WAVE_COUNT,
  MAX_HEARTS,
  RUSH_TOPICS,
  buildRushDeck,
  comboMultiplier,
  computeWavePoints,
  formatShareCard,
  isFeverCombo,
  readRushStats,
  saveRushStats,
  type RushMode,
  type RushStats,
  type RushTopic,
  type RushWave,
  type WaveLogEntry,
} from "@/lib/sona-rush";
import {
  PASS_SPEAKING_SCORE,
  buildLocalSpeakingEvaluation,
  type SpeakingEvaluation,
} from "@/lib/speaking-eval";
import { speak, stopSpeaking } from "@/lib/speech";
import { saigonToday } from "@/lib/srs";
import { cn } from "@/lib/utils";
import {
  canRecordWebAudio,
  evaluateSpeaking,
  startWebAudioCapture,
  unlockWebSpeech,
  type WebAudioCapture,
} from "@/lib/web-voice";

export const Route = createFileRoute("/play")({
  head: () => ({
    meta: [
      { title: "Sona Rush – Game phản xạ tiếng Anh · Sonevo" },
      {
        name: "description",
        content:
          "Chơi game phản xạ tiếng Anh miễn phí: săn bẫy Vietlish, nghe đối thoại tốc độ, ghép cụm và vượt Boss nói cùng AI Sona.",
      },
      { property: "og:title", content: "Sona Rush – Game phản xạ tiếng Anh · Sonevo" },
      {
        property: "og:description",
        content: "Thử thách 10 màn mỗi ngày (Daily Rush) và chế độ sinh tồn không cần tài khoản.",
      },
    ],
  }),
  component: PlayPage,
});

function PlayPage() {
  const { user } = useAuth();
  const recordSession = useRecordSession();
  const today = useMemo(() => saigonToday(), []);

  const [screen, setScreen] = useState<"lobby" | "playing" | "gameover">("lobby");
  const [mode, setMode] = useState<RushMode>("daily");
  const [topic, setTopic] = useState<RushTopic>("all");
  const [muted, setMuted] = useState(() => isSfxMuted());
  const [stats, setStats] = useState<RushStats>(() => readRushStats());

  const [deck, setDeck] = useState<RushWave[]>([]);
  const [waveIdx, setWaveIdx] = useState(0);
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [logs, setLogs] = useState<WaveLogEntry[]>([]);
  const [timeLeftMs, setTimeLeftMs] = useState(8000);
  const [waveResult, setWaveResult] = useState<{
    ok: boolean;
    points: number;
    note: string;
    heal?: boolean;
  } | null>(null);
  const [savedXp, setSavedXp] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  // Interactive per-wave UI state
  const [pickedOpt, setPickedOpt] = useState<string | null>(null);
  const [chosenChunks, setChosenChunks] = useState<number[]>([]);

  // Boss wave audio / AI state
  const [bossPhase, setBossPhase] = useState<"idle" | "recording" | "evaluating">("idle");
  const [bossLevel, setBossLevel] = useState(0);
  const [bossEval, setBossEval] = useState<SpeakingEvaluation | null>(null);
  const [bossAudioUrl, setBossAudioUrl] = useState<string | null>(null);
  const [bossError, setBossError] = useState<string | null>(null);
  const [bossTextMode, setBossTextMode] = useState(false);
  const [bossTyped, setBossTyped] = useState("");

  const captureRef = useRef<WebAudioCapture | null>(null);
  const speechStopRef = useRef<(() => void) | null>(null);
  const bossAudioUrlRef = useRef<string | null>(null);
  const lastTickSecRef = useRef<number>(-1);

  const currentWave = screen === "playing" ? deck[waveIdx] : undefined;

  const cleanupBossHardware = useCallback(() => {
    captureRef.current?.cancel();
    captureRef.current = null;
    speechStopRef.current?.();
    speechStopRef.current = null;
    stopSpeaking();
    setBossLevel(0);
  }, []);

  useEffect(() => {
    return () => {
      cleanupBossHardware();
      if (bossAudioUrlRef.current) {
        try {
          URL.revokeObjectURL(bossAudioUrlRef.current);
        } catch {
          /* ignore */
        }
      }
    };
  }, [cleanupBossHardware]);

  const finishGame = useCallback(
    (finalScore: number, finalMaxCombo: number, finalLogs: WaveLogEntry[], runMode: RushMode) => {
      cleanupBossHardware();
      setScreen("gameover");
      sfxVictory();
      const updated = saveRushStats({
        mode: runMode,
        today,
        score: finalScore,
        maxCombo: finalMaxCombo,
      });
      setStats(updated);

      const wins = finalLogs.filter((l) => l.outcome !== "miss").length;
      if (user && finalLogs.length > 0) {
        recordSession
          .mutateAsync({
            mode: "game",
            label:
              runMode === "daily"
                ? `Sona Rush Daily · ${today}`
                : `Sona Rush Sinh Tồn · ${RUSH_TOPICS.find((t) => t.id === topic)?.label ?? "Tổng hợp"}`,
            correct: wins,
            total: finalLogs.length,
            words: [],
          })
          .then((res) => setSavedXp(res.xp_gained))
          .catch(() => {
            /* non-fatal */
          });
      }
    },
    [cleanupBossHardware, recordSession, today, topic, user],
  );

  const resolveWave = useCallback(
    (ok: boolean, note: string, opts?: { isBoss?: boolean }) => {
      if (!currentWave || waveResult) return;
      const totalMs = currentWave.timeSec * 1000;
      const ratio = totalMs > 0 ? timeLeftMs / totalMs : 0;

      let nextScore = score;
      let nextCombo = combo;
      let nextMaxCombo = maxCombo;
      let nextHearts = hearts;
      let gained = 0;
      let heal = false;

      if (ok) {
        nextCombo = combo + 1;
        nextMaxCombo = Math.max(maxCombo, nextCombo);
        gained = computeWavePoints({
          kind: currentWave.kind,
          combo: nextCombo,
          remainingRatio: ratio,
        });
        nextScore = score + gained;
        if (opts?.isBoss) {
          if (hearts < MAX_HEARTS) {
            nextHearts = Math.min(MAX_HEARTS, hearts + 1);
            heal = true;
          }
          sfxBossCrit();
        } else if (isFeverCombo(nextCombo) && !isFeverCombo(combo)) {
          sfxFever();
        } else {
          sfxCorrect(nextCombo);
        }
      } else {
        nextCombo = 0;
        nextHearts = Math.max(0, hearts - 1);
        sfxWrong();
      }

      const entry: WaveLogEntry = {
        wave: currentWave,
        outcome: ok ? (opts?.isBoss ? "boss" : "win") : "miss",
        note,
      };
      const nextLogs = [...logs, entry];

      setScore(nextScore);
      setCombo(nextCombo);
      setMaxCombo(nextMaxCombo);
      setHearts(nextHearts);
      setLogs(nextLogs);
      setWaveResult({ ok, points: gained, note, heal });

      // Check immediate game over on 0 hearts
      if (nextHearts <= 0) {
        window.setTimeout(() => {
          finishGame(nextScore, nextMaxCombo, nextLogs, mode);
        }, 1250);
      }
    },
    [combo, currentWave, finishGame, hearts, logs, maxCombo, mode, score, timeLeftMs, waveResult],
  );

  const resetWaveUI = useCallback((nextWave?: RushWave) => {
    setPickedOpt(null);
    setChosenChunks([]);
    setWaveResult(null);
    setBossPhase("idle");
    setBossEval(null);
    setBossError(null);
    setBossTextMode(false);
    setBossTyped("");
    setTimeLeftMs((nextWave?.timeSec ?? 8) * 1000);
    lastTickSecRef.current = -1;
  }, []);

  // Auto-speak audio prompt when entering Reflex or Boss wave
  useEffect(() => {
    if (screen !== "playing" || !currentWave) return;
    if (currentWave.kind === "reflex" || currentWave.kind === "boss") {
      speak(currentWave.promptEn, 0.96, { alt: true });
    }
    return () => stopSpeaking();
  }, [screen, waveIdx, currentWave]);

  // Countdown loop for non-boss waves (Boss wave gives relaxed untimed speaking once recording starts)
  useEffect(() => {
    if (screen !== "playing" || !currentWave || waveResult) return;
    if (currentWave.kind === "boss") return; // Boss wave lets learner speak without panic cutoff

    const interval = window.setInterval(() => {
      setTimeLeftMs((prev) => {
        const next = Math.max(0, prev - 100);
        const sec = Math.ceil(next / 1000);
        if (sec <= 3 && sec > 0 && sec !== lastTickSecRef.current) {
          lastTickSecRef.current = sec;
          sfxTick();
        }
        return next;
      });
    }, 100);
    return () => window.clearInterval(interval);
  }, [screen, currentWave, waveResult]);

  // Handle timeout
  useEffect(() => {
    if (screen !== "playing" || !currentWave || waveResult || currentWave.kind === "boss") return;
    if (timeLeftMs <= 0) {
      const answerNote =
        currentWave.kind === "vietlish"
          ? `Hết giờ! Câu tự nhiên: "${currentWave.correctEn}" — ${currentWave.why}`
          : currentWave.kind === "reflex"
            ? `Hết giờ! Đáp án chuẩn: "${currentWave.answerEn}" (${currentWave.answerVi})`
            : `Hết giờ! Trật tự đúng: "${currentWave.en}"`;
      resolveWave(false, answerNote);
    }
  }, [timeLeftMs, screen, currentWave, waveResult, resolveWave]);

  const startRun = (selectedMode: RushMode, selectedTopic: RushTopic = topic) => {
    unlockWebSpeech();
    cleanupBossHardware();
    const newDeck = buildRushDeck({
      mode: selectedMode,
      topic: selectedTopic,
      dateSeed: selectedMode === "daily" ? today : `${Date.now()}`,
      count: selectedMode === "daily" ? DAILY_WAVE_COUNT : 25,
      isGuest: !user,
    });
    setMode(selectedMode);
    setTopic(selectedTopic);
    setDeck(newDeck);
    setWaveIdx(0);
    setHearts(MAX_HEARTS);
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setLogs([]);
    setSavedXp(null);
    setCopied(false);
    resetWaveUI(newDeck[0]);
    setScreen("playing");
  };

  const advanceWave = () => {
    if (hearts <= 0) return;
    const nextIdx = waveIdx + 1;
    if (mode === "daily" && nextIdx >= deck.length) {
      finishGame(score, maxCombo, logs, mode);
      return;
    }
    if (mode === "endless" && nextIdx >= deck.length) {
      // Append more endless waves dynamically
      const more = buildRushDeck({
        mode: "endless",
        topic,
        dateSeed: `${Date.now()}-${nextIdx}`,
        count: 15,
        isGuest: !user,
      });
      const extended = [...deck, ...more];
      setDeck(extended);
      setWaveIdx(nextIdx);
      resetWaveUI(extended[nextIdx]);
      return;
    }
    setWaveIdx(nextIdx);
    resetWaveUI(deck[nextIdx]);
  };

  /* ------------------------------------------------------------------ Boss wave speaking */

  const gradeBoss = async (payload: {
    audioBase64?: string;
    mimeType?: string;
    audioUrl?: string;
    text?: string;
  }) => {
    if (!currentWave || currentWave.kind !== "boss") return;
    setBossPhase("evaluating");
    setBossError(null);

    const finalizeBoss = (ev: SpeakingEvaluation, url?: string | null) => {
      if (bossAudioUrlRef.current && bossAudioUrlRef.current !== url) {
        try {
          URL.revokeObjectURL(bossAudioUrlRef.current);
        } catch {
          /* ignore */
        }
      }
      bossAudioUrlRef.current = url ?? null;
      setBossAudioUrl(url ?? null);
      setBossEval(ev);
      setBossPhase("idle");
      const ok = ev.overallScore >= PASS_SPEAKING_SCORE;
      resolveWave(
        ok,
        ok
          ? `CRIT HIT! Đạt ${ev.overallScore}/100 điểm — ${ev.summaryVi}`
          : `Đạt ${ev.overallScore}/100 (cần ≥ ${PASS_SPEAKING_SCORE}đ để hạ Boss) — ${ev.summaryVi}`,
        { isBoss: true },
      );
    };

    try {
      let ev: SpeakingEvaluation;
      if (user) {
        ev = await evaluateSpeaking({
          audioBase64: payload.audioBase64,
          mimeType: payload.mimeType,
          text: payload.text,
          targetEn: currentWave.targetEn,
          targetVi: currentWave.targetVi,
          ipa: currentWave.ipa,
          pronunciationTip: currentWave.pronunciationTip,
          vietlishWrong: currentWave.vietlishWrong,
          vietlishWhy: currentWave.vietlishWhy,
          partnerPromptEn: currentWave.promptEn,
          level: currentWave.level,
          practiceStyle: "shadow",
        });
      } else if (currentWave.guestTrialId && getGuestAiRemaining() > 0) {
        ev = await evaluateGuestSpeaking({
          trialId: currentWave.guestTrialId,
          audioBase64: payload.audioBase64,
          mimeType: payload.mimeType,
          text: payload.text,
        });
        if (!ev.silent) markGuestAiUsed();
      } else {
        const { evaluation: local } = buildLocalSpeakingEvaluation(
          payload.text ?? "",
          currentWave.targetEn,
          {
            ipa: currentWave.ipa,
            pronunciationTip: currentWave.pronunciationTip,
            mode: payload.text ? "text" : "audio",
          },
        );
        ev = local;
      }

      if (ev.silent) {
        if (payload.audioUrl) {
          try {
            URL.revokeObjectURL(payload.audioUrl);
          } catch {
            /* ignore */
          }
        }
        setBossError("Chưa nghe rõ giọng bạn — bấm micro nói lại rõ hơn nhé!");
        setBossPhase("idle");
        return;
      }
      finalizeBoss(ev, payload.audioUrl ?? null);
    } catch {
      if (payload.text) {
        const { evaluation: local } = buildLocalSpeakingEvaluation(
          payload.text,
          currentWave.targetEn,
          {
            ipa: currentWave.ipa,
            pronunciationTip: currentWave.pronunciationTip,
            mode: "text",
          },
        );
        finalizeBoss(local, null);
        return;
      }
      setBossError("Không kết nối được AI lúc này. Bạn thử nói lại hoặc chuyển sang gõ câu nhé!");
      setBossPhase("idle");
    }
  };

  const stopBossMic = async () => {
    const cap = captureRef.current;
    if (!cap) return;
    captureRef.current = null;
    setBossLevel(0);
    setBossPhase("evaluating");
    try {
      const audio = await cap.stop();
      await gradeBoss({
        audioBase64: audio.base64,
        mimeType: audio.mimeType,
        audioUrl: audio.audioUrl,
      });
    } catch (e) {
      setBossError(e instanceof Error ? e.message : "Chưa thu được âm thanh, thử lại nhé.");
      setBossPhase("idle");
    }
  };

  const toggleBossMic = async () => {
    if (!currentWave || currentWave.kind !== "boss" || bossPhase === "evaluating") return;
    if (bossPhase === "recording") {
      if (captureRef.current) void stopBossMic();
      else speechStopRef.current?.();
      return;
    }
    unlockWebSpeech();
    stopSpeaking();
    setBossError(null);

    const canUseCloudAi =
      Boolean(user) || (Boolean(currentWave.guestTrialId) && getGuestAiRemaining() > 0);
    if (canRecordWebAudio() && canUseCloudAi) {
      try {
        const cap = await startWebAudioCapture({
          createPlaybackUrl: true,
          onLevel: (lvl, ms) => {
            setBossLevel(lvl);
            if (ms >= 15_000 && captureRef.current === cap) void stopBossMic();
          },
          onAutoStop: () => void stopBossMic(),
        });
        captureRef.current = cap;
        setBossPhase("recording");
        return;
      } catch (e) {
        setBossError(e instanceof Error ? e.message : "Không mở được micro trên thiết bị này.");
        return;
      }
    }

    if (canListen()) {
      setBossPhase("recording");
      const req = listenOnce("en-US");
      speechStopRef.current = req.stop;
      try {
        const alts = await req.promise;
        await gradeBoss({ text: alts[0] ?? "" });
      } catch {
        setBossError("Không nhận diện được giọng nói. Hãy thử lại hoặc chuyển sang gõ câu.");
        setBossPhase("idle");
      } finally {
        speechStopRef.current = null;
      }
      return;
    }

    setBossTextMode(true);
    setBossError("Thiết bị chưa hỗ trợ micro — hãy gõ câu trả lời để đánh Boss nhé!");
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setSfxMuted(next);
  };

  const copyShare = async () => {
    const text = formatShareCard({
      mode,
      dateLabel: today,
      score,
      maxCombo,
      logs,
    });
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("Đã sao chép thẻ thành tích Sona Rush!");
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error("Không sao chép tự động được trên trình duyệt này.");
    }
  };

  /* ------------------------------------------------------------------ VIEW 1: LOBBY */
  if (screen === "lobby") {
    const dailyDoneToday = stats.dailyCompletedDate === today;
    return (
      <div className="space-y-6">
        <div className="bg-mesh relative overflow-hidden rounded-3xl p-6 text-white shadow-pop ring-1 ring-white/10 sm:p-8">
          <div className="bg-dots absolute inset-0 opacity-30" aria-hidden />
          <div className="relative">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-extrabold text-[#A3E635]">
                <Gamepad2 className="size-3.5" /> Game phản xạ tiếng Anh · Chơi ngay miễn phí
              </span>
              <button
                type="button"
                onClick={toggleMute}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white/85 hover:bg-white/20"
              >
                {muted ? <VolumeX className="size-3.5" /> : <Volume2 className="size-3.5" />}
                {muted ? "Âm thanh: Tắt" : "Âm thanh: Bật"}
              </button>
            </div>
            <h1 className="mt-3 font-display text-3xl font-black tracking-tight sm:text-4xl">
              Sona Rush · Phản Xạ Sinh Tồn
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
              Đánh bay thói quen dịch thầm trong 8 giây mỗi màn: săn bẫy Vietlish, bắt nhịp hội
              thoại, ghép cụm tốc độ và <b>nói thật cùng AI Sona ở Boss Wave</b> để hồi tim!
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold">
              <span className="rounded-full bg-white/12 px-3 py-1">❤️ 3 trái tim</span>
              <span className="rounded-full bg-white/12 px-3 py-1">🔥 Combo tối đa x5 FEVER</span>
              <span className="rounded-full bg-white/12 px-3 py-1">🎙️ Boss Wave nói thật</span>
            </div>
          </div>
        </div>

        {/* Mode Cards: Daily Rush vs Endless Survival */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col justify-between rounded-3xl border-2 border-primary/35 bg-card p-5 shadow-card">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-extrabold text-primary">
                  <Calendar className="size-3.5" /> Thử thách hôm nay · {today}
                </span>
                {dailyDoneToday && (
                  <span className="rounded-full bg-success-soft px-2.5 py-0.5 text-[11px] font-extrabold text-success">
                    Đã hoàn thành · {stats.dailyBestScore?.toLocaleString("vi-VN")}đ
                  </span>
                )}
              </div>
              <h2 className="mt-3 font-display text-2xl font-black text-foreground">
                Daily Rush (10 màn)
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                Bộ 10 màn giống nhau cho toàn bộ người học hôm nay, kết thúc bằng 1 Boss Wave nói
                thật và xuất thẻ thành tích để khoe bạn bè!
              </p>
            </div>
            <Button size="xl" className="mt-5 w-full" onClick={() => startRun("daily", "all")}>
              <Zap className="size-4 fill-current" />{" "}
              {dailyDoneToday ? "Chơi lại Daily Rush" : "Chơi Daily Rush ngay"}
            </Button>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-border bg-card p-5 shadow-card">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-xs font-extrabold text-accent">
                  <InfinityIcon className="size-3.5" /> Sinh tồn tăng tốc
                </span>
                {stats.bestEndlessScore > 0 && (
                  <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-extrabold text-foreground">
                    Kỷ lục: {stats.bestEndlessScore.toLocaleString("vi-VN")}đ
                  </span>
                )}
              </div>
              <h2 className="mt-3 font-display text-2xl font-black text-foreground">
                Sinh Tồn Vô Tận
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                Chọn chủ đề yêu thích, tốc độ tăng dần theo từng mốc và gặp Boss nói mỗi 5 màn.
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {RUSH_TOPICS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTopic(t.id)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-bold transition-colors",
                      topic === t.id
                        ? "border-primary bg-primary text-white"
                        : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground",
                    )}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
            <Button
              size="xl"
              variant="outline"
              className="mt-5 w-full font-extrabold"
              onClick={() => startRun("endless", topic)}
            >
              Bắt đầu Sinh Tồn <ArrowRight className="size-4" />
            </Button>
          </div>
        </div>

        {/* Mini Rules Strip */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            {
              icon: AlertTriangle,
              title: "Săn bẫy Vietlish",
              desc: "Phân biệt câu bản xứ vs dịch thẳng",
            },
            { icon: Volume2, title: "Phản xạ hội thoại", desc: "Nghe câu thật, đáp đúng ngữ cảnh" },
            { icon: Zap, title: "Ghép cụm tốc độ", desc: "Xếp chunks tự nhiên trong vài giây" },
            { icon: Swords, title: "Boss Wave nói AI", desc: "Đạt ≥ 70đ để hạ Boss & hồi 1 tim" },
          ].map((item) => (
            <div key={item.title} className="rounded-2xl border border-border bg-card p-3.5">
              <item.icon className="size-4 text-primary" />
              <p className="mt-2 text-xs font-extrabold text-foreground">{item.title}</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------ VIEW 3: GAME OVER / VICTORY */
  if (screen === "gameover") {
    const wins = logs.filter((l) => l.outcome !== "miss").length;
    const missedLogs = logs.filter((l) => l.outcome === "miss");
    const clearedDaily = mode === "daily" && hearts > 0 && logs.length >= DAILY_WAVE_COUNT;
    return (
      <div className="animate-pop space-y-5">
        <div className="bg-mesh relative overflow-hidden rounded-3xl p-6 text-center text-white shadow-pop sm:p-8">
          <div className="bg-dots absolute inset-0 opacity-30" aria-hidden />
          <div className="relative">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-extrabold text-[#A3E635]">
              <Trophy className="size-3.5" />{" "}
              {clearedDaily ? "Hoàn thành Daily Rush hôm nay!" : "Kết thúc lượt chơi"}
            </span>
            <p className="mt-3 font-display text-5xl font-black tabular-nums">
              {score.toLocaleString("vi-VN")}
            </p>
            <p className="mt-1 text-sm font-semibold text-white/80">
              Đúng {wins}/{logs.length} màn · Combo tối đa x{Math.max(1, maxCombo)}
              {savedXp !== null ? ` · +${savedXp} XP đã lưu` : ""}
            </p>
            <div
              className="mt-4 flex flex-wrap justify-center gap-1 text-xl"
              aria-label="Lịch sử từng màn"
            >
              {logs.map((l, i) => (
                <span key={i} title={`Màn ${i + 1}`}>
                  {l.outcome === "boss" ? "👑" : l.outcome === "win" ? "🟩" : "🟥"}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          <Button size="lg" onClick={() => void copyShare()}>
            {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
            {copied ? "Đã sao chép thẻ thành tích" : "Sao chép thẻ khoe thành tích"}
          </Button>
          <Button size="lg" variant="outline" onClick={() => startRun(mode, topic)}>
            <RotateCcw className="size-4" /> Chơi ván mới
          </Button>
        </div>

        {!user && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-primary/25 bg-primary-soft/75 p-4">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-extrabold text-foreground">
                Lưu kỷ lục {score.toLocaleString("vi-VN")} điểm &amp; nhận XP mỗi ngày
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Tạo tài khoản miễn phí (Email hoặc Google) để đồng bộ chuỗi ngày học và mở Boss AI
                không giới hạn.
              </p>
            </div>
            <Button asChild size="default">
              <Link to="/auth" search={{ mode: "signup", redirect: "/play" }}>
                Lưu thành tích ngay
              </Link>
            </Button>
          </div>
        )}

        {missedLogs.length > 0 && (
          <div className="rounded-3xl border border-border bg-card p-5 shadow-card">
            <p className="text-sm font-extrabold text-foreground">
              Ôn nhanh {missedLogs.length} điểm vừa lỡ để ván sau phá kỷ lục
            </p>
            <ul className="mt-3 space-y-2.5">
              {missedLogs.map((entry, idx) => (
                <li
                  key={idx}
                  className="rounded-2xl border border-border/80 bg-background/80 p-3 text-xs leading-relaxed"
                >
                  <p className="font-bold text-foreground">{entry.note}</p>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex justify-center">
          <Button variant="ghost" onClick={() => setScreen("lobby")}>
            ← Về sảnh chọn chế độ
          </Button>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------ VIEW 2: ACTIVE ARENA */
  const wave = currentWave!;
  const fever = isFeverCombo(combo);
  const mult = comboMultiplier(combo);
  const timerPct =
    wave.kind === "boss"
      ? 100
      : Math.max(0, Math.min(100, (timeLeftMs / (wave.timeSec * 1000)) * 100));
  const timerSecLeft = Math.ceil(timeLeftMs / 1000);

  return (
    <div className="space-y-4">
      {/* Arcade HUD */}
      <div
        className={cn(
          "flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 shadow-xs transition-colors",
          fever ? "border-accent bg-accent-soft" : "border-border bg-card",
        )}
      >
        <div className="flex items-center gap-1" aria-label={`Còn ${hearts} tim`}>
          {Array.from({ length: MAX_HEARTS }).map((_, i) => (
            <Heart
              key={i}
              className={cn(
                "size-5 transition-all",
                i < hearts ? "fill-destructive text-destructive" : "text-border",
              )}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-extrabold tabular-nums text-foreground">
            Màn {waveIdx + 1}
            {mode === "daily" ? `/${deck.length}` : ""}
          </span>
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold tabular-nums",
              fever ? "bg-accent text-white" : "bg-primary-soft text-primary",
            )}
          >
            <Flame className="size-3.5" /> {fever ? `FEVER x${mult}` : `x${mult}`}
          </span>
          <span className="font-display text-base font-black tabular-nums text-foreground">
            {score.toLocaleString("vi-VN")}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? "Bật âm thanh" : "Tắt âm thanh"}
            className="rounded-full p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
          </button>
          <button
            type="button"
            onClick={() => {
              cleanupBossHardware();
              setScreen("lobby");
            }}
            className="rounded-full px-2 py-1 text-xs font-bold text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            Thoát
          </button>
        </div>
      </div>

      {/* Countdown Bar */}
      {wave.kind !== "boss" && (
        <div className="flex items-center gap-2.5">
          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-secondary">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-100",
                timerPct > 40 ? "bg-primary" : timerPct > 20 ? "bg-accent" : "bg-destructive",
              )}
              style={{ width: `${timerPct}%` }}
            />
          </div>
          <span
            className={cn(
              "w-8 text-right font-mono text-xs font-extrabold tabular-nums",
              timerSecLeft <= 3 ? "text-destructive" : "text-muted-foreground",
            )}
          >
            {timerSecLeft}s
          </span>
        </div>
      )}

      {/* WAVE TYPE 1: VIETLISH TRAP DUEL */}
      {wave.kind === "vietlish" && (
        <div className="animate-pop space-y-3.5 rounded-3xl border bg-card p-5 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-destructive-soft px-3 py-1 text-xs font-extrabold text-destructive">
              <AlertTriangle className="size-3.5" /> Săn bẫy Vietlish · {wave.level}
            </span>
            <span className="text-xs font-semibold text-muted-foreground">{wave.lessonTitle}</span>
          </div>
          <p className="text-center text-xs font-bold text-muted-foreground">
            Chọn nhanh cách nói chuẩn bản xứ cho:
          </p>
          <p className="text-center font-display text-xl font-black text-foreground sm:text-2xl">
            “{wave.vi}”
          </p>
          <div className="grid gap-2.5 pt-1">
            {wave.options.map((opt) => {
              const answered = waveResult !== null;
              const isRight = opt === wave.correctEn;
              const isWrong = pickedOpt === opt && !isRight;
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={answered}
                  onClick={() => {
                    setPickedOpt(opt);
                    if (isRight) speak(wave.correctEn, 0.96);
                    resolveWave(
                      isRight,
                      isRight
                        ? `Chuẩn bản xứ! Tránh "${wave.wrongEn}" — ${wave.why}`
                        : `Đó là bẫy Vietlish! Câu đúng: "${wave.correctEn}" — ${wave.why}`,
                    );
                  }}
                  className={cn(
                    "min-h-14 rounded-2xl border-2 px-4 py-3.5 text-left text-base font-bold transition-all",
                    !answered &&
                      "border-border bg-background hover:border-primary hover:bg-primary-soft/60",
                    answered && isRight && "border-success bg-success-soft text-foreground",
                    answered &&
                      isWrong &&
                      "animate-shake border-destructive bg-destructive-soft text-foreground",
                    answered && !isRight && !isWrong && "border-border opacity-55",
                  )}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* WAVE TYPE 2: AUDIO DIALOGUE REFLEX */}
      {wave.kind === "reflex" && (
        <div className="animate-pop space-y-3.5 rounded-3xl border bg-card p-5 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-3 py-1 text-xs font-extrabold text-primary">
              <Volume2 className="size-3.5" /> Phản xạ hội thoại · {wave.level}
            </span>
            <button
              type="button"
              onClick={() => speak(wave.promptEn, 0.95, { alt: true })}
              className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs font-bold text-primary hover:bg-primary-soft"
            >
              <Volume2 className="size-3.5" /> Nghe lại
            </button>
          </div>

          <div className="rounded-2xl bg-background p-4">
            <p className="text-xs font-bold text-muted-foreground">{wave.who} nói:</p>
            <p lang="en" className="mt-1 text-lg font-extrabold text-foreground">
              “{wave.promptEn}”
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">{wave.promptVi}</p>
          </div>

          <div className="grid gap-2">
            {wave.options.map((opt) => {
              const answered = waveResult !== null;
              const isRight = opt === wave.answerEn;
              const isWrong = pickedOpt === opt && !isRight;
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={answered}
                  onClick={() => {
                    setPickedOpt(opt);
                    if (isRight) speak(wave.answerEn, 0.96);
                    const why = wave.whyWrongByOption[opt];
                    resolveWave(
                      isRight,
                      isRight
                        ? `Phản xạ chuẩn! "${wave.answerEn}" (${wave.answerVi})`
                        : `${why ? `${why} · ` : ""}Câu tự nhiên: "${wave.answerEn}"`,
                    );
                  }}
                  className={cn(
                    "min-h-13 rounded-2xl border-2 px-4 py-3 text-left text-sm font-bold transition-all sm:text-base",
                    !answered &&
                      "border-border bg-background hover:border-primary hover:bg-primary-soft/60",
                    answered && isRight && "border-success bg-success-soft text-foreground",
                    answered &&
                      isWrong &&
                      "animate-shake border-destructive bg-destructive-soft text-foreground",
                    answered && !isRight && !isWrong && "border-border opacity-55",
                  )}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* WAVE TYPE 3: CHUNK BLITZ */}
      {wave.kind === "chunks" && (
        <div className="animate-pop space-y-3.5 rounded-3xl border bg-card p-5 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-3 py-1 text-xs font-extrabold text-accent">
              <Zap className="size-3.5" /> Ghép cụm tốc độ · {wave.level}
            </span>
            <span className="text-xs font-semibold text-muted-foreground">{wave.lessonTitle}</span>
          </div>
          <p className="font-display text-lg font-extrabold text-foreground">“{wave.vi}”</p>

          <div
            className={cn(
              "flex min-h-18 flex-wrap content-start gap-2 rounded-2xl border-2 border-dashed p-3",
              waveResult?.ok === true && "border-success bg-success-soft",
              waveResult?.ok === false && "border-destructive bg-destructive-soft",
            )}
          >
            {chosenChunks.length === 0 && (
              <span className="text-xs text-muted-foreground">
                Bấm liên tiếp các cụm bên dưới theo đúng thứ tự tự nhiên…
              </span>
            )}
            {chosenChunks.map((idx) => (
              <button
                key={idx}
                type="button"
                disabled={waveResult !== null}
                onClick={() => setChosenChunks((prev) => prev.filter((c) => c !== idx))}
                className="rounded-xl border-2 border-primary/40 bg-primary-soft px-3 py-1.5 text-sm font-extrabold text-foreground"
              >
                {wave.chunks[idx]}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {wave.scrambledOrder
              .filter((idx) => !chosenChunks.includes(idx))
              .map((idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={waveResult !== null}
                  onClick={() => {
                    const next = [...chosenChunks, idx];
                    setChosenChunks(next);
                    if (next.length === wave.chunks.length) {
                      const assembled = next.map((k) => wave.chunks[k]).join(" ");
                      const ok = assembled === wave.chunks.join(" ");
                      speak(wave.en, 0.96);
                      resolveWave(
                        ok,
                        ok
                          ? `Ghép cực mượt! "${wave.en}"`
                          : `Chưa đúng thứ tự — câu chuẩn: "${wave.en}"`,
                      );
                    }
                  }}
                  className="rounded-xl border-2 border-border bg-background px-3.5 py-2 text-sm font-bold text-foreground shadow-press hover:border-primary/60 hover:bg-primary-soft/60"
                >
                  {wave.chunks[idx]}
                </button>
              ))}
          </div>

          {waveResult === null && chosenChunks.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setChosenChunks((prev) => prev.slice(0, -1))}
            >
              <Undo2 className="size-3.5" /> Hoàn tác cụm vừa chọn
            </Button>
          )}
        </div>
      )}

      {/* WAVE TYPE 4: BOSS WAVE — SPEAK TO CRIT */}
      {wave.kind === "boss" && (
        <div className="animate-pop space-y-4">
          <div className="bg-mesh relative overflow-hidden rounded-3xl p-5 text-white shadow-pop ring-1 ring-white/15">
            <div className="bg-dots absolute inset-0 opacity-30" aria-hidden />
            <div className="relative space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-extrabold text-white">
                  <Swords className="size-3.5" /> BOSS WAVE · Đạt ≥ 70đ để hồi 1 ❤️ &amp; thưởng x3
                </span>
                <button
                  type="button"
                  onClick={() => speak(wave.promptEn, 0.95, { alt: true })}
                  className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-xs font-bold text-white hover:bg-white/25"
                >
                  <Volume2 className="size-3.5" /> Nghe Boss
                </button>
              </div>
              <div className="rounded-2xl bg-white/10 p-3.5">
                <p className="text-[11px] font-bold text-white/75">{wave.who} thách thức bạn:</p>
                <p lang="en" className="mt-0.5 text-base font-extrabold">
                  “{wave.promptEn}”
                </p>
                <p className="mt-0.5 text-xs text-white/75">{wave.promptVi}</p>
              </div>
              <div className="rounded-2xl bg-white/95 p-4 text-center text-[#102347]">
                <p className="text-xs font-bold text-[#546681]">Nói câu này để hạ Boss:</p>
                <p lang="en" className="mt-1 font-display text-xl font-black text-[#1859e8]">
                  {wave.targetEn}
                </p>
                {wave.ipa && <p className="mt-0.5 font-mono text-xs text-[#354e70]">{wave.ipa}</p>}
                <p className="mt-1 text-xs text-[#546681]">{wave.targetVi}</p>

                {!waveResult && (
                  <div className="mt-3.5">
                    {!bossTextMode ? (
                      <div className="flex flex-col items-center gap-2">
                        <LiveMicBars level={bossLevel} active={bossPhase === "recording"} />
                        <button
                          type="button"
                          disabled={bossPhase === "evaluating"}
                          onClick={() => void toggleBossMic()}
                          className={cn(
                            "inline-flex h-14 min-w-52 items-center justify-center gap-2 rounded-full px-6 text-sm font-extrabold text-white shadow-pop transition-all active:scale-95",
                            bossPhase === "recording"
                              ? "bg-destructive ring-4 ring-destructive/25"
                              : "bg-brand",
                          )}
                        >
                          {bossPhase === "evaluating" ? (
                            <>
                              <Loader2 className="size-4 animate-spin" /> AI đang chấm đòn đánh…
                            </>
                          ) : bossPhase === "recording" ? (
                            <>
                              <Square className="size-3.5 fill-current" /> Dừng &amp; Tung đòn!
                            </>
                          ) : (
                            <>
                              <Mic className="size-4" /> Bấm micro nói hạ Boss
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setBossTextMode(true)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#1859e8] hover:underline"
                        >
                          <Keyboard className="size-3.5" /> Không tiện bật mic? Gõ nhanh hạ Boss
                        </button>
                      </div>
                    ) : (
                      <form
                        className="mx-auto max-w-md space-y-2 text-left"
                        onSubmit={(e) => {
                          e.preventDefault();
                          const trimmed = bossTyped.trim();
                          if (!trimmed || bossPhase === "evaluating") return;
                          void gradeBoss({ text: trimmed });
                        }}
                      >
                        <div className="flex gap-2">
                          <input
                            value={bossTyped}
                            onChange={(e) => setBossTyped(e.target.value)}
                            placeholder="Gõ câu trả lời tiếng Anh…"
                            disabled={bossPhase === "evaluating"}
                            className="h-11 min-w-0 flex-1 rounded-xl border border-input bg-white px-3 text-sm font-semibold text-[#102347] outline-none focus:ring-2 focus:ring-[#1859e8]"
                          />
                          <Button
                            type="submit"
                            disabled={!bossTyped.trim() || bossPhase === "evaluating"}
                          >
                            {bossPhase === "evaluating" ? (
                              <Loader2 className="size-4 animate-spin" />
                            ) : (
                              <Send className="size-4" />
                            )}
                            Đánh Boss
                          </Button>
                        </div>
                        <button
                          type="button"
                          onClick={() => setBossTextMode(false)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#1859e8] hover:underline"
                        >
                          <Mic className="size-3.5" /> Quay lại nói bằng micro
                        </button>
                      </form>
                    )}
                    {bossError && (
                      <p className="mt-2.5 rounded-xl bg-destructive-soft p-2 text-xs font-semibold text-destructive">
                        {bossError}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {bossEval && (
            <SpeakingScorecard
              evaluation={bossEval}
              targetEn={wave.targetEn}
              userAudioUrl={bossAudioUrl}
              compact
            />
          )}
        </div>
      )}

      {/* Wave Result Toast + Next Button */}
      {waveResult && (
        <div
          className={cn(
            "animate-pop rounded-2xl border-2 p-4",
            waveResult.ok
              ? "border-success bg-success-soft text-foreground"
              : "border-destructive bg-destructive-soft text-foreground",
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-sm font-extrabold">
              {waveResult.ok ? (
                <CheckCircle2 className="size-4 text-success" />
              ) : (
                <AlertTriangle className="size-4 text-destructive" />
              )}
              {waveResult.ok
                ? `+${waveResult.points} điểm${waveResult.heal ? " · +1 ❤️ Hồi tim!" : ""}`
                : "Mất 1 ❤️"}
            </p>
            {hearts > 0 && (
              <Button size="default" onClick={advanceWave}>
                {mode === "daily" && waveIdx + 1 >= deck.length ? (
                  <>
                    <Sparkles className="size-4" /> Xem kết quả Daily Rush
                  </>
                ) : (
                  <>
                    Màn tiếp theo <ArrowRight className="size-4" />
                  </>
                )}
              </Button>
            )}
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-foreground/90">{waveResult.note}</p>
        </div>
      )}
    </div>
  );
}
