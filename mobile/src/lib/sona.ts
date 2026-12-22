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

export async function transcribeAudio(
  audioBase64: string,
  mimeType = "audio/mp4",
  lang = "en-US",
): Promise<string> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Bạn cần đăng nhập để sử dụng chấm phát âm.");

  const res = await fetch(`${API_BASE}/api/chat`, {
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
