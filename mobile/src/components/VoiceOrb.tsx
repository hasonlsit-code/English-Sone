import { useEffect, useRef } from "react";
import { Animated, Easing, Pressable, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export type CallVisualState = "idle" | "speaking" | "listening" | "thinking";

interface Props {
  state: CallVisualState;
  /** Live normalized microphone level 0..1 when state === "listening". */
  level: number;
  onPress?: () => void;
}

const EQ_WEIGHTS = [0.55, 0.85, 1.0, 0.8, 0.5] as const;

export function VoiceOrb({ state, level, onPress }: Props) {
  const pulse = useRef(new Animated.Value(0)).current;
  const spin = useRef(new Animated.Value(0)).current;
  const levelAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(levelAnim, {
      toValue: state === "listening" ? Math.max(0.08, level) : 0,
      duration: 95,
      useNativeDriver: true,
    }).start();
  }, [level, state, levelAnim]);

  useEffect(() => {
    pulse.stopAnimation();
    spin.stopAnimation();

    if (state === "speaking") {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, {
            toValue: 1,
            duration: 680,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(pulse, {
            toValue: 0,
            duration: 680,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      );
      loop.start();
      return () => loop.stop();
    }

    if (state === "thinking") {
      spin.setValue(0);
      const loop = Animated.loop(
        Animated.timing(spin, {
          toValue: 1,
          duration: 1500,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      );
      loop.start();
      return () => loop.stop();
    }

    if (state === "idle") {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, {
            toValue: 0.45,
            duration: 1500,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(pulse, {
            toValue: 0,
            duration: 1500,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      );
      loop.start();
      return () => loop.stop();
    }

    pulse.setValue(0);
    return undefined;
  }, [state, pulse, spin]);

  const isListening = state === "listening";
  const isSpeaking = state === "speaking";
  const isThinking = state === "thinking";

  const ringColor = isListening
    ? "rgba(163, 230, 53, 0.24)"
    : isSpeaking
      ? "rgba(56, 189, 248, 0.26)"
      : "rgba(29, 99, 244, 0.20)";

  const coreBg = isListening ? "#10B981" : isSpeaking ? "#1D63F4" : "#152554";
  const coreBorder = isListening ? "#A3E635" : isSpeaking ? "#60A5FA" : "rgba(147, 197, 253, 0.35)";

  const outerScale = isListening
    ? levelAnim.interpolate({ inputRange: [0, 1], outputRange: [1.04, 1.48] })
    : pulse.interpolate({ inputRange: [0, 1], outputRange: [1.02, 1.32] });

  const midScale = isListening
    ? levelAnim.interpolate({ inputRange: [0, 1], outputRange: [1.02, 1.28] })
    : pulse.interpolate({ inputRange: [0, 1], outputRange: [1.0, 1.18] });

  const spinDeg = spin.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });

  return (
    <View style={styles.wrap}>
      {/* Outer reactive aura */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.ringOuter,
          {
            backgroundColor: ringColor,
            transform: [{ scale: outerScale }],
          },
        ]}
      />

      {/* Mid reactive aura */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.ringMid,
          {
            backgroundColor: ringColor,
            transform: [{ scale: midScale }],
          },
        ]}
      />

      {/* Orbital thinking halo */}
      {isThinking && (
        <Animated.View
          pointerEvents="none"
          style={[styles.orbitRing, { transform: [{ rotate: spinDeg }] }]}
        >
          <View style={styles.orbitDot} />
        </Animated.View>
      )}

      {/* Interactive Center Orb */}
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.core,
          {
            backgroundColor: coreBg,
            borderColor: coreBorder,
            transform: [{ scale: pressed ? 0.96 : 1 }],
          },
        ]}
      >
        {isListening ? (
          <View style={styles.eqRow}>
            {EQ_WEIGHTS.map((w, idx) => {
              const barScale = levelAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0.28, 0.35 + w * 0.95],
              });
              return (
                <Animated.View
                  key={idx}
                  style={[styles.eqBar, { transform: [{ scaleY: barScale }] }]}
                />
              );
            })}
          </View>
        ) : (
          <Ionicons
            name={isSpeaking ? "volume-high" : isThinking ? "sparkles" : "mic"}
            size={42}
            color={isListening ? "#09122D" : "#FFFFFF"}
          />
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: 220,
    height: 220,
    alignItems: "center",
    justifyContent: "center",
  },
  ringOuter: {
    position: "absolute",
    width: 196,
    height: 196,
    borderRadius: 98,
  },
  ringMid: {
    position: "absolute",
    width: 162,
    height: 162,
    borderRadius: 81,
  },
  orbitRing: {
    position: "absolute",
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 2,
    borderColor: "rgba(163, 230, 53, 0.32)",
    alignItems: "center",
  },
  orbitDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#A3E635",
    marginTop: -6,
  },
  core: {
    width: 132,
    height: 132,
    borderRadius: 66,
    borderWidth: 2.5,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#1D63F4",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.38,
    shadowRadius: 24,
    elevation: 10,
  },
  eqRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    height: 48,
  },
  eqBar: {
    width: 7,
    height: 44,
    borderRadius: 999,
    backgroundColor: "#ECFCCB",
  },
});
