import type { Group } from "three";

import type { PetConfig } from "@/lib/pet";
import { makePet } from "./petModel";
import { makeCharms, makeGardenShadow } from "./petScene";
import { group } from "./shapes";
import { mountStage, type StageOptions } from "./stage";

export interface CrewState {
  pets: readonly PetConfig[];
  /** Which companion stands in front and speaks. */
  active: number;
}

const GROUND = -1.046; // the soles of every pet model
const HOP = 0.62;

/** Places on the grass: the speaker in front, the listeners behind. */
const SLOTS = [
  { x: 0.16, z: 1, s: 1.16, turn: -0.08 },
  { x: 1.82, z: -0.5, s: 0.74, turn: -0.42 },
  { x: -2.14, z: -2.9, s: 0.56, turn: 0.42 },
  { x: -1.36, z: -0.5, s: 0.72, turn: 0.36 },
] as const;

const clamp = (n: number) => Math.min(1, Math.max(0, n));

export function mount(options: StageOptions<CrewState>) {
  return mountStage(options, { width: 5, height: 3.3, elevation: 1.465 }, (scene) => {
    const { pets, active: first } = options.stateRef.current;
    const world = group(scene, 0, 0.1);
    const slotOf = (i: number, active: number) => (i - active + pets.length) % SLOTS.length;
    let active = first;

    const crew = pets.map((pet, i) => {
      const place = group(world);
      const shadow = makeGardenShadow(place);
      const body = group(place);
      const model = makePet(pet);
      body.add(model.root);
      const charms = makeCharms(body, pet.aura);
      const slot = slotOf(i, active);
      return {
        ...{ place, body, shadow, model, charms },
        from: SLOTS[slot]!,
        to: SLOTS[slot]!,
        // Everyone drops onto the grass once when the scene opens.
        clock: -0.15 - slot * 0.16,
        entering: true,
        phase: i * 1.7,
        nextBlink: 1.6 + i * 0.9,
      };
    });

    const setScale = (node: Group, squash: number) =>
      node.scale.set(1 + squash * 0.4, 1 - squash, 1 + squash * 0.4);

    return ({ dt, time, pointer, reduced }, state) => {
      if (state.active !== active) {
        crew.forEach((c, i) => {
          c.from = SLOTS[slotOf(i, active)]!;
          c.to = SLOTS[slotOf(i, state.active)]!;
          c.clock = -slotOf(i, state.active) * 0.07;
          c.entering = false;
        });
        active = state.active;
      }

      crew.forEach((c, i) => {
        c.clock = reduced ? 9 : c.clock + dt;
        const t = clamp(c.clock / HOP);
        const landing = Math.sin(Math.PI * clamp((c.clock - HOP) / 0.18));
        const lift = c.entering ? (1 - t * t) * 3.4 : 4 * t * (1 - t) * 0.62;
        const mix = c.entering ? 1 : t * t * (3 - 2 * t);
        const at = (key: "x" | "z" | "s" | "turn") => c.from[key] + (c.to[key] - c.from[key]) * mix;
        const scale = at("s");
        c.place.position.set(at("x"), GROUND - GROUND * scale, at("z"));
        c.place.scale.setScalar(scale);
        c.shadow.material.opacity = 0.66 * (1 - Math.min(0.85, lift * 0.45));

        const speaking = i === active;
        c.phase += dt * (speaking ? 2.8 : 2);
        const breath = Math.sin(c.phase);
        const { root, head, eyes, arms, ears, tail } = c.model;
        const air = Math.min(1, lift);
        const squash = landing * 0.09;
        setScale(c.body, squash);
        c.body.position.y = lift + GROUND * squash;
        // Listeners face the speaker; everyone still follows the visitor's pointer a little.
        root.rotation.y = at("turn") + pointer.x * 0.16;
        head.position.y = 0.363 + breath * 0.018;
        head.rotation.set(
          -0.1 + pointer.y * 0.18 - air * 0.1,
          pointer.x * 0.24,
          Math.sin(c.phase * 0.56) * (speaking ? 0.075 : 0.035),
        );
        tail.rotation.z = Math.sin(c.phase * 1.36) * 0.14 + air * 0.13;
        arms.forEach((arm, k) => {
          const side = k ? 1 : -1;
          // The speaker keeps one arm moving, as if explaining.
          const talk = speaking && k ? 0.42 + Math.sin(c.phase * 1.5) * 0.3 : 0;
          arm.rotation.z = side * (0.1 + Math.sin(c.phase + 0.56) * 0.08 + talk + air * 0.9);
          ears[k]!.rotation.z = -side * (0.04 + 0.039 * breath + 0.12 * (air + landing));
        });
        const blink = reduced ? 0 : Math.sin(Math.PI * clamp((time - c.nextBlink) / 0.17));
        if (time > c.nextBlink + 0.17) c.nextBlink = time + 2.6 + Math.random() * 2.6;
        for (const eye of eyes) eye.scale.y = 1 - blink * 0.926;

        // Only the speaker carries its floating charms.
        const show = speaking ? (c.entering ? 1 : t) : 1 - (c.entering ? 1 : t);
        c.charms.root.visible = show > 0.02;
        c.charms.root.scale.setScalar(Math.max(0.001, show));
        c.charms.items.forEach(({ pivot, charm, x, y }, k) => {
          const angle = c.phase * 0.6 + k * 1.65;
          pivot.position.set(
            x + Math.sin(angle) * 0.066,
            y + Math.cos(angle) * 0.093,
            Math.sin(angle) * 0.314,
          );
          charm.rotation.y = -0.432 + Math.sin(angle) * 0.424;
        });
      });
    };
  });
}
