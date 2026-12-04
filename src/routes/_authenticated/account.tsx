import { useState, type FormEvent, type ReactNode } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { KeyRound, Loader2, LogOut, Mail, ShieldAlert, Target, UserRound } from "lucide-react";
import { toast } from "sonner";

import { TrackIcon } from "@/components/learn/bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TRACKS } from "@/data/curriculum";
import { useAuth, useSignOut } from "@/hooks/use-auth";
import {
  isLegacyEmail,
  updatePassword,
  upgradeLegacyAccount,
  validateEmail,
  validatePassword,
} from "@/lib/account";
import { DAILY_GOALS, DEFAULT_DAILY_XP, savePrefs, usePrefs } from "@/lib/preferences";
import { useProfile } from "@/lib/progress";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/account")({
  head: () => ({
    meta: [
      { title: "Tài khoản · Sonevo" },
      {
        name: "description",
        content: "Quản lý tài khoản, mục tiêu học mỗi ngày và lộ trình chính.",
      },
    ],
  }),
  component: AccountPage,
});

function AccountPage() {
  const { user } = useAuth();
  const profile = useProfile();
  const prefs = usePrefs();
  const signOut = useSignOut();
  const legacy = isLegacyEmail(user?.email);
  const [saving, setSaving] = useState<string | null>(null);

  const save = async (key: string, patch: Parameters<typeof savePrefs>[1]) => {
    setSaving(key);
    try {
      await savePrefs(prefs, patch);
      toast.success("Đã lưu");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Không lưu được");
    } finally {
      setSaving(null);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex items-center gap-4">
        <span className="bg-brand inline-flex size-16 items-center justify-center rounded-3xl text-white">
          <UserRound className="size-8" />
        </span>
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-extrabold">
            {profile.data?.display_name ?? "Tài khoản"}
          </h1>
          <p className="truncate text-sm text-muted-foreground">
            {legacy ? "Tài khoản tên + PIN (phiên bản cũ)" : user?.email}
          </p>
        </div>
      </header>

      {legacy && <UpgradeCard />}

      <Card title="Mục tiêu mỗi ngày" icon={<Target className="size-5" />}>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {DAILY_GOALS.map((g) => {
            const active = (prefs.dailyXp ?? DEFAULT_DAILY_XP) === g.xp;
            return (
              <button
                key={g.xp}
                type="button"
                disabled={saving === "goal"}
                onClick={() => void save("goal", { dailyXp: g.xp })}
                className={cn(
                  "rounded-2xl border-2 p-3 text-left",
                  active
                    ? "border-primary bg-primary-soft"
                    : "border-border hover:border-primary/40",
                )}
              >
                <p className="font-extrabold">{g.minutes} phút</p>
                <p className="text-xs text-muted-foreground">
                  {g.label} · {g.xp} XP
                </p>
              </button>
            );
          })}
        </div>
      </Card>

      <Card title="Lộ trình chính" icon={<UserRound className="size-5" />}>
        <div className="grid gap-2 sm:grid-cols-2">
          {TRACKS.filter((t) => t.status !== "soon").map((t) => {
            const active = (prefs.track ?? "core") === t.id;
            return (
              <button
                key={t.id}
                type="button"
                disabled={saving === "track"}
                onClick={() => void save("track", { track: t.id })}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border-2 p-3 text-left",
                  active
                    ? "border-primary bg-primary-soft"
                    : "border-border hover:border-primary/40",
                )}
              >
                <TrackIcon track={t} size="sm" />
                <span className="min-w-0">
                  <span className="block truncate font-bold">{t.title}</span>
                  <span className="block truncate text-xs text-muted-foreground">{t.levels}</span>
                </span>
              </button>
            );
          })}
        </div>
      </Card>

      {!legacy && <PasswordCard />}

      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => void save("onboard", { onboarded: false })}>
          Làm lại khảo sát mục tiêu
        </Button>
        <Button variant="ghost" onClick={() => void signOut()}>
          <LogOut /> Đăng xuất
        </Button>
      </div>
    </div>
  );
}

function Card({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-3xl border bg-card p-5 shadow-card">
      <h2 className="mb-4 flex items-center gap-2 font-extrabold">
        <span className="text-primary">{icon}</span> {title}
      </h2>
      {children}
    </section>
  );
}

function PasswordCard() {
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const err = validatePassword(pw);
    if (err) {
      toast.error(err);
      return;
    }
    setBusy(true);
    try {
      await updatePassword(pw);
      setPw("");
      toast.success("Đã đổi mật khẩu");
    } catch (e2) {
      toast.error(e2 instanceof Error ? e2.message : "Không đổi được mật khẩu");
    } finally {
      setBusy(false);
    }
  };
  return (
    <Card title="Đổi mật khẩu" icon={<KeyRound className="size-5" />}>
      <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row">
        <Input
          type="password"
          autoComplete="new-password"
          placeholder="Mật khẩu mới (≥ 8 ký tự, có chữ và số)"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          className="h-11 rounded-xl border-2"
        />
        <Button type="submit" disabled={busy} className="h-11">
          {busy && <Loader2 className="animate-spin" />} Lưu
        </Button>
      </form>
    </Card>
  );
}

function UpgradeCard() {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const err = validateEmail(email) ?? validatePassword(pw);
    if (err) {
      toast.error(err);
      return;
    }
    setBusy(true);
    try {
      await upgradeLegacyAccount(email, pw);
      setSent(true);
    } catch (e2) {
      toast.error(e2 instanceof Error ? e2.message : "Không cập nhật được");
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="rounded-3xl border-2 border-lime bg-accent-soft p-5">
      <h2 className="flex items-center gap-2 font-extrabold">
        <ShieldAlert className="size-5" /> Bảo vệ tài khoản bằng email
      </h2>
      <p className="mt-1 text-sm">
        Tài khoản tên + PIN không thể khôi phục khi quên PIN. Thêm email và mật khẩu để đăng nhập an
        toàn hơn – toàn bộ tiến độ được giữ nguyên.
      </p>
      {sent ? (
        <p className="mt-3 rounded-xl bg-card p-3 text-sm">
          Đã gửi email xác nhận tới <b>{email}</b>. Sau khi bấm liên kết trong email, hãy đăng nhập
          bằng email và mật khẩu mới.
        </p>
      ) : (
        <form onSubmit={submit} className="mt-3 grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
          <div>
            <Label htmlFor="up-email" className="sr-only">
              Email
            </Label>
            <Input
              id="up-email"
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11 rounded-xl border-2 bg-card"
            />
          </div>
          <div>
            <Label htmlFor="up-pw" className="sr-only">
              Mật khẩu
            </Label>
            <Input
              id="up-pw"
              type="password"
              autoComplete="new-password"
              placeholder="Mật khẩu mới"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              className="h-11 rounded-xl border-2 bg-card"
            />
          </div>
          <Button type="submit" disabled={busy} className="h-11">
            {busy ? <Loader2 className="animate-spin" /> : <Mail />} Cập nhật
          </Button>
        </form>
      )}
    </section>
  );
}
