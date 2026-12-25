// A small street on a fresh morning: ochre walls, shutters, bougainvillea, lanterns, a bicycle.
import * as K from "../kit.js";

function bicycle(p, x, z, turn, color) {
  const g = K.group(p, x, 0, z);
  g.rotation.y = turn;
  const paint = K.finish(color, 0.35);
  const dark = K.finish(0x33211a, 0.6);
  const steel = K.finish(0xe8e2d6, 0.25, 0.5);
  for (const a of [-0.72, 0.72]) {
    K.ring(g, dark, 0.46, 0.035, a, 0.5, 0);
    for (let i = 0; i < 7; i++) K.cyl(g, steel, a, 0.5, 0, 0.007, 0.9, 0.007, 6).rotation.z = (i * Math.PI) / 7;
  }
  const bar = (a, b, r = 0.032) => K.cord(g, paint, r, [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0], b]);
  bar([-0.72, 0.5, 0], [-0.1, 0.42, 0]);
  bar([-0.1, 0.42, 0], [-0.28, 1.02, 0]);
  bar([-0.28, 1.0, 0], [0.5, 1.02, 0]);
  bar([-0.1, 0.42, 0], [0.5, 0.98, 0]);
  bar([-0.72, 0.5, 0], [-0.26, 0.98, 0]);
  bar([0.72, 0.5, 0], [0.46, 1.3, 0]);
  K.oval(g, K.finish(0x5a3220, 0.5), -0.3, 1.1, 0, 0.2, 0.06, 0.11);
  K.cord(g, dark, 0.028, [[0.3, 1.36, -0.28], [0.48, 1.32, 0], [0.3, 1.36, 0.28]]);
  const basket = K.surf("check", 0xe0ac6c, 0xb97c42, { scale: 14 });
  K.slab(g, basket, [0.86, 1.18, 0], [0.42, 0.32, 0.46], 0.06);
  const r = K.rng(4);
  for (let i = 0; i < 26; i++) K.oval(g, K.finish([0xffffff, 0xff8f6b, 0xffc83d, 0xf56f8f][i % 4], 0.7), 0.7 + r() * 0.34, 1.38 + r() * 0.2, -0.2 + r() * 0.4, 0.07);
  K.bush(g, 0.86, 1.34, 0, 0.17, 0x7dbb4a, 0x4a8a34, 9, 0.05);
}
export function lantern(p, x, y, z, color, s = 1, lit = 0.5) {
  const g = K.group(p, x, y, z);
  g.scale.setScalar(s);
  const silk = K.finish(color, 0.55);
  silk.emissive.setHex(color);
  silk.emissiveIntensity = lit;
  K.oval(g, silk, 0, 0, 0, 0.3, 0.26, 0.3);
  for (let i = 0; i < 6; i++) K.ring(g, K.finish(0xffd98a, 0.5), 0.3, 0.007, 0, 0, 0).rotation.y = (i * Math.PI) / 6;
  for (const y0 of [0.26, -0.26]) K.cyl(g, K.finish(0x5a3220, 0.4), 0, y0, 0, 0.12, 0.06);
  K.cyl(g, K.finish(0xffbf2e, 0.6), 0, -0.44, 0, 0.012, 0.34, 0.05, 10);
  return g;
}

export function core(root, view) {
  const { finish, slab, surf } = K;
  const back = K.layer(root, "back");
  const cast = K.layer(root, "cast");
  const front = K.layer(root, "front");
  const ochre = surf("cloth", 0xf6c35a, 0xeaa840, { scale: 0.9, rough: 0.95 });
  const cream = surf("cloth", 0xfbe9c9, 0xf3d9ab, { scale: 0.9, rough: 0.95 });
  const shutter = finish(0x3f8f8a, 0.6);
  const wood = K.walnut(4);
  const roof = surf("tile", 0xc8603a, 0x8f3a22, { scale: 3.4, rough: 0.8 });
  K.floor(back, surf("brick", 0xd9b79a, 0xb08d72, { scale: 1.1, rough: 0.8 }), -14, 14, -3, 7);
  slab(back, finish(0xe9d3b8, 0.8), [0, 0.09, -2.4], [28, 0.18, 1.3], 0.05);
  // Three houses; a lane opens between the first two onto the valley
  const house = (x0, x1, h, m, z = -3) => {
    K.wall(back, m, x0, 0, x1, h, z, 0.4);
    const e = slab(back, roof, [(x0 + x1) / 2, h + 0.16, z + 0.2], [x1 - x0 + 0.4, 0.16, 1.7], 0.04);
    e.rotation.x = 0.34;
    slab(back, finish(0xfff1d6, 0.8), [(x0 + x1) / 2, h - 0.12, z + 0.26], [x1 - x0, 0.2, 0.2], 0.04);
  };
  house(-12, -3.6, 6.6, ochre);
  house(-1.0, 5.4, 5.7, cream);
  house(5.4, 13, 7.2, ochre, -2.9);
  K.side(back, ochre, -3.6, 0, 6.6, -9, -3, 0.3);
  K.side(back, cream, -1.0, 0, 5.7, -9, -3, 0.3);
  K.backdrop(back, [-16, -3, 13, 13.6], -20, 1.5);
  K.floor(back, surf("brick", 0xd9b79a, 0xb08d72, { scale: 1.1 }), -3.6, -1, -13, -3);
  K.bush(back, -3.0, 0.7, -8.6, 0.8, 0x8fd05e, 0x55a03c, 3);
  K.tree(back, -1.6, -11, 2.4, 1.3, 0x9bd05a, 0x4f9a38, 8);
  const windowAt = (x, y, z, w = 1.1, h = 1.5) => {
    slab(back, finish(0x4a3a34, 0.35), [x, y, z + 0.2], [w, h, 0.06], 0.01);
    for (const q of [-1, 1]) {
      const s = K.group(back, x + (q * w) / 2, y, z + 0.27);
      s.rotation.y = q * 0.5;
      slab(s, shutter, [(q * w) / 4 + q * 0.02, 0, 0], [w / 2, h + 0.06, 0.07], 0.02);
      for (let i = 0; i < 9; i++) slab(s, finish(0x347a76, 0.6), [(q * w) / 4 + q * 0.02, -h / 2 + 0.16 + (i * (h - 0.3)) / 8, 0.04], [w / 2 - 0.12, 0.05, 0.03], 0.01);
    }
    slab(back, finish(0xfff1d6, 0.8), [x, y - h / 2 - 0.1, z + 0.32], [w + 0.5, 0.12, 0.36], 0.04);
  };
  windowAt(-9.2, 4.7, -3);
  windowAt(-6.0, 4.7, -3);
  windowAt(0.7, 4.0, -3);
  windowAt(3.7, 4.0, -3);
  windowAt(7.6, 5.0, -2.9);
  const door = (x, z) => {
    slab(back, wood, [x, 1.35, z + 0.22], [2.0, 2.7, 0.12], 0.03);
    for (const q of [-0.46, 0.46]) slab(back, surf("wood", 0xb4703f, 0x7c4526, { scale: 5 }), [x + q, 1.3, z + 0.3], [0.8, 2.4, 0.08], 0.02);
    for (const q of [-0.12, 0.12]) K.oval(back, finish(0xffbf2e, 0.3, 0.4), x + q, 1.35, z + 0.37, 0.05);
  };
  door(-7.6, -3);
  door(8.8, -2.9);
  // Tea stall awning
  const aw = slab(back, surf("stripe", 0xf26a21, 0xfff3df, { scale: 1.8, rough: 0.8 }), [2.2, 2.85, -2.1], [5.0, 0.1, 1.7], 0.03);
  aw.rotation.x = 0.3;
  for (const x of [-0.2, 4.6]) K.cyl(back, wood, x, 1.3, -1.4, 0.04, 2.6);
  slab(back, wood, [2.2, 1.0, -2.3], [4.2, 0.1, 0.8], 0.03);
  slab(back, surf("wood", 0xc98a4b, 0x9c6332, { scale: 3 }), [2.2, 0.5, -2.3], [4.0, 0.95, 0.7], 0.03);
  for (let i = 0; i < 6; i++) K.mug(back, 0.7 + i * 0.36, 1.05, -2.15, { saucer: false, s: 0.8, color: [0xfffaf1, 0x7fc0b8, 0xf0b45c][i % 3] });
  for (let i = 0; i < 9; i++) K.oval(back, finish([0xff8a2a, 0xffc83d, 0xe8502f][i % 3], 0.5), 3.1 + (i % 5) * 0.23, 1.14 + Math.floor(i / 5) * 0.17, -2.2 + (i % 2) * 0.12, 0.12);
  // Bougainvillea over the first roof edge
  const r = K.rng(12);
  for (let i = 0; i < 15; i++) K.bush(back, -4.0 - r() * 3.4 + (i > 9 ? 0.6 : 0), 6.2 - r() * 1.9 * (i > 9 ? 0.85 : 0.6), -2.35, 0.36 + r() * 0.24, i % 4 ? 0xef4f8a : 0x7dbb4a, i % 4 ? 0xc92a68 : 0x4a8a34, i + 3, 0.09);
  K.plant(back, -4.6, 0.18, -2.1, { s: 1.1, potColor: 0xc8603a, n: 13, seed: 6 });
    // Lanterns on a line
  const wire = [];
  for (let i = 0; i <= 12; i++) wire.push([-8 + i * 1.5, 6.1 - Math.sin((i / 12) * Math.PI) * 0.75, -0.7]);
  K.cord(back, finish(0x5a3220), 0.014, wire);
  [0xf26a21, 0xffc83d, 0xe8502f, 0x3f9f98, 0xffc83d, 0xf56f8f].forEach((c, i) => {
    const [x, y, z] = wire[i * 2 + 1];
    lantern(back, x, y - 0.42, z, c, 1.05);
  });

  // Two friends say good morning
  K.pet(cast, "milo", 0.95, 0, 1.0, 1.1, { turn: 0.24, look: [-0.12, 0.1, -0.08], arms: [0.2, 1.7] });
  K.pet(cast, "bo", 3.75, 0, 0.75, 1.08, { turn: -0.28, look: [-0.1, -0.1, 0.08], arms: [1.5, 0.2] });
  bicycle(cast, 5.75, -0.35, 0.12, 0x3f9f98);
  K.stool(cast, -0.9, 0.2, { h: 0.6, color: 0x3f8fd0 });
  K.stool(cast, -1.9, 0.6, { h: 0.6, color: 0xe8502f });
  K.sprig(front, -4.6, 0.0, 4.4, { n: 9, len: 1.5, w: 0.22, from: -0.9, to: 1, a: 0x7dbb4a, b: 0x4a8a34, seed: 3 });
  K.bush(front, 4.7, 5.0, 4.2, 0.62, 0xef4f8a, 0xc92a68, 40, 0.13);
  K.bush(front, 3.95, 5.35, 4.2, 0.4, 0xf56f9f, 0xc92a68, 41, 0.12);
  return {
    camera:
      view === "tall"
        ? { pos: [2.45, 2.7, 12], target: [2.45, 2.5, 0], fov: 34, focus: 11, aperture: 0.05 }
        : { pos: [0.2, 2.85, 12.8], target: [0.2, 2.95, 0], fov: 31, focus: 12, aperture: 0.07 },
    sun: { dir: [0.55, 0.62, 0.55], color: K.rgb(0xffe2a8, 6.5), size: 0.03 },
    env: { top: [0.55, 0.78, 1.15], horizon: [1.0, 0.95, 0.88], bottom: [0.6, 0.5, 0.4] },
    lights: [K.rectLight([0, 8.4, 6], [0, -1.6, 3], [16, 0, 0], 0xfff6e8, 1.1)],
    images: [{ src: "/valley.webp", crop: [150, 60, 700, 420] }],
  };
}
