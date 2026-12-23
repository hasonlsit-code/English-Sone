import { createFileRoute } from "@tanstack/react-router";

import {
  buildDailySeries,
  estimateAiCostUsd,
  getRangeWindow,
  percentDelta,
  saigonDateString,
  shiftDateString,
  type AdminOverviewResponse,
  type AdminRange,
  type AiActionBreakdownItem,
  type DailySeriesPoint,
  type ModeBreakdownItem,
  type Platform,
  type PlatformBreakdownItem,
  type PlatformFilter,
  type TrackBreakdownItem,
} from "@/lib/admin-metrics";
import type { AdminSnapshotPayload } from "@/lib/admin.server";

const VALID_RANGES = new Set<AdminRange>(["today", "7d", "30d", "90d", "all"]);
const VALID_PLATFORMS = new Set<PlatformFilter>(["all", "web", "ios", "android"]);

function isLegacy(email: string): boolean {
  return email.toLowerCase().endsWith("@hocta3000.app");
}

async function handle(request: Request): Promise<Response> {
  const { callAdminRpc, jsonResponse } = await import("@/lib/admin.server");

  const rpc = await callAdminRpc<AdminSnapshotPayload>(request, "admin_get_snapshot");
  if (!rpc.ok) {
    return jsonResponse(
      { error: rpc.error, ...(rpc.setupIssue ? { setupIssue: rpc.setupIssue } : {}) },
      rpc.status,
    );
  }

  const url = new URL(request.url);
  const rawRange = url.searchParams.get("range") ?? "30d";
  const range: AdminRange = VALID_RANGES.has(rawRange as AdminRange)
    ? (rawRange as AdminRange)
    : "30d";
  const rawPlatform = url.searchParams.get("platform") ?? "all";
  const platform: PlatformFilter = VALID_PLATFORMS.has(rawPlatform as PlatformFilter)
    ? (rawPlatform as PlatformFilter)
    : "all";

  const snap = rpc.data;
  const win = getRangeWindow(range);
  const { today, startDate, prevStartDate, prevEndDate } = win;
  const d7Start = shiftDateString(today, -6);
  const d30Start = shiftDateString(today, -29);

  // Exclude pure admin accounts from learner analytics KPIs
  const adminIds = new Set(snap.users.filter((u) => u.role === "admin").map((u) => u.id));
  const learners = snap.users.filter((u) => u.role !== "admin");
  const activityRows = snap.activity.filter(
    (a) => !adminIds.has(a.user_id) && (platform === "all" || a.platform === platform),
  );
  const filteredSessions = snap.sessions.filter(
    (s) => !adminIds.has(s.user_id) && (platform === "all" || (s.platform ?? "web") === platform),
  );
  const aiRows = snap.aiLogs.filter(
    (r) => (!r.user_id || !adminIds.has(r.user_id)) && (platform === "all" || r.platform === platform),
  );

  const totalUsers = learners.length;
  let legacyUsers = 0;
  let onboardedUsers = 0;
  let streak7Plus = 0;
  let newUsers = 0;
  let prevNewUsers = 0;
  const trackCounts = new Map<string, number>();

  for (const p of learners) {
    if (isLegacy(p.email)) legacyUsers++;
    if (p.prefs?.onboarded) onboardedUsers++;
    const track = p.prefs?.track || "Chưa chọn";
    trackCounts.set(track, (trackCounts.get(track) ?? 0) + 1);
    const activeStreak =
      p.last_study_date && p.last_study_date >= shiftDateString(today, -1) ? p.streak : 0;
    if (activeStreak >= 7) streak7Plus++;

    const createdDate = saigonDateString(new Date(p.created_at));
    if (!startDate || createdDate >= startDate) newUsers++;
    if (prevStartDate && prevEndDate && createdDate >= prevStartDate && createdDate <= prevEndDate) {
      prevNewUsers++;
    }
  }

  const dauSet = new Set<string>();
  const wauSet = new Set<string>();
  const mauSet = new Set<string>();
  const rangeActiveUsers = new Set<string>();
  const userStudyDays = new Map<string, Set<string>>();
  const firstSessionUsers = new Set<string>();

  const dailyBuckets = new Map<string, Partial<Omit<DailySeriesPoint, "date">>>();
  const dailyActiveSets = new Map<string, Set<string>>();
  const ensureBucket = (d: string) => {
    let b = dailyBuckets.get(d);
    if (!b) {
      b = { newUsers: 0, activeUsers: 0, activeMinutes: 0, sessions: 0, aiCalls: 0 };
      dailyBuckets.set(d, b);
    }
    return b;
  };
  const markDailyActive = (d: string, uid: string) => {
    let set = dailyActiveSets.get(d);
    if (!set) {
      set = new Set();
      dailyActiveSets.set(d, set);
    }
    set.add(uid);
  };

  for (const p of learners) {
    const d = saigonDateString(new Date(p.created_at));
    if (!startDate || d >= startDate) {
      const b = ensureBucket(d);
      b.newUsers = (b.newUsers ?? 0) + 1;
    }
  }

  let totalActiveSeconds = 0;
  let prevActiveSeconds = 0;
  const platformUsers = new Map<Platform, Set<string>>();
  const platformSeconds = new Map<Platform, number>();

  for (const a of activityRows) {
    const d = a.activity_date;
    const sec = Math.max(0, a.active_seconds ?? 0);
    const plat = (a.platform === "ios" || a.platform === "android" ? a.platform : "web") as Platform;

    if (d === today) dauSet.add(a.user_id);
    if (d >= d7Start) wauSet.add(a.user_id);
    if (d >= d30Start) mauSet.add(a.user_id);
    markDailyActive(d, a.user_id);

    if (!startDate || d >= startDate) {
      totalActiveSeconds += sec;
      rangeActiveUsers.add(a.user_id);
      const b = ensureBucket(d);
      b.activeMinutes = (b.activeMinutes ?? 0) + sec / 60;
      if (!platformUsers.has(plat)) platformUsers.set(plat, new Set());
      platformUsers.get(plat)!.add(a.user_id);
      platformSeconds.set(plat, (platformSeconds.get(plat) ?? 0) + sec);
    } else if (prevStartDate && prevEndDate && d >= prevStartDate && d <= prevEndDate) {
      prevActiveSeconds += sec;
    }
  }

  let totalSessions = 0;
  let rangeCorrect = 0;
  let rangeAnswered = 0;
  let sessionFallbackSeconds = 0;
  let prevSessionFallbackSeconds = 0;
  const hasHeartbeatData = activityRows.length > 0;
  const modeStats = new Map<
    string,
    { sessions: number; correct: number; total: number; seconds: number }
  >();

  for (const s of filteredSessions) {
    firstSessionUsers.add(s.user_id);
    const d = saigonDateString(new Date(s.created_at));
    if (!userStudyDays.has(s.user_id)) userStudyDays.set(s.user_id, new Set());
    userStudyDays.get(s.user_id)!.add(d);

    if (d === today) dauSet.add(s.user_id);
    if (d >= d7Start) wauSet.add(s.user_id);
    if (d >= d30Start) mauSet.add(s.user_id);
    markDailyActive(d, s.user_id);

    const dur = Math.max(0, s.duration_seconds ?? 0);
    if (!startDate || d >= startDate) {
      totalSessions++;
      rangeCorrect += s.correct ?? 0;
      rangeAnswered += s.total ?? 0;
      rangeActiveUsers.add(s.user_id);
      sessionFallbackSeconds += dur;

      const b = ensureBucket(d);
      b.sessions = (b.sessions ?? 0) + 1;
      if (!hasHeartbeatData && dur > 0) {
        b.activeMinutes = (b.activeMinutes ?? 0) + dur / 60;
      }

      const modeKey = s.mode || "other";
      const m = modeStats.get(modeKey) ?? { sessions: 0, correct: 0, total: 0, seconds: 0 };
      m.sessions++;
      m.correct += s.correct ?? 0;
      m.total += s.total ?? 0;
      m.seconds += dur;
      modeStats.set(modeKey, m);
    } else if (prevStartDate && prevEndDate && d >= prevStartDate && d <= prevEndDate) {
      prevSessionFallbackSeconds += dur;
    }
  }

  if (!hasHeartbeatData && sessionFallbackSeconds > 0) {
    totalActiveSeconds = sessionFallbackSeconds;
    prevActiveSeconds = prevSessionFallbackSeconds;
  }

  let aiCalls = 0;
  let aiErrors = 0;
  let aiEstimatedCostUsd = 0;
  let guestTrialCalls = 0;
  const aiByActionMap = new Map<
    string,
    { calls: number; errors: number; latencySum: number; costUsd: number }
  >();

  for (const row of aiRows) {
    const d = saigonDateString(new Date(row.created_at));
    if (startDate && d < startDate) continue;
    aiCalls++;
    const isErr = row.status_code >= 400;
    if (isErr) aiErrors++;
    if (row.action === "guest_speaking_trial") guestTrialCalls++;
    const cost = estimateAiCostUsd(row.model, row.prompt_tokens ?? 0, row.output_tokens ?? 0);
    aiEstimatedCostUsd += cost;

    const b = ensureBucket(d);
    b.aiCalls = (b.aiCalls ?? 0) + 1;

    const a = aiByActionMap.get(row.action) ?? { calls: 0, errors: 0, latencySum: 0, costUsd: 0 };
    a.calls++;
    if (isErr) a.errors++;
    a.latencySum += row.latency_ms ?? 0;
    a.costUsd += cost;
    aiByActionMap.set(row.action, a);
  }

  for (const [d, set] of dailyActiveSets.entries()) {
    const b = ensureBucket(d);
    b.activeUsers = set.size;
  }

  const topMissedWords = (snap.topMissedWords ?? []).map((w) => {
    const total = w.wrong_count + w.correct_count;
    return {
      wordId: w.word_id,
      wrongCount: w.wrong_count,
      correctCount: w.correct_count,
      wrongRatePct: total > 0 ? Math.round((w.wrong_count / total) * 100) : 0,
    };
  });

  const chartStart =
    startDate ??
    (learners.length > 0
      ? shiftDateString(
          today,
          -Math.min(
            89,
            Math.max(
              29,
              Math.round((Date.now() - Date.parse(learners[0]!.created_at)) / 86_400_000),
            ),
          ),
        )
      : shiftDateString(today, -29));
  const dailySeries = buildDailySeries(chartStart, today, dailyBuckets);

  let active3Days = 0;
  for (const daysSet of userStudyDays.values()) {
    if (daysSet.size >= 3) active3Days++;
  }

  const modeBreakdown: ModeBreakdownItem[] = Array.from(modeStats.entries())
    .map(([mode, m]) => ({
      mode,
      sessions: m.sessions,
      avgAccuracy: m.total > 0 ? Math.round((m.correct / m.total) * 100) : 0,
      totalMinutes: Math.round(m.seconds / 60),
    }))
    .sort((a, b) => b.sessions - a.sessions);

  const platformBreakdown: PlatformBreakdownItem[] = (["web", "ios", "android"] as Platform[])
    .map((p) => ({
      platform: p,
      users: platformUsers.get(p)?.size ?? 0,
      activeMinutes: Math.round((platformSeconds.get(p) ?? 0) / 60),
    }))
    .filter((p) => p.users > 0 || p.activeMinutes > 0 || p.platform === "web");

  const trackBreakdown: TrackBreakdownItem[] = Array.from(trackCounts.entries())
    .map(([track, users]) => ({ track, users }))
    .sort((a, b) => b.users - a.users);

  const aiByAction: AiActionBreakdownItem[] = Array.from(aiByActionMap.entries())
    .map(([action, a]) => ({
      action,
      calls: a.calls,
      errors: a.errors,
      avgLatencyMs: a.calls > 0 ? Math.round(a.latencySum / a.calls) : 0,
      estimatedCostUsd: Math.round(a.costUsd * 10_000) / 10_000,
    }))
    .sort((a, b) => b.calls - a.calls);

  const dau = dauSet.size;
  const wau = wauSet.size;
  const mau = mauSet.size;

  const response: AdminOverviewResponse = {
    range,
    platform,
    generatedAt: new Date().toISOString(),
    kpis: {
      totalUsers,
      newUsers,
      newUsersDelta: range === "all" ? null : percentDelta(newUsers, prevNewUsers),
      legacyUsers,
      dau,
      wau,
      mau,
      stickinessPct: mau > 0 ? Math.round((dau / mau) * 1000) / 10 : 0,
      totalActiveSeconds,
      totalActiveSecondsDelta:
        range === "all" ? null : percentDelta(totalActiveSeconds, prevActiveSeconds),
      avgMinutesPerActiveUser:
        rangeActiveUsers.size > 0
          ? Math.round((totalActiveSeconds / 60 / rangeActiveUsers.size) * 10) / 10
          : 0,
      totalSessions,
      avgAccuracyPct:
        rangeAnswered > 0 ? Math.round((rangeCorrect / rangeAnswered) * 1000) / 10 : 0,
      totalWordsMastered: Number(snap.wordsMasteredTotal ?? 0),
      aiCalls,
      aiErrors,
      aiErrorRatePct: aiCalls > 0 ? Math.round((aiErrors / aiCalls) * 1000) / 10 : 0,
      aiEstimatedCostUsd: Math.round(aiEstimatedCostUsd * 10_000) / 10_000,
      guestTrialCalls,
      onboardingRatePct:
        totalUsers > 0 ? Math.round((onboardedUsers / totalUsers) * 1000) / 10 : 0,
      firstLessonRatePct:
        totalUsers > 0 ? Math.round((firstSessionUsers.size / totalUsers) * 1000) / 10 : 0,
    },
    dailySeries,
    funnel: {
      registered: totalUsers,
      onboarded: onboardedUsers,
      firstSession: firstSessionUsers.size,
      active3Days,
      streak7Plus,
    },
    modeBreakdown,
    platformBreakdown,
    trackBreakdown,
    aiByAction,
    topMissedWords,
  };

  return jsonResponse(response, 200);
}

export const Route = createFileRoute("/api/admin/overview")({
  server: {
    handlers: {
      GET: ({ request }) => handle(request),
    },
  },
});
