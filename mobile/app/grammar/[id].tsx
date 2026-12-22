import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { getGrammarLesson } from "@/lib/grammar";
import { useRecordSession } from "@mobile/lib/progress";
import { speak } from "@mobile/lib/speech";
import { useTheme } from "@mobile/lib/theme";

export default function GrammarDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const t = useTheme();
  const router = useRouter();
  const lesson = id ? getGrammarLesson(id) : undefined;
  const record = useRecordSession();
  const [picks, setPicks] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  if (!lesson) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: t.bg, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ color: t.text }}>Không tìm thấy bài ngữ pháp.</Text>
      </SafeAreaView>
    );
  }

  const submitQuiz = () => {
    const score = lesson.exercises.filter((ex, idx) => picks[idx] === ex.answer).length;
    setSubmitted(true);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    record.mutate({
      mode: "grammar",
      label: lesson.title,
      correct: score,
      total: lesson.exercises.length,
      words: [],
      grammar: { lessonId: lesson.id, score, total: lesson.exercises.length },
    });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={["top"]}>
      <View style={[styles.navBar, { borderBottomColor: t.border }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={t.text} />
          <Text style={{ color: t.text, fontSize: 15, fontWeight: "700" }}>Ngữ pháp</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={{ color: t.primary, fontSize: 12, fontWeight: "800" }}>
          {lesson.level ?? "ỨNG DỤNG"} · {lesson.titleEn}
        </Text>
        <Text style={{ color: t.text, fontSize: 24, fontWeight: "800", marginTop: 4 }}>
          {lesson.title}
        </Text>
        <Text style={{ color: t.muted, fontSize: 14, lineHeight: 21, marginTop: 4 }}>
          {lesson.summary}
        </Text>

        {lesson.spokenTip && (
          <View style={[styles.card, { backgroundColor: t.primarySoft, borderColor: t.primary }]}>
            <Text style={{ color: t.primary, fontSize: 12, fontWeight: "800" }}>
              MẸO NÓI TỰ NHIÊN &amp; IELTS
            </Text>
            <Text style={{ color: t.text, fontSize: 13, lineHeight: 20, marginTop: 4 }}>
              {lesson.spokenTip}
            </Text>
          </View>
        )}

        <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border, gap: 8 }]}>
          <Text style={{ color: t.text, fontSize: 15, fontWeight: "800" }}>Công thức nhanh</Text>
          {lesson.formulas.map((f) => (
            <View key={f.label} style={{ backgroundColor: t.bg, borderRadius: 12, padding: 10 }}>
              <Text style={{ color: t.muted, fontSize: 11, fontWeight: "700" }}>{f.label}</Text>
              <Text style={{ color: t.text, fontSize: 14, fontWeight: "700", marginTop: 2 }}>
                {f.formula}
              </Text>
            </View>
          ))}
        </View>

        <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border, gap: 8 }]}>
          <Text style={{ color: t.text, fontSize: 15, fontWeight: "800" }}>Ví dụ thực tế (chạm để nghe)</Text>
          {lesson.examples.map((ex) => (
            <Pressable
              key={ex.en}
              onPress={() => void speak(ex.en, 0.92)}
              style={{ backgroundColor: t.bg, borderRadius: 12, padding: 12 }}
            >
              <Text style={{ color: t.text, fontSize: 15, fontWeight: "700" }}>{ex.en}</Text>
              <Text style={{ color: t.muted, fontSize: 13, marginTop: 2 }}>{ex.vi}</Text>
            </Pressable>
          ))}
        </View>

        {lesson.mistakes.length > 0 && (
          <View style={[styles.card, { backgroundColor: t.destructiveSoft, borderColor: t.destructive, gap: 8 }]}>
            <Text style={{ color: t.destructive, fontSize: 14, fontWeight: "800" }}>
              Lỗi người Việt hay gặp
            </Text>
            {lesson.mistakes.map((m) => (
              <View key={m.wrong}>
                <Text style={{ color: t.destructive, textDecorationLine: "line-through", fontSize: 13 }}>
                  ✗ {m.wrong}
                </Text>
                <Text style={{ color: t.success, fontWeight: "700", fontSize: 14 }}>✓ {m.right}</Text>
                <Text style={{ color: t.text, fontSize: 12, marginTop: 2 }}>{m.note}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Quick Practice Quiz */}
        <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border, gap: 14 }]}>
          <Text style={{ color: t.text, fontSize: 16, fontWeight: "800" }}>
            Luyện tập nhanh ({lesson.exercises.length} câu)
          </Text>
          {lesson.exercises.map((ex, i) => (
            <View key={ex.q} style={{ gap: 6 }}>
              <Text style={{ color: t.text, fontSize: 14, fontWeight: "700" }}>
                {i + 1}. {ex.q}
              </Text>
              {ex.options.map((opt, oi) => {
                const chosen = picks[i] === oi;
                const right = submitted && oi === ex.answer;
                const wrong = submitted && chosen && oi !== ex.answer;
                return (
                  <Pressable
                    key={opt}
                    disabled={submitted}
                    onPress={() => setPicks((p) => ({ ...p, [i]: oi }))}
                    style={[
                      styles.optBtn,
                      {
                        backgroundColor: right
                          ? t.successSoft
                          : wrong
                            ? t.destructiveSoft
                            : chosen
                              ? t.primarySoft
                              : t.bg,
                        borderColor: right
                          ? t.success
                          : wrong
                            ? t.destructive
                            : chosen
                              ? t.primary
                              : t.border,
                      },
                    ]}
                  >
                    <Text style={{ color: t.text, fontSize: 14 }}>{opt}</Text>
                  </Pressable>
                );
              })}
              {submitted && (
                <Text style={{ color: t.muted, fontSize: 12 }}>💡 {ex.explain}</Text>
              )}
            </View>
          ))}

          {!submitted && (
            <Pressable
              disabled={Object.keys(picks).length < lesson.exercises.length}
              onPress={submitQuiz}
              style={[
                styles.primaryBtn,
                {
                  backgroundColor: t.primary,
                  opacity: Object.keys(picks).length < lesson.exercises.length ? 0.5 : 1,
                },
              ]}
            >
              <Text style={{ color: "#FFFFFF", fontWeight: "700", fontSize: 15 }}>Chấm bài &amp; Lưu điểm</Text>
            </Pressable>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  navBar: { paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: 1 },
  backBtn: { flexDirection: "row", alignItems: "center", gap: 4, paddingVertical: 4 },
  scroll: { padding: 18, paddingBottom: 40, gap: 14 },
  card: { borderWidth: 1, borderRadius: 20, padding: 16 },
  optBtn: { borderWidth: 1.5, borderRadius: 12, padding: 12 },
  primaryBtn: { height: 48, borderRadius: 14, alignItems: "center", justifyContent: "center" },
});
