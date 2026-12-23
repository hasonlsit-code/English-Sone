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
    panel: "bg-[#ffe1c5] dark:bg-[#492c1e]",
    badge: "text-[#a63a08]",
  },
  ielts: {
    name: "IELTS\nSpeaking",
    panel: "bg-[#ffe7e5] dark:bg-[#432831]",
    badge: "text-[#9a405e]",
  },
  travel: {
    name: "Tiếng Anh\ndu lịch",
    panel: "bg-[#f1f1d9] dark:bg-[#343323]",
    badge: "text-[#536330]",
  },
  banking: {
    name: "Ngân hàng\n& tài chính",
    panel: "bg-[#e7f6e2] dark:bg-[#1b382c]",
    badge: "text-[#247540]",
  },
  tech: {
    name: "Công nghệ\n& IT",
    panel: "bg-[#fff1cb] dark:bg-[#46331f]",
    badge: "text-[#8d530f]",
  },
  office: {
    name: "Tiếng Anh\ncông sở",
    panel: "bg-[#ffebe5] dark:bg-[#412830]",
    badge: "text-[#ad432a]",
  },
  health: {
    name: "Y tế &\nchăm sóc",
    panel: "bg-[#dff5f0] dark:bg-[#173634]",
    badge: "text-[#0f766e]",
  },
  sales: {
    name: "Bán hàng\n& CSKH",
    panel: "bg-[#ffe5ea] dark:bg-[#41232c]",
    badge: "text-[#be123c]",
  },
  fnb: {
    name: "Nhà hàng\n& F&B",
    panel: "bg-[#ffecd8] dark:bg-[#442a1c]",
    badge: "text-[#c2410c]",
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
