import { queryOptions } from "@tanstack/react-query";

export type Level = "A1" | "A2" | "B1" | "B2";
export const LEVELS: Level[] = ["A1", "A2", "B1", "B2"];

export interface Word {
  id: string;
  w: string;
  p: string;
  vi: string;
  ex: string;
  exVi: string;
  lv: Level;
  t: string;
  b: string;
  /** Standard US IPA transcription (Sonevo 2.0). */
  ipa?: string | undefined;
  /** High-frequency natural collocations. */
  col?: string[] | undefined;
  /** Concise Vietlish / usage warning for Vietnamese learners. */
  vn?: string | undefined;
}

export interface Batch {
  id: string;
  lv: Level;
  t: string;
  n: number;
  w: string[];
}

export interface Vocab {
  words: Word[];
  batches: Batch[];
  byId: Map<string, Word>;
  batchById: Map<string, Batch>;
}

/**
 * The four word lists are ordered by how often a word appears on the web, not by difficulty, so
 * they are shown as groups. The keys stay as they are: batches and saved links use them.
 */
export const LEVEL_INFO: Record<Level, { name: string; count: number; desc: string }> = {
  A1: { name: "Nhóm 1", count: 500, desc: "Hay gặp nhất" },
  A2: { name: "Nhóm 2", count: 500, desc: "Rất hay gặp" },
  B1: { name: "Nhóm 3", count: 1000, desc: "Hay gặp" },
  B2: { name: "Nhóm 4", count: 1000, desc: "Thỉnh thoảng gặp" },
};

export const GROUP_NOTE = "Bốn nhóm xếp theo mức hay gặp trên web, không phải theo độ khó.";

export const TOPIC_LABELS: Record<string, string> = {
  family: "Gia đình & con người",
  body: "Cơ thể & sức khỏe",
  food: "Ăn uống",
  home: "Nhà cửa & đồ dùng",
  education: "Học tập",
  work: "Công việc",
  travel: "Du lịch & nơi chốn",
  nature: "Thiên nhiên",
  time: "Thời gian & số",
  feelings: "Cảm xúc & tính cách",
  society: "Xã hội",
  tech: "Công nghệ",
  leisure: "Giải trí & thể thao",
  shopping: "Mua sắm & tiền",
  actions: "Hành động",
  describe: "Miêu tả",
  function: "Từ chức năng",
  mixed: "Tổng hợp",
};

export const POS_LABELS: Record<string, string> = {
  n: "danh từ",
  v: "động từ",
  adj: "tính từ",
  adv: "trạng từ",
  pron: "đại từ",
  prep: "giới từ",
  conj: "liên từ",
  det: "hạn định từ",
  num: "số từ",
  modal: "động từ khuyết thiếu",
  excl: "thán từ",
  phr: "cụm từ",
};

export function batchTitle(b: Batch) {
  return `Bài ${b.n} · ${TOPIC_LABELS[b.t] ?? b.t}`;
}

export function batchLabel(b: Batch) {
  return `${LEVEL_INFO[b.lv].name} · ${batchTitle(b)}`;
}

let cache: Promise<Vocab> | null = null;

export function loadVocab(): Promise<Vocab> {
  if (!cache) {
    cache = fetch("/data/vocab.json")
      .then((r) => {
        if (!r.ok) throw new Error("Không tải được bộ từ vựng");
        return r.json() as Promise<{ words: Word[]; batches: Batch[] }>;
      })
      .then((d) => ({
        words: d.words,
        batches: d.batches,
        byId: new Map(d.words.map((w) => [w.id, w])),
        batchById: new Map(d.batches.map((b) => [b.id, b])),
      }))
      .catch((e) => {
        cache = null;
        throw e;
      });
  }
  return cache;
}

export const vocabQuery = queryOptions({
  queryKey: ["vocab"],
  queryFn: loadVocab,
  staleTime: Infinity,
  gcTime: Infinity,
});

/** Remove Vietnamese diacritics and lowercase, for accent-insensitive search. */
export function foldText(s: string) {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .trim();
}

export function shuffle<T>(arr: readonly T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = a[i]!;
    a[i] = a[j]!;
    a[j] = tmp;
  }
  return a;
}

export function sample<T>(arr: readonly T[], n: number): T[] {
  return shuffle(arr).slice(0, n);
}

/** Pick `n` distractor words from pool, avoiding the target and duplicate meanings/spellings. */
export function distractors(target: Word, pool: readonly Word[], n = 3): Word[] {
  const out: Word[] = [];
  const seenVi = new Set([target.vi.toLowerCase()]);
  const seenW = new Set([target.w.toLowerCase()]);
  const samePos = shuffle(pool.filter((w) => w.p === target.p));
  const rest = shuffle(pool);
  for (const w of [...samePos, ...rest]) {
    if (out.length >= n) break;
    const vi = w.vi.toLowerCase();
    const ww = w.w.toLowerCase();
    if (seenVi.has(vi) || seenW.has(ww)) continue;
    seenVi.add(vi);
    seenW.add(ww);
    out.push(w);
  }
  return out;
}
