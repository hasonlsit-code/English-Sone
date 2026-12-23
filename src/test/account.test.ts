import { describe, expect, it } from "vitest";

import {
  isValidOtpCode,
  isValidPin,
  normalizeOtpCode,
  oauthRedirectUrl,
  publicSiteOrigin,
  usernameSlug,
  validateEmail,
  validateName,
  validatePassword,
} from "@/lib/account";

describe("account helpers & OTP validation", () => {
  it("never emits localhost in email redirect origin", () => {
    expect(publicSiteOrigin()).toBe("https://sonevo.online");
  });

  it("accepts only eight digits for Sonevo email OTPs", () => {
    expect(normalizeOtpCode("01 23-45 67")).toBe("01234567");
    expect(normalizeOtpCode("abc987654321")).toBe("98765432");
    expect(isValidOtpCode("01234567")).toBe(true);
    expect(isValidOtpCode("123456")).toBe(false);
    expect(isValidOtpCode("1234567")).toBe(false);
    expect(isValidOtpCode("123456789")).toBe(false);
    expect(isValidOtpCode("12345")).toBe(false);
    expect(isValidOtpCode("1234567a")).toBe(false);
  });

  it("validates display names, emails, passwords, and legacy PINs", () => {
    expect(usernameSlug("Nguyễn Minh Anh")).toBe("nguyen-minh-anh");
    expect(validateName("An")).toBeNull();
    expect(validateEmail("hocvien@gmail.com")).toBeNull();
    expect(validateEmail("not-an-email")).not.toBeNull();
    expect(validatePassword("Sonevo2026")).toBeNull();
    expect(validatePassword("short1")).not.toBeNull();
    expect(isValidPin("0429")).toBe(true);
    expect(isValidPin("123")).toBe(false);
  });

  it("builds safe OAuth redirect URLs and ignores /auth self-redirects", () => {
    const origin = window.location.origin;
    expect(oauthRedirectUrl()).toBe(`${origin}/auth`);
    expect(oauthRedirectUrl("/auth")).toBe(`${origin}/auth`);
    expect(oauthRedirectUrl("/auth?mode=login")).toBe(`${origin}/auth`);
    expect(oauthRedirectUrl("/learn/core")).toBe(
      `${origin}/auth?redirect=${encodeURIComponent("/learn/core")}`,
    );
  });
});
