import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { allLessons, getTrack, trackLessons, type Phrase } from "@/data/curriculum";
import {
  alignSpeech,
  countPhrases,
  duePhraseKeys,
  lessonState,
  trackProgress,
  type ScoreMap,
  type SpeechAlignment,
} from "@/lib/curriculum";
import { dailyPlan } from "@/lib/study";
import { GRAMMAR_LESSONS } from "@/lib/grammar";
import { isMastered, saigonToday, type ProgressMap } from "@/lib/srs";
import { ProgressRing } from "@mobile/components/ProgressRing";
import { useVoiceRecorder } from "@mobile/lib/listen";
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
  const today = saigonToday();
  const profile = useProfile().data;
  const prefs = usePrefs();
  const scores = (useLessonScores().data as ScoreMap | undefined) ?? EMPTY_SCORES;
  const progress = useWordProgress().data ?? EMPTY_WORDS;
  const sessions = useSessions().data ?? EMPTY_SESSIONS;
  const todayXp = useTodayXp(today).data ?? 0;

  const [phraseOffset, setPhraseOffset] = useState(0);
  const [warmupAlign, setWarmupAlign] = useState<SpeechAlignment | null>(null);
  const [warmupErr, setWarmupErr] = useState<string | null>(null);
  const voice = useVoiceRecorder();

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
  const plan = dailyPlan(todaySessions, duePhrases);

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

  const openQuickCall = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (prog.next?.aiMission) {
      router.push({
        pathname: "/voice-call",
        params: {
          title: prog.next.titleVi,
          scenario: prog.next.aiMission.scenario,
          openingEn: prog.next.aiMission.openingEn,
          openingVi: prog.next.aiMission.openingVi,
          level: prog.next.level,
        },
      });
    } else {
      router.push({ pathname: "/voice-call", params: { scenarioId: "free-talk" } });
    }
  };

  const handleWarmupMic = async (targetEn: string) => {
    setWarmupErr(null);
    if (voice.status === "transcribing") return;
    try {
      if (voice.status === "recording") {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        const transcript = await voice.stopAndTranscribe("en-US");
        setWarmupAlign(alignSpeech(transcript, targetEn));
      } else {
        setWarmupAlign(null);
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        await voice.startRecording();
      }
    } catch (e) {
      setWarmupErr(e instanceof Error ? e.message : "Chưa thu âm được.");
    }
  };

  const firstName = (profile?.display_name ?? "bạn").trim();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Compact Top Greeting + Telemetry Pills */}
        <View style={styles.topRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.greetingSub, { color: t.muted }]}>{greeting()}</Text>
            <Text style={[styles.name, { color: t.text }]} numberOfLines={1}>
              {firstName}
            </Text>
          </View>
          <View style={styles.pillRow}>
            <View style={[styles.telemetryPill, { backgroundColor: t.amberSoft }]}>
              <Ionicons name="flame" size={15} color={t.amber} />
              <Text style={[styles.telemetryVal, { color: t.dark ? "#FDE68A" : "#92400E" }]}>
                {streak}
              </Text>
            </View>
            <View style={[styles.telemetryPill, { backgroundColor: t.primarySoft }]}>
              <Ionicons name="flash" size={14} color={t.primary} />
              <Text style={[styles.telemetryVal, { color: t.primary }]}>{todayXp}</Text>
            </View>
          </View>
        </View>

        <View
          style={[
            styles.heroCard,
            { backgroundColor: t.card, borderColor: t.border },
            t.cardShadow,
          ]}
        >
          <Image
            source={require("../../assets/sona-london.jpg")}
            style={styles.heroArt}
            resizeMode="cover"
          />
          <View style={styles.heroTopRow}>
            <View style={{ flex: 1, gap: 6 }}>
              <Pressable
                onPress={() => router.push("/(tabs)/learn")}
                style={[styles.trackChip, { backgroundColor: t.primarySoft }]}
              >
                <View style={[styles.trackDot, { backgroundColor: tColor }]} />
                <Text style={[styles.trackChipText, { color: t.primary }]} numberOfLines={1}>
                  {track.title}
                </Text>
                <Ionicons name="chevron-forward" size={12} color={t.primary} />
              </Pressable>

              {prog.next ? (
                <>
                  <Text style={[styles.heroLessonTitle, { color: t.text }]}>
                    {prog.next.titleVi}
                  </Text>
                  <Text style={[styles.heroMeta, { color: t.muted }]}>
                    {prog.next.level} · {prog.next.minutes} phút · {prog.next.phrases.length} mẫu
                    câu
                  </Text>
                </>
              ) : (
                <>
                  <Text style={[styles.heroLessonTitle, { color: t.text }]}>
                    Xuất sắc! Hoàn thành lộ trình
                  </Text>
                  <Text style={[styles.heroMeta, { color: t.muted }]}>
                    Chọn lộ trình mới hoặc gọi thoại luyện phản xạ
                  </Text>
                </>
              )}
            </View>

            <ProgressRing
              size={66}
              strokeWidth={6}
              progress={goalPct}
              color={goalPct === 100 ? t.success : t.primary}
              trackColor={t.secondary}
            >
              <Text style={[styles.ringPct, { color: t.text }]}>{goalPct}%</Text>
              <Text style={[styles.ringSub, { color: t.muted }]}>hôm nay</Text>
            </ProgressRing>
          </View>

          <View style={styles.heroCtaRow}>
            <Pressable
              onPress={() => {
                void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                if (prog.next) router.push(`/talk/${prog.next.id}`);
                else router.push("/(tabs)/learn");
              }}
              style={({ pressed }) => [
                styles.heroPrimaryBtn,
                { backgroundColor: t.primary, transform: [{ scale: pressed ? 0.97 : 1 }] },
              ]}
            >
              <Ionicons name="play" size={16} color="#FFFFFF" />
              <Text style={styles.heroPrimaryText}>
                {prog.next ? (prog.done ? "Học tiếp" : "Bắt đầu") : "Chọn lộ trình"}
              </Text>
            </Pressable>

            <Pressable
              onPress={openQuickCall}
              style={({ pressed }) => [
                styles.heroVoiceBtn,
                { backgroundColor: t.primarySoft, borderColor: t.border },
                { transform: [{ scale: pressed ? 0.97 : 1 }] },
              ]}
            >
              <Ionicons name="mic" size={16} color={t.primary} />
              <Text style={[styles.heroVoiceText, { color: t.primary }]}>Nói với Sona</Text>
            </Pressable>
          </View>

          <View style={styles.heroBarRow}>
            <View style={[styles.heroBarTrack, { backgroundColor: t.secondary }]}>
              <View
                style={[styles.heroBarFill, { width: `${prog.pct}%`, backgroundColor: t.primary }]}
              />
            </View>
            <Text style={[styles.heroBarLabel, { color: t.muted }]}>
              {prog.done}/{prog.total} bài · {prog.stars}★
            </Text>
          </View>
        </View>

        {/* TIER 2: Compact 3-Step Daily Checklist */}
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: t.text }]}>Kế hoạch hôm nay</Text>
            <View style={[styles.countPill, { backgroundColor: t.sparkSoft }]}>
              <Text style={{ color: t.sparkText, fontSize: 12, fontWeight: "800" }}>
                {plan.completed}/3
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.surfaceCard,
              { backgroundColor: t.card, borderColor: t.border },
              t.cardShadow,
            ]}
          >
            <ChecklistRow
              done={plan.review}
              urgent={duePhrases > 0}
              icon="repeat"
              title={duePhrases > 0 ? `Ôn ${duePhrases} mẫu câu đến hạn` : "Ôn nhanh 3 mẫu câu"}
              meta="2 phút"
              theme={t}
              onPress={() => router.push("/review")}
            />
            {prog.next ? (
              <>
                <View style={[styles.divider, { backgroundColor: t.border }]} />
                <ChecklistRow
                  done={plan.lesson}
                  icon="play"
                  title={plan.lesson ? "Đã hoàn thành 1 bài hôm nay" : prog.next.titleVi}
                  meta={`${prog.next.minutes} phút`}
                  theme={t}
                  onPress={() => router.push(`/talk/${prog.next!.id}`)}
                />
              </>
            ) : (
              <>
                <View style={[styles.divider, { backgroundColor: t.border }]} />
                <ChecklistRow
                  done={plan.lesson}
                  icon="play"
                  title={plan.lesson ? "Đã học bài giao tiếp" : "Chọn bài giao tiếp"}
                  meta=""
                  theme={t}
                  onPress={() => router.push("/(tabs)/learn")}
                />
              </>
            )}
            <View style={[styles.divider, { backgroundColor: t.border }]} />
            <ChecklistRow
              done={plan.call}
              icon="call"
              title="Luyện nói cùng Sona"
              meta="2 phút"
              theme={t}
              onPress={openQuickCall}
            />
          </View>
        </View>

        {/* TIER 2: Interactive 30-Second Speak Warmup */}
        {warmup && (
          <View style={styles.sectionBlock}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: t.text }]}>Khởi động 30 giây</Text>
              <Pressable
                disabled={voice.status === "recording" || voice.status === "transcribing"}
                onPress={() => {
                  setPhraseOffset((n) => n + 1);
                  setWarmupAlign(null);
                  setWarmupErr(null);
                }}
                style={[styles.ghostChip, { backgroundColor: t.secondary }]}
              >
                <Ionicons name="refresh" size={13} color={t.text} />
                <Text style={{ color: t.text, fontSize: 12, fontWeight: "700" }}>Đổi câu</Text>
              </Pressable>
            </View>

            <View
              style={[
                styles.surfaceCard,
                { backgroundColor: t.card, borderColor: t.border, padding: 18 },
                t.cardShadow,
              ]}
            >
              {warmupAlign ? (
                <Text style={styles.warmupEn}>
                  {warmupAlign.words.map((w, idx) => (
                    <Text
                      key={idx}
                      style={{
                        color: w.matched ? t.success : t.destructive,
                        textDecorationLine: w.matched ? "none" : "underline",
                      }}
                    >
                      {w.word}
                      {idx < warmupAlign.words.length - 1 ? " " : ""}
                    </Text>
                  ))}
                </Text>
              ) : (
                <Text style={[styles.warmupEn, { color: t.text }]}>{warmup.phrase.en}</Text>
              )}

              {warmup.phrase.ipa && (
                <Text style={[styles.ipa, { color: t.primary }]}>{warmup.phrase.ipa}</Text>
              )}
              <Text style={{ color: t.muted, fontSize: 14, marginTop: 4, lineHeight: 20 }}>
                {warmup.phrase.vi}
              </Text>

              <View style={styles.audioRow}>
                <Pressable
                  onPress={() =>
                    void speak(warmup.phrase.en, prefs.voiceRate ?? 0.92, {
                      alt: prefs.voiceGender === "male",
                    })
                  }
                  style={[styles.actionChip, { backgroundColor: t.primary }]}
                >
                  <Ionicons name="volume-high" size={15} color="#FFFFFF" />
                  <Text style={{ color: "#FFFFFF", fontSize: 13, fontWeight: "700" }}>Nghe</Text>
                </Pressable>
                <Pressable
                  onPress={() =>
                    void speak(warmup.phrase.en, 0.62, { alt: prefs.voiceGender === "male" })
                  }
                  style={[styles.actionChip, { backgroundColor: t.secondary }]}
                >
                  <Text style={{ color: t.text, fontSize: 13, fontWeight: "700" }}>🐢 0.6x</Text>
                </Pressable>
                <Pressable
                  onPress={() => void handleWarmupMic(warmup.phrase.en)}
                  disabled={voice.status === "transcribing"}
                  style={[
                    styles.actionChip,
                    {
                      backgroundColor: voice.status === "recording" ? t.destructive : t.primarySoft,
                    },
                  ]}
                >
                  {voice.status === "transcribing" ? (
                    <ActivityIndicator size="small" color={t.primary} />
                  ) : (
                    <Ionicons
                      name={voice.status === "recording" ? "stop" : "mic"}
                      size={15}
                      color={voice.status === "recording" ? "#FFFFFF" : t.primary}
                    />
                  )}
                  <Text
                    style={{
                      color: voice.status === "recording" ? "#FFFFFF" : t.primary,
                      fontSize: 13,
                      fontWeight: "700",
                    }}
                  >
                    {voice.status === "recording"
                      ? "Dừng"
                      : voice.status === "transcribing"
                        ? "Đang chấm"
                        : "Thử đọc"}
                  </Text>
                </Pressable>
              </View>

              {warmupAlign && (
                <Text
                  style={{
                    color: !warmupAlign.missing.length ? t.success : t.muted,
                    fontSize: 12,
                    fontWeight: "700",
                    marginTop: 10,
                  }}
                >
                  Khớp {Math.round(warmupAlign.score * 100)}% —{" "}
                  {!warmupAlign.missing.length
                    ? "Bạn đã đọc đủ câu!"
                    : "Thử nhấn rõ các từ gạch đỏ nhé."}
                </Text>
              )}
              {warmupErr && (
                <Text style={{ color: t.destructive, fontSize: 12, marginTop: 8 }}>
                  {warmupErr}
                </Text>
              )}

              {warmup.phrase.vietlish && (
                <View style={[styles.vietlishBox, { backgroundColor: t.destructiveSoft }]}>
                  <Text style={{ color: t.destructive, fontSize: 12, fontWeight: "800" }}>
                    Tránh Vietlish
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
          </View>
        )}

        {/* TIER 2: Personal 7-Day Rhythm & Mastery */}
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: t.text }]}>Nhịp học 7 ngày</Text>
            <Text
              style={{
                color: t.muted,
                fontSize: 13,
                fontWeight: "700",
                fontVariant: ["tabular-nums"],
              }}
            >
              {activeDays7}/7 ngày · +{weeklyXp} XP
            </Text>
          </View>

          <View
            style={[
              styles.surfaceCard,
              { backgroundColor: t.card, borderColor: t.border, padding: 18 },
              t.cardShadow,
            ]}
          >
            <View style={styles.weekRow}>
              {weeklyDays.map((d) => {
                const hitGoal = d.xp >= goal;
                const hPct =
                  d.xp > 0 ? Math.max(20, Math.min(100, Math.round((d.xp / goal) * 100))) : 10;
                return (
                  <View key={d.date} style={styles.weekCol}>
                    <View style={[styles.weekBarWrap, { backgroundColor: t.secondary }]}>
                      <View
                        style={[
                          styles.weekBarFill,
                          {
                            height: `${hPct}%`,
                            backgroundColor: hitGoal
                              ? t.success
                              : d.xp > 0
                                ? t.primary
                                : "transparent",
                          },
                        ]}
                      />
                    </View>
                    <View style={styles.dayLabelWrap}>
                      {hitGoal && <View style={[styles.goalDot, { backgroundColor: t.spark }]} />}
                      <Text
                        style={{
                          fontSize: 11,
                          fontWeight: "700",
                          color: d.isToday ? t.primary : t.muted,
                        }}
                      >
                        {d.isToday ? "Nay" : d.label}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>

            <View style={[styles.masteryRow, { borderTopColor: t.border }]}>
              <MasteryCell
                label="Giao tiếp"
                value={`${totalLessonsDone}/${liveLessons.length}`}
                theme={t}
              />
              <MasteryCell
                label="Ngữ pháp"
                value={`${grammarDone}/${GRAMMAR_LESSONS.length}`}
                theme={t}
              />
              <MasteryCell label="Từ vựng" value={`${wordsMastered}`} theme={t} />
              <MasteryCell label="Mẫu câu" value={`${phrasesLearned}`} theme={t} />
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function ChecklistRow({
  done,
  urgent,
  icon,
  title,
  meta,
  theme: t,
  onPress,
}: {
  done?: boolean;
  urgent?: boolean;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  meta: string;
  theme: ReturnType<typeof useTheme>;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.checkRow, pressed && { opacity: 0.72 }]}
    >
      <View
        style={[
          styles.checkIcon,
          {
            backgroundColor: done ? t.success : urgent ? t.accent : t.primarySoft,
          },
        ]}
      >
        <Ionicons
          name={done ? "checkmark" : icon}
          size={16}
          color={done || urgent ? "#FFFFFF" : t.primary}
        />
      </View>
      <Text
        style={[styles.checkTitle, { color: t.text, opacity: done ? 0.65 : 1 }]}
        numberOfLines={2}
      >
        {title}
      </Text>
      <Text style={{ color: t.muted, fontSize: 12, fontWeight: "600" }}>{meta}</Text>
      <Ionicons name="chevron-forward" size={16} color={t.muted} />
    </Pressable>
  );
}

function MasteryCell({
  label,
  value,
  theme: t,
}: {
  label: string;
  value: string;
  theme: ReturnType<typeof useTheme>;
}) {
  return (
    <View style={{ flex: 1, alignItems: "center" }}>
      <Text
        style={{
          color: t.text,
          fontSize: 16,
          fontWeight: "800",
          fontVariant: ["tabular-nums"],
        }}
      >
        {value}
      </Text>
      <Text style={{ color: t.muted, fontSize: 11, fontWeight: "600", marginTop: 2 }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 34,
    gap: 20,
  },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  greetingSub: { fontSize: 13, fontWeight: "600" },
  name: { fontSize: 25, fontWeight: "800", letterSpacing: -0.6, marginTop: 1 },
  pillRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  telemetryPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
  },
  telemetryVal: { fontSize: 14, fontWeight: "800", fontVariant: ["tabular-nums"] },
  heroArt: {
    aspectRatio: 2.09,
    alignSelf: "stretch",
    width: undefined,
    height: undefined,
    marginHorizontal: -16,
    marginTop: -16,
    borderTopLeftRadius: 23,
    borderTopRightRadius: 23,
  },
  heroCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 16,
    gap: 14,
  },
  heroTopRow: { flexDirection: "row", alignItems: "center", gap: 14 },
  trackChip: {
    alignSelf: "flex-start",
    maxWidth: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.10)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  trackDot: { width: 7, height: 7, borderRadius: 4 },
  trackChipText: { flexShrink: 1, fontSize: 13, fontWeight: "700" },
  heroLessonTitle: {
    fontSize: 21,
    fontWeight: "800",
    letterSpacing: -0.4,
    lineHeight: 27,
  },
  heroMeta: { fontSize: 13, fontWeight: "600" },
  ringPct: {
    fontSize: 14,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  ringSub: { fontSize: 9, fontWeight: "700" },
  heroCtaRow: { flexDirection: "row", gap: 10 },
  heroPrimaryBtn: {
    flex: 1.25,
    height: 48,
    borderRadius: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  heroPrimaryText: { color: "#FFFFFF", fontSize: 15, fontWeight: "800" },
  heroVoiceBtn: {
    flex: 1,
    height: 48,
    borderRadius: 15,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  heroVoiceText: { fontSize: 13, flexShrink: 1, fontWeight: "800" },
  heroBarRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  heroBarTrack: {
    flex: 1,
    height: 6,
    borderRadius: 999,
    overflow: "hidden",
  },
  heroBarFill: { height: "100%", borderRadius: 999 },
  heroBarLabel: {
    fontSize: 12,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  sectionBlock: { gap: 10 },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: { fontSize: 18, fontWeight: "800", letterSpacing: -0.3 },
  countPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  ghostChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
  },
  surfaceCard: {
    borderWidth: 1,
    borderRadius: 22,
    overflow: "hidden",
  },
  checkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  checkIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  checkTitle: { flex: 1, fontSize: 14, fontWeight: "700" },
  divider: { height: 1, marginLeft: 62 },
  warmupEn: { fontSize: 19, fontWeight: "800", lineHeight: 26, letterSpacing: -0.2 },
  ipa: { fontSize: 13, fontWeight: "600", marginTop: 4, fontFamily: "Menlo" },
  audioRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 14 },
  actionChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
  },
  vietlishBox: { borderRadius: 14, padding: 12, marginTop: 14 },
  weekRow: { flexDirection: "row", gap: 8 },
  weekCol: { flex: 1, alignItems: "center" },
  weekBarWrap: {
    width: "100%",
    height: 66,
    borderRadius: 10,
    padding: 4,
    justifyContent: "flex-end",
  },
  weekBarFill: { width: "100%", borderRadius: 6 },
  dayLabelWrap: { flexDirection: "row", alignItems: "center", gap: 3, marginTop: 7 },
  goalDot: { width: 5, height: 5, borderRadius: 3 },
  masteryRow: {
    flexDirection: "row",
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
  },
});
