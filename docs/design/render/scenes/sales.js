// A sunny boutique: coral walls, arches, bags and hats, a gift being chosen.
import * as K from "../kit.js";

const BARK = 0x5a3220;
function bag(p, x, y, z, color, s = 1, turn = 0) {
  const g = K.group(p, x, y, z);
  g.scale.setScalar(s);
  g.rotation.y = turn;
  K.slab(g, K.finish(color, 0.4), [0, 0.32, 0], [0.86, 0.64, 0.3], 0.11);
  K.slab(g, K.finish(color, 0.35), [0, 0.46, 0.13], [0.88, 0.36, 0.1], 0.05);
  K.slab(g, K.finish(0xffd77a, 0.25, 0.4), [0, 0.32, 0.19], [0.14, 0.1, 0.03], 0.012);
  const h = K.ring(g, K.finish(color, 0.4), 0.24, 0.03, 0, 0.6, 0, Math.PI);
  h.scale.y = 1.25;
}
function hat(p, x, y, z, color, s = 1) {
  const g = K.group(p, x, y, z);
  g.scale.setScalar(s);
  const straw = K.surf("check", color, 0xd9a860, { scale: 26 });
  K.lathe(g, straw, [[0, 0.3], [0.2, 0.28], [0.27, 0.05], [0.5, 0], [0.52, 0.02], [0.28, 0.08]]);
  K.ring(g, K.finish(0xe8502f, 0.6), 0.27, 0.03, 0, 0.09, 0).rotation.x = Math.PI / 2;
}
function shopper(p, x, z, color, s, turn) {
  const g = K.group(p, x, 0, z);
  g.scale.setScalar(s);
  g.rotation.y = turn;
  K.slab(g, K.finish(color, 0.55), [0, 0.5, 0], [0.8, 1.0, 0.4], 0.03);
  K.slab(g, K.finish(0xfff3df, 0.6), [0, 0.48, 0.2], [0.36, 0.36, 0.015], 0.006);
  for (const q of [-1, 1]) K.ring(g, K.finish(BARK), 0.17, 0.022, 0, 0.98, q * 0.13, Math.PI).scale.y = 1.4;
}

export function sales(root, view) {
  const { finish, slab, surf } = K;
  const back = K.layer(root, "back");
  const cast = K.layer(root, "cast");
  const front = K.layer(root, "front");
  const lights = [];
  const coral = surf("cloth", 0xffa08a, 0xf98d78, { scale: 1.1, rough: 0.95 });
  const cream = finish(0xfff1e0, 0.55);
  const teal = finish(0x2a9d96, 0.5);
  const gold = finish(0xf0bd55, 0.28, 0.45);
  K.floor(back, surf("terrazzo", 0xfff0e2, 0xff9f86, { scale: 2.6, rough: 0.18 }), -12, 12, -3.6, 7);
  K.wall(back, coral, -12, 0, 12, 10, -3.6, 0.35, []);
  // Arched niches with shelves
  const niche = (x, w, h, y0 = 0.9) => {
    const s = new K.Shape();
    s.moveTo(-w / 2, 0);
    s.lineTo(w / 2, 0);
    s.lineTo(w / 2, h);
    s.absarc(0, h, w / 2, 0, Math.PI);
    s.closePath();
    K.mesh(back, K.mold(s, 0.05, 0.02), finish(0xffe0cf, 0.9), x, y0, -3.36);
    for (const q of [-1, 1]) slab(back, cream, [x + (q * (w + 0.14)) / 2, y0 + h / 2, -3.2], [0.14, h, 0.5], 0.05);
    K.ring(back, cream, w / 2 + 0.07, 0.07, x, y0 + h, -3.2, Math.PI).scale.z = 3.4;
    lights.push(K.rectLight([x, y0 + h + w * 0.3, -2.95], [w * 0.7, 0, 0], [0, 0, -0.3], 0xfff0d4, 5));
  };
  niche(3.0, 2.3, 3.4);
  niche(6.1, 2.3, 3.4);
  niche(9.2, 2.3, 3.4);
  niche(-9.6, 2.3, 3.4);
  for (const x of [3.0, 6.1, 9.2, -9.6]) for (const y of [0.9, 2.3, 3.7]) slab(back, cream, [x, y, -3.1], [2.3, 0.1, 0.62], 0.03);
  [[2.5, 0.95, 0x2a9d96], [3.5, 0.95, 0xffc83d], [2.95, 2.35, 0xe8502f], [5.6, 0.95, 0xf4d8b8], [6.6, 0.95, 0xe8502f], [6.1, 3.75, 0x2a9d96], [9.0, 2.35, 0xffc83d], [-9.6, 2.35, 0xe8502f]].forEach(([x, y, c], i) => bag(back, x, y, -3.05, c, 0.92, (i % 3) * 0.2 - 0.2));
  hat(back, 5.65, 2.38, -3.0, 0xf6dca4);
  hat(back, 6.65, 2.38, -3.0, 0xfff1d6, 0.9);
  hat(back, 3.0, 3.78, -3.0, 0xf6dca4, 1.1);
  K.plant(back, 9.2, 3.75, -3.05, { s: 0.6, n: 11, arch: 1.3, potColor: 0x2a9d96 });
  // Clothes rail and mirror
  const rail = K.group(back, -5.6, 0, -2.4);
  for (const x of [-1.5, 1.5]) K.cyl(rail, gold, x, 1.55, 0, 0.04, 3.1);
  K.cyl(rail, gold, 0, 3.1, 0, 0.04, 3.1).rotation.z = Math.PI / 2;
  slab(rail, cream, [0, 0.12, 0], [3.4, 0.14, 0.8], 0.05);
  [0x2a9d96, 0xfff1e0, 0xffc83d, 0xe8502f, 0x7fc8d8, 0xfff1e0, 0xf56f8f].forEach((c, i) => {
    const g = K.group(rail, -1.15 + i * 0.38, 0, 0);
    g.rotation.y = 1.1;
    K.ring(g, gold, 0.07, 0.012, 0, 3.17, 0);
    const s = new K.Shape();
    s.moveTo(-0.16, 0);
    s.lineTo(0.16, 0);
    s.lineTo(0.62, -0.24);
    s.lineTo(0.5, -0.6);
    s.lineTo(0.36, -0.5);
    s.lineTo(0.46, -1.7 - (i % 3) * 0.14);
    s.lineTo(-0.46, -1.7 - (i % 3) * 0.14);
    s.lineTo(-0.36, -0.5);
    s.lineTo(-0.5, -0.6);
    s.lineTo(-0.62, -0.24);
    s.closePath();
    K.mesh(g, K.mold(s, 0.06, 0.03), finish(c, 0.85), 0, 3.0, 0);
  });
  slab(back, surf("stripe", 0xfff1e0, 0x2a9d96, { scale: 1.1, rough: 0.85 }), [0, 7.2, -2.7], [24, 0.7, 1.7], 0.06);
  K.plant(back, -2.4, 0, -2.5, { s: 1.7, n: 14, len: 1.2, potColor: 0xfff1e0, a: 0x62b06a, b: 0x2f7f5c, seed: 15 });
  K.rug(back, surf("cloth", 0xfff1e0, 0xffd9c4, { scale: 6, rough: 1 }), 3.6, 0.9, 4.4, 1.9, finish(0x2a9d96, 0.9));

  // Round display table with the gift
  const t = K.group(cast, 3.15, 0, 0.4);
  K.lathe(t, cream, [[0, 0], [0.7, 0], [0.7, 0.08], [0.34, 0.16], [0.3, 0.95], [0, 0.95]]);
  K.lathe(t, surf("marble", 0xffffff, 0xf0c8b8, { scale: 0.8, rough: 0.2 }), [[0, 0.95], [1.02, 0.95], [1.1, 1.0], [1.08, 1.07], [0, 1.07]]);
  bag(t, -0.3, 1.07, 0.1, 0xe8502f, 1.12, 0.12);
  const gift = K.group(t, 0.58, 1.07, 0.2);
  gift.rotation.y = -0.3;
  slab(gift, teal, [0, 0.2, 0], [0.46, 0.4, 0.46], 0.04);
  slab(gift, finish(0xffc83d, 0.45), [0, 0.2, 0], [0.1, 0.415, 0.475], 0.01);
  slab(gift, finish(0xffc83d, 0.45), [0, 0.2, 0], [0.475, 0.415, 0.1], 0.01);
  for (const q of [-1, 1]) {
    const b = K.ring(gift, finish(0xffc83d, 0.45), 0.09, 0.03, q * 0.09, 0.46, 0);
    b.rotation.z = q * 0.5;
  }
  K.pet(cast, "kiki", 1.15, 0, 0.75, 1.1, { turn: 0.28, look: [-0.08, 0.1, 0.05], arms: [0.2, 1.0], reach: [0, 0.6] });
  K.pet(cast, "mochi", 5.1, 0, 0.6, 1.08, { turn: -0.28, look: [-0.1, -0.1, -0.06], arms: [1.0, 0.2], reach: [0.6, 0] });
  shopper(cast, 6.45, 0.2, 0xe8502f, 1.05, -0.35);
  shopper(cast, 6.0, 1.5, 0xffc83d, 0.82, 0.2);
  shopper(front, -3.65, 4.4, 0x2a9d96, 1.5, 0.35);
  shopper(front, -2.75, 4.8, 0xffc83d, 0.95, -0.2);
  K.sprig(front, 4.75, 0.05, 4.2, { n: 8, len: 1.4, w: 0.24, from: -1, to: 0.7, a: 0x62b06a, b: 0x2f7f5c, seed: 33 });
  lights.push(K.rectLight([0, 8.4, 5], [0, -1.8, 3], [15, 0, 0], 0xfff2e4, 2.6));
  return {
    camera:
      view === "tall"
        ? { pos: [3.2, 2.7, 11.6], target: [3.2, 2.5, 0], fov: 37, focus: 11, aperture: 0.05 }
        : { pos: [0.4, 2.85, 12.8], target: [0.4, 2.95, 0], fov: 31, focus: 12.3, aperture: 0.07 },
    sun: { dir: [-0.55, 0.62, 0.62], color: K.rgb(0xffe3b4, 3.4), size: 0.03 },
    env: { top: [0.8, 0.82, 0.9], horizon: [1.0, 0.92, 0.86], bottom: [0.6, 0.5, 0.45] },
    lights,
  };
}
