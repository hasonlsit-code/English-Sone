import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import type { EmailOtpType } from "@supabase/supabase-js";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  MailCheck,
  Play,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";

import { TrialLesson } from "@/components/learn/TrialLesson";
import { CREW } from "@/components/home/WorldHero";
import { CrewCanvas } from "@/components/three/WorldCanvas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getTrack } from "@/data/curriculum";
import { useAuth } from "@/hooks/use-auth";
import { useAdminMe } from "@/lib/admin-api";
import {
  NAME_MAX,
  OTP_LENGTH,
  exchangeAuthCode,
  isValidOtpCode,
  isValidPin,
  normalizeOtpCode,
  resendSignupConfirmation,
  sendPasswordReset,
  signInLegacy,
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail,
  validateEmail,
  validateName,
  validatePassword,
  verifyEmailCode,
  verifyEmailTokenHash,
} from "@/lib/account";
import { cn } from "@/lib/utils";

type Mode = "login" | "signup" | "forgot" | "legacy";
type AuthSearch = {
  redirect?: string;
  mode?: Mode;
  token_hash?: string;
  type?: EmailOtpType;
  code?: string;
  error_description?: string;
};
const MODES: Mode[] = ["login", "signup", "forgot", "legacy"];
const OTP_TYPES: EmailOtpType[] = [
  "signup",
  "recovery",
  "email_change",
  "email",
  "magiclink",
  "invite",
];
const RESEND_COOLDOWN_SEC = 60;

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): AuthSearch => {
    const out: AuthSearch = {};
    if (typeof s["redirect"] === "string") out.redirect = s["redirect"];
    if (typeof s["mode"] === "string" && (MODES as string[]).includes(s["mode"]))
      out.mode = s["mode"] as Mode;
    if (typeof s["token_hash"] === "string" && s["token_hash"].trim())
      out.token_hash = s["token_hash"].trim();
    if (typeof s["type"] === "string" && (OTP_TYPES as string[]).includes(s["type"]))
      out.type = s["type"] as EmailOtpType;
    if (typeof s["code"] === "string" && s["code"].trim()) out.code = s["code"].trim();
    if (typeof s["error_description"] === "string" && s["error_description"].trim())
      out.error_description = s["error_description"].trim();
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
        content: "Tạo tài khoản miễn phí, học tiếng Anh giao tiếp thực tế theo lộ trình.",
      },
    ],
  }),
  component: AuthPage,
});

function safeRedirect(r: string | undefined) {
  if (!r) return "/";
  try {
    // The server has no window; without a stand-in it drew this page differently from the browser.
    const origin = typeof window === "undefined" ? "http://localhost" : window.location.origin;
    const u = new URL(r, origin);
    if (u.origin !== origin || u.pathname.startsWith("/auth")) return "/";
    return u.pathname + u.search;
  } catch {
    return "/";
  }
}

function redirectContextInfo(r: string | undefined): {
  title: string;
  desc: string;
} | null {
  if (!r) return null;
  const path = safeRedirect(r);
  if (path === "/") return null;
  if (path.startsWith("/lesson")) {
    return {
      title: "Kho từ vựng thông minh (SRS)",
      desc: "Tài khoản miễn phí giúp lưu tiến độ từng từ, nhắc ôn đúng thời điểm quên và cộng XP mỗi ngày.",
    };
  }
  if (path.startsWith("/practice")) {
    return {
      title: "Phòng luyện tập phản xạ",
      desc: "Đăng nhập để lưu điểm cao, theo dõi độ chính xác và mở toàn bộ chế độ luyện từ vựng & câu.",
    };
  }
  if (path.startsWith("/talk/")) {
    return {
      title: "Bài học giao tiếp trọn vẹn cùng AI Sona",
      desc: "Đăng nhập để học trọn bài, luyện nói AI chấm 4 tiêu chí không giới hạn và lưu sao hoàn thành.",
    };
  }
  if (path.startsWith("/apply/")) {
    return {
      title: "Bộ vận dụng 6 cách học & Sổ tay cá nhân",
      desc: "Đăng nhập để mở trọn bộ Flashcard 3D, Nghe chép chính tả, Nối cặp 45s, Tự đặt câu AI chấm và Audio Loop rảnh tay.",
    };
  }
  if (path.startsWith("/review")) {
    return {
      title: "Ôn tập mẫu câu đến hạn (SRS)",
      desc: "Đăng nhập để hệ thống tự tính hộp nhớ Leitner và nhắc lại đúng những mẫu câu bạn sắp quên.",
    };
  }
  return {
    title: "Lưu tiến độ học tập cá nhân",
    desc: "Tạo tài khoản miễn phí để đồng bộ kết quả học trên cả điện thoại và máy tính.",
  };
}

function AuthPage() {
  const { user, loading } = useAuth();
  const adminMe = useAdminMe();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const mode: Mode = search.mode ?? "login";
  const hasTokenLink = !!search.token_hash && !!search.type;
  const hasCodeLink = !!search.code && !hasTokenLink;
  const [hashError, setHashError] = useState<string | null>(null);
  const gateInfo = redirectContextInfo(search.redirect);
  const sampleLesson = getTrack("core")!.units[0]!.lessons[0]!;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const rawHash = window.location.hash.replace(/^#/, "");
    if (!rawHash) return;
    const hp = new URLSearchParams(rawHash);
    const desc = hp.get("error_description") ?? hp.get("error");
    if (desc) {
      setHashError(
        /expired|invalid/i.test(desc)
          ? "Liên kết xác nhận đã hết hạn hoặc đã được sử dụng. Hãy đăng nhập hoặc yêu cầu gửi lại mã xác nhận mới."
          : desc,
      );
    }
  }, []);

  const callbackError =
    hashError ??
    (search.error_description
      ? /expired|invalid/i.test(search.error_description)
        ? "Liên kết xác nhận đã hết hạn hoặc đã được sử dụng. Hãy đăng nhập hoặc yêu cầu gửi lại mã xác nhận mới."
        : search.error_description
      : null);

  useEffect(() => {
    // Let first-party link verification or recovery OTP handle its own target route.
    if (hasTokenLink || hasCodeLink || mode === "forgot") return;
    if (loading || !user) return;
    if (search.redirect) {
      void navigate({ to: safeRedirect(search.redirect), replace: true });
      return;
    }
    if (adminMe.isLoading) return;
    void navigate({ to: adminMe.data?.isAdmin ? "/admin" : "/", replace: true });
  }, [
    user,
    loading,
    adminMe.isLoading,
    adminMe.data?.isAdmin,
    navigate,
    search.redirect,
    hasTokenLink,
    hasCodeLink,
    mode,
  ]);

  const setMode = (m: Mode) =>
    void navigate({
      to: "/auth",
      search: search.redirect ? { redirect: search.redirect, mode: m } : { mode: m },
      replace: true,
    });

  return (
    <div className="mx-auto grid max-w-5xl items-stretch gap-6 lg:grid-cols-[1.05fr_1fr]">
      <aside className="auth-garden relative hidden flex-col overflow-hidden rounded-[28px] lg:flex">
        <div className="px-10 pt-10">
          <h2 className="text-[40px] leading-[1.12] font-[950]">
            Hôm nay mình nói gì bằng tiếng Anh?
          </h2>
          <p className="mt-3 text-lg font-semibold">
            Một lời chào thôi cũng được. Kiki và các bạn đang đợi bạn trong vườn.
          </p>
        </div>
        <CrewCanvas pets={CREW} active={0} className="min-h-80 flex-1" fallback={null} />
      </aside>
      <section className="mx-auto flex w-full max-w-md flex-col justify-center rounded-[28px] border border-border bg-card p-6 shadow-pop sm:p-8">
        {hasTokenLink ? (
          <LinkVerifier
            tokenHash={search.token_hash!}
            type={search.type!}
            redirect={search.redirect}
            onBack={() => setMode(search.type === "recovery" ? "forgot" : "login")}
          />
        ) : hasCodeLink ? (
          <LinkVerifier
            code={search.code!}
            redirect={search.redirect}
            onBack={() => setMode("login")}
          />
        ) : (
          <>
            {gateInfo && (mode === "login" || mode === "signup") && (
              <div className="mb-5 rounded-2xl border border-primary/25 bg-primary-soft/75 p-4">
                <p className="flex items-center gap-1.5 text-xs font-extrabold text-primary">
                  <Lock className="size-3.5 shrink-0" /> Cần tài khoản miễn phí để mở:{" "}
                  {gateInfo.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-foreground/85">{gateInfo.desc}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <TrialLesson lesson={sampleLesson}>
                    <Button type="button" size="sm" variant="outline" className="bg-card text-xs">
                      <Play className="size-3 fill-primary text-primary" /> Học thử trước (có AI
                      nói)
                    </Button>
                  </TrialLesson>
                  <Link to="/learn" className="text-xs font-bold text-primary hover:underline">
                    Xem lộ trình công khai →
                  </Link>
                </div>
              </div>
            )}
            {callbackError && (
              <div className="mb-4">
                <ErrorBox error={callbackError} />
              </div>
            )}
            {(mode === "login" || mode === "signup") && (
              <div
                role="tablist"
                aria-label="Chế độ tài khoản"
                className="mb-6 grid grid-cols-2 gap-1 rounded-xl bg-secondary p-1"
              >
                {(
                  [
                    { id: "login", label: "Đăng nhập" },
                    { id: "signup", label: "Tạo tài khoản" },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={mode === t.id}
                    onClick={() => setMode(t.id)}
                    className={cn(
                      "rounded-lg py-2 text-sm font-semibold transition-all",
                      mode === t.id
                        ? "bg-card text-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            )}

            {mode === "login" && <LoginForm onMode={setMode} redirect={search.redirect} />}
            {mode === "signup" && <SignupForm onMode={setMode} redirect={search.redirect} />}
            {mode === "forgot" && <ForgotForm onMode={setMode} />}
            {mode === "legacy" && <LegacyForm onMode={setMode} />}
          </>
        )}
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ first-party link verifier */

function LinkVerifier({
  tokenHash,
  type,
  code,
  redirect,
  onBack,
}: {
  tokenHash?: string;
  type?: EmailOtpType;
  code?: string;
  redirect?: string | undefined;
  onBack: () => void;
}) {
  const navigate = useNavigate();
  const [status, setStatus] = useState<"verifying" | "success" | "error">("verifying");
  const [error, setError] = useState<string | null>(null);
  const startedRef = useRef(false);

  const isOAuthCode = Boolean(code && !tokenHash);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    const job =
      tokenHash && type
        ? verifyEmailTokenHash(tokenHash, type)
        : code
          ? exchangeAuthCode(code)
          : Promise.reject(new Error("Liên kết xác nhận không hợp lệ."));

    void job
      .then(() => {
        if (type === "recovery") {
          void navigate({ to: "/reset-password", replace: true });
        } else if (type === "email_change") {
          toast.success("Đã xác nhận email mới");
          void navigate({ to: "/account", replace: true });
        } else if (isOAuthCode) {
          toast.success("Đăng nhập Google thành công!");
          void navigate({ to: safeRedirect(redirect), replace: true });
        } else {
          toast.success("Kích hoạt tài khoản thành công!");
          setStatus("success");
        }
      })
      .catch((err: unknown) => {
        setError(
          err instanceof Error ? err.message : "Liên kết xác nhận không hợp lệ hoặc đã hết hạn.",
        );
        setStatus("error");
      });
  }, [tokenHash, type, code, isOAuthCode, redirect, navigate]);

  if (status === "verifying") {
    return (
      <div className="py-8 text-center">
        <span className="mx-auto inline-flex size-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
          <Loader2 className="size-7 animate-spin" />
        </span>
        <h1 className="mt-4 font-display text-xl font-extrabold">
          {isOAuthCode ? "Đang đăng nhập…" : "Đang kích hoạt tài khoản…"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {isOAuthCode
            ? "Vui lòng chờ trong giây lát, Sonevo đang hoàn tất đăng nhập Google của bạn."
            : "Vui lòng chờ trong giây lát, Sonevo đang xác nhận email của bạn."}
        </p>
      </div>
    );
  }

  if (status === "success") {
    return (
      <div className="py-6 text-center">
        <span className="mx-auto inline-flex size-14 items-center justify-center rounded-2xl bg-success-soft text-success">
          <CheckCircle2 className="size-7" />
        </span>
        <h1 className="mt-4 font-display text-xl font-extrabold">Kích hoạt thành công!</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Tài khoản Sonevo của bạn đã sẵn sàng. Bạn có thể bấm vào học ngay bên dưới, hoặc quay lại
          app Sonevo trên màn hình chính iPhone để đăng nhập.
        </p>
        <Button
          className="mt-6 w-full"
          size="lg"
          onClick={() => void navigate({ to: safeRedirect(redirect), replace: true })}
        >
          Vào học ngay
        </Button>
      </div>
    );
  }

  return (
    <div className="py-4 text-center">
      <span className="mx-auto inline-flex size-14 items-center justify-center rounded-2xl bg-destructive-soft text-destructive">
        <MailCheck className="size-7" />
      </span>
      <h1 className="mt-4 font-display text-xl font-extrabold">
        Chưa kích hoạt được bằng liên kết
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{error}</p>
      <Button className="mt-6 w-full" size="lg" onClick={onBack}>
        {type === "recovery" ? "Yêu cầu gửi lại mã khôi phục" : "Quay lại đăng nhập"}
      </Button>
    </div>
  );
}

/* ------------------------------------------------------------------ shared bits */

function Heading({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="mb-5">
      <h1 className="font-display text-2xl font-extrabold text-foreground">{title}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{sub}</p>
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
      <Label
        htmlFor={id}
        className="flex items-center gap-1.5 text-xs font-semibold text-foreground"
      >
        {icon} {label}
      </Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

const inputCls =
  "h-11 rounded-xl border border-input bg-background text-sm focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/15";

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
        className={cn(inputCls, "pr-11")}
        placeholder="••••••••"
      />
      <button
        type="button"
        onClick={() => setShow(!show)}
        className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg p-2 text-muted-foreground hover:bg-secondary"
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
      className="rounded-xl border border-destructive/20 bg-destructive-soft p-3 text-sm font-medium text-destructive"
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

function useCooldown(initial = 0) {
  const [left, setLeft] = useState(initial);
  useEffect(() => {
    if (left <= 0) return;
    const id = setTimeout(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearTimeout(id);
  }, [left]);
  return { left, start: (sec = RESEND_COOLDOWN_SEC) => setLeft(sec) };
}

/** Shared email OTP + resend confirmation panel for both signup and password recovery. */
function OtpConfirmBox({
  email,
  type,
  title,
  desc,
  onVerified,
  onResend,
  footer,
}: {
  email: string;
  type: "signup" | "recovery";
  title: string;
  desc: string;
  onVerified: () => void;
  onResend: () => Promise<void>;
  footer?: ReactNode;
}) {
  const [code, setCode] = useState("");
  const [resending, setResending] = useState(false);
  const { busy, error, setError, run } = useSubmit();
  const cooldown = useCooldown(RESEND_COOLDOWN_SEC);

  const verify = (e: FormEvent) => {
    e.preventDefault();
    if (!isValidOtpCode(code)) {
      setError(`Hãy nhập đủ ${OTP_LENGTH} chữ số trong email.`);
      return;
    }
    void run(async () => {
      await verifyEmailCode(email, code, type);
      onVerified();
    });
  };

  const resend = async () => {
    if (cooldown.left > 0 || resending) return;
    setError(null);
    setResending(true);
    try {
      await onResend();
      cooldown.start();
      toast.success("Đã gửi lại email mới");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không gửi lại được email.");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="text-center">
        <span className="mx-auto inline-flex size-13 items-center justify-center rounded-2xl bg-primary-soft text-primary">
          <MailCheck className="size-6" />
        </span>
        <h1 className="mt-3 font-display text-xl font-extrabold text-foreground">{title}</h1>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          {desc} <b className="text-foreground">{email}</b>.
        </p>
      </div>

      <form
        onSubmit={verify}
        className="space-y-3 rounded-2xl border border-border bg-background p-4"
      >
        <Field
          id="otp-code"
          label={`Nhập mã ${OTP_LENGTH} số từ email`}
          icon={<ShieldCheck className="size-3.5 text-primary" />}
          hint="Nhập đủ mã trong thư hoặc bấm liên kết xác nhận."
        >
          <Input
            id="otp-code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={OTP_LENGTH * 2}
            value={code}
            onChange={(e) => setCode(normalizeOtpCode(e.target.value))}
            placeholder={"0".repeat(OTP_LENGTH)}
            className={cn(
              inputCls,
              "bg-card text-center font-mono text-2xl font-bold tracking-[0.18em]",
            )}
          />
        </Field>
        <ErrorBox error={error} />
        <Button type="submit" size="lg" className="w-full" disabled={busy || !isValidOtpCode(code)}>
          {busy && <Loader2 className="animate-spin" />} Xác nhận mã
        </Button>
      </form>

      <div className="flex flex-col items-center gap-2 text-center text-xs text-muted-foreground">
        <p>
          Chưa thấy trong Hộp thư chính? Hãy kiểm tra cả mục <b>Quảng cáo</b> hoặc{" "}
          <b>Thư rác (Spam)</b>. Trên app Gmail điện thoại, thư trong mục Spam bị khóa nút bấm — hãy
          bấm <b>Không phải spam</b> hoặc nhập thẳng <b>mã {OTP_LENGTH} số</b> vào ô phía trên.
        </p>
        <button
          type="button"
          onClick={() => void resend()}
          disabled={cooldown.left > 0 || resending}
          className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw className={cn("size-3.5", resending && "animate-spin")} />
          {cooldown.left > 0 ? `Gửi lại email sau ${cooldown.left}s` : "Gửi lại email"}
        </button>
      </div>

      {footer}
    </div>
  );
}

function GoogleAuthButton({
  redirect,
  onError,
}: {
  redirect?: string | undefined;
  onError: (msg: string) => void;
}) {
  const [loading, setLoading] = useState(false);
  const handle = async () => {
    setLoading(true);
    try {
      await signInWithGoogle(redirect ? safeRedirect(redirect) : undefined);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Chưa thể kết nối đăng nhập Google lúc này.");
      setLoading(false);
    }
  };

  return (
    <div className="mb-4 space-y-3">
      <Button
        type="button"
        variant="outline"
        size="lg"
        disabled={loading}
        onClick={() => void handle()}
        className="w-full gap-2.5 bg-background font-bold"
      >
        {loading ? (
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
        Tiếp tục với Google
      </Button>
      <p className="text-center text-xs text-muted-foreground">
        <a
          href="/privacy.html"
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-4 hover:text-foreground"
        >
          Chính sách quyền riêng tư
        </a>
      </p>
      <div className="flex items-center gap-3 text-[11px] font-semibold text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        <span>hoặc dùng email</span>
        <span className="h-px flex-1 bg-border" />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ forms */

function LoginForm({
  onMode,
  redirect,
}: {
  onMode: (m: Mode) => void;
  redirect?: string | undefined;
}) {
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
      <Heading title="Chào mừng trở lại" sub="Đăng nhập để học tiếp lộ trình của bạn." />
      <GoogleAuthButton redirect={redirect} onError={(msg) => setError(msg)} />
      <form onSubmit={submit} className="space-y-4">
        <Field id="email" label="Email" icon={<Mail className="size-3.5 text-muted-foreground" />}>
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
          icon={<KeyRound className="size-3.5 text-muted-foreground" />}
        >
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
            className="text-xs font-semibold text-primary hover:underline"
          >
            Quên mật khẩu?
          </button>
        </div>
        <ErrorBox error={error} />
        <Button type="submit" size="lg" className="w-full" disabled={busy}>
          {busy && <Loader2 className="animate-spin" />} Đăng nhập
        </Button>
      </form>
      <p className="mt-5 text-center text-xs text-muted-foreground">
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

function SignupForm({
  onMode,
  redirect,
}: {
  onMode: (m: Mode) => void;
  redirect?: string | undefined;
}) {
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
      <OtpConfirmBox
        email={sentTo}
        type="signup"
        title="Xác nhận email của bạn"
        desc="Sonevo đã gửi mã xác nhận và liên kết kích hoạt tới"
        onVerified={() => toast.success("Kích hoạt tài khoản thành công!")}
        onResend={() => resendSignupConfirmation(sentTo)}
        footer={
          <Button
            variant="outline"
            className="w-full"
            size="default"
            onClick={() => onMode("login")}
          >
            Về trang đăng nhập
          </Button>
        }
      />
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
      <Heading title="Bắt đầu miễn phí" sub="Lưu tiến độ và đồng bộ lịch ôn trên mọi thiết bị." />
      <GoogleAuthButton redirect={redirect} onError={(msg) => setError(msg)} />
      <form onSubmit={submit} className="space-y-4">
        <Field
          id="name"
          label="Tên hiển thị"
          icon={<UserRound className="size-3.5 text-muted-foreground" />}
          hint="Tên hiển thị trong không gian học tập của bạn."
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
        <Field id="email" label="Email" icon={<Mail className="size-3.5 text-muted-foreground" />}>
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
          icon={<KeyRound className="size-3.5 text-muted-foreground" />}
          hint="Tối thiểu 8 ký tự, gồm cả chữ và số."
        >
          <PasswordInput id="password" value={pw} onChange={setPw} autoComplete="new-password" />
          <div className="flex gap-1 pt-1" aria-hidden>
            {[1, 2, 3].map((i) => (
              <span
                key={i}
                className={cn(
                  "h-1 flex-1 rounded-full transition-colors",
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
          {busy ? <Loader2 className="animate-spin" /> : <Sparkles />} Tạo tài khoản miễn phí
        </Button>
        <p className="text-center text-[11px] text-muted-foreground">
          Bằng việc đăng ký, bạn đồng ý để Sonevo lưu tiến độ học tập của bạn.
        </p>
      </form>
    </>
  );
}

function ForgotForm({ onMode }: { onMode: (m: Mode) => void }) {
  const navigate = useNavigate();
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
        className="mb-4 inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" /> Quay lại đăng nhập
      </button>
      {sent ? (
        <OtpConfirmBox
          email={email.trim().toLowerCase()}
          type="recovery"
          title="Kiểm tra hộp thư để đặt lại mật khẩu"
          desc={`Nếu tài khoản tồn tại, Sonevo đã gửi mã khôi phục ${OTP_LENGTH} số và liên kết đặt lại tới`}
          onVerified={() => void navigate({ to: "/reset-password", replace: true })}
          onResend={() => sendPasswordReset(email)}
        />
      ) : (
        <>
          <Heading
            title="Quên mật khẩu"
            sub={`Nhập email đã đăng ký, chúng tôi sẽ gửi mã ${OTP_LENGTH} số và liên kết đặt lại mật khẩu.`}
          />
          <form onSubmit={submit} className="space-y-4">
            <Field
              id="email"
              label="Email"
              icon={<Mail className="size-3.5 text-muted-foreground" />}
            >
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
              {busy && <Loader2 className="animate-spin" />} Gửi mã khôi phục
            </Button>
          </form>
        </>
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
        className="mb-4 inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" /> Quay lại đăng nhập
      </button>
      <Heading
        title="Tài khoản cũ (tên + PIN)"
        sub="Dành cho tài khoản tạo từ phiên bản trước. Sau khi đăng nhập, hãy thêm email trong mục Tài khoản để bảo mật hơn."
      />
      <form onSubmit={submit} className="space-y-4">
        <Field
          id="name"
          label="Tên hiển thị"
          icon={<UserRound className="size-3.5 text-muted-foreground" />}
        >
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="username"
            className={inputCls}
          />
        </Field>
        <Field
          id="pin"
          label="Mã PIN (4 số)"
          icon={<KeyRound className="size-3.5 text-muted-foreground" />}
        >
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
      <p className="mt-5 text-center text-xs text-muted-foreground">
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
