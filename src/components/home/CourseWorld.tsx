import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { trackIconSrc } from "@/components/learn/track-art";
import { IslandsCanvas } from "@/components/three/WorldCanvas";
import { Button } from "@/components/ui/button";
import { TRACKS, trackLessons } from "@/data/curriculum";
import { cn } from "@/lib/utils";

const OPEN_TRACKS = TRACKS.filter((t) => t.status !== "soon");
const IDS = OPEN_TRACKS.map((t) => t.id);

/** Course picker: every course is a floating island, the chosen one comes to the front. */
export function CourseWorld() {
  const [active, setActive] = useState(() => Math.max(0, IDS.indexOf("travel")));
  const dragFrom = useRef<number | null>(null);
  const track = OPEN_TRACKS[active]!;
  const move = (step: number) => setActive((i) => (i + step + IDS.length) % IDS.length);

  return (
    <section className="course-world" aria-labelledby="course-world-title">
      <div className="course-world-copy">
        <h2 id="course-world-title" className="text-3xl leading-tight font-[950] sm:text-[42px]">
          Bạn cần nói ở đâu?
        </h2>
        <div className="mt-6 sm:min-h-52" aria-live="polite">
          <h3 className="text-2xl leading-tight font-black">{track.title}</h3>
          <p className="mt-2 text-[17px] leading-relaxed font-medium text-(--world-body)">
            {track.desc}
          </p>
          <p className="mt-3 text-[15px] font-extrabold">
            {trackLessons(track).length} bài, trình độ {track.levels.replace(" → ", " đến ")}
          </p>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button size="xl" asChild className="brand-cta">
            <Link to="/learn/$trackId" params={{ trackId: track.id }}>
              Xem lộ trình này
            </Link>
          </Button>
          <button
            type="button"
            className="world-arrow"
            aria-label="Lộ trình trước"
            onClick={() => move(-1)}
          >
            <ArrowLeft className="size-5" />
          </button>
          <button
            type="button"
            className="world-arrow"
            aria-label="Lộ trình sau"
            onClick={() => move(1)}
          >
            <ArrowRight className="size-5" />
          </button>
        </div>
      </div>
      <div
        className="course-world-stage"
        onPointerDown={(e) => {
          dragFrom.current = e.clientX;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerUp={(e) => {
          const dx = e.clientX - (dragFrom.current ?? e.clientX);
          dragFrom.current = null;
          if (Math.abs(dx) > 36) move(dx < 0 ? 1 : -1);
        }}
        onPointerCancel={() => {
          dragFrom.current = null;
        }}
      >
        <IslandsCanvas
          ids={IDS}
          active={active}
          className="size-full"
          fallback={
            <img
              src={trackIconSrc(track.id)}
              width={240}
              height={240}
              alt=""
              loading="lazy"
              className="absolute inset-0 m-auto"
            />
          }
        />
      </div>
      <div className="course-world-list" role="group" aria-label="Chọn lộ trình">
        {OPEN_TRACKS.map((t, i) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={i === active}
            onClick={() => setActive(i)}
            className={cn("world-chip", i === active && "world-chip-on")}
          >
            {t.title}
          </button>
        ))}
      </div>
    </section>
  );
}
