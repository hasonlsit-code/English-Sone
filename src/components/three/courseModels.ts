import {
  CapsuleGeometry,
  ConeGeometry,
  CylinderGeometry,
  Group,
  LatheGeometry,
  Shape,
  TorusGeometry,
  Vector2,
  type Object3D,
} from "three";

import { box, cord, falloff, finish, group, makeOval, mesh, mold } from "./shapes";

/* One small landmark per course. Each stands on y = 0 and fits a 1.4 unit cube. */

type Builder = (root: Object3D) => void;

const CREAM = 0xfff3df;
const ORANGE = 0xf26a21;
const SUN = 0xffbf2e;
const BARK = 0x5a3220;
const SKY = 0x46a6de;
const LEAF = 0x5fae3a;
const CORAL = 0xef5548;

const tube = (r1: number, r2: number, h: number, seg = 40) => new CylinderGeometry(r1, r2, h, seg);

function bubble(root: Object3D, color: number, x: number, y: number, z: number, flip: 1 | -1) {
  const node = group(root, x, y, z);
  const w = 0.42;
  const h = 0.3;
  const r = 0.17;
  const s = new Shape();
  s.moveTo(-w + r, h);
  s.lineTo(w - r, h);
  s.quadraticCurveTo(w, h, w, h - r);
  s.lineTo(w, -h + r);
  s.quadraticCurveTo(w, -h, w - r, -h);
  s.lineTo(0.02, -h);
  s.lineTo(-0.24, -h - 0.22);
  s.lineTo(-0.2, -h);
  s.lineTo(-w + r, -h);
  s.quadraticCurveTo(-w, -h, -w, -h + r);
  s.lineTo(-w, h - r);
  s.quadraticCurveTo(-w, h, -w + r, h);
  const shell = mesh(node, mold(s, 0.12, 0.045), finish(color, 0.4));
  shell.rotation.y = flip === 1 ? 0 : Math.PI;
  return node;
}

const MODELS: Record<string, Builder> = {
  core(root) {
    const oval = makeOval();
    const back = bubble(root, ORANGE, 0.2, 0.98, -0.2, -1);
    for (const x of [-0.19, 0, 0.19]) oval(back, finish(CREAM), x, 0, 0.11, 0.062);
    const front = bubble(root, CREAM, -0.2, 0.55, 0.2, 1);
    box(front, finish(BARK), [0, 0.08, 0.115], [0.48, 0.065, 0.03], 0.014);
    box(front, finish(SUN), [-0.08, -0.08, 0.115], [0.32, 0.065, 0.03], 0.014);
  },
  pronunciation(root) {
    const oval = makeOval();
    const metal = finish(0xffd9a8, 0.28, 0.35);
    mesh(root, tube(0.33, 0.38, 0.09), finish(BARK, 0.4), 0, 0.045);
    mesh(root, tube(0.035, 0.035, 0.4, 16), metal, 0, 0.26);
    const arc = mesh(root, new TorusGeometry(0.34, 0.035, 12, 40, Math.PI), metal, 0, 0.78);
    arc.rotation.z = Math.PI;
    mesh(root, new CapsuleGeometry(0.24, 0.36, 10, 32), finish(CORAL, 0.36), 0, 0.92);
    for (const y of [0.8, 0.9, 1, 1.1]) {
      const rib = mesh(root, new TorusGeometry(0.243, 0.014, 8, 40), metal, 0, y);
      rib.rotation.x = Math.PI / 2;
    }
    oval(root, finish(CREAM), -0.09, 1.2, 0.16, 0.05);
    for (const s of [-1, 1]) {
      for (const [r, y] of [
        [0.16, 0.95],
        [0.29, 0.95],
      ] as const) {
        const wave = mesh(
          root,
          new TorusGeometry(r, 0.028, 8, 24, 1.5),
          finish(SUN, 0.4),
          s * 0.38,
          y,
        );
        wave.rotation.z = s === 1 ? -0.75 : Math.PI - 0.75;
      }
    }
  },
  ielts(root) {
    const oval = makeOval();
    const paper = finish(CREAM, 0.7);
    const book = (color: number, y: number, turn: number, w: number) => {
      const node = group(root, 0, y, 0);
      node.rotation.y = turn;
      box(node, finish(color, 0.45), [0, 0, 0], [w, 0.2, 0.68], 0.035);
      box(node, paper, [0.03, 0, 0.015], [w - 0.02, 0.13, 0.69], 0.01);
    };
    book(SKY, 0.1, 0.18, 1.02);
    book(CORAL, 0.31, -0.14, 0.92);
    book(SUN, 0.52, 0.1, 0.84);
    const cap = group(root, 0, 0.72, 0);
    cap.rotation.set(0.12, 0.5, -0.08);
    const cloth = finish(0x3b2a3f, 0.55);
    mesh(cap, tube(0.27, 0.3, 0.2), cloth, 0, 0.02);
    box(cap, cloth, [0, 0.15, 0], [0.86, 0.06, 0.86], 0.02);
    oval(cap, finish(SUN), 0, 0.19, 0, 0.05, 0.03);
    cord(cap, finish(SUN), 0.018, [
      [0, 0.195, 0],
      [0.24, 0.2, 0.2],
      [0.43, 0.13, 0.4],
      [0.44, -0.08, 0.42],
    ]);
    mesh(cap, new ConeGeometry(0.055, 0.15, 16), finish(SUN), 0.44, -0.14, 0.42);
  },
  travel(root) {
    const oval = makeOval();
    const white = finish(0xfffaf1, 0.35);
    // Suitcase waiting on the grass
    const bag = group(root, 0.32, 0.36, 0.22);
    bag.rotation.y = -0.35;
    box(bag, finish(SUN, 0.45), [0, 0, 0], [0.52, 0.6, 0.27], 0.07);
    for (const x of [-0.14, 0.14]) box(bag, finish(BARK), [x, 0, 0], [0.05, 0.61, 0.285], 0.012);
    const handle = mesh(bag, new TorusGeometry(0.1, 0.025, 8, 24, Math.PI), finish(BARK), 0, 0.29);
    handle.scale.y = 1.3;
    // Little plane climbing over it
    const plane = group(root, -0.08, 1.05, -0.08);
    plane.rotation.set(0.24, -0.5, 0.26);
    oval(plane, white, 0, 0, 0, 0.6, 0.18, 0.18);
    oval(plane, finish(SKY, 0.25), 0.4, 0.07, 0, 0.14, 0.1, 0.13);
    const wing = new Shape();
    wing.moveTo(-0.16, 0);
    wing.lineTo(0.16, 0);
    wing.lineTo(-0.06, 0.66);
    wing.lineTo(-0.22, 0.66);
    wing.closePath();
    for (const s of [-1, 1]) {
      const w = mesh(plane, mold(wing, 0.03, 0.022), finish(ORANGE, 0.4), 0, -0.03, s * 0.08);
      w.rotation.x = (s * Math.PI) / 2;
      const t = mesh(plane, mold(wing, 0.03, 0.022), finish(ORANGE, 0.4), -0.46, 0.05, s * 0.05);
      t.scale.setScalar(0.42);
      t.rotation.x = (s * Math.PI) / 2;
    }
    const fin = mesh(plane, mold(wing, 0.03, 0.022), finish(ORANGE, 0.4), -0.46, 0.08, 0);
    fin.scale.setScalar(0.5);
  },
  banking(root) {
    const oval = makeOval();
    const gold = finish(SUN, 0.28, 0.2);
    const edge = finish(0xe89a14, 0.32, 0.2);
    const stack = (x: number, z: number, n: number) => {
      for (let i = 0; i < n; i++) {
        const wobble = Math.sin(i * 2.4 + x * 9) * 0.02;
        mesh(root, tube(0.24, 0.24, 0.085), i % 2 ? edge : gold, x + wobble, 0.05 + i * 0.095, z);
      }
    };
    stack(-0.46, 0.2, 3);
    stack(0.52, 0.14, 6);
    // Piggy bank
    const pig = group(root, 0, 0.55, -0.12);
    pig.rotation.y = -0.4;
    const pink = finish(0xff9d8c, 0.45);
    oval(pig, pink, 0, 0, 0, 0.44, 0.36, 0.36);
    mesh(pig, tube(0.13, 0.14, 0.12), pink, 0.42, 0.02, 0).rotation.z = Math.PI / 2;
    for (const z of [-0.05, 0.05]) oval(pig, finish(BARK), 0.485, 0.02, z, 0.012, 0.032, 0.022);
    for (const z of [-0.14, 0.14]) {
      oval(pig, finish(BARK), 0.33, 0.14, z, 0.034);
      mesh(pig, new ConeGeometry(0.09, 0.17, 16), pink, 0.16, 0.37, z * 1.2).rotation.x = z * 2;
      for (const x of [-0.2, 0.2]) mesh(pig, tube(0.085, 0.075, 0.24, 20), pink, x, -0.36, z);
    }
    box(pig, finish(BARK), [-0.04, 0.352, 0], [0.2, 0.02, 0.05], 0.008);
    const coin = mesh(root, tube(0.17, 0.17, 0.05), gold, -0.02, 1.12, -0.12);
    coin.rotation.set(Math.PI / 2, 0, 0.3);
  },
  tech(root) {
    const shell = finish(0xe9e2da, 0.32, 0.15);
    box(root, shell, [0, 0.05, 0.16], [1.16, 0.08, 0.76], 0.035);
    box(root, finish(0x7a6a60, 0.6), [0, 0.092, 0.08], [0.98, 0.012, 0.4], 0.005);
    box(root, finish(0xc9bcb0), [0, 0.092, 0.42], [0.3, 0.012, 0.16], 0.005);
    const lid = group(root, 0, 0.1, -0.22);
    lid.rotation.x = -0.24;
    box(lid, shell, [0, 0.4, 0], [1.16, 0.78, 0.06], 0.03);
    box(lid, finish(0x35231c, 0.5), [0, 0.41, 0.028], [1.04, 0.66, 0.02], 0.01);
    const line = (x: number, y: number, w: number, color: number) => {
      const mat = finish(color, 0.5);
      mat.emissive.setHex(color);
      mat.emissiveIntensity = 0.35;
      box(lid, mat, [x + w / 2 - 0.42, y, 0.044], [w, 0.05, 0.012], 0.005);
    };
    line(0, 0.62, 0.3, SUN);
    line(0.1, 0.51, 0.52, 0x7cd0ff);
    line(0.1, 0.4, 0.36, 0x9be06d);
    line(0.1, 0.29, 0.46, 0xff9a5c);
    line(0, 0.18, 0.2, SUN);
  },
  office(root) {
    const leather = finish(0xa9542a, 0.5);
    const gold = finish(SUN, 0.3, 0.25);
    box(root, leather, [0, 0.4, 0], [1.08, 0.72, 0.36], 0.09);
    box(root, finish(0x8a3f1c, 0.5), [0, 0.52, 0.02], [1.1, 0.06, 0.37], 0.02);
    box(root, gold, [0, 0.5, 0.2], [0.17, 0.17, 0.05], 0.025);
    const handle = mesh(root, new TorusGeometry(0.19, 0.04, 10, 32, Math.PI), leather, 0, 0.77);
    handle.scale.y = 0.9;
    const mug = group(root, 0.5, 0, 0.42);
    mesh(mug, tube(0.15, 0.13, 0.28), finish(CREAM, 0.4), 0, 0.14);
    mesh(mug, tube(0.125, 0.125, 0.01), finish(BARK), 0, 0.282);
    mesh(mug, new TorusGeometry(0.08, 0.025, 8, 24), finish(CREAM, 0.4), 0.17, 0.15);
    const tie = new Shape();
    tie.moveTo(-0.06, 0);
    tie.lineTo(0.06, 0);
    tie.lineTo(0.1, -0.34);
    tie.lineTo(0, -0.44);
    tie.lineTo(-0.1, -0.34);
    tie.closePath();
    const sheet = group(root, -0.28, 0.92, -0.06);
    sheet.rotation.z = 0.12;
    box(sheet, finish(CREAM), [0, 0, 0], [0.42, 0.5, 0.03], 0.01);
    for (const y of [0.14, 0.06]) box(sheet, finish(SKY), [0, y, 0.018], [0.28, 0.03, 0.01], 0.004);
  },
  health(root) {
    const red = finish(CORAL, 0.4);
    const kit = group(root, 0, 0.36, 0);
    box(kit, finish(0xfffaf1, 0.42), [0, 0, 0], [1.02, 0.7, 0.42], 0.1);
    box(kit, red, [0, 0.02, 0.215], [0.13, 0.4, 0.04], 0.02);
    box(kit, red, [0, 0.02, 0.215], [0.4, 0.13, 0.04], 0.02);
    const handle = mesh(kit, new TorusGeometry(0.17, 0.04, 10, 32, Math.PI), red, 0, 0.35);
    handle.scale.y = 0.85;
    const s = new Shape();
    s.moveTo(0, -0.24);
    s.bezierCurveTo(-0.4, 0.02, -0.26, 0.3, -0.1, 0.24);
    s.quadraticCurveTo(-0.02, 0.21, 0, 0.13);
    s.quadraticCurveTo(0.02, 0.21, 0.1, 0.24);
    s.bezierCurveTo(0.26, 0.3, 0.4, 0.02, 0, -0.24);
    const heart = mesh(root, mold(s, 0.09, 0.05), red, 0.36, 1.14, 0.04);
    heart.rotation.set(0, -0.3, -0.14);
  },
  sales(root) {
    const bag = (color: number, x: number, z: number, s: number, turn: number) => {
      const node = group(root, x, 0, z);
      node.scale.setScalar(s);
      node.rotation.y = turn;
      box(node, finish(color, 0.5), [0, 0.42, 0], [0.72, 0.84, 0.36], 0.03);
      box(node, finish(CREAM), [0, 0.4, 0.182], [0.34, 0.3, 0.015], 0.006);
      for (const side of [-1, 1]) {
        const h = mesh(
          node,
          new TorusGeometry(0.16, 0.025, 8, 28, Math.PI),
          finish(BARK),
          0,
          0.83,
          side * 0.12,
        );
        h.scale.y = 1.4;
      }
    };
    bag(SUN, 0.3, -0.18, 0.96, -0.3);
    bag(CORAL, -0.24, 0.2, 0.8, 0.24);
  },
  fnb(root) {
    const oval = makeOval();
    const china = finish(0xfffaf1, 0.32);
    mesh(root, tube(0.56, 0.36, 0.07), china, 0, 0.05);
    const profile = [
      [0.02, 0],
      [0.22, 0],
      [0.32, 0.1],
      [0.4, 0.34],
      [0.42, 0.52],
      [0.38, 0.52],
      [0.35, 0.34],
      [0.02, 0.2],
    ].map(([x, y]) => new Vector2(x, y));
    mesh(root, new LatheGeometry(profile, 48), china, -0.04, 0.09);
    mesh(root, tube(0.375, 0.36, 0.02), finish(0x7a4322, 0.35), -0.04, 0.55);
    oval(root, finish(CREAM), -0.04, 0.562, 0.02, 0.17, 0.01, 0.14);
    mesh(root, new TorusGeometry(0.14, 0.04, 10, 28), china, 0.44, 0.37);
    const band = mesh(root, new TorusGeometry(0.385, 0.02, 8, 48), finish(ORANGE), -0.04, 0.39);
    band.rotation.x = Math.PI / 2;
    // Croissant on the saucer edge and steam above the cup
    for (let i = -2; i <= 2; i++) {
      const a = i * 0.42;
      oval(
        root,
        finish(0xe39a3e, 0.55),
        0.34 + Math.sin(a) * 0.24,
        0.17,
        0.5 - Math.cos(a) * 0.1,
        0.1 - Math.abs(i) * 0.018,
        0.1 - Math.abs(i) * 0.02,
        0.1 - Math.abs(i) * 0.014,
      );
    }
    const steam = finish(0xffffff, 0.9);
    steam.transparent = true;
    steam.opacity = 0.75;
    for (const [x, y] of [
      [-0.16, 0.74],
      [0.08, 0.8],
    ] as const) {
      cord(root, steam, 0.026, [
        [x, y, 0],
        [x + 0.06, y + 0.11, 0],
        [x - 0.03, y + 0.22, 0],
        [x + 0.03, y + 0.34, 0],
      ]);
    }
  },
};

export const hasCourseModel = (id: string) => id in MODELS;

/** A floating piece of the garden with one course's landmark on it. */
export function makeIsland(id: string, seed: number) {
  const root = new Group();
  const oval = makeOval();
  const grass = finish(0x93cc3f, 0.8);
  const turf = finish(0x6faa2c, 0.85);
  const soil = finish(0xb9774a, 0.9);
  const rock = finish(0x9a6040, 0.95);

  mesh(root, tube(1.02, 1.05, 0.12, 56), grass, 0, -0.06);
  const rim = mesh(root, new TorusGeometry(1.03, 0.07, 12, 56), turf, 0, -0.08);
  rim.rotation.x = Math.PI / 2;
  mesh(root, tube(1.0, 0.72, 0.3, 11), soil, 0, -0.27);
  mesh(root, tube(0.72, 0.3, 0.34, 9), rock, 0.03, -0.58);
  mesh(root, new ConeGeometry(0.3, 0.3, 7), rock, 0.05, -0.89).rotation.x = Math.PI;
  oval(root, rock, -0.62, -0.42, 0.42, 0.17, 0.13, 0.15);

  const shade = falloff(root, 0x2d4210, 0.5, [0, 0.008, 0.05], 0.86, 0.7);
  shade.rotation.x = -Math.PI / 2;

  // Trees and flowers sit around the edge, a little different on every island.
  const spin = seed * 1.9;
  const leaves = [finish(LEAF, 0.8), finish(0x86c440, 0.8)];
  [2.5, 3.6].forEach((a, i) => {
    const side = seed % 2 ? 1 : -1;
    const x = side * Math.cos(a) * 0.78;
    const z = -Math.abs(Math.sin(a)) * 0.6;
    const h = i ? 0.28 : 0.4;
    mesh(root, tube(0.035, 0.05, h, 10), finish(BARK), x, h / 2, z);
    oval(root, leaves[i]!, x, h + 0.14, z, 0.2, 0.22, 0.2);
    oval(root, leaves[1 - i]!, x + 0.1, h + 0.06, z + 0.08, 0.13);
  });
  const petals = [finish(0xfffdf5), finish(SUN), finish(0xff8f6b)];
  for (let i = 0; i < 6; i++) {
    const a = spin + i * 1.05;
    const x = Math.cos(a) * 0.9;
    const z = Math.abs(Math.sin(a)) * 0.86;
    oval(root, petals[i % 3]!, x, 0.035, z, 0.045, 0.028, 0.045);
  }

  const landmark = group(root, 0, 0, 0.05);
  (MODELS[id] ?? MODELS["ielts"]!)(landmark);
  return { root, landmark };
}
