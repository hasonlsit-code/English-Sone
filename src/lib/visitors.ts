/**
 * Counts what people without an account do on the site, so the owner can see where they stop.
 * A browser gets one random code; no name, email, IP address or spoken content is ever sent.
 * Reading side: src/routes/admin/visitors.tsx. Storage: database/visitor-analytics.sql.
 */
export type VisitorEventName =
  | "view"
  | "leave"
  | "door"
  | "placement_start"
  | "placement_done"
  | "trial_start"
  | "trial_done"
  | "speak_done"
  | "demo"
  | "story"
  | "signup"
  | "signin"
  | "lesson_done";

interface VisitorEvent {
  name: VisitorEventName;
  path: string;
  detail?: string;
  seconds?: number;
}

interface VisitorRecord {
  id: string;
  /** When this browser first came, to tell a new account from an old one. */
  since: number;
  /** Set once the person has an account. "signin" = already a member, never counted again. */
  as?: "signup" | "signin";
  session: string;
  seen: number;
}

export interface VisitorPayload {
  visitor: string;
  session: string;
  source: string;
  events: VisitorEvent[];
}

const KEY = "sonevo-visitor-v1";
const SESSION_GAP_MS = 30 * 60_000;
/** Reading without touching anything still counts, up to this long. */
const IDLE_MS = 60_000;
const FLUSH_MS = 4_000;
const MAX_QUEUE = 30;
/** The device clock and the database clock may differ a little. */
const CLOCK_SLACK_MS = 5 * 60_000;
const DAY_MS = 24 * 60 * 60_000;

let queue: VisitorEvent[] = [];
let ready = false;
let signedIn = false;
let timer: number | undefined;
let source: string | undefined;
const done = new Set<string>();
let page: { path: string; ms: number; last: number } | null = null;

const SOURCES: readonly [RegExp, string][] = [
  [/zalo/i, "zalo"],
  [/tiktok|musical_ly|bytedance/i, "tiktok"],
  [/instagram/i, "instagram"],
  [/facebook|fban|fbav|fb_iab|messenger|\bfb\.(com|me)\b/i, "facebook"],
  [/youtube|youtu\.be/i, "youtube"],
  [/google/i, "google"],
  [/bing\.com/i, "bing"],
  [/coccoc/i, "coccoc"],
];

const known = (text: string) => SOURCES.find(([re]) => re.test(text))?.[1];

/** Where a visit came from: link tag first, then the page before, then the app it opened in. */
export function visitSource(href: string, referrer: string, userAgent: string): string {
  const url = new URL(href);
  const tag = url.searchParams.get("utm_source")?.toLowerCase();
  if (tag) {
    // "nhom-facebook-a" stays as written, so each shared link can be told apart.
    const name = tag.replace(/[^a-z0-9._-]/g, "").slice(0, 40);
    return { fb: "facebook", ig: "instagram" }[name] ?? (name || "direct");
  }
  if (url.searchParams.has("fbclid")) return "facebook";
  if (url.searchParams.has("ttclid")) return "tiktok";
  if (url.searchParams.has("gclid")) return "google";
  let host = "";
  try {
    host = new URL(referrer).hostname.replace(/^www\./, "");
  } catch {
    /* no page before */
  }
  // Coming back from signing in with Google is not a visit from Google.
  if (host && host !== url.hostname.replace(/^www\./, "") && host !== "accounts.google.com") {
    return known(host) ?? host.slice(0, 60);
  }
  const app = known(
    userAgent.match(/zalo|tiktok|musical_ly|bytedance|instagram|FBA[NV]|FB_IAB/i)?.[0] ?? "",
  );
  return app ?? "direct";
}

function countable(): boolean {
  if (typeof window === "undefined") return false;
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  return !nav.webdriver && !nav.globalPrivacyControl;
}

function read(): VisitorRecord | null {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? "null") as VisitorRecord | null;
    return value && typeof value.id === "string" && typeof value.since === "number" ? value : null;
  } catch {
    return null;
  }
}

function write(record: VisitorRecord): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(record));
    return true;
  } catch {
    return false;
  }
}

function uuid(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6]! & 0x0f) | 0x40;
  b[8] = (b[8]! & 0x3f) | 0x80;
  const hex = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
}

function send(events: VisitorEvent[]) {
  if (events.length === 0) return;
  const now = Date.now();
  const record = read() ?? { id: uuid(), since: now, session: uuid(), seen: now };
  if (now - record.seen > SESSION_GAP_MS) record.session = uuid();
  record.seen = now;
  // Without storage every page would look like a new person, so count nobody instead.
  if (!write(record)) return;
  const body: VisitorPayload = {
    visitor: record.id,
    session: record.session,
    source: (source ??= visitSource(location.href, document.referrer, navigator.userAgent)),
    events,
  };
  void fetch("/api/visit", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    keepalive: true,
  }).catch(() => undefined);
}

function flush() {
  window.clearTimeout(timer);
  timer = undefined;
  if (!ready) return;
  send(queue.splice(0));
}

function push(event: VisitorEvent) {
  if (queue.length < MAX_QUEUE) queue.push(event);
  if (queue.length >= MAX_QUEUE) flush();
  else if (ready) timer ??= window.setTimeout(flush, FLUSH_MS);
}

/** Record something a visitor did. Does nothing for people who are signed in. */
export function trackVisitor(name: VisitorEventName, detail?: string) {
  if (!countable() || signedIn || read()?.as) return;
  const path = location.pathname.replace(/(.)\/+$/, "$1");
  if (path.startsWith("/admin")) return;
  // Doing the same thing again on the same page says nothing new.
  const key = `${path} ${name} ${detail ?? ""}`;
  if (name !== "view" && done.has(key)) return;
  done.add(key);
  push(detail ? { name, path, detail } : { name, path });
}

function bankTime(now = Date.now()) {
  if (!page) return;
  if (page.last) page.ms += Math.min(now - page.last, IDLE_MS);
  page.last = document.visibilityState === "hidden" ? 0 : now;
}

function leavePage() {
  if (!page) return;
  bankTime();
  const seconds = Math.round(page.ms / 1000);
  page.ms = 0;
  if (seconds > 0 && !signedIn && !read()?.as) push({ name: "leave", path: page.path, seconds });
}

/** A new page is on screen. */
export function visitorPage(pathname: string) {
  if (!countable()) return;
  const path = pathname.replace(/(.)\/+$/, "$1");
  if (page?.path === path) return;
  leavePage();
  page = null;
  if (path.startsWith("/admin")) return;
  page = { path, ms: 0, last: document.visibilityState === "hidden" ? 0 : Date.now() };
  trackVisitor("view");
}

/** Who is here is now known. `createdAt` is when their account was made, or null for a visitor. */
export function visitorIdentity(createdAt: string | null) {
  if (!countable()) return;
  if (createdAt === null) {
    signedIn = false;
    ready = true;
    flush();
    return;
  }
  // Queued before we knew: only a visitor's own steps count, not a member's.
  if (ready) leavePage();
  const before = ready ? queue.splice(0) : [];
  queue = [];
  signedIn = true;
  ready = true;
  const now = Date.now();
  const record = read();
  if (record?.as) return;
  if (!record) {
    write({ id: uuid(), since: now, as: "signin", session: uuid(), seen: now });
    return;
  }
  // Newer than this browser's first visit and made just now. An account made on a phone last week
  // and opened here today was already counted there.
  const made = Date.parse(createdAt);
  const fresh = made >= record.since - CLOCK_SLACK_MS && now - made < DAY_MS;
  const as = fresh ? "signup" : "signin";
  write({ ...record, as });
  send([...before, { name: as, path: page?.path ?? "/" }]);
}

/** Someone who signed up in this browser finished a lesson. */
export function visitorFinishedLesson(lessonId: string) {
  if (countable() && read()?.as === "signup") {
    send([{ name: "lesson_done", path: "", detail: lessonId }]);
  }
}

/** Page time needs to know when the tab is in use. Returns the clean-up. */
export function watchVisitor(): () => void {
  if (!countable()) return () => undefined;
  const active = () => {
    if (page && Date.now() - page.last > 1_000) bankTime();
  };
  const closing = () => {
    leavePage();
    flush();
  };
  const visibility = () => {
    if (document.visibilityState === "hidden") closing();
    else if (page) page.last = Date.now();
  };
  const events = ["pointerdown", "keydown", "scroll", "pointermove"] as const;
  for (const name of events) window.addEventListener(name, active, { passive: true });
  document.addEventListener("visibilitychange", visibility);
  window.addEventListener("pagehide", closing);
  return () => {
    for (const name of events) window.removeEventListener(name, active);
    document.removeEventListener("visibilitychange", visibility);
    window.removeEventListener("pagehide", closing);
  };
}

/** Counts each story place someone stops at. Scrolling straight past does not count. */
export function watchStory(root: HTMLElement): () => void {
  if (!countable() || typeof IntersectionObserver === "undefined") return () => undefined;
  const waiting = new Map<Element, number>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        window.clearTimeout(waiting.get(target));
        if (!isIntersecting) continue;
        waiting.set(
          target,
          window.setTimeout(() => {
            observer.unobserve(target);
            trackVisitor("story", (target as HTMLElement).dataset["place"]);
          }, 1_000),
        );
      }
    },
    { rootMargin: "-50% 0px" },
  );
  for (const place of root.querySelectorAll("[data-place]:not([data-place=vuon])")) {
    observer.observe(place);
  }
  return () => {
    observer.disconnect();
    for (const timer of waiting.values()) window.clearTimeout(timer);
  };
}
