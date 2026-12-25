import { CylinderGeometry, MeshBasicMaterial, Shape, TorusGeometry, type Object3D } from "three";

import type { PetAura, PetConfig } from "@/lib/pet";
import { makePet } from "./petModel";
import { box, falloff, finish, group, makeOval, mesh, mold } from "./shapes";
import { disposeModel, mountStage, type StageOptions } from "./stage";

export interface PetState {
  pet: PetConfig;
  mood: "idle" | "happy" | "excited";
  hop: { current: boolean };
}

function makeStand(scene: Object3D) {
  const stand = group(scene, 0, -1.046);
  const gold = finish(0xffa33a, 0.33, 0.16);
  const porcelain = finish(0xffedd4, 0.54);
  mesh(stand, new CylinderGeometry(0.986, 0.922, 0.113, 80), gold, 0, -0.084);
  mesh(stand, new CylinderGeometry(0.963, 0.972, 0.08, 80), porcelain, 0, -0.041);
  mesh(stand, new TorusGeometry(0.954, 0.036, 10, 80), porcelain, 0, -0.033).rotation.x =
    Math.PI / 2;
  mesh(stand, new TorusGeometry(0.872, 0.012, 8, 80), gold).rotation.x = Math.PI / 2;
  const base = falloff(stand, 0x8c4014, 0.36, [0, -0.148, 0], 1.469, 1.086);
  base.rotation.x = -Math.PI / 2;
  const shadow = falloff(stand, 0x722905, 0.65, [0, 0.006, 0.113], 0.872, 0.701);
  shadow.rotation.x = -Math.PI / 2;
  return shadow;
}

export function makeCharms(scene: Object3D, aura: PetAura) {
  const root = group(scene);
  const oval = makeOval();
  const positions = [
    [-1.14, 0.674],
    [1.16, 0.333],
    [-1.24, -0.314],
    [0.968, 0.99],
  ] as const;
  const stars = new Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i / 5) * Math.PI;
    const r = i % 2 ? 0.068 : 0.134;
    const x = Math.sin(a) * r;
    const y = Math.cos(a) * r;
    if (!i) stars.moveTo(x, y);
    else stars.lineTo(x, y);
  }
  stars.closePath();
  const flame = new Shape();
  flame.moveTo(0, -0.149);
  flame.bezierCurveTo(-0.183, -0.135, -0.082, 0.132, -0.043, 0.17);
  flame.bezierCurveTo(-0.05, 0.027, 0.074, 0.087, 0.062, -0.02);
  flame.lineTo(0.106, 0.054);
  flame.quadraticCurveTo(0.176, -0.094, 0, -0.149);
  const paper = finish(0xfff4cf);
  const gold = finish(0xffb20d, 0.31, 0.09);
  gold.emissive.setHex(0x853200);
  const glow = new MeshBasicMaterial({ color: 0xe7ffad });
  const items = positions.map(([x, y], i) => {
    // Keep the arc on the outside of the silhouette, even when the pet turns.
    const pivot = group(root, x, y, -0.15);
    const charm = group(pivot);
    charm.rotation.z = i % 2 ? 0.362 : -0.45;
    const size = [1, 0.904, 0.626, 0.538][i]!;
    charm.scale.setScalar(size);
    if (aura === "books") {
      const cover = finish(i % 2 ? 0x347be9 : 0xf75322, 0.44);
      box(charm, cover, [0, 0, 0], [0.218, 0.271, 0.112], 0.022);
      box(charm, paper, [0.023, -0.002, 0], [0.189, 0.251, 0.073], 0.01);
      box(charm, paper, [0.008, 0.047, 0.056], [0.111, 0.041, 0.008], 0.004);
      charm.rotation.x = -0.38;
    } else if (aura === "stars") {
      mesh(charm, mold(stars, 0.028, 0.012), gold);
    } else if (aura === "flames") {
      mesh(charm, mold(flame, 0.02, 0.01), finish(0xff5817));
      oval(charm, gold, 0, -0.065, 0.024, 0.049, 0.076, 0.022);
    } else {
      falloff(charm, 0x12db9d, 0.81, [0, 0, 0], 0.236, 0.236);
      oval(charm, finish(0x0bcf91, 0.32), 0, 0, 0, 0.092);
      oval(charm, glow, 0, 0.009, 0.057, 0.063);
    }
    return { pivot, charm, x, y };
  });
  return { root, items };
}

export function makeGardenShadow(scene: Object3D) {
  // Soft contact shadow on the meadow, with the light coming from the upper left.
  const cast = falloff(scene, 0x302921, 0.47, [0.19, -1.046, -0.08], 1.34, 0.98);
  cast.rotation.x = -Math.PI / 2;
  const contact = falloff(scene, 0x231519, 0.7, [0, -1.045, 0.11], 0.88, 0.64);
  contact.rotation.x = -Math.PI / 2;
  return contact;
}

export function mountGarden(options: StageOptions<PetState>) {
  return mount(options, true);
}

export function mount(options: StageOptions<PetState>, garden = false) {
  return mountStage(options, { width: 3.02, height: 2.936, elevation: 1.465 }, (world) => {
    const scene = group(world);
    const shadow = garden ? makeGardenShadow(scene) : makeStand(scene);
    let fromX = 0;
    let toX = 0;
    let current = options.stateRef.current.pet;
    let model = makePet(current);
    let charms = makeCharms(scene, current.aura);
    scene.add(model.root);
    let jump = 1;
    let nextBlink = 2.8;
    let phase = 0;

    return ({ dt, time, pointer, reduced }, { pet, mood, hop }) => {
      if (
        pet.species !== current.species ||
        pet.color !== current.color ||
        pet.accessory !== current.accessory
      ) {
        scene.remove(model.root);
        disposeModel(model.root);
        model = makePet(pet);
        scene.add(model.root);
      }
      if (pet.aura !== current.aura) {
        scene.remove(charms.root);
        disposeModel(charms.root);
        charms = makeCharms(scene, pet.aura);
      }
      current = pet;

      if (hop.current) {
        if (!reduced && jump >= 0.58) {
          jump = 0;
          if (garden) {
            // Keep the feet, shadow and charms together on a short hop across the grass.
            fromX = toX;
            toX = fromX > 0 ? -0.24 : 0.24;
          }
        }
        hop.current = false;
      }
      jump = reduced ? 1 : jump + dt;
      // Crouch, fly along a parabola, then cushion the landing at foot level.
      const flight = Math.min(1, Math.max(0, (jump - 0.09) / 0.376));
      const lift = 4 * flight * (1 - flight);
      scene.position.x = fromX + (toX - fromX) * flight;
      const crouch = Math.sin(Math.PI * Math.min(jump / 0.09, 1));
      const landing = Math.sin(Math.PI * Math.min(1, Math.max(0, (jump - 0.466) / 0.14)));
      const squash = 0.068 * crouch + 0.059 * landing;
      phase += dt * (mood === "excited" ? 3.68 : mood === "happy" ? 2.77 : 2.05);
      const breath = Math.sin(phase);
      const { root, head, eyes, arms, ears, tail } = model;
      // Leave headroom for tall ears, crowns and caps at the top of a jump.
      root.scale
        .set(1 + squash * 0.4, 1 - squash, 1 + squash * 0.4)
        .multiplyScalar(1 - lift * 0.064);
      root.position.y = 0.171 * lift - squash * 1.042;
      root.rotation.y = -0.111 + pointer.x * 0.138 + (garden ? Math.sign(toX) * 0.29 : 0.19) * lift;
      head.position.y = 0.363 + breath * 0.018;
      head.rotation.set(
        -0.126 + pointer.y * 0.174 - lift * 0.11,
        pointer.x * 0.208,
        0.044 + Math.sin(phase * 0.56) * 0.041 + lift * 0.092,
      );
      shadow.material.opacity = 0.66 - lift * 0.37;
      tail.rotation.z = Math.sin(phase * 1.36) * 0.123 + lift * 0.13;
      arms.forEach((arm, i) => {
        const side = i ? 1 : -1;
        arm.rotation.z = side * (0.104 + Math.sin(phase + 0.56) * 0.081 + 0.914 * lift);
        ears[i]!.rotation.z = -side * (0.04 + 0.039 * breath + 0.108 * (lift + landing));
      });
      const blink = reduced
        ? 0
        : Math.sin(Math.PI * Math.min(1, Math.max(0, (time - nextBlink) / 0.171)));
      if (time > nextBlink + 0.171) nextBlink = time + 3.25 + Math.random() * 2.05;
      for (const eye of eyes) eye.scale.y = 1 - blink * 0.926;
      charms.items.forEach(({ pivot, charm, x, y }, i) => {
        const angle = phase * 0.723 + i * 1.65;
        pivot.position.x = x + Math.sin(angle) * 0.066;
        pivot.position.y = y + Math.cos(angle) * 0.093 + lift * 0.11;
        pivot.position.z = Math.sin(angle) * 0.314;
        charm.rotation.y = -0.432 + Math.sin(angle) * 0.424;
      });
    };
  });
}
