import { Link } from "@tanstack/react-router";
import { Play } from "lucide-react";

import { Button } from "@/components/ui/button";
import { getLesson } from "@/data/curriculum";
import { whereText, type PathPosition } from "@/lib/paths";
import { StageStrip } from "./StageStrip";
import { StartFinderDialog } from "./StartFinderDialog";
import { TrialLesson } from "./TrialLesson";

/** The one thing to do next on the learner's own path. */
export function PathNow({ position, member }: { position: PathPosition; member: boolean }) {
  const { path, next, current, leftovers } = position;
  const place = getLesson(next?.id ?? path.stages[0]!.lessonIds[0]!)!.track.id;
  const label = (
    <>
      <Play className="fill-current" /> {member ? "Vào học" : "Học thử"}
    </>
  );
  const button = "h-13 px-8 text-base max-sm:w-full";
  return (
    <div className="grid overflow-hidden rounded-3xl border-2 border-primary/35 bg-card md:min-h-88 md:grid-cols-[1fr_0.8fr]">
      <div className="flex flex-col p-5 sm:p-7">
        <p className="font-bold text-primary">
          {current && `${path.title} · `}
          {whereText(position)}
        </p>
        {next ? (
          <>
            <p className="mt-4 text-[15px] font-bold text-muted-foreground">Bài tiếp theo</p>
            <p className="text-3xl leading-tight font-[950] text-balance sm:text-4xl">
              {next.titleVi}
            </p>
            <p className="mt-2 max-w-prose leading-relaxed">{next.goal}</p>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
              {member ? (
                <Button asChild size="xl" variant="sona" className={button}>
                  <Link to="/talk/$lessonId" params={{ lessonId: next.id }}>
                    {label}
                  </Link>
                </Button>
              ) : (
                <TrialLesson lesson={next}>
                  <Button size="xl" variant="sona" className={button}>
                    {label}
                  </Button>
                </TrialLesson>
              )}
              <span className="text-[15px] font-semibold text-muted-foreground">
                {next.minutes} phút
              </span>
            </div>
          </>
        ) : (
          <>
            <p className="mt-4 text-3xl leading-tight font-[950] text-balance sm:text-4xl">
              Bạn đã học hết lộ trình này
            </p>
            <p className="mt-2 max-w-prose leading-relaxed">
              Chọn hướng đi tiếp: nói sâu hơn, luyện IELTS Speaking hoặc một lĩnh vực bạn cần.
            </p>
            <StartFinderDialog>
              <Button size="xl" variant="sona" className={`mt-5 self-start ${button}`}>
                Chọn hướng đi tiếp
              </Button>
            </StartFinderDialog>
          </>
        )}
        <div className="mt-auto pt-7">
          <StageStrip position={position} />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-5 gap-y-1 text-[15px]">
            <span className="text-muted-foreground">
              {current ? current.stage.title : `${position.done}/${position.total} bài`}
              {leftovers.length > 0 && ` · còn ${leftovers.length} bài ở chặng trước`}
            </span>
            {next && (
              <StartFinderDialog>
                <Button variant="link" className="h-auto p-0 text-[15px] font-bold underline">
                  Đổi lộ trình
                </Button>
              </StartFinderDialog>
            )}
          </div>
        </div>
      </div>
      <img
        src={`/study/places/${place}/scene.webp`}
        alt=""
        width={1600}
        height={900}
        className="h-36 w-full object-cover object-[100%_75%] max-md:order-first md:h-full"
      />
    </div>
  );
}
