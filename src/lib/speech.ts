let cachedVoices: SpeechSynthesisVoice[] | null = null;

function englishVoices(): SpeechSynthesisVoice[] {
  if (cachedVoices && cachedVoices.length) return cachedVoices;
  const voices = window.speechSynthesis.getVoices();
  const score = (v: SpeechSynthesisVoice) =>
    (v.lang === "en-US" ? 4 : v.lang === "en-GB" ? 3 : v.lang.startsWith("en") ? 1 : -10) +
    (/google|samantha|natural|neural|premium|enhanced/i.test(v.name) ? 2 : 0);
  cachedVoices = voices.filter((v) => v.lang.startsWith("en")).sort((a, b) => score(b) - score(a));
  return cachedVoices;
}

export function canSpeak() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export interface SpeakOptions {
  /** Use a second English voice when the device has one (for the other dialogue speaker). */
  alt?: boolean;
  onEnd?: () => void;
}

/** Read English text aloud with the device's built-in speech. */
export function speak(text: string, rate = 0.9, opts: SpeakOptions = {}) {
  if (!canSpeak()) return false;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US";
  u.rate = rate;
  const voices = englishVoices();
  const v = opts.alt
    ? (voices.find((x, i) => i > 0 && x.name !== voices[0]?.name) ?? voices[0])
    : voices[0];
  if (v) {
    u.voice = v;
    u.lang = v.lang;
  }
  if (opts.alt && !v) u.pitch = 1.25;
  if (opts.onEnd) {
    u.onend = () => opts.onEnd?.();
    u.onerror = () => opts.onEnd?.();
  }
  synth.speak(u);
  return true;
}

export function stopSpeaking() {
  if (canSpeak()) window.speechSynthesis.cancel();
}
