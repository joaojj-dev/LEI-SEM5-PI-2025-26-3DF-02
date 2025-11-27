import * as THREE from 'three';

/**
 * Enables shadow casting/receiving on every mesh inside a loaded object.
 * Keeps the helper tiny and reusable across GLTF and procedural objects.
 */
export function enableShadows(object: THREE.Object3D, options?: { cast?: boolean; receive?: boolean }): void {
  const cast = options?.cast ?? true;
  const receive = options?.receive ?? true;

  object.traverse((child: any) => {
    if (child.isMesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;

      // Some materials (especially from GLTF) need an update so Three
      // re-evaluates shadow-related uniforms.
      if (child.material) {
        child.material.needsUpdate = true;
      }
    }
  });
}
