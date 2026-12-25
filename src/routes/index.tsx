import { useEffect, useMemo, useState, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowRight,
  BookOpenText,
  CalendarClock,
  Check,
  ChevronRight,
  Dumbbell,
  Flame,
  Gamepad2,
  GraduationCap,
  Layers,
  Mic,
  PenLine,
  Play,
  RefreshCw,
  Search,
  Sparkles,
  Volume2,
  Zap,
} from "lucide-react";

import { Onboarding } from "@/components/app/Onboarding";
import { TopPulseBar } from "@/components/dashboard/TopPulseBar";
import { PetSetupDialog } from "@/components/pet/PetSetupDialog";
import { GameCard3DCanvas } from "@/components/three/GameCard3DCanvas";
import { LessonGarden } from "@/components/dashboard/LessonGarden";
import gardenStyles from "@/components/dashboard/garden.css?url";
import { GuestPlacementDialog } from "@/components/learn/GuestPlacementDialog";
import { StudioDemo } from "@/components/learn/StudioDemo";
import { RedPen } from "@/components/home/RedPen";
import { trackIconSrc } from "@/components/learn/track-art";
import { TrackTile } from "@/components/learn/TrackTile";
import { TrialLesson } from "@/components/learn/TrialLesson";
import { SonaAvatar } from "@/components/chat/SonaAvatar";
import { openTutor, openVoiceCall } from "@/components/chat/tutor-store";
import { LevelPill, Ring, toneOf } from "@/components/learn/bits";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { TRACKS, allLessons, getTrack, trackLessons, type Phrase } from "@/data/curriculum";
import { useAuth } from "@/hooks/use-auth";
import { useLearner } from "@/hooks/use-learner";
import { useAdminMe } from "@/lib/admin-api";
import {
  countPhrases,
  duePhraseKeys,
  lessonState,
  trackProgress,
  type ScoreMap,
} from "@/lib/curriculum";
import { GRAMMAR_LESSONS } from "@/lib/grammar";
import { readGuestDiagnosis } from "@/lib/guest-trial";
import {
  DEFAULT_PET,
  isPetSetupDismissed,
  normalizePetConfig,
  readLocalPet,
  type PetConfig,
} from "@/lib/pet";
import { DEFAULT_DAILY_XP, usePrefs } from "@/lib/preferences";
import {
  sessionsQuery,
  useLessonScores,
  useProfile,
  useTodayXp,
  type SessionRow,
} from "@/lib/progress";
import { dailyPlan } from "@/lib/study";
import { readRushStats, type RushStats } from "@/lib/sona-rush";
import { PronunciationPractice } from "@/components/learn/PronunciationPractice";
import { pickNextBatch, xpForLevel } from "@/lib/srs";
import { LEVELS, batchLabel } from "@/lib/vocab";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    links: [{ rel: "stylesheet", href: gardenStyles }],
    meta: [
      { title: "Sonevo – Học tiếng Anh giao tiếp theo lộ trình" },
      {
        name: "description",
        content:
          "Lộ trình tiếng Anh giao tiếp thực tế dành riêng cho người Việt: gỡ gốc phát âm, giao tiếp đời sống, IELTS Speaking và chuyên ngành.",
      },
      { property: "og:title", content: "Sonevo – Learn · Practice · Grow" },
      {
        property: "og:description",
        content: "Luyện nghe và nói tiếng Anh qua hội thoại hằng ngày cùng Sona.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-24 rounded-2xl" />
        <div className="grid gap-4 lg:grid-cols-12">
          <Skeleton className="h-56 rounded-3xl lg:col-span-8" />
          <Skeleton className="h-56 rounded-3xl lg:col-span-4" />
        </div>
        <div className="grid gap-4 md:grid-cols-4">
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
        </div>
      </div>
    );
  }
  return user ? <Dashboard uid={user.id} /> : <Landing />;
}

const FAQ = [
  {
    q: "Mình có thể thử trước khi tạo tài khoản không?",
    a: "Có. Bấm “Học thử ngay” để nghe, nói thử 10–15 giây rồi xem Sona chấm điểm và chỉ chỗ cần sửa. Bạn không cần đăng ký.",
  },
  {
    q: "Mình mới bắt đầu thì nên chọn lộ trình nào?",
    a: "Làm bài xếp lớp 6 câu ngay trên trang này, mất khoảng 2 phút và không cần tài khoản. Bài đo khả năng nghe và phản xạ rồi gợi ý lộ trình hợp với bạn.",
  },
  {
    q: "Mình có thể làm gì với Sona?",
    a: "Bạn có thể nhập vai tình huống thực tế, bấm micro luyện nói và nhận chấm điểm 4 tiêu chí (Phát âm, Trôi chảy, Chính xác, Tự nhiên) cùng hướng dẫn sửa lỗi Vietlish và luyện IELTS Speaking.",
  },
  {
    q: "Học trên điện thoại rồi chuyển sang máy tính được không?",
    a: "Đăng nhập cùng một tài khoản (Email hoặc Google) trên sonevo.online để đồng bộ kết quả, lịch ôn SRS và chuỗi ngày học trên mọi thiết bị.",
  },
];

function Landing() {
  const first = getTrack("core")!.units[0]!.lessons[0]!;
  const guestDiag = readGuestDiagnosis();
  const diagTrack = guestDiag ? getTrack(guestDiag.result.track) : undefined;
  return (
    <div className="space-y-14 sm:space-y-20">
      <section className="ink-hero bleed -mt-5 sm:-mt-7">
        <div className="ink-hero-grid">
          <div className="ink-hero-copy">
            <h1 className="text-[clamp(2.6rem,5.3vw,4.9rem)] leading-[1.1] font-[1000] tracking-[-0.03em] text-balance">
              Học bao năm rồi, giờ nói ra thôi.
            </h1>
            <p className="mt-5 max-w-[30rem] text-lg leading-relaxed font-semibold text-white/90 sm:text-xl">
              Mỗi ngày 10 phút nghe, nói và để Sona sửa đúng những lỗi người Việt hay mắc.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <TrialLesson lesson={first}>
                <Button variant="sona" size="xl" className="h-14 px-7 text-lg font-extrabold">
                  <Play className="size-5 fill-current" /> Học thử ngay
                </Button>
              </TrialLesson>
              <Button
                size="xl"
                asChild
                className="h-14 border-2 border-white/60 bg-transparent px-6 text-base text-white hover:border-white hover:bg-white/10"
              >
                <Link to="/auth" search={{ mode: "signup" }}>
                  Đăng ký miễn phí
                </Link>
              </Button>
            </div>
            <p className="mt-4 text-[15px] font-semibold text-white/80">
              Học thử không cần tài khoản.
            </p>
          </div>
          <div className="ink-hero-stage">
            <RedPen />
            <img
              src="/study/sona-cutout.webp"
              width={1126}
              height={932}
              fetchPriority="high"
              alt="Sona ngồi bên bàn học, giơ tay chào"
            />
          </div>
        </div>
      </section>

      <StudioDemo />

      <section>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <h2 className="text-3xl leading-tight font-[950] sm:text-[42px]">Bạn cần nói ở đâu?</h2>
          <Link
            to="/learn"
            className="inline-flex min-h-11 items-center text-base font-extrabold text-primary underline-offset-4 hover:underline"
          >
            Xem cả {TRACKS.filter((t) => t.status !== "soon").length} lộ trình
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {["core", "pronunciation", "travel", "ielts"].map((id) => (
            <TrackTile key={id} track={getTrack(id)!} />
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-4 rounded-3xl bg-primary-soft p-5 sm:p-6">
          <img
            src="/study/icons/target.webp"
            width={72}
            height={72}
            alt=""
            loading="lazy"
            className="size-16 sm:size-18"
          />
          <div className="min-w-0 flex-[1_1_18rem]">
            <h3 className="text-xl font-black">
              {diagTrack
                ? `Bạn đúng ${guestDiag!.result.score}/${guestDiag!.result.total} câu, hợp với ${diagTrack.title}`
                : "Chưa biết nên bắt đầu từ đâu?"}
            </h3>
            <p className="mt-1 text-muted-foreground">
              {diagTrack
                ? guestDiag!.result.summary
                : "Trả lời 6 câu trong 2 phút, Sonevo sẽ gợi ý lộ trình hợp với bạn."}
            </p>
          </div>
          <GuestPlacementDialog>
            <Button size="xl" className="max-sm:w-full">
              {diagTrack ? "Xem lại hoặc làm lại" : "Làm bài xếp lớp"}
            </Button>
          </GuestPlacementDialog>
        </div>
      </section>

      <section className="rush-banner">
        <div className="max-w-xl">
          <h2 className="text-3xl leading-tight font-[950] sm:text-[42px]">
            Né bẫy Vietlish trong Sona Rush
          </h2>
          <p className="mt-3 text-lg leading-relaxed font-semibold text-white/90">
            Mỗi ngày 10 màn: bắt lỗi sai, ghép cụm từ và nói thật nhanh để hạ trùm cuối.
          </p>
          <Button size="xl" asChild className="mt-6 h-13 bg-da-quang text-ink hover:bg-[#ffe27a]">
            <Link to="/play">
              <Gamepad2 className="size-5" /> Chơi Sona Rush
            </Link>
          </Button>
        </div>
      </section>

      <section className="grid gap-10 md:grid-cols-[1fr_1.5fr] md:gap-14">
        <div>
          <h2 className="text-2xl font-black sm:text-3xl">Cần tra nhanh?</h2>
          <p className="mt-2 leading-relaxed text-muted-foreground">
            Tra nghĩa, nghe cách đọc, xem ví dụ và ôn {GRAMMAR_LESSONS.length} chủ điểm ngữ pháp.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button variant="outline" size="lg" asChild>
              <Link to="/dictionary">
                <Search /> Từ điển
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link to="/grammar">
                <BookOpenText /> Ngữ pháp
              </Link>
            </Button>
          </div>
          <img
            src="/study/icons/books.webp"
            width={160}
            height={160}
            alt=""
            loading="lazy"
            className="mt-6 hidden md:block"
          />
        </div>
        <div>
          <h2 className="mb-2 text-2xl font-black sm:text-3xl">Câu hỏi thường gặp</h2>
          <Accordion type="single" collapsible>
            {FAQ.map(({ q, a }) => (
              <AccordionItem key={q} value={q}>
                <AccordionTrigger className="py-5 text-left text-[17px] font-bold">
                  {q}
                </AccordionTrigger>
                <AccordionContent className="text-base leading-relaxed text-muted-foreground">
                  {a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      <section className="bleed -mb-20 flex flex-wrap items-center justify-between gap-6 bg-da-quang py-12 text-ink sm:py-16">
        <h2 className="text-3xl leading-tight font-[950] text-balance sm:text-[42px]">
          Đừng để mai. Nói một câu luôn nhé?
        </h2>
        <TrialLesson lesson={first}>
          <Button className="h-14 rounded-full bg-ink px-7 text-lg font-extrabold text-white hover:bg-muc">
            <Play className="size-5 fill-current" /> Học thử ngay
          </Button>
        </TrialLesson>
      </section>
    </div>
  );
}

const MODE_LABELS: Record<string, string> = {
  conversation: "Bài giao tiếp",
  review: "Ôn tập mẫu câu",
  lesson: "Bài học từ vựng",
  flashcards: "Thẻ ghi nhớ",
  dictation: "Nghe chép chính tả",
  quiz: "Trắc nghiệm tốc độ",
  typing: "Gõ từ",
  matching: "Nối cặp",
  ordering: "Sắp xếp câu",
  grammar: "Ngữ pháp",
  game: "Game Sona Rush",
};

const EMPTY_SCORES: ScoreMap = {};
const EMPTY_SESSIONS: SessionRow[] = [];

function Dashboard({ uid }: { uid: string }) {
  const profile = useProfile();
  const learner = useLearner();
  const prefs = usePrefs();
  const scores = (useLessonScores().data as ScoreMap | undefined) ?? EMPTY_SCORES;
  const todayXp = useTodayXp(learner.today).data ?? 0;
  const sessions = useQuery(sessionsQuery(uid, learner.today));
  const [onboardingClosed, setOnboardingClosed] = useState(false);
  const adminMe = useAdminMe();
  const [phraseOffset, setPhraseOffset] = useState(0);
  const [gameHovered, setGameHovered] = useState(false);
  const [petDialogOpen, setPetDialogOpen] = useState(false);
  const [petDialogMode, setPetDialogMode] = useState<"first-time" | "edit">("first-time");
  const [petOverride, setPetOverride] = useState<PetConfig | null>(null);
  const [petDismissed, setPetDismissed] = useState(true);
  const [rushStats, setRushStats] = useState<RushStats>({
    bestEndlessScore: 0,
    bestCombo: 0,
    gamesPlayed: 0,
  });
  useEffect(() => {
    setRushStats(readRushStats());
    setPetOverride(readLocalPet(uid));
    setPetDismissed(isPetSetupDismissed(uid));
  }, [uid]);
  const dailyRushDone = rushStats.dailyCompletedDate === learner.today;
  const p = profile.data;

  const activePet = useMemo(
    () => normalizePetConfig(petOverride ?? prefs.pet ?? DEFAULT_PET),
    [petOverride, prefs.pet],
  );
  const shouldAutoOpenPet =
    Boolean(prefs.onboarded || onboardingClosed) &&
    !prefs.petSetupDone &&
    !prefs.pet &&
    !petOverride &&
    !petDismissed &&
    !profile.isLoading &&
    !adminMe.isLoading &&
    !adminMe.data?.isAdmin;

  const petStudioOpen = petDialogOpen || shouldAutoOpenPet;
  const track = getTrack(prefs.track ?? "core") ?? getTrack("core")!;
  const prog = trackProgress(track, scores);
  const duePhrases = duePhraseKeys(learner.progress, learner.today, 99).length;
  const phrasesLearned = countPhrases(learner.progress, 1);
  const goal = prefs.dailyXp ?? DEFAULT_DAILY_XP;
  const goalPct = Math.min(100, Math.round((todayXp / goal) * 100));

  const level = p?.level ?? 1;
  const lvFrom = xpForLevel(level);
  const lvTo = xpForLevel(level + 1);
  const lvPct = p ? Math.min(100, Math.round(((p.xp - lvFrom) / (lvTo - lvFrom)) * 100)) : 0;
  const streakAlive = !!p?.last_study_date && p.last_study_date >= yesterday(learner.today);
  const streak = streakAlive ? (p?.streak ?? 0) : 0;
  const accuracy =
    p && p.total_answered > 0 ? Math.round((p.total_correct / p.total_answered) * 100) : null;

  const liveLessons = useMemo(() => allLessons(), []);
  const totalLessonsDone = useMemo(
    () => liveLessons.filter((l) => lessonState(l.id, scores).done).length,
    [liveLessons, scores],
  );
  const grammarDone = useMemo(
    () => GRAMMAR_LESSONS.filter((g) => (scores[g.id]?.attempts ?? 0) > 0).length,
    [scores],
  );

  const myTracks = TRACKS.filter(
    (t) =>
      t.status !== "soon" &&
      (t.id === track.id || trackLessons(t).some((l) => lessonState(l.id, scores).attempted)),
  ).sort((a, b) => Number(b.id === track.id) - Number(a.id === track.id));

  // Recommended courses: live tracks NOT yet started, prioritized by user's goal
  const recommendedTracks = useMemo(() => {
    const activeIds = new Set(myTracks.map((t) => t.id));
    const priorityByGoal: Record<string, string[]> = {
      daily: ["pronunciation", "core", "travel", "fnb"],
      work: ["office", "tech", "banking", "sales", "health", "fnb"],
      travel: ["travel", "fnb", "core", "pronunciation"],
      exam: ["ielts", "core", "pronunciation", "office"],
    };
    const priority = priorityByGoal[prefs.goal ?? ""] ?? [
      "pronunciation",
      "ielts",
      "travel",
      "office",
    ];
    return TRACKS.filter((t) => t.status !== "soon" && !activeIds.has(t.id))
      .sort((a, b) => {
        const ia = priority.indexOf(a.id);
        const ib = priority.indexOf(b.id);
        return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      })
      .slice(0, 4);
  }, [myTracks, prefs.goal]);

  const sonaScenarios = [
    ...new Set(
      [prog.next, ...trackLessons(track)]
        .filter((l): l is NonNullable<typeof l> => !!l)
        .map((l) => l.titleVi),
    ),
  ].slice(0, 3);

  const nextBatch = (() => {
    if (!learner.vocab) return undefined;
    for (const lv of LEVELS) {
      const b = pickNextBatch(
        learner.vocab.batches.filter((x) => x.lv === lv),
        learner.progress,
        learner.today,
      );
      if (b && b.w.some((id) => !learner.progress[id])) return b;
    }
    return undefined;
  })();

  // Build 7-day study rhythm (Vietnam date) and detect today's completed steps from real sessions.
  const sessionList = sessions.data ?? EMPTY_SESSIONS;
  const weeklyDays = useMemo(
    () => buildLast7Days(learner.today, sessionList),
    [learner.today, sessionList],
  );
  const activeDays7 = weeklyDays.filter((d) => d.xp > 0).length;
  const weeklyXp = weeklyDays.reduce((sum, d) => sum + d.xp, 0);
  const todaySessions = weeklyDays.find((d) => d.isToday)?.sessions ?? EMPTY_SESSIONS;
  const plan = dailyPlan(todaySessions, duePhrases);

  // Curate rich phrases (with IPA / Vietlish / Pronunciation tip) from active track for the 30s warmup card.
  const warmupPool = useMemo(() => {
    const orderedLessons = [
      ...(prog.next ? [prog.next] : []),
      ...trackLessons(track).filter((l) => l.id !== prog.next?.id),
    ];
    const items: { phrase: Phrase; lessonTitle: string; level: string; lessonId: string }[] = [];
    for (const l of orderedLessons) {
      for (const ph of l.phrases) {
        if (ph.vietlish || ph.pronunciationTip || ph.ipa) {
          items.push({ phrase: ph, lessonTitle: l.titleVi, level: l.level, lessonId: l.id });
        }
      }
    }
    return items;
  }, [prog.next, track]);

  const daySeed = Number(learner.today.replace(/-/g, "")) || 0;
  // Start with a phrase from the featured lesson when it has pronunciation material.
  const lessonPoolSize = warmupPool.filter((item) => item.lessonId === prog.next?.id).length;
  const warmup = warmupPool.length
    ? warmupPool[
        ((daySeed % (lessonPoolSize || warmupPool.length)) + phraseOffset) % warmupPool.length
      ]
    : undefined;

  const startCall = () => {
    const lesson = prog.next;
    if (lesson?.aiMission) {
      openVoiceCall({
        title: lesson.titleVi,
        scenario: lesson.aiMission.scenario,
        openingEn: lesson.aiMission.openingEn,
        openingVi: lesson.aiMission.openingVi,
        level: lesson.level,
        autoStart: true,
      });
    } else openVoiceCall();
  };

  const vocabMilestone =
    learner.mastered < 50
      ? 50
      : learner.mastered < 200
        ? 200
        : learner.mastered < 500
          ? 500
          : Math.ceil((learner.mastered + 1) / 500) * 500;

  const masteryPillars = [
    {
      label: "Bài giao tiếp",
      value: `${totalLessonsDone}/${liveLessons.length}`,
      pct: liveLessons.length ? Math.round((totalLessonsDone / liveLessons.length) * 100) : 0,
      barClass: "bg-primary",
    },
    {
      label: "Ngữ pháp",
      value: `${grammarDone}/${GRAMMAR_LESSONS.length}`,
      pct: Math.round((grammarDone / GRAMMAR_LESSONS.length) * 100),
      barClass: "bg-lv-b2",
    },
    {
      label: "Từ vựng thuộc",
      value: `${learner.mastered}/${vocabMilestone}`,
      pct: Math.min(100, Math.round((learner.mastered / vocabMilestone) * 100)),
      barClass: "bg-success",
    },
    {
      label: "Mẫu câu",
      value: `${phrasesLearned} câu`,
      pct: Math.min(100, Math.round((phrasesLearned / 240) * 100)),
      barClass: "bg-accent",
    },
  ];

  const openPetEditor = () => {
    setPetDialogMode("edit");
    setPetDialogOpen(true);
  };

  return (
    <div className="learner-home space-y-5">
      <Onboarding
        open={
          !prefs.onboarded &&
          !onboardingClosed &&
          !profile.isLoading &&
          !adminMe.isLoading &&
          !adminMe.data?.isAdmin
        }
        prefs={prefs}
        onDone={() => setOnboardingClosed(true)}
      />

      <PetSetupDialog
        open={petStudioOpen}
        mode={petDialogOpen ? petDialogMode : "first-time"}
        uid={uid}
        prefs={prefs}
        initialPet={activePet}
        onClose={() => {
          setPetDialogOpen(false);
          setPetDismissed(true);
        }}
        onSaved={(saved) => {
          setPetOverride(saved);
          setPetDismissed(true);
        }}
      />

      <header className="garden-header">
        <div className="min-w-0">
          <h1 className="text-balance font-display text-[clamp(1.6rem,2.6vw,2.25rem)] font-black leading-tight tracking-tight [overflow-wrap:anywhere]">
            {greeting()}, {p?.display_name || "bạn"}!
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold text-muted-foreground">
            <span className="rounded-md bg-primary-soft px-2 py-0.5 font-black text-primary">
              Lv. {level}
            </span>
            <div className="h-1.5 w-24 overflow-hidden rounded-full bg-border sm:w-28">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: lvPct + "%" }}
              />
            </div>
            {p && (
              <span className="tabular-nums">
                {p.xp}/{lvTo} XP
              </span>
            )}
            {accuracy !== null && <span>Độ chính xác {accuracy}%</span>}
          </div>
        </div>
        <div className="garden-stats">
          <MetricPill
            icon={<Flame className="size-5 fill-orange-300 text-orange-600" />}
            value={streak}
            label="ngày liên tiếp"
          />
          <MetricPill
            icon={<BookOpenText className="size-5 text-emerald-700 dark:text-emerald-300" />}
            value={phrasesLearned}
            label="mẫu câu đã học"
          />
          <MetricPill
            icon={
              <Ring
                value={goalPct}
                size={38}
                stroke={4}
                trackClass="stroke-amber-200/60"
                barClass={goalPct >= 100 ? "stroke-success" : "stroke-amber-500"}
              >
                <Zap className="size-4 fill-amber-300 text-amber-600 dark:text-amber-300" />
              </Ring>
            }
            value={
              <>
                {todayXp}
                <span className="text-xs font-bold text-muted-foreground">/{goal} XP</span>
              </>
            }
            label={goalPct >= 100 ? "Đã đạt mục tiêu" : "Mục tiêu hôm nay"}
          />
        </div>
      </header>

      <section className="garden-board">
        <LessonGarden
          key={activePet.name}
          pet={activePet}
          track={track}
          progress={prog}
          displayName={p?.display_name ?? undefined}
          streak={streak}
          goalPct={goalPct}
          paused={petStudioOpen}
          onEdit={openPetEditor}
        />
        {/* Today's plan */}
        <div className="garden-plan">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-black">Kế hoạch hôm nay</h2>
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 text-xs font-extrabold tabular-nums",
                plan.completed === 3
                  ? "bg-success-soft text-success"
                  : "bg-primary-soft text-primary",
              )}
            >
              {plan.completed}/3
            </span>
          </div>
          <div className="garden-steps">
            <Link
              {...(duePhrases
                ? { to: "/review" as const }
                : {
                    to: "/lesson" as const,
                    search:
                      learner.due >= 4
                        ? { src: "due" as const }
                        : nextBatch
                          ? { batch: nextBatch.id }
                          : {},
                  })}
              className="block"
            >
              <PlanStep
                done={plan.review}
                icon={<CalendarClock />}
                title={
                  plan.review
                    ? "Đã ôn tập"
                    : duePhrases
                      ? `Ôn ${duePhrases} mẫu câu`
                      : learner.due >= 4
                        ? `Ôn ${learner.due} từ vựng`
                        : "Luyện từ vựng"
                }
                note={duePhrases ? "Đến hạn hôm nay" : "Củng cố trí nhớ"}
              />
            </Link>
            <Link
              {...(prog.next
                ? { to: "/talk/$lessonId" as const, params: { lessonId: prog.next.id } }
                : { to: "/learn" as const })}
              className="block"
            >
              <PlanStep
                done={plan.lesson}
                icon={<BookOpenText />}
                title={
                  plan.lesson
                    ? "Đã học bài giao tiếp"
                    : prog.next
                      ? "Học bài giao tiếp"
                      : "Chọn bài giao tiếp"
                }
                note={
                  plan.lesson
                    ? "Đã hoàn thành hôm nay"
                    : (prog.next?.titleVi ?? "Nghe và luyện hội thoại")
                }
              />
            </Link>
            <button type="button" onClick={startCall} className="block w-full text-left">
              <PlanStep
                done={plan.call}
                icon={<Mic />}
                title={plan.call ? "Đã luyện nói cùng Sona" : "Gọi thoại cùng Sona"}
                note={prog.next?.aiMission ? "Luyện nói theo bài học" : "Trò chuyện tự do"}
              />
            </button>
          </div>
        </div>
      </section>

      <div className="garden-columns">
        <section className="garden-panel garden-paths">
          <div className="mb-2 flex items-center justify-between gap-3">
            <h2 className="text-lg font-black">Lộ trình đang học</h2>
            <Link
              to="/learn"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-extrabold text-primary hover:underline"
            >
              Tất cả lộ trình <ChevronRight className="size-3.5" />
            </Link>
          </div>
          <div className={cn("garden-path-list", myTracks.length > 2 && "has-more")}>
            {myTracks.map((t) => {
              const tp = trackProgress(t, scores);
              const tone = toneOf(t.id);
              return (
                <Link
                  key={t.id}
                  to="/learn/$trackId"
                  params={{ trackId: t.id }}
                  className="garden-path group"
                >
                  <img
                    src={trackIconSrc(t.id)}
                    alt=""
                    width={60}
                    height={60}
                    className="rounded-2xl object-contain motion-safe:transition-transform motion-safe:group-hover:scale-105"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-bold text-muted-foreground">
                      {t.levels}
                      {t.id === track.id && (
                        <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[10px] font-extrabold text-primary">
                          Chính
                        </span>
                      )}
                    </div>
                    <h3 className="mt-0.5 text-sm font-black leading-tight group-hover:text-primary sm:text-base">
                      {t.title}
                    </h3>
                    <p
                      className="mt-1 truncate text-xs font-semibold text-muted-foreground"
                      title={tp.next?.titleVi}
                    >
                      {tp.next ? `Tiếp theo: ${tp.next.titleVi}` : "Đã hoàn thành toàn bộ!"}
                    </p>
                    <div className="mt-2.5 flex items-center gap-2 text-[11px] font-bold tabular-nums text-muted-foreground">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary">
                        <div
                          className={cn("h-full rounded-full transition-all", tone.bg)}
                          style={{ width: tp.pct + "%" }}
                        />
                      </div>
                      <span>
                        {tp.done}/{tp.total} bài · {tp.stars}★
                      </span>
                    </div>
                  </div>
                  <Ring
                    value={tp.pct}
                    size={48}
                    stroke={4}
                    trackClass="stroke-secondary"
                    barClass="stroke-primary"
                  >
                    <span className="text-xs font-black">{tp.pct}%</span>
                  </Ring>
                </Link>
              );
            })}
          </div>
        </section>
        <TopPulseBar
          weeklyDays={weeklyDays}
          goal={goal}
          activeDays7={activeDays7}
          weeklyXp={weeklyXp}
          bestStreak={p?.best_streak ?? 0}
          sessions={sessionList}
          modeLabels={MODE_LABELS}
          mastery={masteryPillars}
        />
      </div>

      <div className="garden-columns">
        {warmup && (
          <section className="garden-panel garden-warmup">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-bold text-primary">
                  <Volume2 className="size-3.5" /> Khởi động 30 giây
                </span>
                <LevelPill level={warmup.level} />
                <span className="text-xs text-muted-foreground">Bài · {warmup.lessonTitle}</span>
              </div>
              <button
                type="button"
                onClick={() => setPhraseOffset((n) => n + 1)}
                className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <RefreshCw className="size-3" /> Đổi câu khác
              </button>
            </div>

            <div className="mt-4 grid gap-3">
              <div>
                <PronunciationPractice key={warmup.phrase.en} text={warmup.phrase.en} />
                {warmup.phrase.ipa && (
                  <p className="mt-2 text-sm text-primary">{warmup.phrase.ipa}</p>
                )}
                <p className="mt-1 text-muted-foreground">{warmup.phrase.vi}</p>
                <Link
                  className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline"
                  to="/talk/$lessonId"
                  params={{ lessonId: warmup.lessonId }}
                >
                  Vào bài này <ChevronRight className="size-4" />
                </Link>
              </div>

              <div className="space-y-2.5">
                {warmup.phrase.vietlish && (
                  <div className="rounded-2xl border border-destructive/15 bg-destructive-soft/60 p-3.5 text-xs leading-relaxed">
                    <p className="flex items-center gap-1.5 font-bold text-destructive">
                      <AlertTriangle className="size-3.5 shrink-0" /> Tránh lỗi Vietlish
                    </p>
                    <p className="mt-1 text-foreground">
                      <span className="line-through opacity-75">
                        {warmup.phrase.vietlish.wrong}
                      </span>{" "}
                      — {warmup.phrase.vietlish.why}
                    </p>
                  </div>
                )}
                {warmup.phrase.pronunciationTip && (
                  <div className="rounded-2xl border border-border bg-background p-3.5 text-xs leading-relaxed">
                    <p className="font-bold text-primary">Mẹo phát âm</p>
                    <p className="mt-1 text-muted-foreground">{warmup.phrase.pronunciationTip}</p>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        <Link
          to="/play"
          onMouseEnter={() => setGameHovered(true)}
          onMouseLeave={() => setGameHovered(false)}
          onFocus={() => setGameHovered(true)}
          onBlur={() => setGameHovered(false)}
          className={cn(
            "garden-game group rounded-3xl text-white shadow-card",
            !warmup && "col-span-full",
          )}
        >
          <div className="relative z-10">
            <span className="inline-flex items-center gap-1.5 text-xs font-black text-da-quang">
              <Gamepad2 className="size-4" /> Sona Rush 2.0
            </span>
            <h2 className="mt-2 text-balance text-2xl font-black leading-tight">
              {dailyRushDone ? "Phá kỷ lục phản xạ" : "Đấu trường phản xạ"}
            </h2>
            <p className="mt-2 text-[13px] font-semibold leading-relaxed text-[#ece6ff]">
              {dailyRushDone
                ? `Hôm nay · ${(rushStats.dailyBestScore ?? 0).toLocaleString("vi-VN")} điểm`
                : "Vượt 10 màn thử thách tiếng Anh cùng Sona."}
            </p>
            {rushStats.bestEndlessScore > 0 && (
              <p className="mt-1 text-xs font-bold text-honey">
                Kỷ lục sinh tồn · {rushStats.bestEndlessScore.toLocaleString("vi-VN")} điểm
              </p>
            )}
            <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-black text-[#2b1a44] motion-safe:transition-transform motion-safe:group-hover:scale-105">
              <Play className="size-3.5 fill-current" />{" "}
              {dailyRushDone ? "Chơi tiếp" : "Vào đấu trường"}
            </span>
          </div>
          <GameCard3DCanvas
            hovered={gameHovered}
            paused={petStudioOpen}
            className="garden-controller"
          />
        </Link>
      </div>

      {/* ------------------------------------------------ Sona Quick Studio Strip */}
      <section className="bg-mesh relative overflow-hidden rounded-3xl p-5 text-white sm:p-6">
        <div className="bg-dots absolute inset-0 opacity-25" aria-hidden />
        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3.5">
            <SonaAvatar className="size-11" pulse />
            <div>
              <p className="font-display text-base font-extrabold">Luyện hội thoại cùng Sona</p>
              <p className="text-xs text-white/70">
                Nhập vai tình huống, sửa lỗi Vietlish hoặc luyện IELTS Speaking ngay tại đây.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => openVoiceCall()}
              className="inline-flex items-center gap-1.5 rounded-full bg-sona px-4 py-2 text-sm font-extrabold text-ink hover:bg-[#ff9152]"
            >
              <Mic className="size-4" /> Gọi thoại trực tiếp
            </button>
            {sonaScenarios.map((sc) => (
              <button
                key={sc}
                type="button"
                onClick={() => openTutor({ mode: "roleplay", prompt: sc })}
                className="glass rounded-full px-3.5 py-2 text-sm font-bold transition-colors hover:bg-white/15"
              >
                {sc}
              </button>
            ))}
            <button
              type="button"
              onClick={() => openTutor({ mode: "correct" })}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-sm font-bold text-ink transition-opacity hover:opacity-90"
            >
              <PenLine className="size-3.5" /> Sửa Vietlish
            </button>
            <button
              type="button"
              onClick={() => openTutor({ mode: "ielts" })}
              className="inline-flex items-center gap-1.5 rounded-full bg-da-quang px-3.5 py-2 text-sm font-bold text-ink transition-opacity hover:opacity-90"
            >
              <GraduationCap className="size-3.5" /> IELTS Speaking
            </button>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ Quick Study Library */}
      <section>
        <h2 className="mb-3 font-display text-xl font-black">Công cụ học tập</h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <LibraryTile
            to="/lesson"
            icon={<Layers className="size-4.5" />}
            title="Kho từ vựng"
            sub={nextBatch ? batchLabel(nextBatch) : `${learner.mastered} từ đã thuộc`}
          />
          <LibraryTile
            to="/grammar"
            icon={<BookOpenText className="size-4.5" />}
            title="20 Ngữ pháp"
            sub={`${grammarDone}/${GRAMMAR_LESSONS.length} chủ điểm đã học`}
          />
          <LibraryTile
            to="/practice"
            icon={<Dumbbell className="size-4.5" />}
            title="Phòng luyện"
            sub="Trò chơi phản xạ"
          />
          <LibraryTile
            to="/dictionary"
            icon={<Search className="size-4.5" />}
            title="Từ điển IPA"
            sub="Tra nhanh Anh – Việt"
          />
        </div>
      </section>

      {/* ------------------------------------------------ Row 5: Recommended Courses (Below Active Progress) */}
      {recommendedTracks.length > 0 && (
        <section>
          <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-black text-foreground">
                Đề xuất khóa học thêm
              </h2>
              <p className="text-xs text-muted-foreground">
                Gợi ý mở rộng kỹ năng sau khi vững lộ trình hiện tại
              </p>
            </div>
            <Link
              to="/learn"
              className="inline-flex items-center gap-1 text-xs font-extrabold text-primary hover:underline"
            >
              Xem tất cả {TRACKS.filter((t) => t.status !== "soon").length} lộ trình{" "}
              <ChevronRight className="size-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {recommendedTracks.map((t) => (
              <TrackTile key={t.id} track={t} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function PlanStep({
  done,
  icon,
  title,
  note,
}: {
  done: boolean;
  icon: ReactNode;
  title: string;
  note: string;
}) {
  return (
    <span className="garden-step" data-done={done}>
      <span className="step-icon">{done ? <Check /> : icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-extrabold leading-snug">{title}</span>
        <span className="mt-1 block text-xs font-semibold text-muted-foreground">{note}</span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
    </span>
  );
}

const WEEKDAY_VI = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"] as const;

function saigonDateOf(iso: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(iso));
}

function buildLast7Days(today: string, sessions: SessionRow[]) {
  const byDay = new Map<string, SessionRow[]>();
  for (const s of sessions) {
    const key = saigonDateOf(s.created_at);
    const items = byDay.get(key) ?? [];
    items.push(s);
    byDay.set(key, items);
  }
  const base = new Date(`${today}T00:00:00Z`);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(base);
    d.setUTCDate(base.getUTCDate() - (6 - i));
    const date = d.toISOString().slice(0, 10);
    const items = byDay.get(date) ?? [];
    return {
      date,
      label: WEEKDAY_VI[d.getUTCDay()] ?? "",
      sessions: items,
      xp: items.reduce((sum, s) => sum + s.xp, 0),
      isToday: date === today,
    };
  });
}

function MetricPill({ icon, value, label }: { icon: ReactNode; value: ReactNode; label: string }) {
  return (
    <div className="garden-metric">
      <span className="garden-symbol">{icon}</span>
      <div>
        <p className="text-lg font-black leading-none tabular-nums">{value}</p>
        <p className="mt-1 text-xs font-semibold text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

function LibraryTile({
  to,
  icon,
  title,
  sub,
}: {
  to: "/lesson" | "/practice" | "/grammar" | "/dictionary";
  icon: ReactNode;
  title: string;
  sub: string;
}) {
  return (
    <Link
      to={to}
      className="group flex min-w-0 items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-xs transition-all hover:border-primary/40 hover:shadow-card"
    >
      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-bold text-foreground">{title}</span>
        <span className="block truncate text-xs text-muted-foreground">{sub}</span>
      </span>
    </Link>
  );
}

function greeting() {
  const h = Number(
    new Intl.DateTimeFormat("en-GB", {
      hour: "numeric",
      hour12: false,
      timeZone: "Asia/Ho_Chi_Minh",
    }).format(new Date()),
  );
  return h < 11
    ? "Chào buổi sáng"
    : h < 14
      ? "Chào buổi trưa"
      : h < 18
        ? "Chào buổi chiều"
        : "Chào buổi tối";
}

function yesterday(today: string) {
  const d = new Date(`${today}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}
