import { useCallback, useMemo, useState } from "react";
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
  type RecordingOptions,
} from "expo-audio";
import { File } from "expo-file-system";

import { stopSpeaking } from "./speech";
import { transcribeAudio } from "./sona";

export type VoiceStatus = "idle" | "recording" | "transcribing";

const METERED_RECORDING_OPTIONS: RecordingOptions = {
  ...RecordingPresets.LOW_QUALITY,
  isMeteringEnabled: true,
};

/** Normalize iOS dB metering (-60 dB .. 0 dB) into a smooth 0..1 UI level. */
export function normalizeMetering(db?: number): number {
  if (typeof db !== "number" || !Number.isFinite(db)) return 0;
  const clamped = Math.max(-55, Math.min(-4, db));
  return (clamped + 55) / 51;
}

/**
 * Real iPhone microphone recorder + live metering + cloud audio upload powered by `expo-audio`.
 * Works seamlessly out-of-the-box in BOTH Expo Go and TestFlight / App Store builds!
 */
export function useVoiceRecorder() {
  const recorder = useAudioRecorder(METERED_RECORDING_OPTIONS);
  const recorderState = useAudioRecorderState(recorder, 100);
  const [status, setStatus] = useState<VoiceStatus>("idle");

  const startRecording = useCallback(async () => {
    stopSpeaking();
    const perm = await requestRecordingPermissionsAsync();
    if (!perm.granted) {
      throw new Error("Hãy cấp quyền Micro cho Sonevo trong Cài đặt iPhone để ghi âm.");
    }
    await setAudioModeAsync({
      allowsRecording: true,
      playsInSilentMode: true,
      shouldRouteThroughEarpiece: false,
    });
    await recorder.prepareToRecordAsync();
    recorder.record();
    setStatus("recording");
  }, [recorder]);

  /** Stop recording, restore iPhone loudspeaker routing, and return compact base64 M4A audio. */
  const stopAndGetAudio = useCallback(async (): Promise<{ base64: string; mimeType: string }> => {
    setStatus("transcribing");
    try {
      await recorder.stop();
      // Always restore iOS playback mode so AVSpeechSynthesizer uses the main speaker loudly.
      await setAudioModeAsync({
        allowsRecording: false,
        playsInSilentMode: true,
        shouldRouteThroughEarpiece: false,
      }).catch(() => {});

      const uri = recorder.uri;
      if (!uri) throw new Error("Không thu được âm thanh. Hãy thử nói lại nhé.");

      const file = new File(uri);
      const base64 = await file.base64();
      try {
        file.delete();
      } catch {
        /* temp cleanup */
      }

      if (!base64 || base64.length < 150) {
        throw new Error("Đoạn ghi âm quá ngắn. Hãy nói trọn câu rồi dừng nhé.");
      }

      return { base64, mimeType: "audio/mp4" };
    } finally {
      setStatus("idle");
    }
  }, [recorder]);

  const stopAndTranscribe = useCallback(
    async (lang = "en-US"): Promise<string> => {
      setStatus("transcribing");
      try {
        await recorder.stop();
        await setAudioModeAsync({
          allowsRecording: false,
          playsInSilentMode: true,
          shouldRouteThroughEarpiece: false,
        }).catch(() => {});

        const uri = recorder.uri;
        if (!uri) throw new Error("Không thu được âm thanh. Hãy thử nói lại nhé.");

        const file = new File(uri);
        const base64 = await file.base64();
        try {
          file.delete();
        } catch {
          /* temp cleanup */
        }

        if (!base64 || base64.length < 150) {
          throw new Error("Đoạn ghi âm quá ngắn. Hãy giữ nói trọn câu rồi bấm dừng nhé.");
        }

        const transcript = await transcribeAudio(base64, "audio/mp4", lang);
        if (!transcript) {
          throw new Error("Không nghe rõ giọng nói. Hãy nói to và rõ hơn một chút nhé.");
        }
        return transcript;
      } finally {
        setStatus("idle");
      }
    },
    [recorder],
  );

  const cancel = useCallback(async () => {
    try {
      if (recorder.isRecording) await recorder.stop();
      await setAudioModeAsync({
        allowsRecording: false,
        playsInSilentMode: true,
        shouldRouteThroughEarpiece: false,
      });
    } catch {
      /* ignore */
    } finally {
      setStatus("idle");
    }
  }, [recorder]);

  const meteringDb = recorderState.isRecording ? recorderState.metering : undefined;
  const level = useMemo(() => normalizeMetering(meteringDb), [meteringDb]);

  return {
    status,
    isRecording: recorderState.isRecording,
    durationMillis: recorderState.durationMillis,
    meteringDb,
    level,
    startRecording,
    stopAndGetAudio,
    stopAndTranscribe,
    cancel,
  };
}
