import type { TutorContext, TutorMessage, TutorMode } from "@/lib/tutor";
import { supabase } from "./supabase";

const API_BASE = (process.env["EXPO_PUBLIC_API_BASE_URL"] ?? "https://sonevo.vercel.app").replace(
  /\/+$/,
  "",
);

export async function askSona(params: {
  mode: TutorMode;
  messages: TutorMessage[];
  context?: TutorContext;
}): Promise<string> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Bạn cần đăng nhập để trò chuyện với Sona.");

  const res = await fetch(`${API_BASE}/api/chat`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      mode: params.mode,
      messages: params.messages,
      context: params.context,
    }),
  });

  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error ?? "Sona chưa trả lời được, thử lại sau nhé.");
  }

  const text = await res.text();
  if (!text.trim()) throw new Error("Sona chưa trả lời được, thử lại sau nhé.");
  return text.trim();
}

async function voiceRequest(url: string, options: RequestInit) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch {
    throw new Error(
      controller.signal.aborted
        ? "Sona phản hồi quá lâu. Hãy thử lại."
        : "Kết nối bị gián đoạn. Hãy thử lại.",
    );
  } finally {
    clearTimeout(timer);
  }
}

export async function transcribeAudio(
  audioBase64: string,
  mimeType = "audio/mp4",
  lang = "en-US",
): Promise<string> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Bạn cần đăng nhập để sử dụng chấm phát âm.");

  const res = await voiceRequest(`${API_BASE}/api/chat`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      action: "transcribe",
      audioBase64,
      mimeType,
      lang,
    }),
  });

  const body = (await res.json().catch(() => ({}))) as { text?: string; error?: string };
  if (!res.ok) {
    throw new Error(body.error ?? "Không nhận diện được giọng nói, hãy thử nói rõ hơn nhé.");
  }
  return (body.text ?? "").trim();
}

export interface VoiceTurnResult {
  silent: boolean;
  userText: string;
  replyEn: string;
  replyVi: string;
  tipVi: string | null;
  betterEn: string | null;
  suggestions: string[];
}

export async function sendVoiceTurn(params: {
  audioBase64?: string;
  mimeType?: string;
  text?: string;
  scenario: string;
  role: string;
  level?: string;
  name?: string;
  history: { role: "user" | "model"; text: string }[];
}): Promise<VoiceTurnResult> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Bạn cần đăng nhập để gọi thoại cùng Sona.");

  const res = await voiceRequest(`${API_BASE}/api/chat`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      action: "voice_turn",
      audioBase64: params.audioBase64,
      mimeType: params.mimeType ?? "audio/mp4",
      text: params.text,
      scenario: params.scenario,
      role: params.role,
      level: params.level,
      name: params.name,
      history: params.history.slice(-10),
    }),
  });

  const body = (await res.json().catch(() => ({}))) as Partial<VoiceTurnResult> & {
    error?: string;
  };
  if (!res.ok) {
    throw new Error(body.error ?? "Sona chưa phản hồi được, thử nói lại nhé.");
  }

  return {
    silent: Boolean(body.silent),
    userText: body.userText ?? "",
    replyEn: body.replyEn ?? "",
    replyVi: body.replyVi ?? "",
    tipVi: body.tipVi ?? null,
    betterEn: body.betterEn ?? null,
    suggestions: Array.isArray(body.suggestions) ? body.suggestions : [],
  };
}
