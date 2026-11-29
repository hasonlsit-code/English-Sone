import { Volume2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { speak } from "@/lib/speech";
import { cn } from "@/lib/utils";

export function SpeakButton({
  text,
  label,
  className,
  size = "icon",
}: {
  text: string;
  label?: string;
  className?: string;
  size?: "icon" | "sm";
}) {
  return (
    <Button
      type="button"
      variant="secondary"
      size={size}
      className={cn("shrink-0 rounded-full", className)}
      aria-label={label ?? `Nghe phát âm: ${text}`}
      onClick={(e) => {
        e.stopPropagation();
        speak(text);
      }}
    >
      <Volume2 />
      {size === "sm" && (label ?? "Nghe")}
    </Button>
  );
}
