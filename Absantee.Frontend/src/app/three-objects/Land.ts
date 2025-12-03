import {ThreeObject} from '../three-environment/threeObject';
import {Scene} from 'three';
import {ElementRef} from '@angular/core';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {ThreeEnvironment} from '../three-environment/three-environment';
import {enableShadows} from './shadow-helper';

export class Land implements ThreeObject{

  model: THREE.Object3D;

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

  scene: Scene;

  sizeUpdate(newSize: { width: number; height: number }): void {
  }

  start(scene: Scene, canvas: ElementRef<HTMLCanvasElement>): void {
    this.scene = scene;
    ThreeEnvironment.getGLTFLoader().load('mountain/Mountain.glb', this.loadLand.bind(this));
  }

  loadLand(gltf: any) {
    this.model = gltf.scene;
    this.model.scale.set(50, 50, 50);
    this.model.position.y -= 2
    this.model.receiveShadow = true;

    enableShadows(this.model);

    this.scene.add(this.model);
  }

  update(delta: number): void {
  }

}
