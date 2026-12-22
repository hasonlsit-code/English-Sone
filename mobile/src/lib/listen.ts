import { useCallback, useState } from "react";
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
} from "expo-audio";
import { File } from "expo-file-system";

import { stopSpeaking } from "./speech";
import { transcribeAudio } from "./sona";

export type VoiceStatus = "idle" | "recording" | "transcribing";

/**
 * Real iPhone microphone recorder + cloud speech transcription hook powered by `expo-audio`.
 * Works seamlessly out-of-the-box in BOTH Expo Go and TestFlight / App Store builds!
 */
export function useVoiceRecorder() {
  const recorder = useAudioRecorder(RecordingPresets.LOW_QUALITY);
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
    });
    await recorder.prepareToRecordAsync();
    recorder.record();
    setStatus("recording");
  }, [recorder]);

  const stopAndTranscribe = useCallback(
    async (lang = "en-US"): Promise<string> => {
      setStatus("transcribing");
      try {
        await recorder.stop();
        // Reset iOS audio session back to playback so AVSpeechSynthesizer uses the main speaker loudly.
        await setAudioModeAsync({
          allowsRecording: false,
          playsInSilentMode: true,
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
      await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
    } catch {
      /* ignore */
    } finally {
      setStatus("idle");
    }
  }, [recorder]);

  return { status, startRecording, stopAndTranscribe, cancel };
}
