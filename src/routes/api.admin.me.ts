import { createFileRoute } from "@tanstack/react-router";

import type { AdminMeResponse } from "@/lib/admin-metrics";

async function handle(request: Request): Promise<Response> {
  const { callAdminRpc, jsonResponse } = await import("@/lib/admin.server");

  const res = await callAdminRpc<AdminMeResponse>(request, "admin_check_me");
  if (!res.ok) {
    if (res.status === 401) {
      const anon: AdminMeResponse = { isAdmin: false, role: "user", status: "active" };
      return jsonResponse(anon, 200);
    }
    const failRes: AdminMeResponse = {
      isAdmin: false,
      role: "user",
      status: "active",
      ...(res.setupIssue ? { setupIssue: res.setupIssue } : {}),
    };
    return jsonResponse(failRes, 200);
  }

  return jsonResponse(res.data, 200);
}

export const Route = createFileRoute("/api/admin/me")({
  server: {
    handlers: {
      GET: ({ request }) => handle(request),
    },
  },
});
