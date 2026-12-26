import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import type { PathId } from "./paths";
import type { PetConfig } from "./pet";

/**
 * Learner preferences live in Supabase Auth user metadata, so they follow the learner across
 * devices without a dedicated table.
 */
export type GoalId = "daily" | "work" | "travel" | "exam";
export type SelfLevel = "beginner" | "elementary" | "intermediate";

export interface LearnerPrefs {
  onboarded?: boolean | undefined;
  goal?: GoalId | undefined;
  level?: SelfLevel | undefined;
  /** Path being followed; see `@/lib/paths`. */
  path?: PathId | undefined;
  /** Stage the learner started from. Earlier ones are treated as known. */
  startStage?: string | undefined;
  /** Lesson an older account was in the middle of when it was given a path. */
  startLesson?: string | undefined;
  /** Work or travel course the learner came for. */
  workTrack?: string | undefined;
  /** Course holding the next lesson. Kept up to date for the phone app. */
  track?: string | undefined;
  /** Daily XP goal. */
  dailyXp?: number | undefined;
  /** Right answers in the placement questions, when they were taken. */
  placementScore?: number | undefined;
  /** Learner's personalized 3D companion pet. */
  pet?: PetConfig | undefined;
  /** True once the learner has completed or skipped first-time pet setup. */
  petSetupDone?: boolean | undefined;
}

export const DAILY_GOALS = [
  { xp: 50, label: "Nhẹ nhàng", minutes: 5 },
  { xp: 100, label: "Đều đặn", minutes: 10 },
  { xp: 200, label: "Nghiêm túc", minutes: 20 },
  { xp: 300, label: "Tăng tốc", minutes: 30 },
] as const;

export const DEFAULT_DAILY_XP = 100;

export function usePrefs(): LearnerPrefs {
  const { user } = useAuth();
  const raw = user?.user_metadata?.["prefs"];
  return raw && typeof raw === "object" ? (raw as LearnerPrefs) : {};
}

export async function savePrefs(current: LearnerPrefs, patch: LearnerPrefs) {
  const { error } = await supabase.auth.updateUser({ data: { prefs: { ...current, ...patch } } });
  if (error) throw new Error("Không lưu được cài đặt. Vui lòng thử lại.");
}
