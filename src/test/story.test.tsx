import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { StoryScroll } from "@/components/home/StoryScroll";
import { DAY, STORY } from "@/components/home/story";
import { LIVE } from "@/components/home/story-driver";
import { changeAt, flapAt, painAt, placeAt, ticketAt } from "@/components/home/story-motion";
import { PlaceHead } from "@/components/learn/PlaceHead";
import { PLACE_LINES } from "@/components/learn/place-lines";
import { TRACKS, allLessons, getTrack } from "@/data/curriculum";
import { FIELD_TRACK_IDS } from "@/lib/paths";

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    children,
    params,
    className,
  }: {
    children: ReactNode;
    params?: { trackId?: string };
    className?: string;
  }) => (
    <a href={`/learn/${params?.trackId ?? ""}`} className={className}>
      {children}
    </a>
  ),
}));

const openTracks = TRACKS.filter((t) => t.status !== "soon");

/** A visitor's motion setting that can change while the page is open. */
function motion(on: boolean) {
  const live = Object.assign(new EventTarget(), { matches: on });
  vi.stubGlobal("matchMedia", (query: string) =>
    query === LIVE ? live : Object.assign(new EventTarget(), { matches: false }),
  );
  return (next: boolean) => {
    live.matches = next;
    live.dispatchEvent(new Event("change"));
  };
}

const observers = vi.fn();
const unobserved = vi.fn();
const rain = { play: vi.fn(), pause: vi.fn(), cancel: vi.fn() };

beforeEach(() => {
  class Observer {
    observe = observers;
    disconnect = unobserved;
  }
  vi.stubGlobal("ResizeObserver", Observer);
  vi.stubGlobal("IntersectionObserver", Observer);
  HTMLElement.prototype.animate = vi.fn(() => rain as unknown as Animation);
  HTMLImageElement.prototype.decode = () => Promise.resolve();
});

afterEach(() => {
  cleanup(); // first, so its disconnects are not counted in the next test
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("Landing story", () => {
  it("is complete in the server's HTML, with everything at rest", () => {
    const page = document.createElement("div");
    page.innerHTML = renderToString(<StoryScroll />);
    for (const { title, text, line, vi: translation } of STORY) {
      for (const words of [title, text, line, translation]) {
        expect(page.textContent).toContain(words);
      }
    }
    expect(page.querySelectorAll("[style], .is-off, .is-next, [aria-current]")).toHaveLength(0);
  });

  it("names every place once and links to all ten courses", () => {
    motion(false);
    render(<StoryScroll />);
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(1);
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual([
      ...STORY.map((p) => p.title),
      "Còn bạn, mai cần nói ở đâu?",
    ]);
    for (const { id, title, action } of STORY) {
      const place = screen.getByRole("article", { name: title });
      expect(within(place).getByRole("link", { name: action })).toHaveAttribute(
        "href",
        `/learn/${id}`,
      );
    }
    // Grouped by way in, first steps first.
    const groups = [...document.querySelectorAll(".ways-in")].map((g) =>
      [...g.querySelectorAll(".windows a")].map((a) => a.getAttribute("href")!.slice(7)),
    );
    expect(groups).toEqual([["core", "pronunciation"], ["ielts"], [...FIELD_TRACK_IDS]]);
    expect(groups.flat().sort()).toEqual(openTracks.map((t) => t.id).sort());
  });

  it("reads the departure board as one sentence, not as letters", () => {
    motion(false);
    render(<StoryScroll />);
    const say = document.querySelector(".board .say")!;
    expect(say.querySelector(".sr-only")).toHaveTextContent(STORY[0]!.line);
    expect(say.querySelector("[data-flap]")).toHaveAttribute("aria-hidden", "true");
    expect(say.querySelector("[data-flap]")!.textContent).toBe(STORY[0]!.line);
  });

  it("takes day line links to their place and moves focus there", () => {
    motion(false);
    const scroll = vi.fn();
    HTMLElement.prototype.scrollIntoView = scroll;
    render(<StoryScroll />);
    const line = screen.getByRole("navigation", { name: "Các nơi trong câu chuyện" });
    const links = within(line).getAllByRole("link");
    expect(links.map((a) => a.getAttribute("aria-label"))).toEqual(DAY.map((d) => d.label));
    expect(links.every((a) => document.querySelector(a.getAttribute("href")!))).toBe(true);
    expect(fireEvent.click(within(line).getByRole("link", { name: "Ngân hàng" }))).toBe(false);
    expect(scroll.mock.contexts[0]).toBe(document.getElementById("noi-banking"));
    expect(screen.getByRole("heading", { name: STORY[1]!.title })).toHaveFocus();
  });

  it("keeps the reader's place when motion is switched off, and leaves the rest of the page alone", () => {
    const setMotion = motion(true);
    const scroll = vi.fn();
    HTMLElement.prototype.scrollIntoView = scroll;
    // Seven places of 1000px each, as if the story began at the top of the page.
    vi.spyOn(HTMLElement.prototype, "offsetTop", "get").mockImplementation(function (
      this: HTMLElement,
    ) {
      return [...document.querySelectorAll("[data-place]")].indexOf(this) * 1000;
    });
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(7000);
    vi.stubGlobal("scrollY", 2500);
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
      top: -2500,
    } as DOMRect);
    render(<StoryScroll />);
    setMotion(false);
    expect(scroll.mock.contexts).toEqual([document.getElementById("noi-banking")]);

    vi.stubGlobal("scrollY", 9000);
    fireEvent.scroll(window);
    setMotion(true);
    expect(scroll).toHaveBeenCalledTimes(1);
    vi.restoreAllMocks();
  });

  it("hides the listen buttons on a device without a voice", () => {
    motion(false);
    render(<StoryScroll />);
    expect(screen.queryByRole("button", { name: /^Nghe câu/ })).toBeNull();
  });

  it("goes back to the reading version when motion is turned off, and leaves nothing behind", () => {
    const setMotion = motion(true);
    const { container, unmount } = render(<StoryScroll />);
    const staged = () => container.querySelectorAll('.is-off, .is-next, [aria-current="true"]');
    const moved = () =>
      [...container.querySelectorAll<HTMLElement>("*")].filter((n) => n.style?.transform);
    expect(staged().length).toBeGreaterThan(0);
    expect(moved().length).toBeGreaterThan(0);

    setMotion(false);
    expect(staged()).toHaveLength(0);
    expect(moved()).toHaveLength(0);
    expect(rain.cancel).toHaveBeenCalledTimes(2);

    setMotion(true);
    expect(staged().length).toBeGreaterThan(0);
    const ask = vi.spyOn(window, "requestAnimationFrame");
    unmount();
    expect(unobserved).toHaveBeenCalledTimes(6);
    expect(rain.cancel).toHaveBeenCalledTimes(4);
    fireEvent.scroll(window);
    setMotion(true);
    expect(ask).not.toHaveBeenCalled();
    expect(observers).toHaveBeenCalledTimes(13);
  });
});

describe("Story timeline", () => {
  it("switches places exactly half way through a change", () => {
    const cuts = [100, 800, 1900];
    expect([0, 100, 799, 800, 5000].map((y) => placeAt(cuts, y))).toEqual([0, 0, 0, 1, 2]);
    expect(changeAt(800, 800, 300)).toBe(0.5);
    expect(changeAt(800, 500, 300)).toBe(0);
    expect(changeAt(800, 1100, 300)).toBe(1);
  });

  it("has every place at rest from the middle to the end", () => {
    for (const p of [0.5, 0.75, 1]) {
      expect(flapAt(p, 34, 35)).toBe(1);
      expect(painAt(p)).toBe(5); // the "6"
      expect(ticketAt(p)).toBe(1);
    }
    expect(flapAt(0.1, 0, 35)).toBe(0);
    expect(ticketAt(0)).toBe(0);
    expect(Math.max(...Array.from({ length: 50 }, (_, i) => painAt(i / 50)))).toBeCloseTo(6, 1);
  });
});

describe("Course page header", () => {
  it("has a place for every open course, with a line from that course", () => {
    expect(openTracks.filter((t) => !PLACE_LINES[t.id])).toEqual([]);
    const said = JSON.stringify(allLessons());
    for (const { line } of Object.values(PLACE_LINES)) {
      expect(said).toContain(line.replaceAll("*", "").replace(/\.$/, ""));
    }
  });

  it("shows the course, its line and the main button", () => {
    render(<PlaceHead track={getTrack("pronunciation")!} action={<a href="/auth">Đăng ký</a>} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      getTrack("pronunciation")!.title,
    );
    expect(document.querySelector(".say")).toHaveTextContent("I need a cup of hot tea.");
    expect(screen.getByRole("link", { name: "Đăng ký" })).toHaveClass("cta", "brand-cta");
  });
});
