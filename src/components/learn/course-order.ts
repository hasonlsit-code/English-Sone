import { FIELD_TRACK_IDS, baseNeeded } from "@/lib/paths";

/** What a level means in practice. */
export const LEVEL_WORDS: Record<string, string> = {
  A0: "chưa nói được",
  A1: "câu ngắn quen thuộc",
  A2: "nói được chuyện hằng ngày",
  B1: "kể được chuyện, nêu được ý kiến",
  B2: "bàn luận dài, giải thích rõ",
};

const inWords = (level: string) => `${level} (${LEVEL_WORDS[level.slice(0, 2)]})`;

/** "A2 → B1" as "Từ A2 (nói được chuyện hằng ngày) đến B1 (…)". */
export function levelsInWords(levels: string) {
  const [from, to] = levels.split(" → ");
  return to ? `Từ ${inWords(from!)} đến ${inWords(to)}` : inWords(from!);
}

/** Lowest level a course assumes. */
export const entryLevel = (levels: string) => levels.slice(0, 2);

interface Step {
  label: string;
  /** Section of /learn, or a course. */
  hash?: string;
  trackId?: string;
}

const DEEPER = { label: "Nói sâu hơn", hash: "di-sau-hon" };
const IELTS = { label: "IELTS Speaking", trackId: "ielts" };
const FIELDS = { label: "một lĩnh vực bạn cần", hash: "cong-viec" };
const stage = (n: number) => ({ label: `Chặng ${n} của Mới bắt đầu`, hash: "bat-dau" });

/** What comes before and after a course. */
export function courseOrder(trackId: string): { before?: Step; with?: Step; after: Step[] } {
  if (trackId === "core") {
    return {
      with: { label: "Gỡ gốc phát âm", trackId: "pronunciation" },
      after: [DEEPER, IELTS, FIELDS],
    };
  }
  if (trackId === "pronunciation") {
    return {
      with: { label: "Giao tiếp cơ bản", trackId: "core" },
      after: [DEEPER, FIELDS],
    };
  }
  const before = stage(baseNeeded(trackId) - 1);
  if ((FIELD_TRACK_IDS as readonly string[]).includes(trackId)) return { before, after: [DEEPER] };
  return { before, after: [FIELDS] };
}
