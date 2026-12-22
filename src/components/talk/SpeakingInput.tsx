import { useCallback, useEffect, useRef, useState } from "react";
import { Mic, Keyboard, Square, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { canListen, listenOnce } from "@/lib/listen";
import { stopSpeaking } from "@/lib/speech";
import { similarity } from "@/lib/curriculum";
import { buildLocalSpeakingEvaluation, type SpeakingEvaluation } from "@/lib/speaking-eval";
import {
  canRecordWebAudio,
  startWebAudioCapture,
  evaluateSpeaking,
  type EvaluateSpeakingParams,
} from "@/lib/web-voice";
import { LiveMicBars } from "./SpeakingScorecard";

interface Props {
  prompt: EvaluateSpeakingParams;
  onResult: (result: SpeakingEvaluation, url?: string) => void;
  onBusy: (busy: boolean) => void;
  beforeStart?: () => void;
  retry: boolean;
}
type Phase = "idle" | "permission" | "recording" | "recognizing" | "grading";
const message = (err: unknown) =>
  err instanceof Error ? err.message : "Không nhận được kết quả. Hãy thử lại.";

export function SpeakingInput({ prompt, onResult, onBusy, beforeStart, retry }: Props) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [typed, setTyped] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [level, setLevel] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const current = useRef<AbortController | null>(null);
  const finish = useRef<(() => void) | null>(null);
  const busy = phase !== "idle";
  const recording = phase === "recording" || phase === "recognizing";
  const reset = useCallback(() => {
    current.current?.abort();
    current.current = null;
    finish.current = null;
    setPhase("idle");
    setLevel(0);
    setSeconds(0);
    onBusy(false);
  }, [onBusy]);
  useEffect(() => {
    const hide = () => {
      if (document.hidden && current.current) reset();
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      reset();
    };
  }, [reset]);

  function begin() {
    if (current.current) return;
    beforeStart?.();
    stopSpeaking();
    setError("");
    onBusy(true);
    current.current = new AbortController();
    return current.current.signal;
  }
  async function grade(
    signal: AbortSignal,
    answer: { text?: string; audioBase64?: string; mimeType?: string; audioUrl?: string },
  ) {
    let url = answer.audioUrl;
    const discard = () => {
      if (url) URL.revokeObjectURL(url);
      url = undefined;
    };
    if (signal.aborted) {
      discard();
      return;
    }
    setPhase("grading");
    signal.addEventListener("abort", discard, { once: true });
    const timer = setTimeout(() => {
      if (signal.aborted) return;
      reset();
      setError("Chờ phản hồi quá lâu. Hãy thử lại hoặc dùng đối chiếu từng từ.");
    }, 30000);
    try {
      let result: SpeakingEvaluation;
      try {
        result = await evaluateSpeaking({ ...prompt, ...answer, signal });
      } catch (err) {
        if (signal.aborted) return;
        if (!answer.text) throw err;
        result = buildLocalSpeakingEvaluation(answer.text, prompt.targetEn, {
          mode: "text",
        }).evaluation;
      }
      if (signal.aborted) return;
      if (result.silent) {
        setError(result.summaryVi || "Chưa nghe rõ. Hãy nói lại gần micro hơn.");
        return;
      }
      onResult(result, url);
      url = undefined;
      setText("");
    } catch (err) {
      if (!signal.aborted) setError(message(err));
    } finally {
      clearTimeout(timer);
      discard();
      if (!signal.aborted) reset();
    }
  }
  async function start(local = false) {
    const signal = begin();
    if (!signal) return;
    if (local || !canRecordWebAudio()) {
      if (!canListen()) {
        reset();
        setTyped(true);
        setError("Trình duyệt này chưa hỗ trợ micro. Bạn có thể gõ câu trả lời.");
        return;
      }
      setPhase("recognizing");
      const req = listenOnce();
      signal.addEventListener("abort", req.stop, { once: true });
      finish.current = req.finish;
      try {
        const alternatives = await req.promise;
        if (signal.aborted) return;
        const transcript = alternatives.reduce((best, s) =>
          similarity(s, prompt.targetEn) > similarity(best, prompt.targetEn) ? s : best,
        );
        onResult(
          buildLocalSpeakingEvaluation(transcript, prompt.targetEn, {
            mode: "audio",
            pronunciationTip: prompt.pronunciationTip,
            ipa: prompt.ipa,
          }).evaluation,
        );
      } catch (err) {
        if (!signal.aborted)
          setError(
            message(err).includes("allowed")
              ? "Hãy cho phép micro trong trình duyệt rồi thử lại."
              : "Chưa nhận được lời nói. Kiểm tra micro và kết nối rồi thử lại.",
          );
      } finally {
        if (!signal.aborted) reset();
      }
      return;
    }
    setPhase("permission");
    const fail = (err: string) => {
      if (!signal.aborted) {
        reset();
        setError(err);
      }
    };
    try {
      const cap = await startWebAudioCapture({
        signal,
        createPlaybackUrl: true,
        onLevel: (value, ms) => {
          if (!signal.aborted) {
            setLevel(value);
            setSeconds(Math.floor(ms / 1000));
          }
        },
        onError: fail,
        onAutoStop: () => {
          if (!signal.aborted) finish.current?.();
        },
      });
      if (signal.aborted) {
        cap.cancel();
        return;
      }
      finish.current = async () => {
        finish.current = null;
        setPhase("grading");
        try {
          const audio = await cap.stop();
          await grade(signal, {
            audioBase64: audio.base64,
            mimeType: audio.mimeType,
            audioUrl: audio.audioUrl,
          });
        } catch (err) {
          fail(message(err));
        }
      };
      setPhase("recording");
    } catch (err) {
      fail(message(err));
    }
  }
  return (
    <div className="space-y-2 py-2 text-center">
      {typed ? (
        <form
          className="mx-auto flex max-w-lg gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!text.trim()) return;
            const signal = begin();
            if (signal) void grade(signal, { text: text.trim() });
          }}
        >
          <input
            className="h-12 min-w-0 flex-1 rounded-2xl border bg-background px-3 text-base font-semibold"
            lang="en"
            aria-label="Câu trả lời bằng tiếng Anh"
            placeholder="Nhập câu tiếng Anh…"
            value={text}
            maxLength={400}
            disabled={busy}
            onChange={(e) => setText(e.target.value)}
          />
          <Button type="submit" size="lg" disabled={busy || !text.trim()}>
            {busy ? <Loader2 className="animate-spin" /> : <Send />}Kiểm tra
          </Button>
        </form>
      ) : (
        <>
          {phase === "recording" && <LiveMicBars level={level} active />}
          <Button
            className="min-h-14 min-w-48 rounded-full"
            size="lg"
            variant={recording ? "destructive" : "default"}
            disabled={busy && !recording}
            onClick={() => (recording ? finish.current?.() : void start())}
          >
            {recording ? (
              <>
                <Square className="fill-current" /> Dừng và kiểm tra{" "}
                {phase === "recording" && `· ${seconds}s`}
              </>
            ) : busy ? (
              <>
                <Loader2 className="animate-spin" />
                {phase === "permission" ? "Đang mở micro…" : "Đang chấm…"}
              </>
            ) : (
              <>
                <Mic />
                {retry ? "Nói lại" : "Bấm để nói"}
              </>
            )}
          </Button>
        </>
      )}
      <p role="status" className="text-xs leading-relaxed text-muted-foreground">
        {typed
          ? "Chỉ kiểm tra nội dung câu."
          : phase === "recognizing"
            ? "Trình duyệt đang nhận diện lời nói. Hãy nói trọn câu."
            : phase === "recording"
              ? "Bấm dừng khi nói xong. Tự gửi sau 18 giây."
              : "Bản ghi tối đa 18 giây được gửi để AI nhận xét. Bạn có thể hủy trước khi gửi."}
      </p>
      {busy ? (
        <button type="button" className="p-2 text-sm font-bold text-destructive" onClick={reset}>
          {phase === "grading" ? "Hủy chờ kết quả" : "Hủy lượt này"}
        </button>
      ) : (
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs font-bold text-primary">
          <button
            type="button"
            className="inline-flex items-center gap-1 py-2"
            onClick={() => {
              setTyped(!typed);
              setError("");
            }}
          >
            {typed ? (
              <>
                <Mic className="size-4" />
                Dùng micro
              </>
            ) : (
              <>
                <Keyboard className="size-4" />
                Gõ câu trả lời
              </>
            )}
          </button>
          {!typed && canListen() && canRecordWebAudio() && (
            <button type="button" onClick={() => void start(true)} className="py-2">
              Đối chiếu từ qua trình duyệt
            </button>
          )}
        </div>
      )}
      {error && (
        <p
          role="alert"
          className="rounded-xl bg-destructive-soft p-3 text-sm font-semibold text-destructive"
        >
          {error}
        </p>
      )}
    </div>
  );
}
