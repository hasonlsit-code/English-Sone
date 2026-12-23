import type { EmailOtpType } from "@supabase/supabase-js";

import { supabase } from "@/integrations/supabase/client";

export const NAME_MIN = 2;
export const NAME_MAX = 40;
export const PASSWORD_MIN = 8;
export const OTP_LENGTH = 8;

/** Login name derived from the display name: no accents, lowercase, a-z0-9 and dashes. */
export function usernameSlug(displayName: string) {
  return displayName
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

export function validateName(name: string): string | null {
  const t = name.trim();
  if (t.length < NAME_MIN) return `Tên cần ít nhất ${NAME_MIN} ký tự`;
  if (t.length > NAME_MAX) return `Tên tối đa ${NAME_MAX} ký tự`;
  if (usernameSlug(t).length < NAME_MIN) return "Tên cần có chữ cái hoặc số";
  return null;
}

export function validateEmail(email: string): string | null {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()) ? null : "Email không hợp lệ";
}

export function validatePassword(pw: string): string | null {
  if (pw.length < PASSWORD_MIN) return `Mật khẩu cần ít nhất ${PASSWORD_MIN} ký tự`;
  if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) return "Mật khẩu cần có cả chữ và số";
  return null;
}

/** Keep leading zeros when pasting a formatted email OTP. */
export function normalizeOtpCode(raw: string): string {
  return raw.replace(/\D/g, "").slice(0, OTP_LENGTH);
}

export function isValidOtpCode(code: string): boolean {
  return code.length === OTP_LENGTH && /^\d+$/.test(code);
}

function friendlyAuthError(message: string): string {
  if (/already|registered|exists/i.test(message))
    return "Email này đã được đăng ký. Hãy đăng nhập hoặc dùng “Quên mật khẩu”.";
  if (/invalid login|invalid credentials/i.test(message)) return "Email hoặc mật khẩu không đúng.";
  if (/email not confirmed/i.test(message))
    return `Bạn chưa xác nhận email. Hãy nhập mã ${OTP_LENGTH} số hoặc bấm liên kết trong hộp thư.`;
  if (/expired|otp|token/i.test(message))
    return "Mã xác nhận hoặc liên kết không đúng hoặc đã hết hạn. Hãy yêu cầu gửi lại.";
  if (/rate limit|too many|security purposes/i.test(message))
    return "Bạn thao tác quá nhanh. Vui lòng đợi khoảng 1 phút rồi thử lại.";
  if (/provider is not enabled|unsupported provider/i.test(message))
    return "Đăng nhập Google chưa được kích hoạt trong cài đặt Supabase. Bạn hãy dùng Email bên dưới nhé.";
  if (/weak|pwned|leaked/i.test(message))
    return "Mật khẩu quá dễ đoán. Hãy chọn mật khẩu mạnh hơn.";
  return "Có lỗi xảy ra. Vui lòng thử lại.";
}

const FALLBACK_PUBLIC_ORIGIN = "https://sonevo.online";
const LOCAL_HOST =
  /^(localhost|127\.0\.0\.1|0\.0\.0\.0|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)$/i;

/**
 * Always return a public HTTPS origin for email links so tapping from a phone never
 * opens a dead `localhost` or local LAN address.
 */
export function publicSiteOrigin() {
  const configured = (import.meta.env["VITE_PUBLIC_SITE_URL"] as string | undefined)?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  if (typeof window === "undefined") return FALLBACK_PUBLIC_ORIGIN;
  if (LOCAL_HOST.test(window.location.hostname)) return FALLBACK_PUBLIC_ORIGIN;
  return window.location.origin;
}

/* ------------------------------------------------------------------ email + password */

export type SignUpResult = { status: "signed_in" } | { status: "confirm_email"; email: string };

export async function signUpWithEmail(
  displayName: string,
  email: string,
  password: string,
): Promise<SignUpResult> {
  const name = displayName.trim().replace(/\s+/g, " ");
  const mail = email.trim().toLowerCase();
  // `profiles.username` is unique: suffix the slug so two people named "Minh" can both sign up.
  const username = `${usernameSlug(name) || "hoc-vien"}-${Math.random().toString(36).slice(2, 7)}`;
  const { data, error } = await supabase.auth.signUp({
    email: mail,
    password,
    options: {
      data: { display_name: name, username },
      emailRedirectTo: `${publicSiteOrigin()}/auth`,
    },
  });
  if (error) throw new Error(friendlyAuthError(error.message));
  // With "confirm email" on, Supabase returns a user without session (and an empty identities
  // list when the address is already registered).
  if (data.user && data.user.identities && data.user.identities.length === 0) {
    throw new Error(friendlyAuthError("already registered"));
  }
  if (!data.session) return { status: "confirm_email", email: mail };
  return { status: "signed_in" };
}

export async function signInWithEmail(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });
  if (error) throw new Error(friendlyAuthError(error.message));
}

export function oauthRedirectUrl(redirectPath?: string): string {
  const origin =
    typeof window !== "undefined" && window.location.origin
      ? window.location.origin.replace(/\/+$/, "")
      : publicSiteOrigin();
  return redirectPath && redirectPath.startsWith("/") && !redirectPath.startsWith("/auth")
    ? `${origin}/auth?redirect=${encodeURIComponent(redirectPath)}`
    : `${origin}/auth`;
}

/**
 * Pre-flight check against Supabase Auth settings so clicking "Tiếp tục với Google"
 * shows a friendly Vietnamese notice instead of navigating to a raw JSON 400 error page
 * when Google OAuth isn't enabled yet in the Supabase Dashboard.
 */
export async function isGoogleProviderEnabled(): Promise<boolean | null> {
  const url = (import.meta.env["VITE_SUPABASE_URL"] as string | undefined)?.replace(/\/+$/, "");
  const key = import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] as string | undefined;
  if (!url || !key) return null;
  try {
    const res = await fetch(`${url}/auth/v1/settings`, {
      headers: { apikey: key },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { external?: { google?: boolean } };
    return typeof data.external?.google === "boolean" ? data.external.google : null;
  } catch {
    return null;
  }
}

export async function signInWithGoogle(redirectPath?: string) {
  const enabled = await isGoogleProviderEnabled();
  if (enabled === false) {
    throw new Error(friendlyAuthError("provider is not enabled"));
  }
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: oauthRedirectUrl(redirectPath),
      queryParams: { prompt: "select_account" },
    },
  });
  if (error) throw new Error(friendlyAuthError(error.message));
}

export async function sendPasswordReset(email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
    redirectTo: `${publicSiteOrigin()}/reset-password`,
  });
  if (error) throw new Error(friendlyAuthError(error.message));
}

/** Verify the OTP sent by Supabase Auth (signup confirmation or password recovery). */
export async function verifyEmailCode(
  email: string,
  code: string,
  type: Extract<EmailOtpType, "signup" | "recovery" | "email_change">,
) {
  const token = normalizeOtpCode(code);
  if (!isValidOtpCode(token)) throw new Error(`Mã xác nhận phải gồm đúng ${OTP_LENGTH} chữ số.`);
  const { error } = await supabase.auth.verifyOtp({
    email: email.trim().toLowerCase(),
    token,
    type,
  });
  if (error) throw new Error(friendlyAuthError(error.message));
}

/**
 * First-party verification for links pointing to `{{ .SiteURL }}/auth?token_hash={{ .TokenHash }}&type=...`
 * instead of Supabase's `*.supabase.co/auth/v1/verify` domain (improves Gmail deliverability and
 * avoids email security scanners pre-consuming single-use links).
 */
export async function verifyEmailTokenHash(tokenHash: string, type: EmailOtpType) {
  const { error } = await supabase.auth.verifyOtp({
    token_hash: tokenHash,
    type,
  });
  if (error) throw new Error(friendlyAuthError(error.message));
}

/** Exchange a PKCE `?code=...` callback from Supabase email or OAuth links. */
export async function exchangeAuthCode(code: string) {
  // Supabase's `detectSessionInUrl` may already have exchanged the OAuth PKCE code.
  const { data: existing } = await supabase.auth.getSession();
  if (existing.session) return;

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    const { data: after } = await supabase.auth.getSession();
    if (after.session) return;
    if (/verifier|pkce/i.test(error.message)) {
      throw new Error(
        `Liên kết này được tạo trên một thiết bị/trình duyệt khác. Hãy nhập mã ${OTP_LENGTH} chữ số trong email hoặc đăng nhập lại để nhận mã mới.`,
      );
    }
    throw new Error(friendlyAuthError(error.message));
  }
}

/** Resend signup confirmation email with Supabase rate-limit handling. */
export async function resendSignupConfirmation(email: string) {
  const { error } = await supabase.auth.resend({
    type: "signup",
    email: email.trim().toLowerCase(),
    options: { emailRedirectTo: `${publicSiteOrigin()}/auth` },
  });
  if (error) throw new Error(friendlyAuthError(error.message));
}

export async function updatePassword(password: string) {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw new Error(friendlyAuthError(error.message));
}

/* ------------------------------------------------------------------ legacy name + PIN accounts */

/**
 * Accounts created by the first version of the app (display name + 4-digit PIN) map to a
 * synthetic email. They can still sign in, then add a real email from the account page.
 */
export function isLegacyEmail(email: string | undefined) {
  return !!email && email.endsWith("@hocta3000.app");
}

export function isValidPin(pin: string) {
  return /^\d{4}$/.test(pin);
}

async function pinSecret(slug: string, pin: string) {
  const data = new TextEncoder().encode(`hta3000|${slug}|${pin}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function signInLegacy(displayName: string, pin: string) {
  const slug = usernameSlug(displayName.trim());
  const { error } = await supabase.auth.signInWithPassword({
    email: `${slug}@hocta3000.app`,
    password: await pinSecret(slug, pin),
  });
  if (error) throw new Error("Tên hoặc mã PIN không đúng.");
}

/** Move a legacy account onto a real email + password (Supabase sends a confirmation mail). */
export async function upgradeLegacyAccount(email: string, password: string) {
  const { error } = await supabase.auth.updateUser(
    { email: email.trim().toLowerCase(), password },
    { emailRedirectTo: `${publicSiteOrigin()}/account` },
  );
  if (error) throw new Error(friendlyAuthError(error.message));
}
