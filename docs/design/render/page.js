import { Group } from "three";
import { createTracer } from "./tracer.js";
import { SCENES } from "./scenes/index.js";

const q = new URLSearchParams(location.search);
const post = (path, body) => fetch(path, { method: "POST", body });
const log = (m) => post("/log", String(m));

const image = (src) =>
  new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = no;
    i.src = src;
  });

/** Crops and grades a piece of the garden painting for a window view. */
async function view({ src, crop, filter, wash }) {
  const img = await image(src);
  const [x, y, w, h] = crop ?? [0, 0, img.width, img.height];
  const c = document.createElement("canvas");
  c.width = w * 1.5;
  c.height = h * 1.5;
  const g = c.getContext("2d");
  g.imageSmoothingQuality = "high";
  g.filter = filter ?? "none";
  g.drawImage(img, x, y, w, h, 0, 0, c.width, c.height);
  g.filter = "none";
  for (const [mode, stops] of wash ?? []) {
    const l = g.createLinearGradient(0, 0, 0, c.height);
    stops.forEach(([at, color]) => l.addColorStop(at, color));
    g.globalCompositeOperation = mode;
    g.fillStyle = l;
    g.fillRect(0, 0, c.width, c.height);
  }
  return c;
}

try {
  const name = q.get("scene");
  const root = new Group();
  const def = SCENES[name](root, q.get("view"));
  const images = await Promise.all((def.images ?? []).map(view));
  const t0 = performance.now();
  const tracer = await createTracer({ root, ...def, images });
  await log(`${name}: ${tracer.info}, built in ${Math.round(performance.now() - t0)}ms`);
  const [w, h, spp] = ["w", "h", "spp"].map((k) => +q.get(k));
  const list = q.get("layers") === "flat" ? ["flat"] : q.get("layers").split(",");
  for (const layer of list) {
    const t = performance.now();
    const data = await tracer.renderLayer(layer === "flat" ? ["back", "cast", "front"] : [layer], w, h, spp);
    await post(`/save?name=${name}-${q.get("view")}-${layer}.f32`, data.buffer);
    await log(`  ${layer} ${w}x${h} ${spp}spp ${Math.round(performance.now() - t)}ms`);
  }
  await post("/done", "ok");
} catch (e) {
  await log(e.stack ?? e);
  await post("/done", "fail");
}
