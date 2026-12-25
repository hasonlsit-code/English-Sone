// The tech team after dark: navy room, cyan screens, city lights, one warm desk lamp.
import * as K from "../kit.js";
import { laptop, skyline, swivel } from "./office.js";

function monitor(p, x, y, z, turn, w, h, rows) {
  const g = K.group(p, x, y, z);
  g.rotation.y = turn;
  const shell = K.finish(0x2b3560, 0.35);
  K.cyl(g, shell, 0, 0.02, -0.04, 0.26, 0.04);
  K.cyl(g, shell, 0, 0.24, -0.06, 0.04, 0.44);
  K.slab(g, shell, [0, 0.42 + h / 2, 0], [w + 0.1, h + 0.1, 0.09], 0.04);
  K.slab(g, K.glow(0x16305c, 1.1, false), [0, 0.42 + h / 2, 0.048], [w, h, 0.01], 0.004);
  const r = K.rng(rows + x * 7);
  const colors = [0x6fd3ff, 0xff9f6b, 0xffd45c, 0x9bE87a, 0xd9a5ff];
  for (let i = 0; i < rows; i++) {
    let a = -w / 2 + 0.09 + (i % 4 === 0 ? 0 : 0.12 + (i % 3) * 0.08);
    const yy = 0.42 + h - 0.11 - (i * (h - 0.2)) / (rows - 1);
    for (let k = 0; k < 3; k++) {
      const q = 0.1 + r() * w * 0.24;
      if (a + q > w / 2 - 0.08) break;
      K.slab(g, K.glow(colors[Math.floor(r() * 5)], 1.7, false), [a + q / 2, yy, 0.056], [q, 0.035, 0.008], 0.003);
      a += q + 0.05;
    }
  }
}

export function tech(root, view) {
  const { finish, slab, surf } = K;
  const back = K.layer(root, "back");
  const cast = K.layer(root, "cast");
  const front = K.layer(root, "front");
  const lights = [];
  const navy = finish(0x2a3566, 0.6);
  K.floor(back, surf("cloth", 0x2c3868, 0x232d57, { scale: 4, rough: 0.7 }), -12, 12, -4, 7);
  const win = [-9.6, 1.0, 2.4, 6.6];
  K.wall(back, surf("cloth", 0x303c74, 0x283262, { scale: 1.3, rough: 0.95 }), -12, 0, 12, 10, -4, 0.35, [win]);
  K.windowFrame(back, navy, win, -3.9, 4, 1, 0.07);
  K.backdrop(back, [-26, -8, 20, 17.3], -32, 1.1);
  skyline(back, -22, [0x2a3a78, 0x35468a, 0x243068], 5, { base: -8, lo: 6, hi: 13, lit: 0.45, glow: 1.6, rough: 0.8 });
  skyline(back, -15, [0x1d2857, 0x2b2f66, 0x223a6e], 11, { base: -9, lo: 6, hi: 12.4, lit: 0.42, glow: 2.4, rough: 0.8 });
  slab(back, finish(0x3a4888, 0.5), [-3.6, 0.92, -3.5], [12.4, 0.14, 0.8], 0.05);
  // Kanban board of glowing cards, no words
  slab(back, finish(0x1f2850, 0.4), [6.4, 4.35, -3.7], [5.4, 2.9, 0.14], 0.08);
  const cards = [0x6fd3ff, 0xffd45c, 0xff9f6b, 0x9be87a];
  [3, 2, 4, 2].forEach((n, c) => {
    slab(back, finish(0x2d3970, 0.6), [4.5 + c * 1.27, 4.3, -3.62], [1.14, 2.6, 0.04], 0.04);
    for (let i = 0; i < n; i++) slab(back, K.glow(cards[c], 0.55, false), [4.5 + c * 1.27, 5.25 - i * 0.58, -3.57], [0.94, 0.44, 0.05], 0.03);
  });
  // Server rack with blinking lights
  const rack = K.group(back, 9.6, 0, -2.9);
  slab(rack, finish(0x1b2347, 0.4), [0, 1.5, 0], [1.4, 3.0, 1.2], 0.05);
  const r = K.rng(6);
  for (let i = 0; i < 9; i++) {
    slab(rack, finish(0x303d78, 0.4), [0, 0.3 + i * 0.31, 0.61], [1.22, 0.24, 0.05], 0.02);
    for (let k = 0; k < 5; k++) K.oval(rack, K.glow(r() > 0.3 ? 0x7dffb0 : 0xffb45c, 3, false), -0.5 + k * 0.12, 0.3 + i * 0.31, 0.65, 0.022);
  }
  K.plant(back, -8.0, 0, -2.4, { s: 1.6, n: 14, len: 1.2, potColor: 0x5a68b8, a: 0x3f8f7a, b: 0x1f5a5c, seed: 13 });
  K.oval(back, finish(0xff8a5c, 0.85), -5.6, 0.42, -1.8, 0.95, 0.5, 0.85);

  const desk = K.group(cast, 3.1, 0, 0.55);
  slab(desk, surf("wood", 0xc98a5a, 0x9c6038, { scale: 1.6, turn: true, rough: 0.35 }), [0, 1.14, 0], [7.0, 0.14, 1.7], 0.06);
  for (const x of [-3.1, 3.1]) slab(desk, navy, [x, 0.55, 0], [0.18, 1.1, 1.4], 0.05);
  for (const [x, c] of [[1.45, 0xff8a5c], [5.0, 0x5a78d8]]) swivel(cast, x - 0.3, -1.0, 0, c);
  K.pet(cast, "bo", 1.3, 0.62, -0.62, 1.06, { turn: 0.2, look: [-0.05, 0.1, 0.05], arms: [0.3, 1.3], reach: [0.7, 0.5] });
  K.pet(cast, "mochi", 4.7, 0.62, -0.62, 1.04, { turn: -0.22, look: [-0.08, -0.1, -0.05], arms: [0.5, 0.3], reach: [0.8, 0.8] });
  monitor(desk, -0.05, 1.21, -0.3, 0.0, 1.35, 0.8, 9);
  laptop(desk, 1.75, 1.21, 0.3, Math.PI - 0.25);
  laptop(desk, -2.65, 1.21, 0.2, Math.PI + 0.35);
  K.mug(desk, 0.95, 1.21, 0.5, { color: 0xff8a5c, saucer: false });
  K.mug(desk, -1.35, 1.21, 0.55, { color: 0x6fd3ff, saucer: false, turn: 2 });
  slab(desk, finish(0x1f2850, 0.5), [-0.05, 1.225, 0.42], [0.95, 0.04, 0.34], 0.015);
  for (let i = 0; i < 9; i++) for (let k = 0; k < 3; k++) slab(desk, finish(k === 1 && i === 4 ? 0xff9f6b : 0xe8eeff, 0.5), [-0.45 + i * 0.1, 1.25, 0.33 + k * 0.095], [0.08, 0.025, 0.075], 0.01);
  // Warm lamp
  const l = K.group(desk, 3.0, 1.21, -0.35);
  K.cyl(l, finish(0xffd45c, 0.4), 0, 0.03, 0, 0.2, 0.06);
  K.cord(l, finish(0xffd45c, 0.4), 0.03, [[0, 0.05, 0], [0.18, 0.55, 0], [-0.1, 1.0, 0], [-0.32, 1.12, 0]]);
  const head = K.lathe(l, finish(0xffd45c, 0.4), [[0.04, 0.24], [0.1, 0.22], [0.25, 0], [0.23, 0]], -0.42, 0.98, 0);
  head.rotation.z = -0.35;
  K.oval(l, K.glow(0xffd9a0, 8), -0.42, 0.99, 0, 0.085);
  lights.push(K.sphereLight([5.68, 2.2, 0.2], 0.085, 0xffc07a, 420));
  // Screens light the faces
  lights.push(K.rectLight([3.05, 2.1, 0.1], [0, 0.8, 0], [1.3, 0, 0], 0x7fc8ff, 3));
  lights.push(K.rectLight([0.8, 1.75, 0.55], [0, 0.5, 0], [0.8, 0, 0], 0x9fd6ff, 5));
  lights.push(K.rectLight([4.8, 1.75, 0.6], [0, 0.5, 0], [0.8, 0, 0], 0x9fd6ff, 5));
  K.sprig(front, 4.8, 0.1, 4.2, { n: 8, len: 1.5, w: 0.22, from: -1, to: 0.7, a: 0x3f8f7a, b: 0x1f5a5c, seed: 29 });
  lights.push(K.rectLight([0, 8.4, 5], [0, -1.8, 3], [15, 0, 0], 0xb9c8ff, 3));
  lights.push(K.rectLight([-3.6, 3.8, -3.5], [11.5, 0, 0], [0, 5.2, 0], 0x8f8cff, 0.9));
  return {
    camera:
      view === "tall"
        ? { pos: [3.4, 2.8, 11.8], target: [3.4, 2.6, 0], fov: 33, focus: 12, aperture: 0.05 }
        : { pos: [0.4, 2.9, 12.8], target: [0.4, 3.0, 0], fov: 31, focus: 12.6, aperture: 0.07 },
    env: { top: [0.22, 0.26, 0.5], horizon: [0.4, 0.4, 0.66], bottom: [0.16, 0.18, 0.36] },
    lights,
    images: [{ src: "/study/garden/night.webp", crop: [340, 190, 640, 350], filter: "brightness(1.1)" }],
  };
}
