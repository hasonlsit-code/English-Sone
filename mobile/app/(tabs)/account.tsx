import { useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

import { TRACKS } from "@/data/curriculum";
import { useAuth, useSignOut } from "@mobile/lib/auth";
import { isDailyReminderEnabled, setDailyReminder } from "@mobile/lib/notifications";
import {
  DAILY_GOALS,
  DEFAULT_DAILY_XP,
  savePrefs,
  usePrefs,
  useProfile,
} from "@mobile/lib/progress";
import { useTheme } from "@mobile/lib/theme";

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

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <View style={[styles.profileCard, { backgroundColor: t.card, borderColor: t.border }]}>
          <View style={[styles.avatar, { backgroundColor: t.primary }]}>
            <Ionicons name="person" size={26} color="#FFFFFF" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: t.text, fontSize: 20, fontWeight: "800" }} numberOfLines={1}>
              {profile?.display_name ?? "Người học Sonevo"}
            </Text>
            <Text style={{ color: t.muted, fontSize: 13, marginTop: 2 }} numberOfLines={1}>
              {user?.email ?? ""}
            </Text>
          </View>
        </View>

        {/* Native iOS Daily Reminder */}
        <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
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
        <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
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
        <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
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
            Alert.alert("Đăng xuất", "Tiến độ học tập của bạn đã được đồng bộ an toàn trên máy chủ.", [
              { text: "Hủy", style: "cancel" },
              { text: "Đăng xuất", style: "destructive", onPress: () => void signOut() },
            ])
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
  scroll: { padding: 18, paddingBottom: 36, gap: 14 },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    borderWidth: 1,
    borderRadius: 22,
    padding: 16,
  },
  avatar: { width: 54, height: 54, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  card: { borderWidth: 1, borderRadius: 22, padding: 16 },
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sectionTitle: { fontSize: 15, fontWeight: "800" },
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
