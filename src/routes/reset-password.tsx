import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { KeyRound, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { updatePassword, validatePassword } from "@/lib/account";

export const Route = createFileRoute("/reset-password")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Đặt lại mật khẩu · Sonevo" },
      { name: "description", content: "Đặt mật khẩu mới cho tài khoản Sonevo." },
    ],
  }),
  component: ResetPasswordPage,
});

/** Landing page of the recovery email: Supabase signs the user in from the link, then we set a new password. */
function ResetPasswordPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const err = validatePassword(pw) ?? (pw === pw2 ? null : "Hai mật khẩu không khớp.");
    if (err) return setError(err);
    setBusy(true);
    setError(null);
    try {
      await updatePassword(pw);
      void navigate({ to: "/", replace: true });
    } catch (e2) {
      setError(e2 instanceof Error ? e2.message : "Có lỗi xảy ra.");
    } finally {
      setBusy(false);
    }
  };

  if (loading)
    return <Loader2 className="mx-auto mt-16 size-8 animate-spin text-muted-foreground" />;

  if (!user) {
    return (
      <div className="mx-auto max-w-md rounded-3xl border bg-card p-6 text-center shadow-card">
        <h1 className="text-xl font-extrabold">Liên kết không hợp lệ hoặc đã hết hạn</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Hãy yêu cầu gửi lại liên kết đặt lại mật khẩu.
        </p>
        <Button className="mt-5" asChild>
          <Link to="/auth" search={{ mode: "forgot" }}>
            Gửi lại liên kết
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-2xl font-extrabold">Đặt mật khẩu mới</h1>
      <p className="mt-1 text-sm text-muted-foreground">Cho tài khoản {user.email}</p>
      <form onSubmit={submit} className="mt-6 space-y-4 rounded-3xl border bg-card p-5 shadow-card">
        <div className="space-y-1.5">
          <Label htmlFor="pw">Mật khẩu mới</Label>
          <Input
            id="pw"
            type="password"
            autoComplete="new-password"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            className="h-12 rounded-xl border-2"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pw2">Nhập lại mật khẩu</Label>
          <Input
            id="pw2"
            type="password"
            autoComplete="new-password"
            value={pw2}
            onChange={(e) => setPw2(e.target.value)}
            className="h-12 rounded-xl border-2"
          />
        </div>
        {error && (
          <p
            role="alert"
            className="rounded-xl bg-destructive-soft p-3 text-sm font-medium text-destructive"
          >
            {error}
          </p>
        )}
        <Button type="submit" size="lg" className="w-full" disabled={busy}>
          {busy ? <Loader2 className="animate-spin" /> : <KeyRound />} Lưu mật khẩu
        </Button>
      </form>
    </div>
  );
}
