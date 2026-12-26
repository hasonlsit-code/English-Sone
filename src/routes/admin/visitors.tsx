import { useState, type ReactNode } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, ChevronDown, RefreshCw } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminApiError, useAdminVisitors } from "@/lib/admin-api";
import { percentDelta, type AdminRange } from "@/lib/admin-metrics";
import { cn } from "@/lib/utils";
import { doorName, pageName, stepName, storyName } from "@/lib/visitor-labels";
import {
  biggestDrop,
  deviceName,
  fillDays,
  FUNNEL_STEPS,
  placeLabel,
  share,
  shortTime,
  sourceName,
  type AdminVisitorsResponse,
  type RecentVisitor,
} from "@/lib/visitor-report";

export const Route = createFileRoute("/admin/visitors")({ component: VisitorsPage });

const RANGES: { value: AdminRange; label: string }[] = [
  { value: "today", label: "Hôm nay" },
  { value: "7d", label: "7 ngày" },
  { value: "30d", label: "30 ngày" },
  { value: "90d", label: "90 ngày" },
  { value: "all", label: "Tất cả" },
];

/** Below this, one person moves every rate by several points. */
const FEW = 30;

const num = (n: number) => n.toLocaleString("vi-VN");

function VisitorsPage() {
  const [range, setRange] = useState<AdminRange>("7d");
  const query = useAdminVisitors(range);
  const { data, error } = query;
  const notSetUp = error instanceof AdminApiError && error.setupIssue === "MISSING_SCHEMA";

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Khách vãng lai
          </h1>
          <p className="mt-1 max-w-[62ch] text-sm text-muted-foreground">
            Người vào web khi chưa có tài khoản: họ đi tới đâu, dừng ở bước nào và từ đâu đến.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Choice options={RANGES} value={range} onChange={setRange} label="Khoảng thời gian" />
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

      {notSetUp ? (
        <SetUp />
      ) : error ? (
        <p className="flex items-center gap-3 rounded-2xl border border-destructive/30 bg-destructive-soft p-4 text-sm text-destructive">
          <AlertTriangle className="size-5 shrink-0" />
          {error.message}
        </p>
      ) : !data ? (
        <div className="space-y-4">
          <Skeleton className="h-80 rounded-3xl" />
          <Skeleton className="h-28 rounded-2xl" />
        </div>
      ) : data.kpis.visitors === 0 ? (
        <Panel title="Chưa có khách nào trong khoảng này">
          <p className="mt-2 max-w-[62ch] text-sm text-muted-foreground">
            Số liệu chỉ được ghi từ lúc bật thống kê. Hãy chọn khoảng dài hơn, hoặc mở web bằng cửa
            sổ ẩn danh, xem vài trang rồi bấm Làm mới.
          </p>
        </Panel>
      ) : (
        <div
          className={cn("space-y-6 transition-opacity", query.isPlaceholderData && "opacity-60")}
        >
          <Report data={data} />
        </div>
      )}
    </div>
  );
}

function Report({ data }: { data: AdminVisitorsResponse }) {
  const { kpis, previous } = data;
  const group = (name: string, label: (id: string) => string) =>
    data.details
      .filter((d) => d.name === name)
      .map((d) => ({ label: label(d.detail), value: d.visitors }));

  return (
    <>
      <Journey data={data} />

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-border bg-border shadow-card lg:grid-cols-4">
        <Figure
          label="Khách"
          value={num(kpis.visitors)}
          delta={previous && percentDelta(kpis.visitors, previous.visitors)}
          sub={`${num(kpis.newVisitors)} người đến lần đầu`}
        />
        <Figure
          label="Lượt ghé"
          value={num(kpis.visits)}
          delta={previous && percentDelta(kpis.visits, previous.visits)}
          sub={`Mỗi khách ghé ${(kpis.visits / kpis.visitors).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} lần`}
        />
        <Figure
          label="Thời gian ở lại"
          value={shortTime(kpis.seconds / kpis.visitors)}
          sub="Trung bình mỗi khách"
        />
        <Figure
          label="Tạo tài khoản"
          value={num(kpis.signups)}
          delta={previous && percentDelta(kpis.signups, previous.signups)}
          sub={`${share(kpis.signups, kpis.visitors)}% số khách`}
        />
      </dl>

      <Days data={data} />

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Pages data={data} />
        <Tried data={data} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Lối vào được chọn">
          <Bars rows={group("door", doorName)} empty="Chưa ai chọn lối vào." />
        </Panel>
        <Panel title="Đọc truyện tới nơi nào" note="Một người có thể tính ở nhiều nơi.">
          <Bars
            rows={group("story", storyName)}
            of={kpis.visitors}
            empty="Chưa ai cuộn tới câu chuyện."
          />
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Đến từ đâu">
          <Bars
            rows={data.sources.map((s) => ({ label: sourceName(s.key), value: s.visitors }))}
            of={kpis.visitors}
          />
        </Panel>
        <Panel title="Tỉnh, thành" note="Đoán theo mạng, nên mạng di động có thể lệch tỉnh.">
          <Bars
            rows={data.places
              .slice(0, 10)
              .map((p) => ({ label: placeLabel(p.country, p.city), value: p.visitors }))}
            of={kpis.visitors}
          />
        </Panel>
        <Panel title="Thiết bị">
          <Bars
            rows={data.devices.map((d) => ({ label: deviceName(d.key), value: d.visitors }))}
            of={kpis.visitors}
          />
        </Panel>
      </div>

      <Recent people={data.recent} />

      <p className="max-w-[75ch] text-xs text-muted-foreground">
        Mỗi trình duyệt được tính là một khách, nên một người dùng hai máy là hai khách. Không lưu
        tên, email, địa chỉ mạng hay lời khách nói. Người đã có tài khoản chỉ ghé để đăng nhập (
        {num(kpis.members)} người) không nằm trong số liệu này.
      </p>
    </>
  );
}

/** The question this page exists to answer: how far do people get, and where do most of them stop? */
function Journey({ data }: { data: AdminVisitorsResponse }) {
  const { funnel, kpis } = data;
  const all = kpis.visitors;
  const worst = biggestDrop(funnel);
  const { left } = kpis;
  const undecided = all - left - kpis.signups;
  return (
    <Panel title="Khách đi được bao xa">
      <p className="mt-1 max-w-[70ch] text-sm text-muted-foreground">
        Trong {num(all)} khách, {num(left)} người chỉ xem rồi đi ({share(left, all)}%),{" "}
        {num(undecided)} người đi tiếp nhưng chưa tạo tài khoản ({share(undecided, all)}%) và{" "}
        {num(kpis.signups)} người đã tạo tài khoản ({share(kpis.signups, all)}%).
        {all < FEW && " Mới có ít khách, nên các tỉ lệ còn thay đổi nhiều."}
      </p>
      <ol className="mt-6">
        {funnel.map(({ step, visitors }, i) => {
          const lost = i > 0 ? funnel[i - 1]!.visitors - visitors : 0;
          return (
            <li key={step}>
              {i > 0 && (
                <p
                  className={cn(
                    "flex min-h-9 items-center gap-1.5 py-1.5 text-xs sm:pl-56",
                    i === worst ? "font-bold text-destructive" : "text-muted-foreground",
                  )}
                >
                  {i === worst && <AlertTriangle className="size-3.5 shrink-0" />}
                  {lost === 0
                    ? "Không ai dừng ở đây"
                    : `${num(lost)} người dừng ở đây${i === worst ? ", nhiều nhất trong các bước" : ""}`}
                </p>
              )}
              <div className="grid items-center gap-x-4 gap-y-1.5 sm:grid-cols-[13rem_1fr_6.5rem]">
                <span className="text-sm font-bold text-foreground">{FUNNEL_STEPS[step - 1]}</span>
                <Track part={visitors} whole={all} className="h-6 max-sm:order-last" />
                <span className="text-sm text-muted-foreground tabular-nums sm:text-right">
                  <b className="text-base text-foreground">{num(visitors)}</b> (
                  {share(visitors, all)}
                  %)
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}

const SERIES = [
  { value: "visitors", label: "Khách" },
  { value: "tried", label: "Có thử" },
  { value: "signups", label: "Tạo tài khoản" },
] as const;

const dayLabel = (day: string) => `${day.slice(8)}/${day.slice(5, 7)}`;

function Days({ data }: { data: AdminVisitorsResponse }) {
  const [series, setSeries] = useState<(typeof SERIES)[number]["value"]>("visitors");
  if (data.from === data.to) return null;
  const name = SERIES.find((s) => s.value === series)!.label;
  const tick = { fontSize: 11, fill: "var(--muted-foreground)" };
  return (
    <Panel
      title="Theo ngày"
      aside={<Choice options={SERIES} value={series} onChange={setSeries} label="Số liệu" />}
    >
      <div className="mt-5 h-60 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={fillDays(data.daily, data.from, data.to)}
            margin={{ top: 8, right: 0, left: -20, bottom: 0 }}
            barCategoryGap="20%"
          >
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis
              dataKey="day"
              tickFormatter={dayLabel}
              tick={tick}
              axisLine={false}
              tickLine={false}
              minTickGap={16}
            />
            <YAxis allowDecimals={false} tick={tick} axisLine={false} tickLine={false} />
            <Tooltip
              cursor={{ fill: "var(--secondary)" }}
              labelFormatter={(v) => `Ngày ${dayLabel(String(v))}`}
              formatter={(v) => [`${v} người`, name]}
              contentStyle={{
                borderRadius: 12,
                border: "1px solid var(--border)",
                background: "var(--card)",
                color: "var(--foreground)",
                fontSize: 12,
              }}
              itemStyle={{ color: "var(--foreground)" }}
            />
            <Bar
              dataKey={series}
              fill="var(--primary)"
              radius={[4, 4, 0, 0]}
              maxBarSize={28}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Panel>
  );
}

function Pages({ data }: { data: AdminVisitorsResponse }) {
  const [all, setAll] = useState(false);
  const rows = all ? data.pages : data.pages.slice(0, 10);
  return (
    <Panel title="Trang khách hay vào" note="“Rời web tại đây” là số lượt ghé kết thúc ở trang đó.">
      <table className="mt-4 w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left align-bottom text-xs text-muted-foreground">
            <th className="pb-2 font-semibold">Trang</th>
            <th className="pb-2 text-right font-semibold">Khách</th>
            <th className="pb-2 pl-3 text-right sm:pl-4 font-semibold">Xem mỗi lần</th>
            <th className="pb-2 pl-3 text-right sm:pl-4 font-semibold">Rời web tại đây</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <tr key={p.path} className="border-b border-border/60 last:border-0">
              <td className="py-2.5 pr-3 font-semibold text-foreground" title={p.path}>
                {pageName(p.path)}
              </td>
              <td className="py-2.5 text-right font-bold tabular-nums">{num(p.visitors)}</td>
              <td className="py-2.5 pl-3 text-right sm:pl-4 text-muted-foreground tabular-nums">
                {shortTime(p.avgSeconds)}
              </td>
              <td className="py-2.5 pl-3 text-right sm:pl-4 text-muted-foreground tabular-nums">
                {num(p.exits)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {data.pages.length > 10 && (
        <Button variant="ghost" size="sm" className="mt-2" onClick={() => setAll(!all)}>
          {all ? "Thu gọn" : `Xem cả ${data.pages.length} trang`}
        </Button>
      )}
    </Panel>
  );
}

const TRIED = [
  ["door", "Chọn một lối vào"],
  ["placement_start", "Bắt đầu bài xếp lớp"],
  ["placement_done", "Làm xong bài xếp lớp"],
  ["trial_start", "Bắt đầu bài học thử"],
  ["trial_done", "Học xong bài thử"],
  ["speak_done", "Nói thử với Sona"],
  ["demo", "Bấm nghe hoặc sửa câu ở trang chủ"],
] as const;

function Tried({ data }: { data: AdminVisitorsResponse }) {
  return (
    <Panel title="Khách thử phần nào">
      <Bars
        rows={TRIED.map(([key, label]) => ({ label, value: data.tried[key] ?? 0 }))}
        of={data.kpis.visitors}
      />
    </Panel>
  );
}

const when = (iso: string) =>
  new Date(iso).toLocaleString("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
  });

function Recent({ people }: { people: RecentVisitor[] }) {
  const [count, setCount] = useState(12);
  return (
    <Panel title="Khách gần đây" note="Bấm vào một khách để xem họ đã đi qua những đâu.">
      <ul className="mt-3 divide-y divide-border/60">
        {people.slice(0, count).map((p) => (
          <li key={p.code + p.firstAt}>
            <details className="group">
              <summary className="grid cursor-pointer list-none grid-cols-[1fr_auto] items-center gap-x-4 gap-y-0.5 rounded-lg py-3 text-sm sm:grid-cols-[6rem_1fr_11rem_1.25rem] [&::-webkit-details-marker]:hidden">
                <b className="text-foreground">Khách {p.code}</b>
                <span className="text-muted-foreground max-sm:col-span-2 max-sm:row-start-2">
                  {sourceName(p.source)}, {deviceName(p.device).toLowerCase()},{" "}
                  {placeLabel(p.country, p.city)}. {num(p.views)} trang, {shortTime(p.seconds)}
                  {p.visits > 1 && `, ghé ${num(p.visits)} lần`}
                </span>
                <span
                  className={cn(
                    "text-xs font-bold sm:text-right",
                    p.step >= 4 ? "text-success" : "text-muted-foreground",
                  )}
                >
                  {FUNNEL_STEPS[p.step - 1]}
                </span>
                <ChevronDown className="size-4 text-muted-foreground transition-transform group-open:rotate-180 max-sm:hidden" />
              </summary>
              <ol className="mb-4 space-y-1.5 rounded-2xl bg-secondary/50 p-4 text-sm">
                {p.steps.map((s, i) => (
                  <li key={i} className="flex gap-3">
                    <time className="w-24 shrink-0 text-muted-foreground tabular-nums">
                      {when(s.at)}
                    </time>
                    <span className="min-w-0 text-foreground">{stepName(s)}</span>
                  </li>
                ))}
              </ol>
            </details>
          </li>
        ))}
      </ul>
      {people.length > count && (
        <Button variant="ghost" size="sm" onClick={() => setCount(people.length)}>
          Xem {people.length} khách gần nhất
        </Button>
      )}
    </Panel>
  );
}

function SetUp() {
  return (
    <Panel title="Bật thống kê khách vãng lai">
      <ol className="mt-3 max-w-[65ch] list-decimal space-y-2 pl-5 text-sm text-foreground">
        <li>
          Mở Supabase, chọn dự án của Sonevo, vào <b>SQL Editor</b> và bấm <b>New query</b>.
        </li>
        <li>
          Dán toàn bộ nội dung tệp <code>database/visitor-analytics.sql</code> rồi bấm <b>Run</b>.
        </li>
        <li>Quay lại đây và bấm Làm mới. Số liệu được ghi từ lúc đó trở đi.</li>
      </ol>
    </Panel>
  );
}

function Panel({
  title,
  note,
  aside,
  children,
}: {
  title: string;
  note?: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="min-w-0 rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold text-foreground">{title}</h2>
        {aside}
      </div>
      {note && <p className="mt-0.5 text-xs text-muted-foreground">{note}</p>}
      {children}
    </section>
  );
}

function Figure({
  label,
  value,
  sub,
  delta,
}: {
  label: string;
  value: string;
  sub: string;
  delta?: number | null | undefined;
}) {
  return (
    <div className="bg-card p-4 sm:p-5">
      <dt className="text-sm font-semibold text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-2xl font-extrabold tracking-tight text-foreground">{value}</dd>
      <dd className="mt-1 text-xs text-muted-foreground">
        {sub}
        {typeof delta === "number" && delta !== 0 && (
          <span className={cn("block font-bold", delta > 0 ? "text-success" : "text-destructive")}>
            {delta > 0 ? "Tăng" : "Giảm"} {Math.abs(delta).toLocaleString("vi-VN")}% so với kỳ trước
          </span>
        )}
      </dd>
    </div>
  );
}

function Track({ part, whole, className }: { part: number; whole: number; className?: string }) {
  return (
    <span className={cn("block overflow-hidden rounded-r-md bg-secondary", className)} aria-hidden>
      <span
        className="block h-full rounded-r-md bg-primary"
        style={{ width: `${whole > 0 ? (part / whole) * 100 : 0}%`, minWidth: part > 0 ? 3 : 0 }}
      />
    </span>
  );
}

/** Ranked amounts. With `of`, bars and percentages are shares of all visitors. */
function Bars({
  rows,
  of,
  empty = "Chưa có số liệu.",
}: {
  rows: { label: string; value: number }[];
  of?: number;
  empty?: string;
}) {
  if (rows.length === 0) return <p className="mt-4 text-sm text-muted-foreground">{empty}</p>;
  const whole = of ?? Math.max(...rows.map((r) => r.value));
  return (
    <ul className="mt-4 space-y-3">
      {rows.map(({ label, value }) => (
        <li key={label}>
          <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 text-foreground">{label}</span>
            <span className="shrink-0 text-muted-foreground tabular-nums">
              <b className="text-foreground">{num(value)}</b>
              {of !== undefined && ` (${share(value, of)}%)`}
            </span>
          </div>
          <Track part={value} whole={whole} className="h-2" />
        </li>
      ))}
    </ul>
  );
}

function Choice<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex rounded-xl border border-border bg-card p-1"
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors",
            value === o.value
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
