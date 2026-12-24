import { Color, Group, MeshBasicMaterial, Shape, SphereGeometry } from "three";

import { PET_COLOR_MAP, type PetConfig } from "@/lib/pet";
import { dressPet } from "./petAccessories";
import { cord, finish, group, makeOval, mesh, mold, shade } from "./shapes";

// Sculpt a rounded base into a soft point. The bend follows the length of the ear/horn.
function tuft(bend: number) {
  const geo = new SphereGeometry(1, 24, 18);
  const pos = geo.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const t = (pos.getY(i) + 1) / 2;
    const taper = 1.44 - t * 1.28;
    pos.setX(i, pos.getX(i) * taper + bend * t * t);
    pos.setZ(i, pos.getZ(i) * taper);
  }
  geo.computeVertexNormals();
  return geo;
}

export function makePet(pet: PetConfig) {
  const { species, color, accessory } = pet;
  const owl = species === "owl";
  const fox = species === "fox";
  const cat = species === "cat";
  const dragon = species === "dragon";
  const palette = PET_COLOR_MAP[color];
  const main = finish(
    new Color(palette.primary).lerp(new Color(palette.secondary), color === "cream" ? 0.42 : 0.02),
    0.68,
  );
  const contrast = finish(palette.secondary, 0.66);
  const cream = finish(palette.belly, 0.78);
  const peach = finish(0xff8983, 0.76);
  const honey = finish(0xff9118, 0.44);
  const dark = finish(0x291621, 0.6);
  const iris = finish(0x965634, 0.4);
  const pupil = finish(0x2f2533, 0.26);
  const glint = new MeshBasicMaterial({ color: 0xfffdfa });
  const oval = makeOval();

  const root = new Group();
  const body = group(root);
  const head = group(root, 0, 0.363, 0.054);
  const tail = group(body, 0.34, -0.756, -0.265);
  const eyes: Group[] = [];
  const arms: Group[] = [];
  const ears: Group[] = [];

  const torso = oval(body, main, 0, -0.474, 0, 0.556, 0.56, 0.485);
  const belly = oval(body, cream, 0, -0.539, 0.285, 0.408, 0.438, 0.244);
  const face = oval(head, main, 0, 0, 0, 0.816, 0.682, 0.668);
  const underChin = (_x: number, y: number) => Math.min(0.64, Math.max(0, y + 0.05) * 0.88);
  shade(torso, underChin);
  shade(belly, underChin);
  shade(face, (x, y, z) => {
    const d = (Math.abs(x) - 0.39) ** 2 + (y + 0.017) ** 2;
    const eyeShadow = z > 0 ? Math.max(0, 1 - d / (owl ? 0.46 : 0.122)) * 0.55 : 0;
    const capShadow = accessory === "gradcap" ? Math.max(0, y - 0.47) : 0;
    return eyeShadow + capShadow;
  });

  if (fox) {
    oval(tail, main, 0.332, 0.132, 0, 0.373, 0.202, 0.194).rotation.z = 0.57;
    mesh(tail, tuft(-0.24), cream, 0.587, 0.372, 0).scale.set(0.17, 0.25, 0.158);
  } else if (cat || dragon) {
    cord(tail, main, 0.092, [
      [0, 0, 0],
      [0.36, -0.015, -0.026],
      [0.62, 0.2, 0],
      [0.596, 0.427, 0],
    ]);
    oval(tail, cat ? contrast : honey, 0.589, 0.439, 0, 0.104, 0.147, 0.104).rotation.z = 0.25;
  }

  for (const side of [-1, 1]) {
    const foot = group(body, side * 0.268, -0.92, 0.249);
    foot.rotation.y = side * 0.15;
    if (owl) {
      for (let i = -1; i <= 1; i++) {
        oval(foot, honey, i * 0.1, -0.015, 0.034, 0.076, 0.103, 0.204 - Math.abs(i) * 0.044);
      }
    } else {
      oval(foot, cream, 0, 0, 0, 0.195, 0.124, 0.216);
    }
    const arm = group(body, side * 0.473, -0.306, 0.096);
    arms.push(arm);
    shade(oval(arm, owl ? contrast : main, 0, -0.184, 0.032, 0.139, 0.3, 0.196), underChin);
    if (!owl) oval(arm, fox ? contrast : cream, 0, -0.357, 0.078, 0.121, 0.134, 0.149);

    const ear = group(head, side * (dragon ? 0.485 : 0.493), dragon ? 0.5 : 0.434, -0.029);
    ears.push(ear);
    const earHeight = fox ? 0.397 : cat ? 0.339 : 0.306;
    const earWidth = dragon ? 0.15 : owl ? 0.236 : 0.271;
    const earGeo = tuft(side * (dragon ? 1.18 : 0.78));
    const outer = mesh(ear, earGeo, dragon ? honey : owl ? contrast : main);
    outer.scale.set(earWidth, earHeight, 0.192);
    if (fox || cat) {
      const inside = mesh(ear, earGeo, fox ? cream : peach, side * 0.031, 0.035, 0.093);
      inside.scale.set(0.158, earHeight * 0.721, 0.13);
    }
    if (accessory === "gradcap") ear.scale.setScalar(0.72);

    if (owl) {
      const mask = oval(head, cream, side * 0.294, -0.014, 0.487, 0.397, 0.415, 0.261);
      mask.rotation.z = -side * 0.15;
      shade(mask, (x, y, z) => (z > 0 ? Math.max(0, 0.79 - (x * x + y * y) * 1.6) : 0));
      oval(head, peach, side * 0.499, -0.175, 0.682, 0.104, 0.054, 0.036).rotation.y = side * 0.27;
      if (accessory !== "gradcap") {
        oval(head, contrast, side * 0.118, 0.465, 0.489, 0.04, 0.083, 0.032).rotation.z =
          -side * 0.45;
      }
    } else {
      if (fox) {
        oval(head, cream, side * 0.249, -0.219, 0.485, 0.387, 0.225, 0.197).rotation.z =
          side * 0.343;
      }
      oval(head, peach, side * 0.47, -0.14, 0.546, 0.109, 0.053, 0.042).rotation.y = side * 0.46;
      oval(head, contrast, side * 0.326, 0.251, 0.574, 0.082, 0.036, 0.034).rotation.z =
        -side * 0.083;
    }

    // Layer the iris, pupil and two softbox reflections so they blink together.
    const eye = group(head, side * 0.314, 0.027, owl ? 0.742 : fox ? 0.651 : 0.613);
    eyes.push(eye);
    const r = owl ? 0.202 : 0.15;
    oval(eye, dark, 0, 0, 0, r, r * 1.085, r * 0.551);
    oval(eye, iris, 0, -r * 0.079, r * 0.243, r * 0.905, r * 0.934, r * 0.413);
    oval(eye, pupil, 0, r * 0.07, r * 0.345, r * 0.83, r * 0.914, r * 0.48);
    oval(eye, glint, -r * 0.29, r * 0.456, r * 0.765, r * 0.244);
    oval(eye, glint, r * 0.386, -r * 0.24, r * 0.768, r * 0.108);

    if (cat) {
      for (const y of [-0.14, -0.226]) {
        cord(head, contrast, 0.016, [
          [side * 0.518, y, 0.546],
          [side * 0.669, y - 0.012, 0.492],
          [side * 0.774, y * 1.39, 0.43],
        ]);
      }
    }
    if (dragon) {
      const membrane = new Shape();
      membrane.moveTo(0, 0);
      membrane.quadraticCurveTo(0.39, 0.52, 0.626, 0.44);
      membrane.quadraticCurveTo(0.498, 0.354, 0.619, 0.17);
      membrane.quadraticCurveTo(0.411, 0.183, 0.431, -0.027);
      membrane.quadraticCurveTo(0.247, 0.059, 0.16, -0.139);
      membrane.closePath();
      const wing = mesh(arm, mold(membrane, 0.044, 0.028), contrast, 0, -0.083, -0.342);
      wing.scale.x = side;
      cord(wing, main, 0.025, [
        [0.162, 0.169, 0.04],
        [0.341, 0.272, 0.054],
        [0.436, -0.003, 0.046],
      ]);
    }
  }

  if (owl) {
    const beak = mesh(head, tuft(0), honey, 0, -0.113, 0.78);
    beak.scale.set(0.111, 0.129, 0.113);
    beak.rotation.x = Math.PI - 0.42;
    for (const x of [-0.154, 0, 0.154]) {
      oval(body, main, x, x === 0 ? -0.687 : -0.567, x === 0 ? 0.509 : 0.508, 0.055, 0.04, 0.022);
    }
  } else if (dragon) {
    oval(head, cream, 0, -0.163, 0.603, 0.32, 0.193, 0.202);
    for (const s of [-1, 1]) oval(head, contrast, s * 0.125, -0.102, 0.786, 0.032, 0.042, 0.018);
    cord(head, dark, 0.013, [
      [-0.088, -0.191, 0.794],
      [0, -0.227, 0.799],
      [0.088, -0.191, 0.794],
    ]);
    for (const z of [0.105, -0.154, -0.369]) {
      oval(head, honey, 0, z < -0.2 ? 0.548 : 0.651, z, 0.086, 0.128, 0.163);
    }
  } else {
    if (fox) oval(head, cream, 0, -0.251, 0.519, 0.32, 0.201, 0.165);
    for (const s of [-1, 1]) {
      oval(head, cream, s * 0.102, -0.148, 0.631, 0.159, 0.124, 0.102);
      cord(head, dark, 0.014, [
        [0, -0.124, 0.739],
        [s * 0.065, -0.179, 0.737],
        [s * 0.131, -0.147, 0.735],
      ]);
    }
    oval(head, fox ? dark : finish(0xb34350), 0, -0.084, 0.741, 0.082, 0.059, 0.058);
  }

  dressPet(accessory, head, body, owl, palette.primary, oval);
  return { root, body, head, arms, ears, eyes, tail };
}
