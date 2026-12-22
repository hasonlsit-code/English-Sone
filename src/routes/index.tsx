import { useMemo, useState, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  BookOpenText,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  Dumbbell,
  Flame,
  GraduationCap,
  History,
  Layers,
  Mic,
  PenLine,
  Play,
  RefreshCw,
  Search,
  Settings2,
  Sparkles,
  Target,
  Theater,
  TrendingUp,
  Volume2,
  Zap,
} from "lucide-react";

import { Onboarding } from "@/components/app/Onboarding";
import { LogoMark } from "@/components/brand/Logo";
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
import { TRACKS, allLessons, getTrack, trackLessons, type Phrase, type Track } from "@/data/curriculum";
import { useAuth } from "@/hooks/use-auth";
import { useLearner } from "@/hooks/use-learner";
import {
  countPhrases,
  duePhraseKeys,
  lessonState,
  trackProgress,
  type ScoreMap,
} from "@/lib/curriculum";
import { GRAMMAR_LESSONS } from "@/lib/grammar";
import { DEFAULT_DAILY_XP, usePrefs } from "@/lib/preferences";
import {
  sessionsQuery,
  useLessonScores,
  useProfile,
  useTodayXp,
  type SessionRow,
} from "@/lib/progress";
import { speak } from "@/lib/speech";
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
        content: "Nói tiếng Anh tự nhiên như phản xạ. 60 bài học chuẩn 6 chặng, mỗi ngày 10 phút.",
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

/* ================================================================== landing */

const FAQ = [
  {
    q: "Sonevo có miễn phí không?",
    a: "Có. Toàn bộ 7 lộ trình giao tiếp (60 bài học chuẩn 6 chặng), 3000 từ vựng kèm collocations, 20 chủ điểm ngữ pháp ứng dụng và trợ lý AI Sona đều dùng miễn phí. Bạn chỉ cần tạo tài khoản để lưu tiến độ.",
  },
  {
    q: "Mình mất gốc hoàn toàn thì nên bắt đầu từ đâu?",
    a: "Khi tạo tài khoản, Sonevo có bài chẩn đoán nhanh 2 phút (6 câu) để xếp đúng điểm xuất phát: từ Gỡ gốc Phát âm & Phản xạ (A0) hoặc Giao tiếp cơ bản (A1–A2).",
  },
  {
    q: "Sonevo khác gì các ứng dụng học từ vựng thông thường?",
    a: "Sonevo được thiết kế riêng cho người Việt: luyện tai nghe không chữ trước, học theo cụm thay thế, sửa lỗi Vietlish, chấm phát âm từng từ và thực chiến cùng AI Sona ngay cuối bài.",
  },
  {
    q: "Mỗi ngày cần học bao lâu để thấy tiến bộ?",
    a: "Chỉ cần 10–15 phút mỗi ngày: hoàn thành 1 bài giao tiếp và vài phút ôn tập ngắt quãng chủ động (SRS). Độ khó bài ôn tự tăng từ nghe nhận diện sang tự nói phản xạ.",
  },
  {
    q: "Trợ lý AI Sona hỗ trợ luyện nói như thế nào?",
    a: "Sona áp dụng Quy tắc 1 lỗi giúp bạn nói trôi chảy không ngại sai: nhập vai theo 3 tiêu chí Can-do cuối bài, sửa lỗi Vietlish chuẩn sắc thái và huấn luyện IELTS Speaking theo khung A.R.E.A.",
  },
  {
    q: "Tiến độ học có đồng bộ giữa máy tính và điện thoại không?",
    a: "Có. Toàn bộ tiến độ bài học, chuỗi ngày, XP và hộp ôn tập Leitner đều lưu theo tài khoản trên máy chủ, học liền mạch trên mọi thiết bị.",
  },
];

const STAGES_6 = [
  {
    num: "01",
    short: "Nghe không chữ",
    title: "Luyện tai trước khi nhìn mặt chữ",
    problem: "Người Việt hay đọc mắt trước nên khi gặp người bản xứ nói nối âm lại không nghe ra.",
    solution:
      "Mở đầu mỗi bài bằng 15 giây nghe hiểu ý chính (0.8x hoặc 1.0x) không hiện phụ đề để não bắt từ khóa và ngữ điệu thật.",
    sampleTag: "Blind Listening",
    sampleMain: "🎧 Nghe hội thoại 0.8x → Bắt 1 ý chính trước khi mở chữ",
    sampleSub: "Giúp bỏ thói quen dịch từng từ trong đầu ngay từ phút đầu tiên.",
  },
  {
    num: "02",
    short: "Mẫu câu & IPA",
    title: "Học theo cụm thay thế kèm phát âm chuẩn",
    problem: "Học từ đơn lẻ khiến khi nói phải ghép từng chữ, thiếu âm cuối (-s, -ed, -t) và sai trọng âm.",
    solution:
      "Mỗi mẫu câu đều có phiên âm IPA, nút nghe chậm 0.6x tách âm cuối, sắc thái giao tiếp (Thân mật / Lịch sự) và khung thay thế.",
    sampleTag: "Chunk & IPA",
    sampleMain: "Could I get [an iced latte], please?",
    sampleSub: "/kʊd aɪ ɡet ən aɪst ˈlɑːteɪ pliːz/ · Nối âm: Could_I → /kʊdaɪ/",
  },
  {
    num: "03",
    short: "Bẫy Vietlish",
    title: "Tiêm kháng thể dịch thẳng từ tiếng Việt",
    problem: "Những câu như “I very like it”, “Open the light” hay “I have 25 years old” lặp đi lặp lại vì không ai chỉ rõ.",
    solution:
      "Tích hợp thẳng bài tập nhận diện & sửa lỗi Vietlish ngay trong từng bài học, giải thích ngắn gọn vì sao người bản xứ không nói vậy.",
    sampleTag: "Anti-Vietlish",
    sampleMain: "✗ I am very agree → ✓ I totally agree with you.",
    sampleSub: "“Agree” là động từ thường, không đi với “am” hay “very”.",
  },
  {
    num: "04",
    short: "Đọc đuổi Shadowing",
    title: "Nhập vai hội thoại theo nhịp bản xứ",
    problem: "Hiểu nghĩa câu nhưng mở miệng lại ngập ngừng, nói đều đều không có trọng âm câu.",
    solution:
      "Hội thoại 3 chế độ phụ đề (Anh+Việt → Chỉ Anh → Ẩn chữ) kết hợp chế độ Đọc đuổi tự dừng 3 giây ở lượt của bạn.",
    sampleTag: "Shadowing Studio",
    sampleMain: "🎙️ Máy dừng 3 giây ở lượt của bạn → Đối chiếu ngay giọng mẫu",
    sampleSub: "Xây cơ miệng và nhịp điệu tự nhiên chỉ sau 2 lượt nghe.",
  },
  {
    num: "05",
    short: "Chấm nói từng từ",
    title: "Phát hiện chính xác từ bị nuốt âm",
    problem: "Đọc xong cả câu nhưng không biết mình phát âm sai chỗ nào để sửa.",
    solution:
      "Thuật toán căn chỉnh câu (word-level alignment) tô xanh từng từ chuẩn và gạch đỏ chính xác từ bạn đọc thiếu hoặc sai trật tự.",
    sampleTag: "Speech Alignment",
    sampleMain: "I've worked here for two years → Khớp 92% · Chú ý âm cuối: worked",
    sampleSub: "Hỗ trợ tự nhiên các dạng rút gọn (I've, don't, can't) như người bản xứ.",
  },
  {
    num: "06",
    short: "Thực chiến AI Sona",
    title: "Nhiệm vụ 60 giây & ôn tập SRS chủ động",
    problem: "Học xong bài tập trắc nghiệm nhưng ra ngoài gặp tình huống thật vẫn đứng hình.",
    solution:
      "Cuối mỗi bài, Sona mở nhiệm vụ nhập vai 3 tiêu chí Can-do và lịch ôn Leitner tăng độ khó dần theo từng hộp trí nhớ.",
    sampleTag: "Task-Based AI + SRS",
    sampleMain: "🎯 Hoàn thành 3/3 mục tiêu tình huống cùng Sona theo Quy tắc 1 lỗi",
    sampleSub: "Vừa trôi chảy tâm lý, vừa nâng cấp tự nhiên lên chuẩn Band cao hơn.",
  },
] as const;

type TrackFilter = "all" | "foundation" | "ielts" | "domain";

function Landing() {
  const lessons = allLessons().length;
  const live = TRACKS.filter((t) => t.status !== "soon");
  const soon = TRACKS.filter((t) => t.status === "soon");
  const [filter, setFilter] = useState<TrackFilter>("all");
  const [activeStage, setActiveStage] = useState(0);

  const filteredTracks = live.filter((t) => {
    if (filter === "all") return true;
    if (filter === "foundation") return t.kind === "foundation" || t.kind === "core";
    if (filter === "ielts") return t.kind === "bridge";
    return t.kind === "domain";
  });

  const stage = STAGES_6[activeStage] ?? STAGES_6[0];

  return (
    <div className="space-y-28 pb-10">
      {/* =================================================== 1. Daylight Hero */}
      <section className="pt-6 sm:pt-10">
        <div className="mx-auto max-w-3xl text-center">
          <div className="animate-rise inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-semibold text-foreground shadow-xs">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-70" />
              <span className="relative inline-flex size-2 rounded-full bg-accent" />
            </span>
            Sonevo · Luyện nghe nói tự nhiên dành riêng cho người Việt
          </div>

          <h1 className="animate-rise mt-6 font-display text-[2.55rem] font-extrabold leading-[1.05] tracking-[-0.035em] text-foreground sm:text-6xl lg:text-[4.15rem]">
            Nói tiếng Anh <span className="text-gradient">tự nhiên</span>.
            <br />
            Không còn dịch từng chữ.
          </h1>

          <p className="animate-rise mx-auto mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Hệ thống <b className="text-foreground">{lessons} bài học</b> chuẩn 6 chặng giúp người
            Việt nghe ra nối âm, xóa bỏ lỗi Vietlish và luyện phản xạ nói trực tiếp cùng trợ lý AI
            Sona chỉ 10 phút mỗi ngày.
          </p>

          <div className="animate-rise mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button size="xl" asChild className="shadow-pop">
              <Link to="/auth" search={{ mode: "signup" }}>
                Bắt đầu học miễn phí <ArrowRight />
              </Link>
            </Button>
            <Button size="xl" variant="outline" asChild>
              <Link to="/learn">
                <Play className="size-4 fill-current" /> Khám phá {live.length} lộ trình
              </Link>
            </Button>
          </div>

          <dl className="mx-auto mt-10 grid max-w-2xl grid-cols-2 gap-y-4 border-y border-border/80 py-5 sm:grid-cols-4 sm:divide-x sm:divide-border/80">
            {[
              { value: `${live.length}`, label: "Lộ trình bài bản" },
              { value: `${lessons}`, label: "Bài học 6 chặng" },
              { value: "3.000", label: "Từ vựng + Collocation" },
              { value: "20", label: "Ngữ pháp ứng dụng" },
            ].map((stat) => (
              <div key={stat.label} className="px-3">
                <dt className="sr-only">{stat.label}</dt>
                <dd className="font-display text-2xl font-extrabold text-foreground sm:text-[1.7rem]">
                  {stat.value}
                </dd>
                <dd className="mt-0.5 text-xs font-medium text-muted-foreground">{stat.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Interactive Live Studio Preview */}
        <div className="mt-12">
          <InteractiveStudioDemo />
        </div>
      </section>

      {/* =================================================== 2. Track Explorer */}
      <section>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-primary">
              01 / Hệ thống lộ trình
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold leading-tight sm:text-4xl">
              Một lộ trình liền mạch từ gỡ gốc đến thực chiến công việc
            </h2>
            <p className="mt-2.5 text-muted-foreground">
              Chọn đúng điểm xuất phát của bạn — không phải học lan man từ đầu nếu đã có nền tảng.
            </p>
          </div>

          {/* Filter pills */}
          <div
            role="tablist"
            aria-label="Lọc lộ trình học"
            className="inline-flex max-w-full shrink-0 flex-nowrap gap-1 overflow-x-auto rounded-full border border-border bg-card p-1 shadow-xs"
          >
            {(
              [
                { id: "all", label: `Tất cả (${live.length})` },
                { id: "foundation", label: "Gỡ gốc & Nền tảng" },
                { id: "ielts", label: "IELTS B1+" },
                { id: "domain", label: "Chuyên ngành" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={filter === tab.id}
                onClick={() => setFilter(tab.id)}
                className={cn(
                  "whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all sm:text-sm",
                  filter === tab.id
                    ? "bg-[#111116] text-white shadow-xs dark:bg-primary"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Visual Roadmap Progression Bar */}
        <div className="mt-8 grid gap-3 rounded-2xl border border-border bg-card/70 p-4 sm:grid-cols-3">
          {[
            {
              step: "A0 → A1",
              title: "Gỡ gốc Phát âm",
              desc: "Âm cuối, nối âm, trọng âm câu & ngữ điệu",
              dot: "bg-[#ff5a36]",
            },
            {
              step: "A1 → A2+",
              title: "Giao tiếp Cốt lõi",
              desc: "24 tình huống đời sống, ăn uống, mua sắm & kể chuyện",
              dot: "bg-primary",
            },
            {
              step: "B1 → B2",
              title: "IELTS & Chuyên ngành",
              desc: "Phá trần trung cấp, Công sở, IT, Ngân hàng & Du lịch",
              dot: "bg-[#7c3aed]",
            },
          ].map((lvl) => (
            <div key={lvl.step} className="flex items-start gap-3 rounded-xl px-2 py-1">
              <span className={cn("mt-1.5 size-2.5 shrink-0 rounded-full", lvl.dot)} />
              <div>
                <p className="font-mono text-[11px] font-bold text-muted-foreground">{lvl.step}</p>
                <p className="text-sm font-bold text-foreground">{lvl.title}</p>
                <p className="text-xs text-muted-foreground">{lvl.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Track Cards Grid */}
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredTracks.map((t) => (
            <LandingTrackCard key={t.id} track={t} />
          ))}
        </div>

        {soon.length > 0 && filter === "all" && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-border px-5 py-3.5 text-sm">
            <span className="font-semibold text-muted-foreground">Đang phát triển thêm:</span>
            <div className="flex flex-wrap gap-2">
              {soon.map((t) => (
                <span
                  key={t.id}
                  className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-foreground"
                >
                  <TrackIcon track={t} size="xs" /> {t.title}
                </span>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* =================================================== 3. 6-Stage Method Interactive */}
      <section>
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-primary">
            02 / Phương pháp 5P-V
          </p>
          <h2 className="mt-2 font-display text-3xl font-extrabold leading-tight sm:text-4xl">
            6 chặng học giải quyết tận gốc 4 điểm nghẽn của người Việt
          </h2>
          <p className="mt-2.5 text-muted-foreground">
            Chọn từng chặng bên dưới để xem cách một bài học 10 phút biến kiến thức thụ động thành
            phản xạ mở miệng nói được ngay.
          </p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[0.95fr_1.15fr] lg:items-start">
          <div className="grid gap-1.5" role="tablist" aria-label="6 chặng học Sonevo">
            {STAGES_6.map((s, idx) => {
              const active = idx === activeStage;
              return (
                <button
                  key={s.num}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveStage(idx)}
                  className={cn(
                    "flex items-center gap-4 rounded-2xl border px-4 py-3.5 text-left transition-all",
                    active
                      ? "border-primary/40 bg-card shadow-card"
                      : "border-transparent bg-transparent hover:bg-card/60",
                  )}
                >
                  <span
                    className={cn(
                      "inline-flex size-9 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-bold transition-colors",
                      active
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-muted-foreground",
                    )}
                  >
                    {s.num}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold text-foreground">{s.short}</span>
                    <span className="block truncate text-xs text-muted-foreground">{s.title}</span>
                  </span>
                  <ArrowRight
                    className={cn(
                      "size-4 shrink-0 transition-transform",
                      active ? "translate-x-0.5 text-primary" : "text-muted-foreground/40",
                    )}
                  />
                </button>
              );
            })}
          </div>

          {/* Right Blueprint Card */}
          <div
            key={stage.num}
            className="animate-pop rounded-3xl border border-border bg-card p-6 shadow-pop sm:p-8"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-primary-soft px-3 py-1 font-mono text-xs font-bold text-primary">
                Chặng {stage.num} · {stage.sampleTag}
              </span>
              <span className="text-xs font-medium text-muted-foreground">~2 phút / chặng</span>
            </div>

            <h3 className="mt-5 font-display text-2xl font-extrabold text-foreground">
              {stage.title}
            </h3>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-destructive/15 bg-destructive-soft/60 p-4">
                <p className="text-xs font-bold text-destructive">Điểm nghẽn phổ biến</p>
                <p className="mt-1.5 text-sm leading-relaxed text-foreground/90">{stage.problem}</p>
              </div>
              <div className="rounded-2xl border border-success/20 bg-success-soft/70 p-4">
                <p className="text-xs font-bold text-success">Cách Sonevo giải quyết</p>
                <p className="mt-1.5 text-sm leading-relaxed text-foreground/90">
                  {stage.solution}
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-border bg-background p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Mô phỏng thực tế trong bài
              </p>
              <p className="mt-2 font-display text-base font-bold text-foreground">
                {stage.sampleMain}
              </p>
              <p className="mt-1 font-mono text-xs text-muted-foreground">{stage.sampleSub}</p>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================== 4. Sona AI Obsidian Contrast */}
      <section className="bg-mesh relative overflow-hidden rounded-[32px] px-6 py-12 text-white shadow-pop ring-1 ring-white/10 sm:px-12 sm:py-16">
        <div className="bg-dots absolute inset-0 opacity-30" aria-hidden />
        <div className="relative grid items-center gap-10 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 font-mono text-xs font-semibold text-white/90 ring-1 ring-white/15">
              <Sparkles className="size-3.5 text-accent" /> Trợ lý luyện nói AI Sona
            </span>
            <h2 className="mt-4 font-display text-3xl font-extrabold leading-tight sm:text-4xl">
              Bạn luyện nói biết sửa đúng 1 lỗi quan trọng nhất — để bạn tự tin nói tiếp.
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/75 sm:text-base">
              Khác với chatbot liệt kê hàng chục lỗi gây nản, Sona áp dụng kỹ thuật Recasting của
              giáo viên IELTS: phản hồi tự nhiên trước, chỉnh 1 điểm Vietlish tinh tế nhất và nâng
              cấp câu lên +1 Band.
            </p>

            <ul className="mt-7 space-y-4">
              {[
                {
                  icon: Theater,
                  t: "Nhiệm vụ thực chiến 60 giây cuối bài",
                  d: "Nhập vai đúng bối cảnh vừa học với 3 tiêu chí Can-do rõ ràng.",
                },
                {
                  icon: PenLine,
                  t: "Sửa câu Vietlish theo sắc thái giao tiếp",
                  d: "Phân biệt rõ cách nói thân mật với bạn bè và lịch sự nơi công sở.",
                },
                {
                  icon: GraduationCap,
                  t: "Huấn luyện IELTS Speaking theo khung A.R.E.A",
                  d: "Gợi ý mở rộng ý (Answer → Reason → Example → Alternative) kèm từ vựng tự nhiên.",
                },
              ].map((item) => (
                <li key={item.t} className="flex items-start gap-3.5">
                  <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-accent ring-1 ring-white/12">
                    <item.icon className="size-4" />
                  </span>
                  <div>
                    <p className="font-bold text-white">{item.t}</p>
                    <p className="text-sm text-white/70">{item.d}</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap gap-3">
              <Button
                size="xl"
                variant="hero"
                onClick={() => openTutor({ mode: "roleplay" })}
              >
                <Sparkles className="size-4 text-primary" /> Thử nói chuyện với Sona
              </Button>
            </div>
          </div>

          <TutorDemo />
        </div>
      </section>

      {/* =================================================== 5. Knowledge Ecosystem Grid */}
      <section>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-primary">
              03 / Hệ sinh thái bổ trợ
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold">
              Mọi công cụ tự học trong một không gian duy nhất
            </h2>
          </div>
          <Link
            to="/learn"
            className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
          >
            Xem toàn bộ chương trình <ArrowUpRight className="size-4" />
          </Link>
        </div>

        <div className="mt-7 grid overflow-hidden rounded-3xl border border-border bg-card shadow-card sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              to: "/lesson" as const,
              icon: Layers,
              badge: "3.000 từ · A1–B2",
              title: "Từ vựng kèm Collocation",
              text: "Ưu tiên từ dùng ngay ngoài đời, kèm IPA, cụm từ đi kèm và cảnh báo lỗi Vietlish.",
              sample: "tight schedule · feedback (không -s)",
            },
            {
              to: "/grammar" as const,
              icon: BookOpenText,
              badge: "20 chủ điểm",
              title: "Ngữ pháp ứng dụng",
              text: "Tập trung mạo từ a/an/the, câu hỏi, hedging lịch sự và phrasal verbs giao tiếp.",
              sample: "Would you mind if… · look into",
            },
            {
              to: "/dictionary" as const,
              icon: Search,
              badge: "Tra nhanh tức thì",
              title: "Từ điển Anh – Việt IPA",
              text: "Tra cứu 3.000 từ cốt lõi kèm phát âm chuẩn, ví dụ thực tế và ghi chú lỗi sai.",
              sample: "receipt /rɪˈsiːt/ (âm p câm)",
            },
            {
              to: "/practice" as const,
              icon: Dumbbell,
              badge: "Tự do 5 phút",
              title: "Phòng luyện phản xạ",
              text: "Mini-game nối cặp, gõ từ, sắp xếp câu và flashcard ôn tập nhanh mỗi ngày.",
              sample: "Flashcards · Quiz · Sắp xếp câu",
            },
          ].map((tool, i) => (
            <Link
              key={tool.title}
              to={tool.to}
              className={cn(
                "group flex flex-col justify-between p-6 transition-colors hover:bg-secondary/50",
                i > 0 && "border-t border-border sm:border-t-0",
                i % 2 === 1 && "sm:border-l sm:border-border",
                i >= 2 && "sm:border-t sm:border-border lg:border-t-0",
                i > 0 && "lg:border-l lg:border-border",
              )}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <tool.icon className="size-5" />
                  </span>
                  <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
                </div>
                <p className="mt-4 font-mono text-[11px] font-semibold text-primary">
                  {tool.badge}
                </p>
                <h3 className="mt-1 font-display text-lg font-extrabold text-foreground">
                  {tool.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{tool.text}</p>
              </div>
              <p className="mt-5 rounded-lg bg-muted/80 px-2.5 py-1.5 font-mono text-[11px] text-muted-foreground">
                {tool.sample}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* =================================================== 6. Clean Editorial FAQ */}
      <section className="grid gap-10 lg:grid-cols-[0.9fr_1.5fr]">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-primary">
            04 / Giải đáp
          </p>
          <h2 className="mt-2 font-display text-3xl font-extrabold">Câu hỏi thường gặp</h2>
          <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
            Cần gợi ý lộ trình theo mục tiêu riêng (IELTS, phỏng vấn IT, du lịch)? Bạn có thể mở
            trợ lý AI Sona ở góc phải bất kỳ lúc nào.
          </p>
        </div>
        <Accordion type="single" collapsible className="divide-y divide-border border-y border-border">
          {FAQ.map((f, i) => (
            <AccordionItem key={f.q} value={`q${i}`} className="border-none py-1">
              <AccordionTrigger className="py-4 text-left text-base font-bold text-foreground hover:no-underline">
                {f.q}
              </AccordionTrigger>
              <AccordionContent className="pb-4 text-sm leading-relaxed text-muted-foreground">
                {f.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      {/* =================================================== 7. Crisp Closing CTA */}
      <section className="relative overflow-hidden rounded-[32px] border border-border bg-card p-8 text-center shadow-pop sm:p-14">
        <div
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-[#818cf8] to-accent"
          aria-hidden
        />
        <LogoMark className="mx-auto size-12" />
        <h2 className="mx-auto mt-5 max-w-xl font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          Sẵn sàng nói câu tiếng Anh chuẩn bản xứ đầu tiên hôm nay?
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
          Tạo tài khoản miễn phí, làm bài chẩn đoán 2 phút và bắt đầu bài học đầu tiên ngay lập tức.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Button size="xl" asChild>
            <Link to="/auth" search={{ mode: "signup" }}>
              Tạo tài khoản miễn phí <ArrowRight />
            </Link>
          </Button>
          <Button size="xl" variant="outline" asChild>
            <Link to="/learn">Xem thử bài học</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------ Interactive Hero Studio */

type DemoTab = "ipa" | "vietlish" | "speak" | "sona";

const VIET_QUIZ = [
  {
    vi: "Cho tôi một ly latte đá ít đường nhé (lịch sự ở quán)",
    options: [
      { text: "Give me one iced latte, less sugar.", ok: false },
      { text: "Could I get an iced latte with less sugar, please?", ok: true },
    ],
    why: "“Give me…” dịch thẳng từ tiếng Việt, nghe như ra lệnh với nhân viên. Dùng “Could I get…” hoặc “I’d like…” sẽ tự nhiên và lịch sự chuẩn bản xứ.",
  },
  {
    vi: "Mình hoàn toàn đồng ý với ý kiến của bạn",
    options: [
      { text: "I am very agree with your idea.", ok: false },
      { text: "I totally agree with you.", ok: true },
    ],
    why: "“Agree” là động từ nên không đi sau “am” và không dùng “very agree”. Collocation chuẩn là “totally agree” hoặc “completely agree”.",
  },
] as const;

function InteractiveStudioDemo() {
  const [tab, setTab] = useState<DemoTab>("ipa");
  const [quizIdx, setQuizIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [slowPlayed, setSlowPlayed] = useState(false);

  const quiz = VIET_QUIZ[quizIdx]!;

  return (
    <div className="mx-auto max-w-4xl overflow-hidden rounded-[28px] border border-border bg-card shadow-pop">
      {/* Studio Chrome Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-secondary/45 px-5 py-3">
        <div className="flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-border" />
          <span className="size-2.5 rounded-full bg-border" />
          <span className="size-2.5 rounded-full bg-border" />
          <span className="ml-2 rounded-md bg-card px-2.5 py-0.5 font-mono text-[11px] font-medium text-muted-foreground ring-1 ring-border">
            sonevo.app/studio
          </span>
        </div>

        {/* Interactive Mode Switcher */}
        <div
          role="tablist"
          aria-label="Trải nghiệm tính năng Sonevo"
          className="flex flex-wrap gap-1"
        >
          {(
            [
              { id: "ipa", label: "Nghe & IPA", icon: Volume2 },
              { id: "vietlish", label: "Thử bẫy Vietlish", icon: AlertTriangle },
              { id: "speak", label: "Chấm phát âm", icon: Mic },
              { id: "sona", label: "AI Sona", icon: Sparkles },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all",
                  active
                    ? "bg-[#111116] text-white shadow-xs dark:bg-primary"
                    : "text-muted-foreground hover:bg-card hover:text-foreground",
                )}
              >
                <Icon className="size-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Studio Interactive Canvas */}
      <div role="tabpanel" className="p-6 sm:p-8">
        {tab === "ipa" && (
          <div className="animate-pop grid gap-6 md:grid-cols-[1.25fr_0.95fr] md:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <LevelPill level="A1" />
                <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                  Sắc thái: Lịch sự
                </span>
                <span className="text-xs text-muted-foreground">Bài: Gọi đồ ở quán cà phê</span>
              </div>
              <p className="mt-4 font-display text-2xl font-extrabold leading-snug text-foreground sm:text-3xl">
                Could I get an iced latte with less sugar, please?
              </p>
              <p className="mt-2 font-mono text-sm text-primary">
                /kʊd aɪ ɡet ən aɪst ˈlɑːteɪ wɪð les ˈʃʊɡər pliːz/
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                Cho tôi một ly latte đá ít đường nhé.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <Button
                  size="lg"
                  onClick={() => {
                    setSlowPlayed(false);
                    speak("Could I get an iced latte with less sugar, please?", 0.95);
                  }}
                >
                  <Volume2 className="size-4" /> Nghe 1.0x tự nhiên
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => {
                    setSlowPlayed(true);
                    speak("Could I get an iced latte with less sugar, please?", 0.6);
                  }}
                >
                  🐢 Nghe chậm 0.6x
                </Button>
              </div>
              {slowPlayed && (
                <p className="mt-2.5 text-xs font-medium text-primary">
                  Đang phát chậm 0.6x để bạn nghe rõ âm cuối /t/ ở “iced” và /z/ ở “please”.
                </p>
              )}
            </div>

            <div className="space-y-3 rounded-2xl border border-border bg-background p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Phân tích phát âm cho người Việt
              </p>
              <div className="rounded-xl bg-card p-3 ring-1 ring-border">
                <p className="text-xs font-bold text-primary">Nối âm tự nhiên</p>
                <p className="mt-1 font-mono text-xs text-foreground">
                  Could_I → /kʊd-aɪ/ · get_an → /ɡed-ən/
                </p>
              </div>
              <div className="rounded-xl bg-card p-3 ring-1 ring-border">
                <p className="text-xs font-bold text-accent">Khung thay thế linh hoạt</p>
                <p className="mt-1 text-xs text-foreground">
                  Could I get <b className="text-primary">[món đồ]</b> with{" "}
                  <b className="text-primary">[tùy chọn]</b>, please?
                </p>
              </div>
              <p className="text-[11px] text-muted-foreground">
                💡 Bấm nút nghe ở bên trái để nghe trực tiếp giọng đọc thật ngay trên trình duyệt.
              </p>
            </div>
          </div>
        )}

        {tab === "vietlish" && (
          <div className="animate-pop mx-auto max-w-2xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-destructive-soft px-3 py-1 text-xs font-bold text-destructive">
                <AlertTriangle className="size-3.5" /> Thử nhanh bẫy Vietlish ({quizIdx + 1}/
                {VIET_QUIZ.length})
              </span>
              <button
                type="button"
                onClick={() => {
                  setQuizIdx((i) => (i + 1) % VIET_QUIZ.length);
                  setPicked(null);
                }}
                className="text-xs font-semibold text-primary hover:underline"
              >
                Đổi câu khác →
              </button>
            </div>

            <p className="mt-4 font-display text-xl font-extrabold text-foreground sm:text-2xl">
              “{quiz.vi}”
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Chọn cách nói tự nhiên mà người bản xứ thực sự dùng:
            </p>

            <div className="mt-4 grid gap-2.5">
              {quiz.options.map((opt, idx) => {
                const chosen = picked === idx;
                const reveal = picked !== null;
                return (
                  <button
                    key={opt.text}
                    type="button"
                    onClick={() => {
                      setPicked(idx);
                      if (opt.ok) speak(opt.text, 0.95);
                    }}
                    className={cn(
                      "flex items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left text-sm font-semibold transition-all sm:text-base",
                      !reveal && "border-border bg-background hover:border-primary/50 hover:bg-primary-soft/50",
                      reveal && opt.ok && "border-success bg-success-soft text-foreground",
                      reveal && !opt.ok && chosen && "border-destructive bg-destructive-soft text-foreground",
                      reveal && !opt.ok && !chosen && "border-border bg-background opacity-55",
                    )}
                  >
                    <span>{opt.text}</span>
                    {reveal && opt.ok && <Check className="size-5 shrink-0 text-success" />}
                  </button>
                );
              })}
            </div>

            {picked !== null && (
              <div className="animate-pop mt-4 rounded-2xl border border-border bg-background p-4 text-sm">
                <p className="font-bold text-foreground">
                  {quiz.options[picked]?.ok
                    ? "🎉 Chính xác! Bạn đã tránh được lỗi Vietlish rất hay gặp."
                    : "⚠️ Đây là bẫy dịch thẳng rất phổ biến của người Việt:"}
                </p>
                <p className="mt-1 leading-relaxed text-muted-foreground">{quiz.why}</p>
              </div>
            )}
          </div>
        )}

        {tab === "speak" && (
          <div className="animate-pop grid gap-6 md:grid-cols-[1.15fr_0.95fr] md:items-center">
            <div className="rounded-2xl border border-border bg-background p-5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-success">
                  <Mic className="size-3.5" /> Đối chiếu từng từ · Khớp 86%
                </span>
                <span className="font-mono text-xs text-muted-foreground">IELTS Pronunciation</span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {[
                  { w: "I've", ok: true },
                  { w: "worked", ok: false },
                  { w: "in", ok: true },
                  { w: "marketing", ok: true },
                  { w: "for", ok: true },
                  { w: "three", ok: true },
                  { w: "years.", ok: true },
                ].map((tok) => (
                  <span
                    key={tok.w}
                    className={cn(
                      "rounded-xl px-3 py-1.5 font-display text-lg font-bold",
                      tok.ok
                        ? "bg-success-soft text-success"
                        : "bg-destructive-soft text-destructive underline decoration-wavy",
                    )}
                  >
                    {tok.w}
                  </span>
                ))}
              </div>
              <p className="mt-4 rounded-xl bg-card p-3 text-xs leading-relaxed text-muted-foreground ring-1 ring-border">
                <b className="text-foreground">Gợi ý sửa nhanh:</b> Từ{" "}
                <b className="text-destructive">worked</b> kết thúc bằng âm /t/ (/wɜːrkt/), không đọc
                là “uốc-kịt”. Thử giữ ngắn gọn một nhịp và bật nhẹ âm /t/ cuối!
              </p>
            </div>
            <div>
              <h3 className="font-display text-xl font-extrabold text-foreground">
                Thấy rõ từng từ bị nuốt âm ngay sau khi đọc
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Thuật toán căn chỉnh câu giữ đúng trật tự từ và công bằng với dạng nói tắt tự nhiên
                (I’ve, don’t, can’t). Đạt từ 70% để vượt bài, hoặc luyện lại ngay cho tròn âm.
              </p>
              <Button size="lg" className="mt-5" asChild>
                <Link to="/learn/$trackId" params={{ trackId: "pronunciation" }}>
                  Xem lộ trình Gỡ gốc Phát âm <ArrowRight />
                </Link>
              </Button>
            </div>
          </div>
        )}

        {tab === "sona" && (
          <div className="animate-pop grid gap-6 md:grid-cols-[1.15fr_0.95fr] md:items-center">
            <div className="space-y-3 rounded-2xl border border-border bg-background p-4 text-sm">
              <div className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-3.5 py-2 text-primary-foreground">
                  In my free time, I very like reading books because it help me relax.
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <SonaAvatar className="size-8" />
                <div className="flex-1 space-y-2 rounded-2xl rounded-tl-sm bg-card p-3.5 ring-1 ring-border">
                  <p className="font-medium text-foreground">
                    Nice! Reading is such a great way to unwind.
                  </p>
                  <div className="rounded-xl bg-accent-soft px-3 py-2 text-xs text-foreground">
                    <b className="text-accent">💡 Quy tắc 1 lỗi:</b> Thay{" "}
                    <span className="line-through opacity-75">very like</span> bằng{" "}
                    <b>“I really enjoy reading”</b> để nghe tự nhiên chuẩn Band 7.0+.
                  </div>
                  <p className="text-xs font-semibold text-primary">
                    → What kind of books do you usually read?
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-display text-xl font-extrabold text-foreground">
                Luyện hội thoại tự do &amp; IELTS Speaking 24/7
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Sona sửa đúng 1 lỗi quan trọng nhất mỗi lượt rồi đặt câu hỏi tiếp nối để cuộc hội
                thoại trôi chảy như nói chuyện với gia sư thật.
              </p>
              <Button
                size="lg"
                className="mt-5"
                onClick={() => openTutor({ mode: "ielts" })}
              >
                <Sparkles className="size-4" /> Mở Sona ngay
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function LandingTrackCard({ track }: { track: Track }) {
  const tone = toneOf(track.id);
  const count = trackLessons(track).length;
  return (
    <Link
      to="/learn/$trackId"
      params={{ trackId: track.id }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-pop"
    >
      <div className={cn("absolute inset-x-0 top-0 h-1 opacity-80", tone.bg)} aria-hidden />
      <div className="flex items-start justify-between gap-3">
        <TrackIcon track={track} size="md" />
        <LevelPill level={track.levels} />
      </div>
      <h3 className="mt-4 font-display text-lg font-extrabold text-foreground group-hover:text-primary">
        {track.title}
      </h3>
      <p className="mt-0.5 text-xs font-semibold text-muted-foreground">{track.subtitle}</p>
      <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted-foreground">{track.desc}</p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {track.units.slice(0, 3).map((u) => (
          <span
            key={u.id}
            className="rounded-md bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
          >
            {u.title}
          </span>
        ))}
        {track.units.length > 3 && (
          <span className="rounded-md bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
            +{track.units.length - 3}
          </span>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-border/70 pt-3.5 text-xs font-semibold text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <Clock className="size-3.5" /> {count} bài · {track.units.length} chủ đề
        </span>
        <span className="inline-flex items-center gap-1 text-primary">
          Xem chi tiết
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}

/** Crisp dark role-play preview for the AI tutor section. */
function TutorDemo() {
  return (
    <div className="relative mx-auto w-full max-w-md">
      <div className="overflow-hidden rounded-3xl border border-white/12 bg-[#16161f] text-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-white/10 px-5 py-3.5">
          <SonaAvatar className="size-9" pulse />
          <div>
            <p className="text-sm font-bold">Sona · Thực chiến 60 giây</p>
            <p className="text-[11px] text-white/60">🎭 Phỏng vấn xin việc · IT / Văn phòng</p>
          </div>
        </div>
        <div className="space-y-3 p-5 text-sm">
          <div className="flex items-start gap-2.5">
            <SonaAvatar className="size-7" />
            <div className="rounded-2xl rounded-tl-sm bg-white/8 px-3.5 py-2.5 text-white/90">
              <p className="text-xs text-white/60">Nhà tuyển dụng</p>
              <p className="mt-0.5 font-semibold text-white">
                So, tell me a little about your background.
              </p>
            </div>
          </div>
          <div className="flex justify-end">
            <div className="rounded-2xl rounded-br-sm bg-primary px-3.5 py-2.5 text-white">
              I am work as a developer since 2 years.
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <SonaAvatar className="size-7" />
            <div className="rounded-2xl rounded-tl-sm bg-white/8 px-3.5 py-2.5">
              <p className="rounded-xl bg-accent/15 px-2.5 py-2 text-xs text-white/95 ring-1 ring-accent/30">
                <b className="text-accent">💡 1 điểm cần chỉnh:</b> Nói{" "}
                <b>“I’ve worked as a developer for 2 years”</b> (dùng <b>for</b> cho khoảng thời
                gian).
              </p>
              <p className="mt-2 font-semibold text-white">
                Great! What kind of projects have you built recently?
              </p>
            </div>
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
  const [phraseOffset, setPhraseOffset] = useState(0);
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
  const doneLessonToday = todaySessions.some((s) => s.mode === "conversation");
  const doneReviewToday = todaySessions.some(
    (s) => s.mode === "review" || s.mode === "lesson" || s.mode === "flashcards",
  );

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

  const launchNextMission = () => {
    const l = prog.next;
    if (l?.aiMission) {
      openTutor({
        mode: "mission",
        mission: {
          lessonTitle: l.titleVi,
          scenario: l.aiMission.scenario,
          checklist: l.aiMission.checklist,
          phrases: l.phrases.map((x) => x.en),
          openingEn: l.aiMission.openingEn,
          openingVi: l.aiMission.openingVi,
        },
      });
    } else if (l) {
      openTutor({ mode: "roleplay", prompt: l.titleVi });
    } else {
      openTutor({ mode: "ielts" });
    }
  };

  return (
    <div className="space-y-7">
      <Onboarding
        open={!prefs.onboarded && !onboardingClosed && !profile.isLoading}
        prefs={prefs}
        onDone={() => setOnboardingClosed(true)}
      />

      {/* ------------------------------------------------ Workspace Header */}
      <header className="flex flex-col gap-5 border-b border-border pb-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {greeting()}
          </p>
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
              <span className="font-mono text-muted-foreground">
                {p ? `${p.xp}/${lvTo}` : ""}
              </span>
            </div>
            {accuracy !== null && (
              <span className="text-muted-foreground">
                · Độ chính xác <b className="text-foreground">{accuracy}%</b>
              </span>
            )}
          </div>
        </div>

        {/* Crisp Daylight Telemetry Pills */}
        <div className="flex flex-wrap items-center gap-2.5">
          <MetricPill
            icon={<Flame className="size-4 text-streak" />}
            value={`${streak}`}
            label="ngày liên tiếp"
          />
          <MetricPill
            icon={<CheckCircle2 className="size-4 text-success" />}
            value={`${phrasesLearned}`}
            label="mẫu câu nhớ"
          />
          <div className="flex items-center gap-3 rounded-2xl border border-border bg-card px-3.5 py-2.5 shadow-xs">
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

      {/* ------------------------------------------------ Primary Focus Bento */}
      <section className="grid gap-5 lg:grid-cols-12">
        {/* Main Active Lesson Studio Card */}
        <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-card sm:p-7 lg:col-span-7">
          <div className={cn("absolute inset-x-0 top-0 h-1", tone.bg)} aria-hidden />
          <div>
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <TrackIcon track={track} size="sm" />
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Lộ trình chính
                  </p>
                  <p className="truncate font-display text-sm font-extrabold text-foreground">
                    {track.title}
                  </p>
                </div>
              </div>
              <Link
                to="/learn"
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border px-3 py-1 text-xs font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <Settings2 className="size-3.5" /> Đổi
              </Link>
            </div>

            {prog.next ? (
              <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-bold text-primary">
                      Bài {prog.done + 1}/{prog.total}
                    </span>
                    <LevelPill level={prog.next.level} />
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="size-3.5" /> ~{prog.next.minutes} phút
                    </span>
                  </div>
                  <h2 className="mt-3 font-display text-2xl font-extrabold text-foreground">
                    {prog.next.titleVi}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">{prog.next.goal}</p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <Button size="xl" asChild>
                    <Link to="/talk/$lessonId" params={{ lessonId: prog.next.id }}>
                      <Play className="size-4 fill-current" />{" "}
                      {prog.done ? "Học tiếp" : "Bắt đầu học"}
                    </Link>
                  </Button>
                  <Button
                    size="xl"
                    variant="outline"
                    className="border-[#09122D]/20 bg-[#09122D] text-white hover:bg-[#122048] hover:text-white dark:border-[#A3E635]/35"
                    onClick={() =>
                      prog.next?.aiMission
                        ? openVoiceCall({
                            title: prog.next.titleVi,
                            scenario: prog.next.aiMission.scenario,
                            openingEn: prog.next.aiMission.openingEn,
                            openingVi: prog.next.aiMission.openingVi,
                            level: prog.next.level,
                            autoStart: true,
                          })
                        : openVoiceCall({ scenarioId: "free-talk", autoStart: true })
                    }
                  >
                    <Mic className="size-4 text-[#A3E635]" /> Nói 2 phút
                  </Button>
                </div>
              </div>
            ) : (
              <div className="mt-6 rounded-2xl bg-success-soft p-4 text-sm font-semibold text-success">
                🎉 Bạn đã hoàn thành lộ trình này. Hãy chọn một lộ trình IELTS hoặc chuyên ngành
                tiếp theo!
              </div>
            )}
          </div>

          <div className="mt-6 flex items-center gap-3 border-t border-border/70 pt-4">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
              <div
                className={cn("h-full rounded-full transition-all", tone.bg)}
                style={{ width: `${prog.pct}%` }}
              />
            </div>
            <span className="font-mono text-xs font-semibold text-muted-foreground">
              {prog.done}/{prog.total} bài · {prog.stars}★
            </span>
          </div>
        </div>

        {/* Personalized Today's 10-Minute Study Plan */}
        <div className="flex flex-col justify-between rounded-3xl border border-border bg-card p-6 shadow-card lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
                <Target className="size-3.5" /> Kế hoạch 10 phút hôm nay
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Hoàn thành 3 bước ngắn để giữ phản xạ tự nhiên mỗi ngày
              </p>
            </div>
            <span className="rounded-full bg-secondary px-2.5 py-1 font-mono text-xs font-bold text-foreground">
              {(doneReviewToday || (duePhrases === 0 && learner.due === 0) ? 1 : 0) +
                (doneLessonToday ? 1 : 0)}
              /3
            </span>
          </div>

          <div className="mt-4 space-y-2">
            {/* Step 1: SRS Review or Vocab */}
            <Link
              to={duePhrases > 0 ? "/review" : "/lesson"}
              className={cn(
                "group flex items-center gap-3 rounded-2xl border p-3 transition-all",
                duePhrases > 0
                  ? "border-accent/40 bg-accent-soft/65 hover:border-accent"
                  : doneReviewToday
                    ? "border-success/30 bg-success-soft/45"
                    : "border-border bg-background hover:border-primary/40",
              )}
            >
              <span
                className={cn(
                  "inline-flex size-8 shrink-0 items-center justify-center rounded-xl",
                  duePhrases > 0
                    ? "bg-accent text-white"
                    : doneReviewToday
                      ? "bg-success text-white"
                      : "bg-primary-soft text-primary",
                )}
              >
                {doneReviewToday && duePhrases === 0 ? (
                  <Check className="size-4" />
                ) : (
                  <CalendarClock className="size-4" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-foreground">
                  {duePhrases > 0
                    ? `Ôn ${duePhrases} mẫu câu đến hạn SRS`
                    : learner.due > 0
                      ? `Ôn ${learner.due} từ vựng chờ nhắc lại`
                      : "Học 10 từ vựng cốt lõi mới"}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {duePhrases > 0
                    ? "Khóa trí nhớ dài hạn · ~2 phút"
                    : nextBatch
                      ? batchLabel(nextBatch)
                      : "Củng cố vốn từ theo ngữ cảnh"}
                </p>
              </div>
              <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
            </Link>

            {/* Step 2: Next Conversation Lesson */}
            {prog.next ? (
              <Link
                to="/talk/$lessonId"
                params={{ lessonId: prog.next.id }}
                className={cn(
                  "group flex items-center gap-3 rounded-2xl border p-3 transition-all",
                  doneLessonToday
                    ? "border-success/30 bg-success-soft/45"
                    : "border-border bg-background hover:border-primary/40",
                )}
              >
                <span
                  className={cn(
                    "inline-flex size-8 shrink-0 items-center justify-center rounded-xl",
                    doneLessonToday ? "bg-success text-white" : "bg-primary-soft text-primary",
                  )}
                >
                  {doneLessonToday ? (
                    <Check className="size-4" />
                  ) : (
                    <Play className="size-3.5 fill-current" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-foreground">
                    {doneLessonToday ? "Đã xong 1 bài hôm nay!" : `Học: ${prog.next.titleVi}`}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    Nghe không chữ → IPA → Đọc đuổi · ~{prog.next.minutes} phút
                  </p>
                </div>
                <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
              </Link>
            ) : (
              <Link
                to="/learn"
                className="group flex items-center gap-3 rounded-2xl border border-border bg-background p-3 transition-all hover:border-primary/40"
              >
                <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  <Play className="size-3.5 fill-current" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-foreground">
                    Chọn lộ trình nâng cao tiếp theo
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    IELTS Speaking, Công sở, IT, Ngân hàng…
                  </p>
                </div>
                <ArrowRight className="size-4 shrink-0 text-muted-foreground group-hover:text-primary" />
              </Link>
            )}

            {/* Step 3: Live Voice Call with Sona */}
            <button
              type="button"
              onClick={() =>
                prog.next?.aiMission
                  ? openVoiceCall({
                      title: prog.next.titleVi,
                      scenario: prog.next.aiMission.scenario,
                      openingEn: prog.next.aiMission.openingEn,
                      openingVi: prog.next.aiMission.openingVi,
                      level: prog.next.level,
                      autoStart: true,
                    })
                  : openVoiceCall()
              }
              className="group flex w-full items-center gap-3 rounded-2xl border border-border bg-background p-3 text-left transition-all hover:border-primary/40"
            >
              <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#09122D] text-[#A3E635]">
                <Mic className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-foreground">
                  Gọi thoại trực tiếp cùng AI Sona
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {prog.next ? `Bật mic nói: ${prog.next.titleVi}` : "Trò chuyện hai chiều bằng giọng nói"}
                </p>
              </div>
              <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
            </button>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ 30-Second Audio Warmup & Anti-Vietlish Coach */}
      {warmup && (
        <section className="rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-bold text-primary">
                <Volume2 className="size-3.5" /> Khởi động 30 giây hôm nay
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

          <div className="mt-4 grid gap-4 lg:grid-cols-[1.2fr_1fr] lg:items-center">
            <div>
              <p className="font-display text-xl font-extrabold leading-snug text-foreground sm:text-2xl">
                {warmup.phrase.en}
              </p>
              {warmup.phrase.ipa && (
                <p className="mt-1 font-mono text-xs text-primary sm:text-sm">
                  {warmup.phrase.ipa}
                </p>
              )}
              <p className="mt-1 text-sm text-muted-foreground">{warmup.phrase.vi}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Button size="sm" onClick={() => speak(warmup.phrase.en, 0.95)}>
                  <Volume2 className="size-3.5" /> Nghe 1.0x
                </Button>
                <Button size="sm" variant="outline" onClick={() => speak(warmup.phrase.en, 0.6)}>
                  🐢 Nghe chậm 0.6x
                </Button>
                <Button size="sm" variant="ghost" asChild>
                  <Link to="/talk/$lessonId" params={{ lessonId: warmup.lessonId }}>
                    Vào bài này <ArrowRight className="size-3.5" />
                  </Link>
                </Button>
              </div>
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
                  <p className="font-bold text-primary">🗣️ Mẹo phát âm bản xứ</p>
                  <p className="mt-1 text-muted-foreground">{warmup.phrase.pronunciationTip}</p>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ------------------------------------------------ Sona Quick Studio Strip */}
      <section className="bg-mesh relative overflow-hidden rounded-3xl p-5 text-white shadow-card ring-1 ring-white/10 sm:p-6">
        <div className="bg-dots absolute inset-0 opacity-25" aria-hidden />
        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3.5">
            <SonaAvatar className="size-11" pulse />
            <div>
              <p className="font-display text-base font-extrabold">Thực chiến nhanh cùng AI Sona</p>
              <p className="text-xs text-white/70">
                Nhập vai tình huống, sửa lỗi Vietlish hoặc luyện IELTS Speaking ngay tại đây.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => openVoiceCall()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1D63F4] px-4 py-1.5 text-xs font-extrabold text-white shadow transition-opacity hover:opacity-95"
            >
              <Mic className="size-3.5 text-[#A3E635]" /> Gọi thoại trực tiếp
            </button>
            {sonaScenarios.map((sc) => (
              <button
                key={sc}
                type="button"
                onClick={() => openTutor({ mode: "roleplay", prompt: sc })}
                className="glass rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors hover:bg-white/15"
              >
                🎭 {sc}
              </button>
            ))}
            <button
              type="button"
              onClick={() => openTutor({ mode: "correct" })}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-[#111116] transition-opacity hover:opacity-90"
            >
              <PenLine className="size-3.5" /> Sửa Vietlish
            </button>
            <button
              type="button"
              onClick={() => openTutor({ mode: "ielts" })}
              className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3.5 py-1.5 text-xs font-bold text-white transition-opacity hover:opacity-90"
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
            title="Từ vựng 3000"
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
      <section className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        {/* Personal 7-Day Rhythm + Mastery Breakdown */}
        <div>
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
                  const pct = d.xp > 0 ? Math.max(18, Math.min(100, Math.round((d.xp / goal) * 100))) : 8;
                  return (
                    <div key={d.date} className="flex flex-col items-center gap-1.5">
                      <div className="flex h-20 w-full items-end justify-center rounded-xl bg-secondary/60 p-1.5">
                        <div
                          className={cn(
                            "w-full rounded-lg transition-all",
                            d.xp >= goal
                              ? "bg-success"
                              : d.xp > 0
                                ? "bg-primary"
                                : "bg-border/70",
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
                pct={liveLessons.length ? Math.round((totalLessonsDone / liveLessons.length) * 100) : 0}
                barClass="bg-primary"
              />
              <MasteryRow
                label="Ngữ pháp ứng dụng"
                value={`${grammarDone}/${GRAMMAR_LESSONS.length}`}
                pct={Math.round((grammarDone / GRAMMAR_LESSONS.length) * 100)}
                barClass="bg-[#7c3aed]"
              />
              <MasteryRow
                label="Từ vựng 3000"
                value={`${learner.mastered}/3000`}
                pct={Math.min(100, Math.round((learner.mastered / 3000) * 100))}
                barClass="bg-success"
              />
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
        <div>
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
    <div className="flex items-center gap-2.5 rounded-2xl border border-border bg-card px-3.5 py-2.5 shadow-xs">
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
