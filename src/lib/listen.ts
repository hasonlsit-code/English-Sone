/** Minimal wrapper over the Web Speech API's recognition (Chrome, Edge, Safari 14.1+). */

interface RecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  abort(): void;
  stop?(): void;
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
export function listenOnce(lang = "en-US") {
  let abort = () => {};
  let finish = () => {};
  const promise = new Promise<string[]>((resolve, reject) => {
    const C = ctor();
    if (!C) throw new Error("unsupported");
    const rec = new C();
    rec.lang = lang;
    rec.interimResults = false;
    rec.maxAlternatives = 5;
    let settled = false;
    const cleanup = () => {
      settled = true;
      clearTimeout(timer);
      rec.onresult = rec.onerror = rec.onend = null;
    };
    const fail = (code: string) => {
      if (settled) return;
      cleanup();
      reject(new Error(code));
    };
    const timer = setTimeout(() => {
      fail("no-speech");
      try {
        rec.abort();
      } catch {
        /* already stopped */
      }
    }, 18000);
    abort = () => {
      if (settled) return;
      fail("aborted");
      try {
        rec.abort();
      } catch {
        /* already stopped */
      }
    };
    finish = () => {
      if (!settled) {
        try {
          if (rec.stop) rec.stop();
          else abort();
        } catch {
          abort();
        }
      }
    };
    rec.onresult = (e) => {
      if (settled) return;
      const alternatives = Array.from(e.results[0] ?? [], (r) => r.transcript.trim()).filter(
        Boolean,
      );
      if (!alternatives.length) return fail("no-speech");
      cleanup();
      resolve(alternatives);
    };
    rec.onerror = (e) => fail(e.error);
    rec.onend = () => fail("no-speech");
    try {
      rec.start();
    } catch {
      fail("unavailable");
    }
  });
  return { promise, stop: abort, finish };
}
