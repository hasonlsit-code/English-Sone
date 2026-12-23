import { createFileRoute } from "@tanstack/react-router";

import {
  saigonDateString,
  saigonDayStartIso,
  shiftDateString,
  type AdminUserFilter,
  type AdminUserListItem,
  type AdminUserSort,
  type AdminUsersResponse,
} from "@/lib/admin-metrics";
import type { AdminSnapshotPayload } from "@/lib/admin.server";

const VALID_FILTERS = new Set<AdminUserFilter>([
  "all",
  "active7d",
  "new7d",
  "at_risk",
  "suspended",
  "legacy",
  "admins",
]);
const VALID_SORTS = new Set<AdminUserSort>([
  "last_active",
  "active_time",
  "xp",
  "created_at",
  "ai_calls",
]);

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
  const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
  const rawFilter = url.searchParams.get("filter") ?? "all";
  const filter: AdminUserFilter = VALID_FILTERS.has(rawFilter as AdminUserFilter)
    ? (rawFilter as AdminUserFilter)
    : "all";
  const rawSort = url.searchParams.get("sort") ?? "last_active";
  const sort: AdminUserSort = VALID_SORTS.has(rawSort as AdminUserSort)
    ? (rawSort as AdminUserSort)
    : "last_active";
  const page = Math.max(1, Number.parseInt(url.searchParams.get("page") ?? "1", 10) || 1);
  const pageSize = Math.max(
    1,
    Math.min(100, Number.parseInt(url.searchParams.get("pageSize") ?? "25", 10) || 25),
  );

  const snap = rpc.data;
  const today = saigonDateString();
  const yesterday = shiftDateString(today, -1);
  const d7Start = shiftDateString(today, -6);
  const d30Iso = saigonDayStartIso(shiftDateString(today, -29));

  const activityTotal = new Map<string, number>();
  const activity7d = new Map<string, number>();
  const activityLastSeen = new Map<string, string>();
  for (const a of snap.activity) {
    activityTotal.set(a.user_id, (activityTotal.get(a.user_id) ?? 0) + (a.active_seconds ?? 0));
    if (a.activity_date >= d7Start) {
      activity7d.set(a.user_id, (activity7d.get(a.user_id) ?? 0) + (a.active_seconds ?? 0));
    }
    const prev = activityLastSeen.get(a.user_id);
    if (!prev || a.last_seen_at > prev) activityLastSeen.set(a.user_id, a.last_seen_at);
  }

  const sessionCountMap = new Map<string, number>();
  const sessionLastAtMap = new Map<string, string>();
  for (const s of snap.sessions) {
    sessionCountMap.set(s.user_id, (sessionCountMap.get(s.user_id) ?? 0) + 1);
    const prev = sessionLastAtMap.get(s.user_id);
    if (!prev || s.created_at > prev) sessionLastAtMap.set(s.user_id, s.created_at);
  }

  const aiCount30d = new Map<string, number>();
  for (const row of snap.aiLogs) {
    if (!row.user_id || row.created_at < d30Iso) continue;
    aiCount30d.set(row.user_id, (aiCount30d.get(row.user_id) ?? 0) + 1);
  }

  const itemsAll: AdminUserListItem[] = snap.users.map((p) => {
    const email = p.email ?? "";
    const activeStreak = p.last_study_date && p.last_study_date >= yesterday ? p.streak : 0;
    const candidates = [
      p.last_active_at ?? null,
      activityLastSeen.get(p.id) ?? null,
      sessionLastAtMap.get(p.id) ?? null,
      p.last_sign_in_at ?? null,
    ].filter((v): v is string => Boolean(v));
    candidates.sort();
    const lastActiveAt = candidates.at(-1) ?? null;

    return {
      id: p.id,
      displayName: p.display_name,
      username: p.username,
      email,
      isLegacy: email.toLowerCase().endsWith("@hocta3000.app"),
      role: p.role ?? "user",
      status: p.status ?? "active",
      aiDailyLimit: p.ai_daily_limit ?? null,
      track: p.prefs?.track ?? null,
      goal: p.prefs?.goal ?? null,
      selfLevel: p.prefs?.level ?? null,
      onboarded: Boolean(p.prefs?.onboarded),
      xp: p.xp ?? 0,
      level: p.level ?? 1,
      streak: activeStreak,
      bestStreak: p.best_streak ?? 0,
      accuracyPct:
        p.total_answered > 0 ? Math.round((p.total_correct / p.total_answered) * 100) : 0,
      totalSessions: sessionCountMap.get(p.id) ?? 0,
      totalActiveSeconds: activityTotal.get(p.id) ?? 0,
      activeSeconds7d: activity7d.get(p.id) ?? 0,
      aiCalls30d: aiCount30d.get(p.id) ?? 0,
      lastStudyDate: p.last_study_date,
      lastActiveAt,
      createdAt: p.created_at,
    };
  });

  // Tab counters: learner tabs exclude pure `admin` accounts; `admins` tab lists Admin/Analyst
  const counts = {
    all: 0,
    active7d: 0,
    new7d: 0,
    atRisk: 0,
    suspended: 0,
    legacy: 0,
    admins: 0,
  };
  for (const u of itemsAll) {
    if (u.role === "admin" || u.role === "analyst") counts.admins++;
    if (u.role === "admin") continue;
    counts.all++;
    const lastActiveDate = u.lastActiveAt ? saigonDateString(new Date(u.lastActiveAt)) : null;
    if (
      (lastActiveDate && lastActiveDate >= d7Start) ||
      (u.lastStudyDate && u.lastStudyDate >= d7Start)
    ) {
      counts.active7d++;
    }
    if (saigonDateString(new Date(u.createdAt)) >= d7Start) counts.new7d++;
    if (u.streak >= 2 && u.lastStudyDate === yesterday) counts.atRisk++;
    if (u.status === "suspended") counts.suspended++;
    if (u.isLegacy) counts.legacy++;
  }

  let filtered = itemsAll.filter((u) => {
    if (q) {
      const hay = `${u.displayName} ${u.username} ${u.email}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (filter === "admins") return u.role === "admin" || u.role === "analyst";
    // When searching across all users, allow finding admins; otherwise exclude pure admins from learner list
    if (!q && u.role === "admin") return false;
    if (filter === "active7d") {
      const d = u.lastActiveAt ? saigonDateString(new Date(u.lastActiveAt)) : null;
      return Boolean((d && d >= d7Start) || (u.lastStudyDate && u.lastStudyDate >= d7Start));
    }
    if (filter === "new7d") return saigonDateString(new Date(u.createdAt)) >= d7Start;
    if (filter === "at_risk") return u.streak >= 2 && u.lastStudyDate === yesterday;
    if (filter === "suspended") return u.status === "suspended";
    if (filter === "legacy") return u.isLegacy;
    return true;
  });

  filtered = filtered.sort((a, b) => {
    switch (sort) {
      case "active_time":
        return b.totalActiveSeconds - a.totalActiveSeconds || b.xp - a.xp;
      case "xp":
        return b.xp - a.xp;
      case "created_at":
        return b.createdAt.localeCompare(a.createdAt);
      case "ai_calls":
        return b.aiCalls30d - a.aiCalls30d || b.xp - a.xp;
      case "last_active":
      default:
        return (b.lastActiveAt ?? "").localeCompare(a.lastActiveAt ?? "");
    }
  });

  const total = filtered.length;
  const start = (page - 1) * pageSize;
  const items = filtered.slice(start, start + pageSize);

  const response: AdminUsersResponse = { items, total, page, pageSize, counts };
  return jsonResponse(response, 200);
}

export const Route = createFileRoute("/api/admin/users")({
  server: {
    handlers: {
      GET: ({ request }) => handle(request),
    },
  },
});
