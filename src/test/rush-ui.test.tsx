import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { RushLobby } from "@/components/game/rush/RushLobby";
import { VietlishLaneArena } from "@/components/game/rush/VietlishLaneArena";
import { buildRushDeck } from "@/lib/sona-rush";

vi.mock("@/components/three/GameCard3DCanvas", () => ({ GameCard3DCanvas: () => null }));

afterEach(cleanup);

describe("Sona Rush controls", () => {
  it("keeps Daily independent of the chosen Survival topic and exposes pace and sound controls", () => {
    const props = {
      today: "2026-12-24",
      stats: { gamesPlayed: 3, bestCombo: 7, bestEndlessScore: 250 },
      pace: "standard",
      topic: "ielts",
      muted: false,
      musicEnabled: true,
      onToggleMusic: vi.fn(),
      toggleMute: vi.fn(),
      choosePace: vi.fn(),
      setTopic: vi.fn(),
      startRun: vi.fn(),
    } as const;
    render(<RushLobby {...props} />);
    const pace = within(screen.getByRole("group", { name: "Chọn nhịp độ" }));
    expect(pace.getByRole("button", { pressed: true })).toHaveTextContent("Chuẩn");
    fireEvent.click(pace.getByRole("button", { name: /Siêu tốc/ }));
    expect(props.choosePace).toHaveBeenCalledWith("turbo");
    fireEvent.click(screen.getByRole("button", { name: "Tắt nhạc nền" }));
    expect(props.onToggleMusic).toHaveBeenCalledOnce();
    expect(props.toggleMute).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Tắt hiệu ứng âm thanh" }));
    expect(props.toggleMute).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Chơi Daily Rush" }));
    fireEvent.click(screen.getByRole("button", { name: "Bắt đầu sinh tồn" }));
    expect(props.startRun.mock.calls).toEqual([
      ["daily", "all"],
      ["endless", "ielts"],
    ]);
    fireEvent.change(screen.getByRole("combobox", { name: "Chủ đề sinh tồn" }), {
      target: { value: "office" },
    });
    expect(props.setTopic).toHaveBeenCalledWith("office");
  });

  it("previews the dragged lane and locks both gates once an answer is recorded", () => {
    const wave = buildRushDeck({ mode: "daily", dateSeed: "2026-12-24" }).find(
      (w) => w.kind === "vietlish",
    );
    if (!wave) throw new Error("Missing Vietlish wave");
    const props = {
      wave,
      activeLane: 0,
      onChangeLane: vi.fn(),
      onDashPick: vi.fn(),
      elapsedPct: 0,
      answered: false,
      pickedOpt: null,
      mood: "idle",
      fever: false,
      paused: false,
      dragX: 80,
      dragging: true,
      onPointerDown: vi.fn(),
      onPointerMove: vi.fn(),
      onPointerUp: vi.fn(),
    } as const;
    const { rerender } = render(<VietlishLaneArena {...props} />);
    const [left, right] = screen.getAllByRole("button");
    expect(right).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(right!);
    expect(props.onDashPick).toHaveBeenCalledWith(1);
    rerender(
      <VietlishLaneArena
        {...props}
        activeLane={1}
        dragging={false}
        dragX={0}
        answered
        pickedOpt={wave.options[1]}
      />,
    );
    expect(left).toBeDisabled();
    expect(right).toBeDisabled();
    expect(screen.getByText(wave.correctEn).closest("button")).toHaveAttribute("data-state", "win");
    expect(screen.queryByRole("button", { name: /Vượt cổng/ })).toBeNull();
  });
});
