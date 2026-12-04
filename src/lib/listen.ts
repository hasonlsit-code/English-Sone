/** Minimal wrapper over the Web Speech API's recognition (Chrome, Edge, Safari 14.1+). */

interface RecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  abort(): void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
}

type RecognitionCtor = new () => RecognitionLike;

function ctor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: RecognitionCtor;
    webkitSpeechRecognition?: RecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function canListen() {
  return ctor() !== null;
}

/**
 * Listen once and resolve with every alternative heard (best first).
 * Rejects with "no-speech", "not-allowed", "unsupported" or another recognizer error.
 */
export function listenOnce(lang = "en-US"): { promise: Promise<string[]>; stop: () => void } {
  const C = ctor();
  if (!C) return { promise: Promise.reject(new Error("unsupported")), stop: () => {} };
  const rec = new C();
  rec.lang = lang;
  rec.interimResults = false;
  rec.maxAlternatives = 5;
  let settled = false;
  const promise = new Promise<string[]>((resolve, reject) => {
    rec.onresult = (e) => {
      settled = true;
      const first = e.results[0];
      const alts: string[] = [];
      if (first) for (let i = 0; i < first.length; i++) alts.push(first[i]!.transcript);
      resolve(alts);
    };
    rec.onerror = (e) => {
      settled = true;
      reject(new Error(e.error));
    };
    rec.onend = () => {
      if (!settled) reject(new Error("no-speech"));
    };
    rec.start();
  });
  return { promise, stop: () => rec.abort() };
}
