import { useEffect, useRef, useState } from "react";
import type * as ThreeNS from "three";

import {
  PET_AURAS,
  PET_COLOR_MAP,
  PET_SPECIES,
  type PetAccessory,
  type PetAura,
  type PetConfig,
  type PetSpecies,
} from "@/lib/pet";
import { cn } from "@/lib/utils";

export interface Pet3DCanvasProps {
  pet: PetConfig;
  mood?: "idle" | "happy" | "excited" | undefined;
  trackGlobalPointer?: boolean | undefined;
  interactive?: boolean | undefined;
  className?: string | undefined;
  onPetClick?: (() => void) | undefined;
}

interface BuiltPetRig {
  root: ThreeNS.Group;
  headGroup: ThreeNS.Group;
  eyes: ThreeNS.Object3D[];
  tailGroup: ThreeNS.Group | null;
  wings: ThreeNS.Object3D[];
  auraGroup: ThreeNS.Group;
}

function disposeGroup(group: ThreeNS.Object3D) {
  const geometries = new Set<ThreeNS.BufferGeometry>();
  const materials = new Set<ThreeNS.Material>();
  group.traverse((obj) => {
    const mesh = obj as ThreeNS.Mesh;
    if (mesh.geometry) geometries.add(mesh.geometry);
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        for (const m of mesh.material) materials.add(m);
      } else {
        materials.add(mesh.material);
      }
    }
  });
  geometries.forEach((g) => g.dispose());
  materials.forEach((m) => m.dispose());
}

function buildAccessory(THREE: typeof ThreeNS, accessory: PetAccessory, headGroup: ThreeNS.Group, bodyGroup: ThreeNS.Group, accentColor: string) {
  if (accessory === "none") return;

  if (accessory === "headphones") {
    const bandMat = new THREE.MeshStandardMaterial({ color: 0x3b261d, roughness: 0.35, metalness: 0.4 });
    const cupMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(accentColor),
      emissive: new THREE.Color(accentColor),
      emissiveIntensity: 0.25,
      roughness: 0.25,
      metalness: 0.2,
    });
    const cushionMat = new THREE.MeshStandardMaterial({ color: 0xfff1dc, roughness: 0.65 });

    const band = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.055, 10, 28, Math.PI), bandMat);
    band.position.set(0, 0.12, 0);
    headGroup.add(band);

    for (const side of [-1, 1]) {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 16), cupMat);
      cup.rotation.z = Math.PI / 2;
      cup.position.set(side * 0.65, 0.06, 0.02);
      headGroup.add(cup);

      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 14), cushionMat);
      pad.rotation.z = Math.PI / 2;
      pad.position.set(side * 0.58, 0.06, 0.02);
      headGroup.add(pad);
    }
    return;
  }

  if (accessory === "gradcap") {
    const capMat = new THREE.MeshStandardMaterial({ color: 0x2f211c, roughness: 0.45, metalness: 0.15 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xffc857, roughness: 0.3, metalness: 0.65 });

    const skull = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.22, 16), capMat);
    skull.position.set(0, 0.56, 0);
    headGroup.add(skull);

    const board = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.07, 0.95), capMat);
    board.position.set(0, 0.68, 0);
    board.rotation.y = Math.PI / 4;
    headGroup.add(board);

    const button = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), goldMat);
    button.position.set(0, 0.72, 0);
    headGroup.add(button);

    const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.055, 0.32, 8), goldMat);
    tassel.position.set(0.42, 0.5, 0.22);
    tassel.rotation.z = 0.28;
    headGroup.add(tassel);
    return;
  }

  if (accessory === "glasses") {
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x452c1e, roughness: 0.25, metalness: 0.75 });
    for (const side of [-1, 1]) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.028, 10, 22), frameMat);
      rim.position.set(side * 0.22, 0.05, 0.54);
      headGroup.add(rim);
    }
    const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.14, 8), frameMat);
    bridge.rotation.z = Math.PI / 2;
    bridge.position.set(0, 0.06, 0.55);
    headGroup.add(bridge);
    return;
  }

  if (accessory === "crown") {
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xffc857,
      emissive: 0xd98a00,
      emissiveIntensity: 0.2,
      roughness: 0.25,
      metalness: 0.8,
    });
    const gemMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.15, metalness: 0.2 });

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.24, 0.16, 16), goldMat);
    base.position.set(0, 0.62, 0.02);
    headGroup.add(base);

    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const point = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.22, 6), goldMat);
      point.position.set(Math.cos(a) * 0.22, 0.78, Math.sin(a) * 0.22 + 0.02);
      headGroup.add(point);
    }
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.065), gemMat);
    gem.position.set(0, 0.63, 0.28);
    headGroup.add(gem);
    return;
  }

  if (accessory === "scarf") {
    const scarfMat = new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.85 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xffdf9e, roughness: 0.8 });

    const neck = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.11, 10, 24), scarfMat);
    neck.rotation.x = Math.PI / 2;
    neck.position.set(0, 0.18, 0.02);
    bodyGroup.add(neck);

    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.42, 0.08), scarfMat);
    tail.position.set(0.22, -0.02, 0.45);
    tail.rotation.z = -0.22;
    tail.rotation.x = -0.15;
    bodyGroup.add(tail);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.07, 0.09), stripeMat);
    stripe.position.set(0.24, -0.12, 0.46);
    stripe.rotation.z = -0.22;
    bodyGroup.add(stripe);
  }
}

function buildAura(THREE: typeof ThreeNS, aura: PetAura): ThreeNS.Group {
  const auraGroup = new THREE.Group();
  const meta = PET_AURAS.find((a) => a.id === aura) ?? PET_AURAS[0]!;
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(meta.color),
    emissive: new THREE.Color(meta.color),
    emissiveIntensity: 0.45,
    roughness: 0.3,
  });

  const count = 6;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const radius = 1.25 + (i % 2) * 0.18;
    let mesh: ThreeNS.Mesh;

    if (aura === "stars") {
      mesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), mat);
    } else if (aura === "books") {
      mesh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.055, 0.13), mat);
      mesh.rotation.set(0.2, angle, 0.25);
    } else if (aura === "fireflies") {
      mesh = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), mat);
    } else {
      mesh = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.17, 6), mat);
    }

    mesh.position.set(Math.cos(angle) * radius, 0.1 + (i % 3) * 0.32, Math.sin(angle) * radius);
    mesh.userData["baseY"] = mesh.position.y;
    mesh.userData["phase"] = i * 1.1;
    auraGroup.add(mesh);
  }

  return auraGroup;
}

function buildPetRig(THREE: typeof ThreeNS, pet: PetConfig): BuiltPetRig {
  const palette = PET_COLOR_MAP[pet.color];
  const primaryMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(palette.primary),
    roughness: 0.62,
    metalness: 0.04,
  });
  const secondaryMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(palette.secondary),
    roughness: 0.68,
    metalness: 0.05,
  });
  const bellyMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(palette.belly),
    roughness: 0.75,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0x241914,
    roughness: 0.12,
    metalness: 0.25,
  });
  const sparkleMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const cheekMat = new THREE.MeshStandardMaterial({ color: 0xffa89e, roughness: 0.8 });

  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  const headGroup = new THREE.Group();
  const eyes: ThreeNS.Object3D[] = [];
  const wings: ThreeNS.Object3D[] = [];
  let tailGroup: ThreeNS.Group | null = null;

  bodyGroup.position.set(0, -0.35, 0);
  headGroup.position.set(0, 0.42, 0.04);
  root.add(bodyGroup);
  root.add(headGroup);

  const species: PetSpecies = pet.species;

  // Body + belly
  const torso = new THREE.Mesh(
    species === "owl"
      ? new THREE.SphereGeometry(0.56, 20, 18)
      : new THREE.SphereGeometry(0.5, 20, 18),
    primaryMat,
  );
  torso.scale.set(1, species === "owl" ? 1.15 : 0.96, 0.92);
  bodyGroup.add(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 14), bellyMat);
  belly.scale.set(0.92, species === "owl" ? 1.08 : 0.88, 0.52);
  belly.position.set(0, -0.04, 0.34);
  bodyGroup.add(belly);

  // Cute feet
  const footGeo = new THREE.SphereGeometry(0.14, 12, 10);
  const footMat = species === "owl" ? new THREE.MeshStandardMaterial({ color: 0xf4a236, roughness: 0.55 }) : secondaryMat;
  for (const side of [-1, 1]) {
    const foot = new THREE.Mesh(footGeo, footMat);
    foot.scale.set(1, 0.6, 1.3);
    foot.position.set(side * 0.22, -0.44, 0.14);
    bodyGroup.add(foot);
  }

  // Head base
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.56, 22, 18), primaryMat);
  head.scale.set(1.06, 0.94, 0.96);
  headGroup.add(head);

  // Soft face cheeks
  for (const side of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), cheekMat);
    cheek.scale.set(1.15, 0.62, 0.35);
    cheek.position.set(side * 0.35, -0.1, 0.45);
    headGroup.add(cheek);
  }

  // Eyes (with crisp specular dot for lively gaze)
  for (const side of [-1, 1]) {
    if (species === "owl") {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 18), bellyMat);
      disc.rotation.x = Math.PI / 2;
      disc.position.set(side * 0.22, 0.06, 0.46);
      headGroup.add(disc);
    }

    const eyePivot = new THREE.Group();
    eyePivot.position.set(side * 0.22, 0.06, species === "owl" ? 0.52 : 0.49);

    const eyeBall = new THREE.Mesh(
      new THREE.SphereGeometry(species === "owl" ? 0.105 : 0.088, 14, 12),
      eyeMat,
    );
    eyePivot.add(eyeBall);

    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), sparkleMat);
    dot.position.set(0.03, 0.036, 0.072);
    eyePivot.add(dot);

    headGroup.add(eyePivot);
    eyes.push(eyePivot);
  }

  // Species-specific silhouette features
  if (species === "fox") {
    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), bellyMat);
    snout.scale.set(1.18, 0.72, 0.92);
    snout.position.set(0, -0.12, 0.46);
    headGroup.add(snout);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), eyeMat);
    nose.position.set(0, -0.08, 0.65);
    headGroup.add(nose);

    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.5, 4), primaryMat);
      ear.position.set(side * 0.34, 0.52, -0.04);
      ear.rotation.z = -side * 0.26;
      ear.rotation.y = side * 0.2;
      headGroup.add(ear);

      const inner = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.32, 4), bellyMat);
      inner.position.set(side * 0.33, 0.49, 0.05);
      inner.rotation.z = -side * 0.26;
      headGroup.add(inner);
    }

    tailGroup = new THREE.Group();
    tailGroup.position.set(0, -0.18, -0.4);
    const tailBody = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.75, 10), primaryMat);
    tailBody.rotation.x = -Math.PI * 0.68;
    tailBody.position.set(0, 0.14, -0.26);
    tailGroup.add(tailBody);
    const tailTip = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.32, 10), bellyMat);
    tailTip.rotation.x = Math.PI * 0.32;
    tailTip.position.set(0, 0.32, -0.62);
    tailGroup.add(tailTip);
    bodyGroup.add(tailGroup);
  } else if (species === "owl") {
    const beakMat = new THREE.MeshStandardMaterial({ color: 0xf4a236, roughness: 0.45 });
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 4), beakMat);
    beak.rotation.x = Math.PI * 0.58;
    beak.position.set(0, -0.08, 0.55);
    headGroup.add(beak);

    for (const side of [-1, 1]) {
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.32, 5), secondaryMat);
      tuft.position.set(side * 0.36, 0.48, 0.04);
      tuft.rotation.z = -side * 0.45;
      headGroup.add(tuft);

      const wing = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), secondaryMat);
      wing.scale.set(0.42, 1.1, 0.78);
      wing.position.set(side * 0.54, 0.02, 0.0);
      wing.rotation.z = -side * 0.18;
      bodyGroup.add(wing);
      wings.push(wing);
    }
  } else if (species === "cat") {
    const noseMat = new THREE.MeshStandardMaterial({ color: 0xff8fa3, roughness: 0.5 });
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), noseMat);
    nose.position.set(0, -0.06, 0.56);
    headGroup.add(nose);

    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.38, 4), primaryMat);
      ear.position.set(side * 0.35, 0.48, 0);
      ear.rotation.z = -side * 0.28;
      headGroup.add(ear);

      const inner = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.22, 4), cheekMat);
      inner.position.set(side * 0.34, 0.46, 0.06);
      inner.rotation.z = -side * 0.28;
      headGroup.add(inner);
    }

    tailGroup = new THREE.Group();
    tailGroup.position.set(0.18, -0.25, -0.4);
    const tail = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.08, 8, 18, Math.PI * 1.15), primaryMat);
    tail.rotation.y = Math.PI / 2;
    tail.position.set(0, 0.22, -0.14);
    tailGroup.add(tail);
    bodyGroup.add(tailGroup);
  } else {
    // dragon
    const hornMat = new THREE.MeshStandardMaterial({ color: 0xffce85, roughness: 0.38, metalness: 0.25 });
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 10), bellyMat);
    nose.scale.set(1.25, 0.65, 0.85);
    nose.position.set(0, -0.12, 0.48);
    headGroup.add(nose);

    for (const side of [-1, 1]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.38, 8), hornMat);
      horn.position.set(side * 0.28, 0.56, -0.05);
      horn.rotation.z = -side * 0.32;
      horn.rotation.x = -0.22;
      headGroup.add(horn);

      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.28, 0.06), secondaryMat);
      wing.position.set(side * 0.58, 0.12, -0.18);
      wing.rotation.y = -side * 0.35;
      wing.rotation.z = side * 0.2;
      bodyGroup.add(wing);
      wings.push(wing);
    }

    for (let i = 0; i < 3; i++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 5), hornMat);
      spike.position.set(0, 0.32 - i * 0.24, -0.45);
      spike.rotation.x = -1.2;
      bodyGroup.add(spike);
    }

    tailGroup = new THREE.Group();
    tailGroup.position.set(0, -0.25, -0.42);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.65, 8), primaryMat);
    tail.rotation.x = -Math.PI * 0.65;
    tail.position.set(0, 0.06, -0.22);
    tailGroup.add(tail);
    const spade = new THREE.Mesh(new THREE.OctahedronGeometry(0.13), hornMat);
    spade.position.set(0, 0.2, -0.5);
    tailGroup.add(spade);
    bodyGroup.add(tailGroup);
  }

  buildAccessory(THREE, pet.accessory, headGroup, bodyGroup, palette.primary);

  const auraGroup = buildAura(THREE, pet.aura);
  root.add(auraGroup);

  return { root, headGroup, eyes, tailGroup, wings, auraGroup };
}

/**
 * Lightweight, SSR-safe Three.js 3D Pet Companion canvas with smooth cursor gaze tracking,
 * blinking, orbiting aura charms, and joyful click-hop interaction.
 */
export function Pet3DCanvas({
  pet,
  mood = "idle",
  trackGlobalPointer = true,
  interactive = true,
  className,
  onPetClick,
}: Pet3DCanvasProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  const petRef = useRef(pet);
  const moodRef = useRef(mood);
  const hopRef = useRef(0);
  const rebuildRef = useRef<((next: PetConfig) => void) | null>(null);

  moodRef.current = mood;

  // Live-update 3D pet mesh when customizing without recreating WebGLRenderer
  useEffect(() => {
    petRef.current = pet;
    rebuildRef.current?.(pet);
  }, [pet]);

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
        const width = Math.max(120, container.clientWidth);
        const height = Math.max(120, container.clientHeight);

        const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 30);
        camera.position.set(0, 0.42, 4.7);
        camera.lookAt(0, 0.02, 0);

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

        // Warm 3-point lighting matching Sonevo daylight espresso palette
        const hemi = new THREE.HemisphereLight(0xfff4e3, 0x7c4a2e, 1.15);
        scene.add(hemi);

        const keyLight = new THREE.DirectionalLight(0xfff7ec, 1.4);
        keyLight.position.set(2.8, 3.8, 4.2);
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0xffce85, 0.85);
        rimLight.position.set(-3.2, 1.8, -2.5);
        scene.add(rimLight);

        // Soft glowing floating pedestal ring under pet
        const pedestalGeo = new THREE.CylinderGeometry(0.95, 1.05, 0.08, 32);
        const pedestalMat = new THREE.MeshStandardMaterial({
          color: 0xfff0dc,
          transparent: true,
          opacity: 0.45,
          roughness: 0.8,
        });
        const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
        pedestal.position.set(0, -1.02, 0);
        scene.add(pedestal);

        const haloGeo = new THREE.TorusGeometry(0.98, 0.024, 10, 42);
        const haloMat = new THREE.MeshBasicMaterial({
          color: 0xffab73,
          transparent: true,
          opacity: 0.55,
        });
        const halo = new THREE.Mesh(haloGeo, haloMat);
        halo.rotation.x = Math.PI / 2;
        halo.position.set(0, -0.97, 0);
        scene.add(halo);

        let rig = buildPetRig(THREE, petRef.current);
        scene.add(rig.root);

        rebuildRef.current = (nextPet: PetConfig) => {
          scene.remove(rig.root);
          disposeGroup(rig.root);
          rig = buildPetRig(THREE, nextPet);
          scene.add(rig.root);
          if (reducedMotion) renderer.render(scene, camera);
        };

        // Cursor gaze tracking (zero React rerenders)
        const pointer = { x: 0, y: 0 };
        const onPointerMove = (e: PointerEvent) => {
          const rect = container.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const spanX = trackGlobalPointer ? Math.max(240, window.innerWidth * 0.42) : Math.max(120, rect.width * 0.65);
          const spanY = trackGlobalPointer ? Math.max(200, window.innerHeight * 0.42) : Math.max(120, rect.height * 0.65);
          pointer.x = Math.max(-1, Math.min(1, (e.clientX - cx) / spanX));
          pointer.y = Math.max(-1, Math.min(1, (e.clientY - cy) / spanY));
        };
        const pointerTarget: Window | HTMLElement = trackGlobalPointer ? window : container;
        pointerTarget.addEventListener("pointermove", onPointerMove as EventListener, { passive: true });
        cleanupFns.push(() => pointerTarget.removeEventListener("pointermove", onPointerMove as EventListener));

        // Resize observer
        const onResize = () => {
          if (!container) return;
          const w = Math.max(120, container.clientWidth);
          const h = Math.max(120, container.clientHeight);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h, false);
          if (reducedMotion) renderer.render(scene, camera);
        };
        const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(onResize) : null;
        ro?.observe(container);
        cleanupFns.push(() => ro?.disconnect());

        // Pause loop off-screen or hidden tab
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

        // Initial frame
        renderer.render(scene, camera);
        setReady(true);

        if (!reducedMotion) {
          let lastTs = performance.now();
          let elapsed = 0;
          let nextBlinkAt = 3.2;
          let blinkTimer = 0;

          const animate = (now: number) => {
            rafId = window.requestAnimationFrame(animate);
            if (!visible) {
              lastTs = now;
              return;
            }
            const dt = Math.min(0.05, (now - lastTs) / 1000);
            lastTs = now;
            elapsed += dt;

            // Smooth hop bounce on click
            let hopY = 0;
            let hopSpin = 0;
            if (hopRef.current > 0) {
              hopRef.current = Math.max(0, hopRef.current - dt);
              const t = 1 - hopRef.current / 0.65;
              hopY = Math.sin(t * Math.PI) * 0.48;
              hopSpin = Math.sin(t * Math.PI) * Math.PI * 0.25;
            }

            const excited = moodRef.current === "excited";
            const bobSpeed = excited ? 4.2 : moodRef.current === "happy" ? 3.1 : 2.1;
            const bobAmp = excited ? 0.095 : 0.06;

            rig.root.position.y = Math.sin(elapsed * bobSpeed) * bobAmp + hopY;
            rig.root.rotation.y += (pointer.x * 0.16 + hopSpin - rig.root.rotation.y) * Math.min(1, dt * 6);

            rig.headGroup.rotation.y += (pointer.x * 0.46 - rig.headGroup.rotation.y) * Math.min(1, dt * 8);
            rig.headGroup.rotation.x += (pointer.y * 0.26 - rig.headGroup.rotation.x) * Math.min(1, dt * 8);

            // Tail wag & wing flap
            if (rig.tailGroup) {
              rig.tailGroup.rotation.z = Math.sin(elapsed * (excited ? 9 : 4.2)) * 0.18;
            }
            if (rig.wings.length === 2) {
              const flap = Math.sin(elapsed * (excited ? 10 : 3.2)) * 0.14;
              rig.wings[0]!.rotation.z = -flap + 0.18;
              rig.wings[1]!.rotation.z = flap - 0.18;
            }

            // Orbiting aura charms
            rig.auraGroup.rotation.y += dt * (excited ? 1.1 : 0.48);
            rig.auraGroup.children.forEach((child) => {
              const baseY = (child.userData["baseY"] as number) ?? 0.2;
              const phase = (child.userData["phase"] as number) ?? 0;
              child.position.y = baseY + Math.sin(elapsed * 2.4 + phase) * 0.08;
              child.rotation.y += dt * 1.4;
            });

            // Natural blink cycle
            if (elapsed >= nextBlinkAt) {
              blinkTimer = 0.16;
              nextBlinkAt = elapsed + 3.4 + Math.random() * 2.4;
            }
            if (blinkTimer > 0) {
              blinkTimer = Math.max(0, blinkTimer - dt);
              const close = Math.sin((blinkTimer / 0.16) * Math.PI);
              const sy = Math.max(0.12, 1 - close * 0.88);
              for (const eye of rig.eyes) eye.scale.y = sy;
            } else {
              for (const eye of rig.eyes) eye.scale.y = 1;
            }

            halo.rotation.z = elapsed * 0.35;
            renderer.render(scene, camera);
          };

          rafId = window.requestAnimationFrame(animate);
        }

        cleanupFns.push(() => {
          rebuildRef.current = null;
          window.cancelAnimationFrame(rafId);
          disposeGroup(rig.root);
          pedestalGeo.dispose();
          pedestalMat.dispose();
          haloGeo.dispose();
          haloMat.dispose();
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
  }, [trackGlobalPointer]);

  const fallbackMeta = PET_SPECIES.find((s) => s.id === pet.species) ?? PET_SPECIES[0]!;

  const handleClick = () => {
    if (!interactive) return;
    hopRef.current = 0.65;
    onPetClick?.();
  };

  return (
    <div
      ref={hostRef}
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={interactive ? `Tương tác với thú cưng ${pet.name}` : undefined}
      onClick={handleClick}
      onKeyDown={(e) => {
        if (interactive && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          handleClick();
        }
      }}
      className={cn(
        "relative flex select-none items-center justify-center overflow-hidden",
        interactive && "cursor-pointer",
        className,
      )}
    >
      {(!ready || failed) && (
        <span
          aria-hidden
          className="animate-rush-hover pointer-events-none flex size-24 items-center justify-center rounded-full bg-white/70 text-5xl shadow-card ring-2 ring-peach/60 dark:bg-white/10"
        >
          {fallbackMeta.emoji}
        </span>
      )}
    </div>
  );
}
