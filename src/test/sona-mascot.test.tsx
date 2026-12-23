import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ChatWidget } from "@/components/chat/ChatWidget";
import { openTutor } from "@/components/chat/tutor-store";
import { chatMood, sonaGaze, sonaSpeechEvents } from "@/lib/sona-expression";

vi.mock("@tanstack/react-router", () => ({ useRouterState: () => "/" }));
vi.mock("@/hooks/use-auth", () => ({ useAuth: () => ({ user: { id: "student" } }) }));
vi.mock("@/lib/preferences", () => ({ usePrefs: () => ({}) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { getSession: async () => ({ data: {} }) } },
}));

afterEach(() => {
  vi.unstubAllGlobals();
  sessionStorage.clear();
});

describe("Sona", () => {
  it("follows typing and prioritizes the microphone over the text input", () => {
    expect(sonaGaze("focused", 0).x).toBeLessThan(sonaGaze("focused", 25).x);
    expect(sonaGaze("focused", 500)).toEqual(sonaGaze("focused", 30));
    expect(chatMood({ listening: true, focused: true, speaking: false, waiting: false })).toBe(
      "listening",
    );
  });

  it.each(["onEnd", "onError", "onCancel"] as const)("stops mouth movement on %s", (event) => {
    const set = vi.fn();
    const events = sonaSpeechEvents(set, 3, null);
    events.onStart();
    expect(set).toHaveBeenLastCalledWith(3);
    events[event]();
    expect(set).toHaveBeenLastCalledWith(null);
  });

  it("moves from looking at the input to thinking and talking as a reply streams in", async () => {
    const scroll = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "scrollTo");
    Object.defineProperty(HTMLElement.prototype, "scrollTo", {
      configurable: true,
      value: vi.fn(),
    });
    let stream!: ReadableStreamDefaultController<Uint8Array>;
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        stream = controller;
      },
    });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, body }));
    try {
      render(<ChatWidget />);
      act(() => openTutor());
      const input = screen.getByRole("textbox");
      const avatar = screen.getByRole("dialog").querySelector("header [data-mood]");
      act(() => input.focus());
      expect(avatar).toHaveAttribute("data-mood", "focused");
      fireEvent.change(input, { target: { value: "Hello" } });
      fireEvent.keyDown(input, { key: "Enter" });
      expect(avatar).toHaveAttribute("data-mood", "thinking");
      stream.enqueue(new TextEncoder().encode("Hi there!"));
      await waitFor(() => expect(avatar).toHaveAttribute("data-mood", "speaking"));
      expect(avatar?.querySelector(".sona-talk")).toBeInTheDocument();
      stream.close();
      await waitFor(() => expect(avatar).toHaveAttribute("data-mood", "focused"));
      act(() => input.blur());
      expect(avatar).toHaveAttribute("data-mood", "idle");
    } finally {
      if (scroll) Object.defineProperty(HTMLElement.prototype, "scrollTo", scroll);
      else Reflect.deleteProperty(HTMLElement.prototype, "scrollTo");
    }
  });
});
