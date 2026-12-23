import { useEffect, useMemo, useState } from "react";
import { BookmarkCheck, BookmarkPlus, PenLine, Sparkles, Trash2, Volume2 } from "lucide-react";
import { toast } from "sonner";

import { SpeakingInput } from "@/components/talk/SpeakingInput";
import { SpeakingScorecard } from "@/components/talk/SpeakingScorecard";
import { Button } from "@/components/ui/button";
import type { Lesson } from "@/data/curriculum";
import type { SpeakingEvaluation } from "@/lib/speaking-eval";
import { speak, stopSpeaking } from "@/lib/speech";
import {
  deleteNotebookEntry,
  readNotebook,
  saveNotebookEntry,
  type NotebookEntry,
  type StudyPhraseItem,
} from "@/lib/study-kit";
import { cn } from "@/lib/utils";

export function LessonPersonalize({ lesson, items }: { lesson: Lesson; items: StudyPhraseItem[] }) {
  // Prioritize phrases that carry reusable substitution patterns
  const candidates = useMemo(() => {
    const withPattern = items.filter((i) => Boolean(i.phrase.pattern));
    const withoutPattern = items.filter((i) => !i.phrase.pattern);
    return [...withPattern, ...withoutPattern].slice(0, 8);
  }, [items]);

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [evaluation, setEvaluation] = useState<SpeakingEvaluation | null>(null);
  const [userAudioUrl, setUserAudioUrl] = useState<string | null>(null);
  const [savedCurrent, setSavedCurrent] = useState(false);
  const [notebook, setNotebook] = useState<NotebookEntry[]>(() => readNotebook(lesson.id));
  const [showAllNotebook, setShowAllNotebook] = useState(false);

  const selected = candidates[selectedIdx] ?? candidates[0];

  useEffect(() => {
    setSelectedIdx(0);
    setEvaluation(null);
    setSavedCurrent(false);
    setNotebook(readNotebook(showAllNotebook ? undefined : lesson.id));
    return () => stopSpeaking();
  }, [lesson.id, showAllNotebook]);

  useEffect(() => {
    return () => {
      if (userAudioUrl) URL.revokeObjectURL(userAudioUrl);
    };
  }, [userAudioUrl]);

  if (!selected) return null;

  const pattern = selected.phrase.pattern;

  const handleSaveToNotebook = () => {
    if (!evaluation || !evaluation.transcript) return;
    saveNotebookEntry({
      lessonId: selected.lessonId,
      lessonTitle: selected.lessonTitle,
      trackId: selected.trackId,
      patternTemplate: pattern?.template,
      sentence: evaluation.transcript,
      betterVersion: evaluation.betterVersion,
      betterVersionVi: evaluation.betterVersionVi,
      score: evaluation.overallScore,
      summaryVi: evaluation.summaryVi,
    });
    setSavedCurrent(true);
    setNotebook(readNotebook(showAllNotebook ? undefined : lesson.id));
    toast.success("Đã lưu câu của bạn vào Sổ tay cá nhân!");
  };

  const handleDeleteNote = (id: string) => {
    deleteNotebookEntry(id);
    setNotebook(readNotebook(showAllNotebook ? undefined : lesson.id));
  };

  return (
    <div className="space-y-5">
      {/* Pattern picker strip */}
      <div className="space-y-2">
        <p className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
          1. Chọn khung câu để tự đặt câu theo tình huống thật của bạn
        </p>
        <div className="flex flex-wrap gap-1.5">
          {candidates.map((c, i) => (
            <button
              key={c.key}
              type="button"
              onClick={() => {
                setSelectedIdx(i);
                setEvaluation(null);
                setSavedCurrent(false);
              }}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-bold transition-colors",
                i === selectedIdx
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:border-primary/40",
              )}
            >
              Khung #{i + 1}
              {c.phrase.pattern ? " ★" : ""}
            </button>
          ))}
        </div>
      </div>

      {/* Active Frame Card */}
      <div className="space-y-4 rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-extrabold text-primary">
            <PenLine className="size-3.5" /> Tự đặt câu cá nhân hóa · AI Sona chấm
          </span>

          {pattern ? (
            <div className="rounded-2xl border border-primary/25 bg-primary-soft/50 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
                Khung mẫu có thể thay từ trong ngoặc [ ]
              </p>
              <p className="mt-1 font-mono text-base font-black text-foreground sm:text-lg">
                {pattern.template}
              </p>
              {pattern.examples.length > 0 && (
                <div className="mt-2.5 space-y-1">
                  <p className="text-[11px] font-bold text-muted-foreground">Ví dụ gợi ý:</p>
                  {pattern.examples.map((ex) => (
                    <button
                      key={ex}
                      type="button"
                      onClick={() => speak(ex, 0.94)}
                      className="flex w-full items-center gap-2 rounded-xl bg-card/85 px-3 py-1.5 text-left text-xs font-semibold text-foreground hover:bg-card"
                    >
                      <Volume2 className="size-3.5 shrink-0 text-primary" />
                      <span>{ex}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-border bg-background p-4">
              <p className="text-xs font-bold text-muted-foreground">Câu tham khảo gốc:</p>
              <p className="mt-1 text-base font-black text-foreground">{selected.phrase.en}</p>
              <p className="mt-0.5 text-xs font-semibold text-primary">{selected.phrase.vi}</p>
            </div>
          )}

          <p className="text-xs leading-relaxed text-muted-foreground">
            Hãy thay thông tin thật của riêng bạn (tên công việc, món bạn thích, triệu chứng, sản
            phẩm…) rồi bấm <b>Nói</b> hoặc <b>Gõ</b> để AI Sona chấm độ tự nhiên và sửa lỗi nếu có!
          </p>
        </div>

        {/* Reusable voice + text input backed by AI evaluateSpeaking */}
        <div className="rounded-2xl border border-border/80 bg-background/60 p-3">
          <SpeakingInput
            key={selected.key}
            prompt={{
              targetEn: selected.phrase.en,
              targetVi: selected.phrase.vi,
              ipa: selected.phrase.ipa,
              pronunciationTip: selected.phrase.pronunciationTip,
              vietlishWrong: selected.phrase.vietlish?.wrong,
              vietlishWhy: selected.phrase.vietlish?.why,
              context: `${selected.trackTitle} — ${selected.lessonTitle}`,
              level: selected.level,
              practiceStyle: "personalize",
              patternTemplate: pattern?.template ?? selected.phrase.en,
            }}
            retry={Boolean(evaluation)}
            onBusy={() => {}}
            onResult={(res, url) => {
              if (userAudioUrl) URL.revokeObjectURL(userAudioUrl);
              setUserAudioUrl(url ?? null);
              setEvaluation(res);
              setSavedCurrent(false);
            }}
          />
        </div>

        {evaluation && (
          <div className="space-y-3">
            <SpeakingScorecard
              evaluation={evaluation}
              targetEn={evaluation.betterVersion ?? selected.phrase.en}
              userAudioUrl={userAudioUrl}
              showWordDiff={false}
              compact
            />

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-primary/20 bg-primary-soft/60 p-3.5">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-extrabold text-foreground">Lưu câu này để ôn lại sau?</p>
                <p className="text-[11px] text-muted-foreground">
                  Sổ tay cá nhân giữ nguyên câu của bạn kèm bản nâng cấp tự nhiên từ AI Sona.
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                variant={savedCurrent ? "secondary" : "default"}
                disabled={savedCurrent}
                onClick={handleSaveToNotebook}
              >
                {savedCurrent ? (
                  <>
                    <BookmarkCheck className="size-4 text-success" /> Đã lưu
                  </>
                ) : (
                  <>
                    <BookmarkPlus className="size-4" /> Lưu vào Sổ tay
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Personal Notebook */}
      <section className="space-y-3 rounded-3xl border border-border bg-card p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-1.5 font-display text-base font-extrabold text-foreground">
            <Sparkles className="size-4 text-primary" /> Sổ tay mẫu câu của riêng bạn (
            {notebook.length})
          </h3>
          <button
            type="button"
            onClick={() => setShowAllNotebook((v) => !v)}
            className="text-xs font-bold text-primary hover:underline"
          >
            {showAllNotebook ? "Chỉ xem bài này" : "Xem toàn bộ sổ tay"}
          </button>
        </div>

        {notebook.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border bg-background/60 p-4 text-center text-xs text-muted-foreground">
            Chưa có câu nào được lưu. Đặt 1 câu phía trên và bấm <b>Lưu vào Sổ tay</b> để xây bộ mẫu
            câu thực chiến của riêng bạn!
          </p>
        ) : (
          <ul className="space-y-2.5">
            {notebook.map((entry) => (
              <li
                key={entry.id}
                className="rounded-2xl border border-border/80 bg-background p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="rounded-full bg-primary-soft px-2 py-0.5 font-extrabold text-primary">
                        {entry.score}/100
                      </span>
                      <span className="font-semibold text-muted-foreground">
                        {entry.lessonTitle}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-extrabold text-foreground">
                      “{entry.sentence}”
                    </p>
                    {entry.betterVersion && (
                      <p className="mt-1 text-xs font-semibold text-success">
                        ✨ Nâng cấp tự nhiên: {entry.betterVersion}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => speak(entry.betterVersion ?? entry.sentence, 0.94)}
                      aria-label="Nghe câu trong sổ tay"
                      className="inline-flex size-8 items-center justify-center rounded-full bg-primary-soft text-primary hover:bg-primary hover:text-primary-foreground"
                    >
                      <Volume2 className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteNote(entry.id)}
                      aria-label="Xóa khỏi sổ tay"
                      className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-destructive-soft hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
