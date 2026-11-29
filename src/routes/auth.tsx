import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { KeyRound, Loader2, ShieldAlert, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/use-auth";
import { isValidPin, signInAccount, signUpAccount, validateName, NAME_MAX } from "@/lib/account";

type AuthSearch = { redirect?: string };

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): AuthSearch => {
    const r = s["redirect"];
    return typeof r === "string" ? { redirect: r } : {};
  },
  head: () => ({
    meta: [
      { title: "Đăng nhập · Game Học Tiếng Anh 3000 Từ" },
      { name: "description", content: "Đăng nhập bằng tên và mã PIN 4 số để lưu tiến độ học 3000 từ tiếng Anh." },
      { property: "og:title", content: "Đăng nhập · Game Học Tiếng Anh 3000 Từ" },
      { property: "og:description", content: "Tạo tài khoản với tên hiển thị và mã PIN 4 số, học trên mọi thiết bị." },
    ],
  }),
  component: AuthPage,
});

function safeRedirect(r: string | undefined) {
  if (!r) return "/";
  try {
    const u = new URL(r, window.location.origin);
    if (u.origin !== window.location.origin || u.pathname.startsWith("/auth")) return "/";
    return u.pathname + u.search;
  } catch {
    return "/";
  }
}

function PinInput({ id, value, onChange, label }: { id: string; value: string; onChange: (v: string) => void; label: string }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="password"
        inputMode="numeric"
        autoComplete="off"
        pattern="[0-9]*"
        maxLength={4}
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 4))}
        placeholder="••••"
        className="h-14 rounded-2xl border-2 bg-card text-center text-2xl font-bold tracking-[0.6em]"
      />
    </div>
  );
}

function AuthPage() {
  const { user, loading } = useAuth();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [tab, setTab] = useState("login");
  const [name, setName] = useState("");
  const [pin, setPin] = useState("");
  const [pin2, setPin2] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && user) void navigate({ to: safeRedirect(search.redirect), replace: true });
  }, [user, loading, navigate, search.redirect]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const nameErr = validateName(name);
    if (nameErr) return setError(nameErr);
    if (!isValidPin(pin)) return setError("Mã PIN phải gồm đúng 4 chữ số.");
    if (tab === "signup" && pin !== pin2) return setError("Hai mã PIN không khớp.");
    setBusy(true);
    try {
      if (tab === "signup") await signUpAccount(name, pin);
      else await signInAccount(name, pin);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Có lỗi xảy ra, vui lòng thử lại.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md">
      <div className="bg-hero mb-5 rounded-3xl p-6 text-primary-foreground shadow-pop">
        <p className="text-sm font-semibold opacity-90">Chào mừng bạn!</p>
        <h1 className="mt-1 text-2xl font-extrabold">Học 3000 từ tiếng Anh mỗi ngày</h1>
        <p className="mt-1 text-sm opacity-90">Đăng nhập trên bất kỳ thiết bị nào để tiếp tục tiến độ của bạn.</p>
      </div>

      <Tabs value={tab} onValueChange={(v) => { setTab(v); setError(null); }}>
        <TabsList className="grid h-12 w-full grid-cols-2 rounded-2xl">
          <TabsTrigger value="login" className="rounded-xl font-semibold">Đăng nhập</TabsTrigger>
          <TabsTrigger value="signup" className="rounded-xl font-semibold">Tạo tài khoản</TabsTrigger>
        </TabsList>
        <form onSubmit={submit} className="mt-4 space-y-4 rounded-3xl border bg-card p-5 shadow-card">
          <div className="space-y-1.5">
            <Label htmlFor="name" className="flex items-center gap-1.5"><UserRound className="size-4" /> Tên hiển thị</Label>
            <Input
              id="name"
              value={name}
              maxLength={NAME_MAX}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ví dụ: Nguyễn Minh Anh"
              autoComplete="username"
              className="h-12 rounded-2xl border-2 text-base"
            />
            <TabsContent value="signup" className="mt-0">
              <p className="text-xs text-muted-foreground">Tên sẽ hiện trên bảng xếp hạng của lớp. Dùng đúng tên này khi đăng nhập.</p>
            </TabsContent>
          </div>
          <PinInput id="pin" value={pin} onChange={setPin} label="Mã PIN (4 số)" />
          <TabsContent value="signup" className="mt-0">
            <PinInput id="pin2" value={pin2} onChange={setPin2} label="Nhập lại mã PIN" />
          </TabsContent>
          {error && (
            <p role="alert" className="rounded-xl bg-destructive-soft p-3 text-sm font-medium text-destructive">{error}</p>
          )}
          <Button type="submit" size="lg" className="w-full" disabled={busy}>
            {busy ? <Loader2 className="animate-spin" /> : <KeyRound />}
            {tab === "signup" ? "Tạo tài khoản" : "Đăng nhập"}
          </Button>
        </form>
      </Tabs>

      <div className="mt-4 flex gap-3 rounded-2xl border border-accent bg-accent-soft p-4 text-sm text-accent-foreground">
        <ShieldAlert className="mt-0.5 size-5 shrink-0" />
        <p>
          <b>Lưu ý:</b> Nếu quên mã PIN, ứng dụng <b>không có cách khôi phục tự động</b>. Hãy ghi nhớ hoặc ghi lại mã PIN
          của bạn ở nơi an toàn. Mã PIN chỉ được lưu dưới dạng mã hóa, không ai xem được.
        </p>
      </div>
    </div>
  );
}
