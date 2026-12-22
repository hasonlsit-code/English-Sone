import { useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ImageSourcePropType,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { TRACKS, allLessons, getTrack, trackLessons } from "@/data/curriculum";
import { trackProgress, type ScoreMap } from "@/lib/curriculum";
import { useLessonScores, usePrefs } from "@mobile/lib/progress";
import { matchesFilter, searchLessons, trackFilters, type TrackFilter } from "@/lib/study";
import { trackColor, useTheme } from "@mobile/lib/theme";

const artwork: Record<string, ImageSourcePropType> = {
  pronunciation: require("../../../public/study/pronunciation.png"),
  core: require("../../../public/study/core.png"),
  ielts: require("../../../public/study/ielts.png"),
  travel: require("../../../public/study/travel.png"),
  tech: require("../../../public/study/tech.png"),
  office: require("../../../public/study/office.png"),
  banking: require("../../../public/study/banking.png"),
};
const EMPTY_SCORES: ScoreMap = {};

export default function LearnTabScreen() {
  const t = useTheme();
  const router = useRouter();
  const scores = (useLessonScores().data as ScoreMap | undefined) ?? EMPTY_SCORES;
  const prefs = usePrefs();
  const [tab, setTab] = useState<TrackFilter>("all");
  const [query, setQuery] = useState("");
  const searching = Boolean(query.trim());
  const results = searching ? searchLessons(query, tab) : [];

  const live = TRACKS.filter((x) => x.status !== "soon");
  const activeTrack = getTrack(prefs.track ?? "core") ?? live[0]!;
  const activeProg = trackProgress(activeTrack, scores);

  const visible = live.filter((track) => matchesFilter(track, tab));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={["top"]}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View>
          <Text style={[styles.heading, { color: t.text }]}>Lộ trình học</Text>
          <Text style={[styles.sub, { color: t.muted }]}>
            {live.length} lộ trình · {allLessons().length} bài học
          </Text>
        </View>

        <View style={[styles.searchBar, { backgroundColor: t.card, borderColor: t.border }]}>
          <Ionicons name="search" size={20} color={t.muted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            autoCorrect={false}
            autoCapitalize="none"
            returnKeyType="search"
            placeholder="Tìm bài học, chủ đề hoặc mẫu câu…"
            placeholderTextColor={t.muted}
            accessibilityLabel="Tìm bài học"
            style={{ flex: 1, color: t.text, fontSize: 15, minHeight: 46 }}
          />
          {query.length > 0 && (
            <Pressable accessibilityLabel="Xóa tìm kiếm" hitSlop={10} onPress={() => setQuery("")}>
              <Ionicons name="close-circle" size={19} color={t.muted} />
            </Pressable>
          )}
        </View>
        {!searching && (
          <Pressable
            onPress={() => {
              void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              if (activeProg.next) router.push(`/talk/${activeProg.next.id}`);
              else router.push(`/track/${activeTrack.id}`);
            }}
            style={({ pressed }) => [
              styles.spotlight,
              {
                backgroundColor: t.card,
                borderColor: t.primary,
                transform: [{ scale: pressed ? 0.985 : 1 }],
              },
              t.cardShadow,
            ]}
          >
            <View style={styles.spotHeader}>
              <Image source={artwork[activeTrack.id]} style={styles.iconBox} />
              <View style={{ flex: 1 }}>
                <View
                  style={{ flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" }}
                >
                  <View style={[styles.badge, { backgroundColor: t.primarySoft }]}>
                    <Text style={{ color: t.primary, fontSize: 11, fontWeight: "800" }}>
                      Đang học
                    </Text>
                  </View>
                  <Text style={{ color: t.muted, fontSize: 12, fontWeight: "700" }}>
                    {activeTrack.levels}
                  </Text>
                </View>
                <Text style={[styles.spotTitle, { color: t.text }]}>{activeTrack.title}</Text>
              </View>
              <Text style={[styles.spotPct, { color: t.primary }]}>{activeProg.pct}%</Text>
            </View>

            <View style={[styles.barTrack, { backgroundColor: t.secondary }]}>
              <View
                style={[
                  styles.barFill,
                  { width: `${activeProg.pct}%`, backgroundColor: t.primary },
                ]}
              />
            </View>

            <View style={styles.spotFooter}>
              <Text
                style={{ color: t.muted, fontSize: 12, fontWeight: "600", flex: 1 }}
                numberOfLines={1}
              >
                {activeProg.next
                  ? `Tiếp theo: ${activeProg.next.titleVi}`
                  : `Đã xong ${activeProg.done}/${activeProg.total} bài`}
              </Text>
              <View style={[styles.goBtn, { backgroundColor: t.primary }]}>
                <Text style={{ color: "#FFFFFF", fontSize: 12, fontWeight: "800" }}>
                  {activeProg.next ? "Vào bài" : "Mở lộ trình"}
                </Text>
                <Ionicons name="arrow-forward" size={13} color="#FFFFFF" />
              </View>
            </View>
          </Pressable>
        )}
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {trackFilters.map((f) => {
              const active = tab === f.id;
              return (
                <Pressable
                  key={f.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => setTab(f.id)}
                  style={[
                    styles.filterPill,
                    {
                      backgroundColor: active ? t.primary : t.card,
                      borderColor: active ? t.primary : t.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: active ? "#FFFFFF" : t.muted,
                      fontSize: 13,
                      fontWeight: "700",
                    }}
                  >
                    {f.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>

        {searching ? (
          <View style={{ gap: 10 }}>
            <Text style={{ fontWeight: "700", color: t.text }}>
              {results.length} bài học phù hợp
            </Text>
            {!results.length && (
              <Pressable
                onPress={() => {
                  setTab("all");
                  setQuery("");
                }}
                style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}
              >
                <Text style={{ color: t.muted }}>Thử tìm “gọi món”, “sân bay” hoặc “hello”.</Text>
                <Text style={{ marginTop: 10, color: t.primary, fontWeight: "700" }}>
                  Xem tất cả lộ trình
                </Text>
              </Pressable>
            )}
            {results.map(({ lesson, track, phrase }) => (
              <Pressable
                key={lesson.id}
                onPress={() => router.push(`/talk/${lesson.id}`)}
                style={[
                  styles.card,
                  styles.cardTop,
                  { backgroundColor: t.card, borderColor: t.border },
                ]}
              >
                <Image source={artwork[track.id]} style={styles.iconBox} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 12, color: t.muted }}>
                    {track.title} · {lesson.level}
                  </Text>
                  <Text style={[styles.trackName, { color: t.text }]}>{lesson.titleVi}</Text>
                  <Text style={{ marginTop: 4, fontSize: 13, lineHeight: 18, color: t.muted }}>
                    {phrase ? `${phrase.en} — ${phrase.vi}` : lesson.title}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={17} color={t.muted} />
              </Pressable>
            ))}
          </View>
        ) : (
          <View style={{ gap: 12 }}>
            {visible.map((track) => {
              const prog = trackProgress(track, scores);
              const color = trackColor(track.id);
              const isMain = activeTrack.id === track.id;
              const total = trackLessons(track).length;
              return (
                <Pressable
                  key={track.id}
                  onPress={() => router.push(`/track/${track.id}`)}
                  style={({ pressed }) => [
                    styles.card,
                    {
                      backgroundColor: t.card,
                      borderColor: isMain ? t.primary : t.border,
                      transform: [{ scale: pressed ? 0.985 : 1 }],
                    },
                    t.cardShadow,
                  ]}
                >
                  <View style={styles.cardTop}>
                    <Image source={artwork[track.id]} style={styles.iconBox} />
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                        <View style={[styles.levelPill, { backgroundColor: t.secondary }]}>
                          <Text style={{ color: t.text, fontSize: 11, fontWeight: "700" }}>
                            {track.levels}
                          </Text>
                        </View>
                        {isMain && (
                          <View style={[styles.levelPill, { backgroundColor: t.primarySoft }]}>
                            <Text style={{ color: t.primary, fontSize: 11, fontWeight: "800" }}>
                              Chính
                            </Text>
                          </View>
                        )}
                      </View>
                      <Text style={[styles.trackName, { color: t.text }]}>{track.title}</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color={t.muted} />
                  </View>

                  <Text
                    style={{ color: t.muted, fontSize: 13, lineHeight: 19, marginTop: 8 }}
                    numberOfLines={2}
                  >
                    {track.desc}
                  </Text>

                  <View style={styles.footerRow}>
                    <View style={[styles.barTrack, { backgroundColor: t.secondary, flex: 1 }]}>
                      <View
                        style={[styles.barFill, { width: `${prog.pct}%`, backgroundColor: color }]}
                      />
                    </View>
                    <Text
                      style={{
                        color: t.muted,
                        fontSize: 12,
                        fontWeight: "700",
                        fontVariant: ["tabular-nums"],
                      }}
                    >
                      {prog.done}/{total} bài
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderRadius: 16,
  },
  scroll: {
    width: "100%",
    maxWidth: 610,
    alignSelf: "center",
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 34,
    gap: 16,
  },
  heading: { fontSize: 25, fontWeight: "800", letterSpacing: -0.6 },
  sub: { fontSize: 13, lineHeight: 19, marginTop: 4 },
  spotlight: {
    borderWidth: 1.5,
    borderRadius: 24,
    padding: 16,
    gap: 12,
  },
  spotHeader: { flexDirection: "row", alignItems: "center", gap: 12 },
  spotTitle: { fontSize: 17, fontWeight: "800", marginTop: 4 },
  spotPct: { fontSize: 18, fontWeight: "800", fontVariant: ["tabular-nums"] },
  spotFooter: { flexDirection: "row", alignItems: "center", gap: 10 },
  goBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  iconBox: {
    width: 54,
    height: 54,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  filterPill: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  card: { borderWidth: 1, borderRadius: 22, padding: 16 },
  cardTop: { flexDirection: "row", alignItems: "center", gap: 12 },
  levelPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 7 },
  trackName: { fontSize: 16, fontWeight: "800", marginTop: 3 },
  footerRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 12 },
  barTrack: { flexGrow: 1, height: 7, borderRadius: 999, overflow: "hidden" },
  barFill: { height: "100%", borderRadius: 999 },
});
