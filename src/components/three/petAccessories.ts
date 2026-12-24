import { CylinderGeometry, MeshBasicMaterial, TorusGeometry, type Group } from "three";

import type { PetAccessory } from "@/lib/pet";
import { box, cord, finish, group, makeOval, mesh } from "./shapes";

export function dressPet(
  accessory: PetAccessory,
  head: Group,
  body: Group,
  owl: boolean,
  accent: string,
  oval: ReturnType<typeof makeOval>,
) {
  if (accessory === "none") return;
  const gold = finish(0xffb329, 0.3, 0.22);
  const ink = finish(0x392640, 0.42);

  if (accessory === "scarf") {
    const wool = finish(0xd62c17, 0.83);
    const hem = finish(0xffc75b, 0.68);
    const roll = mesh(body, new TorusGeometry(0.512, 0.119, 18, 64), wool, 0, -0.25, 0.055);
    roll.rotation.set(Math.PI / 2, 0, 0.06);
    roll.scale.set(1, 1, 1.12);
    const end = group(body, 0.305, -0.52, 0.505);
    end.rotation.set(-0.04, 0.27, 0.21);
    box(end, wool, [0, 0, 0], [0.227, 0.453, 0.104], 0.05);
    for (const y of [-0.143, -0.068]) {
      box(end, hem, [0, y, 0], [0.23, 0.042, 0.112], 0.02);
    }
    for (let i = -2; i <= 2; i++) {
      oval(end, wool, i * 0.042, -0.224, 0, 0.021, 0.06, 0.024);
    }
    oval(body, wool, 0.281, -0.301, 0.56, 0.158, 0.125, 0.129);
    return;
  }

  if (accessory === "glasses") {
    const frame = group(head, 0, 0.009, owl ? 0.793 : 0.722);
    const rim = new TorusGeometry(0.268, 0.032, 10, 48);
    for (const s of [-1, 1]) {
      mesh(frame, rim, ink, s * 0.321).rotation.y = s * 0.115;
      oval(frame, gold, s * 0.61, 0.05, -0.02, 0.042);
      cord(frame, ink, 0.026, [
        [s * 0.61, 0.05, -0.04],
        [s * 0.79, 0.082, -0.44],
        [s * 0.79, 0.065, -0.78],
      ]);
    }
    cord(frame, gold, 0.026, [
      [-0.06, 0.025, 0.03],
      [0, 0.058, 0.043],
      [0.06, 0.025, 0.03],
    ]);
    return;
  }

  if (accessory === "gradcap") {
    const cap = group(head, -0.045, 0.616, 0.04);
    cap.rotation.z = 0.092;
    mesh(cap, new CylinderGeometry(0.475, 0.496, 0.25, 48), ink);
    const board = box(cap, finish(0x473454), [0, 0.147, 0], [1.11, 0.096, 1.11], 0.036);
    board.rotation.y = 0.68;
    oval(cap, gold, 0, 0.201, 0, 0.078, 0.051, 0.078);
    cord(cap, gold, 0.022, [
      [0, 0.22, 0],
      [0.446, 0.216, 0.32],
      [0.62, 0.18, 0.36],
      [0.706, -0.04, 0.4],
    ]);
    oval(cap, gold, 0.707, -0.05, 0.4, 0.051);
    mesh(cap, new CylinderGeometry(0.033, 0.074, 0.172, 16), gold, 0.715, -0.156, 0.405);
    return;
  }

  if (accessory === "crown") {
    const crown = group(head, -0.04, 0.664, 0.075);
    crown.rotation.z = 0.095;
    mesh(crown, new CylinderGeometry(0.365, 0.295, 0.164, 40), gold);
    mesh(crown, new TorusGeometry(0.298, 0.029, 10, 40), gold, 0, -0.065, 0).rotation.x =
      Math.PI / 2;
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI) / 3;
      const spike = group(crown, 0.277 * Math.sin(angle), 0.143, 0.277 * Math.cos(angle));
      spike.rotation.set(0.27 * Math.cos(angle), angle, -0.27 * Math.sin(angle));
      mesh(spike, new CylinderGeometry(0.019, 0.15, 0.219, 12), gold);
      oval(spike, gold, 0, 0.119, 0, 0.047);
    }
    oval(crown, finish(0xde144b, 0.17), 0, 0.014, 0.373, 0.064, 0.074, 0.046);
    return;
  }

  const cups = finish(accent, 0.31);
  const shine = new MeshBasicMaterial({ color: 0xffefb0 });
  const band = new TorusGeometry(0.825, 0.059, 12, 48, Math.PI);
  mesh(head, band, ink, 0, -0.023, -0.035);
  for (const s of [-1, 1]) {
    const speaker = group(head, s * 0.824, -0.019, 0.057);
    speaker.rotation.y = -s * 0.28;
    oval(speaker, ink, -s * 0.033, 0, 0, 0.138, 0.289, 0.285);
    oval(speaker, gold, s * 0.063, 0, 0, 0.114, 0.258, 0.259);
    oval(speaker, cups, s * 0.107, 0, 0, 0.113, 0.228, 0.225);
    oval(speaker, shine, s * 0.212, 0, 0, 0.018, 0.095, 0.095);
  }
}
