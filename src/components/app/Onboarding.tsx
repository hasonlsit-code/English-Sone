import { useState, type ReactNode } from "react";
import {
  ArrowRight,
  Briefcase,
  Check,
  GraduationCap,
  Loader2,
  MessagesSquare,
  Plane,
} from "lucide-react";
import { toast } from "sonner";

import { LogoMark } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { getTrack } from "@/data/curriculum";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  DAILY_GOALS,
  DEFAULT_DAILY_XP,
  savePrefs,
  type GoalId,
  type LearnerPrefs,
  type SelfLevel,
} from "@/lib/preferences";
import { cn } from "@/lib/utils";

const GOALS: { id: GoalId; label: string; desc: string; icon: typeof MessagesSquare }[] = [
  {
    id: "daily",
    label: "Giao tiếp hằng ngày",
    desc: "Nói chuyện, kết bạn, xem phim",
    icon: MessagesSquare,
  },
  { id: "work", label: "Công việc", desc: "Ngân hàng, IT, văn phòng…", icon: Briefcase },
  { id: "travel", label: "Du lịch", desc: "Tự tin đi nước ngoài", icon: Plane },
  { id: "exam", label: "Học tập & thi cử", desc: "Nền tảng cho IELTS, TOEIC", icon: GraduationCap },
];

const LEVELS: { id: SelfLevel; label: string; desc: string }[] = [
  { id: "beginner", label: "Mới bắt đầu", desc: "Mình biết rất ít hoặc đã mất gốc" },
  { id: "elementary", label: "Biết chút ít", desc: "Hiểu câu đơn giản, nói còn ngập ngừng" },
  { id: "intermediate", label: "Khá", desc: "Nói được chủ đề quen thuộc, muốn nâng cao" },
];

const WORK_TRACKS = [
  { id: "banking", label: "Ngân hàng & Tài chính" },
  { id: "tech", label: "Công nghệ & IT" },
  { id: "office", label: "Công sở & Kinh doanh" },
];

/** Recommendation rule: everyone below "intermediate" starts with the core track. */
export function recommendTrack(
  goal: GoalId | undefined,
  level: SelfLevel | undefined,
  workTrack?: string,
) {
  if (level !== "intermediate") return "core";
  if (goal === "travel") return "travel";
  if (goal === "work") return workTrack ?? "office";
  return "core";
}

export function Onboarding({
  open,
  prefs,
  onDone,
}: {
  open: boolean;
  prefs: LearnerPrefs;
  onDone: () => void;
}) {
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState<GoalId | undefined>(prefs.goal);
  const [level, setLevel] = useState<SelfLevel | undefined>(prefs.level);
  const [work, setWork] = useState<string>("banking");
  const [daily, setDaily] = useState<number>(prefs.dailyXp ?? DEFAULT_DAILY_XP);
  const [busy, setBusy] = useState(false);

  const finish = async () => {
    setBusy(true);
    try {
      await savePrefs(prefs, {
        onboarded: true,
        goal,
        level,
        dailyXp: daily,
        track: recommendTrack(goal, level, work),
      });
      onDone();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Không lưu được");
    } finally {
      setBusy(false);
    }
  };

  const skip = async () => {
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

        {step === 1 && (
          <>
            <DialogTitle className="mt-2 text-2xl font-extrabold">
              Trình độ hiện tại của bạn?
            </DialogTitle>
            <DialogDescription>Đừng lo, bạn có thể đổi lộ trình bất cứ lúc nào.</DialogDescription>
            <div className="mt-2 grid gap-2">
              {LEVELS.map((l) => (
                <Choice key={l.id} active={level === l.id} onClick={() => setLevel(l.id)}>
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
            <div className="mt-3 rounded-2xl bg-accent-soft p-3 text-sm">
              Gợi ý lộ trình cho bạn: <b>{getTrack(recommendTrack(goal, level, work))?.title}</b>
              {level !== "intermediate" && " – nền tảng vững trước khi học chuyên ngành."}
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
