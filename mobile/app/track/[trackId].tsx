import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { getTrack } from "@/data/curriculum";
import { lessonState, trackProgress, type ScoreMap } from "@/lib/curriculum";
import { savePrefs, useLessonScores, usePrefs } from "@mobile/lib/progress";
import { trackColor, trackIcon, useTheme } from "@mobile/lib/theme";

const EMPTY_SCORES: ScoreMap = {};

export default function TrackDetailScreen() {
  const { trackId } = useLocalSearchParams<{ trackId: string }>();
  const t = useTheme();
  const router = useRouter();
  const track = trackId ? getTrack(trackId) : undefined;
  const scores = (useLessonScores().data as ScoreMap | undefined) ?? EMPTY_SCORES;
  const prefs = usePrefs();

  if (!track) {
    return (
      <SafeAreaView
        style={{ flex: 1, backgroundColor: t.bg, alignItems: "center", justifyContent: "center" }}
      >
        <Text style={{ color: t.text }}>Không tìm thấy lộ trình.</Text>
      </SafeAreaView>
    );
  }

  const prog = trackProgress(track, scores);
  const color = trackColor(track.id);
  const isMain = (prefs.track ?? "core") === track.id;

  const setAsMain = async () => {
    try {
      await savePrefs(prefs, { track: track.id });
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("Đã cập nhật", `“${track.title}” hiện là lộ trình chính của bạn.`);
    } catch (e) {
      Alert.alert("Lỗi", e instanceof Error ? e.message : "Không lưu được.");
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={["top"]}>
      <View style={[styles.navBar, { borderBottomColor: t.border, backgroundColor: t.bg }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={t.text} />
          <Text style={{ color: t.text, fontSize: 15, fontWeight: "700" }}>Lộ trình</Text>
        </Pressable>
        {!isMain ? (
          <Pressable
            onPress={() => void setAsMain()}
            style={[styles.mainBtn, { backgroundColor: t.primarySoft }]}
          >
            <Text style={{ color: t.primary, fontSize: 12, fontWeight: "800" }}>Đặt làm chính</Text>
          </Pressable>
        ) : (
          <View style={[styles.mainBtn, { backgroundColor: t.sparkSoft }]}>
            <Text style={{ color: t.sparkText, fontSize: 12, fontWeight: "800" }}>Đang học chính</Text>
          </View>
        )}
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Track Hero Banner */}
        <View style={[styles.heroCard, { backgroundColor: t.navyHero }, t.cardShadow]}>
          <View style={styles.heroTopRow}>
            <View style={[styles.heroIcon, { backgroundColor: `${color}30` }]}>
              <Ionicons name={trackIcon(track.id)} size={24} color={color} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: t.spark, fontSize: 12, fontWeight: "800" }}>
                {track.levels} · {prog.done}/{prog.total} bài
              </Text>
              <Text style={styles.heroTitle}>{track.title}</Text>
            </View>
          </View>

          <Text style={styles.heroDesc}>{track.desc}</Text>

          <View style={styles.heroBarRow}>
            <View style={styles.heroBarTrack}>
              <View style={[styles.heroBarFill, { width: `${prog.pct}%`, backgroundColor: t.spark }]} />
            </View>
            <Text style={styles.heroStars}>
              {prog.stars}/{prog.total * 3}★
            </Text>
          </View>

          {prog.next && (
            <Pressable
              onPress={() => {
                void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                router.push(`/talk/${prog.next!.id}`);
              }}
              style={[styles.ctaBtn, { backgroundColor: t.primary }]}
            >
              <Ionicons name="play" size={16} color="#FFFFFF" />
              <Text style={{ color: "#FFFFFF", fontSize: 14, fontWeight: "800" }} numberOfLines={1}>
                {prog.done ? "Học tiếp" : "Bắt đầu"}: {prog.next.titleVi}
              </Text>
            </Pressable>
          )}
        </View>

        {/* Units with Connected Vertical Learning Path */}
        {track.units.map((unit, ui) => (
          <View key={unit.id} style={{ gap: 12 }}>
            <View style={styles.unitHeader}>
              <View style={[styles.unitNum, { backgroundColor: color }]}>
                <Text style={{ color: "#FFFFFF", fontSize: 12, fontWeight: "800" }}>
                  {String(ui + 1).padStart(2, "0")}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: t.text, fontSize: 17, fontWeight: "800" }}>{unit.title}</Text>
                <Text style={{ color: t.muted, fontSize: 12, marginTop: 1 }}>{unit.desc}</Text>
              </View>
            </View>

            <View style={{ gap: 0 }}>
              {unit.lessons.map((lesson, li) => {
                const st = lessonState(lesson.id, scores);
                const isNext = prog.next?.id === lesson.id;
                const isLast = li === unit.lessons.length - 1;
                return (
                  <View key={lesson.id} style={styles.pathRow}>
                    {/* Vertical Path Rail */}
                    <View style={styles.railCol}>
                      <View
                        style={[
                          styles.nodeCircle,
                          {
                            backgroundColor: st.done
                              ? t.success
                              : isNext
                                ? t.primary
                                : t.card,
                            borderColor: st.done
                              ? t.success
                              : isNext
                                ? t.spark
                                : t.border,
                            borderWidth: isNext ? 2.5 : 1.5,
                          },
                        ]}
                      >
                        {st.done ? (
                          <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                        ) : isNext ? (
                          <Ionicons name="play" size={12} color="#FFFFFF" />
                        ) : (
                          <Text style={{ color: t.muted, fontSize: 11, fontWeight: "800" }}>
                            {li + 1}
                          </Text>
                        )}
                      </View>
                      {!isLast && (
                        <View
                          style={[
                            styles.railLine,
                            { backgroundColor: st.done ? t.success : t.border },
                          ]}
                        />
                      )}
                    </View>

                    {/* Lesson Card */}
                    <Pressable
                      onPress={() => router.push(`/talk/${lesson.id}`)}
                      style={({ pressed }) => [
                        styles.lessonCard,
                        {
                          backgroundColor: t.card,
                          borderColor: isNext ? t.primary : t.border,
                          borderWidth: isNext ? 1.8 : 1,
                          marginBottom: isLast ? 0 : 10,
                          transform: [{ scale: pressed ? 0.985 : 1 }],
                        },
                        t.cardShadow,
                      ]}
                    >
                      <View style={{ flex: 1 }}>
                        <View style={styles.metaRow}>
                          {isNext && (
                            <View style={[styles.pill, { backgroundColor: t.primarySoft }]}>
                              <Text style={{ color: t.primary, fontSize: 10, fontWeight: "800" }}>
                                Tiếp theo
                              </Text>
                            </View>
                          )}
                          <View style={[styles.pill, { backgroundColor: t.secondary }]}>
                            <Text style={{ color: t.text, fontSize: 10, fontWeight: "700" }}>
                              {lesson.level}
                            </Text>
                          </View>
                          <Text style={{ color: t.muted, fontSize: 11 }}>{lesson.minutes} phút</Text>
                          {lesson.kind === "pronunciation" && (
                            <View style={[styles.pill, { backgroundColor: t.accentSoft }]}>
                              <Text style={{ color: t.accent, fontSize: 10, fontWeight: "700" }}>
                                Phát âm
                              </Text>
                            </View>
                          )}
                        </View>
                        <Text style={{ color: t.text, fontSize: 15, fontWeight: "800", marginTop: 6 }}>
                          {lesson.titleVi}
                        </Text>
                        <Text style={{ color: t.muted, fontSize: 12, marginTop: 2 }} numberOfLines={1}>
                          {lesson.goal}
                        </Text>
                      </View>

                      <View style={{ alignItems: "flex-end" }}>
                        {st.done ? (
                          <>
                            <Text style={{ color: t.amber, fontSize: 12, fontWeight: "800" }}>
                              {"★".repeat(st.stars)}
                              {"☆".repeat(3 - st.stars)}
                            </Text>
                            <Text
                              style={{
                                color: t.success,
                                fontSize: 11,
                                fontWeight: "800",
                                marginTop: 2,
                                fontVariant: ["tabular-nums"],
                              }}
                            >
                              {st.pct}%
                            </Text>
                          </>
                        ) : (
                          <Ionicons name="chevron-forward" size={18} color={isNext ? t.primary : t.muted} />
                        )}
                      </View>
                    </Pressable>
                  </View>
                );
              })}
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  navBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  backBtn: { flexDirection: "row", alignItems: "center", gap: 4, paddingVertical: 4 },
  mainBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  scroll: { padding: 18, paddingBottom: 38, gap: 20 },
  heroCard: { borderRadius: 26, padding: 20, gap: 12 },
  heroTopRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  heroIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  heroTitle: { color: "#FFFFFF", fontSize: 21, fontWeight: "800", marginTop: 2, letterSpacing: -0.4 },
  heroDesc: { color: "rgba(226, 232, 240, 0.78)", fontSize: 13, lineHeight: 19 },
  heroBarRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  heroBarTrack: {
    flex: 1,
    height: 6,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.14)",
    overflow: "hidden",
  },
  heroBarFill: { height: "100%", borderRadius: 999 },
  heroStars: {
    color: "#FBBF24",
    fontSize: 12,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  ctaBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 46,
    borderRadius: 14,
    paddingHorizontal: 14,
  },
  unitHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  unitNum: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  pathRow: { flexDirection: "row", alignItems: "stretch", gap: 10 },
  railCol: { width: 28, alignItems: "center" },
  nodeCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 18,
  },
  railLine: { width: 2, flex: 1, marginTop: 4, borderRadius: 1 },
  lessonCard: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 18,
    padding: 14,
  },
  metaRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, alignItems: "center" },
  pill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 7 },
});
