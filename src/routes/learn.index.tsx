import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ChevronRight, Search, X } from "lucide-react";

import { DoorPicker } from "@/components/learn/DoorPicker";
import { MarkVisitor } from "@/components/learn/MarkVisitor";
import { PathNow } from "@/components/learn/PathNow";
import { PathRoad } from "@/components/learn/PathRoad";
import { StartFinderDialog } from "@/components/learn/StartFinderDialog";
import { TrialLesson } from "@/components/learn/TrialLesson";
import { TrackIcon } from "@/components/learn/bits";
import { METHOD } from "@/components/learn/method";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { TRACKS, allLessons, getTrack } from "@/data/curriculum";
import { useAuth } from "@/hooks/use-auth";
import { useLearningPath } from "@/hooks/use-learning-path";
import { trackProgress, type ScoreMap } from "@/lib/curriculum";
import {
  FIELD_TRACK_IDS,
  baseNeeded,
  getPath,
  pathPosition,
  type PathId,
  type PathPosition,
} from "@/lib/paths";
import { searchLessons } from "@/lib/study";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/learn/")({
  head: () => ({
    meta: [
      { title: "Lộ trình học · Sonevo" },
      {
        name: "description",
        content:
          "Bốn lộ trình nói tiếng Anh cho người Việt, chia chặng theo thứ tự: mới bắt đầu, nói sâu hơn, IELTS Speaking, công việc và chuyến đi.",
      },
      { property: "og:title", content: "Lộ trình học tiếng Anh giao tiếp · Sonevo" },
      {
        property: "og:description",
        content: "Biết hôm nay nên học bài nào. Mỗi bài khoảng 10 phút, bài nào cũng mở được.",
      },
    ],
  }),
  component: LearnPage,
});

function LearnPage() {
  const [query, setQuery] = useState("");
  const { user } = useAuth();
  const { ready, scores, position } = useLearningPath();
  const member = !!user;

  return (
    <div className="space-y-12 sm:space-y-16">
      <div className="space-y-6">
        <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <h1 className="text-4xl font-[950] text-balance sm:text-5xl">Bạn nên học gì tiếp?</h1>
          <SearchBox value={query} onChange={setQuery} />
        </header>
        {query.trim() ? (
          <Results query={query} member={member} onClear={() => setQuery("")} />
        ) : (
          <YourPath ready={ready} member={member} position={position} />
        )}
      </div>
      {!query.trim() && (
        <>
          <Section
            id="bat-dau"
            title="Bắt đầu từ đây"
            text="Bốn chặng nối nhau, từ câu chào đầu tiên đến kể chuyện và nêu ý kiến. Bài nào cũng mở được."
          >
            <Road id="start" position={position} scores={scores} member={member} />
          </Section>
          <Section
            id="di-sau-hon"
            title="Đi sâu hơn"
            text="Dành cho người đã kể được chuyện của mình và nêu được ý kiến bằng câu ngắn."
          >
            <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
              {(["deeper", "ielts"] as const).map((id) => (
                <DeepPath
                  key={id}
                  id={id}
                  position={position}
                  scores={scores}
                  member={member}
                  image={id === "ielts" ? "ielts" : "pronunciation"}
                />
              ))}
            </div>
          </Section>
          <Section
            id="cong-viec"
            title="Theo công việc và chuyến đi"
            text="Mỗi lĩnh vực sáu bài: ba tình huống chính, rồi ba tình huống khó."
          >
            <Fields scores={scores} />
          </Section>
          <AllCourses scores={scores} member={member} />
          <InsideALesson />
        </>
      )}
    </div>
  );
}

function Section({
  id,
  title,
  text,
  children,
}: {
  id?: string;
  title: string;
  text: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="text-2xl font-black sm:text-3xl">{title}</h2>
      <p className="mt-1.5 max-w-[72ch] leading-relaxed text-muted-foreground">{text}</p>
      <div className="mt-5">{children}</div>
    </section>
  );
}

/** What to do next, or the four ways in for someone who has not chosen. */
function YourPath({
  ready,
  member,
  position,
}: {
  ready: boolean;
  member: boolean;
  position: PathPosition | undefined;
}) {
  if (ready && position) {
    return (
      <section aria-label="Lộ trình của bạn">
        <PathNow position={position} member={member} />
      </section>
    );
  }
  return (
    <div
      className="group/mine"
      data-checking={ready ? undefined : ""}
      data-member={!ready && member ? "" : undefined}
      suppressHydrationWarning
    >
      {!ready && <MarkVisitor />}
      <Skeleton className="hidden h-128 rounded-3xl group-data-checking/mine:group-data-member/mine:block group-data-checking/mine:group-data-returning/mine:block md:h-88" />
      <section
        aria-labelledby="ban-dang-o-dau"
        className="group-data-checking/mine:group-data-member/mine:hidden group-data-checking/mine:group-data-returning/mine:hidden"
      >
        <h2 id="ban-dang-o-dau" className="mb-4 text-xl font-extrabold">
          Bạn đang ở đâu? Chọn câu giống bạn nhất.
        </h2>
        <DoorPicker />
      </section>
    </div>
  );
}

function Road({
  id,
  position,
  scores,
  member,
}: {
  id: Exclude<PathId, "field">;
  position: PathPosition | undefined;
  scores: ScoreMap;
  member: boolean;
}) {
  const mine = position?.path.id === id;
  return (
    <PathRoad
      position={mine ? position : pathPosition(getPath(id)!, scores)}
      scores={scores}
      mine={mine}
      member={member}
      openFirst={id === "start" && !position}
    />
  );
}

function DeepPath({
  id,
  image,
  ...road
}: {
  id: "deeper" | "ielts";
  image: string;
  position: PathPosition | undefined;
  scores: ScoreMap;
  member: boolean;
}) {
  const path = getPath(id)!;
  return (
    <article className="rounded-3xl border-2 border-border bg-card p-4 sm:p-6">
      <div className="flex items-center gap-4">
        <img
          src={`/study/places/${image}/thumb.webp`}
          alt=""
          width={360}
          height={450}
          loading="lazy"
          className="size-20 shrink-0 rounded-2xl object-cover object-[50%_72%] sm:size-24"
        />
        <div className="min-w-0">
          <h3 className="text-xl font-black sm:text-2xl">{path.title}</h3>
          <p className="mt-1 leading-snug text-muted-foreground">{path.who}</p>
        </div>
      </div>
      <p className="mt-4 text-[15px] leading-snug font-bold">{path.note}</p>
      <div className="mt-3 -mr-2 sm:mr-0">
        <Road id={id} {...road} />
      </div>
      {road.position?.path.id !== id && (
        <StartFinderDialog path={id}>
          <Button size="lg" variant="outline" className="mt-4 rounded-full">
            Theo lộ trình này <ArrowRight />
          </Button>
        </StartFinderDialog>
      )}
    </article>
  );
}

function Fields({ scores }: { scores: ScoreMap }) {
  const easier = FIELD_TRACK_IDS.filter((id) => baseNeeded(id) < 5);
  const harder = FIELD_TRACK_IDS.filter((id) => baseNeeded(id) === 5);
  return (
    <div className="space-y-6">
      <FieldGroup
        ids={easier}
        scores={scores}
        need="Nên có nền A2: hỏi và trả lời được chuyện hằng ngày (xong Chặng 2)."
      />
      <FieldGroup
        ids={harder}
        scores={scores}
        need="Nên có nền B1: kể được một chuyện, nêu được ý kiến (xong Chặng 4)."
      />
    </div>
  );
}

function FieldGroup({
  ids,
  need,
  scores,
}: {
  ids: readonly string[];
  need: string;
  scores: ScoreMap;
}) {
  return (
    <div>
      <h3 className="text-base leading-snug font-bold">{need}</h3>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {ids.map((id) => {
          const track = getTrack(id)!;
          const { done, total } = trackProgress(track, scores);
          return (
            <li key={id}>
              <Link
                to="/learn/$trackId"
                params={{ trackId: id }}
                className="flex h-full items-stretch overflow-hidden rounded-2xl border-2 border-border bg-card hover:border-primary"
              >
                <img
                  src={`/study/places/${id}/thumb.webp`}
                  alt=""
                  width={360}
                  height={450}
                  loading="lazy"
                  className="w-24 shrink-0 object-cover object-[50%_70%]"
                />
                <span className="min-w-0 flex-1 self-center p-4">
                  <span className="block text-lg leading-tight font-extrabold">{track.title}</span>
                  <span className="mt-1 block text-[15px] leading-snug text-muted-foreground">
                    {done > 0 ? `Đã đạt ${done}/${total} bài` : track.units[0]!.title}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function AllCourses({ scores, member }: { scores: ScoreMap; member: boolean }) {
  const live = TRACKS.filter((t) => t.status !== "soon");
  return (
    <section>
      <h2 className="text-2xl font-black sm:text-3xl">Tất cả {live.length} khóa</h2>
      <p className="mt-1.5 text-muted-foreground">
        {allLessons().length} bài. Các lộ trình ở trên lấy bài từ những khóa này.
      </p>
      <ul className="mt-4 grid gap-x-8 border-t-2 md:grid-cols-2">
        {live.map((t) => {
          const { done, total } = trackProgress(t, scores);
          return (
            <li key={t.id} className="border-b-2">
              <Link
                to="/learn/$trackId"
                params={{ trackId: t.id }}
                className="flex min-h-14 items-center gap-3 py-2 hover:text-primary"
              >
                <TrackIcon track={t} size="sm" />
                <span className="min-w-0 flex-1 leading-snug font-bold">{t.title}</span>
                <span className="shrink-0 text-sm text-muted-foreground">
                  {member && done > 0 ? `${done}/${total}` : total} bài
                </span>
                <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function InsideALesson() {
  return (
    <section>
      <h2 className="text-2xl font-black sm:text-3xl">Trong một bài học</h2>
      <ol className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {METHOD.map((m) => (
          <li key={m.title} className="flex gap-4 lg:flex-col lg:gap-3">
            <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              <m.icon className="size-6" />
            </span>
            <div>
              <p className="text-lg leading-snug font-extrabold">{m.title}</p>
              <p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">{m.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function SearchBox({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div className="flex h-12 min-w-0 flex-[0_1_24rem] items-center gap-3 rounded-full border-2 border-input bg-card px-5 focus-within:ring-2 focus-within:ring-primary max-sm:flex-[1_1_100%]">
      <Search className="size-5 shrink-0 text-muted-foreground" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") onChange("");
        }}
        placeholder="Tìm bài học hoặc mẫu câu…"
        aria-label="Tìm bài học"
        className="min-w-0 flex-1 text-base outline-none placeholder:text-muted-foreground"
      />
      {value && (
        <button
          type="button"
          aria-label="Xóa tìm kiếm"
          className="rounded-full p-1 hover:bg-secondary"
          onClick={() => onChange("")}
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  );
}

function Results({
  query,
  member,
  onClear,
}: {
  query: string;
  member: boolean;
  onClear: () => void;
}) {
  const results = searchLessons(query, "all");
  const row = "flex w-full items-center gap-3 rounded-2xl p-4 text-left hover:bg-primary-soft";
  return (
    <section>
      <p role="status" className="mb-3 font-bold">
        {results.length} bài học phù hợp
      </p>
      {results.length === 0 && (
        <div className="rounded-2xl border bg-card p-6 text-center">
          <p>Thử tìm “gọi món”, “sân bay” hoặc “hello”.</p>
          <Button variant="link" onClick={onClear}>
            Xem lại các lộ trình
          </Button>
        </div>
      )}
      <ul className={cn("divide-y rounded-2xl bg-card", results.length > 0 && "border")}>
        {results.map(({ lesson, track, phrase }) => {
          const content = (
            <>
              <TrackIcon track={track} />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-muted-foreground">
                  {track.title}
                </span>
                <span className="block text-lg font-extrabold">{lesson.titleVi}</span>
                <span className="block text-sm text-muted-foreground">
                  {phrase ? `${phrase.en} — ${phrase.vi}` : lesson.title}
                </span>
              </span>
              <span className="flex items-center gap-1 text-sm font-bold text-primary">
                <span className="hidden sm:inline">{member ? "Vào học" : "Học thử"}</span>
                <ChevronRight className="size-4" />
              </span>
            </>
          );
          return (
            <li key={lesson.id}>
              {member ? (
                <Link className={row} to="/talk/$lessonId" params={{ lessonId: lesson.id }}>
                  {content}
                </Link>
              ) : (
                <TrialLesson lesson={lesson}>
                  <button type="button" className={row}>
                    {content}
                  </button>
                </TrialLesson>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
