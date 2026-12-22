import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { allLessons, getTrack, trackLessons, type Phrase } from "@/data/curriculum";
import {
  countPhrases,
  duePhraseKeys,
  lessonState,
  trackProgress,
  type ScoreMap,
} from "@/lib/curriculum";
import { GRAMMAR_LESSONS } from "@/lib/grammar";
import { isMastered, saigonToday, xpForLevel, type ProgressMap } from "@/lib/srs";
import {
  DEFAULT_DAILY_XP,
  useLessonScores,
  usePrefs,
  useProfile,
  useSessions,
  useTodayXp,
  useWordProgress,
  type SessionRow,
} from "@mobile/lib/progress";
import { speak } from "@mobile/lib/speech";
import { trackColor, useTheme } from "@mobile/lib/theme";

const EMPTY_SCORES: ScoreMap = {};
const EMPTY_WORDS: ProgressMap = {};
const EMPTY_SESSIONS: SessionRow[] = [];
const WEEKDAY_VI = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"] as const;

function saigonDateOf(iso: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(iso));
}

function yesterdayOf(today: string) {
  const d = new Date(`${today}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

function greeting(): string {
  const h = Number(
    new Intl.DateTimeFormat("en-GB", {
      hour: "numeric",
      hour12: false,
      timeZone: "Asia/Ho_Chi_Minh",
    }).format(new Date()),
  );
  return h < 11
    ? "Chào buổi sáng"
    : h < 14
      ? "Chào buổi trưa"
      : h < 18
        ? "Chào buổi chiều"
        : "Chào buổi tối";
}

export default function DashboardScreen() {
  const t = useTheme();
  const router = useRouter();
  const today = useMemo(() => saigonToday(), []);
  const profile = useProfile().data;
  const prefs = usePrefs();
  const scores = (useLessonScores().data as ScoreMap | undefined) ?? EMPTY_SCORES;
  const progress = useWordProgress().data ?? EMPTY_WORDS;
  const sessions = useSessions().data ?? EMPTY_SESSIONS;
  const todayXp = useTodayXp(today).data ?? 0;
  const [phraseOffset, setPhraseOffset] = useState(0);

  const track = getTrack(prefs.track ?? "core") ?? getTrack("core")!;
  const prog = trackProgress(track, scores);
  const tColor = trackColor(track.id);
  const duePhrases = duePhraseKeys(progress, today, 99).length;
  const phrasesLearned = countPhrases(progress, 1);
  const wordsMastered = useMemo(
    () =>
      Object.values(progress).filter((wp) => !wp.word_id.startsWith("ph:") && isMastered(wp))
        .length,
    [progress],
  );
  const goal = prefs.dailyXp ?? DEFAULT_DAILY_XP;
  const goalPct = Math.min(100, Math.round((todayXp / goal) * 100));

  const level = profile?.level ?? 1;
  const lvFrom = xpForLevel(level);
  const lvTo = xpForLevel(level + 1);
  const lvPct = profile
    ? Math.min(100, Math.round(((profile.xp - lvFrom) / (lvTo - lvFrom)) * 100))
    : 0;
  const streakAlive = !!profile?.last_study_date && profile.last_study_date >= yesterdayOf(today);
  const streak = streakAlive ? (profile?.streak ?? 0) : 0;

  const liveLessons = useMemo(() => allLessons(), []);
  const totalLessonsDone = useMemo(
    () => liveLessons.filter((l) => lessonState(l.id, scores).done).length,
    [liveLessons, scores],
  );
  const grammarDone = useMemo(
    () => GRAMMAR_LESSONS.filter((g) => (scores[g.id]?.attempts ?? 0) > 0).length,
    [scores],
  );

  const weeklyDays = useMemo(() => {
    const byDay = new Map<string, number>();
    for (const s of sessions) {
      const k = saigonDateOf(s.created_at);
      byDay.set(k, (byDay.get(k) ?? 0) + (s.xp ?? 0));
    }
    const base = new Date(`${today}T00:00:00Z`);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(base);
      d.setUTCDate(base.getUTCDate() - (6 - i));
      const date = d.toISOString().slice(0, 10);
      return {
        date,
        label: WEEKDAY_VI[d.getUTCDay()] ?? "",
        xp: byDay.get(date) ?? 0,
        isToday: date === today,
      };
    });
  }, [today, sessions]);

  const activeDays7 = weeklyDays.filter((d) => d.xp > 0).length;
  const weeklyXp = weeklyDays.reduce((sum, d) => sum + d.xp, 0);
  const todaySessions = sessions.filter((s) => saigonDateOf(s.created_at) === today);
  const doneLessonToday = todaySessions.some((s) => s.mode === "conversation");
  const doneReviewToday = todaySessions.some(
    (s) => s.mode === "review" || s.mode === "lesson" || s.mode === "flashcards",
  );

  const warmupPool = useMemo(() => {
    const ordered = [
      ...(prog.next ? [prog.next] : []),
      ...trackLessons(track).filter((l) => l.id !== prog.next?.id),
    ];
    const out: { phrase: Phrase; lessonTitle: string; level: string; lessonId: string }[] = [];
    for (const l of ordered) {
      for (const ph of l.phrases) {
        if (ph.vietlish || ph.pronunciationTip || ph.ipa) {
          out.push({ phrase: ph, lessonTitle: l.titleVi, level: l.level, lessonId: l.id });
        }
      }
    }
    return out;
  }, [prog.next, track]);

  const daySeed = Number(today.replace(/-/g, "")) || 0;
  const warmup = warmupPool.length
    ? warmupPool[(daySeed + phraseOffset) % warmupPool.length]
    : undefined;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header Greeting */}
        <View style={styles.header}>
          <Text style={[styles.eyebrow, { color: t.muted }]}>{greeting().toUpperCase()}</Text>
          <Text style={[styles.name, { color: t.text }]} numberOfLines={1}>
            {profile?.display_name ?? "Người học Sonevo"}
          </Text>
          <View style={styles.lvRow}>
            <View style={[styles.badge, { backgroundColor: t.primarySoft }]}>
              <Text style={{ color: t.primary, fontSize: 11, fontWeight: "700" }}>Lv.{level}</Text>
            </View>
            <View style={[styles.barTrack, { backgroundColor: t.secondary }]}>
              <View style={[styles.barFill, { width: `${lvPct}%`, backgroundColor: t.primary }]} />
            </View>
            <Text style={{ color: t.muted, fontSize: 11, fontWeight: "600" }}>
              {profile ? `${profile.xp}/${lvTo} XP` : ""}
            </Text>
          </View>
        </View>

        {/* Telemetry Row */}
        <View style={styles.statRow}>
          <StatPill
            bg={t.card}
            border={t.border}
            icon="flame"
            iconColor={t.streak}
            value={`${streak}`}
            label="Chuỗi ngày"
            textColor={t.text}
            mutedColor={t.muted}
          />
          <StatPill
            bg={t.card}
            border={t.border}
            icon="checkmark-circle"
            iconColor={t.success}
            value={`${phrasesLearned}`}
            label="Mẫu câu nhớ"
            textColor={t.text}
            mutedColor={t.muted}
          />
          <StatPill
            bg={t.card}
            border={t.border}
            icon="flash"
            iconColor={t.primary}
            value={`${todayXp}/${goal}`}
            label={goalPct >= 100 ? "Đạt mục tiêu" : "XP hôm nay"}
            textColor={t.text}
            mutedColor={t.muted}
          />
        </View>

        {/* Active Lesson Hero Card */}
        <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
          <View style={[styles.topStrip, { backgroundColor: tColor }]} />
          <View style={styles.cardHeaderRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.microLabel, { color: t.muted }]}>LỘ TRÌNH CHÍNH</Text>
              <Text style={[styles.trackTitle, { color: t.text }]}>{track.title}</Text>
            </View>
            <Pressable
              onPress={() => router.push("/(tabs)/learn")}
              style={[styles.chipBtn, { borderColor: t.border }]}
            >
              <Text style={{ color: t.muted, fontSize: 12, fontWeight: "600" }}>Đổi</Text>
            </Pressable>
          </View>

          {prog.next ? (
            <>
              <View style={styles.metaRow}>
                <View style={[styles.badge, { backgroundColor: t.primarySoft }]}>
                  <Text style={{ color: t.primary, fontSize: 11, fontWeight: "700" }}>
                    Bài {prog.done + 1}/{prog.total}
                  </Text>
                </View>
                <View style={[styles.badge, { backgroundColor: t.secondary }]}>
                  <Text style={{ color: t.text, fontSize: 11, fontWeight: "700" }}>
                    {prog.next.level}
                  </Text>
                </View>
                <Text style={{ color: t.muted, fontSize: 12 }}>~{prog.next.minutes} phút</Text>
              </View>
              <Text style={[styles.lessonTitle, { color: t.text }]}>{prog.next.titleVi}</Text>
              <Text style={[styles.lessonGoal, { color: t.muted }]}>{prog.next.goal}</Text>

              <Pressable
                onPress={() => {
                  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  router.push(`/talk/${prog.next!.id}`);
                }}
                style={[styles.ctaBtn, { backgroundColor: t.primary }]}
              >
                <Ionicons name="play" size={16} color="#FFFFFF" />
                <Text style={styles.ctaText}>{prog.done ? "Học tiếp bài này" : "Bắt đầu học"}</Text>
              </Pressable>
            </>
          ) : (
            <View style={[styles.doneBanner, { backgroundColor: t.successSoft }]}>
              <Text style={{ color: t.success, fontWeight: "700", fontSize: 14 }}>
                Bạn đã hoàn thành lộ trình này! Hãy chọn lộ trình IELTS hoặc Chuyên ngành tiếp theo.
              </Text>
            </View>
          )}

          <View style={styles.progressFooter}>
            <View style={[styles.barTrack, { backgroundColor: t.secondary }]}>
              <View style={[styles.barFill, { width: `${prog.pct}%`, backgroundColor: tColor }]} />
            </View>
            <Text style={{ color: t.muted, fontSize: 12, fontWeight: "600" }}>
              {prog.done}/{prog.total} bài · {prog.stars}★
            </Text>
          </View>
        </View>

        {/* 10-Minute Daily Study Plan */}
        <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
          <Text style={[styles.sectionTag, { color: t.primary }]}>KẾ HOẠCH 10 PHÚT HÔM NAY</Text>
          <View style={{ gap: 10, marginTop: 10 }}>
            <PlanStep
              bg={duePhrases > 0 ? t.accentSoft : doneReviewToday ? t.successSoft : t.bg}
              border={duePhrases > 0 ? t.accent : t.border}
              icon={doneReviewToday && duePhrases === 0 ? "checkmark" : "calendar-outline"}
              iconBg={duePhrases > 0 ? t.accent : doneReviewToday ? t.success : t.primarySoft}
              iconFg={duePhrases > 0 || doneReviewToday ? "#FFFFFF" : t.primary}
              title={
                duePhrases > 0
                  ? `Ôn ${duePhrases} mẫu câu đến hạn SRS`
                  : "Ôn nhanh mẫu câu & từ vựng"
              }
              sub="Khóa trí nhớ dài hạn · ~2 phút"
              textColor={t.text}
              mutedColor={t.muted}
              onPress={() => router.push("/review")}
            />
            {prog.next && (
              <PlanStep
                bg={doneLessonToday ? t.successSoft : t.bg}
                border={t.border}
                icon={doneLessonToday ? "checkmark" : "play"}
                iconBg={doneLessonToday ? t.success : t.primarySoft}
                iconFg={doneLessonToday ? "#FFFFFF" : t.primary}
                title={doneLessonToday ? "Đã xong 1 bài hôm nay!" : `Học: ${prog.next.titleVi}`}
                sub={`Nghe không chữ → IPA → Đọc đuổi · ~${prog.next.minutes} phút`}
                textColor={t.text}
                mutedColor={t.muted}
                onPress={() => router.push(`/talk/${prog.next!.id}`)}
              />
            )}
            <PlanStep
              bg={t.bg}
              border={t.border}
              icon="sparkles"
              iconBg={t.obsidian}
              iconFg="#FFFFFF"
              title="Thực chiến 60 giây cùng AI Sona"
              sub={prog.next ? `Nhập vai: ${prog.next.titleVi}` : "Luyện phản xạ IELTS Speaking"}
              textColor={t.text}
              mutedColor={t.muted}
              onPress={() =>
                router.push({
                  pathname: "/(tabs)/sona",
                  params: prog.next ? { mode: "roleplay", topic: prog.next.titleVi } : { mode: "ielts" },
                })
              }
            />
          </View>
        </View>

        {/* 30-Second Audio & Anti-Vietlish Warmup */}
        {warmup && (
          <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
            <View style={styles.cardHeaderRow}>
              <View style={[styles.badge, { backgroundColor: t.primarySoft }]}>
                <Text style={{ color: t.primary, fontSize: 11, fontWeight: "700" }}>
                  Khởi động 30 giây
                </Text>
              </View>
              <Pressable
                onPress={() => setPhraseOffset((n) => n + 1)}
                style={[styles.chipBtn, { borderColor: t.border }]}
              >
                <Text style={{ color: t.muted, fontSize: 12, fontWeight: "600" }}>Đổi câu</Text>
              </Pressable>
            </View>

            <Text style={[styles.warmupEn, { color: t.text }]}>{warmup.phrase.en}</Text>
            {warmup.phrase.ipa && (
              <Text style={[styles.ipa, { color: t.primary }]}>{warmup.phrase.ipa}</Text>
            )}
            <Text style={{ color: t.muted, fontSize: 14, marginTop: 4 }}>{warmup.phrase.vi}</Text>

            <View style={styles.audioBtnRow}>
              <Pressable
                onPress={() => void speak(warmup.phrase.en, 0.92)}
                style={[styles.smallBtn, { backgroundColor: t.primary }]}
              >
                <Ionicons name="volume-high" size={15} color="#FFFFFF" />
                <Text style={{ color: "#FFFFFF", fontSize: 13, fontWeight: "700" }}>Nghe 1.0x</Text>
              </Pressable>
              <Pressable
                onPress={() => void speak(warmup.phrase.en, 0.6)}
                style={[styles.smallBtn, { backgroundColor: t.secondary }]}
              >
                <Text style={{ color: t.text, fontSize: 13, fontWeight: "700" }}>🐢 0.6x Chậm</Text>
              </Pressable>
            </View>

            {warmup.phrase.vietlish && (
              <View style={[styles.tipBox, { backgroundColor: t.destructiveSoft }]}>
                <Text style={{ color: t.destructive, fontSize: 12, fontWeight: "700" }}>
                  Tránh Vietlish:
                </Text>
                <Text style={{ color: t.text, fontSize: 13, marginTop: 2, lineHeight: 19 }}>
                  <Text style={{ textDecorationLine: "line-through", opacity: 0.7 }}>
                    {warmup.phrase.vietlish.wrong}
                  </Text>{" "}
                  — {warmup.phrase.vietlish.why}
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Personal 7-Day Rhythm & Mastery (Zero Leaderboard) */}
        <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
          <View style={styles.cardHeaderRow}>
            <Text style={[styles.sectionTag, { color: t.primary }]}>NHỊP HỌC 7 NGÀY &amp; TIẾN ĐỘ</Text>
            <Text style={{ color: t.muted, fontSize: 12, fontWeight: "600" }}>
              {activeDays7}/7 ngày · +{weeklyXp} XP
            </Text>
          </View>

          <View style={styles.weekRow}>
            {weeklyDays.map((d) => {
              const hPct =
                d.xp > 0 ? Math.max(18, Math.min(100, Math.round((d.xp / goal) * 100))) : 10;
              return (
                <View key={d.date} style={styles.weekCol}>
                  <View style={[styles.weekBarWrap, { backgroundColor: t.secondary }]}>
                    <View
                      style={[
                        styles.weekBarFill,
                        {
                          height: `${hPct}%`,
                          backgroundColor:
                            d.xp >= goal ? t.success : d.xp > 0 ? t.primary : t.border,
                        },
                      ]}
                    />
                  </View>
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: "700",
                      color: d.isToday ? t.primary : t.muted,
                      marginTop: 6,
                    }}
                  >
                    {d.isToday ? "Nay" : d.label}
                  </Text>
                </View>
              );
            })}
          </View>

          <View style={[styles.masteryGrid, { borderTopColor: t.border }]}>
            <MasteryItem
              label="Bài giao tiếp"
              value={`${totalLessonsDone}/${liveLessons.length}`}
              textColor={t.text}
              mutedColor={t.muted}
              bg={t.bg}
            />
            <MasteryItem
              label="Ngữ pháp"
              value={`${grammarDone}/${GRAMMAR_LESSONS.length}`}
              textColor={t.text}
              mutedColor={t.muted}
              bg={t.bg}
            />
            <MasteryItem
              label="Từ vựng 3000"
              value={`${wordsMastered}/3000`}
              textColor={t.text}
              mutedColor={t.muted}
              bg={t.bg}
            />
            <MasteryItem
              label="Mẫu câu nhớ"
              value={`${phrasesLearned}`}
              textColor={t.text}
              mutedColor={t.muted}
              bg={t.bg}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function StatPill({
  bg,
  border,
  icon,
  iconColor,
  value,
  label,
  textColor,
  mutedColor,
}: {
  bg: string;
  border: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  value: string;
  label: string;
  textColor: string;
  mutedColor: string;
}) {
  return (
    <View style={[styles.statCard, { backgroundColor: bg, borderColor: border }]}>
      <Ionicons name={icon} size={18} color={iconColor} />
      <Text style={{ color: textColor, fontSize: 16, fontWeight: "800", marginTop: 4 }}>{value}</Text>
      <Text style={{ color: mutedColor, fontSize: 11, fontWeight: "600" }}>{label}</Text>
    </View>
  );
}

function PlanStep({
  bg,
  border,
  icon,
  iconBg,
  iconFg,
  title,
  sub,
  textColor,
  mutedColor,
  onPress,
}: {
  bg: string;
  border: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconBg: string;
  iconFg: string;
  title: string;
  sub: string;
  textColor: string;
  mutedColor: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={[styles.planStep, { backgroundColor: bg, borderColor: border }]}>
      <View style={[styles.planIcon, { backgroundColor: iconBg }]}>
        <Ionicons name={icon} size={16} color={iconFg} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: textColor, fontSize: 14, fontWeight: "700" }} numberOfLines={1}>
          {title}
        </Text>
        <Text style={{ color: mutedColor, fontSize: 12, marginTop: 1 }} numberOfLines={1}>
          {sub}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={16} color={mutedColor} />
    </Pressable>
  );
}

function MasteryItem({
  label,
  value,
  textColor,
  mutedColor,
  bg,
}: {
  label: string;
  value: string;
  textColor: string;
  mutedColor: string;
  bg: string;
}) {
  return (
    <View style={[styles.masteryItem, { backgroundColor: bg }]}>
      <Text style={{ color: mutedColor, fontSize: 11, fontWeight: "600" }}>{label}</Text>
      <Text style={{ color: textColor, fontSize: 16, fontWeight: "800", marginTop: 2 }}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 18, paddingBottom: 32, gap: 16 },
  header: { gap: 4 },
  eyebrow: { fontSize: 11, fontWeight: "700", letterSpacing: 0.8 },
  name: { fontSize: 26, fontWeight: "800", letterSpacing: -0.5 },
  lvRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 6 },
  badge: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999 },
  barTrack: { flex: 1, height: 7, borderRadius: 999, overflow: "hidden" },
  barFill: { height: "100%", borderRadius: 999 },
  statRow: { flexDirection: "row", gap: 10 },
  statCard: { flex: 1, borderWidth: 1, borderRadius: 18, padding: 12 },
  card: { borderWidth: 1, borderRadius: 24, padding: 18, overflow: "hidden" },
  topStrip: { position: "absolute", top: 0, left: 0, right: 0, height: 4 },
  cardHeaderRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  microLabel: { fontSize: 10, fontWeight: "700", letterSpacing: 0.7 },
  trackTitle: { fontSize: 15, fontWeight: "800", marginTop: 2 },
  chipBtn: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 5 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 14 },
  lessonTitle: { fontSize: 22, fontWeight: "800", marginTop: 8, letterSpacing: -0.3 },
  lessonGoal: { fontSize: 14, lineHeight: 20, marginTop: 4 },
  ctaBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 48,
    borderRadius: 14,
    marginTop: 16,
  },
  ctaText: { color: "#FFFFFF", fontSize: 15, fontWeight: "700" },
  doneBanner: { borderRadius: 14, padding: 14, marginTop: 14 },
  progressFooter: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 16 },
  sectionTag: { fontSize: 11, fontWeight: "800", letterSpacing: 0.7 },
  planStep: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
  },
  planIcon: { width: 34, height: 34, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  warmupEn: { fontSize: 19, fontWeight: "800", marginTop: 12, lineHeight: 26 },
  ipa: { fontSize: 13, fontWeight: "600", marginTop: 4, fontFamily: "Menlo" },
  audioBtnRow: { flexDirection: "row", gap: 8, marginTop: 14 },
  smallBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
  },
  tipBox: { borderRadius: 14, padding: 12, marginTop: 14 },
  weekRow: { flexDirection: "row", gap: 8, marginTop: 14 },
  weekCol: { flex: 1, alignItems: "center" },
  weekBarWrap: {
    width: "100%",
    height: 68,
    borderRadius: 10,
    padding: 4,
    justifyContent: "flex-end",
  },
  weekBarFill: { width: "100%", borderRadius: 6 },
  masteryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
  },
  masteryItem: { width: "48%", borderRadius: 14, padding: 12 },
});
