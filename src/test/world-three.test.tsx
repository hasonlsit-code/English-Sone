import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CREW, WorldHero } from "@/components/home/WorldHero";
import { mount as mountCrew, type CrewState } from "@/components/three/crewScene";
import type { StageOptions } from "@/components/three/stage";
import { getTrack } from "@/data/curriculum";

// Real scene builders and scheduler. Only GPU calls are unavailable in jsdom.
const gpu = vi.hoisted(() => ({ render: vi.fn(), dispose: vi.fn() }));
vi.mock("three", async (importOriginal) => ({
  ...(await importOriginal<typeof import("three")>()),
  WebGLRenderer: class {
    setDrawingBufferSize = vi.fn();
    render = gpu.render;
    dispose = gpu.dispose;
  },
}));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: ReactNode }) => <a href="/">{children}</a>,
}));
vi.mock("@/components/learn/TrialLesson", () => ({
  TrialLesson: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

function run<T>(mount: (o: StageOptions<T>) => { refresh(): void; dispose(): void }, state: T) {
  vi.useFakeTimers();
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({} as WebGL2RenderingContext);
  vi.stubGlobal("matchMedia", () => Object.assign(new EventTarget(), { matches: false }));
  const host = document.createElement("div");
  Object.defineProperties(host, { clientWidth: { value: 600 }, clientHeight: { value: 400 } });
  const stateRef = { current: state };
  const setReady = vi.fn();
  const stage = mount({
    ...{ host, stateRef, setReady },
    globalPointer: false,
    pausedRef: { current: false },
  });
  return { stage, stateRef, setReady, host };
}

describe("Front page 3D world", () => {
  it("keeps drawing while companions trade places and frees the scene", () => {
    const { stage, stateRef, setReady, host } = run<CrewState>(mountCrew, {
      pets: CREW,
      active: 0,
    });
    vi.advanceTimersByTime(1500);
    for (const active of [1, 2, 3, 0]) {
      stateRef.current = { pets: CREW, active };
      vi.advanceTimersByTime(300);
    }
    expect(setReady.mock.calls).toEqual([[true]]);
    expect(gpu.render.mock.calls.length).toBeGreaterThan(40);
    stage.dispose();
    expect(gpu.dispose).toHaveBeenCalledOnce();
    expect(host.querySelector("canvas")).toBeNull();
  });

  it("stays usable without WebGL", async () => {
    const context = vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    render(<WorldHero lesson={getTrack("core")!.units[0]!.lessons[0]!} />);
    await waitFor(() => expect(context).toHaveBeenCalled());
    expect(screen.getByText(/Kiki hỏi/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Câu khác" }));
    expect(screen.getByText(/Milo hỏi/)).toBeInTheDocument();
  });
});
