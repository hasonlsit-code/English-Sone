// A bank hall on a crisp morning: cream marble, bottle green, brass, tall arched windows.
import * as K from "../kit.js";

function arch(p, m, x, y0, w, h, z, depth = 0.4, t = 0.16) {
  for (const q of [-1, 1]) K.slab(p, m, [x + (q * (w + t)) / 2, y0 + h / 2, z], [t, h, depth], 0.03);
  K.ring(p, m, w / 2 + t / 2, t / 2, x, y0 + h, z, Math.PI).scale.z = depth / t;
}

export function banking(root, view) {
  const { finish, slab, surf } = K;
  const back = K.layer(root, "back");
  const cast = K.layer(root, "cast");
  const front = K.layer(root, "front");
  const lights = [];
  const marble = surf("marble", 0xf7f0e2, 0xdcccae, { scale: 0.32, rough: 0.3 });
  const green = finish(0x1f5a4a, 0.42);
  const brass = finish(0xe0a63c, 0.26, 0.55);
  K.floor(back, surf("check", 0xf6eedd, 0x2f6b59, { scale: 0.72, rough: 0.14 }), -12, 12, -4, 7);
  // Wall with three tall arched windows on the left, calm marble on the right
  const xs = [-7.4, -4.4, -1.4];
  const w = 1.9;
  K.wall(back, marble, -12, 0, 12, 10, -4, 0.5, xs.map((x) => [x - w / 2, 1.5, x + w / 2, 5.95]));
  for (const x of xs) {
    // Fill the square corners so each opening is a real arch.
    const s = new K.Shape();
    s.moveTo(-w / 2, 0);
    s.absarc(0, 0, w / 2, Math.PI, 0, true);
    s.lineTo(w / 2, w / 2 + 0.03);
    s.lineTo(-w / 2, w / 2 + 0.03);
    s.closePath();
    K.mesh(back, K.mold(s, 0.42, 0.01), marble, x, 5.0, -4);
    arch(back, brass, x, 1.5, w - 0.1, 3.5, -3.8, 0.3, 0.1);
    for (const q of [-0.32, 0.32]) slab(back, brass, [x + q, 3.6, -3.95], [0.05, 4.3, 0.08], 0.01);
    for (const y of [2.7, 3.85, 5]) slab(back, brass, [x, y, -3.95], [w, 0.05, 0.08], 0.01);
    slab(back, marble, [x, 1.42, -3.6], [w + 0.6, 0.18, 0.7], 0.05);
    K.ghost(K.mesh(back, new K.PlaneGeometry(w, 4.5), K.glass(0xf3ffff), x, 3.7, -4.05));
  }
  slab(back, green, [0, 0.6, -3.72], [24, 1.2, 0.12], 0.02);
  slab(back, brass, [0, 1.22, -3.7], [24, 0.06, 0.18], 0.02);
  slab(back, marble, [0, 7.3, -3.6], [24, 0.36, 0.7], 0.08);
  for (const x of [-9, -5.9, -2.9, 0.35]) {
    slab(back, marble, [x, 4.2, -3.62], [0.62, 6.0, 0.36], 0.08);
    slab(back, brass, [x, 7.0, -3.6], [0.78, 0.14, 0.5], 0.04);
    slab(back, brass, [x, 1.36, -3.6], [0.78, 0.12, 0.5], 0.04);
  }
  K.backdrop(back, [-17, -2.6, 9, 12.4], -14, 1.5);
  for (const [x, z, h] of [[-8.5, -9, 3.6], [-3.1, -10, 3.1], [-0.4, -8.6, 3.4]]) K.cypress(back, x, z, h, 0x5c9a4a, 0x36692f, h * 10).position.y = -0.6;
  K.bush(back, -5.6, 0.4, -8.4, 1.0, 0x7dbb4a, 0x4a8a34, 5);
  // Vault door, half in frame on the far right
  const v = K.group(back, 8.6, 3.0, -3.55);
  K.cyl(v, finish(0xcfd6cf, 0.3, 0.35), 0, 0, 0, 1.75, 0.5, 1.75, 72).rotation.x = Math.PI / 2;
  K.ring(v, brass, 1.62, 0.09, 0, 0, 0.25);
  K.ring(v, green, 1.1, 0.13, 0, 0, 0.27);
  for (let i = 0; i < 12; i++) K.oval(v, brass, Math.cos(i * 0.5236) * 1.38, Math.sin(i * 0.5236) * 1.38, 0.27, 0.075, 0.075, 0.05);
  for (let i = 0; i < 5; i++) {
    const g = K.group(v, 0, 0, 0.42);
    g.rotation.z = i * 1.2566;
    K.cyl(g, brass, 0, 0.34, 0, 0.04, 0.68);
    K.oval(g, brass, 0, 0.7, 0, 0.09);
  }
  K.oval(v, brass, 0, 0, 0.42, 0.19, 0.19, 0.14);

  // Counter: Bơ behind, Milo on a step in front
  const c = K.group(cast, -5.0, 0, -0.9);
  slab(c, green, [0, 0.72, 0], [6.4, 1.44, 1.05], 0.08);
  for (let i = 0; i < 6; i++) {
    slab(c, brass, [-2.62 + i * 1.05, 0.75, 0.52], [0.86, 0.94, 0.04], 0.03);
    slab(c, finish(0x2a6e5b, 0.45), [-2.62 + i * 1.05, 0.75, 0.535], [0.8, 0.88, 0.05], 0.03);
  }
  slab(c, marble, [0, 1.5, 0.02], [6.7, 0.16, 1.35], 0.06);
  slab(c, brass, [0, 0.08, 0.05], [6.5, 0.16, 1.1], 0.04);
  K.pet(cast, "bo", -5.0, 0.44, -2.15, 1.06, { turn: 0.22, look: [-0.02, 0.1, -0.05], arms: [0.2, 0.55], reach: [0.2, 0.7] });
  // Banker's lamp, coins, form and pen
  const lamp = K.group(cast, -6.75, 1.58, -0.8);
  K.cyl(lamp, brass, 0, 0.04, 0, 0.2, 0.07, 0.24);
  K.cyl(lamp, brass, 0, 0.42, 0, 0.028, 0.74);
  const shade = K.mesh(lamp, new K.CapsuleGeometry(0.17, 0.5, 10, 32), finish(0x2f8a6a, 0.2), 0, 0.82, 0.1);
  shade.rotation.z = Math.PI / 2;
  shade.scale.set(1, 1, 1.1);
  const coin = finish(0xffbf2e, 0.28, 0.3);
  const edge = finish(0xe89a14, 0.32, 0.3);
  [[-3.2, 7], [-2.86, 4], [-3.02, 2]].forEach(([x, n], k) => {
    for (let i = 0; i < n; i++) K.cyl(cast, i % 2 ? edge : coin, x + Math.sin(i * 2.4 + x) * 0.012, 1.61 + i * 0.06, -0.75 + k * 0.14, 0.155, 0.054);
  });
  const form = K.group(cast, -4.35, 1.59, -0.5);
  form.rotation.y = 0.16;
  slab(form, finish(0xfffaf1, 0.7), [0, 0, 0], [0.62, 0.02, 0.78], 0.006);
  for (let i = 0; i < 4; i++) slab(form, finish(0xb9cfc3, 0.7), [-0.04, 0.011, -0.26 + i * 0.13], [0.42, 0.006, 0.035], 0.002);
  const step = K.slab(cast, surf("wood", 0xc98a4b, 0x9c6332, { scale: 3, turn: true }), [-2.4, 0.16, 0.95], [1.9, 0.32, 1.3], 0.08);
  void step;
  const milo = K.pet(cast, "milo", -2.45, 0.32, 0.95, 1.06, { turn: -0.36, look: [-0.14, -0.1, 0.06], arms: [0.95, 0.15], reach: [0.95, 0] });
  const pen = K.group(milo.arms[0], -0.02, -0.5, 0.2);
  pen.rotation.set(0.5, 0, 0.5);
  K.cyl(pen, finish(0x2b4fa8, 0.3), 0, 0, 0, 0.03, 0.5, 0.012, 12);
  K.suitcase(cast, -0.75, 0.35, { turn: -0.35, s: 0.98 });
  // Rope posts lead out of the picture
  for (const x of [1.4, 4.0, 6.6]) {
    K.cyl(cast, brass, x, 0.62, -0.6, 0.05, 1.24);
    K.lathe(cast, brass, [[0, 0], [0.3, 0], [0.28, 0.05], [0.07, 0.11], [0, 0.12]], x, 0, -0.6);
    K.oval(cast, brass, x, 1.3, -0.6, 0.1);
  }
  for (const x of [1.4, 4.0]) K.cord(cast, finish(0xb23a2a, 0.7), 0.05, [[x, 1.12, -0.6], [x + 0.6, 0.84, -0.6], [x + 1.3, 0.74, -0.6], [x + 2, 0.84, -0.6], [x + 2.6, 1.12, -0.6]]);

  K.plant(front, 4.1, -0.35, 4.3, { s: 1.5, n: 15, len: 1.35, w: 0.26, potColor: 0x1f5a4a, a: 0x4f9a5c, b: 0x2a6a4c, seed: 14 });
  K.sprig(front, -4.6, 0.1, 4.6, { n: 7, len: 1.4, w: 0.2, from: -0.6, to: 0.9, a: 0x4f9a5c, b: 0x2a6a4c, seed: 31 });

  lights.push(K.rectLight([0, 8.4, 5], [0, -1.8, 3], [15, 0, 0], 0xfff2dc, 2.1));
  lights.push(K.rectLight([-4.4, 3.8, -3.5], [8, 0, 0], [0, 4.6, 0], 0xf4f6e8, 1.3));
  return {
    camera:
      view === "tall"
        ? { pos: [-3.7, 2.7, 11.6], target: [-3.7, 2.45, 0], fov: 33, focus: 11.4, aperture: 0.05 }
        : { pos: [-0.4, 2.85, 12.8], target: [-0.4, 2.9, 0], fov: 31, focus: 12.4, aperture: 0.07 },
    sun: { dir: [-0.5, 0.62, -0.62], color: K.rgb(0xffe6b4, 9), size: 0.02 },
    env: { top: [0.75, 0.85, 0.9], horizon: [0.9, 0.9, 0.84], bottom: [0.5, 0.5, 0.42] },
    lights,
    images: [{ src: "/valley.webp", crop: [330, 60, 700, 420], filter: "saturate(.9) brightness(1.08)" }],
  };
}
