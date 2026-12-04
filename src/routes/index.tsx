import { useState, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  BookOpenText,
  CalendarClock,
  CheckCircle2,
  Dumbbell,
  Flame,
  History,
  Layers,
  Loader2,
  Mic,
  Play,
  Search,
  Settings2,
  Trophy,
  Volume2,
  Zap,
} from "lucide-react";

import { Leaderboard } from "@/components/app/Leaderboard";
import { Onboarding } from "@/components/app/Onboarding";
import { LogoMark } from "@/components/brand/Logo";
import { LevelPill, Ring, TrackIcon, toneOf } from "@/components/learn/bits";
import { METHOD } from "@/components/learn/method";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { TRACKS, allLessons, getTrack, trackLessons } from "@/data/curriculum";
import { useAuth } from "@/hooks/use-auth";
import { useLearner } from "@/hooks/use-learner";
import {
  countPhrases,
  duePhraseKeys,
  lessonState,
  trackProgress,
  type ScoreMap,
} from "@/lib/curriculum";
import { DEFAULT_DAILY_XP, usePrefs } from "@/lib/preferences";
import {
  leaderboardQuery,
  sessionsQuery,
  useLessonScores,
  useProfile,
  useTodayXp,
} from "@/lib/progress";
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
          "Lộ trình tiếng Anh giao tiếp từ cơ bản đến chuyên ngành ngân hàng, công nghệ, du lịch, công sở. Hội thoại thực tế, nhập vai, luyện nói, ôn tập ngắt quãng.",
      },
      { property: "og:title", content: "Sonevo – Learn · Practice · Grow" },
      {
        property: "og:description",
        content: "Nói tiếng Anh tự tin, từng bước một. Mỗi ngày 10 phút.",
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
      <div className="space-y-4">
        <Skeleton className="h-48 rounded-3xl" />
        <div className="grid gap-4 md:grid-cols-3">
          <Skeleton className="h-32 rounded-3xl" />
          <Skeleton className="h-32 rounded-3xl" />
          <Skeleton className="h-32 rounded-3xl" />
        </div>
      </div>
    );
  }
  return user ? <Dashboard uid={user.id} /> : <Landing />;
}

/* ================================================================== landing */

function Landing() {
  const lessons = allLessons().length;
  const live = TRACKS.filter((t) => t.status !== "soon");
  const stats = [
    { value: `${live.length}`, label: "lộ trình" },
    { value: `${lessons}`, label: "bài giao tiếp" },
    { value: "3000", label: "từ vựng A1–B2" },
    { value: "12", label: "chủ điểm ngữ pháp" },
  ];
  return (
    <div className="space-y-16 pb-6">
      <section className="bg-hero relative overflow-hidden rounded-[2rem] px-6 py-10 text-white shadow-pop sm:px-10 sm:py-14">
        <div className="bg-dots absolute inset-0 opacity-50" aria-hidden />
        <div
          className="absolute -right-32 -top-32 size-96 rounded-full bg-primary/50 blur-3xl"
          aria-hidden
        />
        <div
          className="absolute -bottom-40 right-1/3 size-80 rounded-full bg-lime/10 blur-3xl"
          aria-hidden
        />
        <div className="relative grid items-center gap-10 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold ring-1 ring-white/15">
              <span className="size-2 rounded-full bg-lime" /> Learn · Practice · Grow
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.1] sm:text-5xl">
              Nói tiếng Anh tự tin,
              <br />
              <span className="text-lime">từng bước một.</span>
            </h1>
            <p className="mt-4 max-w-lg text-lg text-white/75">
              Lộ trình giao tiếp từ cơ bản đến chuyên ngành. Mỗi ngày 10 phút với hội thoại thực tế,
              nhập vai và luyện nói.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="xl" variant="accent" asChild>
                <Link to="/auth" search={{ mode: "signup" }}>
                  Bắt đầu miễn phí <ArrowRight />
                </Link>
              </Button>
              <Button size="xl" variant="hero" asChild>
                <Link to="/learn">Xem lộ trình</Link>
              </Button>
            </div>
            <dl className="mt-10 grid max-w-lg grid-cols-4 gap-4">
              {stats.map((s) => (
                <div key={s.label}>
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="text-2xl font-extrabold">{s.value}</dd>
                  <dd className="text-xs text-white/60">{s.label}</dd>
                </div>
              ))}
            </dl>
          </div>
          <DemoCard />
        </div>
      </section>

      <section>
        <SectionHead
          eyebrow="Lộ trình"
          title="Giao tiếp cơ bản trước, chuyên ngành sau"
          sub="Chọn đúng lĩnh vực bạn cần. Mọi lộ trình đều dùng chung phương pháp và tiến độ."
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {live.map((t) => (
            <Link
              key={t.id}
              to="/learn/$trackId"
              params={{ trackId: t.id }}
              className={cn(
                "group rounded-3xl border bg-card p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/40",
                t.kind === "core" &&
                  "border-2 border-primary/40 sm:col-span-2 lg:col-span-1 lg:row-span-2",
              )}
            >
              <TrackIcon track={t} />
              <div className="mt-3 flex items-center gap-2">
                <h3 className="font-extrabold">{t.title}</h3>
                {t.kind === "core" && (
                  <span className="rounded-full bg-lime px-2 py-0.5 text-[10px] font-extrabold text-navy">
                    BẮT ĐẦU Ở ĐÂY
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{t.desc}</p>
              {t.kind === "core" && (
                <ol className="mt-4 space-y-1.5">
                  {t.units.map((u, i) => (
                    <li key={u.id} className="flex items-center gap-2 text-sm">
                      <span className="inline-flex size-6 items-center justify-center rounded-full bg-primary-soft text-[11px] font-bold text-primary">
                        {i + 1}
                      </span>
                      {u.title}
                    </li>
                  ))}
                </ol>
              )}
              <p className="mt-4 flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                <LevelPill level={t.levels} /> {trackLessons(t).length} bài
                <ArrowRight className="ml-auto size-4 text-primary transition-transform group-hover:translate-x-1" />
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <SectionHead
          eyebrow="Phương pháp"
          title="Mỗi bài học là một tình huống thật"
          sub="Thiết kế theo khung CEFR và phương pháp giao tiếp (Communicative Approach)."
        />
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {METHOD.map((m, i) => (
            <li key={m.title} className="rounded-3xl border bg-card p-5 shadow-card">
              <span className="relative inline-flex size-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                <m.icon className="size-6" />
                <span className="absolute -right-1.5 -top-1.5 inline-flex size-6 items-center justify-center rounded-full bg-lime text-xs font-extrabold text-navy">
                  {i + 1}
                </span>
              </span>
              <h3 className="mt-4 font-extrabold">{m.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{m.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        {[
          {
            to: "/lesson" as const,
            icon: Layers,
            title: "3000 từ vựng A1–B2",
            text: "Thẻ ghi nhớ, trắc nghiệm, gõ từ, nối cặp – lặp lại ngắt quãng Leitner.",
          },
          {
            to: "/grammar" as const,
            icon: BookOpenText,
            title: "12 chủ điểm ngữ pháp",
            text: "Công thức, ví dụ song ngữ và lỗi người Việt hay mắc.",
          },
          {
            to: "/dictionary" as const,
            icon: Search,
            title: "Từ điển Anh – Việt",
            text: "Tra nhanh 3000 từ thông dụng, nghe phát âm chuẩn.",
          },
        ].map((f) => (
          <Link
            key={f.title}
            to={f.to}
            className="flex gap-4 rounded-3xl border bg-card p-5 shadow-card hover:border-primary/40"
          >
            <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-navy text-lime">
              <f.icon className="size-6" />
            </span>
            <span>
              <span className="block font-extrabold">{f.title}</span>
              <span className="block text-sm text-muted-foreground">{f.text}</span>
            </span>
          </Link>
        ))}
      </section>

      <section className="bg-brand relative overflow-hidden rounded-[2rem] p-8 text-center text-white shadow-pop sm:p-12">
        <div className="bg-dots absolute inset-0 opacity-40" aria-hidden />
        <div className="relative">
          <h2 className="text-3xl font-extrabold">Sẵn sàng nói câu tiếng Anh đầu tiên?</h2>
          <p className="mx-auto mt-2 max-w-md text-white/80">
            Tạo tài khoản miễn phí trong 30 giây. Tiến độ được lưu an toàn, học trên mọi thiết bị.
          </p>
          <Button size="xl" variant="accent" className="mt-6" asChild>
            <Link to="/auth" search={{ mode: "signup" }}>
              Tạo tài khoản miễn phí <ArrowRight />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}

function SectionHead({ eyebrow, title, sub }: { eyebrow: string; title: string; sub: string }) {
  return (
    <div className="mb-6 max-w-2xl">
      <p className="text-sm font-bold uppercase tracking-[0.2em] text-primary">{eyebrow}</p>
      <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">{title}</h2>
      <p className="mt-2 text-muted-foreground">{sub}</p>
    </div>
  );
}

/** Static preview of a lesson screen for the hero. */
function DemoCard() {
  return (
    <div className="relative mx-auto w-full max-w-sm">
      <div className="absolute -left-6 -top-6 hidden rotate-[-8deg] rounded-2xl bg-lime px-3 py-2 text-xs font-extrabold text-navy shadow-pop sm:block">
        +120 XP 🔥
      </div>
      <div className="rounded-3xl bg-card p-5 text-foreground shadow-2xl ring-1 ring-black/5">
        <div className="flex items-center gap-2">
          <LogoMark className="h-6" />
          <span className="text-xs font-bold text-muted-foreground">
            Giao tiếp cơ bản · Ăn uống
          </span>
        </div>
        <p className="mt-3 text-lg font-extrabold">Gọi đồ ở quán cà phê</p>
        <div className="mt-3 space-y-2">
          <div className="flex items-end gap-2">
            <span className="inline-flex size-7 items-center justify-center rounded-full bg-navy text-[10px] font-bold text-white">
              NV
            </span>
            <div className="rounded-2xl rounded-bl-sm bg-muted px-3 py-2 text-sm">
              <p className="font-semibold">What size would you like?</p>
              <p className="text-xs text-muted-foreground">Bạn muốn size nào?</p>
            </div>
          </div>
          <div className="flex flex-row-reverse items-end gap-2">
            <span className="inline-flex size-7 items-center justify-center rounded-full bg-lime text-[10px] font-bold text-navy">
              Bạn
            </span>
            <div className="rounded-2xl rounded-br-sm bg-primary px-3 py-2 text-sm text-white">
              <p className="font-semibold">A medium one, please.</p>
              <p className="text-xs text-white/75">Cho tôi size vừa.</p>
            </div>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-3 rounded-2xl border-2 border-dashed p-3">
          <span className="bg-brand inline-flex size-10 items-center justify-center rounded-full text-white">
            <Mic className="size-5" />
          </span>
          <div className="text-xs">
            <p className="font-bold">Luyện nói</p>
            <p className="text-muted-foreground">Khớp 92% · Tuyệt vời!</p>
          </div>
          <Volume2 className="ml-auto size-4 text-primary" />
        </div>
      </div>
    </div>
  );
}

/* ================================================================== dashboard */

const MODE_LABELS: Record<string, string> = {
  conversation: "Bài giao tiếp",
  review: "Ôn tập mẫu câu",
  lesson: "Bài học từ vựng",
  flashcards: "Thẻ ghi nhớ",
  quiz: "Trắc nghiệm tốc độ",
  typing: "Gõ từ",
  matching: "Nối cặp",
  ordering: "Sắp xếp câu",
  grammar: "Ngữ pháp",
};

function Dashboard({ uid }: { uid: string }) {
  const profile = useProfile();
  const learner = useLearner();
  const prefs = usePrefs();
  const scores = (useLessonScores().data ?? {}) as ScoreMap;
  const todayXp = useTodayXp(learner.today).data ?? 0;
  const board = useQuery(leaderboardQuery(uid));
  const sessions = useQuery(sessionsQuery(uid));
  const [onboardingClosed, setOnboardingClosed] = useState(false);
  const p = profile.data;

  const track = getTrack(prefs.track ?? "core") ?? getTrack("core")!;
  const prog = trackProgress(track, scores);
  const tone = toneOf(track.id);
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
  const myTracks = TRACKS.filter(
    (t) =>
      t.status !== "soon" &&
      (t.id === track.id || trackLessons(t).some((l) => lessonState(l.id, scores).attempted)),
  );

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

  return (
    <div className="space-y-8">
      <Onboarding
        open={!prefs.onboarded && !onboardingClosed && !profile.isLoading}
        prefs={prefs}
        onDone={() => setOnboardingClosed(true)}
      />

      <section className="bg-hero relative overflow-hidden rounded-[2rem] p-6 text-white shadow-pop sm:p-8">
        <div className="bg-dots absolute inset-0 opacity-50" aria-hidden />
        <div
          className="absolute -right-24 -top-24 size-80 rounded-full bg-primary/50 blur-3xl"
          aria-hidden
        />
        <div className="relative grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
          <div className="min-w-0">
            <p className="text-sm text-white/70">{greeting()},</p>
            <h1 className="truncate text-3xl font-extrabold">{p?.display_name ?? "…"}</h1>
            <div className="mt-4 flex max-w-md items-center gap-3 text-xs font-semibold">
              <span className="shrink-0 rounded-full bg-lime px-2.5 py-1 text-navy">
                Cấp {level}
              </span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full bg-lime transition-all"
                  style={{ width: `${lvPct}%` }}
                />
              </div>
              <span className="shrink-0 text-white/75">{p ? `${p.xp}/${lvTo} XP` : ""}</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 sm:gap-3">
            <HeroStat
              icon={<Flame className="size-5 text-streak" />}
              value={streak}
              label="ngày liên tiếp"
            />
            <HeroStat
              icon={<CheckCircle2 className="size-5 text-lime" />}
              value={phrasesLearned}
              label="mẫu câu đã học"
            />
            <div className="flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3 ring-1 ring-white/10">
              <Ring
                value={goalPct}
                size={52}
                stroke={6}
                trackClass="stroke-white/15"
                barClass="stroke-lime"
              >
                <Zap className="size-4 text-lime" />
              </Ring>
              <div>
                <p className="text-lg font-extrabold leading-none">
                  {todayXp}
                  <span className="text-xs font-semibold text-white/60">/{goal}</span>
                </p>
                <p className="mt-1 text-[11px] text-white/70">
                  {goalPct >= 100 ? "Đạt mục tiêu! 🎉" : "XP hôm nay"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-3xl border-2 border-primary/30 bg-card p-6 shadow-card lg:col-span-2">
          <div className="flex items-center gap-3">
            <TrackIcon track={track} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Lộ trình chính
              </p>
              <p className="truncate font-extrabold">{track.title}</p>
            </div>
            <Link
              to="/learn"
              className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground"
            >
              <Settings2 className="size-3.5" /> Đổi
            </Link>
          </div>
          {prog.next ? (
            <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-primary">
                  Bài tiếp theo · {prog.done + 1}/{prog.total}
                </p>
                <p className="mt-1 text-2xl font-extrabold">{prog.next.titleVi}</p>
                <p className="text-sm text-muted-foreground">🎯 {prog.next.goal}</p>
              </div>
              <Button size="xl" asChild className="shrink-0">
                <Link to="/talk/$lessonId" params={{ lessonId: prog.next.id }}>
                  <Play className="fill-current" /> {prog.done ? "Học tiếp" : "Bắt đầu"}
                </Link>
              </Button>
            </div>
          ) : (
            <p className="mt-5 rounded-2xl bg-success-soft p-4 font-semibold text-success">
              🎉 Bạn đã hoàn thành lộ trình này. Hãy chọn một lộ trình chuyên ngành tiếp theo!
            </p>
          )}
          <div className="mt-5 flex items-center gap-3">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
              <div
                className={cn("h-full rounded-full transition-all", tone.bg)}
                style={{ width: `${prog.pct}%` }}
              />
            </div>
            <span className="text-xs font-bold text-muted-foreground">
              {prog.done}/{prog.total} bài · {prog.stars}★
            </span>
          </div>
        </div>

        <Link
          to="/review"
          className={cn(
            "flex flex-col justify-between rounded-3xl border-2 p-6 shadow-card transition-all hover:-translate-y-0.5",
            duePhrases > 0 ? "border-lime bg-accent-soft" : "bg-card",
          )}
        >
          <div className="flex items-center gap-3">
            <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-navy text-lime">
              <CalendarClock className="size-5" />
            </span>
            <p className="font-extrabold">Ôn tập hôm nay</p>
          </div>
          <div className="mt-4">
            <p className="text-4xl font-extrabold">{duePhrases}</p>
            <p className="text-sm text-muted-foreground">mẫu câu đến hạn ôn</p>
            {learner.due > 0 && (
              <p className="mt-1 text-xs text-muted-foreground">
                + {learner.due} từ vựng (trong mục Từ vựng)
              </p>
            )}
          </div>
          <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-primary">
            {duePhrases > 0 ? "Ôn ngay" : "Chưa có gì cần ôn"} <ArrowRight className="size-4" />
          </span>
        </Link>
      </section>

      {myTracks.length > 1 && (
        <section>
          <h2 className="mb-3 text-lg font-extrabold">Lộ trình của bạn</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {myTracks.map((t) => {
              const tp = trackProgress(t, scores);
              return (
                <Link
                  key={t.id}
                  to="/learn/$trackId"
                  params={{ trackId: t.id }}
                  className="flex items-center gap-3 rounded-2xl border bg-card p-4 shadow-card hover:border-primary/40"
                >
                  <Ring value={tp.pct} size={46} stroke={5} barClass={toneOf(t.id).ring}>
                    <span className="text-[10px] font-bold">{tp.pct}%</span>
                  </Ring>
                  <span className="min-w-0">
                    <span className="block truncate font-bold">{t.title}</span>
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

      <section>
        <h2 className="mb-3 text-lg font-extrabold">Thư viện</h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <LibraryTile
            to="/lesson"
            icon={<Layers className="size-5" />}
            title="Từ vựng 3000"
            sub={nextBatch ? batchLabel(nextBatch) : `${learner.mastered} từ đã thuộc`}
          />
          <LibraryTile
            to="/practice"
            icon={<Dumbbell className="size-5" />}
            title="Luyện tập"
            sub="Trò chơi từ vựng tự do"
          />
          <LibraryTile
            to="/grammar"
            icon={<BookOpenText className="size-5" />}
            title="Ngữ pháp"
            sub="12 chủ điểm cốt lõi"
          />
          <LibraryTile
            to="/dictionary"
            icon={<Search className="size-5" />}
            title="Từ điển"
            sub="Tra nhanh Anh – Việt"
          />
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-extrabold">
            <Trophy className="size-5 text-[#f5b301]" /> Bảng xếp hạng
          </h2>
          {board.isLoading ? (
            <Loader2 className="size-6 animate-spin text-muted-foreground" />
          ) : board.error ? (
            <p className="text-sm text-destructive">Không tải được bảng xếp hạng.</p>
          ) : (
            <Leaderboard rows={(board.data ?? []).slice(0, 10)} />
          )}
        </div>
        <div>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-extrabold">
            <History className="size-5 text-primary" /> Hoạt động gần đây
          </h2>
          {sessions.data && sessions.data.length > 0 ? (
            <ul className="divide-y rounded-2xl border bg-card shadow-card">
              {sessions.data.map((s) => (
                <li key={s.id} className="flex items-center gap-3 p-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{MODE_LABELS[s.mode] ?? s.mode}</p>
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
                    <p className="text-sm font-extrabold">
                      {s.total ? Math.round((s.correct / s.total) * 100) : 0}%
                    </p>
                    <p className="text-xs text-muted-foreground">+{s.xp} XP</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-2xl bg-muted p-4 text-sm text-muted-foreground">
              Chưa có buổi học nào. Bắt đầu bài đầu tiên nhé!
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

function HeroStat({ icon, value, label }: { icon: ReactNode; value: number; label: string }) {
  return (
    <div className="flex items-center gap-2 rounded-2xl bg-white/10 px-3 py-3 ring-1 ring-white/10 sm:px-4">
      {icon}
      <div>
        <p className="text-lg font-extrabold leading-none">{value}</p>
        <p className="mt-1 text-[11px] text-white/70">{label}</p>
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
      className="flex min-w-0 items-center gap-3 rounded-2xl border bg-card p-4 shadow-card transition-colors hover:border-primary/40"
    >
      <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block truncate font-bold">{title}</span>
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
