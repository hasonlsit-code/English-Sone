import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AppState } from "react-native";
import { useFocusEffect } from "expo-router";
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

  const generation = useRef(0);
  const state = useRef<"idle" | "starting" | "recording" | "saving" | "stopping">("idle");
  const restore = useCallback(
    () =>
      setAudioModeAsync({
        allowsRecording: false,
        playsInSilentMode: true,
        shouldRouteThroughEarpiece: false,
      }).catch(() => {}),
    [],
  );
  const discard = useCallback(() => {
    try {
      if (recorder.uri) new File(recorder.uri).delete();
    } catch {
      /* already removed */
    }
  }, [recorder]);
  const cancel = useCallback(async () => {
    if (state.current === "idle" || state.current === "stopping") return;
    generation.current++;
    if (state.current === "starting" || state.current === "saving") return;
    state.current = "stopping";
    try {
      if (recorder.isRecording) await recorder.stop();
    } catch {
      /* interrupted */
    } finally {
      discard();
      await restore();
      state.current = "idle";
      setStatus("idle");
    }
  }, [discard, recorder, restore]);
  useFocusEffect(
    useCallback(
      () => () => {
        void cancel();
        stopSpeaking();
      },
      [cancel],
    ),
  );
  useEffect(() => {
    const listener = AppState.addEventListener("change", (next) => {
      if (next === "background") {
        void cancel();
        stopSpeaking();
      }
    });
    return () => listener.remove();
  }, [cancel]);

  const startRecording = useCallback(async () => {
    if (state.current !== "idle") throw new Error("Micro đang bận. Hãy đợi một chút rồi thử lại.");
    const id = ++generation.current;
    state.current = "starting";
    stopSpeaking();
    const check = () => {
      if (id !== generation.current) throw new Error("Đã hủy ghi âm.");
    };
    let enabled = false;
    try {
      const perm = await requestRecordingPermissionsAsync();
      check();
      if (!perm.granted)
        throw new Error("Hãy cấp quyền Micro cho Sonevo trong Cài đặt iPhone để ghi âm.");
      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
        shouldRouteThroughEarpiece: false,
      });
      enabled = true;
      check();
      await recorder.prepareToRecordAsync();
      check();
      recorder.record({ forDuration: 20 });
      state.current = "recording";
      setStatus("recording");
    } catch (err) {
      if (enabled) {
        try {
          await recorder.stop();
        } catch {
          /* not prepared */
        }
        discard();
        await restore();
      }
      state.current = "idle";
      setStatus("idle");
      throw err;
    }
  }, [recorder, restore, discard]);
  const collect = useCallback(async () => {
    if (state.current !== "recording") throw new Error("Micro chưa sẵn sàng.");
    const id = generation.current;
    state.current = "saving";
    setStatus("transcribing");
    try {
      if (recorder.isRecording) await recorder.stop();
      const uri = recorder.uri;
      if (!uri) throw new Error("Không thu được âm thanh. Hãy thử nói lại nhé.");
      const base64 = await new File(uri).base64();
      if (!base64 || base64.length < 150)
        throw new Error("Đoạn ghi âm quá ngắn. Hãy nói trọn câu rồi dừng nhé.");
      return { base64, mimeType: "audio/mp4", id };
    } finally {
      discard();
      await restore();
      state.current = "idle";
      setStatus("idle");
    }
  }, [recorder, restore, discard]);
  const stopAndGetAudio = useCallback(async () => {
    const { id, base64, mimeType } = await collect();
    if (generation.current !== id) throw new Error("Đã hủy ghi âm.");
    return { base64, mimeType };
  }, [collect]);
  const stopAndTranscribe = useCallback(
    async (lang = "en-US") => {
      const { id, base64, mimeType } = await collect();
      if (id !== generation.current) throw new Error("Đã hủy ghi âm.");
      state.current = "saving";
      setStatus("transcribing");
      try {
        const transcript = await transcribeAudio(base64, mimeType, lang);
        if (generation.current !== id) throw new Error("Đã hủy ghi âm.");
        if (!transcript) throw new Error("Chưa nghe rõ giọng nói. Hãy nói gần micro hơn.");
        return transcript;
      } finally {
        state.current = "idle";
        setStatus("idle");
      }
    },
    [collect],
  );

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
