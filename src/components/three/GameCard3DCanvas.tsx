import { Gamepad2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { useThreeStage } from "./useThreeStage";

const loadGamepad = () => import("./gamepadScene");

export function GameCard3DCanvas({
  hovered = false,
  paused = false,
  className,
}: {
  hovered?: boolean | undefined;
  paused?: boolean | undefined;
  className?: string | undefined;
}) {
  const { hostRef, ready } = useThreeStage(loadGamepad, hovered, false, paused);

  return (
    <div
      aria-hidden
      ref={hostRef}
      className={cn("relative flex items-center justify-center", className)}
    >
      {!ready && (
        <span className="inline-flex size-20 items-center justify-center rounded-3xl bg-white/15 text-honey ring-1 ring-honey/40 shadow-pop">
          <Gamepad2 className="size-10" />
        </span>
      )}
    </div>
  );
}
