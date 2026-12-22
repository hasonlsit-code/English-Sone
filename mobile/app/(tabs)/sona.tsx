import { useEffect, useRef, useState, type ComponentRef } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { getTrack } from "@/data/curriculum";
import { TUTOR_LIMITS, TUTOR_MODES, type TutorMessage, type TutorMode } from "@/lib/tutor";
import { RichText, speakableEnglish } from "@mobile/components/RichText";
import { VOICE_SCENARIOS } from "@mobile/data/voiceScenarios";
import { useAuth } from "@mobile/lib/auth";
import { useVoiceRecorder } from "@mobile/lib/listen";
import { usePrefs } from "@mobile/lib/progress";
import { askSona } from "@mobile/lib/sona";
import { speak, stopSpeaking } from "@mobile/lib/speech";
import { useTheme } from "@mobile/lib/theme";

const TAB_MODES = TUTOR_MODES.filter((m) => !m.hiddenTab);

export default function SonaTabScreen() {
  const t = useTheme();
  const router = useRouter();
  const { user } = useAuth();
  const prefs = usePrefs();
  const params = useLocalSearchParams<{
    mode?: string;
    topic?: string;
    openingEn?: string;
    openingVi?: string;
  }>();

  const [hub, setHub] = useState<"call" | "chat">(params.mode ? "chat" : "call");
  const [mode, setMode] = useState<TutorMode>("ask");
  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const voice = useVoiceRecorder();

  useEffect(() => {
    if (params.mode && ["ask", "roleplay", "correct", "ielts", "mission"].includes(params.mode)) {
      const m = params.mode as TutorMode;
      setHub("chat");
      setMode(m);
      if (m === "mission" && params.openingEn) {
        setMessages([
          {
            role: "model",
            text: `Nhiệm vụ thực chiến bắt đầu!\n**${params.openingEn}**\n*(${params.openingVi ?? ""})*`,
          },
        ]);
        void speak(params.openingEn, prefs.voiceRate ?? 0.92, {
          alt: prefs.voiceGender === "male",
        });
      } else if (params.topic) {
        setMessages([]);
        void send(params.topic, m, []);
      }
    }
    return () => {
      stopSpeaking();
      void voice.cancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.mode, params.topic, params.openingEn]);

  const modeInfo = TUTOR_MODES.find((m) => m.id === mode) ?? TUTOR_MODES[0]!;

  const send = async (text: string, targetMode: TutorMode = mode, base?: TutorMessage[]) => {
    const clean = text.trim().slice(0, TUTOR_LIMITS.chars);
    if (!clean || busy) return;
    setError(null);
    setInput("");
    const nextHistory: TutorMessage[] = [...(base ?? messages), { role: "user", text: clean }];
    setMessages(nextHistory);
    setBusy(true);
    try {
      const track = getTrack(prefs.track ?? "core");
      const reply = await askSona({
        mode: targetMode,
        messages: nextHistory.slice(-TUTOR_LIMITS.history),
        context: {
          level: prefs.level,
          track: track?.title,
          scenario: targetMode === "roleplay" ? nextHistory[0]?.text : params.topic,
          name: (user?.user_metadata?.["display_name"] as string | undefined) ?? undefined,
        },
      });
      setMessages([...nextHistory, { role: "model", text: reply }]);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sona chưa trả lời được.");
      setMessages(base ?? messages);
      setInput(clean);
    } finally {
      setBusy(false);
    }
  };

  const toggleMic = async () => {
    setError(null);
    if (voice.status === "transcribing") return;
    try {
      if (voice.status === "recording") {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        const transcript = await voice.stopAndTranscribe(mode === "ask" ? "vi-VN" : "en-US");
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      } else {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        await voice.startRecording();
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không thu âm được.");
    }
  };

  const launchCall = (scenarioId: string) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    stopSpeaking();
    router.push({ pathname: "/voice-call", params: { scenarioId } });
  };

  const freeTalk = VOICE_SCENARIOS[0]!;
  const scenarioGrid = VOICE_SCENARIOS.slice(1);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={["top"]}>
      {/* Studio Top Header + Dual Mode Switcher */}
      <View style={styles.headerWrap}>
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: t.text }]}>Luyện giao tiếp cùng Sona</Text>
            <Text style={{ color: t.muted, fontSize: 13, marginTop: 2 }}>
              Bật mic nói trực tiếp hoặc chat sửa câu bản xứ
            </Text>
          </View>
          {hub === "chat" && messages.length > 0 && (
            <Pressable
              onPress={() => {
                stopSpeaking();
                setMessages([]);
                setError(null);
              }}
              style={[styles.resetPill, { backgroundColor: t.secondary }]}
            >
              <Ionicons name="refresh" size={16} color={t.text} />
            </Pressable>
          )}
        </View>

        <View style={[styles.hubSwitch, { backgroundColor: t.secondary }]}>
          <Pressable
            onPress={() => {
              stopSpeaking();
              setHub("call");
              void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
            style={[
              styles.hubTab,
              hub === "call" && [styles.hubTabActive, { backgroundColor: t.card }],
            ]}
          >
            <Ionicons
              name="call"
              size={15}
              color={hub === "call" ? t.primary : t.muted}
            />
            <Text style={[styles.hubTabText, { color: hub === "call" ? t.text : t.muted }]}>
              Gọi trực tiếp
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              setHub("chat");
              void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
            style={[
              styles.hubTab,
              hub === "chat" && [styles.hubTabActive, { backgroundColor: t.card }],
            ]}
          >
            <Ionicons
              name="chatbubbles"
              size={15}
              color={hub === "chat" ? t.primary : t.muted}
            />
            <Text style={[styles.hubTabText, { color: hub === "chat" ? t.text : t.muted }]}>
              Chat &amp; Sửa câu
            </Text>
          </Pressable>
        </View>
      </View>

      {hub === "call" ? (
        <ScrollView contentContainerStyle={styles.callHubScroll} showsVerticalScrollIndicator={false}>
          {/* Flagship Free-Talk Voice Banner */}
          <View style={[styles.callHero, { backgroundColor: t.navyHero }, t.cardShadow]}>
            <View style={styles.liveBadge}>
              <View style={[styles.liveDot, { backgroundColor: t.spark }]} />
              <Text style={styles.liveBadgeText}>Hội thoại trực tiếp hai chiều</Text>
            </View>

            <Text style={styles.callHeroTitle}>{freeTalk.title}</Text>
            <Text style={styles.callHeroSub}>
              Bật micro nói tự nhiên như gọi điện. Sona nghe trực tiếp, đáp lại bằng giọng Mỹ và gợi ý sửa lỗi nhẹ nhàng.
            </Text>

            <Pressable
              onPress={() => launchCall(freeTalk.id)}
              style={({ pressed }) => [
                styles.callHeroBtn,
                { backgroundColor: t.primary, transform: [{ scale: pressed ? 0.97 : 1 }] },
              ]}
            >
              <Ionicons name="mic" size={18} color={t.spark} />
              <Text style={styles.callHeroBtnText}>Bắt đầu gọi ngay</Text>
              <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
            </Pressable>
          </View>

          {/* 2-Column Real-Life Scenarios */}
          <View style={{ gap: 12 }}>
            <Text style={[styles.sectionTitle, { color: t.text }]}>Chọn tình huống thực tế</Text>
            <View style={styles.grid}>
              {scenarioGrid.map((sc) => (
                <Pressable
                  key={sc.id}
                  onPress={() => launchCall(sc.id)}
                  style={({ pressed }) => [
                    styles.scCard,
                    {
                      backgroundColor: t.card,
                      borderColor: t.border,
                      transform: [{ scale: pressed ? 0.97 : 1 }],
                    },
                    t.cardShadow,
                  ]}
                >
                  <View style={styles.scTop}>
                    <View style={[styles.scIcon, { backgroundColor: `${sc.color}18` }]}>
                      <Ionicons name={sc.icon} size={20} color={sc.color} />
                    </View>
                    <View style={[styles.lvChip, { backgroundColor: t.secondary }]}>
                      <Text style={{ color: t.muted, fontSize: 10, fontWeight: "800" }}>
                        {sc.level}
                      </Text>
                    </View>
                  </View>

                  <Text style={[styles.scTitle, { color: t.text }]} numberOfLines={1}>
                    {sc.title}
                  </Text>
                  <Text style={{ color: t.muted, fontSize: 12, lineHeight: 17 }} numberOfLines={2}>
                    {sc.subtitle}
                  </Text>

                  <View style={styles.scFoot}>
                    <Text style={{ color: t.primary, fontSize: 12, fontWeight: "800" }}>
                      Gọi ngay
                    </Text>
                    <Ionicons name="arrow-forward" size={13} color={t.primary} />
                  </View>
                </Pressable>
              ))}
            </View>
          </View>
        </ScrollView>
      ) : (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          keyboardVerticalOffset={10}
        >
          {/* Chat Mode Chips */}
          <View style={styles.chatModeBar}>
            {TAB_MODES.map((m) => {
              const active = mode === m.id;
              return (
                <Pressable
                  key={m.id}
                  onPress={() => {
                    stopSpeaking();
                    setMode(m.id);
                    setMessages([]);
                    setError(null);
                  }}
                  style={[
                    styles.modeChip,
                    {
                      backgroundColor: active ? t.primary : t.card,
                      borderColor: active ? t.primary : t.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: "700",
                      color: active ? "#FFFFFF" : t.muted,
                    }}
                    numberOfLines={1}
                  >
                    {m.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <ScrollView
            ref={scrollRef}
            style={{ flex: 1 }}
            contentContainerStyle={styles.chatList}
            keyboardShouldPersistTaps="handled"
          >
            {messages.length === 0 ? (
              <View style={{ gap: 10 }}>
                <View
                  style={[
                    styles.bubbleBot,
                    { backgroundColor: t.card, borderColor: t.border },
                    t.cardShadow,
                  ]}
                >
                  <RichText text={modeInfo.hint} color={t.text} codeBg={t.secondary} />
                </View>
                {modeInfo.starters.map((s) => (
                  <Pressable
                    key={s}
                    onPress={() => void send(s)}
                    style={[
                      styles.starterBtn,
                      { backgroundColor: t.card, borderColor: t.border },
                    ]}
                  >
                    <Text style={{ color: t.text, fontSize: 14, fontWeight: "600", flex: 1 }}>
                      {s}
                    </Text>
                    <Ionicons name="arrow-up-circle" size={20} color={t.primary} />
                  </Pressable>
                ))}
              </View>
            ) : (
              messages.map((m, i) => {
                if (m.role === "user") {
                  return (
                    <View key={i} style={[styles.bubbleUser, { backgroundColor: t.primary }]}>
                      <Text style={{ color: "#FFFFFF", fontSize: 15, lineHeight: 21 }}>{m.text}</Text>
                    </View>
                  );
                }
                const enAudio = speakableEnglish(m.text);
                return (
                  <View
                    key={i}
                    style={[
                      styles.bubbleBot,
                      { backgroundColor: t.card, borderColor: t.border },
                      t.cardShadow,
                    ]}
                  >
                    <RichText text={m.text} color={t.text} codeBg={t.secondary} />
                    {enAudio.length > 0 && (
                      <Pressable
                        onPress={() =>
                          void speak(enAudio, prefs.voiceRate ?? 0.92, {
                            alt: prefs.voiceGender === "male",
                          })
                        }
                        style={[styles.listenChip, { backgroundColor: t.primarySoft }]}
                      >
                        <Ionicons name="volume-high" size={14} color={t.primary} />
                        <Text style={{ color: t.primary, fontSize: 12, fontWeight: "700" }}>
                          Nghe câu tiếng Anh
                        </Text>
                      </Pressable>
                    )}
                  </View>
                );
              })
            )}

            {busy && (
              <View
                style={[
                  styles.bubbleBot,
                  { backgroundColor: t.card, borderColor: t.border, width: 90 },
                ]}
              >
                <ActivityIndicator color={t.primary} />
              </View>
            )}
            {error && (
              <View style={{ backgroundColor: t.destructiveSoft, borderRadius: 14, padding: 12 }}>
                <Text style={{ color: t.destructive, fontSize: 13, fontWeight: "600" }}>{error}</Text>
              </View>
            )}
          </ScrollView>

          {/* Native Composer */}
          <View style={[styles.composerWrap, { backgroundColor: t.card, borderTopColor: t.border }]}>
            <Pressable
              onPress={() => void toggleMic()}
              disabled={voice.status === "transcribing"}
              style={[
                styles.iconBtn,
                {
                  backgroundColor:
                    voice.status === "recording"
                      ? t.destructive
                      : voice.status === "transcribing"
                        ? t.primarySoft
                        : t.secondary,
                },
              ]}
            >
              {voice.status === "transcribing" ? (
                <ActivityIndicator size="small" color={t.primary} />
              ) : (
                <Ionicons
                  name={voice.status === "recording" ? "stop" : "mic"}
                  size={20}
                  color={voice.status === "recording" ? "#FFFFFF" : t.text}
                />
              )}
            </Pressable>
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder={
                voice.status === "recording"
                  ? "Đang ghi âm… bấm ■ để chuyển thành chữ"
                  : voice.status === "transcribing"
                    ? "Đang nhận diện giọng nói…"
                    : modeInfo.placeholder
              }
              placeholderTextColor={t.muted}
              multiline
              maxLength={TUTOR_LIMITS.chars}
              style={[
                styles.composerInput,
                { backgroundColor: t.bg, color: t.text, borderColor: t.border },
              ]}
            />
            <Pressable
              onPress={() => void send(input)}
              disabled={busy || !input.trim() || voice.status !== "idle"}
              style={[
                styles.iconBtn,
                {
                  backgroundColor: t.primary,
                  opacity: busy || !input.trim() || voice.status !== "idle" ? 0.45 : 1,
                },
              ]}
            >
              <Ionicons name="arrow-up" size={20} color="#FFFFFF" />
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  headerWrap: { paddingHorizontal: 18, paddingTop: 10, paddingBottom: 10, gap: 12 },
  headerRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  title: { fontSize: 23, fontWeight: "800", letterSpacing: -0.5 },
  resetPill: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  hubSwitch: { flexDirection: "row", borderRadius: 15, padding: 4, gap: 4 },
  hubTab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
  },
  hubTabActive: {
    shadowColor: "#09122D",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  hubTabText: { fontSize: 13, fontWeight: "800" },
  callHubScroll: { paddingHorizontal: 18, paddingTop: 6, paddingBottom: 34, gap: 20 },
  callHero: {
    borderRadius: 28,
    padding: 22,
    gap: 12,
  },
  liveBadge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: "rgba(163, 230, 53, 0.14)",
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
  },
  liveDot: { width: 7, height: 7, borderRadius: 4 },
  liveBadgeText: { color: "#D9F99D", fontSize: 12, fontWeight: "700" },
  callHeroTitle: { color: "#FFFFFF", fontSize: 23, fontWeight: "800", letterSpacing: -0.4 },
  callHeroSub: { color: "rgba(226, 232, 240, 0.78)", fontSize: 14, lineHeight: 20 },
  callHeroBtn: {
    marginTop: 4,
    height: 50,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  callHeroBtnText: { color: "#FFFFFF", fontSize: 15, fontWeight: "800" },
  sectionTitle: { fontSize: 18, fontWeight: "800", letterSpacing: -0.3 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  scCard: {
    width: "48%",
    borderWidth: 1,
    borderRadius: 20,
    padding: 15,
    gap: 8,
  },
  scTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  scIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  lvChip: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  scTitle: { fontSize: 15, fontWeight: "800", marginTop: 2 },
  scFoot: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4 },
  chatModeBar: {
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 18,
    paddingBottom: 8,
  },
  modeChip: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 8,
    alignItems: "center",
  },
  chatList: { padding: 16, gap: 12, paddingBottom: 24 },
  bubbleUser: {
    alignSelf: "flex-end",
    maxWidth: "85%",
    borderRadius: 18,
    borderBottomRightRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  bubbleBot: {
    alignSelf: "flex-start",
    maxWidth: "90%",
    borderWidth: 1,
    borderRadius: 18,
    borderTopLeftRadius: 4,
    padding: 14,
  },
  starterBtn: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  listenChip: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    marginTop: 10,
  },
  composerWrap: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    padding: 10,
    borderTopWidth: 1,
  },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  composerInput: {
    flex: 1,
    minHeight: 42,
    maxHeight: 110,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
  },
});
