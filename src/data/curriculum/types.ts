/**
 * Communication curriculum model.
 *
 * Track (lộ trình) → Unit (chủ đề) → Lesson (bài học, ~10 phút).
 * Every exercise in a lesson is generated from its phrases and dialogue, so content
 * authors only write natural language, never quiz items.
 */

export type CefrLevel = "A1" | "A2" | "B1" | "B2";

/** A key expression the learner should be able to say after the lesson. */
export interface Phrase {
  en: string;
  vi: string;
  /** Short usage note in Vietnamese (register, when to use, common mistake). */
  note?: string;
}

/** One dialogue line: speaker key ("A" or "B"), English, Vietnamese. */
export type Line = [speaker: "A" | "B", en: string, vi: string];

export interface Dialogue {
  /** Situation shown before listening, in Vietnamese. */
  context: string;
  speakers: { A: string; B: string };
  /** Which speaker the learner plays in role-play. */
  you: "A" | "B";
  lines: Line[];
}

export interface Lesson {
  /** Globally unique, stable: progress is stored against it. */
  id: string;
  title: string;
  titleVi: string;
  /** Can-do statement (CEFR style): "Sau bài này bạn có thể …". */
  goal: string;
  level: CefrLevel;
  minutes: number;
  phrases: Phrase[];
  dialogue: Dialogue;
  /** Culture / grammar tip in Vietnamese. */
  tip?: string;
}

export interface Unit {
  id: string;
  title: string;
  desc: string;
  lessons: Lesson[];
}

export type TrackKind = "core" | "domain";

export interface Track {
  id: string;
  kind: TrackKind;
  title: string;
  subtitle: string;
  desc: string;
  /** lucide icon name, resolved in the UI. */
  icon:
    | "MessagesSquare"
    | "Landmark"
    | "Cpu"
    | "Plane"
    | "Briefcase"
    | "HeartPulse"
    | "ShoppingBag"
    | "Utensils";
  levels: string;
  /** Who it is for, shown on the track page. */
  audience: string;
  /** Tracks marked "soon" are listed in the catalog without lessons yet. */
  status: "available" | "growing" | "soon";
  units: Unit[];
}
