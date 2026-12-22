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

export interface VoiceCallDetail {
  /** Pick one of WEB_VOICE_SCENARIOS; omit to open the Scenario Picker hub first. */
  scenarioId?: string;
  suggestion?: string;
  /** Optional custom scenario override (e.g. end-of-lesson real-world mission). */
  title?: string;
  scenario?: string;
  role?: string;
  openingEn?: string;
  openingVi?: string;
  level?: string;
  /** Start speaking immediately inside the user click gesture (iOS Safari unlock!). */
  autoStart?: boolean;
}

const EVENT = "sona:open";
const VOICE_EVENT = "sona:voice-call";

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

/** Open the full-screen Live Voice Call studio from anywhere on Web & iPhone PWA. */
export function openVoiceCall(detail: VoiceCallDetail = {}) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<VoiceCallDetail>(VOICE_EVENT, { detail }));
}

export function onOpenVoiceCall(fn: (d: VoiceCallDetail) => void) {
  const h = (e: Event) => fn((e as CustomEvent<VoiceCallDetail>).detail ?? {});
  window.addEventListener(VOICE_EVENT, h);
  return () => window.removeEventListener(VOICE_EVENT, h);
}
