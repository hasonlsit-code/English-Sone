import { QueryClient } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { TopPulseBar } from "@/components/dashboard/TopPulseBar";
import { sessionsQuery, type SessionRow } from "@/lib/progress";

const { range, abortSignal } = vi.hoisted(() => ({
  range: vi.fn().mockReturnThis(),
  abortSignal: vi.fn(),
}));
vi.mock("@/hooks/use-auth", () => ({ useAuth: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      range,
      abortSignal,
    }),
  },
}));

const session: SessionRow = {
  id: "1",
  label: "Chào hỏi hằng ngày",
  mode: "conversation",
  xp: 40,
  correct: 9,
  total: 10,
  newly_mastered: 1,
  created_at: "2026-12-24T03:00:00Z",
};

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("Weekly dashboard", () => {
  it("keeps the whole seven-day period when the first page is full", async () => {
    const latest = Array.from({ length: 30 }, (_, id) => ({ ...session, id: String(id) }));
    const previous = { ...session, id: "30", created_at: "2026-12-17T17:00:00Z" };
    abortSignal.mockResolvedValueOnce({ data: latest }).mockResolvedValueOnce({ data: [previous] });
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const items = await client.fetchQuery(sessionsQuery("learner", "2026-12-24"));
    expect(items).toHaveLength(31);
    expect(items.at(-1)).toEqual(previous);
    expect(range.mock.calls).toEqual([
      [0, 29],
      [30, 59],
    ]);
    client.clear();
  });
  it("stops fetching once the history reaches the previous week", async () => {
    const data = Array.from({ length: 30 }, (_, id) => ({
      ...session,
      id: String(id),
      created_at: "2026-12-17T16:59:59Z",
    }));
    abortSignal.mockResolvedValueOnce({ data });
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    await client.fetchQuery(sessionsQuery("learner", "2026-12-24"));
    expect(range).toHaveBeenCalledOnce();
    client.clear();
  });
  it("opens a day's journal, handles empty days and returns to the complete log", () => {
    render(
      <TopPulseBar
        weeklyDays={[
          { label: "T4", xp: 0, date: "2026-12-23", isToday: false, sessions: [] },
          { label: "T5", xp: 40, date: "2026-12-24", isToday: true, sessions: [session] },
        ]}
        goal={100}
        activeDays7={1}
        weeklyXp={40}
        bestStreak={1}
        sessions={[session]}
        modeLabels={{ conversation: "Hội thoại" }}
        mastery={[]}
      />,
    );
    const today = screen.getByRole("button", { name: /24\/12\/2026/ });
    fireEvent.click(today);
    expect(today).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("listitem")).toHaveTextContent(session.label);
    const empty = screen.getByRole("button", { name: /23\/12\/2026/ });
    fireEvent.click(empty);
    expect(screen.queryByRole("listitem")).toBeNull();
    expect(screen.getByText(/Chưa có buổi học trong ngày/)).toBeVisible();
    fireEvent.keyDown(empty, { key: "Escape" });
    const log = screen.getByRole("button", { name: /Nhật ký hoạt động/ });
    fireEvent.click(log);
    expect(log).toHaveAttribute("aria-expanded", "true");
    fireEvent.keyDown(log, { key: "Escape" });
    expect(log).toHaveAttribute("aria-expanded", "false");
  });
});
