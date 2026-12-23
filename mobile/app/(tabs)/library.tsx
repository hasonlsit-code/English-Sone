import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { duePhraseKeys } from "@/lib/curriculum";
import { GRAMMAR_LESSONS } from "@/lib/grammar";
import { saigonToday, type ProgressMap } from "@/lib/srs";
import type { Word } from "@/lib/vocab";
import { useLessonScores, usePrefs, useWordProgress } from "@mobile/lib/progress";
import { speak } from "@mobile/lib/speech";
import { useTheme } from "@mobile/lib/theme";
import vocabRaw from "../../../public/data/vocab.json";

const ALL_WORDS = ((vocabRaw as { words?: Word[] }).words ?? []) as Word[];
const EMPTY_WORDS: ProgressMap = {};
const CEFR_FILTERS = ["Tất cả", "A1", "A2", "B1", "B2"] as const;

export default function LibraryTabScreen() {
  const t = useTheme();
  const router = useRouter();
  const prefs = usePrefs();
  const today = useMemo(() => saigonToday(), []);
  const progress = useWordProgress().data ?? EMPTY_WORDS;
  const scores = useLessonScores().data ?? {};
  const [section, setSection] = useState<"grammar" | "vocab">("grammar");
  const [query, setQuery] = useState("");
  const [levelFilter, setLevelFilter] = useState<(typeof CEFR_FILTERS)[number]>("Tất cả");

  const dueCount = duePhraseKeys(progress, today, 99).length;
  const grammarDone = useMemo(
    () => GRAMMAR_LESSONS.filter((g) => (scores[g.id]?.attempts ?? 0) > 0).length,
    [scores],
  );

  const matchedWords = useMemo(() => {
    const q = query.trim().toLowerCase();
    const pool =
      levelFilter === "Tất cả" ? ALL_WORDS : ALL_WORDS.filter((w) => w.lv === levelFilter);
    if (!q) return pool.slice(0, 35);
    return pool
      .filter((w) => w.w.toLowerCase().includes(q) || w.vi.toLowerCase().includes(q))
      .slice(0, 45);
  }, [query, levelFilter]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View>
          <Text style={[styles.heading, { color: t.text }]}>Kho ôn tập &amp; Tra cứu</Text>
          <Text style={{ color: t.muted, fontSize: 13, marginTop: 3 }}>
            Ôn chủ động SRS, 20 chủ điểm ngữ pháp ứng dụng và kho từ vựng
          </Text>
        </View>

        {/* SRS Active Recall Spotlight */}
        <Pressable
          onPress={() => router.push("/review")}
          style={({ pressed }) => [
            styles.srsCard,
            {
              backgroundColor: dueCount > 0 ? t.navyHero : t.card,
              borderColor: dueCount > 0 ? t.navyHero : t.border,
              transform: [{ scale: pressed ? 0.985 : 1 }],
            },
            t.cardShadow,
          ]}
        >
          <View
            style={[
              styles.srsIcon,
              { backgroundColor: dueCount > 0 ? t.button : t.primarySoft },
            ]}
          >
            <Ionicons
              name="repeat"
              size={20}
              color={dueCount > 0 ? t.spark : t.primary}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                color: dueCount > 0 ? "#FFFFFF" : t.text,
                fontSize: 15,
                fontWeight: "800",
              }}
            >
              {dueCount > 0
                ? `Ôn ngay ${dueCount} mẫu câu đến hạn SRS`
                : "Phòng ôn tập chủ động SRS"}
            </Text>
            <Text
              style={{
                color: dueCount > 0 ? "rgba(255, 236, 219,0.75)" : t.muted,
                fontSize: 12,
                marginTop: 2,
              }}
            >
              Nghe → điền cụm → sửa Vietlish → tự nói thành tiếng
            </Text>
          </View>
          <View
            style={[
              styles.srsAction,
              { backgroundColor: dueCount > 0 ? t.spark : t.primarySoft },
            ]}
          >
            <Text
              style={{
                color: dueCount > 0 ? "#35231C" : t.primary,
                fontSize: 12,
                fontWeight: "800",
              }}
            >
              Ôn ngay
            </Text>
          </View>
        </Pressable>

        {/* Segment Switcher */}
        <View style={[styles.segment, { backgroundColor: t.secondary }]}>
          <Pressable
            onPress={() => setSection("grammar")}
            style={[
              styles.segBtn,
              section === "grammar" && [styles.segBtnActive, { backgroundColor: t.card }],
            ]}
          >
            <Text
              style={{
                color: section === "grammar" ? t.text : t.muted,
                fontWeight: "800",
                fontSize: 13,
              }}
            >
              20 Ngữ pháp ({grammarDone}/20)
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setSection("vocab")}
            style={[
              styles.segBtn,
              section === "vocab" && [styles.segBtnActive, { backgroundColor: t.card }],
            ]}
          >
            <Text
              style={{
                color: section === "vocab" ? t.text : t.muted,
                fontWeight: "800",
                fontSize: 13,
              }}
            >
              Từ điển Anh – Việt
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
                  style={({ pressed }) => [
                    styles.itemCard,
                    {
                      backgroundColor: t.card,
                      borderColor: t.border,
                      transform: [{ scale: pressed ? 0.985 : 1 }],
                    },
                    t.cardShadow,
                  ]}
                >
                  <View
                    style={[
                      styles.numBox,
                      { backgroundColor: pct !== null ? t.successSoft : t.primarySoft },
                    ]}
                  >
                    <Text
                      style={{
                        color: pct !== null ? t.success : t.primary,
                        fontSize: 12,
                        fontWeight: "800",
                      }}
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: t.text, fontSize: 15, fontWeight: "800" }}>
                      {g.title}
                    </Text>
                    <Text style={{ color: t.muted, fontSize: 12, marginTop: 2 }} numberOfLines={2}>
                      {g.summary}
                    </Text>
                  </View>
                  {pct !== null ? (
                    <View style={[styles.pctPill, { backgroundColor: t.successSoft }]}>
                      <Text
                        style={{
                          color: t.success,
                          fontSize: 12,
                          fontWeight: "800",
                          fontVariant: ["tabular-nums"],
                        }}
                      >
                        {pct}%
                      </Text>
                    </View>
                  ) : (
                    <Ionicons name="chevron-forward" size={16} color={t.muted} />
                  )}
                </Pressable>
              );
            })}
          </View>
        ) : (
          <View style={{ gap: 10 }}>
            <View
              style={[
                styles.searchWrap,
                { backgroundColor: t.card, borderColor: t.border },
                t.cardShadow,
              ]}
            >
              <Ionicons name="search" size={18} color={t.muted} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Tìm từ tiếng Anh hoặc nghĩa tiếng Việt…"
                placeholderTextColor={t.muted}
                style={[styles.searchInput, { color: t.text }]}
              />
              {query.length > 0 && (
                <Pressable onPress={() => setQuery("")}>
                  <Ionicons name="close-circle" size={18} color={t.muted} />
                </Pressable>
              )}
            </View>

            {/* CEFR Level Filter Chips */}
            <View style={{ flexDirection: "row", gap: 6 }}>
              {CEFR_FILTERS.map((lv) => {
                const active = levelFilter === lv;
                return (
                  <Pressable
                    key={lv}
                    onPress={() => setLevelFilter(lv)}
                    style={[
                      styles.cefrChip,
                      {
                        backgroundColor: active ? t.navyHero : t.card,
                        borderColor: active ? t.navyHero : t.border,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: active ? "#FFFFFF" : t.muted,
                        fontSize: 12,
                        fontWeight: "800",
                      }}
                    >
                      {lv}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {matchedWords.map((w) => (
              <View
                key={w.id}
                style={[
                  styles.wordCard,
                  { backgroundColor: t.card, borderColor: t.border },
                  t.cardShadow,
                ]}
              >
                <View style={styles.wordTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: t.text, fontSize: 17, fontWeight: "800" }}>
                      {w.w}{" "}
                      <Text style={{ color: t.muted, fontSize: 12, fontWeight: "600" }}>
                        ({w.p})
                      </Text>
                    </Text>
                    {w.ipa && (
                      <Text
                        style={{
                          color: t.primary,
                          fontSize: 12,
                          fontFamily: "Menlo",
                          marginTop: 2,
                        }}
                      >
                        {w.ipa}
                      </Text>
                    )}
                  </View>
                  <View style={[styles.lvBadge, { backgroundColor: t.secondary }]}>
                    <Text style={{ color: t.text, fontSize: 11, fontWeight: "800" }}>{w.lv}</Text>
                  </View>
                  <Pressable
                    onPress={() =>
                      void speak(w.w, prefs.voiceRate ?? 0.92, {
                        alt: prefs.voiceGender === "male",
                      })
                    }
                    style={[styles.speakMini, { backgroundColor: t.primarySoft }]}
                  >
                    <Ionicons name="volume-high" size={16} color={t.primary} />
                  </Pressable>
                  <Pressable
                    onPress={() =>
                      void speak(w.w, 0.6, { alt: prefs.voiceGender === "male" })
                    }
                    style={[styles.speakMini, { backgroundColor: t.secondary }]}
                  >
                    <Text style={{ fontSize: 12 }}>🐢</Text>
                  </Pressable>
                </View>

                <Text style={{ color: t.text, fontSize: 14, marginTop: 6 }}>{w.vi}</Text>

                {w.col && w.col.length > 0 && (
                  <View style={[styles.colBox, { backgroundColor: t.primarySoft }]}>
                    <Text style={{ color: t.primary, fontSize: 12, fontWeight: "700" }}>
                      Cụm hay dùng: {w.col.join(" · ")}
                    </Text>
                  </View>
                )}

                {w.vn && (
                  <Text style={{ color: t.destructive, fontSize: 12, marginTop: 6, fontWeight: "600" }}>
                    ⚠ {w.vn}
                  </Text>
                )}
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 18, paddingTop: 10, paddingBottom: 34, gap: 14 },
  heading: { fontSize: 25, fontWeight: "800", letterSpacing: -0.6 },
  srsCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderRadius: 22,
    padding: 15,
  },
  srsIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  srsAction: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999 },
  segment: { flexDirection: "row", borderRadius: 15, padding: 4, gap: 4 },
  segBtn: { flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: "center" },
  segBtnActive: {
    shadowColor: "#35231C",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  itemCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderRadius: 18,
    padding: 14,
  },
  numBox: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  pctPill: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999 },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    height: 48,
    borderWidth: 1,
    borderRadius: 15,
    paddingHorizontal: 14,
  },
  searchInput: { flex: 1, fontSize: 15, height: "100%" },
  cefrChip: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 11,
    paddingVertical: 7,
    alignItems: "center",
  },
  wordCard: { borderWidth: 1, borderRadius: 18, padding: 15 },
  wordTop: { flexDirection: "row", alignItems: "center", gap: 8 },
  lvBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  speakMini: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  colBox: { marginTop: 8, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
});
