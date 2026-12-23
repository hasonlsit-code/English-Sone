import { useEffect, useState, type ReactElement } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  GraduationCap,
  Headphones,
  MessagesSquare,
  Plane,
  RotateCcw,
  Sparkles,
  Volume2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { getTrack } from "@/data/curriculum";
import { readGuestDiagnosis, saveGuestDiagnosis } from "@/lib/guest-trial";
import { PLACEMENT_QUESTIONS, evaluatePlacement, type PlacementResult } from "@/lib/placement";
import type { GoalId } from "@/lib/preferences";
import { speak, stopSpeaking } from "@/lib/speech";
import { cn } from "@/lib/utils";
import { TrialLesson } from "./TrialLesson";

const GOALS: { id: GoalId; label: string; desc: string; icon: typeof MessagesSquare }[] = [
  {
    id: "daily",
    label: "Giao tiếp hằng ngày",
    desc: "Tự tin trò chuyện, xem phim",
    icon: MessagesSquare,
  },
  {
    id: "work",
    label: "Công việc",
    desc: "Công sở, IT, ngân hàng, y tế, sales, F&B",
    icon: Briefcase,
  },
  { id: "travel", label: "Du lịch", desc: "Sân bay, khách sạn, hỏi đường", icon: Plane },
  { id: "exam", label: "IELTS Speaking", desc: "Mở ý A.R.E.A, nâng Band", icon: GraduationCap },
];

const WORK_TRACKS = [
  { id: "office", label: "Công sở" },
  { id: "tech", label: "Công nghệ & IT" },
  { id: "banking", label: "Ngân hàng" },
  { id: "health", label: "Y tế & Sức khỏe" },
  { id: "sales", label: "Bán hàng & CSKH" },
  { id: "fnb", label: "Nhà hàng & F&B" },
];

export function GuestPlacementDialog({ children }: { children: ReactElement }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[92dvh] w-[calc(100%-1.5rem)] overflow-y-auto rounded-3xl bg-card p-5 sm:max-w-lg sm:rounded-3xl sm:p-7">
        <GuestPlacementFlow onClose={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

function GuestPlacementFlow({ onClose }: { onClose: () => void }) {
  const existing = readGuestDiagnosis();
  const [phase, setPhase] = useState<"goal" | "quiz" | "result">(existing ? "result" : "goal");
  const [goal, setGoal] = useState<GoalId>(existing?.goal ?? "daily");
  const [work, setWork] = useState<string>(existing?.workTrack ?? "office");
  const [qIdx, setQIdx] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<PlacementResult | null>(existing?.result ?? null);

  const currentQ = phase === "quiz" ? PLACEMENT_QUESTIONS[qIdx] : undefined;

  useEffect(() => {
    if (phase === "quiz" && currentQ?.audio) {
      speak(currentQ.audio, 0.92);
    }
    return () => stopSpeaking();
  }, [phase, qIdx, currentQ]);

  const startQuiz = () => {
    setAnswers([]);
    setQIdx(0);
    setResult(null);
    setPhase("quiz");
  };

  const pickAnswer = (optIdx: number) => {
    stopSpeaking();
    const next = [...answers, optIdx];
    setAnswers(next);
    if (qIdx + 1 < PLACEMENT_QUESTIONS.length) {
      setQIdx(qIdx + 1);
      return;
    }
    const evaluated = evaluatePlacement(next, goal, work);
    saveGuestDiagnosis(evaluated, { goal, workTrack: work });
    setResult(evaluated);
    setPhase("result");
  };

  if (phase === "goal") {
    return (
      <div className="space-y-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-extrabold text-primary">
            <Sparkles className="size-3.5" /> Test xếp lớp nhanh · 2 phút · Không cần đăng nhập
          </span>
          <DialogTitle className="mt-2.5 text-2xl font-black">
            Mục tiêu học tiếng Anh của bạn?
          </DialogTitle>
          <DialogDescription className="mt-1">
            6 câu ngắn đo đồng thời khả năng nghe tốc độ thật và phản xạ tránh Vietlish.
          </DialogDescription>
        </div>

        <div className="grid gap-2">
          {GOALS.map((g) => {
            const Icon = g.icon;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setGoal(g.id)}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border-2 p-3.5 text-left transition-colors",
                  goal === g.id
                    ? "border-primary bg-primary-soft"
                    : "border-border bg-card hover:border-primary/40",
                )}
              >
                <Icon className="size-5 shrink-0 text-primary" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-extrabold text-foreground">{g.label}</span>
                  <span className="block text-xs text-muted-foreground">{g.desc}</span>
                </span>
              </button>
            );
          })}
        </div>

        {goal === "work" && (
          <div className="flex flex-wrap gap-2">
            {WORK_TRACKS.map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => setWork(w.id)}
                className={cn(
                  "rounded-full border-2 px-3 py-1 text-xs font-bold",
                  work === w.id ? "border-primary bg-primary-soft text-primary" : "border-border",
                )}
              >
                {w.label}
              </button>
            ))}
          </div>
        )}

        <Button size="xl" className="w-full" onClick={startQuiz}>
          Bắt đầu 6 câu kiểm tra <ArrowRight />
        </Button>
      </div>
    );
  }

  if (phase === "quiz" && currentQ) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2 text-xs font-bold text-muted-foreground">
          <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-1 text-primary">
            {currentQ.axis === "listening" && <Headphones className="size-3.5" />}
            {currentQ.badge}
          </span>
          <span>
            Câu {qIdx + 1}/{PLACEMENT_QUESTIONS.length}
          </span>
        </div>

        <div className="flex gap-1.5">
          {PLACEMENT_QUESTIONS.map((q, i) => (
            <span
              key={q.id}
              className={cn("h-1.5 flex-1 rounded-full", i <= qIdx ? "bg-primary" : "bg-muted")}
            />
          ))}
        </div>

        <DialogTitle className="text-lg font-extrabold leading-snug">{currentQ.prompt}</DialogTitle>
        <DialogDescription className="sr-only">
          Bài kiểm tra xếp lớp 6 câu không cần tài khoản
        </DialogDescription>

        {currentQ.audio && (
          <div className="flex items-center justify-center gap-3 rounded-2xl bg-primary-soft/70 p-4">
            <button
              type="button"
              onClick={() => speak(currentQ.audio!, 0.92)}
              className="bg-brand inline-flex size-14 items-center justify-center rounded-full text-white shadow-pop active:scale-95"
              aria-label="Nghe câu mẫu"
            >
              <Volume2 className="size-6" />
            </button>
            <div className="text-left text-xs">
              <p className="font-extrabold text-foreground">Bấm để nghe lại</p>
              <button
                type="button"
                onClick={() => speak(currentQ.audio!, 0.65)}
                className="mt-1 font-bold text-primary hover:underline"
              >
                🐢 Nghe chậm 0.65x
              </button>
            </div>
          </div>
        )}

        <div className="grid gap-2">
          {currentQ.options.map((opt, idx) => (
            <button
              key={opt}
              type="button"
              onClick={() => pickAnswer(idx)}
              className="min-h-12 rounded-2xl border-2 border-border bg-card px-4 py-3 text-left text-sm font-semibold shadow-press transition-colors hover:border-primary/60 hover:bg-primary-soft"
            >
              {opt}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            stopSpeaking();
            setPhase("goal");
          }}
          className="text-xs font-semibold text-muted-foreground hover:text-foreground"
        >
          ← Đổi mục tiêu
        </button>
      </div>
    );
  }

  const diag = result!;
  const recTrack = getTrack(diag.track) ?? getTrack("core")!;
  const firstLesson = recTrack.units[0]?.lessons[0];

  return (
    <div className="space-y-4">
      <div className="bg-mesh relative overflow-hidden rounded-3xl p-5 text-white">
        <div className="bg-dots absolute inset-0 opacity-25" aria-hidden />
        <div className="relative">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-extrabold">
            <CheckCircle2 className="size-3.5 text-honey" /> Kết quả xếp lớp của bạn
          </span>
          <DialogTitle className="mt-2.5 text-2xl font-black text-white">
            Đạt {diag.score}/{diag.total} câu · Lộ trình gợi ý: {recTrack.title}
          </DialogTitle>
          <DialogDescription className="mt-1.5 text-sm text-white/80">
            Nghe hiểu: {diag.listeningScore}/{diag.listeningTotal} · Phản xạ &amp; ngữ dụng:{" "}
            {diag.score - diag.listeningScore}/{diag.total - diag.listeningTotal}
          </DialogDescription>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-background p-4 text-sm leading-relaxed">
        <p className="font-bold text-foreground">Nhận xét từ Sonevo</p>
        <p className="mt-1 text-muted-foreground">{diag.summary}</p>
        {firstLesson && (
          <p className="mt-2.5 rounded-xl bg-primary-soft px-3 py-2 text-xs font-semibold text-primary">
            Bài khởi đầu gợi ý: <b>{firstLesson.titleVi}</b> ({firstLesson.level} · ~
            {firstLesson.minutes} phút)
          </p>
        )}
      </div>

      <div className="grid gap-2">
        {firstLesson && (
          <TrialLesson lesson={firstLesson}>
            <Button size="xl" className="w-full">
              Học thử ngay: {firstLesson.titleVi} <ArrowRight />
            </Button>
          </TrialLesson>
        )}
        <Button size="lg" variant="outline" className="w-full" asChild onClick={onClose}>
          <Link to="/learn/$trackId" params={{ trackId: recTrack.id }}>
            Xem chi tiết lộ trình {recTrack.title}
          </Link>
        </Button>
        <Button size="lg" variant="secondary" className="w-full" asChild onClick={onClose}>
          <Link
            to="/auth"
            search={{
              mode: "signup",
              redirect: firstLesson ? `/talk/${firstLesson.id}` : `/learn/${recTrack.id}`,
            }}
          >
            Tạo tài khoản miễn phí để lưu lộ trình này
          </Link>
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setPhase("goal")}>
          <RotateCcw className="size-3.5" /> Làm lại bài test
        </Button>
      </div>
    </div>
  );
}
