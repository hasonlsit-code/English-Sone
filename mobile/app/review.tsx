import { useMemo, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { EXERCISE_LABELS, buildReview, duePhraseKeys, type Exercise } from "@/lib/curriculum";
import { saigonToday, type ProgressMap } from "@/lib/srs";
import { useRecordSession, useWordProgress } from "@mobile/lib/progress";
import { speak } from "@mobile/lib/speech";
import { useTheme } from "@mobile/lib/theme";

const EMPTY_WORDS: ProgressMap = {};

export default function ReviewScreen() {
  const t = useTheme();
  const router = useRouter();
  const today = useMemo(() => saigonToday(), []);
  const progress = useWordProgress().data ?? EMPTY_WORDS;
  const record = useRecordSession();

  const items = useMemo(
    () => buildReview(duePhraseKeys(progress, today, 10), progress, { speak: false }),
    [progress, today],
  );
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const resultsRef = useRef<{ id: string; correct: boolean }[]>([]);

  const current: Exercise | undefined = items[idx];

  if (items.length === 0) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: t.bg, padding: 20, justifyContent: "center" }}>
        <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border, alignItems: "center" }]}>
          <Ionicons name="checkmark-circle" size={48} color={t.success} />
          <Text style={{ color: t.text, fontSize: 20, fontWeight: "800", marginTop: 12 }}>
            Hôm nay không còn mẫu câu đến hạn!
          </Text>
          <Text style={{ color: t.muted, fontSize: 14, textAlign: "center", marginTop: 6 }}>
            Hãy học thêm bài giao tiếp mới để bổ sung vào hộp trí nhớ SRS nhé.
          </Text>
          <Pressable
            onPress={() => router.back()}
            style={[styles.primaryBtn, { backgroundColor: t.primary, width: "100%", marginTop: 18 }]}
          >
            <Text style={styles.primaryBtnText}>Quay lại</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (done) {
    const right = resultsRef.current.filter((r) => r.correct).length;
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: t.bg, padding: 20, justifyContent: "center" }}>
        <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border, alignItems: "center" }]}>
          <Ionicons name="sparkles" size={44} color={t.primary} />
          <Text style={{ color: t.text, fontSize: 24, fontWeight: "800", marginTop: 10 }}>
            Hoàn thành phiên ôn SRS!
          </Text>
          <Text style={{ color: t.muted, fontSize: 15, marginTop: 6 }}>
            Đúng {right}/{resultsRef.current.length} mẫu câu
          </Text>
          <Pressable
            onPress={() => router.back()}
            style={[styles.primaryBtn, { backgroundColor: t.primary, width: "100%", marginTop: 20 }]}
          >
            <Text style={styles.primaryBtnText}>Về trang chính</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const nextStep = (ok: boolean) => {
    const key = current && "key" in current ? current.key : undefined;
    if (key) resultsRef.current.push({ id: key, correct: ok });
    setPicked(null);
    if (idx + 1 >= items.length) {
      const correct = resultsRef.current.filter((r) => r.correct).length;
      record.mutate({
        mode: "review",
        label: "Ôn tập mẫu câu SRS",
        correct,
        total: resultsRef.current.length,
        words: resultsRef.current,
      });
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
          Ôn SRS · {idx + 1}/{items.length}
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 18, gap: 14 }}>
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
                  <Text style={{ color: t.text, fontSize: 19, fontWeight: "800", textAlign: "center" }}>
                    {current.before} _____ {current.after}
                  </Text>
                ) : (
                  <Text style={{ color: t.text, fontSize: 19, fontWeight: "800", textAlign: "center" }}>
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
                        borderColor: answered && right ? t.success : wrong ? t.destructive : t.border,
                      },
                    ]}
                  >
                    <Text style={{ color: t.text, fontSize: 15, fontWeight: "600" }}>{opt}</Text>
                  </Pressable>
                );
              })}

              {picked !== null && (
                <Pressable
                  onPress={() => nextStep(picked === current.answer)}
                  style={[styles.primaryBtn, { backgroundColor: t.primary }]}
                >
                  <Text style={styles.primaryBtnText}>Tiếp tục</Text>
                </Pressable>
              )}
            </>
          )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 8 },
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
