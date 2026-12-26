import { useState, type ReactElement } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { useAuth } from "@/hooks/use-auth";
import { useLearningPath } from "@/hooks/use-learning-path";
import {
  announceGuestDiagnosis,
  clearGuestDiagnosis,
  readGuestDiagnosis,
  saveGuestDiagnosis,
} from "@/lib/guest-trial";
import { resolvePosition, type PathId } from "@/lib/paths";
import {
  beginnerResult,
  prefsFromResult,
  resultLesson,
  type PlacementResult,
} from "@/lib/placement";
import { savePrefs } from "@/lib/preferences";
import { StartFinder } from "./StartFinder";
import { TrialLesson } from "./TrialLesson";

const PANEL =
  "max-h-[92dvh] w-[calc(100%-1.5rem)] gap-0 overflow-y-auto rounded-3xl bg-card p-5 sm:max-w-lg sm:rounded-3xl sm:p-7";

/** Opens the starting-point questions, for visitors and for members who want another path. */
export function StartFinderDialog({
  path,
  children,
}: {
  /** Way in already chosen by the control that opens this. */
  path?: PathId | undefined;
  children: ReactElement;
}) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const change = (next: boolean) => {
    setOpen(next);
    if (!next && !user) announceGuestDiagnosis();
  };
  return (
    <Dialog open={open} onOpenChange={change}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className={PANEL}>
        {user ? (
          <StartFinder
            initialPath={path}
            actions={(result) => <MemberActions result={result} onSaved={() => change(false)} />}
          />
        ) : (
          <StartFinder
            initialPath={path}
            saved={readGuestDiagnosis()}
            onResult={saveGuestDiagnosis}
            actions={(result) => <VisitorActions result={result} onLeave={() => change(false)} />}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function VisitorActions({ result, onLeave }: { result: PlacementResult; onLeave: () => void }) {
  const lesson = resultLesson(result);
  return (
    <>
      <TrialLesson lesson={lesson}>
        <Button size="xl" variant="sona" className="h-auto min-h-13 w-full py-2 whitespace-normal">
          Học thử bài đầu: {lesson.titleVi} <ArrowRight />
        </Button>
      </TrialLesson>
      <div className="grid gap-2 sm:grid-cols-2">
        <Button size="lg" variant="outline" asChild>
          <Link
            to="/auth"
            search={{ mode: "signup", redirect: `/talk/${lesson.id}` }}
            onClick={onLeave}
          >
            Tạo tài khoản
          </Link>
        </Button>
        <Button size="lg" variant="outline" asChild>
          <Link to="/learn" onClick={onLeave}>
            Xem cả lộ trình
          </Link>
        </Button>
      </div>
    </>
  );
}

function MemberActions({ result, onSaved }: { result: PlacementResult; onSaved: () => void }) {
  const { prefs, scores } = useLearningPath();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  // Lessons already passed stay passed on the new path.
  const next = resolvePosition(result, scores)?.next;

  const save = async () => {
    setBusy(true);
    try {
      await savePrefs(prefs, prefsFromResult(result));
      clearGuestDiagnosis();
      onSaved();
      if (next) await navigate({ to: "/talk/$lessonId", params: { lessonId: next.id } });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Không lưu được");
      setBusy(false);
    }
  };

  return (
    <Button
      size="xl"
      variant="sona"
      disabled={busy}
      onClick={() => void save()}
      className="h-auto min-h-13 w-full py-2 whitespace-normal"
    >
      {busy && <Loader2 className="animate-spin" />}
      {next
        ? `${Object.keys(scores).length > 0 ? "Học tiếp" : "Học bài đầu tiên"}: ${next.titleVi}`
        : "Theo lộ trình này"}
    </Button>
  );
}

/** First-time setup. Closing it before the end still leaves the member on the beginner path. */
export function Onboarding({ open, onDone }: { open: boolean; onDone: () => void }) {
  const { prefs } = useLearningPath();
  const [result, setResult] = useState<PlacementResult>();

  const dismiss = () => {
    onDone();
    void savePrefs(prefs, prefsFromResult(result ?? beginnerResult("start"))).catch(() => {});
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && dismiss()}>
      <DialogContent className={PANEL}>
        <StartFinder
          onResult={setResult}
          actions={(r) => <MemberActions result={r} onSaved={onDone} />}
        />
      </DialogContent>
    </Dialog>
  );
}
