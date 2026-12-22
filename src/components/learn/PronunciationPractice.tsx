import { useEffect, useRef, useState } from "react";
import { Mic, Square, Turtle, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { alignSpeech, similarity } from "@/lib/curriculum";
import { canListen, listenOnce } from "@/lib/listen";
import { speak, stopSpeaking } from "@/lib/speech";
import { cn } from "@/lib/utils";

export function PronunciationPractice({ text }: { text: string }) {
  const current = useRef<ReturnType<typeof listenOnce> | null>(null);
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState("");
  const [error, setError] = useState("");
  const [audioFailed, setAudioFailed] = useState(false);
  const result = heard ? alignSpeech(heard, text) : null;

  useEffect(
    () => () => {
      const request = current.current;
      current.current = null;
      request?.stop();
      stopSpeaking();
    },
    [text],
  );

  const listen = async () => {
    if (current.current) {
      current.current.finish();
      return;
    }
    stopSpeaking();
    setHeard("");
    setError("");
    const request = listenOnce();
    current.current = request;
    setListening(true);
    try {
      const alternatives = await request.promise;
      const transcript = alternatives.reduce((best, s) =>
        similarity(s, text) > similarity(best, text) ? s : best,
      );
      if (current.current !== request) return;
      if (!transcript?.trim()) throw new Error("no-speech");
      setHeard(transcript);
    } catch (e) {
      if (current.current !== request) return;
      const code = e instanceof Error ? e.message : "";
      setError(
        code === "not-allowed" || code === "service-not-allowed"
          ? "Hãy cho phép trình duyệt dùng mic để thử lại."
          : "Chưa nhận được lời nói. Kiểm tra mic và kết nối rồi thử lại nhé.",
      );
    } finally {
      if (current.current === request) {
        current.current = null;
        setListening(false);
      }
    }
  };

  function play(speed: number) {
    setAudioFailed(false);
    if (!speak(text, speed, { onError: () => setAudioFailed(true) })) setAudioFailed(true);
  }

  return (
    <div className="space-y-4">
      <p lang="en" className="text-2xl font-extrabold leading-snug sm:text-3xl">
        {result
          ? result.words.map((word, i) => (
              <span
                key={i}
                className={cn(
                  word.matched
                    ? "text-success"
                    : "text-destructive underline decoration-wavy underline-offset-4",
                )}
              >
                {word.word}{" "}
              </span>
            ))
          : text}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button size="lg" disabled={listening} variant="outline" onClick={() => play(1)}>
          <Volume2 /> Nghe mẫu
        </Button>
        <Button size="lg" disabled={listening} variant="outline" onClick={() => play(0.65)}>
          <Turtle /> Nghe chậm
        </Button>
        {canListen() && (
          <Button
            size="lg"
            variant={listening ? "destructive" : "default"}
            onClick={() => void listen()}
          >
            {listening ? (
              <>
                <Square /> Dừng nghe
              </>
            ) : (
              <>
                <Mic /> {heard || error ? "Đọc lại" : "Bật mic đọc thử"}
              </>
            )}
          </Button>
        )}
      </div>
      <div role="status" className="space-y-1 text-sm text-muted-foreground">
        {audioFailed && <p>Thiết bị chưa phát được giọng mẫu tiếng Anh.</p>}
        {!canListen() && (
          <p>Trình duyệt chưa hỗ trợ nhận giọng nói. Bạn có thể nghe và đọc theo câu mẫu.</p>
        )}
        {listening && (
          <p className="text-primary">Đang nghe… Hãy đọc trọn câu rồi dừng một nhịp.</p>
        )}
        {error && <p className="text-destructive">{error}</p>}
        {result && (
          <>
            <p>Nghe được “{heard}”</p>
            <p className="font-extrabold text-foreground">
              Khớp {result.words.length - result.missing.length}/{result.words.length} từ.{" "}
              {result.missing.length
                ? `Thử đọc lại “${result.missing.join("”, “")}”.`
                : result.extra.length
                  ? "Thử lại và bỏ các từ thừa nhé."
                  : "Bạn đã đọc đủ câu!"}
              {result.extra.length > 0 && (
                <span className="block">Từ khác câu mẫu · {result.extra.join(" · ")}</span>
              )}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
