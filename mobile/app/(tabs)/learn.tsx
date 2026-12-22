import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { TRACKS, allLessons, trackLessons } from "@/data/curriculum";
import { trackProgress, type ScoreMap } from "@/lib/curriculum";
import { useLessonScores, usePrefs } from "@mobile/lib/progress";
import { trackColor, useTheme } from "@mobile/lib/theme";

type FilterTab = "all" | "foundation" | "bridge" | "domain";
const EMPTY_SCORES: ScoreMap = {};

export default function LearnTabScreen() {
  const t = useTheme();
  const router = useRouter();
  const scores = (useLessonScores().data as ScoreMap | undefined) ?? EMPTY_SCORES;
  const prefs = usePrefs();
  const [tab, setTab] = useState<FilterTab>("all");

  const live = TRACKS.filter((x) => x.status !== "soon");
  const visible = live.filter((x) => {
    if (tab === "all") return true;
    if (tab === "foundation") return x.kind === "foundation" || x.kind === "core";
    if (tab === "bridge") return x.kind === "bridge";
    return x.kind === "domain";
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={[styles.eyebrow, { color: t.primary }]}>
          {live.length} LỘ TRÌNH · {allLessons().length} BÀI HỌC 6 CHẶNG
        </Text>
        <Text style={[styles.heading, { color: t.text }]}>Chọn lộ trình học của bạn</Text>
        <Text style={[styles.sub, { color: t.muted }]}>
          Vững phát âm &amp; giao tiếp cốt lõi trước, bứt tốc IELTS và chuyên ngành sau.
        </Text>

        {/* Filter Chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 14 }}>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {(
              [
                { id: "all", label: `Tất cả (${live.length})` },
                { id: "foundation", label: "Gỡ gốc & Nền tảng" },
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
                      backgroundColor: active ? t.obsidian : t.card,
                      borderColor: active ? t.obsidian : t.border,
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

        {/* Track List */}
        <View style={{ gap: 14, marginTop: 16 }}>
          {visible.map((track) => {
            const prog = trackProgress(track, scores);
            const color = trackColor(track.id);
            const isMain = (prefs.track ?? "core") === track.id;
            return (
              <Pressable
                key={track.id}
                onPress={() => router.push(`/track/${track.id}`)}
                style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}
              >
                <View style={[styles.topStrip, { backgroundColor: color }]} />
                <View style={styles.rowBetween}>
                  <View style={[styles.levelPill, { backgroundColor: t.secondary }]}>
                    <Text style={{ color: t.text, fontSize: 11, fontWeight: "700" }}>
                      {track.levels}
                    </Text>
                  </View>
                  {isMain && (
                    <View style={[styles.levelPill, { backgroundColor: t.primarySoft }]}>
                      <Text style={{ color: t.primary, fontSize: 11, fontWeight: "700" }}>
                        Đang học chính
                      </Text>
                    </View>
                  )}
                </View>

                <Text style={[styles.trackName, { color: t.text }]}>{track.title}</Text>
                <Text style={{ color: t.muted, fontSize: 13, marginTop: 2 }}>{track.subtitle}</Text>
                <Text style={{ color: t.muted, fontSize: 13, lineHeight: 19, marginTop: 8 }}>
                  {track.desc}
                </Text>

                <View style={styles.footerRow}>
                  <View style={[styles.barTrack, { backgroundColor: t.secondary }]}>
                    <View style={[styles.barFill, { width: `${prog.pct}%`, backgroundColor: color }]} />
                  </View>
                  <Text style={{ color: t.muted, fontSize: 12, fontWeight: "700" }}>
                    {prog.done}/{trackLessons(track).length} bài
                  </Text>
                  <Ionicons name="chevron-forward" size={16} color={t.primary} />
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
  scroll: { padding: 18, paddingBottom: 32 },
  eyebrow: { fontSize: 11, fontWeight: "800", letterSpacing: 0.8 },
  heading: { fontSize: 26, fontWeight: "800", letterSpacing: -0.5, marginTop: 4 },
  sub: { fontSize: 14, lineHeight: 20, marginTop: 4 },
  filterPill: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  card: { borderWidth: 1, borderRadius: 22, padding: 18, overflow: "hidden" },
  topStrip: { position: "absolute", top: 0, left: 0, right: 0, height: 4 },
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  levelPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  trackName: { fontSize: 18, fontWeight: "800", marginTop: 10 },
  footerRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 14 },
  barTrack: { flex: 1, height: 6, borderRadius: 999, overflow: "hidden" },
  barFill: { height: "100%", borderRadius: 999 },
});
