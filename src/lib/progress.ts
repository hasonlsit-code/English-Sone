import { useRef } from "react";
import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { PASS_PCT } from "./curriculum";
import type { ProgressMap, WordProgress } from "./srs";
import { visitorFinishedLesson } from "./visitors";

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

export interface LeaderRow {
  display_name: string;
  xp: number;
  level: number;
  words_mastered: number;
  streak: number;
  accuracy: number;
  last_study_date: string | null;
  is_me: boolean;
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
      for (const r of data ?? []) map[r.lesson_id] = r;
      return map;
    },
  });

export const sessionsQuery = (uid: string, today: string) =>
  queryOptions({
    queryKey: ["user", uid, "sessions", today],
    queryFn: async ({ signal }): Promise<SessionRow[]> => {
      // Keep the latest entries even after a break. For busy weeks, also include
      // every session back to midnight in Vietnam on the first day of the chart.
      const weekStart = Date.parse(today + "T00:00:00+07:00") - 6 * 86400000;
      const sessions: SessionRow[] = [];
      const pageSize = 30;
      while (true) {
        const { data, error } = await supabase
          .from("study_sessions")
          .select("id, mode, label, correct, total, xp, newly_mastered, created_at")
          .eq("user_id", uid)
          .order("created_at", { ascending: false })
          .order("id", { ascending: false })
          .range(sessions.length, sessions.length + pageSize - 1)
          .abortSignal(signal);
        if (error) throw error;
        const rows = (data ?? []) as SessionRow[];
        sessions.push(...rows);
        const last = rows.at(-1);
        if (!last || rows.length < pageSize || Date.parse(last.created_at) < weekStart)
          return sessions;
      }
    },
  });

export const leaderboardQuery = (uid: string) =>
  queryOptions({
    queryKey: ["user", uid, "leaderboard"],
    queryFn: async (): Promise<LeaderRow[]> => {
      const { data, error } = await supabase.rpc("get_leaderboard");
      if (error) throw error;
      return (data ?? []).map((r) => ({
        ...r,
        words_mastered: Number(r.words_mastered),
      })) as LeaderRow[];
    },
  });

/** XP earned today (Vietnam time), for the daily goal ring. */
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
      return (data ?? []).reduce((sum, r) => sum + (r.xp ?? 0), 0);
    },
  });

/** Convenience hooks bound to the signed-in user (disabled while signed out). */
export function useProfile() {
  const { user } = useAuth();
  return useQuery({ ...profileQuery(user?.id ?? "none"), enabled: !!user });
}

export function useWordProgress() {
  const { user } = useAuth();
  return useQuery({ ...wordProgressQuery(user?.id ?? "none"), enabled: !!user });
}

export function useGrammarScores() {
  const { user } = useAuth();
  return useQuery({ ...grammarScoresQuery(user?.id ?? "none"), enabled: !!user });
}

export function useTodayXp(today: string) {
  const { user } = useAuth();
  return useQuery({ ...todayXpQuery(user?.id ?? "none", today), enabled: !!user });
}

/** Communication lesson results share the `grammar_scores` table (keys prefixed `conv:`). */
export const useLessonScores = useGrammarScores;

export interface RecordInput {
  mode: string;
  label: string;
  correct: number;
  total: number;
  words: { id: string; correct: boolean }[];
  grammar?: { lessonId: string; score: number; total: number };
  durationSeconds?: number;
  platform?: "web" | "ios" | "android";
}

/** Save a finished session on the server: XP, streak (Vietnam date), Leitner boxes, history. */
export function useRecordSession() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const startedAtRef = useRef(Date.now());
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
      const duration = Math.min(
        3600,
        Math.max(
          0,
          Math.round(input.durationSeconds ?? (Date.now() - startedAtRef.current) / 1000),
        ),
      );
      const res = await supabase.rpc(
        "record_session" as never,
        {
          p_mode: input.mode,
          p_label: input.label,
          p_correct: input.correct,
          p_total: input.total,
          p_words: input.words,
          p_duration_seconds: duration,
          p_platform: input.platform ?? "web",
        } as never,
      );
      if (
        res.error &&
        (res.error.code === "PGRST202" || res.error.message?.includes("record_session"))
      ) {
        // Fallback for databases where database/admin-analytics.sql hasn't been executed yet.
        const fallback = await supabase.rpc("record_session", {
          p_mode: input.mode,
          p_label: input.label,
          p_correct: input.correct,
          p_total: input.total,
          p_words: input.words,
        });
        if (fallback.error) throw fallback.error;
        return fallback.data as unknown as SessionResult;
      }
      if (res.error) throw res.error;
      return res.data as unknown as SessionResult;
    },
    onSuccess: (_, input) => {
      startedAtRef.current = Date.now();
      const done = input.grammar;
      if (done?.lessonId.startsWith("conv:") && done.score / done.total >= PASS_PCT / 100) {
        visitorFinishedLesson(done.lessonId.slice(5));
      }
      if (user) void queryClient.invalidateQueries({ queryKey: ["user", user.id] });
    },
  });
}
