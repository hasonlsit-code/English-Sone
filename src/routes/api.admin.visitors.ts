import { createFileRoute } from "@tanstack/react-router";

import { getRangeWindow, shiftDateString, type AdminRange } from "@/lib/admin-metrics";
import type { AdminVisitorsResponse, VisitorReport } from "@/lib/visitor-report";

const VALID_RANGES = new Set<string>(["today", "7d", "30d", "90d", "all"]);

async function handle(request: Request): Promise<Response> {
  const { callAdminRpc, jsonResponse } = await import("@/lib/admin.server");
  const raw = new URL(request.url).searchParams.get("range") ?? "";
  const range = (VALID_RANGES.has(raw) ? raw : "7d") as AdminRange;
  const { today, startDate, prevStartDate, prevEndDate } = getRangeWindow(range);

  const [current, before] = await Promise.all([
    callAdminRpc<VisitorReport>(request, "admin_visitor_report", {
      p_from: startDate,
      p_to: today,
    }),
    prevStartDate
      ? callAdminRpc<VisitorReport>(request, "admin_visitor_report", {
          p_from: prevStartDate,
          p_to: prevEndDate,
        })
      : null,
  ]);
  if (!current.ok) {
    const missing = current.setupIssue === "MISSING_SCHEMA";
    return jsonResponse(
      {
        error: missing ? "Chưa bật thống kê khách vãng lai." : current.error,
        ...(current.setupIssue ? { setupIssue: current.setupIssue } : {}),
      },
      current.status,
    );
  }

  const firstDay = current.data.daily[0]?.day ?? today;
  const response: AdminVisitorsResponse = {
    ...current.data,
    range,
    from:
      startDate ?? (firstDay < shiftDateString(today, -6) ? firstDay : shiftDateString(today, -6)),
    to: today,
    previous: before?.ok ? before.data.kpis : null,
  };
  return jsonResponse(response);
}

export const Route = createFileRoute("/api/admin/visitors")({
  server: { handlers: { GET: ({ request }) => handle(request) } },
});
