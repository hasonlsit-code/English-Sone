import { useRef } from "react";

import { PET_SPECIES, type PetConfig } from "@/lib/pet";
import { cn } from "@/lib/utils";
import { useThreeStage } from "./useThreeStage";

export interface Pet3DCanvasProps {
  pet: PetConfig;
  mood?: "idle" | "happy" | "excited" | undefined;
  trackGlobalPointer?: boolean | undefined;
  interactive?: boolean | undefined;
  garden?: boolean;
  paused?: boolean | undefined;
  className?: string | undefined;
  onPetClick?: (() => void) | undefined;
}

const loadPet = () => import("./petScene");
const loadGardenPet = async () => ({ mount: (await loadPet()).mountGarden });

export function Pet3DCanvas({
  pet,
  mood = "idle",
  trackGlobalPointer = true,
  interactive = true,
  garden = false,
  paused = false,
  className,
  onPetClick,
}: Pet3DCanvasProps) {
  const hop = useRef(false);
  const { hostRef, ready } = useThreeStage(
    garden ? loadGardenPet : loadPet,
    { pet, mood, hop },
    trackGlobalPointer,
    paused,
  );
  const fallbackMeta = PET_SPECIES.find((s) => s.id === pet.species) ?? PET_SPECIES[0]!;

  const handleClick = () => {
    if (!interactive) return;
    hop.current = true;
    onPetClick?.();
  };

  return (
    <div
      ref={hostRef}
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={interactive ? `Tương tác với thú cưng ${pet.name}` : undefined}
      onClick={handleClick}
      onKeyDown={(e) => {
        if (interactive && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          if (!e.repeat) handleClick();
        }
      }}
      className={cn(
        "relative flex select-none items-center justify-center overflow-hidden rounded-2xl focus-visible:outline-2 focus-visible:outline-primary",
        interactive && "cursor-pointer",
        className,
      )}
    >
      {!ready && (
        <span
          aria-hidden
          className="pointer-events-none flex size-24 items-center justify-center rounded-full bg-white/70 text-5xl shadow-card ring-2 ring-peach/60 dark:bg-white/10"
        >
          {fallbackMeta.emoji}
        </span>
      )}
    </div>
  );
}
