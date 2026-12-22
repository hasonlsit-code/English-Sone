import { useMemo, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, Loader2, RotateCcw, X } from "lucide-react";

import { ExerciseRunner, type TalkAnswer } from "@/components/talk/ExerciseRunner";
import { Button } from "@/components/ui/button";
import { buildReview, duePhraseKeys } from "@/lib/curriculum";
import { canListen } from "@/lib/listen";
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
  // Freeze the item list for this session so saving results does not reshuffle it.
  // Active Progressive SRS: difficulty scales with each phrase's Leitner box.
  const items = useMemo(
    () =>
      buildReview(duePhraseKeys(progress, saigonToday(), 12), progress, {
        speak: canListen(),
      }),
    [], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const record = useRecordSession();
  const last = useRef<RecordInput | null>(null);
  const [done, setDone] = useState<{ correct: number; total: number } | null>(null);

  const finish = (a: TalkAnswer[]) => {
    const correct = a.filter((x) => x.correct).length;
    const per = new Map<string, boolean>();
    for (const x of a) if (x.key) per.set(x.key, (per.get(x.key) ?? true) && x.correct);
    last.current = {
      mode: "review",
      label: "Ôn tập mẫu câu",
      correct,
      total: a.length,
      words: [...per].map(([id, ok]) => ({ id, correct: ok })),
    };
    record.mutate(last.current);
    setDone({ correct, total: a.length });
  };

  return (
    <div>
      <LeaveGuard
        when={items.length > 0 && !done}
        description="Bạn đang ôn dở. Nếu thoát bây giờ, kết quả lượt ôn này sẽ không được lưu."
      />
      <div className="mb-5 flex items-center gap-3">
        <Link
          to="/"
          aria-label="Thoát"
          className="rounded-full p-2 text-muted-foreground hover:bg-muted"
        >
          <X className="size-5" />
        </Link>
        <h1 className="text-lg font-extrabold">Ôn tập mẫu câu</h1>
      </div>
      {items.length === 0 ? (
        <div className="rounded-3xl border bg-card p-8 text-center shadow-card">
          <CheckCircle2 className="mx-auto size-12 text-success" />
          <h2 className="mt-3 text-xl font-extrabold">Không có mẫu câu nào đến hạn</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Học bài mới để có thêm mẫu câu ôn tập. Mẫu câu sẽ quay lại sau 1, 3, 7, 14 ngày.
          </p>
          <Button className="mt-5" asChild>
            <Link to="/learn">Đến lộ trình</Link>
          </Button>
        </div>
      ) : done ? (
        <div className="rounded-3xl border bg-card p-8 text-center shadow-card">
          <p className="text-5xl font-extrabold text-primary">
            {done.total ? Math.round((done.correct / done.total) * 100) : 0}%
          </p>
          <p className="mt-2 font-bold">
            Đúng {done.correct}/{done.total} mẫu câu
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
