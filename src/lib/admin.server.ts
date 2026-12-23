import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import {
  saigonDateString,
  saigonDayStartIso,
  type AdminRole,
  type AdminSetupIssue,
  type Platform,
  type UserStatus,
} from "./admin-metrics";

/**
 * Server-only admin Supabase helpers.
 * NEVER import this file at the top level of client components or route files;
 * always load dynamically inside `server.handlers`:
 *   const { callAdminRpc } = await import("@/lib/admin.server");
 *
 * Works BOTH with `SUPABASE_SERVICE_ROLE_KEY` (optional) AND zero-config via
 * caller JWT + authorized `SECURITY DEFINER` Admin RPCs in `public`.
 */

const env = (k: string) => (typeof process !== "undefined" ? process.env[k] : undefined);

function isNewSupabaseApiKey(value: string): boolean {
  return value.startsWith("sb_publishable_") || value.startsWith("sb_secret_");
}

function createServiceFetch(serviceKey: string): typeof fetch {
  return (input, init) => {
    const headers = new Headers(
      typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
    );
    if (init?.headers) {
      new Headers(init.headers).forEach((value, key) => headers.set(key, value));
    }
    if (isNewSupabaseApiKey(serviceKey) && headers.get("Authorization") === `Bearer ${serviceKey}`) {
      headers.delete("Authorization");
    }
    headers.set("apikey", serviceKey);
    return fetch(input, { ...init, headers });
  };
}

function createBearerFetch(publishableKey: string, bearerToken: string): typeof fetch {
  return (input, init) => {
    const headers = new Headers(
      typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
    );
    if (init?.headers) {
      new Headers(init.headers).forEach((value, key) => headers.set(key, value));
    }
    headers.set("apikey", publishableKey);
    headers.set("Authorization", `Bearer ${bearerToken}`);
    return fetch(input, { ...init, headers });
  };
}

let cachedClient: SupabaseClient | null = null;
let cachedKey = "";

export function getAdminSupabase():
  | { client: SupabaseClient; error: null }
  | { client: null; error: AdminSetupIssue } {
  const url = (env("SUPABASE_URL") ?? env("VITE_SUPABASE_URL"))?.replace(/\/+$/, "");
  const serviceKey = env("SUPABASE_SERVICE_ROLE_KEY") ?? env("SUPABASE_SECRET_KEY");
  if (!url || !serviceKey) {
    return { client: null, error: "MISSING_ENV" };
  }
  const cacheSig = `${url}:${serviceKey.slice(0, 12)}:${serviceKey.length}`;
  if (!cachedClient || cachedKey !== cacheSig) {
    cachedClient = createClient(url, serviceKey, {
      global: { fetch: createServiceFetch(serviceKey) },
      auth: {
        storage: undefined,
        persistSession: false,
        autoRefreshToken: false,
      },
    });
    cachedKey = cacheSig;
  }
  return { client: cachedClient, error: null };
}

export function extractBearerToken(request: Request): string | null {
  const auth = request.headers.get("authorization") ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (token.split(".").length !== 3) return null;
  return token;
}

export function getBearerSupabase(
  bearerToken: string,
): { client: SupabaseClient; error: null } | { client: null; error: AdminSetupIssue } {
  const url = (env("SUPABASE_URL") ?? env("VITE_SUPABASE_URL"))?.replace(/\/+$/, "");
  const publishableKey =
    env("SUPABASE_PUBLISHABLE_KEY") ?? env("VITE_SUPABASE_PUBLISHABLE_KEY");
  if (!url || !publishableKey) {
    return { client: null, error: "MISSING_ENV" };
  }
  const client = createClient(url, publishableKey, {
    global: { fetch: createBearerFetch(publishableKey, bearerToken) },
    auth: {
      storage: undefined,
      persistSession: false,
      autoRefreshToken: false,
    },
  });
  return { client, error: null };
}

export function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    (typeof error.message === "string" &&
      (error.message.includes("does not exist") ||
        error.message.includes("Could not find the table")))
  );
}

export function isMissingFunctionError(
  error: { code?: string; message?: string } | null,
): boolean {
  if (!error) return false;
  return (
    error.code === "PGRST202" ||
    error.code === "42883" ||
    (typeof error.message === "string" && error.message.includes("Could not find the function"))
  );
}

export function isMissingColumnError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === "42703" ||
    error.code === "PGRST204" ||
    (typeof error.message === "string" &&
      error.message.includes("column") &&
      error.message.includes("does not exist"))
  );
}

export type AdminRpcResult<T> =
  | { ok: true; data: T }
  | {
      ok: false;
      status: 400 | 401 | 403 | 503;
      error: string;
      setupIssue?: AdminSetupIssue | undefined;
    };

/**
 * Call an authorized Postgres Admin RPC using the caller's own Supabase JWT.
 * Authorization is enforced inside the Postgres function against `public.user_roles`.
 */
export async function callAdminRpc<T>(
  request: Request,
  fnName: string,
  params?: Record<string, unknown>,
): Promise<AdminRpcResult<T>> {
  const token = extractBearerToken(request);
  if (!token) {
    return { ok: false, status: 401, error: "Bạn cần đăng nhập để truy cập trang quản trị." };
  }
  const sb = getBearerSupabase(token);
  if (!sb.client) {
    return {
      ok: false,
      status: 503,
      error: "Thiếu biến môi trường VITE_SUPABASE_URL hoặc VITE_SUPABASE_PUBLISHABLE_KEY.",
      setupIssue: sb.error,
    };
  }
  const { data, error } = await sb.client.rpc(fnName, params ?? {});
  if (error) {
    if (error.code === "28000" || error.code === "PGRST301") {
      return { ok: false, status: 401, error: "Phiên đăng nhập hết hạn. Hãy đăng nhập lại." };
    }
    if (error.code === "42501") {
      return { ok: false, status: 403, error: "Bạn không có quyền thực hiện thao tác quản trị này." };
    }
    if (error.code === "22023") {
      return { ok: false, status: 400, error: error.message || "Dữ liệu không hợp lệ." };
    }
    if (isMissingFunctionError(error) || isMissingTableError(error)) {
      return {
        ok: false,
        status: 503,
        error: "Chưa khởi tạo RPC/bảng quản trị. Hãy chạy database/admin-analytics.sql trên Supabase.",
        setupIssue: "MISSING_SCHEMA",
      };
    }
    return { ok: false, status: 503, error: error.message || "Không tải được dữ liệu quản trị." };
  }
  return { ok: true, data: data as T };
}

export async function hashIp(ip: string): Promise<string> {
  const bytes = new TextEncoder().encode(ip || "anon");
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .slice(0, 8)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export interface AiUsageLogEntry {
  userId: string | null;
  ipHash?: string | null;
  action: string;
  model: string;
  promptTokens?: number;
  outputTokens?: number;
  latencyMs: number;
  statusCode: number;
  platform?: Platform;
}

/**
 * Fire-and-forget AI usage logger.
 * Uses service-role client when available (supports guest logs with ip_hash),
 * otherwise falls back to `log_ai_usage_auth` via caller JWT for signed-in users.
 */
export async function logAiUsage(entry: AiUsageLogEntry, bearerToken?: string | null): Promise<void> {
  try {
    const adminSb = getAdminSupabase();
    if (adminSb.client) {
      await adminSb.client.from("ai_usage_logs").insert({
        user_id: entry.userId,
        ip_hash: entry.ipHash ?? null,
        action: entry.action.slice(0, 40),
        model: entry.model.slice(0, 80),
        prompt_tokens: Math.max(0, Math.round(entry.promptTokens ?? 0)),
        output_tokens: Math.max(0, Math.round(entry.outputTokens ?? 0)),
        latency_ms: Math.max(0, Math.round(entry.latencyMs)),
        status_code: entry.statusCode,
        platform: entry.platform ?? "web",
      });
      return;
    }
    if (bearerToken && entry.userId) {
      const sb = getBearerSupabase(bearerToken);
      if (!sb.client) return;
      await sb.client.rpc("log_ai_usage_auth", {
        p_action: entry.action.slice(0, 40),
        p_model: entry.model.slice(0, 80),
        p_prompt_tokens: Math.max(0, Math.round(entry.promptTokens ?? 0)),
        p_output_tokens: Math.max(0, Math.round(entry.outputTokens ?? 0)),
        p_latency_ms: Math.max(0, Math.round(entry.latencyMs)),
        p_status_code: entry.statusCode,
        p_platform: entry.platform ?? "web",
      });
    }
  } catch {
    /* never break user-facing AI calls */
  }
}

/** Fail-open access check against user_roles (suspended status & per-user daily AI limit). */
export async function checkUserAiAccess(
  userId: string,
  bearerToken?: string | null,
): Promise<{ allowed: true } | { allowed: false; status: 403 | 429; message: string }> {
  try {
    const adminSb = getAdminSupabase();
    const client =
      adminSb.client ?? (bearerToken ? getBearerSupabase(bearerToken).client : null);
    if (!client) return { allowed: true };

    const { data: roleRow, error } = await client
      .from("user_roles")
      .select("status, ai_daily_limit")
      .eq("user_id", userId)
      .maybeSingle();

    if (error || !roleRow) return { allowed: true };

    if ((roleRow.status as UserStatus) === "suspended") {
      return {
        allowed: false,
        status: 403,
        message: "Tài khoản của bạn đang bị tạm khóa sử dụng trợ lý AI.",
      };
    }

    const limit = roleRow.ai_daily_limit as number | null;
    if (limit !== null && limit !== undefined && adminSb.client) {
      if (limit <= 0) {
        return {
          allowed: false,
          status: 429,
          message: "Tài khoản của bạn hiện không có lượt gọi AI trong ngày.",
        };
      }
      const todayIso = saigonDayStartIso(saigonDateString());
      const { count, error: cErr } = await adminSb.client
        .from("ai_usage_logs")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .gte("created_at", todayIso);
      if (!cErr && typeof count === "number" && count >= limit) {
        return {
          allowed: false,
          status: 429,
          message: `Bạn đã đạt giới hạn ${limit} lượt dùng Sona AI hôm nay.`,
        };
      }
    } else if (limit !== null && limit !== undefined && limit <= 0) {
      return {
        allowed: false,
        status: 429,
        message: "Tài khoản của bạn hiện không có lượt gọi AI trong ngày.",
      };
    }

    return { allowed: true };
  } catch {
    return { allowed: true };
  }
}

export interface SnapshotUserRow {
  id: string;
  display_name: string;
  username: string;
  email: string;
  xp: number;
  level: number;
  streak: number;
  best_streak: number;
  last_study_date: string | null;
  total_correct: number;
  total_answered: number;
  created_at: string;
  last_active_at: string | null;
  last_sign_in_at: string | null;
  prefs: {
    onboarded?: boolean;
    goal?: string;
    level?: string;
    track?: string;
    dailyXp?: number;
  };
  role: AdminRole;
  status: UserStatus;
  ai_daily_limit: number | null;
  note: string;
}

export interface SnapshotActivityRow {
  user_id: string;
  activity_date: string;
  platform: string;
  active_seconds: number;
  last_seen_at: string;
}

export interface SnapshotSessionRow {
  user_id: string;
  mode: string;
  correct: number;
  total: number;
  duration_seconds: number;
  platform: string;
  created_at: string;
}

export interface SnapshotAiLogRow {
  user_id: string | null;
  action: string;
  model: string;
  prompt_tokens: number;
  output_tokens: number;
  latency_ms: number;
  status_code: number;
  platform: string;
  created_at: string;
}

export interface AdminSnapshotPayload {
  users: SnapshotUserRow[];
  activity: SnapshotActivityRow[];
  sessions: SnapshotSessionRow[];
  aiLogs: SnapshotAiLogRow[];
  wordsMasteredTotal: number;
  topMissedWords: { word_id: string; wrong_count: number; correct_count: number }[];
}

export function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

export function extractPlatform(request: Request): Platform {
  const raw = (request.headers.get("x-sonevo-platform") ?? "").toLowerCase().trim();
  if (raw === "ios" || raw === "android" || raw === "web") return raw;
  return "web";
}
