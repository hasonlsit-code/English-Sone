import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { StartFinder } from "@/components/learn/StartFinder";
import { StartFinderDialog } from "@/components/learn/StartFinderDialog";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useGuestDiagnosis } from "@/hooks/use-learning-path";
import { PLACEMENT_QUESTIONS, type PlacementResult } from "@/lib/placement";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, onClick }: { children: ReactNode; onClick?: () => void }) => (
    <a href="/" onClick={onClick}>
      {children}
    </a>
  ),
  useNavigate: () => vi.fn(),
}));
vi.mock("@/hooks/use-auth", () => ({ useAuth: () => ({ user: null, loading: false }) }));
vi.mock("@/lib/progress", () => ({ useLessonScores: () => ({ data: {}, isSuccess: true }) }));
vi.mock("@/components/learn/TrialLesson", () => ({
  TrialLesson: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

const onResult = vi.fn<(result: PlacementResult) => void>();

const open = () =>
  render(
    <Dialog open>
      <DialogContent>
        <StartFinder onResult={onResult} actions={() => <button type="button">Học luôn</button>} />
      </DialogContent>
    </Dialog>,
  );
const press = (name: RegExp | string) => fireEvent.click(screen.getByRole("button", { name }));

beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn();
});
afterEach(() => {
  cleanup();
  onResult.mockClear();
});

describe("Finding a starting point", () => {
  it("takes someone who cannot speak yet to the first stage without questions", () => {
    open();
    press(/Tôi mới bắt đầu/);
    press(/Gần như chưa nói được/);
    expect(screen.getByText("Gợi ý điểm bắt đầu: Chặng 1")).toBeInTheDocument();
    expect(onResult.mock.calls[0]![0]).toMatchObject({ path: "start", startStage: "start-1" });
  });

  it("stops early when nothing is known, and puts the basics before IELTS", () => {
    open();
    press(/IELTS Speaking/);
    press(/Nói được vài câu ngắn/);
    for (let i = 0; i < 3; i++) press("Tôi không biết");
    expect(screen.getByText("Gợi ý điểm bắt đầu: Chặng 1")).toBeInTheDocument();
    expect(screen.getByText(/trước rồi vào IELTS sẽ dễ hơn/)).toBeInTheDocument();
    press("Vẫn vào IELTS ngay");
    expect(onResult.mock.lastCall![0]).toMatchObject({ path: "ielts", startStage: "ielts-1" });
  });

  it("asks which field, then starts a strong learner in that field", () => {
    open();
    press(/công việc hoặc chuyến đi/);
    press("Công sở & Kinh doanh");
    press(/Nói chuyện được về chủ đề quen/);
    for (const q of PLACEMENT_QUESTIONS) press(q.options[q.answer]!);
    expect(onResult.mock.lastCall![0]).toMatchObject({
      path: "field",
      startStage: "field-1",
      workTrack: "office",
      score: 10,
    });
  });

  it("keeps the visitor's result on screen until they close it, then shows it on the page", () => {
    localStorage.clear();
    const Page = () =>
      useGuestDiagnosis() ? (
        <p>Lộ trình của bạn</p>
      ) : (
        <StartFinderDialog path="start">
          <button type="button">Bắt đầu từ đây</button>
        </StartFinderDialog>
      );
    render(<Page />);
    press("Bắt đầu từ đây");
    press(/Gần như chưa nói được/);
    expect(screen.getByRole("button", { name: /Học thử bài đầu/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", { name: "Xem cả lộ trình" }));
    expect(screen.getByText("Lộ trình của bạn")).toBeInTheDocument();
  });
});
