import { Progress } from "@/components/ui/progress";

export function GameProgress({ current, total, label }: { current: number; total: number; label: string }) {
  return (
    <div className="mb-4">
      <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-muted-foreground">
        <span>{label}</span>
        <span>
          {Math.min(current + 1, total)}/{total}
        </span>
      </div>
      <Progress value={(current / Math.max(1, total)) * 100} className="h-2 bg-muted" />
    </div>
  );
}
