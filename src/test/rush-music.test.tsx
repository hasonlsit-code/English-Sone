import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useRushMusic } from "@/components/game/rush/useRushMusic";
import { setSfxMuted } from "@/lib/game-sfx";

const lobby = { playing: false, paused: false, speaking: false, boss: false };
const match = { ...lobby, playing: true };

function setupPlayer() {
  const settings = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => settings.get(key) ?? null,
    setItem: (key: string, value: string) => settings.set(key, value),
  });
  const gain = { value: 0, cancelScheduledValues: vi.fn(), setTargetAtTime: vi.fn() };
  const source = { loop: false, connect: vi.fn(), start: vi.fn() };
  const context = {
    currentTime: 2,
    createGain: () => ({ gain, connect: vi.fn(), disconnect: vi.fn() }),
    decodeAudioData: vi.fn().mockResolvedValue({}),
    createBufferSource: () => source,
    close: vi.fn().mockResolvedValue(undefined),
    resume: vi.fn().mockResolvedValue(undefined),
    suspend: vi.fn().mockResolvedValue(undefined),
  };
  vi.stubGlobal(
    "AudioContext",
    class {
      constructor() {
        return context;
      }
    },
  );
  const request = vi
    .fn()
    .mockResolvedValue({ ok: true, arrayBuffer: async () => new ArrayBuffer(0) });
  vi.stubGlobal("fetch", request);
  return { gain, source, context, request };
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Sona Rush music", () => {
  it("keeps the previous opt-out and remembers music independently of effects", () => {
    const { request } = setupPlayer();
    setSfxMuted(true);
    const first = renderHook(() => useRushMusic(lobby));
    expect(first.result.current.volume).toBe(0);
    act(() => first.result.current.startRun());
    expect(request).not.toHaveBeenCalled();
    setSfxMuted(false);
    first.unmount();
    const next = renderHook(() => useRushMusic(lobby));
    expect(next.result.current.volume).toBe(0);
    act(() => next.result.current.changeVolume(40));
    act(() => next.result.current.toggle());
    expect(next.result.current.volume).toBe(0);
    act(() => next.result.current.toggle());
    expect(next.result.current.volume).toBe(40);
    expect(request).not.toHaveBeenCalled();
    next.unmount();
    expect(renderHook(() => useRushMusic(lobby)).result.current.volume).toBe(40);
  });

  it("loops a single track, ducks under prompts and holds for pause and Boss", async () => {
    const { request, gain, source, context } = setupPlayer();
    const { result, rerender } = renderHook(useRushMusic, { initialProps: lobby });
    act(() => result.current.startRun());
    rerender(match);
    await waitFor(() => expect(source.start).toHaveBeenCalledOnce());
    expect(source.loop).toBe(true);
    expect(gain.setTargetAtTime.mock.lastCall?.[0]).toBeCloseTo(0.25);
    rerender({ ...match, speaking: true });
    expect(gain.setTargetAtTime.mock.lastCall?.[0]).toBeCloseTo(0.04);
    rerender({ ...match, paused: true });
    expect(context.suspend).toHaveBeenCalledOnce();
    rerender(match);
    expect(gain.setTargetAtTime.mock.lastCall?.[0]).toBeCloseTo(0.25);
    rerender({ ...match, boss: true });
    expect(context.suspend).toHaveBeenCalledTimes(2);
    rerender(lobby);
    expect(request).toHaveBeenCalledOnce();
    expect(context.close).toHaveBeenCalledOnce();
  });

  it("does not start a late download after leaving the game", async () => {
    const { request, context, source } = setupPlayer();
    const { result, unmount } = renderHook(() => useRushMusic(match));
    act(() => result.current.startRun());
    unmount();
    expect(request.mock.calls[0]?.[1].signal.aborted).toBe(true);
    await act(async () => {});
    expect(source.start).not.toHaveBeenCalled();
    expect(context.close).toHaveBeenCalledOnce();
  });
});
