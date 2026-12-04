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
  MessageCircleQuestion,
  Mic,
  PenLine,
  Play,
  Search,
  Settings2,
  Sparkles,
  Theater,
  Trophy,
  Volume2,
  Zap,
} from "lucide-react";

import { Leaderboard } from "@/components/app/Leaderboard";
import { Onboarding } from "@/components/app/Onboarding";
import { LogoMark } from "@/components/brand/Logo";
import { SonaAvatar } from "@/components/chat/SonaAvatar";
import { openTutor } from "@/components/chat/tutor-store";
import { LevelPill, Ring, TrackIcon, toneOf } from "@/components/learn/bits";
import { METHOD } from "@/components/learn/method";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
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

const SITUATIONS = [
  "☕ Gọi đồ ở quán cà phê",
  "✈️ Làm thủ tục sân bay",
  "🏨 Check-in khách sạn",
  "💼 Phỏng vấn xin việc",
  "🏦 Mở tài khoản ngân hàng",
  "🧑‍💻 Daily stand-up",
  "🐞 Báo lỗi phần mềm",
  "📞 Gọi điện công việc",
  "🛍️ Mặc cả khi mua sắm",
  "🗺️ Hỏi đường",
  "🤝 Làm quen đồng nghiệp",
  "📊 Thuyết trình demo",
];

const FAQ = [
  {
    q: "Sonevo có miễn phí không?",
    a: "Có. Toàn bộ lộ trình giao tiếp, 3000 từ vựng, ngữ pháp và trợ lý AI Sona đều dùng miễn phí. Bạn chỉ cần tạo tài khoản để lưu tiến độ.",
  },
  {
    q: "Mình mất gốc thì nên bắt đầu từ đâu?",
    a: "Bắt đầu với lộ trình “Giao tiếp cơ bản” (A1 → A2). Khi tạo tài khoản, Sonevo hỏi 3 câu ngắn để gợi ý lộ trình và mục tiêu mỗi ngày phù hợp với bạn.",
  },
  {
    q: "Mỗi ngày cần học bao lâu?",
    a: "Khoảng 10–15 phút: một bài giao tiếp (mẫu câu → hội thoại → luyện tập) và vài phút ôn tập. Lịch ôn Leitner tự nhắc đúng lúc để bạn nhớ lâu.",
  },
  {
    q: "Trợ lý AI Sona giúp được gì?",
    a: "Sona trả lời câu hỏi về từ vựng, ngữ pháp; sửa câu tiếng Anh bạn viết và nhập vai để bạn luyện hội thoại theo tình huống (quán cà phê, phỏng vấn, ngân hàng…), có góp ý ngay sau mỗi câu.",
  },
  {
    q: "Có luyện nói và phát âm không?",
    a: "Có. Mỗi bài có bài tập nói: bạn đọc câu, Sonevo nhận diện giọng nói và chấm độ khớp. Bạn cũng có thể nói với Sona bằng micro. Nên dùng Chrome hoặc Edge để nhận diện tốt nhất.",
  },
  {
    q: "Tiến độ có bị mất khi đổi máy không?",
    a: "Không. Tiến độ, XP, chuỗi ngày và lịch ôn được lưu trên máy chủ theo tài khoản, đăng nhập trên thiết bị nào cũng học tiếp được.",
  },
];

function Landing() {
  const lessons = allLessons().length;
  const live = TRACKS.filter((t) => t.status !== "soon");
  const soon = TRACKS.filter((t) => t.status === "soon");
  const core = live.find((t) => t.kind === "core");
  const domains = live.filter((t) => t.kind !== "core");

  return (
    <div className="space-y-24 pb-6">
      {/* ---------------------------------------------------------- hero */}
      <section className="bg-mesh relative -mt-2 overflow-hidden rounded-[2.5rem] px-6 pb-12 pt-12 text-white shadow-pop sm:px-12 sm:pt-16 lg:pb-16">
        <div className="bg-grid absolute inset-0" aria-hidden />
        <div className="relative grid items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
          <div className="animate-rise">
            <span className="glass inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-lime opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-lime" />
              </span>
              Mới: Trợ lý AI Sona luyện hội thoại cùng bạn
            </span>
            <h1 className="mt-6 text-[2.5rem] font-extrabold leading-[1.08] sm:text-6xl lg:text-[4rem]">
              Tự tin nói
              <br />
              tiếng Anh
              <br />
              <span className="text-gradient">mỗi ngày.</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-white/75">
              Lộ trình giao tiếp từ cơ bản đến chuyên ngành ngân hàng, công nghệ, du lịch. Học qua
              tình huống thật, luyện nói với AI, chỉ 10 phút mỗi ngày.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button
                size="xl"
                variant="accent"
                asChild
                className="shadow-[0_12px_30px_-10px_rgb(187_231_84/70%)]"
              >
                <Link to="/auth" search={{ mode: "signup" }}>
                  Bắt đầu miễn phí <ArrowRight />
                </Link>
              </Button>
              <Button
                size="xl"
                asChild
                className="bg-white/10 text-white ring-1 ring-white/25 hover:bg-white/20"
              >
                <Link to="/learn">
                  <Play className="fill-current" /> Xem lộ trình
                </Link>
              </Button>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/70">
              {["Miễn phí trọn đời", "Không cần thẻ", "Học trên mọi thiết bị"].map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-4 text-lime" /> {t}
                </li>
              ))}
            </ul>
          </div>
          <HeroVisual />
        </div>

        <dl className="relative mt-14 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { value: `${live.length}`, label: "lộ trình giao tiếp" },
            { value: `${lessons}+`, label: "bài học tình huống" },
            { value: "3000", label: "từ vựng A1–B2" },
            { value: "24/7", label: "trợ lý AI Sona" },
          ].map((s) => (
            <div key={s.label} className="glass rounded-2xl px-4 py-3">
              <dt className="sr-only">{s.label}</dt>
              <dd className="text-2xl font-extrabold sm:text-3xl">{s.value}</dd>
              <dd className="text-xs text-white/60">{s.label}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ---------------------------------------------------------- marquee */}
      <section className="-mt-14 overflow-hidden py-1 [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
        <div className="animate-marquee flex w-max gap-3">
          {[...SITUATIONS, ...SITUATIONS].map((s, i) => (
            <span
              key={i}
              className="whitespace-nowrap rounded-full border bg-card px-4 py-2 text-sm font-semibold shadow-press"
            >
              {s}
            </span>
          ))}
        </div>
      </section>

      {/* ---------------------------------------------------------- tracks */}
      <section>
        <SectionHead
          eyebrow="Lộ trình"
          title="Giao tiếp cơ bản trước, chuyên ngành sau"
          sub="Chọn đúng lĩnh vực bạn cần. Mọi lộ trình dùng chung phương pháp, tiến độ và lịch ôn tập."
        />
        <div className="grid gap-4 lg:grid-cols-[1.1fr_1.9fr]">
          {core && (
            <Link
              to="/learn/$trackId"
              params={{ trackId: core.id }}
              className="bg-brand group relative overflow-hidden rounded-[2rem] p-7 text-white shadow-pop transition-transform hover:-translate-y-1"
            >
              <div className="bg-dots absolute inset-0 opacity-40" aria-hidden />
              <div className="relative">
                <div className="flex items-center justify-between">
                  <TrackIcon track={core} className="bg-white/15 ring-1 ring-white/20" />
                  <span className="rounded-full bg-lime px-2.5 py-1 text-[10px] font-extrabold tracking-wide text-navy">
                    BẮT ĐẦU Ở ĐÂY
                  </span>
                </div>
                <h3 className="mt-5 text-2xl font-extrabold">{core.title}</h3>
                <p className="mt-1.5 text-sm text-white/75">{core.desc}</p>
                <ol className="mt-5 grid gap-2">
                  {core.units.map((u, i) => (
                    <li
                      key={u.id}
                      className="flex items-center gap-3 rounded-xl bg-white/10 px-3 py-2 text-sm font-semibold"
                    >
                      <span className="inline-flex size-6 items-center justify-center rounded-full bg-lime text-[11px] font-extrabold text-navy">
                        {i + 1}
                      </span>
                      {u.title}
                    </li>
                  ))}
                </ol>
                <p className="mt-5 flex items-center gap-2 text-sm font-bold">
                  {core.levels} · {trackLessons(core).length} bài
                  <ArrowRight className="ml-auto size-5 transition-transform group-hover:translate-x-1" />
                </p>
              </div>
            </Link>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            {domains.map((t) => (
              <Link
                key={t.id}
                to="/learn/$trackId"
                params={{ trackId: t.id }}
                className="group relative flex flex-col overflow-hidden rounded-[2rem] border bg-card p-6 shadow-card transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-pop"
              >
                <div
                  className={cn(
                    "absolute -right-10 -top-10 size-32 rounded-full opacity-60 blur-2xl transition-opacity group-hover:opacity-100",
                    toneOf(t.id).soft,
                  )}
                  aria-hidden
                />
                <div className="relative flex items-start justify-between">
                  <TrackIcon track={t} />
                  <LevelPill level={t.levels} />
                </div>
                <h3 className="relative mt-4 text-lg font-extrabold">{t.title}</h3>
                <p className="relative mt-1 flex-1 text-sm text-muted-foreground">{t.desc}</p>
                <p className="relative mt-4 flex items-center gap-2 text-xs font-bold text-muted-foreground">
                  {trackLessons(t).length} bài ·{" "}
                  {t.status === "growing" ? "đang mở rộng" : "sẵn sàng"}
                  <ArrowRight className="ml-auto size-4 text-primary transition-transform group-hover:translate-x-1" />
                </p>
              </Link>
            ))}
            {soon.length > 0 && (
              <div className="flex flex-col justify-center rounded-[2rem] border-2 border-dashed p-6 sm:col-span-2">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Sắp ra mắt
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {soon.map((t) => (
                    <span
                      key={t.id}
                      className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1.5 text-sm font-semibold"
                    >
                      <TrackIcon track={t} size="xs" /> {t.title}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- AI tutor */}
      <section className="relative overflow-hidden rounded-[2.5rem] bg-navy px-6 py-12 text-white sm:px-12">
        <div className="bg-grid absolute inset-0" aria-hidden />
        <div
          className="absolute -left-20 bottom-0 size-80 rounded-full bg-primary/40 blur-3xl"
          aria-hidden
        />
        <div className="relative grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-lime">Trợ lý AI</p>
            <h2 className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl">
              Gặp <span className="text-gradient">Sona</span>, bạn luyện nói
              <br className="hidden sm:block" /> không bao giờ mệt.
            </h2>
            <p className="mt-4 max-w-md text-white/70">
              Không còn ngại nói sai. Sona nhập vai, sửa câu và giải thích bằng tiếng Việt, mọi lúc
              bạn cần.
            </p>
            <ul className="mt-7 grid gap-3">
              {[
                {
                  icon: Theater,
                  t: "Luyện hội thoại",
                  d: "Nhập vai barista, nhà tuyển dụng, giao dịch viên… góp ý sau mỗi câu.",
                },
                {
                  icon: PenLine,
                  t: "Sửa câu thông minh",
                  d: "Chỉ ra lỗi, giải thích và gợi ý cách nói tự nhiên hơn.",
                },
                {
                  icon: MessageCircleQuestion,
                  t: "Hỏi đáp tức thì",
                  d: "Từ vựng, ngữ pháp, cách dùng – có ví dụ dùng được ngay.",
                },
              ].map((f) => (
                <li key={f.t} className="glass flex gap-3 rounded-2xl p-4">
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-lime text-navy">
                    <f.icon className="size-5" />
                  </span>
                  <span>
                    <span className="block font-bold">{f.t}</span>
                    <span className="block text-sm text-white/65">{f.d}</span>
                  </span>
                </li>
              ))}
            </ul>
            <Button
              size="xl"
              variant="accent"
              className="mt-8"
              onClick={() => openTutor({ mode: "roleplay" })}
            >
              <Sparkles /> Trò chuyện với Sona
            </Button>
          </div>
          <TutorDemo />
        </div>
      </section>

      {/* ---------------------------------------------------------- method */}
      <section>
        <SectionHead
          eyebrow="Phương pháp"
          title="Mỗi bài học là một tình huống thật"
          sub="Thiết kế theo khung CEFR và phương pháp giao tiếp (Communicative Approach): hiểu – nghe – nói – nhớ lâu."
        />
        <ol className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div
            className="absolute left-[12%] right-[12%] top-10 hidden h-0.5 bg-[repeating-linear-gradient(90deg,var(--color-primary)_0_8px,transparent_8px_16px)] opacity-30 lg:block"
            aria-hidden
          />
          {METHOD.map((m, i) => (
            <li
              key={m.title}
              className="relative rounded-[1.75rem] border bg-card p-6 shadow-card transition-transform hover:-translate-y-1"
            >
              <span className="relative inline-flex size-14 items-center justify-center rounded-2xl bg-navy text-lime shadow-pop">
                <m.icon className="size-6" />
                <span className="absolute -right-2 -top-2 inline-flex size-7 items-center justify-center rounded-full border-4 border-card bg-lime text-xs font-extrabold text-navy">
                  {i + 1}
                </span>
              </span>
              <h3 className="mt-5 text-lg font-extrabold">{m.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{m.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------------------------------------------------------- library bento */}
      <section className="grid gap-4 lg:grid-cols-3">
        <Link
          to="/lesson"
          className="group relative overflow-hidden rounded-[2rem] border bg-card p-7 shadow-card transition-all hover:-translate-y-1 hover:border-primary/40 lg:row-span-2"
        >
          <div className="bg-grid-light absolute inset-0" aria-hidden />
          <div className="relative">
            <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-primary text-white">
              <Layers className="size-6" />
            </span>
            <h3 className="mt-5 text-2xl font-extrabold">3000 từ vựng A1–B2</h3>
            <p className="mt-2 text-muted-foreground">
              Thẻ ghi nhớ, trắc nghiệm tốc độ, gõ từ, nối cặp – lặp lại ngắt quãng theo hộp Leitner
              để nhớ lâu mà không học vẹt.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {["A1", "A2", "B1", "B2"].map((l) => (
                <LevelPill key={l} level={l} />
              ))}
            </div>
            <div className="mt-6 grid grid-cols-2 gap-2">
              {[
                ["confident", "tự tin"],
                ["schedule", "lịch trình"],
                ["deadline", "hạn chót"],
                ["receipt", "hóa đơn"],
              ].map(([en, vi]) => (
                <div key={en} className="rounded-2xl border bg-background p-3">
                  <p className="font-extrabold">{en}</p>
                  <p className="text-xs text-muted-foreground">{vi}</p>
                </div>
              ))}
            </div>
            <span className="mt-6 inline-flex items-center gap-1 text-sm font-bold text-primary">
              Học từ vựng{" "}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </span>
          </div>
        </Link>
        {[
          {
            to: "/grammar" as const,
            icon: BookOpenText,
            title: "12 chủ điểm ngữ pháp",
            text: "Công thức, ví dụ song ngữ và những lỗi người Việt hay mắc.",
          },
          {
            to: "/dictionary" as const,
            icon: Search,
            title: "Từ điển Anh – Việt",
            text: "Tra nhanh 3000 từ thông dụng, nghe phát âm chuẩn.",
          },
          {
            to: "/practice" as const,
            icon: Dumbbell,
            title: "Phòng luyện tập",
            text: "Trò chơi từ vựng tự do: nối cặp, gõ từ, sắp xếp câu.",
          },
          {
            to: "/learn" as const,
            icon: Trophy,
            title: "XP, chuỗi ngày & xếp hạng",
            text: "Đặt mục tiêu mỗi ngày, giữ chuỗi và thi đua cùng bạn bè.",
          },
        ].map((f) => (
          <Link
            key={f.title}
            to={f.to}
            className="group flex gap-4 rounded-[2rem] border bg-card p-6 shadow-card transition-all hover:-translate-y-1 hover:border-primary/40"
          >
            <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-navy text-lime">
              <f.icon className="size-6" />
            </span>
            <span className="min-w-0">
              <span className="block text-lg font-extrabold">{f.title}</span>
              <span className="block text-sm text-muted-foreground">{f.text}</span>
            </span>
          </Link>
        ))}
      </section>

      {/* ---------------------------------------------------------- FAQ */}
      <section className="grid gap-8 lg:grid-cols-[1fr_1.6fr]">
        <SectionHead
          eyebrow="Câu hỏi thường gặp"
          title="Bạn đang thắc mắc?"
          sub="Chưa thấy câu trả lời? Hỏi Sona ở góc phải màn hình nhé."
        />
        <Accordion type="single" collapsible className="grid gap-3">
          {FAQ.map((f, i) => (
            <AccordionItem
              key={f.q}
              value={`q${i}`}
              className="rounded-2xl border bg-card px-5 shadow-card last:border-b"
            >
              <AccordionTrigger className="text-left text-base font-bold hover:no-underline">
                {f.q}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      {/* ---------------------------------------------------------- CTA */}
      <section className="bg-mesh relative overflow-hidden rounded-[2.5rem] px-6 py-14 text-center text-white shadow-pop sm:p-16">
        <div className="bg-grid absolute inset-0" aria-hidden />
        <div className="relative">
          <LogoMark className="mx-auto h-12" />
          <h2 className="mx-auto mt-5 max-w-xl text-3xl font-extrabold sm:text-4xl">
            Câu tiếng Anh đầu tiên của bạn chỉ cách <span className="text-gradient">30 giây.</span>
          </h2>
          <p className="mx-auto mt-3 max-w-md text-white/75">
            Tạo tài khoản miễn phí, làm bài kiểm tra 3 câu và nhận lộ trình riêng cho bạn.
          </p>
          <Button size="xl" variant="accent" className="mt-8" asChild>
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
    <div className="mb-8 max-w-2xl">
      <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.2em] text-primary">
        <span className="h-0.5 w-6 rounded-full bg-lime" /> {eyebrow}
      </p>
      <h2 className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl">{title}</h2>
      <p className="mt-3 text-muted-foreground">{sub}</p>
    </div>
  );
}

/** Layered preview: lesson card, speaking score, streak, and a Sona bubble. */
function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-md pb-20 pt-6">
      <div
        className="absolute inset-x-10 top-10 h-72 rounded-full bg-primary/50 blur-3xl"
        aria-hidden
      />

      <div className="animate-float relative rounded-[1.75rem] bg-card p-5 text-foreground shadow-2xl ring-1 ring-black/5">
        <div className="flex items-center gap-2">
          <LogoMark className="h-6" />
          <span className="text-xs font-bold text-muted-foreground">
            Giao tiếp cơ bản · Ăn uống
          </span>
          <span className="ml-auto rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-extrabold text-navy">
            A2
          </span>
        </div>
        <p className="mt-3 text-lg font-extrabold">Gọi đồ ở quán cà phê</p>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
          <div className="bg-brand h-full w-2/3 rounded-full" />
        </div>
        <div className="mt-4 space-y-2.5">
          <div className="flex items-end gap-2">
            <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-navy text-[10px] font-bold text-white">
              B
            </span>
            <div className="rounded-2xl rounded-bl-sm bg-muted px-3 py-2 text-sm">
              <p className="font-semibold">What size would you like?</p>
              <p className="text-xs text-muted-foreground">Bạn muốn size nào?</p>
            </div>
          </div>
          <div className="flex flex-row-reverse items-end gap-2">
            <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-lime text-[10px] font-bold text-navy">
              Bạn
            </span>
            <div className="rounded-2xl rounded-br-sm bg-primary px-3 py-2 text-sm text-white">
              <p className="font-semibold">A medium one, please.</p>
              <p className="text-xs text-white/75">Cho tôi size vừa.</p>
            </div>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-3 rounded-2xl bg-success-soft p-3">
          <span className="bg-brand inline-flex size-10 items-center justify-center rounded-full text-white">
            <Mic className="size-5" />
          </span>
          <div className="text-xs">
            <p className="font-bold">Luyện nói · Khớp 92%</p>
            <div className="mt-1 flex h-4 items-end gap-0.5">
              {[3, 6, 10, 7, 12, 8, 14, 9, 6, 11, 5, 8, 4].map((h, i) => (
                <span key={i} className="w-1 rounded-full bg-success" style={{ height: h }} />
              ))}
            </div>
          </div>
          <Volume2 className="ml-auto size-4 text-success" />
        </div>
      </div>

      <div className="animate-float-slow absolute bottom-3 left-0 hidden rotate-[-4deg] items-center gap-2 rounded-2xl bg-card px-3 py-2 text-foreground shadow-pop sm:flex">
        <Flame className="size-5 text-streak" />
        <span className="text-sm font-extrabold">12 ngày</span>
      </div>
      <div className="animate-float-slow absolute -right-4 -top-1 hidden rotate-[5deg] rounded-2xl bg-lime px-3 py-2 text-sm font-extrabold text-navy shadow-pop sm:block">
        +120 XP ⚡
      </div>

      <div className="animate-float-slow absolute bottom-0 right-0 flex max-w-[17rem] items-start gap-2 rounded-2xl bg-navy/95 p-3 text-sm shadow-2xl ring-1 ring-white/15 sm:-right-6">
        <SonaAvatar className="size-8" />
        <p className="text-white/90">
          <b className="text-lime">Sona:</b> Tuyệt! Thử nói thêm <b>“…with oat milk, please.”</b>{" "}
          nhé 👍
        </p>
      </div>
    </div>
  );
}

/** Static role-play preview for the AI tutor section. */
function TutorDemo() {
  return (
    <div className="relative mx-auto w-full max-w-md">
      <div className="overflow-hidden rounded-[1.75rem] bg-card text-foreground shadow-2xl">
        <div className="bg-hero flex items-center gap-3 px-4 py-3 text-white">
          <SonaAvatar />
          <div>
            <p className="text-sm font-extrabold">Sona · Luyện hội thoại</p>
            <p className="text-[11px] text-white/70">🎭 Phỏng vấn xin việc</p>
          </div>
        </div>
        <div className="space-y-3 bg-background p-4 text-sm">
          <div className="flex items-start gap-2">
            <SonaAvatar className="size-7" />
            <div className="rounded-2xl rounded-tl-sm bg-card px-3 py-2 shadow-card">
              Mình là nhà tuyển dụng, bạn là ứng viên nhé.
              <p className="mt-1 font-bold">So, tell me a little about yourself.</p>
            </div>
          </div>
          <div className="flex justify-end">
            <div className="rounded-2xl rounded-br-sm bg-primary px-3 py-2 text-white">
              I am work as a tester since 2 years.
            </div>
          </div>
          <div className="flex items-start gap-2">
            <SonaAvatar className="size-7" />
            <div className="rounded-2xl rounded-tl-sm bg-card px-3 py-2 shadow-card">
              <p className="rounded-xl bg-accent-soft px-2 py-1.5 text-[13px]">
                💡 Nói: <b>“I have worked as a tester for 2 years.”</b> – dùng hiện tại hoàn thành +
                <b> for</b> với khoảng thời gian.
              </p>
              <p className="mt-2 font-bold">Great! What do you enjoy most about testing?</p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-2xl border bg-card p-1.5 pl-3 text-muted-foreground">
            <span className="flex-1 text-xs">Trả lời bằng tiếng Anh…</span>
            <span className="inline-flex size-8 items-center justify-center rounded-xl bg-primary text-white">
              <ArrowRight className="size-4" />
            </span>
          </div>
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

  const sonaScenarios = [
    ...new Set(
      [prog.next, ...trackLessons(track)]
        .filter((l): l is NonNullable<typeof l> => !!l)
        .map((l) => l.titleVi),
    ),
  ].slice(0, 4);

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

      <section className="bg-mesh relative overflow-hidden rounded-[2rem] p-6 text-white shadow-pop sm:p-8">
        <div className="bg-grid absolute inset-0" aria-hidden />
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

      <section className="relative overflow-hidden rounded-[2rem] bg-navy p-6 text-white shadow-pop sm:p-7">
        <div className="bg-grid absolute inset-0" aria-hidden />
        <div
          className="absolute -right-16 -top-16 size-64 rounded-full bg-primary/50 blur-3xl"
          aria-hidden
        />
        <div className="relative grid gap-5 lg:grid-cols-[1fr_1.4fr] lg:items-center">
          <div className="flex items-start gap-4">
            <SonaAvatar className="size-14" pulse />
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-lime">Trợ lý AI</p>
              <h2 className="mt-1 text-xl font-extrabold">Luyện nói với Sona</h2>
              <p className="mt-1 text-sm text-white/70">
                Chọn một tình huống, Sona nhập vai và góp ý ngay sau mỗi câu bạn trả lời.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {sonaScenarios.map((sc) => (
              <button
                key={sc}
                type="button"
                onClick={() => openTutor({ mode: "roleplay", prompt: sc })}
                className="glass rounded-full px-3.5 py-2 text-sm font-semibold transition-colors hover:bg-white/20"
              >
                🎭 {sc}
              </button>
            ))}
            <button
              type="button"
              onClick={() => openTutor({ mode: "correct" })}
              className="inline-flex items-center gap-1.5 rounded-full bg-lime px-3.5 py-2 text-sm font-bold text-navy"
            >
              <PenLine className="size-4" /> Sửa câu giúp tôi
            </button>
          </div>
        </div>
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
