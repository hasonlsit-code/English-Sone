import { describe, expect, it } from "vitest";

import { speakableText } from "@/components/chat/Markdown";
import { TUTOR_LIMITS, sanitizeTutorRequest, systemPrompt } from "@/lib/tutor";

describe("sanitizeTutorRequest", () => {
  it("rejects bad input", () => {
    expect(typeof sanitizeTutorRequest(null)).toBe("string");
    expect(typeof sanitizeTutorRequest({ mode: "hack", messages: [] })).toBe("string");
    expect(typeof sanitizeTutorRequest({ mode: "ask", messages: [] })).toBe("string");
    expect(
      typeof sanitizeTutorRequest({ mode: "ask", messages: [{ role: "model", text: "hi" }] }),
    ).toBe("string");
  });

  it("trims history, drops leading model turns and caps length", () => {
    const messages = Array.from({ length: 30 }, (_, i) => ({
      role: i % 2 ? "model" : "user",
      text: "x".repeat(5000),
    }));
    messages.push({ role: "user", text: "last" });
    const r = sanitizeTutorRequest({ mode: "correct", messages, context: { level: "beginner" } });
    if (typeof r === "string") throw new Error(r);
    expect(r.messages.length).toBeLessThanOrEqual(TUTOR_LIMITS.history);
    expect(r.messages[0]!.role).toBe("user");
    expect(r.messages.at(-1)!.text).toBe("last");
    expect(r.messages.every((m) => m.text.length <= 4000)).toBe(true);
    expect(r.context?.level).toBe("beginner");
  });
});

describe("systemPrompt", () => {
  it("includes level and scenario", () => {
    const p = systemPrompt("roleplay", { level: "elementary", scenario: "Check-in khách sạn" });
    expect(p).toContain("A2");
    expect(p).toContain("Check-in khách sạn");
  });
});

describe("speakableText", () => {
  it("reads bold English only", () => {
    const t = "Mình là **barista**.\n**Hi there! What can I get for you?**\n**Câu đã sửa:**";
    expect(speakableText(t)).toBe("Hi there! What can I get for you?");
  });
});
