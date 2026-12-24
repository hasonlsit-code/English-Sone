import { useEffect, useRef, useState } from "react";
import { Gamepad2 } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Lightweight Three.js 3D Arcade Emblem for the Sona Rush Dashboard card.
 * Client-only dynamic import of `three` so SSR stays tiny; pauses off-screen and respects reduced motion.
 */
export function GameCard3DCanvas({
  hovered = false,
  className,
}: {
  hovered?: boolean | undefined;
  className?: string | undefined;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const hoveredRef = useRef(hovered);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  hoveredRef.current = hovered;

  useEffect(() => {
    const container = hostRef.current;
    if (!container || typeof window === "undefined") return;

    let cancelled = false;
    let rafId = 0;
    let visible = true;
    let cleanupFns: (() => void)[] = [];
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    void (async () => {
      try {
        const THREE = await import("three");
        if (cancelled || !hostRef.current) return;

        const scene = new THREE.Scene();
        const width = Math.max(100, container.clientWidth);
        const height = Math.max(100, container.clientHeight);
        const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 25);
        camera.position.set(0, 0.35, 4.2);
        camera.lookAt(0, 0, 0);

        const renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: true,
          powerPreference: "low-power",
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
        renderer.setSize(width, height, false);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.domElement.style.width = "100%";
        renderer.domElement.style.height = "100%";
        renderer.domElement.style.display = "block";
        container.appendChild(renderer.domElement);

        scene.add(new THREE.HemisphereLight(0xffe9c7, 0x3b2319, 1.1));
        const key = new THREE.DirectionalLight(0xffffff, 1.6);
        key.position.set(3, 4, 4);
        scene.add(key);
        const rim = new THREE.DirectionalLight(0xffb078, 1.2);
        rim.position.set(-3, -1, 2);
        scene.add(rim);

        const group = new THREE.Group();
        scene.add(group);

        // Glowing Energy Ring behind gamepad
        const ringGeo = new THREE.TorusGeometry(1.18, 0.055, 12, 42);
        const ringMat = new THREE.MeshStandardMaterial({
          color: 0xffce85,
          emissive: 0xff6b3d,
          emissiveIntensity: 0.45,
          roughness: 0.25,
          metalness: 0.65,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = 0.25;
        group.add(ring);

        // Stylized 3D Gamepad Core
        const padGroup = new THREE.Group();
        group.add(padGroup);

        const bodyMat = new THREE.MeshStandardMaterial({
          color: 0x4b2e22,
          roughness: 0.3,
          metalness: 0.35,
        });
        const body = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.88, 0.34), bodyMat);
        padGroup.add(body);

        const gripGeo = new THREE.CylinderGeometry(0.44, 0.44, 0.34, 20);
        for (const side of [-1, 1]) {
          const grip = new THREE.Mesh(gripGeo, bodyMat);
          grip.rotation.x = Math.PI / 2;
          grip.position.set(side * 0.78, -0.02, 0);
          padGroup.add(grip);
        }

        // Front accent plate
        const plateMat = new THREE.MeshStandardMaterial({
          color: 0xffab73,
          emissive: 0xbc490d,
          emissiveIntensity: 0.22,
          roughness: 0.35,
          metalness: 0.4,
        });
        const plate = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.6, 0.08), plateMat);
        plate.position.set(0, 0.02, 0.16);
        padGroup.add(plate);

        // D-Pad Cross (left)
        const dpadMat = new THREE.MeshStandardMaterial({ color: 0x241712, roughness: 0.35 });
        const dpadH = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.14), dpadMat);
        dpadH.position.set(-0.52, 0.02, 0.24);
        padGroup.add(dpadH);
        const dpadV = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.14), dpadMat);
        dpadV.position.set(-0.52, 0.02, 0.24);
        padGroup.add(dpadV);

        // 4 Jewel Action Buttons (right)
        const btnGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.12, 14);
        const btnSpecs: [number, number, number][] = [
          [0.52, 0.17, 0xfacc15],
          [0.52, -0.13, 0x34d399],
          [0.37, 0.02, 0x38bdf8],
          [0.67, 0.02, 0xfb7185],
        ];
        for (const [bx, by, color] of btnSpecs) {
          const btnMat = new THREE.MeshStandardMaterial({
            color,
            emissive: color,
            emissiveIntensity: 0.35,
            roughness: 0.2,
          });
          const btn = new THREE.Mesh(btnGeo, btnMat);
          btn.rotation.x = Math.PI / 2;
          btn.position.set(bx, by, 0.24);
          padGroup.add(btn);
        }

        // Orbiting Lightning Shards
        const shardGeo = new THREE.OctahedronGeometry(0.11, 0);
        const shardMat = new THREE.MeshStandardMaterial({
          color: 0xfde047,
          emissive: 0xf59e0b,
          emissiveIntensity: 0.5,
          roughness: 0.2,
        });
        const shards = new THREE.Group();
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2;
          const shard = new THREE.Mesh(shardGeo, shardMat);
          shard.position.set(Math.cos(a) * 1.32, Math.sin(a) * 0.65, Math.sin(a * 2) * 0.3);
          shards.add(shard);
        }
        group.add(shards);

        // Pointer tilt
        const pointer = { x: 0, y: 0 };
        const onMove = (e: PointerEvent) => {
          const rect = container.getBoundingClientRect();
          pointer.x = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1));
          pointer.y = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1));
        };
        window.addEventListener("pointermove", onMove, { passive: true });
        cleanupFns.push(() => window.removeEventListener("pointermove", onMove));

        const onResize = () => {
          if (!container) return;
          const w = Math.max(100, container.clientWidth);
          const h = Math.max(100, container.clientHeight);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h, false);
          if (reducedMotion) renderer.render(scene, camera);
        };
        const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(onResize) : null;
        ro?.observe(container);
        cleanupFns.push(() => ro?.disconnect());

        const io =
          typeof IntersectionObserver !== "undefined"
            ? new IntersectionObserver((entries) => {
                visible = entries.some((entry) => entry.isIntersecting);
              })
            : null;
        io?.observe(container);
        cleanupFns.push(() => io?.disconnect());

        const onVis = () => {
          visible = !document.hidden;
        };
        document.addEventListener("visibilitychange", onVis);
        cleanupFns.push(() => document.removeEventListener("visibilitychange", onVis));

        renderer.render(scene, camera);
        setReady(true);

        if (!reducedMotion) {
          let lastTs = performance.now();
          let elapsed = 0;

          const animate = (now: number) => {
            rafId = window.requestAnimationFrame(animate);
            if (!visible) {
              lastTs = now;
              return;
            }
            const dt = Math.min(0.05, (now - lastTs) / 1000);
            lastTs = now;
            elapsed += dt;

            const boost = hoveredRef.current ? 1.85 : 1;
            padGroup.position.y = Math.sin(elapsed * 2.4 * boost) * (hoveredRef.current ? 0.11 : 0.06);
            padGroup.rotation.y +=
              (pointer.x * 0.45 + Math.sin(elapsed * 1.1) * 0.18 - padGroup.rotation.y) *
              Math.min(1, dt * 6);
            padGroup.rotation.x +=
              (pointer.y * 0.25 + 0.08 - padGroup.rotation.x) * Math.min(1, dt * 6);

            ring.rotation.z += dt * 0.55 * boost;
            shards.rotation.z -= dt * 0.75 * boost;
            shards.children.forEach((s, i) => {
              s.rotation.y += dt * (2 + i * 0.3);
            });

            renderer.render(scene, camera);
          };

          rafId = window.requestAnimationFrame(animate);
        }

        cleanupFns.push(() => {
          window.cancelAnimationFrame(rafId);
          group.traverse((obj) => {
            const mesh = obj as { geometry?: { dispose: () => void }; material?: { dispose: () => void } };
            mesh.geometry?.dispose();
            mesh.material?.dispose();
          });
          renderer.dispose();
          if (renderer.domElement.parentNode === container) {
            container.removeChild(renderer.domElement);
          }
        });
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      cleanupFns.forEach((fn) => fn());
      cleanupFns = [];
    };
  }, []);

  return (
    <div ref={hostRef} className={cn("relative flex items-center justify-center", className)}>
      {(!ready || failed) && (
        <span
          aria-hidden
          className="inline-flex size-20 items-center justify-center rounded-3xl bg-white/15 text-honey ring-1 ring-honey/40 shadow-pop"
        >
          <Gamepad2 className="size-10" />
        </span>
      )}
    </div>
  );
}
