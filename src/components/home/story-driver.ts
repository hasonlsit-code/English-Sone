import {
  CAMERA,
  back,
  changeAt,
  clamp,
  ease,
  flapAt,
  mix,
  painAt,
  part,
  placeAt,
  ticketAt,
} from "./story-motion";

// The same conditions as the live and upright blocks in story.css.
export const LIVE = "(prefers-reduced-motion: no-preference) and (min-height: 600px)";
const UPRIGHT = "(max-width: 767px), (max-aspect-ratio: 11/10)";

/** What passes the lens at each change of place, by data-pass name. */
const PASSING = [
  ["bus"],
  ["clouds", "jet"],
  ["doorL", "doorR"],
  ["curtain"],
  ["umbrella"],
  ["night"],
];
const NIGHT_GARDEN = "/study/places/garden/night.webp";

/**
 * Runs the story while motion is welcome, and puts the page back to its reading version when it is
 * not. The two can switch while the page is open. Returns the clean-up.
 */
export function runStory(story: HTMLElement) {
  const live = matchMedia(LIVE);
  const page = document.documentElement;
  const places = [...story.querySelectorAll<HTMLElement>("[data-place]")];
  const last = places.length - 1;
  let isLive = live.matches;
  let stop = isLive ? start(story) : undefined;

  // Turning a phone or switching motion changes every height, and the same scroll position would
  // then be another place or even past the story. So the reader's place is remembered and restored.
  let width = page.clientWidth;
  let y = window.scrollY;
  let edges: number[] = [];
  const measure = () => {
    if (width !== page.clientWidth || isLive !== live.matches) return; // update() still needs the old ones
    const header = parseFloat(getComputedStyle(story).getPropertyValue("--header")) || 0;
    const top = story.getBoundingClientRect().top + window.scrollY - header;
    edges = [...places.map((n) => top + n.offsetTop), top + story.offsetHeight];
  };
  const update = () => {
    const switched = isLive !== live.matches;
    if (!switched && width === page.clientWidth) return;
    const inside = y >= edges[0]! && y < edges[last + 1]!;
    const i = placeAt(edges.slice(0, -1), y);
    const along = (y - edges[i]!) / (edges[i + 1]! - edges[i]!);
    width = page.clientWidth;
    if (switched) {
      isLive = live.matches;
      stop?.();
      stop = isLive ? start(story) : undefined;
    }
    measure();
    if (!inside) return;
    if (switched && i < last) {
      places[i]!.querySelector(".stop")!.scrollIntoView({ behavior: "instant" });
    } else {
      const top = edges[i]! + along * (edges[i + 1]! - edges[i]!);
      window.scrollTo({ top, behavior: "instant" });
    }
  };

  measure();
  const listeners = new AbortController();
  const { signal } = listeners;
  window.addEventListener("scroll", () => (y = window.scrollY), { passive: true, signal });
  window.addEventListener("resize", update, { signal });
  live.addEventListener("change", update);
  const resized = new ResizeObserver(measure);
  resized.observe(document.body);
  return () => {
    listeners.abort();
    live.removeEventListener("change", update);
    resized.disconnect();
    stop?.();
  };
}

/** Ties the story to the scroll position. Writes only transform, opacity and visibility. */
function start(story: HTMLElement) {
  const all = (selector: string) => [...story.querySelectorAll<HTMLElement>(selector)];
  const one = (selector: string) => story.querySelector<HTMLElement>(selector)!;
  const upright = matchMedia(UPRIGHT);
  const listeners = new AbortController();

  const places = all("[data-place]");
  const links = all(".way a");
  const passing = one(".passing");
  const way = one(".way");
  const orb = one(".orb");
  const [sun, moon] = all(".orb i") as [HTMLElement, HTMLElement];
  const letters = all("[data-flap] i");
  const ink = one("[data-ink]");
  const inkArt = ink.firstElementChild as SVGElement;
  const talk = one("[data-talk]");
  const bubbles = all("[data-talk] p");
  const mark = one("[data-mark]");
  const slip = one("[data-slip]");
  const rain = one(".rain");
  const pass = Object.fromEntries(all("[data-pass]").map((n) => [n.dataset["pass"]!, n]));
  const layers = Object.keys(CAMERA).map((id) => ({
    id,
    back: one(`[data-place=${id}] [data-l=back]`),
    cast: one(`[data-place=${id}] [data-l=cast]`),
    front: one(`[data-place=${id}] [data-l=front]`),
  }));

  /** The one small motion each place owns. p is 0 at the change of place, 1 at the next. */
  const own: Record<string, (p: number) => void> = {
    travel(p) {
      letters.forEach((n, i) => {
        const k = flapAt(p, i, letters.length);
        const turn = 0.04 + 0.96 * Math.abs(Math.cos((1 - k) * Math.PI * 1.5));
        n.style.transform = k < 1 ? `scaleY(${turn})` : "none";
        n.style.opacity = k > 0 ? "1" : "0";
      });
    },
    banking(p) {
      const t = ease(part(p, 0.24, 0.5));
      // Two opposite slides make a wipe without clip-path.
      ink.style.transform = `translate3d(${(t - 1) * 100}%,0,0)`;
      inkArt.style.transform = `translate3d(${(1 - t) * 100}%,0,0)`;
    },
    office(p) {
      // Over the picture the bubbles move with the people; upright they are a plain list.
      talk.style.transform = upright.matches ? "" : CAMERA["office"]!.cast(p);
      bubbles.forEach((n, i) => {
        const t = part(p, 0.14 + i * 0.11, 0.24 + i * 0.11);
        n.style.transform = `scale(${t ? back(t) : 0})`;
        n.style.opacity = t ? "1" : "0";
      });
    },
    health(p) {
      mark.style.transform = `translate3d(${painAt(p) * 100}%,0,0)`;
    },
    fnb(p) {
      slip.style.transform = `translate3d(0,${mix(-104, 0, ticketAt(p))}%,0)`;
    },
  };

  let size: Record<string, { w: number; h: number; top: number }> = {};
  const move = (name: string, on: boolean, transform: string) => {
    pass[name]!.style.visibility = on ? "visible" : "hidden";
    pass[name]!.style.transform = transform;
  };
  /** Covers the whole stage at q = 0.5. */
  const cloudBank = (name: string, q: number, h: number) => {
    const { top, h: bank } = size[name]!;
    const y = q < 0.5 ? mix(h, -top, q * 2) : mix(-top, -bank, q * 2 - 1);
    return `translate3d(0,${y}px,0)`;
  };
  /**
   * One change of place: q is its progress, w and h the stage. `parked` means the object waits just
   * off stage, visible, so the browser has painted it before it is needed.
   */
  const changes: ((q: number, w: number, h: number, on: boolean, parked: boolean) => void)[] = [
    (q, w, _h, on) => {
      const x = mix(-size["bus"]!.w, w, q);
      move("bus", on, `translate3d(${x}px,${Math.sin(q * 34) * 3}px,0)`);
    },
    (q, w, h, on) => {
      move("clouds", on, cloudBank("clouds", q, h));
      const j = part(q, 0.12, 0.92);
      const x = mix(-size["jet"]!.w * 1.1, w * 1.05, j);
      const y = mix(h * 0.72, -h * 0.12, j);
      move("jet", on, `translate3d(${x}px,${y}px,0) rotate(${mix(-2, -7, j)}deg)`);
    },
    (q, _w, _h, on) => {
      const t = q < 0.5 ? ease(part(q, 0, 0.42)) : 1 - ease(part(q, 0.58, 1));
      move("doorL", on, `translate3d(${(t - 1) * 100}%,0,0)`);
      move("doorR", on, `translate3d(${(1 - t) * 100}%,0,0)`);
    },
    (q, w, _h, on) => move("curtain", on, `translate3d(${mix(w, -w * 1.45, q)}px,0,0)`),
    (q, w, h, on, parked) => {
      const d = size["umbrella"]!.h;
      if (parked) return move("umbrella", on, `translate3d(0,${(h + d) * 0.52}px,0)`);
      const open = part(q, 0, 0.46);
      const x = mix(w * 0.18, 0, open);
      const y = mix(h * 0.25, 0, open) - ease(part(q, 0.54, 1)) * (h + d) * 0.52;
      const scale = mix(0.02, 1, open ** 2.2);
      move("umbrella", on, `translate3d(${x}px,${y}px,0) rotate(${q * 150}deg) scale(${scale})`);
    },
    (q, _w, h, on) => move("night", on, cloudBank("night", q, h)),
  ];

  let cuts: number[] = [];
  let stage = { w: 0, h: 0, screen: 0, end: 0 };
  let raf = 0;
  let current = -1;
  // What the last frame drew, so a frame that changes nothing writes nothing.
  let drawnQ: number[] = [];
  let drawnP = -1;
  let wasUpright = upright.matches;
  let warmed = -1;
  const ready = new Set<number>();

  /** Loads and decodes two places ahead, so scrolling never waits for a picture. */
  const warm = (now: number) => {
    warmed = now;
    for (const i of [now, now + 1, now + 2]) {
      if (ready.has(i) || !places[i]) continue;
      ready.add(i);
      if (i === places.length - 1) {
        const night = new Image(); // a CSS background, so it needs its own nudge
        night.src = NIGHT_GARDEN;
        night.decode().catch(() => {});
      }
      for (const box of [places[i], ...(PASSING[i] ?? []).map((name) => pass[name]!)]) {
        for (const img of box.querySelectorAll("img")) {
          if (!img.offsetParent) continue; // the other layout's picture, hidden at this size
          img.loading = "eager";
          img.decode().catch(() => {});
        }
      }
    }
  };

  const frame = () => {
    raf = 0;
    const y = window.scrollY;
    const now = placeAt(cuts, y);
    if (now !== current) {
      current = now;
      drawnP = -1;
      places.forEach((n, i) => {
        // Ten windows are a lot to paint at once, so the closing scene starts one place earlier.
        const waits = i === now + 1 || (i === now + 2 && i === places.length - 1);
        n.classList.toggle("is-off", i !== now && !waits);
        n.classList.toggle("is-next", waits);
      });
      links.forEach((a, i) => {
        if (i === now) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
    }
    // Nothing is fetched for someone who stays at the top of the page.
    if (now !== warmed && y > cuts[0]! - stage.screen) warm(now);
    way.classList.toggle("is-done", y > stage.end);

    const reach = stage.screen * 0.36; // half of a change of place, in scroll distance
    changes.forEach((draw, i) => {
      const raw = changeAt(cuts[i + 1]!, y, reach);
      const parked = raw > -1.2 && raw <= 0;
      const key = parked ? -1 : clamp(raw);
      if (key === drawnQ[i]) return;
      drawnQ[i] = key;
      draw(clamp(raw), stage.w, stage.h, parked || (raw > 0 && raw < 1), parked);
    });

    const next = cuts[now + 1];
    const p = next === undefined ? 0 : clamp((y - cuts[now]!) / (next - cuts[now]!));
    if (p === drawnP) return;
    drawnP = p;
    const layer = layers.find((l) => l.id === places[now]!.dataset["place"]);
    if (layer) {
      const camera = CAMERA[layer.id]!;
      layer.back.style.transform = camera.back(p);
      layer.cast.style.transform = camera.cast(p);
      layer.front.style.transform = camera.front(p);
      own[layer.id]!(p);
    }
    // The sun walks the day line and becomes the moon at the cafe.
    const at = now + ease(part(p, 0.35, 1));
    const night = part(at, 4.2, 5);
    orb.style.transform = `translate3d(${(at / 6) * 100}%,0,0)`;
    sun.style.opacity = String(1 - night);
    moon.style.opacity = String(night);
  };

  const measure = () => {
    // Sizes come from the page, not from innerHeight, which jumps when a phone hides its browser bar.
    const header = parseFloat(getComputedStyle(passing).top) || 0;
    const top = story.getBoundingClientRect().top + window.scrollY - header;
    const h = passing.offsetHeight;
    cuts = places.map((n) => top + n.offsetTop);
    stage = { w: story.clientWidth, h, screen: h + header, end: top + story.offsetHeight - h };
    size = Object.fromEntries(
      Object.entries(pass).map(([name, n]) => [
        name,
        {
          w: n.offsetWidth,
          h: n.offsetHeight,
          top: (n.firstElementChild as HTMLElement).offsetHeight,
        },
      ]),
    );
    if (wasUpright !== upright.matches) {
      wasUpright = upright.matches; // other pictures are showing now
      ready.clear();
      warmed = -1;
    }
    drawnQ = [];
    drawnP = -1;
    frame();
  };

  measure();
  window.addEventListener(
    "scroll",
    () => {
      raf ||= requestAnimationFrame(frame);
    },
    { passive: true, signal: listeners.signal },
  );
  // The body too: the lesson demo above the story changes height and moves every cut.
  const resized = new ResizeObserver(measure);
  resized.observe(story);
  resized.observe(document.body);

  // Tabbing to a control in a place that is not on stage brings that place on stage.
  story.addEventListener(
    "focusin",
    (e) => {
      const control = e.target as HTMLElement;
      const i = places.findIndex((n) => n.contains(control));
      // The closing scene scrolls like any page, and a mouse click must not move the page.
      if (i < 0 || i === places.length - 1) return;
      if (!control.matches("a, button") || !control.matches(":focus-visible")) return;
      // One frame later, so this wins over the browser's own scroll to the focused element.
      requestAnimationFrame(() => {
        const p = (window.scrollY - cuts[i]!) / (cuts[i + 1]! - cuts[i]!);
        if (p >= (i ? 0.34 : 0) && p <= 0.66) return;
        const top = cuts[i]! + stage.screen * (i ? 0.62 : 0);
        window.scrollTo({ top, behavior: "instant" });
      });
    },
    { signal: listeners.signal },
  );

  // The only things that move without scrolling, so they rest while the cafe is out of sight.
  const fall = (px: number, duration: number, pseudoElement: string) =>
    rain.animate([{ transform: "translate3d(0,0,0)" }, { transform: `translate3d(0,${px}px,0)` }], {
      duration,
      iterations: Infinity,
      pseudoElement,
    });
  const drops = [fall(210, 620, "::before"), fall(150, 700, "::after")];
  const sight = new IntersectionObserver(([entry]) => {
    drops.forEach((d) => (entry?.isIntersecting ? d.play() : d.pause()));
  });
  sight.observe(rain);

  return () => {
    listeners.abort();
    resized.disconnect();
    sight.disconnect();
    drops.forEach((d) => d.cancel());
    cancelAnimationFrame(raf);
    // Back to the page as the server sent it: everything at rest and readable.
    const moved = [orb, sun, moon, ink, inkArt, talk, mark, slip, ...letters, ...bubbles];
    for (const { back, cast, front } of layers) moved.push(back, cast, front);
    for (const n of [...moved, ...Object.values(pass)]) {
      n.style.transform = n.style.opacity = n.style.visibility = "";
    }
    places.forEach((n) => n.classList.remove("is-off", "is-next"));
    links.forEach((a) => a.removeAttribute("aria-current"));
    way.classList.remove("is-done");
  };
}
