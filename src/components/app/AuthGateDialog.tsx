import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { CheckCircle2, Loader2, Lock, Sparkles } from "lucide-react";

import { SonaAvatar } from "@/components/chat/SonaAvatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { signInWithGoogle } from "@/lib/account";

export interface AuthGateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  featureTitle: string;
  featureDesc: string;
  redirectTo: string;
  highlights?: string[];
}

const DEFAULT_HIGHLIGHTS = [
  "Mở trọn 6 chế độ vận dụng: Flashcard 3D, Nghe chép, Nối cặp, Tự đặt câu & Audio Loop",
  "AI Sona chấm điểm phát âm, sửa lỗi Vietlish và nâng cấp câu cá nhân hóa",
  "Tự động lưu lịch ôn SRS, chuỗi ngày học và Sổ tay mẫu câu trên mọi thiết bị",
];

export function AuthGateDialog({
  open,
  onOpenChange,
  featureTitle,
  featureDesc,
  redirectTo,
  highlights = DEFAULT_HIGHLIGHTS,
}: AuthGateDialogProps) {
  const [googleBusy, setGoogleBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogle = async () => {
    setError(null);
    setGoogleBusy(true);
    try {
      await signInWithGoogle(redirectTo);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Chưa thể kết nối đăng nhập Google lúc này.");
      setGoogleBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92dvh] w-[calc(100%-1.5rem)] overflow-y-auto rounded-3xl border border-border bg-card p-0 shadow-pop sm:max-w-md sm:rounded-3xl">
        {/* Top warm brand header */}
        <div className="bg-mesh relative overflow-hidden px-6 pb-5 pt-6 text-white">
          <div className="bg-dots absolute inset-0 opacity-30" aria-hidden />
          <div className="relative flex items-center gap-3.5">
            <SonaAvatar className="size-14 shrink-0 ring-2 ring-white/40" />
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-extrabold text-honey">
                <Sparkles className="size-3" /> Tài khoản miễn phí 100%
              </span>
              <DialogTitle className="mt-1.5 font-display text-xl font-black leading-snug text-white">
                Mở khóa {featureTitle}
              </DialogTitle>
            </div>
          </div>
          <DialogDescription className="relative mt-2.5 text-xs leading-relaxed text-white/85 sm:text-sm">
            {featureDesc}
          </DialogDescription>
        </div>

        {/* Body */}
        <div className="space-y-4 p-6">
          <div className="rounded-2xl border border-border bg-background p-3.5">
            <p className="flex items-center gap-1.5 text-xs font-extrabold text-primary">
              <Lock className="size-3.5" /> Đăng ký 10 giây, nhận ngay:
            </p>
            <ul className="mt-2 space-y-1.5">
              {highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-xs leading-relaxed text-foreground"
                >
                  <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-success" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-destructive/20 bg-destructive-soft p-3 text-xs font-semibold text-destructive"
            >
              {error}
            </p>
          )}

          <div className="space-y-2.5">
            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={googleBusy}
              onClick={() => void handleGoogle()}
              className="w-full gap-2.5 bg-background font-bold"
            >
              {googleBusy ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <svg viewBox="0 0 24 24" className="size-4 shrink-0" aria-hidden>
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
              )}
              Tiếp tục nhanh với Google
            </Button>

            <Button size="lg" className="w-full font-extrabold" asChild>
              <Link
                to="/auth"
                search={{ mode: "signup", redirect: redirectTo }}
                onClick={() => onOpenChange(false)}
              >
                Tạo tài khoản miễn phí bằng Email
              </Link>
            </Button>

            <div className="flex items-center justify-between pt-1 text-xs">
              <Link
                to="/auth"
                search={{ mode: "login", redirect: redirectTo }}
                onClick={() => onOpenChange(false)}
                className="font-bold text-primary hover:underline"
              >
                Đã có tài khoản? Đăng nhập
              </Link>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="font-semibold text-muted-foreground hover:text-foreground"
              >
                Để sau
              </button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
