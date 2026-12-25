import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CourseWorld } from "@/components/home/CourseWorld";
import { CREW, WorldHero } from "@/components/home/WorldHero";
import { hasCourseModel } from "@/components/three/courseModels";
import { mount as mountCrew, type CrewState } from "@/components/three/crewScene";
import { mount as mountIslands, mountOne } from "@/components/three/islandScene";
import type { StageOptions } from "@/components/three/stage";
import { TRACKS, getTrack } from "@/data/curriculum";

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
  Link: ({ children, params }: { children: ReactNode; params?: { trackId?: string } }) => (
    <a href={`/learn/${params?.trackId ?? ""}`}>{children}</a>
  ),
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

const openTracks = TRACKS.filter((t) => t.status !== "soon");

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
  it("has a landmark for every open course", () => {
    expect(openTracks.filter((t) => !hasCourseModel(t.id))).toEqual([]);
  });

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

  it("turns the ring and shows a single island without failing", () => {
    const ids = openTracks.map((t) => t.id);
    const ring = run(mountIslands, { ids, active: 0 });
    vi.advanceTimersByTime(300);
    ring.stateRef.current = { ids, active: ids.length - 1 };
    vi.advanceTimersByTime(600);
    expect(ring.setReady.mock.calls).toEqual([[true]]);
    ring.stage.dispose();
    const one = run(mountOne, { ids: ["travel"], active: 0 });
    vi.advanceTimersByTime(300);
    expect(one.setReady.mock.calls).toEqual([[true]]);
    one.stage.dispose();
  });

  it("stays usable without WebGL", async () => {
    const context = vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    render(
      <>
        <WorldHero lesson={getTrack("core")!.units[0]!.lessons[0]!} />
        <CourseWorld />
      </>,
    );
    await waitFor(() => expect(context).toHaveBeenCalled());
    expect(screen.getByText(/Kiki hỏi/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Câu khác" }));
    expect(screen.getByText(/Milo hỏi/)).toBeInTheDocument();

    const last = openTracks.at(-1)!;
    fireEvent.click(screen.getByRole("button", { name: last.title }));
    expect(screen.getByRole("heading", { name: last.title })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Lộ trình sau" }));
    expect(screen.getByRole("heading", { name: openTracks[0]!.title })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Xem lộ trình này" })).toHaveAttribute(
      "href",
      `/learn/${openTracks[0]!.id}`,
    );
  });
});
