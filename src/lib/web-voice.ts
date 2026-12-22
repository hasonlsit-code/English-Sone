import { supabase } from "@/integrations/supabase/client";
import type { SpeakingEvaluation, SpeakingPracticeStyle } from "@/lib/speaking-eval";

export interface WebVoiceTurnResult {
  silent: boolean;
  userText: string;
  replyEn: string;
  replyVi: string;
  tipVi: string | null;
  betterEn: string | null;
  suggestions: string[];
}

export function canRecordWebAudio(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof navigator !== "undefined" &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== "undefined"
  );
}

/** Pick a MediaRecorder MIME type supported by iOS Safari (audio/mp4) or Chrome/Firefox (audio/webm). */
export function pickRecorderMimeType(): string {
  if (typeof MediaRecorder === "undefined" || typeof MediaRecorder.isTypeSupported !== "function") {
    return "";
  }
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4;codecs=mp4a.40.2",
    "audio/mp4",
    "audio/ogg;codecs=opus",
  ];
  for (const mime of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(mime)) return mime;
    } catch {
      /* ignore */
    }
  }
  return "";
}

/**
 * Unlock iOS Safari Web Speech Synthesis inside a direct user click/tap handler
 * so subsequent async AI replies can speak aloud automatically.
 */
export function unlockWebSpeech() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    const u = new SpeechSynthesisUtterance(" ");
    u.volume = 0;
    u.rate = 2;
    window.speechSynthesis.speak(u);
  } catch {
    /* ignore */
  }
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const idx = result.indexOf(",");
      resolve(idx >= 0 ? result.slice(idx + 1) : result);
    };
    reader.onerror = () => reject(new Error("Không đọc được dữ liệu âm thanh."));
    reader.readAsDataURL(blob);
  });
}

export interface WebAudioCapture {
  stop: () => Promise<{ base64: string; mimeType: string; audioUrl: string }>;
  cancel: () => void;
}

export interface CaptureOptions {
  /** Called ~15x/sec with normalized volume level (0..1) and elapsed ms. */
  onLevel?: (level: number, elapsedMs: number) => void;
  /** Called automatically if hands-free VAD detects speech followed by silence, or max duration hits. */
  onAutoStop?: () => void;
  /** Read live hands-free flag so user can toggle mid-turn. */
  isHandsFree?: () => boolean;
  /** Create an object URL for local voice replay (caller must revoke via URL.revokeObjectURL). */
  createPlaybackUrl?: boolean;
  signal?: AbortSignal;
  onError?: (message: string) => void;
}

/**
 * Starts browser microphone recording with Web Audio AnalyserNode metering & hands-free VAD.
 * Works on iPhone Safari (including Add-to-Home-Screen PWA), Android Chrome, and Desktop browsers.
 */
export async function startWebAudioCapture(opts: CaptureOptions = {}): Promise<WebAudioCapture> {
  if (!canRecordWebAudio()) {
    throw new Error(
      "Trình duyệt này chưa hỗ trợ ghi âm micro. Hãy dùng Safari hoặc Chrome mới nhất.",
    );
  }

  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });
  } catch (err) {
    const name = err instanceof Error ? err.name : "";
    if (name === "NotAllowedError" || name === "PermissionDeniedError") {
      throw new Error(
        "Hãy cho phép quyền Micro trong trình duyệt/Cài đặt Safari để nói chuyện cùng Sona.",
      );
    }
    throw new Error("Không truy cập được micro trên thiết bị này.");
  }

  const release = () => stream.getTracks().forEach((tr) => tr.stop());
  if (opts.signal?.aborted) {
    release();
    throw new Error("Đã hủy ghi âm.");
  }
  const preferredMime = pickRecorderMimeType();
  let recorder: MediaRecorder;
  try {
    recorder = preferredMime
      ? new MediaRecorder(stream, { mimeType: preferredMime })
      : new MediaRecorder(stream);
  } catch {
    release();
    throw new Error("Không khởi tạo được bộ ghi âm trên thiết bị này.");
  }
  const chunks: Blob[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  // Real-time amplitude analyser for glowing soundwave orb + hands-free silence detection
  type AudioCtxCtor = typeof AudioContext;
  const Ctor: AudioCtxCtor | undefined =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: AudioCtxCtor }).webkitAudioContext;

  let audioCtx: AudioContext | null = null;
  let pollId: number | null = null;
  let closed = false;
  let autoTriggered = false;
  let limitId: number | undefined;
  let rejectStop: ((error: Error) => void) | undefined;
  const startedAt = Date.now();
  let activeFrames = 0;
  let speechDetected = false;
  let silenceStart: number | null = null;

  const cleanupHardware = () => {
    if (closed) return;
    closed = true;
    window.clearTimeout(limitId);
    opts.signal?.removeEventListener("abort", cancel);
    if (pollId !== null) {
      window.clearInterval(pollId);
      pollId = null;
    }
    stream.getTracks().forEach((tr) => tr.stop());
    if (audioCtx) {
      void audioCtx.close().catch(() => {});
      audioCtx = null;
    }
  };

  if (Ctor) {
    try {
      audioCtx = new Ctor();
      if (audioCtx.state === "suspended") void audioCtx.resume().catch(() => {});
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);
      const buffer = new Uint8Array(analyser.fftSize);

      pollId = window.setInterval(() => {
        if (closed) return;
        const elapsed = Date.now() - startedAt;
        analyser.getByteTimeDomainData(buffer);
        let sumSq = 0;
        for (let i = 0; i < buffer.length; i++) {
          const v = ((buffer[i] ?? 128) - 128) / 128;
          sumSq += v * v;
        }
        const rms = Math.sqrt(sumSq / buffer.length);
        const norm = Math.min(1, Math.max(0, (rms - 0.012) / 0.19));
        opts.onLevel?.(norm, elapsed);

        if (opts.isHandsFree?.()) {
          if (rms > 0.042) {
            activeFrames += 1;
            if (activeFrames >= 3) speechDetected = true;
            silenceStart = null;
          } else if (!speechDetected) {
            activeFrames = 0;
          } else if (rms < 0.024) {
            if (silenceStart === null) silenceStart = Date.now();
            else if (Date.now() - silenceStart >= 1700 && !autoTriggered) {
              autoTriggered = true;
              opts.onAutoStop?.();
            }
          }
        }
      }, 65);
    } catch {
      /* AudioContext unavailable — manual stop still works cleanly */
    }
  }

  const failRecording = () => {
    if (closed) return;
    cleanupHardware();
    opts.onError?.("Ghi âm bị gián đoạn. Hãy kiểm tra micro rồi thử lại.");
  };
  recorder.onerror = failRecording;
  recorder.onstop = failRecording;
  if (pollId === null)
    pollId = window.setInterval(() => opts.onLevel?.(0, Date.now() - startedAt), 150);
  limitId = window.setTimeout(() => {
    if (closed || autoTriggered) return;
    autoTriggered = true;
    if (opts.onAutoStop) opts.onAutoStop();
    else cancel();
  }, 18000);
  try {
    recorder.start(200);
  } catch {
    cleanupHardware();
    throw new Error("Thiết bị chưa bắt đầu ghi âm được.");
  }

  const stop = (): Promise<{ base64: string; mimeType: string; audioUrl: string }> =>
    new Promise((resolve, reject) => {
      rejectStop = reject;
      if (closed || recorder.state === "inactive") {
        cleanupHardware();
        reject(new Error("Micro đã dừng."));
        return;
      }
      recorder.onstop = async () => {
        const rawMime = recorder.mimeType || preferredMime || "audio/mp4";
        const cleanMime = (rawMime.split(";")[0] ?? "audio/mp4").trim() || "audio/mp4";
        cleanupHardware();
        try {
          const blob = new Blob(chunks, { type: cleanMime });
          if (blob.size < 400) {
            reject(new Error("Đoạn ghi âm hơi ngắn. Bạn nói trọn câu rồi dừng nhé."));
            return;
          }
          const base64 = await blobToBase64(blob);
          const audioUrl =
            opts.createPlaybackUrl && typeof URL !== "undefined" ? URL.createObjectURL(blob) : "";
          resolve({ base64, mimeType: cleanMime, audioUrl });
        } catch (err) {
          reject(err instanceof Error ? err : new Error("Không xử lý được âm thanh."));
        }
      };
      recorder.onerror = () => {
        cleanupHardware();
        reject(new Error("Lỗi khi dừng ghi âm, thử lại nhé."));
      };
      try {
        window.clearTimeout(limitId);
        limitId = window.setTimeout(() => {
          cancel();
        }, 5000);
        recorder.stop();
      } catch {
        cleanupHardware();
        reject(new Error("Không dừng được micro."));
      }
    });

  function cancel() {
    rejectStop?.(new Error("Đã dừng ghi âm."));
    rejectStop = undefined;
    recorder.onstop = null;
    recorder.onerror = null;
    try {
      if (recorder.state !== "inactive") recorder.stop();
    } catch {
      /* ignore */
    }
    cleanupHardware();
  }

  opts.signal?.addEventListener("abort", cancel, { once: true });
  return { stop, cancel };
}

export async function sendWebVoiceTurn(params: {
  signal?: AbortSignal;
  audioBase64?: string;
  mimeType?: string;
  text?: string;
  scenario: string;
  role: string;
  level?: string | undefined;
  name?: string | undefined;
  history: { role: "user" | "model"; text: string }[];
}): Promise<WebVoiceTurnResult> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Bạn cần đăng nhập để gọi thoại cùng Sona.");

  const res = await fetch("/api/chat", {
    signal: params.signal ?? null,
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

  const body = (await res.json().catch(() => ({}))) as Partial<WebVoiceTurnResult> & {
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

export interface EvaluateSpeakingParams {
  signal?: AbortSignal;
  audioBase64?: string | undefined;
  mimeType?: string | undefined;
  text?: string | undefined;
  targetEn: string;
  targetVi?: string | undefined;
  ipa?: string | undefined;
  pronunciationTip?: string | undefined;
  vietlishWrong?: string | undefined;
  vietlishWhy?: string | undefined;
  partnerPromptEn?: string | undefined;
  context?: string | undefined;
  level?: string | undefined;
  practiceStyle?: SpeakingPracticeStyle | undefined;
  patternTemplate?: string | undefined;
}

export async function evaluateSpeaking(
  params: EvaluateSpeakingParams,
): Promise<SpeakingEvaluation> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) {
    throw new Error("Bạn cần đăng nhập để sử dụng AI chấm điểm luyện nói.");
  }

  const res = await fetch("/api/chat", {
    signal: params.signal ?? null,
    method: "POST",
    headers: {
      "content-type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      action: "evaluate_speaking",
      audioBase64: params.audioBase64,
      mimeType: params.mimeType ?? "audio/mp4",
      text: params.text,
      targetEn: params.targetEn,
      targetVi: params.targetVi,
      ipa: params.ipa,
      pronunciationTip: params.pronunciationTip,
      vietlishWrong: params.vietlishWrong,
      vietlishWhy: params.vietlishWhy,
      partnerPromptEn: params.partnerPromptEn,
      context: params.context,
      level: params.level,
      practiceStyle: params.practiceStyle ?? "shadow",
      patternTemplate: params.patternTemplate,
    }),
  });

  const body = (await res.json().catch(() => ({}))) as Partial<SpeakingEvaluation> & {
    error?: string;
  };
  if (!res.ok) {
    throw new Error(body.error ?? "AI chưa chấm được lượt nói vừa rồi, thử lại nhé.");
  }

  if (
    !body.silent &&
    (!body.scores ||
      !body.transcript ||
      !Number.isFinite(body.overallScore) ||
      !Array.isArray(body.issues) ||
      !Array.isArray(body.strengthsVi) ||
      !body.verdict)
  )
    throw new Error("Chưa có kết quả chấm hợp lệ. Thử lại hoặc đối chiếu từng từ.");
  return body as SpeakingEvaluation;
}
