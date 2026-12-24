import {
  CatmullRomCurve3,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  RingGeometry,
  SphereGeometry,
  TubeGeometry,
  Vector3,
  type BufferGeometry,
  type ColorRepresentation,
  type Material,
  type Object3D,
  type Shape,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

type Point = [number, number, number];

export const finish = (color: ColorRepresentation, roughness = 0.55, metalness = 0) =>
  new MeshStandardMaterial({ color, roughness, metalness });

export function group(parent: Object3D, x = 0, y = 0, z = 0) {
  const node = new Group();
  node.position.set(x, y, z);
  parent.add(node);
  return node;
}

export function mesh(
  parent: Object3D,
  geometry: BufferGeometry,
  material: Material,
  x = 0,
  y = 0,
  z = 0,
) {
  const node = new Mesh(geometry, material);
  node.position.set(x, y, z);
  parent.add(node);
  return node;
}

// Keep shared geometry local to one disposable model.
export function makeOval() {
  const fine = new SphereGeometry(1, 40, 28);
  const small = new SphereGeometry(1, 20, 14);
  return (
    parent: Object3D,
    mat: Material,
    x: number,
    y: number,
    z: number,
    rx: number,
    ry = rx,
    rz = rx,
  ) => {
    const node = mesh(parent, Math.max(rx, ry, rz) > 0.25 ? fine : small, mat, x, y, z);
    node.scale.set(rx, ry, rz);
    return node;
  };
}

// Bake soft occlusion into the vertices of a single part, keeping the shared sphere intact.
export function shade(
  node: Mesh<BufferGeometry, Material>,
  amount: (x: number, y: number, z: number) => number,
) {
  node.geometry = node.geometry.clone();
  node.material = node.material.clone();
  node.material.vertexColors = true;
  const pos = node.geometry.getAttribute("position");
  const colors: number[] = [];
  for (let i = 0; i < pos.count; i++) {
    const occlusion = amount(pos.getX(i), pos.getY(i), pos.getZ(i));
    colors.push(1 - occlusion * 0.85, 1 - occlusion, 1 - occlusion);
  }
  node.geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
}

export function box(parent: Object3D, mat: Material, at: Point, size: Point, bevel: number) {
  return mesh(parent, new RoundedBoxGeometry(...size, 2, bevel), mat, ...at);
}

export function cord(parent: Object3D, mat: Material, radius: number, points: Point[]) {
  const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)));
  return mesh(parent, new TubeGeometry(curve, points.length * 5, radius, 8), mat);
}

export function mold(shape: Shape, depth: number, bevel: number) {
  return new ExtrudeGeometry(shape, {
    depth,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 5,
    curveSegments: 10,
  }).translate(0, 0, -depth / 2);
}

// A feathered disc for contact shadows and light falloff without a texture or shadow pass.
export function falloff(
  parent: Object3D,
  color: number,
  opacity: number,
  at: Point,
  rx: number,
  ry: number,
) {
  const geo = new RingGeometry(0, 1, 48, 16);
  const positions = geo.getAttribute("position");
  const colors: number[] = [];
  for (let i = 0; i < positions.count; i++) {
    const r2 = positions.getX(i) ** 2 + positions.getY(i) ** 2;
    colors.push(1, 1, 1, Math.max(0, 1 - r2) ** 3);
  }
  geo.setAttribute("color", new Float32BufferAttribute(colors, 4));
  const mat = new MeshBasicMaterial({
    color,
    opacity,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
  });
  const disc = mesh(parent, geo, mat, ...at);
  disc.scale.set(rx, ry, 1);
  return disc;
}
