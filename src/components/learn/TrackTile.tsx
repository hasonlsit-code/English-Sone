import { Link } from "@tanstack/react-router";
import { BookOpen } from "lucide-react";

import { type Track } from "@/data/curriculum";
import { trackProgress, type ScoreMap } from "@/lib/curriculum";
import { cn } from "@/lib/utils";

const art: Record<string, { name: string; panel: string; badge: string }> = {
  pronunciation: {
    name: "Phát âm\n& phản xạ",
    panel: "bg-[#fff0dc] dark:bg-[#392b22]",
    badge: "text-[#a64a09]",
  },
  core: {
    name: "Giao tiếp\ncơ bản",
    panel: "bg-[#e2f0ff] dark:bg-[#162f55]",
    badge: "text-[#175cca]",
  },
  ielts: {
    name: "IELTS\nSpeaking",
    panel: "bg-[#efe9ff] dark:bg-[#2b2450]",
    badge: "text-[#7341bc]",
  },
  travel: {
    name: "Tiếng Anh\ndu lịch",
    panel: "bg-[#dcf8ef] dark:bg-[#123a3a]",
    badge: "text-[#00765f]",
  },
  banking: {
    name: "Ngân hàng\n& tài chính",
    panel: "bg-[#e7f6e2] dark:bg-[#1b382c]",
    badge: "text-[#247540]",
  },
  tech: {
    name: "Công nghệ\n& IT",
    panel: "bg-[#e3f6ff] dark:bg-[#153345]",
    badge: "text-[#036087]",
  },
  office: {
    name: "Tiếng Anh\ncông sở",
    panel: "bg-[#ffebe5] dark:bg-[#412830]",
    badge: "text-[#ad432a]",
  },
};

export function TrackTile({
  track,
  scores,
  active,
}: {
  track: Track;
  scores?: ScoreMap | undefined;
  active?: boolean;
}) {
  const theme = art[track.id];
  const prog = trackProgress(track, scores ?? {});
  return (
    <Link
      to="/learn/$trackId"
      params={{ trackId: track.id }}
      aria-label={`${track.title}, ${track.levels}, ${prog.total} bài học`}
      className={cn(
        "group relative flex min-w-0 flex-col overflow-hidden rounded-[22px] p-4 transition-shadow hover:shadow-md sm:p-5",
        theme?.panel ?? "bg-secondary",
      )}
    >
      <img
        src={`/study/${theme ? track.id : "books"}.png`}
        alt=""
        width={220}
        height={220}
        className="pointer-events-none absolute top-1/2 right-[3%] w-[43%] max-w-32 -translate-y-1/2 object-contain mix-blend-multiply dark:mix-blend-normal dark:rounded-[30%] dark:[mask-image:radial-gradient(ellipse,black_63%,transparent_82%)] motion-safe:transition-transform motion-safe:group-hover:-rotate-6 motion-safe:group-hover:scale-105 max-sm:top-[25%] max-sm:right-[4%] max-sm:w-[34%] max-[355px]:w-[29%]"
      />
      <span
        className={cn(
          "relative self-start rounded-lg max-[355px]:px-1.5 max-[355px]:text-[11px] bg-white/85 px-2.5 py-1 text-xs font-extrabold dark:bg-white/95",
          theme?.badge,
        )}
      >
        {track.levels.replace(" → ", " – ")}
      </span>
      <h3 className="relative mt-4 whitespace-pre-line text-[17px] min-[390px]:text-[19px] leading-[1.18] font-[850] sm:text-[22px]">
        {theme?.name ?? track.title}
      </h3>
      <div className="relative mt-auto flex items-center gap-1.5 pt-4 text-[13px] font-bold text-foreground/75 sm:text-sm">
        <BookOpen className="size-4" />
        {scores ? `${prog.done}/${prog.total} bài` : `${prog.total} bài học`}
        {active && <span className="text-xs">· Chính</span>}
      </div>
      {scores && (
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-foreground/10">
          <div className="h-full bg-primary" style={{ width: `${prog.pct}%` }} />
        </div>
      )}
    </Link>
  );
}
