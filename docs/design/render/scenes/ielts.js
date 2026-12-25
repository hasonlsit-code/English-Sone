// An old library in late golden light: books to the ceiling, green lamps, a table for the speaking test.
import * as K from "../kit.js";

export function ielts(root, view) {
  const { finish, slab, surf } = K;
  const back = K.layer(root, "back");
  const cast = K.layer(root, "cast");
  const front = K.layer(root, "front");
  const lights = [];
  const oak = surf("wood", 0xa86434, 0x74401f, { scale: 2.2, rough: 0.42 });
  const oakX = surf("wood", 0xa86434, 0x74401f, { scale: 2.2, rough: 0.42, turn: true });
  const brass = finish(0xe0a63c, 0.26, 0.55);
  K.floor(back, surf("wood", 0xb06a36, 0x7d4422, { scale: 1.5, rough: 0.22 }), -12, 12, -4, 7);
  const win = [-5.6, 1.7, -1.6, 7.6];
  K.wall(back, surf("cloth", 0x3f5a3f, 0x2f4a36, { scale: 1.4, rough: 0.95 }), -12, 0, 12, 10, -4, 0.35, [win]);
  K.windowFrame(back, oak, win, -3.85, 4, 5, 0.05, K.glass(0xfff0cc));
  slab(back, oakX, [-3.6, 1.55, -3.5], [4.7, 0.18, 1.0], 0.05);
  slab(back, finish(0xb8432c, 0.85), [-3.6, 1.72, -3.45], [4.2, 0.2, 0.85], 0.09);
  K.backdrop(back, [-17, -2, 7, 12], -15, 1.5);
  // Shelves
  const shelf = (x0, x1, y1, seed) => {
    const rows = Math.round(y1 / 1.12);
    K.shelfUnit(back, oak, [x0, 0.1, x1, y1], -3.45, 0.8, Math.round((x1 - x0) / 1.9), rows, 0.09);
    slab(back, surf("wood", 0x7d4422, 0x552c14, { scale: 2 }), [(x0 + x1) / 2, y1 / 2, -3.78], [x1 - x0, y1, 0.05], 0.01);
    const n = Math.round((x1 - x0) / 1.9);
    const w = (x1 - x0) / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) {
      const y = 0.15 + (j * (y1 - 0.1)) / rows;
      const k = (i * 7 + j * 5 + seed) % 11;
      if (k === 3) K.plant(back, x0 + (i + 0.5) * w, y, -3.35, { s: 0.55, n: 10, arch: 1.3, potColor: 0xf2e2cc, seed: i + j });
      else K.bookRow(back, x0 + i * w + 0.07, x0 + (i + (k === 6 ? 0.62 : 1)) * w - 0.06, y, -3.38, 0.98, i * 13 + j * 7 + seed, { depth: 0.55, colors: [0xb9402a, 0x2f6b59, 0xd9a03a, 0xf0dcb8, 0x7a3b25, 0x35607a, 0xd9752f, 0x5a7a3a] });
      if (k === 6) K.oval(back, finish(0x4a86a8, 0.35), x0 + (i + 0.8) * w, y + 0.32, -3.3, 0.24);
    }
    slab(back, oakX, [(x0 + x1) / 2, y1 + 0.08, -3.4], [x1 - x0 + 0.3, 0.2, 1.0], 0.05);
  };
  shelf(-11.6, -6.1, 7.9, 2);
  shelf(-1.1, 10.4, 7.9, 9);
  // Ladder
  const lad = K.group(back, 7.7, 0, -2.45);
  lad.rotation.x = -0.12;
  for (const x of [-0.36, 0.36]) K.cyl(lad, oak, x, 3.3, 0, 0.05, 6.6);
  for (let i = 0; i < 11; i++) K.cyl(lad, brass, 0, 0.5 + i * 0.58, 0, 0.032, 0.72).rotation.z = Math.PI / 2;
  K.rug(back, surf("cloth", 0xb8432c, 0x8f2f22, { scale: 5, rough: 1 }), 3.4, 0.7, 4.8, 2.2, finish(0xe0a63c, 0.8));

  // Examiner's table
  const t = K.group(cast, 3.4, 0, 0.35);
  slab(t, surf("wood", 0x8f4e26, 0x5f3015, { scale: 1.6, turn: true, rough: 0.25 }), [0, 1.16, 0], [4.4, 0.15, 1.7], 0.06);
  for (const x of [-1.85, 1.85]) for (const z of [-0.6, 0.6]) K.lathe(t, oak, [[0, 0], [0.09, 0], [0.12, 0.1], [0.07, 0.25], [0.13, 0.6], [0.09, 0.95], [0.12, 1.1], [0, 1.1]], x, 0, z);
  slab(t, oakX, [0, 0.98, 0.74], [3.6, 0.22, 0.08], 0.03);
  K.pet(cast, "kiki", 4.95, 0.62, -0.9, 1.06, { turn: -0.24, look: [-0.02, -0.08, 0.06], arms: [0.6, 0.25], reach: [0.75, 0.4] });
  K.pet(cast, "mochi", 1.75, 0.62, -0.85, 1.06, { turn: 0.24, look: [-0.12, 0.08, -0.06], arms: [0.25, 1.2], reach: [0.5, 0.6] });
  for (const [x, c] of [[4.95, 0x2f6b59], [1.75, 0xb8432c]]) {
    slab(cast, finish(c, 0.7), [x, 1.35, -1.62], [1.5, 2.1, 0.18], 0.09);
    slab(cast, finish(c, 0.7), [x, 0.56, -1.0], [1.4, 0.2, 1.2], 0.08);
  }
  const lamp = K.group(t, 0.15, 1.24, -0.25);
  K.cyl(lamp, brass, 0, 0.04, 0, 0.22, 0.07, 0.26);
  K.cyl(lamp, brass, 0, 0.42, 0, 0.03, 0.76);
  const shade = K.mesh(lamp, new K.CapsuleGeometry(0.17, 0.56, 10, 32), finish(0x2f9a72, 0.2), 0, 0.84, 0.06);
  shade.rotation.z = Math.PI / 2;
  K.oval(lamp, K.glow(0xffd28a, 6), 0, 0.68, 0.06, 0.24, 0.05, 0.08);
  lights.push(K.sphereLight([3.55, 1.9, 0.16], 0.07, 0xffc98a, 420));
  K.books(t, -1.55, 1.235, 0.12, [0x2f6b59, 0xd9a03a, 0xb9402a], 0.86);
  // Cue card and pencil
  const card = K.group(t, -0.55, 1.24, 0.42);
  card.rotation.y = 0.16;
  slab(card, finish(0xfffaf1, 0.7), [0, 0, 0], [0.78, 0.02, 0.54], 0.006);
  for (let i = 0; i < 4; i++) slab(card, finish(i ? 0xcdb58c : 0xb8432c, 0.7), [i ? 0 : -0.1, 0.012, -0.17 + i * 0.11], [i ? 0.6 : 0.4, 0.006, 0.03], 0.002);
  const hour = K.group(t, 1.05, 1.24, 0.35);
  for (const y of [0.03, 0.58]) K.cyl(hour, brass, 0, y, 0, 0.18, 0.05);
  for (const a of [0, 2.09, 4.19]) K.cyl(hour, brass, Math.cos(a) * 0.14, 0.3, Math.sin(a) * 0.14, 0.014, 0.54);
  const sand = finish(0xf2c04e, 0.8);
  K.mesh(hour, new K.ConeGeometry(0.1, 0.16, 24), sand, 0, 0.14, 0);
  K.mesh(hour, new K.ConeGeometry(0.09, 0.14, 24), sand, 0, 0.4, 0).rotation.x = Math.PI;
  K.books(front, -3.3, 0.35, 4.3, [0xb9402a, 0x35607a, 0xd9a03a, 0x2f6b59], 1.15, 0.12);
  K.sprig(front, 4.8, 0.1, 4.2, { n: 8, len: 1.4, w: 0.2, from: -1, to: 0.7, a: 0x5c8f4a, b: 0x2f5a3a, seed: 27 });
  lights.push(K.rectLight([0, 8.6, 5], [0, -1.8, 3], [15, 0, 0], 0xffdca8, 1.8));
  lights.push(K.rectLight([-3.6, 4.6, -3.4], [3.8, 0, 0], [0, 5.6, 0], 0xffd592, 3));
  return {
    camera:
      view === "tall"
        ? { pos: [3.4, 2.8, 11.8], target: [3.4, 2.6, 0], fov: 33, focus: 11.6, aperture: 0.05 }
        : { pos: [0.4, 2.9, 12.8], target: [0.4, 3.0, 0], fov: 31, focus: 12.6, aperture: 0.07 },
    sun: { dir: [-0.75, 0.52, -0.62], color: K.rgb(0xffbe62, 13), size: 0.02 },
    env: { top: [0.5, 0.4, 0.3], horizon: [0.75, 0.55, 0.36], bottom: [0.4, 0.24, 0.12] },
    lights,
    images: [{ src: "/valley.webp", crop: [330, 60, 700, 420], filter: "saturate(1) brightness(1.02)", wash: [["multiply", [[0, "#ffd9a0"], [1, "#ffcf8a"]]]] }],
  };
}
