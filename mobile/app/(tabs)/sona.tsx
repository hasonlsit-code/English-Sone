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
import { useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { getTrack } from "@/data/curriculum";
import { TUTOR_LIMITS, TUTOR_MODES, type TutorMessage, type TutorMode } from "@/lib/tutor";
import { RichText, speakableEnglish } from "@mobile/components/RichText";
import { useAuth } from "@mobile/lib/auth";
import { useVoiceRecorder } from "@mobile/lib/listen";
import { usePrefs } from "@mobile/lib/progress";
import { askSona } from "@mobile/lib/sona";
import { speak, stopSpeaking } from "@mobile/lib/speech";
import { useTheme } from "@mobile/lib/theme";

const TAB_MODES = TUTOR_MODES.filter((m) => !m.hiddenTab);

export default function SonaTabScreen() {
  const t = useTheme();
  const { user } = useAuth();
  const prefs = usePrefs();
  const params = useLocalSearchParams<{
    mode?: string;
    topic?: string;
    openingEn?: string;
    openingVi?: string;
  }>();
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
      setMode(m);
      if (m === "mission" && params.openingEn) {
        setMessages([
          {
            role: "model",
            text: `Nhiệm vụ thực chiến bắt đầu!\n**${params.openingEn}**\n*(${params.openingVi ?? ""})*`,
          },
        ]);
        void speak(params.openingEn, 0.92);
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

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={["top"]}>
      {/* Top Sona Bar */}
      <View style={[styles.topBar, { backgroundColor: t.obsidian }]}>
        <View style={styles.topRow}>
          <View style={styles.sonaDot}>
            <Ionicons name="sparkles" size={18} color="#FFFFFF" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.topTitle}>Trợ lý AI Sona</Text>
            <Text style={styles.topSub}>Luyện hội thoại &amp; sửa câu tự nhiên</Text>
          </View>
          {messages.length > 0 && (
            <Pressable
              onPress={() => {
                stopSpeaking();
                setMessages([]);
                setError(null);
              }}
              style={styles.resetBtn}
            >
              <Ionicons name="refresh" size={18} color="#FFFFFF" />
            </Pressable>
          )}
        </View>

        <View style={styles.modeRow}>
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
                style={[styles.modePill, active && { backgroundColor: "#FFFFFF" }]}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: "700",
                    color: active ? "#111116" : "rgba(255,255,255,0.78)",
                  }}
                  numberOfLines={1}
                >
                  {m.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={10}
      >
        <ScrollView
          ref={scrollRef}
          style={{ flex: 1 }}
          contentContainerStyle={styles.chatList}
          keyboardShouldPersistTaps="handled"
        >
          {messages.length === 0 ? (
            <View style={{ gap: 10 }}>
              <View style={[styles.bubbleBot, { backgroundColor: t.card, borderColor: t.border }]}>
                <RichText text={modeInfo.hint} color={t.text} codeBg={t.secondary} />
              </View>
              {modeInfo.starters.map((s) => (
                <Pressable
                  key={s}
                  onPress={() => void send(s)}
                  style={[styles.starterBtn, { backgroundColor: t.card, borderColor: t.border }]}
                >
                  <Text style={{ color: t.text, fontSize: 14, fontWeight: "600" }}>{s}</Text>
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
                  style={[styles.bubbleBot, { backgroundColor: t.card, borderColor: t.border }]}
                >
                  <RichText text={m.text} color={t.text} codeBg={t.secondary} />
                  {enAudio.length > 0 && (
                    <Pressable
                      onPress={() => void speak(enAudio, 0.92)}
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  topBar: { paddingHorizontal: 18, paddingTop: 12, paddingBottom: 14 },
  topRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  sonaDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#4338CA",
    alignItems: "center",
    justifyContent: "center",
  },
  topTitle: { color: "#FFFFFF", fontSize: 16, fontWeight: "800" },
  topSub: { color: "rgba(255,255,255,0.7)", fontSize: 12 },
  resetBtn: { padding: 8, borderRadius: 12, backgroundColor: "rgba(255,255,255,0.12)" },
  modeRow: {
    flexDirection: "row",
    gap: 6,
    marginTop: 12,
    backgroundColor: "rgba(255,255,255,0.1)",
    padding: 4,
    borderRadius: 14,
  },
  modePill: { flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: "center" },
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
  starterBtn: { borderWidth: 1, borderRadius: 16, padding: 14 },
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
