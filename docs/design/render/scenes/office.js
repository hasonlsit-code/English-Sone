// A meeting room high above the city, mid-morning: sky blue, birch, one coral accent.
import * as K from "../kit.js";

export function skyline(p, z, colors, seed, { x0 = -20, x1 = 20, base = -7, lo = 3, hi = 9, lit = 0, glow = 1, rough = 0.5 } = {}) {
  const r = K.rng(seed);
  let x = x0;
  while (x < x1) {
    const w = 1.5 + r() * 1.9;
    const h = lo + r() * (hi - lo);
    const c = colors[Math.floor(r() * colors.length)];
    const m = K.surf("facade", c, lit ? 0xffc873 : 0xe9f6ff, { scale: 1.6, ratio: 0.9, rough, rect: [lit || 0, lit ? glow : 0, 0, 0] });
    K.slab(p, m, [x + w / 2, base + h / 2, z - r() * 3], [w, h, 2], 0.05);
    if (r() > 0.5) K.slab(p, K.finish(c, 0.7), [x + w / 2, base + h + 0.2, z - 1], [w * 0.4, 0.5, 0.8], 0.04);
    x += w + 0.15 + r() * 0.8;
  }
}
export function swivel(p, x, z, turn, color) {
  const g = K.group(p, x, 0, z);
  g.rotation.y = turn;
  const m = K.finish(color, 0.6);
  const leg = K.finish(0xe8edf2, 0.3, 0.3);
  K.slab(g, m, [0, 0.72, 0], [0.95, 0.18, 0.9], 0.09);
  K.slab(g, m, [0, 1.38, -0.46], [0.92, 1.05, 0.16], 0.08).rotation.x = -0.1;
  K.cyl(g, leg, 0, 0.42, 0, 0.05, 0.55);
  for (let i = 0; i < 5; i++) {
    const a = i * 1.2566;
    K.cord(g, leg, 0.035, [[0, 0.16, 0], [Math.cos(a) * 0.24, 0.11, Math.sin(a) * 0.24], [Math.cos(a) * 0.46, 0.07, Math.sin(a) * 0.46]]);
    K.oval(g, K.finish(0x2c3a55), Math.cos(a) * 0.46, 0.05, Math.sin(a) * 0.46, 0.055);
  }
  return g;
}
export function laptop(p, x, y, z, turn, s = 1, screen = K.glow(0xbfe3ff, 1.1, false)) {
  const g = K.group(p, x, y, z);
  g.rotation.y = turn;
  g.scale.setScalar(s);
  const shell = K.finish(0xdfe6ee, 0.3, 0.3);
  K.slab(g, shell, [0, 0.025, 0], [0.82, 0.05, 0.54], 0.02);
  K.slab(g, K.finish(0x3c4a63, 0.6), [0, 0.053, -0.05], [0.7, 0.008, 0.28], 0.003);
  const lid = K.group(g, 0, 0.05, -0.27);
  lid.rotation.x = -0.28;
  K.slab(lid, shell, [0, 0.28, 0], [0.82, 0.55, 0.04], 0.018);
  K.slab(lid, screen, [0, 0.285, 0.021], [0.74, 0.46, 0.01], 0.004);
  return g;
}

export function office(root, view) {
  const { finish, slab, surf } = K;
  const back = K.layer(root, "back");
  const cast = K.layer(root, "cast");
  const front = K.layer(root, "front");
  const lights = [];
  const white = finish(0xf8fbff, 0.5);
  const birch = surf("wood", 0xf0cf9e, 0xd9ac72, { scale: 1.3, turn: true, rough: 0.35 });
  K.floor(back, surf("cloth", 0x9fb9d6, 0x86a4c6, { scale: 5, rough: 0.95 }), -12, 12, -4, 7);
  const win = [-10.8, 0.5, 10.8, 7.4];
  K.wall(back, white, -12, 0, 12, 10, -4, 0.35, [win]);
  for (let i = 0; i <= 6; i++) slab(back, white, [-10.8 + i * 3.6, 3.95, -3.92], [0.14, 7, 0.26], 0.03);
  slab(back, white, [0, 1.45, -3.92], [21.6, 0.1, 0.2], 0.03);
  K.ghost(K.mesh(back, new K.PlaneGeometry(21.6, 6.9), K.glass(0xeefaff), 0, 3.95, -4.02));
  K.backdrop(back, [-26, -9, 26, 19.6], -34, 1.65);
  skyline(back, -24, [0xb9d2ec, 0xc9ddf2, 0xa9c5e4], 3, { base: -8, lo: 5, hi: 12.5, rough: 0.8 });
  skyline(back, -16, [0xf6e2c8, 0xf2f5f8, 0x8fb4dc, 0xf3b795], 9, { base: -9, lo: 5, hi: 12.2 });
  for (let i = 0; i < 9; i++) K.bush(back, -11 + i * 2.8, -2.6 + (i % 2) * 0.3, -11.5, 1.4, 0x86c05a, 0x4f8e3c, i + 2, 0.2);
  K.plant(back, -8.6, 0, -2.8, { s: 1.9, n: 15, len: 1.25, potColor: 0xffffff, a: 0x56a54d, b: 0x2f7a45, seed: 8, w: 0.24 });
  // Low cabinet with models and folders
  slab(back, birch, [7.6, 0.55, -3.1], [4.4, 1.1, 0.8], 0.06);
  K.bookRow(back, 6.0, 7.6, 1.1, -3.1, 0.7, 5, { colors: [0x2b62c9, 0xff7f5c, 0xffd84d, 0xf8fbff, 0x7fb2e6] });
  K.plant(back, 8.7, 1.1, -3.1, { s: 0.75, n: 11, potColor: 0xff7f5c, arch: 1.2 });
  for (const x of [-3.6, 0, 3.6]) {
    slab(back, white, [x, 6.55, 0], [2.7, 0.1, 0.34], 0.04);
    slab(back, K.glow(0xffffff, 1.6, false), [x, 6.49, 0], [2.5, 0.03, 0.24], 0.01);
    for (const q of [-1.1, 1.1]) K.cyl(back, finish(0xb8c4d2), x + q, 8, 0, 0.012, 2.9, 0.012, 6);
  }

  // The long table and three people around it
  const t = K.group(cast, 0, 0, 0.9);
  slab(t, birch, [0, 1.12, 0], [7.6, 0.14, 1.75], 0.07);
  for (const x of [-2.9, 2.9]) {
    slab(t, white, [x, 0.56, 0], [0.16, 1.06, 1.2], 0.05);
    slab(t, white, [x, 0.05, 0], [0.5, 0.1, 1.5], 0.04);
  }
  for (const [x, c] of [[-2.75, 0x2b62c9], [0, 0xff7f5c], [2.75, 0x2b62c9]]) swivel(cast, x, -1.0, 0, c);
  K.pet(cast, "mochi", -2.75, 0.62, -0.62, 0.98, { turn: 0.42, look: [-0.05, 0.12, 0.05], arms: [0.2, 0.5], reach: [0.3, 0.8] });
  K.pet(cast, "milo", 0.0, 0.62, -0.62, 1.04, { turn: -0.12, look: [-0.2, 0, -0.08], arms: [0.25, 1.75], reach: [0.5, 0.1] });
  K.pet(cast, "kiki", 2.75, 0.62, -0.62, 0.98, { turn: -0.45, look: [-0.05, -0.12, -0.05], arms: [0.4, 0.2], reach: [0.8, 0.3] });
  laptop(cast, -2.55, 1.19, 0.75, Math.PI + 0.2);
  laptop(cast, 2.6, 1.19, 0.75, Math.PI - 0.2);
  // Milo's sheet, sticky notes, coffee
  const sheet = K.group(cast, -0.1, 1.2, 1.1);
  sheet.rotation.y = 0.1;
  slab(sheet, finish(0xffffff, 0.7), [0, 0, 0], [0.86, 0.016, 0.6], 0.004);
  for (let i = 0; i < 4; i++) slab(sheet, finish([0x2b62c9, 0xff7f5c, 0xffd84d, 0x5aa66a][i], 0.7), [-0.26 + i * 0.16, 0.012, 0.22 - (0.1 + i * 0.07) / 1], [0.1, 0.008, 0.2 + i * 0.09], 0.002);
  [[0.75, 0.9, 0xffd84d], [1.05, 1.2, 0xff9f7f], [-1.1, 1.35, 0xa9d8ff]].forEach(([x, z, c], i) => {
    slab(cast, finish(c, 0.8), [x, 1.2 + i * 0.002, z], [0.3, 0.014, 0.3], 0.004).rotation.y = i * 0.5 - 0.3;
  });
  K.mug(cast, 1.55, 1.19, 1.25, { color: 0xff7f5c, saucer: false, s: 1.05 });
  K.mug(cast, -1.6, 1.19, 0.75, { color: 0xffffff, band: 0x2b62c9, saucer: false, s: 1.05, turn: 2.6 });

  K.sprig(front, 4.6, 0.1, 4.3, { n: 8, len: 1.5, w: 0.26, from: -1.0, to: 0.6, a: 0x7cc96a, b: 0x3f9a4e, seed: 31 });

  lights.push(K.rectLight([0, 8.6, 5], [0, -1.8, 3], [15, 0, 0], 0xf6fbff, 2.5));
  lights.push(K.rectLight([0, 4, -3.6], [20, 0, 0], [0, 6.4, 0], 0xe4f3ff, 1.6));
  return {
    camera:
      view === "tall"
        ? { pos: [0, 2.9, 12.4], target: [0, 2.75, 0], fov: 38, focus: 12, aperture: 0.05 }
        : view === "head" // course page: the team on the right, clear sky on the left for the title
          ? { pos: [-2.75, 3.0, 12.8], target: [-2.75, 3.05, 0], fov: 31, focus: 12.6, aperture: 0.07 }
        : { pos: [0, 3.0, 12.8], target: [0, 3.05, 0], fov: 31, focus: 12.6, aperture: 0.07 },
    sun: { dir: [0.55, 0.66, -0.5], color: K.rgb(0xfff0d2, 7), size: 0.02 },
    env: { top: [0.75, 0.88, 1.05], horizon: [0.95, 0.98, 1.0], bottom: [0.55, 0.62, 0.7] },
    lights,
    images: [{ src: "/valley.webp", crop: [150, 0, 890, 470], filter: "saturate(1.05) brightness(1.08)" }],
  };
}
