import type { EmailOtpType } from "@supabase/supabase-js";

import { supabase } from "@/integrations/supabase/client";

export const NAME_MIN = 2;
export const NAME_MAX = 40;
export const PASSWORD_MIN = 8;
export const OTP_LENGTH = 6;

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

/** Strip non-digits and clamp to 6 characters for email OTP inputs. */
export function normalizeOtpCode(raw: string): string {
  return raw.replace(/\D/g, "").slice(0, OTP_LENGTH);
}

export function isValidOtpCode(code: string): boolean {
  return /^\d{6}$/.test(code);
}

function friendlyAuthError(message: string): string {
  if (/already|registered|exists/i.test(message))
    return "Email này đã được đăng ký. Hãy đăng nhập hoặc dùng “Quên mật khẩu”.";
  if (/invalid login|invalid credentials/i.test(message)) return "Email hoặc mật khẩu không đúng.";
  if (/email not confirmed/i.test(message))
    return "Bạn chưa xác nhận email. Hãy nhập mã 6 số hoặc bấm liên kết trong hộp thư.";
  if (/expired|otp|token/i.test(message))
    return "Mã xác nhận hoặc liên kết không đúng hoặc đã hết hạn. Hãy yêu cầu gửi lại.";
  if (/rate limit|too many|security purposes/i.test(message))
    return "Bạn thao tác quá nhanh. Vui lòng đợi khoảng 1 phút rồi thử lại.";
  if (/weak|pwned|leaked/i.test(message))
    return "Mật khẩu quá dễ đoán. Hãy chọn mật khẩu mạnh hơn.";
  return "Có lỗi xảy ra. Vui lòng thử lại.";
}

function origin() {
  return typeof window === "undefined" ? "" : window.location.origin;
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
    options: { data: { display_name: name, username }, emailRedirectTo: `${origin()}/` },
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

export async function sendPasswordReset(email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
    redirectTo: `${origin()}/reset-password`,
  });
  if (error) throw new Error(friendlyAuthError(error.message));
}

/** Verify a 6-digit OTP sent by Supabase Auth (signup confirmation or password recovery). */
export async function verifyEmailCode(
  email: string,
  code: string,
  type: Extract<EmailOtpType, "signup" | "recovery" | "email_change">,
) {
  const token = normalizeOtpCode(code);
  if (!isValidOtpCode(token)) throw new Error("Mã xác nhận phải gồm đúng 6 chữ số.");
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

/** Resend signup confirmation email with Supabase rate-limit handling. */
export async function resendSignupConfirmation(email: string) {
  const { error } = await supabase.auth.resend({
    type: "signup",
    email: email.trim().toLowerCase(),
    options: { emailRedirectTo: `${origin()}/` },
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
    { emailRedirectTo: `${origin()}/account` },
  );
  if (error) throw new Error(friendlyAuthError(error.message));
}
