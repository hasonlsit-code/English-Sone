import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { duePhraseKeys } from "@/lib/curriculum";
import { GRAMMAR_LESSONS } from "@/lib/grammar";
import { saigonToday, type ProgressMap } from "@/lib/srs";
import type { Word } from "@/lib/vocab";
import { useLessonScores, useWordProgress } from "@mobile/lib/progress";
import { speak } from "@mobile/lib/speech";
import { useTheme } from "@mobile/lib/theme";
import vocabRaw from "../../../public/data/vocab.json";

const ALL_WORDS = ((vocabRaw as { words?: Word[] }).words ?? []) as Word[];
const EMPTY_WORDS: ProgressMap = {};

export default function LibraryTabScreen() {
  const t = useTheme();
  const router = useRouter();
  const today = useMemo(() => saigonToday(), []);
  const progress = useWordProgress().data ?? EMPTY_WORDS;
  const scores = useLessonScores().data ?? {};
  const [section, setSection] = useState<"grammar" | "vocab">("grammar");
  const [query, setQuery] = useState("");

  const dueCount = duePhraseKeys(progress, today, 99).length;

  const matchedWords = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ALL_WORDS.slice(0, 30);
    return ALL_WORDS.filter(
      (w) => w.w.toLowerCase().includes(q) || w.vi.toLowerCase().includes(q),
    ).slice(0, 40);
  }, [query]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={[styles.eyebrow, { color: t.primary }]}>KHO KIẾN THỨC SONEVO 2.0</Text>
        <Text style={[styles.heading, { color: t.text }]}>Ôn tập, Ngữ pháp &amp; 3.000 Từ vựng</Text>

        {/* SRS Banner */}
        <Pressable
          onPress={() => router.push("/review")}
          style={[
            styles.srsCard,
            {
              backgroundColor: dueCount > 0 ? t.accentSoft : t.card,
              borderColor: dueCount > 0 ? t.accent : t.border,
            },
          ]}
        >
          <View style={[styles.srsIcon, { backgroundColor: dueCount > 0 ? t.accent : t.primary }]}>
            <Ionicons name="calendar-outline" size={20} color="#FFFFFF" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: t.text, fontSize: 15, fontWeight: "800" }}>
              {dueCount > 0 ? `Ôn ngay ${dueCount} mẫu câu đến hạn SRS` : "Phòng ôn tập chủ động SRS"}
            </Text>
            <Text style={{ color: t.muted, fontSize: 12, marginTop: 2 }}>
              Tăng độ khó tự động từ nghe → điền cụm → sửa Vietlish → tự nói
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={t.primary} />
        </Pressable>

        {/* Segment Switcher */}
        <View style={[styles.segment, { backgroundColor: t.secondary }]}>
          <Pressable
            onPress={() => setSection("grammar")}
            style={[styles.segBtn, section === "grammar" && { backgroundColor: t.card }]}
          >
            <Text style={{ color: section === "grammar" ? t.text : t.muted, fontWeight: "700", fontSize: 13 }}>
              20 Ngữ pháp ứng dụng
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setSection("vocab")}
            style={[styles.segBtn, section === "vocab" && { backgroundColor: t.card }]}
          >
            <Text style={{ color: section === "vocab" ? t.text : t.muted, fontWeight: "700", fontSize: 13 }}>
              Từ điển 3.000 từ
            </Text>
          </Pressable>
        </View>

        {section === "grammar" ? (
          <View style={{ gap: 10 }}>
            {GRAMMAR_LESSONS.map((g, idx) => {
              const sc = scores[g.id];
              const pct = sc && sc.total ? Math.round((sc.best_score / sc.total) * 100) : null;
              return (
                <Pressable
                  key={g.id}
                  onPress={() => router.push(`/grammar/${g.id}`)}
                  style={[styles.itemCard, { backgroundColor: t.card, borderColor: t.border }]}
                >
                  <View style={[styles.numBox, { backgroundColor: t.primarySoft }]}>
                    <Text style={{ color: t.primary, fontSize: 12, fontWeight: "800" }}>
                      {String(idx + 1).padStart(2, "0")}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: t.text, fontSize: 15, fontWeight: "700" }}>{g.title}</Text>
                    <Text style={{ color: t.muted, fontSize: 12, marginTop: 2 }} numberOfLines={2}>
                      {g.summary}
                    </Text>
                  </View>
                  {pct !== null ? (
                    <Text style={{ color: t.success, fontSize: 12, fontWeight: "800" }}>{pct}%</Text>
                  ) : (
                    <Ionicons name="chevron-forward" size={16} color={t.muted} />
                  )}
                </Pressable>
              );
            })}
          </View>
        ) : (
          <View style={{ gap: 10 }}>
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Tìm từ tiếng Anh hoặc nghĩa tiếng Việt…"
              placeholderTextColor={t.muted}
              style={[styles.searchInput, { backgroundColor: t.card, borderColor: t.border, color: t.text }]}
            />
            {matchedWords.map((w) => (
              <Pressable
                key={w.id}
                onPress={() => void speak(w.w, 0.9)}
                style={[styles.wordCard, { backgroundColor: t.card, borderColor: t.border }]}
              >
                <View style={styles.wordTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: t.text, fontSize: 17, fontWeight: "800" }}>
                      {w.w}{" "}
                      <Text style={{ color: t.muted, fontSize: 12, fontWeight: "600" }}>({w.p})</Text>
                    </Text>
                    {w.ipa && (
                      <Text style={{ color: t.primary, fontSize: 12, fontFamily: "Menlo", marginTop: 2 }}>
                        {w.ipa}
                      </Text>
                    )}
                  </View>
                  <View style={[styles.lvBadge, { backgroundColor: t.secondary }]}>
                    <Text style={{ color: t.text, fontSize: 11, fontWeight: "700" }}>{w.lv}</Text>
                  </View>
                  <Ionicons name="volume-high-outline" size={20} color={t.primary} />
                </View>
                <Text style={{ color: t.text, fontSize: 14, marginTop: 4 }}>{w.vi}</Text>
                {w.col && w.col.length > 0 && (
                  <Text style={{ color: t.primary, fontSize: 12, marginTop: 6, fontWeight: "600" }}>
                    Cụm hay dùng: {w.col.join(" · ")}
                  </Text>
                )}
                {w.vn && (
                  <Text style={{ color: t.destructive, fontSize: 12, marginTop: 4 }}>
                    ⚠️ {w.vn}
                  </Text>
                )}
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 18, paddingBottom: 32, gap: 14 },
  eyebrow: { fontSize: 11, fontWeight: "800", letterSpacing: 0.8 },
  heading: { fontSize: 24, fontWeight: "800", letterSpacing: -0.4 },
  srsCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderRadius: 20,
    padding: 14,
  },
  srsIcon: { width: 42, height: 42, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  segment: { flexDirection: "row", borderRadius: 14, padding: 4 },
  segBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: "center" },
  itemCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderRadius: 18,
    padding: 14,
  },
  numBox: { width: 36, height: 36, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  searchInput: { height: 46, borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, fontSize: 15 },
  wordCard: { borderWidth: 1, borderRadius: 18, padding: 14 },
  wordTop: { flexDirection: "row", alignItems: "center", gap: 8 },
  lvBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 7 },
});
