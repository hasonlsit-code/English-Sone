import { useState } from "react";
import { Play } from "lucide-react";

import { StartFinderDialog } from "@/components/learn/StartFinderDialog";
import { TrialLesson } from "@/components/learn/TrialLesson";
import { CrewCanvas } from "@/components/three/WorldCanvas";
import { Button } from "@/components/ui/button";
import type { Lesson } from "@/data/curriculum";
import type { PetConfig } from "@/lib/pet";
import { CORRECTIONS, RedPen } from "./RedPen";

/** The companions a learner can pick after signing up, dressed for the front page. */
export const CREW: readonly PetConfig[] = [
  { species: "owl", name: "Kiki", color: "cream", accessory: "scarf", aura: "books" },
  { species: "fox", name: "Milo", color: "tangerine", accessory: "headphones", aura: "stars" },
  { species: "cat", name: "Mochi", color: "honey", accessory: "glasses", aura: "fireflies" },
  { species: "dragon", name: "Bơ", color: "emerald", accessory: "crown", aura: "flames" },
];

export function WorldHero({ lesson }: { lesson: Lesson }) {
  const [turn, setTurn] = useState(0);
  const next = () => setTurn((n) => n + 1);
  const pet = turn % CREW.length;

  return (
    <section className="world-hero bleed -mt-5 sm:-mt-7">
      <div className="world-hero-art" aria-hidden />
      <div className="world-hero-grid">
        <div className="world-hero-copy">
          <h1 className="text-[clamp(2.6rem,5.1vw,4.75rem)] leading-[1.08] font-[1000] tracking-[-0.03em] text-balance">
            Học bao năm rồi, giờ nói ra thôi.
          </h1>
          <p className="mt-5 max-w-[29rem] text-lg leading-relaxed font-semibold text-(--world-body) sm:text-xl">
            Mỗi ngày 10 phút nghe, nói và để Sona sửa đúng những lỗi người Việt hay mắc.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <StartFinderDialog>
              <Button size="xl" className="brand-cta h-14 px-7 text-lg">
                Tìm điểm bắt đầu
              </Button>
            </StartFinderDialog>
            <TrialLesson lesson={lesson}>
              <Button
                size="xl"
                className="h-14 bg-white px-6 text-base text-ink shadow-card hover:bg-[#fff0e2]"
              >
                <Play className="size-5 fill-current" /> Học thử một câu
              </Button>
            </TrialLesson>
          </div>
          <p className="mt-4 text-[15px] font-semibold text-(--world-body)">
            Mất khoảng 3 phút, không cần tài khoản.
          </p>
        </div>
        <div className="world-hero-stage">
          <RedPen index={turn % CORRECTIONS.length} speaker={CREW[pet]!.name} onNext={next} />
          <CrewCanvas
            pets={CREW}
            active={pet}
            className="world-hero-canvas"
            fallback={
              <img src="/study/sona-cutout.webp" width={1126} height={932} alt="" loading="lazy" />
            }
          />
        </div>
      </div>
    </section>
  );
}
