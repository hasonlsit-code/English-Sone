import { useEffect, useState } from "react";
import { AppState, Pressable, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { Dialogue } from "@/data/curriculum/types";
import { RATES, useDialogueAudio, useDictation } from "@/lib/dialogue-practice";
import { useTheme } from "@mobile/lib/theme";
import { speak, stopSpeaking } from "@mobile/lib/speech";

export function DialoguePractice({ dialogue }: { dialogue: Dialogue }) {
  const t = useTheme();
  const p = useDialogueAudio(dialogue, speak, stopSpeaking);
  const d = useDictation(dialogue);
  const [caption, setCaption] = useState(0);
  const [echo, setEcho] = useState(false);
  const [writing, setWriting] = useState(false);
  const i = writing ? d.index : p.index;
  const [who, en, vi] = dialogue.lines[i]!;
  const repeat = p.active && p.mode === "repeat";
  const { stop } = p;
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state !== "active") stop();
    });
    return () => {
      sub.remove();
      stopSpeaking();
    };
  }, [stop]);
  function move(n: number) {
    if (writing) d.select(n);
    p.play(n, "one");
  }
  function pill(label: string, action: () => void, selected = false) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected }}
        key={label}
        onPress={action}
        style={{
          minHeight: 40,
          justifyContent: "center",
          alignItems: "center",
          paddingHorizontal: 11,
          borderRadius: 14,
          backgroundColor: selected ? t.primary : t.secondary,
        }}
      >
        <Text style={{ color: selected ? "white" : t.text, fontWeight: "700", fontSize: 13 }}>
          {label}
        </Text>
      </Pressable>
    );
  }
  const row = {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    flexWrap: "wrap",
  } as const;
  return (
    <View style={{ gap: 14 }}>
      <Text style={{ color: t.muted }}>{dialogue.context}</Text>
      <View style={row}>
        {pill(
          "Nghe hội thoại",
          () => {
            stop();
            setWriting(false);
          },
          !writing,
        )}
        {pill(
          "Nghe chép",
          () => {
            stop();
            setWriting(true);
          },
          writing,
        )}
      </View>
      <View
        style={{
          padding: 16,
          gap: 14,
          borderRadius: 22,
          backgroundColor: t.card,
          borderWidth: 1,
          borderColor: t.border,
        }}
      >
        <Text accessibilityLiveRegion="polite" style={{ fontWeight: "800", color: t.primary }}>
          Câu {i + 1}/{dialogue.lines.length} · {dialogue.speakers[who]}{" "}
          {p.phase === "echo" ? "· Đến lượt bạn đọc" : ""}
        </Text>
        {!writing && caption !== 2 && (
          <View style={{ gap: 5 }}>
            <Text style={{ color: t.text, fontSize: 21, fontWeight: "800" }}>{en}</Text>
            {caption === 0 && <Text style={{ color: t.muted, fontSize: 15 }}>{vi}</Text>}
          </View>
        )}
        <View style={row}>
          <Pressable
            accessibilityLabel="Câu trước"
            disabled={!i}
            onPress={() => move(i - 1)}
            style={{ padding: 12, opacity: i ? 1 : 0.3 }}
          >
            <Ionicons name="play-skip-back" size={22} color={t.text} />
          </Pressable>
          <Pressable
            accessibilityLabel={p.active ? "Tạm dừng" : "Phát"}
            style={{ padding: 16, borderRadius: 32, backgroundColor: t.primary }}
            onPress={() =>
              p.active
                ? stop()
                : p.play(
                    !writing && p.phase === "finished" ? 0 : i,
                    writing ? "one" : echo ? "echo" : "all",
                  )
            }
          >
            <Ionicons name={p.active ? "pause" : "play"} size={26} color="white" />
          </Pressable>
          <Pressable
            accessibilityLabel="Câu sau"
            disabled={i >= dialogue.lines.length - 1}
            onPress={() => move(i + 1)}
            style={{ padding: 12, opacity: i === dialogue.lines.length - 1 ? 0.3 : 1 }}
          >
            <Ionicons name="play-skip-forward" size={22} color={t.text} />
          </Pressable>
        </View>
        <View style={row}>
          {RATES.map((r) => pill(r + "×", () => p.changeRate(r), r === p.rate))}
        </View>
        <View style={row}>
          {pill("Từ đầu", () => move(0))}
          {pill("Lặp câu", () => (repeat ? stop() : p.play(i, "repeat")), repeat)}
          {!writing &&
            pill(
              "Đọc đuổi",
              () => {
                setEcho(!echo);
                if (p.active) p.play(i, echo ? "all" : "echo");
              },
              echo,
            )}
          {!writing &&
            pill(["Anh + Việt", "Tiếng Anh", "Ẩn chữ"][caption]!, () =>
              setCaption((caption + 1) % 3),
            )}
        </View>
        {echo && !writing && (
          <Text style={{ color: t.muted }}>
            Nghe mẫu rồi đọc theo vai {dialogue.speakers[dialogue.you]} trong khoảng nghỉ.
          </Text>
        )}
        {p.phase === "error" && (
          <Text style={{ color: t.destructive }}>
            Chưa phát được giọng mẫu. Hãy kiểm tra giọng tiếng Anh và thử lại.
          </Text>
        )}
        {writing && (
          <>
            <Text style={{ fontWeight: "700", color: t.text }}>
              Gõ lại câu bạn nghe · Đúng {d.solved.size}/{dialogue.lines.length}
            </Text>
            <TextInput
              multiline
              autoCorrect={false}
              spellCheck={false}
              maxLength={450}
              value={d.draft}
              onChangeText={d.edit}
              placeholder="Nhập câu tiếng Anh…"
              placeholderTextColor={t.muted}
              style={{
                borderWidth: 1,
                borderColor: t.border,
                backgroundColor: t.bg,
                color: t.text,
                padding: 12,
                minHeight: 74,
                fontSize: 16,
                borderRadius: 12,
              }}
            />
            {(d.checked || d.hint) && <Text style={{ color: t.muted }}>{vi}</Text>}
            {d.result ? (
              <View style={{ gap: 10 }}>
                <Text style={{ fontWeight: "700", color: t.text }}>
                  {d.correct ? "Chính xác!" : "Chạm vào từng từ để nghe chậm."}
                </Text>
                <View style={row}>
                  {d.result.words.map((word, idx) => (
                    <Pressable
                      key={idx}
                      onPress={() => {
                        stop();
                        void speak(word.word, 0.65);
                      }}
                      style={{
                        padding: 8,
                        borderRadius: 9,
                        backgroundColor: word.matched ? t.successSoft : t.destructiveSoft,
                      }}
                    >
                      <Text
                        style={{
                          fontWeight: "700",
                          color: word.matched ? t.success : t.destructive,
                        }}
                      >
                        {word.word}
                      </Text>
                    </Pressable>
                  ))}
                </View>
                {d.result.extra.length > 0 && (
                  <Text style={{ color: t.muted }}>
                    Từ thừa hoặc khác mẫu · {d.result.extra.join(" · ")}
                  </Text>
                )}
                <View style={row}>
                  {!d.correct &&
                    pill("Thử lại", () => {
                      d.edit("");
                      move(i);
                    })}
                  {d.solved.size !== dialogue.lines.length &&
                    d.next !== i &&
                    pill(d.next < i ? "Ôn câu còn thiếu" : "Câu tiếp", () => move(d.next), true)}
                </View>
              </View>
            ) : (
              <View style={row}>
                {pill("Gợi ý nghĩa", d.reveal)}
                {pill(
                  "Kiểm tra",
                  () => {
                    stop();
                    d.check();
                  },
                  !!d.draft.trim(),
                )}
              </View>
            )}
          </>
        )}
      </View>
      {!writing &&
        dialogue.lines.map(([speaker, text, meaning], idx) => (
          <Pressable
            key={idx}
            onPress={() => move(idx)}
            style={{
              padding: 14,
              borderRadius: 16,
              alignSelf: speaker === dialogue.you ? "flex-end" : "flex-start",
              maxWidth: "90%",
              backgroundColor: idx === i ? t.primarySoft : t.card,
              borderWidth: 1,
              borderColor: idx === i ? t.primary : t.border,
              gap: 4,
            }}
          >
            <Text style={{ color: t.primary, fontWeight: "700" }}>
              {idx + 1} · {dialogue.speakers[speaker]}
            </Text>
            {caption !== 2 && (
              <Text style={{ color: t.text, fontWeight: "700", fontSize: 16 }}>{text}</Text>
            )}
            {caption === 0 && <Text style={{ color: t.muted }}>{meaning}</Text>}
          </Pressable>
        ))}
    </View>
  );
}
