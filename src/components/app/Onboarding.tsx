import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowRight,
  Briefcase,
  Check,
  GraduationCap,
  Headphones,
  Loader2,
  MessagesSquare,
  Plane,
  Sparkles,
  Volume2,
} from "lucide-react";
import { toast } from "sonner";

import { LogoMark } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { getTrack } from "@/data/curriculum";
import { clearGuestDiagnosis, readGuestDiagnosis } from "@/lib/guest-trial";
import {
  PLACEMENT_QUESTIONS,
  evaluatePlacement,
  recommendTrack,
  type PlacementResult,
} from "@/lib/placement";
import {
  DAILY_GOALS,
  DEFAULT_DAILY_XP,
  savePrefs,
  type GoalId,
  type LearnerPrefs,
  type SelfLevel,
} from "@/lib/preferences";
import { speak, stopSpeaking } from "@/lib/speech";
import { cn } from "@/lib/utils";

const GOALS: { id: GoalId; label: string; desc: string; icon: typeof MessagesSquare }[] = [
  {
    id: "daily",
    label: "Giao tiếp hằng ngày",
    desc: "Nói chuyện, kết bạn, xem phim",
    icon: MessagesSquare,
  },
  {
    id: "work",
    label: "Công việc",
    desc: "Công sở, IT, ngân hàng, y tế, sales, F&B",
    icon: Briefcase,
  },
  { id: "travel", label: "Du lịch", desc: "Tự tin đi nước ngoài", icon: Plane },
  {
    id: "exam",
    label: "Học tập & IELTS",
    desc: "Cầu nối B1+ & IELTS Speaking",
    icon: GraduationCap,
  },
];

const LEVELS: { id: SelfLevel; label: string; desc: string }[] = [
  {
    id: "beginner",
    label: "Mới bắt đầu / Mất gốc",
    desc: "Chưa chắc phát âm, âm cuối hoặc nghe tốc độ thật chưa kịp",
  },
  {
    id: "elementary",
    label: "Biết chút ít (A1–A2)",
    desc: "Hiểu câu đơn giản, nói còn ngập ngừng và hay dịch từ tiếng Việt",
  },
  {
    id: "intermediate",
    label: "Khá (B1+)",
    desc: "Giao tiếp được chủ đề quen thuộc, muốn học chuyên ngành hoặc nâng Band",
  },
];

const WORK_TRACKS = [
  { id: "office", label: "Công sở & Kinh doanh" },
  { id: "banking", label: "Ngân hàng & Tài chính" },
  { id: "tech", label: "Công nghệ & IT" },
  { id: "health", label: "Y tế & Chăm sóc sức khỏe" },
  { id: "sales", label: "Bán hàng & CSKH" },
  { id: "fnb", label: "Nhà hàng & F&B" },
];

export { recommendTrack };

export function Onboarding({
  open,
  prefs,
  onDone,
}: {
  open: boolean;
  prefs: LearnerPrefs;
  onDone: () => void;
}) {
  const savedGuest = readGuestDiagnosis();
  const [step, setStep] = useState<0 | 1 | 2>(savedGuest ? 2 : 0);
  const [goal, setGoal] = useState<GoalId | undefined>(prefs.goal ?? savedGuest?.goal);
  const [level, setLevel] = useState<SelfLevel | undefined>(
    prefs.level ?? savedGuest?.result.level,
  );
  const [work, setWork] = useState<string>(savedGuest?.workTrack ?? "banking");
  const [daily, setDaily] = useState<number>(prefs.dailyXp ?? DEFAULT_DAILY_XP);
  const [busy, setBusy] = useState(false);

  // Optional 2-minute 6-question diagnostic placement inside Step 1.
  const [testing, setTesting] = useState(false);
  const [qIdx, setQIdx] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<number[]>([]);
  const [diagnosis, setDiagnosis] = useState<PlacementResult | null>(savedGuest?.result ?? null);

  useEffect(() => {
    if (!open) stopSpeaking();
  }, [open]);

  const currentQ = testing ? PLACEMENT_QUESTIONS[qIdx] : undefined;
  useEffect(() => {
    if (testing && currentQ?.audio) {
      speak(currentQ.audio, 0.9);
    }
    return () => stopSpeaking();
  }, [testing, qIdx, currentQ]);

  const answerQuiz = (optIdx: number) => {
    stopSpeaking();
    const next = [...quizAnswers, optIdx];
    setQuizAnswers(next);
    if (qIdx + 1 < PLACEMENT_QUESTIONS.length) {
      setQIdx(qIdx + 1);
    } else {
      const res = evaluatePlacement(next, goal, work);
      setDiagnosis(res);
      setLevel(res.level);
      setTesting(false);
      setStep(2);
    }
  };

  const suggestedTrackId = diagnosis?.track ?? recommendTrack(goal, level, work);

  const finish = async () => {
    setBusy(true);
    try {
      await savePrefs(prefs, {
        onboarded: true,
        goal,
        level,
        dailyXp: daily,
        track: suggestedTrackId,
        ...(diagnosis ? { placementScore: diagnosis.score } : {}),
      });
      clearGuestDiagnosis();
      onDone();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Không lưu được");
    } finally {
      setBusy(false);
    }
  };

  const skip = async () => {
    stopSpeaking();
    try {
      await savePrefs(prefs, {
        onboarded: true,
        track: prefs.track ?? "core",
        dailyXp: prefs.dailyXp ?? DEFAULT_DAILY_XP,
      });
    } finally {
      onDone();
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && void skip()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto rounded-3xl sm:max-w-lg">
        <div className="flex items-center gap-2">
          <LogoMark className="h-7" />
          <div className="ml-auto flex gap-1">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className={cn("h-1.5 w-8 rounded-full", i <= step ? "bg-primary" : "bg-muted")}
              />
            ))}
          </div>
        </div>

        {step === 0 && (
          <>
            <DialogTitle className="mt-2 text-2xl font-extrabold">
              Bạn học tiếng Anh để làm gì?
            </DialogTitle>
            <DialogDescription>Sonevo sẽ gợi ý lộ trình phù hợp nhất với bạn.</DialogDescription>
            <div className="mt-2 grid gap-2">
              {GOALS.map((g) => (
                <Choice key={g.id} active={goal === g.id} onClick={() => setGoal(g.id)}>
                  <g.icon className="size-5 text-primary" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold">{g.label}</span>
                    <span className="block text-xs text-muted-foreground">{g.desc}</span>
                  </span>
                </Choice>
              ))}
            </div>
            {goal === "work" && (
              <div className="mt-1 flex flex-wrap gap-2">
                {WORK_TRACKS.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => setWork(w.id)}
                    className={cn(
                      "rounded-full border-2 px-3 py-1 text-sm font-semibold",
                      work === w.id
                        ? "border-primary bg-primary-soft text-primary"
                        : "border-border",
                    )}
                  >
                    {w.label}
                  </button>
                ))}
              </div>
            )}
            <Button size="lg" className="mt-3 w-full" disabled={!goal} onClick={() => setStep(1)}>
              Tiếp tục <ArrowRight />
            </Button>
          </>
        )}

        {step === 1 && !testing && (
          <>
            <DialogTitle className="mt-2 text-2xl font-extrabold">
              Kiểm tra nhanh hay tự chọn trình độ?
            </DialogTitle>
            <DialogDescription>
              Người Việt hay lệch giữa đọc hiểu và nghe-nói. Làm bài test 2 phút giúp xếp đúng lộ
              trình nhất!
            </DialogDescription>

            <button
              type="button"
              onClick={() => {
                setQuizAnswers([]);
                setQIdx(0);
                setDiagnosis(null);
                setTesting(true);
              }}
              className="mt-2 flex w-full items-center gap-3 rounded-2xl border-2 border-primary bg-primary-soft p-4 text-left transition-transform hover:-translate-y-0.5"
            >
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-navy text-lime">
                <Sparkles className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2 font-extrabold text-foreground">
                  Chẩn đoán nhanh 6 câu (~2 phút)
                  <span className="rounded-full bg-lime px-2 py-0.5 text-[10px] font-extrabold text-navy">
                    KHUYÊN DÙNG
                  </span>
                </span>
                <span className="block text-xs text-muted-foreground">
                  Đo đồng thời Nghe hiểu tốc độ thật &amp; Phản xạ tránh lỗi Vietlish.
                </span>
              </span>
              <ArrowRight className="size-4 shrink-0 text-primary" />
            </button>

            <p className="mt-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Hoặc tự chọn trình độ hiện tại
            </p>
            <div className="grid gap-2">
              {LEVELS.map((l) => (
                <Choice
                  key={l.id}
                  active={level === l.id}
                  onClick={() => {
                    setDiagnosis(null);
                    setLevel(l.id);
                  }}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold">{l.label}</span>
                    <span className="block text-xs text-muted-foreground">{l.desc}</span>
                  </span>
                </Choice>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-[auto_1fr] gap-2">
              <Button variant="outline" size="lg" onClick={() => setStep(0)}>
                Quay lại
              </Button>
              <Button size="lg" disabled={!level} onClick={() => setStep(2)}>
                Tiếp tục <ArrowRight />
              </Button>
            </div>
          </>
        )}

        {step === 1 && testing && currentQ && (
          <>
            <div className="mt-1 flex items-center justify-between text-xs font-bold text-muted-foreground">
              <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-0.5 text-primary">
                {currentQ.axis === "listening" && <Headphones className="size-3" />}
                {currentQ.badge}
              </span>
              <span>
                Câu {qIdx + 1}/{PLACEMENT_QUESTIONS.length}
              </span>
            </div>
            <DialogTitle className="mt-2 text-lg font-extrabold">{currentQ.prompt}</DialogTitle>
            <DialogDescription className="sr-only">
              Bài kiểm tra chẩn đoán trình độ đầu vào
            </DialogDescription>

            {currentQ.audio && (
              <div className="my-2 flex items-center justify-center gap-3 rounded-2xl bg-muted/60 p-4">
                <button
                  type="button"
                  onClick={() => speak(currentQ.audio!, 0.9)}
                  className="bg-brand inline-flex size-14 items-center justify-center rounded-full text-white shadow-pop active:scale-95"
                  aria-label="Nghe câu mẫu"
                >
                  <Volume2 className="size-6" />
                </button>
                <div className="text-left text-xs">
                  <p className="font-bold text-foreground">Bấm để nghe lại</p>
                  <button
                    type="button"
                    onClick={() => speak(currentQ.audio!, 0.65)}
                    className="mt-1 font-semibold text-primary hover:underline"
                  >
                    🐢 Nghe chậm hơn
                  </button>
                </div>
              </div>
            )}

            <div className="mt-2 grid gap-2">
              {currentQ.options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => answerQuiz(idx)}
                  className="min-h-12 rounded-2xl border-2 border-border bg-card px-4 py-3 text-left text-sm font-semibold shadow-press transition-colors hover:border-primary/60 hover:bg-primary-soft"
                >
                  {opt}
                </button>
              ))}
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="mt-2"
              onClick={() => {
                stopSpeaking();
                setTesting(false);
              }}
            >
              Quay lại tự chọn trình độ
            </Button>
          </>
        )}

        {step === 2 && (
          <>
            <DialogTitle className="mt-2 text-2xl font-extrabold">Mục tiêu mỗi ngày</DialogTitle>
            <DialogDescription>
              Học đều đặn mỗi ngày hiệu quả hơn học dồn. Một bài giao tiếp ≈ 100 XP.
            </DialogDescription>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {DAILY_GOALS.map((g) => (
                <Choice
                  key={g.xp}
                  active={daily === g.xp}
                  onClick={() => setDaily(g.xp)}
                  className="flex-col items-start"
                >
                  <span className="text-lg font-extrabold">{g.minutes} phút</span>
                  <span className="text-xs text-muted-foreground">
                    {g.label} · {g.xp} XP
                  </span>
                </Choice>
              ))}
            </div>
            <div className="mt-3 space-y-1.5 rounded-2xl bg-accent-soft p-3.5 text-sm">
              {diagnosis && (
                <p className="text-xs font-extrabold text-primary">
                  ✨ Kết quả chẩn đoán: {diagnosis.score}/{diagnosis.total} câu (Nghe:{" "}
                  {diagnosis.listeningScore}/{diagnosis.listeningTotal})
                </p>
              )}
              <p>
                Lộ trình đề xuất cho bạn:{" "}
                <b>{getTrack(suggestedTrackId)?.title ?? "Giao tiếp cơ bản"}</b>
              </p>
              <p className="text-xs text-muted-foreground">
                {diagnosis
                  ? diagnosis.summary
                  : level === "beginner"
                    ? "Bắt đầu bằng 1 tuần Gỡ gốc Phát âm giúp bạn hết rụng âm cuối và nghe tốt hơn hẳn."
                    : level === "elementary"
                      ? "Nền tảng giao tiếp vững trước khi sang chuyên ngành."
                      : "Phù hợp để nâng phản xạ chuyên sâu và mở rộng ý tự nhiên."}
              </p>
            </div>
            <div className="mt-3 grid grid-cols-[auto_1fr] gap-2">
              <Button variant="outline" size="lg" onClick={() => setStep(1)}>
                Quay lại
              </Button>
              <Button size="lg" onClick={() => void finish()} disabled={busy}>
                {busy ? <Loader2 className="animate-spin" /> : <Check />} Bắt đầu học
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Choice({
  active,
  onClick,
  children,
  className,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "flex w-full items-center gap-3 rounded-2xl border-2 p-3 text-left transition-colors",
        active ? "border-primary bg-primary-soft" : "border-border bg-card hover:border-primary/40",
        className,
      )}
    >
      {children}
    </button>
  );
}
