import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Flame,
  Loader2,
  Search,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/use-auth";
import {
  fetchAllAdminUsersForCsv,
  useAdminUserDetail,
  useAdminUsers,
  useUpdateAdminUser,
} from "@/lib/admin-api";
import {
  AI_ACTION_LABELS_VI,
  formatDurationVi,
  MODE_LABELS_VI,
  toCsv,
  type AdminRole,
  type AdminUserFilter,
  type AdminUserSort,
  type UserStatus,
} from "@/lib/admin-metrics";
import { cn } from "@/lib/utils";
import { useAdminRole } from "./route";

export const Route = createFileRoute("/admin/users")({
  component: AdminUsersPage,
});

const FILTER_TABS: { value: AdminUserFilter; label: string; countKey: keyof FilterCounts }[] = [
  { value: "all", label: "Tất cả", countKey: "all" },
  { value: "active7d", label: "Hoạt động 7 ngày", countKey: "active7d" },
  { value: "new7d", label: "Mới 7 ngày", countKey: "new7d" },
  { value: "at_risk", label: "Sắp mất streak", countKey: "atRisk" },
  { value: "suspended", label: "Đã khóa", countKey: "suspended" },
  { value: "legacy", label: "PIN cũ", countKey: "legacy" },
  { value: "admins", label: "Quản trị", countKey: "admins" },
];

interface FilterCounts {
  all: number;
  active7d: number;
  new7d: number;
  atRisk: number;
  suspended: number;
  legacy: number;
  admins: number;
}

function formatShortDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function formatDateTime(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function UserDetailDrawer({ userId, onClose }: { userId: string | null; onClose: () => void }) {
  const { user: currentUser } = useAuth();
  const actorRole = useAdminRole();
  const canWrite = actorRole === "admin";
  const detailQuery = useAdminUserDetail(userId);
  const updateMutation = useUpdateAdminUser();

  const [role, setRole] = useState<AdminRole>("user");
  const [status, setStatus] = useState<UserStatus>("active");
  const [aiLimit, setAiLimit] = useState<string>("");
  const [note, setNote] = useState<string>("");

  const detail = detailQuery.data;

  useEffect(() => {
    if (!detail) return;
    setRole(detail.user.role);
    setStatus(detail.user.status);
    setAiLimit(detail.user.aiDailyLimit === null ? "" : String(detail.user.aiDailyLimit));
    setNote(detail.user.note ?? "");
  }, [detail]);

  const handleSaveRole = async () => {
    if (!userId) return;
    const trimmed = aiLimit.trim();
    const parsedLimit = trimmed === "" ? null : Number.parseInt(trimmed, 10);
    if (trimmed !== "" && (!Number.isInteger(parsedLimit) || (parsedLimit ?? -1) < 0)) {
      toast.error("Giới hạn AI/ngày phải để trống hoặc là số nguyên ≥ 0.");
      return;
    }
    try {
      await updateMutation.mutateAsync({
        userId,
        patch: {
          role,
          status,
          ai_daily_limit: parsedLimit,
          note,
        },
      });
      toast.success("Đã cập nhật quyền & giới hạn người dùng.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Không lưu được thay đổi.");
    }
  };

  return (
    <Sheet open={Boolean(userId)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
        <SheetHeader className="text-left">
          <SheetTitle className="text-xl font-extrabold">
            {detail?.user.displayName ?? "Chi tiết học viên"}
          </SheetTitle>
          <SheetDescription>
            {detail ? `${detail.user.email} · @${detail.user.username}` : "Đang tải hồ sơ 360°…"}
          </SheetDescription>
        </SheetHeader>

        {detailQuery.isLoading && (
          <div className="mt-6 space-y-3">
            <Skeleton className="h-20 w-full rounded-xl" />
            <Skeleton className="h-44 w-full rounded-xl" />
          </div>
        )}

        {detailQuery.isError && (
          <div className="mt-6 rounded-xl bg-destructive-soft p-4 text-sm text-destructive">
            {detailQuery.error instanceof Error
              ? detailQuery.error.message
              : "Không tải được hồ sơ học viên."}
          </div>
        )}

        {detail && (
          <div className="mt-5 space-y-5">
            {/* Badges */}
            <div className="flex flex-wrap gap-1.5">
              <Badge variant={detail.user.role === "admin" ? "default" : "secondary"}>
                {detail.user.role === "admin"
                  ? "Admin"
                  : detail.user.role === "analyst"
                    ? "Analyst"
                    : "Học viên"}
              </Badge>
              <Badge
                variant={detail.user.status === "suspended" ? "destructive" : "outline"}
                className={detail.user.status === "active" ? "border-success/40 text-success" : ""}
              >
                {detail.user.status === "suspended" ? "Đang bị khóa" : "Hoạt động"}
              </Badge>
              {detail.user.isLegacy && <Badge variant="outline">Tài khoản PIN cũ</Badge>}
              {detail.user.track && <Badge variant="outline">Lộ trình: {detail.user.track}</Badge>}
            </div>

            {/* 5 Mini KPIs */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              <div className="rounded-xl border border-border bg-secondary/30 p-3">
                <p className="text-[11px] font-bold text-muted-foreground">Tổng thời gian</p>
                <p className="mt-0.5 text-sm font-extrabold tabular-nums">
                  {formatDurationVi(detail.user.totalActiveSeconds)}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-secondary/30 p-3">
                <p className="text-[11px] font-bold text-muted-foreground">Level / XP</p>
                <p className="mt-0.5 text-sm font-extrabold tabular-nums">
                  Lv.{detail.user.level} · {detail.user.xp.toLocaleString("vi-VN")} XP
                </p>
              </div>
              <div className="rounded-xl border border-border bg-secondary/30 p-3">
                <p className="text-[11px] font-bold text-muted-foreground">Buổi học / Chính xác</p>
                <p className="mt-0.5 text-sm font-extrabold tabular-nums">
                  {detail.user.totalSessions} · {detail.user.accuracyPct}%
                </p>
              </div>
              <div className="rounded-xl border border-border bg-secondary/30 p-3">
                <p className="text-[11px] font-bold text-muted-foreground">Từ / mẫu đã thuộc</p>
                <p className="mt-0.5 text-sm font-extrabold tabular-nums">
                  {detail.user.wordsMastered.toLocaleString("vi-VN")}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-secondary/30 p-3">
                <p className="text-[11px] font-bold text-muted-foreground">Bài GT / Ngữ pháp</p>
                <p className="mt-0.5 text-sm font-extrabold tabular-nums">
                  {detail.user.convCompleted} / {detail.user.grammarCompleted}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-secondary/30 p-3">
                <p className="text-[11px] font-bold text-muted-foreground">Sona AI (30 ngày)</p>
                <p className="mt-0.5 text-sm font-extrabold tabular-nums">
                  {detail.user.aiCalls30d} lượt (~${detail.user.totalAiEstimatedCostUsd.toFixed(4)})
                </p>
              </div>
            </div>

            {/* 14-day chart */}
            <div className="rounded-2xl border border-border bg-card p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Thời gian hoạt động 14 ngày gần nhất (phút)
              </p>
              <div className="mt-3 h-36 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={detail.dailyActivity14d}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(120,100,90,0.16)" />
                    <XAxis
                      dataKey="date"
                      tickFormatter={(d) => String(d).slice(5).replace("-", "/")}
                      tick={{ fontSize: 10, fill: "#7a685f" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 10, fill: "#7a685f" }}
                      axisLine={false}
                      tickLine={false}
                      width={28}
                    />
                    <Tooltip
                      labelFormatter={(v) => `Ngày ${String(v).slice(5).replace("-", "/")}`}
                      formatter={(val) => [`${val} phút`, "Thời gian dùng"]}
                      contentStyle={{ borderRadius: 10, fontSize: 12 }}
                    />
                    <Bar dataKey="activeMinutes" fill="#c4420a" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Tabs */}
            <Tabs defaultValue="sessions">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="sessions">Buổi học</TabsTrigger>
                <TabsTrigger value="ai">Nhật ký AI</TabsTrigger>
                <TabsTrigger value="access">Quyền &amp; Giới hạn</TabsTrigger>
              </TabsList>

              <TabsContent value="sessions" className="mt-3 space-y-2">
                {detail.recentSessions.length === 0 ? (
                  <p className="py-6 text-center text-xs text-muted-foreground">
                    Học viên chưa hoàn thành buổi học nào.
                  </p>
                ) : (
                  detail.recentSessions.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-border/70 px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-bold text-foreground">
                          {MODE_LABELS_VI[s.mode] ?? s.mode}
                          {s.label ? ` · ${s.label}` : ""}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {formatDateTime(s.createdAt)} · {s.platform}
                          {s.durationSeconds > 0 ? ` · ${formatDurationVi(s.durationSeconds)}` : ""}
                        </p>
                      </div>
                      <span className="shrink-0 font-bold text-foreground tabular-nums">
                        {s.correct}/{s.total} (+{s.xp} XP)
                      </span>
                    </div>
                  ))
                )}
              </TabsContent>

              <TabsContent value="ai" className="mt-3 space-y-2">
                {detail.recentAiLogs.length === 0 ? (
                  <p className="py-6 text-center text-xs text-muted-foreground">
                    Chưa có lượt gọi Sona AI nào được ghi nhận.
                  </p>
                ) : (
                  detail.recentAiLogs.map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-border/70 px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-bold text-foreground">
                          {AI_ACTION_LABELS_VI[r.action] ?? r.action}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {formatDateTime(r.createdAt)} · {r.latencyMs}ms ·{" "}
                          {r.promptTokens + r.outputTokens} tok
                        </p>
                      </div>
                      <Badge
                        variant={r.statusCode >= 400 ? "destructive" : "secondary"}
                        className="tabular-nums"
                      >
                        {r.statusCode}
                      </Badge>
                    </div>
                  ))
                )}
              </TabsContent>

              <TabsContent value="access" className="mt-3 space-y-4">
                {!canWrite && (
                  <div className="flex items-center gap-2 rounded-xl bg-secondary p-3 text-xs text-muted-foreground">
                    <ShieldAlert className="size-4 shrink-0" />
                    <span>Tài khoản Analyst chỉ có quyền xem, không thể chỉnh sửa.</span>
                  </div>
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="admin-role">Vai trò</Label>
                    <Select
                      value={role}
                      disabled={!canWrite || currentUser?.id === userId}
                      onValueChange={(v) => setRole(v as AdminRole)}
                    >
                      <SelectTrigger id="admin-role">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="user">Học viên (user)</SelectItem>
                        <SelectItem value="analyst">Chỉ xem báo cáo (analyst)</SelectItem>
                        <SelectItem value="admin">Quản trị toàn quyền (admin)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="admin-status">Trạng thái</Label>
                    <Select
                      value={status}
                      disabled={!canWrite || currentUser?.id === userId}
                      onValueChange={(v) => setStatus(v as UserStatus)}
                    >
                      <SelectTrigger id="admin-status">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Hoạt động</SelectItem>
                        <SelectItem value="suspended">Tạm khóa</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="admin-ai-limit">
                    Giới hạn lượt Sona AI / ngày (để trống = không giới hạn)
                  </Label>
                  <Input
                    id="admin-ai-limit"
                    type="number"
                    min={0}
                    max={5000}
                    disabled={!canWrite}
                    value={aiLimit}
                    onChange={(e) => setAiLimit(e.target.value)}
                    placeholder="Ví dụ: 50"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="admin-note">Ghi chú nội bộ</Label>
                  <Textarea
                    id="admin-note"
                    rows={3}
                    maxLength={500}
                    disabled={!canWrite}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Lý do cấp quyền, khóa tài khoản hoặc hỗ trợ học viên…"
                  />
                </div>

                {canWrite && (
                  <Button
                    className="w-full"
                    disabled={updateMutation.isPending}
                    onClick={() => void handleSaveRole()}
                  >
                    {updateMutation.isPending && <Loader2 className="size-4 animate-spin" />}
                    Lưu thay đổi
                  </Button>
                )}
              </TabsContent>
            </Tabs>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

function AdminUsersPage() {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [filter, setFilter] = useState<AdminUserFilter>("all");
  const [sort, setSort] = useState<AdminUserSort>("last_active");
  const [page, setPage] = useState(1);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const pageSize = 25;

  useEffect(() => {
    const t = window.setTimeout(() => {
      setDebouncedQuery(searchInput.trim());
      setPage(1);
    }, 250);
    return () => window.clearTimeout(t);
  }, [searchInput]);

  const usersQuery = useAdminUsers({ q: debouncedQuery, filter, sort, page, pageSize });
  const data = usersQuery.data;
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const res = await fetchAllAdminUsersForCsv({ q: debouncedQuery, filter, sort });
      const csv = toCsv(
        [
          "ID",
          "Tên hiển thị",
          "Username",
          "Email",
          "Vai trò",
          "Trạng thái",
          "Lộ trình",
          "Level",
          "XP",
          "Streak",
          "Tổng buổi học",
          "Chính xác (%)",
          "Tổng thời gian (phút)",
          "Thời gian 7 ngày (phút)",
          "Lượt AI 30 ngày",
          "Lần học cuối",
          "Ngày đăng ký",
        ],
        res.items.map((u) => [
          u.id,
          u.displayName,
          u.username,
          u.email,
          u.role,
          u.status,
          u.track ?? "",
          u.level,
          u.xp,
          u.streak,
          u.totalSessions,
          u.accuracyPct,
          Math.round(u.totalActiveSeconds / 60),
          Math.round(u.activeSeconds7d / 60),
          u.aiCalls30d,
          u.lastStudyDate ?? "",
          formatShortDate(u.createdAt),
        ]),
      );
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `sonevo-users-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(`Đã xuất ${res.items.length} người dùng ra file CSV.`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Không xuất được CSV.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Quản lý người dùng
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Tìm kiếm, xem hồ sơ học viên 360°, theo dõi thời gian học và phân quyền tài khoản.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          disabled={exporting || !data || data.items.length === 0}
          onClick={() => void handleExportCsv()}
          className="rounded-xl"
        >
          {exporting ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Download className="size-4" />
          )}
          Xuất CSV
        </Button>
      </header>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-1.5">
        {FILTER_TABS.map((tab) => {
          const count = data?.counts[tab.countKey];
          const active = filter === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => {
                setFilter(tab.value);
                setPage(1);
              }}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              <span>{tab.label}</span>
              {typeof count === "number" && (
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.2 text-[10px] tabular-nums",
                    active ? "bg-white/20 text-white" : "bg-secondary text-foreground",
                  )}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Search + Sort */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Tìm theo tên hiển thị, username hoặc email…"
            className="rounded-xl bg-card pl-9"
          />
        </div>
        <Select
          value={sort}
          onValueChange={(v) => {
            setSort(v as AdminUserSort);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-full rounded-xl bg-card sm:w-[210px]">
            <SelectValue placeholder="Sắp xếp" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="last_active">Hoạt động gần nhất</SelectItem>
            <SelectItem value="active_time">Tổng thời gian học</SelectItem>
            <SelectItem value="xp">XP cao nhất</SelectItem>
            <SelectItem value="ai_calls">Dùng Sona AI nhiều nhất</SelectItem>
            <SelectItem value="created_at">Mới đăng ký</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-secondary/40">
              <TableHead>Học viên</TableHead>
              <TableHead>Lộ trình</TableHead>
              <TableHead className="text-right">Level / XP</TableHead>
              <TableHead className="text-right">Streak</TableHead>
              <TableHead className="text-right">Tổng giờ học</TableHead>
              <TableHead className="text-right">AI (30d)</TableHead>
              <TableHead className="text-right">Hoạt động cuối</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {usersQuery.isLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell colSpan={7}>
                    <Skeleton className="h-8 w-full" />
                  </TableCell>
                </TableRow>
              ))
            ) : !data || data.items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-sm text-muted-foreground">
                  Không tìm thấy học viên nào khớp bộ lọc.
                </TableCell>
              </TableRow>
            ) : (
              data.items.map((u) => (
                <TableRow
                  key={u.id}
                  onClick={() => setSelectedUserId(u.id)}
                  className="cursor-pointer transition-colors hover:bg-secondary/40"
                >
                  <TableCell>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-bold text-foreground">{u.displayName}</span>
                        {u.role === "admin" && (
                          <Badge className="h-4 px-1.5 text-[10px]">Admin</Badge>
                        )}
                        {u.role === "analyst" && (
                          <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
                            Analyst
                          </Badge>
                        )}
                        {u.status === "suspended" && (
                          <Badge variant="destructive" className="h-4 px-1.5 text-[10px]">
                            Khóa
                          </Badge>
                        )}
                        {u.isLegacy && (
                          <Badge variant="outline" className="h-4 px-1.5 text-[10px]">
                            PIN cũ
                          </Badge>
                        )}
                      </div>
                      <p className="truncate text-xs text-muted-foreground">{u.email}</p>
                    </div>
                  </TableCell>
                  <TableCell className="text-xs font-semibold text-muted-foreground">
                    {u.track ?? "Chưa chọn"}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    <span className="font-bold text-foreground">Lv.{u.level}</span>
                    <span className="block text-[11px] text-muted-foreground">
                      {u.xp.toLocaleString("vi-VN")} XP
                    </span>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {u.streak > 0 ? (
                      <span className="inline-flex items-center gap-0.5 font-bold text-primary">
                        <Flame className="size-3.5" />
                        {u.streak}
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground">0</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    <span className="font-bold text-foreground">
                      {formatDurationVi(u.totalActiveSeconds)}
                    </span>
                    <span className="block text-[11px] text-muted-foreground">
                      7d: {formatDurationVi(u.activeSeconds7d)}
                    </span>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {u.aiCalls30d > 0 ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-foreground">
                        <Sparkles className="size-3 text-accent" />
                        {u.aiCalls30d}
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground">0</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right text-xs text-muted-foreground tabular-nums">
                    {formatShortDate(u.lastActiveAt)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {data && data.total > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="tabular-nums">
            Hiển thị {(data.page - 1) * data.pageSize + 1}–
            {Math.min(data.page * data.pageSize, data.total)} trên tổng {data.total} người dùng
          </span>
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              className="h-8 rounded-lg"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="size-4" /> Trước
            </Button>
            <span className="px-2 font-bold text-foreground tabular-nums">
              {page} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              className="h-8 rounded-lg"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Sau <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      )}

      <UserDetailDrawer userId={selectedUserId} onClose={() => setSelectedUserId(null)} />
    </div>
  );
}
