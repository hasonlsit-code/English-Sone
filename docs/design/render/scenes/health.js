// A small clinic after lunch: mint tile, white linen, very soft light. Mochi listens, Milo has a sore tummy.
import * as K from "../kit.js";

export function health(root, view) {
  const { finish, slab, surf } = K;
  const back = K.layer(root, "back");
  const cast = K.layer(root, "cast");
  const front = K.layer(root, "front");
  const lights = [];
  const white = finish(0xfdfffc, 0.45);
  const mint = 0xa9e2d3;
  const teal = finish(0x1f8f86, 0.45);
  const coral = finish(0xff7f6b, 0.45);
  K.floor(back, surf("tile", 0xe4f5ee, 0xb7dccf, { scale: 0.8, rough: 0.22 }), -12, 12, -3.6, 7);
  const win = [2.6, 2.2, 7.4, 5.6];
  K.wall(back, surf("cloth", 0xc2ebdd, 0xb0e1d1, { scale: 1.2, rough: 0.9 }), -12, 0, 12, 10, -3.6, 0.35, [win]);
  slab(back, surf("tile", mint, 0xf2fffa, { scale: 2.6, rough: 0.2 }), [0, 0.85, -3.4], [24, 1.7, 0.08], 0.01);
  slab(back, white, [0, 1.75, -3.36], [24, 0.1, 0.16], 0.03);
  K.windowFrame(back, white, win, -3.5, 2, 1, 0.09);
  slab(back, white, [5, 2.08, -3.1], [5.4, 0.12, 0.72], 0.05);
  K.backdrop(back, [-7, -2.4, 17, 11.6], -13, 1.7);
  K.bush(back, 3.2, 1.4, -6.6, 1.2, 0x8fd05e, 0x55a03c, 3, 0.16);
  K.bush(back, 7.3, 1.2, -7.2, 1.3, 0xa4d86a, 0x5fae3a, 7, 0.16);
  const veil = surf("cloth", 0xffffff, 0xf1fbf7, { scale: 3, rough: 0.9 });
  K.pleats(back, veil, 1.7, 3.0, 1.9, 6.1, -2.95, 5, 0.09);
  K.pleats(back, veil, 7.0, 8.4, 1.9, 6.1, -2.95, 5, 0.09);
  K.cyl(back, finish(0xd9b98c, 0.4), 5, 6.12, -2.95, 0.04, 7.6).rotation.z = Math.PI / 2;
  K.plant(back, 3.7, 2.14, -3.05, { s: 0.6, n: 11, potColor: 0xff9d84, arch: 1.1 });
  for (let i = 0; i < 3; i++) K.cyl(back, finish([0xffd77a, 0xff9d84, 0x7fd0c0][i], 0.3), 5.6 + i * 0.34, 2.36, -3.0, 0.12, 0.44);
  K.clock(back, 0.35, 5.35, -3.38, 0.5, 0x1f8f86, [2, 0]);

  // Bed with Milo, Mochi on a stool
  const bed = K.group(cast, 5.0, 0, -0.9);
  slab(bed, white, [0, 0.72, 0], [4.3, 0.16, 1.7], 0.07);
  slab(bed, surf("cloth", 0xffffff, 0xeaf7f2, { scale: 2 }), [0, 0.95, 0], [4.2, 0.34, 1.62], 0.15);
  slab(bed, finish(0x8fd8c8, 0.75), [0.95, 1.09, 0.06], [2.0, 0.2, 1.72], 0.09);
  slab(bed, finish(0xfffdf6, 0.8), [-1.62, 1.24, -0.2], [0.85, 0.34, 1.1], 0.16);
  for (const x of [-1.9, 1.9]) for (const z of [-0.65, 0.65]) {
    K.cyl(bed, finish(0xcfe3dc, 0.3, 0.4), x, 0.38, z, 0.045, 0.6);
    K.cyl(bed, finish(0x3c5f5a, 0.5), x, 0.09, z, 0.09, 0.07).rotation.x = Math.PI / 2;
  }
  const milo = K.pet(cast, "milo", 5.15, 1.12, -0.62, 1.0, { turn: -0.26, look: [0.06, -0.1, 0.16], arms: [-0.35, -0.35], reach: [0.75, 0.75], blink: 0.62 });
  void milo;
  const mochi = K.pet(cast, "mochi", 2.35, 0.62, 0.55, 1.06, { turn: 0.4, look: [-0.08, 0.1, -0.06], arms: [0.25, 1.0], reach: [0.2, 0.7] });
  K.stool(cast, 2.35, 0.5, { h: 0.66, color: 0x1f8f86, leg: finish(0xcfe3dc, 0.3, 0.3) });
  // Stethoscope around the doctor's neck
  K.cord(mochi.body, finish(0x1b6f68, 0.35), 0.034, [[-0.3, -0.02, 0.36], [-0.3, -0.3, 0.5], [-0.12, -0.52, 0.56], [0.06, -0.58, 0.56], [0.1, -0.7, 0.55]]);
  K.cord(mochi.body, finish(0x1b6f68, 0.35), 0.034, [[0.3, -0.02, 0.36], [0.31, -0.28, 0.5], [0.18, -0.48, 0.56], [0.06, -0.58, 0.56]]);
  K.oval(mochi.body, finish(0xffd77a, 0.25, 0.4), 0.1, -0.76, 0.54, 0.1, 0.1, 0.045);
  // Trolley
  const cart = K.group(cast, view === "tall" ? -0.35 : 0.5, 0, -1.4); // clear of the copy on narrow windows
  for (const y of [0.5, 1.28]) slab(cart, white, [0, y, 0], [1.6, 0.09, 0.95], 0.04);
  for (const x of [-0.72, 0.72]) for (const z of [-0.4, 0.4]) {
    K.cyl(cart, finish(0xcfe3dc, 0.3, 0.4), x, 0.7, z, 0.032, 1.25);
    K.oval(cart, finish(0x3c5f5a), x, 0.07, z, 0.07);
  }
  slab(cart, white, [-0.32, 1.55, 0], [0.7, 0.46, 0.42], 0.09);
  slab(cart, coral, [-0.32, 1.55, 0.215], [0.09, 0.26, 0.02], 0.008);
  slab(cart, coral, [-0.32, 1.55, 0.215], [0.26, 0.09, 0.02], 0.008);
  K.cyl(cart, finish(0xffb45c, 0.25), 0.28, 1.54, 0.05, 0.13, 0.42);
  K.cyl(cart, white, 0.28, 1.79, 0.05, 0.1, 0.1);
  K.cyl(cart, finish(0xff9d84, 0.25), 0.58, 1.47, 0.12, 0.1, 0.28);
  K.cyl(cart, white, 0.58, 1.65, 0.12, 0.08, 0.08);
  slab(cart, finish(0xbfe9de), [0.1, 0.62, 0], [1.1, 0.16, 0.7], 0.05);
  // Privacy curtain on its rail, pulled aside
  K.cyl(cast, finish(0xcfe3dc, 0.3, 0.4), 6.2, 5.0, -1.9, 0.035, 5.0).rotation.z = Math.PI / 2;
  K.pleats(cast, surf("cloth", 0x9fe0d2, 0x86d2c2, { scale: 2, rough: 0.85 }), 7.2, 8.9, 0.35, 4.95, -1.9, 6, 0.13);
  // Leaves close to the lens
  K.sprig(front, 4.7, 0.1, 4.4, { n: 8, len: 1.5, w: 0.26, from: -1.0, to: 0.6, a: 0x6fc27a, b: 0x3a9468, seed: 17 });
  K.sprig(front, -4.5, -0.1, 4.4, { n: 9, len: 1.35, w: 0.26, from: -0.7, to: 1.0, a: 0x6fc27a, b: 0x3a9468, seed: 23 });

  lights.push(K.rectLight([-1, 8.4, 5], [0, -1.6, 3], [16, 0, 0], 0xf4fffa, 2.9));
  lights.push(K.rectLight([5, 3.9, -3.1], [4.6, 0, 0], [0, 3.3, 0], 0xf6ffe9, 3.4));
  return {
    camera:
      view === "tall"
        ? { pos: [3.7, 2.7, 11.6], target: [3.7, 2.5, 0], fov: 33, focus: 11.2, aperture: 0.05 }
        : { pos: [0.4, 2.85, 12.8], target: [0.4, 2.9, 0], fov: 31, focus: 12.4, aperture: 0.07 },
    sun: { dir: [0.42, 0.62, -0.7], color: K.rgb(0xfff4d8, 5), size: 0.05 },
    env: { top: [0.85, 1.0, 0.97], horizon: [0.95, 1.02, 0.98], bottom: [0.6, 0.72, 0.68] },
    lights,
    images: [{ src: "/valley.webp", crop: [520, 120, 500, 330], filter: "saturate(.85) brightness(1.15)" }],
  };
}
