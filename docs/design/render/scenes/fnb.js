// Rainy evening cafe: the street is cold and blue, the counter is warm.
import * as K from "../kit.js";

export function fnb(root, view) {
  const { finish, slab, surf } = K;
  const back = K.layer(root, "back");
  const cast = K.layer(root, "cast");
  const front = K.layer(root, "front");
  const lights = [];
  const lamp = (l, k = 620, c = 0xffc387) => lights.push(K.sphereLight(l.at, l.bulb, c, k));

  // Room
  K.floor(back, surf("wood", 0x8a4e2c, 0x54291a, { scale: 1.7, rough: 0.32 }), -9, 9, -3.4, 5);
  const plaster = surf("cloth", 0x8f3f2a, 0x74301f, { scale: 1.6, rough: 0.9 });
  const win = [-6.2, 1.15, 1.7, 4.7];
  K.wall(back, plaster, -9, 0, 9, 9, -3.4, 0.4, [win]);
  slab(back, K.walnut(2, true), [-2.25, 1.0, -3.05], [8.6, 0.14, 0.9], 0.05);
  slab(back, surf("wood", 0x6c3a20, 0x46220f, { scale: 2.4 }), [0, 0.5, -3.15], [18, 1.0, 0.1], 0.02);
  K.windowFrame(back, finish(0x3a2015, 0.4), win, -3.3, 4, 1, 0.09);
  // Wet street outside
  K.backdrop(back, [-15, -1.4, 9.5, 10.8], -12, 0.75);
  K.floor(back, finish(0x18223a, 0.12), -16, 12, -12, -3.7, -0.4);
  const facade = (x, w, h, z, c, seed) =>
    slab(back, surf("facade", c, 0xffc060, { scale: 0.95, ratio: 0.8, rect: [0.42, 1.1, 0, 0] }), [x, h / 2 - 0.4, z + seed * 0], [w, h, 1], 0.04);
  facade(-9.4, 3.1, 5.8, -9.5, 0x32406b, 1);
  facade(-6.0, 3.0, 4.4, -9.8, 0x53466f, 2);
  facade(1.4, 3.4, 5.2, -9.6, 0x2c3a62, 4);
  const glowBall = (x, y, z, r, c, k) => K.oval(back, K.glow(c, k, false), x, y, z, r);
  for (const [x, z] of [[-4.6, -6.2], [0.7, -6.6]]) {
    K.cyl(back, finish(0x141a2c, 0.4), x, 1.6, z, 0.05, 4, 0.07, 10);
    glowBall(x, 3.75, z, 0.24, 0xffb45c, 7);
    lights.push(K.sphereLight([x, 3.75, z], 0.24, 0xff9f45, 120));
  }
  const r = K.rng(8);
  for (let i = 0; i < 26; i++) glowBall(-12 + r() * 20, 0.3 + r() * 2.2, -8.4 - r(), 0.05 + r() * 0.07, [0xffb45c, 0xff7350, 0x7fd0ff, 0xffe3a0][i % 4], 4);
  // Rain on the pane
  const drop = K.surf("glass", 0xd6e6ff, 0xd6e6ff);
  for (let i = 0; i < 150; i++) {
    const x = win[0] + r() * (win[2] - win[0]);
    const y = win[1] + r() * (win[3] - win[1]);
    const s = 0.012 + r() * 0.022;
    K.ghost(K.oval(back, drop, x, y, -3.24, s, s * (1.2 + r() * 3), s * 0.6));
  }
  // Back bar on the right
  const shelf = K.walnut(3, true);
  for (const y of [2.55, 3.55]) slab(back, shelf, [5.3, y, -2.95], [5.6, 0.1, 0.62], 0.03);
  const jar = (x, y, c, h) => {
    K.cyl(back, finish(c, 0.28), x, y + h / 2, -2.92, 0.16, h);
    K.cyl(back, finish(0xc98a4b, 0.5), x, y + h + 0.03, -2.92, 0.13, 0.08);
  };
  for (let i = 0; i < 9; i++) jar(2.95 + i * 0.5 + (i > 4 ? 0.35 : 0), 2.6, [0xf4e3c8, 0xe0702f, 0x4f8f7a, 0xf2b338, 0xf4e3c8, 0x7a3b25][i % 6], 0.34 + ((i * 7) % 4) * 0.07);
  for (let i = 0; i < 7; i++) K.mug(back, 3 + i * 0.52, 3.6, -2.9, { saucer: false, s: 1.05, color: [0xfffaf1, 0xf0b45c, 0xe07a4a][i % 3], turn: i });
  K.plant(back, 6.9, 3.6, -2.9, { s: 0.55, arch: 1.4, n: 13, potColor: 0xe07a4a });
  K.frame(back, 3.0 + 1.2, 4.72, -3.14, 1.5, 0.92, K.walnut(4), surf("cloth", 0x2c4a44, 0x20382f, { scale: 3 }));
  // Bench table by the window
  K.roundTable(back, -4.5, -1.7, { r: 0.72 });
  K.chair(back, -5.5, -1.7, 1.4, { seat: finish(0x2f6f6a, 0.6), frame: K.walnut(6) });
  K.mug(back, -4.4, 1.03, -1.6, { band: 0xf26a21 });
  K.plant(back, -7.1, 0, -2.3, { s: 1.5, n: 15, len: 1.25, potColor: 0xd9622b, seed: 9 });

  // String of bulbs across the window
  for (let i = 0; i <= 13; i++) {
    const t = i / 13;
    const x = -7 + t * 9.6;
    const y = 5.15 - Math.sin(t * Math.PI * 2 + (t > 0.5 ? Math.PI : 0)) * 0.42;
    K.oval(back, K.glow(0xffc983, 7, false), x, y - 0.1, -2.8, 0.07);
  }
  K.cord(back, finish(0x20140e), 0.014, Array.from({ length: 27 }, (_, i) => {
    const t = i / 26;
    return [-7 + t * 9.6, 5.15 - Math.sin(t * Math.PI * 2 + (t > 0.5 ? Math.PI : 0)) * 0.42, -2.8];
  }));

  // Counter with Bơ behind it, Milo ordering, Kiki and Mochi at the table
  const top = K.slab(cast, K.oak(1.6, true), [4.6, 1.42, 0.1], [5.6, 0.16, 1.3], 0.06);
  void top;
  slab(cast, surf("wood", 0xc8662c, 0x9c4519, { scale: 2.1 }), [4.7, 0.7, 0.05], [5.2, 1.32, 1.05], 0.05);
  slab(cast, finish(0x4a2416, 0.5), [4.7, 0.09, 0.08], [5.2, 0.18, 1.1], 0.03);
  K.pet(cast, "bo", 4.35, 0.35, -1.15, 1.02, { turn: -0.35, look: [-0.02, -0.15, 0.06], arms: [0.5, 0.35], reach: [0.5, 0.6] });
  K.pet(cast, "milo", 1.75, 0, 1.0, 1.02, { turn: 0.34, look: [-0.14, 0.08, -0.05], arms: [0.15, 0.75], reach: [0, 0.8] });
  // Espresso machine
  const steel = finish(0xf3e4cf, 0.22, 0.25);
  const mc = K.group(cast, 6.2, 1.5, -0.05);
  slab(mc, finish(0xd9431f, 0.28), [0, 0.52, -0.05], [1.5, 0.62, 0.7], 0.1);
  slab(mc, steel, [0, 0.06, 0.02], [1.5, 0.12, 0.8], 0.04);
  slab(mc, steel, [0, 0.88, -0.05], [1.34, 0.08, 0.66], 0.03);
  for (const x of [-0.36, 0.36]) {
    K.cyl(mc, steel, x, 0.3, 0.26, 0.1, 0.12);
    slab(mc, finish(0x33211a), [x, 0.27, 0.46], [0.07, 0.06, 0.3], 0.02);
    K.mug(mc, x, 0.12, 0.26, { saucer: false, s: 0.62 });
  }
  for (const x of [-0.45, -0.1, 0.25]) K.mug(mc, x, 0.92, -0.05, { saucer: false, s: 0.7 });
  // On the counter: cake dome, order pad, cups
  K.lathe(cast, finish(0xfffaf1, 0.3), [[0, 1.5], [0.18, 1.5], [0.06, 1.56], [0.06, 1.72], [0.42, 1.74], [0.44, 1.78], [0, 1.77]], 3.0, 0, 0.2);
  for (let i = 0; i < 5; i++) {
    const a = i * 1.257;
    const g = K.group(cast, 3.0 + Math.cos(a) * 0.24, 1.85, 0.2 + Math.sin(a) * 0.24);
    for (let k = -2; k <= 2; k++) K.oval(g, surf("cloth", 0xe39a3e, 0xb8651f, { scale: 9, rough: 0.5 }), k * 0.052, 0, Math.abs(k) * 0.03, 0.055, 0.085 - Math.abs(k) * 0.018, 0.075 - Math.abs(k) * 0.012);
    g.rotation.y = a;
  }
  K.mug(cast, 3.75, 1.5, 0.42, { band: 0xf26a21, s: 1.15, turn: 0.6 });
  K.steam(cast, 3.75, 1.82, 0.42, 0.42);
  lamp(K.pendant(cast, 3.2, 3.7, 0.2, { top: 8, color: 0xe85f1c }));
  lamp(K.pendant(cast, 5.4, 3.7, 0.2, { top: 8, color: 0xf2b338 }));
  // Friends' table
  K.roundTable(cast, -2.2, 0.55, { r: 0.95, h: 0.98, top: K.oak(2.4) });
  if (view !== "head") {
    // The course page puts its title here, so the friends stay out of that picture.
    K.pet(cast, "kiki", -3.55, 0, 0.35, 0.94, { turn: 0.42, look: [-0.05, 0.1, 0.05], arms: [0.2, 0.7], reach: [0, 0.5] });
    K.pet(cast, "mochi", -0.95, 0, 0.0, 0.9, { turn: -0.34, look: [-0.05, -0.1, -0.05], arms: [0.5, 0.15], reach: [0.4, 0] });
    K.mug(cast, -2.55, 0.985, 0.85, { band: 0x2f6f6a });
    K.mug(cast, -1.75, 0.985, 0.75, { color: 0xf0b45c });
    K.steam(cast, -2.55, 1.25, 0.85, 0.35);
    K.books(cast, -2.2, 0.98, 0.2, [0x2f6f6a, 0xf2b338], 0.6);
  }
  lamp(K.pendant(cast, -2.2, 3.55, 0.3, { top: 8, color: 0x2f7f78 }), 560);

  // Close to the lens
  K.sprig(front, -4.7, 0.0, 4.2, { n: 9, len: 1.6, w: 0.26, from: -0.9, to: 1.1, a: 0x3d7f45, b: 0x24563a, seed: 12 });
  K.sprig(front, 4.6, 5.3, 3.6, { n: 8, len: 1.3, w: 0.2, from: 2.3, to: 4.2, a: 0x3d7f45, b: 0x24563a, seed: 21 });

  lights.push(K.rectLight([0, 6.4, 6], [0, -3, 3], [12, 0, 0], 0xffbe85, 5));
  lights.push(K.rectLight([-2.3, 3, -3], [7.6, 0, 0], [0, 3.4, 0], 0x6f95ff, 2.2));
  return {
    camera:
      view === "tall"
        ? { pos: [2.55, 2.6, 10.2], target: [2.55, 2.2, 0], fov: 36, focus: 9.4, aperture: 0.05 }
        : { pos: [0.2, 2.9, 12.4], target: [0.2, 2.75, 0], fov: 31, focus: 12, aperture: 0.07 },
    env: { top: [0.16, 0.12, 0.16], horizon: [0.42, 0.26, 0.18], bottom: [0.2, 0.1, 0.06] },
    lights,
    images: [{ src: "/study/garden/night.webp", crop: [350, 60, 700, 400], filter: "saturate(.9) brightness(.8)", wash: [["source-over", [[0, "#10183acc"], [1, "#2a315c99"]]]] }],
  };
}
