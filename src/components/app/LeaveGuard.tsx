import { useBlocker } from "@tanstack/react-router";
import { DoorOpen } from "lucide-react";

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

interface Props {
  /** Block leaving while true (a session is in progress and not saved yet). */
  when: boolean;
  title?: string;
  description?: string;
}

const sameSearch = (a: unknown, b: unknown) => JSON.stringify(a ?? {}) === JSON.stringify(b ?? {});

/**
 * Ask before leaving an unfinished learning session: in-app navigation (links, back button,
 * sign-out) shows a confirm dialog; reloading or closing the tab shows the browser's prompt.
 */
export function LeaveGuard({
  when,
  title = "Thoát khi chưa học xong?",
  description = "Bạn đang làm dở bài này. Nếu thoát bây giờ, kết quả của lượt học sẽ không được lưu.",
}: Props) {
  const blocker = useBlocker({
    shouldBlockFn: ({ current, next }) =>
      current.pathname !== next.pathname || !sameSearch(current.search, next.search),
    enableBeforeUnload: when,
    disabled: !when,
    withResolver: true,
  });

  return (
    <AlertDialog
      open={blocker.status === "blocked"}
      onOpenChange={(open) => {
        if (!open) blocker.reset?.();
      }}
    >
      <AlertDialogContent className="max-w-sm rounded-3xl">
        <AlertDialogHeader className="items-center text-center sm:text-center">
          <span className="mb-1 inline-flex size-14 items-center justify-center rounded-2xl bg-accent-soft text-accent">
            <DoorOpen className="size-7" />
          </span>
          <AlertDialogTitle className="text-xl font-extrabold">{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-2 sm:flex-col sm:space-x-0 [&>*]:sm:ml-0">
          <Button size="lg" className="w-full" onClick={() => blocker.reset?.()}>
            Tiếp tục học
          </Button>
          <Button
            size="lg"
            variant="ghost"
            className="w-full text-destructive hover:bg-destructive-soft hover:text-destructive"
            onClick={() => blocker.proceed?.()}
          >
            Thoát, bỏ lượt học này
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
