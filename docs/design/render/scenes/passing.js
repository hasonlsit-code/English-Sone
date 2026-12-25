// Things that pass in front of the lens and hide the change of place. All on the "cast" layer, so they come out cut out.
import * as K from "../kit.js";
import { airliner } from "./travel.js";

const day = { top: [0.8, 0.9, 1.1], horizon: [1, 0.96, 0.92], bottom: [0.7, 0.66, 0.62] };
const straight = (w, z = 40, y = 0) => ({ pos: [0, y, z], target: [0, y, 0], fov: (2 * Math.atan(w / 2 / z) * 180) / Math.PI });

export function jet(root) {
  const cast = K.layer(root, "cast");
  const g = airliner(cast, 0.25, -0.1, 0, 1, 0.42, 0xf26a21, false);
  g.rotation.z = 0.1;
  g.rotation.x = 0.1;
  return {
    camera: { pos: [0, 0.6, 30], target: [0, 0, 0], fov: 6.6 },
    sun: { dir: [-0.5, 0.7, 0.6], color: K.rgb(0xffcf9f, 4), size: 0.05 },
    env: { top: [0.75, 0.75, 1], horizon: [1, 0.8, 0.75], bottom: [0.9, 0.65, 0.6] },
  };
}

/** The airport bus: from the airport to town. */
export function bus(root) {
  const { finish, slab } = K;
  const cast = K.layer(root, "cast");
  const yellow = finish(0xffbf2e, 0.28);
  const cream = finish(0xfff3df, 0.35);
  slab(cast, yellow, [0, 0.1, 0], [15.4, 6.1, 3], 0.6);
  slab(cast, cream, [0, 2.85, 0.02], [14.6, 0.75, 2.98], 0.34);
  slab(cast, finish(0xf26a21, 0.3), [0, -1.35, 0.04], [15.44, 0.42, 3], 0.05);
  slab(cast, finish(0xf26a21, 0.3), [0, -1.95, 0.04], [15.44, 0.12, 3], 0.05);
  // Window band with rounded panes, passengers inside
  const xs = [-5.7, -2.55, 0.6, 3.75];
  for (const x of xs) {
    slab(cast, finish(0x5a3220, 0.4), [x, 0.95, 1.5], [2.95, 2.5, 0.1], 0.05);
    slab(cast, K.surf("glow", 0x7fc7d8, 0xd9f1f0, { rect: [-0.4, 2.2, 0, 0] }), [x, 0.95, 1.53], [2.72, 2.27, 0.08], 0.04);
  }
  slab(cast, finish(0x5a3220, 0.4), [6.55, 0.25, 1.5], [1.7, 4.0, 0.1], 0.05);
  slab(cast, K.surf("glow", 0x7fc7d8, 0xd9f1f0, { rect: [-1.8, 2.2, 0, 0] }), [6.55, 0.25, 1.53], [1.5, 3.8, 0.08], 0.04);
  slab(cast, finish(0x5a3220, 0.4), [6.55, 0.25, 1.56], [0.07, 3.8, 0.08], 0.03);
  const rider = (name, x, turn, arms) => K.pet(cast, name, x, -1.1, 1.75, 1.16, { turn, look: [-0.05, 0.1, 0.05], arms });
  rider("milo", 0.6, 0.12, [0.2, 1.5]);
  // Sill hides the riders' feet
  for (const x of xs) slab(cast, yellow, [x, -0.72, 2.1], [3.1, 0.95, 1.6], 0.12);
  slab(cast, yellow, [0, -0.72, 1.9], [12.9, 0.8, 1.9], 0.12);
  slab(cast, finish(0xf26a21, 0.3), [-1, -1.35, 1.9], [12.9, 0.42, 1.92], 0.1);
  for (const x of [-4.6, 4.3]) {
    const w = K.group(cast, x, -2.75, 2.3);
    K.cyl(w, finish(0x2c211d, 0.75), 0, 0, 0, 1.15, 0.9, 1.15, 64).rotation.x = Math.PI / 2;
    K.cyl(w, cream, 0, 0, 0.44, 0.62, 0.1, 0.62, 48).rotation.x = Math.PI / 2;
    K.cyl(w, finish(0xf26a21, 0.3), 0, 0, 0.5, 0.24, 0.1, 0.24, 32).rotation.x = Math.PI / 2;
    K.ring(w, finish(0xe09a14, 0.35), 1.36, 0.16, 0, 0, 0.1, Math.PI);
  }
  slab(cast, finish(0x5a3220, 0.5), [0, -2.85, 0.4], [15, 0.4, 2.6], 0.15);
  K.oval(cast, K.glow(0xfff1c0, 3, false), 7.66, -0.95, 1.1, 0.16, 0.3, 0.3);
  return {
    camera: { pos: [0, -0.35, 60], target: [0, -0.35, 0], fov: 7.35 },
    lights: [K.rectLight([-3, 9, 12], [0, -4, 5], [18, 0, 0], 0xfff4e4, 3.2)],
    sun: { dir: [-0.4, 0.75, 0.75], color: K.rgb(0xffe2b8, 1.6), size: 0.12 },
    env: day,
  };
}

/** One lift door, brass lines on bottle green. The page mirrors it for the other side. */
export function lift(root) {
  const cast = K.layer(root, "cast");
  const green = K.finish(0x1f5a4a, 0.3);
  const brass = K.finish(0xe8b24c, 0.24, 0.6);
  K.slab(cast, green, [0, 0, 0], [6, 7.4, 0.2], 0.02);
  K.slab(cast, brass, [2.93, 0, 0.08], [0.14, 7.4, 0.16], 0.03);
  // A half sunrise that becomes whole when the doors meet
  for (let i = 0; i < 4; i++) K.ring(cast, brass, 0.75 + i * 0.62, 0.05, 2.9, -0.6, 0.12, Math.PI / 2).rotation.z = Math.PI / 2;
  for (let i = 1; i <= 7; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 16;
    const len = 1.3;
    const g = K.group(cast, 2.9 + Math.cos(a) * 3.35, -0.6 + Math.sin(a) * 3.35, 0.12);
    g.rotation.z = a - Math.PI / 2;
    K.slab(g, brass, [0, 0, 0], [0.07, len, 0.08], 0.03);
  }
  K.mesh(cast, new K.CylinderGeometry(0.42, 0.42, 0.14, 48, 1), brass, 2.9, -0.6, 0.1).rotation.x = Math.PI / 2;
  K.slab(cast, brass, [0, -0.62, 0.11], [6, 0.09, 0.1], 0.03);
  for (let i = 0; i < 9; i++) K.slab(cast, K.finish(0x26695a, 0.35), [-2.75 + i * 0.66, -2.2, 0.1], [0.5, 2.7, 0.12], 0.05);
  for (let i = 0; i < 9; i++) K.slab(cast, brass, [-2.42 + i * 0.66, -2.2, 0.1], [0.03, 2.7, 0.1], 0.01);
  K.slab(cast, brass, [0, -3.62, 0.1], [6, 0.12, 0.12], 0.03);
  K.slab(cast, brass, [0, 3.62, 0.1], [6, 0.12, 0.12], 0.03);
  return {
    camera: straight(7, 30),
    lights: [K.rectLight([-4, 5, 7], [2, -3, 3], [6, 0, 0], 0xfff1d8, 3), K.rectLight([4, 0, 9], [0, 6, 0], [-1.6, 0, 0], 0xffffff, 3)],
    env: { top: [0.8, 0.85, 0.85], horizon: [0.9, 0.85, 0.75], bottom: [0.4, 0.35, 0.3] },
  };
}

export function curtain(root) {
  const cast = K.layer(root, "cast");
  K.pleats(cast, K.surf("cloth", 0xa6e4d6, 0x92d8c8, { scale: 1.2, rough: 0.85 }), -6, 6, -5, 5, 0, 13, 0.3);
  return {
    camera: straight(8.2, 30),
    lights: [K.rectLight([-9, 5, 7], [0, -3, 3], [5, 0, 3], 0xffffff, 6)],
    env: { top: [0.8, 0.95, 0.95], horizon: [0.75, 0.86, 0.84], bottom: [0.5, 0.62, 0.6] },
  };
}

/** An umbrella seen from above. */
export function umbrella(root) {
  const cast = K.layer(root, "cast");
  const n = 8;
  const colors = [K.surf("cloth", 0xf26a21, 0xe85a14, { scale: 1.5, rough: 0.5 }), K.surf("cloth", 0xfff3df, 0xfbe6c4, { scale: 1.5, rough: 0.5 })];
  for (let i = 0; i < n; i++) {
    const g = new K.PlaneGeometry(1, 1, 24, 24);
    const v = g.getAttribute("position");
    for (let k = 0; k < v.count; k++) {
      const u = v.getX(k) + 0.5;
      const t = v.getY(k) + 0.5;
      const a = ((i + u) / n) * Math.PI * 2;
      const sag = Math.sin(u * Math.PI);
      const r = t * 3 * (1 - 0.1 * sag * t * t);
      v.setXYZ(k, Math.cos(a) * r, Math.sin(a) * r, 1.25 * (1 - t * t) - 0.2 * sag * t);
    }
    g.computeVertexNormals();
    K.mesh(cast, g, colors[i % 2]);
    const a = (i / n) * Math.PI * 2;
    K.cord(cast, K.finish(0xb8430f, 0.5), 0.018, [0, 0.35, 0.7, 1].map((t) => [Math.cos(a) * 3 * t, Math.sin(a) * 3 * t, 1.25 * (1 - t * t) + 0.01]));
    K.oval(cast, K.finish(0xffd77a, 0.3, 0.3), Math.cos(a) * 3.02, Math.sin(a) * 3.02, 0, 0.06);
  }
  K.oval(cast, K.finish(0x5a3220, 0.4), 0, 0, 1.3, 0.16, 0.16, 0.16);
  const r = K.rng(9);
  for (let i = 0; i < 90; i++) {
    const a = r() * 6.283;
    const t = 0.12 + 0.68 * Math.sqrt(r());
    const s = 0.02 + r() * 0.03;
    K.oval(cast, K.finish(0xe8f2ff, 0.05), Math.cos(a) * 3 * t, Math.sin(a) * 3 * t, 1.25 * (1 - t * t) - 0.12 * t, s, s, s * 0.6);
  }
  return {
    camera: straight(6.3, 40),
    lights: [K.rectLight([-6, 6, 8], [3, -3, 1], [4, 4, 0], 0xfff0dc, 4)],
    env: { top: [0.5, 0.55, 0.8], horizon: [0.85, 0.7, 0.62], bottom: [0.5, 0.4, 0.4] },
  };
}
