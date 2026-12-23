import { describe, expect, it } from "vitest";

import {
  buildDailySeries,
  estimateAiCostUsd,
  formatDurationVi,
  getRangeWindow,
  percentDelta,
  saigonDateString,
  toCsv,
  validateAdminUserPatch,
} from "@/lib/admin-metrics";

describe("admin-metrics", () => {
  it("formats Vietnamese durations cleanly", () => {
    expect(formatDurationVi(0)).toBe("0 phút");
    expect(formatDurationVi(-10)).toBe("0 phút");
    expect(formatDurationVi(45)).toBe("< 1 phút");
    expect(formatDurationVi(1800)).toBe("30 phút");
    expect(formatDurationVi(3600)).toBe("1 giờ");
    expect(formatDurationVi(4500)).toBe("1 giờ 15 phút");
    expect(formatDurationVi(360000)).toBe("100 giờ");
  });

  it("estimates AI cost for flash-lite, flash, and pro models", () => {
    const lite = estimateAiCostUsd("gemini-3.5-flash-lite", 1_000_000, 1_000_000);
    const flash = estimateAiCostUsd("gemini-flash-latest", 1_000_000, 1_000_000);
    const pro = estimateAiCostUsd("gemini-2.5-pro", 1_000_000, 1_000_000);
    expect(lite).toBeCloseTo(0.375, 4);
    expect(flash).toBeCloseTo(0.75, 4);
    expect(pro).toBeCloseTo(6.25, 4);
    expect(estimateAiCostUsd("gemini-flash-lite", 0, 0)).toBe(0);
  });

  it("computes Saigon date ranges accurately across UTC midnight", () => {
    // 2026-12-23T18:00:00Z is already 2026-12-24 01:00 in Asia/Ho_Chi_Minh
    const now = new Date("2026-12-23T18:00:00Z");
    expect(saigonDateString(now)).toBe("2026-12-24");

    const todayWin = getRangeWindow("today", now);
    expect(todayWin.startDate).toBe("2026-12-24");
    expect(todayWin.prevStartDate).toBe("2026-12-23");
    expect(todayWin.prevEndDate).toBe("2026-12-23");

    const w7 = getRangeWindow("7d", now);
    expect(w7.startDate).toBe("2026-12-18");
    expect(w7.prevStartDate).toBe("2026-12-11");
    expect(w7.prevEndDate).toBe("2026-12-17");

    const w30 = getRangeWindow("30d", now);
    expect(w30.days).toBe(30);
    expect(w30.startDate).toBe("2026-11-25");

    const all = getRangeWindow("all", now);
    expect(all.startDate).toBeNull();
    expect(all.prevStartDate).toBeNull();
  });

  it("computes percentage deltas", () => {
    expect(percentDelta(120, 100)).toBe(20);
    expect(percentDelta(75, 100)).toBe(-25);
    expect(percentDelta(0, 0)).toBe(0);
    expect(percentDelta(10, 0)).toBeNull();
  });

  it("fills missing dates with zeroes in daily series", () => {
    const buckets = new Map([
      ["2026-12-01", { activeMinutes: 12.34, activeUsers: 2, sessions: 3 }],
      ["2026-12-03", { aiCalls: 5, newUsers: 1 }],
    ]);
    const series = buildDailySeries("2026-12-01", "2026-12-03", buckets);
    expect(series).toHaveLength(3);
    expect(series[0]).toEqual({
      date: "2026-12-01",
      newUsers: 0,
      activeUsers: 2,
      activeMinutes: 12.3,
      sessions: 3,
      aiCalls: 0,
    });
    expect(series[1]).toEqual({
      date: "2026-12-02",
      newUsers: 0,
      activeUsers: 0,
      activeMinutes: 0,
      sessions: 0,
      aiCalls: 0,
    });
    expect(series[2]).toEqual({
      date: "2026-12-03",
      newUsers: 1,
      activeUsers: 0,
      activeMinutes: 0,
      sessions: 0,
      aiCalls: 5,
    });
  });

  it("validates admin user patches and blocks self-demotion/suspension", () => {
    expect(
      validateAdminUserPatch("admin-1", "user-2", {
        role: "analyst",
        status: "active",
        ai_daily_limit: 50,
        note: " QA team ",
      }),
    ).toEqual({
      ok: true,
      data: { role: "analyst", status: "active", ai_daily_limit: 50, note: "QA team" },
    });

    expect(
      validateAdminUserPatch("admin-1", "user-2", { ai_daily_limit: null }),
    ).toEqual({ ok: true, data: { ai_daily_limit: null } });

    expect(validateAdminUserPatch("admin-1", "admin-1", { role: "user" }).ok).toBe(false);
    expect(validateAdminUserPatch("admin-1", "admin-1", { status: "suspended" }).ok).toBe(false);
    expect(validateAdminUserPatch("admin-1", "user-2", { role: "superadmin" }).ok).toBe(false);
    expect(validateAdminUserPatch("admin-1", "user-2", { ai_daily_limit: -5 }).ok).toBe(false);
    expect(validateAdminUserPatch("admin-1", "user-2", { ai_daily_limit: 9999 }).ok).toBe(false);
    expect(validateAdminUserPatch("admin-1", "user-2", {}).ok).toBe(false);
  });

  it("escapes CSV cells with commas, quotes, and newlines and adds UTF-8 BOM", () => {
    const csv = toCsv(
      ["Tên", "Ghi chú"],
      [
        ["Nguyễn \"An\", Bé", "Dòng 1\nDòng 2"],
        ["Bình", null],
      ],
    );
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain('"Nguyễn ""An"", Bé","Dòng 1\nDòng 2"');
    expect(csv).toContain("Bình,");
  });
});
