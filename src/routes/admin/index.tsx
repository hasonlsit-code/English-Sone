import { useState, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Activity,
  AlertTriangle,
  BookOpen,
  Clock,
  RefreshCw,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminOverview } from "@/lib/admin-api";
import {
  AI_ACTION_LABELS_VI,
  formatDurationVi,
  MODE_LABELS_VI,
  type AdminRange,
  type PlatformFilter,
} from "@/lib/admin-metrics";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/")({
  component: AdminOverviewPage,
});

const RANGE_OPTIONS: { value: AdminRange; label: string }[] = [
  { value: "today", label: "Hôm nay" },
  { value: "7d", label: "7 ngày" },
  { value: "30d", label: "30 ngày" },
  { value: "90d", label: "90 ngày" },
  { value: "all", label: "Tất cả" },
];

type ChartMetric = "activeMinutes" | "activeUsers" | "newUsers" | "aiCalls";

const CHART_METRICS: { key: ChartMetric; label: string; color: string; unit: string }[] = [
  { key: "activeMinutes", label: "Thời gian dùng", color: "#c4420a", unit: "phút" },
  { key: "activeUsers", label: "Người hoạt động (DAU)", color: "#2563eb", unit: "người" },
  { key: "newUsers", label: "User mới", color: "#15803d", unit: "người" },
  { key: "aiCalls", label: "Lượt gọi AI", color: "#9333ea", unit: "lượt" },
];

function shortDateLabel(dateStr: string) {
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}/${parts[1]}`;
}

function DeltaBadge({ value }: { value: number | null }) {
  if (value === null) return null;
  const positive = value > 0;
  const negative = value < 0;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums",
        positive && "bg-success-soft text-success",
        negative && "bg-destructive-soft text-destructive",
        !positive && !negative && "bg-muted text-muted-foreground",
      )}
    >
      {positive ? (
        <TrendingUp className="size-3" />
      ) : negative ? (
        <TrendingDown className="size-3" />
      ) : null}
      {positive ? "+" : ""}
      {value}%
    </span>
  );
}

function KpiCard({
  title,
  value,
  sub,
  delta,
  icon,
}: {
  title: string;
  value: string;
  sub: string;
  delta?: number | null;
  icon: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{title}</p>
        <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
          {icon}
        </span>
      </div>
      <div className="mt-3 flex flex-wrap items-baseline gap-2">
        <p className="text-2xl font-extrabold tracking-tight text-foreground tabular-nums">
          {value}
        </p>
        {delta !== undefined && <DeltaBadge value={delta} />}
      </div>
      <p className="mt-1.5 text-xs text-muted-foreground">{sub}</p>
    </div>
  );
}

function AdminOverviewPage() {
  const [range, setRange] = useState<AdminRange>("30d");
  const [platform, setPlatform] = useState<PlatformFilter>("all");
  const [chartMetric, setChartMetric] = useState<ChartMetric>("activeMinutes");

  const query = useAdminOverview(range, platform);
  const data = query.data;
  const activeMetricMeta = CHART_METRICS.find((m) => m.key === chartMetric) ?? CHART_METRICS[0]!;

  return (
    <div className="space-y-6">
      {/* Header & Global Filters */}
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Tổng quan hệ thống
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Theo dõi tăng trưởng người dùng, tổng thời gian sử dụng thực, hiệu quả học và Sona AI.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-border bg-card p-1">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setRange(opt.value)}
                className={cn(
                  "rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors",
                  range === opt.value
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <Select value={platform} onValueChange={(v) => setPlatform(v as PlatformFilter)}>
            <SelectTrigger className="h-9 w-[130px] rounded-xl bg-card text-xs font-bold">
              <SelectValue placeholder="Nền tảng" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả nền tảng</SelectItem>
              <SelectItem value="web">Web</SelectItem>
              <SelectItem value="ios">iOS App</SelectItem>
              <SelectItem value="android">Android App</SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            size="sm"
            className="h-9 rounded-xl"
            disabled={query.isFetching}
            onClick={() => void query.refetch()}
          >
            <RefreshCw className={cn("size-3.5", query.isFetching && "animate-spin")} />
            Làm mới
          </Button>
        </div>
      </header>

      {/* Error state */}
      {query.isError && (
        <div className="flex items-center gap-3 rounded-2xl border border-destructive/30 bg-destructive-soft p-4 text-sm text-destructive">
          <AlertTriangle className="size-5 shrink-0" />
          <p>{query.error instanceof Error ? query.error.message : "Không tải được báo cáo."}</p>
        </div>
      )}

      {/* Loading skeletons */}
      {query.isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
      )}

      {data && (
        <>
          {/* 6 KPI Cards */}
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <KpiCard
              title="Tổng người dùng"
              value={data.kpis.totalUsers.toLocaleString("vi-VN")}
              delta={data.kpis.newUsersDelta}
              sub={`+${data.kpis.newUsers.toLocaleString("vi-VN")} mới trong kỳ · ${data.kpis.legacyUsers} tài khoản PIN cũ`}
              icon={<Users className="size-4" />}
            />
            <KpiCard
              title="Người học hoạt động"
              value={`${data.kpis.dau.toLocaleString("vi-VN")} DAU`}
              sub={`WAU: ${data.kpis.wau} · MAU: ${data.kpis.mau} · Stickiness ${data.kpis.stickinessPct}%`}
              icon={<Activity className="size-4" />}
            />
            <KpiCard
              title="Tổng thời gian sử dụng"
              value={formatDurationVi(data.kpis.totalActiveSeconds)}
              delta={data.kpis.totalActiveSecondsDelta}
              sub={`TB ${data.kpis.avgMinutesPerActiveUser} phút / người hoạt động`}
              icon={<Clock className="size-4" />}
            />
            <KpiCard
              title="Buổi học hoàn thành"
              value={data.kpis.totalSessions.toLocaleString("vi-VN")}
              sub={`Độ chính xác TB: ${data.kpis.avgAccuracyPct}% · ${data.kpis.totalWordsMastered.toLocaleString("vi-VN")} từ/mẫu đã thuộc`}
              icon={<BookOpen className="size-4" />}
            />
            <KpiCard
              title="Sona AI & Chi phí ước tính"
              value={data.kpis.aiCalls.toLocaleString("vi-VN")}
              sub={`~$${data.kpis.aiEstimatedCostUsd.toFixed(4)} · Lỗi ${data.kpis.aiErrorRatePct}% · ${data.kpis.guestTrialCalls} lượt khách`}
              icon={<Sparkles className="size-4" />}
            />
            <KpiCard
              title="Kích hoạt người dùng mới"
              value={`${data.kpis.firstLessonRatePct}%`}
              sub={`Xong onboarding: ${data.kpis.onboardingRatePct}% · Có ít nhất 1 buổi học: ${data.kpis.firstLessonRatePct}%`}
              icon={<TrendingUp className="size-4" />}
            />
          </section>

          {/* Main Time-Series Chart */}
          <section className="rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-foreground">Xu hướng theo ngày</h2>
                <p className="text-xs text-muted-foreground">
                  Theo múi giờ Việt Nam (UTC+7) · Đơn vị: {activeMetricMeta.unit}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {CHART_METRICS.map((m) => (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => setChartMetric(m.key)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-bold transition-colors",
                      chartMetric === m.key
                        ? "border-primary bg-primary-soft text-primary"
                        : "border-border text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                {chartMetric === "activeMinutes" || chartMetric === "activeUsers" ? (
                  <AreaChart
                    data={data.dailySeries}
                    margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="adminMetricFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={activeMetricMeta.color} stopOpacity={0.28} />
                        <stop offset="95%" stopColor={activeMetricMeta.color} stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(120,100,90,0.16)" />
                    <XAxis
                      dataKey="date"
                      tickFormatter={shortDateLabel}
                      tick={{ fontSize: 11, fill: "#7a685f" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: "#7a685f" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      labelFormatter={(v) => `Ngày ${shortDateLabel(String(v))}`}
                      formatter={(val) => [
                        `${val} ${activeMetricMeta.unit}`,
                        activeMetricMeta.label,
                      ]}
                      contentStyle={{
                        borderRadius: 12,
                        border: "1px solid #eadcd1",
                        fontSize: 12,
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey={chartMetric}
                      stroke={activeMetricMeta.color}
                      strokeWidth={2.5}
                      fill="url(#adminMetricFill)"
                    />
                  </AreaChart>
                ) : (
                  <BarChart
                    data={data.dailySeries}
                    margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(120,100,90,0.16)" />
                    <XAxis
                      dataKey="date"
                      tickFormatter={shortDateLabel}
                      tick={{ fontSize: 11, fill: "#7a685f" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 11, fill: "#7a685f" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      labelFormatter={(v) => `Ngày ${shortDateLabel(String(v))}`}
                      formatter={(val) => [
                        `${val} ${activeMetricMeta.unit}`,
                        activeMetricMeta.label,
                      ]}
                      contentStyle={{
                        borderRadius: 12,
                        border: "1px solid #eadcd1",
                        fontSize: 12,
                      }}
                    />
                    <Bar
                      dataKey={chartMetric}
                      fill={activeMetricMeta.color}
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>
          </section>

          {/* Funnel & Modes */}
          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-foreground">Phễu kích hoạt học viên</h2>
                <Link to="/admin/users" className="text-xs font-bold text-primary hover:underline">
                  Xem danh sách →
                </Link>
              </div>
              <div className="mt-5 space-y-4">
                {[
                  { label: "Đã đăng ký tài khoản", value: data.funnel.registered },
                  { label: "Hoàn thành onboarding", value: data.funnel.onboarded },
                  { label: "Hoàn thành buổi học đầu tiên", value: data.funnel.firstSession },
                  { label: "Học ít nhất 3 ngày", value: data.funnel.active3Days },
                  { label: "Đang giữ chuỗi Streak ≥ 7 ngày", value: data.funnel.streak7Plus },
                ].map((step) => {
                  const pct =
                    data.funnel.registered > 0
                      ? Math.round((step.value / data.funnel.registered) * 100)
                      : 0;
                  return (
                    <div key={step.label}>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="font-semibold text-foreground">{step.label}</span>
                        <span className="font-bold text-muted-foreground tabular-nums">
                          {step.value.toLocaleString("vi-VN")} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-secondary">
                        <div
                          className="bg-brand h-full rounded-full transition-all"
                          style={{ width: `${Math.max(pct, step.value > 0 ? 4 : 0)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6">
              <h2 className="text-lg font-extrabold text-foreground">Phân bổ chế độ học</h2>
              <p className="text-xs text-muted-foreground">
                Chuẩn sư phạm độ chính xác lý tưởng: 70%–85%
              </p>
              <div className="mt-4 space-y-2.5">
                {data.modeBreakdown.length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">
                    Chưa có buổi học nào trong khoảng thời gian này.
                  </p>
                ) : (
                  data.modeBreakdown.map((m) => (
                    <div
                      key={m.mode}
                      className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-secondary/30 px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-foreground">
                          {MODE_LABELS_VI[m.mode] ?? m.mode}
                        </p>
                        <p className="text-xs text-muted-foreground tabular-nums">
                          {m.sessions.toLocaleString("vi-VN")} buổi
                          {m.totalMinutes > 0 ? ` · ${m.totalMinutes} phút` : ""}
                        </p>
                      </div>
                      <Badge
                        variant="secondary"
                        className={cn(
                          "tabular-nums",
                          m.avgAccuracy < 60 && "bg-destructive-soft text-destructive",
                          m.avgAccuracy > 92 && "bg-accent-soft text-accent",
                          m.avgAccuracy >= 60 &&
                            m.avgAccuracy <= 92 &&
                            "bg-success-soft text-success",
                        )}
                      >
                        {m.avgAccuracy}% đúng
                      </Badge>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>

          {/* AI Breakdown + Track/Platform + Missed Words */}
          <div className="grid gap-6 lg:grid-cols-3">
            <section className="rounded-3xl border border-border bg-card p-5 shadow-card lg:col-span-2">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-extrabold text-foreground">Sona AI theo tính năng</h2>
                  <p className="text-xs text-muted-foreground">
                    Lượt gọi, tốc độ phản hồi TB và ước tính chi phí token Gemini
                  </p>
                </div>
                <Badge variant="outline" className="tabular-nums">
                  Tổng ~${data.kpis.aiEstimatedCostUsd.toFixed(4)}
                </Badge>
              </div>
              <div className="mt-4 overflow-x-auto">
                {data.aiByAction.length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">
                    Chưa có log AI nào trong kỳ này. Sau khi deploy và chạy{" "}
                    <code className="rounded bg-muted px-1 text-xs">admin-analytics.sql</code>, dữ
                    liệu sẽ tự động hiển thị tại đây.
                  </p>
                ) : (
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-border text-xs uppercase text-muted-foreground">
                        <th className="pb-2 font-bold">Tính năng</th>
                        <th className="pb-2 text-right font-bold">Lượt gọi</th>
                        <th className="pb-2 text-right font-bold">Lỗi</th>
                        <th className="pb-2 text-right font-bold">Latency TB</th>
                        <th className="pb-2 text-right font-bold">Ước tính</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {data.aiByAction.map((a) => (
                        <tr key={a.action}>
                          <td className="py-2.5 font-semibold text-foreground">
                            {AI_ACTION_LABELS_VI[a.action] ?? a.action}
                          </td>
                          <td className="py-2.5 text-right tabular-nums">
                            {a.calls.toLocaleString("vi-VN")}
                          </td>
                          <td className="py-2.5 text-right tabular-nums">
                            <span
                              className={
                                a.errors > 0
                                  ? "font-bold text-destructive"
                                  : "text-muted-foreground"
                              }
                            >
                              {a.errors}
                            </span>
                          </td>
                          <td className="py-2.5 text-right tabular-nums text-muted-foreground">
                            {a.avgLatencyMs} ms
                          </td>
                          <td className="py-2.5 text-right font-semibold tabular-nums">
                            ${a.estimatedCostUsd.toFixed(4)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </section>

            <section className="space-y-6">
              <div className="rounded-3xl border border-border bg-card p-5 shadow-card">
                <h2 className="text-base font-extrabold text-foreground">Nền tảng sử dụng</h2>
                <div className="mt-3 space-y-2">
                  {data.platformBreakdown.map((p) => (
                    <div key={p.platform} className="flex items-center justify-between text-sm">
                      <span className="font-semibold capitalize text-foreground">
                        {p.platform === "web"
                          ? "Web"
                          : p.platform === "ios"
                            ? "iOS App"
                            : "Android App"}
                      </span>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {p.users} người · {p.activeMinutes} phút
                      </span>
                    </div>
                  ))}
                </div>

                <h3 className="mt-5 border-t border-border pt-4 text-sm font-extrabold text-foreground">
                  Lộ trình học viên chọn
                </h3>
                <div className="mt-2.5 space-y-1.5">
                  {data.trackBreakdown.slice(0, 6).map((t) => (
                    <div key={t.track} className="flex items-center justify-between text-xs">
                      <span className="truncate font-semibold text-foreground">{t.track}</span>
                      <span className="font-bold text-muted-foreground tabular-nums">
                        {t.users} người
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* Top Missed Words */}
          <section className="rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6">
            <h2 className="text-lg font-extrabold text-foreground">
              Top 10 từ / mẫu câu học viên sai nhiều nhất
            </h2>
            <p className="text-xs text-muted-foreground">
              Giúp đội nội dung rà soát lại gợi ý, ví dụ hoặc độ khó câu hỏi.
            </p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
              {data.topMissedWords.length === 0 ? (
                <p className="col-span-full py-6 text-center text-sm text-muted-foreground">
                  Chưa có dữ liệu lỗi sai.
                </p>
              ) : (
                data.topMissedWords.map((w) => (
                  <div
                    key={w.wordId}
                    className="rounded-xl border border-border bg-secondary/30 p-3"
                  >
                    <p className="truncate text-xs font-extrabold text-foreground" title={w.wordId}>
                      {w.wordId}
                    </p>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] tabular-nums">
                      <span className="font-bold text-destructive">Sai {w.wrongCount} lần</span>
                      <span className="text-muted-foreground">{w.wrongRatePct}%</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
