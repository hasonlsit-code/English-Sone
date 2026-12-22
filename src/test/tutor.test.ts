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

  it("accepts mission and ielts modes and sanitizes mission checklist/phrases", () => {
    const r = sanitizeTutorRequest({
      mode: "mission",
      messages: [
        { role: "model", text: "Hi there!" },
        { role: "user", text: "Can I get a latte, please?" },
      ],
      context: {
        lessonTitle: "Gọi đồ ở quán cà phê",
        scenario: "Barista at a café",
        checklist: ["Order politely", "Choose size"],
        phrases: ["Can I get a latte, please?"],
      },
    });
    if (typeof r === "string") throw new Error(r);
    expect(r.mode).toBe("mission");
    expect(r.messages).toHaveLength(1);
    expect(r.context?.checklist).toEqual(["Order politely", "Choose size"]);
    expect(r.context?.phrases).toEqual(["Can I get a latte, please?"]);

    const ielts = sanitizeTutorRequest({
      mode: "ielts",
      messages: [{ role: "user", text: "Luyện Part 1: Hobbies" }],
    });
    expect(typeof ielts).toBe("object");
  });
});

describe("systemPrompt", () => {
  it("includes level, scenario, mission checklist, and IELTS coaching instructions", () => {
    const p = systemPrompt("roleplay", { level: "elementary", scenario: "Check-in khách sạn" });
    expect(p).toContain("A2");
    expect(p).toContain("Check-in khách sạn");

    const m = systemPrompt("mission", {
      lessonTitle: "Gọi đồ ở quán cà phê",
      checklist: ["Chọn size", "Hỏi giá"],
      phrases: ["Can I get a latte, please?"],
    });
    expect(m).toContain("Gọi đồ ở quán cà phê");
    expect(m).toContain("1. Chọn size");
    expect(m).toContain("Can I get a latte, please?");

    const ielts = systemPrompt("ielts", { level: "intermediate" });
    expect(ielts).toContain("IELTS SPEAKING");
    expect(ielts).toContain("A.R.E.A");
  });
});

describe("speakableText", () => {
  it("reads bold English only", () => {
    const t = "Mình là **barista**.\n**Hi there! What can I get for you?**\n**Câu đã sửa:**";
    expect(speakableText(t)).toBe("Hi there! What can I get for you?");
  });
});
