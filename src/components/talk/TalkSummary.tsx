import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Flame,
  Loader2,
  Map,
  Mic,
  RotateCcw,
  Sparkles,
  Target,
  Wrench,
  Zap,
} from "lucide-react";

import { openTutor, openVoiceCall } from "@/components/chat/tutor-store";
import { Ring, Stars } from "@/components/learn/bits";
import { Button } from "@/components/ui/button";
import type { Lesson, Track } from "@/data/curriculum";
import { PASS_PCT, starsFor } from "@/lib/curriculum";
import type { SessionResult } from "@/lib/progress";
import { VERDICT_META, type DialogueSpeakingReport } from "@/lib/speaking-eval";
import { cn } from "@/lib/utils";

interface Props {
  lesson: Lesson;
  track: Track;
  correct: number;
  total: number;
  result: SessionResult | undefined;
  saving: boolean;
  error: string | null;
  onSaveRetry: () => void;
  speakingReport?: DialogueSpeakingReport | null | undefined;
  next?: Lesson | undefined;
  onRetry: () => void;
}

export function TalkSummary({
  lesson,
  track,
  correct,
  total,
  result,
  saving,
  error,
  onSaveRetry,
  speakingReport,
  next,
  onRetry,
}: Props) {
  const pct = total ? Math.round((correct / total) * 100) : 0;
  const stars = starsFor(pct);
  const passed = pct >= PASS_PCT;
  const headline =
    pct >= 90
      ? "Xuất sắc!"
      : pct >= 75
        ? "Làm rất tốt!"
        : passed
          ? "Hoàn thành bài học!"
          : pct >= 40
            ? "Gần được rồi, thử lại nhé!"
            : "Ôn lại một chút rồi thử lại nhé!";

  const launchVoiceMission = () => {
    if (lesson.aiMission) {
      openVoiceCall({
        title: lesson.titleVi,
        scenario: lesson.aiMission.scenario,
        openingEn: lesson.aiMission.openingEn,
        openingVi: lesson.aiMission.openingVi,
        level: lesson.level,
        autoStart: true,
      });
    } else {
      openVoiceCall({
        scenarioId: "free-talk",
        title: lesson.titleVi,
        scenario: `Practice speaking naturally in the real-life situation: ${lesson.titleVi}`,
        level: lesson.level,
        autoStart: true,
      });
    }
  };

  const launchMission = () => {
    if (lesson.aiMission) {
      openTutor({
        mode: "mission",
        mission: {
          lessonTitle: lesson.titleVi,
          scenario: lesson.aiMission.scenario,
          checklist: lesson.aiMission.checklist,
          phrases: lesson.phrases.map((p) => p.en),
          openingEn: lesson.aiMission.openingEn,
          openingVi: lesson.aiMission.openingVi,
        },
      });
    } else {
      openTutor({
        mode: "roleplay",
        prompt: lesson.titleVi,
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-mesh relative overflow-hidden rounded-3xl p-6 text-center text-white shadow-pop ring-1 ring-white/10">
        <div className="bg-dots absolute inset-0 opacity-35" aria-hidden />
        <div className="relative flex flex-col items-center">
          <Ring
            value={pct}
            size={120}
            stroke={10}
            trackClass="stroke-white/15"
            barClass="stroke-accent"
          >
            <span className="font-display text-3xl font-extrabold">{pct}%</span>
          </Ring>
          <Stars count={stars} className="mt-3 [&_svg]:size-7" />
          <h1 className="mt-3 font-display text-2xl font-extrabold">{headline}</h1>
          <p className="text-sm text-white/75">
            {lesson.titleVi} · {correct}/{total} câu đúng
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Tile icon={<Zap className="size-5" />} label="XP" tone="bg-primary-soft text-primary">
          {saving ? <Loader2 className="size-5 animate-spin" /> : `+${result?.xp_gained ?? 0}`}
        </Tile>
        <Tile
          icon={<Flame className="size-5" />}
          label="Chuỗi ngày"
          tone="bg-accent-soft text-streak"
        >
          {result?.streak ?? "–"}
        </Tile>
        <Tile
          icon={<Target className="size-5" />}
          label="Mẫu câu đã nhớ"
          tone="bg-success-soft text-success"
        >
          {result ? `+${result.newly_mastered}` : "–"}
        </Tile>
      </div>

      {/* Optional Dialogue Speaking AI Coach Recap */}
      {speakingReport && speakingReport.turnsCompleted > 0 && (
        <div className="rounded-3xl border border-border bg-card p-5 shadow-card">
          <div className="flex flex-wrap items-center gap-4">
            <Ring
              value={speakingReport.overallScore}
              size={68}
              stroke={6.5}
              barClass={VERDICT_META[speakingReport.verdict].ringCls}
            >
              <span className="font-display text-lg font-black tabular-nums">
                {speakingReport.overallScore}
              </span>
            </Ring>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="flex items-center gap-1.5 text-xs font-extrabold text-primary">
                  <Award className="size-4" /> Kết quả luyện nói hội thoại AI
                </p>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[11px] font-extrabold",
                    VERDICT_META[speakingReport.verdict].toneCls,
                  )}
                >
                  {VERDICT_META[speakingReport.verdict].label}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Phát âm <b>{speakingReport.scores.pronunciation}</b> · Trôi chảy{" "}
                <b>{speakingReport.scores.fluency}</b> · Chính xác{" "}
                <b>{speakingReport.scores.accuracy}</b> · Tự nhiên{" "}
                <b>{speakingReport.scores.naturalness}</b>
              </p>
              {speakingReport.topIssues[0] && (
                <p className="mt-2 flex items-start gap-1.5 rounded-xl bg-accent-soft/80 px-2.5 py-1.5 text-xs text-foreground">
                  <Wrench className="mt-0.5 size-3.5 shrink-0 text-accent" />
                  <span>
                    <b>Ghi nhớ khắc phục:</b> {speakingReport.topIssues[0].fix}
                  </span>
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Stage 5: Real-world Task-Based AI Mission with Sona */}
      <div className="rounded-3xl border border-primary/30 bg-card p-5 shadow-card">
        <div className="flex items-start gap-3">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-2xl bg-[#111116] text-accent dark:bg-primary/20">
            <Sparkles className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-primary">Bước thực chiến cùng AI Sona</p>
            <h2 className="mt-0.5 font-display text-base font-extrabold">
              Dùng ngay các mẫu câu vừa học vào tình huống thật
            </h2>
            {lesson.aiMission ? (
              <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                {lesson.aiMission.checklist.map((item) => (
                  <li key={item} className="flex items-start gap-1.5">
                    <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-success" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-xs text-muted-foreground">
                Sona sẽ nhập vai tình huống “{lesson.titleVi}” và sửa 1 lỗi tự nhiên nhất sau mỗi
                lượt nói.
              </p>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                size="default"
                className="w-full bg-[#09122D] text-white hover:bg-[#122048] sm:w-auto dark:bg-[#1D63F4]"
                onClick={launchVoiceMission}
              >
                <Mic className="size-4 text-[#A3E635]" /> Gọi thoại thực chiến
              </Button>
              <Button
                size="default"
                variant="outline"
                className="w-full sm:w-auto"
                onClick={launchMission}
              >
                <Sparkles /> Nhắn tin với Sona
              </Button>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl bg-destructive-soft p-4 text-sm text-destructive">
          Chưa lưu được kết quả: {error}
          <Button size="sm" variant="outline" className="ml-2" onClick={onSaveRetry}>
            Thử lưu lại
          </Button>
        </div>
      )}

      {!passed && (
        <p className="rounded-2xl bg-accent-soft p-4 text-sm">
          Cần đạt từ <b>{PASS_PCT}%</b> để hoàn thành bài. Hãy xem lại phần mẫu câu và hội thoại rồi
          làm lại – bài tập sẽ được xáo trộn mới.
        </p>
      )}

      <div className="grid gap-2 sm:grid-cols-2">
        {passed && next ? (
          <Button size="xl" asChild className="sm:col-span-2">
            <Link to="/talk/$lessonId" params={{ lessonId: next.id }}>
              Bài tiếp: {next.titleVi} <ArrowRight />
            </Link>
          </Button>
        ) : null}
        <Button size="lg" variant={passed ? "outline" : "default"} onClick={onRetry}>
          <RotateCcw /> Làm lại
        </Button>
        <Button size="lg" variant="outline" asChild>
          <Link to="/learn/$trackId" params={{ trackId: track.id }}>
            <Map /> Về lộ trình
          </Link>
        </Button>
      </div>
    </div>
  );
}

function Tile({
  icon,
  label,
  tone,
  children,
}: {
  icon: ReactNode;
  label: string;
  tone: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-2xl border bg-card p-3 text-center shadow-card">
      <span
        className={cn("mx-auto inline-flex size-9 items-center justify-center rounded-xl", tone)}
      >
        {icon}
      </span>
      <p className="mt-1.5 text-xl font-extrabold">{children}</p>
      <p className="text-[11px] font-semibold text-muted-foreground">{label}</p>
    </div>
  );
}
