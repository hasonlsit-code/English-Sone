import { Music2, Music4, Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";

export interface RushAudioProps {
  muted: boolean;
  onMute: () => void;
  musicEnabled: boolean;
  onToggleMusic: () => void;
}

export function RushAudioControls({
  muted,
  onMute,
  musicEnabled,
  onToggleMusic,
  lobby = false,
}: RushAudioProps & { lobby?: boolean }) {
  const musicLabel = musicEnabled ? "Tắt nhạc nền" : "Bật nhạc nền";
  const effectsLabel = muted ? "Bật hiệu ứng âm thanh" : "Tắt hiệu ứng âm thanh";
  return (
    <div
      className={cn("rush-audio", lobby && "rush-lobby-audio")}
      role="group"
      aria-label="Âm thanh trò chơi"
    >
      <button
        type="button"
        onClick={onToggleMusic}
        aria-label={musicLabel}
        aria-pressed={musicEnabled}
        title={musicLabel}
      >
        {musicEnabled ? (
          <Music4 />
        ) : (
          <span className="relative">
            <Music2 />
            <span className="absolute inset-x-0 top-1/2 h-0.5 -rotate-45 bg-current" />
          </span>
        )}
        {lobby && <span className="rush-music-text">Nhạc nền {musicEnabled ? "bật" : "tắt"}</span>}
      </button>
      <button
        type="button"
        onClick={onMute}
        aria-label={effectsLabel}
        aria-pressed={!muted}
        title={effectsLabel}
      >
        {muted ? <VolumeX /> : <Volume2 />}
      </button>
    </div>
  );
}
