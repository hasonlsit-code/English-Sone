import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

interface Props {
  size: number;
  strokeWidth?: number;
  progress: number; // 0..100
  color: string;
  trackColor: string;
  children?: ReactNode;
}

/**
 * Pure React Native circular progress ring (zero native SVG dependency).
 * Smoothly renders 0..100% progress using two masked half-circles.
 */
export function ProgressRing({
  size,
  strokeWidth = 6,
  progress,
  color,
  trackColor,
  children,
}: Props) {
  const clamped = Math.max(0, Math.min(100, progress));
  const half = size / 2;
  const rightDeg = clamped <= 50 ? (clamped / 50) * 180 - 180 : 0;
  const leftDeg = clamped <= 50 ? -180 : ((clamped - 50) / 50) * 180 - 180;

  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      {/* Base Track */}
      <View
        style={{
          position: "absolute",
          width: size,
          height: size,
          borderRadius: half,
          borderWidth: strokeWidth,
          borderColor: trackColor,
        }}
      />

      {/* Right Half (0% -> 50%) */}
      <View
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          width: half,
          height: size,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            position: "absolute",
            top: 0,
            left: -half,
            width: size,
            height: size,
            borderRadius: half,
            borderWidth: strokeWidth,
            borderColor: color,
            borderLeftColor: "transparent",
            borderBottomColor: "transparent",
            transform: [{ rotate: `${45 + rightDeg}deg` }],
          }}
        />
      </View>

      {/* Left Half (50% -> 100%) */}
      {clamped > 50 && (
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: half,
            height: size,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: size,
              height: size,
              borderRadius: half,
              borderWidth: strokeWidth,
              borderColor: color,
              borderRightColor: "transparent",
              borderTopColor: "transparent",
              transform: [{ rotate: `${45 + leftDeg}deg` }],
            }}
          />
        </View>
      )}

      <View style={styles.center}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: "center",
    justifyContent: "center",
  },
});
