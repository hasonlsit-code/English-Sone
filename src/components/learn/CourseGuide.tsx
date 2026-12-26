import { Fragment } from "react";
import { Link } from "@tanstack/react-router";

import { getLesson, type Track } from "@/data/curriculum";
import { RUSH_STAGE_ID, baseNeeded, baseOf, type PathPosition } from "@/lib/paths";
import type { SelfLevel } from "@/lib/preferences";
import { LEVEL_WORDS, courseOrder, entryLevel } from "./course-order";

/** Is this course for me: what comes before and after it, and a word when it is a step too far. */
export function CourseGuide({
  track,
  position,
  level,
}: {
  track: Track;
  position: PathPosition | undefined;
  level?: SelfLevel | undefined;
}) {
  const order = courseOrder(track.id);
  return (
    <div className="space-y-3 lg:col-span-full">
      <p className="text-[17px] leading-relaxed">
        <b>Nên học trước:</b> {order.before ? <Step {...order.before} /> : "không cần gì"}
        {order.with && (
          <>
            . <b>Học xen:</b> <Step {...order.with} />
          </>
        )}
        . <b>Học xong đi tiếp:</b>{" "}
        {order.after.map((s, i) => (
          <Fragment key={s.label}>
            {i > 0 && (i === order.after.length - 1 ? " hoặc " : ", ")}
            <Step {...s} />
          </Fragment>
        ))}
        .
      </p>
      {position && <TooFar track={track} position={position} level={level} />}
    </div>
  );
}

function Step({
  label,
  hash,
  trackId,
}: {
  label: string;
  hash?: string | undefined;
  trackId?: string | undefined;
}) {
  const cls = "font-semibold text-primary underline underline-offset-4 hover:no-underline";
  return trackId ? (
    <Link to="/learn/$trackId" params={{ trackId }} className={cls}>
      {label}
    </Link>
  ) : (
    <Link to="/learn" hash={hash!} className={cls}>
      {label}
    </Link>
  );
}

function TooFar({
  track,
  position,
  level,
}: {
  track: Track;
  position: PathPosition;
  level: SelfLevel | undefined;
}) {
  const { next, current, path } = position;
  if (!next || !current || baseOf(position, level) >= baseNeeded(track.id)) return null;
  // Their own path has already brought them here.
  if (getLesson(next.id)!.track.id === track.id) return null;
  const from = entryLevel(track.levels);
  const rush = current.stage.id === RUSH_STAGE_ID;
  const here = rush ? `phần ${current.stage.label}` : current.stage.label;
  return (
    <p className="rounded-2xl border-2 border-sun bg-card px-4 py-3 text-[15px] leading-relaxed">
      <b>
        Khóa này từ {from}: {LEVEL_WORDS[from]}.
      </b>{" "}
      Bạn đang ở {here} của {path.title}. Vẫn học được, hoặc{" "}
      <Link
        to="/talk/$lessonId"
        params={{ lessonId: next.id }}
        className="font-bold text-primary underline underline-offset-4 hover:no-underline"
      >
        quay lại {here}
      </Link>
      .
    </p>
  );
}
