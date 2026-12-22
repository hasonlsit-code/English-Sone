import { createFileRoute } from "@tanstack/react-router";

import { TUTOR_LIMITS, sanitizeTutorRequest, systemPrompt } from "@/lib/tutor";

/**
 * POST /api/chat – Sona, the AI tutor.
 * Server-only: the Gemini key (GEMINI_API_KEY) never reaches the browser.
 * Requires a signed-in learner (Supabase access token in Authorization).
 * Streams plain text deltas back to the client.
 */

/** Fast, non-thinking models first. Override with GEMINI_MODEL. */
const FALLBACK_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-flash-lite-latest",
  "gemini-flash-latest",
];

const env = (k: string) => (typeof process !== "undefined" ? process.env[k] : undefined);

const recent = new Map<string, number[]>();
function rateLimited(uid: string) {
  const now = Date.now();
  const hits = (recent.get(uid) ?? []).filter((t) => now - t < 60_000);
  if (hits.length >= TUTOR_LIMITS.perMinute) return true;
  hits.push(now);
  recent.set(uid, hits);
  if (recent.size > 5000) recent.clear();
  return false;
}

function fail(status: number, message: string) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}

async function verifyUser(request: Request): Promise<string | null> {
  const url = (env("SUPABASE_URL") ?? env("VITE_SUPABASE_URL"))?.replace(/\/+$/, "");
  const key = env("SUPABASE_PUBLISHABLE_KEY") ?? env("VITE_SUPABASE_PUBLISHABLE_KEY");
  const auth = request.headers.get("authorization") ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!url || !key || token.split(".").length !== 3) return null;
  const res = await fetch(`${url}/auth/v1/user`, {
    headers: { apikey: key, Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return null;
  const user = (await res.json()) as { id?: string };
  return user.id ?? null;
}

async function handle(request: Request): Promise<Response> {
  const apiKey = env("GEMINI_API_KEY");
  if (!apiKey) {
    return fail(503, "Trợ lý AI chưa được bật. Quản trị viên cần thêm GEMINI_API_KEY.");
  }

  let uid: string | null = null;
  try {
    uid = await verifyUser(request);
  } catch {
    uid = null;
  }
  if (!uid) return fail(401, "Bạn cần đăng nhập để trò chuyện với Sona.");
  if (rateLimited(uid)) return fail(429, "Bạn gửi hơi nhanh, đợi một chút rồi thử lại nhé.");

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail(400, "Yêu cầu không hợp lệ.");
  }
  const req = sanitizeTutorRequest(body);
  if (typeof req === "string") return fail(400, req);

  const payload = JSON.stringify({
    systemInstruction: { parts: [{ text: systemPrompt(req.mode, req.context) }] },
    contents: req.messages.map((m) => ({ role: m.role, parts: [{ text: m.text }] })),
    generationConfig: {
      temperature: req.mode === "roleplay" || req.mode === "mission" ? 0.8 : 0.55,
      maxOutputTokens: 1200,
    },
  });
  // Google retires model versions for new keys; fall back when one is not found.
  const models = [
    ...new Set([env("GEMINI_MODEL"), ...FALLBACK_MODELS].filter(Boolean)),
  ] as string[];
  let upstream: Response | null = null;
  for (const model of models) {
    upstream = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`,
      {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
        body: payload,
      },
    ).catch(() => null);
    if (upstream?.status !== 404) break;
    console.error("[tutor] model not available:", model);
  }

  if (!upstream || !upstream.ok || !upstream.body) {
    const status = upstream?.status ?? 502;
    if (upstream)
      console.error("[tutor] Gemini error", status, (await upstream.text()).slice(0, 500));
    return fail(
      status === 429 ? 429 : 502,
      status === 429
        ? "Sona đang quá tải, thử lại sau ít phút nhé."
        : "Sona đang gặp sự cố kết nối, thử lại sau nhé.",
    );
  }

  // Gemini SSE → plain text deltas.
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffer = "";
  const reader = upstream.body.getReader();
  const stream = new ReadableStream<Uint8Array>({
    async pull(controller) {
      // Keep reading until something is sent or upstream ends: a pull that enqueues
      // nothing is not called again, which would leave the response hanging.
      for (;;) {
        const { done, value } = await reader.read();
        if (done) {
          controller.close();
          return;
        }
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        let sent = false;
        for (const line of lines) {
          if (!line.startsWith("data:")) continue;
          try {
            const data = JSON.parse(line.slice(5)) as {
              candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[];
            };
            const text = (data.candidates?.[0]?.content?.parts ?? [])
              .filter((p) => !p.thought)
              .map((p) => p.text ?? "")
              .join("");
            if (text) {
              controller.enqueue(encoder.encode(text));
              sent = true;
            }
          } catch {
            /* partial line – ignore */
          }
        }
        if (sent) return;
      }
    },
    cancel() {
      void reader.cancel();
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
      "x-accel-buffering": "no",
    },
  });
}

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: ({ request }) => handle(request),
    },
  },
});
