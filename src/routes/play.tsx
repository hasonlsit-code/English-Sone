import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Flame,
  Gamepad2,
  Heart,
  Infinity as InfinityIcon,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Shield,
  ShieldCheck,
  Snowflake,
  Swords,
  Trophy,
  Volume2,
  VolumeX,
  Zap,
  AlertTriangle,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

import { sonaSpeechEvents, type SonaMood } from "@/lib/sona-expression";
import { SonaBotMascot } from "@/components/chat/SonaBotMascot";
import { RushFxCanvas, type RushFxHandle } from "@/components/game/RushFxCanvas";
import { BossDuelArena } from "@/components/game/rush/BossDuelArena";
import { ChunkMagnetArena } from "@/components/game/rush/ChunkMagnetArena";
import { ReflexSignalArena } from "@/components/game/rush/ReflexSignalArena";
import { RushSidePanel } from "@/components/game/rush/RushSidePanel";
import { VietlishLaneArena } from "@/components/game/rush/VietlishLaneArena";
import { useRushTimer } from "@/components/game/rush/useRushTimer";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import {
  isSfxMuted,
  setSfxMuted,
  sfxBossCrit,
  sfxChunkBounce,
  sfxChunkSnap,
  sfxCorrect,
  sfxFever,
  sfxLaser,
  sfxSwipe,
  sfxTick,
  sfxVictory,
  sfxWrong,
} from "@/lib/game-sfx";
import { evaluateGuestSpeaking, getGuestAiRemaining, markGuestAiUsed } from "@/lib/guest-trial";
import { canListen, listenOnce } from "@/lib/listen";
import { useRecordSession } from "@/lib/progress";
import {
  CHUNK_WRONG_PENALTY_MS,
  DAILY_WAVE_COUNT,
  FREEZE_BONUS_MS,
  MAX_HEARTS,
  RUSH_PACES,
  RUSH_PACE_ORDER,
  RUSH_TOPICS,
  buildRushDeck,
  comboMultiplier,
  computeWavePoints,
  formatShareCard,
  isFastResponse,
  isFeverCombo,
  readRushPace,
  readRushStats,
  saveRushPace,
  saveRushStats,
  waveTimeMs,
  type RushMode,
  type RushPace,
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

const VALID_TOPICS = new Set<string>(RUSH_TOPICS.map((t) => t.id));

export const Route = createFileRoute("/play")({
  validateSearch: (s: Record<string, unknown>): { topic?: RushTopic } => {
    if (typeof s["topic"] === "string" && VALID_TOPICS.has(s["topic"])) {
      return { topic: s["topic"] as RushTopic };
    }
    return {};
  },
  head: () => ({
    meta: [
      { title: "Sona Rush – Game phản xạ tiếng Anh · Sonevo" },
      {
        name: "description",
        content:
          "Chơi game phản xạ tiếng Anh tương tác: kéo gạt triệt bẫy Vietlish, bắt sóng hội thoại, nạp năng lượng cụm từ và đấu Boss HP bằng giọng nói cùng AI Sona.",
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

interface FloatingCallout {
  id: number;
  text: string;
  xPct: number;
  yPct: number;
  tone: "win" | "crit" | "miss" | "heal";
}

function PlayPage() {
  const { user } = useAuth();
  const search = Route.useSearch();
  const recordSession = useRecordSession();
  const today = useMemo(() => saigonToday(), []);

  const initialTopic: RushTopic = search.topic ?? "all";
  const [screen, setScreen] = useState<"lobby" | "playing" | "gameover">("lobby");
  const [mode, setMode] = useState<RushMode>(initialTopic !== "all" ? "endless" : "daily");
  const [pace, setPace] = useState<RushPace>("standard");
  const [topic, setTopic] = useState<RushTopic>(initialTopic);
  const [muted, setMuted] = useState(false);
  const [stats, setStats] = useState<RushStats>({
    bestEndlessScore: 0,
    bestCombo: 0,
    gamesPlayed: 0,
  });

  useEffect(() => {
    setPace(readRushPace());
    setMuted(isSfxMuted());
    setStats(readRushStats());
  }, []);

  const [deck, setDeck] = useState<RushWave[]>([]);
  const [waveIdx, setWaveIdx] = useState(0);
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [logs, setLogs] = useState<WaveLogEntry[]>([]);
  const [paused, setPaused] = useState(false);
  const [freezeCharges, setFreezeCharges] = useState(1);
  const [freezeFlash, setFreezeFlash] = useState(false);
  const [feverShield, setFeverShield] = useState(false);
  const [waveResult, setWaveResult] = useState<{
    ok: boolean;
    points: number;
    note: string;
    heal?: boolean;
    fast?: boolean;
    shieldSaved?: boolean;
  } | null>(null);
  const [savedXp, setSavedXp] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  // Kinetic FX & mascot reaction state
  const [arenaShake, setArenaShake] = useState(false);
  const [damageFlash, setDamageFlash] = useState(false);
  const [sonaCallout, setSonaCallout] = useState("Sẵn sàng bật phản xạ!");
  const [callouts, setCallouts] = useState<FloatingCallout[]>([]);
  const [partnerSpeaking, setPartnerSpeaking] = useState(false);

  // Interactive per-wave UI state
  const [pickedOpt, setPickedOpt] = useState<string | null>(null);
  const [vietlishLane, setVietlishLane] = useState<0 | 1>(0);
  const [reflexLane, setReflexLane] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [chosenChunks, setChosenChunks] = useState<number[]>([]);
  const [bouncedChunk, setBouncedChunk] = useState<number | null>(null);

  // Boss wave audio / HP battle state
  const [bossPhase, setBossPhase] = useState<"idle" | "recording" | "evaluating">("idle");
  const [bossLevel, setBossLevel] = useState(0);
  const [bossHp, setBossHp] = useState(100);
  const [bossHitAnim, setBossHitAnim] = useState(false);
  const [bossEval, setBossEval] = useState<SpeakingEvaluation | null>(null);
  const [bossAudioUrl, setBossAudioUrl] = useState<string | null>(null);
  const [bossError, setBossError] = useState<string | null>(null);
  const [bossTextMode, setBossTextMode] = useState(false);
  const [bossTyped, setBossTyped] = useState("");
  const [bossFocused, setBossFocused] = useState(false);

  const fxRef = useRef<RushFxHandle | null>(null);
  const captureRef = useRef<WebAudioCapture | null>(null);
  const speechStopRef = useRef<(() => void) | null>(null);
  const bossAudioUrlRef = useRef<string | null>(null);
  const dragStartRef = useRef<number | null>(null);
  const calloutIdRef = useRef(0);
  const timeSnapshotRef = useRef({ timeLeftMs: 12000, totalMs: 12000, elapsedMs: 0 });

  const currentWave = screen === "playing" ? deck[waveIdx] : undefined;

  const spawnCallout = useCallback(
    (text: string, xPct: number, yPct: number, tone: FloatingCallout["tone"]) => {
      const id = ++calloutIdRef.current;
      setCallouts((prev) => [...prev.slice(-4), { id, text, xPct, yPct, tone }]);
      window.setTimeout(() => {
        setCallouts((prev) => prev.filter((c) => c.id !== id));
      }, 980);
    },
    [],
  );

  const triggerShake = useCallback(() => {
    setArenaShake(false);
    setDamageFlash(true);
    window.requestAnimationFrame(() => setArenaShake(true));
    window.setTimeout(() => {
      setArenaShake(false);
      setDamageFlash(false);
    }, 380);
  }, []);

  const cleanupBossHardware = useCallback(() => {
    captureRef.current?.cancel();
    captureRef.current = null;
    speechStopRef.current?.();
    speechStopRef.current = null;
    stopSpeaking();
    setPartnerSpeaking(false);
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
    (
      ok: boolean,
      note: string,
      opts?: { isBoss?: boolean; fxX?: number; fxY?: number; bossScore?: number },
    ) => {
      if (!currentWave || waveResult) return;
      const { timeLeftMs: curLeft, totalMs: curTotal, elapsedMs: curElapsed } =
        timeSnapshotRef.current;
      const ratio = curTotal > 0 ? curLeft / curTotal : 0;
      const fast = ok && !opts?.isBoss && isFastResponse(curElapsed);
      const fxX = opts?.fxX ?? 0.5;
      const fxY = opts?.fxY ?? 0.55;

      let nextScore = score;
      let nextCombo = combo;
      let nextMaxCombo = maxCombo;
      let nextHearts = hearts;
      let nextShield = feverShield;
      let gained = 0;
      let heal = false;
      let shieldSaved = false;

      if (ok) {
        nextCombo = combo + 1;
        nextMaxCombo = Math.max(maxCombo, nextCombo);
        gained =
          computeWavePoints({
            kind: currentWave.kind,
            combo: nextCombo,
            remainingRatio: ratio,
            pace,
          }) + (fast ? Math.round(40 * RUSH_PACES[pace].scoreMult) : 0);
        nextScore = score + gained;

        if (opts?.isBoss) {
          if (hearts < MAX_HEARTS) {
            nextHearts = Math.min(MAX_HEARTS, hearts + 1);
            heal = true;
          }
          setFreezeCharges((c) => c + 1);
          sfxBossCrit();
          fxRef.current?.fireBeam(0.22, 0.34, 0.78, 0.34, "#FFCE85");
          fxRef.current?.burst(0.78, 0.34, "crit");
          spawnCallout(`CRIT -${opts.bossScore ?? 85} HP!`, 74, 28, "crit");
          if (heal) spawnCallout("+1 ❤️ HỒI TIM!", 25, 18, "heal");
          setSonaCallout("HẠ GỤC BOSS CỰC ĐỈNH! +1 ĐÓNG BĂNG ❄️");
        } else {
          const hitFever = isFeverCombo(nextCombo) && !isFeverCombo(combo);
          if (hitFever) {
            nextShield = true;
            sfxFever();
            fxRef.current?.burst(0.5, 0.35, "fever");
            spawnCallout(`🔥 FEVER + KHIÊN x${comboMultiplier(nextCombo)}!`, 50, 26, "crit");
            setSonaCallout("FEVER MODE! BẬT KHIÊN BẢO VỆ 🔥");
          } else {
            sfxCorrect(nextCombo);
            fxRef.current?.burst(fxX, fxY, fast ? "crit" : "win");
            setSonaCallout(
              fast
                ? "Phản xạ chớp nhoáng! ⚡"
                : nextCombo >= 3
                  ? `Chuỗi ${nextCombo} câu liên tiếp!`
                  : "Chuẩn bản xứ!",
            );
          }
          spawnCallout(
            fast ? `+${gained} ⚡ SIÊU NHANH!` : `+${gained}`,
            fxX * 100,
            Math.max(24, fxY * 100 - 8),
            fast ? "crit" : "win",
          );
        }
      } else if (feverShield && !opts?.isBoss) {
        shieldSaved = true;
        nextShield = false;
        nextCombo = 0;
        sfxSwipe();
        triggerShake();
        fxRef.current?.burst(fxX, fxY, "fever");
        spawnCallout("🛡️ KHIÊN FEVER ĐỠ ĐÒN!", 50, 36, "heal");
        setSonaCallout("Khiên Fever đã đỡ đòn giúp bạn — giữ tim nguyên vẹn!");
      } else {
        nextCombo = 0;
        nextShield = false;
        nextHearts = Math.max(0, hearts - 1);
        sfxWrong();
        triggerShake();
        fxRef.current?.burst(fxX, fxY, "miss");
        spawnCallout("-1 ❤️", 50, 38, "miss");
        setSonaCallout(opts?.isBoss ? "Boss phản đòn! Luyện phát âm lại nhé!" : "Coi chừng bẫy!");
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
      setFeverShield(nextShield);
      setLogs(nextLogs);
      setWaveResult({ ok, points: gained, note, heal, fast, shieldSaved });

      if (nextHearts <= 0) {
        window.setTimeout(() => {
          finishGame(nextScore, nextMaxCombo, nextLogs, mode);
        }, 1250);
      }
    },
    [
      combo,
      currentWave,
      feverShield,
      finishGame,
      hearts,
      logs,
      maxCombo,
      mode,
      pace,
      score,
      spawnCallout,
      triggerShake,
      waveResult,
    ],
  );

  const resetWaveUI = useCallback((nextWave?: RushWave) => {
    setPickedOpt(null);
    setVietlishLane(0);
    setReflexLane(0);
    setDragX(0);
    setDragging(false);
    setChosenChunks([]);
    setBouncedChunk(null);
    setWaveResult(null);
    setBossPhase("idle");
    setBossHp(100);
    setBossHitAnim(false);
    setBossEval(null);
    setBossError(null);
    setBossTextMode(false);
    setBossTyped("");
    setBossFocused(false);
    setPaused(false);
    setFreezeFlash(false);
    setSonaCallout(
      nextWave?.kind === "boss"
        ? "BOSS XUẤT HIỆN! Nói thật để bắn hạ ⚔️"
        : nextWave?.kind === "vietlish"
          ? "Kéo hoặc bấm chọn câu chuẩn bản xứ!"
          : nextWave?.kind === "chunks"
            ? "Chạm lần lượt các cụm để nạp năng lượng!"
            : "Lắng nghe sóng thoại và đáp ngay!",
    );
  }, []);

  const playLine = useCallback((text: string, rate: number, alt = false) => {
    speak(text, rate, { alt, ...sonaSpeechEvents(setPartnerSpeaking, true, false) });
  }, []);

  // Auto-speak audio prompt when entering Reflex or Boss wave
  useEffect(() => {
    if (screen !== "playing" || !currentWave) return;
    if (currentWave.kind === "reflex" || currentWave.kind === "boss") {
      playLine(currentWave.promptEn, 0.96, true);
    }
    return () => {
      stopSpeaking();
      setPartnerSpeaking(false);
    };
  }, [screen, waveIdx, currentWave, playLine]);

  const vietlishLaneRef = useRef<0 | 1>(0);
  vietlishLaneRef.current = vietlishLane;

  const handleWaveTimeout = useCallback(() => {
    if (!currentWave || waveResult || currentWave.kind === "boss") return;
    // On Vietlish 2-lane runner, auto-resolve the gate Sona is standing in when gates arrive!
    if (currentWave.kind === "vietlish") {
      const side = vietlishLaneRef.current;
      const opt = currentWave.options[side];
      const isRight = opt === currentWave.correctEn;
      setPickedOpt(opt);
      const targetX = side === 0 ? 0.28 : 0.72;
      const wrongX = side === 0 ? 0.72 : 0.28;
      if (isRight) {
        sfxLaser();
        fxRef.current?.fireBeam(targetX, 0.62, wrongX, 0.62, "#FFAB73");
        playLine(currentWave.correctEn, 0.96);
      }
      resolveWave(
        isRight,
        isRight
          ? `Vượt cổng kịp thời! Tránh "${currentWave.wrongEn}" — ${currentWave.why}`
          : `Đâm nhầm cổng Vietlish! Câu đúng: "${currentWave.correctEn}" — ${currentWave.why}`,
        { fxX: targetX, fxY: 0.6 },
      );
      return;
    }
    const answerNote =
      currentWave.kind === "reflex"
        ? `Hết giờ! Đáp án chuẩn: "${currentWave.answerEn}" (${currentWave.answerVi})`
        : `Hết giờ! Trật tự đúng: "${currentWave.en}"`;
    resolveWave(false, answerNote);
  }, [currentWave, playLine, resolveWave, waveResult]);

  const timer = useRushTimer({
    waveKey: `${waveIdx}:${currentWave?.id ?? "none"}:${pace}`,
    durationMs: currentWave ? waveTimeMs(currentWave, pace) : 12000,
    active: screen === "playing" && !!currentWave && !waveResult && currentWave.kind !== "boss",
    paused,
    waitingForAudio: currentWave?.kind === "reflex" && partnerSpeaking,
    onTimeout: handleWaveTimeout,
    onLowTick: () => sfxTick(),
  });

  timeSnapshotRef.current = {
    timeLeftMs: timer.timeLeftMs,
    totalMs: timer.totalMs,
    elapsedMs: timer.elapsedMs,
  };

  const triggerFreeze = useCallback(() => {
    if (
      screen !== "playing" ||
      !currentWave ||
      currentWave.kind === "boss" ||
      waveResult ||
      paused ||
      freezeCharges <= 0
    ) {
      return;
    }
    setFreezeCharges((c) => Math.max(0, c - 1));
    timer.addTime(FREEZE_BONUS_MS);
    setFreezeFlash(true);
    sfxFever();
    spawnCallout("❄️ +5 GIÂY!", 50, 24, "heal");
    setSonaCallout("Đóng băng thời gian! Thêm 5 giây bình tĩnh xử lý ❄️");
    window.setTimeout(() => setFreezeFlash(false), 1100);
  }, [currentWave, freezeCharges, paused, screen, spawnCallout, timer, waveResult]);

  const togglePause = useCallback(() => {
    if (screen !== "playing" || !currentWave || waveResult || currentWave.kind === "boss") return;
    setPaused((p) => {
      const next = !p;
      if (next) stopSpeaking();
      return next;
    });
  }, [currentWave, screen, waveResult]);

  const choosePace = (next: RushPace) => {
    setPace(next);
    saveRushPace(next);
  };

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
    setPaused(false);
    setFreezeCharges(1);
    setFeverShield(false);
    setSavedXp(null);
    setCopied(false);
    resetWaveUI(newDeck[0]);
    setScreen("playing");
  };

  const advanceWave = useCallback(() => {
    if (hearts <= 0) return;
    const nextIdx = waveIdx + 1;
    if (mode === "daily" && nextIdx >= deck.length) {
      finishGame(score, maxCombo, logs, mode);
      return;
    }
    if (mode === "endless" && nextIdx >= deck.length) {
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
  }, [deck, finishGame, hearts, logs, maxCombo, mode, resetWaveUI, score, topic, user, waveIdx]);

  /* ------------------------------------------------------------------ Interactive wave handlers */

  const pickVietlish = useCallback(
    (sideIndex: 0 | 1) => {
      if (!currentWave || currentWave.kind !== "vietlish" || waveResult) return;
      const opt = currentWave.options[sideIndex];
      const isRight = opt === currentWave.correctEn;
      setPickedOpt(opt);
      setDragX(0);
      setDragging(false);

      const targetX = sideIndex === 0 ? 0.28 : 0.72;
      const wrongX = sideIndex === 0 ? 0.72 : 0.28;
      if (isRight) {
        sfxLaser();
        fxRef.current?.fireBeam(targetX, 0.62, wrongX, 0.62, "#FFAB73");
        playLine(currentWave.correctEn, 0.96);
      }
      resolveWave(
        isRight,
        isRight
          ? `Triệt bẫy thành công! Tránh "${currentWave.wrongEn}" — ${currentWave.why}`
          : `Dính bẫy Vietlish! Câu đúng: "${currentWave.correctEn}" — ${currentWave.why}`,
        { fxX: targetX, fxY: 0.6 },
      );
    },
    [currentWave, playLine, resolveWave, waveResult],
  );

  const pickReflex = useCallback(
    (opt: string, optIdx: number) => {
      if (!currentWave || currentWave.kind !== "reflex" || waveResult) return;
      const isRight = opt === currentWave.answerEn;
      setPickedOpt(opt);
      const fxY = 0.56 + optIdx * 0.12;
      if (isRight) {
        fxRef.current?.fireBeam(0.5, fxY, 0.5, 0.36, "#FFCE85");
        playLine(currentWave.answerEn, 0.96);
      }
      const why = currentWave.whyWrongByOption[opt];
      resolveWave(
        isRight,
        isRight
          ? `Bắt sóng chuẩn xác! "${currentWave.answerEn}" (${currentWave.answerVi})`
          : `${why ? `${why} · ` : ""}Câu tự nhiên: "${currentWave.answerEn}"`,
        { fxX: 0.5, fxY },
      );
    },
    [currentWave, playLine, resolveWave, waveResult],
  );

  const tapChunk = useCallback(
    (chunkOriginalIdx: number) => {
      if (!currentWave || currentWave.kind !== "chunks" || waveResult) return;
      const expectedIdx = chosenChunks.length;

      if (chunkOriginalIdx === expectedIdx) {
        const next = [...chosenChunks, chunkOriginalIdx];
        setChosenChunks(next);
        setBouncedChunk(null);
        sfxChunkSnap(expectedIdx);
        const slotX = Math.min(
          0.85,
          0.2 + (expectedIdx / Math.max(1, currentWave.chunks.length)) * 0.6,
        );
        fxRef.current?.burst(slotX, 0.48, "win");

        if (next.length === currentWave.chunks.length) {
          playLine(currentWave.en, 0.96);
          resolveWave(true, `Nạp 100% năng lượng! "${currentWave.en}"`, { fxX: 0.5, fxY: 0.45 });
        }
      } else {
        // Tactile arcade bounce-back + 1.0s time penalty instead of silent broken submission!
        sfxChunkBounce();
        setBouncedChunk(chunkOriginalIdx);
        timer.penalize(CHUNK_WRONG_PENALTY_MS);
        spawnCallout("Sai nhịp! -1s", 50, 52, "miss");
        setSonaCallout("Chưa đúng thứ tự — thử cụm tiếp theo nhé!");
        window.setTimeout(() => setBouncedChunk(null), 380);
      }
    },
    [chosenChunks, currentWave, playLine, resolveWave, spawnCallout, timer, waveResult],
  );

  // Keyboard controls for snappy desktop arcade feel (←/→ for Vietlish, 1/2/3 for Reflex, Space/Enter for Next)
  useEffect(() => {
    if (screen !== "playing" || !currentWave) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;

      if (e.key === "p" || e.key === "P" || e.key === "Escape") {
        if (!waveResult && currentWave.kind !== "boss") {
          e.preventDefault();
          togglePause();
        }
        return;
      }

      if (paused) return;

      if ((e.key === "f" || e.key === "F") && !waveResult && currentWave.kind !== "boss") {
        e.preventDefault();
        triggerFreeze();
        return;
      }

      if (waveResult) {
        if ((e.key === "Enter" || e.key === " ") && hearts > 0) {
          e.preventDefault();
          advanceWave();
        }
        return;
      }

      if (currentWave.kind === "vietlish") {
        if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
          e.preventDefault();
          setVietlishLane(0);
          sfxSwipe();
        } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
          e.preventDefault();
          setVietlishLane(1);
          sfxSwipe();
        } else if (e.key === "1") {
          e.preventDefault();
          setVietlishLane(0);
          pickVietlish(0);
        } else if (e.key === "2") {
          e.preventDefault();
          setVietlishLane(1);
          pickVietlish(1);
        } else if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          pickVietlish(vietlishLane);
        }
      } else if (currentWave.kind === "reflex") {
        if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
          e.preventDefault();
          setReflexLane((l) => (l - 1 + currentWave.options.length) % currentWave.options.length);
        } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
          e.preventDefault();
          setReflexLane((l) => (l + 1) % currentWave.options.length);
        } else if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          const opt = currentWave.options[reflexLane];
          if (opt) pickReflex(opt, reflexLane);
        } else {
          const idx = e.key === "1" ? 0 : e.key === "2" ? 1 : e.key === "3" ? 2 : -1;
          if (idx >= 0 && currentWave.options[idx]) {
            e.preventDefault();
            setReflexLane(idx);
            pickReflex(currentWave.options[idx]!, idx);
          }
        }
      } else if (currentWave.kind === "chunks") {
        const num = Number(e.key);
        if (num >= 1 && num <= 5) {
          const remaining = currentWave.scrambledOrder.filter((i) => !chosenChunks.includes(i));
          const origIdx = remaining[num - 1];
          if (origIdx !== undefined) {
            e.preventDefault();
            tapChunk(origIdx);
          }
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [
    advanceWave,
    chosenChunks,
    currentWave,
    hearts,
    paused,
    pickReflex,
    pickVietlish,
    reflexLane,
    screen,
    tapChunk,
    togglePause,
    triggerFreeze,
    vietlishLane,
    waveResult,
  ]);

  // Swipe pointer handlers for Vietlish Duel
  const onDuelPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (waveResult) return;
    dragStartRef.current = e.clientX;
    setDragging(true);
  };
  const onDuelPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging || dragStartRef.current === null || waveResult) return;
    const dx = Math.max(-130, Math.min(130, e.clientX - dragStartRef.current));
    setDragX(dx);
  };
  const onDuelPointerUp = () => {
    if (!dragging || waveResult) return;
    const finalDx = dragX;
    dragStartRef.current = null;
    setDragging(false);
    setDragX(0);
    if (Math.abs(finalDx) >= 58) {
      sfxSwipe();
      pickVietlish(finalDx < 0 ? 0 : 1);
    }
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
    setSonaCallout("Đang phân tích lực sát thương giọng nói…");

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

      const dmg = ev.overallScore;
      const ok = dmg >= PASS_SPEAKING_SCORE;
      setBossHp(ok ? 0 : Math.max(15, 100 - dmg));
      setBossHitAnim(true);
      window.setTimeout(() => setBossHitAnim(false), 450);
      if (dmg > 0) sfxLaser();

      resolveWave(
        ok,
        ok
          ? `K.O.! Gây ${dmg} sát thương (≥ ${PASS_SPEAKING_SCORE}đ) — ${ev.summaryVi}`
          : `Gây ${dmg}/100 sát thương (cần ≥ ${PASS_SPEAKING_SCORE}đ để hạ Boss) — ${ev.summaryVi}`,
        { isBoss: true, bossScore: dmg },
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
        setSonaCallout("Đang nạp năng lượng giọng nói… 🎙️");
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
    setBossError("Thiết bị chưa hỗ trợ micro — hãy gõ câu trả lời để bắn Boss nhé!");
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
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-studio via-[#8a411e] to-studio p-6 text-white shadow-pop ring-1 ring-white/15 sm:p-8">
          <div className="bg-dots absolute inset-0 opacity-25" aria-hidden />
          <div className="relative grid items-center gap-5 sm:grid-cols-[1.25fr_auto]">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-honey/15 px-3 py-1 text-xs font-extrabold text-honey ring-1 ring-honey/35">
                  <Gamepad2 className="size-3.5" /> Arcade Tương Tác · Miễn phí
                </span>
                <button
                  type="button"
                  onClick={toggleMute}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white/85 hover:bg-white/20"
                >
                  {muted ? <VolumeX className="size-3.5" /> : <Volume2 className="size-3.5" />}
                  {muted ? "Tắt tiếng" : "Âm thanh: Bật"}
                </button>
              </div>
              <h1 className="mt-3 font-display text-3xl font-black tracking-tight sm:text-4xl">
                Sona Rush · Đấu Trường Phản Xạ
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-stone-200 sm:text-base">
                Không còn trắc nghiệm nhàm chán — <b>kéo gạt bắn laser triệt bẫy Vietlish</b>, bắt
                sóng thoại tốc độ, nạp thanh năng lượng cụm từ theo nhịp nhạc và{" "}
                <b>tung đòn giọng nói hạ Boss 100 HP</b> cùng Sona!
              </p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold">
                <span className="rounded-full bg-white/12 px-3 py-1">⚡ Kéo gạt / Phím ← →</span>
                <span className="rounded-full bg-white/12 px-3 py-1">🔥 Combo Fever x5</span>
                <span className="rounded-full bg-white/12 px-3 py-1">⚔️ Boss Battle 100 HP</span>
              </div>
            </div>
            <div className="hidden sm:flex sm:justify-center">
              <SonaBotMascot mood="happy" size="md" className="h-36 w-36" />
            </div>
          </div>
        </div>

        {/* Pace Selector Strip */}
        <div className="rounded-3xl border border-border bg-card p-4 shadow-xs sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
              Chọn nhịp độ đếm ngược
            </p>
            <span className="text-[11px] font-semibold text-muted-foreground">
              Tự tạm chờ đồng hồ khi máy đang đọc câu hỏi
            </span>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {RUSH_PACE_ORDER.map((id) => {
              const p = RUSH_PACES[id];
              const active = pace === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => choosePace(id)}
                  className={cn(
                    "flex flex-col items-start rounded-2xl border-2 px-4 py-3 text-left transition-all",
                    active
                      ? "border-primary bg-primary-soft shadow-xs"
                      : "border-border bg-background hover:border-primary/40",
                  )}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="text-sm font-black text-foreground">{p.label}</span>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-extrabold",
                        active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                      )}
                    >
                      {p.badge}
                    </span>
                  </div>
                  <span className="mt-1 text-xs text-muted-foreground">{p.desc}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mode Cards */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col justify-between rounded-3xl border-2 border-primary/35 bg-card p-5 shadow-card">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-extrabold text-primary">
                  <Calendar className="size-3.5" /> Thử thách hôm nay · {today}
                </span>
                {dailyDoneToday && (
                  <span className="rounded-full bg-success-soft px-2.5 py-0.5 text-[11px] font-extrabold text-success">
                    Đã chơi · {stats.dailyBestScore?.toLocaleString("vi-VN")}đ
                  </span>
                )}
              </div>
              <h2 className="mt-3 font-display text-2xl font-black text-foreground">
                Daily Rush (10 màn + Boss)
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                Bộ 10 màn giống nhau cho mọi người học hôm nay, kết thúc bằng trận đấu Boss nói thật
                và thẻ thành tích khoe bạn bè!
              </p>
            </div>
            <Button size="xl" className="mt-5 w-full" onClick={() => startRun("daily", "all")}>
              <Zap className="size-4 fill-current" />{" "}
              {dailyDoneToday ? "Chơi lại Daily Rush" : "Vào Đấu Trường Daily ngay"}
            </Button>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-border bg-card p-5 shadow-card">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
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
                Chọn chủ đề yêu thích, nhịp độ tăng dần theo chuỗi combo và gặp Boss mỗi 5 màn.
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
                        ? "border-primary bg-primary text-primary-foreground"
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

        {/* 4 Interactive Mechanics Preview */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            {
              icon: Shield,
              title: "Kéo gạt triệt bẫy",
              desc: "Vuốt ←/→ hoặc bấm lá chắn bắn laser xóa Vietlish",
            },
            {
              icon: Radio,
              title: "Bắt sóng hội thoại",
              desc: "Đáp trong ≤ 4s sau khi nghe xong nhận thưởng Chớp Nhoáng",
            },
            {
              icon: Zap,
              title: "Thanh nạp cụm từ",
              desc: "Chạm đúng nhịp phát nốt nhạc tăng dần, sai bị trừ giờ",
            },
            {
              icon: Swords,
              title: "Đấu Boss 100 HP",
              desc: "Điểm nói AI gây sát thương laser & hồi tim ❤️",
            },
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
      <div className="animate-pop grid items-start gap-5 lg:grid-cols-[1.05fr_0.95fr]">
        {/* Left: Hero Score Medal & History */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-studio via-[#8a411e] to-studio p-6 text-center text-white shadow-pop sm:p-8">
          <div className="bg-dots absolute inset-0 opacity-30" aria-hidden />
          <div className="relative flex flex-col items-center">
            <SonaBotMascot
              mood={wins >= Math.ceil(logs.length / 2) ? "happy" : "idle"}
              size="md"
              className="h-28 w-28"
            />
            <span className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-extrabold text-honey">
              <Trophy className="size-3.5" />{" "}
              {clearedDaily ? "Hoàn thành Daily Rush hôm nay!" : "Kết thúc trận đấu"}
            </span>
            <p className="mt-2 font-display text-5xl font-black tabular-nums sm:text-6xl">
              {score.toLocaleString("vi-VN")}
            </p>
            <p className="mt-1 text-sm font-semibold text-white/80">
              Thắng {wins}/{logs.length} màn · Combo tối đa x{Math.max(1, maxCombo)} · Nhịp{" "}
              {RUSH_PACES[pace].label}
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
            <div className="mt-6 grid w-full gap-2.5 sm:grid-cols-2">
              <Button
                size="lg"
                onClick={() => void copyShare()}
                className="bg-white font-extrabold text-studio hover:bg-orange-50"
              >
                {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                {copied ? "Đã sao chép" : "Sao chép thẻ khoe"}
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => startRun(mode, topic)}
                className="border-white/25 bg-white/10 font-extrabold text-white hover:bg-white/20"
              >
                <RotateCcw className="size-4" /> Chơi trận mới
              </Button>
            </div>
            <Button
              variant="ghost"
              className="mt-3 text-white/80 hover:bg-white/10 hover:text-white"
              onClick={() => setScreen("lobby")}
            >
              ← Về sảnh chọn chế độ
            </Button>
          </div>
        </div>

        {/* Right: Review Missed & Save CTA */}
        <div className="space-y-4">
          {!user && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-primary/25 bg-primary-soft/75 p-5">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-extrabold text-foreground">
                  Lưu kỷ lục {score.toLocaleString("vi-VN")} điểm &amp; nhận XP mỗi ngày
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Đăng nhập 1 chạm Google hoặc Email để đồng bộ chuỗi ngày học và mở Boss AI không
                  giới hạn.
                </p>
              </div>
              <Button asChild size="default">
                <Link to="/auth" search={{ mode: "signup", redirect: "/play" }}>
                  Lưu thành tích ngay
                </Link>
              </Button>
            </div>
          )}

          {missedLogs.length > 0 ? (
            <div className="rounded-3xl border border-border bg-card p-5 shadow-card">
              <p className="text-sm font-extrabold text-foreground">
                Ôn nhanh {missedLogs.length} điểm vừa lỡ để trận sau phá kỷ lục
              </p>
              <ul className="mt-3 max-h-[360px] space-y-2.5 overflow-y-auto pr-1">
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
          ) : (
            <div className="rounded-3xl border border-success/30 bg-success-soft/70 p-6 text-center">
              <CheckCircle2 className="mx-auto size-10 text-success" />
              <p className="mt-2 font-display text-lg font-black text-foreground">
                Hoàn hảo không sai một nhịp!
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Thử nâng lên nhịp <b>Siêu tốc (+25% điểm)</b> hoặc đổi chủ đề Sinh Tồn mới.
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------ VIEW 2: KINETIC ARCADE ARENA */
  const wave = currentWave!;
  const fever = isFeverCombo(combo);
  const mult = comboMultiplier(combo);
  const timerPct = wave.kind === "boss" ? 100 : timer.progressPct;
  const timerSecLeft = Math.ceil(timer.timeLeftMs / 1000);
  const comboChargePct = Math.min(100, (combo / 5) * 100);

  const sonaMood: SonaMood =
    bossPhase === "recording"
      ? "listening"
      : bossPhase === "evaluating"
        ? "thinking"
        : partnerSpeaking
          ? "speaking"
          : waveResult?.ok
            ? "happy"
            : bossFocused
              ? "focused"
              : "idle";

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[28px] border bg-studio p-3.5 text-white shadow-pop transition-shadow sm:p-5",
        fever
          ? "border-[#FF6B3D]/70 ring-4 ring-[#FF6B3D]/25"
          : "border-white/12 ring-1 ring-peach/15",
        freezeFlash && "animate-rush-freeze",
        arenaShake && "animate-arena-shake",
      )}
    >
      {/* Dynamic Studio Grid + Fever Aura */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background: fever
            ? "radial-gradient(ellipse 75% 55% at 50% 0%, rgba(255,107,61,0.28), transparent 70%), radial-gradient(ellipse 55% 45% at 85% 95%, rgba(255, 206, 133,0.16), transparent 70%)"
            : "radial-gradient(ellipse 75% 55% at 50% 0%, rgba(203, 83, 19,0.30), transparent 70%), radial-gradient(ellipse 55% 45% at 85% 95%, rgba(255, 171, 115,0.12), transparent 70%)",
        }}
      />
      <div className="bg-dots pointer-events-none absolute inset-0 opacity-20" aria-hidden />

      {/* Crimson damage flash */}
      {damageFlash && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-20 bg-destructive/20 transition-opacity"
        />
      )}

      {/* 60fps Canvas Particles, Laser Beams & Parallax Speed Lines */}
      <RushFxCanvas
        ref={fxRef}
        fever={fever}
        speedLines={wave.kind === "vietlish" || wave.kind === "chunks" || fever}
        paused={paused}
      />

      {/* Floating Kinetic Score / Impact Callouts */}
      <div className="pointer-events-none absolute inset-0 z-40 overflow-hidden" aria-hidden>
        {callouts.map((c) => (
          <span
            key={c.id}
            className={cn(
              "animate-rush-float absolute whitespace-nowrap rounded-full px-3 py-1 font-display text-sm font-black shadow-lg sm:text-base",
              c.tone === "crit" && "bg-[#FACC15] text-studio",
              c.tone === "win" && "bg-honey text-studio",
              c.tone === "heal" && "bg-[#34D399] text-[#052E1E]",
              c.tone === "miss" && "bg-destructive text-white",
            )}
            style={{ left: `${c.xPct}%`, top: `${c.yPct}%` }}
          >
            {c.text}
          </span>
        ))}
      </div>

      {/* Pause Overlay masking wave content */}
      {paused && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center rounded-[28px] bg-studio/95 p-6 text-center backdrop-blur-xl">
          <Pause className="size-10 text-honey" />
          <h2 className="mt-3 font-display text-2xl font-black text-white">Đang tạm dừng</h2>
          <p className="mt-1 max-w-xs text-sm text-stone-300">
            Câu hỏi tạm ẩn để giữ công bằng cho điểm phản xạ. Nhấn P hoặc Esc để tiếp tục.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <Button size="lg" onClick={togglePause}>
              <Play className="size-4 fill-current" /> Tiếp tục màn chơi
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-white/20 bg-white/10 text-white hover:bg-white/20"
              onClick={() => {
                cleanupBossHardware();
                setPaused(false);
                setScreen("lobby");
              }}
            >
              Về sảnh
            </Button>
          </div>
        </div>
      )}

      {/* Arena Content */}
      <div className={cn("relative z-10 space-y-3.5", paused && "pointer-events-none select-none blur-md")}>
        {/* TOP HUD BAR */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-white/[0.06] px-3 py-2 backdrop-blur-md">
          <div className="flex items-center gap-1" aria-label={`Còn ${hearts} tim`}>
            {Array.from({ length: MAX_HEARTS }).map((_, i) => (
              <Heart
                key={i}
                className={cn(
                  "size-5 transition-all duration-300",
                  i < hearts
                    ? "scale-100 fill-[#FB7185] text-[#FB7185] drop-shadow-[0_0_8px_rgba(251,113,133,0.6)]"
                    : "scale-75 text-white/20",
                )}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-extrabold tabular-nums text-stone-200">
              Màn {waveIdx + 1}
              {mode === "daily" ? `/${deck.length}` : ""}
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-black tabular-nums transition-transform",
                fever
                  ? "scale-105 bg-gradient-to-r from-[#FF6B3D] to-[#FACC15] text-studio shadow"
                  : combo >= 2
                    ? "bg-tangerine text-white"
                    : "bg-white/10 text-stone-300",
              )}
            >
              <Flame className="size-3.5" /> {fever ? `FEVER x${mult}` : `x${mult}`}
            </span>
            <span className="font-display text-base font-black tabular-nums text-honey">
              {score.toLocaleString("vi-VN")}
            </span>
          </div>

          <div className="flex items-center gap-1">
            {wave.kind !== "boss" && !waveResult && (
              <div className="flex items-center gap-1 lg:hidden">
                <button
                  type="button"
                  onClick={triggerFreeze}
                  disabled={freezeCharges <= 0 || paused}
                  title="Đóng băng thời gian +5s (Phím F)"
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold transition-colors",
                    freezeCharges > 0 && !paused
                      ? "bg-cyan-400/20 text-cyan-200 ring-1 ring-cyan-300/40 hover:bg-cyan-400/30"
                      : "bg-white/5 text-white/30",
                  )}
                >
                  <Snowflake className="size-3.5" /> +5s ({freezeCharges})
                </button>
                <button
                  type="button"
                  onClick={togglePause}
                  aria-label={paused ? "Tiếp tục" : "Tạm dừng"}
                  title="Tạm dừng (Phím P / Esc)"
                  className="rounded-full p-1.5 text-stone-300 hover:bg-white/10 hover:text-white"
                >
                  {paused ? <Play className="size-4 fill-current" /> : <Pause className="size-4" />}
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? "Bật âm thanh" : "Tắt âm thanh"}
              className="rounded-full p-1.5 text-stone-300 hover:bg-white/10 hover:text-white"
            >
              {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
            </button>
            <button
              type="button"
              onClick={() => {
                cleanupBossHardware();
                setPaused(false);
                setScreen("lobby");
              }}
              className="rounded-full px-2 py-1 text-xs font-bold text-stone-300 hover:bg-white/10 hover:text-white"
            >
              Thoát
            </button>
          </div>
        </div>

        {/* Mobile Compact Companion + Timer Strip (desktop shows timer in main rail + companion in RushSidePanel) */}
        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2 lg:px-4">
          <div className="lg:hidden">
            <SonaBotMascot
              mood={sonaMood}
              characters={bossTyped.length}
              level={bossLevel}
              size="md"
              className="h-12 w-12 shrink-0"
            />
          </div>
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-xs font-extrabold text-orange-100">
                {wave.kind === "boss"
                  ? "Không giới hạn giờ đọc — tập trung phát âm rõ để tung đòn CRIT!"
                  : timer.isHoldingAudio
                    ? "Đang phát câu hỏi — đồng hồ tạm chờ…"
                    : sonaCallout}
              </p>
              {wave.kind !== "boss" && (
                <span
                  className={cn(
                    "shrink-0 font-mono text-sm font-black tabular-nums",
                    timer.isHoldingAudio
                      ? "text-cyan-200"
                      : timerSecLeft <= 3
                        ? "animate-pulse text-[#FB7185]"
                        : "text-peach",
                  )}
                >
                  {timer.isHoldingAudio ? "🎧" : `${timerSecLeft}s`}
                </span>
              )}
            </div>
            {/* Timer Bar */}
            {wave.kind !== "boss" && (
              <div className="h-2.5 overflow-hidden rounded-full bg-white/12">
                <div
                  className={cn(
                    "h-full rounded-full transition-[width] duration-75 ease-linear",
                    timer.isHoldingAudio
                      ? "bg-gradient-to-r from-cyan-400 to-sky-300"
                      : timerPct > 45
                        ? "bg-gradient-to-r from-peach to-honey"
                        : timerPct > 22
                          ? "bg-[#FACC15]"
                          : "bg-destructive",
                  )}
                  style={{ width: `${timerPct}%` }}
                />
              </div>
            )}
            {/* Mobile-only Combo Fever Charge Strip */}
            <div className="flex items-center gap-2 lg:hidden">
              <span className="text-[10px] font-bold text-stone-400">
                {fever ? "🔥 FEVER ĐANG CHÁY" : `Nạp Fever (${combo}/5)`}
              </span>
              <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-300",
                    fever ? "bg-gradient-to-r from-[#FF6B3D] to-[#FACC15]" : "bg-peach",
                  )}
                  style={{ width: `${comboChargePct}%` }}
                />
              </div>
              {feverShield && (
                <span className="inline-flex items-center gap-1 rounded-full bg-cyan-400/20 px-2 py-0.5 text-[10px] font-extrabold text-cyan-200">
                  <ShieldCheck className="size-3" /> Khiên
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Widescreen 2-Column Stage + Telemetry Side Panel */}
        <div className="grid items-start gap-4 lg:grid-cols-[1fr_320px] xl:grid-cols-[1fr_340px]">
          <div className="min-w-0 space-y-3.5">
            {wave.kind === "vietlish" && (
              <VietlishLaneArena
                wave={wave}
                activeLane={vietlishLane}
                onChangeLane={setVietlishLane}
                onDashPick={(lane) => {
                  setVietlishLane(lane);
                  pickVietlish(lane);
                }}
                elapsedPct={1 - timerPct / 100}
                answered={waveResult !== null}
                pickedOpt={pickedOpt}
                mood={sonaMood}
                fever={fever}
                paused={paused}
                dragX={dragX}
                dragging={dragging}
                onPointerDown={onDuelPointerDown}
                onPointerMove={onDuelPointerMove}
                onPointerUp={onDuelPointerUp}
              />
            )}

            {wave.kind === "reflex" && (
              <ReflexSignalArena
                wave={wave}
                activeLane={reflexLane}
                onChangeLane={setReflexLane}
                onFirePick={(opt, idx) => {
                  setReflexLane(idx);
                  pickReflex(opt, idx);
                }}
                waitingForAudio={timer.isHoldingAudio}
                partnerSpeaking={partnerSpeaking}
                onReplay={() => playLine(wave.promptEn, 0.95, true)}
                answered={waveResult !== null}
                pickedOpt={pickedOpt}
                mood={sonaMood}
                fever={fever}
              />
            )}

            {wave.kind === "chunks" && (
              <ChunkMagnetArena
                wave={wave}
                chosenChunks={chosenChunks}
                bouncedChunk={bouncedChunk}
                onTapChunk={tapChunk}
                answered={waveResult !== null}
                mood={sonaMood}
                fever={fever}
              />
            )}

            {wave.kind === "boss" && (
              <BossDuelArena
                wave={wave}
                bossHp={bossHp}
                bossHitAnim={bossHitAnim}
                bossPhase={bossPhase}
                bossLevel={bossLevel}
                bossEval={bossEval}
                bossAudioUrl={bossAudioUrl}
                bossError={bossError}
                bossTextMode={bossTextMode}
                bossTyped={bossTyped}
                onSetTextMode={setBossTextMode}
                onSetTyped={setBossTyped}
                onFocusChange={setBossFocused}
                onToggleMic={() => void toggleBossMic()}
                onSubmitText={(text) => void gradeBoss({ text })}
                onPlaySample={playLine}
                answered={waveResult !== null}
                mood={sonaMood}
              />
            )}

        {/* WAVE RESULT BANNER + NEXT ACTION */}
        {waveResult && (
          <div
            className={cn(
              "animate-pop rounded-2xl border-2 p-4",
              waveResult.ok
                ? "border-[#34D399]/70 bg-[#064E3B]/75 text-white"
                : "border-destructive/70 bg-[#450A0A]/80 text-white",
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-sm font-black">
                {waveResult.ok ? (
                  <CheckCircle2 className="size-4 text-honey" />
                ) : (
                  <AlertTriangle className="size-4 text-[#FDA4AF]" />
                )}
                {waveResult.ok
                  ? `+${waveResult.points} điểm${waveResult.fast ? " · ⚡ SIÊU NHANH" : ""}${waveResult.heal ? " · +1 ❤️ HỒI TIM!" : ""}`
                  : waveResult.shieldSaved
                    ? "🛡️ Khiên Fever đỡ đòn! Giữ nguyên tim"
                    : "Mất 1 ❤️ · Giữ bình tĩnh cho màn tiếp theo!"}
              </p>
              {hearts > 0 && (
                <Button
                  size="default"
                  onClick={advanceWave}
                  className="bg-white font-extrabold text-studio hover:bg-white/90"
                >
                  {mode === "daily" && waveIdx + 1 >= deck.length ? (
                    <>
                      <Sparkles className="size-4 text-tangerine" /> Xem kết quả Daily
                    </>
                  ) : (
                    <>
                      Màn tiếp theo <ArrowRight className="size-4" />
                    </>
                  )}
                </Button>
              )}
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-white/90">{waveResult.note}</p>
          </div>
        )}
          </div>

          <RushSidePanel
            mode={mode}
            pace={pace}
            waveIdx={waveIdx}
            deckLength={deck.length}
            waveKind={wave.kind}
            logs={logs}
            combo={combo}
            fever={fever}
            feverShield={feverShield}
            freezeCharges={freezeCharges}
            paused={paused}
            answered={waveResult !== null}
            sonaMood={sonaMood}
            sonaCallout={sonaCallout}
            bossLevel={bossLevel}
            bossTypedLen={bossTyped.length}
            onFreeze={triggerFreeze}
            onTogglePause={togglePause}
          />
        </div>
      </div>
    </div>
  );
}
