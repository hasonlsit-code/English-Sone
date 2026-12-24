import { MeshBasicMaterial, Shape, TorusGeometry, type Scene } from "three";

import { box, falloff, finish, group, makeOval, mesh, mold } from "./shapes";
import { mountStage, type StageOptions } from "./stage";

function makeController(scene: Scene) {
  const pad = group(scene);
  const oval = makeOval();
  const shell = finish(0xfff5e7, 0.42);
  const grip = finish(0x302437, 0.45);
  const button = finish(0x473951, 0.36);
  const bevel = finish(0xff661a, 0.29, 0.08);
  const socket = finish(0x21192b, 0.56);
  const led = new MeshBasicMaterial({ color: 0x69fff1 });

  // Continuous arched bridge and swept hand grips, with separate front and rear shells.
  const outline = new Shape();
  outline.moveTo(0, 0.51);
  outline.bezierCurveTo(0.35, 0.51, 0.65, 0.63, 0.91, 0.55);
  outline.bezierCurveTo(1.23, 0.47, 1.39, -0.16, 1.39, -0.69);
  outline.bezierCurveTo(1.39, -1, 1.11, -1.02, 0.93, -0.81);
  outline.bezierCurveTo(0.58, -0.39, 0.52, -0.36, 0, -0.36);
  outline.bezierCurveTo(-0.52, -0.36, -0.58, -0.39, -0.93, -0.81);
  outline.bezierCurveTo(-1.11, -1.02, -1.39, -1, -1.39, -0.69);
  outline.bezierCurveTo(-1.39, -0.16, -1.23, 0.47, -0.91, 0.55);
  outline.bezierCurveTo(-0.65, 0.63, -0.35, 0.51, 0, 0.51);
  mesh(pad, mold(outline, 0.14, 0.135), grip, 0, -0.04, -0.16);
  mesh(pad, mold(outline, 0.05, 0.13), bevel, 0, 0, 0.02);
  mesh(pad, mold(outline, 0.08, 0.115), shell, 0, 0.015, 0.17);

  for (const s of [-1, 1]) {
    box(pad, grip, [s * 0.81, 0.65, -0.07], [0.59, 0.23, 0.37], 0.09).rotation.z = -s * 0.11;
    box(pad, button, [s * 0.22, 0.18, 0.33], [0.19, 0.08, 0.056], 0.035);
    const stick = group(pad, s * 0.43, -0.21, 0.32);
    falloff(stick, 0x512238, 0.68, [0.012, -0.027, 0.006], 0.424, 0.37);
    oval(stick, socket, 0, 0, 0, 0.239, 0.239, 0.066);
    mesh(stick, new TorusGeometry(0.205, 0.027, 10, 36), bevel, 0, 0, 0.032);
    oval(stick, grip, 0, 0, 0.105, 0.17, 0.17, 0.11);
    oval(stick, button, 0, 0, 0.182, 0.135, 0.135, 0.043);
  }
  box(pad, grip, [0, 0.415, 0.32], [0.56, 0.114, 0.04], 0.02);
  box(pad, led, [0, 0.42, 0.343], [0.44, 0.042, 0.012], 0.006);
  oval(pad, bevel, 0, -0.014, 0.32, 0.099, 0.099, 0.059);

  const cross = new Shape();
  const arm = 0.072;
  const edge = 0.255;
  cross.moveTo(-arm, edge);
  cross.lineTo(arm, edge);
  cross.lineTo(arm, arm);
  cross.lineTo(edge, arm);
  cross.lineTo(edge, -arm);
  cross.lineTo(arm, -arm);
  cross.lineTo(arm, -edge);
  cross.lineTo(-arm, -edge);
  cross.lineTo(-arm, -arm);
  cross.lineTo(-edge, -arm);
  cross.lineTo(-edge, arm);
  cross.lineTo(-arm, arm);
  cross.closePath();
  falloff(pad, 0x502739, 0.54, [-0.799, 0.112, 0.327], 0.511, 0.494);
  oval(pad, finish(0xd5bba8), -0.819, 0.14, 0.32, 0.337, 0.337, 0.022);
  mesh(pad, mold(cross, 0.055, 0.028), finish(0x392b43, 0.62), -0.819, 0.14, 0.38);

  [0xff3151, 0xffb500, 0x309aff, 0x12cd9e].forEach((color, i) => {
    const angle = (i * Math.PI) / 2;
    const key = group(pad, 0.82 + 0.223 * Math.cos(angle), 0.14 + 0.223 * Math.sin(angle), 0.325);
    falloff(key, 0x512238, 0.67, [0.016, -0.017, 0.002], 0.291, 0.282);
    oval(key, socket, 0, 0, 0, 0.147, 0.147, 0.042);
    oval(key, finish(color, 0.22), 0, 0, 0.05, 0.115, 0.115, 0.094);
  });
  return pad;
}

function makeArcadeLights(scene: Scene) {
  const halo = group(scene, 0, 0, -0.93);
  falloff(halo, 0xff6417, 0.84, [0, 0, -0.1], 2.42, 1.84);
  const amber = new MeshBasicMaterial({ color: 0xff902b });
  const light = new MeshBasicMaterial({ color: 0xffefad });
  const rings = group(halo);
  rings.rotation.x = 0.18;
  mesh(rings, new TorusGeometry(1.34, 0.036, 12, 100), amber);
  mesh(rings, new TorusGeometry(1.34, 0.016, 8, 100), light, 0, 0, 0.035);
  for (let i = 0; i < 3; i++) {
    const arc = new TorusGeometry(1.46, 0.013, 8, 40, 1.12);
    mesh(rings, arc, amber).rotation.z = (i * Math.PI * 2) / 3;
  }
  const bolt = new Shape();
  bolt.moveTo(0.15, 0.32);
  bolt.lineTo(-0.17, -0.016);
  bolt.lineTo(-0.02, -0.016);
  bolt.lineTo(-0.11, -0.32);
  bolt.lineTo(0.18, 0.068);
  bolt.lineTo(0.025, 0.068);
  bolt.closePath();
  const gold = finish(0xffc432, 0.31, 0.13);
  gold.emissive.setHex(0xe06000);
  const flash = mold(bolt, 0.06, 0.013);
  const left = mesh(halo, flash, gold, -1.29, 0.83, 0.75);
  const right = mesh(halo, flash, gold, 1.23, -0.91, 0.89);
  left.rotation.z = 0.34;
  right.rotation.z = -0.16;
  const oval = makeOval();
  for (const [x, y] of [
    [1.42, 0.6],
    [-0.8, -1.12],
    [0.86, 1.23],
    [-1.58, 0.32],
  ] as const) {
    oval(halo, light, x, y, 0, 0.021, 0.095, 0.018);
    oval(halo, light, x, y, 0, 0.075, 0.021, 0.018);
  }
  return { rings, left, right };
}

export function mount(options: StageOptions<boolean>) {
  return mountStage(options, { width: 3.72, height: 3.16, elevation: 0 }, (scene) => {
    const pad = makeController(scene);
    const { rings, left, right } = makeArcadeLights(scene);
    let boost = 0;
    return ({ time, dt, pointer, reduced }, hovered) => {
      boost = reduced ? 0 : boost + (Number(hovered) - boost) * (1 - Math.exp(-dt * 8));
      pad.position.y = 0.09 + Math.sin(time * 1.95) * 0.06 + boost * 0.06;
      pad.rotation.set(
        -0.493 + pointer.y * 0.165,
        -0.34 + pointer.x * 0.25,
        0.16 + Math.sin(time * 1.25) * 0.05 - boost * 0.09,
      );
      pad.scale.setScalar(1 + boost * 0.065);
      rings.rotation.z += dt * (0.28 + boost * 0.9);
      left.rotation.y = 0.32 + Math.sin(time * 2.4) * 0.34;
      right.rotation.y = -left.rotation.y;
      left.position.y = 0.84 + Math.sin(time * 2.1) * 0.065;
      right.position.y = -left.position.y - 0.1;
    };
  });
}
