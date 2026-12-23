export type SonaMood = "idle" | "focused" | "listening" | "thinking" | "speaking" | "happy";

// Portrait coordinates use a 200 × 200 square on both platforms.
export function sonaGaze(mood: SonaMood, characters = 0) {
  switch (mood) {
    case "focused":
      return { x: Math.min(6, characters * 0.4 - 6), y: 6, scale: 1 };
    case "thinking":
      return { x: 6, y: -4, scale: 0.9 };
    case "listening":
      return { x: 0, y: 0, scale: 1.22 };
    default:
      return { x: 0, y: 0, scale: 1 };
  }
}

export function chatMood(state: {
  speaking: boolean;
  listening: boolean;
  waiting: boolean;
  focused: boolean;
}): SonaMood {
  if (state.listening) return "listening";
  if (state.speaking) return "speaking";
  if (state.waiting) return "thinking";
  return state.focused ? "focused" : "idle";
}

export interface SonaExpression {
  mood: SonaMood;
  characters: number;
}

export const relaxed: SonaExpression = { mood: "idle", characters: 0 };

// Both speech engines report cancellation separately from completion.
export function sonaSpeechEvents<T>(set: (value: T) => void, active: T, idle: T) {
  const finish = () => set(idle);
  return {
    onStart: () => set(active),
    onEnd: finish,
    onCancel: finish,
    onError: finish,
  };
}
