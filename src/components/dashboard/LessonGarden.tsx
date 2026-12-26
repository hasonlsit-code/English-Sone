import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronRight, Clock, Palette, Play, Star } from "lucide-react";

import { TrackIcon } from "@/components/learn/bits";
import { LEVEL_WORDS } from "@/components/learn/course-order";
import { Pet3DCanvas } from "@/components/three/Pet3DCanvas";
import { Button } from "@/components/ui/button";
import type { Track } from "@/data/curriculum";
import type { PathPosition } from "@/lib/paths";
import { petGreeting, type PetConfig } from "@/lib/pet";

interface Props {
  /** Course of the next lesson: gives the icon. */
  track: Track;
  position: PathPosition;
  pet: PetConfig;
  displayName?: string | undefined;
  streak: number;
  goalPct: number;
  paused: boolean;
  onEdit: () => void;
}

export function LessonGarden({
  track,
  position,
  pet,
  displayName,
  streak,
  goalPct,
  paused,
  onEdit,
}: Props) {
  const { path, next, done, total, stars, pct } = position;
  const [message, setMessage] = useState(0);
  const lines = [
    petGreeting(pet, { streak, goalPct, displayName }),
    next
      ? `Chỉ ${next.minutes} phút thôi, mình học cùng nhau nhé!`
      : "Cùng khám phá lộ trình mới nhé!",
    "Thử đọc to một câu tiếng Anh cùng mình nào!",
    goalPct >= 100 ? "Mình tự hào về bạn lắm!" : "Mỗi ngày một chút, bạn đang tiến bộ đấy!",
  ];

  return (
    <div className="lesson-garden">
      <div className="garden-landscape" aria-hidden="true" />
      <div className="garden-lesson">
        <Link
          to="/learn"
          className="garden-track inline-flex max-w-full items-center gap-2 rounded-full py-1 pl-1 pr-3 text-[13px] font-extrabold"
        >
          <TrackIcon track={track} size="xs" className="rounded-full" />
          <span className="truncate">{path.title}</span>
          <ChevronRight className="size-3.5 shrink-0" />
        </Link>
        <h2 className="mt-3.5 text-balance font-display font-black">
          {next?.titleVi ?? "Bạn đã học hết lộ trình này"}
        </h2>
        <p className="garden-goal mt-2 text-sm font-semibold leading-relaxed">
          {next?.goal ?? "Chọn hướng đi tiếp để luyện nói cùng Sona."}
        </p>
        {next ? (
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
            <Button size="xl" asChild className="garden-cta">
              <Link to="/talk/$lessonId" params={{ lessonId: next.id }}>
                <Play className="size-4 fill-current" /> {done ? "Học tiếp" : "Vào bài học"}
              </Link>
            </Button>
            <span className="inline-flex items-center gap-2 text-sm font-bold">
              <span
                title={LEVEL_WORDS[next.level]}
                className="garden-level rounded-lg px-2 py-1 text-xs font-black"
              >
                {next.level}
              </span>
              <Clock className="size-4" /> {next.minutes} phút
            </span>
          </div>
        ) : (
          <Button size="lg" asChild className="garden-cta mt-5">
            <Link to="/learn">
              Chọn hướng đi tiếp <ArrowRight />
            </Link>
          </Button>
        )}
        <div className="garden-progress mt-6 flex max-w-[22rem] items-center gap-3 text-xs font-extrabold tabular-nums">
          <div className="h-2 min-w-8 flex-1 overflow-hidden rounded-full">
            <div
              className="h-full rounded-full bg-gradient-to-r from-orange-600 to-amber-400 transition-all"
              style={{ width: pct + "%" }}
            />
          </div>
          <span>
            {done}/{total} bài
          </span>
          <span className="inline-flex items-center gap-1">
            <Star className="size-4 fill-[#ffbb28] text-[#ed9410]" />
            {stars}
            <span className="sr-only"> sao</span>
          </span>
        </div>
      </div>
      <div className="garden-companion">
        <p className="garden-speech" aria-live="polite" aria-atomic="true">
          {lines[message]}
        </p>
        <Pet3DCanvas
          pet={pet}
          garden
          paused={paused}
          mood={goalPct >= 100 ? "excited" : streak >= 2 ? "happy" : "idle"}
          onPetClick={() => setMessage((i) => (i + 1) % lines.length)}
          className="garden-pet"
        />
        <button
          type="button"
          onClick={onEdit}
          aria-label="Trang trí Pet"
          className="garden-edit inline-flex items-center justify-center gap-1.5 rounded-full text-xs font-extrabold transition-colors"
        >
          <Palette className="size-4" />
          <span>Trang trí Pet</span>
        </button>
      </div>
    </div>
  );
}
