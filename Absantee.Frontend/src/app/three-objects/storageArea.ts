import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { ThreeObject } from '../three-environment/threeObject';
import { ElementRef } from '@angular/core';

export class storageArea implements ThreeObject {
  scene: THREE.Scene;
  cameraUpdater: (camera: THREE.Camera) => void;
  mesh: THREE.Object3D;
  area: any;
  index: number;
  position: { x: number; y: number; z: number } = { x: 0, y: 0, z: 0 }; // ✅ Posição customizável

  constructor(area: any, index: number) {
    this.area = area;
    this.index = index;
  }

  start(scene: THREE.Scene, canvas: ElementRef<HTMLCanvasElement>): void {
    this.scene = scene;
    console.log(`[StorageArea] Loading area ${this.area.name} at position`, this.position);

    const loader = new GLTFLoader();

    let modelUrl = 'https://cdn.jsdelivr.net/gh/KhronosGroup/glTF-Sample-Models@master/2.0/Cube/glTF/Cube.gltf';
    let scale = { x: 6, y: 3, z: 6 };

    if (this.area.type === 'Yard') {
      modelUrl = 'https://cdn.jsdelivr.net/gh/KhronosGroup/glTF-Sample-Models@master/2.0/Box/glTF/Box.gltf';
      scale = { x: 10, y: 1, z: 10 };
    } else if (this.area.type === 'Warehouse') {
      modelUrl = 'https://cdn.jsdelivr.net/gh/KhronosGroup/glTF-Sample-Models@master/2.0/BoxAnimated/glTF/BoxAnimated.gltf';
      scale = { x: 8, y: 6, z: 8 };
    }

    loader.load(
      modelUrl,
      (gltf) => {
        this.mesh = gltf.scene;

        // ✅ Usar posição calculada pelo layout
        this.mesh.position.set(this.position.x, this.position.y, this.position.z);
        this.mesh.scale.set(scale.x, scale.y, scale.z);

        this.mesh.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;

            const material = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
            if (this.area.type === 'Yard') {
              material.color.set(0x8b7355); // Castanho (chão)
            } else {
              material.color.set(0x888888); // Cinzento (armazém)
            }
          }
        });

        scene.add(this.mesh);
        console.log(`[StorageArea] Successfully loaded ${this.area.name}`);
      },
      undefined,
      (error) => {
        console.error(`[StorageArea] Error loading storage area ${this.area.name}:`, error);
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
