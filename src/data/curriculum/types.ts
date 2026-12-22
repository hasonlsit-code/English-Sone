/**
 * Communication curriculum model (Sonevo 2.0).
 *
 * Track (lộ trình) → Unit (chủ đề) → Lesson (bài học, ~10 phút).
 * All Sonevo 2.0 pedagogical fields (IPA, pronunciation tips, targeted cloze,
 * Vietlish traps, chunking, blind gist listening, contextual replies, AI missions)
 * are backward-compatible optionals so legacy lessons continue working seamlessly.
 */

export type CefrLevel = "A0" | "A1" | "A2" | "B1" | "B2";
export type Register = "casual" | "neutral" | "polite" | "formal";

/** Classic L1-interference error made by Vietnamese learners ("Vietlish"). */
export interface VietlishTrap {
  /** Common incorrect/unnatural phrasing, e.g. "Give me one ice coffee." */
  wrong: string;
  /** Short Vietnamese explanation of why it is wrong and how to remember the natural form. */
  why: string;
}

/** Author-chosen cloze target (collocation, preposition, tense, or article). */
export interface TargetedCloze {
  /** Exact substring inside `phrase.en` to blank out. */
  target: string;
  /** Three pedagogical distractors of the same category or common learner mistakes. */
  distractors: [string, string, string];
  /** Short Vietnamese explanation shown after answering. */
  explain?: string | undefined;
}

/** Reusable frame so learners personalize the phrase with their own real-life details. */
export interface SubstitutionPattern {
  /** Frame with slots, e.g. "I'd like a/an [drink], please." */
  template: string;
  /** 2–3 natural examples to inspire personalized speaking. */
  examples: string[];
}

/** A key expression the learner should be able to say after the lesson. */
export interface Phrase {
  en: string;
  vi: string;
  /** Short usage note in Vietnamese (register, when to use, common mistake). */
  note?: string | undefined;
  /** Standard US IPA transcription, e.g. "/aɪd laɪk ən aɪst ˈlɑːteɪ pliːz/". */
  ipa?: string | undefined;
  /** Ending sounds, stress, and connected speech tip tailored to Vietnamese speakers. */
  pronunciationTip?: string | undefined;
  /** Social register / politeness level. */
  register?: Register | undefined;
  /** Meaningful lexical chunks (3–6 chunks) whose join(" ") matches `en`. */
  chunks?: string[] | undefined;
  /** Targeted collocation/grammar cloze overriding automatic longest-word selection. */
  cloze?: TargetedCloze | undefined;
  /** Common Vietlish mistake paired with this phrase. */
  vietlish?: VietlishTrap | undefined;
  /** Substitution frame for personalized speaking practice. */
  pattern?: SubstitutionPattern | undefined;
}

/** One dialogue line: speaker key ("A" or "B"), English, Vietnamese. */
export type Line = [speaker: "A" | "B", en: string, vi: string];

/** Gist comprehension question used during Stage 0 (Blind Listening before text). */
export interface GistQuestion {
  q: string;
  options: [string, string, string];
  answer: number;
}

/** Authored same-context distractors for a specific learner turn in the dialogue. */
export interface ContextualReply {
  /** 0-based index of the learner's (`you`) line inside `dialogue.lines`. */
  lineIndex: number;
  /** Two contextually plausible wrong replies (e.g., rude direct translation or off-topic). */
  distractors: { text: string; whyWrong: string }[];
}

/** End-of-lesson Task-Based Language Teaching (TBLT) mission with AI tutor Sona. */
export interface AiMission {
  /** Role and situation injected into Sona's system prompt. */
  scenario: string;
  /** 2–3 concrete Can-do goals the learner should accomplish in 4–6 turns. */
  checklist: string[];
  /** Sona's instant opening line in English. */
  openingEn: string;
  /** Vietnamese translation/hint for the opening line. */
  openingVi: string;
}

/** Focused 60-second applied grammar note tied directly to this lesson's situation. */
export interface MicroGrammar {
  title: string;
  rule: string;
  example: string;
}

export interface Dialogue {
  /** Situation shown before listening, in Vietnamese. */
  context: string;
  speakers: { A: string; B: string };
  /** Which speaker the learner plays in role-play. */
  you: "A" | "B";
  lines: Line[];
  /** Optional blind-listening gist check shown before revealing the transcript. */
  gist?: GistQuestion | undefined;
  /** Optional authored distractors for role-play reply exercises. */
  contextualReplies?: ContextualReply[] | undefined;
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
  tip?: string | undefined;
  /** Lesson archetype for UI badges and flow tuning. */
  kind?: "standard" | "pronunciation" | "checkpoint" | undefined;
  /** Link to a full topic in `src/data/grammar-data.ts`. */
  grammarId?: string | undefined;
  /** Concise contextual grammar card shown inside the lesson. */
  microGrammar?: MicroGrammar | undefined;
  /** Related word IDs in `public/data/vocab.json`. */
  vocabIds?: string[] | undefined;
  /** Optional Task-Based AI role-play mission with Sona at the end of the lesson. */
  aiMission?: AiMission | undefined;
}

export interface Unit {
  id: string;
  title: string;
  desc: string;
  lessons: Lesson[];
}

export type TrackKind = "foundation" | "core" | "bridge" | "domain";

export interface Track {
  id: string;
  kind: TrackKind;
  title: string;
  subtitle: string;
  desc: string;
  /** lucide icon name, resolved in the UI. */
  icon:
    | "AudioWaveform"
    | "MessagesSquare"
    | "GraduationCap"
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
