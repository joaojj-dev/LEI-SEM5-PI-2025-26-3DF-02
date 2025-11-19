import {ThreeObject} from '../three-environment/threeObject';
import * as THREE from 'three';
import {ElementRef} from '@angular/core';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';

export class Sky implements ThreeObject {
  static loader: GLTFLoader = new GLTFLoader();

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

  sizeUpdate(newSize: { width: number; height: number }): void {
  }

  start(scene: THREE.Scene, canvas: ElementRef<HTMLCanvasElement>): void {
    this.scene = scene;
    Sky.loader.load('skybox_basic_sky/scene.gltf', this.loadSky.bind(this));
  }

  loadSky(gltf: any): void {
    const skyModel = gltf.scene;
    skyModel.
    skyModel.scale.set(1, 1, 1);
    this.scene.add(skyModel);
  }

  update(delta: number): void {
  }

}
