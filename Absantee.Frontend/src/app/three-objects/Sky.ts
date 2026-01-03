import {ThreeObject} from '../three-environment/threeObject';
import * as THREE from 'three';
import {ElementRef} from '@angular/core';

export class Sky implements ThreeObject {
  cameraUpdater(camera: THREE.Camera): void {
  }

  keyboardEvent(event: KeyboardEvent): void {
  }

  mouseDown(event: MouseEvent): void {
  }

  mouseEvent(event: MouseEvent): void {
  }

  mouseUp(event: MouseEvent): void {
  }

  onBlur(): void {
  }

  onCameraChanged(camera: THREE.Camera): void {
  }

  onFocus(): void {
  }

  scene: THREE.Scene;
  skybox: THREE.Mesh;
  map: THREE.Texture;

  sizeUpdate(newSize: { width: number; height: number }): void {
  }

  start(scene: THREE.Scene, canvas: ElementRef<HTMLCanvasElement>): void {
    this.scene = scene;

    const loader = new THREE.TextureLoader();
    const texture = loader.load('/Skybox.png');
    texture.colorSpace = THREE.SRGBColorSpace;

    const material = new THREE.MeshBasicMaterial({
      map: texture,
      side: THREE.BackSide
    });
    const geometry = new THREE.SphereGeometry(4000, 100, 100);

    this.skybox = new THREE.Mesh(geometry, material);
    this.scene.add(this.skybox);
  }

  update(delta: number): void {
  }

}
