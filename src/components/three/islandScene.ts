import { makeIsland } from "./courseModels";
import { group } from "./shapes";
import { mountStage, type StageOptions } from "./stage";

export interface IslandsState {
  ids: readonly string[];
  active: number;
}

/** A ring of floating islands. The chosen course drifts to the front. */
export function mount(options: StageOptions<IslandsState>) {
  return mountStage(options, { width: 6.4, height: 4.1, elevation: 2.5 }, (scene) => {
    const { ids, active } = options.stateRef.current;
    const n = ids.length;
    const world = group(scene, 0, -0.35);
    const islands = ids.map((id, i) => {
      const node = makeIsland(id, i);
      world.add(node.root);
      return node;
    });
    let at = active;
    let spin = 0;

    return ({ dt, time, pointer, reduced }, state) => {
      // Take the short way round the ring.
      const gap = ((((state.active - at) % n) + n * 1.5) % n) - n / 2;
      at = reduced ? state.active : at + gap * (1 - Math.exp(-dt * 5.2));
      spin += dt;
      islands.forEach(({ root, landmark }, i) => {
        const angle = ((i - at) / n) * Math.PI * 2;
        const front = (Math.cos(angle) + 1) / 2;
        const near = front ** 9;
        const bob = Math.sin(time * 0.9 + i * 1.3) * (0.05 + 0.02 * near);
        root.position.set(
          // Push the two neighbours aside so the chosen island stands clear.
          Math.tanh(Math.sin(angle) * 1.55) * 3.05,
          (1 - front) ** 0.8 * 1.95 - near * 0.2 + bob,
          Math.cos(angle) * 1.8,
        );
        root.scale.setScalar(0.26 + front * 0.16 + near * 0.86);
        root.rotation.y = near * (pointer.x * 0.5 + Math.sin(spin * 0.45) * 0.22) - angle * 0.25;
        root.rotation.x = near * pointer.y * 0.08;
        landmark.position.y = near * (0.035 + Math.sin(time * 1.7) * 0.035);
      });
    };
  });
}

/** One island on its own, for a course page. */
export function mountOne(options: StageOptions<IslandsState>) {
  return mountStage(options, { width: 2.7, height: 2.95, elevation: 2.5 }, (scene) => {
    const { ids, active } = options.stateRef.current;
    const { root, landmark } = makeIsland(ids[active]!, active);
    root.position.y = -0.32;
    scene.add(root);
    return ({ time, pointer }) => {
      root.position.y = -0.32 + Math.sin(time * 0.9) * 0.05;
      root.rotation.y = -0.15 + pointer.x * 0.5 + Math.sin(time * 0.45) * 0.24;
      landmark.position.y = 0.035 + Math.sin(time * 1.7) * 0.035;
    };
  });
}
