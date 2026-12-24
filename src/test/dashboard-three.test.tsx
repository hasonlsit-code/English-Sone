import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Pet3DCanvas } from "@/components/three/Pet3DCanvas";
import { mount, type PetState } from "@/components/three/petScene";
import { DEFAULT_PET } from "@/lib/pet";

// Run the actual scene builders and frame scheduler. Only GPU calls are unavailable in jsdom.
const gpu = vi.hoisted(() => ({ render: vi.fn(), dispose: vi.fn() }));
vi.mock("three", async (importOriginal) => ({
  ...(await importOriginal<typeof import("three")>()),
  WebGLRenderer: class {
    setDrawingBufferSize = vi.fn();
    render = gpu.render;
    dispose = gpu.dispose;
  },
}));

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("Dashboard 3D companion", () => {
  it("keeps the named keyboard and pointer control available without WebGL", async () => {
    const context = vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const onPetClick = vi.fn();
    render(<Pet3DCanvas pet={DEFAULT_PET} onPetClick={onPetClick} />);
    const pet = screen.getByRole("button", { name: "Tương tác với thú cưng Sona" });
    await waitFor(() => expect(context).toHaveBeenCalled());
    expect(pet).toHaveTextContent("🦊");
    fireEvent.keyDown(pet, { key: "Enter" });
    fireEvent.keyDown(pet, { key: " " });
    fireEvent.keyDown(pet, { key: " ", repeat: true });
    fireEvent.click(pet);
    expect(onPetClick).toHaveBeenCalledTimes(3);
  });

  it("repaints a static preview after edits or WebGL recovery and releases it on unmount", () => {
    vi.useFakeTimers();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
      {} as WebGL2RenderingContext,
    );
    const motion = Object.assign(new EventTarget(), { matches: true });
    vi.stubGlobal("matchMedia", () => motion);
    const host = document.createElement("div");
    Object.defineProperties(host, { clientWidth: { value: 230 }, clientHeight: { value: 220 } });
    const state: PetState = { pet: DEFAULT_PET, mood: "idle", hop: { current: false } };
    const pausedRef = { current: false };
    const setReady = vi.fn();
    const stage = mount({
      host,
      globalPointer: false,
      stateRef: { current: state },
      pausedRef,
      setReady,
    });
    const canvas = host.querySelector("canvas")!;
    vi.advanceTimersByTime(200);
    expect(gpu.render).toHaveBeenCalledTimes(1);
    expect(setReady).toHaveBeenLastCalledWith(true);

    state.pet = { ...state.pet, species: "owl", accessory: "scarf", aura: "books" };
    stage.refresh();
    vi.advanceTimersByTime(200);
    expect(gpu.render).toHaveBeenCalledTimes(2);
    expect(host.querySelector("canvas")).toBe(canvas);

    canvas.dispatchEvent(new Event("webglcontextlost"));
    expect(setReady).toHaveBeenLastCalledWith(false);
    canvas.dispatchEvent(new Event("webglcontextrestored"));
    vi.advanceTimersByTime(200);
    expect(setReady).toHaveBeenLastCalledWith(true);
    expect(gpu.render).toHaveBeenCalledTimes(3);

    motion.matches = false;
    motion.dispatchEvent(new Event("change"));
    vi.advanceTimersByTime(200);
    const frames = gpu.render.mock.calls.length;
    expect(frames).toBeGreaterThan(4);
    pausedRef.current = true;
    stage.refresh();
    vi.advanceTimersByTime(200);
    expect(gpu.render).toHaveBeenCalledTimes(frames);
    stage.dispose();
    expect(gpu.dispose).toHaveBeenCalledOnce();
    expect(host.querySelector("canvas")).toBeNull();
  });
});
