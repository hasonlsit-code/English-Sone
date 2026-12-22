import { useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { SafeAreaView } from "react-native-safe-area-context";

import { TRACKS } from "@/data/curriculum";
import { xpForLevel } from "@/lib/srs";
import { useAuth, useSignOut } from "@mobile/lib/auth";
import { isDailyReminderEnabled, setDailyReminder } from "@mobile/lib/notifications";
import {
  DAILY_GOALS,
  DEFAULT_DAILY_XP,
  savePrefs,
  usePrefs,
  useProfile,
} from "@mobile/lib/progress";
import { speak } from "@mobile/lib/speech";
import { useTheme } from "@mobile/lib/theme";

const VOICE_RATES = [
  { value: 0.8, label: "0.8x Chậm" },
  { value: 0.95, label: "0.95x Tự nhiên" },
  { value: 1.08, label: "1.08x Bản xứ" },
] as const;

export default function AccountTabScreen() {
  const t = useTheme();
  const { user } = useAuth();
  const profile = useProfile().data;
  const prefs = usePrefs();
  const signOut = useSignOut();
  const [saving, setSaving] = useState(false);
  const [reminderOn, setReminderOn] = useState(false);

  useEffect(() => {
    void isDailyReminderEnabled().then(setReminderOn);
  }, []);

  const updatePref = async (patch: Parameters<typeof savePrefs>[1]) => {
    setSaving(true);
    try {
      await savePrefs(prefs, patch);
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (e) {
      Alert.alert("Không lưu được", e instanceof Error ? e.message : "Vui lòng thử lại.");
    } finally {
      setSaving(false);
    }
  };

  const toggleReminder = async (next: boolean) => {
    try {
      const result = await setDailyReminder(next);
      setReminderOn(result);
    } catch (e) {
      Alert.alert("Thông báo", e instanceof Error ? e.message : "Không bật được thông báo.");
    }
  };

  const displayName = profile?.display_name ?? "Người học Sonevo";
  const initial = displayName.trim().slice(0, 1).toUpperCase() || "S";
  const level = profile?.level ?? 1;
  const lvFrom = xpForLevel(level);
  const lvTo = xpForLevel(level + 1);
  const lvPct = profile
    ? Math.min(100, Math.round(((profile.xp - lvFrom) / (lvTo - lvFrom)) * 100))
    : 0;

  const currentRate = prefs.voiceRate ?? 0.95;
  const currentGender = prefs.voiceGender ?? "female";
  const currentHandsFree = prefs.handsFree ?? true;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Midnight Navy Profile Summary Card */}
        <View style={[styles.profileHero, { backgroundColor: t.navyHero }, t.cardShadow]}>
          <View style={styles.profileTop}>
            <View style={[styles.avatar, { backgroundColor: t.primary, borderColor: t.spark }]}>
              <Text style={styles.avatarText}>{initial}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.heroName} numberOfLines={1}>
                {displayName}
              </Text>
              <Text style={styles.heroEmail} numberOfLines={1}>
                {user?.email ?? ""}
              </Text>
            </View>
            <View style={styles.lvBadge}>
              <Text style={{ color: t.spark, fontSize: 12, fontWeight: "800" }}>Lv.{level}</Text>
            </View>
          </View>

          <View style={{ gap: 6 }}>
            <View style={styles.barTrackDark}>
              <View style={[styles.barFillDark, { width: `${lvPct}%`, backgroundColor: t.spark }]} />
            </View>
            <View style={styles.rowBetween}>
              <Text style={styles.heroStatText}>
                🔥 Chuỗi tốt nhất: {profile?.best_streak ?? 0} ngày
              </Text>
              <Text style={[styles.heroStatText, { fontVariant: ["tabular-nums"] }]}>
                {profile ? `${profile.xp}/${lvTo} XP` : "0 XP"}
              </Text>
            </View>
          </View>
        </View>

        {/* Sona Voice Call Preferences */}
        <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border }, t.cardShadow]}>
          <View style={styles.rowBetween}>
            <Text style={[styles.sectionTitle, { color: t.text }]}>Giọng nói AI Sona</Text>
            <Pressable
              onPress={() =>
                void speak("Hi there! Ready to practice English with me today?", currentRate, {
                  alt: currentGender === "male",
                })
              }
              style={[styles.previewBtn, { backgroundColor: t.primarySoft }]}
            >
              <Ionicons name="volume-high" size={14} color={t.primary} />
              <Text style={{ color: t.primary, fontSize: 12, fontWeight: "800" }}>Nghe thử</Text>
            </Pressable>
          </View>

          {/* Gender Picker */}
          <Text style={[styles.subLabel, { color: t.muted }]}>Giọng đọc mặc định</Text>
          <View style={styles.chipRow}>
            {(
              [
                { id: "female", label: "Nữ (Anh – Mỹ)" },
                { id: "male", label: "Nam (Anh – Mỹ)" },
              ] as const
            ).map((g) => {
              const active = currentGender === g.id;
              return (
                <Pressable
                  key={g.id}
                  disabled={saving}
                  onPress={() => void updatePref({ voiceGender: g.id })}
                  style={[
                    styles.choicePill,
                    {
                      backgroundColor: active ? t.primarySoft : t.bg,
                      borderColor: active ? t.primary : t.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: active ? t.primary : t.text,
                      fontSize: 13,
                      fontWeight: "700",
                    }}
                  >
                    {g.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Rate Picker */}
          <Text style={[styles.subLabel, { color: t.muted }]}>Tốc độ nói</Text>
          <View style={styles.chipRow}>
            {VOICE_RATES.map((r) => {
              const active = Math.abs(currentRate - r.value) < 0.03;
              return (
                <Pressable
                  key={r.value}
                  disabled={saving}
                  onPress={() => void updatePref({ voiceRate: r.value })}
                  style={[
                    styles.choicePill,
                    {
                      backgroundColor: active ? t.primarySoft : t.bg,
                      borderColor: active ? t.primary : t.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: active ? t.primary : t.text,
                      fontSize: 12,
                      fontWeight: "700",
                    }}
                  >
                    {r.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Hands-Free Default */}
          <View style={[styles.switchRow, { borderTopColor: t.border }]}>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text style={{ color: t.text, fontSize: 14, fontWeight: "700" }}>
                Chế độ rảnh tay khi gọi thoại
              </Text>
              <Text style={{ color: t.muted, fontSize: 12, marginTop: 2 }}>
                Tự mở mic sau khi Sona nói xong và tự gửi khi bạn ngừng nói
              </Text>
            </View>
            <Switch
              value={currentHandsFree}
              disabled={saving}
              onValueChange={(v) => void updatePref({ handsFree: v })}
              trackColor={{ false: t.secondary, true: t.primary }}
            />
          </View>
        </View>

        {/* Native iOS Daily Reminder */}
        <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border }, t.cardShadow]}>
          <View style={styles.rowBetween}>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text style={{ color: t.text, fontSize: 15, fontWeight: "800" }}>
                Nhắc học mỗi ngày (20:00)
              </Text>
              <Text style={{ color: t.muted, fontSize: 12, marginTop: 2 }}>
                Thông báo cục bộ trên iPhone giúp giữ chuỗi ngày học đều đặn
              </Text>
            </View>
            <Switch
              value={reminderOn}
              onValueChange={(v) => void toggleReminder(v)}
              trackColor={{ false: t.secondary, true: t.primary }}
            />
          </View>
        </View>

        {/* Daily Goal */}
        <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border }, t.cardShadow]}>
          <Text style={[styles.sectionTitle, { color: t.text }]}>Mục tiêu mỗi ngày</Text>
          <View style={styles.goalGrid}>
            {DAILY_GOALS.map((g) => {
              const active = (prefs.dailyXp ?? DEFAULT_DAILY_XP) === g.xp;
              return (
                <Pressable
                  key={g.xp}
                  disabled={saving}
                  onPress={() => void updatePref({ dailyXp: g.xp })}
                  style={[
                    styles.goalTile,
                    {
                      backgroundColor: active ? t.primarySoft : t.bg,
                      borderColor: active ? t.primary : t.border,
                    },
                  ]}
                >
                  <Text style={{ color: t.text, fontSize: 15, fontWeight: "800" }}>
                    {g.minutes} phút
                  </Text>
                  <Text style={{ color: t.muted, fontSize: 12, marginTop: 2 }}>
                    {g.label} · {g.xp} XP
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Active Track */}
        <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border }, t.cardShadow]}>
          <Text style={[styles.sectionTitle, { color: t.text }]}>Lộ trình chính</Text>
          <View style={{ gap: 8, marginTop: 10 }}>
            {TRACKS.filter((x) => x.status !== "soon").map((track) => {
              const active = (prefs.track ?? "core") === track.id;
              return (
                <Pressable
                  key={track.id}
                  disabled={saving}
                  onPress={() => void updatePref({ track: track.id })}
                  style={[
                    styles.trackRow,
                    {
                      backgroundColor: active ? t.primarySoft : t.bg,
                      borderColor: active ? t.primary : t.border,
                    },
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: t.text, fontSize: 14, fontWeight: "700" }}>
                      {track.title}
                    </Text>
                    <Text style={{ color: t.muted, fontSize: 12 }}>{track.levels}</Text>
                  </View>
                  {active && <Ionicons name="checkmark-circle" size={20} color={t.primary} />}
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Sign Out */}
        <Pressable
          onPress={() =>
            Alert.alert(
              "Đăng xuất",
              "Tiến độ học tập của bạn đã được đồng bộ an toàn trên máy chủ.",
              [
                { text: "Hủy", style: "cancel" },
                { text: "Đăng xuất", style: "destructive", onPress: () => void signOut() },
              ],
            )
          }
          style={[styles.signOutBtn, { borderColor: t.destructive }]}
        >
          <Ionicons name="log-out-outline" size={18} color={t.destructive} />
          <Text style={{ color: t.destructive, fontSize: 15, fontWeight: "700" }}>Đăng xuất</Text>
        </Pressable>

        <Text style={{ color: t.muted, fontSize: 11, textAlign: "center", marginTop: 4 }}>
          Sonevo iOS v1.0 · Đồng bộ thời gian thực cùng sonevo.vercel.app
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 18, paddingTop: 10, paddingBottom: 36, gap: 14 },
  profileHero: {
    borderRadius: 26,
    padding: 20,
    gap: 16,
  },
  profileTop: { flexDirection: "row", alignItems: "center", gap: 12 },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 18,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { color: "#FFFFFF", fontSize: 22, fontWeight: "800" },
  heroName: { color: "#FFFFFF", fontSize: 19, fontWeight: "800" },
  heroEmail: { color: "rgba(226,232,240,0.7)", fontSize: 12, marginTop: 2 },
  lvBadge: {
    backgroundColor: "rgba(163, 230, 53, 0.14)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  barTrackDark: {
    height: 7,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.14)",
    overflow: "hidden",
  },
  barFillDark: { height: "100%", borderRadius: 999 },
  heroStatText: { color: "rgba(226,232,240,0.8)", fontSize: 12, fontWeight: "700" },
  card: { borderWidth: 1, borderRadius: 22, padding: 16 },
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sectionTitle: { fontSize: 16, fontWeight: "800" },
  previewBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  subLabel: { fontSize: 12, fontWeight: "700", marginTop: 12, marginBottom: 6 },
  chipRow: { flexDirection: "row", gap: 8 },
  choicePill: {
    flex: 1,
    borderWidth: 1.5,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: "center",
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
  },
  goalGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 },
  goalTile: { width: "48%", borderWidth: 1.5, borderRadius: 16, padding: 12 },
  trackRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderRadius: 14,
    padding: 12,
  },
  signOutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 6,
  },
});
