import type { TutorMode } from "@/lib/tutor";

export interface MissionPayload {
  lessonTitle: string;
  scenario: string;
  checklist: string[];
  phrases: string[];
  openingEn: string;
  openingVi: string;
}

export interface OpenTutorDetail {
  mode?: TutorMode;
  /** Message sent right away, e.g. a role-play scenario. */
  prompt?: string;
  /** Structured end-of-lesson TBLT mission payload. */
  mission?: MissionPayload;
}

const EVENT = "sona:open";

/** Open the Sona chat panel from anywhere (dashboard cards, lessons, landing). */
export function openTutor(detail: OpenTutorDetail = {}) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<OpenTutorDetail>(EVENT, { detail }));
}

export function onOpenTutor(fn: (d: OpenTutorDetail) => void) {
  const h = (e: Event) => fn((e as CustomEvent<OpenTutorDetail>).detail ?? {});
  window.addEventListener(EVENT, h);
  return () => window.removeEventListener(EVENT, h);
}
