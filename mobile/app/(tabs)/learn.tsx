import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { TRACKS, allLessons, getTrack, trackLessons } from "@/data/curriculum";
import { trackProgress, type ScoreMap } from "@/lib/curriculum";
import { useLessonScores, usePrefs } from "@mobile/lib/progress";
import { trackColor, trackIcon, useTheme } from "@mobile/lib/theme";

type FilterTab = "all" | "foundation" | "bridge" | "domain";
const EMPTY_SCORES: ScoreMap = {};

export default function LearnTabScreen() {
  const t = useTheme();
  const router = useRouter();
  const scores = (useLessonScores().data as ScoreMap | undefined) ?? EMPTY_SCORES;
  const prefs = usePrefs();
  const [tab, setTab] = useState<FilterTab>("all");

  const live = TRACKS.filter((x) => x.status !== "soon");
  const activeTrack = getTrack(prefs.track ?? "core") ?? live[0]!;
  const activeProg = trackProgress(activeTrack, scores);
  const activeColor = trackColor(activeTrack.id);

  const visible = live.filter((x) => {
    if (tab === "all") return true;
    if (tab === "foundation") return x.kind === "foundation" || x.kind === "core";
    if (tab === "bridge") return x.kind === "bridge";
    return x.kind === "domain";
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View>
          <Text style={[styles.heading, { color: t.text }]}>Lộ trình học của bạn</Text>
          <Text style={[styles.sub, { color: t.muted }]}>
            {live.length} lộ trình · {allLessons().length} bài học thực tế từ gỡ gốc đến chuyên ngành
          </Text>
        </View>

        {/* Active Track Spotlight */}
        <Pressable
          onPress={() => {
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push(`/track/${activeTrack.id}`);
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
            <View style={[styles.iconBox, { backgroundColor: `${activeColor}18` }]}>
              <Ionicons name={trackIcon(activeTrack.id)} size={22} color={activeColor} />
            </View>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <View style={[styles.badge, { backgroundColor: t.primarySoft }]}>
                  <Text style={{ color: t.primary, fontSize: 11, fontWeight: "800" }}>
                    Đang học chính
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
            <View style={[styles.barFill, { width: `${activeProg.pct}%`, backgroundColor: t.primary }]} />
          </View>

          <View style={styles.spotFooter}>
            <Text style={{ color: t.muted, fontSize: 12, fontWeight: "600", flex: 1 }} numberOfLines={1}>
              {activeProg.next
                ? `Tiếp theo: ${activeProg.next.titleVi}`
                : `Đã xong ${activeProg.done}/${activeProg.total} bài`}
            </Text>
            <View style={[styles.goBtn, { backgroundColor: t.primary }]}>
              <Text style={{ color: "#FFFFFF", fontSize: 12, fontWeight: "800" }}>Mở lộ trình</Text>
              <Ionicons name="arrow-forward" size={13} color="#FFFFFF" />
            </View>
          </View>
        </Pressable>

        {/* Filter Chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {(
              [
                { id: "all", label: `Tất cả (${live.length})` },
                { id: "foundation", label: "Gỡ gốc & Cốt lõi" },
                { id: "bridge", label: "IELTS B1+" },
                { id: "domain", label: "Chuyên ngành" },
              ] as const
            ).map((f) => {
              const active = tab === f.id;
              return (
                <Pressable
                  key={f.id}
                  onPress={() => setTab(f.id)}
                  style={[
                    styles.filterPill,
                    {
                      backgroundColor: active ? t.navyHero : t.card,
                      borderColor: active ? t.navyHero : t.border,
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

        {/* Track Cards */}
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
                  <View style={[styles.iconBox, { backgroundColor: `${color}18` }]}>
                    <Ionicons name={trackIcon(track.id)} size={21} color={color} />
                  </View>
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
                  <View style={[styles.barTrack, { backgroundColor: t.secondary }]}>
                    <View style={[styles.barFill, { width: `${prog.pct}%`, backgroundColor: color }]} />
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
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 18, paddingTop: 10, paddingBottom: 34, gap: 16 },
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
    width: 44,
    height: 44,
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
  barTrack: { flex: 1, height: 7, borderRadius: 999, overflow: "hidden" },
  barFill: { height: "100%", borderRadius: 999 },
});
