import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  BookOpenText,
  Brain,
  CalendarClock,
  Dumbbell,
  GraduationCap,
  Layers,
  Loader2,
  Search,
  Trophy,
  History,
} from "lucide-react";

import heroImg from "@/assets/hero-study.jpg";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { LevelGrid } from "@/components/app/LevelGrid";
import { StatsGrid } from "@/components/app/StatsGrid";
import { Leaderboard } from "@/components/app/Leaderboard";
import { useAuth } from "@/hooks/use-auth";
import { useLearner } from "@/hooks/use-learner";
import { leaderboardQuery, sessionsQuery, useProfile } from "@/lib/progress";
import { pickNextBatch, xpForLevel } from "@/lib/srs";
import { LEVELS, batchLabel, LEVEL_INFO } from "@/lib/vocab";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Game Học Tiếng Anh 3000 Từ – Học từ vựng A1 đến B2" },
      {
        name: "description",
        content: "Học 3000 từ tiếng Anh thông dụng (A1–B2) bằng thẻ ghi nhớ, trắc nghiệm, nối cặp, sắp xếp câu và 12 bài ngữ pháp.",
      },
      { property: "og:title", content: "Game Học Tiếng Anh 3000 Từ" },
      {
        property: "og:description",
        content: "Bài học tích hợp, lặp lại ngắt quãng Leitner và bảng xếp hạng lớp – hoàn toàn bằng tiếng Việt.",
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
      <div className="space-y-3">
        <Skeleton className="h-28 rounded-3xl" />
        <div className="grid grid-cols-2 gap-3">
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
        </div>
      </div>
    );
  }
  return user ? <Dashboard uid={user.id} /> : <Landing />;
}

const FEATURES = [
  { icon: Layers, title: "Bài học tích hợp", text: "6 bước liền mạch trên cùng 10 từ: thẻ, trắc nghiệm, gõ từ, nối cặp, sắp xếp câu, ngữ pháp." },
  { icon: Brain, title: "Lặp lại ngắt quãng", text: "Hộp Leitner nhắc bạn ôn đúng lúc sắp quên – nhớ lâu hơn, học ít hơn." },
  { icon: BookOpenText, title: "12 bài ngữ pháp", text: "Công thức, giải thích tiếng Việt, ví dụ song ngữ và lỗi người Việt hay mắc." },
  { icon: Trophy, title: "Bảng xếp hạng lớp", text: "Thi đua XP, số từ đã thuộc và chuỗi ngày học cùng bạn bè." },
];

function Landing() {
  return (
    <div className="space-y-6">
      <section className="bg-hero overflow-hidden rounded-3xl text-primary-foreground shadow-pop">
        <div className="grid items-center gap-4 p-6 sm:grid-cols-[1.2fr_1fr] sm:p-8">
          <div>
            <p className="inline-block rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">A1 · A2 · B1 · B2</p>
            <h1 className="mt-3 text-3xl font-black leading-tight sm:text-4xl">Học 3000 từ tiếng Anh như chơi game</h1>
            <p className="mt-2 text-sm opacity-90 sm:text-base">
              Mỗi ngày một nhóm 10 từ, ôn đúng lúc với phương pháp Leitner. Giao diện hoàn toàn tiếng Việt.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button variant="hero" size="lg" asChild>
                <Link to="/auth">
                  Bắt đầu học <ArrowRight />
                </Link>
              </Button>
              <Button variant="accent" size="lg" asChild>
                <Link to="/dictionary">
                  <Search /> Tra từ điển
                </Link>
              </Button>
            </div>
          </div>
          <img
            src={heroImg}
            alt="Học sinh học từ vựng tiếng Anh với thẻ ghi nhớ"
            width={1024}
            height={1024}
            className="mx-auto aspect-square w-full max-w-xs rounded-2xl object-cover"
          />
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-extrabold">4 chặng – 3000 từ</h2>
        <div className="grid grid-cols-2 gap-3">
          {LEVELS.map((lv) => (
            <Link key={lv} to="/auth" className="min-w-0 rounded-2xl border bg-card p-4 shadow-card">
              <p className="text-2xl font-black text-primary">{lv}</p>
              <p className="truncate text-sm font-bold">{LEVEL_INFO[lv].name}</p>
              <p className="truncate text-xs text-muted-foreground">{LEVEL_INFO[lv].desc}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        {FEATURES.map((f) => (
          <div key={f.title} className="flex gap-3 rounded-2xl border bg-card p-4 shadow-card">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <f.icon className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="font-bold">{f.title}</p>
              <p className="text-sm text-muted-foreground">{f.text}</p>
            </div>
          </div>
        ))}
      </section>

      <div className="grid grid-cols-2 gap-3">
        <Button variant="outline" size="lg" asChild>
          <Link to="/grammar">
            <BookOpenText /> Ngữ pháp
          </Link>
        </Button>
        <Button variant="outline" size="lg" asChild>
          <Link to="/dictionary">
            <Search /> Từ điển
          </Link>
        </Button>
      </div>
    </div>
  );
}

const MODE_LABELS: Record<string, string> = {
  lesson: "Bài học tích hợp",
  flashcards: "Thẻ ghi nhớ",
  quiz: "Trắc nghiệm tốc độ",
  typing: "Gõ từ",
  matching: "Nối cặp",
  ordering: "Sắp xếp câu",
  grammar: "Ngữ pháp",
};

function Dashboard({ uid }: { uid: string }) {
  const navigate = useNavigate();
  const profile = useProfile();
  const learner = useLearner();
  const board = useQuery(leaderboardQuery(uid));
  const sessions = useQuery(sessionsQuery(uid));
  const p = profile.data;

  const nextBatch = (() => {
    if (!learner.vocab) return undefined;
    for (const lv of LEVELS) {
      const b = pickNextBatch(learner.vocab.batches.filter((x) => x.lv === lv), learner.progress, learner.today);
      if (b && b.w.some((id) => !learner.progress[id])) return b;
    }
    return undefined;
  })();

  const accuracy = p && p.total_answered ? Math.round((p.total_correct / p.total_answered) * 100) : 0;
  const streakAlive = p?.last_study_date && p.last_study_date >= yesterday(learner.today);
  const level = p?.level ?? 1;
  const lvFrom = xpForLevel(level);
  const lvTo = xpForLevel(level + 1);
  const lvPct = p ? Math.min(100, Math.round(((p.xp - lvFrom) / (lvTo - lvFrom)) * 100)) : 0;

  return (
    <div className="space-y-6">
      <section className="bg-hero rounded-3xl p-5 text-primary-foreground shadow-pop">
        <p className="text-sm opacity-90">Xin chào,</p>
        <h1 className="truncate text-2xl font-black">{p?.display_name ?? "…"}</h1>
        <div className="mt-3 flex items-center gap-3 text-xs font-semibold">
          <span className="shrink-0 rounded-full bg-accent px-2.5 py-1 text-accent-foreground">Cấp {level}</span>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-primary-foreground/25">
            <div className="h-full rounded-full bg-accent" style={{ width: `${lvPct}%` }} />
          </div>
          <span className="shrink-0 opacity-90">{p ? `${p.xp}/${lvTo} XP` : ""}</span>
        </div>
      </section>

      {p ? (
        <StatsGrid
          xp={p.xp}
          level={level}
          streak={streakAlive ? p.streak : 0}
          mastered={learner.mastered}
          accuracy={accuracy}
        />
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
        </div>
      )}

      <section className="grid gap-3 sm:grid-cols-2">
        <Link
          to="/lesson"
          search={nextBatch ? { batch: nextBatch.id } : {}}
          className="flex items-center gap-3 rounded-2xl border-2 border-primary/30 bg-primary-soft p-4 shadow-card"
        >
          <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <GraduationCap className="size-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-semibold text-primary">Học tiếp</span>
            <span className="block truncate font-bold text-foreground">
              {nextBatch ? batchLabel(nextBatch) : learner.loading ? "Đang tải…" : "Chọn bài học"}
            </span>
          </span>
          <ArrowRight className="size-5 shrink-0 text-primary" />
        </Link>
        <Link
          to="/lesson"
          search={learner.due > 0 ? { src: "due" } : {}}
          className="flex items-center gap-3 rounded-2xl border-2 border-accent bg-accent-soft p-4 shadow-card"
        >
          <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
            <CalendarClock className="size-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-semibold text-accent-foreground">Ôn tập hôm nay</span>
            <span className="block truncate font-bold text-foreground">
              {learner.due > 0 ? `${learner.due} từ đến hạn ôn` : "Chưa có từ đến hạn"}
            </span>
          </span>
          <ArrowRight className="size-5 shrink-0 text-accent-foreground" />
        </Link>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-extrabold">Chọn chặng học</h2>
        <LevelGrid
          mastered={learner.masteredByLevel}
          onPick={(lv) => void navigate({ to: "/lesson", search: { level: lv } })}
        />
      </section>

      <section className="grid grid-cols-2 gap-3">
        <Button variant="outline" size="lg" asChild>
          <Link to="/practice">
            <Dumbbell /> Luyện tập tự do
          </Link>
        </Button>
        <Button variant="outline" size="lg" asChild>
          <Link to="/grammar">
            <BookOpenText /> Ngữ pháp
          </Link>
        </Button>
      </section>

      <section>
        <h2 className="mb-3 flex items-center gap-2 text-lg font-extrabold">
          <Trophy className="size-5 text-accent-foreground" /> Bảng xếp hạng lớp
        </h2>
        {board.isLoading ? (
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        ) : board.error ? (
          <p className="text-sm text-destructive">Không tải được bảng xếp hạng.</p>
        ) : (
          <Leaderboard rows={board.data ?? []} />
        )}
      </section>

      <section>
        <h2 className="mb-3 flex items-center gap-2 text-lg font-extrabold">
          <History className="size-5 text-primary" /> Lịch sử học gần đây
        </h2>
        {sessions.data && sessions.data.length > 0 ? (
          <ul className="divide-y rounded-2xl border bg-card">
            {sessions.data.map((s) => (
              <li key={s.id} className="flex items-center gap-3 p-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{MODE_LABELS[s.mode] ?? s.mode}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {s.label} · {new Date(s.created_at).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "short" })}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-sm font-extrabold">{s.total ? Math.round((s.correct / s.total) * 100) : 0}%</p>
                  <p className="text-xs text-muted-foreground">+{s.xp} XP</p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl bg-muted p-4 text-sm text-muted-foreground">Chưa có buổi học nào. Bắt đầu bài đầu tiên nhé!</p>
        )}
      </section>
    </div>
  );
}

function yesterday(today: string) {
  const d = new Date(`${today}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}
