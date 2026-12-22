import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { EXERCISE_LABELS, type Exercise } from "@/lib/curriculum";
import { saigonToday, type ProgressMap } from "@/lib/srs";
import { reviewRound } from "@/lib/study";
import { OrderExercise } from "@mobile/components/OrderExercise";
import { useRecordSession, useWordProgress, usePrefs } from "@mobile/lib/progress";
import { speak, stopSpeaking } from "@mobile/lib/speech";
import { useTheme } from "@mobile/lib/theme";

export default function ReviewScreen() {
  const t = useTheme();
  const progress = useWordProgress();
  if (progress.isLoading) return <ActivityIndicator style={{ flex: 1 }} color={t.primary} />;
  if (progress.isError && !progress.data)
    return (
      <SafeAreaView
        style={{ flex: 1, padding: 18, justifyContent: "center", gap: 16, backgroundColor: t.bg }}
      >
        <Text style={{ color: t.text, textAlign: "center" }}>Không tải được lịch ôn.</Text>
        <Pressable
          style={[styles.primaryBtn, { backgroundColor: t.primary }]}
          onPress={() => void progress.refetch()}
        >
          <Text style={styles.primaryBtnText}>Thử lại</Text>
        </Pressable>
        <BackButton />
      </SafeAreaView>
    );
  return <ReviewSession progress={progress.data ?? {}} />;
}

function BackButton() {
  const router = useRouter();
  const t = useTheme();
  return (
    <Pressable
      style={[styles.primaryBtn, { backgroundColor: t.primarySoft }]}
      onPress={() => router.back()}
    >
      <Text style={{ color: t.primary, fontWeight: "700" }}>Quay lại</Text>
    </Pressable>
  );
}

function ReviewSession({ progress }: { progress: ProgressMap }) {
  const t = useTheme();
  const router = useRouter();
  const prefs = usePrefs();
  const record = useRecordSession();
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  // Freeze this round while React Query refreshes progress in the background.
  const [{ items, extra }] = useState(() =>
    reviewRound(progress, saigonToday(), prefs.track ?? "core", false),
  );
  const [retries, setRetries] = useState<Exercise[]>([]);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const resultsRef = useRef<{ id: string; correct: boolean }[]>([]);

  const retry = idx >= items.length;
  const current = retry ? retries[idx - items.length] : items[idx];
  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
    return () => stopSpeaking();
  }, [idx, done]);

  const save = () => {
    const answers = resultsRef.current;
    record.mutate({
      mode: "review",
      label: extra ? "Ôn nhanh mẫu câu" : "Ôn tập mẫu câu SRS",
      correct: answers.filter((a) => a.correct).length,
      total: answers.length,
      // Early practice must not reschedule upcoming reviews or introduce new cards.
      words: extra ? [] : answers,
    });
  };

  if (done) {
    const right = resultsRef.current.filter((r) => r.correct).length;
    return (
      <SafeAreaView
        style={{ flex: 1, backgroundColor: t.bg, padding: 20, justifyContent: "center" }}
      >
        <View
          style={[
            styles.card,
            { backgroundColor: t.card, borderColor: t.border, alignItems: "center" },
          ]}
        >
          <Ionicons name="sparkles" size={44} color={t.primary} />
          <Text style={{ color: t.text, fontSize: 24, fontWeight: "800", marginTop: 10 }}>
            Hoàn thành lượt ôn!
          </Text>
          <Text style={{ color: t.muted, fontSize: 15, marginTop: 6 }}>
            Đúng {right}/{resultsRef.current.length} mẫu câu
          </Text>
          {record.isError && (
            <Pressable onPress={save} style={{ padding: 14 }}>
              <Text style={{ color: t.destructive, fontWeight: "700" }}>
                Chưa lưu được. Chạm để thử lại
              </Text>
            </Pressable>
          )}
          <Pressable
            onPress={() => router.back()}
            style={[
              styles.primaryBtn,
              { backgroundColor: t.primary, width: "100%", marginTop: 20 },
            ]}
          >
            <Text style={styles.primaryBtnText}>Quay lại</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const nextStep = (ok: boolean) => {
    const key = current && "key" in current ? current.key : undefined;
    if (key && !retry) resultsRef.current.push({ id: key, correct: ok });
    const repeat = current && !retry && !ok;
    if (repeat) setRetries([...retries, current]);
    setPicked(null);
    if (!repeat && idx + 1 >= items.length + retries.length) {
      save();
      setDone(true);
    } else {
      setIdx((n) => n + 1);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={["top", "bottom"]}>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} style={{ padding: 6 }}>
          <Ionicons name="close" size={24} color={t.muted} />
        </Pressable>
        <Text style={{ color: t.text, fontWeight: "700", fontSize: 14 }}>
          {retry ? "Thử lại câu sai" : extra ? "Ôn nhanh" : "Ôn tập"} · {idx + 1}/
          {items.length + retries.length}
        </Text>
      </View>

      <ScrollView ref={scroll} contentContainerStyle={{ padding: 18, gap: 14 }}>
        {extra && idx === 0 && (
          <Text style={{ fontSize: 14, color: t.muted }}>
            Chưa có câu đến hạn. Lượt ôn nhanh này giữ nguyên lịch ôn của bạn.
          </Text>
        )}
        {current?.kind === "order" && <OrderExercise key={idx} item={current} onNext={nextStep} />}
        {current &&
          (current.kind === "listen" ||
            current.kind === "translate" ||
            current.kind === "cloze" ||
            current.kind === "vietlish") && (
            <>
              <Text style={{ color: t.primary, fontSize: 12, fontWeight: "800" }}>
                {EXERCISE_LABELS[current.kind].toUpperCase()}
              </Text>
              <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
                {current.kind === "listen" ? (
                  <Pressable
                    onPress={() => void speak(current.en, 0.9)}
                    style={[styles.audioBtn, { backgroundColor: t.primary }]}
                  >
                    <Ionicons name="volume-high" size={28} color="#FFFFFF" />
                  </Pressable>
                ) : current.kind === "cloze" ? (
                  <Text
                    style={{ color: t.text, fontSize: 19, fontWeight: "800", textAlign: "center" }}
                  >
                    {current.before} _____ {current.after}
                  </Text>
                ) : (
                  <Text
                    style={{ color: t.text, fontSize: 19, fontWeight: "800", textAlign: "center" }}
                  >
                    {current.vi}
                  </Text>
                )}
              </View>

              {current.options.map((opt) => {
                const answered = picked !== null;
                const right = opt === current.answer;
                const wrong = picked === opt && !right;
                return (
                  <Pressable
                    key={opt}
                    disabled={answered}
                    onPress={() => {
                      setPicked(opt);
                      void Haptics.notificationAsync(
                        right
                          ? Haptics.NotificationFeedbackType.Success
                          : Haptics.NotificationFeedbackType.Error,
                      );
                    }}
                    style={[
                      styles.optBtn,
                      {
                        backgroundColor:
                          answered && right ? t.successSoft : wrong ? t.destructiveSoft : t.card,
                        borderColor:
                          answered && right ? t.success : wrong ? t.destructive : t.border,
                      },
                    ]}
                  >
                    <Text style={{ color: t.text, fontSize: 15, fontWeight: "600" }}>{opt}</Text>
                  </Pressable>
                );
              })}

              {picked !== null && (
                <View style={{ gap: 10 }}>
                  <Text style={{ fontWeight: "700", color: t.text, fontSize: 16 }}>
                    {picked === current.answer
                      ? "Chính xác!"
                      : `Đáp án đúng là “${current.answer}”`}
                  </Text>
                  <Pressable
                    onPress={() => void speak(current.en, 0.7)}
                    style={{ flexDirection: "row", gap: 8 }}
                  >
                    <Ionicons name="volume-high" color={t.primary} size={18} />
                    <Text style={{ flex: 1, color: t.primary, fontSize: 16, fontWeight: "700" }}>
                      {current.en}
                    </Text>
                  </Pressable>
                  {current.kind === "cloze" && current.explain && (
                    <Text style={{ color: t.muted }}>{current.explain}</Text>
                  )}
                  {current.kind === "vietlish" && (
                    <Text style={{ color: t.muted }}>{current.why}</Text>
                  )}
                  <Pressable
                    onPress={() => nextStep(picked === current.answer)}
                    style={[styles.primaryBtn, { backgroundColor: t.primary }]}
                  >
                    <Text style={styles.primaryBtnText}>Tiếp tục</Text>
                  </Pressable>
                </View>
              )}
            </>
          )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  card: { borderWidth: 1, borderRadius: 22, padding: 20 },
  audioBtn: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
  },
  optBtn: { borderWidth: 1.5, borderRadius: 16, padding: 14 },
  primaryBtn: { height: 50, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  primaryBtnText: { color: "#FFFFFF", fontSize: 15, fontWeight: "700" },
});
