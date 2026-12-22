import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import * as Haptics from "expo-haptics";
import type { Exercise } from "@/lib/curriculum";
import { speak } from "@mobile/lib/speech";
import { useTheme } from "@mobile/lib/theme";

export function OrderExercise({
  item,
  onNext,
}: {
  item: Extract<Exercise, { kind: "order" }>;
  onNext: (correct: boolean) => void;
}) {
  const t = useTheme();
  const [orderChosen, setOrderChosen] = useState<number[]>([]);
  const [orderResult, setOrderResult] = useState<boolean | null>(null);

  return (
    <>
      <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
        <Text style={{ color: t.muted, fontSize: 12, fontWeight: "700" }}>
          {item.isChunks ? "Chọn các cụm từ theo thứ tự. Chạm lại để bỏ chọn." : "Sắp xếp câu"}
        </Text>
        <Text style={{ color: t.text, fontSize: 17, fontWeight: "800", marginTop: 6 }}>
          {item.vi}
        </Text>
      </View>

      <View
        style={[
          styles.card,
          {
            backgroundColor:
              orderResult === true
                ? t.successSoft
                : orderResult === false
                  ? t.destructiveSoft
                  : t.bg,
            borderColor:
              orderResult === true ? t.success : orderResult === false ? t.destructive : t.border,
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 8,
            minHeight: 72,
          },
        ]}
      >
        {orderChosen.map((i) => (
          <Pressable
            key={i}
            disabled={orderResult !== null}
            onPress={() => setOrderChosen(orderChosen.filter((c) => c !== i))}
            style={[styles.tokenChip, { backgroundColor: t.primarySoft, borderColor: t.primary }]}
          >
            <Text style={{ color: t.text, fontWeight: "700" }}>{item.tokens[i]}</Text>
          </Pressable>
        ))}
      </View>

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {item.order
          .filter((i) => !orderChosen.includes(i))
          .map((i) => (
            <Pressable
              key={i}
              disabled={orderResult !== null}
              onPress={() => setOrderChosen([...orderChosen, i])}
              style={[styles.tokenChip, { backgroundColor: t.card, borderColor: t.border }]}
            >
              <Text style={{ color: t.text, fontWeight: "700" }}>{item.tokens[i]}</Text>
            </Pressable>
          ))}
      </View>

      {orderResult !== null && (
        <View style={{ gap: 6 }}>
          <Text style={{ color: t.text, fontWeight: "700", fontSize: 16 }}>
            {orderResult ? "Chính xác!" : "Hãy nghe lại câu đúng"}
          </Text>
          <Pressable onPress={() => void speak(item.en, 0.72)}>
            <Text style={{ color: t.primary, fontWeight: "700", lineHeight: 22 }}>{item.en}</Text>
          </Pressable>
        </View>
      )}
      {orderResult === null ? (
        <Pressable
          disabled={orderChosen.length !== item.tokens.length}
          onPress={() => {
            const ok = orderChosen.map((i) => item.tokens[i]).join(" ") === item.tokens.join(" ");
            setOrderResult(ok);
            void speak(item.en, 0.92);
            void Haptics.notificationAsync(
              ok
                ? Haptics.NotificationFeedbackType.Success
                : Haptics.NotificationFeedbackType.Error,
            );
          }}
          style={[
            styles.primaryBtn,
            {
              backgroundColor: t.primary,
              opacity: orderChosen.length !== item.tokens.length ? 0.5 : 1,
            },
          ]}
        >
          <Text style={styles.primaryBtnText}>Kiểm tra</Text>
        </Pressable>
      ) : (
        <Pressable
          onPress={() => onNext(orderResult)}
          style={[styles.primaryBtn, { backgroundColor: t.primary }]}
        >
          <Text style={styles.primaryBtnText}>Tiếp tục</Text>
        </Pressable>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 20, padding: 16 },
  tokenChip: { borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 11 },
  primaryBtn: { minHeight: 50, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  primaryBtnText: { color: "#FFFFFF", fontSize: 15, fontWeight: "700" },
});
