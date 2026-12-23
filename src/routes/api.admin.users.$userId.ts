import { createFileRoute } from "@tanstack/react-router";

import {
  estimateAiCostUsd,
  saigonDateString,
  shiftDateString,
  type AdminUserDetailResponse,
} from "@/lib/admin-metrics";
import type { SnapshotUserRow } from "@/lib/admin.server";

interface DetailRpcPayload {
  user: SnapshotUserRow;
  activity: { activity_date: string; active_seconds: number; last_seen_at: string }[];
  totalSessions: number;
  recentSessions: {
    id: string;
    mode: string;
    label: string;
    correct: number;
    total: number;
    xp: number;
    duration_seconds: number;
    platform: string;
    created_at: string;
  }[];
  aiLogs: {
    id: string;
    action: string;
    model: string;
    prompt_tokens: number;
    output_tokens: number;
    latency_ms: number;
    status_code: number;
    platform: string;
    created_at: string;
  }[];
  grammarLessonIds: string[];
  wordsMastered: number;
}

async function handleGet(request: Request, userId: string): Promise<Response> {
  const { callAdminRpc, jsonResponse } = await import("@/lib/admin.server");

  const rpc = await callAdminRpc<DetailRpcPayload | null>(request, "admin_get_user_detail", {
    p_user_id: userId,
  });
  if (!rpc.ok) {
    return jsonResponse(
      { error: rpc.error, ...(rpc.setupIssue ? { setupIssue: rpc.setupIssue } : {}) },
      rpc.status,
    );
  }
  if (!rpc.data) {
    return jsonResponse({ error: "Không tìm thấy người dùng." }, 404);
  }

  const d = rpc.data;
  const u = d.user;
  const today = saigonDateString();
  const yesterday = shiftDateString(today, -1);
  const d7Start = shiftDateString(today, -6);
  const d14Start = shiftDateString(today, -13);
  const d30Iso = `${shiftDateString(today, -29)}T00:00:00+07:00`;

  let totalActiveSeconds = 0;
  let activeSeconds7d = 0;
  let lastSeenAt: string | null = null;
  const dailyMap = new Map<string, { seconds: number; sessions: number }>();

  for (const a of d.activity) {
    const sec = a.active_seconds ?? 0;
    totalActiveSeconds += sec;
    if (a.activity_date >= d7Start) activeSeconds7d += sec;
    if (!lastSeenAt || a.last_seen_at > lastSeenAt) lastSeenAt = a.last_seen_at;
    if (a.activity_date >= d14Start) {
      const cur = dailyMap.get(a.activity_date) ?? { seconds: 0, sessions: 0 };
      cur.seconds += sec;
      dailyMap.set(a.activity_date, cur);
    }
  }

  for (const s of d.recentSessions) {
    const day = saigonDateString(new Date(s.created_at));
    if (day >= d14Start) {
      const cur = dailyMap.get(day) ?? { seconds: 0, sessions: 0 };
      cur.sessions++;
      dailyMap.set(day, cur);
    }
  }

  const dailyActivity14d: { date: string; activeMinutes: number; sessions: number }[] = [];
  for (let i = 0; i < 14; i++) {
    const date = shiftDateString(d14Start, i);
    const cur = dailyMap.get(date);
    dailyActivity14d.push({
      date,
      activeMinutes: Math.round(((cur?.seconds ?? 0) / 60) * 10) / 10,
      sessions: cur?.sessions ?? 0,
    });
  }

  let grammarCompleted = 0;
  let convCompleted = 0;
  for (const id of d.grammarLessonIds) {
    if (String(id).startsWith("conv:")) convCompleted++;
    else grammarCompleted++;
  }

  let aiCalls30d = 0;
  let totalAiCost = 0;
  for (const row of d.aiLogs) {
    if (row.created_at >= d30Iso) aiCalls30d++;
    totalAiCost += estimateAiCostUsd(row.model, row.prompt_tokens ?? 0, row.output_tokens ?? 0);
  }

  const activeStreak = u.last_study_date && u.last_study_date >= yesterday ? u.streak : 0;
  const candidates = [
    u.last_active_at ?? null,
    lastSeenAt,
    d.recentSessions[0]?.created_at ?? null,
    u.last_sign_in_at ?? null,
  ].filter((v): v is string => Boolean(v));
  candidates.sort();

  const detail: AdminUserDetailResponse = {
    user: {
      id: u.id,
      displayName: u.display_name,
      username: u.username,
      email: u.email,
      isLegacy: u.email.toLowerCase().endsWith("@hocta3000.app"),
      role: u.role,
      status: u.status,
      aiDailyLimit: u.ai_daily_limit,
      note: u.note ?? "",
      track: u.prefs?.track ?? null,
      goal: u.prefs?.goal ?? null,
      selfLevel: u.prefs?.level ?? null,
      onboarded: Boolean(u.prefs?.onboarded),
      dailyXpGoal: u.prefs?.dailyXp ?? null,
      xp: u.xp ?? 0,
      level: u.level ?? 1,
      streak: activeStreak,
      bestStreak: u.best_streak ?? 0,
      accuracyPct:
        u.total_answered > 0 ? Math.round((u.total_correct / u.total_answered) * 100) : 0,
      totalSessions: Number(d.totalSessions ?? 0),
      totalActiveSeconds,
      activeSeconds7d,
      aiCalls30d,
      lastStudyDate: u.last_study_date,
      lastActiveAt: candidates.at(-1) ?? null,
      lastSignInAt: u.last_sign_in_at ?? null,
      createdAt: u.created_at,
      wordsMastered: Number(d.wordsMastered ?? 0),
      totalCorrect: u.total_correct ?? 0,
      totalAnswered: u.total_answered ?? 0,
      grammarCompleted,
      convCompleted,
      totalAiCalls: d.aiLogs.length,
      totalAiEstimatedCostUsd: Math.round(totalAiCost * 10_000) / 10_000,
    },
    dailyActivity14d,
    recentSessions: d.recentSessions.map((s) => ({
      id: s.id,
      mode: s.mode,
      label: s.label,
      correct: s.correct,
      total: s.total,
      xp: s.xp,
      durationSeconds: s.duration_seconds ?? 0,
      platform: s.platform ?? "web",
      createdAt: s.created_at,
    })),
    recentAiLogs: d.aiLogs.slice(0, 20).map((r) => ({
      id: r.id,
      action: r.action,
      model: r.model,
      promptTokens: r.prompt_tokens ?? 0,
      outputTokens: r.output_tokens ?? 0,
      latencyMs: r.latency_ms ?? 0,
      statusCode: r.status_code ?? 200,
      platform: r.platform ?? "web",
      createdAt: r.created_at,
    })),
  };

  return jsonResponse(detail, 200);
}

async function handlePatch(request: Request, userId: string): Promise<Response> {
  const { callAdminRpc, jsonResponse } = await import("@/lib/admin.server");

  let body: Record<string, unknown>;
  try {
    const raw = await request.json();
    if (!raw || typeof raw !== "object") {
      return jsonResponse({ error: "Dữ liệu không hợp lệ." }, 400);
    }
    body = raw as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: "Dữ liệu không hợp lệ." }, 400);
  }

  const hasAiLimit = "ai_daily_limit" in body;
  const rawLimit = body["ai_daily_limit"];
  const aiLimit =
    rawLimit === null || rawLimit === "" || rawLimit === undefined
      ? null
      : Number.parseInt(String(rawLimit), 10);

  if (hasAiLimit && rawLimit !== null && rawLimit !== "" && !Number.isInteger(aiLimit)) {
    return jsonResponse({ error: "Giới hạn AI/ngày phải để trống hoặc là số nguyên." }, 400);
  }

  const rpc = await callAdminRpc<Record<string, unknown>>(request, "admin_update_user", {
    p_target_user_id: userId,
    p_role: typeof body["role"] === "string" ? body["role"] : null,
    p_status: typeof body["status"] === "string" ? body["status"] : null,
    p_ai_daily_limit: aiLimit,
    p_set_ai_limit: hasAiLimit,
    p_note: typeof body["note"] === "string" ? body["note"] : null,
  });

  if (!rpc.ok) {
    return jsonResponse(
      { error: rpc.error, ...(rpc.setupIssue ? { setupIssue: rpc.setupIssue } : {}) },
      rpc.status,
    );
  }

  return jsonResponse(rpc.data, 200);
}

export const Route = createFileRoute("/api/admin/users/$userId")({
  server: {
    handlers: {
      GET: ({ request, params }) => handleGet(request, params.userId),
      PATCH: ({ request, params }) => handlePatch(request, params.userId),
    },
  },
});
