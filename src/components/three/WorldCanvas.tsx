import type { ReactNode } from "react";

import type { PetConfig } from "@/lib/pet";
import { cn } from "@/lib/utils";
import { useThreeStage } from "./useThreeStage";

const loadCrew = () => import("./crewScene");
const loadIslands = () => import("./islandScene");
const loadIsland = async () => ({ mount: (await loadIslands()).mountOne });

interface CanvasProps {
  className?: string;
  /** Shown until the scene is ready, or for good when WebGL is unavailable. */
  fallback: ReactNode;
}

/** The four companions on the meadow. Purely visual: controls live in the page. */
export function CrewCanvas({
  pets,
  active,
  className,
  fallback,
}: CanvasProps & { pets: readonly PetConfig[]; active: number }) {
  const { hostRef, ready } = useThreeStage(loadCrew, { pets, active }, true);
  return (
    <div aria-hidden ref={hostRef} className={cn("relative", className)}>
      {!ready && fallback}
    </div>
  );
}

/** All course islands in a ring, with the chosen one in front. */
export function IslandsCanvas({
  ids,
  active,
  className,
  fallback,
}: CanvasProps & { ids: readonly string[]; active: number }) {
  const { hostRef, ready } = useThreeStage(loadIslands, { ids, active }, true);
  return (
    <div aria-hidden ref={hostRef} className={cn("relative", className)}>
      {!ready && fallback}
    </div>
  );
}

/** The island of one course. Give it a `key` when the course can change. */
export function IslandCanvas({ id, className, fallback }: CanvasProps & { id: string }) {
  const { hostRef, ready } = useThreeStage(loadIsland, { ids: [id], active: 0 }, true);
  return (
    <div aria-hidden ref={hostRef} className={cn("relative", className)}>
      {!ready && fallback}
    </div>
  );
}
