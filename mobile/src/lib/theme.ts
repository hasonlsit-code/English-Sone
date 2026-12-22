import { useColorScheme, type ViewStyle } from "react-native";
import type { Ionicons } from "@expo/vector-icons";

export interface AppTheme {
  dark: boolean;
  bg: string;
  card: string;
  secondary: string;
  text: string;
  muted: string;
  border: string;
  primary: string;
  primarySoft: string;
  accent: string;
  accentSoft: string;
  spark: string;
  sparkSoft: string;
  sparkText: string;
  amber: string;
  amberSoft: string;
  success: string;
  successSoft: string;
  destructive: string;
  destructiveSoft: string;
  obsidian: string;
  navyHero: string;
  navyCard: string;
  streak: string;
  cardShadow: ViewStyle;
}

export const LIGHT_THEME: AppTheme = {
  dark: false,
  bg: "#F6F9FE",
  card: "#FFFFFF",
  secondary: "#EBF0F9",
  text: "#102347",
  muted: "#546681",
  border: "rgba(9, 18, 45, 0.08)",
  primary: "#1859E8",
  primarySoft: "#E9F2FF",
  accent: "#FF5A36",
  accentSoft: "#FFF1EC",
  spark: "#A3E635",
  sparkSoft: "#ECFCCB",
  sparkText: "#3F6212",
  amber: "#F59E0B",
  amberSoft: "#FEF3C7",
  success: "#10B981",
  successSoft: "#DCFCE7",
  destructive: "#EF4444",
  destructiveSoft: "#FEE2E2",
  obsidian: "#09122D",
  navyHero: "#09122D",
  navyCard: "#122048",
  streak: "#F59E0B",
  cardShadow: {
    shadowColor: "#09122D",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.045,
    shadowRadius: 16,
    elevation: 3,
  },
};

export const DARK_THEME: AppTheme = {
  dark: true,
  bg: "#091327",
  card: "#111F37",
  secondary: "#18233C",
  text: "#F4F7FF",
  muted: "#AEC2DB",
  border: "rgba(255, 255, 255, 0.09)",
  primary: "#3B82F6",
  primarySoft: "rgba(59, 130, 246, 0.18)",
  accent: "#FF6B47",
  accentSoft: "rgba(255, 107, 71, 0.16)",
  spark: "#A3E635",
  sparkSoft: "rgba(163, 230, 53, 0.16)",
  sparkText: "#BEF264",
  amber: "#FBBF24",
  amberSoft: "rgba(251, 191, 36, 0.16)",
  success: "#34D399",
  successSoft: "rgba(52, 211, 153, 0.16)",
  destructive: "#F87171",
  destructiveSoft: "rgba(248, 113, 113, 0.16)",
  obsidian: "#09122D",
  navyHero: "#0F1A3D",
  navyCard: "#162654",
  streak: "#FBBF24",
  cardShadow: {
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.32,
    shadowRadius: 16,
    elevation: 4,
  },
};

export const TRACK_COLORS: Record<string, string> = {
  pronunciation: "#F97316",
  core: "#1859E8",
  ielts: "#7C3AED",
  banking: "#10B981",
  tech: "#0284C7",
  travel: "#D97706",
  office: "#475569",
};

export const TRACK_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  pronunciation: "pulse",
  core: "chatbubbles",
  ielts: "school",
  banking: "card",
  tech: "code-slash",
  travel: "airplane",
  office: "briefcase",
};

export function trackColor(trackId: string): string {
  return TRACK_COLORS[trackId] ?? "#1859E8";
}

export function trackIcon(trackId: string): keyof typeof Ionicons.glyphMap {
  return TRACK_ICONS[trackId] ?? "layers";
}

export function useTheme(): AppTheme {
  const scheme = useColorScheme();
  return scheme === "dark" ? DARK_THEME : LIGHT_THEME;
}
