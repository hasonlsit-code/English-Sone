/*
 * Voice choice. Browsers expose very different voices: Edge has neural "Online (Natural)"
 * voices, Chrome has Google voices, Apple devices have Siri-quality voices next to novelty
 * and robotic ones. We rank by clarity and pick a clear female voice for speaker A and a
 * clear male voice for speaker B. Without a good male voice, B reuses A's voice rather than
 * a robotic or pitch-shifted one.
 */

/** Novelty / robotic voices that are hard to understand. */
const BAD =
  /\b(albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|eddy|flo|fred|good news|grandma|grandpa|hysterical|jester|junior|kathy|organ|pipe organ|ralph|reed|rocko|sandy|shelley|superstar|trinoids|whisper|wobble|zarvox|espeak)\b/i;

const MALE =
  /\b(male|guy|christopher|eric|andrew|brian|davis|roger|steffan|ryan|thomas|tony|jason|alex|daniel|aaron|arthur|evan|nathan|tom|oliver|gordon|lee|mark|david|george|james|rishi|william|liam|josh)\b/i;

const FEMALE =
  /\b(female|aria|jenny|ava|emma|michelle|ana|sonia|libby|maisie|samantha|karen|moira|tessa|nicky|serena|martha|kate|susan|zira|hazel|allison|victoria|fiona|catherine|joanna|salli|kimberly|google us english)\b/i;

function quality(v: SpeechSynthesisVoice): number {
  const n = v.name;
  if (BAD.test(n)) return -100;
  let q = v.lang === "en-US" ? 4 : v.lang === "en-GB" ? 3 : v.lang.startsWith("en") ? 1 : -50;
  if (/natural|neural|online|premium|enhanced|wavenet|studio/i.test(n)) q += 6;
  if (/google/i.test(n)) q += 4;
  if (/samantha|alex|daniel|karen|moira|aaron|nicky|arthur|evan|nathan|ava|tom/i.test(n)) q += 3;
  if (/microsoft (david|mark|zira)|desktop/i.test(n)) q -= 2; // older SAPI voices sound robotic
  if (v.localService === false) q += 1;
  return q;
}

interface VoicePair {
  a?: SpeechSynthesisVoice | undefined;
  b?: SpeechSynthesisVoice | undefined;
}

let cached: VoicePair | null = null;

/** Pick speaker A (clear, preferably female) and speaker B (clear male, else A). */
export function chooseVoices(voices: SpeechSynthesisVoice[]): VoicePair {
  const all = voices
    .filter((v) => v.lang.replace("_", "-").startsWith("en") && quality(v) > -50)
    .sort((x, y) => quality(y) - quality(x));
  if (!all.length) return {};
  const male = all.filter((v) => MALE.test(v.name) && !/female/i.test(v.name));
  const female = all.filter((v) => FEMALE.test(v.name));
  const a = female[0] ?? all.find((v) => !male.includes(v)) ?? all[0];
  const goodMale = male.find((v) => v !== a && quality(v) >= 4);
  return { a, b: goodMale ?? a };
}

function pickVoices(): VoicePair {
  if (cached) return cached;
  const pair = chooseVoices(window.speechSynthesis.getVoices());
  if (pair.a) cached = pair;
  return pair;
}

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  window.speechSynthesis.addEventListener?.("voiceschanged", () => {
    cached = null;
  });
}

export function canSpeak() {
  return (
    typeof window !== "undefined" &&
    !!window.speechSynthesis &&
    typeof SpeechSynthesisUtterance === "function"
  );
}

export interface SpeakOptions {
  onStart?: () => void;
  alt?: boolean;
  onEnd?: () => void;
  onError?: () => void;
  onCancel?: () => void;
}

// One output at a time, including local recordings. A cancelled utterance is never a completed line.
let active: { cancel: () => void } | null = null;
export function stopSpeaking() {
  const current = active;
  active = null;
  current?.cancel();
  if (canSpeak()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      /* unavailable device */
    }
  }
}

export function playRecording(url: string, done: () => void, failed: () => void) {
  stopSpeaking();
  const audio = new Audio(url);
  const finish = (fn: () => void) => {
    if (active !== session) return;
    active = null;
    fn();
  };
  const session = {
    cancel() {
      audio.pause();
      done();
    },
  };
  active = session;
  audio.onended = () => finish(done);
  audio.onerror = () => finish(failed);
  void audio.play().catch(() => finish(failed));
  return () => {
    if (active === session) stopSpeaking();
  };
}

export function speak(text: string, rate = 0.9, opts: SpeakOptions = {}) {
  stopSpeaking();
  if (!canSpeak() || !text.trim()) {
    opts.onError?.();
    return false;
  }
  let timer: ReturnType<typeof setTimeout>;
  const session = {
    cancel() {
      clearTimeout(timer);
      opts.onCancel?.();
    },
  };
  active = session;
  const finish = (ok: boolean) => {
    if (active !== session) return;
    active = null;
    clearTimeout(timer);
    if (ok) opts.onEnd?.();
    else opts.onError?.();
  };
  try {
    const u = new SpeechSynthesisUtterance(text);
    const { a, b } = pickVoices();
    const voice = opts.alt ? b : a;
    if (voice) u.voice = voice;
    u.lang = voice?.lang || "en-US";
    u.rate = rate;
    if (opts.alt && voice && voice === a) u.pitch = 0.9;
    u.onstart = () => {
      if (active === session) opts.onStart?.();
    };
    u.onend = () => finish(true);
    u.onerror = () => finish(false);
    // Some engines never emit an event when speech is blocked by autoplay policy.
    timer = setTimeout(
      () => {
        if (active !== session) return;
        finish(false);
        if (!active) window.speechSynthesis.cancel();
      },
      9000 + (text.trim().split(/\s+/).length * 950) / rate,
    );
    window.speechSynthesis.speak(u);
    return true;
  } catch {
    finish(false);
    return false;
  }
}
