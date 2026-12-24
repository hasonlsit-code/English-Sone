import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  BookOpenText,
  Check,
  Copy,
  Headphones,
  Lock,
  Pause,
  Play,
  Repeat,
  Turtle,
  Volume2,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import type { Lesson } from "@/data/curriculum";
import { speak, stopSpeaking } from "@/lib/speech";
import type { StudyPhraseItem } from "@/lib/study-kit";
import { cn } from "@/lib/utils";

export function LessonCheatSheet({
  lesson,
  items,
  isGuest,
  onRequireAuth,
}: {
  lesson: Lesson;
  items: StudyPhraseItem[];
  isGuest: boolean;
  onRequireAuth: (title: string, desc: string) => void;
}) {
  const [playing, setPlaying] = useState(false);
  const [activeIdx, setActiveIdx] = useState<number>(-1);
  const [rate, setRate] = useState<0.8 | 1>(1);
  const [shadowPause, setShadowPause] = useState(true);
  const [loop, setLoop] = useState(true);
  const [copied, setCopied] = useState(false);

  const runIdRef = useRef(0);
  const timerRef = useRef<number | null>(null);

  const stopLoop = useCallback(() => {
    runIdRef.current += 1;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    stopSpeaking();
    setPlaying(false);
    setActiveIdx(-1);
  }, []);

  useEffect(() => stopLoop, [stopLoop, items]);

  const playFrom = useCallback(
    (startIndex: number, runId: number) => {
      if (runIdRef.current !== runId || items.length === 0) return;
      const idx = startIndex % items.length;
      const target = items[idx];
      if (!target) {
        stopLoop();
        return;
      }
      setActiveIdx(idx);
      speak(target.phrase.en, rate, {
        onEnd: () => {
          if (runIdRef.current !== runId) return;
          const isLast = idx + 1 >= items.length;
          if (isLast && !loop) {
            stopLoop();
            return;
          }
          const delayMs = shadowPause ? 2400 : 700;
          timerRef.current = window.setTimeout(() => {
            playFrom(idx + 1, runId);
          }, delayMs);
        },
        onError: () => {
          if (runIdRef.current === runId) stopLoop();
        },
      });
    },
    [items, loop, rate, shadowPause, stopLoop],
  );

  const toggleAudioLoop = () => {
    if (playing) {
      stopLoop();
      return;
    }
    if (isGuest) {
      onRequireAuth(
        "Audio Loop rảnh tay (Nghe lặp & Shadowing)",
        "Đăng ký tài khoản miễn phí để bật chế độ Podcast nghe lặp toàn bài kèm khoảng nghỉ 2.5 giây luyện nói nhại khi di chuyển.",
      );
      return;
    }
    const nextRun = runIdRef.current + 1;
    runIdRef.current = nextRun;
    setPlaying(true);
    playFrom(0, nextRun);
  };

  const copySummary = async () => {
    const lines = [
      `📘 SỔ TAY BỎ TÚI: ${lesson.titleVi} (${lesson.level})`,
      `Mục tiêu: ${lesson.goal}`,
      "",
      ...items.map(
        (it, i) =>
          `${i + 1}. ${it.phrase.en}${it.phrase.ipa ? ` ${it.phrase.ipa}` : ""}\n   → ${it.phrase.vi}${
            it.phrase.vietlish ? `\n   ⚠️ Tránh: "${it.phrase.vietlish.wrong}"` : ""
          }`,
      ),
      "",
      `Học miễn phí tại https://sonevo.online/apply/${lesson.id}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      toast.success("Đã sao chép sổ tay mẫu câu!");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Trình duyệt không hỗ trợ sao chép tự động.");
    }
  };

  return (
    <div className="space-y-5">
      {/* Hands-Free Podcast / Shadowing Audio Loop Player */}
      <div className="bg-mesh relative overflow-hidden rounded-3xl p-5 text-white shadow-card">
        <div className="bg-dots absolute inset-0 opacity-25" aria-hidden />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={toggleAudioLoop}
              className="inline-flex size-14 shrink-0 items-center justify-center rounded-2xl bg-tangerine text-white shadow-pop transition-transform active:scale-95"
              aria-label={playing ? "Dừng Audio Loop" : "Phát Audio Loop rảnh tay"}
            >
              {playing ? (
                <Pause className="size-6 fill-current" />
              ) : (
                <Play className="size-6 fill-current" />
              )}
            </button>
            <div>
              <p className="flex items-center gap-1.5 text-xs font-extrabold text-honey">
                <Headphones className="size-3.5" /> Audio Loop rảnh tay · {items.length} mẫu câu
                {isGuest && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] text-white">
                    <Lock className="size-2.5" /> Cần đăng nhập
                  </span>
                )}
              </p>
              <h2 className="mt-0.5 font-display text-lg font-black">
                {playing && activeIdx >= 0
                  ? `Đang phát câu ${activeIdx + 1}/${items.length}…`
                  : "Nghe lặp kiểu Podcast & Nhại theo"}
              </h2>
              <p className="text-xs text-white/80">
                {shadowPause
                  ? "Tự động nghỉ 2.5 giây sau mỗi câu để bạn đọc nhại (Shadowing)."
                  : "Phát nối tiếp liên tục để tắm ngôn ngữ rảnh tay."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
            <button
              type="button"
              onClick={() => setRate((r) => (r === 1 ? 0.8 : 1))}
              className="rounded-full bg-white/15 px-3 py-1.5 hover:bg-white/25"
            >
              Tốc độ {rate === 1 ? "1.0x" : "0.8x"}
            </button>
            <button
              type="button"
              onClick={() => setShadowPause((s) => !s)}
              className={cn(
                "rounded-full px-3 py-1.5 transition-colors",
                shadowPause ? "bg-honey text-ink" : "bg-white/15 text-white hover:bg-white/25",
              )}
            >
              {shadowPause ? "Nghỉ nhại 2.5s: Bật" : "Nghỉ nhại: Tắt"}
            </button>
            <button
              type="button"
              onClick={() => setLoop((l) => !l)}
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-3 py-1.5 transition-colors",
                loop ? "bg-white text-ink" : "bg-white/15 text-white hover:bg-white/25",
              )}
            >
              <Repeat className="size-3.5" /> Lặp
            </button>
          </div>
        </div>
      </div>

      {/* Micro-Grammar Quick Card */}
      {lesson.microGrammar && (
        <div className="rounded-3xl border border-primary/25 bg-primary-soft/60 p-4 sm:p-5">
          <p className="flex items-center gap-1.5 text-xs font-extrabold text-primary">
            <BookOpenText className="size-4" /> Ngữ pháp ứng dụng 60 giây ·{" "}
            {lesson.microGrammar.title}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-foreground">
            {lesson.microGrammar.rule}
          </p>
          <p className="mt-2 rounded-xl bg-card px-3 py-2 font-mono text-xs font-bold text-primary">
            Ví dụ: {lesson.microGrammar.example}
          </p>
        </div>
      )}

      {/* Phrase Cheat Sheet List */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-base font-extrabold text-foreground">
            Sổ tay mẫu câu &amp; bẫy Vietlish ({items.length})
          </h3>
          <Button type="button" size="sm" variant="outline" onClick={() => void copySummary()}>
            {copied ? <Check className="size-3.5 text-success" /> : <Copy className="size-3.5" />}
            {copied ? "Đã sao chép" : "Sao chép sổ tay"}
          </Button>
        </div>

        <ul className="grid gap-3 md:grid-cols-2">
          {items.map((it, idx) => {
            const isNow = playing && activeIdx === idx;
            return (
              <li
                key={it.key}
                className={cn(
                  "rounded-2xl border bg-card p-4 shadow-xs transition-all",
                  isNow
                    ? "border-primary bg-primary-soft/60 ring-2 ring-primary/20"
                    : "border-border",
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-[11px] font-extrabold text-muted-foreground">
                        #{String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-bold text-muted-foreground">
                        {it.lessonTitle}
                      </span>
                    </div>
                    <p className="mt-1 text-base font-black text-foreground">{it.phrase.en}</p>
                    {it.phrase.ipa && (
                      <p className="font-mono text-xs font-semibold text-primary">
                        {it.phrase.ipa}
                      </p>
                    )}
                    <p className="mt-1 text-sm font-semibold text-foreground/90">{it.phrase.vi}</p>

                    {it.phrase.pronunciationTip && (
                      <p className="mt-1.5 text-xs text-muted-foreground">
                        🔊 {it.phrase.pronunciationTip}
                      </p>
                    )}

                    {it.phrase.vietlish && (
                      <p className="mt-2 flex items-start gap-1.5 rounded-xl bg-destructive-soft/80 px-2.5 py-1.5 text-xs text-destructive">
                        <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
                        <span>
                          <b>Tránh nói:</b>{" "}
                          <span className="line-through">{it.phrase.vietlish.wrong}</span> —{" "}
                          {it.phrase.vietlish.why}
                        </span>
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-col gap-1.5">
                    <button
                      type="button"
                      onClick={() => speak(it.phrase.en, 0.94)}
                      aria-label="Nghe câu chuẩn"
                      className="inline-flex size-9 items-center justify-center rounded-full bg-primary-soft text-primary hover:bg-primary hover:text-primary-foreground"
                    >
                      <Volume2 className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => speak(it.phrase.en, 0.65)}
                      aria-label="Nghe chậm"
                      className="inline-flex size-9 items-center justify-center rounded-full bg-secondary text-muted-foreground hover:text-foreground"
                    >
                      <Turtle className="size-4" />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
