import {ThreeObject} from '../three-environment/threeObject';
import * as THREE from 'three';
import {ElementRef} from '@angular/core';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {ThreeEnvironment} from '../three-environment/three-environment';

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

    this.map = new THREE.TextureLoader().load('skybox.png');
    const material = new THREE.MeshBasicMaterial();
    material.side = THREE.DoubleSide;
    material.map = this.map;
    const geometry = new THREE.SphereGeometry(300, 100, 100);

    this.skybox = new THREE.Mesh(geometry, material);
    this.scene.add(this.skybox);
  }

  update(delta: number): void {
    this.map.offset.x += delta * (1/60);
  }

}
