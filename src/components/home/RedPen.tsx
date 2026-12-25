import { useEffect, useState } from "react";
import { RefreshCw, Volume2 } from "lucide-react";

import { canSpeak, speak, stopSpeaking } from "@/lib/speech";

/** Plain text, or a red-pen mark: `del` is struck out, `ins` is written above it. */
type Part = string | { del?: string; ins?: string };

export const CORRECTIONS: { parts: Part[]; right: string; why: string }[] = [
  {
    parts: ["I ", { del: "very", ins: "really" }, " like coffee."],
    right: "I really like coffee.",
    why: "“Very” không đứng trước động từ. Muốn nói “rất thích” thì dùng “really like”.",
  },
  {
    parts: ["Where ", { del: "do", ins: "are" }, " you from?"],
    right: "Where are you from?",
    why: "“From” là giới từ, không phải động từ, nên câu này cần “are”.",
  },
  {
    parts: ["What time ", { ins: "do" }, " you finish work?"],
    right: "What time do you finish work?",
    why: "Câu hỏi ở hiện tại đơn cần trợ động từ “do” trước chủ ngữ.",
  },
  {
    parts: ["I ", { del: "am" }, " agree with you."],
    right: "I agree with you.",
    why: "“Agree” đã là động từ, không cần thêm “am”.",
  },
  {
    parts: ["I go to work by ", { del: "the" }, " motorbike."],
    right: "I go to work by motorbike.",
    why: "Sau “by” chỉ phương tiện thì không dùng “a” hay “the”.",
  },
];

interface Props {
  /** Position in CORRECTIONS. */
  index: number;
  speaker: string;
  onNext: () => void;
}

/** A companion's speech bubble: marks one sentence Vietnamese learners really say wrong. */
export function RedPen({ index, speaker, onNext }: Props) {
  const [audio, setAudio] = useState(false);
  const item = CORRECTIONS[index]!;

  useEffect(() => {
    setAudio(canSpeak());
    return () => stopSpeaking();
  }, []);

  return (
    <div className="pen-bubble">
      <p className="text-[15px] font-bold text-[#7a5a45]">
        {speaker} hỏi: bạn có hay nói câu này không?
      </p>
      <div key={index}>
        <p className="pen-sentence" lang="en" aria-hidden="true">
          {item.parts.map((part, i) =>
            typeof part === "string" ? (
              <span key={i}>{part}</span>
            ) : (
              <span key={i} className={part.del ? "pen-mark" : "pen-mark pen-gap"}>
                {part.del ?? "\u00a0"}
                <svg viewBox="0 0 100 40" preserveAspectRatio="none">
                  <path
                    vectorEffect="non-scaling-stroke"
                    d={
                      part.del
                        ? "M2 25 C 22 17, 46 27, 66 19 S 90 20 98 17"
                        : "M12 44 L50 26 L88 44"
                    }
                  />
                </svg>
                {part.ins && <span className="pen-fix">{part.ins}</span>}
              </span>
            ),
          )}
        </p>
        <p className="sr-only" aria-live="polite">
          Câu đúng: <span lang="en">{item.right}</span>
        </p>
        <p className="mt-2 min-h-[3em] text-[15px] leading-normal font-semibold text-[#5b4334]">
          {item.why}
        </p>
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {audio && (
          <button
            type="button"
            onClick={() => speak(item.right, 0.9)}
            className="inline-flex min-h-10 items-center gap-2 rounded-full bg-tangerine px-4 text-sm font-bold text-white hover:bg-[#a83607]"
          >
            <Volume2 className="size-4" /> Nghe câu đúng
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            stopSpeaking();
            onNext();
          }}
          className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#ffecd9] px-4 text-sm font-bold text-ink hover:bg-[#ffdfc0]"
        >
          <RefreshCw className="size-4" /> Câu khác
        </button>
      </div>
    </div>
  );
}
