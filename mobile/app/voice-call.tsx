import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  TextInput,
  AppState,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";

import { VoiceOrb, type CallVisualState } from "@mobile/components/VoiceOrb";
import { getVoiceScenario } from "@mobile/data/voiceScenarios";
import { useAuth } from "@mobile/lib/auth";
import { useVoiceRecorder } from "@mobile/lib/listen";
import { usePrefs, useRecordSession } from "@mobile/lib/progress";
import { sendVoiceTurn } from "@mobile/lib/sona";
import { speak, stopSpeaking } from "@mobile/lib/speech";

interface CallTurn {
  id: string;
  spoken?: boolean;
  role: "model" | "user";
  textEn: string;
  textVi?: string;
  tipVi?: string | null;
  betterEn?: string | null;
}

type CaptionMode = "both" | "en" | "hidden";
const RATES = [0.8, 0.95, 1.08] as const;

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function VoiceCallScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const prefs = usePrefs();
  const recordSession = useRecordSession();
  const voice = useVoiceRecorder();

  const params = useLocalSearchParams<{
    scenarioId?: string;
    suggestion?: string;
    title?: string;
    scenario?: string;
    role?: string;
    openingEn?: string;
    openingVi?: string;
    level?: string;
  }>();

  const activeScenario = useMemo(() => {
    const base = getVoiceScenario(params.scenarioId);
    if (params.scenario || params.openingEn) {
      return {
        ...base,
        id: params.scenarioId ?? "custom",
        title: params.title ?? base.title,
        level: params.level ?? base.level,
        role: params.role ?? "Friendly native English speaking partner",
        scenarioPrompt: params.scenario ?? base.scenarioPrompt,
        openingEn: params.openingEn ?? base.openingEn,
        openingVi: params.openingVi ?? base.openingVi,
        initialSuggestions: params.suggestion ? [params.suggestion] : [],
      };
    }
    return base;
  }, [
    params.suggestion,
    params.level,
    params.openingEn,
    params.openingVi,
    params.role,
    params.scenario,
    params.scenarioId,
    params.title,
  ]);

  const [phase, setPhase] = useState<CallVisualState | "summary">("speaking");
  const [turns, setTurns] = useState<CallTurn[]>(() => [
    {
      id: "opening",
      role: "model",
      textEn: activeScenario.openingEn,
      textVi: activeScenario.openingVi,
    },
  ]);
  const [suggestions, setSuggestions] = useState<string[]>(activeScenario.initialSuggestions);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const [showHints, setShowHints] = useState(false);
  const [captionMode, setCaptionMode] = useState<CaptionMode>("both");
  const [rate, setRate] = useState<number>(prefs.voiceRate ?? 0.95);
  const [handsFree, setHandsFree] = useState<boolean>(prefs.handsFree ?? false);
  const [transcriptOpen, setTranscriptOpen] = useState(false);
  const [tipExpanded, setTipExpanded] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [savedXp, setSavedXp] = useState<number | null>(null);

  const mountedRef = useRef(true);
  const opening = useRef(false);
  const callId = useRef(0);
  const endedRef = useRef(false);
  const phaseRef = useRef<CallVisualState | "summary">("speaking");
  const handsFreeRef = useRef(handsFree);
  const rateRef = useRef(rate);
  const turnsRef = useRef<CallTurn[]>(turns);
  const speakSeqRef = useRef(0);
  const sendingRef = useRef(false);
  const voiceActiveFramesRef = useRef(0);
  const speechDetectedRef = useRef(false);
  const silenceStartRef = useRef<number | null>(null);
  const autoListenTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  useEffect(() => {
    handsFreeRef.current = handsFree;
  }, [handsFree]);
  useEffect(() => {
    rateRef.current = rate;
  }, [rate]);
  useEffect(() => {
    turnsRef.current = turns;
  }, [turns]);

  const clearAutoTimer = useCallback(() => {
    if (autoListenTimerRef.current) {
      clearTimeout(autoListenTimerRef.current);
      autoListenTimerRef.current = null;
    }
  }, []);

  const resetVadCounters = useCallback(() => {
    voiceActiveFramesRef.current = 0;
    speechDetectedRef.current = false;
    silenceStartRef.current = null;
  }, []);

  const beginListening = useCallback(async () => {
    if (
      !mountedRef.current ||
      sendingRef.current ||
      endedRef.current ||
      opening.current ||
      phaseRef.current === "summary"
    )
      return;
    opening.current = true;
    clearAutoTimer();
    const seq = ++speakSeqRef.current;
    stopSpeaking();
    resetVadCounters();
    setNotice(null);
    try {
      await voice.startRecording();
      if (!mountedRef.current || endedRef.current || seq !== speakSeqRef.current) {
        await voice.cancel();
        return;
      }
      setPhase("listening");
      phaseRef.current = "listening";
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (e) {
      if (!mountedRef.current || endedRef.current || seq !== speakSeqRef.current) return;
      setPhase("idle");
      phaseRef.current = "idle";
      setNotice(e instanceof Error ? e.message : "Chưa bật được Micro.");
    } finally {
      opening.current = false;
    }
  }, [clearAutoTimer, resetVadCounters, voice]);

  const speakSona = useCallback(
    (textEn: string, allowAutoListen = true) => {
      if (
        !mountedRef.current ||
        endedRef.current ||
        !textEn.trim() ||
        opening.current ||
        phaseRef.current === "listening"
      )
        return;
      clearAutoTimer();
      const seq = ++speakSeqRef.current;
      setPhase("speaking");
      phaseRef.current = "speaking";
      void speak(textEn, rateRef.current, {
        alt: prefs.voiceGender === "male",
        onError: () => {
          if (seq === speakSeqRef.current && !endedRef.current) {
            setPhase("idle");
            phaseRef.current = "idle";
            setNotice("Chưa phát được giọng mẫu. Hãy bật phụ đề hoặc thử lại.");
          }
        },
        onDone: () => {
          if (!mountedRef.current || speakSeqRef.current !== seq) return;
          if (phaseRef.current === "summary") return;
          if (allowAutoListen && handsFreeRef.current && AppState.currentState === "active") {
            autoListenTimerRef.current = setTimeout(() => {
              if (!handsFreeRef.current && seq === speakSeqRef.current) {
                setPhase("idle");
                phaseRef.current = "idle";
                return;
              }
              if (
                mountedRef.current &&
                speakSeqRef.current === seq &&
                phaseRef.current === "speaking"
              ) {
                void beginListening();
              }
            }, 320);
          } else {
            setPhase("idle");
            phaseRef.current = "idle";
          }
        },
      });
    },
    [beginListening, clearAutoTimer, prefs.voiceGender],
  );

  // Instant opening greeting on mount (<0.2s latency)
  useEffect(() => {
    mountedRef.current = true;
    const initialSeq = speakSeqRef.current;
    const listener = AppState.addEventListener("change", (state) => {
      if (state === "background" && !endedRef.current) {
        clearAutoTimer();
        speakSeqRef.current++;
        callId.current++;
        sendingRef.current = false;
        stopSpeaking();
        void voice.cancel();
        setPhase("idle");
        phaseRef.current = "idle";
        setNotice("Đã tạm dừng khi bạn rời màn hình.");
      }
    });
    const t = setTimeout(() => {
      if (speakSeqRef.current !== initialSeq || AppState.currentState === "background") return;
      speakSona(activeScenario.openingEn, true);
    }, 180);
    return () => {
      listener.remove();
      mountedRef.current = false;
      clearTimeout(t);
      clearAutoTimer();
      speakSeqRef.current += 1;
      stopSpeaking();
      void voice.cancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const inCall = phase !== "summary";
  useEffect(() => {
    if (!inCall) return;
    const id = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [inCall]);

  const submitTurn = useCallback(
    async (payload: { audioBase64?: string; mimeType?: string; text?: string }) => {
      if (!mountedRef.current || endedRef.current || sendingRef.current || opening.current) return;
      const id = callId.current;
      clearAutoTimer();
      speakSeqRef.current++;
      stopSpeaking();
      sendingRef.current = true;
      setPhase("thinking");
      phaseRef.current = "thinking";
      setNotice(null);
      setShowHints(false);
      setTipExpanded(false);

      try {
        const history = turnsRef.current.map((t) => ({ role: t.role, text: t.textEn }));
        const res = await sendVoiceTurn({
          ...payload,
          scenario: activeScenario.scenarioPrompt,
          role: activeScenario.role,
          level: prefs.level ?? activeScenario.level,
          name: (user?.user_metadata?.["display_name"] as string | undefined) ?? undefined,
          history,
        });

        if (!mountedRef.current || endedRef.current || id !== callId.current) return;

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
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        speakSona(res.replyEn, !payload.text);
      } catch (e) {
        if (!mountedRef.current || endedRef.current || id !== callId.current) return;
        setNotice(e instanceof Error ? e.message : "Kết nối bị gián đoạn, thử nói lại nhé.");
        setPhase("idle");
        phaseRef.current = "idle";
      } finally {
        if (id === callId.current) sendingRef.current = false;
      }
    },
    [
      activeScenario.level,
      activeScenario.role,
      activeScenario.scenarioPrompt,
      prefs.level,
      speakSona,
      user,
      clearAutoTimer,
    ],
  );

  const finishListeningAndSend = useCallback(async () => {
    if (!mountedRef.current || sendingRef.current || phaseRef.current !== "listening") return;
    const id = callId.current;
    resetVadCounters();
    setPhase("thinking");
    phaseRef.current = "thinking";
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      const audio = await voice.stopAndGetAudio();
      if (!mountedRef.current || endedRef.current || id !== callId.current) return;
      await submitTurn({ audioBase64: audio.base64, mimeType: audio.mimeType });
    } catch (e) {
      if (!mountedRef.current || endedRef.current || id !== callId.current) return;
      setNotice(e instanceof Error ? e.message : "Không thu được âm thanh, thử nói lại nhé.");
      setPhase("idle");
      phaseRef.current = "idle";
    }
  }, [resetVadCounters, submitTurn, voice]);

  // Hands-free VAD (Voice Activity Detection) + 18s safety cap
  useEffect(() => {
    if (phase !== "listening" || !voice.isRecording || sendingRef.current) return;

    if (voice.durationMillis >= 18_000) {
      void finishListeningAndSend();
      return;
    }

    if (!handsFree || typeof voice.meteringDb !== "number") return;

    const db = voice.meteringDb;
    if (db > -32) {
      voiceActiveFramesRef.current += 1;
      if (voiceActiveFramesRef.current >= 2) {
        speechDetectedRef.current = true;
      }
      silenceStartRef.current = null;
    } else if (!speechDetectedRef.current) {
      voiceActiveFramesRef.current = 0;
    } else if (db < -38) {
      if (silenceStartRef.current === null) {
        silenceStartRef.current = Date.now();
      } else if (Date.now() - silenceStartRef.current >= 1700) {
        void finishListeningAndSend();
      }
    }
  }, [
    phase,
    voice.isRecording,
    voice.durationMillis,
    voice.meteringDb,
    handsFree,
    finishListeningAndSend,
  ]);

  const handlePrimaryOrbOrMic = () => {
    if (phase === "thinking" || phase === "summary") return;
    if (phase === "listening") {
      void finishListeningAndSend();
      return;
    }
    // Both "idle" and "speaking" (barge-in interrupt!) jump directly to recording
    void beginListening();
  };

  const handleEndCall = async () => {
    if (endedRef.current) return;
    endedRef.current = true;
    const id = ++callId.current;
    sendingRef.current = false;
    clearAutoTimer();
    speakSeqRef.current += 1;
    stopSpeaking();
    await voice.cancel();
    setPhase("summary");
    phaseRef.current = "summary";

    const spokenTurns = turnsRef.current.filter((t) => t.spoken).length;
    if (spokenTurns > 0) {
      try {
        const res = await recordSession.mutateAsync({
          mode: "conversation",
          label: `Gọi thoại: ${activeScenario.title}`,
          correct: spokenTurns,
          total: spokenTurns,
          words: [],
        });
        if (mountedRef.current && id === callId.current) setSavedXp(res.xp_gained);
      } catch {
        if (mountedRef.current && id === callId.current) setSavedXp(0);
      }
    }
  };

  const cycleRate = () => {
    const idx = RATES.indexOf(rate as (typeof RATES)[number]);
    const next = RATES[(idx + 1) % RATES.length] ?? 0.95;
    setRate(next);
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const cycleCaption = () => {
    setCaptionMode((c) => (c === "both" ? "en" : c === "en" ? "hidden" : "both"));
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const latestBot = useMemo(
    () => [...turns].reverse().find((t) => t.role === "model") ?? turns[0]!,
    [turns],
  );
  const latestUser = useMemo(() => [...turns].reverse().find((t) => t.role === "user"), [turns]);
  const userTurnCount = turns.filter((t) => t.role === "user").length;
  const spokenCount = turns.filter((t) => t.spoken).length;
  const coachedItems = useMemo(() => turns.filter((t) => t.role === "user" && t.tipVi), [turns]);

  // =========================================================================
  // CALL SUMMARY SCREEN
  // =========================================================================
  if (phase === "summary") {
    return (
      <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
        <StatusBar style="light" />
        <ScrollView
          contentContainerStyle={styles.summaryScroll}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.summaryBadge}>
            <Ionicons name="checkmark-circle" size={44} color="#A3E635" />
          </View>
          <Text style={styles.summaryTitle}>
            {userTurnCount > 0 ? "Cuộc hội thoại tuyệt vời!" : "Đã kết thúc cuộc gọi"}
          </Text>
          <Text style={styles.summarySub}>
            {activeScenario.title} · {formatTimer(elapsedSec)}
          </Text>

          <View style={styles.summaryStatRow}>
            <View style={styles.summaryStatCard}>
              <Text style={styles.summaryStatVal}>{spokenCount}</Text>
              <Text style={styles.summaryStatLabel}>Lượt bạn nói</Text>
            </View>
            <View style={styles.summaryStatCard}>
              <Text style={[styles.summaryStatVal, { color: "#A3E635" }]}>
                {savedXp !== null ? `+${savedXp}` : spokenCount > 0 ? "…" : "0"}
              </Text>
              <Text style={styles.summaryStatLabel}>XP nhận được</Text>
            </View>
            <View style={styles.summaryStatCard}>
              <Text style={styles.summaryStatVal}>{formatTimer(elapsedSec)}</Text>
              <Text style={styles.summaryStatLabel}>Thời lượng</Text>
            </View>
          </View>

          {coachedItems.length > 0 && (
            <View style={styles.summaryTipsBox}>
              <Text style={styles.summaryTipsTitle}>Điểm nâng cấp tự nhiên trong cuộc gọi</Text>
              {coachedItems.map((item) => (
                <View key={item.id} style={styles.summaryTipRow}>
                  <Text style={styles.summaryTipUser}>Bạn nói: “{item.textEn}”</Text>
                  {item.betterEn && (
                    <Pressable
                      onPress={() => void speak(item.betterEn!, 0.9)}
                      style={styles.summaryBetterRow}
                    >
                      <Ionicons name="volume-high" size={14} color="#A3E635" />
                      <Text style={styles.summaryTipBetter}>{item.betterEn}</Text>
                    </Pressable>
                  )}
                  <Text style={styles.summaryTipNote}>💡 {item.tipVi}</Text>
                </View>
              ))}
            </View>
          )}

          <View style={{ width: "100%", gap: 10, marginTop: 12 }}>
            <Pressable
              onPress={() => {
                callId.current++;
                endedRef.current = false;
                setDraft("");
                setTyping(false);
                setElapsedSec(0);
                setSavedXp(null);
                setNotice(null);
                setTurns([
                  {
                    id: `open-${Date.now()}`,
                    role: "model",
                    textEn: activeScenario.openingEn,
                    textVi: activeScenario.openingVi,
                  },
                ]);
                setSuggestions(activeScenario.initialSuggestions);
                speakSona(activeScenario.openingEn, true);
              }}
              style={styles.summaryPrimaryBtn}
            >
              <Ionicons name="call" size={18} color="#FFFFFF" />
              <Text style={styles.summaryPrimaryText}>Gọi thêm lượt nữa</Text>
            </Pressable>
            <Pressable onPress={() => router.back()} style={styles.summaryGhostBtn}>
              <Text style={styles.summaryGhostText}>Quay lại ứng dụng</Text>
            </Pressable>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // =========================================================================
  // LIVE CALL STUDIO SCREEN
  // =========================================================================
  const statusLabel =
    phase === "listening"
      ? handsFree
        ? "Đang nghe bạn nói… (tự gửi khi ngừng)"
        : "Đang nghe bạn nói… bấm nút giữa khi xong"
      : phase === "speaking"
        ? "Sona đang nói · chạm quả cầu để ngắt lời"
        : phase === "thinking"
          ? "Sona đang nghe & chuẩn bị đáp lại…"
          : "Chạm Micro bên dưới để trả lời";

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <StatusBar style="light" />

      {/* Top Studio Bar */}
      <View style={styles.topBar}>
        <View style={styles.scenarioPill}>
          <View
            style={[
              styles.liveDot,
              { backgroundColor: phase === "listening" ? "#A3E635" : "#38BDF8" },
            ]}
          />
          <Text style={styles.scenarioTitle} numberOfLines={1}>
            {activeScenario.title}
          </Text>
          <Text style={styles.timerText}>{formatTimer(elapsedSec)}</Text>
        </View>

        <View style={styles.topActions}>
          <Pressable onPress={cycleRate} style={styles.topChip}>
            <Text style={styles.topChipText}>{rate}x</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              setHandsFree((v) => !v);
              void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
            style={[styles.topChip, handsFree && styles.topChipActive]}
          >
            <Ionicons
              name={handsFree ? "radio" : "hand-left-outline"}
              size={13}
              color={handsFree ? "#09122D" : "#CBD5E1"}
            />
            <Text style={[styles.topChipText, handsFree && { color: "#09122D" }]}>
              {handsFree ? "Rảnh tay" : "Thủ công"}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Center Stage: Voice Orb + Status + Live Subtitles */}
      <ScrollView contentContainerStyle={styles.stage} showsVerticalScrollIndicator={false}>
        <VoiceOrb state={phase} level={voice.level} onPress={handlePrimaryOrbOrMic} />

        <Text style={[styles.statusLabel, phase === "listening" && { color: "#A3E635" }]}>
          {statusLabel}
        </Text>

        {phase === "listening" && (
          <Pressable
            onPress={() => {
              speakSeqRef.current++;
              void voice.cancel();
              setPhase("idle");
              phaseRef.current = "idle";
            }}
          >
            <Text style={{ color: "#FFFFFF", padding: 8 }}>
              Hủy bản ghi · {Math.floor(voice.durationMillis / 1000)}/18 giây
            </Text>
          </Pressable>
        )}
        {/* Live Floating Caption Card */}
        <View style={styles.captionCard}>
          <View style={styles.captionHeader}>
            <Text style={styles.captionSpeaker}>Sona · Lượt {Math.max(1, userTurnCount + 1)}</Text>
            <View style={{ flexDirection: "row", gap: 6 }}>
              <Pressable
                disabled={phase === "listening" || phase === "thinking"}
                onPress={() => speakSona(latestBot.textEn, false)}
                style={styles.miniGlassBtn}
              >
                <Ionicons name="volume-high" size={13} color="#93C5FD" />
                <Text style={styles.miniGlassText}>Nghe lại</Text>
              </Pressable>
              <Pressable onPress={cycleCaption} style={styles.miniGlassBtn}>
                <Ionicons
                  name={captionMode === "hidden" ? "eye-off-outline" : "text-outline"}
                  size={13}
                  color="#CBD5E1"
                />
                <Text style={styles.miniGlassText}>
                  {captionMode === "both"
                    ? "Anh + Việt"
                    : captionMode === "en"
                      ? "Chỉ Anh"
                      : "Ẩn chữ"}
                </Text>
              </Pressable>
            </View>
          </View>

          {captionMode === "hidden" ? (
            <Pressable onPress={() => setCaptionMode("en")} style={{ paddingVertical: 10 }}>
              <Text style={styles.hiddenCaptionText}>
                🎧 Đang ẩn phụ đề để luyện nghe thuần — chạm để hiện chữ tiếng Anh
              </Text>
            </Pressable>
          ) : (
            <>
              <Text style={styles.captionEn}>{latestBot.textEn}</Text>
              {captionMode === "both" && !!latestBot.textVi && (
                <Text style={styles.captionVi}>{latestBot.textVi}</Text>
              )}
            </>
          )}

          {/* Expandable 1-error gentle coaching tip from the previous user turn */}
          {latestUser?.tipVi && (
            <Pressable onPress={() => setTipExpanded((v) => !v)} style={styles.coachPill}>
              <View style={styles.coachTopRow}>
                <Text style={styles.coachLabel} numberOfLines={tipExpanded ? undefined : 1}>
                  💡{" "}
                  {latestUser.betterEn
                    ? `Tự nhiên hơn: “${latestUser.betterEn}”`
                    : latestUser.tipVi}
                </Text>
                <Ionicons
                  name={tipExpanded ? "chevron-up" : "chevron-down"}
                  size={14}
                  color="#BEF264"
                />
              </View>
              {tipExpanded && (
                <View style={{ marginTop: 6, gap: 4 }}>
                  <Text style={styles.coachDetail}>Bạn vừa nói: “{latestUser.textEn}”</Text>
                  <Text style={styles.coachDetail}>{latestUser.tipVi}</Text>
                </View>
              )}
            </Pressable>
          )}
        </View>

        {notice && (
          <View style={styles.noticePill}>
            <Text style={styles.noticeText}>{notice}</Text>
          </View>
        )}

        {/* Smart Reply Hints when learner gets stuck */}
        {suggestions.length > 0 && (
          <View style={styles.hintsArea}>
            <Pressable onPress={() => setShowHints((v) => !v)} style={styles.hintToggle}>
              <Ionicons name="bulb-outline" size={14} color="#FDE047" />
              <Text style={styles.hintToggleText}>
                {showHints ? "Ẩn gợi ý trả lời" : "Xem gợi ý trả lời"}
              </Text>
            </Pressable>

            {showHints && (
              <View style={{ gap: 6, width: "100%" }}>
                {suggestions.map((s) => (
                  <View key={s} style={styles.hintChipRow}>
                    <Pressable
                      disabled={phase === "listening" || phase === "thinking"}
                      onPress={() => speakSona(s, false)}
                      style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: 8 }}
                    >
                      <Ionicons name="volume-medium" size={16} color="#93C5FD" />
                      <Text style={styles.hintChipText}>{s}</Text>
                    </Pressable>
                    <Pressable
                      disabled={phase === "thinking" || phase === "listening"}
                      onPress={() => {
                        void submitTurn({ text: s });
                      }}
                      style={styles.hintSendBtn}
                    >
                      <Ionicons name="send" size={13} color="#09122D" />
                    </Pressable>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}
        <Pressable
          disabled={phase === "thinking" || phase === "listening"}
          onPress={() => {
            if (opening.current) return;
            clearAutoTimer();
            speakSeqRef.current++;
            stopSpeaking();
            phaseRef.current = "idle";
            setPhase("idle");
            setTyping(true);
          }}
          style={styles.hintToggle}
        >
          <Ionicons name="chatbox-outline" size={14} color="#CBD5E1" />
          <Text style={styles.hintToggleText}>Gõ câu trả lời</Text>
        </Pressable>
      </ScrollView>
      <Modal
        visible={typing}
        transparent
        animationType="slide"
        onRequestClose={() => setTyping(false)}
      >
        <KeyboardAvoidingView
          behavior="padding"
          style={{ flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.55)" }}
        >
          <View
            style={{
              gap: 14,
              padding: 22,
              paddingBottom: 32,
              backgroundColor: "#0F2140",
              borderTopLeftRadius: 22,
              borderTopRightRadius: 22,
            }}
          >
            <Text style={{ color: "#E2E8F0", fontSize: 16 }}>{latestBot.textEn}</Text>
            <TextInput
              autoFocus
              accessibilityLabel="Câu trả lời"
              placeholder="Nhập câu tiếng Anh…"
              placeholderTextColor="#94A3B8"
              maxLength={300}
              value={draft}
              onChangeText={setDraft}
              style={{
                backgroundColor: "#233759",
                borderRadius: 14,
                color: "white",
                fontSize: 16,
                padding: 15,
              }}
            />
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Pressable onPress={() => setTyping(false)}>
                <Text style={{ color: "white", padding: 12 }}>Quay lại</Text>
              </Pressable>
              <Pressable
                disabled={!draft.trim()}
                onPress={() => {
                  setTyping(false);
                  void submitTurn({ text: draft.trim() });
                }}
              >
                <Text
                  style={{
                    fontWeight: "700",
                    color: "#A3E635",
                    padding: 12,
                    opacity: draft.trim() ? 1 : 0.5,
                  }}
                >
                  Gửi câu trả lời
                </Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
      {/* Bottom Ergonomic Call Controls */}
      <View style={styles.controlsBar}>
        <Pressable
          onPress={() => {
            if (phase === "listening" || phase === "speaking") {
              clearAutoTimer();
              speakSeqRef.current++;
              void voice.cancel();
              stopSpeaking();
              setPhase("idle");
              phaseRef.current = "idle";
            }
            setTranscriptOpen(true);
          }}
          style={styles.sideControl}
        >
          <View style={styles.sideCircle}>
            <Ionicons name="chatbox-ellipses-outline" size={22} color="#E2E8F0" />
            {turns.length > 1 && (
              <View style={styles.countDot}>
                <Text style={styles.countDotText}>{turns.length}</Text>
              </View>
            )}
          </View>
          <Text style={styles.controlCaption}>Nhật ký</Text>
        </Pressable>

        <View style={{ alignItems: "center", gap: 6 }}>
          <Pressable
            onPress={handlePrimaryOrbOrMic}
            disabled={phase === "thinking"}
            style={({ pressed }) => [
              styles.mainMicBtn,
              {
                backgroundColor:
                  phase === "listening" ? "#A3E635" : phase === "thinking" ? "#1E293B" : "#1D63F4",
                transform: [{ scale: pressed ? 0.94 : 1 }],
              },
            ]}
          >
            {phase === "thinking" ? (
              <ActivityIndicator color="#A3E635" size="large" />
            ) : (
              <Ionicons
                name={phase === "listening" ? "stop" : "mic"}
                size={32}
                color={phase === "listening" ? "#09122D" : "#FFFFFF"}
              />
            )}
          </Pressable>
          <Text style={styles.controlCaption}>
            {phase === "listening"
              ? "Xong lượt nói"
              : phase === "speaking"
                ? "Chạm để nói"
                : phase === "thinking"
                  ? "Đang phản hồi"
                  : "Bật mic nói"}
          </Text>
        </View>

        <Pressable onPress={() => void handleEndCall()} style={styles.sideControl}>
          <View style={[styles.sideCircle, { backgroundColor: "#EF4444" }]}>
            <Ionicons
              name="call"
              size={22}
              color="#FFFFFF"
              style={{ transform: [{ rotate: "135deg" }] }}
            />
          </View>
          <Text style={styles.controlCaption}>Kết thúc</Text>
        </Pressable>
      </View>

      {/* Transcript Slide-up Modal */}
      <Modal
        visible={transcriptOpen}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setTranscriptOpen(false)}
      >
        <SafeAreaView style={styles.modalRoot} edges={["top", "bottom"]}>
          <View style={styles.modalHeader}>
            <View>
              <Text style={styles.modalTitle}>Nhật ký cuộc hội thoại</Text>
              <Text style={styles.modalSub}>{activeScenario.title} · chạm câu để nghe lại</Text>
            </View>
            <Pressable onPress={() => setTranscriptOpen(false)} style={styles.modalCloseBtn}>
              <Ionicons name="close" size={20} color="#FFFFFF" />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={styles.modalList}>
            {turns.map((turn) => (
              <View
                key={turn.id}
                style={[styles.logBubble, turn.role === "user" ? styles.logUser : styles.logBot]}
              >
                <Text style={styles.logWho}>{turn.role === "user" ? "Bạn" : "Sona"}</Text>
                <Text style={styles.logEn}>{turn.textEn}</Text>
                {turn.textVi && <Text style={styles.logVi}>{turn.textVi}</Text>}
                {turn.tipVi && (
                  <View style={styles.logTip}>
                    {turn.betterEn && (
                      <Text style={{ color: "#BEF264", fontSize: 12, fontWeight: "700" }}>
                        ✨ {turn.betterEn}
                      </Text>
                    )}
                    <Text style={{ color: "#E2E8F0", fontSize: 12, marginTop: 2 }}>
                      💡 {turn.tipVi}
                    </Text>
                  </View>
                )}
                {turn.role === "model" && (
                  <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
                    <Pressable
                      onPress={() =>
                        void speak(turn.textEn, 0.95, { alt: prefs.voiceGender === "male" })
                      }
                      style={styles.miniGlassBtn}
                    >
                      <Ionicons name="volume-high" size={12} color="#93C5FD" />
                      <Text style={styles.miniGlassText}>1.0x</Text>
                    </Pressable>
                    <Pressable
                      onPress={() =>
                        void speak(turn.textEn, 0.7, { alt: prefs.voiceGender === "male" })
                      }
                      style={styles.miniGlassBtn}
                    >
                      <Text style={styles.miniGlassText}>🐢 0.7x</Text>
                    </Pressable>
                  </View>
                )}
              </View>
            ))}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#09122D",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 8,
    gap: 8,
  },
  scenarioPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(255,255,255,0.08)",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    maxWidth: "56%",
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  scenarioTitle: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
    flexShrink: 1,
  },
  timerText: {
    color: "#94A3B8",
    fontSize: 12,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  topActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  topChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255,255,255,0.10)",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
  },
  topChipActive: {
    backgroundColor: "#A3E635",
  },
  topChipText: {
    color: "#E2E8F0",
    fontSize: 12,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  stage: {
    flexGrow: 1,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
    gap: 12,
  },
  statusLabel: {
    color: "#93C5FD",
    fontSize: 13,
    fontWeight: "700",
    textAlign: "center",
  },
  captionCard: {
    width: "100%",
    backgroundColor: "rgba(255,255,255,0.07)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.11)",
    borderRadius: 22,
    padding: 16,
    gap: 6,
  },
  captionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 2,
  },
  captionSpeaker: {
    color: "#94A3B8",
    fontSize: 12,
    fontWeight: "700",
  },
  miniGlassBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255,255,255,0.09)",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  miniGlassText: {
    color: "#E2E8F0",
    fontSize: 11,
    fontWeight: "700",
  },
  captionEn: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "700",
    lineHeight: 27,
  },
  captionVi: {
    color: "rgba(226, 232, 240, 0.72)",
    fontSize: 14,
    lineHeight: 20,
  },
  hiddenCaptionText: {
    color: "rgba(226, 232, 240, 0.75)",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  coachPill: {
    marginTop: 6,
    backgroundColor: "rgba(163, 230, 53, 0.12)",
    borderWidth: 1,
    borderColor: "rgba(163, 230, 53, 0.28)",
    borderRadius: 14,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  coachTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  coachLabel: {
    flex: 1,
    color: "#D9F99D",
    fontSize: 12,
    fontWeight: "700",
  },
  coachDetail: {
    color: "#E2E8F0",
    fontSize: 12,
    lineHeight: 17,
  },
  noticePill: {
    backgroundColor: "rgba(251, 191, 36, 0.16)",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  noticeText: {
    color: "#FDE68A",
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
  },
  hintsArea: {
    width: "100%",
    alignItems: "center",
    gap: 8,
  },
  hintToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  hintToggleText: {
    color: "#E2E8F0",
    fontSize: 12,
    fontWeight: "700",
  },
  hintChipRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(29, 99, 244, 0.18)",
    borderWidth: 1,
    borderColor: "rgba(96, 165, 250, 0.30)",
    borderRadius: 14,
    paddingVertical: 9,
    paddingHorizontal: 12,
  },
  hintChipText: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },
  hintSendBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#A3E635",
    alignItems: "center",
    justifyContent: "center",
  },
  controlsBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: 22,
    paddingTop: 10,
    paddingBottom: 14,
  },
  sideControl: {
    alignItems: "center",
    gap: 6,
    width: 72,
  },
  sideCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  countDot: {
    position: "absolute",
    top: -2,
    right: -2,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#1D63F4",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  countDotText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "800",
  },
  mainMicBtn: {
    width: 78,
    height: 78,
    borderRadius: 39,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#1D63F4",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 18,
    elevation: 8,
  },
  controlCaption: {
    color: "rgba(226, 232, 240, 0.78)",
    fontSize: 12,
    fontWeight: "700",
  },
  summaryScroll: {
    padding: 24,
    alignItems: "center",
    gap: 14,
  },
  summaryBadge: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: "rgba(163, 230, 53, 0.14)",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 16,
  },
  summaryTitle: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "800",
    textAlign: "center",
    letterSpacing: -0.4,
  },
  summarySub: {
    color: "#94A3B8",
    fontSize: 14,
    fontWeight: "600",
  },
  summaryStatRow: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
    marginTop: 6,
  },
  summaryStatCard: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.07)",
    borderRadius: 18,
    padding: 14,
    alignItems: "center",
  },
  summaryStatVal: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  summaryStatLabel: {
    color: "#94A3B8",
    fontSize: 11,
    fontWeight: "600",
    marginTop: 4,
  },
  summaryTipsBox: {
    width: "100%",
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 20,
    padding: 16,
    gap: 12,
  },
  summaryTipsTitle: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },
  summaryTipRow: {
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.08)",
    paddingTop: 10,
    gap: 4,
  },
  summaryTipUser: {
    color: "#94A3B8",
    fontSize: 13,
  },
  summaryBetterRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  summaryTipBetter: {
    color: "#A3E635",
    fontSize: 14,
    fontWeight: "700",
    flex: 1,
  },
  summaryTipNote: {
    color: "#E2E8F0",
    fontSize: 12,
    lineHeight: 18,
  },
  summaryPrimaryBtn: {
    height: 52,
    borderRadius: 16,
    backgroundColor: "#1D63F4",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  summaryPrimaryText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
  summaryGhostBtn: {
    height: 48,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.09)",
    alignItems: "center",
    justifyContent: "center",
  },
  summaryGhostText: {
    color: "#E2E8F0",
    fontSize: 15,
    fontWeight: "700",
  },
  modalRoot: {
    flex: 1,
    backgroundColor: "#0B1535",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.1)",
  },
  modalTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "800",
  },
  modalSub: {
    color: "#94A3B8",
    fontSize: 12,
    marginTop: 2,
  },
  modalCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  modalList: {
    padding: 16,
    gap: 12,
  },
  logBubble: {
    borderRadius: 18,
    padding: 14,
    maxWidth: "90%",
  },
  logBot: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  logUser: {
    alignSelf: "flex-end",
    backgroundColor: "rgba(29, 99, 244, 0.35)",
  },
  logWho: {
    color: "#93C5FD",
    fontSize: 11,
    fontWeight: "800",
    marginBottom: 4,
  },
  logEn: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
    lineHeight: 21,
  },
  logVi: {
    color: "rgba(226,232,240,0.72)",
    fontSize: 13,
    marginTop: 4,
  },
  logTip: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.12)",
  },
});
