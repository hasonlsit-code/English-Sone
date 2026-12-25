import type { ReactNode } from "react";

import type { PetConfig } from "@/lib/pet";
import { cn } from "@/lib/utils";
import { useThreeStage } from "./useThreeStage";

const loadCrew = () => import("./crewScene");

interface CrewCanvasProps {
  pets: readonly PetConfig[];
  active: number;
  className?: string;
  /** Shown until the scene is ready, or for good when WebGL is unavailable. */
  fallback: ReactNode;
}

/** The four companions on the meadow. Purely visual: controls live in the page. */
export function CrewCanvas({ pets, active, className, fallback }: CrewCanvasProps) {
  const { hostRef, ready } = useThreeStage(loadCrew, { pets, active }, true);
  return (
    <div aria-hidden ref={hostRef} className={cn("relative", className)}>
      {!ready && fallback}
    </div>
  );
}
