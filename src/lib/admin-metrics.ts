export type AdminRole = "user" | "analyst" | "admin";
export type UserStatus = "active" | "suspended";
export type AdminRange = "today" | "7d" | "30d" | "90d" | "all";
export type Platform = "web" | "ios" | "android";
export type PlatformFilter = "all" | Platform;
export type AdminSetupIssue = "MISSING_ENV" | "MISSING_SCHEMA";

export interface AdminMeResponse {
  isAdmin: boolean;
  role: AdminRole;
  status: UserStatus;
  setupIssue?: AdminSetupIssue | undefined;
}

export interface DailySeriesPoint {
  date: string;
  newUsers: number;
  activeUsers: number;
  activeMinutes: number;
  sessions: number;
  aiCalls: number;
}

export interface ModeBreakdownItem {
  mode: string;
  sessions: number;
  avgAccuracy: number;
  totalMinutes: number;
}

export interface PlatformBreakdownItem {
  platform: Platform;
  users: number;
  activeMinutes: number;
}

export interface TrackBreakdownItem {
  track: string;
  users: number;
}

export interface AiActionBreakdownItem {
  action: string;
  calls: number;
  errors: number;
  avgLatencyMs: number;
  estimatedCostUsd: number;
}

export interface MissedWordItem {
  wordId: string;
  wrongCount: number;
  correctCount: number;
  wrongRatePct: number;
}

export interface AdminOverviewResponse {
  range: AdminRange;
  platform: PlatformFilter;
  generatedAt: string;
  kpis: {
    totalUsers: number;
    newUsers: number;
    newUsersDelta: number | null;
    legacyUsers: number;
    dau: number;
    wau: number;
    mau: number;
    stickinessPct: number;
    totalActiveSeconds: number;
    totalActiveSecondsDelta: number | null;
    avgMinutesPerActiveUser: number;
    totalSessions: number;
    avgAccuracyPct: number;
    totalWordsMastered: number;
    aiCalls: number;
    aiErrors: number;
    aiErrorRatePct: number;
    aiEstimatedCostUsd: number;
    guestTrialCalls: number;
    onboardingRatePct: number;
    firstLessonRatePct: number;
  };
  dailySeries: DailySeriesPoint[];
  funnel: {
    registered: number;
    onboarded: number;
    firstSession: number;
    active3Days: number;
    streak7Plus: number;
  };
  modeBreakdown: ModeBreakdownItem[];
  platformBreakdown: PlatformBreakdownItem[];
  trackBreakdown: TrackBreakdownItem[];
  aiByAction: AiActionBreakdownItem[];
  topMissedWords: MissedWordItem[];
}

export type AdminUserFilter =
  | "all"
  | "active7d"
  | "new7d"
  | "at_risk"
  | "suspended"
  | "legacy"
  | "admins";

export type AdminUserSort = "last_active" | "active_time" | "xp" | "created_at" | "ai_calls";

export interface AdminUserListItem {
  id: string;
  displayName: string;
  username: string;
  email: string;
  isLegacy: boolean;
  role: AdminRole;
  status: UserStatus;
  aiDailyLimit: number | null;
  track: string | null;
  goal: string | null;
  selfLevel: string | null;
  onboarded: boolean;
  xp: number;
  level: number;
  streak: number;
  bestStreak: number;
  accuracyPct: number;
  totalSessions: number;
  totalActiveSeconds: number;
  activeSeconds7d: number;
  aiCalls30d: number;
  lastStudyDate: string | null;
  lastActiveAt: string | null;
  createdAt: string;
}

export interface AdminUsersResponse {
  items: AdminUserListItem[];
  total: number;
  page: number;
  pageSize: number;
  counts: {
    all: number;
    active7d: number;
    new7d: number;
    atRisk: number;
    suspended: number;
    legacy: number;
    admins: number;
  };
}

export interface AdminUserDetailResponse {
  user: AdminUserListItem & {
    note: string;
    lastSignInAt: string | null;
    dailyXpGoal: number | null;
    wordsMastered: number;
    totalCorrect: number;
    totalAnswered: number;
    grammarCompleted: number;
    convCompleted: number;
    totalAiCalls: number;
    totalAiEstimatedCostUsd: number;
  };
  dailyActivity14d: { date: string; activeMinutes: number; sessions: number }[];
  recentSessions: {
    id: string;
    mode: string;
    label: string;
    correct: number;
    total: number;
    xp: number;
    durationSeconds: number;
    platform: string;
    createdAt: string;
  }[];
  recentAiLogs: {
    id: string;
    action: string;
    model: string;
    promptTokens: number;
    outputTokens: number;
    latencyMs: number;
    statusCode: number;
    platform: string;
    createdAt: string;
  }[];
}

export interface AdminUserPatchInput {
  role?: AdminRole | undefined;
  status?: UserStatus | undefined;
  ai_daily_limit?: number | null | undefined;
  note?: string | undefined;
}

const SAIGON_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 86_400_000;

/** YYYY-MM-DD in Asia/Ho_Chi_Minh (UTC+7, no DST). */
export function saigonDateString(date: Date = new Date()): string {
  const shifted = new Date(date.getTime() + SAIGON_OFFSET_MS);
  return shifted.toISOString().slice(0, 10);
}

/** Add/subtract calendar days from a YYYY-MM-DD string. */
export function shiftDateString(dateStr: string, deltaDays: number): string {
  const [y = 2026, m = 1, d = 1] = dateStr.split("-").map(Number);
  const utc = Date.UTC(y, m - 1, d + deltaDays);
  return new Date(utc).toISOString().slice(0, 10);
}

/** Start of a Saigon calendar day as ISO UTC string. */
export function saigonDayStartIso(dateStr: string): string {
  return `${dateStr}T00:00:00+07:00`;
}

/** End (exclusive) of a Saigon calendar day as ISO UTC string. */
export function saigonDayEndExclusiveIso(dateStr: string): string {
  return `${shiftDateString(dateStr, 1)}T00:00:00+07:00`;
}

export interface RangeWindow {
  today: string;
  startDate: string | null;
  prevStartDate: string | null;
  prevEndDate: string | null;
  days: number | null;
}

export function getRangeWindow(range: AdminRange, now: Date = new Date()): RangeWindow {
  const today = saigonDateString(now);
  if (range === "all") {
    return { today, startDate: null, prevStartDate: null, prevEndDate: null, days: null };
  }
  const days = range === "today" ? 1 : range === "7d" ? 7 : range === "30d" ? 30 : 90;
  const startDate = shiftDateString(today, -(days - 1));
  const prevEndDate = shiftDateString(startDate, -1);
  const prevStartDate = shiftDateString(prevEndDate, -(days - 1));
  return { today, startDate, prevStartDate, prevEndDate, days };
}

export function formatDurationVi(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds || 0));
  if (safe === 0) return "0 phút";
  if (safe < 60) return "< 1 phút";
  const totalMinutes = Math.round(safe / 60);
  if (totalMinutes < 60) return `${totalMinutes.toLocaleString("vi-VN")} phút`;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (minutes === 0) return `${hours.toLocaleString("vi-VN")} giờ`;
  return `${hours.toLocaleString("vi-VN")} giờ ${minutes} phút`;
}

/**
 * Conservative USD estimate for Gemini Flash / Flash-Lite token pricing (per 1M tokens).
 * Actual billing depends on the Google AI Studio tier & model revision.
 */
export function estimateAiCostUsd(
  model: string,
  promptTokens: number,
  outputTokens: number,
): number {
  const m = (model || "").toLowerCase();
  const isLite = m.includes("lite");
  const isPro = m.includes("pro");
  const inputRate = isLite ? 0.075 : isPro ? 1.25 : 0.15;
  const outputRate = isLite ? 0.3 : isPro ? 5.0 : 0.6;
  const cost = (Math.max(0, promptTokens) * inputRate + Math.max(0, outputTokens) * outputRate) / 1e6;
  return Math.round(cost * 1_000_000) / 1_000_000;
}

export function percentDelta(current: number, previous: number): number | null {
  if (previous <= 0) return current > 0 ? null : 0;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

export function buildDailySeries(
  startDate: string,
  endDate: string,
  buckets: Map<string, Partial<Omit<DailySeriesPoint, "date">>>,
): DailySeriesPoint[] {
  const result: DailySeriesPoint[] = [];
  const startUtc = Date.parse(`${startDate}T00:00:00Z`);
  const endUtc = Date.parse(`${endDate}T00:00:00Z`);
  if (!Number.isFinite(startUtc) || !Number.isFinite(endUtc) || startUtc > endUtc) return result;
  const spanDays = Math.min(366, Math.round((endUtc - startUtc) / DAY_MS) + 1);
  for (let i = 0; i < spanDays; i++) {
    const date = shiftDateString(startDate, i);
    const b = buckets.get(date);
    result.push({
      date,
      newUsers: b?.newUsers ?? 0,
      activeUsers: b?.activeUsers ?? 0,
      activeMinutes: Math.round((b?.activeMinutes ?? 0) * 10) / 10,
      sessions: b?.sessions ?? 0,
      aiCalls: b?.aiCalls ?? 0,
    });
  }
  return result;
}

const VALID_ROLES = new Set<AdminRole>(["user", "analyst", "admin"]);
const VALID_STATUSES = new Set<UserStatus>(["active", "suspended"]);

export function validateAdminUserPatch(
  actorId: string,
  targetUserId: string,
  body: Record<string, unknown>,
): { ok: true; data: AdminUserPatchInput } | { ok: false; error: string } {
  const data: AdminUserPatchInput = {};
  let hasField = false;

  if ("role" in body && body["role"] !== undefined) {
    const role = body["role"];
    if (typeof role !== "string" || !VALID_ROLES.has(role as AdminRole)) {
      return { ok: false, error: "Vai trò không hợp lệ." };
    }
    if (actorId === targetUserId && role !== "admin") {
      return { ok: false, error: "Bạn không thể tự hạ quyền admin của chính mình." };
    }
    data.role = role as AdminRole;
    hasField = true;
  }

  if ("status" in body && body["status"] !== undefined) {
    const status = body["status"];
    if (typeof status !== "string" || !VALID_STATUSES.has(status as UserStatus)) {
      return { ok: false, error: "Trạng thái tài khoản không hợp lệ." };
    }
    if (actorId === targetUserId && status !== "active") {
      return { ok: false, error: "Bạn không thể tự khóa tài khoản của chính mình." };
    }
    data.status = status as UserStatus;
    hasField = true;
  }

  if ("ai_daily_limit" in body && body["ai_daily_limit"] !== undefined) {
    const rawLimit = body["ai_daily_limit"];
    if (rawLimit === null || rawLimit === "") {
      data.ai_daily_limit = null;
    } else if (
      typeof rawLimit === "number" &&
      Number.isInteger(rawLimit) &&
      rawLimit >= 0 &&
      rawLimit <= 5000
    ) {
      data.ai_daily_limit = rawLimit;
    } else {
      return { ok: false, error: "Giới hạn AI/ngày phải để trống hoặc là số nguyên từ 0 đến 5000." };
    }
    hasField = true;
  }

  if ("note" in body && body["note"] !== undefined) {
    if (typeof body["note"] !== "string" || body["note"].length > 500) {
      return { ok: false, error: "Ghi chú không được vượt quá 500 ký tự." };
    }
    data.note = body["note"].trim();
    hasField = true;
  }

  if (!hasField) {
    return { ok: false, error: "Không có thay đổi nào để lưu." };
  }

  return { ok: true, data };
}

function escapeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/** RFC-4180 CSV with UTF-8 BOM so Microsoft Excel renders Vietnamese characters properly. */
export function toCsv(headers: string[], rows: (string | number | null | undefined)[][]): string {
  const lines = [headers.map(escapeCsvCell).join(",")];
  for (const row of rows) {
    lines.push(row.map(escapeCsvCell).join(","));
  }
  return `\uFEFF${lines.join("\r\n")}`;
}

export const MODE_LABELS_VI: Record<string, string> = {
  conversation: "Bài giao tiếp",
  review: "Ôn tập SRS",
  lesson: "Kho từ vựng",
  practice: "Phòng luyện",
  grammar: "Ngữ pháp",
  voice_call: "Gọi thoại Sona",
  rush: "Sona Rush",
  apply_flashcards: "Flashcard bài học",
  apply_dictation: "Nghe chép chính tả",
  apply_match: "Ghép nhanh",
};

export const AI_ACTION_LABELS_VI: Record<string, string> = {
  chat: "Chat với Sona",
  voice_turn: "Gọi thoại AI",
  evaluate_speaking: "Chấm nói AI",
  transcribe: "Chép lời giọng nói",
  guest_speaking_trial: "Nói thử (khách)",
};
