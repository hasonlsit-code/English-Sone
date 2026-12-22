import { ExpoSpeechRecognitionModule } from "expo-speech-recognition";

export interface ListenHandle {
  promise: Promise<string[]>;
  stop: () => void;
}

/** Check if native iOS SFSpeechRecognizer is linked (requires EAS dev/prod build, not Expo Go). */
export function canListenNative(): boolean {
  try {
    return Boolean(
      ExpoSpeechRecognitionModule &&
        typeof ExpoSpeechRecognitionModule.isRecognitionAvailable === "function" &&
        ExpoSpeechRecognitionModule.isRecognitionAvailable(),
    );
  } catch {
    return false;
  }
}

/**
 * Record one utterance via native iOS SFSpeechRecognizer and resolve with transcript alternatives
 * (fed straight into Sonevo's shared `alignSpeech()` word-level diff grader).
 */
export function listenOnce(lang = "en-US"): ListenHandle {
  let stopFn = () => {};

  const promise = new Promise<string[]>((resolve, reject) => {
    if (!canListenNative()) {
      reject(
        new Error(
          "Nhận diện giọng nói native cần chạy trên bản iOS Development / TestFlight (EAS Build).",
        ),
      );
      return;
    }

    let settled = false;
    let bestAlts: string[] = [];

    const subs: { remove: () => void }[] = [];
    const cleanup = () => {
      for (const s of subs) s.remove();
      subs.length = 0;
    };

    const finish = (err?: Error) => {
      if (settled) return;
      settled = true;
      cleanup();
      if (err) reject(err);
      else if (bestAlts.length > 0) resolve(bestAlts);
      else reject(new Error("Không nghe thấy giọng nói. Hãy nói to và rõ hơn nhé."));
    };

    subs.push(
      ExpoSpeechRecognitionModule.addListener("result", (ev) => {
        const list = (ev.results ?? [])
          .map((r) => r.transcript?.trim() ?? "")
          .filter(Boolean);
        if (list.length > 0) bestAlts = list;
        if (ev.isFinal) finish();
      }),
    );

    subs.push(
      ExpoSpeechRecognitionModule.addListener("error", (ev) => {
        const code = String(ev.error ?? "");
        const msg =
          code === "not-allowed"
            ? "Chưa cấp quyền Micro hoặc Nhận diện giọng nói trong Cài đặt iPhone."
            : code === "no-speech"
              ? "Không nghe thấy giọng nói. Hãy thử lại nhé."
              : "Không nhận diện được giọng nói, hãy thử lại.";
        finish(new Error(msg));
      }),
    );

    subs.push(
      ExpoSpeechRecognitionModule.addListener("end", () => {
        finish();
      }),
    );

    stopFn = () => {
      try {
        ExpoSpeechRecognitionModule.stop();
      } catch {
        /* ignore */
      }
    };

    void ExpoSpeechRecognitionModule.requestPermissionsAsync()
      .then((perm) => {
        if (!perm.granted) {
          finish(new Error("Hãy cho phép Sonevo dùng Micro và Nhận diện giọng nói để luyện phát âm."));
          return;
        }
        ExpoSpeechRecognitionModule.start({
          lang,
          interimResults: true,
          maxAlternatives: 5,
          requiresOnDeviceRecognition: false,
        });
      })
      .catch(() => {
        finish(new Error("Không mở được micro trên thiết bị."));
      });
  });

  return { promise, stop: () => stopFn() };
}
