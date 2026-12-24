import { TRACKS, allLessons, getTrack, trackLessons, type Lesson } from "@/data/curriculum";
import { GUEST_TRIAL_SCENARIOS, type GuestTrialScenario } from "./guest-trial";

export type RushMode = "daily" | "endless";
export type RushPace = "relaxed" | "standard" | "turbo";

export const RUSH_PACES: Record<
  RushPace,
  {
    id: RushPace;
    label: string;
    badge: string;
    desc: string;
    timeMult: number;
    scoreMult: number;
  }
> = {
  relaxed: {
    id: "relaxed",
    label: "Thư giãn",
    badge: "×1.4 thời gian",
    desc: "Đọc kỹ câu hỏi, ít áp lực giờ",
    timeMult: 1.4,
    scoreMult: 0.8,
  },
  standard: {
    id: "standard",
    label: "Chuẩn",
    badge: "×1.0 mặc định",
    desc: "Nhịp phản xạ cân bằng, đủ đọc hiểu",
    timeMult: 1.0,
    scoreMult: 1.0,
  },
  turbo: {
    id: "turbo",
    label: "Siêu tốc",
    badge: "×0.75 · +25% điểm",
    desc: "Thử thách tốc độ cao, điểm tối đa",
    timeMult: 0.75,
    scoreMult: 1.25,
  },
};

export const RUSH_PACE_ORDER: RushPace[] = ["relaxed", "standard", "turbo"];
export const FAST_REFLEX_MS = 4000;
export const FREEZE_BONUS_MS = 5000;
export const CHUNK_WRONG_PENALTY_MS = 1000;
export const AUDIO_HOLD_CAP_MS = 5000;
export type RushTopic =
  | "all"
  | "core"
  | "pronunciation"
  | "ielts"
  | "office"
  | "travel"
  | "tech"
  | "banking"
  | "health"
  | "sales"
  | "fnb";

export const RUSH_TOPICS: { id: RushTopic; label: string }[] = [
  { id: "all", label: "Tổng hợp" },
  { id: "core", label: "Giao tiếp đời sống" },
  { id: "pronunciation", label: "Phát âm & âm cuối" },
  { id: "ielts", label: "IELTS Speaking" },
  { id: "office", label: "Công sở" },
  { id: "travel", label: "Du lịch" },
  { id: "tech", label: "Công nghệ & IT" },
  { id: "banking", label: "Ngân hàng" },
  { id: "health", label: "Y tế & Sức khỏe" },
  { id: "sales", label: "Bán hàng & CSKH" },
  { id: "fnb", label: "Nhà hàng & F&B" },
];

export type RushWave =
  | {
      id: string;
      kind: "vietlish";
      timeSec: number;
      lessonTitle: string;
      level: string;
      vi: string;
      correctEn: string;
      wrongEn: string;
      why: string;
      options: [string, string];
    }
  | {
      id: string;
      kind: "reflex";
      timeSec: number;
      lessonTitle: string;
      level: string;
      who: string;
      promptEn: string;
      promptVi: string;
      answerEn: string;
      answerVi: string;
      options: string[];
      whyWrongByOption: Record<string, string>;
    }
  | {
      id: string;
      kind: "chunks";
      timeSec: number;
      lessonTitle: string;
      level: string;
      vi: string;
      en: string;
      chunks: string[];
      scrambledOrder: number[];
    }
  | {
      id: string;
      kind: "boss";
      timeSec: number;
      lessonTitle: string;
      level: string;
      who: string;
      promptEn: string;
      promptVi: string;
      targetEn: string;
      targetVi: string;
      ipa?: string | undefined;
      pronunciationTip?: string | undefined;
      vietlishWrong?: string | undefined;
      vietlishWhy?: string | undefined;
      guestTrialId?: GuestTrialScenario["id"] | undefined;
    };

export interface WaveLogEntry {
  wave: RushWave;
  outcome: "win" | "boss" | "miss";
  note: string;
}

export interface RushStats {
  bestEndlessScore: number;
  bestCombo: number;
  dailyCompletedDate?: string | undefined;
  dailyBestScore?: number | undefined;
  gamesPlayed: number;
}

export const DAILY_WAVE_COUNT = 10;
export const MAX_HEARTS = 3;

/* ------------------------------------------------------------------ deterministic PRNG */

function hashSeed(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seedNum: number): () => number {
  let a = seedNum >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededShuffle<T>(arr: readonly T[], rng: () => number): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i]!;
    out[i] = out[j]!;
    out[j] = tmp;
  }
  return out;
}

function scrambleIndices(n: number, rng: () => number): number[] {
  const base = Array.from({ length: n }, (_, i) => i);
  for (let attempt = 0; attempt < 8; attempt++) {
    const cand = seededShuffle(base, rng);
    if (cand.some((v, idx) => v !== idx)) return cand;
  }
  return base.reverse();
}

/* ------------------------------------------------------------------ wave extraction */

function lessonsForTopic(topic: RushTopic): Lesson[] {
  if (topic === "all") return allLessons();
  const track = getTrack(topic);
  if (!track || track.status === "soon") return allLessons();
  return trackLessons(track);
}

function buildPools(lessons: Lesson[], rng: () => number) {
  const vietlish: Extract<RushWave, { kind: "vietlish" }>[] = [];
  const reflex: Extract<RushWave, { kind: "reflex" }>[] = [];
  const chunks: Extract<RushWave, { kind: "chunks" }>[] = [];
  const bosses: Extract<RushWave, { kind: "boss" }>[] = [];

  for (const lesson of lessons) {
    lesson.phrases.forEach((p, pi) => {
      if (p.vietlish) {
        const opts = seededShuffle([p.en, p.vietlish.wrong], rng) as [string, string];
        const charLen = p.vi.length + p.en.length + p.vietlish.wrong.length;
        const lengthBonus = Math.min(3, Math.floor(Math.max(0, charLen - 70) / 35) * 0.5);
        vietlish.push({
          id: `v:${lesson.id}:${pi}`,
          kind: "vietlish",
          timeSec: 12 + lengthBonus,
          lessonTitle: lesson.titleVi,
          level: lesson.level,
          vi: p.vi,
          correctEn: p.en,
          wrongEn: p.vietlish.wrong,
          why: p.vietlish.why,
          options: opts,
        });
      }
      if (p.chunks && p.chunks.length >= 3 && p.chunks.length <= 5) {
        chunks.push({
          id: `c:${lesson.id}:${pi}`,
          kind: "chunks",
          timeSec: 14 + p.chunks.length * 1.5,
          lessonTitle: lesson.titleVi,
          level: lesson.level,
          vi: p.vi,
          en: p.en,
          chunks: p.chunks,
          scrambledOrder: scrambleIndices(p.chunks.length, rng),
        });
      }
    });

    const { lines, you, speakers, contextualReplies } = lesson.dialogue;
    for (const cr of contextualReplies ?? []) {
      const reply = lines[cr.lineIndex];
      const prompt = lines[cr.lineIndex - 1];
      if (!reply || !prompt || reply[0] !== you || prompt[0] === you) continue;
      const distractors = cr.distractors
        .filter((d) => d.text.toLowerCase() !== reply[1].toLowerCase())
        .slice(0, 2);
      if (distractors.length < 2) continue;
      const whyWrongByOption: Record<string, string> = {};
      for (const d of distractors) whyWrongByOption[d.text] = d.whyWrong;
      const charLen = prompt[1].length + reply[1].length;
      const lengthBonus = Math.min(2.5, Math.floor(Math.max(0, charLen - 65) / 35) * 0.5);
      reflex.push({
        id: `r:${lesson.id}:${cr.lineIndex}`,
        kind: "reflex",
        timeSec: 12 + lengthBonus,
        lessonTitle: lesson.titleVi,
        level: lesson.level,
        who: speakers[prompt[0]],
        promptEn: prompt[1],
        promptVi: prompt[2],
        answerEn: reply[1],
        answerVi: reply[2],
        options: seededShuffle([reply[1], ...distractors.map((d) => d.text)], rng),
        whyWrongByOption,
      });

      const matchedPhrase = lesson.phrases.find(
        (ph) =>
          reply[1].toLowerCase().includes(ph.en.toLowerCase().slice(0, 12)) ||
          ph.en.toLowerCase() === reply[1].toLowerCase(),
      );
      bosses.push({
        id: `b:${lesson.id}:${cr.lineIndex}`,
        kind: "boss",
        timeSec: 25,
        lessonTitle: lesson.titleVi,
        level: lesson.level,
        who: speakers[prompt[0]],
        promptEn: prompt[1],
        promptVi: prompt[2],
        targetEn: reply[1],
        targetVi: reply[2],
        ipa: matchedPhrase?.ipa,
        pronunciationTip: matchedPhrase?.pronunciationTip,
        vietlishWrong: matchedPhrase?.vietlish?.wrong,
        vietlishWhy: matchedPhrase?.vietlish?.why,
      });
    }
  }

  return {
    vietlish: seededShuffle(vietlish, rng),
    reflex: seededShuffle(reflex, rng),
    chunks: seededShuffle(chunks, rng),
    bosses: seededShuffle(bosses, rng),
  };
}

function guestBossWave(rng: () => number, suffix: string): Extract<RushWave, { kind: "boss" }> {
  const pick = seededShuffle(GUEST_TRIAL_SCENARIOS, rng)[0]!;
  return {
    id: `gb:${pick.id}:${suffix}`,
    kind: "boss",
    timeSec: 25,
    lessonTitle: pick.label,
    level: pick.level,
    who: pick.partnerName,
    promptEn: pick.partnerPromptEn,
    promptVi: pick.partnerPromptVi,
    targetEn: pick.targetEn,
    targetVi: pick.targetVi,
    ipa: pick.ipa,
    pronunciationTip: pick.pronunciationTip,
    vietlishWrong: pick.vietlishWrong,
    vietlishWhy: pick.vietlishWhy,
    guestTrialId: pick.id,
  };
}

/**
 * Build a playable sequence of Sona Rush waves.
 * - Daily mode: deterministic 10 waves seeded by Vietnam date (ends with a Boss Wave).
 * - Endless mode: generates `count` waves (default 20) with a Boss Wave every 5th wave & escalating speed.
 */
export function buildRushDeck(opts: {
  mode: RushMode;
  topic?: RushTopic | undefined;
  dateSeed?: string | undefined;
  count?: number | undefined;
  isGuest?: boolean | undefined;
}): RushWave[] {
  const topic = opts.mode === "daily" ? "all" : (opts.topic ?? "all");
  const count = opts.mode === "daily" ? DAILY_WAVE_COUNT : (opts.count ?? 20);
  const seedStr =
    opts.mode === "daily"
      ? `sonevo-daily-v1:${opts.dateSeed ?? "2026-01-01"}`
      : `sonevo-endless:${topic}:${opts.dateSeed ?? Date.now()}:${Math.random()}`;
  const rng = mulberry32(hashSeed(seedStr));

  const primaryLessons = lessonsForTopic(topic);
  const pools = buildPools(primaryLessons, rng);
  // Top up from global lessons if a narrow topic has fewer items of a specific kind
  const globalPools =
    topic === "all"
      ? pools
      : buildPools(
          TRACKS.flatMap((t) => (t.status !== "soon" ? trackLessons(t) : [])),
          rng,
        );

  const pick = <T>(primary: T[], fallback: T[], idx: number): T => {
    const src = primary.length > 0 ? primary : fallback;
    return src[idx % src.length]!;
  };

  const out: RushWave[] = [];
  let vi = 0;
  let ri = 0;
  let ci = 0;
  let bi = 0;

  for (let i = 0; i < count; i++) {
    const waveNumber = i + 1;
    const isBoss = opts.mode === "daily" ? waveNumber === count : waveNumber % 5 === 0;

    if (isBoss) {
      if (opts.isGuest) {
        out.push(guestBossWave(rng, String(waveNumber)));
      } else {
        const b = pick(pools.bosses, globalPools.bosses, bi++);
        out.push({ ...b, id: `${b.id}#${waveNumber}` });
      }
      continue;
    }

    // Smooth speed escalation for endless waves with generous readability floors
    const speedDrop = opts.mode === "endless" ? Math.min(2.5, Math.floor(i / 6) * 0.5) : 0;

    const pattern = i % 3;
    if (pattern === 0) {
      const w = pick(pools.vietlish, globalPools.vietlish, vi++);
      out.push({ ...w, id: `${w.id}#${waveNumber}`, timeSec: Math.max(9, w.timeSec - speedDrop) });
    } else if (pattern === 1) {
      const w = pick(pools.reflex, globalPools.reflex, ri++);
      out.push({
        ...w,
        id: `${w.id}#${waveNumber}`,
        timeSec: Math.max(9, w.timeSec - speedDrop),
      });
    } else {
      const w = pick(pools.chunks, globalPools.chunks, ci++);
      out.push({ ...w, id: `${w.id}#${waveNumber}`, timeSec: Math.max(13, w.timeSec - speedDrop) });
    }
  }

  return out;
}

/* ------------------------------------------------------------------ scoring & stats */

/** Effective wave duration in milliseconds adjusted by the player's selected pace. */
export function waveTimeMs(wave: RushWave, pace: RushPace = "standard"): number {
  return Math.round(wave.timeSec * 1000 * RUSH_PACES[pace].timeMult);
}

/** Fast reflex bonus is judged by absolute elapsed response time, not remaining ratio. */
export function isFastResponse(elapsedMs: number): boolean {
  return elapsedMs >= 0 && elapsedMs <= FAST_REFLEX_MS;
}

export function comboMultiplier(combo: number): number {
  if (combo >= 7) return 5;
  if (combo >= 4) return 3;
  if (combo >= 2) return 2;
  return 1;
}

export function isFeverCombo(combo: number): boolean {
  return combo >= 5;
}

export function computeWavePoints(params: {
  kind: RushWave["kind"];
  combo: number;
  remainingRatio: number;
  pace?: RushPace | undefined;
}): number {
  const base = params.kind === "boss" ? 300 : params.kind === "chunks" ? 140 : 110;
  const mult = comboMultiplier(params.combo);
  const speedBonus = Math.round(Math.max(0, Math.min(1, params.remainingRatio)) * 60);
  const scoreMult = RUSH_PACES[params.pace ?? "standard"].scoreMult;
  return Math.round((base * mult + speedBonus) * scoreMult);
}

export function formatShareCard(params: {
  mode: RushMode;
  dateLabel: string;
  score: number;
  maxCombo: number;
  logs: WaveLogEntry[];
}): string {
  const wins = params.logs.filter((l) => l.outcome !== "miss").length;
  const grid = params.logs
    .map((l) => (l.outcome === "boss" ? "👑" : l.outcome === "win" ? "🟩" : "🟥"))
    .join("");
  const heading =
    params.mode === "daily"
      ? `⚡ Sona Rush Daily · ${params.dateLabel}`
      : `⚡ Sona Rush Sinh Tồn · ${params.dateLabel}`;
  return [
    heading,
    `🏆 ${params.score.toLocaleString("vi-VN")} điểm · Combo tối đa x${Math.max(1, params.maxCombo)} · ${wins}/${params.logs.length} màn`,
    grid,
    `Chơi miễn phí tại https://sonevo.online/play`,
  ].join("\n");
}

const STATS_KEY = "sonevo:rush_stats_v1";
const PACE_KEY = "sonevo:rush_pace_v1";

export function readRushPace(): RushPace {
  if (typeof window === "undefined") return "standard";
  try {
    const raw = localStorage.getItem(PACE_KEY);
    if (raw === "relaxed" || raw === "standard" || raw === "turbo") return raw;
  } catch {
    /* ignore */
  }
  return "standard";
}

export function saveRushPace(pace: RushPace): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(PACE_KEY, pace);
  } catch {
    /* ignore */
  }
}

export function readRushStats(): RushStats {
  const empty: RushStats = { bestEndlessScore: 0, bestCombo: 0, gamesPlayed: 0 };
  if (typeof window === "undefined") return empty;
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return empty;
    const p = JSON.parse(raw) as Partial<RushStats>;
    return {
      bestEndlessScore: Number(p.bestEndlessScore) || 0,
      bestCombo: Number(p.bestCombo) || 0,
      dailyCompletedDate:
        typeof p.dailyCompletedDate === "string" ? p.dailyCompletedDate : undefined,
      dailyBestScore: typeof p.dailyBestScore === "number" ? p.dailyBestScore : undefined,
      gamesPlayed: Number(p.gamesPlayed) || 0,
    };
  } catch {
    return empty;
  }
}

export function saveRushStats(params: {
  mode: RushMode;
  today: string;
  score: number;
  maxCombo: number;
}): RushStats {
  const prev = readRushStats();
  const next: RushStats = {
    bestEndlessScore:
      params.mode === "endless"
        ? Math.max(prev.bestEndlessScore, params.score)
        : prev.bestEndlessScore,
    bestCombo: Math.max(prev.bestCombo, params.maxCombo),
    dailyCompletedDate: params.mode === "daily" ? params.today : prev.dailyCompletedDate,
    dailyBestScore:
      params.mode === "daily"
        ? prev.dailyCompletedDate === params.today
          ? Math.max(prev.dailyBestScore ?? 0, params.score)
          : params.score
        : prev.dailyBestScore,
    gamesPlayed: prev.gamesPlayed + 1,
  };
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(STATS_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }
  return next;
}
