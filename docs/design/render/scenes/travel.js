// Airport hall just after sunrise: long peach light, lavender shade, a plane waiting outside.
import * as K from "../kit.js";

export function airliner(p, x, y, z, s, turn, trim = 0xf26a21, gear = true) {
  const g = K.group(p, x, y, z);
  g.scale.setScalar(s);
  g.rotation.y = turn;
  const white = K.finish(0xfffaf1, 0.3);
  const paint = K.finish(trim, 0.35);
  const body = K.mesh(g, new K.CapsuleGeometry(0.5, 4.4, 16, 40), white);
  body.rotation.z = Math.PI / 2;
  K.slab(g, paint, [0, -0.1, 0], [4.6, 0.09, 1.012], 0.02);
  K.oval(g, K.finish(0x22315c, 0.15), 2.46, 0.2, 0, 0.2, 0.12, 0.42);
  for (let i = 0; i < 15; i++) for (const q of [-1, 1]) K.slab(g, K.finish(0x2a3a6a, 0.2), [-1.75 + i * 0.26, 0.13, q * 0.482], [0.12, 0.16, 0.03], 0.012);
  const wing = new K.Shape();
  wing.moveTo(-0.5, 0);
  wing.lineTo(0.5, 0);
  wing.lineTo(-0.5, 2.7);
  wing.lineTo(-0.95, 2.7);
  wing.closePath();
  for (const q of [-1, 1]) {
    const w = K.mesh(g, K.mold(wing, 0.05, 0.03), white, 0.1, -0.2, q * 0.35);
    w.rotation.x = (q * Math.PI) / 2 - q * 0.08;
    const t = K.mesh(g, K.mold(wing, 0.05, 0.03), white, -2.35, 0.12, q * 0.1);
    t.scale.setScalar(0.42);
    t.rotation.x = (q * Math.PI) / 2;
    const e = K.mesh(g, new K.CapsuleGeometry(0.2, 0.45, 8, 24), paint, 0.2, -0.5, q * 1.35);
    e.rotation.z = Math.PI / 2;
    K.oval(g, K.finish(0x22315c, 0.3), 0.6, -0.5, q * 1.35, 0.03, 0.15, 0.15);
  }
  const fin = K.mesh(g, K.mold(wing, 0.05, 0.03), paint, -2.35, 0.3, 0);
  fin.scale.setScalar(0.52);
  if (gear) for (const [a, b] of [[1.7, 0], [-0.3, 0.35], [-0.3, -0.35]]) {
    K.cyl(g, K.finish(0x5b6078, 0.4), a, -0.75, b, 0.04, 0.4, 0.04, 8);
    K.cyl(g, K.finish(0x20263f, 0.6), a, -0.95, b, 0.13, 0.14, 0.13, 20).rotation.x = Math.PI / 2;
  }
  return g;
}

export function travel(root, view) {
  const { finish, slab, surf } = K;
  const back = K.layer(root, "back");
  const cast = K.layer(root, "cast");
  const front = K.layer(root, "front");
  const lights = [];
  // Hall
  K.floor(back, surf("terrazzo", 0xe6dbe6, 0xf0b08f, { scale: 3.4, rough: 0.16 }), -12, 12, -4, 7);
  const steel = finish(0x8f93bd, 0.35, 0.1);
  const win = [-11, 0.35, 11, 6.8];
  K.wall(back, finish(0xdcc6d6, 0.8), -12, 0, 12, 9, -4, 0.3, [win]);
  for (let i = 0; i <= 8; i++) {
    const x = win[0] + (22 * i) / 8;
    slab(back, steel, [x, 3.6, -3.9], [0.13, 6.8, 0.4], 0.04);
  }
  slab(back, steel, [0, 4.7, -3.85], [22, 0.1, 0.24], 0.03);
  slab(back, finish(0xf6e7e0, 0.6), [0, 0.3, -3.6], [22, 0.16, 0.9], 0.05);
  K.ghost(K.mesh(back, new K.PlaneGeometry(22, 6.4), K.glass(0xffeedd), 0, 3.6, -4));
  // Curved ribs overhead
  for (let i = 0; i < 9; i++) {
    const x = -10 + i * 2.5;
    K.cord(back, finish(0xf4dfd6, 0.55), 0.1, [[x, 6.6, -3.8], [x, 7.5, -2.4], [x, 8.0, 0], [x, 8.1, 4]]);
  }
  // Outside: apron, plane, tower, valley at sunrise
  K.backdrop(back, [-21, -1.2, 19, 15.6], -22, 1.3);
  K.floor(back, finish(0xb59aa8, 0.6), -26, 26, -21.5, -4.2, -0.6);
  for (let i = 0; i < 9; i++) slab(back, finish(0xffe9c9, 0.6), [-14 + i * 3.4, -0.49, -8.2], [1.8, 0.02, 0.16], 0.01);
  airliner(back, -3.6, 0.95, -10.6, 1.32, 0.16);
  const tower = K.group(back, 5.6, -0.6, -15);
  K.cyl(tower, finish(0xf3dcd2, 0.6), 0, 2.4, 0, 0.34, 4.8, 0.5);
  K.cyl(tower, finish(0x3f4d84, 0.15), 0, 5.1, 0, 1.0, 0.75, 0.7, 10);
  K.cyl(tower, finish(0xf58e5a, 0.5), 0, 5.6, 0, 0.9, 0.24, 1.08, 10);
  K.cyl(tower, finish(0xf58e5a, 0.5), 0, 6.2, 0, 0.03, 1.1, 0.03, 8);
  // Waiting seats and a tall plant
  for (let i = 0; i < 4; i++) {
    const g = K.group(back, -8.6 + i * 1.02, 0, -2.1);
    slab(g, finish(0x6470b4, 0.5), [0, 0.62, 0], [0.92, 0.16, 0.86], 0.07);
    slab(g, finish(0x6470b4, 0.5), [0, 1.15, -0.44], [0.92, 0.9, 0.14], 0.07).rotation.x = -0.14;
  }
  slab(back, steel, [-7.07, 0.45, -2.15], [4.2, 0.1, 0.12], 0.03);
  for (const x of [-8.7, -5.4]) slab(back, steel, [x, 0.22, -2.15], [0.12, 0.44, 0.7], 0.03);
  K.plant(back, -3.7, 0, -2.6, { s: 1.75, n: 14, len: 1.2, potColor: 0xf6e7e0, a: 0x5c9a5b, b: 0x3a6f55, seed: 4 });

  // Check-in desk
  const desk = K.group(cast, 5.4, 0, -0.5);
  slab(desk, finish(0xfff3e8, 0.4), [0, 0.7, 0], [4.2, 1.4, 1.1], 0.16);
  slab(desk, finish(0xf26a21, 0.42), [0, 0.42, 0.53], [4.0, 0.34, 0.1], 0.05);
  slab(desk, surf("wood", 0xe2a86c, 0xc08549, { scale: 2, turn: true, rough: 0.4 }), [0, 1.44, 0], [4.5, 0.14, 1.34], 0.05);
  const screen = K.group(desk, 1.55, 1.5, 0.05);
  screen.rotation.y = 0.5;
  K.cyl(screen, steel, 0, 0.12, 0, 0.05, 0.24, 0.2);
  slab(screen, finish(0x4a5290, 0.35), [0, 0.55, 0], [0.98, 0.66, 0.08], 0.04);
  K.pet(cast, "kiki", 5.35, 0.46, -1.45, 1.1, { turn: -0.32, look: [0.0, -0.08, 0.05], arms: [0.55, 0.2], reach: [0.7, 0.2] });
  // Backdrop panel for the desk: blank, the page writes the words
  slab(cast, finish(0x3a4583, 0.45), [6.0, 3.72, -3.1], [4.6, 0.9, 0.16], 0.08);
  for (const x of [4.2, 7.8]) slab(cast, steel, [x, 1.9, -3.15], [0.1, 3.4, 0.1], 0.03);
  // Scale belt with the yellow suitcase
  slab(cast, finish(0x9aa0c9, 0.4), [1.75, 0.2, -0.75], [1.9, 0.4, 1.2], 0.1);
  slab(cast, finish(0x3a4166, 0.6), [1.75, 0.41, -0.75], [1.7, 0.05, 1.0], 0.02);
  const bag = K.suitcase(cast, 1.45, -0.7, { turn: 0.32, s: 1.1 });
  bag.position.y = 0.42;
  K.pet(cast, "milo", 2.6, 0, 1.35, 1.08, { turn: 0.3, look: [-0.16, 0.08, -0.07], arms: [0.14, 0.95], reach: [0, 0.75] });
  // Passport and boarding pass
  const pass = K.group(cast, 4.0, 1.53, 0.32);
  pass.rotation.y = -0.3;
  slab(pass, finish(0x2f8a6a, 0.5), [0, 0, 0], [0.32, 0.04, 0.44], 0.02);
  slab(pass, finish(0xfffaf1, 0.6), [0.46, -0.005, 0.02], [0.52, 0.02, 0.26], 0.006);
  slab(pass, finish(0xf26a21, 0.6), [0.66, 0.0, 0.02], [0.12, 0.022, 0.262], 0.006);
  // Queue posts
  for (const x of [-0.4, -2.6]) {
    K.cyl(cast, steel, x, 0.55, 0.1, 0.045, 1.1);
    K.cyl(cast, steel, x, 0.03, 0.1, 0.25, 0.06);
    K.oval(cast, finish(0xffbf2e, 0.35), x, 1.14, 0.1, 0.09);
  }
  K.cord(cast, finish(0xe85a3a, 0.6), 0.04, [[-2.6, 1.0, 0.1], [-2.0, 0.76, 0.1], [-1.5, 0.7, 0.1], [-1.0, 0.76, 0.1], [-0.4, 1.0, 0.1]]);

  const trolley = K.suitcase(front, -3.55, 4.6, { turn: 0.5, s: 1.0, color: 0x5a66b0, strap: 0xffc98a });
  trolley.position.y = 0.05;
  K.suitcase(front, -2.75, 4.9, { turn: -0.2, s: 0.66, color: 0xf0805f, strap: 0x5a2a1a }).position.y = 0.15;
  K.sprig(front, 4.75, 0.1, 4.4, { n: 9, len: 1.7, w: 0.24, from: -1.0, to: 0.7, a: 0x6aa866, b: 0x3f7a5c, seed: 6 });

  lights.push(K.rectLight([0, 7.9, 5], [0, -1.5, 3], [14, 0, 0], 0xffeade, 1.9));
  lights.push(K.rectLight([0, 3.6, -3.7], [20, 0, 0], [0, 6, 0], 0xffcdb0, 1.1));
  return {
    camera:
      view === "tall"
        ? { pos: [3.7, 2.6, 11.8], target: [3.7, 2.35, 0], fov: 33, focus: 10.6, aperture: 0.05 }
        : { pos: [0.4, 2.8, 12.8], target: [0.4, 2.85, 0], fov: 31, focus: 12, aperture: 0.07 },
    sun: { dir: [-0.62, 0.36, -0.72], color: K.rgb(0xffb27a, 7.5), size: 0.035 },
    env: { top: [0.62, 0.55, 0.78], horizon: [0.95, 0.8, 0.8], bottom: [0.5, 0.44, 0.52] },
    lights,
    images: [{
      src: "/valley.webp",
      crop: [0, 40, 1040, 470],
      filter: "saturate(.75) brightness(1.02)",
      wash: [["multiply", [[0, "#b59be0"], [0.45, "#ffd0c0"], [0.72, "#ffe0b8"], [1, "#d79ab0"]]], ["screen", [[0, "#30204a"], [0.55, "#6a3a2a"], [0.75, "#7a4420"], [1, "#2a1830"]]]],
    }],
  };
}
