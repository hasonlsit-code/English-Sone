import { useEffect, useState } from "react";
import { Volume2 } from "lucide-react";

import { canSpeak, speak, stopSpeaking } from "@/lib/speech";

/** Reads one English line aloud. Gone on devices that cannot speak. */
export function HearButton({ line }: { line: string }) {
  // Assume a voice until the browser says otherwise, so the row does not shift on most devices.
  const [audio, setAudio] = useState(true);

  useEffect(() => {
    setAudio(canSpeak());
    return () => stopSpeaking();
  }, []);

  if (!audio) return null;
  return (
    <button
      type="button"
      className="hear"
      aria-label={`Nghe câu: ${line}`}
      onClick={() => speak(line, 0.9)}
    >
      <Volume2 aria-hidden /> Nghe
    </button>
  );
}
