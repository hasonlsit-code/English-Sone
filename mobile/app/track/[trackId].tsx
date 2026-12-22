import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { getTrack } from "@/data/curriculum";
import { lessonState, trackProgress, type ScoreMap } from "@/lib/curriculum";
import { savePrefs, useLessonScores, usePrefs } from "@mobile/lib/progress";
import { trackColor, useTheme } from "@mobile/lib/theme";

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
      <SafeAreaView style={{ flex: 1, backgroundColor: t.bg, alignItems: "center", justifyContent: "center" }}>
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
      Alert.alert("Đã cập nhật", `“${track.title}” hiện là lộ trình chính của bạn.`);
    } catch (e) {
      Alert.alert("Lỗi", e instanceof Error ? e.message : "Không lưu được.");
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={["top"]}>
      <View style={[styles.navBar, { borderBottomColor: t.border }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={t.text} />
          <Text style={{ color: t.text, fontSize: 15, fontWeight: "700" }}>Lộ trình</Text>
        </Pressable>
        {!isMain && (
          <Pressable
            onPress={() => void setAsMain()}
            style={[styles.mainBtn, { backgroundColor: t.primarySoft }]}
          >
            <Text style={{ color: t.primary, fontSize: 12, fontWeight: "700" }}>Đặt làm chính</Text>
          </Pressable>
        )}
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={[styles.heroCard, { backgroundColor: t.card, borderColor: t.border }]}>
          <View style={[styles.topStrip, { backgroundColor: color }]} />
          <Text style={{ color: color, fontSize: 12, fontWeight: "800" }}>{track.levels}</Text>
          <Text style={[styles.title, { color: t.text }]}>{track.title}</Text>
          <Text style={{ color: t.muted, fontSize: 14, lineHeight: 20, marginTop: 4 }}>{track.desc}</Text>
          <Text style={{ color: t.muted, fontSize: 12, marginTop: 10 }}>
            Đã hoàn thành {prog.done}/{prog.total} bài · {prog.stars}/{prog.total * 3} sao
          </Text>
          {prog.next && (
            <Pressable
              onPress={() => router.push(`/talk/${prog.next!.id}`)}
              style={[styles.ctaBtn, { backgroundColor: t.primary }]}
            >
              <Ionicons name="play" size={16} color="#FFFFFF" />
              <Text style={{ color: "#FFFFFF", fontSize: 14, fontWeight: "700" }}>
                {prog.done ? "Học tiếp" : "Bắt đầu"}: {prog.next.titleVi}
              </Text>
            </Pressable>
          )}
        </View>

        {track.units.map((unit, ui) => (
          <View key={unit.id} style={{ gap: 10 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <View style={[styles.unitNum, { backgroundColor: color }]}>
                <Text style={{ color: "#FFFFFF", fontSize: 12, fontWeight: "800" }}>
                  {String(ui + 1).padStart(2, "0")}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: t.text, fontSize: 16, fontWeight: "800" }}>{unit.title}</Text>
                <Text style={{ color: t.muted, fontSize: 12 }}>{unit.desc}</Text>
              </View>
            </View>

            {unit.lessons.map((lesson) => {
              const st = lessonState(lesson.id, scores);
              const isNext = prog.next?.id === lesson.id;
              return (
                <Pressable
                  key={lesson.id}
                  onPress={() => router.push(`/talk/${lesson.id}`)}
                  style={[
                    styles.lessonCard,
                    {
                      backgroundColor: t.card,
                      borderColor: isNext ? t.primary : t.border,
                      borderWidth: isNext ? 1.8 : 1,
                    },
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
                      <View style={[styles.pill, { backgroundColor: t.secondary }]}>
                        <Text style={{ color: t.text, fontSize: 10, fontWeight: "700" }}>
                          {lesson.level}
                        </Text>
                      </View>
                      <Text style={{ color: t.muted, fontSize: 11 }}>{lesson.minutes} phút</Text>
                      {lesson.kind === "pronunciation" && (
                        <View style={[styles.pill, { backgroundColor: t.accentSoft }]}>
                          <Text style={{ color: t.accent, fontSize: 10, fontWeight: "700" }}>Phát âm</Text>
                        </View>
                      )}
                      {lesson.aiMission && (
                        <View style={[styles.pill, { backgroundColor: t.primarySoft }]}>
                          <Text style={{ color: t.primary, fontSize: 10, fontWeight: "700" }}>Sona AI</Text>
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
                        <Ionicons name="checkmark-circle" size={22} color={t.success} />
                        <Text style={{ color: t.muted, fontSize: 11, fontWeight: "700", marginTop: 2 }}>
                          {st.pct}% · {st.stars}★
                        </Text>
                      </>
                    ) : (
                      <View style={[styles.playDot, { backgroundColor: t.primarySoft }]}>
                        <Ionicons name="play" size={14} color={t.primary} />
                      </View>
                    )}
                  </View>
                </Pressable>
              );
            })}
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
  scroll: { padding: 18, paddingBottom: 36, gap: 18 },
  heroCard: { borderWidth: 1, borderRadius: 22, padding: 18, overflow: "hidden" },
  topStrip: { position: "absolute", top: 0, left: 0, right: 0, height: 4 },
  title: { fontSize: 23, fontWeight: "800", marginTop: 4 },
  ctaBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 46,
    borderRadius: 14,
    marginTop: 14,
  },
  unitNum: { width: 32, height: 32, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  lessonCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 18,
    padding: 14,
  },
  pill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 7 },
  playDot: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
});
