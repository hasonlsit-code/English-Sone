import { createFileRoute } from "@tanstack/react-router";

import { getGuestTrial } from "@/lib/guest-trial";
import {
  buildSpeakingEvalPrompt,
  sanitizeSpeakingEvalResponse,
  type SpeakingPracticeStyle,
} from "@/lib/speaking-eval";
import { TUTOR_LIMITS, sanitizeTutorRequest, systemPrompt } from "@/lib/tutor";

/**
 * POST /api/chat – Sona AI tutor & short speech transcription for iOS/web.
 * Server-only: the Gemini key (GEMINI_API_KEY) never reaches the browser or mobile client.
 * Requires a signed-in learner (Supabase access token in Authorization).
 */

/** Fast, non-thinking models first. Override with GEMINI_MODEL. */
const FALLBACK_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-flash-lite-latest",
  "gemini-flash-latest",
];

const MAX_AUDIO_B64_CHARS = 2_200_000; // ~1.6 MB raw audio (~20s voice clip)
const MAX_GUEST_AUDIO_B64_CHARS = 1_650_000; // ~1.2 MB raw audio (~15s voice clip)
const ALLOWED_AUDIO_MIMES = new Set([
  "audio/mp4",
  "audio/m4a",
  "audio/x-m4a",
  "audio/aac",
  "audio/webm",
  "audio/wav",
  "audio/mpeg",
  "audio/ogg",
]);

const env = (k: string) => (typeof process !== "undefined" ? process.env[k] : undefined);

const recent = new Map<string, number[]>();
function rateLimited(uid: string, limit = TUTOR_LIMITS.perMinute) {
  const now = Date.now();
  const hits = (recent.get(uid) ?? []).filter((t) => now - t < 60_000);
  if (hits.length >= limit) return true;
  hits.push(now);
  recent.set(uid, hits);
  if (recent.size > 5000) recent.clear();
  return false;
}

const guestHits = new Map<string, number[]>();
function guestRateLimited(ip: string): boolean {
  const now = Date.now();
  const dayHits = (guestHits.get(ip) ?? []).filter((t) => now - t < 86_400_000);
  const shortHits = dayHits.filter((t) => now - t < 600_000);
  if (shortHits.length >= 3 || dayHits.length >= 8) return true;
  dayHits.push(now);
  guestHits.set(ip, dayHits);
  if (guestHits.size > 5000) guestHits.clear();
  return false;
}

function clientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) {
    const first = fwd.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  return (
    request.headers.get("x-real-ip")?.trim().slice(0, 64) ??
    request.headers.get("cf-connecting-ip")?.trim().slice(0, 64) ??
    "anon"
  );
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

function modelList(): string[] {
  return [...new Set([env("GEMINI_MODEL"), ...FALLBACK_MODELS].filter(Boolean))] as string[];
}

async function safeLogAi(
  entry: {
    userId: string | null;
    ipHash?: string | null;
    action: string;
    model: string;
    promptTokens?: number;
    outputTokens?: number;
    latencyMs: number;
    statusCode: number;
    platform: "web" | "ios" | "android";
  },
  bearerToken?: string | null,
) {
  try {
    const { logAiUsage } = await import("@/lib/admin.server");
    await logAiUsage(entry, bearerToken);
  } catch {
    /* ignore */
  }
}

function readPlatformHeader(request: Request): "web" | "ios" | "android" {
  const raw = (request.headers.get("x-sonevo-platform") ?? "").toLowerCase().trim();
  if (raw === "ios" || raw === "android" || raw === "web") return raw;
  return "web";
}

interface UsageMeta {
  promptTokenCount?: number;
  candidatesTokenCount?: number;
}

async function handleTranscribe(
  body: Record<string, unknown>,
  apiKey: string,
  meta: { userId: string; platform: "web" | "ios" | "android"; bearerToken: string | null },
): Promise<Response> {
  const startedAt = Date.now();
  const rawAudio = typeof body["audioBase64"] === "string" ? body["audioBase64"].trim() : "";
  const rawMime =
    typeof body["mimeType"] === "string"
      ? (body["mimeType"].split(";")[0] ?? "audio/mp4").toLowerCase().trim()
      : "audio/mp4";
  const lang = typeof body["lang"] === "string" ? body["lang"] : "en-US";

  if (!rawAudio || rawAudio.length < 100) return fail(400, "Không nhận được dữ liệu âm thanh.");
  if (rawAudio.length > MAX_AUDIO_B64_CHARS)
    return fail(413, "Đoạn ghi âm hơi dài, hãy nói ngắn gọn dưới 15 giây nhé.");

  const mimeType = ALLOWED_AUDIO_MIMES.has(rawMime)
    ? rawMime === "audio/x-m4a" || rawMime === "audio/m4a"
      ? "audio/mp4"
      : rawMime
    : "audio/mp4";

  const instruction = lang.startsWith("vi")
    ? "Chép lại chính xác lời nói tiếng Việt trong đoạn âm thanh này thành một dòng văn bản thuần. Không giải thích, không thêm dấu ngoặc kép hay markdown. Nếu không có tiếng người nói, trả về chuỗi rỗng."
    : "Transcribe the spoken English in this audio clip verbatim as plain text. Preserve the speaker's actual spoken words without silently fixing grammar errors. Return ONLY the transcript with no quotes, labels, or markdown. If silent or unintelligible, return an empty string.";

  const payload = JSON.stringify({
    contents: [
      {
        role: "user",
        parts: [{ text: instruction }, { inlineData: { mimeType, data: rawAudio } }],
      },
    ],
    generationConfig: {
      temperature: 0,
      maxOutputTokens: 200,
    },
  });

  let upstream: Response | null = null;
  let usedModel = modelList()[0] ?? "";
  for (const model of modelList()) {
    usedModel = model;
    upstream = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
        body: payload,
      },
    ).catch(() => null);
    if (upstream?.status !== 404) break;
  }

  if (!upstream || !upstream.ok) {
    const status = upstream?.status ?? 502;
    void safeLogAi(
      {
        userId: meta.userId,
        action: "transcribe",
        model: usedModel,
        latencyMs: Date.now() - startedAt,
        statusCode: status,
        platform: meta.platform,
      },
      meta.bearerToken,
    );
    return fail(
      status === 429 ? 429 : 502,
      status === 429
        ? "Hệ thống nhận diện đang bận, thử lại sau vài giây nhé."
        : "Không nhận diện được đoạn ghi âm, thử nói rõ hơn nhé.",
    );
  }

  const data = (await upstream.json().catch(() => ({}))) as {
    candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[];
    usageMetadata?: UsageMeta;
  };
  void safeLogAi(
    {
      userId: meta.userId,
      action: "transcribe",
      model: usedModel,
      promptTokens: data.usageMetadata?.promptTokenCount ?? 0,
      outputTokens: data.usageMetadata?.candidatesTokenCount ?? 0,
      latencyMs: Date.now() - startedAt,
      statusCode: 200,
      platform: meta.platform,
    },
    meta.bearerToken,
  );
  const transcript = (data.candidates?.[0]?.content?.parts ?? [])
    .filter((p) => !p.thought)
    .map((p) => p.text ?? "")
    .join(" ")
    .replace(/^["'“”]+|["'“”]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();

  return new Response(JSON.stringify({ text: transcript }), {
    status: 200,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

interface VoiceTurnResponse {
  silent: boolean;
  userText: string;
  replyEn: string;
  replyVi: string;
  tipVi: string | null;
  betterEn: string | null;
  suggestions: string[];
}

function cleanJsonText(raw: string): string {
  return raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

async function handleVoiceTurn(
  body: Record<string, unknown>,
  apiKey: string,
  meta: { userId: string; platform: "web" | "ios" | "android"; bearerToken: string | null },
): Promise<Response> {
  const startedAt = Date.now();
  const rawAudio = typeof body["audioBase64"] === "string" ? body["audioBase64"].trim() : "";
  const rawMime =
    typeof body["mimeType"] === "string"
      ? (body["mimeType"].split(";")[0] ?? "audio/mp4").toLowerCase().trim()
      : "audio/mp4";
  const textFallback = typeof body["text"] === "string" ? body["text"].trim().slice(0, 400) : "";

  if (!textFallback) {
    if (!rawAudio || rawAudio.length < 100) return fail(400, "Không nhận được dữ liệu âm thanh.");
    if (rawAudio.length > MAX_AUDIO_B64_CHARS) {
      return fail(413, "Lượt nói hơi dài, hãy nói ngắn gọn dưới 18 giây nhé.");
    }
  }

  const mimeType = ALLOWED_AUDIO_MIMES.has(rawMime)
    ? rawMime === "audio/x-m4a" || rawMime === "audio/m4a"
      ? "audio/mp4"
      : rawMime
    : "audio/mp4";

  const str = (v: unknown, max: number) =>
    typeof v === "string" && v.trim() ? v.trim().slice(0, max) : "";

  const scenario = str(body["scenario"], 220) || "Free friendly English conversation";
  const role = str(body["role"], 120) || "Friendly native English speaking partner";
  const level = str(body["level"], 40) || "A2-B1";
  const name = str(body["name"], 60);
  const rawHistory = Array.isArray(body["history"]) ? body["history"].slice(-10) : [];
  const historyLines = rawHistory
    .filter((m): m is { role?: unknown; text?: unknown } => Boolean(m && typeof m === "object"))
    .map((m) => {
      const who = m.role === "user" ? "Learner" : "Sona";
      const txt = typeof m.text === "string" ? m.text.trim().slice(0, 300) : "";
      return txt ? `${who}: ${txt}` : "";
    })
    .filter(Boolean)
    .join("\n");

  const systemText = `You are Sona, a warm, natural native English speaking partner having a real-time spoken voice call with a Vietnamese learner.
Scenario: ${scenario}
Your role: ${role}
Learner level: ${level}${name ? ` | Learner name: ${name}` : ""}

Return ONLY valid JSON matching this exact shape:
{
  "silent": false,
  "userText": "exact verbatim transcript of what the learner said (do not silently fix grammar)",
  "replyEn": "your natural spoken English reply: 1-2 short conversational sentences (max 30 words), warm and realistic, ending with a natural follow-up question. Plain text only, no markdown or asterisks.",
  "replyVi": "natural Vietnamese translation of replyEn",
  "tipVi": "at most 1 short Vietnamese coaching tip (max 18 words) if the learner made a noticeable Vietlish/grammar mistake or spoke Vietnamese; otherwise null",
  "betterEn": "a short natural native way to say what the learner meant (only if tipVi is non-null, otherwise null)",
  "suggestions": ["short natural English reply option 1 for learner's next turn", "slightly richer English reply option 2"]
}

Rules:
- If the audio contains no intelligible speech (silence, noise, coughing), return {"silent":true,"userText":"","replyEn":"","replyVi":"","tipVi":null,"betterEn":null,"suggestions":[]}.
- If the learner speaks Vietnamese, transcribe it in userText, gently give the English phrase in betterEn + tipVi, and still reply naturally in English in replyEn so the conversation continues.
- Never mention being an AI or break character. Keep replyEn concise for snappy live speech.`;

  const promptPart = historyLines
    ? `Conversation so far:\n${historyLines}\n\nNow respond to the learner's latest spoken turn below.`
    : "Respond to the learner's latest spoken turn below.";

  const userParts: Record<string, unknown>[] = [{ text: promptPart }];
  if (textFallback) {
    userParts.push({ text: `Learner said: "${textFallback}"` });
  } else {
    userParts.push({ inlineData: { mimeType, data: rawAudio } });
  }

  const payload = JSON.stringify({
    systemInstruction: { parts: [{ text: systemText }] },
    contents: [{ role: "user", parts: userParts }],
    generationConfig: {
      temperature: 0.65,
      maxOutputTokens: 500,
      responseMimeType: "application/json",
    },
  });

  let upstream: Response | null = null;
  let usedModel = modelList()[0] ?? "";
  for (const model of modelList()) {
    usedModel = model;
    upstream = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
        body: payload,
      },
    ).catch(() => null);
    if (upstream?.status !== 404) break;
  }

  if (!upstream || !upstream.ok) {
    const status = upstream?.status ?? 502;
    void safeLogAi(
      {
        userId: meta.userId,
        action: "voice_turn",
        model: usedModel,
        latencyMs: Date.now() - startedAt,
        statusCode: status,
        platform: meta.platform,
      },
      meta.bearerToken,
    );
    return fail(
      status === 429 ? 429 : 502,
      status === 429
        ? "Sona đang hơi bận, thử nói lại sau vài giây nhé."
        : "Kết nối hội thoại bị gián đoạn, thử nói lại nhé.",
    );
  }

  const data = (await upstream.json().catch(() => ({}))) as {
    candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[];
    usageMetadata?: UsageMeta;
  };
  void safeLogAi(
    {
      userId: meta.userId,
      action: "voice_turn",
      model: usedModel,
      promptTokens: data.usageMetadata?.promptTokenCount ?? 0,
      outputTokens: data.usageMetadata?.candidatesTokenCount ?? 0,
      latencyMs: Date.now() - startedAt,
      statusCode: 200,
      platform: meta.platform,
    },
    meta.bearerToken,
  );
  const rawText = (data.candidates?.[0]?.content?.parts ?? [])
    .filter((p) => !p.thought)
    .map((p) => p.text ?? "")
    .join("");

  let parsed: Partial<VoiceTurnResponse> | null = null;
  try {
    parsed = JSON.parse(cleanJsonText(rawText)) as Partial<VoiceTurnResponse>;
  } catch {
    parsed = null;
  }

  if (!parsed) {
    return fail(502, "Sona chưa nghe rõ lượt vừa rồi, bạn thử nói lại nhé.");
  }

  const userText = typeof parsed.userText === "string" ? parsed.userText.trim() : textFallback;
  const silent = Boolean(parsed.silent) || !userText;
  const replyEn =
    typeof parsed.replyEn === "string" ? parsed.replyEn.replace(/\*\*/g, "").trim() : "";
  const replyVi = typeof parsed.replyVi === "string" ? parsed.replyVi.trim() : "";
  const tipVi =
    typeof parsed.tipVi === "string" && parsed.tipVi.trim() ? parsed.tipVi.trim() : null;
  const betterEn =
    tipVi && typeof parsed.betterEn === "string" && parsed.betterEn.trim()
      ? parsed.betterEn.replace(/\*\*/g, "").trim()
      : null;
  const suggestions = Array.isArray(parsed.suggestions)
    ? parsed.suggestions
        .filter((s): s is string => typeof s === "string" && s.trim().length > 1)
        .slice(0, 2)
        .map((s) => s.replace(/\*\*/g, "").trim())
    : [];

  const result: VoiceTurnResponse = {
    silent,
    userText,
    replyEn,
    replyVi,
    tipVi,
    betterEn,
    suggestions,
  };

  return new Response(JSON.stringify(result), {
    status: 200,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

const VALID_STYLES = new Set<SpeakingPracticeStyle>(["shadow", "recall", "personalize"]);

async function handleEvaluateSpeaking(
  body: Record<string, unknown>,
  apiKey: string,
  meta: { userId: string; platform: "web" | "ios" | "android"; bearerToken: string | null },
): Promise<Response> {
  const startedAt = Date.now();
  const rawAudio = typeof body["audioBase64"] === "string" ? body["audioBase64"].trim() : "";
  const rawMime =
    typeof body["mimeType"] === "string"
      ? (body["mimeType"].split(";")[0] ?? "audio/mp4").toLowerCase().trim()
      : "audio/mp4";
  const textInput = typeof body["text"] === "string" ? body["text"].trim().slice(0, 400) : "";

  const mode: "audio" | "text" = rawAudio ? "audio" : "text";
  if (mode === "audio") {
    if (rawAudio.length < 100) return fail(400, "Không nhận được dữ liệu âm thanh.");
    if (rawAudio.length > MAX_AUDIO_B64_CHARS) {
      return fail(413, "Đoạn ghi âm hơi dài, hãy nói ngắn gọn dưới 18 giây nhé.");
    }
  } else if (!textInput) {
    return fail(400, "Hãy ghi âm hoặc nhập câu trả lời trước khi chấm điểm.");
  }

  const str = (v: unknown, max: number) =>
    typeof v === "string" && v.trim() ? v.trim().slice(0, max) : undefined;

  const targetEn = str(body["targetEn"], 320);
  if (!targetEn) return fail(400, "Thiếu câu mục tiêu để chấm điểm.");

  const rawStyle = typeof body["practiceStyle"] === "string" ? body["practiceStyle"].trim() : "";
  const practiceStyle: SpeakingPracticeStyle = VALID_STYLES.has(rawStyle as SpeakingPracticeStyle)
    ? (rawStyle as SpeakingPracticeStyle)
    : "shadow";

  const mimeType = ALLOWED_AUDIO_MIMES.has(rawMime)
    ? rawMime === "audio/x-m4a" || rawMime === "audio/m4a"
      ? "audio/mp4"
      : rawMime
    : "audio/mp4";

  const systemText = buildSpeakingEvalPrompt({
    targetEn,
    targetVi: str(body["targetVi"], 260),
    ipa: str(body["ipa"], 160),
    pronunciationTip: str(body["pronunciationTip"], 260),
    vietlishWrong: str(body["vietlishWrong"], 200),
    vietlishWhy: str(body["vietlishWhy"], 240),
    partnerPromptEn: str(body["partnerPromptEn"], 260),
    context: str(body["context"], 240),
    level: str(body["level"], 20),
    practiceStyle,
    patternTemplate: str(body["patternTemplate"], 180),
    mode,
  });

  const userParts: Record<string, unknown>[] = [
    {
      text:
        mode === "audio"
          ? "Listen carefully to the learner's recorded English audio below and evaluate it strictly according to the JSON rubric."
          : `Evaluate the learner's typed spoken response strictly according to the JSON rubric: "${textInput}"`,
    },
  ];
  if (mode === "audio") {
    userParts.push({ inlineData: { mimeType, data: rawAudio } });
  }

  const payload = JSON.stringify({
    systemInstruction: { parts: [{ text: systemText }] },
    contents: [{ role: "user", parts: userParts }],
    generationConfig: {
      temperature: 0.25,
      maxOutputTokens: 900,
      responseMimeType: "application/json",
    },
  });

  let upstream: Response | null = null;
  let usedModel = modelList()[0] ?? "";
  for (const model of modelList()) {
    usedModel = model;
    upstream = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
        body: payload,
      },
    ).catch(() => null);
    if (upstream?.status !== 404) break;
  }

  if (!upstream || !upstream.ok) {
    const status = upstream?.status ?? 502;
    void safeLogAi(
      {
        userId: meta.userId,
        action: "evaluate_speaking",
        model: usedModel,
        latencyMs: Date.now() - startedAt,
        statusCode: status,
        platform: meta.platform,
      },
      meta.bearerToken,
    );
    return fail(
      status === 429 ? 429 : 502,
      status === 429
        ? "AI chấm nói đang hơi bận, thử lại sau vài giây nhé."
        : "Không kết nối được với AI chấm nói, thử lại nhé.",
    );
  }

  const data = (await upstream.json().catch(() => ({}))) as {
    candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[];
    usageMetadata?: UsageMeta;
  };
  void safeLogAi(
    {
      userId: meta.userId,
      action: "evaluate_speaking",
      model: usedModel,
      promptTokens: data.usageMetadata?.promptTokenCount ?? 0,
      outputTokens: data.usageMetadata?.candidatesTokenCount ?? 0,
      latencyMs: Date.now() - startedAt,
      statusCode: 200,
      platform: meta.platform,
    },
    meta.bearerToken,
  );
  const rawText = (data.candidates?.[0]?.content?.parts ?? [])
    .filter((p) => !p.thought)
    .map((p) => p.text ?? "")
    .join("");

  let parsed: unknown = null;
  try {
    parsed = JSON.parse(cleanJsonText(rawText));
  } catch {
    parsed = null;
  }

  if (!parsed) {
    return fail(502, "AI chưa phân tích được lượt nói vừa rồi, bạn thử nói lại rõ hơn nhé.");
  }

  const result = sanitizeSpeakingEvalResponse(parsed, {
    fallbackTranscript: textInput,
    targetEn,
    mode,
  });

  return new Response(JSON.stringify(result), {
    status: 200,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

async function handleGuestSpeakingTrial(
  request: Request,
  body: Record<string, unknown>,
  apiKey: string,
  platform: "web" | "ios" | "android",
): Promise<Response> {
  const startedAt = Date.now();
  const ip = clientIp(request);
  if (guestRateLimited(ip)) {
    return fail(
      429,
      "Bạn đã dùng hết lượt nói thử miễn phí cho khách. Tạo tài khoản miễn phí để luyện nói AI không giới hạn nhé!",
    );
  }

  const trialId = typeof body["trialId"] === "string" ? body["trialId"].trim() : "";
  const scenario = getGuestTrial(trialId);
  if (!scenario) {
    return fail(400, "Tình huống nói thử không hợp lệ.");
  }

  const rawAudio = typeof body["audioBase64"] === "string" ? body["audioBase64"].trim() : "";
  const rawMime =
    typeof body["mimeType"] === "string"
      ? (body["mimeType"].split(";")[0] ?? "audio/mp4").toLowerCase().trim()
      : "audio/mp4";
  const textInput = typeof body["text"] === "string" ? body["text"].trim().slice(0, 260) : "";

  const mode: "audio" | "text" = rawAudio ? "audio" : "text";
  if (mode === "audio") {
    if (rawAudio.length < 100) return fail(400, "Không nhận được dữ liệu âm thanh.");
    if (rawAudio.length > MAX_GUEST_AUDIO_B64_CHARS) {
      return fail(413, "Đoạn nói thử hơi dài — hãy nói ngắn gọn trong khoảng 10–15 giây nhé.");
    }
  } else if (!textInput) {
    return fail(400, "Hãy bấm micro nói thử hoặc nhập câu trả lời trước nhé.");
  }

  const mimeType = ALLOWED_AUDIO_MIMES.has(rawMime)
    ? rawMime === "audio/x-m4a" || rawMime === "audio/m4a"
      ? "audio/mp4"
      : rawMime
    : "audio/mp4";

  const systemText = buildSpeakingEvalPrompt({
    targetEn: scenario.targetEn,
    targetVi: scenario.targetVi,
    ipa: scenario.ipa,
    pronunciationTip: scenario.pronunciationTip,
    vietlishWrong: scenario.vietlishWrong,
    vietlishWhy: scenario.vietlishWhy,
    partnerPromptEn: scenario.partnerPromptEn,
    context: scenario.context,
    level: scenario.level,
    practiceStyle: "shadow",
    mode,
  });

  const userParts: Record<string, unknown>[] = [
    {
      text:
        mode === "audio"
          ? "Listen carefully to the learner's recorded English audio below and evaluate it strictly according to the JSON rubric."
          : `Evaluate the learner's typed spoken response strictly according to the JSON rubric: "${textInput}"`,
    },
  ];
  if (mode === "audio") {
    userParts.push({ inlineData: { mimeType, data: rawAudio } });
  }

  const payload = JSON.stringify({
    systemInstruction: { parts: [{ text: systemText }] },
    contents: [{ role: "user", parts: userParts }],
    generationConfig: {
      temperature: 0.25,
      maxOutputTokens: 850,
      responseMimeType: "application/json",
    },
  });

  let upstream: Response | null = null;
  let usedModel = modelList()[0] ?? "";
  for (const model of modelList()) {
    usedModel = model;
    upstream = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
        body: payload,
      },
    ).catch(() => null);
    if (upstream?.status !== 404) break;
  }

  const getIpHash = async () => {
    try {
      const { hashIp } = await import("@/lib/admin.server");
      return await hashIp(ip);
    } catch {
      return null;
    }
  };

  if (!upstream || !upstream.ok) {
    const status = upstream?.status ?? 502;
    void getIpHash().then((ipHash) =>
      safeLogAi({
        userId: null,
        ipHash,
        action: "guest_speaking_trial",
        model: usedModel,
        latencyMs: Date.now() - startedAt,
        statusCode: status,
        platform,
      }),
    );
    return fail(
      status === 429 ? 429 : 502,
      status === 429
        ? "AI chấm nói đang hơi bận, thử lại sau vài giây nhé."
        : "Không kết nối được với AI chấm nói, thử lại nhé.",
    );
  }

  const data = (await upstream.json().catch(() => ({}))) as {
    candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[];
    usageMetadata?: UsageMeta;
  };
  void getIpHash().then((ipHash) =>
    safeLogAi({
      userId: null,
      ipHash,
      action: "guest_speaking_trial",
      model: usedModel,
      promptTokens: data.usageMetadata?.promptTokenCount ?? 0,
      outputTokens: data.usageMetadata?.candidatesTokenCount ?? 0,
      latencyMs: Date.now() - startedAt,
      statusCode: 200,
      platform,
    }),
  );
  const rawText = (data.candidates?.[0]?.content?.parts ?? [])
    .filter((p) => !p.thought)
    .map((p) => p.text ?? "")
    .join("");

  let parsed: unknown = null;
  try {
    parsed = JSON.parse(cleanJsonText(rawText));
  } catch {
    parsed = null;
  }

  if (!parsed) {
    return fail(502, "AI chưa phân tích được lượt nói thử vừa rồi, bạn thử nói rõ hơn nhé.");
  }

  const result = sanitizeSpeakingEvalResponse(parsed, {
    fallbackTranscript: textInput,
    targetEn: scenario.targetEn,
    mode,
  });

  return new Response(JSON.stringify(result), {
    status: 200,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

async function handle(request: Request): Promise<Response> {
  const apiKey = env("GEMINI_API_KEY");
  if (!apiKey) {
    return fail(503, "Trợ lý AI chưa được bật. Quản trị viên cần thêm GEMINI_API_KEY.");
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail(400, "Yêu cầu không hợp lệ.");
  }

  const platform = readPlatformHeader(request);
  const action =
    body && typeof body === "object" ? (body as Record<string, unknown>)["action"] : undefined;

  // Anonymous curated 10–15s speaking trial (strict allowlist + IP rate limit).
  if (action === "guest_speaking_trial" && body && typeof body === "object") {
    return handleGuestSpeakingTrial(request, body as Record<string, unknown>, apiKey, platform);
  }

  let uid: string | null = null;
  try {
    uid = await verifyUser(request);
  } catch {
    uid = null;
  }
  if (!uid) return fail(401, "Bạn cần đăng nhập để trò chuyện với Sona.");

  const rawAuthHeader = request.headers.get("authorization") ?? "";
  const bearerToken = rawAuthHeader.startsWith("Bearer ") ? rawAuthHeader.slice(7).trim() : null;

  try {
    const { checkUserAiAccess } = await import("@/lib/admin.server");
    const access = await checkUserAiAccess(uid, bearerToken);
    if (!access.allowed) return fail(access.status, access.message);
  } catch {
    /* fail open if admin module or DB schema is unavailable */
  }

  const limit =
    action === "evaluate_speaking" || action === "transcribe" ? 24 : TUTOR_LIMITS.perMinute;
  if (rateLimited(uid, limit)) {
    return fail(429, "Bạn gửi hơi nhanh, đợi một chút rồi thử lại nhé.");
  }

  if (body && typeof body === "object") {
    if (action === "transcribe") {
      return handleTranscribe(body as Record<string, unknown>, apiKey, {
        userId: uid,
        platform,
        bearerToken,
      });
    }
    if (action === "voice_turn") {
      return handleVoiceTurn(body as Record<string, unknown>, apiKey, {
        userId: uid,
        platform,
        bearerToken,
      });
    }
    if (action === "evaluate_speaking") {
      return handleEvaluateSpeaking(body as Record<string, unknown>, apiKey, {
        userId: uid,
        platform,
        bearerToken,
      });
    }
  }

  const req = sanitizeTutorRequest(body);
  if (typeof req === "string") return fail(400, req);

  const startedAt = Date.now();
  const payload = JSON.stringify({
    systemInstruction: { parts: [{ text: systemPrompt(req.mode, req.context) }] },
    contents: req.messages.map((m) => ({ role: m.role, parts: [{ text: m.text }] })),
    generationConfig: {
      temperature: req.mode === "roleplay" || req.mode === "mission" ? 0.8 : 0.55,
      maxOutputTokens: 1200,
    },
  });
  // Google retires model versions for new keys; fall back when one is not found.
  let upstream: Response | null = null;
  let usedModel = modelList()[0] ?? "";
  for (const model of modelList()) {
    usedModel = model;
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
    void safeLogAi(
      {
        userId: uid,
        action: "chat",
        model: usedModel,
        latencyMs: Date.now() - startedAt,
        statusCode: status,
        platform,
      },
      bearerToken,
    );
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
  let promptTokens = 0;
  let outputTokens = 0;
  let logged = false;
  const finishLog = () => {
    if (logged) return;
    logged = true;
    void safeLogAi(
      {
        userId: uid,
        action: "chat",
        model: usedModel,
        promptTokens,
        outputTokens,
        latencyMs: Date.now() - startedAt,
        statusCode: 200,
        platform,
      },
      bearerToken,
    );
  };
  const reader = upstream.body.getReader();
  const stream = new ReadableStream<Uint8Array>({
    async pull(controller) {
      // Keep reading until something is sent or upstream ends: a pull that enqueues
      // nothing is not called again, which would leave the response hanging.
      for (;;) {
        const { done, value } = await reader.read();
        if (done) {
          finishLog();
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
              usageMetadata?: UsageMeta;
            };
            if (data.usageMetadata) {
              if (typeof data.usageMetadata.promptTokenCount === "number") {
                promptTokens = data.usageMetadata.promptTokenCount;
              }
              if (typeof data.usageMetadata.candidatesTokenCount === "number") {
                outputTokens = data.usageMetadata.candidatesTokenCount;
              }
            }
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
      finishLog();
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
