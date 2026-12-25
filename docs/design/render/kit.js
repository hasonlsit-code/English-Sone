// Props for the story scenes. Everything stands on y = 0; one unit is about half a companion's height.
import {
  BoxGeometry,
  BufferGeometry,
  CapsuleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  Float32BufferAttribute,
  LatheGeometry,
  MeshStandardMaterial,
  PlaneGeometry,
  Shape,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
} from "three";
import { makePet } from "../../../src/components/three/petModel.ts";
import { box, cord, finish, group, makeOval, mesh, mold } from "../../../src/components/three/shapes.ts";

export { box, cord, finish, group, mesh, mold };
export const oval = makeOval();
export const V = (...a) => new Vector3(...a);

/** Seeded random, so a scene renders the same every time. */
export function rng(seed) {
  let a = seed * 7919 + 13;
  return () => {
    a = (a * 1664525 + 1013904223) >>> 0;
    return a / 4294967296;
  };
}

const TYPES = { wood: 1, tile: 2, view: 3, terrazzo: 4, marble: 5, stripe: 6, cloth: 7, brick: 8, leaf: 9, glass: 10, lamp: 11, check: 12, view2: 13, glow: 14, facade: 15 };

/** A surface with a procedural pattern. `b` is its second colour. */
export function surf(type, a, b, { scale = 1, rough = 0.7, turn = false, metal = 0, rect, ratio } = {}) {
  const m = new MeshStandardMaterial({ color: a, roughness: rough, metalness: metal });
  m.userData = { type: TYPES[type], color2: new Color(b ?? a), scale, turn, rect, ratio };
  return m;
}
export const glass = (tint = 0xeaf6ff) => surf("glass", tint, tint, { rough: 0.02 });
/** Light-emitting surface: `lamp` ones are paired with a light in the scene, so they only show. */
export function glow(color, power, paired = true) {
  const m = new MeshStandardMaterial({ color: 0x000000, emissive: color, emissiveIntensity: power });
  m.userData = { type: paired ? TYPES.lamp : 0 };
  return m;
}
export const rgb = (hex, k = 1) => {
  const c = new Color(hex);
  return [c.r * k, c.g * k, c.b * k];
};
export const sphereLight = (at, radius, hex, k) => ({ at, radius, color: rgb(hex, k) });
/** A soft box. The light leaves along u × v. */
export const rectLight = (at, u, v, hex, k) => ({ at, u, v, color: rgb(hex, k) });

export const cyl = (p, m, x, y, z, r1, h, r2 = r1, seg = 40) =>
  mesh(p, new CylinderGeometry(r1, r2, h, seg), m, x, y, z);
export const slab = (p, m, at, size, bevel = 0.03) => box(p, m, at, size, Math.min(bevel, Math.min(...size) * 0.48));
export const lathe = (p, m, pts, x = 0, y = 0, z = 0) =>
  mesh(p, new LatheGeometry(pts.map(([a, b]) => new Vector2(a, b)), 48), m, x, y, z);
export const ring = (p, m, r, t, x, y, z, arc = Math.PI * 2) => mesh(p, new TorusGeometry(r, t, 12, 48, arc), m, x, y, z);

export function layer(root, name) {
  const g = group(root);
  g.userData.layer = name;
  return g;
}
export const ghost = (node) => {
  node.userData.ghost = true;
  return node;
};

/* ------------------------------------------------------------ rooms */

/** A wall in the XY plane at z, with rectangular openings [x0, y0, x1, y1]. */
export function wall(p, m, x0, y0, x1, y1, z, thick, holes = []) {
  const xs = [...new Set([x0, x1, ...holes.flatMap((h) => [h[0], h[2]])])].sort((a, b) => a - b);
  for (let i = 0; i < xs.length - 1; i++) {
    const cx = (xs[i] + xs[i + 1]) / 2;
    const cuts = holes.filter((h) => h[0] < cx && h[2] > cx).sort((a, b) => a[1] - b[1]);
    let y = y0;
    for (const [, lo, , hi] of [...cuts, [0, y1, 0, y1]]) {
      if (lo > y + 1e-4) {
        mesh(p, new BoxGeometry(xs[i + 1] - xs[i], lo - y, thick), m, cx, (y + lo) / 2, z);
      }
      y = hi;
    }
  }
}
export const floor = (p, m, x0, x1, z0, z1, y = 0) =>
  mesh(p, new BoxGeometry(x1 - x0, 0.2, z1 - z0), m, (x0 + x1) / 2, y - 0.1, (z0 + z1) / 2);
export const side = (p, m, x, y0, y1, z0, z1, t = 0.2) =>
  mesh(p, new BoxGeometry(t, y1 - y0, z1 - z0), m, x, (y0 + y1) / 2, (z0 + z1) / 2);

export function windowFrame(p, m, [x0, y0, x1, y1], z, cols, rows, bar = 0.09, pane = glass()) {
  const w = x1 - x0;
  const h = y1 - y0;
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  for (const x of [x0, x1]) slab(p, m, [x, cy, z], [bar * 2, h + bar * 2, 0.34], 0.03);
  for (const y of [y0, y1]) slab(p, m, [cx, y, z], [w + bar * 2, bar * 2, 0.36], 0.03);
  for (let i = 1; i < cols; i++) slab(p, m, [x0 + (w * i) / cols, cy, z], [bar, h, 0.16], 0.02);
  for (let i = 1; i < rows; i++) slab(p, m, [cx, y0 + (h * i) / rows, z], [w, bar, 0.16], 0.02);
  if (pane) ghost(mesh(p, new PlaneGeometry(w, h), pane, cx, cy, z));
}
/** The painted valley (or another picture) seen outside. Never blocks light. */
export function backdrop(p, [x0, y0, x1, y1], z, power = 1, type = "view") {
  const m = surf(type, new Color(power, power, power), 0, { rect: [x0, y0, x1 - x0, y1 - y0] });
  return ghost(mesh(p, new PlaneGeometry(x1 - x0, y1 - y0), m, (x0 + x1) / 2, (y0 + y1) / 2, z));
}

/* ------------------------------------------------------------ plants */

/** One geometry with many small bent leaves around an ellipsoid. */
function leaves(count, seed, [rx, ry, rz], size, droop = 0.2) {
  const r = rng(seed);
  const pos = [];
  const nor = [];
  const c = V();
  const n = V();
  const t = V();
  const b = V();
  for (let i = 0; i < count; i++) {
    const z = r() * 2 - 1;
    const a = r() * Math.PI * 2;
    const q = Math.sqrt(1 - z * z);
    n.set(q * Math.cos(a), z, q * Math.sin(a));
    const depth = 0.72 + 0.34 * r();
    c.set(n.x * rx * depth, n.y * ry * depth, n.z * rz * depth);
    t.set(r() - 0.5, r() - 0.5 - droop, r() - 0.5).cross(n).normalize();
    b.copy(n).cross(t).addScaledVector(n, 0.55 * (r() - 0.2)).normalize();
    const s = size * (0.65 + 0.7 * r());
    const p = (u, v, w) => V().copy(c).addScaledVector(t, u * s).addScaledVector(b, v * s).addScaledVector(n, w * s);
    const base = p(0, -1, -0.1);
    const tip = p(0, 1.05, -0.35);
    const l = p(-0.52, 0, 0.12);
    const m = p(0, 0.05, 0.3);
    const k = p(0.52, 0, 0.12);
    const soft = V().copy(n).multiplyScalar(1.2);
    for (const tri of [[base, m, l], [base, k, m], [l, m, tip], [m, k, tip]]) {
      const e = V().copy(tri[1]).sub(tri[0]).cross(V().copy(tri[2]).sub(tri[0])).normalize();
      for (const v of tri) {
        pos.push(v.x, v.y, v.z);
        const f = V().copy(e).add(soft).normalize();
        nor.push(f.x, f.y, f.z);
      }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new Float32BufferAttribute(nor, 3));
  return g;
}
export function bush(p, x, y, z, r, a = 0x6faa2c, b = 0x3f7a22, seed = 1, leaf = 0.12) {
  const g = group(p, x, y, z);
  const m = surf("leaf", a, b, { scale: 2.2 / r, rough: 0.62 });
  const core = surf("leaf", b, 0x2c5a1a, { scale: 3, rough: 0.9 });
  const q = rng(seed);
  for (const [ox, oy, oz, s] of [[0, 0, 0, 1], [0.62, -0.16, 0.12, 0.68], [-0.6, -0.12, 0.16, 0.72], [0.1, 0.42, -0.1, 0.7]]) {
    const R = r * s;
    oval(g, core, ox * r, oy * r, oz * r, R * 0.8, R * 0.76, R * 0.8);
    mesh(g, leaves(Math.round(210 * s * s * (r / leaf / 7) ** 1.6), seed + q() * 99, [R, R * 0.92, R], leaf), m, ox * r, oy * r, oz * r);
  }
  return g;
}
export function tree(p, x, z, h, r, a, b, seed = 1, trunk = 0x7b4a2c) {
  const g = group(p, x, 0, z);
  cyl(g, surf("cloth", trunk, 0x5a3220, { scale: 4 }), 0, h / 2, 0, h * 0.035, h, h * 0.06, 14);
  bush(g, 0, h + r * 0.35, 0, r, a, b, seed, r * 0.16);
  return g;
}
export function cypress(p, x, z, h, a = 0x4d7f38, b = 0x2c5426, seed = 4) {
  const g = group(p, x, 0, z);
  oval(g, surf("leaf", b, 0x1f3f1c, { scale: 4 }), 0, h * 0.52, 0, h * 0.1, h * 0.46, h * 0.1);
  mesh(g, leaves(500, seed, [h * 0.125, h * 0.52, h * 0.125], h * 0.03, 0.6), surf("leaf", a, b, { scale: 3 / h }), 0, h * 0.52, 0);
  return g;
}

function bladeShape(w, h) {
  const s = new Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(w, h * 0.2, w * 0.9, h * 0.7, 0, h);
  s.bezierCurveTo(-w * 0.9, h * 0.7, -w, h * 0.2, 0, 0);
  return s;
}
/** Bends a flat blade so it arches like a real leaf. */
function blade(w, h, arch, thick = 0.012) {
  const g = mold(bladeShape(w, h), thick, 0.008);
  const v = g.getAttribute("position");
  for (let i = 0; i < v.count; i++) {
    const t = v.getY(i) / h;
    v.setZ(i, v.getZ(i) + arch * t * t * h - Math.abs(v.getX(i)) * 0.35);
    v.setY(i, v.getY(i) * (1 - 0.32 * arch * t));
  }
  g.computeVertexNormals();
  return g;
}
export function pot(p, m, x, y, z, r, h) {
  const g = group(p, x, y, z);
  lathe(g, m, [[0, 0], [r * 0.72, 0], [r * 0.78, 0.03], [r, h * 0.92], [r * 1.05, h], [r * 0.94, h], [r * 0.9, h * 0.88], [0, h * 0.86]]);
  oval(g, finish(0x4a2d1c, 1), 0, h * 0.86, 0, r * 0.86, 0.03, r * 0.86);
  return g;
}
/** A leafy pot plant: `n` arching blades. */
export function plant(p, x, y, z, { s = 1, n = 11, potColor = 0xf2e2cc, a = 0x4f9a3c, b = 0x2f6f33, w = 0.2, len = 1.1, seed = 3, arch = 0.8 } = {}) {
  const g = group(p, x, y, z);
  g.scale.setScalar(s);
  pot(g, finish(potColor, 0.5), 0, 0, 0, 0.36, 0.52);
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const m = surf("leaf", i % 3 ? a : b, i % 3 ? b : a, { scale: 1.6, rough: 0.42 });
    const k = i / n;
    const L = len * (0.7 + 0.5 * r());
    const leaf = mesh(g, blade(w * (0.8 + 0.5 * r()), L, arch * (0.5 + k)), m, 0, 0.44, 0);
    leaf.rotation.order = "YXZ";
    leaf.rotation.set(0.1 + 0.75 * k, i * 2.4, (r() - 0.5) * 0.3);
  }
  return g;
}
/** Loose foreground leaves for framing a shot. */
export function sprig(p, x, y, z, { s = 1, n = 7, a = 0x4f9a3c, b = 0x2f6f33, w = 0.22, len = 1.4, from = -1, to = 1, tilt = 0, arch = 0.6, seed = 5 } = {}) {
  const g = group(p, x, y, z);
  g.scale.setScalar(s);
  g.rotation.z = tilt;
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const m = surf("leaf", i % 2 ? a : b, i % 2 ? b : a, { scale: 1.2, rough: 0.4 });
    const leaf = mesh(g, blade(w * (0.8 + 0.5 * r()), len * (0.75 + 0.5 * r()), arch), m, 0, 0, (r() - 0.5) * 0.3);
    leaf.rotation.order = "ZXY";
    leaf.rotation.set((r() - 0.3) * 0.5, (r() - 0.5) * 1.2, -(from + ((to - from) * i) / (n - 1)));
  }
  return g;
}

/* ------------------------------------------------------------ furniture and small things */

const BARK = 0x5a3220;
export const walnut = (scale = 3, turn = false) => surf("wood", 0x9a5a34, 0x5f3219, { scale, turn, rough: 0.45 });
export const oak = (scale = 3, turn = false) => surf("wood", 0xe0ac6c, 0xb97c42, { scale, turn, rough: 0.5 });

export function roundTable(p, x, z, { r = 0.8, h = 1.02, top = walnut(4), leg = finish(0x4a2d1c, 0.4), base = 0.4 } = {}) {
  const g = group(p, x, 0, z);
  lathe(g, top, [[0, h - 0.09], [r * 0.9, h - 0.09], [r, h - 0.06], [r, h - 0.02], [r * 0.985, h], [0, h]]);
  cyl(g, leg, 0, h / 2, 0, 0.065, h - 0.1);
  lathe(g, leg, [[0, 0.06], [0.08, 0.1], [base * 0.9, 0.05], [base, 0.02], [base, 0], [0, 0]]);
  return g;
}
export function chair(p, x, z, turn, { seat = finish(0xd9622b, 0.6), frame = oak(6), h = 0.68, w = 0.72, back = 0.8 } = {}) {
  const g = group(p, x, 0, z);
  g.rotation.y = turn;
  slab(g, seat, [0, h, 0], [w, 0.14, w], 0.06);
  for (const a of [-1, 1]) for (const b of [-1, 1]) cyl(g, frame, a * w * 0.4, h / 2, b * w * 0.4, 0.045, h, 0.032, 12);
  for (const a of [-1, 1]) cyl(g, frame, a * w * 0.4, h + back / 2, -w * 0.44, 0.04, back, 0.04, 12).rotation.x = 0.1;
  slab(g, seat, [0, h + back * 0.72, -w * 0.49], [w * 0.98, back * 0.48, 0.1], 0.05).rotation.x = -0.1;
  return g;
}
export function stool(p, x, z, { h = 0.95, color = 0xd9622b, leg = finish(BARK, 0.4) } = {}) {
  const g = group(p, x, 0, z);
  lathe(g, finish(color, 0.5), [[0, h - 0.14], [0.3, h - 0.14], [0.36, h - 0.08], [0.34, h], [0, h + 0.02]]);
  for (let i = 0; i < 4; i++) {
    const a = i * 1.57 + 0.78;
    cord(g, leg, 0.032, [[Math.cos(a) * 0.2, h - 0.12, Math.sin(a) * 0.2], [Math.cos(a) * 0.28, h / 2, Math.sin(a) * 0.28], [Math.cos(a) * 0.34, 0, Math.sin(a) * 0.34]]);
  }
  ring(g, leg, 0.29, 0.02, 0, h * 0.36, 0).rotation.x = Math.PI / 2;
  return g;
}
export function mug(p, x, y, z, { color = 0xfffaf1, band, s = 1, saucer = true, drink = 0x7a4322, turn = 0 } = {}) {
  const g = group(p, x, y, z);
  g.scale.setScalar(s);
  g.rotation.y = turn;
  const china = finish(color, 0.3);
  if (saucer) lathe(g, china, [[0, 0], [0.13, 0], [0.24, 0.035], [0.245, 0.045], [0.13, 0.022], [0, 0.02]]);
  lathe(g, china, [[0, 0.02], [0.1, 0.02], [0.14, 0.05], [0.165, 0.15], [0.17, 0.25], [0.155, 0.25], [0.15, 0.15], [0, 0.1]]);
  cyl(g, finish(drink, 0.3), 0, 0.222, 0, 0.152, 0.01);
  oval(g, finish(0xfff0d8), 0.01, 0.228, 0.01, 0.075, 0.004, 0.06);
  ring(g, china, 0.065, 0.02, 0.19, 0.15, 0);
  if (band) ring(g, finish(band, 0.4), 0.16, 0.012, 0, 0.19, 0).rotation.x = Math.PI / 2;
  return g;
}
export function steam(p, x, y, z, h = 0.5) {
  const m = finish(0xffffff, 1);
  m.emissive.setHex(0xfff0dc);
  m.emissiveIntensity = 0.25;
  cord(p, m, 0.014, [[x, y, z], [x + 0.05, y + h * 0.3, z], [x - 0.04, y + h * 0.65, z], [x + 0.03, y + h, z]]);
}
export function pendant(p, x, y, z, { top = 6, color = 0xf26a21, r = 0.42, inside = 0xffe2b0, power = 9, bulb = 0.13 } = {}) {
  const g = group(p, x, y, z);
  cyl(g, finish(0x33211a, 0.5), 0, (top - y) / 2 + r * 0.7, 0, 0.018, top - y, 0.018, 8);
  lathe(g, finish(color, 0.35), [[0.05, r * 0.95], [0.1, r * 0.9], [r * 0.45, r * 0.72], [r * 0.85, r * 0.3], [r, 0], [r * 0.97, 0]]);
  lathe(g, finish(inside, 0.5), [[r * 0.96, 0.004], [r * 0.82, r * 0.29], [r * 0.42, r * 0.69], [0.02, r * 0.86]]);
  oval(g, glow(0xffc27a, power), 0, r * 0.16, 0, bulb);
  return { at: [x, y + r * 0.16, z], bulb };
}
const BOOKS = [0xd9502f, 0x2f7fb5, 0xf2b338, 0x4f8f4a, 0xf4e3c8, 0x8a4a7a, 0xef8354, 0x27566b, 0xb9402a, 0x86b8a5];
export function bookRow(p, x0, x1, y, z, h, seed, { depth = 0.42, colors = BOOKS, gap = 0.08 } = {}) {
  const r = rng(seed);
  let x = x0;
  while (x < x1 - 0.05) {
    const w = 0.07 + r() * 0.09;
    if (x + w > x1) break;
    const bh = h * (0.7 + 0.28 * r());
    const lean = r() < 0.12 ? -0.16 : 0;
    const b = slab(p, finish(colors[Math.floor(r() * colors.length)], 0.6), [x + w / 2 + (lean ? 0.05 : 0), y + bh / 2, z], [w - 0.008, bh, depth * (0.8 + 0.2 * r())], 0.012);
    b.rotation.z = lean;
    x += w + (lean ? 0.1 : 0) + (r() < gap ? 0.16 : 0);
  }
}
export function shelfUnit(p, m, [x0, y0, x1, y1], z, d, cols, rows, t = 0.07) {
  for (let i = 0; i <= cols; i++) slab(p, m, [x0 + ((x1 - x0) * i) / cols, (y0 + y1) / 2, z], [t, y1 - y0, d], 0.015);
  for (let i = 0; i <= rows; i++) slab(p, m, [(x0 + x1) / 2, y0 + ((y1 - y0) * i) / rows, z], [x1 - x0 + t, t, d], 0.015);
}
export function books(p, x, y, z, colors = [0xd9502f, 0x2f7fb5, 0xf2b338], s = 1, turn = 0.2) {
  const g = group(p, x, y, z);
  g.scale.setScalar(s);
  colors.forEach((c, i) => {
    const b = group(g, 0, 0.065 + i * 0.125, 0);
    b.rotation.y = turn * (i % 2 ? -1 : 1) + i * 0.1;
    const w = 0.74 - i * 0.05;
    slab(b, finish(c, 0.5), [0, 0.052, 0], [w, 0.022, 0.52], 0.01);
    slab(b, finish(c, 0.5), [0, -0.052, 0], [w, 0.022, 0.52], 0.01);
    slab(b, finish(c, 0.5), [-w / 2 + 0.012, 0, 0], [0.024, 0.12, 0.52], 0.01);
    slab(b, finish(0xfff3df, 0.8), [0.015, 0, 0], [w - 0.05, 0.09, 0.49], 0.008);
  });
  return g;
}
export function frame(p, x, y, z, w, h, color, inner, rim = 0.06) {
  slab(p, color, [x, y, z], [w, h, 0.08], 0.02);
  slab(p, inner, [x, y, z + 0.035], [w - rim * 2, h - rim * 2, 0.03], 0.005);
}
export function clock(p, x, y, z, r = 0.42, rim = 0xd9622b, [h, m] = [9, 0]) {
  const g = group(p, x, y, z);
  cyl(g, finish(rim, 0.4), 0, 0, 0, r, 0.1).rotation.x = Math.PI / 2;
  cyl(g, finish(0xfffaf1, 0.5), 0, 0, 0.03, r * 0.86, 0.08).rotation.x = Math.PI / 2;
  const hand = (len, w, a) => {
    const q = group(g, 0, 0, 0.085);
    q.rotation.z = -a;
    slab(q, finish(0x2b1a12, 0.5), [0, len / 2 - 0.03, 0], [w, len, 0.02], 0.008);
  };
  hand(r * 0.45, 0.05, ((h + m / 60) / 12) * Math.PI * 2);
  hand(r * 0.66, 0.035, (m / 60) * Math.PI * 2);
  for (let i = 0; i < 12; i++) oval(g, finish(0x7a5a45), Math.sin(i * 0.5236) * r * 0.72, Math.cos(i * 0.5236) * r * 0.72, 0.075, 0.016, 0.016, 0.01);
  oval(g, finish(rim), 0, 0, 0.1, 0.035, 0.035, 0.02);
}
export function suitcase(p, x, z, { s = 1, turn = 0, color = 0xffbf2e, strap = BARK, handle = true } = {}) {
  const g = group(p, x, 0, z);
  g.scale.setScalar(s);
  g.rotation.y = turn;
  slab(g, finish(color, 0.36), [0, 0.62, 0], [0.86, 1.05, 0.44], 0.13);
  for (const i of [-1, 1]) slab(g, finish(strap, 0.5), [i * 0.23, 0.62, 0], [0.08, 1.07, 0.462], 0.02);
  for (const i of [-1, 1]) slab(g, finish(0xffe6a6, 0.3, 0.4), [i * 0.23, 0.8, 0.235], [0.12, 0.08, 0.02], 0.01);
  for (const a of [-1, 1]) for (const b of [-1, 1]) oval(g, finish(0x33211a, 0.4), a * 0.32, 0.06, b * 0.14, 0.05, 0.065, 0.065);
  if (handle) {
    for (const a of [-1, 1]) cyl(g, finish(0xb8b2aa, 0.3, 0.6), a * 0.15, 1.3, -0.1, 0.018, 0.4, 0.018, 8);
    slab(g, finish(strap, 0.5), [0, 1.5, -0.1], [0.38, 0.08, 0.08], 0.035);
  }
  return g;
}
export function rug(p, m, x, z, rx, rz, edge) {
  const g = group(p, x, 0.012, z);
  const d = mesh(g, new CylinderGeometry(1, 1, 0.024, 64), m);
  d.scale.set(rx, 1, rz);
  if (edge) {
    const e = mesh(g, new TorusGeometry(1, 0.03, 8, 64), edge, 0, 0.01);
    e.rotation.x = Math.PI / 2;
    e.scale.set(rx, rz, 0.6);
  }
}
/** A pleated curtain in the XY plane. */
export function pleats(p, m, x0, x1, y0, y1, z, folds, depth = 0.12, gather = 0) {
  const g = new PlaneGeometry(x1 - x0, y1 - y0, folds * 12, 10);
  const v = g.getAttribute("position");
  for (let i = 0; i < v.count; i++) {
    const u = v.getX(i) / (x1 - x0) + 0.5;
    const h = v.getY(i) / (y1 - y0) + 0.5;
    v.setZ(i, Math.sin(u * folds * Math.PI * 2 + Math.sin(h * 3 + u * 9) * 0.35) * depth * (0.75 + 0.5 * (1 - h)) + Math.sin(u * 13) * 0.03);
    if (gather) v.setX(i, v.getX(i) * (1 - gather * Math.sin(h * Math.PI) ** 2));
  }
  g.computeVertexNormals();
  return mesh(p, g, m, (x0 + x1) / 2, (y0 + y1) / 2, z);
}
export function cloud(p, x, y, z, s, m, seed = 1, n = 16) {
  const g = group(p, x, y, z);
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const a = (i / (n - 1)) * 2 - 1;
    const hgt = (1 - a * a) * 0.9;
    const q = s * (0.32 + 0.3 * r() + hgt * 0.24);
    oval(g, m, a * s * 1.7 + (r() - 0.5) * s * 0.3, r() * hgt * s * 0.95, (r() - 0.5) * s * 0.9, q, q * 0.88, q * 0.9);
  }
  return g;
}

/* ------------------------------------------------------------ companions */

export const CREW = {
  kiki: { species: "owl", name: "Kiki", color: "cream", accessory: "scarf", aura: "books" },
  milo: { species: "fox", name: "Milo", color: "tangerine", accessory: "headphones", aura: "stars" },
  mochi: { species: "cat", name: "Mochi", color: "honey", accessory: "glasses", aura: "fireflies" },
  bo: { species: "dragon", name: "Bơ", color: "emerald", accessory: "crown", aura: "flames" },
};
/** pose: { turn, look: [x, y, z], arms: [left, right], reach: [left, right], blink } */
export function pet(p, name, x, y, z, s = 1, { turn = 0, look = [-0.08, 0, 0], arms = [0.12, 0.12], reach = [0, 0], tail = 0, blink = 1 } = {}) {
  const holder = group(p, x, y + 1.046 * s, z);
  holder.scale.setScalar(s);
  holder.rotation.y = turn;
  const m = makePet(CREW[name]);
  holder.add(m.root);
  m.head.rotation.set(...look);
  m.arms.forEach((arm, k) => {
    arm.rotation.z = (k ? 1 : -1) * arms[k];
    arm.rotation.x = -reach[k];
  });
  m.tail.rotation.z = tail;
  for (const e of m.eyes) e.scale.y = blink;
  holder.updateMatrixWorld(true);
  return { holder, ...m };
}
export { BoxGeometry, CapsuleGeometry, Color, ConeGeometry, CylinderGeometry, PlaneGeometry, Shape, SphereGeometry, TorusGeometry };
