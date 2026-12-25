// A recording booth: plum walls, foam wedges, one warm lamp and a big microphone.
import * as K from "../kit.js";

export function pronunciation(root, view) {
  const { finish, slab, surf } = K;
  const back = K.layer(root, "back");
  const cast = K.layer(root, "cast");
  const front = K.layer(root, "front");
  const lights = [];
  K.floor(back, surf("wood", 0x8a4a4f, 0x5c2c3a, { scale: 1.6, rough: 0.35 }), -12, 12, -3.4, 7);
  K.wall(back, surf("cloth", 0x6d3560, 0x5a2a52, { scale: 1.4, rough: 0.95 }), -12, 0, 12, 10, -3.4, 0.3);
  // Foam wedges in a checker of two directions
  const foam = [finish(0x8c4a78, 0.95), finish(0xc46a86, 0.95), finish(0x713a68, 0.95)];
  const r = K.rng(3);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) {
    const g = K.group(back, -7.4 + i * 1.24, 2.2 + j * 1.24, -3.2);
    if ((i + j) % 2) g.rotation.z = Math.PI / 2;
    const m = foam[Math.floor(r() * 3)];
    for (let k = 0; k < 4; k++) {
      const w = K.mesh(g, new K.CylinderGeometry(0.16, 0.16, 1.16, 3), m, -0.435 + k * 0.29, 0, 0.02);
      w.rotation.y = Math.PI / 6;
    }
  }
  slab(back, K.walnut(3, true), [0, 1.42, -3.15], [24, 0.12, 0.3], 0.03);
  slab(back, surf("wood", 0x6c3646, 0x4a2233, { scale: 2.2 }), [0, 0.7, -3.2], [24, 1.4, 0.1], 0.02);
  // Ring light: the signature shape
  K.ring(back, K.glow(0xffb48a, 5, false), 1.5, 0.055, 5.35, 4.2, -2.7);
  K.ring(back, finish(0x3b1c38, 0.4), 1.5, 0.12, 5.35, 4.2, -2.82);
  lights.push(K.rectLight([5.35, 4.2, -2.5], [2.4, 0, 0], [0, 2.4, 0], 0xff9f7a, 3.2));
  // Rack of tapes, plant, speaker
  K.shelfUnit(back, K.walnut(4), [-9.6, 0.05, -7.5, 4.6], -2.75, 0.8, 1, 4);
  for (let y = 0; y < 4; y++) K.bookRow(back, -9.5, -7.6, 0.1 + y * 1.137, -2.75, 0.85, y + 2, { colors: [0xff9f7a, 0xffd77a, 0x7fc0d8, 0xf6e3e8, 0xc46a86] });
  const speaker = (p, x, z, s, turn) => {
    const g = K.group(p, x, 0, z);
    g.scale.setScalar(s);
    g.rotation.y = turn;
    slab(g, K.walnut(5), [0, 1.1, 0], [1.2, 2.2, 0.9], 0.08);
    for (const [y, q] of [[0.75, 0.42], [1.62, 0.24]]) {
      K.ring(g, finish(0xffbf7a, 0.35, 0.3), q, 0.04, 0, y, 0.46);
      K.oval(g, finish(0x2c1a2e, 0.7), 0, y, 0.43, q * 0.94, q * 0.94, 0.06);
      K.oval(g, finish(0x4b2a48, 0.4), 0, y, 0.47, q * 0.34, q * 0.34, 0.09);
    }
  };
  speaker(back, 7.0, -2.2, 1.25, -0.35);
  K.plant(back, -6.3, 0, -2.3, { s: 1.6, n: 14, len: 1.2, potColor: 0xff9f7a, a: 0x5c8f6a, b: 0x2f5a52, seed: 19 });
  K.rug(back, surf("cloth", 0xe88a7a, 0xd6705f, { scale: 6, rough: 1 }), 3.2, 0.8, 4.2, 2.0, finish(0xffd77a, 0.9));

  // Kiki at the big microphone, Milo listening
  const mic = K.group(cast, 2.85, 0, 1.05);
  const metal = finish(0xffd9a8, 0.25, 0.4);
  K.lathe(mic, metal, [[0, 0], [0.5, 0], [0.5, 0.05], [0.1, 0.13], [0, 0.14]]);
  K.cyl(mic, metal, 0, 0.85, 0, 0.045, 1.6);
  const cradle = K.ring(mic, metal, 0.42, 0.04, 0, 2.05, 0, Math.PI);
  cradle.rotation.z = Math.PI;
  K.mesh(mic, new K.CapsuleGeometry(0.29, 0.42, 12, 36), finish(0xef5548, 0.32), 0, 2.22, 0);
  for (const y of [2.06, 2.18, 2.3, 2.42]) K.ring(mic, metal, 0.293, 0.016, 0, y, 0).rotation.x = Math.PI / 2;
  K.ring(mic, metal, 0.3, 0.032, 0, 1.98, 0).rotation.x = Math.PI / 2;
  K.pet(cast, "milo", 0.95, 0, 0.7, 1.12, { turn: 0.3, look: [-0.2, 0.1, 0.05], arms: [0.3, 1.3], reach: [0.2, 0.3] });
  K.pet(cast, "kiki", 4.75, 0, 0.6, 1.1, { turn: -0.3, look: [-0.1, -0.1, 0.08], arms: [0.9, 0.25], reach: [0.5, 0] });
  // Sound rings floating off the microphone
  for (let i = 0; i < 3; i++) {
    const a = K.ring(cast, K.glow([0xffd77a, 0xff9f7a, 0xf56f8f][i], 1.3, false), 0.62 + i * 0.3, 0.032 - i * 0.004, 2.85, 2.26, 1.0, 1.15);
    a.rotation.z = Math.PI / 2 - 0.575;
  }
  const lamp = K.pendant(cast, 2.85, 5.2, 0.8, { top: 10, color: 0xffbf7a, r: 0.56 });
  lights.push(K.sphereLight(lamp.at, lamp.bulb, 0xffc79a, 1150));
  K.stool(cast, -0.8, 0.2, { h: 1.0, color: 0xffbf7a });
  K.books(cast, -0.8, 1.02, 0.2, [0xef5548, 0x7fc0d8], 0.62);
  speaker(front, -4.0, 4.2, 0.7, 0.5);
  K.sprig(front, 4.7, 0.0, 4.3, { n: 8, len: 1.5, w: 0.24, from: -1, to: 0.7, a: 0x5c8f6a, b: 0x2f5a52, seed: 23 });
  lights.push(K.rectLight([0, 8.2, 5], [0, -1.8, 3], [15, 0, 0], 0xffcfd0, 2.3));
  lights.push(K.rectLight([-8, 4, 4], [2, 0, -3], [0, 4, 0], 0xa58cff, 0.8));
  return {
    camera:
      view === "tall"
        ? { pos: [2.85, 2.7, 11.6], target: [2.85, 2.5, 0], fov: 36, focus: 10.8, aperture: 0.05 }
        : { pos: [0.3, 2.85, 12.8], target: [0.3, 2.95, 0], fov: 31, focus: 12, aperture: 0.07 },
    env: { top: [0.3, 0.2, 0.34], horizon: [0.5, 0.32, 0.4], bottom: [0.28, 0.14, 0.18] },
    lights,
  };
}
