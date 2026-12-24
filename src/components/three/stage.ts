import {
  DirectionalLight,
  HemisphereLight,
  NeutralToneMapping,
  OrthographicCamera,
  Scene,
  WebGLRenderer,
  type Object3D,
  type Mesh,
  type Material,
  type BufferGeometry,
} from "three";

export interface StageOptions<T> {
  host: HTMLDivElement;
  globalPointer: boolean;
  stateRef: { current: T };
  pausedRef: { current: boolean };
  setReady: (ready: boolean) => void;
}

export interface Stage {
  refresh: () => void;
  dispose: () => void;
}

export interface Frame {
  dt: number;
  time: number;
  pointer: { x: number; y: number };
  reduced: boolean;
}

export function disposeModel(root: Object3D) {
  const resources = new Set<Material | BufferGeometry>();
  root.traverse((object) => {
    const { geometry, material } = object as Mesh;
    if (geometry) resources.add(geometry);
    if (Array.isArray(material)) material.forEach((item) => resources.add(item));
    else if (material) resources.add(material);
  });
  resources.forEach((resource) => resource.dispose());
}

export function mountStage<T>(
  { host, globalPointer, stateRef, pausedRef, setReady }: StageOptions<T>,
  view: { width: number; height: number; elevation: number },
  build: (scene: Scene) => (frame: Frame, state: T) => void,
): Stage {
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 30);
  camera.position.set(0, view.elevation, 8);
  camera.lookAt(0, 0, 0);

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  if (!context) throw new Error("WebGL 2 unavailable");
  const renderer = new WebGLRenderer({ canvas, context, alpha: true });
  renderer.toneMapping = NeutralToneMapping;
  canvas.className = "pointer-events-none absolute inset-0 block size-full";
  canvas.setAttribute("aria-hidden", "true");
  host.appendChild(canvas);

  const key = new DirectionalLight(0xfff5ee, 2.48);
  const fill = new DirectionalLight(0xe1ebff, 0.81);
  const rim = new DirectionalLight(0xffe5be, 4.45);
  key.position.set(-4, 5, 3);
  fill.position.set(4, 0.15, 3);
  rim.position.set(3, 3, -4);
  scene.add(new HemisphereLight(0xfff9f3, 0xffcfb9, 1.29), key, fill, rim);

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const frame: Frame = { dt: 0, time: 0, pointer: { x: 0, y: 0 }, reduced: motion.matches };
  const target = { x: 0, y: 0 };
  const events = new AbortController();
  const { signal } = events;
  let visible = true;
  let lost = false;
  let ready = false;
  let raf = 0;
  let last = 0;
  let resizeObserver: ResizeObserver | undefined;
  let visibilityObserver: IntersectionObserver | undefined;
  let update: ReturnType<typeof build>;

  function dispose() {
    if (signal.aborted) return;
    events.abort();
    cancelAnimationFrame(raf);
    resizeObserver?.disconnect();
    visibilityObserver?.disconnect();
    disposeModel(scene);
    renderer.dispose();
    canvas.remove();
  }

  function draw(now: number) {
    raf = 0;
    // Keep idle rendering light on laptops and phones, including high-refresh displays.
    if (last && now - last < 1000 / 30 - 1 && !frame.reduced) {
      raf = requestAnimationFrame(draw);
      return;
    }
    frame.dt = last && !frame.reduced ? Math.min(0.08, (now - last) / 1000) : 0;
    last = now;
    frame.time += frame.dt;
    const ease = 1 - Math.exp(-frame.dt * 9);
    frame.pointer.x += (target.x - frame.pointer.x) * ease;
    frame.pointer.y += (target.y - frame.pointer.y) * ease;
    try {
      update(frame, stateRef.current);
      renderer.render(scene, camera);
    } catch {
      dispose();
      setReady(false);
      return;
    }
    if (!ready) {
      ready = true;
      setReady(true);
    }
    if (!frame.reduced) raf = requestAnimationFrame(draw);
  }

  function refresh() {
    if (signal.aborted) return;
    if (document.hidden || !visible || lost || pausedRef.current) {
      cancelAnimationFrame(raf);
      raf = last = 0;
    } else if (!raf) {
      raf = requestAnimationFrame(draw);
    }
  }

  function resize() {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    const unitsPerPixel = Math.max(view.width / w, view.height / h);
    camera.right = (w * unitsPerPixel) / 2;
    camera.left = -camera.right;
    camera.top = (h * unitsPerPixel) / 2;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    renderer.setDrawingBufferSize(w, h, Math.min(2, Math.max(1.5, window.devicePixelRatio)));
    refresh();
  }

  function resetPointer() {
    target.x = target.y = 0;
  }

  function move(event: PointerEvent) {
    if (frame.reduced || !visible || pausedRef.current || event.pointerType === "touch") return;
    const rect = host.getBoundingClientRect();
    const spanX = globalPointer ? window.innerWidth * 0.4 : rect.width * 0.55;
    const spanY = globalPointer ? window.innerHeight * 0.4 : rect.height * 0.55;
    target.x = Math.max(-1, Math.min(1, (event.clientX - rect.left - rect.width / 2) / spanX));
    target.y = Math.max(-1, Math.min(1, (event.clientY - rect.top - rect.height / 2) / spanY));
  }

  try {
    update = build(scene);
    const pointerTarget = globalPointer ? window : host;
    pointerTarget.addEventListener("pointermove", move as EventListener, { signal, passive: true });
    pointerTarget.addEventListener("pointerleave", resetPointer, { signal });
    window.addEventListener("blur", resetPointer, { signal });
    document.addEventListener("visibilitychange", refresh, { signal });
    motion.addEventListener(
      "change",
      () => {
        frame.reduced = motion.matches;
        resetPointer();
        frame.pointer.x = frame.pointer.y = 0;
        refresh();
      },
      { signal },
    );
    canvas.addEventListener(
      "webglcontextlost",
      (event) => {
        event.preventDefault();
        lost = true;
        ready = false;
        canvas.hidden = true;
        setReady(false);
        refresh();
      },
      { signal },
    );
    canvas.addEventListener(
      "webglcontextrestored",
      () => {
        lost = false;
        canvas.hidden = false;
        resize();
      },
      { signal },
    );
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(host);
    } else {
      window.addEventListener("resize", resize, { signal });
    }
    if (typeof IntersectionObserver !== "undefined") {
      visibilityObserver = new IntersectionObserver((entries) => {
        visible = entries.at(-1)?.isIntersecting ?? false;
        refresh();
      });
      visibilityObserver.observe(host);
    }
    resize();
  } catch (error) {
    dispose();
    throw error;
  }
  return { refresh, dispose };
}
