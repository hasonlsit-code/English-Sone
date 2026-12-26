import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import type {
  AdminMeResponse,
  AdminOverviewResponse,
  AdminRange,
  AdminSetupIssue,
  AdminUserDetailResponse,
  AdminUserFilter,
  AdminUserPatchInput,
  AdminUserSort,
  AdminUsersResponse,
  PlatformFilter,
} from "./admin-metrics";
import type { AdminVisitorsResponse } from "./visitor-report";

export class AdminApiError extends Error {
  status: number;
  setupIssue?: AdminSetupIssue | undefined;
  constructor(message: string, status: number, setupIssue?: AdminSetupIssue) {
    super(message);
    this.name = "AdminApiError";
    this.status = status;
    this.setupIssue = setupIssue;
  }
}

async function adminFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) {
    throw new AdminApiError("Bạn cần đăng nhập.", 401);
  }
  const headers = new Headers(init?.headers);
  headers.set("Authorization", `Bearer ${token}`);
  if (init?.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const res = await fetch(path, { ...init, headers });
  const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    throw new AdminApiError(
      typeof json["error"] === "string" ? json["error"] : "Không tải được dữ liệu quản trị.",
      res.status,
      json["setupIssue"] as AdminSetupIssue | undefined,
    );
  }
  return json as T;
}

export function useAdminMe() {
  const { user, loading } = useAuth();
  return useQuery({
    queryKey: ["admin", "me", user?.id ?? "anon"],
    queryFn: () => adminFetch<AdminMeResponse>("/api/admin/me"),
    enabled: !loading && Boolean(user),
    staleTime: 60_000,
    retry: false,
  });
}

export function useAdminVisitors(range: AdminRange) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["admin", "visitors", range],
    queryFn: () => adminFetch<AdminVisitorsResponse>(`/api/admin/visitors?range=${range}`),
    enabled: Boolean(user),
    staleTime: 30_000,
    placeholderData: keepPreviousData,
    retry: (count, error) => count < 2 && !(error instanceof AdminApiError && error.setupIssue),
  });
}

export function useAdminOverview(range: AdminRange, platform: PlatformFilter, enabled = true) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["admin", "overview", range, platform],
    queryFn: () =>
      adminFetch<AdminOverviewResponse>(
        `/api/admin/overview?range=${encodeURIComponent(range)}&platform=${encodeURIComponent(platform)}`,
      ),
    enabled: enabled && Boolean(user),
    staleTime: 30_000,
  });
}

export interface AdminUsersQueryParams {
  q: string;
  filter: AdminUserFilter;
  sort: AdminUserSort;
  page: number;
  pageSize: number;
}

export function useAdminUsers(params: AdminUsersQueryParams, enabled = true) {
  const { user } = useAuth();
  const search = new URLSearchParams({
    q: params.q,
    filter: params.filter,
    sort: params.sort,
    page: String(params.page),
    pageSize: String(params.pageSize),
  });
  return useQuery({
    queryKey: ["admin", "users", params],
    queryFn: () => adminFetch<AdminUsersResponse>(`/api/admin/users?${search.toString()}`),
    enabled: enabled && Boolean(user),
    staleTime: 15_000,
    placeholderData: (prev) => prev,
  });
}

export function useAdminUserDetail(userId: string | null) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["admin", "user-detail", userId],
    queryFn: () => adminFetch<AdminUserDetailResponse>(`/api/admin/users/${encodeURIComponent(userId!)}`),
    enabled: Boolean(user) && Boolean(userId),
    staleTime: 10_000,
  });
}

export function useUpdateAdminUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, patch }: { userId: string; patch: AdminUserPatchInput }) =>
      adminFetch<{ ok: true }>(`/api/admin/users/${encodeURIComponent(userId)}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      }),
    onSuccess: (_data, vars) => {
      void qc.invalidateQueries({ queryKey: ["admin", "users"] });
      void qc.invalidateQueries({ queryKey: ["admin", "user-detail", vars.userId] });
      void qc.invalidateQueries({ queryKey: ["admin", "overview"] });
    },
  });
}

export function fetchAllAdminUsersForCsv(params: Omit<AdminUsersQueryParams, "page" | "pageSize">) {
  const search = new URLSearchParams({
    q: params.q,
    filter: params.filter,
    sort: params.sort,
    page: "1",
    pageSize: "100",
  });
  return adminFetch<AdminUsersResponse>(`/api/admin/users?${search.toString()}`);
}
