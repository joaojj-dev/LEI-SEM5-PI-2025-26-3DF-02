import * as THREE from 'three';
import { ThreeObject } from '../three-environment/threeObject';
import {Camera} from 'three';
import {ElementRef} from '@angular/core';

export class AmbientLight implements ThreeObject {
  scene: THREE.Scene;
  cameraUpdater : ((camera: THREE.Camera) => void);

  light: THREE.DirectionalLight;
  start(scene : THREE.Scene, canvas: ElementRef<HTMLCanvasElement>): void {
    this.scene = scene;
    this.light = new THREE.DirectionalLight();
    this.light.color = new THREE.Color(0xffffff)
    this.light.intensity = 1;
    this.light.position.z = 3;
    this.scene.add(this.light);
  }

  update(delta: number): void {
    this.light.rotation.y += delta;
  }

  keyboardEvent(event: KeyboardEvent): void {

  }

  mouseEvent(event: MouseEvent): void {

  }

  sizeUpdate(newSize: { width: number; height: number }): void {
  }

  mouseDown(event: MouseEvent): void {
  }

  mouseUp(event: MouseEvent): void {
  }
}
