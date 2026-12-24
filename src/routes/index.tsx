import { useEffect, useMemo, useState, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowRight,
  BookOpenText,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  Dumbbell,
  Flame,
  Gamepad2,
  GraduationCap,
  History,
  Layers,
  Mic,
  PenLine,
  Play,
  RefreshCw,
  Search,
  Sparkles,
  ChevronRight,
  TrendingUp,
  Volume2,
  Zap,
} from "lucide-react";

import { Onboarding } from "@/components/app/Onboarding";
import { GuestPlacementDialog } from "@/components/learn/GuestPlacementDialog";
import { StudioDemo } from "@/components/learn/StudioDemo";
import { TrackTile } from "@/components/learn/TrackTile";
import { TrialLesson } from "@/components/learn/TrialLesson";
import { SonaAvatar } from "@/components/chat/SonaAvatar";
import { openTutor, openVoiceCall } from "@/components/chat/tutor-store";
import { LevelPill, Ring, TrackIcon, toneOf } from "@/components/learn/bits";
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
    a: "Có. Bấm “Học thử ngay” để luyện nghe, nói thật 10–15 giây và nhận AI Sona chấm điểm + chỉ cách khắc phục ngay lập tức — không cần đăng ký.",
  },
  {
    q: "Mình mới bắt đầu thì nên chọn lộ trình nào?",
    a: "Bạn có thể làm ngay bài Test xếp lớp 2 phút (6 câu) ngay trên trang chủ mà không cần tài khoản. Hệ thống sẽ đo đồng thời khả năng nghe và phản xạ để gợi ý đúng lộ trình.",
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
    <div className="space-y-7 sm:space-y-9">
      <section className="welcome">
        <img
          className="welcome-scene"
          src="/study/sona-desk.webp"
          width={1536}
          height={1024}
          fetchPriority="high"
          alt=""
        />
        <div className="welcome-copy">
          <div className="inline-flex items-center gap-2 text-sm font-extrabold text-tangerine dark:text-primary">
            <Mic className="size-4" /> Luyện giao tiếp cùng Sona
          </div>
          <h1 className="mt-3 text-[clamp(2rem,4.6vw,3.7rem)] leading-[1.12] font-[950] tracking-[-0.038em]">
            Nói tiếng Anh
            <br />
            <span className="text-tangerine dark:text-primary">tự tin mỗi ngày</span>
          </h1>
          <p className="mt-4 max-w-[26rem] text-[17px] leading-relaxed font-semibold text-[#684b3a] dark:text-[#f5decc]">
            Dành 10 phút mỗi ngày để nghe hội thoại, luyện nói và nhận góp ý phát âm từ Sona.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <TrialLesson lesson={first}>
              <Button
                size="xl"
                className="h-[50px] bg-tangerine px-6 text-base font-extrabold text-white shadow-[0_4px_0_#91390d] hover:bg-[#a13d0b] dark:bg-primary dark:text-primary-foreground dark:hover:bg-orange-200"
              >
                <Play className="size-4 fill-current" /> Học thử ngay
              </Button>
            </TrialLesson>
            <Button
              size="xl"
              asChild
              className="h-[50px] border border-[#e6c7a9] bg-white px-5 text-base font-extrabold text-ink hover:bg-[#fffbf6]"
            >
              <Link to="/auth" search={{ mode: "signup" }}>
                Đăng ký miễn phí <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Public 2-Minute Diagnostic Placement + Sona Rush Arcade Dual Strip */}
      <section className="grid gap-4 md:grid-cols-2 sm:gap-6">
        <div className="flex flex-col justify-between gap-4 rounded-3xl border border-border bg-card p-5 sm:p-6">
          <div className="flex items-start gap-3.5">
            <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              <GraduationCap className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-primary">
                Xếp lớp trong 2 phút · Không cần đăng nhập
              </p>
              <h2 className="mt-0.5 text-lg font-black text-foreground">
                {diagTrack
                  ? `Kết quả: ${guestDiag!.result.score}/${guestDiag!.result.total} · Gợi ý ${diagTrack.title}`
                  : "Kiểm tra nghe và phản xạ"}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                {diagTrack
                  ? guestDiag!.result.summary
                  : "Trả lời 6 câu hỏi để tìm lộ trình phù hợp với trình độ của bạn."}
              </p>
            </div>
          </div>
          <div>
            <GuestPlacementDialog>
              <Button
                size="lg"
                variant="outline"
                className="w-full rounded-full border-primary/25 text-primary sm:w-auto sm:ml-[58px]"
              >
                <Sparkles className="size-4" />{" "}
                {diagTrack ? "Xem lại kết quả / Test lại" : "Bắt đầu kiểm tra"}
              </Button>
            </GuestPlacementDialog>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-3xl border border-border bg-card p-5 sm:p-6">
          <div className="relative flex items-start gap-3.5">
            <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-700 dark:text-amber-300">
              <Gamepad2 className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-primary">
                Game Sona Rush · 10 màn mỗi ngày
              </p>
              <h2 className="mt-0.5 text-lg font-black text-foreground">
                Thử thách phản xạ &amp; né bẫy Vietlish
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                Tìm lỗi Vietlish, ghép cụm từ và luyện nói để vượt màn cuối.
              </p>
            </div>
          </div>
          <div className="relative">
            <Button
              size="lg"
              asChild
              variant="outline"
              className="w-full rounded-full border-primary/25 text-primary sm:w-auto sm:ml-[58px]"
            >
              <Link to="/play">
                Chơi Sona Rush
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
      <section>
        <div className="mb-5 flex items-center justify-between gap-2">
          <h2 className="text-[22px] leading-tight font-[850] sm:text-[29px]">Lộ trình nổi bật</h2>
          <Link
            to="/learn"
            className="flex items-center gap-1 py-1 text-sm font-extrabold text-primary hover:underline sm:text-[15px]"
          >
            Xem tất cả <ChevronRight className="size-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {["pronunciation", "core", "ielts", "travel"].map((id) => (
            <TrackTile key={id} track={getTrack(id)!} />
          ))}
        </div>
      </section>
      <StudioDemo />
      <section className="grid gap-6 md:grid-cols-[1fr_1.5fr] md:gap-10">
        <div className="self-start rounded-3xl bg-primary-soft p-6 sm:p-8">
          <img src="/study/books.png" width={80} height={80} alt="" loading="lazy" />
          <h2 className="mt-4 text-2xl font-black">Thư viện tiếng Anh</h2>
          <p className="mt-2 leading-relaxed text-muted-foreground">
            Tra nghĩa, nghe cách đọc và xem ví dụ trong kho từ vựng đa ngành cùng{" "}
            {GRAMMAR_LESSONS.length} chủ điểm ngữ pháp.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button variant="outline" asChild>
              <Link to="/dictionary">
                <Search /> Từ điển
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/grammar">
                <BookOpenText /> Ngữ pháp
              </Link>
            </Button>
          </div>
        </div>
        <div>
          <h2 className="mb-3 text-2xl font-black">Câu hỏi thường gặp</h2>
          <Accordion type="single" collapsible>
            {FAQ.map(({ q, a }) => (
              <AccordionItem key={q} value={q}>
                <AccordionTrigger className="py-5 text-base font-bold">{q}</AccordionTrigger>
                <AccordionContent className="text-[15px] leading-relaxed text-muted-foreground">
                  {a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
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
  const sessions = useQuery(sessionsQuery(uid));
  const [onboardingClosed, setOnboardingClosed] = useState(false);
  const adminMe = useAdminMe();
  const [phraseOffset, setPhraseOffset] = useState(0);
  const [rushStats, setRushStats] = useState<RushStats>({
    bestEndlessScore: 0,
    bestCombo: 0,
    gamesPlayed: 0,
  });
  useEffect(() => {
    setRushStats(readRushStats());
  }, []);
  const dailyRushDone = rushStats.dailyCompletedDate === learner.today;
  const p = profile.data;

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
  );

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
  const todaySessions = sessionList.filter((s) => saigonDateOf(s.created_at) === learner.today);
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
  const warmup = warmupPool.length
    ? warmupPool[(daySeed + phraseOffset) % warmupPool.length]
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

  return (
    <div className="space-y-7">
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

      {/* ------------------------------------------------ Workspace Header */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-bold text-muted-foreground">{greeting()}</p>
          <h1 className="mt-1 truncate font-display text-2xl font-extrabold text-foreground sm:text-3xl">
            {p?.display_name ?? "Người học Sonevo"}
          </h1>
          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-semibold">
            <div className="flex w-52 items-center gap-2">
              <span className="rounded-md bg-primary-soft px-2 py-0.5 font-mono text-primary">
                Lv.{level}
              </span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${lvPct}%` }}
                />
              </div>
              <span className="font-mono text-muted-foreground">{p ? `${p.xp}/${lvTo}` : ""}</span>
            </div>
            {accuracy !== null && (
              <span className="text-muted-foreground">
                · Độ chính xác <b className="text-foreground">{accuracy}%</b>
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 max-sm:gap-2">
          <MetricPill
            icon={<Flame className="size-4 text-streak" />}
            value={`${streak}`}
            label="ngày liên tiếp"
          />
          <div className="hidden sm:block">
            <MetricPill
              icon={<CheckCircle2 className="size-4 text-success" />}
              value={`${phrasesLearned}`}
              label="mẫu câu đã học"
            />
          </div>
          <div className="flex items-center gap-2 rounded-2xl border border-border bg-card px-2.5 py-2 shadow-xs">
            <Ring
              value={goalPct}
              size={40}
              stroke={5}
              trackClass="stroke-muted"
              barClass={goalPct >= 100 ? "stroke-success" : "stroke-primary"}
            >
              <Zap className="size-3.5 text-primary" />
            </Ring>
            <div>
              <p className="font-display text-sm font-extrabold leading-none text-foreground">
                {todayXp}
                <span className="font-normal text-muted-foreground">/{goal} XP</span>
              </p>
              <p className="mt-1 text-[11px] font-medium text-muted-foreground">
                {goalPct >= 100 ? "Đạt mục tiêu hôm nay" : "Mục tiêu hôm nay"}
              </p>
            </div>
          </div>
        </div>
      </header>

      <section className="grid gap-5 xl:grid-cols-12">
        <div className="relative flex flex-col justify-between gap-6 overflow-hidden rounded-3xl bg-[#fff4e3] p-5 text-ink shadow-card dark:bg-studio dark:text-foreground sm:p-7 xl:col-span-7">
          <img
            src="/study/sona-desk.webp"
            alt=""
            className="absolute right-0 bottom-0 max-h-40 w-[48%] object-contain object-right-bottom [mask-image:linear-gradient(to_right,transparent,black_24%),linear-gradient(transparent,black_13%)] [mask-composite:intersect] dark:brightness-[0.82] dark:sepia-15 sm:max-h-full sm:w-[54%]"
          />
          <div className="relative sm:max-w-[52%]">
            <Link
              to="/learn"
              className="inline-flex items-center gap-2 rounded-xl bg-white/90 py-1 pr-3 pl-1 text-sm font-extrabold text-ink"
            >
              <TrackIcon track={track} size="xs" />
              {track.title} <ChevronRight className="size-4 shrink-0" />
            </Link>
            <h2 className="mt-5 text-[26px] leading-tight font-black">
              {prog.next?.titleVi ?? "Bạn đã hoàn thành lộ trình!"}
            </h2>
            <p className="mt-2 text-sm leading-relaxed font-semibold text-[#684b3a] dark:text-[#f5decc]">
              {prog.next?.goal ?? "Chọn một chủ đề mới để tiếp tục luyện nói cùng Sona."}
            </p>
          </div>
          <div className="relative">
            {prog.next ? (
              <>
                <p className="mb-3 flex items-center gap-2 text-sm font-bold">
                  {prog.next.level} <Clock className="ml-1 size-4" /> {prog.next.minutes} phút
                </p>
                <Button size="xl" asChild className="bg-tangerine text-white hover:bg-[#a13d0b]">
                  <Link to="/talk/$lessonId" params={{ lessonId: prog.next.id }}>
                    <Play className="fill-current" /> {prog.done ? "Học tiếp" : "Vào bài học"}
                  </Link>
                </Button>
              </>
            ) : (
              <Button size="lg" asChild>
                <Link to="/learn">Chọn lộ trình</Link>
              </Button>
            )}
            <div className="mt-5 flex w-[54%] max-w-72 items-center gap-3">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-white">
                <div className="h-full bg-tangerine" style={{ width: `${prog.pct}%` }} />
              </div>
              <span className="rounded-full bg-white/80 px-2 text-xs font-bold text-ink">
                {prog.done}/{prog.total} bài · {prog.stars} ★
              </span>
            </div>
          </div>
        </div>
        <div className="flex flex-col justify-center rounded-3xl border bg-card px-5 py-4 shadow-card sm:px-6 xl:col-span-5">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-xl font-black">Kế hoạch hôm nay</h2>
            <span className="rounded-full bg-primary-soft px-3 py-1 text-sm font-bold text-primary">
              {plan.completed}/3
            </span>
          </div>
          <div className="divide-y">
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
                    : (prog.next?.titleVi ?? "Chọn bài giao tiếp")
                }
                note="Nghe và luyện hội thoại"
              />
            </Link>
            <button type="button" onClick={startCall} className="block w-full text-left">
              <PlanStep
                done={plan.call}
                icon={<Mic />}
                title={plan.call ? "Đã luyện nói cùng Sona" : "Gọi thoại cùng Sona"}
                note={prog.next?.titleVi ?? "Trò chuyện tự do"}
              />
            </button>
          </div>
        </div>
      </section>

      {/* Bento Row 2: 30-Second Warmup (7 col) + Sona Rush Daily Card (5 col) */}
      <section className="grid gap-5 xl:grid-cols-12">
        {warmup ? (
          <div className="rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6 xl:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-bold text-primary">
                  <Volume2 className="size-3.5" /> Khởi động 30 giây
                </span>
                <LevelPill level={warmup.level} />
                <span className="text-xs text-muted-foreground">Từ bài: {warmup.lessonTitle}</span>
              </div>
              <button
                type="button"
                onClick={() => setPhraseOffset((n) => n + 1)}
                className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <RefreshCw className="size-3" /> Đổi câu khác
              </button>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-[1.15fr_1fr] md:items-center">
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
                      <span className="line-through opacity-75">{warmup.phrase.vietlish.wrong}</span>{" "}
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
          </div>
        ) : (
          <div className="hidden xl:col-span-7 xl:block" />
        )}

        <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-studio via-[#7d3819] to-studio p-5 text-white shadow-card ring-1 ring-white/10 sm:p-6 xl:col-span-5">
          <div className="bg-dots absolute inset-0 opacity-20" aria-hidden />
          <div className="relative">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-honey/15 px-3 py-1 text-xs font-extrabold text-honey ring-1 ring-honey/35">
                <Gamepad2 className="size-3.5" /> Sona Rush Daily
              </span>
              {dailyRushDone ? (
                <span className="rounded-full bg-success/25 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-200">
                  ✓ {rushStats.dailyBestScore?.toLocaleString("vi-VN")}đ hôm nay
                </span>
              ) : (
                <span className="rounded-full bg-white/12 px-2.5 py-0.5 text-[11px] font-bold text-orange-100">
                  10 màn + Boss
                </span>
              )}
            </div>
            <h2 className="mt-3 font-display text-xl font-black sm:text-2xl">
              {dailyRushDone ? "Phá kỷ lục phản xạ hôm nay" : "Thử thách phản xạ & né bẫy"}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-stone-200/90">
              Chọn nhịp Thư giãn / Chuẩn / Siêu tốc, đóng băng thời gian +5s và đấu Boss giọng nói.
            </p>
          </div>
          <div className="relative mt-5 flex flex-wrap items-center justify-between gap-3">
            {rushStats.bestEndlessScore > 0 ? (
              <span className="text-xs font-bold text-honey">
                Kỷ lục sinh tồn: {rushStats.bestEndlessScore.toLocaleString("vi-VN")}đ
              </span>
            ) : (
              <span className="text-xs font-semibold text-stone-300">Combo tối đa x5 · Khiên Fever</span>
            )}
            <Button
              asChild
              size="lg"
              className="bg-white font-extrabold text-studio hover:bg-orange-50"
            >
              <Link to="/play">
                <Play className="size-4 fill-current" />{" "}
                {dailyRushDone ? "Chơi tiếp" : "Chơi ngay"}
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ Sona Quick Studio Strip */}
      <section className="bg-mesh relative overflow-hidden rounded-3xl p-5 text-white shadow-card ring-1 ring-white/10 sm:p-6">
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
              className="inline-flex items-center gap-1.5 rounded-full bg-tangerine px-4 py-1.5 text-xs font-extrabold text-white shadow transition-opacity hover:opacity-95"
            >
              <Mic className="size-3.5 text-honey" /> Gọi thoại trực tiếp
            </button>
            {sonaScenarios.map((sc) => (
              <button
                key={sc}
                type="button"
                onClick={() => openTutor({ mode: "roleplay", prompt: sc })}
                className="glass rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors hover:bg-white/15"
              >
                {sc}
              </button>
            ))}
            <button
              type="button"
              onClick={() => openTutor({ mode: "correct" })}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-ink transition-opacity hover:opacity-90"
            >
              <PenLine className="size-3.5" /> Sửa Vietlish
            </button>
            <button
              type="button"
              onClick={() => openTutor({ mode: "ielts" })}
              className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3.5 py-1.5 text-xs font-bold text-accent-foreground transition-opacity hover:opacity-90"
            >
              <GraduationCap className="size-3.5" /> IELTS Speaking
            </button>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ Active Tracks */}
      {myTracks.length > 1 && (
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-base font-extrabold">Lộ trình đang theo học</h2>
            <Link to="/learn" className="text-xs font-semibold text-primary hover:underline">
              Tất cả lộ trình
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {myTracks.map((t) => {
              const tp = trackProgress(t, scores);
              return (
                <Link
                  key={t.id}
                  to="/learn/$trackId"
                  params={{ trackId: t.id }}
                  className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3.5 shadow-xs transition-colors hover:border-primary/40"
                >
                  <Ring value={tp.pct} size={42} stroke={4.5} barClass={toneOf(t.id).ring}>
                    <span className="font-mono text-[10px] font-bold">{tp.pct}%</span>
                  </Ring>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold text-foreground">
                      {t.title}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {tp.done}/{tp.total} bài · {tp.stars}★
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* ------------------------------------------------ Quick Study Library */}
      <section>
        <h2 className="mb-3 font-display text-base font-extrabold">Công cụ học tập</h2>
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

      {/* ------------------------------------------------ Personal Progress & Recent Activity (No Leaderboard) */}
      <section className="grid gap-6 xl:grid-cols-12">
        {/* Personal 7-Day Rhythm + Mastery Breakdown */}
        <div className="xl:col-span-7">
          <h2 className="mb-3 flex items-center gap-2 font-display text-base font-extrabold">
            <TrendingUp className="size-4.5 text-primary" /> Nhịp học 7 ngày &amp; Tiến độ cá nhân
          </h2>
          <div className="space-y-5 rounded-3xl border border-border bg-card p-5 shadow-xs">
            {/* 7-day consistency bars */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-muted-foreground">
                  Hoạt động <b className="text-foreground">{activeDays7}/7 ngày</b> ·{" "}
                  <b className="text-primary">+{weeklyXp} XP</b> tuần này
                </span>
                {p && p.best_streak > 0 && (
                  <span className="rounded-full bg-secondary px-2.5 py-0.5 font-mono text-[11px] font-semibold text-foreground">
                    Kỷ lục chuỗi: {p.best_streak} ngày
                  </span>
                )}
              </div>

              <div className="mt-4 grid grid-cols-7 gap-2">
                {weeklyDays.map((d) => {
                  const pct =
                    d.xp > 0 ? Math.max(18, Math.min(100, Math.round((d.xp / goal) * 100))) : 8;
                  return (
                    <div key={d.date} className="flex flex-col items-center gap-1.5">
                      <div className="flex h-20 w-full items-end justify-center rounded-xl bg-secondary/60 p-1.5">
                        <div
                          className={cn(
                            "w-full rounded-lg transition-all",
                            d.xp >= goal ? "bg-success" : d.xp > 0 ? "bg-primary" : "bg-border/70",
                          )}
                          style={{ height: `${pct}%` }}
                          title={`${d.label}: ${d.xp} XP`}
                        />
                      </div>
                      <span
                        className={cn(
                          "font-mono text-[10px] font-semibold",
                          d.isToday ? "text-primary" : "text-muted-foreground",
                        )}
                      >
                        {d.isToday ? "Nay" : d.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 4-pillar personal mastery summary */}
            <div className="grid gap-3 border-t border-border/70 pt-4 sm:grid-cols-2">
              <MasteryRow
                label="Bài giao tiếp"
                value={`${totalLessonsDone}/${liveLessons.length}`}
                pct={
                  liveLessons.length ? Math.round((totalLessonsDone / liveLessons.length) * 100) : 0
                }
                barClass="bg-primary"
              />
              <MasteryRow
                label="Ngữ pháp ứng dụng"
                value={`${grammarDone}/${GRAMMAR_LESSONS.length}`}
                pct={Math.round((grammarDone / GRAMMAR_LESSONS.length) * 100)}
                barClass="bg-lv-b2"
              />
              {(() => {
                const vocabMilestone =
                  learner.mastered < 50
                    ? 50
                    : learner.mastered < 200
                      ? 200
                      : learner.mastered < 500
                        ? 500
                        : Math.ceil((learner.mastered + 1) / 500) * 500;
                return (
                  <MasteryRow
                    label="Từ vựng đã thuộc"
                    value={`${learner.mastered} từ (mốc ${vocabMilestone})`}
                    pct={Math.min(100, Math.round((learner.mastered / vocabMilestone) * 100))}
                    barClass="bg-success"
                  />
                );
              })()}
              <MasteryRow
                label="Mẫu câu phản xạ"
                value={`${phrasesLearned} mẫu câu`}
                pct={Math.min(100, Math.round((phrasesLearned / 240) * 100))}
                barClass="bg-accent"
              />
            </div>
          </div>
        </div>

        {/* Recent Study Activity */}
        <div className="xl:col-span-5">
          <h2 className="mb-3 flex items-center gap-2 font-display text-base font-extrabold">
            <History className="size-4.5 text-primary" /> Hoạt động gần đây
          </h2>
          {sessionList.length > 0 ? (
            <ul className="divide-y divide-border overflow-hidden rounded-3xl border border-border bg-card shadow-xs">
              {sessionList.slice(0, 6).map((s) => (
                <li key={s.id} className="flex items-center gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-foreground">
                      {MODE_LABELS[s.mode] ?? s.mode}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {s.label} ·{" "}
                      {new Date(s.created_at).toLocaleString("vi-VN", {
                        timeZone: "Asia/Ho_Chi_Minh",
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-mono text-sm font-bold text-foreground">
                      {s.total ? Math.round((s.correct / s.total) * 100) : 0}%
                    </p>
                    <p className="font-mono text-xs text-primary">+{s.xp} XP</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-3xl border border-dashed border-border bg-card/50 p-5 text-sm text-muted-foreground">
              Chưa có buổi học nào. Hãy bấm <b>Nghe 1.0x</b> ở câu khởi động hoặc bắt đầu bài đầu
              tiên ngay phía trên nhé!
            </div>
          )}
        </div>
      </section>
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
    <span className="flex items-center gap-3 py-3.5 hover:text-primary">
      <span
        className={cn(
          "grid size-10 shrink-0 place-items-center rounded-xl [&_svg]:size-5",
          done ? "bg-success-soft text-success" : "bg-primary-soft text-primary",
        )}
      >
        {done ? <Check /> : icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-extrabold">{title}</span>
        <span className="block truncate text-sm text-muted-foreground">{note}</span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
    </span>
  );
}

function MasteryRow({
  label,
  value,
  pct,
  barClass,
}: {
  label: string;
  value: string;
  pct: number;
  barClass: string;
}) {
  return (
    <div className="rounded-2xl border border-border/80 bg-background p-3">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-muted-foreground">{label}</span>
        <span className="font-mono font-bold text-foreground">{value}</span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
        <div
          className={cn("h-full rounded-full transition-all", barClass)}
          style={{ width: `${Math.max(pct, pct > 0 ? 4 : 0)}%` }}
        />
      </div>
    </div>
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
  const byDay = new Map<string, number>();
  for (const s of sessions) {
    const key = saigonDateOf(s.created_at);
    byDay.set(key, (byDay.get(key) ?? 0) + (s.xp ?? 0));
  }
  const base = new Date(`${today}T00:00:00Z`);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(base);
    d.setUTCDate(base.getUTCDate() - (6 - i));
    const date = d.toISOString().slice(0, 10);
    return {
      date,
      label: WEEKDAY_VI[d.getUTCDay()] ?? "",
      xp: byDay.get(date) ?? 0,
      isToday: date === today,
    };
  });
}

function MetricPill({ icon, value, label }: { icon: ReactNode; value: string; label: string }) {
  return (
    <div className="flex items-center gap-2 rounded-2xl border border-border bg-card px-2.5 py-2 shadow-xs">
      <span className="inline-flex size-8 items-center justify-center rounded-xl bg-secondary">
        {icon}
      </span>
      <div>
        <p className="font-display text-sm font-extrabold leading-none text-foreground">{value}</p>
        <p className="mt-1 text-[11px] font-medium text-muted-foreground">{label}</p>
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
