import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  biggestDrop,
  deviceOf,
  fillDays,
  placeLabel,
  share,
  shortTime,
} from "@/lib/visitor-report";

const KEY = "sonevo-visitor-v1";
const HOME = "https://sonevo.online/";

type Sent = { visitor: string; session: string; source: string; events: { name: string }[] };
let sent: Sent[] = [];
const names = () => sent.flatMap((s) => s.events.map((e) => e.name));

/** A fresh copy, as after loading the page. */
async function load() {
  vi.resetModules();
  return import("@/lib/visitors");
}

beforeEach(() => {
  sent = [];
  localStorage.clear();
  vi.useFakeTimers({ now: new Date("2026-12-26T10:00:00Z") });
  vi.stubGlobal(
    "fetch",
    vi.fn(async (_url: string, init: RequestInit) => {
      sent.push(JSON.parse(String(init.body)) as Sent);
      return new Response(null, { status: 204 });
    }),
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("counting visitors", () => {
  it("waits until it knows nobody is signed in, then sends", async () => {
    const v = await load();
    v.visitorPage("/");
    v.trackVisitor("door", "start");
    vi.advanceTimersByTime(10_000);
    expect(sent).toHaveLength(0);
    v.visitorIdentity(null);
    expect(names()).toEqual(["view", "door"]);
  });

  it("never counts a member opening the site", async () => {
    const v = await load();
    v.visitorPage("/");
    v.visitorIdentity("2026-11-01T00:00:00Z");
    v.visitorPage("/learn");
    v.trackVisitor("door", "start");
    vi.advanceTimersByTime(10_000);
    expect(sent).toHaveLength(0);
    // Signing out does not turn a member into a new visitor.
    v.visitorIdentity(null);
    v.visitorPage("/");
    vi.advanceTimersByTime(10_000);
    expect(sent).toHaveLength(0);
  });

  it("tells a new account from an old one, and counts only the new one's lessons", async () => {
    for (const [createdAt, as, lessons] of [
      ["2026-12-26T10:01:00Z", "signup", 1],
      ["2026-10-01T00:00:00Z", "signin", 0],
    ] as const) {
      localStorage.clear();
      sent = [];
      const v = await load();
      v.visitorPage("/auth");
      v.visitorIdentity(null);
      vi.advanceTimersByTime(3_000);
      v.visitorIdentity(createdAt);
      v.visitorIdentity(createdAt);
      v.visitorFinishedLesson("core-u0-l1");
      expect(names().filter((n) => n === as)).toHaveLength(1);
      expect(names().filter((n) => n === "lesson_done")).toHaveLength(lessons);
      expect(JSON.stringify(sent)).not.toContain("@");
    }
  });

  it("does not count an account made earlier on another device as new here", async () => {
    let v = await load();
    v.visitorPage("/");
    v.visitorIdentity(null);
    vi.setSystemTime(new Date("2026-12-30T10:00:00Z"));
    v = await load();
    v.visitorIdentity(null);
    v.visitorIdentity("2026-12-27T10:00:00Z");
    expect(names()).toContain("signin");
    expect(names()).not.toContain("signup");
  });

  it("keeps one code per browser and starts a new visit after half an hour", async () => {
    let v = await load();
    v.visitorIdentity(null);
    v.visitorPage("/");
    vi.advanceTimersByTime(5_000);
    vi.setSystemTime(new Date("2026-12-26T12:00:00Z"));
    v = await load();
    v.visitorIdentity(null);
    v.visitorPage("/");
    vi.advanceTimersByTime(5_000);
    expect(new Set(sent.map((s) => s.visitor)).size).toBe(1);
    expect(new Set(sent.map((s) => s.session)).size).toBe(2);
  });

  it("does not count idle time as reading", async () => {
    const v = await load();
    v.visitorIdentity(null);
    v.visitorPage("/");
    vi.advanceTimersByTime(20 * 60_000);
    v.visitorPage("/learn");
    vi.advanceTimersByTime(5_000);
    const leave = sent.flatMap((s) => s.events).find((e) => e.name === "leave");
    expect(leave).toMatchObject({ path: "/", seconds: 60 });
  });

  it("sends nothing when the browser asks not to be tracked", async () => {
    vi.stubGlobal("navigator", { ...navigator, userAgent: "x", globalPrivacyControl: true });
    const v = await load();
    v.visitorPage("/");
    v.visitorIdentity(null);
    vi.advanceTimersByTime(5_000);
    expect(sent).toHaveLength(0);
    expect(localStorage.getItem(KEY)).toBeNull();
  });
});

it("counts the same action on a page once", async () => {
  const v = await load();
  v.visitorPage("/");
  v.visitorIdentity(null);
  v.trackVisitor("door", "start");
  v.trackVisitor("door", "start");
  v.trackVisitor("door", "ielts");
  vi.advanceTimersByTime(5_000);
  expect(names()).toEqual(["view", "door", "door"]);
});

describe("where a visit came from", () => {
  it.each([
    [`${HOME}?utm_source=FB`, "", "", "facebook"],
    [`${HOME}?utm_source=nhom-facebook-a`, "", "", "nhom-facebook-a"],
    [`${HOME}?utm_source=<b>to-roi`, "", "", "bto-roi"],
    [`${HOME}?fbclid=abc`, "", "", "facebook"],
    [HOME, "https://www.google.com/", "", "google"],
    [HOME, "https://accounts.google.com/", "", "direct"],
    [HOME, "https://sonevo.online/learn", "", "direct"],
    [HOME, "https://www.vnexpress.net/bai", "", "vnexpress.net"],
    [HOME, "", "Mozilla/5.0 (iPhone) [FBAN/FBIOS]", "facebook"],
    [HOME, "", "Mozilla/5.0 (Linux; Android 14) Zalo android", "zalo"],
    [HOME, "", "Mozilla/5.0 (Windows NT 10.0) Chrome/140", "direct"],
  ])("%s from %s in %s", async (href, referrer, agent, expected) => {
    const { visitSource } = await load();
    expect(visitSource(href, referrer, agent)).toBe(expected);
  });
});

describe("report helpers", () => {
  it("finds the step that loses the most people", () => {
    expect(biggestDrop([100, 48, 17, 9, 3].map((visitors) => ({ visitors })))).toBe(1);
    expect(biggestDrop([10, 9, 2, 2, 2].map((visitors) => ({ visitors })))).toBe(2);
    expect(biggestDrop([3, 3, 3, 3, 3].map((visitors) => ({ visitors })))).toBe(-1);
  });

  it("draws quiet days as zero", () => {
    const days = fillDays(
      [{ day: "2026-12-31", visitors: 4, tried: 1, signups: 0 }],
      "2026-12-30",
      "2027-01-01",
    );
    expect(days.map((d) => [d.day, d.visitors])).toEqual([
      ["2026-12-30", 0],
      ["2026-12-31", 4],
      ["2027-01-01", 0],
    ]);
  });

  it("writes places, times and shares in plain Vietnamese", () => {
    expect(placeLabel("VN", "Ho Chi Minh City")).toBe("TP. Hồ Chí Minh");
    expect(placeLabel("VN", "")).toBe("Việt Nam, không rõ tỉnh");
    expect(placeLabel("", "")).toBe("Không rõ");
    expect(shortTime(45)).toBe("45 giây");
    expect(shortTime(190)).toBe("3 phút 10 giây");
    expect(share(1, 0)).toBe(0);
  });

  it("recognises the kind of device", () => {
    expect(deviceOf("Mozilla/5.0 (iPhone; CPU iPhone OS 19_0) Mobile/15E148")).toBe("phone");
    expect(deviceOf("Mozilla/5.0 (Linux; Android 14; SM-A156E) Mobile Safari")).toBe("phone");
    expect(deviceOf("Mozilla/5.0 (Linux; Android 14; SM-X200) Safari")).toBe("tablet");
    // Zalo adds its own "android" after "Mobile".
    expect(deviceOf("Mozilla/5.0 (Linux; Android 14) Mobile Safari Zalo android/24")).toBe("phone");
    expect(deviceOf("Mozilla/5.0 (Windows NT 10.0; Win64; x64)")).toBe("desktop");
  });
});
