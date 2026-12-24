import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Captions,
  Headphones,
  Mic,
  Pause,
  PencilLine,
  Play,
  Repeat1,
  RotateCcw,
  SkipBack,
  SkipForward,
  Volume2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { LessonRef } from "@/data/curriculum";
import { RATES, useDialogueAudio, useDictation } from "@/lib/dialogue-practice";
import type { DialogueSpeakingReport } from "@/lib/speaking-eval";
import { speak, stopSpeaking } from "@/lib/speech";
import { cn } from "@/lib/utils";
import { DialogueSpeakingCoach } from "./DialogueSpeakingCoach";

const tabs = [
  ["listen", "Nghe", Headphones],
  ["write", "Nghe chép", PencilLine],
  ["speak", "Nhập vai", Mic],
] as const;
const captions = ["Anh + Việt", "Tiếng Anh", "Ẩn chữ"];
export function DialogueStage({
  lessonRef,
  onNext,
  onReportChange,
}: {
  lessonRef: LessonRef;
  onNext: () => void;
  onReportChange: (report: DialogueSpeakingReport | null) => void;
}) {
  const { lesson } = lessonRef;
  const { dialogue } = lesson;
  const { lines, speakers } = dialogue;
  const [tab, setTab] = useState<(typeof tabs)[number][0]>("listen");
  const [caption, setCaption] = useState(0);
  const [echo, setEcho] = useState(false);
  const [coachVisited, setCoachVisited] = useState(false);
  const player = useDialogueAudio(dialogue, speak, stopSpeaking);
  const dict = useDictation(dialogue);
  const list = useRef<HTMLDivElement>(null);
  const writing = tab === "write";
  const current = writing ? dict.index : player.index;
  const { stop } = player;
  useEffect(() => {
    const onHide = () => {
      if (document.hidden) stop();
    };
    document.addEventListener("visibilitychange", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      stopSpeaking();
    };
  }, [stop]);
  useEffect(() => {
    const box = list.current;
    const row = box?.children[current] as HTMLElement | undefined;
    if (box && row) box.scrollTop = row.offsetTop - (box.clientHeight - row.clientHeight) / 2;
  }, [current, tab, caption]);
  function choose(next: typeof tab) {
    if (tab === next) return;
    stop();
    if (next === "speak") setCoachVisited(true);
    setTab(next);
  }
  function move(index: number) {
    if (writing) dict.select(index);
    player.play(index, "one");
  }
  const repeat = player.active && player.mode === "repeat";
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-extrabold">Hội thoại thực tế</h2>
        <p className="text-sm text-muted-foreground">{dialogue.context}</p>
      </div>
      <div
        role="group"
        aria-label="Chế độ hội thoại"
        className="grid grid-cols-3 gap-1 rounded-2xl bg-secondary p-1"
      >
        {tabs.map(([key, label, Icon]) => (
          <button
            key={key}
            type="button"
            aria-pressed={key === tab}
            onClick={() => choose(key)}
            className={cn(
              "flex min-h-11 items-center justify-center gap-1 rounded-xl text-xs font-extrabold sm:gap-2 sm:text-sm",
              key === tab
                ? "bg-card text-primary shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon className="size-4 max-[360px]:hidden" />
            {label}
          </button>
        ))}
      </div>
      {coachVisited && (
        <div hidden={tab !== "speak"}>
          <DialogueSpeakingCoach
            active={tab === "speak"}
            lesson={lesson}
            onNext={onNext}
            onReportChange={onReportChange}
          />
        </div>
      )}
      {tab !== "speak" && (
        <>
          <section
            aria-label="Trình phát hội thoại"
            className="grid overflow-hidden rounded-3xl border border-border bg-card shadow-card lg:grid-cols-[360px_1fr]"
          >
            <div className="flex flex-col justify-center space-y-4 px-5 py-5 sm:px-6 lg:border-r lg:border-border/80">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                <span aria-live="polite" className="text-primary">
                  {player.phase === "echo"
                    ? "Đến lượt bạn đọc"
                    : player.phase === "finished" && !writing
                      ? "Đã nghe hết đoạn"
                      : `Câu ${current + 1}/${lines.length} · ${speakers[lines[current]![0]]}`}
                </span>
                {writing ? (
                  <span className="text-muted-foreground">
                    Đúng {dict.solved.size}/{lines.length} câu
                  </span>
                ) : (
                  <button
                    onClick={() => setCaption((caption + 1) % 3)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-2"
                  >
                    <Captions className="size-4" />
                    {captions[caption]}
                  </button>
                )}
              </div>
              <div className="flex gap-1" aria-label="Chọn câu">
                {lines.map((_, i) => (
                  <button
                    type="button"
                    key={i}
                    onClick={() => move(i)}
                    aria-label={`Phát câu ${i + 1}`}
                    aria-current={i === current ? "step" : undefined}
                    className="flex h-6 flex-1 items-center"
                  >
                    <span
                      className={cn(
                        "h-1.5 w-full rounded-full",
                        i === current
                          ? "bg-primary"
                          : writing && dict.solved.has(i)
                            ? "bg-success"
                            : "bg-secondary",
                      )}
                    />
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-center gap-2 sm:gap-4">
                <Button variant="ghost" size="icon" onClick={() => move(0)} aria-label="Về câu đầu">
                  <RotateCcw />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => move(current - 1)}
                  disabled={!current}
                  aria-label="Câu trước"
                >
                  <SkipBack />
                </Button>
                <button
                  className="bg-brand inline-flex size-14 shrink-0 items-center justify-center rounded-full text-white shadow-pop active:scale-95"
                  type="button"
                  aria-label={
                    player.active
                      ? "Tạm dừng"
                      : writing
                        ? "Nghe câu này"
                        : player.phase === "finished"
                          ? "Nghe lại cả đoạn"
                          : current
                            ? "Nghe tiếp từ câu này"
                            : "Phát cả đoạn"
                  }
                  onClick={() =>
                    player.active
                      ? stop()
                      : player.play(
                          !writing && player.phase === "finished" ? 0 : current,
                          writing ? "one" : echo ? "echo" : "all",
                        )
                  }
                >
                  {player.active ? (
                    <Pause className="size-6 fill-current" />
                  ) : (
                    <Play className="ml-1 size-6 fill-current" />
                  )}
                </button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => move(current + 1)}
                  disabled={current === lines.length - 1}
                  aria-label="Câu sau"
                >
                  <SkipForward />
                </Button>
                <Button
                  variant={repeat ? "default" : "ghost"}
                  size="icon"
                  onClick={() => (repeat ? stop() : player.play(current, "repeat"))}
                  aria-pressed={repeat}
                  aria-label="Lặp một câu"
                  title="Lặp một câu"
                >
                  <Repeat1 />
                </Button>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <div
                  className="flex rounded-full bg-secondary p-1"
                  aria-label="Tốc độ đọc"
                  role="group"
                >
                  {RATES.map((speed) => (
                    <button
                      key={speed}
                      type="button"
                      aria-pressed={player.rate === speed}
                      className={cn(
                        "min-h-8 rounded-full px-2.5 text-xs font-bold",
                        player.rate === speed
                          ? "bg-card text-primary shadow-sm"
                          : "text-muted-foreground",
                      )}
                      onClick={() => player.changeRate(speed)}
                    >
                      {speed}×
                    </button>
                  ))}
                </div>
                {!writing && (
                  <Button
                    variant={echo ? "default" : "outline"}
                    size="sm"
                    aria-pressed={echo}
                    onClick={() => {
                      setEcho(!echo);
                      if (player.active) player.play(current, echo ? "all" : "echo");
                    }}
                  >
                    Đọc đuổi
                  </Button>
                )}
              </div>
              {echo && !writing && (
                <p className="text-center text-xs text-muted-foreground">
                  Nghe mẫu rồi đọc theo vai {speakers[dialogue.you]}. Câu dài sẽ có thêm thời gian.
                  Không cần bật mic.
                </p>
              )}
              {repeat && (
                <p role="status" className="text-center text-xs text-primary">
                  Đang lặp câu {current + 1}. Bấm tạm dừng để kết thúc.
                </p>
              )}
              {player.phase === "error" && (
                <p role="alert" className="text-center text-sm text-destructive">
                  Chưa phát được giọng mẫu. Thử bấm phát lại hoặc kiểm tra giọng tiếng Anh trên
                  thiết bị.
                </p>
              )}
            </div>
            {writing ? (
              <form
                className="space-y-3 border-t p-5 sm:p-6 lg:border-t-0"
                onSubmit={(e) => {
                  e.preventDefault();
                  stop();
                  dict.check();
                }}
              >
                <label htmlFor="dictation" className="block text-sm font-extrabold">
                  Nghe và gõ lại bằng tiếng Anh
                </label>
                <textarea
                  id="dictation"
                  value={dict.draft}
                  onChange={(e) => dict.edit(e.target.value)}
                  lang="en"
                  rows={2}
                  maxLength={450}
                  autoCorrect="off"
                  autoComplete="off"
                  spellCheck={false}
                  className="block w-full resize-y rounded-xl border bg-background p-3 font-semibold focus-visible:outline-primary"
                  placeholder="Không cần viết hoa hay thêm dấu câu"
                />
                {!dict.checked && (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      className="text-sm font-bold text-primary"
                      onClick={dict.reveal}
                    >
                      Gợi ý nghĩa
                    </button>
                    <Button type="submit" disabled={!dict.draft.trim()}>
                      Kiểm tra
                    </Button>
                  </div>
                )}
                {(dict.hint || dict.checked) && (
                  <p className="text-sm text-muted-foreground">{dict.line[2]}</p>
                )}
                {dict.result && (
                  <div aria-live="polite" className="space-y-3">
                    <p className="text-sm font-extrabold">
                      {dict.correct
                        ? "Chính xác!"
                        : "Đối chiếu với câu mẫu. Chạm từng từ để nghe chậm."}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {dict.result.words.map((word, i) => (
                        <button
                          type="button"
                          key={i}
                          onClick={() => {
                            stop();
                            speak(word.word, 0.65);
                          }}
                          className={cn(
                            "rounded-lg px-2 py-1.5 font-bold",
                            word.matched
                              ? "bg-success-soft text-success"
                              : "bg-destructive-soft text-destructive underline underline-offset-2",
                          )}
                        >
                          {word.word}
                        </button>
                      ))}
                    </div>
                    {dict.result.extra.length > 0 && (
                      <p className="text-sm">
                        Từ thừa hoặc khác mẫu · {dict.result.extra.join(" · ")}
                      </p>
                    )}
                    <div className="flex flex-wrap justify-end gap-2">
                      {!dict.correct && (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            dict.edit("");
                            move(current);
                          }}
                        >
                          Nghe và thử lại
                        </Button>
                      )}
                      {dict.solved.size === lines.length ? (
                        <Button type="button" onClick={() => choose("speak")}>
                          Nhập vai ngay
                        </Button>
                      ) : (
                        dict.next !== current && (
                          <Button type="button" onClick={() => move(dict.next)}>
                            {dict.next < current ? "Ôn câu còn thiếu" : "Câu tiếp theo"}
                          </Button>
                        )
                      )}
                    </div>
                  </div>
                )}
              </form>
            ) : (
              <div
                ref={list}
                className="relative max-h-[45dvh] space-y-1.5 overflow-y-auto border-t p-3 sm:p-4 lg:max-h-[56dvh] lg:border-t-0"
              >
                {lines.map(([who, en, vi], i) => (
                  <button
                    type="button"
                    key={i}
                    onClick={() => move(i)}
                    aria-label={`Nghe riêng câu ${i + 1}`}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-2xl p-3 text-left",
                      current === i ? "bg-primary-soft" : "hover:bg-secondary",
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-9 shrink-0 place-items-center rounded-full text-xs font-extrabold",
                        who === dialogue.you
                          ? "bg-accent-soft text-accent"
                          : "bg-secondary text-primary",
                      )}
                    >
                      {who}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-bold text-muted-foreground">
                        {speakers[who]}
                        {who === dialogue.you && " · Vai bạn"}
                      </span>
                      {caption !== 2 && (
                        <span lang="en" className="block font-extrabold">
                          {en}
                        </span>
                      )}
                      {caption === 0 && (
                        <span className="block text-sm text-muted-foreground">{vi}</span>
                      )}
                    </span>
                    <Volume2
                      className={cn(
                        "size-4 shrink-0",
                        current === i ? "text-primary" : "text-muted-foreground",
                      )}
                    />
                  </button>
                ))}
              </div>
            )}
          </section>
          <div className="flex flex-wrap justify-between gap-2">
            <Button
              variant="ghost"
              onClick={() => {
                stop();
                onNext();
              }}
            >
              Sang luyện tập
            </Button>
            <Button onClick={() => choose("speak")}>
              Nhập vai hội thoại <ArrowRight />
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
