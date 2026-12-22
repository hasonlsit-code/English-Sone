import { useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { getLesson } from "@/data/curriculum";
import {
  EXERCISE_LABELS,
  PASS_PCT,
  alignSpeech,
  buildExercises,
  lessonKey,
  starsFor,
  type Exercise,
  type SpeechAlignment,
} from "@/lib/curriculum";
import * as SecureStore from "expo-secure-store";
import { useAuth } from "@mobile/lib/auth";
import { OrderExercise } from "@mobile/components/OrderExercise";
import { checkpointKey, readCheckpoint, stageLabels, type StudyStage } from "@/lib/study";
import { useVoiceRecorder } from "@mobile/lib/listen";
import { useRecordSession } from "@mobile/lib/progress";
import { speak, stopSpeaking } from "@mobile/lib/speech";
import { useTheme } from "@mobile/lib/theme";

interface Answer {
  key?: string;
  correct: boolean;
  scored: boolean;
}

export default function LessonPlayerScreen() {
  const { lessonId } = useLocalSearchParams<{ lessonId: string }>();
  const t = useTheme();
  const router = useRouter();
  const ref = useMemo(() => (lessonId ? getLesson(lessonId) : undefined), [lessonId]);
  const { user } = useAuth();
  const key = user && ref ? checkpointKey(user.id, ref.lesson.id) : null;
  const saved = useMemo(() => {
    try {
      return key && ref ? readCheckpoint(SecureStore.getItem(key), ref.lesson) : null;
    } catch {
      return null;
    }
  }, [key, ref]);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [stage, setStage] = useState<StudyStage>("intro");
  const [answers, setAnswers] = useState<Answer[]>([]);
  const record = useRecordSession();

  // Blind listening state
  const [gistRate, setGistRate] = useState<0.8 | 1>(0.8);
  const [gistPicked, setGistPicked] = useState<number | null>(null);
  const [gistPlaying, setGistPlaying] = useState(false);

  // Dialogue state
  const [caption, setCaption] = useState<"both" | "en" | "hidden">("both");
  const [revealed, setRevealed] = useState(1);

  // Practice runner state (enable speaking exercises in BOTH Expo Go and TestFlight!)
  const exercises = useMemo(() => (ref ? buildExercises(ref.lesson, { speak: true }) : []), [ref]);
  const [retries, setRetries] = useState<Exercise[]>([]);
  const [exIdx, setExIdx] = useState(0);
  const [exPicked, setExPicked] = useState<string | null>(null);
  const [alignment, setAlignment] = useState<SpeechAlignment | null>(null);
  const [heardText, setHeardText] = useState("");
  const [micErr, setMicErr] = useState<string | null>(null);
  const answersRef = useRef<Answer[]>([]);
  const playRunRef = useRef(0);
  const voice = useVoiceRecorder();

  useEffect(() => {
    return () => {
      playRunRef.current++;
      stopSpeaking();
      void voice.cancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [stage, exIdx]);

  useEffect(() => {
    if (!key || stage === "intro") return;
    if (stage === "summary") {
      if (record.isSuccess) void SecureStore.deleteItemAsync(key).catch(() => {});
      return;
    }
    try {
      SecureStore.setItem(key, stage);
    } catch {
      // Practice remains available when the keychain is unavailable.
    }
  }, [key, stage, record.isSuccess]);

  if (!ref) {
    return (
      <SafeAreaView
        style={{ flex: 1, backgroundColor: t.bg, alignItems: "center", justifyContent: "center" }}
      >
        <Text style={{ color: t.text }}>Không tìm thấy bài học.</Text>
      </SafeAreaView>
    );
  }

  const { lesson, track, unit, next } = ref;
  const hasGist = Boolean(lesson.dialogue.gist);
  const stageList: StudyStage[] = hasGist
    ? ["intro", "gist", "phrases", "dialogue", "practice"]
    : ["intro", "phrases", "dialogue", "practice"];
  const stageIdx = Math.max(0, stageList.indexOf(stage));

  const playDialogueSeq = (start = 0, rate: number = gistRate) => {
    const id = ++playRunRef.current;
    setGistPlaying(true);
    const step = (i: number) => {
      if (id !== playRunRef.current) return;
      if (i >= lesson.dialogue.lines.length) {
        setGistPlaying(false);
        return;
      }
      const [who, en] = lesson.dialogue.lines[i]!;
      void speak(en, rate, {
        alt: who === "B",
        onDone: () => setTimeout(() => step(i + 1), 350),
      });
    };
    step(start);
  };

  const stopAudio = () => {
    playRunRef.current++;
    stopSpeaking();
    setGistPlaying(false);
  };

  const resetExUI = () => {
    setExPicked(null);
    setAlignment(null);
    setHeardText("");
    setMicErr(null);
    void voice.cancel();
  };

  const finishPractice = (list: Answer[]) => {
    setAnswers(list);
    const scored = list.filter((x) => x.scored);
    const correct = scored.filter((x) => x.correct).length;
    const perPhrase = new Map<string, boolean>();
    for (const x of scored) {
      if (x.key) perPhrase.set(x.key, (perPhrase.get(x.key) ?? true) && x.correct);
    }
    record.mutate({
      mode: "conversation",
      label: `${lesson.titleVi} · ${track.title}`,
      correct,
      total: scored.length,
      words: [...perPhrase.entries()].map(([id, ok]) => ({ id, correct: ok })),
      grammar: { lessonId: lessonKey(lesson.id), score: correct, total: scored.length },
    });
    setStage("summary");
  };

  const isRetry = exIdx >= exercises.length;
  const currentEx = isRetry ? retries[exIdx - exercises.length] : exercises[exIdx];
  const advanceExercise = (ans: Answer) => {
    if (!isRetry) answersRef.current.push(ans);
    const repeat =
      currentEx && !isRetry && ans.scored && !ans.correct && currentEx.kind !== "speak";
    if (repeat) setRetries([...retries, currentEx]);
    resetExUI();
    if (!repeat && exIdx + 1 >= exercises.length + retries.length) {
      finishPractice(answersRef.current);
    } else {
      setExIdx((n) => n + 1);
    }
  };

  const handleRecordSpeak = async (targetEn: string) => {
    if (voice.status === "transcribing") return;
    setMicErr(null);
    try {
      if (voice.status === "recording") {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        const transcript = await voice.stopAndTranscribe("en-US");
        const al = alignSpeech(transcript, targetEn);
        setHeardText(transcript);
        setAlignment(al);
        void Haptics.notificationAsync(
          al.score >= 0.7
            ? Haptics.NotificationFeedbackType.Success
            : Haptics.NotificationFeedbackType.Warning,
        );
      } else {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        await voice.startRecording();
      }
    } catch (e) {
      setMicErr(e instanceof Error ? e.message : "Không nhận diện được giọng nói.");
    }
  };

  const scoredAnswers = answers.filter((x) => x.scored);
  const correctTotal = scoredAnswers.filter((x) => x.correct).length;
  const pct = scoredAnswers.length ? Math.round((correctTotal / scoredAnswers.length) * 100) : 0;
  const passed = pct >= PASS_PCT;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={["top", "bottom"]}>
      {/* Segmented Header */}
      {stage !== "summary" && (
        <View style={styles.topBar}>
          <Pressable
            onPress={() => {
              stopAudio();
              router.back();
            }}
            style={styles.closeBtn}
          >
            <Ionicons name="close" size={24} color={t.muted} />
          </Pressable>
          <View style={styles.segRow}>
            {stageList.map((s, i) => (
              <View
                key={s}
                style={[
                  styles.segBar,
                  {
                    backgroundColor:
                      i < stageIdx ? t.success : i === stageIdx ? t.primary : t.secondary,
                  },
                ]}
              />
            ))}
          </View>
          <Text style={{ color: t.text, fontSize: 13, fontWeight: "700" }}>
            {stageIdx + 1}/{stageList.length} · {stageLabels[stage]}
          </Text>
        </View>
      )}

      <ScrollView
        ref={scroll}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* STAGE 1: INTRO */}
        {stage === "intro" && (
          <View style={{ gap: 16 }}>
            <View style={[styles.darkHero, { backgroundColor: t.obsidian }]}>
              <Text style={{ color: "rgba(255,255,255,0.7)", fontSize: 12, fontWeight: "700" }}>
                {track.title} · {unit.title}
              </Text>
              <Text style={styles.heroTitle}>{lesson.titleVi}</Text>
              <Text style={{ color: "rgba(255,255,255,0.75)", fontSize: 14, marginTop: 4 }}>
                {lesson.title}
              </Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 14 }}>
                <View style={styles.heroChip}>
                  <Text style={styles.heroChipText}>{lesson.level}</Text>
                </View>
                <View style={styles.heroChip}>
                  <Text style={styles.heroChipText}>~{lesson.minutes} phút</Text>
                </View>
                <View style={styles.heroChip}>
                  <Text style={styles.heroChipText}>{lesson.phrases.length} mẫu câu</Text>
                </View>
                <View style={styles.heroChip}>
                  <Text style={styles.heroChipText}>{exercises.length} bài tập</Text>
                </View>
              </View>
            </View>

            <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
              <Text style={{ color: t.primary, fontSize: 12, fontWeight: "800" }}>
                Sau bài này bạn có thể
              </Text>
              <Text style={{ color: t.text, fontSize: 18, fontWeight: "800", marginTop: 6 }}>
                {lesson.goal}
              </Text>
              <Text style={{ color: t.muted, fontSize: 12, fontWeight: "700", marginTop: 14 }}>
                Tình huống thực tế
              </Text>
              <Text style={{ color: t.text, fontSize: 14, lineHeight: 20, marginTop: 4 }}>
                {lesson.dialogue.context}
              </Text>
            </View>

            <Pressable
              onPress={() => setStage(saved ?? (hasGist ? "gist" : "phrases"))}
              style={[styles.primaryBtn, { backgroundColor: t.primary }]}
            >
              <Text style={styles.primaryBtnText}>
                {saved
                  ? `Học tiếp từ chặng ${stageLabels[saved]}`
                  : hasGist
                    ? "Bắt đầu nghe hiểu"
                    : "Học mẫu câu"}
              </Text>
              <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
            </Pressable>
            {saved && (
              <Pressable
                onPress={() => setStage(hasGist ? "gist" : "phrases")}
                style={[styles.secondaryBtn, { borderColor: t.border }]}
              >
                <Text style={{ fontSize: 15, fontWeight: "700", color: t.text }}>
                  Học lại từ đầu
                </Text>
              </Pressable>
            )}
          </View>
        )}

        {/* STAGE 2: BLIND GIST LISTENING */}
        {stage === "gist" && lesson.dialogue.gist && (
          <View style={{ gap: 16 }}>
            <Text style={{ color: t.primary, fontSize: 12, fontWeight: "800" }}>
              BƯỚC 1 · LUYỆN TAI TRƯỚC KHI NHÌN CHỮ
            </Text>
            <Text style={{ color: t.text, fontSize: 22, fontWeight: "800" }}>
              Nghe hiểu ý chính
            </Text>

            <View
              style={[
                styles.card,
                { backgroundColor: t.card, borderColor: t.border, alignItems: "center" },
              ]}
            >
              <Text style={{ color: t.muted, fontSize: 13, textAlign: "center" }}>
                {lesson.dialogue.context}
              </Text>
              <Pressable
                onPress={() => (gistPlaying ? stopAudio() : playDialogueSeq(0, gistRate))}
                style={[styles.bigRoundBtn, { backgroundColor: t.primary }]}
              >
                <Ionicons name={gistPlaying ? "pause" : "play"} size={32} color="#FFFFFF" />
              </Pressable>
              <View style={{ flexDirection: "row", gap: 8, marginTop: 12 }}>
                {([0.8, 1] as const).map((r) => (
                  <Pressable
                    key={r}
                    onPress={() => setGistRate(r)}
                    style={[
                      styles.smallPill,
                      { backgroundColor: gistRate === r ? t.primarySoft : t.secondary },
                    ]}
                  >
                    <Text
                      style={{
                        color: gistRate === r ? t.primary : t.muted,
                        fontWeight: "700",
                        fontSize: 12,
                      }}
                    >
                      {r === 0.8 ? "🐢 0.8x Chậm" : "⚡ 1.0x Tự nhiên"}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View
              style={[styles.card, { backgroundColor: t.card, borderColor: t.border, gap: 10 }]}
            >
              <Text style={{ color: t.text, fontSize: 15, fontWeight: "800" }}>
                {lesson.dialogue.gist.q}
              </Text>
              {lesson.dialogue.gist.options.map((opt, idx) => {
                const picked = gistPicked !== null;
                const isRight = idx === lesson.dialogue.gist!.answer;
                const isWrong = gistPicked === idx && !isRight;
                return (
                  <Pressable
                    key={opt}
                    disabled={picked}
                    onPress={() => {
                      stopAudio();
                      setGistPicked(idx);
                      void Haptics.notificationAsync(
                        isRight
                          ? Haptics.NotificationFeedbackType.Success
                          : Haptics.NotificationFeedbackType.Warning,
                      );
                    }}
                    style={[
                      styles.optBtn,
                      {
                        backgroundColor:
                          picked && isRight ? t.successSoft : isWrong ? t.destructiveSoft : t.bg,
                        borderColor:
                          picked && isRight ? t.success : isWrong ? t.destructive : t.border,
                      },
                    ]}
                  >
                    <Text style={{ color: t.text, fontSize: 14, fontWeight: "600" }}>{opt}</Text>
                  </Pressable>
                );
              })}
            </View>

            <Pressable
              onPress={() => {
                stopAudio();
                setStage("phrases");
              }}
              style={[styles.primaryBtn, { backgroundColor: t.primary }]}
            >
              <Text style={styles.primaryBtnText}>
                {gistPicked !== null ? "Học mẫu câu cốt lõi" : "Bỏ qua sang mẫu câu"}
              </Text>
              <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
            </Pressable>
          </View>
        )}

        {/* STAGE 3: PHRASES, IPA & ANTI-VIETLISH */}
        {stage === "phrases" && (
          <View style={{ gap: 14 }}>
            <Text style={{ color: t.text, fontSize: 22, fontWeight: "800" }}>
              Mẫu câu cốt lõi &amp; Phát âm
            </Text>
            {lesson.phrases.map((p) => (
              <View
                key={p.en}
                style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}
              >
                <Text style={{ color: t.text, fontSize: 18, fontWeight: "800" }}>{p.en}</Text>
                {p.ipa && (
                  <Text
                    style={{ color: t.primary, fontSize: 12, fontFamily: "Menlo", marginTop: 3 }}
                  >
                    {p.ipa}
                  </Text>
                )}
                <Text style={{ color: t.muted, fontSize: 14, marginTop: 4 }}>{p.vi}</Text>

                <View style={{ flexDirection: "row", gap: 8, marginTop: 10 }}>
                  <Pressable
                    onPress={() => void speak(p.en, 0.92)}
                    style={[styles.smallPill, { backgroundColor: t.primary }]}
                  >
                    <Ionicons name="volume-high" size={14} color="#FFFFFF" />
                    <Text style={{ color: "#FFFFFF", fontSize: 12, fontWeight: "700" }}>Nghe</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => void speak(p.en, 0.6)}
                    style={[styles.smallPill, { backgroundColor: t.secondary }]}
                  >
                    <Text style={{ color: t.text, fontSize: 12, fontWeight: "700" }}>🐢 Chậm</Text>
                  </Pressable>
                </View>

                {p.pronunciationTip && (
                  <View style={[styles.noteBox, { backgroundColor: t.primarySoft }]}>
                    <Text style={{ color: t.text, fontSize: 12, lineHeight: 18 }}>
                      <Text style={{ fontWeight: "800", color: t.primary }}>Phát âm: </Text>
                      {p.pronunciationTip}
                    </Text>
                  </View>
                )}
                {p.vietlish && (
                  <View style={[styles.noteBox, { backgroundColor: t.destructiveSoft }]}>
                    <Text style={{ color: t.text, fontSize: 12, lineHeight: 18 }}>
                      <Text style={{ fontWeight: "800", color: t.destructive }}>
                        Tránh Vietlish:{" "}
                      </Text>
                      <Text style={{ textDecorationLine: "line-through" }}>{p.vietlish.wrong}</Text>{" "}
                      — {p.vietlish.why}
                    </Text>
                  </View>
                )}
              </View>
            ))}

            {lesson.microGrammar && (
              <View style={[styles.card, { backgroundColor: t.card, borderColor: t.primary }]}>
                <Text style={{ color: t.primary, fontSize: 11, fontWeight: "800" }}>
                  NGỮ PHÁP ỨNG DỤNG 60 GIÂY
                </Text>
                <Text style={{ color: t.text, fontSize: 16, fontWeight: "800", marginTop: 4 }}>
                  {lesson.microGrammar.title}
                </Text>
                <Text style={{ color: t.muted, fontSize: 13, marginTop: 4, lineHeight: 19 }}>
                  {lesson.microGrammar.rule}
                </Text>
                <Text style={{ color: t.text, fontSize: 13, fontWeight: "700", marginTop: 8 }}>
                  {lesson.microGrammar.example}
                </Text>
              </View>
            )}

            <Pressable
              onPress={() => {
                stopAudio();
                setStage("dialogue");
              }}
              style={[styles.primaryBtn, { backgroundColor: t.primary }]}
            >
              <Text style={styles.primaryBtnText}>Sang hội thoại thực tế</Text>
              <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
            </Pressable>
          </View>
        )}

        {/* STAGE 4: DIALOGUE */}
        {stage === "dialogue" && (
          <View style={{ gap: 14 }}>
            <Text style={{ color: t.text, fontSize: 22, fontWeight: "800" }}>
              Hội thoại thực tế
            </Text>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <Pressable
                onPress={() =>
                  setCaption((c) => (c === "both" ? "en" : c === "en" ? "hidden" : "both"))
                }
                style={[
                  styles.smallPill,
                  { backgroundColor: t.card, borderWidth: 1, borderColor: t.border },
                ]}
              >
                <Text style={{ color: t.text, fontSize: 12, fontWeight: "700" }}>
                  Phụ đề:{" "}
                  {caption === "both" ? "Anh + Việt" : caption === "en" ? "Chỉ Anh" : "Ẩn chữ"}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => (gistPlaying ? stopAudio() : playDialogueSeq(0, 0.92))}
                style={[styles.smallPill, { backgroundColor: t.primarySoft }]}
              >
                <Ionicons name={gistPlaying ? "pause" : "play"} size={14} color={t.primary} />
                <Text style={{ color: t.primary, fontSize: 12, fontWeight: "700" }}>
                  {gistPlaying ? "Dừng" : "Phát cả đoạn"}
                </Text>
              </Pressable>
            </View>

            <View
              style={[styles.card, { backgroundColor: t.card, borderColor: t.border, gap: 10 }]}
            >
              {lesson.dialogue.lines.slice(0, revealed).map(([who, en, vi], idx) => {
                const mine = who === lesson.dialogue.you;
                return (
                  <Pressable
                    key={idx}
                    onPress={() => void speak(en, 0.92, { alt: who === "B" })}
                    style={[
                      styles.chatBubble,
                      mine
                        ? { alignSelf: "flex-end", backgroundColor: t.primary }
                        : { alignSelf: "flex-start", backgroundColor: t.secondary },
                    ]}
                  >
                    <Text
                      style={{
                        color: mine ? "rgba(255,255,255,0.75)" : t.muted,
                        fontSize: 11,
                        fontWeight: "700",
                      }}
                    >
                      {lesson.dialogue.speakers[who]}
                    </Text>
                    {caption === "hidden" ? (
                      <Text
                        style={{
                          color: mine ? "#FFFFFF" : t.muted,
                          fontStyle: "italic",
                          marginTop: 2,
                        }}
                      >
                        (Chạm để nghe)
                      </Text>
                    ) : (
                      <>
                        <Text
                          style={{
                            color: mine ? "#FFFFFF" : t.text,
                            fontSize: 15,
                            fontWeight: "700",
                            marginTop: 2,
                          }}
                        >
                          {en}
                        </Text>
                        {caption === "both" && (
                          <Text
                            style={{
                              color: mine ? "rgba(255,255,255,0.85)" : t.muted,
                              fontSize: 13,
                              marginTop: 2,
                            }}
                          >
                            {vi}
                          </Text>
                        )}
                      </>
                    )}
                  </Pressable>
                );
              })}
            </View>

            {revealed < lesson.dialogue.lines.length ? (
              <Pressable
                onPress={() => {
                  const i = revealed;
                  setRevealed(i + 1);
                  const [who, en] = lesson.dialogue.lines[i]!;
                  void speak(en, 0.92, { alt: who === "B" });
                }}
                style={[styles.primaryBtn, { backgroundColor: t.primary }]}
              >
                <Text style={styles.primaryBtnText}>Câu tiếp theo</Text>
                <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
              </Pressable>
            ) : (
              <Pressable
                onPress={() => {
                  stopAudio();
                  answersRef.current = [];
                  setExIdx(0);
                  resetExUI();
                  setStage("practice");
                }}
                style={[styles.primaryBtn, { backgroundColor: t.primary }]}
              >
                <Text style={styles.primaryBtnText}>
                  Bắt đầu luyện tập ({exercises.length} câu)
                </Text>
                <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
              </Pressable>
            )}
          </View>
        )}

        {/* STAGE 5: PRACTICE EXERCISES */}
        {stage === "practice" && currentEx && (
          <View style={{ gap: 14 }}>
            <Text style={{ color: t.muted, fontSize: 12, fontWeight: "700" }}>
              {isRetry ? "Làm lại câu sai" : "Câu"} {exIdx + 1}/{exercises.length + retries.length}{" "}
              · {EXERCISE_LABELS[currentEx.kind]}
            </Text>

            {(currentEx.kind === "listen" ||
              currentEx.kind === "translate" ||
              currentEx.kind === "cloze" ||
              currentEx.kind === "vietlish" ||
              currentEx.kind === "reply") && (
              <>
                <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
                  {currentEx.kind === "listen" && (
                    <View style={{ alignItems: "center", gap: 10 }}>
                      <Pressable
                        onPress={() => void speak(currentEx.en, 0.9)}
                        style={[styles.bigRoundBtn, { backgroundColor: t.primary }]}
                      >
                        <Ionicons name="volume-high" size={32} color="#FFFFFF" />
                      </Pressable>
                      <Text style={{ color: t.muted, fontSize: 13 }}>
                        Bấm để nghe và chọn nghĩa đúng
                      </Text>
                    </View>
                  )}
                  {currentEx.kind === "translate" && (
                    <Text
                      style={{
                        color: t.text,
                        fontSize: 20,
                        fontWeight: "800",
                        textAlign: "center",
                      }}
                    >
                      {currentEx.vi}
                    </Text>
                  )}
                  {currentEx.kind === "vietlish" && (
                    <View style={{ alignItems: "center", gap: 6 }}>
                      <Text style={{ color: t.destructive, fontSize: 12, fontWeight: "800" }}>
                        TRÁNH LỖI VIETLISH
                      </Text>
                      <Text
                        style={{
                          color: t.text,
                          fontSize: 20,
                          fontWeight: "800",
                          textAlign: "center",
                        }}
                      >
                        {currentEx.vi}
                      </Text>
                    </View>
                  )}
                  {currentEx.kind === "cloze" && (
                    <View style={{ alignItems: "center", gap: 6 }}>
                      <Text
                        style={{
                          color: t.text,
                          fontSize: 20,
                          fontWeight: "800",
                          textAlign: "center",
                        }}
                      >
                        {currentEx.before} _____ {currentEx.after}
                      </Text>
                      <Text style={{ color: t.muted, fontSize: 14 }}>{currentEx.vi}</Text>
                    </View>
                  )}
                  {currentEx.kind === "reply" && (
                    <View style={{ gap: 6 }}>
                      <Text style={{ color: t.muted, fontSize: 12, fontWeight: "700" }}>
                        {currentEx.who} nói:
                      </Text>
                      <Text style={{ color: t.text, fontSize: 18, fontWeight: "800" }}>
                        {currentEx.prompt}
                      </Text>
                      <Text style={{ color: t.muted, fontSize: 13 }}>{currentEx.promptVi}</Text>
                    </View>
                  )}
                </View>

                <View style={{ gap: 10 }}>
                  {currentEx.options.map((opt) => {
                    const answered = exPicked !== null;
                    const right = opt === currentEx.answer;
                    const wrong = exPicked === opt && !right;
                    return (
                      <Pressable
                        key={opt}
                        disabled={answered}
                        onPress={() => {
                          setExPicked(opt);
                          void Haptics.notificationAsync(
                            right
                              ? Haptics.NotificationFeedbackType.Success
                              : Haptics.NotificationFeedbackType.Error,
                          );
                          if (right && currentEx.kind !== "listen") {
                            void speak(
                              currentEx.kind === "cloze" ? currentEx.en : currentEx.answer,
                              0.92,
                            );
                          }
                        }}
                        style={[
                          styles.optBtn,
                          {
                            backgroundColor:
                              answered && right
                                ? t.successSoft
                                : wrong
                                  ? t.destructiveSoft
                                  : t.card,
                            borderColor:
                              answered && right ? t.success : wrong ? t.destructive : t.border,
                          },
                        ]}
                      >
                        <Text style={{ color: t.text, fontSize: 15, fontWeight: "600" }}>
                          {opt}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                {exPicked !== null && (
                  <Pressable
                    onPress={() =>
                      advanceExercise({
                        key: "key" in currentEx ? currentEx.key : undefined,
                        correct: exPicked === currentEx.answer,
                        scored: true,
                      })
                    }
                    style={[styles.primaryBtn, { backgroundColor: t.primary }]}
                  >
                    <Text style={styles.primaryBtnText}>Tiếp tục</Text>
                    <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
                  </Pressable>
                )}
              </>
            )}

            {currentEx.kind === "order" && (
              <OrderExercise
                key={exIdx}
                item={currentEx}
                onNext={(correct) => advanceExercise({ key: currentEx.key, correct, scored: true })}
              />
            )}

            {currentEx.kind === "speak" && (
              <>
                <View
                  style={[
                    styles.card,
                    { backgroundColor: t.card, borderColor: t.border, alignItems: "center" },
                  ]}
                >
                  <Text style={{ color: t.muted, fontSize: 12, fontWeight: "700" }}>
                    NGHE MẪU RỒI ĐỌC TO THEO NGỮ ĐIỆU
                  </Text>
                  {alignment ? (
                    <View
                      style={{
                        flexDirection: "row",
                        flexWrap: "wrap",
                        justifyContent: "center",
                        gap: 6,
                        marginTop: 12,
                      }}
                    >
                      {alignment.words.map((w, i) => (
                        <View
                          key={`${w.word}-${i}`}
                          style={{
                            paddingHorizontal: 8,
                            paddingVertical: 4,
                            borderRadius: 8,
                            backgroundColor: w.matched ? t.successSoft : t.destructiveSoft,
                          }}
                        >
                          <Text
                            style={{
                              fontSize: 17,
                              fontWeight: "800",
                              color: w.matched ? t.success : t.destructive,
                            }}
                          >
                            {w.word}
                          </Text>
                        </View>
                      ))}
                    </View>
                  ) : (
                    <Text
                      style={{
                        color: t.text,
                        fontSize: 21,
                        fontWeight: "800",
                        textAlign: "center",
                        marginTop: 10,
                      }}
                    >
                      {currentEx.en}
                    </Text>
                  )}
                  {currentEx.ipa && (
                    <Text
                      style={{ color: t.primary, fontFamily: "Menlo", fontSize: 12, marginTop: 6 }}
                    >
                      {currentEx.ipa}
                    </Text>
                  )}
                  <Text style={{ color: t.muted, fontSize: 14, marginTop: 4 }}>{currentEx.vi}</Text>

                  <View style={{ flexDirection: "row", gap: 14, marginTop: 18 }}>
                    <Pressable
                      onPress={() => void speak(currentEx.en, 0.9)}
                      style={[
                        styles.bigRoundBtn,
                        { backgroundColor: t.secondary, width: 58, height: 58 },
                      ]}
                    >
                      <Ionicons name="volume-high" size={24} color={t.primary} />
                    </Pressable>
                    <Pressable
                      onPress={() => void handleRecordSpeak(currentEx.en)}
                      disabled={voice.status === "transcribing"}
                      style={[
                        styles.bigRoundBtn,
                        {
                          backgroundColor: voice.status === "recording" ? t.destructive : t.primary,
                        },
                      ]}
                    >
                      {voice.status === "transcribing" ? (
                        <ActivityIndicator color="#FFFFFF" />
                      ) : (
                        <Ionicons
                          name={voice.status === "recording" ? "stop" : "mic"}
                          size={30}
                          color="#FFFFFF"
                        />
                      )}
                    </Pressable>
                  </View>

                  <Text style={{ color: t.muted, fontSize: 12, fontWeight: "600", marginTop: 10 }}>
                    {voice.status === "recording"
                      ? "Đang thu âm… đọc xong hãy bấm nút đỏ ■ để chấm điểm"
                      : voice.status === "transcribing"
                        ? "Đang đối chiếu phát âm từng từ…"
                        : "Bấm Micro để đọc to câu trên"}
                  </Text>

                  {micErr && (
                    <Text
                      style={{
                        color: t.destructive,
                        fontSize: 12,
                        textAlign: "center",
                        marginTop: 10,
                      }}
                    >
                      {micErr}
                    </Text>
                  )}
                  {alignment && (
                    <Text style={{ color: t.text, fontSize: 13, fontWeight: "700", marginTop: 12 }}>
                      Máy nghe: “{heardText}” · Khớp {Math.round(alignment.score * 100)}%
                    </Text>
                  )}
                </View>

                <View style={{ flexDirection: "row", gap: 10 }}>
                  <Pressable
                    onPress={() =>
                      advanceExercise({ key: currentEx.key, correct: false, scored: false })
                    }
                    style={[styles.secondaryBtn, { borderColor: t.border, flex: 1 }]}
                  >
                    <Text style={{ color: t.muted, fontWeight: "700" }}>Bỏ qua</Text>
                  </Pressable>
                  <Pressable
                    disabled={!alignment}
                    onPress={() =>
                      advanceExercise({
                        key: currentEx.key,
                        correct: (alignment?.score ?? 0) >= 0.7,
                        scored: true,
                      })
                    }
                    style={[
                      styles.primaryBtn,
                      { backgroundColor: t.primary, flex: 1, opacity: alignment ? 1 : 0.45 },
                    ]}
                  >
                    <Text style={styles.primaryBtnText}>Tiếp tục</Text>
                  </Pressable>
                </View>
              </>
            )}
          </View>
        )}

        {/* STAGE 6: SUMMARY & AI MISSION */}
        {stage === "summary" && (
          <View style={{ gap: 16 }}>
            <View style={[styles.darkHero, { backgroundColor: t.obsidian, alignItems: "center" }]}>
              <Text style={{ color: "#FFFFFF", fontSize: 44, fontWeight: "800" }}>{pct}%</Text>
              <Text style={{ color: "#FBBF24", fontSize: 22, marginTop: 4 }}>
                {"★".repeat(starsFor(pct))}
                {"☆".repeat(3 - starsFor(pct))}
              </Text>
              <Text style={styles.heroTitle}>
                {passed ? "Hoàn thành bài học!" : "Thử lại thêm lượt nữa nhé!"}
              </Text>
              <Text style={{ color: "rgba(255,255,255,0.75)", fontSize: 13, marginTop: 4 }}>
                {lesson.titleVi} · {correctTotal}/{scoredAnswers.length} câu đúng
              </Text>
              {record.isPending ? (
                <ActivityIndicator color="#FFFFFF" style={{ marginTop: 10 }} />
              ) : (
                record.data && (
                  <Text style={{ color: "#34D399", fontWeight: "800", marginTop: 10 }}>
                    +{record.data.xp_gained} XP · Chuỗi {record.data.streak} ngày
                  </Text>
                )
              )}
            </View>

            {record.isError && (
              <View style={{ gap: 8 }}>
                <Text style={{ color: t.destructive }}>
                  Chưa lưu được kết quả. Hãy kiểm tra kết nối.
                </Text>
                <Pressable
                  style={[styles.primaryBtn, { backgroundColor: t.primary }]}
                  onPress={() => finishPractice(answers)}
                >
                  <Text style={styles.primaryBtnText}>Lưu lại kết quả</Text>
                </Pressable>
              </View>
            )}
            {lesson.aiMission && (
              <View style={[styles.card, { backgroundColor: t.card, borderColor: t.primary }]}>
                <Text style={{ color: t.primary, fontSize: 12, fontWeight: "800" }}>
                  THỰC CHIẾN 60 GIÂY CÙNG AI SONA
                </Text>
                <Text style={{ color: t.text, fontSize: 16, fontWeight: "800", marginTop: 4 }}>
                  Dùng ngay các mẫu câu vừa học vào tình huống thật
                </Text>
                {lesson.aiMission.checklist.map((item) => (
                  <Text key={item} style={{ color: t.muted, fontSize: 13, marginTop: 4 }}>
                    ✓ {item}
                  </Text>
                ))}
                <View style={{ flexDirection: "row", gap: 10, marginTop: 12 }}>
                  <Pressable
                    onPress={() =>
                      router.replace({
                        pathname: "/voice-call",
                        params: {
                          title: lesson.titleVi,
                          scenario: lesson.aiMission!.scenario,
                          openingEn: lesson.aiMission!.openingEn,
                          openingVi: lesson.aiMission!.openingVi,
                          level: lesson.level,
                        },
                      })
                    }
                    style={[
                      styles.primaryBtn,
                      { backgroundColor: t.primary, flex: 1, marginTop: 0 },
                    ]}
                  >
                    <Ionicons name="call" size={16} color="#FFFFFF" />
                    <Text style={styles.primaryBtnText}>Gọi thoại thực chiến</Text>
                  </Pressable>
                </View>
                <Pressable
                  onPress={() =>
                    router.replace({
                      pathname: "/(tabs)/sona",
                      params: {
                        mode: "mission",
                        topic: lesson.aiMission!.scenario,
                        openingEn: lesson.aiMission!.openingEn,
                        openingVi: lesson.aiMission!.openingVi,
                      },
                    })
                  }
                  style={[styles.secondaryBtn, { borderColor: t.border, marginTop: 8 }]}
                >
                  <Ionicons name="chatbubbles-outline" size={16} color={t.text} />
                  <Text style={{ color: t.text, fontSize: 14, fontWeight: "700" }}>
                    Hoặc nhắn tin thực chiến
                  </Text>
                </Pressable>
              </View>
            )}

            <Pressable
              onPress={() => router.replace(`/talk/${lesson.id}`)}
              style={[styles.secondaryBtn, { borderColor: t.border }]}
            >
              <Text style={{ color: t.primary, fontSize: 15, fontWeight: "700" }}>
                Luyện lại bài này
              </Text>
            </Pressable>
            {passed && next && (
              <Pressable
                onPress={() => router.replace(`/talk/${next.id}`)}
                style={[styles.primaryBtn, { backgroundColor: t.primary }]}
              >
                <Text style={styles.primaryBtnText}>Bài tiếp: {next.titleVi}</Text>
                <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
              </Pressable>
            )}
            <Pressable
              onPress={() => router.replace(`/track/${track.id}`)}
              style={[styles.secondaryBtn, { borderColor: t.border }]}
            >
              <Text style={{ color: t.text, fontWeight: "700" }}>Quay về lộ trình</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  closeBtn: { padding: 6 },
  segRow: { flex: 1, flexDirection: "row", gap: 6 },
  segBar: { flex: 1, height: 6, borderRadius: 999 },
  scroll: { padding: 18, paddingBottom: 36 },
  darkHero: { borderRadius: 24, padding: 22 },
  heroTitle: { color: "#FFFFFF", fontSize: 24, fontWeight: "800", marginTop: 6 },
  heroChip: {
    backgroundColor: "rgba(255,255,255,0.14)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  heroChipText: { color: "#FFFFFF", fontSize: 12, fontWeight: "700" },
  card: { borderWidth: 1, borderRadius: 22, padding: 18 },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 50,
    borderRadius: 14,
  },
  secondaryBtn: {
    alignItems: "center",
    justifyContent: "center",
    height: 50,
    borderRadius: 14,
    borderWidth: 1,
  },
  primaryBtnText: { color: "#FFFFFF", fontSize: 15, fontWeight: "700" },
  bigRoundBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 14,
  },
  smallPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  optBtn: { borderWidth: 1.5, borderRadius: 16, padding: 14 },
  noteBox: { borderRadius: 12, padding: 10, marginTop: 10 },
  chatBubble: { maxWidth: "85%", borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10 },
});
