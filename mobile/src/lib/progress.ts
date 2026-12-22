import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { ProgressMap, WordProgress } from "@/lib/srs";
import { useAuth } from "./auth";
import { supabase } from "./supabase";

export const DEFAULT_DAILY_XP = 50;
export const DAILY_GOALS = [
  { xp: 30, minutes: 5, label: "Nhẹ nhàng" },
  { xp: 50, minutes: 10, label: "Đều đặn" },
  { xp: 100, minutes: 15, label: "Nghiêm túc" },
  { xp: 150, minutes: 20, label: "Tăng tốc" },
] as const;

export interface LearnerPrefs {
  track?: string;
  dailyXp?: number;
  level?: string;
  onboarded?: boolean;
  voiceRate?: number;
  voiceGender?: "female" | "male";
  handsFree?: boolean;
}

export interface Profile {
  id: string;
  display_name: string;
  username: string;
  xp: number;
  level: number;
  streak: number;
  best_streak: number;
  last_study_date: string | null;
  total_correct: number;
  total_answered: number;
}

export interface SessionRow {
  id: string;
  mode: string;
  label: string;
  correct: number;
  total: number;
  xp: number;
  newly_mastered: number;
  created_at: string;
}

export interface SessionResult {
  xp_gained: number;
  total_xp: number;
  level: number;
  streak: number;
  newly_mastered: number;
  total_mastered: number;
}

export function usePrefs(): LearnerPrefs {
  const { user } = useAuth();
  const raw = user?.user_metadata?.["prefs"];
  if (!raw || typeof raw !== "object") return {};
  return raw as LearnerPrefs;
}

export async function savePrefs(current: LearnerPrefs, patch: Partial<LearnerPrefs>) {
  const { error } = await supabase.auth.updateUser({
    data: { prefs: { ...current, ...patch } },
  });
  if (error) throw error;
}

export const profileQuery = (uid: string) =>
  queryOptions({
    queryKey: ["user", uid, "profile"],
    queryFn: async (): Promise<Profile | null> => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", uid)
        .maybeSingle();
      if (error) throw error;
      return data as Profile | null;
    },
  });

export const wordProgressQuery = (uid: string) =>
  queryOptions({
    queryKey: ["user", uid, "words"],
    queryFn: async (): Promise<ProgressMap> => {
      const map: ProgressMap = {};
      const page = 1000;
      for (let from = 0; from < 10000; from += page) {
        const { data, error } = await supabase
          .from("word_progress")
          .select("word_id, box, next_review, correct_count, wrong_count")
          .eq("user_id", uid)
          .order("word_id")
          .range(from, from + page - 1);
        if (error) throw error;
        for (const r of (data ?? []) as WordProgress[]) map[r.word_id] = r;
        if (!data || data.length < page) break;
      }
      return map;
    },
  });

export const grammarScoresQuery = (uid: string) =>
  queryOptions({
    queryKey: ["user", uid, "grammar"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("grammar_scores")
        .select("lesson_id, best_score, total, attempts")
        .eq("user_id", uid);
      if (error) throw error;
      const map: Record<string, { best_score: number; total: number; attempts: number }> = {};
      for (const r of data ?? []) map[r.lesson_id as string] = r as { best_score: number; total: number; attempts: number };
      return map;
    },
  });

export const sessionsQuery = (uid: string) =>
  queryOptions({
    queryKey: ["user", uid, "sessions"],
    queryFn: async (): Promise<SessionRow[]> => {
      const { data, error } = await supabase
        .from("study_sessions")
        .select("id, mode, label, correct, total, xp, newly_mastered, created_at")
        .eq("user_id", uid)
        .order("created_at", { ascending: false })
        .limit(30);
      if (error) throw error;
      return (data ?? []) as SessionRow[];
    },
  });

export const todayXpQuery = (uid: string, today: string) =>
  queryOptions({
    queryKey: ["user", uid, "today-xp", today],
    queryFn: async (): Promise<number> => {
      const { data, error } = await supabase
        .from("study_sessions")
        .select("xp")
        .eq("user_id", uid)
        .gte("created_at", `${today}T00:00:00+07:00`);
      if (error) throw error;
      return (data ?? []).reduce((sum, r) => sum + ((r.xp as number) ?? 0), 0);
    },
  });

export function useProfile() {
  const { user } = useAuth();
  return useQuery({ ...profileQuery(user?.id ?? "none"), enabled: !!user });
}

export function useWordProgress() {
  const { user } = useAuth();
  return useQuery({ ...wordProgressQuery(user?.id ?? "none"), enabled: !!user });
}

export function useLessonScores() {
  const { user } = useAuth();
  return useQuery({ ...grammarScoresQuery(user?.id ?? "none"), enabled: !!user });
}

export function useSessions() {
  const { user } = useAuth();
  return useQuery({ ...sessionsQuery(user?.id ?? "none"), enabled: !!user });
}

export function useTodayXp(today: string) {
  const { user } = useAuth();
  return useQuery({ ...todayXpQuery(user?.id ?? "none", today), enabled: !!user });
}

export interface RecordInput {
  mode: string;
  label: string;
  correct: number;
  total: number;
  words: { id: string; correct: boolean }[];
  grammar?: { lessonId: string; score: number; total: number };
}

export function useRecordSession() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (input: RecordInput): Promise<SessionResult> => {
      if (input.grammar) {
        const { error: gErr } = await supabase.rpc("save_grammar_score", {
          p_lesson: input.grammar.lessonId,
          p_score: input.grammar.score,
          p_total: input.grammar.total,
        });
        if (gErr) throw gErr;
      }
      const { data, error } = await supabase.rpc("record_session", {
        p_mode: input.mode,
        p_label: input.label,
        p_correct: input.correct,
        p_total: input.total,
        p_words: input.words,
      });
      if (error) throw error;
      return data as unknown as SessionResult;
    },
    onSuccess: () => {
      if (user) void queryClient.invalidateQueries({ queryKey: ["user", user.id] });
    },
  });
}
