import { supabase } from "@/integrations/supabase/client";

export const NAME_MIN = 2;
export const NAME_MAX = 24;

/** Login name derived from the display name: no accents, lowercase, a-z0-9 and dashes. */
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

export function isValidPin(pin: string) {
  return /^\d{4}$/.test(pin);
}

export function validateName(name: string): string | null {
  const t = name.trim();
  if (t.length < NAME_MIN) return `Tên cần ít nhất ${NAME_MIN} ký tự`;
  if (t.length > NAME_MAX) return `Tên tối đa ${NAME_MAX} ký tự`;
  if (usernameSlug(t).length < NAME_MIN) return "Tên cần có chữ cái hoặc số";
  return null;
}

function accountEmail(slug: string) {
  return `${slug}@hocta3000.app`;
}

/** The PIN never leaves the device in plain form: we send a SHA-256 digest, which the server hashes again. */
async function pinSecret(slug: string, pin: string) {
  const data = new TextEncoder().encode(`hta3000|${slug}|${pin}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function signUpAccount(displayName: string, pin: string) {
  const name = displayName.trim().replace(/\s+/g, " ");
  const slug = usernameSlug(name);
  const { data, error } = await supabase.auth.signUp({
    email: accountEmail(slug),
    password: await pinSecret(slug, pin),
    options: { data: { display_name: name, username: slug } },
  });
  if (error) {
    if (/already|registered|exists/i.test(error.message)) {
      throw new Error("Tên này đã có người dùng. Hãy chọn tên khác hoặc đăng nhập.");
    }
    throw new Error("Không tạo được tài khoản. Vui lòng thử lại.");
  }
  if (!data.session) {
    // Fallback: sign in right away if the server did not return a session.
    await signInAccount(name, pin);
  }
}

export async function signInAccount(displayName: string, pin: string) {
  const slug = usernameSlug(displayName.trim());
  const { error } = await supabase.auth.signInWithPassword({
    email: accountEmail(slug),
    password: await pinSecret(slug, pin),
  });
  if (error) throw new Error("Tên hoặc mã PIN không đúng.");
}
