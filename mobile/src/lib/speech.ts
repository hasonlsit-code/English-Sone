import * as Speech from "expo-speech";

interface VoicePair {
  a?: string;
  b?: string;
}

const GOOD_FEMALE = /\b(samantha|ava|karen|moira|nicky|allison|serena|victoria|kate|susan)\b/i;
const GOOD_MALE = /\b(alex|daniel|aaron|arthur|evan|nathan|tom|oliver|gordon|lee)\b/i;
const NOVELTY =
  /\b(albert|bad news|bahh|bells|boing|bubbles|cellos|eddy|flo|fred|good news|grandma|grandpa|jester|junior|kathy|organ|ralph|reed|rocko|sandy|shelley|superstar|trinoids|whisper|wobble|zarvox)\b/i;

let cachedPair: VoicePair | null = null;

async function pickIosVoices(): Promise<VoicePair> {
  if (cachedPair) return cachedPair;
  try {
    const voices = await Speech.getAvailableVoicesAsync();
    const en = voices.filter(
      (v) => v.language.replace("_", "-").startsWith("en") && !NOVELTY.test(v.name),
    );
    const rank = (v: Speech.Voice) => {
      let score = v.language.startsWith("en-US") ? 4 : v.language.startsWith("en-GB") ? 3 : 1;
      if (v.quality === Speech.VoiceQuality.Enhanced) score += 5;
      if (GOOD_FEMALE.test(v.name) || GOOD_MALE.test(v.name)) score += 3;
      return score;
    };
    const sorted = [...en].sort((x, y) => rank(y) - rank(x));
    const female = sorted.find((v) => GOOD_FEMALE.test(v.name)) ?? sorted[0];
    const male = sorted.find((v) => GOOD_MALE.test(v.name) && v.identifier !== female?.identifier);
    cachedPair = { a: female?.identifier, b: male?.identifier ?? female?.identifier };
    return cachedPair;
  } catch {
    return {};
  }
}

export interface SpeakOptions {
  alt?: boolean;
  onDone?: () => void;
  onEnd?: () => void;
  onError?: () => void;
  onCancel?: () => void;
}

let sequence = 0;
let cancel: (() => void) | undefined;

export async function speak(text: string, rate = 0.92, opts: SpeakOptions = {}) {
  const id = ++sequence;
  cancel?.();
  cancel = opts.onCancel;
  const finish = (cb?: () => void) => {
    if (sequence !== id) return;
    sequence++;
    cancel = undefined;
    cb?.();
  };
  try {
    await Speech.stop();
    const pair = await pickIosVoices();
    if (id !== sequence) return;
    const voice = opts.alt ? pair.b : pair.a;
    Speech.speak(text, {
      language: "en-US",
      voice,
      rate: Math.max(0.45, Math.min(1.15, rate)),
      pitch: opts.alt && voice && voice === pair.a ? 0.92 : 1,
      onDone: () => finish(opts.onEnd ?? opts.onDone),
      onError: () => finish(opts.onError),
      onStopped: () => finish(opts.onCancel),
    });
  } catch {
    finish(opts.onError);
  }
}

export function stopSpeaking() {
  sequence++;
  cancel?.();
  cancel = undefined;
  void Speech.stop().catch(() => {});
}
