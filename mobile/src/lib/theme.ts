import { useColorScheme } from "react-native";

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
  success: string;
  successSoft: string;
  destructive: string;
  destructiveSoft: string;
  obsidian: string;
  streak: string;
}

export const LIGHT_THEME: AppTheme = {
  dark: false,
  bg: "#FAFAF9",
  card: "#FFFFFF",
  secondary: "#F3F3F1",
  text: "#111116",
  muted: "#62626E",
  border: "#E7E5E4",
  primary: "#4338CA",
  primarySoft: "#EEF2FF",
  accent: "#FF5A36",
  accentSoft: "#FFF2ED",
  success: "#059669",
  successSoft: "#ECFDF5",
  destructive: "#DC2626",
  destructiveSoft: "#FEF2F2",
  obsidian: "#111116",
  streak: "#F97316",
};

export const DARK_THEME: AppTheme = {
  dark: true,
  bg: "#0B0B0F",
  card: "#13131A",
  secondary: "#1B1B24",
  text: "#F4F4F6",
  muted: "#9B9BA9",
  border: "rgba(255,255,255,0.10)",
  primary: "#6366F1",
  primarySoft: "rgba(99,102,241,0.18)",
  accent: "#FF6B3D",
  accentSoft: "rgba(255,107,61,0.16)",
  success: "#34D399",
  successSoft: "rgba(52,211,153,0.16)",
  destructive: "#F87171",
  destructiveSoft: "rgba(248,113,113,0.16)",
  obsidian: "#161622",
  streak: "#FB923C",
};

export const TRACK_COLORS: Record<string, string> = {
  pronunciation: "#FF5A36",
  core: "#4338CA",
  ielts: "#7C3AED",
  banking: "#059669",
  tech: "#0284C7",
  travel: "#D97706",
  office: "#334155",
};

export function trackColor(trackId: string): string {
  return TRACK_COLORS[trackId] ?? "#4338CA";
}

export function useTheme(): AppTheme {
  const scheme = useColorScheme();
  return scheme === "dark" ? DARK_THEME : LIGHT_THEME;
}
