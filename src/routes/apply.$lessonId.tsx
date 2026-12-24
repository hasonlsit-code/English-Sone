import { useMemo, useState } from "react";
import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  BookOpenText,
  Gamepad2,
  Headphones,
  Layers,
  Lock,
  PenLine,
  Play,
  Sparkles,
  Timer,
} from "lucide-react";

import { AuthGateDialog } from "@/components/app/AuthGateDialog";
import { LessonCheatSheet } from "@/components/apply/LessonCheatSheet";
import { LessonDictation } from "@/components/apply/LessonDictation";
import { LessonFlashcards } from "@/components/apply/LessonFlashcards";
import { LessonMatchSprint } from "@/components/apply/LessonMatchSprint";
import { LessonPersonalize } from "@/components/apply/LessonPersonalize";
import { LevelPill, toneOf } from "@/components/learn/bits";
import { Button } from "@/components/ui/button";
import { getLesson } from "@/data/curriculum";
import { useAuth } from "@/hooks/use-auth";
import type { RushTopic } from "@/lib/sona-rush";
import {
  APPLY_TABS,
  STUDY_SCOPES,
  collectStudyPhrases,
  type ApplyTab,
  type StudyScope,
} from "@/lib/study-kit";
import { cn } from "@/lib/utils";

type ApplySearch = {
  tab?: ApplyTab;
  scope?: StudyScope;
};

const VALID_RUSH_TOPICS = new Set<string>([
  "core",
  "pronunciation",
  "ielts",
  "office",
  "travel",
  "tech",
  "banking",
  "health",
  "sales",
  "fnb",
]);

export const Route = createFileRoute("/apply/$lessonId")({
  validateSearch: (s: Record<string, unknown>): ApplySearch => {
    const out: ApplySearch = {};
    if (typeof s["tab"] === "string" && (APPLY_TABS as readonly string[]).includes(s["tab"])) {
      out.tab = s["tab"] as ApplyTab;
    }
    if (
      typeof s["scope"] === "string" &&
      (STUDY_SCOPES as readonly string[]).includes(s["scope"])
    ) {
      out.scope = s["scope"] as StudyScope;
    }
    return out;
  },
  loader: ({ params }) => {
    const ref = getLesson(params.lessonId);
    if (!ref) throw notFound();
    return {
      title: ref.lesson.titleVi,
      trackTitle: ref.track.title,
      goal: ref.lesson.goal,
    };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `Bộ vận dụng: ${loaderData?.title ?? "Ôn tập"} · Sonevo` },
      {
        name: "description",
        content: `Flashcard 3D, Nghe chép chính tả, Nối cặp 60s, Tự đặt câu cùng AI và Sổ tay Audio Loop cho bài ${loaderData?.title ?? ""}.`,
      },
      { property: "og:title", content: `Bộ vận dụng: ${loaderData?.title ?? "Ôn tập"} · Sonevo` },
    ],
  }),
  component: ApplyLessonPage,
});

const TAB_META: {
  id: ApplyTab;
  label: string;
  shortLabel: string;
  icon: typeof Layers;
  deep: boolean;
  gateTitle: string;
  gateDesc: string;
}[] = [
  {
    id: "flashcards",
    label: "Flashcard 3D",
    shortLabel: "Flashcard",
    icon: Layers,
    deep: false,
    gateTitle: "Flashcard 3D trọn bộ",
    gateDesc: "Tạo tài khoản miễn phí để học hết bộ thẻ và lưu lịch ôn ngắt quãng SRS.",
  },
  {
    id: "cheatsheet",
    label: "Sổ tay & Audio",
    shortLabel: "Sổ tay",
    icon: BookOpenText,
    deep: false,
    gateTitle: "Sổ tay & Audio Loop",
    gateDesc: "Đăng ký miễn phí để bật chế độ Podcast nghe lặp tự động.",
  },
  {
    id: "dictation",
    label: "Nghe chép",
    shortLabel: "Nghe chép",
    icon: Headphones,
    deep: true,
    gateTitle: "Luyện Nghe chép chính tả (Dictation)",
    gateDesc:
      "Chế độ luyện tai sâu với 2 cấp độ (Điền từ khóa & Chép trọn câu) kèm chấm lỗi từng từ và lưu lịch ôn SRS.",
  },
  {
    id: "match",
    label: "Nối cặp 60s",
    shortLabel: "Nối cặp",
    icon: Timer,
    deep: true,
    gateTitle: "Thử thách Nối cặp tốc độ 60 giây",
    gateDesc:
      "Luyện phản xạ đọc–hiểu cực nhanh với bộ đếm giờ, chuỗi combo, kỷ lục cá nhân và cộng điểm XP.",
  },
  {
    id: "personalize",
    label: "Tự đặt câu AI",
    shortLabel: "Đặt câu AI",
    icon: PenLine,
    deep: true,
    gateTitle: "Tự đặt câu cá nhân hóa & AI Sona chấm",
    gateDesc:
      "Áp dụng khung câu vào tình huống thật của bạn (nói hoặc gõ), nhận chấm điểm + câu nâng cấp tự nhiên từ AI Sona và lưu Sổ tay cá nhân.",
  },
];

function ApplyLessonPage() {
  const { lessonId } = Route.useParams();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isGuest = !user;

  const ref = getLesson(lessonId)!;
  const { lesson, unit, track, prev, next } = ref;
  const tone = toneOf(track.id);

  // Guests always land safely on a previewable tab (flashcards or cheatsheet) so there's never an abrupt wall on load
  const requestedTab: ApplyTab = search.tab ?? "flashcards";
  const activeTab: ApplyTab =
    isGuest && TAB_META.find((t) => t.id === requestedTab)?.deep ? "flashcards" : requestedTab;
  const requestedScope: StudyScope = search.scope ?? "lesson";
  const activeScope: StudyScope =
    isGuest && requestedScope !== "lesson" ? "lesson" : requestedScope;

  const [gate, setGate] = useState<{
    open: boolean;
    title: string;
    desc: string;
    redirect: string;
  }>({
    open: false,
    title: "",
    desc: "",
    redirect: `/apply/${lesson.id}`,
  });

  const openGate = (title: string, desc: string, redirect?: string) => {
    setGate({
      open: true,
      title,
      desc,
      redirect: redirect ?? `/apply/${lesson.id}?tab=${activeTab}&scope=${activeScope}`,
    });
  };

  const lessonCount = useMemo(() => collectStudyPhrases(lesson.id, "lesson").length, [lesson.id]);
  const unitCount = useMemo(() => collectStudyPhrases(lesson.id, "unit").length, [lesson.id]);
  const trackCount = useMemo(() => collectStudyPhrases(lesson.id, "track").length, [lesson.id]);

  const items = useMemo(
    () => collectStudyPhrases(lesson.id, activeScope),
    [lesson.id, activeScope],
  );

  const selectTab = (tab: (typeof TAB_META)[number]) => {
    if (isGuest && tab.deep) {
      openGate(
        tab.gateTitle,
        tab.gateDesc,
        `/apply/${lesson.id}?tab=${tab.id}&scope=${activeScope}`,
      );
      return;
    }
    void navigate({
      to: "/apply/$lessonId",
      params: { lessonId: lesson.id },
      search: { tab: tab.id, scope: activeScope },
      replace: true,
    });
  };

  const selectScope = (scope: StudyScope) => {
    if (isGuest && scope !== "lesson") {
      openGate(
        scope === "track"
          ? `Bộ ôn tập trọn lộ trình ${track.title} (${trackCount} mẫu câu)`
          : `Bộ ôn tập trọn chủ đề ${unit.title} (${unitCount} mẫu câu)`,
        "Đăng ký tài khoản miễn phí để gộp ôn tập nhiều bài cùng lúc, lưu tiến độ SRS và phá kỷ lục thời gian.",
        `/apply/${lesson.id}?tab=${activeTab}&scope=${scope}`,
      );
      return;
    }
    void navigate({
      to: "/apply/$lessonId",
      params: { lessonId: lesson.id },
      search: { tab: activeTab, scope },
      replace: true,
    });
  };

  const rushTopic: RushTopic = VALID_RUSH_TOPICS.has(track.id) ? (track.id as RushTopic) : "all";
  const scopeLabel =
    activeScope === "lesson" ? lesson.titleVi : activeScope === "unit" ? unit.title : track.title;

  return (
    <div className="space-y-5">
      {/* Top Breadcrumb + Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          to="/learn/$trackId"
          params={{ trackId: track.id }}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" /> {track.title}
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          {user ? (
            <Button size="sm" variant="outline" asChild>
              <Link to="/talk/$lessonId" params={{ lessonId: lesson.id }}>
                <Play className="size-3.5 fill-current" /> Học lại hội thoại
              </Link>
            </Button>
          ) : (
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                openGate(
                  `bài học giao tiếp "${lesson.titleVi}"`,
                  "Tạo tài khoản miễn phí để học trọn 6 chặng hội thoại, luyện nói AI chấm 4 tiêu chí và lưu sao hoàn thành.",
                  `/talk/${lesson.id}`,
                )
              }
            >
              <Play className="size-3.5 fill-current" /> Vào bài học đầy đủ
            </Button>
          )}
          <Button size="sm" variant="secondary" asChild>
            <Link to="/play" search={{ topic: rushTopic }}>
              <Gamepad2 className="size-3.5 text-primary" /> Chơi Sona Rush
            </Link>
          </Button>
        </div>
      </div>

      {/* Header Banner */}
      <header className="relative overflow-hidden rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6">
        <div className={cn("absolute inset-x-0 top-0 h-1", tone.bg)} aria-hidden />
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-0.5 text-[11px] font-extrabold text-primary">
                <Sparkles className="size-3" /> Bộ vận dụng 360°
              </span>
              <LevelPill level={lesson.level} />
              <span className="text-xs font-semibold text-muted-foreground">{unit.title}</span>
            </div>
            <h1 className="mt-2 font-display text-2xl font-black text-foreground sm:text-3xl">
              {lesson.titleVi}
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
              {lesson.goal}
            </p>
          </div>
        </div>

        {/* Scope Selector */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-border/70 pt-3.5">
          <span className="mr-1 text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
            Phạm vi ôn:
          </span>
          {(
            [
              { id: "lesson", label: `Bài này (${lessonCount})` },
              { id: "unit", label: `Cả chủ đề (${unitCount})` },
              { id: "track", label: `Cả lộ trình (${trackCount})` },
            ] as const
          ).map((sc) => {
            const locked = isGuest && sc.id !== "lesson";
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => selectScope(sc.id)}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold transition-colors",
                  activeScope === sc.id
                    ? "border-primary bg-primary-soft text-primary"
                    : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground",
                )}
              >
                {locked && <Lock className="size-3" />}
                {sc.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* 5 Study Modes + Sona Rush Deep Link */}
      <nav
        aria-label="Chọn phương pháp vận dụng"
        className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6"
      >
        {TAB_META.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          const locked = isGuest && t.deep;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => selectTab(t)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center justify-center gap-1.5 rounded-2xl border-2 px-3 py-3 text-xs font-extrabold transition-all",
                active
                  ? "border-primary bg-primary text-primary-foreground shadow-sm"
                  : "border-border bg-card text-foreground hover:border-primary/45",
              )}
            >
              <Icon className="size-4 shrink-0" />
              <span className="truncate">{t.shortLabel}</span>
              {locked && <Lock className="size-3 shrink-0 opacity-70" />}
            </button>
          );
        })}

        <Link
          to="/play"
          search={{ topic: rushTopic }}
          className="flex items-center justify-center gap-1.5 rounded-2xl border-2 border-amber-400/50 bg-amber-400/15 px-3 py-3 text-xs font-extrabold text-amber-800 transition-colors hover:bg-amber-400/25 dark:text-amber-200"
        >
          <Gamepad2 className="size-4 shrink-0" />
          <span className="truncate">Sona Rush ⚡</span>
        </Link>
      </nav>

      {/* Active Study Mode Panel */}
      <section aria-live="polite" className={cn(activeTab !== "cheatsheet" && "mx-auto max-w-4xl")}>
        {activeTab === "flashcards" && (
          <LessonFlashcards
            items={items}
            lessonTitle={scopeLabel}
            isGuest={isGuest}
            onRequireAuth={(title, desc) => openGate(title, desc)}
          />
        )}
        {activeTab === "cheatsheet" && (
          <LessonCheatSheet
            lesson={lesson}
            items={items}
            isGuest={isGuest}
            onRequireAuth={(title, desc) => openGate(title, desc)}
          />
        )}
        {activeTab === "dictation" && !isGuest && (
          <LessonDictation items={items} lessonTitle={scopeLabel} />
        )}
        {activeTab === "match" && !isGuest && (
          <LessonMatchSprint
            items={items}
            scopeKey={`${track.id}:${activeScope}:${lesson.id}`}
            lessonTitle={scopeLabel}
          />
        )}
        {activeTab === "personalize" && !isGuest && (
          <LessonPersonalize lesson={lesson} items={items} />
        )}
      </section>

      {/* Prev / Next Lesson Study-Kit Footer */}
      {(prev || next) && (
        <footer className="grid gap-2 border-t border-border pt-4 sm:grid-cols-2">
          {prev ? (
            <Link
              to="/apply/$lessonId"
              params={{ lessonId: prev.id }}
              search={{ tab: activeTab, scope: "lesson" }}
              className="flex items-center gap-2 rounded-2xl border border-border bg-card p-3.5 text-left transition-colors hover:border-primary/40"
            >
              <ArrowLeft className="size-4 shrink-0 text-muted-foreground" />
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-muted-foreground">Bài trước</p>
                <p className="truncate text-sm font-extrabold text-foreground">{prev.titleVi}</p>
              </div>
            </Link>
          ) : (
            <div />
          )}
          {next && (
            <Link
              to="/apply/$lessonId"
              params={{ lessonId: next.id }}
              search={{ tab: activeTab, scope: "lesson" }}
              className="flex items-center justify-end gap-2 rounded-2xl border border-border bg-card p-3.5 text-right transition-colors hover:border-primary/40"
            >
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-muted-foreground">Bài tiếp theo</p>
                <p className="truncate text-sm font-extrabold text-foreground">{next.titleVi}</p>
              </div>
              <ArrowRight className="size-4 shrink-0 text-primary" />
            </Link>
          )}
        </footer>
      )}

      {/* PLG Soft-Gate Dialog */}
      <AuthGateDialog
        open={gate.open}
        onOpenChange={(open) => setGate((g) => ({ ...g, open }))}
        featureTitle={gate.title}
        featureDesc={gate.desc}
        redirectTo={gate.redirect}
      />
    </div>
  );
}
