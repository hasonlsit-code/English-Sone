import type { EmailOtpType } from "@supabase/supabase-js";

import { supabase } from "./supabase";

/**
 * Always use a real HTTPS URL for email confirmation links so Gmail / Apple Mail
 * on iPhone never strip or disable custom `exp://` or `sonevo://` links.
 */
const PUBLIC_WEB_ORIGIN = (
  process.env["EXPO_PUBLIC_API_BASE_URL"] ?? "https://sonevo.vercel.app"
).replace(/\/+$/, "");

export const NAME_MIN = 2;
export const NAME_MAX = 40;
export const PASSWORD_MIN = 8;
export const OTP_LENGTH = 8;

export function usernameSlug(displayName: string) {
  return displayName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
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

export function normalizeOtpCode(raw: string): string {
  return raw.replace(/\D/g, "").slice(0, OTP_LENGTH);
}

export function isValidOtpCode(code: string): boolean {
  return code.length === OTP_LENGTH && /^\d+$/.test(code);
}

function friendlyAuthError(message: string): string {
  if (/already|registered|exists/i.test(message))
    return "Email này đã được đăng ký. Hãy đăng nhập hoặc dùng Quên mật khẩu.";
  if (/invalid login|invalid credentials/i.test(message)) return "Email hoặc mật khẩu không đúng.";
  if (/email not confirmed/i.test(message))
    return `Bạn chưa xác nhận email. Hãy nhập mã ${OTP_LENGTH} số hoặc bấm liên kết trong hộp thư.`;
  if (/expired|otp|token/i.test(message))
    return "Mã xác nhận không đúng hoặc đã hết hạn. Hãy yêu cầu gửi lại.";
  if (/rate limit|too many|security purposes/i.test(message))
    return "Bạn thao tác quá nhanh. Vui lòng đợi 1 phút rồi thử lại.";
  if (/weak|pwned|leaked/i.test(message)) return "Mật khẩu quá dễ đoán. Hãy chọn mật khẩu mạnh hơn.";
  return "Có lỗi xảy ra. Vui lòng thử lại.";
}

export type SignUpResult = { status: "signed_in" } | { status: "confirm_email"; email: string };

export async function signUpWithEmail(
  displayName: string,
  email: string,
  password: string,
): Promise<SignUpResult> {
  const name = displayName.trim().replace(/\s+/g, " ");
  const mail = email.trim().toLowerCase();
  const username = `${usernameSlug(name) || "hoc-vien"}-${Math.random().toString(36).slice(2, 7)}`;
  const { data, error } = await supabase.auth.signUp({
    email: mail,
    password,
    options: { data: { display_name: name, username }, emailRedirectTo: `${PUBLIC_WEB_ORIGIN}/auth` },
  });
  if (error) throw new Error(friendlyAuthError(error.message));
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
    redirectTo: `${PUBLIC_WEB_ORIGIN}/reset-password`,
  });
  if (error) throw new Error(friendlyAuthError(error.message));
}

export async function verifyEmailCode(
  email: string,
  code: string,
  type: Extract<EmailOtpType, "signup" | "recovery">,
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

export async function resendSignupConfirmation(email: string) {
  const { error } = await supabase.auth.resend({
    type: "signup",
    email: email.trim().toLowerCase(),
    options: { emailRedirectTo: `${PUBLIC_WEB_ORIGIN}/auth` },
  });
  if (error) throw new Error(friendlyAuthError(error.message));
}

export async function updatePassword(password: string) {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw new Error(friendlyAuthError(error.message));
}
