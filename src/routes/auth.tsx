import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Mail,
  MailCheck,
  Sparkles,
  UserRound,
} from "lucide-react";

import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import {
  NAME_MAX,
  isValidPin,
  sendPasswordReset,
  signInLegacy,
  signInWithEmail,
  signUpWithEmail,
  validateEmail,
  validateName,
  validatePassword,
} from "@/lib/account";
import { cn } from "@/lib/utils";

type Mode = "login" | "signup" | "forgot" | "legacy";
type AuthSearch = { redirect?: string; mode?: Mode };
const MODES: Mode[] = ["login", "signup", "forgot", "legacy"];

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): AuthSearch => {
    const out: AuthSearch = {};
    if (typeof s["redirect"] === "string") out.redirect = s["redirect"];
    if (typeof s["mode"] === "string" && (MODES as string[]).includes(s["mode"]))
      out.mode = s["mode"] as Mode;
    return out;
  },
  head: () => ({
    meta: [
      { title: "Đăng nhập · Sonevo" },
      {
        name: "description",
        content:
          "Đăng nhập hoặc tạo tài khoản Sonevo để lưu lộ trình và tiến độ học tiếng Anh trên mọi thiết bị.",
      },
      { property: "og:title", content: "Đăng nhập · Sonevo" },
      {
        property: "og:description",
        content: "Tạo tài khoản miễn phí, học tiếng Anh giao tiếp theo lộ trình.",
      },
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

const BENEFITS = [
  "Lộ trình giao tiếp 18 bài từ A1 → A2",
  "4 lộ trình chuyên ngành: ngân hàng, IT, du lịch, công sở",
  "Nhập vai hội thoại & luyện nói với micro",
  "Tiến độ được lưu an toàn, học trên mọi thiết bị",
];

function AuthPage() {
  const { user, loading } = useAuth();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const mode: Mode = search.mode ?? "login";

  useEffect(() => {
    if (!loading && user) void navigate({ to: safeRedirect(search.redirect), replace: true });
  }, [user, loading, navigate, search.redirect]);

  const setMode = (m: Mode) =>
    void navigate({ to: "/auth", search: { ...search, mode: m }, replace: true });

  return (
    <div className="mx-auto grid max-w-5xl items-stretch gap-6 lg:grid-cols-2">
      <aside className="bg-hero relative hidden overflow-hidden rounded-[2rem] p-10 text-white shadow-pop lg:block">
        <div className="bg-dots absolute inset-0 opacity-60" aria-hidden />
        <div
          className="absolute -bottom-24 -right-24 size-80 rounded-full bg-primary/40 blur-3xl"
          aria-hidden
        />
        <div className="relative">
          <Logo tone="light" tagline />
          <h2 className="mt-12 text-3xl font-extrabold leading-tight">
            Nói tiếng Anh tự tin
            <br />
            <span className="text-lime">từng bước một.</span>
          </h2>
          <p className="mt-3 max-w-sm text-white/75">
            Mỗi ngày 10 phút với hội thoại thực tế, nhập vai và ôn tập đúng lúc.
          </p>
          <ul className="mt-8 space-y-3">
            {BENEFITS.map((b) => (
              <li key={b} className="flex items-start gap-3 text-sm text-white/90">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-lime" /> {b}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <section className="mx-auto w-full max-w-md py-2 lg:py-8">
        {mode === "login" && <LoginForm onMode={setMode} />}
        {mode === "signup" && <SignupForm onMode={setMode} />}
        {mode === "forgot" && <ForgotForm onMode={setMode} />}
        {mode === "legacy" && <LegacyForm onMode={setMode} />}
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ shared bits */

function Heading({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-extrabold text-foreground sm:text-3xl">{title}</h1>
      <p className="mt-1.5 text-sm text-muted-foreground">{sub}</p>
    </div>
  );
}

function Field({
  id,
  label,
  icon,
  children,
  hint,
}: {
  id: string;
  label: string;
  icon?: ReactNode;
  children: ReactNode;
  hint?: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="flex items-center gap-1.5 text-sm font-semibold">
        {icon} {label}
      </Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

const inputCls =
  "h-12 rounded-xl border-2 bg-card text-base focus-visible:border-primary focus-visible:ring-0";

function PasswordInput({
  id,
  value,
  onChange,
  autoComplete,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input
        id={id}
        type={show ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        className={cn(inputCls, "pr-12")}
        placeholder="••••••••"
      />
      <button
        type="button"
        onClick={() => setShow(!show)}
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-muted-foreground hover:bg-muted"
        aria-label={show ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
      >
        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}

function ErrorBox({ error }: { error: string | null }) {
  if (!error) return null;
  return (
    <p
      role="alert"
      className="rounded-xl bg-destructive-soft p-3 text-sm font-medium text-destructive"
    >
      {error}
    </p>
  );
}

function useSubmit() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const run = async (fn: () => Promise<void>) => {
    setError(null);
    setBusy(true);
    try {
      await fn();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Có lỗi xảy ra, vui lòng thử lại.");
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, setError, run };
}

/* ------------------------------------------------------------------ forms */

function LoginForm({ onMode }: { onMode: (m: Mode) => void }) {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const { busy, error, setError, run } = useSubmit();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const err = validateEmail(email) ?? (pw ? null : "Hãy nhập mật khẩu");
    if (err) return setError(err);
    void run(() => signInWithEmail(email, pw));
  };

  return (
    <>
      <Heading title="Chào mừng trở lại 👋" sub="Đăng nhập để tiếp tục lộ trình của bạn." />
      <form onSubmit={submit} className="space-y-4">
        <Field id="email" label="Email" icon={<Mail className="size-4" />}>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            placeholder="ban@email.com"
            className={inputCls}
          />
        </Field>
        <Field id="password" label="Mật khẩu" icon={<KeyRound className="size-4" />}>
          <PasswordInput
            id="password"
            value={pw}
            onChange={setPw}
            autoComplete="current-password"
          />
        </Field>
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => onMode("forgot")}
            className="text-sm font-semibold text-primary hover:underline"
          >
            Quên mật khẩu?
          </button>
        </div>
        <ErrorBox error={error} />
        <Button type="submit" size="lg" className="w-full" disabled={busy}>
          {busy && <Loader2 className="animate-spin" />} Đăng nhập
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Chưa có tài khoản?{" "}
        <button
          type="button"
          onClick={() => onMode("signup")}
          className="font-bold text-primary hover:underline"
        >
          Đăng ký miễn phí
        </button>
      </p>
      <p className="mt-3 text-center text-xs text-muted-foreground">
        Dùng tài khoản cũ (tên + mã PIN)?{" "}
        <button
          type="button"
          onClick={() => onMode("legacy")}
          className="font-semibold text-foreground underline-offset-2 hover:underline"
        >
          Đăng nhập tại đây
        </button>
      </p>
    </>
  );
}

function SignupForm({ onMode }: { onMode: (m: Mode) => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const { busy, error, setError, run } = useSubmit();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const err = validateName(name) ?? validateEmail(email) ?? validatePassword(pw);
    if (err) return setError(err);
    void run(async () => {
      const r = await signUpWithEmail(name, email, pw);
      if (r.status === "confirm_email") setSentTo(r.email);
    });
  };

  if (sentTo) {
    return (
      <div className="rounded-3xl border bg-card p-6 text-center shadow-card">
        <span className="mx-auto inline-flex size-14 items-center justify-center rounded-2xl bg-accent-soft text-navy">
          <MailCheck className="size-7" />
        </span>
        <h1 className="mt-4 text-xl font-extrabold">Kiểm tra hộp thư của bạn</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Chúng tôi đã gửi liên kết xác nhận tới <b className="text-foreground">{sentTo}</b>. Bấm
          vào liên kết để kích hoạt tài khoản, rồi quay lại đăng nhập.
        </p>
        <Button className="mt-5 w-full" size="lg" onClick={() => onMode("login")}>
          Về trang đăng nhập
        </Button>
      </div>
    );
  }

  const pwStrength = !pw
    ? 0
    : validatePassword(pw)
      ? 1
      : pw.length >= 12 && /[^A-Za-z0-9]/.test(pw)
        ? 3
        : 2;

  return (
    <>
      <Heading title="Tạo tài khoản Sonevo" sub="Miễn phí. Lưu tiến độ và học trên mọi thiết bị." />
      <form onSubmit={submit} className="space-y-4">
        <Field
          id="name"
          label="Tên hiển thị"
          icon={<UserRound className="size-4" />}
          hint="Tên này hiện trên bảng xếp hạng."
        >
          <Input
            id="name"
            value={name}
            maxLength={NAME_MAX}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            placeholder="Ví dụ: Nguyễn Minh Anh"
            className={inputCls}
          />
        </Field>
        <Field id="email" label="Email" icon={<Mail className="size-4" />}>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            placeholder="ban@email.com"
            className={inputCls}
          />
        </Field>
        <Field
          id="password"
          label="Mật khẩu"
          icon={<KeyRound className="size-4" />}
          hint="Tối thiểu 8 ký tự, gồm cả chữ và số."
        >
          <PasswordInput id="password" value={pw} onChange={setPw} autoComplete="new-password" />
          <div className="flex gap-1 pt-1" aria-hidden>
            {[1, 2, 3].map((i) => (
              <span
                key={i}
                className={cn(
                  "h-1 flex-1 rounded-full",
                  pwStrength >= i
                    ? pwStrength === 1
                      ? "bg-destructive"
                      : pwStrength === 2
                        ? "bg-primary"
                        : "bg-success"
                    : "bg-muted",
                )}
              />
            ))}
          </div>
        </Field>
        <ErrorBox error={error} />
        <Button type="submit" size="lg" className="w-full" disabled={busy}>
          {busy ? <Loader2 className="animate-spin" /> : <Sparkles />} Tạo tài khoản
        </Button>
        <p className="text-center text-xs text-muted-foreground">
          Bằng việc đăng ký, bạn đồng ý để Sonevo lưu tiến độ học tập của bạn.
        </p>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Đã có tài khoản?{" "}
        <button
          type="button"
          onClick={() => onMode("login")}
          className="font-bold text-primary hover:underline"
        >
          Đăng nhập
        </button>
      </p>
    </>
  );
}

function ForgotForm({ onMode }: { onMode: (m: Mode) => void }) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const { busy, error, setError, run } = useSubmit();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const err = validateEmail(email);
    if (err) return setError(err);
    void run(async () => {
      await sendPasswordReset(email);
      setSent(true);
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={() => onMode("login")}
        className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Quay lại
      </button>
      <Heading
        title="Quên mật khẩu"
        sub="Nhập email đã đăng ký, chúng tôi sẽ gửi liên kết đặt lại mật khẩu."
      />
      {sent ? (
        <div className="rounded-2xl border border-success/30 bg-success-soft p-4 text-sm">
          Nếu email <b>{email}</b> đã đăng ký, bạn sẽ nhận được liên kết trong vài phút. Hãy kiểm
          tra cả mục Spam.
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <Field id="email" label="Email" icon={<Mail className="size-4" />}>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              placeholder="ban@email.com"
              className={inputCls}
            />
          </Field>
          <ErrorBox error={error} />
          <Button type="submit" size="lg" className="w-full" disabled={busy}>
            {busy && <Loader2 className="animate-spin" />} Gửi liên kết
          </Button>
        </form>
      )}
    </>
  );
}

function LegacyForm({ onMode }: { onMode: (m: Mode) => void }) {
  const [name, setName] = useState("");
  const [pin, setPin] = useState("");
  const { busy, error, setError, run } = useSubmit();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (validateName(name)) return setError("Hãy nhập đúng tên đã đăng ký.");
    if (!isValidPin(pin)) return setError("Mã PIN phải gồm đúng 4 chữ số.");
    void run(() => signInLegacy(name, pin));
  };

  return (
    <>
      <button
        type="button"
        onClick={() => onMode("login")}
        className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Quay lại
      </button>
      <Heading
        title="Tài khoản cũ (tên + PIN)"
        sub="Dành cho tài khoản tạo từ phiên bản trước. Sau khi đăng nhập, hãy thêm email trong mục Tài khoản để bảo mật hơn."
      />
      <form onSubmit={submit} className="space-y-4">
        <Field id="name" label="Tên hiển thị" icon={<UserRound className="size-4" />}>
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="username"
            className={inputCls}
          />
        </Field>
        <Field id="pin" label="Mã PIN (4 số)" icon={<KeyRound className="size-4" />}>
          <Input
            id="pin"
            type="password"
            inputMode="numeric"
            maxLength={4}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
            className={cn(inputCls, "text-center text-2xl font-bold tracking-[0.6em]")}
            placeholder="••••"
          />
        </Field>
        <ErrorBox error={error} />
        <Button type="submit" size="lg" className="w-full" disabled={busy}>
          {busy && <Loader2 className="animate-spin" />} Đăng nhập
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Người học mới?{" "}
        <Link
          to="/auth"
          search={{ mode: "signup" }}
          className="font-bold text-primary hover:underline"
        >
          Tạo tài khoản bằng email
        </Link>
      </p>
    </>
  );
}
