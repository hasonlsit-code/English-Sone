import { useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, Loader2, RotateCcw, X } from "lucide-react";

import { ThemeToggleButton } from "@/components/app/AppShell";
import { ExerciseRunner, type TalkAnswer } from "@/components/talk/ExerciseRunner";
import { Button } from "@/components/ui/button";
import { reviewRound } from "@/lib/study";
import { usePrefs } from "@/lib/preferences";
import { canSpeakPractice } from "@/lib/speaking-eval";
import { useRecordSession, useWordProgress, type RecordInput } from "@/lib/progress";
import { saigonToday } from "@/lib/srs";
import { LeaveGuard } from "@/components/app/LeaveGuard";

export const Route = createFileRoute("/_authenticated/review")({
  head: () => ({
    meta: [
      { title: "Ôn tập mẫu câu · Sonevo" },
      {
        name: "description",
        content: "Ôn lại các mẫu câu giao tiếp đến hạn theo phương pháp lặp lại ngắt quãng.",
      },
    ],
  }),
  component: ReviewPage,
});

function ReviewPage() {
  const progress = useWordProgress();
  const [run, setRun] = useState(0);
  if (progress.isLoading)
    return <Loader2 className="mx-auto mt-16 size-8 animate-spin text-muted-foreground" />;
  if (progress.error && !progress.data)
    return (
      <div className="grid gap-4 text-center">
        <p>Chưa tải được lịch ôn.</p>
        <Button onClick={() => void progress.refetch()}>Thử lại</Button>
        <Link to="/">Về trang chủ</Link>
      </div>
    );
  return (
    <ReviewSession key={run} progress={progress.data ?? {}} onAgain={() => setRun((r) => r + 1)} />
  );
}

function ReviewSession({
  progress,
  onAgain,
}: {
  progress: NonNullable<ReturnType<typeof useWordProgress>["data"]>;
  onAgain: () => void;
}) {
  const prefs = usePrefs();
  const [{ items, extra }] = useState(() =>
    reviewRound(progress, saigonToday(), prefs.track ?? "core", canSpeakPractice()),
  );
  const [start, setStart] = useState(!extra);
  const record = useRecordSession();
  const last = useRef<RecordInput | null>(null);
  const [done, setDone] = useState<{ correct: number; total: number } | null>(null);

  const finish = (a: TalkAnswer[]) => {
    const scored = a.filter((x) => x.scored);
    const correct = scored.filter((x) => x.correct).length;
    const per = new Map<string, boolean>();
    for (const x of scored) if (x.key) per.set(x.key, (per.get(x.key) ?? true) && x.correct);
    last.current = {
      mode: "review",
      label: extra ? "Ôn nhanh mẫu câu" : "Ôn tập mẫu câu",
      correct,
      total: scored.length,
      words: extra ? [] : [...per].map(([id, ok]) => ({ id, correct: ok })),
    };
    if (scored.length) record.mutate(last.current);
    setDone({ correct, total: scored.length });
  };

  return (
    <div>
      <LeaveGuard
        when={start && items.length > 0 && !done}
        description="Bạn đang ôn dở. Nếu thoát bây giờ, kết quả lượt ôn này sẽ không được lưu."
      />
      <div className="mx-auto mb-5 flex max-w-[820px] items-center gap-3 rounded-2xl border border-border/80 bg-card/85 px-3 py-2.5 shadow-xs backdrop-blur-md">
        <Link
          to="/"
          aria-label="Thoát"
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
        >
          <X className="size-5" />
        </Link>
        <h1 className="min-w-0 flex-1 truncate text-base font-extrabold sm:text-lg">
          Ôn tập mẫu câu
        </h1>
        <ThemeToggleButton className="size-8" />
      </div>
      {!start ? (
        <div className="rounded-3xl border bg-card p-8 text-center shadow-card">
          <CheckCircle2 className="mx-auto size-12 text-success" />
          <h2 className="mt-3 text-xl font-extrabold">Không có mẫu câu nào đến hạn</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Bạn có thể luyện thêm 3 câu ngay bây giờ. Lịch ôn của bạn vẫn giữ nguyên.
          </p>
          <Button className="mt-5" onClick={() => setStart(true)}>
            Ôn nhanh 3 mẫu câu
          </Button>
          <Button variant="link" className="mt-5" asChild>
            <Link to="/learn">Đến lộ trình</Link>
          </Button>
        </div>
      ) : done ? (
        <div className="rounded-3xl border bg-card p-8 text-center shadow-card">
          <p className="text-5xl font-extrabold text-primary">
            {done.total ? `${Math.round((done.correct / done.total) * 100)}%` : "Đã bỏ qua"}
          </p>
          <p className="mt-2 font-bold">
            {done.total
              ? `Đúng ${done.correct}/${done.total} mẫu câu`
              : "Không có câu trả lời để chấm điểm."}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {record.isPending
              ? "Đang lưu…"
              : record.error
                ? "Chưa lưu được kết quả."
                : `+${record.data?.xp_gained ?? 0} XP`}
          </p>
          {record.error && (
            <Button
              size="sm"
              variant="outline"
              className="mt-2"
              onClick={() => last.current && record.mutate(last.current)}
            >
              Thử lưu lại
            </Button>
          )}
          <div className="mt-6 grid gap-2 sm:grid-cols-2">
            <Button variant="outline" onClick={onAgain}>
              <RotateCcw /> Ôn tiếp
            </Button>
            <Button asChild>
              <Link to="/">Về trang chủ</Link>
            </Button>
          </div>
        </div>
      ) : (
        <ExerciseRunner items={items} onDone={finish} />
      )}
    </div>
  );
}
