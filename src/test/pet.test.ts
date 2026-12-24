import { describe, expect, it } from "vitest";

import {
  DEFAULT_PET,
  PET_NAME_MAX_LEN,
  normalizePetConfig,
  petGreeting,
  randomPetConfig,
} from "@/lib/pet";

describe("pet companion config helpers", () => {
  it("falls back to DEFAULT_PET for null or invalid enum values", () => {
    expect(normalizePetConfig(null)).toEqual(DEFAULT_PET);
    expect(
      normalizePetConfig({
        species: "unicorn" as never,
        color: "neon" as never,
        accessory: "jetpack" as never,
        aura: "void" as never,
        name: "   ",
      }),
    ).toEqual(DEFAULT_PET);
  });

  it("trims whitespace and clamps long pet names safely", () => {
    const p = normalizePetConfig({
      species: "owl",
      name: "   Bé   Cú Siêu Thông Minh Đáng Yêu   ",
      color: "emerald",
      accessory: "gradcap",
      aura: "books",
    });
    expect(p.species).toBe("owl");
    expect(p.color).toBe("emerald");
    expect(p.accessory).toBe("gradcap");
    expect(p.aura).toBe("books");
    expect(p.name.length).toBeLessThanOrEqual(PET_NAME_MAX_LEN);
    expect(p.name.includes("  ")).toBe(false);
  });

  it("generates valid random pet configurations deterministically when rng is supplied", () => {
    let i = 0;
    const seq = [0.1, 0.4, 0.7, 0.9, 0.25];
    const r = randomPetConfig(() => seq[i++ % seq.length]!);
    expect(normalizePetConfig(r)).toEqual(r);
  });

  it("produces contextual Vietnamese greetings based on streak and daily goal", () => {
    const pet = normalizePetConfig({ name: "Mochi" });
    expect(petGreeting(pet, { streak: 0, goalPct: 100, displayName: "Hà Sơn" })).toContain(
      "hoàn thành mục tiêu",
    );
    expect(petGreeting(pet, { streak: 10, goalPct: 40 })).toContain("10 ngày");
    expect(petGreeting(pet, { streak: 3, goalPct: 0 })).toContain("Mochi");
    expect(petGreeting(pet, { streak: 0, goalPct: 0, displayName: "Nguyễn Lan" })).toContain(
      "Lan",
    );
  });
});
