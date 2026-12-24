/**
 * Learner 3D Pet Companion configuration model, curated palettes, and SSR-safe persistence helpers.
 * Cloud persistence lives in `auth.users.raw_user_meta_data.prefs.pet` (no DB migration required).
 */

export type PetSpecies = "fox" | "owl" | "cat" | "dragon";
export type PetColorId = "tangerine" | "honey" | "emerald" | "lavender" | "sky" | "cream";
export type PetAccessory = "none" | "gradcap" | "headphones" | "glasses" | "crown" | "scarf";
export type PetAura = "stars" | "books" | "fireflies" | "flames";

export interface PetConfig {
  species: PetSpecies;
  name: string;
  color: PetColorId;
  accessory: PetAccessory;
  aura: PetAura;
}

export const PET_NAME_MAX_LEN = 18;
export const PET_NAME_PRESETS = ["Sona", "Mochi", "Milo", "Kiki", "Bơ", "Pika"] as const;

export const DEFAULT_PET: PetConfig = {
  species: "fox",
  name: "Sona",
  color: "tangerine",
  accessory: "headphones",
  aura: "stars",
};

export interface PetSpeciesMeta {
  id: PetSpecies;
  label: string;
  tagline: string;
  emoji: string;
}

export const PET_SPECIES: PetSpeciesMeta[] = [
  { id: "fox", label: "Cáo Sona", tagline: "Nhanh nhẹn · thích phản xạ", emoji: "🦊" },
  { id: "owl", label: "Cú Học Giả", tagline: "Điềm tĩnh · mê từ vựng", emoji: "🦉" },
  { id: "cat", label: "Mèo Mochi", tagline: "Dễ thương · kiên nhẫn mỗi ngày", emoji: "🐱" },
  { id: "dragon", label: "Rồng Nhí", tagline: "Năng lượng · giữ chuỗi lửa", emoji: "🐲" },
];

export interface PetColorMeta {
  id: PetColorId;
  label: string;
  primary: string;
  secondary: string;
  belly: string;
  swatch: string;
}

export const PET_COLORS: PetColorMeta[] = [
  {
    id: "tangerine",
    label: "Cam Sonevo",
    primary: "#d95d1e",
    secondary: "#8c3512",
    belly: "#fff2df",
    swatch: "#d95d1e",
  },
  {
    id: "honey",
    label: "Vàng Mật",
    primary: "#e6a42b",
    secondary: "#9c6314",
    belly: "#fff9e5",
    swatch: "#e6a42b",
  },
  {
    id: "emerald",
    label: "Ngọc Lục",
    primary: "#1f9d73",
    secondary: "#0f5c44",
    belly: "#e8faf2",
    swatch: "#1f9d73",
  },
  {
    id: "lavender",
    label: "Tím Oải Hương",
    primary: "#8a63c9",
    secondary: "#4c327a",
    belly: "#f5eeff",
    swatch: "#8a63c9",
  },
  {
    id: "sky",
    label: "Xanh Mây",
    primary: "#2f89c8",
    secondary: "#1a527a",
    belly: "#eaf6ff",
    swatch: "#2f89c8",
  },
  {
    id: "cream",
    label: "Kem Sữa",
    primary: "#e8d5c0",
    secondary: "#a68568",
    belly: "#fffdf9",
    swatch: "#e8d5c0",
  },
];

export const PET_COLOR_MAP: Record<PetColorId, PetColorMeta> = PET_COLORS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<PetColorId, PetColorMeta>,
);

export const PET_ACCESSORIES: { id: PetAccessory; label: string; emoji: string }[] = [
  { id: "headphones", label: "Tai nghe", emoji: "🎧" },
  { id: "gradcap", label: "Mũ cử nhân", emoji: "🎓" },
  { id: "glasses", label: "Kính tròn", emoji: "👓" },
  { id: "crown", label: "Vương miện", emoji: "👑" },
  { id: "scarf", label: "Khăn len", emoji: "🧣" },
  { id: "none", label: "Không phụ kiện", emoji: "✨" },
];

export const PET_AURAS: { id: PetAura; label: string; color: string }[] = [
  { id: "stars", label: "Sao vàng", color: "#fbbf24" },
  { id: "books", label: "Sách bay", color: "#fb923c" },
  { id: "fireflies", label: "Đom đóm", color: "#34d399" },
  { id: "flames", label: "Lửa Streak", color: "#f97316" },
];

const SPECIES_SET = new Set<string>(PET_SPECIES.map((s) => s.id));
const COLOR_SET = new Set<string>(PET_COLORS.map((c) => c.id));
const ACCESSORY_SET = new Set<string>(PET_ACCESSORIES.map((a) => a.id));
const AURA_SET = new Set<string>(PET_AURAS.map((a) => a.id));

/** Validate and clamp arbitrary/legacy pet data into a safe PetConfig. */
export function normalizePetConfig(raw?: Partial<PetConfig> | null): PetConfig {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_PET };
  const rawName = typeof raw.name === "string" ? raw.name.replace(/\s+/g, " ").trim() : "";
  const safeName = rawName.slice(0, PET_NAME_MAX_LEN) || DEFAULT_PET.name;
  return {
    species:
      typeof raw.species === "string" && SPECIES_SET.has(raw.species)
        ? (raw.species as PetSpecies)
        : DEFAULT_PET.species,
    name: safeName,
    color:
      typeof raw.color === "string" && COLOR_SET.has(raw.color)
        ? (raw.color as PetColorId)
        : DEFAULT_PET.color,
    accessory:
      typeof raw.accessory === "string" && ACCESSORY_SET.has(raw.accessory)
        ? (raw.accessory as PetAccessory)
        : DEFAULT_PET.accessory,
    aura:
      typeof raw.aura === "string" && AURA_SET.has(raw.aura)
        ? (raw.aura as PetAura)
        : DEFAULT_PET.aura,
  };
}

/** Generate a charming random pet combo for the shuffle button in the studio. */
export function randomPetConfig(rng: () => number = Math.random): PetConfig {
  const pick = <T>(arr: readonly T[]): T => arr[Math.floor(rng() * arr.length) % arr.length]!;
  return {
    species: pick(PET_SPECIES).id,
    name: pick(PET_NAME_PRESETS),
    color: pick(PET_COLORS).id,
    accessory: pick(PET_ACCESSORIES).id,
    aura: pick(PET_AURAS).id,
  };
}

/** Contextual Vietnamese speech bubble shown beside the 3D companion on Dashboard. */
export function petGreeting(
  pet: PetConfig,
  opts: { streak: number; goalPct: number; displayName?: string | undefined },
): string {
  const who = opts.displayName?.trim().split(/\s+/).at(-1);
  if (opts.goalPct >= 100) {
    return `${pet.name} mừng lắm! ${who ? `${who} ` : "Bạn "}đã hoàn thành mục tiêu hôm nay rồi 🎉`;
  }
  if (opts.streak >= 7) {
    return `Chuỗi ${opts.streak} ngày siêu đỉnh! Cùng ${pet.name} giữ lửa nhé 🔥`;
  }
  if (opts.streak >= 2) {
    return `${pet.name} sẵn sàng rồi! Hôm nay học 10 phút giữ chuỗi ${opts.streak} ngày nha!`;
  }
  if (opts.goalPct > 0) {
    return `Khởi động tuyệt lắm! Còn chút nữa thôi là đạt ${opts.goalPct >= 50 ? "100%" : "mục tiêu"} hôm nay ✨`;
  }
  return `Chào ${who ?? "bạn"}! Chạm vào ${pet.name} hoặc bắt đầu bài hôm nay nhé!`;
}

function petStorageKey(uid: string): string {
  return `sonevo:pet_v1:${uid}`;
}

function dismissStorageKey(uid: string): string {
  return `sonevo:pet_dismissed_v1:${uid}`;
}

export function readLocalPet(uid: string): PetConfig | null {
  if (typeof window === "undefined" || !uid) return null;
  try {
    const raw = localStorage.getItem(petStorageKey(uid));
    if (!raw) return null;
    return normalizePetConfig(JSON.parse(raw) as Partial<PetConfig>);
  } catch {
    return null;
  }
}

export function saveLocalPet(uid: string, pet: PetConfig): void {
  if (typeof window === "undefined" || !uid) return;
  try {
    localStorage.setItem(petStorageKey(uid), JSON.stringify(normalizePetConfig(pet)));
  } catch {
    /* ignore */
  }
}

export function isPetSetupDismissed(uid: string): boolean {
  if (typeof window === "undefined" || !uid) return false;
  try {
    return localStorage.getItem(dismissStorageKey(uid)) === "1";
  } catch {
    return false;
  }
}

export function dismissPetSetup(uid: string): void {
  if (typeof window === "undefined" || !uid) return;
  try {
    localStorage.setItem(dismissStorageKey(uid), "1");
  } catch {
    /* ignore */
  }
}
