import { createFileRoute } from "@tanstack/react-router";

import { deviceOf } from "@/lib/visitor-report";
import type { VisitorPayload } from "@/lib/visitors";

const MAX_BODY = 12_000;
/** Phones in Viet Nam often share one address, so this is generous; the database caps the rest. */
const PER_ADDRESS = 600;
const WINDOW_MS = 600_000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const BOT =
  /bot|crawl|spider|slurp|preview|lighthouse|headless|facebookexternalhit|monitor|curl|wget|python|axios|node-fetch/i;

const env = (k: string) => (typeof process !== "undefined" ? process.env[k] : undefined);
const hits = new Map<string, { count: number; until: number }>();

function tooMany(address: string): boolean {
  const now = Date.now();
  const entry = hits.get(address);
  if (!entry || entry.until < now) {
    if (hits.size > 5000) hits.clear();
    hits.set(address, { count: 1, until: now + WINDOW_MS });
    return false;
  }
  return ++entry.count > PER_ADDRESS;
}

function placeName(value: string | null): string {
  try {
    return decodeURIComponent(value ?? "");
  } catch {
    return "";
  }
}

/** Pages only: anything after ? or # can carry private values. */
const cleanPath = (value: unknown) =>
  typeof value === "string" && value.startsWith("/") ? value.split(/[?#]/)[0]! : "";

async function record(request: Request): Promise<void> {
  const agent = request.headers.get("user-agent") ?? "";
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host || new URL(origin).host !== host || !agent || BOT.test(agent)) return;
  // Used only to slow down floods, in memory; never stored.
  if (tooMany(request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "?")) return;

  const text = await request.text();
  if (text.length > MAX_BODY) return;
  const body = JSON.parse(text) as Partial<VisitorPayload> | null;
  if (!body || !UUID.test(String(body.visitor)) || !UUID.test(String(body.session))) return;
  if (!Array.isArray(body.events)) return;

  const url = (env("SUPABASE_URL") ?? env("VITE_SUPABASE_URL"))?.replace(/\/+$/, "");
  const key = env("SUPABASE_PUBLISHABLE_KEY") ?? env("VITE_SUPABASE_PUBLISHABLE_KEY");
  if (!url || !key) return;
  await fetch(`${url}/rest/v1/rpc/track_visitor`, {
    method: "POST",
    headers: { apikey: key, "content-type": "application/json" },
    body: JSON.stringify({
      p_visitor: body.visitor,
      p_session: body.session,
      p_events: body.events.slice(0, 30).map((e) => ({
        name: e?.name,
        path: cleanPath(e?.path),
        detail: typeof e?.detail === "string" ? e.detail : "",
        seconds: e?.seconds,
      })),
      p_source: typeof body.source === "string" ? body.source : "",
      p_device: deviceOf(agent),
      p_country: request.headers.get("x-vercel-ip-country") ?? "",
      p_city: placeName(request.headers.get("x-vercel-ip-city")),
    }),
    signal: AbortSignal.timeout(5_000),
  });
}

export const Route = createFileRoute("/api/visit")({
  server: {
    handlers: {
      // Counting must never disturb a visitor, so every outcome looks the same from outside.
      POST: async ({ request }) => {
        await record(request).catch(() => undefined);
        return new Response(null, { status: 204 });
      },
    },
  },
});
