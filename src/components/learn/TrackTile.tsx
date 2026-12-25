import { Link } from "@tanstack/react-router";

import { type Track } from "@/data/curriculum";
import { trackProgress, type ScoreMap } from "@/lib/curriculum";
import { cn } from "@/lib/utils";
import { DEFAULT_TRACK_PANEL, TRACK_ART, trackIconSrc } from "./track-art";

export function TrackTile({
  track,
  scores,
  active,
}: {
  track: Track;
  scores?: ScoreMap | undefined;
  active?: boolean;
}) {
  const art = TRACK_ART[track.id];
  const prog = trackProgress(track, scores ?? {});
  return (
    <Link
      to="/learn/$trackId"
      params={{ trackId: track.id }}
      aria-label={`${track.title}, ${track.levels}, ${prog.total} bài học${active ? ", lộ trình chính" : ""}`}
      className={cn(
        "group relative flex min-h-48 min-w-0 flex-col overflow-hidden rounded-3xl p-4 sm:min-h-60 sm:p-5",
        art?.panel ?? DEFAULT_TRACK_PANEL,
      )}
    >
      <h3 className="relative z-10 text-[19px] leading-[1.15] font-[900] whitespace-pre-line min-[390px]:text-[21px] sm:text-[26px]">
        {art?.name ?? track.title}
      </h3>
      <p className="relative z-10 mt-1.5 text-sm font-bold opacity-85">
        {track.levels.replace(" → ", " đến ")}
      </p>
      <img
        src={trackIconSrc(track.id)}
        alt=""
        width={220}
        height={220}
        loading="lazy"
        className="pointer-events-none absolute -right-2 -bottom-2 w-[58%] max-w-40 object-contain motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:-rotate-6 sm:max-w-44"
      />
      <p className="relative z-10 mt-auto max-w-[45%] pt-4 text-sm leading-tight font-extrabold">
        {scores ? `${prog.done}/${prog.total} bài` : `${prog.total} bài`}
        {active && <span className="mt-0.5 block text-xs">Lộ trình chính</span>}
      </p>
      {scores && (
        <div className="relative z-10 mt-2 h-2 w-[42%] overflow-hidden rounded-full bg-current/20">
          <div className="h-full rounded-full bg-current" style={{ width: `${prog.pct}%` }} />
        </div>
      )}
    </Link>
  );
}
