import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { ThreeObject } from '../three-environment/threeObject';
import { ElementRef } from '@angular/core';

export class Dock implements ThreeObject {
  scene: THREE.Scene;
  cameraUpdater: (camera: THREE.Camera) => void;
  mesh: THREE.Object3D;
  dock: any;
  index: number;
  position: { x: number; y: number; z: number } = { x: 0, y: 0, z: 0 }; // ✅ Posição customizável

  constructor(dock: any, index: number) {
    this.dock = dock;
    this.index = index;
  }

  start(scene: THREE.Scene, canvas: ElementRef<HTMLCanvasElement>): void {
    this.scene = scene;
    console.log(`[Dock] Loading dock ${this.dock.name} at position`, this.position);

    const loader = new GLTFLoader();
    const modelUrl = 'https://cdn.jsdelivr.net/gh/KhronosGroup/glTF-Sample-Models@master/2.0/BoxAnimated/glTF/BoxAnimated.gltf';

    loader.load(
      modelUrl,
      (gltf) => {
        this.mesh = gltf.scene;

        // ✅ Usar posição calculada pelo layout
        this.mesh.position.set(this.position.x, this.position.y, this.position.z);
        this.mesh.scale.set(8, 5, 15);

        this.mesh.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;

            // ✅ Cor azul escuro para docas
            const material = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
            material.color.set(0x2c5aa0);
          }
        });

        scene.add(this.mesh);
        console.log(`[Dock] Successfully loaded ${this.dock.name}`);
      },
      undefined,
      (error) => {
        console.error(`[Dock] Error loading dock ${this.dock.name}:`, error);
      }
    );
  }

  update(delta: number): void {}
  keyboardEvent(event: KeyboardEvent): void {}
  mouseEvent(event: MouseEvent): void {}
  mouseDown(event: MouseEvent): void {}
  mouseUp(event: MouseEvent): void {}
  onFocus(): void {}
  onBlur(): void {}
  sizeUpdate(newSize: { width: number; height: number }): void {}
}
